/**
 * Site escrito do zero pela IA (chat "Criar site com IA").
 * O HTML vem de um modelo que leu uma página de exemplo de terceiros, então é tratado como
 * não confiável: removemos tudo que executa código ou envia dados. Só sobra HTML + CSS.
 * Defesa em profundidade: as prévias também ficam em iframe sandbox sem mesma origem.
 */
const MAX_HTML = 300_000

export function sanitizeSiteHtml(raw: string): string {
  let h = String(raw ?? '').slice(0, MAX_HTML)
  // blocos que executam código, enviam dados ou embutem outros documentos
  h = h.replace(/<(script|noscript|object|embed|applet|form|base|template)\b[\s\S]*?<\/\1\s*>/gi, '')
  h = h.replace(/<(script|object|embed|applet|form|base|meta\s+http-equiv|link\s+rel=["']?(?:import|prefetch|preload)[^>]*)\b[^>]*\/?>/gi, '')
  h = h.replace(/<\/?(input|button|textarea|select|option|frameset|frame)\b[^>]*>/gi, '')
  // iframes: só o mapa do Google
  h = h.replace(/<iframe\b([^>]*)>[\s\S]*?<\/iframe\s*>/gi, (m, attrs: string) =>
    /\bsrc=["']https:\/\/(www\.)?google\.com\/maps[^"']*["']/i.test(attrs) ? m : '',
  )
  h = h.replace(/<iframe\b[^>]*\/?>/gi, (m) => (/\bsrc=["']https:\/\/(www\.)?google\.com\/maps/i.test(m) ? m : ''))
  // eventos inline (onclick=, onload=...) e URLs perigosas
  h = h.replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  h = h.replace(/(href|src|action|formaction|xlink:href|poster)\s*=\s*(["']?)\s*(javascript|vbscript|data:text\/html)[^"'\s>]*\2/gi, '$1="#"')
  h = h.replace(/expression\s*\(/gi, '(').replace(/url\(\s*["']?\s*javascript:[^)]*\)/gi, 'none')
  if (!/^\s*<!doctype html>/i.test(h)) h = `<!doctype html>\n${h}`
  return h
}

/** Extrai o bloco ```html de uma resposta da IA (e a fala antes dele). */
export function splitAiReply(text: string): { reply: string; html: string | null } {
  const m = /```html\s*([\s\S]*?)(```|$)/i.exec(text)
  const html = m?.[1]?.trim() || null
  const reply = (m ? text.slice(0, m.index) : text).replace(/```[\s\S]*$/, '').trim()
  return { reply: reply.slice(0, 1200), html: html && /<(html|body|section|div|header)\b/i.test(html) ? html : null }
}
