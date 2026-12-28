// A ramen stall in the rain. Order a bowl and the cook gets to work.
(() => {
  const FONT = '"Hiragino Kaku Gothic StdN","Hiragino Sans","Yu Gothic","Noto Sans CJK JP","Noto Sans JP",sans-serif';
  let order = null, orders = 0, lanterns = [], cloth = [], steam = [], walkers = [], cat = { x: 0, happy: 0 }, sign = 1;
  const wet = { on: true };
  const M = () => { const half = portrait ? w * 0.44 : min(w * 0.235, S * 0.62), c = w * (portrait ? 0.53 : 0.725), top = line - S * (portrait ? 0.86 : 0.93), counter = line - S * 0.27; return { half, c, top, counter, u: half / 100, l: c - half, r: c + half, cloth: top + S * 0.255 }; };

  const street = () => layer("ramenstreet", (g) => {
    box(g, 0, 0, w, line, shade(g, 0, 0, 0, line, [[0, "#050716"], [0.6, "#13102c"], [1, "#2a1634"]]));
    const neon = [[255, 190, 110], [120, 190, 255], [255, 110, 170], [255, 226, 180]];
    for (const q of city(g, dice(52), { base: line, low: S * 0.55, high: S * 1.3, thin: 40, wide: 96, body: [15, 14, 32], lamps: neon, lit: 0.24, cell: 12 })) pane(g, { ...q, k: q.k * 0.6 });
    for (const q of city(g, dice(19), { base: line, low: S * 0.24, high: S * 0.62, thin: 50, wide: 120, body: [12, 11, 26], lamps: neon, lit: 0.3, cell: 14 })) pane(g, { ...q, k: q.k * 0.8 });
    box(g, 0, line - S * 0.3, w, S * 0.3, shade(g, 0, line - S * 0.3, 0, line, [[0, "rgba(255,90,120,0)"], [1, "rgba(255,110,110,.14)"]]));
    // Utility pole and sagging wires.
    const x = w * (portrait ? 0.05 : 0.44); box(g, x, line - S * 1.12, 8, S * 1.12, shade(g, x, 0, x + 8, 0, [[0, "#6d668a"], [1, "#1c1930"]]));
    for (let i = 0; i < 3; i++) { const v = line - S * (1.06 - i * 0.055); box(g, x - 26, v, 60, 4, "#544d70"); g.strokeStyle = "rgba(120,112,160,.7)"; g.lineWidth = 1.6; for (const e of [-w * 0.4, w * 1.4]) { g.beginPath(); g.moveTo(x, v); g.quadraticCurveTo((x + e) / 2, v + S * (0.16 + i * 0.03), e, v - S * 0.05); g.stroke(); } }
    box(g, x + 9, line - S * 0.86, 22, 40, "#3a3552");
  });
  function neonSign(g, x, y, text, c, size, on) {
    const n = text.length, a = size * 1.5, b = size * (n * 1.12 + 0.5);
    box(g, x - a / 2, y, a, b, css(c.map((v) => v * 0.16))); g.strokeStyle = css(c, 0.4 + on * 0.6); g.lineWidth = 2.6; g.strokeRect(x - a / 2, y, a, b); glow(g, x, y + b / 2, b * 0.8, c, 0.24 * on);
    g.fillStyle = css(mixC(c, [255, 255, 255], 0.4), 0.35 + on * 0.65); g.font = `900 ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; for (let i = 0; i < n; i++) g.fillText(text[i], x, y + size * (0.82 + i * 1.12));
  }
  const stall = () => layer("ramenstall", (g) => {
    const { half, c, top, counter, u, l, r, cloth } = M(), k = dice(12);
    // Inside: warm plaster, shelves, menu slips.
    const f = g.createRadialGradient(c, cloth + S * 0.12, 10, c, counter - S * 0.1, half * 1.15); f.addColorStop(0, "#8a4c1e"); f.addColorStop(0.45, "#54290f"); f.addColorStop(1, "#1f0e09"); box(g, l, top + S * 0.1, half * 2, line - top - S * 0.1, f);
    for (let i = 0; i < 11; i++) box(g, l + i * half * 0.2, cloth, 2, counter - cloth, "rgba(40,16,8,.34)");
    const shelf = counter - S * 0.2; box(g, l + u * 6, shelf, half * 2 - u * 12, 6, "#c98a48"); box(g, l + u * 6, shelf + 6, half * 2 - u * 12, 5, "#2a120b");
    for (let i = 0; i < 15; i++) { const x = l + u * (14 + i * 12.4); if (abs(x - c) < u * 44) continue; if (i % 5 === 2) { for (let j = 0; j < 4; j++) { poly(g, [[x - 11, shelf - 6 - j * 7], [x + 11, shelf - 6 - j * 7], [x + 6, shelf - j * 7], [x - 6, shelf - j * 7]], j % 2 ? "#e9dcc6" : "#b7382c"); } } else { const q = [["#3f7d54", 34], ["#7c2f26", 30], ["#d8b26a", 26], ["#33576f", 36]][i % 4], a = S * 0.013 + 4; box(g, x - a, shelf - q[1] * S / 560, a * 2, q[1] * S / 560, q[0]); box(g, x - a * 0.4, shelf - (q[1] + 10) * S / 560, a * 0.8, 11, q[0]); box(g, x - a, shelf - q[1] * 0.62 * S / 560, a * 2, 8, "#efe2c8"); } }
    // A dark kitchen doorway behind the cook, so he stands out.
    box(g, c - u * 38, cloth, u * 76, counter - cloth, shade(g, 0, cloth, 0, counter, [[0, "#140a0c"], [1, "#2a130c"]])); for (const x of [c - u * 38, c + u * 36]) box(g, x, cloth, u * 2, counter - cloth, "#a86a34");
    // Posts, tiled roof and the big sign.
    for (const x of [l - 7, r - 7]) box(g, x, top + S * 0.05, 14, line - top - S * 0.05, shade(g, x, 0, x + 14, 0, [[0, "#a4642f"], [0.5, "#5e3219"], [1, "#27120b"]]));
    const e = half * 0.17, ry = top + S * 0.085;
    g.fillStyle = shade(g, 0, top - S * 0.05, 0, ry, [[0, "#38415f"], [1, "#171a2e"]]); g.beginPath(); g.moveTo(l - e, ry); g.quadraticCurveTo(l + half * 0.04, ry - S * 0.03, l + half * 0.12, top - S * 0.05); g.lineTo(r - half * 0.12, top - S * 0.05); g.quadraticCurveTo(r - half * 0.04, ry - S * 0.03, r + e, ry); g.fill();
    for (let i = 0; i <= 34; i++) { const q = i / 34, x0 = lerp(l + half * 0.12, r - half * 0.12, q), x1 = lerp(l - e, r + e, q); stroke(g, [[x0, top - S * 0.05], [lerp(x0, x1, 0.45), top + S * 0.03], [x1, ry]], 2.6, i % 2 ? "#58678e" : "#0e1020"); }
    box(g, l + half * 0.1, top - S * 0.062, half * 1.8, 9, "#6c7aa2"); box(g, l - e, ry, half * 2 + e * 2, 7, "#d08a48"); box(g, l - e, ry + 7, half * 2 + e * 2, 5, "#2c140c");
    // Counter with wood grain, and tiles underneath.
    box(g, l - 12, counter, half * 2 + 24, S * 0.03, shade(g, 0, counter, 0, counter + S * 0.03, [[0, "#f3b767"], [0.35, "#b87434"], [1, "#4e2814"]]));
    box(g, l, counter + S * 0.03, half * 2, line - counter - S * 0.03, shade(g, 0, counter, 0, line, [[0, "#1c0d0a"], [0.3, "#4a2210"], [1, "#1c0c08"]])); for (let x = l; x < r; x += u * 9) box(g, x, counter + S * 0.03, 2.4, line - counter, "rgba(14,6,4,.7)");
    for (let i = 0; i < 40; i++) { const x = k(l, r); box(g, x, counter + S * 0.05 + k(S * 0.17), 1.8, k(8, 30), "rgba(220,140,70,.18)"); }
    box(g, 0, line - 4, w, 6, "#2b2438");
  });
  function curtain(g, t) {
    const { half, u, l, cloth: y } = M(), n = 5, a = (half * 2 - u * 8) / n, long = S * 0.112, text = "ラーメン屋";
    for (let i = 0; i < n; i++) {
      const x = l + u * 4 + i * a, s = cloth[i].a;
      g.save(); g.translate(x + a / 2, y); g.transform(1, 0, -s * 0.9, 1 - abs(s) * 0.18, 0, 0);
      g.fillStyle = shade(g, -a / 2, 0, a / 2, 0, [[0, "#3c0a10"], [0.2, "#9c1f22"], [0.5, "#7d1718"], [0.8, "#a82726"], [1, "#340a0e"]]); g.beginPath(); g.moveTo(-a / 2 + 2, 0); g.lineTo(a / 2 - 2, 0); const f = sin(t * 1.6 + i) * 3; g.lineTo(a / 2 - 3, long + f); g.quadraticCurveTo(0, long + 7 - f, -a / 2 + 3, long); g.fill();
      g.fillStyle = "#ffeccc"; g.font = `900 ${min(a * 0.62, long * 0.72)}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text[i], 0, long * 0.5); g.restore();
    }
    box(g, l - 4, y - 5, half * 2 + 8, 7, "#7a4522");
  }
  function cook(g, t) {
    const { c, counter, half } = M(), s = S / 430, age = order ? t - order.t : 99, busy = age < 3, x = c + (busy ? lerp(0, -half * 0.2, smooth(0, 0.5, age) * (1 - smooth(2.3, 2.9, age))) : sin(t * 0.4) * 14), y = counter, lift = busy ? abs(sin(age * 5.2)) : 0;
    g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = "round";
    g.fillStyle = shade(g, -50, 0, 50, 0, [[0, "#cfc4b2"], [0.45, "#9d9080"], [1, "#4a4038"]]); g.beginPath(); g.moveTo(-50, 4); g.quadraticCurveTo(-52, -62, -20, -72); g.lineTo(20, -72); g.quadraticCurveTo(52, -62, 50, 4); g.fill();
    poly(g, [[-13, -73], [13, -73], [0, -42]], "#c3917a"); stroke(g, [[-15, -73], [3, -38]], 5, "#24324c"); stroke(g, [[15, -73], [-4, -38]], 5, "#24324c"); box(g, -32, -26, 64, 32, "#27365a"); stroke(g, [[-32, -26], [32, -26]], 4, "#5b74a8");
    const skin = "#d99a6c"; box(g, -9, -84, 18, 16, "#c48c68"); blob(g, 0, -101, 21, 24, skin); blob(g, -21, -99, 4.4, 6, skin); blob(g, 21, -99, 4.4, 6, "#c48c68"); blob(g, 7, -98, 15, 20, "rgba(150,80,50,.18)");
    g.fillStyle = "#f6f1e6"; g.beginPath(); g.moveTo(-23, -106); g.quadraticCurveTo(-24, -130, 0, -131); g.quadraticCurveTo(24, -130, 23, -106); g.quadraticCurveTo(0, -114, -23, -106); g.fill(); box(g, -23, -112, 46, 8, "#c23530"); blob(g, 0, -108, 5, 4, "#fff");
    const joy = order && age > 3 && age < 6; for (const k of [-1, 1]) { if (joy || t % 4.7 < 0.14) stroke(g, [[k * 8 - 4, -98], [k * 8, -101], [k * 8 + 4, -98]], 2.4, "#2a1710"); else blob(g, k * 8 + (busy ? -2 : 0), -98, 2.5, 3.4, "#23130e"); stroke(g, [[k * 8 - 5, -104 - (joy ? 2 : 0)], [k * 8 + 5, -105]], 2.6, "#3a2318"); }
    g.strokeStyle = "#8b3d30"; g.lineWidth = 2.6; g.beginPath(); g.arc(0, joy ? -92 : -89, joy ? 7 : 5, 0.3, PI - 0.3); g.stroke();
    const arm = (k, hx, hy) => { stroke(g, [[k * 40, -54], [k * 56, -30], [hx, hy]], 18, "#b3a692"); stroke(g, [[lerp(k * 56, hx, 0.5), lerp(-30, hy, 0.5)], [hx, hy]], 12, skin); blob(g, hx, hy, 8, 8, skin); };
    arm(1, 34, -12); if (busy) { arm(-1, -72, -34 - lift * 34); stroke(g, [[-72, -34 - lift * 34], [-104, -26 - lift * 34]], 4, "#6b4a30"); g.strokeStyle = "#cfd4dc"; g.lineWidth = 3; g.beginPath(); g.arc(-114, -20 - lift * 34, 13, 0, PI); g.stroke(); for (let i = -2; i <= 2; i++) stroke(g, [[-114 + i * 4.5, -14 - lift * 34], [-114 + i * 5 + sin(age * 9 + i) * 3, 2]], 3, "#ffe08a"); } else arm(-1, -34, -12);
    g.restore();
  }
  function bowl(g, x, y, s, fresh) {
    g.save(); g.translate(x, y); g.scale(s, s);
    glow(g, 0, -20, 70, [255, 190, 110], fresh ? 0.4 : 0.12);
    g.fillStyle = shade(g, -34, 0, 34, 0, [[0, "#f6efe2"], [0.45, "#d7c9b4"], [1, "#6e5c4e"]]); g.beginPath(); g.moveTo(-35, -25); g.quadraticCurveTo(-30, 0, -13, 0); g.lineTo(13, 0); g.quadraticCurveTo(30, 0, 35, -25); g.fill(); stroke(g, [[-33, -19], [33, -19]], 3.4, "#c23530");
    blob(g, 0, -25, 35, 8, "#f8f1e4"); blob(g, 0, -25, 31, 6.4, "#c8742a"); for (let i = 0; i < 6; i++) { g.strokeStyle = "#ffdf8e"; g.lineWidth = 2; g.beginPath(); g.ellipse(-6 + i * 2, -25 + (i % 3) - 1, 18 - i * 2, 4, 0.1 * i, 0.3, 4.6); g.stroke(); }
    blob(g, 13, -28, 10, 6, "#e9a184", 0.2); blob(g, 13, -28, 5, 3, "#f8d2bd"); blob(g, -11, -29, 7, 6, "#fff6e4"); blob(g, -11, -29, 3.6, 3.2, "#ffa632"); poly(g, [[-26, -27], [-20, -46], [-9, -44], [-15, -26]], "#143528"); for (let i = 0; i < 6; i++) blob(g, 1 + i * 2.6 - 6, -26 + (i % 2) * 3, 1.8, 1.8, "#7fd06a");
    stroke(g, [[22, -30], [48, -48]], 3, "#8b4b28"); stroke(g, [[25, -28], [51, -44]], 3, "#a65c32"); g.restore();
  }
  function person(g, p, t) {
    const s = (S / 560) * 0.95, y = line - 3, step = sin(t * 5.6 * p.k + p.p), b = abs(cos(t * 5.6 * p.k + p.p)) * 3;
    g.save(); g.translate(p.x, y - b * s); g.scale(s * p.d, s); g.lineCap = "round";
    for (const k of [1, -1]) stroke(g, [[0, -62], [k * step * 12, -32], [k * step * 20 - 4, b]], 11, k > 0 ? "#1a1c30" : "#10111f");
    g.fillStyle = shade(g, -20, 0, 20, 0, [[0, css(p.c.map((v) => v * 0.5))], [1, css(p.c)]]); g.beginPath(); g.moveTo(-17, -56); g.quadraticCurveTo(-20, -112, -8, -120); g.lineTo(9, -120); g.quadraticCurveTo(20, -108, 18, -54); g.fill();
    blob(g, 2, -132, 11, 13, "#d8a27c"); g.fillStyle = "#1a1216"; g.beginPath(); g.arc(0, -135, 13, PI * 0.72, TAU - 0.3); g.fill(); stroke(g, [[8, -106], [19, -88], [17, -112]], 8, css(p.c.map((v) => v * 0.8)));
    if (rainfall > 0.15) { stroke(g, [[17, -104], [13, -186]], 3, "#b9bfd2"); g.fillStyle = shade(g, -52, -200, 60, -160, [[0, css(p.u.map((v) => v * 0.5))], [0.6, css(p.u)], [1, css(p.u.map((v) => v * 0.6))]]); g.beginPath(); g.moveTo(-48, -158); g.quadraticCurveTo(-40, -200, 12, -202); g.quadraticCurveTo(64, -200, 72, -158); for (let i = 0; i < 4; i++) g.quadraticCurveTo(57 - i * 30, -170, 42 - i * 30, -158); g.fill(); for (const q of [-18, 12, 42]) stroke(g, [[12, -202], [q, -160]], 1.4, "rgba(10,10,24,.5)"); }
    g.restore();
  }
  function kitty(g, x, t, up) {
    const s = S / 400, y = line - 4; g.save(); g.translate(x, y - up * 26 * s); g.scale(s, s); g.lineCap = "round";
    const tail = sin(t * 2) * 5; g.strokeStyle = "#e8e2da"; g.lineWidth = 5; g.beginPath(); g.moveTo(10, -4); g.quadraticCurveTo(26, -6, 23 + tail, -26); g.stroke();
    g.fillStyle = "#f3eee6"; g.beginPath(); g.moveTo(-11, 0); g.quadraticCurveTo(-13, -22, 0, -27); g.quadraticCurveTo(14, -22, 12, 0); g.fill(); blob(g, 6, -12, 6, 8, "#df8f45"); blob(g, 0, -32, 11.5, 10, "#f7f2ea"); poly(g, [[-11, -35], [-10, -48], [-2, -41]], "#34302f"); poly(g, [[11, -35], [10, -48], [2, -41]], "#df8f45");
    for (const k of [-1, 1]) cat.happy > 0 ? stroke(g, [[k * 5 - 3, -32], [k * 5, -35], [k * 5 + 3, -32]], 2, "#241a16") : blob(g, k * 5 - 1, -33, 2, t % 4.1 < 0.14 ? 0.4 : 3, "#1b1714"); blob(g, 0, -29, 1.6, 1.2, "#d06a66"); g.restore();
  }

  scenes.push({
    name: "Ramen", hint: "Order a bowl, brush the curtain, pet the cat", mode: 0, tint: [0.018, 0.018, 0.05], bloom: 1.15, smear: 50, shine: 1.25, mirror: 0.72, wet,
    resize() {
      const { l, r, cloth: y, half } = M(); lanterns = [l - half * 0.09, r + half * 0.09].map((x) => ({ x, y: y - S * 0.15, swing: new Swing(20) })); cloth = Array.from({ length: 5 }, () => new Swing(S * 0.07));
      steam = []; order = null; cat.x = r - half * 0.12; const col = [[196, 160, 92], [92, 120, 170], [170, 80, 90]], um = [[216, 70, 80], [240, 226, 190], [110, 160, 230]];
      walkers = Array.from({ length: portrait ? 2 : 3 }, (_, i) => ({ x: w * (0.1 + i * 0.36), d: i % 2 ? -1 : 1, v: roll(34, 52), k: roll(0.9, 1.1), p: roll(TAU), c: col[i], u: um[i] }));
    },
    enter() { order = null; },
    step(dt) {
      const { c, half, counter, l, cloth: y, u } = M(), a = (half * 2 - u * 8) / 5;
      cloth.forEach((q, i) => q.step(dt, (noise(time * 0.7, i * 3) - 0.5) * 2.4, l + u * 4 + (i + 0.5) * a, y)); for (const q of lanterns) q.swing.step(dt, (noise(time * 0.5, q.x) - 0.5) * 1.6, q.x, q.y);
      const age = order ? time - order.t : 99, pot = c - half * 0.62, busy = age < 3;
      if (Math.random() < dt * (busy ? 34 : 12)) steam.push({ x: pot + roll(-14, 14), y: counter - S * 0.115, t: time, p: roll(TAU), k: busy ? 1.3 : 0.9 });
      if (order && age > 3 && age < 15 && Math.random() < dt * 14) steam.push({ x: order.x + roll(-12, 12), y: counter - S * 0.06, t: time, p: roll(TAU), k: 0.7 });
      steam = steam.filter((s) => time - s.t < 2.6);
      if (order && age > 16) order = null;
      if (order && age > 3 && !order.rung) { order.rung = true; cat.happy = 5; }
      cat.happy = max(0, cat.happy - dt); const to = order && age > 2 ? clamp(order.x + 60, l + 40, c + half * 1.05) : c + half * 0.88; cat.x += clamp(to - cat.x, -dt * 90, dt * 90); cat.walk = abs(to - cat.x) > 4;
      for (const p of walkers) { p.x += p.d * p.v * dt; if (p.x < -90) p.x = w + 80; if (p.x > w + 90) p.x = -80; if (rainfall > 0.2 && Math.random() < dt * 3) ripple(p.x, line + roll(6, 26), 0.35); }
      sign = noise(time * 6) > 0.12 ? 1 : 0.35;
      if (rainfall > 0.2 && Math.random() < dt * 26) ripple(roll(w), roll(line + 4, h), roll(0.15, 0.45));
    },
    paint(t) {
      const { c, half, counter, l, r, top, u } = M(), s = S / 560;
      lay(street());
      if (!portrait) { neonSign(G, w * 0.4, line - S * 0.8, "居酒屋", [90, 214, 255], S * 0.062, 1); neonSign(G, r + half * 0.42, line - S * 0.98, "営業中", [255, 90, 160], S * 0.066, sign); neonSign(G, w * 0.05, line - S * 0.7, "カラオケ", [170, 120, 255], S * 0.055, 1); }
      const [far, near] = [walkers.slice(1), walkers.slice(0, 1)]; for (const p of far) person(G, p, t);
      glow(G, c, counter - S * 0.1, half * 2.1, [255, 140, 60], 0.1);
      lay(stall());
      for (let i = 0; i < 6; i++) { const x = l + u * (22 + i * 31); if (abs(x - c) < u * 24) continue; G.save(); G.translate(x, counter - S * 0.33); G.rotate(sin(t * 1.4 + i) * 0.03); box(G, -9 * s, 0, 18 * s, 66 * s, "#f0dcb0"); G.fillStyle = "#7c241c"; G.font = `800 ${15 * s}px ${FONT}`; G.textAlign = "center"; G.textBaseline = "middle"; ["味噌", "醤油", "豚骨", "餃子", "塩味", "麦酒"][i].split("").forEach((q, k) => G.fillText(q, 0, (20 + k * 24) * s)); G.restore(); }
      // Stockpot.
      const pot = c - half * 0.62, pw = S * 0.075; box(G, pot - pw, counter - S * 0.1, pw * 2, S * 0.1, shade(G, pot - pw, 0, pot + pw, 0, [[0, "#59606e"], [0.3, "#e2e7ee"], [0.6, "#8b93a2"], [1, "#2c303a"]])); blob(G, pot, counter - S * 0.1, pw, 7, "#3a2a1c"); blob(G, pot, counter - S * 0.1, pw * 0.88, 5, "#d89a4a"); glow(G, pot, counter, S * 0.1, [255, 110, 30], 0.35 + 0.1 * sin(t * 13));
      cook(G, t);
      const age = order ? t - order.t : 99; bowl(G, c + half * 0.56, counter, s * 0.92, false);
      if (order && age > 2.6) bowl(G, lerp(c, order.x, smooth(2.6, 3.3, age)), counter, s * 1.2, age > 3);
      const sw = half * 1.24, sh = S * 0.125, sy = top + S * 0.108; box(G, c - sw / 2, sy, sw, sh, "#1f0a0a"); G.strokeStyle = css([255, 90, 60], 0.5 + sign * 0.5); G.lineWidth = 4; G.strokeRect(c - sw / 2, sy, sw, sh); glow(G, c, sy + sh / 2, sw * 0.75, [255, 90, 50], 0.34 * sign, 0.6);
      G.fillStyle = css([255, 214, 130], 0.5 + 0.5 * sign); G.font = `900 ${sh * 0.82}px ${FONT}`; G.textAlign = "center"; G.textBaseline = "middle"; G.fillText("らーめん", c, sy + sh * 0.54);
      curtain(G, t);
      for (const q of steam) { const a = (t - q.t) / 2.6; blob(G, q.x + sin(q.p + a * 5) * 14 * (0.4 + a), q.y - a * S * 0.27 * q.k, 8 + a * 25, 7 + a * 19, `rgba(255,236,214,${0.1 * (1 - a) * min(1, a * 6)})`); }
      for (const q of lanterns) paperLantern(G, q.x, q.y, 14, S * 0.06, q.swing.a, { tall: 1.42, word: "酒" });
      for (const k of [-0.62, -0.2, 0.22, 0.64]) { const x = c + k * half, a = S * 0.05; for (const e of [-1, 1]) stroke(G, [[x + e * a * 0.5, line - S * 0.115], [x + e * a * 0.8, line - 2]], 4.4, "#6b3a1e"); stroke(G, [[x - a * 0.68, line - S * 0.05], [x + a * 0.68, line - S * 0.05]], 3, "#6b3a1e"); blob(G, x, line - S * 0.12, a, 8, "#e04a3c"); blob(G, x, line - S * 0.113, a, 7, "#7c1e1c"); }
      kitty(G, cat.x, t, cat.happy > 4 ? abs(sin(t * 8)) : cat.walk ? abs(sin(t * 9)) * 0.12 : 0);
      for (const p of near) person(G, p, t);
      if (order && age < 2.6) for (let i = 0; i < 3; i++) R.stamp(order.x + i * 9 - 9, counter - S * 0.03, age * 3 % 3 > i ? "o" : ".", 255, 226, 150);
      if (rainfall > 0.1) { // Water runs off the eaves.
        O.strokeStyle = `rgba(190,220,250,${0.5 * rainfall})`; O.lineWidth = 1.8; O.beginPath(); for (let i = 0; i < 26; i++) { const x = lerp(l - half * 0.16, r + half * 0.16, i / 25), a = (t * 1.7 + hash2(i, 2)) % 1, y = top + S * 0.1 + a * a * (line - top - S * 0.1); O.moveTo(x, y); O.lineTo(x, y + 14); } O.stroke();
      }
      rain(t, h);
    },
    tap(x, y) {
      const { c, half, l, r, cloth: v, counter } = M();
      if (y > line + 4) return ripple(x, y, 1.1);
      if (hypot(x - cat.x, y - line + 24) < 50) { cat.happy = 5; return; }
      const q = lanterns.find((k) => hypot(k.x - x, k.y + S * 0.1 - y) < S * 0.1); if (q) { q.swing.v += x < q.x ? 5 : -5; return; }
      if (x > l - 30 && x < r + 30) { if (y < v + S * 0.14 && y > v - 6) cloth.forEach((k, i) => (k.v += 5 * exp(-abs(i - ((x - l) / (half * 2)) * 5) * 0.8) * (x < c ? 1 : -1))); if (!order || time - order.t > 3.4) { orders++; order = { t: time, x: c + (x < c ? -0.33 : 0.32) * half }; } }
      else for (const p of walkers) if (abs(p.x - x) < 50) { p.d *= -1; }
    },
    move(x, y, speed) { if (y > line && speed > 50 && (!rings.length || time - rings.at(-1).t > 0.13)) ripple(x, y, 0.45); },
  });
})();
