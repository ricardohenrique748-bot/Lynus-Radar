import { FONT_CHOICES } from './presets'
import type { Item, Section, SiteDoc } from './types'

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
const safeFont = (f: string, fallback: string) => (FONT_CHOICES.includes(f) ? f : fallback)

const ICONS = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  chat: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.2A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
}
const icon = (name: keyof typeof ICONS, cls = 'ic') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`

/** Estrelas proporcionais à nota (arredondada): 4,6 → 5; 4,2 → 4. */
function stars(rating: number): string {
  const full = Math.max(0, Math.min(5, Math.round(Number.isFinite(rating) ? rating : 0)))
  return Array.from({ length: 5 }, (_, i) => icon('star', i < full ? 'ic star' : 'ic star off')).join('')
}

function siteName(doc: SiteDoc): string {
  const h = doc.sections.find((s) => s.type === 'header')
  return h?.type === 'header' ? h.props.name : doc.seo.title
}

function contactLink(doc: SiteDoc): { href: string; label: string } | null {
  const c = doc.sections.find((s) => s.type === 'contact')
  if (!c || c.type !== 'contact') return null
  if (c.props.whatsapp) return { href: `https://wa.me/${c.props.whatsapp.replace(/\D/g, '')}`, label: c.props.cta_label }
  if (c.props.phone) return { href: `tel:${c.props.phone.replace(/[^\d+]/g, '')}`, label: c.props.cta_label }
  return null
}

const items = (list: Item[], cls: string, withIcon = true) =>
  list
    .filter((i) => i.title.trim() || i.text.trim())
    .map((i) => `<div class="${cls}">${withIcon ? `<span class="badge-ic">${icon('check')}</span>` : ''}<h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div>`)
    .join('')

function section(s: Section, doc: SiteDoc): string {
  const cta = contactLink(doc)
  const ctaBtn = (label: string, cls = 'btn') =>
    cta ? `<a class="${cls}" href="${esc(cta.href)}" target="_blank" rel="noopener">${esc(label)}</a>` : ''

  switch (s.type) {
    case 'header':
      return `<header class="top"><div class="wrap row"><a class="brand" href="#inicio">${esc(s.props.name)}</a><nav><a href="#servicos">Serviços</a><a href="#sobre">Sobre</a><a href="#contato">Contato</a></nav>${ctaBtn(s.props.cta_label, 'btn btn-sm')}</div></header>`
    case 'hero':
      return `<section id="inicio" class="hero hero-${s.variant}"><div class="wrap hero-grid"><div class="hero-copy"><p class="eyebrow">${esc(s.props.eyebrow)}</p><h1>${esc(s.props.headline)}</h1><p class="lead">${esc(s.props.subheadline)}</p><div class="actions">${ctaBtn(s.props.cta_label)}<a class="btn btn-ghost" href="#servicos">Ver serviços</a></div></div>${s.variant === 'split' ? `<div class="hero-art" aria-hidden="true"><div class="orb"></div><div class="card-float">${icon('sparkle', 'ic-lg')}<strong>${esc(siteName(doc))}</strong></div></div>` : ''}</div></section>`
    case 'about':
      return `<section id="sobre" class="block"><div class="wrap narrow"><h2>${esc(s.props.title)}</h2><p class="lead">${esc(s.props.text)}</p></div></section>`
    case 'services':
      return `<section id="servicos" class="block alt"><div class="wrap"><div class="head"><h2>${esc(s.props.title)}</h2><p>${esc(s.props.intro)}</p></div><div class="${s.variant === 'grid' ? 'grid' : 'list'}">${items(s.props.items, 'card', s.variant === 'grid')}</div></div></section>`
    case 'differentials':
      return `<section class="block"><div class="wrap"><div class="head"><h2>${esc(s.props.title)}</h2></div><div class="grid three">${items(s.props.items, 'feat')}</div></div></section>`
    case 'reviews': {
      const href = safeHref(s.props.maps_url)
      const rating = Number.isFinite(s.props.rating) ? s.props.rating.toFixed(1).replace('.', ',') : ''
      return `<section class="block alt"><div class="wrap reviews"><div class="score"><span class="num">${esc(rating)}</span><span class="stars" aria-label="${esc(rating)} de 5">${stars(s.props.rating)}</span><span class="muted">${esc(s.props.count)} avaliações no Google</span></div><div><h2>${esc(s.props.title)}</h2><p class="lead">${esc(s.props.text)}</p>${href ? `<a class="btn btn-ghost" href="${esc(href)}" target="_blank" rel="noopener">Ver avaliações no Google</a>` : ''}</div></div></section>`
    }
    case 'location': {
      const map =
        s.variant === 'map' && s.props.address
          ? `<iframe class="map" title="Mapa" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(s.props.address)}&output=embed"></iframe>`
          : ''
      return `<section class="block"><div class="wrap loc"><div><h2>${esc(s.props.title)}</h2><p class="addr">${icon('pin')}<span>${esc(s.props.address)}</span></p><p class="muted">${esc(s.props.hours_note)}</p></div>${map}</div></section>`
    }
    case 'contact': {
      const links: string[] = []
      if (s.props.whatsapp) links.push(`<a class="btn" href="https://wa.me/${esc(s.props.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">${icon('chat')} ${esc(s.props.cta_label)}</a>`)
      if (s.props.phone) links.push(`<a class="btn btn-ghost" href="tel:${esc(s.props.phone.replace(/[^\d+]/g, ''))}">${icon('phone')} ${esc(s.props.phone)}</a>`)
      const ig = safeHref(s.props.instagram)
      const fb = safeHref(s.props.facebook)
      if (ig) links.push(`<a class="btn btn-ghost" href="${esc(ig)}" target="_blank" rel="noopener">Instagram</a>`)
      if (fb) links.push(`<a class="btn btn-ghost" href="${esc(fb)}" target="_blank" rel="noopener">Facebook</a>`)
      return `<section id="contato" class="block cta"><div class="wrap narrow center"><h2>${esc(s.props.title)}</h2><p class="lead">${esc(s.props.text)}</p><div class="actions center">${links.join('')}</div></div></section>`
    }
    case 'footer':
      return `<footer class="foot"><div class="wrap row"><strong>${esc(s.props.name)}</strong><span class="muted">${esc(s.props.text)}</span></div></footer>`
  }
}

function css(doc: SiteDoc): string {
  const p = doc.theme.palette
  const radius = { sharp: '4px', soft: '12px', round: '22px' }[doc.theme.radius] ?? '12px'
  const head = safeFont(doc.theme.fonts.heading, 'Inter')
  const body = safeFont(doc.theme.fonts.body, 'Inter')
  return `
:root{--p:${safeColor(p.primary, '#15803d')};--pt:${safeColor(p.primaryText, '#ffffff')};--a:${safeColor(p.accent, '#86efac')};--bg:${safeColor(p.bg, '#ffffff')};--sf:${safeColor(p.surface, '#f4f6f8')};--tx:${safeColor(p.text, '#14171c')};--mu:${safeColor(p.muted, '#5d6672')};--r:${radius};--fh:'${head}',system-ui,sans-serif;--fb:'${body}',system-ui,sans-serif}
*{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth}section{scroll-margin-top:72px}
body{font-family:var(--fb);background:var(--bg);color:var(--tx);line-height:1.6;-webkit-font-smoothing:antialiased}
h1,h2,h3,.brand{font-family:var(--fh);line-height:1.1;letter-spacing:-.01em}
a{color:inherit;text-decoration:none}
.wrap{width:min(1120px,100% - 40px);margin-inline:auto}.narrow{max-width:760px}.center{text-align:center;justify-content:center}
.row{display:flex;align-items:center;justify-content:space-between;gap:20px}
.top{position:sticky;top:0;z-index:10;background:color-mix(in srgb,var(--bg) 86%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid color-mix(in srgb,var(--tx) 8%,transparent)}
.top .row{height:68px}.brand{font-size:1.25rem;font-weight:700}
.top nav{display:flex;gap:28px;font-size:.92rem;color:var(--mu)}.top nav a:hover{color:var(--tx)}
.btn{display:inline-flex;align-items:center;gap:8px;padding:14px 24px;border-radius:var(--r);background:var(--p);color:var(--pt);font-weight:600;font-size:.95rem;transition:transform .15s,box-shadow .15s;box-shadow:0 10px 30px -12px var(--p)}
.btn:hover{transform:translateY(-1px)}.btn-sm{padding:10px 18px;font-size:.85rem}
.btn-ghost{background:transparent;color:var(--tx);box-shadow:none;border:1px solid color-mix(in srgb,var(--tx) 18%,transparent)}
.ic{width:18px;height:18px;flex:none}.ic-lg{width:28px;height:28px;color:var(--p)}
.hero{position:relative;overflow:hidden;padding:110px 0 100px;background:radial-gradient(1200px 500px at 85% -10%,color-mix(in srgb,var(--p) 28%,transparent),transparent 60%),radial-gradient(700px 400px at -10% 110%,color-mix(in srgb,var(--a) 18%,transparent),transparent 60%)}
.hero-grid{display:grid;gap:48px;align-items:center}.hero-split .hero-grid{grid-template-columns:1.2fr .8fr}
.hero-centered .hero-copy{text-align:center;max-width:820px;margin-inline:auto}.hero-centered .actions{justify-content:center}
.eyebrow{display:inline-block;font-size:.8rem;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--p);margin-bottom:18px}
h1{font-size:clamp(2.4rem,5.6vw,4.4rem);font-weight:800}
.lead{font-size:1.12rem;color:var(--mu);margin-top:18px}
.actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}
.hero-art{position:relative;height:340px}.orb{position:absolute;inset:10% 5%;border-radius:50%;background:conic-gradient(from 120deg,var(--p),var(--a),var(--p));filter:blur(40px);opacity:.55}
.card-float{position:absolute;left:12%;right:12%;top:34%;padding:26px;border-radius:var(--r);background:color-mix(in srgb,var(--sf) 88%,transparent);border:1px solid color-mix(in srgb,var(--tx) 10%,transparent);display:flex;align-items:center;gap:14px;font-family:var(--fh);font-size:1.2rem;backdrop-filter:blur(6px)}
.block{padding:96px 0}.alt{background:var(--sf)}
h2{font-size:clamp(1.8rem,3.4vw,2.6rem);font-weight:700}
.head{margin-bottom:44px;max-width:640px}.head p{color:var(--mu);margin-top:10px}
.grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(230px,1fr))}.three{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.card,.feat{padding:28px;border-radius:var(--r);background:var(--bg);border:1px solid color-mix(in srgb,var(--tx) 8%,transparent)}
.feat{background:transparent}
.card h3,.feat h3{font-size:1.12rem;margin:14px 0 6px}.card p,.feat p{color:var(--mu);font-size:.95rem}
.badge-ic{display:inline-grid;place-items:center;width:38px;height:38px;border-radius:calc(var(--r) * .8);background:color-mix(in srgb,var(--p) 16%,transparent);color:var(--p)}
.list{display:grid;gap:0;border-top:1px solid color-mix(in srgb,var(--tx) 10%,transparent)}
.list .card{display:grid;grid-template-columns:1fr 2fr;gap:20px;align-items:baseline;padding:24px 0;border:0;border-bottom:1px solid color-mix(in srgb,var(--tx) 10%,transparent);border-radius:0;background:transparent}.list .card h3{margin:0}
.reviews{display:grid;grid-template-columns:auto 1fr;gap:56px;align-items:center}
.score{display:flex;flex-direction:column;align-items:center;gap:6px;padding:32px 40px;border-radius:var(--r);background:var(--bg);border:1px solid color-mix(in srgb,var(--tx) 8%,transparent)}
.num{font-family:var(--fh);font-size:3.6rem;font-weight:800;line-height:1}.stars{display:flex;gap:2px;color:#f5b301}.star{fill:currentColor;stroke:none}.star.off{opacity:.25}
.reviews .btn{margin-top:22px}.muted{color:var(--mu);font-size:.9rem}
.loc{display:grid;grid-template-columns:1fr 1.3fr;gap:48px;align-items:center}
.addr{display:flex;gap:10px;margin:18px 0 8px;font-size:1.05rem}.addr .ic{color:var(--p);margin-top:4px}
.map{width:100%;height:340px;border:0;border-radius:var(--r);filter:saturate(.9)}
.cta{background:linear-gradient(135deg,color-mix(in srgb,var(--p) 22%,var(--bg)),var(--bg))}
.foot{padding:34px 0;border-top:1px solid color-mix(in srgb,var(--tx) 8%,transparent)}.foot .row{flex-wrap:wrap}
.wa-float{position:fixed;right:20px;bottom:20px;z-index:20;display:grid;place-items:center;width:58px;height:58px;border-radius:50%;background:#25d366;color:#fff;box-shadow:0 12px 30px -8px rgba(0,0,0,.45)}.wa-float .ic{width:28px;height:28px}
@media (max-width:820px){.top nav{display:none}.hero{padding:72px 0}.hero-split .hero-grid,.reviews,.loc{grid-template-columns:1fr}.hero-art{display:none}.block{padding:68px 0}.list .card{grid-template-columns:1fr;gap:4px}.reviews{gap:28px}.score{align-self:start}}
`
}

export function renderSite(doc: SiteDoc): string {
  const head = safeFont(doc.theme.fonts.heading, 'Inter')
  const body = safeFont(doc.theme.fonts.body, 'Inter')
  const families = [...new Set([head, body])].map((f) => `family=${encodeURIComponent(f).replaceAll('%20', '+')}:wght@400;600;700;800`).join('&')
  const contact = doc.sections.find((s) => s.type === 'contact')
  const wa = contact?.type === 'contact' && contact.visible && contact.props.whatsapp ? contact.props.whatsapp.replace(/\D/g, '') : null
  const content = doc.sections.filter((s) => s.visible).map((s) => section(s, doc)).join('\n')

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(doc.seo.title)}</title>
<meta name="description" content="${esc(doc.seo.description)}">
<meta property="og:title" content="${esc(doc.seo.title)}">
<meta property="og:description" content="${esc(doc.seo.description)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families}&display=swap">
<style>${css(doc)}</style>
</head>
<body>
${content}
${wa ? `<a class="wa-float" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp">${icon('chat')}</a>` : ''}
</body>
</html>`
}
