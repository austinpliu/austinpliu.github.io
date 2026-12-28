// Tokyo at dusk across the bay: Fuji, the tower, thousands of windows and an evening train.
(() => {
  let trains = [], traffic = [], wave = null, sparkle = -20, streaks = [], windows = null, plane = 0.2;
  const peak = () => w * (portrait ? 0.4 : 0.555), towerX = () => w * (portrait ? 0.76 : 0.79), rail = () => line - S * 0.062, tall = () => S * (portrait ? 0.98 : 0.95);
  const fuji = (x) => { const d = abs(x - peak()) / S, flat = max(0, d - 0.055); return line - S * (0.1 + 0.7 * pow(max(0, 1 - flat / 1.5), 2.6) + 0.012 * noise(x / S * 30) + (d < 0.06 ? 0.008 * sin(x * 0.21) : 0)); };
  const hills = (x) => crestOf(0.15, 0.16, 70)(x);
  const back = () => layer("tokyoback", (g) => {
    lay(range("fuji", fuji, { seed: 17, scale: 2.4, color: (l, e, x, y) => {
      const side = smooth(-0.35, 0.3, (peak() - x) / S), up = (line - y) / S, jag = noise(x / S * 26, 3) * 0.17 + noise(x / S * 64, y / S * 9) * 0.07, snow = smooth(0.46 + jag, 0.51 + jag, up), t = 0.42 + 0.58 * side * (0.5 + l * 0.8);
      const c = mixC([52, 50, 96], [246, 214, 222], snow), haze = smooth(0.4, 0.06, up); return mixC([c[0] * t, c[1] * t, c[2] * (t * 0.8 + 0.2)], [70, 38, 66], haze * 0.8); } }), g);
    lay(range("thills", hills, { seed: 5, scale: 2, color: (l, e) => [30 + l * 12, 20 + l * 10, 40 + l * 12] }), g);
  });
  function town() {
    const r = dice(412), g = layer("tokyocity", (g) => {
      const warm = [[255, 206, 130], [255, 178, 92], [255, 232, 186], [168, 206, 255]];
      for (const q of city(g, dice(90), { base: line, low: S * 0.12, high: S * 0.3, thin: 16, wide: 44, body: [46, 34, 62], lamps: warm, lit: 0.3, cell: 7 })) pane(g, q);
      box(g, 0, line - S * 0.34, w, S * 0.34, shade(g, 0, line - S * 0.34, 0, line, [[0, "rgba(190,96,112,0)"], [1, "rgba(160,80,80,.2)"]]));
    });
    const front = layer("tokyofront", (g) => { windows = city(g, r, { base: line, low: S * 0.08, high: S * (portrait ? 0.26 : 0.36), thin: 26, wide: 76, body: [24, 22, 46], lamps: warm2, lit: 0.5, cell: 11 }); for (const q of windows) pane(g, q); });
    return [g, front];
  }
  const warm2 = [[255, 204, 118], [255, 176, 84], [255, 236, 190], [255, 150, 96], [160, 214, 255], [255, 128, 170]];
  function tower(g, t) {
    const x = towerX(), b = line - 2, H = tall(), wide = (k) => H * (0.004 + 0.115 * pow(1 - k, 2.3) + 0.012 * (1 - k)), show = clamp(1 - (t - sparkle) / 9), at = (k) => b - k * H;
    glow(g, x, at(0.4), H * 0.5, [255, 110, 50], 0.2 + show * 0.12);
    const lampC = (k) => { const c = mixC([255, 104, 44], [255, 214, 150], 0.35 + 0.3 * sin(k * 9)); if (!show) return c; const q = (k * 2 - (t - sparkle) * 0.9 + 40) % 1, hue = [[255, 92, 170], [84, 220, 236], [255, 206, 92], [150, 120, 255]][floor((k * 2 - (t - sparkle) * 0.9 + 40)) % 4]; return mixC(c, hue, show * (0.6 + 0.4 * q)); };
    g.lineCap = "butt";
    for (let i = 0; i < 24; i++) {
      const k = i / 24 * 0.82, n = (i + 1) / 24 * 0.82, a = wide(k), c = wide(n), q = css(lampC(k)), dim = css(lampC(k).map((v) => v * 0.62));
      for (const s of [-1, 1]) { stroke(g, [[x + s * a, at(k)], [x + s * c, at(n)]], 4.2 * (1 - k * 0.45), q); if (k < 0.3) stroke(g, [[x + s * a * 0.42, at(k)], [x + s * c * 0.42, at(n)]], 2.4, dim); stroke(g, [[x + s * a, at(k)], [x - s * c, at(n)]], 1.7, dim); }
      if (i % 2 === 0) stroke(g, [[x - a, at(k)], [x + a, at(k)]], 2, i % 4 ? q : "#ffe9cf");
    }
    g.fillStyle = "#1a1020"; g.beginPath(); g.ellipse(x, b + 4, wide(0) * 0.62, H * 0.1, 0, PI, TAU); g.fill();
    for (const [k, u, v] of [[0.37, 0.05, 0.036], [0.63, 0.024, 0.024]]) { box(g, x - H * u, at(k) - H * v, H * u * 2, H * v, "#f6e4d2"); box(g, x - H * u * 0.94, at(k) - H * v * 0.7, H * u * 1.88, H * v * 0.4, "#ffb44c"); box(g, x - H * u * 1.1, at(k) - 1, H * u * 2.2, 3, "#c43d22"); }
    stroke(g, [[x, at(0.8)], [x, at(1)]], 3.4, css(lampC(0.9)));
    const on = 0.5 + 0.5 * sin(t * 3.2); glow(g, x, at(1), 40, [255, 60, 40], 0.7 * on); R.stamp(x, at(1), "*", 255, 130 * on + 40, 80);
    if (show) for (let i = 0; i < 46 * show; i++) { const k = roll(0.86), s = wide(k); R.stamp(x + roll(-s, s), at(k), one("*+."), 255, 250, 226); }
  }
  function trainArt(g, q) {
    const cars = q.cars, long = S * 0.2, high = S * 0.047, y = rail() - high - 2, d = q.dir;
    for (let i = 0; i < cars; i++) {
      const x = d > 0 ? q.x - (i + 1) * (long + 3) : q.x + i * (long + 3);
      if (x > w + 10 || x + long < -10) continue;
      box(g, x, y, long, high, "#6d7280"); box(g, x, y, long, high * 0.12, "#a4aab6"); box(g, x, y + high * 0.68, long, high * 0.14, css(q.c)); box(g, x, y + high * 0.86, long, high * 0.14, "#3b3f4c");
      for (let k = 0; k < 8; k++) { const u = x + long * (0.035 + k * 0.12), door = k % 2; box(g, u, y + high * 0.2, long * 0.09, high * (door ? 0.62 : 0.38), door ? "#4a4e5c" : "#ffe2a0"); if (door) box(g, u + 1.4, y + high * 0.24, long * 0.09 - 2.8, high * 0.3, "#ffd88c"); else if (hash2(i * 9 + k, q.id) > 0.4) blob(g, u + long * 0.045, y + high * 0.5, long * 0.017, high * 0.13, "#4a3020"); }
    }
    const nose = q.x, front = d > 0 ? nose - long * 0.02 : nose;
    g.save(); g.translate(nose, y + high * 0.72); g.scale(d, 1); g.globalCompositeOperation = "lighter"; g.fillStyle = shade(g, 0, 0, S * 0.5, 0, [[0, "rgba(255,240,200,.5)"], [1, "rgba(255,240,200,0)"]]); g.beginPath(); g.moveTo(0, -2); g.lineTo(S * 0.5, -high * 0.8); g.lineTo(S * 0.5, high * 1.1); g.lineTo(0, 3); g.fill(); g.restore();
    glow(g, front, y + high * 0.72, 34, [255, 240, 206], 0.8); R.stamp(front, y + high * 0.72, "@", 255, 250, 230);
    if (q.fast && Math.random() < 0.5) R.stamp(nose - d * roll(long * cars), rail(), "*", 170, 214, 255);
  }
  function send(dir = one([-1, 1]), fast = false) { trains.push({ id: roll(99) | 0, dir, cars: portrait ? 4 : 7, x: dir > 0 ? -10 : w + 10, v: S * (fast ? 0.75 : 0.34), fast, c: one([[120, 200, 70], [255, 140, 40], [80, 170, 240], [230, 70, 80]]) }); }

  scenes.push({
    name: "Tokyo", hint: "Tap the city, the tower or the tracks", mode: 0, tint: [0.03, 0.025, 0.06], bloom: 1.2, smear: 34, shine: 1.45, mirror: 0.8,
    resize() { windows = null; trains = []; const r = dice(6); traffic = Array.from({ length: floor(w / 26) }, () => ({ x: r(w), d: r() > 0.5 ? 1 : -1, v: r(26, 60) })); send(1); trains[0].x = w * 0.62; },
    step(dt) {
      for (const q of trains) q.x += q.dir * q.v * dt;
      trains = trains.filter((q) => { const long = q.cars * S * 0.21; return q.x > -long - 60 && q.x < w + long + 60; });
      if (!trains.length && Math.random() < dt * 0.5) send();
      for (const c of traffic) c.x = (c.x + c.d * c.v * dt + w) % w;
      if (windows && Math.random() < dt * 9) { const q = one(windows); q.on = !q.on; pane(kept.get("tokyofront").getContext("2d"), q); }
      if (wave && time - wave.t > 4) wave = null;
      plane = (plane + dt * 0.011) % 1.2;
      if (Math.random() < dt * 0.04) streaks.push({ x: roll(w), y: roll(line * 0.25), t: time }); streaks = streaks.filter((s) => time - s.t < 1.2);
      if (rainfall > 0.3 && Math.random() < dt * 14) ripple(roll(w), roll(line, h), roll(0.15, 0.4));
    },
    paint(t) {
      lay(skyPaint("tokyosky", [[0, "#04061a"], [0.36, "#100e30"], [0.62, "#2c1a40"], [0.84, "#5c2c46"], [1, "#8a4640"]], 0.6));
      stars(t, 0.75, line * 0.45);
      moon(w * (portrait ? 0.18 : 0.47), portrait ? line - S * 1.05 : h * 0.15, S * 0.06, [255, 226, 190], [255, 150, 120]);
      clouds("tc", t, { top: line - S * 0.86, deep: S * 0.42, seed: 23, count: 8, dark: [40, 24, 58], lit: [212, 112, 112], a: 0.34, speed: 3 });
      for (const s of streaks) { const a = time - s.t; stroke(G, [[s.x - a * 330, s.y + a * 120], [s.x - a * 330 + 66, s.y + a * 120 - 24]], 2.4, `rgba(255,236,214,${0.9 * (1 - a / 1.2)})`); }
      const px = (plane - 0.1) * w, py = line - S * 0.93 - plane * S * 0.16; R.stamp(px, py, sin(t * 5) > 0.6 ? "*" : ".", 255, 160, 140); R.stamp(px - 9, py, "-", 200, 190, 220);
      lay(back());
      const [a, b] = town(); lay(a); lay(b); tower(G, t);
      if (wave) {
        // Lights ripple outward from where you tapped.
        const age = t - wave.t, r = age * S * 0.62;
        for (const q of windows) { const d = abs(hypot(q.x - wave.x, (q.y - wave.y) * 1.3) - r); if (d < S * 0.12) pane(G, { ...q, c: mixC(q.c, [255, 255, 236], 0.55), k: 1 }, true); }
      }
      const y = rail(); box(G, 0, y - 1, w, 4, "#4c727e"); box(G, 0, y + 3, w, S * 0.018, "#2c3a4e");
      for (let x = S * 0.05; x < w; x += S * 0.17) { box(G, x, y + 3, 7, line - y, "#253143"); stroke(G, [[x + 3, y], [x + 3, y - S * 0.075]], 1.8, "#4d6178"); }
      stroke(G, [[0, y - S * 0.074], [w, y - S * 0.074]], 1.2, "rgba(150,180,200,.5)");
      for (const q of trains) trainArt(G, q);
      for (const c of traffic) { const k = line - 5; box(G, c.x, k, 5, 3, c.d > 0 ? "#ffe6b0" : "#ff4a38"); }
      box(G, 0, line - 2, w, 3, "#0b0c1a");
      // A lit river boat with paper lanterns under its eaves.
      const long = S * 0.32, x = w + long - ((t * 13) % (w + long * 2)), v = line + (h - line) * 0.42 + sin(t) * 2;
      O.save(); O.translate(x, v); poly(O, [[-long * 0.5, 0], [long * 0.52, -4], [long * 0.44, 15], [-long * 0.4, 15]], "#1a0f16"); box(O, -long * 0.36, -19, long * 0.72, 19, "#5a2c1c"); box(O, -long * 0.34, -14, long * 0.68, 11, "#ffc36a"); for (let i = 0; i < 9; i++) box(O, -long * 0.34 + i * long * 0.085, -15, 2.4, 13, "#43201a"); box(O, -long * 0.42, -24, long * 0.84, 6, "#2a1a24");
      for (let i = 0; i < 10; i++) { const u = -long * 0.39 + i * long * 0.0866; glow(O, u, -14, 22, [255, 90, 50], 0.3); blob(O, u, -14 + sin(t * 2 + i), 4, 5.4, "#ff6a3c"); } box(O, -long * 0.34, 17, long * 0.68, 26, shade(O, 0, 17, 0, 43, [[0, "rgba(255,150,70,.4)"], [1, "rgba(255,120,60,0)"]])); O.restore();
      rain(t, h);
    },
    tap(x, y) {
      if (y > line + 4) return ripple(x, y, 1.2);
      if (abs(x - towerX()) < S * 0.12 && y < rail() - S * 0.12) { sparkle = time; return; }
      if (y > rail() - S * 0.09) { if (trains.length < 4) send(x < w / 2 ? 1 : -1, true); for (const q of trains) if (!q.fast) q.v *= 1.4; return; }
      if (y > line - S * 0.42) { wave = { x, y, t: time }; for (const q of windows) if (hypot(q.x - x, q.y - y) < S * 0.2 && Math.random() < 0.7) { q.on = true; pane(kept.get("tokyofront").getContext("2d"), q); } return; }
      streaks.push({ x, y, t: time });
    },
    move(x, y, speed) { if (y > line && speed > 50 && (!rings.length || time - rings.at(-1).t > 0.13)) ripple(x, y, 0.45); },
  });
})();
