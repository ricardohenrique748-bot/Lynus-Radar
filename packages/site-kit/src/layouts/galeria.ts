import type { SiteDoc } from '../types'
import {
  contactLinks, ctaButton, esc, filled, fmtRating, h1Class, headline, icon, mapEmbed, navLinks, nn, pageShell, parts, photoImg, routeUrl, safeHref, sceneAttrs, stars, themeVars,
} from '../shared'

/**
 * Layout "Galeria Minimal" (id: galeria):
 * Editorial de galeria de arte — tipografia serifada grande, foto em tela cheia com luzes
 * desfocadas subindo (Canvas) e serviços numa faixa horizontal que desliza com o scroll.
 */
export function renderGaleria(doc: SiteDoc): string {
  const P = parts(doc)
  const svcs = P.services ? filled(P.services.props.items) : []
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="gl-top"><div class="gl-wrap gl-top-in">
      <a class="gl-logo" href="#inicio">${esc(P.header.props.name)}</a>
      <nav aria-label="Navegação principal">${navLinks(P)}</nav>
      ${ctaButton(doc, P.header.props.cta_label, 'gl-btn dark sm', false)}
    </div></header>`)
  }

  if (P.hero) {
    out.push(`<section id="inicio" class="gl-hero" ${sceneAttrs('bokeh', P)}>
      <div class="gl-hero-photo">${photoImg(P.media.hero, P.media.alt)}<canvas class="fx" aria-hidden="true"></canvas></div>
      <div class="gl-wrap gl-hero-in">
        <div class="gl-copy">
          <span class="gl-kick m-in">${esc(P.hero.props.eyebrow)}</span>
          <h1${h1Class(P.hero.props.headline)}>${headline(P.hero.props.headline)}</h1>
          <p class="gl-lead m-in">${esc(P.hero.props.subheadline)}</p>
          <div class="gl-actions m-in">
            ${ctaButton(doc, P.hero.props.cta_label, 'gl-btn dark lg')}
            ${P.services ? `<a class="gl-link" href="#servicos">${esc(P.services.props.title)} ${icon('arrow')}</a>` : ''}
          </div>
        </div>
        <div class="gl-caption m-in">
          ${P.reviews ? `<span><b>${esc(fmtRating(P.reviews.props.rating))}</b> ★ Google · ${esc(P.reviews.props.count)} avaliações</span>` : ''}
          <span>${esc(P.city || P.name)}</span>
        </div>
      </div>
    </section>`)
  }

  if (P.services) {
    out.push(`<section id="servicos" class="gl-sec gl-strip"><div class="gl-wrap">
      <div class="gl-head rv"><span class="gl-lbl">${esc(P.services.props.title)}</span><h2>${esc(P.services.props.intro)}</h2></div>
    </div>
    <div class="gl-rail">${svcs
      .map(
        (i, k) => `<article class="gl-card"><span class="gl-num">${nn(k)}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></article>`,
      )
      .join('')}</div></section>`)
  }

  if (P.about || P.diffs) {
    out.push(`<section${P.about ? ' id="sobre"' : ''} class="gl-sec gl-paper"><div class="gl-wrap gl-about">
      <div class="gl-quote rv">
        <span class="gl-lbl">${esc(P.about?.props.title ?? 'Sobre')}</span>
        ${P.about ? `<p class="gl-big">${esc(P.about.props.text)}</p>` : `<p class="gl-big">${esc(P.name)}</p>`}
      </div>
      ${
        P.diffs
          ? `<div class="gl-diffs stg">${filled(P.diffs.props.items)
              .map((d, k) => `<div class="gl-diff"><span>${nn(k)}</span><div><strong>${esc(d.title)}</strong><p>${esc(d.text)}</p></div></div>`)
              .join('')}</div>`
          : ''
      }
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="gl-sec gl-tight"><div class="gl-wrap gl-rev rv">
      <span class="gl-score">${esc(fmtRating(P.reviews.props.rating))}</span>
      <div><span class="stars">${stars(P.reviews.props.rating)}</span><h3>${esc(P.reviews.props.title)}</h3><p>${esc(P.reviews.props.count)} avaliações · ${esc(P.reviews.props.text)}</p></div>
      ${href ? `<a class="gl-link" href="${esc(href)}" target="_blank" rel="noopener">Ver no Google ${icon('external')}</a>` : ''}
    </div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? `<div class="gl-map rv">${mapEmbed(P.loc.props.address, 'gl-map-f')}</div>` : ''
    out.push(`<section id="localizacao" class="gl-sec gl-paper"><div class="gl-wrap gl-loc${map ? '' : ' solo'}">
      <div class="rv">
        <span class="gl-lbl">Localização</span><h2>${esc(P.loc.props.title)}</h2>
        <p class="gl-addr">${esc(P.loc.props.address)}</p>
        <p class="gl-mu">${esc(P.loc.props.hours_note)}</p>
        <a class="gl-link" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Abrir rota ${icon('arrow')}</a>
      </div>${map}
    </div></section>`)
  }

  if (P.contact) {
    out.push(`<section id="contato" class="gl-cta"><div class="gl-wrap rv">
      <h2>${esc(P.contact.props.title)}</h2><p>${esc(P.contact.props.text)}</p>
      <div class="gl-actions">${contactLinks(P.contact, { main: 'gl-btn light lg', alt: 'gl-btn outline lg' })}</div>
    </div></section>`)
  }

  if (P.footer) {
    out.push(`<footer class="gl-foot"><div class="gl-wrap gl-foot-in"><strong>${esc(P.footer.props.name)}</strong><span>${esc(P.footer.props.text)}</span></div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'), '300;400;500;600')
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--bg:#fbfaf7;--paper:#f2efe8;--ink:#1a1916;--mu:#6b675f;--line:rgba(26,25,22,.12);--hl-bg:rgba(var(--ac2),.22)}
body{font-family:var(--fb);background:var(--bg);color:var(--ink);line-height:1.65}
h1,h2,h3,.gl-big,.gl-score,.gl-logo{font-family:var(--fh);font-weight:400;letter-spacing:-.02em}
.gl-wrap{width:min(1240px,100% - 48px);margin-inline:auto;position:relative;z-index:2}
.gl-top{position:sticky;top:0;z-index:40;background:rgba(251,250,247,.88);backdrop-filter:blur(10px)}
.gl-top-in{display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:72px;border-bottom:1px solid var(--line)}
.gl-logo{font-size:1.35rem;max-width:360px;line-height:1.15}
.gl-top nav{display:flex;gap:30px;font-size:.84rem;letter-spacing:.06em;text-transform:uppercase;color:var(--mu)}.gl-top nav a:hover{color:var(--ink)}
.gl-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;height:46px;padding:0 24px;border-radius:0;font-size:.82rem;font-weight:500;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;transition:background .25s,color .25s}
.gl-btn.sm{height:40px;padding:0 18px}.gl-btn.lg{height:54px;padding:0 30px}
.gl-btn.dark{background:var(--ink);color:var(--bg)}.gl-btn.dark:hover{background:var(--p);color:var(--pt)}
.gl-btn.light{background:var(--bg);color:var(--ink)}.gl-btn.outline{border:1px solid rgba(251,250,247,.4);color:var(--bg)}.gl-btn.outline:hover{background:rgba(251,250,247,.1)}
.gl-link{display:inline-flex;align-items:center;gap:8px;font-size:.84rem;letter-spacing:.08em;text-transform:uppercase;border-bottom:1px solid currentColor;padding-bottom:3px;transition:gap .2s}.gl-link:hover{gap:14px}
.gl-hero{position:relative;min-height:calc(100vh - 72px);display:flex;align-items:flex-end;overflow:hidden}
.gl-hero-photo{position:absolute;top:0;right:0;bottom:0;width:50%;background:linear-gradient(160deg,rgba(var(--ac),.35),rgba(var(--ac2),.25))}
.gl-hero-photo img{width:100%;height:100%;object-fit:cover}
.gl-hero-photo::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,var(--bg) 0%,rgba(251,250,247,0) 28%)}
.gl-hero-photo .fx{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}
.gl-hero-in{display:flex;flex-direction:column;justify-content:flex-end;min-height:calc(100vh - 72px);padding:80px 0 46px}
.gl-copy{max-width:min(640px,calc(50vw - (100vw - min(1240px,100vw - 48px))/2 - 36px))}
.gl-kick{display:block;font-size:.8rem;letter-spacing:.18em;text-transform:uppercase;color:var(--p)}
.gl-hero h1{margin-top:22px;font-size:clamp(2.6rem,4.8vw,5.2rem);line-height:1;max-width:14ch}
.gl-hero h1 em{color:var(--p)}
.gl-lead{margin-top:24px;font-size:1.1rem;color:var(--mu);max-width:44ch}
.gl-actions{display:flex;flex-wrap:wrap;align-items:center;gap:26px;margin-top:34px}
.gl-caption{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;margin-top:64px;padding-top:16px;border-top:1px solid var(--line);font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:var(--mu);max-width:min(640px,calc(50vw - (100vw - min(1240px,100vw - 48px))/2 - 36px))}
.gl-caption b{color:var(--ink);font-weight:600}
.gl-sec{padding:110px 0}.gl-tight{padding:40px 0}.gl-paper{background:var(--paper)}
.gl-lbl{display:block;font-size:.78rem;letter-spacing:.18em;text-transform:uppercase;color:var(--p);margin-bottom:16px}
.gl-head{max-width:720px;margin-bottom:50px}.gl-sec h2{font-size:clamp(2rem,3.8vw,3.2rem);line-height:1.08}
.gl-strip{overflow:hidden}
.gl-rail{display:flex;gap:22px;padding:0 max(24px,calc((100% - 1240px)/2));overflow-x:auto;scroll-snap-type:x mandatory;will-change:transform;scrollbar-width:none}
.gl-rail::-webkit-scrollbar{display:none}
.gl-strip.driven .gl-rail{overflow:visible}
.gl-card{flex:0 0 min(380px,80vw);min-height:300px;scroll-snap-align:start;padding:34px;border:1px solid var(--line);background:#fff;display:flex;flex-direction:column;transition:background .3s,color .3s}
.gl-card:hover{background:var(--ink);color:var(--bg)}.gl-card:hover p{color:rgba(251,250,247,.7)}
.gl-num{font-family:var(--fh);font-size:3.4rem;line-height:1;color:var(--p)}
.gl-card h3{font-size:1.6rem;margin-top:auto;padding-top:40px}.gl-card p{color:var(--mu);margin-top:10px;font-size:.95rem}
.gl-about{display:grid;grid-template-columns:1.3fr 1fr;gap:70px;align-items:start}
.gl-big{font-size:clamp(1.5rem,2.6vw,2.2rem);line-height:1.35}
.gl-diffs{display:grid;gap:26px;padding-top:34px}
.gl-diff{display:flex;gap:18px;padding-bottom:22px;border-bottom:1px solid var(--line)}.gl-diff span{font-family:var(--fh);color:var(--p);font-size:1.1rem}
.gl-diff strong{font-weight:600}.gl-diff p{color:var(--mu);font-size:.93rem}
.gl-rev{display:flex;flex-wrap:wrap;align-items:center;gap:34px;padding:34px 0;border-block:1px solid var(--line)}
.gl-rev>div{flex:1;min-width:220px}.gl-rev p{color:var(--mu);font-size:.93rem}.gl-score{font-size:4.6rem;line-height:1;color:var(--p)}
.gl-loc{display:grid;grid-template-columns:.8fr 1.2fr;gap:60px;align-items:center}.gl-loc.solo{grid-template-columns:1fr;max-width:680px}
.gl-addr{font-family:var(--fh);font-size:1.4rem;margin-top:16px;line-height:1.35}.gl-mu{color:var(--mu);margin:12px 0 26px}
.gl-map{min-height:380px;overflow:hidden;filter:grayscale(1) sepia(.15)}.gl-map-f{width:100%;height:100%;min-height:380px;border:0}
.gl-cta{padding:120px 0;background:var(--ink);color:var(--bg);text-align:center}
.gl-cta h2{font-size:clamp(2.2rem,5vw,4.2rem);line-height:1.02}.gl-cta p{color:rgba(251,250,247,.7);max-width:48ch;margin:18px auto 0}
.gl-cta .gl-actions{justify-content:center}
.gl-foot{background:var(--ink);color:rgba(251,250,247,.6);padding:26px 0;font-size:.84rem;border-top:1px solid rgba(251,250,247,.12)}.gl-foot-in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px}.gl-foot strong{color:var(--bg);font-weight:500}
@media (max-width:900px){.gl-top nav{display:none}.gl-hero{flex-direction:column;align-items:stretch;min-height:auto}.gl-hero-photo{position:relative;width:100%;height:56vh}.gl-hero-photo::after{background:linear-gradient(0deg,var(--bg) 0%,rgba(251,250,247,0) 35%)}.gl-hero-in{min-height:auto;padding:10px 0 40px}.gl-copy,.gl-caption{max-width:none}.gl-about,.gl-loc{grid-template-columns:1fr;gap:36px}.gl-sec{padding:70px 0}}
`
}
