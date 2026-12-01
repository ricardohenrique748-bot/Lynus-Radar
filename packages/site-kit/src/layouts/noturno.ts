import type { SiteDoc } from '../types'
import {
  atmosphereMarkup, contactLinks, ctaButton, esc, filled, fmtRating, h1Class, headline, icon, mapEmbed, monogram, navLinks, nn, pageShell, parts, photoImg, routeUrl, safeHref, sceneAttrs, stars, themeVars,
} from '../shared'

/**
 * Layout "Estúdio Cinema" (id: noturno):
 * Estúdio escuro contemporâneo (estilo Linear / Raycast) com grade de feixes luminosos em Canvas,
 * vitrine fotográfica em vidro fosco, digitação ao vivo e cartões com spotlight no cursor via Motion 14.
 */
export function renderNoturno(doc: SiteDoc): string {
  const P = parts(doc)
  const svcs = P.services ? filled(P.services.props.items) : []
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="cn-top"><div class="cn-wrap cn-top-in">
      <a class="cn-logo" href="#inicio"><span class="cn-mk">${esc(monogram(P.name))}</span><span>${esc(P.header.props.name)}</span></a>
      <nav aria-label="Navegação principal">${navLinks(P)}</nav>
      ${ctaButton(doc, P.header.props.cta_label, 'cn-btn pri sm', false)}
    </div></header>`)
  }

  if (P.hero) {
    out.push(`<section id="inicio" class="cn-hero" ${sceneAttrs('cinema', P)}>
      ${atmosphereMarkup('cn', true)}
      <canvas class="fx" aria-hidden="true"></canvas>
      <div class="cn-wrap cn-hero-grid">
        <div>
          <span class="cn-kick m-in"><i></i>${esc(P.hero.props.eyebrow)}</span>
          <h1${h1Class(P.hero.props.headline)}>${headline(P.hero.props.headline)}</h1>
          <p class="cn-lead m-in">${esc(P.hero.props.subheadline)}</p>
          <div class="cn-actions m-in">
            ${ctaButton(doc, P.hero.props.cta_label, 'cn-btn pri lg')}
            ${P.services ? `<a class="cn-btn lg" href="#servicos">Ver ${esc(P.services.props.title.toLowerCase())}</a>` : ''}
          </div>
          ${P.reviews ? `<div class="cn-trust m-in"><span class="stars">${stars(P.reviews.props.rating)}</span> <strong>${esc(fmtRating(P.reviews.props.rating))}</strong><span>· ${esc(P.reviews.props.count)} avaliações no Google</span></div>` : ''}
        </div>

        <div class="cn-showcase m-in">
          <div class="cn-frame">${photoImg(P.media.hero, P.media.alt)}</div>
          <div class="cn-float-top">
            <div class="cbox cn-cbox"><span class="lab">Atendimento</span><span class="txt cn-type">Horário reservado em ${esc(P.city || 'sua região')} —</span><i class="caret"></i></div>
          </div>
          <div class="cn-float-bot">
            <div class="tbox dark-box reply cn-live"><span class="tg route">Confirmado</span>“Atendimento rápido e pontual!”</div>
          </div>
        </div>
      </div>
    </section>`)
  }

  if (P.services) {
    out.push(`<section id="servicos" class="cn-sec"><div class="cn-wrap">
      <div class="cn-head rv"><span class="cn-label">${esc(P.services.props.title)}</span><h2>${esc(P.services.props.intro)}</h2></div>
      <div class="cn-grid stg">${svcs
        .map(
          (i, k) => `<article class="cn-card spot-card">
            <span class="cn-num">${nn(k)}</span>
            <h3>${esc(i.title)}</h3>
            <p>${esc(i.text)}</p>
          </article>`,
        )
        .join('')}</div>
    </div></section>`)
  }

  if (P.about || P.diffs) {
    out.push(`<section${P.about ? ' id="sobre"' : ''} class="cn-sec cn-alt"><div class="cn-wrap cn-split">
      <div class="rv">
        <span class="cn-label">${esc(P.about?.props.title ?? 'Sobre')}</span>
        <h2>${esc(P.name)}</h2>
        ${P.about ? `<p class="cn-text">${esc(P.about.props.text)}</p>` : ''}
        ${
          P.diffs
            ? `<ul class="cn-list stg">${filled(P.diffs.props.items)
                .map((d) => `<li><span class="cn-ck">${icon('check')}</span><div><strong>${esc(d.title)}</strong><p>${esc(d.text)}</p></div></li>`)
                .join('')}</ul>`
            : ''
        }
      </div>
      <div class="cn-subphoto rv" data-parallax="24">${photoImg(P.media.secondary, P.media.alt, false)}</div>
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="cn-sec cn-compact"><div class="cn-wrap"><div class="cn-rev rv">
      <div class="cn-score"><span class="cn-score-n">${esc(fmtRating(P.reviews.props.rating))}</span><div><span class="stars">${stars(P.reviews.props.rating)}</span><small>${esc(P.reviews.props.count)} avaliações</small></div></div>
      <div class="cn-rev-copy"><h3>${esc(P.reviews.props.title)}</h3><p>${esc(P.reviews.props.text)}</p></div>
      ${href ? `<a class="cn-btn" href="${esc(href)}" target="_blank" rel="noopener">Ver no Google ${icon('external')}</a>` : ''}
    </div></div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? `<div class="cn-map-box rv">${mapEmbed(P.loc.props.address, 'cn-map')}</div>` : ''
    out.push(`<section id="localizacao" class="cn-sec cn-alt"><div class="cn-wrap cn-loc${map ? '' : ' solo'}">
      <div class="cn-loc-card rv">
        <span class="cn-label">Localização</span>
        <h2>${esc(P.loc.props.title)}</h2>
        <p class="cn-addr">${icon('pin')}<span>${esc(P.loc.props.address)}</span></p>
        <p class="cn-muted">${esc(P.loc.props.hours_note)}</p>
        <a class="cn-btn" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Como chegar ${icon('external')}</a>
      </div>
      ${map}
    </div></section>`)
  }

  if (P.contact) {
    out.push(`<section id="contato" class="cn-sec cn-cta"><div class="cn-wrap cn-cta-in rv">
      <div><span class="cn-label">Contato</span><h2>${esc(P.contact.props.title)}</h2><p class="cn-lead">${esc(P.contact.props.text)}</p></div>
      <div class="cn-actions">${contactLinks(P.contact, { main: 'cn-btn pri lg', alt: 'cn-btn lg' })}</div>
    </div></section>`)
  }

  if (P.footer) {
    out.push(`<footer class="cn-foot"><div class="cn-wrap cn-foot-in"><strong>${esc(P.footer.props.name)}</strong><span>${esc(P.footer.props.text)}</span></div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'))
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--bg:#0a0d12;--sf:#11161f;--ink:#f1f3f5;--mu:#94a3b8;--line:rgba(255,255,255,.09);--hl-bg:rgba(var(--ac),.34)}
body{font-family:var(--fb);background:var(--bg);color:var(--ink);font-size:16px;line-height:1.62}
h1,h2,.cn-score-n{font-family:var(--fh);letter-spacing:-.025em;color:#fff}
.cn-wrap{width:min(1180px,100% - 44px);margin-inline:auto;position:relative;z-index:2}
.cn-top{position:sticky;top:0;z-index:40;background:rgba(10,13,18,.84);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.cn-top-in{display:flex;align-items:center;justify-content:space-between;gap:20px;min-height:70px;padding:10px 0}
.cn-logo{display:inline-flex;align-items:center;gap:10px;font-weight:700;font-size:1rem;color:#fff;max-width:340px;line-height:1.2}
.cn-mk{width:30px;height:30px;border-radius:8px;background:var(--p);color:var(--pt);display:grid;place-items:center;font-size:.76rem;font-weight:700;flex:none}
.cn-top nav{display:flex;gap:28px;font-size:.88rem;color:var(--mu)}.cn-top nav a:hover{color:#fff}
.cn-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:42px;padding:0 18px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#fff;font-size:.9rem;font-weight:500;transition:transform .24s,background .2s,border-color .2s;white-space:nowrap}
.cn-btn:hover{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.32);transform:translateY(-1px)}
.cn-btn.sm{height:38px;padding:0 15px;font-size:.86rem}.cn-btn.lg{height:48px;padding:0 24px;font-size:.95rem;font-weight:600}
.cn-btn.pri{border-color:transparent;background:#fff;color:#0a0d12;box-shadow:0 12px 28px -12px rgba(255,255,255,.45)}
.cn-btn.pri:hover{background:#e2e8f0;color:#0a0d12}
.cn-hero{position:relative;overflow:hidden;padding:78px 0 90px;border-bottom:1px solid var(--line)}
.cn-hero .fx{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}
.cn-hero-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:52px;align-items:center}
.cn-kick{display:inline-flex;align-items:center;gap:9px;font-family:"JetBrains Mono",monospace;font-size:.74rem;text-transform:uppercase;letter-spacing:.14em;color:color-mix(in srgb,var(--a) 75%,#fff)}
.cn-kick i{width:7px;height:7px;border-radius:50%;background:var(--a);box-shadow:0 0 0 4px rgba(var(--ac2),.25)}
.cn-hero h1{margin-top:16px;font-size:clamp(2.25rem,4.3vw,3.6rem);line-height:1.08;font-weight:700}
.cn-hero h1 em{font-family:"Source Serif 4",Georgia,serif;font-style:italic;font-weight:400;color:color-mix(in srgb,var(--a) 75%,#fff)}
.cn-lead{margin-top:18px;font-size:1.05rem;color:var(--mu);max-width:48ch}
.cn-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.cn-trust{display:inline-flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:24px;font-size:.88rem;color:var(--mu)}.cn-trust strong{color:#fff}
/* Vitrine escura */
.cn-showcase{position:relative;aspect-ratio:4/3;border-radius:22px;overflow:hidden;border:1px solid rgba(255,255,255,.12);background:linear-gradient(135deg,rgba(var(--ac),.28),rgba(17,22,31,.9));box-shadow:0 32px 70px -28px rgba(0,0,0,.75)}
.cn-frame{position:absolute;inset:0}.cn-frame img{width:100%;height:100%;object-fit:cover;filter:brightness(.82) contrast(1.06)}
.cn-showcase::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,13,18,.2) 0%,rgba(10,13,18,.72) 100%);pointer-events:none}
.cn-float-top{position:absolute;left:16px;right:16px;top:16px;z-index:3;display:flex;justify-content:flex-start}
.cn-cbox{background:rgba(15,19,27,.86);border-color:rgba(255,255,255,.14);color:#f1f5f9}.cn-cbox .lab{background:rgba(var(--ac),.35);color:#fff}
.cn-float-bot{position:absolute;left:16px;right:16px;bottom:16px;z-index:3;display:flex;justify-content:flex-end}
/* Seções */
.cn-sec{padding:88px 0;border-bottom:1px solid var(--line)}.cn-sec.cn-compact{padding:54px 0}.cn-alt{background:var(--sf)}
.cn-label{display:inline-block;font-family:"JetBrains Mono",monospace;font-size:.74rem;text-transform:uppercase;letter-spacing:.14em;color:color-mix(in srgb,var(--a) 75%,#fff);margin-bottom:10px}
.cn-head{max-width:640px;margin-bottom:42px}.cn-head h2,.cn-split h2,.cn-loc h2,.cn-cta h2{font-size:clamp(1.75rem,3vw,2.4rem);font-weight:700;line-height:1.18}
.cn-grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.cn-card{background:var(--sf);border:1px solid var(--line);border-radius:16px;padding:28px;transition:transform .25s,border-color .25s}
.cn-card:hover{transform:translateY(-4px);border-color:rgba(255,255,255,.22)}
.cn-num{display:inline-block;font-family:"JetBrains Mono",monospace;font-size:.76rem;color:color-mix(in srgb,var(--a) 75%,#fff);margin-bottom:14px}
.cn-card h3{font-size:1.14rem;color:#fff;margin-bottom:8px}.cn-card p{font-size:.94rem;color:var(--mu)}
.cn-split{display:grid;grid-template-columns:1.05fr .95fr;gap:52px;align-items:center}
.cn-text{margin-top:14px;color:var(--mu);font-size:1.04rem;line-height:1.7}
.cn-list{list-style:none;margin-top:26px;display:grid;gap:14px}.cn-list li{display:flex;gap:12px;align-items:flex-start}
.cn-ck{width:26px;height:26px;border-radius:7px;background:rgba(var(--ac),.28);color:#fff;display:grid;place-items:center;flex:none;margin-top:2px}
.cn-list strong{display:block;font-size:.96rem;color:#fff}.cn-list p{font-size:.9rem;color:var(--mu)}
.cn-subphoto{border-radius:20px;overflow:hidden;aspect-ratio:4/3;border:1px solid var(--line);background:rgba(var(--ac),.15)}
.cn-subphoto img{width:100%;height:100%;object-fit:cover}
.cn-rev{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px;padding:30px 34px;border-radius:18px;background:var(--sf);border:1px solid var(--line)}
.cn-score{display:flex;align-items:center;gap:14px}.cn-score-n{font-size:2.9rem;font-weight:700;line-height:1}.cn-score small{display:block;color:var(--mu);font-size:.82rem;margin-top:2px}
.cn-rev-copy{flex:1;min-width:220px}.cn-rev-copy h3{font-size:1.12rem;color:#fff;margin-bottom:4px}.cn-rev-copy p{color:var(--mu);font-size:.94rem}
.cn-loc{display:grid;grid-template-columns:.9fr 1.1fr;gap:36px;align-items:stretch}.cn-loc.solo{grid-template-columns:1fr;max-width:680px}
.cn-loc-card{background:var(--bg);border:1px solid var(--line);border-radius:18px;padding:36px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.cn-addr{display:flex;align-items:flex-start;gap:10px;margin-top:16px;font-size:1rem;color:#fff}.cn-addr .ic{color:var(--a);margin-top:4px}
.cn-muted{color:var(--mu);font-size:.93rem;margin:10px 0 24px}
.cn-map-box{border-radius:18px;overflow:hidden;border:1px solid var(--line);min-height:350px}.cn-map{width:100%;height:100%;min-height:350px;border:0;filter:grayscale(.35) contrast(1.04)}
.cn-cta-in{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:32px}
.cn-foot{padding:30px 0;font-size:.86rem;color:var(--mu)}.cn-foot-in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px;align-items:center}.cn-foot strong{color:#fff}
@media (max-width:900px){
  .cn-top nav{display:none}.cn-hero{padding:48px 0 60px}.cn-hero-grid,.cn-split,.cn-loc{grid-template-columns:1fr;gap:32px}.cn-sec{padding:60px 0}
}
`
}
