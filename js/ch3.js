// Глава 3. Банк: побег вниз с девятого этажа. Краска сереет за 8 секунд, серость ползёт к яркому, шуба взрывается цветом.
//   Свои предметы: ch3.x.stack (стопка до потолка), .cab (шкаф), .pasta (12 пачек), .lock (замок), .hatch (люк), .memo (летящий бланк), .clock (часы босса).
//   run(s, [...], конец) — маленькие сценки: число — подождать, функция — сделать, массив — диалог.
(() => {
  const { walk, part, drops, sparks, word, emit, flow, sfx, toward, rides, body } = Things.kit, top = (o, y, w, x = {}) => ({ x: o.x - w / 2, y: o.y - y, w, h: 6, one: 1, ...x });
  const COL = ['blue', 'red', 'yellow'], NAVY = '#141c46', TAU = Math.PI * 2;
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ===================== Мелкое искусство главы =====================
  const cn = (w, h, f) => { const k = Sketch.mk(w * 2, h * 2), g = k.getContext('2d'); g.scale(2, 2); g.lineJoin = g.lineCap = 'round'; f(g); return k; };
  const add = (id, w, h, f, o = {}) => Art.add('ch3.x.' + id, () => Sketch.art(cn(w, h, f), { px: 2, halo: 2, ax: w / 2, ay: h - 2, hatch: .6, ...o }));
  const box = (g, x, y, w, h, r, fill, line = NAVY, lw = 1.6) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };
  const poly = (g, p, fill, line = NAVY, lw = 1.6) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };
  const line = (g, col, w, ...p) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const oval = (g, x, y, a, b, col, ln) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fillStyle = col; g.fill(); if (ln) { g.strokeStyle = ln; g.lineWidth = 1.4; g.stroke(); } };
  const label = (g, s, x, y, z, col) => { g.font = Type.font(z, 'russo'); g.textAlign = 'center'; g.fillStyle = col; g.fillText(s, x, y); };
  // Лицо: e — глаза (open, shut, angry, sad), m — рот (flat, smile, o, wave)
  const face = (g, x, y, k, e = 'open', m = 'flat') => {
    for (const d of [-1, 1]) { const X = x + d * 7 * k; if (e === 'shut') { g.strokeStyle = NAVY; g.lineWidth = 1.7 * k; g.beginPath(); g.arc(X, y + k, 3 * k, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } else { oval(g, X, y, 3.7 * k, 4.4 * k, '#fff', NAVY); oval(g, X + k, y + .6 * k, 1.7 * k, 2.1 * k, NAVY); } if (e === 'angry') line(g, NAVY, 2 * k, X - d * 4 * k, y - 4 * k, X + d * 4 * k, y - 7 * k); if (e === 'sad') line(g, NAVY, 1.6 * k, X - d * 4 * k, y - 7.6 * k, X + d * 4 * k, y - 5 * k); }
    g.strokeStyle = NAVY; g.lineWidth = 1.7 * k; g.beginPath(); if (m === 'smile') g.arc(x, y + 5 * k, 4 * k, .3, 2.84); else if (m === 'o') g.arc(x, y + 9 * k, 2.4 * k, 0, 7); else if (m === 'wave') { g.moveTo(x - 5 * k, y + 9 * k); g.quadraticCurveTo(x - 2 * k, y + 6 * k, x, y + 9 * k); g.quadraticCurveTo(x + 2 * k, y + 12 * k, x + 5 * k, y + 8 * k); } else { g.moveTo(x - 4 * k, y + 9 * k); g.lineTo(x + 4 * k, y + 9 * k); } g.stroke();
  };
  const EYES = { '': 'open', blue: 'sad', red: 'angry', yellow: 'shut' }, MOUTH = { '': 'flat', blue: 'wave', red: 'wave', yellow: 'smile' };
  const PAPERS = { '': ['#f4f6ff', '#c4d2f4', '#e8485a'], yellow: ['#fff4b0', '#ffcf4a', '#e89a1c'] };
  const sheets = (g, x, y, w, h, c, amp = 6, sd = 3) => { const P = PAPERS[c]; for (let i = 0; i * 4 < h; i++) { const o = (hash(sd + i) - .5) * amp; box(g, x + o, y - i * 4 - 4, w, 4, .8, i % 7 === 3 ? P[2] : i % 3 === 1 ? P[1] : P[0], NAVY, .7); } };
  // Стопка
  add('stack', 54, 136, g => { sheets(g, 9, 133, 36, 128, ''); box(g, 8, 84, 38, 15, 2, '#ffe05a'); label(g, 'СРОЧНО', 27, 94.5, 7.6, '#8a2020'); box(g, 13, 28, 30, 27, 3, '#fff'); face(g, 28, 37, .95); });
  add('stack.blue', 96, 46, g => { oval(g, 48, 39, 46, 5.6, '#5eb2f4', '#123a7a'); g.beginPath(); g.moveTo(10, 40); g.quadraticCurveTo(26, 30, 30, 14); g.quadraticCurveTo(48, 0, 66, 14); g.quadraticCurveTo(70, 30, 86, 40); g.closePath(); g.fillStyle = '#a8d8fa'; g.fill(); g.strokeStyle = '#123a7a'; g.lineWidth = 1.6; g.stroke(); for (const y of [16, 23, 30, 36]) line(g, '#2466c4', 1, 31 - (y - 14) * .7, y, 65 + (y - 14) * .7, y); box(g, 34, 10, 28, 22, 3, '#eefaff', '#123a7a'); face(g, 48, 18, .85, 'sad', 'wave'); });
  add('stack.red', 64, 48, g => { for (let i = 0; i < 6; i++) poly(g, [i % 2 ? 6 : 12, 44 - i * 6, i % 2 ? 58 : 52, 44 - i * 6, i % 2 ? 52 : 58, 38 - i * 6, i % 2 ? 12 : 6, 38 - i * 6], i % 2 ? '#f2504a' : '#ffa08c', '#4a0c18'); box(g, 5, 4, 54, 8, 3, '#ffd6cc', '#4a0c18'); box(g, 18, 14, 28, 21, 3, '#ffd6cc', '#4a0c18'); face(g, 32, 23, .8, 'angry', 'wave'); });
  add('stack.yellow', 58, 42, g => { sheets(g, 9, 39, 40, 34, 'yellow', 4); box(g, 14, 11, 30, 22, 3, '#fff8d0', '#6a3a08'); face(g, 29, 20, .85, 'shut', 'smile'); });
  for (const c of ['', ...COL]) {
    const s = c ? '.' + c : '', B = { '': ['#8aa6e0', '#6a88c8', '#4a64a4', '#eef2ff'], blue: ['#8cd0ff', '#4c9cec', '#2466c4', '#eefaff'], red: ['#ff8c78', '#ea4450', '#a81528', '#ffd6cc'], yellow: ['#ffe884', '#ffc43c', '#d88a14', '#fff8d0'] }[c];
    // Шкаф
    add('cab' + s, 78, 56, g => {
      if (c === 'blue') oval(g, 39, 51, 36, 4, '#5eb2f4', '#123a7a'); for (const x of [21, 53]) oval(g, x, 51, 4, 3, NAVY);
      box(g, 16, 3, 46, 46, 3, B[1]); box(g, 14, 2, 50, 6, 2, B[0]); g.fillStyle = B[2]; g.fillRect(55, 9, 6, 39);
      if (c === 'red') { box(g, 6, 27, 50, 17, 2, B[0]); box(g, 3, 25, 8, 21, 2, B[3]); line(g, NAVY, 2.4, 1, 35, 7, 35); } else if (c === 'yellow') { box(g, 2, 28, 54, 10, 2, B[0]); box(g, 1, 26, 7, 14, 2, B[3]); } else { box(g, 20, 29, 34, 16, 2, B[0]); box(g, 31, 34, 12, 4, 1, B[3]); }
      face(g, 37, 16, .95, EYES[c], c === 'red' ? 'o' : MOUTH[c]);
    }, { ay: 54 });
    // Двенадцать пачек, связка у края
    const N = { '': ['#ffd05a', '#c8283c'], blue: ['#9ad8ff', '#2466c4'], red: ['#ffa08c', '#c01c34'], yellow: ['#fff0a0', '#e89a1c'] }[c];
    add('pasta' + s, 66, 52, g => { for (let r = 0; r < 4; r++) for (let i = 0; i < 2 - (r === 3); i++) { const x = 4 + i * 29 + r % 2 * 2 + (r === 3 ? 12 : 0), y = 38 - r * 11.5; box(g, x, y, 28, 11, 2, N[0]); g.fillStyle = N[1]; g.fillRect(x + 6, y + 1, 16, 9); if (r !== 1) label(g, 'спагетти', x + 14, y + 7.2, 3.4, '#fff'); } box(g, 16, 25, 34, 14, 3, '#fff'); face(g, 33, 30, .7, EYES[c], c === 'red' ? 'o' : c === 'yellow' ? 'smile' : 'flat'); });
    // Замок
    add('lock' + s, 50, 58, g => { for (const [w, q] of [[9, NAVY], [5.4, B[3]]]) { g.beginPath(); g.moveTo(13, 28); g.lineTo(13, 18); g.arc(25, 18, 12, Math.PI, 0); g.lineTo(37, 28); g.strokeStyle = q; g.lineWidth = w; g.stroke(); } box(g, 4, 25, 42, 30, 6, B[1]); g.fillStyle = B[0]; g.fillRect(8, 28, 34, 4); face(g, 25, 36, .95, EYES[c], MOUTH[c]); });
    // Люк шириной 112
    if (!c) add('hatch', 116, 20, g => { box(g, 2, 3, 112, 14, 3, '#7a98d8'); for (let i = 0; i < 7; i++) poly(g, [4 + i * 16, 15, 10 + i * 16, 5, 16 + i * 16, 5, 10 + i * 16, 15], '#ffd06a', null); box(g, 42, 1, 32, 17, 3, '#eef2ff'); face(g, 58, 7, .65); }, { ay: 3 });
    else add('hatch' + s, 116, 44, g => { if (c === 'yellow') poly(g, [12, 5, 104, 5, 96, 42, 20, 42], 'rgba(255,240,150,.45)', null); if (c === 'blue') for (let i = 0; i < 8; i++) line(g, i % 2 ? '#5eb2f4' : '#eefaff', 3, 20 + i * 11, 6, 21 + i * 10.6, 40); for (const d of [0, 1]) { g.save(); if (d) { g.translate(116, 0); g.scale(-1, 1); } poly(g, [2, 3, 10, 3, 18, 40, 9, 42], B[1]); poly(g, [2, 3, 10, 3, 11, 9, 3, 9], B[3]); g.restore(); } }, { ay: 3 });
  }
  // Бланк, кораблик, самолётик, светящийся лист
  add('memo', 46, 36, g => { g.translate(23, 18); g.rotate(-.12); box(g, -19, -13, 38, 26, 2, '#fffaf0'); line(g, '#a8b4d8', 1.2, -14, 9, 14, 9); face(g, 0, -4, .85, 'angry', 'flat'); poly(g, [11, -13, 19, -13, 19, -5], '#e8485a'); }, { ay: 18, boil: 3 });
  add('memo.blue', 56, 40, g => { poly(g, [28, 3, 44, 24, 12, 24], '#d4f0ff', '#123a7a'); poly(g, [3, 21, 53, 21, 42, 37, 14, 37], '#5eb2f4', '#123a7a'); face(g, 28, 26, .55, 'shut', 'smile'); }, { ay: 20 });
  add('memo.red', 54, 32, g => { poly(g, [2, 16, 52, 3, 40, 21, 18, 22], '#a81528', '#4a0c18'); poly(g, [2, 16, 52, 3, 30, 8, 9, 5], '#f2504a', '#4a0c18'); poly(g, [18, 18, 52, 3, 22, 29], '#ffa08c', '#4a0c18'); }, { ay: 16 });
  add('memo.yellow', 62, 26, g => { box(g, 2, 4, 58, 17, 3, '#fff4b0', '#6a3a08'); box(g, 2, 4, 58, 5, 2, '#ffcf4a', '#6a3a08'); face(g, 31, 12, .5, 'shut', 'smile'); }, { ay: 13 });
  // Часы босса: рисунок художника, но наклейкой; в цвете — подкрашенный циферблат
  const dial = c => cn(116, 116, g => { g.drawImage(Art.get('ch3.clock').col, 2, 2, 112, 112); if (c) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .38; g.fillStyle = { blue: '#4aa4f4', red: '#f2504a', yellow: '#ffd23c' }[c]; g.fillRect(0, 0, 116, 116); } });
  for (const c of ['', ...COL]) Art.add('ch3.x.clock' + (c && '.' + c), () => Sketch.art(dial(c), { px: 2, halo: 2, ax: 58, ay: 58 }));
  for (const [n, t] of [[9, 'опенспейс'], [8, 'клерки'], [6, 'архив'], [4, 'гардероб'], [3, 'шахта'], [1, 'выход']]) add('floor' + n, 66, 54, g => { box(g, 2, 2, 62, 50, 4, '#22306a'); box(g, 5, 5, 56, 44, 3, '#2c4490', '#8aa4e0', 1.2); label(g, n, 24, 36, 27, '#ffd06a'); poly(g, [42, 18, 56, 18, 49, 30], '#e8485a', null); label(g, t, 33, 46, 7, '#eef2ff'); }, { halo: 0, hatch: .5 });

  // Тележка с бумагами: начальница загораживает ею проход
  add('cart', 48, 98, g => { for (const x of [11, 37]) oval(g, x, 92, 5, 5, '#44445a', NAVY); box(g, 3, 80, 42, 8, 2, '#a81528'); sheets(g, 7, 80, 34, 72, '', 5, 11); box(g, 5, 28, 38, 22, 3, '#c8283c'); label(g, 'СТОП', 24, 43.5, 11, '#fff'); poly(g, [8, 8, 40, 8, 36, 2, 13, 3], '#f4f6ff'); });

  // ===================== Свои предметы =====================
  const stairs = [[-46, 38], [4, 80], [54, 120]];
  Things.def('ch3.x.stack', {
    art: 'ch3.x.stack', w: 44, h: 130, nomix: 1, solid: o => ({ x: o.x - 20, y: o.y - o.h, w: 40, h: o.h }),
    blue: { line: ['me', 'Копию! И копию копии!'], update(o, s) { if (o.t === 1) sfx('splash'); if (o.t > 10) flow(s, 'slick', o.dir > 0 ? o.x - 46 : o.x - 150, o.y, 196, 4, { vx: 1.8 * o.dir, o }); if (o.t < 60 && o.t % 3 === 0) part(s, 'sheet', o.x + (hash(o.t) - .5) * 40, o.y - 30, { vx: o.dir * (1 + hash(o.t + 3) * 2), vy: -1.5, g: .07, life: 60, r: 5, c: '#cfeaff' }); if (o.t % 7 === 0) drops(s, o.x, o.y - 26, 1, 1.4); } },
    red: { line: ['me', 'Срочно! Но не мне!'], solid: o => top(o, 34, 56, { bounce: 10 }), update(o) { if (o.t === 1) { sfx('bounce'); o.sq = .4; } o.jig = o.t < 20 ? 2 : 0; } },
    yellow: { light: 100, line: ['me', 'Окно закрыто! И форточка!'], update(o, s) { if (o.t < 30 && o.t % 10 === 1) sfx('paper'); if (o.t % 20 === 0) sparks(s, o.x, o.y - 60, 1); }, solid: o => stairs.filter((p, i) => o.t > i * 9).map(([x, y]) => ({ x: o.x + x * o.dir - 23, y: o.y - y, w: 46, h: 6, one: 1 })),
      front(g, o, X, Y) { stairs.forEach(([x, y], i) => { const k = clamp((o.t - i * 9) / 14, 0, 1); if (!k) return; const u = X + x * o.dir * k, v = Y - 20 - (y - 20) * k; oval(g, u, v + 3, 34, 11, 'rgba(255,214,70,.3)'); for (const [d, c] of [[4, '#ffcf4a'], [0, '#fff4b0']]) { g.fillStyle = '#6a3a08'; g.fillRect(u - 24, v + d - 1, 48, 6); g.fillStyle = c; g.fillRect(u - 23, v + d, 46, 4); } }); } },
  });

  Things.def('ch3.x.cab', {
    art: 'ch3.x.cab', w: 46, h: 48,
    blue: { line: ['me', 'Обед с часу до часу!'], enter(o) { o.my = { up: 0 }; }, leave(o) { o.oy = 0; }, solid: o => top(o, 46 + (o.my.up || 0), 50),
      update(o, s) { const m = o.my, b = body(s), on = rides(o, s), was = m.up; m.up = toward(m.up, on ? 66 : 8, on ? .8 : 1.2); if (on) b.y -= m.up - was; o.oy = -m.up; if (o.t === 1) sfx('splash'); if (o.t % 4 === 0) drops(s, o.x + (hash(o.t) - .5) * 40, o.y - m.up, 1, 1.8); },
      back(g, o, X, Y) { const u = (o.my.up || 0) + 5, y0 = Y - (o.oy || 0); for (const [w, c] of [[22, '#2466c4'], [18, '#5eb2f4'], [6, '#d4f0ff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(X - w - 5, y0); g.quadraticCurveTo(X - w * .5, y0 - u * .4, X - w * .7, y0 - u); g.lineTo(X + w * .7, y0 - u); g.quadraticCurveTo(X + w * .5, y0 - u * .4, X + w + 5, y0); g.fill(); } } },
    red: { line: ['me', 'Кто брал мою скрепку?!'], solid: o => top(o, 46, 50, { bounce: 9 }), update(o, s) { if (o.t === 6) { sfx('stamp'); if (s.onPunch) s.onPunch(o); for (let i = 0; i < 5; i++) part(s, 'sheet', o.x - 20 * o.dir, o.y - 26, { vx: -o.dir * (1 + i * .5), vy: -2 - i * .3, g: .1, life: 50, r: 5, c: '#ffd6cc' }); } } },
    yellow: { light: 60, solid: o => [top(o, 46, 50), { x: o.x - 38, y: o.y - 25, w: 30, h: 6, one: 1 }] },
  });

  // Спагетти: связка стоит у края, мост тянется вправо на o.span
  const reach = o => (o.span || 170) * clamp((o.t - 6) / 26, 0, 1);
  const strands = (g, o, X, Y, f, cols) => { const L = reach(o); if (L < 4) return; for (const [w, off, c] of cols) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= L; i += 6) g.lineTo(X + 22 + i, Y + off + f(i, off)); g.stroke(); } };
  Things.def('ch3.x.pasta', {
    art: 'ch3.x.pasta', w: 58, h: 46, nomix: 1,
    blue: { solid: o => { const S = o.span || 170, n = Math.floor(reach(o) / 17), r = []; for (let i = 0; i < n; i++) r.push({ x: o.x + 22 + i * 17, y: o.y + 9 * Math.sin((i + .5) * 17 / S * Math.PI), w: 18, h: 7, one: 1, carry: 1.5, anim: 1 }); return r; }, update(o, s) { if (o.t === 6) sfx('splash'); if (o.t % 8 === 0) part(s, 'puff', o.x + 30 + hash(o.t) * 120, o.y, { vy: -.7, life: 40, r: 4, c: '#eefaff' }); },
      front(g, o, X, Y) { const S = o.span || 170; strands(g, o, X, Y, (i, q) => 9 * Math.sin(i / S * Math.PI) + Math.sin(i / 9 - o.t * .18 + q) * 1.6, [[13, 5, '#123a7a'], [10, 5, '#5eb2f4'], [2, 1.5, '#eefaff'], [2, 5, '#9ad8ff'], [2, 8, '#2466c4']]); } },
    red: { solid: o => ({ x: o.x + 22, y: o.y - 3, w: Math.max(1, reach(o)), h: 7, one: 1, bounce: 7.6, anim: 1 }), update(o) { if (o.t === 6) sfx('bounce'); },
      front(g, o, X, Y) { strands(g, o, X, Y, i => -Math.abs(Math.sin(i / 11)) * 7 + 3, [[8, 3, '#4a0c18'], [5, 3, '#f2504a'], [1.6, 2, '#ffd6cc']]); } },
    yellow: { light: 70, solid: o => ({ x: o.x + 22, y: o.y, w: Math.max(1, reach(o)), h: 8, one: 1, anim: 1 }), update(o) { if (o.t === 32) sfx('land'); },
      front(g, o, X, Y) { strands(g, o, X, Y, () => 0, [[14, 5, '#6a3a08'], [11, 5, '#ffcf4a'], [1.6, 1, '#fff8d0'], [1.2, 4, '#c98a12'], [1.2, 7, '#c98a12'], [1.6, 9, '#ffe884']]); } },
  });

  Things.def('ch3.x.coat', { art: 'coat', w: 62, h: 66, nomix: 1, blue: {}, red: {}, yellow: { light: 120 } });
  const VISA = ['Клац! Это виза!', 'Клац! Теперь две визы!'];
  Things.def('ch3.x.lock', {
    art: 'ch3.x.lock', w: 44, h: 54, nomix: 1, on: { open(o, s) { if (s.unlock) s.unlock(o); } },
    blue: { update(o, s) { if (o.t % 6 === 0) drops(s, o.x, o.y - 20, 1, 1.2); flow(s, 'slick', o.x - 70, 224, 90, 4, { vx: -1.2, o }); } },
    red: { update(o, s) { o.jig = 2; if (o.t % 50 === 0) { o.sq = -.25; sfx('land'); emit(s, o, 'push', 60, { pow: 2 }); } } },
    yellow: { light: 130, update(o, s) { if (o.t % 14 === 0) sparks(s, o.x, o.y - 30, 1); } },
  });

  Things.def('ch3.x.hatch', {
    art: 'ch3.x.hatch', w: 112, h: 14, anchor: 'top', nomix: 1, solid: o => ({ x: o.x - 56, y: o.y, w: 112, h: 14 }),
    blue: { solid: () => null, enter: (o, s) => spill(s, o, 'blue'), update(o, s) { if (o.t === 1) sfx('splash'); if (o.t % 2 === 0) drops(s, o.x + (hash(o.t) - .5) * 80, o.y + 10, 1, 1.2); const b = body(s); if (Math.abs(b.x - o.x) < 50 && b.y > o.y && b.y < o.y + 170) b.vy = Math.min(b.vy, 4.2); },
      back(g, o, X, Y) { const L = Math.min(150, o.t * 7), a = g.globalAlpha; g.globalAlpha = a * .45; g.fillStyle = '#5eb2f4'; g.fillRect(X - 42, Y + 6, 84, L); g.globalAlpha = a * .75; g.strokeStyle = '#eefaff'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 9; i++) { const v = (o.t * 7 + i * 43) % Math.max(20, L); g.moveTo(X - 38 + i * 9.4, Y + 6 + Math.min(L, v)); g.lineTo(X - 38 + i * 9.4, Y + 6 + Math.min(L, v + 16)); } g.stroke(); g.globalAlpha = a; } },
    red: { solid: () => null, enter(o, s) { spill(s, o, 'red'); sfx('stamp'); s.shake(6); for (let i = 0; i < 12; i++) part(s, 'chip', o.x + (hash(i) - .5) * 90, o.y + 4, { vx: (hash(i + 9) - .5) * 6, vy: -4 * hash(i + 3), g: .22, life: 50, c: i % 2 ? '#f2504a' : '#ffd06a', r: 4 }); },
      update(o, s) { if (o.t !== 16 || o.echo) return; const q = s.things.filter(z => z.kind === o.kind && z.y > o.y && !z.color).sort((a, b) => a.y - b.y)[0]; if (q) { q.echo = 1; Things.paint(q, 'red', { quiet: 1 }); Paint.blob(q.x, q.y, 80, 'red'); word(s, q.x, q.y - 14, 'БАХ!', '#d4232f', { r: 16 }); } } }, // отлетевшая крышка выбивает и следующий люк
    yellow: { light: 120, solid: () => null, enter(o, s) { spill(s, o, 'yellow'); sfx('light'); }, update(o, s) { if (o.t % 10 === 0) sparks(s, o.x + (hash(o.t) - .5) * 80, o.y + 10, 1); } },
  });

  // Бланк летит влево. Синий — кораблик, красный — самолётик обратно начальнице, жёлтый висит ступенью
  Things.def('ch3.x.memo', {
    art: 'ch3.x.memo', w: 40, h: 28, anchor: 'air', nomix: 1,
    always(o, s) {
      o.busy = 1; const v = s.slow || 1; o.base.x = o.x; o.base.y = o.y; o.n = (o.n || 0) + 1; o.nopaint = o.color ? 1 : 0; if (o.x < -50 || o.x > s.w + 80 || o.y > 330) { o.gone = 1; return; }
      if (!o.color) { o.x -= 1.45 * v; o.y = o.home.y + Math.sin(o.n / 24) * 9; if (o.k >= 1 && !s.lock && Math.abs(Anya.x - o.x) < 22 && o.y + 11 > Anya.y - 50 && o.y - 11 < Anya.y && Anya.hurt(o.x)) { s.fx(o.x, o.y, { n: 8, kind: 'paper', c: '#fffaf0', v: 3 }); o.gone = 1; } }
      else if (o.color === 'blue') { o.y = toward(o.y, 214, 2.6); if (o.y > 208) o.x -= 1.9; if (o.t % 8 === 0) drops(s, o.x + 18, o.y + 8, 1, .8); }
      else if (o.color === 'red') { const b = s.boss, tx = b?.my.x ?? s.w + 90, d = Math.hypot(tx - o.x, 176 - o.y); if (o.t < 14) { o.x -= 1; return; } o.x += (tx - o.x) / d * 5.4; o.y += (176 - o.y) / d * 5.4; if (o.t % 3 === 0) part(s, 'puff', o.x - 20, o.y, { life: 18, r: 3, c: '#ffd6cc' }); if (d < 16) { o.gone = 1; sfx('paper'); s.fx(o.x, o.y, { n: 12, kind: 'paper', c: '#f2504a', v: 3.4 }); if (b) b.my.ouch = 50; } }
    },
    blue: { solid: o => ({ x: o.x - 25, y: o.y - 3, w: 50, h: 6, one: 1 }) }, red: { line: ['me', 'Я акт о потере акта! Акт потерян!'] }, yellow: { light: 40, solid: o => ({ x: o.x - 29, y: o.y - 9, w: 58, h: 6, one: 1 }) },
  });

  // Часы: цвет пускает время
  Things.def('ch3.x.clock', {
    art: 'ch3.x.clock', w: 112, h: 132, anchor: 'wall', nomix: 1, always(o) { o.sq = clamp(o.sq || 0, -.07, .07); }, // стрелки рисует страница: сильно сжиматься нельзя
   
    blue: { update(o, s) { if (o.t % 6 === 0) drops(s, o.x + (hash(o.t) - .5) * 90, o.y + 46, 1, 1); } }, red: { update(o) { if (o.t % 30 === 0) { o.sq = .07; sfx('land'); } } }, yellow: { light: 160, update(o, s) { if (o.t % 9 === 0) sparks(s, o.x + (hash(o.t) - .5) * 100, o.y + 20, 1); } },
  });

  // ===================== Помощники сцен =====================
  const after = (s, n, f) => (s.tm = s.tm || []).push([s.t + n, f]);
  function run(s, list, end) { s.cut = list.slice(); s.cutN = 0; s.cutEnd = end; s.lock = true; }
  function actor(s, who, x, y = 224, o = {}) { const a = { who, x, y, to: x, face: 1, pose: 'idle', v: 1.5, way: 0, ...o }; (s.ac = s.ac || {})[who] = a; return a; }
  // Под замком ядро никого не поворачивает: взгляды сцены ставим сами, все смотрят друг на друга
  function meet(s, L) {
    const ids = [...new Set(L.map(l => l[0]))].filter(id => id !== 'anya' && id !== 'me'), A = Anya; s.looks = {};
    for (const id of ids) { const r = Play.who(id); if (!r || Math.abs(r.o.x - A.x) < 5) continue; s.looks[id] = A.x < r.o.x ? -1 : 1; if (!s.looks.anya) A.face = s.looks.anya = -s.looks[id]; }
  }
  const gaze = s => { const n = s.find('nik'); if (n && !n.color && Math.abs(n.x - Anya.x) > 6) n.look = Anya.x < n.x ? -1 : 1; }; // Никита смотрит на Аню
  // Большое пятно: в опенспейсе один мазок открывает заметно больше комнаты
  const wide = (o, c) => Paint.blob(o.x, Math.min(o.y - 30, 165), 132, c, { kind: 'splash', t: 46 });
  function tick0(s) {
    if (s.tm && s.tm.length) { const L = s.tm.filter(q => q[0] <= s.t); if (L.length) { s.tm = s.tm.filter(q => q[0] > s.t); for (const q of L) q[1](s); } }
    for (const k in s.ac || {}) { const a = s.ac[k]; if (a.x === a.to) { a.go = 0; continue; } const d = Math.sign(a.to - a.x); a.x = toward(a.x, a.to, a.v); a.way += a.v; a.face = d; a.go = 1; if (a.x === a.to) { a.go = 0; if (a.look) a.face = a.look; } }
    if (!s.cut || Talk.on) return;
    if (s.cutN > 0) { s.cutN--; return; } const q = s.cut.shift();
    if (q === undefined) { s.cut = null; s.lock = false; s.looks = null; const f = s.cutEnd; s.cutEnd = null; if (f) f(s); } else if (typeof q === 'number') s.cutN = q; else if (typeof q === 'function') q(s); else { meet(s, q); Talk.say(q); }
  }
  function people(g, s) { for (const k in s.ac || {}) { const a = s.ac[k]; if (a.hide || a.x < s.cam - 60 || a.x > s.cam + 540) continue; const id = a.art || a.who + '.' + (a.go ? 'walk' : a.pose); oval(g, a.x, a.y + .5, 15, 2.6, 'rgba(40,30,56,.22)'); Paint.put(g, a.go && !a.art ? Art.run(id, a.way) : Art.anim(id, s.t), a.x, a.y - (a.hop || 0), { flip: a.face < 0 }, a.ink ? !Paint.at(a.x, a.y - 30) : false); } }
  const yell = (s, who, str, at, gap = 370) => { if (s.t - (s.yelled ?? -999) < gap) return false; s.yelled = s.t; Talk.bark(who, str, at); return true; };
  // Красивый финальный разлив у выхода: идёт волной слева направо
  function flood(s, x0, x1, y = 130) { const n = Math.max(1, Math.round((x1 - x0) / 115)); for (let i = 0; i <= n; i++) after(s, i * 5, () => { Paint.blob(x0 + (x1 - x0) * i / n, y + (i % 2 ? 34 : -34), 118, ['blue', 'yellow', 'red'][i % 3], { t: 34 }); }); Sound.sfx.splash(); }
  const finish = (P, x) => P.art('ch3.exit', x, 224).zone(x - 130, 224, 60, s => flood(s, x - 440, x + 60));
  const room = (P, name, y, floor, day = '') => { P.back('ch3.sky' + day, .03).back('ch3.city' + day, .15, 44).back('ch3.wall.' + name + day, .5); if (y) P.back('ch3.mid.' + name + day, .8, y); return P.ground(0, 224, P.w, 'ch3.' + floor + day); }; // day: '.late' — поздний день, '.gold' — закат, пусто — ночь
  const ART = ['ch3.*', 'ch5.grey.small', 'ch5.grey.small.1', 'ch5.grey.small.wow', 'ch4.train', 'alina', 'alina.wave', 'chief', 'deputy', 'clerk', 'coat', 'anyacoat.blue', 'anyacoat.red', 'anyacoat.yellow', 'stamp', 'flower', 'nik', 'printer', 'sloth'];
  const hands = (g, x, y, m, jit, v, k = 1) => { Paint.put(g, Art.get('ch3.hand.h'), x, y, { rot: (5 + m) / 12 * TAU, s: k }, v); Paint.put(g, Art.get('ch3.hand.m'), x, y, { rot: m * TAU + jit, s: k }, v); };
  const greyArt = (t, wow) => Art.get(wow ? 'ch5.grey.small.wow' : Math.floor(t / 14) % 2 ? 'ch5.grey.small.1' : 'ch5.grey.small');
  const land = ['until', () => Anya.on, 300]; // шаг маршрута: дождаться приземления

  // --- Шкаф, который столкнули в яму: становится мостом ---
  function sinking(s, q, edge, x, y) { if (!q.down && q.x > 474 && q.x < edge) { q.x += .7; if (s.t % 8 === 0) s.fx(q.x + 8, q.y + q.h, { n: 1, kind: 'dust', v: .8, g: 0 }); } // стронулся с места — дальше едет сам
    if (!q.down && q.x >= edge) { q.down = 1; q.shove = 0; sfx('land'); } if (q.down !== 1) return; q.x = toward(q.x, x, 3); q.vv = (q.vv || 0) + .5; q.y = Math.min(y, q.y + q.vv); if (q.y === y && q.x === x) { q.down = 2; s.shake(6); sfx('stamp'); s.fx(q.x + 30, q.y, { n: 16, kind: 'dust', v: 3, g: 0, r: 4 }); Paint.blob(q.x + 30, q.y - 10, 90, 'red'); } }

  // ===================== 3.1 Девятый этаж =====================
  const p31 = {
    id: '3.1', w: 1440, start: [92, 224], fade: 480, mix: [],
    build(P) {
      room(P, 'open', 137, 'carpet', '.late').art('ch3.x.floor9', 60, 140).art('ch3.cooler', 640, 224).art('ch3.plant', 1010, 224).art('ch3.poster', 1300, 130);
      P.thing('ch3.x.stack', 'stack', 410, 224); P.solid(520, 60, 92, 14, 'ch3.shelf'); P.note(566, 56);
      P.paper('a', 706, 174, 60, 10); P.paper('b', 776, 134, 72, 10); P.thing('ch3.x.cab', 'cab', 864, 224, { range: 60 }); P.blk = P.solid(890, 128, 60, 96, 'ch3.block');
      P.thing('printer', 'printer', 1050, 224, { key: true }); P.pit(1110, 130); P.paper('c', 1146, 206, 58, 10);
      P.onPunch = o => { const i = P.solids.indexOf(P.blk); if (i < 0 || o.dir < 0) return; P.solids.splice(i, 1); P.shake(9); Sound.sfx.stamp(); word(P, 920, 110, 'БАХ!', '#d4232f', { r: 20 }); Paint.blob(930, 170, 110, 'red'); for (let k = 0; k < 22; k++) part(P, k % 2 ? 'chip' : 'sheet', 890 + hash(k) * 60, 130 + hash(k + 40) * 90, { vx: 2 + hash(k + 9) * 5, vy: -5 * hash(k + 5), g: .2, life: 70, r: 5, c: k % 2 ? '#8aa6e0' : '#fffaf0' }); }; // красный ящик вышибает стену
      const ch = actor(P, 'chief', 300, 224, { face: -1 });
      P.zone(150, 224, 60, s => run(s, [[['chief', 'Анна, это на пять минуточек.'], ['anya', 'Рабочий день до шести.'], ['chief', 'Вот! Ещё целых две минуты!', { mood: 'sly' }], ['anya', 'Уже сорок минут как две минуты.', { pause: 40, mood: 'grump' }]], () => { ch.to = 1520; ch.v = 2.6; }]));
      P.safe(480).safe(960); finish(P, 1390).exit(1390, 224);
    },
    // Синий принтер: бумажная река перекрывает яму и держит, пока не высохла
    draw(g, s) {
      if (s.river) { const k = clamp((s.t - s.riverT) / 20, 0, 1), L = 138 * k; for (const [y, h, c] of [[222, 11, '#123a7a'], [223, 8, '#5eb2f4'], [223, 2, '#eefaff']]) { g.fillStyle = c; g.fillRect(1106, y, L, h); } g.fillStyle = '#fffdf6'; for (let i = 0; i < 5; i++) { const u = (i * 30 + s.t * 1.4) % 150; if (u < L - 14) g.fillRect(1108 + u, 226 + Math.sin(s.t / 9 + i), 12, 3); } }
      people(g, s);
    },
    world(g, s) { Paint.put(g, Art.get('ch3.clock'), 232, 130, { s: .78 }); hands(g, 232, 130, 58 / 60, Math.sin(s.t * .5) * .05 * (s.t % 90 < 30 ? 1 : .2), undefined, .78); },
    onPaint: wide,
    onMiss(c, aim, x, y, s) { if (s.rang || Math.abs(x - 232) > 62 || y > 200) return; s.rang = s.t; Sound.sfx.menu(); Talk.bark('me', 'Шесть? Тише. Она услышит.', { x: 232, y: 84 }); }, // мазнули по часам — часы отвечают
    update(s) { // краска выдыхается: первый раз, когда это видно, Аня объясняет почему
      const pr = s.find('printer'), wet = pr.color === 'blue' && pr.t > 30; if (wet && !s.river) { s.river = { x: 1106, y: 223, w: 138, h: 8, one: 1, carry: .8 }; s.riverT = s.t; s.solids.push(s.river); } else if (!wet && s.river) { s.solids.splice(s.solids.indexOf(s.river), 1); s.river = null; }
      tick0(s); if (!s.dry && !s.lock && s.things.some(o => o.color && o.blink && Math.abs(o.x - Anya.x) < 330)) { s.dry = 1; Talk.bark('anya', 'Краска выдыхается. Понимаю её.', { get x() { return Anya.x; }, get y() { return Anya.y - 62; } }); }
    },
    need: () => Anya.x < 440 ? ['stack'] : Anya.x < 940 ? ['a', 'b', 'cab'] : ['printer', 'c'], help: () => Anya.x < 440 ? [340, 172] : Anya.x < 940 ? [860, 146] : [1175, 196],
    routes: {
      'река': [['go', 360], ['paint', 'blue', 'f', 'stack'], ['go', 676], ['paint', 'yellow', 'f', 'a'], ['go', 664], ['jump', 736], ['go', 752], ['paint', 'yellow', 'f', 'b'], ['jump', 806], ['jump', 905], ['go', 1010], ['paint', 'blue', 'f', 'printer'], ['wait', 50], ['go', 1300], ['exit']],
      'смыла': [['go', 360], ['paint', 'blue', 'f', 'stack'], ['go', 676], ['paint', 'yellow', 'f', 'a'], ['go', 664], ['jump', 736], ['go', 752], ['paint', 'yellow', 'f', 'b'], ['jump', 806], ['jump', 905], ['go', 1010], ['paint', 'yellow', 'f', 'printer'], ['wait', 50], ['go', 1036], ['jump', 1094], ['jump', 1142], ['exit']],
      'лестница': [['go', 360], ['paint', 'yellow', 'f', 'stack'], ['wait', 30], ['go', 330], ['jump', 366], ['jump', 414], ['jump', 464], ['jump', 540], ['go', 566], ['go', 650], land, ['paint', 'yellow', 'f', 'a'], ['go', 664], ['jump', 730], ['go', 752], ['paint', 'yellow', 'f', 'b'], ['jump', 806], ['jump', 905], ['go', 1100], ['paint', 'yellow', 'f', 'c'], ['jump', 1175], ['exit']],
      'пружина': [['go', 360], ['paint', 'red', 'f', 'stack'], ['go', 352], ['jump', 410], ['hold', 'r', 60], land, ['go', 664], ['paint', 'yellow', 'f', 'a'], ['jump', 736], ['go', 752], ['paint', 'yellow', 'f', 'b'], ['jump', 806], ['jump', 905], ['go', 1100], ['paint', 'red', 'f', 'c'], ['jump', 1175], ['hold', 'r', 60], ['exit']],
    },
  };

  // ===================== 3.2 Клерки =====================
  const BUST = { blue: 'У вас учёный плакал? У нас так перед отчётом.', red: 'Вас бодал бюст? Сочувствую. Неофициально.', yellow: 'Вас озарило? Здесь с этим осторожнее.' };
  // Как ответил клерк: слёзы сплавляют серости в яму (мост), злость раскидывает их (одна — батут), свет собирает их греться и проявляет лист
  function moods(s) {
    const c = s.mood; if (c === 'blue') { Sound.sfx.splash(); s.gr.forEach((q, i) => { q.to = [1470, 1505, 1540][2 - i]; q.ty = 238; }); after(s, 130, () => { s.solids.push({ x: 1450, y: 222, w: 110, h: 6, one: 1 }); s.fx(1505, 222, { n: 18, c: 'blue', v: 3 }); Paint.blob(1505, 215, 90, 'blue'); }); }
    if (c === 'red') { Sound.sfx.stamp(); s.shake(7); s.gr.forEach((q, i) => { q.vy = -7 - i; q.vx = i === 2 ? (1505 - q.x) / 44 : 3 + i * 2; q.ty = i === 2 ? 232 : 420; }); after(s, 60, () => { s.solids.push({ x: 1476, y: 212, w: 58, h: 6, one: 1, bounce: 8.4 }); Paint.blob(1505, 205, 90, 'red'); Sound.sfx.bounce(); }); }
    if (c === 'yellow') { Sound.sfx.light(); s.gr.forEach((q, i) => { q.to = s.find('c3').x + [-46, 44, 82][i]; q.ty = 224; }); const p = s.find('last'); if (!p.color) after(s, 40, () => { Things.paint(p, 'yellow', { quiet: 1 }); p.keep = 1; Paint.blob(1505, 200, 110, 'yellow'); s.fx(1505, 200, { n: 22, c: 'yellow', kind: 'star', v: 3, g: 0 }); }); }
  }
  const p32 = {
    id: '3.2', w: 1680, start: [40, 224], fade: 480, mix: [],
    build(P) {
      room(P, 'open', 137, 'carpet', '.gold').art('ch3.x.floor8', 60, 140).art('ch3.cooler', 296, 224).art('ch3.trays', 1140, 224).art('ch3.lamp', 1085, 70);
      P.thing('clerk', 'clerk', 412, 224, { key: true, range: 190 }); P.paper('step', 326, 162, 62, 10); // выше мазка вперёд: рядом с клерком красится клерк
      P.cab = P.solid(450, 124, 60, 100, 'ch3.block', { shove: 1 }); P.pit(620, 110); P.paper('over', 646, 206, 58, 10);
      P.thing('flower', 'flower', 858, 224, { key: true }); P.thing('clerk', 'c2', 930, 224); P.paper('t1', 756, 176, 60, 10, { secret: 1 }); P.paper('t2', 838, 134, 60, 10, { secret: 1 }); P.solid(960, 120, 90, 104, 'ch3.block'); P.solid(1060, 70, 100, 14, 'ch3.shelf'); P.sloth(1130, 70);
      P.thing('clerk', 'c3', 1330, 224, { range: 84 }); P.pit(1450, 110); P.paper('last', 1476, 206, 58, 10);
      P.gr = [1192, 1246, 1412].map((x, i) => ({ x, y: 224, i })); const d = actor(P, 'deputy', 236, 224, { face: -1 }), b = BUST[Save.color('bust')];
      P.zone(150, 224, 60, s => run(s, [[...(b ? [['deputy', b, { mood: 'worry' }]] : []), ['deputy', 'Я бы вас отпустил. Но я здесь условно хороший.'], ['anya', 'При каком условии?'], ['deputy', 'Если она в отпуске.', { pause: 40, mood: 'worry' }]], () => { d.pose = 'thumb'; }]));
      P.zone(1296, 224, 50, s => { if (!s.find('c3').color) return false; run(s, [10, [['clerk', 'Как ваш день?'], ['anya', 'Ничего осо…']], () => { s.wow = 1; Sound.sfx.wrong(); Anya.pose = 'shock'; }, 70, [['anya', 'Нормально! Нормально день!', { mood: 'panic' }]], () => { s.wow = 0; Anya.pose = null; s.mood = s.find('c3').color; s.moodT = s.t; moods(s); }]); });
      P.safe(480).safe(760).safe(1180); finish(P, 1630).exit(1630, 224);
    },
    onPaint: wide,
    // Ядро отдаёт реплику клерка первому ДРУГОМУ клерку на листе. Поэтому говорящий всегда один «clerk», остальные — его двойники
    update(s) {
      tick0(s); sinking(s, s.cab, 592, 645, 224); if (s.cab.down === 2 && !s.plank) { s.plank = 1; s.solids.push({ x: 616, y: 224, w: 118, h: 8 }); } // доска поверх шкафа: у моста нет щелей
      const c2 = s.find('c2'); if (c2.color === 'red' && c2.t > 60 && c2.t % 50 === 0 && (s.stuck = (s.stuck || 0) + 1) < 4) { s.shake(2); s.fx(962, 218, { n: 6, kind: 'dust', v: 1.6, g: 0 }); if (s.stuck === 2) Talk.bark('me', 'А этот прикручен! Годами!', { get x() { return c2.x; }, get y() { return c2.y - 66; } }); }
      if (s.mood) for (const q of s.gr) { if (q.vy !== undefined) { if (q.done) continue; q.x += q.vx; q.y += q.vy; q.vy += .32; q.rot = (q.rot || 0) + .2; if (q.vy > 0 && q.y >= q.ty) { q.y = q.ty; q.rot = 0; q.done = 1; } } else { q.x = toward(q.x, q.to, 2.2); if (q.x === q.to) q.y = toward(q.y, q.ty, 1.4); if (s.mood === 'blue' && s.t % 6 === 0 && q.x !== q.to) drops(s, q.x, 220, 1, 1.6); } }
      // Живой фонарь: светит далеко, а рядом с покрашенным клерком не гаснет
      for (const id of ['flower', 'c2']) if (s.find(id).color === 'yellow') for (const p of ['t1', 't2']) { const q = s.find(p); if (!q.color && !q.lit) s.fx(q.x, q.y, { n: 8, c: 'yellow', kind: 'star', v: 1.6, g: 0 }); q.lit = 45; }
    },
    draw(g, s) { if (s.plank) { box(g, 616, 223, 118, 7, 2, '#c8dcf8', NAVY, 1.4); for (const x of [624, 726]) oval(g, x, 226.5, 1.4, 1.4, NAVY); } for (const q of s.gr) { const w = s.wow, x = q.x + (w || s.mood ? 0 : Math.sin(s.t / 70 + q.i * 2) * 10); Paint.put(g, greyArt(s.t + q.i * 9, w), x, q.y, { flip: w ? x > Anya.x : Math.cos(s.t / 70 + q.i * 2) < 0, s: .8 + q.i * .1, rot: q.rot || 0 }, false); if (w) text(g, '!', x, q.y - 62, '#44445a', { size: 18, face: 'russo', align: 'center' }); } people(g, s); },
    need: () => Anya.x < 720 ? ['clerk', 'step', 'over'] : Anya.x < 1050 ? ['flower', 'c2'] : ['c3', 'last'], help: () => Anya.x < 520 ? [350, 176] : Anya.x < 740 ? [675, 200] : Anya.x < 1050 ? [925, 164] : [1505, 200],
    routes: {
      'толкач': [['go', 372], ['paint', 'red', 'f', 'clerk'], ['until', s => s.cab.down === 2, 500], ['go', 606], ['jump', 675], ['go', 822], ['paint', 'yellow', 'f', 'flower'], ['go', 736], ['jump', 786], ['jump', 866], ['go', 892], ['jump', 975], ['go', 1290], ['paint', 'blue', 'f', 'c3'], ['wait', 260], ['go', 1436], ['paint', 'yellow', 'f', 'last'], ['jump', 1505], ['exit']],
      'папка': [['go', 372], ['paint', 'yellow', 'f', 'clerk'], ['wait', 30], ['jump', 412], ['wait', 60], ['jump', 474], ['go', 500], ['hold', 'r', 20], land, ['go', 610], ['paint', 'yellow', 'f', 'over'], ['jump', 675], ['go', 896], ['paint', 'yellow', 'f', 'c2'], ['wait', 20], ['jump', 928], ['wait', 60], ['jump', 976], ['go', 1290], ['paint', 'yellow', 'f', 'c3'], ['wait', 30], ['go', 1436], ['paint', 'blue', 'f', 'last'], ['jump', 1505], ['exit']],
      'бумага': [['go', 340], ['paint', 'yellow', 'u', 'step'], ['go', 316], ['jump', 356], ['go', 382], ['jump', 474], ['go', 500], ['hold', 'r', 20], land, ['go', 610], ['paint', 'red', 'f', 'over'], ['jump', 675], ['hold', 'r', 60], land, ['go', 822], ['paint', 'yellow', 'f', 'flower'], ['go', 736], ['jump', 786], ['jump', 866], ['go', 892], ['jump', 975], ['go', 1436], ['paint', 'yellow', 'f', 'last'], ['jump', 1505], ['exit']],
    },
  };

  // ===================== 3.3 Архив =====================
  const over33 = [['go', 970], ['hold', 'r', 50], land, ['exit']];
  const p33 = {
    id: '3.3', w: 1300, h: 450, start: [40, 224], fade: 480, mix: ['orange'],
    build(P) {
      P.back('ch3.sky').back('ch3.city', .15).back('ch3.wall.arch', .5, 120).back('ch3.wall.arch', .5).back('ch3.wall.arch', .5, 270).back('ch3.mid.arch', .8, 137).back('ch3.mid.arch', .8, 317);
      for (const [x, w] of [[0, 560], [710, 290]]) { P.solid(x, 224, w, 46, 'ch3.floor'); P.solid(x, 270, w, 164, 'ch3.block'); P.solid(x, 434, w, 164, 'ch3.block'); } P.ground(1000, 404, 300, 'ch3.floor');
      P.art('ch3.x.floor6', 60, 140).art('ch3.safe', 180, 224).art('ch3.trays', 1080, 404).art('ch3.plant', 1140, 404);
      P.thing('nik', 'nik', 268, 224, { key: true }); P.thing('sloth', 'sloth', 420, 224, { key: true }); P.thing('ch3.x.pasta', 'pasta', 520, 224, { span: 176 });
      P.thing('ch3.x.cab', 'cabA', 808, 224); P.thing('ch3.x.cab', 'cabB', 862, 224); P.solid(890, 128, 60, 96, 'ch3.block'); P.solid(700, 50, 80, 14, 'ch3.shelf'); P.note(740, 46);
      const ch = actor(P, 'chief', 640, 224, { hide: 1, face: -1 });
      P.zone(196, 224, 60, s => run(s, [[['anya', 'Я просила одну пачку. Домой.', { mood: 'shock' }], ['nik', 'Сайт завис. Я нажал ещё одиннадцать раз.', { pause: 30, mood: 'proud' }]]]));
      P.zone(372, 224, 50, s => run(s, [20, [['sloth', '…сегодня…', { mood: 'eye' }]], () => { ch.hide = 0; ch.x = 500; ch.to = 470; ch.look = -1; s.fx(500, 190, { n: 10, kind: 'paper', c: '#fffaf0', v: 2.5 }); }, 34, () => { ch.pose = 'throw'; }, [['chief', 'Слышали? Даже он понимает! Всё сегодня!', { mood: 'angry' }]], () => { ch.pose = 'idle'; ch.look = 0; ch.to = 530; }, 46, () => { ch.hide = 1; s.fx(530, 190, { n: 12, kind: 'dust', v: 2, g: 0 }); }]));
      P.safe(480).safe(730, 224).safe(1040, 404).art('ch3.exit', 1236, 404).exit(1236, 404);
    },
    // Стрелка ведёт к правому ящику: с него, каким его ни крась, видно верх стены. Уже на ящике — наверх, за стеной — к двери
    goal: () => { const B = Play.s.find('cabB'); return Anya.x < 640 ? null : Anya.x > 885 ? { x: 1236, y: 404 } : B.color && Anya.x > 838 && Anya.y < 200 ? { x: 920, y: 120 } : B; },
    update(s) {
      s.goal = s.def.goal; const B = s.find('cabB'), here = !s.lock && Anya.x > 715 && Anya.x < 888; s.dwell = here ? (s.dwell || 0) + 1 : 0; if (s.dwell > 150) s.lost = Math.max(s.lost || 0, 8); s.way = clamp((s.way || 0) + (here && s.dwell > 40 ? .05 : -.05), 0, 1);
      tick0(s); gaze(s); if (Anya.y > 262 && Anya.x < 715 && Anya.x > 555) Anya.fall();
      const edge = !s.lock && Anya.x > 948 && Anya.y < 230 && Anya.on; if (edge) s.still = 1; if (s.still) { if (!edge && (Anya.x < 940 || Anya.y > 230)) s.still = 0; else { s.cam = toward(s.cam, clamp(Anya.x - 180, 0, s.w - VW), 5); s.camY = toward(s.camY, 146, 6); } } // у обрыва камера заглядывает вниз: там светло и есть пол
      if (Anya.x > 948 && !s.wet) { s.wet = 1; for (let i = 0; i < 6; i++) after(s, i * 6, () => Paint.blob(1130 + (i % 2 ? 90 : -90), 250 + i * 32, 128, COL[i % 3], { t: 34 })); s.fx(1080, 390, { n: 20, kind: 'paper', c: '#fffaf0', v: 4, up: 2, life: 60 }); Sound.sfx.splash(); }
    },
    onMix(o, m, s) { if (m === 'orange') after(s, 60, () => Paint.blob(o.home.x, 110, 110, 'yellow')); },
    draw(g, s) { // правый ящик выделен, пунктир: с него на стену
      if (s.way > 0) { const B = s.find('cabB'), b = Things.box(B); g.save(); g.globalAlpha = s.way; g.setLineDash([7, 6]); g.lineDashOffset = -s.t * .5; for (const [k, c] of [[5, 'rgba(255,253,246,.9)'], [2.4, '#c8283c']]) { g.strokeStyle = c; g.lineWidth = k; if (!B.color) g.strokeRect(b.x - 5, b.y - 5, b.w + 10, b.h + 8); g.beginPath(); g.moveTo(B.x, b.y - 8); g.quadraticCurveTo(B.x + 8, 92, 918, 122); g.stroke(); } g.restore(); }
      people(g, s);
    },
    need: () => Anya.x < 640 ? ['pasta'] : ['cabB'], help: () => Anya.x < 640 ? [635, 214] : [858, 146],
    routes: {
      'шкаф улетел': [['go', 476], ['paint', 'yellow', 'f', 'pasta'], ['wait', 40], ['go', 772], ['paint', 'red', 'f', 'cabA'], ['go', 826], ['paint', 'yellow', 'f', 'cabB'], ['go', 860], ['jump', 878], ['until', s => s.find('cabB').y < 116, 400], ['jump', 905], ...over33],
      'пружина': [['go', 476], ['paint', 'blue', 'f', 'pasta'], ['wait', 40], ['go', 772], ['paint', 'red', 'f', 'cabA'], ['go', 824], ['paint', 'red', 'f', 'cabB'], ['go', 806], ['jump', 858], ['hold', 'r', 130], land, ['exit']],
      'прыг-скок': [['go', 476], ['paint', 'red', 'f', 'pasta'], ['wait', 40], ['hold', 'r', 220], land, ['go', 700], ['go', 772], ['paint', 'yellow', 'f', 'cabA'], ['go', 826], ['paint', 'red', 'f', 'cabB'], ['go', 860], ['jump', 878], ['until', s => s.find('cabB').y < 116, 400], ['jump', 905], ...over33],
    },
  };

  // ===================== 3.4 Гардероб: взрыв шубы =====================
  // Куда очередь девается от цвета: смыло к выходу, закинуло на полку, подняла папки
  const PLACE = { blue: i => [1100 + i * 32, 224], red: i => [580 + i * 56, 92], yellow: i => [566 + i * 64, 224] };
  // --- Аня в шубе: цвет, волна, пружина и свечение уже на листах anyacoat.<цвет>.* ---
  function wearing(s) {
    const W = s.worn, a = Anya; if (!W) return; const p = `anyacoat.${W.c}.`, q = a.sw; W.t = (W.t || 0) + 1;
    if (W.turn >= 0) { a.pose = p + 'proud' + Math.min(2, Math.floor(W.turn++ / 10)); if (W.turn >= 30) W.turn = -1; return; } // оборот один раз, потом гордая стойка
    if (W.hush > 0) { W.hush--; a.pose = p + 'proudidle'; if (W.t % 2) { const u = hash(W.t) * TAU, R = 70; part(s, 'star', a.x + Math.cos(u) * R, a.y - 32 + Math.sin(u) * R * .7, { vx: -Math.cos(u) * 3.4, vy: -Math.sin(u) * 2.4, life: 18, r: 2.6, c: Paint.COL[W.c][1] }); } return; }
    if (q >= 0 && q < 14 && a.swAim !== 'u') a.pose = p + 'swing.' + a.color + (a.swAim === 'd' ? 2 : Math.min(2, q >> 2));
    else a.pose = p + (W.cheer > 0 || q >= 0 && q < 14 ? 'win' : !a.on ? a.vy < 0 ? 'jump' : 'fall' : Math.abs(a.vx) > .4 ? 'run' : W.proud > 0 ? 'proudidle' : 'idle'); if (W.cheer > 0) W.cheer--; else if (W.proud > 0) W.proud = Math.abs(a.vx) > .4 || !a.on ? 0 : W.proud;
    if (W.c === 'red' && W.on && !a.on && a.vy < -4) { a.vy *= 1.24; Sound.sfx.bounce(); } W.on = a.on; // на пружине прыгается выше
  }
  const crest = (g, x, d, k = 1) => { g.save(); g.translate(x, 225); g.scale(d * k, k); for (const [w, c] of [[0, '#123a7a'], [2, '#5eb2f4']]) { g.fillStyle = c; g.beginPath(); g.moveTo(-190, 0); g.quadraticCurveTo(-60, w - 25, 0, w * 2 - 61); g.quadraticCurveTo(44 - w, w * 2 - 75, 46 - w, -39); g.quadraticCurveTo(24, -53, 16, -31); g.quadraticCurveTo(18, -9, 42 - w, 0); g.fill(); } line(g, '#eefaff', 2, -90, -13, -20, -37, 14, -57); g.restore(); };
  const coil = (g, x, y, w, h, n = 5) => { for (const [k, c] of [[6, '#4a0c18'], [3.4, '#f2504a']]) { g.strokeStyle = c; g.lineWidth = k; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= n * 2; i++) g.lineTo(x + (i % 2 ? w : -w), y - h * i / n / 2); g.stroke(); } };
  // Общий взрыв: пятно на весь экран, волна мелких, удар, искры
  function burst(s, X, c, more) { s.bang = c; s.bangT = s.t; s.bangX = X; Paint.blob(X, 165, 320, c, { kind: 'splash', t: 50 }); for (let i = 0; i < 8; i++) after(s, 3 + i * 3, () => Paint.blob(X + Math.cos(i * .785) * 250, 135 + Math.sin(i * .785) * 90, 60, c)); more.forEach(([x, y, k], i) => after(s, 34 + i * 6, () => Paint.blob(x, y, 150, k || c, { t: 30 }))); s.shake(12); s.fx(X, 170, { n: 50, c, v: 8, r: 4, up: 2, life: 60 }); s.fx(X, 170, { n: 24, c: '#fffdf6', kind: 'star', v: 6, g: .02, life: 60 }); }
  // Волна от Ани в обе стороны: вода, пружины или лучи
  function shock(g, s) {
    const u = s.t - s.bangT, X = s.bangX; if (!s.bang || !(u >= 0 && u < 76)) return; const R = 20 + u * 5.6, k = Math.min(1, (76 - u) / 22); g.save(); g.globalAlpha = k;
    if (s.bang === 'blue') for (const d of [-1, 1]) crest(g, X + d * R, d, 1 + .5 * (1 - u / 76)); else if (s.bang === 'red') for (const d of [-1, 1]) for (let i = 0; i < 3; i++) coil(g, X + d * (R - i * 34), 224, 13, 84 + 22 * Math.sin(u / 5 + i) - i * 14, 5);
    else { g.translate(X, 185); g.rotate(u / 130); for (let i = 0; i < 14; i++) { g.rotate(TAU / 14); g.fillStyle = i % 2 ? 'rgba(255,214,70,.5)' : 'rgba(255,250,214,.62)'; g.beginPath(); g.moveTo(0, -24); g.lineTo(-R * .16, -R * 1.25); g.lineTo(R * .16, -R * 1.25); g.fill(); } } g.restore();
  }
  const hop = (s, x) => { const v = s.t - s.bangT - Math.abs(x - s.bangX) / 5.6; return s.bang && v > 0 && v < 30 ? Math.sin(v / 30 * Math.PI) * { blue: 14, red: 34, yellow: 6 }[s.bang] : 0; }; // волна дошла — подбросило
  const flash = (g, s) => { const u = s.t - s.bangT; if (s.bang && u < 8 && !Save.opt.calm) { g.globalAlpha = .7 * (1 - u / 8); g.fillStyle = '#fffdf6'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; } };
  // «ЗАВИСТЬ +50» волной от ближнего к дальнему; у каждого своя строка, у краёв экрана отступ
  function envies(s, L, cam) { L.sort((a, b) => Math.abs(a[0] - s.bangX) - Math.abs(b[0] - s.bangX)).forEach(([x, y], i) => after(s, 16 + i * 9, () => { word(s, clamp(x, cam + 50, cam + 430), y, 'ЗАВИСТЬ +50', '#a81528', { r: 12, life: 118, vy: 0 }); Sound.sfx.menu(); })); }
  // Аня надевает шубу: наезд, оборот, тишина. Дальше взрыв
  function dress(s, coat, c) {
    return [() => { s.letterbox(true); s.zoom(2, coat.x - 12, 178, 30); s.dressX = coat.x - 6; }, 40,
      () => { s.dressX = null; coat.gone = 1; s.worn = { c, turn: 0, proud: 1 }; Sound.sfx.paper(); s.fx(Anya.x, 190, { n: 22, c, kind: 'star', v: 2.6, g: 0, life: 34 }); }, 38,
      () => { Sound.stop(.12); s.worn.hush = 46; }, 48];
  }
  const slide = s => { if (s.dressX) { Anya.x = toward(Anya.x, s.dressX, 1.5); Anya.face = 1; } wearing(s); };
  function faces(g, s) { // лица коллег крупно, четыре рамки комикса; последний — кулер
    const u = s.t - (s.faces ?? 1e9); if (u < 0 || u > 118 || Talk.on) return;
    ['nik.wow', 'deputy.shock', 'clerk.shock', ''].forEach((id, i) => { const k = clamp(Math.min((u - i * 12) / 8, (118 - u) / 8), 0, 1); if (!k) return; g.save(); g.translate(99 + i * 94, 88); g.rotate((i - 1.5) * .05); g.scale(1.3 * k * (1.3 - .3 * k), 1.3 * k * (1.3 - .3 * k)); box(g, -32, -32, 64, 64, 3, '#fffdf4', '#2c2838', 2.4); box(g, -28, -28, 56, 56, 0, Paint.COL[s.bang][1], null);
      if (id) Art.face(g, id, -28, -28); else { const a = Art.get('ch3.cooler'); g.beginPath(); g.rect(-28, -28, 56, 56); g.clip(); g.drawImage(a.col, -a.w * .75, -26, a.w * 1.5, a.h * 1.5); face(g, 0, 8, 1.5, 'open', 'o'); } g.restore(); });
  }
  function boom(s, c, X, vic) { // взрыв, когда шуба уже на Ане
    const first = !s.boomed; s.boomed = 1; burst(s, X, c, first ? [[40, 130], ...[0, 1, 2, 3, 4, 5].map(i => [640 + i * 116, i % 2 ? 80 : 180])] : []); s.worn.cheer = first ? 130 : 24;
    Sound.play('boss_bank', { part: 'disco' }); Sound.sfx.envy(); const id = s.disco = s.t; after(s, 960, () => { if (s.disco === id) Sound.play('bank'); }); for (const q of s.q) { q.c = c; q.k = 0; }
    if (!first && vic) { s.froze = s.t + 24; return; } if (!first) { const envy = ['ЗАВИСТЬ +50', 'ЗАВИСТЬ: ЛИМИТ', 'ЗАВИСТЬ: ПЕРЕУЧЁТ'][s.envy = (s.envy ?? -1) + 1]; if (envy) word(s, clamp(X, s.cam + 70, s.cam + 410), Math.max(26, Math.min(106, Anya.y - 78)), envy, '#a81528', { r: 13, life: 80, vy: 0 }); s.froze = s.t + 24; return; }
    s.zoom(1, 0, 0, 26); s.froze = 1e9; envies(s, [[316, 142], [246, 122], [470, 142], [516, 122], ...s.q.map((q, i) => [q.x + 8, [142, 122, 102, 82][i]])], 246);
    const nik = s.find('nik'); if (!nik.color) after(s, 16, () => Things.paint(nik, c, { quiet: 1 }));
  }
  const REPLY = { blue: ['clerk', 'Наконец-то отпуск!'], red: ['deputy', 'Я не завидую! Условно.'], yellow: ['chief', 'Выключите! Тут люди работают!'] };
  function reply(s, c) { // реплика цвета — после паузы, от живого человека
    const [who, str] = REPLY[c]; if (c === 'yellow') { const h = actor(s, 'chief', 900, 224, { pose: 'envy', to: 706, v: 3.4, face: -1 }); after(s, 62, () => Talk.bark(who, str, { get x() { return h.x; }, y: 158 })); after(s, 210, () => { h.to = -80; }); return; }
    after(s, 24, () => Talk.bark(who, str, c === 'blue' ? { get x() { return s.q[0].x; }, y: 158 } : { get x() { return s.ac.deputy.x; }, y: 158 }));
  }
  const p34 = {
    id: '3.4', w: 1320, start: [40, 224], fade: 480, mix: [],
    build(P) {
      room(P, 'coat', 149, 'marble').art('ch3.x.floor4', 60, 140).art('ch3.plant', 246, 224).art('ch3.rack', 380, 224).art('ch3.cooler', 470, 224).art('ch3.safe', 950, 224).art('ch3.cooler', 850, 224).art('ch3.poster', 1050, 130);
      P.thing('ch3.x.coat', 'coat', 380, 204, { key: true, keep: 1 }); P.thing('nik', 'nik', 316, 224, { key: true, keep: 1, range: 60 }); P.solid(440, 56, 66, 14, 'ch3.shelf'); P.solid(394, 110, 40, 12, 'ch3.shelf').one = 1; P.note(474, 52); P.solid(548, 92, 236, 14, 'ch3.shelf');
      P.wall = P.solid(544, -300, 24, 524, null); P.q = [0, 1, 2, 3].map(i => ({ x: 588 + i * 36, y: 224, i, c: '', k: 1 })); actor(P, 'deputy', 516, 224, { face: -1, ink: 1 });
      P.zone(270, 224, 60, s => run(s, [[['anya', 'Я просила принести тёплое. Поесть!', { mood: 'grump' }], ['nik', 'Связь пропала на «тёплое». …Я помог?', { pause: 20, mood: 'think' }], ['anya', 'Сейчас проверим.', { pause: 20, mood: 'proud' }]]]));
      P.zone(516, 224, 44, s => { if (!s.bang) Talk.bark('clerk', 'Вы не в той очереди! Я тоже!', { x: 600, y: 158 }); });
      P.safe(480); finish(P, 1262).exit(1262, 224, s => s.bang);
      P.vic = [{ id: 'ch3.cooler', x: 850, y: 224, f: [0, -52, 1.1], say: 'Об этом узнают все! По 0,5 л.' }, { id: 'ch3.safe', x: 950, y: 224, f: [0, -34, 1.2], say: 'А мне только деньги дают!' }, { id: 'ch3.poster', x: 1050, y: 130, f: [0, -52, 1.1], say: 'Терпение кончилось.' }];
    },
    onPaint(o, c, s) { if (o.id !== 'coat' || s.cut) return; s.still = 1; run(s, [...dress(s, o, c), () => boom(s, c, Anya.x), 116, () => { s.faces = s.t; }, 118, () => { s.ac.deputy.pose = 'thumb'; }, 14, [['deputy', 'Плюс пятьдесят. Без НДС.', { pause: 50, mood: 'calm' }]], 8, () => { s.froze = s.t; s.letterbox(false); reply(s, c); s.solids.push({ x: 352, y: 166, w: 56, h: 6, one: 1 }); }]); },
    // Пустая вешалка — ступенька к полке с запиской (раньше ею была шуба)
    // Шуба на Ане — супероружие: каждый мазок мимо предметов меняет её цвет и пускает новую волну
    onMiss(c, aim, x, y, s) { if (!s.worn || s.lock || s.t - s.bangT < 40) return; s.worn.c = c; s.find('coat').last = c; const far = v => Math.abs(v.x - Anya.x), v = s.vic.filter(v => !v.hit && far(v) < 125).sort((a, b) => far(a) - far(b))[0]; boom(s, c, Anya.x, v);
      if (v) { v.hit = s.t; word(s, v.x, v.y - (v.y < 200 ? 92 : 98), 'ЗАВИСТЬ +50', '#a81528', { r: 13, life: 50, vy: 0 }); after(s, 54, () => Talk.bark('me', v.say, { x: v.x, y: v.y - (v.y < 200 ? 74 : 82) })); } },
    update(s) {
      tick0(s); slide(s); if (!s.bang) gaze(s); s.ac.deputy.hop = hop(s, s.ac.deputy.x); if (s.still) { s.cam = toward(s.cam, 246, 3); if (s.t > s.froze + 40 && !s.lock) s.still = 0; } if (!s.bang) return; const go = s.t >= s.froze, i = s.solids.indexOf(s.wall); if (go && i >= 0) s.solids.splice(i, 1);
      for (const q of s.q) { q.k = Math.min(1, q.k + .03); if (!go) continue; const [x, y] = PLACE[s.bang](q.i); q.x = toward(q.x, x, s.bang === 'yellow' ? 1.5 : 4.5); q.y = toward(q.y, y, 5); q.rot = s.bang === 'red' && q.y !== y ? (q.rot || 0) + .3 : 0; if (s.bang === 'blue' && q.x !== x && s.t % 4 === 0) drops(s, q.x, 214, 2, 2.4); }
      for (const q of s.q) { const want = s.bang === 'yellow' && go && q.y === 224 && q.x === PLACE.yellow(q.i)[0]; if (want && !q.s) s.solids.push(q.s = { x: q.x - 29, y: 153, w: 58, h: 6, one: 1 }); else if (!want && q.s) { s.solids.splice(s.solids.indexOf(q.s), 1); q.s = null; } }
      if (s.bang === 'yellow' && s.t % 5 === 0) s.fx(200 + rng() * 480, 20 + rng() * 160, { n: 1, c: 'yellow', kind: 'star', v: .4, g: .02, life: 50 });
    },
    draw(g, s) {
      if (s.bang) for (const v of s.vic) { const u = s.t - (v.hit ?? -999), near = Math.abs(v.x - Anya.x) < 125; if (!v.hit && !near) continue; const [x, y, k] = v.f, j = v.hit ? u < 40 ? Math.sin(u) * 2 : 0 : Math.sin(s.t * .5) * .6; face(g, v.x + x + j, v.y + y, k, v.hit && u > 40 ? 'angry' : 'open', v.hit ? 'o' : 'flat'); } // завистники у выхода: рядом с шубой у вещей открываются глаза
      for (const q of s.q) { const shiver = s.bang && s.t < s.froze ? Math.sin(s.t * 1.7 + q.i) * .7 : 0; oval(g, q.x, q.y + .5, 14, 2.4, 'rgba(40,30,56,.2)');
        if (!q.c || q.k < 1) { g.globalAlpha = q.c ? 1 - q.k : 1; Paint.put(g, Art.get('clerk'), q.x, q.y, { flip: true }, true); } if (q.c) { g.globalAlpha = q.k; Paint.put(g, Art.anim('clerk.' + q.c, s.t >= s.froze ? s.t : 0), q.x + shiver, q.y - hop(s, q.x), { flip: q.c !== 'red', rot: q.rot || 0 }, false); } g.globalAlpha = 1; }
      people(g, s); shock(g, s); const u = s.t - s.froze; if (s.bang === 'blue' && u > 0 && u < 150) crest(g, 420 + u * 4.6, 1); // волна уносит очередь
    },
    need: s => s.bang ? [] : ['coat'], help: s => s.bang ? null : [420, 150], over(g, s) { flash(g, s); faces(g, s); },
    routes: Object.fromEntries([['смыло', 'blue'], ['раскидало', 'red'], ['сияние', 'yellow']].map(([n, c]) => [n, [['go', 336], ['paint', c, 'f', 'coat'], ['until', s => s.bang && !s.lock, 900], ['wait', 60], ['exit']]])),
  };

  // ===================== 3.5 Серая приманка и шахта =====================
  const HATCH = [[1330, 400], [1070, 570], [1330, 740], [1070, 910]], BOTTOM = 1096;
  function openGate(s, n, grey) { const G = s.gates[n]; if (G.open) return; G.open = 1; const i = s.solids.indexOf(G.q); if (i >= 0) s.solids.splice(i, 1); s.find(G.lock).gone = 1; s.progress(); s.shake(6); Sound.sfx.right(); Sound.sfx.stamp(); s.fx(G.q.x + 8, 150, { n: 24, kind: grey ? 'dust' : 'star', c: grey ? '#8c8898' : 'yellow', v: 3.6, life: 44 }); }
  function mkGrey(s, x, y, warn) { // малая серость: съела — замирает и переваривает
    const t = Threats.grey({ x, y, warn, speed: 1.05, r: 22, step(t) { if (t.full > 0) { t.full--; t.px = t.kx; t.py = t.ky; t.x = t.px - t.w / 2; t.y = t.py - t.h / 2; } }, onEat(q, t) { t.full = 60; t.kx = t.px; t.ky = t.py; s.fx(t.px, t.py, { n: 14, c: '#8c8898', v: 2.6, kind: 'dust', g: 0 }); const n = s.gates.findIndex(G => G.lock === q.id); if (n >= 0) { word(s, q.x, 120, 'ХРУМ!', '#5c5868', { r: 18 }); openGate(s, n, true); } } });
    t.draw = (g, t) => { const wow = t.full > 0; g.globalAlpha = t.st === 'warn' ? t.t / t.warn : 1; Paint.put(g, greyArt(t.t, wow), t.px, t.py + 18, { flip: !!t.aim && t.aim.x < t.px, s: 1 + (wow ? .1 * Math.sin(t.full * .4) : 0) }, false); }; return t;
  }
  const p35 = {
    id: '3.5', w: 1440, h: 1180, start: [40, 224], mix: [],
    build(P) {
      P.back('ch3.sky').back('ch3.city', .15, 44).back('ch3.wall.shaft', .4, 110).back('ch3.wall.open', .5).back('ch3.mid.open', .8, 137); for (let y = 270; y < 1180; y += 224) P.back('ch3.wall.shaft', .4, y);
      P.solid(0, 224, 976, 46, 'ch3.floor'); for (let y = 270; y < 1180; y += 164) P.solid(916, y, 60, 164, 'ch3.block'); for (let y = -164; y < 1180; y += 164) P.solid(1424, y, 60, 164, 'ch3.block'); P.ground(976, BOTTOM, 448, 'ch3.floor');
      HATCH.forEach(([x, y], i) => { P.solid(976, y, x - 56 - 976, 14, 'ch3.shelf'); P.solid(x + 56, y, 1424 - x - 56, 14, 'ch3.shelf'); P.thing('ch3.x.hatch', 'h' + (i + 1), x, y, { keep: 1 }); }); for (let y = 382; y < 1090; y += 112) P.art('ch3.cables', 1200, y);
      P.art('ch3.x.floor3', 60, 140).art('ch3.safe', 190, 224).art('ch3.trays', 660, 224).art('ch3.x.floor1', 1200, BOTTOM - 96);
      for (const [k, id, x, y] of [['ch3.x.cab', 't1', 1180, 400], ['printer', 't2', 1240, 570], ['flower', 't3', 1160, 740], ['ch3.x.cab', 't4', 1230, 910], ['flower', 't5', 1290, BOTTOM], ['printer', 't6', 1150, BOTTOM]]) P.thing(k, id, x, y, { tier: 1, prio: -1, range: 34, gone: 1 });
      P.art('ch3.poster', 1050, 340).art('ch3.lamp', 1040, 400).art('ch3.plant', 1310, 570).art('ch3.poster', 1390, 500).art('ch3.trays', 1040, 740).art('ch3.pack', 1250, 740).art('ch3.cooler', 1290, 910).art('ch3.poster', 1020, 850);
      P.gates = [{ lock: 'lock1', q: P.solid(560, -300, 16, 524, null) }, { lock: 'lock2', q: P.solid(850, -300, 16, 524, null) }];
      P.thing('flower', 'flower', 300, 224, { color: 'yellow' }); P.thing('ch3.x.lock', 'lock1', 536, 214, { prio: 1 }); P.thing('ch3.x.lock', 'lock2', 826, 150, { prio: 1 }); P.thing('stamp', 'stamp', 740, 224, { key: true });
      P.unlock = o => openGate(P, o.id === 'lock1' ? 0 : 1);
      P.zone(908, 224, 40, s => run(s, [() => { Sound.sfx.phoneBad(.5); Anya.face = 1; Anya.hp = 3; Anya.pose = 'read'; s.phone = s.t; for (const t of Threats.list) t.dead = 1; }, 50, () => Sound.sfx.train(), [['anya', 'Алин, у тебя за окном берёзы бегут.', { pause: 50, mood: 'shock' }], ['alina', 'Ветер!', { mood: 'happy' }], ['anya', 'Вбок? Все?', { pause: 30, mood: 'grump' }], ['alina', 'У нас дружный лес!', { pause: 40, mood: 'happy' }]], () => { s.hung = s.t; Anya.pose = null; }, 14, () => { s.shake(3); Sound.sfx.wrong(); word(s, s.cam + 380, 74, 'хрум… хрум…', '#5c5868', { r: 13, life: 90, vy: 0 }); s.fx(s.cam + 380, 6, { n: 16, c: '#8c8898', kind: 'dust', v: 1.6, g: .05, life: 60 }); }, 34])); // намёк: сверху уже кто-то ест
      P.sf = { x: 990, y: 400 }; P.safe(480).safe(640).sloth(1396, 910).art('ch3.exit', 1370, BOTTOM).exit(1370, BOTTOM);
    },
    update(s) {
      tick0(s); const a = Anya, say = str => Talk.bark('anya', str, { get x() { return a.x; }, get y() { return a.y - 62; } });
      if (s.t === 40) say('Шуба уже внизу. У неё пропуск.'); // в 3.6 она ждёт на вешалке у двери
      if (!s.ate && !s.lock && !s.shaft && s.g1 && a.sw === 5 && Math.abs(s.g1.px - a.x) < 110) { s.ate = 1; after(s, 24, () => say('Она ест краску! А замки ест?')); }
      if (!s.g1 && a.x > 150 && a.on && !s.lock) run(s, [() => { s.g1 = mkGrey(s, 400, 200, 40); }, 150]); // знакомство: серость у нас на глазах съедает цветок
      if (!s.shaft && s.g1 && !(s.phone && !s.hung) && a.x > 150 && a.x < 880 && !(s.g1 && Threats.list.includes(s.g1))) { s.g1 = mkGrey(s, s.g1 ? clamp(a.x + (a.x > 300 ? -240 : 240), 30, 540) : 420, 200, 70); }
      if (!s.shaft && a.x > 990 && a.y > 250) { s.shaft = 1; s.shaftT = s.t; s.rest = 90; for (const z of s.things) if (z.tier) z.gone = 0; s.gy = 90; s.still = 1; s.safes.splice(0, 9, s.sf); for (const t of Threats.list) t.dead = 1; s.zones.length = 0; }
      if (s.shaft) chase(s);
    },
    onPaint(o, c, s) { if (o.kind !== 'ch3.x.lock' || o.said) return; o.said = 1; const str = VISA[s.visas = s.visas || 0]; s.visas++; after(s, 26, () => Talk.bark('me', str, { x: o.x, y: o.y - 56 })); },
    draw(g, s) {
      for (const G of s.gates) { const x = G.q.x, n = G.open ? 16 : 224; if (x < s.cam - 40 || x > s.cam + 500) continue; for (let i = 0; i < 3; i++) { g.fillStyle = NAVY; g.fillRect(x - 1 + i * 6, 0, 5, n); g.fillStyle = Paint.at(x, 120) ? '#8aa4e0' : '#dcd8d0'; g.fillRect(x + i * 6, 0, 3, n); } g.fillStyle = NAVY; for (let y = 30; y < n; y += 46) g.fillRect(x - 3, y, 24, 5); }
      if (s.shaft && !s.rest) front(g, s);
    },
    under: train, over(g, s) { if (s.phone) phone(g, s); },
    need: s => s.shaft ? s.things.filter(o => o.kind === 'ch3.x.hatch' && !o.color).slice(0, 1) : Anya.x < 570 ? ['lock1'] : ['lock2', 'stamp'], help: s => s.shaft ? null : Anya.x < 570 ? [460, 150] : [780, 160],
    routes: (() => {
      const end = c => [['go', 940], ['hold', 'r', 40], land, ...HATCH.flatMap(([x, y], i) => [land, ...(c[i] ? [['go', x + (x > 1200 ? -40 : 40)], ['paint', c[i], 'd', 'h' + (i + 1)]] : []), ['go', x], ['until', () => Anya.on && Anya.y > y + 100, 300]]), ['exit']];
      return {
        'приманка': [['go', 498], ['paint', 'yellow', 'f', 'lock1'], ['go', 180], ['until', s => s.gates[0].open, 1500], ['go', 804], ['paint', 'red', 'u', 'lock2'], ['go', 640], ['until', s => s.gates[1].open, 1500], ...end(['yellow', 'blue', 'yellow', 'blue'])],
        'печать': [['go', 498], ['paint', 'blue', 'f', 'lock1'], ['go', 180], ['until', s => s.gates[0].open, 1500], ['go', 700], ['paint', 'yellow', 'f', 'stamp'], ['until', s => s.gates[1].open, 300], ...end(['red', null, 'red', null])],
      };
    })(),
  };
  // Шахта: серость сползает сверху, жёлтый люк её отвлекает
  // Краска льётся вниз раньше Ани: пятна по ярусу, а вещи под люком оживают сами
  function spill(s, o, c) {
    if (!s.shaft) return;
    const o2 = COL[(COL.indexOf(c) + 1) % 3], L = [[o.x, o.y - 40, 92, c], [o.x, o.y + 70, 96, c], [o.x + (o.x > 1200 ? -130 : 130), o.y + 95, 112, o2], [o.x + (o.x > 1200 ? -240 : 240), o.y + 80, 104, c]]; L.forEach(([x, y, r, k], i) => after(s, 6 + i * 9, () => Paint.blob(x, y, r, k, { t: 30 })));
    after(s, 24, () => { let n = 0; for (const z of s.things) if (z.tier && !z.color && z.y > o.y && z.y < o.y + 180) { Things.paint(z, COL[(COL.indexOf(c) + ++n) % 3], { quiet: 1 }); s.fx(z.x, z.y - 30, { n: 14, c, kind: 'star', v: 3, g: .03, life: 44 }); } });
  }
  function chase(s) {
    const a = Anya, cy = clamp(a.y - 150, 0, s.h - VH); s.cam = toward(s.cam, clamp(a.x - 130, 900, 960), 8); s.camY += (cy - s.camY) * .14; if (a.on && a.y >= s.sf.y && a.y < BOTTOM) { s.sf.y = a.y; s.sf.x = a.x; } a.safe = s.sf; if (s.calm) return;
    if (s.rest > 0) { if (a.y > 380 && a.on || s.rest < 90) s.rest--; s.gy = Math.max(90, s.camY - 50); return; } // выдох: девяносто тиков только лифт и поезд за окном
    const bait = s.things.find(o => o.kind === 'ch3.x.hatch' && o.color === 'yellow' && !o.ate && Math.abs(o.y - s.gy) < 40 && a.y > o.y + 20); if (bait) { bait.ate = 1; s.gwait = 110; word(s, bait.x, bait.y - 10, 'ХРУМ!', '#5c5868', { r: 16 }); }
    if (s.gwait > 0) s.gwait--; else s.gy = Math.min(BOTTOM - 190, s.gy + (s.gy < a.y - 152 ? 2.4 : .45) * s.slow); if (s.t % 12 === 0) Paint.blob(1000 + rng() * 400, s.gy - 40, 74, 'grey', { e: 1, kind: 'dab', t: 24 }); for (const z of s.things) if (z.tier && z.color && z.y < s.gy + 14 && !z.eaten) { z.eaten = 1; Things.wipe(z, 'grey'); word(s, z.x, z.y - 30, 'ХРУМ!', '#5c5868', { r: 14 }); }
    if (a.inv === 59 && a.hp === 3) s.gy = Math.min(s.gy, a.y - 190); if (a.y - 46 < s.gy && !s.lock && a.hurt(a.x)) { s.gy -= 130; s.gwait = 40; }
    if (a.on && a.y >= BOTTOM - 1) { s.calm = 1; s.progress(); s.things.filter(z => z.tier && !z.color && z.y > 1000).forEach((z, i) => after(s, 20 + i * 14, () => { Things.paint(z, ['yellow', 'blue'][i % 2], { quiet: 1 }); s.fx(z.x, z.y - 30, { n: 16, c: 'yellow', kind: 'star', v: 3, g: .03 }); })); for (let i = 0; i < 6; i++) after(s, i * 5, () => Paint.blob(1010 + i * 78, BOTTOM - (i % 2 ? 60 : 150), 124, COL[i % 3], { t: 34 })); Sound.sfx.splash(); }
  }
  function front(g, s) { // погоня: сплошная серая волна, лица смотрят на Аню, к ней тянутся лапы
    const y = s.gy, t = s.t, A = Anya, calm = s.calm || s.gwait > 0; if (y < s.camY - 60) return; g.save(); g.beginPath(); g.rect(976, s.camY - 10, 448, 400); g.clip();
    const near = x => calm ? 0 : Math.max(0, 1 - Math.abs(x - A.x) / 90), edge = x => y - 4 + Math.sin(x / 21 + t * .07) * 7 + Math.sin(x / 9 - t * .1) * 3 + near(x) * 16;
    for (const [d, c] of [[9, '#5c5868'], [5, '#8c8898'], [0, '#a8a4b4']]) { g.fillStyle = c; g.beginPath(); g.moveTo(976, s.camY - 20); for (let x = 976; x <= 1424; x += 8) g.lineTo(x, edge(x) + d); g.lineTo(1424, s.camY - 20); g.fill(); }
    if (!calm) for (const d of [-1, 1]) { const x = A.x + d * 26, L = Math.min(52, Math.max(10, A.y - 50 - y)) * (.7 + .3 * Math.sin(t / 11 + d)), y0 = edge(x); for (const [w, c] of [[11, '#5c5868'], [7, '#a8a4b4']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y0 - 6); g.quadraticCurveTo(x + d * 12, y0 + L * .5, x - d * 5, y0 + L); g.stroke(); g.lineWidth = w * .45; g.beginPath(); for (const q of [-5, 0, 5]) { g.moveTo(x - d * 5, y0 + L); g.lineTo(x - d * 5 + q, y0 + L + 8); } g.stroke(); } }
    for (let i = 0; i < 5; i++) { const x = 1020 + i * 90 + Math.sin(t / 30 + i) * 6; Paint.put(g, greyArt(t + i * 11, calm), x, edge(x) + 4 + Math.abs(Math.sin(t / 12 + i * 2)) * 7, { flip: A.x < x, s: 1.35 }, false); } g.restore();
  }
  // Видеозвонок: то же окно, что в 1.4, только за шторками вбок бегут берёзы. Стакан звенит в долю песни
  function phone(g, s) {
    const q = Math.min(1, (s.t - s.phone) / 16) * (s.hung ? Math.max(0, 1 - (s.t - s.hung) / 14) : 1); if (q <= 0) return; const t = frame, bt = Sound.beat(), sec = bt % 2 * 60 / Sound.bpm, hop = sec < .08 || sec > .13 && sec < .22 ? 1.5 : 0, rect = (c, ...r) => { g.fillStyle = c; g.fillRect(...r); };
    g.save(); g.translate(302, 96 + (1 - q) * 180); g.rotate(.015); g.fillStyle = '#2c2a40'; g.beginPath(); g.roundRect(-6, -6, 176, 122, 10); g.fill(); g.beginPath(); g.rect(0, 0, 164, 110); g.clip(); rect('#e8d0a4', 0, 0, 164, 110);
    g.save(); g.beginPath(); g.rect(90, 6, 70, 62); g.clip(); rect('#9cd4f0', 90, 6, 70, 40); rect('#cfe8c0', 90, 40, 70, 10); rect('#6aa860', 90, 48, 70, 20);
    for (let i = 0; i < 5; i++) { const u = 174 - (t * 3.4 + i * 22) % 110; oval(g, u + 2, 12, 11, 10, i % 2 ? '#f0b83c' : '#8ac05a'); rect('#fbfaf4', u, 4, 5, 56); for (let k = 0; k < 4; k++) rect('#2c2838', u + k % 2 * 2, 18 + k * 11 + i * 3 % 7, 3, 2); } g.restore();
    rect('#fff4dc', 87, 4, 76, 4); rect('#fff4dc', 87, 66, 76, 4); for (const x of [84, 152]) { rect('#d4606a', x, 4, 13, 68); for (const d of [4, 9]) rect('#b84854', x + d, 4, 2, 68); } rect('#c89a64', 0, 84, 164, 30); rect('#a8744a', 0, 84, 164, 3);
    g.save(); g.translate(46, 176 + hop); g.scale(2.6, 2.6); Paint.put(g, Art.anim(Talk.line && Talk.line.who === 'alina' ? 'alina.wave' : 'alina', t), 0, 0, { flip: 1 }, false); g.restore();
    const gx = 134, gy = 88 - hop; rect('#c86a28', gx - 7, gy - 20, 14, 18); rect('rgba(255,255,255,.5)', gx - 8, gy - 26, 16, 7); g.strokeStyle = '#8a94a4'; g.lineWidth = 2; g.strokeRect(gx - 8.5, gy - 14, 17, 13); g.beginPath(); g.arc(gx + 11, gy - 8, 4.5, -1.6, 1.6); g.stroke(); line(g, '#dfe6ee', 1.6, gx + 1, gy - 18, gx + 6 + hop, gy - 34); g.restore();
  }
  // Поезд Алины, второй за игру: идёт по мосту за стёклами шахты. Никто его не замечает
  function train(g, s, ink) {
    const u = s.t - s.shaftT; if (!s.shaft || u > 260) return; const x = s.cam + 130 + u * 1.9, y = s.camY + 66, top = Math.max(s.camY, 240); g.save(); g.beginPath(); for (let k = -1; k < 3; k++) for (const p of [96, 280]) g.rect(s.cam - s.cam * .4 % 480 + p + k * 480, top, 104, 700); g.clip();
    g.fillStyle = ink ? '#c4c0c0' : '#3a2a6a'; g.fillRect(s.cam, y, 480, 3); for (let k = 0; k < 12; k++) g.fillRect(s.cam + 20 + k * 42, y, 3, 300); Paint.put(g, Art.get('ch4.train'), x, y, { s: .42 }, false); g.restore();
  }

  // ===================== 3.6 Начальница, 17:58 =====================
  const CX = 480, CY = 62, PAPER_CRY = ['Ознакомьтесь! Бегло!', 'Подпишите! Неважно что!', 'Меня согласуют! С весны!', 'Я без печати! Не смотрите!'], URGENT = ['СРОЧНО', 'СРОЧНЕЕ', 'ЕЩЁ СРОЧНЕЕ', 'ВЧЕРА'];
  Boss.def('ch3.chief', {
    phases: 3,
    start(s, ph, again) {
      const m = s.boss.my = { x: s.boss.my.x || 420, way: 0, face: -1, pose: 'idle', n: again && ph === 1 ? Math.min(3, s.boss.my.n || 0) : 0, ouch: 0, sent: 0, acc: 0, T: 0 }, ck = s.find('clock'), st = s.find('stack'), co = s.find('coat'); for (const o of s.things) if (o.kind === 'ch3.x.memo') o.gone = 1;
      ck.nopaint = ph === 1; co.nopaint = ph < 3; s.ac.deputy.hide = ph === 1; s.min = ph === 1 ? again ? s.min : 58 / 60 : ph === 2 ? Math.max(s.min, 58.5 / 60) : 59 / 60;
      if (ph === 2) { Things.wipe(ck, 'grey'); s.yelled = again ? s.t : -999; if (!again) after(s, 40, () => yell(s, 'chief', 'Срочно! Сдать вчера!', { get x() { return s.boss.my.x; }, y: 160 })); }
      if (ph === 3) { st.gone = 0; st.nopaint = 0; if (st.color) Things.wipe(st, 'grey'); st.drop = again ? 0 : -260; if (!again) { s.fx(m.x - 36, 160, { n: 30, kind: 'paper', c: '#fffaf0', v: 5, up: 3, life: 70 }); s.shake(5); } if (!again) after(s, 30, () => yell(s, 'chief', 'Переделать! Что именно, скажу потом!', { get x() { return s.boss.my.x; }, y: 160 }, 200)); }
    },
    update(s) {
      const b = s.boss, m = b.my, st = s.find('stack'), ck = s.find('clock'); if (s.lock) return; if (m.ouch > 0) { m.ouch--; m.pose = 'envy'; return; }
      m.pose = 'idle'; const px = m.x; if (b.phase < 3 || Anya.x <= 655) m.x = toward(m.x, b.phase < 3 ? clamp(Anya.x + 260, 420, 660) : 760, 1.9); m.go = m.x - px; s.bar.x = b.phase < 3 ? m.x - 58 : -900; if (b.phase < 3 && Anya.x > m.x - 72 && s.t % 7 === 0) { part(s, 'sheet', m.x - 34, 126, { vx: (hash(s.t) - .5) * 2, vy: -4, g: .1, life: 50, r: 6, c: '#fffaf0' }); } m.palm = Anya.vx > .4 ? 60 : (m.palm || 0) - 1; if (b.phase < 3 && !m.go && (m.palm > 0 || Anya.x > m.x - 150)) m.pose = 'stop'; m.way += Math.abs(m.go); // ладонь вперёд: мимо тележки нельзя
      m.acc += s.slow * (b.phase === 2 && ck.color === 'yellow' ? .5 : 1); const T = Math.floor(m.acc); if (T === m.T) return; m.T = T; // жёлтые часы слепят: она всё делает вдвое медленнее
      if (b.phase === 1) { const q = T % 105; if (q > 62) m.pose = 'throw'; if (q === 80) { m.sent++; Things.make(s, 'ch3.x.memo', 'm' + s.t, m.x - 62, m.sent % 3 === 2 ? 168 : 196); sfx('paper'); } }
      if (b.phase === 2) {
        const q = T % 270; if (q > 150 && q < 215) m.pose = 'stamp'; if (q === 200) stampIt(s, m);
        if (ck.color) { m.run = 1; s.min = Math.min(59 / 60, s.min + (ck.color === 'red' ? s.t % 30 === 0 ? 30 : 0 : ck.color === 'yellow' ? 2 : 1) / 230 * .5 / 60); }
        else if (m.run && !m.who && yell(s, 'chief', 'Кто держит стрелку?!', { get x() { return s.boss.my.x; }, y: 160 })) { m.who = 1; after(s, 120, () => { if (s.boss.over) return; s.yelled = s.t; Talk.bark('deputy', 'Никто! Я просто опёрся.', { x: s.ac.deputy.x, y: s.ac.deputy.y - 64 }); }); }
      }
      if (b.phase === 3) {
        if (st.drop < 0) { st.vd = (st.vd || 0) + .5; st.drop = Math.min(0, st.drop + st.vd); if (!st.drop) { st.vd = 0; s.shake(8); sfx('stamp'); s.fx(st.x, 224, { n: 18, kind: 'dust', v: 3.6, g: 0, r: 4 }); } }
        const near = Anya.x > 655; m.face = near ? 1 : -1; if (near) { m.pose = 'envy'; if (!m.sly) m.sly = yell(s, 'chief', 'Я не смотрю на шубу! Я её сверяю!', { get x() { return m.x; }, y: 160 }, 90); m.x = toward(m.x, 806, .6); } else { const q = T % 230; if (q > 130 && q < 195) m.pose = 'stamp'; if (q === 180) stampIt(s, m); }
      }
    },
    onPaint(o, c, s) { const m = s.boss.my; if (o.kind === 'ch3.x.memo' && s.boss.phase === 1 && !o.did) { o.did = 1; m.n++; s.min += .125 / 60; s.tk = 14; Sound.sfx.ok(); word(s, Math.min(m.x - 20, s.cam + 396), 118, 'ПОДПИСАНО ' + Math.min(4, m.n) + ' ИЗ 4', '#2f7a50', { r: 13, life: 70, vy: -.2 }); s.shake(3); s.fx(m.x - 36, 150, { n: 8, kind: 'paper', c: '#fffaf0', v: 2.6 }); if (c !== 'red' && m.n % 2) Talk.bark('me', PAPER_CRY[(m.n >> 1) + (c === 'blue' ? 0 : 2)] || PAPER_CRY[0], { get x() { return o.x; }, get y() { return o.y - 14; } }); } if (o.id === 'coat' && s.boss.phase === 3) m.coat = c; },
    next: s => { const b = s.boss, m = b.my; return b.phase === 1 ? m.n >= 4 && !m.ouch : b.phase === 2 ? s.min >= 59 / 60 - 1e-6 : !!m.coat; },
    draw(g, s) { const m = s.boss.my; if (s.boss.over || m.x === undefined) return; if (s.boss.phase < 3) Paint.put(g, Art.get('ch3.x.cart'), m.x - 36 + (m.go ? Math.sin(m.way / 3) * .6 : 0), 224, {}, !Paint.at(m.x - 36, 170)); oval(g, m.x, 224.5, 16, 2.6, 'rgba(40,30,56,.22)'); Paint.put(g, m.go && m.pose === 'idle' && !m.ouch ? Art.run('chief.walk', m.way) : Art.anim('chief.' + m.pose, s.t), m.x + (m.ouch ? Math.sin(s.t * 2) * 1.5 : 0), 224, { flip: m.face < 0 }, false); },
    done(s) { ending(s, s.boss.my.coat); },
  });
  function stampIt(s, m) { // печать «СРОЧНО»: серая волна по полу, перепрыгнуть; яркое гаснет, люди нет
    sfx('stamp'); s.shake(7); word(s, m.x - 40, 150, URGENT[(s.urgent = (s.urgent ?? -1) + 1) % 4], '#6a6678', { r: 22, life: 60 }); const ck = s.find('clock'); if (ck.color && ck.age > 130 && s.boss.phase === 2) after(s, 30, () => { if (Things.wipe(ck, 'grey')) sfx('wrong'); });
    Threats.add({ x: m.x - 62, y: 200, w: 26, h: 24, warn: 40, live: 330, vx: -2.7, hit: 'hurt', step(t, s) { for (const o of s.things) if (o.color && !o.keep && !/clock|stack/.test(o.kind) && Math.abs(o.x - t.x - 13) < 16) { const b = Things.box(o); if (b.y + b.h > 196) Things.wipe(o, 'grey'); } if (t.t % 12 === 0) Paint.blob(t.x + 13, 212, 26, 'grey', { e: 1, kind: 'dab', t: 18 }); const st = s.find('stack'); if (t.x < -50 || !st.gone && Math.abs(t.x + 13 - st.x) < 24) t.dead = 1; },
      draw(g, t) { const x = t.x + 13, k = t.st === 'warn' ? t.t / t.warn : 1, z = Math.sin(t.t * .4) * 2; g.globalAlpha = .4 + .6 * k; g.fillStyle = '#4a4860'; g.beginPath(); g.moveTo(x + 46, 225); g.quadraticCurveTo(x + 20, 214, x + 8, 225 - 34 * k - z); g.quadraticCurveTo(x - 20, 225 - 44 * k, x - 23, 225 - 14 * k); g.quadraticCurveTo(x - 10, 225 - 26 * k, x - 6, 225 - 12 * k); g.quadraticCurveTo(x - 6, 222, x - 20, 225); g.fill(); g.fillStyle = '#b8b4c4'; g.beginPath(); g.moveTo(x + 40, 225); g.quadraticCurveTo(x + 18, 216, x + 6, 227 - 32 * k - z); g.quadraticCurveTo(x - 14, 227 - 40 * k, x - 18, 225 - 19 * k); g.quadraticCurveTo(x - 4, 225 - 26 * k, x - 1, 225 - 9 * k); g.lineTo(x - 6, 225); g.fill(); } });
  }
  const CRY = { 'Копию! И копию копии!': [0, 172], 'Срочно! Но не мне!': [64, 112], 'Окно закрыто! И форточка!': [64, 112] }; // крики стопки: мимо головы зама
  const LINE = 'Шуба закрыла квартал.', LINEO = { x: 240, y: 84, w: 350, h: 10, speed: 8, cat: 'Свою не снимаю.' }, lineEnd = () => Book.chapterLine.ticks(LINE, LINEO); // общая строка конца главы и приписка Кота
  function ending(s, c) { // часы сначала дойдут до шести в кадре, потом печать
    const m = s.boss.my, ch = actor(s, 'chief', m.x, 224, { face: 1, pose: 'envy' }), d = s.ac.deputy; for (const o of s.things) if (o.kind === 'ch3.x.memo') o.gone = 1; s.keepAll = 1; s.bar.x = -900;
    const bang = () => { Anya.hp = 3; s.zoom(1, 0, 0, 26); s.worn.cheer = 90; burst(s, Anya.x, c, [0, 1, 2, 3, 4, 5, 6].map(i => [700 - i * 110, i % 2 ? 70 : 180, i % 3 === 1 ? c : COL[i % 3]])); Sound.play('boss_bank', { part: 'disco' }); Sound.sfx.envy(); envies(s, [[m.x - 50, 142], [d.x, 38], [900, 96]], 480); };
    run(s, [...dress(s, s.find('coat'), c), bang, 40, () => { const k = s.find('clock'); k.nopaint = 0; Things.paint(k, c, { quiet: 1 }); Paint.blob(CX, CY + 10, 120, c); }, 60, () => { s.still = 1; s.pan = CX - 240; s.letterbox(false); }, 74, () => { s.min = 1; s.tk = 30; Sound.sfx.land(); Sound.sfx.right(); s.fx(CX, CY, { n: 18, c: 'yellow', kind: 'star', v: 3, g: .03, life: 44 }); }, 40, () => { Sound.sfx.stamp(); s.shake(8); s.seal = s.t; }, 62, () => { s.pan = s.w - VW; ch.pose = 'idle'; ch.face = Anya.x < ch.x ? -1 : 1; if (Math.abs(Anya.x - ch.x) < 34) { ch.to = 760; ch.look = 1; } },
      34, () => { s.still = 0; d.face = 1; }, [['chief', 'Где вы такую брали? Я про кисть.', { mood: 'calm' }], ['chief', '…Нет. Не про кисть.', { pause: 60, mood: 'shock' }], ['anya', 'Наденьте. На пять минуточек.', { mood: 'happy' }]], () => { s.worn = null; Anya.pose = null; ch.art = 'chief.coat.' + c; ch.pose = 'coat'; Sound.sfx.light(); s.fx(ch.x, 190, { n: 26, c, kind: 'star', v: 3.4, g: .02, life: 60 }); }, 64,
      [['chief', 'Знаете что? Домой. Все. И я.', { pause: 20, mood: 'smile' }], ['deputy', 'Тогда я хороший. До понедельника.', { pause: 30, mood: 'wink' }]], () => { Object.assign(d, { x: 580, to: 580, y: 224, pose: 'thumb' }); s.book = s.t; Anya.pose = 'read'; Sound.sfx.page(); }, lineEnd(), () => { Anya.pose = null; after(s, 70, () => { s.book = 0; }); }], () => Sound.sfx.win());
  }
  // Подсказка действием, сразу: встать под часы, «вверх» и краска
  const ICON = { blue: new Path2D('M12 2C9 8 5 11 5 15.5a7 7 0 0 0 14 0C19 11 15 8 12 2z'), red: new Path2D('M3 9h9V4l9 8-9 8v-5H3z'), yellow: new Path2D('M12 7a5 5 0 1 0 .01 0zM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4z') };
  function cap(g, x, y, k, on) {
    const C = { blue: ['#4a90ea', '#1f3f7c'], red: ['#ea4860', '#7c1428'], yellow: ['#ffc53a', '#8a5200'] }[k], w = k === 'j' && Core.device === 'keys' ? 28 : 11, d = on ? 2 : 0; box(g, x - w, y - 11 + d, w * 2, 23 - d, 6, C ? C[1] : '#6a6678', null); box(g, x - w + 1.5, y - 10 + d, w * 2 - 3, 18, 5, C ? C[0] : '#fffdf6', null);
    if (C) { g.save(); g.translate(x - 8, y - 9 + d); g.scale(.66, .66); g.fillStyle = '#fff'; g.fill(ICON[k]); g.restore(); const n = keyName(k); if (n) { oval(g, x + 9, y + 9 + d, 6.5, 6.5, '#fffdf6', C[1]); text(g, n, x + 9, y + 3.6 + d, C[1], { size: 9, face: 'russo', align: 'center' }); } }
    else if (w > 11) text(g, keyName('j'), x, y - 7 + d, '#3a3648', { size: 11, align: 'center' }); else for (const o of k === 'u' ? [0] : [-3, 3]) { g.strokeStyle = '#3a3648'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x - 5, y + 2 + o + d); g.lineTo(x, y - 4 + o + d); g.lineTo(x + 5, y + 2 + o + d); g.stroke(); }
  }
  function clue(g, s) {
    const t = s.t, w = Math.floor(t / 26) % 3, x = CX - 128; g.save(); g.globalAlpha = s.clue; g.setLineDash([7, 6]); g.lineDashOffset = -t * .5; for (const [k, c] of [[5, 'rgba(255,253,246,.9)'], [2.4, '#c8283c']]) { g.strokeStyle = c; g.lineWidth = k; g.beginPath(); g.ellipse(CX, 226, 34, 5, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(CX, 216); g.lineTo(CX, 134); g.moveTo(CX - 8, 143); g.lineTo(CX, 133); g.lineTo(CX + 8, 143); g.stroke(); g.beginPath(); g.arc(CX, CY, 60 + Math.sin(t / 9) * 2, 0, 7); g.stroke(); }
    g.setLineDash([]); cap(g, x + 4, 66, 'u', t % 52 < 26); text(g, '+', x + 4, 76, '#3a3648', { size: 13, face: 'russo', align: 'center' }); COL.forEach((c, i) => cap(g, x - 26 + i * 30, 104, c, w === i)); g.restore();
  }
  const p36 = {
    id: '3.6', w: 960, start: [60, 224], fade: 480, mix: [], song: 'boss_bank',
    build(P) {
      room(P, 'clock', 0, 'marble').art('ch3.x.floor1', 60, 130).art('ch3.poster', 150, 128).art('ch3.trays', 236, 224).art('ch3.rack', 880, 224); P.min = 58 / 60;
      P.thing('ch3.x.clock', 'clock', CX, CY); P.thing('ch3.x.coat', 'coat', 880, 204, { key: true, keep: 1 }); P.thing('ch3.x.stack', 'stack', 620, 224, { gone: 1, nopaint: 1 });
      P.solid(548, 116, 44, 12, 'ch3.paper'); P.bar = P.solid(362, -300, 44, 524, null); // тележка с бумагами: мимо начальницы не пройти
      actor(P, 'deputy', 570, 116, { face: -1, hide: 1 });
      P.zone(110, 224, 70, s => run(s, [[['chief', 'Часы стоят. Вот и вы постойте.', { mood: 'sly' }]]]));
      P.boss('ch3.chief', 420, 224).art('ch3.exit', 926, 224).exit(926, 224, s => !s.lock); P.exit.why = s => s.boss.phase === 3 ? 'Уйти? Без шубы?' : 'До шести закрыто. Дверь тоже на окладе.';
    },
    update(s) { for (const o of s.things) if (o.itch && Math.abs(o.x - Anya.x) > (o.kind === 'ch3.x.memo' ? 84 : 76)) o.itch = 0; /* уголки только у того, до чего достанет кисть */ tick0(s); slide(s); if (s.still) s.cam = toward(s.cam, s.pan, 7); const dp = s.ac.deputy, show = s.boss && s.boss.phase === 2 && !s.boss.over && !s.find('clock').color; if (s.boss && !s.boss.over) dp.pose = show && s.t % 70 < 46 ? 'thumb' : 'idle'; if (s.bang) { dp.hop = hop(s, dp.x); if (s.ac.chief) s.ac.chief.hop = hop(s, s.ac.chief.x); } s.clue = show && !s.lock ? Math.min(1, (s.clue || 0) + .06) : 0; if (s.tk > 0) s.tk--; const st = s.find('stack'); for (const q of Talk.barks) if (!q.low && CRY[q.s]) { q.low = 1; q.at = { x: st.x + CRY[q.s][0], y: CRY[q.s][1] }; } st.oy = st.drop < 0 ? st.drop : 0; if (s.keepAll) for (const o of s.things) o.age = 0; for (let i = s.things.length; i--;) { const o = s.things[i]; if (o.gone && o.kind === 'ch3.x.memo' && !o.solids.length) s.things.splice(i, 1); } },
    draw(g, s) { const j = s.tk ? Math.sin(s.t * 1.4) * .002 * s.tk : Math.sin(s.t * .5) * .02; hands(g, CX, CY, s.min, j, !s.find('clock').color && !Paint.at(CX, CY)); oval(g, CX, CY, 4, 4, '#ffd06a', NAVY); if (s.clue) clue(g, s); people(g, s); if (s.bang) { shock(g, s); } },
    over(g, s) {
      flash(g, s); const u = s.t - (s.seal || 1e9), v = s.t - s.book;
      if (u >= 0 && u < 88) { const k = u < 7 ? 2.2 - u / 7 * 1.2 : 1; g.save(); g.translate(240, 168); g.rotate(-.1); g.scale(k, k); g.globalAlpha = Math.min(1, u / 5, (88 - u) / 10); box(g, -128, -25, 256, 50, 8, 'rgba(255,253,246,.92)', '#c8283c', 4); text(g, 'УЙТИ ВОВРЕМЯ', 0, -16, '#c8283c', { size: 27, face: 'russo', align: 'center' }); g.restore(); }
      if (s.book) { g.save(); g.globalAlpha = clamp((lineEnd() + 70 - v) / 14, 0, 1); Book.chapterLine(g, LINE, v, LINEO); g.restore(); }
    },
    need: s => s.boss.phase === 1 ? s.things.filter(o => o.kind === 'ch3.x.memo' && !o.color).slice(0, 1) : s.boss.phase === 2 ? ['clock'] : ['stack', 'coat'], help: s => s.boss.phase === 2 ? [430, 172] : s.boss.phase === 3 ? [560, 172] : null,
    routes: (() => {
      const near = s => s.things.find(o => o.kind === 'ch3.x.memo' && !o.color && !o.gone && o.x > Anya.x && o.x < Anya.x + 88), memo = c => [['until', s => s.boss.phase > 1 || near(s), 900], ['paint', c, 'f']];
      const clock = c => [['until', s => s.boss.phase !== 2 || !s.find('clock').color, 900], ['go', 470], ['hold', ['u', 'j', c], 12], land];
      const R = (a, b, d) => [['go', 130], ['until', s => !s.lock, 300], ['go', 260], ...[...Array(9)].flatMap(() => memo(a)), ['until', s => s.boss.phase >= 2, 900], ...[0, 1, 2, 3].flatMap(() => clock(b)), ['until', s => s.boss.phase === 3, 1500], ['go', 440], ['until', s => s.find('stack').drop === 0, 200], ['go', 578], ['paint', d, 'f', 'stack'], ['wait', 10], ...(d === 'red' ? [['go', 572], ['jump', 620], ['hold', 'r', 50], land] : []), ['go', 832], ['paint', d, 'f', 'coat'], ['until', s => s.boss.over && !s.lock, 1500], ['exit']];
      return { 'кораблики': R('blue', 'blue', 'blue'), 'самолётики': R('red', 'yellow', 'red'), 'ступени': R('yellow', 'red', 'yellow') };
    })(),
  };

  Chapters.add(3, { title: 'Банк', song: 'bank', art: ART, pages: [p31, p32, p33, p34, p35, p36] });
})();
