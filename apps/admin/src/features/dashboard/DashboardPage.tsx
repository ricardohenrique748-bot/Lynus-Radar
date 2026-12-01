import { clsx } from 'clsx'
import {
  AlertTriangle,
  BarChart3,
  Building2,
  Globe,
  Handshake,
  MailCheck,
  RefreshCw,
  Rocket,
  SearchX,
  Sparkles,
  Trophy,
  Wallet,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Alert, Card, CardHeader, EmptyState, Spinner } from '@/components/ui'
import { toUserMessage } from '@/lib/errors'
import { formatBRL, formatInt, formatUSD } from '@/lib/format'
import { useCurrentOrg } from '@/providers/OrgProvider'
import { FunnelChart, RevenueCostChart } from './charts'
import { useDashboardMetrics } from './metrics'

export function DashboardPage() {
  const { organization } = useCurrentOrg()
  const { data: m, isLoading, error, refetch, isFetching } = useDashboardMetrics(organization.id)

  return (
    <div className="animate-fade-up space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand-strong">Visão geral</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">{organization.name}</h1>
        </div>
        {m && (
          <button
            onClick={() => void refetch()}
            className="inline-flex items-center gap-2 text-xs text-ink-3 hover:text-ink-2"
            aria-label="Atualizar indicadores"
          >
            <RefreshCw className={clsx('size-3.5', isFetching && 'animate-spin')} />
            Atualizado às {new Date(m.generated_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </button>
        )}
      </header>

      {isLoading && (
        <div className="grid place-items-center py-24"><Spinner className="size-6" /></div>
      )}
      {error && <Alert>Não foi possível carregar os indicadores: {toUserMessage(error)}</Alert>}

      {m && (
        <>
          {/* Prospecção e produção */}
          <section aria-labelledby="kpi-prospeccao">
            <h2 id="kpi-prospeccao" className="sr-only">Prospecção e produção</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
              <Kpi icon={<Building2 />} label="Empresas encontradas" value={formatInt(m.companies.total)} />
              <Kpi
                icon={<SearchX />}
                label="Sem site localizado"
                value={formatInt(m.companies.no_site_found)}
                hint={m.companies.site_offline ? `+${formatInt(m.companies.site_offline)} com site fora do ar` : undefined}
              />
              <Kpi icon={<Sparkles />} label="Sites gerados" value={formatInt(m.sites.generated)}
                hint={m.sites.in_review ? `${formatInt(m.sites.in_review)} aguardando revisão` : undefined} />
              <Kpi icon={<Globe />} label="Sites publicados" value={formatInt(m.sites.published)} />
              <Kpi icon={<MailCheck />} label="Mensagens enviadas" value={formatInt(m.messages.sent)}
                hint={m.messages.pending_approval ? `${formatInt(m.messages.pending_approval)} aguardando aprovação` : undefined} />
              <Kpi icon={<Handshake />} label="Leads em negociação" value={formatInt(m.leads.negotiating)} />
            </div>
          </section>

          {/* Financeiro */}
          <section aria-labelledby="kpi-financeiro">
            <h2 id="kpi-financeiro" className="sr-only">Financeiro</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
              <Kpi icon={<Trophy />} label="Clientes conquistados" value={formatInt(m.leads.won)}
                hint={`${formatInt(m.customers.active)} clientes ativos`} />
              <Kpi icon={<Wallet />} label="Receita recorrente (MRR)" value={formatBRL(m.finance.mrr_cents)} accent />
              <Kpi icon={<BarChart3 />} label="Faturamento no mês" value={formatBRL(m.finance.revenue_month_cents)}
                hint={`Total: ${formatBRL(m.finance.revenue_total_cents)}`} />
              <Kpi icon={<Rocket />} label="Custos no mês" value={formatBRL(m.finance.expenses_month_cents)}
                hint="Infraestrutura, domínios e APIs" />
              <Kpi icon={<Sparkles />} label="Custo de IA no mês" value={formatUSD(m.finance.ai_cost_month_usd)}
                hint="Registrado por chamada" />
              <Kpi icon={<AlertTriangle />} label="Inadimplência" value={formatBRL(m.finance.overdue_cents)}
                tone={m.finance.overdue_cents > 0 ? 'danger' : undefined} />
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
            <Card>
              <CardHeader title="Receita × custos" description="Pagamentos recebidos e despesas em reais, últimos 12 meses" />
              <div className="px-5 pb-5 pt-3">
                {m.monthly.some((x) => x.revenue_cents || x.expenses_cents) ? (
                  <RevenueCostChart monthly={m.monthly} />
                ) : (
                  <EmptyState icon={<BarChart3 className="size-5" />} title="Nenhum pagamento ou despesa registrado">
                    O gráfico será preenchido quando houver pagamentos recebidos ou custos lançados no módulo financeiro.
                  </EmptyState>
                )}
              </div>
            </Card>

            <Card>
              <CardHeader title="Funil comercial" description={`${formatInt(m.leads.open)} leads em aberto`} />
              <div className="p-5">
                {Object.keys(m.leads.by_stage).length ? (
                  <FunnelChart byStage={m.leads.by_stage} />
                ) : (
                  <EmptyState icon={<Handshake className="size-5" />} title="Nenhum lead ainda">
                    Os leads aparecem aqui conforme empresas forem encontradas pelo Radar de Oportunidades.
                  </EmptyState>
                )}
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader title="Presença digital das empresas encontradas" description="Classificação a partir das fontes consultadas — “sem site localizado” não significa que a empresa não tenha site" />
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-b-2xl bg-line sm:grid-cols-5">
              <Presence label="Sem site localizado" value={m.companies.no_site_found} total={m.companies.total} />
              <Presence label="Site fora do ar" value={m.companies.site_offline} total={m.companies.total} />
              <Presence label="Presença limitada" value={m.companies.limited_presence} total={m.companies.total} />
              <Presence label="Com site ativo" value={m.companies.has_site} total={m.companies.total} />
              <Presence label="Não verificadas" value={m.companies.unknown} total={m.companies.total} />
            </div>
          </Card>
        </>
      )}
    </div>
  )
}

function Kpi({
  icon,
  label,
  value,
  hint,
  accent,
  tone,
}: {
  icon: ReactNode
  label: string
  value: string
  hint?: string
  accent?: boolean
  tone?: 'danger'
}) {
  return (
    <div
      className={clsx(
        'relative overflow-hidden rounded-2xl border bg-surface p-4 transition-colors hover:border-line-strong',
        accent ? 'border-brand/30' : 'border-line',
      )}
    >
      {accent && <div aria-hidden className="absolute -right-10 -top-10 size-28 rounded-full bg-brand/10 blur-2xl" />}
      <div className="flex items-center gap-2 text-ink-3 [&_svg]:size-3.5">
        {icon}
        <span className="truncate text-[11px] font-medium">{label}</span>
      </div>
      <p className={clsx('mt-3 font-display text-xl font-semibold tabular-nums sm:text-2xl', tone === 'danger' ? 'text-danger' : 'text-ink')}>
        {value}
      </p>
      {hint && <p className="mt-1 truncate text-[11px] text-ink-3">{hint}</p>}
    </div>
  )
}

function Presence({ label, value, total }: { label: string; value: number; total: number }) {
  const pct = total ? Math.round((value / total) * 100) : 0
  return (
    <div className="bg-surface p-4">
      <p className="text-[11px] text-ink-3">{label}</p>
      <p className="mt-1.5 font-display text-lg font-semibold tabular-nums text-ink">
        {formatInt(value)} <span className="text-xs font-normal text-ink-3">{total ? `${pct}%` : ''}</span>
      </p>
    </div>
  )
}
