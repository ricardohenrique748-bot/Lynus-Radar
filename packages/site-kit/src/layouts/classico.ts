import type { SiteDoc } from '../types'
import {
  atmosphereMarkup, contactLinks, ctaButton, esc, filled, fmtRating, h1Class, headline, icon, mapEmbed, monogram, navLinks, nn, pageShell, parts, photoImg, routeUrl, safeHref, sceneAttrs, stars, themeVars,
} from '../shared'

/**
 * Layout "Fluxo Vivo" (id: classico):
 * Inspirado no hero editorial estilo Reachable — atmosfera luminosa com cúpula branca e granulado,
 * Source Serif 4 com marca-texto animado, beacon central com mola, digitação ao vivo,
 * arcos luminosos em Canvas e clientes recebendo confirmação em 3D via Motion 14.
 */
export function renderClassico(doc: SiteDoc): string {
  const P = parts(doc)
  const svcs = P.services ? filled(P.services.props.items) : []
  const firstSvc = svcs[0]?.title ?? 'Atendimento'
  const secondSvc = svcs[1]?.title ?? 'Agendamento'
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="fl-top"><div class="fl-wrap fl-top-in">
      <a class="fl-logo" href="#inicio"><span class="fl-mark">${esc(monogram(P.name))}</span><span>${esc(P.header.props.name)}</span></a>
      <nav aria-label="Navegação principal">${navLinks(P)}</nav>
      <div class="fl-top-acts">${ctaButton(doc, P.header.props.cta_label, 'fl-btn pri sm', false)}</div>
    </div></header>`)
  }

  if (P.hero) {
    out.push(`<section id="inicio" class="fl-hero" ${sceneAttrs('fluxo', P)}>
      ${atmosphereMarkup('fl')}
      <canvas class="fx" aria-hidden="true"></canvas>
      <div class="fl-wrap fl-hero-in">
        <span class="fl-kick m-in"><i></i>${esc(P.hero.props.eyebrow)}</span>
        <h1${h1Class(P.hero.props.headline)}>${headline(P.hero.props.headline)}</h1>
        <p class="fl-lead m-in">${esc(P.hero.props.subheadline)}</p>
        <div class="fl-ctas m-in">
          ${ctaButton(doc, P.hero.props.cta_label, 'fl-btn pri lg')}
          ${P.services ? `<a class="fl-btn lg" href="#servicos">Ver ${esc(P.services.props.title.toLowerCase())}</a>` : ''}
        </div>
      </div>

      <div class="fl-stage">
        <div class="fl-beacon"><div class="btile">${esc(monogram(P.name))}</div></div>
        <div class="fl-compose"><div class="cbox"><span class="lab">WhatsApp · Direto</span><span class="txt">Horário disponível em ${esc(P.city || 'sua região')} —</span><i class="caret"></i></div></div>

        <!-- Prévia estática rica para miniaturas sem JS (some automaticamente quando o Motion inicia) -->
        <div class="fx-static" aria-hidden="true">
          <svg class="fl-static-arcs" viewBox="0 0 1100 220" preserveAspectRatio="none">
            <path d="M550 18 Q360 12 220 128" fill="none" stroke="rgba(var(--ac),.55)" stroke-width="2" stroke-dasharray="4 6"/>
            <path d="M550 18 Q740 12 875 118" fill="none" stroke="rgba(var(--ac),.75)" stroke-width="2.4"/>
            <circle cx="220" cy="128" r="14" fill="none" stroke="rgba(var(--ac),.5)" stroke-width="2" stroke-dasharray="6 4"/>
            <circle cx="875" cy="118" r="7" fill="var(--p)"/>
          </svg>
          <div class="fl-st-card left"><div class="tbox arrow-b"><span class="tg caution">${esc(firstSvc)}</span>Horário disponível em ${esc(P.city || 'sua região')}?</div></div>
          <div class="fl-st-card right"><div class="tbox arrow-b reply"><span class="tg route">Confirmado</span>“Perfeito, nos vemos quinta às 14h!”</div></div>
          ${P.reviews ? `<div class="fl-st-rate"><span class="stars">${stars(P.reviews.props.rating)}</span> <strong>${esc(fmtRating(P.reviews.props.rating))}</strong> · ${esc(P.reviews.props.count)} avaliações</div>` : ''}
        </div>

        <div class="crowd" aria-hidden="true"></div>
      </div>
    </section>`)
  }

  if (P.services) {
    out.push(`<section id="servicos" class="fl-sec"><div class="fl-wrap">
      <div class="fl-head rv">
        <span class="fl-label">${esc(P.services.props.title)}</span>
        <h2>${esc(P.services.props.intro)}</h2>
      </div>
      <div class="fl-grid stg">${svcs
        .map(
          (i, k) => `<article class="fl-card spot-card">
            <div class="fl-card-top"><span class="fl-num">${nn(k)}</span><span class="fl-card-ar">${icon('arrow')}</span></div>
            <h3>${esc(i.title)}</h3>
            <p>${esc(i.text)}</p>
          </article>`,
        )
        .join('')}</div>
    </div></section>`)
  }

  if (P.about) {
    out.push(`<section id="sobre" class="fl-sec fl-tint"><div class="fl-wrap fl-about">
      <div class="fl-photo rv" data-parallax="24">
        ${photoImg(P.media.hero, P.media.alt)}
        ${P.reviews ? `<div class="fl-photo-badge"><span class="stars">${stars(P.reviews.props.rating)}</span> <strong>${esc(fmtRating(P.reviews.props.rating))}</strong><small>${esc(P.reviews.props.count)} no Google</small></div>` : ''}
      </div>
      <div class="rv">
        <span class="fl-label">${esc(P.about.props.title)}</span>
        <h2>${esc(P.name)}</h2>
        <p class="fl-statement">${esc(P.about.props.text)}</p>
        ${
          P.diffs
            ? `<ul class="fl-diffs stg">${filled(P.diffs.props.items)
                .map((d) => `<li><span class="fl-ck">${icon('check')}</span><div><strong>${esc(d.title)}</strong><p>${esc(d.text)}</p></div></li>`)
                .join('')}</ul>`
            : ''
        }
      </div>
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="fl-sec fl-compact"><div class="fl-wrap"><div class="fl-rev rv">
      <div class="fl-score">
        <span class="fl-score-n">${esc(fmtRating(P.reviews.props.rating))}</span>
        <div><span class="stars">${stars(P.reviews.props.rating)}</span><small>${esc(P.reviews.props.count)} avaliações no Google</small></div>
      </div>
      <div class="fl-rev-copy"><h3>${esc(P.reviews.props.title)}</h3><p>${esc(P.reviews.props.text)}</p></div>
      ${href ? `<a class="fl-btn" href="${esc(href)}" target="_blank" rel="noopener">Ver no Google ${icon('external')}</a>` : ''}
    </div></div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? `<div class="fl-map-box rv">${mapEmbed(P.loc.props.address, 'fl-map')}</div>` : ''
    out.push(`<section id="localizacao" class="fl-sec fl-tint"><div class="fl-wrap fl-loc${map ? '' : ' solo'}">
      <div class="fl-loc-card rv">
        <span class="fl-label">Localização</span>
        <h2>${esc(P.loc.props.title)}</h2>
        <p class="fl-addr">${icon('pin')}<span>${esc(P.loc.props.address)}</span></p>
        <p class="fl-muted">${esc(P.loc.props.hours_note)}</p>
        <a class="fl-btn" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Como chegar ${icon('external')}</a>
      </div>
      ${map}
    </div></section>`)
  }

  if (P.contact) {
    out.push(`<section id="contato" class="fl-cta">
      ${atmosphereMarkup('fl2', true)}
      <div class="fl-wrap fl-cta-in rv">
        <span class="fl-label light">${esc(secondSvc)} · Contato direto</span>
        <h2>${esc(P.contact.props.title)}</h2>
        <p class="fl-cta-lead">${esc(P.contact.props.text)}</p>
        <div class="fl-ctas">${contactLinks(P.contact, { main: 'fl-btn white lg', alt: 'fl-btn line lg' })}</div>
      </div>
    </section>`)
  }

  if (P.footer) {
    out.push(`<footer class="fl-foot"><div class="fl-wrap fl-foot-in">
      <strong>${esc(P.footer.props.name)}</strong>
      <span>${esc(P.footer.props.text)}</span>
    </div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'))
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--base:color-mix(in srgb,var(--p) 5%,#f7faf8);--ink:#222423;--ink2:#4a4e4c;--mu:#636865;--line:rgba(28,36,32,.09);--hl-bg:rgba(var(--ac),.17)}
body{font-family:var(--fb);background:#fff;color:var(--ink);font-size:16px;line-height:1.6}
h1,h2,.fl-score-n{font-family:"Source Serif 4",var(--fh),Georgia,serif;font-weight:500;letter-spacing:-.025em}
h3,.fl-logo{font-family:var(--fb);letter-spacing:-.015em}
.fl-wrap{width:min(1180px,100% - 44px);margin-inline:auto;position:relative;z-index:2}
.fl-top{position:sticky;top:0;z-index:40;background:rgba(255,255,255,.82);backdrop-filter:blur(12px);border-bottom:1px solid var(--line);transition:box-shadow .25s}
.fl-top-in{display:flex;align-items:center;justify-content:space-between;gap:20px;min-height:70px;padding:10px 0}
.fl-logo{display:inline-flex;align-items:center;gap:10px;font-weight:700;font-size:1rem;max-width:340px;line-height:1.2}
.fl-mark{width:30px;height:30px;border-radius:9px;background:var(--p);color:var(--pt);display:grid;place-items:center;font-size:.76rem;font-weight:700;flex:none;box-shadow:inset 0 1px 0 rgba(255,255,255,.3)}
.fl-top nav{display:flex;gap:30px;font-size:.9rem;color:var(--ink2)}.fl-top nav a:hover{color:var(--ink)}
.fl-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:42px;padding:0 18px;border-radius:11px;border:1px solid rgba(30,36,32,.12);background:rgba(255,255,255,.82);backdrop-filter:blur(8px);color:var(--ink);font-size:.9rem;font-weight:500;transition:transform .28s cubic-bezier(.3,1.5,.5,1),background .2s,box-shadow .25s;white-space:nowrap}
.fl-btn:hover{background:#fff;transform:translateY(-1px)}
.fl-btn.sm{height:38px;padding:0 15px;font-size:.86rem}.fl-btn.lg{height:48px;padding:0 24px;border-radius:12px;font-size:.96rem;font-weight:600}
.fl-btn.pri{border-color:transparent;background:var(--p);color:var(--pt);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 12px 26px -10px rgba(var(--ac),.72)}
.fl-btn.pri:hover{background:color-mix(in srgb,var(--p) 88%,#000);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 18px 34px -10px rgba(var(--ac),.82)}
.fl-btn.white{background:#fff;color:var(--ink);border-color:#fff}.fl-btn.line{background:transparent;color:#fff;border-color:rgba(255,255,255,.32)}.fl-btn.line:hover{background:rgba(255,255,255,.1)}
.fl-hero{position:relative;overflow:hidden;background:var(--base);padding:76px 0 0;border-bottom:1px solid var(--line)}
.fl-hero .fx{position:absolute;inset:0;width:100%;height:100%;z-index:4;pointer-events:none}
.fl-hero-in{text-align:center;max-width:860px;z-index:6}
.fl-kick{display:inline-flex;align-items:center;gap:10px;font-size:.76rem;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--ink2)}
.fl-kick i{width:7px;height:7px;border-radius:50%;background:var(--p);box-shadow:0 0 0 4px rgba(var(--ac),.16)}
.fl-hero h1{margin:18px auto 0;font-size:clamp(2.5rem,5.8vw,4.7rem);line-height:1.05;font-weight:400;max-width:17ch}
.fl-hero h1 em{font-style:italic;color:var(--p)}
.fl-lead{max-width:58ch;margin:20px auto 0;font-size:1.08rem;color:var(--mu)}
.fl-ctas{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:28px}
.fl-stage{position:relative;height:380px;margin-top:34px;z-index:3}
.fl-beacon{position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:6}
.fl-compose{position:absolute;left:50%;top:80px;transform:translateX(-50%);z-index:6;pointer-events:none}
.crowd{position:absolute;inset:125px 0 0;z-index:2;pointer-events:none;overflow:hidden}
.pw{position:absolute;left:0}.pe{width:100%;height:100%;will-change:transform;transform-origin:50% 88%}.hp{position:relative;width:100%;height:100%}
.pw img{width:100%;height:100%;transition:filter .4s,transform .45s cubic-bezier(.3,1.5,.5,1)}
.ok{position:absolute;left:64%;top:8%;width:22px;height:22px;border-radius:50%;background:var(--p);box-shadow:0 0 0 2.5px #fff,0 6px 12px -4px rgba(var(--ac),.6);display:grid;place-items:center;transform:scale(0);transition:transform .4s cubic-bezier(.3,1.7,.5,1)}
.ok svg{width:12px;height:12px}.pw.done .ok{transform:scale(1)}
.tip{position:absolute;z-index:5;left:0;top:0;pointer-events:none;will-change:transform}.tip .cen{position:absolute;left:0;bottom:0;transform:translateX(-50%)}
/* Prévia estática rica (visível nas miniaturas sem JS) */
.fx-static{position:absolute;inset:24px 0 0;pointer-events:none;z-index:3}
.fl-static-arcs{position:absolute;inset:0;width:100%;height:220px}
.fl-st-card{position:absolute;top:128px}.fl-st-card.left{left:12%}.fl-st-card.right{right:11%}
.fl-st-rate{position:absolute;left:50%;bottom:32px;transform:translateX(-50%);display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:999px;background:rgba(255,255,255,.92);border:1px solid var(--line);font-size:.86rem;color:var(--mu);box-shadow:0 12px 28px -14px rgba(0,0,0,.22)}
.fl-st-rate strong{color:var(--ink)}
/* Blocos */
.fl-sec{padding:92px 0}.fl-sec.fl-compact{padding:56px 0}.fl-tint{background:var(--base);border-block:1px solid var(--line)}
.fl-label{display:inline-block;font-family:"JetBrains Mono",monospace;font-size:.74rem;font-weight:500;text-transform:uppercase;letter-spacing:.12em;color:var(--p);margin-bottom:12px}
.fl-label.light{color:rgba(255,255,255,.72)}
.fl-head{max-width:640px;margin-bottom:44px}.fl-head h2,.fl-about h2,.fl-loc h2{font-size:clamp(1.9rem,3.3vw,2.7rem);line-height:1.15;font-weight:400}
.fl-grid{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(270px,1fr))}
.fl-card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:30px;transition:transform .28s ease,box-shadow .28s ease,border-color .28s ease}
.fl-card:hover{transform:translateY(-4px);border-color:rgba(var(--ac),.3);box-shadow:0 20px 42px -24px rgba(var(--ac),.32)}
.fl-card-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px}
.fl-num{font-family:"JetBrains Mono",monospace;font-size:.78rem;color:var(--p);padding:4px 9px;border-radius:999px;background:rgba(var(--ac),.09)}
.fl-card-ar{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--base);color:var(--p);transition:transform .25s}.fl-card:hover .fl-card-ar{transform:rotate(-45deg);background:var(--p);color:var(--pt)}
.fl-card h3{font-size:1.15rem;font-weight:600;margin-bottom:8px}.fl-card p{color:var(--mu);font-size:.95rem}
.fl-about{display:grid;grid-template-columns:1fr 1.1fr;gap:56px;align-items:center}
.fl-photo{position:relative;border-radius:20px;overflow:hidden;aspect-ratio:4/3;background:linear-gradient(135deg,rgba(var(--ac),.2),rgba(var(--ac2),.12));box-shadow:0 26px 60px -28px rgba(15,23,42,.28)}
.fl-photo img{width:100%;height:100%;object-fit:cover}
.fl-photo-badge{position:absolute;left:18px;bottom:18px;display:flex;align-items:center;gap:8px;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.94);backdrop-filter:blur(10px);box-shadow:0 12px 30px -12px rgba(0,0,0,.3);font-size:.86rem}
.fl-photo-badge small{color:var(--mu);margin-left:2px}
.fl-statement{font-size:1.08rem;color:var(--mu);margin-top:16px;line-height:1.7}
.fl-diffs{list-style:none;margin-top:28px;display:grid;gap:16px}
.fl-diffs li{display:flex;gap:14px;align-items:flex-start}
.fl-ck{width:28px;height:28px;border-radius:8px;background:rgba(var(--ac),.12);color:var(--p);display:grid;place-items:center;flex:none;margin-top:2px}
.fl-diffs strong{display:block;font-size:.98rem;margin-bottom:2px}.fl-diffs p{font-size:.92rem;color:var(--mu)}
.fl-rev{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:28px;padding:34px 38px;border-radius:20px;background:var(--base);border:1px solid var(--line)}
.fl-score{display:flex;align-items:center;gap:16px}.fl-score-n{font-size:3.2rem;line-height:1}.fl-score small{display:block;color:var(--mu);font-size:.84rem;margin-top:3px}
.fl-rev-copy{flex:1;min-width:220px}.fl-rev-copy h3{font-size:1.15rem;font-weight:600;margin-bottom:4px}.fl-rev-copy p{color:var(--mu);font-size:.95rem}
.fl-loc{display:grid;grid-template-columns:.9fr 1.1fr;gap:36px;align-items:stretch}.fl-loc.solo{grid-template-columns:1fr;max-width:680px}
.fl-loc-card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:38px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.fl-addr{display:flex;align-items:flex-start;gap:10px;margin-top:18px;font-size:1rem;font-weight:500}.fl-addr .ic{color:var(--p);margin-top:4px}
.fl-muted{color:var(--mu);font-size:.94rem;margin:10px 0 24px}
.fl-map-box{border-radius:18px;overflow:hidden;border:1px solid var(--line);min-height:360px}.fl-map{width:100%;height:100%;min-height:360px;border:0}
.fl-cta{position:relative;overflow:hidden;background:color-mix(in srgb,var(--p) 32%,#101614);color:#fff;padding:96px 0;text-align:center}
.fl-cta-in{max-width:680px}.fl-cta h2{color:#fff;font-size:clamp(2.1rem,4.2vw,3.3rem);font-weight:400}.fl-cta-lead{color:rgba(255,255,255,.78);margin:14px auto 0;max-width:48ch}
.fl-foot{background:#fff;border-top:1px solid var(--line);padding:32px 0;font-size:.86rem;color:var(--mu)}
.fl-foot-in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px;align-items:center}.fl-foot strong{color:var(--ink)}
@media (max-width:860px){
  .fl-top nav{display:none}.fl-hero{padding:48px 0 0}.fl-stage{height:320px}.fl-st-card{display:none}
  .fl-about,.fl-loc{grid-template-columns:1fr;gap:28px}.fl-sec{padding:64px 0}.fl-rev{padding:26px}
}
`
}
