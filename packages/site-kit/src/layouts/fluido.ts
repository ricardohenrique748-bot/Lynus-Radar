import type { SiteDoc } from '../types'
import {
  contactLinks, ctaButton, esc, filled, fmtRating, h1Class, headline, icon, mapEmbed, navLinks, nn, pageShell, parts, photoImg, routeUrl, safeHref, sceneAttrs, stars, themeVars,
} from '../shared'

/**
 * Layout "Aurora Fluida" (id: fluido):
 * Gradiente líquido em tela cheia que segue o cursor, título centralizado enorme,
 * painel de vidro com resposta em flip 3D e seções em cartões translúcidos.
 */
export function renderFluido(doc: SiteDoc): string {
  const P = parts(doc)
  const svcs = P.services ? filled(P.services.props.items) : []
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="au-top"><div class="au-wrap au-top-in">
      <a class="au-logo" href="#inicio"><span class="au-orb"></span>${esc(P.header.props.name)}</a>
      <nav aria-label="Navegação principal">${navLinks(P)}</nav>
      ${ctaButton(doc, P.header.props.cta_label, 'au-btn glow sm', false)}
    </div></header>`)
  }

  if (P.hero) {
    out.push(`<section id="inicio" class="au-hero" ${sceneAttrs('aurora', P)}>
      <canvas class="fx" aria-hidden="true"></canvas>
      <div class="au-noise" aria-hidden="true"></div>
      <div class="au-wrap au-center">
        <span class="au-pill m-in"><i></i>${esc(P.hero.props.eyebrow)}</span>
        <h1${h1Class(P.hero.props.headline)}>${headline(P.hero.props.headline)}</h1>
        <p class="au-lead m-in">${esc(P.hero.props.subheadline)}</p>
        <div class="au-actions m-in">
          ${ctaButton(doc, P.hero.props.cta_label, 'au-btn glow lg')}
          ${P.services ? `<a class="au-btn glass lg" href="#servicos">${esc(P.services.props.title)}</a>` : ''}
        </div>
        <div class="au-dock m-in">
          ${P.reviews ? `<span class="au-dock-i"><span class="stars">${stars(P.reviews.props.rating)}</span><b>${esc(fmtRating(P.reviews.props.rating))}</b> no Google</span>` : ''}
          ${P.city ? `<span class="au-dock-i">${icon('pin')}${esc(P.city)}</span>` : ''}
          <span class="tbox dark-box au-chip"><span class="tg brand">Online</span>Atendimento pelo WhatsApp</span>
        </div>
      </div>
    </section>`)
  }

  if (P.services) {
    out.push(`<section id="servicos" class="au-sec"><div class="au-wrap">
      <div class="au-head rv"><span class="au-lbl">${esc(P.services.props.title)}</span><h2>${esc(P.services.props.intro)}</h2></div>
      <div class="au-grid stg">${svcs
        .map((i, k) => `<article class="au-card spot-card"><span class="au-num">${nn(k)}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></article>`)
        .join('')}</div>
    </div></section>`)
  }

  if (P.about || P.diffs) {
    out.push(`<section${P.about ? ' id="sobre"' : ''} class="au-sec"><div class="au-wrap au-about">
      <div class="au-photo rv" data-parallax="24">${photoImg(P.media.hero, P.media.alt)}</div>
      <div class="rv">
        <span class="au-lbl">${esc(P.about?.props.title ?? 'Sobre')}</span>
        <h2>${esc(P.name)}</h2>
        ${P.about ? `<p class="au-text">${esc(P.about.props.text)}</p>` : ''}
        ${
          P.diffs
            ? `<ul class="au-diffs">${filled(P.diffs.props.items)
                .map((d) => `<li><span class="au-ck">${icon('check')}</span><div><strong>${esc(d.title)}</strong><p>${esc(d.text)}</p></div></li>`)
                .join('')}</ul>`
            : ''
        }
      </div>
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="au-sec au-tight"><div class="au-wrap"><div class="au-rev rv">
      <div class="au-big">${esc(fmtRating(P.reviews.props.rating))}</div>
      <div class="au-rev-t"><span class="stars">${stars(P.reviews.props.rating)}</span><h3>${esc(P.reviews.props.title)}</h3><p>${esc(P.reviews.props.count)} avaliações · ${esc(P.reviews.props.text)}</p></div>
      ${href ? `<a class="au-btn glass" href="${esc(href)}" target="_blank" rel="noopener">Ver no Google ${icon('external')}</a>` : ''}
    </div></div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? `<div class="au-map rv">${mapEmbed(P.loc.props.address, 'au-map-f')}</div>` : ''
    out.push(`<section id="localizacao" class="au-sec"><div class="au-wrap au-loc${map ? '' : ' solo'}">
      <div class="au-glass rv">
        <span class="au-lbl">Localização</span><h2>${esc(P.loc.props.title)}</h2>
        <p class="au-addr">${icon('pin')}<span>${esc(P.loc.props.address)}</span></p>
        <p class="au-mu">${esc(P.loc.props.hours_note)}</p>
        <a class="au-btn glass" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Abrir rota ${icon('external')}</a>
      </div>${map}
    </div></section>`)
  }

  if (P.contact) {
    out.push(`<section id="contato" class="au-sec"><div class="au-wrap"><div class="au-cta rv">
      <h2>${esc(P.contact.props.title)}</h2><p>${esc(P.contact.props.text)}</p>
      <div class="au-actions">${contactLinks(P.contact, { main: 'au-btn glow lg', alt: 'au-btn glass lg' })}</div>
    </div></div></section>`)
  }

  if (P.footer) {
    out.push(`<footer class="au-foot"><div class="au-wrap au-foot-in"><strong>${esc(P.footer.props.name)}</strong><span>${esc(P.footer.props.text)}</span></div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'))
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--bg:#07080c;--ink:#f3f4f7;--mu:rgba(243,244,247,.66);--line:rgba(255,255,255,.1);--gl:rgba(255,255,255,.055);--hl-bg:rgba(var(--ac2),.4)}
body{font-family:var(--fb);background:var(--bg);color:var(--ink);line-height:1.6}
h1,h2,h3,.au-big{font-family:var(--fh);letter-spacing:-.035em}
.au-wrap{width:min(1160px,100% - 40px);margin-inline:auto;position:relative;z-index:2}
.au-top{position:fixed;inset:14px 0 auto;z-index:40}
.au-top-in{display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:60px;padding:8px 10px 8px 18px;border-radius:999px;background:rgba(10,12,18,.55);backdrop-filter:blur(18px);border:1px solid var(--line)}
.au-logo{display:inline-flex;align-items:center;gap:10px;font-weight:700;max-width:320px;line-height:1.2}
.au-orb{width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 30% 30%,#fff,var(--a) 45%,var(--p));box-shadow:0 0 18px rgba(var(--ac2),.8);flex:none}
.au-top nav{display:flex;gap:24px;font-size:.88rem;color:var(--mu)}.au-top nav a:hover{color:#fff}
.au-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 20px;border-radius:999px;font-weight:600;font-size:.9rem;white-space:nowrap;transition:transform .2s,box-shadow .3s}
.au-btn:hover{transform:translateY(-2px)}
.au-btn.sm{height:42px}.au-btn.lg{height:52px;padding:0 28px;font-size:.96rem}
.au-btn.glow{background:linear-gradient(135deg,var(--a),var(--p));color:#fff;box-shadow:0 0 0 1px rgba(255,255,255,.18) inset,0 14px 40px -10px rgba(var(--ac2),.75)}
.au-btn.glow:hover{box-shadow:0 0 0 1px rgba(255,255,255,.3) inset,0 18px 50px -8px rgba(var(--ac2),.95)}
.au-btn.glass{background:var(--gl);border:1px solid var(--line);color:#fff;backdrop-filter:blur(10px)}
.au-hero{position:relative;min-height:100vh;display:grid;place-items:center;padding:130px 0 90px;overflow:hidden;background:radial-gradient(ellipse at 50% 120%,rgba(var(--ac),.35),transparent 60%),var(--bg)}
.au-hero .fx{position:absolute;inset:0;width:100%;height:100%;z-index:0;filter:blur(30px);opacity:.95}
.au-noise{position:absolute;inset:0;z-index:1;opacity:.08;background-image:radial-gradient(rgba(255,255,255,.7) 1px,transparent 1px);background-size:3px 3px;mix-blend-mode:overlay}
.au-center{text-align:center;display:flex;flex-direction:column;align-items:center}
.au-pill{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;background:var(--gl);border:1px solid var(--line);backdrop-filter:blur(10px);font-size:.8rem;color:var(--mu)}
.au-pill i{width:7px;height:7px;border-radius:50%;background:#4ade80;box-shadow:0 0 10px #4ade80}
.au-hero h1{margin-top:22px;font-size:clamp(2.6rem,6.4vw,5.4rem);line-height:.98;font-weight:700;max-width:16ch;text-wrap:balance}
.au-hero h1 em{font-style:normal}
.au-hero h1 em .w{background:linear-gradient(120deg,#fff 0%,var(--a) 55%,#fff 110%);-webkit-background-clip:text;background-clip:text;color:transparent;padding-bottom:.06em}
.au-lead{margin-top:22px;font-size:1.12rem;color:var(--mu);max-width:56ch}
.au-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px;justify-content:center}
.au-dock{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;margin-top:46px}
.au-dock-i{display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 14px;border-radius:12px;background:var(--gl);border:1px solid var(--line);font-size:.85rem;color:var(--mu)}.au-dock-i b{color:#fff}
.au-sec{padding:96px 0;position:relative}.au-tight{padding:30px 0}
.au-lbl{display:inline-block;font-size:.76rem;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--a);margin-bottom:10px}
.au-head{max-width:640px;margin:0 auto 44px;text-align:center}.au-sec h2{font-size:clamp(1.9rem,3.4vw,2.8rem);line-height:1.1}
.au-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px}
.au-card{padding:30px;border-radius:22px;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02));border:1px solid var(--line);transition:transform .3s,border-color .3s}
.au-card:hover{transform:translateY(-5px);border-color:rgba(var(--ac2),.5)}
.au-num{font-family:"JetBrains Mono",monospace;font-size:.75rem;color:var(--a)}
.au-card h3{font-size:1.25rem;margin:18px 0 8px}.au-card p{color:var(--mu);font-size:.95rem}
.au-about{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center}
.au-photo{border-radius:28px;overflow:hidden;aspect-ratio:4/5;border:1px solid var(--line);background:linear-gradient(135deg,rgba(var(--ac),.4),rgba(var(--ac2),.2))}
.au-photo img{width:100%;height:100%;object-fit:cover}
.au-text{margin-top:14px;color:var(--mu);font-size:1.05rem;line-height:1.75}
.au-diffs{list-style:none;display:grid;gap:14px;margin-top:26px}
.au-diffs li{display:flex;gap:12px;padding:16px;border-radius:16px;background:var(--gl);border:1px solid var(--line)}
.au-ck{width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,var(--a),var(--p));display:grid;place-items:center;flex:none}
.au-diffs p{color:var(--mu);font-size:.9rem}
.au-rev{display:flex;flex-wrap:wrap;align-items:center;gap:28px;padding:34px 40px;border-radius:26px;background:var(--gl);border:1px solid var(--line)}
.au-big{font-size:4rem;font-weight:700;line-height:1;background:linear-gradient(135deg,#fff,var(--a));-webkit-background-clip:text;background-clip:text;color:transparent}
.au-rev-t{flex:1;min-width:220px}.au-rev-t p{color:var(--mu);font-size:.92rem}
.au-loc{display:grid;grid-template-columns:.9fr 1.1fr;gap:16px}.au-loc.solo{grid-template-columns:1fr;max-width:680px;margin-inline:auto}
.au-glass{padding:40px;border-radius:26px;background:var(--gl);border:1px solid var(--line);display:flex;flex-direction:column;align-items:flex-start}
.au-addr{display:flex;gap:10px;margin-top:14px;font-weight:500}.au-addr .ic{color:var(--a);margin-top:4px}.au-mu{color:var(--mu);font-size:.92rem;margin:10px 0 22px}
.au-map{border-radius:26px;overflow:hidden;min-height:340px;border:1px solid var(--line)}.au-map-f{width:100%;height:100%;min-height:340px;border:0;filter:invert(.9) hue-rotate(180deg) saturate(.6)}
.au-cta{text-align:center;padding:70px 30px;border-radius:34px;background:radial-gradient(ellipse at 50% 0,rgba(var(--ac2),.45),transparent 70%),linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.02));border:1px solid var(--line)}
.au-cta p{color:var(--mu);max-width:50ch;margin:12px auto 0}
.au-foot{padding:30px 0;border-top:1px solid var(--line);font-size:.86rem;color:var(--mu)}.au-foot-in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px}.au-foot strong{color:#fff}
@media (max-width:900px){.au-top nav{display:none}.au-about,.au-loc{grid-template-columns:1fr}.au-sec{padding:64px 0}.au-hero{min-height:auto}}
`
}
