// The pond. Each koi has its own size, colors, appetite and nerve, and decides for itself:
// cruise, shadow a friend, rest under a pad, root along the bottom, come up for food, or bolt.
(() => {
  const WHITE = [250, 243, 228], RED = [236, 74, 34], INK = [34, 30, 36], GOLD = [246, 186, 66], BLUE = [104, 134, 160], WATER = [9, 42, 48];
  const kinds = [
    { name: "kohaku", base: WHITE, spots: [[RED, 0.13, 0, 0.09, 0.8], [RED, 0.36, 0.15, 0.13, 1.05], [RED, 0.62, -0.1, 0.1, 1.1]] },
    { name: "showa", base: INK, spots: [[RED, 0.12, 0.1, 0.1, 1], [WHITE, 0.3, -0.5, 0.08, 0.7], [RED, 0.45, 0.2, 0.12, 0.9], [WHITE, 0.64, 0.4, 0.07, 0.7], [WHITE, 0.82, 0, 0.05, 1]] },
    { name: "yamabuki", base: GOLD, spots: [[[255, 226, 140], 0.3, 0, 0.22, 0.4]] },
    { name: "sanke", base: WHITE, spots: [[RED, 0.2, 0, 0.13, 0.95], [RED, 0.53, 0.1, 0.14, 1], [INK, 0.34, -0.5, 0.04, 0.4], [INK, 0.47, 0.5, 0.035, 0.4], [INK, 0.7, -0.2, 0.04, 0.45]] },
    { name: "tancho", base: WHITE, spots: [[RED, 0.11, 0, 0.055, 0.62]] },
    { name: "benigoi", base: [234, 98, 40], spots: [[[255, 150, 70], 0.4, 0, 0.26, 0.34]] },
    { name: "asagi", base: BLUE, spots: [[[196, 214, 224], 0.09, 0, 0.07, 0.9], [RED, 0.35, 0.95, 0.22, 0.34], [RED, 0.35, -0.95, 0.22, 0.34]] },
    { name: "kohaku", base: WHITE, spots: [[RED, 0.27, -0.1, 0.16, 1], [RED, 0.72, 0.1, 0.08, 1.1]] },
    { name: "ogon", base: [226, 226, 214], spots: [] },
    { name: "bekko", base: [240, 150, 50], spots: [[INK, 0.28, 0.35, 0.045, 0.45], [INK, 0.44, -0.35, 0.05, 0.5], [INK, 0.62, 0.2, 0.04, 0.5]] },
  ];
  // Half width along the body, seen from above, as a share of its length.
  const girth = [[0, 0.03], [0.04, 0.062], [0.12, 0.094], [0.24, 0.12], [0.38, 0.126], [0.55, 0.104], [0.72, 0.066], [0.86, 0.034], [1, 0.024]];
  const wide = (s) => { for (let i = 1; i < girth.length; i++) if (s <= girth[i][0]) { const [a, u] = girth[i - 1], [b, v] = girth[i]; return lerp(u, v, smooth(a, b, s)); } return 0.02; };
  const N = 15;
  let fish = [], pads = [], food = [], silt = [], spray = [];
  const inX = (u) => (portrait ? u : lerp(0.36, 1, u)) * w, inY = (v) => (portrait ? lerp(0.42, 0.92, v) : v) * h;

  function start() {
    const n = portrait ? 6 : 9, unit = portrait ? min(w * 0.36, 150) : clamp(w * 0.176, 150, 280);
    fish = Array.from({ length: n }, (_, i) => {
      const long = unit * [1.16, 1.08, 1, 0.94, 0.86, 1.02, 0.8, 0.7, 0.62][i], a = roll(TAU);
      const x = inX(roll(0.15, 0.9)), y = inY(roll(0.12, 0.88));
      return {
        i, long, kind: kinds[i], x, y, a, turn: 0, v: long * 0.4, z: roll(0.15, 0.6), zTo: 0.35, beat: roll(TAU), amp: 0.3, push: true, bold: roll(0.25, 1), hunger: roll(0.5, 1),
        mood: "cruise", until: time + roll(1, 5), goal: null, pal: null, gulp: 0, fan: roll(TAU), fright: 0, leap: 0, spine: Array.from({ length: N }, (_, k) => [x - cos(a) * k * long * 0.068, y - sin(a) * k * long * 0.068]),
      };
    });
    const list = portrait
      ? [[0.03, 0.05, 46, 1], [0.2, 0.01, 30], [0.96, 0.03, 40], [0.02, 0.62, 44, 1], [0.99, 0.5, 38], [0.93, 0.6, 26, 1], [0.07, 0.86, 50], [0.24, 0.9, 30, 1], [0.96, 0.84, 46, 1], [0.8, 0.92, 30]]
      : [[0.035, 0.1, 92, 1], [0.13, 0.02, 58], [0.02, 0.3, 54], [0.165, 0.15, 36], [0.47, 0.05, 50], [0.53, 0.12, 26], [0.96, 0.17, 78, 1], [0.87, 0.07, 50], [0.875, 0.24, 30], [0.985, 0.62, 58], [0.9, 0.82, 84, 1], [0.99, 0.95, 74], [0.79, 0.93, 46, 2], [0.05, 0.72, 82, 1], [0.165, 0.83, 60], [0.245, 0.93, 40, 2], [0.09, 0.96, 78], [0.03, 0.52, 34]];
    pads = list.map(([u, v, r, bloom = 0], i) => ({ i, r: r * (portrait ? 1 : clamp(w / 1440, 0.7, 1.35)), hx: u * w, hy: v * h, x: u * w, y: v * h, vx: 0, vy: 0, a: hash2(i, 4) * TAU, bloom, p: hash2(i, 9) * TAU }));
    food = []; silt = []; spray = [];
  }

  function feed(x, y, n = 7) {
    for (let k = 0; k < n && food.length < 60; k++) food.push({ x: x + roll(-1, 1) * min(n, 12) * 5, y: y + roll(-1, 1) * min(n, 12) * 4, t: time + roll(0.25), z: 0, sink: roll(3, 7) });
    ripple(x, y, 0.55);
  }
  function bolt(f, x, y, force = 1) {
    const away = atan2(f.y - y, f.x - x), side = sign(turnTo(away - f.a)) || 1;
    f.fright = max(f.fright, force); f.mood = "bolt"; f.until = time + 0.5 + force * 0.9; f.goal = { a: away + side * roll(-0.2, 0.5) };
    f.turn = side * 9 * force; f.v = f.long * (2 + 3 * force); f.zTo = 0.75;
  }
  // Fear spreads: a fish that sees another bolt will often go with it.
  function alarm(x, y, reach, force) {
    for (const f of fish) { const d = hypot(f.x - x, f.y - y); if (d < reach) f.shy = { at: time + d / 1400, x, y, force: force * (1 - (d / reach) * 0.6) * (1.25 - f.bold * 0.5) }; }
  }
  function decide(f) {
    const r = Math.random(); f.pal = null;
    if (r < 0.46) { f.mood = "cruise"; f.goal = { x: inX(roll(0.05, 0.95)), y: inY(roll(0.05, 0.95)) }; f.until = time + roll(4, 9); f.zTo = roll(0.1, 0.55); }
    else if (r < 0.66) { f.mood = "follow"; f.pal = one(fish.filter((o) => o !== f)); f.until = time + roll(4, 9); f.zTo = f.pal.z + 0.12; }
    else if (r < 0.82) { f.mood = "root"; f.goal = { x: clamp(f.x + roll(-1, 1) * 200, inX(0.05), inX(0.95)), y: clamp(f.y + roll(-1, 1) * 160, inY(0.08), inY(0.92)) }; f.until = time + roll(5, 9); f.zTo = 0.95; }
    else if (r < 0.95) { const p = one(pads.filter((q) => q.r > 40 && (portrait || q.x > w * 0.3))) || one(pads); f.mood = "rest"; f.goal = { x: clamp(p.x, inX(0.04), w * 0.96), y: clamp(p.y, h * 0.06, h * 0.94) }; f.until = time + roll(6, 12); f.zTo = 0.6; }
    else { f.mood = "sip"; f.goal = { x: f.x + cos(f.a) * f.long, y: f.y + sin(f.a) * f.long }; f.until = time + 2.4; f.zTo = 0; }
  }

  function live(f, dt) {
    const L = f.long, here = pointer && time - pointer.t < 5 ? pointer : null, near = here ? hypot(here.x - f.x, here.y - f.y) : 1e9;
    f.hunger = min(1, f.hunger + dt * 0.012); f.fright = max(0, f.fright - dt * 0.5); f.gulp = max(0, f.gulp - dt * 3);
    if (f.shy && time > f.shy.at) { bolt(f, f.shy.x, f.shy.y, clamp(f.shy.force, 0.25, 1)); f.shy = null; }
    // A hand moving fast over the water scares them; a slow one makes the bold ones curious.
    if (here && near < L * 0.9 && here.speed > 1500 && f.fright < 0.3) alarm(here.x, here.y, L * 1.3, 0.7);
    let meal = null;
    if (f.mood !== "bolt" && f.hunger > 0.06) {
      let best = 130 + 620 * f.hunger;
      for (const p of food) { if (p.t > time) continue; const d = hypot(p.x - f.x, p.y - f.y) * (abs(turnTo(atan2(p.y - f.y, p.x - f.x) - f.a)) > 2 ? 1.4 : 1); if (d < best) { best = d; meal = p; } }
    }
    if (time > f.until || (f.goal?.x !== undefined && f.mood === "cruise" && hypot(f.goal.x - f.x, f.goal.y - f.y) < L * 0.5)) decide(f);
    let want = f.a, pace = 0.5, rate = 1.7;
    const nose = [f.x + cos(f.a) * L * 0.03, f.y + sin(f.a) * L * 0.03];
    if (meal) {
      const d = hypot(meal.x - nose[0], meal.y - nose[1]);
      want = atan2(meal.y - f.y, meal.x - f.x); pace = clamp(d / L, 0.3, 1.9) * (0.7 + f.hunger * 0.5); rate = 4.2; f.zTo = meal.z;
      if (d < 16 + L * 0.05 && abs(f.z - meal.z) < 0.5) {
        food.splice(food.indexOf(meal), 1); f.hunger = max(0, f.hunger - 0.13); f.gulp = 1; f.v *= 0.5; f.bold = min(1, f.bold + 0.02);
        if (meal.z < 0.4) ripple(meal.x, meal.y, 0.42);
        if (food.length > 3 && Math.random() < 0.05 && !f.leap) f.leap = 0.001;
      }
    } else if (f.mood === "bolt") { want = f.goal.a; pace = 1.1; rate = 5; }
    else if (here && near < L * (1.4 + f.bold * 2.2) && here.speed < 420 && f.bold > 0.42 && f.mood !== "rest") {
      // Come and look, then hang just off the fingertip.
      const ring = L * (0.3 + 0.12 * (f.i % 3)), a = atan2(f.y - here.y, f.x - here.x) + 0.25 * sin(time * 0.4 + f.i);
      const gx = here.x + cos(a) * ring, gy = here.y + sin(a) * ring;
      want = near < ring * 1.5 ? atan2(here.y - f.y, here.x - f.x) : atan2(gy - f.y, gx - f.x);
      pace = near < ring * 1.15 ? 0.03 : clamp(near / L - 0.2, 0.15, 0.95); rate = 2.6; f.zTo = 0.04;
      if (near < ring * 1.6 && Math.random() < dt * 0.6) { f.gulp = 1; ripple(nose[0], nose[1], 0.22); }
    } else if (f.mood === "follow" && f.pal) {
      const q = f.pal, k = f.i % 2 ? 1 : -1, bx = q.x - cos(q.a) * q.long * 0.75 - sin(q.a) * L * 0.34 * k, by = q.y - sin(q.a) * q.long * 0.75 + cos(q.a) * L * 0.34 * k, d = hypot(bx - f.x, by - f.y);
      want = d > L * 0.35 ? atan2(by - f.y, bx - f.x) : q.a; pace = d > L * 0.35 ? clamp(d / L, 0.45, 1.05) : q.v / L; rate = 2.2;
    } else if (f.goal) {
      const d = hypot(f.goal.x - f.x, f.goal.y - f.y);
      want = atan2(f.goal.y - f.y, f.goal.x - f.x) + (noise(time * 0.35, f.i * 7) - 0.5) * 1.5;
      if (f.mood === "rest") pace = d < L * 0.3 ? 0 : clamp(d / L, 0.15, 0.5);
      else if (f.mood === "root") { pace = d < L * 0.4 ? 0.05 : 0.28; if (d < L * 0.5 && Math.random() < dt * 2.5) { f.gulp = 1; silt.push({ x: nose[0], y: nose[1], t: time }); if (Math.random() < 0.3) f.goal = { x: f.x + roll(-90, 90), y: f.y + roll(-90, 90) }; } }
      else if (f.mood === "sip") { pace = 0.12; if (f.z < 0.12 && Math.random() < dt * 1.6) { f.gulp = 1; ripple(nose[0], nose[1], 0.26); } }
      if (pace === 0) want = f.a + sin(time * 0.3 + f.i) * 0.3;
    }
    // Give way to neighbors at the same depth, fall in with those going the same way.
    let ax = cos(want), ay = sin(want);
    for (const q of fish) {
      if (q === f) continue;
      const dx = f.x - q.x, dy = f.y - q.y, d = hypot(dx, dy) + 0.1, room = (L + q.long) * (meal ? 0.2 : 0.4);
      if (d < room) { const k = (1 - d / room) * (meal ? 0.7 : 1.7) * (abs(f.z - q.z) > 0.3 ? 0.35 : 1); ax += (dx / d) * k; ay += (dy / d) * k; f.z = clamp(f.z + sign(f.z - q.z || f.i - q.i) * dt * 0.16); }
      else if (!meal && f.mood === "cruise" && d < L * 1.8 && cos(q.a - f.a) > 0.2) { ax += cos(q.a) * 0.16; ay += sin(q.a) * 0.16; }
      if (q.mood === "bolt" && q.fright > 0.6 && d < L * 0.8 && f.fright < 0.2 && Math.random() < dt * 5 * (1.2 - f.bold)) bolt(f, q.x, q.y, 0.4);
    }
    // Banks: turn along them early instead of bumping into them.
    const m = L * 0.7, x0 = portrait ? -10 : w * 0.27, y0 = portrait ? h * 0.36 : -10;
    ax += pow(max(0, 1 - (f.x - x0) / m), 2) * 2.6 - pow(max(0, 1 - (w + 10 - f.x) / m), 2) * 2.6;
    ay += pow(max(0, 1 - (f.y - y0) / m), 2) * 2.6 - pow(max(0, 1 - (h + 10 - f.y) / m), 2) * 2.6;
    want = atan2(ay, ax);
    const off = turnTo(want - f.a), nimble = rate * (0.55 + 0.45 * clamp(f.v / L)) * sqrt(170 / L);
    f.turn += (clamp(off * 3.2, -nimble, nimble) - f.turn) * min(1, dt * (f.mood === "bolt" ? 14 : 5));
    f.a += f.turn * dt;
    // Swim like a carp: a few tail beats, then coast until the speed runs out.
    const goalV = pace * L;
    if (f.v < goalV * 0.72) f.push = true; else if (f.v > goalV * 1.18) f.push = false;
    f.v += f.push ? (goalV * 1.3 + 6 - f.v) * min(1, dt * 2.6) : -f.v * min(1, dt * (f.mood === "bolt" ? 1.7 : 0.75));
    f.amp += ((f.push ? 0.5 + 0.55 * clamp(f.v / L / 1.4) : 0.14) + abs(f.turn) * 0.05 - f.amp) * min(1, dt * 5);
    f.beat += dt * (2.2 + (f.push ? 4.4 : 1.2) + (f.v / L) * 5.2);
    f.fan += dt * (f.v < L * 0.16 ? 4.4 : 1.6);
    f.x += cos(f.a) * f.v * dt; f.y += sin(f.a) * f.v * dt;
    f.z += (clamp(f.zTo) - f.z) * min(1, dt * (meal ? 2.6 : 0.8));
    if (f.leap) {
      f.leap += dt / 0.85;
      if (f.leap >= 1) { f.leap = 0; splash(f.x, f.y, 1.5); alarm(f.x, f.y, L * 1.6, 0.35); }
    }
    // The body follows the head, and will only bend so far.
    const s = f.spine, gap = L * 0.068;
    s[0][0] = f.x; s[0][1] = f.y;
    let dir = f.a + PI;
    for (let k = 1; k < N; k++) {
      let a = atan2(s[k][1] - s[k - 1][1], s[k][0] - s[k - 1][0]);
      a = dir + clamp(turnTo(a - dir), -0.34, 0.34); dir = a;
      s[k][0] = s[k - 1][0] + cos(a) * gap; s[k][1] = s[k - 1][1] + sin(a) * gap;
    }
  }
  function splash(x, y, force) {
    ripple(x, y, force); ripple(x + 6, y + 3, force * 0.7);
    for (let i = 0; i < 26 * force; i++) spray.push({ x, y, a: roll(TAU), v: roll(30, 150) * force, t: time, l: roll(0.35, 0.8) });
  }

  function body(f) {
    // Bend the spine sideways with each tail beat, more toward the tail.
    const L = f.long, out = [];
    for (let k = 0; k < N; k++) {
      const s = k / (N - 1), p = f.spine[max(0, k - 1)], q = f.spine[min(N - 1, k + 1)], a = atan2(p[1] - q[1], p[0] - q[0]);
      const sway = L * (0.008 + 0.085 * s * s) * f.amp * sin(f.beat - s * 4.6);
      out.push({ x: f.spine[k][0] - sin(a) * sway, y: f.spine[k][1] + cos(a) * sway, a, s });
    }
    return out;
  }
  function hull(b, L, k = 1, dx = 0, dy = 0) {
    const left = [], right = [];
    for (const p of b) { const r = wide(p.s) * L * k; left.push([p.x - sin(p.a) * r + dx, p.y + cos(p.a) * r + dy]); right.unshift([p.x + sin(p.a) * r + dx, p.y - cos(p.a) * r + dy]); }
    const n = b[0], r = L * 0.03 * k;
    return [[n.x + cos(n.a) * r + dx, n.y + sin(n.a) * r + dy], ...left, ...right];
  }
  function paintFish(g, f) {
    const L = f.long, air = f.leap ? sin(f.leap * PI) : 0, b = body(f), deep = f.z * 0.62, tone = (c, k = 0) => css(mixC(mixC(c, [255, 255, 255], k), WATER, deep));
    const size = 1 + air * 0.32 - f.z * 0.12, at = (s) => b[clamp(Math.round(s * (N - 1)), 0, N - 1)];
    const lift = 9 + (1 - f.z) * 24 + air * 70;
    for (const [k, a] of [[1.28, 0.13], [0.98, 0.24]]) poly(g, hull(b, L, k, lift * 0.55, lift), `rgba(0,10,14,${a})`);
    g.save(); g.translate(f.x, f.y); g.scale(size, size); g.translate(-f.x, -f.y);
    const fin = css(mixC(mixC(f.kind.base, [255, 236, 214], 0.45), WATER, deep + 0.12), 0.74), ray = css(mixC(f.kind.base === INK ? [150, 140, 140] : [255, 250, 240], WATER, deep), 0.75);
    // Forked tail, trailing a little behind the last beat.
    const e = b[N - 1], lag = 0.34 * f.amp * sin(f.beat - 5.6), long = L * 0.2;
    for (const k of [1, -1]) {
      const a = e.a + PI + lag + k * 0.4, t = [e.x + cos(a) * long, e.y + sin(a) * long], m = e.a + PI + lag * 0.8;
      g.fillStyle = fin; g.beginPath(); g.moveTo(e.x + sin(e.a) * -k * L * 0.018, e.y + cos(e.a) * k * L * 0.018);
      g.quadraticCurveTo(e.x + cos(a + k * 0.34) * long * 0.6, e.y + sin(a + k * 0.34) * long * 0.6, t[0], t[1]);
      g.quadraticCurveTo(e.x + cos(a - k * 0.2) * long * 0.7, e.y + sin(a - k * 0.2) * long * 0.7, e.x + cos(m) * long * 0.48, e.y + sin(m) * long * 0.48); g.closePath(); g.fill();
      stroke(g, [[e.x, e.y], [lerp(e.x, t[0], 0.9), lerp(e.y, t[1], 0.9)]], 1.4, ray);
    }
    // Paired fins: spread to brake and hover, folded back at speed.
    const open = clamp(1.15 - f.v / L) * 0.75 + abs(f.turn) * 0.1;
    for (const [s, size2, base] of [[0.22, 0.17, 0.62], [0.54, 0.09, 0.42]]) {
      const p = at(s);
      for (const k of [1, -1]) {
        const a = p.a + PI + k * (base + open * 0.75 + 0.2 * sin(f.fan + (k > 0 ? 0 : 1.1)) * (0.4 + open)), r = wide(s) * L * 0.82, len = L * size2;
        const dirK = turnTo(a - p.a) > 0 ? 1 : -1, X = p.x - sin(p.a) * r * dirK, Y = p.y + cos(p.a) * r * dirK;
        g.fillStyle = fin; g.beginPath(); g.moveTo(X, Y);
        g.quadraticCurveTo(X + cos(a + dirK * 0.5) * len * 0.8, Y + sin(a + dirK * 0.5) * len * 0.8, X + cos(a) * len, Y + sin(a) * len);
        g.quadraticCurveTo(X + cos(a - dirK * 0.55) * len * 0.85, Y + sin(a - dirK * 0.55) * len * 0.85, X - cos(p.a) * len * 0.28, Y - sin(p.a) * len * 0.28); g.closePath(); g.fill();
        stroke(g, [[X, Y], [X + cos(a) * len * 0.86, Y + sin(a) * len * 0.86]], 1.3, ray);
      }
    }
    const shell = hull(b, L), dark = f.kind.base === INK ? 0.2 : 0.42;
    poly(g, shell, css(mixC(mixC(f.kind.base, [40, 34, 50], dark), WATER, deep)));
    g.save(); g.beginPath(); shell.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.clip();
    poly(g, hull(b, L, 0.84), tone(f.kind.base));
    for (const [c, s, side, rs, rw] of f.kind.spots) {
      const p = at(s), r = wide(s) * L;
      blob(g, p.x - sin(p.a) * r * side, p.y + cos(p.a) * r * side, rs * L, rw * r, tone(c), p.a);
      blob(g, p.x - sin(p.a) * r * side + cos(p.a) * rs * L * 0.6, p.y + cos(p.a) * r * side + sin(p.a) * rs * L * 0.6, rs * L * 0.5, rw * r * 0.62, tone(c), p.a + 0.4);
    }
    // Rows of scales catch the light, and the back shines where it is highest.
    for (let k = 4; k < N - 2; k++) { const p = b[k], r = wide(p.s) * L * 0.86; stroke(g, [[p.x - sin(p.a) * r - cos(p.a) * r * 0.3, p.y + cos(p.a) * r - sin(p.a) * r * 0.3], [p.x + cos(p.a) * 2, p.y + sin(p.a) * 2], [p.x + sin(p.a) * r - cos(p.a) * r * 0.3, p.y - cos(p.a) * r - sin(p.a) * r * 0.3]], 1.4, `rgba(20,16,30,${0.2 * (1 - f.z * 0.6)})`); }
    stroke(g, b.slice(1, N - 2).map((p) => [p.x + sin(p.a) * L * 0.02, p.y - cos(p.a) * L * 0.02]), L * 0.032, `rgba(255,255,255,${0.32 * (1 - f.z * 0.8)})`);
    g.restore();
    stroke(g, b.slice(5, 10).map((p) => [p.x, p.y]), 2.2, css(mixC(mixC(f.kind.base, [60, 40, 40], 0.45), WATER, deep), 0.9)); // dorsal fin, edge on
    const q = b[1];
    for (const k of [1, -1]) { const r = wide(0.08) * L * 0.86; blob(g, q.x - sin(q.a) * r * k, q.y + cos(q.a) * r * k, L * 0.013 + 0.9, L * 0.013 + 0.9, "#05070a"); }
    if (f.gulp > 0) { const n = b[0]; blob(g, n.x + cos(n.a) * L * 0.028, n.y + sin(n.a) * L * 0.028, L * 0.02 * f.gulp, L * 0.026 * f.gulp, "#180b0c", n.a); }
    g.restore();
  }

  const padArt = (p) =>
    sprite("pad" + p.i, p.r * 2.3, p.r * 2.3, (g, s) => {
      const c = s / 2, r = p.r, k = dice(p.i * 31 + 7), bronze = p.i % 4 === 3;
      g.translate(c, c);
      const rim = (scale) => { g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 60; i++) { const a = 0.17 + (i / 60) * (TAU - 0.34), d = r * scale * (1 + 0.022 * sin(a * 7 + p.i) + 0.012 * sin(a * 17)); g.lineTo(cos(a) * d, sin(a) * d); } g.closePath(); };
      rim(1); g.fillStyle = bronze ? "#7a4a35" : "#8fb872"; g.fill();
      rim(0.95); const f = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.05, 0, 0, r);
      f.addColorStop(0, bronze ? "#8a6a42" : "#7db06a"); f.addColorStop(0.5, bronze ? "#5d4a34" : "#3f7a4c"); f.addColorStop(1, bronze ? "#3b2d2a" : "#1d4d3c"); g.fillStyle = f; g.fill(); g.clip();
      for (let i = 0; i < 15; i++) { const a = 0.17 + ((i + 0.5) / 15) * (TAU - 0.34); stroke(g, [[0, 0], [cos(a) * r * 0.62, sin(a) * r * 0.62]], 1.7, "rgba(190,226,150,.5)"); for (const d of [-0.12, 0.12]) stroke(g, [[cos(a) * r * 0.6, sin(a) * r * 0.6], [cos(a + d) * r * 0.95, sin(a + d) * r * 0.95]], 1.3, "rgba(190,226,150,.34)"); }
      for (let i = 0; i < r / 6; i++) { const a = k(0.3, 6), d = k(0.15, 0.85) * r; blob(g, cos(a) * d, sin(a) * d, k(2, r * 0.13), k(1.5, r * 0.08), k() > 0.5 ? "rgba(20,50,30,.22)" : "rgba(170,210,130,.16)", k(3)); }
      blob(g, r * 0.32, -r * 0.24, 3.4, 3, "rgba(236,255,250,.95)"); blob(g, r * 0.4, -r * 0.12, 2, 2, "rgba(236,255,250,.8)");
    });
  const lotus = (bud) =>
    sprite("lotus" + bud, 200, 200, (g) => {
      g.translate(100, 112);
      const petal = (a, long, fat, c0, c1) => { g.save(); g.rotate(a); g.fillStyle = shade(g, 0, 0, 0, -long, [[0, c0], [0.55, c1], [1, "#ef6f9d"]]); g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(fat, -long * 0.2, fat * 0.8, -long * 0.72, 0, -long); g.bezierCurveTo(-fat * 0.8, -long * 0.72, -fat, -long * 0.2, 0, 6); g.fill(); g.strokeStyle = "rgba(196,64,116,.5)"; g.lineWidth = 2; g.stroke(); g.restore(); };
      if (bud) { for (const a of [-0.45, 0.45, -0.2, 0.2, 0]) petal(a, 84, 24, "#fff0f3", "#f9bfd0"); return; }
      for (let i = 0; i < 11; i++) petal((i / 11) * TAU + 0.1, 92, 23, "#f7c4d2", "#f4a5bf");
      for (let i = 0; i < 9; i++) petal((i / 9) * TAU + 0.4, 70, 21, "#fde4e8", "#f8bccd");
      for (let i = 0; i < 7; i++) petal((i / 7) * TAU, 48, 18, "#fff8f4", "#fcd6de");
      glow(g, 0, 0, 40, [255, 214, 90], 0.9); blob(g, 0, 0, 13, 13, "#f2c13c"); for (let i = 0; i < 12; i++) blob(g, cos(i) * 18, sin(i) * 18, 2.4, 2.4, "#ffe89a");
    });

  const bottom = () =>
    layer("pondfloor", (g) => {
      const f = g.createRadialGradient(w * 0.63, h * 0.5, 0, w * 0.63, h * 0.5, max(w, h) * 0.72);
      f.addColorStop(0, "#0a2e31"); f.addColorStop(0.5, "#08262b"); f.addColorStop(1, "#030f15");
      box(g, 0, 0, w, h, f);
      const r = dice(61), n = (w * h) / 1500;
      for (let i = 0; i < n; i++) {
        const x = r(w), y = r(h), a = pow(r(), 2) * 19 + 5, c = [[38, 74, 72], [52, 78, 66], [66, 72, 62], [28, 60, 66], [74, 66, 52]][floor(r(5))], k = r(0.6, 1.15), turn = r(3);
        blob(g, x + 2, y + 4, a, a * 0.7, "rgba(0,14,18,.34)", turn); blob(g, x, y, a, a * 0.7, css(c.map((v) => v * k), 0.5), turn); blob(g, x - a * 0.2, y - a * 0.24, a * 0.55, a * 0.3, css(c.map((v) => v * 1.7 * k), 0.24), turn);
      }
      for (let i = 0; i < n / 26; i++) { const x = r(w), y = r(h), a = r(TAU); g.strokeStyle = "rgba(60,110,72,.36)"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(a) * 20, y + sin(a) * 20, x + cos(a + 0.6) * 44, y + sin(a + 0.6) * 44); g.stroke(); }
    });

  scenes.push({
    name: "Koi pond", hint: "Tap to feed them, hold still and they come to you", mode: 1, tint: [0.02, 0.1, 0.11], bloom: 0.8,
    line: () => h + 10, resize: start, enter() { if (!fish.length) start(); },
    // For the browser console and tests.
    get state() { return { fish, food, pads }; },
    step(dt) {
      for (const f of fish) live(f, dt);
      for (const p of food) if (time - p.t > p.sink) p.z = min(1, p.z + dt * 0.12);
      food = food.filter((p) => time - p.t < 26); silt = silt.filter((q) => time - q.t < 1.8); spray = spray.filter((q) => time - q.t < q.l);
      for (const p of pads) {
        let ax = (p.hx + sin(time * 0.31 + p.p) * 5 - p.x) * 1.5, ay = (p.hy + cos(time * 0.27 + p.p) * 4 - p.y) * 1.5;
        for (const q of rings) { const d = hypot(p.x - q.x, p.y - q.y) + 1, front = d - (time - q.t) * 110; if (abs(front) < 26) { const k = (q.size * 46 * exp(-(time - q.t))) / d; ax += (p.x - q.x) * k; ay += (p.y - q.y) * k; } }
        if (pointer && time - pointer.t < 0.15 && hypot(pointer.x - p.x, pointer.y - p.y) < p.r) { ax += clamp(pointer.vx, -500, 500) * 0.7; ay += clamp(pointer.vy, -500, 500) * 0.7; }
        p.vx = (p.vx + ax * dt) * exp(-dt * 1.5); p.vy = (p.vy + ay * dt) * exp(-dt * 1.5); p.x += p.vx * dt; p.y += p.vy * dt; p.a += (p.vx * 0.0016 + sin(time * 0.2 + p.p) * 0.004) * dt * 6;
      }
      if (rainfall > 0.3 && Math.random() < dt * 9) ripple(roll(w), roll(h), roll(0.15, 0.4));
    },
    paint() {
      lay(bottom());
      for (const q of silt) { const a = time - q.t; blob(G, q.x, q.y, 9 + a * 24, 7 + a * 18, `rgba(120,116,84,${0.24 * (1 - a / 1.8)})`); }
      const order = [...fish].sort((a, b) => b.z - (b.leap ? 9 : 0) - (a.z - (a.leap ? 9 : 0)));
      for (const p of food) if (p.z > 0.15 && p.t < time) blob(G, p.x, p.y, 3.4, 3.4, css(mixC([214, 150, 70], WATER, p.z * 0.6)));
      for (const f of order) if (!f.leap) paintFish(G, f);
      for (const p of pads) blob(G, p.x + 9, p.y + 17, p.r * 1.02, p.r, "rgba(0,12,16,.36)");
      for (const p of pads) {
        const s = p.r * 1.15;
        O.save(); O.translate(p.x, p.y); O.rotate(p.a); O.drawImage(padArt(p), -s, -s, s * 2, s * 2); O.restore();
        if (p.bloom) { const k = p.r * (p.bloom === 2 ? 0.8 : 0.72) * (1 + 0.02 * sin(time + p.p)); O.save(); O.translate(p.x - p.r * 0.12, p.y - p.r * 0.1); O.rotate(sin(time * 0.4 + p.p) * 0.05); O.drawImage(lotus(p.bloom === 2), -k, -k, k * 2, k * 2); O.restore(); }
      }
      for (const f of order) if (f.leap) paintFish(O, f);
      for (const p of food) if (p.z <= 0.15 && p.t < time) { blob(O, p.x, p.y, 3, 3, "#e8a850"); R.stamp(p.x, p.y, "o", 255, 196, 104); }
      for (const q of spray) { const a = time - q.t; R.stamp(q.x + cos(q.a) * q.v * a, q.y + sin(q.a) * q.v * a - 60 * a * (q.l - a) * 2, a < q.l * 0.5 ? "o" : ".", 200, 240, 240); }
      rain(time);
    },
    tap(x, y) {
      const hit = fish.find((f) => f.spine.some((p) => hypot(p[0] - x, p[1] - y) < f.long * 0.1 + 8));
      if (hit) { splash(x, y, 0.6); bolt(hit, x, y, 1); alarm(x, y, hit.long * 1.7, 0.6); }
      else feed(x, y, 18);
    },
    drag(x, y) { feed(x, y, 1); },
    move(x, y, speed) { if (speed > 40 && (!rings.length || time - rings.at(-1).t > 0.13)) ripple(x, y, clamp(speed / 2200, 0.1, 0.4)); },
  });
})();
