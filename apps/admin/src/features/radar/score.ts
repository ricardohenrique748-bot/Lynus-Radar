import type { WebsiteStatus } from '@/types/database'

/**
 * Explicação da nota de oportunidade. A nota oficial é calculada no banco
 * (public.compute_opportunity_score); esta função espelha a mesma regra
 * só para mostrar de onde vêm os pontos.
 */
export interface ScoreInput {
  website_status: WebsiteStatus
  google_rating: number | null
  google_reviews_count: number | null
  phone: string | null
  whatsapp?: string | null
  business_status: string | null
}

export interface ScorePart {
  label: string
  points: number
  max: number
}

export function scoreBreakdown(c: ScoreInput): { total: number; closed: boolean; parts: ScorePart[] } {
  const closed = c.business_status === 'CLOSED_TEMPORARILY' || c.business_status === 'CLOSED_PERMANENTLY'
  const site = { no_site_found: 40, site_offline: 35, limited_presence: 30, unknown: 15, has_site: 0 }[c.website_status]
  const r = c.google_reviews_count ?? 0
  const reviews = r >= 200 ? 25 : r >= 50 ? 20 : r >= 10 ? 15 : r >= 1 ? 8 : 0
  const g = c.google_rating
  const rating = g === null ? 0 : g >= 4.5 ? 15 : g >= 4.0 ? 10 : g >= 3.5 ? 5 : 0
  const phone = (c.phone ?? '').trim() || (c.whatsapp ?? '').trim() ? 10 : 0
  const operating = (c.business_status ?? 'OPERATIONAL') === 'OPERATIONAL' ? 10 : 0
  const parts: ScorePart[] = [
    { label: 'Situação do site', points: site, max: 40 },
    { label: 'Movimento (nº de avaliações)', points: reviews, max: 25 },
    { label: 'Reputação (nota no Google)', points: rating, max: 15 },
    { label: 'Tem telefone para contato', points: phone, max: 10 },
    { label: 'Em funcionamento', points: operating, max: 10 },
  ]
  const total = closed ? 0 : parts.reduce((s, p) => s + p.points, 0)
  return { total, closed, parts }
}

export function scoreTone(score: number | null): 'brand' | 'warning' | 'neutral' {
  if (score === null) return 'neutral'
  if (score >= 70) return 'brand'
  if (score >= 40) return 'warning'
  return 'neutral'
}
