// Арт главы 3. Банк: холодная ночь. Только Art.add('ch3.*'): задники в три слоя, полы, полки, двери и вещи. Единицы игровые, плотность 2, земля y = 224.
(() => {
  // --- Кисти главы. Одна и та же функция рисует картинку трижды: 0 — цвет, 1 — основа под штриховку (светлее), 2 — только карандашные линии.
  // Поэтому тёмные сцены не тонут в штриховке, а контур остаётся чётким ---
  const PAPER = [247, 243, 233], LEADC = [44, 42, 58], S = 2, TAU = Math.PI * 2, rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { a = hex(a); b = hex(b); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  let wet = null; // акварельная неровность 240×240 точек, сшита по краям
  const grainy = () => {
    if (wet) return wet; const N = 240, k = Sketch.mk(N, N), g = k.getContext('2d'), im = g.createImageData(N, N), P = [[40, .5], [15, .3], [6, .2]].map(([st, a], q) => { const m = N / st | 0, v = []; for (let i = 0; i < m * m; i++) v.push(rnd(i + q * 977)); return { st, a, m, v }; });
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (const { st, a, m, v } of P) { const X = x / st, Y = y / st, i = X | 0, j = Y | 0, u = X - i, w = Y - j, e = u * u * (3 - 2 * u), f = w * w * (3 - 2 * w), at = (p, q) => v[(q % m) * m + p % m]; s += a * ((at(i, j) * (1 - e) + at(i + 1, j) * e) * (1 - f) + (at(i, j + 1) * (1 - e) + at(i + 1, j + 1) * e) * f); } s = 128 + (s - .5) * 150 + (rnd(y * N + x) - .5) * 14; const p = (y * N + x) * 4; im.data[p] = im.data[p + 1] = im.data[p + 2] = s; im.data[p + 3] = 255; }
    g.putImageData(im, 0, 0); return wet = k;
  };
  // Другое время суток тем же рисунком: всё синее уходит в свою шкалу от тёмного к светлому, тёплое остаётся
  const LATE = ['#80707c', '#ccac98', '#f6dcb0', '#fff0cc', '#fffdf2'], GOLD = ['#6a4468', '#c07058', '#f4a858', '#ffcf7a', '#fff0bc'];
  const toned = (c, L) => { const [r, g, b] = hex(c); if (b < r + 8) return c; const v = Math.min(.999, Math.pow((r * .3 + g * .59 + b * .11) / 255, .72)) * (L.length - 1), i = Math.floor(v); return mix(L[i], L[i + 1], v - i); };
  const kit = (g, ink, o) => {
    const lift = o.lift ?? .25, C = c => { if (c[0] !== '#' || c.length < 7) return c; if (o.ramp) c = toned(c, o.ramp); return ink ? mix(c, '#ffffff', lift) : c; };
    const LEAD = '#201e2a', pen = o.pen || .8, wipe = f => { g.save(); g.globalCompositeOperation = 'destination-out'; f(); g.restore(); };
    const done = (c, ln, p) => { // c: заливка; ln: undefined — контур только в карандаше, 0 — нигде, '#…' — и в цвете
      const F = () => p ? g.fill(p) : g.fill(), Z = () => p ? g.stroke(p) : g.stroke(), solid = typeof c !== 'string' || c[0] === '#';
      if (ink === 2) { if (c && solid) wipe(F); if (ln !== 0 && solid) { g.strokeStyle = LEAD; g.lineWidth = ln ? pen * 1.5 : pen; g.lineJoin = 'round'; Z(); } return; }
      if (c) { g.fillStyle = solid && typeof c === 'string' ? C(c) : c; F(); } if (!ink && ln) { g.strokeStyle = ln; g.lineWidth = 1; g.lineJoin = 'round'; Z(); }
    };
    const line = (c, w) => { g.lineCap = g.lineJoin = 'round'; if (ink === 2) { g.strokeStyle = LEAD; if (w > 2) { g.lineWidth = w + pen; g.stroke(); wipe(() => { g.lineWidth = w - pen; g.stroke(); }); } else { g.lineWidth = Math.max(.55, w * .5); g.stroke(); } } else if (!ink || w > 2) { g.strokeStyle = C(c); g.lineWidth = w; g.stroke(); } };
    const K = {
      g, ink,
      R(x, y, w, h, c, ln, r) { g.beginPath(); r ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); done(c, ln); },
      P(p, c, ln) { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath(); done(c, ln); },
      E(x, y, rx, ry, c, ln, a = 0) { g.beginPath(); g.ellipse(x, y, rx, ry ?? rx, a, 0, TAU); done(c, ln); },
      B(p, c, ln) { g.beginPath(); const n = p.length / 2, X = i => p[(i + n) % n * 2], Y = i => p[(i + n) % n * 2 + 1]; g.moveTo(X(0), Y(0)); for (let i = 0; i < n; i++) g.bezierCurveTo(X(i) + (X(i + 1) - X(i - 1)) / 6, Y(i) + (Y(i + 1) - Y(i - 1)) / 6, X(i + 1) - (X(i + 2) - X(i)) / 6, Y(i + 1) - (Y(i + 2) - Y(i)) / 6, X(i + 1), Y(i + 1));g.closePath(); done(c, ln); },
      D(s, c, ln) { done(c, ln, new Path2D(s)); },
      L(p, c, w = 1) { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); line(c, w); },
      Q(x0, y0, cx, cy, x1, y1, c, w = 1) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); line(c, w); },
      G(x, y, w, h, stops, side) { if (ink === 2) return wipe(() => g.fillRect(x, y, w, h)); const q = g.createLinearGradient(x, y, side ? x + w : x, side ? y : y + h); stops.forEach((c, i) => q.addColorStop(i / (stops.length - 1), C(c))); g.fillStyle = q; g.fillRect(x, y, w, h); }, // заливка перепадом без контура
      sh(p, c) { if (ink === 2 || ink && !/^rgba\(\d\d?,|^rgba\(1[0-4]\d,/.test(c)) return; g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath(); g.fillStyle = c; g.fill(); }, // тень ложится и в штриховку, свет только в красках
      gl(x, y, r, c, a = .6, ry) { if (ink) return; g.save(); g.globalCompositeOperation = 'screen'; g.translate(x, y); g.scale(1, (ry || r) / r); const q = g.createRadialGradient(0, 0, 0, 0, 0, r), [R, G, B] = hex(c); for (const [k, v] of [[0, 1], [.35, .5], [.7, .14], [1, 0]]) q.addColorStop(k, `rgba(${R},${G},${B},${a * v})`); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }, // сияние
      T(s, x, y, z, c, q = {}) { if (ink === 1) return; g.save(); g.translate(x, y); if (q.rot) g.rotate(q.rot); g.font = Type.font(z, q.f || 'rubik'); g.textAlign = q.a || 'center'; g.textBaseline = 'middle'; g.fillStyle = ink ? LEAD : c; g.fillText(s, 0, 0); g.restore(); },
      hole(x, y, w, h, r = 0) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath(); r ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); g.restore(); },
      clip(f, x, y, w, h, r = 0) { g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); f(); g.restore(); },
      at(x, y, f, s = 1, rot = 0, sx = s) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, s); f(); g.restore(); },
      wrap(W, f) { for (const d of [-W, 0, W]) K.at(d, 0, f); }, // то, что пересекает шов
    };
    return K;
  };
  const canv = (w, h, f, ink, o) => { const k = Sketch.mk(w * S, h * S), g = k.getContext('2d'); g.scale(S, S); f(kit(g, ink, o)); return k; };
  const make = (w, h, f, o = {}) => { // o: всё из Sketch.art и ещё lift — насколько осветлить под карандаш, pen — толщина контура, wet — сила акварели
    const a = Sketch.art(canv(w, h, f, 1, o), { px: S, ...o, edge: 0 }), W = a.ink[0].width, H = a.ink[0].height, N = 256, ln = canv(w, h, f, 2, o).getContext('2d').getImageData(0, 0, W, H).data;
    const fx = v => o.wrap ? Math.max(1, Math.round(W * v / N)) * N / W : v, f1 = fx(1 / 26), f2 = fx(1 / 9), dim = 1 - (o.light || 0) * 1.05;
    const at = (x, y) => { x = o.wrap ? (x + W) % W : x < 0 ? 0 : x >= W ? W - 1 : x; y = y < 0 ? 0 : y >= H ? H - 1 : y; return ln[(y * W + x) * 4 + 3]; };
    a.ink.forEach((c, i) => { // линии дрожат ровно так же, как штриховка в Sketch, поэтому сходятся; нажим гуляет
      const g = c.getContext('2d'), im = g.getImageData(0, 0, W, H), d = im.data, sd = 1 + i * 13;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const u = x + (Sketch.noise(x * f1 + sd * 7, y / 26) - .5) * 2.6, v = y + (Sketch.noise(x * f1 + 90, y / 26 + sd * 5) - .5) * 2.6, x0 = Math.floor(u), y0 = Math.floor(v), p = u - x0, q = v - y0;
        const s = (at(x0, y0) * (1 - p) + at(x0 + 1, y0) * p) * (1 - q) + (at(x0, y0 + 1) * (1 - p) + at(x0 + 1, y0 + 1) * p) * q; if (s < 6) continue;
        const k = Math.min(1, s / 255 * (.62 + .7 * Sketch.noise(x * f2 + 7, y / 9))) * dim * (.8 + .3 * rnd(y * 131 + x % W)), j = (y * W + x) * 4, e = d[j + 3];
        for (let c = 0; c < 3; c++) { const b = e ? d[j + c] : PAPER[c]; d[j + c] = b + (LEADC[c] - b) * k; } if (e < s) d[j + 3] = s;
      } g.putImageData(im, 0, 0); });
    const col = canv(w, h, f, 0, o), g = col.getContext('2d'), t = Sketch.mk(col.width, col.height), q = t.getContext('2d');
    q.fillStyle = q.createPattern(grainy(), 'repeat'); q.fillRect(0, 0, t.width, t.height); q.globalCompositeOperation = 'destination-in'; q.drawImage(col, 0, 0);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = o.wet ?? .36; g.drawImage(t, 0, 0); a.col = col; return a;
  };
  const add = (id, w, h, f, o) => Art.add(id, () => make(w, h, f, o));

  // --- Общее для банка: сталь, индиго, холодный свет; тёплое редко и потому заметно ---
  const INKY = '#0c1030';
  const beam = (K, x, y, w, dx, c, a) => { if (K.ink) return; const g = K.g, q = g.createLinearGradient(0, y, 0, 226), [r, G, b] = hex(c); q.addColorStop(0, `rgba(${r},${G},${b},${a})`); q.addColorStop(1, `rgba(${r},${G},${b},0)`); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w + dx, 226); g.lineTo(x - dx, 226); g.closePath(); g.fill(); g.restore(); };
  const sheet = (K, x, y, w, h, rot, f) => K.at(x, y, () => { K.sh([-w / 2 + 2, 3, w / 2 + 3, 3, w / 2 + 3, h + 3, -w / 2 + 2, h + 3], 'rgba(5,5,40,.4)'); K.R(-w / 2, 0, w, h, '#eef2ff'); f(); }, 1, rot);
  const papers = (K, x, y, w, h, sd) => { for (let i = 0; i * 3 < h; i++) { const o = (rnd(sd + i) - .5) * 6; K.R(x + o, y - i * 3 - 3, w, 3, i % 7 === 3 ? '#e8485a' : i % 5 === 2 ? '#a8c0f0' : '#eef2ff'); } };
  const folder = (K, x, y, w, h, c, s) => { K.R(x, y, w, h, c); K.R(x + 1.5, y + 4, w - 3, h * .32, '#dfe6fa', 0); K.E(x + w / 2, y + h * .72, 1.8, 1.8, '#0e1440', 0); if (s) K.T(s, x + w / 2, y + 4 + h * .17, w * .3, '#2a3060'); };

  // --- Ночь за окном ---
  add('ch3.sky', 480, 270, K => {
    K.G(0, 0, 480, 270, ['#0c1046', '#2a2378', '#5a349a', '#c8488c', '#ff8a6a']); K.gl(372, 62, 100, '#a8b8ff', .6); K.E(372, 62, 24, 24, '#f4f0ff'); K.E(365, 56, 5, 4, '#cfccf0', 0); K.E(379, 69, 6, 5, '#cfccf0', 0); K.E(380, 53, 3, 2.4, '#cfccf0', 0);
    for (let i = 0; i < 46; i++) { const x = rnd(i) * 480, y = rnd(i + 60) * 130; if (Math.hypot(x - 372, y - 62) > 34) K.E(x, y, .6 + rnd(i + 9) * .7, .6 + rnd(i + 9) * .7, '#e8e8ff', K.ink ? undefined : 0); }
    for (const [x, y, w] of [[90, 96, 120], [280, 124, 150], [430, 108, 90]]) { K.B([x - w / 2, y, x - w * .2, y - 6, x + w * .2, y - 5, x + w / 2, y, x, y + 4], '#7a4ab0'); }
  }, { solid: 1, light: .45, hatch: .3, lift: .75 });
  add('ch3.sky.late', 480, 270, K => { // поздний день: солнце уже клонится, но ещё светло
    K.G(0, 0, 480, 270, ['#6cb4ec', '#a8d8f0', '#e8f0dc', '#fff0c0']); K.gl(120, 56, 120, '#fff6c8', .9); K.E(120, 56, 20, 20, '#fffbe0');
    for (const [x, y, w] of [[250, 74, 130], [410, 100, 120], [30, 96, 90]]) K.B([x - w / 2, y, x - w * .34, y - 11, x - w * .1, y - 20, x + w * .16, y - 17, x + w * .36, y - 9, x + w / 2, y, x, y + 4], '#fffdf4');
  }, { solid: 1, light: .55, hatch: .2, lift: .8 });
  add('ch3.sky.gold', 480, 270, K => { // золотой закат: низкое солнце, длинные облака
    K.G(0, 0, 480, 270, ['#6a4aa0', '#d8607c', '#ff9a50', '#ffd468', '#fff0a8']); K.gl(330, 104, 140, '#ffe890', 1); K.E(330, 104, 26, 26, '#fff4b8');
    for (const [x, y, w] of [[90, 54, 150], [250, 84, 130], [430, 62, 110]]) K.B([x - w / 2, y, x - w * .2, y - 7, x + w * .2, y - 5, x + w / 2, y, x, y + 4], '#ffc89a');
  }, { solid: 1, light: .55, hatch: .2, lift: .8 });
  const CITY = K => {
    const H = [[-4, 84, 50, '#231f6a'], [44, 120, 38, '#2c2a80'], [80, 64, 56, '#1c1a5a'], [134, 98, 44, '#33308c'], [176, 134, 34, '#262272'], [208, 72, 60, '#1f1c60'], [266, 106, 46, '#2e2b84'], [310, 58, 52, '#1c1a5a'], [360, 90, 40, '#2a277a'], [398, 118, 40, '#231f6a'], [436, 76, 48, '#312e88']];
    H.forEach(([x, h0, w, c], i) => { const h = h0 * .84 | 0, y = 116 - h; K.R(x, y, w, h + 2, c); K.sh([x, y, x + 5, y, x + 5, 118, x, 118], 'rgba(220,110,190,.35)'); if (i % 3 === 1) { K.L([x + w / 2, y, x + w / 2, y - 12], '#4a48a0', 1.4); K.E(x + w / 2, y - 13, 1.8, 1.8, '#ff5a6a'); K.gl(x + w / 2, y - 13, 9, '#ff5a6a', .8); } for (let a = 6; a < w - 7; a += 8) for (let b = 8; b < h - 4; b += 10) { const v = rnd(i * 91 + a * 3 + b * 7); if (v > .42) K.R(x + a, y + b, 4.4, 5.4, v > .86 ? '#6ae4ff' : v > .6 ? '#ffd27a' : '#4844a4', K.ink ? undefined : 0); } });
    K.R(212, 58, 52, 15, '#160f40'); K.gl(238, 66, 40, '#ff5a9a', .7); K.T('ДОМОЙ', 238, 66, 11, '#ffb0d0', { f: 'russo' }); // окно в мечту
  };
  add('ch3.city', 480, 116, CITY, { wrap: 1, light: .4, lift: .72 });
  for (const [k, ramp] of [['.late', LATE], ['.gold', GOLD]]) add('ch3.city' + k, 480, 116, CITY, { ramp, wrap: 1, light: .62, hatch: .3, lift: .8 });

  // --- 3.1–3.2 Опенспейс, девятый этаж ---
  const OPEN = K => {
    K.G(0, 0, 480, 226, ['#1c2c66', '#32508c', '#3f6aa0']); K.R(-2, -2, 484, 26, '#22336e'); for (let i = 0; i < 4; i++) { const x = 22 + i * 120; K.R(x, 8, 76, 7, '#e8f6ff'); K.gl(x + 38, 14, 60, '#a8d8ff', .55, 26); beam(K, x, 15, 76, 26, '#9ad0ff', .2); } K.R(-2, 24, 484, 5, '#4a68a8');
    const pane = (x, w) => { K.R(x - 4, 32, w + 8, 126, '#5f86c0'); K.hole(x, 36, w, 118); K.L([x, 74, x + w, 74], '#5f86c0', 3); K.sh([x + w * .1, 36, x + w * .36, 36, x + w * .06, 154, x, 154, x, 80], 'rgba(190,225,255,.14)'); K.sh([x + w * .5, 36, x + w * .58, 36, x + w * .3, 154, x + w * .22, 154], 'rgba(190,225,255,.10)'); };
    pane(34, 92); pane(134, 92); pane(302, 92);
    for (const x of [234, 402]) { K.R(x, 24, 58, 202, '#3a5894'); K.sh([x + 42, 24, x + 58, 24, x + 58, 226, x + 42, 226], 'rgba(8,8,60,.35)'); K.sh([x, 24, x + 4, 24, x + 4, 226, x, 226], 'rgba(190,220,255,.3)'); }
    sheet(K, 263, 60, 46, 62, -.02, () => { K.R(-23, 0, 46, 28, '#e8485a'); K.E(0, 14, 10, 10, '#ffd05a'); K.L([-5, 17, 5, 17], '#5a2020', 1.6); K.E(-4, 11, 1.2, 1.6, '#5a2020', 0); K.E(4, 11, 1.2, 1.6, '#5a2020', 0); K.T('УЛЫБКА', 0, 36, 8.6, '#22306a'); K.T('по пятницам', 0, 45, 6.4, '#22306a'); K.T('15:00–15:05', 0, 54, 6.4, '#c8283c'); });
    sheet(K, 431, 62, 46, 54, .025, () => { K.R(-23, 0, 46, 11, '#22306a'); K.T('ОБЕД', 0, 6, 8, '#fff'); K.T('с 13:00', 0, 21, 8, '#22306a'); K.T('до 13:00', 0, 32, 8, '#22306a'); K.T('без опозданий', 0, 45, 5.4, '#c8283c'); });
    K.R(-2, 158, 484, 56, '#2a4480'); for (let i = 0; i < 8; i++) { K.R(i * 60 + 3, 166, 54, 40, '#34528e'); K.R(i * 60 + 22, 174, 16, 3, '#8ab0e0'); } K.R(-2, 154, 484, 6, '#7aa0d4'); K.R(-2, 212, 484, 16, '#162250');
  };
  add('ch3.wall.open', 480, 226, OPEN, { wrap: 1, light: .3, lift: .62 });
  for (const [k, ramp] of [['.late', LATE], ['.gold', GOLD]]) add('ch3.wall.open' + k, 480, 226, OPEN, { ramp, wrap: 1, light: .5, hatch: .4, lift: .74 });
  const DESKS = K => {
    const desk = (x, c, f) => { K.R(x, 18, 128, 6, '#8ab0e0'); K.R(x + 2, 24, 124, 32, '#46669e'); K.R(x + 6, 28, 116, 24, '#52759f'); K.R(x, 56, 128, 6, '#c8dcf8'); K.R(x + 4, 62, 34, 26, '#34508c'); K.R(x + 9, 67, 24, 7, '#4a6aa8'); K.R(x + 9, 77, 24, 7, '#4a6aa8'); K.R(x + 118, 62, 6, 26, '#34508c'); K.gl(x + 64, 40, 44, c, .7); K.R(x + 60, 48, 8, 8, '#1a2450'); K.R(x + 42, 20, 44, 29, '#141c48', undefined, 2); K.R(x + 45, 23, 38, 22, c); f(x); };
    desk(10, '#6af0ff', x => { for (let i = 0; i < 4; i++) K.L([x + 49, 28 + i * 4, x + 60 + rnd(i) * 18, 28 + i * 4], '#1a5a80', 1.4); papers(K, x + 94, 56, 26, 46, 3); K.R(x + 10, 34, 20, 15, '#ffe05a'); K.T('СРОЧНО', x + 20, 41.5, 4.8, '#8a2020'); });
    desk(170, '#ff9ad0', x => { K.R(x + 48, 26, 9, 9, '#fff'); K.R(x + 59, 30, 9, 9, '#ffe05a'); K.R(x + 70, 26, 9, 9, '#fff'); K.B([x + 14, 56, x + 13, 47, x + 27, 47, x + 26, 56], '#e8485a'); K.B([x + 15, 47, x + 15, 34, x + 20, 29, x + 25, 34, x + 25, 47], '#4fae74'); K.P([x + 20, 37, x + 23, 45, x + 20, 47, x + 17, 45], '#22306a'); K.R(x + 98, 34, 18, 15, '#eef2ff'); K.T('кот', x + 107, 41.5, 7, '#22306a'); });
    desk(330, '#8affc8', x => { K.L([x + 48, 42, x + 56, 36, x + 62, 39, x + 78, 26], '#0e5a50', 2); papers(K, x + 6, 56, 26, 34, 40); K.E(x + 104, 50, 8, 6, '#eef2ff'); K.R(x + 96, 44, 16, 4, '#eef2ff'); });
    for (const x of [142, 304, 464]) { K.R(x - 2, 64, 4, 18, '#1a2450'); K.L([x - 9, 86, x + 9, 86], '#1a2450', 3.4); K.R(x - 11, 58, 22, 7, '#e8485a', undefined, 3); K.R(x - 10, 30, 20, 24, '#e8485a', undefined, 5); }
  };
  add('ch3.mid.open', 480, 88, DESKS, { wrap: 1, light: .1, lift: .4 });
  for (const [k, ramp] of [['.late', LATE], ['.gold', GOLD]]) add('ch3.mid.open' + k, 480, 88, DESKS, { ramp, wrap: 1, light: .34, hatch: .45, lift: .6 });

  // --- 3.3 Архив ---
  add('ch3.wall.arch', 480, 226, K => {
    K.G(0, 0, 480, 226, ['#121a4c', '#22387c', '#2c4c8c']); K.R(-2, -2, 484, 14, '#0e1440'); for (const x of [120, 360]) { K.R(x - 26, 12, 52, 5, '#e8f6ff'); }
    // щель окна под потолком
    K.R(196, 20, 88, 28, '#5f86c0'); K.hole(200, 24, 80, 20); K.R(239, 20, 3, 28, '#5f86c0');
    const lab = ['1998', 'срочно', '', '2003', 'потом', '', 'не то', '', '1998½', '', 'то самое', '', 'где?', '', '2003', ''];
    for (const [x, w] of [[4, 178], [298, 178]]) { K.R(x, 26, w, 200, '#4a6aa8'); for (let j = 0; j < 5; j++) { const y = 32 + j * 38; K.R(x + 5, y, w - 10, 33, '#141d54'); let u = x + 8, i = j * 7 + (x > 100 ? 40 : 0); while (u < x + w - 24) { const q = 18 + rnd(i) * 16 | 0, m = Math.min(q, x + w - 7 - u), hh = 22 + rnd(i + 5) * 9; if (rnd(i + 2) > .16) { if (q > 25) { K.R(u, y + 33 - hh, m, hh, ['#6a86c4', '#7a98d4', '#5a74b4'][i % 3]); K.R(u + 3, y + 37 - hh, m - 6, 10, '#e8eefc', K.ink ? undefined : 0); { const s = lab[(i * 5 + j) % 16]; K.T(s, u + m / 2, y + 42 - hh, Math.min(6.4, (m - 8) / Type.width(s || 'а', 1)), '#22306a'); } K.R(u + m / 2 - 4, y + 27, 8, 2.4, '#22306a', 0); } else for (let f = 0; f < m - 5; f += 7) folder(K, u + f, y + 33 - hh, 7, hh, i % 5 === 0 ? '#b83a5a' : ['#3f5aa0', '#4f6cb4'][f / 7 % 2 | 0]); } u += m + 1; i++; } } K.sh([x + w - 6, 26, x + w, 26, x + w, 226, x + w - 6, 226], 'rgba(5,5,50,.4)'); }
    // проход вглубь: шкафы уходят в точку
    K.R(186, 60, 108, 166, '#0c1240'); if (!K.ink) K.gl(240, 120, 70, '#6a9af0', .8); for (let i = 0; i < 4; i++) { const k = 1 - i * .22, a = 54 * k, t = 60 + i * 15, b = 226 - i * 12, c = ['#3a5494', '#46639f', '#5a7ab8', '#7a9cd4'][i]; K.P([240 - a, t, 240 - a + 11 * k, t + 5, 240 - a + 11 * k, b - 4, 240 - a, b], c); K.P([240 + a, t, 240 + a - 11 * k, t + 5, 240 + a - 11 * k, b - 4, 240 + a, b], c); } K.E(240, 108, 5, 5, '#fff6c8'); K.gl(240, 108, 26, '#ffe9a0', .9);
    beam(K, 94, 17, 52, 34, '#a8d8ff', .4); beam(K, 334, 17, 52, 34, '#a8d8ff', .4);
    K.R(208, 68, 64, 15, '#eef2ff'); K.T('ВСЁ ТАМ', 240, 76, 9, '#22306a'); K.R(-2, 218, 484, 10, '#0e1440');
  }, { wrap: 1, light: .56, hatch: .3, lift: .76 });
  add('ch3.mid.arch', 480, 88, K => {
    const cab = (x, a, open) => { K.R(x, 4, 46, 84, '#5f82be'); K.sh([x + 38, 4, x + 46, 4, x + 46, 88, x + 38, 88], 'rgba(8,8,70,.35)'); for (let i = 0; i < 4; i++) { K.R(x + 4, 8 + i * 20, 38, 17, '#7a9cd4'); K.R(x + 10, 11 + i * 20, 17, 7, '#eef2ff'); K.T(a[i], x + 18.5, 14.7 + i * 20, 5.6, '#22306a'); K.R(x + 31, 14 + i * 20, 7, 2.6, '#22306a', 0); } if (open) { K.R(x - 4, 48, 54, 19, '#9ab8e8'); papers(K, x + 6, 48, 30, 9, x); } };
    cab(12, ['А–Я', 'Я–А', 'Ъ', 'др.']); cab(60, ['Да', 'Нет', 'Акт', 'Акт²'], 1); cab(108, ['А', 'А2', 'А3', 'А4']);
    // тележка с делами
    K.R(196, 60, 92, 6, '#c8dcf8'); K.L([198, 60, 188, 30], '#c8dcf8', 3); K.E(208, 80, 7, 7, '#1a2450'); K.E(276, 80, 7, 7, '#1a2450'); for (const [x, y, w, c] of [[204, 36, 38, '#c89a6a'], [244, 40, 36, '#d8a878'], [218, 14, 40, '#b88858']]) { const h = y === 14 ? 22 : 60 - y; K.R(x, y, w, h, c); K.R(x + w / 2 - 3, y, 6, h, '#f0d0a0', 0); } K.T('НЕ ОТКР.', 238, 26, 6.4, '#4a2a2a');
    papers(K, 312, 88, 30, 66, 9); papers(K, 344, 88, 28, 36, 31); K.E(358, 48, 5, 4, '#e8485a');
    cab(394, ['1998', '1998', '1998', '1998'], 0); K.L([448, 88, 456, 4], '#c8dcf8', 2.6); K.L([472, 88, 464, 4], '#c8dcf8', 2.6); for (let i = 0; i < 5; i++) K.L([450 + i * 1.3, 74 - i * 15, 470 - i * 1.3, 74 - i * 15], '#c8dcf8', 2.2);
  }, { wrap: 1, light: .46, hatch: .3, lift: .7 });

  // --- 3.4 Гардероб ---
  add('ch3.wall.coat', 480, 226, K => {
    K.G(0, 0, 480, 226, ['#241c5c', '#3f3486', '#5a4aa0']); for (let x = 0; x < 480; x += 24) K.sh([x, 0, x + 10, 0, x + 10, 226, x, 226], 'rgba(140,130,230,.14)'); K.R(-2, -2, 484, 14, '#7a78c4'); K.sh([0, 12, 480, 12, 480, 24, 0, 24], 'rgba(5,0,50,.4)');
    K.R(326, 36, 118, 116, '#8a94d8'); K.hole(332, 42, 106, 104); K.R(383, 36, 5, 116, '#8a94d8'); K.R(320, 150, 130, 7, '#a8b4ec');
    // пальто: все одинаковые, одно с характером
    K.R(62, 15, 190, 32, '#eef2ff'); K.R(62, 15, 190, 3.5, '#e8485a', 0); K.T('ГАРДЕРОБ', 157, 26.5, 11, '#22306a', { f: 'russo' }); K.T('За мечты в карманах банк не отвечает', 157, 39, 8, '#22306a');
    K.at(0, 15, () => { K.R(14, 40, 284, 5, '#c8dcf8'); for (const x of [14, 294]) K.R(x, 6, 4, 38, '#c8dcf8'); for (let i = 0; i < 11; i++) { const x = 32 + i * 25, hot = i === 7, c = hot ? '#e8485a' : ['#56669c', '#4a5a90', '#6272a8'][i % 3]; K.Q(x, 42, x + 5, 47, x, 52, '#e8eefc', 1.4); K.B([x - 6, 53, x + 6, 53, x + 11, 62, x + 12, 118, x + 10, 142, x - 10, 142, x - 12, 118, x - 11, 62], c); K.L([x, 56, x, 140], '#1c2458', 1); K.P([x - 6, 53, x, 66, x + 6, 53], hot ? '#ff8a8a' : '#8494c8'); K.E(x + 3, 84, 1.2, 1.2, '#dfe6fa', 0); K.E(x + 3, 100, 1.2, 1.2, '#dfe6fa', 0); K.R(x - 5, 124, 10, 8, '#ffd86a', undefined, 2); K.T(String(i + 1), x, 128.4, 6, '#3a2a10'); if (hot) K.gl(x, 96, 40, '#ff7a8a', .45); } });
    K.R(-2, 208, 484, 20, '#1c1650'); K.L([0, 211, 480, 211], '#7a78c4', 1.4); beam(K, 332, 42, 106, 50, '#b8a8ff', .22);
  }, { wrap: 1, light: .3, lift: .6 });
  add('ch3.mid.coat', 480, 76, K => {
    K.R(16, 22, 250, 7, '#c8dcf8'); K.R(20, 29, 242, 47, '#6a3a6a'); for (let i = 0; i < 6; i++) { K.R(26 + i * 39, 35, 34, 35, '#7e4678'); K.sh([26 + i * 39, 35, 60 + i * 39, 35, 57 + i * 39, 38, 29 + i * 39, 38], 'rgba(20,0,50,.45)'); }
    K.D('M44 22C44 12 62 12 62 22Z', '#ffd86a'); K.E(53, 13, 2, 2, '#ffd86a'); K.R(78, 8, 36, 14, '#eef2ff'); K.T('ЗВОНИТЬ', 96, 13, 6, '#22306a'); K.T('бесполезно', 96, 19, 5.4, '#c8283c'); K.R(196, 14, 44, 8, '#8494c8', undefined, 3); K.R(204, 7, 30, 8, '#a83a5a', undefined, 3);
    // рогатая вешалка, пуф, зонтики
    K.L([312, 74, 312, 4], '#c89a4a', 3.4); for (const s of [-1, 1]) { K.Q(312, 16, 312 + s * 14, 16, 312 + s * 14, 5, '#c89a4a', 2.6); K.Q(312, 70, 312 + s * 6, 68, 312 + s * 13, 75, '#c89a4a', 2.6); } K.E(326, 6, 12, 3, '#22306a'); K.E(326, 2, 7, 4, '#22306a');
    K.R(356, 48, 60, 20, '#e8485a', undefined, 6); K.R(360, 68, 6, 8, '#3a2a50'); K.R(406, 68, 6, 8, '#3a2a50'); K.R(438, 40, 24, 36, '#7a9cd4'); K.L([444, 42, 440, 12], '#22306a', 4); K.L([452, 42, 454, 8], '#e8a83c', 4); K.L([458, 42, 466, 16], '#8a94d8', 4);
  }, { wrap: 1, light: .1, lift: .42 });

  // --- 3.5 Шахта панорамного лифта: 224 в высоту, сходится и по вертикали ---
  add('ch3.wall.shaft', 480, 224, K => {
    K.G(0, 0, 480, 224, ['#1c2a66', '#2a4080', '#1c2a66']);
    for (const x of [96, 280]) { K.R(x - 6, -4, 116, 232, '#4a6aa8'); K.hole(x, 0, 104, 224); for (const y of [52, 164]) K.R(x - 6, y, 116, 7, '#4a6aa8'); K.sh([x + 14, 0, x + 34, 0, x + 10, 224, x, 224, x, 90], 'rgba(190,225,255,.12)'); }
    for (const x of [214, 440]) K.wrap(480, () => { K.R(x, -4, 52, 232, '#263a7a'); for (let y = 6; y < 224; y += 56) for (const e of [6, 46]) K.E(x + e, y, 2, 2, '#8ab0e0'); K.R(x + 12, -4, 28, 232, '#1a2860'); for (let y = -8; y < 230; y += 28) K.P([x + 12, y, x + 26, y + 14, x + 40, y, x + 40, y + 5, x + 26, y + 19, x + 12, y + 5], y % 56 ? '#e8b83c' : '#e8b83c'); });
    K.R(24, 72, 58, 66, '#eef2ff'); K.R(24, 72, 58, 14, '#e8485a'); K.T('ЛИФТ', 53, 79.5, 9, '#fff'); K.T('в отпуске', 53, 95, 7.6, '#22306a'); K.T('с 1998 г.', 53, 106, 7.6, '#22306a'); K.P([49, 114, 57, 114, 57, 122, 62, 122, 53, 132, 44, 122, 49, 122], '#22306a'); K.R(48, 18, 10, 14, '#ff5a5a', undefined, 4); K.gl(53, 25, 34, '#ff4a5a', .8); K.R(45, 32, 16, 4, '#7a9cd4');
  }, { wrap: 1, light: .32, lift: .62, ay: 0 });
  add('ch3.cables', 96, 112, K => { for (const [x, w, c] of [[10, 4, '#c8dcf8'], [18, 4, '#9ab8e8'], [80, 7, '#e8485a']]) { K.R(x, -4, w, 120, c); K.sh([x + w * .6, 0, x + w, 0, x + w, 112, x + w * .6, 112], 'rgba(8,8,70,.4)'); } for (let y = 28; y < 112; y += 56) { K.R(4, y, 24, 7, '#5f82be'); K.R(74, y, 19, 7, '#5f82be'); } K.R(48, -4, 3, 120, '#7a9cd4'); }, { light: .1, lift: .4, ay: 0 });

  // --- 3.6 Зал с часами ---
  add('ch3.wall.clock', 480, 226, K => {
    K.G(0, 0, 480, 226, ['#1a2058', '#34489a', '#4a68b4']); K.R(-2, -2, 484, 18, '#8aa4e0'); for (let x = 4; x < 480; x += 16) K.R(x, 9, 9, 7, '#5a74b8'); K.sh([0, 16, 480, 16, 480, 30, 0, 30], 'rgba(5,5,60,.4)');
    const A = (x, y, w, h) => `M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z`; for (const x of [64, 330]) { K.D(A(x - 7, 27, 100, 135), '#a8c0f0'); K.g.save(); K.g.globalCompositeOperation = 'destination-out'; K.g.fill(new Path2D(A(x, 34, 86, 124))); K.g.restore(); K.R(x + 41, 34, 4, 124, '#a8c0f0'); K.R(x, 76, 86, 4, '#a8c0f0'); K.R(x, 118, 86, 4, '#a8c0f0'); for (const a of [-.6, .6]) K.L([x + 43, 77, x + 43 + Math.sin(a) * 42, 77 - Math.cos(a) * 42], '#a8c0f0', 3); K.R(x - 12, 158, 110, 7, '#c8d8fa'); }
    for (const x of [18, 172, 280, 434]) { K.R(x, 22, 28, 192, '#7e98d8'); K.sh([x + 18, 22, x + 28, 22, x + 28, 214, x + 18, 214], 'rgba(10,10,90,.38)'); K.sh([x + 3, 22, x + 7, 22, x + 7, 214, x + 3, 214], 'rgba(230,240,255,.4)'); K.R(x - 5, 16, 38, 9, '#ffd06a'); K.R(x - 5, 204, 38, 12, '#ffd06a'); }
    // бордовые знамёна: золото тут только для вида
    K.P([208, 22, 272, 22, 272, 150, 240, 166, 208, 150], '#a8284a'); K.P([213, 22, 267, 22, 267, 147, 240, 160, 213, 147], '#c83a58'); K.T('ВРЕМЯ —', 240, 122, 9, '#ffe09a'); K.T('ДЕНЬГИ', 240, 133, 9, '#ffe09a'); K.T('ваше — наши', 240, 143, 6.6, '#ffe09a');
    K.R(-2, 172, 484, 6, '#c8d8fa'); K.R(-2, 210, 484, 18, '#1a2058'); K.sh([0, 178, 480, 178, 480, 210, 0, 210], 'rgba(10,10,80,.25)'); beam(K, 330, 60, 86, 50, '#c8a8ff', .22); beam(K, 64, 60, 86, 50, '#c8a8ff', .22);
  }, { wrap: 1, light: .3, lift: .58 });
  add('ch3.mid.clock', 480, 76, K => {
    // кассы: круговая порука
    K.R(20, 40, 256, 6, '#eef2ff'); K.R(24, 46, 248, 30, '#5a3a78'); for (let i = 0; i < 3; i++) { const x = 28 + i * 82; K.R(x, 2, 76, 38, '#8aa4e0'); K.R(x + 5, 12, 66, 28, '#22306a'); K.gl(x + 38, 28, 34, '#7ac8ff', .5); K.R(x + 6, 50, 64, 20, '#6e4a90'); K.R(x + 9, 17, 58, 14, '#eef2ff'); K.T(['Окно 1: см. 2', 'Окно 2: см. 3', 'Окно 3: см. 1'][i], x + 38, 24.4, 7.2, '#c8283c'); K.T(String(i + 1), x + 38, 7, 8, '#22306a'); }
    // очередь из столбиков
    for (let i = 0; i < 4; i++) { const x = 304 + i * 46; K.R(x - 2, 30, 4, 42, '#ffd06a'); K.E(x, 28, 4.4, 4.4, '#ffd06a'); K.E(x, 74, 10, 3, '#c8902a'); if (i < 3) { K.Q(x + 2, 34, x + 23, 56, x + 44, 34, '#c83a58', 4); } }
    K.R(334, 6, 32, 20, '#eef2ff'); K.T('ОЧЕРЕДЬ', 350, 13, 6, '#22306a'); K.T('за очередью', 350, 20.6, 4.8, '#22306a');
  }, { wrap: 1, light: .1, lift: .42 });
  // часы без стрелок: стрелки крутит сцена. Центр картинки = ось
  add('ch3.clock', 112, 112, K => { K.gl(56, 56, 56, '#fff0b0', .5); K.E(56, 56, 50, 50, '#ffd06a', '#4a2410'); K.E(56, 56, 44, 44, '#c8882a', '#4a2410'); K.E(56, 56, 41, 41, '#fbfaff', '#4a2410'); K.sh([56, 15, 92, 36, 97, 56, 84, 86, 90, 60, 80, 34], 'rgba(80,90,190,.18)'); for (let i = 0; i < 60; i++) if (i % 5) { const a = i / 60 * TAU; K.E(56 + Math.cos(a) * 37.5, 56 + Math.sin(a) * 37.5, .8, .8, '#5a64a0', 0); } for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU - TAU / 4; K.T(String(i === 6 ? '6?' : i), 56 + Math.cos(a) * 32, 57 + Math.sin(a) * 32, 10, i === 6 ? '#c8283c' : '#22306a', { f: 'russo' }); } }, { ax: 56, ay: 56 });
  add('ch3.hand.h', 10, 30, K => { K.P([5, 1, 8, 8, 6.6, 28, 3.4, 28, 2, 8], '#22306a', INKY); }, { ax: 5, ay: 26 });
  add('ch3.hand.m', 8, 42, K => { K.P([4, 1, 6.4, 8, 5.4, 40, 2.6, 40, 1.6, 8], '#c8283c', '#3a0818'); }, { ax: 4, ay: 38 });

  // --- Полы, платформы, стены ---
  const CARPET = K => { K.G(0, 0, 240, 46, ['#2c4a94', '#1a2860']); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) K.R(i * 20, 9 + j * 13, 20, 13, (i + j) % 2 ? '#30509c' : '#28448a', K.ink && (i + j) % 2 ? 0 : undefined); K.R(-2, -2, 244, 10, '#b4d0f8'); K.L([0, 8, 240, 8], INKY, 1.6); K.L([0, .8, 240, .8], '#ffffff', 1.2); };
  add('ch3.carpet', 120, 46, CARPET, { wrap: 1, hatch: .8, lift: .4 });
  for (const [k, ramp] of [['.late', LATE], ['.gold', GOLD]]) add('ch3.carpet' + k, 120, 46, CARPET, { ramp, wrap: 1, hatch: .4, light: .25, lift: .6 });
  add('ch3.floor', 240, 46, K => { K.G(0, 0, 240, 46, ['#4a5c94', '#27346c']); for (let i = 0; i < 3; i++) { K.L([i * 80 + 40, 9, i * 80 + 40, 46], '#1c2858', 1.2); K.Q(i * 80 + 52, 20, i * 80 + 62, 26, i * 80 + 60, 36, '#1c2858', 1); } for (let i = 0; i < 12; i++) K.P([i * 20, 14, i * 20 + 10, 14, i * 20 + 4, 21, i * 20 - 6, 21], '#e8b83c', K.ink ? undefined : 0); K.wrap(240, () => K.P([0, 14, 4, 14, 4, 21, -6, 21], '#e8b83c', 0)); K.R(-2, -2, 244, 11, '#a8bce4'); K.L([0, 9, 240, 9], INKY, 1.6); }, { wrap: 1, hatch: .8, lift: .4 });
  add('ch3.marble', 240, 46, K => { for (const [y, h] of [[9, 9], [18, 11], [29, 18]]) for (let i = 0; i < 6; i++) K.R(i * 40, y, 40, h, (i + (y > 17) + (y > 28)) % 2 ? '#7a2c5a' : '#8aa0dc'); K.sh([0, 9, 240, 9, 240, 46, 0, 46], 'rgba(20,10,80,.24)'); K.R(-2, -2, 244, 11, '#e4ecff'); K.L([0, 9, 240, 9], INKY, 1.6); }, { wrap: 1, hatch: .8, lift: .35 });
  const plank = (id, h, hi, c, d, ln, mark) => { add(id, 120, h, K => { K.R(-3, .5, 126, h - 1, c); K.G(0, 1, 120, h * .34, [hi, hi]); K.G(0, h * .74, 120, h * .22, [d, d]); K.L([0, h * .38, 120, h * .38], d, .8); mark(K); K.L([0, .8, 120, .8], ln, 1.2); K.L([0, h - .8, 120, h - .8], ln, 1.6); }, { wrap: 1, hatch: .7 });
    for (const [e, f] of [['.l', 1], ['.r', -1]]) add(id + e, 6, h, K => K.at(f > 0 ? 0 : 6, 0, () => { K.R(.6, .6, 9, h - 1.2, c, ln, 2); K.R(2, 1.6, 5, h * .28, hi, 0); }, 1, 0, f), { ax: f > 0 ? 0 : 6, ay: 0 }); };
  plank('ch3.shelf', 14, '#ffffff', '#9ab8e8', '#4a68ac', INKY, K => { for (let i = 0; i < 4; i++) K.E(i * 30 + 15, 7.6, 1.6, 1.6, '#22306a', 0); });
  plank('ch3.paper', 12, '#ffffff', '#dfe6fa', '#a8b8e4', INKY, K => { for (const y of [6, 8.4]) K.L([0, y, 120, y], '#8a9ad0', .7); for (let i = 0; i < 3; i++) K.R(i * 40 + 20, 4.6, 5, 7, '#e8485a', 0); });
  add('ch3.block', 60, 164, K => { K.G(0, 0, 60, 164, ['#6a88c8', '#3f5aa0']); for (let j = 0; j < 6; j++) { K.R(4, 14 + j * 31, 52, 27, '#7a9cd4'); K.sh([4, 14 + j * 31, 56, 14 + j * 31, 53, 17 + j * 31, 7, 17 + j * 31], 'rgba(230,240,255,.5)'); K.R(21, 20 + j * 31, 18, 7, '#eef2ff'); K.R(23, 32 + j * 31, 14, 3, '#22306a', 0); } K.R(-2, -2, 64, 11, '#e4ecff'); K.L([0, 9, 60, 9], INKY, 1.6); K.L([0, .6, 60, .6], INKY, 1.4); }, { wrap: 1, hatch: .7, ay: 0 });

  // --- Дверь и вещи ---
  add('ch3.exit', 70, 104, K => { K.R(1, 12, 68, 92, '#c8d8fa', INKY, 2); K.R(9, 20, 52, 84, '#ffe9a0', INKY); if (!K.ink) { K.G(9.5, 20.5, 51, 83, ['#fff6c8', '#ffd87a', '#ffab5a']); K.gl(35, 64, 46, '#fffbe0', .8); } K.R(9, 20, 11, 84, '#8aa4e0', INKY); K.R(50, 20, 11, 84, '#8aa4e0', INKY); K.sh([15, 20, 20, 20, 20, 104, 15, 104], 'rgba(10,10,80,.3)'); K.R(20, 1, 30, 13, '#1a2450', INKY, 3); K.P([31, 4, 39, 4, 35, 11], '#ffb03c', '#1a2450'); K.R(63, 58, 4, 10, '#ffd06a', INKY); });
  add('ch3.cooler', 34, 82, K => { K.D('M7 30V8C7 3 11 1 17 1S27 3 27 8V30Z', '#8ad8ff', INKY); K.sh([10, 6, 14, 4, 13, 28, 10, 28], 'rgba(255,255,255,.7)'); K.E(20, 14, 2, 2, '#e0f6ff'); K.E(16, 21, 1.5, 1.5, '#e0f6ff'); K.R(3, 28, 28, 53, '#eef2ff', INKY, 3); K.sh([23, 30, 30, 30, 30, 80, 23, 80], 'rgba(40,50,140,.25)'); K.R(9, 35, 5, 5, '#3a7ae0', INKY); K.R(20, 35, 5, 5, '#e8485a', INKY); K.R(6, 46, 22, 3, '#8aa0d0', INKY); K.T('слухи', 17, 57, 7, '#22306a'); K.T('0,5 л', 17, 66, 7, '#22306a'); });
  add('ch3.tower', 44, 160, K => { papers(K, 7, 160, 30, 156, 5); K.R(6, 88, 32, 12, '#ffe05a', INKY); K.T('СРОЧНО', 22, 94.4, 6.6, '#8a2020'); K.R(9, 40, 30, 11, '#fff', INKY); K.T('вчера', 24, 46, 6.6, '#c8283c'); });
  add('ch3.spaghetti', 92, 92, K => { const p = (x, y, s) => { K.R(x, y, 44, 15, '#ffd05a', '#4a2410', 2); K.R(x + 9, y + 1, 26, 13, '#c8283c', 0); for (let i = 0; i < 3; i++) { K.L([x + 2, y + 4 + i * 3.4, x + 8, y + 4 + i * 3.4], '#fff0b0', 1); K.L([x + 36, y + 4 + i * 3.4, x + 42, y + 4 + i * 3.4], '#fff0b0', 1); } K.T('спагетти', x + 22, y + 7.8, 5.4, '#fff'); }; for (let r = 0; r < 6; r++) { p(1 + r % 2 * 2, 76 - r * 15); p(46 + r % 2, 76 - r * 15); } });
  add('ch3.pack', 48, 17, K => { K.R(1, 1, 46, 15, '#ffd05a', '#4a2410', 2); K.R(10, 2, 28, 13, '#c8283c', 0); for (let i = 0; i < 3; i++) { K.L([3, 5 + i * 3.4, 9, 5 + i * 3.4], '#fff0b0', 1); K.L([39, 5 + i * 3.4, 45, 5 + i * 3.4], '#fff0b0', 1); } K.T('спагетти', 24, 8.8, 5.8, '#fff'); });
  add('ch3.safe', 62, 64, K => { K.R(1, 1, 60, 58, '#5a74b8', INKY, 4); K.R(7, 7, 48, 46, '#7a98d8', INKY, 2); K.R(6, 58, 10, 5, '#22306a', INKY); K.R(46, 58, 10, 5, '#22306a', INKY); K.E(20, 24, 9, 9, '#ffd06a', INKY); for (let i = 0; i < 3; i++) K.L([20 + Math.cos(i * 1.05) * 12, 24 + Math.sin(i * 1.05) * 12, 20 - Math.cos(i * 1.05) * 12, 24 - Math.sin(i * 1.05) * 12], '#c8902a', 2); K.R(33, 14, 19, 20, '#ffe05a', INKY); K.T('тут', 42.5, 20, 6, '#22306a'); K.T('обед', 42.5, 28, 6, '#22306a'); K.R(11, 41, 40, 8, '#eef2ff', INKY); K.T('денег нет', 31, 45.4, 6.4, '#c8283c'); });
  add('ch3.trays', 60, 50, K => { for (const [y, s, n] of [[34, 'ВХОДЯЩИЕ', 5], [14, 'ЗАБЫТЫЕ', 3]]) { papers(K, 8, y + 3, 42, n * 3, y); K.P([1, y, 59, y, 55, y + 14, 5, y + 14], '#8aa4e0', INKY); K.T(s, 30, y + 7.4, 7.4, '#fff'); } });
  add('ch3.plant', 44, 70, K => { K.Q(22, 46, 20, 26, 30, 12, '#6a7a5a', 2.6); K.Q(22, 46, 24, 32, 12, 26, '#6a7a5a', 2); K.B([30, 13, 38, 12, 43, 24, 36, 21], '#a8a05a', INKY); K.B([12, 26, 5, 27, 2, 39, 9, 35], '#a8a05a', INKY); K.B([24, 26, 32, 25, 35, 34, 28, 33], '#8a9a5a', INKY); K.P([8, 46, 36, 46, 32, 69, 12, 69], '#e8485a', INKY); K.R(6, 43, 32, 6, '#ff6a78', INKY, 2); K.R(11, 52, 22, 12, '#eef2ff', INKY); K.T('полив', 22, 55.6, 5.6, '#22306a'); K.T('потом', 22, 61, 5.6, '#c8283c'); });
  add('ch3.rack', 60, 100, K => { K.L([30, 98, 30, 6], '#ffd06a', 4); for (const s of [-1, 1]) { K.Q(30, 22, 30 + s * 20, 22, 30 + s * 22, 6, '#ffd06a', 3); K.Q(30, 40, 30 + s * 13, 40, 30 + s * 15, 28, '#ffd06a', 3); K.Q(30, 90, 30 + s * 9, 86, 30 + s * 20, 98, '#ffd06a', 3.4); } K.E(30, 5, 4, 4, '#ffd06a', '#4a2410'); K.R(16, 52, 28, 12, '#eef2ff', INKY); K.T('18:00', 30, 58.4, 8, '#c8283c'); });
  add('ch3.lock', 44, 54, K => { K.Q(10, 26, 10, 3, 22, 3, '#c8d8fa', 6); K.Q(22, 3, 34, 3, 34, 26, '#c8d8fa', 6); K.R(3, 23, 38, 30, '#8aa0dc', INKY, 5); K.sh([5, 25, 39, 25, 37, 29, 7, 29], 'rgba(255,255,255,.55)'); K.E(22, 35, 5, 5, '#22306a', INKY); K.P([20, 37, 24, 37, 26, 47, 18, 47], '#22306a', INKY); });
  add('ch3.poster', 56, 72, K => { K.R(1, 1, 54, 70, '#22306a', INKY); K.R(5, 5, 46, 34, '#7ac8f0', INKY); K.P([5, 39, 20, 14, 30, 27, 37, 19, 51, 39], '#eef2ff', INKY); K.E(20, 11, 2, 2, '#e8485a'); K.T('ТЕРПЕНИЕ', 28, 48, 8.6, '#ffd06a'); K.T('скоро будет', 28, 57, 6.4, '#eef2ff'); K.T('(ждите)', 28, 65, 6, '#eef2ff'); });
  add('ch3.lamp', 40, 40, K => { K.gl(13, 26, 13, '#ffd070', .9); K.R(18, 36, 20, 4, '#22306a', INKY, 1); K.L([28, 36, 32, 20, 18, 8], '#c8d8fa', 2.6); K.P([22, 2, 25, 11, 12, 24, 3, 17], '#e8485a', INKY); K.E(8, 21, 6, 3, '#fff2b0', INKY, .65); });
})();
