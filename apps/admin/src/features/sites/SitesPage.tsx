import { renderSite, validateDoc } from '@lynus/site-kit'
import { LayoutTemplate } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'
import { Alert, Badge, Card, EmptyState, Spinner } from '@/components/ui'
import { toUserMessage } from '@/lib/errors'
import { useCurrentOrg } from '@/providers/OrgProvider'
import { SITE_STATUS, useSites } from './api'

export function SitesPage() {
  const { organization } = useCurrentOrg()
  const { data, isLoading, error } = useSites(organization.id)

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
            return (
              <Link key={s.id} to={`/sites/${s.id}`} className="group overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-line-strong">
                <Thumb snapshot={s.current?.snapshot} />
                <div className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink group-hover:text-brand-strong">{s.name}</p>
                    <p className="text-xs text-ink-3">
                      v{s.current?.version_number ?? '—'} · {new Date(s.updated_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <Badge tone={st.tone}>{st.label}</Badge>
                </div>
              </Link>
            )
          })}
        </div>
      )}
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
          className="pointer-events-none absolute left-0 top-0 h-[800px] w-[1280px] origin-top-left scale-[0.3] border-0"
        />
      ) : (
        <div className="grid h-full place-items-center text-xs text-ink-3">Sem prévia</div>
      )}
    </div>
  )
}
