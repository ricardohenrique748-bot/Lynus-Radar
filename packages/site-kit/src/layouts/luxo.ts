import { motifLayer } from '../motifs'
import type { SiteDoc } from '../types'
import { countUp, ctaButton, contactLinks, esc, filled, headline, mapEmbed, pageShell, parts, routeUrl, safeHref, stars, themeVars } from '../shared'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
const ORN = '<span class="lx-orn" aria-hidden="true"><i></i>✦<i></i></span>'

/** Layout "Luxo": preto profundo e dourado, linhas finas, serifa elegante, composição centralizada. */
export function renderLuxo(doc: SiteDoc): string {
  const P = parts(doc)
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="lx-top"><div class="lx-wrap lx-top-in">
      <nav class="left"><a href="#sobre">Sobre</a><a href="#servicos">Serviços</a></nav>
      <a class="lx-logo" href="#inicio">${esc(P.header.props.name)}</a>
      <nav class="right"><a href="#contato">Contato</a>${ctaButton(doc, P.header.props.cta_label, 'lx-btn sm', false)}</nav>
    </div></header>`)
  }

  if (P.hero) {
    out.push(`<section id="inicio" class="hero lx-hero">
      ${motifLayer(P.motif, 8)}
      <div class="lx-wrap hero-grid"><div class="lx-frame">
        <span class="c tl"></span><span class="c tr"></span><span class="c bl"></span><span class="c br"></span>
        <div class="hero-copy">
          <p class="lx-label">${esc(P.hero.props.eyebrow)}</p>
          <h1>${headline(P.hero.props.headline)}</h1>
          ${ORN}
          <p class="lx-lead">${esc(P.hero.props.subheadline)}</p>
          <div class="lx-actions">${ctaButton(doc, P.hero.props.cta_label, 'lx-btn', false)}<a class="lx-btn ghost" href="#servicos">Serviços</a></div>
          ${P.reviews ? `<p class="lx-proof"><span class="stars">${stars(P.reviews.props.rating)}</span> ${countUp(P.reviews.props.rating)} · ${esc(P.reviews.props.count)} avaliações no Google</p>` : ''}
        </div>
      </div></div>
    </section>`)
  }

  if (P.about) {
    out.push(`<section id="sobre" class="lx-block"><div class="lx-wrap lx-narrow rv">
      <p class="lx-label">${esc(P.about.props.title)}</p>
      <p class="lx-statement">${esc(P.about.props.text)}</p>${ORN}
    </div></section>`)
  }

  if (P.services) {
    out.push(`<section id="servicos" class="lx-block lx-alt"><div class="lx-wrap">
      <div class="lx-head rv"><p class="lx-label">${esc(P.services.props.title)}</p><h2>${esc(P.services.props.intro)}</h2></div>
      <div class="lx-grid stg">${filled(P.services.props.items)
        .map((i, k) => `<article class="lx-svc"><span class="lx-roman">${ROMAN[k] ?? k + 1}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></article>`)
        .join('')}</div>
    </div></section>`)
  }

  if (P.diffs) {
    out.push(`<section class="lx-block"><div class="lx-wrap">
      <div class="lx-head rv"><p class="lx-label">Diferenciais</p><h2>${esc(P.diffs.props.title)}</h2></div>
      <div class="lx-lines stg">${filled(P.diffs.props.items)
        .map((i, k) => `<div class="lx-line${k % 2 ? ' rev' : ''}"><h3>${esc(i.title)}</h3><span class="lx-rule"></span><p>${esc(i.text)}</p></div>`)
        .join('')}</div>
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="lx-block lx-alt"><div class="lx-wrap lx-narrow rv">
      <p class="lx-label">Avaliações</p>
      ${countUp(P.reviews.props.rating, 'lx-num')}
      <span class="stars lx-stars">${stars(P.reviews.props.rating)}</span>
      <h2>${esc(P.reviews.props.title)}</h2>
      <p class="lx-lead">${esc(P.reviews.props.count)} avaliações no Google. ${esc(P.reviews.props.text)}</p>
      ${href ? `<a class="lx-btn ghost" href="${esc(href)}" target="_blank" rel="noopener">Ler avaliações</a>` : ''}
    </div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? `<div class="lx-mapf rv">${mapEmbed(P.loc.props.address, 'lx-map')}</div>` : ''
    out.push(`<section class="lx-block"><div class="lx-wrap lx-narrow rv">
      <p class="lx-label">${esc(P.loc.props.title)}</p>
      <p class="lx-addr">${esc(P.loc.props.address)}</p>
      <p class="lx-muted">${esc(P.loc.props.hours_note)}</p>
      <a class="lx-btn ghost" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Como chegar</a>
    </div>${map ? `<div class="lx-wrap">${map}</div>` : ''}</section>`)
  }

  if (P.contact) {
    out.push(`<section id="contato" class="lx-block lx-contact">${motifLayer(P.motif, 6, 'soft')}<div class="lx-wrap lx-narrow rv">
      ${ORN}
      <h2>${esc(P.contact.props.title)}</h2>
      <p class="lx-lead">${esc(P.contact.props.text)}</p>
      <div class="lx-actions">${contactLinks(P.contact, { main: 'lx-btn', alt: 'lx-btn ghost' })}</div>
    </div></section>`)
  }

  if (P.footer) {
    out.push(`<footer class="lx-foot"><div class="lx-wrap"><p class="lx-logo">${esc(P.footer.props.name)}</p><p class="lx-muted">${esc(P.footer.props.text)}</p></div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'), '300;400;500;600;700')
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--bk:#0b0a09;--bk2:#141210;--cream:#efe8dc;--mu:#a39c90;--gold:color-mix(in srgb,var(--a) 35%,#c9a45c);--hair:color-mix(in srgb,var(--gold) 40%,transparent)}
body{font-family:var(--fb);background:var(--bk);color:var(--cream);line-height:1.7;font-weight:300}
h1,h2,h3,.lx-logo,.lx-num,.lx-roman{font-family:var(--fh);font-weight:500;line-height:1.1}
.lx-wrap{width:min(1180px,100% - 48px);margin-inline:auto;position:relative;z-index:1}.lx-narrow{max-width:780px;text-align:center}
.lx-label{font-size:.72rem;letter-spacing:.38em;text-transform:uppercase;color:var(--gold);margin-bottom:22px}
.lx-top{position:sticky;top:0;z-index:40;background:color-mix(in srgb,var(--bk) 90%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--hair)}
.lx-top-in{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;height:84px}
.lx-top nav{display:flex;align-items:center;gap:30px;font-size:.72rem;letter-spacing:.24em;text-transform:uppercase}.lx-top nav.right{justify-content:flex-end}.lx-top nav a:hover{color:var(--gold)}
.lx-logo{font-size:1.5rem;letter-spacing:.14em;text-transform:uppercase;text-align:center}
.lx-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:16px 34px;background:var(--gold);color:var(--bk);font-size:.74rem;font-weight:600;letter-spacing:.24em;text-transform:uppercase;transition:background .3s,color .3s,letter-spacing .3s}
.lx-btn:hover{letter-spacing:.3em}.lx-btn.sm{padding:11px 20px;font-size:.66rem}
.lx-btn.ghost{background:transparent;color:var(--gold);border:1px solid var(--gold)}.lx-btn.ghost:hover{background:var(--gold);color:var(--bk)}
.lx-hero{position:relative;overflow:hidden;padding:90px 0;background:radial-gradient(ellipse 60% 50% at 50% 30%,color-mix(in srgb,var(--p) 18%,transparent),transparent 70%),var(--bk)}
.lx-hero .mo{color:var(--gold);opacity:.14}
.lx-frame{position:relative;padding:90px 40px;border:1px solid var(--hair);text-align:center}
.lx-frame .c{position:absolute;width:28px;height:28px;border-color:var(--gold);border-style:solid}
.c.tl{top:-6px;left:-6px;border-width:2px 0 0 2px}.c.tr{top:-6px;right:-6px;border-width:2px 2px 0 0}.c.bl{bottom:-6px;left:-6px;border-width:0 0 2px 2px}.c.br{bottom:-6px;right:-6px;border-width:0 2px 2px 0}
.hero-copy{max-width:880px;margin-inline:auto}
.lx-hero h1{font-size:clamp(2.8rem,6.6vw,5.8rem);font-weight:400}.lx-hero h1 .grad{font-style:italic;color:var(--gold)}
.lx-orn{display:flex;align-items:center;justify-content:center;gap:16px;color:var(--gold);margin:30px auto;font-size:.9rem}.lx-orn i{width:70px;height:1px;background:var(--hair)}
.lx-lead{color:var(--mu);font-size:1.08rem;max-width:620px;margin-inline:auto}
.lx-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:16px;margin-top:40px}
.lx-proof{margin-top:36px;color:var(--mu);font-size:.86rem;letter-spacing:.06em}.lx-proof .stars,.lx-stars{color:var(--gold)}.lx-proof span[data-count]{color:var(--cream)}
.lx-block{position:relative;padding:130px 0}.lx-alt{background:var(--bk2);border-block:1px solid var(--hair)}
.lx-statement{font-family:var(--fh);font-size:clamp(1.6rem,3vw,2.5rem);font-style:italic;line-height:1.4;font-weight:400}
.lx-head{text-align:center;max-width:760px;margin:0 auto 70px}.lx-head h2{font-size:clamp(2rem,4.4vw,3.6rem);font-weight:400}
.lx-grid{display:grid;gap:0;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));border-top:1px solid var(--hair)}
.lx-svc{padding:44px 32px;border-right:1px solid var(--hair);border-bottom:1px solid var(--hair);text-align:center;transition:background .4s}.lx-svc:hover{background:color-mix(in srgb,var(--gold) 6%,transparent)}
.lx-roman{display:block;font-size:2.4rem;color:var(--gold);font-style:italic}.lx-svc h3{font-size:1.6rem;margin:18px 0 10px}.lx-svc p{color:var(--mu)}
.lx-lines{display:grid;gap:44px}
.lx-line{display:grid;grid-template-columns:1fr 120px 1.2fr;gap:30px;align-items:center}.lx-line.rev{direction:rtl}.lx-line.rev>*{direction:ltr}
.lx-line h3{font-size:clamp(1.6rem,3vw,2.4rem);font-style:italic}.lx-rule{height:1px;background:var(--gold)}.lx-line p{color:var(--mu)}
.lx-num{display:block;font-size:clamp(5rem,12vw,9rem);font-weight:300;color:var(--gold);line-height:1}
.lx-stars{display:inline-flex;margin:10px 0 26px}.lx-stars .star{width:22px;height:22px}
.lx-block h2{font-size:clamp(2rem,4.4vw,3.4rem);font-weight:400;margin-bottom:16px}
.lx-narrow .lx-btn{margin-top:30px}
.lx-addr{font-family:var(--fh);font-size:clamp(1.5rem,3vw,2.3rem);font-style:italic;margin-bottom:12px}.lx-muted{color:var(--mu);font-size:.92rem}
.lx-mapf{margin-top:60px;padding:12px;border:1px solid var(--hair)}.lx-map{width:100%;height:420px;border:0;filter:grayscale(1) invert(.92) contrast(.9)}
.lx-contact{overflow:hidden;background:radial-gradient(ellipse 70% 60% at 50% 100%,color-mix(in srgb,var(--p) 20%,transparent),transparent 70%),var(--bk)}
.lx-contact .motifs .mo{color:var(--gold);opacity:.12}
.lx-contact h2{font-size:clamp(2.6rem,6vw,4.8rem);font-style:italic}
.lx-foot{padding:60px 0;text-align:center;border-top:1px solid var(--hair)}.lx-foot .lx-logo{margin-bottom:10px}
@media (max-width:860px){.lx-top-in{grid-template-columns:1fr auto}.lx-top nav.left{display:none}.lx-top nav.right a:not(.lx-btn){display:none}.lx-logo{text-align:left;font-size:1.1rem}.lx-frame{padding:60px 18px}.lx-line,.lx-line.rev{grid-template-columns:1fr;gap:12px;direction:ltr}.lx-rule{width:80px}.lx-block{padding:90px 0}}
`
}
