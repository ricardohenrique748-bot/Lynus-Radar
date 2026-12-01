import type { SiteDoc } from '../types'
import {
  atmosphereMarkup, contactLinks, ctaButton, esc, filled, fmtRating, h1Class, headline, icon, mapEmbed, monogram, navLinks, nn, pageShell, parts, photoImg, routeUrl, safeHref, sceneAttrs, stars, themeVars,
} from '../shared'

/**
 * Layout "Pulso Orbital" (id: executivo):
 * Hub central conectado a nós reais da empresa (serviços, nota do Google, localização e contato)
 * por feixes luminosos em Canvas 2D + molas e flip 3D no Motion 14.
 */
export function renderExecutivo(doc: SiteDoc): string {
  const P = parts(doc)
  const svcs = P.services ? filled(P.services.props.items) : []
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="pl-top"><div class="pl-wrap pl-top-in">
      <a class="pl-logo" href="#inicio"><span class="pl-mk">${esc(monogram(P.name))}</span><span>${esc(P.header.props.name)}</span></a>
      <nav aria-label="Navegação principal">${navLinks(P)}</nav>
      ${ctaButton(doc, P.header.props.cta_label, 'pl-btn pri sm', false)}
    </div></header>`)
  }

  if (P.hero) {
    const n1 = svcs[0]?.title ?? 'Atendimento'
    const n2 = svcs[1]?.title ?? 'Acompanhamento'
    const n3 = P.reviews ? `${fmtRating(P.reviews.props.rating)} ★ no Google` : (svcs[2]?.title ?? 'Orientação')
    const n4 = P.city || 'Atendimento local'

    out.push(`<section id="inicio" class="pl-hero" ${sceneAttrs('pulso', P)}>
      ${atmosphereMarkup('pl')}
      <div class="pl-wrap pl-hero-grid">
        <div>
          <span class="pl-kick m-in"><i></i>${esc(P.hero.props.eyebrow)}</span>
          <h1${h1Class(P.hero.props.headline)}>${headline(P.hero.props.headline)}</h1>
          <p class="pl-lead m-in">${esc(P.hero.props.subheadline)}</p>
          <div class="pl-actions m-in">
            ${ctaButton(doc, P.hero.props.cta_label, 'pl-btn pri lg')}
            ${P.services ? `<a class="pl-btn lg" href="#servicos">Ver ${esc(P.services.props.title.toLowerCase())}</a>` : ''}
          </div>
        </div>

        <div class="pl-stage m-in">
          <canvas class="fx" aria-hidden="true"></canvas>
          <div class="pl-node n1 active"><span>01</span><strong>${esc(n1)}</strong></div>
          <div class="pl-node n2"><span>02</span><strong>${esc(n2)}</strong></div>
          <div class="pl-hub"><div class="btile">${esc(monogram(P.name))}</div></div>
          <div class="pl-node n3"><span>03</span><strong>${esc(n3)}</strong></div>
          <div class="pl-node n4"><span>04</span><strong>${esc(n4)}</strong></div>
          <div class="pl-toast-wrap">
            <div class="tbox reply pl-toast"><span class="tg route">${esc(n1)}</span>Atendimento organizado com hora marcada</div>
          </div>
        </div>
      </div>
    </section>`)
  }

  if (P.services) {
    out.push(`<section id="servicos" class="pl-sec"><div class="pl-wrap">
      <div class="pl-head rv">
        <span class="pl-label">${esc(P.services.props.title)}</span>
        <h2>${esc(P.services.props.intro)}</h2>
      </div>
      <div class="pl-grid stg">${svcs
        .map(
          (i, k) => `<article class="pl-card spot-card">
            <div class="pl-card-bar"></div>
            <span class="pl-num">${nn(k)}</span>
            <h3>${esc(i.title)}</h3>
            <p>${esc(i.text)}</p>
          </article>`,
        )
        .join('')}</div>
    </div></section>`)
  }

  if (P.about || P.diffs) {
    out.push(`<section${P.about ? ' id="sobre"' : ''} class="pl-sec pl-tint"><div class="pl-wrap pl-split">
      <div class="pl-photo rv" data-parallax="24">
        ${photoImg(P.media.hero, P.media.alt)}
        ${P.reviews ? `<div class="pl-badge"><span class="stars">${stars(P.reviews.props.rating)}</span> <strong>${esc(fmtRating(P.reviews.props.rating))}</strong><small>(${esc(P.reviews.props.count)})</small></div>` : ''}
      </div>
      <div class="rv">
        <span class="pl-label">${esc(P.about?.props.title ?? 'Sobre')}</span>
        <h2>${esc(P.name)}</h2>
        ${P.about ? `<p class="pl-text">${esc(P.about.props.text)}</p>` : ''}
        ${
          P.diffs
            ? `<ul class="pl-list stg">${filled(P.diffs.props.items)
                .map((d) => `<li><span class="pl-ck">${icon('check')}</span><div><strong>${esc(d.title)}</strong><p>${esc(d.text)}</p></div></li>`)
                .join('')}</ul>`
            : ''
        }
      </div>
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="pl-sec pl-compact"><div class="pl-wrap"><div class="pl-rev rv">
      <div class="pl-score"><span class="pl-score-n">${esc(fmtRating(P.reviews.props.rating))}</span><div><span class="stars">${stars(P.reviews.props.rating)}</span><small>${esc(P.reviews.props.count)} avaliações no Google</small></div></div>
      <div class="pl-rev-copy"><h3>${esc(P.reviews.props.title)}</h3><p>${esc(P.reviews.props.text)}</p></div>
      ${href ? `<a class="pl-btn" href="${esc(href)}" target="_blank" rel="noopener">Ver no Google ${icon('external')}</a>` : ''}
    </div></div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? `<div class="pl-map-box rv">${mapEmbed(P.loc.props.address, 'pl-map')}</div>` : ''
    out.push(`<section id="localizacao" class="pl-sec pl-tint"><div class="pl-wrap pl-loc${map ? '' : ' solo'}">
      <div class="pl-loc-card rv">
        <span class="pl-label">Localização</span>
        <h2>${esc(P.loc.props.title)}</h2>
        <p class="pl-addr">${icon('pin')}<span>${esc(P.loc.props.address)}</span></p>
        <p class="pl-muted">${esc(P.loc.props.hours_note)}</p>
        <a class="pl-btn" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Como chegar ${icon('external')}</a>
      </div>
      ${map}
    </div></section>`)
  }

  if (P.contact) {
    out.push(`<section id="contato" class="pl-cta"><div class="pl-wrap pl-cta-in rv">
      <div><span class="pl-label light">Contato</span><h2>${esc(P.contact.props.title)}</h2><p class="pl-cta-lead">${esc(P.contact.props.text)}</p></div>
      <div class="pl-actions">${contactLinks(P.contact, { main: 'pl-btn white lg', alt: 'pl-btn line lg' })}</div>
    </div></section>`)
  }

  if (P.footer) {
    out.push(`<footer class="pl-foot"><div class="pl-wrap pl-foot-in"><strong>${esc(P.footer.props.name)}</strong><span>${esc(P.footer.props.text)}</span></div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'))
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--base:color-mix(in srgb,var(--p) 6%,#f4f7fb);--ink:#121826;--mu:#556070;--line:rgba(18,24,38,.09);--hl-bg:rgba(var(--ac),.16)}
body{font-family:var(--fb);background:#fff;color:var(--ink);font-size:16px;line-height:1.6}
h1,h2,.pl-score-n{font-family:var(--fh);letter-spacing:-.025em}
.pl-wrap{width:min(1180px,100% - 44px);margin-inline:auto;position:relative;z-index:2}
.pl-top{position:sticky;top:0;z-index:40;background:rgba(255,255,255,.86);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.pl-top-in{display:flex;align-items:center;justify-content:space-between;gap:20px;min-height:70px;padding:10px 0}
.pl-logo{display:inline-flex;align-items:center;gap:10px;font-weight:700;font-size:1rem;max-width:340px;line-height:1.2}
.pl-mk{width:30px;height:30px;border-radius:8px;background:var(--p);color:var(--pt);display:grid;place-items:center;font-size:.76rem;font-weight:700;flex:none}
.pl-top nav{display:flex;gap:28px;font-size:.9rem;color:var(--mu)}.pl-top nav a:hover{color:var(--ink)}
.pl-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:42px;padding:0 18px;border-radius:10px;border:1px solid rgba(18,24,38,.14);background:#fff;color:var(--ink);font-size:.9rem;font-weight:500;transition:transform .24s,background .2s;white-space:nowrap}
.pl-btn:hover{transform:translateY(-1px);border-color:var(--ink)}
.pl-btn.sm{height:38px;padding:0 15px;font-size:.86rem}.pl-btn.lg{height:48px;padding:0 24px;font-size:.95rem;font-weight:600}
.pl-btn.pri{border-color:transparent;background:var(--p);color:var(--pt);box-shadow:inset 0 1px 0 rgba(255,255,255,.26),0 14px 28px -10px rgba(var(--ac),.72)}
.pl-btn.white{background:#fff;color:var(--ink);border-color:#fff}.pl-btn.line{background:transparent;color:#fff;border-color:rgba(255,255,255,.32)}
.pl-hero{position:relative;overflow:hidden;background:var(--base);padding:72px 0 84px;border-bottom:1px solid var(--line)}
.pl-hero-grid{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center}
.pl-kick{display:inline-flex;align-items:center;gap:9px;font-size:.74rem;font-weight:600;text-transform:uppercase;letter-spacing:.14em;color:var(--p)}
.pl-kick i{width:7px;height:7px;border-radius:50%;background:var(--p);box-shadow:0 0 0 4px rgba(var(--ac),.16)}
.pl-hero h1{margin-top:16px;font-size:clamp(2.2rem,4.2vw,3.55rem);line-height:1.08;font-weight:700}
.pl-hero h1 em{font-family:"Source Serif 4",Georgia,serif;font-style:italic;font-weight:500;color:var(--p)}
.pl-lead{margin-top:18px;font-size:1.05rem;color:var(--mu);max-width:48ch}
.pl-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
/* Palco orbital */
.pl-stage{position:relative;height:400px;border-radius:24px;background:rgba(255,255,255,.72);backdrop-filter:blur(12px);border:1px solid rgba(18,24,38,.09);box-shadow:0 28px 60px -28px rgba(15,23,42,.22);overflow:hidden}
.pl-stage .fx{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}
.pl-hub{position:absolute;left:50%;top:45%;transform:translate(-50%,-50%);z-index:3}
.pl-node{position:absolute;z-index:3;display:flex;align-items:center;gap:9px;padding:10px 14px;border-radius:12px;background:#fff;border:1px solid var(--line);box-shadow:0 12px 26px -14px rgba(15,23,42,.22);font-size:.82rem;max-width:190px;transition:border-color .25s,box-shadow .25s}
.pl-node span{font-family:"JetBrains Mono",monospace;font-size:.7rem;color:var(--p);padding:3px 6px;border-radius:6px;background:rgba(var(--ac),.1)}
.pl-node strong{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pl-node.active{border-color:rgba(var(--ac),.55);box-shadow:0 14px 30px -12px rgba(var(--ac),.45)}
.pl-node.n1{left:22px;top:24px}.pl-node.n2{right:22px;top:24px}.pl-node.n3{left:22px;bottom:84px}.pl-node.n4{right:22px;bottom:84px}
.pl-toast-wrap{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);z-index:4;max-width:92%}
/* Seções */
.pl-sec{padding:88px 0}.pl-sec.pl-compact{padding:52px 0}.pl-tint{background:var(--base);border-block:1px solid var(--line)}
.pl-label{display:inline-block;font-family:"JetBrains Mono",monospace;font-size:.74rem;text-transform:uppercase;letter-spacing:.12em;color:var(--p);margin-bottom:10px}
.pl-label.light{color:rgba(255,255,255,.72)}
.pl-head{max-width:640px;margin-bottom:42px}.pl-head h2,.pl-split h2,.pl-loc h2{font-size:clamp(1.75rem,3vw,2.4rem);font-weight:700;line-height:1.18}
.pl-grid{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.pl-card{position:relative;background:#fff;border:1px solid var(--line);border-radius:16px;padding:28px;overflow:hidden;transition:transform .25s,box-shadow .25s}
.pl-card:hover{transform:translateY(-4px);box-shadow:0 20px 44px -24px rgba(var(--ac),.3)}
.pl-card-bar{position:absolute;inset:0 0 auto;height:3px;background:var(--p);opacity:.75}
.pl-num{display:inline-block;font-family:"JetBrains Mono",monospace;font-size:.76rem;color:var(--p);margin-bottom:14px}
.pl-card h3{font-size:1.14rem;font-weight:600;margin-bottom:8px}.pl-card p{font-size:.94rem;color:var(--mu)}
.pl-split{display:grid;grid-template-columns:.95fr 1.05fr;gap:52px;align-items:center}
.pl-photo{position:relative;border-radius:20px;overflow:hidden;aspect-ratio:4/3;background:linear-gradient(135deg,rgba(var(--ac),.22),rgba(var(--ac2),.15));box-shadow:0 24px 56px -26px rgba(15,23,42,.26)}
.pl-photo img{width:100%;height:100%;object-fit:cover}
.pl-badge{position:absolute;left:16px;bottom:16px;display:inline-flex;align-items:center;gap:7px;padding:9px 14px;border-radius:10px;background:rgba(255,255,255,.94);font-size:.84rem;box-shadow:0 12px 26px -12px rgba(0,0,0,.3)}
.pl-text{margin-top:14px;color:var(--mu);font-size:1.04rem;line-height:1.7}
.pl-list{list-style:none;margin-top:26px;display:grid;gap:14px}.pl-list li{display:flex;gap:12px;align-items:flex-start}
.pl-ck{width:26px;height:26px;border-radius:7px;background:rgba(var(--ac),.12);color:var(--p);display:grid;place-items:center;flex:none;margin-top:2px}
.pl-list strong{display:block;font-size:.96rem}.pl-list p{font-size:.9rem;color:var(--mu)}
.pl-rev{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px;padding:30px 34px;border-radius:18px;background:var(--base);border:1px solid var(--line)}
.pl-score{display:flex;align-items:center;gap:14px}.pl-score-n{font-size:2.9rem;font-weight:700;line-height:1}.pl-score small{display:block;color:var(--mu);font-size:.82rem;margin-top:2px}
.pl-rev-copy{flex:1;min-width:220px}.pl-rev-copy h3{font-size:1.12rem;margin-bottom:4px}.pl-rev-copy p{color:var(--mu);font-size:.94rem}
.pl-loc{display:grid;grid-template-columns:.9fr 1.1fr;gap:36px;align-items:stretch}.pl-loc.solo{grid-template-columns:1fr;max-width:680px}
.pl-loc-card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:36px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.pl-addr{display:flex;align-items:flex-start;gap:10px;margin-top:16px;font-size:1rem;font-weight:500}.pl-addr .ic{color:var(--p);margin-top:4px}
.pl-muted{color:var(--mu);font-size:.93rem;margin:10px 0 24px}
.pl-map-box{border-radius:18px;overflow:hidden;border:1px solid var(--line);min-height:350px}.pl-map{width:100%;height:100%;min-height:350px;border:0}
.pl-cta{background:color-mix(in srgb,var(--p) 52%,#0c1320);color:#fff;padding:82px 0}
.pl-cta-in{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:32px}
.pl-cta h2{color:#fff;font-size:clamp(1.85rem,3.4vw,2.6rem);font-weight:700}.pl-cta-lead{color:rgba(255,255,255,.78);margin-top:8px;max-width:46ch}
.pl-foot{background:#fff;border-top:1px solid var(--line);padding:30px 0;font-size:.86rem;color:var(--mu)}
.pl-foot-in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px;align-items:center}.pl-foot strong{color:var(--ink)}
@media (max-width:900px){
  .pl-top nav{display:none}.pl-hero{padding:48px 0 60px}.pl-hero-grid,.pl-split,.pl-loc{grid-template-columns:1fr;gap:32px}.pl-stage{height:360px}.pl-sec{padding:60px 0}
}
`
}
