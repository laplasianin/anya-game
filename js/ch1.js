// Глава 1. Дом: песочница комнат. Страницы 1.1–1.6 и Кот на тетради ('ch1.cat').
// Комнаты: page.under рисует стены по отрезкам, у каждой свой сдвиг. Сценки: cue(s, [[тиков, действие], …]) — управление у сцены, диалог внутри стоит сам.
// Актёры (Никита с коробкой, пыль, тетрадь) красятся сами, если стоят на раскрашенном листе.
(() => {
  const { flow, puffs, sparks, drops, word, sfx } = Things.kit, TAU = Math.PI * 2, INK = '#34344a';
  const rnd = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

  // ================= Свои мелкие картинки =================
  const canv = (w, h, f) => { const k = Sketch.mk(w * 2, h * 2), g = k.getContext('2d'); g.scale(2, 2); f(g); return k; };
  const LN = '#4a1a28', box = (g, x, y, w, h, c, r = 0, ln = LN) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); if (ln) { g.strokeStyle = ln; g.lineWidth = 1; g.stroke(); } };
  const shape = (g, p, c, ln = LN) => { g.beginPath(); p.forEach(q => g.lineTo(q[0], q[1])); g.closePath(); g.fillStyle = c; g.fill(); if (ln) { g.strokeStyle = ln; g.lineWidth = 1; g.lineJoin = 'round'; g.stroke(); } };
  const oval = (g, x, y, a, b, c, ln = LN) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fillStyle = c; g.fill(); if (ln) { g.strokeStyle = ln; g.lineWidth = 1; g.stroke(); } };
  const add = (id, w, h, f, o = {}) => Art.add('ch1.x.' + id, () => Sketch.art(canv(w, h, f), { px: 2, light: .2, ...o }));
  const frame62 = g => { box(g, .5, .5, 61, 98, '#ffe2ae', 3); };
  add('door', 62, 98, g => { frame62(g); box(g, 8, 10, 46, 88, '#2f8088'); for (const [y, h] of [[17, 30], [55, 34]]) { box(g, 15, y, 32, h, '#4aa4a4', 2, '#1c5860'); g.fillStyle = '#6cc0b8'; g.fillRect(17, y + 2, 28, 2); } oval(g, 48, 53, 2.6, 2.6, '#ffe08a'); });
  add('hole', 62, 98, g => { frame62(g); g.clearRect(8, 10, 46, 90); g.strokeStyle = LN; g.lineWidth = 1; g.strokeRect(8, 10, 46, 92); for (const [y, a] of [[20, 9], [44, 6], [78, 11]]) shape(g, [[8, y], [8 + a, y + 3], [12, y + 6], [8 + a * .8, y + 10], [8, y + 12]], '#2f8088'); });
  add('cab', 40, 240, g => { g.fillStyle = '#2f8a8c'; g.fillRect(0, 0, 40, 240); for (let y = 12; y < 240; y += 46) { box(g, 3, y, 34, 40, '#46a8a2', 3, '#1c5860'); box(g, 7, y + 4, 26, 32, '#5cbab0', 2, 0); oval(g, 31, y + 20, 1.8, 1.8, '#ffe08a'); } g.fillStyle = '#ffe2ae'; g.fillRect(0, 0, 40, 7); g.fillStyle = LN; g.fillRect(0, 7, 40, 1.2); g.fillRect(0, 0, 40, 1); }, { wrap: 1, ay: 0 });
  add('beam', 18, 122, g => { box(g, 1, -4, 16, 130, '#ffdca4'); g.fillStyle = '#e8b070'; g.fillRect(12, 0, 4, 122); });
  add('slipper', 30, 14, g => { g.beginPath(); g.moveTo(1, 13); g.quadraticCurveTo(0, 6, 8, 3); g.quadraticCurveTo(16, 1, 20, 8); g.lineTo(29, 10); g.lineTo(29, 13); g.closePath(); g.fillStyle = '#e86a8a'; g.fill(); g.strokeStyle = LN; g.lineWidth = 1; g.stroke(); oval(g, 9, 5, 4, 3.6, '#fff6ea'); });
  add('bag', 56, 40, g => { g.strokeStyle = '#5a3424'; g.lineWidth = 3; g.beginPath(); g.moveTo(14, 16); g.quadraticCurveTo(28, -10, 42, 16); g.stroke(); shape(g, [[3, 16], [53, 16], [50, 39], [6, 39]], '#c8743c'); box(g, 17, 24, 22, 11, '#e8a45c', 2); oval(g, 28, 24, 2, 2, '#ffe08a'); g.fillStyle = '#e8a45c'; g.fillRect(3, 16, 50, 3); });
  add('bell', 26, 26, g => { oval(g, 13, 13, 11.5, 11.5, '#ffe2ae'); oval(g, 13, 13, 7.5, 7.5, '#e84a40'); oval(g, 11, 11, 2.4, 2, '#ffb0a0', 0); });
  add('rope', 8, 130, g => { g.strokeStyle = '#a8683c'; g.lineWidth = 3; g.beginPath(); g.moveTo(4, 0); g.lineTo(4, 130); g.stroke(); g.strokeStyle = '#e8b070'; g.lineWidth = 1; for (let y = 0; y < 130; y += 6) { g.beginPath(); g.moveTo(2.6, y); g.lineTo(5.4, y + 4); g.stroke(); } }, { ay: 0 });
  // Стена дома снаружи: окна, плющ, труба
  add('facade', 320, 300, g => {
    g.fillStyle = '#f0a868'; g.fillRect(0, 0, 320, 300); for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? '#e4975a' : '#f8bc80'; g.fillRect(Math.floor(rnd(i) * 16) * 20, Math.floor(rnd(i + 200) * 30) * 10, 18, 8); }
    g.fillStyle = '#ffe2ae'; g.fillRect(0, 0, 320, 8); g.fillRect(0, 196, 320, 5); g.fillStyle = '#c8743c'; g.fillRect(0, 8, 320, 2); g.fillRect(0, 201, 320, 2);
    for (const [x, y] of [[42, 34], [202, 34], [122, 118], [262, 118], [22, 220], [182, 220]]) { box(g, x - 4, y - 4, 52, 66, '#ffe9c4', 2); box(g, x, y, 44, 56, '#3f7fa8'); shape(g, [[x + 4, y + 52], [x + 26, y + 4], [x + 36, y + 4], [x + 14, y + 52]], '#6fb0cc', 0); g.fillStyle = '#ffe9c4'; g.fillRect(x + 20, y, 3, 56); g.fillRect(x, y + 22, 44, 3); box(g, x - 8, y + 60, 60, 6, '#c8743c', 1); for (let i = 0; i < 5; i++) { oval(g, x + 2 + i * 10, y + 56, 5, 5, i % 2 ? '#4a9a4e' : '#6cb858', 0); oval(g, x + 3 + i * 10, y + 52, 2.6, 2.6, ['#ffd04a', '#f2607a', '#fff'][i % 3], 0); } }
    g.fillStyle = '#7a8a9c'; g.fillRect(103, 0, 7, 300); g.fillStyle = '#a8b8c4'; g.fillRect(104, 0, 2, 300);
  }, { wrap: 1, ay: 0, light: .3 });
  for (const k of ['', '.blue', '.red', '.yellow']) Art.add('ch1.none' + k, () => ({ w: 1, h: 1, ax: 0, ay: 0, col: Sketch.mk(2, 2), ink: [] }));

  // ================= Комнаты =================
  const WALLS = { bed: ['ch1.wall.bed', 'ch1.mid.bed'], kitchen: ['ch1.wall.kitchen', 'ch1.mid.kitchen'], living: ['ch1.wall.living', 'ch1.mid.living'], empty: ['ch1.wall.empty'] };
  const under = (L, veil = 0) => (g, s, ink) => {
    const m = g.getTransform(), cx = -m.e / 2, cy = -m.f / 2;
    for (const [x, w, kind] of L) {
      const x0 = x - cx, [wall, mid] = WALLS[kind], row = (id, f, y) => { const a = Art.get(id); Paint.tile(g, a, x, y, w, a.h, x0 - Math.round(x0 * f * 2) / 2); }; if (x0 > VW || x0 + w < 0) continue; g.save(); g.beginPath(); g.rect(x, -400, w, 800); g.clip();
      if (cy < 0) { g.fillStyle = ink ? '#efeadd' : '#8e3c30'; g.fillRect(x, -400, w, 400.5); g.fillStyle = ink ? '#8a8892' : LN; g.fillRect(x, -1.5, w, 1.5); }
      row(wall, .5, 0); row(mid || 'ch1.ceiling', .8, mid ? 133 : 0); if (ink && veil) { g.globalAlpha = veil; g.fillStyle = '#f6f2e8'; g.fillRect(x, -400, w, 800); } g.restore(); // veil: карандашный фон бледнее, рабочие вещи виднее
    }
  };
  // База страницы внутри дома
  function house(P, L) { P.my = P.my || {}; P.back('ch1.sky', 0).back('ch1.city', .15, 40); for (const [x, , kind] of L) if (x > 0) { P.art('ch1.x.beam', x, 120).art('ch1.arch', x, 224); } for (const [x, w, kind] of L) P.ground(x, 224, w, kind === 'kitchen' ? 'ch1.tile' : 'ch1.floor'); return P; }

  // ================= Помощники =================
  const lit = (x, y) => !!Paint.at(clamp(x, 0, 1e5), y); // стоит ли на раскрашенном
  const actor = (c, id, x, y, o = {}) => Paint.put(c, typeof id === 'string' ? Art.get(id) : id, x, y, o, !lit(x, y - (o.up || 24)));
  function cue(s, L) { s.my.q = L.slice(); s.my.qt = 0; s.lock = true; Anya.vx = 0; }
  function cues(s) { const m = s.my; missed(s); if (!m.q) return; s.lock = true; while (m.q && ++m.qt >= m.q[0][0]) { const f = m.q.shift()[1]; m.qt = 0; if (f) f(s); if (!m.q.length) { m.q = null; if (!s.auto) s.lock = false; } if (Talk.on || m.q && m.q[0][0] > 0) break; } }
  const face = (s, x) => { Anya.face = x < Anya.x ? -1 : 1; };
  // Финальный разлив: лист закрывается уже цветным
  function flood(s) { if (!s.leaving || s.my.flood) return; s.my.flood = 1; const c = s.lastColor || 'yellow', o = { blue: 'yellow', red: 'yellow', yellow: 'red' }[c]; Paint.blob(s.cam + 240, s.camY + 130, 320, c, { kind: 'splash', t: 46 }); Paint.blob(s.leaving.x, s.leaving.y - 60, 90, o, { t: 40 }); }
  // Первый мазок по каждой вещи красит щедро
  const rich = (s, o, color, r = 180, dy = 50) => { const w = s.my.rich || (s.my.rich = {}); if (w[o.id]) return; w[o.id] = 1; Paint.blob(o.x, o.y - dy, r, color, { kind: 'splash', t: 54 }); };
  // Набросок, который после мазка становится другим предметом (спящий Пёс, мебель под потолком)
  function turnInto(s, o, kind, id, color, x, y, props) { o.gone = 1; const q = s.spawn(kind, x, y, { id, ...props, dir: o.dir }); Things.paint(q, color, { dir: o.dir, blob: false }); return q; }

  // Обязательная встреча: сработает и в зоне, и если Аня перелетела её прыжком (как только приземлилась дальше)
  const must = (P, x, w, f) => { const go = s => { if (s.my.must) { s.my.must = null; f(s); } }; P.my.must = { x: x + w / 2, go }; return P.zone(x, 224, w, go); };
  const missed = s => { const q = s.my.must; if (q && !s.lock && Anya.on && Anya.x >= q.x) q.go(s); };

  // Взятая страница: краска брызгает на полку, над Аней — книжка и счёт
  const onPick = (kind, s) => { if (kind !== 'notes') return; s.my.np = { t: s.t, n: Object.keys(Save.data.notes).filter(k => k.startsWith('ch1.')).length }; Paint.blob(Anya.x, Anya.y - 34, 96, s.lastColor || 'yellow', { kind: 'splash', t: 46 }); };
  const picked = (g, s) => { const q = s.my.np && s.t - s.my.np.t; if (!q || q > 130) return; const x = Anya.x + 44, y = Math.max(s.camY + 34, Anya.y - 76) - Math.sin(Math.min(1, q / 14) * Math.PI) * 6; bubble(g, x, y, 18, Math.min(1, q / 8, (130 - q) / 16), () => { Paint.put(g, Art.get('items.notebook'), x - 10, y + 7, { s: .72 }, false); text(g, s.my.np.n + '/3', x + 10, y - 7, INK, { size: 12, align: 'center', face: 'russo' }); }); };
  const why = (P, f) => { P.exit.why = f; return P; }; // что говорит Аня у запертой двери

  // --- Значки кнопок: единственное «обучение» ---
  const GLYPH = { blue: new Path2D('M12 2C9 8 5 11 5 15.500a7 7 0 0 0 14 0C19 11 15 8 12 2z'), red: new Path2D('M3 9h9V4l9 8-9 8v-5H3z'), yellow: new Path2D('M12 7a5 5 0 1 0 .01 0zM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM4 5.400L5.400 4l2.800 2.800-1.400 1.400zM15.800 17.200l1.400-1.400 2.800 2.800-1.400 1.400zM18.600 4L20 5.400l-2.800 2.800-1.400-1.400zM6.800 15.800l1.400 1.400L5.400 20 4 18.600z') };
  const CAP = { blue: ['#4a90ea', '#1f3f7c'], red: ['#ea4860', '#7c1428'], yellow: ['#ffc53a', '#8a5200'] }, ARROW = { l: Math.PI, r: 0, u: -Math.PI / 2, d: Math.PI / 2 };
  function cap(g, x, y, k, on = 0) {
    const col = CAP[k], key = col ? keyName(k) : '', wide = k === 'j' && Core.device === 'keys' ? 30 : 12, d = on ? 2 : 0; if (!col && busy(g, x - wide - 2, y - 14, wide * 2 + 4, 30)) return; g.save(); g.translate(x, y + d);
    g.fillStyle = col ? col[1] : '#6a6678'; g.beginPath(); g.roundRect(-wide - 1.5, -13.5, wide * 2 + 3, 28 - d, 8); g.fill(); g.fillStyle = col ? col[0] : '#fffdf6'; g.beginPath(); g.roundRect(-wide, -12, wide * 2, 23, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.roundRect(-wide + 3, -10.5, wide * 2 - 6, 3, 1.5); g.fill();
    if (col) { g.save(); g.scale(.78, .78); g.translate(-12, -12); g.fillStyle = '#fff'; g.fill(GLYPH[k]); g.restore(); if (key) { g.fillStyle = '#fffdf6'; g.strokeStyle = col[1]; g.lineWidth = 1.2; g.beginPath(); g.arc(11, 10, 7, 0, 7); g.fill(); g.stroke(); text(g, key, 11, 4.2, col[1], { size: 10, face: 'russo', align: 'center' }); } }
    else if (k === 'j') { if (wide > 12) text(g, keyName('j'), 0, -6, '#3a3648', { size: 12, align: 'center' }); else { g.strokeStyle = '#3a3648'; g.lineWidth = 3; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-6, 3); g.lineTo(0, -4); g.lineTo(6, 3); g.stroke(); } }
    else { g.rotate(ARROW[k]); g.fillStyle = '#3a3648'; g.beginPath(); g.moveTo(6, -.5); g.lineTo(-4, -6.5); g.lineTo(-4, 5.500); g.fill(); }
    g.restore();
  }
  // Пузырь важнее: на его месте экрана подсказку не рисуем
  const busy = (g, x, y, w, h) => { const m = g.getTransform(); return Talk.covers(x + m.e / m.a, y + m.f / m.d, w, h); };
  // Три краски веером; prev — что нажать вместе с ними (вверх)
  function paints(g, x, y, a, prev) { if (a <= 0 || busy(g, x - (prev ? 66 : 44), y - 14, prev ? 134 : 90, 32)) return; g.save(); g.globalAlpha = Math.min(1, a); const w = Math.floor(frame / 26) % 4; let x0 = x - 30; if (prev) { cap(g, x0 - 22, y + Math.sin(frame / 12), prev, 0); text(g, '+', x0, y - 9, INK, { size: 15, align: 'center', face: 'russo' }); x0 += 22; } ['blue', 'red', 'yellow'].forEach((k, i) => cap(g, x0 + i * 32, y + Math.sin(frame / 13 + i) * 2, k, w === i)); g.restore(); }
  // У первого выросшего стебля — кнопка «вверх»
  const upCap = (g, s) => { const a = Anya, m = s.my, z = s.solids.find(z => z.climb && Math.abs(a.x - z.x - z.w / 2) < 60 && a.y > z.y + 20 && a.y < z.y + z.h + 4); if (a.climb) m.clim = 1; const k = fadeIn(m, 'ax', z && !m.clim && a.on && !s.lock); if (z) m.zx = z.x + z.w / 2, m.zy = z.y + z.h - 74; if (k) { g.save(); g.globalAlpha = k; cap(g, m.zx, m.zy + Math.sin(frame / 10) * 3, 'u', frame % 50 < 20); g.restore(); } };
  const fadeIn = (m, k, on) => { const q = m[k] || (m[k] = { v: 0, t: Play.s.t }), d = Math.max(0, Play.s.t - q.t); q.t = Play.s.t; return q.v = near(q.v, on ? 1 : 0, .06 * d); }; // только вид: от частоты кадров не зависит

  // --- Пыль, носки, тапки: жили под мебелью, ругаются и удирают ---
  const CRY = ['Мы тут живём!', 'Под диван! Там наши!', 'Где мой левый?!', 'Не подметай, мы только легли!', 'Осторожно! Это уют!', 'Тапок! Всем лежать!', 'Приходи в субботу! Нас не будет!', 'Нас много! Мы с весны!'];
  const crowd = (s, L) => { s.my.crew = L.map(([x, kind, line, y = 224], i) => ({ x, y, home: x, kind, line, i, v: 0, hop: 0 })); s.my.cryT = 0; };
  function crewStep(s) {
    const m = s.my; m.cryT--;
    for (const q of m.crew) { const d = q.x - Anya.x, close = Math.abs(d) < 56 && Math.abs(q.y - Anya.y) < 70; if (close && !q.run) { q.run = 1; q.d = Math.sign(d) || 1; } if (q.run && (close || Math.abs(q.x - q.home) < 74)) { q.v = q.d * 2.9; q.hop += .5; } else q.v *= .8; if (q.run && Math.abs(q.x - q.home) > 150) q.v = 0; if (!close && Math.abs(q.v) < .2 && Math.abs(d) > 130) q.run = 0; const nx = q.x + q.v; if (nx < 10 || nx > s.w - 10 || s.solids.some(z => !z.one && !z.climb && !z.ground && nx > z.x - 8 && nx < z.x + z.w + 8 && q.y > z.y + 2 && q.y <= z.y + z.h + 2)) { q.v = 0; q.d *= -1; } else q.x = nx;
      if (close && !q.said && m.cryT <= 0 && !s.lock && !Talk.barks.length) { q.said = 1; m.cryT = 170; Talk.bark('me', CRY[q.line], { crew: 1, low: 'ch1.dust', get x() { return q.x; }, y: q.y - 16 }); } }
  }
  function crewDraw(g, s) {
    for (const q of s.my.crew) { const c = Paint.at(clamp(q.x, 0, s.w - 1), q.y - 12), on = !!c, y = q.y - Math.abs(Math.sin(q.hop)) * 7 * Math.min(1, Math.abs(q.v)), x = q.x, sh = q.v ? 0 : Math.sin(frame / 9 + q.i) * .5; g.save(); g.translate(x, y); g.scale(q.d < 0 ? -1 : 1, 1); g.lineWidth = 1.2; g.strokeStyle = INK;
      if (q.kind === 'dust') { g.fillStyle = on ? ['#b8a0d8', '#8fb8e0', '#e8a0b8'][q.i % 3] : '#dedad0'; g.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, r = (i & 1 ? 10.5 : 7.5) + Math.sin(frame / 8 + i * 2) * .6; g.lineTo(Math.cos(a) * r, -8.5 + Math.sin(a) * r * .85 + sh); } g.closePath(); g.fill(); g.stroke(); eyes(g, 2, -10); }
      else if (q.kind === 'sock') { g.fillStyle = on ? '#e8604a' : '#f4f0e4'; g.beginPath(); g.moveTo(-6, -24 + sh); g.lineTo(4, -24 + sh); g.lineTo(4, -9); g.quadraticCurveTo(14, -8, 13, 0); g.lineTo(-6, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = on ? '#ffd85a' : '#c8c4ba'; g.fillRect(-5.4, -22 + sh, 9, 3); g.fillRect(-5.4, -16 + sh, 9, 3); eyes(g, 1, -11); }
      else { Paint.put(g, Art.get('ch1.x.slipper'), 0, 0, {}, !on); eyes(g, 7, -7); }
      g.restore(); }
  }
  const eyes = (g, x, y) => { for (const d of [-3, 3]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + d, y, 2.8, 0, 7); g.fill(); g.lineWidth = .8; g.stroke(); g.fillStyle = '#2c2838'; g.beginPath(); g.arc(x + d + .9, y, 1.2, 0, 7); g.fill(); } };
  const bubble = (g, x, y, r, a, f) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.fillStyle = '#fffdf6'; g.strokeStyle = INK; g.lineWidth = 1.5; for (const [dx, dy, q] of [[-r * .6, r + 8, 2.4], [-r * .3, r + 2, 4]]) { g.beginPath(); g.arc(x + dx, y + dy, q, 0, 7); g.fill(); g.stroke(); } g.beginPath(); g.ellipse(x, y, r * 1.35, r, 0, 0, 7); g.fill(); g.stroke(); f(); g.restore(); };
  const glint = (g, x, y) => { const q = frame % 90; if (q > 30) return; const r = 7 * Math.sin(q / 30 * Math.PI); g.fillStyle = '#ffcf4a'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * .785 + q * .03, z = i & 1 ? r * .3 : r; g.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z); } g.fill(); };

  // ================= Свои виды предметов =================
  const calm = { blue: {}, red: {}, yellow: {} };
  Things.def('ch1.nap', { art: 'dog.lie', w: 36, h: 20, ...calm }); Art.add('ch1.nap', () => Art.get('dog.lie'));
  // Мебель под потолком: висит вверх ногами, мазок возвращает её на пол уже ожившей
  Things.def('ch1.up', { art: 'ch1.none', w: 60, h: 44, anchor: 'top', nomix: 1, ...calm });
  // Мокрый мыльный пол: несёт назад сильнее, чем Аня бежит
  Things.def('ch1.foam', { art: 'ch1.none', w: 100, h: 6, nomix: 1, idle(o, s) { flow(s, 'slick', o.x - o.w / 2, o.y, o.w, 4, { vx: -3.3, o }); } });

  const DOG = 285, DOOR = 410;
  // ================= 1.1. Будильник =================
  const p11 = {
    id: '1.1', w: 830, start: [120, 224], mix: ['green'],
    under: under([[0, DOOR, 'bed'], [DOOR, 420, 'living']]),
    build(P) {
      house(P, [[0, DOOR, 'bed']]).ground(DOOR, 224, 420, 'ch1.floor').art('ch1.rug', 215, 225).art('ch1.x.beam', DOOR, 126).art('ch1.mopbucket', 715, 224).art('ch1.exit', 790, 224);
      const m = P.my; m.wall = P.solid(DOOR - 6, 0, 12, 224, null, { weak: 1 }); m.door = 'door';
      P.thing('ch1.nap', 'nap', DOG, 224); P.thing('nik', 'nik', 640, 224, { nopaint: 1, key: true });
      must(P, 552, 50, s => Talk.once('1.1', [['anya', 'Никита, почему дом серый?', { mood: 'shock' }], ['nik', 'Краски были грязные. Я их помыл.', { pause: 24, mood: 'proud' }], ['anya', 'Там было двадцать четыре цвета!', { mood: 'panic' }], ['nik', 'Три не отмылись. Но я старался.', { pause: 40, mood: 'smile' }]], () => { s.my.said = 1; s.find('nik').nopaint = 0; }));
      P.exit(790, 224, s => s.my.said);
    },
    world(g, s) { Paint.put(g, Art.get(s.my.door === 'door' ? 'ch1.x.door' : s.my.door === 'hole' ? 'ch1.x.hole' : 'ch1.exit'), DOOR + (s.my.jam ? Math.sin(s.t * 1.9) * 1.5 : 0), 224); },
    open(s, how) { const m = s.my; if (m.door !== 'door') return; m.door = how; m.jam = 0; const i = s.solids.indexOf(m.wall); if (i >= 0) s.solids.splice(i, 1); m.openT = s.t; Paint.blob(DOOR, 160, 130, m.col === 'yellow' ? 'red' : 'yellow', { kind: 'splash', t: 44 }); s.fx(DOOR, 170, { n: 18, c: 'yellow', kind: 'star', v: 3, g: .02, life: 44 }); s.progress(); },
    onPaint(o, color, s) { const m = s.my; if (o.id !== 'nap') return; m.woke = s.t; m.col = color; const d = turnInto(s, o, 'dog', 'dog', color, DOG, 224, { key: true, range: 250 }); d.sqv = .12; Sound.sfx.bark(); Paint.blob(DOG - 60, 120, 170, color, { kind: 'splash', t: 56 }); s.shake(4); },
    onSmash(q, o, s) { p11.open(s, 'hole'); },
    // Мазок издалека не молчит: брызги летят к Псу или к Никите. Близко — долетают и красят, далеко — шлёп перед носом, и тот вздрагивает
    onMiss(c, aim, x, y, s) { const m = s.my, o = m.woke ? s.find('nik') : s.find('nap'), d = o ? (o.x - Anya.x) * Anya.face : 0; if (aim !== 'f' || !o || o.color || m.shot || d <= 0 || d > 230) return; const hit = d < 120; m.shot = { o, c, t: s.t, d: Anya.face, hit, x0: x, y0: y, x1: hit ? o.x - Anya.face * 8 : Math.min(d - 24, 118) * Anya.face + Anya.x, y1: hit ? o.y - 14 : 220 }; },
    update(s) {
      const m = s.my, n = s.find('nik'), dt = m.woke ? s.t - m.woke : -1; flood(s); missed(s); if (!Core.flipping) m.see = (m.see || 0) + 1; if (m.see === 24 && Anya.idle) Anya.idle = 201; /* первая секунда — просто Аня: стоит и моргает */ if (n && !n.color) n.look = Anya.x < n.x ? -1 : 1;
      const q = m.shot; if (q && s.t - q.t >= 11) { m.shot = null; const o = q.o; if (!o.gone && !o.color) { if (q.hit && !o.nopaint) { Things.paint(o, q.c, { dir: q.d }); Sound.sfx.brush(q.c); s.shake(2); s.progress(); } else { o.sqv = .13; Paint.blob(q.x1, 222, 20, q.c, { kind: 'dab' }); drops(s, q.x1, 218, 6, 2); } } }
      if (!m.woke) { if (s.t % 96 < 40 && s.t % 5 === 0) Sound.sfx.type(); return; } if (m.door !== 'door') return;
      if (m.col === 'blue') { m.jam = dt > 22; if (dt > 22 && dt % 5 === 0) drops(s, DOOR - 8, 215, 3, 2.2); if (dt === 46) { sfx('splash'); drops(s, DOOR, 180, 26, 5); s.shake(5); p11.open(s, 'open'); } }
      else if (m.col === 'yellow') { m.jam = dt > 40 && dt < 60; if (dt === 42 || dt === 54) Sound.sfx.step(); if (dt === 76) { Sound.sfx.light(); p11.open(s, 'open'); } }
      else if (dt > 60 && dt < 64) m.jam = 0; if (dt > 210) p11.open(s, 'open');
    },
    draw(g, s) {
      const m = s.my, ring = !m.woke && s.t % 96 < 40, n = s.find('nik'), x = 338 + (ring ? Math.sin(s.t * 2.2) * 2 : 0); actor(g, 'ch1.alarm', x, 224 - (ring ? Math.abs(Math.sin(s.t * .5)) * 7 : 0), { up: 10, rot: ring ? Math.sin(s.t * 1.7) * .1 : 0 });
      if (ring) for (let i = 0; i < 3; i++) { const a = -2.3 + i * .75, r = 24 + (s.t % 12) * .8; g.strokeStyle = INK; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(338 + Math.cos(a) * r, 202 + Math.sin(a) * r); g.lineTo(338 + Math.cos(a) * (r + 7), 202 + Math.sin(a) * (r + 7)); g.stroke(); }
      if (!m.woke) { const z = s.t / 60 % 1; text(g, 'z', DOG + 22 + z * 8, 196 - z * 16, INK, { size: 10 + z * 4, alpha: 1 - z }); }
      // мокрая палитра: белая, а три краски остались
      if (n && !n.color) { const px = n.x - 30, py = 208; actor(g, 'ch1.palette', px, py, { rot: -.12 }); for (const [k, dx, dy] of [['blue', -13, -25], ['red', -2, -28], ['yellow', 9, -26]]) { g.fillStyle = CAP[k][0]; g.beginPath(); g.ellipse(px + dx, py + dy, 4.4, 3.2, 0, 0, 7); g.fill(); } const d = s.t % 50; g.fillStyle = '#8cc0e8'; if (d < 26) { g.beginPath(); g.ellipse(px - 8, py + 2 + d * d * .02, 1.6, 2.4, 0, 0, 7); g.fill(); } }
      if (m.shot) { const q = m.shot, u = (s.t - q.t) / 11; for (let i = 0; i < 4; i++) { const v = clamp(u - i * .1, 0, 1); g.fillStyle = CAP[q.c][0]; g.beginPath(); g.arc(lerp(q.x0, q.x1, v), lerp(q.y0, q.y1, v) - Math.sin(v * Math.PI) * 16, 4.4 - i * .8, 0, 7); g.fill(); } }
      const near0 = Math.abs(Anya.x - 120) < 30 && !m.woke; const a = fadeIn(m, 'aw', near0 && m.see > 60); if (a) { g.save(); g.globalAlpha = a; const dx = Core.device === 'touch' ? 14 : 0; cap(g, Anya.x - 15 + dx, 248, 'l'); cap(g, Anya.x + 15 + dx, 248, 'r', s.t % 50 < 25); g.restore(); } paints(g, DOG, 248, fadeIn(m, 'ap', !m.woke && m.see > 60)); // подсказки лежат на полу: комната открыта
      if (m.said && n && !n.color && s.t - (m.openT || 0) > 0) paints(g, n.x, 140, fadeIn(m, 'an', Math.abs(Anya.x - n.x) < 70));
    },
    need: s => s.find('nap') && !s.my.woke ? ['nap'] : ['nik'],
    routes: { 'мокрый Пёс': [['go', 246], ['paint', 'blue', 'f', 'nap'], ['until', s => s.my.door !== 'door'], ['exit']], 'таран': [['go', 246], ['paint', 'red', 'f', 'nap'], ['until', s => s.my.door === 'hole'], ['exit']], 'тёплый Пёс': [['go', 246], ['paint', 'yellow', 'f', 'nap'], ['until', s => s.my.door !== 'door'], ['go', 560], ['go', 600], ['paint', 'red', 'f', 'nik'], ['exit']] },
  };

  // ================= 1.2. Облако на кухне =================
  const CL = 496, TW = 556;
  const p12 = {
    id: '1.2', w: 1090, start: [74, 224], mix: ['green'],
    under: under([[0, 720, 'kitchen'], [720, 370, 'living']]),
    build(P) {
      house(P, [[0, 720, 'kitchen'], [720, 370, 'living']]); const m = P.my; m.lv = 1; m.door = 0; P.art('ch1.bowls', 300, 224).art('ch1.lamp', 130, 0).art('ch1.mopbucket', 672, 224).art('ch1.exit', 1055, 224).art('ch1.rug', 850, 225);
      P.solid(160, 184, 80, 40, 'ch1.x.cab'); P.solid(TW, 112, 80, 52, 'ch1.x.cab'); m.plug = P.solid(TW + 2, 164, 76, 60, null); P.solid(326, 40, 80, 12, 'ch1.shelf', { one: 1 }); P.note(364, 38).sloth(24, 224);
      P.thing('cat', 'kitty', 352, 224, { nopaint: 1, still0: 1 }); P.thing('nik', 'nik', 428, 224); P.thing('basin', 'basin', CL, 224); P.thing('cloud', 'cloud', CL, 128, { key: true, prio: 1 });
      P.safe(260).safe(660).safe(760); must(P, 790, 60, s => p12.bell(s)); P.goal = s => Anya.x > 650 && !s.my.said ? { x: 800, y: 200 } : s.my.plug && s.find('cloud').color && Anya.x > 440 && Anya.y < 190 ? { x: TW + 40, y: 112 } : null; /* за стеной назад к тазу не зовём */  P.exit(1055, 224, s => s.my.said);
    },
    // Звонок звонит сам: причина на экране (Никита гордо смотрит на звонок), потом пустота за дверью
    bell(s) {
      const m = s.my, n = s.find('nik'); if (n.x < s.cam - 20 || n.x > s.cam + 500 || n.x < 700) { const c = n.color; n.x = n.home.x = n.base.x = 880; n.busy = 0; n.range = 60; m.pop = s.t; puffs(s, 880, 190, 8); n.my.v = 0; n.y = 224; }
      n.look = -1; cue(s, [[1, () => face(s, 900)], [24, () => Talk.say([['nik', 'Зато я звонок починил!', { mood: 'proud' }]])], [14, () => { m.ring = s.t; riff(s); }], [96, () => { m.ring = 0; }], [16, () => { s.auto = { x: 915 }; n.look = 1; }], [70, () => { m.door = 1; Sound.sfx.step(); s.fx(960, 200, { n: 6, kind: 'dust', v: 1.4, g: 0 }); }], [64, () => { m.weed = s.t; }], [70, () => Talk.say([['anya', 'Там никого.', { mood: 'grump' }]])], [16, () => { face(s, n.x); n.look = Anya.x < n.x ? -1 : 1; }], [10, () => Talk.say([['nik', 'Ну да. Он теперь и без гостей может.', { pause: 36, mood: 'proud' }]])], [6, () => { m.said = 1; m.door = 0; }], [8, null]]);
    },
    world(g, s) { Paint.put(g, Art.get(s.my.door ? 'ch1.exit' : 'ch1.x.door'), 960, 224); Paint.put(g, Art.get('ch1.x.bell'), 910 + (s.my.ring ? Math.sin(s.t * 2) * 2 : 0), 150); },
    update(s) {
      const m = s.my, cl = s.find('cloud'); cues(s); flood(s); if (!s.onSignal) s.onSignal = (sig, o) => { if (sig === 'dry' && (o.id === 'cloud' || o.id === 'basin')) m.dry = s.t; /* сушит и солнце, и таз-прожектор */ };
      if (m.dry && s.t - m.dry < 30 && m.lv > 0) { m.lv = Math.max(0, m.lv - .008); if (s.t % 5 === 0) puffs(s, TW + 80 * rnd(s.t), 220 - m.lv * 50, 1, '#ffffff', .6); if (m.lv <= .12 && m.plug) { s.solids.splice(s.solids.indexOf(m.plug), 1); m.plug = null; s.progress(); Sound.sfx.right(); Paint.blob(TW + 40, 196, 70, 'yellow'); } }
      if (m.plug && Math.abs(Anya.x - TW) < 14 && s.t % 24 === 0) { drops(s, TW, 200, 4, 2); Sound.sfx.splash(); }
      // Есть на чём подняться (стебель, таз-лифт): туча уступает место и уходит под потолок. Верх опоры и шкаф за ней видны
      const tub = s.find('basin'), man = s.find('nik'); if (cl && !cl.mix) { const up = cl.color && (tub.mix || man && man.mix || cl.color !== 'red' && tub.fill > .02 && Math.abs(Anya.x - tub.x) < 60); cl.y = cl.base.y = near(cl.y, up ? 50 : 128, up ? 2.4 : 1.2); }
      if (m.plug && Anya.on && Anya.x > 520 && Anya.x < TW + 4 && Anya.y > 200) m.wall = (m.wall || 0) + 1;
      const k = s.find('kitty'), n = s.find('nik'); if (k) { k.look = Anya.x < k.x ? -1 : 1; if (cl && cl.color === 'yellow') { k.look = 1; } } if (n && !n.color) n.look = Anya.x < n.x ? -1 : 1; if (m.ring) { const q = s.t - m.ring, i = [18, 42, 66].indexOf(q); if (i >= 0) Paint.blob(910 + [-70, 80, 0][i], [96, 110, 190][i], 105, ['blue', 'red', 'yellow'][i], { kind: 'splash', t: 40 }); } // музыка красит стену
      if (m.ring && s.t % 10 === 0) s.fx(910, 134, { n: 2, c: 'red', kind: 'star', v: 2, up: 1, g: .02 });
    },
    onPick,
    onPaint(o, color, s) { if (o.id === 'cloud' && !s.my.big) { s.my.big = 1; Paint.blob(o.x + 10, 110, 175, color, { kind: 'splash', t: 50 }); } },
    draw(g, s) {
      const m = s.my, cl = s.find('cloud'); if (m.lv > .01) { // под шкафом стоит мыльная вода
        const h = 60 * m.lv, y = 224 - h, on = lit(TW + 40, 200); g.save(); g.fillStyle = on ? '#5eb2f4' : '#dfe2e6'; g.globalAlpha = .92; g.beginPath(); g.moveTo(TW - 6, 224); for (let x = -6; x <= 86; x += 4) { const e = Math.min(1, (x + 6) / 14, (86 - x) / 14); g.lineTo(TW + x, 224 - h * Math.sqrt(Math.max(0, e)) + Math.sin(x * .2 + s.t * .08) * 1.6 * m.lv); } g.lineTo(TW + 86, 224); g.closePath(); g.fill(); g.globalAlpha = 1; g.strokeStyle = on ? '#2466c4' : INK; g.lineWidth = 1.4; g.stroke();
        for (let i = 0; i < 9; i++) { const u = (i * 37 + s.t * .3) % 80, v = (i * 23 + s.t * .5) % Math.max(8, h); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(TW + u, 222 - v, 2 + i % 3, 0, 7); g.fill(); g.lineWidth = .7; g.stroke(); } g.restore(); }
      if (m.weed) { const q = s.t - m.weed; if (q < 130) { const x = 990 - q * .9, y = 219 - Math.abs(Math.sin(q * .12)) * 8; g.strokeStyle = '#a8845a'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 2.4 + q * .1, r = 7 * Math.sin(i * 1.3); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); } }
      if (m.ring) for (let i = 0; i < 4; i++) { const q = ((s.t - m.ring) + i * 14) % 56; text(g, i % 2 ? '♪' : '♫', 905 - i * 8 + Math.sin(q * .2 + i) * 6, 132 - q * 1.3, ['#d4232f', '#2466c4', '#c97a12', '#2f8030'][i], { size: 15, alpha: 1 - q / 56 }); }
      const a = fadeIn(m, 'aj', Anya.x > 70 && Anya.x < 158 && Anya.on); if (a) { g.save(); g.globalAlpha = a; cap(g, 200, 158 + Math.sin(frame / 12), 'j', frame % 50 < 20); g.restore(); }
      // упёрлась в пену: туда, на шкаф
      const w = fadeIn(m, 'aw', cl && cl.color && m.plug && !s.lock && Anya.x > 380 && Anya.x < TW + 30 && Anya.y > 112 && (m.wall > 30 || Anya.y < 190)); if (w) { const x = TW + 34, y = 92 + Math.sin(frame / 10) * 3; g.save(); g.globalAlpha = w; g.lineCap = g.lineJoin = 'round'; for (const [lw, c] of [[8, '#fffdf6'], [3, '#3a3648']]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x - 42, y + 8); g.quadraticCurveTo(x - 20, y - 26, x, y + 6); g.moveTo(x - 9, y); g.lineTo(x, y + 7); g.lineTo(x + 6, y - 3); g.stroke(); } g.restore(); }
      upCap(g, s); paints(g, CL, 80, fadeIn(m, 'ac', cl && !cl.color && Anya.x > 380 && Anya.x < 560), 'u'); picked(g, s);
    },
    need: s => { const c = s.find('cloud'); return Anya.x > 650 ? [] : c.color ? ['basin', 'nik'] : ['cloud']; }, help: [500, 168],
    routes: {
      'дождь в таз': [['go', CL], ['paint', 'blue', 'u', 'cloud'], ['wait', 40], ['until', s => (s.find('basin').lvl || 0) > .32, 400], ['go', 452], ['jump', CL], ['until', () => Anya.y < 143, 300], ['jump', 590], ['go', 700], ['exit']],
      'вата': [['go', CL], ['paint', 'red', 'u', 'cloud'], ['go', CL], ['jump', CL], ['hold', 'r', 50], ['until', () => Anya.on, 200], ['go', 700], ['exit']],
      'солнце': [['go', CL], ['paint', 'yellow', 'u', 'cloud'], ['until', s => !s.my.plug, 400], ['go', 700], ['exit']],
    },
  };
  // Рифф в ля миноре: звонок играет не хуже гитары
  function riff(s) { s.my.riff = 1; Sound.sfx.doorbell(); }

  // ================= 1.3. Звери =================
  const p13 = {
    id: '1.3', w: 560, start: [250, 224], mix: ['green'],
    under: under([[0, 560, 'living']]),
    build(P) {
      house(P, [[0, 560, 'living']]); const m = P.my; m.door = 'door'; P.art('ch1.rug', 370, 225).art('ch1.slippers', 122, 224);
      P.solid(470, 148, 90, 76, 'ch1.x.cab'); P.solid(314, 68, 72, 12, 'ch1.shelf', { one: 1 }); P.note(374, 66);
      P.thing('cat', 'cat', 444, 224, { range: 200 }); P.thing('dog', 'dog', 394, 224, { range: 230 }); P.safe(250);
      why(P.exit(50, 224, s => s.my.open), s => s.my.got ? 'Сначала обуться.' : 'В одном тапке я не выйду.'); P.goal = s => s.my.got && !s.my.put ? { x: 140, y: 211 } : null;
    },
    onPick,
    onPaint(o, color, s) { rich(s, o, color, 200, 70); },
    world(g, s) { Paint.put(g, Art.get(s.my.open ? 'ch1.exit' : 'ch1.x.door'), 50, 224); if (s.my.put) Paint.put(g, Art.get('ch1.x.slipper'), 140, 211); Paint.put(g, Art.get('ch1.x.bag'), 196, 224); },
    update(s) {
      const m = s.my, a = Anya, d = s.find('dog'), k = s.find('cat'); cues(s); flood(s); for (const o of [d, k]) if (o && !o.color) o.look = a.x < o.x ? -1 : 1;
      if (!m.got && a.x > 474 && a.y < 162) { m.got = s.t; Sound.sfx.win(); s.fx(510, 136, { n: 16, c: 'yellow', kind: 'star', v: 2.6, g: .04, life: 44 }); Paint.blob(540, 120, 200, s.lastColor || 'yellow', { kind: 'splash', t: 50 }); s.progress(); }
      if (m.got && !m.met && !s.lock && a.on && a.y > 200 && a.x < 466) { m.met = 1; const near1 = s.find('dog'); near1.look = a.x < near1.x ? -1 : 1; near1.sqv = .2; Sound.sfx.bark(); m.joy = s.t; Paint.blob(near1.x - 90, 120, 190, 'yellow', { kind: 'splash', t: 54 }); sparks(s, near1.x, 180, 12, '#ff9ab8', 2.4); cue(s, [[34, () => { face(s, near1.x); near1.look = a.x < near1.x ? -1 : 1; Talk.say([['dog', 'ТЫ ВЕРНУЛАСЬ!', { mood: 'happy' }], ['anya', 'Я ходила за тапком.', { pause: 30, mood: 'calm' }]]); }], [4, null]]); }
      if (m.met && !m.put && !s.lock && a.on && a.x < 176) { m.put = 1; Sound.sfx.ok(); Paint.blob(120, 120, 190, 'red', { kind: 'splash', t: 54 }); s.fx(140, 204, { n: 10, c: 'yellow', kind: 'star', v: 2, g: .03 }); cue(s, [[1, () => { s.auto = { x: 152 }; s.letterbox(true); s.zoom(1.7, 172, 170, 34); }], [36, () => { face(s, 196); m.eye = 1; }], [12, () => Talk.say([['sloth', 'Аня…', { mood: 'eye' }], ['anya', 'Что?', { mood: 'shock' }]])], [44, () => { m.eye = 0; m.snore = s.t; Sound.sfx.sloth(); }], [50, () => { s.zoom(1, 0, 0, 24); s.letterbox(false); m.open = 1; Sound.sfx.right(); Paint.blob(60, 150, 100, 'yellow', { kind: 'splash' }); }], [6, null]]); }
    },
    draw(g, s) {
      const m = s.my; Paint.put(g, Art.anim(m.eye ? 'sloth.eye' : 'sloth.sleep', frame), 196, 209, {}, !lit(196, 200)); Paint.put(g, Art.get('ch1.x.bag'), 196, 224, {}, !lit(196, 200)); if (!m.eye) { const z = s.t / 55 % 1, b = m.snore && s.t - m.snore < 90; text(g, b ? 'Хрр' : 'z', 214 + z * 8, 178 - z * 14, INK, { size: (b ? 13 : 9) + z * 3, alpha: 1 - z }); }
      if (!m.got) { Paint.put(g, Art.get('ch1.x.slipper'), 510, 148 + Math.min(0, Math.sin(s.t / 16) * 1.5), {}, false); glint(g, 520, 134); }
      if (m.joy && s.t - m.joy < 60 && s.t % 20 === 0) s.find('dog').sqv = .12;
      // чего хочет Аня: второй тапок
      const want = !m.got && s.t < 170 && s.t > 16 || m.got && !m.put && (s.t - m.got) % 260 < 130; if (m.got && !m.put) glint(g, 146, 206); bubble(g, Anya.x + 26, Anya.y - 84, 17, fadeIn(m, 'bb', want && !s.lock), () => { Paint.put(g, Art.get('ch1.x.slipper'), Anya.x + 26, Anya.y - 77, {}, false); });
      upCap(g, s); paints(g, 419, 158, fadeIn(m, 'ad', !s.find('dog').color && !s.find('cat').color && Anya.x > 270 && Anya.x < 470)); picked(g, s);
    },
    need: s => s.my.got ? [] : ['dog', 'cat'], help: [428, 176],
    routes: {
      'куст': [['go', 346], ['paint', 'blue', 'f', 'dog'], ['go', 460], ['hold', 'l', 3], ['paint', 'yellow', 'f', 'cat'], ['wait', 80], ['go', 444], ['hold', 'u', 100], ['jump', 500], ['go', 510], ['wait', 6], ['go', 430], ['go', 140], ['exit']],
      'ступенька': [['go', 346], ['paint', 'yellow', 'f', 'dog'], ['wait', 20], ['go', 362], ['jump', 394], ['go', 404], ['jump', 484], ['go', 510], ['wait', 6], ['go', 430], ['go', 140], ['exit']],
      'дверь на спине': [['go', 346], ['paint', 'red', 'f', 'dog'], ['until', s => s.find('dog').my.p === 4, 400], ['go', 350], ['jump', 394], ['go', 410], ['jump', 486], ['go', 510], ['wait', 6], ['go', 430], ['go', 140], ['exit']],
    },
  };

  // ================= 1.4. Окно с цветами =================
  const p14 = {
    id: '1.4', w: 640, h: 482, start: [50, 436], mix: ['green'],
    mixSize: { green: { h: 84 } }, // верхушка стебля вровень с полкой: шаг в сторону не роняет сквозь доску
    under(g, s, ink) {
      Paint.tile(g, Art.get('ch1.x.facade'), 0, 196, 640, 300, 0); g.save(); g.beginPath(); g.rect(0, 60, 384, 130); g.clip(); Paint.put(g, Art.get('ch1.rail'), 144, 185); Paint.put(g, Art.get('ch1.rail'), 624, 185); g.restore(); },
    // Полки широкие и лежат друг над другом: любой подъём ведёт выше, падение — только на полку ниже
    build(P) {
      P.goal = s => !s.my.said && Anya.y < 190 ? { x: 226, y: 150 } : null; // проводник ведёт к телефону
      P.my = {}; P.back('ch1.sky', 0).back('ch1.city', .15, 66).back('ch1.roofs', .4, 118).ground(0, 436, 640, 'ch1.slab'); P.art('ch1.laundry', 560, 330).art('ch1.easel', 118, 184).art('ch1.exit', 34, 184);
      const ledge = (x, y, w) => { P.solid(x, y, w, 14, 'ch1.shelf', { one: 1 }); for (const [u, flip] of [[14, 0], [w / 2, 0], [w - 14, 1]]) P.art('ch1.bracket', x + u, y + 13, { flip }); };
      ledge(90, 352, 390); ledge(140, 268, 300); P.solid(0, 184, 384, 14, 'ch1.cloth', { one: 1 });
      P.thing('flower', 'f1', 152, 436); P.thing('flower', 'flower', 198, 436, { key: true }); P.thing('flower', 'f3', 318, 352); P.thing('kettle', 'kettle', 364, 352); P.thing('flower', 'f5', 226, 268); P.thing('flower', 'f6', 272, 268);
      P.safe(50, 436).sloth(606, 436); P.zone(232, 184, 172, s => Anya.y > 186 ? false : p14.call(s)); why(P.exit(34, 184, s => s.my.said), 'Телефон! Вдруг там сюжет.');
    },
    tier: () => Anya.y > 360 ? ['f1', 'flower'] : Anya.y > 276 ? ['f3', 'kettle'] : Anya.y > 190 ? ['f5', 'f6'] : [],
    onPaint(o, color, s) { rich(s, o, color, 190, 60); },
    call(s) {
      const m = s.my; if (m.on) return; m.on = 1; const x = Anya.x < 224 ? 196 : 266; // к телефону подходит с той стороны, откуда пришла
      cue(s, [[1, () => { s.auto = { x }; s.letterbox(true); }], [30, () => { face(s, 226); Sound.sfx.ok(); m.pip = s.t; }], [60, () => Talk.say([['alina', 'Ань, ты обещала рассказ! Сегодня!', { mood: 'happy' }], ['anya', 'Писать не о чем. Ничего особенного.', { mood: 'calm' }]])], [8, () => { m.out = frame; }], [84, () => { m.ears = 1; Talk.say([['anya', '…Алин, у тебя стакан уехал.', { mood: 'grump' }], ['alina', 'Он у меня самостоятельный!', { pause: 34, mood: 'proud' }]]); }], [10, () => { m.back = frame; }], [74, () => { m.end = s.t; s.letterbox(false); Sound.sfx.swap(); }], [24, () => { m.said = 1; Paint.blob(200, 110, 170, 'yellow', { kind: 'splash', t: 50 }); }]]);
      m.grey = 0;
    },
    update(s) { const m = s.my; cues(s); flood(s); if (Math.abs(Anya.vy + 6) < .5 && s.things.some(o => o.color === 'red' && o.kind === 'flower' && o.my.p === 3 && o.my.n < 3)) { Anya.vy = -8.4; Anya.vx *= .4; } // хук слева — и сразу на ярус выше
      m.greyK = near(m.greyK || 0, m.q && m.ears === undefined && m.q.length <= 6 && m.pip && s.t - m.pip > 72 ? 1 : m.ears && !m.end ? 1 : 0, .02); },
    draw(g, s) {
      const m = s.my; actor(g, 'ch1.call', 232, 184, { up: 20 }); if (!m.on && s.t % 80 < 30) for (const d of [-1, 1]) { g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(220, 128, 18 + s.t % 10, d > 0 ? -.6 : Math.PI - .6, d > 0 ? .6 : Math.PI + .6); g.stroke(); }
      if (m.greyK > 0) scrap(g, 176, 150 + (1 - m.greyK) * 30, 13, s.t); // серый клочок: будто позвали
      upCap(g, s); // на каждом ярусе: чем красить, потом — откуда прыгать
      const T = p14.tier(), A = T.map(id => s.find(id)), raw = A.length && A.every(o => !o.color), up = A.find(o => (o.color === 'yellow' && !o.mix)), P0 = A[0]; if (P0) { m.px = (A[0].x + A[1].x) / 2; m.py = (P0.home ? P0.home.y : P0.y) - 68; } if (up) { m.jx = up.x; m.jy = up.y - 66; }
      if (m.px) paints(g, m.px, m.py, fadeIn(m, 'ag', raw && !s.lock)); const j = fadeIn(m, 'aj', up && Anya.on && !s.lock); if (j) { g.save(); g.globalAlpha = j; cap(g, m.jx, m.jy + Math.sin(frame / 10) * 3, 'j', frame % 50 < 20); g.restore(); }
    },
    over(g, s) { // видеозвонок. Единственная странность: стакан сам уезжает из кадра. Молча
      const m = s.my; if (!m.pip) return; const q = Math.min(1, (s.t - m.pip) / 16) * (m.end ? Math.max(0, 1 - (s.t - m.end) / 14) : 1); if (q <= 0) return; const t = frame, X = 302, Y = 96 + (1 - q) * 180;
      g.save(); g.translate(X, Y); g.rotate(.015);
      g.fillStyle = '#2c2a40'; g.beginPath(); g.roundRect(-6, -6, 176, 122, 10); g.fill(); g.beginPath(); g.rect(0, 0, 164, 110); g.clip(); g.fillStyle = '#e8d0a4'; g.fillRect(0, 0, 164, 110); g.fillStyle = '#c89a64'; g.fillRect(0, 84, 164, 30); g.fillStyle = '#a8744a'; g.fillRect(0, 84, 164, 3);
      g.fillStyle = '#7ab0a0'; g.fillRect(104, 8, 56, 58); g.fillStyle = '#fff4dc'; g.fillRect(101, 5, 62, 4); g.fillRect(101, 64, 62, 4); g.fillStyle = '#d4606a'; for (const x of [98, 148]) { g.fillRect(x, 5, 16, 64); } g.fillStyle = '#b84854'; for (const x of [102, 108, 152, 158]) g.fillRect(x, 5, 2, 64);
      g.save(); g.translate(52, 176); g.scale(2.6, 2.6); Paint.put(g, Art.anim(Talk.line && Talk.line.who === 'alina' ? 'alina.wave' : 'alina', t), 0, 0, { flip: 1 }, false); g.restore();
      m.f0 = m.f0 || t; const ez = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, k = ez((t - m.out) / 66) || 0, u = ez((t - m.back) / 44) || 0, gx = 128 + Math.min(3, Math.floor((t - m.f0) / 70)) * 2 + 50 * (k - u * .9), gy = 90;
      if (gx < 176) { g.save(); g.translate(gx, gy); g.scale(1.25, 1.25); g.translate(-gx, -gy); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(gx - 7, gy - 24, 14, 24); g.fillStyle = '#d8803c'; g.fillRect(gx - 6, gy - 17, 12, 16); g.fillStyle = '#f0a860'; g.fillRect(gx - 6, gy - 17, 12, 2); g.strokeStyle = '#8a6a5a'; g.lineWidth = 1; g.strokeRect(gx - 7, gy - 24, 14, 24); g.restore(); }
      g.restore();
    },
    need: s => p14.tier(), help: s => Anya.y > 360 ? [250, 394] : Anya.y > 276 ? [250, 310] : [330, 226],
    routes: {
      'зелёная лестница': [['go', 114], ['paint', 'blue', 'f', 'f1'], ['go', 236], ['hold', 'l', 5], ['paint', 'yellow', 'f', 'flower'], ['wait', 80], ['go', 198], ['hold', 'u', 90], ['jump', 236], ['go', 276], ['hold', 'r', 3], ['paint', 'blue', 'f', 'f3'], ['go', 402], ['hold', 'l', 5], ['paint', 'yellow', 'f', 'kettle'], ['wait', 80], ['go', 364], ['hold', 'u', 90], ['jump', 330], ['go', 310], ['hold', 'l', 5], ['paint', 'yellow', 'f', 'f6'], ['wait', 10], ['go', 304], ['jump', 272], ['jump', 310], ['go', 318], ['exit']],
      'жёлтые ступени': [['go', 160], ['paint', 'yellow', 'f', 'flower'], ['wait', 10], ['go', 168], ['jump', 198], ['jump', 236], ['go', 276], ['hold', 'r', 3], ['paint', 'yellow', 'f', 'f3'], ['go', 286], ['jump', 318], ['jump', 340], ['go', 310], ['hold', 'l', 5], ['paint', 'yellow', 'f', 'f6'], ['wait', 10], ['go', 304], ['jump', 272], ['jump', 310], ['go', 318], ['exit']],
      'подсолнух и пар': [['go', 160], ['paint', 'yellow', 'f', 'flower'], ['wait', 10], ['go', 168], ['jump', 198], ['jump', 236], ['go', 402], ['hold', 'l', 5], ['paint', 'red', 'f', 'kettle'], ['wait', 30], ['go', 364], ['wait', 70], ['hold', 'l', 30], ['until', () => Anya.on, 200], ['until', s => Anya.y < 190 || Anya.y > 260, 60], ['go', 318], ['exit']],
    },
  };
  // Клочок серости: пока только любопытный
  function scrap(g, x, y, r, t) { const j = Math.floor(t / 7); g.save(); g.strokeStyle = '#55556a'; g.lineWidth = 1.1; g.beginPath(); for (let i = 0; i < 70; i++) { const q = i * 2.399 + j * .9, m = r * (.3 + .75 * Math.abs(Math.sin(i * 1.31 + j))); g.lineTo(x + Math.cos(q) * m, y + Math.sin(q) * m * .92); } g.stroke(); g.strokeStyle = INK; for (const d of [-4, 4]) { g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(x + d, y - 2, 3.4, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2c2838'; g.beginPath(); g.arc(x + d + 1.2, y - 1.4, 1.4, 0, 7); g.fill(); } g.restore(); }

  // ================= 1.5. «Я помог» =================
  const UPS = { sofa: ['sofa', 330, 104, 44], kettle: ['kettle', 620, 40, 36], book: ['book', 566, 38, 41] };
  const p15 = {
    id: '1.5', w: 1010, start: [36, 224], mix: ['green'],
    under: under([[0, 780, 'empty'], [780, 230, 'kitchen']]),
    build(P) {
      house(P, [[0, 780, 'empty'], [780, 230, 'kitchen']]); const m = P.my; m.nik = { x: 232, pose: 'idle', flip: 1 }; m.box = { x: 172, y: 224 }; m.fly = {};
      P.art('ch1.mopbucket', 516, 224).art('ch1.exit', 965, 224); P.solid(660, 136, 80, 88, 'ch1.x.cab'); P.solid(396, 44, 84, 12, 'ch1.shelf', { one: 1 }); P.note(440, 42);
      for (const id in UPS) { const [, x, w, h] = UPS[id]; P.art('ch1.x.rope', x - w * .32, 0).art('ch1.x.rope', x + w * .32, 0); P.thing('ch1.up', 'u.' + id, x, 118, { w, h }); }
      P.thing('ch1.foam', 'foam', 414, 224, { w: 148, nopaint: 1, still0: 1 }); P.safe(300).safe(500).safe(760); crowd(P, [[300, 'dust', 0], [560, 'sock', 2], [602, 'dust', 4], [850, 'slipper', 5], [900, 'dust', 3]]);
      must(P, 104, 40, s => p15.meet(s)); P.exit(965, 224);
    },
    meet(s) {
      const m = s.my; cue(s, [[1, () => face(s, 200)], [16, () => Talk.say([['nik', 'Мебель я поднял, чтобы пол мыть. Я помог.', { mood: 'proud' }], ['anya', 'А в коробке что?', { mood: 'calm' }], ['nik', 'Это… счётчики.', { pause: 40, mood: 'think' }]])], [10, () => { s.auto = { x: 122 }; }], [30, () => { m.peek = 1; }], [70, () => { m.moth = s.t; Sound.sfx.paper(); }], [80, () => { m.peek = 0; Talk.say([['nik', 'Маленькие счётчики.', { pause: 20, mood: 'smile' }]]); }], [6, () => { m.word = s.t; Sound.sfx.paper(); }], [44, () => { m.nik.pose = 'carry'; m.go = 1; Sound.sfx.swap(); }], [30, null]]);
    },
    onPick,
    onPaint(o, color, s) {
      s.my.cryT = Math.max(s.my.cryT, 200); const id = o.id.slice(2), U = UPS[id]; if (o.kind !== 'ch1.up' || !U) return; const m = s.my; o.gone = 1; rich(s, o, color, 210, -20); m.fly[id] = { t: 0, y: 118, vy: -2.4, color, dir: o.dir }; Sound.sfx.swap(); puffs(s, o.x, 116, 8, '#e8b070', 1.6);
    },
    update(s) {
      const m = s.my; cues(s); flood(s); crewStep(s);
      for (const id in UPS) { const o = s.find(id); if (o) o.dir = 1; } // лодка плывёт через лужу, вода не несёт обратно в неё
      if (m.go) { m.nik.x -= 2.6; m.nik.way = (m.nik.way || 0) + 1; m.box.x = m.nik.x; m.box.y = 224 - 66; m.nik.flip = 1; if (m.nik.x < -80) { m.go = 0; m.nik = null; m.box = null; } }
      for (const id in m.fly) { const f = m.fly[id], [kind, x, , h] = UPS[id]; if (f.done) continue; f.t++; f.vy += .3; f.y += f.vy; if (f.y >= 224 - h && f.t > 12) { f.done = 1; const q = s.spawn(kind, x, 224, { id, dir: f.dir }); Things.paint(q, f.color, { dir: f.dir, x, y: 200 }); q.sq = -.42; Sound.sfx.stamp(); s.shake(6); for (const d of [-1, 1]) puffs(s, x + d * 36, 220, 6, '#fffdf6', 2); s.fx(x, 220, { n: 12, kind: 'dust', v: 3, g: 0, r: 4 }); for (const c of m.crew) if (Math.abs(c.x - x) < 80) { c.run = 1; c.d = Math.sign(c.x - x) || 1; c.v = c.d * 4; } } }
    },
    draw(g, s) {
      const m = s.my; for (const id in UPS) { const f = m.fly[id], [kind, x, , h] = UPS[id], o = s.find('u.' + id); if (f && f.done) continue; const y = f ? f.y : 118 + Math.sin(s.t / 30 + x) * 1.2, k = f ? Math.min(1, f.t / 20) : 0, r = Math.PI * (1 - k), a = Art.get(f ? kind + '.' + f.color : kind), jit = o && (o.aim || o.itch) ? Math.sin(s.t * .9) * 1 : 0; g.save(); g.translate(x + jit, y + h / 2); g.rotate(r); Paint.put(g, a, 0, h / 2, {}, !f); g.restore(); }
      const F = s.find('foam'); if (F) { const x0 = F.x - F.w / 2, on = lit(F.x, 218); for (let i = 0; i < 26; i++) { const u = ((i * 23.7 - s.t * .9) % F.w + F.w) % F.w, r = 3 + i % 4 * 1.5; g.fillStyle = i % 3 ? '#ffffff' : on ? '#cfe8ff' : '#eceef0'; g.strokeStyle = on ? '#6aa8e0' : '#8a8894'; g.lineWidth = .8; g.beginPath(); g.arc(x0 + u, 224 - (i % 3) * 2 - Math.abs(Math.sin(s.t / 14 + i)) * 2, r, 0, 7); g.fill(); g.stroke(); } }
      if (m.box) { if (m.nik.pose !== 'carry') { actor(g, 'ch1.newbox', m.box.x, m.box.y); const u = m.word ? Math.min(1, (s.t - m.word) / 32) : 0; if (u) { const q = m.box, x = q.x - 27 + 54 * u; g.save(); g.beginPath(); g.rect(q.x - 27, q.y - 31, 54 * u, 13); g.clip(); actor(g, 'ch1.bigbox', q.x, q.y); g.restore(); if (u < 1) { const y = q.y - 24 + Math.sin(s.t * 1.1) * 2; g.save(); g.translate(x, y); g.rotate(.5); g.fillStyle = INK; g.fillRect(-1.5, -5, 3, 5); g.fillStyle = '#d4232f'; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.roundRect(-3, -20, 6, 15, 1.5); g.fill(); g.stroke(); g.restore(); } } } } if (m.nik) { const n = m.nik; actor(g, Art.anim(n.pose === 'carry' ? 'nik.carry' : 'nik.idle', s.t), n.x, 224, { flip: n.flip }); if (n.pose === 'carry') actor(g, 'ch1.bigbox', n.x, 224 - 62 + Math.sin(s.t * .5) * 1.5, { up: -38 }); }
      if (m.moth) { const q = s.t - m.moth; if (q < 110) { const x = 172 + Math.sin(q * .13) * 14 + q * .3, y = 156 - q * .8, w = Math.abs(Math.sin(q * .7)) * 4 + 1; g.fillStyle = '#b8a48a'; g.strokeStyle = INK; g.lineWidth = .8; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(x + d * w * .8, y, w, 3.2, 0, 0, 7); g.fill(); g.stroke(); } } }
      crewDraw(g, s); upCap(g, s); paints(g, 262, 100, fadeIn(m, 'au', !m.fly.sofa && !s.lock && !m.nik && Anya.x > 180 && Anya.x < 400), 'u'); picked(g, s);
    },
    need: s => Anya.x < 490 ? ['u.sofa'].concat(s.find('sofa') ? ['sofa'] : []) : ['u.kettle', 'u.book'], help: s => Anya.x < 500 ? [430, 184] : [630, 182],
    routes: {
      'лодка и пар': [['go', 330], ['paint', 'blue', 'u', 'u.sofa'], ['until', s => !!s.find('sofa'), 120], ['go', 286], ['jump', 330], ['until', s => s.find('sofa').x > 470, 400], ['jump', 540], ['go', 616], ['paint', 'red', 'u', 'u.kettle'], ['until', s => !!s.find('kettle'), 120], ['go', 586], ['hold', 'r', 3], ['paint', 'red', 'f', 'kettle'], ['go', 620], ['wait', 80], ['hold', 'r', 50], ['until', () => Anya.on, 200], ['exit']],
      'мост и стебель': [['go', 330], ['paint', 'yellow', 'u', 'u.sofa'], ['until', s => !!s.find('sofa'), 120], ['wait', 40], ['go', 236], ['jump', 290], ['go', 410], ['jump', 500], ['go', 560], ['paint', 'blue', 'u', 'u.book'], ['until', s => !!s.find('book'), 120], ['go', 616], ['paint', 'yellow', 'u', 'u.kettle'], ['until', s => s.find('kettle') && s.find('kettle').mix, 160], ['wait', 70], ['go', 620], ['hold', 'u', 110], ['jump', 680], ['exit']],
      'перекраска': [['go', 330], ['paint', 'red', 'u', 'u.sofa'], ['until', s => !!s.find('sofa'), 120], ['go', 250], ['hold', 'r', 3], ['paint', 'yellow', 'f', 'sofa'], ['wait', 50], ['go', 236], ['jump', 290], ['go', 410], ['jump', 500], ['go', 560], ['paint', 'yellow', 'u', 'u.book'], ['until', s => !!s.find('book'), 120], ['go', 616], ['paint', 'red', 'u', 'u.kettle'], ['until', s => !!s.find('kettle'), 120], ['go', 586], ['hold', 'r', 3], ['paint', 'red', 'f', 'kettle'], ['go', 620], ['wait', 80], ['hold', 'r', 50], ['until', () => Anya.on, 200], ['exit']],
      'батут': [['go', 330], ['paint', 'red', 'u', 'u.sofa'], ['until', s => !!s.find('sofa'), 120], ['go', 268], ['jump', 320], ['hold', 'r', 75], ['until', () => Anya.on, 200], ['go', 560], ['paint', 'red', 'u', 'u.book'], ['go', 616], ['paint', 'red', 'u', 'u.kettle'], ['until', s => !!s.find('kettle'), 120], ['go', 586], ['hold', 'r', 3], ['paint', 'red', 'f', 'kettle'], ['go', 620], ['wait', 80], ['hold', 'r', 50], ['until', () => Anya.on, 200], ['exit']],
    },
  };

  // ================= 1.6. Кот сидит на тетради =================
  // Сам Кот рисуется здесь: 'ch1.cat' — невидимая мишень, которая ходит за ним.
  Things.def('ch1.cat', { art: 'ch1.none', w: 34, h: 38, nomix: 1, turn: 0, ...{ blue: {}, yellow: {} },
    red: { update(o, s) { const m = s.my, q = s.t - m.hitT; if (m.k.seat && q > 30 && q < 62) flow(s, 'wind', o.dir > 0 ? o.x : o.x - 150, o.y - 84, 150, 90, { vx: 3.4 * o.dir, o }); } } });
  const SOFA = 1240, BOX = 1136, CAT_SAY = { blue: 'Я запомнил. Дату тоже.', red: 'Не вижу разницы.', yellow: 'Это не любовь. Это вибрация.' };
  const GOAL = { 2: { blue: [640, 224], red: [836, 112], yellow: [790, 174] }, 3: { blue: [SOFA, 198], red: [SOFA, 198], yellow: [SOFA, 198] } };
  const catSay = (s, str, gap = 360) => { const m = s.my; if (s.t - (m.sayT ?? -999) < gap) return false; m.sayT = s.t; m.cryT = 220; Talk.bark('cat', str, { get x() { return m.k.x; }, get y() { return m.k.y - 38; } }); return true; };
  function go2(s, n) { const m = s.my, k = m.k, c = k.color || 'blue', [x, y] = GOAL[n][c]; Object.assign(k, { seat: 0, room: n, gx: x, gy: y, x0: k.x, y0: k.y, wait: k.wait || 0, halt: 0 }); m.go2 = s.t; }
  Boss.def('ch1.cat', {
    phases: 3,
    start(s, n) {
      const m = s.my, k = m.k; if (n === 1) return; if (n === 2) { if (!k.color) { k.color = 'blue'; } k.wait = 64; go2(s, 2); } else { if (k.room !== 2) { k.x = 790; k.y = 174; if (!k.color) k.color = 'yellow'; } k.wait = 40; m.around = {}; m.n3 = 0; go2(s, 3); }
    },
    onPaint(o, color, s) {
      const m = s.my, k = m.k, b = s.boss; m.cryT = Math.max(m.cryT, 200); if (o.id === 'cat') {
        m.hitT = s.t; k.from = k.color; k.color = color; k.t = 0; k.q = null; k.sq = -.3; o.dir = Anya.x < k.x ? -1 : 1; Sound.sfx[color === 'yellow' ? 'purr' : 'meow'](color === 'red' ? 'lion' : 'angry'); m.n = (m.n || 0) + 1; (m.used = m.used || {})[color] = 1;
        const seen = Save.data.seen, key = 'ch1.cat.' + color; if (b.phase === 1 && m.n === 2) m.later = s.t + 70; else if (!seen[key] && catSay(s, CAT_SAY[color], 150)) seen[key] = 1;
        if (!k.seat && k.room) go2(s, k.room); if (b.phase === 2 && k.seat) m.caught = 1; }
      if (b.phase === 3 && k.seat) { m.around[o.id] = 1; m.n3++; m.last3 = s.t; if (o.id === 'sofa') k.hop = s.t; }
    },
    next: s => { const m = s.my, p = s.boss.phase; return p === 1 ? (m.n >= 3 && Object.keys(m.used).length > 1 || m.n >= 5) && s.t - m.hitT > 100 : p === 2 ? !!m.caught && s.t - m.hitT > 50 : !!m.fin; },
    update(s) {
      const m = s.my, k = m.k, o = s.find('cat'); k.t++; k.sqv = (k.sqv - k.sq * .16) * .84; k.sq += k.sqv;
      if (m.later && s.t >= m.later) { m.later = 0; m.sayT = -999; catSay(s, 'Я не двигаюсь. Это ты мешаешь.'); }
      if (!k.seat && k.room) { if (k.wait > 0) k.wait--; else {
        const v = { blue: 3.3, red: 2.8, yellow: 2 }[k.color], d = Math.sign(k.gx - k.x) || 1; k.halt = d > 0 && k.x + v > s.cam + VW - 46 && k.x > s.cam; // край кадра: сел, обернулся, ждёт
        if (k.halt) { k.face = -1; k.base = near(k.base ?? k.y, k.y > 200 ? 224 : k.gy, 5); k.y = k.base; if (k.room === 2 && k.x > 520 && m.hitT > m.go2) m.caught = 1; } else {
        k.face = d; k.way += v; k.x = near(k.x, k.gx, v); const left = Math.abs(k.gx - k.x), hops = k.color === 'red' ? Math.abs(Math.sin(k.way / 74 * Math.PI)) * 64 : 0; const gy = left < 60 ? lerp(k.gy, 224, left / 60) : 224; k.base = near(k.base ?? k.y, gy, 5); k.y = k.base - (left < 4 ? 0 : hops * Math.min(1, left / 60)); if (k.color === 'blue' && s.t % 3 === 0) drops(s, k.x - d * 12, k.y - 4, 1, 1); if (k.color === 'yellow' && s.t % 18 === 0) sparks(s, k.x, k.y - 20, 1); if (s.t % 16 === 0) Paint.blob(k.x, k.y - 22, 54, k.color, { kind: 'dab' }); // Кот сам красит комнаты, по которым уходит: пустых серых мест за ним нет
       
        if (left > 60 && !m.walked && k.x > 440) { m.walked = 1; m.sayT = -999; catSay(s, 'Я не убегаю. Я обхожу владения.'); }
        if (left < .5 && Math.abs(k.base - k.gy) < .5) { k.seat = 1; k.y = k.gy; k.face = -1; k.sq = -.3; Sound.sfx.land(); puffs(s, k.x, k.y, 5); s.progress(); if (k.room === 3) m.sofaT = s.t + 40; } } } }
      if (m.sofaT && s.t >= m.sofaT) { m.sofaT = 0; m.sayT = -999; catSay(s, 'Диван тоже мой. Он был подо мной утром.'); }
      if (k.seat && k.room === 3 && !m.boxed) { const f = s.find('sofa'), h = f.color === 'red' ? 30 : f.color === 'yellow' ? 23 : 26, j = s.t - (k.hop || -999); k.y = f.y - h - (f.color === 'red' && j > 4 && j < 124 ? Math.abs(Math.sin((j - 4) / 40 * Math.PI)) * 40 * (1 - (j - 4) / 160) : 0) + (f.color === 'blue' ? Math.sin(s.t / 14) * 1.5 : 0); k.x = f.x; }
      if (o) { o.x = o.home.x = o.base.x = k.x; o.y = o.home.y = o.base.y = k.y; o.busy = 1; }
      if (s.boss.phase === 3 && k.seat && !m.boxed && !s.lock && (Object.keys(m.around).length >= 2 || m.n3 >= 3) && s.t - m.last3 > 100) boxScene(s);
      if (m.free && !m.taken && !s.lock && Anya.on && Math.abs(Anya.x - m.book.x) < 26) write(s);
      if (m.nik && m.nik.v) { m.nik.x += m.nik.v; if (m.nik.x < 880) m.nik = null; }
    },
    done(s) { Paint.blob(1200, 130, 320, s.my.k.color, { kind: 'splash', t: 54 }); s.layers = null; Sound.sfx.win(); s.shake(3); },
  });
  // Коробка. Общий план: Кот мелкий. Монтажная склейка на крупный — и дальше он крупный (m.big — поза из листа catbig).
  // Тишина держится дольше, чем удобно; реплика — только после довольного прищура
  const pose = (n, f) => s => { s.my.big = n; s.my.bigT = s.t; if (f) f(s); };
  function boxScene(s) {
    const m = s.my, k = m.k; m.boxed = 1; m.book = { x: SOFA, y: k.y }; for (const id of ['cat', 'dog', 'sofa', 'flower']) { const q = s.find(id); if (q) q.nopaint = 1; }
    cue(s, [[1, () => { s.auto = { x: 1304 }; s.letterbox(true); s.layers = { pencil: .5, blue: 0, red: 0, yellow: 0 }; m.nik = { x: 930, v: 2.6, box: 1 }; }], [72, () => { m.nik.v = 0; face(s, 1100); }],
      [14, () => { m.nik.box = 0; m.bx = 1; Sound.sfx.stamp(); s.shake(4); s.layers = { pencil: .18, blue: 0, red: 0, yellow: 0 }; for (const d of [-1, 1]) puffs(s, BOX + d * 44, 220, 5); }], [34, () => { m.nik.v = -2.2; }], [62, null],
      [14, pose('right', () => { s.zoom(2, 1200, 162, 1); s.auto = null; m.pin = 1; })], [50, pose('left')], [46, pose('right')], [38, pose('blink')], [60, pose('away')], [84, pose('left')], [30, pose('notice', () => { k.sq = .16; Sound.sfx.light(); })],
      [56, pose('jump0', () => { k.sq = -.1; })], [20, pose('jump1', () => { m.free = 1; k.hopIn = s.t; k.x0 = k.x; k.y0 = k.y; Sound.sfx.jump(); })], [16, pose('jump2')],
      [16, pose('jump3', () => { k.boxed = 1; k.x = BOX; k.y = 224; k.sq = 0; Sound.sfx.paper(); s.shake(3); puffs(s, BOX, 150, 8, '#e8b070'); })], [84, pose('box.front', () => { k.sq = .14; Sound.sfx.paper(); s.zoom(2, 1200, 152, 40); })], [50, pose('box.right')], [54, pose('box.happy', () => Sound.sfx.purr())],
      [76, () => { Talk.say([['cat', 'Я не уступил. Я передумал.', { mood: 'calm' }]]); }], [14, () => { m.pin = 0; s.zoom(1, 0, 0, 50); s.letterbox(false); s.layers = null; Paint.blob(BOX, 150, 190, k.color, { kind: 'splash', t: 56 }); }], [40, null]]);
  }
  const LINE = { x: 236, w: 352, h: 11, speed: 8 }; // первая строка рассказа: общая полоска тетради, потом приписка Кота
  function write(s) {
    const m = s.my; m.taken = 1; Sound.sfx.page(); s.fx(m.book.x, m.book.y - 8, { n: 16, c: 'yellow', kind: 'star', v: 2.6, g: .03, life: 40 });
    cue(s, [[1, () => { face(s, BOX); Anya.pose = 'read'; m.pg = s.t; }], [Book.chapterLine.ticks(Book.DAY[0].line, LINE) + 26, () => { m.big = 'box.right'; m.pk = s.t; Sound.sfx.paper(); }], [50, () => Talk.say([['cat', 'Вычеркни. Сам ушёл.', { mood: 'calm' }]])], [30, () => { m.strike = s.t; Sound.sfx.swap(); }], [70, () => { m.pgEnd = s.t; m.big = 'box.happy'; }], [16, () => { Anya.pose = null; m.fin = 1; }], [2, null]]);
  }
  // Крупный Кот: лист catbig. Карандашный, пока не покрашен
  const INTRO = { 'Кот, встань. Мне нужна тетрадь.': 'left', 'Тетрадь подо мной. Значит, моя.': 'blink', 'А я?': 'left', 'Ты под вопросом.': 'away' };
  function bigCat(g, s, n, x, y) {
    const c = s.my.k.color, id = 'catbig.' + (c || 'pencil') + '.', q = s.t - s.my.bigT, j = /^jump(\d)/.exec(n), a = j ? Art.frame(id + 'jump', +j[1]) : n === 'blink' ? c ? Art.anim(id + n, Math.min(q, 58)) : Art.anim(id + n, frame % 150 < 58 ? frame % 150 : 0) : Art.get(id + n);
    Paint.put(g, a, x + (n === 'jump3' ? Math.sin(s.t * .8) * 1.5 : 0), y, { flip: !!j && +j[1] < 3 }, !c);
  }
  const p16 = {
    id: '1.6', w: 1440, start: [50, 224], mix: ['green'],
    under: under([[0, 480, 'living'], [480, 480, 'kitchen'], [960, 480, 'bed']], .5),
    build(P) {
      house(P, [[0, 480, 'living'], [480, 480, 'kitchen'], [960, 480, 'bed']]); const m = P.my; m.hitT = -999; m.k = { x: 330, y: 188, color: null, from: null, t: 99, seat: 1, room: 1, face: -1, way: 0, sq: 0, sqv: 0 };
      P.art('ch1.rug', 240, 225).art('ch1.exit', 1404, 224); P.solid(288, 188, 84, 12, 'ch1.cloth', { one: 1 }); P.art('ch1.bracket', 300, 199).art('ch1.bracket', 360, 199, { flip: 1 });
      P.solid(750, 174, 80, 50, 'ch1.x.cab'); P.solid(806, 112, 64, 12, 'ch1.shelf', { one: 1 });
      P.thing('ch1.cat', 'cat', 330, 188, { key: true, prio: 2 }); P.thing('dog', 'dog', 1042, 224, { range: 60 }); P.thing('sofa', 'sofa', SOFA, 224, { range: 40 }); P.thing('flower', 'flower', 1352, 224);
      crowd(P, [[560, 'dust', 6], [852, 'slipper', 1], [720, 'dust', 7]]); P.safe(500).safe(980); P.boss('ch1.cat', 330, 188);
      must(P, 236, 60, s => { if (s.my.n) return; s.zoom(1.5, 280, 150, 1); s.letterbox(true); s.looks = { anya: 1 }; Talk.once('1.6', [['anya', 'Кот, встань. Мне нужна тетрадь.', { mood: 'calm' }], ['cat', 'Тетрадь подо мной. Значит, моя.', { pause: 30 }], ['anya', 'А я?', { mood: 'grump' }], ['cat', 'Ты под вопросом.', { pause: 36 }]], () => { s.zoom(1, 0, 0, 1); s.letterbox(false); s.looks = null; }); });
      why(P.exit(1404, 224), 'Без тетради? Писать на двери?'); P.goal = s => s.my.free && !s.my.taken ? s.my.book : null;
    },
    update(s) { cues(s); flood(s); crewStep(s); const m = s.my, k = m.k; if (m.pin) { Anya.x = 1306; Anya.y = 224; Anya.vx = Anya.vy = 0; Anya.face = -1; } // на склейке Аня всегда справа от Кота: взгляды не врут
      if (m.free && !k.boxed) { const q = Math.min(1, (s.t - k.hopIn) / 32); k.x = lerp(k.x0, BOX, q); k.y = lerp(k.y0, 158, q) - Math.sin(q * Math.PI) * 12; } },
    draw(g, s) {
      const m = s.my, k = m.k, base = k.boxed ? 'cat.box' : 'cat', walking = !k.seat && !k.halt && !(k.wait > 0) && k.room > 1 , id = c => c ? k.boxed ? 'cat.box.' + c : 'cat.' + c : base;
      crewDraw(g, s); if (m.nik) { const n = m.nik; Paint.put(g, n.box ? Art.anim('nik.carry', s.t) : n.v ? Art.run('nik.run', Math.abs(n.x)) : Art.get('nik.idle'), n.x, 224, { flip: n.v < 0 }, false); if (n.box) Paint.put(g, Art.get('ch1.bigbox'), n.x, 162, {}, false); }
      // тетрадь: под Котом, в зубах или уже свободна
      const nb = Art.get('ch1.notebook'), S1 = { inkA: 0 }; if (!m.taken) { if (m.free) { Paint.put(g, nb, m.book.x, sofaTop(s), {}, false); glint(g, m.book.x + 8, sofaTop(s) - 10); if (!s.lock) { const y = sofaTop(s) - 34 + Math.sin(s.t / 12) * 3; g.fillStyle = INK; g.beginPath(); g.moveTo(m.book.x - 6, y); g.lineTo(m.book.x + 6, y); g.lineTo(m.book.x, y + 8); g.fill(); } } else if (!walking) Paint.put(g, nb, k.x, k.y, {}, false); }
      const dy = k.boxed || walking || m.free ? 0 : 9, roar = k.color === 'red' && s.t - m.hitT > 30 && s.t - m.hitT < 62 && !k.boxed, yawn = k.wait > 0, c = k.color;
      let to = walking ? Art.run(c ? 'cat.' + c + '.walk' : 'cat.walk', k.way) : roar ? Art.anim('cat.red.roar', s.t) : Art.anim(id(c), s.t + 40); const y = k.y - dy, kk = Math.min(1, k.t / 36), opt = { flip: k.face < 0 };
      if (m.bx) Paint.put(g, Art.get('ch1.bigbox'), BOX, 224, {}, false);
      g.save(); if (Math.abs(k.sq) > .01) { g.translate(k.x, y); g.scale(1 - k.sq * .6, 1 + k.sq); g.translate(-k.x, -y); }
      const line = Talk.line && Talk.line.s, B = m.big || (!m.n && line && s.boss.phase === 1 && INTRO[line]);
      if (B && m.pk && s.t - (m.pgEnd || s.t) < 14) { /* Кот сейчас выглядывает из-за тетради */ } else if (B) bigCat(g, s, B, k.boxed ? BOX : k.x, k.boxed ? 168 : /jump/.test(B) ? k.y : y); else if (c && kk < 1) k.q = Paint.morph(g, Art.anim(k.from ? 'cat.' + k.from : 'cat', s.t), to, kk, k.x, y, { ...opt, inkA: k.from ? 0 : 1, c, seed: 9, q: k.q }); else Paint.put(g, to, k.x, y, opt, !c); g.restore();
      if (m.big === 'notice') text(g, '!', k.x + 30, y - 62, '#d4232f', { size: 20, face: 'russo', align: 'center' });
      if (k.seat && s.boss.phase === 3 && !m.boxed && (s.t - (m.last3 || -999)) > 30 && (s.t - (m.last3 || -999)) < 90) text(g, '…', k.x, y - 52, INK, { size: 20, face: 'russo', align: 'center' }); // равнодушен
      paints(g, k.x, k.y - 66, fadeIn(m, 'ak', !m.n && Save.data.seen['1.6'] && Anya.x > 220 && Anya.x < 460));
    },
    over(g, s) { // Аня пишет первую строку. Кот лезет из-за полоски, потом кладёт на неё лапы и дописывает своё
      const m = s.my; if (!m.pg) return; const a = m.pgEnd ? Math.max(0, 1 - (s.t - m.pgEnd) / 14) : 1; if (a <= 0) return; const u = m.pk ? clamp((s.t - m.pk) / 16, 0, 1) : 0, up = clamp((s.t - m.pk - 14) / 16, 0, 1) || 0, y = 132 + u * (2 - u) * 48, end = Book.chapterLine.ticks(Book.DAY[0].line, LINE), t = s.t - m.pg;
      const peek = () => bigCat(g, s, m.big, 332, y - 35 + (1 - up * (2 - up)) * 64); g.save(); g.globalAlpha = a; if (up > 0 && up < 1) peek();
      Book.chapterLine(g, Book.DAY[0].line, m.strike ? end + 20 + s.t - m.strike : Math.min(t, end), { ...LINE, y, cat: m.strike ? 'Сам ушёл' : '' }); if (t > 20 && t < end && t % 5 === 0) Sound.sfx.type('anya');
      if (up >= 1) peek(); g.restore();
    },
    need: s => s.boss.phase < 3 ? ['cat'] : ['sofa', 'dog', 'flower'],
    routes: {
      'мокрый': [['go', 290], ['paint', 'red', 'f', 'cat'], ['wait', 60], ['go', 290], ['paint', 'yellow', 'f', 'cat'], ['go', 290], ['paint', 'blue', 'f', 'cat'], ['until', s => s.boss.phase > 1, 400], ['wait', 90], ['go', 600], ['until', s => s.boss.phase > 2 || s.boss.phase === 2 && s.my.k.seat, 900], ['go', 604], ['paint', 'blue', 'f', 'cat'], ['until', s => s.my.free || s.boss.phase === 3, 400], ['wait', 60], ['go', 1036], ['until', s => s.my.free || s.boss.phase === 3 && s.my.k.seat, 900], ['go', 996], ['hold', 'r', 4], ['paint', 'yellow', 'f', 'dog'], ['go', 1176], ['paint', 'red', 'f', 'sofa'], ['go', 1318], ['paint', 'yellow', 'f', 'flower'], ['until', s => (s.my.free || s.boss.over) && !s.lock, 2400], ['go', SOFA + 20], ['until', s => s.boss.over, 1200], ['exit']],
      'лев': [['go', 290], ['paint', 'blue', 'f', 'cat'], ['go', 290], ['paint', 'yellow', 'f', 'cat'], ['go', 290], ['paint', 'red', 'f', 'cat'], ['until', s => s.boss.phase > 1, 400], ['wait', 90], ['go', 600], ['until', s => s.boss.phase > 2 || s.boss.phase === 2 && s.my.k.seat, 900], ['go', 720], ['jump', 780], ['go', 818], ['paint', 'red', 'u', 'cat'], ['until', s => s.my.free || s.boss.phase === 3, 400], ['wait', 60], ['go', 1036], ['until', s => s.my.free || s.boss.phase === 3 && s.my.k.seat, 900], ['go', 996], ['hold', 'r', 4], ['paint', 'red', 'f', 'dog'], ['go', 1176], ['paint', 'blue', 'f', 'sofa'], ['go', 1318], ['paint', 'blue', 'f', 'flower'], ['until', s => (s.my.free || s.boss.over) && !s.lock, 2400], ['go', SOFA + 20], ['until', s => s.boss.over, 1200], ['exit']],
      'мурчит': [['go', 290], ['paint', 'blue', 'f', 'cat'], ['go', 290], ['paint', 'red', 'f', 'cat'], ['wait', 70], ['go', 290], ['paint', 'yellow', 'f', 'cat'], ['until', s => s.boss.phase > 1, 400], ['wait', 90], ['go', 600], ['until', s => s.boss.phase > 2 || s.boss.phase === 2 && s.my.k.seat, 900], ['go', 720], ['jump', 760], ['hold', 'r', 2], ['wait', 8], ['paint', 'yellow', 'f', 'cat'], ['until', s => s.my.free || s.boss.phase === 3, 400], ['wait', 60], ['go', 1036], ['until', s => s.my.free || s.boss.phase === 3 && s.my.k.seat, 900], ['go', 996], ['hold', 'r', 4], ['paint', 'blue', 'f', 'dog'], ['go', 1176], ['paint', 'yellow', 'f', 'sofa'], ['go', 1318], ['paint', 'red', 'f', 'flower'], ['until', s => (s.my.free || s.boss.over) && !s.lock, 2400], ['go', SOFA + 20], ['until', s => s.boss.over, 1200], ['exit']],
    },
  };
  const sofaTop = s => { const f = s.find('sofa'); return f.y - (f.color === 'red' ? 40 : f.color === 'yellow' ? 23 : 26); };

  Chapters.add(1, { title: 'Дом', song: 'home', art: ['ch1.*', 'dog', 'cat', 'cloud', 'basin', 'nik', 'flower', 'kettle', 'book', 'sofa', 'sloth', 'catbig'], pages: [p11, p12, p13, p14, p15, p16] });
})();
