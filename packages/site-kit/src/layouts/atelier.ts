import type { SiteDoc } from '../types'
import {
  atmosphereMarkup, contactLinks, ctaButton, esc, filled, fmtRating, h1Class, headline, icon, mapEmbed, navLinks, nn, pageShell, parts, photoImg, routeUrl, safeHref, sceneAttrs, stars, themeVars,
} from '../shared'

/**
 * Layout "Baralho 3D" (id: atelier):
 * Composição quente contemporânea com baralho interativo de cartas em física de mola no Motion 14
 * (clicável e automático) sobre fitas fluidas desenhadas em Canvas 2D.
 */
export function renderAtelier(doc: SiteDoc): string {
  const P = parts(doc)
  const svcs = P.services ? filled(P.services.props.items) : []
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="dk-top"><div class="dk-wrap dk-top-in">
      <a class="dk-logo" href="#inicio">${esc(P.header.props.name)}</a>
      <nav aria-label="Navegação principal">${navLinks(P)}</nav>
      ${ctaButton(doc, P.header.props.cta_label, 'dk-btn pri sm', false)}
    </div></header>`)
  }

  if (P.hero) {
    const deckCards = [
      `<div class="dk-card dk-photo-card">${photoImg(P.media.hero, P.media.alt)}<div class="dk-card-overlay"><span class="tg route">${esc(P.city || 'Presencial')}</span><h3>${esc(P.name)}</h3><p>${esc(P.hero.props.eyebrow)}</p></div></div>`,
      ...svcs.slice(0, 3).map(
        (s, k) => `<div class="dk-card dk-svc-card"><div class="dk-card-head"><span class="dk-tag">${nn(k)} · ${esc(P.services?.props.title ?? 'Serviço')}</span><span class="dk-hint">clique p/ passar</span></div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>${P.reviews ? `<div class="dk-card-foot"><span class="stars">${stars(P.reviews.props.rating)}</span> <strong>${esc(fmtRating(P.reviews.props.rating))}</strong></div>` : ''}</div>`,
      ),
    ]

    out.push(`<section id="inicio" class="dk-hero" ${sceneAttrs('camadas', P)}>
      ${atmosphereMarkup('dk')}
      <canvas class="fx" aria-hidden="true"></canvas>
      <div class="dk-wrap dk-hero-grid">
        <div>
          <span class="dk-kick m-in"><i></i>${esc(P.hero.props.eyebrow)}</span>
          <h1${h1Class(P.hero.props.headline)}>${headline(P.hero.props.headline)}</h1>
          <p class="dk-lead m-in">${esc(P.hero.props.subheadline)}</p>
          <div class="dk-actions m-in">
            ${ctaButton(doc, P.hero.props.cta_label, 'dk-btn pri lg')}
            ${P.services ? `<a class="dk-btn lg" href="#servicos">${esc(P.services.props.title)}</a>` : ''}
          </div>
          ${P.reviews ? `<p class="dk-trust m-in"><span class="stars">${stars(P.reviews.props.rating)}</span> <strong>${esc(fmtRating(P.reviews.props.rating))}</strong> · ${esc(P.reviews.props.count)} avaliações no Google</p>` : ''}
        </div>

        <div class="dk-deck-wrap m-in" title="Clique para alternar os cartões">
          <div class="dk-deck">${deckCards.join('')}</div>
        </div>
      </div>
    </section>`)
  }

  if (P.about) {
    out.push(`<section id="sobre" class="dk-sec"><div class="dk-wrap dk-about">
      <div class="dk-subphoto rv" data-parallax="22">${photoImg(P.media.secondary, P.media.alt, false)}</div>
      <div class="rv">
        <span class="dk-label">${esc(P.about.props.title)}</span>
        <h2>${esc(P.name)}</h2>
        <p class="dk-statement">${esc(P.about.props.text)}</p>
      </div>
    </div></section>`)
  }

  if (P.services) {
    out.push(`<section id="servicos" class="dk-sec dk-paper"><div class="dk-wrap">
      <div class="dk-head rv"><span class="dk-label">${esc(P.services.props.title)}</span><h2>${esc(P.services.props.intro)}</h2></div>
      <div class="dk-grid stg">${svcs
        .map(
          (i, k) => `<article class="dk-item spot-card">
            <span class="dk-num">${nn(k)}</span>
            <h3>${esc(i.title)}</h3>
            <p>${esc(i.text)}</p>
          </article>`,
        )
        .join('')}</div>
    </div></section>`)
  }

  if (P.diffs) {
    out.push(`<section class="dk-sec"><div class="dk-wrap">
      <div class="dk-head rv"><span class="dk-label">Diferenciais</span><h2>${esc(P.diffs.props.title)}</h2></div>
      <div class="dk-diffs stg">${filled(P.diffs.props.items)
        .map((i) => `<div class="dk-diff"><span class="dk-ck">${icon('check')}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div>`)
        .join('')}</div>
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="dk-sec dk-paper dk-compact"><div class="dk-wrap"><div class="dk-rev rv">
      <div class="dk-score"><span class="dk-score-n">${esc(fmtRating(P.reviews.props.rating))}</span><div><span class="stars">${stars(P.reviews.props.rating)}</span><small>${esc(P.reviews.props.count)} avaliações</small></div></div>
      <div class="dk-rev-copy"><h3>${esc(P.reviews.props.title)}</h3><p>${esc(P.reviews.props.text)}</p></div>
      ${href ? `<a class="dk-btn" href="${esc(href)}" target="_blank" rel="noopener">Ver no Google ${icon('external')}</a>` : ''}
    </div></div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? `<div class="dk-map-box rv">${mapEmbed(P.loc.props.address, 'dk-map')}</div>` : ''
    out.push(`<section id="localizacao" class="dk-sec"><div class="dk-wrap dk-loc${map ? '' : ' solo'}">
      <div class="dk-loc-card rv">
        <span class="dk-label">Onde estamos</span>
        <h2>${esc(P.loc.props.title)}</h2>
        <p class="dk-addr">${icon('pin')}<span>${esc(P.loc.props.address)}</span></p>
        <p class="dk-muted">${esc(P.loc.props.hours_note)}</p>
        <a class="dk-btn" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Abrir rota ${icon('external')}</a>
      </div>
      ${map}
    </div></section>`)
  }

  if (P.contact) {
    out.push(`<section id="contato" class="dk-cta"><div class="dk-wrap dk-cta-in rv">
      <span class="dk-label light">Contato</span>
      <h2>${esc(P.contact.props.title)}</h2>
      <p class="dk-cta-lead">${esc(P.contact.props.text)}</p>
      <div class="dk-actions center">${contactLinks(P.contact, { main: 'dk-btn white lg', alt: 'dk-btn line lg' })}</div>
    </div></section>`)
  }

  if (P.footer) {
    out.push(`<footer class="dk-foot"><div class="dk-wrap dk-foot-in"><strong>${esc(P.footer.props.name)}</strong><span>${esc(P.footer.props.text)}</span></div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'))
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--stone:#f7f3ec;--ink:#211d1a;--mu:#675e56;--line:rgba(33,29,26,.1);--hl-bg:rgba(var(--ac),.16)}
body{font-family:var(--fb);background:var(--stone);color:var(--ink);font-size:16px;line-height:1.64}
h1,h2,.dk-logo,.dk-score-n{font-family:"Source Serif 4",var(--fh),Georgia,serif;font-weight:400;letter-spacing:-.02em}
.dk-wrap{width:min(1160px,100% - 44px);margin-inline:auto;position:relative;z-index:2}
.dk-top{position:sticky;top:0;z-index:40;background:rgba(247,243,236,.88);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.dk-top-in{display:flex;align-items:center;justify-content:space-between;gap:20px;min-height:72px;padding:10px 0}
.dk-logo{font-size:1.22rem;font-weight:500;max-width:340px;line-height:1.2}
.dk-top nav{display:flex;gap:28px;font-size:.88rem;color:var(--mu)}.dk-top nav a:hover{color:var(--ink)}
.dk-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:42px;padding:0 20px;border-radius:12px;border:1px solid rgba(33,29,26,.14);background:rgba(255,255,255,.85);color:var(--ink);font-size:.9rem;font-weight:500;transition:transform .24s,background .2s;white-space:nowrap}
.dk-btn:hover{background:#fff;transform:translateY(-1px)}
.dk-btn.sm{height:38px;padding:0 16px;font-size:.86rem}.dk-btn.lg{height:48px;padding:0 26px;font-size:.95rem;font-weight:600}
.dk-btn.pri{border-color:transparent;background:var(--p);color:var(--pt);box-shadow:0 14px 28px -12px rgba(var(--ac),.7)}
.dk-btn.white{background:#fff;color:var(--ink);border-color:#fff}.dk-btn.line{background:transparent;color:#fff;border-color:rgba(255,255,255,.35)}
.dk-hero{position:relative;overflow:hidden;padding:74px 0 92px;border-bottom:1px solid var(--line)}
.dk-hero .fx{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}
.dk-hero-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:56px;align-items:center}
.dk-kick{display:inline-flex;align-items:center;gap:9px;font-family:"JetBrains Mono",monospace;font-size:.74rem;text-transform:uppercase;letter-spacing:.14em;color:var(--p)}
.dk-kick i{width:7px;height:7px;border-radius:50%;background:var(--p);box-shadow:0 0 0 4px rgba(var(--ac),.16)}
.dk-hero h1{margin-top:16px;font-size:clamp(2.35rem,4.6vw,3.9rem);line-height:1.08}
.dk-hero h1 em{font-style:italic;color:var(--p)}
.dk-lead{margin-top:18px;font-size:1.06rem;color:var(--mu);max-width:48ch}
.dk-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}.dk-actions.center{justify-content:center}
.dk-trust{display:inline-flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:24px;font-size:.88rem;color:var(--mu)}.dk-trust strong{color:var(--ink)}
/* Baralho 3D interativo */
.dk-deck-wrap{position:relative;height:400px;cursor:pointer}
.dk-deck{position:relative;width:100%;height:350px}
.dk-card{position:absolute;inset:0;border-radius:22px;overflow:hidden;border:1px solid rgba(33,29,26,.1);box-shadow:0 26px 56px -26px rgba(33,29,26,.34);background:#fff;transform-origin:50% 80%}
.dk-card:nth-child(1){z-index:4}.dk-card:nth-child(2){z-index:3;transform:translateY(16px) scale(.945) rotate(2deg)}.dk-card:nth-child(3){z-index:2;transform:translateY(32px) scale(.89) rotate(-2deg)}.dk-card:nth-child(4){z-index:1;transform:translateY(46px) scale(.84)}
.dk-photo-card{background:linear-gradient(135deg,rgba(var(--ac),.28),rgba(var(--ac2),.18))}
.dk-photo-card img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.dk-card-overlay{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,12,10,.06) 25%,rgba(15,12,10,.78) 100%);display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;padding:28px;color:#fff;gap:8px}
.dk-card-overlay h3{font-family:"Source Serif 4",Georgia,serif;font-size:1.6rem;font-weight:500;line-height:1.15}.dk-card-overlay p{font-size:.9rem;opacity:.85}
.dk-svc-card{padding:32px;display:flex;flex-direction:column;justify-content:space-between;background:#fff}
.dk-card-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.dk-tag{font-family:"JetBrains Mono",monospace;font-size:.72rem;text-transform:uppercase;letter-spacing:.1em;color:var(--p);padding:4px 10px;border-radius:999px;background:rgba(var(--ac),.1)}
.dk-hint{font-size:.74rem;color:var(--mu)}
.dk-svc-card h3{font-family:"Source Serif 4",Georgia,serif;font-size:1.85rem;font-weight:500;line-height:1.15;margin-top:16px}
.dk-svc-card p{color:var(--mu);font-size:1rem;margin-top:10px}
.dk-card-foot{display:flex;align-items:center;gap:8px;padding-top:18px;border-top:1px solid var(--line);font-size:.88rem}
/* Blocos */
.dk-sec{padding:88px 0}.dk-sec.dk-compact{padding:52px 0}.dk-paper{background:#fff;border-block:1px solid var(--line)}
.dk-label{display:inline-block;font-family:"JetBrains Mono",monospace;font-size:.74rem;text-transform:uppercase;letter-spacing:.14em;color:var(--p);margin-bottom:12px}
.dk-label.light{color:rgba(255,255,255,.72)}
.dk-about{display:grid;grid-template-columns:.9fr 1.1fr;gap:52px;align-items:center}
.dk-subphoto{border-radius:20px;overflow:hidden;aspect-ratio:4/3;background:linear-gradient(135deg,rgba(var(--ac),.2),rgba(var(--ac2),.12));box-shadow:0 24px 54px -26px rgba(33,29,26,.24)}
.dk-subphoto img{width:100%;height:100%;object-fit:cover}
.dk-about h2,.dk-head h2,.dk-loc-card h2{font-size:clamp(1.85rem,3.2vw,2.65rem);line-height:1.16}
.dk-statement{margin-top:16px;color:var(--mu);font-size:1.06rem;line-height:1.72}
.dk-head{max-width:620px;margin-bottom:42px}
.dk-grid{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.dk-item{background:var(--stone);border:1px solid var(--line);border-radius:16px;padding:30px;transition:transform .25s,box-shadow .25s}
.dk-item:hover{transform:translateY(-4px);box-shadow:0 20px 42px -24px rgba(33,29,26,.22)}
.dk-num{display:inline-block;font-family:"JetBrains Mono",monospace;font-size:.76rem;color:var(--p);margin-bottom:16px}
.dk-item h3{font-family:"Source Serif 4",Georgia,serif;font-size:1.38rem;font-weight:500;margin-bottom:8px}.dk-item p{font-size:.94rem;color:var(--mu)}
.dk-diffs{display:grid;gap:22px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.dk-diff{background:#fff;border:1px solid var(--line);border-radius:16px;padding:28px}
.dk-ck{width:30px;height:30px;border-radius:50%;background:rgba(var(--ac),.12);color:var(--p);display:inline-grid;place-items:center;margin-bottom:14px}
.dk-diff h3{font-family:"Source Serif 4",Georgia,serif;font-size:1.28rem;font-weight:500;margin-bottom:6px}.dk-diff p{font-size:.94rem;color:var(--mu)}
.dk-rev{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px}
.dk-score{display:flex;align-items:center;gap:16px}.dk-score-n{font-size:3.1rem;line-height:1}.dk-score small{display:block;color:var(--mu);font-size:.84rem;margin-top:2px}
.dk-rev-copy{flex:1;min-width:220px}.dk-rev-copy h3{font-size:1.15rem;margin-bottom:4px}.dk-rev-copy p{color:var(--mu);font-size:.94rem}
.dk-loc{display:grid;grid-template-columns:.9fr 1.1fr;gap:32px;align-items:stretch}.dk-loc.solo{grid-template-columns:1fr;max-width:680px}
.dk-loc-card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:36px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.dk-addr{display:flex;align-items:flex-start;gap:10px;margin-top:16px;font-size:1rem;font-weight:500}.dk-addr .ic{color:var(--p);margin-top:4px}
.dk-muted{color:var(--mu);font-size:.93rem;margin:10px 0 24px}
.dk-map-box{border-radius:18px;overflow:hidden;border:1px solid var(--line);min-height:350px}.dk-map{width:100%;height:100%;min-height:350px;border:0}
.dk-cta{background:color-mix(in srgb,var(--p) 26%,#1e1916);color:#fff;padding:86px 0;text-align:center}
.dk-cta-in{max-width:640px}.dk-cta h2{color:#fff;font-size:clamp(2rem,4vw,3.1rem)}.dk-cta-lead{color:rgba(255,255,255,.78);margin:12px auto 0;max-width:48ch}
.dk-foot{background:var(--stone);border-top:1px solid var(--line);padding:32px 0;font-size:.86rem;color:var(--mu)}
.dk-foot-in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px;align-items:center}.dk-foot strong{color:var(--ink)}
@media (max-width:900px){
  .dk-top nav{display:none}.dk-hero{padding:48px 0 64px}.dk-hero-grid,.dk-about,.dk-loc{grid-template-columns:1fr;gap:32px}.dk-deck-wrap{height:360px}.dk-deck{height:310px}.dk-sec{padding:60px 0}
}
`
}
