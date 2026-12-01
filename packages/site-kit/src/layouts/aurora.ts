import { motifLayer, MOTIF_CSS } from '../motifs'
import type { Section, SiteDoc } from '../types'
import {
  BOOT, contactLink, esc, filled, headline, icon, MOTION_SCRIPT, MOTION_URL, motifOf, nn, proof, safeColor, safeFont, safeHref, siteName, sizeClass, stars,
} from '../shared'

/** Layout "Aurora": escuro e imersivo, gradientes, vidro, faixa de serviços correndo. */
function section(s: Section, doc: SiteDoc): string {
  const cta = contactLink(doc)
  const ctaBtn = (label: string, cls = 'btn') =>
    cta ? `<a class="${cls}" href="${esc(cta.href)}" target="_blank" rel="noopener">${esc(label)} ${icon('arrow')}</a>` : ''

  switch (s.type) {
    case 'header':
      return `<header class="top"><div class="wrap row"><a class="brand" href="#inicio"><span class="dot" aria-hidden="true"></span>${esc(s.props.name)}</a><nav><a href="#servicos">Serviços</a><a href="#sobre">Sobre</a><a href="#contato">Contato</a></nav>${ctaBtn(s.props.cta_label, 'btn btn-sm')}</div></header>`
    case 'hero': {
      const p = proof(doc)
      const chips = [
        p.rating ? `<span class="chip"><span class="stars sm">${stars(Number(p.rating.replace(',', '.')))}</span><b>${esc(p.rating)}</b> · ${esc(p.count)} avaliações no Google</span>` : '',
        p.wa ? `<span class="chip">${icon('chat')} Atendimento pelo WhatsApp</span>` : '',
      ].join('')
      const art = s.variant === 'split'
        ? `<div class="hero-art" aria-hidden="true"><div class="ring"></div><div class="glass g1">${icon('sparkle', 'ic-lg')}<strong>${esc(siteName(doc))}</strong></div>${p.rating ? `<div class="glass g2"><span class="big" data-count="${esc(p.rating.replace(',', '.'))}">${esc(p.rating)}</span><span><span class="stars sm">${stars(Number(p.rating.replace(',', '.')))}</span><small>${esc(p.count)} avaliações</small></span></div>` : ''}${p.wa ? `<div class="glass g3">${icon('chat')}<span>Fale no WhatsApp</span></div>` : ''}</div>`
        : ''
      const services = doc.sections.find((x) => x.type === 'services')
      const tags = services?.type === 'services' && services.visible ? filled(services.props.items).map((i) => i.title).filter(Boolean) : []
      const marquee = tags.length
        ? `<div class="marquee" aria-hidden="true"><div class="track">${[...tags, ...tags, ...tags, ...tags].map((t) => `<span>${esc(t)}</span>${icon('sparkle')}`).join('')}</div></div>`
        : ''
      return `<section id="inicio" class="hero hero-${s.variant}"><div class="blob b1"></div><div class="blob b2"></div><div class="gridbg"></div>${motifLayer(motifOf(doc))}<div class="wrap hero-grid"><div class="hero-copy"><p class="eyebrow"><span class="pulse"></span>${esc(s.props.eyebrow)}</p><h1 class="${sizeClass(s.props.headline)}">${headline(s.props.headline)}</h1><p class="lead">${esc(s.props.subheadline)}</p><div class="actions">${ctaBtn(s.props.cta_label, 'btn btn-lg')}<a class="btn btn-glass btn-lg" href="#servicos">Ver serviços</a></div>${chips ? `<div class="chips">${chips}</div>` : ''}</div>${art}</div></section>${marquee}`
    }
    case 'about':
      return `<section id="sobre" class="block"><div class="wrap about rv"><div><p class="kicker">${esc(s.props.title)}</p><span class="bar"></span></div><p class="statement">${esc(s.props.text)}</p></div></section>`
    case 'services':
      return `<section id="servicos" class="block alt"><div class="wrap"><div class="head rv"><p class="kicker">Serviços</p><h2>${esc(s.props.title)}</h2><p>${esc(s.props.intro)}</p></div><div class="${s.variant === 'grid' ? 'grid' : 'list'} stg">${filled(s.props.items)
        .map((i, k) => s.variant === 'grid'
          ? `<div class="card"><span class="idx">${nn(k)}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p><span class="go">${icon('arrow')}</span></div>`
          : `<div class="row-item"><span class="idx">${nn(k)}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p><span class="go">${icon('arrow')}</span></div>`)
        .join('')}</div></div></section>`
    case 'differentials':
      return `<section class="block dark"><div class="blob b3"></div>${motifLayer(motifOf(doc), 6)}<div class="wrap"><div class="head rv"><p class="kicker">Diferenciais</p><h2>${esc(s.props.title)}</h2></div><div class="bento stg">${filled(s.props.items)
        .map((i, k) => `<div class="feat${k === 0 ? ' wide' : ''}"><span class="badge-ic">${icon(k === 0 ? 'bolt' : 'check')}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div>`)
        .join('')}</div></div></section>`
    case 'reviews': {
      const href = safeHref(s.props.maps_url)
      const rating = Number.isFinite(s.props.rating) ? s.props.rating.toFixed(1).replace('.', ',') : ''
      return `<section class="block"><div class="wrap"><div class="reviews rv"><div class="score"><span class="num grad" data-count="${esc(Number.isFinite(s.props.rating) ? s.props.rating.toFixed(1) : '')}">${esc(rating)}</span><span class="stars" aria-label="${esc(rating)} de 5">${stars(s.props.rating)}</span><span class="muted">${esc(s.props.count)} avaliações no Google</span></div><div><p class="kicker">Avaliações</p><h2>${esc(s.props.title)}</h2><p class="lead">${esc(s.props.text)}</p>${href ? `<a class="btn btn-ghost" href="${esc(href)}" target="_blank" rel="noopener">Ver avaliações no Google ${icon('arrow')}</a>` : ''}</div></div></div></section>`
    }
    case 'location': {
      const map =
        s.variant === 'map' && s.props.address
          ? `<iframe class="map" title="Mapa" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(s.props.address)}&output=embed"></iframe>`
          : ''
      const rota = s.props.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.props.address)}` : null
      return `<section class="block alt"><div class="wrap loc${map ? '' : ' solo'}"><div class="loc-card rv"><p class="kicker">Localização</p><h2>${esc(s.props.title)}</h2><p class="addr">${icon('pin')}<span>${esc(s.props.address)}</span></p><p class="muted">${esc(s.props.hours_note)}</p>${rota ? `<a class="btn btn-ghost" href="${esc(rota)}" target="_blank" rel="noopener">Como chegar ${icon('arrow')}</a>` : ''}</div>${map ? `<div class="map-wrap rv">${map}</div>` : ''}</div></section>`
    }
    case 'contact': {
      const links: string[] = []
      if (s.props.whatsapp) links.push(`<a class="btn btn-inv btn-lg" href="https://wa.me/${esc(s.props.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">${icon('chat')} ${esc(s.props.cta_label)}</a>`)
      if (s.props.phone) links.push(`<a class="btn btn-line btn-lg" href="tel:${esc(s.props.phone.replace(/[^\d+]/g, ''))}">${icon('phone')} ${esc(s.props.phone)}</a>`)
      const ig = safeHref(s.props.instagram)
      const fb = safeHref(s.props.facebook)
      if (ig) links.push(`<a class="btn btn-line" href="${esc(ig)}" target="_blank" rel="noopener">Instagram</a>`)
      if (fb) links.push(`<a class="btn btn-line" href="${esc(fb)}" target="_blank" rel="noopener">Facebook</a>`)
      return `<section id="contato" class="cta"><div class="wrap"><div class="cta-box rv"><div class="blob b4"></div>${motifLayer(motifOf(doc), 6, 'soft')}<h2>${esc(s.props.title)}</h2><p class="lead">${esc(s.props.text)}</p><div class="actions center">${links.join('')}</div></div></div></section>`
    }
    case 'footer':
      return `<footer class="foot"><div class="wrap row"><strong class="brand"><span class="dot" aria-hidden="true"></span>${esc(s.props.name)}</strong><span class="muted">${esc(s.props.text)}</span></div></footer>`
  }
}

function css(doc: SiteDoc): string {
  const p = doc.theme.palette
  const radius = { sharp: '6px', soft: '14px', round: '24px' }[doc.theme.radius] ?? '14px'
  const head = safeFont(doc.theme.fonts.heading, 'Inter')
  const body = safeFont(doc.theme.fonts.body, 'Inter')
  return `
:root{--p:${safeColor(p.primary, '#15803d')};--pt:${safeColor(p.primaryText, '#ffffff')};--a:${safeColor(p.accent, '#86efac')};--bg:${safeColor(p.bg, '#ffffff')};--sf:${safeColor(p.surface, '#f4f6f8')};--tx:${safeColor(p.text, '#14171c')};--mu:${safeColor(p.muted, '#5d6672')};--r:${radius};--fh:'${head}',system-ui,sans-serif;--fb:'${body}',system-ui,sans-serif;
--ink:color-mix(in srgb,var(--p) 16%,#05060a);--line:color-mix(in srgb,var(--tx) 10%,transparent);--glow:color-mix(in srgb,var(--p) 55%,transparent);
--hl:linear-gradient(100deg,color-mix(in srgb,var(--p) 50%,#fff) 0%,var(--a) 55%,color-mix(in srgb,var(--a) 60%,#fff) 100%)}
*{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth}section{scroll-margin-top:76px}
body{font-family:var(--fb);background:var(--bg);color:var(--tx);line-height:1.6;-webkit-font-smoothing:antialiased;overflow-x:hidden}
h1,h2,h3,.brand{font-family:var(--fh);line-height:1.05;letter-spacing:-.02em}
a{color:inherit;text-decoration:none}
.wrap{width:min(1180px,100% - 40px);margin-inline:auto;position:relative;z-index:1}.center{text-align:center;justify-content:center}
.row{display:flex;align-items:center;justify-content:space-between;gap:20px}
.ic{width:18px;height:18px;flex:none}.ic-lg{width:30px;height:30px;color:var(--a)}
.grad{background:var(--hl);-webkit-background-clip:text;background-clip:text;color:transparent}
.kicker{display:inline-flex;align-items:center;gap:10px;font-size:.78rem;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--p);margin-bottom:14px}
.kicker::before{content:"";width:22px;height:2px;border-radius:2px;background:currentColor}
/* topo */
.top{position:sticky;top:0;z-index:30;background:color-mix(in srgb,var(--ink) 78%,transparent);backdrop-filter:blur(14px) saturate(1.4);-webkit-backdrop-filter:blur(14px) saturate(1.4);border-bottom:1px solid rgba(255,255,255,.08);color:#fff}
.top .row{height:72px}.brand{display:inline-flex;align-items:center;gap:10px;font-size:1.15rem;font-weight:800}
.dot{width:12px;height:12px;border-radius:50%;background:var(--hl);box-shadow:0 0 18px var(--glow)}
.top nav{display:flex;gap:6px;padding:5px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);font-size:.9rem}
.top nav a{padding:7px 16px;border-radius:999px;color:rgba(255,255,255,.75);transition:background .2s,color .2s}.top nav a:hover{background:rgba(255,255,255,.1);color:#fff}
/* botões */
.btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:14px 24px;border-radius:999px;background:var(--p);color:var(--pt);font-weight:700;font-size:.95rem;transition:transform .2s,box-shadow .2s,background .2s;box-shadow:0 14px 34px -12px var(--glow),inset 0 1px 0 rgba(255,255,255,.25)}
.btn:hover{transform:translateY(-2px);box-shadow:0 20px 44px -12px var(--glow),inset 0 1px 0 rgba(255,255,255,.25)}.btn .ic{transition:transform .2s}.btn:hover .ic{transform:translateX(3px)}
.btn-sm{padding:10px 18px;font-size:.85rem}.btn-lg{padding:17px 30px;font-size:1rem}
.btn-glass{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.18);box-shadow:none;backdrop-filter:blur(8px)}.btn-glass:hover{background:rgba(255,255,255,.14);box-shadow:none}
.btn-ghost{background:transparent;color:var(--tx);box-shadow:none;border:1px solid color-mix(in srgb,var(--tx) 20%,transparent)}.btn-ghost:hover{border-color:var(--p);color:var(--p);box-shadow:none}
.btn-inv{background:var(--pt);color:var(--p);box-shadow:0 18px 40px -14px rgba(0,0,0,.45)}
.btn-line{background:transparent;color:var(--pt);border:1px solid color-mix(in srgb,var(--pt) 45%,transparent);box-shadow:none}.btn-line:hover{background:color-mix(in srgb,var(--pt) 12%,transparent);box-shadow:none}
/* hero */
.hero{position:relative;overflow:hidden;isolation:isolate;padding:120px 0 130px;background:var(--ink);color:#fff}
.blob{position:absolute;border-radius:50%;filter:blur(70px);opacity:.65;z-index:0;pointer-events:none;animation:float 16s ease-in-out infinite alternate}
.b1{width:620px;height:620px;right:-140px;top:-220px;background:radial-gradient(circle,var(--p),transparent 65%)}
.b2{width:520px;height:520px;left:-160px;bottom:-260px;background:radial-gradient(circle,var(--a),transparent 65%);opacity:.45;animation-duration:20s}
.gridbg{position:absolute;inset:0;z-index:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:56px 56px;-webkit-mask-image:radial-gradient(ellipse 70% 60% at 50% 40%,#000,transparent);mask-image:radial-gradient(ellipse 70% 60% at 50% 40%,#000,transparent)}
.hero-grid{display:grid;gap:56px;align-items:center}.hero-split .hero-grid{grid-template-columns:1.15fr .85fr}
.hero-centered .hero-copy{text-align:center;max-width:900px;margin-inline:auto}.hero-centered .actions,.hero-centered .chips{justify-content:center}
.hero .eyebrow{display:inline-flex;align-items:center;gap:10px;padding:7px 16px 7px 12px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);font-size:.78rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.88);margin-bottom:26px}
.pulse{width:8px;height:8px;border-radius:50%;background:var(--a);box-shadow:0 0 0 0 var(--a);animation:pulse 2s infinite}
h1{font-weight:800}h1 .w{display:inline-block}
.progress{position:fixed;inset:0 0 auto;height:3px;z-index:50;background:var(--hl);transform-origin:0 50%;transform:scaleX(0)}
.m .hero-copy>*,.m .rv,.m .glass{animation:none}
.m h1 .w,.m .hero-copy>*:not(h1),.m .glass,.m .rv,.m .stg>*{opacity:0}h1.h-s{font-size:clamp(2.8rem,7.4vw,6rem)}h1.h-m{font-size:clamp(2.5rem,5.8vw,4.6rem)}h1.h-l{font-size:clamp(2.2rem,4.6vw,3.7rem)}
.hero-split h1.h-s{font-size:clamp(2.6rem,6vw,5rem)}.hero-split h1.h-m{font-size:clamp(2.3rem,4.8vw,4rem)}.hero-split h1.h-l{font-size:clamp(2rem,3.9vw,3.2rem)}
.hero .lead{font-size:1.2rem;color:rgba(255,255,255,.72);margin-top:24px;max-width:620px}.hero-centered .lead{margin-inline:auto}
.actions{display:flex;flex-wrap:wrap;gap:14px;margin-top:38px}
.chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:34px}
.chip{display:inline-flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);font-size:.86rem;color:rgba(255,255,255,.82)}.chip b{color:#fff}.chip .ic{color:var(--a)}
.hero-copy>*{animation:rise .9s cubic-bezier(.2,.7,.2,1) both}.hero-copy>:nth-child(2){animation-delay:.08s}.hero-copy>:nth-child(3){animation-delay:.16s}.hero-copy>:nth-child(4){animation-delay:.24s}.hero-copy>:nth-child(5){animation-delay:.32s}
.hero-art{position:relative;height:440px}
.ring{position:absolute;inset:6% 8%;border-radius:50%;background:conic-gradient(from 90deg,var(--p),var(--a),color-mix(in srgb,var(--p) 40%,#fff),var(--p));filter:blur(2px);opacity:.9;-webkit-mask:radial-gradient(circle,transparent 57%,#000 58%,#000 70%,transparent 71%);mask:radial-gradient(circle,transparent 57%,#000 58%,#000 70%,transparent 71%);animation:spin 24s linear infinite}
.glass{position:absolute;display:flex;align-items:center;gap:14px;padding:18px 22px;border-radius:calc(var(--r) + 4px);background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 30px 60px -25px rgba(0,0,0,.6);animation:float 7s ease-in-out infinite alternate}
.glass strong{font-family:var(--fh);font-size:1.15rem}.glass small{display:block;color:rgba(255,255,255,.7);font-size:.8rem}
.g1{left:4%;right:14%;top:38%;font-size:1.1rem}.g2{right:0;top:6%;animation-delay:-2s}.g2 .big{font-family:var(--fh);font-size:2.4rem;font-weight:800;line-height:1}.g3{left:0;bottom:6%;animation-delay:-4s}.g3 .ic{color:#25d366}
.marquee{overflow:hidden;background:var(--p);color:var(--pt);padding:18px 0;border-block:1px solid rgba(0,0,0,.08)}
.track{display:flex;align-items:center;gap:28px;width:max-content;animation:slide 38s linear infinite;font-family:var(--fh);font-weight:700;font-size:1.25rem;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap}.track .ic{opacity:.7}
/* blocos */
.block{position:relative;padding:110px 0;overflow:hidden}.alt{background:var(--sf)}
h2{font-size:clamp(2rem,4vw,3.1rem);font-weight:800}
.head{margin-bottom:52px;max-width:680px}.head p:not(.kicker){color:var(--mu);margin-top:14px;font-size:1.05rem}
.about{display:grid;grid-template-columns:.7fr 2fr;gap:48px;align-items:start}
.bar{display:block;width:64px;height:4px;border-radius:4px;background:var(--hl)}
.statement{font-family:var(--fh);font-size:clamp(1.5rem,2.8vw,2.3rem);font-weight:600;line-height:1.3;letter-spacing:-.015em}
.grid{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.card{position:relative;padding:32px 28px 30px;border-radius:calc(var(--r) + 4px);background:var(--bg);border:1px solid var(--line);transition:transform .3s,box-shadow .3s,border-color .3s;overflow:hidden}
.card::after{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;background:var(--hl);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0;transition:opacity .3s;pointer-events:none}
.card:hover{transform:translateY(-6px);box-shadow:0 30px 60px -30px var(--glow)}.card:hover::after{opacity:1}
.idx{font-family:var(--fh);font-size:.9rem;font-weight:800;color:var(--p);letter-spacing:.05em}
.card h3{font-size:1.3rem;margin:26px 0 10px}.card p,.row-item p{color:var(--mu);font-size:.97rem}
.go{position:absolute;right:22px;top:24px;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:color-mix(in srgb,var(--p) 12%,transparent);color:var(--p);transition:transform .3s,background .3s}.card:hover .go{transform:rotate(-45deg);background:var(--p);color:var(--pt)}
.list{border-top:1px solid var(--line)}
.row-item{position:relative;display:grid;grid-template-columns:70px 1fr 1.4fr 48px;gap:24px;align-items:center;padding:30px 8px;border-bottom:1px solid var(--line);transition:background .3s,padding .3s}
.row-item h3{font-size:clamp(1.3rem,2.4vw,1.9rem)}.row-item .go{position:static}.row-item:hover{background:color-mix(in srgb,var(--p) 6%,transparent);padding-inline:20px}.row-item:hover .go{transform:rotate(-45deg);background:var(--p);color:var(--pt)}
.dark{background:var(--ink);color:#fff}.dark .kicker{color:var(--a)}.dark .head p:not(.kicker){color:rgba(255,255,255,.65)}
.b3{width:600px;height:600px;right:-200px;bottom:-300px;background:radial-gradient(circle,var(--p),transparent 65%);opacity:.5}
.bento{display:grid;gap:18px;grid-template-columns:repeat(3,1fr)}
.feat{padding:32px;border-radius:calc(var(--r) + 4px);background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);transition:transform .3s,background .3s}.feat:hover{transform:translateY(-4px);background:rgba(255,255,255,.08)}
.feat.wide{background:linear-gradient(140deg,color-mix(in srgb,var(--p) 55%,transparent),rgba(255,255,255,.04));border-color:color-mix(in srgb,var(--p) 50%,transparent)}
.feat h3{font-size:1.25rem;margin:22px 0 8px}.feat p{color:rgba(255,255,255,.68)}
.badge-ic{display:inline-grid;place-items:center;width:46px;height:46px;border-radius:calc(var(--r) * .8 + 4px);background:var(--hl);color:#06070a;box-shadow:0 12px 30px -10px var(--glow)}
.reviews{display:grid;grid-template-columns:auto 1fr;gap:64px;align-items:center;padding:56px;border-radius:calc(var(--r) + 10px);background:linear-gradient(135deg,color-mix(in srgb,var(--p) 10%,var(--bg)),var(--sf));border:1px solid var(--line)}
.score{display:flex;flex-direction:column;align-items:center;gap:8px;padding:34px 44px;border-radius:calc(var(--r) + 4px);background:var(--bg);border:1px solid var(--line);box-shadow:0 30px 60px -35px var(--glow)}
.num{font-family:var(--fh);font-size:5rem;font-weight:800;line-height:1;background:linear-gradient(100deg,var(--p),color-mix(in srgb,var(--p) 50%,var(--a)));-webkit-background-clip:text;background-clip:text;color:transparent}
.stars{display:flex;gap:2px;color:#f5b301}.stars .ic{width:20px;height:20px}.stars.sm .ic{width:14px;height:14px}.star{fill:currentColor;stroke:none}.star.off{opacity:.25}
.reviews .btn{margin-top:26px}.muted{color:var(--mu);font-size:.92rem}.lead{font-size:1.12rem;color:var(--mu);margin-top:16px}
.loc{display:grid;grid-template-columns:1fr 1.25fr;gap:28px;align-items:stretch}.loc.solo{grid-template-columns:1fr;max-width:720px}
.loc-card{padding:44px;border-radius:calc(var(--r) + 6px);background:var(--bg);border:1px solid var(--line)}.loc-card .btn{margin-top:22px}
.addr{display:flex;gap:12px;margin:20px 0 10px;font-size:1.1rem;font-weight:500}.addr .ic{color:var(--p);margin-top:4px}
.map-wrap{border-radius:calc(var(--r) + 6px);overflow:hidden;border:1px solid var(--line);min-height:360px}.map{width:100%;height:100%;min-height:360px;border:0;display:block}
.cta{padding:40px 0 110px;background:var(--bg)}
.cta-box{position:relative;overflow:hidden;isolation:isolate;text-align:center;padding:90px 40px;border-radius:calc(var(--r) + 14px);background:linear-gradient(125deg,var(--p),color-mix(in srgb,var(--p) 55%,var(--a)));color:var(--pt);box-shadow:0 40px 80px -40px var(--glow)}
.cta-box h2{font-size:clamp(2.2rem,5vw,3.8rem)}.cta-box .lead{color:color-mix(in srgb,var(--pt) 80%,transparent);max-width:560px;margin-inline:auto}
.b4{width:500px;height:500px;right:-120px;top:-240px;background:radial-gradient(circle,rgba(255,255,255,.45),transparent 65%);opacity:.5;z-index:-1}
.foot{padding:40px 0;background:var(--ink);color:#fff}.foot .row{flex-wrap:wrap}.foot .muted{color:rgba(255,255,255,.6)}
.wa-float{position:fixed;right:22px;bottom:22px;z-index:40;display:grid;place-items:center;width:60px;height:60px;border-radius:50%;background:#25d366;color:#fff;box-shadow:0 14px 34px -8px rgba(37,211,102,.7);animation:pulsewa 2.6s infinite}.wa-float .ic{width:28px;height:28px}
@keyframes rise{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
@keyframes float{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,-18px,0)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes slide{to{transform:translateX(-50%)}}
@keyframes pulse{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--a) 70%,transparent)}70%{box-shadow:0 0 0 10px transparent}100%{box-shadow:0 0 0 0 transparent}}
@keyframes pulsewa{0%{box-shadow:0 0 0 0 rgba(37,211,102,.55),0 14px 34px -8px rgba(37,211,102,.7)}70%{box-shadow:0 0 0 16px rgba(37,211,102,0),0 14px 34px -8px rgba(37,211,102,.7)}100%{box-shadow:0 0 0 0 rgba(37,211,102,0),0 14px 34px -8px rgba(37,211,102,.7)}}
@supports (animation-timeline:view()){html:not(.m) .rv{animation:rise linear both;animation-timeline:view();animation-range:entry 0% cover 22%}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}html{scroll-behavior:auto}}
@media (max-width:980px){.bento{grid-template-columns:1fr 1fr}.feat.wide{grid-column:1/-1}.row-item{grid-template-columns:50px 1fr 40px}.row-item p{grid-column:2/3}.row-item .go{grid-row:1;grid-column:3}}
${MOTIF_CSS}
@media (max-width:820px){.top nav{display:none}.hero{padding:80px 0 90px}.hero-split .hero-grid,.reviews,.loc,.about{grid-template-columns:1fr}.hero-art{display:none}.block{padding:76px 0}.bento{grid-template-columns:1fr}.reviews{gap:30px;padding:30px}.score{align-self:start}.loc-card{padding:30px}.cta-box{padding:60px 22px}.about{gap:18px}.actions .btn{flex:1 1 100%}.top .btn-sm{padding:9px 14px}}
`
}

export function renderAurora(doc: SiteDoc): string {
  const head = safeFont(doc.theme.fonts.heading, 'Inter')
  const body = safeFont(doc.theme.fonts.body, 'Inter')
  const families = [...new Set([head, body])].map((f) => `family=${encodeURIComponent(f).replaceAll('%20', '+')}:wght@400;600;700;800`).join('&')
  const contact = doc.sections.find((s) => s.type === 'contact')
  const wa = contact?.type === 'contact' && contact.visible && contact.props.whatsapp ? contact.props.whatsapp.replace(/\D/g, '') : null
  const content = doc.sections.filter((s) => s.visible).map((s) => section(s, doc)).join('\n')

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="${esc(safeColor(doc.theme.palette.primary, '#15803d'))}">
<title>${esc(doc.seo.title)}</title>
<meta name="description" content="${esc(doc.seo.description)}">
<meta property="og:title" content="${esc(doc.seo.title)}">
<meta property="og:description" content="${esc(doc.seo.description)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families}&display=swap">
<link rel="modulepreload" href="${MOTION_URL}">
<style>${css(doc)}</style>
${BOOT}
</head>
<body>
<div class="progress" aria-hidden="true"></div>
${content}
${wa ? `<a class="wa-float" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp">${icon('chat')}</a>` : ''}
${MOTION_SCRIPT}
</body>
</html>`
}
