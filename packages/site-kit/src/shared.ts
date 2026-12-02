import { mediaFor } from './media'
import { atmosphereMarkup, hexToRgb, kineticHeadline, MOTION_BOOT, MOTION_ENGINE_SCRIPT, MOTION_SCENE_CSS, MOTION_URL } from './motion-scenes'
import { FONT_CHOICES } from './presets'
import type { Item, Section, SiteDoc } from './types'

export { atmosphereMarkup, MOTION_URL }

/** Escapa texto para HTML (nomes vindos do Google ou editados à mão podem conter "<"). */
export function esc(value: unknown): string {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

/** Só aceita http(s); qualquer outra coisa (javascript:, data:) vira null. */
export function safeHref(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null
  } catch {
    return null
  }
}

const HEX = /^#[0-9a-fA-F]{6}$/
export const safeColor = (c: string, fallback: string) => (HEX.test(c) ? c : fallback)
export const safeFont = (f: string, fallback: string) => (FONT_CHOICES.includes(f) ? f : fallback)

export const ICONS = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  phone:
    '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  chat: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.2A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  external: '<path d="M7 17 17 7M8 7h9v9"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
}

export const icon = (name: keyof typeof ICONS, cls = 'ic') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`

/** Estrelas proporcionais à nota (arredondada): 4,6 → 5; 4,2 → 4. */
export function stars(rating: number): string {
  const full = Math.max(0, Math.min(5, Math.round(Number.isFinite(rating) ? rating : 0)))
  return Array.from({ length: 5 }, (_, i) => icon('star', i < full ? 'ic star' : 'ic star off')).join('')
}

export function siteName(doc: SiteDoc): string {
  const h = doc.sections.find((s) => s.type === 'header')
  return h?.type === 'header' ? h.props.name : doc.seo.title
}

export function monogram(name: string): string {
  const parts = name
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 1)
  if (!parts.length) return name.slice(0, 2).toUpperCase() || 'LR'
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return (parts[0]![0]! + parts[1]![0]!).toUpperCase()
}

export function contactLink(doc: SiteDoc): { href: string; label: string; isWhatsapp: boolean } | null {
  const c = doc.sections.find((s) => s.type === 'contact')
  if (!c || c.type !== 'contact') return null
  if (c.props.whatsapp) {
    return { href: `https://wa.me/${c.props.whatsapp.replace(/\D/g, '')}`, label: c.props.cta_label, isWhatsapp: true }
  }
  if (c.props.phone) {
    return { href: `tel:${c.props.phone.replace(/[^\d+]/g, '')}`, label: c.props.cta_label, isWhatsapp: false }
  }
  return null
}

export const filled = (list: Item[]) => list.filter((i) => i.title.trim() || i.text.trim())
export const nn = (i: number) => String(i + 1).padStart(2, '0')
export const fmtRating = (r: number) => (Number.isFinite(r) ? r.toFixed(1).replace('.', ',') : '')
export const h1Class = (text: string, extra = '') => {
  const classes = [text.trim().length > 52 ? 'h-long' : '', extra].filter(Boolean).join(' ')
  return classes ? ` class="${classes}"` : ''
}
export const headline = (text: string) => kineticHeadline(text, esc)

/** Extrai uma linha curta de localização ("Bairro, Cidade - UF" ou "Cidade - UF"). */
export function shortLocation(address: string | null | undefined): string {
  if (!address) return ''
  const parts = address.split(' · ').map((p) => p.trim()).filter(Boolean)
  const cityUf = parts.find((p) => / - [A-Z]{2}$/.test(p))
  if (!cityUf) return parts.slice(-2).join(', ')
  const idx = parts.indexOf(cityUf)
  const neighborhood = idx > 0 ? parts[idx - 1] : null
  if (neighborhood && !/\d/.test(neighborhood)) return `${neighborhood}, ${cityUf}`
  return cityUf
}

/** Seção visível de um tipo (ou undefined). */
export function find<T extends Section['type']>(doc: SiteDoc, type: T): Extract<Section, { type: T }> | undefined {
  return doc.sections.find((x) => x.type === type && x.visible) as Extract<Section, { type: T }> | undefined
}

/** Seções visíveis do documento + fotografia curada. */
export function parts(doc: SiteDoc) {
  const header = find(doc, 'header')
  const hero = find(doc, 'hero')
  const about = find(doc, 'about')
  const services = find(doc, 'services')
  const diffs = find(doc, 'differentials')
  const reviews = find(doc, 'reviews')
  const loc = find(doc, 'location')
  const contact = find(doc, 'contact')
  const footer = find(doc, 'footer')
  const name = siteName(doc)
  const city = shortLocation(loc?.props.address)
  const media = mediaFor(doc, name)
  return { header, hero, about, services, diffs, reviews, loc, contact, footer, name, city, media }
}

/** Atributos data-* seguros para o motor de cena ler os dados reais da empresa sem interpolar no JS. */
export function sceneAttrs(scene: string, P: ReturnType<typeof parts>): string {
  const svcs = P.services ? filled(P.services.props.items).map((i) => i.title).slice(0, 4).join('|') : ''
  const rating = P.reviews ? fmtRating(P.reviews.props.rating) : ''
  const count = P.reviews ? String(P.reviews.props.count) : ''
  return `data-scene="${esc(scene)}" data-services="${esc(svcs)}" data-city="${esc(P.city || 'sua região')}" data-rating="${esc(rating)}" data-count="${esc(count)}"`
}

/** Botão principal (WhatsApp ou telefone). */
export function ctaButton(doc: SiteDoc, label: string, cls: string, withArrow = true): string {
  const cta = contactLink(doc)
  if (!cta) return `<a class="${cls}" href="#contato">${esc(label)}${withArrow ? ' ' + icon('arrow') : ''}</a>`
  return `<a class="${cls}" href="${esc(cta.href)}" target="_blank" rel="noopener">${esc(label)}${withArrow ? ' ' + icon('arrow') : ''}</a>`
}

/** Links de contato (WhatsApp, telefone, Instagram, Facebook) com classes do layout. */
export function contactLinks(c: Extract<Section, { type: 'contact' }>, cls: { main: string; alt: string }): string {
  const out: string[] = []
  if (c.props.whatsapp) {
    out.push(
      `<a class="${cls.main}" href="https://wa.me/${esc(c.props.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">${icon('chat')} ${esc(c.props.cta_label)}</a>`,
    )
  }
  if (c.props.phone) {
    const phoneCls = c.props.whatsapp ? cls.alt : cls.main
    out.push(`<a class="${phoneCls}" href="tel:${esc(c.props.phone.replace(/[^\d+]/g, ''))}">${icon('phone')} ${esc(c.props.phone)}</a>`)
  }
  const ig = safeHref(c.props.instagram)
  const fb = safeHref(c.props.facebook)
  if (ig) out.push(`<a class="${cls.alt}" href="${esc(ig)}" target="_blank" rel="noopener">Instagram ${icon('external')}</a>`)
  if (fb) out.push(`<a class="${cls.alt}" href="${esc(fb)}" target="_blank" rel="noopener">Facebook ${icon('external')}</a>`)
  return out.join('')
}

/** Links de navegação gerados dinamicamente conforme as seções visíveis. */
export function navLinks(P: ReturnType<typeof parts>): string {
  const links: string[] = []
  if (P.services) links.push(`<a href="#servicos">${esc(P.services.props.title)}</a>`)
  if (P.about) links.push('<a href="#sobre">Sobre</a>')
  if (P.loc) links.push('<a href="#localizacao">Localização</a>')
  if (P.contact) links.push('<a href="#contato">Contato</a>')
  return links.join('')
}

/** Imagem responsiva com fallback limpo (nunca exibe ícone quebrado). */
export function photoImg(src: string, alt: string, eager = true): string {
  return `<img src="${esc(src)}" alt="${esc(alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" referrerpolicy="no-referrer" onerror="this.style.display='none'">`
}

export const mapEmbed = (address: string, cls = 'map') =>
  `<iframe class="${cls}" title="Mapa de localização" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed"></iframe>`

export const routeUrl = (address: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`

/** Variáveis de cor, RGB (--ac, --ac2) e fonte a partir do tema. */
export function themeVars(doc: SiteDoc): string {
  const p = doc.theme.palette
  const pri = safeColor(p.primary, '#1b4d7a')
  const acc = safeColor(p.accent, '#3a7ca5')
  return `--p:${pri};--pt:${safeColor(p.primaryText, '#ffffff')};--a:${acc};--ac:${hexToRgb(pri)};--ac2:${hexToRgb(acc)};--fh:'${safeFont(doc.theme.fonts.heading, 'Source Serif 4')}',ui-serif,Georgia,serif;--fb:'${safeFont(doc.theme.fonts.body, 'Inter')}',system-ui,-apple-system,sans-serif`
}

/** CSS base compartilhado por todos os layouts. */
export const BASE_CSS = `
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
section{scroll-margin-top:80px}
body{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;overflow-x:hidden}
a{color:inherit;text-decoration:none}
img,iframe{display:block;max-width:100%}
h1.h-long{font-size:clamp(2rem,3.8vw,3.3rem)!important;line-height:1.1!important;max-width:22ch!important}
.ic{width:16px;height:16px;flex:none}
.stars{display:inline-flex;align-items:center;gap:2px;color:#eab308}.star{fill:currentColor;stroke:none;width:15px;height:15px}.star.off{opacity:.25}
.wa-float{position:fixed;right:22px;bottom:22px;z-index:50;display:inline-flex;align-items:center;gap:9px;height:48px;padding:0 20px;border-radius:999px;background:#16a34a;color:#fff;font-family:var(--fb);font-size:.88rem;font-weight:600;box-shadow:0 12px 30px -8px rgba(22,163,74,.55);transition:transform .2s ease,background .2s ease}
.wa-float:hover{background:#15803d;transform:translateY(-2px)}
.wa-float .ic{width:18px;height:18px}
@media (max-width:640px){.wa-float span{display:none}.wa-float{width:50px;height:50px;padding:0;justify-content:center}}
${MOTION_SCENE_CSS}
`

/** Assinatura de movimento de cada layout animado (todas diferentes). IDs antigos incluídos. */
const LAYOUT_MOTION: Record<string, string> = {
  classico: 'cortina', bloco: 'cortina', suico: 'deslize', brutal: 'deslize', editorial: 'mascara', executivo: 'contador', aurora: 'contador',
  atelier: 'pilha', suave: 'pilha', noturno: 'desfoque', luxo: 'desfoque', bento: 'mola', fluido: 'zoom', manchete: 'letras',
  rota: 'rolagem', terminal: 'inclinacao', galeria: 'paralaxe',
}

/** Documento HTML completo: meta, fontes Google (incl. Source Serif 4 e JetBrains Mono), Motion 14, CSS e WhatsApp. */
export function pageShell(doc: SiteDoc, css: string, body: string, weights = '400;500;600;700'): string {
  const head = safeFont(doc.theme.fonts.heading, 'Source Serif 4')
  const bodyFont = safeFont(doc.theme.fonts.body, 'Inter')
  const families = [
    ...[...new Set([head, bodyFont, 'Source Serif 4', 'Inter'])].map(
      (f) => `family=${encodeURIComponent(f).replaceAll('%20', '+')}:${f === 'Source Serif 4' ? 'ital,opsz,wght@0,8..60,400..600;1,8..60,400..600' : `wght@${weights}`}`,
    ),
    'family=JetBrains+Mono:wght@400;500',
  ].join('&')
  const contact = doc.sections.find((x) => x.type === 'contact')
  const motion = doc.theme.dna ? null : LAYOUT_MOTION[doc.theme.layout ?? ''] ?? null
  const wa = contact?.type === 'contact' && contact.visible && contact.props.whatsapp ? contact.props.whatsapp.replace(/\D/g, '') : null

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="${esc(safeColor(doc.theme.palette.primary, '#1b4d7a'))}">
<title>${esc(doc.seo.title)}</title>
<meta name="description" content="${esc(doc.seo.description)}">
<meta property="og:title" content="${esc(doc.seo.title)}">
<meta property="og:description" content="${esc(doc.seo.description)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families}&display=swap">
<link rel="modulepreload" href="${MOTION_URL}">
<style>${BASE_CSS}${css}</style>
${MOTION_BOOT}
</head>
<body${motion ? ` data-motion="${motion}"` : ''}>
${body}
${wa ? `<a class="wa-float" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp">${icon('chat')}<span>WhatsApp</span></a>` : ''}
${MOTION_ENGINE_SCRIPT}
</body>
</html>`
}

export type { Item }
