// Диалоги. Листает только игрок: первое нажатие дописывает строку, второе листает. Пока Talk.on, мир стоит.
//   Talk.say([[кто, строка, { pause, mood }?], …], then); Talk.once(ключ, строки, then) — один раз за игру;
//   Talk.bark(кто, строка, { x, y } | предмет) — выкрик над героем, игру не останавливает, не больше двух сразу.
const WHO = (() => {
  // mood → кадр портрета из SHEETS.faces; первый в списке — по умолчанию
  const M = {
    anya: { calm: 'calm', happy: 'happy', laugh: 'laugh', angry: 'angry', grump: 'grump', shock: 'shock', wow: 'shock', panic: 'panic', touched: 'touched', proud: 'triumph', triumph: 'triumph', pain: 'pain', sad: 'sad' },
    nik: { calm: 'smile', smile: 'smile', happy: 'laugh', laugh: 'laugh', proud: 'laugh', think: 'think', wow: 'wow', shock: 'wow', panic: 'wow', pain: 'pain', sad: 'pain', sing: 'sing', dream: 'dream', touched: 'dream' },
    alina: { calm: 'calm', happy: 'happy', laugh: 'happy', kiss: 'kiss', touched: 'touched', proud: 'happy' }, cat: { calm: 'calm', happy: 'happy', proud: 'happy', sleep: 'sleep', wow: 'wow', shock: 'wow' }, dog: { calm: 'happy', happy: 'happy', sad: 'calm', sleep: 'sleep' },
    prof: { calm: 'calm', angry: 'angry', strict: 'strict', smile: 'smile', happy: 'smile' }, chief: { calm: 'calm', angry: 'angry', shock: 'shock', sly: 'sly', smile: 'smile', happy: 'smile', lost: 'lost' }, deputy: { calm: 'calm', wink: 'wink', worry: 'worry', shock: 'shock', happy: 'wink' }, sloth: { calm: 'sleep', sleep: 'sleep', eye: 'eye', wow: 'eye' },
    grey: { calm: 'calm', shock: 'shock', wow: 'shock', happy: 'happy' }, clerk: { calm: 'calm', shock: 'shock', wow: 'shock' },
  };
  const sheetFace = who => (g, x, y, t, mood = 'calm') => { const m = M[who]; let k = m[mood] || Object.values(m)[0]; if (who === 'anya' && k === 'calm' && t % 190 < 7) k = 'blink'; if (!Art.face(g, who + '.' + k, x, y)) blank(g, x, y, who); };
  function blank(g, x, y, who) { text(g, (W[who].name || '?')[0], x + 28, y + 14, W[who].color, { size: 30, face: 'russo', align: 'center' }); }
  function bust(g, x, y) { g.fillStyle = '#d8d4c8'; g.beginPath(); g.arc(x + 28, y + 24, 16, 0, 7); g.fill(); g.fillRect(x + 20, y + 36, 16, 10); g.fillStyle = '#b8b2a4'; g.fillRect(x + 10, y + 46, 36, 10); g.fillStyle = '#8a8478'; g.fillRect(x + 20, y + 22, 4, 2); g.fillRect(x + 32, y + 22, 4, 2); g.fillRect(x + 24, y + 32, 8, 2); g.fillStyle = '#ece8dc'; g.fillRect(x + 16, y + 10, 24, 6); }
  const W = {
    anya: { name: 'Аня', color: '#c2566a' }, nik: { name: 'Никита', color: '#3f74c8' }, alina: { name: 'Алина', color: '#2f8a72' }, cat: { name: 'Кот', color: '#a06a3c' }, dog: { name: 'Пёс', color: '#4e4a62' },
    prof: { name: 'Преподавательница', color: '#7a3a80' }, chief: { name: 'Начальница', color: '#a02c44' }, deputy: { name: 'Зам', color: '#2f6a50' }, clerk: { name: 'Клерк', color: '#66708c' }, sloth: { name: 'Ленивец', color: '#8a6438' },
    grey: { name: 'Серость', color: '#6a6a78' }, bust: { name: 'Бюст', color: '#8a8272', face: bust }, me: { name: '', color: '#4a4658' },
  };
  for (const k in W) if (!W[k].face && k !== 'me') W[k].face = sheetFace(k); return W;
})();

const Talk = (() => {
  const SIZE = 15, LH = 19, WIDE = 380, ME = 436; let q = [], then = null, n = 0, t = 0, barks = [], late = [], ready = false, wait = 0, crew = [];
  const lines = (who, s) => wrap(s, who === 'me' ? ME : WIDE, SIZE);
  function say(list, f) { const was = q.length; for (const [who, s, o] of list) { const ls = lines(who, s); if (ls.length > 3) console.error('реплика длиннее трёх строк: ' + s); q.push({ who, s, o: o || {}, ls }); } if (f) { const p = then; then = p ? () => { p(); f(); } : f; } crew = [...(was ? crew : []), ...list.map(l => l[0])]; if (!was && q.length) { ready = !(typeof Play !== 'undefined' && scene === Play); wait = 0; open(); } }
  function open() { n = 0; t = -Math.min(60, q[0].o.pause || 0); }
  function once(key, list, f) { if (Save.data.seen[key]) { if (f) f(); return 0; } /* не false: зона с return Talk.once(…) всё равно снимается */ Save.data.seen[key] = 1; say(list, f); return true; }
  function update() {
    if (!ready) { if (Play.stage(wait++, crew)) return; ready = true; } // Аня приземляется и поворачивается к собеседнику, лист успевает лечь
    const d = q[0], len = d.s.length; t++; if (t <= 0) return; // тишина перед шуткой: пропустить нельзя
    if (n < len) { n = Math.min(len, n + .85); if (t % 4 === 1) Sound.sfx.type(d.who); }
    if (hit.ok || hit.j || hit.blue || hit.red || hit.yellow) { if (n < len) n = len; else { q.shift(); if (q.length) open(); else { const f = then; then = null; for (const k in hit) delete hit[k]; if (f) f(); } } }
  }
  function draw(g) {
    if (!q.length || !ready) return; const d = q[0], w = WHO[d.who] || WHO.me, me = d.who === 'me' || !w.face, x = 10, y = 8, h = me ? 22 + d.ls.length * LH : 76, tx = me ? 22 : 82;
    panel(g, x, y, 460, h); if (!me) { g.save(); g.fillStyle = '#fffdf4'; g.fillRect(16, y + 10, 56, 56); g.globalAlpha = .2; g.fillStyle = w.color; g.fillRect(16, y + 10, 56, 56); g.globalAlpha = 1; g.beginPath(); g.rect(16, y + 10, 56, 56); g.clip(); w.face(g, 16, y + 10, t + 60, d.o.mood); g.restore(); g.strokeStyle = w.color; g.lineWidth = 2; g.strokeRect(16, y + 10, 56, 56); text(g, w.name, tx, y + 4, w.color, { size: 11 }); }
    if (t <= 0) return; let from = 0; d.ls.forEach((l, i) => { const k = Math.max(0, Math.floor(n) - from); if (k) text(g, l.slice(0, k), tx, y + (me ? 11 : 18) + i * LH, '#2c2838', { size: SIZE }); from += l.length + 1; });
    if (n >= d.s.length) { const b = Math.sin(t / 9) * 1.5; g.fillStyle = w.color; g.beginPath(); g.moveTo(453, y + h - 12 + b); g.lineTo(463, y + h - 12 + b); g.lineTo(458, y + h - 5 + b); g.fill(); }
  }
  // Выкрики живут в мире: обновляет и рисует их страница
  function bark(who, s, at = {}) {
    if (!s) return; if (typeof Play !== 'undefined' && scene === Play && Play.quiet) { late = late.filter(b => b[0] !== who); late.push([who, s, at]); return; } // лист только что лёг: скажем чуть позже
    barks = barks.filter(b => { if (b.at.low && !at.low && b.t < 50) delete Save.data.seen[b.at.low]; return b.who !== who && !b.at.low; }); // at.low — шутка про смесь: уступает место любой другой реплике, недосказанную услышим потом
    while (barks.length > 1) barks.shift(); const ls = wrap(s, 132, 11);
    barks.push({ who, s, ls, at, x: at.x || 0, y: at.y || 0, up: at.up ?? (typeof Anya !== 'undefined' && at === Anya ? 60 : at.h || 0), w: Math.max(...ls.map(l => Type.width(l, 11))) + 12, t: 0, life: clamp(60 + s.length * 1.7, 80, 140) });
  }
  function stepBarks() { if (late.length && !Play.quiet) { const L = late; late = []; for (const b of L) bark(...b); } for (const b of barks) { b.t++; if (b.at.x !== undefined) { b.x = b.at.x; b.y = b.at.y; } } barks = barks.filter(b => b.t < b.life); }
  function drawBarks(g, cam, camY, V = { k: 1, x: 0, y: 0 }) { // экранные координаты
    const top = q.length && ready ? 90 : 4, put = [], S = typeof Play !== 'undefined' && Play.s, hero = S && S.hero, SX = x => (x - cam - V.x) * V.k, SY = y => (y - camY - V.y) * V.k, ax = hero ? SX(Anya.x) : 0, ay = hero ? SY(Anya.y) : 0, tall = 64 * V.k; // V — наезд камеры: место увеличено, буквы нет
    for (const b of barks) { // выше говорящего и выше головы Ани; нет места сверху — рядом с Аней; друг на друга не ложатся
      const h = b.ls.length * 13 + 7, k = Math.min(1, b.t / 7, (b.life - b.t) / 8), pop = k * (2 - k), W2 = b.w / 2, sx = SX(b.x); let x = clamp(sx, W2 + 4, VW - W2 - 4), y = SY(b.y - b.up) - 8;
      const nearA = hero && Math.abs(ax - x) < W2 + 16; if (nearA) y = Math.min(y, ay - tall - 4); y = clamp(y, top + h, VH - 8);
      if (hero && Math.abs(ax - x) < W2 + 16 && y > ay - tall && y - h < ay) { const side = ax > VW / 2 ? -1 : 1; x = clamp(ax + side * (W2 + 20), W2 + 4, VW - W2 - 4); }
      const goal = [x - sx, y + camY]; b.ox = b.ox === undefined ? goal[0] : b.ox + (goal[0] - b.ox) * .2; b.oy = b.oy === undefined ? goal[1] : b.oy + (goal[1] - b.oy) * .2; x = clamp(sx + b.ox, W2 + 4, VW - W2 - 4); y = clamp(b.oy - camY, top + h, VH - 8);
      for (let n = 0; n < 2; n++) {
        for (const p of put) if (Math.abs(p.x - x) < (p.w + b.w) / 2 + 4 && y > p.y - p.h - 8 && y - h < p.y + 8) y = p.y - p.h - 8 >= top + h ? p.y - p.h - 8 : p.y + h + 10;
        if (!hero || Math.abs(ax - x) >= W2 + 14 * V.k || y <= ay - tall || y - h >= ay) continue; // Аня закрывает буквы: ближайшее свободное место вверху или сбоку, не за краем
        const g = W2 + 15 * V.k, C = [[x, ay - tall - 2], [ax - g, y], [ax + g, y]].filter(([u, v]) => v >= top + h && u >= W2 + 4 && u <= VW - W2 - 4); if (!C.length) continue;
        const [u, v] = C.reduce((p, q) => Math.hypot(q[0] - x, q[1] - y) < Math.hypot(p[0] - x, p[1] - y) ? q : p); x = u; y = v; b.ox = x - sx; b.oy = y + camY;
      }
      put.push({ x, y, w: b.w, h }); b.box = [x - W2, y - h, b.w, h + 7]; const tx = clamp(sx - x, -W2 + 10, W2 - 10);
      g.save(); g.translate(x, y); g.scale(pop, pop); g.fillStyle = '#fffdf4'; g.strokeStyle = (WHO[b.who] || WHO.me).color; g.lineWidth = 1.5;
      g.beginPath(); g.roundRect(-b.w / 2, -h, b.w, h, 6); g.fill(); g.stroke(); g.beginPath(); g.moveTo(tx - 4, -1.2); g.lineTo(tx, 6); g.lineTo(tx + 4, -1.2); g.fill(); g.beginPath(); g.moveTo(tx - 4, 0); g.lineTo(tx, 6); g.lineTo(tx + 4, 0); g.stroke();
      b.ls.forEach((l, i) => text(g, l, 0, -h + 3 + i * 13, '#2c2838', { size: 11, align: 'center' })); g.restore();
    }
  }
  return { say, once, bark, update, draw, stepBarks, drawBarks, lines, SIZE, clear() { q = []; then = null; barks = []; late = []; }, get on() { return q.length > 0; }, get shown() { return q.length > 0 && ready; }, get crew() { return q.length ? crew : []; }, get line() { return q[0] || null; }, get barks() { return barks; },
    covers(x, y, w, h) { return barks.some(b => b.box && b.box[0] < x + w && b.box[0] + b.box[2] > x && b.box[1] < y + h && b.box[1] + b.box[3] > y); } }; // лежит ли пузырь на этом месте экрана: подсказка главы уступает
})();
