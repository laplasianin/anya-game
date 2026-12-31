// Глава 5 «Дорога домой»: улица, подъезд, кухня, темнота, последняя страница, дверь.
// Приём главы: мазок по пустоте возвращает вещь прожитого дня в том цвете, который игрок выбрал тогда. Не красил — в цвете нажатой кнопки.
(() => {
  const K = Things.kit, COLS = ['blue', 'red', 'yellow'], FLOOR = 224, lerpK = (v, to, k) => v + (to - v) * k, ease = k => k * k * (3 - 2 * k), sfx = (n, ...a) => Sound.sfx[n](...a);
  const mem = (id, def) => Save.color(id) || def, suit = () => mem('nik') || Save.data.last || 'yellow';
  const act = () => hit.u || hit.ok || hit.j || hit.blue || hit.red || hit.yellow;

  // ===================== Режиссёр: очередь шагов и актёры =====================
  // Шаг: число — тишина в тиках; массив реплик — диалог; функция — сделать, а если вернула функцию — ждать, пока та не скажет «да»
  const cue = (s, list, then) => { s.cue = { list, i: 0, w: 0, f: null, then }; };
  function runCue(s) {
    const q = s.cue; if (!q) return;
    for (let n = 0; n < 30; n++) {
      if (q.w > 0) { q.w--; return; } if (q.f) { if (!q.f()) return; q.f = null; }
      if (q.i >= q.list.length) { s.cue = null; if (q.then) q.then(); return; }
      const st = q.list[q.i++]; if (typeof st === 'number') q.w = st; else if (Array.isArray(st)) { Talk.say(st); return; } else { const r = st(); if (typeof r === 'function') q.f = r; } if (s.cue !== q) return;
    }
  }
  const stroll = (s, x, face) => () => { let ok = 0, t = 0; s.walk(x, () => { ok = 1; s.lock = true; if (face) Anya.face = face; }); return () => ok || ++t > 400; };
  const leaveNow = s => () => { s.leaving = {}; };
  const actor = (s, id, x, y, anim, o = {}) => (s.cast[id] = { id, x, y, anim, face: 1, way: 0, hop: 0, hopT: 0, on: 1, ...o });
  const walkTo = (a, x, v = 1.6, anim, idle) => () => { a.to = x; a.v = v; a.run = anim || a.anim; a.rest = idle || a.anim; return () => a.to === undefined; };
  const jumpUp = (a, h = 14, n = 1) => { a.hopT = 1; a.hopH = h; a.hopN = n; };
  function stepCast(s) {
    for (const k in s.cast) { const a = s.cast[k]; a.sx = 0;
      if (a.to !== undefined) { const d = a.to - a.x; a.face = Math.sign(d) || a.face; const m = Math.min(Math.abs(d), a.v); a.x += Math.sign(d) * m; a.way += m; a.anim = a.run; if (Math.abs(a.to - a.x) < .01) { a.to = undefined; a.anim = a.rest; if (a.end) a.face = a.end; } }
      if (a.hopT) { const T = 26, u = a.hopT % T / T; a.hop = Math.sin(u * Math.PI) * a.hopH; if (++a.hopT >= T * a.hopN) { a.hopT = 0; a.hop = 0; } }
      if (a.arc) { const q = a.arc; q.t++; const u = q.t / q.n; a.x = lerp(q.x0, q.x1, u); a.y = lerp(q.y0, q.y1, u) - Math.sin(u * Math.PI) * q.h; if (q.t >= q.n) { a.arc = null; a.y = q.y1; if (q.f) q.f(); } } }
  }
  const leap = (a, x, y, h = 40, n = 34, f) => { a.arc = { x0: a.x, y0: a.y, x1: x, y1: y, h, n, t: 0, f }; };
  function drawCast(g, s, only) {
    for (const k in s.cast) { const a = s.cast[k]; if (!a.on || only && !only.includes(k)) continue; const im = /run|walk/.test(a.anim) ? Art.run(a.anim, a.way) : Art.anim(a.anim, frame + a.x); // тень
      if (!a.still) { g.fillStyle = 'rgba(40,30,56,.22)'; g.beginPath(); g.ellipse(a.x, a.y + .5, a.sh || 15, 2.6, 0, 0, 7); g.fill(); } if (a.draw) a.draw(g, a, im); else Paint.put(g, im, a.x, a.y - a.hop, { flip: a.face < 0 }, false); }
  }
  const setup = s => { s.cast = {}; s.my = {}; };
  const begin = s => { stepCast(s); runCue(s); };
  // Стрелка «сюда» и кнопка действия
  function pointer(g, x, y) { y += Math.sin(frame / 9) * 3; g.lineCap = g.lineJoin = 'round'; for (const [w, k] of [[8, '#fffdf6'], [3.4, '#3a3648']]) { g.lineWidth = w; g.strokeStyle = k; g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x, y); g.moveTo(x - 7, y - 7); g.lineTo(x, y); g.lineTo(x + 7, y - 7); g.stroke(); } }
  function aimAt(g, s, x, y) { const sx = x - s.cam; if (sx > 24 && sx < 456) return pointer(g, x, y); const d = sx < 24 ? -1 : 1, X = s.cam + (d > 0 ? 446 : 34) + Math.sin(frame / 9) * 3; g.save(); g.translate(X, 150); g.rotate(-d * Math.PI / 2); g.lineCap = g.lineJoin = 'round'; for (const [w, k] of [[8, '#fffdf6'], [3.4, '#3a3648']]) { g.lineWidth = w; g.strokeStyle = k; g.beginPath(); g.moveTo(0, -18); g.lineTo(0, 0); g.moveTo(-7, -7); g.lineTo(0, 0); g.lineTo(7, -7); g.stroke(); } g.restore(); }
  function button(g, label, x, y) { const key = keyName('ok'), a = Type.width(label, 14), b = Type.width(key, 11) + 12, w = a + b + 26; panel(g, x - w / 2, y, w, 26); text(g, label, x - w / 2 + 10, y + 5, '#2c2838', { size: 14 }); g.fillStyle = '#3a3648'; g.beginPath(); g.roundRect(x + w / 2 - b - 8, y + 5, b, 16, 4); g.fill(); text(g, key, x + w / 2 - b / 2 - 8, y + 7, '#fffdf4', { size: 11, align: 'center' }); }
  // Три краски с клавишами: «просто мажь»
  function keys(g, x, y) { x = clamp(x, camX(g) + 62, camX(g) + 418); COLS.forEach((c, i) => { const k = keyName(c), X = x - 34 + i * 34, Y = y + Math.sin(frame / 11 + i) * 2.4; for (const [R, f] of [[14, '#fffdf6'], [11.6, Paint.COL[c][1]]]) { g.fillStyle = f; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill(); } g.strokeStyle = '#3a3648'; g.lineWidth = 1.5; g.stroke(); if (k) text(g, k, X, Y - 8, '#fffdf6', { size: 14, face: 'russo', align: 'center', line: '#3a3648', lw: 3 }); }); }
  // Звонок Алины или Начальницы: один раз за игру, а при повторном заходе ни слова и ни звука
  const phone = (key, vol, list) => { if (Save.data.seen[key]) return false; sfx('phoneBad', vol); return Talk.once(key, list); };
  const flood = (s, list, t = 60) => list.forEach(([x, y, r, c], i) => Paint.blob(x, y, r, c, { kind: 'splash', t: t + i * 10 }));
  const camX = g => -g.getTransform().e / 2, camYof = g => -g.getTransform().f / 2;

  // ===================== Мелкое искусство главы =====================
  const same = (id, from, v = COLS) => { Art.add(id, () => Art.get(from)); for (const k of v) Art.add(id + '.' + k, () => ({ ...Art.get(from), ink: [] })); };
  const wash = { blue: '#5aa8f4', red: '#f4606a', yellow: '#ffd050' };
  function planeArt(k) { const a = Art.get('ch5.plane'), z = 1.55, t = Sketch.mk(a.col.width * z, a.col.height * z), g = t.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(a.col, 0, 0, t.width, t.height); g.globalCompositeOperation = 'multiply'; g.fillStyle = wash[k]; g.fillRect(0, 0, t.width, t.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(a.col, 0, 0, t.width, t.height); return { w: t.width / 2, h: t.height / 2, ax: a.ax * z, ay: 20, col: t, ink: [] }; }
  Art.add('ch5.x.todo', () => Art.get('ch5.todo')); for (const k of COLS) Art.add('ch5.x.todo.' + k, () => planeArt(k));
  Art.add('ch5.x.lift', () => Art.get('ch5.lift')); Art.add('ch5.x.lift.yellow', () => Art.get('ch5.lift.open')); Art.add('ch5.x.lift.red', () => Art.get('ch5.lift.open')); Art.add('ch5.x.lift.blue', () => ({ ...Art.get('ch5.lift.shy'), ink: [] }));
  same('ch5.x.tube', 'ch4.tube'); same('ch5.x.diary', 'ch5.diary.open');
  Art.add('ch5.x.fill', () => { const t = Sketch.mk(960, 540), g = t.getContext('2d'); g.fillStyle = '#6a3f86'; g.fillRect(0, 0, 960, 540); return Sketch.art(t, { px: 2, solid: 1, wrap: 1, light: .4, hatch: .3 }); }); // выше потолка

  // Никита с закрытым ртом для «Ты помог.»: щека поверх улыбки и прямая черта
  for (const k of COLS) Art.add('ch5.x.shy.' + k, () => { const a = Art.frame('nik.' + k + '.idle', 0), t = Sketch.mk(a.col.width, a.col.height), g = t.getContext('2d'), z = a.col.width / a.w, X = d => (a.ax + d) * z, Y = d => (a.ay + d) * z; g.imageSmoothingEnabled = false; g.drawImage(a.col, 0, 0); for (const x of [3, 5]) g.drawImage(a.col, X(-3), Y(-43), 6 * z, 7 * z, X(x), Y(-43), 6 * z, 7 * z); g.fillStyle = '#26141c'; g.fillRect(X(5), Y(-39), 5 * z, z); g.fillStyle = '#c4683e'; g.fillRect(X(4), Y(-39), z, z); g.fillRect(X(6), Y(-38), 3 * z, z); return { ...a, col: t, ink: [] }; });

  // ===================== Предметы главы =====================
  // Дело на завтра: ворчит; от мазка становится самолётиком. Синий везёт, красный подбрасывает, жёлтый висит ступенькой
  const TODO = ['Хлеб! Ты забыла хлеб!', 'Я на завтра! Но начну сейчас!', 'Я быстро! На весь вечер!', 'Ты меня ещё в марте записала!', 'Я твоя совесть! Я без срока!', 'Ключи? Знаю где! Не скажу!', 'Сядешь, и я приду!', 'Меня нельзя вычеркнуть! Я ручкой!', 'Я подожду! Под дверью!', 'Меня уже переносили! Трижды!'], told = new Set(); // каждая фраза звучит один раз за главу
  const gripe = n => { for (let i = 0; i < TODO.length; i++) { const k = (n + i) % TODO.length; if (!told.has(k)) { told.add(k); return TODO[k]; } } return ''; };
  const fold = (h, move) => ({ enter(o, s, quiet) { o.busy = 1; o.my = { u: 0 }; if (!quiet) sfx('paper'); }, leave(o) { o.x = o.home.x; o.oy = 0; }, update(o, s) { const m = o.my; m.u = Math.min(1, m.u + .05); o.oy = -h * ease(m.u) + Math.sin(o.t / 16) * 1.5; if (move) move(o, s, m); if (o.t % 7 === 0) K.part(s, 'star', o.x - o.dir * 26, o.y + o.oy, { vx: -o.dir * .5, life: 30, r: 1.6, c: wash[o.color] }); } });
  // Улица: мимо кого прошла не покрасив, тот увязался следом. Очередь растёт; покрасила любого — складывается вся
  function tag(o, s, d) {
    const T = s.my.tail; let i = T.indexOf(o); if (i < 0) { if (d < 58 || d > 260 || s.leaving) return; i = T.push(o) - 1; sfx('paper'); o.sq = -.3; }
    const gap = 34 + i * 27; if (Math.abs(d) > gap) { o.x += Math.sign(d) * Math.min(Math.abs(d) - gap, 2.6); o.base.x = o.home.x = o.x; o.oy = -Math.abs(Math.sin((o.t + i * 5) / 5)) * 9; }
  }
  Things.def('ch5.todo', {
    art: 'ch5.x.todo', w: 30, h: 34, turn: 1, nomix: 1, alive: 1,
    idle(o, s) { const d = Anya.x - o.x, near = Math.abs(d) < 74 && Math.abs(Anya.y - o.y) < 50; o.look = Math.sign(d) || 1; o.oy = -Math.abs(Math.sin(o.t / 9)) * (near ? 5 : 1.5); if (s.my.tail) tag(o, s, d); if (near && !o.said && !s.my.off && !(s.my.hush > s.t)) { o.said = 1; const str = gripe(o.n || 0); if (str) s.bark(o, str, 'me'); } },
    blue: { ...fold(26, (o, s, m) => { m.w = (m.w || 0) + (K.rides(o, s) || m.w % 420 ? 1 : 0); o.x = o.home.x + o.dir * (o.range || 80) * (1 - Math.cos(m.w / 420 * Math.PI * 2)) / 1; }), solid: o => ({ x: o.x - 28, y: o.y + (o.oy || 0) - 8, w: 56, h: 5, one: 1 }) },
    red: { ...fold(18), solid: o => o.my.u < 1 ? null : ({ x: o.x - 28, y: o.y - 26, w: 56, h: 5, one: 1, bounce: 10.4 }) },
    yellow: { light: 100, ...fold(38), solid: o => o.my.u < .3 ? null : ({ x: o.x - 28, y: o.y + (o.oy || 0) - 8, w: 56, h: 5, one: 1 }) },
  });
  // Лифт стесняется: видит Аню — уезжает на два этажа. Мазок зовёт его обратно
  const up2 = (o, s) => { const f = Math.min(TOP, floorNo(o.y) + 2); o.to = lvl(f); };
  const calls = f => ({ enter(o) { o.busy = 1; o.my = { go: 0 }; o.to = lvl(floorNo(Anya.y)); o.ride = 0; }, leave(o) { o.my = {}; }, update(o, s) { const m = o.my; if (!m.go) { o.y = near(o.y, o.to, 3); if (o.y === o.to) { m.go = 1; m.t = 0; o.sq = -.12; sfx('land'); } } else { m.t++; f(o, s, m); } } });
  const done = (o, s) => { Things.wipe(o, null); up2(o, s); o.shyT = 1; };
  const TOP = 8, STEP = 76, BASE = 832, lvl = i => BASE - STEP * i, floorNo = y => clamp(Math.round((BASE - y) / STEP), 0, TOP);
  Things.def('ch5.lift', {
    art: 'ch5.x.lift', w: 60, h: 86, nomix: 1, alive: 1,
    idle(o, s) { o.busy = 1; if (o.to === undefined) o.to = o.y; o.y = near(o.y, o.to, 2.6); o.ox = o.y !== o.to ? Math.sin(o.t * .9) * .8 : 0; if (o.y === o.to && floorNo(o.y) < TOP && Math.abs(Anya.y - o.y) < 20 && Math.abs(Anya.x - o.x) < 84) { o.sq = -.2; sfx('sloth'); up2(o, s); s.my.shy = (s.my.shy || 0) + 1; } o.base.y = o.home.y = o.y; },
    yellow: { light: 90, ...calls((o, s, m) => { const on = K.rides(o, s); if (on && !m.up) { m.up = Math.min(TOP, floorNo(o.y) + 2); sfx('light'); } if (m.up) { o.y = near(o.y, lvl(m.up), 1.5); if (o.y === lvl(m.up) && (m.w = (m.w || 0) + 1) > 50 && !on) done(o, s); } o.home.y = o.base.y = o.y; }), solid: o => ({ x: o.x - 28, y: o.y - 3, w: 56, h: 5, one: 1 }) },
    red: { ...calls((o, s, m) => { o.jig = 2; const a = Anya; if (m.t % 50 === 30 && a.on && !s.lock && Math.abs(a.x - o.x) < 28 && Math.abs(a.y - o.y) < 6) { a.vy = -10.9; a.on = false; a.coyote = 0; o.sq = .4; sfx('bounce'); } if (m.t > 420) done(o, s); o.home.y = o.base.y = o.y; }), solid: o => o.my.go ? { x: o.x - 28, y: o.y - 3, w: 56, h: 5, one: 1, bounce: 10.9 } : null },
    blue: { ...calls((o, s, m) => { K.flow(s, 'up', o.x - 20, o.y - 166, 40, 166, { v: 4, look: 'fall', o }); if (m.t % 3 === 0) K.drops(s, o.x + K.R(-16, 16), o.y - 150, 1, 2); if (m.t > 420) done(o, s); o.home.y = o.base.y = o.y; }),
      front(g, o, X, Y) { if (!o.my.go) return; const k = Math.min(1, o.my.t / 30), h = 160 * k; g.globalAlpha = .62; g.fillStyle = '#5eb2f4'; g.beginPath(); g.moveTo(X - 20, Y); for (let i = 0; i <= 10; i++) g.lineTo(X - 19 + Math.sin(i + o.t * .2) * 2.4, Y - h * i / 10); for (let i = 10; i >= 0; i--) g.lineTo(X + 19 + Math.sin(i + o.t * .2 + 2) * 2.4, Y - h * i / 10); g.fill(); g.globalAlpha = .9; g.strokeStyle = '#eefaff'; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i < 9; i++) { const y = (i * 41 + o.t * 4) % Math.max(20, h), x = X - 15 + i * 23 % 32; g.moveTo(x, Y - y); g.lineTo(x, Y - Math.min(h, y + 10)); } g.stroke(); g.globalAlpha = 1; } },
  });

  // --- Кастрюля со спагетти: каждый мазок добавляет роста, цвет решает, ЧЕМ она залита ---
  const POT = 67, SAUCE = [0, 16, 46, 84], BALLS = [[96, .3], [338, 1.7], [448, 2.9]];
  const more = (o, s) => { if ((o.grow || 0) >= 3) { o.sq = .3; return; } o.grow = (o.grow || 0) + 1; o.cd = 80; o.sq = .45; o.sqv = 0; sfx('bounce'); s.shake(2 + o.grow); for (let i = 0; i < 8; i++) K.part(s, 'chip', o.x + K.R(-14, 14), o.y - POT - 34, { vx: K.R(-2, 2), vy: K.R(-4, -1), g: .16, life: 46, r: 2.4, c: i % 2 ? '#ffd860' : '#e0503c' }); };
  const poke = (o, s) => { if (o.color && !(o.cd > 0)) more(o, s); else if (!o.color) o.jig = 8; };
  const topY = o => o.y - POT - 34 - [0, 34, 74, 124][Math.floor(o.g || 0)] - ((o.g || 0) % 1) * ([34, 40, 50, 0][Math.floor(o.g || 0)]);
  const stalk = o => (o.g || 0) < .6 ? [] : [{ x: o.x - 10, y: Math.max(47, topY(o)), w: 20, h: o.y - Math.max(47, topY(o)), one: 1, climb: 1 }];
  function noodles(g, o, X, Y) {
    g.globalAlpha = 1; const G = o.g || 0; if (G <= .02) return; const y1 = Y - POT - 26, t = Y - o.y + topY(o), B = Art.get('ch5.spag.body');
    g.save(); g.beginPath(); g.rect(X - 30, t, 60, y1 - t); g.clip(); for (let y = y1; y > t - 40; y -= 40) Paint.put(g, B, X + Math.sin(y / 30 + o.t / 26) * 1.2, y, {}, false); g.restore();
    if (G < 2.95) Paint.put(g, Art.get('ch5.spag.top'), X + Math.sin(o.t / 26) * 1.5, t + 8, {}, false);
    const c = o.crown || 0; if (c > 0) { const x0 = X - 420 * c, C = Art.get('ch5.spag.ceil'); g.save(); g.beginPath(); g.rect(x0, Y - 260, X + 76 - x0, 90); g.clip(); for (const d of [0, -165, -330, -495]) Paint.put(g, C, X - 10 + d, Y - 225, { sy: 1 + Math.sin(o.t / 20 + d) * .04 }, false); g.restore(); }
  }
  const pot = x => ({ enter(o, s, quiet) { more(o, s); if (x.enter) x.enter(o, s); }, again: more, back: noodles, solid: stalk, ...x.o, update(o, s) { if (x.up) x.up(o, s, o.my); } });
  // Соус не плоский: блики бегут по верху, внутри светлые дуги и пузыри
  function shine(g, o, t, k) {
    const h = o.sea || 0; if (h < 5 || k <= 0) return; const y = FLOOR - h; g.save(); g.lineCap = 'round'; g.beginPath(); g.rect(0, y - 3, 480, h + 3); g.clip();
    const q = g.createLinearGradient(0, y, 0, FLOOR); q.addColorStop(0, 'rgba(255,255,255,.26)'); q.addColorStop(.35, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(16,30,110,.34)'); g.fillStyle = q; g.globalAlpha = k; g.fillRect(0, y, 480, h);
    g.strokeStyle = '#eefaff'; for (let i = 0; i < 9; i++) { const x = (i * 57 + t * .35) % 520 - 20, w = 14 + i * 7 % 16; g.globalAlpha = .8 * k; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 4 + Math.sin(t / 20 + i)); g.quadraticCurveTo(x + w / 2, y + 1 + Math.sin(t / 20 + i), x + w, y + 4 + Math.sin(t / 20 + i + 1)); g.stroke(); }
    for (let i = 0; i < 14; i++) { const yy = y + 12 + i * 23 % 70, x = (i * 83 + 500 - t * (.1 + i % 3 * .06)) % 500 - 10; if (yy > FLOOR - 4) continue; g.globalAlpha = .34 * k; g.lineWidth = 1.6; g.beginPath(); g.arc(x, yy, 7 + i % 4 * 2, 3.6, 5.6); g.stroke(); }
    for (let i = 0; i < 12; i++) { const u = (t * .006 + i * .137) % 1; g.globalAlpha = .6 * k * (1 - u); g.lineWidth = 1.2; g.beginPath(); g.arc(20 + i * 41 + Math.sin(t / 15 + i) * 3, FLOOR - u * h, 1.6 + i % 3, 0, 7); g.stroke(); } g.restore();
  }
  Things.def('ch5.spag', {
    art: 'ch5.spaghetti', w: 66, h: 112, nomix: 1, props: { oy: -POT }, on: { wet: poke, warm: poke, noise: poke },
    always(o, s) { o.oy = -POT + (o.color ? Math.sin(o.t / 8) * .6 : 0); if (o.cd > 0) o.cd--; o.g = near(o.g || 0, o.grow || 0, .028); if (o.g >= 2.95) o.crown = near(o.crown || 0, 1, .016); const w = o.color === 'blue' && !o.drain ? SAUCE[Math.floor(o.g)] + (o.g % 1) * ((SAUCE[Math.floor(o.g) + 1] || 84) - SAUCE[Math.floor(o.g)]) : 0; o.sea = near(o.sea || 0, w, .7); if (o.sea > .6) K.pour(s, o, 1, FLOOR - o.sea, 478, o.sea + 2, 0); if (!o.color && o.t % 26 === 0) K.puffs(s, o.x, o.y - POT - 40, 1, '#fffdf6', .4); },
    blue: pot({ up(o, s) { if (o.t % 5 === 0 && o.sea < SAUCE[o.grow]) K.drops(s, o.x + (o.t % 2 ? 28 : -28), o.y - POT - 22, 2, 1.6); } }),
    red: pot({ o: { solid: o => [...stalk(o), ...(o.t > 40 ? BALLS.map(([x]) => ({ x: x - 17, y: FLOOR - 17, w: 34, h: 5, one: 1, bounce: 10.8 })) : [])], front(g, o, X, Y) { g.globalAlpha = 1; const B = ball(); for (const [x, p] of BALLS) { const u = clamp(o.t / 40, 0, 1), q = u < 1 ? 0 : Math.abs(Math.sin(o.t / 11 + p)), bx = lerp(X, X + x - o.x, u), by = lerp(Y - 100, Y, u) - Math.sin(u * Math.PI) * 46 - q * 12; g.save(); g.translate(bx, by); g.scale(1 + (.12 - q * .12), 1 - (.14 - q * .14)); Paint.put(g, B, 0, 0, {}, false); g.restore(); } } },
      up(o, s) { if (o.t > 40 && o.t % 35 === 0) { K.puffs(s, BALLS[o.t / 35 % 3][0], FLOOR - 2, 2, '#ffd6cc'); } } }),
    yellow: pot({ o: { light: 200 }, up(o, s) { if (o.t % 10 === 0) K.sparks(s, o.x + K.R(-20, 20), K.R(topY(o), o.y - 60), 1, '#ffe264', .5); } }),
  });
  Art.add('ch5.x.ball', () => { const t = Sketch.mk(76, 72), g = t.getContext('2d'); g.scale(2, 2); g.lineWidth = 2; const b = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }; b(19, 18, 17, '#26121e'); b(19, 18, 15.4, '#742c34'); b(18, 16.6, 13.8, '#b4523c'); b(15, 12.6, 8, '#d8784e'); for (const [x, y] of [[9, 20], [26, 25], [28, 12], [16, 28]]) b(x, y, 1.5, '#742c34'); for (const x of [13, 24]) { b(x, 16, 3.8, '#26121e'); b(x, 16, 3, '#fff'); b(x + .6, 16.4, 1.7, '#1a1020'); } g.strokeStyle = '#26121e'; g.beginPath(); g.arc(18.5, 20, 4.4, .3, 2.8); g.stroke(); return { w: 38, h: 36, ax: 19, ay: 35, col: t, ink: [] }; });
  const ball = () => Art.get('ch5.x.ball');

  // Порция висит с потолка на макаронине: любой мазок (или макушка) стряхивает её на тарелку
  Art.add('ch5.x.portion', () => { const b = Art.get('ch5.spag.top'), z = .62, L = 74, t = Sketch.mk(b.w * z * 2, (b.h * z + L) * 2), g = t.getContext('2d'), m = b.w * z / 2; g.scale(2, 2); g.lineCap = 'round'; for (const [w, c] of [[6, '#26121e'], [3.4, '#f0b838'], [1.2, '#ffe890']]) for (const d of [-5, 4]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); for (let y = 2; y <= L + 8; y += 3) g.lineTo(m + d + Math.sin(y / 9 + d) * 3, y); g.stroke(); } g.imageSmoothingEnabled = true; g.drawImage(b.col, 0, L, b.w * z, b.h * z); return Sketch.art(t, { px: 2 }); });
  same('ch5.x.porc', 'ch5.x.portion');
  const shake = { enter(o, s) { fallNow(o, s); } };
  function fallNow(o, s) { if (o.fell) return; o.fell = 1; sfx('bounce'); s.my.falls.push({ i: o.n, t: 0, y: o.y - 24 }); drop(s, o); }
  Things.def('ch5.porc', { art: 'ch5.x.porc', w: 40, h: 40, nomix: 1, always(o, s) { o.down = Math.min(1, (o.down || 0) + .025); o.oy = -110 * (1 - ease(o.down)); o.ox = Math.sin(o.t / 22 + o.n * 2) * 2; const a = Anya; if (o.down >= 1 && Math.abs(a.x - o.x) < 26 && a.y - 52 < o.y - 4 && a.y > o.y - 34) fallNow(o, s); }, blue: shake, red: shake, yellow: shake });

  // --- Вещи-действия последней сцены: любой мазок (или кнопка рядом) запускает следующий шаг ---
  const use = (kind, art, w, h, lift = 0) => { const L = { always(o) { o.oy = -lift + (o.color ? 0 : Math.sin(o.t / 14) * 1.2); } }; Things.def(kind, { art, w, h, nomix: 1, nofade: 1, ...L, blue: {}, red: {}, yellow: {} }); };
  use('ch5.tube', 'ch5.x.tube', 78, 40); use('ch5.diary', 'ch5.x.diary', 60, 86, 64);
  use('ch5.cat', 'cat', 60, 70, 25);

  // ===================== Комната: кухня + прихожая =====================
  const TABLE = 176, DOOR = 837;
  function room(P, hall) {
    P.back('ch5.x.fill', 0).art('ch5.kitchen', 0, 0); if (hall) P.art('ch5.hall', 480, 0); P.ground(0, FLOOR, P.w, 'ch5.floor'); P.solid(-20, -60, P.w + 40, 50, null);
    P.art('ch5.stove', 404, 225); P.my.table = P.solid(TABLE - 66, 177, 132, 6, null, { one: 1 });
  }
  function table(g, s, full, dy = 0) { Paint.put(g, Art.get('ch5.table'), TABLE, 225 + dy); [-44, 0, 44].forEach((d, i) => Paint.put(g, Art.get(full >> i & 1 ? 'ch5.plate.' + (i + 1) : 'ch5.plate'), TABLE + d, 178 + dy)); }
  function door(g, open) { Paint.put(g, Art.get(open ? 'ch5.door.open' : 'ch5.door'), DOOR, 224); Paint.put(g, Art.get('ch5.rug'), 810, 230); }
  const dark = (g, k) => { if (k <= 0) return; g.save(); g.globalAlpha = k; g.drawImage(Art.get('ch5.dark').col, camX(g) - 2, camYof(g) - 2, 484, 274); g.restore(); };
  const glow = (g, x, y, k, id = 'ch5.glow') => { if (k <= 0) return; g.save(); g.globalAlpha = k; Paint.put(g, Art.get(id), x, y, {}, false); g.restore(); };

  // ===================== 5.1. Вечерняя улица =====================
  const PULL = [9, 1.85, 1.5, 1.15, .9, .75]; // дела держат за рукав: чем длиннее хвост, тем тяжелее идти
  const LAMPS = [300, 640, 960, 1260], W1 = 1500;
  const light1 = (s, n = 1) => { // зажечь ближайшие к Ане погасшие окна
    const w = Art.get('ch5.houses').wins || [], cx = s.cam * .5; for (let q = 0; q < n; q++) { let best = null, bd = 1e9; const k0 = Math.floor(cx / 480); for (let k = k0; k <= k0 + 1; k++) w.forEach(([x, y], i) => { const id = k * 100 + i, sx = x + 11 + k * 480 - cx; if (s.my.win[id] !== undefined || sx < 4 || sx > 476) return; const d = Math.abs(sx - (Anya.x - s.cam) - Anya.face * 20) + Math.abs(y - 90) * .35 + (i * 37 % 50); if (d < bd) { bd = d; best = id; } }); if (best === null) return; s.my.win[best] = s.t; s.my.count++; }
    sfx('swap', COLS[s.my.count % 3]); };
  const p1 = {
    id: '5.1', w: W1, start: [60, FLOOR], mix: [], song: 'night',
    build(P) {
      setup(P); Object.assign(P.my, { win: {}, count: 0, lamp: {}, foot: 0, tail: [] }); told.clear(); Art.get('ch5.pave').top = 6;
      P.back('ch5.sky', .05).back('ch5.houses', .5, 24).ground(0, FLOOR, W1, 'ch5.pave');
      for (const x of [30, 770, 1130]) P.art('ch5.tree', x, 226); for (const x of [196, 860]) { P.art('ch5.bench', x, 225); P.solid(x - 31, 209, 62, 5, null, { one: 1 }); } for (const x of LAMPS) P.art('ch5.lamp', x, 225);
      P.art('ch5.bread', 440, 225); P.solid(396, 159, 88, 5, null, { one: 1 }); P.solid(406, 135, 68, 5, null, { one: 1 }); P.art('ch5.entry', 1410, 225); P.solid(1364, 121, 92, 5, null, { one: 1 });
      [[372, 0], [540, 1], [940, 2], [1160, 3], [1310, 4]].forEach(([x, n]) => P.thing('ch5.todo', 'todo' + n, x, FLOOR, { n, range: 60, dir: -1 }));
      P.note(440, 132); P.safe(500).safe(980); P.exit(1410, FLOOR);
      actor(P, 'nik', 130, FLOOR, 'nik.idle', { face: -1 }); if (mem('sign') === 'yellow') P.my.fly = 1;
    },
    update(s) {
      const m = s.my, a = Anya, n = s.cast.nik; begin(s);
      if (s.t === 8) cue(s, [() => { s.lock = true; }, [['nik', 'Ты иди. А я за хлебом.'], ['anya', 'Хлеб есть.'], ['nik', 'За другим.', { pause: 30, mood: 'think' }]], () => { s.lock = false; }, 4, walkTo(n, 640, 4.6, 'nik.run', 'nik.idle'), 50, () => { sfx('bark'); }, 10, () => { m.hush = s.t + 130; Talk.bark('nik', 'Другой в той стороне!', { get x() { return n.x; }, get y() { return n.y - 66; } }); }, walkTo(n, -80, 4.4, 'nik.run', 'nik.idle'), () => { n.on = 0; }]);
      if (m.tail.length && !s.lock && !s.cue) { const top = PULL[Math.min(5, m.tail.length)]; if (Math.abs(a.vx) > top) a.vx = Math.sign(a.vx) * top; if (a.on && Math.abs(a.vx) > .3 && s.t % 26 === 0) K.puffs(s, a.x - a.face * 8, FLOOR - 2, 1, '#e8dcc8'); }
      const f = Math.floor(a.way / 27.5); if (a.on && f !== m.foot) { m.foot = f; light1(s); if (f % 2) Paint.blob(a.x, FLOOR - 4, 30, COLS[f % 3], { kind: 'dab', t: 26 }); }
      if (a.ev.land > 3) light1(s, 3); for (const f of m.fold || []) if (--f.t === 0) { Things.paint(f.q, f.c, { dir: -a.face, s }); light1(s, 6); s.fx(f.q.x, f.q.y - 24, { n: 14, c: f.c, kind: 'paper', v: 3, up: 2 }); sfx('swap', f.c); }
      for (const x of LAMPS) if (!m.lamp[x] && Math.abs(a.x - x) < 40) { m.lamp[x] = s.t; sfx('light'); Paint.blob(x, 108, 104, 'yellow'); s.fx(x, 112, { n: 12, c: 'yellow', kind: 'star', v: 2, g: .02, life: 44 }); }
      if (!m.coat && a.x > 1025 && a.on && !s.cue && !s.lock) { m.coat = 1; if (phone('5.1.coat', .3, [['chief', 'Анна, в ней тепло. Это нормально?', { pause: 20, mood: 'smile' }]])) m.hush = s.t + 60; }
      if (!m.sign && a.x > 650 && a.on && !s.cue) { m.sign = 1; if (mem('sign')) m.hush = s.t + 260; const c = mem('sign'), say = t => () => Talk.bark('anya', t, a); if (c === 'blue') cue(s, [() => Talk.bark('me', 'Кря!', { x: a.x + 190, y: 150 }), 74, say('До сих пор слышу утку.')]); else if (c === 'red') cue(s, [() => { a.vy = -4.6; a.on = false; sfx('jump'); }, 34, () => { a.vy = -4.6; a.on = false; sfx('jump'); }, 34, say('До сих пор прыгаю на ровном месте.')]); else if (c === 'yellow') cue(s, [() => { m.spin = s.t; sfx('light'); }, 60, say('Один светлячок поехал с нами.')]); }
      if (!m.end && a.x > 1290) { m.end = 1; flood(s, [[1400, 130, 190, 'yellow'], [1190, 120, 170, 'red'], [1010, 110, 150, 'blue']]); sfx('win'); } if (m.end && m.end < 40 && ++m.end % 3 === 0) { light1(s, 2); }
    },
    onPaint(o, c, s) { light1(s, 6); const T = s.my.tail; if (T.includes(o)) { light1(s, 4 * T.length); Paint.blob(Anya.x + Anya.face * 60, 110, 70 + 26 * T.length, c, { kind: 'splash', t: 50 }); s.my.fold = T.filter(q => q !== o && !q.color).map((q, i) => ({ q, c, t: 12 + i * 12 })); s.my.tail = T.filter(q => 0); } },
    under(g, s, ink) { const cx = camX(g), w = Art.get('ch5.houses').wins || []; for (const id in s.my.win) { const k = Math.floor(id / 100), q = w[id % 100], x = q[0] + k * 480 + cx * .5; if (x < cx - 40 || x > cx + 490) continue; const u = clamp((s.t - s.my.win[id]) / 12, 0, 1); g.save(); g.globalAlpha = u; const y = q[1] + 24, z = id * 31 % 7; Paint.put(g, Art.get('ch5.win.' + (id * 5 + 3 * k + (id % 100 >> 2)) % 6), x, y, {}, false); if (z < 4) { const L = COLS.concat(MEMORY.map(q => mem(q)).filter(Boolean)), c = L[(id * 13 + 5) % L.length]; if (z < 2 || z === 2 && L.length > 3) { g.globalAlpha = u * .5; g.fillStyle = wash[c]; g.fillRect(x, y, 22, 28); } g.globalAlpha = u; if (z & 1) { const h = 7 + id * 17 % 11; g.fillStyle = wash[c]; g.fillRect(x, y, 22, h); g.fillStyle = 'rgba(40,20,60,.28)'; for (let i = 3; i < h; i += 3) g.fillRect(x, y + i, 22, 1); } } g.restore(); } },
    world(g, s) { for (const x of LAMPS) if (s.my.lamp[x]) Paint.put(g, Art.get('ch5.lamp.on'), x, 225, {}, false); },
    draw(g, s) {
      const T = s.my.tail, A = Anya; for (const [i, o] of T.entries()) { const x0 = A.x - A.face * 5, y0 = A.y - 24 + i % 3 * 4, x1 = o.x + Math.sign(x0 - o.x) * 13, y1 = o.y + (o.oy || 0) - 18, sag = 3 + Math.sin(s.t / 5 + i) * 2; g.lineCap = 'round'; for (const [w, k] of [[4, '#fffdf6'], [1.6, '#4a4658']]) { g.lineWidth = w; g.strokeStyle = k; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); g.stroke(); } } // держатся ручками
      for (const x of LAMPS) if (s.my.lamp[x]) glow(g, x, 112, Math.min(.9, (s.t - s.my.lamp[x]) / 24)); drawCast(g, s); const n = s.cast.nik; if (n.on) Paint.put(g, Art.get('ch4.tube'), n.x - n.face * 6, n.y - 26, { flip: n.face < 0, rot: -.35 * n.face }, false);
      if (s.my.fly) { const q = s.my.spin ? Math.max(0, 1 - (s.t - s.my.spin) / 200) : 0, a = s.t / (q ? 9 : 26), r = 20 + q * 10; Paint.put(g, Art.get('ch4.firefly'), Anya.x - Anya.face * 16 + Math.cos(a) * r, Anya.y - 58 + Math.sin(a * 1.3) * 9, {}, false); }
    },
    need: ['todo0', 'todo1', 'todo2'],
    routes: {
      'прогулка': [['exit']],
      'самолётик': [['go', 330], ['paint', 'yellow', 'f', 'todo0'], ['wait', 40], ['go', 330], ['jump', 372], ['jump', 425], ['jump', 440], ['exit']],
      'красный самолётик': [['go', 500], ['paint', 'red', 'f', 'todo1'], ['wait', 30], ['go', 494], ['jump', 538], ['hold', 'r', 50], ['exit']],
    },
  };

  // ===================== 5.2. Подъезд: вверх на вещах дня =====================
  const DAY = ['dog', 'cat', 'book', 'bust', 'clerk', 'stamp', 'coat', 'stump'], H2 = BASE + 46;
  const drop = (s, o) => { Things.wipe(o, null); o.gone = 1; const i = s.things.indexOf(o), j = o.prop ? s.solids.indexOf(o.prop) : -1; if (i >= 0) s.things.splice(i, 1); if (j >= 0) s.solids.splice(j, 1); };
  const floorOf = (s, x, y) => { let f = 1e9; for (const q of s.solids) if (!q.o && x >= q.x && x <= q.x + q.w && q.y >= y - 3 && q.y < f) f = q.y; return f; };
  const spot = s => { const a = Anya, W = s.w; let x = clamp(a.x + a.face * 48, 34, W - 34), y = floorOf(s, x, a.y - 4); if (y > a.y + 30) { x = clamp(a.x, 34, W - 34); y = floorOf(s, x, a.y - 4); } return { x, y: Math.min(y, s.h - 46) }; };
  function recall(s, kind, x, y, color, p = {}) { // вещь дня в цвете игрока
    const c = mem(kind, color), o = s.spawn(kind, x, y, { id: kind, color: c, range: 60, ...p }); o.k = 0; o.hit = { x: 0, y: 0 }; o.sq = -.35; o.from = null; Paint.blob(x, y - 34, 96, c); sfx('brush', c); s.fx(x, y - 30, { n: 16, c, v: 3.4, r: 2.4, up: 1 }); s.painted[c] = 1; s.lastColor = s.lastColor || color; return o; }
  // Память держит: если в этом цвете вещь сама не ступенька и не пружина, на неё всё равно можно встать
  function steady(s) { for (const o of s.things) { if (!DAY.includes(o.id) || !o.color) continue; const own = s.solids.some(q => q.o === o && !q.climb && q.y < o.y - 14), h = clamp(o.h, 26, 44); if (!o.prop) o.prop = { x: 0, y: 0, w: 46, h: 5, one: 1, fixed: 1 }; const q = o.prop, i = s.solids.indexOf(q); q.x = o.x - 23; q.y = o.y - h; if (own && i >= 0) s.solids.splice(i, 1); else if (!own && i < 0) s.solids.push(q); } }
  // Зрячий шаг проверочных маршрутов: позвать вещь и влезть на неё, где бы она ни оказалась; lift — при случае проехать на лифте
  const climb = (i, lift) => s => {
    const a = Anya, at = y => Math.floor((BASE - y + 4) / STEP), b = s.my.bot && s.my.bot.i === i ? s.my.bot : s.my.bot = { i, st: 0, t: 0 }, to = (x, e = 6) => { const d = x - a.x; if (Math.abs(d) > e) { held[d > 0 ? 'r' : 'l'] = 1; return false; } return true; }; held.l = held.r = held.j = held.u = 0; b.t++;
    if (a.on && at(a.y) > i) return true; const L = s.find('lift');
    if (lift && !s.my.rode && L && a.on && L.y === L.to && !L.color && floorNo(L.y) === at(a.y) + 1) { if (to(232)) { held.u = hit.yellow = 1; s.my.rode = 1; b.st = 3; b.t = 0; } return false; }
    if (b.st === 3) { if (b.t > 40) to(240, 3); if (b.t > 500) b.st = 0; return false; }
    if (b.st === 0) { if (b.t % 90 > 60) { held.j = 1; if (a.on && Math.abs(a.x - 140) > 20) hit.j = 1; } if (to(140) && a.on) { if (a.face < 0) held.r = 1; else { hit.yellow = 1; b.st = 1; b.t = 0; b.f = at(a.y); } } return false; }
    if (b.t < 40) return false; if (b.t > 260 || a.on && at(a.y) !== b.f) { b.st = 0; return false; } const q = s.things.filter(q => DAY.includes(q.id) && Math.abs(q.y - lvl(b.f)) < 60).sort((p, q) => Math.abs(p.x - a.x) - Math.abs(q.x - a.x))[0]; if (!q) b.st = 0; else to(q.x); if (a.on) hit.j = 1; held.j = 1; return false;
  };
  // Монтаж: два этажа одним махом. Из-под ног вырастает пружина, вещи дня мелькают мимо
  function fly2(s) {
    const a = Anya; s.nobars = true; s.lock = true; cue(s, [16, () => { a.x = clamp(a.x, 60, 420); const o = recall(s, 'stump', a.x, a.y, 'red', { color: 'red' }); s.my.pop = o; o.sq = -.4; }, 22, () => { const o = s.my.pop; o.sq = .5; a.vy = -11; a.on = false; a.coyote = 0; sfx('bounce'); s.shake(3); s.fx(a.x, a.y, { n: 18, c: 'yellow', kind: 'star', v: 3, up: 2 }); },
      ...[5, 6].flatMap(i => [11, () => { const x = clamp(a.x + (i % 2 ? 90 : -90), 60, 420), k = i % 2 ? 'bust' : 'clerk'; const q = s.find(k); if (q) drop(s, q); recall(s, k, x, lvl(i), i % 2 ? 'blue' : 'yellow', { dir: i % 2 ? -1 : 1 }); }]), () => () => a.on, () => { s.lock = false; s.nobars = false; s.progress(); }]);
  }
  const p2 = {
    id: '5.2', w: 480, h: H2, start: [60, BASE], mix: [], song: 'night',
    build(P) {
      setup(P); P.my.n = 0; for (let y = BASE - 150; y > -200; y -= 150) P.back('ch5.stairs', 1, y); for (let y = BASE; y > -100; y -= 150) P.art('ch5.shaft', 240, y); P.ground(0, BASE, 480, 'ch5.floor');
      P.art('ch5.mail', 150, BASE - 14); for (const [i, x, k] of [[1, 420, 'flat.b'], [2, 60, 'flat'], [3, 420, 'stairwin'], [4, 60, 'flat.b'], [5, 420, 'flat'], [6, 60, 'stairwin'], [7, 420, 'flat.b'], [8, 60, 'flat']]) P.art('ch5.' + k, x, lvl(i) - (k === 'stairwin' ? 5 : 0));
      for (let i = 1; i <= TOP; i++) for (let k = 0; k < 4; k++) P.solid(k * 124 - 8, lvl(i), 124, 13, 'ch5.landing', { one: 1, top: 3 });
      P.thing('ch5.lift', 'lift', 240, BASE); [[2, 40, 4], [3, 330, 5], [7, 330, 3]].forEach(([i, x, n]) => P.thing('ch5.todo', 'todo' + i, x, lvl(i), { n, range: 40, dir: x > 240 ? -1 : 1 })); P.note(462, lvl(3)); P.sloth(22, lvl(6));
      P.exit(60, lvl(TOP), s => Math.abs(Anya.y - lvl(TOP)) < 4); P.goal = s => (s.my.top || 0) < 2 && s.my.shy ? { x: Anya.x, y: Anya.y - 46 } : { x: 60, y: lvl(TOP) }; // дверь слева наверху
    },
    update(s) { const m = s.my, a = Anya, still = a.on && !s.lock && !s.cue && Math.abs(a.y - lvl(floorNo(a.y))) < 4; begin(s); steady(s);
      if (still && !m.t2 && floorNo(a.y) >= 2) { m.t2 = 1; phone('5.2.code', .4, [['alina', 'Ань, а в рассказе лифт работает?'], ['anya', 'Стесняется.'], ['alina', 'Значит, пешком. Сюжету полезно!', { pause: 24, mood: 'happy' }]]); }
      else if (still && !m.t4 && floorNo(a.y) >= 4) { m.t4 = 1; phone('5.2.floor', .3, [['alina', 'А этажей много? Как читатель спрашиваю!', { mood: 'happy' }], ['anya', 'Восемь.', { pause: 20 }], ['alina', '…Сильный сюжет.', { pause: 30, mood: 'calm' }]]); if (floorNo(a.y) === 4) fly2(s); }
      if (s.t > 30 && still && !s.leaving && floorNo(a.y) === TOP && Math.abs(a.x - 60) < 46) { s.leaving = s.exits[0]; sfx('page'); } // дверь сама открывается, если подошла
      const fl = Anya.on ? floorNo(Anya.y) : 0; if (fl > (m.top || 0)) { m.top = fl; s.progress(); } if (m.shy && !m.said) { m.said = 1; cue(s, [34, () => { Talk.once('5.2', [['nik', 'Лифт починил! Но он пока стесняется!', { mood: 'proud' }]]); }]); } if (!m.end && Anya.on && floorNo(Anya.y) === TOP) { m.end = 1; flood(s, [[70, lvl(8) - 40, 170, 'yellow'], [300, lvl(8) - 60, 170, 'red'], [200, lvl(6), 150, 'blue']]); sfx('win'); } },
    onMiss(c, aim, x, y, s) { const p = spot(s), k = DAY[s.my.n % DAY.length], old = s.find(k); if (old) drop(s, old); for (const q of [...s.things]) if (DAY.includes(q.id) && Math.abs(q.x - p.x) < 40 && Math.abs(q.y - p.y) < 20) drop(s, q); s.my.n++; recall(s, k, p.x, p.y, c, { dir: Anya.face }); },
    draw(g, s) { // внизу, как только лифт уехал: мажь, вставай на вещь, прыгай вверх
      if ((s.my.top || 0) < 2 && s.my.shy && !s.lock && !Talk.on && !s.leaving && Anya.on) {
        const a = Anya, f = lvl(floorNo(a.y)), on = s.things.find(o => DAY.includes(o.id) && Math.abs(o.y - f) < 6 && Math.abs(o.x - a.x) < 26 && a.y < o.y - 10), q = s.things.filter(o => DAY.includes(o.id) && o.color && Math.abs(o.y - f) < 6 && Math.abs(o.x - a.x) < 170).sort((p, q) => Math.abs(p.x - a.x) - Math.abs(q.x - a.x))[0];
        if (on) Play.arrow(g, a.x, a.y - 74 + Math.sin(frame / 9) * 4, -Math.PI / 2); else if (q) { pointer(g, q.x, q.y - q.h - 10); Play.arrow(g, q.x + 26, q.y - q.h - 20 + Math.sin(frame / 9) * 3, -Math.PI / 2); } else if (!Anya.aimed) { const p = spot(s); keys(g, a.x + (p.x < a.x ? -74 : 74), p.y - Things.kinds[DAY[s.my.n % DAY.length]].h - 26); Play.arrow(g, a.x, a.y - 78 + Math.sin(frame / 9) * 4, -Math.PI / 2); } }
      // пунктирный призрак: что и где появится от мазка
      if (s.lock || Anya.aimed || Anya.sw >= 0 || !Anya.on || Talk.on || s.leaving) return; const p = spot(s), k = DAY[s.my.n % DAY.length], c = mem(k); g.save(); g.globalAlpha = .52 + .12 * Math.sin(frame / 12); Paint.put(g, Art.get(k), p.x, p.y, { flip: Anya.face < 0 && Things.kinds[k].turn }, true); g.restore(); if (c) { g.fillStyle = Paint.COL[c][1]; g.strokeStyle = '#fffdf6'; g.lineWidth = 1.5; g.beginPath(); g.arc(p.x, p.y - Things.kinds[k].h - 9, 4, 0, 7); g.fill(); g.stroke(); } },
    need: ['lift'], help: () => [240, Anya.y - 44],
    routes: { 'вещи дня': [0, 1, 2, 3, 4, 5, 6, 7].map(i => ['until', climb(i), 2600]).concat([['go', 60], ['exit']]), 'лифт': [['go', 180], ['wait', 90], ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ['until', climb(i, 1), 2600]), ['go', 60], ['exit']] },
  };

  // ===================== 5.3. Кухня: спагетти до потолка =====================
  const raise = o => Math.max(0, (o.sea || 0) - 39); // стол всплывает: столешница чуть выше воды
  const EAT = [['wait', 50], ['until', () => Anya.on || Anya.swim, 200], ['go', 230], ['jump', 212], ['paint', 'red', 'u', 'porc2'], ['go', 176], ['paint', 'red', 'u', 'porc1'], ['wait', 70], ['go', 136], ['paint', 'red', 'u', 'porc0'], ['until', s => s.my.fed, 900]], SWIM = [['wait', 50], ['go', 226], ['jump', 190], ['jump', 176], ['until', () => Anya.on, 200], ['go', 176], ['go', 124], ['until', s => s.my.fed, 900]];
  // Записка на холодильнике под Котом: продолжение той, что у мисок в первой главе
  const note3 = (g, ink) => { g.save(); g.translate(27, 109); g.rotate(-.04); g.fillStyle = ink ? '#fbf8ee' : '#fff0a0'; g.strokeStyle = ink ? '#6a6878' : '#8a6a3c'; g.lineWidth = 1; g.fillRect(-20, -12, 40, 25); g.strokeRect(-20, -12, 40, 25); g.fillStyle = ink ? '#6a6878' : '#e84a4a'; g.beginPath(); g.arc(0, -12, 2.2, 0, 7); g.fill(); text(g, 'Кот ел.', 0, -9, ink ? '#5a5868' : '#4a3a4a', { size: 7.5, align: 'center' }); text(g, 'Опять врёт.', 0, 1, ink ? '#5a5868' : '#b8281e', { size: 6.2, align: 'center' }); g.restore(); };
  // Готовая кухня: всё, до чего кисть не дошла, раскрашивается само (в память дня это не пишется: игрок так не выбирал)
  function bright(s) { for (const id of ['kettle', 'pan']) { const q = s.find(id); if (q && q.mix) { Things.wipe(q, null); q.key = false; } } // смесь держала вещь (и Аню на ней) в воздухе
    const tea = s.find('kettle')?.color || mem('kettle', 'yellow'); for (const [id, c] of [['nik', suit()], ['kettle', tea], ['pan', tea]]) { // сковорода в цвет чайника, иначе соседи смешаются
      const q = s.find(id); if (!q) continue; if (q.mix) Things.wipe(q, null); if (!q.color) { q.key = false; Things.paint(q, c, { quiet: 1, s }); } } }
  const p3 = {
    id: '5.3', w: 480, start: [456, FLOOR], song: 'home', mix: ['green', 'orange', 'violet'],
    build(P) {
      setup(P); P.my.plates = 0; P.my.falls = []; room(P); Anya.face = -1; P.solid(300, 151, 72, 6, null, { one: 1 }); P.solid(300, 86, 172, 5, null, { one: 1 }); P.solid(300, 48, 172, 5, null, { one: 1 });
      for (const x of [262, 306]) { P.art('ch5.stool', x, 225); P.solid(x - 17, 192, 34, 5, null, { one: 1 }); }
      P.thing('ch5.spag', 'spaghetti', 404, FLOOR, { key: true, prio: 1 }); P.thing('kettle', 'kettle', 306, 192, { key: true }); P.thing('ch5.panT', 'pan', 262, 192); P.thing('nik', 'nik', 64, FLOOR, { key: true, range: 40 });
      P.note(452, 84); P.exit(TABLE, FLOOR, s => s.my.fed && s.t > s.my.fed + 170); P.exit.why = s => s.my.go ? 'Тарелки пустые!' : 'Сначала спагетти!'; actor(P, 'cat', 26, 88, 'cat.sleep', { still: 1 }); actor(P, 'dog', 222, FLOOR + 3, 'dog.sit', { sh: 13 });
    },
    update(s) {
      if (s.my.teaAt && s.t >= s.my.teaAt && !Talk.on && !Talk.barks.length) { s.my.teaAt = 0; Talk.bark('anya', s.my.tea, Anya); }
      if (s.my.plates >= 3) s.exits[0].rest = 9; // третья тарелка: стол молчит
      const m = s.my, o = s.find('spaghetti'), y = FLOOR - (o.sea || 0), T = m.table, ny = 177 - raise(o); begin(s); T.vy = ny - T.y; T.y = ny; const d = s.cast.dog, W = o.sea || 0; d.y = y + 3; if (W > 46 && Anya.on && Anya.y > FLOOR - 4 && !s.lock) { Anya.y -= 6; Anya.on = false; Anya.vy = -2.4; }
      for (const [id, y0, draft] of [['nik', FLOOR, 30], ['kettle', 192, 12], ['pan', 192, 8]]) { const q = s.find(id); if (q) { q.base.y = q.home.y = Math.min(y0, FLOOR - W + draft); if (!q.mix) q.y = q.base.y; } } // всё, что может, всплывает
      d.anim = o.grow >= 2 ? 'dog.happy' : 'dog.sit'; s.cast.cat.anim = o.grow >= 3 ? 'cat.wow' : o.grow ? 'cat.sit' : 'cat.sleep';
      if (o.color === 'red' && o.t === 80 && !m.snap) { m.snap = { t: 0 }; } if (m.snap && m.snap.t < 60) { m.snap.t++; if (m.snap.t === 24) jumpUp(d, 20); if (m.snap.t === 40) { sfx('bark'); s.fx(d.x, d.y - 40, { n: 8, c: 'red', kind: 'star', v: 2 }); } }
      if (!m.go && (o.crown || 0) >= 1 && !Talk.on) { m.go = 1; 
        for (let i = 0; i < 3; i++) s.spawn('ch5.porc', TABLE - 44 + i * 44, 112, { id: 'porc' + i, n: i }); s.progress();
        cue(s, [() => () => m.plates >= 2 && Anya.on, 24, [['anya', 'Никита, спагетти на потолке.'], ['nik', 'Я мерил на глаз. Глаз был голодный.', { pause: 24, mood: 'proud' }]], () => () => m.plates >= 3, 30, () => { m.third = s.t; sfx('light'); s.fx(TABLE + 44, 150, { n: 10, c: 'yellow', kind: 'star', v: 1.6, g: .01, life: 60 }); s.zoom(1.45, TABLE + 20, 150, 60); }, 50, [['anya', 'А третья тарелка кому?', { mood: 'calm' }], ['nik', 'Запасная.', { pause: 45, mood: 'think' }]], 20, () => { s.zoom(1, 0, 0, 70); o.drain = 1; bright(s); m.fed = s.t; flood(s, [[TABLE, 130, 190, 'yellow'], [380, 110, 180, 'red'], [40, 100, 130, 'blue']]); sfx('win'); }]); }
      if (m.fed && !s.leaving && s.t > m.fed + 170 && Anya.on && Anya.y > 150 && Math.abs(Anya.x - TABLE) < 70) s.leaving = {}; // можно и сев на стол
      for (const f of m.falls) if (++f.t === 22) { m.plates++; m.full = (m.full || 0) | 1 << f.i; sfx('land'); s.shake(3); s.fx(TABLE - 44 + f.i * 44, ny - 6, { n: 14, c: '#ffc850', v: 2.6, up: 2 }); s.progress(); }
    },
    onPaint(o, c, s) { // настоящий чайник: Аня помнит, чем отговорилась Алина у костра
      if (o.kind !== 'kettle' || s.my.kettle) return; s.my.kettle = 1; const at = s.t + 130; s.my.teaAt = at; s.my.tea = c === 'red' ? 'Вот так гудит чайник. Без вагонов.' : 'Чайник как чайник. Ни гудка, ни вагонов.';
    },
    world(g, s, ink) { note3(g, ink); const o = s.find('spaghetti'); [[318, 0], [332, 0], [346, 0], [325, -12], [339, -12], [332, -24]].forEach(([x, y]) => Paint.put(g, Art.get('items.pasta'), x + 8, 151 + y, { s: .62 })); if (o) table(g, s, s.my.full || 0, -raise(o)); Paint.put(g, Art.get('ch5.pendant'), 236, 0); Paint.put(g, Art.get('ch5.clock'), 236, 96); },
    draw(g, s) {
      const o = s.find('spaghetti'), m = s.my; if (m.third) { const k = Math.min(1, (s.t - m.third) / 30) * (m.fed ? Math.max(.35, 1 - (s.t - m.fed) / 90) : 1); g.save(); g.translate(TABLE + 44, 166 - raise(o)); g.scale(.34, .34); glow(g, 0, 0, k); glow(g, 0, 0, k * .8); g.restore(); } glow(g, 236, 66, .55 * Math.min(1, (o.grow || 0) / 2)); drawCast(g, s); for (const f of m.falls) if (f.t < 22) { const u = f.t / 22; Paint.put(g, Art.get('ch5.spag.top'), TABLE - 44 + f.i * 44, lerp(f.y, 172 - raise(o), u * u), { s: .62 }, false); }
      if (m.snap && m.snap.t < 40) { const u = m.snap.t / 40; Paint.put(g, ball(), lerp(404, 226, u), lerp(120, s.cast.dog.y - 34, u) - Math.sin(u * Math.PI) * 60, { s: .6 }, false); }
    },
    over(g, s) { const o = s.find('spaghetti'), m = s.my; if (o) { g.save(); g.translate(0, -s.camY); shine(g, o, s.t, m.third ? 1 - (s.t - m.third) / 24 : 1); g.restore(); } }, // поверх воды; к наезду гаснет
    need: s => s.my.go ? ['porc0', 'porc1', 'porc2'] : ['spaghetti'], help: s => s && s.my && s.my.go ? [TABLE, 150] : [330, 170],
    routes: Object.fromEntries([['соус', 'blue'], ['фрикадельки', 'red'], ['праздник', 'yellow']].map(([n, c]) => [n, [['go', 426], ['paint', c, 'f', 'spaghetti'], ['wait', 60], ['paint', c, 'f', 'spaghetti'], ['wait', 60], ['paint', c, 'f', 'spaghetti'], ['until', s => s.my.go, 900], ...(c === 'blue' ? SWIM : EAT), ['until', () => Anya.on, 400], ['go', TABLE], ['until', () => false, 400]]]).concat([['чайник помогает', [['go', 426], ['paint', 'yellow', 'f', 'spaghetti'], ['go', 340], ['paint', 'yellow', 'f', 'kettle'], ['until', s => s.my.go, 2400], ...EAT, ['go', TABLE], ['until', () => false, 400]]]])),
  };
  // Сковорода с фрикадельками: синий — подливка, красный — подбрасывает, жёлтый — тёплая ступенька; рядом с чайником даёт смеси
  same('ch5.x.pan', 'ch5.pan'); const lid = (o, y, x) => ({ x: o.x - 22, y: o.y - y, w: 44, h: 5, one: 1, ...x });
  // Чайник в темноте: работает, но молчит, чтобы не перебивать тишину 5.4
  const KT = Things.kinds.kettle; Things.def('ch5.kettle', { ...KT, art: 'kettle', blue: { ...KT.blue, line: null }, yellow: { ...KT.yellow, line: null }, red: { ...KT.red, line: null, update(o, s) { if (o.t % 14 === 0) K.part(s, 'puff', o.x + o.dir * 14, o.y - 30, { vy: -.8, vx: K.R(-.2, .2), life: 50, r: 4, c: '#fffdf6' }); if (o.t % 60 === 30) K.emit(s, o, 'warm', 60); } } });
  Things.def('ch5.panT', { art: 'ch5.x.pan', w: 46, h: 24, mass: 1, blue: { update(o, s) { if (o.t % 40 === 5) K.emit(s, o, 'wet', 60); if (o.t % 6 === 0) K.drops(s, o.x + K.R(-18, 18), o.y - 14, 1, 1.4, '#e0503c'); } }, red: { solid: o => lid(o, 14, { bounce: 9.8 }), update(o) { if (o.t % 46 === 0) o.sq = -.25; } }, yellow: { light: 90, solid: o => lid(o, 14), update(o, s) { if (o.t % 40 === 0) K.emit(s, o, 'warm', 70); } } });

  // ===================== 5.4. Свет погас =====================
  const tune = (s, pencil, blue, red, yellow) => { s.layers = { pencil, blue, red, yellow }; Sound.layers(s.layers, .5); }; // слои песни гаснут вместе с волной
  const ring = () => sfx('doorbell'), atDoor = () => Math.abs(Anya.x - DOOR) < 40 && Anya.on;
  const p4 = {
    id: '5.4', w: 960, start: [250, FLOOR], mix: [], song: 'night',
    build(P) {
      setup(P); Object.assign(P.my, { st: 'wait', dark: 0, grey: 0 }); P.layers = { pencil: .4, blue: .7, red: .4, yellow: .8 }; room(P, 1); P.art('ch5.clock', 236, 96); for (const [x, c] of [[120, 'yellow'], [400, 'red'], [700, 'yellow'], [940, 'blue']]) Paint.blob(x, 130, 330, c, { t: 1 }); P.sloth(932, FLOOR); P.safe(520); P.goal = s => s.my.st === 'dark' ? { x: TABLE - 26, y: FLOOR } : { x: DOOR, y: FLOOR };
      actor(P, 'nik', 80, FLOOR, 'nik.' + suit() + '.idle'); actor(P, 'cat', 26, 88, 'cat.sit', { still: 1 }); actor(P, 'dog', 330, FLOOR + 2, 'dog.sit', { sh: 13 });
    },
    update(s) {
      const m = s.my, n = s.cast.nik, d = s.cast.dog, k = 'nik.' + suit(); begin(s); for (const q in s.cast) if (s.cast[q].to === undefined && q !== 'cat' && m.st !== 'write') s.cast[q].face = Math.sign(Anya.x - s.cast[q].x) || 1;
      if (m.st === 'wait') { m.bell = (m.bell || 0) + 1; if (m.bell % 360 === 50) { ring(); m.rung = m.rung || s.t; jumpUp(d, 8); if (d.x === 330) walkTo(d, 660, 2.4, 'dog.run', 'dog.sit')(); }
        if (m.rung && Anya.x > 470 && n.x === 80) { walkTo(n, 742, 3, k + '.run', k + '.idle')(); }
        if (m.rung && atDoor() && act()) { m.st = 'open'; s.lock = true; cue(s, [stroll(s, 804, 1), 8, () => { m.open = 1; sfx('stamp'); }, walkTo(n, 742, 4, k + '.run', k + '.idle'), 40, [['dog', 'НИКТО ВЕРНУЛСЯ!', { mood: 'happy' }]], 90, [['nik', 'Тренируется.', { pause: 40, mood: 'proud' }]], 16, () => { m.open = 0; sfx('stamp'); }, 34, () => { n.anim = 'nik.think'; m.dim = .5; sfx('swap', 'blue'); }, 7, () => { m.dim = 0; }, 16, () => { m.dim = .8; sfx('swap', 'blue'); }, 5, () => { m.dim = 0; }, 26, () => { m.dim = 1; m.off = 1; sfx('lose'); tune(s, .4, .45, .2, .5); Paint.blob(880, 130, 210, 'grey', { e: 1, t: 26 }); }, ...[[600, 28, .36, .25, .05, .25], [340, 22, .3, .1, 0, .08], [90, 22, .25, 0, 0, 0]].flatMap(([x, n, ...v]) => [28, () => { tune(s, ...v); Paint.blob(x, 130, 225, 'grey', { e: 1, t: n }); }]), 26, [['nik', 'А вот это не я.', { pause: 30, mood: 'wow' }]], () => {
          m.st = 'dark'; s.lock = false; s.fade = 270; s.progress(); s.spawn('flower', 640, FLOOR, { id: 'flower' }); s.spawn('ch5.kettle', 440, FLOOR, { id: 'kettle' }); s.spawn('ch5.todo', 540, FLOOR, { id: 'todo6', n: 6, range: 30 }); s.spawn('ch5.todo', 330, FLOOR, { id: 'todo7', n: 7, range: 30 }); walkTo(d, 560, 1, 'dog.walk', 'dog.sit')(); }]); } }
      if (m.st === 'dark') { const a = Anya, go = Math.abs(a.vx) > .3; if (Math.abs(a.vx) > 1.7) a.vx = Math.sign(a.vx) * 1.7; a.pose = !a.on || a.sw >= 0 ? null : go ? 'anya.sadwalk' : 'anya.sad'; }
      if (m.st === 'dark' && Anya.x < 300 && Anya.on && !s.cue) { m.st = 'write'; s.lock = true; s.fade = 1; cue(s, [stroll(s, 118, 1), 20, () => { Anya.pose = 'anya.read'; }, 50, [['anya', 'Обычный день. Ничего особенного.', { mood: 'sad' }]], 50, () => { m.come = 1; sfx('paper'); s.letterbox(true); s.zoom(1.4, 215, 150, 150); }, 90, () => { Anya.pose = 'anya.sad'; }, 20, [['grey', 'Звали?', { pause: 40 }]], 50, leaveNow(s)]); }
      m.dark = near(m.dark, m.dim || 0, m.off ? .05 : .5); if (m.come) m.grey = near(m.grey, 1, .014);
    },
    world(g, s) { const m = s.my; table(g, s, 7); Paint.put(g, Art.get(m.off ? 'ch5.pendant' : 'ch5.pendant.on'), 236, 0); Paint.put(g, Art.get('ch5.diary.open'), TABLE - 26, 168); door(g, m.open); if (m.open) Paint.put(g, Art.get('ch5.light.door'), DOOR, 224); const c = mem('spaghetti', 'yellow'); Paint.put(g, Art.get(m.off ? 'ch5.spaghetti' : 'ch5.spaghetti.' + c), 404, 157); },
    draw(g, s) {
      const m = s.my; if (!m.off) glow(g, 236, 66, .8 * (1 - m.dark)); dark(g, m.dark); if (m.off) glow(g, TABLE - 26, 160, m.dark * (.62 + .1 * Math.sin(frame / 22)) * (1 - m.grey * .7));
      if (m.grey > 0) { const k = ease(m.grey); g.save(); g.globalAlpha = k; g.beginPath(); g.rect(270, 226 - 120 * k, 120, 124 * k); g.clip(); Paint.put(g, Art.anim('ch5.grey.polite', 0), 316, 226 + (1 - k) * 20, { flip: 1 }, true); g.restore(); } drawCast(g, s);
      if (m.st === 'wait' && m.rung) { if (atDoor()) button(g, 'Открыть', DOOR, 50); else if (s.t - m.rung > 40 && !(s.guideA > .1)) aimAt(g, s, DOOR, 74); } if (m.st === 'dark' && !(s.guideA > .1)) aimAt(g, s, TABLE - 26, 138);
    },
    routes: { 'напрямик': [['go', 830], ['until', s => s.my.rung, 200], ['hold', 'u', 6], ['until', s => s.my.st === 'dark', 1200], ['go', 250], ['until', () => false, 1500]], 'с фонариком': [['until', s => s.my.rung, 200], ['go', 815], ['hold', 'u', 6], ['until', s => s.my.st === 'dark', 1200], ['go', 690], ['paint', 'yellow', 'f', 'flower'], ['go', 250], ['until', () => false, 1500]] },
    need: s => s.my.st === 'dark' ? ['flower'] : [],
  };

  // ===================== 5.5. Последняя страница =====================
  const SLOTS = ['dog', 'cat', 'book', 'bust', 'clerk', 'stamp', 'puddle', 'stump'], ALL = ['cloud', 'dog', 'cat', 'door', 'book', 'bust', 'clerk', 'stamp', 'coat', 'puddle', 'stump', 'flower', 'printer', 'kettle', 'ch5.spag', 'sloth', 'nik'], G5 = 900, H5 = 946, RISE = 46;
  const slotAt = i => ({ x: i % 2 ? 350 : 130, y: G5 - RISE * (i + 1) });
  const HE = { dog: 'он', cat: 'он', book: 'она', bust: 'он', clerk: 'он', stamp: 'она', puddle: 'она', stump: 'он' }, BE = { blue: 'синим', red: 'красным', yellow: 'жёлтым' }, SHE = { blue: 'синей', red: 'красной', yellow: 'жёлтой' }; // Аня помнит лучше кнопки
  const CAT = { blue: 'Я облила кота!', red: 'Кот был львом!', yellow: 'Кот мурчал! При мне!' }, POND = { blue: 'Мы плыли на УАЗе!', red: 'УАЗ летел на гейзере!', yellow: 'Лужа ушла в себя!' };
  function addSlot(s, color, quiet) {
    const m = s.my, i = m.slots.length, k = SLOTS[i], p = slotAt(i), out = i % 2 ? 1 : -1, c = mem(k, color); const q = P5line(s, -10, p.y, 500); q.k = quiet ? 1 : 0; q.c = c; m.slots.push(q);
    const o = quiet ? s.spawn(k, p.x + out * 14, p.y, { id: k, color: c, dir: out, range: 40 }) : recall(s, k, p.x + out * 14, p.y, color, { dir: out, range: 40 }); if (quiet) Paint.blob(p.x, p.y - 30, 96, c, { t: 2 }); m.lay[c] = 1; m.greyHop = 1; s.layers = layers(m); s.progress(); if (!quiet && !m.no && c !== color) { m.no = 1; cue(s, [46, [['anya', `Нет, ${HE[k]} был${HE[k] === 'он' ? '' : 'а'} ${(HE[k] === 'он' ? BE : SHE)[c]}.`, { pause: 20, mood: 'happy' }]]]); } return o;
  }
  const writeOn = (s, c) => { const i = s.my.slots.length; if (i < s.boss.phase * 4 && slotAt(i).y >= Anya.y - 112) addSlot(s, c); };
  const P5line = (s, x, y, w) => { const q = { x, y, w, h: 6, one: 1, fixed: 1 }; s.solids.push(q); return q; };
  const layers = m => { const n = m.slots.length + m.all * 3, v = .45 + Math.min(.55, n * .05); return { pencil: 1 - Math.min(.6, n * .05), blue: m.lay.blue ? v : 0, red: m.lay.red ? v : 0, yellow: m.lay.yellow ? v : 0 }; };
  function lift(s, color) { const m = s.my; if (m.all >= 4) return; const from = m.all * 4, to = m.all === 3 ? ALL.length : from + 4; for (let i = from; i < to; i++) { const k = ALL[i], c = mem(k === 'ch5.spag' ? 'spaghetti' : k, color); m.crowd.push({ k, c, t: -((i - from) * 9), i }); m.lay[c] = 1; } m.all++; m.goal = m.line0 - m.all * 58; const c = color; Paint.blob(clamp(Anya.x, 80, 400), Anya.y - 70, 150, c, { kind: 'splash' }); sfx('brush', c); sfx('bounce'); s.painted[c] = 1; s.lastColor = c; s.layers = layers(m); s.progress(); if (m.all === 2) m.ask = 50; }
  Boss.def('ch5.lastpage', {
    phases: 3,
    start(s, ph, again) { const m = s.my; for (let i = m.slots.length; i < (ph - 1) * 4; i++) addSlot(s, 'yellow', 1); if (ph > 1 && s.t < 2) { const p = slotAt((ph - 1) * 4 - 1); Anya.x = p.x - 20; Anya.y = p.y; Anya.vy = 0; s.camY = clamp(p.y - 178, 0, s.h - VH); }
      if (ph === 1 && !again) cue(s, [40, [['grey', 'Встала. Поехала. Вернулась. Вот и весь рассказ.']]]); if (ph === 3 && !m.line) { m.line0 = slotAt(7).y; m.goal = m.line0; m.line = { x: -10, y: m.line0, w: 500, h: 8, fixed: 1, one: 1 }; s.solids.push(m.line); } },
    next(s) { const m = s.my, b = s.boss; if (s.cue || m.wait > 0 || m.ask > 0) return false; return b.phase < 3 ? m.slots.length >= b.phase * 4 && Anya.on && Anya.y <= slotAt(b.phase * 4 - 1).y + 2 : m.all >= 4 && Math.abs(m.line.y - m.goal) < 1 && m.crowd.every(q => q.t > 40); },
    done(s) {
      const m = s.my; s.lock = true; m.fin = 1; const y = Anya.y; flood(s, [[100, y - 60, 230, 'blue'], [380, y - 60, 230, 'red'], [240, y - 100, 260, 'yellow'], [240, y + 60, 260, 'yellow']], 70); sfx('win'); s.layers = { pencil: .3, blue: 1, red: 1, yellow: 1 };
      cue(s, [150, stroll(s, 250, 1), 20, () => { m.mood = 'curl'; m.curl = 0; sfx('sloth'); s.zoom(1.8, Anya.x + 40, Anya.y - 40, 170); }, 90, () => { m.mood = 'pencil'; m.fly = 0; sfx('paper'); return () => m.fly >= 1; }, () => { sfx('right'); s.fx(Anya.x + 14, Anya.y - 34, { n: 12, c: 'yellow', kind: 'star', v: 2, g: .02 }); m.mood = 'gone'; Anya.pose = 'anya.book'; s.layers = { pencil: .8, blue: .3, red: 0, yellow: .3 }; }, 110, () => { s.layers = { pencil: .4, blue: 0, red: 0, yellow: 0 }; s.zoom(1, 0, 0, 60); }, 70, leaveNow(s)]);
    },
  });
  // Громкие красные вещи шумят по-настоящему один раз, потом с передышками; ушедшие за край молчат
  const LOUD = { cat: [150, 145], stamp: [84, 76], bust: [104, 92], puddle: [136, 122] }; // период и тихая фаза, на которой вещь переводит дух
  function hush(s) {
    for (const o of s.things) { const L = LOUD[o.kind]; if (!L || o.color !== 'red' || o.t % L[0] !== L[1]) continue; o.rest = (o.rest || 0) + 1; if (o.y > s.camY + VH + 20 || o.rest < 300 * (o.loud || 1)) o.t--; else { o.rest = 0; o.loud = (o.loud || 1) + 1; } }
  }
  // Серость рисуется поверх краски одним куском: край пятна не режет мордочку. Сначала она карандашная, заслушалась — обрела объём
  function drawGrey(g, s) {
    const m = s.my; if (m.mood === 'gone') return; const hop = m.greyHop ? Math.sin(m.greyHop / 25 * Math.PI) * 12 : 0, X = m.gx, Y = m.gy + Math.sin(s.t / 34) * 1.6 - hop;
    if (m.mood === 'pencil') { const u = m.fly, x = lerp(X, Anya.x + 14, ease(u)), y = lerp(Y - 30, Anya.y - 34, ease(u)) - Math.sin(u * Math.PI) * 60; Paint.put(g, Art.get('ch5.grey.pencil'), x, y, { rot: u * 12.56 - .5 }, false); return; }
    if (m.mood === 'curl') { const k = 1 - m.curl * .45; g.save(); g.translate(X, Y - 34 * k); g.rotate(-m.curl * m.curl * 14); g.scale(k, k); Paint.put(g, Art.get('ch5.grey.curl'), 0, 38, {}, false); g.restore(); return; }
    Paint.put(g, Art.get('ch5.grey.' + m.mood), X, Y, { flip: Anya.x < X }, m.mood === 'polite');
  }
  const p5 = {
    id: '5.5', w: 480, h: H5, start: [240, G5], mix: [], song: 'title', boss: 1,
    build(P) { setup(P); Object.assign(P.my, { slots: [], crowd: [], lay: {}, all: 0, gx: 400, gy: G5, mood: 'polite' }); for (let y = H5 - 216; y > -216 * 2; y -= 216) P.back('ch5.page', 1, y); for (let y = 0; y < H5; y += 216) P.art('ch5.margin', 22, y); P.ground(0, G5, 480, 'ch5.x.none'); P.layers = { pencil: 1, blue: 0, red: 0, yellow: 0 }; P.boss('ch5.lastpage', 0, 0); },
    update(s) {
      const m = s.my, L = m.line; begin(s); hush(s); for (const q of m.slots) q.k = near(q.k, 1, .04);
      if (L) { const v = clamp((m.goal - L.y) * .06, -1.5, 1.5), y = Math.abs(m.goal - L.y) < .3 ? m.goal : L.y + v; L.vy = y - L.y; L.y = y; if (!L.got && Anya.on && Math.abs(Anya.y - L.y) < 3) { L.got = 1; delete L.one; } if (Anya.y > L.y + 40 && !s.lock) { Anya.x = 240; Anya.y = L.y - 2; Anya.vy = 0; } for (const q of m.crowd) if (++q.t === 1) { sfx('swap', q.c); const [x, dy] = seat(q.i); s.fx(x, L.y - dy - 20, { n: 10, c: q.c, v: 2.6, up: 1 }); Paint.blob(x, L.y - dy - 60, 54, q.c); } }
      // Серость держится рядом, на пустой стороне, и заглядывает
      const tx = m.fin ? 340 : L ? 446 : Anya.x > 250 ? 26 : 454, ty = Anya.y + (L ? 4 : 12); m.gx = lerpK(m.gx, tx, .035); m.gy = lerpK(m.gy, ty, .06); if (m.greyHop) m.greyHop = m.greyHop > 24 ? 0 : m.greyHop + 1; if (m.mood === 'curl') m.curl = Math.min(1, m.curl + .012); if (m.mood === 'pencil') m.fly = Math.min(1, m.fly + .02);
      if (m.slots.length >= 2 && !m.c1 && !s.cue) { m.c1 = 1; const c = s.find('cat').color; cue(s, [96, [['anya', CAT[c], { mood: 'happy' }]], 10, () => { m.mood = 'think'; }, 20, [['grey', 'Кот как кот.']]]); }
      if (m.slots.length >= 7 && !m.c2 && !s.cue) { m.c2 = 1; const c = mem('puddle'); cue(s, [100, [['anya', c ? POND[c] : 'Мы утонули на УАЗе и поехали дальше!', { mood: 'laugh' }]], 10, () => { m.mood = 'curious'; m.greyHop = 1; }, 24, [['grey', 'Погоди. Как это?', { pause: 20 }]]]); }
      if (m.ask > 0 && !s.cue && --m.ask === 0) { m.mood = 'curious'; m.greyHop = 1; cue(s, [16, [['grey', 'А дальше что было?', { pause: 24 }]]]); }
    },
    onMiss(c, aim, x, y, s) { const m = s.my, ph = s.boss.phase; if (s.boss.over || s.lock) return; if (ph === 3) { if (Math.abs(m.line.y - m.goal) < 20) lift(s, c); return; } writeOn(s, c); },
    onPaint(o, c, s) { if (s.boss.phase < 3 && !s.boss.over && !s.lock && o.k !== 0) writeOn(s, c); if (s.boss.phase === 3 && !s.boss.over && s.my.line && Math.abs(s.my.line.y - s.my.goal) < 20) lift(s, c); },
    world(g, s, ink) {
      const m = s.my; g.lineCap = 'round'; const top = s.camY - 24, rule = (x, y, w, k, c) => { if (y < top || y > top + VH + 40) return; const hue = ink || !c ? '#4a4858' : Paint.COL[c][0]; g.strokeStyle = hue; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= w * k; i += 6) g.lineTo(x + i, y + 2 + Math.sin(i * .21 + y) * .7); g.stroke(); g.lineWidth = 1.3; g.globalAlpha = .75; g.beginPath(); for (let i = 6; i < w * k - 6; i += 3) { const gap = Math.sin(i * .075 + y) > .82; if (gap) g.moveTo(x + i, y + 13); else g.lineTo(x + i, y + 13 + Math.sin(i * .9) * 2.6 + Math.sin(i * .37 + y) * 1.6); } g.stroke(); g.globalAlpha = 1; };
      rule(0, G5, 480, 1); for (const q of m.slots) rule(q.x, q.y, q.w, q.k, q.c); if (m.line) { rule(-6, m.line.y, 492, 1, 'yellow'); const u = Math.min(1, m.crowd.length / 6); if (u > 0) { rule(-6, m.line.y - 57, 440, u, 'red'); rule(-6, m.line.y - 111, 492, u, 'blue'); } }
    },
    draw(g, s) {
      const m = s.my, ph = s.boss.phase; if (m.line) for (const q of [...m.crowd].sort((a, b) => seat(b.i)[1] - seat(a.i)[1])) { if (q.t < 1) continue; const [x, dy] = seat(q.i); if (m.line.y - dy < s.camY) continue; const u = Math.min(1, q.t / 16), z = u < 1 ? u * (2.2 - 1.2 * u) : 1, kind = Things.kinds[q.k], im = Art.anim((kind.art || q.k) + '.' + q.c, frame + q.i * 9), air = kind.anchor === 'air', hop = Math.abs(Math.sin(frame / 15 + q.i)) * 3; g.save(); g.translate(x, m.line.y - dy - hop - (air ? 26 : 0)); if (z !== 1) g.scale(z, z); Paint.put(g, im, 0, 0, {}, false); g.restore(); }
      drawGrey(g, s); if (s.boss.over || s.lock || Talk.on || ph === 3) { if (ph === 3 && !s.lock && m.all < 4 && !s.cue && s.hint.t > 90) keys(g, Anya.x, Anya.y - 84); return; }
      const i = m.slots.length; if (i < ph * 4) { const p = slotAt(i); if (p.y >= Anya.y - 112) { g.save(); g.globalAlpha = .5 + .2 * Math.sin(frame / 12); g.strokeStyle = '#4a4858'; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(0, p.y + 2); g.lineTo(480, p.y + 2); g.stroke(); g.setLineDash([]); g.globalAlpha *= .55; Paint.put(g, Art.get(SLOTS[i]), p.x + (i % 2 ? 14 : -14), p.y, {}, true); g.restore(); } }
      if (i && !s.cue && Anya.y > m.slots[i - 1].y + 4 && (i >= ph * 4 || slotAt(i).y < Anya.y - 112)) pointer(g, slotAt(i - 1).x + (i % 2 ? 80 : -80), m.slots[i - 1].y - 14);
    },
    need: [],
    routes: Object.fromEntries([['синим', 'blue'], ['красным', 'red'], ['жёлтым', 'yellow']].map(([n, c]) => [n, [0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [['until', s => !s.cue && Anya.on, 500], ['go', i % 2 ? 222 : i ? 258 : 240], ['paint', c, 'u'], ['until', s => s.my.slots.length > i || s.boss.phase > 2, 60], ['climb5', i]]).flatMap(q => q[0] === 'climb5' ? [['wait', 30], ['until', s => !s.cue, 400], ['jump', q[1] % 2 ? 280 : 200], ['go', q[1] % 2 ? 280 : 200], ['until', () => Anya.on, 200]] : [q]).concat([['until', s => s.boss.phase === 3, 300], ...[1, 2, 3, 4].flatMap(k => [['until', s => !s.cue && Math.abs(s.my.line.y - s.my.goal) < 1, 400], ['paint', c, 'u'], ['wait', 100]]), ['until', () => false, 2400]])])),
  };
  Art.add('ch5.x.none', () => ({ w: 64, h: 8, ax: 0, ay: 0, col: Sketch.mk(128, 16), ink: [] })); // земля листа: видна только линейка
  const seat = i => i % 5 === 1 && i < 12 ? [26 + (i - 1) / 5 * 50, 0] : i % 2 ? [30 + (i >> 1) * 52, 57] : [36 + (i >> 1) * 52, 111];

  // ===================== 5.6. Звонок в дверь =====================
  const HX = 806;
  const STEPS = { tube: ['ch5.tube', 590, FLOOR + 1], diary: ['ch5.diary', 544, FLOOR], cat: ['ch5.cat', 878, FLOOR] };
  function next6(s, id) { const m = s.my, [k, x, y] = STEPS[id]; m.step = id; m.n = (m.n || 0) + 1; m.since = 0; s.lock = false; s.progress(); s.spawn(k, x, y, { id: 'use.' + id }); sfx('ok'); s.fx(x, FLOOR - 40, { n: 12, c: 'yellow', kind: 'star', v: 2, g: .02, life: 40 }); }
  const look = (s, ...a) => () => { for (let i = 0; i < a.length; i += 2) if (a[i] === 'anya') Anya.face = a[i + 1]; else s.cast[a[i]].face = a[i + 1]; };
  const G6 = { // что происходит после действия игрока
    tube(s) { const m = s.my, n = s.cast.nik, a = s.cast.alina, k = 'nik.' + suit(); return [() => { sfx('paper'); s.freeze(3); for (const [i, c] of COLS.entries()) { s.fx(590, 200, { n: 14, c, v: 4, up: 3.4, r: 2.6, life: 50 }); Paint.blob(520 + i * 110, 60 + i * 10, 90, c); } m.banner = .01; }, 60, () => { sfx('light'); }, stroll(s, 622, 1), walkTo(a, 786, 1.2, 'alina.walk', 'alina.wave'), () => { a.face = -1; }, look(s, 'nik', 1), 30, [['alina', 'А кто такой Али?', { mood: 'calm' }]], look(s, 'nik', 1), 20, [['nik', '«На» на обороте.', { pause: 40, mood: 'proud' }]], () => { m.flip = .01; sfx('page'); }, 70, () => { Anya.face = 1; }, [['anya', 'Так вот где мои цвета.', { mood: 'happy' }], ['nik', 'Я же краски мыл. Воду жалко стало.', { pause: 24 }]], 20, walkTo(n, 664, 3, k + '.run', k + '.idle'), look(s, 'nik', 1), 8, () => { m.box = s.t; sfx('land'); s.shake(2); K.puffs(s, 744, FLOOR - 2, 6, '#e8d0b0'); }, 46, // стул Никита ставит сам
      () => { m.box = 0; m.chair = 1; m.chairT = s.t; sfx('stamp'); s.shake(4); s.fx(744, 200, { n: 26, c: '#dc9c5c', kind: 'paper', v: 4, up: 3 }); s.fx(744, 190, { n: 14, c: 'yellow', kind: 'star', v: 3 }); jumpUp(n, 8); }, 34, walkTo(n, 606, 2, k + '.run', k + '.idle'), look(s, 'nik', 1), stroll(s, 658, 1), walkTo(a, 744, 1.2, 'alina.walk', 'alina.wave'), () => { a.sit = 1; a.face = -1; sfx('land'); }, 40, look(s, 'anya', 1), [['anya', 'А стул откуда?'], ['nik', 'Из счётчиков.', { pause: 45, mood: 'proud' }]], 60,
      () => { s.cast.nik.anim = 'scene.map'; Anya.face = -1; sfx('paper'); }, 40, [['nik', 'Поезд опаздывал. Мы шесть раз объехали станцию.', { mood: 'proud' }], ['anya', 'Ich verstehe nur Bahnhof.', { pause: 40, mood: 'calm' }], ['nik', 'О! «Вокзал»! Это я выучил!', { pause: 24, mood: 'wow' }]], () => { a.joy = 1; }, 60, () => { a.joy = 0; s.cast.nik.anim = 'nik.' + suit() + '.idle'; }, 20, walkTo(s.cast.nik, 584, 2.4, 'nik.' + suit() + '.run', 'nik.' + suit() + '.idle'), () => { sfx('land'); }, 14, () => next6(s, 'diary'), walkTo(s.cast.nik, 640, 1.6, 'nik.' + suit() + '.run', 'nik.' + suit() + '.idle'), look(s, 'nik', -1)]; },
    diary(s) { const m = s.my, n = s.cast.nik, a = s.cast.alina, c = s.cast.cat, k = 'nik.' + suit(); return [() => { walkTo(c, 700, 1.6, 'cat.walk', 'cat.sit')(); }, stroll(s, 576, -1), 10, () => { Anya.pose = 'anya.read'; m.page = 1; sfx('page'); }, 70, [['nik', 'Хотел картинки, нашёл это. Неделю искал на карте станцию Тее.', { mood: 'think' }]], () => { s.zoom(1.6, 610, 160, 90); }, 30, [['anya', 'Это чай.', { pause: 40, mood: 'touched' }], ['nik', 'Теперь знаю. А запятую я сам поставил. Вдруг без неё не сработает.', { mood: 'think' }], ['anya', 'Kommt. В самом конце.', { pause: 70, mood: 'touched' }]],
      () => { Anya.face = 1; n.face = 1; a.face = -1; m.page = 0; s.zoom(1.6, 722, 160, 70); }, 70, [['alina', 'Извини. Поезд опоздал.', { pause: 45, mood: 'touched' }]], 100, // тишина
      () => { s.zoom(1, 0, 0, 70); }, 50, () => { Anya.pose = null; }, 30, // подняла глаза от дневника: на часах десять
      [['anya', 'Уже десять. Вот и вечер кончился.', { mood: 'sad' }]], look(s, 'nik', -1), [['nik', 'Девять. Я утром час спрятал. На сейчас.', { pause: 40, mood: 'happy' }]], () => { m.back = 1; sfx('light'); return () => m.hour <= 9; }, () => { sfx('right'); s.fx(926, 60, { n: 16, c: 'yellow', kind: 'star', v: 2.4, g: .02, life: 50 }); }, 50,
      () => { n.mute = 1; s.nobars = false; s.zoom(1.8, 608, 160, 90); }, 100, [['anya', 'Ты помог.', { pause: 30, mood: 'touched' }]], 44, () => { n.mute = 0; }, 16, () => { n.mute = 1; }, 34, [['nik', '…Спагетти стынут.', { pause: 50, mood: 'wow' }]], 24, () => { n.mute = 0; s.nobars = true; s.zoom(1, 0, 0, 60); }, 60, // открыл рот, закрыл
      () => { c.anim = 'cat.walk'; }, walkTo(c, 850, 2.6, 'cat.walk', 'cat.sit'), () => { let ok = 0; m.glass = 'floor'; leap(c, 878, FLOOR - 25, 30, 26, () => { ok = 1; }); return () => ok; }, () => { sfx('land'); sfx('meow'); c.on = 0; next6(s, 'cat'); }]; },
    cat(s) { const m = s.my, n = s.cast.nik, k = 'nik.' + suit(); return [() => { sfx('purr'); s.cast.dog.end = 1; walkTo(s.cast.dog, 692, 1.8, 'dog.walk', 'dog.sit')(); }, stroll(s, 810, 1), () => { s.cast.alina.face = 1; sfx('land'); }, 30, [['cat', 'Чемодан подо мной. Значит, мой.', { mood: 'happy' }], ['anya', 'А Алина?'], ['cat', 'Она при чемодане. Остаётся.', { pause: 45 }]], () => { s.cast.alina.joy = 1; }, 50, () => { s.cast.alina.joy = 0; }, [['alina', 'Тогда читай.', { pause: 40, mood: 'touched' }]], 20, () => { Anya.face = -1; Anya.pose = 'anya.read'; m.end = 1; m.shut = 1; sfx('land'); s.zoom(1.3, 740, 150, 160); }, walkTo(n, 636, 1.6, k + '.run', k + '.idle'), look(s, 'nik', 1), 200, leaveNow(s)]; },
  };
  const p6 = {
    id: '5.6', w: 960, start: [262, FLOOR], mix: [],
    build(P) {
      Sound.stop(1.2); setup(P); Object.assign(P.my, { st: 'phone', dark: 1, open: 0, warm: 0, banner: 0, flip: 0, hour: 10, since: 0 }); room(P, 1); Paint.blob(TABLE, 160, 120, mem('dog', 'yellow'), { t: 1 }); P.safe(560); P.layers = { pencil: 1, blue: 1, red: 1, yellow: 1 };
      actor(P, 'nik', 672, FLOOR, 'nik.think', { face: -1, draw: (g, a, im) => Paint.put(g, a.mute ? Art.get('ch5.x.shy.' + suit()) : im, a.x, a.y - a.hop, { flip: a.face < 0 }, false) }); actor(P, 'dog', 330, FLOOR + 2, 'dog.sit', { sh: 13 }); actor(P, 'cat', 630, FLOOR + 1, 'cat.sit', { sh: 10 }); actor(P, 'sloth', 704, 178, 'sloth.sleep', { still: 1, face: 1 }); actor(P, 'alina', 850, FLOOR, 'alina.bag', { on: 0, face: -1 });
    },
    update(s) {
      const m = s.my, a = Anya, c = s.cast; begin(s); m.since++; if (m.st === 'phone' && s.lock) s.hint.t++;
      if (s.t === 2) { s.lock = true; cue(s, [() => { Anya.face = -1; }, 50, [['alina', 'Ну что, есть рассказ?'], ['anya', 'Есть. Конца нет. Надо, чтобы кто-нибудь пришёл.', { mood: 'calm' }]], 14, ring, 40, [['anya', 'Не обращай внимания, он сам.', { mood: 'grump' }]], 22, ring, 30, () => { sfx('phoneBad', .15); sfx('doorbell', 'phone'); }, 34, [['anya', '…Алин. У тебя тоже звонят?', { pause: 40, mood: 'shock' }], ['alina', 'Нет, Ань. Это я звоню.', { pause: 50, mood: 'touched' }]], 24, () => { Anya.face = 1; }, 36, () => { m.st = 'walk'; m.since = 0; s.lock = false; }]); }
      if (m.st === 'walk') { // тишина: только шаги. Все смотрят то на Аню, то на дверь
        const d = c.dog; if (a.x > 380 && d.x === 330) { walkTo(d, 752, 3, 'dog.walk', 'dog.happy')(); d.end = 1; } c.nik.face = a.x < c.nik.x ? -1 : 1; c.cat.face = c.nik.face; if (m.since % 780 === 720) ring();
        if (atDoor() && act()) { m.st = 'door'; s.lock = true; open6(s); } }
      if (m.open) { m.warm = near(m.warm, 1, .012); m.dark = near(m.dark, 0, .03); } if (m.banner) m.banner = near(m.banner, 1, .025); if (m.flip) m.flip = near(m.flip, 1, .02); if (m.back) m.hour = near(m.hour, 9, .016);
      if (m.hug) { m.hug++; if (m.hug % 46 === 20) K.part(s, 'heart', HX + K.R(-16, 16), FLOOR - 62, { vy: -.42, vx: K.R(-.25, .25), life: 110, r: 4, c: '#f2708c' }); }
      if (m.step) { const o = s.find('use.' + m.step); if (o && !s.lock && !s.cue && (o.color || Math.abs(a.x - o.x) < 34 && (hit.u || hit.ok))) { const id = m.step; m.step = ''; o.nopaint = 1; s.lock = true; cue(s, G6[id](s)); } }
      if (m.open && !s.still) { s.cam = lerpK(s.cam, 480, .08); if (Math.abs(s.cam - 480) < .3) { s.cam = 480; s.still = 1; } } if (s.still && a.x < 492) { a.x = 492; a.vx = Math.max(0, a.vx); }
    },
    world(g, s, ink) {
      const m = s.my; table(g, s, 7); Paint.put(g, Art.get('ch5.phone'), TABLE + 60, 178); Paint.put(g, Art.get('ch5.spaghetti'), 404, 157); Paint.put(g, Art.get('ch5.pendant'), 236, 0);
      if (m.warm) glowIn(g, 'ch5.warm', 480, 0, m.warm, ink); if (m.banner) { const k = ease(m.banner), f = m.flip, z = f ? Math.abs(Math.cos(f * Math.PI)) : 1; g.save(); g.translate(650, 12 - (1 - k) * 20); g.scale(k, Math.max(.06, z) * (.3 + .7 * k)); Paint.put(g, Art.get(f > .5 ? 'ch5.banner.na' : 'ch5.banner'), 0, 0); g.restore(); }
      door(g, m.open && !m.shut); if (m.open) { if (!m.shut) glowIn(g, 'ch5.light.door', DOOR, 224, Math.min(1, m.warm * 4), ink); Paint.put(g, Art.get(m.warm > .5 ? 'ch5.garland.on' : 'ch5.garland'), 798, 4); }
      if (m.chair) { const u = Math.min(1, (s.t - m.chairT) / 16); g.save(); g.translate(744, FLOOR); g.scale(1, u * (2.2 - 1.2 * u)); Paint.put(g, Art.get('ch5.chair'), 0, 0, { flip: s.cast.alina.sit ? s.cast.alina.face < 0 : true }); g.restore(); }
      if (m.box) { const u = Math.min(1, (s.t - m.box) / 10); Paint.put(g, Art.get('ch5.box'), 744, FLOOR + 1 - (1 - u) * 26); }
      if (m.case) { const u = Math.min(1, (s.t - m.case) / 34), z = .44 + .26 * ease(clamp((s.t - m.case - 60) / 380, 0, 1)); Paint.put(g, Art.get('ch5.suitcase'), lerp(842, 878, ease(u)), 227, { s: z }); Paint.put(g, Art.get('ch5.glass'), m.glass ? 902 : 878, m.glass ? 227 : 227 - 42 * z, { s: .8 }); }
      if (m.open) Paint.put(g, Art.get('ch5.clock'), 926, 62);
    },
    draw(g, s) {
      const m = s.my, c = s.cast; if (!m.open) { dark(g, m.dark * .9); if (m.st !== 'phone') { const k = .55 + .15 * Math.sin(frame / 16); if (m.st !== 'door') glow(g, DOOR, 224, k * .8); g.fillStyle = `rgba(255,232,150,${k + .2})`; g.fillRect(DOOR - 34, 221, 68, 3); } glow(g, TABLE, 120, .5); } else if (m.dark > 0) dark(g, m.dark * .9);
      if (m.open && m.warm > .2) { const h = m.hour, v = !!(s.find('use.clock') && !s.find('use.clock').color); Paint.put(g, Art.get('ch5.clock.h'), 926, 62, { rot: h / 12 * Math.PI * 2 }, v); Paint.put(g, Art.get('ch5.clock.m'), 926, 62, { rot: (h % 1) * Math.PI * 2 }, v); }
      if (m.end) glow(g, 780, 150, .5);
      if (m.brush) { const q = Math.min(s.t - m.brush, 40), y = q < 22 ? lerp(FLOOR - 30, FLOOR - 2, (q / 22) ** 2) : FLOOR - 2 - Math.sin((q - 22) / 18 * Math.PI) * 5; g.save(); g.translate(798 + q * .16, y); g.rotate(q < 22 ? 1.2 + q * .2 : 5.6 + (q - 22) * .038); g.scale(1.1, 1.1); for (const [k, x, w, h] of [['#1c1420', -12, 25, 5], ['#c87838', -11, 14, 3], ['#e8c860', 3, 3, 3], ['#f4e4c4', 6, 6, 3]]) { g.fillStyle = k; g.fillRect(x, -h / 2, w, h); } g.restore(); } // кисть выпала из рук
      drawCast(g, s, ['sloth', 'cat', 'nik', 'dog']); const a = c.alina; if (a.on && !m.hug) drawAlina(g, a); if (a.on && a.glass) Paint.put(g, Art.get('ch5.glass'), a.x - 17, FLOOR - 24, { s: .8 }, false);
      if (m.hug) { Paint.put(g, Art.anim('scene.hug', frame), HX, FLOOR + 1, {}, false); }
      if (m.st === 'walk') { if (atDoor()) button(g, 'Открыть', DOOR, 50); else if (m.since > 360) aimAt(g, s, DOOR, 74); }
      if (m.step && !s.lock && !Talk.on) { const o = s.find('use.' + m.step); if (o) { const y = { tube: 176, diary: 132, cat: 152 }[m.step]; pointer(g, o.x, y); } }
    },
    over(g, s) {
      const m = s.my;
      if (m.page) { panel(g, 44, 229, 392, 38, { fill: '#fffaf0' }); const A = 'Ich wünsche mir', B = ' dass Alina zum Tee kommt', z = 15, w = Type.width(A, z), w2 = Type.width(',', z), x = 240 - (w + w2 + Type.width(B, z)) / 2; text(g, A, x, 233, '#2c3a78', { size: z }); text(g, ',', x + w, 231, '#d4202c', { size: z + 6 }); text(g, B, x + w + w2 + 1, 233, '#2c3a78', { size: z }); text(g, '«Хочу, чтобы Алина зашла на чай»', 240, 252, '#6a6678', { size: 11, align: 'center' }); }
    },
    need: s => s.my.step ? ['use.' + s.my.step] : [],
    routes: Object.fromEntries(COLS.map(c => [{ blue: 'синим', red: 'красным', yellow: 'жёлтым' }[c], [['until', s => s.my.st !== 'phone', 900], ['go', 826], ['hold', 'u', 6], ['until', s => s.my.n >= 1 && !s.lock, 2600], ['go', 640], ['paint', c, 'f', 'use.tube'], ['until', s => s.my.n >= 2 && !s.lock && !s.cue, 3600], ['go', 596], ['paint', c, 'f', 'use.diary'], ['until', s => s.my.n >= 3 && !s.lock && !s.cue, 3600], ['go', 820], ['go', 834], ['paint', c, 'f', 'use.cat'], ['until', () => false, 1800]]])),
  };
  const glowIn = (g, id, x, y, k, ink) => { if (ink) return; g.save(); g.globalAlpha *= k; Paint.put(g, Art.get(id), x, y); g.restore(); };
  function drawAlina(g, a) {
    const f = { flip: a.face < 0 }; if (a.sit) { Paint.put(g, Art.anim('alina.sit.' + (a.joy ? 'laugh' : 'look'), frame), a.x, FLOOR, f, false); return; }
    g.fillStyle = 'rgba(40,30,56,.22)'; g.beginPath(); g.ellipse(a.x, a.y + .5, 15, 2.6, 0, 0, 7); g.fill(); Paint.put(g, /walk/.test(a.anim) ? Art.run(a.anim, a.way) : Art.anim(a.anim, frame), a.x, a.y - a.hop, f, false);
  }
  function open6(s) {
    const m = s.my, a = s.cast.alina, d = s.cast.dog, n = s.cast.nik, col = suit();
    cue(s, [() => { s.letterbox(true); }, stroll(s, 786, 1), () => { s.zoom(1.25, 806, 150, 80); }, 80, () => { // здесь и вступает музыка
      m.open = 1; a.on = 1; a.glass = 1; n.anim = 'nik.' + col + '.idle'; Sound.play('finale', true); sfx('stamp'); Anya.pose = 'anya.shock'; Paint.blob(DOOR, 130, 300, 'yellow', { kind: 'splash', t: 90 }); s.fx(DOOR, 140, { n: 26, c: 'yellow', kind: 'star', v: 3, g: .01, life: 80 }); }, 26, () => { Paint.blob(600, 120, 240, 'red', { t: 80 }); Paint.blob(920, 90, 170, 'blue', { t: 70 }); }, 34, () => { s.zoom(1.5, 806, 165, 190); }, 26, () => { jumpUp(d, 16, 3); d.anim = 'dog.happy'; sfx('bark'); }, 24, [['dog', 'ТЫ ВЕРНУЛАСЬ!', { mood: 'happy' }]],
    144, [['anya', 'Ты же в Вологде.', { pause: 20, mood: 'touched' }]], () => { m.brush = s.t; }, 22, () => { sfx('land'); }, 20, [['alina', 'Вышла за чаем.', { pause: 45, mood: 'touched' }]], 40, () => { a.glass = 0; a.anim = 'alina.walk'; m.case = s.t; sfx('land'); }, walkTo(a, 824, .9, 'alina.walk', 'alina.wave'), () => { s.hero = false; m.hug = 1; s.zoom(2, HX, 188, 260); }, 400, () => { m.hug = 0; m.brush = 0; Anya.pose = null; s.hero = true; a.x = 830; a.anim = 'alina.wave'; Anya.x = 786; Anya.face = 1; s.zoom(1, 0, 0, 90); s.letterbox(false); s.nobars = true; /* наверху плакат, часы и гирлянда: полосы их закрывали */ walkTo(d, 742, 1, 'dog.walk', 'dog.sit')(); }, 70, () => { s.cast.sloth.anim = 'sloth.eye'; sfx('sloth'); }, 40, [['sloth', '…Алина!', { pause: 30, mood: 'eye' }]], look(s, 'nik', 1), 24, [['nik', 'Спасибо. Очень вовремя.', { pause: 40, mood: 'happy' }]], 30, () => { a.anim = 'alina.kiss'; }, 20, () => { a.anim = 'alina.wave'; jumpUp(n, 6); }, 24,
    [col === 'blue' ? ['alina', 'Моряк? Никита, я поездом.', { mood: 'happy' }] : col === 'red' ? ['alina', 'Супергерой! Наконец-то. Вторая сумка внизу.', { mood: 'happy' }] : ['alina', 'Ой, какая люстра! А, это Никита.', { mood: 'happy' }]], 24, walkTo(d, 826, 2, 'dog.walk', 'dog.sit'), () => { d.face = -1; }, () => next6(s, 'tube')]);
  }

  Chapters.add(5, { title: 'Дорога домой', art: ['ch5.*', 'ch4.tube', 'ch4.firefly', 'items.pasta', 'dog', 'cat', 'nik', 'sloth', 'alina', 'book', 'bust', 'clerk', 'stamp', 'coat', 'stump', 'puddle', 'kettle', 'flower', 'printer', 'door', 'cloud', 'anya.read', 'anya.book', 'anya.shock', 'scene.hug', 'scene.map'], pages: [p1, p2, p3, p4, p5, p6] });
})();
