import { EXTRA_SCENES_JS } from './motion-scenes-extra'

/**
 * Motor de cenas vivas em Motion 14 + Canvas 2D.
 * Inspirado em interfaces editoriais interativas (estilo Reachable / 21st.dev):
 * - Usa o pacote real `motion@14.14.0` (animate, stagger, inView, scroll, física de mola)
 *   com fallback automático para Web Animations API se o CDN demorar ou estiver offline.
 * - Contém ZERO dados da empresa no JavaScript: lê textos seguros de atributos `data-*` do DOM.
 * - Cada um dos 6 layouts ativa uma cena viva própria (fluxo, agenda, vitrine, pulso, camadas, cinema).
 */

export const MOTION_URL = 'https://cdn.jsdelivr.net/npm/motion@14.14.0/+esm'

/** Converte hex (#rrggbb) em "r,g,b" para uso em rgba(var(--ac), ...). */
export function hexToRgb(hex: string, fallback = '30,98,82'): string {
  const m = /^#([0-9a-fA-F]{6})$/.exec(hex.trim())
  if (!m) return fallback
  const n = parseInt(m[1]!, 16)
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`
}

/** Fundo atmosférico estilo Reachable: nuvens pastel lentas + cúpula radial branca + granulado editorial. */
export function atmosphereMarkup(uid: string, dark = false): string {
  return `<div class="atm${dark ? ' dark' : ''}" aria-hidden="true">
    <i class="cl c1"></i><i class="cl c2"></i><i class="cl c3"></i><i class="cl c4"></i>
    ${dark ? '' : '<div class="dome"></div>'}
    <svg class="grain"><filter id="gr-${uid}"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#gr-${uid})"/></svg>
  </div>`
}

/**
 * Quebra o título em palavras (<span class="w">) e envolve duas frases-chave
 * em marcadores animados (<span class="ph p1"> e <span class="ph p2"><em>...</em></span>)
 * que acendem em sincronia com a animação viva do hero.
 */
export function kineticHeadline(text: string, escFn: (v: unknown) => string): string {
  const words = text.trim().split(/\s+/).filter(Boolean)
  if (words.length <= 3) {
    return `<span class="ph p2"><em>${words.map((w) => `<span class="w">${escFn(w)}</span>`).join(' ')}</em></span>`
  }
  const p1End = Math.min(2, Math.floor(words.length / 3) || 1)
  const p2Start = Math.max(p1End + 1, words.length - (words.length >= 7 ? 3 : 2))
  const first = words.slice(0, p1End).map((w) => `<span class="w">${escFn(w)}</span>`).join(' ')
  const mid = words.slice(p1End, p2Start).map((w) => `<span class="w">${escFn(w)}</span>`).join(' ')
  const last = words.slice(p2Start).map((w) => `<span class="w">${escFn(w)}</span>`).join(' ')
  return `<span class="ph p1">${first}</span>${mid ? ' ' + mid : ''} <span class="ph p2"><em>${last}</em></span>`
}

/** CSS compartilhado das atmosferas, marcadores animados, bolhas 3D e cenas de Motion. */
export const MOTION_SCENE_CSS = `
/* Atmosfera editorial luminosa (nuvens suaves + cúpula branca + granulado) */
.atm{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}
.atm .cl{position:absolute;border-radius:50%;filter:blur(80px);opacity:.22;will-change:transform}
.atm .c1{left:-12%;top:42%;width:54%;height:80%;background:var(--c1,rgba(var(--ac),.55));animation:atm-d1 22s ease-in-out infinite alternate}
.atm .c2{left:26%;top:54%;width:50%;height:72%;background:var(--c2,rgba(var(--ac2),.5));animation:atm-d2 26s ease-in-out infinite alternate}
.atm .c3{right:-14%;top:36%;width:52%;height:84%;background:var(--c3,rgba(var(--ac),.35));animation:atm-d3 24s ease-in-out infinite alternate}
.atm .c4{left:50%;top:48%;width:28%;height:38%;background:var(--c4,rgba(var(--ac2),.4));animation:atm-d2 19s ease-in-out infinite alternate-reverse}
.atm .dome{position:absolute;left:-26%;right:-26%;top:-52%;height:112%;border-radius:50%;background:radial-gradient(closest-side,#fff 62%,rgba(255,255,255,.86) 78%,rgba(255,255,255,0) 100%)}
.atm.dark .cl{opacity:.16;filter:blur(96px)}
.atm .grain{position:absolute;inset:0;width:100%;height:100%;opacity:.055}
.atm.dark .grain{opacity:.07}
@keyframes atm-d1{to{transform:translate(8%,-6%) scale(1.08)}}
@keyframes atm-d2{to{transform:translate(-7%,-5%) scale(1.1)}}
@keyframes atm-d3{to{transform:translate(-6%,6%) scale(1.06)}}

/* Tipografia cinética + marca-texto animado sincronizado com a cena */
h1 .w{display:inline-block}
.ph{position:relative;display:inline}
.ph::after{content:"";position:absolute;z-index:-1;left:-.05em;right:-.05em;bottom:.08em;height:.3em;border-radius:.1em;background:var(--hl-bg,rgba(var(--ac),.18));transform:scaleX(0);transform-origin:0 50%;opacity:0}
.ph.hit::after{animation:ph-sweep 1.9s cubic-bezier(.5,0,.2,1)}
.ph.lit::after{transform:scaleX(1);opacity:1}
@keyframes ph-sweep{0%{transform:scaleX(0);opacity:1}28%{transform:scaleX(1);opacity:1}76%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}

/* Selo/Beacon central + caixa de digitação ao vivo + bolhas 3D flutuantes */
.btile{width:56px;height:56px;border-radius:16px;background:var(--p);color:var(--pt);display:grid;place-items:center;font-family:var(--fh);font-weight:700;font-size:1.05rem;letter-spacing:-.02em;box-shadow:inset 0 1px 0 rgba(255,255,255,.32),0 0 0 6px rgba(255,255,255,.65),0 0 0 7px rgba(var(--ac),.18),0 18px 34px -12px rgba(var(--ac),.72)}
.cbox{display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 14px 0 6px;border-radius:999px;background:rgba(255,255,255,.94);border:1px solid rgba(25,28,32,.08);box-shadow:0 14px 30px -14px rgba(20,30,28,.35);font-size:12.5px;color:#27272a;white-space:nowrap;max-width:92vw;overflow:hidden}
.cbox .lab{height:20px;padding:0 8px;border-radius:999px;background:rgba(var(--ac),.12);color:var(--p);font:500 10.5px/20px "JetBrains Mono",ui-monospace,monospace;flex:none}
.cbox .txt{overflow:hidden;text-overflow:ellipsis}
.caret{width:1.5px;height:13px;margin-left:-4px;background:var(--p);animation:caret-blink 1s steps(1) infinite;flex:none}
@keyframes caret-blink{50%{opacity:0}}
.tbox{position:relative;display:inline-flex;align-items:center;gap:8px;min-height:36px;padding:6px 13px 6px 7px;border-radius:12px;background:#fff;border:1px solid rgba(25,28,32,.09);box-shadow:0 18px 40px -16px rgba(20,30,28,.34),0 2px 6px -2px rgba(20,30,28,.08);font-size:12.5px;font-weight:600;color:#1f2328;white-space:nowrap}
.tbox.arrow-b::after{content:"";position:absolute;left:50%;bottom:-5px;width:9px;height:9px;margin-left:-5px;background:#fff;border-right:1px solid rgba(25,28,32,.09);border-bottom:1px solid rgba(25,28,32,.09);transform:rotate(45deg)}
.tbox.reply{font-weight:500}
.tbox.dark-box{background:rgba(20,24,33,.92);border-color:rgba(255,255,255,.12);color:#f1f5f9;box-shadow:0 22px 44px -16px rgba(0,0,0,.65)}
.tg{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;font-size:11.5px;font-weight:600;flex:none}
.tg.caution{color:#7c580f;background:#fcf1d4}
.tg.route{color:#166534;background:#dcfce7}
.tg.brand{color:var(--p);background:rgba(var(--ac),.13)}
.tg.plain{color:#4b5563;background:#f1f3f5}
.dark-box .tg.brand{color:#fff;background:rgba(var(--ac),.35)}
.dark-box .tg.route{color:#86efac;background:rgba(22,163,74,.22)}
.dark-box .tg.caution{color:#fde68a;background:rgba(217,119,6,.22)}

/* Revelação de entrada controlada pelo Motion (só oculta quando JS adiciona .m-ready) */
.m-ready h1 .w,.m-ready .m-in,.m-ready .rv,.m-ready .stg>*{opacity:0}
.is-scrolled{box-shadow:0 10px 30px -18px rgba(15,23,42,.2)}

/* Efeito spotlight interativo no cursor (usado no Estúdio Cinema e cards) */
.spot-card{position:relative;overflow:hidden}
.spot-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .25s ease;background:radial-gradient(300px circle at var(--mx,50%) var(--my,50%),rgba(var(--ac),.16),transparent 70%)}
.spot-card:hover::before{opacity:1}

@media (prefers-reduced-motion:reduce){
  .atm .cl,.caret{animation:none!important}
  .m-ready h1 .w,.m-ready .m-in,.m-ready .rv,.m-ready .stg>*{opacity:1!important;transform:none!important;filter:none!important}
}
`

/**
 * Script de pré-inicialização: aplica `.m-ready` antes do primeiro paint para o Motion
 * animar a entrada sem flicker, com timeout de segurança de 2,2s.
 */
export const MOTION_BOOT = `<script>(function(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;var d=document.documentElement;d.classList.add('m-ready');setTimeout(function(){if(!window.__mRun)d.classList.remove('m-ready')},2200)})()</script>`

/**
 * Motor unificado Motion 14 + Canvas 2D para as 6 cenas vivas.
 * Não contém dados interpolados da empresa — lê exclusivamente atributos `data-*` do DOM.
 */
export const MOTION_ENGINE_SCRIPT = `<script type="module">
const MOTION_URL = "${MOTION_URL}";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rootEl = document.documentElement;

/* Fallback WAAPI limpo caso o CDN esteja offline ou lento */
function parseProps(props) {
  const keys = Object.keys(props);
  const f0 = {}, f1 = {};
  let t0 = [], t1 = [];
  for (const k of keys) {
    const v = props[k];
    const [a, b] = Array.isArray(v) ? [v[0], v[v.length - 1]] : [v, v];
    if (k === "x") { t0.push("translateX(" + (typeof a === "number" ? a + "px" : a) + ")"); t1.push("translateX(" + (typeof b === "number" ? b + "px" : b) + ")"); }
    else if (k === "y") { t0.push("translateY(" + (typeof a === "number" ? a + "px" : a) + ")"); t1.push("translateY(" + (typeof b === "number" ? b + "px" : b) + ")"); }
    else if (k === "scale") { t0.push("scale(" + a + ")"); t1.push("scale(" + b + ")"); }
    else if (k === "rotate") { t0.push("rotate(" + a + "deg)"); t1.push("rotate(" + b + "deg)"); }
    else if (k === "rotateX") { t0.push("perspective(700px) rotateX(" + a + "deg)"); t1.push("perspective(700px) rotateX(" + b + "deg)"); }
    else if (k === "scaleX") { t0.push("scaleX(" + a + ")"); t1.push("scaleX(" + b + ")"); }
    else if (k === "transformPerspective") { /* só no Motion */ }
    else { f0[k] = a; f1[k] = b; }
  }
  if (t0.length) { f0.transform = t0.join(" "); f1.transform = t1.join(" "); }
  return [f0, f1];
}
function waapiAnimate(target, props, opts = {}) {
  const els = typeof target === "string" ? [...document.querySelectorAll(target)] : target instanceof Element ? [target] : [...(target || [])];
  const dur = (opts.duration || (opts.type === "spring" ? 0.55 : 0.6)) * 1000;
  const easing = opts.type === "spring" ? "cubic-bezier(0.22, 1.25, 0.36, 1)" : "cubic-bezier(0.2, 0.7, 0.2, 1)";
  const [f0, f1] = parseProps(props);
  const anims = els.map((el, i) => {
    const delay = (typeof opts.delay === "function" ? opts.delay(i, els.length) : (opts.delay || 0)) * 1000;
    const a = el.animate([f0, f1], { duration: dur, delay, easing, fill: "forwards" });
    return a.finished.then(() => {
      Object.assign(el.style, f1);
      try { a.cancel(); } catch {}
    }).catch(() => {});
  });
  return Promise.all(anims);
}
const fallbackStagger = (step = 0.08, o = {}) => (i) => (o.startDelay || 0) + i * step;
function fallbackInView(sel, cb) {
  const els = [...document.querySelectorAll(sel)];
  if (!("IntersectionObserver" in window)) { els.forEach(cb); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
  els.forEach((el) => io.observe(el));
}

let M = null;
if (!reduced) {
  try {
    M = await Promise.race([
      import(MOTION_URL),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 2400)),
    ]);
  } catch {}
}

const animate = M?.animate || waapiAnimate;
const stagger = M?.stagger || fallbackStagger;
const inView = M?.inView || fallbackInView;
const scroll = M?.scroll || null;

window.__mRun = true;

/* 1. Entradas globais no Motion (palavras do título, elementos do hero, scroll reveal).
   Sites compostos (data-motion) têm assinatura de movimento própria, aplicada na cena "composto". */
const ownMotion = !!(document.querySelector(".cx[data-motion],body[data-motion]") && document.querySelector("[data-scene]"));
if (!reduced && !ownMotion) {
  const words = [...document.querySelectorAll("h1 .w")];
  if (words.length) {
    animate(words, { opacity: [0, 1], y: [24, 0], filter: ["blur(8px)", "blur(0px)"] }, { duration: 0.85, ease: [0.2, 0.7, 0.2, 1], delay: stagger(0.065) });
  }
  const heroIns = [...document.querySelectorAll(".m-in")];
  if (heroIns.length) {
    animate(heroIns, { opacity: [0, 1], y: [18, 0] }, { duration: 0.75, ease: [0.2, 0.7, 0.2, 1], delay: stagger(0.09, { startDelay: 0.18 }) });
  }
  inView(".rv", (el) => {
    animate(el, { opacity: [0, 1], y: [30, 0] }, { duration: 0.78, ease: [0.2, 0.7, 0.2, 1] });
  }, { margin: "0px 0px -8% 0px" });
  inView(".stg", (el) => {
    const kids = [...el.children];
    if (kids.length) animate(kids, { opacity: [0, 1], y: [26, 0], scale: [0.97, 1] }, { duration: 0.65, ease: [0.2, 0.7, 0.2, 1], delay: stagger(0.08) });
  }, { margin: "0px 0px -8% 0px" });

  /* Scroll parallax sutil em fotos editoriais usando Motion scroll() */
  if (scroll) {
    document.querySelectorAll("[data-parallax]").forEach((el) => {
      const amt = parseFloat(el.dataset.parallax || "32");
      scroll(animate(el, { y: [-amt, amt] }, { ease: "linear" }), { target: el.closest("section") || el, offset: ["start end", "end start"] });
    });
  }
} else if (reduced) {
  rootEl.classList.remove("m-ready");
}

/* Header elevation ao rolar */
const hdr = document.querySelector("header");
if (hdr) addEventListener("scroll", () => hdr.classList.toggle("is-scrolled", scrollY > 20), { passive: true });

/* Spotlight interativo nos cartões */
if (matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll(".spot-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });
}

/* Helpers comuns às cenas */
const hitPhrase = (cls) => {
  if (reduced) return;
  const el = document.querySelector("." + cls);
  if (!el) return;
  el.classList.remove("hit", "lit");
  void el.offsetWidth;
  el.classList.add("hit");
};
const springPop = (el, on) => {
  if (!el) return;
  if (reduced) { el.style.transform = "scale(" + (on ? 1 : 0) + ")"; el.style.opacity = on ? "1" : "0"; return; }
  animate(el, { scale: on ? [0, 1] : [1, 0], opacity: on ? [0, 1] : [1, 0] }, on ? { type: "spring", stiffness: 420, damping: 22 } : { duration: 0.2 });
};
const flipBox = (box, tagCls, tagTxt, bodyTxt, isReply = true) => {
  if (!box) return;
  const apply = () => {
    box.classList.toggle("reply", isReply);
    box.textContent = "";
    const sp = document.createElement("span");
    sp.className = "tg " + tagCls;
    sp.textContent = tagTxt;
    box.appendChild(sp);
    box.appendChild(document.createTextNode(bodyTxt));
  };
  if (reduced) { apply(); return; }
  animate(box, { rotateX: [0, 90] }, { duration: 0.14, ease: "easeIn" }).then(() => {
    apply();
    animate(box, { rotateX: [-90, 0] }, { type: "spring", stiffness: 460, damping: 20 });
  });
};
const bumpEl = (el, k = 1.14) => {
  if (!el || reduced) return;
  animate(el, { scale: [1, k, 1] }, { duration: 0.45, ease: [0.3, 0, 0.2, 1] });
};

/* Lê dados da empresa no DOM (100% seguro, sem JS interpolado) */
const stage = document.querySelector("[data-scene]");
if (stage) {
  const scene = stage.dataset.scene;
  const svcs = (stage.dataset.services || "Atendimento|Orientação|Agendamento").split("|").filter(Boolean);
  const city = stage.dataset.city || "sua região";
  const rating = stage.dataset.rating || "";
  const count = stage.dataset.count || "";
  const ac = getComputedStyle(rootEl).getPropertyValue("--ac").trim() || "30,98,82";
  const COL = "rgb(" + ac + ")";
  const al = (o) => "rgba(" + ac + "," + o + ")";

  const stories = [
    { tag: svcs[0] || "Atendimento", tc: "caution", signal: "Horário em " + city + "?", lab: "WhatsApp · Resposta", line: "Olá! Temos horário disponível quinta às 14h —", rtag: "Confirmado", rc: "route", reply: "Perfeito, pode reservar às 14h!" },
    { tag: svcs[1] || svcs[0] || "Consulta", tc: "brand", signal: "Dúvida sobre " + (svcs[1] || svcs[0] || "atendimento"), lab: "Equipe · Online", line: "Te envio as orientações e valores agora —", rtag: "Agendado", rc: "route", reply: "Muito obrigado, atendimento super rápido!" },
    { tag: rating ? "Google " + rating + "★" : (svcs[2] || "Visita"), tc: "route", signal: rating ? count + " avaliações verificadas" : "Como chegar até " + city + "?", lab: "Recepção · Direto", line: "Enviamos a localização exata e vaga reservada —", rtag: "Aprovado", rc: "brand", reply: "Excelente estrutura, recomendo muito!" },
  ];

  /* =========================================================================
     CENA 1: FLUXO VIVO (estilo Reachable: multidão editorial + arcos Canvas + 3D flip)
     ========================================================================= */
  if (scene === "fluxo") {
    const fx = stage.querySelector("canvas.fx");
    const crowd = stage.querySelector(".crowd");
    const btile = stage.querySelector(".btile");
    const cbox = stage.querySelector(".cbox");
    const clab = stage.querySelector(".cbox .lab");
    const ctxt = stage.querySelector(".cbox .txt");
    const staticFallback = stage.querySelector(".fx-static");
    if (fx && crowd && !reduced) {
      if (staticFallback) staticFallback.style.display = "none";
      const g = fx.getContext("2d");
      const dpr = Math.min(devicePixelRatio || 1, 2);
      let W = stage.clientWidth, H = stage.clientHeight;
      const resize = () => {
        W = stage.clientWidth; H = stage.clientHeight;
        fx.width = W * dpr; fx.height = H * dpr;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      new ResizeObserver(resize).observe(stage);

      /* 8 silhuetas editoriais minimalistas estilo Open Peeps em SVG leve */
      const PEEP_SVGS = [
        '<svg viewBox="0 0 120 160" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="40" r="19" fill="#fff" stroke="#2c2b28" stroke-width="3"/><path d="M41 37c2-16 14-24 28-21 9 2 13 9 11 19-6-6-16-8-27-5-5 1-9 4-12 7z" fill="#2c2b28"/><circle cx="54" cy="41" r="2" fill="#2c2b28"/><circle cx="66" cy="41" r="2" fill="#2c2b28"/><path d="M55 49c3 3 7 3 10 0" stroke="#2c2b28" stroke-width="2.4" stroke-linecap="round"/><path d="M30 154c2-46 12-74 30-74s28 28 30 74" fill="#fff" stroke="#2c2b28" stroke-width="3" stroke-linejoin="round"/><path d="M48 82l12 16 12-16" stroke="#2c2b28" stroke-width="2.5" stroke-linejoin="round"/></svg>',
        '<svg viewBox="0 0 120 160" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="42" r="18" fill="#fff" stroke="#2c2b28" stroke-width="3"/><path d="M38 52c-2-22 8-38 24-38 17 0 25 14 23 36-5-14-12-20-23-20-12 0-18 8-24 22z" fill="#2c2b28"/><circle cx="54" cy="43" r="2" fill="#2c2b28"/><circle cx="66" cy="43" r="2" fill="#2c2b28"/><path d="M56 50c3 2.5 6 2.5 8 0" stroke="#2c2b28" stroke-width="2.3" stroke-linecap="round"/><path d="M28 154c4-44 15-72 32-72s28 28 32 72" fill="#f3f4f6" stroke="#2c2b28" stroke-width="3"/></svg>',
        '<svg viewBox="0 0 120 160" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="41" r="19" fill="#fff" stroke="#2c2b28" stroke-width="3"/><path d="M43 32c5-12 29-14 35-2-8-4-24-4-35 2z" fill="#2c2b28"/><rect x="46" y="37" width="11" height="8" rx="3" stroke="#2c2b28" stroke-width="2.2"/><rect x="63" y="37" width="11" height="8" rx="3" stroke="#2c2b28" stroke-width="2.2"/><path d="M57 41h6" stroke="#2c2b28" stroke-width="2.2"/><path d="M55 51c3 2 7 2 10 0" stroke="#2c2b28" stroke-width="2.2" stroke-linecap="round"/><path d="M31 154c3-46 13-73 29-73s26 27 29 73" fill="#fff" stroke="#2c2b28" stroke-width="3"/></svg>',
        '<svg viewBox="0 0 120 160" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="42" r="18" fill="#fff" stroke="#2c2b28" stroke-width="3"/><circle cx="77" cy="24" r="9" fill="#2c2b28"/><path d="M41 38c3-14 14-21 26-19 10 2 15 9 14 18-8-8-28-8-40 1z" fill="#2c2b28"/><circle cx="54" cy="43" r="2" fill="#2c2b28"/><circle cx="66" cy="43" r="2" fill="#2c2b28"/><path d="M55 50c3 3 7 3 10 0" stroke="#2c2b28" stroke-width="2.3" stroke-linecap="round"/><path d="M30 154c3-45 14-72 30-72s27 27 30 72" fill="#fff" stroke="#2c2b28" stroke-width="3"/><path d="M43 96h34" stroke="#2c2b28" stroke-width="2.4" stroke-linecap="round"/></svg>',
        '<svg viewBox="0 0 120 160" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="42" r="18.5" fill="#fff" stroke="#2c2b28" stroke-width="3"/><path d="M42 35c1-13 11-21 20-21 11 0 19 8 18 22-4-7-11-10-19-10-8 0-14 3-19 9z" fill="#2c2b28"/><path d="M46 49c3 9 25 9 28 0-6 4-22 4-28 0z" fill="#2c2b28"/><circle cx="54" cy="41" r="2" fill="#2c2b28"/><circle cx="66" cy="41" r="2" fill="#2c2b28"/><path d="M29 154c3-47 14-73 31-73s28 26 31 73" fill="#e9eceb" stroke="#2c2b28" stroke-width="3"/></svg>',
        '<svg viewBox="0 0 120 160" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="41" r="18.5" fill="#fff" stroke="#2c2b28" stroke-width="3"/><path d="M39 46c-1-19 9-31 22-31 15 0 22 12 21 31-5-11-11-17-21-17-10 0-16 6-22 17z" fill="#2c2b28"/><circle cx="54" cy="42" r="2" fill="#2c2b28"/><circle cx="66" cy="42" r="2" fill="#2c2b28"/><path d="M56 49c3 2.5 6 2.5 9 0" stroke="#2c2b28" stroke-width="2.3" stroke-linecap="round"/><path d="M32 154c2-44 12-72 28-72s26 28 28 72" fill="#fff" stroke="#2c2b28" stroke-width="3"/></svg>',
      ].map((s) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s));

      let seed = (Math.random() * 1e9) | 0;
      const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

      const P = [];
      const fade = (p) => "blur(" + Math.max(0, (70 - p.t) * 0.035).toFixed(2) + "px) contrast(" + (0.45 + 0.35 * p.depth).toFixed(2) + ") opacity(" + (0.42 + 0.45 * p.depth).toFixed(2) + ")";
      function place(p, anywhere) {
        p.t = 34 + rnd() * 52; p.depth = (p.t - 34) / 52;
        p.w = 88 + p.depth * 62; p.h = p.w * 1.33;
        p.dir = rnd() < 0.5 ? 1 : -1; p.speed = 65 / (12 + rnd() * 20);
        p.x = anywhere ? 4 + rnd() * 92 : p.dir > 0 ? -8 : 108;
        p.v = 1; p.state = "walk"; p.reached = false; p.ph = rnd() * 6.283; p.f = 1.6 + p.speed * 0.2; p.bob = 0; p.px = (p.x / 100) * W;
        p.el.className = "pw"; p.el.style.cssText = "top:" + p.t.toFixed(1) + "%;width:" + p.w.toFixed(1) + "px;height:" + p.h.toFixed(1) + "px;z-index:" + (p.t | 0);
        p.img.src = PEEP_SVGS[(rnd() * PEEP_SVGS.length) | 0]; p.img.style.filter = fade(p); p.img.style.transform = "scaleX(" + p.dir + ")";
      }
      crowd.textContent = "";
      for (let i = 0; i < 24; i++) {
        const el = document.createElement("div");
        el.innerHTML = '<div class="pe"><div class="hp"><img alt="" draggable="false"><i class="ok"><svg viewBox="0 0 24 24"><path fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg></i></div></div>';
        crowd.appendChild(el);
        const p = { el, pe: el.firstChild, hp: el.firstChild.firstChild, img: el.querySelector("img") };
        place(p, true); P.push(p);
      }

      const S = [0, 1].map(() => {
        const tip = document.createElement("div"); tip.className = "tip";
        tip.innerHTML = '<div class="cen"><div class="tbox arrow-b"></div></div>';
        stage.appendChild(tip);
        return { tip, box: tip.querySelector(".tbox"), p: null };
      });

      const getBeaconXY = () => {
        const br = btile.getBoundingClientRect(), sr = stage.getBoundingClientRect();
        return [br.left - sr.left + br.width / 2, br.top - sr.top + br.height / 2];
      };
      const getHeadXY = (p) => {
        const cr = crowd.getBoundingClientRect(), sr = stage.getBoundingClientRect();
        return [p.px, (cr.top - sr.top) + (cr.height * p.t) / 100 - p.h * 0.22 + p.bob];
      };

      let comp = null, side = 1, di = 0, nextAt = 0.45, mx = 0, tmx = 0;
      addEventListener("pointermove", (e) => { const r = stage.getBoundingClientRect(); tmx = (e.clientX - r.left) / (W || 1) - 0.5; });

      function pick() {
        const act = S.filter((s) => s.p).map((s) => s.p.px), cx = W / 2;
        let c = P.filter((p) => p.state === "walk" && !p.reached && p.t >= 48 && p.px > W * 0.14 && p.px < W * 0.86 && Math.abs(p.px - cx) > 75 && act.every((a) => Math.abs(a - p.px) > 260));
        const pref = c.filter((p) => (p.px - cx) * side > 0);
        if (pref.length) c = pref;
        if (!c.length) return null;
        side = -side;
        return c[(rnd() * c.length) | 0];
      }
      function start(now) {
        const s = S.find((x) => !x.p); if (!s) { nextAt = now + 0.25; return; }
        const p = pick(); if (!p) { nextAt = now + 0.3; return; }
        s.p = p; s.d = stories[di++ % stories.length]; s.t0 = now; s.st = 0; nextAt = now + 2.5;
        p.state = "locked"; p.el.style.zIndex = 200; p.img.style.filter = "none"; p.img.style.transform = "scaleX(" + p.dir + ") scale(1.08)";
      }
      const drawEnvelope = (x, y, rot, sc) => {
        g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.globalAlpha = 1; g.setLineDash([]);
        g.shadowColor = al(0.5); g.shadowBlur = 14; g.fillStyle = "#fff"; g.strokeStyle = COL; g.lineWidth = 2; g.lineJoin = "round";
        g.beginPath(); g.roundRect(-14, -9.5, 28, 19, 4); g.fill(); g.shadowBlur = 0; g.stroke();
        g.beginPath(); g.moveTo(-11, -6.5); g.lineTo(0, 2); g.lineTo(11, -6.5); g.stroke(); g.restore();
      };
      function drawArc(s, a, now, bx, by, hx, hy) {
        const P0 = [bx, by], P1 = [(bx + hx) / 2, Math.min(by, hy) - (24 + Math.abs(hx - bx) * 0.08)];
        const B = (u) => { const v = 1 - u; return [v * v * P0[0] + 2 * v * u * P1[0] + u * u * hx, v * v * P0[1] + 2 * v * u * P1[1] + u * u * hy]; };
        const seg = (u0, u1, n) => { g.beginPath(); for (let i = 0; i <= n; i++) { const q = B(u0 + ((u1 - u0) * i) / n); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.stroke(); };
        g.strokeStyle = COL; g.lineCap = "round";
        if (a < 3.6) {
          const R = s.p.w * 0.25, k = Math.min(1, a / 0.5), e = 1 - Math.pow(1 - k, 3);
          g.save(); g.translate(hx, hy); g.rotate(now * 1.1); g.globalAlpha = 0.85 * k; g.lineWidth = 2; g.setLineDash([R * 0.5, R * 0.28]);
          g.beginPath(); g.arc(0, 0, R * (2.1 - 1.1 * e), 0, 6.2832); g.stroke(); g.restore();
        }
        if (a < 6.0) {
          g.save(); g.lineWidth = 1.3;
          if (a < 3.6) { g.globalAlpha = 0.5; g.setLineDash([3, 6]); g.lineDashOffset = -now * 24; seg(0, Math.min(1, a / 0.55), 26); }
          else { g.globalAlpha = 0.35 * Math.min(1, (6.0 - a) / 0.4); seg(0, 1, 26); }
          g.restore();
        }
        if (a >= 2.75 && a < 3.6) {
          const u = ease((a - 2.75) / 0.85); g.save(); g.shadowColor = al(0.75); g.shadowBlur = 12;
          for (let i = 0; i < 12; i++) { const u1 = u - (0.44 * i) / 12, u0 = u - (0.44 * (i + 1)) / 12; if (u1 <= 0) break; const f = 1 - i / 12; g.globalAlpha = f * 0.9; g.lineWidth = 5 * f + 1; seg(Math.max(0, u0), u1, 3); }
          g.restore(); const q = B(u), q2 = B(Math.min(1, u + 0.02)), dx = q2[0] - q[0];
          drawEnvelope(q[0], q[1], Math.atan2(q2[1] - q[1], Math.abs(dx) || 1e-6) * (dx >= 0 ? 1 : -1) * 0.55, Math.min(1, (a - 2.75) / 0.14));
        }
        if (a >= 3.6 && a < 4.25) {
          const k = (a - 3.6) / 0.65, e = 1 - Math.pow(1 - k, 3); g.save(); g.globalAlpha = 1 - k; g.lineWidth = 2.4;
          g.beginPath(); g.arc(hx, hy, s.p.w * 0.18 + e * s.p.w * 0.3, 0, 6.2832); g.stroke(); g.restore();
        }
        if (a >= 5.1 && a < 5.8) {
          const u = 1 - ease((a - 5.1) / 0.7); g.save(); const q = B(u);
          g.globalAlpha = 1; g.shadowColor = al(0.8); g.shadowBlur = 10; g.fillStyle = COL;
          g.beginPath(); g.arc(q[0], q[1], 5.5, 0, 6.2832); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(q[0], q[1], 2.2, 0, 6.2832); g.fill(); g.restore();
        }
      }

      animate(btile, { scale: [0, 1] }, { type: "spring", stiffness: 320, damping: 18, delay: 0.45 });
      if (cbox) { cbox.style.transform = "scale(0)"; cbox.style.opacity = "0"; }
      let last = performance.now(), now = 0;
      const loop = (ms) => {
        const dt = Math.min(0.15, Math.max(0, (ms - last) / 1000)); last = ms; now += dt;
        mx += (tmx - mx) * Math.min(1, dt * 4);
        for (const p of P) {
          const tv = p.state === "walk" ? 1 : p.state === "locked" ? 0.35 : 0; p.v += (tv - p.v) * Math.min(1, dt * 5);
          p.x += p.dir * p.speed * p.v * dt; if ((p.x > 109 || p.x < -9) && p.state === "walk") place(p, false);
          const s = Math.sin(now * Math.PI * p.f + p.ph); p.bob = -Math.abs(s) * (1.5 + 2.2 * p.depth) * p.v;
          p.px = (p.x / 100) * W - mx * p.depth * W * 0.02;
          p.pe.style.transform = "translate3d(" + (p.px - p.w / 2).toFixed(1) + "px," + (-p.h / 2 + p.bob).toFixed(1) + "px,0) rotate(" + (s * 0.65 * p.v).toFixed(2) + "deg)";
        }
        if (now >= nextAt) start(now);
        g.clearRect(0, 0, W, H);
        const [bx, by] = getBeaconXY();
        for (const s of S) {
          if (!s.p) continue; const a = now - s.t0, p = s.p, d = s.d;
          if (s.st < 1 && a >= 0.75) { s.st = 1; flipBox(s.box, d.tc, d.tag, d.signal, false); springPop(s.box, true); }
          if (s.st < 2 && a >= 1.6) { s.st = 2; comp = { d, t0: now, n: -1 }; if (clab) clab.textContent = d.lab; if (ctxt) ctxt.textContent = ""; springPop(cbox, true); }
          if (s.st < 3 && a >= 2.75) { s.st = 3; if (comp && comp.d === d) { springPop(cbox, false); comp = null; } bumpEl(btile, 1.15); hitPhrase("p1"); }
          if (s.st < 4 && a >= 3.6) { s.st = 4; p.state = "read"; p.reached = true; p.img.style.filter = "drop-shadow(0 0 12px " + al(0.55) + ")"; animate(p.hp, { y: [0, -22, 0], scale: [1, 1.06, 1] }, { duration: 0.55, ease: [0.3, 0, 0.3, 1] }); }
          if (s.st < 5 && a >= 4.25) { s.st = 5; flipBox(s.box, d.rc, d.rtag, "“" + d.reply + "”", true); hitPhrase("p2"); }
          if (s.st < 6 && a >= 5.8) { s.st = 6; bumpEl(btile, 1.1); p.el.classList.add("done"); }
          if (s.st < 7 && a >= 6.5) { s.st = 7; springPop(s.box, false); p.state = "walk"; p.el.style.zIndex = p.t | 0; p.img.style.transform = "scaleX(" + p.dir + ")"; p.img.style.filter = "drop-shadow(0 0 6px " + al(0.35) + ")"; }
          if (a >= 6.95) { s.p = null; continue; }
          const [hx, hy] = getHeadXY(p);
          s.tip.style.transform = "translate(" + hx.toFixed(1) + "px," + (hy - p.h * 0.24).toFixed(1) + "px)";
          drawArc(s, a, now, bx, by, hx, hy);
        }
        if (comp && ctxt) {
          const L = comp.d.line, n = Math.ceil(Math.min(1, (now - comp.t0) / 0.85) * L.length);
          if (n !== comp.n) { comp.n = n; ctxt.textContent = L.slice(0, n); }
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
  }

  /* =========================================================================
     CENA 2: AGENDA VIVA (Split moderno + horários pulsando + arco Canvas + 3D flip)
     ========================================================================= */
  if (scene === "agenda" && !reduced) {
    const rows = [...stage.querySelectorAll(".ag-slot")];
    const replyBox = stage.querySelector(".ag-reply");
    const ctxt = stage.querySelector(".ag-type");
    const fx = stage.querySelector("canvas.fx");
    let idx = 0, pulseT = 0;
    if (fx) {
      const g = fx.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
      const sz = () => { fx.width = stage.clientWidth * dpr; fx.height = stage.clientHeight * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
      sz(); new ResizeObserver(sz).observe(stage);
      const drawBeam = () => {
        pulseT += 0.025;
        g.clearRect(0, 0, stage.clientWidth, stage.clientHeight);
        const active = rows[idx % Math.max(1, rows.length)];
        if (active && replyBox) {
          const sr = stage.getBoundingClientRect(), ar = active.getBoundingClientRect(), br = replyBox.getBoundingClientRect();
          const x0 = ar.right - sr.left - 12, y0 = ar.top - sr.top + ar.height / 2;
          const x1 = br.left - sr.left + br.width / 2, y1 = br.top - sr.top;
          const cx = Math.max(x0, x1) + 28, cy = (y0 + y1) / 2;
          g.save(); g.strokeStyle = COL; g.lineWidth = 1.6; g.globalAlpha = 0.4; g.setLineDash([4, 6]); g.lineDashOffset = -pulseT * 26;
          g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
          const u = (pulseT * 0.45) % 1, v = 1 - u;
          const px = v * v * x0 + 2 * v * u * cx + u * u * x1, py = v * v * y0 + 2 * v * u * cy + u * u * y1;
          g.setLineDash([]); g.globalAlpha = 1; g.shadowColor = al(0.8); g.shadowBlur = 10; g.fillStyle = COL;
          g.beginPath(); g.arc(px, py, 4.5, 0, 6.2832); g.fill(); g.restore();
        }
        requestAnimationFrame(drawBeam);
      };
      requestAnimationFrame(drawBeam);
    }
    const step = () => {
      const d = stories[idx % stories.length];
      rows.forEach((r, k) => r.classList.toggle("active", k === idx % rows.length));
      const active = rows[idx % rows.length];
      if (active) animate(active, { scale: [0.985, 1.02, 1] }, { type: "spring", stiffness: 360, damping: 22 });
      hitPhrase(idx % 2 === 0 ? "p1" : "p2");
      if (ctxt) {
        let ch = 0; const full = d.line;
        const iv = setInterval(() => { ch += 2; ctxt.textContent = full.slice(0, ch); if (ch >= full.length) clearInterval(iv); }, 28);
      }
      setTimeout(() => flipBox(replyBox, d.rc, d.rtag, "“" + d.reply + "”", true), 1200);
      idx++;
    };
    step(); setInterval(step, 3800);
  }

  /* =========================================================================
     CENA 3: VITRINE VIVA (Foto panorâmica + sinais flutuantes com flip 3D + radar Canvas)
     ========================================================================= */
  if (scene === "vitrine" && !reduced) {
    const bubble = stage.querySelector(".vt-live");
    const fx = stage.querySelector("canvas.fx");
    let idx = 0;
    if (fx) {
      const box = fx.parentElement || stage;
      const g = fx.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
      const sz = () => { fx.width = box.clientWidth * dpr; fx.height = box.clientHeight * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
      sz(); new ResizeObserver(sz).observe(box);
      let t = 0;
      const draw = () => {
        t += 0.016; g.clearRect(0, 0, box.clientWidth, box.clientHeight);
        const rx = box.clientWidth - 48, ry = 38;
        for (let i = 0; i < 3; i++) {
          const p = (t * 0.45 + i / 3) % 1;
          g.save(); g.strokeStyle = "#ffffff"; g.globalAlpha = (1 - p) * 0.55; g.lineWidth = 1.6;
          g.beginPath(); g.arc(rx, ry, 10 + p * 68, 0, 6.2832); g.stroke(); g.restore();
        }
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    }
    const cycle = () => {
      const d = stories[idx % stories.length];
      hitPhrase(idx % 2 === 0 ? "p1" : "p2");
      flipBox(bubble, d.tc, d.tag, d.signal, false);
      setTimeout(() => flipBox(bubble, d.rc, d.rtag, "“" + d.reply + "”", true), 1900);
      idx++;
    };
    cycle(); setInterval(cycle, 4200);
  }

  /* =========================================================================
     CENA 4: PULSO ORBITAL (Hub central + nós orbitais conectados por feixes Canvas)
     ========================================================================= */
  if (scene === "pulso" && !reduced) {
    const fx = stage.querySelector("canvas.fx");
    const hub = stage.querySelector(".btile");
    const nodes = [...stage.querySelectorAll(".pl-node")];
    const toast = stage.querySelector(".pl-toast");
    if (fx && hub && nodes.length) {
      const box = fx.parentElement || stage;
      const g = fx.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
      const sz = () => { fx.width = box.clientWidth * dpr; fx.height = box.clientHeight * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
      sz(); new ResizeObserver(sz).observe(box);
      let activeIdx = 0, prog = 0;
      const triggerNode = (i) => {
        nodes.forEach((n, k) => n.classList.toggle("active", k === i));
        bumpEl(nodes[i], 1.07); bumpEl(hub, 1.12);
        const d = stories[i % stories.length];
        hitPhrase(i % 2 === 0 ? "p1" : "p2");
        flipBox(toast, d.rc, d.tag, d.reply, true);
      };
      triggerNode(0);
      const draw = () => {
        prog += 0.012;
        if (prog >= 1) { prog = 0; activeIdx = (activeIdx + 1) % nodes.length; triggerNode(activeIdx); }
        g.clearRect(0, 0, box.clientWidth, box.clientHeight);
        const sr = box.getBoundingClientRect(), hr = hub.getBoundingClientRect();
        const hx = hr.left - sr.left + hr.width / 2, hy = hr.top - sr.top + hr.height / 2;
        nodes.forEach((n, k) => {
          const nr = n.getBoundingClientRect();
          const nx = nr.left - sr.left + nr.width / 2, ny = nr.top - sr.top + nr.height / 2;
          const cx = (hx + nx) / 2, cy = (hy + ny) / 2 - 22;
          g.save(); g.strokeStyle = COL; g.lineWidth = k === activeIdx ? 2 : 1.1; g.globalAlpha = k === activeIdx ? 0.55 : 0.16;
          if (k !== activeIdx) g.setLineDash([4, 6]);
          g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(cx, cy, nx, ny); g.stroke();
          if (k === activeIdx) {
            const u = prog < 0.5 ? prog * 2 : 2 - prog * 2, v = 1 - u;
            const px = v * v * hx + 2 * v * u * cx + u * u * nx, py = v * v * hy + 2 * v * u * cy + u * u * ny;
            g.setLineDash([]); g.globalAlpha = 1; g.shadowColor = al(0.85); g.shadowBlur = 12; g.fillStyle = COL;
            g.beginPath(); g.arc(px, py, 5.5, 0, 6.2832); g.fill();
            g.fillStyle = "#fff"; g.beginPath(); g.arc(px, py, 2.2, 0, 6.2832); g.fill();
          }
          g.restore();
        });
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    }
  }

  /* =========================================================================
     CENA 5: BARALHO 3D (Cartas em física de mola + fitas fluidas em Canvas)
     ========================================================================= */
  if (scene === "camadas" && !reduced) {
    const cards = [...stage.querySelectorAll(".dk-card")];
    const fx = stage.querySelector("canvas.fx");
    let order = cards.map((_, i) => i), tickN = 0;
    const layoutDeck = () => {
      order.forEach((cardIdx, pos) => {
        const el = cards[cardIdx];
        const y = pos * 16, sc = 1 - pos * 0.055, rot = (pos % 2 ? 1 : -1) * pos * 2.2, op = 1 - pos * 0.18;
        el.style.zIndex = String(20 - pos);
        animate(el, { y, scale: sc, rotate: rot, opacity: op }, { type: "spring", stiffness: 260, damping: 24 });
      });
    };
    if (cards.length > 1) {
      layoutDeck();
      const cycle = () => {
        const top = cards[order[0]];
        hitPhrase(tickN++ % 2 === 0 ? "p1" : "p2");
        animate(top, { x: [0, 76], y: [0, -24], rotate: [0, 7], opacity: [1, 0.4] }, { duration: 0.34, ease: "easeIn" }).then(() => {
          order.push(order.shift());
          top.style.transform = "";
          animate(top, { x: [40, 0] }, { duration: 0.35 });
          layoutDeck();
        });
      };
      stage.addEventListener("click", cycle);
      setInterval(cycle, 3400);
    }
    if (fx) {
      const g = fx.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
      const sz = () => { fx.width = stage.clientWidth * dpr; fx.height = stage.clientHeight * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
      sz(); new ResizeObserver(sz).observe(stage);
      let t = 0;
      const draw = () => {
        t += 0.012; const W = stage.clientWidth, H = stage.clientHeight;
        g.clearRect(0, 0, W, H);
        for (let k = 0; k < 3; k++) {
          g.save(); g.strokeStyle = COL; g.globalAlpha = 0.12 + k * 0.05; g.lineWidth = 1.5;
          g.beginPath();
          for (let x = 0; x <= W; x += 24) {
            const y = H * (0.35 + k * 0.18) + Math.sin(x * 0.012 + t + k * 1.6) * (22 + k * 8);
            x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
          }
          g.stroke(); g.restore();
        }
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    }
  }

  /* =========================================================================
     CENA 6: ESTÚDIO CINEMA (Feixes luminosos em grade arquitetônica escura + 3D flip)
     ========================================================================= */
  if (scene === "cinema" && !reduced) {
    const fx = stage.querySelector("canvas.fx");
    const chip = stage.querySelector(".cn-live");
    const ctxt = stage.querySelector(".cn-type");
    if (fx) {
      const g = fx.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
      const sz = () => { fx.width = stage.clientWidth * dpr; fx.height = stage.clientHeight * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
      sz(); new ResizeObserver(sz).observe(stage);
      const beams = Array.from({ length: 6 }, (_, i) => ({ horiz: i % 2 === 0, line: 1 + i * 2, pos: Math.random() * 900, spd: 1.6 + (i % 3) * 0.7 }));
      const draw = () => {
        const W = stage.clientWidth, H = stage.clientHeight, step = 56;
        g.clearRect(0, 0, W, H);
        g.strokeStyle = "rgba(255,255,255,0.045)"; g.lineWidth = 1;
        for (let x = step; x < W; x += step) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
        for (let y = step; y < H; y += step) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
        for (const b of beams) {
          b.pos += b.spd;
          const max = b.horiz ? W + 160 : H + 160;
          if (b.pos > max) { b.pos = -140; b.line = 1 + ((Math.random() * 8) | 0); }
          const grad = b.horiz
            ? g.createLinearGradient(b.pos - 120, 0, b.pos, 0)
            : g.createLinearGradient(0, b.pos - 120, 0, b.pos);
          grad.addColorStop(0, al(0)); grad.addColorStop(1, al(0.85));
          g.save(); g.strokeStyle = grad; g.lineWidth = 2; g.shadowColor = al(0.8); g.shadowBlur = 10;
          g.beginPath();
          if (b.horiz) { const y = (b.line * step) % H; g.moveTo(b.pos - 120, y); g.lineTo(b.pos, y); }
          else { const x = (b.line * step) % W; g.moveTo(x, b.pos - 120); g.lineTo(x, b.pos); }
          g.stroke(); g.restore();
        }
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    }
    let idx = 0;
    const cycle = () => {
      const d = stories[idx % stories.length];
      hitPhrase(idx % 2 === 0 ? "p1" : "p2");
      if (ctxt) {
        let ch = 0; const full = d.line;
        const iv = setInterval(() => { ch += 2; ctxt.textContent = full.slice(0, ch); if (ch >= full.length) clearInterval(iv); }, 28);
      }
      setTimeout(() => flipBox(chip, d.rc, d.rtag, "“" + d.reply + "”", true), 1100);
      idx++;
    };
    cycle(); setInterval(cycle, 3800);
  }
${EXTRA_SCENES_JS}
}
</script>`
