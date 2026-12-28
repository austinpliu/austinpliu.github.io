// A summer festival over a mountain lake. Every shell is worked out from its age, so stars, trails,
// the light on the ridges and the reflections all agree.
(() => {
  const PALETTE = { gold: [255, 206, 122], white: [255, 240, 214], coral: [255, 112, 96], rose: [255, 92, 170], blue: [96, 178, 255], aqua: [84, 236, 226], green: [110, 240, 150], violet: [176, 116, 255], amber: [255, 170, 60], red: [255, 74, 70] };
  const bright = ["rose", "aqua", "green", "violet", "amber", "blue", "coral"].map((k) => PALETTE[k]);

  class Show {
    constructor() { this.shells = []; this.rockets = []; }
    // Send a rocket up from the shore. It bursts where it was aimed.
    launch(x, y, spec = {}) {
      const climb = 0.75 + 0.55 * clamp((line - y) / (h * 0.7));
      this.rockets.push({ x0: spec.from ?? clamp(x + roll(-60, 60), 20, w - 20), y0: line, x, y, t: time + (spec.wait || 0), climb, spec });
    }
    burst(x, y, { r = S * 0.3, c = one([PALETTE.gold, PALETTE.blue, PALETTE.coral, PALETTE.white]), n = 230, kind = "peony", hearts = 0, life, core } = {}) {
      const drop = kind === "willow";
      const s = { x, y, r, c, kind, t: time, life: life ?? (kind === "heart" ? 1.5 : drop ? 5 : 2.9), n: floor(n * (portrait ? 0.7 : 1)), stars: [], core };
      const spin = roll(TAU), tilt = roll(-0.5, 0.5);
      for (let i = 0; i < s.n; i++) {
        // Even points on a ball; seen from the ground the rim looks dense.
        let u, v, z;
        if (kind === "ring") { const a = (i / s.n) * TAU + spin; u = cos(a); v = sin(a) * 0.42 + cos(a) * tilt; z = 0; }
        else { z = 1 - (2 * (i + 0.5)) / s.n; const q = sqrt(1 - z * z), a = i * 2.39996 + spin; u = q * cos(a); v = q * sin(a); }
        s.stars.push([u, v, roll(0.93, 1.05), z, Math.random()]);
      }
      this.shells.push(s);
      for (let i = 0; i < hearts; i++) {
        const a = roll(TAU), d = sqrt(roll(0.02, 0.5)) * r;
        this.rockets.push({ quiet: true, x: x + cos(a) * d, y: y + sin(a) * d * 0.9 + 8, t: time + roll(0.45, 1.15), climb: 0, spec: { r: r * roll(0.16, 0.27), c: one(bright), n: 34, kind: "heart" } });
      }
    }
    at(s, star, age) {
      const slow = s.kind === "heart" ? 3.4 : s.kind === "willow" ? 1.55 : 2.2, d = s.r * star[2] * (1 - exp(-slow * age));
      const g = (s.kind === "willow" ? 0.21 : s.kind === "heart" ? 0.05 : 0.105) * S, fall = g * (age - (1 - exp(-age * 1.3)) / 1.3) * 0.9;
      return [s.x + star[0] * d, s.y + star[1] * d + fall];
    }
    power(s) { const a = time - s.t; return a < 0 ? 0 : min(1, a * 14) * pow(clamp(1 - a / s.life), 1.25) * (a < 0.22 ? 1.8 : 1); }
    step() {
      for (let i = this.rockets.length - 1; i >= 0; i--) { const q = this.rockets[i]; if (time - q.t > q.climb) { this.rockets.splice(i, 1); this.burst(q.x, q.y, q.spec); } }
      this.shells = this.shells.filter((s) => time - s.t < s.life);
    }
    paint(g) {
      g.lineCap = "round";
      const before = g.globalCompositeOperation;
      g.globalCompositeOperation = "lighter";
      for (const q of this.rockets) {
        const a = (time - q.t) / (q.climb || 1);
        if (q.quiet || a < 0) continue;
        const P = (k) => { k = clamp(k); const e = 1 - pow(1 - k, 2.1); return [lerp(q.x0, q.x, e) + sin(k * 26) * 1.6, lerp(q.y0, q.y, e)]; };
        for (let k = 0; k < 7; k++) stroke(g, [P(a - k * 0.022), P(a - (k + 1) * 0.022)], 3.4 - k * 0.36, css([255, 226, 170], 0.85 - k * 0.12));
        const [x, y] = P(a); glow(g, x, y, 26, [255, 214, 150], 0.5); R.stamp(x, y, "*", 255, 246, 220);
        for (let k = 0; k < 5; k++) { const [u, v] = P(a - roll(0.04, 0.2)); R.stamp(u + roll(-5, 5), v + roll(0, 12), ".", 230, 150, 80); }
      }
      for (const s of this.shells) {
        const age = time - s.t, e = this.power(s), life = age / s.life;
        if (age < 0.3) glow(g, s.x, s.y, s.r * (0.5 + age * 3), mixC(s.c, [255, 255, 255], 0.7), (1 - age / 0.3) * 0.9);
        const tail = s.kind === "willow" ? min(age, 1.05) : s.kind === "heart" ? 0 : min(age * 0.62, 0.62), parts = s.kind === "heart" ? 0 : 6;
        for (let k = 0; k < parts; k++) {
          const a0 = age - (tail * k) / parts, a1 = age - (tail * (k + 0.8)) / parts, fade = pow(1 - k / parts, 1.3) * min(1, e * 1.5);
          if (fade < 0.02) continue;
          const c = s.kind === "willow" ? mixC(s.c, [220, 110, 40], life * 0.6 + (k / parts) * 0.3) : mixC(mixC(s.c, [255, 255, 255], 0.25), mixC(s.c, [120, 40, 20], 0.4), k / parts);
          g.strokeStyle = css(c, min(1, fade * 1.25)); g.lineWidth = s.kind === "willow" ? 2.6 : 2.3; g.beginPath();
          for (const q of s.stars) { if (life > 0.55 && q[4] < (life - 0.55) * 2) continue; const p = this.at(s, q, a0), o = this.at(s, q, a1); g.moveTo(p[0], p[1]); g.lineTo(o[0], o[1]); }
          g.stroke();
        }
        const head = mixC(s.c, [255, 255, 255], s.kind === "heart" ? 0.12 : 0.55), marks = s.kind === "heart" ? "*ox+" : "**x+";
        for (const q of s.stars) {
          if (life > 0.5 && q[4] < (life - 0.5) * 2) continue;
          const p = this.at(s, q, age), spark = 0.72 + 0.28 * sin(time * 21 + q[4] * 90), b = min(1.15, e * 2.6) * spark * (0.62 + 0.38 * abs(q[3] < 0 ? 0.6 : 1));
          if (b > 0.1) R.stamp(p[0], p[1], marks[floor(q[4] * 4)], head[0] * b, head[1] * b, head[2] * b);
          if (s.kind === "heart") blob(g, p[0], p[1], 3, 3, css(s.c, b * 0.55));
          // Glitter crackles along the old trails.
          else if (age > 0.7 && q[4] * 7 % 1 < 0.5) { const o = this.at(s, q, age - roll(0.1, tail + 0.7)); const z = b * roll(0.2, 0.75); R.stamp(o[0] + roll(-4, 4), o[1] + roll(0, 9), one(".':+"), s.c[0] * z, s.c[1] * z * 0.9, s.c[2] * z * 0.8); }
        }
      }
      g.globalCompositeOperation = before;
    }
    // Lights cast by the show, for skies, rock and walls.
    lamps() { return this.shells.filter((s) => s.kind !== "heart").map((s) => ({ x: s.x, y: s.y, c: s.c, a: this.power(s), r: s.r })); }
  }
  window.Show = Show;
  window.FIRE = PALETTE;

  const show = new Show();
  let next = 0, beat = 0, charge = null;
  const lit = document.createElement("canvas"), x2 = lit.getContext("2d");
  const V = () => (portrait ? 0.5 : 0.6) * w; // the low point between the two ridges
  const near = (x) => {
    const d = abs(x - V()) / S, n = noise(x / S * 3.1 + 4) * 0.13 + abs(noise(x / S * 8 + 8) * 2 - 1) * 0.1 + abs(noise(x / S * 21) * 2 - 1) * 0.045;
    return line - S * (0.07 + 0.3 * smooth(0, portrait ? 0.62 : 0.95, d) - 0.1 * smooth(1, 1.7, d) + n * (0.45 + d));
  };
  const far = (x) => line - S * (0.24 + 0.17 * noise(x / S * 2.3 + 60) + 0.05 * noise(x / S * 10 + 7) + 0.02 * noise(x / S * 33));
  const temple = () => ({ x: w * (portrait ? 0.13 : 0.445), y: line - 4, s: S * (portrait ? 0.3 : 0.36) });

  function pagoda(g, { x, y, s }) {
    const wood = "#1d0f0c", floors = 5;
    box(g, x - s * 0.24, y - s * 0.1, s * 0.48, s * 0.1, "#1c1a20");
    for (let i = 0; i < floors; i++) {
      const u = 1 - i * 0.11, top = y - s * 0.1 - (i + 1) * s * 0.145, a = s * 0.17 * u, roof = s * 0.29 * u;
      box(g, x - a, top + s * 0.03, a * 2, s * 0.12, wood);
      for (let k = -1; k <= 1; k++) box(g, x + (k * a) / 1.7 - s * 0.022, top + s * 0.064, s * 0.044, s * 0.06, "#e8963a");
      glow(g, x, top + s * 0.1, s * 0.16, [255, 130, 40], 0.12);
      g.fillStyle = "#4a1d12"; g.beginPath(); g.moveTo(x - roof, top + s * 0.052); g.quadraticCurveTo(x - roof * 0.62, top + s * 0.028, x - a * 0.66, top - s * 0.03); g.lineTo(x + a * 0.66, top - s * 0.03); g.quadraticCurveTo(x + roof * 0.62, top + s * 0.028, x + roof, top + s * 0.052); g.closePath(); g.fill();
      stroke(g, [[x - roof, top + s * 0.05], [x + roof, top + s * 0.05]], 2.4, "#f0833a");
    }
    const t = y - s * 0.1 - floors * s * 0.145 - s * 0.02;
    stroke(g, [[x, t], [x, t - s * 0.2]], 2.6, "#d98a4a"); for (let k = 0; k < 4; k++) stroke(g, [[x - 4 + k * 0.6, t - s * (0.05 + k * 0.03)], [x + 4 - k * 0.6, t - s * (0.05 + k * 0.03)]], 2, "#d98a4a");
  }
  // Mountains in plain grey; the fireworks color them each frame.
  const relief = () => {
    const paint = (name, crest, seed, fallof, power, scale) => range(name, crest, { seed, scale, color: (l, e, x, y, tex) => { const v = pow(clamp(l * 1.15 - 0.12), 1.5) * (0.22 + exp(-e * fallof)) * power * 255; return [v, v, v]; } });
    return layer("hanabirelief", (g) => { box(g, 0, 0, w, h, "#000"); lay(paint("hf", far, 12, 7, 0.55, 2), g); lay(paint("hn", near, 3, 5, 1.25, 2.6), g); const t = temple(); box(g, t.x - t.s * 0.24, t.y - t.s, t.s * 0.48, t.s, "rgba(0,0,0,.6)"); });
  };
  const ground = () => layer("hanabiground", (g) => {
    lay(range("hfd", far, { seed: 12, scale: 2, color: (l) => [5 + l * 9, 9 + l * 15, 20 + l * 26] }), g);
    lay(range("hnd", near, { seed: 3, scale: 2.6, color: (l, e) => { const k = 0.35 + 0.65 * exp(-e * 5); return [(3 + l * 15) * k, (6 + l * 21) * k, (13 + l * 34) * k]; } }), g);
    pagoda(g, temple());
    // A village along the water, and a lit path up to the temple.
    const r = dice(77), t = temple();
    for (let i = 0; i < w / 15; i++) { const x = r(w), y = line - r(3, 13) - (r() > 0.85 ? r(8, 20) : 0), c = [[255, 176, 84], [255, 206, 130], [255, 130, 70], [150, 200, 255]][floor(r(3.4))]; box(g, x, y, r(3, 6), r(3, 5), css(c, r(0.5, 1))); }
    for (let i = 0; i < 9; i++) blob(g, t.x + t.s * 0.3 + i * 13, line - 6 - sin(i * 0.5) * 7, 2.4, 2.4, "#ffb45c");
    box(g, 0, line - 3, w, 4, "#0a0d14");
  });

  function autoplay() {
    // Follow the shape of a real display: one flower, a pair, a big one with hearts, then a golden willow.
    const cx = V(), X = (u) => clamp(cx + u * S, w * 0.07, w * 0.95), Y = (v) => line - S * v, top = portrait ? 0.98 : 0.86, P = PALETTE, big = S * (portrait ? 0.34 : 0.4);
    const parts = [
      () => { show.launch(X(-0.42), Y(top * 0.86), { r: big * 0.7, c: P.coral, hearts: 5 }); show.launch(X(0.42), Y(top), { r: big * 0.76, c: P.gold, hearts: 6, wait: 0.5 }); return 3.6; },
      () => { show.launch(X(0), Y(top * 0.9), { r: big * 1.02, c: P.blue, n: 300, hearts: 9 }); return 3.4; },
      () => { for (const [i, u] of [-0.66, 0.62, 0].entries()) show.launch(X(u), Y(top * (i === 2 ? 1 : 0.7)), { r: big * 0.5, c: [P.rose, P.amber, P.aqua][i], n: 150, wait: i * 0.35, kind: i === 2 ? "ring" : "peony" }); return 2.8; },
      () => { show.launch(X(0.03), Y(top * 0.95), { r: big * 1.22, c: P.white, n: 330, hearts: 12, life: 3.4 }); return 3.8; },
      () => { show.launch(X(0), Y(top * 1.02), { r: big * 1.12, c: P.gold, n: 210, kind: "willow" }); return 5.6; },
      () => { for (let i = 0; i < 4; i++) show.launch(X(-0.8 + i * 0.53), Y(roll(0.62, 0.95)), { r: big * roll(0.4, 0.62), c: one(bright), n: 130, wait: i * 0.42, hearts: i % 2 ? 4 : 0 }); return 4; },
    ];
    const wait = parts[beat % parts.length](); beat++; return wait;
  }

  scenes.push({
    name: "Fireworks", hint: "Tap the sky to launch, hold for a bigger one", mode: 0, tint: [0.006, 0.012, 0.03], bloom: 2.7, smear: 60, mirror: 1.06, shine: 2,
    get show() { return show; },
    resize() { show.shells = []; show.rockets = []; next = time + 0.2; beat = 0; },
    enter() { next = time + 0.2; beat = 0; show.shells = []; show.rockets = []; },
    step(dt) {
      if (time > next) next = time + autoplay();
      show.step();
      if (press && !press.up && press.y < line && press.far < 20) { const held = (performance.now() - press.at) / 1000; charge = held > 0.18 ? { x: press.x, y: press.y, k: clamp(held / 1.6) } : null; } else charge = null;
      if (rainfall > 0.3 && Math.random() < dt * 14) ripple(roll(w), roll(line, h), roll(0.15, 0.4));
    },
    paint(t) {
      const lamps = show.lamps();
      lay(skyPaint("hanabisky", [[0, "#02040b"], [0.6, "#060d1c"], [1, "#101b30"]], 1));
      const total = lamps.reduce((s, l) => s + l.a, 0);
      stars(t, clamp(1 - total * 0.8, 0.15, 1), line * 0.6);
      // Smoke from earlier shells drifts off and catches the next flash.
      for (const l of lamps) { glow(G, l.x, l.y, l.r * 2.3, l.c, 0.17 * l.a); glow(G, l.x, line - S * 0.16, S * 0.85, l.c, 0.2 * l.a, 0.42); }
      show.paint(G);
      lay(ground());
      if (total > 0.02) {
        if (lit.width !== G.canvas.width || lit.height !== G.canvas.height) { lit.width = G.canvas.width; lit.height = G.canvas.height; }
        x2.setTransform(G.getTransform()); x2.globalCompositeOperation = "source-over"; box(x2, 0, 0, w, h, "#000");
        for (const l of lamps) { glow(x2, l.x, l.y + l.r * 0.5, S * 1.75, l.c, min(1, l.a * 1.25)); glow(x2, l.x, l.y + l.r * 0.5, S * 0.95, l.c, min(1, l.a * 0.8)); }
        x2.globalCompositeOperation = "multiply"; lay(relief(), x2);
        G.globalCompositeOperation = "lighter"; lay(lit); G.globalCompositeOperation = "source-over";
      }
      if (charge) { const r = 12 + charge.k * 40; glow(G, charge.x, charge.y, r * 2.2, [255, 220, 150], 0.25 + 0.3 * charge.k); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + t * 3; if (i / 12 <= charge.k) R.stamp(charge.x + cos(a) * r, charge.y + sin(a) * r, "*", 255, 226, 150); } }
      rain(t, line * 1.2);
    },
    tap(x, y, held) {
      if (y > line - 6) return ripple(x, y, 1.1);
      const k = clamp(held / 1.6), wild = k > 0.75;
      show.launch(x, y, { from: x, r: S * lerp(0.2, 0.52, k), n: floor(lerp(150, 340, k)), hearts: k > 0.3 ? floor(k * 13) : one([0, 0, 4]), kind: wild && Math.random() < 0.45 ? "willow" : k < 0.2 && Math.random() < 0.2 ? "ring" : "peony", c: one(Object.values(PALETTE)) });
      next = max(next, time + 2.6);
    },
    drag(x, y) { if (y < line) show.burst(x, y, { r: S * 0.055, c: one(bright), n: 26, kind: "heart", life: 0.95 }); else ripple(x, y, 0.5); },
    release() { charge = null; },
    move(x, y, speed) { if (y > line && speed > 60 && (!rings.length || time - rings.at(-1).t > 0.14)) ripple(x, y, 0.45); },
  });
})();
