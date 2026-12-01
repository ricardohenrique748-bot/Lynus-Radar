import { motifLayer } from '../motifs'
import type { SiteDoc } from '../types'
import { countUp, ctaButton, contactLinks, esc, filled, headline, icon, mapEmbed, pageShell, parts, routeUrl, safeHref, stars, themeVars } from '../shared'

/** Layout "Brutal": neobrutalista — bordas grossas, sombras duras, blocos de cor chapada, selos girando. */
export function renderBrutal(doc: SiteDoc): string {
  const P = parts(doc)
  const tags = P.services ? filled(P.services.props.items).map((i) => i.title) : []
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="br-top"><div class="br-wrap br-top-in">
      <a class="br-logo" href="#inicio">${esc(P.header.props.name)}</a>
      <nav><a href="#servicos">Serviços</a><a href="#sobre">Sobre</a><a href="#contato">Contato</a></nav>
      ${ctaButton(doc, P.header.props.cta_label, 'br-btn sm')}
    </div></header>`)
  }

  if (P.hero) {
    out.push(`<section id="inicio" class="hero br-hero">
      ${motifLayer(P.motif, 8)}
      <div class="br-wrap hero-grid">
        <div class="hero-copy">
          <p class="br-tag">${icon('bolt')} ${esc(P.hero.props.eyebrow)}</p>
          <h1>${headline(P.hero.props.headline)}</h1>
          <p class="br-lead">${esc(P.hero.props.subheadline)}</p>
          <div class="br-actions">${ctaButton(doc, P.hero.props.cta_label, 'br-btn lg')}<a class="br-btn lg ghost" href="#servicos">Serviços</a></div>
        </div>
        <div class="br-stack stg" aria-hidden="true">
          ${P.reviews ? `<div class="br-sticker"><div class="br-sticker-in">${countUp(P.reviews.props.rating, 'br-st-n')}<small>no Google</small></div></div>` : ''}
          ${tags.slice(0, 3).map((t, k) => `<div class="br-card c${k}"><span>${String(k + 1).padStart(2, '0')}</span>${esc(t)}</div>`).join('')}
        </div>
      </div>
    </section>`)
    if (tags.length) {
      out.push(`<div class="br-band" aria-hidden="true"><div class="br-track">${Array.from({ length: 6 }, () => tags.map((t) => `<span>${esc(t)}</span><b>★</b>`).join('')).join('')}</div></div>`)
    }
  }

  if (P.about) {
    out.push(`<section id="sobre" class="br-block"><div class="br-wrap"><div class="br-about rv">
      <p class="br-tag inv">${esc(P.about.props.title)}</p>
      <p class="br-statement">${esc(P.about.props.text)}</p>
    </div></div></section>`)
  }

  if (P.services) {
    out.push(`<section id="servicos" class="br-block"><div class="br-wrap">
      <div class="br-head rv"><h2>${esc(P.services.props.title)}</h2><p>${esc(P.services.props.intro)}</p></div>
      <div class="br-grid stg">${filled(P.services.props.items)
        .map((i, k) => `<article class="br-svc s${k % 3}"><span class="br-num">${String(k + 1).padStart(2, '0')}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></article>`)
        .join('')}</div>
    </div></section>`)
  }

  if (P.diffs) {
    out.push(`<section class="br-block br-yellow"><div class="br-wrap">
      <div class="br-head rv"><h2>${esc(P.diffs.props.title)}</h2></div>
      <ul class="br-checks stg">${filled(P.diffs.props.items)
        .map((i) => `<li><span class="br-box">${icon('check')}</span><div><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div></li>`)
        .join('')}</ul>
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="br-block"><div class="br-wrap"><div class="br-review rv">
      <div class="br-big">${countUp(P.reviews.props.rating)}<span class="stars">${stars(P.reviews.props.rating)}</span></div>
      <div><h2>${esc(P.reviews.props.title)}</h2><p class="br-lead dark">${esc(P.reviews.props.count)} avaliações no Google. ${esc(P.reviews.props.text)}</p>
      ${href ? `<a class="br-btn" href="${esc(href)}" target="_blank" rel="noopener">Ver no Google ${icon('arrow')}</a>` : ''}</div>
    </div></div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? `<div class="br-frame rv">${mapEmbed(P.loc.props.address, 'br-map')}</div>` : ''
    out.push(`<section class="br-block"><div class="br-wrap br-loc${map ? '' : ' solo'}">
      <div class="br-card-loc rv"><h2>${esc(P.loc.props.title)}</h2><p class="br-addr">${icon('pin')} ${esc(P.loc.props.address)}</p><p>${esc(P.loc.props.hours_note)}</p>
      <a class="br-btn" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Como chegar ${icon('arrow')}</a></div>
      ${map}
    </div></section>`)
  }

  if (P.contact) {
    out.push(`<section id="contato" class="br-cta">${motifLayer(P.motif, 6, 'soft')}<div class="br-wrap rv">
      <h2>${esc(P.contact.props.title)}</h2>
      <p class="br-lead">${esc(P.contact.props.text)}</p>
      <div class="br-actions">${contactLinks(P.contact, { main: 'br-btn lg white', alt: 'br-btn lg ghost' })}</div>
    </div></section>`)
  }

  if (P.footer) {
    out.push(`<footer class="br-foot"><div class="br-wrap br-foot-in"><strong>${esc(P.footer.props.name)}</strong><span>${esc(P.footer.props.text)}</span></div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'))
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--bg:#fffdf5;--ink:#111;--y:color-mix(in srgb,var(--a) 70%,#ffe44d);--sh:6px 6px 0 var(--ink);--bd:3px solid var(--ink)}
body{font-family:var(--fb);background:var(--bg);color:var(--ink);line-height:1.55}
h1,h2,h3,.br-logo{font-family:var(--fh);text-transform:uppercase;line-height:.98;letter-spacing:-.01em}
.br-wrap{width:min(1200px,100% - 40px);margin-inline:auto;position:relative;z-index:1}
.br-top{position:sticky;top:0;z-index:40;background:var(--bg);border-bottom:var(--bd)}
.br-top-in{display:flex;align-items:center;justify-content:space-between;gap:20px;height:76px}
.br-logo{font-size:1.15rem;padding:8px 14px;background:var(--p);color:var(--pt);border:var(--bd);box-shadow:4px 4px 0 var(--ink)}
.br-top nav{display:flex;gap:8px}.br-top nav a{padding:8px 14px;border:2px solid transparent;font-weight:700;text-transform:uppercase;font-size:.82rem}.br-top nav a:hover{border-color:var(--ink);background:var(--y)}
.br-btn{display:inline-flex;align-items:center;gap:10px;padding:14px 22px;background:var(--p);color:var(--pt);border:var(--bd);box-shadow:var(--sh);font-weight:800;text-transform:uppercase;font-size:.9rem;transition:transform .15s,box-shadow .15s}
.br-btn:hover{transform:translate(-3px,-3px);box-shadow:9px 9px 0 var(--ink)}.br-btn:active{transform:translate(3px,3px);box-shadow:2px 2px 0 var(--ink)}
.br-btn.sm{padding:9px 14px;font-size:.78rem;box-shadow:4px 4px 0 var(--ink)}.br-btn.lg{padding:18px 28px;font-size:1rem}
.br-btn.ghost{background:var(--bg);color:var(--ink)}.br-btn.white{background:#fff;color:var(--ink)}
.br-hero{position:relative;overflow:hidden;padding:80px 0 90px;background:var(--bg);background-image:radial-gradient(var(--ink) 1.2px,transparent 1.2px);background-size:26px 26px}
.br-hero .mo{color:var(--ink);opacity:.14}
.hero-grid{display:grid;grid-template-columns:1.2fr .8fr;gap:50px;align-items:center}
.br-tag{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;background:var(--y);border:var(--bd);font-weight:800;text-transform:uppercase;font-size:.8rem;transform:rotate(-2deg);margin-bottom:28px}
.br-tag.inv{background:var(--ink);color:var(--bg)}
.br-hero h1{font-size:clamp(2.8rem,7vw,6.2rem)}
.br-hero h1 .grad{background:var(--p);color:var(--pt);padding:0 .12em;box-decoration-break:clone;-webkit-box-decoration-break:clone;border:var(--bd);margin:.04em 0}
.br-lead{font-size:1.2rem;font-weight:500;max-width:560px;margin:28px 0 0;background:var(--bg);display:inline-block}.br-lead.dark{background:none}
.br-actions{display:flex;flex-wrap:wrap;gap:18px;margin-top:36px}
.br-stack{position:relative;height:440px}
.br-card{position:absolute;left:0;right:0;padding:24px;background:#fff;border:var(--bd);box-shadow:var(--sh);font-family:var(--fh);text-transform:uppercase;font-size:1.35rem;display:flex;gap:14px;align-items:center}
.br-card span{font-size:.9rem;padding:4px 8px;background:var(--ink);color:#fff}
.br-card.c0{top:40px;transform:rotate(-4deg);background:var(--p);color:var(--pt)}.br-card.c1{top:170px;left:30px;transform:rotate(3deg)}.br-card.c2{top:300px;left:-10px;transform:rotate(-2deg);background:var(--y)}
.br-sticker{position:absolute;right:-10px;top:-30px;z-index:2;width:150px;height:150px;border-radius:50%;background:var(--y);border:var(--bd);box-shadow:var(--sh);display:grid;place-items:center;animation:br-spin 14s linear infinite}
.br-sticker-in{text-align:center;animation:br-spin 14s linear infinite reverse}.br-st-n{display:block;font-family:var(--fh);font-size:3rem;line-height:1}.br-sticker small{font-weight:800;text-transform:uppercase;font-size:.72rem}
@keyframes br-spin{to{transform:rotate(360deg)}}
.br-band{background:var(--ink);color:var(--y);border-block:var(--bd);overflow:hidden;padding:16px 0}
.br-track{display:flex;gap:26px;width:max-content;animation:br-slide 30s linear infinite;font-family:var(--fh);text-transform:uppercase;font-size:1.6rem;white-space:nowrap}.br-track b{color:var(--p)}
@keyframes br-slide{to{transform:translateX(-50%)}}
.br-block{padding:100px 0}
.br-about{padding:48px;border:var(--bd);box-shadow:10px 10px 0 var(--p);background:#fff}
.br-statement{font-size:clamp(1.4rem,2.6vw,2.2rem);font-weight:700;line-height:1.3;margin-top:22px}
.br-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:20px;margin-bottom:48px}.br-head h2{font-size:clamp(2.2rem,5vw,4.2rem)}.br-head p{font-weight:600;max-width:380px}
.br-grid{display:grid;gap:26px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.br-svc{padding:30px;border:var(--bd);box-shadow:var(--sh);background:#fff;transition:transform .15s,box-shadow .15s}.br-svc:hover{transform:translate(-4px,-4px) rotate(-1deg);box-shadow:10px 10px 0 var(--ink)}
.br-svc.s0{background:var(--p);color:var(--pt)}.br-svc.s1{background:var(--y)}
.br-num{display:inline-block;font-family:var(--fh);font-size:2.6rem;line-height:1}.br-svc h3{font-size:1.4rem;margin:18px 0 8px}.br-svc p{font-weight:500}
.br-yellow{background:var(--y);border-block:var(--bd)}
.br-checks{list-style:none;display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr))}
.br-checks li{display:flex;gap:18px;padding:24px;background:#fff;border:var(--bd);box-shadow:var(--sh)}
.br-box{flex:none;display:grid;place-items:center;width:44px;height:44px;background:var(--p);color:var(--pt);border:var(--bd)}.br-box .ic{width:24px;height:24px;stroke-width:3}
.br-checks h3{font-size:1.2rem;margin-bottom:4px}
.br-review{display:grid;grid-template-columns:auto 1fr;gap:56px;align-items:center}
.br-big{display:flex;flex-direction:column;align-items:center;gap:12px;padding:30px 40px;background:var(--p);color:var(--pt);border:var(--bd);box-shadow:10px 10px 0 var(--ink);transform:rotate(-3deg)}
.br-big>span:first-child{font-family:var(--fh);font-size:6rem;line-height:.9}.br-big .stars{color:var(--pt)}.br-big .star{width:22px;height:22px}
.br-review h2{font-size:clamp(2rem,4vw,3.4rem);margin-bottom:12px}.br-review .br-btn{margin-top:24px}
.br-loc{display:grid;grid-template-columns:1fr 1.3fr;gap:36px;align-items:stretch}.br-loc.solo{grid-template-columns:1fr}
.br-card-loc{padding:36px;border:var(--bd);box-shadow:var(--sh);background:#fff}.br-card-loc h2{font-size:2.4rem;margin-bottom:18px}
.br-addr{display:flex;gap:10px;font-weight:700;font-size:1.1rem;margin-bottom:10px}.br-card-loc .br-btn{margin-top:22px}
.br-frame{border:var(--bd);box-shadow:var(--sh);min-height:380px}.br-map{width:100%;height:100%;min-height:380px;border:0}
.br-cta{position:relative;overflow:hidden;background:var(--p);color:var(--pt);border-top:var(--bd);padding:120px 0}
.br-cta h2{font-size:clamp(2.8rem,8vw,7rem)}.br-cta .br-lead{background:none;color:var(--pt)}
.br-foot{background:var(--ink);color:#fff;padding:34px 0}.br-foot-in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px;text-transform:uppercase;font-weight:700;font-size:.85rem}
@media (max-width:900px){.br-top nav{display:none}.hero-grid,.br-review,.br-loc{grid-template-columns:1fr}.br-stack{height:400px;margin-top:20px}.br-block{padding:70px 0}.br-about{padding:28px}.br-review{gap:30px}.br-big{justify-self:start}}
`
}
