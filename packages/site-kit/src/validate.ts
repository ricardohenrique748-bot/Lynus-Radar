import type { SiteDoc } from './types'

const TYPES = new Set(['header', 'hero', 'about', 'services', 'differentials', 'reviews', 'location', 'contact', 'footer'])

/** Confere a forma do documento lido do banco antes de renderizar/editar. */
export function validateDoc(value: unknown): value is SiteDoc {
  if (typeof value !== 'object' || value === null) return false
  const d = value as Partial<SiteDoc>
  if (d.schema !== 1 || typeof d.theme !== 'object' || d.theme === null || typeof d.seo !== 'object') return false
  if (!Array.isArray(d.sections)) return false
  return d.sections.every(
    (s) => typeof s === 'object' && s !== null && typeof s.id === 'string' && TYPES.has(s.type) && typeof s.props === 'object',
  )
}
