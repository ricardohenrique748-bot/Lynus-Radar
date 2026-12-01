import { motifLayer } from '../motifs'
import type { SiteDoc } from '../types'
import { countUp, ctaButton, contactLinks, esc, filled, headline, icon, mapEmbed, pageShell, parts, routeUrl, safeHref, serviceIcon, stars, themeVars } from '../shared'

/** Layout "Bloco": faixas de cor de ponta a ponta, tipografia gigante, cartões em carrossel horizontal. */
export function renderBloco(doc: SiteDoc): string {
  const P = parts(doc)
  const addrParts = P.loc?.props.address.split(' · ') ?? []
  const bairro = addrParts.length >= 3 ? addrParts[addrParts.length - 3] : null
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="bk-top"><div class="bk-wrap bk-top-in">
      <a class="bk-logo" href="#inicio">${esc(P.header.props.name)}</a>
      <nav><a href="#servicos">Serviços</a><a href="#sobre">Sobre</a><a href="#contato">Contato</a></nav>
      ${ctaButton(doc, P.header.props.cta_label, 'bk-btn sm')}
    </div></header>`)
  }

  if (P.hero) {
    const stats: string[] = []
    if (P.reviews) stats.push(`<div class="bk-stat">${countUp(P.reviews.props.rating, 'bk-stat-n')}<span>nota no Google</span></div>`)
    if (P.reviews) stats.push(`<div class="bk-stat"><span class="bk-stat-n">${esc(P.reviews.props.count)}</span><span>avaliações</span></div>`)
    if (bairro) stats.push(`<div class="bk-stat"><span class="bk-stat-n sm">${esc(bairro)}</span><span>onde atendemos</span></div>`)
    out.push(`<section id="inicio" class="hero bk-hero">
      ${motifLayer(P.motif, 9)}
      <div class="bk-wrap hero-grid">
        <div class="hero-copy">
          <p class="bk-eyebrow">${esc(P.hero.props.eyebrow)}</p>
          <h1>${headline(P.hero.props.headline)}</h1>
          <p class="bk-lead">${esc(P.hero.props.subheadline)}</p>
          <div class="bk-actions">${ctaButton(doc, P.hero.props.cta_label, 'bk-btn lg')}<a class="bk-btn lg line" href="#servicos">Ver serviços</a></div>
        </div>
        ${stats.length ? `<div class="bk-stats stg">${stats.join('')}</div>` : ''}
      </div>
    </section>`)
  }

  if (P.about) {
    out.push(`<section id="sobre" class="bk-about"><div class="bk-about-l rv"><span>${esc(P.about.props.title)}</span></div><div class="bk-about-r rv"><p>${esc(P.about.props.text)}</p></div></section>`)
  }

  if (P.services) {
    out.push(`<section id="servicos" class="bk-block"><div class="bk-wrap">
      <div class="bk-head rv"><h2>${esc(P.services.props.title)}</h2><p>${esc(P.services.props.intro)} <span class="bk-hint">arraste →</span></p></div>
    </div>
    <div class="bk-rail stg">${filled(P.services.props.items)
      .map((i, k) => `<article class="bk-card k${k % 4}"><span class="bk-big">${String(k + 1).padStart(2, '0')}</span><span class="bk-ic">${icon(serviceIcon(doc, k))}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></article>`)
      .join('')}</div></section>`)
  }

  if (P.diffs) {
    out.push(`<section class="bk-block bk-dark">${motifLayer(P.motif, 6, 'soft')}<div class="bk-wrap">
      <div class="bk-head rv"><h2>${esc(P.diffs.props.title)}</h2></div>
      <div class="bk-diffs stg">${filled(P.diffs.props.items)
        .map((i) => `<div class="bk-diff"><span class="bk-dot">${icon('check')}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div>`)
        .join('')}</div>
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="bk-accent"><div class="bk-wrap bk-rev rv">
      ${countUp(P.reviews.props.rating, 'bk-rev-n')}
      <div><span class="stars">${stars(P.reviews.props.rating)}</span><h2>${esc(P.reviews.props.title)}</h2><p>${esc(P.reviews.props.count)} avaliações no Google. ${esc(P.reviews.props.text)}</p>
      ${href ? `<a class="bk-btn dark" href="${esc(href)}" target="_blank" rel="noopener">Ver no Google ${icon('arrow')}</a>` : ''}</div>
    </div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? `<div class="bk-loc-map">${mapEmbed(P.loc.props.address, 'bk-map')}</div>` : ''
    out.push(`<section class="bk-loc${map ? '' : ' solo'}"><div class="bk-loc-info rv"><h2>${esc(P.loc.props.title)}</h2><p class="bk-addr">${icon('pin')} ${esc(P.loc.props.address)}</p><p>${esc(P.loc.props.hours_note)}</p>
      <a class="bk-btn white" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Como chegar ${icon('arrow')}</a></div>${map}</section>`)
  }

  if (P.contact) {
    out.push(`<section id="contato" class="bk-block bk-contact"><div class="bk-wrap rv">
      <h2>${esc(P.contact.props.title)}</h2>
      <p class="bk-lead dark">${esc(P.contact.props.text)}</p>
      <div class="bk-actions">${contactLinks(P.contact, { main: 'bk-btn lg', alt: 'bk-btn lg outline' })}</div>
    </div></section>`)
  }

  if (P.footer) {
    out.push(`<footer class="bk-foot"><div class="bk-wrap bk-foot-in"><strong>${esc(P.footer.props.name)}</strong><span>${esc(P.footer.props.text)}</span></div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'))
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--ink:#0f1012;--paper:#fafaf7;--mu:#666a72;--acc:color-mix(in srgb,var(--a) 75%,#fff)}
body{font-family:var(--fb);background:var(--paper);color:var(--ink);line-height:1.6}
h1,h2,h3,.bk-logo,.bk-big,.bk-stat-n,.bk-rev-n{font-family:var(--fh);font-weight:700;letter-spacing:-.035em;line-height:.98}
.bk-wrap{width:min(1240px,100% - 48px);margin-inline:auto;position:relative;z-index:1}
.bk-top{position:absolute;inset:0 0 auto;z-index:40;color:var(--pt)}
.bk-top-in{display:flex;align-items:center;justify-content:space-between;gap:20px;height:88px}
.bk-logo{font-size:1.3rem}.bk-top nav{display:flex;gap:30px;font-weight:600;opacity:.85}.bk-top nav a:hover{opacity:1;text-decoration:underline;text-underline-offset:6px}
.bk-btn{display:inline-flex;align-items:center;gap:10px;padding:15px 26px;border-radius:14px;background:var(--ink);color:#fff;font-weight:700;transition:transform .2s,background .2s}
.bk-btn:hover{transform:translateY(-2px)}.bk-btn.sm{padding:10px 18px;font-size:.9rem;background:var(--pt);color:var(--p)}.bk-btn.lg{padding:19px 32px;font-size:1.05rem}
.bk-btn.line{background:transparent;color:var(--pt);border:2px solid color-mix(in srgb,var(--pt) 50%,transparent)}
.bk-btn.white{background:#fff;color:var(--ink)}.bk-btn.dark{background:var(--ink);color:#fff}
.bk-btn.outline{background:transparent;color:var(--ink);border:2px solid var(--ink)}
.bk-hero{position:relative;overflow:hidden;min-height:100vh;display:flex;align-items:flex-end;padding:150px 0 60px;background:var(--p);color:var(--pt)}
.bk-hero .mo{color:var(--pt);opacity:.2}
.hero-grid{width:100%}
.bk-eyebrow{font-weight:700;text-transform:uppercase;letter-spacing:.16em;font-size:.82rem;opacity:.8;margin-bottom:22px}
.bk-hero h1{font-size:clamp(3.2rem,10vw,9.5rem);max-width:13ch}.bk-hero h1 .grad{color:var(--acc)}
.bk-lead{font-size:1.25rem;max-width:560px;margin-top:26px;opacity:.88}.bk-lead.dark{opacity:1;color:var(--mu)}
.bk-actions{display:flex;flex-wrap:wrap;gap:14px;margin-top:38px}
.bk-hero .bk-btn.lg:not(.line){background:var(--pt);color:var(--p)}
.bk-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-top:70px;border-top:2px solid color-mix(in srgb,var(--pt) 30%,transparent)}
.bk-stat{padding:26px 24px 0 0;display:flex;flex-direction:column;gap:6px}.bk-stat-n{font-size:clamp(2.4rem,5vw,4rem)}.bk-stat-n.sm{font-size:clamp(1.5rem,2.6vw,2.2rem)}.bk-stat span:last-child{opacity:.75;font-weight:600}
.bk-about{display:grid;grid-template-columns:1fr 2fr;min-height:420px}
.bk-about-l{background:var(--acc);display:flex;align-items:flex-end;padding:50px}.bk-about-l span{font-family:var(--fh);font-weight:700;font-size:clamp(2.2rem,4vw,3.6rem);line-height:1;letter-spacing:-.03em}
.bk-about-r{display:flex;align-items:center;padding:60px clamp(24px,6vw,100px)}.bk-about-r p{font-size:clamp(1.3rem,2.4vw,2rem);font-weight:500;line-height:1.4}
.bk-block{position:relative;padding:120px 0;overflow:hidden}
.bk-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:20px;margin-bottom:50px}.bk-head h2{font-size:clamp(2.4rem,6vw,5.4rem);max-width:12ch}.bk-head p{max-width:380px;color:var(--mu);font-weight:500}
.bk-hint{display:inline-block;margin-left:6px;color:var(--p);font-weight:700}
.bk-rail{display:flex;gap:22px;overflow-x:auto;scroll-snap-type:x mandatory;padding:10px max(24px,calc((100vw - 1240px) / 2)) 30px;scrollbar-width:thin}
.bk-card{flex:0 0 min(360px,82vw);scroll-snap-align:start;min-height:420px;display:flex;flex-direction:column;justify-content:flex-end;padding:34px;border-radius:26px;position:relative;overflow:hidden;transition:transform .3s}
.bk-card:hover{transform:translateY(-8px)}
.bk-card.k0{background:var(--p);color:var(--pt)}.bk-card.k1{background:var(--ink);color:#fff}.bk-card.k2{background:var(--acc);color:var(--ink)}.bk-card.k3{background:#e9e7e1;color:var(--ink)}
.bk-big{position:absolute;top:18px;right:24px;font-size:7rem;opacity:.15;line-height:1}
.bk-ic{display:grid;place-items:center;width:58px;height:58px;border-radius:16px;background:rgba(255,255,255,.18);margin-bottom:auto}.bk-ic .ic{width:28px;height:28px}
.bk-card h3{font-size:1.9rem;margin:30px 0 10px}.bk-card p{opacity:.8}
.bk-dark{background:var(--ink);color:#fff}.bk-dark .bk-head p{color:rgba(255,255,255,.6)}.bk-dark .mo{color:var(--a);opacity:.15}
.bk-diffs{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:2px;background:rgba(255,255,255,.1);border-radius:26px;overflow:hidden}
.bk-diff{background:var(--ink);padding:40px 34px}.bk-dot{display:grid;place-items:center;width:48px;height:48px;border-radius:50%;background:var(--p);color:var(--pt)}
.bk-diff h3{font-size:1.5rem;margin:26px 0 10px}.bk-diff p{color:rgba(255,255,255,.65)}
.bk-accent{background:var(--acc);color:var(--ink);padding:100px 0}
.bk-rev{display:grid;grid-template-columns:auto 1fr;gap:60px;align-items:center}
.bk-rev-n{font-size:clamp(7rem,18vw,14rem);line-height:.8}.bk-rev h2{font-size:clamp(2rem,4vw,3.4rem);margin:14px 0}.bk-rev .stars{color:var(--ink)}.bk-rev .star{width:24px;height:24px}.bk-rev .bk-btn{margin-top:24px}
.bk-loc{display:grid;grid-template-columns:1fr 1fr;min-height:520px;background:var(--p);color:var(--pt)}.bk-loc.solo{grid-template-columns:1fr}
.bk-loc-info{padding:clamp(40px,7vw,100px);display:flex;flex-direction:column;justify-content:center;gap:14px}.bk-loc-info h2{font-size:clamp(2.4rem,5vw,4rem)}
.bk-addr{display:flex;gap:10px;font-size:1.2rem;font-weight:600}.bk-loc-info .bk-btn{align-self:flex-start;margin-top:14px}
.bk-loc-map{min-height:420px}.bk-map{width:100%;height:100%;min-height:420px;border:0}
.bk-contact h2{font-size:clamp(3rem,10vw,9rem);max-width:12ch}
.bk-foot{background:var(--ink);color:#fff;padding:40px 0}.bk-foot-in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px;font-weight:600}
@media (max-width:900px){.bk-top nav{display:none}.bk-about,.bk-loc,.bk-rev{grid-template-columns:1fr}.bk-about-l{padding:40px 24px;min-height:200px}.bk-rev{gap:20px}.bk-block{padding:80px 0}.bk-hero{min-height:auto}}
`
}
