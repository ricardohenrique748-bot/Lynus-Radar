import { sanitizeSiteHtml } from './ai-html'
import { renderComposed } from './compose'
import { isDna, normalizeDna } from './dna'
import { layoutById } from './layouts'
import type { SiteDoc } from './types'

export { esc, safeHref, safeColor, MOTION_URL } from './shared'

/** Desenha o site no layout escolhido (sites antigos ou desconhecidos usam o mapeamento padrão). */
export function renderSite(doc: SiteDoc): string {
  if (typeof doc.theme.html === 'string' && doc.theme.html.trim()) return sanitizeSiteHtml(doc.theme.html)
  if (isDna(doc.theme.dna)) return renderComposed(doc, normalizeDna(doc.theme.dna))
  return layoutById(doc.theme.layout).render(doc)
}
