// Edge Function "radar": busca empresas no Google Places (Text Search),
// deduplica, verifica se o site está no ar e grava em companies.
//
// Ações (POST JSON):
//   { action: "search", organization_id, niche_id?, term?, city, state?, neighborhood?, max_pages? }
//   { action: "recheck_website", organization_id, company_id }
//
// Segredo necessário: GOOGLE_MAPS_API_KEY (npx supabase secrets set GOOGLE_MAPS_API_KEY=...)
// Todas as gravações usam o token do usuário: o RLS do banco decide o que é permitido.

import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2'
import {
  buildTextQuery,
  describeCheck,
  estimateCostUSD,
  initialWebsiteStatus,
  isPublicHost,
  mapPlace,
  parseSearchInput,
  PLACES_FIELD_MASK,
  PLACES_PAGE_SIZE,
  safeUrl,
  websiteStatusFromCheck,
  type CompanyFields,
  type HttpCheckResult,
  type Place,
  type WebsiteStatus,
} from '../_shared/radar.ts'

// Só para testes locais (servidor falso do Google). Em produção fica no padrão.
const PLACES_BASE_URL = Deno.env.get('GOOGLE_PLACES_BASE_URL') ?? 'https://places.googleapis.com'
const DB_SCHEMA = Deno.env.get('LYNUS_DB_SCHEMA') ?? Deno.env.get('SUPABASE_DB_SCHEMA') ?? 'public'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })
}
function fail(status: number, code: string, message: string): Response {
  return json({ error: code, message }, status)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return fail(405, 'method_not_allowed', 'Use POST.')

  const authHeader = req.headers.get('Authorization')
  const jwt = authHeader?.replace(/^Bearer\s+/i, '').trim()
  if (!authHeader || !jwt) return fail(401, 'unauthorized', 'Sessão ausente. Entre novamente.')

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    db: { schema: DB_SCHEMA as 'public' },
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  })
  const { data: userData, error: userError } = await supabase.auth.getUser(jwt)
  if (userError || !userData.user) return fail(401, 'unauthorized', 'Sessão expirada. Entre novamente.')
  const userId = userData.user.id

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return fail(400, 'bad_request', 'JSON inválido.')
  }

  try {
    if (body.action === 'search') return await handleSearch(supabase, userId, body)
    if (body.action === 'recheck_website') return await handleRecheck(supabase, body)
    return fail(400, 'bad_request', 'Ação desconhecida.')
  } catch (e) {
    console.error(e)
    return fail(500, 'internal', e instanceof Error ? e.message : 'Erro inesperado.')
  }
})

// ------------------------------------------------------------------ busca
async function handleSearch(supabase: SupabaseClient, userId: string, body: unknown): Promise<Response> {
  const apiKey = Deno.env.get('GOOGLE_MAPS_API_KEY')
  if (!apiKey) {
    return fail(
      412,
      'missing_google_key',
      'A chave do Google Maps ainda não foi configurada no servidor. Crie a chave da Places API (New) e cadastre o segredo GOOGLE_MAPS_API_KEY no Supabase.',
    )
  }

  const parsed = parseSearchInput(body)
  if (!parsed.ok) return fail(400, 'bad_request', parsed.message)
  const input = parsed.input

  // nicho → termo de busca
  let term = input.term
  if (input.niche_id) {
    const { data: niche, error } = await supabase
      .from('niches')
      .select('name, search_keywords')
      .eq('id', input.niche_id)
      .maybeSingle()
    if (error) throw error
    if (!niche) return fail(400, 'bad_request', 'Nicho não encontrado.')
    term ??= (niche.search_keywords as string[])[0] ?? niche.name
  }
  const textQuery = buildTextQuery(term!, input.city, input.state, input.neighborhood)

  // limite mensal
  const { data: usage, error: usageError } = await supabase.rpc('radar_month_usage', { p_org: input.organization_id })
  if (usageError) return fail(403, 'forbidden', usageError.message)
  const spent = Number(usage.spent_usd)
  const limit = Number(usage.limit_usd)
  const maxCost = estimateCostUSD(input.max_pages)
  if (spent + maxCost > limit) {
    return fail(
      402,
      'monthly_limit',
      `Limite mensal do Radar atingido (gasto US$ ${spent.toFixed(2)} de US$ ${limit.toFixed(2)}). Aumente o limite em Organização.`,
    )
  }

  // registra a pesquisa (RLS valida a permissão de escrita)
  const { data: search, error: searchError } = await supabase
    .from('radar_searches')
    .insert({
      organization_id: input.organization_id,
      niche_id: input.niche_id,
      params: { ...input, term, text_query: textQuery },
      status: 'running',
      created_by: userId,
      started_at: new Date().toISOString(),
    })
    .select('id')
    .single()
  if (searchError) return fail(403, 'forbidden', searchError.message)

  let apiCalls = 0
  const finish = (patch: Record<string, unknown>) =>
    supabase
      .from('radar_searches')
      .update({ api_calls: apiCalls, estimated_cost_usd: estimateCostUSD(apiCalls), finished_at: new Date().toISOString(), ...patch })
      .eq('id', search.id)

  try {
    // 1) Google Places — até max_pages páginas de 20
    const places = new Map<string, Place>()
    let pageToken: string | undefined
    for (let page = 0; page < input.max_pages; page++) {
      const res = await fetch(`${PLACES_BASE_URL}/v1/places:searchText`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': apiKey, 'X-Goog-FieldMask': PLACES_FIELD_MASK },
        body: JSON.stringify({ textQuery, languageCode: 'pt-BR', regionCode: 'BR', pageSize: PLACES_PAGE_SIZE, pageToken }),
      })
      apiCalls++
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const msg = data?.error?.message ?? `HTTP ${res.status}`
        throw new Error(`Google Places recusou a busca: ${msg}`)
      }
      for (const p of (data.places ?? []) as Place[]) places.set(p.id, p)
      pageToken = data.nextPageToken
      if (!pageToken) break
    }

    // 2) mapeia e verifica os sites (no máximo 6 ao mesmo tempo)
    const items = [...places.values()].map((p) => ({ fields: mapPlace(p), rawWebsite: p.websiteUri ?? null }))
    const checks = await mapLimit(items, 6, async (item) => {
      const status0 = initialWebsiteStatus(item.rawWebsite)
      if (status0 !== 'unknown' || !item.fields.website_url) return { status: status0, check: null }
      const check = await checkWebsite(item.fields.website_url)
      return { status: websiteStatusFromCheck(check), check }
    })

    // 3) grava (deduplicando por place_id e por chave nome+cidade+telefone)
    //    com skip_with_site, empresas com site ativo são descartadas (site fora do ar continua: é oportunidade)
    let created = 0
    let updated = 0
    let skipped = 0
    const now = new Date().toISOString()
    for (let i = 0; i < items.length; i++) {
      const { fields } = items[i]
      const { status, check } = checks[i]
      if (input.skip_with_site && status === 'has_site') {
        skipped++
        continue
      }
      const companyId = await upsertCompany(supabase, input.organization_id, fields, status, now, {
        niche_id: input.niche_id,
        radar_search_id: search.id,
        created_by: userId,
      })
      if (companyId.created) created++
      else updated++
      await recordSources(supabase, input.organization_id, companyId.id, fields, check)
    }

    const saved = items.length - skipped
    await finish({ status: 'completed', results_count: saved, new_companies: created })
    return json({
      search_id: search.id,
      text_query: textQuery,
      results_count: saved,
      found_count: items.length,
      skipped_with_site: skipped,
      new_companies: created,
      updated_companies: updated,
      api_calls: apiCalls,
      estimated_cost_usd: estimateCostUSD(apiCalls),
    })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Erro inesperado.'
    await finish({ status: 'failed', error: message })
    return fail(502, 'search_failed', message)
  }
}

async function upsertCompany(
  supabase: SupabaseClient,
  orgId: string,
  fields: CompanyFields,
  websiteStatus: WebsiteStatus,
  now: string,
  extra: { niche_id: string | null; radar_search_id: string; created_by: string },
): Promise<{ id: string; created: boolean }> {
  const placeData = { ...fields, website_status: websiteStatus, website_checked_at: now, places_refreshed_at: now }

  // já existe pelo place_id ou pela chave de deduplicação?
  const { data: existing, error } = await supabase
    .from('companies')
    .select('id')
    .eq('organization_id', orgId)
    .or(`google_place_id.eq.${fields.google_place_id},dedupe_key.eq."${fields.dedupe_key.replaceAll('"', '')}"`)
    .limit(1)
    .maybeSingle()
  if (error) throw error

  if (existing) {
    // atualiza o cache do Google; mantém nicho e pesquisa de origem
    const { dedupe_key: _k, ...rest } = placeData
    const { error: upErr } = await supabase.from('companies').update(rest).eq('id', existing.id)
    if (upErr) throw upErr
    return { id: existing.id, created: false }
  }

  const { data: inserted, error: insErr } = await supabase
    .from('companies')
    .insert({ organization_id: orgId, ...placeData, ...extra })
    .select('id')
    .single()
  if (insErr) throw insErr
  return { id: inserted.id, created: true }
}

async function recordSources(
  supabase: SupabaseClient,
  orgId: string,
  companyId: string,
  fields: CompanyFields,
  check: HttpCheckResult | null,
) {
  const rows: Record<string, unknown>[] = [
    {
      organization_id: orgId,
      company_id: companyId,
      source_type: 'google_places',
      url: fields.google_maps_url,
      title: fields.name,
      excerpt: 'Dados do perfil no Google Maps (nome, endereço, telefone, site, avaliações).',
    },
  ]
  if (check) rows.push(websiteSourceRow(orgId, companyId, check))
  const { error } = await supabase.from('business_sources').insert(rows)
  if (error) throw error
}

function websiteSourceRow(orgId: string, companyId: string, check: HttpCheckResult) {
  return {
    organization_id: orgId,
    company_id: companyId,
    source_type: 'website',
    url: check.finalUrl,
    title: 'Verificação automática do site',
    http_status: check.status,
    excerpt: describeCheck(check),
  }
}

// ------------------------------------------------------------------ nova verificação de site
async function handleRecheck(supabase: SupabaseClient, body: Record<string, unknown>): Promise<Response> {
  const orgId = typeof body.organization_id === 'string' ? body.organization_id : ''
  const companyId = typeof body.company_id === 'string' ? body.company_id : ''
  const { data: company, error } = await supabase
    .from('companies')
    .select('id, website_url, instagram_url, facebook_url')
    .eq('organization_id', orgId)
    .eq('id', companyId)
    .maybeSingle()
  if (error) throw error
  if (!company) return fail(404, 'not_found', 'Empresa não encontrada.')

  const now = new Date().toISOString()
  let status: WebsiteStatus
  let check: HttpCheckResult | null = null
  if (company.website_url) {
    check = await checkWebsite(company.website_url)
    status = websiteStatusFromCheck(check)
  } else {
    status = company.instagram_url || company.facebook_url ? 'limited_presence' : 'no_site_found'
  }

  const { error: upErr } = await supabase
    .from('companies')
    .update({ website_status: status, website_checked_at: now })
    .eq('id', company.id)
  if (upErr) return fail(403, 'forbidden', upErr.message)
  if (check) {
    const { error: srcErr } = await supabase.from('business_sources').insert(websiteSourceRow(orgId, company.id, check))
    if (srcErr) throw srcErr
  }
  return json({ website_status: status, http_status: check?.status ?? null, detail: check ? describeCheck(check) : null })
}

// ------------------------------------------------------------------ utilitários
async function checkWebsite(rawUrl: string): Promise<HttpCheckResult> {
  const url = safeUrl(rawUrl)
  if (!url) return { ok: false, status: null, finalUrl: rawUrl, error: 'endereço inválido' }
  if (!isPublicHost(url.hostname)) return { ok: false, status: null, finalUrl: url.toString(), error: 'endereço não público' }
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LynusRadar/1.0; verificacao de site)', Accept: 'text/html,*/*' },
    })
    await res.body?.cancel()
    return { ok: res.ok, status: res.status, finalUrl: res.url || url.toString() }
  } catch (e) {
    const name = e instanceof Error ? e.name : ''
    const msg = name === 'TimeoutError' ? 'tempo esgotado (8s)' : e instanceof Error ? e.message.slice(0, 160) : 'erro de conexão'
    return { ok: false, status: null, finalUrl: url.toString(), error: msg }
  }
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length)
  let next = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++
      results[i] = await fn(items[i])
    }
  })
  await Promise.all(workers)
  return results
}
