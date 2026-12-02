import { renderSite, templateLabel, validateDoc } from '@lynus/site-kit'
import { LayoutTemplate, MessageCircle, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Alert, Badge, Button, Card, EmptyState, Spinner } from '@/components/ui'
import { WhatsappModal } from '@/features/outreach/WhatsappModal'
import type { WhatsappTarget } from '@/features/outreach/whatsapp'
import { toUserMessage } from '@/lib/errors'
import { useCurrentOrg, useOrg } from '@/providers/OrgProvider'
import { SITE_STATUS, useDeleteSite, useSites } from './api'

export function SitesPage() {
  const { organization } = useCurrentOrg()
  const { data, isLoading, error } = useSites(organization.id)
  const { can } = useOrg()
  const canDelete = can('manage_org')
  const del = useDeleteSite(organization.id)
  const [confirming, setConfirming] = useState<string | null>(null)
  const [waTarget, setWaTarget] = useState<WhatsappTarget | null>(null)

  return (
    <div className="animate-fade-up space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand-strong">Produção</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">Sites</h1>
          <p className="mt-1 text-sm text-ink-3">Sites gerados a partir das empresas. Revise e aprove antes de publicar.</p>
        </div>
        <Link to="/empresas" className="inline-flex h-10 items-center rounded-lg border border-line-strong bg-surface-3 px-4 text-sm font-medium text-ink hover:bg-line">
          Gerar a partir de empresas
        </Link>
      </header>

      {isLoading && <div className="grid place-items-center py-16"><Spinner /></div>}
      {error && <Alert>{toUserMessage(error)}</Alert>}
      {del.error && <Alert>Não foi possível excluir: {toUserMessage(del.error)}</Alert>}
      {data && data.length === 0 && (
        <Card>
          <EmptyState icon={<LayoutTemplate className="size-5" />} title="Nenhum site gerado ainda">
            Em <Link to="/empresas" className="text-brand-strong hover:underline">Empresas</Link>, abra uma empresa e clique em “Gerar site”, ou selecione várias para gerar em lote.
          </EmptyState>
        </Card>
      )}
      {data && data.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((s) => {
            const st = SITE_STATUS[s.status]
            const published = s.status === 'published'
            return (
              <div key={s.id} className="group overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-line-strong">
                <Link to={`/sites/${s.id}`} className="block">
                  <Thumb snapshot={s.current?.snapshot} />
                </Link>
                <div className="flex items-start justify-between gap-3 p-4">
                  <Link to={`/sites/${s.id}`} className="min-w-0">
                    <p className="truncate font-medium text-ink group-hover:text-brand-strong">{s.name}</p>
                    <p className="truncate text-xs text-ink-3">
                      {s.slug} · {validateDoc(s.current?.snapshot) ? templateLabel(s.current.snapshot.theme.layout, s.current.snapshot.theme.style, s.current.snapshot.theme.dna, s.current.snapshot.theme.html) : '—'} · v{s.current?.version_number ?? '—'} · {new Date(s.updated_at).toLocaleDateString('pt-BR')}
                    </p>
                  </Link>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Badge tone={st.tone}>{st.label}</Badge>
                    {s.company && (
                      <button
                        onClick={() =>
                          setWaTarget({
                            companyId: s.company!.id,
                            companyName: s.company!.name,
                            city: s.company!.city,
                            neighborhood: s.company!.neighborhood,
                            phone: s.company!.phone,
                            whatsapp: s.company!.whatsapp,
                            googleRating: s.company!.google_rating === null ? null : Number(s.company!.google_rating),
                            googleReviewsCount: s.company!.google_reviews_count,
                            siteSlug: s.slug,
                          })
                        }
                        title="Enviar mensagem no WhatsApp do cliente"
                        aria-label={`Enviar WhatsApp para ${s.name}`}
                        className="rounded-md p-1.5 text-brand-strong hover:bg-brand-soft"
                      >
                        <MessageCircle className="size-4" />
                      </button>
                    )}
                    {canDelete && confirming !== s.id && (
                      <button
                        onClick={() => setConfirming(s.id)}
                        disabled={published}
                        title={published ? 'Tire o site do ar antes de excluir' : 'Excluir site'}
                        aria-label={`Excluir site ${s.slug}`}
                        className="rounded-md p-1.5 text-ink-3 hover:bg-danger-soft hover:text-danger disabled:opacity-30"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </div>
                </div>
                {confirming === s.id && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-danger/25 bg-danger-soft px-4 py-3 text-xs text-ink-2">
                    <span className="flex-1">Excluir este site e todas as versões? Não pode ser desfeito.</span>
                    <Button size="sm" variant="ghost" onClick={() => setConfirming(null)}>Cancelar</Button>
                    <Button size="sm" variant="danger" loading={del.isPending && del.variables === s.id}
                      onClick={() => del.mutate(s.id, { onSettled: () => setConfirming(null) })}>
                      Excluir
                    </Button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
      {waTarget && <WhatsappModal target={waTarget} onClose={() => setWaTarget(null)} />}
    </div>
  )
}

/** Miniatura: o próprio site renderizado e reduzido (sem scripts, sem interação). */
function Thumb({ snapshot }: { snapshot: unknown }) {
  const html = useMemo(() => (validateDoc(snapshot) ? renderSite(snapshot) : null), [snapshot])
  return (
    <div className="relative h-48 overflow-hidden border-b border-line bg-surface-2">
      {html ? (
        <iframe
          title="Miniatura do site"
          srcDoc={html}
          sandbox=""
          loading="lazy"
          tabIndex={-1}
          className="pointer-events-none absolute left-0 top-0 h-[400%] w-[400%] origin-top-left scale-[0.25] border-0"
        />
      ) : (
        <div className="grid h-full place-items-center text-xs text-ink-3">Sem prévia</div>
      )}
    </div>
  )
}
