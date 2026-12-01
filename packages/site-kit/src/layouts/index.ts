import type { SiteDoc } from '../types'
import { renderAurora } from './aurora'
import { renderBloco } from './bloco'
import { renderBrutal } from './brutal'
import { renderEditorial } from './editorial'
import { renderLuxo } from './luxo'
import { renderSuave } from './suave'

export interface LayoutDef {
  id: string
  label: string
  description: string
  /** Pares de fontes próprios do layout (o gerador escolhe um). */
  fonts: Array<{ heading: string; body: string }>
  render(doc: SiteDoc): string
}

/** Layouts visuais. Cada um tem estrutura, tipografia e estilo próprios. */
export const LAYOUTS: LayoutDef[] = [
  { id: 'aurora', label: 'Aurora', description: 'Escuro e imersivo, gradientes e vidro', fonts: [{ heading: 'Manrope', body: 'Inter' }, { heading: 'DM Sans', body: 'DM Sans' }, { heading: 'Syne', body: 'Inter' }], render: renderAurora },
  { id: 'editorial', label: 'Editorial', description: 'Claro, tipografia de revista, serifas grandes', fonts: [{ heading: 'Fraunces', body: 'Inter' }, { heading: 'DM Serif Display', body: 'DM Sans' }, { heading: 'Playfair Display', body: 'Inter' }], render: renderEditorial },
  { id: 'brutal', label: 'Brutal', description: 'Bordas grossas, sombras duras, cores chapadas', fonts: [{ heading: 'Archivo Black', body: 'Space Grotesk' }, { heading: 'Anton', body: 'Space Grotesk' }], render: renderBrutal },
  { id: 'suave', label: 'Suave', description: 'Pastel, arredondado, ondas e bolhas', fonts: [{ heading: 'Fredoka', body: 'Nunito' }, { heading: 'Nunito', body: 'Nunito' }], render: renderSuave },
  { id: 'luxo', label: 'Luxo', description: 'Preto e dourado, linhas finas, serifa elegante', fonts: [{ heading: 'Cormorant Garamond', body: 'Montserrat' }, { heading: 'Playfair Display', body: 'Montserrat' }], render: renderLuxo },
  { id: 'bloco', label: 'Bloco', description: 'Blocos de cor de ponta a ponta, tipografia gigante', fonts: [{ heading: 'Sora', body: 'Inter' }, { heading: 'Space Grotesk', body: 'Inter' }, { heading: 'Syne', body: 'Inter' }], render: renderBloco },
]

export const layoutById = (id: string | null | undefined) => LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0]!

/**
 * Layout menos usado (para não repetir). Empates são sorteados.
 * `counts`: quantos sites da organização já usam cada layout.
 */
export function leastUsedLayout(counts: Record<string, number>, exclude: string[] = [], rand: () => number = Math.random): string {
  const pool = LAYOUTS.filter((l) => !exclude.includes(l.id))
  const list = pool.length ? pool : LAYOUTS
  const min = Math.min(...list.map((l) => counts[l.id] ?? 0))
  const best = list.filter((l) => (counts[l.id] ?? 0) === min)
  return best[Math.floor(rand() * best.length)]!.id
}
