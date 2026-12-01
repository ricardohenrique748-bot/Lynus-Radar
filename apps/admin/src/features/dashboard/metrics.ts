import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { getSupabase } from '@/lib/supabase'

const n = z.coerce.number()

export const dashboardMetricsSchema = z.object({
  companies: z.object({
    total: n,
    no_site_found: n,
    site_offline: n,
    limited_presence: n,
    has_site: n,
    unknown: n,
  }),
  sites: z.object({ generated: n, in_review: n, published: n, suspended: n }),
  leads: z.object({
    open: n,
    negotiating: n,
    won: n,
    lost: n,
    by_stage: z.record(z.string(), n),
  }),
  messages: z.object({ sent: n, pending_approval: n, received: n }),
  customers: z.object({ active: n, total: n }),
  finance: z.object({
    revenue_total_cents: n,
    revenue_month_cents: n,
    mrr_cents: n,
    overdue_cents: n,
    expenses_month_cents: n,
    ai_cost_month_usd: n,
  }),
  monthly: z.array(
    z.object({
      month: z.string(),
      revenue_cents: n,
      expenses_cents: n,
      ai_cost_usd: n,
      companies_found: n,
      customers_won: n,
    }),
  ),
  generated_at: z.string(),
})

export type DashboardMetrics = z.infer<typeof dashboardMetricsSchema>

export const LEAD_STAGES = [
  ['found', 'Empresa encontrada'],
  ['analyzed', 'Empresa analisada'],
  ['demo_created', 'Demonstração criada'],
  ['contact_prepared', 'Contato preparado'],
  ['message_sent', 'Mensagem enviada'],
  ['replied', 'Respondeu'],
  ['interested', 'Interessado'],
  ['proposal_sent', 'Proposta enviada'],
  ['negotiation', 'Negociação'],
  ['won', 'Cliente conquistado'],
  ['lost', 'Perdido'],
] as const

export function useDashboardMetrics(orgId: string, months = 12) {
  return useQuery({
    queryKey: ['org', orgId, 'dashboard', months],
    refetchInterval: 60_000,
    queryFn: async (): Promise<DashboardMetrics> => {
      const { data, error } = await getSupabase().rpc('dashboard_metrics', { p_org: orgId, p_months: months })
      if (error) throw error
      return dashboardMetricsSchema.parse(data)
    },
  })
}
