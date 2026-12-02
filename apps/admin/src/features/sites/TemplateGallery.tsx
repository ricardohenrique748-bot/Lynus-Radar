import {
  diverseDnas, dnaLabel, layoutById, PRESETS, presetFor, renderSite, seededRandom, styleById, stylesFor, type SiteDna,
} from '@lynus/site-kit'
import { clsx } from 'clsx'
import { AlertTriangle, Check, RefreshCw, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Button, Input, Spinner } from '@/components/ui'
import type { SiteCopy } from '@lynus/site-kit'
import { templateDoc, type CompanyForSite, type SegmentChoice } from './api'

type Segment = Exclude<SegmentChoice, null>
export type TemplatePick = { layout: string; style: string | null; dna: SiteDna | null; segment: Segment; copy?: SiteCopy | null }

const PAGE = 24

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

const HERO_TXT: Record<SiteDna['hero'], string> = {
  dividido: 'topo dividido', 'foto-cheia': 'foto em tela cheia', central: 'topo centralizado', cartao: 'cartão sobre a foto',
  cartaz: 'título gigante', painel: 'painel colorido', moldura: 'foto em arco', colagem: 'colagem de fotos',
}
const SVC_TXT: Record<SiteDna['services'], string> = {
  cartoes: 'serviços em cartões', linhas: 'serviços em linhas', numeros: 'números grandes', icones: 'serviços com ícones',
  zigue: 'serviços em zigue-zague', bento: 'serviços em mosaico', trilha: 'serviços em etapas', colunas: 'serviços em colunas',
}
const SURF_TXT: Record<SiteDna['surface'], string> = { claro: 'fundo claro', papel: 'fundo papel', escuro: 'fundo escuro', tinta: 'fundo na cor', contraste: 'topo escuro' }

interface TemplateGalleryProps {
  company: CompanyForSite
  siteSegment: Segment
  /** Textos atuais do site (miniaturas mostram o texto real; outro segmento ganha texto novo ao aplicar). */
  siteCopy?: SiteCopy | null
  /** DNAs já usados na organização: a galeria só sugere sites diferentes deles. */
  usedDnas: SiteDna[]
  currentDna: SiteDna | null
  currentLayout: string
  currentStyle: string | null
  applying: string | null
  onApply: (t: TemplatePick) => void
  onClose: () => void
}

/**
 * Galeria de sites: "Únicos" são combinações de peças (topo, serviços, fundo, fontes, fotos,
 * botões…) diferentes entre si e de todos os sites já gerados; "Assinatura" são os layouts animados.
 * Cada miniatura é o site de verdade com os dados da empresa, e o aplicado sai igual.
 */
export function TemplateGallery({ company, siteSegment, siteCopy, usedDnas, currentDna, currentLayout, currentStyle, applying, onApply, onClose }: TemplateGalleryProps) {
  const siteKey = segKey(siteSegment)
  const [seg, setSeg] = useState<string>(siteKey)
  const [tab, setTab] = useState<'unicos' | 'assinatura'>('unicos')
  const [pages, setPages] = useState(1)
  const [round, setRound] = useState(0)
  const [q, setQ] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !applying && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [applying, onClose])

  const term = norm(q)
  const searchSeg = segmentFromSearch(term)
  useEffect(() => {
    if (searchSeg) {
      setSeg(searchSeg)
      setPages(1)
    }
  }, [searchSeg])

  const segment: Segment = seg === siteKey ? siteSegment : { preset: seg }
  const presetSlug = 'custom' in segment ? 'generico' : segment.preset
  const segLabel = 'custom' in segment ? segment.custom : presetFor(presetSlug).label
  const siteLabel = 'custom' in siteSegment ? siteSegment.custom : presetFor(siteSegment.preset).label
  const changesSegment = seg !== siteKey

  // sites únicos: cada lote é diferente dos anteriores e de todos os sites já gerados
  const dnas = useMemo(() => {
    const out: SiteDna[] = []
    const avoid = [...usedDnas, ...(currentDna ? [currentDna] : [])]
    for (let p = 0; p < pages; p++) {
      const rand = seededRandom(`${company.id}|${seg}|${round}|${p}`)
      out.push(...diverseDnas(rand, PAGE, presetSlug, [...avoid, ...out]))
    }
    return out
  }, [company.id, seg, round, pages, presetSlug, usedDnas, currentDna])

  // assinatura: cada layout do segmento uma vez, cada um com uma cor diferente
  const signatures = useMemo(() => {
    const styles = stylesFor(presetSlug)
    return presetFor(presetSlug).layouts.map((l, k) => ({ layout: l, style: styles[k % styles.length]!.id }))
  }, [presetSlug])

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
              <h2 id="tpl-title" className="font-display text-lg font-semibold text-ink">Modelos de site · {segLabel}</h2>
              <p className="text-xs text-ink-3">
                Cada miniatura é o site pronto com os dados desta empresa. Os “únicos” nunca repetem a combinação de outro site seu.
              </p>
            </div>
            <button onClick={onClose} disabled={Boolean(applying)} aria-label="Fechar" className="rounded-md p-1 text-ink-3 hover:bg-surface-2 hover:text-ink">
              <X className="size-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Segmento: mecânica, frete, pizza…" aria-label="Buscar segmento" className="pl-9" />
            </div>
            <div className="flex rounded-lg border border-line-strong p-0.5 text-xs">
              {(['unicos', 'assinatura'] as const).map((t) => (
                <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t}
                  className={clsx('rounded-md px-3 py-1.5 font-medium', tab === t ? 'bg-surface-3 text-ink' : 'text-ink-3 hover:text-ink-2')}>
                  {t === 'unicos' ? 'Sites únicos' : 'Assinatura animada'}
                </button>
              ))}
            </div>
          </div>

          <Row label="Segmento">
            {'custom' in siteSegment && (
              <Chip on={seg === 'custom'} onClick={() => { setSeg('custom'); setPages(1); setQ('') }}>{`${siteSegment.custom} (deste site)`}</Chip>
            )}
            {PRESETS.map((p) => (
              <Chip key={p.slug} on={seg === p.slug} onClick={() => { setSeg(p.slug); setPages(1); setQ('') }}>
                {p.slug === siteKey ? `${p.label} (deste site)` : p.label}
              </Chip>
            ))}
          </Row>

          {changesSegment && (
            <p className="flex items-start gap-2 rounded-lg border border-line-strong bg-surface-2 px-3 py-2 text-xs text-ink-2">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-brand-strong" />
              Este site é de “{siteLabel}”. Aplicar um modelo de “{segLabel}” troca também os textos, serviços, ícones e fotos para {segLabel}.
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tab === 'unicos'
              ? dnas.map((d) => {
                  const id = `dna:${dnaLabel(d)}`
                  return (
                    <Card
                      key={id}
                      company={company}
                      pick={{ layout: 'composto', style: d.style, dna: d, segment, copy: changesSegment ? undefined : siteCopy }}
                      title={dnaLabel(d)}
                      subtitle={`${HERO_TXT[d.hero]} · ${SVC_TXT[d.services]} · ${SURF_TXT[d.surface]}`}
                      current={false}
                      busy={applying === id}
                      disabled={Boolean(applying)}
                      onApply={(t) => onApply(t)}
                      swatch={d.style}
                    />
                  )
                })
              : signatures.map((s) => {
                  const id = `${s.layout}:${s.style}`
                  return (
                    <Card
                      key={id}
                      company={company}
                      pick={{ layout: s.layout, style: s.style, dna: null, segment, copy: changesSegment ? undefined : siteCopy }}
                      title={`${layoutById(s.layout).label} · ${styleById(s.style)?.label ?? ''}`}
                      subtitle={layoutById(s.layout).description}
                      current={!changesSegment && !currentDna && s.layout === currentLayout && s.style === currentStyle}
                      busy={applying === id}
                      disabled={Boolean(applying)}
                      onApply={(t) => onApply(t)}
                      swatch={s.style}
                    />
                  )
                })}
          </div>
          {tab === 'unicos' && (
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Button variant="secondary" onClick={() => setPages((p) => p + 1)} disabled={Boolean(applying)}>Mostrar mais {PAGE}</Button>
              <Button variant="ghost" icon={<RefreshCw className="size-4" />} onClick={() => { setRound((r) => r + 1); setPages(1) }} disabled={Boolean(applying)}>
                Sortear outros
              </Button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3 text-xs text-ink-3 sm:px-5">
          <span>
            {tab === 'unicos'
              ? `${dnas.length} sites únicos para ${segLabel} · ${usedDnas.length} combinações já usadas foram evitadas`
              : `${signatures.length} layouts animados indicados para ${segLabel}`}
          </span>
        </div>
      </div>
    </div>
  )
}

function Card({
  company, pick, title, subtitle, current, busy, disabled, onApply, swatch,
}: {
  company: CompanyForSite
  pick: TemplatePick
  title: string
  subtitle: string
  current: boolean
  busy: boolean
  disabled: boolean
  onApply: (t: TemplatePick) => void
  swatch: string
}) {
  const st = styleById(swatch)
  return (
    <button
      disabled={disabled}
      onClick={() => onApply(pick)}
      className={clsx(
        'group overflow-hidden rounded-xl border text-left transition-all hover:-translate-y-0.5 hover:border-brand disabled:cursor-wait',
        current ? 'border-brand ring-2 ring-brand/30' : 'border-line-strong',
      )}
    >
      <Thumb company={company} pick={pick} />
      <div className="flex items-center justify-between gap-2 bg-surface-2 px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          {st && (
            <span className="flex shrink-0 overflow-hidden rounded-full border border-line-strong" aria-hidden="true">
              <i className="block size-3.5" style={{ background: st.primary }} />
              <i className="block size-3.5" style={{ background: st.accent }} />
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-ink">{title}</p>
            <p className="truncate text-[10px] text-ink-3">{subtitle}</p>
          </div>
        </div>
        {busy ? <Spinner className="size-3.5" /> : current ? <Check className="size-3.5 text-brand-strong" /> : null}
      </div>
    </button>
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

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={clsx('rounded-full border px-2.5 py-1 text-xs transition-colors', on ? 'border-brand bg-brand-soft text-ink' : 'border-line-strong text-ink-3 hover:text-ink')}
    >
      {children}
    </button>
  )
}

/** Miniatura real do site: só monta quando aparece na tela (sem scripts, sem interação). */
function Thumb({ company, pick }: { company: CompanyForSite; pick: TemplatePick }) {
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
  const key = JSON.stringify(pick)
  const html = useMemo(
    () => (visible ? renderSite(templateDoc(company, pick)) : ''),
    // pick é recriado a cada render; a chave serializada identifica o mesmo modelo
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visible, company, key],
  )
  return (
    <div ref={ref} className="relative h-48 overflow-hidden border-b border-line bg-surface-3">
      {html ? (
        <iframe
          title="Prévia do modelo"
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
