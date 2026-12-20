// All coordinates are in character cells. The grid is about twice as tall per row as per column.
const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d");
const W = 144,
  H = 72,
  { sin, cos, PI, abs, sqrt, floor, max, min } = Math;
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
let unit;
function resize() {
  canvas.width = Math.round(canvas.clientWidth * min(devicePixelRatio * 1.5, 3));
  canvas.height = Math.round(canvas.clientHeight * min(devicePixelRatio * 1.5, 3));
  unit = canvas.width / W;
  ctx.font = "bold " + unit * 1.73 + "px Menlo,Consolas,monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  draw();
}
function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let k = 0; k < W * H; k++) {
    if (!chars[k]) continue;
    ctx.globalAlpha = alphas[k];
    ctx.fillStyle = colors[k];
    ctx.fillText(chars[k], ((k % W) + 0.5) * unit, ((floor(k / W) + 0.5) * canvas.height) / H);
  }
  ctx.globalAlpha = 1;
}
const stars = Array.from({ length: 246 }, () => [rand() * W, rand() * 55, rand() * 7, pick("....+.'*")]);
function sky(t) {
  for (const [x, y, p, g] of stars)
    dot(
      x,
      y,
      g,
      p > 5 ? "#ffdc87" : "#ece6c4",
      (0.36 + 0.31 * sin(t * 1.4 + p * 23)) * min(1, x / 18, (W - x) / 20),
    );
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
const drops = Array.from({ length: 70 }, () => [pick(crowns), rand(), rand() * 6, rand() * 4 + 3]);
function tree(t) {
  sky(t);
  for (const [x, y, g, c] of wood) dot(x, y, g, c);
  for (const [x, y, g, l, p] of leaves) {
    const gust = sin(t * 0.95 + y * 0.2 + x * 0.08);
    dot(
      x + gust * (0.52 + 0.38 * sin(p)) + wind * 1.6,
      y + 0.34 * sin(t + x * 0.11 + p * 0.1),
      g,
      gold[min(7, l + (sin(t * 2 + p * 9 + x * 0.13) > 0.92 ? 1 : 0))],
      0.85 + 0.15 * sin(t * 2 + p),
    );
  }
  for (const [[x, y], p, q, s] of drops) {
    const u = (p + t * (0.066 + 0.009 * q)) % 1;
    dot(
      x + sin(q + u * 8) * 4 + u * 6 + wind * u * 19,
      y + u * (55 - y),
      pickAt("v,*+'~", u * 19 + q),
      gold[floor(s)],
      min(1, (1 - u) * 6),
    );
  }
  seed = 42;
  for (let j = 0; j < 420; j++) {
    const x = 70 + (rand() - 0.5) * 88;
    const h = 1 - abs(x - 70) / 44;
    dot(x, 55 - rand() * 3 * h, pick("_.:,/%|"), pick(bark), h + 0.22);
  }
  for (let j = 0; j < 38; j++) {
    const x = pick([39, 92]) + rand() * 11;
    dot(x, 53 - rand() * 2, pick("/|\\"), gold[2]);
  }
  water(t, 55, 2.85);
}
function pickAt(s, n) {
  return s[floor(n) % s.length];
}
function water(t, line, stretch) {
  seed = 121;
  for (let y = line + 1; y < H; y++) {
    const d = y - line;
    for (let x = 0; x < W; x++) {
      const dx = sin(y * 6 + t * 2) * d * 0.36 + sin(x * 0.19 + y + t) * 2;
      const k = Math.round(x + dx) + W * max(0, Math.round(line - d * stretch + rand() * 2));
      const fade = min(1, (H - y) / 9, x / 26, (W - x) / 26);
      if (chars[k] && rand() > 0.28)
        dot(x, y, pick("~__=-:."), colors[k], fade * (0.53 + 0.35 * sin(x * 0.21 + y + t * 1.8)));
      else if (sin(x * 0.25 + t * 0.87 + y * 7 + sin(y)) > 0.74 && rand() > 0.26)
        dot(x, y, pick("_-~."), rand() < 0.24 ? gold[3] : teal[2], fade * 0.62);
    }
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
// Ease the entire school toward the food, retaining the spacing between fish.
let attraction = [0, 0],
  pondTime = 0;
function pond(t) {
  const age = wave ? t - wave.time : Infinity;
  const influence = 0.55 * max(0, 1 - age / 7);
  const step = 1 - Math.exp(-1.7 * max(0, t - pondTime));
  pondTime = t;
  for (const [i, center] of [72, 36].entries()) {
    const target = wave ? ((i === 0 ? wave.x : wave.y) - center) * influence : 0;
    attraction[i] += (target - attraction[i]) * step;
  }

  seed = 128;
  for (let i = 0; i < 620; i++) {
    let x = rand() * 140,
      y = rand() * 66 + 3;
    dot(x + sin(y + t * 0.7) * 2, y, pick("..-~"), teal[1], 0.25 + 0.2 * sin(y + t));
  }
  for (let [x, y, r] of [
    [24, 22, 12],
    [36, 12, 8],
    [13, 32, 7],
    [119, 53, 14],
    [98, 59, 8],
    [130, 40, 8],
    [31, 59, 5],
    [110, 12, 5],
  ]) {
    const a = sin(t * 0.5 + x);
    for (let i = -r; i <= r; i++)
      for (let j = -r * 0.5; j < r * 0.5; j++) {
        let dist = Math.hypot(i, j * 2);
        if (dist > r || (i > 0 && abs(j) < i * 0.18)) continue;
        dot(
          x + i + a,
          y + j,
          dist > r - 1 ? "+" : pick("x=:+%"),
          teal[dist > r - 1 ? 4 : floor(rand() * 3)],
          0.9,
        );
      }
  }
  for (let [x, y] of [
    [29, 18],
    [112, 50],
  ]) {
    for (let [i, row] of ["  \\|/  ", " <(@)> ", "  'V'  "].entries())
      print(x + sin(t * 0.5), y + i, row, i === 1 ? "#ffc2ac" : "#e78586");
  }
  for (let [x, y] of [
    [44, 38],
    [94, 14],
    [118, 34],
    [64, 54],
  ]) {
    const rad = (t * 3 + x) % 13;
    for (let k = 0; k < 45; k++)
      dot(x + cos(k * 0.14) * rad, y + sin(k * 0.14) * rad * 0.43, "~", teal[4], 0.56 * (1 - rad / 13));
  }
  for (let i = 0; i < 3; i++) {
    const a = t * 0.24 + i * 2.094;
    const rx = 35 + 5 * sin(t * 0.4 + i),
      ry = 18 + 3 * sin(t * 0.37 + i);
    const scale = 1 - Math.hypot(attraction[0], attraction[1] * 2) / 70;
    const x = 72 + rx * cos(a),
      y = 36 + ry * sin(a);
    koi(
      72 + (x - 72) * scale + attraction[0],
      36 + (y - 36) * scale + attraction[1],
      Math.atan2(2 * ry * cos(a), -rx * sin(a)),
      t * 4 + i,
      i === 2 ? 0.72 : 0.94,
      ["#fff2d7", "#f28242", "#ffcc60"][i],
      ["#fd582e", "#fff5de", "#fff7cc"][i],
    );
  }
}
function tokyo(t) {
  sky(t);
  seed = 412;
  // Moon and long wisps of clouds behind Fuji.
  for (let y = -6; y <= 6; y++)
    for (let x = -12; x <= 12; x++) {
      const d = Math.hypot(x, y * 2);
      if (d < 11.9) dot(119 + x, 14 + y, pick("@#&%"), d < 10 ? "#ffbd85" : "#ff8062");
    }
  for (const [cx, cy, r] of [
    [111, 17, 18],
    [28, 20, 17],
    [72, 12, 9],
    [124, 22, 15],
  ]) {
    const drift = sin(t * 0.15 + cx) * 4;
    for (let k = -r; k < r; k++) {
      const h = 1 + 2 * sin((PI * (k + r)) / (2 * r)) ** 3;
      for (let j = 0; j < h; j++) dot(cx + drift + k, cy - j, pick("-=+_"), "#cd8297", 0.6);
    }
  }
  for (let x = 2; x < 142; x++) {
    let h = 16 + 23 * (1 - Math.exp(-max(0, abs(x - 88) - 3) / 23));
    for (let y = Math.round(h); y < 41; y++)
      dot(x, y, pick("/:;+%"), y < h + 4 + rand() * 2 ? "#e2b6ab" : "#676486", 0.8);
  }
  for (let x = 5; x < 139;) {
    const w = floor(3 + rand() * 8),
      top = 26 + floor(rand() * 15);
    for (let j = 0; j < w; j++)
      for (let y = top; y < 50; y++) {
        const lit = rand() > 0.7;
        dot(x + j, y, lit ? "=" : j === 0 ? "|" : y === top ? "_" : ":", lit ? pick(gold) : "#554d6b");
      }
    x += w;
  }
  for (let y = 9; y < 48; y++) {
    let w = 0.006 * (y - 8) ** 2;
    for (let x = -floor(w); x <= w; x++)
      if (abs(x) > w - 1.3 || y % 5 === 0 || abs(x) === y % max(1, floor(w)))
        dot(45 + x, y, "X", y % 10 < 3 ? "#ffebcb" : "#ff6235");
  }
  print(41, 26, "[=======]", gold[5]);
  dot(45, 8, "*", "#ff6633", 0.6 + 0.4 * sin(t * 4));
  for (let x = 3; x < 141; x++) {
    dot(x, 50, "=", teal[3]);
    dot(x, 51, "-", teal[1]);
    if (x % 16 < 2) for (let j = 52; j < 57; j++) dot(x, j, "|", teal[1]);
  }
  for (let j = 0; j < 6; j++) {
    let x = ((t * 11) % 280) - 18 * j - 18;
    for (let i = 0; i < 17; i++)
      if (x + i > 3 && x + i < 141) {
        dot(x + i, 46, "_", teal[4]);
        dot(x + i, 47, i % 4 === 0 ? "|" : "#", i % 4 ? gold[5] : teal[2]);
        dot(x + i, 48, "=", "#e25e43");
        dot(x + i, 49, "-", teal[3]);
      }
  }
  water(t, 56, 2.3);
}
const scenes = [
  [tree, "Ginkgo", "Shake the golden ginkgo"],
  [pond, "Koi pond", "Feed the koi"],
  [tokyo, "Tokyo", "Speed up the evening train"],
];
let index = 0,
  time = 0,
  wind = 0,
  wave,
  last = 0,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
function draw() {
  chars.length = 0;
  seed = 9;
  scenes[index][0](time);
  if (wave) {
    let age = time - wave.time;
    for (let i = 0; i < 3; i++) {
      let r = age * 11 - i * 6;
      if (r <= 0 || r > 36) continue;
      for (let j = 0; j < 150; j++) {
        let a = j * 0.042;
        dot(wave.x + r * cos(a), wave.y + r * 0.34 * sin(a), "~", teal[5], (1 - r / 36) * 0.8);
      }
    }
  }
  render();
}
function animate(now) {
  if (!paused && !dialog.open && !document.hidden && now - last > 50) {
    let dt = min(0.1, (now - last) / 1000);
    time += dt * (index === 2 ? 1 + wind * 2 : 1);
    wind = max(0, wind - dt * 0.6);
    last = now;
    draw();
  }
  requestAnimationFrame(animate);
}
function pauseLabel() {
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
  wave = null;
  attraction = [0, 0];
  pondTime = 0;
  byId("picture").dataset.scene = index;
  wind = 0;
  time = 7;
  byId("num").textContent = "0" + (index + 1);
  byId("scene").textContent = scenes[index][1];
  byId("picture").setAttribute("aria-label", scenes[index][2]);
  byId("picture").title = scenes[index][2];
  draw();
}
byId("next").onclick = () => select(1);
byId("prev").onclick = () => select(-1);
byId("picture").onclick = (e) => {
  const box = canvas.getBoundingClientRect();
  const x = e.detail ? ((e.clientX - box.left) / box.width) * W : 72;
  const y = e.detail ? ((e.clientY - box.top) / box.height) * H : 36;
  if (index === 1 || y > 55) wave = { x, y, time };
  else wind = 2;
  if (paused) {
    time += 0.6;
    draw();
  }
};
document.addEventListener("keydown", (e) => {
  const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
  if (!dir) return;
  if (!dialog.open) select(dir);
  else if (!byId("photos").hidden) showPhoto(dir);
});
new ResizeObserver(resize).observe(canvas);
resize();
select(0);
pauseLabel();
requestAnimationFrame(animate);
