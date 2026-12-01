import { ArrowLeft, CheckCircle2, ExternalLink, Globe, LayoutTemplate, MapPin, MessageCircle, Phone, RefreshCw, RotateCcw, Star } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Alert, Badge, Button, Card, CardHeader, EmptyState, Spinner } from '@/components/ui'
import { WhatsappModal } from '@/features/outreach/WhatsappModal'
import { formatBrPhone } from '@/features/outreach/whatsapp'
import { toUserMessage } from '@/lib/errors'
import { formatInt } from '@/lib/format'
import { useCurrentOrg, useOrg } from '@/providers/OrgProvider'
import { RadarError, useCompany, useRecheckWebsite, useSetCompaniesCompleted, WEBSITE_STATUS } from '../radar/api'
import { scoreBreakdown } from '../radar/score'
import { SITE_STATUS, useCompanySites, useGenerateSites, useSuggestedPreset, type SegmentChoice } from '../sites/api'
import { SegmentModal } from '../sites/SegmentModal'
import { ScorePill } from './CompaniesPage'
import { LEAD_STAGES, type LeadStage } from './prospecting'
import { ProspectingCard } from './ProspectingPanel'

const SOURCE_LABELS: Record<string, string> = {
  google_places: 'Google Maps',
  website: 'Site',
  instagram: 'Instagram',
  facebook: 'Facebook',
  directory: 'Diretório',
  search_engine: 'Buscador',
  manual: 'Manual',
  customer_provided: 'Informado pelo cliente',
  other: 'Outra',
}

const dt = (s: string | null) => (s ? new Date(s).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—')

export function CompanyPage() {
  const { id = '' } = useParams()
  const { organization } = useCurrentOrg()
  const { can } = useOrg()
  const { data, isLoading, error } = useCompany(organization.id, id)
  const recheck = useRecheckWebsite(organization.id, id)
  const sites = useCompanySites(organization.id, id)
  const generate = useGenerateSites(organization.id)
  const setCompleted = useSetCompaniesCompleted(organization.id)
  const navigate = useNavigate()
  const [whatsappOpen, setWhatsappOpen] = useState(false)
  const [segmentOpen, setSegmentOpen] = useState(false)
  const suggested = useSuggestedPreset(organization.id, segmentOpen ? id : null)

  async function onGenerate(segment: SegmentChoice) {
    const [r] = await generate.mutateAsync({ companyIds: [id], segment }).catch(() => [])
    setSegmentOpen(false)
    if (r?.siteId) navigate(`/sites/${r.siteId}`)
  }

  if (isLoading) return <div className="grid place-items-center py-24"><Spinner className="size-6" /></div>
  if (error) return <Alert>{toUserMessage(error)}</Alert>
  if (!data?.company) {
    return (
      <EmptyState title="Empresa não encontrada">
        <Link to="/empresas" className="text-brand-strong hover:underline">Voltar para a lista</Link>
      </EmptyState>
    )
  }

  const c = data.company
  const st = WEBSITE_STATUS[c.website_status]
  const lead = c.lead?.[0] ?? null
  const leadStage: LeadStage = lead?.stage ?? 'found'
  const stageMeta = LEAD_STAGES[leadStage]
  const isDone = leadStage === 'won'
  const score = scoreBreakdown({ ...c, google_rating: c.google_rating === null ? null : Number(c.google_rating) })
  const address = [
    [c.street, c.number].filter(Boolean).join(', '),
    c.neighborhood,
    [c.city, c.state].filter(Boolean).join(' - '),
    c.postal_code,
  ].filter(Boolean).join(' · ')

  return (
    <div className="animate-fade-up space-y-6">
      <Link to="/empresas" className="inline-flex items-center gap-1.5 text-xs text-ink-3 hover:text-ink-2">
        <ArrowLeft className="size-3.5" /> Empresas
      </Link>

      <header className="flex flex-wrap items-start gap-4">
        <ScorePill score={c.opportunity_score} large />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-semibold text-ink">{c.name}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink-3">
            <Badge tone={st.tone}>{st.label}</Badge>
            {leadStage !== 'found' && <Badge tone={stageMeta.tone}>{stageMeta.label}</Badge>}
            {c.niche?.name && <span>{c.niche.name}</span>}
            {c.business_status && c.business_status !== 'OPERATIONAL' && <Badge tone="danger">Fechada no Google</Badge>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {can('write') && (
            <Button
              variant={isDone ? 'ghost' : 'secondary'}
              loading={setCompleted.isPending}
              icon={isDone ? <RotateCcw className="size-4" /> : <CheckCircle2 className="size-4 text-brand-strong" />}
              onClick={() => setCompleted.mutate({ companyIds: [c.id], completed: !isDone })}
            >
              {isDone ? 'Reabrir' : 'Marcar como concluído'}
            </Button>
          )}
          <Button variant="secondary" icon={<MessageCircle className="size-4 text-brand-strong" />} onClick={() => setWhatsappOpen(true)}>
            Enviar no WhatsApp
          </Button>
          {c.google_maps_url && (
            <a href={c.google_maps_url} target="_blank" rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong bg-surface-3 px-4 text-sm font-medium text-ink hover:bg-line">
              <MapPin className="size-4" /> Abrir no Google Maps
            </a>
          )}
          {can('write') && (
            <Button loading={generate.isPending} icon={<LayoutTemplate className="size-4" />} onClick={() => setSegmentOpen(true)}>
              {sites.data && sites.data.length > 0 ? 'Gerar outro site' : 'Gerar site'}
            </Button>
          )}
          {can('write') && (
            <Button variant="secondary" loading={recheck.isPending} icon={<RefreshCw className="size-4" />} onClick={() => recheck.mutate()}>
              Verificar site novamente
            </Button>
          )}
        </div>
      </header>

      {generate.error && <Alert>{toUserMessage(generate.error)}</Alert>}
      {setCompleted.error && <Alert>{toUserMessage(setCompleted.error)}</Alert>}
      {generate.data?.[0]?.error && <Alert>Não foi possível gerar o site: {generate.data[0].error}</Alert>}
      {sites.data && sites.data.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink-3">
          Sites desta empresa:
          {sites.data.map((st) => (
            <Link key={st.id} to={`/sites/${st.id}`} className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1 text-xs text-ink-2 hover:text-ink">
              {st.slug} <Badge tone={SITE_STATUS[st.status].tone}>{SITE_STATUS[st.status].label}</Badge>
            </Link>
          ))}
        </div>
      )}
      {recheck.error && <Alert>{recheck.error instanceof RadarError ? recheck.error.message : toUserMessage(recheck.error)}</Alert>}
      {recheck.data && (
        <Alert tone="success">
          Verificação concluída: {WEBSITE_STATUS[recheck.data.website_status].label}
          {recheck.data.detail ? ` — ${recheck.data.detail}` : ''}.
        </Alert>
      )}

      <ProspectingCard companyId={c.id} stage={leadStage} nextContactAt={lead?.next_contact_at} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Contato e endereço" description={`Dados do Google atualizados em ${dt(c.places_refreshed_at)}`} />
          <dl className="divide-y divide-line/60 text-sm">
            <Row icon={<Phone className="size-4" />} label="Telefone">
              {c.phone ? <a href={`tel:${c.phone.replace(/[^\d+]/g, '')}`} className="hover:text-brand-strong">{c.phone}</a> : '—'}
            </Row>
            <Row icon={<MessageCircle className="size-4" />} label="WhatsApp">
              {c.whatsapp ? (
                <button type="button" onClick={() => setWhatsappOpen(true)} className="text-brand-strong hover:underline">
                  {formatBrPhone(c.whatsapp)}
                </button>
              ) : (
                <button type="button" onClick={() => setWhatsappOpen(true)} className="text-xs text-ink-3 hover:text-brand-strong">
                  Informar e abrir conversa
                </button>
              )}
            </Row>
            <Row icon={<MapPin className="size-4" />} label="Endereço">{address || '—'}</Row>
            <Row icon={<Star className="size-4" />} label="Google">
              {c.google_rating !== null
                ? `${Number(c.google_rating).toFixed(1).replace('.', ',')} de 5 · ${formatInt(c.google_reviews_count ?? 0)} avaliações`
                : 'Sem avaliações'}
            </Row>
          </dl>
        </Card>

        <Card>
          <CardHeader title="Presença digital" description={`Última verificação: ${dt(c.website_checked_at)}`} />
          <dl className="divide-y divide-line/60 text-sm">
            <Row icon={<Globe className="size-4" />} label="Site"><ExtLink url={c.website_url} /></Row>
            <Row label="Instagram"><ExtLink url={c.instagram_url} /></Row>
            <Row label="Facebook"><ExtLink url={c.facebook_url} /></Row>
          </dl>
          {c.website_status === 'no_site_found' && (
            <p className="border-t border-line px-5 py-3 text-xs text-ink-3">
              “Sem site localizado” quer dizer que o perfil do Google não informa site. A empresa ainda pode ter um — confirme antes de abordar.
            </p>
          )}
        </Card>

        <Card>
          <CardHeader title={`Nota de oportunidade: ${c.opportunity_score ?? '—'}`} description="Quanto maior, melhor candidata a um site novo." />
          <ul className="space-y-3 p-5 text-sm">
            {score.closed && <li className="text-danger">Empresa fechada no Google: nota zerada.</li>}
            {score.parts.map((p) => (
              <li key={p.label}>
                <div className="flex justify-between text-xs">
                  <span className="text-ink-2">{p.label}</span>
                  <span className="tabular-nums text-ink-3">{p.points}/{p.max}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-3">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${(p.points / p.max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader title="Fontes consultadas" description="De onde veio cada informação." />
          {data.sources.length === 0 ? (
            <EmptyState title="Nenhuma fonte registrada" />
          ) : (
            <ul className="divide-y divide-line/60 text-sm">
              {data.sources.map((s) => (
                <li key={s.id} className="px-5 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium text-ink">{SOURCE_LABELS[s.source_type] ?? s.source_type}</span>
                    <span className="text-xs text-ink-3">{dt(s.fetched_at)}</span>
                  </div>
                  {s.excerpt && <p className="mt-0.5 text-xs text-ink-3">{s.excerpt}</p>}
                  {s.url && (
                    <a href={s.url} target="_blank" rel="noreferrer" className="mt-0.5 block truncate text-xs text-brand-strong hover:underline">{s.url}</a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      {segmentOpen && (
        <SegmentModal
          title="Qual o segmento desta empresa?"
          subtitle={c.name}
          suggested={suggested.data}
          suggestedLoading={suggested.isLoading}
          confirmLabel="Gerar site"
          loading={generate.isPending}
          onConfirm={(segment) => void onGenerate(segment)}
          onClose={() => setSegmentOpen(false)}
        />
      )}
      {whatsappOpen && (
        <WhatsappModal
          target={{
            companyId: c.id,
            companyName: c.name,
            city: c.city,
            neighborhood: c.neighborhood,
            phone: c.phone,
            whatsapp: c.whatsapp,
            googleRating: c.google_rating === null ? null : Number(c.google_rating),
            googleReviewsCount: c.google_reviews_count,
            siteSlug: sites.data?.[0]?.slug ?? null,
          }}
          onClose={() => setWhatsappOpen(false)}
        />
      )}
    </div>
  )
}

function Row({ icon, label, children }: { icon?: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-3 px-5 py-3">
      <dt className="flex items-center gap-2 text-ink-3">{icon}{label}</dt>
      <dd className="min-w-0 break-words text-ink-2">{children}</dd>
    </div>
  )
}

function ExtLink({ url }: { url: string | null }) {
  if (!url) return <span className="text-ink-3">—</span>
  return (
    <a href={url} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-1 text-brand-strong hover:underline">
      <span className="truncate">{url.replace(/^https?:\/\//, '')}</span>
      <ExternalLink className="size-3 shrink-0" />
    </a>
  )
}
