// All coordinates are in character cells. The grid is about twice as tall per row as per column.
const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d");
const { sin, cos, PI, abs, sqrt, floor, max, min } = Math;
let seed = 22;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const pick = (s) => s[floor(rand() * s.length)];
const gold = ["#674525", "#90612b", "#b77a25", "#e7a530", "#ffc542", "#ffdf72", "#ffe99a", "#fff4cc"];
const bark = ["#443127", "#694733", "#946444", "#be8250", "#e4ac66"];
const teal = ["#214346", "#2d6161", "#478284", "#6db5af", "#9ad9bf", "#c5f6e3"];
const ink = "#0d100f";
let chars = [],
  colors = [],
  alphas = [];
function dot(x, y, char, col, a = 1) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || x >= W || y < 0 || y >= H || a <= 0) return;
  const k = x + W * y;
  chars[k] = char;
  colors[k] = col;
  alphas[k] = min(a, 1);
}
function print(x, y, s, c, a) {
  for (let i = 0; i < s.length; i++) if (s[i] !== " ") dot(x + i, y, s[i], c, a);
}
// The paper lanterns leave the branches, drift with the wind, and dim in rain.
const lights = [];
function floatLight(x, y) {
  if (lights.length < 9) lights.push({ x, y, t: time, p: rand() * 7 });
}
function airborne(t) {
  for (const light of lights) {
    const age = t - light.t;
    const x = light.x + 3 * sin(light.p + age) - age * 2.5,
      y = light.y - age * 4;
    print(x, y, "._.", gold[4]);
    print(x, y + 1, "(@)", "#ff7449", 1 - rainfall * 0.4);
    dot(x + 1, y + 1, "#", gold[7]);
    print(x, y + 2, "'-'", gold[5]);
    halo(x + 1, y + 1, 7 - rainfall * 3);
  }
}
const glows = [];
function halo(x, y, r) {
  glows.push({ x, y, r });
}
function glow() {
  for (const light of glows) {
    const x = (light.x + 0.5) * unit,
      y = ((light.y + 0.5) * canvas.height) / H,
      r = light.r * unit;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "#ff993459");
    g.addColorStop(0.4, "#ff822326");
    g.addColorStop(1, "#ff773300");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  glows.length = 0;
}
// A gust startles the birds by the shore. They reform in flight.
let flight = -40;
function birds(t) {
  const age = t - flight;
  if (age > 18) return;
  for (let i = 0; i < 7; i++) {
    const x = tx - span * 0.6 - age * W * 0.052 - abs(i - 3) * 5;
    const y = line - 4 - (1 - Math.exp(-age * 0.31)) * span * 0.64 + (i - 3) * 1.8 + sin(t * 1.4 + i);
    print(x, y, sin(t * 5 + i) > 0.2 ? "\\_/" : "-v-", "#ffedc2", min(1, age, 18 - age));
  }
}

// Use the same grid for light, reflections, and actors so that a change in
// the sky or on the shore reaches the water in the very same frame.
const picture = byId("picture");
let W, H, line, portrait, span, moonX, moonY, tx, ty, unit;
let mask = [];
const waves = [],
  falling = [],
  shooting = [];
let rainy = false,
  rainfall = 0,
  pointer = null,
  tick = 0,
  train = 0;
function resize() {
  const width = canvas.clientWidth,
    height = canvas.clientHeight;
  if (!width || !height) return;
  portrait = matchMedia("(max-aspect-ratio:1/1), (max-width:600px)").matches;
  const cell = max(portrait ? 4.4 : 5.4, width / 254, height / 242);
  W = Math.round(width / cell);
  H = Math.round(height / (cell * 1.83));
  line = Math.round(H * (portrait ? 0.81 : 0.716));
  span = portrait ? min(H * 0.32, W * 0.44) : min(H * 0.69, W * 0.3);
  tx = W * (portrait ? 0.73 : 0.805);
  ty = line;
  moonX = Math.round(W * (portrait ? 0.222 : 0.5));
  moonY = Math.round(portrait ? line - span * 0.82 : H * 0.172);
  picture.style.setProperty("--shore", (line / H) * 100 + "%");
  picture.style.setProperty("--moon-x", (moonX / W) * 100 + "%");
  picture.style.setProperty("--moon-y", (moonY / H) * 100 + "%");
  const density = min(devicePixelRatio, 2);
  canvas.width = Math.round(width * density);
  canvas.height = Math.round(height * density);
  unit = canvas.width / W;
  ctx.font = "bold " + unit * 1.72 + "px Menlo,Consolas,monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // Quiet the artwork only under the actual text, including after fonts load.
  const rect = canvas.getBoundingClientRect(),
    labels = [
      ...document.querySelectorAll(
        "article p, article h1, .contacts, nav, .local, #controls, #sound, #den",
      ),
    ];
  mask = new Float32Array(W * H).fill(1);
  for (const el of labels) {
    const box = el.getBoundingClientRect();
    const left = ((box.left - rect.left) / width) * W,
      right = ((box.right - rect.left) / width) * W;
    const top = ((box.top - rect.top) / height) * H,
      bottom = ((box.bottom - rect.top) / height) * H;
    const pad = el.closest("article") ? min(13, W * 0.12) : 6;
    for (let y = max(0, floor(top - pad)); y < min(H, bottom + pad); y++) {
      for (let x = max(0, floor(left - pad)); x < min(W, right + pad); x++) {
        const d = min(1, Math.hypot(max(0, left - x, x - right), 1.8 * max(0, top - y, y - bottom)) / pad);
        mask[y * W + x] = min(mask[y * W + x], (el.closest("article") ? 0.125 : 0.19) + d * d * (2 - d));
      }
    }
  }
  lights.length = waves.length = falling.length = shooting.length = 0;
  pointer = null;
  initFish();
  food = null;
  draw();
}
function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let k = 0; k < W * H; k++) {
    if (!chars[k]) continue;
    ctx.globalAlpha = alphas[k] * mask[k];
    ctx.fillStyle = colors[k];
    ctx.fillText(chars[k], ((k % W) + 0.5) * unit, ((floor(k / W) + 0.5) * canvas.height) / H);
  }
  ctx.globalAlpha = 1;
}
function sky(t) {
  seed = 109;
  for (let i = 0; i < W * line * 0.055; i++) {
    const x = rand() * W,
      y = rand() * line,
      p = rand() * 16;
    dot(
      x,
      y,
      pick(".......+.*'"),
      p > 11 ? "#ffdf8a" : "#cbe6ff",
      (0.53 + 0.46 * sin(t * 1.4 + p * 13)) * (1 - 0.74 * rainfall),
    );
  }
  const radius = span * (index === 3 ? 0.132 : 0.164);
  const skyX = index === 3 ? floor(W * (portrait ? 0.19 : 0.34)) : moonX;
  const skyY = index === 3 ? floor(portrait ? line - span * 1.15 : H * 0.135) : moonY;
  for (let y = -Math.ceil(radius / 2); y <= radius / 2; y++)
    for (let x = -Math.ceil(radius); x <= radius; x++) {
      const d = Math.hypot(x, 1.85 * y);
      if (d <= radius)
        dot(
          skyX + x,
          skyY + y,
          pick("@#%&8"),
          d > radius - 0.9 ? "#ffc779" : pick(["#fff2bb", "#ffdf8c", "#fff4ca"]),
          1 - rainfall * 0.48,
        );
    }
  for (let i = 0; i < 15; i++) {
    const cx = ((i * 32 + t * 0.65 + rand() * 15) % (W + 60)) - 30,
      cy = moonY + floor(rand() * span * 0.46 - span * 0.2);
    const r = 5 + rand() * 16;
    for (let x = -r; x < r; x++) {
      const h = (1 + rand() * 2) * sin((PI * (x + r)) / (2 * r)) ** 2;
      for (let j = 0; j < h; j++)
        dot(cx + x, cy - j, pick("-_~.:"), index === 2 ? "#ef929c" : "#86b3cb", 0.24 + rand() * 0.33);
    }
  }
  for (const star of shooting) {
    const age = t - star.t;
    for (let i = 0; i < 18; i++) {
      dot(
        star.x - 24 * age + i,
        star.y + 10 * age - i * 0.42,
        i === 0 ? "*" : ".",
        "#fff3be",
        (1 - i / 18) * min(1, age * 7, 2 - age),
      );
    }
  }
}
function pine(x, y, h, c) {
  for (let j = 0; j < h; j++) {
    const w = (j % (h * 0.34)) * 0.65 + j * 0.23;
    for (let i = -floor(w); i <= w; i++) dot(x + i, y - h + j, pick("/^*#\\"), c, 0.88);
  }
  dot(x, y, "|", c);
}
function ridges() {
  seed = 188;
  for (let layer = 0; layer < 3; layer++) {
    for (let x = 0; x < W; x++) {
      const p = x / span + layer * 2.5;
      const a = 0.18 * sin(p * 4.5) + 0.066 * sin(p * 10) + 0.03 * sin(p * 28) + 0.02 * sin(p * 42);
      const h = floor(span * max(0.02, 0.41 - 0.132 * layer + a * (1 - layer * 0.17) + rand() * 0.031));
      for (let j = 0; j <= h; j++) {
        const c = layer === 0 ? "#6190a1" : layer === 1 ? "#417789" : "#2c5963";
        dot(x, line - h + j, pick(j < 2 ? "/^\\_" : ".:;,+=~%"), c, j < 2 ? 0.68 : 0.23 + rand() * 0.29);
      }
      if (layer === 2 && rand() > 0.58) pine(x, line - h, 2 + floor(rand() * 4), "#407878");
    }
  }
  // A hillside temple, with illuminated windows and tiled eaves.
  const x = floor(W * (portrait ? 0.08 : 0.047)),
    y = line - 1;
  for (let i = 0; i < 3; i++) {
    const r = 7 - i;
    const top = y - i * 4;
    for (let u = -r; u <= r; u++) {
      const h = floor(3 * (1 - abs(u) / r) ** 2);
      for (let j = 0; j <= h; j++) dot(x + u, top - 3 - j, pick("=#%"), "#8ba6a3");
      if (abs(u) < r - 2)
        for (let k = 0; k < 3; k++)
          dot(x + u, top - k, k === 1 && u % 2 ? "#" : "|", k === 1 && u % 2 ? gold[5] : bark[2]);
    }
    print(x - r - 1, top - 4, "'" + " ".repeat(2 * r + 1) + "'", gold[3]);
  }
  print(x, y - 15, "+", gold[4]);
  for (let i = 0; i < 180; i++) {
    const x = rand() * W;
    dot(x, line - floor(rand() * 2), pick(".:-*"), pick(gold), rand() * 0.84);
  }
}
function water(t) {
  seed = 439;
  for (let y = line + 1; y < H; y++) {
    const d = y - line;
    for (let x = 0; x < W; x++) {
      const dx = sin(y * 4.7 + t * 1.7) * d * 0.36 + sin(x * 0.2 + y + t) * 2;
      const sx = Math.round(x + dx),
        sy = max(0, Math.round(line - ((d * span) / (H - line)) * 1.25 + rand() * 2));
      const k = sx + W * sy;
      const bright = sin(x * 0.22 + t * 1.3 + y * 7 + sin(y));
      const gleam = index === 4 ? 0 : Math.exp(-(((x - moonX + dx) / (span * 0.16)) ** 2));
      const phase = rand(),
        glyph = pick("~-_=.:"),
        f = 0.62 + 0.38 * bright;
      if (gleam > 0.23 && phase < gleam * 0.8) dot(x, y, glyph, gold[5], f * gleam);
      else if (chars[k] && phase > 0.29) dot(x, y, glyph, colors[k], f * alphas[k] * 0.87);
      else if (bright > 0.22) dot(x, y, glyph, "#5ba1b0", (0.25 + phase * 0.51) * bright);
    }
  }
}
function boat(t) {
  const x = ((t * 2.6 + W * 0.29) % (W + 27)) - 14,
    y = line + max(3, floor((H - line) * 0.28)) + 0.55 * sin(t * 1.5);
  for (let i = 0; i < 21; i++) dot(x - i, y + 1 + sin(t * 2 + i) * 0.6, "~", teal[4], 1 - i / 21);
  print(x - 6, y, "\\___________/", gold[4]);
  print(x - 5, y + 1, "'========='", bark[3]);
  print(x - 3, y - 1, "/^^^\\   |", bark[4]);
  print(x + 5, y - 2, "|-o", "#ff8846");
  halo(x + 7, y - 2, 6);
  dot(x + 7, y - 2, "@", gold[6], 0.9 + 0.1 * sin(t * 4));
  for (let i = 0; i < 3; i++) dot(x + 6 + sin(t * 3 + i), y + 2 + i, "~", gold[5], 0.74 - i * 0.19);
}

// Draw a tapered, crooked limb between successive knots.
const wood = [],
  leaves = [];
function limb(path) {
  for (let i = 1; i < path.length; i++) {
    const [x, y, w] = path[i - 1],
      [u, v, r] = path[i],
      steps = Math.ceil(Math.hypot(x - u, (y - v) * 2));
    for (let n = 0; n < steps; n++) {
      const f = n / steps,
        d = w + (r - w) * f;
      for (let j = -d; j <= d + 0.1; j += 0.85) {
        const side = j / max(0.1, d);
        wood.push([
          x + (u - x) * f + (j * (v - y) * 2) / steps,
          y + (v - y) * f - (j * (u - x)) / steps / 2,
          pick("|/!%#;:"),
          bark[min(4, floor(rand() * 2.5 + 1 - side * 1.5))],
        ]);
      }
    }
  }
}
limb([
  [70, 54, 8],
  [72, 51, 6],
  [69, 45, 5],
  [71, 39, 4.4],
  [78, 32, 3],
  [79, 24, 2],
  [73, 14, 0],
]);
limb([
  [69, 46, 3.8],
  [64, 39, 3.2],
  [54, 34, 2.4],
  [50, 26, 2],
  [37, 18, 0],
]);
limb([
  [71, 39, 3],
  [68, 29, 2.5],
  [61, 23, 1.5],
  [60, 12, 0],
]);
limb([
  [73, 43, 3],
  [83, 37, 2.4],
  [96, 33, 1.8],
  [108, 24, 0],
]);
for (let i = 0; i < 14; i++) {
  let s = i % 2 ? 1 : -1;
  limb([
    [70, 50, 2.2],
    [70 + s * (rand() * 9 + 4), 52, 1.3],
    [70 + s * (rand() * 23 + 8), 54, 0],
  ]);
}
function tuft(x, y, size, light) {
  for (let j = 0; j < 12; j++) {
    const cx = x + (rand() - 0.5) * size * 1.55,
      cy = y + (rand() - 0.55) * size * 0.78,
      r = size * (0.22 + rand() * 0.31);
    const shine = light + rand() * 2 - 1;
    for (let i = -r; i < r; i++) {
      let h = sqrt(r * r - i * i) * 0.52,
        drop = rand() ** 2 * size * 0.66;
      for (let k = -h; k < h + drop; k++) {
        if (rand() < (k > h ? 0.44 : 0.12)) continue;
        const level = max(0, min(7, floor(shine + rand() * 3 - 1 - k * 0.53)));
        leaves.push([
          cx + i,
          cy + k,
          pick(k > h ? "'.:,i!" : level > 4 ? "%#@&W*+" : "i;xov*+:;"),
          level,
          rand() * 7,
        ]);
      }
    }
  }
}
const crowns = [
  [72, 13, 10],
  [59, 16, 10],
  [84, 17, 11],
  [44, 20, 10],
  [96, 20, 11],
  [33, 24, 9],
  [109, 26, 10],
  [24, 30, 8],
  [120, 30, 7],
  [51, 28, 9],
  [91, 28, 8],
  [63, 24, 7],
  [73, 20, 8],
  [41, 33, 6],
  [102, 34, 6],
  [17, 34, 5],
  [126, 35, 5],
];
for (let [x, y, r] of crowns) {
  const a = x < 52 ? 54 : x > 92 ? 93 : 72,
    b = a === 72 ? 31 : 34;
  limb([
    [a, b, 1.6],
    [(x + a) / 2, y + 5, 1],
    [x, y, 0],
  ]);
}
for (let [x, y, r] of crowns) tuft(x, y + 1, r, 1.9);
for (let [x, y, r] of crowns) tuft(x, y - 1, r * 0.9, 4.55);
const pickAt = (s, n) => s[floor(n) % s.length];
function lantern(x, y, len, t) {
  const sway = sin(t * 1.2 + x) * (0.9 + wind) + wind;
  for (let i = 0; i < len; i++) dot(x + (sway * i) / len, y + i, "|", "#d38549");
  x += sway;
  y += len;
  halo(x, y + 2, 11);
  for (const [j, row] of [" === ", "(@@@)", "(###)", "(@@@)", " === ", "  !  "].entries()) {
    print(x - 2, y + j, row, j === 0 || j > 3 ? gold[4] : "#ff5934");
    if (j > 0 && j < 4) print(x - 1, y + j, "@#@", j === 2 ? "#ffed9e" : "#ff9c4c");
  }
}
function tree(t) {
  sky(t);
  ridges();
  const scale = span / 47;
  const X = (x) => tx + (x - 70) * scale,
    Y = (y) => ty + (y - 55) * scale;
  for (const [x, y, g, c] of wood) dot(X(x), Y(y), g, c);
  for (const [x, y, g, l, p] of leaves) {
    const gust = sin(t * 0.95 + y * 0.2 + x * 0.08);
    const xx = X(x),
      yy = Y(y);
    const touch = pointer ? max(0, 1 - Math.hypot(pointer.x - xx, 2 * (pointer.y - yy)) / 18) : 0;
    dot(
      xx + gust * (0.52 + 0.38 * sin(p)) + wind * sin(t * 4 + y * 0.1) + touch * 2,
      yy + 0.34 * sin(t + x * 0.11 + p * 0.1) - touch,
      g,
      gold[min(7, l + (sin(t * 2 + p * 9 + x * 0.13) > 0.92 ? 1 : 0) + Math.round(touch * 2))],
      (0.86 + 0.14 * sin(t * 2 + p)) * (1 - 0.21 * rainfall),
    );
  }
  seed = 421;
  for (let j = 0; j < 920; j++) {
    const x = tx + (rand() - 0.5) * span * 1.97,
      h = 1 - abs(x - tx) / span;
    dot(x, line - rand() * 4 * h, pick("_.:,/%|"), pick(bark), h + 0.3);
  }
  for (let j = 0; j < 36; j++)
    dot(X(pick([37, 92]) + rand() * 13), line - 2 - rand() * 2, pick("/|\\"), gold[3]);
  lantern(X(41), Y(35), max(3, floor(scale * 5)), t);
  lantern(X(93), Y(32), max(4, floor(scale * 8)), t);
  const cat = X(56) + 3 * sin(t * 0.43);
  print(cat, line - 5, "/\\_/\\", "#fff0bc");
  print(cat, line - 4, t % 6 < 0.3 ? "(-.-)" : wind > 0 ? "(^.^)" : "(o.o)", "#fff0bc");
  print(cat, line - 3, " > <" + (sin(t * 2) > 0 ? "~" : ")"), "#fff0bc");
  birds(t);
  airborne(t);
  water(t);
  boat(t);
  // The nearer bank frames the open lake, even on tall screens.
  seed = 189;
  for (let side of [0, W - 1]) {
    for (let i = 0; i < W * 0.14; i++) {
      const h = (1 - i / (W * 0.14)) * (rand() * 0.14 + 0.06) * H;
      for (let j = 0; j < h; j++)
        dot(
          side + (side ? -i : i) + j * 0.32 + sin(t + j * 0.15) * j * 0.1,
          H - j - 1,
          pick("/|:;!"),
          pick(teal.slice(0, 4)),
          0.9,
        );
      if (i % 6 === 0) print(side + (side ? -i : i), H - h - 1, "*", gold[5]);
    }
  }
  // Falling leaves settle on the surface and launch small waves.
  for (const leaf of falling) {
    const age = t - leaf.t;
    const x = leaf.x + sin(leaf.p + age * 2) * 2 + age * leaf.vx;
    const y = leaf.y + age * leaf.vy;
    if (y >= leaf.end) {
      if (!leaf.landed) {
        ripple(x, leaf.end, 0.44);
        leaf.landed = t;
      }
      dot(x, leaf.end, "~", gold[5], 1 - (t - leaf.landed) / 2);
    } else dot(x, y, pickAt("v,*+'~", age * 4 + leaf.p), gold[5], 0.93);
  }
}
function shed(count, gust) {
  for (let i = 0; i < count; i++) {
    const [cx, cy] = pick(crowns);
    const x = tx + ((cx - 70 + rand() * 12 - 6) * span) / 47;
    const y = line + ((cy - 55 + rand() * 5) * span) / 47;
    falling.push({
      x,
      y,
      t: time - (gust ? 0 : (rand() * (line - y)) / 6),
      vx: -(1 + rand() * (gust ? 10 : 3)),
      vy: 4 + rand() * 4,
      p: rand() * 6,
      end: line + 1 + rand() * (H - line) * 0.6,
    });
  }
}

// Each fish follows a curved path. Sample points along its spine, then sweep
// a cross section through the body, paired fins, and forked tail.
function koi(x, y, heading, phase, size, base, mark) {
  let px = x,
    py = y,
    angle = heading;
  for (let j = 0; j <= 80; j++) {
    const s = j / 80;
    angle = heading + 0.14 * sin(phase - s * 6) + s * s * 0.85 * sin(phase - s * 5);
    px -= 0.54 * size * cos(angle);
    py -= 0.27 * size * sin(angle);
    const width = s < 0.76 ? 6.8 * sqrt(max(0, sin((PI * s) / 0.8))) * (1.22 - s) : 1 + (s - 0.76) * 24;
    const fin = max(0, 1 - abs(s - 0.33) * 13) * 5 + max(0, 1 - abs(s - 0.58) * 19) * 3;
    for (let k = -width - fin; k <= width + fin; k += 0.56) {
      if (s > 0.91 && abs(k) < (s - 0.91) * 36) continue;
      const side = abs(k) > width || s > 0.76;
      const patch = sin(s * 23 + sin(k * 0.65) + size * 4) + cos(k * 0.61 + s * 8);
      const eye = s > 0.12 && s < 0.16 && abs(k) > width - 0.9;
      const c = eye ? ink : side ? "#deb99a" : patch > 0.45 ? mark : patch < -1.4 ? "#625554" : base;
      dot(
        px - k * sin(angle) * size,
        py + k * cos(angle) * 0.5 * size,
        eye ? "@" : side ? pick("=:/+-") : pick("#%8@xo"),
        c,
        side ? 0.75 : 1,
      );
    }
  }
}
let food = null;
const school = [];
function initFish() {
  school.length = 0;
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3 + 1.26;
    school.push({
      x: W * (portrait ? 0.51 + 0.29 * cos(a) : 0.64 + 0.23 * cos(a)),
      y: H * (portrait ? 0.62 + 0.18 * sin(a) : 0.5 + 0.22 * sin(a)),
      heading: a + PI / 2,
    });
  }
}
function pond(t) {
  seed = 172;
  for (let i = 0; i < W * H * 0.16; i++) {
    const x = rand() * W,
      y = rand() * H;
    dot(x + sin(t + y * 0.44) * 2, y, pick("..-~:"), teal[2], 0.23 + 0.2 * sin(y + t + x * 0.15));
  }
  if (food && time - food.t > 8) food = null;
  if (food)
    for (let i = 0; i < 10; i++) dot(food.x + rand() * 5 - 2, food.y + rand() * 3 - 1, ".", gold[4]);
  // Turn gradually and steer away from other fish, even when sharing a target.
  for (const [i, f] of school.entries()) {
    const a = t * 0.18 + (i * PI) / 3;
    const tx = food
        ? food.x + 7 * cos(a * 3)
        : W * (portrait ? 0.52 + 0.29 * cos(a) : 0.64 + 0.23 * cos(a)),
      ty = food ? food.y + 3 * sin(a * 3) : H * (portrait ? 0.64 + 0.19 * sin(a) : 0.5 + 0.23 * sin(a));
    let dx = tx - f.x,
      dy = (ty - f.y) * 2;
    for (const other of school) {
      if (other === f) continue;
      const u = f.x - other.x,
        v = (f.y - other.y) * 2,
        d = Math.hypot(u, v);
      const repel = max(0, 20 - d) * 0.24;
      dx += u * repel;
      dy += v * repel;
    }
    const direction = Math.atan2(dy, dx) - f.heading;
    const speed = food ? max(7, min(35, Math.hypot(dx, dy) * 0.92)) : min(14, max(5, W * 0.065));
    const limit = tick * (food ? 3.4 : 1.75);
    f.heading += min(limit, max(-limit, Math.atan2(sin(direction), cos(direction))));
    f.x += tick * speed * cos(f.heading);
    f.y += tick * 0.5 * speed * sin(f.heading);
    if (food && Math.hypot(f.x - food.x, (f.y - food.y) * 2) < 6) {
      ripple(food.x, food.y, 0.7);
      food = null;
    }
    koi(
      f.x,
      f.y,
      f.heading,
      t * 4 + i,
      (portrait ? 0.7 : 1.1) * (1 - 0.13 * (i % 3)),
      ["#fff2d7", "#f28242", "#ffcc60"][i % 3],
      ["#fd582e", "#fff5de", "#fff7cc"][i % 3],
    );
  }
  // Lily pads bob when a wave passes underneath.
  seed = 84;
  for (const [u, v, radius, flower] of [
    [0.04, 0.09, 22, 1],
    [0.15, 0.04, 12],
    [0.01, 0.24, 13],
    [0.19, 0.16, 8],
    [0.5, 0.1, 11],
    [0.95, 0.19, 17, 1],
    [0.86, 0.1, 12],
    [0.86, 0.26, 8],
    [0.72, 0.18, 5],
    [0.99, 0.68, 14],
    [0.88, 0.79, 20, 1],
    [0.99, 0.93, 18],
    [0.78, 0.9, 10],
    [0.66, 0.89, 6],
    [0.06, 0.7, 19, 1],
    [0.19, 0.78, 14],
    [0.25, 0.86, 10, 1],
    [0.1, 0.94, 20],
    [0.05, 0.52, 8],
  ]) {
    const r = radius * (portrait ? 0.62 : 1),
      x = W * u + sin(t * 0.5 + u * 6) * 1.4;
    let y = H * v + 0.55 * cos(t * 0.7 + u * 10);
    for (const wave of waves) {
      const d = Math.hypot(x - wave.x, (y - wave.y) * 2.4) - 10 * (t - wave.t);
      if (abs(d) < 5) y += sin(d * 0.6) * wave.size;
    }
    for (let j = -r; j <= r; j++)
      for (let k = -floor(r / 2); k <= r / 2; k++) {
        const d = Math.hypot(j, k * 2),
          a = Math.atan2(k * 2, j);
        if (d > r + 0.5 * sin(11 * a) || cos(a + u * 16) > 0.96) continue;
        const border = d > r - 1.2,
          vein = cos(a * 10) > 0.95;
        dot(
          x + j,
          y + k,
          border ? "+" : vein ? "/" : pick("x=:+%"),
          teal[border ? 4 : vein ? 3 : floor(rand() * 3)],
          0.89,
        );
      }
    if (flower)
      for (const [j, s] of ["   \\ | /   ", "  \\(@@@)/  ", " <((###))> ", "  '-===-' "].entries())
        print(x - 6, y + j - r * 0.33 - 1, s, j === 2 ? "#ffda99" : j === 1 ? "#ffb4bf" : "#ea7f96");
  }
}

function tokyo(t) {
  sky(t);
  seed = 412;
  const peak = W * (portrait ? 0.42 : 0.6),
    tower = Math.round(W * 0.795);
  for (let x = 0; x < W; x++) {
    const h = line - span * (0.23 + 0.55 * Math.exp(-max(0, abs(x - peak) - 3) / (span * 0.49)));
    for (let y = Math.round(h); y < line; y++)
      dot(x, y, pick("/:;+%"), y < h + span * 0.07 + rand() * 2 ? "#e2b6ab" : "#84708f", 0.8);
  }
  const rail = line - 5,
    length = (portrait ? 4 : 7) * 18;
  const nose = (train * 13) % (W + length + 12);
  for (let x = 0; x < W;) {
    const w = floor(3 + rand() * 8),
      top = rail - floor(span * (0.13 + rand() * 0.31));
    for (let j = 0; j < w; j++) {
      for (let y = top; y <= line; y++) {
        const lamp = rand() > 0.7;
        const lit = lamp && sin(t * 0.6 + j * 45 + y * 2 + x) > -0.98;
        dot(
          x + j,
          y,
          lit ? "=" : j === 0 ? "|" : y === top ? "_" : ":",
          lit ? gold[(x + y + j) % 6] : "#736888",
        );
      }
    }
    x += w;
  }
  const base = rail - 4;
  for (let k = 0; k < span * 0.78; k++) {
    const w = span * 0.196 * (1 - k / (span * 0.78)) ** 2;
    for (let x = -floor(w); x <= w; x++)
      if (abs(x) > w - 1.3 || k % 5 === 0 || abs(x) === k % max(1, floor(w)))
        dot(tower + x, base - k, "X", k % 10 < 3 ? "#ffebcb" : "#ff6337");
  }
  print(tower - 4, base - span * 0.45, "[=======]", gold[5]);
  dot(tower, base - span * 0.78, "*", "#ff6633", 0.6 + 0.4 * sin(t * 4));
  for (let x = 0; x < W; x++) {
    const light = max(0, 1 - abs(x - nose) / 15);
    dot(x, rail, "=", teal[3 + Math.round(2 * light)]);
    dot(x, rail + 1, "-", light > 0.2 ? gold[5] : teal[1]);
    if (x % 16 < 2) for (let j = rail + 2; j <= line; j++) dot(x, j, "|", light > 0.15 ? gold[4] : teal[2]);
  }
  for (let j = 0; j < length; j += 18) {
    const x = nose - j - 17;
    for (let i = 0; i < 17; i++) {
      dot(x + i, rail - 4, "_", teal[4]);
      dot(x + i, rail - 3, i % 4 === 0 ? "|" : "#", i % 4 ? gold[5] : teal[2]);
      dot(x + i, rail - 2, "=", "#f76746");
      dot(x + i, rail - 1, "-", teal[3]);
    }
  }
  halo(nose, rail - 2, 12);
  print(nose, rail - 2, "*>", gold[7]);
  water(t);
}

// A tracking shot along the pit straight. Road stripes, wheels and fences
// advance by the same distance. The rival runs one lane behind the red car.
let distance = 0,
  passTime = -20;
const coral = "#ff5448",
  aqua = "#49efea",
  ice = "#d4f7ff";
function skyline(t, base, height) {
  seed = 747;
  for (let x = 0; x < W;) {
    const width = 4 + floor(rand() * 10),
      roof = base - floor(height * (0.16 + rand() * 0.78));
    const neon = pick(["#ff80aa", aqua, "#9999ff", "#ffa06a"]);
    for (let j = 0; j < width; j++) {
      for (let y = roof; y < base; y++) {
        const lit = j % 3 !== 0 && rand() > 0.6;
        dot(
          x + j,
          y,
          y === roof ? "_" : lit ? "=" : j === 0 ? "|" : ":",
          lit ? neon : "#626a9b",
          lit ? 0.56 + 0.3 * sin(j + y * 8 + t * 0.8) : 0.56,
        );
      }
    }
    if (width > 8) {
      for (let i = 1; i < 4; i++) dot(x + 3, roof - i, "|", "#53658e");
      dot(x + 3, roof - 4, "*", coral, 0.5 + 0.5 * sin(x + t * 3));
    }
    x += width;
  }
}
function wheelOfLight(cx, cy, r, t) {
  for (let i = -r; i <= r; i += 0.4) {
    dot(cx + i * 0.47, cy + abs(i) * 0.8, i < 0 ? "/" : "\\", ice, 0.68);
    dot(cx, cy + i * 0.5, ".", "#858ae1", 0.7);
  }
  for (let i = 0; i < 24; i++) {
    const a = t * 0.095 + (PI * i) / 12;
    for (let j = 0; j < r; j++) {
      dot(cx + cos(a) * j, cy + sin(a) * j * 0.54, ".", "#8b9aff", 0.78);
    }
    for (let k = 0; k < 14; k++) {
      const b = a + (k * PI) / 168;
      dot(cx + cos(b) * r, cy + sin(b) * r * 0.54, k === 0 ? "@" : "+", k === 0 ? ice : "#ff74ca");
    }
  }
  print(cx - 1, cy, "<@>", ice);
}
function firework(x, y, age, color, r) {
  if (age < 0 || age > 2.4) return;
  for (let i = 0; i < 22; i++) {
    const a = (i * PI) / 11;
    for (let k = 0; k < 5; k++) {
      const d = age - k * 0.07;
      if (d < 0) continue;
      const spread = r * (1 - Math.exp(-d * 1.9)) * (0.8 + 0.2 * sin(i * 23));
      dot(
        x + cos(a) * spread,
        y + 0.54 * sin(a) * spread + d * d * 1.25,
        k === 0 ? "*" : ".",
        k === 0 ? gold[7] : color,
        (1 - age / 2.4) * (1 - k * 0.14),
      );
    }
  }
}
function formulaCar(x, y, s, paint, stripe, rotation, boost) {
  const plot = (u, v, c, color, alpha) => {
    const left = x + (u - 46) * s,
      top = y - v * s;
    dot(left, top, c, color, alpha);
    // Fill skipped cells when the camera is closer than one character per sample.
    if (s > 1) {
      const wide = Math.round(left + s) - Math.round(left) > 1;
      const tall = Math.round(top + s) - Math.round(top) > 1;
      if (wide) dot(left + 1, top, c, color, alpha);
      if (tall) dot(left, top + 1, c, color, alpha);
      if (wide && tall) dot(left + 1, top + 1, c, color, alpha);
    }
  };
  // Start at the diffuser, trace the engine cover, cockpit and tapered nose.
  for (let u = 0; u <= 91; u++) {
    const top =
      u < 10
        ? 3
        : u < 34
          ? 4 + (u - 10) * 0.36
          : u < 39
            ? 13
            : u < 46
              ? 13 - (u - 39) * 0.96
              : u < 57
                ? 6.5
                : 7 - (u - 57) * 0.147;
    for (let v = 1; v <= top; v++) {
      if (u > 59 && v < 2.5 && u < 84) continue;
      const rim = v > top - 1;
      const panel = u > 19 && u < 52 && abs(v - 4 - (u - 30) * 0.09) < 0.88;
      plot(
        u,
        v,
        rim ? "=" : panel ? "#" : v < 2 ? "_" : "%",
        rim ? stripe : panel ? gold[7] : v < 2 ? "#b0c3d7" : paint,
      );
    }
  }
  for (let i = 0; i < 13; i++) {
    plot(i, 12, "=", stripe);
    plot(i, 11, "#", paint);
    if (i > 1 && i < 8) for (let j = 5; j <= 10; j++) plot(i, j, "/", paint);
    plot(81 + i, 1, "=", stripe);
    plot(81 + i, 2, "#", paint);
  }
  for (let i = 0; i < 15; i++) plot(41 + i, 11 - i * 0.16, "-", ice);
  for (let i = 0; i < 4; i++) {
    plot(55 + i, 9 - i, "/", ice);
    for (let j = 0; j < 6; j++) plot(44 + j, 7 + i, i === 2 ? ">" : "@", i === 2 ? "#2f4a73" : gold[5]);
  }
  for (const hub of [15, 73]) {
    for (let i = -9; i <= 9; i += 0.5)
      for (let j = -5; j <= 5; j += 0.5) {
        const r = Math.hypot(i, j * 1.8);
        if (r > 9) continue;
        const spoke = cos(Math.atan2(j * 1.8, i) * 7 + rotation) > 0.15;
        const c =
          r > 8
            ? "#9ba5bd"
            : r > 6.9
              ? stripe
              : r > 5
                ? "#22243a"
                : r < 1.6
                  ? ice
                  : spoke
                    ? "#8092a9"
                    : "#151933";
        plot(hub + i, 5 + j, r > 5 ? "@" : spoke ? "%" : "#", c);
      }
  }
  for (let i = 0; i < 32 + boost * 48; i++) {
    const u = rand() * (32 + boost * 27),
      v = rand() * (4 + boost * 3);
    plot(
      14 - u,
      v * min(1, u / 12),
      pick(".*-"),
      rainfall > 0.3 ? ice : gold[3 + floor(rand() * 5)],
      rand(),
    );
  }
}
function race(t) {
  const age = t - passTime,
    boost = max(0, 1 - age / 3.5);
  distance += tick * (37 + boost * 107);
  const track = line - (portrait ? max(1, Math.round(6 - H * 0.06)) : 0);
  const scale = min(1.18, W * (portrait ? 0.0082 : 0.0051), span / 34);
  const base = track - Math.round(scale * 18) - 5,
    height = max(8, min(span * 0.4, base * 0.62));
  sky(t);
  skyline(t, base, height);
  const radius = span * 0.32;
  wheelOfLight(W * (portrait ? 0.79 : 0.85), base - radius * 0.75, radius, t);
  const hotel = floor(W * (portrait ? 0.34 : 0.61)),
    size = max(4, floor(span * 0.17)),
    top = base - floor(height * 1.1);
  for (let b = -1; b <= 1; b++) {
    const x = hotel + b * (size + 3);
    for (let j = 0; j < base - top; j++)
      for (let i = 0; i < size; i++) {
        dot(
          x + i + floor(sin((j / span) * 6) * 2),
          top + j,
          i === 0 ? "|" : j % 3 ? "=" : "-",
          j % 3 === 0 ? ice : pick(["#9a8bf7", "#678abe", "#eebb92"]),
          0.84,
        );
      }
  }
  for (let i = -size * 2; i <= size * 3; i++) {
    const y = top - floor((i / size - 0.5) ** 2 * 0.33);
    dot(hotel + i, y, "#", ice);
    dot(hotel + i, y - 1, "=", aqua);
  }
  // Grandstand and illuminated catch fencing.
  for (let x = 0; x < W; x++) {
    const offset = floor(x + distance);
    for (let j = 0; j < 4; j++)
      dot(
        x,
        base + j,
        offset % 11 === 0 ? "|" : pick(".+%o:"),
        pick([ice, gold[4], coral, "#7470bd"]),
        rand() * 0.9,
      );
    dot(x, base + 4, "=", ice);
    dot(x, base + 5, "#", offset % 20 < 10 ? coral : ice);
    for (let y = base + 6; y < H; y++) {
      const stripe = y === track + 4 || y === track + 5;
      if (stripe) dot(x, y, "=", floor((x + distance * 1.8 + y) / 11) % 2 ? coral : ice);
      else if ((x + floor(distance * 1.7) + y * 19) % 53 < 8) dot(x, y, "-", "#9cadde", 0.25);
    }
  }
  for (let x = floor(W * 0.05); x < W; x += max(1, floor(W * 0.45))) {
    const high = base - floor(height * 1.15);
    for (let y = high; y < base + 4; y++) dot(x, y, "|", "#919ab5");
    for (let j = 0; j < 2; j++) print(x - 4, high + j, "#@#@#@#@#", ice);
    halo(x, high, 12);
  }

  const center = W * (portrait ? 0.5 : 0.675);
  const rival =
    center + W * (0.117 + 0.043 * sin(t * 0.93) - 0.65 * min(1, age / 3) * max(0, min(1, (8 - age) / 3)));
  formulaCar(rival, track + 3 - Math.round(scale * 12), scale * 0.62, aqua, ice, distance * 0.68, 0);
  formulaCar(
    center + sin(t * 1.3) * 2 + boost * W * 0.074,
    track + 3,
    scale,
    coral,
    "#ffd06a",
    distance * 0.87,
    boost,
  );
  if (age > 1) {
    firework(W * 0.73, base - height * 1.17, age - 1, "#ff89c7", span * 0.32);
    firework(W * 0.53, base - height, age - 1.6, aqua, span * 0.25);
  }
}

// A late-night yatai. The sign is drawn as four five-row kana tiles.
const ramenSign = [
  [" #### ", "      ", "######", "    # ", "  ##  "],
  ["      ", "      ", "######", "      ", "      "],
  ["   #  ", "#  #  ", " ##   ", "  ##  ", "##  # "],
  ["##    ", "  #   ", "     #", "    # ", "####  "],
];
let openTime = 0,
  served = -20,
  bowlX = 0.5,
  shopRain = true;
function shopLayout() {
  const half = min(54, floor(W * (portrait ? 0.36 : 0.205)));
  const height = max(20, min(47, floor(span * 0.94)));
  const cx = Math.round(W * (portrait ? 0.55 : 0.715));
  return { half, cx, top: line - height, counter: line - floor(height * 0.29) };
}
function paperLamp(x, y, t) {
  const sway = sin(t * 1.5 + x);
  print(x, y, "|", bark[4]);
  x += Math.round(sway);
  for (const [i, row] of [" === ", "(@@@)", "(###)", "(@@@)", " === ", "  !  "].entries()) {
    print(x - 2, y + 1 + i, row, i === 2 ? "#ffcb72" : "#ff503a");
  }
  halo(x, y + 3, 10);
}
function steam(x, y, h, t) {
  for (let k = 0; k < 3; k++) {
    const a = (t * 0.45 + k * 0.33) % 1;
    for (let j = 0; j < 5; j++) {
      const d = a - j * 0.065;
      if (d >= 0) dot(x + sin(8 * d + t + k) * 1.7, y - h * d, pickAt("~:)'", d * 7), ice, (1 - d) * 0.94);
    }
  }
}
function noodleShop(t) {
  const { half, cx, top, counter } = shopLayout();
  const age = t - served,
    cooking = age < 1.1,
    ready = age >= 1.1 && age < 9;
  const left = cx - half,
    right = cx + half;
  const awning = top + 9,
    light = "#ffbe68",
    red = "#fa5450";
  skyline(t, line, H * 0.83);
  // Power poles, sagging lines and hanging neon signs along the lane.
  for (let x = 0; x < W; x++) {
    const d = x / W - 0.48;
    for (let j = 0; j < 3; j++)
      dot(x, top - 2 - j * 2 - floor(d * d * H * 0.41), j === 2 ? "." : "-", "#8b89b8", 0.72);
  }
  for (const x of [floor(W * 0.07), left - 11, right + 10]) {
    for (let y = top - 9; y < line; y++) print(x, y, "||", "#6b6785");
    print(x - 5, top - 6, "===========", "#9992b9");
    for (let j = 0; j < 10; j++) {
      print(x - 2, top + 1 + j, j === 0 || j === 9 ? "+---+" : "|   |", "#f377bb");
      if (j % 2 === 1 && j < 9) dot(x, top + j + 1, "営業中！"[floor(j / 2)], "#ffb8cd");
    }
  }
  // Interior, slatted wood and paper windows.
  for (let u = -half; u <= half; u++) {
    for (let y = top; y < line; y++) {
      const side = abs(u) > half * 0.72;
      const pane = side && y > awning + 2 && y < counter;
      let glyph = " ",
        color = ink;
      if (side || y > counter) {
        const slat = u % 4 === 0;
        glyph = pane ? (slat ? "|" : y % 4 === 0 ? "-" : "#") : slat ? "|" : ":";
        color = pane ? (slat ? bark[3] : pick(gold.slice(3, 6))) : bark[slat ? 2 : 0];
      }
      dot(cx + u, y, glyph, color, 0.8);
    }
  }
  for (let x = left; x <= right; x++) {
    dot(x, counter, "=", gold[6]);
    dot(x, counter + 1, "#", bark[3]);
    dot(x, line, "_", light);
  }
  // Curved tile roof, illuminated fascia and split curtains.
  for (let x = left - 4; x <= right + 4; x++) {
    const curve = floor(2 * ((x - cx) / half) ** 6);
    for (let j = 0; j < 4; j++)
      dot(
        x,
        top - 3 + j - curve,
        j === 3 ? "=" : x % 4 === 0 ? "/" : "#",
        j === 3 ? light : x % 4 === 0 ? "#8ac6dc" : "#485477",
      );
    dot(x, awning - 1, "=", bark[4]);
  }
  for (let i = -18; i <= 18; i++) {
    for (let j = 1; j <= 7; j++)
      dot(
        cx + i,
        top + j,
        j === 1 || j === 7 ? "=" : abs(i) === 18 ? "|" : ".",
        j === 1 || j === 7 ? red : "#943438",
      );
  }
  ramenSign.forEach((tile, k) =>
    tile.forEach((row, j) => print(cx - 15 + 8 * k, top + 2 + j, row, gold[6])),
  );
  halo(cx, top + 4, 17);
  const depth = min(6, max(2, counter - awning - 6));
  for (let u = -half + 3; u <= half - 3; u++) {
    if ((u + half) % 10 === 0) continue;
    for (let j = 0; j < depth; j++)
      dot(
        cx + u + sin(t * 2 + u * 0.1) * j * 0.22,
        awning + j,
        j === depth - 1 ? "=" : u % 10 === 1 ? "|" : "#",
        j === depth - 1 ? "#fca77a" : u % 10 === 1 ? red : "#9c3643",
      );
  }
  // Handwritten menu slips, stacked bowls and bottles on a back shelf.
  const shelf = counter - 9;
  if (shelf - awning - depth >= 3) {
    for (let x = left + floor(half * 0.3); x < right - floor(half * 0.3); x++) dot(x, shelf, "=", bark[3]);
    for (let k = 0; k < 4; k++) {
      const x = cx - floor(half * 0.55) + k * 5;
      print(x, shelf - 3, " | ", gold[5]);
      print(x, shelf - 2, "/o\\", k % 2 ? aqua : red);
      print(x, shelf - 1, "|_|", ice);
    }
    for (let k = 0; k < 3; k++) print(cx + floor(half * 0.42), shelf - 1 - k, "\____/", ice, 0.85);
    for (let k = 0; k < 4; k++) {
      const x = cx - 3 + k * 5;
      for (let j = 0; j < 4; j++)
        dot(x, awning + depth + j + 1, ["味噌", "醤油", "塩", "豚骨"][k][j] || "-", gold[6]);
    }
  }
  for (const x of [left + 4, right - 4]) paperLamp(x, awning + depth - 2, t);

  // Chef, stockpot and the customer's bowl.
  const pot = cx - floor(half * 0.49),
    chef = cx - 3 + Math.round(cooking ? sin(age * PI) * -3 : sin(t * 0.93));
  print(chef - 3, counter - 6, ".----.", ice);
  print(chef - 3, counter - 5, "|=()=|", red);
  print(chef - 3, counter - 4, cooking ? "(u  u)" : "(^  ^)", gold[7]);
  print(chef - 4, counter - 3, " /\\_/\\ ", ice);
  print(chef - 4, counter - 2, "/  V  \\", ice);
  print(chef - 4, counter - 1, "|  :  |", ice);
  print(pot - 4, counter - 2, "[=======]", ice);
  print(pot - 3, counter - 1, "|#####|", "#90a4b3");
  steam(pot, counter - 3, cooking ? 12 : 6, t * 1.3);
  if (cooking) {
    const lift = Math.round(4 * sin((age * PI) / 1.1));
    print(pot - 1, counter - 3 - lift, "========", gold[6]);
    for (let j = 0; j < lift; j++) print(pot - 1, counter - 3 - j, "|||", gold[4]);
  }
  const target = cx + floor(half * bowlX);
  const bowl = ready ? Math.round(cx + (target - cx) * min(1, (age - 1.1) * 2)) : cx + floor(half * 0.4);
  print(bowl - 4, counter - 2, "\\~~~~~/", ready ? gold[6] : ice);
  print(bowl - 3, counter - 1, "'==='", red);
  print(bowl + 2, counter - 3, "//", gold[4]);
  steam(bowl, counter - 3, ready ? 10 : 5, t);
  halo(bowl, counter - 2, ready ? 10 : 5);
  // Counter stools and a shop cat following the order.
  const stool = max(3, min(6, line - counter - 3));
  for (const u of [-0.57, -0.19, 0.19, 0.57]) {
    const x = cx + floor(u * half);
    print(x - 4, line - stool, "[=======]", red);
    for (let j = 1; j < stool; j++) print(x - 3, line - stool + j, "|     |", bark[4]);
  }
  const cat =
    right - 4 - Math.round(ready ? (right - 4 - bowl) * min(1, (age - 1.1) / 2, (9 - age) * 0.5) : 0);
  print(cat - 2, line - 3, "/\\_/\\", gold[7]);
  print(cat - 2, line - 2, ready ? "(^.^)" : "(o.o)", gold[7]);
  print(cat - 2, line - 1, " > <~", gold[7]);
  // A passerby with an umbrella and a moving reflection.
  const ped = floor((((t - openTime) * 5 + W * 0.08) % (W + 45)) - 22);
  for (const [j, row] of ["    .---.    ", "  .#######.  ", " /#########\\ ", "'--'--'--'--'"].entries())
    print(ped - 6, line - 10 + j, row, "#bd9fff");
  for (const [j, row] of [
    "(o) |",
    "/|\\_|",
    "/|\\ |",
    " |  |",
    "/|\\  ",
    sin(t * 6) > 0 ? "/ \\" : " |",
  ].entries())
    print(ped - 1, line - 6 + j, row, "#90b9d9");
  water(t);
}

let index = 0,
  time = 7,
  wind = 0,
  last = 0,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
const scenes = [
  [tree, "Ginkgo", "Shake the ginkgo or tap the lake"],
  [pond, "Koi pond", "Feed the koi"],
  [tokyo, "Tokyo", "Send the train across Tokyo"],
  [race, "F1 Night", "Tap to overtake"],
  [noodleShop, "Ramen", "Tap the shop to order ramen"],
];
function ripple(x, y, size = 1) {
  if (waves.length >= 54) waves.shift();
  waves.push({ x, y, t: time, size });
}
function weather(t) {
  if (rainfall > 0) {
    seed = 87;
    for (let i = 0; i < W * H * 0.028 * rainfall; i++) {
      const start = rand() * W,
        speed = 31 + rand() * 19;
      const bottom = index === 1 ? H : line + rand() * (H - line);
      const phase = rand() * bottom;
      const y = (phase + t * speed) % bottom;
      const x = (start - y * 0.25 + W) % W;
      dot(x, y, pick("/|."), "#9bd4f4", 0.3 + rand() * 0.38);
      if (index !== 3 && i < 22 && y < tick * speed) ripple((start - bottom * 0.25 + W) % W, bottom, 0.5);
    }
  }
  for (const wave of waves) {
    const age = t - wave.t;
    for (let i = 0; i < (wave.size < 1 ? 1 : 3); i++) {
      const r = age * 10 - i * 5;
      if (r <= 0 || r > 32 * wave.size) continue;
      for (let j = 0; j < r * 5; j++) {
        const a = (j * 2 * PI) / (r * 5);
        const y = wave.y + r * (index === 1 ? 0.41 : 0.22) * sin(a);
        if (index === 1 || y > line)
          dot(wave.x + r * cos(a), y, "~", teal[5], (1 - r / (32 * wave.size)) * 0.92);
      }
    }
  }
  if (index >= 3) return;
  seed = 72;
  for (let i = 0; i < W * 0.45; i++) {
    const px = rand() * W,
      py = rand() * H;
    const phase = rand() * 10;
    const follow = pointer && i < 11 ? max(0, 1 - (t - pointer.t) / 3) : 0;
    const x = px + (pointer ? pointer.x - px : 0) * follow + sin(t + phase) * 5,
      y = py + (pointer ? pointer.y - py : 0) * follow + cos(t * 1.3 + phase) * 3;
    const level = 0.52 + 0.48 * sin(t * 2 + phase * 12);
    dot(x, y, level > 0.92 ? "*" : "+", index === 1 ? teal[5] : gold[5], level * (1 - rainfall * 0.8));
  }
}
function draw() {
  chars.length = 0;
  seed = 9;
  scenes[index][0](time);
  weather(time);
  render();
  glow();
}
function expire(list, test) {
  for (let i = list.length - 1; i >= 0; i--) if (test(list[i])) list.splice(i, 1);
}
function advance(dt) {
  tick = dt;
  time += dt;
  wind = max(0, wind - dt * 0.77);
  train += dt * (1 + wind * 1.6);
  const raining = index === 4 ? shopRain : rainy;
  rainfall += min(1, dt * 2) * (Number(raining) - rainfall);
  if (!raining && rainfall < 0.005) rainfall = 0;
  seed = 1 + floor(time * 83723);
  if (index === 0 && rand() < dt * (wind > 0 ? 10 : 3)) shed(1, false);
  if (index !== 1 && rand() < dt * 0.15) shooting.push({ x: rand() * W, y: rand() * line * 0.32, t: time });
  if (index === 0 && time - flight > 32 && rand() < dt * 0.22) flight = time;
  expire(lights, (l) => time - l.t > H * 0.25);
  expire(falling, (l) => l.landed && time - l.landed > 2);
  expire(waves, (w) => time - w.t > 4.3);
  expire(shooting, (s) => time - s.t > 2);
  if (pointer && time - pointer.t > 3) pointer = null;
  draw();
  tick = 0;
}
function animate(now) {
  if (!paused && !document.hidden && now - last > (dialog.open ? 160 : 56)) {
    advance(min(0.12, (now - last) / 1000));
    last = now;
  }
  requestAnimationFrame(animate);
}

function pauseLabel() {
  picture.toggleAttribute("data-paused", paused);
  byId("pauseScene").setAttribute("aria-label", paused ? "Play animation" : "Pause animation");
  byId("pauseScene")
    .querySelector("use")
    .setAttribute("href", paused ? "#play" : "#pause");
}
byId("pauseScene").onclick = () => {
  paused = !paused;
  pauseLabel();
};
function select(delta) {
  index = (index + delta + scenes.length) % scenes.length;
  picture.dataset.scene = index;
  picture.setAttribute("aria-label", scenes[index][2]);
  byId("num").textContent = "0" + (index + 1);
  byId("scene").textContent = scenes[index][1];
  wind = 0;
  rainfall = Number(index === 4 ? shopRain : rainy);
  byId("rain").setAttribute("aria-pressed", Boolean(rainfall));
  openTime = time;
  served = passTime = -20;
  picture.title = index >= 3 ? scenes[index][2] : "";
  byId("cue").textContent = index >= 3 ? scenes[index][2] : "";
  train = W * 0.057;
  food = null;
  lights.length = waves.length = falling.length = shooting.length = 0;
  if (index === 0) {
    flight = time - 4;
    shed(42, false);
  }
  draw();
}
byId("next").onclick = () => select(1);
byId("prev").onclick = () => select(-1);
function position(e) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - box.left) * W) / box.width,
    y: ((e.clientY - box.top) * H) / box.height,
    t: time,
  };
}
picture.onpointermove = (e) => {
  if (paused || e.pointerType === "touch") return;
  const next = position(e);
  if (index !== 3 && (index === 1 || next.y > line) && (!waves.length || time - waves.at(-1).t > 0.12))
    ripple(next.x, next.y, 0.46);
  pointer = next;
};
picture.onclick = (e) => {
  const { x, y } = e.detail ? position(e) : { x: tx, y: line - span * 0.55 };
  if (index === 3) {
    if (time - passTime > 3.5 || paused) passTime = paused ? time - 1.4 : time;
    byId("cue").textContent = "";
  } else if (index === 4 && y <= line) {
    const { cx, half } = shopLayout();
    served = paused ? time - 3 : time;
    bowlX = min(0.58, max(0.18, (x - cx) / half));
    byId("cue").textContent = "";
  } else if (index === 1) {
    food = { x, y, t: time };
    ripple(x, y);
  } else if (y > line) ripple(x, y);
  else if (index === 0) {
    wind = 2;
    seed = floor(time * 1547);
    if (falling.length < 155) shed(34, true);
    if (time - flight > 2) flight = time;
    if (x > tx - span * 0.9) floatLight(tx + (x > tx ? 0.49 : -0.62) * span, line - span * 0.27);

    if (x < tx - span * 0.92 && shooting.length < 8) shooting.push({ x, y, t: time });
  } else {
    wind = 2;
    if ((train * 13) % (W + (portrait ? 4 : 7) * 18 + 12) > W) train = 0;
  }
  if (paused) advance(0.36);
};
byId("rain").onclick = () => {
  if (index === 4) shopRain = !shopRain;
  else rainy = !rainy;
  const raining = index === 4 ? shopRain : rainy;
  byId("rain").setAttribute("aria-pressed", raining);
  if (paused) {
    rainfall = Number(raining);
    draw();
  }
};

document.addEventListener("keydown", (e) => {
  const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
  if (!dir) return;
  if (!dialog.open) select(dir);
  else if (!byId("photos").hidden) showPhoto(dir);
});
const observer = new ResizeObserver(resize);
observer.observe(canvas);
observer.observe(document.querySelector("article"));
resize();
select(0);
pauseLabel();
requestAnimationFrame(animate);
