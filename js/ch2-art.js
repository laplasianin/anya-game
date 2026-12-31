// Арт главы 2. Университет: мятный и строгий. Только Art.add('ch2.*'): задники в три слоя, полы, полки, двери и вещи. Единицы игровые, плотность 2, земля y = 224.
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
  const kit = (g, ink, o) => {
    const lift = o.lift ?? .25, C = c => ink && c[0] === '#' ? mix(c, '#ffffff', lift) : c;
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
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = o.wet ?? .55; g.drawImage(t, 0, 0); a.col = col; return a;
  };
  const add = (id, w, h, f, o) => Art.add(id, () => make(w, h, f, o));

  // --- Общее для университета ---
  const DER = '#2f6fd8', DIE = '#d83a44', DAS = '#f0b428', INKY = '#123a40';
  const books = (K, x, y, w, sd, hs, pal) => { let i = sd; const e = x + w; while (x < e - 2) { const q = Math.min(e - x, 4 + rnd(i) * 5 | 0), h = hs * (.7 + rnd(i + 40) * .3), c = pal[rnd(i + 7) * pal.length | 0]; K.R(x, y - h, q, h, c); if (!K.ink) { K.R(x, y - h, 1, h, 'rgba(255,255,255,.28)', 0); K.R(x + q - 1, y - h, 1, h, 'rgba(10,20,50,.28)', 0); if (q > 5) K.R(x + 1.5, y - h + 4, q - 3, 2, '#ffe9b8', 0); } x += q; i++; } };
  const arch = (x, y, w, h) => `M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z`;
  const cut = (K, p) => { K.g.save(); K.g.globalCompositeOperation = 'destination-out'; K.g.fill(new Path2D(p)); K.g.restore(); };
  const archWin = (K, x, y, w, h, c = '#f2f6e4', d = '#5a9a8c') => { K.D(arch(x - 8, y - 8, w + 16, h + 8), c); K.D(arch(x - 2, y - 2, w + 4, h + 2), d); cut(K, arch(x, y, w, h)); K.R(x + w / 2 - 1.5, y, 3, h, c); for (let v = y + w / 2; v < y + h - 8; v += 34) K.R(x, v, w, 2.5, c); K.sh([x, y + w / 2, x + w * .4, y + w * .2, x + w * .2, y + h, x, y + h], 'rgba(255,255,255,.16)'); K.R(x - 12, y + h, w + 24, 6, c); K.sh([x - 12, y + h + 6, x + w + 12, y + h + 6, x + w + 8, y + h + 10, x - 8, y + h + 10], 'rgba(20,60,70,.3)'); };
  const beam = (K, x, y, w, h, dx, a = .4) => { if (K.ink) return; const g = K.g, q = g.createLinearGradient(x, y, x + dx, 226); q.addColorStop(0, `rgba(255,244,180,${a})`); q.addColorStop(1, 'rgba(255,240,180,0)'); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w + dx, 226); g.lineTo(x + dx - w * .3, 226); g.closePath(); g.fill(); g.restore(); };
  const pilaster = (K, x, w = 20, y = 14, b = 212) => { K.R(x, y, w, b - y, '#e6f2de'); K.sh([x + w * .68, y, x + w, y, x + w, b, x + w * .68, b], 'rgba(40,110,110,.28)'); for (let i = 1; i < 4; i++) K.L([x + w * i / 4, y + 12, x + w * i / 4, b - 6], '#a8d0c0', .8); K.R(x - 4, y, w + 8, 8, '#f6faea'); K.R(x - 4, b - 8, w + 8, 10, '#f6faea'); };
  const lampG = (K, x, y) => { K.gl(x, y + 4, 21, '#fff2a0', .8); K.R(x - 1.4, y, 2.8, 20, '#c89a3a'); K.E(x, y + 21, 8, 2.4, '#c89a3a'); K.D(`M${x - 13} ${y + 4}C${x - 13} ${y - 8} ${x + 13} ${y - 8} ${x + 13} ${y + 4}Z`, '#2f9a5c'); K.sh([x - 9, y - 1, x - 4, y - 4, x + 2, y - 4, x - 6, y], 'rgba(220,255,200,.7)'); };
  const plaque = (K, x, y, w, h, s, z, c = '#d8a840', t = '#3a2a18') => { K.R(x, y, w, h, c, undefined, 2); K.sh([x + 1, y + 1, x + w - 1, y + 1, x + w - 2, y + 2.4, x + 2, y + 2.4], 'rgba(255,255,220,.6)'); K.T(s, x + w / 2, y + h / 2 + .5, z, t); };

  // --- Небо: облака построились по росту ---
  add('ch2.sky', 480, 270, K => {
    K.G(0, 0, 480, 270, ['#1f8f9c', '#58bfb8', '#b4e6c8', '#fff2bc', '#ffd890']); K.gl(110, 150, 170, '#fffad0', .8); K.E(110, 118, 19, 19, '#fffbe0');
    for (let i = 0; i < 6; i++) K.at(48 + i * 77, 60, () => { K.B([-34, 8, -28, -5, -14, -7, -5, -16, 9, -14, 16, -5, 28, -4, 34, 8], '#f4fff0'); K.sh([-30, 8, 30, 8, 22, 3, -20, 3], 'rgba(60,170,170,.35)'); }, .5 + i * .11);
  }, { solid: 1, light: .4, hatch: .4 });
  add('ch2.yard', 480, 92, K => { // парк, подстриженный по линейке
    K.R(150, 34, 120, 70, '#8ccab4'); K.R(196, 14, 28, 40, '#a4dac0'); K.B([192, 15, 196, 4, 210, -2, 224, 4, 228, 15], '#3f9a94'); K.E(210, 27, 8, 8, '#fffbe0'); K.L([210, 27, 210, 22], '#2a5a60', 1.2); K.L([210, 27, 214, 29], '#2a5a60', 1.2); for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) K.R(157 + i * 12, 58 + j * 16, 6, 9, rnd(i + j * 9) > .5 ? '#fff4b8' : '#4f9a98');
    K.R(340, 44, 90, 60, '#7cc0ac'); K.P([334, 46, 385, 26, 436, 46], '#4fa49c'); for (let i = 0; i < 6; i++) K.R(348 + i * 14, 56, 7, 12, '#4f9a98');
    K.wrap(480, () => { for (let i = 0; i < 8; i++) { const x = 30 + i * 60; if (i % 2) { K.P([x - 15, 90, x, 36, x + 15, 90], '#2f8a6a'); K.sh([x + 2, 42, x + 15, 90, x + 3, 90], 'rgba(10,60,80,.3)'); } else { K.R(x - 2, 66, 4, 26, '#7a6a48'); K.E(x, 56, 17, 17, '#4fae74'); K.sh([x - 9, 48, x - 2, 43, x + 5, 44, x - 5, 52], 'rgba(230,255,180,.6)'); } } });
    K.R(-2, 86, 484, 16, '#5cba7c'); K.L([0, 91, 480, 91], '#b8e89a', 1.4);
  }, { wrap: 1, light: .45 });

  // --- 2.1 Крыльцо ---
  add('ch2.wall.porch', 480, 226, K => {
    const X = 86, W = 308; K.R(X, 62, W, 164, '#8fd0ba'); K.G(X + 1, 63, W - 2, 160, ['#4f9e94', '#a4dcc2']); K.sh([X, 62, X + W, 62, X + W, 80, X, 80], 'rgba(10,70,80,.35)');
    // дверь и окна в тени портика
    K.D(arch(207, 98, 66, 112), '#f2f6e4'); K.D(arch(213, 104, 54, 106), '#1f5a5e'); K.R(239, 131, 2, 79, '#123a40'); for (const x of [217, 243]) { K.R(x, 136, 20, 28, '#2f7a78'); K.R(x, 170, 20, 34, '#2f7a78'); } K.E(236, 168, 2, 2, '#f0c050'); K.E(244, 168, 2, 2, '#f0c050'); K.gl(240, 122, 40, '#fff0a0', .6);
    for (const x of [140, 312]) { K.R(x - 4, 108, 36, 64, '#f2f6e4'); K.R(x, 112, 28, 56, '#ffeea8'); K.L([x + 14, 112, x + 14, 168], '#f2f6e4', 2.6); K.L([x, 136, x + 28, 136], '#f2f6e4', 2.6); }
    K.at(240, 84, () => { K.R(-48, -11, 96, 23, '#c8324a'); K.T('ДЕНЬ ЗАКРЫТЫХ', 0, -4.5, 9.4, '#fff8e0'); K.T('ДВЕРЕЙ', 0, 6, 9.4, '#fff8e0'); }, 1, -.015);
    for (const x of [96, 166, 290, 360]) { K.R(x, 72, 24, 138, '#eef6e2'); K.sh([x + 16, 72, x + 24, 72, x + 24, 210, x + 16, 210], 'rgba(30,110,120,.35)'); for (let i = 1; i < 4; i++) K.L([x + i * 6, 82, x + i * 6, 200], '#b4d8c4', 1); K.R(x - 5, 64, 34, 9, '#fbfdf0'); K.R(x - 5, 201, 34, 10, '#fbfdf0'); }
    K.R(X - 10, 44, W + 20, 20, '#eef6e2'); K.sh([X - 10, 60, X + W + 10, 60, X + W + 10, 64, X - 10, 64], 'rgba(30,110,120,.4)'); K.T('УНИВЕРСИТЕТ', 240, 54, 13, '#2a6a68', { f: 'russo' });
    K.P([X - 18, 44, 240, 4, X + W + 18, 44], '#f6faea'); K.P([X + 18, 40, 240, 12, X + W - 18, 40], '#7cc4b0'); K.E(240, 30, 9, 9, '#f0c050'); K.P([232, 31, 240, 25, 248, 31, 240, 35], '#2a6a68');
    for (let i = 0; i < 3; i++) K.R(X - 16 + i * 8, 218 - i * 5, W + 32 - i * 16, 9, ['#cfe6d2', '#def0de', '#eef8ea'][i]);
    K.wrap(480, () => { K.B([-60, 230, -56, 176, -34, 160, -8, 168, 18, 158, 44, 172, 56, 196, 62, 230], '#3f9e74'); K.sh([-46, 180, -30, 168, -8, 174, -34, 184], 'rgba(220,255,160,.5)'); });
  }, { wrap: 1, light: .26, lift: .2 });
  add('ch2.mid.porch', 480, 78, K => K.at(0, -6, () => {
    K.R(20, 58, 96, 28, '#2f8a62'); for (let i = 0; i < 9; i++) K.E(25 + i * 11, 58, 7, 5, ['#3f9e6a', '#4fb074'][i % 2], K.ink ? undefined : 0); K.R(24, 62, 88, 20, '#379664', 0);
    // памятник вышел
    K.R(158, 40, 50, 46, '#e6eedc'); K.sh([194, 40, 208, 40, 208, 86, 194, 86], 'rgba(30,100,110,.3)'); K.R(152, 34, 62, 8, '#f6faea'); K.R(150, 78, 66, 8, '#f6faea'); plaque(K, 163, 47, 40, 24, '', 5); K.T('СТУДЕНТУ', 183, 54.5, 6.6, '#3a2a18'); K.T('(вышел)', 183, 64, 6.6, '#3a2a18'); K.E(172, 33, 6, 1.8, '#a8c0b0'); K.E(192, 33, 6, 1.8, '#a8c0b0');
    // скамья с забытым зонтом, фонарь
    for (const x of [262, 318]) K.R(x, 60, 5, 26, '#1f4a50'); K.R(254, 56, 78, 6, '#d88a4a', undefined, 2); K.R(254, 38, 78, 5, '#d88a4a', undefined, 2); K.R(254, 46, 78, 5, '#d88a4a', undefined, 2); K.L([284, 55, 312, 30], '#d83a44', 5); K.Q(312, 30, 318, 24, 320, 31, '#3a2a28', 2);
    K.R(372, 34, 4, 52, '#1f4a50'); K.R(367, 78, 14, 8, '#1f4a50'); K.gl(374, 31, 24, '#fff2a0', .7); K.E(374, 31, 8, 8, '#fff6c0');
    K.R(414, 62, 56, 24, '#2f8a62'); for (let i = 0; i < 5; i++) K.E(420 + i * 11, 61, 7, 5, ['#3f9e6a', '#4fb074'][i % 2], K.ink ? undefined : 0);
  }), { wrap: 1, light: .1, lift: .15 });

  // --- 2.2, 2.4 Коридор ---
  add('ch2.wall.hall', 480, 226, K => {
    K.G(0, 0, 480, 226, ['#7cc8b0', '#a8e0c4', '#c8f0d0']); beam(K, 96, 50, 58, 90, 110); beam(K, 336, 50, 58, 90, 110);
    K.R(-2, 150, 484, 64, '#2f7a78'); for (let x = 0; x < 480; x += 40) { K.R(x + 5, 158, 30, 46, '#3a8c86'); K.sh([x + 5, 158, x + 35, 158, x + 32, 161, x + 8, 161], 'rgba(10,40,60,.4)'); } K.R(-2, 146, 484, 6, '#e6f2de'); K.R(-2, 210, 484, 18, '#1f5a5e'); K.L([0, 214, 480, 214], '#4fa49c', 1);
    K.R(-2, -2, 484, 14, '#f2f8e6'); K.L([0, 8, 480, 8], '#8cc4b0', 1); K.sh([0, 12, 480, 12, 480, 22, 0, 22], 'rgba(20,90,90,.25)');
    archWin(K, 96, 34, 58, 106); archWin(K, 336, 34, 58, 106); for (const x of [58, 172, 298, 412]) pilaster(K, x, 18, 12, 212);
    // двери: 213 и 213 с половиной
    for (const [x, s] of [[206, '213'], [442, '213½']]) K.wrap(480, () => { K.R(x - 5, 76, 60, 138, '#e6f2de'); K.R(x, 82, 50, 132, '#a8683c'); K.sh([x + 40, 82, x + 50, 82, x + 50, 214, x + 40, 214], 'rgba(70,20,40,.25)'); K.R(x + 7, 90, 36, 44, '#c07e48'); K.R(x + 7, 142, 36, 62, '#c07e48'); plaque(K, x + 11, 98, 28, 12, s, 8); K.E(x + 45, 150, 2.4, 2.4, '#f0c050'); });
    K.at(240, 40, () => { K.R(-34, -15, 68, 30, '#fffbe6'); K.R(-34, -15, 68, 3, '#c8324a', 0); K.T('НЕ БЕГАТЬ', 0, -4, 9, '#c8324a'); K.T('даже если пора', 0, 7, 7, '#2a5a60'); });
    K.at(24, 88, () => { K.R(-22, -26, 44, 52, '#d8a840'); K.R(-19, -23, 38, 46, '#fffbe6'); K.T('ЗАЧЁТ', 0, -15, 8, '#2a5a60'); K.T('вчера', 0, -5, 7, '#7a8a80'); K.L([-10, -5, 10, -5], '#c8324a', 1.6); K.T('сегодня', 0, 5, 7, '#c8324a'); K.T('сейчас!', 0, 15, 7.5, '#c8324a'); }, 1, -.02);
  }, { wrap: 1, light: .3, lift: .3 });
  add('ch2.mid.hall', 480, 88, K => {
    // автомат: кофе как явление
    K.R(18, 0, 52, 88, '#c8324a', undefined, 3); K.sh([58, 2, 70, 2, 70, 88, 58, 88], 'rgba(60,0,60,.3)'); K.R(23, 6, 34, 34, '#ffe9b0', undefined, 2); K.T('КОФЕ', 40, 13, 9, '#5a2a1a'); K.B([33, 33, 32, 21, 48, 21, 47, 33], '#fff'); K.Q(48, 23, 54, 26, 47, 30, '#fff', 2); K.R(23, 44, 34, 14, '#2a2a3a', undefined, 2); K.T('ИДЕЙ НЕТ', 40, 51.4, 6, '#7affc0'); K.R(26, 64, 28, 14, '#4a1a2a'); K.R(60, 46, 5, 9, '#ffd86a');
    // скамейка, рюкзак спит
    for (const x of [112, 186]) K.R(x, 64, 6, 24, '#1f4a50'); K.R(104, 58, 96, 7, '#d89a54', undefined, 2); K.R(104, 38, 96, 6, '#d89a54', undefined, 2); K.B([134, 58, 132, 36, 140, 26, 158, 26, 166, 36, 164, 58], '#4a5ac0'); K.R(138, 42, 22, 14, '#6a7ae0', undefined, 3); K.Q(142, 27, 149, 18, 156, 27, '#3a3a80', 2.4); K.L([141, 35, 146, 35], '#1a1a40', 1.4); K.L([152, 35, 157, 35], '#1a1a40', 1.4);
    // батарея
    for (let i = 0; i < 8; i++) K.R(240 + i * 9, 46, 8, 34, '#f0f6e8', undefined, 3); K.R(238, 50, 76, 3, '#c8dccc'); K.R(238, 72, 76, 3, '#c8dccc'); K.B([252, 46, 250, 40, 262, 36, 284, 38, 288, 46], '#e8a83c');
    // шкафчики
    for (let i = 0; i < 4; i++) { const x = 346 + i * 26; K.R(x, 4, 26, 84, ['#3a9a94', '#48aaa0'][i % 2]); K.R(x + 6, 12, 14, 2, '#1f5a5e', 0); K.R(x + 6, 17, 14, 2, '#1f5a5e', 0); K.R(x + 6, 22, 14, 2, '#1f5a5e', 0); K.R(x + 19, 44, 3, 9, '#e8f0d8'); K.T(String(i + 1), x + 13, 32, 8, '#f6ffe8'); } K.P([404, 88, 402, 58, 412, 60, 414, 88], '#c8324a'); // шарф прищемило
    K.R(454, 60, 20, 28, '#4a6a70'); K.R(451, 57, 26, 5, '#5f8288'); K.E(460, 55, 5, 4, '#fffbe6'); K.E(469, 54, 5, 4, '#fffbe6');
  }, { wrap: 1, light: .1, lift: .15 });

  // --- 2.4 Приёмная: тёплая, персиковая, здесь ждут ---
  add('ch2.wall.wait', 480, 226, K => {
    K.G(0, 0, 480, 226, ['#f0b088', '#f8cfa4', '#fce6c4']); beam(K, 216, 50, 58, 90, 110);
    K.R(-2, 150, 484, 64, '#a85a6a'); for (let x = 0; x < 480; x += 60) { K.R(x + 6, 158, 48, 46, '#bc6c78'); K.sh([x + 6, 158, x + 54, 158, x + 51, 161, x + 9, 161], 'rgba(70,10,50,.35)'); } K.R(-2, 146, 484, 6, '#fff0d8'); K.R(-2, 210, 484, 18, '#6a3450');
    K.R(-2, -2, 484, 14, '#fff4e0'); K.sh([0, 12, 480, 12, 480, 22, 0, 22], 'rgba(140,50,60,.22)'); archWin(K, 216, 34, 58, 106); for (const x of [178, 300, 460]) pilaster(K, x, 18, 12, 212);
    // часы без спешки и доска объявлений
    K.R(66, 28, 60, 60, '#6a3450', undefined, 30); K.E(96, 58, 25, 25, '#fffbe6'); for (let i = 0; i < 12; i++) K.E(96 + Math.sin(i * .5236) * 20, 58 - Math.cos(i * .5236) * 20, 1.4, 1.4, '#6a3450', 0); K.L([96, 58, 96, 42], '#3a2438', 2.6); K.L([96, 58, 84, 64], '#3a2438', 2.6); K.T('СКОРО', 96, 72, 7, '#c8324a');
    K.R(334, 40, 100, 64, '#a8683c'); K.R(339, 45, 90, 54, '#e8c48a'); K.at(362, 68, () => { K.R(-17, -17, 34, 34, '#fffbe6'); K.T('Приём', 0, -8, 7.5, '#6a3450'); K.T('по одному', 0, 1, 6, '#6a3450'); K.T('глаголу', 0, 9, 6.6, '#c8324a'); }, 1, -.05); K.at(405, 72, () => { K.R(-17, -20, 34, 40, '#d8ecf4'); K.T('Вы здесь', 0, -8, 6.4, '#2a4a7a'); K.T('давно', 0, 4, 9, '#2a4a7a'); }, 1, .05);
  }, { wrap: 1, light: .34, lift: .35 });
  add('ch2.mid.wait', 480, 88, K => {
    // ряд стульев, фикус перерос очередь, автомат с номерками
    for (let i = 0; i < 4; i++) { const x = 26 + i * 36, c = ['#3f8ab0', '#4a9ac0'][i % 2]; K.R(x, 26, 30, 28, c, undefined, 5); K.R(x - 1, 56, 32, 7, c, undefined, 3); } K.R(20, 63, 150, 5, '#5a4a6a'); for (const x of [30, 156]) K.R(x, 66, 5, 22, '#5a4a6a');
    for (const [x, y, q] of [[214, 30, -.6], [232, 14, -.1], [250, 26, .5], [222, 46, -.9], [246, 44, .9], [234, 32, .1]]) K.E(x, y, 7, 15, K.ink ? '#5cb074' : ['#4fa06a', '#6ac07a'][x % 4 ? 1 : 0], undefined, q); K.L([233, 66, 233, 36], '#7a5034', 4); K.P([218, 62, 250, 62, 245, 88, 223, 88], '#d8704c'); K.R(215, 58, 38, 7, '#ec8c60');
    K.R(318, 14, 40, 74, '#6a3450', undefined, 4); K.R(323, 20, 30, 20, '#2a2a3a', undefined, 2); K.T('№ 4812', 338, 27, 7, '#ffd86a'); K.T('сейчас: 3', 338, 35, 5.4, '#7affc0'); K.R(326, 50, 24, 5, '#2a1828'); K.R(331, 52, 14, 14, '#fffbe6'); 
    K.R(392, 52, 64, 6, '#a8683c'); K.R(398, 58, 5, 30, '#7a4428'); K.R(446, 58, 5, 30, '#7a4428'); for (const [y, c] of [[46, '#2f6fd8'], [40, '#d83a44'], [34, '#f0b428']]) K.R(404 + y % 7, y, 34, 6, c); 
  }, { wrap: 1, light: .1, lift: .15 });
  // закрытое окошко вместо стены
  add('ch2.x.zhdem', 56, 92, K => { K.R(0, 0, 56, 92, '#8a4a60'); K.R(0, 0, 56, 9, '#fff0d8'); K.R(6, 15, 44, 34, '#5a2c44'); for (let y = 18; y < 48; y += 6) K.R(8, y, 40, 4, '#e8a878'); K.R(2, 52, 52, 6, '#fff0d8'); K.at(28, 73, () => { K.R(-22, -10, 44, 20, '#fffbe6', undefined, 3); K.T('ЖДЁМ', 0, .5, 12, '#c8324a', { f: 'russo' }); }, 1, -.04); }, { ax: 0, ay: 0 });

  // шкаф с трещиной: видно, что держится на честном слове и скотче
  add('ch2.x.shkaf', 52, 56, K => { K.R(0, 0, 52, 56, '#b97a48'); K.R(0, 0, 52, 7, '#fff0d8'); K.R(5, 12, 19, 38, '#cf9460'); K.R(28, 12, 19, 38, '#cf9460'); K.E(21, 31, 1.8, 1.8, '#6a3450'); K.E(31, 31, 1.8, 1.8, '#6a3450'); K.L([34, 0, 26, 14, 36, 24, 20, 36, 32, 46, 25, 56], '#3a1c28', 3.4); K.L([26, 14, 14, 20], '#3a1c28', 2.2); K.L([20, 36, 8, 32], '#3a1c28', 2.2); K.L([32, 46, 45, 50], '#3a1c28', 2.2); K.at(29, 25, () => { K.R(-12, -4, 24, 8, '#fff6c8'); }, 1, -.5); }, { ax: 0, ay: 0 });

  // --- 2.3 Библиотека: три шкафа по артиклям ---
  add('ch2.wall.lib', 480, 226, K => {
    K.G(0, 0, 480, 226, ['#2f7f78', '#5cb09a', '#8cd4b0']); K.R(-2, -2, 484, 12, '#e6f2de'); K.sh([0, 10, 480, 10, 480, 22, 0, 22], 'rgba(0,50,60,.35)');
    for (const x of [143, 303, 463]) K.wrap(480, () => beam(K, x - 14, 44, 32, 100, 70, .5)); for (const x of [131, 291, 451]) archWin(K, x, 32, 26, 128, '#e6f2de', '#3f8a80');
    [['DER', DER, ['#2f6fd8', '#4a8af0', '#1f4aa0', '#6aa8f4', '#e8e0c8', '#2a8a8a']], ['DIE', DIE, ['#d83a44', '#f0604e', '#a82440', '#f08a7a', '#e8e0c8', '#8a3a6a']], ['DAS', DAS, ['#f0b428', '#ffd05a', '#c88420', '#ffe49a', '#e8e0c8', '#a87a3a']]].forEach(([s, c, pal], i) => {
      const x = 6 + i * 160; K.R(x, 26, 112, 200, '#8a5230'); K.sh([x + 104, 26, x + 112, 26, x + 112, 226, x + 104, 226], 'rgba(60,10,40,.3)'); K.R(x - 4, 18, 120, 10, '#a8683c'); for (let j = 0; j < 5; j++) { const y = 46 + j * 35; K.R(x + 6, y, 98, 30, '#4a2a2c'); if (i === 1 && j === 2) { books(K, x + 6, y + 30, 36, 200, 26, pal); K.B([x + 48, y + 30, x + 47, y + 16, x + 54, y + 10, x + 74, y + 11, x + 90, y + 18, x + 92, y + 30], '#e8a850'); K.P([x + 50, y + 13, x + 52, y + 5, x + 57, y + 11], '#e8a850'); K.P([x + 58, y + 11, x + 63, y + 5, x + 65, y + 12], '#e8a850'); K.L([x + 52, y + 19, x + 56, y + 19], '#5a2a1a', 1); K.L([x + 60, y + 19, x + 64, y + 19], '#5a2a1a', 1); } else books(K, x + 6, y + 30, j % 2 ? 98 : 84, i * 100 + j * 23, 27, pal); }
      K.R(x + 32, 29, 48, 15, c, undefined, 3); K.T(s, x + 56, 37, 12, '#fff', { f: 'russo' });
    });
    K.R(-2, 220, 484, 8, '#5a3424');
  }, { wrap: 1, light: .34, lift: .4 });
  add('ch2.mid.lib', 480, 86, K => {
    const table = (x, w) => { K.R(x, 40, w, 6, '#b8743c'); K.sh([x, 40, x + w, 40, x + w, 42, x, 42], 'rgba(255,230,160,.5)'); K.R(x + 6, 46, w - 12, 8, '#8a5230'); K.R(x + 6, 46, 7, 42, '#7a4428'); K.R(x + w - 13, 46, 7, 42, '#7a4428'); };
    table(16, 130); lampG(K, 40, 18); lampG(K, 122, 18); K.B([62, 40, 63, 34, 78, 32, 82, 37, 86, 32, 101, 34, 102, 40], '#fffbe6'); K.L([82, 36, 82, 40], '#8a9a8a', 1); for (let i = 0; i < 2; i++) { K.L([67, 35.4 + i * 2, 77, 34.6 + i * 2], '#8a9a8a', .7); K.L([87, 34.6 + i * 2, 97, 35.4 + i * 2], '#8a9a8a', .7); }
    // глобус
    K.L([196, 68, 196, 84], '#8a5230', 3.4); K.E(196, 85, 16, 3, '#8a5230'); K.E(196, 48, 21, 21, '#3a8ad0'); K.B([182, 42, 186, 34, 196, 32, 198, 40, 192, 48, 186, 50], '#6ac07a'); K.B([200, 52, 206, 44, 213, 48, 210, 58, 203, 62], '#6ac07a'); K.sh([204, 30, 217, 44, 214, 60, 200, 68, 209, 54, 210, 42], 'rgba(20,20,90,.3)'); K.Q(178, 32, 164, 54, 184, 70, '#e0b040', 2.6);
    // стопки: «прочитать» и «вернуть в 2009»
    [['#2f6fd8', 44], ['#d83a44', 40], ['#f0b428', 46], ['#2f9a7a', 38], ['#8a4a9a', 42], ['#e8e0c8', 36]].forEach(([c, w], i) => { K.R(246 + (i % 3) * 3, 76 - i * 10, w, 10, c); K.R(249 + (i % 3) * 3, 78 - i * 10, w - 3, 6, '#fff6dc', 0); K.R(246 + (i % 3) * 3, 76 - i * 10, 8, 10, c, 0); });
    table(326, 136); lampG(K, 350, 18); K.R(384, 14, 48, 26, '#fffbe6', undefined, 2); K.T('ТИШЕ.', 408, 22, 9, '#c8324a'); K.T('Книги спят', 408, 32, 7, '#2a5a60'); K.R(442, 34, 14, 6, '#c8324a');
  }, { wrap: 1, light: .1, lift: .15 });

  // --- 2.5 Лестница: 224 в высоту, сходится сама с собой и по вертикали ---
  add('ch2.wall.stair', 480, 224, K => {
    K.G(0, 0, 480, 224, ['#94d8bc', '#b4e8cc', '#94d8bc']); K.sh([0, 0, 480, 0, 480, 4, 0, 4], 'rgba(255,255,255,.0)');
    const flight = (x0, y0, x1, y1) => { const n = 12, dx = (x1 - x0) / n, dy = (y1 - y0) / n, p = []; for (let i = 0; i < n; i++) p.push(x0 + dx * i, y0 + dy * (i + 1), x0 + dx * (i + 1), y0 + dy * (i + 1)); K.P([x0, y0, ...p, x1, y1 + 18, x0, y0 + 18], '#d4eed8'); K.sh([x0, y0 + 11, x1, y1 + 11, x1, y1 + 18, x0, y0 + 18], 'rgba(30,110,110,.32)'); for (let i = 0; i < n; i++) K.R(Math.min(x0 + dx * i, x0 + dx * (i + 1)), y0 + dy * (i + 1), Math.abs(dx), 3, '#c8506a', 0); for (let i = 0; i <= n; i += 1) K.L([x0 + dx * i, y0 + dy * i, x0 + dx * i, y0 + dy * i - 24], '#5fa898', 1); K.L([x0, y0 - 25, x1, y1 - 25], '#b8743c', 3); };
    K.R(168, 24, 146, 82, '#eef8ea'); K.R(172, 28, 138, 74, '#5a9a8c'); K.hole(174, 30, 134, 70); K.R(238, 28, 5, 74, '#eef8ea'); K.R(172, 62, 138, 4, '#eef8ea'); K.R(162, 104, 158, 6, '#eef8ea');
    flight(60, 206, 200, 122); flight(420, 206, 280, 122); K.R(196, 120, 88, 14, '#e4f6e4'); K.R(196, 120, 88, 3, '#c8506a', 0); K.sh([196, 130, 284, 130, 284, 134, 196, 134], 'rgba(30,110,110,.4)'); for (let x = 200; x < 284; x += 12) K.L([x, 120, x, 96], '#5fa898', 1); K.L([198, 95, 282, 95], '#b8743c', 3);
    K.wrap(480, () => { K.R(-60, 206, 120, 14, '#e4f6e4'); K.sh([-60, 216, 60, 216, 60, 220, -60, 220], 'rgba(30,110,110,.4)'); pilaster(K, -12, 24, 0, 206); });
    K.at(240, 172, () => { K.R(-44, -20, 88, 40, '#fffbe6'); K.T('Выше только', 0, -8, 9, '#2a5a60'); K.T('ПЕРЕСДАЧА', 0, 7, 11, '#c8324a'); }, 1, .015);
    for (const x of [100, 380]) { K.gl(x, 60, 40, '#fff6b0', .6); K.R(x - 1.5, 36, 3, 16, '#c89a3a'); K.E(x, 60, 9, 9, '#fffbd8'); }
  }, { wrap: 1, light: .4, lift: .78, ay: 0 });

  // --- 2.6 Большая аудитория ---
  add('ch2.wall.aud', 480, 226, K => {
    K.G(0, 0, 480, 226, ['#58b09c', '#88d0b4', '#b4e8c8']); beam(K, 18, 60, 54, 80, 130, .5); beam(K, 408, 60, 54, 80, -110, .5);
    K.R(-2, 134, 484, 80, '#2a6e6c'); for (let x = 0; x < 480; x += 48) { K.R(x + 5, 142, 38, 62, '#348280'); K.sh([x + 5, 142, x + 43, 142, x + 40, 145, x + 8, 145], 'rgba(0,30,50,.4)'); } K.R(-2, 130, 484, 6, '#e6f2de'); K.R(-2, 210, 484, 18, '#1c4e52');
    K.R(-2, -2, 484, 14, '#f2f8e6'); for (let x = 4; x < 480; x += 16) K.R(x, 7, 8, 5, '#a8d4c0'); K.sh([0, 12, 480, 12, 480, 24, 0, 24], 'rgba(0,60,70,.3)');
    archWin(K, 18, 32, 54, 88); archWin(K, 408, 32, 54, 88);
    // портреты: учёные смотрят всё строже
    const prof = (x, s, k, c, hair) => { K.R(x, 32, 44, 56, '#d8a840'); K.R(x + 4, 36, 36, 48, '#2a5a60'); K.clip(() => { K.B([x + 5, 86, x + 9, 71, x + 22, 66, x + 35, 71, x + 39, 86], c); K.P([x + 18, 68, x + 26, 68, x + 22, 76], '#fff'); hair(x); K.E(x + 22, 56, 9, 11, '#f4cfa8'); K.L([x + 14, 52 + k * .4, x + 20, 52 + k * 1.3], '#4a3a3a', 1.8); K.L([x + 30, 52 + k * .4, x + 24, 52 + k * 1.3], '#4a3a3a', 1.8); K.E(x + 18, 56, 1.2, 1.4, '#2a2a3a', 0); K.E(x + 26, 56, 1.2, 1.4, '#2a2a3a', 0); K.Q(x + 18, 62 + k * .3, x + 22, 63 - k * 1.2, x + 26, 62 + k * .3, '#8a3a3a', 1.2); }, x + 4, 36, 36, 48); plaque(K, x - 4, 93, 52, 13, s, 7.4); };
    prof(114, 'строгий', 1, '#6a3a5a', x => K.B([x + 9, 60, x + 8, 44, x + 22, 38, x + 36, 44, x + 35, 60], '#e8e8e0')); prof(218, 'строже', 2.2, '#3a4a8a', x => { K.E(x + 13, 57, 4, 5, '#c8743c'); K.E(x + 31, 57, 4, 5, '#c8743c'); K.B([x + 12, 68, x + 11, 58, x + 22, 64, x + 33, 58, x + 32, 68, x + 22, 78], '#c8743c'); });
    K.R(322, 32, 44, 56, '#d8a840'); K.R(326, 36, 36, 48, '#cfeef0'); K.sh([328, 82, 356, 38, 361, 38, 361, 44, 336, 82], 'rgba(255,255,255,.8)'); K.sh([341, 82, 361, 52, 361, 58, 346, 82], 'rgba(255,255,255,.7)'); K.L([330, 60, 342, 42], '#8ac0c8', 1); K.L([334, 64, 340, 55], '#8ac0c8', 1); plaque(K, 318, 93, 52, 13, 'зеркало', 7.4);
  }, { wrap: 1, light: .3, lift: .32 });
  add('ch2.mid.aud', 480, 60, K => {
    for (let i = 0; i < 3; i++) { const x = 8 + i * 160; K.R(x, 14, 144, 6, '#d08c4c'); K.sh([x, 14, x + 144, 14, x + 144, 16, x, 16], 'rgba(255,236,170,.6)'); K.R(x + 5, 20, 134, 40, '#a8683c'); for (let j = 0; j < 3; j++) K.R(x + 11 + j * 43, 26, 36, 28, '#b87644'); K.sh([x + 5, 20, x + 139, 20, x + 139, 24, x + 5, 24], 'rgba(60,10,40,.35)'); }
    K.T('тут был я', 40, 40, 6, '#5a2c1c', { rot: -.08 }); K.T('(спал)', 84, 41, 6, '#5a2c1c', { rot: .05 }); K.T('verstehe Bahnhof', 250, 40, 5, '#5a2c1c');
    K.R(30, 4, 26, 10, DER); K.R(33, 6, 24, 6, '#fff6dc', 0); K.B([110, 14, 109, 5, 119, 5, 118, 14], '#fff'); K.R(196, 8, 34, 6, '#fffbe6'); K.L([214, 6, 232, 12], '#e8a030', 2); K.E(272, 9, 5, 5, DIE); K.L([272, 4, 274, 1], '#3a6a3a', 1.2); K.R(346, 2, 22, 12, DAS); K.R(372, 6, 30, 8, DIE); K.B([430, 14, 428, 8, 438, 4, 448, 8, 446, 14], '#e6f2de');
  }, { wrap: 1, light: .1, lift: .15 });
  // доска: середина пустая, слова кладёт сцена. Мел ложится на неё сверху
  add('ch2.board', 260, 124, K => {
    K.R(0, 0, 260, 116, '#b8743c', '#3a1c14', 2); K.sh([2, 2, 258, 2, 255, 5, 5, 5], 'rgba(255,230,170,.6)'); K.R(8, 8, 244, 100, '#1f5a4c', '#0e2e2a'); if (!K.ink) { K.G(8.5, 8.5, 243, 99, ['#1c5a50', '#2a7260']); K.g.globalAlpha = .1; for (const [x, y, w] of [[60, 54, 80], [150, 72, 110], [190, 40, 60]]) K.E(x, y, w / 2, 9, '#f0fff0', 0, -.1); K.g.globalAlpha = 1; }
    K.T('Тема: «Желание»', 16, 18, 9, '#dcf4e0', { a: 'left' }); K.L([16, 24.5, 96, 24.5], '#dcf4e0', 1); K.at(228, 100, () => { const c = '#dcf4e0'; K.Q(-10, 4, -12, -8, -4, -8, c, 1.2); K.Q(-4, -8, 8, -10, 9, 4, c, 1.2); K.L([-10, -5, -10, -13, -6, -9], c, 1.2); K.L([-2, -9, 1, -13, 2, -7], c, 1.2); K.L([-7, -3, -6, -3], c, 1.2); K.L([-2, -3, -1, -3], c, 1.2); K.Q(9, 3, 18, 2, 15, -6, c, 1.2); });
    K.R(4, 113, 252, 7, '#d08c4c', '#3a1c14', 2); K.R(30, 110, 12, 4, '#fff', '#3a1c14'); K.R(48, 110, 8, 4, '#f0b428', '#3a1c14'); K.R(196, 107, 26, 7, '#8a5230', '#3a1c14');
  }, { hatch: 1.2, lift: .18 });
  const chalk = (id, w, s) => add(id, w, 44, K => { K.T(s, w / 2, 24, 40, '#f4fff0', { f: 'russo' }); if (!K.ink) { K.g.save(); K.g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < w * 2.4; i++) { K.g.globalAlpha = .35 + rnd(i) * .5; K.g.fillRect(rnd(i + 3) * w, rnd(i + 900) * 44, 1 + rnd(i + 5) * 2.4, .6); } K.g.restore(); } }, { wet: 0 });
  chalk('ch2.word.ne', 58, 'НЕ'); chalk('ch2.word.zachet', 134, 'ЗАЧЁТ');

  // --- Полы, полки, стены ---
  add('ch2.pave', 240, 46, K => { K.G(0, 0, 240, 46, ['#7ab8a8', '#3f7a80']); for (const [y, h, o] of [[9, 12, 0], [21, 12, 24], [33, 14, 8]]) for (let i = 0; i < 5; i++) K.wrap(240, () => K.R(i * 48 + o, y, 48, h, ['#6cae9f', '#5c9c94', '#78bcaa', '#528e8c'][(i * 3 + o) % 4])); K.R(-2, -2, 244, 11, '#f0f6dc'); K.L([0, 9, 240, 9], INKY, 1.6); for (let i = 0; i < 6; i++) K.L([20 + i * 40, 0, 18 + i * 40, 8], '#b4ccb4', 1); }, { wrap: 1, hatch: .9 });
  add('ch2.floor', 240, 46, K => { for (const [y, h] of [[8, 9], [17, 12], [29, 18]]) for (let i = 0; i < 6; i++) K.R(i * 40, y, 40, h, (i + (y > 16) + (y > 28)) % 2 ? '#2a6e70' : '#8accb4'); K.sh([0, 8, 240, 8, 240, 46, 0, 46], 'rgba(10,50,80,.16)'); K.R(-2, -2, 244, 10, '#f2faea'); K.L([0, 8, 240, 8], INKY, 1.6); }, { wrap: 1, hatch: .8 });
  add('ch2.parquet', 120, 46, K => { K.R(-2, -2, 244, 50, '#8a5230', 0); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const x = i * 20, y = 8 + j * 19, a = (i + j) % 2; K.P(a ? [x, y, x + 20, y + 9, x + 20, y + 19, x, y + 10] : [x, y + 9, x + 20, y, x + 20, y + 10, x, y + 19], ['#a8683c', '#94582f', '#b87644', '#865028'][(i * 5 + j * 3) % 4]); } K.R(-2, -2, 244, 10, '#f0c880'); K.L([0, 8, 240, 8], '#3a1c14', 1.6); }, { wrap: 1, hatch: .8 });
  const plank = (id, h, hi, c, d, ln) => { add(id, 120, h, K => { K.R(-3, .5, 126, h - 1, c); K.G(0, 1, 120, h * .34, [hi, hi]); K.G(0, h * .72, 120, h * .24, [d, d]); K.L([0, h * .38, 120, h * .38], d, .8); for (let i = 0; i < 4; i++) K.R(i * 30 + 12, h * .5, 6, 1.6, hi, 0); K.L([0, .8, 120, .8], ln, 1.2); K.L([0, h - .8, 120, h - .8], ln, 1.6); }, { wrap: 1, hatch: .7 });
    for (const [e, f] of [['.l', 1], ['.r', -1]]) add(id + e, 6, h, K => K.at(f > 0 ? 0 : 6, 0, () => { K.R(.6, .6, 9, h - 1.2, c, ln, 2); K.R(2, 1.6, 5, h * .28, hi, 0); }, 1, 0, f), { ax: f > 0 ? 0 : 6, ay: 0 }); };
  plank('ch2.shelf', 14, '#f0c070', '#a8602f', '#6a3420', '#2c140e'); plank('ch2.stone', 14, '#ffffff', '#d4ead8', '#7ab4a8', INKY);
  add('ch2.block', 60, 160, K => { K.G(0, 0, 60, 160, ['#d4ead8', '#9ccab8']); for (let j = 0; j < 10; j++) for (let i = 0; i < 2; i++) K.wrap(60, () => K.R(i * 60 + (j % 2) * 30, 10 + j * 19, 60, 19, ['#d8eedc', '#c4e2ce', '#cce8d4'][(i + j) % 3])); K.R(-2, -2, 64, 12, '#ffffff'); K.L([0, 10, 60, 10], INKY, 1.6); K.L([0, .6, 60, .6], INKY, 1.4); }, { wrap: 1, hatch: .7, ay: 0 });

  // --- Дверь и вещи ---
  add('ch2.exit', 66, 104, K => { K.D(arch(1, 1, 64, 103), '#f2f8e6', INKY); K.D(arch(8, 9, 50, 95), '#ffe9a0', INKY); if (!K.ink) { K.g.save(); K.g.clip(new Path2D(arch(9, 10, 48, 94))); K.G(8, 9, 50, 95, ['#fff8c8', '#ffe28a', '#8ae0b8']); K.gl(33, 70, 50, '#fffce0', .8); K.g.restore(); } K.P([8, 104, 8, 34, 14, 20, 24, 26, 24, 104], '#2a7a78', INKY); K.R(11, 40, 10, 24, '#48a49c'); K.R(11, 70, 10, 26, '#48a49c'); K.E(21, 67, 1.8, 2, '#f0c050'); });
  const tag = (id, s, c, d, icon) => add(id, 54, 60, K => { K.R(25, 24, 4, 36, '#8a5230', '#2c140e'); K.R(2, 2, 50, 26, c, '#1c1c30', 5); K.sh([5, 4, 49, 4, 47, 7, 7, 7], 'rgba(255,255,255,.5)'); K.sh([4, 23, 50, 23, 49, 27, 5, 27], d); K.T(s, 33, 15.5, 14, '#fff', { f: 'russo' }); icon(K); });
  tag('ch2.tag.der', 'der', DER, '#1f4aa0', K => K.D('M11 8C13 12 16 15 16 18A5 5 0 0 1 6 18C6 15 9 12 11 8Z', '#fff', '#1c1c30')); tag('ch2.tag.die', 'die', DIE, '#a02038', K => K.P([5, 17, 11, 8, 17, 17, 13.5, 17, 13.5, 23, 8.5, 23, 8.5, 17], '#fff', '#1c1c30')); tag('ch2.tag.das', 'das', DAS, '#c07a18', K => { for (let i = 0; i < 8; i++) K.L([11 + Math.cos(i * .785) * 5.4, 15.5 + Math.sin(i * .785) * 5.4, 11 + Math.cos(i * .785) * 8, 15.5 + Math.sin(i * .785) * 8], '#fff', 1.8); K.E(11, 15.5, 3.8, 3.8, '#fff', '#1c1c30'); });
  add('ch2.pointer', 78, 96, K => { K.R(36, 4, 6, 92, '#8a5230', '#2c140e'); const a = (y, s, r, c) => { K.P(r ? [10, y, 64, y, 74, y + 9, 64, y + 18, 10, y + 18] : [68, y, 14, y, 4, y + 9, 14, y + 18, 68, y + 18], c, '#2c140e'); K.T(s, 39, y + 9.5, 9, '#fff'); }; a(8, 'Деканат', 1, '#2a7a78'); a(30, 'Пересдача', 0, '#c8324a'); a(52, 'Каникулы', 1, '#8a9a90'); K.L([14, 61, 62, 61], '#fff', 1.4); });
  add('ch2.pen', 132, 24, K => { K.P([0, 12, 18, 6, 18, 18], '#e8c060', '#3a0c18'); K.P([0, 12, 6, 10, 6, 14], '#c8142c', '#3a0c18'); K.R(18, 3, 88, 18, '#e02a40', '#3a0c18', 3); K.sh([20, 5, 104, 5, 104, 9, 20, 9], 'rgba(255,210,200,.7)'); K.sh([20, 16, 104, 16, 104, 20, 20, 20], 'rgba(100,0,40,.45)'); K.R(22, 3, 5, 18, '#ffd86a', '#3a0c18'); K.R(104, 1, 24, 22, '#a8142c', '#3a0c18', 4); K.R(84, -1, 40, 4.4, '#ffd86a', '#3a0c18', 2); K.T('ИСПРАВИТЬ', 62, 12.8, 9, '#fff'); }, { ax: 0, ay: 12 });
  add('ch2.tea', 52, 92, K => { K.R(1, 1, 50, 90, '#2a7a78', INKY, 4); K.sh([40, 3, 49, 3, 49, 90, 40, 90], 'rgba(0,30,60,.35)'); K.R(6, 7, 32, 36, '#ffe9b0', INKY, 2); K.T('ЧАЙ', 22, 15, 10, '#5a2a1a'); K.T('zum Tee', 22, 26, 7, '#c8324a'); K.B([16, 40, 15, 32, 29, 32, 28, 40], '#fff'); K.R(6, 48, 32, 14, '#1a2a30', INKY); K.T('НЕТ СДАЧИ', 22, 55, 5, '#8affc8'); K.R(10, 68, 24, 14, '#123a40', INKY); K.R(42, 50, 4, 9, '#ffd86a', INKY); });
  add('ch2.globe', 46, 62, K => { K.R(20, 44, 6, 12, '#8a5230', '#2c140e'); K.P([8, 61, 12, 55, 34, 55, 38, 61], '#8a5230', '#2c140e'); K.E(23, 25, 19, 19, '#3a8ad0', '#14284a'); K.B([9, 19, 13, 11, 23, 9, 26, 17, 19, 25, 12, 27], '#6ac07a'); K.B([26, 30, 32, 21, 39, 25, 36, 35, 29, 39], '#6ac07a'); K.R(16, 20, 26, 9, '#fffbe6', '#14284a'); K.T('Я ЗДЕСЬ', 29, 24.8, 5.4, '#c8324a'); K.Q(8, 9, -4, 30, 13, 44, '#e0b040', 2.4); });
  add('ch2.ladder', 34, 130, K => { for (let y = 12; y < 124; y += 16) K.R(5, y, 24, 4, '#c88848', '#2c140e'); K.R(1, 0, 5, 130, '#a8602f', '#2c140e'); K.R(28, 0, 5, 130, '#a8602f', '#2c140e'); });
  add('ch2.lectern', 56, 72, K => { K.P([10, 22, 46, 22, 42, 72, 14, 72], '#a8602f', '#2c140e'); K.sh([34, 22, 46, 22, 42, 72, 33, 72], 'rgba(60,0,40,.3)'); K.P([2, 14, 50, 8, 54, 20, 6, 24], '#d08c4c', '#2c140e'); K.P([14, 11, 40, 7.6, 43, 15, 17, 18], '#fffbe6', '#2c140e'); K.E(28, 44, 9, 9, '#f0c050', '#2c140e'); K.T('Ä', 28, 45, 11, '#2a5a60'); K.L([48, 9, 52, -2], '#3a3a48', 1.6); K.E(52, 2, 3, 3, '#3a3a48'); });
  add('ch2.stack', 58, 62, K => { [['Словарь А–Б', DER, 54], ['Том 2 из 9', DIE, 48], ['Исключения', '#2f9a7a', 56], ['Ещё исключения', DAS, 56], ['Кроме того', '#8a4a9a', 50]].forEach(([s, c, w], i) => { const x = 1 + (i % 2) * 2 + (56 - w) / 2, y = 49 - i * 12; K.R(x, y, w, 12, c, '#1c1c30', 2); K.T(s, x + w / 2, y + 6.4, i === 3 ? 5.6 : 6.4, '#fff'); }); });
  add('ch2.crib', 46, 60, K => { K.at(23, 30, () => { K.R(-20, -27, 40, 54, '#fffbe6', INKY); K.T('ШПАРГАЛКА', 0, -20, 5.8, '#c8324a'); ['отпр.', 'приб.', 'ст.', '2 мин.'].forEach((s, i) => { K.T(s, -16, -9 + i * 10, 7.4, '#2a5a60', { a: 'left' }); K.L([7, -8 + i * 10, 16, -8 + i * 10], '#8aa8a0', 1.2); }); }, 1, .05); });
  add('ch2.bin', 30, 40, K => { for (const [x, y, r] of [[9, 9, 6], [20, 8, 7], [15, 5, 5]]) K.B([x - r, y, x - r * .4, y - r, x + r * .7, y - r * .7, x + r, y + r * .3, x, y + r], '#fffbe6', INKY); K.P([3, 12, 27, 12, 24, 39, 6, 39], '#4a8a94', INKY); K.R(1, 10, 28, 5, '#6aaab0', INKY, 2); K.T('идеи', 15, 27, 7.5, '#fff'); });
  add('ch2.gong', 40, 36, K => { K.R(16, 0, 8, 10, '#8a5230', '#2c140e'); K.D('M4 28C4 10 12 6 20 6S36 10 36 28Z', '#f0c050', '#4a2a10'); K.sh([24, 8, 32, 12, 35, 27, 26, 27], 'rgba(140,50,10,.35)'); K.R(1, 26, 38, 5, '#d89a30', '#4a2a10', 2); K.E(20, 33, 3.4, 3, '#4a2a10'); }, { ay: 0 });
})();
