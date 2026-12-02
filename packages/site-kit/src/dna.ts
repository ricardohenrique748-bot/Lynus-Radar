import { STYLES, stylesFor } from './styles'

/**
 * "DNA" de um site composto: cada dimensão é escolhida de forma independente,
 * então dois sites raramente compartilham mais que poucas peças.
 * Combinações possíveis: bem mais de 1 bilhão.
 */
export const DNA_OPTIONS = {
  surface: ['claro', 'papel', 'escuro', 'tinta', 'contraste'],
  font: ['jakarta', 'fraunces', 'archivo', 'sora', 'manrope', 'serif', 'unbounded', 'outfit', 'bricolage', 'montserrat'],
  radius: ['reto', 'suave', 'redondo', 'capsula'],
  button: ['solido', 'contorno', 'capsula', 'sublinhado', 'sombra'],
  header: ['linha', 'centro', 'flutuante', 'minimo', 'faixa'],
  hero: ['dividido', 'foto-cheia', 'central', 'cartao', 'cartaz', 'painel', 'moldura', 'colagem'],
  services: ['cartoes', 'linhas', 'numeros', 'icones', 'zigue', 'bento', 'trilha', 'colunas'],
  about: ['foto', 'citacao', 'numeros', 'caixa', 'lista'],
  reviews: ['faixa', 'numero', 'cartao'],
  location: ['mapa-lado', 'mapa-cheio', 'cartao'],
  cta: ['faixa', 'cartao', 'dividido', 'cartaz', 'foto'],
  footer: ['simples', 'colunas', 'nome-grande'],
  decor: ['nenhuma', 'pontos', 'grade', 'manchas', 'linhas', 'ondas'],
  image: ['normal', 'arredondada', 'arco', 'circulo', 'duotone', 'cinza', 'inclinada'],
  density: ['compacto', 'normal', 'arejado'],
  titles: ['normal', 'maiusculo', 'destaque'],
  align: ['esquerda', 'centro'],
  cards: ['borda', 'sombra', 'preenchido', 'plano'],
  /** Assinatura de movimento (Motion): cada uma revela o site de um jeito próprio. */
  motion: ['cortina', 'letras', 'deslize', 'zoom', 'paralaxe', 'mola', 'mascara', 'desfoque', 'contador', 'inclinacao', 'pilha', 'rolagem'],
  /** Estilo dos rótulos de seção. */
  label: ['caixa-alta', 'italico', 'numero', 'simples'],
} as const

/** Dimensões criadas depois: DNAs antigos sem elas continuam válidos (recebem um valor fixo). */
const OPTIONAL = new Set<string>(['motion', 'label'])

export type DnaKey = keyof typeof DNA_OPTIONS
export type SiteDna = { [K in DnaKey]: (typeof DNA_OPTIONS)[K][number] } & { style: string }

/** Peso de cada dimensão na "diferença" entre dois sites (estrutura pesa mais que detalhe). */
const WEIGHT: Record<DnaKey | 'style', number> = {
  hero: 5, services: 4, surface: 4, header: 3, about: 3, cta: 3, font: 3, style: 3,
  motion: 4, label: 1, image: 2, decor: 2, button: 2, radius: 1, reviews: 1, location: 1, footer: 1, density: 1, titles: 1, align: 1, cards: 1,
}

const KEYS = Object.keys(DNA_OPTIONS) as DnaKey[]

export function isDna(v: unknown): v is SiteDna {
  if (typeof v !== 'object' || v === null) return false
  const d = v as Record<string, unknown>
  return (
    typeof d.style === 'string' &&
    KEYS.every((k) => (OPTIONAL.has(k) && d[k] === undefined) || (DNA_OPTIONS[k] as readonly string[]).includes(d[k] as string))
  )
}

/** Completa DNAs antigos com as dimensões novas (valor estável, derivado do próprio DNA). */
export function normalizeDna(d: SiteDna): SiteDna {
  if (d.motion && d.label) return d
  let h = 2166136261
  const s = [d.style, d.hero, d.services, d.surface, d.font].join('|')
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  h >>>= 0
  return {
    ...d,
    motion: d.motion ?? DNA_OPTIONS.motion[h % DNA_OPTIONS.motion.length]!,
    label: d.label ?? DNA_OPTIONS.label[(h >>> 8) % DNA_OPTIONS.label.length]!,
  }
}

export function dnaDistance(x: SiteDna, y: SiteDna): number {
  const a = normalizeDna(x)
  const b = normalizeDna(y)
  let d = a.style === b.style ? 0 : WEIGHT.style
  for (const k of KEYS) if (a[k] !== b[k]) d += WEIGHT[k]
  return d
}

function randomDna(rand: () => number, styleIds: string[]): SiteDna {
  const out = {} as Record<string, string>
  for (const k of KEYS) {
    const opts = DNA_OPTIONS[k] as readonly string[]
    out[k] = opts[Math.floor(rand() * opts.length)]!
  }
  out.style = styleIds[Math.floor(rand() * styleIds.length)]!
  return out as unknown as SiteDna
}

/**
 * Escolhe o DNA mais diferente possível dos já usados: sorteia candidatos e fica com o
 * que maximiza a menor distância para todos os existentes (e não repete nenhum).
 */
export function pickDna(rand: () => number, existing: SiteDna[], presetSlug?: string | null, candidates = 160): SiteDna {
  const styleIds = stylesFor(presetSlug).map((s) => s.id)
  let best: SiteDna | null = null
  let bestScore = -1
  for (let i = 0; i < candidates; i++) {
    const c = randomDna(rand, styleIds.length ? styleIds : STYLES.map((s) => s.id))
    const score = existing.length ? Math.min(...existing.map((e) => dnaDistance(c, e))) : rand()
    if (score > bestScore) {
      best = c
      bestScore = score
    }
  }
  return best!
}

/** Conjunto de DNAs bem diferentes entre si (galeria de templates). */
export function diverseDnas(rand: () => number, count: number, presetSlug?: string | null, avoid: SiteDna[] = []): SiteDna[] {
  const out: SiteDna[] = []
  for (let i = 0; i < count; i++) out.push(pickDna(rand, [...avoid, ...out], presetSlug, 60))
  return out
}

/** Gerador pseudoaleatório determinístico a partir de um texto. */
export function seededRandom(seed: string): () => number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return () => {
    h += 0x6d2b79f5
    let t = h
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const HERO_NAMES: Record<SiteDna['hero'], string> = {
  dividido: 'Duo', 'foto-cheia': 'Panorama', central: 'Eixo', cartao: 'Cartão', cartaz: 'Cartaz', painel: 'Painel', moldura: 'Moldura', colagem: 'Colagem',
}
const SURFACE_NAMES: Record<SiteDna['surface'], string> = {
  claro: 'Claro', papel: 'Papel', escuro: 'Noturno', tinta: 'Tinta', contraste: 'Contraste',
}

/** Código curto e estável do DNA (ex.: "A3F9"), para identificar o site único. */
export function dnaCode(d: SiteDna): string {
  const s = [d.style, ...KEYS.filter((k) => !OPTIONAL.has(k)).map((k) => d[k])].join('|')
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return ((h >>> 0) % 0xffff).toString(16).toUpperCase().padStart(4, '0')
}

export function dnaLabel(d: SiteDna): string {
  const style = STYLES.find((s) => s.id === d.style)?.label ?? ''
  return `${HERO_NAMES[d.hero]} ${SURFACE_NAMES[d.surface]} · ${style} #${dnaCode(d)}`
}
