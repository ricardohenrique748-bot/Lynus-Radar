import type { SiteDoc } from '../types'
import {
  contactLinks, ctaButton, esc, filled, fmtRating, h1Class, headline, icon, mapEmbed, navLinks, nn, pageShell, parts, photoImg, routeUrl, safeHref, sceneAttrs, stars, themeVars,
} from '../shared'

/**
 * Layout "Terminal Neon" (id: terminal):
 * Estética tech escura com fonte monoespaçada, brilho neon na cor da marca,
 * janela de terminal que "executa" os serviços da empresa e chuva de partículas em Canvas.
 */
export function renderTerminal(doc: SiteDoc): string {
  const P = parts(doc)
  const svcs = P.services ? filled(P.services.props.items) : []
  const slug = P.name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'empresa'
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="tm-top"><div class="tm-wrap tm-top-in">
      <a class="tm-logo" href="#inicio"><span class="tm-prompt">&gt;_</span>${esc(P.header.props.name)}</a>
      <nav aria-label="Navegação principal">${navLinks(P)}</nav>
      ${ctaButton(doc, P.header.props.cta_label, 'tm-btn neon sm', false)}
    </div></header>`)
  }

  if (P.hero) {
    out.push(`<section id="inicio" class="tm-hero" ${sceneAttrs('terminal', P)}>
      <canvas class="fx" aria-hidden="true"></canvas>
      <div class="tm-grid-bg" aria-hidden="true"></div>
      <div class="tm-wrap tm-hero-grid">
        <div>
          <span class="tm-kick m-in">// ${esc(P.hero.props.eyebrow)}</span>
          <h1${h1Class(P.hero.props.headline)}>${headline(P.hero.props.headline)}</h1>
          <p class="tm-lead m-in">${esc(P.hero.props.subheadline)}</p>
          <div class="tm-actions m-in">
            ${ctaButton(doc, P.hero.props.cta_label, 'tm-btn neon lg')}
            ${P.services ? `<a class="tm-btn lg" href="#servicos">${esc(P.services.props.title)}</a>` : ''}
          </div>
        </div>
        <div class="tm-win m-in" aria-label="Resumo do atendimento">
          <div class="tm-bar"><i></i><i></i><i></i><span>${esc(slug)} — atendimento</span></div>
          <div class="tm-body">
            <p class="tm-cmd"><span class="tm-ps">$</span> atendimento --local ${esc(P.city ? `"${P.city}"` : 'regiao')}</p>
            <div class="tm-out">${svcs
              .slice(0, 4)
              .map((s) => `<div class="tm-row ok"><span class="tm-k">✓</span><span>${esc(s.title)}</span></div>`)
              .join('')}${P.reviews ? `<div class="tm-row st"><span class="tm-k">★</span><span>${esc(fmtRating(P.reviews.props.rating))} ★ · ${esc(P.reviews.props.count)} avaliações</span></div>` : ''}</div>
            <p class="tm-cmd"><span class="tm-ps">$</span> <span class="tm-caret"></span></p>
          </div>
        </div>
      </div>
    </section>`)
  }

  if (P.services) {
    out.push(`<section id="servicos" class="tm-sec"><div class="tm-wrap">
      <div class="tm-head rv"><span class="tm-lbl">./${esc(P.services.props.title)}</span><h2>${esc(P.services.props.intro)}</h2></div>
      <div class="tm-cards stg">${svcs
        .map((i, k) => `<article class="tm-card spot-card"><span class="tm-idx">[${nn(k)}]</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></article>`)
        .join('')}</div>
    </div></section>`)
  }

  if (P.about || P.diffs) {
    out.push(`<section${P.about ? ' id="sobre"' : ''} class="tm-sec tm-alt"><div class="tm-wrap tm-about">
      <div class="rv">
        <span class="tm-lbl">./${esc(P.about?.props.title ?? 'Sobre')}</span>
        <h2>${esc(P.name)}</h2>
        ${P.about ? `<p class="tm-text">${esc(P.about.props.text)}</p>` : ''}
        ${
          P.diffs
            ? `<ul class="tm-diffs">${filled(P.diffs.props.items)
                .map((d) => `<li><span class="tm-k">+</span><div><strong>${esc(d.title)}</strong><p>${esc(d.text)}</p></div></li>`)
                .join('')}</ul>`
            : ''
        }
      </div>
      <div class="tm-photo rv">${photoImg(P.media.hero, P.media.alt)}<span class="tm-scan" aria-hidden="true"></span></div>
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="tm-sec tm-tight"><div class="tm-wrap"><div class="tm-rev rv">
      <span class="tm-n">${esc(fmtRating(P.reviews.props.rating))}</span>
      <div><span class="stars">${stars(P.reviews.props.rating)}</span><h3>${esc(P.reviews.props.title)}</h3><p>${esc(P.reviews.props.count)} avaliações · ${esc(P.reviews.props.text)}</p></div>
      ${href ? `<a class="tm-btn" href="${esc(href)}" target="_blank" rel="noopener">Ver no Google ${icon('external')}</a>` : ''}
    </div></div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? `<div class="tm-map rv">${mapEmbed(P.loc.props.address, 'tm-map-f')}</div>` : ''
    out.push(`<section id="localizacao" class="tm-sec tm-alt"><div class="tm-wrap tm-loc${map ? '' : ' solo'}">
      <div class="tm-box rv">
        <span class="tm-lbl">./localizacao</span><h2>${esc(P.loc.props.title)}</h2>
        <p class="tm-addr">${icon('pin')}<span>${esc(P.loc.props.address)}</span></p>
        <p class="tm-mu">${esc(P.loc.props.hours_note)}</p>
        <a class="tm-btn" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Abrir rota ${icon('external')}</a>
      </div>${map}
    </div></section>`)
  }

  if (P.contact) {
    out.push(`<section id="contato" class="tm-sec"><div class="tm-wrap"><div class="tm-cta rv">
      <span class="tm-lbl">$ contato --agora</span>
      <h2>${esc(P.contact.props.title)}</h2><p>${esc(P.contact.props.text)}</p>
      <div class="tm-actions">${contactLinks(P.contact, { main: 'tm-btn neon lg', alt: 'tm-btn lg' })}</div>
    </div></div></section>`)
  }

  if (P.footer) {
    out.push(`<footer class="tm-foot"><div class="tm-wrap tm-foot-in"><strong>${esc(P.footer.props.name)}</strong><span>${esc(P.footer.props.text)}</span></div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'))
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--bg:#06080b;--bg2:#0b0f14;--ink:#e6edf3;--mu:#8b98a8;--line:rgba(255,255,255,.08);--neon:color-mix(in srgb,var(--a) 70%,#fff);--hl-bg:rgba(var(--ac2),.35)}
body{font-family:var(--fb);background:var(--bg);color:var(--ink);line-height:1.6}
h1,h2,h3{font-family:var(--fh);letter-spacing:-.03em}
.tm-wrap{width:min(1180px,100% - 40px);margin-inline:auto;position:relative;z-index:2}
.tm-top{position:sticky;top:0;z-index:40;background:rgba(6,8,11,.8);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.tm-top-in{display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:66px}
.tm-logo{display:inline-flex;align-items:center;gap:10px;font-weight:700;max-width:340px;line-height:1.2}
.tm-prompt{font-family:"JetBrains Mono",monospace;color:var(--neon);text-shadow:0 0 12px rgba(var(--ac2),.8)}
.tm-top nav{display:flex;gap:24px;font-family:"JetBrains Mono",monospace;font-size:.8rem;color:var(--mu)}.tm-top nav a:hover{color:var(--neon)}
.tm-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 20px;border-radius:8px;border:1px solid var(--line);background:rgba(255,255,255,.03);color:var(--ink);font-family:"JetBrains Mono",monospace;font-size:.85rem;font-weight:500;white-space:nowrap;transition:all .2s}
.tm-btn:hover{border-color:var(--neon);color:var(--neon)}
.tm-btn.sm{height:38px;padding:0 14px}.tm-btn.lg{height:50px;padding:0 24px}
.tm-btn.neon{background:var(--a);color:#06080b;border-color:transparent;font-weight:600;box-shadow:0 0 24px -4px rgba(var(--ac2),.7)}
.tm-btn.neon:hover{color:#06080b;box-shadow:0 0 36px -2px rgba(var(--ac2),.95)}
.tm-hero{position:relative;overflow:hidden;padding:80px 0 96px;border-bottom:1px solid var(--line)}
.tm-hero .fx{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
.tm-grid-bg{position:absolute;inset:0;z-index:0;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:44px 44px;mask-image:radial-gradient(ellipse at 50% 40%,#000 20%,transparent 75%)}
.tm-hero-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:52px;align-items:center}
.tm-kick{font-family:"JetBrains Mono",monospace;font-size:.82rem;color:var(--neon)}
.tm-hero h1{margin-top:16px;font-size:clamp(2.3rem,4.6vw,3.9rem);line-height:1.05;font-weight:700}
.tm-hero h1 em{font-style:normal;color:var(--neon);text-shadow:0 0 28px rgba(var(--ac2),.55)}
.tm-lead{margin-top:18px;color:var(--mu);font-size:1.06rem;max-width:48ch}
.tm-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.tm-win{border-radius:14px;background:rgba(11,15,20,.92);border:1px solid rgba(var(--ac2),.3);box-shadow:0 0 0 1px rgba(255,255,255,.03),0 30px 80px -30px rgba(var(--ac2),.55);overflow:hidden;backdrop-filter:blur(6px)}
.tm-bar{display:flex;align-items:center;gap:7px;padding:12px 14px;border-bottom:1px solid var(--line);font-family:"JetBrains Mono",monospace;font-size:.74rem;color:var(--mu)}
.tm-bar i{width:11px;height:11px;border-radius:50%;background:#ff5f57}.tm-bar i:nth-child(2){background:#febc2e}.tm-bar i:nth-child(3){background:#28c840}.tm-bar span{margin-left:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tm-body{padding:20px 22px;font-family:"JetBrains Mono",monospace;font-size:.86rem;min-height:250px}
.tm-cmd{color:var(--ink)}.tm-ps{color:var(--neon)}
.tm-out{margin:10px 0;display:grid;gap:6px;min-height:150px}
.tm-row{display:flex;gap:10px;color:var(--mu)}.tm-row.ok span:last-child{color:var(--ink)}.tm-row.go span:last-child{color:var(--neon)}
.tm-k{color:var(--neon);width:14px;flex:none}
.tm-caret{display:inline-block;width:8px;height:16px;background:var(--neon);vertical-align:middle;animation:caret-blink 1s steps(1) infinite}
.tm-sec{padding:92px 0}.tm-tight{padding:32px 0}.tm-alt{background:var(--bg2);border-block:1px solid var(--line)}
.tm-lbl{display:inline-block;font-family:"JetBrains Mono",monospace;font-size:.8rem;color:var(--neon);margin-bottom:12px}
.tm-head{max-width:640px;margin-bottom:40px}.tm-sec h2{font-size:clamp(1.8rem,3.2vw,2.6rem);line-height:1.12}
.tm-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}
.tm-card{padding:26px;border-radius:12px;border:1px solid var(--line);background:linear-gradient(180deg,rgba(255,255,255,.035),transparent);transition:border-color .25s,transform .25s}
.tm-card:hover{border-color:rgba(var(--ac2),.55);transform:translateY(-3px)}
.tm-idx{font-family:"JetBrains Mono",monospace;font-size:.76rem;color:var(--neon)}
.tm-card h3{font-size:1.18rem;margin:16px 0 8px}.tm-card p{color:var(--mu);font-size:.94rem}
.tm-about{display:grid;grid-template-columns:1.05fr .95fr;gap:52px;align-items:center}
.tm-text{margin-top:14px;color:var(--mu);font-size:1.04rem;line-height:1.75}
.tm-diffs{list-style:none;display:grid;gap:12px;margin-top:24px}.tm-diffs li{display:flex;gap:10px}.tm-diffs p{color:var(--mu);font-size:.92rem}
.tm-photo{position:relative;border-radius:14px;overflow:hidden;aspect-ratio:4/3;border:1px solid rgba(var(--ac2),.3);background:rgba(var(--ac),.2)}
.tm-photo img{width:100%;height:100%;object-fit:cover;filter:saturate(.75) contrast(1.05)}
.tm-scan{position:absolute;inset:0;background:repeating-linear-gradient(180deg,rgba(0,0,0,.18) 0 2px,transparent 2px 4px),linear-gradient(180deg,transparent,rgba(var(--ac2),.18));mix-blend-mode:multiply}
.tm-rev{display:flex;flex-wrap:wrap;align-items:center;gap:26px;padding:28px 32px;border-radius:14px;border:1px solid var(--line);background:var(--bg2)}
.tm-rev>div{flex:1;min-width:220px}.tm-rev p{color:var(--mu);font-size:.92rem}
.tm-n{font-family:"JetBrains Mono",monospace;font-size:3rem;color:var(--neon);text-shadow:0 0 24px rgba(var(--ac2),.6);line-height:1}
.tm-loc{display:grid;grid-template-columns:.9fr 1.1fr;gap:16px}.tm-loc.solo{grid-template-columns:1fr;max-width:680px}
.tm-box{padding:36px;border-radius:14px;border:1px solid var(--line);background:var(--bg);display:flex;flex-direction:column;align-items:flex-start}
.tm-addr{display:flex;gap:10px;margin-top:14px}.tm-addr .ic{color:var(--neon);margin-top:4px}.tm-mu{color:var(--mu);font-size:.92rem;margin:10px 0 22px}
.tm-map{border-radius:14px;overflow:hidden;min-height:340px;border:1px solid var(--line)}.tm-map-f{width:100%;height:100%;min-height:340px;border:0;filter:invert(.92) hue-rotate(180deg) saturate(.5)}
.tm-cta{padding:60px 40px;border-radius:18px;border:1px solid rgba(var(--ac2),.35);background:radial-gradient(ellipse at 0 0,rgba(var(--ac2),.22),transparent 60%),var(--bg2)}
.tm-cta p{color:var(--mu);max-width:50ch;margin-top:10px}
.tm-foot{padding:28px 0;border-top:1px solid var(--line);font-size:.84rem;color:var(--mu);font-family:"JetBrains Mono",monospace}.tm-foot-in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px}.tm-foot strong{color:var(--ink)}
@media (max-width:900px){.tm-top nav{display:none}.tm-hero-grid,.tm-about,.tm-loc{grid-template-columns:1fr}.tm-sec{padding:62px 0}.tm-cta{padding:36px 24px}}
@media (prefers-reduced-motion:reduce){.tm-caret{animation:none}}
`
}
