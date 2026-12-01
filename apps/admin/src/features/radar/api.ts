import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FunctionsHttpError } from '@supabase/supabase-js'
import { z } from 'zod'
import { getSupabase } from '@/lib/supabase'
import type { WebsiteStatus } from '@/types/database'

/** Mesmo valor da Edge Function (supabase/functions/_shared/radar.ts). */
export const PRICE_PER_CALL_USD = 0.035
export const RESULTS_PER_PAGE = 20
export const COMPANIES_PAGE_SIZE = 50

export const WEBSITE_STATUS: Record<WebsiteStatus, { label: string; tone: 'brand' | 'warning' | 'danger' | 'info' | 'neutral' }> = {
  no_site_found: { label: 'Sem site localizado', tone: 'brand' },
  site_offline: { label: 'Site fora do ar', tone: 'warning' },
  limited_presence: { label: 'Só redes sociais', tone: 'info' },
  has_site: { label: 'Com site ativo', tone: 'neutral' },
  unknown: { label: 'Não verificado', tone: 'neutral' },
}

/** Erro da Edge Function com código (ex.: missing_google_key, monthly_limit). */
export class RadarError extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message)
  }
}

async function invokeRadar<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await getSupabase().functions.invoke('radar', { body })
  if (error) {
    if (error instanceof FunctionsHttpError) {
      const payload = await (error.context as Response).json().catch(() => null)
      if (payload?.message) throw new RadarError(payload.message, payload.error ?? 'error')
    }
    throw new RadarError(
      /failed to send|fetch/i.test(error.message)
        ? 'Não foi possível falar com a função do Radar. Verifique se as Edge Functions estão rodando.'
        : error.message,
      'network',
    )
  }
  return data as T
}

/* ------------------------------------------------------------------ nichos */
export function useNiches() {
  return useQuery({
    queryKey: ['niches'],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('niches')
        .select('id, name, search_keywords')
        .eq('is_active', true)
        .order('name')
      if (error) throw error
      return data
    },
  })
}

/* ------------------------------------------------------------------ cidades (IBGE, público e gratuito) */
export function useCities(uf: string) {
  return useQuery({
    queryKey: ['ibge-cities', uf],
    enabled: /^[A-Z]{2}$/.test(uf),
    staleTime: Infinity,
    gcTime: 60 * 60_000,
    queryFn: async ({ signal }) => {
      const res = await fetch(
        `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios?orderBy=nome`,
        { signal },
      )
      if (!res.ok) throw new Error('Não foi possível carregar as cidades do IBGE.')
      const data = (await res.json()) as Array<{ nome: string }>
      return data.map((c) => c.nome)
    },
  })
}

/** Compara nomes de cidade ignorando acentos e maiúsculas. */
export const sameCity = (a: string, b: string) =>
  a.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase() ===
  b.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()

/* ------------------------------------------------------------------ gasto do mês */
const usageSchema = z.object({
  limit_usd: z.coerce.number(),
  spent_usd: z.coerce.number(),
  api_calls: z.coerce.number(),
  searches: z.coerce.number(),
})
export type RadarUsage = z.infer<typeof usageSchema>

export function useRadarUsage(orgId: string) {
  return useQuery({
    queryKey: ['org', orgId, 'radar-usage'],
    queryFn: async () => {
      const { data, error } = await getSupabase().rpc('radar_month_usage', { p_org: orgId })
      if (error) throw error
      return usageSchema.parse(data)
    },
  })
}

/* ------------------------------------------------------------------ histórico */
export function useRadarSearches(orgId: string) {
  return useQuery({
    queryKey: ['org', orgId, 'radar-searches'],
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('radar_searches')
        .select('id, params, status, results_count, new_companies, api_calls, estimated_cost_usd, error, created_at, niche:niches(name)')
        .eq('organization_id', orgId)
        .order('created_at', { ascending: false })
        .limit(20)
      if (error) throw error
      return data
    },
  })
}

export interface SearchResult {
  search_id: string
  text_query: string
  results_count: number
  /** Total devolvido pelo Google (antes do filtro de site). */
  found_count?: number
  skipped_with_site?: number
  new_companies: number
  updated_companies: number
  api_calls: number
  estimated_cost_usd: number
}

export interface SearchParams {
  niche_id: string | null
  term: string | null
  city: string
  state: string | null
  neighborhood: string | null
  max_pages: number
  skip_with_site: boolean
}

export function useRunSearch(orgId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (params: SearchParams) =>
      invokeRadar<SearchResult>({ action: 'search', organization_id: orgId, ...params }),
    onSettled: () => qc.invalidateQueries({ queryKey: ['org', orgId] }),
  })
}

/* ------------------------------------------------------------------ empresas */
export type CompanyProgressFilter =
  | ''
  | 'open'
  | 'done'
  | 'stage:message_sent'
  | 'stage:replied'
  | 'stage:interested'
  | 'stage:proposal_sent'
  | 'stage:negotiation'
  | 'stage:lost'

export interface CompanyFilters {
  q: string
  status: WebsiteStatus | ''
  nicheId: string
  city: string
  searchId: string
  progress: CompanyProgressFilter
  page: number
}

export function useCompanies(orgId: string, f: CompanyFilters) {
  return useQuery({
    queryKey: ['org', orgId, 'companies', f],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const sb = getSupabase()
      let filterIds: string[] | null = null
      let excludeIds: string[] | null = null

      if (f.progress === 'done' || f.progress === 'open') {
        const { data: wonRows, error: wonErr } = await sb
          .from('leads')
          .select('company_id')
          .eq('organization_id', orgId)
          .eq('stage', 'won')
        if (wonErr) throw wonErr
        const wonIds = (wonRows ?? []).map((r) => r.company_id)
        if (f.progress === 'done') {
          if (wonIds.length === 0) return { rows: [], total: 0 }
          filterIds = wonIds
        } else {
          excludeIds = wonIds
        }
      } else if (f.progress.startsWith('stage:')) {
        const stage = f.progress.slice('stage:'.length) as 'message_sent' | 'replied' | 'interested' | 'proposal_sent' | 'negotiation' | 'lost'
        const { data: stageRows, error: stageErr } = await sb
          .from('leads')
          .select('company_id')
          .eq('organization_id', orgId)
          .eq('stage', stage)
        if (stageErr) throw stageErr
        const ids = (stageRows ?? []).map((r) => r.company_id)
        if (ids.length === 0) return { rows: [], total: 0 }
        filterIds = ids
      }

      let query = sb
        .from('companies')
        .select(
          'id, name, city, state, neighborhood, phone, website_url, instagram_url, website_status, google_rating, google_reviews_count, opportunity_score, google_maps_url, business_status, created_at, niche:niches(name), lead:leads(id, stage, won_at, next_contact_at, stage_changed_at, activities:lead_activities(id, type, body, created_at))',
          { count: 'exact' },
        )
        .eq('organization_id', orgId)
      if (f.q.trim()) query = query.ilike('name', `%${escapeLike(f.q.trim())}%`)
      if (f.city.trim()) query = query.ilike('city', `%${escapeLike(f.city.trim())}%`)
      if (f.status) query = query.eq('website_status', f.status)
      if (f.nicheId) query = query.eq('niche_id', f.nicheId)
      if (f.searchId) query = query.eq('radar_search_id', f.searchId)
      if (filterIds) query = query.in('id', filterIds)
      if (excludeIds && excludeIds.length > 0) query = query.not('id', 'in', `(${excludeIds.join(',')})`)
      const from = f.page * COMPANIES_PAGE_SIZE
      const { data, error, count } = await query
        .order('opportunity_score', { ascending: false, nullsFirst: false })
        .order('name')
        .range(from, from + COMPANIES_PAGE_SIZE - 1)
      if (error) throw error
      return { rows: data, total: count ?? 0 }
    },
  })
}

function escapeLike(s: string) {
  return s.replace(/[\\%_]/g, (c) => `\\${c}`)
}

/** Nomes e cidades já cadastrados, para as listas de sugestão dos filtros de Empresas. */
export function useCompanyFilterOptions(orgId: string) {
  return useQuery({
    queryKey: ['org', orgId, 'company-filter-options'],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('companies')
        .select('name, city')
        .eq('organization_id', orgId)
        .order('name')
        .limit(3000)
      if (error) throw error
      const collator = new Intl.Collator('pt-BR', { sensitivity: 'base' })
      const uniq = (values: Array<string | null>) =>
        [...new Map(values.filter((v): v is string => Boolean(v?.trim())).map((v) => [v.trim().toLocaleLowerCase('pt-BR'), v.trim()])).values()].sort(collator.compare)
      return { names: uniq((data ?? []).map((r) => r.name)), cities: uniq((data ?? []).map((r) => r.city)) }
    },
  })
}

export function useCompany(orgId: string, id: string) {
  return useQuery({
    queryKey: ['org', orgId, 'company', id],
    queryFn: async () => {
      const sb = getSupabase()
      const [company, sources] = await Promise.all([
        sb
          .from('companies')
          .select('*, niche:niches(name), search:radar_searches(id, params, created_at), lead:leads(id, stage, won_at, next_contact_at, lost_reason, stage_changed_at)')
          .eq('organization_id', orgId)
          .eq('id', id)
          .maybeSingle(),
        sb.from('business_sources').select('*').eq('company_id', id).order('fetched_at', { ascending: false }).limit(30),
      ])
      if (company.error) throw company.error
      if (sources.error) throw sources.error
      return { company: company.data, sources: sources.data }
    },
  })
}

/** Marca uma ou várias empresas como concluídas (`leads.stage = 'won'`) ou reabre (`analyzed`). */
export function useSetCompaniesCompleted(orgId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ companyIds, completed }: { companyIds: string[]; completed: boolean }) => {
      if (companyIds.length === 0) return
      const sb = getSupabase()
      const { data: auth } = await sb.auth.getUser()
      const userId = auth.user?.id ?? null
      const now = new Date().toISOString()

      const rows = companyIds.map((company_id) => ({
        organization_id: orgId,
        company_id,
        stage: (completed ? 'won' : 'analyzed') as 'won' | 'analyzed',
        won_at: completed ? now : null,
        owner_id: userId,
        created_by: userId,
      }))

      const { error } = await sb.from('leads').upsert(rows, { onConflict: 'organization_id,company_id' })
      if (error) throw error
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['org', orgId] }),
  })
}

export function useRecheckWebsite(orgId: string, companyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () =>
      invokeRadar<{ website_status: WebsiteStatus; http_status: number | null; detail: string | null }>({
        action: 'recheck_website',
        organization_id: orgId,
        company_id: companyId,
      }),
    onSettled: () => qc.invalidateQueries({ queryKey: ['org', orgId] }),
  })
}
