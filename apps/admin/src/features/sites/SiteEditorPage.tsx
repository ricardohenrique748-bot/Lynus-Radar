import { FONT_CHOICES, presetFor, renderSite, validateDoc, type Item, type Section, type SiteDoc } from '@lynus/site-kit'
import { clsx } from 'clsx'
import {
  ArrowDown, ArrowLeft, ArrowUp, Check, Download, Eye, EyeOff, Monitor, Plus, RotateCcw, Save, Shuffle, Smartphone, Trash2,
} from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Alert, Badge, Button, EmptyState, Field, Input, Select, Spinner } from '@/components/ui'
import { toUserMessage } from '@/lib/errors'
import { useCurrentOrg, useOrg } from '@/providers/OrgProvider'
import { buildDoc, SITE_STATUS, useSaveVersion, useSite, useSiteStatus } from './api'

const SECTION_LABELS: Record<Section['type'], string> = {
  header: 'Cabeçalho',
  hero: 'Destaque principal',
  about: 'Sobre',
  services: 'Serviços',
  differentials: 'Diferenciais',
  reviews: 'Avaliações do Google',
  location: 'Localização',
  contact: 'Contato',
  footer: 'Rodapé',
}
const VARIANTS: Partial<Record<Section['type'], Array<[string, string]>>> = {
  hero: [['centered', 'Centralizado'], ['split', 'Dividido']],
  services: [['grid', 'Cartões'], ['list', 'Lista']],
  location: [['map', 'Com mapa'], ['simple', 'Só endereço']],
}
const FIELD_LABELS: Record<string, string> = {
  eyebrow: 'Chamada pequena', headline: 'Título', subheadline: 'Subtítulo', cta_label: 'Texto do botão',
  title: 'Título', text: 'Texto', intro: 'Introdução', name: 'Nome', address: 'Endereço', hours_note: 'Horário (observação)',
  phone: 'Telefone', whatsapp: 'WhatsApp (55 + DDD + número)', instagram: 'Instagram (link)', facebook: 'Facebook (link)',
  maps_url: 'Link do Google Maps', rating: 'Nota no Google', count: 'Nº de avaliações no Google',
}
/** Dados reais do Google: só leitura. */
const READ_ONLY = new Set(['rating', 'count'])
const NULLABLE = new Set(['phone', 'whatsapp', 'instagram', 'facebook', 'maps_url'])
const LONG_TEXT = new Set(['text', 'subheadline', 'intro', 'hours_note'])

export function SiteEditorPage() {
  const { id = '' } = useParams()
  const { organization } = useCurrentOrg()
  const { data, isLoading, error } = useSite(organization.id, id)

  if (isLoading) return <div className="grid place-items-center py-24"><Spinner className="size-6" /></div>
  if (error) return <Alert>{toUserMessage(error)}</Alert>
  if (!data) {
    return (
      <EmptyState title="Site não encontrado">
        <Link to="/sites" className="text-brand-strong hover:underline">Voltar para Sites</Link>
      </EmptyState>
    )
  }
  if (!data.doc) return <Alert>Este site não tem uma versão válida para editar.</Alert>
  // chave pela versão: ao salvar/restaurar, o editor recomeça da versão nova
  return <Editor key={`${data.site.id}-${data.site.current?.version_number}`} data={data as EditorData} orgId={organization.id} />
}

type EditorData = NonNullable<ReturnType<typeof useSite>['data']> & { doc: SiteDoc }

function Editor({ data, orgId }: { data: EditorData; orgId: string }) {
  const { site, company, versions } = data
  const { can } = useOrg()
  const editable = can('write') && site.status !== 'archived'
  const [doc, setDoc] = useState<SiteDoc>(data.doc)
  const [dirty, setDirty] = useState(false)
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [tab, setTab] = useState<'content' | 'visual' | 'versions'>('content')
  const [open, setOpen] = useState<string | null>(doc.sections.find((s) => s.type === 'hero')?.id ?? null)
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)
  const [confirmArchive, setConfirmArchive] = useState(false)
  const navigate = useNavigate()
  const save = useSaveVersion(orgId, site.id)
  const status = useSiteStatus(orgId, site.id)
  const html = useMemo(() => renderSite(doc), [doc])
  const st = SITE_STATUS[site.status]

  const update = (fn: (d: SiteDoc) => SiteDoc) => {
    setDoc((d) => fn(structuredClone(d)))
    setDirty(true)
    setMsg(null)
  }
  const updateSection = (sid: string, fn: (s: Section) => void) =>
    update((d) => {
      const s = d.sections.find((x) => x.id === sid)
      if (s) fn(s)
      return d
    })
  const move = (index: number, delta: number) =>
    update((d) => {
      const j = index + delta
      if (j < 0 || j >= d.sections.length) return d
      ;[d.sections[index], d.sections[j]] = [d.sections[j]!, d.sections[index]!]
      return d
    })

  async function persist(next: SiteDoc, note: string, okText: string) {
    try {
      await save.mutateAsync({ doc: next, note })
      setMsg({ tone: 'success', text: okText })
    } catch (e) {
      setMsg({ tone: 'danger', text: toUserMessage(e) })
    }
  }

  async function newVariation() {
    if (!company) return
    const next = await buildDoc(company, String(Date.now()))
    await persist(next, 'Nova variação gerada', 'Nova variação salva. A anterior continua no histórico de versões.')
  }

  function download() {
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${site.slug}.html`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="animate-fade-up -mx-4 -my-6 flex min-h-[calc(100dvh-3.5rem)] flex-col sm:-mx-6 lg:-mx-10 lg:-my-10 lg:min-h-dvh">
      {/* Barra superior */}
      <div className="flex flex-wrap items-center gap-3 border-b border-line bg-surface px-4 py-3 sm:px-6">
        <Link to="/sites" className="text-ink-3 hover:text-ink" aria-label="Voltar para Sites"><ArrowLeft className="size-4" /></Link>
        <div className="min-w-0">
          <p className="truncate font-display font-semibold text-ink">{site.name}</p>
          <p className="text-[11px] text-ink-3">
            Versão {site.current?.version_number} {dirty && <span className="text-warning">· alterações não salvas</span>}
          </p>
        </div>
        <Badge tone={st.tone}>{st.label}</Badge>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-line-strong p-0.5">
            {(['desktop', 'mobile'] as const).map((d) => (
              <button key={d} onClick={() => setDevice(d)} aria-label={d === 'desktop' ? 'Computador' : 'Celular'} aria-pressed={device === d}
                className={clsx('rounded-md px-2.5 py-1.5', device === d ? 'bg-surface-3 text-ink' : 'text-ink-3 hover:text-ink-2')}>
                {d === 'desktop' ? <Monitor className="size-4" /> : <Smartphone className="size-4" />}
              </button>
            ))}
          </div>
          <Button size="sm" variant="ghost" icon={<Download className="size-4" />} onClick={download}>Baixar HTML</Button>
          {editable && (
            <>
              <Button size="sm" variant="ghost" icon={<Shuffle className="size-4" />} loading={save.isPending && !dirty} disabled={dirty || !company} onClick={() => void newVariation()}
                title={dirty ? 'Salve ou descarte as alterações antes' : 'Gera outro layout/paleta; a versão atual fica no histórico'}>
                Outra variação
              </Button>
              {site.status === 'review' && !dirty && (
                <Button size="sm" variant="secondary" icon={<Check className="size-4" />} loading={status.isPending} onClick={() => status.mutate('approve')}>
                  Aprovar
                </Button>
              )}
              {dirty && (
                <Button size="sm" variant="ghost" onClick={() => { setDoc(data.doc); setDirty(false) }}>Descartar</Button>
              )}
              <Button size="sm" icon={<Save className="size-4" />} disabled={!dirty} loading={save.isPending && dirty}
                onClick={() => void persist(doc, 'Edição manual', 'Alterações salvas como nova versão.')}>
                Salvar
              </Button>
            </>
          )}
        </div>
        {(msg || status.error) && (
          <div className="w-full">
            <Alert tone={msg?.tone ?? 'danger'}>{msg?.text ?? toUserMessage(status.error)}</Alert>
          </div>
        )}
      </div>

      <div className="grid flex-1 lg:grid-cols-[380px_1fr]">
        {/* Painel lateral */}
        <aside className="border-b border-line bg-surface lg:max-h-[calc(100dvh-64px)] lg:overflow-y-auto lg:border-b-0 lg:border-r">
          <div className="flex border-b border-line text-sm">
            {([['content', 'Conteúdo'], ['visual', 'Visual'], ['versions', 'Versões']] as const).map(([k, l]) => (
              <button key={k} onClick={() => setTab(k)}
                className={clsx('flex-1 px-3 py-3 font-medium', tab === k ? 'border-b-2 border-brand text-ink' : 'text-ink-3 hover:text-ink-2')}>
                {l}
              </button>
            ))}
          </div>

          {tab === 'content' && (
            <div className="space-y-2 p-3">
              <p className="px-1 pb-1 text-[11px] text-ink-3">
                Serviços e diferenciais são sugestões do nicho: confirme com o cliente antes de publicar.
              </p>
              {doc.sections.map((s, i) => (
                <div key={s.id} className="rounded-xl border border-line bg-surface-2">
                  <div className="flex items-center gap-1 px-2 py-1.5">
                    <button onClick={() => setOpen(open === s.id ? null : s.id)} className={clsx('flex-1 truncate px-1 py-1 text-left text-sm', s.visible ? 'text-ink' : 'text-ink-3 line-through')}>
                      {SECTION_LABELS[s.type]}
                    </button>
                    {editable && (
                      <>
                        <IconBtn label="Subir" onClick={() => move(i, -1)} disabled={i === 0}><ArrowUp className="size-3.5" /></IconBtn>
                        <IconBtn label="Descer" onClick={() => move(i, 1)} disabled={i === doc.sections.length - 1}><ArrowDown className="size-3.5" /></IconBtn>
                        <IconBtn label={s.visible ? 'Ocultar seção' : 'Mostrar seção'} onClick={() => updateSection(s.id, (x) => { x.visible = !x.visible })}>
                          {s.visible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                        </IconBtn>
                      </>
                    )}
                  </div>
                  {open === s.id && (
                    <div className="space-y-3 border-t border-line p-3">
                      {VARIANTS[s.type] && (
                        <Field label="Layout">
                          {(fid) => (
                            <Select id={fid} value={s.variant} disabled={!editable}
                              onChange={(e) => updateSection(s.id, (x) => { (x as { variant: string }).variant = e.target.value })}>
                              {VARIANTS[s.type]!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                            </Select>
                          )}
                        </Field>
                      )}
                      <PropsEditor section={s} editable={editable} onChange={(key, value) => updateSection(s.id, (x) => { (x.props as Record<string, unknown>)[key] = value })} />
                    </div>
                  )}
                </div>
              ))}
              <div className="space-y-3 rounded-xl border border-line bg-surface-2 p-3">
                <p className="text-sm text-ink">Google / SEO</p>
                <TextField label="Título da página" value={doc.seo.title} editable={editable} onChange={(v) => update((d) => { d.seo.title = v; return d })} />
                <TextField label="Descrição" long value={doc.seo.description} editable={editable} onChange={(v) => update((d) => { d.seo.description = v; return d })} />
              </div>
            </div>
          )}

          {tab === 'visual' && <VisualPanel doc={doc} editable={editable} update={update} />}

          {tab === 'versions' && (
            <ul className="divide-y divide-line">
              {versions.map((v) => {
                const current = v.version_number === site.current?.version_number
                return (
                  <li key={v.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                    <div>
                      <p className="text-ink">Versão {v.version_number} {current && <Badge tone="brand">atual</Badge>}</p>
                      <p className="text-xs text-ink-3">{v.note ?? '—'} · {new Date(v.created_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</p>
                    </div>
                    {editable && !current && validateDoc(v.snapshot) && (
                      <Button size="sm" variant="ghost" icon={<RotateCcw className="size-3.5" />} disabled={dirty} loading={save.isPending}
                        onClick={() => void persist(v.snapshot as unknown as SiteDoc, `Restaurada da versão ${v.version_number}`, `Versão ${v.version_number} restaurada como nova versão.`)}>
                        Restaurar
                      </Button>
                    )}
                  </li>
                )
              })}
            </ul>
          )}

          {editable && (
            <div className="border-t border-line p-4">
              {confirmArchive ? (
                <div className="flex flex-wrap items-center gap-2 text-xs text-ink-3">
                  O site sai da lista e não pode mais ser editado.
                  <Button size="sm" variant="danger" loading={status.isPending} onClick={() => status.mutate('archive', { onSuccess: () => navigate('/sites') })}>Confirmar</Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirmArchive(false)}>Cancelar</Button>
                </div>
              ) : (
                <Button size="sm" variant="danger" icon={<Trash2 className="size-3.5" />} onClick={() => setConfirmArchive(true)}>
                  Arquivar site
                </Button>
              )}
            </div>
          )}
        </aside>

        {/* Prévia */}
        <div className="flex justify-center bg-canvas p-4 lg:p-6">
          <div className={clsx('overflow-hidden rounded-xl border border-line-strong bg-white shadow-2xl transition-all', device === 'mobile' ? 'w-[390px]' : 'w-full')}>
            <iframe
              title="Prévia do site"
              srcDoc={html}
              sandbox="allow-popups allow-popups-to-escape-sandbox"
              className="h-[calc(100dvh-140px)] min-h-[560px] w-full border-0"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function IconBtn({ label, onClick, disabled, children }: { label: string; onClick(): void; disabled?: boolean; children: ReactNode }) {
  return (
    <button aria-label={label} title={label} onClick={onClick} disabled={disabled}
      className="rounded-md p-1.5 text-ink-3 hover:bg-surface-3 hover:text-ink disabled:opacity-30">
      {children}
    </button>
  )
}

function TextField({ label, value, onChange, editable, long }: { label: string; value: string; onChange(v: string): void; editable: boolean; long?: boolean }) {
  return (
    <Field label={label}>
      {(id) =>
        long ? (
          <textarea id={id} value={value} disabled={!editable} rows={3} maxLength={600} onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25 disabled:opacity-60" />
        ) : (
          <Input id={id} value={value} disabled={!editable} maxLength={200} onChange={(e) => onChange(e.target.value)} />
        )
      }
    </Field>
  )
}

function PropsEditor({ section, editable, onChange }: { section: Section; editable: boolean; onChange(key: string, value: unknown): void }) {
  const entries = Object.entries(section.props as Record<string, unknown>)
  return (
    <>
      {entries.map(([key, value]) => {
        const label = FIELD_LABELS[key] ?? key
        if (Array.isArray(value)) return <ItemsEditor key={key} items={value as Item[]} editable={editable} onChange={(v) => onChange(key, v)} />
        if (READ_ONLY.has(key)) {
          return <p key={key} className="text-xs text-ink-3">{label}: <span className="text-ink-2">{String(value ?? '—')}</span> (dado real do Google)</p>
        }
        return (
          <TextField key={key} label={label} long={LONG_TEXT.has(key)} value={value == null ? '' : String(value)} editable={editable}
            onChange={(v) => onChange(key, NULLABLE.has(key) && !v.trim() ? null : v)} />
        )
      })}
    </>
  )
}

function ItemsEditor({ items, editable, onChange }: { items: Item[]; editable: boolean; onChange(v: Item[]): void }) {
  const set = (i: number, k: keyof Item, v: string) => onChange(items.map((it, j) => (j === i ? { ...it, [k]: v } : it)))
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-ink-2">Itens</p>
      {items.map((it, i) => (
        <div key={i} className="space-y-1.5 rounded-lg border border-line p-2">
          <div className="flex gap-1.5">
            <Input aria-label="Título do item" value={it.title} disabled={!editable} maxLength={80} onChange={(e) => set(i, 'title', e.target.value)} className="h-8 text-xs" />
            {editable && <IconBtn label="Remover item" onClick={() => onChange(items.filter((_, j) => j !== i))}><Trash2 className="size-3.5" /></IconBtn>}
          </div>
          <Input aria-label="Texto do item" value={it.text} disabled={!editable} maxLength={200} onChange={(e) => set(i, 'text', e.target.value)} className="h-8 text-xs" />
        </div>
      ))}
      {editable && items.length < 12 && (
        <Button size="sm" variant="ghost" icon={<Plus className="size-3.5" />} onClick={() => onChange([...items, { title: 'Novo item', text: '' }])}>
          Adicionar item
        </Button>
      )}
    </div>
  )
}

function VisualPanel({ doc, editable, update }: { doc: SiteDoc; editable: boolean; update(fn: (d: SiteDoc) => SiteDoc): void }) {
  const preset = presetFor(doc.theme.preset)
  const colors: Array<[keyof SiteDoc['theme']['palette'], string]> = [
    ['primary', 'Cor principal'], ['primaryText', 'Texto sobre a cor principal'], ['accent', 'Destaque'],
    ['bg', 'Fundo'], ['surface', 'Fundo alternativo'], ['text', 'Texto'], ['muted', 'Texto secundário'],
  ]
  return (
    <div className="space-y-5 p-4">
      <div>
        <p className="mb-2 text-xs font-medium text-ink-2">Paletas do modelo “{preset.label}”</p>
        <div className="grid grid-cols-3 gap-2">
          {preset.palettes.map((p) => (
            <button key={p.name} disabled={!editable}
              onClick={() => update((d) => { d.theme.palette = { ...p.palette }; d.theme.paletteName = p.name; return d })}
              className={clsx('rounded-lg border p-2 text-left text-[11px]', doc.theme.paletteName === p.name ? 'border-brand' : 'border-line hover:border-line-strong')}>
              <span className="mb-1.5 flex h-5 overflow-hidden rounded">
                {[p.palette.bg, p.palette.primary, p.palette.accent, p.palette.text].map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}
              </span>
              {p.name}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {colors.map(([k, label]) => (
          <label key={k} className="flex items-center gap-2 text-xs text-ink-2">
            <input type="color" value={doc.theme.palette[k]} disabled={!editable}
              onChange={(e) => update((d) => { d.theme.palette[k] = e.target.value; d.theme.paletteName = 'Personalizada'; return d })}
              className="size-8 cursor-pointer rounded border border-line bg-transparent" />
            {label}
          </label>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {(['heading', 'body'] as const).map((k) => (
          <Field key={k} label={k === 'heading' ? 'Fonte dos títulos' : 'Fonte do texto'}>
            {(id) => (
              <Select id={id} value={doc.theme.fonts[k]} disabled={!editable} onChange={(e) => update((d) => { d.theme.fonts[k] = e.target.value; return d })}>
                {FONT_CHOICES.map((f) => <option key={f} value={f}>{f}</option>)}
              </Select>
            )}
          </Field>
        ))}
      </div>
      <Field label="Cantos">
        {(id) => (
          <Select id={id} value={doc.theme.radius} disabled={!editable} onChange={(e) => update((d) => { d.theme.radius = e.target.value as SiteDoc['theme']['radius']; return d })}>
            <option value="sharp">Retos</option>
            <option value="soft">Suaves</option>
            <option value="round">Arredondados</option>
          </Select>
        )}
      </Field>
    </div>
  )
}
