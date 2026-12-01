import { LAYOUTS, PRESETS, STYLES, TEMPLATES, layoutById, presetFor, styleById } from '@lynus/site-kit'
import { clsx } from 'clsx'
import { Check, Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Button, Input, Spinner } from '@/components/ui'

/** Palavras que levam a cada segmento na busca (sem acento, minúsculas). */
const SEGMENT_WORDS: Record<string, string[]> = {
  clinicas: ['clinica', 'consultorio', 'saude', 'medico', 'medica', 'dentista', 'odonto', 'fisio', 'psico', 'nutri', 'laboratorio', 'veterinari'],
  barbearias: ['barbearia', 'barbeiro', 'barba', 'cabelo masculino'],
  saloes: ['salao', 'beleza', 'estetica', 'cabeleireir', 'manicure', 'unha', 'sobrancelha', 'maquiagem', 'spa'],
  restaurantes: ['restaurante', 'comida', 'lanche', 'lanchonete', 'pizza', 'hamburg', 'padaria', 'cafe', 'bar', 'acai', 'doceria', 'marmita', 'delivery'],
  oficinas: ['oficina', 'mecanica', 'mecanico', 'carro', 'auto', 'moto', 'pneu', 'funilaria', 'borracharia', 'lava jato', 'autopeca'],
  academias: ['academia', 'fitness', 'treino', 'crossfit', 'pilates', 'musculacao', 'personal'],
  logistica: ['transporte', 'transportadora', 'logistica', 'frete', 'carga', 'entrega', 'mudanca', 'caminhao', 'motoboy', 'courier'],
  generico: ['geral', 'negocio', 'loja', 'servico', 'empresa', 'comercio', 'escritorio', 'contabil', 'imobiliaria', 'construtora'],
}

const norm = (v: string) => v.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()

/** Segmentos cujo nome ou palavras-chave combinam com a busca. */
function segmentsFor(term: string): string[] {
  if (!term) return []
  return PRESETS.filter((p) => norm(p.label).includes(term) || SEGMENT_WORDS[p.slug]?.some((w) => w.includes(term) || term.includes(w))).map((p) => p.slug)
}

/** Layouts de fundo escuro (a miniatura acompanha). */
const DARK = new Set(['noturno', 'fluido', 'terminal'])

interface TemplateGalleryProps {
  /** Segmento do site (slug do modelo): já vem filtrado nele. */
  currentPreset?: string | null
  currentLayout: string
  currentStyle: string | null
  /** Template sendo aplicado agora (mostra carregando no cartão). */
  applying: string | null
  onApply: (layout: string, style: string | null) => void
  onClose: () => void
}

/** Galeria dos 336 templates (12 layouts × 28 estilos) com filtro por layout e busca. */
export function TemplateGallery({ currentPreset, currentLayout, currentStyle, applying, onApply, onClose }: TemplateGalleryProps) {
  const [layout, setLayout] = useState<string>('')
  // "generico" serve para todos os layouts: abre sem filtro de segmento
  const [segment, setSegment] = useState<string>(currentPreset && currentPreset !== 'generico' ? currentPreset : '')
  const [q, setQ] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !applying && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [applying, onClose])

  const list = useMemo(() => {
    const term = norm(q)
    const bySearch = segmentsFor(term).filter((sl) => sl !== 'generico')
    const segLayouts = segment ? presetFor(segment).layouts : null
    const searchLayouts = new Set(bySearch.flatMap((sl) => presetFor(sl).layouts))
    const filtered = TEMPLATES.filter(
      (t) =>
        (!layout || t.layout === layout) &&
        (!segLayouts || segLayouts.includes(t.layout)) &&
        (!term || norm(t.label).includes(term) || searchLayouts.has(t.layout)),
    )
    // dentro de um segmento, os layouts mais adequados vêm primeiro
    const order = segLayouts ?? (bySearch.length ? presetFor(bySearch[0]).layouts : null)
    return order ? [...filtered].sort((a, b) => order.indexOf(a.layout) - order.indexOf(b.layout)) : filtered
  }, [layout, segment, q])

  const searchSegments = segmentsFor(norm(q)).filter((sl) => sl !== 'generico')

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tpl-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !applying) onClose()
      }}
    >
      <div className="flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
        <div className="space-y-3 border-b border-line p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="tpl-title" className="font-display text-lg font-semibold text-ink">Templates</h2>
              <p className="text-xs text-ink-3">
                {TEMPLATES.length} templates: {LAYOUTS.length} estruturas × {STYLES.length} estilos. Clique para aplicar — a versão anterior fica no histórico.
              </p>
            </div>
            <button onClick={onClose} disabled={Boolean(applying)} aria-label="Fechar" className="rounded-md p-1 text-ink-3 hover:bg-surface-2 hover:text-ink">
              <X className="size-4" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar: mecânica, frete, Oceano…" aria-label="Buscar template" className="pl-9" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium uppercase tracking-wider text-ink-3">Segmento</span>
            <Chip on={!segment} onClick={() => setSegment('')}>Todos</Chip>
            {PRESETS.filter((p) => p.slug !== 'generico').map((p) => (
              <Chip key={p.slug} on={segment === p.slug} onClick={() => setSegment(p.slug)}>
                {p.slug === currentPreset ? `${p.label} (deste site)` : p.label}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium uppercase tracking-wider text-ink-3">Estrutura</span>
            <div className="flex flex-wrap gap-1.5">
              <Chip on={!layout} onClick={() => setLayout('')}>Todas</Chip>
              {LAYOUTS.map((l) => (
                <Chip key={l.id} on={layout === l.id} onClick={() => setLayout(l.id)} title={l.description}>{l.label}</Chip>
              ))}
            </div>
          </div>
          {layout && <p className="text-xs text-ink-3">{layoutById(layout).description}.</p>}
          {searchSegments.length > 0 && (
            <p className="text-xs text-ink-3">
              Mostrando estruturas indicadas para: {searchSegments.map((sl) => presetFor(sl).label).join(', ')}.
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {list.length === 0 ? (
            <div className="py-16 text-center text-sm text-ink-3">
              Nenhum template encontrado.{' '}
              {(segment || layout || q) && (
                <button className="text-brand-strong hover:underline" onClick={() => { setSegment(''); setLayout(''); setQ('') }}>Limpar filtros</button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {list.map((t) => {
                const st = styleById(t.style)!
                const isCurrent = t.layout === currentLayout && t.style === currentStyle
                const busy = applying === t.id
                const dark = DARK.has(t.layout)
                return (
                  <button
                    key={t.id}
                    disabled={Boolean(applying)}
                    onClick={() => onApply(t.layout, t.style)}
                    className={clsx(
                      'group overflow-hidden rounded-xl border text-left transition-all hover:-translate-y-0.5 hover:border-brand disabled:cursor-wait',
                      isCurrent ? 'border-brand ring-2 ring-brand/30' : 'border-line-strong',
                    )}
                  >
                    <Mini layout={t.layout} dark={dark} primary={st.primary} accent={st.accent} />
                    <div className="flex items-center justify-between gap-2 bg-surface-2 px-2.5 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-ink">{st.label}</p>
                        <p className="truncate text-[10px] text-ink-3">{layoutById(t.layout).label}{st.heading ? ` · ${st.heading}` : ''}</p>
                      </div>
                      {busy ? <Spinner className="size-3.5" /> : isCurrent ? <Check className="size-3.5 text-brand-strong" /> : null}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3 sm:px-5">
          <span className="text-xs text-ink-3">{list.length} de {TEMPLATES.length}</span>
          <Button size="sm" variant="ghost" disabled={Boolean(applying)} onClick={() => onApply(currentLayout, null)}
            title="Mantém o layout atual com as cores pensadas para o segmento">
            Usar cores do segmento
          </Button>
        </div>
      </div>
    </div>
  )
}

function Chip({ on, onClick, title, children }: { on: boolean; onClick: () => void; title?: string; children: string }) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-pressed={on}
      className={clsx('rounded-full border px-2.5 py-1 text-xs transition-colors', on ? 'border-brand bg-brand-soft text-ink' : 'border-line-strong text-ink-3 hover:text-ink')}
    >
      {children}
    </button>
  )
}

/** Miniatura esquemática do layout nas cores do estilo (leve: sem iframe). */
function Mini({ layout, dark, primary, accent }: { layout: string; dark: boolean; primary: string; accent: string }) {
  const bg = dark ? '#0b0d12' : layout === 'manchete' ? '#f3efe6' : layout === 'galeria' ? '#fbfaf7' : '#f5f6f8'
  const ink = dark ? 'rgba(255,255,255,.85)' : '#16181c'
  const soft = dark ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.08)'
  const centered = layout === 'fluido' || layout === 'classico'
  return (
    <div className="relative h-24 overflow-hidden" style={{ background: bg }} aria-hidden="true">
      {layout === 'fluido' && <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 30% 70%, ${primary}aa, transparent 55%), radial-gradient(circle at 75% 30%, ${accent}88, transparent 50%)` }} />}
      {layout === 'manchete' && <div className="absolute inset-x-0 bottom-0 h-3" style={{ background: primary }} />}
      {layout === 'galeria' && <div className="absolute inset-y-0 right-0 w-1/2" style={{ background: `linear-gradient(135deg, ${primary}, ${accent})` }} />}
      <div className="absolute left-2 right-2 top-1.5 flex items-center justify-between">
        <span className="h-1.5 w-8 rounded-full" style={{ background: ink, opacity: 0.7 }} />
        <span className="h-2 w-6 rounded-full" style={{ background: primary }} />
      </div>
      <div className={clsx('absolute top-6 space-y-1', centered ? 'inset-x-6 flex flex-col items-center' : 'left-2.5 w-[52%]')}>
        <span className="block h-1.5 w-10 rounded-full" style={{ background: accent }} />
        <span className={clsx('block rounded-sm', layout === 'manchete' ? 'h-3 w-full' : 'h-2 w-[90%]')} style={{ background: ink }} />
        <span className={clsx('block rounded-sm', layout === 'manchete' ? 'h-3 w-3/4' : 'h-2 w-2/3')} style={{ background: primary }} />
        <span className="block h-1 w-3/4 rounded-full" style={{ background: soft }} />
        <span className="mt-1 block h-2.5 w-9 rounded" style={{ background: primary }} />
      </div>
      {!centered && layout !== 'galeria' && (
        <div
          className="absolute bottom-2 right-2 top-6 w-[38%] rounded-md border"
          style={{
            borderColor: soft,
            background:
              layout === 'bento'
                ? `linear-gradient(${primary} 0 0) 0 100%/48% 45% no-repeat, linear-gradient(${ink} 0 0) 100% 100%/48% 45% no-repeat, ${dark ? '#151821' : '#fff'}`
                : layout === 'rota'
                  ? `radial-gradient(circle at 20% 75%, ${primary} 0 4px, transparent 5px), radial-gradient(circle at 75% 30%, ${accent} 0 4px, transparent 5px), ${dark ? '#151821' : '#fff'}`
                  : dark
                    ? '#151821'
                    : '#fff',
          }}
        />
      )}
    </div>
  )
}
