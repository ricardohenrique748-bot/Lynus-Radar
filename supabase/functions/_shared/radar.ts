/**
 * Lógica pura do Radar (sem APIs do Deno), compartilhada pela Edge Function
 * e testada pelo Vitest do painel.
 */

/** Preço estimado por chamada do Text Search com campos de contato (SKU Enterprise). Confirmar na tabela oficial. */
export const PLACES_PRICE_PER_CALL_USD = 0.035
export const PLACES_PAGE_SIZE = 20
export const MAX_PAGES = 3

/** Campos pedidos ao Google. Só o necessário (o preço depende dos campos). */
export const PLACES_FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.addressComponents',
  'places.location',
  'places.nationalPhoneNumber',
  'places.internationalPhoneNumber',
  'places.websiteUri',
  'places.googleMapsUri',
  'places.rating',
  'places.userRatingCount',
  'places.businessStatus',
  'places.primaryType',
  'nextPageToken',
].join(',')

export type WebsiteStatus = 'unknown' | 'has_site' | 'site_offline' | 'no_site_found' | 'limited_presence'

export interface PlaceAddressComponent {
  longText?: string
  shortText?: string
  types?: string[]
}

export interface Place {
  id: string
  displayName?: { text?: string }
  formattedAddress?: string
  addressComponents?: PlaceAddressComponent[]
  location?: { latitude?: number; longitude?: number }
  nationalPhoneNumber?: string
  internationalPhoneNumber?: string
  websiteUri?: string
  googleMapsUri?: string
  rating?: number
  userRatingCount?: number
  businessStatus?: string
  primaryType?: string
}

export interface CompanyFields {
  name: string
  google_place_id: string
  dedupe_key: string
  street: string | null
  number: string | null
  neighborhood: string | null
  city: string | null
  state: string | null
  postal_code: string | null
  country: string
  latitude: number | null
  longitude: number | null
  phone: string | null
  website_url: string | null
  instagram_url: string | null
  facebook_url: string | null
  google_maps_url: string | null
  google_rating: number | null
  google_reviews_count: number | null
  business_status: string | null
  google_primary_type: string | null
}

/** minúsculas, sem acentos, só letras/números separados por hífen */
export function normalizeText(input: string | null | undefined): string {
  return (input ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function digitsOnly(input: string | null | undefined): string {
  return (input ?? '').replace(/\D/g, '')
}

/** Chave de deduplicação: nome + cidade + últimos 8 dígitos do telefone (quando houver). */
export function buildDedupeKey(name: string, city: string | null, phone: string | null): string {
  const phoneTail = digitsOnly(phone).slice(-8)
  return [normalizeText(name), normalizeText(city), phoneTail].join('|')
}

export function buildTextQuery(term: string, city: string, state?: string | null, neighborhood?: string | null): string {
  const place = [neighborhood?.trim(), city.trim(), state?.trim()].filter(Boolean).join(', ')
  return `${term.trim()} em ${place}`
}

export function estimateCostUSD(calls: number): number {
  return Math.round(calls * PLACES_PRICE_PER_CALL_USD * 10_000) / 10_000
}

function component(components: PlaceAddressComponent[] | undefined, type: string, short = false): string | null {
  const c = components?.find((x) => x.types?.includes(type))
  if (!c) return null
  return (short ? c.shortText : c.longText) ?? c.longText ?? c.shortText ?? null
}

const SOCIAL_HOSTS: Array<[RegExp, 'instagram' | 'facebook' | 'other']> = [
  [/(^|\.)instagram\.com$/, 'instagram'],
  [/(^|\.)instagr\.am$/, 'instagram'],
  [/(^|\.)facebook\.com$/, 'facebook'],
  [/(^|\.)fb\.com$/, 'facebook'],
  [/(^|\.)fb\.me$/, 'facebook'],
  [/(^|\.)wa\.me$/, 'other'],
  [/(^|\.)whatsapp\.com$/, 'other'],
  [/(^|\.)linktr\.ee$/, 'other'],
  [/(^|\.)linkme\.bio$/, 'other'],
  [/(^|\.)tiktok\.com$/, 'other'],
  [/(^|\.)youtube\.com$/, 'other'],
  [/(^|\.)ifood\.com\.br$/, 'other'],
  [/(^|\.)goo\.gl$/, 'other'],
  [/(^|\.)google\.com$/, 'other'],
  [/(^|\.)business\.site$/, 'other'],
]

export function safeUrl(raw: string | null | undefined): URL | null {
  if (!raw) return null
  const trimmed = raw.trim()
  try {
    const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    return url
  } catch {
    return null
  }
}

/** Indica se o "site" informado é, na verdade, uma rede social / agregador. */
export function classifyLink(raw: string | null | undefined): { kind: 'none' | 'site' | 'social'; network?: 'instagram' | 'facebook' | 'other' } {
  const url = safeUrl(raw)
  if (!url) return { kind: 'none' }
  const host = url.hostname.toLowerCase()
  for (const [re, network] of SOCIAL_HOSTS) {
    if (re.test(host)) return { kind: 'social', network }
  }
  return { kind: 'site' }
}

/** Bloqueia verificações contra endereços internos (proteção contra SSRF). */
export function isPublicHost(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) return false
  if (/^(127\.|10\.|0\.|169\.254\.|192\.168\.)/.test(h)) return false
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(h)) return false
  if (h.includes(':')) return false // IPv6 literal: sites reais usam nome de domínio
  if (!h.includes('.')) return false
  return true
}

/** Converte um resultado do Places nos campos da tabela companies. */
export function mapPlace(place: Place): CompanyFields {
  const name = place.displayName?.text?.trim() || 'Sem nome'
  const comps = place.addressComponents
  const city = component(comps, 'administrative_area_level_2') ?? component(comps, 'locality')
  const phone = place.nationalPhoneNumber ?? place.internationalPhoneNumber ?? null
  const link = classifyLink(place.websiteUri)
  const website = safeUrl(place.websiteUri)?.toString() ?? null

  return {
    name: name.slice(0, 200),
    google_place_id: place.id,
    dedupe_key: buildDedupeKey(name, city, phone),
    street: component(comps, 'route'),
    number: component(comps, 'street_number'),
    neighborhood: component(comps, 'sublocality_level_1') ?? component(comps, 'sublocality'),
    city,
    state: component(comps, 'administrative_area_level_1', true),
    postal_code: component(comps, 'postal_code'),
    country: component(comps, 'country', true) ?? 'BR',
    latitude: place.location?.latitude ?? null,
    longitude: place.location?.longitude ?? null,
    phone,
    website_url: link.kind === 'site' ? website : null,
    instagram_url: link.network === 'instagram' ? website : null,
    facebook_url: link.network === 'facebook' ? website : null,
    google_maps_url: place.googleMapsUri ?? null,
    google_rating: typeof place.rating === 'number' ? Math.round(place.rating * 10) / 10 : null,
    google_reviews_count: place.userRatingCount ?? null,
    business_status: place.businessStatus ?? null,
    google_primary_type: place.primaryType ?? null,
  }
}

/** Situação inicial (antes da checagem HTTP): sem link → sem site; rede social → presença limitada. */
export function initialWebsiteStatus(rawWebsite: string | null | undefined): WebsiteStatus {
  const link = classifyLink(rawWebsite)
  if (link.kind === 'none') return 'no_site_found'
  if (link.kind === 'social') return 'limited_presence'
  return 'unknown'
}

export interface HttpCheckResult {
  ok: boolean
  status: number | null
  finalUrl: string | null
  error?: string
}

/** Interpreta a checagem HTTP de um site. */
export function websiteStatusFromCheck(check: HttpCheckResult): WebsiteStatus {
  if (check.finalUrl && classifyLink(check.finalUrl).kind === 'social') return 'limited_presence'
  if (check.status === null) return 'site_offline'
  // 401/403/429: o servidor existe e respondeu, mas bloqueia robôs
  if (check.status < 400 || check.status === 401 || check.status === 403 || check.status === 429) return 'has_site'
  return 'site_offline'
}

export function describeCheck(check: HttpCheckResult): string {
  if (check.status === null) return `Sem resposta: ${check.error ?? 'erro de conexão'}`
  if (check.status === 401 || check.status === 403 || check.status === 429) {
    return `Servidor respondeu ${check.status} (bloqueia acesso automático; site existe)`
  }
  return `Servidor respondeu ${check.status}`
}

export interface SearchInput {
  organization_id: string
  niche_id: string | null
  term: string | null
  city: string
  state: string | null
  neighborhood: string | null
  max_pages: number
  /** Quando true, empresas com site ativo (has_site) não são gravadas. */
  skip_with_site: boolean
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function optText(v: unknown, max: number): string | null {
  if (typeof v !== 'string') return null
  const t = v.trim()
  return t ? t.slice(0, max) : null
}

export function parseSearchInput(body: unknown): { ok: true; input: SearchInput } | { ok: false; message: string } {
  if (typeof body !== 'object' || body === null) return { ok: false, message: 'Corpo da requisição inválido.' }
  const b = body as Record<string, unknown>
  const organization_id = typeof b.organization_id === 'string' && UUID_RE.test(b.organization_id) ? b.organization_id : null
  if (!organization_id) return { ok: false, message: 'Organização inválida.' }
  const niche_id = typeof b.niche_id === 'string' && UUID_RE.test(b.niche_id) ? b.niche_id : null
  const term = optText(b.term, 80)
  if (!niche_id && !term) return { ok: false, message: 'Escolha um nicho ou digite o que procurar.' }
  const city = optText(b.city, 80)
  if (!city || city.length < 2) return { ok: false, message: 'Informe a cidade.' }
  const state = optText(b.state, 10)?.toUpperCase() ?? null
  if (state && !/^[A-Z]{2}$/.test(state)) return { ok: false, message: 'UF inválida.' }
  const pages = Number(b.max_pages ?? 1)
  const max_pages = Number.isInteger(pages) ? Math.min(Math.max(pages, 1), MAX_PAGES) : 1
  return {
    ok: true,
    input: { organization_id, niche_id, term, city, state, neighborhood: optText(b.neighborhood, 80), max_pages, skip_with_site: b.skip_with_site === true },
  }
}
