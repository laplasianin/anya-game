// Глава 2. Университет: стройка под красной ручкой.
// У предметов есть слова. Любой цвет работает, но неверный по артиклю ручка зачёркивает, пишет верный и стирает краску. Верный держится.
// Немецкого знать не надо: ручка сама показывает ответ цветом и значком (der капля, die стрелка, das луч).
(() => {
  const K = Things.kit, KEYS = { blue: ['der', '#2f6fd8', '#1f4aa0'], red: ['die', '#d83a44', '#a02038'], yellow: ['das', '#e8a41c', '#94600c'] };
  const DER = { der: 'blue' }, DIE = { die: 'red' }, DAS = { das: 'yellow' }, RED = '#d4202c', right = o => o.word && Object.values(o.word)[0];
  const W = (word, noun, p = {}) => ({ word, noun, ...p });

  // ================= Свои предметы: стул, лампа, ложка, вилка, репа, фонарь, яйцо =================
  // Закон общий: синий — фонтан поднимает, красный — пружина подбрасывает, жёлтый — светлый диск держит.
  const LINE = '#2c1420', PAL = { '': ['#b8743c', '#e0a468', '#8a5230'], blue: ['#368ae0', '#9cdaff', '#2466c4'], red: ['#d4232f', '#ff8a78', '#a81528'], yellow: ['#f0ac24', '#ffe88a', '#c97a12'] };
  const poly = (g, p, c) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); };
  const rr = (g, x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); g.stroke(); };
  const el = (g, x, y, a, b, c, rot = 0) => { g.beginPath(); g.ellipse(x, y, a, b, rot, 0, 7); g.fillStyle = c; g.fill(); g.stroke(); };
  const shine = (g, x, y, w, h) => { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x, y, w, h); };
  const eyes = (g, x, y, mood) => { for (const d of [-6, 6]) { g.lineWidth = 1; if (mood === 'yellow') { g.beginPath(); g.arc(x + d, y + 1, 3, Math.PI, 0); g.stroke(); } else { el(g, x + d, y, 3.6, 4.4, '#fff'); g.fillStyle = LINE; g.beginPath(); g.arc(x + d + .8, y + .6, 1.8, 0, 7); g.fill(); } } g.lineWidth = 1.2; g.beginPath(); if (mood === 'blue') g.arc(x, y + 10, 3, Math.PI, 0); else g.arc(x, y + 6, 3.4, .2, 2.9); g.stroke(); };
  // (0, 0) — середина низа. H — высота, на которой стоят
  const ITEMS = {
    stuhl: { w: 40, h: 58, H: 28, draw(g, c, m) { for (const x of [-16, 11]) rr(g, x, -24, 5, 24, 1, c[2]); rr(g, -19, -58, 7, 36, 2, c[0]); rr(g, 12, -58, 7, 36, 2, c[0]); rr(g, -16, -56, 32, 22, 4, c[0]); shine(g, -12, -53, 24, 2); rr(g, -21, -28, 42, 7, 2, c[1]); eyes(g, 0, -47, m); } },
    lampe: { w: 36, h: 48, H: 46, z: .88, draw(g, c, m) { rr(g, -14, -6, 28, 6, 3, c[2]); rr(g, -2.5, -26, 5, 21, 1, c[2]); poly(g, [-10, -54, 10, -54, 21, -22, -21, -22], m === '' ? '#5aa88c' : c[0]); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(-7, -51); g.lineTo(-2, -51); g.lineTo(-9, -25); g.lineTo(-16, -25); g.fill(); eyes(g, 0, -37, m); } },
    loeffel: { w: 30, h: 50, H: 47, z: .84, draw(g, c, m) { const s = m === '' ? ['#a9b6c8', '#e4ecf6', '#74849c'] : c; rr(g, -3.5, -30, 7, 26, 3, s[2]); el(g, 0, -3, 12, 4, s[0]); el(g, 0, -41, 15, 17, s[0]); g.lineWidth = .8; el(g, 0, -40, 11, 13, s[1]); g.lineWidth = 1.5; eyes(g, 0, -43, m); } },
    gabel: { w: 30, h: 50, H: 47, z: .84, draw(g, c, m) { const s = m === '' ? ['#a9b6c8', '#e4ecf6', '#74849c'] : c; rr(g, -3.5, -24, 7, 21, 3, s[2]); el(g, 0, -3, 12, 4, s[0]); for (const x of [-14, -5, 4]) rr(g, x + .5, -58, 7, 20, 3, s[1]); rr(g, -15, -43, 30, 21, 8, s[0]); eyes(g, 0, -34, m); } },
    ruebe: { w: 46, h: 48, H: 32, draw(g, c, m) { const b = m === '' ? ['#e8c04c', '#f8e49a', '#b88424'] : c; for (const [x, r] of [[-9, -.5], [0, 0], [9, .5]]) el(g, x, -39, 4.5, 10, '#5cb048', r); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-4, -5, -23, -5, -23, -20); g.bezierCurveTo(-23, -36, 23, -36, 23, -20); g.bezierCurveTo(23, -5, 4, -5, 0, 0); g.fillStyle = b[0]; g.fill(); g.stroke(); g.fillStyle = b[1]; g.beginPath(); g.ellipse(-10, -24, 7, 4, -.4, 0, 7); g.fill(); eyes(g, 1, -21, m); } },
    licht: { w: 30, h: 50, H: 47, z: .82, draw(g, c, m) { const s = m === '' ? ['#3a7a78', '#ffe9a0', '#1f5a5e'] : c; rr(g, -11, -5, 22, 5, 2, s[2]); rr(g, -3, -24, 6, 20, 1, s[2]); poly(g, [-9, -24, 9, -24, 14, -50, -14, -50], s[1]); poly(g, [-17, -49, 17, -49, 7, -58, -7, -58], s[0]); eyes(g, 0, -38, m); } },
    ei: { w: 32, h: 48, H: 46, z: .92, draw(g, c, m) { const s = m === '' ? ['#fff2dc', '#ffffff', '#4a90a0'] : [c[0], c[1], c[2]]; poly(g, [-9, 0, 9, 0, 5, -9, -5, -9], s[2]); g.beginPath(); g.ellipse(0, -31, 15, 20, 0, 0, 7); g.fillStyle = s[0]; g.fill(); g.stroke(); g.fillStyle = s[1]; g.beginPath(); g.ellipse(-6, -41, 4, 6, .4, 0, 7); g.fill(); poly(g, [-16, -20, 16, -20, 11, -8, -11, -8], s[2]); eyes(g, 0, -33, m); } },
  };
  const canv = (w, h, f) => { const k = Sketch.mk(w * 2, h * 2), g = k.getContext('2d'); g.scale(2, 2); f(g); return k; };
  const FULL = 92, DISC = 42, SIDE = 34, DISC2 = 78; // свет — лесенка: вторая ступень по ходу мазка
  for (const [n, I] of Object.entries(ITEMS)) {
    const kind = 'ch2.' + n, w = I.w + 18, h = I.h + 16, pic = m => canv(w, h, g => { g.translate(w / 2, h - 3); g.strokeStyle = LINE; g.lineWidth = 1.5; g.lineJoin = 'round';
      if (m === 'red') { g.save(); g.lineWidth = 3; g.strokeStyle = '#6a4a5a'; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(i % 2 ? 11 : -11, -i * 1.9); g.stroke(); g.restore(); g.translate(0, -6); } const z = I.z || 1; g.scale(z, z); I.draw(g, PAL[m], m); });
    Art.add(kind, () => Sketch.art(pic(''), { px: 2, ax: w / 2, ay: h - 3, boil: 3, halo: 2, light: .05 }));
    for (const m of ['blue', 'red', 'yellow']) Art.add(kind + '.' + m, () => ({ ...Sketch.art(pic(m), { px: 2, ax: w / 2, ay: h - 3, halo: 2 }), ink: [] }));
    const toss = (o, s) => { const b = K.body(s); o.near = b && b.on && Math.abs(b.x - o.x) < 15 && Math.abs(b.y - o.y) < 5 ? (o.near || 0) + 1 : 0; if (o.near > 45) { o.near = 0; o.sqv = .12; K.push(s, b, 0, -8.2); K.puffs(s, o.x, o.y - 2, 5); } }; // встала вплотную — подсадит наверх
    const top = (o, y, x = {}) => ({ x: o.x - 25, y: o.y - y, w: 50, h: 6, one: 1, ...x });
    Things.def(kind, { w: I.w, h: I.h,
      blue: { enter(o) { o.my = { up: 0 }; K.sfx('splash'); }, leave(o) { o.oy = 0; }, solid: o => top(o, I.H + FULL * (o.my.up || 0)),
        update(o, s) { toss(o, s); const on = K.rides(o, s), m = o.my; m.up = K.toward(m.up, on ? 1 : .12, on ? .03 : .035); o.oy = -FULL * m.up; if (o.t % 5 === 0) K.drops(s, o.x + K.R(-14, 14), o.y - 3, 1, 1.6); if (o.t % 40 === 20) K.emit(s, o, 'wet', 60); },
        back(g, o, X, Y) { const h = FULL * (o.my.up || 0) + 8; g.fillStyle = '#2466c4'; g.beginPath(); g.moveTo(X - 19, Y); g.quadraticCurveTo(X - 9, Y - h * .4, X - 13, Y - h); g.lineTo(X + 13, Y - h); g.quadraticCurveTo(X + 9, Y - h * .4, X + 19, Y); g.fill(); g.fillStyle = '#5eb2f4'; g.fillRect(X - 9, Y - h, 18, h); g.fillStyle = '#eefaff'; for (let i = 0; i < 5; i++) { const v = (o.t * 2 + i * 17) % Math.max(9, h); g.fillRect(X - 8 + i * 4, Y - v, 1.6, 6); } for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(X - 18 + i * 9, Y - 1, 4 + Math.sin(o.t * .2 + i), 0, 7); g.fill(); } } },
      red: { enter(o) { o.my = {}; }, update: toss, solid: o => top(o, I.H, { bounce: 9.8 }) },
      yellow: { light: 120, solid: o => o.t > 12 ? [top(o, I.H), top(o, I.H + DISC), top(o, I.H + DISC2, { x: o.x + o.dir * SIDE - 22, w: 44 })] : top(o, I.H), update(o, s) { if (o.t % 34 === 0) K.sparks(s, o.x, o.y - I.H - DISC, 1); },
        front(g, o, X, Y) { for (const [n, dx, dy] of [[0, 0, DISC], [1, SIDE * o.dir, DISC2]]) { const k = Math.min(1, Math.max(0, (o.t - 8 - n * 7) / 14)), x = X + dx, y = Y - I.H - dy; if (!k) continue; g.fillStyle = 'rgba(255,214,70,.2)'; g.beginPath(); g.moveTo(X - 6, Y - I.H); g.lineTo(X + 6, Y - I.H); g.lineTo(x + 22 * k, y + 4); g.lineTo(x - 22 * k, y + 4); g.fill(); for (const [c, w, h, d] of [['#94500c', 24, 5.4, 3], ['#ffcf4a', 22.6, 4.4, 2], ['#fff4b0', 18, 2.4, 1]]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y + d, w * k, h, 0, 0, 7); g.fill(); } } } },
    });
  }
  // Сумка с ленивцем: любое дело начинает с паузы. Синий поднимает, красный подсаживает лапой через стену, жёлтый держит слова-ступени
  const DOZE = 64, TOP = 52, LIFT = 84, STEPS = [[-2, 104, 'К'], [46, 140, 'НАМ…']];
  { const w = 82, h = 84, FUR = ['#9a6c48', '#7a5034'], pic = (m, only) => canv(w, h, g => { const c = PAL[m]; g.translate(w / 2, h - 4); g.scale(.88, .88); g.strokeStyle = LINE; g.lineWidth = 1.7; g.lineJoin = g.lineCap = 'round';
      if (!only) { g.save(); g.lineWidth = 7; g.beginPath(); g.moveTo(-24, -28); g.bezierCurveTo(-40, -70, 40, -70, 24, -28); g.stroke(); g.lineWidth = 4; g.strokeStyle = c[2]; g.stroke(); g.restore(); }
      el(g, 0, -46, 23, 19, FUR[0]); el(g, 0, -43, 17, 13, '#f6e2b8'); for (const d of [-1, 1]) el(g, d * 8, -44, 7, 4.4, FUR[1], d * .45);
      for (const d of [-8, 8]) { if (m === '' || m === 'blue') { g.beginPath(); g.moveTo(d - 3.6, -44); g.quadraticCurveTo(d, -41, d + 3.6, -44); g.strokeStyle = '#fff6dc'; g.stroke(); g.strokeStyle = LINE; } else { el(g, d, -44.5, 4.2, 4.6, '#fff'); g.fillStyle = LINE; g.beginPath(); g.arc(d + 1, -44, 2, 0, 7); g.fill(); } }
      el(g, 0, -38, 4, 2.6, LINE); g.beginPath(); g.arc(0, -36.5, 5.5, .35, 2.8); g.stroke();
      if (only) g.clearRect(-28.8, -30.8, 57.6, 31.6); else { rr(g, -28, -30, 56, 30, 8, c[0]); rr(g, -28, -30, 56, 9, 4, c[1]); rr(g, -13, -17, 26, 12, 2, '#fffbe6'); g.fillStyle = LINE; g.font = Type.font(8.5, 'russo'); g.textAlign = 'center'; g.fillText('АНЯ', 0, -8); }
      for (const d of [-1, 1]) { rr(g, d * 20 - 5.5, -38, 11, 20, 5, FUR[0]); g.lineWidth = 2.4; for (const q of [-3.4, 0, 3.4]) { g.beginPath(); g.moveTo(d * 20 + q, -19); g.lineTo(d * 20 + q, -14); g.strokeStyle = LINE; g.stroke(); } g.lineWidth = 1.7; } });
    Art.add('ch2.tasche', () => Sketch.art(pic(''), { px: 2, ax: w / 2, ay: h - 4, boil: 3, halo: 3, light: .12 })); for (const m of ['blue', 'red', 'yellow']) Art.add('ch2.tasche.' + m, () => ({ ...Sketch.art(pic(m), { px: 2, ax: w / 2, ay: h - 4, halo: 2 }), ink: [] }));
    Art.add('ch2.tasche.head', () => ({ ...Sketch.art(pic('', 1), { px: 2, ax: w / 2, ay: h - 4, halo: 2 }), ink: [] })); // ленивец цветной и до мазка: его видно сразу, серая только сумка
    const top = (o, y, x = {}) => ({ x: o.x - 28, y: o.y - y, w: 56, h: 6, one: 1, ...x }), by = (o, s) => { const b = K.body(s); return b && Math.abs(b.x - o.x) < 36 && b.y > o.y - TOP - 8 && b.y < o.y + 4 ? b : null; };
    const wake = (o, s, line) => { if (o.t === DOZE) { shout(s, 'sloth', line, { x: o.x, y: o.y - TOP - 26 }, { top: 1 }); if (s.def.woke) s.def.woke(o, s); } return o.t > DOZE; };
    const dots = (g, o, X, Y) => { if (o.t >= DOZE) return; for (let i = 0; i < Math.min(3, Math.floor(o.t / 16)); i++) { g.fillStyle = '#fffdf4'; g.strokeStyle = LINE; g.lineWidth = 1.6; g.beginPath(); g.arc(X - 11 + i * 11, Y - TOP - 40, 4, 0, 7); g.fill(); g.stroke(); } };
    Things.def('ch2.tasche', { w: 56, h: 58,
      blue: { enter(o) { o.my = { up: 0 }; K.sfx('splash'); }, leave(o) { o.oy = 0; }, solid: o => top(o, TOP + LIFT * (o.my.up || 0)), front: dots,
        update(o, s) { if (!wake(o, s, 'Не… тону… Лень')) return; const b = by(o, s), on = K.rides(o, s), m = o.my; m.near = b && b.on && !on && b.y > o.y - 5 ? (m.near || 0) + 1 : 0; if (m.near > 45) { m.near = 0; K.push(s, b, 0, -8.6); } m.up = K.toward(m.up, on ? 1 : .1, .02); o.oy = -LIFT * m.up; if (o.t % 5 === 0) K.drops(s, o.x + K.R(-18, 18), o.y - 3, 1, 1.6); },
        back(g, o, X, Y) { const h = LIFT * (o.my.up || 0) + 6; g.fillStyle = '#2466c4'; g.fillRect(X - 17, Y - h, 34, h); g.fillStyle = '#5eb2f4'; g.fillRect(X - 11, Y - h, 22, h); g.fillStyle = '#eefaff'; for (let i = 0; i < 5; i++) { const v = (o.t + i * 17) % Math.max(9, h); g.fillRect(X - 10 + i * 4.6, Y - v, 1.6, 6); } for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(X - 22 + i * 9, Y - 1, 4 + Math.sin(o.t * .2 + i), 0, 7); g.fill(); } } },
      red: { enter(o) { o.my = { n: 0, hit: -99 }; }, solid: o => top(o, TOP),
        update(o, s) { if (!wake(o, s, 'Толкаю… Завтра… заметите')) return; const m = o.my, b = by(o, s); if (o.t - m.hit < 70) return; m.n = b && b.on ? m.n + 1 : Math.max(0, m.n - 2); if (m.n > 54) { m.n = 0; m.hit = o.t; o.sq = -.3; o.sqv = 0; K.push(s, b, 2.5, -10.6); K.sfx('bounce'); Play.shake(4); K.puffs(s, o.x, o.y - TOP, 7); s.fx(o.x, o.y - TOP - 10, { n: 14, c: 'red', kind: 'star', v: 3 }); } },
        front(g, o, X, Y) { dots(g, o, X, Y); if (o.t < DOZE) return; const m = o.my, f = o.t - m.hit, up = f < 26 ? 1 - f / 26 : 0, w = m.n / 54; if (!up && w < .05) return; const ex = X - 24 - w * 22 + up * 46, ey = Y - 34 + w * 26 - up * 62; g.lineCap = 'round'; for (const [q, c] of [[12, LINE], [9, '#9a6c48']]) { g.lineWidth = q; g.strokeStyle = c; g.beginPath(); g.moveTo(X - 18, Y - 32); g.quadraticCurveTo(X - 34 - w * 10 + up * 20, Y - 44, ex, ey); g.stroke(); } g.lineWidth = 2.4; g.strokeStyle = LINE; for (const q of [-4, 0, 4]) { g.beginPath(); g.moveTo(ex + q, ey); g.lineTo(ex + q + 3, ey - 9); g.stroke(); } } }, // замах длиннее броска: он же ленивец
      yellow: { light: 150, update(o, s) { if (wake(o, s, 'Второй глаз… вечером') && o.t % 30 === 0) K.sparks(s, o.x + 20, o.y - 100, 1); }, solid: o => [top(o, TOP), ...STEPS.filter((q, i) => o.t > DOZE + 10 + i * 22).map(([dx, y, w]) => top(o, y, { x: o.x + dx - 27, w: 54 }))],
        front(g, o, X, Y) { dots(g, o, X, Y); STEPS.forEach(([dx, dy, w], i) => { const k = clamp((o.t - DOZE - i * 22) / 14, 0, 1); if (!k) return; const x = X + dx, y = Y - dy; g.fillStyle = 'rgba(255,214,70,.2)'; g.beginPath(); g.moveTo(X - 10, Y - 42); g.lineTo(X + 10, Y - 42); g.lineTo(x + 27 * k, y + 16); g.lineTo(x - 27 * k, y + 16); g.fill(); g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = '#94500c'; g.lineWidth = 2; rr(g, -27, 0, 54, 18, 5, '#ffcf4a'); g.fillStyle = '#fff4b0'; g.fillRect(-23, 2, 46, 2); text(g, w, 0, 2, '#6a3208', { size: 13, face: 'russo', align: 'center' }); g.restore(); }); } } });
  }
  // Росток в кадке: дождь тянет стебель-лестницу, солнце раскрывает подсолнух-ступень
  Art.add('ch2.pot', () => Sketch.art(canv(52, 34, g => { g.translate(26, 32); g.strokeStyle = LINE; g.lineWidth = 1.5; el(g, -5, -24, 7, 3, '#8cd054', .5); el(g, 6, -26, 7, 3, '#52a83c', -.5); poly(g, [-18, -18, 18, -18, 13, 0, -13, 0], '#d8784c'); rr(g, -21, -21, 42, 6, 2, '#f09a68'); }), { px: 2, ax: 26, ay: 32, boil: 1, halo: 2 }));
  Things.def('ch2.pot', { w: 42, h: 26, nomix: 1, props: { nopaint: 1, still0: 1, grow: 0 },
    on: { wet(o) { o.goal = 116; o.sun = 0; }, light(o) { if (o.goal !== 40) { o.goal = 40; o.sun = 1; } } },
    always(o, s) { if (o.goal) o.grow = K.toward(o.grow, o.goal, 1.6); if (o.grow && o.grow < o.goal && o.t % 6 === 0) K.part(s, 'leaf', o.x + K.R(-12, 12), o.y - o.grow, { vy: -.5, vx: K.R(-1, 1), g: .05, life: 40, r: 3, c: '#8cd054' }); },
    solid: o => o.grow < 20 ? null : [{ x: o.x - 25, y: o.y - 16 - o.grow, w: 50, h: 6, one: 1 }, { x: o.x - 21, y: o.y - 20, w: 42, h: 5, one: 1 }, { x: o.x - 24, y: o.y - 16 - o.grow, w: 48, h: 16 + o.grow, one: 1, climb: 1 }] });
  function drawPot(g, o) {
    if (o.grow < 2) return; const y0 = o.y - 18, y1 = o.y - 16 - o.grow; g.lineCap = 'round'; for (const [w, c] of [[8, '#0e2e16'], [5, '#2f8030'], [1.6, '#8cd054']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); for (let y = y0; y > y1; y -= 6) g.lineTo(o.x + Math.sin(y * .09) * 2.6, y); g.lineTo(o.x, y1); g.stroke(); }
    g.lineWidth = 1.2; g.strokeStyle = '#0e2e16'; for (let y = y0 - 16, i = 0; y > y1 + 12; y -= 18, i++) el(g, o.x + (i % 2 ? 10 : -10), y, 9, 4, '#52a83c', i % 2 ? -.3 : .3);
    if (o.sun) { for (let i = 0; i < 12; i++) el(g, o.x + Math.cos(i * .524) * 19, y1 + 7 + Math.sin(i * .524) * 7, 7, 3.4, '#ffcf4a', i * .524); el(g, o.x, y1 + 6, 15, 6, '#8a5230'); } else { el(g, o.x - 13, y1 + 3, 14, 5, '#8cd054', .1); el(g, o.x + 13, y1 + 3, 14, 5, '#8cd054', -.1); }
  }
  // Слова на доске рисует сама доска; у предмета прозрачная картинка
  Art.add('ch2.void', () => ({ w: 1, h: 1, ax: .5, ay: .5, col: Sketch.mk(2, 2), ink: [] })); for (const k of ['blue', 'red', 'yellow']) Art.add('ch2.void.' + k, () => Art.get('ch2.void'));
  for (const [k, w] of [['ch2.ne', 56], ['ch2.zachet', 126]]) Things.def(k, { art: 'ch2.void', w, h: 34, anchor: 'air', nomix: 1, props: { still0: 1, nopaint: 1 }, blue: {}, red: {}, yellow: {} });
  // Нарисованная стена: карандашная штриховка с надписью. Держит, пока её не сотрут
  const scrib = (id, w, h, word) => Art.add(id, () => Sketch.art(canv(w, h, g => { g.fillStyle = '#f2d9a8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d89a58'; g.lineWidth = 2; for (let y = -w; y < h + w; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y - w * .6); g.stroke(); } g.strokeStyle = '#7a4428'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3); g.save(); g.translate(w / 2, h - 50); const many = Array.isArray(word); if (w < 60) g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = Type.font(w < 60 ? 17 : 25, 'russo'); g.lineWidth = 5; g.strokeStyle = '#f8ecd0'; if (many) g.font = Type.font(23, 'russo'); (many ? word : [word]).forEach((q, i) => { const y = many ? i * 32 - 50 : 0; g.strokeText(q, 0, y); g.fillStyle = '#7a2c3c'; g.fillText(q, 0, y); }); g.restore(); }), { px: 2, ax: 0, ay: 0 }));
  scrib('ch2.x.wall', 30, 160, 'СТЕНА'); scrib('ch2.x.shut', 130, 160, ['НЕ', 'ВХОДИТЬ', 'СЮДА']);

  // ================= Бирка со словом =================
  function icon(g, c, x, y) { g.fillStyle = '#fff'; g.beginPath(); if (c === 'blue') { g.moveTo(x, y - 5); g.quadraticCurveTo(x + 4, y, x + 3.4, y + 1.6); g.arc(x, y + 1.6, 3.4, 0, Math.PI); g.quadraticCurveTo(x - 4, y, x, y - 5); } else if (c === 'red') { for (const [a, b] of [[0, -5], [4.6, 0], [1.8, 0], [1.8, 4.6], [-1.8, 4.6], [-1.8, 0], [-4.6, 0]]) g.lineTo(x + a, y + b); } else { g.arc(x, y, 2.6, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * .785; g.moveTo(x + Math.cos(a) * 3.8, y + Math.sin(a) * 3.8); g.lineTo(x + Math.cos(a) * 5.4, y + Math.sin(a) * 5.4); } g.stroke(); return; } g.fill(); }
  const chip = (g, c, x, y, a = 1) => { const [w, col, dk] = KEYS[c]; g.save(); g.globalAlpha *= a; g.fillStyle = col; g.strokeStyle = dk; g.lineWidth = 1.2; g.beginPath(); g.roundRect(x, y, 38, 15, 4); g.fill(); g.stroke(); icon(g, c, x + 8, y + 7.5); text(g, w, x + 15, y + 1.5, '#fff', { size: 11.5 }); g.restore(); };
  const tagY = o => { const b = Things.box(o); return Math.max(o.s.camY + 22, b.y + (o.mix ? 0 : o.oy || 0) - 23) + (o.tagDy || 0); };
  const tagBox = (o, s) => { const w = 50 + Type.width(o.noun, 12), x0 = o.x + (o.tagDx || 0) - w / 2; return [Math.round(clamp(clamp(x0, s.cam + 4, s.cam + VW - w - 4), x0 - 24, x0 + 24)), Math.round(tagY(o)), w]; }, tagged = (o, s) => o.word && !o.nopaint && !o.gone && o.x > s.cam - 60 && o.x < s.cam + 540;
  // ================= Выкрики: один пузырь на экране, бирку не закрывает =================
  const shout = (s, who, str, at, o = {}) => s.shouts.push({ who, str, at, die: s.t + (o.die || 420), top: o.top });
  function voices(s) {
    const B = Talk.barks; if (B.length > 1) B.splice(B[0] === s.mainBark || B[0].t < 50 ? 1 : 0, 1);
    s.shouts = s.shouts.filter(q => q.die > s.t); let i = s.shouts.findIndex(q => q.top); if (i < 0 && !Talk.barks.length && s.t > (s.hush || 0)) i = 0; const q = s.shouts[i];
    if (q) { s.shouts.splice(i, 1); Talk.barks.length = 0; Talk.bark(q.who, q.str, q.at); if (q.top) s.mainBark = Talk.barks[0]; }
    const b = Talk.barks[0]; if (!b) return; s.hush = s.t + 14; const dr = s.things.find(o => o.kind === 'door' && o.color === 'red' && Math.abs(o.x - b.x) < 70); if (dr) b.up = Math.max(b.up, b.y - dr.y + 134); /* «БАХ!» видно под репликой */ const h = b.ls.length * 13 + 7; for (let n = 0; n < 3; n++) for (const o of s.things) if (tagged(o, s)) { const [x, y, w] = tagBox(o, s), X = clamp(b.x, s.cam + b.w / 2 + 4, s.cam + VW - b.w / 2 - 4), low = b.y - b.up - 8; if (X + b.w / 2 > x - 34 && X - b.w / 2 < x + w + 38 && low > y - 9 && low - h < y + 22) { if (y - 14 - h > s.camY + (Talk.on ? 90 : 4)) { b.up = b.y - y + 4; if (b.oy > y - 7 && b.oy - h < y + 20) b.oy = y - 7; } else { const L = x - b.w / 2 - 40, R = x + w + b.w / 2 + 44, a = L > s.cam + b.w / 2 + 4 && (X < x + w / 2 || R > s.cam + VW - b.w / 2 - 4) ? L : R; b.at = { x: a, y: b.y }; b.x = a; b.ox = undefined; } } }
  }
  function tag(g, o, s) {
    if (!tagged(o, s)) return; const r = right(o), [x, y, w] = tagBox(o, s), fix = o.fix || 0;
    g.save(); g.fillStyle = 'rgba(40,34,56,.2)'; g.fillRect(x + 1, y + 2, w, 19); g.fillStyle = '#fffdf4'; g.strokeStyle = o.locked ? KEYS[r][2] : '#3a3648'; g.lineWidth = o.locked ? 2 : 1.2; g.beginPath(); g.roundRect(x, y, w, 19, 4); g.fill(); g.stroke(); text(g, o.noun, x + 42, y + 2.5, '#2c2838', { size: 12 });
    if (fix > 0 && o.bad) { chip(g, o.bad, x + 2, y + 2, .55); g.strokeStyle = RED; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + 14); g.lineTo(x + 42 * Math.min(1, fix * 2.4), y + 14 - 9 * Math.min(1, fix * 2.4)); g.stroke(); if (fix > .45) { const k = Math.min(1, (fix - .45) * 2.4); g.save(); g.beginPath(); g.rect(x - 2, y - 19, 46 * k, 20); g.clip(); chip(g, r, x + 2, y - 16); g.restore(); } }
    else if (o.color) chip(g, o.color, x + 2, y + 2); else if (o.shown) { chip(g, r, x + 2, y + 2, .8); g.strokeStyle = RED; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 3, y + 18.5); g.quadraticCurveTo(x + 20, y + 21, x + 40, y + 18); g.stroke(); }
    else { g.strokeStyle = '#8a8498'; g.lineWidth = 1.4; g.setLineDash([3, 3]); g.strokeRect(x + 4, y + 4, 34, 11); g.setLineDash([]); }
    if (o.locked) { g.lineCap = g.lineJoin = 'round'; for (const [l, c] of [[6, '#fffdf4'], [2.8, '#2f9a4c']]) { g.lineWidth = l; g.strokeStyle = c; g.beginPath(); g.moveTo(x + w - 5, y + 1); g.lineTo(x + w - 1, y + 5); g.lineTo(x + w + 6, y - 5); g.stroke(); } }
    g.restore();
  }

  // ================= Красная ручка: живой противник =================
  // nap — висит экспонатом; idle — летает и следит; aim — пунктир; draw — чертит и стирает; fix — пишет верный артикль; ouch — сломалась о верный цвет; free — ведёт сцена
  const SHOUT = { bad: ['Falsch!', 'Noch einmal!', 'Nein!', 'Fast!', 'Aber nein!'], ok: ['Doch!', 'Я исключение! Меня не трогать!', 'Это не я! Это Dativ!', 'Stimmt!', 'Меня в словаре проверьте!'], n: 0, m: 0 }, RU = { 'Nein!': 'Нет!', 'Fast!': 'Почти!', 'Aber nein!': 'Да нет же!', 'Stimmt!': 'Верно!', 'Falsch!': 'Неверно!', 'Noch einmal!': 'Ещё раз!', 'Doch!': 'А вот и да!', 'Verb ans Ende!': 'Глагол в конец!' };
  const okLine = () => { const w = SHOUT.ok[SHOUT.m++ % 5]; if (w !== SHOUT.ok[4]) return w; if (seen('ch2.dict')) return okLine(); Save.data.seen['ch2.dict'] = 1; return w; }; // про словарь один раз за главу
  const de = w => { if (!RU[w] || Save.data.seen['ch2.ru.' + w]) return w; Save.data.seen['ch2.ru.' + w] = 1; return w + ' (' + RU[w] + ')'; }; // перевод один раз
  function quill(s, x, y, o = {}) { return s.pen = { x, y, a: 0, st: 'nap', t: 0, acc: 0, cool: 60, grace: 85, warn: 72, R: 26, hunt: 0, wait: 0, trail: [], home: [x, y], ink: 1, ...o }; }
  const say = (s, at, str) => shout(s, 'me', str, at, { die: 110 });
  const go = (p, st) => { p.st = st; p.t = 0; };
  const prey = (p, s) => { let b = null; for (const o of s.things) if (o.color && !o.nopen && !(o.locked && o.tried) && s.t - (o.pt || 0) > p.grace && Math.abs(o.x - Anya.x) < 330 && o.x > s.cam - 40 && o.x < s.cam + 520 && o.y > s.camY + 10 && o.y < s.camY + 300 && (!b || (o.pt || 0) < (b.pt || 0))) b = o; return b; };
  function aimAt(p, s, o) { const b = Things.box(o), cx = b.x + b.w / 2, cy = o.kind === 'paper' ? b.y + 5 : b.y + b.h * .55 + (o.mix ? 0 : o.oy || 0), R = b.w / 2 + p.R; p.o = o; p.him = 0; p.path = s.def.penPath && s.def.penPath(p, s, o) || [[cx + R, cy - 5], [cx - R, cy + 5]]; go(p, 'aim'); K.sfx('paper'); }
  function hunt(p, s) { p.o = null; p.him = 1; p.path = path0(p, s); go(p, 'aim'); K.sfx('paper'); }
  function path0(p, s) { if (s.def.huntPath) return s.def.huntPath(p, s); const y = Anya.y - 26; return [[Anya.x + 92, y - 4], [Anya.x - 92, y + 4]]; }
  const along = (P, d) => { for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= l || i === P.length - 1) { const k = clamp(l ? d / l : 1, 0, 1); return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]; } d -= l; } return P[0]; };
  const long = P => { let n = 0; for (let i = 1; i < P.length; i++) n += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return n; };
  function fly(p, x, y, a, k = .09, max = 7) { const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy) || 1, v = Math.min(max, d * k); p.x += dx / d * v; p.y += dy / d * v; p.a += (a - p.a) * .12; return d; }
  const SIGNS = [[206, 25, 68, 30], [2, 62, 46, 52]]; // объявления на стене ch2.wall.hall
  function perch(p, s, x) { // где висеть, чтобы ничего читаемого не закрыть
    const c = s.cam, y = s.camY + 74, B = s.def.signs ? [-1, 0, 1, 2, 3, 4].flatMap(n => SIGNS.map(([a, b, w, h]) => [a + n * 480 + c * .5, b, w, h])) : []; for (const o of s.things) if (tagged(o, s)) { const [a, b, w] = tagBox(o, s); B.push([a, b, w, 19]); } for (const q of s.picks) B.push([q.x - 26, q.y - 34, 52, 48]);
    const at = d => clamp(x + d, c + 24, c + 370), bad = d => { const X = at(d); return B.reduce((n, [a, b, w, h]) => n + (X - 4 < a + w && X + 122 > a && y - 74 < b + h && y + 8 > b ? 1 : 0), 0); };
    if (p.off === undefined || s.t % 20 === 0 && bad(p.off)) p.off = [60, 20, 100, -40, 140, -90, 180, -140, -190].reduce((m, d) => bad(d) < bad(m) ? d : m, 60); return at(p.off);
  }
  function penStep(p, s) { p.acc += s.slow; while (p.acc >= 1) { p.acc--; penTick(p, s); } p.trail = p.trail.filter(q => ++q.t < 260); }
  function penTick(p, s) {
    p.t++; if (p.shake > 0) p.shake--; const t = p.t;
    if (p.st === 'nap') { p.y = p.home[1] + Math.sin(s.t / 40) * 1.5; if (s.things.some(o => o.color && !o.nopen)) { p.shake = 40; go(p, 'wake'); K.sfx('wrong'); s.fx(p.x + 90, p.y, { n: 8, kind: 'star', c: 'red', v: 2 }); } }
    else if (p.st === 'wake') { if (t > 45) { go(p, 'idle'); p.cool = 0; } }
    else if (p.st === 'idle') {
      if (p.leave) { p.to = [p.x + 60, s.camY - 160]; go(p, 'free'); return; } // дописала правку и улетела
      const o = prey(p, s); fly(p, perch(p, s, o ? o.x : Anya.x) + Math.sin(s.t / 31) * 12, s.camY + 74 + Math.sin(s.t / 23) * 8, -.5, .06, 5);
      if (p.cool > 0) p.cool--; else if (!s.lock && !s.leaving) { if (o) aimAt(p, s, o); else if (p.hunt && ++p.wait > p.hunt && Anya.on && !Anya.inv) { p.wait = 0; hunt(p, s); } }
    } else if (p.st === 'aim') {
      if (p.o && !p.o.color) { go(p, 'idle'); p.cool = 20; return; } if (p.him && t < p.warn * .45) p.path = path0(p, s);
      fly(p, p.path[0][0], p.path[0][1] - (t < p.warn - 10 ? 10 : 0), -.8 + Math.sin(t * .5) * .05 * t / p.warn, .2, 12); if (t >= p.warn) { p.len = long(p.path); p.hit = {}; p.last = -99; p.soft = s.def.soft && s.def.soft(p, s); go(p, 'draw'); K.sfx('swap'); }
    } else if (p.st === 'draw') {
      const d = t * (p.speed || 7), [x, y] = along(p.path, d); p.x = x; p.y = y; p.a = -.85 + Math.sin(t) * .1; if (d - p.last > 18) { p.last = d; Paint.blob(x, y, 14, 'pen', { e: 1, kind: 'dab', t: 10 }); }
      if (p.him && !p.soft && s.hero && Math.abs(Anya.x - x) < 15 && Math.abs(Anya.y - 27 - y) < 34) { const hp = Anya.hp; Anya.hurt(x); if (Anya.hp < hp) p.got = 1; }
      for (const o of s.things) { if (!o.color || o.nopen || p.hit[o.id]) continue; const b = Things.box(o), oy = o.mix ? 0 : o.oy || 0; if (x < b.x - 4 || x > b.x + b.w + 4 || y < b.y + oy - 8 || y > b.y + b.h + 8) continue; p.hit[o.id] = 1; strike(p, s, o); if (p.st !== 'draw') return; }
      for (const q of [...s.solids]) if (q.scrib && x > q.x - 5 && x < q.x + q.w + 5 && y > q.y && y < q.y + q.h) crumble(p, s, q);
      if (d >= p.len) { p.trail.push({ P: p.path, t: 0 }); if (p.fixo) { p.o = p.fixo; p.fixo = null; go(p, 'fix'); } else { go(p, 'idle'); p.cool = 50; p.wait = 0; } if (s.def.penEnd) s.def.penEnd(p, s); if (p.got && p.st === 'idle') { p.got = 0; go(p, 'ouch'); p.vx = p.x > s.cam + 240 ? -6 : 6; p.vy = -4.4; p.va = .42; p.rest = s.boss && s.boss.phase === 3 ? 0 : 260; } }
    } else if (p.st === 'fix') {
      const o = p.o, tx = o.x - 34 + 44 * Math.min(1, (t % 26) / 26), ty = tagY(o) + (t < 30 ? 10 : -7); fly(p, tx, ty, -.8, .35, 14); o.fix = clamp((t - 6) / 54, .01, 1); if (t === 30) K.sfx('type'); if (t === 56) { say(s, { x: o.x, y: tagY(o) - 16 }, de(SHOUT.bad[SHOUT.n++ % 5])); K.sfx('stamp'); }
      if (o.color) { o.fix = 0; go(p, 'idle'); p.cool = 60; } else if (t > 92) { o.fix = 0; if (s.boss ? o.miss > (s.boss.my.n === 2 ? 0 : 1) : p.last5) { o.miss = 0; Things.paint(o, right(o), { dir: 1 }); s.def.onPaint(o, right(o), s, null); if (p.last5) p.leave = 1; } // увлеклась и докрасила сама; о неё же и сломается
        go(p, 'idle'); p.cool = 50; }
    } else if (p.st === 'ouch') { p.x += p.vx; p.y += p.vy; p.vx *= .95; p.vy = p.vy * .95 + .1; p.a += p.va; p.va *= .955; p.y = Math.min(p.y, s.h - 60); if (t % 14 === 0) s.fx(p.x + 60, p.y - 50, { n: 2, c: 'yellow', kind: 'star', v: 1, g: 0 }); if (t > (s.boss && s.boss.phase === 3 ? 48 : 105)) { p.a = Math.atan2(Math.sin(p.a), Math.cos(p.a)); go(p, 'idle'); p.cool = 60 + (p.rest || 0); p.wait = -(p.rest || 0); p.rest = 0; } }
    else if (p.st === 'free' && p.to) fly(p, p.to[0], p.to[1], p.to[2] ?? -.6, p.to[3] || .08, 8);
  }
  function strike(p, s, o) {
    if (o.locked) { o.tried = 1; go(p, 'ouch'); p.vx = 3.4; p.vy = -3.6; p.va = .34; K.sfx('right'); Play.shake(4); Play.freeze(4); s.fx(p.x, p.y, { n: 18, c: o.color, kind: 'star', v: 3.4, life: 44 }); o.sq = -.3; o.sqv = 0; Paint.blob(o.x, Things.box(o).y + 14, 120, o.color, { kind: 'splash' }); say(s, o, de(okLine())); if (s.def.penOuch) s.def.penOuch(p, s, o); return; }
    const was = o.color; if (!Things.wipe(o, 'pen')) return; K.sfx('wrong'); o.miss = (o.miss || 0) + 1; s.fx(o.x, Things.box(o).y + 10, { n: 10, c: was, v: 2.6 }); if (o.word) { o.bad = was; o.shown = 1; o.fix = .01; p.fixo = o; }
  }
  function crumble(p, s, q) {
    for (const z of s.solids.filter(z => z === q || (z.x === q.x && z.w === q.w && z.y < q.y))) { s.solids.splice(s.solids.indexOf(z), 1); const i = s.drawn.indexOf(z); if (i >= 0) s.drawn.splice(i, 1); } s.gone = (s.gone || 0) + 1; Play.shake(6); Play.freeze(5); K.sfx('stamp'); K.sfx('page'); s.progress();
    for (let k = 0; k < 7; k++) s.fx(q.x + q.w / 2, 60 + k * 24, { n: 6, c: k % 2 ? 'grey' : '#d89a58', kind: 'paper', v: 3, up: 1, life: 50 }); const C = ['blue', 'yellow', 'red']; Paint.blob(q.x + q.w / 2, 140, 190, C[s.gone % 3], { kind: 'splash', t: 44 }); later(s, 12, () => Paint.blob(q.x + q.w / 2 + 190, 120, 170, C[(s.gone + 1) % 3], { kind: 'splash', t: 44 })); if (s.def.onCrumble) s.def.onCrumble(q, s);
  }
  function penDraw(g, p, s) {
    if (p.st === 'off') return; g.save(); g.lineCap = g.lineJoin = 'round'; const line = (P, n) => { g.beginPath(); g.moveTo(...P[0]); for (let d = 0; d < n; d += 6) g.lineTo(...along(P, d)); g.lineTo(...along(P, n)); g.stroke(); };
    for (const q of p.trail) { g.globalAlpha = .75 * Math.min(1, (260 - q.t) / 90) * p.ink; g.strokeStyle = RED; g.lineWidth = 3; line(q.P, long(q.P)); }
    g.globalAlpha = 1; if (p.st === 'aim') { const L = long(p.path), k = p.t / p.warn; for (const [w, c] of [[5.5, 'rgba(255,253,244,.85)'], [2.6, RED]]) { g.lineWidth = w; g.strokeStyle = c; g.setLineDash([8, 7]); g.lineDashOffset = -p.t * .7; line(p.path, L * Math.min(1, k * 1.8)); } g.setLineDash([]); if (p.him && p.t % 12 < 8) text(g, '!', Anya.x, Anya.y - 88, RED, { size: 22, face: 'russo', align: 'center', line: '#fffdf4' }); }
    else if (p.st === 'draw') { g.strokeStyle = RED; g.lineWidth = 3.4; line(p.path, p.t * (p.speed || 7)); }
    // сама ручка: рисунок художника, на колпачке глаза
    const nap = p.st === 'nap', sh = p.shake > 0 ? Math.sin(p.t * 2) * 2.4 : 0, a = Art.get('ch2.pen'); g.translate(p.x + sh, p.y); g.rotate(p.a); g.drawImage(a.col, -a.ax, -a.ay, a.w, a.h); if (p.ink < 1) { g.globalAlpha = (1 - p.ink) * .6; g.fillStyle = '#f4ecec'; g.fillRect(19, -8, 86, 16); g.globalAlpha = 1; }
    const mad = p.st === 'aim' || p.st === 'draw' || p.st === 'wake' || p.mood === 'mad', dizzy = p.st === 'ouch', wow = p.mood === 'wow'; for (const d of [-6.5, 6.5]) { const x = 113 + d, y = -5; g.lineWidth = 1.3; g.strokeStyle = LINE; if (nap || p.mood === 'shy') { g.beginPath(); g.arc(x, y, 4, .2, 2.9); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); continue; } const r = wow ? 7.5 : 6; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
      if (dizzy) { g.beginPath(); for (let i = 0; i < 14; i++) g.lineTo(x + Math.cos(i * .8 + p.t * .2) * i * .34, y + Math.sin(i * .8 + p.t * .2) * i * .34); g.stroke(); } else { const e = Math.atan2(Anya.y - 40 - p.y, Anya.x - p.x) - p.a, o = p.st === 'fix' ? Math.PI : e; g.fillStyle = LINE; g.beginPath(); g.arc(x + Math.cos(o) * 2.5, y + Math.sin(o) * 2.5, wow ? 1.8 : 2.8, 0, 7); g.fill(); g.lineWidth = 2.4; g.strokeStyle = LINE; if (!wow) { g.beginPath(); g.moveTo(x - 6, y - (mad ? d < 0 ? 9 : 3 : 7)); g.lineTo(x + 6, y - (mad ? d < 0 ? 3 : 9 : 7)); g.stroke(); } } }
    g.restore();
  }

  // Окно звонка, как в 1.4. Стадион у Алины с часами и навесом, но спрашивать некогда
  function callWin(g, s) {
    const m = s.call; if (!m) return; if (m.end && s.t - m.end > 14) { s.call = null; return; } const q = Math.min(1, (frame - m.f) / 16) * (m.end ? Math.max(0, 1 - (s.t - m.end) / 14) : 1); if (q <= 0) return; const t = frame, a = m.id === 'alina', R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    g.save(); g.translate(302, 100 + (1 - q) * 180); g.rotate(.015); g.fillStyle = '#2c2a40'; g.beginPath(); g.roundRect(-6, -6, 176, 122, 10); g.fill(); g.beginPath(); g.rect(0, 0, 164, 110); g.clip();
    if (a) { R('#a8dcec', 0, 0, 164, 110); R('#e8f4e4', 0, 58, 164, 60); R('#c8506a', 0, 0, 164, 9); for (let x = 0; x < 164; x += 16) R('#fff4dc', x, 0, 8, 9); for (const x of [92, 150]) R('#2f7a78', x, 9, 5, 100); R('#2f7a78', 118, 9, 2, 10); g.strokeStyle = '#2f7a78'; g.lineWidth = 3; g.fillStyle = '#fffdf4'; g.beginPath(); g.arc(119, 31, 13, 0, 7); g.fill(); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(119, 23); g.lineTo(119, 31); g.lineTo(125, 34); g.stroke(); R('#d8c49a', 0, 92, 164, 20); R('#fff4dc', 0, 92, 164, 3); }
    else { R('#f4dcb0', 0, 0, 164, 110); R('#d8a468', 0, 86, 164, 26); g.fillStyle = '#fffdf4'; g.strokeStyle = '#7a4428'; g.lineWidth = 4; g.beginPath(); g.arc(122, 36, 21, 0, 7); g.fill(); g.stroke(); g.lineWidth = 3; const z = t * .06; g.beginPath(); g.moveTo(122 + Math.cos(z) * 15, 36 + Math.sin(z) * 15); g.lineTo(122, 36); g.lineTo(122 + Math.cos(z / 12) * 9, 36 + Math.sin(z / 12) * 9); g.stroke(); }
    g.save(); g.translate(52, a ? 176 : 160); g.scale(2.6, 2.6); const talks = Talk.line && Talk.line.who === m.id; Paint.put(g, Art.anim(a && talks ? 'alina.wave' : m.id, t), 0, talks && t % 14 < 7 ? -.5 : 0, { flip: a ? 1 : 0 }, false); g.restore(); g.restore();
  }
  const seen = k => Save.data.seen[k];
  const phone = (s, id, key, lines) => { if (seen(key)) return; s.call = { id, f: frame }; if (id === 'alina') Sound.sfx.phoneBad(.4); s.looks = { anya: 1 }; Talk.once(key, lines, () => { s.looks = null; s.call.end = s.t; }); };
  const PROF = (s, str, at) => shout(s, 'prof', str, at, { top: 1 });

  // ================= Общая обвязка страницы =================
  const later = (s, n, f) => s.seq.push({ at: s.t + n, f });
  const actor = (s, id, x, y, o = {}) => { const q = { id, x, y, art: id, flip: 0, way: 0, ...o }; s.cast.push(q); return q; };
  const walkTo = (q, x, then) => { q.to = x; q.then = then; };
  function page(d) {
    return { ...d, over(g, s) { callWin(g, s); if (d.over) d.over(g, s); }, build(P) { P.seq = []; P.cast = []; P.shouts = []; d.build(P); },
      update(s) { for (const q of [...s.seq]) if (q.at <= s.t) { s.seq.splice(s.seq.indexOf(q), 1); q.f(s); } for (const q of s.cast) if (q.to !== undefined) { const dx = q.to - q.x; q.flip = dx < 0; const v = q.v || 1.5; q.x += clamp(dx, -v, v); q.way += Math.min(v, Math.abs(dx)); if (Math.abs(dx) < 1) { q.to = undefined; const f = q.then; q.then = null; if (f) f(q, s); } } if (s.leaving && s.spill) bloom(s); if (s.pen) penStep(s.pen, s); if (d.update) d.update(s); voices(s); },
      draw(g, s) { for (const o of s.things) if (o.kind === 'ch2.pot') drawPot(g, o); for (const q of s.cast) if (!q.hide) Paint.put(g, q.to !== undefined ? Art.run(q.art + '.walk', q.way) : Art.anim(q.pose ? q.art + '.' + q.pose : q.art, s.t), q.x, q.y, { flip: q.flip }, false); if (d.draw) d.draw(g, s); for (const o of s.things) if (o.word) tag(g, o, s); if (s.pen) penDraw(g, s.pen, s); },
      world(g, s, ink) { for (const q of s.drawn) if (q.hung) for (const x of [q.x + 9, q.x + q.w - 9]) { g.lineWidth = ink ? 1.6 : 3; g.strokeStyle = ink ? '#6a6878' : '#7a4428'; g.beginPath(); g.moveTo(x, q.y + 1); g.lineTo(x, q.y - q.hung); g.stroke(); if (!ink) { g.lineWidth = 1; g.strokeStyle = '#d89a58'; g.setLineDash([3, 4]); g.stroke(); g.setLineDash([]); } } if (d.world) d.world(g, s, ink); }, // полка на верёвках
      onPaint(o, c, s, from) { if (from !== c) { if (d.big) Paint.blob(o.x, o.y - 46, 124, c); o.pt = s.t; o.tried = 0; o.fix = 0; if (o.locked) { K.sfx('right'); s.fx(o.x, Things.box(o).y - 8, { n: 8, c, kind: 'star', v: 1.8, g: 0 }); } if (o.noun && d.jokes && d.jokes[o.id] && !Save.data.seen['ch2.j.' + o.id]) { Save.data.seen['ch2.j.' + o.id] = 1; s.joke = s.t + 80 + d.jokes[o.id].length * 85; d.jokes[o.id].forEach(([who, str], i) => later(s, 40 + i * 30, () => shout(s, who, str, who === 'anya' ? Anya : who === 'prof' ? { get x() { return s.cam + 420; }, get y() { return s.camY + 100; } } : o))); } } if (d.onPaint) d.onPaint(o, c, s, from); },
    };
  }
  // Последний разлив: лист к выходу в цвете, что бы ни стёрла ручка
  const bloom = s => { if (s.bloomed) return; s.bloomed = 1; const list = s.spill; if (s.pen && s.pen.st !== 'off') s.pen.leave = 1; s.things.forEach(o => { if (!s.pen || s.pen.o !== o) o.nopen = 1; }); list.forEach(([x, y, r, c], i) => later(s, 1 + i * 5, () => Paint.blob(x, y, r, c, { kind: 'splash', t: 46 }))); K.sfx('light'); };
  // 2.5: последнее слово за ручкой. Мост уже за спиной, она догоняет артикль и докрашивает сама
  const lastWord = s => {
    if (s.last) return; s.last = 1; const z = s.find('zug'), p = s.pen; if (!z.color) return bloom(s); s.walk(960, () => { s.lock = true; Anya.face = -1; }); z.nopen = 0; z.pt = -999; p.warn = 46; p.last5 = 1; s.zoom(1.3, 815, 330, 40); s.cast[0].flip = 0; later(s, 26, () => { Anya.face = -1; aimAt(p, s, z); });
    let n = 0, m = 0; const was = z.color === 'red', wait = () => { if (was ? p.st === 'ouch' && p.t > 40 : z.color === 'red') m++; if (++n < 90 && m < 10) return later(s, 4, wait); s.cast[0].pose = 'praise'; later(s, 34, () => { s.zoom(1, 0, 0, 30); bloom(s); later(s, 24, () => { s.lock = false; }); }); }; later(s, 40, wait);
  };
  // 2.4: на стене глагол стоит в середине. Ручка читает, обводит «ВХОДИТЬ», ведёт стрелку в конец строки, злится и только потом бьёт
  const note24 = f => { const a = clamp((f - 60) / 54, 0, 1) * 6.283 - .1, k = clamp((f - 114) / 42, 0, 1), P = (u, v, w, z) => (1 - k) ** 2 * u + 2 * k * (1 - k) * v + k * k * w; return f < 114 ? [925 + Math.cos(a) * 62, 156 + Math.sin(a) * 15] : [P(987, 1022, 973), P(155, 196, 191)]; };
  const fume = s => {
    const p = s.pen; Object.assign(p, { x: 1010, y: -40, mood: '' }); go(p, 'free'); p.to = [985, 118, -.6, .07]; s.fume = s.t; later(s, 40, () => { p.mood = 'wow'; K.sfx('wrong'); s.fx(p.x + 90, p.y - 50, { n: 6, kind: 'star', c: 'red', v: 1.6 }); }); later(s, 62, () => { p.mood = 'mad'; K.sfx('type'); });
    later(s, 158, () => { p.to = [1000, 96, -.4, .1]; p.shake = 60; PROF(s, de('Verb ans Ende!'), { x: 925, y: 116 }); }); later(s, 226, () => { p.o = null; p.him = 0; p.warn = 34; p.path = [[1004, 132], [846, 156], [1004, 180], [846, 206]]; go(p, 'aim'); K.sfx('paper'); });
  };
  const hall = P => P.back('ch2.sky').back('ch2.yard', .2, 70).back('ch2.wall.hall', .5, 0).back('ch2.mid.hall', .8, 137);
  const STONE = { one: 1 }, HUNG = { one: 1, hung: 300 }, tower = (P, x, w, y) => { for (; y > -170; y -= 160) P.solid(x, y - 160, w, 160, 'ch2.block'); }; // столб до самого верха листа

  // ================= Босс =================
  const PAIR = [214, 262], SPOT = { stuhl: [108, 224], lampe: [44, 126], buch: [430, 130] }, CHAIN = ['stuhl', 'lampe', 'buch'];
  const move = (o, [x, y]) => { o.x = o.home.x = o.base.x = x; o.y = o.home.y = o.base.y = y; o.away = 0; };
  Boss.def('ch2.prof', {
    phases: 3,
    start(s, n, again) {
      const b = s.boss, m = b.my = { n, word: 0 }, p = s.pen, T = CHAIN.map(s.find), prof = s.cast[0]; prof.pose = 'point'; prof.flip = 1; for (const o of T) { o.fix = 0; o.nopaint = 0; o.nopen = 0; o.itch = 0; }
      Object.assign(p, { st: 'idle', cool: 90, wait: 0, t: 0, hunt: n === 3 ? 100 : n === 2 ? 330 : 240, grace: n === 1 ? 70 : 60, warn: 72 }); for (const k of ['ne', 'zachet']) { const o = s.find(k); Things.wipe(o); o.nopaint = 1; o.off = 1; }
      if (n === 1) { if (!again) { for (const o of T) Things.wipe(o); p.cool = 200; } CHAIN.forEach(k => move(s.find(k), SPOT[k])); }
      if (n === 2) { for (const o of T) { if (!again) Things.wipe(o); /* сбили с ног: сделанное остаётся */ o.tried = 0; o.miss = 0; } move(T[0], [PAIR[0], 224]); move(T[1], [PAIR[1], 224]); move(T[2], SPOT.buch); T[2].nopaint = 1; T[0].tagDx = -23; T[1].tagDx = 24; T[0].tagDy = 9; T[1].tagDy = 0; for (const o of T.slice(0, 2)) s.fx(o.x, 200, { n: 10, kind: 'dust', v: 2, g: 0 }); if (!again) later(s, 30, () => PROF(s, 'Исправлено! Было правильно!', prof)); }
      if (n === 3) { CHAIN.forEach((k, i) => { const o = T[i]; o.tagDx = o.tagDy = 0; move(o, SPOT[k]); Things.paint(o, ['blue', 'red', 'yellow'][i], { dir: 1, blob: false, quiet: 1 }); o.tried = 1; o.nopaint = 1; o.nopen = 1; }); p.ink = .55; p.cool = 110; m.word = 1; if (!again) later(s, 2, () => Paint.blob(240, 90, 150, 'yellow', { kind: 'splash', t: 34 })); } // доска вся в цвете: слово читается целиком
    },
    update(s) {
      const b = s.boss, m = b.my, p = s.pen, t = b.t, prof = s.cast[0]; if (b.over) return;
      if (m.n === 1) { m.now = CHAIN.map(s.find).find(o => !o.locked); m.full = m.now ? 0 : (m.full || 0) + 1; if (m.now && t % 90 === 40) for (const q of CHAIN.map(s.find)) if (q === m.now) q.sqv = .06; } // нужное слово подпрыгивает; уголков нет: рамку ставит только кисть
      if (m.n === 3) { // мел: буква за буквой, удар на каждой
        if (m.word === 1) { const k = Math.floor((t - 16) / 9); if (k >= 0 && k < 8 && (t - 16) % 9 === 0) { K.sfx('stamp'); Play.shake(2.4); s.fx(152 + k * 24, 86, { n: 5, c: '#f4fff0', kind: 'dust', v: 1.4 }); } m.show = clamp(k + 1, 0, 8); if (k >= 8) { m.word = 2; for (const q of ['ne', 'zachet']) { const o = s.find(q); o.nopaint = 0; o.off = 0; } } }
        if (m.oops && s.t - m.oops === 70) { prof.pose = 'point'; PROF(s, de('Noch einmal!'), prof); } if (m.oops && s.t - m.oops > 110) { m.oops = 0; b.t = 15; m.word = 1; m.show = 0; m.lost = 0; for (const q of ['ne', 'zachet']) { const o = s.find(q); Things.wipe(o); o.nopaint = 1; o.off = 1; } p.cool = 110; }
        const up = Anya.on && Anya.y < 150 && m.word === 2 && !m.oops; p.hunt = s.find('ne').color || s.find('zachet').color ? 0 : up ? 24 : 130; /* покрашенное слово ручке вкуснее Ани */ if (up && p.cool > 24) p.cool = 24; // вышла к доске: ручка не тянет
      }
    },
    next(s) { const m = s.boss.my; return m.n === 1 ? m.full > 100 && s.pen.st !== 'draw' : m.n === 2 ? !!m.broke && s.t - m.broke > 90 : !!m.won; },
    done(s) { finale(s); },
  });
  // Ручка стирает то слово, которое накрыла сильнее
  function lapped(p, s) {
    const m = s.boss && s.boss.my; if (!m || m.n !== 3 || m.word !== 2 || m.oops || m.won || s.boss.over) return ''; const xs = p.path.map(q => q[0]), ys = p.path.map(q => q[1]), a = Math.min(...xs), z = Math.max(...xs); if (Math.min(...ys) > 106 || Math.max(...ys) < 62) return '';
    const lap = o => Math.min(z, o.x + o.w / 2) - Math.max(a, o.x - o.w / 2), n = lap(s.find('ne')), q = lap(s.find('zachet')); return Math.max(n, q) < 8 ? '' : n >= q * (m.miss ? .5 : 1) ? 'ne' : 'zachet';
  }
  function chalkHit(p, s) {
    const w = lapped(p, s), m = s.boss.my; if (!w) return; if (w === 'ne') { m.won = 1; Anya.hp = 3; m.lost = 'ne'; } else { m.lost = 'zachet'; m.miss = 1; m.oops = s.t; s.cast[0].pose = 'idle'; K.sfx('wrong'); } const o = s.find(m.lost); Things.wipe(o); s.fx(o.x, o.y, { n: 26, c: '#f4fff0', kind: 'dust', v: 3, r: 4, life: 50 }); Play.shake(5); Play.freeze(8);
  }
  function finale(s) {
    const p = s.pen, prof = s.cast[0]; s.lock = true; s.auto = null; for (const o of s.things) o.itch = 0; for (const k of ['ne', 'zachet']) s.find(k).nopaint = 1; s.find('ne').gone = 1; if (Anya.y < 170 && Anya.x > 100 && Anya.x < 344) later(s, 12, () => s.walk(346, () => { Anya.face = -1; })); go(p, 'free'); p.to = [260, 60, -.5, .05]; p.mood = 'wow'; prof.pose = 'idle'; s.layers = { pencil: .2, blue: 0, red: 0, yellow: 0 }; s.letterbox(true); later(s, 122, () => { s.zoom(1.25, 240, 108, 30); s.letterbox(false); });
    later(s, 60, () => { K.sfx('right'); Play.shake(6); s.shone = s.t; Sound.play('uni', { part: 'dance' }); s.zoom(1.5, 240, 104, 46); Paint.blob(240, 95, 300, 'yellow', { kind: 'splash', t: 60 }); s.fx(266, 98, { n: 40, c: 'yellow', kind: 'star', v: 4, g: .03, life: 70 }); s.layers = null; });
    later(s, 76, () => { Paint.blob(60, 190, 150, 'blue', { kind: 'splash', t: 50 }); Paint.blob(420, 190, 150, 'red', { kind: 'splash', t: 50 }); K.sfx('win'); Anya.pose = 'joy'; });
    later(s, 146, () => { Anya.pose = null; prof.pose = 'point'; Talk.say([['prof', 'Кто стёр «НЕ»?!', { mood: 'angry' }], ['anya', 'Ваша ручка. Красным.', { pause: 40, mood: 'calm' }]], () => { p.mood = 'shy'; prof.pose = 'idle'; later(s, 4, () => { s.letterbox(true); s.zoom(2.2, 226, 120, 30); p.mood = ''; p.to = [226, 128, -.8, .06]; }); later(s, 46, () => { s.comma = s.t; K.sfx('type'); s.fx(226, 126, { n: 6, c: 'red', v: 1.4 }); }); later(s, 62, () => { p.to = [268, 96, -.7, .05]; }); /* запятая: 60 тиков никто не говорит */ later(s, 108, () => { p.mood = 'shy'; p.to = [330, 70, -.4, .06]; s.zoom(1.25, 240, 108, 34); s.letterbox(false); }); later(s, 134, () => after(s)); }); });
  }
  const LAST = 'У репы оказался артикль. У артикля оказался характер.', STRIP = { x: 240, y: 241, w: 470, h: 7.2, speed: 7, cat: 'Я без артикля.' }, wrote = s => s.lineAt && s.t - s.lineAt >= Book.chapterLine.ticks(LAST, STRIP) + 45;
  function after(s) {
    const prof = s.cast[0]; prof.pose = 'read'; Talk.say([['prof', 'Kommt, «придёт». В самом конце. Как и положено.', { mood: 'calm' }], ['prof', 'Das war gut. Только никому не говорите.', { pause: 15, mood: 'smile' }], ['me', '«Это было хорошо».'], ['anya', 'Вы меня похвалили?', { mood: 'wow' }], ['prof', 'В прошедшем времени. Уже прошло.', { pause: 15, mood: 'strict' }]], () => { prof.pose = 'praise'; s.lock = false; s.open = 1; s.zoom(1, 0, 0, 30); s.letterbox(false); s.lineAt = s.t + 20; later(s, 70, () => walkTo(prof, 372, q => { q.pose = 'read'; q.flip = 1; })); }); // строку главы Аня дописывает уже на ходу
  }

  // ================= Страницы =================
  Chapters.add(2, { title: 'Университет', song: 'uni', art: ['ch2.*', 'ch4.train', 'alina*', 'cloud', 'door', 'sofa', 'book', 'bust', 'nik', 'prof', 'sloth'], pages: [

    // ---------- 2.1 Крыльцо ----------
    page({ id: '2.1', w: 1120, start: [40, 224], mix: ['green', 'violet'],
      build(P) {
        P.back('ch2.sky').back('ch2.yard', .2, 134).back('ch2.wall.porch', .5, 0).back('ch2.mid.porch', .8, 141).ground(0, 224, 1120, 'ch2.pave');
        P.art('ch2.pointer', 70, 224); P.art('ch2.tag.der', 240, 224); P.art('ch2.tag.das', 446, 224); P.art('ch2.tag.die', 706, 224); for (const [x, c] of [[240, 'blue'], [446, 'yellow'], [706, 'red']]) Paint.blob(x, 186, 34, c, { t: 1 });
        P.thing('cloud', 'regen', 268, 146, W(DER, 'Regen')); P.thing('ch2.pot', 'pot', 300, 224); P.solid(340, 120, 56, 104, 'ch2.block'); P.solid(130, 40, 78, 14, 'ch2.stone', HUNG); P.sloth(166, 40);
        P.thing('ch2.licht', 'licht', 526, 224, W(DAS, 'Licht')); P.pit(552, 88);
        P.thing('door', 'door', 780, 224, W(DIE, 'Tür', { key: true })); tower(P, 752, 56, 138); quill(P, 990, -40, { st: 'off', grace: 24, warn: 64 });
        P.safe(368, 120).safe(420).safe(670).zone(118, 224, 40, () => phone(P, 'nik', '2.1', [['anya', 'Никита, я пришла на час раньше!', { mood: 'shock' }], ['nik', 'Это я часы перевёл. На летнее время.', { mood: 'proud' }], ['anya', 'Их давно не переводят!', { mood: 'grump' }], ['nik', 'Вот и накопилось.', { pause: 35 }]]));
        P.art('ch2.exit', 1070, 224).exit(1070, 224).zone(690, 224, 40, s => { go(s.pen, 'idle'); s.pen.cool = 0; }).zone(1030, 224, 40, bloom, P.spill = [[930, 110, 220, 'yellow'], [720, 130, 200, 'blue'], [1050, 190, 160, 'red']]);
      },
      onPaint(o, c, s) { if (o.id !== 'door') o.nopen = 1; },
      need: s => Anya.x < 340 ? ['regen'] : Anya.x < 640 ? ['licht'] : ['door'], help: () => Anya.x < 340 ? [240, 172] : Anya.x < 640 ? [596, 210] : [690, 170],
      routes: {
        'дождь': [['go', 262], ['paint', 'blue', 'u', 'regen'], ['wait', 120], ['jump', 300], ['hold', 'u', 90], ['jump', 366], ['go', 484], ['paint', 'yellow', 'f', 'licht'], ['wait', 30], ['go', 490], ['jump', 526], ['jump', 526], ['jump', 562], ['jump', 676], ['go', 728], ['paint', 'red', 'f', 'door'], ['wait', 40], ['exit']],
        'вата': [['go', 262], ['paint', 'red', 'u', 'regen'], ['wait', 20], ['go', 268], ['jump', 268], ['hold', 'r', 60], ['until', () => Anya.on, 200], ['go', 484], ['paint', 'red', 'f', 'licht'], ['jump', 526], ['hold', 'r', 60], ['until', () => Anya.on, 200], ['go', 728], ['paint', 'blue', 'f', 'door'], ['exit']],
        'солнце': [['go', 262], ['paint', 'yellow', 'u', 'regen'], ['wait', 120], ['go', 262], ['jump', 300], ['jump', 366], ['go', 484], ['paint', 'blue', 'f', 'licht'], ['wait', 20], ['go', 490], ['jump', 526], ['wait', 60], ['jump', 676], ['go', 728], ['paint', 'yellow', 'f', 'door'], ['exit']],
      } }),

    // ---------- 2.2 Коридор ----------
    page({ id: '2.2', big: 1, signs: 1, w: 1480, start: [40, 224], mix: ['green', 'violet'],
      build(P) {
        hall(P).ground(0, 224, 1480, 'ch2.floor'); quill(P, 240, 92); P.thing('ch2.loeffel', 'loeffel', 355, 224, W(DER, 'Löffel')); P.solid(376, 136, 56, 88, 'ch2.block');
        P.thing('sofa', 'sofa', 552, 224, W(DAS, 'Sofa')); P.pit(606, 82); P.art('ch2.tea', 756, 224);
        P.thing('ch2.ruebe', 'ruebe', 855, 224, W(DIE, 'Rübe')); P.solid(876, 150, 56, 74, 'ch2.block');
        P.pit(990, 164); P.pit(1250, 86); [[994, 76], [1074, 76], [1254, 78]].forEach(([x, w], i) => P.paper('p' + (i + 1), x, 210, w, 10)); P.art('ch2.bin', 1215, 224); P.solid(1096, 84, 84, 14, 'ch2.stone', HUNG); P.note(1138, 76);
        P.safe(404, 136).safe(500).safe(716).safe(904, 150).safe(950).safe(1190).safe(1390).zone(112, 224, 40, () => phone(P, 'alina', '2.2', [['alina', 'Ань, плохо слышно! Тут состав объявляют!', { mood: 'happy' }], ['anya', 'И кто с кем играет?', { mood: 'calm' }], ['alina', 'Наши! Я с пирожками!', { pause: 20, mood: 'laugh' }]]));
        P.art('ch2.exit', 1442, 224).exit(1442, 224).zone(1404, 224, 30, bloom, P.spill = [[1240, 120, 240, 'blue'], [1400, 90, 200, 'yellow'], [1090, 180, 170, 'red']]);
      },
      jokes: { ruebe: [['anya', 'Репа «она», die Rübe.'], ['anya', 'А девочка «оно», das Mädchen. За что?'], ['prof', 'Репа заслужила.']], loeffel: [['me', 'Где мой артикль?!']], sofa: [['me', 'Выучи меня! Пригожусь один раз!']] },
      update(s) { s.pen.grace = Anya.x > 960 ? 110 : 200; },
      need: s => Anya.x < 376 ? ['loeffel'] : Anya.x < 700 ? ['sofa'] : Anya.x < 900 ? ['ruebe'] : Anya.x > 1330 ? [] : ['p1', 'p2', 'p3'].filter(k => s.find(k).x > Anya.x - 110), help: () => Anya.x < 376 ? [300, 168] : Anya.x < 700 ? [658, 206] : Anya.x < 900 ? [790, 170] : [1090, 206],
      routes: {
        'верно': [['go', 315], ['paint', 'blue', 'f', 'loeffel'], ['jump', 355], ['wait', 60], ['jump', 404], ['go', 484], ['paint', 'yellow', 'f', 'sofa'], ['wait', 50], ['jump', 540], ['go', 620], ['jump', 730], ['go', 813], ['paint', 'red', 'f', 'ruebe'], ['jump', 855], ['hold', 'r', 60], ['until', () => Anya.on, 200], ['go', 958], ['go', 976], ['paint', 'yellow', 'f', 'p1'], ['go', 1062], ['paint', 'yellow', 'f', 'p2'], ['go', 1236], ['paint', 'yellow', 'f', 'p3'], ['go', 1390], ['exit']],
        'как попало': [['go', 315], ['paint', 'red', 'f', 'loeffel'], ['jump', 355], ['hold', 'r', 50], ['until', () => Anya.on, 200], ['go', 484], ['paint', 'red', 'f', 'sofa'], ['jump', 560], ['hold', 'r', 70], ['until', () => Anya.on, 200], ['go', 813], ['paint', 'yellow', 'f', 'ruebe'], ['wait', 20], ['jump', 855], ['jump', 855], ['jump', 904], ['go', 958], ['go', 976], ['paint', 'blue', 'f', 'p1'], ['go', 1062], ['paint', 'yellow', 'f', 'p2'], ['go', 1236], ['paint', 'yellow', 'f', 'p3'], ['go', 1390], ['exit']],
      } }),

    // ---------- 2.3 Библиотека ----------
    page({ id: '2.3', w: 1180, h: 540, start: [40, 494], mix: ['green', 'violet'], mixSize: { violet: { h: 206 } },
      build(P) {
        P.back('ch2.sky'); for (const y of [44, 270]) P.back('ch2.wall.lib', .5, y); P.back('ch2.mid.lib', .8, 409).ground(0, 494, 1180, 'ch2.parquet'); P.art('ch2.globe', 128, 494); for (const [a, n, w] of [[500, 4, 60], [826, 5, 71]]) for (let i = 0; i < n; i++) P.solid(a + i * w, 436, w, 58, 'ch2.block'); P.pit(740, 86); P.safe(610, 424).safe(860, 424); P.solid(440, 460, 60, 34, 'ch2.block');
        P.thing('nik', 'nik', 250, 494); P.find('nik').look = -1; actor(P, 'prof', 300, 494, { pose: 'read' }); P.thing('book', 'book', 346, 494, W(DAS, 'Buch', { key: true, tagDx: 20 }));
        P.solid(470, 424, 286, 14, 'ch2.shelf', STONE); P.thing('ch2.stuhl', 'stuhl', 658, 424, W(DER, 'Stuhl', { tagDx: -21, tagDy: -16 })); P.thing('ch2.lampe', 'lampe', 710, 424, W(DIE, 'Lampe', { tagDx: 24 }));
        P.solid(826, 424, 148, 14, 'ch2.shelf', STONE); P.thing('ch2.gabel', 'gabel', 953, 424, W(DIE, 'Gabel')); P.solid(974, 340, 206, 96, 'ch2.block'); P.art('ch2.globe', 1012, 340);
        P.solid(440, 310, 160, 14, 'ch2.shelf', STONE); P.sloth(470, 310); P.art('ch2.stack', 540, 310);
        P.safe(40).zone(190, 494, 40, s => { Talk.once('2.3', [...({ blue: [['nik', 'Кот просил передать: он ещё мокрый.']], red: [['nik', 'Кто поцарапал шкаф?', { mood: 'think' }], ['anya', 'Царь.', { pause: 30 }]], yellow: [['nik', 'Кот мурчит. Соседи просят потише.']] }[Save.color('cat')] || []), ['anya', 'Тут «отпр.», «приб.», «ст.»…', { mood: 'shock' }], ['nik', 'Сокращения! Я думал, это и есть немецкий.', { mood: 'proud' }]], () => {
          if (seen('2.3.bahnhof')) { s.crib = 1; return; } const q = s.cast[0], n = s.find('nik'); s.walk(204, () => { Anya.face = 1; s.lock = true; });
          later(s, 16, () => { q.pose = 'idle'; q.flip = 1; K.sfx('paper'); n.look = 1; s.zoom(1.4, 252, 408, 30); later(s, 62, () => Talk.once('2.3.bahnhof', [['prof', 'Расписание поездов. Sie verstehen also nur Bahnhof.', { pause: 20, mood: 'strict' }], ['me', '«Значит, вы понимаете только „вокзал“». Так говорят, когда не понимают ничего.'], ['prof', 'Не обижайтесь, это идиома. Обидно будет на зачёте.', { mood: 'calm' }]], () => { s.crib = 1; q.pose = ''; s.zoom(1, 0, 0, 30); q.pose = 'read'; q.flip = 0; later(s, 24, () => { s.lock = false; }); })); });
        }); });
        P.exit.why = 'Мне про ложку не ответили!'; P.art('ch2.exit', 1130, 340).exit(1130, 340, s => !(s.joke > s.t)).zone(1080, 340, 70, bloom, P.spill = [[1050, 240, 230, 'yellow'], [650, 330, 220, 'red'], [1010, 370, 200, 'blue'], [400, 420, 220, 'blue']]);
      },
      draw(g, s) { const n = s.find('nik'); if (n && !s.crib) Paint.put(g, Art.get('ch2.crib'), n.x - 26, n.y - 6, { s: .8 }, !n.color); },
      jokes: { gabel: [['anya', 'Der Löffel, die Gabel. Почему ложка «он»?'], ['prof', 'Потому что вилка «она».']] },
      need: s => Anya.y > 420 ? ['book'] : Anya.x < 826 ? ['stuhl', 'lampe'] : ['gabel'], help: () => Anya.y > 420 ? [470, 440] : Anya.x < 826 ? [790, 420] : [960, 380],
      routes: {
        'волна': [['go', 306], ['paint', 'yellow', 'f', 'book'], ['jump', 346], ['go', 412], ['jump', 470], ['jump', 530], ['go', 622], ['paint', 'blue', 'f', 'stuhl'], ['go', 674], ['paint', 'red', 'f', 'lampe'], ['go', 710], ['until', s => Anya.x > 850 || Anya.y > 420, 400], ['hold', 'r', 30], ['until', () => Anya.on, 200], ['go', 868], ['go', 912], ['paint', 'red', 'f', 'gabel'], ['jump', 953], ['hold', 'r', 60], ['until', () => Anya.on, 200], ['exit']],
        'другая волна': [['go', 306], ['paint', 'red', 'f', 'book'], ['jump', 346], ['until', () => Anya.vy < -7, 200], ['hold', 'r', 60], ['until', () => Anya.on, 200], ['go', 622], ['paint', 'red', 'f', 'stuhl'], ['go', 674], ['paint', 'blue', 'f', 'lampe'], ['go', 710], ['until', s => Anya.x > 850 || Anya.y > 420, 400], ['hold', 'r', 30], ['until', () => Anya.on, 200], ['go', 868], ['go', 912], ['paint', 'blue', 'f', 'gabel'], ['jump', 953], ['wait', 60], ['jump', 1010], ['exit']],
      } }),

    // ---------- 2.4 Ленивец в сумке: спешить некуда, глагол в конце. В самом конце ручка сама ломает стену ----------
    page({ id: '2.4', w: 1180, big: 1, start: [70, 224], mix: ['green', 'violet'],
      build(P) {
        P.back('ch2.sky').back('ch2.yard', .2, 70).back('ch2.wall.wait', .5, 0).back('ch2.mid.wait', .8, 137).ground(0, 224, 1180, 'ch2.floor'); const q = actor(P, 'prof', 318, 224, { pose: 'idle' });
        P.thing('ch2.tasche', 'tasche', 372, 224, W(DIE, 'Tasche', { nopaint: 1, nopen: 1 })); P.solid(404, 132, 56, 92, 'ch2.x.zhdem'); P.solid(240, 74, 84, 14, 'ch2.stone', HUNG); P.note(276, 66);
        P.thing('bust', 'bust', 610, 224, W(DIE, 'Büste', { key: true, nopen: 1 })); P.solid(668, 168, 52, 56, 'ch2.x.shkaf', { weak: 1 }); P.solid(860, 64, 130, 160, 'ch2.x.shut', { scrib: 1 }); tower(P, 860, 130, 64); quill(P, 1010, -60, { st: 'off', grace: 9999, warn: 84 });
        /* шкаф можно и перепрыгнуть: застрять тут нельзя */ P.safe(70).safe(432, 132).safe(500).safe(760).zone(806, 224, 108, fume).zone(170, 224, 50, s => { if (seen('2.4')) { s.find('tasche').nopaint = 0; s.free = 1; q.flip = 0; q.pose = 'read'; walkTo(q, 196, () => { q.flip = 0; q.pose = 'read'; }); return; } s.walk(262, () => { Anya.face = 1; s.lock = true; s.zoom(1.8, 322, 150, 34); later(s, 74, () => Talk.once('2.4', [['sloth', '…к нам…', { pause: 20 }], ['prof', 'К нам что? Где глагол?', { mood: 'strict' }], ['sloth', '…', { pause: 40 }], ['prof', 'Правильно. Глагол в самом конце. Ждём.', { pause: 20, mood: 'calm' }]], () => { s.find('tasche').nopaint = 0; s.zoom(1, 0, 0, 34); walkTo(q, 196, () => { q.flip = 0; q.pose = 'read'; }); later(s, 20, () => { s.lock = false; s.free = 1; }); })); }); });
        P.art('ch2.exit', 1130, 224).exit(1130, 224).zone(1070, 224, 34, bloom, P.spill = [[1060, 120, 240, 'red'], [780, 120, 220, 'yellow'], [930, 170, 190, 'blue']]);
      },
      draw(g, s) { if (s.fume && !s.gone) { g.strokeStyle = RED; g.lineWidth = 3; g.lineCap = g.lineJoin = 'round'; g.beginPath(); const f = s.t - s.fume; for (let i = 64; i <= Math.min(f, 156); i++) { const [x, y] = note24(i); i === 64 ? g.moveTo(x, y) : g.lineTo(x, y); } if (f >= 156) { g.moveTo(986, 184); g.lineTo(973, 191); g.lineTo(987, 198); } if (f > 64) g.stroke(); } const o = s.find('tasche'); if (o && !o.color) Paint.put(g, Art.get('ch2.tasche.head'), o.x + (o.ox || 0), o.y + (o.oy || 0) + Math.sin(s.t / 34) * .8, {}, false); },
      woke(o, s) { if (!s.verb) { s.verb = 1; const q = s.cast[0]; q.pose = 'praise'; } },
      onCrumble(q, s) { s.pen.leave = 1; s.pen.mood = ''; },
      update(s) { const p = s.pen, b = s.find('bust'), w = s.solids.find(q => q.weak); const f = s.t - s.fume; p.hunt = 0; if (!s.gone && f > 60 && f < 156) p.to = [...note24(f), -.75, .3]; if (w && b.color === 'red') { b.dir = w.x > b.x ? 1 : -1; w.x = 668 + (b.t % 104 > 8 && b.t % 104 < 38 ? Math.sin(s.t * 1.6) * 1.6 : 0); } }, // баран бодает ближайшую преграду, шкаф заранее дрожит; краску ручка здесь не трогает
      need: s => Anya.x < 404 ? ['tasche'] : Anya.x < 700 ? ['bust'] : [], help: () => Anya.x < 404 ? [330, 168] : null,
      routes: (() => { const go = c => [['go', 190], ['until', s => s.free, 1500], ['go', 334], ['paint', c, 'f', 'tasche']], end = c => [['until', () => Anya.on && Anya.x > 398, 240], ['go', 480], ['go', 568], ['paint', c, 'f', 'bust'], ...(c === 'red' ? [['until', s => !s.solids.some(q => q.weak), 300]] : c === 'blue' ? [['wait', 200], ['jump', 640], ['jump', 690]] : [['wait', 20], ['jump', 610], ['jump', 690]]), ['go', 838], ['until', s => s.gone > 0, 900], ['exit']];
        return { 'поднял': [...go('blue'), ['jump', 372], ['wait', 130], ['jump', 432], ...end('red')], 'подсадил': [...go('red'), ['go', 372], ['until', () => Anya.vy < -7, 400], ['hold', 'r', 40], ...end('blue')], 'договорил': [...go('yellow'), ['jump', 372], ['wait', 90], ['jump', 372], ['jump', 432], ...end('yellow')] }; })() }),

    // ---------- 2.5 Лестница ----------
    page({ id: '2.5', big: 1, w: 1040, h: 640, start: [40, 594], mix: ['violet'],
      build(P) {
        P.back('ch2.sky').back('ch2.yard', .2, 400); for (const y of [-78, 146, 370]) P.back('ch2.wall.stair', .4, y); P.ground(0, 594, 1040, 'ch2.floor'); P.art('ch2.pointer', 30, 594); for (const x of [820, 900, 980]) P.solid(x, 402, 80, 192, 'ch2.block');
        for (const [i, k, word, a, b] of [[0, 'der', DER, ['loeffel', 'Löffel'], ['stuhl', 'Stuhl']], [1, 'die', DIE, ['gabel', 'Gabel'], ['lampe', 'Lampe']], [2, 'das', DAS, ['ei', 'Ei'], ['licht', 'Licht']]]) {
          const x = 130 + i * 250; P.art('ch2.tag.' + k, x - 52, 594); Paint.blob(x - 52, 556, 34, word[k], { t: 1 }); P.thing('ch2.' + a[0], a[0], x, 594, W(word, a[1])); P.solid(x + 34, 506, 150, 14, 'ch2.stone', { one: 1, hung: 104 }); P.thing('ch2.' + b[0], b[0], x + 106, 506, W(word, b[1])); P.solid(x - 60, 388, i === 2 ? 130 : 250, 14, 'ch2.stone', HUNG); }
        P.solid(96, 336, 60, 14, 'ch2.stone', HUNG); P.note(126, 328);
        P.paper('zug', 706, 388, 176, 12, W(DIE, 'Zugverspätung', { nopen: 1 })); P.solid(884, 388, 156, 14, 'ch2.stone', HUNG); actor(P, 'prof', 660, 388, { pose: 'point' }); quill(P, 420, 300, { st: 'idle', hunt: 620, grace: 150 });
        P.safe(40, 594).safe(190, 388).safe(440, 388).safe(660, 388).zone(590, 388, 60, s => { Talk.once('2.5', [['prof', 'Die Zugverspätung, «опоздание поезда». Род по последнему слову.', { mood: 'strict' }], ['anya', 'А если я не согласна?', { mood: 'grump' }], ['prof', 'Последнее слово всегда моё.', { pause: 35, mood: 'smile' }]]); });
        P.art('ch2.exit', 1004, 388).exit(1004, 388).zone(944, 388, 26, lastWord, P.spill = [[800, 320, 240, 'red'], [560, 360, 230, 'yellow'], [980, 420, 190, 'blue']]);
      },
      update(s) { if (Anya.x > 922 && Anya.y < 392 && s.find('zug').color) lastWord(s); }, // на красном мосту перелетает зону по воздуху
      draw(g, s) { g.strokeStyle = '#2f2b3c'; g.lineWidth = 2.4; for (const q of s.solids) if (q.hung) g.strokeRect(q.x, q.y, q.w, 13); }, // рабочие полки жирнее нарисованных лестниц
      under(g, s) { const cx = s.cam, cy = s.camY, x = cx + 540 - (s.t * .55) % 900; for (const y of [146, 370]) for (let n = 0; n < 3; n++) { const X = cx * .6 + n * 480 + 174; if (X > cx + 480 || X + 134 < cx || y + 100 < cy || y + 30 > cy + 270) continue; g.save(); g.beginPath(); for (const [a, b, w, h] of [[0, 32, 64, 30], [69, 32, 65, 30], [0, 66, 64, 34], [69, 66, 65, 34]]) g.rect(X + a, y + b, w, h); g.clip(); Paint.put(g, Art.get('ch4.train'), x, y + 95, { s: .14 }); g.restore(); } }, // поезд вдали: никто его не замечает
      need: s => Anya.y > 500 ? ['loeffel', 'gabel', 'ei'] : Anya.y > 400 ? ['stuhl', 'lampe', 'licht'] : ['zug'], help: () => Anya.y > 500 ? [clamp(Anya.x, 60, 900), 540] : Anya.y > 400 ? [clamp(Anya.x, 60, 900), 436] : [800, 372],
      routes: (() => { const up = (x, c, a, b, off, w = 60) => [['go', x - 38], ['paint', c, 'f', a], ...(c === 'blue' ? [['jump', x], ['wait', w], ['jump', x + 60]] : c === 'red' ? [['jump', x], ['hold', 'r', 26], ['until', () => Anya.on, 200]] : [['wait', 20], ['jump', x], ['jump', x], ['jump', x + 60]]), ['go', x + 48], ['go', x + 68], ['paint', c, 'f', b], ...(c === 'blue' ? [['jump', x + 106], ['wait', w], ['jump', x + off]] : c === 'red' ? [['jump', x + 106], ['hold', off > 106 ? 'r' : 'l', 26], ['until', () => Anya.on, 200]] : [['wait', 20], ['jump', x + 106], ['jump', x + 106], ['jump', x + off]])], top = c => [['go', 672], ['paint', c, 'f', 'zug'], ['wait', 10], ['exit']];
        return { 'водопад': [...up(130, 'blue', 'loeffel', 'stuhl', 160), ...top('yellow')], 'пружины': [...up(380, 'red', 'gabel', 'lampe', 150), ...top('red')], 'фонари': [...up(630, 'yellow', 'ei', 'licht', 50), ...top('blue')] }; })() }),

    // ---------- 2.6 Преподавательница ----------
    page({ id: '2.6', w: 480, start: [40, 224], song: 'boss_uni', mix: ['violet'],
      build(P) {
        P.back('ch2.sky').back('ch2.yard', .2, 70).back('ch2.wall.aud', .5, 0).ground(0, 224, 480, 'ch2.parquet'); P.art('ch2.board', 240, 152); P.solid(112, 146, 256, 8, null, STONE); P.solid(304, 186, 60, 12, 'ch2.shelf', STONE); P.solid(8, 126, 84, 14, 'ch2.shelf', STONE); P.solid(388, 130, 88, 14, 'ch2.shelf', STONE);
        P.thing('ch2.stuhl', 'stuhl', ...SPOT.stuhl, W(DER, 'Stuhl')); P.thing('ch2.lampe', 'lampe', ...SPOT.lampe, W(DIE, 'Lampe')); P.thing('book', 'buch', ...SPOT.buch, W(DAS, 'Buch')); P.thing('ch2.ne', 'ne', 173, 83, { off: 1 }); P.thing('ch2.zachet', 'zachet', 266, 83, { off: 1 });
        actor(P, 'prof', 396, 224, { pose: 'point', flip: 1 }); quill(P, 300, 60, { st: 'idle' }); P.boss('ch2.prof', 396, 224); P.safe(40); P.exit.why = s => s.open ? 'Сейчас, допишу!' : s.boss && s.boss.phase === 3 ? 'Уйду, но без «НЕ».' : 'Без зачёта не выйду.';
        P.zone(40, 224, 60, s => { if (seen('2.6')) return; s.zoom(1.16, 215, 112, 30); Talk.once('2.6', [['prof', 'Тема «Желание». Ваше: «Ich wünsche mir dass Alina zum Tee kommt».', { mood: 'strict' }], ['me', '«Хочу, чтобы Алина зашла на чай».'], ['prof', 'Без запятой! Желания без запятой не рассматриваются.', { pause: 30, mood: 'angry' }]], () => s.zoom(1, 0, 0, 30)); });
        P.exit(452, 224, s => s.open && wrote(s));
      },
      over(g, s) { if (s.lineAt && s.t >= s.lineAt) Book.chapterLine(g, LAST, s.t - s.lineAt, STRIP); },
      update(s) { if (s.lineAt && s.t > s.lineAt + 20 && s.t % 4 === 0 && !wrote(s)) K.sfx('type'); s.phr = K.toward(s.phr || 0, s.boss && (s.boss.phase === 3 || s.boss.over) ? 1 : 0, .05); },
      huntPath(p, s) { if (s.boss.phase < 3) { const y = Anya.y - 26; return [[Anya.x + 80, y - 6], [Anya.x - 80, y + 6]]; } const y = Anya.y - 52, m = s.boss.my, k = s.hint.level > 2 ? 1 : 0, x = Anya.x + (178 - Anya.x) * k; /* долго не выходит: ручку саму тянет к «НЕ» */ if (y > 110 && (m.miss || s.hint.level)) return [[x + 26, 74], [x - 26, 84], [x + 26, 96], [x - 26, y]]; /* уже ошиблась или давно стоит: бьёт столбом от доски до пола */ return [[x + 26, y - 10], [x - 26, y - 5], [x + 26, y + 2], [x - 26, y + 9]]; },
      penPath(p, s, o) { if (o.kind === 'ch2.ne' || o.kind === 'ch2.zachet') { const r = o.w / 2 - 2; return [[o.x + r, 72], [o.x - r, 78], [o.x + r, 86], [o.x - r, 93]]; } if (s.boss.phase === 2) return [[PAIR[1] + 50, 186], [PAIR[0] - 40, 200], [PAIR[1] + 50, 208]]; return null; },
      penEnd(p, s) { chalkHit(p, s); }, soft: (p, s) => lapped(p, s) === 'ne', // победный росчерк Аню не бьёт
      penOuch(p, s) { const m = s.boss.my; if (m.n === 2 && !m.broke && CHAIN.slice(0, 2).every(k => s.find(k).locked)) { m.broke = s.t; p.ink = .55; s.fx(p.x, p.y, { n: 30, c: 'red', kind: 'drop', v: 4, up: 1, life: 50 }); later(s, 20, () => PROF(s, 'Чернила кончаются! А замечания нет!', s.cast[0])); } },
      world(g, s, ink) {
        const m = s.boss && s.boss.my, col = ink ? '#34344a' : '#f4fff0'; if (!m) return; const T = (str, x, y, z, o = {}) => text(g, str, x, y, col, { size: z, ...o }); const f = s.phr || 0, dy = (s.shone !== undefined ? Math.min(1, (s.t - s.shone) / 14) : 0) * 3, zf = lerp(16, 12, f), y1 = lerp(76, 109, f) + dy, y2 = lerp(95, 122, f) + dy; T('Ich wünsche mir', 124, y1, zf); T('dass Alina zum Tee kommt', 124, y2, zf);
        if (s.comma !== undefined) { const k = Math.min(1, (s.t - s.comma) / 16); text(g, ',', 125 + Type.width('Ich wünsche mir', 12), y1 - 21 + 2 * k, '#ff5a5a', { size: 34, face: 'russo' }); }
        const o = m.now; if (m.n === 1 && o && !s.boss.over) { T(o.noun, 188, 116, 13, { face: 'russo' }); if (o.shown || o.color) { g.save(); g.translate(146, 117); g.scale(1.05, 1.05); chip(g, o.shown ? right(o) : o.color, -12, 0); g.restore(); } else { g.strokeStyle = col; g.lineWidth = 2; g.setLineDash([5, 4]); g.strokeRect(134, 116, 44, 14); g.setLineDash([]); } }
        if (m.n === 2) T('der Stuhl + die Lampe', 240, 116, 13, { face: 'russo', align: 'center' });
        if (m.n === 3) { const n = m.show ?? 0, pick = (id, x, a, b) => { if (m.lost === id) return; const k = clamp((n - a) / (b - a), 0, 1); if (!k) return; const A = Art.get('ch2.word.' + id), I = ink ? A.ink[Math.floor(frame / 9) % A.ink.length] : A.col, up = s.shone !== undefined && id === 'zachet' ? Math.min(1, (s.t - s.shone) / 14) : 0; const sh = id === 'ne' && s.hint.level && m.word === 2 && s.t % 90 < 34 ? s.hint.level : 0; g.save(); g.translate(x - 26 * up + Math.sin(s.t * 1.1) * sh * 1.1, 83 + 4 * up + Math.cos(s.t * .9) * sh * .6); // подсказка: «НЕ» дрожит
          g.scale(1 + .14 * up, 1 + .14 * up); g.drawImage(I, 0, 0, I.width * k, I.height, -A.w / 2, -A.h / 2 + 2, A.w * k, A.h); g.restore(); }; pick('ne', 173, 0, 2); pick('zachet', 266, 2, 7); }
      },
      draw(g, s) { for (const k of ['ne', 'zachet']) { const o = s.find(k); if (o && o.color && !o.off) text(g, k === 'ne' ? 'НЕ' : 'ЗАЧЁТ', o.x, 65, KEYS[o.color][1], { size: 40, face: 'russo', align: 'center', line: '#fffdf4', lw: 3 }); } if (s.open) Paint.put(g, Art.get('ch2.exit'), 446, 224, {}, false); },
      need: s => { const m = s.boss.my; return s.boss.over ? [] : m.n === 1 ? [m.now] : m.n === 2 ? ['stuhl', 'lampe'] : ['ne']; }, help: s => s.boss.phase === 3 ? [140, 186] : [150, 186],
      routes: (() => { const one = (c1) => [['until', s => s.boss.t > 5, 300], ['go', 70], ...(c1 !== 'blue' ? [['paint', c1, 'f', 'stuhl'], ['go', 30], ['until', s => s.find('stuhl').shown && !s.find('stuhl').color, 900], ['go', 70]] : []), ['paint', 'blue', 'f', 'stuhl'], ['jump', 108], ['wait', 60], ['jump', 80], ['go', 90], ['go', 78], ['paint', 'red', 'f', 'lampe'], ['go', 88], ['jump', 130], ['go', 358], ['jump', 398], ['go', 392], ['go', 400], ['paint', 'yellow', 'f', 'buch'], ['until', s => s.boss.phase > 1, 900]], two = [['until', s => s.boss.phase > 1 && Anya.on, 900], ['hold', ['d', 'j'], 3], ['until', () => Anya.on && Anya.y > 220, 90], ['go', 164], ['go', 174], ['paint', 'blue', 'f', 'stuhl'], ['go', 302], ['hold', 'l', 1], ['paint', 'red', 'f', 'lampe'], ['go', 340], ['until', s => s.boss.phase > 2, 1500]], up = [['until', s => s.boss.my.word === 2, 900], ['go', 74], ['jump', 108], ['wait', 60], ['jump', 150]];
        return { 'собой': [...one('blue'), ...two, ...up, ['go', 168], ['until', s => s.pen.st === 'draw', 900], ['until', s => s.boss.over, 200], ['until', s => s.open, 3000], ['exit']], 'краской': [...one('red'), ...two, ...up, ['go', 172], ['paint', 'yellow', 'u', 'ne'], ['go', 330], ['until', s => s.boss.over, 900], ['until', s => s.open, 3000], ['exit']] }; })() }),
  ] });
})();
