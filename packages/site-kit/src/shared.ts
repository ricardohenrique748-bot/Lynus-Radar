import { detectMotif, isMotif, MOTIF_CSS, type Motif } from './motifs'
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
export const safeFont = (f: string, fallback: string) => (FONT_CHOICES.includes(f) ? f : fallback)

export const ICONS = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  chat: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.2A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
}
export const icon = (name: keyof typeof ICONS, cls = 'ic') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`

/** Estrelas proporcionais à nota (arredondada): 4,6 → 5; 4,2 → 4. */
export function stars(rating: number): string {
  const full = Math.max(0, Math.min(5, Math.round(Number.isFinite(rating) ? rating : 0)))
  return Array.from({ length: 5 }, (_, i) => icon('star', i < full ? 'ic star' : 'ic star off')).join('')
}

export function siteName(doc: SiteDoc): string {
  const h = doc.sections.find((s) => s.type === 'header')
  return h?.type === 'header' ? h.props.name : doc.seo.title
}

export function contactLink(doc: SiteDoc): { href: string; label: string } | null {
  const c = doc.sections.find((s) => s.type === 'contact')
  if (!c || c.type !== 'contact') return null
  if (c.props.whatsapp) return { href: `https://wa.me/${c.props.whatsapp.replace(/\D/g, '')}`, label: c.props.cta_label }
  if (c.props.phone) return { href: `tel:${c.props.phone.replace(/[^\d+]/g, '')}`, label: c.props.cta_label }
  return null
}

export const filled = (list: Item[]) => list.filter((i) => i.title.trim() || i.text.trim())
export const nn = (i: number) => String(i + 1).padStart(2, '0')

/**
 * Título com destaque em degradê (o que vem depois de ":" ou as últimas palavras).
 * Cada palavra vira um <span class="w"> para a animação palavra a palavra do Motion.
 */
export function headline(text: string): string {
  const t = text.trim()
  const words = t.split(/\s+/).filter(Boolean)
  const colon = t.indexOf(': ')
  let firstGrad: number
  if (colon > 0) firstGrad = t.slice(0, colon + 1).split(/\s+/).filter(Boolean).length
  else if (words.length < 4) firstGrad = 0
  else firstGrad = words.length - (words.length >= 7 ? 3 : 2)
  return words.map((w, i) => `<span class="w${i >= firstGrad ? ' grad' : ''}">${esc(w)}</span>`).join(' ')
}

/** Versão fixa do Motion (motion.dev) usada nas animações dos sites. */
export const MOTION_URL = 'https://cdn.jsdelivr.net/npm/motion@14.14.0/+esm'
/** tamanho do título conforme o comprimento (nome longo não vira 4 linhas gigantes) */
export const sizeClass = (t: string) => (t.length <= 34 ? 'h-s' : t.length <= 60 ? 'h-m' : 'h-l')

/** selos reais do topo: nota do Google e WhatsApp, só quando existem */
export function proof(doc: SiteDoc): { rating: string | null; count: number; wa: boolean } {
  const r = doc.sections.find((s) => s.type === 'reviews')
  const c = doc.sections.find((s) => s.type === 'contact')
  const ok = r?.type === 'reviews' && r.visible && Number.isFinite(r.props.rating) && r.props.count > 0
  return {
    rating: ok ? r.props.rating.toFixed(1).replace('.', ',') : null,
    count: ok ? r.props.count : 0,
    wa: c?.type === 'contact' && c.visible && !!c.props.whatsapp,
  }
}

/** Tema das ilustrações: o salvo no site ou, em sites antigos, deduzido pelo nome e modelo. */
export function motifOf(doc: SiteDoc): Motif {
  return isMotif(doc.theme.motif) ? doc.theme.motif : detectMotif(siteName(doc), null, doc.theme.preset)
}

/* ------------------------------------------------------------------ animações (Motion) */
/**
 * Scripts fixos: não contêm dados da empresa. A classe .m esconde o que será
 * animado; se o Motion não carregar em 2,5 s, a classe sai e o site aparece
 * normalmente (com as animações de CSS). Respeita "reduzir movimento".
 */
export const BOOT = `<script>(function(){var d=document.documentElement;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('m');setTimeout(function(){if(!window.__motion)d.classList.remove('m')},2500)})()</script>`

export const MOTION_SCRIPT = `<script type="module">
import { animate, inView, scroll, stagger } from "${MOTION_URL}";
const d = document.documentElement;
if (d.classList.contains("m")) {
  window.__motion = true;
  const ease = [0.22, 1, 0.36, 1];
  const clear = (els) => () => els.forEach((el) => { el.style.transform = ""; });
  animate("h1 .w", { opacity: [0, 1], y: ["0.5em", 0], filter: ["blur(10px)", "blur(0px)"] }, { delay: stagger(0.07, { startDelay: 0.1 }), duration: 0.9, ease });
  animate(".hero-copy > *:not(h1)", { opacity: [0, 1], y: [24, 0] }, { delay: stagger(0.12, { startDelay: 0.45 }), duration: 0.8, ease });
  const glass = [...document.querySelectorAll(".glass")];
  if (glass.length) animate(glass, { opacity: [0, 1], y: [40, 0], scale: [0.86, 1] }, { delay: stagger(0.15, { startDelay: 0.6 }), type: "spring", bounce: 0.35, duration: 1.1 })
    .then(() => glass.forEach((el, i) => animate(el, { y: [0, -14, 0] }, { duration: 6 + i, repeat: Infinity, ease: "easeInOut" })));
  inView(".rv", (el) => { animate(el, { opacity: [0, 1], y: [48, 0] }, { duration: 0.9, ease }).then(clear([el])); }, { margin: "0px 0px -12% 0px" });
  inView(".stg", (el) => {
    const kids = [...el.children];
    animate(kids, { opacity: [0, 1], y: [48, 0], scale: [0.96, 1] }, { delay: stagger(0.09), duration: 0.8, ease }).then(clear(kids));
  }, { margin: "0px 0px -10% 0px" });
  inView("[data-count]", (el) => {
    const to = parseFloat(el.dataset.count);
    if (!isNaN(to)) animate(0, to, { duration: 1.6, ease: "easeOut", onUpdate: (v) => { el.textContent = v.toFixed(1).replace(".", ","); } });
  });
  const hero = document.querySelector(".hero");
  if (hero) scroll(animate(".hero .hero-grid", { y: [0, 140], opacity: [1, 0.15] }, { ease: "linear" }), { target: hero, offset: ["start start", "end start"] });
  // ilustrações do ramo: surgem com mola, flutuam, reagem à rolagem e ao mouse
  const mos = [...document.querySelectorAll(".mo")];
  if (mos.length) {
    animate(mos, { opacity: [0, 0.42], scale: [0, 1] }, { delay: stagger(0.08, { startDelay: 0.3 }), type: "spring", bounce: 0.5, duration: 1.2 })
      .then(() => mos.forEach((el, i) => animate(el, { y: [0, -18 - (i % 3) * 8, 0], rotate: [0, i % 2 ? 16 : -16, 0] }, { duration: 7 + (i % 4) * 1.5, repeat: Infinity, ease: "easeInOut" })));
    document.querySelectorAll(".motifs").forEach((layer) => {
      const sec = layer.parentElement;
      scroll(animate(layer, { y: [-40, 80] }, { ease: "linear" }), { target: sec, offset: ["start end", "end start"] });
    });
    const heroLayer = document.querySelector(".hero .motifs");
    if (heroLayer && matchMedia("(pointer: fine)").matches) {
      addEventListener("pointermove", (e) => {
        const x = (e.clientX / innerWidth - 0.5) * 30, y = (e.clientY / innerHeight - 0.5) * 30;
        animate(heroLayer, { x, rotate: x / 15 }, { type: "spring", stiffness: 60, damping: 18 });
      });
    }
  }
  const bar = document.querySelector(".progress");
  if (bar) scroll(animate(bar, { scaleX: [0, 1] }, { ease: "linear" }));
}
</script>`


/* ------------------------------------------------------------------ base comum aos layouts novos */

/** Seção visível de um tipo (ou undefined). */
export function find<T extends Section['type']>(doc: SiteDoc, type: T): Extract<Section, { type: T }> | undefined {
  return doc.sections.find((x) => x.type === type && x.visible) as Extract<Section, { type: T }> | undefined
}

export const fmtRating = (r: number) => (Number.isFinite(r) ? r.toFixed(1).replace('.', ',') : '')

/** Número da nota que conta até o valor real (o texto inicial já é o valor). */
export const countUp = (r: number, cls = '') =>
  `<span class="${cls}" data-count="${esc(Number.isFinite(r) ? r.toFixed(1) : '')}">${esc(fmtRating(r))}</span>`

/** Ícones dos serviços por modelo de nicho. */
const NICHE_ICONS: Record<string, Array<keyof typeof ICONS>> = {
  barbearias: ['sparkle', 'star', 'bolt', 'check'],
  clinicas: ['check', 'star', 'sparkle', 'bolt'],
}
export const serviceIcon = (doc: SiteDoc, i: number) => {
  const list = NICHE_ICONS[doc.theme.preset] ?? ['sparkle', 'check', 'star', 'bolt']
  return list[i % list.length]!
}

/** Botão principal (WhatsApp ou telefone). */
export function ctaButton(doc: SiteDoc, label: string, cls: string, withArrow = true): string {
  const cta = contactLink(doc)
  return cta ? `<a class="${cls}" href="${esc(cta.href)}" target="_blank" rel="noopener">${esc(label)}${withArrow ? ' ' + icon('arrow') : ''}</a>` : ''
}

/** Links de contato (WhatsApp, telefone, Instagram, Facebook) com classes do layout. */
export function contactLinks(c: Extract<Section, { type: 'contact' }>, cls: { main: string; alt: string }): string {
  const out: string[] = []
  if (c.props.whatsapp) out.push(`<a class="${cls.main}" href="https://wa.me/${esc(c.props.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">${icon('chat')} ${esc(c.props.cta_label)}</a>`)
  if (c.props.phone) out.push(`<a class="${cls.alt}" href="tel:${esc(c.props.phone.replace(/[^\d+]/g, ''))}">${icon('phone')} ${esc(c.props.phone)}</a>`)
  const ig = safeHref(c.props.instagram)
  const fb = safeHref(c.props.facebook)
  if (ig) out.push(`<a class="${cls.alt}" href="${esc(ig)}" target="_blank" rel="noopener">Instagram</a>`)
  if (fb) out.push(`<a class="${cls.alt}" href="${esc(fb)}" target="_blank" rel="noopener">Facebook</a>`)
  return out.join('')
}

export const mapEmbed = (address: string, cls = 'map') =>
  `<iframe class="${cls}" title="Mapa" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed"></iframe>`
export const routeUrl = (address: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`

/** Variáveis de cor/fonte comuns (--p, --a, --pt...) a partir do tema. */
export function themeVars(doc: SiteDoc): string {
  const p = doc.theme.palette
  return `--p:${safeColor(p.primary, '#15803d')};--pt:${safeColor(p.primaryText, '#ffffff')};--a:${safeColor(p.accent, '#86efac')};--fh:'${safeFont(doc.theme.fonts.heading, 'Inter')}',system-ui,sans-serif;--fb:'${safeFont(doc.theme.fonts.body, 'Inter')}',system-ui,sans-serif`
}

/** CSS que todo layout precisa: ganchos do Motion, ilustrações, acessibilidade. */
export const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth}section{scroll-margin-top:84px}
body{-webkit-font-smoothing:antialiased;overflow-x:hidden}a{color:inherit;text-decoration:none}img,iframe{display:block}
.ic{width:18px;height:18px;flex:none}
h1 .w{display:inline-block}
.stars{display:inline-flex;gap:2px;color:#f5b301}.star{fill:currentColor;stroke:none}.star.off{opacity:.25}
.progress{position:fixed;inset:0 0 auto;height:3px;z-index:60;background:var(--p);transform-origin:0 50%;transform:scaleX(0)}
.wa-float{position:fixed;right:22px;bottom:22px;z-index:50;display:grid;place-items:center;width:60px;height:60px;border-radius:50%;background:#25d366;color:#fff;box-shadow:0 14px 34px -8px rgba(37,211,102,.7)}.wa-float .ic{width:28px;height:28px}
.wa-float::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid #25d366;animation:wa-ping 2.2s cubic-bezier(0,0,.2,1) infinite}
@keyframes wa-ping{75%,100%{transform:scale(1.6);opacity:0}}
.m .hero-copy>*,.m .rv,.m .glass{animation:none}
.m h1 .w,.m .hero-copy>*:not(h1),.m .glass,.m .rv,.m .stg>*{opacity:0}
${MOTIF_CSS}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}html{scroll-behavior:auto}}
`

/** Documento HTML completo: meta, fontes, CSS, Motion, botão flutuante de WhatsApp. */
export function pageShell(doc: SiteDoc, css: string, body: string, weights = '400;500;600;700;800'): string {
  const head = safeFont(doc.theme.fonts.heading, 'Inter')
  const bodyFont = safeFont(doc.theme.fonts.body, 'Inter')
  const families = [...new Set([head, bodyFont])].map((f) => `family=${encodeURIComponent(f).replaceAll('%20', '+')}:wght@${weights}`).join('&')
  const contact = doc.sections.find((x) => x.type === 'contact')
  const wa = contact?.type === 'contact' && contact.visible && contact.props.whatsapp ? contact.props.whatsapp.replace(/\D/g, '') : null
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="${esc(safeColor(doc.theme.palette.primary, '#15803d'))}">
<title>${esc(doc.seo.title)}</title>
<meta name="description" content="${esc(doc.seo.description)}">
<meta property="og:title" content="${esc(doc.seo.title)}">
<meta property="og:description" content="${esc(doc.seo.description)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families}&display=swap">
<link rel="modulepreload" href="${MOTION_URL}">
<style>${BASE_CSS}${css}</style>
${BOOT}
</head>
<body>
<div class="progress" aria-hidden="true"></div>
${body}
${wa ? `<a class="wa-float" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp">${icon('chat')}</a>` : ''}
${MOTION_SCRIPT}
</body>
</html>`
}

export type { Item }

/** Seções visíveis do documento, já separadas para os layouts. */
export function parts(doc: SiteDoc) {
  return {
    header: find(doc, 'header'),
    hero: find(doc, 'hero'),
    about: find(doc, 'about'),
    services: find(doc, 'services'),
    diffs: find(doc, 'differentials'),
    reviews: find(doc, 'reviews'),
    loc: find(doc, 'location'),
    contact: find(doc, 'contact'),
    footer: find(doc, 'footer'),
    name: siteName(doc),
    motif: motifOf(doc),
  }
}
