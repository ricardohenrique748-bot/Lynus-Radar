import { generateSite, isDna, mediaFor, normalizeCopy, splitAiReply, type SiteCopy, leastUsedLayout, normalizeLayoutId, pickDna, presetFor, presetSlugFor, validateDoc, type CompanyInput, type SiteDna, type SiteDoc } from '@lynus/site-kit'
import { FunctionsHttpError } from '@supabase/supabase-js'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { slugify } from '@/lib/format'
import { getSupabase } from '@/lib/supabase'
import type { Json, Tables } from '@/types/database'

export const MAX_BATCH = 10

export const SITE_STATUS: Record<Tables<'generated_sites'>['status'], { label: string; tone: 'brand' | 'warning' | 'danger' | 'info' | 'neutral' }> = {
  draft: { label: 'Rascunho', tone: 'neutral' },
  generating: { label: 'Gerando', tone: 'info' },
  review: { label: 'Em revisão', tone: 'warning' },
  approved: { label: 'Aprovado', tone: 'brand' },
  published: { label: 'Publicado', tone: 'brand' },
  suspended: { label: 'Suspenso', tone: 'danger' },
  archived: { label: 'Arquivado', tone: 'neutral' },
}

const COMPANY_FIELDS =
  'id, name, neighborhood, city, state, street, number, postal_code, phone, whatsapp, instagram_url, facebook_url, google_rating, google_reviews_count, google_maps_url, google_primary_type, niche:niches(slug)'

export type CompanyForSite = CompanyInput & { id: string; google_primary_type: string | null; niche: { slug: string } | null }

/** Nicho da empresa; sem nicho (busca por termo livre), tenta pelo tipo principal do Google. */
async function nicheSlugFor(company: CompanyForSite): Promise<string | null> {
  if (company.niche?.slug) return company.niche.slug
  if (!company.google_primary_type) return null
  const { data } = await getSupabase().from('niches').select('slug, google_place_types').eq('is_active', true)
  return data?.find((n) => n.google_place_types.includes(company.google_primary_type!))?.slug ?? null
}

function toInput(c: CompanyForSite): CompanyInput {
  return { ...c, google_rating: c.google_rating === null ? null : Number(c.google_rating) }
}

/**
 * Segmento escolhido antes de gerar: um modelo pronto (`preset`), um segmento escrito
 * à mão (`custom`) ou `null` para detectar pela empresa (nicho/tipo do Google).
 */
export type SegmentChoice = { preset: string } | { custom: string } | null

/** Segmento salvo no site, para regenerações (layout/variação) não voltarem ao modelo detectado. */
export function segmentOfDoc(doc: SiteDoc): SegmentChoice {
  if (doc.theme.segment?.trim()) return { custom: doc.theme.segment.trim() }
  if (doc.theme.presetLocked) return { preset: doc.theme.preset }
  return null
}

export function segmentLabel(choice: SegmentChoice, fallbackPreset?: string | null): string {
  if (choice && 'custom' in choice) return choice.custom
  return presetFor(choice?.preset ?? fallbackPreset).label
}

async function generateOptsFor(company: CompanyForSite, choice: SegmentChoice) {
  if (choice && 'custom' in choice) return { nicheSlug: null, segment: choice.custom, presetSlug: 'generico' }
  if (choice) return { nicheSlug: choice.preset, nicheChosen: true, presetSlug: presetSlugFor(choice.preset) }
  const niche = await nicheSlugFor(company)
  return { nicheSlug: niche, presetSlug: presetSlugFor(niche) }
}

export async function buildDoc(
  company: CompanyForSite,
  opts: { seed?: string; layout?: string; style?: string | null; dna?: SiteDna | null; segment?: SegmentChoice; copy?: SiteCopy | null } = {},
): Promise<SiteDoc> {
  const { presetSlug: _p, ...g } = await generateOptsFor(company, opts.segment ?? null)
  return generateSite(toInput(company), { ...g, seed: opts.seed, layout: opts.layout, style: opts.style, dna: opts.dna, copy: opts.copy })
}

/**
 * Textos do site escritos pela IA (Edge Function "site-copy", Gemini).
 * Qualquer falha (IA fora do ar, limite, resposta ruim) devolve null: o site usa os textos do segmento.
 */
export async function fetchAiCopy(orgId: string, companyId: string, segment: string | null): Promise<SiteCopy | null> {
  try {
    const { data, error } = await getSupabase().functions.invoke('site-copy', {
      body: { organization_id: orgId, company_id: companyId, segment: segment ?? undefined },
    })
    if (error) return null
    return normalizeCopy((data as { copy?: unknown } | null)?.copy)
  } catch {
    return null
  }
}

/** Semente fixa da galeria: a miniatura e o site aplicado saem idênticos. */
export const TEMPLATE_SEED = 'galeria'

/** Site de um template para um segmento já definido (síncrono: usado nas miniaturas e ao aplicar). */
export function templateDoc(
  company: CompanyForSite,
  t: { layout: string; style: string | null; dna?: SiteDna | null; segment: Exclude<SegmentChoice, null>; copy?: SiteCopy | null },
): SiteDoc {
  const base = { layout: t.layout, style: t.style, dna: t.dna, copy: t.copy, seed: TEMPLATE_SEED }
  return 'custom' in t.segment
    ? generateSite(toInput(company), { ...base, nicheSlug: null, segment: t.segment.custom })
    : generateSite(toInput(company), { ...base, nicheSlug: t.segment.preset, nicheChosen: true })
}

/** Modelo que seria usado automaticamente para a empresa (sugestão inicial na escolha do segmento). */
export function useSuggestedPreset(orgId: string, companyId: string | null) {
  return useQuery({
    queryKey: ['org', orgId, 'suggested-preset', companyId],
    enabled: Boolean(companyId),
    queryFn: async () => {
      const { data, error } = await getSupabase().from('companies').select(COMPANY_FIELDS).eq('organization_id', orgId).eq('id', companyId!).maybeSingle()
      if (error) throw error
      return data ? presetSlugFor(await nicheSlugFor(data as unknown as CompanyForSite)) : 'generico'
    },
  })
}

/** DNAs dos sites compostos já criados na organização (para nunca repetir um site). */
export async function orgDnas(orgId: string): Promise<SiteDna[]> {
  const { data, error } = await getSupabase().from('generated_sites').select('theme').eq('organization_id', orgId)
  if (error) throw error
  return (data ?? []).map((row) => (row.theme as { dna?: unknown } | null)?.dna).filter(isDna)
}

export function useOrgDnas(orgId: string) {
  return useQuery({ queryKey: ['org', orgId, 'dnas'], queryFn: () => orgDnas(orgId) })
}

/** Quantos sites da organização usam cada layout (sites antigos são normalizados). */
export async function layoutCounts(orgId: string): Promise<Record<string, number>> {
  const { data, error } = await getSupabase().from('generated_sites').select('theme').eq('organization_id', orgId)
  if (error) throw error
  const counts: Record<string, number> = {}
  for (const row of data ?? []) {
    const layout = normalizeLayoutId((row.theme as { layout?: string } | null)?.layout)
    counts[layout] = (counts[layout] ?? 0) + 1
  }
  return counts
}

/** Escolhe o layout menos usado compatível com o nicho (evitando os indicados) e já o conta. */
export function takeLayout(counts: Record<string, number>, avoid: string[] = [], nicheSlug?: string | null): string {
  const allowed = nicheSlug ? presetFor(nicheSlug).layouts : undefined
  const layout = leastUsedLayout(counts, avoid, Math.random, allowed)
  counts[layout] = (counts[layout] ?? 0) + 1
  return layout
}

/* ------------------------------------------------------------------ gerar (1 ou em lote) */
export function useGenerateSites(orgId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ companyIds, segment = null }: { companyIds: string[]; segment?: SegmentChoice }) => {
      if (companyIds.length === 0) throw new Error('Selecione ao menos uma empresa.')
      if (companyIds.length > MAX_BATCH) throw new Error(`Gere no máximo ${MAX_BATCH} sites por vez.`)
      const sb = getSupabase()
      const { data, error } = await sb.from('companies').select(COMPANY_FIELDS).eq('organization_id', orgId).in('id', companyIds)
      if (error) throw error
      const results: Array<{ companyId: string; name: string; siteId?: string; error?: string; aiCopy?: boolean }> = []
      // cada site novo recebe o DNA mais diferente possível de todos os sites já criados
      const used = await orgDnas(orgId)
      for (const company of (data ?? []) as unknown as CompanyForSite[]) {
        try {
          const { presetSlug, ...g } = await generateOptsFor(company, segment)
          const dna = pickDna(Math.random, used, presetSlug)
          used.push(dna)
          const copy = await fetchAiCopy(orgId, company.id, segmentLabel(segment, presetSlug))
          const doc = generateSite(toInput(company), { ...g, dna, copy })
          const { data: siteId, error: rpcErr } = await sb.rpc('create_generated_site', {
            p_company: company.id,
            p_slug: slugify(company.name, 50),
            p_doc: doc as unknown as Json,
          })
          if (rpcErr) throw rpcErr
          results.push({ companyId: company.id, name: company.name, siteId: siteId as string, aiCopy: Boolean(copy) })
        } catch (e) {
          results.push({ companyId: company.id, name: company.name, error: e instanceof Error ? e.message : String(e) })
        }
      }
      return results
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['org', orgId] }),
  })
}

/* ------------------------------------------------------------------ listas */
export function useSites(orgId: string) {
  return useQuery({
    queryKey: ['org', orgId, 'sites'],
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('generated_sites')
        .select('id, name, slug, status, updated_at, company_id, company:companies(id, name, city, neighborhood, phone, whatsapp, google_rating, google_reviews_count), current:site_versions!generated_sites_current_version_fk(version_number, snapshot)')
        .eq('organization_id', orgId)
        .neq('status', 'archived')
        .order('updated_at', { ascending: false })
        .limit(60)
      if (error) throw error
      return data
    },
  })
}

/* ------------------------------------------------------------------ criar site com IA (chat) */
export type AiChatMessage = { role: 'user' | 'model'; text: string }

/** Empresa + base do site (fotos curadas do segmento) para o chat da IA. */
export function useAiSiteContext(orgId: string, companyId: string | null) {
  return useQuery({
    queryKey: ['org', orgId, 'ai-site-context', companyId],
    enabled: Boolean(companyId),
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await getSupabase().from('companies').select(COMPANY_FIELDS).eq('organization_id', orgId).eq('id', companyId!).maybeSingle()
      if (error) throw error
      if (!data) throw new Error('Empresa não encontrada.')
      const company = data as unknown as CompanyForSite
      const base = await buildDoc(company)
      const media = mediaFor(base, company.name)
      return { company, base, photos: [media.hero, media.secondary], segment: segmentLabel(segmentOfDoc(base), base.theme.preset) }
    },
  })
}

/** Uma rodada do chat: a IA responde e (normalmente) devolve o site inteiro. */
export async function aiSiteTurn(input: {
  orgId: string
  companyId: string
  messages: AiChatMessage[]
  currentHtml?: string | null
  photos: string[]
  segment: string
}): Promise<{ reply: string; html: string | null; referenceUsed: boolean }> {
  const { data, error } = await getSupabase().functions.invoke('site-ai', {
    body: {
      organization_id: input.orgId,
      company_id: input.companyId,
      messages: input.messages,
      current_html: input.currentHtml ?? undefined,
      photos: input.photos,
      segment: input.segment,
    },
  })
  if (error) {
    const status = error instanceof FunctionsHttpError ? (error.context as Response).status : 0
    const payload = error instanceof FunctionsHttpError ? await (error.context as Response).json().catch(() => null) : null
    if (status === 404 && !payload?.message) throw new Error('A função de IA ("site-ai") ainda não foi publicada no Supabase. Publique as Edge Functions e tente de novo.')
    throw new Error(payload?.message ?? (/failed to send|fetch/i.test(error.message) ? 'Não foi possível falar com a IA. Verifique a conexão.' : error.message))
  }
  const { text, reference_used } = data as { text: string; reference_used?: boolean }
  return { ...splitAiReply(text), referenceUsed: Boolean(reference_used) }
}

/** Cria um site novo com o HTML escrito pela IA e atualiza o cache da organização. */
export function useCreateAiSite(orgId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ base, companyId, companyName, html }: { base: SiteDoc; companyId: string; companyName: string; html: string }) => {
      const doc: SiteDoc = { ...base, theme: { ...base.theme, html } }
      const { data, error } = await getSupabase().rpc('create_generated_site', {
        p_company: companyId,
        p_slug: slugify(companyName, 50),
        p_doc: doc as unknown as Json,
      })
      if (error) throw error
      return data as string
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['org', orgId] }),
  })
}

export function useCompanySites(orgId: string, companyId: string) {
  return useQuery({
    queryKey: ['org', orgId, 'company-sites', companyId],
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('generated_sites')
        .select('id, slug, status, updated_at')
        .eq('organization_id', orgId)
        .eq('company_id', companyId)
        .neq('status', 'archived')
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    },
  })
}

/* ------------------------------------------------------------------ editor */
export function useSite(orgId: string, siteId: string) {
  return useQuery({
    queryKey: ['org', orgId, 'site', siteId],
    queryFn: async () => {
      const sb = getSupabase()
      const { data: site, error } = await sb
        .from('generated_sites')
        .select(`*, company:companies(${COMPANY_FIELDS}), current:site_versions!generated_sites_current_version_fk(version_number, snapshot)`)
        .eq('organization_id', orgId)
        .eq('id', siteId)
        .maybeSingle()
      if (error) throw error
      if (!site) return null
      const { data: versions, error: vErr } = await sb
        .from('site_versions')
        .select('id, version_number, note, created_at, snapshot')
        .eq('site_id', siteId)
        .order('version_number', { ascending: false })
        .limit(30)
      if (vErr) throw vErr
      const snapshot = site.current?.snapshot
      return {
        site,
        company: site.company as unknown as CompanyForSite | null,
        doc: validateDoc(snapshot) ? snapshot : null,
        versions: versions ?? [],
      }
    },
  })
}

export function useSaveVersion(orgId: string, siteId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ doc, note }: { doc: SiteDoc; note?: string }) => {
      const { data, error } = await getSupabase().rpc('save_site_version', {
        p_site: siteId,
        p_doc: doc as unknown as Json,
        p_note: note ?? 'Edição manual',
      })
      if (error) throw error
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['org', orgId] }),
  })
}

export function useSiteStatus(orgId: string, siteId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (_action: 'approve') => {
      const { data: auth } = await getSupabase().auth.getUser()
      const patch = { status: 'approved' as const, approved_by: auth.user?.id ?? null, approved_at: new Date().toISOString() }
      const { error } = await getSupabase().from('generated_sites').update(patch).eq('id', siteId)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['org', orgId] }),
  })
}

/** Exclui o site e, em cascata, páginas, componentes e versões. Só owner/admin (RLS). */
export function useDeleteSite(orgId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (siteId: string) => {
      const { data, error } = await getSupabase()
        .from('generated_sites')
        .delete()
        .eq('organization_id', orgId)
        .eq('id', siteId)
        .neq('status', 'published')
        .select('id')
      if (error) throw error
      if (!data?.length) throw new Error('Site não excluído: sem permissão ou site publicado.')
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['org', orgId] }),
  })
}
