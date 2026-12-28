// A night race past the harbour. The camera runs beside the red car; everything behind slides by at its own depth.
(() => {
  const RED = [232, 52, 44], AQUA = [36, 206, 190], AMBER = [255, 170, 50];
  let dist = 0, speed = 1, pass = -20, me = { x: 0, v: 0, y: 0, lean: 0 }, foe = { gap: 0.32 }, sparks = [], smoke = [], show = null, windows = null, laps = 0;
  const cx = () => w * (portrait ? 0.5 : 0.66), size = () => (portrait ? w * 0.72 : min(w * 0.47, S * 1.2)), road = () => line + (h - line) * (portrait ? 0.17 : 0.4), wall = () => line - S * 0.07;

  const back = () => layer("raceback", (g) => {
    const b = wall() - S * 0.02, r = dice(747), neon = [[255, 120, 180], [90, 226, 236], [150, 150, 255], [255, 176, 110], [255, 226, 170]];
    box(g, 0, b - S * 0.6, w, S * 0.62, shade(g, 0, b - S * 0.6, 0, b, [[0, "rgba(120,60,140,0)"], [1, "rgba(120,66,150,.3)"]]));
    for (const q of city(g, dice(31), { base: b, low: S * 0.1, high: S * 0.4, thin: 16, wide: 44, body: [24, 20, 50], lamps: neon, lit: 0.34, cell: 7 })) pane(g, q);
    windows = city(g, r, { base: b, low: S * 0.05, high: S * 0.27, thin: 24, wide: 66, body: [15, 14, 34], lamps: neon, lit: 0.46, cell: 9.5 }); for (const q of windows) pane(g, q);
    // Three leaning towers joined by a long roof garden.
    const x = w * (portrait ? 0.24 : 0.47), t = b - S * 0.47, a = S * 0.075;
    for (let i = 0; i < 3; i++) {
      const u = x + i * a * 1.75;
      for (let y = t; y < b; y += 3) { const k = (y - t) / (b - t), spread = 1 + pow(k, 2.4) * 0.5; box(g, u - (a * spread) / 2, y, a * spread, 3.2, shade(g, u - a * 0.7, 0, u + a * 0.7, 0, [[0, "#4f5c96"], [0.5, "#262b56"], [1, "#12142e"]])); }
      for (let y = t + 8; y < b - 8; y += 9.5) for (let k = -2; k <= 2; k++) if (r() > 0.3) box(g, u + k * a * 0.19 - 3.4, y, 6.8, 4.6, css([[255, 226, 170], [160, 200, 255], [255, 190, 120]][floor(r(3))], r(0.45, 1)));
    }
    g.fillStyle = "#8fa4d2"; g.beginPath(); g.moveTo(x - a * 1.25, t); g.quadraticCurveTo(x + a * 1.8, t - S * 0.045, x + a * 5.1, t - S * 0.026); g.quadraticCurveTo(x + a * 3.6, t + S * 0.012, x + a * 3.9, t + 4); g.lineTo(x - a * 0.8, t + 4); g.fill();
    stroke(g, [[x - a, t - 3], [x + a * 1.8, t - S * 0.03], [x + a * 5, t - S * 0.03]], 2.6, "#7ff0f2");
  });
  function bigWheel(g, t) {
    const r = S * 0.2, x = w * (portrait ? 0.8 : 0.9), y = wall() - r * 1.16;
    for (const s of [-1, 1]) stroke(g, [[x, y], [x + s * r * 0.5, wall()]], 5, "#4c5488");
    glow(g, x, y, r * 1.8, [255, 90, 190], 0.14);
    g.strokeStyle = "rgba(150,160,255,.5)"; g.lineWidth = 1.5; g.beginPath();
    for (let i = 0; i < 28; i++) { const a = t * 0.08 + (i / 28) * TAU; g.moveTo(x, y); g.lineTo(x + cos(a) * r, y + sin(a) * r); } g.stroke();
    for (const [k, l] of [[1, 5], [0.93, 2.4]]) for (let i = 0; i < 56; i++) { const a = (i / 56) * TAU, c = mixC([255, 90, 190], [90, 210, 255], 0.5 + 0.5 * sin(a * 2 - t * 1.6)); g.strokeStyle = css(c); g.lineWidth = l; g.beginPath(); g.arc(x, y, r * k, a, a + TAU / 55); g.stroke(); }
    for (let i = 0; i < 28; i++) { const a = t * 0.08 + (i / 28) * TAU; blob(g, x + cos(a) * r * 1.07, y + sin(a) * r * 1.07 + 2, 5, 4.2, "#ffe9c4"); }
    blob(g, x, y, 9, 9, "#dfe6ff");
  }

  // The car is drawn on a 100-unit grid, nose to the right, wheels on the ground at zero.
  function car(g, { x, y, long, paint, trim, spin, boost, wet, tilt = 0 }) {
    const k = long / 100, dark = css(paint.map((v) => v * 0.42)), mid = css(paint), hot = css(mixC(paint, [255, 255, 255], 0.55)), T = css(trim);
    g.save(); g.translate(x, y); g.scale(k, -k); g.rotate(tilt); g.translate(-50, 0); g.lineJoin = "round"; g.lineCap = "round";
    const P = (pts, fill) => poly(g, pts, fill), carbon = "#14161f";
    blob(g, 50, 0.2, 52, 1.6, "rgba(0,0,6,.75)");
    P([[7, 2], [70, 1.7], [86, 3], [86, 3.9], [20, 4.2], [7, 5]], "#0c0d15"); stroke(g, [[10, 2], [72, 1.9]], 0.7, "#5a6278");
    // Rear wing with its endplate and beam.
    P([[1, 9], [10.5, 8.6], [11.5, 20], [1.2, 21]], carbon); P([[1, 18.2], [11.4, 17.4], [11.5, 20], [1.2, 21]], mid); stroke(g, [[1.2, 21], [11.5, 20]], 0.9, T); P([[6, 5], [9, 5], [8, 10], [5, 10]], "#262a38");
    // Bodywork: engine cover sweeping down from the airbox, sidepod, cockpit, long nose.
    const shell = [[9, 5.4], [12, 8.6], [24, 11.6], [35, 15.8], [41, 19.8], [45.4, 20.2], [47.6, 16], [50, 13.2], [59, 12.6], [66, 11.4], [78, 8.6], [90, 5.6], [98, 4.3], [98.6, 3.5], [88, 3.2], [72, 4], [60, 3.4], [26, 3.4]];
    P(shell, shade(g, 0, 20, 0, 3, [[0, hot], [0.2, mid], [0.55, css(paint.map((v) => v * 0.66))], [0.8, css(paint.map((v) => v * 0.3))], [1, "#0a0a12"]]));
    P([[27, 4], [30, 9.4], [40, 11.4], [53, 11.2], [58, 8.8], [57, 5.4], [46, 4]], shade(g, 0, 11.4, 0, 4, [[0, hot], [0.16, mid], [0.55, css(paint.map((v) => v * 0.5))], [1, "#0c0a12"]])); P([[56.2, 5.6], [59.4, 6], [59.6, 10.4], [56.4, 10.8]], "#05060a");
    P([[12, 7.2], [30, 11], [40, 13.4], [44, 13.4], [34, 9.8], [14, 5.8]], T); stroke(g, [[60, 11.8], [78, 8.2], [96, 4.8]], 1.5, "#fff3e2");
    stroke(g, [[24, 12.4], [35, 17], [41, 20.4]], 1.3, hot); P([[43.6, 16.4], [46.6, 16.4], [45.6, 19.4], [43.2, 19.4]], "#06070c");
    P([[14, 9.2], [33, 15.8], [30, 17], [15, 12.6]], css(paint.map((v) => v * 0.6))); // shark fin
    // Driver under the halo.
    P([[48.4, 13.4], [59, 12.8], [58, 11], [49, 11]], "#08090f"); blob(g, 52.2, 15, 2.9, 2.8, css(trim)); P([[52.4, 14], [55.2, 14], [55, 15.8], [52.6, 16.2]], "#0b0e16"); stroke(g, [[50.4, 17], [53.4, 17.6]], 0.7, "#ffffff");
    g.strokeStyle = "#aeb6c8"; g.lineWidth = 1.15; g.beginPath(); g.moveTo(46.6, 17.4); g.quadraticCurveTo(54, 18.8, 58.6, 16.6); g.quadraticCurveTo(60, 15.4, 61, 12.6); g.stroke();
    stroke(g, [[62, 12.4], [62.5, 14.4], [64.4, 14.4]], 0.9, mid);
    // Front wing.
    P([[86, 1.7], [100.6, 1.5], [100.8, 2.6], [87, 3.4]], mid); P([[92.6, 1.4], [101, 1.4], [100.4, 6], [94.6, 6.4]], css(paint.map((v) => v * 0.62))); stroke(g, [[94.6, 6.4], [100.4, 6]], 0.8, T); stroke(g, [[87, 4], [94, 4.6]], 0.7, "#8d97ad");
    for (const [a, b] of [[62, 74], [70, 80]]) stroke(g, [[a, 8.4], [b, 7]], 0.8, "#0c0d14");
    for (const hub of [17.6, 79.6]) {
      blob(g, hub, 6.9, 7.1, 7.1, "#050509"); g.strokeStyle = "#343848"; g.lineWidth = 1.2; g.beginPath(); g.arc(hub, 6.9, 6.4, 0.5, 2.6); g.stroke();
      g.strokeStyle = T; g.lineWidth = 0.75; g.beginPath(); g.arc(hub, 6.9, 5.3, spin, spin + 2.5); g.stroke(); g.beginPath(); g.arc(hub, 6.9, 5.3, spin + PI, spin + PI + 2.5); g.stroke();
      const rim = g.createRadialGradient(hub, 6.9, 0.4, hub, 6.9, 4.4); rim.addColorStop(0, "#c6cede"); rim.addColorStop(0.35, "#4c5468"); rim.addColorStop(1, "#1a1d29"); blob(g, hub, 6.9, 4.3, 4.3, rim);
      for (let i = 0; i < 5; i++) { const a = -spin + (i / 5) * TAU; stroke(g, [[hub + cos(a), 6.9 + sin(a)], [hub + cos(a) * 3.9, 6.9 + sin(a) * 3.9]], 0.6, "rgba(200,212,236,.55)"); } blob(g, hub, 6.9, 1, 1, "#e8edf8");
      if (boost > 0.3) glow(g, hub, 6.9, 7, [255, 110, 30], boost * 0.7);
    }
    const lamp = 0.5 + 0.5 * sin(time * 16); box(g, 0.6, 6, 1.7, 3.4, css([255, 40, 40], wet ? lamp : 0.7)); glow(g, 1, 7.6, wet ? 11 : 6, [255, 40, 40], wet ? lamp * 0.8 : 0.4);
    if (boost > 0.05) { glow(g, -1, 8, 10 * boost + 3, [255, 150, 60], boost); for (let i = 0; i < 3; i++) stroke(g, [[0, 7.6], [-(4 + roll(9)) * boost, 7.6 + roll(-1, 1)]], 1.2, "#ffd9a0"); }
    g.restore();
  }

  scenes.push({
    name: "F1 Night", hint: "Move to steer, tap to overtake", mode: 2, tint: [0, 0, 0], bloom: 1.25,
    resize() { show = new Show(); windows = null; me.x = cx(); foe.gap = 0.32; sparks = []; smoke = []; pass = -20; },
    enter() { pass = -20; foe.gap = 0.3; if (show) { show.shells = []; show.rockets = []; } },
    step(dt) {
      const age = time - pass, boost = age < 2.6 ? min(1, age * 3) * clamp((2.6 - age) * 1.4) : 0;
      speed += (1 + boost * 0.75 - speed) * dt * 3; dist += dt * S * 3.4 * speed;
      // The car goes where your hand goes, with some weight to it.
      const here = pointer && time - pointer.t < 2.5, want = here ? clamp(pointer.x, w * (portrait ? 0.42 : 0.36), w * (portrait ? 0.62 : 0.76)) : cx() + sin(time * 0.6) * w * 0.012;
      me.v += ((want - me.x) * 5 - me.v * 3.2) * dt; me.x += me.v * dt + boost * dt * 8; me.lean += (clamp(-me.v / 26000, -0.012, 0.012) - me.lean) * dt * 6;
      const goal = age < 7 ? lerp(0.3, -1.25, smooth(0.2, 2.6, age)) : age < 9 ? -1.25 : 0.3 + 0.05 * sin(time * 0.7);
      foe.gap += (goal - foe.gap) * dt * (age < 7 ? 3.4 : 0.9); if (age > 7 && age < 7.2) foe.gap = 1.5;
      const L = size(), y = road();
      if (Math.random() < dt * (3 + boost * 90)) for (let i = 0; i < 1 + boost * 4; i++) sparks.push({ x: me.x - L * roll(0.2, 0.4), y: y - 3, vx: -roll(300, 900) * speed, vy: -roll(20, 210), t: time, l: roll(0.25, 0.7) });
      for (const s of sparks) { s.x += s.vx * dt; s.vy += 520 * dt; s.y += s.vy * dt; if (s.y > y + 2) { s.y = y + 2; s.vy *= -0.4; } } sparks = sparks.filter((s) => time - s.t < s.l);
      if (rainfall > 0.2) for (const hub of [-0.33, 0.29]) smoke.push({ x: me.x + hub * L, y: y - 8, t: time, r: roll(8, 18), u: roll(-1, 1) });
      smoke = smoke.filter((s) => time - s.t < 0.9); show.step();
      if (windows && Math.random() < dt * 5) { const q = one(windows); q.on = !q.on; pane(kept.get("raceback").getContext("2d"), q); }
      this.boost = boost;
    },
    paint(t) {
      lay(skyPaint("racesky", [[0, "#03040f"], [0.5, "#0c0b28"], [1, "#2a1740"]], 0.5)); stars(t, 0.6, line * 0.42);
      moon(w * (portrait ? 0.14 : 0.41), portrait ? line - S * 0.95 : h * 0.13, S * 0.05, [255, 232, 200], [200, 150, 255]);
      clouds("rc", t, { top: line - S * 0.95, deep: S * 0.3, seed: 41, count: 7, dark: [26, 20, 54], lit: [130, 96, 170], a: 0.3, speed: 6 });
      show.paint(G);
      const slide = -((dist * 0.006) % w); lay(back(), G, slide); lay(back(), G, slide + w); bigWheel(G, t);
      for (const l of show.lamps()) glow(G, l.x, wall(), S * 0.9, l.c, 0.22 * l.a, 0.4);
      const y0 = wall(), boost = this.boost || 0, y = road(), L = size();
      // Grandstand crowd behind the fence, with the odd camera flash.
      box(G, 0, y0 - S * 0.045, w, S * 0.05, "#0d0c1e");
      const step = 7, off = (dist * 0.55) % step, n0 = floor((dist * 0.55) / step);
      for (let i = -1; i < w / step + 1; i++) for (let j = 0; j < 3; j++) { const q = hash2(i + n0, j); if (q > 0.35) { const c = [[255, 214, 150], [150, 180, 255], [255, 110, 100], [120, 230, 220]][floor(q * 97) % 4]; box(G, i * step - off, y0 - S * 0.04 + j * 6, 3.6, 3.6, css(c, 0.25 + 0.5 * hash2(i + n0, j + 9))); } }
      if (Math.random() < 0.3) R.stamp(roll(w), y0 - roll(4, S * 0.04), "*", 255, 255, 255);
      const post = S * 0.2, pf = (dist * 0.8) % post;
      for (let x = -pf; x < w + post; x += post) { box(G, x, y0 - S * 0.06, 3, S * 0.07, "#59618a"); }
      for (let i = 0; i < 3; i++) stroke(G, [[0, y0 - S * 0.05 + i * S * 0.016], [w, y0 - S * 0.05 + i * S * 0.016]], 1, "rgba(130,140,190,.4)");
      // Barrier with blurred boards, then kerb and asphalt.
      const deep = S * 0.05, board = S * 0.62, bf = dist % (board * 4), tones = ["#1b2454", "#39406e", "#0f4a52", "#141833"];
      for (let i = -1; i < w / board + 5; i++) { const x = i * board - bf; if (x > w || x + board < 0) continue; box(G, x, y0, board, deep, shade(G, 0, y0, 0, y0 + deep, [[0, tones[((i % 4) + 4) % 4]], [1, "#0b0b18"]])); for (let k = 0; k < 6; k++) box(G, x + board * (0.12 + k * 0.13), y0 + deep * 0.3, board * 0.075, deep * 0.3, "rgba(196,208,255,.26)"); }
      box(G, 0, y0 - 2, w, 3, "#6a7297");
      const top = y0 + deep; box(G, 0, top, w, h - top, shade(G, 0, top, 0, h, [[0, "#191a33"], [0.25, "#12132a"], [1, "#07070f"]]));
      const kerb = (v, tall, rate, len, k = 1) => { const f = (dist * rate) % (len * 2); for (let x = -f - len * 2; x < w + len; x += len * 2) { poly(G, [[x, v + tall], [x + 6, v], [x + len + 6, v], [x + len, v + tall]], css([190 * k, 48 * k, 42 * k])); poly(G, [[x + len, v + tall], [x + len + 6, v], [x + len * 2 + 6, v], [x + len * 2, v + tall]], css([214 * k, 210 * k, 204 * k])); } };
      kerb(top + 2, S * 0.018, 1.05, S * 0.1, 0.4);
      // Floodlights pass overhead; their pools slide along the damp track.
      const gap = w * (portrait ? 0.9 : 0.5), ff = (dist * 0.5) % gap;
      for (let x = -ff - gap * 0.2; x < w + gap; x += gap) {
        const v = y0 - S * (portrait ? 0.5 : 0.6); stroke(G, [[x, y0], [x, v]], 4, "#3d4366"); box(G, x - S * 0.05, v - 9, S * 0.1, 13, "#f4f7ff"); glow(G, x, v, S * 0.2, [200, 216, 255], 0.55);
        G.globalCompositeOperation = "lighter"; G.fillStyle = shade(G, 0, v, 0, y, [[0, "rgba(190,206,255,.17)"], [1, "rgba(190,206,255,0)"]]); G.beginPath(); G.moveTo(x - 14, v); G.lineTo(x - S * 0.42, y); G.lineTo(x + S * 0.42, y); G.lineTo(x + 14, v); G.fill(); G.globalCompositeOperation = "source-over";
        glow(G, x, y - 6, S * 0.5, [170, 186, 240], 0.2, 0.2);
      }
      for (let i = 0; i < 26; i++) { const q = hash2(i, 5), v = lerp(top + S * 0.05, h, q), rate = 1.1 + q * 1.7, long = S * (0.12 + q * 0.4) * speed, x = w + long - ((dist * rate + hash2(i, 8) * w * 3) % (w + long * 2)); box(G, x, v, long, 1.6 + q * 1.6, `rgba(150,162,220,${0.1 + 0.16 * q})`); }
      kerb(h - (h - y) * 0.3, S * 0.05, 1.9, S * 0.2, 0.55);
      const cars = [
        { x: me.x + foe.gap * L * 1.35, y: y - S * 0.125, long: L * 0.72, paint: AQUA, trim: [236, 240, 244], spin: dist * 0.021, boost: 0, wet: rainfall > 0.3 },
        { x: me.x, y: y + sin(t * 31) * 0.7, long: L, paint: RED, trim: AMBER, spin: dist * 0.019, boost, wet: rainfall > 0.3, tilt: me.lean - boost * 0.005 },
      ];
      for (const q of cars) {
        if (q.x < -q.long || q.x > w + q.long) continue;
        // Mirror image on the track, stronger when it is wet.
        G.save(); G.beginPath(); G.rect(0, q.y, w, q.long * 0.17); G.clip(); G.globalAlpha = 0.2 + rainfall * 0.3; G.translate(0, q.y * 2 + 3); G.scale(1, -1); car(G, { ...q, boost: 0 }); G.restore();
        glow(G, q.x, q.y + 6, q.long * 0.6, q.paint, 0.16, 0.12); car(G, q);
        for (let i = 0; i < 4 + boost * 14; i++) { const u = q.x - q.long * roll(0.5, 1.1); R.stamp(u, q.y - q.long * roll(0.03, 0.2), one("--~="), 120 + 100 * boost, 130 + 90 * boost, 180); }
      }
      for (const s of smoke) { const a = (t - s.t) / 0.9; blob(G, s.x - a * L * 0.7, s.y - a * 30 * abs(s.u), s.r + a * 34, s.r * 0.6 + a * 18, `rgba(190,204,236,${0.16 * (1 - a) * rainfall})`); }
      for (const s of sparks) { const a = 1 - (t - s.t) / s.l; stroke(G, [[s.x, s.y], [s.x - s.vx * 0.02, s.y - s.vy * 0.02]], 2, css([255, 190, 90], a)); R.stamp(s.x, s.y, a > 0.5 ? "*" : "'", 255, 214, 140); }
      rain(t, h);
    },
    tap(x, y) {
      if (y < wall() - S * 0.2) { show.launch(x, y, { from: x, r: S * roll(0.16, 0.26), n: 170, hearts: one([0, 4]) }); return; }
      if (time - pass < 9) return;
      pass = time; laps++;
      const top = wall() - S * 0.52; for (let i = 0; i < 4; i++) show.launch(w * (portrait ? 0.15 + i * 0.24 : 0.42 + i * 0.16), max(h * 0.12, top - roll(S * 0.16)), { r: S * roll(0.15, 0.24), n: 150, wait: 1.5 + i * 0.35, c: one(Object.values(FIRE)), hearts: i % 2 ? 4 : 0 });
    },
  });
})();
