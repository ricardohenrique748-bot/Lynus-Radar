import type { SiteDoc } from '../types'
import {
  atmosphereMarkup, contactLinks, ctaButton, esc, filled, fmtRating, h1Class, headline, icon, mapEmbed, navLinks, nn, pageShell, parts, photoImg, routeUrl, safeHref, sceneAttrs, stars, themeVars,
} from '../shared'

/**
 * Layout "Vitrine Viva" (id: editorial):
 * Papel quente editorial com fotografia panorâmica curada em destaque, ondas de radar em Canvas
 * e cartões flutuantes que giram em 3D no Motion 14 exibindo sinais reais da empresa.
 */
export function renderEditorial(doc: SiteDoc): string {
  const P = parts(doc)
  const svcs = P.services ? filled(P.services.props.items) : []
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="vt-top"><div class="vt-wrap vt-top-in">
      <a class="vt-logo" href="#inicio">${esc(P.header.props.name)}</a>
      <nav aria-label="Navegação principal">${navLinks(P)}</nav>
      ${ctaButton(doc, P.header.props.cta_label, 'vt-btn pri sm', false)}
    </div></header>`)
  }

  if (P.hero) {
    out.push(`<section id="inicio" class="vt-hero" ${sceneAttrs('vitrine', P)}>
      ${atmosphereMarkup('vt')}
      <div class="vt-wrap">
        <div class="vt-hero-head">
          <span class="vt-kick m-in">${esc(P.hero.props.eyebrow)}${P.city ? ` · ${esc(P.city)}` : ''}</span>
          <h1${h1Class(P.hero.props.headline)}>${headline(P.hero.props.headline)}</h1>
          <p class="vt-lead m-in">${esc(P.hero.props.subheadline)}</p>
          <div class="vt-actions m-in">
            ${ctaButton(doc, P.hero.props.cta_label, 'vt-btn pri lg')}
            ${P.services ? `<a class="vt-btn lg" href="#servicos">Explorar ${esc(P.services.props.title.toLowerCase())}</a>` : ''}
          </div>
        </div>

        <div class="vt-showcase m-in">
          <canvas class="fx" aria-hidden="true"></canvas>
          <div class="vt-frame" data-parallax="20">${photoImg(P.media.hero, P.media.alt)}</div>
          ${P.reviews ? `<div class="vt-chip tl"><span class="stars">${stars(P.reviews.props.rating)}</span> <strong>${esc(fmtRating(P.reviews.props.rating))}</strong><span>${esc(P.reviews.props.count)} avaliações</span></div>` : ''}
          ${P.city ? `<div class="vt-chip tr">${icon('pin')}<span>${esc(P.city)}</span></div>` : ''}
          <div class="vt-live-wrap">
            <div class="tbox vt-live"><span class="tg brand">${esc(svcs[0]?.title ?? 'Atendimento')}</span>Horários abertos em ${esc(P.city || 'sua região')}</div>
          </div>
        </div>
      </div>
    </section>`)
  }

  if (P.about) {
    out.push(`<section id="sobre" class="vt-sec"><div class="vt-wrap vt-about">
      <div class="rv">
        <span class="vt-label">${esc(P.about.props.title)}</span>
        <p class="vt-statement">${esc(P.about.props.text)}</p>
      </div>
      <div class="vt-subphoto rv" data-parallax="18">${photoImg(P.media.secondary, P.media.alt, false)}</div>
    </div></section>`)
  }

  if (P.services) {
    out.push(`<section id="servicos" class="vt-sec vt-alt"><div class="vt-wrap">
      <div class="vt-head rv">
        <span class="vt-label">${esc(P.services.props.title)}</span>
        <h2>${esc(P.services.props.intro)}</h2>
      </div>
      <div class="vt-rows stg">${svcs
        .map(
          (i, k) => `<article class="vt-row">
            <span class="vt-n">${nn(k)}</span>
            <h3>${esc(i.title)}</h3>
            <p>${esc(i.text)}</p>
            <span class="vt-go">${icon('arrow')}</span>
          </article>`,
        )
        .join('')}</div>
    </div></section>`)
  }

  if (P.diffs) {
    out.push(`<section class="vt-sec"><div class="vt-wrap">
      <div class="vt-head rv">
        <span class="vt-label">Diferenciais</span>
        <h2>${esc(P.diffs.props.title)}</h2>
      </div>
      <div class="vt-cols stg">${filled(P.diffs.props.items)
        .map((i) => `<div class="vt-col spot-card"><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div>`)
        .join('')}</div>
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="vt-sec vt-alt vt-compact"><div class="vt-wrap"><div class="vt-rev rv">
      <div class="vt-score"><span class="vt-score-n">${esc(fmtRating(P.reviews.props.rating))}</span><div><span class="stars">${stars(P.reviews.props.rating)}</span><small>${esc(P.reviews.props.count)} avaliações verificadas</small></div></div>
      <div class="vt-rev-copy"><h3>${esc(P.reviews.props.title)}</h3><p>${esc(P.reviews.props.text)}</p></div>
      ${href ? `<a class="vt-btn" href="${esc(href)}" target="_blank" rel="noopener">Ler no Google ${icon('external')}</a>` : ''}
    </div></div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? `<div class="vt-map-box rv">${mapEmbed(P.loc.props.address, 'vt-map')}</div>` : ''
    out.push(`<section id="localizacao" class="vt-sec"><div class="vt-wrap vt-loc${map ? '' : ' solo'}">
      <div class="rv">
        <span class="vt-label">Localização</span>
        <h2>${esc(P.loc.props.title)}</h2>
        <p class="vt-addr">${esc(P.loc.props.address)}</p>
        <p class="vt-muted">${esc(P.loc.props.hours_note)}</p>
        <a class="vt-btn" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Como chegar ${icon('external')}</a>
      </div>
      ${map}
    </div></section>`)
  }

  if (P.contact) {
    out.push(`<section id="contato" class="vt-cta"><div class="vt-wrap vt-cta-in rv">
      <span class="vt-label light">Contato</span>
      <h2>${esc(P.contact.props.title)}</h2>
      <p class="vt-cta-lead">${esc(P.contact.props.text)}</p>
      <div class="vt-actions center">${contactLinks(P.contact, { main: 'vt-btn white lg', alt: 'vt-btn line lg' })}</div>
    </div></section>`)
  }

  if (P.footer) {
    out.push(`<footer class="vt-foot"><div class="vt-wrap vt-foot-in"><strong>${esc(P.footer.props.name)}</strong><span>${esc(P.footer.props.text)}</span></div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'))
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--paper:#faf7f2;--alt:#f2ede4;--ink:#1b1917;--mu:#635c53;--line:rgba(27,25,23,.1);--hl-bg:rgba(var(--ac),.16)}
body{font-family:var(--fb);background:var(--paper);color:var(--ink);font-size:16px;line-height:1.62}
h1,h2,.vt-logo,.vt-statement,.vt-score-n{font-family:"Source Serif 4",var(--fh),Georgia,serif;font-weight:400;letter-spacing:-.02em}
.vt-wrap{width:min(1160px,100% - 44px);margin-inline:auto;position:relative;z-index:2}
.vt-top{position:sticky;top:0;z-index:40;background:rgba(250,247,242,.88);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.vt-top-in{display:flex;align-items:center;justify-content:space-between;gap:20px;min-height:72px;padding:10px 0}
.vt-logo{font-size:1.22rem;font-weight:500;max-width:340px;line-height:1.2}
.vt-top nav{display:flex;gap:30px;font-size:.86rem;color:var(--mu)}.vt-top nav a:hover{color:var(--ink)}
.vt-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:42px;padding:0 20px;border-radius:999px;border:1px solid rgba(27,25,23,.16);background:rgba(255,255,255,.8);color:var(--ink);font-size:.9rem;font-weight:500;transition:transform .24s,background .2s,box-shadow .24s;white-space:nowrap}
.vt-btn:hover{background:#fff;transform:translateY(-1px)}
.vt-btn.sm{height:38px;padding:0 16px;font-size:.86rem}.vt-btn.lg{height:48px;padding:0 26px;font-size:.95rem;font-weight:600}
.vt-btn.pri{border-color:transparent;background:var(--p);color:var(--pt);box-shadow:0 14px 28px -12px rgba(var(--ac),.7)}
.vt-btn.white{background:#fff;color:var(--ink);border-color:#fff}.vt-btn.line{background:transparent;color:#fff;border-color:rgba(255,255,255,.35)}
.vt-hero{position:relative;overflow:hidden;padding:64px 0 84px;border-bottom:1px solid var(--line)}
.vt-hero-head{text-align:center;max-width:840px;margin-inline:auto}
.vt-kick{display:inline-block;font-family:"JetBrains Mono",monospace;font-size:.74rem;text-transform:uppercase;letter-spacing:.14em;color:var(--p)}
.vt-hero h1{margin:16px auto 0;font-size:clamp(2.45rem,5.4vw,4.35rem);line-height:1.06;max-width:17ch}
.vt-hero h1 em{font-style:italic;color:var(--p)}
.vt-lead{margin:18px auto 0;font-size:1.06rem;color:var(--mu);max-width:56ch}
.vt-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:26px}.vt-actions.center{justify-content:center}
.vt-showcase{position:relative;margin-top:44px;border-radius:24px;overflow:hidden;aspect-ratio:21/9;min-height:310px;background:linear-gradient(135deg,rgba(var(--ac),.24),rgba(var(--ac2),.15));box-shadow:0 32px 70px -30px rgba(27,25,23,.35)}
.vt-showcase .fx{position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none}
.vt-frame{position:absolute;inset:-24px 0;z-index:1}.vt-frame img{width:100%;height:100%;object-fit:cover;filter:contrast(1.03)}
.vt-showcase::after{content:"";position:absolute;inset:0;z-index:2;background:linear-gradient(180deg,rgba(15,15,15,.08) 0%,rgba(15,15,15,.42) 100%);pointer-events:none}
.vt-chip{position:absolute;z-index:4;display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border-radius:999px;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);font-size:.82rem;color:var(--ink);box-shadow:0 12px 26px -12px rgba(0,0,0,.35)}
.vt-chip.tl{left:20px;top:20px}.vt-chip.tr{right:20px;top:20px}.vt-chip span:last-child{color:var(--mu)}.vt-chip .ic{color:var(--p)}
.vt-live-wrap{position:absolute;left:22px;bottom:22px;z-index:4}
.vt-sec{padding:88px 0}.vt-sec.vt-compact{padding:52px 0}.vt-alt{background:var(--alt);border-block:1px solid var(--line)}
.vt-label{display:inline-block;font-family:"JetBrains Mono",monospace;font-size:.74rem;text-transform:uppercase;letter-spacing:.14em;color:var(--p);margin-bottom:12px}
.vt-label.light{color:rgba(255,255,255,.7)}
.vt-about{display:grid;grid-template-columns:1.15fr .85fr;gap:52px;align-items:center}
.vt-statement{font-size:clamp(1.45rem,2.5vw,2rem);line-height:1.45}
.vt-subphoto{border-radius:20px;overflow:hidden;aspect-ratio:4/3;background:linear-gradient(135deg,rgba(var(--ac),.2),rgba(var(--ac2),.12));box-shadow:0 24px 56px -26px rgba(27,25,23,.25)}
.vt-subphoto img{width:100%;height:100%;object-fit:cover}
.vt-head{max-width:640px;margin-bottom:40px}.vt-head h2,.vt-loc h2{font-size:clamp(1.85rem,3.2vw,2.65rem);line-height:1.15}
.vt-rows{border-top:1px solid var(--line)}
.vt-row{display:grid;grid-template-columns:68px 1fr 1.35fr 40px;gap:24px;align-items:center;padding:26px 12px;border-bottom:1px solid var(--line);transition:background .25s,padding .25s}
.vt-row:hover{background:rgba(255,255,255,.72);padding-inline:22px}
.vt-n{font-family:"JetBrains Mono",monospace;font-size:.82rem;color:var(--p)}
.vt-row h3{font-family:"Source Serif 4",Georgia,serif;font-size:1.38rem;font-weight:500}.vt-row p{color:var(--mu);font-size:.95rem}
.vt-go{color:var(--p);transition:transform .25s}.vt-row:hover .vt-go{transform:translateX(4px)}
.vt-cols{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}
.vt-col{background:#fff;border:1px solid var(--line);border-radius:16px;padding:28px}.vt-col h3{font-family:"Source Serif 4",Georgia,serif;font-size:1.32rem;font-weight:500;margin-bottom:8px}.vt-col p{color:var(--mu);font-size:.94rem}
.vt-rev{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:28px}
.vt-score{display:flex;align-items:center;gap:16px}.vt-score-n{font-size:3.2rem;line-height:1}.vt-score small{display:block;color:var(--mu);font-size:.84rem;margin-top:2px}
.vt-rev-copy{flex:1;min-width:220px}.vt-rev-copy h3{font-size:1.15rem;margin-bottom:4px}.vt-rev-copy p{color:var(--mu);font-size:.95rem}
.vt-loc{display:grid;grid-template-columns:.9fr 1.1fr;gap:44px;align-items:center}.vt-loc.solo{grid-template-columns:1fr;max-width:680px}
.vt-addr{font-family:"Source Serif 4",Georgia,serif;font-size:1.45rem;line-height:1.35;margin:14px 0 10px}.vt-muted{color:var(--mu);font-size:.94rem;margin-bottom:24px}
.vt-map-box{border-radius:18px;overflow:hidden;border:1px solid var(--line);min-height:360px}.vt-map{width:100%;height:100%;min-height:360px;border:0}
.vt-cta{background:color-mix(in srgb,var(--p) 22%,#1b1815);color:#fff;padding:88px 0;text-align:center}
.vt-cta-in{max-width:640px}.vt-cta h2{color:#fff;font-size:clamp(2rem,4vw,3.1rem)}.vt-cta-lead{color:rgba(255,255,255,.76);margin:12px auto 0;max-width:48ch}
.vt-foot{background:var(--paper);border-top:1px solid var(--line);padding:32px 0;font-size:.86rem;color:var(--mu)}
.vt-foot-in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px;align-items:center}.vt-foot strong{color:var(--ink)}
@media (max-width:860px){
  .vt-top nav{display:none}.vt-hero{padding:44px 0 60px}.vt-showcase{aspect-ratio:4/3}.vt-chip.tr{display:none}
  .vt-about,.vt-loc{grid-template-columns:1fr;gap:28px}.vt-row{grid-template-columns:44px 1fr;gap:8px 16px}.vt-row p{grid-column:2}.vt-go{display:none}.vt-sec{padding:60px 0}
}
`
}
