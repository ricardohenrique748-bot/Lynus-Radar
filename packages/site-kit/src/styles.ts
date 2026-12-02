import { dnaLabel, isDna } from './dna'
import { LAYOUTS, layoutById, normalizeLayoutId } from './layouts'
import type { Palette } from './types'

/**
 * Estilos visuais aplicáveis a qualquer layout: paleta (cor principal + destaque)
 * e, opcionalmente, a fonte dos títulos. 12 layouts × 28 estilos = 336 templates.
 * As fontes daqui têm todos os pesos de 300 a 800 no Google Fonts (servem em qualquer layout).
 */
export interface SiteStyle {
  id: string
  label: string
  primary: string
  accent: string
  /** Texto sobre a cor principal. */
  primaryText?: string
  /** Fonte dos títulos; sem ela, o layout usa a própria. */
  heading?: string
}

export const STYLES: SiteStyle[] = [
  { id: 'esmeralda', label: 'Esmeralda', primary: '#1f7a5a', accent: '#e0a73a' },
  { id: 'oceano', label: 'Oceano', primary: '#1d4e89', accent: '#2fb3c6', heading: 'Manrope' },
  { id: 'terracota', label: 'Terracota', primary: '#b5532f', accent: '#e3a35f', heading: 'Fraunces' },
  { id: 'vinho', label: 'Vinho', primary: '#7a1f3d', accent: '#d4a24c', heading: 'Fraunces' },
  { id: 'grafite', label: 'Grafite', primary: '#2b2f36', accent: '#8a94a6', heading: 'Archivo' },
  { id: 'lavanda', label: 'Lavanda', primary: '#6b4fd8', accent: '#b49cff', heading: 'Sora' },
  { id: 'coral', label: 'Coral', primary: '#d9463f', accent: '#ffb38a', heading: 'Outfit' },
  { id: 'mostarda', label: 'Mostarda', primary: '#9c6a0a', accent: '#f2c14e', heading: 'Bricolage Grotesque' },
  { id: 'floresta', label: 'Floresta', primary: '#24513a', accent: '#9bbf6a' },
  { id: 'royal', label: 'Royal', primary: '#2341a8', accent: '#f2c14e', heading: 'Plus Jakarta Sans' },
  { id: 'petroleo', label: 'Petróleo', primary: '#12515c', accent: '#4fc1b0', heading: 'Manrope' },
  { id: 'cereja', label: 'Cereja', primary: '#b3122e', accent: '#ff7a59', heading: 'Unbounded' },
  { id: 'areia', label: 'Areia', primary: '#7d5d38', accent: '#d9b98c', heading: 'Fraunces' },
  { id: 'menta', label: 'Menta', primary: '#0f7a64', accent: '#7fe0c3', heading: 'Outfit' },
  { id: 'ameixa', label: 'Ameixa', primary: '#5a2a6e', accent: '#e07bb5', heading: 'Sora' },
  { id: 'cobalto', label: 'Cobalto', primary: '#0b5ed7', accent: '#00c2ff', heading: 'Archivo' },
  { id: 'cobre', label: 'Cobre', primary: '#9a4a1a', accent: '#f0a868', heading: 'Montserrat' },
  { id: 'noite', label: 'Noite', primary: '#1b1f3b', accent: '#6c7cff', heading: 'Plus Jakarta Sans' },
  { id: 'oliva', label: 'Oliva', primary: '#5b6b2e', accent: '#c9b458', heading: 'Fraunces' },
  { id: 'rosa-antigo', label: 'Rosa Antigo', primary: '#a2546a', accent: '#e8b4bc', heading: 'Fraunces' },
  { id: 'turquesa', label: 'Turquesa', primary: '#0f7f81', accent: '#f4a259', heading: 'Bricolage Grotesque' },
  { id: 'carmim', label: 'Carmim', primary: '#9e1b32', accent: '#f5c26b', heading: 'Montserrat' },
  { id: 'indigo', label: 'Índigo', primary: '#3b2c85', accent: '#29c5f6', heading: 'Unbounded' },
  { id: 'solar', label: 'Laranja Solar', primary: '#d2561a', accent: '#ffd166', heading: 'Outfit' },
  { id: 'chumbo', label: 'Chumbo e Ouro', primary: '#3a3f44', accent: '#e2b13c', heading: 'Archivo' },
  { id: 'jade', label: 'Jade', primary: '#00796b', accent: '#ffca28', heading: 'DM Sans' },
  { id: 'marinho', label: 'Marinho e Âmbar', primary: '#14213d', accent: '#fca311', heading: 'Montserrat' },
  { id: 'magenta', label: 'Magenta', primary: '#b0186b', accent: '#7c4dff', heading: 'Sora' },
]

export const styleById = (id: string | null | undefined): SiteStyle | undefined => STYLES.find((s) => s.id === id)

/** Paleta completa a partir de um estilo (fundo/superfície neutros; cada layout define os seus). */
export function stylePalette(s: SiteStyle): Palette {
  return { primary: s.primary, primaryText: s.primaryText ?? '#ffffff', accent: s.accent, bg: '#ffffff', surface: '#f6f7f8', text: '#16181a', muted: '#59616b' }
}

export interface SiteTemplate {
  /** "layout:estilo", ex.: "rota:oceano". */
  id: string
  layout: string
  style: string
  label: string
}

/** Catálogo completo: cada layout em cada estilo. */
export const TEMPLATES: SiteTemplate[] = LAYOUTS.flatMap((l) =>
  STYLES.map((s) => ({ id: `${l.id}:${s.id}`, layout: l.id, style: s.id, label: `${l.label} · ${s.label}` })),
)

export function parseTemplateId(id: string): { layout: string; style: string | null } {
  const [layout, style] = id.split(':')
  return { layout: normalizeLayoutId(layout), style: styleById(style) ? style! : null }
}

/** Nome do template de um site (layout + estilo, quando houver). */
export function templateLabel(layout: string | null | undefined, style: string | null | undefined, dna?: unknown, html?: unknown): string {
  if (typeof html === 'string' && html.trim()) return 'Criado com IA'
  if (isDna(dna)) return dnaLabel(dna)
  const s = styleById(style)
  return s ? `${layoutById(layout).label} · ${s.label}` : layoutById(layout).label
}

/** Estilos que combinam com cada segmento (em ordem de afinidade). Segmento sem lista usa todos. */
const STYLE_AFFINITY: Record<string, string[]> = {
  clinicas: ['oceano', 'petroleo', 'menta', 'jade', 'esmeralda', 'royal', 'turquesa', 'cobalto', 'lavanda', 'floresta'],
  barbearias: ['grafite', 'chumbo', 'noite', 'marinho', 'cobre', 'vinho', 'carmim', 'areia', 'oliva', 'floresta'],
  saloes: ['rosa-antigo', 'lavanda', 'ameixa', 'magenta', 'coral', 'terracota', 'areia', 'vinho', 'menta', 'jade'],
  restaurantes: ['terracota', 'vinho', 'mostarda', 'solar', 'cereja', 'carmim', 'oliva', 'cobre', 'floresta', 'areia'],
  oficinas: ['grafite', 'chumbo', 'cobalto', 'marinho', 'carmim', 'solar', 'cobre', 'noite', 'royal', 'petroleo'],
  academias: ['cereja', 'solar', 'noite', 'indigo', 'magenta', 'cobalto', 'grafite', 'carmim', 'jade', 'coral'],
  logistica: ['marinho', 'cobalto', 'royal', 'solar', 'grafite', 'chumbo', 'petroleo', 'esmeralda', 'oceano', 'noite'],
}

/** Estilos indicados para o segmento (slug do modelo). */
export function stylesFor(presetSlug: string | null | undefined): SiteStyle[] {
  const ids = presetSlug ? STYLE_AFFINITY[presetSlug] : undefined
  return ids ? ids.map((id) => styleById(id)!).filter(Boolean) : STYLES
}
