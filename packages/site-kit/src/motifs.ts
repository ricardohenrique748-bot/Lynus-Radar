/**
 * Ilustrações temáticas animadas: cada ramo ganha um conjunto de ícones que
 * flutuam no fundo do site (patinhas para veterinária, livros para escola...).
 * SVGs fixos, sem dados da empresa.
 */

export type Motif = 'pets' | 'books' | 'dental' | 'barber' | 'beauty' | 'food' | 'auto' | 'logistics' | 'gym' | 'health' | 'generic'

export const MOTIF_LABELS: Record<Motif, string> = {
  pets: 'Animais', books: 'Livros e escola', dental: 'Odontologia', barber: 'Barbearia', beauty: 'Beleza',
  food: 'Comida', auto: 'Automotivo', logistics: 'Logística', gym: 'Academia', health: 'Saúde', generic: 'Formas',
}

const G = {
  // animais
  paw: '<ellipse cx="12" cy="16" rx="4.5" ry="3.8"/><circle cx="6" cy="10" r="2"/><circle cx="18" cy="10" r="2"/><circle cx="9.3" cy="6" r="2"/><circle cx="14.7" cy="6" r="2"/>',
  bone: '<path d="M7.5 9.5 14.5 16.5M6 6a2 2 0 1 0-1.6 3.2A2 2 0 1 0 7.6 11L13 16.4a2 2 0 1 0 3.2 1.6A2 2 0 1 0 18 14.4L12.6 9A2 2 0 1 0 9.4 7.4 2 2 0 1 0 6 6z"/>',
  cat: '<path d="M5 4l3 4h8l3-4v9a7 7 0 0 1-14 0z"/><circle cx="9.5" cy="12" r=".6"/><circle cx="14.5" cy="12" r=".6"/><path d="M11 15h2l-1 1z"/>',
  dog: '<path d="M8 6c0-1.7 1.8-3 4-3s4 1.3 4 3v6a4 4 0 0 1-8 0z"/><path d="M8 7 4.5 9.5 6 14l2-2M16 7l3.5 2.5L18 14l-2-2"/><circle cx="10.3" cy="9" r=".6"/><circle cx="13.7" cy="9" r=".6"/><path d="M11 12.5h2l-1 1z"/>',
  fish: '<path d="M3 12c3-5 9-6 13-2l5-3v10l-5-3c-4 4-10 3-13-2z"/><circle cx="8" cy="11" r=".7"/>',
  // escola
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>',
  openbook: '<path d="M2 5h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2zM22 5h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>',
  pencil: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/><path d="m15 5 4 4"/>',
  cap: '<path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5M22 10v6"/>',
  ruler: '<path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',
  // odontologia
  tooth: '<path d="M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4 2 7 .4 2.5 1 6.5 2.5 6.5 2 0 1.5-5 4.5-5s2.5 5 4.5 5c1.5 0 2.1-4 2.5-6.5.5-3 2-4 2-7C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z"/>',
  smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/>',
  // barbearia
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
  comb: '<path d="M3 8h18v4H3z"/><path d="M5 12v6M8 12v6M11 12v6M14 12v6M17 12v6M20 12v6"/>',
  razor: '<path d="M4 15 15 4l5 5L9 20z"/><path d="m9 20-3 2-2-2 2-3"/>',
  mustache: '<path d="M12 11c-2-3-6-3-8 0 0 2 1 3 3 3 2 0 3-1 5-3zM12 11c2-3 6-3 8 0 0 2-1 3-3 3-2 0-3-1-5-3z"/>',
  // beleza
  flower: '<circle cx="12" cy="12" r="2.5"/><path d="M12 9.5C10 6 10 3 12 2c2 1 2 4 0 7.5zM12 14.5c-2 3.5-2 6.5 0 7.5 2-1 2-4 0-7.5zM9.5 12C6 14 3 14 2 12c1-2 4-2 7.5 0zM14.5 12c3.5-2 6.5-2 7.5 0-1 2-4 2-7.5 0z"/>',
  lipstick: '<path d="M9 22h6V12H9z"/><path d="M10 12V6l4-3v9"/>',
  mirror: '<ellipse cx="12" cy="9" rx="6" ry="7"/><path d="M12 16v6M9 22h6"/>',
  // comida
  pizza: '<path d="M12 2 2 21c6 2 14 2 20 0z"/><circle cx="10" cy="13" r="1"/><circle cx="14" cy="16" r="1"/><circle cx="12" cy="9" r=".8"/>',
  coffee: '<path d="M3 8h14v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z"/><path d="M17 10h2a2 2 0 0 1 0 4h-2M7 2v3M11 2v3"/>',
  chef: '<path d="M7 18h10v3H7z"/><path d="M7 18v-5a4 4 0 0 1-1-7.8A4 4 0 0 1 12 3a4 4 0 0 1 6 2.2A4 4 0 0 1 17 13v5"/>',
  burger: '<path d="M4 11a8 8 0 0 1 16 0z"/><path d="M3 14h18M5 17h14a2 2 0 0 1-2 3H7a2 2 0 0 1-2-3z"/>',
  // automotivo
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
  car: '<path d="M5 17H3v-5l2-5h14l2 5v5h-2"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/><path d="M9.5 17h5M5 12h14"/>',
  tire: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21"/>',
  // logística
  truck: '<path d="M2 6h11v10H2zM13 9h4l3.5 3.5V16H13z"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8M7.5 5.5l9 5"/>',
  route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16"/>',
  pin: '<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  // academia
  dumbbell: '<path d="m6.5 6.5 11 11M21 21l-1-1M3 3l1 1M18 22l4-4M2 6l4-4M3 10l7-7M14 21l7-7"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  timer: '<circle cx="12" cy="14" r="8"/><path d="M12 10v4l2 2M10 2h4M12 2v4"/>',
  // saúde
  pulse: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  cross: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
  pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7z"/><path d="m8.5 8.5 7 7"/>',
  // formas
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
  circle: '<circle cx="12" cy="12" r="9"/>',
  triangle: '<path d="M12 3 22 20H2z"/>',
}
type Glyph = keyof typeof G

const SETS: Record<Motif, Glyph[]> = {
  pets: ['paw', 'bone', 'cat', 'paw', 'dog', 'fish', 'paw', 'heart', 'bone', 'paw'],
  books: ['book', 'pencil', 'cap', 'openbook', 'ruler', 'book', 'pencil', 'star', 'openbook', 'cap'],
  dental: ['tooth', 'sparkle', 'smile', 'tooth', 'star', 'tooth', 'sparkle', 'heart', 'tooth', 'smile'],
  barber: ['scissors', 'comb', 'razor', 'mustache', 'scissors', 'star', 'comb', 'mustache', 'razor', 'scissors'],
  beauty: ['flower', 'sparkle', 'lipstick', 'mirror', 'flower', 'heart', 'sparkle', 'lipstick', 'flower', 'star'],
  food: ['pizza', 'coffee', 'chef', 'burger', 'pizza', 'heart', 'coffee', 'star', 'burger', 'chef'],
  auto: ['gear', 'wrench', 'car', 'tire', 'gear', 'bolt', 'wrench', 'gear', 'car', 'tire'],
  logistics: ['truck', 'box', 'route', 'pin', 'truck', 'box', 'route', 'truck', 'pin', 'box'],
  gym: ['dumbbell', 'bolt', 'timer', 'heart', 'dumbbell', 'pulse', 'bolt', 'dumbbell', 'timer', 'star'],
  health: ['pulse', 'cross', 'heart', 'pill', 'cross', 'pulse', 'heart', 'star', 'cross', 'pill'],
  generic: ['sparkle', 'circle', 'star', 'triangle', 'sparkle', 'circle', 'star', 'triangle', 'sparkle', 'circle'],
}

/** Posições (%), tamanho (px) e rotação inicial — espalhadas pelas bordas, longe do texto central. */
const SPOTS: Array<[number, number, number, number]> = [
  [3, 12, 78, -12], [12, 70, 56, 18], [86, 8, 88, 10], [80, 66, 64, -20], [44, 4, 40, 25],
  [92, 42, 48, -8], [1, 44, 50, 30], [58, 84, 46, -15], [28, 88, 58, 12], [68, 26, 38, 40],
]

const norm = (s: string | null | undefined) =>
  (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

const RULES: Array<[Motif, RegExp, string[]]> = [
  ['pets', /veterin|\bpet\b|petshop|pet shop|animal|banho e tosa|\bcao\b|\bcaes\b|gato|aquario/, ['veterinary_care', 'pet_store', 'pet_boarding_service', 'pet_care']],
  ['books', /escola|colegio|creche|curso|educa|ensino|idioma|ingles|livraria|faculdade|universidade|reforco|bercario|aula/, ['school', 'primary_school', 'secondary_school', 'preschool', 'university', 'book_store', 'library']],
  ['dental', /odonto|dentist|dental|sorriso|ortodont/, ['dentist', 'dental_clinic']],
  ['barber', /barb/, ['barber_shop']],
  ['beauty', /salao|beleza|estetica|manicure|unha|cabeleireir|spa\b|depila|sobrancelha|maquiagem/, ['beauty_salon', 'hair_salon', 'nail_salon', 'spa', 'hair_care']],
  ['food', /restaurante|pizza|lanche|hamburg|padaria|cafe|cafeteria|acai|sorvete|doceria|confeitaria|churrasc|sushi|marmita|bistro|bar\b/, ['restaurant', 'bakery', 'cafe', 'meal_takeaway', 'meal_delivery', 'pizza_restaurant', 'bar', 'ice_cream_shop', 'coffee_shop']],
  ['auto', /oficina|mecan|auto ?center|pneu|funilaria|autopeca|retifica|borracharia|lava.?jato|guincho/, ['car_repair', 'car_wash', 'car_dealer', 'auto_parts_store']],
  ['logistics', /transport|logistic|frete|carga|mudanca|entrega|courier|express|armazen|distribuidora/, ['moving_company', 'storage', 'courier_service', 'trucking_company']],
  ['gym', /academia|fitness|crossfit|pilates|treino|muscula/, ['gym', 'fitness_center']],
  ['health', /clinica|saude|medic|fisio|psico|laborat|nutri|terapia|hospital/, ['doctor', 'physiotherapist', 'hospital', 'medical_lab', 'medical_clinic']],
]

const BY_PRESET: Record<string, Motif> = {
  barbearias: 'barber', saloes: 'beauty', clinicas: 'health', restaurantes: 'food', oficinas: 'auto', logistica: 'logistics', academias: 'gym', generico: 'generic',
}

/** Descobre o tema pelo nome e tipo do Google (mais específico) e, por último, pelo modelo do nicho. */
export function detectMotif(name: string | null | undefined, primaryType: string | null | undefined, preset: string | null | undefined): Motif {
  const n = norm(name)
  const t = (primaryType ?? '').toLowerCase()
  for (const [motif, , types] of RULES) if (types.includes(t)) return motif
  for (const [motif, re] of RULES) if (re.test(n)) return motif
  return BY_PRESET[preset ?? ''] ?? 'generic'
}

export const isMotif = (v: unknown): v is Motif => typeof v === 'string' && v in SETS

/** Camada de ilustrações (fundo). `count` limita a quantidade (CTA usa menos). */
export function motifLayer(motif: Motif, count = 10, extraClass = ''): string {
  const glyphs = SETS[motif].slice(0, count)
  return `<div class="motifs ${extraClass}" aria-hidden="true">${glyphs
    .map((g, i) => {
      const [x, y, size, rot] = SPOTS[i % SPOTS.length]!
      return `<svg class="mo" style="left:${x}%;top:${y}%;width:${size}px;height:${size}px;--r:${rot}deg;--d:${(i % 5) * -1.3}s" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${G[g]}</svg>`
    })
    .join('')}</div>`
}

export const MOTIF_CSS = `
.motifs{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.mo{position:absolute;color:var(--a);opacity:.4;transform:rotate(var(--r));animation:mo-float 9s ease-in-out infinite alternate;animation-delay:var(--d);filter:drop-shadow(0 0 14px color-mix(in srgb,var(--a) 40%,transparent))}
.mo:nth-child(3n){color:#fff;opacity:.22}.mo:nth-child(4n){opacity:.5}
.motifs.soft .mo{color:var(--pt);opacity:.28}
@keyframes mo-float{from{transform:translate3d(0,0,0) rotate(var(--r))}to{transform:translate3d(0,-22px,0) rotate(calc(var(--r) + 14deg))}}
.m .mo{animation:none;opacity:0}
@media (max-width:820px){.mo:nth-child(n+7){display:none}.mo{width:38px!important;height:38px!important}}
`
