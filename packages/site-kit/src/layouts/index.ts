import type { SiteDoc } from '../types'
import { renderAtelier } from './atelier'
import { renderClassico } from './classico'
import { renderEditorial } from './editorial'
import { renderExecutivo } from './executivo'
import { renderNoturno } from './noturno'
import { renderSuico } from './suico'

export interface LayoutDef {
  id: string
  label: string
  description: string
  /** Pares de fontes próprios do layout (o gerador escolhe um). */
  fonts: Array<{ heading: string; body: string }>
  render(doc: SiteDoc): string
}

/** 6 layouts modernos, cada um com cena viva exclusiva em Motion 14 + Canvas 2D. */
export const LAYOUTS: LayoutDef[] = [
  {
    id: 'classico',
    label: 'Fluxo Vivo',
    description: 'Atendimento animado estilo editorial com arcos, sinais e confirmação em 3D',
    fonts: [
      { heading: 'Source Serif 4', body: 'Inter' },
      { heading: 'Newsreader', body: 'Inter' },
    ],
    render: renderClassico,
  },
  {
    id: 'suico',
    label: 'Agenda Viva',
    description: 'Split moderno com painel de horários, feixe luminoso e resposta em 3D',
    fonts: [
      { heading: 'Plus Jakarta Sans', body: 'Inter' },
      { heading: 'DM Sans', body: 'Inter' },
    ],
    render: renderSuico,
  },
  {
    id: 'editorial',
    label: 'Vitrine Viva',
    description: 'Papel quente editorial com fotografia panorâmica, radar e sinais flutuantes',
    fonts: [
      { heading: 'Source Serif 4', body: 'Inter' },
      { heading: 'Lora', body: 'Inter' },
    ],
    render: renderEditorial,
  },
  {
    id: 'executivo',
    label: 'Pulso Orbital',
    description: 'Hub central conectado por feixes animados aos diferenciais da empresa',
    fonts: [
      { heading: 'Plus Jakarta Sans', body: 'Inter' },
      { heading: 'Outfit', body: 'Inter' },
    ],
    render: renderExecutivo,
  },
  {
    id: 'atelier',
    label: 'Baralho 3D',
    description: 'Cartas interativas em física de mola sobre fitas fluidas em Canvas',
    fonts: [
      { heading: 'Source Serif 4', body: 'DM Sans' },
      { heading: 'Cormorant Garamond', body: 'DM Sans' },
    ],
    render: renderAtelier,
  },
  {
    id: 'noturno',
    label: 'Estúdio Cinema',
    description: 'Escuro contemporâneo com feixes em grade arquitetônica e spotlight no cursor',
    fonts: [
      { heading: 'Plus Jakarta Sans', body: 'Inter' },
      { heading: 'DM Sans', body: 'Inter' },
    ],
    render: renderNoturno,
  },
]

/** Compatibilidade com sites já salvos no banco usando os IDs anteriores. */
const LEGACY_LAYOUTS: Record<string, string> = {
  aurora: 'executivo',
  brutal: 'suico',
  suave: 'atelier',
  luxo: 'noturno',
  bloco: 'classico',
}

export function normalizeLayoutId(id: string | null | undefined): string {
  if (!id) return LAYOUTS[0]!.id
  const mapped = LEGACY_LAYOUTS[id] ?? id
  return LAYOUTS.some((l) => l.id === mapped) ? mapped : LAYOUTS[0]!.id
}

export const layoutById = (id: string | null | undefined): LayoutDef => {
  const normalized = normalizeLayoutId(id)
  return LAYOUTS.find((l) => l.id === normalized) ?? LAYOUTS[0]!
}

/**
 * Layout menos usado (para não repetir). Empates são sorteados.
 * `counts`: quantos sites da organização já usam cada layout.
 * `allowed`: opcional — restringe o sorteio aos layouts mais adequados ao nicho.
 */
export function leastUsedLayout(
  counts: Record<string, number>,
  exclude: string[] = [],
  rand: () => number = Math.random,
  allowed?: string[],
): string {
  const excluded = new Set(exclude.map((x) => normalizeLayoutId(x)))
  const base = allowed?.length ? LAYOUTS.filter((l) => allowed.includes(l.id)) : LAYOUTS
  const scoped = base.length ? base : LAYOUTS
  const pool = scoped.filter((l) => !excluded.has(l.id))
  const list = pool.length ? pool : LAYOUTS.filter((l) => !excluded.has(l.id))
  const candidates = list.length ? list : LAYOUTS
  const min = Math.min(...candidates.map((l) => counts[l.id] ?? 0))
  const best = candidates.filter((l) => (counts[l.id] ?? 0) === min)
  return best[Math.floor(rand() * best.length)]!.id
}
