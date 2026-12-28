// Runs whichever scene is on screen: size, clock, weather, pointer and the buttons underneath.
const picture = byId("picture");
let index = 0, last = 0, cost = 12, rainy = false, press = null, scene = scenes[0];
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;

function resize() {
  const a = canvas.clientWidth, b = canvas.clientHeight;
  if (!a || !b) return;
  w = a; h = b;
  portrait = matchMedia("(max-aspect-ratio:1/1), (max-width:600px)").matches;
  const sharp = devicePixelRatio || 1;
  let cell = portrait ? (sharp > 1.5 ? 3.5 : 4.4) : sharp > 1.5 ? 4.4 : 5.2;
  cell = max(cell, sqrt((w * h) / 1.83 / (R.slow ? 11000 : 56000)));
  line = h * (portrait ? 0.81 : 0.716);
  S = portrait ? min(h * 0.36, w * 0.92) : min(h * 0.64, w * 0.44);
  const { W, H, veil } = R.resize(w, h, cell, min(sharp, w < 700 ? 3 : 2, sqrt(5.5e6 / (w * h))));
  // Quiet the artwork only under the actual text, including after fonts load.
  const rect = canvas.getBoundingClientRect();
  for (const el of document.querySelectorAll("article p, article h1, .contacts, nav, .local, #controls, #sound, #den")) {
    const text = el.closest("article"), t = el.getBoundingClientRect();
    if (!t.width) continue;
    const x0 = ((t.left - rect.left) / w) * W, x1 = ((t.right - rect.left) / w) * W, y0 = ((t.top - rect.top) / h) * H, y1 = ((t.bottom - rect.top) / h) * H;
    const pad = text ? min(17, W * 0.12) : 7, least = text ? 0.13 : 0.24;
    for (let y = max(0, floor(y0 - pad)); y < min(H, y1 + pad); y++)
      for (let x = max(0, floor(x0 - pad)); x < min(W, x1 + pad); x++) {
        const d = min(1, hypot(max(0, x0 - x, x - x1), 1.8 * max(0, y0 - y, y - y1)) / pad);
        veil[y * W + x] = min(veil[y * W + x], 255 * min(1, least + (1 - least) * d * d * (3 - 2 * d)));
      }
  }
  kept.clear(); rings.length = 0; pointer = null;
  for (const s of scenes) s.ready = false;
  prepare(); draw();
}
function prepare() {
  if (!scene.ready) { scene.resize?.(); scene.ready = true; }
}
function draw() {
  O.save(); O.setTransform(1, 0, 0, 1, 0, 0); O.clearRect(0, 0, O.canvas.width, O.canvas.height); O.restore();
  scene.paint(time);
  R.present({ time, line: scene.line ? scene.line() : line, mode: scene.mode, tint: scene.tint, rings, bloom: scene.bloom, smear: scene.smear, mirror: scene.mirror, shine: scene.shine });
}
function advance(dt) {
  tick = dt; time += dt;
  const raining = scene.wet ? scene.wet.on : rainy;
  rainfall += min(1, dt * 2) * (Number(raining) - rainfall);
  if (abs(rainfall - Number(raining)) < 0.005) rainfall = Number(raining);
  for (let i = rings.length - 1; i >= 0; i--) if (time - rings[i].t > 3.6) rings.splice(i, 1);
  if (pointer) { const k = exp(-dt * 7); pointer.vx *= k; pointer.vy *= k; pointer.speed *= k; }
  scene.step(dt); draw(); tick = 0;
}
function animate(now) {
  requestAnimationFrame(animate);
  if (paused || document.hidden) return;
  const gap = dialog.open ? 150 : R.slow ? 80 : cost > 26 ? 48 : 31;
  if (now - last < gap) return;
  const began = performance.now();
  advance(min(0.1, (now - last) / 1000)); last = now;
  cost += (performance.now() - began - cost) * 0.05;
}

function pauseLabel() {
  picture.toggleAttribute("data-paused", paused);
  byId("pauseScene").setAttribute("aria-label", paused ? "Play animation" : "Pause animation");
  byId("pauseScene").querySelector("use").setAttribute("href", paused ? "#play" : "#pause");
}
byId("pauseScene").onclick = () => { paused = !paused; pauseLabel(); };
function select(delta) {
  index = (index + delta + scenes.length) % scenes.length;
  scene = scenes[index];
  picture.dataset.scene = index;
  picture.setAttribute("aria-label", scene.hint);
  byId("num").textContent = "0" + (index + 1);
  byId("scene").textContent = scene.name;
  byId("cue").textContent = scene.hint;
  rainfall = Number(scene.wet ? scene.wet.on : rainy);
  byId("rain").setAttribute("aria-pressed", Boolean(rainfall));
  rings.length = 0; pointer = press = null;
  prepare(); scene.enter?.();
  if (paused) advance(0.05); else draw();
}
byId("next").onclick = () => select(1);
byId("prev").onclick = () => select(-1);

function track2(e) {
  const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, now = performance.now();
  const dt = max(0.008, (now - (pointer?.at ?? now - 50)) / 1000), fresh = pointer && dt < 0.4;
  const vx = fresh ? lerp(pointer.vx, (x - pointer.x) / dt, 0.4) : 0, vy = fresh ? lerp(pointer.vy, (y - pointer.y) / dt, 0.4) : 0;
  pointer = { x, y, vx, vy, speed: hypot(vx, vy), at: now, t: time };
  return pointer;
}
picture.onpointermove = (e) => {
  if (paused) return;
  const p = track2(e);
  if (press) {
    press.far = max(press.far, hypot(p.x - press.x, p.y - press.y));
    if (press.far > 14 && scene.drag && hypot(p.x - press.dx, p.y - press.dy) > 26) { press.dx = p.x; press.dy = p.y; press.dragged = true; scene.drag(p.x, p.y); }
  }
  scene.move?.(p.x, p.y, p.speed);
};
picture.onpointerdown = (e) => {
  if (e.button) return;
  const p = track2(e);
  press = { x: p.x, y: p.y, dx: p.x, dy: p.y, far: 0, at: performance.now(), t: time, touch: e.pointerType !== "mouse" };
  scene.press?.(p.x, p.y);
};
addEventListener("pointerup", () => { if (press) { press.up = performance.now(); const q = press; setTimeout(() => press === q && (press = null), 60); } });
addEventListener("pointercancel", () => { press = null; scene.release?.(); });
picture.onpointerleave = () => { if (!press) pointer = null; };
picture.onclick = (e) => {
  const q = press; press = null;
  const held = q ? clamp(((q.up ?? performance.now()) - q.at) / 1000, 0, 2) : 0;
  if (q?.dragged) { scene.release?.(); return; }
  const p = e.detail ? track2(e) : { x: w * (portrait ? 0.5 : 0.66), y: h * 0.4 };
  byId("cue").textContent = "";
  scene.tap(p.x, p.y, held);
  if (q?.touch) pointer = null;
  if (paused) for (let i = 0; i < 12; i++) { tick = 0.05; time += 0.05; scene.step(0.05); if (i === 11) draw(); }
};
picture.oncontextmenu = (e) => press && e.preventDefault();
byId("rain").onclick = () => {
  if (scene.wet) scene.wet.on = !scene.wet.on; else rainy = !rainy;
  const raining = scene.wet ? scene.wet.on : rainy;
  byId("rain").setAttribute("aria-pressed", raining);
  if (paused) { rainfall = Number(raining); draw(); }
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
resize(); select(0); pauseLabel();
requestAnimationFrame(animate);
