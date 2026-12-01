import { motifLayer } from '../motifs'
import type { SiteDoc } from '../types'
import { countUp, ctaButton, contactLinks, esc, filled, headline, icon, mapEmbed, pageShell, parts, routeUrl, safeHref, serviceIcon, stars, themeVars } from '../shared'

const wave = (fill: string, flip = false) =>
  `<svg class="sv-wave${flip ? ' flip' : ''}" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true"><path fill="${fill}" d="M0,64 C240,120 480,0 720,48 C960,96 1200,24 1440,64 L1440,120 L0,120 Z"/></svg>`

/** Layout "Suave": tons pastel, cantos bem redondos, bolhas, ondas entre as seções, tipografia amigável. */
export function renderSuave(doc: SiteDoc): string {
  const P = parts(doc)
  const out: string[] = []

  if (P.header) {
    out.push(`<header class="sv-top"><div class="sv-top-in">
      <a class="sv-logo" href="#inicio"><span class="sv-logo-dot">${icon('sparkle')}</span>${esc(P.header.props.name)}</a>
      <nav><a href="#servicos">Serviços</a><a href="#sobre">Sobre</a><a href="#contato">Contato</a></nav>
      ${ctaButton(doc, P.header.props.cta_label, 'sv-btn sm')}
    </div></header>`)
  }

  if (P.hero) {
    out.push(`<section id="inicio" class="hero sv-hero">
      <div class="sv-blob b1" aria-hidden="true"></div><div class="sv-blob b2" aria-hidden="true"></div><div class="sv-blob b3" aria-hidden="true"></div>
      ${motifLayer(P.motif, 10)}
      <div class="sv-wrap hero-grid">
        <div class="hero-copy">
          <p class="sv-pill">${esc(P.hero.props.eyebrow)}</p>
          <h1>${headline(P.hero.props.headline)}</h1>
          <p class="sv-lead">${esc(P.hero.props.subheadline)}</p>
          <div class="sv-actions">${ctaButton(doc, P.hero.props.cta_label, 'sv-btn lg')}<a class="sv-btn lg light" href="#servicos">Conhecer serviços</a></div>
          ${P.reviews ? `<div class="sv-proof"><span class="stars">${stars(P.reviews.props.rating)}</span> <strong>${countUp(P.reviews.props.rating)}</strong> · ${esc(P.reviews.props.count)} avaliações no Google</div>` : ''}
        </div>
      </div>
      ${wave('#ffffff')}
    </section>`)
  }

  if (P.about) {
    out.push(`<section id="sobre" class="sv-block white"><div class="sv-wrap sv-about">
      <div class="sv-bubble rv" aria-hidden="true">${motifLayer(P.motif, 4, 'sv-in')}</div>
      <div class="rv"><p class="sv-kicker">${esc(P.about.props.title)}</p><p class="sv-statement">${esc(P.about.props.text)}</p></div>
    </div></section>`)
  }

  if (P.services) {
    out.push(`<section id="servicos" class="sv-block tint">${wave('#ffffff', true)}<div class="sv-wrap">
      <div class="sv-head rv"><p class="sv-kicker">${esc(P.services.props.title)}</p><h2>${esc(P.services.props.intro)}</h2></div>
      <div class="sv-grid stg">${filled(P.services.props.items)
        .map((i, k) => `<article class="sv-card"><span class="sv-ic c${k % 3}">${icon(serviceIcon(doc, k))}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></article>`)
        .join('')}</div>
    </div>${wave('#ffffff')}</section>`)
  }

  if (P.diffs) {
    out.push(`<section class="sv-block white"><div class="sv-wrap sv-center">
      <div class="sv-head rv"><p class="sv-kicker">Diferenciais</p><h2>${esc(P.diffs.props.title)}</h2></div>
      <div class="sv-chips stg">${filled(P.diffs.props.items)
        .map((i) => `<div class="sv-chip"><span>${icon('check')}</span><div><strong>${esc(i.title)}</strong><small>${esc(i.text)}</small></div></div>`)
        .join('')}</div>
    </div></section>`)
  }

  if (P.reviews) {
    const href = safeHref(P.reviews.props.maps_url)
    out.push(`<section id="avaliacoes" class="sv-block white"><div class="sv-wrap"><div class="sv-review rv">
      <div class="sv-score">${countUp(P.reviews.props.rating, 'sv-score-n')}<span class="stars">${stars(P.reviews.props.rating)}</span><small>${esc(P.reviews.props.count)} avaliações</small></div>
      <div><h2>${esc(P.reviews.props.title)}</h2><p class="sv-lead">${esc(P.reviews.props.text)}</p>
      ${href ? `<a class="sv-btn" href="${esc(href)}" target="_blank" rel="noopener">Ver no Google ${icon('arrow')}</a>` : ''}</div>
    </div></div></section>`)
  }

  if (P.loc) {
    const map = P.loc.variant === 'map' && P.loc.props.address ? mapEmbed(P.loc.props.address, 'sv-map rv') : ''
    out.push(`<section class="sv-block tint">${wave('#ffffff', true)}<div class="sv-wrap sv-loc${map ? '' : ' solo'}">
      <div class="sv-card big rv"><span class="sv-ic c1">${icon('pin')}</span><h2>${esc(P.loc.props.title)}</h2><p class="sv-addr">${esc(P.loc.props.address)}</p><p class="sv-muted">${esc(P.loc.props.hours_note)}</p>
      <a class="sv-btn" href="${esc(routeUrl(P.loc.props.address))}" target="_blank" rel="noopener">Como chegar ${icon('arrow')}</a></div>
      ${map}
    </div>${wave('#ffffff')}</section>`)
  }

  if (P.contact) {
    out.push(`<section id="contato" class="sv-block white"><div class="sv-wrap"><div class="sv-cta rv">
      ${motifLayer(P.motif, 6, 'soft')}
      <h2>${esc(P.contact.props.title)}</h2><p class="sv-lead">${esc(P.contact.props.text)}</p>
      <div class="sv-actions center">${contactLinks(P.contact, { main: 'sv-btn lg white', alt: 'sv-btn lg ghost' })}</div>
    </div></div></section>`)
  }

  if (P.footer) {
    out.push(`<footer class="sv-foot"><div class="sv-wrap sv-foot-in"><strong>${esc(P.footer.props.name)}</strong><span>${esc(P.footer.props.text)}</span></div></footer>`)
  }

  return pageShell(doc, css(doc), out.join('\n'))
}

function css(doc: SiteDoc): string {
  return `
:root{${themeVars(doc)};--tint:color-mix(in srgb,var(--p) 9%,#fff);--tint2:color-mix(in srgb,var(--a) 22%,#fff);--ink:#2a2840;--mu:#6b6984;--r:30px}
body{font-family:var(--fb);background:#fff;color:var(--ink);line-height:1.65}
h1,h2,h3,.sv-logo{font-family:var(--fh);font-weight:700;line-height:1.08;letter-spacing:-.01em}
.sv-wrap{width:min(1140px,100% - 40px);margin-inline:auto;position:relative;z-index:1}
.sv-top{position:fixed;inset:16px 0 auto;z-index:40;pointer-events:none}
.sv-top-in{pointer-events:auto;width:min(1100px,100% - 28px);margin-inline:auto;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:10px 10px 10px 16px;border-radius:999px;background:rgba(255,255,255,.88);backdrop-filter:blur(12px);box-shadow:0 18px 40px -20px color-mix(in srgb,var(--p) 50%,transparent)}
.sv-logo{display:inline-flex;align-items:center;gap:10px;font-size:1.1rem}
.sv-logo-dot{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--tint2);color:var(--p)}
.sv-top nav{display:flex;gap:26px;font-weight:600;color:var(--mu)}.sv-top nav a:hover{color:var(--p)}
.sv-btn{display:inline-flex;align-items:center;gap:10px;padding:14px 24px;border-radius:999px;background:var(--p);color:var(--pt);font-weight:700;box-shadow:0 14px 30px -14px var(--p);transition:transform .25s,box-shadow .25s}
.sv-btn:hover{transform:translateY(-3px) scale(1.02)}.sv-btn.sm{padding:10px 18px;font-size:.9rem}.sv-btn.lg{padding:18px 30px;font-size:1.05rem}
.sv-btn.light{background:#fff;color:var(--ink);box-shadow:0 14px 30px -18px rgba(0,0,0,.3)}.sv-btn.white{background:#fff;color:var(--p)}.sv-btn.ghost{background:rgba(255,255,255,.18);color:#fff;box-shadow:none;border:2px solid rgba(255,255,255,.5)}
.sv-hero{position:relative;overflow:hidden;padding:170px 0 150px;background:var(--tint);text-align:center}
.sv-hero .mo{color:var(--p);opacity:.32}
.sv-blob{position:absolute;border-radius:42% 58% 63% 37% / 41% 44% 56% 59%;filter:blur(4px);opacity:.55;animation:sv-morph 14s ease-in-out infinite alternate}
.sv-blob.b1{width:420px;height:420px;left:-120px;top:60px;background:var(--tint2)}
.sv-blob.b2{width:340px;height:340px;right:-80px;top:20px;background:color-mix(in srgb,var(--p) 22%,#fff);animation-delay:-5s}
.sv-blob.b3{width:260px;height:260px;left:45%;bottom:-80px;background:color-mix(in srgb,var(--a) 35%,#fff);animation-delay:-9s}
@keyframes sv-morph{to{border-radius:63% 37% 38% 62% / 55% 61% 39% 45%;transform:translate(20px,-14px) rotate(12deg)}}
.hero-copy{max-width:860px;margin-inline:auto}
.sv-pill{display:inline-block;padding:9px 18px;border-radius:999px;background:#fff;color:var(--p);font-weight:700;font-size:.88rem;box-shadow:0 10px 24px -16px var(--p);margin-bottom:26px}
.sv-hero h1{font-size:clamp(2.6rem,6.4vw,5.2rem)}.sv-hero h1 .grad{color:var(--p)}
.sv-lead{font-size:1.18rem;color:var(--mu);margin-top:20px}
.sv-actions{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;margin-top:36px}
.sv-proof{display:inline-flex;align-items:center;gap:8px;margin-top:30px;padding:10px 18px;border-radius:999px;background:#fff;color:var(--mu);font-size:.92rem}.sv-proof strong{color:var(--ink)}
.sv-wave{position:absolute;left:0;bottom:-1px;width:100%;height:90px;z-index:1}.sv-wave.flip{top:-1px;bottom:auto;transform:scaleY(-1)}
.sv-block{position:relative;padding:110px 0}.sv-block.white{background:#fff}.sv-block.tint{background:var(--tint);padding:160px 0}
.sv-kicker{font-weight:800;color:var(--p);text-transform:uppercase;letter-spacing:.12em;font-size:.82rem;margin-bottom:12px}
.sv-about{display:grid;grid-template-columns:.8fr 1.2fr;gap:60px;align-items:center}
.sv-bubble{position:relative;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 30% 30%,var(--tint2),var(--tint));overflow:hidden;box-shadow:inset 0 0 0 14px #fff,0 30px 60px -30px var(--p)}
.sv-bubble .motifs .mo{color:var(--p);opacity:.6}
.sv-statement{font-family:var(--fh);font-size:clamp(1.4rem,2.4vw,2rem);font-weight:600;line-height:1.4}
.sv-head{margin-bottom:46px;max-width:680px}.sv-head h2{font-size:clamp(2rem,4vw,3.2rem)}.sv-center{text-align:center}.sv-center .sv-head{margin-inline:auto}
.sv-grid{display:grid;gap:22px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.sv-card{padding:32px;border-radius:var(--r);background:#fff;box-shadow:0 24px 50px -32px color-mix(in srgb,var(--p) 60%,transparent);transition:transform .3s}.sv-card:hover{transform:translateY(-8px) rotate(-1deg)}
.sv-card h3{font-size:1.3rem;margin:20px 0 8px}.sv-card p{color:var(--mu)}
.sv-ic{display:grid;place-items:center;width:62px;height:62px;border-radius:22px;background:var(--tint2);color:var(--p)}.sv-ic .ic{width:28px;height:28px}
.sv-ic.c1{background:color-mix(in srgb,var(--p) 16%,#fff)}.sv-ic.c2{background:color-mix(in srgb,#ffd166 40%,#fff);color:#b7791f}
.sv-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:16px}
.sv-chip{display:flex;align-items:center;gap:14px;padding:16px 24px 16px 16px;border-radius:999px;background:var(--tint);text-align:left}
.sv-chip>span{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:var(--p);color:var(--pt)}.sv-chip small{display:block;color:var(--mu)}
.sv-review{display:grid;grid-template-columns:auto 1fr;gap:56px;align-items:center;padding:50px;border-radius:calc(var(--r) + 10px);background:var(--tint)}
.sv-score{display:flex;flex-direction:column;align-items:center;gap:6px;width:200px;height:200px;justify-content:center;border-radius:50%;background:#fff;box-shadow:0 24px 50px -28px var(--p)}
.sv-score-n{font-family:var(--fh);font-size:3.6rem;font-weight:700;line-height:1;color:var(--p)}.sv-score small{color:var(--mu)}
.sv-review h2{font-size:clamp(1.9rem,3.6vw,2.8rem)}.sv-review .sv-btn{margin-top:22px}
.sv-loc{display:grid;grid-template-columns:1fr 1.3fr;gap:30px;align-items:stretch}.sv-loc.solo{grid-template-columns:1fr;max-width:640px}
.sv-card.big h2{font-size:2rem;margin:18px 0 10px}.sv-addr{font-weight:700;font-size:1.1rem}.sv-muted{color:var(--mu);margin:8px 0 22px}
.sv-map{width:100%;height:100%;min-height:380px;border:0;border-radius:var(--r);box-shadow:0 24px 50px -30px var(--p)}
.sv-cta{position:relative;overflow:hidden;text-align:center;padding:90px 30px;border-radius:calc(var(--r) + 16px);background:linear-gradient(135deg,var(--p),color-mix(in srgb,var(--p) 60%,var(--a)));color:var(--pt)}
.sv-cta h2{font-size:clamp(2.2rem,5vw,3.8rem)}.sv-cta .sv-lead{color:color-mix(in srgb,var(--pt) 85%,transparent)}
.sv-foot{padding:36px 0;background:var(--tint)}.sv-foot-in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;color:var(--mu)}.sv-foot strong{color:var(--ink)}
@media (max-width:860px){.sv-top nav{display:none}.sv-about,.sv-review,.sv-loc{grid-template-columns:1fr}.sv-bubble{max-width:280px;margin-inline:auto}.sv-review{padding:30px;justify-items:center;text-align:center}.sv-hero{padding:130px 0 120px}.sv-block{padding:80px 0}.sv-block.tint{padding:120px 0}}
`
}
