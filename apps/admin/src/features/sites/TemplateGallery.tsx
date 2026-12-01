import { PRESETS, STYLES, TEMPLATES, layoutById, presetFor, renderSite, stylesFor, type SiteStyle } from '@lynus/site-kit'
import { clsx } from 'clsx'
import { AlertTriangle, Check, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Button, Input, Spinner } from '@/components/ui'
import { templateDoc, type CompanyForSite, type SegmentChoice } from './api'

type Segment = Exclude<SegmentChoice, null>

/** Palavras que levam a cada segmento na busca (sem acento, minúsculas). */
const SEGMENT_WORDS: Record<string, string[]> = {
  clinicas: ['clinica', 'consultorio', 'saude', 'medico', 'medica', 'dentista', 'odonto', 'fisio', 'psico', 'nutri', 'laboratorio', 'veterinari'],
  barbearias: ['barbearia', 'barbeiro', 'barba'],
  saloes: ['salao', 'beleza', 'estetica', 'cabeleireir', 'manicure', 'unha', 'sobrancelha', 'maquiagem'],
  restaurantes: ['restaurante', 'comida', 'lanche', 'lanchonete', 'pizza', 'hamburg', 'padaria', 'cafe', 'acai', 'doceria', 'marmita', 'delivery'],
  oficinas: ['oficina', 'mecanica', 'mecanico', 'carro', 'auto', 'moto', 'pneu', 'funilaria', 'borracharia', 'lava jato', 'autopeca'],
  academias: ['academia', 'fitness', 'treino', 'crossfit', 'pilates', 'musculacao', 'personal'],
  logistica: ['transporte', 'transportadora', 'logistica', 'frete', 'carga', 'entrega', 'mudanca', 'caminhao', 'motoboy'],
  generico: ['geral', 'negocio', 'loja', 'comercio', 'escritorio', 'contabil', 'imobiliaria', 'construtora'],
}

const norm = (v: string) => v.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[̀-ͯ]/g, '').trim()

function segmentFromSearch(term: string): string | null {
  if (term.length < 3) return null
  const hit = PRESETS.find(
    (p) => norm(p.label).includes(term) || SEGMENT_WORDS[p.slug]?.some((w) => w.includes(term) || (w.length >= 4 && term.includes(w))),
  )
  return hit?.slug ?? null
}

const segKey = (s: Segment) => ('custom' in s ? 'custom' : s.preset)

interface TemplateGalleryProps {
  company: CompanyForSite
  /** Segmento atual do site: a galeria abre nele. */
  siteSegment: Segment
  currentLayout: string
  currentStyle: string | null
  /** Template sendo aplicado agora (mostra carregando no cartão). */
  applying: string | null
  onApply: (t: { layout: string; style: string | null; segment: Segment }) => void
  onClose: () => void
}

/**
 * Galeria de templates por segmento: cada cartão é o site de verdade (textos, fotos e ícones
 * do segmento, na estrutura e no estilo do template). O site aplicado sai igual à miniatura.
 */
export function TemplateGallery({ company, siteSegment, currentLayout, currentStyle, applying, onApply, onClose }: TemplateGalleryProps) {
  const siteKey = segKey(siteSegment)
  const [seg, setSeg] = useState<string>(siteKey)
  const [layout, setLayout] = useState('')
  const [allStyles, setAllStyles] = useState(false)
  const [q, setQ] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !applying && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [applying, onClose])

  // digitar um ramo ("mecânica", "frete"…) leva direto ao segmento
  const term = norm(q)
  const searchSeg = segmentFromSearch(term)
  useEffect(() => {
    if (searchSeg) {
      setSeg(searchSeg)
      setLayout('')
    }
  }, [searchSeg])

  const segment: Segment = seg === siteKey ? siteSegment : { preset: seg }
  const presetSlug = 'custom' in segment ? 'generico' : segment.preset
  const segLabel = 'custom' in segment ? segment.custom : presetFor(presetSlug).label
  const siteLabel = 'custom' in siteSegment ? siteSegment.custom : presetFor(siteSegment.preset).label
  const segLayouts = presetFor(presetSlug).layouts
  const styles: SiteStyle[] = allStyles ? STYLES : stylesFor(presetSlug)
  const changesSegment = seg !== siteKey

  const list = useMemo(() => {
    const textTerm = searchSeg ? '' : term
    const out: Array<{ id: string; layout: string; style: SiteStyle }> = []
    // estilo por estilo, passando por todas as estruturas: a primeira linha já mostra variedade
    for (const st of styles) {
      for (const l of segLayouts) {
        if (layout && l !== layout) continue
        if (textTerm && !norm(`${layoutById(l).label} ${st.label}`).includes(textTerm)) continue
        out.push({ id: `${l}:${st.id}`, layout: l, style: st })
      }
    }
    return out
  }, [styles, segLayouts, layout, term, searchSeg])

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
      <div className="flex max-h-[94dvh] w-full max-w-7xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
        <div className="space-y-3 border-b border-line p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="tpl-title" className="font-display text-lg font-semibold text-ink">Templates · {segLabel}</h2>
              <p className="text-xs text-ink-3">
                Cada miniatura é o site pronto com os dados desta empresa. Clique para aplicar — a versão anterior fica no histórico.
              </p>
            </div>
            <button onClick={onClose} disabled={Boolean(applying)} aria-label="Fechar" className="rounded-md p-1 text-ink-3 hover:bg-surface-2 hover:text-ink">
              <X className="size-4" />
            </button>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar: mecânica, frete, pizza, Grafite…" aria-label="Buscar template" className="pl-9" />
          </div>

          <Row label="Segmento">
            {'custom' in siteSegment && (
              <Chip on={seg === 'custom'} onClick={() => { setSeg('custom'); setLayout(''); setQ('') }}>{`${siteSegment.custom} (deste site)`}</Chip>
            )}
            {PRESETS.map((p) => (
              <Chip key={p.slug} on={seg === p.slug} onClick={() => { setSeg(p.slug); setLayout(''); setQ('') }}>
                {p.slug === siteKey ? `${p.label} (deste site)` : p.label}
              </Chip>
            ))}
          </Row>
          <Row label="Estrutura">
            <Chip on={!layout} onClick={() => setLayout('')}>Todas</Chip>
            {segLayouts.map((id) => (
              <Chip key={id} on={layout === id} onClick={() => setLayout(id)} title={layoutById(id).description}>{layoutById(id).label}</Chip>
            ))}
          </Row>

          {changesSegment && (
            <p className="flex items-start gap-2 rounded-lg border border-line-strong bg-surface-2 px-3 py-2 text-xs text-ink-2">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-brand-strong" />
              Este site é de “{siteLabel}”. Aplicar um template de “{segLabel}” troca também os textos, serviços, ícones e fotos para {segLabel}.
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {list.length === 0 ? (
            <div className="py-16 text-center text-sm text-ink-3">
              Nenhum template encontrado.{' '}
              <button className="text-brand-strong hover:underline" onClick={() => { setLayout(''); setQ('') }}>Limpar busca</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {list.map((t) => {
                const isCurrent = !changesSegment && t.layout === currentLayout && t.style.id === currentStyle
                return (
                  <button
                    key={t.id}
                    disabled={Boolean(applying)}
                    onClick={() => onApply({ layout: t.layout, style: t.style.id, segment })}
                    className={clsx(
                      'group overflow-hidden rounded-xl border text-left transition-all hover:-translate-y-0.5 hover:border-brand disabled:cursor-wait',
                      isCurrent ? 'border-brand ring-2 ring-brand/30' : 'border-line-strong',
                    )}
                  >
                    <Thumb company={company} layout={t.layout} style={t.style.id} segment={segment} />
                    <div className="flex items-center justify-between gap-2 bg-surface-2 px-3 py-2.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="flex shrink-0 overflow-hidden rounded-full border border-line-strong" aria-hidden="true">
                          <i className="block size-3.5" style={{ background: t.style.primary }} />
                          <i className="block size-3.5" style={{ background: t.style.accent }} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-ink">{layoutById(t.layout).label} · {t.style.label}</p>
                          <p className="truncate text-[10px] text-ink-3">{segLabel}</p>
                        </div>
                      </div>
                      {applying === t.id ? <Spinner className="size-3.5" /> : isCurrent ? <Check className="size-3.5 text-brand-strong" /> : null}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3 sm:px-5">
          <span className="text-xs text-ink-3">
            {list.length} templates para {segLabel}
            {' · '}
            <button className="text-brand-strong hover:underline" onClick={() => setAllStyles((v) => !v)}>
              {allStyles ? 'só as cores indicadas' : `ver todas as ${STYLES.length} cores`}
            </button>
            {' · '}
            {TEMPLATES.length} no catálogo
          </span>
          <Button size="sm" variant="ghost" disabled={Boolean(applying)} onClick={() => onApply({ layout: currentLayout, style: null, segment: siteSegment })}
            title="Mantém a estrutura atual com as cores originais do segmento">
            Usar cores originais do segmento
          </Button>
        </div>
      </div>
    </div>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 w-16 text-[11px] font-medium uppercase tracking-wider text-ink-3">{label}</span>
      {children}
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

/** Miniatura real do site: só monta quando aparece na tela (sem scripts, sem interação). */
function Thumb({ company, layout, style, segment }: { company: CompanyForSite; layout: string; style: string; segment: Segment }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver((e) => {
      if (e.some((x) => x.isIntersecting)) setVisible(true)
    }, { rootMargin: '200px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const segId = 'custom' in segment ? `c:${segment.custom}` : segment.preset
  const html = useMemo(
    () => (visible ? renderSite(templateDoc(company, { layout, style, segment })) : ''),
    // segment é recriado a cada render; segId identifica o mesmo segmento
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visible, company, layout, style, segId],
  )
  return (
    <div ref={ref} className="relative h-44 overflow-hidden border-b border-line bg-surface-3">
      {html ? (
        <iframe
          title="Prévia do template"
          srcDoc={html}
          sandbox=""
          tabIndex={-1}
          className="pointer-events-none absolute left-0 top-0 h-[500%] w-[500%] origin-top-left scale-[0.2] border-0"
        />
      ) : (
        <div className="grid h-full place-items-center"><Spinner className="size-4" /></div>
      )}
    </div>
  )
}
