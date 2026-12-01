import type { SiteDoc } from '../types'
import {
  atmosphereMarkup, contactLinks, ctaButton, esc, filled, fmtRating, h1Class, headline, icon, mapEmbed, monogram, navLinks, nn, pageShell, parts, photoImg, routeUrl, safeHref, sceneAttrs, stars, themeVars,
} from '../shared'

/**
 * Layout "Agenda Viva" (id: suico):
 * Split moderno assimétrico com painel interativo de horários e sinais em tempo real,
 * feixe curvo animado em Canvas e cartão de confirmação com flip 3D no Motion 14.
 */
export function renderSuico(doc: SiteDoc): string {
  const P = parts(doc)
  const svcs = P.services ? filled(P.services.props.items) : []
  const slots = ['09:30', '11:00', '14:30', '16:15']
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="ag-top"><div class="ag-wrap ag-top-in">
      <a class="ag-logo" href="#inicio"><span class="ag-dot"></span>${esc(P.header.props.name)}</a>
      <nav aria-label="Navegação principal">${navLinks(P)}</nav>
      ${ctaButton(doc, P.header.props.cta_label, 'ag-btn pri sm', false)}
    </div></header>`)
  }

  if (P.hero) {
    const slotList = (svcs.length ? svcs : [{ title: 'Atendimento', text: '' }, { title: 'Avaliação', text: '' }, { title: 'Retorno', text: '' }]).slice(0, 3)
    out.push(`<section id="inicio" class="ag-hero" ${sceneAttrs('agenda', P)}>
      ${atmosphereMarkup('ag')}
      <canvas class="fx" aria-hidden="true"></canvas>
      <div class="ag-wrap ag-hero-grid">
        <div class="ag-hero-copy">
          <span class="ag-kick m-in"><i></i>${esc(P.hero.props.eyebrow)}</span>
          <h1${h1Class(P.hero.props.headline)}>${headline(P.hero.props.headline)}</h1>
          <p class="ag-lead m-in">${esc(P.hero.props.subheadline)}</p>
          <div class="ag-actions m-in">
            ${ctaButton(doc, P.hero.props.cta_label, 'ag-btn pri lg')}
            ${P.services ? `<a class="ag-btn lg" href="#servicos">${esc(P.services.props.title)}</a>` : ''}
          </div>
          ${P.reviews ? `<div class="ag-trust m-in"><span class="stars">${stars(P.reviews.props.rating)}</span> <strong>${esc(fmtRating(P.reviews.props.rating))}</strong><span>· ${esc(P.reviews.props.count)} avaliações no Google</span></div>` : ''}
        </div>

        <div class="ag-board m-in">
          <div class="ag-board-head">
            <span class="ag-badge-live"><i></i> Agenda em tempo real</span>
            <span class="ag-mono">${esc(P.city || 'Atendimento')}</span>
          </div>
          <div class="ag-slots">
            ${slotList
              .map(
                (s, k) => `<div class="ag-slot${k === 0 ? ' active' : ''}">
                  <span class="ag-time">${slots[k % slots.length]}</span>
                  <div class="ag-slot-info"><strong>${esc(s.title)}</strong><span>${esc(s.text || 'Atendimento com hora marcada')}</span></div>
                  <span class="ag-slot-tag">${k === 0 ? 'Confirmado' : 'Disponível'}</span>
                </div>`,
              )
              .join('')}
          </div>
          <div class="ag-compose-row">
            <div class="cbox"><span class="lab">WhatsApp</span><span class="txt ag-type">Olá! Horário reservado em ${esc(P.city || 'sua região')} —</span><i class="caret"></i></div>
          </div>
          <div class="ag-reply-wrap">
            <div class="tbox reply ag-reply"><span class="tg route">Confirmado</span>“Perfeito, pode confirmar às 14h!”</div>
          </div>
        </div>
      </div>
    </section>`)
  }

  if (P.services) {
    out.push(`<section id="servicos" class="ag-sec"><div class="ag-wrap">
      <div class="ag-head rv">
        <span class="ag-mono-lbl">${esc(P.services.props.title)}</span>
        <h2>${esc(P.services.props.intro)}</h2>
      </div>
      <div class="ag-bento stg">${svcs
        .map(
          (i, k) => `<article class="ag-card spot-card">
            <span class="ag-idx">${nn(k)}</span>
            <h3>${esc(i.title)}</h3>
            <p>${esc(i.text)}</p>
          </article>`,
        )
        .join('')}</div>
    </div></section>`)
  }

  if (P.about || P.diffs) {
    out.push(`<section${P.about ? ' id="sobre"' : ''} class="ag-sec ag-tint"><div class="ag-wrap ag-split">
      <div class="rv">
        <span class="ag-mono-lbl">${esc(P.about?.props.title ?? 'Sobre')}</span>
        <h2>${esc(P.name)}</h2>
        ${P.about ? `<p class="ag-text">${esc(P.about.props.text)}</p>` : ''}
        ${
          P.diffs
            ? `<div class="ag-diffs stg">${filled(P.diffs.props.items)
                .map((d) => `<div class="ag-diff"><span class="ag-ck">${icon('check')}</span><div><strong>${esc(d.title)}</strong><p>${esc(d.text)}</p></div></div>`)
                .join('')}</div>`
            : ''
        }
      </div>
      <div class="ag-photo rv" data-parallax="26">
        ${photoImg(P.media.hero, P.media.alt)}
        <div class="ag-photo-cap"><strong>${esc(monogram(P.name))}</strong><span>${esc(P.city || P.name)}</span></div>
      </div>
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="ag-sec ag-compact"><div class="ag-wrap"><div class="ag-rev rv">
      <div class="ag-score"><span class="ag-score-n">${esc(fmtRating(P.reviews.props.rating))}</span><div><span class="stars">${stars(P.reviews.props.rating)}</span><small>${esc(P.reviews.props.count)} avaliações</small></div></div>
      <div class="ag-rev-text"><h3>${esc(P.reviews.props.title)}</h3><p>${esc(P.reviews.props.text)}</p></div>
      ${href ? `<a class="ag-btn" href="${esc(href)}" target="_blank" rel="noopener">Ver no Google ${icon('external')}</a>` : ''}
    </div></div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? `<div class="ag-map-box rv">${mapEmbed(P.loc.props.address, 'ag-map')}</div>` : ''
    out.push(`<section id="localizacao" class="ag-sec ag-tint"><div class="ag-wrap ag-loc${map ? '' : ' solo'}">
      <div class="ag-loc-info rv">
        <span class="ag-mono-lbl">Localização</span>
        <h2>${esc(P.loc.props.title)}</h2>
        <p class="ag-addr">${icon('pin')}<span>${esc(P.loc.props.address)}</span></p>
        <p class="ag-muted">${esc(P.loc.props.hours_note)}</p>
        <a class="ag-btn" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Abrir rota ${icon('external')}</a>
      </div>
      ${map}
    </div></section>`)
  }

  if (P.contact) {
    out.push(`<section id="contato" class="ag-cta"><div class="ag-wrap ag-cta-in rv">
      <div><span class="ag-mono-lbl light">Contato</span><h2>${esc(P.contact.props.title)}</h2><p class="ag-cta-lead">${esc(P.contact.props.text)}</p></div>
      <div class="ag-actions">${contactLinks(P.contact, { main: 'ag-btn white lg', alt: 'ag-btn line lg' })}</div>
    </div></section>`)
  }

  if (P.footer) {
    out.push(`<footer class="ag-foot"><div class="ag-wrap ag-foot-in"><strong>${esc(P.footer.props.name)}</strong><span>${esc(P.footer.props.text)}</span></div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'))
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--base:color-mix(in srgb,var(--p) 6%,#f6f8fb);--ink:#161b22;--mu:#57606a;--line:rgba(22,27,34,.09);--hl-bg:rgba(var(--ac),.16)}
body{font-family:var(--fb);background:#fff;color:var(--ink);font-size:16px;line-height:1.6}
h1,h2,.ag-score-n{font-family:var(--fh);letter-spacing:-.025em}
.ag-wrap{width:min(1180px,100% - 44px);margin-inline:auto;position:relative;z-index:2}
.ag-top{position:sticky;top:0;z-index:40;background:rgba(255,255,255,.86);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.ag-top-in{display:flex;align-items:center;justify-content:space-between;gap:20px;min-height:70px;padding:10px 0}
.ag-logo{display:inline-flex;align-items:center;gap:10px;font-weight:700;font-size:1rem;max-width:340px;line-height:1.2}
.ag-dot{width:10px;height:10px;border-radius:3px;background:var(--p);flex:none}
.ag-top nav{display:flex;gap:28px;font-size:.9rem;color:var(--mu)}.ag-top nav a:hover{color:var(--ink)}
.ag-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:42px;padding:0 18px;border-radius:10px;border:1px solid rgba(22,27,34,.14);background:#fff;color:var(--ink);font-size:.9rem;font-weight:500;transition:transform .24s,background .2s,box-shadow .24s;white-space:nowrap}
.ag-btn:hover{transform:translateY(-1px);border-color:var(--ink)}
.ag-btn.sm{height:38px;padding:0 15px;font-size:.86rem}.ag-btn.lg{height:48px;padding:0 24px;font-size:.95rem;font-weight:600}
.ag-btn.pri{border-color:transparent;background:var(--p);color:var(--pt);box-shadow:inset 0 1px 0 rgba(255,255,255,.26),0 12px 26px -10px rgba(var(--ac),.7)}
.ag-btn.pri:hover{background:color-mix(in srgb,var(--p) 88%,#000)}
.ag-btn.white{background:#fff;color:var(--ink);border-color:#fff}.ag-btn.line{background:transparent;color:#fff;border-color:rgba(255,255,255,.32)}
.ag-hero{position:relative;overflow:hidden;background:var(--base);padding:72px 0 88px;border-bottom:1px solid var(--line)}
.ag-hero .fx{position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none}
.ag-hero-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:52px;align-items:center}
.ag-kick{display:inline-flex;align-items:center;gap:9px;font-size:.75rem;font-weight:600;text-transform:uppercase;letter-spacing:.13em;color:var(--p)}
.ag-kick i{width:7px;height:7px;border-radius:50%;background:var(--p);box-shadow:0 0 0 4px rgba(var(--ac),.16)}
.ag-hero h1{margin-top:16px;font-size:clamp(2.25rem,4.3vw,3.65rem);line-height:1.08;font-weight:700}
.ag-hero h1 em{font-family:"Source Serif 4",Georgia,serif;font-style:italic;font-weight:500;color:var(--p)}
.ag-lead{margin-top:18px;font-size:1.06rem;color:var(--mu);max-width:48ch}
.ag-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.ag-trust{display:inline-flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:24px;font-size:.88rem;color:var(--mu)}.ag-trust strong{color:var(--ink)}
/* Painel interativo de Agenda Viva */
.ag-board{position:relative;z-index:4;background:rgba(255,255,255,.9);backdrop-filter:blur(14px);border:1px solid rgba(22,27,34,.09);border-radius:20px;padding:22px;box-shadow:0 28px 60px -26px rgba(15,23,42,.24)}
.ag-board-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:14px;border-bottom:1px solid var(--line);margin-bottom:14px}
.ag-badge-live{display:inline-flex;align-items:center;gap:7px;font-size:.78rem;font-weight:600;color:var(--ink)}
.ag-badge-live i{width:8px;height:8px;border-radius:50%;background:#16a34a;box-shadow:0 0 0 4px rgba(22,163,74,.18)}
.ag-mono{font-family:"JetBrains Mono",monospace;font-size:.72rem;color:var(--mu)}
.ag-slots{display:grid;gap:10px}
.ag-slot{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;padding:13px 14px;border-radius:12px;border:1px solid var(--line);background:#fff;transition:border-color .25s,background .25s,box-shadow .25s}
.ag-slot.active{border-color:rgba(var(--ac),.45);background:rgba(var(--ac),.05);box-shadow:0 10px 24px -14px rgba(var(--ac),.5)}
.ag-time{font-family:"JetBrains Mono",monospace;font-size:.78rem;font-weight:500;padding:4px 8px;border-radius:7px;background:var(--base);color:var(--ink)}
.ag-slot.active .ag-time{background:var(--p);color:var(--pt)}
.ag-slot-info strong{display:block;font-size:.9rem;line-height:1.25}.ag-slot-info span{display:block;font-size:.78rem;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:210px}
.ag-slot-tag{font-size:.72rem;font-weight:600;padding:4px 8px;border-radius:6px;background:var(--base);color:var(--mu)}
.ag-slot.active .ag-slot-tag{background:#dcfce7;color:#166534}
.ag-compose-row{margin-top:14px;display:flex;justify-content:center}
.ag-reply-wrap{margin-top:12px;display:flex;justify-content:flex-end}
/* Blocos */
.ag-sec{padding:88px 0}.ag-sec.ag-compact{padding:52px 0}.ag-tint{background:var(--base);border-block:1px solid var(--line)}
.ag-mono-lbl{display:inline-block;font-family:"JetBrains Mono",monospace;font-size:.74rem;text-transform:uppercase;letter-spacing:.12em;color:var(--p);margin-bottom:10px}
.ag-mono-lbl.light{color:rgba(255,255,255,.72)}
.ag-head{max-width:640px;margin-bottom:42px}.ag-head h2,.ag-split h2,.ag-loc h2{font-size:clamp(1.75rem,3vw,2.4rem);font-weight:700;line-height:1.18}
.ag-bento{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.ag-card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:28px;transition:transform .25s,box-shadow .25s,border-color .25s}
.ag-card:hover{transform:translateY(-4px);border-color:rgba(var(--ac),.35);box-shadow:0 20px 42px -24px rgba(var(--ac),.28)}
.ag-idx{display:inline-block;font-family:"JetBrains Mono",monospace;font-size:.76rem;color:var(--p);margin-bottom:16px}
.ag-card h3{font-size:1.14rem;font-weight:600;margin-bottom:8px}.ag-card p{font-size:.94rem;color:var(--mu)}
.ag-split{display:grid;grid-template-columns:1.05fr .95fr;gap:52px;align-items:center}
.ag-text{margin-top:14px;color:var(--mu);font-size:1.04rem;line-height:1.7}
.ag-diffs{display:grid;gap:16px;margin-top:26px}
.ag-diff{display:flex;gap:12px;align-items:flex-start}.ag-ck{width:26px;height:26px;border-radius:7px;background:rgba(var(--ac),.12);color:var(--p);display:grid;place-items:center;flex:none;margin-top:2px}
.ag-diff strong{display:block;font-size:.96rem}.ag-diff p{font-size:.9rem;color:var(--mu)}
.ag-photo{position:relative;border-radius:20px;overflow:hidden;aspect-ratio:4/3;background:linear-gradient(135deg,rgba(var(--ac),.22),rgba(var(--ac2),.15));box-shadow:0 24px 56px -26px rgba(15,23,42,.26)}
.ag-photo img{width:100%;height:100%;object-fit:cover}
.ag-photo-cap{position:absolute;right:16px;bottom:16px;display:inline-flex;align-items:center;gap:10px;padding:8px 14px;border-radius:10px;background:rgba(255,255,255,.92);backdrop-filter:blur(8px);font-size:.82rem;font-weight:600}
.ag-photo-cap strong{width:26px;height:26px;border-radius:7px;background:var(--p);color:var(--pt);display:grid;place-items:center;font-size:.72rem}
.ag-rev{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px;padding:30px 34px;border-radius:18px;background:var(--base);border:1px solid var(--line)}
.ag-score{display:flex;align-items:center;gap:14px}.ag-score-n{font-size:2.9rem;font-weight:700;line-height:1}.ag-score small{display:block;color:var(--mu);font-size:.82rem;margin-top:2px}
.ag-rev-text{flex:1;min-width:220px}.ag-rev-text h3{font-size:1.12rem;margin-bottom:4px}.ag-rev-text p{color:var(--mu);font-size:.94rem}
.ag-loc{display:grid;grid-template-columns:.9fr 1.1fr;gap:36px;align-items:stretch}.ag-loc.solo{grid-template-columns:1fr;max-width:680px}
.ag-loc-info{background:#fff;border:1px solid var(--line);border-radius:18px;padding:36px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.ag-addr{display:flex;align-items:flex-start;gap:10px;margin-top:16px;font-size:1rem;font-weight:500}.ag-addr .ic{color:var(--p);margin-top:4px}
.ag-muted{color:var(--mu);font-size:.93rem;margin:10px 0 24px}
.ag-map-box{border-radius:18px;overflow:hidden;border:1px solid var(--line);min-height:350px}.ag-map{width:100%;height:100%;min-height:350px;border:0}
.ag-cta{background:color-mix(in srgb,var(--p) 58%,#0d1522);color:#fff;padding:80px 0}
.ag-cta-in{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:32px}
.ag-cta h2{color:#fff;font-size:clamp(1.85rem,3.4vw,2.6rem);font-weight:700}.ag-cta-lead{color:rgba(255,255,255,.78);margin-top:8px;max-width:46ch}
.ag-foot{background:#fff;border-top:1px solid var(--line);padding:30px 0;font-size:.86rem;color:var(--mu)}
.ag-foot-in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px;align-items:center}.ag-foot strong{color:var(--ink)}
@media (max-width:900px){
  .ag-top nav{display:none}.ag-hero{padding:48px 0 60px}.ag-hero-grid,.ag-split,.ag-loc{grid-template-columns:1fr;gap:32px}.ag-sec{padding:60px 0}
}
`
}
