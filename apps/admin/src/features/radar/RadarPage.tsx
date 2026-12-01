import { clsx } from 'clsx'
import { ArrowRight, KeyRound, Radar, Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Alert, Badge, Button, Card, CardHeader, EmptyState, Field, Input, Select, Spinner } from '@/components/ui'
import { toUserMessage } from '@/lib/errors'
import { formatInt, formatUSDPrecise } from '@/lib/format'
import { useCurrentOrg, useOrg } from '@/providers/OrgProvider'
import type { JobStatus } from '@/types/database'
import {
  PRICE_PER_CALL_USD,
  RadarError,
  RESULTS_PER_PAGE,
  useNiches,
  useRadarSearches,
  useRadarUsage,
  sameCity,
  useCities,
  useRunSearch,
  type SearchResult,
} from './api'

export const UFS = [
  'AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA',
  'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO',
]

const OTHER = '__outro__'

export function RadarPage() {
  const { organization } = useCurrentOrg()
  const { can } = useOrg()
  return (
    <div className="animate-fade-up space-y-6">
      <header>
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand-strong">Prospecção</p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">Radar de oportunidades</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-3">
          Busca empresas no Google Maps por nicho e cidade, verifica se o site está no ar e dá uma nota de oportunidade.
        </p>
      </header>
      {can('write') ? (
        <SearchForm orgId={organization.id} />
      ) : (
        <Alert>Seu papel nesta organização é somente leitura: você pode ver o histórico, mas não rodar buscas.</Alert>
      )}
      <History orgId={organization.id} />
    </div>
  )
}

/* ------------------------------------------------------------------ formulário */
function SearchForm({ orgId }: { orgId: string }) {
  const niches = useNiches()
  const usage = useRadarUsage(orgId)
  const run = useRunSearch(orgId)
  const [form, setForm] = useState({ niche: '', term: '', city: '', state: '', neighborhood: '', pages: 1, skipWithSite: true })
  const [formError, setFormError] = useState<string | null>(null)
  const [result, setResult] = useState<SearchResult | null>(null)

  const cities = useCities(form.state)
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }))
  const isOther = form.niche === OTHER
  const maxCost = form.pages * PRICE_PER_CALL_USD
  const remaining = usage.data ? usage.data.limit_usd - usage.data.spent_usd : null
  const overLimit = remaining !== null && maxCost > remaining + 1e-9

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError(null)
    setResult(null)
    if (!form.niche) return setFormError('Escolha um nicho.')
    if (isOther && form.term.trim().length < 2) return setFormError('Digite o que procurar (ex.: "barbearia").')
    if (!form.state) return setFormError('Escolha a UF.')
    if (form.city.trim().length < 2) return setFormError('Escolha a cidade.')
    const official = cities.data?.find((c) => sameCity(c, form.city))
    if (cities.data && !official) return setFormError(`"${form.city.trim()}" não é uma cidade de ${form.state}. Escolha uma da lista.`)
    try {
      const r = await run.mutateAsync({
        niche_id: isOther ? null : form.niche,
        term: isOther ? form.term.trim() : form.term.trim() || null,
        city: official ?? form.city.trim(),
        state: form.state || null,
        neighborhood: form.neighborhood.trim() || null,
        max_pages: form.pages,
        skip_with_site: form.skipWithSite,
      })
      setResult(r)
    } catch {
      /* erro exibido abaixo a partir de run.error */
    }
  }

  const err = run.error
  const missingKey = err instanceof RadarError && err.code === 'missing_google_key'

  return (
    <Card>
      <CardHeader title="Nova busca" description="Cada página traz até 20 empresas e conta como uma chamada à API do Google." />
      <form onSubmit={onSubmit} className="grid gap-6 p-5 lg:grid-cols-[1fr_280px]" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nicho">
            {(id) => (
              <Select id={id} value={form.niche} onChange={(e) => set('niche', e.target.value)} disabled={niches.isLoading}>
                <option value="">Selecione…</option>
                {niches.data?.map((n) => (
                  <option key={n.id} value={n.id}>{n.name}</option>
                ))}
                <option value={OTHER}>Outro (digitar)</option>
              </Select>
            )}
          </Field>
          <Field
            label={isOther ? 'O que procurar' : 'Termo de busca (opcional)'}
            hint={isOther ? 'Ex.: barbearia, pet shop, clínica veterinária' : niches.data?.find((n) => n.id === form.niche)?.search_keywords[0] ? `Padrão do nicho: "${niches.data.find((n) => n.id === form.niche)!.search_keywords[0]}"` : undefined}
          >
            {(id, d) => (
              <Input id={id} aria-describedby={d} value={form.term} maxLength={80} onChange={(e) => set('term', e.target.value)} placeholder={isOther ? 'barbearia' : 'usar o padrão do nicho'} />
            )}
          </Field>
          <div className="grid grid-cols-[96px_1fr] gap-3">
            <Field label="UF">
              {(id) => (
                <Select id={id} value={form.state} onChange={(e) => setForm((f) => ({ ...f, state: e.target.value, city: '' }))}>
                  <option value="">—</option>
                  {UFS.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
                </Select>
              )}
            </Field>
            <Field
              label="Cidade"
              hint={cities.isLoading ? 'Carregando cidades…' : cities.error ? 'Lista do IBGE indisponível: digite o nome da cidade.' : undefined}
            >
              {(id, d) => (
                <>
                  <Input
                    id={id}
                    aria-describedby={d}
                    list="radar-cities"
                    autoComplete="off"
                    value={form.city}
                    maxLength={80}
                    disabled={!form.state}
                    onChange={(e) => set('city', e.target.value)}
                    placeholder={form.state ? `Digite ou escolha (${cities.data?.length ?? '…'} cidades)` : 'Escolha a UF primeiro'}
                  />
                  <datalist id="radar-cities">
                    {cities.data?.map((c) => <option key={c} value={c} />)}
                  </datalist>
                </>
              )}
            </Field>
          </div>
          <Field label="Bairro (opcional)">
            {(id) => <Input id={id} value={form.neighborhood} maxLength={80} onChange={(e) => set('neighborhood', e.target.value)} placeholder="Ex.: Centro" />}
          </Field>
          <Field label="Quantidade">
            {(id) => (
              <Select id={id} value={form.pages} onChange={(e) => set('pages', Number(e.target.value))}>
                {[1, 2, 3].map((p) => (
                  <option key={p} value={p}>Até {p * RESULTS_PER_PAGE} empresas</option>
                ))}
              </Select>
            )}
          </Field>
          <label className="flex cursor-pointer items-start gap-3 self-end rounded-xl border border-line bg-surface-2 px-3.5 py-2.5">
            <input
              type="checkbox"
              className="mt-0.5 size-4 accent-brand"
              checked={form.skipWithSite}
              onChange={(e) => set('skipWithSite', e.target.checked)}
            />
            <span className="text-sm">
              <span className="font-medium text-ink">Só empresas sem site ativo</span>
              <span className="block text-[11px] text-ink-3">Descarta quem já tem site no ar. Sites fora do ar e só redes sociais continuam.</span>
            </span>
          </label>
        </div>

        <aside className="flex flex-col justify-between gap-4 rounded-xl border border-line bg-surface-2 p-4">
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-ink-3">Custo máximo desta busca</p>
              <p className="font-display text-xl font-semibold text-ink">{formatUSDPrecise(maxCost)}</p>
              <p className="text-[11px] text-ink-3">{form.pages} chamada{form.pages > 1 ? 's' : ''} × {formatUSDPrecise(PRICE_PER_CALL_USD)} (estimativa)</p>
            </div>
            {usage.data && (
              <div>
                <div className="flex justify-between text-xs text-ink-3">
                  <span>Gasto no mês</span>
                  <span>{formatUSDPrecise(usage.data.spent_usd)} de {formatUSDPrecise(usage.data.limit_usd)}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3">
                  <div
                    className={clsx('h-full rounded-full', overLimit ? 'bg-danger' : 'bg-brand')}
                    style={{ width: `${Math.min(100, (usage.data.spent_usd / Math.max(usage.data.limit_usd, 0.0001)) * 100)}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-ink-3">{formatInt(usage.data.searches)} busca(s) este mês · limite ajustável em Organização</p>
              </div>
            )}
          </div>
          <Button type="submit" size="lg" loading={run.isPending} disabled={overLimit} icon={<Search className="size-4" />}>
            {run.isPending ? 'Buscando e verificando sites…' : 'Buscar empresas'}
          </Button>
        </aside>

        <div className="space-y-3 lg:col-span-2">
          {formError && <Alert>{formError}</Alert>}
          {overLimit && <Alert>Esta busca ultrapassaria o limite mensal. Reduza a quantidade ou aumente o limite em Organização.</Alert>}
          {err && !missingKey && <Alert>{err instanceof RadarError ? err.message : toUserMessage(err)}</Alert>}
          {missingKey && <MissingKeyHelp />}
          {result && (
            <Alert tone="success">
              <p>
                <strong>{formatInt(result.results_count)}</strong> empresas encontradas para “{result.text_query}” —{' '}
                {formatInt(result.new_companies)} novas, {formatInt(result.updated_companies)} já existiam (dados atualizados).
                {!!result.skipped_with_site && ` ${formatInt(result.skipped_with_site)} com site ativo foram descartadas.`}
                Custo estimado: {formatUSDPrecise(result.estimated_cost_usd)}.
              </p>
              {result.results_count > 0 && (
                <Link to={`/empresas?pesquisa=${result.search_id}`} className="mt-1 inline-flex items-center gap-1 font-medium underline">
                  Ver empresas desta busca <ArrowRight className="size-3.5" />
                </Link>
              )}
            </Alert>
          )}
        </div>
      </form>
    </Card>
  )
}

function MissingKeyHelp() {
  return (
    <div className="rounded-xl border border-warning/30 bg-warning-soft p-4 text-sm text-ink-2">
      <p className="flex items-center gap-2 font-medium text-warning"><KeyRound className="size-4" /> Falta a chave do Google Maps</p>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs">
        <li>No Google Cloud Console, crie um projeto e ative o faturamento.</li>
        <li>Ative a <strong>Places API (New)</strong> e crie uma chave de API restrita a ela.</li>
        <li>
          Cadastre a chave como segredo do Supabase:{' '}
          <code className="rounded bg-surface-3 px-1">npx supabase secrets set GOOGLE_MAPS_API_KEY=…</code> (nuvem) ou no arquivo{' '}
          <code className="rounded bg-surface-3 px-1">supabase/functions/.env</code> (local).
        </li>
      </ol>
    </div>
  )
}

/* ------------------------------------------------------------------ histórico */
const STATUS: Record<JobStatus, { label: string; tone: 'brand' | 'warning' | 'danger' | 'neutral' | 'info' }> = {
  pending: { label: 'Na fila', tone: 'neutral' },
  running: { label: 'Rodando', tone: 'info' },
  completed: { label: 'Concluída', tone: 'brand' },
  failed: { label: 'Falhou', tone: 'danger' },
  cancelled: { label: 'Cancelada', tone: 'neutral' },
}

function History({ orgId }: { orgId: string }) {
  const { data, isLoading, error } = useRadarSearches(orgId)
  return (
    <Card>
      <CardHeader title="Buscas recentes" description="As 20 últimas buscas desta organização." />
      {isLoading && <div className="grid place-items-center py-10"><Spinner /></div>}
      {error && <div className="p-5"><Alert>{toUserMessage(error)}</Alert></div>}
      {data && data.length === 0 && (
        <EmptyState icon={<Radar className="size-5" />} title="Nenhuma busca ainda">
          As buscas feitas aqui aparecem nesta lista, com resultados e custo.
        </EmptyState>
      )}
      {data && data.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-ink-3">
                <th className="px-5 py-2.5 font-medium">Quando</th>
                <th className="px-3 py-2.5 font-medium">Busca</th>
                <th className="px-3 py-2.5 text-right font-medium">Empresas</th>
                <th className="px-3 py-2.5 text-right font-medium">Novas</th>
                <th className="px-3 py-2.5 text-right font-medium">Custo</th>
                <th className="px-3 py-2.5 font-medium">Situação</th>
                <th className="px-5 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {data.map((s) => {
                const params = (s.params ?? {}) as { text_query?: string }
                const st = STATUS[s.status]
                return (
                  <tr key={s.id} className="border-b border-line/60 last:border-0">
                    <td className="whitespace-nowrap px-5 py-3 text-ink-3">
                      {new Date(s.created_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td className="px-3 py-3 text-ink">
                      {params.text_query ?? '—'}
                      {s.error && <p className="text-xs text-danger">{s.error}</p>}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatInt(s.results_count)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatInt(s.new_companies)}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-ink-2">{formatUSDPrecise(Number(s.estimated_cost_usd))}</td>
                    <td className="px-3 py-3"><Badge tone={st.tone}>{st.label}</Badge></td>
                    <td className="px-5 py-3 text-right">
                      {s.results_count > 0 && (
                        <Link to={`/empresas?pesquisa=${s.id}`} className="text-xs text-brand-strong hover:underline">Ver empresas</Link>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
