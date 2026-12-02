import type { SiteDna } from './dna'
import {
  contactLinks, ctaButton, esc, filled, fmtRating, h1Class, headline, icon, mapEmbed, monogram, navLinks, nn, pageShell, parts, photoImg, routeUrl, safeHref, sceneAttrs, stars, themeVars,
} from './shared'
import type { SiteDoc } from './types'

type P = ReturnType<typeof parts>

/** Pares de fontes do compositor (todas com pesos 400–700 no Google Fonts). */
export const DNA_FONTS: Record<SiteDna['font'], { heading: string; body: string }> = {
  jakarta: { heading: 'Plus Jakarta Sans', body: 'Inter' },
  fraunces: { heading: 'Fraunces', body: 'Manrope' },
  archivo: { heading: 'Archivo', body: 'Inter' },
  sora: { heading: 'Sora', body: 'Inter' },
  manrope: { heading: 'Manrope', body: 'Inter' },
  serif: { heading: 'Source Serif 4', body: 'Inter' },
  unbounded: { heading: 'Unbounded', body: 'DM Sans' },
  outfit: { heading: 'Outfit', body: 'DM Sans' },
  bricolage: { heading: 'Bricolage Grotesque', body: 'Inter' },
  montserrat: { heading: 'Montserrat', body: 'Inter' },
}

const SVC_ICONS = ['check', 'star', 'clock', 'pin', 'chat', 'phone'] as const

const img = (src: string, alt: string, extra = '') => `<div class="cx-img ${extra}">${photoImg(src, alt)}</div>`

/** Site composto peça por peça a partir do DNA (cada cliente com uma combinação própria). */
export function renderComposed(doc: SiteDoc, dna: SiteDna): string {
  const P = parts(doc)
  const svcs = P.services ? filled(P.services.props.items) : []
  const diffs = P.diffs ? filled(P.diffs.props.items) : []
  const out: string[] = []

  out.push(header(doc, P, dna))
  if (P.hero) out.push(hero(doc, P, dna))
  if (P.services) out.push(services(P, dna, svcs))
  if (P.about || P.diffs) out.push(about(P, dna, diffs))
  if (P.reviews) out.push(reviews(P, dna))
  if (P.loc) out.push(location(P, dna))
  if (P.contact) out.push(cta(doc, P, dna))
  if (P.footer) out.push(footer(P, dna))

  const cls = ['cx', `s-${dna.surface}`, `r-${dna.radius}`, `b-${dna.button}`, `d-${dna.density}`, `t-${dna.titles}`, `a-${dna.align}`, `c-${dna.cards}`, `i-${dna.image}`, `l-${dna.label}`].join(' ')
  return pageShell(doc, css(doc), `<div class="${cls}" data-motion="${esc(dna.motion)}">${out.join('\n')}</div>`)
}

/* ------------------------------------------------------------------ cabeçalho */
function header(doc: SiteDoc, P: P, dna: SiteDna): string {
  if (!P.header) return ''
  const name = esc(P.header.props.name)
  const cta = ctaButton(doc, P.header.props.cta_label, 'cx-btn pri sm', false)
  const logo = `<a class="cx-logo" href="#inicio"><span class="cx-mark">${esc(monogram(P.header.props.name))}</span><span>${name}</span></a>`
  switch (dna.header) {
    case 'centro':
      return `<header class="cx-head h-centro"><div class="cx-wrap"><a class="cx-logo big" href="#inicio">${name}</a><div class="cx-head-row"><nav aria-label="Navegação principal">${navLinks(P)}</nav>${cta}</div></div></header>`
    case 'flutuante':
      return `<header class="cx-head h-flutuante"><div class="cx-wrap cx-head-in">${logo}<nav aria-label="Navegação principal">${navLinks(P)}</nav>${cta}</div></header>`
    case 'minimo':
      return `<header class="cx-head h-minimo"><div class="cx-wrap cx-head-in">${logo}${cta}</div></header>`
    case 'faixa': {
      const phone = P.contact?.props.phone
      return `<div class="cx-strip"><div class="cx-wrap cx-strip-in"><span>${icon('pin')} ${esc(P.city || P.name)}</span>${phone ? `<span>${icon('phone')} ${esc(phone)}</span>` : ''}</div></div>
      <header class="cx-head h-linha"><div class="cx-wrap cx-head-in">${logo}<nav aria-label="Navegação principal">${navLinks(P)}</nav>${cta}</div></header>`
    }
    default:
      return `<header class="cx-head h-linha"><div class="cx-wrap cx-head-in">${logo}<nav aria-label="Navegação principal">${navLinks(P)}</nav>${cta}</div></header>`
  }
}

/* ------------------------------------------------------------------ topo */
function hero(doc: SiteDoc, P: P, dna: SiteDna): string {
  const h = P.hero!
  const kick = `<span class="cx-kick m-in">${esc(h.props.eyebrow)}</span>`
  const h1 = `<h1${h1Class(h.props.headline)}>${headline(h.props.headline)}</h1>`
  const lead = `<p class="cx-lead m-in">${esc(h.props.subheadline)}</p>`
  const actions = `<div class="cx-actions m-in">${ctaButton(doc, h.props.cta_label, 'cx-btn pri lg')}${P.services ? `<a class="cx-btn sec lg" href="#servicos">${esc(P.services.props.title)}</a>` : ''}</div>`
  const trust = P.reviews
    ? `<p class="cx-trust m-in"><span class="stars">${stars(P.reviews.props.rating)}</span><b>${esc(fmtRating(P.reviews.props.rating))}</b> · ${esc(P.reviews.props.count)} avaliações no Google</p>`
    : ''
  const copy = `${kick}${h1}${lead}${actions}${trust}`
  const fx = `<canvas class="fx" aria-hidden="true"></canvas>`
  const attrs = `${sceneAttrs('composto', P)} data-decor="${esc(dna.decor)}"`
  const badge = P.reviews
    ? `<div class="cx-badge m-in"><b>${esc(fmtRating(P.reviews.props.rating))}</b><span>★ Google</span></div>`
    : `<div class="cx-badge m-in"><b>${icon('chat')}</b><span>WhatsApp</span></div>`
  const dark = dna.surface === 'contraste' || dna.hero === 'foto-cheia' ? ' dk' : ''

  switch (dna.hero) {
    case 'foto-cheia':
      return `<section id="inicio" class="cx-hero hv-foto${dark}" ${attrs}><div class="cx-hero-bg">${photoImg(P.media.hero, P.media.alt)}</div>${fx}<div class="cx-wrap cx-hero-in"><div class="cx-copy">${copy}</div></div></section>`
    case 'central':
      return `<section id="inicio" class="cx-hero hv-central${dark}" ${attrs}>${fx}<div class="cx-wrap cx-hero-in"><div class="cx-copy">${copy}</div>${img(P.media.hero, P.media.alt, 'wide m-in')}</div></section>`
    case 'cartao':
      return `<section id="inicio" class="cx-hero hv-cartao${dark}" ${attrs}>${fx}<div class="cx-wrap cx-hero-in">${img(P.media.hero, P.media.alt, 'cover')}<div class="cx-copy cx-float m-in">${copy}</div></div></section>`
    case 'cartaz':
      return `<section id="inicio" class="cx-hero hv-cartaz${dark}" ${attrs}>${fx}<div class="cx-wrap cx-hero-in"><div class="cx-copy">${kick}${h1}<div class="cx-row">${lead}${actions}</div>${trust}</div><div class="cx-side">${img(P.media.hero, P.media.alt, 'round m-in')}${badge}</div></div></section>`
    case 'painel':
      return `<section id="inicio" class="cx-hero hv-painel${dark}" ${attrs}><div class="cx-panel">${fx}<div class="cx-copy">${copy}</div></div>${img(P.media.hero, P.media.alt, 'fill')}</section>`
    case 'moldura':
      return `<section id="inicio" class="cx-hero hv-moldura${dark}" ${attrs}>${fx}<div class="cx-wrap cx-hero-in"><div class="cx-copy">${copy}</div><div class="cx-frame m-in">${img(P.media.hero, P.media.alt, 'arch')}${img(P.media.secondary, P.media.alt, 'mini')}</div></div></section>`
    case 'colagem':
      return `<section id="inicio" class="cx-hero hv-colagem${dark}" ${attrs}>${fx}<div class="cx-wrap cx-hero-in"><div class="cx-copy">${copy}</div><div class="cx-collage m-in">${img(P.media.hero, P.media.alt, 'a')}${img(P.media.secondary, P.media.alt, 'b')}${badge}</div></div></section>`
    default:
      return `<section id="inicio" class="cx-hero hv-dividido${dark}" ${attrs}>${fx}<div class="cx-wrap cx-hero-in"><div class="cx-copy">${copy}</div>${img(P.media.hero, P.media.alt, 'tall m-in')}</div></section>`
  }
}

/* ------------------------------------------------------------------ serviços */
function sectionHead(label: string, title: string, intro?: string): string {
  return `<div class="cx-head-sec rv"><span class="cx-lbl">${esc(label)}</span><h2>${esc(title)}</h2>${intro ? `<p>${esc(intro)}</p>` : ''}</div>`
}

function services(P: P, dna: SiteDna, svcs: Array<{ title: string; text: string }>): string {
  const s = P.services!
  const head = sectionHead(s.props.title, s.props.intro)
  let body: string
  switch (dna.services) {
    case 'linhas':
      body = `<div class="sv-linhas stg">${svcs.map((i, k) => `<div class="sv-row"><span class="cx-n">${nn(k)}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div>`).join('')}</div>`
      break
    case 'numeros':
      body = `<div class="sv-numeros stg">${svcs.map((i, k) => `<div class="sv-num"><span class="sv-big">${nn(k)}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div>`).join('')}</div>`
      break
    case 'icones':
      body = `<div class="sv-icones stg">${svcs.map((i, k) => `<div class="cx-card sv-ic"><span class="sv-ico">${icon(SVC_ICONS[k % SVC_ICONS.length]!)}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div>`).join('')}</div>`
      break
    case 'zigue':
      body = `<div class="sv-zigue">${svcs.map((i, k) => `<div class="sv-z rv${k % 2 ? ' rev' : ''}"><div class="sv-zn">${nn(k)}</div><div class="sv-zt"><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div></div>`).join('')}</div>`
      break
    case 'bento':
      body = `<div class="sv-bento stg">${svcs.map((i, k) => `<div class="cx-card sv-b${k === 0 ? ' hero-b' : ''}"><span class="cx-n">${nn(k)}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div>`).join('')}</div>`
      break
    case 'trilha':
      body = `<ol class="sv-trilha stg">${svcs.map((i, k) => `<li><span class="sv-dot">${k + 1}</span><div><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div></li>`).join('')}</ol>`
      break
    case 'colunas':
      return `<section id="servicos" class="cx-sec"><div class="cx-wrap sv-colunas"><div class="sv-intro">${head}</div><div class="sv-cols stg">${svcs.map((i) => `<div class="sv-col"><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div>`).join('')}</div></div></section>`
    default:
      body = `<div class="sv-cartoes stg">${svcs.map((i, k) => `<div class="cx-card"><span class="cx-n">${nn(k)}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div>`).join('')}</div>`
  }
  return `<section id="servicos" class="cx-sec"><div class="cx-wrap">${head}${body}</div></section>`
}

/* ------------------------------------------------------------------ sobre */
function about(P: P, dna: SiteDna, diffs: Array<{ title: string; text: string }>): string {
  const id = P.about ? ' id="sobre"' : ''
  const title = esc(P.about?.props.title ?? 'Sobre')
  const text = P.about ? `<p class="cx-text">${esc(P.about.props.text)}</p>` : ''
  const checks = diffs.length
    ? `<ul class="ab-checks">${diffs.map((d) => `<li><span class="ab-ck">${icon('check')}</span><div><strong>${esc(d.title)}</strong><p>${esc(d.text)}</p></div></li>`).join('')}</ul>`
    : ''
  switch (dna.about) {
    case 'citacao':
      return `<section${id} class="cx-sec alt"><div class="cx-wrap ab-citacao rv"><span class="cx-lbl">${title}</span>${P.about ? `<blockquote>“${esc(P.about.props.text)}”</blockquote>` : `<h2>${esc(P.name)}</h2>`}${diffs.length ? `<div class="ab-pills">${diffs.map((d) => `<span>${icon('check')} ${esc(d.title)}</span>`).join('')}</div>` : ''}</div></section>`
    case 'numeros':
      return `<section${id} class="cx-sec alt"><div class="cx-wrap"><div class="ab-top rv"><span class="cx-lbl">${title}</span><h2>${esc(P.name)}</h2>${text}</div>${diffs.length ? `<div class="ab-nums stg">${diffs.map((d, k) => `<div class="cx-card"><span class="sv-big">${nn(k)}</span><strong>${esc(d.title)}</strong><p>${esc(d.text)}</p></div>`).join('')}</div>` : ''}</div></section>`
    case 'caixa':
      return `<section${id} class="cx-sec"><div class="cx-wrap"><div class="ab-caixa rv"><div><span class="cx-lbl">${title}</span><h2>${esc(P.name)}</h2>${text}</div>${checks}</div></div></section>`
    case 'lista':
      return `<section${id} class="cx-sec alt"><div class="cx-wrap ab-lista"><div class="rv"><span class="cx-lbl">${title}</span><h2>${esc(P.name)}</h2>${text}</div><div class="cx-card rv">${checks || `<p class="cx-text">${esc(P.name)}</p>`}</div></div></section>`
    default:
      return `<section${id} class="cx-sec alt"><div class="cx-wrap ab-foto">${img(P.media.secondary, P.media.alt, 'tall rv')}<div class="rv"><span class="cx-lbl">${title}</span><h2>${esc(P.name)}</h2>${text}${checks}</div></div></section>`
  }
}

/* ------------------------------------------------------------------ avaliações */
function reviews(P: P, dna: SiteDna): string {
  const r = P.reviews!
  const href = safeHref(r.props.maps_url)
  const link = href ? `<a class="cx-btn sec" href="${esc(href)}" target="_blank" rel="noopener">Ver no Google ${icon('external')}</a>` : ''
  const n = esc(fmtRating(r.props.rating))
  switch (dna.reviews) {
    case 'numero':
      return `<section id="avaliacoes" class="cx-sec tight"><div class="cx-wrap rv-numero rv"><span class="rv-giant">${n}</span><span class="stars">${stars(r.props.rating)}</span><p>${esc(r.props.count)} avaliações · ${esc(r.props.text)}</p>${link}</div></section>`
    case 'cartao':
      return `<section id="avaliacoes" class="cx-sec tight"><div class="cx-wrap"><div class="cx-card rv-cartao rv"><div class="rv-score">${n}</div><div><span class="stars">${stars(r.props.rating)}</span><h3>${esc(r.props.title)}</h3><p>${esc(r.props.count)} avaliações · ${esc(r.props.text)}</p></div>${link}</div></div></section>`
    default:
      return `<section id="avaliacoes" class="cx-band rv"><div class="cx-wrap rv-faixa"><b>${n}</b><span class="stars">${stars(r.props.rating)}</span><span>${esc(r.props.count)} avaliações no Google</span>${link}</div></section>`
  }
}

/* ------------------------------------------------------------------ localização */
function location(P: P, dna: SiteDna): string {
  const l = P.loc!
  const hasMap = l.variant === 'map' && Boolean(l.props.address)
  const info = `<span class="cx-lbl">Localização</span><h2>${esc(l.props.title)}</h2><p class="lc-addr">${icon('pin')}<span>${esc(l.props.address)}</span></p><p class="cx-mu">${esc(l.props.hours_note)}</p><a class="cx-btn sec" href="${esc(routeUrl(l.props.address))}" target="_blank" rel="noopener">Abrir rota ${icon('external')}</a>`
  if (!hasMap || dna.location === 'cartao') {
    return `<section id="localizacao" class="cx-sec alt"><div class="cx-wrap"><div class="cx-card lc-cartao rv">${info}</div></div></section>`
  }
  if (dna.location === 'mapa-cheio') {
    return `<section id="localizacao" class="lc-cheio">${mapEmbed(l.props.address, 'lc-map')}<div class="cx-wrap"><div class="cx-card lc-float rv">${info}</div></div></section>`
  }
  return `<section id="localizacao" class="cx-sec alt"><div class="cx-wrap lc-lado"><div class="rv">${info}</div><div class="lc-mapbox rv">${mapEmbed(l.props.address, 'lc-map')}</div></div></section>`
}

/* ------------------------------------------------------------------ chamada final */
function cta(_doc: SiteDoc, P: P, dna: SiteDna): string {
  const c = P.contact!
  const links = contactLinks(c, { main: 'cx-btn inv lg', alt: 'cx-btn ghost lg' })
  const t = `<h2>${esc(c.props.title)}</h2><p>${esc(c.props.text)}</p>`
  switch (dna.cta) {
    case 'cartao':
      return `<section id="contato" class="cx-sec"><div class="cx-wrap"><div class="ct-cartao rv">${t}<div class="cx-actions">${links}</div></div></div></section>`
    case 'dividido':
      return `<section id="contato" class="cx-sec ct-dividido"><div class="cx-wrap ct-div-in rv"><div>${t}</div><div class="cx-actions">${contactLinks(c, { main: 'cx-btn pri lg', alt: 'cx-btn sec lg' })}</div></div></section>`
    case 'cartaz':
      return `<section id="contato" class="cx-sec ct-cartaz"><div class="cx-wrap rv"><h2 class="ct-huge">${esc(c.props.title)}</h2><p>${esc(c.props.text)}</p><div class="cx-actions">${contactLinks(c, { main: 'cx-btn pri lg', alt: 'cx-btn sec lg' })}</div></div></section>`
    case 'foto':
      return `<section id="contato" class="ct-foto dk"><div class="cx-hero-bg">${photoImg(P.media.secondary, P.media.alt, false)}</div><div class="cx-wrap rv">${t}<div class="cx-actions">${links}</div></div></section>`
    default:
      return `<section id="contato" class="ct-faixa"><div class="cx-wrap ct-faixa-in rv"><div>${t}</div><div class="cx-actions">${links}</div></div></section>`
  }
}

/* ------------------------------------------------------------------ rodapé */
function footer(P: P, dna: SiteDna): string {
  const f = P.footer!
  if (dna.footer === 'nome-grande') {
    return `<footer class="cx-foot ft-grande"><div class="cx-wrap"><p class="ft-name">${esc(f.props.name)}</p><span>${esc(f.props.text)}</span></div></footer>`
  }
  if (dna.footer === 'colunas') {
    const phone = P.contact?.props.phone
    return `<footer class="cx-foot ft-colunas"><div class="cx-wrap ft-cols"><div><strong>${esc(f.props.name)}</strong><p>${esc(f.props.text)}</p></div><nav aria-label="Rodapé">${navLinks(P)}</nav><div>${phone ? `<p>${icon('phone')} ${esc(phone)}</p>` : ''}${P.city ? `<p>${icon('pin')} ${esc(P.city)}</p>` : ''}</div></div></footer>`
  }
  return `<footer class="cx-foot"><div class="cx-wrap ft-simples"><strong>${esc(f.props.name)}</strong><span>${esc(f.props.text)}</span></div></footer>`
}

/* ------------------------------------------------------------------ estilos */
function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)}}
.cx{--bg:#fff;--bg2:#f4f5f7;--card:#fff;--ink:#15181d;--mu:#5c6470;--line:rgba(20,24,30,.1);--hl:var(--p);--hl-bg:rgba(var(--ac2),.25);--r:12px;--rb:10px;--sp:88px;background:var(--bg);color:var(--ink);font-family:var(--fb);line-height:1.6;min-height:100vh}
.cx.s-papel{--bg:#f6f1e8;--bg2:#ede5d6;--card:#fbf8f2;--ink:#1f1b15;--mu:#6b6357;--line:rgba(31,27,21,.12)}
.cx.s-tinta{--bg:color-mix(in srgb,var(--p) 5%,#fff);--bg2:color-mix(in srgb,var(--p) 11%,#fff);--card:#fff;--line:color-mix(in srgb,var(--p) 16%,transparent)}
.cx.s-escuro,.cx .dk{--bg:#0d0f13;--bg2:#151820;--card:#181c24;--ink:#eef0f3;--mu:#9aa2ae;--line:rgba(255,255,255,.1);--hl:color-mix(in srgb,var(--a) 72%,#fff);--hl-bg:rgba(var(--ac2),.4)}
.cx .dk{background:var(--bg);color:var(--ink)}
.cx.r-reto{--r:0px;--rb:0px}.cx.r-suave{--r:10px;--rb:8px}.cx.r-redondo{--r:20px;--rb:14px}.cx.r-capsula{--r:26px;--rb:999px}
.cx.d-compacto{--sp:60px}.cx.d-arejado{--sp:124px}
.cx h1,.cx h2,.cx h3,.cx-logo,.sv-big,.rv-giant,.rv-score,.ft-name,.cx-badge b{font-family:var(--fh);letter-spacing:-.025em}
.cx.t-maiusculo h1,.cx.t-maiusculo h2{text-transform:uppercase;letter-spacing:-.01em}
.cx h1 em{font-style:normal;color:var(--hl)}
.cx.t-destaque h1 em,.cx.t-destaque h2 em{font-family:"Source Serif 4",Georgia,serif;font-style:italic;font-weight:500}
.cx-wrap{width:min(1180px,100% - 40px);margin-inline:auto;position:relative;z-index:2}
/* botões */
.cx-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:46px;padding:0 22px;border-radius:var(--rb);font-weight:600;font-size:.92rem;white-space:nowrap;border:1.5px solid transparent;transition:transform .2s,box-shadow .2s,background .2s,color .2s}
.cx-btn:hover{transform:translateY(-2px)}.cx-btn.sm{height:38px;padding:0 16px;font-size:.85rem}.cx-btn.lg{height:52px;padding:0 26px;font-size:.96rem}
.cx-btn.pri{background:var(--p);color:var(--pt)}.cx-btn.sec{border-color:var(--line);color:var(--ink);background:transparent}.cx-btn.sec:hover{border-color:var(--ink)}
.cx-btn.inv{background:#fff;color:#111}.cx-btn.ghost{color:#fff;border-color:rgba(255,255,255,.4)}
.cx.b-contorno .cx-btn.pri{background:transparent;color:var(--hl);border:2px solid currentColor}.cx.b-contorno .cx-btn.pri:hover{background:var(--p);color:var(--pt);border-color:var(--p)}
.cx.b-capsula .cx-btn{border-radius:999px}
.cx.b-sublinhado .cx-btn.sec{border:0;border-bottom:2px solid currentColor;border-radius:0;padding:0 2px;height:auto}
.cx.b-sombra .cx-btn{border:2px solid var(--ink);box-shadow:4px 4px 0 var(--ink);border-radius:min(var(--rb),10px)}.cx.b-sombra .cx-btn:hover{transform:translate(-2px,-2px);box-shadow:6px 6px 0 var(--ink)}
.cx.b-sombra .cx-btn.inv,.cx.b-sombra .cx-btn.ghost{border-color:#fff;box-shadow:4px 4px 0 rgba(255,255,255,.4)}
/* cabeçalho */
.cx-head{position:sticky;top:0;z-index:40;background:color-mix(in srgb,var(--bg) 86%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.cx-head-in{display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:70px}
.cx-head nav{display:flex;gap:24px;font-size:.9rem;color:var(--mu)}.cx-head nav a:hover{color:var(--ink)}
.cx-logo{display:inline-flex;align-items:center;gap:10px;font-weight:700;max-width:340px;line-height:1.2}
.cx-mark{width:34px;height:34px;border-radius:calc(var(--r) / 2 + 4px);background:var(--p);color:var(--pt);display:grid;place-items:center;font-size:.74rem;flex:none}
.h-centro{position:relative}.h-centro .cx-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 0}
.cx-logo.big{font-size:1.5rem}.cx-head-row{display:flex;align-items:center;gap:22px;flex-wrap:wrap;justify-content:center}
.h-flutuante{position:fixed;inset:14px 0 auto;background:none;border:0;backdrop-filter:none}
.h-flutuante .cx-head-in{min-height:60px;padding:8px 10px 8px 16px;border-radius:999px;background:color-mix(in srgb,var(--card) 88%,transparent);border:1px solid var(--line);backdrop-filter:blur(14px);box-shadow:0 14px 34px -18px rgba(0,0,0,.35)}
.h-flutuante + .cx-hero{padding-top:110px}
.cx-strip{background:var(--p);color:var(--pt);font-size:.8rem}.cx-strip-in{display:flex;justify-content:space-between;gap:12px;min-height:34px;align-items:center}.cx-strip span{display:inline-flex;align-items:center;gap:6px}
/* topo */
.cx-hero{position:relative;overflow:hidden;padding:calc(var(--sp) * .8) 0 var(--sp)}
.cx-hero .fx{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}
.cx-hero-in{display:grid;grid-template-columns:1.05fr .95fr;gap:52px;align-items:center}
.cx-kick{display:inline-flex;align-items:center;gap:8px;font-size:.76rem;font-weight:700;letter-spacing:.13em;text-transform:uppercase;color:var(--hl)}
.cx-kick::before{content:"";width:18px;height:2px;background:currentColor}
.cx-hero h1{margin-top:16px;font-size:clamp(2.3rem,4.6vw,3.9rem);line-height:1.05;font-weight:700}
.cx-lead{margin-top:18px;font-size:1.08rem;color:var(--mu);max-width:50ch}
.cx-actions{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:28px}
.cx-trust{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:22px;font-size:.88rem;color:var(--mu)}.cx-trust b{color:var(--ink)}
.cx-img{position:relative;overflow:hidden;border-radius:var(--r);background:linear-gradient(135deg,rgba(var(--ac),.35),rgba(var(--ac2),.25))}
.cx-img img{width:100%;height:100%;object-fit:cover}
.cx-img.tall{aspect-ratio:4/5}.cx-img.wide{aspect-ratio:21/9;margin-top:46px}.cx-img.round{aspect-ratio:1;border-radius:50%}
.cx.i-arredondada .cx-img{border-radius:calc(var(--r) * 2 + 14px)}
.cx.i-arco .cx-img.tall,.cx.i-arco .cx-img.cover,.cx-img.arch{border-radius:999px 999px var(--r) var(--r)}
.cx.i-circulo .cx-img.tall{aspect-ratio:1;border-radius:50%}
.cx.i-duotone .cx-img img{filter:grayscale(1) contrast(1.1)}.cx.i-duotone .cx-img::after{content:"";position:absolute;inset:0;background:var(--p);mix-blend-mode:color;opacity:.85}
.cx.i-cinza .cx-img img{filter:grayscale(1) contrast(1.08)}
.cx.i-inclinada .cx-img.tall,.cx.i-inclinada .cx-img.arch{transform:rotate(-2.5deg);box-shadow:14px 14px 0 var(--a)}
.hv-foto{min-height:88vh;display:flex;align-items:center;color:#fff}
.hv-foto .cx-hero-in{grid-template-columns:1fr}.hv-foto .cx-copy{max-width:720px}.hv-foto .cx-lead,.hv-foto .cx-trust{color:rgba(255,255,255,.82)}.hv-foto .cx-trust b{color:#fff}
.cx-hero-bg{position:absolute;inset:0;z-index:0}.cx-hero-bg img{width:100%;height:100%;object-fit:cover}
.cx-hero-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,rgba(8,10,14,.88) 0%,rgba(8,10,14,.55) 55%,rgba(8,10,14,.2))}
.hv-foto .cx-btn.sec{color:#fff;border-color:rgba(255,255,255,.45)}
.hv-central .cx-hero-in{grid-template-columns:1fr;text-align:center}.hv-central .cx-copy{max-width:860px;margin:0 auto;display:flex;flex-direction:column;align-items:center}
.hv-central h1{font-size:clamp(2.6rem,5.6vw,4.8rem)}.hv-central .cx-actions,.hv-central .cx-trust{justify-content:center}
.hv-cartao .cx-hero-in{grid-template-columns:1fr;position:relative}
.hv-cartao .cx-img.cover{aspect-ratio:16/8;width:100%}
.cx-float{position:relative;margin:-140px 0 0 40px;max-width:620px;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:38px;box-shadow:0 30px 70px -30px rgba(0,0,0,.35)}
.hv-cartaz .cx-hero-in{grid-template-columns:1fr 240px;align-items:end}
.hv-cartaz h1{font-size:clamp(2.8rem,7.4vw,6.6rem);line-height:.95;font-weight:800}
.hv-cartaz .cx-row{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:20px}
.cx-side{position:relative}.cx-side .cx-img{width:100%}
.cx-badge{position:absolute;left:-18px;bottom:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;width:96px;height:96px;border-radius:50%;background:var(--a);color:#111;box-shadow:0 14px 30px -12px rgba(0,0,0,.4);text-align:center}
.cx-badge b{font-size:1.7rem;line-height:1}.cx-badge span{font-size:.68rem;font-weight:700;text-transform:uppercase}.cx-badge .ic{width:26px;height:26px}
.hv-painel{display:grid;grid-template-columns:1fr 1fr;padding:0;min-height:80vh}
.cx-panel{position:relative;background:var(--p);color:var(--pt);display:flex;align-items:center;padding:var(--sp) max(40px,calc((100vw - 1180px)/2)) var(--sp) max(20px,calc((100vw - 1180px)/2));overflow:hidden}
.cx-panel .cx-copy{position:relative;z-index:2;max-width:560px}
.cx-panel .cx-kick,.cx-panel h1 em{color:var(--pt)}.cx-panel .cx-lead,.cx-panel .cx-trust{color:color-mix(in srgb,var(--pt) 80%,transparent)}.cx-panel .cx-trust b{color:var(--pt)}
.cx-panel .cx-btn.pri{background:var(--pt);color:var(--p);border-color:transparent}.cx-panel .cx-btn.sec{color:var(--pt);border-color:color-mix(in srgb,var(--pt) 45%,transparent)}
.hv-painel .cx-img.fill{border-radius:0;min-height:100%}
.cx-frame{position:relative}.cx-img.arch{aspect-ratio:4/5}
.cx-img.mini{position:absolute;width:42%;aspect-ratio:1;left:-34px;bottom:-26px;border:6px solid var(--bg);border-radius:var(--r)}
.cx-collage{position:relative;min-height:460px}
.cx-collage .cx-img.a{position:absolute;right:0;top:0;width:72%;aspect-ratio:4/5}
.cx-collage .cx-img.b{position:absolute;left:0;bottom:0;width:52%;aspect-ratio:1;border:6px solid var(--bg)}
.cx-collage .cx-badge{left:auto;right:-10px;bottom:-14px}
/* seções */
.cx-sec{padding:var(--sp) 0}.cx-sec.tight{padding:calc(var(--sp) / 2.4) 0}.cx-sec.alt{background:var(--bg2)}
.cx-lbl{display:inline-block;font-size:.76rem;font-weight:700;letter-spacing:.13em;text-transform:uppercase;color:var(--hl);margin-bottom:10px}
.cx-head-sec{max-width:660px;margin-bottom:42px}.cx-head-sec p{color:var(--mu);margin-top:10px}
.cx.a-centro .cx-head-sec{margin-inline:auto;text-align:center}
.cx h2{font-size:clamp(1.8rem,3.3vw,2.7rem);line-height:1.12;font-weight:700}
.cx-text{margin-top:14px;color:var(--mu);font-size:1.05rem;line-height:1.75}.cx-mu{color:var(--mu)}
.cx-card{background:var(--card);border-radius:var(--r);padding:28px;border:1px solid var(--line);transition:transform .25s,box-shadow .25s}
.cx.c-sombra .cx-card{border-color:transparent;box-shadow:0 18px 44px -24px rgba(0,0,0,.3)}
.cx.c-preenchido .cx-card{background:var(--bg2);border-color:transparent}.cx.c-preenchido .alt .cx-card{background:var(--card)}
.cx.c-plano .cx-card{background:transparent;border:0;border-top:2px solid var(--ink);border-radius:0;padding:22px 0 0}
.cx-card:hover{transform:translateY(-3px)}
.cx-n{font-family:"JetBrains Mono",monospace;font-size:.78rem;color:var(--hl)}
.cx-card h3,.sv-row h3,.sv-num h3,.sv-zt h3,.sv-trilha h3,.sv-col h3{font-size:1.18rem;margin:12px 0 6px;line-height:1.25}
.cx-card p,.sv-row p,.sv-num p,.sv-zt p,.sv-trilha p,.sv-col p{color:var(--mu);font-size:.95rem}
.sv-cartoes,.sv-icones{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.sv-ico{width:46px;height:46px;border-radius:calc(var(--r) / 2 + 6px);background:rgba(var(--ac),.12);color:var(--hl);display:grid;place-items:center}.sv-ico .ic{width:22px;height:22px}
.sv-linhas{border-top:1px solid var(--line)}.sv-row{display:grid;grid-template-columns:60px 1fr 1.3fr;gap:20px;align-items:baseline;padding:24px 0;border-bottom:1px solid var(--line)}.sv-row h3{margin:0}
.sv-numeros{display:grid;grid-template-columns:repeat(2,1fr);gap:34px 48px}
.sv-big{display:block;font-size:3.6rem;font-weight:800;line-height:1;color:var(--hl);opacity:.9}
.sv-zigue{display:grid;gap:18px}.sv-z{display:grid;grid-template-columns:200px 1fr;gap:0;border-radius:var(--r);overflow:hidden;background:var(--card);border:1px solid var(--line)}
.sv-z.rev{grid-template-columns:1fr 200px}.sv-z.rev .sv-zn{order:2}
.sv-zn{display:grid;place-items:center;background:var(--p);color:var(--pt);font-family:var(--fh);font-size:3rem;font-weight:800;min-height:130px}.sv-zt{padding:28px 32px;display:flex;flex-direction:column;justify-content:center}.sv-zt h3{margin-top:0}
.sv-bento{display:grid;gap:16px;grid-template-columns:repeat(3,1fr)}.sv-b.hero-b{grid-column:span 2;grid-row:span 2;background:var(--p);color:var(--pt);border-color:transparent;display:flex;flex-direction:column;justify-content:flex-end}
.sv-b.hero-b p,.sv-b.hero-b .cx-n{color:color-mix(in srgb,var(--pt) 78%,transparent)}.sv-b.hero-b h3{font-size:1.7rem}
.sv-trilha{list-style:none;display:grid;gap:8px;position:relative;max-width:820px}.cx.a-centro .sv-trilha{margin-inline:auto}
.sv-trilha::before{content:"";position:absolute;left:21px;top:20px;bottom:20px;width:2px;background:var(--line)}
.sv-trilha li{display:flex;gap:20px;padding:14px 0}.sv-trilha h3{margin-top:6px}
.sv-dot{position:relative;z-index:1;width:44px;height:44px;border-radius:50%;background:var(--p);color:var(--pt);display:grid;place-items:center;font-weight:700;flex:none}
.sv-colunas{display:grid;grid-template-columns:.8fr 1.2fr;gap:56px}.sv-colunas .cx-head-sec{position:sticky;top:110px;text-align:left;margin:0}
.sv-cols{display:grid;grid-template-columns:1fr 1fr;gap:28px}.sv-col{padding-top:18px;border-top:3px solid var(--p)}.sv-col h3{margin-top:0}
.ab-foto{display:grid;grid-template-columns:.9fr 1.1fr;gap:56px;align-items:center}
.ab-checks{list-style:none;display:grid;gap:14px;margin-top:24px}.ab-checks li{display:flex;gap:12px}.ab-checks p{color:var(--mu);font-size:.92rem}
.ab-ck{width:28px;height:28px;border-radius:calc(var(--r) / 3 + 4px);background:var(--p);color:var(--pt);display:grid;place-items:center;flex:none}
.ab-citacao{text-align:center;max-width:900px}.ab-citacao blockquote{font-family:var(--fh);font-size:clamp(1.5rem,2.8vw,2.3rem);line-height:1.35;margin-top:8px}
.ab-pills{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:30px}.ab-pills span{display:inline-flex;align-items:center;gap:7px;padding:9px 16px;border-radius:999px;background:var(--card);border:1px solid var(--line);font-weight:600;font-size:.9rem}.ab-pills .ic{color:var(--hl)}
.ab-top{max-width:720px;margin-bottom:40px}.cx.a-centro .ab-top{margin-inline:auto;text-align:center}
.ab-nums{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}.ab-nums strong{display:block;margin:12px 0 4px;font-size:1.08rem}.ab-nums p{color:var(--mu);font-size:.93rem}
.ab-caixa{display:grid;grid-template-columns:1fr 1fr;gap:48px;padding:56px;border-radius:calc(var(--r) * 1.5);background:var(--p);color:var(--pt)}
.ab-caixa .cx-lbl,.ab-caixa .cx-text,.ab-caixa .ab-checks p{color:color-mix(in srgb,var(--pt) 82%,transparent)}.ab-caixa .ab-ck{background:var(--pt);color:var(--p)}
.ab-lista{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start}.ab-lista .ab-checks{margin-top:0}
.cx-band{background:var(--p);color:var(--pt);padding:22px 0}.rv-faixa{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:16px;font-weight:600}.rv-faixa b{font-family:var(--fh);font-size:2rem}
.cx-band .cx-btn.sec{color:var(--pt);border-color:color-mix(in srgb,var(--pt) 45%,transparent)}
.rv-numero{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px}.rv-giant{font-size:clamp(4.5rem,10vw,8rem);font-weight:800;line-height:.9;color:var(--hl)}.rv-numero p{color:var(--mu)}
.rv-cartao{display:flex;flex-wrap:wrap;align-items:center;gap:26px}.rv-cartao>div{flex:1;min-width:220px}.rv-cartao h3{margin:4px 0}.rv-score{font-size:3.4rem;font-weight:800;color:var(--hl);line-height:1}
.lc-addr{display:flex;gap:10px;margin:16px 0 6px;font-weight:600}.lc-addr .ic{color:var(--hl);margin-top:4px}.lc-addr + .cx-mu{margin-bottom:22px;font-size:.93rem}
.lc-cartao{max-width:680px;margin:0 auto;padding:44px;display:flex;flex-direction:column;align-items:flex-start}
.lc-lado{display:grid;grid-template-columns:.9fr 1.1fr;gap:44px;align-items:center}
.lc-mapbox{border-radius:var(--r);overflow:hidden;border:1px solid var(--line);min-height:360px}.lc-map{width:100%;height:100%;min-height:360px;border:0;display:block}
.lc-cheio{position:relative}.lc-cheio .lc-map{height:520px}.lc-cheio .cx-wrap{position:absolute;inset:0;display:flex;align-items:center;pointer-events:none}
.lc-float{pointer-events:auto;max-width:420px;padding:34px;display:flex;flex-direction:column;align-items:flex-start;box-shadow:0 26px 60px -24px rgba(0,0,0,.4)}
.cx.s-escuro .lc-map{filter:invert(.9) hue-rotate(180deg) saturate(.5)}
.ct-faixa{background:var(--p);color:var(--pt);padding:calc(var(--sp) * .85) 0}.ct-faixa-in{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:28px}
.ct-faixa p,.ct-cartao p{opacity:.84;margin-top:8px;max-width:48ch}
.ct-cartao{padding:60px;border-radius:calc(var(--r) * 1.6);background:linear-gradient(135deg,var(--p),color-mix(in srgb,var(--p) 60%,#000));color:var(--pt);text-align:center;display:flex;flex-direction:column;align-items:center}
.ct-cartao .cx-actions{justify-content:center}
.ct-dividido .ct-div-in{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:28px;padding-top:40px;border-top:2px solid var(--ink)}.ct-dividido p{color:var(--mu);margin-top:8px}
.ct-cartaz{text-align:center}.ct-huge{font-size:clamp(2.8rem,7vw,6rem)!important;line-height:.95!important;font-weight:800}.ct-cartaz p{color:var(--mu);max-width:52ch;margin:18px auto 0}.ct-cartaz .cx-actions{justify-content:center}
.ct-foto{position:relative;padding:calc(var(--sp) * 1.2) 0;color:#fff;overflow:hidden}.ct-foto .cx-wrap{max-width:720px}.ct-foto p{color:rgba(255,255,255,.8);margin-top:10px}
.cx-foot{padding:30px 0;border-top:1px solid var(--line);font-size:.88rem;color:var(--mu)}.cx-foot strong{color:var(--ink)}
.ft-simples{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px}
.ft-cols{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:30px;padding:20px 0}.ft-cols nav{display:flex;flex-direction:column;gap:8px}.ft-cols p{display:flex;align-items:center;gap:8px;margin-top:6px}
.ft-grande{padding:56px 0 30px}.ft-name{font-size:clamp(2.4rem,8vw,7rem);font-weight:800;line-height:.95;color:var(--ink);letter-spacing:-.04em;margin-bottom:16px}
/* rótulos: cada site com o seu jeito (nada de "— SERVIÇOS" em todos) */
.cx.l-italico .cx-lbl,.cx.l-italico .cx-kick{text-transform:none;letter-spacing:0;font-family:"Source Serif 4",Georgia,serif;font-style:italic;font-weight:500;font-size:1.02rem}
.cx.l-italico .cx-kick::before,.cx.l-simples .cx-kick::before{display:none}
.cx.l-simples .cx-lbl,.cx.l-simples .cx-kick{text-transform:none;letter-spacing:0;font-weight:600;font-size:.9rem;color:var(--mu)}
.cx.l-numero{counter-reset:sec}.cx.l-numero .cx-lbl::before{counter-increment:sec;content:counter(sec,decimal-leading-zero) " / ";color:var(--mu);font-weight:500}
.cx.l-numero .cx-kick::before{width:auto;height:auto;background:none;content:"●";font-size:.6rem}
/* peças usadas pelas assinaturas de movimento */
.cx-rule{display:block;width:72px;height:3px;margin-top:18px;background:var(--p);transform-origin:0 50%}
.cx.a-centro .cx-head-sec .cx-rule{margin-inline:auto;transform-origin:50% 50%}
.cx-progress{position:fixed;left:0;top:0;right:0;height:3px;z-index:60;background:var(--p);transform-origin:0 50%;transform:scaleX(0)}
.cx .ch{display:inline-block;will-change:transform}
.cx h1 .w{white-space:nowrap}
@media (max-width:900px){
  .cx-head nav{display:none}.h-centro .cx-head-row nav{display:none}
  .cx-hero-in,.ab-foto,.ab-lista,.ab-caixa,.lc-lado,.sv-colunas,.hv-painel{grid-template-columns:1fr}
  .hv-cartaz .cx-hero-in{grid-template-columns:1fr}.cx-side{max-width:220px}
  .cx-float{margin:-60px 12px 0;padding:26px}.cx-panel{padding:60px 20px}.hv-painel .cx-img.fill{min-height:320px}
  .sv-row{grid-template-columns:44px 1fr}.sv-row p{grid-column:2}.sv-numeros,.sv-cols{grid-template-columns:1fr}
  .sv-bento{grid-template-columns:1fr}.sv-b.hero-b{grid-column:auto;grid-row:auto}
  .sv-z,.sv-z.rev{grid-template-columns:1fr}.sv-z.rev .sv-zn{order:0}.sv-zn{min-height:80px;font-size:2.2rem}
  .ab-caixa,.ct-cartao{padding:34px}.cx-collage{min-height:340px}.ft-cols{grid-template-columns:1fr}.cx-sec{padding:calc(var(--sp) * .7) 0}
}
`
}
