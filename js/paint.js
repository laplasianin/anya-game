// Краска: мир-набросок превращается в цвет растущими пятнами.
//   Sketch — из цветной картинки делает карандашную (контур, штриховка, бумага). Один раз при загрузке.
//   Paint  — маска краски в мировых координатах (куски по камере), кадр из двух вариантов сцены, перекраска предметов.
// Единицы — игровые (экран 480×270), буфер вдвое плотнее (960×540). Описание API: plan/tech.md, раздел «Краска».
const Sketch = (() => {
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const PAPER = [247, 243, 233], LEAD = [52, 52, 66], N = 256;
  let s0 = 9176; const r0 = () => (s0 = s0 * 16807 % 2147483647) / 2147483647;
  const T = new Float32Array(N * N).map(r0); // зерно: чистый шум
  const noise = (x, y) => { // гладкий шум, повторяется через 256
    const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = xi & 255, b = xi + 1 & 255, p = (yi & 255) << 8, q = (yi + 1 & 255) << 8, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    const m = T[p + a] + (T[p + b] - T[p + a]) * su, n = T[q + a] + (T[q + b] - T[q + a]) * su; return m + (n - m) * sv;
  };
  const sm = (a, b, v) => { v = (v - a) / (b - a); return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v); };

  // src — холст; o.k — во сколько раз увеличить (пиксельная картинка 1 px = 1 единица → 2), o.seed, o.wrap — бесшовно по ширине,
  // o.edge — сила контура, o.hatch — сила штриховки, o.light — осветлить даль (0..1), o.halo — белая кромка наклейки в пикселях, o.solid — непрозрачный лист (небо)
  function make(src, o = {}) {
    const k = o.k || 1, w = src.width * k, h = src.height * k, seed = o.seed || 1, E = o.edge ?? 1, H = o.hatch ?? 1, light = o.light || 0, halo = o.halo || 0;
    const t = mk(w, h), g = t.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, w, h);
    const im = g.getImageData(0, 0, w, h), d = im.data, n = w * h, A = new Float32Array(n), C = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
    // лёгкое размытие 3×3 гасит пиксельный дизеринг, прозрачное считаем бумагой
    const X = o.wrap ? x => (x % w + w) % w : x => x < 0 ? 0 : x >= w ? w - 1 : x, Y = y => y < 0 ? 0 : y >= h ? h - 1 : y;
    for (let i = 0; i < n; i++) A[i] = d[i * 4 + 3] / 255;
    const tmp = new Float32Array(n);
    for (let c = 0; c < 3; c++) { const B = C[c];
      for (let y = 0; y < h; y++) for (let x = 0, p = y * w; x < w; x++, p++) { const l = y * w + X(x - 1), r = y * w + X(x + 1), v = i => d[i * 4 + c] / 255 * A[i] + 1 - A[i]; tmp[p] = (v(l) + v(p) * 2 + v(r)) / 4; }
      for (let y = 0; y < h; y++) { const u = Y(y - 1) * w, q = Y(y + 1) * w, m = y * w; for (let x = 0; x < w; x++) B[m + x] = (tmp[u + x] + tmp[m + x] * 2 + tmp[q + x]) / 4; }
    }
    const out = g.createImageData(w, h), z = out.data, fx = o.wrap ? f => Math.max(1, Math.round(w * f / N)) * N / w : f => f, f1 = fx(1 / 26), f2 = fx(1 / 5), per = o.wrap ? w / Math.round(w / 7) : 7, [R, G, B] = C;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, wx = (noise(x * f1 + seed * 7, y / 26) - .5) * 3.2, wy = (noise(x * f1 + 90, y / 26 + seed * 5) - .5) * 3.2; // дрожь руки
      const sx = X(Math.round(x + wx)), sy = Y(Math.round(y + wy)), p = sy * w + sx, a = A[p]; let ink = 0;
      const e = sy * w, L = e + X(sx - 1), Q = e + X(sx + 1), U = Y(sy - 1) * w + sx, D = Y(sy + 1) * w + sx;
      if (a > .5) {
        const gr = Math.max(Math.abs(R[Q] - R[L]) + Math.abs(R[D] - R[U]), Math.abs(G[Q] - G[L]) + Math.abs(G[D] - G[U]), Math.abs(B[Q] - B[L]) + Math.abs(B[D] - B[U]));
        const tone = 1 - (R[p] * .3 + G[p] * .59 + B[p] * .11), press = .55 + .75 * noise(x * f2 * .5, y / 11 + seed * 3); // нажим гуляет
        const line = Math.max(sm(.13, .46, gr), sm(.78, .93, tone) * .8) * E;
        // штриховка: чем темнее, тем больше направлений
        const d1 = ((x + y + wx * 1.6) / per % 1 + 1) % 1, d2 = ((x - y * .55 + wy * 2) / per % 1 + 1) % 1, hp = .35 + .9 * noise(x * f2 * .3 + 40, y / 17);
        const h1 = sm(.3, .5, Math.abs(d1 - .5)) * sm(.24, .42, tone), h2 = sm(.32, .5, Math.abs(d2 - .5)) * sm(.5, .7, tone);
        ink = 1 - (1 - line * press) * (1 - h1 * .55 * hp * H) * (1 - h2 * .5 * hp * H) * (1 - tone * .13 * H);
        ink *= .72 + .5 * T[(y & 255) << 8 | x & 255]; // зубчик бумаги
      }
      const al = A[L], ar = A[Q], au = A[U], ad = A[D], rim = Math.max(Math.abs(ar - al), Math.abs(ad - au)); if (rim > .3 && !o.solid) ink = Math.max(ink, .85 * E * (.6 + .5 * noise(x * f2, y / 5)));
      ink = Math.min(1, ink) * (1 - light * .72);
      const pg = (T[(y * 3 + 17 & 255) << 8 | x + 91 & 255] - .5) * 7 + (noise(x * f1 * 1.7 + 9, y / 15) - .5) * 7, j = i * 4;
      for (let c = 0; c < 3; c++) z[j + c] = PAPER[c] + pg + (LEAD[c] - PAPER[c] - pg) * ink; z[j + 3] = o.solid ? 255 : a > .5 || rim > .3 ? 255 : 0;
    }
    g.putImageData(out, 0, 0); if (!halo) return t;
    // белая кромка: ненарисованный предмет читается и на цветном фоне
    const q = mk(w, h), u = q.getContext('2d'); for (let i = 0; i < 12; i++) u.drawImage(t, Math.cos(i * Math.PI / 6) * halo, Math.sin(i * Math.PI / 6) * halo); u.globalCompositeOperation = 'source-in'; u.fillStyle = '#fffdf6'; u.fillRect(0, 0, w, h); u.globalCompositeOperation = 'source-over'; u.drawImage(t, 0, 0); return q;
  }
  // Пара «цвет + карандаш». px — сколько пикселей картинки в одной игровой единице. boil — сколько вариантов дрожащей линии (живым 3, декору 1)
  function art(col, o = {}) {
    const px = o.px || 1, k = px < 2 ? 2 / px : 1, a = { w: col.width / px, h: col.height / px, ax: o.ax ?? col.width / px / 2, ay: o.ay ?? col.height / px, col, ink: [] };
    for (let i = 0; i < (o.boil || 1); i++) a.ink.push(make(col, { ...o, k, seed: (o.seed || 1) + i * 13 })); return a;
  }
  // Ещё один цветной вариант к готовому наброску (облако-дождь, облако-солнце): карандаш общий
  const tinted = (a, col, px = 1, ax, ay) => ({ ...a, col, w: col.width / px, h: col.height / px, ax: ax ?? col.width / px / 2, ay: ay ?? col.height / px, ink: [] });
  // Частично выцветшая картинка (здоровье Ани): keep(r, g, b, x, y) → true, где цвет остаётся. x, y в пикселях исходника
  function fade(a, keep, i = 0) {
    const k = a.ink[i].width / a.col.width, t = mk(a.ink[i].width, a.ink[i].height), g = t.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; g.drawImage(a.col, 0, 0, t.width, t.height); const p = g.getImageData(0, 0, t.width, t.height), d = p.data;
    g.clearRect(0, 0, t.width, t.height); g.drawImage(a.ink[i], 0, 0); const q = g.getImageData(0, 0, t.width, t.height), z = q.data; for (let j = 0; j < z.length; j += 4) if (d[j + 3] > 127 && keep(d[j], d[j + 1], d[j + 2], (j / 4 % t.width) / k, Math.floor(j / 4 / t.width) / k)) { z[j] = d[j]; z[j + 1] = d[j + 1]; z[j + 2] = d[j + 2]; z[j + 3] = 255; }
    g.putImageData(q, 0, 0); return { ...a, col: t };
  }
  return { make, art, tinted, fade, noise, mk, PAPER: `rgb(${PAPER})`, LEAD: `rgb(${LEAD})` };
})();

const Paint = (() => {
  const S = 2, CH = 256, CELL = 8, VW = 480, VH = 270, mk = Sketch.mk, TAU = Math.PI * 2;
  // Пигмент: [тёмная кромка, светлая заливка кромки, мокрый блеск]
  const COL = { blue: ['#1f5fc4', '#7db8f2', '90,170,255'], red: ['#c22a4c', '#f79aa8', '255,96,120'], yellow: ['#d98a12', '#ffe07a', '255,214,70'], green: ['#2f8a3c', '#a4dc84', '110,200,100'], orange: ['#d2601a', '#ffbe80', '255,160,70'], violet: ['#6a3cb4', '#c8a8f0', '165,120,240'], pen: ['#d4202c', '#f0a0a0', '230,40,50'], grey: ['#7c7c86', '#c9c8c8', '130,130,140'] };
  const NUM = { blue: 1, red: 2, yellow: 3, green: 4, orange: 5, violet: 6 }, NAME = ['', ...Object.keys(NUM)];
  let W = 480, H = 270, gw = 60, gh = 34, grid, cw, ch, cnt, all, ops = [], live = [], map = new Map(), pool = [], uid = 1, ink = false, boilT = 0, now = 0, built = 0;
  const POOL = 14, A = mk(VW * S, VH * S), ac = A.getContext('2d'); ac.imageSmoothingEnabled = false;
  const tmp = mk(VW * S, VH * S), tc = tmp.getContext('2d'); tc.imageSmoothingEnabled = false;
  const stat = { chunks: 0, live: 0, mode: '' };

  // --- Форма кляксы: всё выводится из зерна, поэтому сохраняется одним числом ---
  const rand = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  // Штрих кистью: лента по дуге с сухим хвостом. kind = 'arc:угол0:угол1:ширина' (углы в сотых), x, y — центр дуги, r — её радиус
  function arc(b) {
    const [, a0, a1, w] = b.kind.split(':'), q = rand(b.s * 7919 % 2147483646 + 1), L = b.arc = { a0: a0 / 100, a1: a1 / 100, w: +w, hair: [] }, H = L.w / 2; q(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < 5; i++) L.hair.push([(i - 2) / 2.3 * H, H * (.2 + q() * .2), .76 + q() * .24]); L.ph = q() * 9;
    for (let i = 0; i <= 12; i++) { const a = lerpA(L, i / 12), x = b.x + Math.cos(a) * b.r, y = b.y + Math.sin(a) * b.r; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    b.x0 = x0 - H - 5; b.x1 = x1 + H + 5; b.y0 = y0 - H - 5; b.y1 = y1 + H + 5; return b;
  }
  const lerpA = (L, k) => L.a0 + (L.a1 - L.a0) * k;
  function traceArc(g, b, k, pad) {
    const L = b.arc, e = ease(k), H = L.w / 2, band = (off, h, end) => { // лента со смещением off от середины и полушириной h
      end *= e; if (end < .02) return; const n = 16, W = i => { const u = i / n; return Math.max(.1, h * Math.min(1, .35 + u * 3.2) * Math.min(1, (1 - u) * 5 + .25) * (1 + .1 * Math.sin(i * 1.9 + L.ph + off)) + pad); };
      for (let i = 0; i <= n; i++) { const a = lerpA(L, end * i / n), r = b.r + off + W(i); g[i ? 'lineTo' : 'moveTo'](b.x + Math.cos(a) * r, b.y + Math.sin(a) * r); } for (let i = n; i >= 0; i--) { const a = lerpA(L, end * i / n), r = b.r + off - W(i); g.lineTo(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r); } g.closePath(); };
    if (g.beginPath) g.beginPath(); band(0, H, .8); for (const [off, h, end] of L.hair) band(off, h, end);
  }
  function shape(b) {
    if (b.kind && b.kind.startsWith('arc')) return arc(b);
    const q = rand(b.s * 7919 % 2147483646 + 1), st0 = b.kind === 'splash', n = Math.min(150, (st0 ? 90 : 40) + Math.round(b.r * .7)), p = b.pts = [], ph = [q() * 9, q() * 9, q() * 9, q() * 9], st = st0, rays = []; q();
    if (st) for (let i = 0; i < 11; i++) rays.push([(i + q() * .7) / 11 * TAU, .1 + q() * q() * .42, .035 + q() * .035]);
    for (let i = 0; i < n; i++) { const a = i / n * TAU; let f = 1 + .075 * Math.sin(a * 3 + ph[0]) + .05 * Math.sin(a * 5 + ph[1]) + .034 * Math.sin(a * 11 + ph[2]) + .02 * Math.sin(a * 23 + ph[3]) + (q() - .5) * .035;
      for (const [ra, l, wd] of rays) { let d = Math.abs(a - ra); d = Math.min(d, TAU - d); f += l * Math.exp(-d * d / (wd * wd * 2)); } p.push(Math.cos(a) * f, Math.sin(a) * f, Math.max(.25, .85 + .55 * Math.sin(a * 2 + ph[1]) + .4 * Math.sin(a * 7 + ph[0]))); }
    b.dots = []; const m = st ? 16 : 7; for (let i = 0; i < m; i++) { const a = q() * TAU, l = 1.13 + q() * (st ? .75 : .34); b.dots.push([Math.cos(a) * l, Math.sin(a) * l, (.6 + q() * q() * q() * 4.4) * Math.min(1.4, b.r / 60 + .3), .35 + l * .25]); }
    b.drips = []; if (b.r > 22 && !b.e && b.kind !== 'dab') for (let i = 0, k = 2 + Math.floor(q() * 3); i < k; i++) { const x = (q() - .5) * 1.25; b.drips.push([x, Math.sqrt(1 - x * x) * .9, b.r * (.18 + q() * .5), 1.3 + q() * 1.7]); }
    const e = b.r * (st ? 1.95 : 1.55) + 10; b.x0 = b.x - e; b.x1 = b.x + e; b.y0 = b.y - e; b.y1 = b.y + e; return b;
  }
  const ease = t => 1 - Math.pow(1 - t, 3.2), rimOf = b => b.arc ? 1.7 : Math.min(5.5, 1.8 + b.r * .042);
  // Контур пятна в момент k, расширенный на pad единиц
  // Готовое пятно обводим один раз и храним контур: перестройка куска маски стоит только заливки
  function outline(g, b, k, pad, dots) {
    if (k < 1) { trace(g, b, k, pad, dots); g.fill(); return; } const key = pad.toFixed(2) + '|' + dots, m = b.paths || (b.paths = {}); let q = m[key]; if (!q) { q = m[key] = new Path2D(); trace(q, b, 1, pad, dots); } g.fill(q);
  }
  function trace(g, b, k, pad, dots) {
    if (b.arc) { traceArc(g, b, k, pad); return; }
    const R = b.r * ease(k), p = b.pts, n = p.length, x = b.x, y = b.y, X = i => x + p[i] * Math.max(.1, R + pad * p[i + 2]), Y = i => y + p[i + 1] * Math.max(.1, R + pad * p[i + 2]);
    let ax = X(n - 3), ay = Y(n - 3), bx = X(0), by = Y(0); if (g.beginPath) g.beginPath(); g.moveTo((ax + bx) / 2, (ay + by) / 2);
    for (let i = 0; i < n; i += 3) { const j = (i + 3) % n; ax = bx; ay = by; bx = X(j); by = Y(j); g.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2); }
    // брызги — чистый пигмент, цвет мира сквозь них не виден; место постоянное, иначе за ними тянется след
    if (dots !== undefined) for (const [dx, dy, s, t0] of b.dots) if (k > t0 * .4) { const rr = s * Math.min(1, (k - t0 * .4) * 6) + dots; if (rr > .2) { g.moveTo(x + dx * b.r + rr, y + dy * b.r); g.arc(x + dx * b.r, y + dy * b.r, rr, 0, TAU); } }
    if (k > .3) { const q = ease((k - .3) / .7); for (const [dx, dy, l, s] of b.drips) { const X = x + dx * b.r, Y = y + dy * R, w = s + pad * .5, e = Y + l * q; if (w <= .2) continue; g.moveTo(X + w, Y - 6); g.lineTo(X + w * .8, e); g.arc(X, e, w * 1.25, 0, Math.PI); g.lineTo(X - w, Y - 6); g.closePath(); } }
  }
  // Пятно на кусок маски. fill — где виден цвет, rim — пигментная кромка под ним
  function stamp(q, b, k, again = false) { // again — пятно уже стояло и лишь возвращается наверх: где виден цвет, не меняется
    const C = COL[b.c], r = rimOf(b) * Math.min(1, k * 4), F = q.f, M = q.m;
    if (b.e) { // стирание: кромка ложится только на оставшийся цвет, на голой бумаге следа нет
      for (const g of [F, M]) { g.globalCompositeOperation = 'destination-out'; outline(g, b, k, r); g.globalCompositeOperation = 'source-over'; }
      if (!b.arc && !b.far) { b.far = 1; for (let i = 0; i < b.pts.length; i += 3) b.far = Math.max(b.far, Math.hypot(b.pts[i], b.pts[i + 1])); }
      const R = b.r * ease(k), E = R * b.far + r * 2 + 3, bx = b.arc ? [b.x0, b.y0, b.x1, b.y1] : [b.x - E, b.y - E, b.x + E, b.y + E]; // только занятое сейчас место, а не весь будущий размер
      const X = Math.max(q.x, Math.floor(bx[0])), Y = Math.max(q.y, Math.floor(bx[1])), w = Math.min(q.x + CH, Math.ceil(bx[2])) - X, h = Math.min(q.y + CH, Math.ceil(bx[3])) - Y; if (w <= 0 || h <= 0) return;
      tc.save(); tc.setTransform(S, 0, 0, S, -X * S, -Y * S); tc.globalAlpha = 1; tc.globalCompositeOperation = 'source-over'; tc.clearRect(X, Y, w, h); tc.beginPath(); tc.rect(X, Y, w, h); tc.clip(); // край цвета, раздутый на толщину кромки
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) tc.drawImage(q.a, (X - q.x) * S, (Y - q.y) * S, w * S, h * S, X + dx * r * .8, Y + dy * r * .8, w, h);
      tc.globalCompositeOperation = 'source-in'; tc.fillStyle = C[0]; outline(tc, b, k, r * 1.05); tc.restore();
      M.drawImage(tmp, 0, 0, w * S, h * S, X, Y, w, h); return;
    }
    if (!again) outline(F, b, k, 0); M.fillStyle = C[0]; outline(M, b, k, r, .35); M.fillStyle = C[1]; outline(M, b, k, r * .66, -.55);
  }
  const hits = (b, x, y) => b.x1 > x && b.x0 < x + CH && b.y1 > y && b.y0 < y + CH;
  // Кусок маски строится из списка пятен, поэтому далёкие куски можно выбросить: память не растёт с длиной уровня
  function chunk(i, j) {
    const key = j * 4096 + i, x = i * CH, y = j * CH; let q = map.get(key); if (q) { q.used = uid; return q; }
    let any = false; for (const b of ops) if (hits(b, x, y)) { any = true; break; } if (!any) return null;
    if (map.size >= POOL) { let old = null; for (const v of map.values()) if (!old || v.used < old.used) old = v; if (old.used < uid) { map.delete(old.key); pool.push(old); } }
    q = pool.pop(); if (!q) { const a = mk(CH * S, CH * S), b = mk(CH * S, CH * S); q = { a, b, f: a.getContext('2d'), m: b.getContext('2d') }; q.f.fillStyle = '#fff'; }
    for (const g of [q.f, q.m]) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CH * S, CH * S); g.setTransform(S, 0, 0, S, -x * S, -y * S); }
    Object.assign(q, { key, x, y, used: uid, at: now }); map.set(key, q); built++; for (const b of ops) if (hits(b, x, y)) stamp(q, b, b.kd); return q;
  }
  // Догнать растущие пятна в видимом куске: сами пятна и те, что лежат поверх них. За экраном ничего не рисуем — устаревший кусок построим заново
  function catchUp(q) {
    if (q.at === now) return; const ch = ops.filter(b => b.last > q.at && hits(b, q.x, q.y)); if (!ch.length) { q.at = now; return; }
    q.at = now; const done = []; for (let i = ops.indexOf(ch[0]); i < ops.length; i++) { const b = ops[i]; if (!hits(b, q.x, q.y)) continue; const own = ch.includes(b); if (own || done.some(o => !(b.e && o.e) && o.x1 > b.x0 && o.x0 < b.x1 && o.y1 > b.y0 && o.y0 < b.y1)) { stamp(q, b, b.kd, !own); done.push(b); } } // стирание поверх стирания повторять незачем: там уже пусто
  }
  // Сетка 8×8: чем покрашено место (для логики, музыки и книги)
  function mark(b) {
    if (b.arc) { for (let i = 0; i <= 10; i++) { const a = lerpA(b.arc, i / 10 * ease(b.k)), x = Math.floor((b.x + Math.cos(a) * b.r) / CELL), y = Math.floor((b.y + Math.sin(a) * b.r) / CELL); if (x < 0 || y < 0 || x >= gw || y >= gh) continue; const n = y * gw + x; if (!grid[n]) cnt[(y >> 5) * cw + (x >> 5)]++; grid[n] = NUM[b.c] || 1; } return; }
    const R = b.r * ease(b.k) * (b.e ? .95 : .82), v = b.e ? 0 : NUM[b.c] || 1, x0 = Math.max(0, Math.floor((b.x - R) / CELL)), x1 = Math.min(gw - 1, Math.floor((b.x + R) / CELL)), y0 = Math.max(0, Math.floor((b.y - R) / CELL)), y1 = Math.min(gh - 1, Math.floor((b.y + R) / CELL));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = Math.max(Math.abs((x + .5) * CELL - b.x) + 4, 0), dy = Math.max(Math.abs((y + .5) * CELL - b.y) + 4, 0); if (dx * dx + dy * dy > R * R) continue; const i = y * gw + x, o = grid[i]; if (o === v) continue; grid[i] = v; const c = (y >> 5) * cw + (x >> 5); if (!o) cnt[c]++; else if (!v) cnt[c]--; }
  }
  function reset(o = {}) {
    W = o.w || 480; H = o.h || 270; gw = Math.ceil(W / CELL); gh = Math.ceil(H / CELL); grid = new Uint8Array(gw * gh); cw = Math.ceil(gw / 32); ch = Math.ceil(gh / 32); cnt = new Int32Array(cw * ch); all = new Int32Array(cw * ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) all[y * cw + x] = Math.min(32, gw - x * 32) * Math.min(32, gh - y * 32); ops = []; live = []; for (const q of map.values()) pool.push(q); map.clear();
    for (const [x, y, r, c, s, e, kind] of o.ops || []) { const b = shape({ x, y, r, c, s, e, kind, k: 1, kd: 1 }); ops.push(b); mark(b); }
  }
  // Новое пятно. c: blue | red | yellow; o.e — стирание (c: pen | grey), o.kind: '' | splash | dab, o.t — кадров роста
  function blob(x, y, r, c = 'blue', o = {}) {
    x = Math.round(x); y = Math.round(y); const s = o.s || (Math.abs(x * 73 + y * 151 + Math.round(r) * 31 + ops.length * 17) % 99991) + 1, b = shape({ x, y, r, c, s, e: o.e ? 1 : 0, kind: o.kind || '', k: .02, kd: .02, t: o.t || Math.round(26 + r * .28) });
    if (b.kind === 'dab') { // мазки мимо не копятся: старый на том же месте заменяется, всего не больше 120
      let n = 0; for (const q of ops) if (q.kind === 'dab') n++; const near = ops.findIndex(q => q.kind === 'dab' && q.k === 1 && Math.abs(q.x - x) < 7 && Math.abs(q.y - y) < 7 && q.r <= r + 1);
      if (near >= 0) ops.splice(near, 1); else if (n >= 120) { const i = ops.findIndex(q => q.kind === 'dab' && q.k === 1); if (i >= 0) ops.splice(i, 1); }
    }
    b.last = now + .5; ops.push(b); live.push(b); return b;
  }
  // Штрих мимо цели: дуга от угла a0 к a1 вокруг (x, y). Хранится 48 последних: рисовать можно бесконечно, раскрасить весь лист нельзя
  function stroke(x, y, r, a0, a1, c, o = {}) {
    const old = ops.filter(q => q.arc && q.k === 1), near = old.find(q => q.r === r && Math.abs(q.x - x) < 6 && Math.abs(q.y - y) < 6), out = near || (old.length >= 48 ? old[0] : null); if (out) ops.splice(ops.indexOf(out), 1);
    return blob(x, y, r, c, { kind: `arc:${Math.round(a0 * 100)}:${Math.round(a1 * 100)}:${o.w || 13}`, t: o.t || 9 });
  }
  // Раз в тик. Растут пятна только здесь, рисование ничего не меняет
  function step() {
    boilT++; now++; if (!live.length) return;
    let n = 0; for (const b of live) { b.k = Math.min(1, b.k + 1 / b.t); const top = ops.slice(ops.indexOf(b) + 1).filter(q => q.x1 > b.x0 && q.x0 < b.x1 && q.y1 > b.y0 && q.y0 < b.y1); mark(b); for (const q of top) mark(q); /* кто мазнул позже, тот и сверху */ if (b.k === 1 || (now + n++ & 1) === 0) { b.kd = b.k; b.last = now; } } // маску пятна обновляем через тик и по очереди: глаз не видит, телефон рад
    for (const b of live) if (b.k === 1 && !b.arc) { const n = ops.indexOf(b); ops = ops.filter((q, i) => i >= n || q.k < 1 || Math.hypot(q.x - b.x, q.y - b.y) + q.r * (q.kind === 'splash' ? 1.95 : 1.55) + 10 > b.r * .8); } // накрытое целиком больше не нужно
    live = live.filter(b => b.k < 1);
  }
  const wet = {}; const glow = c => wet[c] || (wet[c] = (() => { const t = mk(64, 64), g = t.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, `rgba(${COL[c][2]},.95)`); q.addColorStop(.7, `rgba(${COL[c][2]},.6)`); q.addColorStop(1, `rgba(${COL[c][2]},0)`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return t; })());

  // Соседний по ходу камеры кусок строим заранее, по одному за кадр и только в спокойном кадре: пиков на границе куска нет
  let lastX = 0; function ahead(i0, i1, j0, j1, cx) {
    const d = cx - lastX; lastX = cx; if (built) { built = 0; return; } if (Math.abs(d) < .2 || Math.abs(d) > 40) return; const i = d > 0 ? i1 + 1 : i0 - 1; if (i < 0 || i >= cw) return;
    for (let j = j0; j <= j1; j++) { const q = map.get(j * 4096 + i); if (!q) { if (chunk(i, j)) { built = 0; return; } } else if (ops.some(b => b.last > q.at && b.k === 1 && hits(b, q.x, q.y))) { q.used = uid; catchUp(q); return; } else q.used = uid; }
  }

  // Кадр мира. draw(g, ink) рисует сцену в игровых координатах ЭКРАНА (камеру вычитает сама) — вызывается 1 или 2 раза
  function frame(g, camX, camY, draw) {
    uid++; const cx = Math.round(camX * S) / S, cy = Math.round(camY * S) / S, i0 = Math.max(0, Math.floor(cx / CH)), i1 = Math.min(cw - 1, Math.floor((cx + VW - .01) / CH)), j0 = Math.max(0, Math.floor(cy / CH)), j1 = Math.min(ch - 1, Math.floor((cy + VH - .01) / CH)); let full = cx >= 0 && cy >= 0 && cx + VW <= W && cy + VH <= H && !live.length;
    for (let j = j0; j <= j1 && full; j++) for (let i = i0; i <= i1; i++) if (cnt[j * cw + i] < all[j * cw + i]) { full = false; break; }
    const pass = (q, v) => { q.setTransform(S, 0, 0, S, 0, 0); q.globalAlpha = 1; q.imageSmoothingEnabled = false; ink = v; q.save(); draw(q, v); q.restore(); ink = false; };
    stat.live = live.length; stat.chunks = map.size; if (full) { stat.mode = 'цвет'; pass(g, false); return; }
    // где на экране вообще есть краска
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const b of ops) if (!b.e && b.x1 > cx && b.x0 < cx + VW && b.y1 > cy && b.y0 < cy + VH) { x0 = Math.min(x0, b.x0); x1 = Math.max(x1, b.x1); y0 = Math.min(y0, b.y0); y1 = Math.max(y1, b.y1); }
    pass(g, true); const qs = []; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = chunk(i, j); if (q) { catchUp(q); qs.push(q); } }
    ahead(i0, i1, j0, j1, cx);
    for (const q of qs) g.drawImage(q.b, q.x - cx, q.y - cy, CH, CH); if (x1 < x0) { stat.mode = 'карандаш'; return; } stat.mode = 'оба';
    x0 = Math.max(0, Math.floor(x0 - cx)); y0 = Math.max(0, Math.floor(y0 - cy)); x1 = Math.min(VW, Math.ceil(x1 - cx)); y1 = Math.min(VH, Math.ceil(y1 - cy)); const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return;
    // маска → сцена поверх неё с source-atop: второго буфера не нужно, край остаётся гладким
    ac.setTransform(S, 0, 0, S, 0, 0); ac.globalCompositeOperation = 'source-over'; ac.globalAlpha = 1; ac.clearRect(x0, y0, w, h); for (const q of qs) ac.drawImage(q.a, q.x - cx, q.y - cy, CH, CH);
    ac.save(); ac.beginPath(); ac.rect(x0, y0, w, h); ac.clip(); ac.globalCompositeOperation = 'source-atop'; pass(ac, false); ac.globalCompositeOperation = 'source-atop';
    for (const b of live) if (!b.e && !b.arc && b.k < .98) { const R = b.r * ease(b.k) * 1.3; ac.globalAlpha = Math.pow(1 - b.k, .8); ac.drawImage(glow(b.c), b.x - cx - R, b.y - cy - R, R * 2, R * 2); } // мокрый пигмент высыхает в настоящий цвет
    ac.restore(); g.drawImage(A, x0 * S, y0 * S, w * S, h * S, x0, y0, w, h);
  }
  // Картинка в проходе мира: сама выбирает карандаш или цвет. (x, y) — точка опоры на экране
  function pick(a, v) { return v && a.ink.length ? a.ink[a.ink.length > 1 ? Math.floor(boilT / 9) % a.ink.length : 0] : a.col; }
  function put(g, a, x, y, o = {}, v = ink) {
    const i = pick(a, v), s = o.s || 1; if (!o.flip && !o.rot && !o.sy) { g.drawImage(i, Math.round((x - a.ax * s) * S) / S, Math.round((y - a.ay * s) * S) / S, a.w * s, a.h * s); return; }
    g.save(); g.translate(Math.round(x * S) / S, Math.round(y * S) / S); if (o.rot) g.rotate(o.rot); g.scale(o.flip ? -s : s, s * (o.sy || 1)); g.drawImage(i, -a.ax, -a.ay, a.w, a.h); g.restore();
  }
  // Бесконечный слой задника: f — доля сдвига камеры
  function layer(g, a, camX, f, y, v = ink) { const i = pick(a, v); let x = -((camX * f) % a.w + a.w) % a.w; for (; x < VW; x += a.w) g.drawImage(i, Math.round(x * S) / S, y, a.w, a.h); }
  // Кусок w×h поверхности, замощённый картинкой 1:1 от точки (x, y). ox — сдвиг узора (мировая координата, чтобы соседние куски сходились)
  function tile(g, a, x, y, w, h, ox = 0, v = ink) {
    const i = pick(a, v), kx = i.width / a.w, ky = i.height / a.h, hh = Math.min(h, a.h); x = Math.round(x * S) / S; y = Math.round(y * S) / S; let u = ((ox % a.w) + a.w) % a.w, d = 0;
    const m = g.getTransform(), flat = m.a > 0 && !m.b, L = flat ? -m.e / m.a : -1e9, R = flat ? (g.canvas.width - m.e) / m.a + 2 : 1e9; // видимая полоса: холст может быть сдвинут камерой
    if (x < L) { d = Math.min(w, L - x); u = (u + d) % a.w; } const end = Math.min(w, R - x);
    while (d < end - .01) { const n = Math.min(a.w - u, end - d); if (n > .01) g.drawImage(i, u * kx, 0, n * kx, hh * ky, x + d, y, n, hh); d += Math.max(n, .01); u = 0; }
  }
  // Предмет со своим цветом: из a в b (набросок → вариант или вариант → вариант), k 0..1. Рисовать ПОСЛЕ frame
  function morph(g, a, b, k, x, y, o = {}) {
    if (!b || k <= 0) return put(g, a, x, y, o, !!o.inkA); if (k >= 1) return put(g, b, x, y, o, false);
    const s = o.s || 1, w = Math.max(a.w, b.w) * s, h = Math.max(a.h, b.h) * s, R = Math.hypot(w, h) * .62, q = o.q && o.q.r === R && o.q.s === (o.seed || 5) ? o.q : shape({ x: 0, y: 0, r: R, c: o.c || 'blue', s: o.seed || 5, e: 0, kind: 'dab', k: 1 }); q.x = x + (o.dx || 0); q.y = y - h * .5 + (o.dy || 0); q.c = o.c || q.c; q.dots.length = 0;
    const m = g.getTransform(), ox = m.e / S, oy = m.f / S; // холст может быть уже сдвинут камерой: временный буфер всегда экранный
    const pad = 12, Xs = Math.floor(Math.max(0, x + ox - w - pad)), Ys = Math.floor(Math.max(0, y + oy - h * 1.3 - pad)), X = Xs - ox, Y = Ys - oy, WW = Math.min(VW - Xs, Math.ceil(w * 2 + pad * 2)), HH = Math.min(VH - Ys, Math.ceil(h * 1.7 + pad * 2)); if (WW <= 0 || HH <= 0) return q;
    g.save(); g.beginPath(); trace2(g, q, k); g.clip('evenodd'); put(g, a, x, y, o, !!o.inkA); g.restore(); // старое — снаружи пятна
    tc.setTransform(S, 0, 0, S, m.e, m.f); tc.globalCompositeOperation = 'source-over'; tc.globalAlpha = 1; tc.clearRect(X, Y, WW, HH); put(tc, b, x, y, o, false); tc.globalCompositeOperation = 'source-atop'; tc.globalAlpha = Math.pow(1 - k, .7); tc.fillStyle = COL[q.c][1]; tc.fillRect(X, Y, WW, HH); tc.globalAlpha = 1; // новое — мокрое внутри
    tc.lineWidth = 3; tc.strokeStyle = COL[q.c][0]; trace(tc, q, k, 0); tc.stroke(); tc.globalCompositeOperation = 'destination-in'; trace(tc, q, k, 1); tc.fill(); g.drawImage(tmp, Xs * S, Ys * S, WW * S, HH * S, X, Y, WW, HH); return q;
  }
  function trace2(g, b, k) { trace(g, b, k, 0); g.rect(-9999, -9999, 19998, 19998); }
  const at = (x, y) => { const i = Math.floor(x / CELL), j = Math.floor(y / CELL); return i < 0 || j < 0 || i >= gw || j >= gh ? '' : NAME[grid[j * gw + i]]; };
  // Доля цвета в полосе [x0, x1): громкость инструментов, проценты книги
  const share = (x0 = 0, x1 = W, y0 = 0, y1 = H) => { let n = 0, t = 0; for (let y = Math.floor(y0 / CELL); y < Math.min(gh, y1 / CELL); y++) for (let x = Math.max(0, Math.floor(x0 / CELL)); x < Math.min(gw, x1 / CELL); x++) { t++; if (grid[y * gw + x]) n++; } return t ? n / t : 0; };
  const dump = () => ops.map(b => [b.x, b.y, Math.round(b.r), b.c, b.s, b.e, b.kind]);
  reset(); const flush = () => { for (const q of map.values()) pool.push(q); map.clear(); }; // выбросить куски (проверки, потеря холста)
  // Прогрев под экраном загрузки: первый градиент, клип и кривая компилируют шейдеры (на Metal до 0,4 с). a — любая пара; сбрасывает краску
  function warm(g, a) { reset(); for (const c in NUM) glow(c); blob(200, 120, 90, 'blue', { kind: 'splash' }); blob(260, 140, 40, 'pen', { e: 1 }); for (let i = 0; i < 8; i++) { step(); frame(g, 0, 0, (q, v) => put(q, a, 240, 200, {}, v)); morph(g, a, a, .5, 240, 200, { inkA: 1 }); } reset(); }
  return { warm, flush, reset, blob, stroke, step, frame, put, tile, layer, morph, at, share, dump, stat, COL, S, get ink() { return ink; }, get live() { return live.length; }, get count() { return ops.length; } };
})();
