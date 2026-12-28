// Shared by every scene: the size of the picture, light, noise and a few painted things.
// Everything is painted in ordinary page pixels; ascii.js turns it into characters.
const { sin, cos, PI, abs, sqrt, floor, max, min, hypot, atan2, exp, pow, sign } = Math;
const TAU = PI * 2,
  scenes = [];
let canvas = document.querySelector("#picture canvas");
const R = makeRenderer(canvas);
canvas = R.canvas || canvas;
const G = R.art, // the painting, mirrored in lakes
  O = R.top; // things in front of the water
let w = 1, h = 1, line = 1, S = 1, portrait = false, time = 7, tick = 0, rainfall = 0, pointer = null;
const rings = [];
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => ((v = clamp((v - a) / (b - a))), v * v * (3 - 2 * v));
const turnTo = (a) => atan2(sin(a), cos(a));
const mixC = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const roll = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const one = (list) => list[floor(Math.random() * list.length)];
function dice(seed) {
  return (a = 1, b) => {
    seed = (seed * 16807) % 2147483647;
    const r = seed / 2147483647;
    return b === undefined ? r * a : a + r * (b - a);
  };
}
function hash2(x, y) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y = 0) {
  const i = floor(x), j = floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  return lerp(lerp(hash2(i, j), hash2(i + 1, j), u), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), u), v);
}
function ripple(x, y, size = 1) {
  if (rings.length >= 32) rings.shift();
  rings.push({ x, y, t: time, size });
}
// Still parts of a scene are painted once per screen size.
const kept = new Map();
function layer(name, paint) {
  if (!kept.has(name)) {
    const c = document.createElement("canvas");
    c.width = G.canvas.width; c.height = G.canvas.height;
    const x = c.getContext("2d");
    x.setTransform(G.getTransform());
    paint(x, c);
    kept.set(name, c);
  }
  return kept.get(name);
}
function lay(c, g = G, dx = 0, dy = 0) {
  g.drawImage(c, dx, dy, w, h);
}
function sprite(name, sw, sh, paint) {
  if (!kept.has(name)) {
    const c = document.createElement("canvas");
    c.width = Math.ceil(sw); c.height = Math.ceil(sh);
    paint(c.getContext("2d"), sw, sh);
    kept.set(name, c);
  }
  return kept.get(name);
}
function shade(g, x0, y0, x1, y1, stops) {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  for (const [at, c] of stops) f.addColorStop(at, c);
  return f;
}
function glow(g, x, y, r, c, a = 1, rise = 1) {
  if (r <= 0 || a <= 0.003) return;
  const f = g.createRadialGradient(0, 0, 0, 0, 0, r);
  f.addColorStop(0, css(c, a)); f.addColorStop(0.25, css(c, a * 0.5)); f.addColorStop(0.55, css(c, a * 0.15)); f.addColorStop(1, css(c, 0));
  g.save(); g.translate(x, y); g.scale(1, rise);
  const was = g.globalCompositeOperation;
  g.globalCompositeOperation = "lighter"; g.fillStyle = f; g.fillRect(-r, -r, r * 2, r * 2);
  g.globalCompositeOperation = was; g.restore();
}
function blob(g, x, y, rx, ry, fill, turn = 0) {
  g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, max(0.1, rx), max(0.1, ry), turn, 0, TAU); g.fill();
}
function poly(g, pts, fill) {
  g.fillStyle = fill; g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
  g.closePath(); g.fill();
}
function stroke(g, pts, width, color) {
  g.strokeStyle = color; g.lineWidth = width; g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
  g.stroke();
}
function box(g, x, y, a, b, fill) {
  g.fillStyle = fill; g.fillRect(x, y, a, b);
}

function skyPaint(name, stops, starry = 1) {
  return layer(name, (g) => {
    box(g, 0, 0, w, h, shade(g, 0, 0, 0, line, stops));
    const r = dice(91);
    // A faint band of the Milky Way under the brighter stars.
    for (let i = 0; i < 90 * starry; i++) {
      const u = r(), x = u * w + r(-60, 60), y = line * (0.72 - u * 0.55) + r(-50, 50);
      glow(g, x, y, r(30, 90), [70, 90, 140], 0.05);
    }
  });
}
let starList = null;
function stars(t, amount = 1, floorY = line * 0.8) {
  if (!starList || starList.w !== w) {
    const r = dice(37);
    starList = { w, all: Array.from({ length: 260 }, () => ({ x: r(), y: pow(r(), 1.3), p: r(TAU), m: pow(r(), 3), c: r() })) };
  }
  const n = min(260, (w * h) / 4200);
  for (let i = 0; i < n; i++) {
    const s = starList.all[i], a = (0.35 + 0.65 * s.m) * (0.72 + 0.28 * sin(t * (1 + s.c * 2) + s.p)) * amount * (1 - rainfall * 0.85);
    if (a < 0.12) continue;
    const c = s.c > 0.75 ? [255, 214, 160] : s.c > 0.45 ? [240, 244, 255] : [170, 200, 255];
    R.stamp(s.x * w, s.y * floorY, s.m > 0.62 ? "+" : s.m > 0.2 ? "." : "'", c[0] * a, c[1] * a, c[2] * a);
  }
}
function moon(x, y, r, tone = [255, 232, 184], halo = [255, 180, 100]) {
  const fade = 1 - rainfall * 0.55;
  glow(G, x, y, r * 6, halo, 0.2 * fade); glow(G, x, y, r * 2.4, halo, 0.34 * fade);
  const disc = sprite("moon" + tone[2], 200, 200, (g) => {
    const f = g.createRadialGradient(84, 80, 10, 100, 100, 98);
    f.addColorStop(0, css(mixC(tone, [255, 255, 255], 0.5))); f.addColorStop(0.75, css(tone)); f.addColorStop(1, css(mixC(tone, [150, 90, 60], 0.45)));
    blob(g, 100, 100, 97, 97, f);
    g.globalCompositeOperation = "source-atop";
    const k = dice(4);
    for (const [u, v, a, b, z] of [[66, 66, 30, 24, 0.3], [112, 58, 22, 18, 0.26], [132, 88, 20, 24, 0.25], [80, 108, 26, 17, 0.2], [120, 138, 15, 11, 0.16], [52, 126, 13, 10, 0.18]])
      for (let i = 0; i < 7; i++) blob(g, u + k(-9, 9), v + k(-9, 9), a * k(0.6, 1), b * k(0.6, 1), css(mixC(tone, [90, 60, 60], 0.75), z * 0.4));
    for (const [u, v] of [[96, 166], [150, 120]]) blob(g, u, v, 6, 6, "rgba(255,255,245,.55)");
  });
  G.globalAlpha = fade; G.drawImage(disc, x - r, y - r, r * 2, r * 2); G.globalAlpha = 1;
}
// A bank of cloud, painted once, that slides past slowly.
function clouds(name, t, { top, deep, seed = 5, count = 9, dark = [30, 44, 74], lit = [120, 140, 180], a = 0.5, speed = 3 }) {
  const bank = layer(name, (g) => {
    const r = dice(seed);
    for (let i = 0; i < count; i++) {
      const cx = ((i + r(0.1, 0.9)) / count) * w, cy = top + r() * deep, long = r(0.07, 0.2) * max(w, 700), thick = r(6, 17);
      for (let k = 0; k < 26; k++) {
        const u = r(-1, 1), x = cx + u * long, hump = (1 - u * u) * thick;
        for (const wrap of [-w, 0, w]) {
          blob(g, x + wrap, cy + r(0, 4), long * r(0.1, 0.24), hump * r(0.4, 0.8) + 1, css(dark, a * 0.24));
          blob(g, x + wrap, cy - hump * r(0.4, 1), long * r(0.06, 0.16), hump * r(0.18, 0.42) + 1, css(lit, a * 0.2));
        }
      }
    }
  });
  const dx = -((t * speed) % w);
  lay(bank, G, dx); lay(bank, G, dx + w);
}
// Rock and forest, shaded point by point from one side so gullies and spurs read.
function range(name, crest, { base = line, seed = 1, color, grain = 1, scale = 1 }) {
  return layer(name, (g, c) => {
    const W = c.width, H = c.height, img = g.createImageData(W, H), d = img.data, kx = w / W, ky = h / H;
    const low = min(H, Math.ceil(base / ky) + 1);
    for (let i = 0; i < W; i++) {
      const x = i * kx, y0 = crest(x), z = (x / S) * scale;
      for (let j = max(0, floor(y0 / ky) - 1); j < low; j++) {
        const y = j * ky, e = (y - y0) / S;
        const a = clamp((y - y0) / ky + 1);
        if (a <= 0) continue;
        const warp = noise(z * 4 + seed, e * 9) * 0.9 + noise(z * 9, e * 21 + seed) * 0.4 + e * (noise(z * 1.7 + seed * 3, 1) - 0.5) * 9;
        const spur = abs(noise(z * 9 + warp * 2.2 + seed, e * 5 + seed) * 2 - 1), fine = abs(noise(z * 27 + warp * 5, e * 16 + seed) * 2 - 1);
        const tex = noise(x * 0.34 * grain, y * 0.2 * grain + seed);
        const lit = clamp(0.5 + (spur - 0.42) * 0.85 + (fine - 0.45) * 0.5 + (tex - 0.5) * 0.5);
        const q = color(lit, e, x, y, tex), k = 4 * (i + j * W);
        d[k] = q[0]; d[k + 1] = q[1]; d[k + 2] = q[2]; d[k + 3] = 255 * a * (q[3] ?? 1);
      }
    }
    const t = document.createElement("canvas");
    t.width = W; t.height = H; t.getContext("2d").putImageData(img, 0, 0);
    g.drawImage(t, 0, 0, w, h);
  });
}
function crestOf(height, rough, seed, lift = () => 0) {
  return (x) => {
    const z = x / S;
    const n = noise(z * 2.1 + seed) * 0.56 + noise(z * 5.3 + seed * 2) * 0.25 + noise(z * 13 + seed * 3) * 0.12 + noise(z * 37 + seed) * 0.05;
    return line - S * (height + (n - 0.5) * rough + lift(x));
  };
}
// Conifers along a ridge.
function firs(g, crest, r, { step, size, color, from = 0, to = w }) {
  for (let x = from; x < to; x += step * r(0.5, 1.5)) {
    const y = crest(x) + 3, a = size * r(0.55, 1.3);
    poly(g, [[x, y - a], [x + a * 0.24, y], [x - a * 0.24, y]], color);
  }
}
// A row of buildings. Returns its windows so that lights can be switched later.
function city(g, r, { base, low, high, thin, wide, body, lamps, lit = 0.42, cell = 9, from = 0, to = w }) {
  const windows = [];
  for (let x = from; x < to; ) {
    const a = r(thin, wide), top = base - r(low, high), tone = r(0.75, 1.25);
    box(g, x, top, a, base - top, shade(g, x, 0, x + a, 0, [[0, css(body.map((v) => v * tone * 1.5))], [0.12, css(body.map((v) => v * tone))], [1, css(body.map((v) => v * tone * 0.55))]]));
    box(g, x, top, a, 2.5, css(body.map((v) => v * 2.4 * tone)));
    if (r() > 0.5) box(g, x + a * r(0.2, 0.5), top - r(5, 14), a * 0.25, 14, css(body.map((v) => v * 1.2)));
    if (r() > 0.72) stroke(g, [[x + a * 0.6, top], [x + a * 0.6, top - r(14, 34)]], 1.6, css(body.map((v) => v * 1.7)));
    const lamp = lamps[floor(r() * lamps.length)], strip = r() > 0.75;
    for (let y = top + cell; y < base - 4; y += cell * 1.35)
      for (let u = x + cell * 0.55; u < x + a - cell * 0.5; u += cell) {
        const on = r() < (strip ? lit * 1.5 : lit);
        windows.push({ x: u, y, w: strip ? cell * 0.86 : cell * 0.55, h: cell * 0.62, c: lamp, on, k: r(0.45, 1), p: r(TAU) });
      }
    x += a + (r() > 0.8 ? r(2, 8) : 0);
  }
  return windows;
}
function pane(g, q, on = q.on, more = 0) {
  g.fillStyle = on ? css(q.c, min(1, q.k + more)) : "rgba(4,6,16,.55)";
  g.fillRect(q.x, q.y, q.w, q.h);
}
// Rain in front of everything, with rings where it meets water.
const drops = Array.from({ length: 420 }, () => ({ x: Math.random(), y: Math.random(), v: roll(0.8, 1.3), z: Math.random() }));
function rain(t, floorY = h) {
  if (rainfall < 0.02) return;
  const n = min(420, (w * h) / 2600) * rainfall, slant = 0.16;
  O.lineCap = "round";
  for (const near of [0, 1]) {
    O.strokeStyle = near ? "rgba(190,222,246,.5)" : "rgba(140,180,214,.26)";
    O.lineWidth = near ? 2 : 1.3; O.beginPath();
    for (let i = near; i < n; i += 2) {
      const d = drops[i], y = ((d.y + t * d.v * (near ? 1.5 : 1)) % 1.1) * h - h * 0.05, long = near ? 30 : 17;
      const x = ((d.x * (w + h * slant) - (y * slant)) % (w + 40) + w + 40) % (w + 40) - 20;
      if (y > floorY * (0.93 + d.z * 0.5)) continue;
      O.moveTo(x, y); O.lineTo(x + long * slant, y - long);
    }
    O.stroke();
  }
}
// Hanging things swing on their own and when someone brushes past.
class Swing {
  constructor(long = 60) { this.a = roll(-0.1, 0.1); this.v = 0; this.long = long; }
  step(dt, wind, x, y) {
    this.v += (-this.a * 9 - this.v * 0.55 + wind) * dt;
    if (pointer && time - pointer.t < 0.2 && hypot(pointer.x - x, pointer.y - y - this.long) < 60) this.v += clamp(pointer.vx * 0.0045, -4, 4) * dt * 9;
    this.a = clamp(this.a + this.v * dt, -0.9, 0.9);
  }
}
function paperLantern(g, x, y, long, r, a, { tone = [255, 96, 44], word = "", tall = 1.25, on = 1 } = {}) {
  g.save(); g.translate(x, y); g.rotate(-a);
  stroke(g, [[0, 0], [0, long]], 1.8, "#7a5236"); g.translate(0, long + r * tall);
  glow(g, 0, 0, r * 5.4, tone, 0.34 * on);
  const f = g.createRadialGradient(0, r * 0.2, r * 0.1, 0, 0, r * tall);
  f.addColorStop(0, css(mixC(tone, [255, 240, 180], 0.85), 1)); f.addColorStop(0.5, css(mixC(tone, [255, 190, 90], 0.35))); f.addColorStop(1, css(mixC(tone, [70, 10, 10], 0.5)));
  blob(g, 0, 0, r, r * tall, f);
  g.strokeStyle = "rgba(90,16,10,.42)"; g.lineWidth = 1.5;
  for (let i = -3; i <= 3; i++) { const v = (i / 4) * r * tall; g.beginPath(); g.ellipse(0, v, r * sqrt(1 - (i / 4) ** 2), r * 0.13, 0, 0, PI); g.stroke(); }
  if (word) { g.fillStyle = "#3a0d0c"; g.font = `bold ${r * 0.95}px "Hiragino Mincho ProN","Noto Serif CJK JP",serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 0, 1); }
  box(g, -r * 0.52, -r * tall - 3, r * 1.04, 5, "#1b1212"); box(g, -r * 0.52, r * tall - 2, r * 1.04, 5, "#1b1212");
  stroke(g, [[0, r * tall + 3], [0, r * tall + r * 0.8]], 2.6, "#d9a24a");
  g.restore();
}
