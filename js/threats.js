// Угрозы и боссы. У босса нет здоровья: фаза кончается, когда игрок изменил сцену рисованием (next → true).
//   Threats.add({ x, y, w, h (левый верх), warn: 40, live: 60, hit: 'hurt'|'wipe'|'push', vx, vy, draw(c, t, s), wait(t, s), step(t, s), end(t, s) }) → t
//   Threats.pen({ path: [[x, y], …], warn: 72, speed: 6, r: 15, onWipe(o, s) })   красная ручка: пунктир, затем стирает краску на линии
//   Threats.grey({ x, y, speed: .7, r: 26, onEat(o, t, s) })                        серость ползёт к самому яркому
//   t.st: 'warn' | 'live'; t.t — тики в этом состоянии; t.dead = 1 — убрать. s.slow замедляет время угроз.
const Threats = (() => {
  let list = [], uid = 0; const hits = (t, a) => a.x + 7 > t.x && a.x - 7 < t.x + t.w && a.y > t.y && a.y - a.h + 6 < t.y + t.h, over = (b, t) => b.x < t.x + t.w && b.x + b.w > t.x && b.y < t.y + t.h && b.y + b.h > t.y;
  function add(o) { const t = { x: 0, y: 0, w: 20, h: 20, live: 60, hit: 'hurt', vx: 0, vy: 0, ...o, warn: Math.max(40, o.warn || 40), id: ++uid, t: 0, st: 'warn', acc: 0 }; list.push(t); return t; }
  function step(t, s) {
    t.t++; if (t.st === 'warn') { if (t.t < t.warn) { if (t.wait) t.wait(t, s); return; } t.st = 'live'; t.t = 0; }
    t.x += t.vx; t.y += t.vy; if (t.step) t.step(t, s); if (t.dead) return; if (t.t >= t.live) { t.dead = 1; if (t.end) t.end(t, s); return; }
    if (s.hero && hits(t, Anya)) { if (t.hit === 'hurt') Anya.hurt(t.x + t.w / 2); else if (t.hit === 'push') Things.push(s, Anya, (Anya.x < t.x + t.w / 2 ? -1 : 1) * (t.pow || 3.4), -2.6); }
    if (t.hit === 'wipe') for (const o of s.things) if (o.color && over(Things.box(o), t)) Things.wipe(o, t.by || 'pen');
  }
  function update(s) { for (const t of [...list]) { t.acc += s.slow; while (t.acc >= 1 && !t.dead) { t.acc--; step(t, s); } } list = list.filter(t => !t.dead); }
  function draw(g, s) {
    for (const t of list) { g.save(); if (t.draw) t.draw(g, t, s); else { g.strokeStyle = '#d4202c'; g.lineWidth = 2; if (t.st === 'warn') { g.setLineDash([5, 4]); g.lineDashOffset = -t.t * .5; g.globalAlpha = .5 + .5 * Math.sin(t.t * .3); } else { g.fillStyle = 'rgba(212,32,44,.35)'; g.fillRect(t.x, t.y, t.w, t.h); } g.strokeRect(t.x, t.y, t.w, t.h); } g.restore(); }
  }
  // --- Красная ручка ---
  function pen(o) {
    const P = o.path, seg = [], r = o.r || 15, v = o.speed || 6, done = {}; let len = 0, last = -99; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push([len, l, P[i - 1], P[i]]); len += l; }
    const at = d => { d = clamp(d, 0, len); for (const [a, l, p, q] of seg) if (d <= a + l) { const k = l ? (d - a) / l : 0; return [lerp(p[0], q[0], k), lerp(p[1], q[1], k)]; } return P[P.length - 1]; };
    const line = (g, d) => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (const [a, l, p, q] of seg) { if (d <= a) break; const k = Math.min(1, (d - a) / l); g.lineTo(lerp(p[0], q[0], k), lerp(p[1], q[1], k)); } g.stroke(); };
    return add({ ...o, warn: o.warn || 72, live: Math.ceil(len / v) + 2, hit: o.hit === undefined ? 'hurt' : o.hit, x: P[0][0], y: P[0][1], w: r * 1.6, h: r * 1.6, pen: 1, len, at, wait(t) { if (t.t === 1) Sound.sfx.paper(); },
      step(t, s) {
        const d = t.t * v, [x, y] = at(d); t.x = x - t.w / 2; t.y = y - t.h / 2; if (d - last > r * 1.3) { last = d; Paint.blob(x, y, r, 'pen', { e: 1, kind: 'dab', t: 10 }); }
        for (const q of s.things) { if (!q.color || done[q.id]) continue; const b = Things.box(q); if (b.x - 4 > x || b.x + b.w + 4 < x || b.y - 6 > y || b.y + b.h + 6 < y) continue; done[q.id] = 1; const held = q.locked, was = q.color; if (q.word && !held) q.shown = 1; const ok = Things.wipe(q, 'pen'); if (held) { Sound.sfx.right(); s.fx(q.x, b.y, { n: 10, c: was, kind: 'star', v: 2 }); } else if (ok) { Sound.sfx.wrong(); if (o.onWipe) o.onWipe(q, s); } }
      },
      draw(g, t) {
        const live = t.st === 'live', d = live ? t.t * v : 0, k = t.t / t.warn; g.lineCap = 'round'; g.strokeStyle = '#d4202c'; if (live) { g.lineWidth = 3.5; line(g, d); } else { g.lineWidth = 2; g.setLineDash([7, 6]); g.lineDashOffset = -t.t * .6; g.globalAlpha = .5 + .4 * Math.sin(t.t * (.15 + k * .3)); line(g, len * Math.min(1, k * 1.6)); g.setLineDash([]); g.globalAlpha = 1; }
        const [x, y] = at(d); g.translate(x, y); g.rotate(-.75 + (live ? Math.sin(t.t) * .08 : Math.sin(t.t * .2) * .05)); nib(g);
      } });
  }
  function nib(g) { // остриё в (0, 0), ручка уходит вправо; крупно: это персонаж
    g.lineWidth = 1.5; g.strokeStyle = '#3a0810'; g.lineJoin = 'round'; const f = (col, ...a) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); g.closePath(); g.fill(); g.stroke(); };
    f('#f4d9a0', 0, 0, 16, -6, 16, 6); f('#a81528', 16, -7, 96, -9, 96, 9, 16, 7); f('#e8404c', 16, -7, 96, -9, 96, -2, 16, -2); f('#e9c46a', 60, -9.5, 66, -9.5, 66, 9.5, 60, 9.5); f('#6a0f1c', 96, -8, 108, -6, 108, 6, 96, 8); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(22, -5.5, 34, 1.6);
  }
  // --- Серость ---
  function grey(o = {}) {
    const r = o.r || 26, v = o.speed || .7, wob = (g, n, f) => { g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(...f(i)); };
    return add({ ...o, w: r * 1.5, h: r * 1.5, px: o.x || 0, py: o.y || 120, x: (o.x || 0) - r * .75, y: (o.y || 120) - r * .75, warn: o.warn || 60, live: o.live || 1e9, hit: o.hit === undefined ? 'hurt' : o.hit, grey: 1,
      step(t, s) {
        const q = Things.brightest(s), b = q && Things.box(q), tx = b ? b.x + b.w / 2 : Anya.x, ty = b ? b.y + b.h / 2 : Anya.y - 30, d = Math.hypot(tx - t.px, ty - t.py) || 1, k = Math.min(v, d) / d; t.px += (tx - t.px) * k; t.py += (ty - t.py) * k; t.aim = q || Anya;
        if (q && d < r * .7) { Things.wipe(q, 'grey'); Sound.sfx.wrong(); if (o.onEat) o.onEat(q, t, s); } if (t.t % 26 === 1) Paint.blob(t.px, t.py, r * 1.05, 'grey', { e: 1, kind: 'dab', t: 22 }); t.x = t.px - t.w / 2; t.y = t.py - t.h / 2; if (o.step) o.step(t, s);
      },
      draw(g, t) {
        const x = t.px, y = t.py, j = Math.floor(t.t / 7); g.globalAlpha = t.st === 'warn' ? t.t / t.warn : 1; g.fillStyle = 'rgba(120,120,134,.55)'; wob(g, 25, i => { const q = i / 24 * 6.283, m = r * (.92 + .13 * Math.sin(q * 5 + t.t * .07) + .07 * Math.sin(q * 9 - t.t * .11)); return [x + Math.cos(q) * m, y + Math.sin(q) * m]; }); g.fill();
        g.strokeStyle = '#44445a'; g.lineWidth = 1.1; wob(g, 120, i => { const q = i * 2.399 + j * .9, m = r * (.3 + .75 * Math.abs(Math.sin(i * 1.31 + j))); return [x + Math.cos(q) * m, y + Math.sin(q) * m * .92]; }); g.stroke();
        const L = t.aim ? Math.atan2(t.aim.y - y, t.aim.x - x) : 0; for (const d of [-8, 8]) { g.fillStyle = '#fffdf6'; g.beginPath(); g.ellipse(x + d, y - 4, 5.5, 6.5, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2c2838'; g.beginPath(); g.arc(x + d + Math.cos(L) * 2.4, y - 4 + Math.sin(L) * 2.8, 2.3, 0, 7); g.fill(); }
      } });
  }
  return { add, pen, grey, update, draw, nib, clear() { list = []; }, get list() { return list; } };
})();

const Boss = (() => {
  const defs = {}, call = (b, f, ...a) => b.d[f] && b.d[f](...a), last = b => b.phase >= (b.d.phases || 3);
  function make(s, id, x, y) { const d = defs[id]; if (!d) { console.error('нет босса ' + id); return null; } return { id, d, x, y, phase: 0, t: 0, over: false, my: {} }; }
  function begin(s, phase = 1, again = false) { const b = s.boss; b.phase = clamp(phase, 1, b.d.phases || 3); b.t = 0; Threats.clear(); call(b, 'start', s, b.phase, again); }
  const retry = s => { if (!s.boss.over) begin(s, s.boss.phase, true); }; // лист перевернулся: та же фаза без вступления
  function update(s) { const b = s.boss; b.t++; call(b, 'update', s); if (b.over || !b.d.next || !b.d.next(s)) return; s.progress(); if (last(b)) { b.over = true; Threats.clear(); call(b, 'done', s); } else begin(s, b.phase + 1); }
  return { def(id, d) { defs[id] = d; }, make, begin, retry, update, draw(g, s) { call(s.boss, 'draw', g, s); }, paint(s, o, color) { if (!s.boss.over) call(s.boss, 'onPaint', o, color, s); }, defs };
})();
