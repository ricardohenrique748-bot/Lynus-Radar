import { clsx } from 'clsx'
import { Building2, CalendarClock, CheckCircle2, ChevronLeft, ChevronRight, LayoutTemplate, MapPin, NotebookPen, RotateCcw, Star, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Alert, Badge, Button, Card, EmptyState, Input, Select, Spinner } from '@/components/ui'
import { toUserMessage } from '@/lib/errors'
import { formatInt } from '@/lib/format'
import { useCurrentOrg, useOrg } from '@/providers/OrgProvider'
import type { WebsiteStatus } from '@/types/database'
import {
  COMPANIES_PAGE_SIZE,
  useCompanies,
  useCompanyFilterOptions,
  useNiches,
  useSetCompaniesCompleted,
  WEBSITE_STATUS,
  type CompanyFilters,
  type CompanyProgressFilter,
} from '../radar/api'
import { scoreTone } from '../radar/score'
import { MAX_BATCH, useGenerateSites, useSuggestedPreset, type SegmentChoice } from '../sites/api'
import { SegmentModal } from '../sites/SegmentModal'
import { getLatestProspectingNote, LEAD_STAGES, type LeadStage } from './prospecting'
import { ProspectingModal, type ProspectingModalTarget } from './ProspectingPanel'

const STATUS_OPTIONS = Object.entries(WEBSITE_STATUS) as Array<[WebsiteStatus, { label: string }]>

export function CompaniesPage() {
  const { organization } = useCurrentOrg()
  const [params, setParams] = useSearchParams()
  const niches = useNiches()
  const filterOptions = useCompanyFilterOptions(organization.id)

  const filters: CompanyFilters = {
    q: params.get('q') ?? '',
    status: (params.get('site') as WebsiteStatus | null) ?? '',
    nicheId: params.get('nicho') ?? '',
    city: params.get('cidade') ?? '',
    searchId: params.get('pesquisa') ?? '',
    progress: (params.get('progresso') as CompanyProgressFilter | null) ?? '',
    page: Math.max(0, Number(params.get('p') ?? 0) || 0),
  }

  // campos de texto com atraso para não consultar a cada tecla
  const [q, setQ] = useState(filters.q)
  const [city, setCity] = useState(filters.city)
  useEffect(() => {
    const t = setTimeout(() => {
      if (q !== filters.q || city !== filters.city) update({ q, cidade: city })
    }, 350)
    return () => clearTimeout(t)
  }, [q, city])

  function update(patch: Record<string, string>, keepPage = false) {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    if (!keepPage) next.delete('p')
    setParams(next, { replace: true })
  }

  const { data, isLoading, isFetching, error } = useCompanies(organization.id, filters)
  const { can } = useOrg()
  const canWrite = can('write')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const generate = useGenerateSites(organization.id)
  const setCompleted = useSetCompaniesCompleted(organization.id)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [prospectingTarget, setProspectingTarget] = useState<ProspectingModalTarget | null>(null)

  const toggle = (cid: string) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(cid)) next.delete(cid)
      else if (next.size < MAX_BATCH) next.add(cid)
      return next
    })

  const [segmentOpen, setSegmentOpen] = useState(false)
  const suggested = useSuggestedPreset(organization.id, segmentOpen && selected.size === 1 ? [...selected][0]! : null)

  async function generateSelected(segment: SegmentChoice) {
    await generate.mutateAsync({ companyIds: [...selected], segment }).catch(() => undefined)
    setSegmentOpen(false)
    setSelected(new Set())
  }

  const selectedRows = (data?.rows ?? []).filter((r) => selected.has(r.id))
  const allSelectedDone = selectedRows.length > 0 && selectedRows.every((r) => r.lead?.[0]?.stage === 'won')

  async function toggleSelectedDone() {
    await setCompleted.mutateAsync({ companyIds: [...selected], completed: !allSelectedDone }).catch(() => undefined)
    setSelected(new Set())
  }

  async function toggleOneDone(companyId: string, currentlyDone: boolean) {
    setTogglingId(companyId)
    try {
      await setCompleted.mutateAsync({ companyIds: [companyId], completed: !currentlyDone })
    } catch {
      // erro exibido em setCompleted.error
    } finally {
      setTogglingId(null)
    }
  }

  const pages = data ? Math.ceil(data.total / COMPANIES_PAGE_SIZE) : 0

  return (
    <div className="animate-fade-up space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand-strong">Prospecção</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">Empresas</h1>
          <p className="mt-1 text-sm text-ink-3">Ordenadas pela nota de oportunidade (maiores primeiro).</p>
        </div>
        <Link to="/radar" className="inline-flex h-10 items-center rounded-lg border border-line-strong bg-surface-3 px-4 text-sm font-medium text-ink hover:bg-line">
          Nova busca no Radar
        </Link>
      </header>

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* lista + campo: sugere o que já existe e aceita qualquer texto */}
          <Input aria-label="Buscar por nome" placeholder="Buscar por nome…" list="companies-name-options" autoComplete="off"
            value={q} onChange={(e) => setQ(e.target.value)} />
          <datalist id="companies-name-options">
            {filterOptions.data?.names.map((n) => <option key={n} value={n} />)}
          </datalist>
          <Input aria-label="Cidade" placeholder="Cidade" list="companies-city-options" autoComplete="off"
            value={city} onChange={(e) => setCity(e.target.value)} />
          <datalist id="companies-city-options">
            {filterOptions.data?.cities.map((c) => <option key={c} value={c} />)}
          </datalist>
          <Select aria-label="Situação do site" value={filters.status} onChange={(e) => update({ site: e.target.value })}>
            <option value="">Todas as situações</option>
            {STATUS_OPTIONS.map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </Select>
          <Select aria-label="Nicho" value={filters.nicheId} onChange={(e) => update({ nicho: e.target.value })}>
            <option value="">Todos os nichos</option>
            {niches.data?.map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}
          </Select>
          <Select aria-label="Progresso" value={filters.progress} onChange={(e) => update({ progresso: e.target.value })}>
            <option value="">Todas (pendentes e concluídas)</option>
            <option value="open">Somente pendentes</option>
            <option value="done">Somente concluídas</option>
            <option value="stage:message_sent">Mensagem enviada</option>
            <option value="stage:replied">Respondeu</option>
            <option value="stage:interested">Interessado</option>
            <option value="stage:proposal_sent">Proposta enviada</option>
            <option value="stage:negotiation">Em negociação</option>
            <option value="stage:lost">Perdido / Sem interesse</option>
          </Select>
        </div>
        {filters.searchId && (
          <div className="mt-3">
            <button onClick={() => update({ pesquisa: '' })} className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-3 py-1 text-xs text-brand-strong">
              Somente uma busca do Radar <X className="size-3" />
            </button>
          </div>
        )}
      </Card>

      {error && <Alert>{toUserMessage(error)}</Alert>}
      {setCompleted.error && <Alert>{toUserMessage(setCompleted.error)}</Alert>}

      {canWrite && selected.size > 0 && (
        <div className="sticky top-16 z-10 flex flex-wrap items-center gap-3 rounded-xl border border-brand/30 bg-surface-2 px-4 py-3 text-sm shadow-xl lg:top-4">
          <span className="text-ink">{selected.size} selecionada(s)</span>
          <span className="text-xs text-ink-3">máximo {MAX_BATCH} por vez</span>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>Limpar</Button>
            <Button
              size="sm"
              variant="secondary"
              icon={allSelectedDone ? <RotateCcw className="size-4" /> : <CheckCircle2 className="size-4 text-brand-strong" />}
              loading={setCompleted.isPending && togglingId === null}
              onClick={() => void toggleSelectedDone()}
            >
              {allSelectedDone ? 'Reabrir selecionadas' : 'Marcar como concluído'}
            </Button>
            <Button size="sm" icon={<LayoutTemplate className="size-4" />} loading={generate.isPending} onClick={() => setSegmentOpen(true)}>
              {generate.isPending ? 'Gerando sites…' : `Gerar ${selected.size} site(s)`}
            </Button>
          </div>
        </div>
      )}
      {generate.error && <Alert>{toUserMessage(generate.error)}</Alert>}
      {generate.data && (
        <Alert tone={generate.data.some((r) => r.error) ? 'danger' : 'success'}>
          {generate.data.filter((r) => r.siteId).length} site(s) gerado(s).{' '}
          <Link to="/sites" className="font-medium underline">Ver sites</Link>
          {generate.data.filter((r) => r.error).map((r) => (
            <span key={r.companyId} className="block text-xs">Falhou: {r.name} — {r.error}</span>
          ))}
        </Alert>
      )}

      <Card className="overflow-hidden">
        {isLoading && <div className="grid place-items-center py-16"><Spinner /></div>}
        {data && data.rows.length === 0 && (
          <EmptyState icon={<Building2 className="size-5" />} title="Nenhuma empresa encontrada">
            {filters.q || filters.city || filters.status || filters.nicheId || filters.searchId || filters.progress
              ? 'Nenhuma empresa corresponde aos filtros.'
              : 'Rode uma busca no Radar para trazer empresas do Google Maps.'}
          </EmptyState>
        )}
        {data && data.rows.length > 0 && (
          <div className={clsx('overflow-x-auto transition-opacity', isFetching && 'opacity-60')}>
            <table className="w-full min-w-[1120px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-ink-3">
                  {canWrite && <th className="w-10 pl-5"><span className="sr-only">Selecionar</span></th>}
                  <th className="px-3 py-2.5 font-medium">Nota</th>
                  <th className="px-3 py-2.5 font-medium">Empresa</th>
                  <th className="px-3 py-2.5 font-medium">Local</th>
                  <th className="px-3 py-2.5 font-medium">Site</th>
                  <th className="px-3 py-2.5 font-medium">Google</th>
                  <th className="px-3 py-2.5 font-medium">Telefone</th>
                  <th className="px-3 py-2.5 font-medium">Andamento</th>
                  <th className="px-5 py-2.5 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((c) => {
                  const st = WEBSITE_STATUS[c.website_status]
                  const closed = c.business_status && c.business_status !== 'OPERATIONAL'
                  const lead = c.lead?.[0] ?? null
                  const leadStage: LeadStage = lead?.stage ?? 'found'
                  const stageMeta = LEAD_STAGES[leadStage]
                  const latestNote = getLatestProspectingNote(lead?.activities)
                  const done = leadStage === 'won'
                  const busy = togglingId === c.id
                  const hasProgress = leadStage !== 'found' || Boolean(latestNote) || Boolean(lead?.next_contact_at)
                  return (
                    <tr
                      key={c.id}
                      className={clsx(
                        'border-b border-line/60 last:border-0 transition-colors hover:bg-surface-2/60',
                        done && 'bg-brand-soft/15',
                      )}
                    >
                      {canWrite && (
                        <td className="pl-5">
                          <input type="checkbox" aria-label={`Selecionar ${c.name}`} checked={selected.has(c.id)}
                            disabled={!selected.has(c.id) && selected.size >= MAX_BATCH} onChange={() => toggle(c.id)}
                            className="size-4 accent-brand" />
                        </td>
                      )}
                      <td className="px-3 py-3"><ScorePill score={c.opportunity_score} /></td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link to={`/empresas/${c.id}`} className={clsx('font-medium hover:text-brand-strong', done ? 'text-ink-2 line-through decoration-brand/50' : 'text-ink')}>
                            {c.name}
                          </Link>
                        </div>
                        <p className="text-xs text-ink-3">
                          {c.niche?.name ?? 'Sem nicho'}
                          {closed && <span className="ml-2 text-danger">fechada</span>}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-ink-2">
                        {[c.neighborhood, c.city, c.state].filter(Boolean).join(' · ') || '—'}
                      </td>
                      <td className="px-3 py-3"><Badge tone={st.tone}>{st.label}</Badge></td>
                      <td className="px-3 py-3 text-ink-2">
                        {c.google_rating !== null ? (
                          <span className="inline-flex items-center gap-1">
                            <Star className="size-3.5 fill-warning text-warning" />
                            {Number(c.google_rating).toFixed(1).replace('.', ',')}
                            <span className="text-ink-3">({formatInt(c.google_reviews_count ?? 0)})</span>
                          </span>
                        ) : (
                          <span className="text-ink-3">sem avaliações</span>
                        )}
                        {c.google_maps_url && (
                          <a href={c.google_maps_url} target="_blank" rel="noreferrer" className="ml-2 inline-flex text-ink-3 hover:text-ink" aria-label="Abrir no Google Maps">
                            <MapPin className="size-3.5" />
                          </a>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-ink-2">{c.phone ?? '—'}</td>
                      <td className="max-w-[260px] px-3 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            setProspectingTarget({
                              companyId: c.id,
                              companyName: c.name,
                              stage: leadStage,
                              nextContactAt: lead?.next_contact_at ?? null,
                            })
                          }
                          title={latestNote?.body ?? 'Clique para descrever ou atualizar o andamento da prospecção'}
                          className={clsx(
                            'group w-full rounded-lg border px-2.5 py-1.5 text-left transition-colors',
                            hasProgress
                              ? 'border-line bg-surface-2/60 hover:border-brand/40 hover:bg-surface-2'
                              : 'border-dashed border-line-strong/80 text-ink-3 hover:border-brand/40 hover:bg-brand-soft/40 hover:text-brand-strong',
                          )}
                        >
                          {hasProgress ? (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <Badge tone={stageMeta.tone}>{stageMeta.short}</Badge>
                                <NotebookPen className="size-3 shrink-0 text-ink-3 group-hover:text-brand-strong" />
                              </div>
                              {latestNote?.body && (
                                <p className="line-clamp-2 text-xs leading-snug text-ink-2">
                                  {latestNote.body}
                                </p>
                              )}
                              {lead?.next_contact_at && (
                                <p className="inline-flex items-center gap-1 text-[11px] text-warning">
                                  <CalendarClock className="size-3 shrink-0" />
                                  {new Date(lead.next_contact_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs">
                              <NotebookPen className="size-3.5 shrink-0" />
                              Descrever andamento
                            </span>
                          )}
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-right">
                        {canWrite ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void toggleOneDone(c.id, done)}
                            title={done ? 'Clique para desmarcar como concluído' : 'Marcar empresa como concluída'}
                            className={clsx(
                              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50',
                              done
                                ? 'border-brand/40 bg-brand-soft text-brand-strong hover:border-line-strong hover:bg-surface-3 hover:text-ink-2'
                                : 'border-line-strong bg-surface-2 text-ink-3 hover:border-brand/40 hover:bg-brand-soft hover:text-brand-strong',
                            )}
                          >
                            <CheckCircle2 className="size-3.5" />
                            {busy ? 'Salvando…' : done ? 'Concluído' : 'Concluir'}
                          </button>
                        ) : done ? (
                          <Badge tone="brand">Concluído</Badge>
                        ) : (
                          <span className="text-xs text-ink-3">Pendente</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        {data && data.total > 0 && (
          <div className="flex items-center justify-between border-t border-line px-5 py-3 text-xs text-ink-3">
            <span>
              {formatInt(filters.page * COMPANIES_PAGE_SIZE + 1)}–{formatInt(Math.min((filters.page + 1) * COMPANIES_PAGE_SIZE, data.total))} de {formatInt(data.total)}
            </span>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" disabled={filters.page === 0} onClick={() => update({ p: String(filters.page - 1) }, true)} icon={<ChevronLeft className="size-4" />}>Anterior</Button>
              <Button size="sm" variant="ghost" disabled={filters.page + 1 >= pages} onClick={() => update({ p: String(filters.page + 1) }, true)}>
                Próxima <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {segmentOpen && (
        <SegmentModal
          title={selected.size === 1 ? 'Qual o segmento desta empresa?' : 'Qual o segmento destas empresas?'}
          subtitle={selected.size === 1 ? selectedRows[0]?.name : `${selected.size} empresas`}
          allowAuto={selected.size > 1}
          suggested={selected.size === 1 ? suggested.data : null}
          suggestedLoading={selected.size === 1 && suggested.isLoading}
          confirmLabel={`Gerar ${selected.size} site(s)`}
          loading={generate.isPending}
          onConfirm={(segment) => void generateSelected(segment)}
          onClose={() => setSegmentOpen(false)}
        />
      )}
      {prospectingTarget && (
        <ProspectingModal
          target={prospectingTarget}
          onClose={() => setProspectingTarget(null)}
        />
      )}
    </div>
  )
}

export function ScorePill({ score, large }: { score: number | null; large?: boolean }) {
  const tone = scoreTone(score)
  return (
    <span
      title="Nota de oportunidade (0–100)"
      className={clsx(
        'inline-grid place-items-center rounded-lg border font-display font-semibold tabular-nums',
        large ? 'size-14 text-xl' : 'size-9 text-sm',
        tone === 'brand' && 'border-brand/30 bg-brand-soft text-brand-strong',
        tone === 'warning' && 'border-warning/30 bg-warning-soft text-warning',
        tone === 'neutral' && 'border-line-strong bg-surface-3 text-ink-2',
      )}
    >
      {score ?? '—'}
    </span>
  )
}
