import { motifLayer } from '../motifs'
import type { SiteDoc } from '../types'
import { countUp, ctaButton, contactLinks, esc, filled, headline, icon, mapEmbed, pageShell, parts, routeUrl, safeHref, stars, themeVars } from '../shared'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

/** Layout "Editorial": papel claro, tipografia de revista, réguas finas, números em serifa. */
export function renderEditorial(doc: SiteDoc): string {
  const P = parts(doc)
  const city = P.loc?.props.address.split(' · ').find((x) => / - [A-Z]{2}$/.test(x)) ?? ''
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="ed-top"><div class="ed-wrap ed-top-in">
      <a class="ed-logo" href="#inicio">${esc(P.header.props.name)}</a>
      <nav><a href="#servicos">Serviços</a><a href="#sobre">Sobre</a><a href="#contato">Contato</a></nav>
      ${ctaButton(doc, P.header.props.cta_label, 'ed-link')}
    </div></header>`)
  }

  if (P.hero) {
    out.push(`<section id="inicio" class="hero ed-hero">
      ${motifLayer(P.motif, 8)}
      <div class="ed-wrap hero-grid">
        <div class="hero-copy">
          <p class="ed-eyebrow">${esc(P.hero.props.eyebrow)}${city ? ` <span>— ${esc(city)}</span>` : ''}</p>
          <h1>${headline(P.hero.props.headline)}</h1>
          <div class="ed-hero-foot">
            <p class="ed-lead">${esc(P.hero.props.subheadline)}</p>
            ${P.reviews ? `<div class="ed-score">${countUp(P.reviews.props.rating, 'ed-score-n')}<div><span class="stars">${stars(P.reviews.props.rating)}</span><small>${esc(P.reviews.props.count)} avaliações no Google</small></div></div>` : ''}
            <div class="ed-actions">${ctaButton(doc, P.hero.props.cta_label, 'ed-btn')}<a class="ed-link" href="#servicos">Ver serviços ${icon('arrow')}</a></div>
          </div>
        </div>
      </div>
    </section>`)
  }

  if (P.about) {
    out.push(`<section id="sobre" class="ed-block"><div class="ed-wrap ed-about rv">
      <p class="ed-kicker">${esc(P.about.props.title)}</p>
      <p class="ed-drop">${esc(P.about.props.text)}</p>
    </div></section>`)
  }

  if (P.services) {
    out.push(`<section id="servicos" class="ed-block"><div class="ed-wrap">
      <div class="ed-head rv"><p class="ed-kicker">${esc(P.services.props.title)}</p><h2>${esc(P.services.props.intro)}</h2></div>
      <div class="ed-rows stg">${filled(P.services.props.items)
        .map((i, k) => `<div class="ed-row"><span class="ed-n">${String(k + 1).padStart(2, '0')}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p><span class="ed-go">${icon('arrow')}</span></div>`)
        .join('')}</div>
    </div></section>`)
  }

  if (P.diffs) {
    out.push(`<section class="ed-block ed-alt"><div class="ed-wrap">
      <div class="ed-head rv"><p class="ed-kicker">Diferenciais</p><h2>${esc(P.diffs.props.title)}</h2></div>
      <div class="ed-cols stg">${filled(P.diffs.props.items)
        .map((i, k) => `<div class="ed-col"><span class="ed-roman">${ROMAN[k] ?? k + 1}.</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div>`)
        .join('')}</div>
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="ed-block"><div class="ed-wrap ed-quote rv">
      <span class="ed-mark">“</span>
      <p class="ed-q">${esc(P.reviews.props.title)}.</p>
      <p class="ed-q-sub">Nota ${countUp(P.reviews.props.rating)} no Google, em <strong>${esc(P.reviews.props.count)} avaliações</strong>. ${esc(P.reviews.props.text)}</p>
      ${href ? `<a class="ed-link" href="${esc(href)}" target="_blank" rel="noopener">Ler as avaliações ${icon('arrow')}</a>` : ''}
    </div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? mapEmbed(P.loc.props.address, 'ed-map rv') : ''
    out.push(`<section class="ed-block ed-alt"><div class="ed-wrap ed-loc${map ? '' : ' solo'}">
      <div class="rv"><p class="ed-kicker">${esc(P.loc.props.title)}</p><p class="ed-addr">${esc(P.loc.props.address)}</p><p class="ed-muted">${esc(P.loc.props.hours_note)}</p>
      <a class="ed-link" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Como chegar ${icon('arrow')}</a></div>
      ${map}
    </div></section>`)
  }

  if (P.contact) {
    out.push(`<section id="contato" class="ed-contact">${motifLayer(P.motif, 5, 'soft')}<div class="ed-wrap rv">
      <p class="ed-kicker light">Contato</p>
      <h2>${esc(P.contact.props.title)}</h2>
      <p class="ed-lead">${esc(P.contact.props.text)}</p>
      <div class="ed-actions">${contactLinks(P.contact, { main: 'ed-btn inv', alt: 'ed-pill' })}</div>
    </div></section>`)
  }

  if (P.footer) {
    out.push(`<footer class="ed-foot"><div class="ed-wrap"><p class="ed-big">${esc(P.footer.props.name)}</p><p class="ed-muted">${esc(P.footer.props.text)}</p></div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'), '400;500;600;700;800;900')
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--paper:#f5f1ea;--ink:#141311;--mu:#5e584f;--rule:#141311;--alt:#ece6db}
body{font-family:var(--fb);background:var(--paper);color:var(--ink);line-height:1.6}
h1,h2,h3,.ed-logo,.ed-big,.ed-q{font-family:var(--fh);font-weight:600;letter-spacing:-.02em;line-height:1.02}
.ed-wrap{width:min(1240px,100% - 48px);margin-inline:auto;position:relative;z-index:1}
.ed-top{position:sticky;top:0;z-index:40;background:color-mix(in srgb,var(--paper) 92%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--rule)}
.ed-top-in{display:flex;align-items:center;justify-content:space-between;height:70px;gap:24px}
.ed-logo{font-size:1.35rem;font-style:italic}
.ed-top nav{display:flex;gap:34px;font-size:.82rem;text-transform:uppercase;letter-spacing:.14em}.ed-top nav a:hover{color:var(--p)}
.ed-link{display:inline-flex;align-items:center;gap:8px;font-weight:600;border-bottom:2px solid var(--p);padding-bottom:3px;transition:gap .25s}.ed-link:hover{gap:14px}
.ed-btn{display:inline-flex;align-items:center;gap:10px;padding:16px 28px;background:var(--ink);color:var(--paper);font-weight:600;transition:background .25s}.ed-btn:hover{background:var(--p);color:var(--pt)}
.ed-btn.inv{background:var(--paper);color:var(--ink)}.ed-btn.inv:hover{background:var(--p);color:var(--pt)}
.ed-pill{display:inline-flex;align-items:center;gap:8px;padding:15px 24px;border:1px solid rgba(245,241,234,.4);color:var(--paper)}.ed-pill:hover{border-color:var(--paper)}
.ed-hero{position:relative;overflow:hidden;padding:90px 0 70px;border-bottom:1px solid var(--rule)}
.ed-hero .mo{color:var(--p);opacity:.16}
.ed-eyebrow{font-size:.8rem;text-transform:uppercase;letter-spacing:.2em;color:var(--mu);padding-bottom:22px;border-bottom:1px solid var(--rule);margin-bottom:38px}.ed-eyebrow span{color:var(--p)}
.ed-hero h1{font-size:clamp(3rem,8.4vw,8.4rem);font-weight:500;max-width:14ch}
.ed-hero h1 .grad{font-style:italic;color:var(--p)}
.ed-hero-foot{display:grid;grid-template-columns:1.3fr 1fr auto;gap:40px;align-items:end;margin-top:56px;padding-top:28px;border-top:1px solid var(--rule)}
.ed-lead{font-size:1.18rem;color:var(--mu);max-width:46ch}
.ed-score{display:flex;align-items:center;gap:16px}.ed-score-n{font-family:var(--fh);font-size:4.2rem;line-height:.9;font-weight:600;color:var(--p)}.ed-score small{display:block;color:var(--mu);font-size:.82rem}
.ed-actions{display:flex;flex-wrap:wrap;align-items:center;gap:22px}
.ed-block{padding:110px 0;border-bottom:1px solid var(--rule)}.ed-alt{background:var(--alt)}
.ed-kicker{font-size:.78rem;text-transform:uppercase;letter-spacing:.22em;color:var(--p);font-weight:600;margin-bottom:18px}.ed-kicker.light{color:var(--a)}
.ed-about{display:grid;grid-template-columns:200px 1fr;gap:40px}
.ed-drop{font-family:var(--fh);font-size:clamp(1.5rem,2.6vw,2.3rem);line-height:1.35;font-weight:400}
.ed-drop::first-letter{float:left;font-size:3.4em;line-height:.85;padding:.06em .1em 0 0;color:var(--p);font-weight:600}
.ed-head{display:grid;grid-template-columns:200px 1fr;gap:40px;margin-bottom:56px}.ed-head h2{font-size:clamp(2rem,4.4vw,3.6rem);font-weight:500}
.ed-rows{border-top:1px solid var(--rule)}
.ed-row{display:grid;grid-template-columns:120px 1fr 1.3fr 50px;gap:28px;align-items:center;padding:30px 0;border-bottom:1px solid var(--rule);transition:background .3s,padding .3s,color .3s}
.ed-row:hover{background:var(--ink);color:var(--paper);padding-inline:24px}.ed-row:hover p{color:rgba(245,241,234,.7)}
.ed-n{font-family:var(--fh);font-style:italic;font-size:3rem;line-height:1;color:var(--p)}
.ed-row h3{font-size:clamp(1.5rem,2.6vw,2.2rem);font-weight:500}.ed-row p{color:var(--mu)}
.ed-go{transition:transform .3s}.ed-row:hover .ed-go{transform:rotate(-45deg)}
.ed-cols{display:grid;grid-template-columns:repeat(3,1fr)}
.ed-col{padding:8px 34px 8px 0;margin-right:34px;border-right:1px solid var(--rule)}.ed-col:last-child{border-right:0}
.ed-roman{font-family:var(--fh);font-size:3.4rem;font-style:italic;color:var(--p);line-height:1}
.ed-col h3{font-size:1.5rem;margin:18px 0 10px;font-weight:600}.ed-col p{color:var(--mu)}
.ed-quote{text-align:center;max-width:960px}
.ed-mark{display:block;font-family:var(--fh);font-size:9rem;line-height:.6;color:var(--p)}
.ed-q{font-size:clamp(2.2rem,5vw,4.4rem);font-style:italic;font-weight:500;margin:10px 0 22px}
.ed-q-sub{font-size:1.15rem;color:var(--mu);margin-bottom:26px}.ed-q-sub span{font-family:var(--fh);font-size:1.6rem;color:var(--ink);font-weight:600}
.ed-loc{display:grid;grid-template-columns:1fr 1.3fr;gap:56px;align-items:center}.ed-loc.solo{grid-template-columns:1fr}
.ed-addr{font-family:var(--fh);font-size:clamp(1.6rem,3vw,2.4rem);line-height:1.2;margin-bottom:14px}
.ed-muted{color:var(--mu);margin-bottom:22px}
.ed-map{width:100%;height:420px;border:1px solid var(--rule);filter:grayscale(1) contrast(1.05)}
.ed-contact{position:relative;overflow:hidden;background:var(--ink);color:var(--paper);padding:130px 0}
.ed-contact h2{font-size:clamp(2.6rem,7vw,6.4rem);font-weight:500;font-style:italic;max-width:16ch}
.ed-contact .ed-lead{color:rgba(245,241,234,.7);margin:22px 0 40px}
.ed-foot{padding:70px 0 40px}.ed-big{font-size:clamp(3rem,11vw,10rem);line-height:.9;margin-bottom:24px;word-break:break-word}
@media (max-width:900px){.ed-top nav{display:none}.ed-hero-foot,.ed-about,.ed-head,.ed-loc{grid-template-columns:1fr;gap:24px}.ed-row{grid-template-columns:60px 1fr;gap:10px 18px}.ed-row p{grid-column:2}.ed-go{display:none}.ed-cols{grid-template-columns:1fr}.ed-col{border-right:0;border-bottom:1px solid var(--rule);margin:0 0 24px;padding:0 0 24px}.ed-block{padding:80px 0}}
`
}
