import type { SiteDoc } from '../types'
import {
  contactLinks, ctaButton, esc, filled, fmtRating, h1Class, headline, icon, mapEmbed, navLinks, nn, pageShell, parts, photoImg, routeUrl, safeHref, sceneAttrs, stars, themeVars,
} from '../shared'

/**
 * Layout "Manchete Bold" (id: manchete):
 * Pôster tipográfico neo-brutalista: letras gigantes, bordas grossas, sombras sólidas,
 * letreiros rolantes de serviços que aceleram com o scroll e faixas diagonais em Canvas.
 */
export function renderManchete(doc: SiteDoc): string {
  const P = parts(doc)
  const svcs = P.services ? filled(P.services.props.items) : []
  const tickerItems = [...svcs.map((s) => s.title), P.city].filter(Boolean) as string[]
  const ticker = (dir: 'l' | 'r') => {
    const items = tickerItems.length ? tickerItems : [P.name]
    const row = items.map((t) => `<span>${esc(t)}</span><i>✦</i>`).join('')
    return `<div class="mc-tick${dir === 'r' ? ' alt' : ''}" aria-hidden="true"><div class="mc-track" data-dir="${dir}">${row}${row}${row}${row}</div></div>`
  }
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="mc-top"><div class="mc-wrap mc-top-in">
      <a class="mc-logo" href="#inicio">${esc(P.header.props.name)}</a>
      <nav aria-label="Navegação principal">${navLinks(P)}</nav>
      ${ctaButton(doc, P.header.props.cta_label, 'mc-btn pri sm', false)}
    </div></header>`)
  }

  if (P.hero) {
    out.push(`<section id="inicio" class="mc-hero" ${sceneAttrs('manchete', P)}>
      <canvas class="fx" aria-hidden="true"></canvas>
      <div class="mc-wrap mc-hero-in">
        <div class="mc-meta m-in"><span>${esc(P.hero.props.eyebrow)}</span><span>${esc(P.city || 'Atendimento local')}</span></div>
        <h1${h1Class(P.hero.props.headline)}>${headline(P.hero.props.headline)}</h1>
        <div class="mc-row">
          <p class="mc-lead m-in">${esc(P.hero.props.subheadline)}</p>
          <div class="mc-actions m-in">
            ${ctaButton(doc, P.hero.props.cta_label, 'mc-btn pri lg')}
            ${P.services ? `<a class="mc-btn lg" href="#servicos">${esc(P.services.props.title)}</a>` : ''}
          </div>
        </div>
        ${P.reviews ? `<div class="mc-stamp m-in" aria-label="Nota no Google"><b>${esc(fmtRating(P.reviews.props.rating))}</b><span>★ Google</span></div>` : ''}
      </div>
    </section>`)
    out.push(ticker('l'))
  }

  if (P.services) {
    out.push(`<section id="servicos" class="mc-sec"><div class="mc-wrap">
      <div class="mc-head rv"><h2>${esc(P.services.props.title)}</h2><p>${esc(P.services.props.intro)}</p></div>
      <div class="mc-list stg">${svcs
        .map((i, k) => `<article class="mc-item"><span class="mc-n">${nn(k)}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p><span class="mc-arr">${icon('arrow')}</span></article>`)
        .join('')}</div>
    </div></section>`)
  }

  if (P.about || P.diffs) {
    out.push(`<section${P.about ? ' id="sobre"' : ''} class="mc-sec mc-ink"><div class="mc-wrap mc-about">
      <div class="mc-photo rv">${photoImg(P.media.hero, P.media.alt)}</div>
      <div class="rv">
        <h2>${esc(P.about?.props.title ?? 'Sobre')}</h2>
        ${P.about ? `<p class="mc-text">${esc(P.about.props.text)}</p>` : ''}
        ${
          P.diffs
            ? `<div class="mc-diffs">${filled(P.diffs.props.items)
                .map((d) => `<div class="mc-diff"><strong>${esc(d.title)}</strong><p>${esc(d.text)}</p></div>`)
                .join('')}</div>`
            : ''
        }
      </div>
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="mc-sec mc-tight"><div class="mc-wrap"><div class="mc-rev rv">
      <span class="mc-giant">${esc(fmtRating(P.reviews.props.rating))}</span>
      <div><span class="stars">${stars(P.reviews.props.rating)}</span><h3>${esc(P.reviews.props.title)}</h3><p>${esc(P.reviews.props.count)} avaliações · ${esc(P.reviews.props.text)}</p></div>
      ${href ? `<a class="mc-btn" href="${esc(href)}" target="_blank" rel="noopener">Ver no Google ${icon('external')}</a>` : ''}
    </div></div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? `<div class="mc-map rv">${mapEmbed(P.loc.props.address, 'mc-map-f')}</div>` : ''
    out.push(`<section id="localizacao" class="mc-sec"><div class="mc-wrap mc-loc${map ? '' : ' solo'}">
      <div class="mc-box rv">
        <h2>${esc(P.loc.props.title)}</h2>
        <p class="mc-addr">${icon('pin')}<span>${esc(P.loc.props.address)}</span></p>
        <p class="mc-mu">${esc(P.loc.props.hours_note)}</p>
        <a class="mc-btn" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Abrir rota ${icon('external')}</a>
      </div>${map}
    </div></section>`)
  }

  if (P.contact) {
    out.push(ticker('r'))
    out.push(`<section id="contato" class="mc-cta"><div class="mc-wrap rv">
      <h2>${esc(P.contact.props.title)}</h2><p>${esc(P.contact.props.text)}</p>
      <div class="mc-actions">${contactLinks(P.contact, { main: 'mc-btn pri lg', alt: 'mc-btn lg' })}</div>
    </div></section>`)
  }

  if (P.footer) {
    out.push(`<footer class="mc-foot"><div class="mc-wrap mc-foot-in"><strong>${esc(P.footer.props.name)}</strong><span>${esc(P.footer.props.text)}</span></div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'), '400;500;600;700;800')
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--bg:#f3efe6;--ink:#111;--mu:#4a4740;--b:3px solid #111;--sh:6px 6px 0 #111;--hl-bg:var(--a)}
body{font-family:var(--fb);background:var(--bg);color:var(--ink);line-height:1.55}
h1,h2,h3,.mc-giant,.mc-logo{font-family:var(--fh);letter-spacing:-.04em}
.mc-wrap{width:min(1240px,100% - 40px);margin-inline:auto;position:relative;z-index:2}
.mc-top{position:sticky;top:0;z-index:40;background:var(--bg);border-bottom:var(--b)}
.mc-top-in{display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:70px}
.mc-logo{font-weight:800;font-size:1.2rem;text-transform:uppercase;max-width:360px;line-height:1.1}
.mc-top nav{display:flex;gap:4px}.mc-top nav a{padding:6px 12px;border:2px solid transparent;border-radius:999px;font-weight:600;font-size:.88rem}.mc-top nav a:hover{border-color:#111}
.mc-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:46px;padding:0 20px;border:var(--b);border-radius:12px;background:#fff;color:#111;font-weight:700;font-size:.92rem;box-shadow:4px 4px 0 #111;transition:transform .15s,box-shadow .15s;white-space:nowrap}
.mc-btn:hover{transform:translate(-2px,-2px);box-shadow:var(--sh)}.mc-btn:active{transform:translate(3px,3px);box-shadow:1px 1px 0 #111}
.mc-btn.sm{height:40px;padding:0 16px;font-size:.85rem}.mc-btn.lg{height:56px;padding:0 28px;font-size:1rem}
.mc-btn.pri{background:var(--p);color:var(--pt)}
.mc-hero{position:relative;overflow:hidden;padding:56px 0 64px;border-bottom:var(--b)}
.mc-hero .fx{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}
.mc-meta{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;padding-bottom:14px;border-bottom:2px solid #111;font-family:"JetBrains Mono",monospace;font-size:.8rem;text-transform:uppercase;letter-spacing:.08em}
.mc-hero h1{margin-top:28px;font-size:clamp(3rem,9vw,8.4rem);line-height:.9;font-weight:800;text-transform:uppercase;max-width:none}
.mc-hero h1.h-long{font-size:clamp(2.4rem,6.4vw,5.8rem)!important;max-width:none!important;line-height:.95!important}
.mc-hero h1 em{font-style:normal;color:var(--p);-webkit-text-stroke:0}
.mc-row{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:24px;margin-top:34px}
.mc-lead{max-width:46ch;font-size:1.15rem;font-weight:500}
.mc-actions{display:flex;flex-wrap:wrap;gap:14px}
.mc-stamp{position:absolute;right:0;top:70px;width:128px;height:128px;border-radius:50%;background:var(--a);color:#111;border:var(--b);display:grid;place-content:center;text-align:center;transform:rotate(12deg);box-shadow:var(--sh);animation:mc-spin 18s linear infinite}
.mc-stamp b{font-family:var(--fh);font-size:2.4rem;line-height:1}.mc-stamp span{font-size:.75rem;font-weight:700;text-transform:uppercase}
@keyframes mc-spin{to{transform:rotate(372deg)}}
.mc-tick{overflow:hidden;background:var(--p);color:var(--pt);border-bottom:var(--b);padding:14px 0;white-space:nowrap}
.mc-tick.alt{background:#111;color:var(--bg);border-top:var(--b)}
.mc-track{display:inline-flex;gap:28px;align-items:center;will-change:transform;font-family:var(--fh);font-weight:800;font-size:clamp(1.3rem,2.6vw,2rem);text-transform:uppercase;letter-spacing:-.02em}
.mc-track i{font-style:normal;color:var(--a)}
.mc-sec{padding:90px 0}.mc-tight{padding:40px 0}
.mc-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:40px}
.mc-sec h2{font-size:clamp(2.2rem,5vw,4.2rem);line-height:.95;font-weight:800;text-transform:uppercase}
.mc-head p{max-width:42ch;color:var(--mu);font-weight:500}
.mc-list{border-top:var(--b)}
.mc-item{display:grid;grid-template-columns:70px 1fr 1.2fr 40px;gap:20px;align-items:center;padding:26px 6px;border-bottom:var(--b);transition:background .2s,padding .2s}
.mc-item:hover{background:var(--a);padding-left:18px}
.mc-n{font-family:"JetBrains Mono",monospace;font-weight:500}.mc-item h3{font-size:clamp(1.3rem,2.4vw,1.9rem);text-transform:uppercase;line-height:1}.mc-item p{color:var(--mu)}
.mc-arr .ic{width:26px;height:26px;transition:transform .2s}.mc-item:hover .mc-arr .ic{transform:rotate(-45deg)}
.mc-ink{background:#111;color:var(--bg)}
.mc-about{display:grid;grid-template-columns:.9fr 1.1fr;gap:50px;align-items:center}
.mc-photo{border:3px solid var(--bg);border-radius:18px;overflow:hidden;aspect-ratio:1;box-shadow:10px 10px 0 var(--p);background:var(--p)}
.mc-photo img{width:100%;height:100%;object-fit:cover;filter:grayscale(.15) contrast(1.05)}
.mc-text{margin-top:18px;font-size:1.1rem;opacity:.85;line-height:1.7}
.mc-diffs{display:grid;gap:12px;margin-top:26px}
.mc-diff{padding:16px 18px;border:2px solid rgba(243,239,230,.35);border-radius:14px}.mc-diff p{opacity:.7;font-size:.92rem}
.mc-rev{display:flex;flex-wrap:wrap;align-items:center;gap:26px;padding:30px;border:var(--b);border-radius:20px;background:#fff;box-shadow:var(--sh)}
.mc-rev>div{flex:1;min-width:220px}.mc-rev p{color:var(--mu)}
.mc-giant{font-size:5rem;font-weight:800;line-height:.9;color:var(--p)}
.mc-loc{display:grid;grid-template-columns:1fr 1fr;gap:20px}.mc-loc.solo{grid-template-columns:1fr;max-width:720px}
.mc-box{padding:36px;border:var(--b);border-radius:20px;background:#fff;box-shadow:var(--sh);display:flex;flex-direction:column;align-items:flex-start}
.mc-box h2{font-size:clamp(1.8rem,3.4vw,2.6rem)}
.mc-addr{display:flex;gap:10px;margin-top:16px;font-weight:600}.mc-addr .ic{margin-top:4px}.mc-mu{color:var(--mu);margin:10px 0 22px}
.mc-map{border:var(--b);border-radius:20px;overflow:hidden;min-height:340px;box-shadow:var(--sh)}.mc-map-f{width:100%;height:100%;min-height:340px;border:0;filter:grayscale(1) contrast(1.1)}
.mc-cta{padding:100px 0;text-align:center}.mc-cta h2{font-size:clamp(2.4rem,6vw,5rem);line-height:.92;font-weight:800;text-transform:uppercase}
.mc-cta p{max-width:50ch;margin:18px auto 0;font-size:1.1rem;color:var(--mu)}.mc-cta .mc-actions{justify-content:center;margin-top:30px}
.mc-foot{border-top:var(--b);padding:26px 0;font-size:.88rem}.mc-foot-in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px}
@media (max-width:900px){.mc-top nav{display:none}.mc-about,.mc-loc{grid-template-columns:1fr}.mc-item{grid-template-columns:44px 1fr;row-gap:6px}.mc-item p{grid-column:2}.mc-arr{display:none}.mc-stamp{width:92px;height:92px;top:auto;bottom:20px;right:10px}.mc-stamp b{font-size:1.6rem}.mc-sec{padding:64px 0}}
@media (prefers-reduced-motion:reduce){.mc-stamp{animation:none}}
`
}
