const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Nav border on scroll
const nav = document.querySelector(".nav");

/* ==========================================================
   Jungle background — procedural foliage (seeded, so it
   looks the same on every visit)
   ========================================================== */
(function buildJungle() {
  const NS = "http://www.w3.org/2000/svg";
  let seed = 7;
  const rand = () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = (a, b) => a + rand() * (b - a);
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  };
  const f = (n) => n.toFixed(1);

  // A palm-like frond: curved spine with leaflets on both sides
  function frond(parent, x, y, angDeg, len, leafLen, color, droop = 0.35) {
    const a = (angDeg * Math.PI) / 180;
    const dx = Math.cos(a), dy = Math.sin(a);
    const p0 = [x, y];
    const p1 = [x + dx * len * 0.55, y + dy * len * 0.55];
    const p2 = [x + dx * len, y + dy * len + len * droop];
    const B = (t) => [
      (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
      (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1],
    ];
    const T = (t) => {
      const tx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
      const ty = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
      const m = Math.hypot(tx, ty) || 1;
      return [tx / m, ty / m];
    };
    let d = "";
    for (let t = 0.1; t < 0.98; t += 0.055) {
      const [bx, by] = B(t);
      const [tx, ty] = T(t);
      const L = leafLen * Math.pow(Math.sin(Math.PI * t), 0.6) * r(0.8, 1.15);
      for (const s of [-1, 1]) {
        let ux = tx * 0.5 + -ty * s, uy = ty * 0.5 + tx * s + 0.45;
        const m = Math.hypot(ux, uy); ux /= m; uy /= m;
        const w = L * 0.16;
        const tip = [bx + ux * L, by + uy * L];
        const mid = [bx + ux * L * 0.45, by + uy * L * 0.45];
        const px = -uy * w, py = ux * w;
        d += `M${f(bx)} ${f(by)}Q${f(mid[0] + px)} ${f(mid[1] + py)} ${f(tip[0])} ${f(tip[1])}Q${f(mid[0] - px)} ${f(mid[1] - py)} ${f(bx)} ${f(by)}Z`;
      }
    }
    el("path", { d, fill: color }, parent);
    el("path", {
      d: `M${f(p0[0])} ${f(p0[1])}Q${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])}`,
      fill: "none", stroke: color, "stroke-width": Math.max(2, leafLen * 0.04),
    }, parent);
  }

  // Broad, rounded leaf (elephant ear / monstera-ish)
  function broadLeaf(parent, x, y, angDeg, size, color) {
    const g = el("g", { transform: `translate(${f(x)} ${f(y)}) rotate(${f(angDeg)})` }, parent);
    el("path", {
      d: `M0 0 C ${size * 0.35} ${-size * 0.45} ${size * 0.95} ${-size * 0.35} ${size} 0 C ${size * 0.95} ${size * 0.35} ${size * 0.35} ${size * 0.45} 0 0 Z`,
      fill: color,
    }, g);
    el("path", { d: `M0 0 L${size * 0.95} 0`, stroke: "rgba(255,255,255,.04)", "stroke-width": 2 }, g);
  }

  function vine(parent, x, color) {
    const len = r(250, 750);
    const sway = r(-60, 60);
    const d = `M${f(x)} -20 C ${f(x + sway)} ${f(len * 0.35)} ${f(x - sway)} ${f(len * 0.7)} ${f(x + sway * 0.4)} ${f(len)}`;
    el("path", { d, fill: "none", stroke: color, "stroke-width": f(r(2, 5)) }, parent);
    for (let i = 0; i < 6; i++) {
      const t = r(0.15, 1);
      broadLeaf(parent, x + sway * (0.5 - t) * 0.8, len * t, r(30, 150), r(18, 34), color);
    }
  }

  const rays = document.getElementById("jg-rays");
  const far = document.getElementById("jg-far");
  const mid = document.getElementById("jg-mid");
  const front = document.getElementById("jg-front");
  const flies = document.getElementById("jg-flies");
  if (!rays) return;

  // God rays
  for (let i = 0; i < 6; i++) {
    const x = r(450, 1250), w = r(30, 90), spread = r(140, 320), skew = r(-200, 120);
    el("polygon", {
      points: `${f(x)},-20 ${f(x + w)},-20 ${f(x + w + spread + skew)},1000 ${f(x + skew)},1000`,
      fill: "url(#jg-ray)", opacity: f(r(0.25, 0.7)),
    }, rays);
  }

  // Far: trunks + hazy canopy
  for (let i = 0; i < 14; i++) {
    const x = r(-50, 1650), w = r(14, 55);
    el("rect", { x: f(x), y: -20, width: f(w), height: 1040, fill: "#163024", opacity: f(r(0.6, 1)) }, far);
  }
  for (let i = 0; i < 16; i++) {
    frond(far, r(0, 1600), r(-60, 200), r(0, 180), r(200, 380), r(60, 110), "#173528");
  }
  for (let i = 0; i < 10; i++) {
    frond(far, r(0, 1600), r(800, 1050), r(-150, -30), r(200, 360), r(60, 100), "#122a1f");
  }

  // Mid: vines, ferns, broad leaves
  for (let i = 0; i < 9; i++) vine(mid, r(0, 1600), "#0e2419");
  for (let i = 0; i < 9; i++) {
    frond(mid, r(-100, 1700), r(880, 1060), r(-160, -20), r(260, 460), r(80, 140), "#0c1f15");
  }
  for (let i = 0; i < 12; i++) {
    broadLeaf(mid, r(0, 1600), r(780, 1000), r(-160, -20), r(70, 150), "#0d2117");
  }

  // Front: dark framing fronds from the corners and the top
  const F = "#030906";
  [[-40, 1060, -55], [-60, 900, -25], [120, 1080, -75], [1640, 1060, -125], [1660, 880, -155], [1480, 1080, -105],
   [-40, -40, 35], [260, -60, 70], [1640, -40, 145], [1380, -60, 110], [780, -80, 95]]
    .forEach(([x, y, a]) => frond(front, x, y, a + r(-8, 8), r(480, 720), r(150, 220), F, 0.4));
  for (let i = 0; i < 6; i++) {
    const left = i % 2 === 0;
    broadLeaf(front, left ? r(-60, 120) : r(1480, 1660), r(700, 1020), left ? r(-70, -20) : r(-160, -110), r(180, 280), "#050d09");
  }

  // Fireflies: plain HTML dots animating only opacity (GPU-composited, no SVG repaint)
  for (let i = 0; i < 34; i++) {
    const s = document.createElement("span");
    const size = r(2.5, 5.5);
    s.className = "firefly";
    s.style.cssText =
      `left:${(r(80, 1520) / 16).toFixed(2)}%;top:${(r(320, 940) / 10).toFixed(2)}%;` +
      `width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;` +
      `color:${rand() > 0.3 ? "#d7f78f" : "#f7e48f"};` +
      `animation-delay:${r(0, 4).toFixed(2)}s;animation-duration:${r(2.5, 6).toFixed(2)}s`;
    flies.appendChild(s);
  }
})();

/* ==========================================================
   Background blending + parallax on scroll
   ========================================================== */
/*  Performance notes:
    - Section positions are measured once (and on resize), never inside the scroll loop.
    - Layers move with translate3d only, so the browser just re-composites cached GPU layers.
    - The scroll value is eased (lerp) so the motion stays smooth even with a notched mouse wheel.
    - The loop only runs while there is movement left; it sleeps when the page is still. */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const themes = [...document.querySelectorAll(".project[data-theme]")]
  .map((sec) => {
    const layer = document.querySelector(`.bg-layer[data-bg="${sec.dataset.theme}"]`);
    if (!layer) return null;
    return {
      sec, layer,
      plx: [...layer.querySelectorAll(".plx")].map((el) => ({ el, depth: parseFloat(el.dataset.depth) || 0, y: null })),
      top: 0, height: 0, opacity: -1,
    };
  })
  .filter(Boolean);

let vh = window.innerHeight;
function measure() {
  vh = window.innerHeight;
  const sy = window.scrollY;
  themes.forEach((t) => {
    const rect = t.sec.getBoundingClientRect();
    t.top = rect.top + sy;
    t.height = rect.height;
  });
}

/*  The background only animates at the EDGES of a project section:
      - entering (section top travels from the bottom of the screen to the top) → fades in, layers glide to rest
      - inside (section covers the screen, however tall it is)                   → frozen, static image
      - leaving (section bottom travels up out of the screen)                   → fades out, layers glide away
    Because nothing depends on the section's total height, opening or closing "More info"
    while you are inside a project never makes the background jump. */
const FADE = 0.75;       // fraction of the viewport used to blend in/out
const TRAVEL = 0.1;      // max parallax travel (fraction of viewport height) for depth = 1

function render(scroll) {
  themes.forEach((t) => {
    const topRel = t.top - scroll;               // section top, viewport coords
    const bottomRel = topRel + t.height;         // section bottom, viewport coords

    const enter = clamp((vh - topRel) / (vh * FADE), 0, 1);   // 0 → 1 while it scrolls in
    const leave = clamp((vh * FADE - bottomRel) / (vh * FADE), 0, 1); // 0 → 1 while it scrolls out
    const o = Math.round(Math.min(enter, 1 - leave) * 1000) / 1000;

    if (o !== t.opacity) {
      t.layer.style.opacity = o;
      t.layer.classList.toggle("is-on", o > 0);
      t.opacity = o;
    }
    if (o <= 0 || reduceMotion) return;

    // +1 (still below) → 0 (resting, static) → -1 (gone above)
    const phase = (1 - enter) - leave;
    t.plx.forEach((p) => {
      if (!p.depth) return;
      const y = Math.round(phase * p.depth * vh * TRAVEL * 10) / 10;
      if (y !== p.y) {
        p.el.style.transform = `translate3d(0, ${y}px, 0)`;
        p.y = y;
      }
    });
  });
}

let target = window.scrollY;
let current = target;
let running = false;

function loop() {
  const diff = target - current;
  current = Math.abs(diff) < 0.3 ? target : current + diff * (reduceMotion ? 1 : 0.14);
  render(current);
  if (current !== target) requestAnimationFrame(loop);
  else running = false;
}
function kick() {
  if (!running) { running = true; requestAnimationFrame(loop); }
}

window.addEventListener("scroll", () => {
  target = window.scrollY;
  nav.classList.toggle("is-scrolled", target > 20);
  kick();
}, { passive: true });
window.addEventListener("resize", () => { measure(); target = window.scrollY; kick(); });
window.addEventListener("load", () => { measure(); kick(); });
// Re-measure whenever the page height changes (e.g. a "More info" box opening),
// so the positions of the sections below are always up to date — no catch-up jumps.
if ("ResizeObserver" in window) {
  new ResizeObserver(() => { measure(); render(current); }).observe(document.querySelector("main"));
}

measure();
nav.classList.toggle("is-scrolled", target > 20);
render(current);

/* ==========================================================
   Hero: grayscale ship destroying asteroids
   On wide screens it plays in the right side, away from the name.
   It pauses when the hero is off screen or the tab is hidden.
   ========================================================== */
(function heroAsteroids() {
  const canvas = document.querySelector(".hero__canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  let W = 0, H = 0, dpr = 1, field = { x0: 0, x1: 0, y0: 0, y1: 0 };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

  const ship = { x: 0, y: 0, vx: 0, vy: 0, a: -Math.PI / 2, cd: 0 };
  let rocks = [], shots = [], sparks = [];

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const wide = W > 900;
    field = { x0: wide ? W * 0.5 : 0, x1: W, y0: 70, y1: H };
    if (!ship.x || ship.x < field.x0 || ship.x > field.x1) {
      ship.x = (field.x0 + field.x1) / 2; ship.y = (field.y0 + field.y1) / 2;
    }
    rocks = rocks.filter((r) => r.x > field.x0 - 60);
  }

  function makeRock(x, y, size) {
    const n = 9 + Math.floor(Math.random() * 4);
    const pts = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU;
      const rr = size * rnd(0.72, 1.12);
      return [Math.cos(a) * rr, Math.sin(a) * rr];
    });
    const sp = rnd(10, 30) * (50 / size) ** 0.4;
    const dir = rnd(0, TAU);
    return { x, y, r: size, pts, vx: Math.cos(dir) * sp, vy: Math.sin(dir) * sp, a: 0, va: rnd(-0.6, 0.6), shade: Math.round(rnd(120, 190)) };
  }
  function spawnRock() {
    // enter from a random edge of the play field
    const side = Math.floor(Math.random() * 4);
    const x = side === 0 ? field.x0 - 40 : side === 1 ? field.x1 + 40 : rnd(field.x0, field.x1);
    const y = side === 2 ? field.y0 - 40 : side === 3 ? field.y1 + 40 : rnd(field.y0, field.y1);
    rocks.push(makeRock(x, y, rnd(26, 48)));
  }
  function wrap(o, m = 50) {
    const w = field.x1 - field.x0 + m * 2, h = field.y1 - field.y0 + m * 2;
    if (o.x < field.x0 - m) o.x += w; else if (o.x > field.x1 + m) o.x -= w;
    if (o.y < field.y0 - m) o.y += h; else if (o.y > field.y1 + m) o.y -= h;
  }
  function explode(x, y, n, speed) {
    for (let i = 0; i < n; i++) {
      const d = rnd(0, TAU), s = rnd(speed * 0.3, speed);
      sparks.push({ x, y, vx: Math.cos(d) * s, vy: Math.sin(d) * s, life: rnd(0.4, 0.9), max: 0.9 });
    }
  }

  function step(dt) {
    while (rocks.length < (W > 900 ? 6 : 5)) spawnRock();

    // --- ship AI: aim at the nearest asteroid, keep a safe distance, fire when lined up
    let target = null, best = Infinity;
    for (const r of rocks) {
      const d = Math.hypot(r.x - ship.x, r.y - ship.y);
      if (d < best && r.x > field.x0 - 10 && r.x < field.x1 + 10 && r.y > field.y0 - 10 && r.y < field.y1 + 10) { best = d; target = r; }
    }
    let thrust = 0;
    if (target) {
      // lead the target a little
      const t = best / 420;
      const aim = Math.atan2(target.y + target.vy * t - ship.y, target.x + target.vx * t - ship.x);
      const diff = angDiff(ship.a, aim);
      ship.a += Math.sign(diff) * Math.min(Math.abs(diff), 3.2 * dt);
      if (best > 230) thrust = 60; else if (best < 120) thrust = -40;
      ship.cd -= dt;
      if (Math.abs(diff) < 0.12 && ship.cd <= 0 && best < 420) {
        shots.push({ x: ship.x + Math.cos(ship.a) * 14, y: ship.y + Math.sin(ship.a) * 14, vx: Math.cos(ship.a) * 420, vy: Math.sin(ship.a) * 420, life: 1.1 });
        ship.cd = 0.32;
      }
    } else {
      ship.a += 0.6 * dt;
    }
    ship.vx += Math.cos(ship.a) * thrust * dt;
    ship.vy += Math.sin(ship.a) * thrust * dt;
    // gentle pull to the centre of the field so it never drifts away
    ship.vx += ((field.x0 + field.x1) / 2 - ship.x) * 0.08 * dt;
    ship.vy += ((field.y0 + field.y1) / 2 - ship.y) * 0.08 * dt;
    ship.vx *= 1 - 0.9 * dt; ship.vy *= 1 - 0.9 * dt;
    ship.x += ship.vx * dt; ship.y += ship.vy * dt;
    ship.thrust = thrust > 0;

    for (const r of rocks) { r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.va * dt; wrap(r); }
    for (const s of shots) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; }
    for (const p of sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 1.5 * dt; p.vy *= 1 - 1.5 * dt; p.life -= dt; }

    // --- collisions: shots vs rocks (big rocks split in two)
    for (const s of shots) {
      for (const r of rocks) {
        if (r.dead || s.life <= 0) continue;
        if (Math.hypot(s.x - r.x, s.y - r.y) < r.r * 0.9) {
          s.life = 0; r.dead = true;
          explode(r.x, r.y, Math.round(r.r * 0.5), r.r * 3);
          if (r.r > 22) {
            for (let k = 0; k < 2; k++) {
              const c = makeRock(r.x, r.y, r.r * 0.55);
              c.vx += r.vx; c.vy += r.vy;
              rocks.push(c);
            }
          }
        }
      }
    }
    rocks = rocks.filter((r) => !r.dead);
    shots = shots.filter((s) => s.life > 0);
    sparks = sparks.filter((p) => p.life > 0);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = "round";

    for (const r of rocks) {
      ctx.save();
      ctx.translate(r.x, r.y); ctx.rotate(r.a);
      ctx.beginPath();
      r.pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.closePath();
      ctx.fillStyle = `rgba(${r.shade},${r.shade},${r.shade},.06)`;
      ctx.fill();
      ctx.strokeStyle = `rgb(${r.shade},${r.shade},${r.shade})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = "#f2f2f2";
    for (const s of shots) { ctx.beginPath(); ctx.arc(s.x, s.y, 2, 0, TAU); ctx.fill(); }

    for (const p of sparks) {
      const g = Math.round(150 + 100 * (p.life / p.max));
      ctx.fillStyle = `rgba(${g},${g},${g},${Math.max(0, p.life / p.max)})`;
      ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
    }

    ctx.save();
    ctx.translate(ship.x, ship.y); ctx.rotate(ship.a);
    if (ship.thrust) {
      ctx.beginPath();
      ctx.moveTo(-9, -4); ctx.lineTo(-16 - Math.random() * 6, 0); ctx.lineTo(-9, 4);
      ctx.strokeStyle = "#8a8a8a"; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(15, 0); ctx.lineTo(-10, -9); ctx.lineTo(-6, 0); ctx.lineTo(-10, 9); ctx.closePath();
    ctx.fillStyle = "rgba(230,230,230,.12)"; ctx.fill();
    ctx.strokeStyle = "#e6e6e6"; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.restore();
  }

  let last = 0, raf = 0, visible = true;
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    step(dt); draw();
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  resize();
  window.addEventListener("resize", resize);

  if (reduceMotion) {           // static scene
    for (let i = 0; i < 6; i++) spawnRock();
    rocks.forEach((r) => { r.x = rnd(field.x0, field.x1); r.y = rnd(field.y0, field.y1); });
    draw();
    return;
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(canvas);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  start();
})();

/* ==========================================================
   "More info" expandable boxes
   ========================================================== */
document.querySelectorAll(".more").forEach((box) => {
  const btn = box.querySelector(".more__toggle");
  // index each text block so they fade in one after another
  [...box.querySelector(".more__content").children].forEach((el, i) => el.style.setProperty("--i", i));
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!open));
    box.classList.toggle("is-open", !open);
  });
  // (section size changes are picked up by the ResizeObserver of the background code)
});

/* ==========================================================
   Click-to-play YouTube trailers
   ========================================================== */
document.querySelectorAll(".video[data-yt]").forEach((box) => {
  const id = box.dataset.yt;
  const img = box.querySelector("img");
  // Some videos have no maxres thumbnail: fall back to hq
  img.addEventListener("error", () => {
    if (!img.src.includes("hqdefault")) img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  });

  box.querySelector(".video__poster").addEventListener("click", () => {
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
    iframe.title = box.dataset.title || "Trailer";
    iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    box.innerHTML = "";
    box.appendChild(iframe);
  });
});

/* ==========================================================
   Fade-in on enter
   ========================================================== */
// Apply the hidden starting state instantly (no transition), otherwise elements would
// first animate from visible to hidden on page load.
document.documentElement.classList.add("preload");
setTimeout(() => document.documentElement.classList.remove("preload"), 80);

const revealEls = [...document.querySelectorAll(".section__head, .project__inner, .contact__text, .contact__links")];
revealEls.forEach((el) => el.classList.add("reveal"));

// "About me" text and the skill boxes: their children appear one after another (--i = order)
const staggerEls = [...document.querySelectorAll(".about__body, .about__skills")];
staggerEls.forEach((el) => {
  el.classList.add("stagger");
  [...el.children].forEach((child, i) => child.style.setProperty("--i", i));
});

if ("IntersectionObserver" in window) {
  // one-shot reveal for the rest of the page
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
    });
  }, { threshold: 0.2 });
  revealEls.forEach((el) => io.observe(el));

  // About: replays every time — reset (instantly) once the block has fully left the screen
  const replay = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const el = e.target;
      if (e.intersectionRatio >= 0.2) {
        el.classList.remove("is-reset");
        el.classList.add("is-visible");
      } else if (!e.isIntersecting) {
        el.classList.add("is-reset");          // no transition while hidden
        el.classList.remove("is-visible");
      }
    });
  }, { threshold: [0, 0.2] });
  staggerEls.forEach((el) => replay.observe(el));
} else {
  revealEls.concat(staggerEls).forEach((el) => el.classList.add("is-visible"));
}

// Keep the About grid aligned with the end of the hero
const hero = document.querySelector(".hero");
const gridZone = document.querySelector(".grid-zone");
const setHeroH = () => gridZone && gridZone.style.setProperty("--hero-h", `${hero.offsetHeight}px`);
setHeroH();
window.addEventListener("resize", setHeroH);
