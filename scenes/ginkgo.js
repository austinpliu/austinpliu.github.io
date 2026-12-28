// An old ginkgo in full autumn gold beside a lake.
(() => {
  let limbs = [], tufts = [], leaves = [], carpet = [], hung = [], lamps = [], flock = null, streaks = [], gust = 0, cat = { x: 0, to: 0, mood: 0, look: 0 };
  const X = () => w * (portrait ? 0.62 : 0.755), base = () => line + 4;
  const near = (x) => crestOf(0.13, 0.34, 21, (z) => 0.1 * smooth(0.5, 1.6, abs(z - X() / S)))(x), mid = (x) => crestOf(0.3, 0.42, 8)(x), far = (x) => crestOf(0.44, 0.6, 33)(x);

  function start() {
    const r = dice(1311), tips = [];
    limbs = []; tufts = []; leaves = []; carpet = []; lamps = []; streaks = []; flock = null;
    const grow = (x, y, a, long, thick, depth) => {
      let px = x, py = y, t = thick;
      const n = 5;
      for (let i = 0; i < n; i++) {
        a += r(-0.17, 0.17) + (depth ? -cos(a) * 0.035 * sign(sin(a) + 0.4) : 0);
        const nx = px + cos(a) * long / n, ny = py + sin(a) * long / n, nt = t * (depth ? 0.86 : 0.9);
        limbs.push([px, py, nx, ny, t, nt, depth]); px = nx; py = ny; t = nt;
        if (depth > 0 && depth < 4 && i > 1 && r() < 0.55) grow(px, py, a + (r() > 0.5 ? 1 : -1) * r(0.45, 0.95), long * r(0.42, 0.62), t * 0.55, depth + 1);
      }
      if (depth >= 2) tips.push([px, py, depth]);
      if (depth < 3) { const k = depth ? 2 : 0; for (let i = 0; i < k; i++) grow(px, py, a + (i ? 1 : -1) * r(0.25, 0.62), long * r(0.62, 0.8), t * 0.72, depth + 1); }
      return [px, py];
    };
    const x = X(), y = base(), s = S;
    const [tx, ty] = grow(x, y, -PI / 2 - 0.05, s * 0.32, s * 0.125, 0);
    for (const [a, k, t] of [[-2.72, 0.36, 0.05], [-2.2, 0.34, 0.052], [-1.66, 0.36, 0.056], [-1.1, 0.34, 0.05], [-0.5, 0.35, 0.048]]) grow(tx + r(-6, 6), ty + r(0, 22), a, s * k, s * t, 1);
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const u = k * r(0.09, 0.24) * s; limbs.push([x + k * s * 0.02, y - s * 0.05, x + u, y + r(-2, 7), s * 0.034, 2, 0]); }
    // The crown is a dozen rounded masses, each lit from above and dark underneath.
    const lobes = [[0.02, -0.72, 0.21, 0], [-0.3, -0.62, 0.19, 0], [0.32, -0.64, 0.19, 0], [-0.15, -0.86, 0.17, 0], [0.17, -0.88, 0.17, 0], [-0.44, -0.47, 0.13, 1], [0.47, -0.48, 0.14, 1], [-0.2, -0.56, 0.15, 1], [0.2, -0.57, 0.15, 1], [-0.33, -0.76, 0.14, 1], [0.35, -0.79, 0.14, 1], [0, -0.96, 0.14, 1], [-0.05, -0.75, 0.15, 1], [0.12, -0.7, 0.13, 1]];
    for (const [i, [u, v, size, front]] of lobes.entries()) {
      const n = front ? 11 : 9;
      for (let j = 0; j < n; j++) {
        const a = r(TAU), d = sqrt((j + 0.5) / n), up = clamp(0.52 - sin(a) * d * 0.62 - cos(a) * d * 0.2 + r(-0.14, 0.14) - (front ? 0 : 0.22));
        tufts.push({ x: x + (u + cos(a) * d * size * 1.02) * s, y: y + (v + sin(a) * d * size * 0.72) * s, z: i + 0.9 - d * 0.5 + up * 0.4, front, r: s * r(0.05, 0.076), k: floor(r(6)), tone: up > 0.66 ? 3 : up > 0.44 ? 2 : up > 0.22 ? 1 : 0, a: r(TAU), p: r(TAU), dx: 0, dy: 0, vx: 0, vy: 0 });
      }
    }
    tufts.sort((a, b) => a.front - b.front || a.z - b.z);
    for (let i = 0; i < 420; i++) { const u = (r() + r() + r() - 1.5) * s * 0.85; carpet.push([x + u, line - r(0, 9) * (1 - abs(u) / s / 1.3), r(3, 7), r(), r(TAU)]); }
    hung = [[-0.4, 0.42, 0.1, 0.043], [0.35, 0.47, 0.14, 0.05], [0.56, 0.4, 0.07, 0.036]].map(([u, v, long, q]) => ({ x: x + u * s, y: y - v * s, long: long * s, r: q * s, swing: new Swing(long * s) }));
    cat.x = cat.to = x - s * 0.27;
  }
  // Fan-shaped leaves, painted once in three lights.
  const tuft = (k, tone) =>
    sprite("tuft" + k + tone, 120, 120, (g) => {
      const r = dice(k * 97 + 13), sets = [[[38, 20, 14], [58, 31, 15], [82, 45, 17]], [[84, 46, 16], [116, 68, 19], [150, 92, 24]], [[146, 88, 20], [188, 122, 28], [222, 154, 40]], [[206, 140, 34], [240, 182, 58], [255, 220, 112]]][tone];
      for (let i = 0; i < 46; i++) {
        const a = r(TAU), d = sqrt(r()) * 47, x = 60 + cos(a) * d * 1.08, y = 60 + sin(a) * d * 0.86, up = clamp(0.5 - (y - 60) / 90 + r(-0.3, 0.3)), c = sets[floor(clamp(up * 3, 0, 2.99))], z = r(6, 11), t = r(TAU);
        g.fillStyle = css(c, r(0.8, 1)); g.beginPath(); g.moveTo(x, y); g.arc(x, y, z, t, t + 1.55); g.closePath(); g.fill();
      }
    });
  const bark = () => layer("bark", (g) => {
    g.lineCap = "round";
    const r = dice(5);
    for (const [a, b, c, d, t, u] of limbs) stroke(g, [[a, b], [c, d]], (t + u) / 2 + 2, "#1c110d");
    for (const [a, b, c, d, t, u, q] of limbs) {
      const m = (t + u) / 2, n = atan2(d - b, c - a) + PI / 2, ox = cos(n), oy = sin(n), side = ox < 0 ? 1 : -1;
      stroke(g, [[a, b], [c, d]], m * 0.86, q ? "#4a2c1b" : "#4e2f1d");
      stroke(g, [[a + ox * m * 0.22 * side, b + oy * m * 0.22 * side], [c + ox * m * 0.22 * side, d + oy * m * 0.22 * side]], m * 0.36, "#94633a");
      if (m > 12) for (let i = 0; i < 9; i++) { const k = r(-0.42, 0.42) * m, e = r(), f = min(1, e + r(0.12, 0.4)); stroke(g, [[lerp(a, c, e) + ox * k, lerp(b, d, e) + oy * k], [lerp(a, c, f) + ox * (k + r(-3, 3)), lerp(b, d, f) + oy * k]], r(1.4, 3), k * side > 0 ? "rgba(226,160,96,.6)" : "rgba(14,7,5,.75)"); }
    }
  });
  const land = () => layer("ginkgoland", (g) => {
    lay(range("gf", far, { seed: 4, scale: 1.6, color: (l, e) => { const k = exp(-e * 3); return [20 + l * 36 * k, 38 + l * 50 * k, 62 + l * 56 * k]; } }), g);
    const mist = (y, a) => box(g, 0, y - S * 0.2, w, S * 0.24, shade(g, 0, y - S * 0.2, 0, y + S * 0.04, [[0, "rgba(96,140,164,0)"], [0.8, `rgba(96,140,164,${a})`], [1, "rgba(96,140,164,0)"]]));
    mist(line - S * 0.1, 0.3);
    lay(range("gm", mid, { seed: 9, scale: 2, color: (l, e) => { const k = 0.4 + 0.6 * exp(-e * 4); return [(14 + l * 38) * k, (34 + l * 56) * k, (50 + l * 58) * k]; } }), g);
    mist(line - S * 0.02, 0.26);
    const r = dice(8);
    firs(g, near, r, { step: 8, size: S * 0.085, color: "#0c2028" }); firs(g, (x) => near(x) + 5, r, { step: 13, size: S * 0.06, color: "#16343a" });
    lay(range("gn", near, { seed: 6, scale: 3, color: (l, e) => { const k = 0.5 + 0.5 * exp(-e * 8); return [(8 + l * 26) * k, (24 + l * 44) * k, (28 + l * 38) * k]; } }), g);
    // A small temple across the water.
    const x = w * (portrait ? 0.12 : 0.415), y = line - 3, s = S * 0.2;
    for (let i = 0; i < 3; i++) {
      const u = 1 - i * 0.2, t = y - i * s * 0.27;
      box(g, x - s * 0.24 * u, t - s * 0.2, s * 0.48 * u, s * 0.2, "#2a1712"); for (let k = -1; k <= 1; k++) box(g, x + k * s * 0.14 * u - 3, t - s * 0.16, 6, s * 0.12, "#ffb650");
      poly(g, [[x - s * 0.44 * u, t - s * 0.15], [x - s * 0.2 * u, t - s * 0.29], [x + s * 0.2 * u, t - s * 0.29], [x + s * 0.44 * u, t - s * 0.15]], "#34434c"); stroke(g, [[x - s * 0.44 * u, t - s * 0.15], [x + s * 0.44 * u, t - s * 0.15]], 2, "#8a6c48");
    }
    stroke(g, [[x, y - s * 0.8], [x, y - s]], 2.4, "#d8b06a"); glow(g, x, y - s * 0.3, s, [255, 160, 70], 0.25);
    for (let i = 0; i < w / 26; i++) box(g, r(w), line - r(2, 7), r(3, 5), 3, css([255, r(150, 210), r(70, 120)], r(0.4, 0.95)));
    // The bank beneath the tree.
    const c = X();
    g.fillStyle = shade(g, 0, line - 18, 0, line + 4, [[0, "#6d4a22"], [1, "#23170f"]]); g.beginPath(); g.moveTo(c - S * 1.05, line + 3);
    g.bezierCurveTo(c - S * 0.6, line - 9, c - S * 0.3, line - 15, c, line - 15); g.bezierCurveTo(c + S * 0.4, line - 15, c + S * 0.7, line - 8, c + S * 1.1, line + 3); g.fill();
  });

  function shed(n, wild = false) {
    for (let i = 0; i < n && leaves.length < 190; i++) { const t = one(tufts); leaves.push({ x: t.x + roll(-20, 20), y: t.y + roll(-10, 20), vx: roll(-20, 10) * (wild ? 3 : 1), vy: wild ? roll(-60, 20) : roll(8, 24), a: roll(TAU), s: roll(-3, 3), r: roll(4, 7.5), p: roll(TAU), c: Math.random(), rest: 0, end: Math.random() < 0.35 && abs(t.x - X()) < S * 0.8 ? line - roll(1, 9) : line + pow(Math.random(), 1.4) * (h - line) * 0.8 + 4 }); }
  }
  function startle() { if (flock && time - flock.t < 9) return; flock = { t: time, x: X() - S * 0.5, y: line - S * 0.55, b: Array.from({ length: 11 }, (_, i) => ({ u: abs(i - 5) * 17 + roll(-5, 5), v: (i - 5) * 9 + roll(-5, 5), p: roll(TAU), k: roll(0.85, 1.2) })) }; }

  function boat(g, t) {
    const long = clamp(w * 0.09, 74, 130), x = ((t * 11 + w * 0.3) % (w + long * 3)) - long * 1.5, y = line + (h - line) * 0.36 + sin(t * 1.3) * 2.4;
    g.save(); g.translate(x, y); g.rotate(sin(t * 1.1) * 0.022);
    for (let i = 0; i < 7; i++) box(g, -long * 0.6 - i * 15, 11 + sin(t * 2 + i) * 2, 13, 2, `rgba(170,214,226,${0.4 - i * 0.05})`);
    box(g, long * 0.28, 12, 26, 46, shade(g, 0, 12, 0, 58, [[0, "rgba(255,176,84,.5)"], [1, "rgba(255,150,60,0)"]]));
    g.fillStyle = shade(g, 0, -6, 0, 13, [[0, "#9a6638"], [1, "#24120c"]]); g.beginPath(); g.moveTo(-long * 0.55, -9); g.quadraticCurveTo(-long * 0.32, 13, 0, 13); g.quadraticCurveTo(long * 0.34, 13, long * 0.58, -13); g.quadraticCurveTo(long * 0.26, 0, 0, 0); g.quadraticCurveTo(-long * 0.32, 0, -long * 0.55, -9); g.fill();
    g.fillStyle = "#6b4427"; g.beginPath(); g.moveTo(-long * 0.24, 1); g.quadraticCurveTo(-long * 0.05, -long * 0.3, long * 0.15, 1); g.fill(); stroke(g, [[-long * 0.18, -8], [long * 0.09, -8]], 2, "#b98a50");
    const row = sin(t * 1.5) * 0.25; blob(g, -long * 0.33, -13, 6, 10, "#1b2430"); blob(g, -long * 0.33, -26, 5, 5, "#e0b48c"); poly(g, [[-long * 0.33 - 13, -27], [-long * 0.33, -36], [-long * 0.33 + 13, -27]], "#d5b06d"); stroke(g, [[-long * 0.33, -16], [-long * 0.56 - row * 14, 17]], 2.4, "#c79a60");
    stroke(g, [[long * 0.4, -3], [long * 0.4, -30]], 2.2, "#4a2c1a"); glow(g, long * 0.4, -24, 60, [255, 160, 70], 0.5); blob(g, long * 0.4, -23, 6.5, 8, "#ffcf7e");
    g.restore();
  }
  function sitting(g, x, y, s, t, happy) {
    const look = clamp(cat.look, -1, 1), tail = sin(t * 1.7) * 0.5 + 0.2;
    g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = "round";
    g.strokeStyle = "#e8b06a"; g.lineWidth = 4.4; g.beginPath(); g.moveTo(9, -4); g.quadraticCurveTo(24, -4, 23 + tail * 6, -17 - tail * 5); g.stroke();
    g.fillStyle = "#f1bd78"; g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(-12, -20, 0, -25); g.quadraticCurveTo(13, -20, 12, 0); g.fill(); blob(g, -3, -8, 5.5, 8, "#fff1d8");
    for (const k of [-1, 0, 1]) stroke(g, [[6 + k * 1.5, -17 - k * 4], [11 + k * 0.4, -14 - k * 4]], 2, "#b87438");
    g.translate(look * 2.4, -29); blob(g, 0, 0, 10.5, 9, "#f4c584"); poly(g, [[-10, -3], [-9, -15], [-2, -8]], "#e8ab64"); poly(g, [[10, -3], [9, -15], [2, -8]], "#e8ab64"); blob(g, look, 4, 5, 3.6, "#fff4e0");
    const shut = happy || t % 5.3 < 0.16; for (const k of [-1, 1]) shut ? stroke(g, [[k * 4 + look * 2 - 2, -1], [k * 4 + look * 2, 0.6], [k * 4 + look * 2 + 2, -1]], 1.7, "#2a170d") : blob(g, k * 4 + look * 2, -1, 1.7, 2.5, "#1d120c");
    blob(g, look * 2, 2.6, 1.3, 1, "#c4605a"); g.restore();
  }

  scenes.push({
    name: "Ginkgo", hint: "Shake the ginkgo, push a lantern or tap the lake", mode: 0, tint: [0.012, 0.045, 0.06], bloom: 0.9, smear: 14, shine: 1.5,
    resize: start,
    enter() { shed(46); for (const l of leaves) { const k = Math.random(); l.y = lerp(l.y, l.end, k); } startle(); },
    step(dt) {
      gust = max(0, gust - dt * 0.8);
      const breeze = 0.35 + 0.65 * noise(time * 0.23), p = pointer && time - pointer.t < 0.3 ? pointer : null;
      for (const t of tufts) {
        let ax = -t.dx * 26 - t.vx * 3.1 - gust * 46 * (0.6 + 0.4 * sin(time * 9 + t.p)), ay = -t.dy * 26 - t.vy * 3.1;
        if (p) { const d = hypot(p.x - t.x, p.y - t.y); if (d < 90) { const k = (1 - d / 90) * 2.4; ax += clamp(p.vx, -900, 900) * k; ay += clamp(p.vy, -900, 900) * k; if (p.speed > 500 && Math.random() < dt * 1.1) shed(1); } }
        t.vx += ax * dt; t.vy += ay * dt; t.dx += t.vx * dt; t.dy += t.vy * dt;
      }
      if (Math.random() < dt * (2.6 + gust * 16)) shed(1, gust > 0.8);
      for (const l of leaves) {
        if (l.rest) continue;
        // Broad leaves slip sideways as they fall, one way and then the other.
        const slide = sin(time * 2.1 + l.p); l.vx += (slide * 44 - 22 * breeze - gust * 130 - l.vx) * dt * 1.6; l.vy += (30 + 26 * slide * slide - l.vy) * dt * 1.8;
        if (p) { const d = hypot(p.x - l.x, p.y - l.y); if (d < 80) { l.vx += p.vx * dt * 3 * (1 - d / 80); l.vy += p.vy * dt * 3 * (1 - d / 80); } }
        l.x += l.vx * dt; l.y += l.vy * dt; l.a += (l.s + slide * 2) * dt;
        if (l.y > l.end) { l.rest = time; if (l.end > line) ripple(l.x, l.end, 0.28); }
      }
      leaves = leaves.filter((l) => (!l.rest || time - l.rest < 5) && l.x > -40);
      for (const q of hung) q.swing.step(dt, -gust * 5 + (noise(time * 0.4, q.x) - 0.5) * 1.4, q.x, q.y);
      lamps = lamps.filter((l) => l.y > -40);
      for (const l of lamps) { l.y -= dt * l.v; l.x += (sin(time * 0.6 + l.p) * 7 - 5 - gust * 22) * dt; }
      if (flock && time - flock.t > 24) flock = null;
      if (!flock && Math.random() < dt * 0.02) startle();
      if (Math.random() < dt * 0.05) streaks.push({ x: roll(w), y: roll(line * 0.3), t: time }); streaks = streaks.filter((s) => time - s.t < 1.3);
      if (Math.random() < dt * 0.1) cat.to = X() + one([roll(-0.5, -0.2), roll(0.2, 0.42)]) * S;
      const d = cat.to - cat.x; cat.walk = abs(d) > 3; if (cat.walk) cat.x += sign(d) * min(abs(d), dt * 24);
      cat.look += (clamp(((pointer ? pointer.x : boatX()) - cat.x) / 200, -1, 1) - cat.look) * dt * 3;
      if (rainfall > 0.3 && Math.random() < dt * 14) ripple(roll(w), roll(line, h), roll(0.15, 0.4));
    },
    paint(t) {
      lay(skyPaint("ginkgosky", [[0, "#030816"], [0.45, "#081730"], [0.8, "#14304a"], [1, "#2c5266"]]));
      stars(t, 1, line * 0.62);
      const mx = w * (portrait ? 0.2 : 0.472), my = portrait ? line - S * 1.02 : h * 0.17; moon(mx, my, S * (portrait ? 0.1 : 0.085));
      clouds("gc", t, { top: my - S * 0.06, deep: S * 0.34, seed: 14, count: 7, dark: [34, 54, 86], lit: [168, 178, 196], a: 0.42, speed: 5 });
      for (const s of streaks) { const a = time - s.t; stroke(G, [[s.x - a * 330, s.y + a * 130], [s.x - a * 330 + 70, s.y + a * 130 - 28]], 2.4, `rgba(255,246,214,${0.9 * (1 - a / 1.3)})`); R.stamp(s.x - a * 330, s.y + a * 130, "*", 255, 246, 214); }
      lay(land());
      glow(G, X(), line - S * 0.45, S * 0.95, [255, 150, 50], 0.12);
      const calm = 1 - rainfall * 0.25;
      let wood = false;
      for (const q of tufts) {
        if (q.front && !wood) { lay(bark()); wood = true; }
        const tone = q.tone, sway = sin(t * 0.9 + q.x * 0.012 + q.p * 0.25) * 2.6, r = q.r;
        G.save(); G.globalAlpha = calm; G.translate(q.x + q.dx + sway, q.y + q.dy + sin(t * 1.3 + q.p) * 1.3); G.rotate(q.a + q.dx * 0.006 + sway * 0.012); G.drawImage(tuft(q.k, tone), -r * 1.3, -r * 1.3, r * 2.6, r * 2.6); G.restore();
        if (tone === 3 && sin(t * 2.2 + q.p * 9) > 0.86) R.stamp(q.x + q.dx + sin(q.p) * r * 0.6, q.y + q.dy - r * 0.4, "*", 255, 244, 176);
      }
      for (const [x, y, r, c, a] of carpet) { G.fillStyle = css(mixC([170, 100, 28], [255, 208, 92], c)); G.beginPath(); G.moveTo(x, y); G.arc(x, y, r, a, a + 1.5); G.fill(); }
      for (const q of hung) paperLantern(G, q.x, q.y, q.long, q.r, q.swing.a);
      sitting(G, cat.x, line - 12 - (cat.walk ? abs(sin(t * 7)) * 1.6 : 0), S / 370, t, gust > 0.3);
      if (flock) { const a = t - flock.t; for (const b of flock.b) { const e = 1 - exp(-a * 0.35), x = flock.x - a * 62 * b.k - b.u * min(1, a / 2), y = flock.y - e * S * 0.55 + b.v * min(1, a / 2) + sin(t * 1.1 + b.p) * 4, f = sin(t * 9 * b.k + b.p) * 6; stroke(G, [[x - 11, y - f], [x - 3, y + 1], [x, y + 2.5], [x + 3, y + 1], [x + 11, y - f]], 2.4, `rgba(14,20,32,${min(1, a * 2)})`); stroke(G, [[x - 11, y - f - 2], [x - 3, y - 1], [x + 3, y - 1], [x + 11, y - f - 2]], 1.6, `rgba(236,214,176,${min(0.9, a)})`); } }
      for (const l of lamps) { const s = l.s; glow(G, l.x, l.y, 60 * s, [255, 140, 50], 0.4); G.fillStyle = shade(G, 0, l.y - 16 * s, 0, l.y + 14 * s, [[0, "#d1552a"], [0.7, "#ffb052"], [1, "#fff0b4"]]); G.beginPath(); G.moveTo(l.x - 8 * s, l.y + 13 * s); G.quadraticCurveTo(l.x - 14 * s, l.y - 10 * s, l.x - 7 * s, l.y - 16 * s); G.lineTo(l.x + 7 * s, l.y - 16 * s); G.quadraticCurveTo(l.x + 14 * s, l.y - 10 * s, l.x + 8 * s, l.y + 13 * s); G.fill(); }
      for (const l of leaves) {
        const g = l.end > line && l.y > line - 4 ? O : G, a = l.rest ? 1 - (t - l.rest) / 5 : 1, flat = abs(cos(l.a * 1.3)) * 0.7 + 0.3;
        g.save(); g.globalAlpha = a; g.translate(l.x, l.y); g.rotate(l.rest ? l.p : l.a); g.scale(1, l.rest ? 0.4 : flat); g.fillStyle = css(mixC([224, 146, 40], [255, 224, 112], l.c)); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, l.r * 1.25, -0.8, 0.8); g.fill(); g.restore();
      }
      boat(O, t);
      // Reeds on the near bank lean with the wind.
      for (const side of [0, 1]) for (let i = 0; i < w * 0.024; i++) { const u = hash2(i, side + 3), x = side ? w - u * w * 0.12 : u * w * 0.12, tall = (0.05 + 0.13 * (1 - u) * hash2(i, 9)) * h, lean = (side ? -1 : 1) * 12 + sin(t * 1.1 + i) * 6 - gust * 26; stroke(O, [[x, h + 4], [x + lean * 0.3, h - tall * 0.6], [x + lean, h - tall]], 3, i % 3 ? "#0d2a2c" : "#2f5a52"); if (i % 5 === 0) blob(O, x + lean, h - tall, 3, 9, "#8a5a30", lean * 0.02); }
      rain(t, h);
    },
    tap(x, y) {
      if (y > line + 6) return ripple(x, y, 1.2);
      const q = hung.find((l) => hypot(l.x - x, l.y + l.long - y) < 60);
      if (q) { q.swing.v += (x < q.x ? 1 : -1) * 4; if (lamps.length < 10) lamps.push({ x: q.x, y: q.y + q.long, v: roll(16, 26), p: roll(TAU), s: roll(0.8, 1.2) }); return; }
      if (hypot(x - cat.x, y - line + 25) < 46) { cat.to = clamp(cat.x + (x < cat.x ? 1 : -1) * 90, X() - S * 0.6, X() + S * 0.5); return; }
      if (abs(x - X()) < S * 0.85 && y > line - S * 1.15) { gust = 1.7; shed(38, true); for (const t of tufts) { const d = hypot(t.x - x, t.y - y) + 30; t.vx += ((t.x - x) / d) * 5200 / d; t.vy += ((t.y - y) / d) * 5200 / d; } startle(); }
      else streaks.push({ x, y, t: time });
    },
    move(x, y, speed) { if (y > line && speed > 50 && (!rings.length || time - rings.at(-1).t > 0.13)) ripple(x, y, 0.45); },
  });
  const boatX = () => ((time * 11 + w * 0.3) % (w + 300)) - 150;
})();
