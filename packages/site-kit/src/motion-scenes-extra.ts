/**
 * Cenas vivas dos layouts da segunda leva (Mosaico, Aurora, Manchete, Rota, Terminal, Galeria).
 * Trecho de JavaScript embutido no motor (`MOTION_ENGINE_SCRIPT`), dentro do bloco `if (stage)`:
 * usa `stage`, `scene`, `svcs`, `city`, `rating`, `count`, `COL`, `al`, `stories`,
 * `hitPhrase`, `flipBox`, `animate`, `reduced` já definidos lá.
 * Regras: sem crases nem interpolação (é inserido num template string) e ZERO dados da empresa.
 */
export const EXTRA_SCENES_JS = `
  /* Canvas do tamanho do palco, nítido em telas retina */
  const fitFx = (fx, host) => {
    const g = fx.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
    const sz = () => { fx.width = host.clientWidth * dpr; fx.height = host.clientHeight * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
    sz(); new ResizeObserver(sz).observe(host);
    return g;
  };
  const onScreen = (el) => { let v = true; new IntersectionObserver((e) => { v = e[0].isIntersecting; }).observe(el); return () => v; };

  /* CENA 7: MOSAICO BENTO (constelação de pontos que reage ao cursor + blocos que pulsam) */
  if (scene === "mosaico" && !reduced) {
    const fx = stage.querySelector("canvas.fx");
    const tiles = [...stage.querySelectorAll(".bx-tile")];
    if (fx) {
      const g = fitFx(fx, stage), vis = onScreen(stage);
      let mx = -999, my = -999;
      stage.addEventListener("pointermove", (e) => { const r = stage.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
      stage.addEventListener("pointerleave", () => { mx = my = -999; });
      const pts = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.0006, vy: (Math.random() - 0.5) * 0.0006 }));
      const draw = () => {
        if (vis()) {
          const W = stage.clientWidth, H = stage.clientHeight;
          g.clearRect(0, 0, W, H);
          for (const p of pts) {
            p.x += p.vx; p.y += p.vy;
            if (p.x < 0 || p.x > 1) p.vx *= -1;
            if (p.y < 0 || p.y > 1) p.vy *= -1;
          }
          for (let i = 0; i < pts.length; i++) {
            const a = pts[i], ax = a.x * W, ay = a.y * H;
            for (let j = i + 1; j < pts.length; j++) {
              const b = pts[j], d = Math.hypot(ax - b.x * W, ay - b.y * H);
              if (d < 130) { g.strokeStyle = al(0.16 * (1 - d / 130)); g.lineWidth = 1; g.beginPath(); g.moveTo(ax, ay); g.lineTo(b.x * W, b.y * H); g.stroke(); }
            }
            const dm = Math.hypot(ax - mx, ay - my);
            if (dm < 170) { g.strokeStyle = al(0.4 * (1 - dm / 170)); g.beginPath(); g.moveTo(ax, ay); g.lineTo(mx, my); g.stroke(); }
            g.fillStyle = al(dm < 170 ? 0.75 : 0.35); g.beginPath(); g.arc(ax, ay, dm < 170 ? 2.6 : 1.8, 0, 6.2832); g.fill();
          }
        }
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    }
    if (tiles.length) {
      let k = 0;
      setInterval(() => {
        const t = tiles[k++ % tiles.length];
        hitPhrase(k % 2 ? "p1" : "p2");
        animate(t, { scale: [1, 1.035, 1], boxShadow: ["0 0 0 0 " + al(0), "0 18px 40px -14px " + al(0.45), "0 0 0 0 " + al(0)] }, { duration: 1.1, ease: [0.3, 0, 0.2, 1] });
      }, 1600);
    }
  }

  /* CENA 8: AURORA FLUIDA (gradiente líquido de bolhas que seguem o cursor) */
  if (scene === "aurora" && !reduced) {
    const fx = stage.querySelector("canvas.fx");
    if (fx) {
      const g = fitFx(fx, stage), vis = onScreen(stage);
      const ac2 = getComputedStyle(rootEl).getPropertyValue("--ac2").trim() || ac;
      const cols = [ac, ac2, ac, ac2, "255,255,255"];
      let tx = 0.5, ty = 0.4, cx = 0.5, cy = 0.4, t = 0;
      stage.addEventListener("pointermove", (e) => { const r = stage.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; });
      const draw = () => {
        if (vis()) {
          t += 0.006; cx += (tx - cx) * 0.03; cy += (ty - cy) * 0.03;
          const W = stage.clientWidth, H = stage.clientHeight, R = Math.max(W, H);
          g.clearRect(0, 0, W, H);
          g.globalCompositeOperation = "lighter";
          for (let i = 0; i < cols.length; i++) {
            const x = W * (0.5 + 0.38 * Math.sin(t * (0.7 + i * 0.23) + i * 1.7)) * 0.75 + cx * W * 0.25;
            const y = H * (0.5 + 0.34 * Math.cos(t * (0.6 + i * 0.19) + i * 2.3)) * 0.75 + cy * H * 0.25;
            const r = R * (0.32 + 0.08 * Math.sin(t + i));
            const gr = g.createRadialGradient(x, y, 0, x, y, r);
            gr.addColorStop(0, "rgba(" + cols[i] + "," + (i === 4 ? 0.12 : 0.34) + ")");
            gr.addColorStop(1, "rgba(" + cols[i] + ",0)");
            g.fillStyle = gr; g.fillRect(0, 0, W, H);
          }
          g.globalCompositeOperation = "source-over";
        }
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    }
    const chip = stage.querySelector(".au-chip");
    let i = 0;
    const cycle = () => { const d = stories[i++ % stories.length]; hitPhrase(i % 2 ? "p1" : "p2"); flipBox(chip, d.rc, d.rtag, d.reply, true); };
    if (chip) { setTimeout(cycle, 900); setInterval(cycle, 4200); }
  }

  /* CENA 9: MANCHETE BOLD (faixas diagonais que varrem o pôster + letreiro com velocidade do scroll) */
  if (scene === "manchete" && !reduced) {
    const fx = stage.querySelector("canvas.fx");
    if (fx) {
      const g = fitFx(fx, stage), vis = onScreen(stage);
      let off = 0;
      const draw = () => {
        if (vis()) {
          const W = stage.clientWidth, H = stage.clientHeight;
          off = (off + 0.6) % 48;
          g.clearRect(0, 0, W, H);
          g.save(); g.strokeStyle = al(0.09); g.lineWidth = 14;
          for (let x = -H + off; x < W + H; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x - H, H); g.stroke(); }
          g.restore();
          const sweep = ((performance.now() / 22) % (W + 400)) - 200;
          const gr = g.createLinearGradient(sweep - 160, 0, sweep + 160, 0);
          gr.addColorStop(0, al(0)); gr.addColorStop(0.5, al(0.14)); gr.addColorStop(1, al(0));
          g.fillStyle = gr; g.fillRect(0, 0, W, H);
        }
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    }
    const tracks = [...document.querySelectorAll(".mc-track")];
    if (tracks.length) {
      let x = 0, last = scrollY, boost = 0;
      addEventListener("scroll", () => { boost = Math.min(14, Math.abs(scrollY - last) * 0.6); last = scrollY; }, { passive: true });
      const run = () => {
        x -= 0.7 + boost; boost *= 0.92;
        for (const tr of tracks) {
          const half = tr.scrollWidth / 2 || 1, pos = ((-x % half) + half) % half;
          tr.style.transform = "translateX(" + (tr.dataset.dir === "r" ? pos - half : -pos) + "px)";
        }
        requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
    }
    let n = 0; setInterval(() => hitPhrase(n++ % 2 ? "p2" : "p1"), 2600);
  }

  /* CENA 10: ROTA VIVA (mapa estilizado: veículo percorre a rota entre os pontos) */
  if (scene === "rota") {
    const fx = stage.querySelector("canvas.fx");
    const box = stage.querySelector(".rt-map") || stage;
    const pins = [...stage.querySelectorAll(".rt-pin")];
    const status = stage.querySelector(".rt-status");
    if (fx && !reduced) {
      const g = fitFx(fx, box), vis = onScreen(box);
      let t = 0, leg = 0;
      const pos = () => pins.map((p) => { const br = box.getBoundingClientRect(), r = p.getBoundingClientRect(); return [r.left - br.left + r.width / 2, r.top - br.top + r.height / 2]; });
      const draw = () => {
        if (vis()) {
          const W = box.clientWidth, H = box.clientHeight;
          g.clearRect(0, 0, W, H);
          g.strokeStyle = al(0.07); g.lineWidth = 1;
          for (let x = 0; x < W; x += 34) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40, H); g.stroke(); }
          for (let y = 0; y < H; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y - 26); g.stroke(); }
          const P = pos();
          if (P.length > 1) {
            g.save(); g.strokeStyle = al(0.28); g.lineWidth = 4; g.setLineDash([2, 9]); g.lineCap = "round";
            g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); g.restore();
            t += 0.0055;
            if (t >= 1) {
              t = 0;
              const arrived = leg + 1, done = arrived === P.length - 1;
              pins[arrived].classList.add("on");
              if (status) flipBox(status, done ? "route" : "brand", done ? "Concluído" : "Etapa " + (arrived + 1), (pins[arrived].querySelector(".rt-lab") || {}).textContent || city, true);
              hitPhrase(arrived % 2 ? "p2" : "p1");
              leg = done ? 0 : arrived;
              if (done) setTimeout(() => pins.forEach((p, i) => p.classList.toggle("on", i === 0)), 900);
            }
            const a = P[leg], b = P[leg + 1], e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            const x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e;
            g.save(); g.strokeStyle = COL; g.lineWidth = 4; g.lineCap = "round"; g.shadowColor = al(0.7); g.shadowBlur = 12;
            g.beginPath(); g.moveTo(P[0][0], P[0][1]);
            for (let i = 1; i <= leg; i++) g.lineTo(P[i][0], P[i][1]);
            g.lineTo(x, y); g.stroke();
            g.fillStyle = COL; g.beginPath(); g.arc(x, y, 9, 0, 6.2832); g.fill();
            g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, 3.5, 0, 6.2832); g.fill();
            g.restore();
          }
        }
        requestAnimationFrame(draw);
      };
      if (pins[0]) pins[0].classList.add("on");
      requestAnimationFrame(draw);
    } else {
      pins.forEach((p) => p.classList.add("on"));
    }
  }

  /* CENA 11: TERMINAL NEON (chuva de partículas + comando digitado com os serviços) */
  if (scene === "terminal") {
    const fx = stage.querySelector("canvas.fx");
    const out = stage.querySelector(".tm-out");
    if (fx && !reduced) {
      const g = fitFx(fx, stage), vis = onScreen(stage);
      const drops = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), v: 0.6 + Math.random() * 1.8, l: 8 + Math.random() * 26 }));
      const draw = () => {
        if (vis()) {
          const W = stage.clientWidth, H = stage.clientHeight;
          g.clearRect(0, 0, W, H);
          for (const d of drops) {
            d.y += d.v / H * 2.2; if (d.y > 1.05) { d.y = -0.05; d.x = Math.random(); }
            const x = d.x * W, y = d.y * H, gr = g.createLinearGradient(x, y - d.l, x, y);
            gr.addColorStop(0, al(0)); gr.addColorStop(1, al(0.55));
            g.strokeStyle = gr; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y - d.l); g.lineTo(x, y); g.stroke();
          }
        }
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    }
    if (out) {
      const lines = [];
      svcs.slice(0, 4).forEach((s) => lines.push(["ok", s]));
      lines.push(["in", city]);
      if (rating) lines.push(["st", rating + " ★ · " + count + " avaliações"]);
      lines.push(["go", "pronto para atender"]);
      const add = (kind, txt) => {
        const row = document.createElement("div"); row.className = "tm-row " + kind;
        const tag = document.createElement("span"); tag.className = "tm-k"; tag.textContent = kind === "ok" ? "✓" : kind === "in" ? "◎" : kind === "st" ? "★" : "→";
        const body = document.createElement("span"); row.appendChild(tag); row.appendChild(body); out.appendChild(row);
        if (reduced) { body.textContent = txt; return Promise.resolve(); }
        return new Promise((res) => { let c = 0; const iv = setInterval(() => { c++; body.textContent = txt.slice(0, c); if (c >= txt.length) { clearInterval(iv); res(); } }, 26); });
      };
      const play = async () => {
        out.textContent = "";
        for (const [k, t] of lines) { await add(k, t); await new Promise((r) => setTimeout(r, reduced ? 0 : 260)); }
        hitPhrase("p2");
        if (!reduced) setTimeout(play, 5200);
      };
      play();
    }
  }

  /* CENA 12: GALERIA MINIMAL (luzes desfocadas subindo + faixa horizontal guiada pelo scroll) */
  if (scene === "bokeh" && !reduced) {
    const fx = stage.querySelector("canvas.fx");
    if (fx) {
      const g = fitFx(fx, stage), vis = onScreen(stage);
      const orbs = Array.from({ length: 18 }, () => ({ x: Math.random(), y: Math.random(), r: 3 + Math.random() * 18, v: 0.15 + Math.random() * 0.45, p: Math.random() * 6 }));
      const draw = () => {
        if (vis()) {
          const W = stage.clientWidth, H = stage.clientHeight;
          g.clearRect(0, 0, W, H);
          for (const o of orbs) {
            o.y -= o.v / H; o.p += 0.01; if (o.y < -0.1) { o.y = 1.1; o.x = Math.random(); }
            const x = o.x * W + Math.sin(o.p) * 16, y = o.y * H;
            const gr = g.createRadialGradient(x, y, 0, x, y, o.r);
            gr.addColorStop(0, "rgba(255,255,255,0.5)"); gr.addColorStop(0.45, "rgba(255,255,255,0.14)"); gr.addColorStop(1, "rgba(255,255,255,0)");
            g.fillStyle = gr; g.beginPath(); g.arc(x, y, o.r, 0, 6.2832); g.fill();
          }
        }
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    }
    const strip = document.querySelector(".gl-strip");
    const rail = document.querySelector(".gl-rail");
    if (strip && rail) {
      const move = () => {
        const r = strip.getBoundingClientRect(), span = rail.scrollWidth - strip.clientWidth;
        const drive = span > 0 && matchMedia("(min-width: 901px)").matches;
        strip.classList.toggle("driven", drive);
        if (drive) {
          rail.scrollLeft = 0;
          const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
          rail.style.transform = "translateX(" + (-span * p) + "px)";
        } else rail.style.transform = "";
      };
      addEventListener("scroll", move, { passive: true }); addEventListener("resize", move); move();
    }
    let n = 0; setInterval(() => hitPhrase(n++ % 2 ? "p2" : "p1"), 3000);
  }

  /* CENA 13: COMPOSTO (sites únicos por DNA: decoração animada escolhida pelo DNA) */
  if (scene === "composto" && !reduced) {
    const fx = stage.querySelector("canvas.fx");
    const decor = stage.dataset.decor || "nenhuma";
    if (fx && decor !== "nenhuma") {
      const g = fitFx(fx, stage), vis = onScreen(stage);
      const dark = stage.classList.contains("dk") || !!stage.closest(".s-escuro");
      const dots = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 3, v: 0.2 + Math.random() * 0.5, p: Math.random() * 6 }));
      let t = 0;
      const draw = () => {
        if (vis()) {
          const W = stage.clientWidth, H = stage.clientHeight;
          t += 0.01;
          g.clearRect(0, 0, W, H);
          if (decor === "pontos") {
            for (const d of dots) {
              d.y -= d.v / H; d.p += 0.02; if (d.y < -0.02) { d.y = 1.02; d.x = Math.random(); }
              g.fillStyle = al(0.18 + 0.12 * Math.sin(d.p)); g.beginPath(); g.arc(d.x * W + Math.sin(d.p) * 8, d.y * H, d.r, 0, 6.2832); g.fill();
            }
          } else if (decor === "grade") {
            const step = 48; g.strokeStyle = dark ? "rgba(255,255,255,0.05)" : al(0.07); g.lineWidth = 1;
            for (let x = step; x < W; x += step) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
            for (let y = step; y < H; y += step) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
            const cx = (Math.sin(t * 0.7) * 0.4 + 0.5) * W, cy = (Math.cos(t * 0.5) * 0.4 + 0.5) * H;
            const gr = g.createRadialGradient(cx, cy, 0, cx, cy, 220); gr.addColorStop(0, al(0.16)); gr.addColorStop(1, al(0));
            g.fillStyle = gr; g.fillRect(0, 0, W, H);
          } else if (decor === "manchas") {
            for (let i = 0; i < 3; i++) {
              const x = W * (0.2 + 0.6 * (0.5 + 0.5 * Math.sin(t * (0.3 + i * 0.1) + i * 2))), y = H * (0.2 + 0.6 * (0.5 + 0.5 * Math.cos(t * (0.25 + i * 0.12) + i)));
              const r = Math.max(W, H) * (0.22 + i * 0.05), gr = g.createRadialGradient(x, y, 0, x, y, r);
              gr.addColorStop(0, al(dark ? 0.22 : 0.13)); gr.addColorStop(1, al(0)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
            }
          } else if (decor === "linhas") {
            g.strokeStyle = al(0.08); g.lineWidth = 2; const off = (t * 30) % 36;
            for (let x = -H + off; x < W + H; x += 36) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + H * 0.6, H); g.stroke(); }
          } else if (decor === "ondas") {
            for (let k = 0; k < 4; k++) {
              g.strokeStyle = al(0.1 + k * 0.035); g.lineWidth = 1.6; g.beginPath();
              for (let x = 0; x <= W; x += 18) { const y = H * (0.55 + k * 0.1) + Math.sin(x * 0.01 + t * (1 + k * 0.2) + k) * (18 + k * 6); x ? g.lineTo(x, y) : g.moveTo(x, y); }
              g.stroke();
            }
          }
        }
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    }
    let n = 0; setInterval(() => hitPhrase(n++ % 2 ? "p2" : "p1"), 3200);
  }
`
