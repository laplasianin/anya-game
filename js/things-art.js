// Предметы-наброски: облако, цветок, чайник, книга, диван, бюст, дверь, принтер, клерк, печать, шуба, пень, лужа, таз.
// Всё рисуется кодом в загрузке. Имена: <вид> (из него карандаш), <вид>.<цвет>.<кадр>, <вид>.<цвет> = кадр 0.
// Координаты в игровых единицах, (0, 0) — опора: у облака центр тела, у остальных середина низа на земле. Плотность 2 точки на единицу.
(() => {
  const S = 2, TAU = Math.PI * 2, LINE = [38, 16, 28];
  const hex = h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  // Краски: контур, затем пять тонов от тени к блику (тени уводим в холод, свет в тепло)
  const C = {};
  for (const [k, v] of Object.entries({
    wood: '3a1408 6e2f16 94471f b9642c d98a44 f3b86e', red: '3a0810 7a0f1e a81528 d4232f f2504a ffa08c', gold: '4a1f06 94500c c97a12 efa51e ffcf4a fff4b0',
    cream: '4a2a1c b07c52 d8a878 f0cc9c fce4bc fff8e4', white: '34406a 8498c8 aabfe2 d0def4 edf4fd ffffff', storm: '101c4a 26408c 3560b8 5486d8 86b4f0 c8e4ff',
    water: '123a7a 2466c4 368ae0 5eb2f4 9cdaff eefaff', candy: '5e1444 b43c7c dc5c9c f688bc ffb4d6 ffe6f2', sun: '6a2a04 d87a0c f49c14 ffc22c ffe264 fffad0',
    steel: '1e2438 4c5870 74849c a2b2c6 d0dce8 ffffff', marble: '383246 8a8498 aea8ba d0ccd8 ece9f0 ffffff', teal: '06282e 125058 1a7072 2a9490 5cc0b0 b0ecd8',
    green: '0e2e16 1f5a28 2f8030 52a83c 8cd054 daf694', purple: '24103e 4c2a80 6c42ac 9060d0 b890ec e8d6ff', fur: '2e0e08 5c2612 80401e a65a2c c87c44 e8ac70',
    skin: '4a1c14 b8684a d98a64 f0ad84 fdcba4 ffe8d0', dark: '0c0a16 1c1a2e 2c2a44 424060 625f82 9e9cba', paper: '3a3450 b4a894 d6cbb2 eee5cc fcf6e4 ffffff',
    grey: '1c1c2a 44465a 5e6276 7c8296 a0a8b8 ced4de', mud: '2c120a 5a2e1a 784226 965a36 b67a4e d6a274', plum: '2c0a24 5c1c48 802c5e a6447a cc6c9a f0a8c4',
    rubber: '3e0a10 8c1424 b81e30 de3440 fa625c ffb4a4', sand: '4a2a14 a47440 c49654 dcb670 f0d494 fff0c4', lining: '2a0614 4e0c20 6c142c 8a1e38 a83048 c84c60',
  })) C[k] = v.split(' ').map(hex);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // --- Формы ---
  const El = (x, y, rx, ry = rx, a = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, a, 0, TAU); return p; };
  const Rr = (x, y, w, h, r = 2) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
  const Pg = (...a) => { const p = new Path2D(); for (let i = 0; i < a.length; i += 2) i ? p.lineTo(a[i], a[i + 1]) : p.moveTo(a[i], a[i + 1]); p.closePath(); return p; };
  const curve = (a, close) => { // гладкая кривая через точки
    const p = new Path2D(), n = a.length / 2, X = i => a[(close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))) * 2], Y = i => a[(close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))) * 2 + 1];
    p.moveTo(X(0), Y(0)); for (let i = 0; i < (close ? n : n - 1); i++) p.bezierCurveTo(X(i) + (X(i + 1) - X(i - 1)) / 6, Y(i) + (Y(i + 1) - Y(i - 1)) / 6, X(i + 1) - (X(i + 2) - X(i)) / 6, Y(i + 1) - (Y(i + 2) - Y(i)) / 6, X(i + 1), Y(i + 1)); if (close) p.closePath(); return p;
  };
  const Bl = (...a) => curve(a, 1), Ln = (...a) => curve(a, 0);
  const Un = (...ps) => { const p = new Path2D(); for (const q of ps) p.addPath(q); return p; };
  const Star = (x, y, n, r1, r2, a0 = 0) => { const a = []; for (let i = 0; i < n * 2; i++) { const t = a0 + i / n * Math.PI, r = i % 2 ? r2 : r1; a.push(x + Math.cos(t) * r, y + Math.sin(t) * r); } return Pg(...a); };
  const Drop = (x, y, r) => { const p = new Path2D(); p.moveTo(x, y - r * 2.1); p.bezierCurveTo(x + r * .3, y - r * 1.2, x + r, y - r * .7, x + r, y); p.arc(x, y, r, 0, Math.PI); p.bezierCurveTo(x - r, y - r * .7, x - r * .3, y - r * 1.2, x, y - r * 2.1); return p; };
  // Меховой край: шипы вдоль замкнутой ломаной
  const Fur = (a, len = 3, step = 3, sd = 1) => {
    const n = a.length / 2, pts = []; let area = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n; area += a[i * 2] * a[j * 2 + 1] - a[j * 2] * a[i * 2 + 1]; } const w = area > 0 ? 1 : -1;
    const X = i => a[(i + n) % n * 2], Y = i => a[(i + n) % n * 2 + 1], at = (i, t) => [0, 1].map(k => { const g = k ? Y : X, p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); return .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t); });
    for (let i = 0; i < n; i++) { const L = Math.hypot(X(i + 1) - X(i), Y(i + 1) - Y(i)), m = Math.max(1, Math.round(L / step)); for (let k = 0; k < m; k++) { const p = at(i, k / m), q = at(i, (k + .7) / m), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, h = len * (.55 + .6 * rnd(sd * 31 + i * 7 + k)); pts.push(p[0], p[1], q[0] + dy / l * w * h + dx * .35, q[1] - dx / l * w * h + dy * .35); } } return Pg(...pts);
  };

  // --- Холст с объёмом: каждая часть = маска, выпуклость по расстоянию до края, свет сверху слева, пять тонов с сеткой, тёмный контур ---
  const scratch = {};
  function paper(x0, y0, x1, y1) {
    const W = Math.round((x1 - x0) * S), H = Math.round((y1 - y0) * S), n = W * H, key = W + 'x' + H, out = Sketch.mk(W, H), og = out.getContext('2d'), im = og.createImageData(W, H), d = im.data, sil = new Uint8Array(n);
    const t = scratch.key === key ? scratch.t : (scratch.key = key, scratch.t = Sketch.mk(W, H)), g = t.getContext('2d', { willReadFrequently: true }); let tf = [1, 0, 0, 1, 0, 0], prev = null;
    const D = new Float32Array(n), Z = new Float32Array(n), Q = new Float32Array(n);
    function mask(path, w) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(S, 0, 0, S, -x0 * S, -y0 * S); g.transform(...tf); g.fillStyle = g.strokeStyle = '#000';
      if (w) { g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(path); } else g.fill(path);
      const a = g.getImageData(0, 0, W, H).data, m = new Uint8Array(n); let bx0 = W, bx1 = -1, by0 = H, by1 = -1;
      for (let i = 0, y = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (a[i * 4 + 3] > 120) { m[i] = 1; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; } return { m, bx0, bx1, by0, by1 };
    }
    const px = (i, c, a, o) => { const j = i * 4, u = a >= 1 ? 1 : a, b = d[j + 3] / 255, r = u + b * (1 - u); if (r <= 0) return; for (let k = 0; k < 3; k++) d[j + k] = (c[k] * u + d[j + k] * b * (1 - u)) / r; d[j + 3] = r * 255; if (!o.fx) sil[i] = 1; };
    const s = {
      // объёмная часть. r скругление, t сдвиг тона, g перепад сверху вниз, k контраст, tex фактура, in внутри прошлой, w линия-трубка, nl без контура, fx без общего контура, a прозрачность, sh тень на нижних
      p(ram, path, o = {}) {
        const c = typeof ram === 'string' ? C[ram] : ram, q = mask(path, o.w), m = q.m; if (o.in && prev) for (let i = 0; i < n; i++) m[i] &= prev[i]; if (!o.in && !o.keep) prev = m; if (q.bx1 < 0) return s;
        const { bx0, bx1, by0, by1 } = q, R = (o.r || 6) * S, big = 99;
        for (let y = by0; y <= by1; y++) for (let x = bx0, i = y * W + x; x <= bx1; x++, i++) D[i] = m[i] ? Math.min(big, 1 + (x > bx0 ? D[i - 1] : 0), 1 + (y > by0 ? D[i - W] : 0), 1.4 + (x > bx0 && y > by0 ? D[i - W - 1] : 0), 1.4 + (x < bx1 && y > by0 ? D[i - W + 1] : 0)) : 0;
        for (let y = by1; y >= by0; y--) for (let x = bx1, i = y * W + x; x >= bx0; x--, i--) if (m[i]) D[i] = Math.min(D[i], 1 + (x < bx1 ? D[i + 1] : 0), 1 + (y < by1 ? D[i + W] : 0), 1.4 + (x < bx1 && y < by1 ? D[i + W + 1] : 0), 1.4 + (x > bx0 && y < by1 ? D[i + W - 1] : 0));
        for (let y = by0; y <= by1; y++) for (let x = bx0, i = y * W + x; x <= bx1; x++, i++) { const u = 1 - Math.min(1, D[i] / R); Z[i] = m[i] ? R * Math.sqrt(1 - u * u) : 0; }
        for (let k = 0; k < 3; k++) { for (let y = by0; y <= by1; y++) for (let x = bx0, i = y * W + x; x <= bx1; x++, i++) if (m[i]) { let v = Z[i] * 2, e = 2; if (x > bx0 && m[i - 1]) { v += Z[i - 1]; e++; } if (x < bx1 && m[i + 1]) { v += Z[i + 1]; e++; } if (y > by0 && m[i - W]) { v += Z[i - W]; e++; } if (y < by1 && m[i + W]) { v += Z[i + W]; e++; } Q[i] = v / e; } for (let y = by0; y <= by1; y++) for (let x = bx0, i = y * W + x; x <= bx1; x++, i++) if (m[i]) Z[i] = Q[i]; }
        if (o.sh) for (let y = by0; y <= by1; y++) for (let x = bx0, i = y * W + x; x <= bx1; x++, i++) if (m[i] && x + 2 < W && y + 4 < H) { const j = i + 2 + W * 4; if (!m[j] && sil[j] && d[j * 4 + 3] > 200) { const z = j * 4; if (D[i] < 6) { d[z] = d[z] * .72; d[z + 1] = d[z + 1] * .68; d[z + 2] = d[z + 2] * .78; } } }
        const hh = Math.max(1, by1 - by0), K = o.k ?? 1, T0 = .5 + (o.t || 0), gr = o.g ?? .16;
        for (let y = by0; y <= by1; y++) for (let x = bx0, i = y * W + x; x <= bx1; x++, i++) if (m[i]) {
          if (!o.nl && D[i] < 1.3) { px(i, c[0], o.a ?? 1, o); continue; }
          const z = Z[i], l = x > bx0 && m[i - 1] ? Z[i - 1] : z - 1, r = x < bx1 && m[i + 1] ? Z[i + 1] : z - 1, u = y > by0 && m[i - W] ? Z[i - W] : z - 1, b = y < by1 && m[i + W] ? Z[i + W] : z - 1, nx = (l - r) / 2, ny = (u - b) / 2, il = 1 / Math.sqrt(nx * nx + ny * ny + 1);
          let v = T0 + ((-.5 * nx - .66 * ny) * il + (il - 1) * .25) * .62 * K + gr * (.5 - (y - by0) / hh);
          if (o.tex) v += o.tex(x / S + x0, y / S + y0, x, y);
          const f = v * 5 + BAY[(y & 3) * 4 + (x & 3)] * (o.dz ?? .55); px(i, c[1 + Math.max(0, Math.min(4, Math.floor(f)))], o.a ?? 1, o);
        } return s;
      },
      // плоское пятно цветом; col — hex или [краска, тон]
      f(col, path, o = {}) { const q = mask(path, o.w), c = Array.isArray(col) ? C[col[0]][col[1]] : hex(col); for (let i = 0; i < n; i++) if (q.m[i] && (!o.in || prev && prev[i]) && (!o.on || sil[i])) {
          let a = o.a ?? 1; if (o.fade) { const x = i % W, y = i / W | 0, v = (o.fade === 'x' ? W - x : y) / S / 34; a *= Math.min(1, Math.floor(v * 5 + BAY[(y & 3) * 4 + (x & 3)] + .5) / 5); if (a <= 0) continue; } px(i, c, a, o); // луч тает к краю листа
        } return s; },
      l(col, w, path, o = {}) { return s.f(col, path, { ...o, w }); },
      tf(x = 0, y = 0, a = 0, sx = 1, sy = sx) { const k = Math.cos(a), z = Math.sin(a); tf = [k * sx, z * sx, -z * sy, k * sy, x, y]; return s; }, id() { tf = [1, 0, 0, 1, 0, 0]; return s; },
      // мягкий ореол ступенями, только по пустому месту
      glow(x, y, r, col = 'ffe070', a = .34) { const c = hex(col), rx = Math.min(r, x - x0, x1 - x), ru = Math.min(r, y - y0), rd = y1 > 6 ? Math.min(r, y1 - y) : r; for (let i = 0, yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++, i++) if (d[i * 4 + 3] < 10) { const q = 1 - Math.hypot((xx / S + x0 - x) / rx, (yy / S + y0 - y) / (yy / S + y0 < y ? ru : rd)); if (q > 0) { const v = Math.floor(q * 4 + BAY[(yy & 3) * 4 + (xx & 3)] * .9 + .5) / 4; if (v > 0) px(i, c, a * Math.min(1, v), { fx: 1 }); } } return s; },
      done() { const m = sil; for (let i = 0, y = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (!m[i]) { const near = x && m[i - 1] || x < W - 1 && m[i + 1] || y && m[i - W] || y < H - 1 && m[i + W]; if (near) { const j = i * 4; d[j] = LINE[0]; d[j + 1] = LINE[1]; d[j + 2] = LINE[2]; d[j + 3] = 255; } } og.putImageData(im, 0, 0); return out; },
    }; return s;
  }

  // --- Фактуры ---
  const N = Sketch.noise;
  const tex = {
    wood: (x, y) => (N(x * .5, y * 4) - .5) * .5, woodV: (x, y) => (N(x * 4, y * .45) - .5) * .5, bark: (x, y) => (N(x * 2.4 + y * .2, y * .22) - .5) * .95,
    cloth: (x, y, i, j) => (N(x * .9, y * .9) - .5) * .18 + ((i + j) % 4 === 0 ? -.05 : 0), stone: (x, y) => (N(x * .55, y * .55) - .5) * .28 + (N(x * 3, y * 3) > .82 ? -.14 : 0),
    fur: (x, y) => (N(x * 1.5 + y * .5, y * .42) - .5) * .8 + (N(x * .4, y * .4) - .5) * .25, fluff: (x, y) => (N(x * 1.1 - y * .6, y * .7 + x * .3) - .5) * .62, soft: (x, y) => (N(x * .35, y * .35) - .5) * .22,
    wave: (x, y) => (N(x * .35, y * 1.7) - .5) * .7, fall: (x, y) => (N(x * 1.5, y * .16) - .5) * .95, dirt: (x, y) => (N(x * .9, y * .9) - .5) * .5,
  };
  const INK = '1c0c1c';

  // --- Лица ---
  // e: open | wow | happy | sleep | angry | sad | tight; m: smile grin flat frown o teeth smirk wave tongue ''; gap — полрасстояния между глазами
  let pen = false; // набросок: глаза проще и крупнее, иначе карандаш их замажет
  function face(s, x, y, k = 1, o = {}) {
    if (pen) o = { ...o, gap: (o.gap || 6) * 1.12, cheek: '', e: 'pen' };
    const gap = (o.gap || 6) * k, w = (o.w || 3.1) * k, h = (o.h || 4.3) * k, L = o.look || [.6, .2], e = o.e || 'open', col = o.ink || INK;
    for (const q of [-1, 1]) {
      const ex = x + q * gap, r = e === 'wow' ? 1.18 : 1;
      if (e === 'pen') { s.f('4a3a4c', El(ex, y, w * 1.12 + .5, h * 1.08 + .5)); s.f('ffffff', El(ex, y, w * 1.12, h * 1.08)); s.f('1a1020', El(ex + L[0] * w * .45, y + L[1] * h * .4, w * .46, h * .46)); }
      else if (e === 'happy') s.l(col, 1.5 * k ** .5, Ln(ex - w, y + h * .3, ex, y - h * .5, ex + w, y + h * .3)); else if (e === 'sleep') s.l(col, 1.4 * k ** .5, Ln(ex - w, y, ex, y + h * .4, ex + w, y));
      else if (e === 'tight') s.l(col, 1.4 * k ** .5, Pg(ex - q * w * .9, y - h * .5, ex + q * w * .7, y, ex - q * w * .9, y + h * .5, ex + q * w * .7, y));
      else {
        s.f(col, El(ex, y, w * r + .7, h * r + .7)); s.f('ffffff', El(ex, y, w * r, h * r));
        const z = e === 'wow' ? .42 : .64; s.f('1a1020', El(ex + L[0] * w * .5, y + L[1] * h * .45, w * z, h * z)); s.f('ffffff', El(ex + L[0] * w * .5 - w * .2, y + L[1] * h * .45 - h * .26, Math.max(.6, w * .24)));
        if (e === 'angry' || e === 'sad') { const a = e === 'angry' ? q : -q, lid = o.lid || 'c0c0c0'; s.f(lid, Pg(ex - w - 1.2, y - h - 1.4, ex + w + 1.2, y - h - 1.4, ex + w + 1.2, y - h * (a > 0 ? .95 : .1), ex - w - 1.2, y - h * (a > 0 ? .1 : .95))); s.l(col, 1.5 * k ** .5, Ln(ex - w - .4, y - h * (a > 0 ? .1 : .95), ex + w + .4, y - h * (a > 0 ? .95 : .1))); }
      }
      if (o.brow !== undefined) s.l(o.browc || col, 1.7 * k ** .5, Ln(ex - w, y - h * 1.55 + -q * o.brow * k, ex + w, y - h * 1.55 + q * o.brow * k * 1));
      if (o.cheek) s.f(o.cheek, El(x + q * (gap + w * 1.15), y + h * 1.25, w * .75, w * .45));
      if (o.tears) { s.f('4a9cf0', Un(El(ex + q * w * .5, y + h * 1.15, 1.2 * k), Rr(ex + q * w * .5 - 1.1 * k, y + h * .8, 2.2 * k, o.tears * k, 1))); s.f('d4f0ff', Rr(ex + q * w * .5 - .5 * k, y + h * .9, .7 * k, o.tears * k * .8, 0)); }
    }
    const my = y + (o.my || 6.6) * k, mx = x + (o.mx || L[0] * .8) * k, b = (o.mw || 3.2) * k, lw = 1.3 * k ** .5;
    switch (o.m || 'smile') {
      case 'smile': s.l(col, lw, Ln(mx - b, my - .8 * k, mx, my + 1.1 * k, mx + b, my - .8 * k)); break; case 'flat': s.l(col, lw, Ln(mx - b, my, mx + b, my)); break; case 'frown': s.l(col, lw, Ln(mx - b, my + 1.2 * k, mx, my - .8 * k, mx + b, my + 1.2 * k)); break;
      case 'smirk': s.l(col, lw, Ln(mx - b, my + .4 * k, mx + b * .2, my + .7 * k, mx + b, my - 1.3 * k)); break; case 'wave': s.l(col, lw, Ln(mx - b, my, mx - b * .5, my - 1.2 * k, mx, my, mx + b * .5, my + 1.2 * k, mx + b, my)); break;
      case 'o': s.f(col, El(mx, my + .6 * k, b * .62, b * .82)); s.f('b83048', El(mx, my + 1.4 * k, b * .3, b * .34)); break;
      case 'grin': { const p = new Path2D(); p.moveTo(mx - b * 1.15, my - 1.2 * k); p.quadraticCurveTo(mx, my - .2 * k, mx + b * 1.15, my - 1.2 * k); p.bezierCurveTo(mx + b, my + 4.6 * k, mx - b, my + 4.6 * k, mx - b * 1.15, my - 1.2 * k); s.l(col, 1.3, p); s.f('7a1428', p); s.f('ff7c88', El(mx, my + 2.7 * k, b * .6, 1.3 * k)); s.f('ffffff', Pg(mx - b * .85, my - .9 * k, mx + b * .85, my - .9 * k, mx + b * .7, my + .4 * k, mx - b * .7, my + .4 * k)); break; }
      case 'teeth': s.f(col, Rr(mx - b * 1.2, my - 1.6 * k, b * 2.4, 4.2 * k, 1.4 * k)); s.f('ffffff', Rr(mx - b * 1.2 + .8, my - 1.6 * k + .8, b * 2.4 - 1.6, 4.2 * k - 1.6, .8 * k)); for (let i = 1; i < 4; i++) s.f(col, Rr(mx - b * 1.2 + b * .6 * i - .25, my - 1.6 * k, .5, 4.2 * k, 0)); s.f(col, Rr(mx - b, my + .3 * k, b * 2, .5, 0)); break;
      case 'tongue': s.l(col, lw, Ln(mx - b, my - .8 * k, mx, my + .9 * k, mx + b, my - .8 * k)); s.f(col, Rr(mx, my, b * .95, 3.6 * k, 1.5 * k)); s.f('ff6c84', Rr(mx + .6, my, b * .95 - 1.2, 3.6 * k - .7, 1.2 * k)); break; case ' ': break;
    } return s;
  }
  const spark = (s, x, y, r, col = 'fff6c0') => s.f('f0a020', Star(x, y, 4, r + 1, r * .4 + .6), { fx: 1 }).f(col, Star(x, y, 4, r, r * .3), { fx: 1 });
  const puff = (s, x, y, r, ram = 'white') => s.p(ram, Un(El(x, y, r), El(x - r * .9, y + r * .35, r * .66), El(x + r * .9, y + r * .3, r * .7)), { r: r * .8, t: .22 });
  const drop = (s, x, y, r = 2) => s.f(['water', 1], Drop(x, y, r + .8), { fx: 1 }).f(['water', 3], Drop(x, y, r), { fx: 1 }).f('ffffff', El(x - r * .3, y - r * .1, r * .32), { fx: 1 });
  // Лужа с волнами: низ синих предметов
  const pool = (s, x, w, h, i = 0) => { s.p('water', El(x, -h * .5, w, h * .5), { r: 3, tex: tex.wave, t: .06 }); for (let k = 0; k < 3; k++) s.f('eefaff', El(x + (k - 1) * w * .5 + Math.sin(i * 2.1 + k) * w * .08, -h * .5 + (k % 2 - .5) * h * .3, w * .14, .5)); return s; };
  // Пружина от y0 до y1
  const spring = (s, x, y0, y1, w, n = 4, ram = 'steel') => { for (let k = 0; k < n; k++) { const a = y0 + (y1 - y0) * k / n, b = y0 + (y1 - y0) * (k + 1) / n; s.p(ram, Ln(x + w, a, x - w, (a * .6 + b * .4)), { w: 1.8, r: 1, t: -.25 }); } for (let k = 0; k < n; k++) { const a = y0 + (y1 - y0) * k / n, b = y0 + (y1 - y0) * (k + 1) / n; s.p(ram, Ln(x - w, (a * .6 + b * .4), x + w, b), { w: 2.8, r: 1.4, t: .15 }); } return s; };
  const rays = (s, x, y, n, r1, r2, a0, wd = .1) => { for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU, l = k % 2 ? r2 * .86 : r2, p = (r, q) => [x + Math.cos(a + q) * r, y + Math.sin(a + q) * r]; s.p('sun', Pg(...p(r1, -wd), ...p(l, 0), ...p(r1, wd)), { r: 2, t: .1 }); } return s; };

  // --- Объявление ---
  const keep = new Map();
  function add(id, box, n, draw, o = {}) {
    const one = (name, i) => () => { let a = keep.get(name)?.deref(); if (!a) { const s = paper(...box); pen = !id.includes('.'); draw(s, i); pen = false; a = Sketch.art(s.done(), { px: S, ax: -box[0], ay: -box[1], halo: 2, seed: 3 + i, ...o }); keep.set(name, new WeakRef(a)); } return a; };
    if (!id.includes('.')) return Art.add(id, one(id, 0)); // набросок
    for (let i = 0; i < n; i++) Art.add(id + '.' + i, one(id + '.' + i, i)); Art.add(id, one(id + '.0', 0));
  }
  // ===== ОБЛАКО: 96×40, опора в центре тела =====
  const LOBES = [[-33, 6, 14], [33, 6, 14], [-17, -6, 14.5], [17, -5, 14], [0, -8, 14], [-20, 9, 11], [21, 9, 11], [0, 7, 14]];
  const lobes = (s, ram, k = 1, o = {}) => { const L = o.L || LOBES; s.p(ram, Un(...L.map(([x, y, r]) => El(x * k, y, r))), { r: 9 }); for (const [x, y, r] of L) s.p(ram, El(x * k, y, r - .7), { nl: 1, r: r * .9, keep: 1, t: .13, k: .85, tex: tex.soft, ...o }); return s; };
  add('cloud', [-50, -23, 50, 23], 1, s => { lobes(s, 'white'); face(s, 0, 1, 1.1, { m: 'smile', look: [.4, .5], cheek: 'f4b8cc' }); }, { boil: 3 });
  add('cloud.blue', [-50, -23, 50, 41], 3, (s, i) => {
    for (const [x, l, p] of [[-34, 5, 0], [-22, 8, 1], [-9, 6, 2], [8, 9, 0], [20, 5, 1], [33, 7, 2]]) { const y = 20 + (p + i) % 3 * 6; drop(s, x, y + 6, 1.7 + l * .08); }
    s.p('storm', Un(...[[-36, 13, 4, 9], [-24, 15, 3, 9], [-12, 15, 4, 10], [2, 16, 5, 9], [14, 16, 3, 9], [25, 15, 4, 8], [36, 13, 3, 8]].map(([x, y, w, h], j) => El(x, y, w, h * (.75 + .25 * Math.sin(i * 2.1 + j))))), { r: 3, t: -.05 });
    lobes(s, 'storm', 1); face(s, 0, 1, 1.15, { e: 'sad', m: 'wave', look: [0, .7], lid: '5486d8', cheek: '9cc4ff', tears: 6 });
  });
  add('cloud.red', [-52, -29, 52, 47], 3, (s, i) => { // вата на палочке: верх плоский, на нём прыгают
    const q = [1, .82, 1.07][i], y = (1 - q) * 20;
    s.p('paper', Pg(-7, 14, 7, 14, 1.6, 46, -1.6, 46), { r: 3 }); for (let k = 0; k < 4; k++) s.f('e0486c', Pg(-6 + k * 1.3, 19 + k * 6, 6 - k * 1.3, 16 + k * 6, 6 - k * 1.3, 18.4 + k * 6, -6 + k * 1.3, 21.4 + k * 6), { in: 1 });
    s.tf(0, y, 0, 2 - q > 1 ? 1 + (1 - q) * .12 : 1, q);
    const L = [[-34, 1, 14], [34, 1, 14], [-22, -7, 14], [22, -7, 14], [0, -8, 14.5], [-25, 9, 12], [25, 9, 12], [-10, 11, 12], [11, 11, 12]]; lobes(s, 'candy', 1, { L, tex: (x, y) => Math.sin(Math.hypot(x, (y - 4) * 1.6) * .85 + Math.atan2(y, x) * 2) * .16 });
    for (const [x, y, r, a] of [[-31, 0, 7, .2], [30, 1, 7, 2.6], [-16, -12, 5, 1], [17, -12, 5, 2]]) { const p = new Path2D(); for (let t = 0; t < 9; t += .4) { const z = r * (1 - t / 10); p[t ? 'lineTo' : 'moveTo'](x + Math.cos(t + a) * z, y + Math.sin(t + a) * z * .8); } s.l('ffe6f2', 1.1, p, { a: .8 }); }
    face(s, 0, 0, 1.15, { e: i === 1 ? 'tight' : 'happy', m: i === 1 ? 'teeth' : 'tongue', cheek: 'f0508c' }); s.id();
    for (const [x, y] of [[-40, -8], [38, -9], [-6, -18], [8, 14]]) s.f('ffffff', Star(x, y + 2, 4, 2.2, .8), { on: 1 });
  });
  add('cloud.yellow', [-50, -37, 50, 25], 3, (s, i) => {
    s.glow(0, -5, 50); rays(s, 0, -5, 16, 21, 32, i * TAU / 48, .13); s.p('sun', El(0, -5, 21.5), { r: 20, t: .14, k: .8 });
    face(s, 0, -8, 1.35, { e: 'happy', m: 'grin', cheek: 'ff8a3c' });
    const L = [[-38, 11, 9], [-27, 14, 9], [-29, 6, 9], [-16, 17, 6.5], [38, 12, 8.5], [28, 15, 8.5], [31, 7, 8], [17, 18, 6]]; for (const d of [-1, 1]) { const P = L.filter(q => q[0] * d > 0); lobes(s, 'white', 1, { L: P }); }
  });

  // ===== ЦВЕТОК в горшке: 30×46 =====
  const pot = (s, ram = 'red') => { s.p(ram, Pg(-8.5, -13, 8.5, -13, 6.5, 0, -6.5, 0), { r: 4 }); s.p(ram, Rr(-10.5, -16.5, 21, 5, 1.5), { r: 2, sh: 1, t: .08 }); };
  const leaf = (s, x, y, a, l = 10, w = 3.4) => { s.p('green', (() => { const p = new Path2D(), c = Math.cos(a), z = Math.sin(a); p.moveTo(x, y); p.quadraticCurveTo(x + c * l * .4 - z * w * 1.6, y + z * l * .4 + c * w * 1.6, x + c * l, y + z * l); p.quadraticCurveTo(x + c * l * .4 + z * w * 1.6, y + z * l * .4 - c * w * 1.6, x, y); return p; })(), { r: 3, t: .08 }); s.l(['green', 1], .5, Ln(x, y, x + Math.cos(a) * l * .8, y + Math.sin(a) * l * .8), { in: 1 }); };
  add('flower', [-17, -51, 17, 1], 1, s => {
    s.p('green', Ln(0, -15, 1, -22, 0, -30), { w: 3, r: 1.5 }); leaf(s, 0, -18, -.5); leaf(s, 0, -17, Math.PI + .5); pot(s, 'sand');
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + .2; s.p('white', El(Math.cos(a) * 9, -34 + Math.sin(a) * 9, 5.4, 4, a), { r: 4 }); } s.p('gold', El(0, -34, 8.6), { r: 8, t: .1 }); face(s, 0, -35.5, .74, { gap: 4.8, look: [.6, .3], cheek: 'f0905c', my: 6 });
  }, { boil: 3 });
  add('flower.blue', [-17, -50, 30, 1], 3, (s, i) => { // колокольчик-лейка: голова свисла, капает роса
    const b = [0, .6, 1.2][i]; pool(s, 14, 9, 3.4, i); drop(s, 14, -9 + i * 3, 2.1); if (i !== 1) drop(s, 19, -13 + i * 4, 1.4);
    s.p('green', Ln(-4, -15, -7, -30, -3, -43, 7, -46, 13, -40), { w: 3, r: 1.5 }); leaf(s, -6, -22, Math.PI + .7, 9); leaf(s, -5, -18, -.35, 9); s.tf(-4); pot(s, 'storm'); s.id();
    s.tf(13, -40 + b * .5, -.12); s.p('storm', Bl(-3, 0, 3, 0, 7.5, 7, 8, 15, 11.5, 20, 6, 21, 3.5, 23.5, 0, 21, -3.5, 23.5, -6, 21, -11.5, 20, -8, 15, -7.5, 7), { r: 7, t: .14 }); s.p('green', Pg(-4.5, 3, 0, -2.5, 4.5, 3, 2, 2, 0, 5, -2, 2), { r: 2 });
    face(s, 0, 11, .7, { gap: 4.2, e: 'sad', lid: '86b4f0', look: [0, .8], m: 'frown', my: 6.3, tears: 5 }); s.id();
  });
  add('flower.red', [-17, -48, 54, 1], 3, (s, i) => { // бутон-кулак на стебле-пружине: замах, удар, рукопожатие
    const [hx, hy] = [[4, -34], [27, -31], [21, -30]][i]; if (i === 1) for (const y of [-40, -31, -22]) s.l('fff0c0', 1.4, Ln(-6 + Math.abs(y + 31) * .6, y, 6, y), { fx: 1 });
    if (i === 0) s.p('green', Ln(-2, -15, 5, -19, -9, -22, 2, -26, -8, -30, 0, -33), { w: 3.2, r: 1.6 }); else s.p('green', Ln(-2, -15, -3, -23, 5, -29, hx - 6, hy), { w: 3.4, r: 1.7 }); leaf(s, -2, -17, Math.PI + .5, 10); leaf(s, -1, -16, -.25, 8); s.tf(-2); pot(s, 'red'); s.id();
    s.tf(hx, hy); s.p('green', Star(-7, 0, 5, 8, 4, 0), { r: 3 }); 
    if (i < 2) { s.p('rubber', Bl(-8, -7, 0, -11, 9, -10, 13, -4, 13, 4, 9, 10, 0, 11, -8, 7), { r: 9, t: .06 }); for (const y of [-5, .2, 5.4]) s.p('rubber', El(11, y, 4.4, 3), { r: 3, t: .1 }); s.p('rubber', Bl(-4, 5, 3, 3.5, 8, 6, 7, 10, 0, 11, -5, 10), { r: 3, t: .14, sh: 1 }); face(s, -.5, -4, .72, { gap: 4, e: 'angry', lid: 'de3440', look: [1, .2], m: ' ' }); if (i === 1) s.p('gold', Star(20, -9, 4, 5, 1.8), { r: 2 }).p('gold', Star(21, 9, 4, 4, 1.4), { r: 2 }); }
    else { s.p('rubber', Bl(-8, -6, 0, -9, 7, -7, 8, 0, 6, 7, 0, 9, -8, 6), { r: 8, t: .08 }); for (const [y, a] of [[-4, -.12], [-.4, 0], [3.2, .1], [6.4, .25]]) s.p('rubber', El(11, y, 7, 2.3, a), { r: 2, t: .1 }); s.p('rubber', El(3, -10.5, 2.6, 6, .5), { r: 2.5, t: .14 }); face(s, -.6, -2.6, .72, { gap: 4, e: 'happy', m: 'smile', my: 5, cheek: 'ffa08c' }); } s.id();
  });
  add('flower.yellow', [-25, -66, 25, 1], 3, (s, i) => {
    const dx = [0, 1.2, -1.2][i]; s.glow(dx, -43, 25); s.p('green', Ln(0, -14, -1.5, -22, dx, -32), { w: 3.6, r: 1.8 }); leaf(s, 0, -17, -.4, 13, 4.2); leaf(s, 0, -17, Math.PI + .4, 13, 4.2); pot(s, 'gold');
    for (const [n, R, w, o] of [[14, 15.5, 3.3, 0], [14, 13, 3, .22]]) for (let k = 0; k < n; k++) { const a = k / n * TAU + o + dx * .05; s.p('sun', El(dx + Math.cos(a) * R, -43 + Math.sin(a) * R, 6.6, w, a), { r: 3, t: o ? .12 : -.08 }); }
    s.p('wood', El(dx, -43, 11.4), { r: 6, tex: (x, y, a, b) => ((a + b) % 4 < 2) !== ((a - b & 3) < 2) ? .07 : -.07 }); s.p('gold', El(dx, -43, 9.4), { r: 9, t: .24, k: .7 }); face(s, dx, -45, .86, { gap: 4.6, e: i === 2 ? 'happy' : 'open', look: [.5, .2], m: 'smile', cheek: 'ff8a3c', my: 6 });
  });

  // ===== ЧАЙНИК: 40×34 =====
  function kettle(s, ram, o = {}) {
    s.p('dark', Ln(-9, -25, -8, -34, 0, -37, 8, -34, 9, -25), { w: 3, r: 1.5, t: .1 }); if (!o.nosp) s.p(ram, Pg(12, -17, 24, -28, 28, -25.5, 23, -20, 16, -6), { r: 4 });
    s.p(ram, Bl(-15, -7, -15, -17, -9, -25, 0, -27, 9, -25, 15, -17, 15, -7, 11, -1.5, 0, -.8, -11, -1.5), { r: 13, t: .1 }); s.p('steel', Rr(-12, -2.6, 24, 2.6, 1), { r: 1.5, t: -.1 });
    if (!o.lid) { s.p(ram, Bl(-8.5, -24.5, -5, -28.5, 5, -28.5, 8.5, -24.5, 0, -23), { r: 4, t: .1, sh: 1 }); s.p('gold', El(0, -30, 2.4), { r: 2.2 }); } return s;
  }
  add('kettle', [-19, -40, 31, 1], 1, s => { kettle(s, 'teal'); face(s, -1, -15.5, .95, { look: [.7, 0], m: 'smile', cheek: 'e8909c' }); }, { boil: 3 });
  add('kettle.blue', [-20, -50, 53, 1], 3, (s, i) => { // наклонился и щедро льёт
    pool(s, 37, 14, 5, i); s.p('water', Ln(30, -25.5, 35, -26, 38, -18, 38.4 + Math.sin(i * 2) * .8, -3), { w: 5.6, r: 2.5, tex: tex.fall, t: .1 }); for (const [x, y] of [[30, -8], [46, -9], [44, -14]]) drop(s, x + i, y - (i + x) % 3 * 2, 1.5);
    s.tf(-2, -9, .36); kettle(s, 'storm'); for (const [x, y] of [[-10, -9], [9, -6], [0, -5]]) s.p('white', El(x, y, 1.7), { in: 1, r: 1 }); face(s, 0, -15, .95, { e: 'happy', m: 'o', cheek: '9cdaff' }); s.id(); s.p('wood', Pg(-18, 0, -13, -11, 6, -4.5, 6, 0), { r: 3, tex: tex.wood });
  });
  add('kettle.red', [-24, -74, 38, 1], 3, (s, i) => { // кипит: крышка в воздухе, столб пара
    const j = [0, -5, -2][i]; for (const [x, y, r] of [[-4, -62 + j, 6], [6, -58 + j, 7], [-3, -50, 6], [4, -44, 5], [0, -36, 5]]) puff(s, x + (i - 1), y, r); puff(s, 30, -34 + i, 3.6 + i * .4); puff(s, 33, -41 - i, 2.6);
    kettle(s, 'red', { lid: 1 }); s.p('dark', El(0, -25, 8.5, 2.2), { r: 2 }); puff(s, 0, -28, 4.4); s.tf(9, -44 + j, .45 + i * .16); s.p('red', Bl(-8.5, 2, -5, -3, 5, -3, 8.5, 2, 0, 3.6), { r: 4, t: .1 }); s.p('gold', El(0, -4.6, 2.4), { r: 2 }); s.id();
    face(s, -1, -15.5, 1, { e: 'angry', lid: 'd4232f', m: 'teeth', look: [.5, .3], cheek: 'ff9a5c' }); for (const q of [-1, 1]) s.l('fff0c0', 1.4, Ln(q * 18, -8, q * (20 + i * .8), -4), { fx: 1 });
  });
  add('kettle.yellow', [-32, -52, 32, 1], 3, (s, i) => { // в вязаной грелке с помпоном, светится
    s.glow(0, -20, 32); for (const [x, y] of [[-26, -30], [26, -34]]) { const q = i * 2; s.l('ffc22c', 1.8, Ln(x, y + 12 - q, x + 2.4, y + 7 - q, x - 2.4, y + 2 - q, x, y - 3 - q), { fx: 1 }); }
    s.p('gold', Pg(12, -17, 22, -27, 26, -24.5, 22, -19, 16, -6), { r: 4 }); s.p('gold', Ln(-13, -20, -21, -18, -20, -8, -13, -6), { w: 3.4, r: 1.7 }); s.p('gold', Bl(-15, -7, -15, -17, -9, -25, 9, -25, 15, -17, 15, -7, 11, -1.5, 0, -.8, -11, -1.5), { r: 13, t: .16 });
    s.p('sun', Bl(-17, -20, -13, -30, -5, -38, 5, -38, 13, -30, 17, -20, 0, -18), { r: 10, t: -.04, tex: (x, y, a, b) => (((b >> 1) + (a >> 2)) % 3 === 0 ? -.16 : .04) }); s.f('e0486c', Pg(-15, -29, 15, -29, 16, -25.6, -16, -25.6), { in: 1 }); for (let x = -14; x < 15; x += 4) s.f('fff0c0', Pg(x, -25.6, x + 2, -29, x + 4, -25.6), { in: 1 });
    s.p('sun', Rr(-18, -22, 36, 5, 2.4), { r: 2.4, sh: 1, tex: (x, y, a) => (a >> 1) % 3 === 0 ? -.2 : .08 }); s.p('red', El(0, -42, 5.2), { r: 5, tex: tex.fluff, t: .14 }); face(s, 0, -12, .95, { e: 'sleep', m: 'smile', cheek: 'ff8a3c', my: 5 });
  });

  // ===== КНИГА: стоя 32×38 =====
  function openBook(s, ram, y, w = 26) { // раскрытая лицом вверх
    s.p(ram, Bl(-w - 2, y - 9, -w * .5, y - 11, 0, y - 7, w * .5, y - 11, w + 2, y - 9, w + 3, y + 1, w * .5, y, 0, y + 3, -w * .5, y, -w - 3, y + 1), { r: 3 });
    for (const q of [-1, 1]) { s.p('paper', Bl(0, y - 8, q * w * .4, y - 14, q * w, y - 11, q * (w + 1), y - 1.6, q * w * .4, y - 3, 0, y + .6), { r: 5, t: .12 }); }
  }
  add('book', [-19, -42, 19, 1], 1, s => {
    s.p('plum', Rr(-15, -39, 31, 39, 2.5), { r: 3 }); s.p('paper', Rr(-11, -37, 25.6, 34.6, 1), { r: 2, tex: x => x > 11 ? Math.sin(x * 9) * .3 : 0 }); s.p('plum', Rr(-16, -40, 27, 37, 2.5), { r: 4, t: .08, sh: 1, tex: tex.soft }); s.f(['plum', 1], Rr(-12, -40, 1.2, 37, 0), { in: 1 });
    for (const y of [-34, -11]) s.p('gold', Rr(-16.5, y, 5.5, 4, 1), { r: 1.5 }); s.l(['gold', 3], 1, Rr(-8.5, -36, 16.5, 29, 1.5)); s.p('red', Pg(4, -4, 8, -4, 8, 4, 6, 1.4, 4, 4), { r: 1.5 }); face(s, -.5, -23, .84, { gap: 4.5, look: [.7, 0], m: 'smile', cheek: 'f0a8c4' });
  }, { boil: 3 });
  add('book.blue', [-34, -48, 65, 1], 3, (s, i) => { // страницы текут горкой вправо
    const w = i * 2.1; s.p('paper', Pg(-12, -30, 12, -31, 24, -24, 36, -12, 50, -5, 61, -3.6, 61, 0, -12, 0), { r: 3, t: -.1 });
    for (let k = 4; k >= 0; k--) { const y = k * 3; s.p(k % 2 ? 'paper' : 'water', Bl(-14, -34 + y, 8, -35 + y, 22, -27 + y, 34, -15 + y * .8, 47, -7 + y * .5, 60, -4 + y * .3 + Math.sin(w + k), 60, -1 + y * .1, 44, -2.6 + y * .4, 30, -9 + y * .8, 18, -20 + y, 4, -27 + y, -14, -27 + y), { r: 2, t: k % 2 ? .1 : .16 }); }
    for (let k = 0; k < 7; k++) { const t = ((k + i / 3) % 7) / 7, x = 4 + t * 48, y = x < 22 ? -31 + (x - 4) * .4 : x < 36 ? -24 + (x - 22) * .95 : -10 + (x - 36) * .4; s.f('24479a', Rr(x, y, 4.4, 1, .4), { on: 1 }); }
    pool(s, 52, 9, 3.4, i); s.tf(-14, 0, -.1); s.p('storm', Rr(-14, -42, 25, 41, 2.5), { r: 4, t: .06, tex: tex.soft }); for (const y of [-37, -10]) s.p('gold', Rr(-14.5, y, 5, 4, 1), { r: 1.5 }); face(s, 0, -25, .9, { gap: 5, e: 'wow', look: [.8, .5], m: 'o', cheek: '9cdaff' }); s.id();
  });
  add('book.red', [-31, -42, 31, 1], 3, (s, i) => { // капкан: зубы по краю обложек
    const a = [.62, .3, .2][i];
    const jaw = (q, ang) => { s.tf(q * 1.5, -5, q * ang, q, 1); s.p('red', Rr(0, -34, 7, 35, 2.5), { r: 4, t: q < 0 ? .05 : -.02 }); s.p('paper', Rr(-3, -32, 4.6, 31, 1), { r: 2, tex: x => Math.sin(x * 8) * .15 }); for (let k = 0; k < 5; k++) s.p('white', Pg(-2.4, -32 + k * 6, -9, -28.6 + k * 6, -2.4, -26 + k * 6), { r: 2, t: .1 }); s.id(); };
    if (i < 2) { s.p('lining', Pg(0, -5, -Math.sin(a) * 30, -5 - Math.cos(a) * 29, Math.sin(a) * 30, -5 - Math.cos(a) * 29), { r: 5 }); s.p('candy', Bl(-3, -8, -4, -18, 0, -23 - i, 4, -18, 3, -8), { r: 4 }); } jaw(-1, a); jaw(1, a);
    s.p('red', Bl(-13, -10, -8, -13, 8, -13, 13, -10, 14, -3, 10, 0, -10, 0, -14, -3), { r: 6, sh: 1, t: .06 }); face(s, 0, -7.6, .66, { gap: 5.6, e: i === 2 ? 'happy' : 'angry', lid: 'd4232f', look: [0, -.4], m: i === 2 ? 'smile' : ' ', my: 4.6 }); if (i === 2) for (const [x, y] of [[-17, -36], [17, -36], [-20, -24], [20, -24]]) s.l('ffcf4a', 1.8, Ln(x, y, x * 1.35, y - 2), { fx: 1 });
  });
  add('book.yellow', [-34, -68, 34, 1], 3, (s, i) => { // раскрыта, из страниц бьёт свет и летят буквы
    s.f('fff0a0', Pg(-14, -16, 14, -16, 31, -67, -31, -67), { fx: 1, a: .5, fade: 'y' }); s.f('fff8d0', Pg(-8, -16, 8, -16, 15, -67, -15, -67), { fx: 1, a: .5, fade: 'y' }); openBook(s, 'gold', -4); for (const q of [-1, 1]) for (let k = 0; k < 3; k++) s.l('d8a040', .9, Ln(q * 6, -10.6 + k * 2.7, q * 13, -13 + k * 2.8, q * 22, -11.4 + k * 2.8));
    s.p('sun', El(0, -23, 11.5), { r: 11, t: .2 }); rays(s, 0, -23, 10, 12.5, 18, i * .21, .14); face(s, 0, -25, .88, { gap: 4.6, e: 'open', look: [-.9, .1], m: 'smirk', cheek: 'ff9a4c' });
    [['А', -20, -44], ['Я', 17, -50], ['!', -5, -56], ['Б', 25, -31]].forEach(([, x, y], k) => { const yy = y - (i + k) % 3 * 2.4; const G = [[[-3, 4, 0, -4, 3, 4], [-1.6, 1, 1.6, 1]], [[2.4, 4, 2.4, -4, -1.6, -4, -2.4, -1.6, -1, 0, 2.4, 0], [0, 0, -2.6, 4]], [[0, -4, 0, 1], [0, 3.8, 0, 4]], [[2.4, -4, -2.4, -4, -2.4, 4, 1.6, 4, 2.6, 2, 1.6, 0, -2.4, 0]]][k]; for (const w of [3.4, 1.7]) for (const a of G) { const p = new Path2D(); for (let z = 0; z < a.length; z += 2) p[z ? 'lineTo' : 'moveTo'](x + a[z], yy + a[z + 1]); s.l(w > 2 ? '94500c' : 'ffe264', w, p, { fx: 1 }); } });
  });

  // ===== ДИВАН: 110×44 =====
  const SOFA = 'teal';
  const legs = (s, xs, ram = 'wood') => { for (const x of xs) s.p(ram, Pg(x - 3, -7, x + 3, -7, x + 1.6, 0, x - 1.6, 0), { r: 2 }); };
  const btn = (s, ram, a) => { for (const [x, y] of a) { s.f([ram, 1], El(x, y + .4, 1.6)); s.f([ram, 4], El(x - .3, y - .2, .8)); } };
  add('sofa', [-57, -46, 57, 1], 1, s => {
    legs(s, [-45, 45]); s.p(SOFA, Bl(-46, -30, -42, -42, -24, -44, 0, -43, 24, -44, 42, -42, 46, -30, 46, -10, -46, -10), { r: 7, tex: tex.cloth }); s.l([SOFA, 0], 1, Ln(-17, -43, -16, -20)); s.l([SOFA, 0], 1, Ln(24, -43, 23, -20)); btn(s, SOFA, [[-30, -36], [34, -34]]);
    s.p(SOFA, Rr(-46, -13, 92, 9, 2), { r: 4, t: -.12, tex: tex.cloth }); for (const x of [-41, .5]) s.p(SOFA, Rr(x, -22, 40.5, 10.5, 4), { r: 5, t: .12, sh: 1, tex: tex.cloth }); for (const q of [-1, 1]) { s.p(SOFA, Rr(q * 47 - 8, -29, 16, 25.5, 6), { r: 7, t: .06, tex: tex.cloth, sh: 1 }); s.p(SOFA, El(q * 47, -24, 6.4), { r: 6, t: .14 }); s.l([SOFA, 1], .8, El(q * 47, -24, 3)); }
    s.tf(-31, -26, -.2); s.p('gold', Rr(-7, -7, 14, 13, 3), { r: 6, t: .05 }); s.id(); face(s, 3.5, -35, 1.05, { e: 'open', look: [.4, .6], m: 'smile', gap: 7, my: 6.4, cheek: 'f0a0a8' });
  }, { boil: 3 });
  add('sofa.blue', [-62, -92, 62, 5], 3, (s, i) => { // лодка: борта из обивки, плед-парус, подушка-вымпел
    const a = [-.02, .02, 0][i], b = [0, -1, .6][i]; s.tf(0, b, a);
    s.p('wood', Ln(2, -18, 2, -88), { w: 3.4, r: 1.7, tex: tex.woodV }); s.p('red', Pg(3, -90, 17, -86.5 + i, 3, -82), { r: 2 }); const f = 40 + i * 1.5; s.p('cream', Bl(5, -80, 20, -76, f - 4, -64, f, -46, 34, -33, 5, -32, 9, -56), { r: 12, tex: tex.soft, t: .06 }); for (const y of [-70, -56, -42]) s.f(['storm', 3], Bl(4, y, 22, y + 3, 44, y + 1, 44, y + 6, 22, y + 8, 4, y + 5), { in: 1 }); s.l(['cream', 1], .8, Ln(12, -76, 15, -56, 12, -33), { in: 1 });
    s.p('cream', Pg(-1, -74, -1, -33, -26, -33), { r: 8, t: .02 }); s.l('6e2f16', .8, Ln(2, -84, -30, -30)); s.p('storm', Bl(-36, -36, -26, -39, 26, -39, 36, -36, 40, -16, -40, -16), { r: 6, tex: tex.cloth }); btn(s, 'storm', [[-24, -30], [24, -30]]);
    s.p('storm', Bl(-59, -34, -50, -35, -44, -25, -30, -22, 30, -22, 44, -25, 50, -35, 59, -34, 56, -18, 44, -3, 30, 2, -30, 2, -44, -3, -56, -18), { r: 9, t: .1, tex: tex.cloth }); s.f(['gold', 3], Bl(-60, -20, -40, -14.5, 0, -13, 40, -14.5, 60, -20, 60, -17, 40, -11.5, 0, -10, -40, -11.5, -60, -17), { in: 1 }); for (const q of [-1, 1]) { s.p('storm', El(q * 53, -32, 6.4), { r: 6, t: .18 }); s.l(['storm', 1], .9, El(q * 53, -32, 3)); }
    face(s, 0, -25, 1.05, { gap: 8, look: [1, 0], m: 'grin', my: 7, cheek: 'f0a0b8' }); s.l('6e2f16', 2.6, Ln(-34, -26, -50, -2)); s.id();
    const w = i * 2.1; const W = (y, k, ph) => { const q = []; for (let x = -58; x <= 58; x += 4) q.push(x, 3 + (y - 3 + Math.sin(x * k + w + ph) * 1.8) * Math.min(1, (61 - Math.abs(x)) / 12)); return curve([...q, 40, 4, -40, 4], 1); }; s.p('water', W(-5, .34, 0), { r: 3, tex: tex.wave, t: .04 }); s.p('water', W(-.6, .4, 2), { r: 3, tex: tex.wave, t: .18 }); for (const x of [-44, -8, 30]) s.f('ffffff', El(x + i * 3, -4.4, 4, .8)); drop(s, -54, -12 - i, 1.5); drop(s, 55, -11 - (i + 1) % 3, 1.7);
  });
  add('sofa.red', [-64, -58, 64, 1], 3, (s, i) => { // батут: сиденье куполом на огромных пружинах
    const y = [-27, -17, -33][i], m = [5, -3, 9][i]; s.p('steel', Rr(-52, -5, 104, 4.4, 2), { r: 2 }); legs(s, [-46, 46], 'dark'); for (const x of [-36, -12, 12, 36]) spring(s, x, y + 2, -5, 6, i === 1 ? 3 : 4, 'steel');
    s.p('red', Bl(-50, y - 6, -30, y - 7 - m * .6, 0, y - 8 - m, 30, y - 7 - m * .6, 50, y - 6, 51, y + 3, 30, y + 4 - m * .2, 0, y + 4 - m * .4, -30, y + 4 - m * .2, -51, y + 3), { r: 7, t: .1, tex: tex.cloth }); s.f('fff4dc', Bl(-52, y - 1, -30, y - 2 - m * .4, 0, y - 2.4 - m * .7, 30, y - 2 - m * .4, 52, y - 1, 52, y + 1, 30, y + .4 - m * .4, 0, y - m * .7, -30, y + .4 - m * .4, -52, y + 1), { in: 1 });
    for (const q of [-1, 1]) { s.tf(q * 51, y - 1, q * [.16, -.12, .3][i]); s.p('red', Rr(-7.5, -14, 15, 24, 6), { r: 7, sh: 1, t: .06 }); s.p('red', El(0, -8, 6.2), { r: 6, t: .16 }); s.l(['red', 1], .9, El(0, -8, 3)); s.id(); }
    face(s, 0, y - m * .5 - 5, 1, { gap: 9, e: ['open', 'tight', 'wow'][i], m: ['grin', 'teeth', 'grin'][i], look: [0, -.8], my: 5.6, mw: 4, cheek: 'ffb08c' }); if (i === 2) for (const x of [-26, 0, 26]) s.p('gold', Pg(x - 5, y - 17, x, y - 23, x + 5, y - 17, x + 1.8, y - 17, x + 1.8, y - 12, x - 1.8, y - 12, x - 1.8, y - 17), { r: 1.5 });
  });
  add('sofa.yellow', [-90, -44, 90, 1], 2, (s, i) => { // разложен мостом во всю длину, с гирляндой
    s.glow(0, -18, 88, 'ffe070', .22); for (const x of [-78, -39, 0, 39, 78]) s.p('gold', Pg(x - 3, -12, x + 3, -12, x + 5, 0, x + 1, 0, x, -4, x - 1, 0, x - 5, 0), { r: 2 }); s.p('wood', Rr(-86, -13, 172, 5, 2), { r: 2.4, tex: tex.wood });
    for (let k = 0; k < 4; k++) { const x = -86 + k * 43; s.p('sun', Rr(x, -23, 43, 11.5, 4), { r: 5, t: -.02, tex: tex.cloth, sh: 1 }); s.f('fff4d0', Rr(x + 3, -21.6, 37, 1.6, .8)); btn(s, 'sun', [[x + 14, -16.5], [x + 29, -16.5]]); }
    for (const q of [-1, 1]) { s.p('sun', Rr(q * 82 - 7, -36, 14, 25, 6), { r: 7, sh: 1, t: .04, tex: tex.cloth }); s.p('sun', El(q * 82, -30, 5.8), { r: 6, t: .16 }); s.l(['sun', 1], .9, El(q * 82, -30, 2.8)); }
    face(s, 21.5, -18.4, 1, { gap: 6.4, e: 'happy', m: 'smile', my: 4.6, cheek: 'ff8a3c' }); const G = x => -28.5 - 11 * (Math.abs((x + 80) / 80 % 1 - .5) * 2) ** 2, g = []; for (let x = -80; x < 80; x += 4) g.push(x, G(x)); s.p('wood', Rr(-1.3, -41, 2.6, 19, 1), { r: 1 }); s.l('6e2f16', .9, Ln(...g, 80, -39.5), { fx: 1 }); for (let k = 0; k < 12; k++) { const x = -73.3 + k * 13.33, y = G(x) + .6; s.f('d8780c', El(x, y + 1.6, 2.4)); s.f((k + i) % 2 ? 'fff8c8' : 'ffb42c', El(x, y + 1.6, 1.7)); }
  });

  // ===== БЮСТ УЧЁНОГО: 40×58 =====
  const plinth = (s, ram = 'marble') => { s.p(ram, Rr(-15, -6, 30, 6, 1), { r: 2, tex: tex.stone }); s.p(ram, Pg(-10, -16, 10, -16, 11.5, -6, -11.5, -6), { r: 4, tex: tex.stone, t: -.06 }); s.p('gold', Rr(-6.5, -13.4, 13, 5, 1), { r: 1.5 }); };
  function bust(s, ram, o = {}) { // от основания шеи: (0, 0) низ груди
    s.p(ram, Bl(-17, -9, -8, -15, 8, -15, 17, -9, 13, -1, 6, 2, -6, 2, -13, -1), { r: 7, tex: tex.stone }); s.p(ram, Pg(-6, -11, 0, -4, 6, -11, 3, -14, -3, -14), { r: 2, t: -.18 }); s.p(ram, Rr(-5, -20, 10, 9, 2), { r: 4, t: -.12 });
    const h = o.hair || 0, wild = Fur([-13, -20, -17, -28, -15, -38, -8, -42 + h, 0, -40 + h, 8, -42 + h, 15, -38, 17, -28, 13, -20, 8, -30, -8, -30], 4.5, 4.4, 3); if (!o.bald) s.p(ram, wild, { r: 5, tex: tex.fluff, t: .02 }); else for (const q of [-1, 1]) s.p(ram, Fur([q * 10, -20, q * 16, -21, q * 18, -29, q * 14, -34, q * 10, -30], 3.6, 3.6, 5), { r: 4, tex: tex.fluff });
    s.p(ram, Bl(-11, -31, -8, -38, 0, -40, 8, -38, 11, -31, 10, -22, 5, -16, -5, -16, -10, -22), { r: 9, t: .1, sh: 1 }); for (const q of [-1, 1]) s.p(ram, El(q * 11.4, -27, 2.4, 3.4), { r: 2 });
    face(s, 0, -29, .82, { gap: 4.7, my: 9.6, mw: 2.6, ...o.f }); s.p(ram, El(.8, -24.4, 2.2, 2.8), { r: 2.2, t: .1 }); s.p(ram, Fur([-8, -19.5, -4, -22.6, 0, -21.6, 4, -22.6, 8, -19.5, 4, -18.6, 0, -19.8, -4, -18.6], 1.6, 2, 8), { r: 2, t: .16, tex: tex.fluff });
  }
  add('bust', [-24, -65, 24, 1], 1, s => { plinth(s); s.tf(0, -16); bust(s, 'marble', { f: { m: ' ', look: [.5, 0] } }); s.id(); }, { boil: 3 });
  add('bust.blue', [-36, -65, 36, 1], 3, (s, i) => { // фонтан слёз в две дуги и чаша
    for (const q of [-1, 1]) { s.p('water', Ln(q * 5, -44, q * 15, -51, q * 23, -40, q * 25, -8), { w: 4.6, r: 2.3, tex: tex.fall, t: .1 }); drop(s, q * 30, -20 + (i * 4 + q) % 9, 1.5); drop(s, q * 19, -28 + (i * 5) % 12, 1.3); }
    plinth(s, 'storm'); s.tf(0, -16); bust(s, 'storm', { f: { e: 'sad', lid: 'c8e4ff', m: ' ', look: [0, .7], brow: 1.4 } }); s.id(); for (const q of [-1, 1]) s.p('water', El(q * 6, -44.6, 2.6, 2), { r: 2, t: .2 });
    s.p('storm', Bl(-32, -10, 32, -10, 28, -3, 18, 0, -18, 0, -28, -3), { r: 5, t: .05, tex: tex.stone }); s.p('water', El(0, -9.6, 30, 3.4), { r: 2, tex: tex.wave, t: .16 }); for (const q of [-1, 1]) s.f('ffffff', El(q * 25, -9.6, 4 + i * .6, 1.2));
  });
  add('bust.red', [-36, -70, 54, 1], 3, (s, i) => { // бараньи рога из кудрей, несётся лбом вперёд
    const x = [-4, 5, 0][i], a = [.1, .62, .4][i]; for (const [y, l] of [[-40, 12], [-26, 16], [-12, 11]]) if (i) s.l('ffcf4a', 1.8, Ln(-34, y, -34 + l, y), { fx: 1 }); puff(s, -25, -4, 3.4 + i * .5, 'cream'); puff(s, -17, -3, 2.8, 'cream');
    s.tf(x - 5, -8, a * .5); s.p('red', Pg(-10, -8, 10, -8, 12, 2, -12, 2), { r: 4, tex: tex.stone, t: -.05 }); s.p('gold', Rr(-6, -5, 12, 4, 1), { r: 1.5 }); s.id(); for (const q of [-9, 3]) s.p('dark', Rr(x + q - 5, -5, 9, 5, 2), { r: 2, t: .1 });
    s.tf(x - 1, -14, a); bust(s, 'rubber', { f: { e: 'angry', lid: 'fa625c', m: ' ', look: [.8, .4] } }); s.l('3e0a10', 1.2, Ln(-3, -17.2, 3, -17.2));
    for (const q of [-1, 1]) { const p = new Path2D(); for (let t = 0; t < 5.4; t += .25) { const r = 9.4 * (1 - t / 7.4), xx = q * (13.5 - Math.cos(t + .4) * r * .9), yy = -35 + -Math.sin(t + .4) * r; p[t ? 'lineTo' : 'moveTo'](xx, yy); } s.p('cream', p, { w: 5.4, r: 2.7, sh: 1, tex: (x, y) => Math.sin((x + y) * 2.2) * .16 }); } s.id(); if (i === 1) { s.p('gold', Star(46, -37, 5, 6, 2.4), { r: 2 }); s.p('gold', Star(42, -20, 4, 4.4, 1.6), { r: 2 }); }
  });
  add('bust.yellow', [-32, -90, 32, 1], 3, (s, i) => { // темя откинуто, внутри горит лампа
    s.glow(0, -60, 31, 'ffe070', .42); rays(s, 0, -65, 12, 12.5, 21.5 + (i % 2) * 1.6, .13 + i * .17, .12); plinth(s, 'gold'); s.tf(0, -16); bust(s, 'cream', { bald: 1, f: { e: 'wow', m: ' ', look: [0, -.9], brow: 1 } }); s.id();
    s.p('lining', El(0, -52, 8.6, 2.6), { r: 2 }); s.p('steel', Rr(-3.6, -56, 7.2, 5, 1), { r: 2, tex: (x, y, a, b) => b % 3 ? .1 : -.25 }); s.p('sun', Un(El(0, -65, 9.4), Pg(-6, -60, 6, -60, 3.6, -55, -3.6, -55)), { r: 9, t: .3, k: .7 }); s.l('e87a0c', 1.1, Ln(-3, -57, -3.6, -65, -1.2, -62, 0, -66, 1.2, -62, 3.6, -65, 3, -57)); s.f('ffffff', El(-4.4, -69, 1.8, 2.8, .5));
    s.tf(-13, -53, -1.05); s.p('cream', Bl(-7, 2, -4, -4.6, 4, -4.6, 7, 2, 0, 3.4), { r: 5, t: .1 }); s.id();
  });

  // ===== ДВЕРЬ: 44×80 =====
  const frameD = (s, ram, bg) => { s.p(ram, Rr(-24, -84, 48, 84, 2), { r: 3, tex: tex.woodV }); s.f(bg, Rr(-18.6, -78.6, 37.2, 78.6, 0)); };
  const leafD = (s, ram, x, w) => { s.p(ram, Rr(x, -78, w, 77.4, 1), { r: 3, tex: tex.woodV }); for (const [y, h] of [[-73, 32], [-26, 20]]) { s.p(ram, Rr(x + w * .14, y, w * .72, h, 2), { r: 3, t: -.12, tex: tex.woodV }); s.p(ram, Rr(x + w * .24, y + 4, w * .52, h - 8, 1.4), { r: 2.4, t: .1, tex: tex.woodV }); } };
  add('door', [-27, -87, 27, 1], 1, s => { frameD(s, 'wood', '1c0c1c'); leafD(s, 'teal', -18, 36); s.p('gold', Rr(10, -40, 5, 10, 2), { r: 2 }); s.p('gold', El(12.4, -36, 3), { r: 3, t: .15 }); face(s, 0, -58, 1, { gap: 5.4, look: [.6, .2], m: ' ' }); s.p('gold', Rr(-7, -37, 14, 5.4, 1.6), { r: 2 }); s.f(INK, Rr(-4.8, -35.2, 9.6, 1.8, .8)); }, { boil: 3 });
  add('door.blue', [-38, -87, 38, 3], 3, (s, i) => { // проём, из которого падает водопад
    frameD(s, 'storm', '123a7a'); const f = (x, y) => (N(x * 1.4 + 3, (y - i * 7) * .13) - .5) * 1.15; s.p('water', Bl(-18, -74, -10, -79, 0, -76, 10, -79, 18, -74, 19, -40, 22, -4, 0, 0, -22, -4, -19, -40), { r: 5, tex: f, t: .08 }); s.f('ffffff', Un(...[-13, -5, 4, 12].map((x, k) => Rr(x, -68 + (k * 17 + i * 13) % 40, 1.3, 13, .6))), { a: .85 });
    face(s, 0, -52, 1.15, { e: 'happy', m: 'o', my: 7.4, cheek: '2466c4' }); s.p('water', El(0, -2, 36, 4.6), { r: 4, tex: tex.wave, t: .06 }); for (let k = 0; k < 7; k++) s.p('white', El(-24 + k * 8, -5 + Math.sin(k * 2 + i * 2) * 1.4, 4.6 + Math.sin(k + i * 2), 3.4), { r: 3, t: .1 }); for (const [x, y] of [[-31, -13], [30, -15], [-27, -22], [27, -24]]) drop(s, x, y + (i * 3 + x) % 5, 1.5);
  });
  add('door.red', [-27, -88, 66, 5], 3, (s, i) => { // распахивается с ударом: створка в перспективе
    const w = [13, 34, 28][i], k = [3, 7, 5.6][i]; frameD(s, 'wood', '2a0614'); s.f('4e0c20', Pg(-18.6, 0, 18.6, 0, 10, -14, -10, -14)); s.f('6c142c', Rr(-10, -70, 20, 56, 0));
    const P = (u, v) => [18 + w * u, -78 + v * 78 + (v - .5) * 2 * k * u], Q = (a, b, c, d) => Pg(...P(a, b), ...P(c, b), ...P(c, d), ...P(a, d)); s.p('red', Q(0, 0, 1, 1), { r: 3, tex: tex.woodV, t: .04 }); s.p('red', Q(.14, .06, .86, .47), { r: 3, t: -.12 }); s.p('red', Q(.24, .11, .76, .42), { r: 2, t: .1 }); s.p('red', Q(.14, .66, .86, .93), { r: 3, t: -.12 }); s.p('red', Q(.24, .7, .76, .89), { r: 2, t: .1 }); s.p('gold', El(...P(.86, .55), 2.8), { r: 2.6, t: .15 });
    if (i) { const [fx, fy] = P(.5, .25); face(s, fx, fy, .95, { gap: 5, e: 'angry', lid: 'd4232f', look: [1, 0], m: ' ' }); const [mx, my] = P(.42, .54); s.f(INK, Rr(mx - 6, my - 3, 12, 6, 2)); s.f('ffffff', Rr(mx - 5, my - 2, 10, 4, 1)); for (let z = -2; z < 3; z++) s.f(INK, Rr(mx + z * 2.4 - .2, my - 2, .5, 4, 0)); }
    if (i === 1) { s.p('gold', Star(58, -46, 7, 8, 3.4, .2), { r: 3 }); s.p('gold', Star(59, -20, 5, 4.4, 1.8), { r: 2 }); s.p('gold', Star(58, -73, 5, 4.6, 1.8, 1), { r: 2 }); } else if (i === 2) for (const y of [-60, -40, -20]) s.l('ffcf4a', 1.8, Ln(52, y, 58, y - 1, 63, y), { fx: 1 });
  });
  add('door.yellow', [-34, -92, 34, 1], 3, (s, i) => { // стеклянная: за матовым стеклом кто-то стоит ухом
    s.glow(0, -44, 48, 'ffe070', .4); s.p('gold', Rr(-24, -84, 48, 84, 2), { r: 3, tex: tex.woodV }); s.p('sun', Rr(-18, -78, 36, 77.4, 1), { r: 3 }); const G = Rr(-14, -74, 28, 58, 3); s.p('sun', G, { r: 2, t: .4, k: .2, g: -.1 });
    const x = [2, 0, 3][i], y = [0, 1, -1][i], col = 'c8842c'; s.f(col, Un(El(x + 1, -51 + y, 8, 9), Bl(x - 9, -38 + y, x - 4, -42 + y, x + 6, -42 + y, x + 13, -35 + y, x + 14, -10, x - 10, -10), Fur([x - 7, -52 + y, x - 5, -60 + y, x + 3, -62 + y, x + 9, -58 + y, x + 9, -50 + y, x + 1, -55 + y], 2.4, 3, 4)), { in: 1 }); s.f('a05c1c', Fur([x - 7, -53 + y, x - 5, -60 + y, x + 3, -62 + y, x + 9, -58 + y, x + 9, -50 + y, x + 2, -56 + y], 2.4, 3, 4), { in: 1 }); s.f('f0b060', El(x - 5.4, -50 + y, 3, 4), { in: 1 }); s.l('a05c1c', .9, Ln(x - 6, -52 + y, x - 4, -50.4 + y, x - 5.4, -48.4 + y), { in: 1 }); s.f('f0b060', Un(El(x - 8, -40 + y, 3.6), Rr(x - 11, -47 + y, 1.6, 7, .8), Rr(x - 8.8, -48 + y, 1.6, 8, .8), Rr(x - 6.6, -47 + y, 1.6, 7, .8)), { in: 1 });
    s.f('ffffff', Un(Pg(-14, -62, -2, -74, 3, -74, -14, -57), Pg(-14, -54, 6, -74, 7.6, -74, -14, -52.4), Pg(4, -16, 14, -26, 14, -21, 9, -16)), { in: 1, a: .7 }); s.l('94500c', .8, G);
    s.p('sun', Rr(-14, -13, 28, 9.6, 2), { r: 2.4, t: -.1 }); s.p('gold', El(15.6, -38, 2.6), { r: 2.4, t: .2 }); for (const [a, b] of [[-29, -70], [29, -58], [-28, -30]]) spark(s, a, b + i, 2.6 + (i + a & 1));
  });

  // ===== ПРИНТЕР: 52×40 =====
  function printer(s, ram, o = {}) {
    if (!o.top) { s.p('paper', Pg(-13, -36, 12, -38, 14, -24, -14, -24), { r: 2, t: .06 }); for (const y of [-34, -31, -28]) s.l('9a94a4', .7, Ln(-9, y, 8, y - 1)); } s.p(ram, Rr(-19, -29, 38, 8, 2.4), { r: 3, t: .04 });
    s.p(ram, Rr(-25, -24, 50, 23, 4), { r: 6, t: .06 }); s.p('dark', Rr(-20, -1.6, 7, 1.8, .6), {}); s.p('dark', Rr(13, -1.6, 7, 1.8, .6), {}); if (!o.noslot) { s.p('dark', Rr(-16, -8.4, 32, 4.4, 1.6), { r: 1.6 }); } for (const [x, c] of [[18.5, o.led || '5cd860'], [18.5, 'f0c040']]) s.f(INK, El(x, c === 'f0c040' ? -13.4 : -18.6, 1.9)).f(c, El(x, c === 'f0c040' ? -13.4 : -18.6, 1.2)); return s;
  }
  add('printer', [-28, -41, 28, 4], 1, s => { printer(s, 'grey'); s.p('paper', Pg(-12, -6.4, 12, -6.4, 14, 2, -14, 2), { r: 1.5 }); s.l('9a94a4', .7, Ln(-9, -3, 8, -3)); s.l('9a94a4', .7, Ln(-10, -.4, 4, -.4)); face(s, -2, -17.4, .84, { gap: 6, look: [.5, .3], m: ' ', brow: -.3 }); }, { boil: 3 });
  add('printer.blue', [-37, -46, 88, 3], 3, (s, i) => { // рулон-горка: лента бумаги волной, по ней чернила текут
    const w = i * 2.1, top = [], bot = []; for (let x = 18; x <= 84; x += 6) { const t = (x - 18) / 66, y = -25 + 20 * (t * t * (3 - 2 * t)) + Math.sin(x * .24 + w) * 1.6; top.push(x, y - 1); bot.unshift(x, Math.min(1.4, y + 10)); }
    s.p('paper', curve([...top, ...bot], 1), { r: 3, t: .1 }); const st = []; for (let k = 0; k < top.length; k += 2) st.push(top[k], top[k + 1] + 2.4); s.l(['water', 2], 5.4, Ln(...st), { in: 1 }); s.l(['water', 4], 1.4, Ln(...st.map((v, k) => k % 2 ? v - .8 : v)), { in: 1 }); for (let k = 2; k < 9; k++) s.f(['water', 0], Rr(st[k * 2] + i * 2, st[k * 2 + 1] + 4.4, 3.4, 1, .4), { in: 1 });
    pool(s, 74, 13, 4, i); s.p('paper', El(-24, -31, 10.5), { r: 5, t: .06 }); s.l(['paper', 1], .7, El(-24, -31, 7.6)); s.l(['paper', 1], .7, El(-24, -31, 5)); s.p('wood', El(-24, -31, 2.8), { r: 2 }); s.p('paper', Pg(-26, -41.4, 10, -33, 12, -25, -20, -27), { r: 2, t: .14 });
    printer(s, 'storm', { top: 1, noslot: 1, led: '9cdaff' }); s.p('dark', Rr(17, -27, 7, 15, 2), { r: 2 }); face(s, -3, -15, 1, { e: 'happy', m: 'o', my: 6.8, cheek: '9cdaff' }); drop(s, 34, -30 + i * 2, 1.7); drop(s, 44, -24 - i * 2, 1.4);
  });
  const plane = (s, x, y, a, k = 1) => { s.tf(x, y, a, k); s.p('paper', Pg(-9, -4, 10, 0, -9, 4, -6, 0), { r: 2, t: .14 }); s.p('paper', Pg(-7, .3, 10, 0, -5, 5.6), { r: 1.4, t: -.2 }); s.id(); };
  add('printer.red', [-32, -50, 76, 1], 3, (s, i) => { // пушка: жерло вперёд, стреляет самолётиками
    const b = [0, -4, -2][i]; if (i === 1) s.p('gold', Star(43, -27, 8, 12, 5.4, .2), { r: 4 }).p('red', Star(41, -27, 8, 6.5, 3), { r: 3, t: .1 }); if (i) plane(s, [0, 60, 66][i], [0, -28, -38][i], -.14, .95); if (i === 2) { puff(s, 41, -29, 4.6); plane(s, 52, -14, .1, .75); } if (i === 0) plane(s, 38, -28, -.1, .8);
    s.tf(b, 0); s.p('dark', El(-13, -5, 5.4), { r: 4, t: .08 }); s.p('dark', El(12, -5, 5.4), { r: 4, t: .08 }); s.p('red', Rr(-25, -33, 44, 27, 5), { r: 7, t: .06 }); for (const x of [-13, 12]) s.p('steel', El(x, -4.8, 2.4), { r: 2 }); s.p('dark', Pg(14, -35, 32, -37, 34, -36, 34, -17, 32, -16, 14, -20), { r: 6, t: .16 }); s.p('gold', Rr(30, -38.6, 5, 24, 2), { r: 2.4 }); s.f(INK, El(34, -26.6, 2, 8)); 
    face(s, -5, -23, 1.05, { e: 'angry', lid: 'd4232f', look: [1, .1], m: 'teeth', my: 8, cheek: 'ff9a5c' }); s.p('paper', Fur([-20, -33, -16, -41, -4, -42, 6, -40, 8, -33], 3, 5, 2), { r: 2, t: .1 }); s.id();
  });
  add('printer.yellow', [-34, -74, 34, 1], 3, (s, i) => { // крышка открыта, столб света, листы-ступени светятся
    s.f('fff0a0', Pg(-19, -28, 19, -28, 33, -73, -33, -73), { fx: 1, a: .5, fade: 'y' }); s.f('fffbe0', Pg(-10, -28, 10, -28, 17, -73, -17, -73), { fx: 1, a: .5, fade: 'y' }); s.p('gold', Pg(-19, -27, 19, -27, 15, -43, -15, -43), { r: 3 }); s.p('sun', Pg(-15.4, -28, 15.4, -28, 12.4, -40, -12.4, -40), { r: 2, t: .3 });
    [[8, -40], [-8, -53], [9, -66]].forEach(([x, y], k) => { const d = Math.sin(i * 2.1 + k * 2) * 1.2; s.p('sun', Pg(x - 14, y - 3 + d, x + 12, y - 3 + d, x + 15, y + 3 + d, x - 11, y + 3 + d), { r: 2, t: .24 }); for (const q of [-1, 1]) s.l('d8900c', .8, Ln(x - 9 + q, y + q + d, x + 8 + q, y + q + d)); }); printer(s, 'gold', { top: 1, led: 'ffffff' }); s.p('sun', Rr(-17, -29.6, 34, 3.4, 1.4), { r: 1.6, t: .4 }); s.f('ffffff', Rr([-14, -4, 6][i], -29, 8, 2, .8)); face(s, -2, -17.6, .95, { gap: 6, e: 'happy', m: ' ', cheek: 'ff8a3c' });
  });

  // ===== КЛЕРК: 60 ростом, смотрит вправо =====
  function clerk(s, o = {}) {
    const suit = o.suit || 'grey', hx = o.hx || 0, by = o.by || 0, lean = o.lean || 0;
    const arm = a => { s.p(suit, Ln(...a), { w: 6.4, r: 3.2, tex: tex.cloth, t: .04, sh: 1 }); const n = a.length, x = a[n - 2], y = a[n - 1], dx = x - a[n - 4], dy = y - a[n - 3], l = Math.hypot(dx, dy) || 1; s.p('white', El(x + dx / l * 1.6, y + dy / l * 1.6, 2.9), { r: 2 }); s.p('skin', El(x + dx / l * 4, y + dy / l * 4, 3.5), { r: 3, t: .08 }); };
    if (o.back) arm(o.back); const L = o.legs || [[-5, -17, -5.4, -4], [5, -17, 5.4, -4]]; for (const a of L) { s.p(suit, Ln(...a), { w: 7.4, r: 3.4, t: -.1, tex: tex.cloth }); const n = a.length; s.p('wood', Bl(a[n - 2] - 4, -4.6, a[n - 2] + 1, -5, a[n - 2] + 6.4, -2.4, a[n - 2] + 6.4, -.3, a[n - 2] - 4.2, -.3), { r: 2.5, t: -.1 }); }
    s.tf(0, by, lean); s.p(suit, Bl(-9.5, -34, 0, -36, 9.5, -34, 11.4, -24, 9.6, -13.4, 0, -12.4, -9.6, -13.4, -11.4, -24), { r: 7, tex: tex.cloth, t: .04 }); s.p('white', Pg(-3.4, -36, 6, -36, 2, -23), { r: 2 }); if (!o.tieHead) { s.p(o.tie || 'plum', Pg(0, -35, 3.4, -35, 3, -32.6, 4.4, -25, 2, -22, -.2, -25, .6, -32.6), { r: 1.6 }); } s.l([suit, 0], .9, Ln(2, -22, 1.8, -13)); s.f(['gold', 3], El(4, -18.6, 1)); if (!o.nopen) { s.f('ffffff', Rr(-7.6, -29, 4, 2, .4)); s.f('3f92e4', Rr(-6.6, -31.4, 1.2, 3, .3)); }
    s.tf(hx, by - 1, lean * .6 + (o.tilt || 0)); // голова
    s.p('skin', El(-10.6, -45, 3, 3.8), { r: 2.4 }); s.p('skin', Bl(-10.6, -48, -8, -57, 1, -60, 9.6, -56, 12, -47, 10.4, -38, 4, -34, -4, -34.4, -9.4, -39), { r: 11, t: .1, k: .85 }); s.p('fur', Fur([-11.4, -42, -13, -49, -9.4, -54, -7.4, -49, -8.4, -43], 2, 2.6, 6), { r: 3, tex: tex.fluff, t: -.06 }); s.p('fur', Fur([10.4, -50, 11.6, -54, 8.6, -56.4, 8.4, -52], 1.4, 2.4, 2), { r: 2, t: -.06 });
    s.l(['fur', 0], 1.1, Ln(-9, -55, 0, -60.6, 8, -57 + (o.fly || 0))); s.l(['fur', 2], 1, Ln(-9, -53, -1, -58.4, 7, -55.4 + (o.fly || 0))); if (o.hot) s.f('f0705c', El(3, -52, 7, 3.4), { on: 1, a: .45 });
    face(s, 2.6, -47, .92, { gap: 5, my: 9.6, mw: 3, ...o.f }); if (!o.noglass) { for (const q of [-1, 1]) s.l('24243a', 1.1, El(2.6 + q * 4.6, -47, 4.5, 4.7)); s.l('24243a', 1, Ln(-6.4, -47.4, -10, -48)); } s.p('skin', El(4.4, -42.4, 2.8, 2.3), { r: 2.2, t: .06 }); if (o.tieHead) { s.p('red', Bl(-10.6, -53, 0, -56, 11, -53, 11.4, -50.4, 0, -53, -10.8, -50), { r: 1.6 }); s.p('red', Pg(-10, -52, -18, -55 + (o.fly || 0), -19, -51, -12, -49.6), { r: 1.6 }); s.p('red', Pg(-10, -51, -17, -46 + (o.fly || 0), -14.6, -43.6, -9.6, -48.6), { r: 1.6 }); } s.id(); if (o.front) for (const a of o.front) arm(a); return s;
  }
  add('clerk', [-21, -64, 21, 1], 1, s => { clerk(s, { front: [[-10, -31, -12, -23, -6, -19], [10, -31, 12.6, -23, 7, -18.6]], f: { m: 'flat', look: [.7, .3], brow: -.4, browc: '5c2612' } }); s.p('sand', Rr(-7, -27, 15, 12, 1), { r: 2, sh: 1 }); s.f(['sand', 1], Rr(-4.6, -24, 10, 1, 0)); for (const [x, y] of [[-7, -18.4], [8.4, -18.4]]) s.p('skin', El(x, y, 3.3), { r: 3, t: .1 }); }, { boil: 3 });
  add('clerk.blue', [-38, -62, 36, 3], 3, (s, i) => { // рыдает на коленях и уезжает на своих слезах
    pool(s, 0, 34, 6, i); for (const q of [-1, 1]) { s.p('water', Ln(2 + q * 6, -38, 2 + q * 14, -44, 2 + q * 21, -34, 2 + q * 24, -6), { w: 3.6, r: 1.8, tex: tex.fall, t: .1 }); drop(s, q * 29, -18 + (i * 4) % 8, 1.4); }
    s.p('storm', Bl(-15, -9, -4, -13, 12, -12, 16, -5, 12, -2, -14, -2), { r: 5, tex: tex.cloth }); s.p('wood', El(-16, -4.4, 4.6, 3), { r: 2.5 }); clerk(s, { suit: 'storm', legs: [], by: 8 + [0, .8, .3][i], tilt: [-.06, .05, 0][i], front: [[-10, -22, -14, -15, -8, -10], [10, -22, 14, -15, 9, -10]], f: { e: 'tight', m: 'grin', mw: 3.6, look: [0, 0] }, noglass: 1, tie: 'water' });
    s.l('24243a', 1.1, Un(El(20, -6, 3), El(27, -5.6, 3), Ln(17, -7, 13.6, -9))); for (const x of [-26, 24]) s.f('ffffff', El(x + i * 2, -1.6, 4, .8), { on: 1 });
  });
  add('clerk.red', [-28, -65, 30, 1], 3, (s, i) => { // галстук на лбу, упёрся ладонями и толкает
    const w = [[[-3, -17, -12, -12, -17, -4], [3, -17, 8, -11, 5, -4]], [[-3, -17, -4, -10, -9, -4], [3, -17, 1, -10, -3, -4]], [[-3, -17, 5, -12, 4, -4], [3, -17, -6, -12, -14, -4]]][i]; if (i) for (const y of [-34, -22]) s.l('ffcf4a', 1.6, Ln(-27, y, -18, y), { fx: 1 }); puff(s, -22, -3, 2.4 + i * .4, 'cream');
    clerk(s, { suit: 'red', legs: w, lean: .24, hx: 7, back: [8, -30, 14, -33, 20, -34], front: [[4, -28, 12, -27, 19, -25]], tieHead: 1, fly: [0, 1.4, -1][i], hot: 1, nopen: 1, f: { e: 'angry', lid: 'f0ad84', m: 'teeth', look: [1, 0], mw: 2.8, my: 9 } }); drop(s, 2, -57 + i, 1.2);
  });
  add('clerk.yellow', [-32, -78, 32, 1], 3, (s, i) => { // улыбка до ушей, держит папку-платформу над головой
    const y = [0, .8, -.6][i]; s.glow(0, -42, 34, 'ffe070', .4); clerk(s, { suit: 'gold', tie: 'red', tilt: [0, .04, -.04][i], f: { e: 'happy', m: 'grin', mw: 4.2, my: 7.6, cheek: 'ff8a6c' }, front: [[-9, -31, -17, -40, -19, -59 + y], [9, -31, 18, -40, 20, -59 + y]] });
    s.p('sun', Pg(-28, -70 + y, -12, -70 + y, -9, -73 + y, 0, -73 + y, 2, -70 + y, 28, -70 + y, 28, -65 + y, -28, -65 + y), { r: 2, t: -.04 }); s.p('paper', Rr(-26, -71 + y, 52, 2.4, .6), { r: 1 }); s.p('sun', Rr(-29, -69.4 + y, 58, 6, 1.4), { r: 2.4, t: .14, sh: 1 }); s.f('fffbe8', Rr(-9, -68 + y, 18, 3, .6)); for (const q of [-1, 1]) spark(s, q * 28, -48 + (i * 3 + q) % 5, 2.8); for (const q of [-1, 1]) s.p('skin', El(q * 20, -63 + y, 3, 2.2), { r: 2, t: .1 });
  });

  // ===== ПЕЧАТЬ: 34×36 =====
  function stamp(s, ram, o = {}) { // опора низ подушечки
    s.p('gold', Rr(-16, -4, 32, 4, 1), { r: 1.6 }); s.p(ram, Bl(-17, -11, -12, -14.6, 12, -14.6, 17, -11, 17, -4, -17, -4), { r: 4, t: .04 }); s.p(ram, Pg(-5, -14, -4, -19, 4, -19, 5, -14), { r: 4 }); s.p('gold', Rr(-6.6, -17.4, 13.2, 4.6, 1.8), { r: 2.2, sh: 1 }); s.p(ram, Bl(-5, -18, -7, -22, -11.6, -28, -10.6, -36, -5, -40.4, 0, -41, 5, -40.4, 10.6, -36, 11.6, -28, 7, -22, 5, -18), { r: 10, t: .12 }); s.f('ffffff', El(-5.6, -36.4, 2, 2.8, .6), { a: .9 }); s.f('ffffff', El(-8.2, -31.6, .9, 1.2), { a: .9 }); face(s, .8, -30.5, .86, { gap: 4.8, ...o });
  }
  add('stamp', [-22, -44, 22, 1], 1, s => stamp(s, 'plum', { m: 'smirk', look: [.8, .1], brow: .3 }), { boil: 3 });
  add('stamp.blue', [-35, -44, 35, 2], 3, (s, i) => { // тает в кляксу, рядом росчерк
    s.p('storm', Bl(-33, -2, -24, -5, -16, -7, 16, -7, 23, -5, 33, -2.4, 24, 0, 10, 1.4, -10, 1.2, -25, .4), { r: 3, t: .02 }); const p = Ln(-30, -2.6, -27, -5, -25, -1.4, -22, -5, -20, -1); s.l('c8e4ff', .9, p); s.l('c8e4ff', .9, Ln(18, -2, 21, -5, 22, -1.4, 26, -4.4, 29, -1.6));
    s.p('storm', Bl(-15, -11, -10, -15, 10, -15, 15, -11, 18, -5, 8, -3, -9, -3, -18, -5), { r: 5, t: .04 }); s.p('gold', Rr(-6.4, -18.4, 12.8, 4.6, 1.8), { r: 2.2 }); const q = [0, 1.4, 2.6][i]; s.p('storm', Bl(-5, -18, -8, -22, -13, -26 + q, -12.4, -33, -7, -38, 0, -39.4, 6, -38, 12, -33, 13, -25, 9.6, -21 + q, 5, -18), { r: 10, t: .14 }); s.p('storm', Un(El(-10.4, -24 + q, 2.2, 5), El(9.6, -20 + q, 2, 5.4), El(-3, -16.4 + q, 1.7, 3.6)), { r: 2, t: .06 }); s.f('ffffff', El(-6, -34.4, 2, 2.6, .6)); face(s, .6, -30, .9, { gap: 5, e: 'sad', lid: '86b4f0', look: [0, .5], m: 'wave' }); drop(s, 12, -8 + q, 1.6);
  });
  add('stamp.red', [-31, -66, 31, 1], 3, (s, i) => { // скачет на пружине и бьёт
    const y = [-8, -22, 0][i]; if (i < 2) spring(s, 0, y, -2, 9 - i * 2, 3); s.p('steel', Rr(-13, -2.6, 26, 2.6, 1), { r: 1.4 }); if (i === 2) { for (const q of [-1, 1]) { s.l('3a0810', 1.8, Ln(q * 15, -.6, q * 20, -3, q * 23, -.6, q * 27, -2)); s.p('gold', Pg(q * 19, -8, q * 27, -13, q * 23, -6), { r: 2 }); s.p('gold', Pg(q * 18, -16, q * 24, -24, q * 21, -13), { r: 2 }); } }
    s.tf(0, y, i === 1 ? .08 : 0, i === 2 ? 1.14 : 1, i === 2 ? .84 : i === 1 ? 1.03 : .97); stamp(s, 'red', { e: i === 2 ? 'tight' : 'angry', lid: 'f2504a', m: i === 2 ? 'teeth' : 'grin', look: [0, .9], my: 6 }); s.id(); if (i === 1) for (const x of [-24, 24]) for (const d of [0, 6]) s.l('ffcf4a', 1.6, Ln(x, -34 + d * 2.4, x, -26 + d * 2.4), { fx: 1 });
  });
  const GL = { О: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'], Д: ['00110', '01010', '01010', '01010', '01010', '11111', '10001'], Б: ['11111', '10000', '11110', '10001', '10001', '10001', '11110'], Р: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'], Е: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'], Н: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'] };
  const word = (s, t, x, y, col, u = 1) => { const p = new Path2D(); [...t].forEach((c, k) => GL[c].forEach((r, j) => [...r].forEach((b, q) => b === '1' && p.rect(x + (k * 6 + q) * u, y + j * u, u, u)))); s.f(col, p); };
  add('stamp.yellow', [-32, -62, 32, 1], 3, (s, i) => { // орден: лучи, галочка, табличка «ОДОБРЕНО»
    s.glow(0, -34, 32, 'ffe070', .42); rays(s, 0, -36, 14, 15, 21.5 + (i % 2), i * .15, .12); s.tf(0, -7); stamp(s, 'sun', { e: 'happy', m: 'grin', cheek: 'ff8a3c', my: 5.4 }); s.id();
    s.p('green', El(20, -45, 8), { r: 6, t: .06 }); s.l('0e2e16', 4, Ln(16, -45, 19, -41.6, 24.4, -49)); s.l('ffffff', 2.4, Ln(16, -45, 19, -41.6, 24.4, -49)); s.p('green', Rr(-28, -11.6, 56, 11.4, 2), { r: 2.4, t: -.02 }); word(s, 'ОДОБРЕНО', -23.5, -9.3, 'ffffff');
  });

  // ===== ШУБА: 52×60 =====
  const hanger = (s, y = 0, ram = 'gold') => { s.p(ram, Ln(0, -51 + y, 0, -55 + y, 3.4, -57 + y, 2.6, -60.6 + y, -1, -61 + y, -3, -58.6 + y), { w: 2.6, r: 1.3 }); };
  const flip = a => a.map((v, i) => i % 2 ? v : -v);
  function coat(s, ram, trim, lin, o = {}) {
    const w = o.w || 0, h = o.h || 0, y = o.y || 0; hanger(s, y); s.p(lin, Bl(-9, -48 + y, 9, -48 + y, 11, -20, 9, -3, -9, -3, -11, -20), { r: 6 });
    const sl = o.sl || [-15, -47 + y, -23 - w, -36 + y, -27 - w, -20 + y, -21 - w, -14 + y, -14 - w, -17 + y, -11, -34 + y], cf = o.cf || [-29 - w, -19 + y, -22 - w, -21 + y, -12 - w, -17 + y, -12.4 - w, -11 + y, -21 - w, -9.4 + y, -29 - w, -12.6 + y];
    for (const f of [a => a, flip]) { s.p(ram, Fur(f([-13, -49 + y, -4, -46 + y, -1.4, -30, -2, -14, -4.6, -1 + h, -14, -.4 + h, -22 - w * .8, -3 + h, -20 - w, -22, -16, -38 + y]), 1.7, 3.2, 4), { r: 8, tex: tex.fur, t: .02 }); s.p(ram, Fur(f(sl), 1.6, 3.2, 5), { r: 6, tex: tex.fur, t: .06, sh: 1 }); s.p(trim, Fur(f(cf), 2, 2.8, 7), { r: 5, tex: tex.fluff, t: .1, sh: 1 }); s.p(trim, Fur(f([-3, -52 + y, -12, -53 + y, -19, -45 + y, -18, -36 + y, -11, -32 + y, -1, -24 + y, -4, -38 + y]), 2.2, 3, 9), { r: 6, tex: tex.fluff, t: .08, sh: 1 }); }
    s.p('gold', Ln(-7, -46 + y, 0, -51 + y, 7, -46 + y), { w: 2.6, r: 1.3 }); for (const yy of [-19, -11]) s.p('gold', El(-5, yy, 1.8), { r: 1.7 });
  }
  add('coat', [-33, -65, 33, 2], 1, s => { coat(s, 'fur', 'cream', 'lining'); }, { boil: 3 });
  add('coat.blue', [-45, -65, 58, 3], 3, (s, i) => { // подол перетекает в волну с гребнем
    const w = i * 2.1; s.p('water', Bl(-34, -2, -22, -16, -6, -22, 12, -20, 28, -13 + Math.sin(w), 40, -18, 47, -27 + Math.sin(w) * 1.4, 43, -32, 37, -28, 38, -34, 47, -37, 55, -28, 56, -14, 52, -1, 20, 1, -20, 1), { r: 7, tex: tex.wave, t: .06 });
    coat(s, 'storm', 'white', 'water', { sl: [-15, -47, -24, -38, -34, -28, -31, -20, -22, -21, -11, -34], cf: [-39, -29, -33, -32, -26, -25, -27, -18, -34, -17, -40, -22] });
    s.p('water', Bl(-38, 0, -28, -10, -14, -13 + Math.sin(w + 1), 2, -8, 18, -11 + Math.sin(w), 32, -8, 44, -3, 52, 1, 0, 2), { r: 5, tex: tex.wave, t: .16 }); for (const [x, y, r] of [[38, -33, 3.6], [42, -37, 3.4], [48, -37, 3], [35, -29, 2.6]]) s.p('white', El(x, y + Math.sin(w + x), r), { r: 3, t: .14 }); for (const x of [-26, -4, 20]) s.f('ffffff', El(x + i * 2.4, -7 + (x + 26) * .03, 4.6, .9), { on: 1 }); for (const [x, y] of [[-9, -38], [12, -28], [-16, -14]]) s.f('ffffff', Star(x, y, 4, 3.4 - (i + x & 1), .9)); drop(s, 52, -43 + i, 1.7); drop(s, 32, -40 - i, 1.4);
    face(s, 0, -23, 1.05, { e: 'happy', m: 'grin', gap: 8, my: 4, cheek: '9cdaff' });
  });
  add('coat.red', [-47, -70, 47, 2], 3, (s, i) => { // надулась шаром, рукава врастопыр
    const k = [0, 3, 1.4][i]; hanger(s, -3 - k * .4); for (const q of [-1, 1]) { s.p('red', Fur([q * 20, -43 - k, q * 32, -44 - k, q * 37, -36, q * 34, -28, q * 22, -28], 1.7, 3.2, 5), { r: 7, tex: tex.fur, t: .06 }); s.p('candy', Fur([q * 34, -46 - k, q * 41, -44 - k, q * 43 + q, -35, q * 40, -28, q * 34, -28], 2, 2.8, 6), { r: 5, tex: tex.fluff, t: .06 }); }
    s.p('red', Fur([-15, -52, 0, -54 - k, 15, -52, 26 + k, -40, 30 + k, -24, 25 + k, -8, 13, -.6, -13, -.6, -25 - k, -8, -30 - k, -24, -26 - k, -40], 1.8, 3.4, 4), { r: 22, k: 1.1, tex: (x, y) => tex.fur(x, y) * .75, t: .06 }); s.l(['red', 0], 1.2, Ln(2, -14, 2.4, -8, 0, -1), { in: 1 });
    for (const f of [a => a, flip]) s.p('candy', Fur(f([0, -54 - k, -12, -56 - k, -20, -48, -17, -40, -9, -36, 0, -36, 0, -46]), 2.2, 3, 9), { r: 6, tex: tex.fluff, t: .08, sh: 1 }); for (const y of [-11, -5]) s.p('gold', El(-2.4, y, 1.8), { r: 1.8 }); face(s, 0, -26, 1.2, { e: 'tight', m: 'o', mw: 2.6, gap: 8, my: 6.4, cheek: 'ff8c98' }); s.p('gold', Ln(-6, -48, 0, -52 - k * .5, 6, -48), { w: 2.6, r: 1.3 });
    if (i === 1) for (const q of [-1, 1]) for (const [x, y] of [[40, -58], [43, -14], [36, -4]]) s.l('ffcf4a', 1.8, Ln(q * (x - 5), y + (y < -30 ? 4 : -2), q * x, y), { fx: 1 });
  });
  add('coat.yellow', [-48, -80, 48, 2], 3, (s, i) => { // распахнулась, рукава вверх, сияние из подкладки
    s.glow(0, -36, 47, 'ffe070', .4); rays(s, 0, -36, 18, 31, 41 + (i % 2) * 2, i * .116, .075);
    coat(s, 'gold', 'cream', 'sun', { w: 3, sl: [-14, -40, -11, -50, -20, -58, -29, -63, -34, -57, -28, -46, -20, -34], cf: [-26, -66, -31, -71, -39, -66, -39, -57, -32, -55, -26, -60] }); s.p('sun', Pg(0, -40, 7, -28, 15, -2, 9, -1, 0, -2, -9, -1, -15, -2, -7, -28), { r: 8, t: .24, k: .7, nl: 1 }); for (const q of [-1, 0, 1]) s.f('fffbe0', Pg(0, -38, q * 9 - 1.6, -2, q * 9 + 1.6, -2), { in: 1, a: .7 }); face(s, 0, -17, 1, { e: 'happy', m: 'grin', gap: 5, my: 5.4, mw: 3, cheek: 'ff9a4c' });
    for (const [x, y, r] of [[-12, -46, 4], [15, -42, 3.4], [-19, -14, 3.6], [20, -20, 4], [35, -72, 3.4], [-42, -44, 3]]) s.f('ffffff', Star(x, y, 4, r - (i + Math.abs(x) & 1) * 1.2, .9));
  });

  // ===== ПЕНЬ: 48×32 =====
  function stump(s, o = {}) {
    const y = o.y || 0; s.p('wood', Bl(-15, -29 + y, 15, -29 + y, 15, -16, 18, -8, 27, -3, 26, 0, 15, -2, 10, -4, 7, 0, 2, 0, 0, -4, -5, 0, -10, 0, -10, -5, -18, -1, -27, 0, -26, -4, -18, -9, -15, -17), { r: 8, tex: tex.bark }); s.p('cream', El(0, -29 + y, 15.4, 5), { r: 2.4, t: -.06 }); s.l(['wood', 3], .8, El(.4, -29 + y, 11, 3.2)); s.l(['wood', 3], .8, El(.8, -29 + y, 6.4, 1.8)); s.f(['wood', 3], El(1, -29 + y, 2, .7));
    if (!o.bare) { s.p('green', Bl(-21, -7, -15, -10, -12, -7, -17, -3, -22, -3), { r: 2, t: .16, tex: tex.dirt }); s.p('green', Bl(9, -20, 14, -22, 14.6, -14, 11, -13), { r: 2, t: .14, tex: tex.dirt }); leaf(s, 17, -9, -.9, 9, 3); leaf(s, 17, -8, -.2, 8, 2.6); }
  }
  add('stump', [-30, -37, 30, 1], 1, s => { stump(s); face(s, -.5, -18, .9, { gap: 5.4, look: [.6, .2], m: 'smile', brow: -.4, browc: '5a8a30', cheek: 'e08a5c' }); }, { boil: 3 });
  add('stump.blue', [-46, -58, 46, 4], 3, (s, i) => { // плот: пень на связанных брёвнах, парус-лист
    const b = [0, -1, .6][i], w = i * 2.1; s.tf(0, b, [-.02, .02, 0][i]); s.p('wood', Ln(14, -26, 15, -54), { w: 2.6, r: 1.3 }); s.p('green', Bl(16, -55, 28, -50, 37 + i, -38, 34, -28, 24, -28, 16, -32), { r: 6, t: .08 }); s.l(['green', 1], .8, Ln(17, -52, 26, -40, 32, -30)); for (const [x, y] of [[21, -47], [25, -41]]) s.l(['green', 1], .6, Ln(x, y, x + 6, y), { in: 1 });
    s.p('wood', Bl(-19, -26, 13, -26, 14, -12, 15, -7, -21, -7, -20, -12), { r: 8, tex: tex.bark }); s.p('cream', El(-3, -26, 16.4, 4.8), { r: 2.4, t: -.06 }); s.l(['wood', 3], .8, El(-3, -26, 11, 3)); s.l(['wood', 3], .8, El(-3, -26, 6, 1.6)); face(s, -2, -16, .88, { gap: 5.4, look: [1, 0], m: 'grin', my: 5, cheek: 'e08a5c' });
    for (let k = 0; k < 2; k++) s.p('wood', Rr(-42 + k * 3, -9.6 + k * 4.4, 82 - k * 4, 6, 3), { r: 3, tex: tex.wood, t: .06 }); for (const x of [-40, 38]) s.p('cream', El(x, -6.4, 2.4, 3), { r: 2 }); for (const x of [-28, 25]) { s.p('sand', Rr(x - 1.8, -10.6, 3.6, 12, 1), { r: 1.4 }); } s.id();
    const q = []; for (let x = -42; x <= 42; x += 4) q.push(x, 2 + (-4 + Math.sin(x * .4 + w) * 1.7) * Math.min(1, (45 - Math.abs(x)) / 9)); s.p('water', curve([...q, 30, 3, -30, 3], 1), { r: 3, tex: tex.wave, t: .16 }); for (const x of [-32, 4, 28]) s.f('ffffff', El(x + i * 2, .4, 4, .7), { on: 1 }); drop(s, -43, -11 - i, 1.5); drop(s, 43, -10 + i, 1.5);
  });
  add('stump.red', [-32, -60, 32, 1], 3, (s, i) => { // верхушка-срез на пружине из пня
    const y = [-38, -28, -48][i]; spring(s, 0, y + 4, -14, 8.4, i === 1 ? 2 : 4); s.p('red', Bl(-15, -18, -9, -15, -4, -19, 2, -15, 7, -19, 11, -15, 15, -18, 16, -11, 20, -6, 28, -3, 27, 0, 15, -2, 9, -3, 6, 0, 0, 0, -2, -3, -8, 0, -13, -3, -20, 0, -28, 0, -26, -4, -18, -8, -15, -12), { r: 7, tex: tex.bark, t: .02 });
    s.p('red', Bl(-18, y - 5, 18, y - 5, 17, y + 4, 8, y + 7, -8, y + 7, -17, y + 4), { r: 6, tex: tex.bark, t: .04 }); s.p('cream', El(0, y - 5, 18.4, 5.4), { r: 2.4 }); s.l(['red', 3], .9, El(0, y - 5, 13, 3.6)); s.l(['red', 3], .9, El(0, y - 5, 7.6, 2)); face(s, 0, -10, .74, { gap: 6, e: ['open', 'tight', 'wow'][i], look: [0, -.9], m: i === 1 ? 'teeth' : ' ', my: 5 }); if (i === 2) for (const q of [-1, 1]) for (const x of [23, 28]) s.l('ffcf4a', 1.7, Ln(q * x, y + 4 + x * .3, q * x, y + 11 + x * .3), { fx: 1 });
  });
  add('stump.yellow', [-38, -76, 38, 1], 3, (s, i) => { // гриб-фонарь вырос на пне
    s.glow(0, -46, 37, 'ffe070', .44); s.tf(0, 0, 0, 1, .74); stump(s); s.id(); s.p('cream', Bl(-7, -44, 7, -44, 8, -30, 10, -22, -10, -22, -8, -30), { r: 6, t: .12 }); s.p('gold', El(0, -45, 24, 5.4), { r: 4, t: .12, tex: x => Math.sin(x * 2.4) * .14 }); s.p('sun', Bl(-28, -46, -24, -60, -10, -70, 10, -70, 24, -60, 28, -46, 14, -42.6, -14, -42.6), { r: 15, t: .12 });
    for (const [x, y, a, b] of [[-15, -58, 4.6, 3.8], [2, -65, 5, 3.4], [17, -56, 4, 4], [-3, -50, 3.6, 2.6], [-22, -49, 2.4, 2], [23, -48, 2, 1.8]]) s.p('white', El(x, y, a, b), { in: 1, r: 3, t: .1 }); face(s, 0, -34, .76, { gap: 4.2, e: i === 1 ? 'happy' : 'sleep', m: 'smile', cheek: 'ff9a5c', my: 5 }); for (const [x, y] of [[-33, -34], [32, -30], [30, -68], [-30, -66]]) { const d = (i * 3 + x & 3); s.f('d8900c', El(x, y - d, 2), { fx: 1 }); s.f('fffbd0', El(x, y - d, 1.3), { fx: 1 }); }
  });

  // ===== ЛУЖА: 60×12, лежит на земле =====
  const rim = (s, w, h) => s.p('mud', Bl(-w, -h * .45, -w * .72, -h * .95, -w * .3, -h * .86, w * .1, -h, w * .6, -h * .86, w, -h * .5, w * .84, -h * .1, w * .3, 0, -w * .2, -h * .06, -w * .74, 0), { r: 3, tex: tex.dirt });
  add('puddle', [-34, -17, 34, 1], 1, s => { rim(s, 32, 15); s.p('steel', Bl(-26, -7.4, -16, -12.4, 4, -12.8, 20, -11, 26, -7, 16, -3, -10, -2.4), { r: 4, t: .06 }); s.f('ffffff', El(-15, -10, 4, .8)); face(s, 1, -8.8, .74, { gap: 6, h: 3.4, look: [.4, 0], m: 'smile', my: 4 }); }, { boil: 3 });
  add('puddle.blue', [-90, -26, 90, 2], 3, (s, i) => { // река: длинное течение с барашками и бумажным корабликом
    const w = i * 2.1, top = []; for (let x = -84; x <= 84; x += 8) { const m = Math.min(1, (92 - Math.abs(x)) / 26); top.push(x, -1 + m * (-10 + Math.sin(x * .16 + w) * 1.7)); } const bx = 40, by = -13 + Math.sin(bx * .16 + w) * 1.7;
    s.p('paper', Pg(bx - 6, by - 1, bx, by - 11, bx + 6, by - 1), { r: 2, t: -.05 }); s.p('paper', Pg(bx - 12, by - 3, bx - 4, by - .6, bx + 4, by - .6, bx + 12, by - 3, bx + 7, by + 5, bx - 7, by + 5), { r: 2, t: .1 });
    s.p('water', curve([...top, 70, 0, 0, 1, -70, 0], 1), { r: 5, tex: (x, y) => (N((x - i * 5) * .13, y * 1.5) - .5) * .8, t: .06 }); for (let k = 0; k < 8; k++) { const x = -74 + k * 20 + i * 5; s.f('ffffff', El(x, -7 + (k * 5 % 7) - 2, 5, .8), { on: 1 }); } for (const x of [-52, -20, 64]) s.p('white', Bl(x - 6, -9, x - 1, -14, x + 6, -13, x + 9, -9, x + 4, -10.6, x, -8), { r: 2, t: .1 }); face(s, 6, -6.6, .95, { gap: 11, h: 3.6, e: 'happy', m: 'grin', my: 3, mw: 3, cheek: '2466c4' });
  });
  add('puddle.red', [-36, -78, 36, 1], 3, (s, i) => { // гейзер: столб, шапка пены, лицо на гребне
    const h = [-52, -62, -57][i]; rim(s, 32, 14); s.p('red', Bl(-26, -7, -14, -12, 14, -12, 26, -7, 14, -2, -14, -2), { r: 4, tex: tex.wave, t: .04 }); s.p('candy', Pg(-8, h, 8, h, 10, -30, 15, -6, -15, -6, -10, -30), { r: 7, t: .02, tex: (x, y) => (N(x * 1.4, (y + i * 9) * .13) - .5) * 1.1 });
    for (let k = 0; k < 5; k++) s.p('white', El(-14 + k * 7, -7 + (k % 2) * 1.6, 4.4 + Math.sin(k + i * 2) * .7, 3.4), { r: 3 }); const L = [[-18, h + 3, 8], [18, h + 3, 8], [-10, h - 5, 9], [10, h - 5, 9], [0, h - 2, 11]]; lobes(s, 'candy', 1, { L }); face(s, 0, h - 2, 1, { e: 'angry', lid: 'ffb4d6', look: [.2, .4], m: 'grin', cheek: 'f0508c', my: 5.6 }); for (const [x, y] of [[-28, 12], [29, 9], [-24, 22], [25, 25]]) s.f('b43c7c', El(x + i * Math.sign(x), h + y, 2.6), { fx: 1 }).f('ffb4d6', El(x + i * Math.sign(x), h + y - .3, 1.8), { fx: 1 });
  });
  add('puddle.yellow', [-36, -29, 36, 1], 2, (s, i) => { // высохла: треснувшее дно, видны камни-брод
    s.glow(0, -9, 34, 'ffe070', .3); s.p('mud', Bl(-33, -6, -22, -12, 0, -14, 22, -12, 33, -6, 22, -.6, 0, 0, -22, -.6), { r: 3, t: -.1 });
    for (const a of [[-31, -6, -22, -11, -17, -11.4, -19, -6.6, -28, -4.6], [-26, -3.6, -18, -5.4, -13, -2, -15, -.6, -22, -1], [-15, -11.6, -3, -13.4, -1, -12.2, -10, -9.6, -16, -8], [1, -13.4, 14, -12.8, 17, -9.4, 11, -9.4, 2, -12], [17, -12.4, 23, -11, 31, -6.4, 25, -5.6, 19.4, -8], [15, -5, 19, -6.6, 26, -4.2, 22, -1, 14, -1], [-10.6, -1.6, 0, -1.2, 11, -1.8, 10, -.4, -9, -.4]]) s.p('sand', Pg(...a), { r: 1.4, t: .1, tex: tex.dirt });
    s.p('sun', Bl(-15, -5, -10, -9.6, 0, -11.6, 11, -9, 14, -4.6, 8, -2.2, -8, -2.2), { r: 3, t: .14, tex: tex.soft }); face(s, 0, -8, .82, { gap: 5.4, e: 'sleep', m: 'smile', my: 3.4, cheek: 'ff8a3c' }); s.p('green', Ln(23, -8, 24, -14), { w: 1.6, r: 1 }); leaf(s, 24, -13, -.6, 7, 2.4); leaf(s, 24, -13, Math.PI + .7, 6, 2.4);
    for (let k = 0; k < 2; k++) s.l('ffc22c', 1.5, Ln(-9 + k * 18, -17 - i, -7.4 + k * 18, -19.4 - i, -10.6 + k * 18, -22 - i, -9 + k * 18, -24.6 - i), { fx: 1 });
  });

  // ===== ТАЗ: 56×24 =====
  const tub = (s, ram, y = 0) => { for (const q of [-1, 1]) s.p(ram, Ln(q * 24, -19 + y, q * 30, -18 + y, q * 29, -12 + y, q * 24, -12 + y), { w: 2.6, r: 1.3 }); s.p(ram, Bl(-27, -22 + y, 27, -22 + y, 24, -8 + y, 19, -1 + y, -19, -1 + y, -24, -8 + y), { r: 8, t: .04, tex: tex.soft }); s.f([ram, 4], Bl(-25, -14 + y, 0, -12 + y, 25, -14 + y, 25, -13 + y, 0, -11 + y, -25, -13 + y), { in: 1 }); s.p(ram, El(0, -22 + y, 28, 5), { r: 2, t: .16 }); s.p(ram, El(0, -21.6 + y, 25, 3.4), { r: 3, t: -.3, k: -.6 }); };
  add('basin', [-34, -29, 34, 1], 1, s => { tub(s, 'steel'); face(s, 0, -10, .84, { gap: 6.4, h: 3.8, look: [.5, -.4], m: 'smile', my: 4.8, cheek: 'e8a0b0' }); }, { boil: 3 });
  add('basin.blue', [-36, -48, 36, 1], 3, (s, i) => { // полон до краёв, пена и уточка
    const w = i * 2.1; tub(s, 'storm'); s.p('water', El(0, -23, 26.4, 4.6), { r: 3, tex: tex.wave, t: .14 }); s.tf(9, -25 + Math.sin(w), [-.08, .08, 0][i]); s.p('sun', Bl(-10, -3, -7, -7, 0, -5, 5, -8, 7, -2, 4, 3, -6, 3), { r: 5, t: .06 }); s.p('sun', El(5, -11, 5.6), { r: 5, t: .1 }); s.p('red', Pg(9.6, -12.6, 15, -10.4, 9.6, -8.4), { r: 1.6, t: .1 }); s.f(INK, El(6.4, -12.4, 1.2)); s.f('ffffff', El(6, -12.9, .45)); s.id();
    s.p('water', Bl(-27, -21, -16, -19.6, 0, -18.4, 16, -19.6, 27, -21, 26, -15, 21, -10 + i, 17, -15, 8, -15.6, 3, -16, -9, -15.6, -14, -8 + i * 1.4, -19, -14.6, -26, -15), { r: 3, tex: tex.wave, t: .2 }); for (const [x, y, r] of [[-18, -25, 4.4], [-11, -27, 5], [-15, -30, 3.6], [-5, -24, 3.4]]) s.p('white', El(x, y, r), { r: 3.4, t: .16 }); for (const [x, y] of [[-24, -36], [-4, -39]]) { s.l('9cdaff', .8, El(x, y - i * 1.6, 2.6), { fx: 1 }); s.f('ffffff', El(x - .8, y - .9 - i * 1.6, .7), { fx: 1 }); }
    face(s, 1, -9, .84, { gap: 6.4, h: 3.8, e: 'happy', m: 'grin', my: 3.4, mw: 2.8, cheek: '9cdaff' }); drop(s, -32, -7 + i, 1.4); drop(s, 32, -9 + (i + 1) % 3, 1.4);
  });
  add('basin.red', [-36, -51, 36, 1], 3, (s, i) => { // вверх дном на пружине: барабан-подкидыш
    const y = [-10, -5, -17][i], q = [1, .86, 1.05][i]; spring(s, -12, y - 2, -2, 5, i === 1 ? 1 : 2); spring(s, 12, y - 2, -2, 5, i === 1 ? 1 : 2); s.p('steel', Rr(-20, -3, 40, 3, 1.4), { r: 1.5 }); s.tf(0, y, 0, 1, q);
    for (const z of [-1, 1]) s.p('red', Ln(z * 25, -7, z * 31, -7, z * 30, -1.6, z * 25, -2), { w: 2.6, r: 1.3 }); s.p('red', Bl(-28, 0, -24, -13, -18, -21, 18, -21, 24, -13, 28, 0, 14, 2.4, -14, 2.4), { r: 9, t: .06 }); s.p('red', El(0, -21, 18.6, 3.4), { r: 2, t: .18 }); s.p('gold', Rr(-29, -2.4, 58, 4.4, 2.2), { r: 2.2 }); face(s, 0, -11.6, .92, { gap: 7, e: ['angry', 'tight', 'wow'][i], lid: 'f2504a', look: [0, -.7], m: i === 1 ? 'teeth' : 'grin', my: 5, mw: 2.8 }); s.id();
    if (i === 2) for (const x of [-14, 0, 14]) s.l('ffcf4a', 1.8, Ln(x, -43, x * 1.1, -48), { fx: 1 }); if (i === 1) for (const z of [-1, 1]) s.l('ffcf4a', 1.8, Ln(z * 22, -28, z * 28, -33), { fx: 1 });
  });
  add('basin.yellow', [-40, -69, 52, 1], 3, (s, i) => { // начищен и поставлен на ребро: прожектор
    s.f('fff0a0', Pg(12, -56, 12, -10, 51, -2, 51, -65), { fx: 1, a: .55, fade: 'x' }); s.f('fffbe0', Pg(12, -46, 12, -20, 51, -18, 51, -48), { fx: 1, a: .55, fade: 'x' }); s.p('wood', Pg(-18, 0, -10, -14, 10, -14, 18, 0, 11, 0, 5, -8, -5, -8, -11, 0), { r: 3, tex: tex.wood }); 
    s.p('gold', Bl(8, -62, -6, -60, -20, -48, -24, -34, -20, -20, -6, -8, 8, -6), { r: 14, t: .04 }); s.p('gold', Ln(-18, -48, -26, -46, -27, -38, -22, -36), { w: 2.6, r: 1.3 }); s.p('gold', El(8, -34, 13, 28.4), { r: 3, t: .14 }); s.p('sun', El(9, -34, 10.4, 25), { r: 9, t: .3, k: -.5 }); face(s, 9, -37, 1, { gap: 4.4, w: 2.7, e: i === 1 ? 'happy' : 'open', look: [1, 0], m: 'grin', mw: 2.6, my: 7, cheek: 'ff9a4c' });
    for (const [x, y] of [[-14, -52], [30, -56], [36, -14]]) spark(s, x, y, 2.4 + (i + x & 1) * 1.2, 'ffffff');
  });
})();
