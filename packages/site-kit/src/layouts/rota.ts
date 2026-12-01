import type { SiteDoc } from '../types'
import {
  contactLinks, ctaButton, esc, filled, fmtRating, h1Class, headline, icon, mapEmbed, navLinks, nn, pageShell, parts, photoImg, routeUrl, safeHref, sceneAttrs, stars, themeVars,
} from '../shared'

/** Posições (%) das paradas no mapa estilizado do hero. */
const STOPS: Array<[number, number]> = [[14, 74], [38, 34], [64, 62], [86, 24]]

/**
 * Layout "Rota Viva" (id: rota):
 * Mapa estilizado no hero com um ponto percorrendo a rota entre as paradas
 * (serviços da empresa), status em flip 3D e serviços apresentados como etapas.
 */
export function renderRota(doc: SiteDoc): string {
  const P = parts(doc)
  const svcs = P.services ? filled(P.services.props.items) : []
  const stopLabels = [P.city || 'Início', ...svcs.map((s) => s.title)].slice(0, STOPS.length)
  while (stopLabels.length < STOPS.length) stopLabels.push(stopLabels.length === STOPS.length - 1 ? 'Concluído' : 'Etapa ' + (stopLabels.length + 1))
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="rt-top"><div class="rt-wrap rt-top-in">
      <a class="rt-logo" href="#inicio"><span class="rt-mark">${icon('pin')}</span>${esc(P.header.props.name)}</a>
      <nav aria-label="Navegação principal">${navLinks(P)}</nav>
      ${ctaButton(doc, P.header.props.cta_label, 'rt-btn pri sm', false)}
    </div></header>`)
  }

  if (P.hero) {
    out.push(`<section id="inicio" class="rt-hero" ${sceneAttrs('rota', P)}>
      <div class="rt-wrap rt-hero-grid">
        <div>
          <span class="rt-kick m-in">${esc(P.hero.props.eyebrow)}</span>
          <h1${h1Class(P.hero.props.headline)}>${headline(P.hero.props.headline)}</h1>
          <p class="rt-lead m-in">${esc(P.hero.props.subheadline)}</p>
          <div class="rt-actions m-in">
            ${ctaButton(doc, P.hero.props.cta_label, 'rt-btn pri lg')}
            ${P.services ? `<a class="rt-btn lg" href="#servicos">${esc(P.services.props.title)}</a>` : ''}
          </div>
          ${P.reviews ? `<p class="rt-trust m-in"><span class="stars">${stars(P.reviews.props.rating)}</span><b>${esc(fmtRating(P.reviews.props.rating))}</b> · ${esc(P.reviews.props.count)} avaliações no Google</p>` : ''}
        </div>
        <div class="rt-card m-in">
          <div class="rt-card-head"><span class="rt-live"><i></i>Acompanhamento</span><span class="rt-mono">${esc(P.city || 'Rota')}</span></div>
          <div class="rt-map">
            <canvas class="fx" aria-hidden="true"></canvas>
            ${STOPS.map(
              ([x, y], k) => `<div class="rt-pin" style="left:${x}%;top:${y}%"><span class="rt-dot">${k + 1}</span><span class="rt-lab">${esc(stopLabels[k])}</span></div>`,
            ).join('')}
          </div>
          <div class="rt-status-row"><span class="tbox reply rt-status"><span class="tg brand">Em rota</span>${esc(stopLabels[1])}</span></div>
        </div>
      </div>
    </section>`)
  }

  if (P.services) {
    out.push(`<section id="servicos" class="rt-sec"><div class="rt-wrap">
      <div class="rt-head rv"><span class="rt-lbl">${esc(P.services.props.title)}</span><h2>${esc(P.services.props.intro)}</h2></div>
      <ol class="rt-steps stg">${svcs
        .map((i, k) => `<li class="rt-step spot-card"><span class="rt-node">${nn(k)}</span><div><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div></li>`)
        .join('')}</ol>
    </div></section>`)
  }

  if (P.about || P.diffs) {
    out.push(`<section${P.about ? ' id="sobre"' : ''} class="rt-sec rt-tint"><div class="rt-wrap rt-about">
      <div class="rv">
        <span class="rt-lbl">${esc(P.about?.props.title ?? 'Sobre')}</span>
        <h2>${esc(P.name)}</h2>
        ${P.about ? `<p class="rt-text">${esc(P.about.props.text)}</p>` : ''}
        ${
          P.diffs
            ? `<div class="rt-diffs stg">${filled(P.diffs.props.items)
                .map((d) => `<div class="rt-diff"><span class="rt-ck">${icon('check')}</span><div><strong>${esc(d.title)}</strong><p>${esc(d.text)}</p></div></div>`)
                .join('')}</div>`
            : ''
        }
      </div>
      <div class="rt-photo rv" data-parallax="22">${photoImg(P.media.hero, P.media.alt)}<span class="rt-photo-tag">${icon('clock')} Prazo combinado</span></div>
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="rt-sec rt-tight"><div class="rt-wrap"><div class="rt-rev rv">
      <span class="rt-n">${esc(fmtRating(P.reviews.props.rating))}</span>
      <div><span class="stars">${stars(P.reviews.props.rating)}</span><h3>${esc(P.reviews.props.title)}</h3><p>${esc(P.reviews.props.count)} avaliações · ${esc(P.reviews.props.text)}</p></div>
      ${href ? `<a class="rt-btn" href="${esc(href)}" target="_blank" rel="noopener">Ver no Google ${icon('external')}</a>` : ''}
    </div></div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? `<div class="rt-gmap rv">${mapEmbed(P.loc.props.address, 'rt-gmap-f')}</div>` : ''
    out.push(`<section id="localizacao" class="rt-sec rt-tint"><div class="rt-wrap rt-loc${map ? '' : ' solo'}">
      <div class="rt-box rv">
        <span class="rt-lbl">Ponto de partida</span><h2>${esc(P.loc.props.title)}</h2>
        <p class="rt-addr">${icon('pin')}<span>${esc(P.loc.props.address)}</span></p>
        <p class="rt-mu">${esc(P.loc.props.hours_note)}</p>
        <a class="rt-btn pri" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Traçar rota ${icon('external')}</a>
      </div>${map}
    </div></section>`)
  }

  if (P.contact) {
    out.push(`<section id="contato" class="rt-cta"><div class="rt-wrap rt-cta-in rv">
      <div><h2>${esc(P.contact.props.title)}</h2><p>${esc(P.contact.props.text)}</p></div>
      <div class="rt-actions">${contactLinks(P.contact, { main: 'rt-btn white lg', alt: 'rt-btn line lg' })}</div>
    </div></section>`)
  }

  if (P.footer) {
    out.push(`<footer class="rt-foot"><div class="rt-wrap rt-foot-in"><strong>${esc(P.footer.props.name)}</strong><span>${esc(P.footer.props.text)}</span></div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'))
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--bg:#fff;--soft:color-mix(in srgb,var(--p) 5%,#f4f6f8);--ink:#121722;--mu:#5a6372;--line:rgba(18,23,34,.09);--hl-bg:rgba(var(--ac2),.28)}
body{font-family:var(--fb);background:var(--bg);color:var(--ink);line-height:1.6}
h1,h2,h3,.rt-n{font-family:var(--fh);letter-spacing:-.03em}
.rt-wrap{width:min(1200px,100% - 40px);margin-inline:auto;position:relative;z-index:2}
.rt-top{position:sticky;top:0;z-index:40;background:rgba(255,255,255,.9);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.rt-top-in{display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:70px}
.rt-logo{display:inline-flex;align-items:center;gap:10px;font-weight:700;max-width:340px;line-height:1.2}
.rt-mark{width:34px;height:34px;border-radius:10px;background:var(--p);color:var(--pt);display:grid;place-items:center;flex:none}
.rt-top nav{display:flex;gap:26px;font-size:.9rem;color:var(--mu)}.rt-top nav a:hover{color:var(--ink)}
.rt-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 20px;border-radius:10px;border:1px solid rgba(18,23,34,.16);background:#fff;color:var(--ink);font-weight:600;font-size:.9rem;white-space:nowrap;transition:transform .2s,box-shadow .2s}
.rt-btn:hover{transform:translateY(-2px);box-shadow:0 12px 24px -14px rgba(18,23,34,.4)}
.rt-btn.sm{height:38px;padding:0 16px;font-size:.85rem}.rt-btn.lg{height:52px;padding:0 26px}
.rt-btn.pri{background:var(--p);color:var(--pt);border-color:transparent}
.rt-btn.white{background:#fff;border-color:#fff}.rt-btn.line{background:transparent;color:#fff;border-color:rgba(255,255,255,.35)}
.rt-hero{padding:64px 0 84px;background:linear-gradient(180deg,var(--soft),#fff)}
.rt-hero-grid{display:grid;grid-template-columns:1fr 1.05fr;gap:52px;align-items:center}
.rt-kick{display:inline-flex;align-items:center;gap:8px;font-size:.78rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--p)}
.rt-kick::before{content:"";width:22px;height:3px;border-radius:3px;background:var(--a)}
.rt-hero h1{margin-top:16px;font-size:clamp(2.3rem,4.6vw,3.9rem);line-height:1.04;font-weight:800}
.rt-hero h1 em{font-style:normal;color:var(--p)}
.rt-lead{margin-top:18px;font-size:1.08rem;color:var(--mu);max-width:48ch}
.rt-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.rt-trust{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:22px;font-size:.88rem;color:var(--mu)}.rt-trust b{color:var(--ink)}
.rt-card{background:#fff;border:1px solid var(--line);border-radius:22px;padding:18px;box-shadow:0 34px 70px -34px rgba(18,23,34,.35)}
.rt-card-head{display:flex;justify-content:space-between;align-items:center;padding:4px 4px 14px}
.rt-live{display:inline-flex;align-items:center;gap:8px;font-size:.8rem;font-weight:700}.rt-live i{width:8px;height:8px;border-radius:50%;background:#16a34a;box-shadow:0 0 0 4px rgba(22,163,74,.18)}
.rt-mono{font-family:"JetBrains Mono",monospace;font-size:.74rem;color:var(--mu)}
.rt-map{position:relative;height:330px;border-radius:16px;overflow:hidden;background:radial-gradient(circle at 20% 80%,rgba(var(--ac),.1),transparent 40%),radial-gradient(circle at 85% 20%,rgba(var(--ac2),.12),transparent 40%),var(--soft)}
.rt-map .fx{position:absolute;inset:0;width:100%;height:100%}
.rt-pin{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:6px;z-index:2}
.rt-dot{width:30px;height:30px;border-radius:50%;background:#fff;border:2px solid rgba(var(--ac),.35);color:var(--mu);display:grid;place-items:center;font-size:.74rem;font-weight:700;transition:all .35s}
.rt-pin.on .rt-dot{background:var(--p);color:var(--pt);border-color:var(--p);box-shadow:0 0 0 6px rgba(var(--ac),.16)}
.rt-lab{max-width:120px;padding:3px 8px;border-radius:6px;background:rgba(255,255,255,.92);font-size:.72rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 6px 14px -8px rgba(0,0,0,.3)}
.rt-status-row{display:flex;justify-content:flex-end;margin-top:14px}
.rt-sec{padding:90px 0}.rt-tight{padding:34px 0}.rt-tint{background:var(--soft)}
.rt-lbl{display:inline-block;font-size:.76rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--p);margin-bottom:10px}
.rt-head{max-width:640px;margin-bottom:40px}.rt-sec h2{font-size:clamp(1.8rem,3.2vw,2.6rem);line-height:1.12}
.rt-steps{list-style:none;position:relative;display:grid;gap:14px;counter-reset:s}
.rt-steps::before{content:"";position:absolute;left:27px;top:24px;bottom:24px;width:2px;background:repeating-linear-gradient(180deg,rgba(var(--ac),.4) 0 8px,transparent 8px 16px)}
.rt-step{display:flex;gap:22px;align-items:flex-start;padding:22px 24px 22px 0;border-radius:16px;transition:background .25s}
.rt-step:hover{background:var(--soft)}
.rt-node{position:relative;z-index:1;width:56px;height:56px;border-radius:50%;background:#fff;border:2px solid var(--p);color:var(--p);display:grid;place-items:center;font-family:"JetBrains Mono",monospace;font-weight:500;flex:none}
.rt-step:hover .rt-node{background:var(--p);color:var(--pt)}
.rt-step h3{font-size:1.2rem;margin-top:6px}.rt-step p{color:var(--mu)}
.rt-about{display:grid;grid-template-columns:1.05fr .95fr;gap:52px;align-items:center}
.rt-text{margin-top:14px;color:var(--mu);font-size:1.04rem;line-height:1.75}
.rt-diffs{display:grid;gap:14px;margin-top:24px}.rt-diff{display:flex;gap:12px}
.rt-ck{width:28px;height:28px;border-radius:8px;background:rgba(var(--ac),.12);color:var(--p);display:grid;place-items:center;flex:none}
.rt-diff p{color:var(--mu);font-size:.92rem}
.rt-photo{position:relative;border-radius:22px;overflow:hidden;aspect-ratio:4/3;background:linear-gradient(135deg,rgba(var(--ac),.25),rgba(var(--ac2),.2))}
.rt-photo img{width:100%;height:100%;object-fit:cover}
.rt-photo-tag{position:absolute;left:16px;bottom:16px;display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:10px;background:rgba(255,255,255,.94);font-size:.84rem;font-weight:600}
.rt-rev{display:flex;flex-wrap:wrap;align-items:center;gap:26px;padding:30px 34px;border-radius:20px;border:1px solid var(--line)}
.rt-rev>div{flex:1;min-width:220px}.rt-rev p{color:var(--mu);font-size:.93rem}.rt-n{font-size:3.2rem;font-weight:800;color:var(--p);line-height:1}
.rt-loc{display:grid;grid-template-columns:.9fr 1.1fr;gap:20px}.rt-loc.solo{grid-template-columns:1fr;max-width:680px}
.rt-box{background:#fff;border:1px solid var(--line);border-radius:20px;padding:36px;display:flex;flex-direction:column;align-items:flex-start}
.rt-addr{display:flex;gap:10px;margin-top:14px;font-weight:600}.rt-addr .ic{color:var(--p);margin-top:4px}.rt-mu{color:var(--mu);font-size:.92rem;margin:10px 0 22px}
.rt-gmap{border-radius:20px;overflow:hidden;min-height:340px;border:1px solid var(--line)}.rt-gmap-f{width:100%;height:100%;min-height:340px;border:0}
.rt-cta{padding:84px 0;background:linear-gradient(120deg,color-mix(in srgb,var(--p) 80%,#000),var(--p));color:#fff}
.rt-cta-in{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:28px}
.rt-cta h2{font-size:clamp(1.9rem,3.6vw,2.8rem)}.rt-cta p{opacity:.82;margin-top:8px;max-width:48ch}
.rt-foot{padding:28px 0;font-size:.86rem;color:var(--mu);border-top:1px solid var(--line)}.rt-foot-in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px}.rt-foot strong{color:var(--ink)}
@media (max-width:900px){.rt-top nav{display:none}.rt-hero-grid,.rt-about,.rt-loc{grid-template-columns:1fr}.rt-sec{padding:60px 0}.rt-map{height:270px}.rt-lab{max-width:90px}}
`
}
