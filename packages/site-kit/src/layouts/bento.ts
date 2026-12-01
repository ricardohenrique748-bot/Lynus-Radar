import type { SiteDoc } from '../types'
import {
  contactLinks, ctaButton, esc, filled, fmtRating, h1Class, headline, icon, mapEmbed, monogram, navLinks, nn, pageShell, parts, photoImg, routeUrl, safeHref, sceneAttrs, stars, themeVars,
} from '../shared'

/**
 * Layout "Mosaico Bento" (id: bento):
 * Hero em grade bento — título, nota do Google, cidade, foto e serviços em blocos
 * de tamanhos diferentes — sobre uma constelação de pontos que reage ao cursor.
 */
export function renderBento(doc: SiteDoc): string {
  const P = parts(doc)
  const svcs = P.services ? filled(P.services.props.items) : []
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="bx-top"><div class="bx-wrap bx-top-in">
      <a class="bx-logo" href="#inicio"><span class="bx-mono">${esc(monogram(P.header.props.name))}</span>${esc(P.header.props.name)}</a>
      <nav aria-label="Navegação principal">${navLinks(P)}</nav>
      ${ctaButton(doc, P.header.props.cta_label, 'bx-btn pri sm', false)}
    </div></header>`)
  }

  if (P.hero) {
    out.push(`<section id="inicio" class="bx-hero" ${sceneAttrs('mosaico', P)}>
      <canvas class="fx" aria-hidden="true"></canvas>
      <div class="bx-wrap bx-grid">
        <div class="bx-tile bx-main">
          <span class="bx-kick m-in">${esc(P.hero.props.eyebrow)}</span>
          <h1${h1Class(P.hero.props.headline)}>${headline(P.hero.props.headline)}</h1>
          <p class="bx-lead m-in">${esc(P.hero.props.subheadline)}</p>
          <div class="bx-actions m-in">
            ${ctaButton(doc, P.hero.props.cta_label, 'bx-btn pri lg')}
            ${P.services ? `<a class="bx-btn lg" href="#servicos">${esc(P.services.props.title)}</a>` : ''}
          </div>
        </div>
        <div class="bx-tile bx-photo m-in">${photoImg(P.media.hero, P.media.alt)}</div>
        ${
          P.reviews
            ? `<div class="bx-tile bx-score m-in"><span class="bx-n">${esc(fmtRating(P.reviews.props.rating))}</span><span class="stars">${stars(P.reviews.props.rating)}</span><small>${esc(P.reviews.props.count)} avaliações no Google</small></div>`
            : `<div class="bx-tile bx-score m-in"><span class="bx-ico">${icon('chat')}</span><strong>Resposta rápida</strong><small>Fale direto pelo WhatsApp</small></div>`
        }
        <div class="bx-tile bx-city m-in"><span class="bx-ico">${icon('pin')}</span><strong>${esc(P.city || 'Atendimento local')}</strong><small>Atendimento na região</small></div>
        ${svcs
          .slice(0, 2)
          .map((s, k) => `<div class="bx-tile bx-svc m-in"><span class="bx-idx">${nn(k)}</span><strong>${esc(s.title)}</strong></div>`)
          .join('')}
      </div>
    </section>`)
  }

  if (P.services) {
    out.push(`<section id="servicos" class="bx-sec"><div class="bx-wrap">
      <div class="bx-head rv"><span class="bx-lbl">${esc(P.services.props.title)}</span><h2>${esc(P.services.props.intro)}</h2></div>
      <div class="bx-cards stg">${svcs
        .map((i, k) => `<article class="bx-card spot-card${k === 0 ? ' wide' : ''}"><span class="bx-idx">${nn(k)}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></article>`)
        .join('')}</div>
    </div></section>`)
  }

  if (P.about || P.diffs) {
    out.push(`<section${P.about ? ' id="sobre"' : ''} class="bx-sec bx-soft"><div class="bx-wrap bx-about">
      <div class="bx-about-txt rv">
        <span class="bx-lbl">${esc(P.about?.props.title ?? 'Sobre')}</span>
        <h2>${esc(P.name)}</h2>
        ${P.about ? `<p>${esc(P.about.props.text)}</p>` : ''}
      </div>
      ${
        P.diffs
          ? `<div class="bx-diffs stg">${filled(P.diffs.props.items)
              .map((d) => `<div class="bx-diff"><span class="bx-ck">${icon('check')}</span><strong>${esc(d.title)}</strong><p>${esc(d.text)}</p></div>`)
              .join('')}</div>`
          : ''
      }
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="bx-sec bx-tight"><div class="bx-wrap"><div class="bx-rev rv">
      <span class="bx-n">${esc(fmtRating(P.reviews.props.rating))}</span>
      <div><span class="stars">${stars(P.reviews.props.rating)}</span><h3>${esc(P.reviews.props.title)}</h3><p>${esc(P.reviews.props.text)} ${esc(P.reviews.props.count)} avaliações.</p></div>
      ${href ? `<a class="bx-btn" href="${esc(href)}" target="_blank" rel="noopener">Ver no Google ${icon('external')}</a>` : ''}
    </div></div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? `<div class="bx-map rv">${mapEmbed(P.loc.props.address, 'bx-map-f')}</div>` : ''
    out.push(`<section id="localizacao" class="bx-sec bx-soft"><div class="bx-wrap bx-loc${map ? '' : ' solo'}">
      <div class="bx-loc-card rv">
        <span class="bx-lbl">Localização</span><h2>${esc(P.loc.props.title)}</h2>
        <p class="bx-addr">${icon('pin')}<span>${esc(P.loc.props.address)}</span></p>
        <p class="bx-mu">${esc(P.loc.props.hours_note)}</p>
        <a class="bx-btn" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Abrir rota ${icon('external')}</a>
      </div>${map}
    </div></section>`)
  }

  if (P.contact) {
    out.push(`<section id="contato" class="bx-sec"><div class="bx-wrap"><div class="bx-cta rv">
      <div><h2>${esc(P.contact.props.title)}</h2><p>${esc(P.contact.props.text)}</p></div>
      <div class="bx-actions">${contactLinks(P.contact, { main: 'bx-btn white lg', alt: 'bx-btn ghost lg' })}</div>
    </div></div></section>`)
  }

  if (P.footer) {
    out.push(`<footer class="bx-foot"><div class="bx-wrap bx-foot-in"><strong>${esc(P.footer.props.name)}</strong><span>${esc(P.footer.props.text)}</span></div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'))
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--bg:#f5f6f8;--ink:#14171c;--mu:#5d6470;--line:rgba(20,23,28,.08);--hl-bg:rgba(var(--ac),.18)}
body{font-family:var(--fb);background:var(--bg);color:var(--ink);line-height:1.6}
h1,h2,h3,.bx-n{font-family:var(--fh);letter-spacing:-.03em}
.bx-wrap{width:min(1200px,100% - 40px);margin-inline:auto;position:relative;z-index:2}
.bx-top{position:sticky;top:0;z-index:40;background:rgba(245,246,248,.82);backdrop-filter:blur(14px)}
.bx-top-in{display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:68px}
.bx-logo{display:inline-flex;align-items:center;gap:10px;font-weight:700;max-width:340px;line-height:1.2}
.bx-mono{width:34px;height:34px;border-radius:10px;background:var(--ink);color:#fff;display:grid;place-items:center;font-size:.75rem;flex:none}
.bx-top nav{display:flex;gap:26px;font-size:.9rem;color:var(--mu)}.bx-top nav a:hover{color:var(--ink)}
.bx-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 20px;border-radius:999px;border:1px solid var(--line);background:#fff;color:var(--ink);font-weight:600;font-size:.9rem;transition:transform .2s,box-shadow .2s;white-space:nowrap}
.bx-btn:hover{transform:translateY(-2px);box-shadow:0 12px 24px -14px rgba(20,23,28,.35)}
.bx-btn.sm{height:38px;padding:0 16px;font-size:.85rem}.bx-btn.lg{height:50px;padding:0 26px}
.bx-btn.pri{background:var(--p);color:var(--pt);border-color:transparent}
.bx-btn.white{background:#fff;border-color:#fff}.bx-btn.ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.35)}
.bx-hero{position:relative;padding:26px 0 70px;overflow:hidden}
.bx-hero .fx{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}
.bx-grid{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:minmax(150px,auto);gap:14px}
.bx-tile{position:relative;background:#fff;border:1px solid var(--line);border-radius:26px;padding:24px;display:flex;flex-direction:column;justify-content:flex-end;gap:6px;overflow:hidden}
.bx-main{grid-column:span 3;grid-row:span 2;justify-content:center;padding:44px;background:linear-gradient(160deg,#fff 40%,rgba(var(--ac),.07))}
.bx-kick{display:inline-flex;align-self:flex-start;padding:6px 12px;border-radius:999px;background:rgba(var(--ac),.1);color:var(--p);font-size:.76rem;font-weight:600;letter-spacing:.06em;text-transform:uppercase}
.bx-main h1{margin-top:18px;font-size:clamp(2.3rem,4.6vw,4rem);line-height:1.02;font-weight:700;max-width:18ch}
.bx-main h1 em{font-style:normal;color:var(--p)}
.bx-lead{margin-top:16px;color:var(--mu);font-size:1.06rem;max-width:52ch}
.bx-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.bx-photo{grid-row:span 2;padding:0;min-height:320px;background:linear-gradient(135deg,rgba(var(--ac),.3),rgba(var(--ac2),.2))}
.bx-photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.bx-score{background:var(--ink);color:#fff}.bx-score small{color:rgba(255,255,255,.65)}
.bx-n{font-size:3rem;font-weight:700;line-height:1}
.bx-ico{width:38px;height:38px;border-radius:12px;background:rgba(var(--ac),.12);color:var(--p);display:grid;place-items:center;margin-bottom:auto}
.bx-score .bx-ico{background:rgba(255,255,255,.12);color:#fff}
.bx-tile strong{font-size:1.05rem;line-height:1.25}.bx-tile small{font-size:.8rem;color:var(--mu)}
.bx-svc{background:var(--p);color:var(--pt);border-color:transparent}.bx-svc .bx-idx{color:inherit;opacity:.7}
.bx-idx{font-family:"JetBrains Mono",monospace;font-size:.75rem;color:var(--p);margin-bottom:auto}
.bx-sec{padding:84px 0}.bx-tight{padding:30px 0}.bx-soft{background:#fff;border-block:1px solid var(--line)}
.bx-lbl{display:inline-block;font-size:.76rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--p);margin-bottom:10px}
.bx-head{max-width:660px;margin-bottom:36px}.bx-sec h2{font-size:clamp(1.8rem,3.2vw,2.6rem);line-height:1.12}
.bx-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.bx-card{background:#fff;border:1px solid var(--line);border-radius:24px;padding:28px;display:flex;flex-direction:column;gap:8px;min-height:200px;transition:transform .25s}
.bx-card:hover{transform:translateY(-4px)}.bx-card.wide{grid-column:span 2;background:var(--ink);color:#fff}.bx-card.wide p{color:rgba(255,255,255,.7)}
.bx-card h3{font-size:1.25rem;margin-top:auto}.bx-card p{color:var(--mu);font-size:.95rem}
.bx-about{display:grid;grid-template-columns:1fr 1.1fr;gap:48px;align-items:start}
.bx-about-txt p{margin-top:14px;color:var(--mu);font-size:1.05rem;line-height:1.75}
.bx-diffs{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.bx-diff{background:var(--bg);border-radius:22px;padding:22px}.bx-diff strong{display:block;margin:12px 0 4px}.bx-diff p{font-size:.9rem;color:var(--mu)}
.bx-ck{width:30px;height:30px;border-radius:9px;background:var(--p);color:var(--pt);display:grid;place-items:center}
.bx-rev{display:flex;flex-wrap:wrap;align-items:center;gap:26px;background:#fff;border:1px solid var(--line);border-radius:28px;padding:30px 36px}
.bx-rev>div{flex:1;min-width:220px}.bx-rev h3{font-size:1.15rem;margin-top:4px}.bx-rev p{color:var(--mu);font-size:.93rem}
.bx-loc{display:grid;grid-template-columns:.9fr 1.1fr;gap:14px}.bx-loc.solo{grid-template-columns:1fr;max-width:680px}
.bx-loc-card{background:var(--bg);border-radius:28px;padding:38px;display:flex;flex-direction:column;align-items:flex-start}
.bx-addr{display:flex;gap:10px;margin-top:14px;font-weight:500}.bx-addr .ic{color:var(--p);margin-top:4px}
.bx-mu{color:var(--mu);font-size:.92rem;margin:10px 0 22px}
.bx-map{border-radius:28px;overflow:hidden;min-height:340px}.bx-map-f{width:100%;height:100%;min-height:340px;border:0}
.bx-cta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:28px;padding:54px;border-radius:32px;background:var(--p);color:var(--pt)}
.bx-cta h2{color:inherit}.bx-cta p{opacity:.82;margin-top:6px;max-width:46ch}
.bx-foot{padding:28px 0;font-size:.86rem;color:var(--mu)}.bx-foot-in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px}.bx-foot strong{color:var(--ink)}
@media (max-width:980px){.bx-grid{grid-template-columns:1fr 1fr}.bx-main{grid-column:span 2;padding:30px}.bx-photo{grid-column:span 2;grid-row:auto;min-height:240px}.bx-cards{grid-template-columns:1fr 1fr}}
@media (max-width:900px){.bx-top nav{display:none}.bx-about,.bx-loc{grid-template-columns:1fr}.bx-sec{padding:60px 0}.bx-cta{padding:34px}}
@media (max-width:560px){.bx-cards,.bx-diffs{grid-template-columns:1fr}.bx-card.wide{grid-column:auto}}
`
}
