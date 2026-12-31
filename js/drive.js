// УАЗ и белый лист (глава 4). Машина едет сама, мазок рисует дорогу впереди: синий река, красный горб, жёлтый сухо и мостик.
//   Drive.start(s, { road, speed, slots: { 3: 'puddle' | { kind, line, key } }, base(x), water, blank, mixes, layers(g, d, ink, cx, cy), … }) → d (он же s.car). Звать из build.
//   Страница берёт готовые крючки: { ...Drive.hooks }. Своё — в d.step(d, s), d.live(g, d), d.after(g, d), d.behind(g, d, ink, cx, cy), d.onPaint(q, цвет, смесь, d).
//   d.gate(x, ok) — остановиться перед x, пока не ok(); d.at(x, f) — событие по дороге; d.say(кто, строка); d.paint(i, цвет) — покрасить отрезок i.
// Дорога — отрезки по 192. Отрезок: { i, x, kind, color, mix, k, t, done, solid }. kind — препятствие: puddle, pit, deep или живой попутчик из ACT.
// Два разных мазка в один отрезок при d.mixes дают смесь: зелёный мост, оранжевый взлёт, фиолетовая волна.
const Drive = (() => {
  const SW = 192, REAR = -36.5, FRONT = 46, G = .15, TAU = Math.PI * 2, COL = ['blue', 'red', 'yellow'], HEX = { blue: '#5eb2f4', red: '#f2504a', yellow: '#ffcf4a', green: '#6cc24a', orange: '#f0882c', violet: '#9a6ae0' };
  const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, ez = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const bump = (x, a, b) => x <= a || x >= b ? 0 : (1 - Math.cos((x - a) / (b - a) * TAU)) / 2, flat = (x, a, b, q) => ez(Math.min((x - a) / q, (b - x) / q)), back = k => k >= 1 ? 1 : 1 - Math.pow(1 - k, 3) * Math.cos(k * 9);
  const canv = (w, h, f) => { const k = Sketch.mk(w * 2, h * 2), g = k.getContext('2d'); g.scale(2, 2); g.lineCap = g.lineJoin = 'round'; f(g); return k; };

  // ---------- Картинки: кузов, колесо и головы отдельно, чтобы всё жило на рессорах ----------
  const WH = [[79, 140], [244, 140]], WIN = { n: [92, 27, 139, 65], a: [151, 27, 190, 65] }; // точки листа uaz
  const piece = (t, x, y) => ({ w: t.width / 2, h: t.height / 2, ax: x / 2, ay: y / 2, col: t, ink: [] });
  const isWin = (r, g, b) => Math.abs(r - 118) + Math.abs(g - 136) + Math.abs(b - 176) < 14 || Math.abs(r - 150) + Math.abs(g - 170) + Math.abs(b - 206) < 14;
  const pix = () => { const a = Art.get('uaz.crew0'), k = Sketch.mk(a.col.width, a.col.height), g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(a.col, 0, 0); return [k, g, a]; };
  const inWin = (x, y, w) => w === WIN.n ? y > 28 && y < 63 && x < 138 && x > 104 - (y - 28) * .28 : y > 28 && y < 63 && x > 151 && x < 180;
  Art.add('ch4.car.body', () => {
    const [k, g, a] = pix(), W = k.width, H = k.height, im = g.getImageData(0, 0, W, H), d = im.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; for (const [cx, cy] of WH) if (Math.hypot(x - cx, y - cy) < 37) { if (y < 134 && d[i + 3]) { d[i] = 14; d[i + 1] = 10; d[i + 2] = 16; } else if (y >= 134) d[i + 3] = 0; } }
    for (const w of [WIN.n, WIN.a]) for (let y = w[1]; y < w[3]; y++) for (let x = w[0]; x < w[2]; x++) { const i = (y * W + x) * 4; if (inWin(x, y, w)) { const s = ((x + y) >> 1) % 22 < 5; d[i] = s ? 150 : 118; d[i + 1] = s ? 170 : 136; d[i + 2] = s ? 206 : 176; } }
    g.putImageData(im, 0, 0); return piece(k, a.ax * 2, a.ay * 2);
  });
  for (const who of ['n', 'a']) Art.add('ch4.car.' + who, () => { // голова из окна; снизу продлена, чтобы подпрыгивать без шеи-обрубка
    const w = WIN[who], [k, g] = pix(), t = Sketch.mk(w[2] - w[0], w[3] - w[1] + 14), q = t.getContext('2d'), im = g.getImageData(w[0], w[1], w[2] - w[0], w[3] - w[1]), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const x = i / 4 % im.width + w[0], y = Math.floor(i / 4 / im.width) + w[1]; if (!inWin(x, y, w) || isWin(d[i], d[i + 1], d[i + 2])) d[i + 3] = 0; }
    q.putImageData(im, 0, 0); q.imageSmoothingEnabled = false; q.drawImage(t, 0, 33, t.width, 1, 0, 34, t.width, 18); return piece(t, 0, 0);
  });
  Art.add('ch4.car.wheel', () => { const [k] = pix(), t = Sketch.mk(74, 74), g = t.getContext('2d'); g.beginPath(); g.arc(37, 37, 36, 0, 7); g.clip(); g.drawImage(k, 37 - WH[1][0], 37 - WH[1][1]); return piece(t, 37, 37); });
  // Смеси: ложатся поверх прежнего отрезка
  const road = (id, up, f, top) => Art.add(id, () => ({ ...Sketch.art(canv(SW, up + 48, g => { g.translate(0, up); f(g); }), { px: 2, ax: 0, ay: up, hatch: .7, light: .06 }), top }));
  const arch = x => -50 * Math.pow(Math.max(0, Math.sin(clamp(x / SW, 0, 1) * Math.PI)), 1.15);
  road('ch4.x.green', 78, g => {
    const line = (w, c, d) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let x = -2; x <= SW + 2; x += 4) g.lineTo(x, arch(x) + d); g.stroke(); };
    for (const [x, l] of [[40, 34], [96, 50], [152, 34]]) { g.strokeStyle = '#2f6a34'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, arch(x) + 6); g.quadraticCurveTo(x + 10, arch(x) + l * .6, x - 4, 14); g.stroke(); g.strokeStyle = '#6cb848'; g.lineWidth = 4; g.stroke(); }
    line(15, '#2c5a30', 7.5); line(11, '#4f9a3c', 7); line(5, '#9cdc5c', 4); line(1.6, '#e4ffa8', 1);
    const leaf = (x, y, a, s, c, h) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.fillStyle = '#2c5a30'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(8, -13, 24, -11, 31, 0); g.bezierCurveTo(23, 9, 8, 9, 0, 0); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(2, 0); g.bezierCurveTo(9, -10, 22, -9, 28, 0); g.bezierCurveTo(21, 6, 9, 6, 2, 0); g.fill(); g.strokeStyle = h; g.lineWidth = 1.4; g.beginPath(); g.moveTo(4, 0); g.lineTo(24, 0); g.stroke(); g.restore(); };
    for (let i = 0; i < 9; i++) { const x = 14 + i * 20; leaf(x, arch(x) + 10, i % 2 ? .75 : 2.3, .62 + hash(i) * .24, i % 3 ? '#6cc24a' : '#a4d84c', '#d8f890'); }
    for (const [x, c] of [[30, '#ff8ab0'], [70, '#ffd84a'], [122, '#ff8ab0'], [164, '#fff0f4']]) { const y = arch(x) + 13; for (let i = 0; i < 5; i++) { g.fillStyle = c; g.beginPath(); g.arc(x + Math.cos(i * 1.257) * 4.4, y + Math.sin(i * 1.257) * 4.4, 3.4, 0, 7); g.fill(); } g.fillStyle = '#a85a28'; g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); }
  }, arch);
  const pad = x => -16 * flat(x, 20, 172, 22);
  road('ch4.x.orange', 30, g => {
    const P = (c, ...a) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); g.closePath(); g.fill(); };
    for (const x of [48, 96, 144]) { P('#5a3a4a', x - 9, 3, x + 9, 3, x + 13, 16, x - 13, 16); P('#a89ab4', x - 7, 4, x - 1, 4, x - 3, 15, x - 11, 15); P('#ffd84a', x - 9, 16, x + 9, 16, x + 4, 26, x, 40, x - 4, 26); P('#ff7a3c', x - 6, 16, x + 6, 16, x, 30); }
    P('#7a3224', 18, 4, 42, -17, 150, -17, 174, 4); P('#ffb040', 21, 2, 43, -16, 149, -16, 171, 2); P('#ffe08c', 42, -16, 150, -16, 153, -12.5, 39, -12.5); for (let i = 0; i < 6; i++) P('#e8583c', 46 + i * 18, -10, 54 + i * 18, -10, 47 + i * 18, 1, 39 + i * 18, 1);
  }, pad);
  road('ch4.x.violet', 16, g => {
    const p = new Path2D(); p.moveTo(24, 2); p.quadraticCurveTo(34, 40, 60, 50); p.lineTo(134, 50); p.quadraticCurveTo(160, 38, 170, 2); for (let x = 170; x >= 24; x -= 6) p.lineTo(x, 3 + Math.sin(x / 9) * 2); g.clip(p); const q = g.createLinearGradient(0, 0, 0, 48); q.addColorStop(0, '#c89cff'); q.addColorStop(.5, '#8a5cd8'); q.addColorStop(1, '#4c2f94'); g.fillStyle = q; g.fillRect(0, -6, SW, 60);
    for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const x = 10 + i * 34 + r % 2 * 17, y = 7 + r * 9; g.strokeStyle = ['#fff', '#ecd8ff', '#c8a4f8', '#a880e8', '#9068d4'][r]; g.lineWidth = 2.4 - r * .3; g.beginPath(); g.arc(x, y, 6, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
  }, x => 12 * flat(x, 26, 166, 26));

  const toot = (kind = 'car') => Sound.sfx.horn(kind);

  // ---------- Мотор: обороты держит тик, на выходе со страницы глушит; пауза (уйти в меню можно только из неё) глушит из over ----------
  let eng = 0; const rev = v => { v = v ? Math.round(v * 25) / 25 : 0; if (v !== eng) { eng = v; Sound.sfx.engine(v || false); } };

  // ---------- Попутчики на дороге: картинка, рост, слова ----------
  const ACT = {
    moose: { art: 'ch4.moose', line: ['Я на главной!', 'Я и тут на главной!', 'Проезжайте! …Передумал'], w: 50, dip: 44, up: 112 }, elka: { art: 'ch4.spruce', s: .62, line: ['Не тряси! Я до Нового года!', 'Иголки сосчитаны! Верните две!', 'Гирлянду привезли?', 'Опять трясёт! Я дерево, не погремушка!'], w: 26, dip: 22, up: 100 }, mosquito: { art: 'ch4.mosquito', s: 1.5, air: 52, line: ['Я только попробовать!', 'Я за добавкой!', 'Мне завернуть с собой!'], w: 24, dip: 0, up: 82 },
    stump: { art: 'ch4.stump', line: ['Я тут стоял!'], w: 26, dip: 12, up: 48 }, fog: { art: 'ch4.fog', s: 1.2, line: ['Я ничего не видел! И вы не увидите!'], w: 0, dip: 0, veil: 1, up: 70 }, log: { art: 'ch4.log', s: 1.2, w: 40, dip: 6, up: 24 }, snag: { art: 'ch4.snag', w: 30, dip: 14, up: 84 }, stones: { art: 'ch4.stones', s: 1.4, w: 34, dip: 6, up: 30 },
  };

  // Каждая встреча с попутчиком того же вида берёт следующую реплику; счёт идёт всю главу, после последней он молчит
  const ROAD_SAY = { puddle: ['Заходите, тут неглубоко!', 'Вода тёплая! Наверное!', 'Глубину не спрашивайте!', 'Дна не видели? Я тоже!'], pit: ['Сюрприз!', 'Меня нет на карте!', 'Вчера тут было ровно!', 'Проезжайте! Лучше сверху!'] }; let met = {}, pushes = 0;

  function start(s, o = {}) {
    if (s.id === '4.1') { met = {}; pushes = 0; }
    const n = Math.ceil(s.w / SW) + 2, d = s.car = { s, SW, road: 354, speed: 2.3, mixes: false, blank: false, base: null, trail: true, ...o, x: (s.def.start || [110])[0], y: 0, v: 0, vy: 0, air: 0, ang: 0, sb: 0, sv: 0, pitch: 0, pv: 0, wa: 0, ts: 1, gv: 0, hn: 0, hnv: 0, ha: 0, hav: 0, col: '', stuck: null, surf: 0, fly: null, gates: [], events: [], blobs: [], shots: [], chat: [], lastSay: -999, t: 0, tr: 0, wet: 0, hornT: 0, rows: [], strokes: 0, missN: 0, mixed: 0, slowT: 0, peek: 1, veil: 0, slots: [] };
    for (let i = 0; i < n; i++) { let q = (o.slots || {})[i]; if (typeof q === 'string') q = { kind: q }; d.slots.push({ i, x: i * SW, kind: null, color: null, mix: null, k: 1, t: 0, ...q }); }
    d.gate = (x, ok) => { const g = { x, ok }; d.gates.push(g); return g; }; d.at = (x, f) => { d.events.push({ x, f }); return d; };
    d.say = (who, str, at) => { d.chat.push({ who, str, at }); }; d.paint = (i, c, q) => paint(d, d.slots[i], c, q); d.toss = q => { q.gone = 'toss'; q.gt = 0; };
    rev(0); s.hero = false; s.still = 1; d.y = d.road + height(d, d.x); camera(d, 1); carry(d); return d;
  }
  const lift = (d, x) => d.base ? d.base(x) : 0, slotAt = (d, x) => d.slots[clamp(Math.floor(x / SW), 0, d.slots.length - 1)];
  const hole = q => q.kind === 'puddle' || q.kind === 'deep', MIX = { green: 'ch4.x.green', orange: 'ch4.x.orange', violet: 'ch4.x.violet' };
  // Что лежит на отрезке: имя картинки, null — обычная дорога
  function skin(d, q) {
    if (q.edge && !q.color) return 'ch4.road.edge'; if (q.kind === 'ramp') return q.color ? 'ch4.road.red' : null; if (q.color === 'red') return 'ch4.road.red'; if (q.color === 'yellow') return hole(q) || q.kind === 'pit' || q.wat ? 'ch4.road.yellow' : 'ch4.road.dry'; if (q.color) return q.wat ? null : 'ch4.road.blue';
    return hole(q) && !q.wat ? 'ch4.road.puddle' : null;
  }
  const shore = (q, u) => q.wat === 'l' ? ez((u - 24) / 40) : q.wat === 'r' ? ez((168 - u) / 40) : 1; // берег в начале и в конце реки
  const icy = q => q.kind === 'elka' && q.color === 'blue' && !q.mix && !q.wat && !q.blank; // синяя ёлка: пруд замёрз, пошёл снег
  // Высота дороги под колесом: минус — выше
  function height(d, x, as) {
    const q = as || slotAt(d, x), u = x - q.x, k = back(clamp(q.k, 0, 1)), B = lift(d, x), W = q.wat ? 14 * shore(q, u) : 0;
    if (q.kind === 'deep') { const D = 47 * flat(u, 4, 188, 70); if (!q.color) return B + D; if (q.k < 1) { const z = ez(q.k); return B + D * (1 - z) + z * (height(d, x, { ...q, kind: 'puddle', k: 1 }) - B); } }
    if (q.mix === 'green') return B + arch(u) * k + W * (1 - flat(u, 0, SW, 24)); if (q.mix === 'orange') return B + pad(u) * k + W * (1 - flat(u, 8, 184, 24)); if (q.mix === 'violet') return B + 14 * flat(u, 26, 166, 30);
    if (q.color === 'red' || q.color && q.kind === 'ramp') return B - 40 * bump(u, 16, 176) * k + W * (1 - flat(u, 0, SW, 30)); if (q.color === 'yellow') return B + (skin(d, q) === 'ch4.road.yellow' ? -3 * bump(u, 6, 186) : 0) + W * (1 - flat(u, 0, SW, 24)); if (icy(q)) return B; if (q.color === 'blue') return B + (q.wat ? W - 20 * bump(u, 10, 182) * ez(q.k) : 14 * flat(u, 26, 166, 32) * Math.min(1, q.k * 1.5));
    return B + W + (hole(q) ? 15 * flat(u, 26, 166, 26) : 0);
  }
  const wetAt = (d, x) => { const q = slotAt(d, x), u = x - q.x; if (q.kind === 'ramp') return false; if (icy(q)) return false; if (q.mix) return q.mix === 'violet' && u > 28 && u < 164; if (q.kind === 'deep' && !q.color) return u > 20 && u < 172; if (q.color) return q.color === 'blue' && (q.wat ? shore(q, u) > .3 : u > 30 && u < 162); return q.wat && shore(q, u) > .3 || hole(q) && u > 34 && u < 158; };

  // ---------- Кисть ----------
  function target(d) {
    if (d.fly || d.lock || d.aim0) return null; const f = d.x + FRONT, end = d.s.cam + VW - 24;
    if (d.want1) return d.slots[d.want1]; // страница сама назвала, что красим
    if (d.blank) for (const q of d.slots) if (q.x + SW > f + 8 && !q.color && !q.solid && q.x < end) return q;
    for (const q of d.slots) if ((q.x + 18 > f || q.kind === 'deep' && !q.color && q.x + SW > f) && !q.solid) return q.x < end ? q : null; return null;
  }
  function paint(d, q, c, o = {}) {
    const s = d.s; if (!q || q.solid) return; const m = q.color && q.color !== c && !q.mix && d.mixes ? Things.blend(q.color, c) : null, again = q.color === c && !q.mix, X = q.x + SW / 2, Y = d.road + lift(d, X);
    if (d.blobs.length > 12) d.blobs.splice(0, d.blobs.length - 6); // частые мазки не копят очередь
    q.old = skin(d, q); q.from = q.color; if (m) { q.mix = m; d.mixed++; } else { q.mix = null; q.color = c; } q.k = again ? .55 : 0; q.t = 0; q.n = (q.n || 0) + 1; d.col = c; d.strokes++; q.last = c; q.at = d.strokes;
    s.painted[c] = 1; s.lastColor = c; s.progress(); if (q.key) { const z = s.find(q.key); if (z) { z.last = z.color = c; } }
    if (d.blank) d.blobs.push([X, Y - 40, 150, c], [X, Y - 196, 122, c]); else d.blobs.push([X, Y - 26, 118, c, d.strokes % 5 === 1 ? 'splash' : ''], [X - 58 + hash(d.strokes) * 30, Y - 118, 74, c], [X + 44 + hash(d.strokes + 9) * 30, Y - 168, 66, c]);
    if (q.from && !again) Sound.sfx.repaint(c); else Sound.sfx.brush(c); if (m) { Sound.sfx.right(); const L = Mix.lines[m], key = 'line.mix.' + m; if (m !== 'orange' && !Save.data.seen[key]) { Save.data.seen[key] = 1; d.say(L[0], L[1]); } }
    s.fx(X, Y - 6, { n: 16, c: m ? HEX[m] : c, v: 4, up: 2.4, r: 2.8, life: 36 }); if (!o.quiet && !(d.t - d.fz < 24)) { d.fz = d.t; Play.freeze(2); } Play.shake(1.6);
    if (ACT[q.kind] && !q.gone) { q.gone = c; q.gt = 0; } if (d.onPaint) d.onPaint(q, c, m, d);
  }
  function stroke(d, c) {
    const s = d.s; d.auto = 0; d.brush = 14; d.bc = c; if (d.fly) { d.fly.stroke(c, d); return; } if (d.aim0) { const o = d.aim0, b = Things.box(o); d.shots.push({ x: b.x + b.w / 2, y: b.y + b.h * .4, c, t: 0 }); d.col = c; d.strokes++; s.lastColor = c; Things.paint(o, c, { dir: 1 }); Sound.sfx.brush(c); if (!(d.t - d.fz < 24)) { d.fz = d.t; Play.freeze(3); } return; }
    if (held.u) {
      const o = Things.target(s, { x: d.x - 30, y: d.road - 260, w: 380, h: 190 }), b = o && Things.box(o), X = b ? b.x + b.w / 2 : d.x + 150, Y = b ? b.y + b.h / 2 : d.road - 150; d.shots.push({ x: X, y: Y, c, t: 0 }); d.col = c;
      if (o) { Things.paint(o, c, { dir: 1 }); s.progress(); Sound.sfx.brush(c); Play.freeze(2); } else { d.blobs.push([X, Y, 56, c]); Sound.sfx.splash(); s.fx(X, Y, { n: 10, c, v: 3 }); } return;
    }
    const q = target(d); if (!q) { d.want = { c, t: 14 }; return; } d.shots.push({ x: q.x + SW / 2, y: d.road + lift(d, q.x + 96) - 8, c, t: 0 }); paint(d, q, c);
  }

  function miss(d, c) { const n = ++d.missN, X = d.x + (d.blank ? 20 : 120 + hash(n) * 110), Y = d.road - 130 - hash(n + 4) * 70; d.brush = 14; d.bc = c; d.shots.push({ x: X, y: Y, c, t: 0 }); if (d.blobs.length < 4) d.blobs.push([X, Y, 58, c]); Sound.sfx.brush(c); d.s.fx(X, Y, { n: 8, c, v: 2.4 }); }

  // ---------- Тик ----------
  function update(s) {
    const d = s.car, live = !s.leaving && !d.lock; d.t++; if (d.bg && d.bg.b && d.bg.k < 1) d.bg.k = Math.min(1, d.bg.k + 1 / 80); Anya.want = null; Anya.jq = 0;
    if (live) for (const c of COL) if (hit[c]) { stroke(d, c); break; } if (d.want) { const w = d.want; if (--w.t <= 0) { d.want = null; miss(d, w.c); } else if (target(d)) { d.want = null; stroke(d, w.c); } }
    if (d.lock && !s.leaving) for (const c of COL) if (hit[c]) { miss(d, c); break; }
    if (live && hit.j) { d.hornT = 16; toot(); d.sv -= .5; for (const q of d.slots) if (ACT[q.kind] && Math.abs(q.x - d.x) < 400) q.boo = 14; if (d.onHorn) d.onHorn(d); }
    if (d.brush > 0) d.brush--; if (d.hornT > 0) d.hornT--; for (const q of d.shots) q.t++; d.shots = d.shots.filter(q => q.t < 16);
    while (d.blobs.length && Paint.live < (d.blank ? 2 : 4) && !s.leaving) { const [x, y, r, c, kind] = d.blobs.shift(); blob(d, x, y, r, c, { kind: kind || '', t: 30 }); }
    for (const q of d.slots) { if (q.k < 1) q.k = Math.min(1, q.k + 1 / 26); q.t++; if (q.gone) q.gt++; if (q.boo > 0) q.boo--; }
    if (d.fly) d.fly.step(d); else roll(d); springs(d); events(d); chat(d); camera(d); carry(d); feel(d);
  }
  function blob(d, x, y, r, c, o) { Paint.blob(x, y, r, c, o); if (d.loop && x < 660) Paint.blob(x + d.loop, y, r, c, o); if (d.loop && x > d.loop - 180) Paint.blob(x - d.loop, y, r, c, o); }
  function limit(d) { // где надо остановиться
    if (d.s.leaving) return 1e9; let m = 1e9; for (const e of d.s.exits || []) if (d.x < e.x + 40) m = Math.min(m, e.x + FRONT + 5); // не перелететь выход
    for (const g of [...d.gates]) { if (g.ok(d)) { d.gates.splice(d.gates.indexOf(g), 1); d.sv += .8; continue; } m = Math.min(m, g.x - 8); }
    if (d.blank) for (const q of d.slots) if (q.x + SW > d.x + FRONT && !q.color && !q.solid) { m = Math.min(m, q.x - 4); break; } return m;
  }
  function roll(d) {
    const s = d.s, h0 = d.y, here = slotAt(d, d.x + 4), inW = wetAt(d, d.x);
    // Скорость: сама держит ход, газ и тормоз мягкие
    let to = d.speed + (held.r ? .8 : 0) - (held.l ? .7 : 0); if (inW && !d.air) to *= here.color === 'blue' ? here.wat ? 1.5 : 1.12 : here.wat ? 1 : .8; if (here.color === 'yellow' && !here.mix) to += .45; if (d.surf > 0) to = 4.3; if (icy(here) && !d.air) to += 1.3; if (s.leaving) to = 3; if (here.kind === 'deep' && !here.color) to = 1.1;
    if (d.mixes && !d.blank && !d.mixed && d.slowT < 300) { const z = target(d); if (z && z.color && !z.mix && z.t < 150) { d.slowT++; to = Math.min(to, 1); } } // первый раз ждём второй цвет
    if (d.veil > .3) to *= .7; const room = limit(d) - d.x - FRONT; to = Math.min(to, Math.sqrt(Math.max(0, room) * .11)); if (d.stuck) to = 0; if (d.air && !d.stuck && room > 90) to = Math.max(to, Math.min(d.v, 3));
    d.wait = room < 3 && d.v < .15; d.acc = clamp(to - d.v, room < 70 ? -.3 : -.09, .05); d.v = Math.max(0, d.v + d.acc); if (room < 0 && !d.air) d.v = 0;
    // Замедление на вершине полёта
    const high = d.road + height(d, d.x) - d.y; d.ts += ((d.air && high > 34 && d.vy > -2.6 && d.vy < 2 ? .5 : 1) - d.ts) * .14; const q = d.ts; d.x = Math.min(d.x + d.v * q, s.w + 260);
    if (d.lift > 0) { // фонарики поднимают машину и мягко ставят обратно
      d.lift--; const Y = d.road + lift(d, d.x) - 118 + Math.sin(d.t * .06) * 5; d.y += (Y - d.y) * .075; d.ang += (Math.sin(d.t * .045) * .07 - d.ang) * .08; d.air = 1; d.airT = 0; d.vy = 0; d.wa += .03; if (!d.lift) { d.vy = -.6; Sound.sfx.light(); d.s.fx(d.x, d.y - 120, { n: 18, c: 'yellow', kind: 'star', v: 2.6, g: .02, life: 50 }); } return;
    }
    if (d.surf > 0) {
      d.surf--; const Y = d.road + lift(d, d.x) - 34 + Math.sin(d.t * .13) * 4; d.y += (Y - d.y) * .12; d.ang += (-.1 + Math.sin(d.t * .1) * .06 - d.ang) * .1; d.air = 0; d.vy = 0; d.wa += .02; if (d.t % 2 === 0) s.fx(d.x + 60, d.y + 2, { n: 2, c: '#d8b8ff', v: 2, up: 1.6, r: 2.6 });
      if (!d.surf) { d.air = 1; d.airT = 0; d.vy = -2.4; Sound.sfx.splash(); s.fx(d.x, d.y, { n: 26, c: '#b890f0', v: 4, up: 3, r: 3 }); } return;
    }
    if (d.air) {
      d.vy += G * q; d.y += d.vy * q; const lean = clamp(d.vy * .055, -.3, .26) + (held.r ? .06 : 0) - (held.l ? .06 : 0); d.ang += (lean - d.ang) * .06 * q; d.wa += .16 * q; d.airT++;
      const g = d.road + (height(d, d.x + REAR) + height(d, d.x + FRONT)) / 2; if (d.y >= g && d.vy > 0) land(d, g);
    } else {
      const r = height(d, d.x + REAR), f = height(d, d.x + FRONT); d.y = d.road + (r + f) / 2; d.ang += (Math.atan2(f - r, FRONT - REAR) - d.ang) * .4; d.wa += d.v / 17.5;
      const gv = d.y - h0; d.sv += clamp((gv - d.gv) * .55, -.7, .7); d.gv = gv; const p = Math.floor(d.x / 23); if (p !== d.peb && !inW) { d.peb = p; d.sv += (hash(p) - .5) * .55 * Math.min(1, d.v / 2); if (hash(p + 7) > .8) d.pv += (hash(p + 3) - .5) * .012; } if (inW) d.ang += Math.sin(d.t * .07) * .008;
      spring(d, here);
    }
    trouble(d, here);
  }
  function jump(d, vy) { d.air = 1; d.airT = 0; d.vy = vy; d.ang -= .06; Sound.sfx.bounce(); d.hnv -= 1.6; d.hav -= .7; d.s.fx(d.x - 20, d.y, { n: 12, kind: 'dust', c: '#e8c8a0', v: 2.4, g: 0, r: 4 }); if (d.onJump) d.onJump(d); }
  function spring(d, q) { // что подбрасывает; один раз на мазок
    const s = d.s, u = d.x - q.x; if (q.jump === q.n || !q.color) return;
    if (q.mix === 'orange' && u > 96) { q.jump = q.n; jump(d, -6.6); Sound.sfx.splash(); Play.shake(5); s.fx(d.x, d.y, { n: 30, c: 'yellow', v: 5, up: -1, r: 3.4 }); d.flame = 70; }
    else if (q.mix === 'violet' && u > 60) { q.jump = q.n; d.surf = 128; Sound.sfx.splash(); s.fx(d.x, d.y, { n: 30, c: '#b890f0', v: 4.6, up: 3, r: 3 }); }
    else if (!q.mix && (q.color === 'red' || q.kind === 'ramp') && u > 86) { q.jump = q.n; jump(d, -(4 + d.v * .4) * (q.pow || 1)); if (hole(q)) { Sound.sfx.splash(); s.fx(d.x - 10, d.y + 4, { n: 34, c: 'blue', v: 4, up: 5, r: 3, life: 50 }); d.shine = 150; } }
    else if (q.kind === 'pit' && !q.mix && !d.blank && q.color === 'blue' && u > 64) { q.jump = q.n; jump(d, -6.1); d.jet = { q, t: 0 }; Sound.sfx.splash(); s.fx(d.x, d.y, { n: 34, c: 'blue', v: 4, up: 5, r: 3, life: 50 }); }
    else if (q.kind === 'pit' && !q.mix && !d.blank && q.color === 'yellow' && u > 24) { q.jump = q.n; d.lift = 100; d.air = 1; d.airT = 0; Sound.sfx.light(); d.hnv -= 1.4; s.fx(d.x, d.y - 90, { n: 16, c: 'yellow', kind: 'star', v: 2.4, g: -.02, life: 50 }); }
    else if (icy(q) && u > 30) { q.jump = q.n; d.snow = 330; d.pv += .05; Sound.sfx.light(); }
    else if (q.color === 'yellow' && !q.mix && u > 40) { q.jump = q.n; Sound.sfx.light(); s.fx(d.x + 60, d.y - 30, { n: 14, c: 'yellow', kind: 'star', v: 2, g: -.02, life: 50 }); }
  }
  function land(d, y) {
    const v = d.vy, s = d.s; d.air = 0; d.y = y; d.gv = 0; d.sv += Math.min(4.6, v * .95); d.pv += .02; d.hnv += v * .5; d.hav += v * .25; d.vy = 0;
    if (wetAt(d, d.x)) { Sound.sfx.splash(); for (const m of [-1, 1]) s.fx(d.x + m * 46, d.y - 8, { n: 18, c: 'blue', v: 4.4, up: 3.4, a: -1.57 + m * .5, r: 3, life: 44 }); } else { Sound.sfx.land(); for (const m of [REAR, FRONT]) s.fx(d.x + m, d.y - 1, { n: 8, kind: 'dust', c: '#e0bc94', v: 2.6, g: -.01, r: 5, life: 34 }); kick(d, 9); }
    Play.shake(Math.min(5, v)); if (d.onLand) d.onLand(d, v);
  }
  // Застряли: Никита выходит и толкает две секунды
  function trouble(d, q) {
    const s = d.s, k = d.stuck;
    if (k) { k.t++; if (k.t % 7 === 0) { s.fx(d.x + REAR - 12, d.y - 3, { n: 3, c: k.wet ? 'blue' : '#8a5a44', v: 3, a: -2.5, spread: .6, r: 2.4 }); d.sv += k.t % 14 ? .5 : -.5; } d.wa += .3; if (k.t >= 120) { d.stuck = null; k.q.done = 1; d.v = 1.4; d.pv -= .05; d.sv -= 1; Sound.sfx.bounce(); if (ACT[k.q.kind] && !k.q.gone) d.toss(k.q); } return; }
    if (!q.kind || q.color || q.done || q.solid || q.gone || q.falling || d.air || q.kind === 'deep') return; const A = ACT[q.kind]; if (A && A.veil) return; if (d.x - q.x < (A ? 90 - A.w - FRONT : 74)) return;
    pushes++; d.stuck = { t: 0, q, wet: wetAt(d, d.x) }; d.v = 0; d.sv += 1.6; d.pv += .05; d.hnv += 2; Sound.sfx.wrong(); Play.shake(3);
  }
  function springs(d) {
    const s = d.s; d.sv += -d.sb * .13; d.sv *= .84; d.sb = clamp(d.sb + d.sv, -5, 7); d.pv += -d.pitch * .11 - (d.acc || 0) * .035; d.pv *= .84; d.pitch = clamp(d.pitch + d.pv, -.12, .12);
    const fl = d.air || d.fly ? -3 : 0; d.hnv += (fl - d.hn) * .1 + d.sv * .22; d.hnv *= .86; d.hn += d.hnv; if (d.hn > 6) { d.hn = 6; d.hnv *= -.5; } if (d.hn < -5) { d.hn = -5; d.hnv *= -.4; }
    d.hav += (fl * .4 - d.ha) * .16 + d.sv * .08; d.hav *= .8; d.ha = clamp(d.ha + d.hav, -3, 4); if (d.flame > 0) { d.flame--; s.fx(d.x + (d.flame % 2 ? REAR : FRONT) - 6, d.y, { n: 1, c: d.flame % 3 ? 'red' : 'yellow', v: 1.2, up: -2, r: 3.4, g: 0, life: 22 }); } if (d.shine > 0) d.shine--; if (d.snow > 0) d.snow--; if (d.air) for (const p of s.picks) if (Math.abs(p.x - Anya.x) < 90 && Math.abs(p.y - Anya.y) < 130) { p.x += (Anya.x - p.x) * .16; p.y += (Anya.y - 32 - p.y) * .16; } // в прыжке находка сама летит в окно
    if (d.jet && ++d.jet.t > 80) d.jet = null; if (d.jet && d.jet.t < 46 && d.t % 3 === 0) s.fx(d.jet.q.x + 96, d.y + 6, { n: 3, c: d.t % 2 ? 'blue' : '#eafaff', v: 2.6, up: 1, r: 2.6, life: 34 });
    const F = d.slots.find(q => q.kind === 'fog' && !q.gone && Math.abs(q.x + 96 - d.x) < 130); d.veil += ((F ? 1 : 0) - d.veil) * .04;
  }
  function events(d) { for (const e of [...d.events]) if (d.x >= e.x) { d.events.splice(d.events.indexOf(e), 1); e.f(d, d.s); } }
  function chat(d) { // в дороге говорит один, между репликами тишина
    const s = d.s; if (d.strokes && !d.keys) for (const q of d.slots) {
      const A = ACT[q.kind], L = A ? A.line : ROAD_SAY[q.kind], n = met[q.kind] || 0, line = q.line ?? (L && L[n]); if (!line || q.said || q.color || q.gone || q.falling || q.x + 130 > s.cam + VW || q.x < s.cam) continue; q.said = 1; if (q.line === undefined) met[q.kind] = n + 1;
      d.chat.unshift({ who: 'me', str: line, at: { x: q.x + 96, get y() { let y = Math.max(d.road - (A ? A.up : 14) + lift(d, q.x + 96), s.camY + 118); if (d.mixes && d.mixed < 3) y = Math.min(y, d.road - 96); return Math.abs(q.x + 96 - d.x) < 130 ? Math.min(y, d.y - 96 - (d.roofH || 0)) : y; } } });
    }
    if (d.chat.length && d.t - d.lastSay > (d.chat[0].who === 'me' && d.said1 === 'me' ? 110 : 170)) { const b = d.chat.shift(); if (b.at && b.at.x < s.cam + 10) return; d.lastSay = d.t; d.said1 = b.who; Talk.bark(b.who, b.str, b.at || { get x() { return d.x + (b.who === 'nik' ? -14 : 10); }, get y() { return d.y - 96 - (d.roofH || 0); } }); }
  }
  function camera(d, now) { const s = d.s, H = s.h - VH, x = clamp(d.x - 118 + (d.v - d.speed) * 14, 0, s.w - VW), y = clamp(Math.min(H, d.y - 168), 0, H); if (d.cine && !now) return d.cine(d); s.cam += (x - s.cam) * (now ? 1 : .12); s.camY += (y - s.camY) * (now ? 1 : y < s.camY ? .1 : .07); }
  function carry(d) { Object.assign(Anya, { x: d.x, y: d.y, vx: 0, vy: 0, on: true, face: 1, inv: 9 }); }
  function kick(d, n) { for (let i = 0; i < n; i++) { if (d.rows.length > 40) d.rows.shift(); const r = hash(d.t + i * 3.1); d.rows.push({ x: d.x + REAR - 10 + r * 60, y: d.y - 2, vx: (r - .7) * 2.4, vy: -1.4 - hash(d.t * 2 + i) * 2, w: r * 6, t: 0 }); } }
  function feel(d) {
    const s = d.s, wet = wetAt(d, d.x), fr = wetAt(d, d.x + FRONT), mv = d.v > .6;
    for (const p of d.rows) { p.t++; p.vy = Math.min(p.vy + .045, .8); p.vx = p.vx * .97 + Math.sin(p.t * .09 + p.w) * .04; p.x += p.vx; p.y += p.vy; p.w += .08; } d.rows = d.rows.filter(p => p.t < 90 && p.y < d.road + 4 + Math.max(0, lift(d, p.x)));
    if (!d.fly && !d.surf && !d.air) {
      if (fr && !d.wet) { Sound.sfx.splash(); s.fx(d.x + FRONT + 8, d.y - 8, { n: 22, c: 'blue', v: 4.2, a: -1.1, spread: 1, up: 1.6, r: 3, life: 42 }); d.sv += 1; } d.wet = fr ? 1 : 0;
      if (wet && mv) { if (d.t % 4 === 0) s.fx(d.x + FRONT + 14, d.y - 14, { n: 2, c: d.t % 8 ? 'blue' : '#eafaff', v: 2.4, a: -1, spread: .8, r: 2 }); if (d.t % 6 === 0) s.fx(d.x + REAR - 12, d.y - 14, { n: 1, c: '#eafaff', v: 1.6, a: -2.4, r: 2.2 }); } else if (mv) { if (d.t % 6 === 0) s.fx(d.x + REAR - 10, d.y - 1, { n: 1, kind: 'dust', c: '#dcbc98', v: .9, g: -.012, r: 3.4, life: 40 }); if (d.t % 13 === 0) kick(d, 1); }
    }
    if (d.trail && d.col && Math.abs(d.x - d.tr) > 78 && !s.leaving && Paint.live < 3 && !d.fly) { // след краски за машиной; где уже цвет, лист не трогаем: живая краска дорогая
      d.tr = d.x; const low = d.road + 34; if (d.v && [-70, -20, 40].some(u => !Paint.at(d.x + u, Math.min(low, s.h - 6)))) blob(d, d.x - 14, low + 6, 80, d.col, { t: 26 });
      const n = Math.floor(d.x / 78), y = clamp(d.y, 0, s.h), at = (x, y) => Paint.at(x, clamp(y, 4, s.h - 4)); if (!at(d.x + 70, y - 30) || !at(d.x + 20, y + 10)) blob(d, d.x + 34, y - 34 - hash(n) * 30, 84 + hash(n + 5) * 20, d.col, { t: 26 }); else if (!at(d.x, y - 140) || !at(d.x + 10, y - 190)) blob(d, d.x - 30, y - 158 - hash(n) * 30, 92 + hash(n + 5) * 20, d.col, { t: 26 });
    }
    const inC = (x, y, w = 14) => x + w > s.cam + 352 && x - w < s.cam + VW + 20 && y < s.camY + 92, busy = d.noCorner || s.picks.some(p => inC(p.x, p.y - 30)) || s.things.some(o => o.w > 2 && !o.gone && inC(o.x, Things.box(o).y, o.w / 2)) || Talk.barks.some(b => inC(b.x, b.y - b.up - 30, b.w / 2)); d.peek = clamp(d.peek + (busy ? -.07 : .04), 0, 1); // окошко уезжает вверх, если под ним что-то есть
    rev(d.fly || s.leaving ? 0 : d.stuck ? .7 + .3 * Math.sin(d.stuck.t * .2) : d.air || d.fly ? .75 : wet ? .22 : .12 + d.v * .13);
  }

  // ---------- Рисование: дорога (карандаш и цвет) ----------
  function world(g, s, ink) {
    const d = s.car, m = g.getTransform(), cx = -m.e / 2, cy = -m.f / 2; g.save(); g.translate(cx, cy); // холст снова экранный: Paint.tile считает край экрана
    if (d.blank && ink && cx >= d.paper) { sheet(g, cx, cy, 0); g.restore(); return; } // за краем леса одна бумага
    if (d.bg) { const v = d.bg, K = v.b ? v.k : 0; if (K < 1) strata(g, d, v.a, cx, cy, ink); if (K > 0) { g.save(); g.globalAlpha = K; strata(g, d, v.b, cx, cy, ink); g.restore(); } } if (d.layers) d.layers(g, d, ink, cx, cy); if (d.blank && ink) sheet(g, cx, cy, d.paper || 0);
    for (const p of d.props || []) { const a = Art.get(p.id), k = p.t0 === undefined ? 1 : back(clamp((d.t - p.t0) / 30, 0, 1)), X = p.x - cx; if (k <= 0 || X < -a.w || X > VW + a.w || ink && d.blank && p.x > d.paper) continue; const near = Math.max(0, 1 - Math.abs(p.x - d.x) / 110) * Math.min(1, d.v / 2); Paint.put(g, a, X, d.road + 2 + lift(d, p.x) + (p.dy || 0) - cy, { flip: p.flip, s: (p.s || 1) * k, rot: near > .02 ? Math.sin(d.t * .22 + p.x) * .02 * near : 0 }); }
    if (d.behind) d.behind(g, d, ink, cx, cy); const i0 = Math.max(0, Math.floor(cx / SW)), i1 = Math.min(d.slots.length - 1, Math.floor((cx + VW) / SW)); for (let i = i0; i <= i1; i++) if (!bare(d, d.slots[i])) piece1(g, d, d.slots[i], cx, cy, ink); if (!ink) for (let i = Math.max(0, i0 - 1); i <= Math.min(d.slots.length - 1, i1 + 1); i++) if (bare(d, d.slots[i])) torn(g, d, i, cx, cy); g.restore();
  }
  // Слои задника: [имя, доля камеры, y на экране, доля по высоте]; первый элемент — цвет под ними
  function strata(g, d, L, cx, cy, ink) { const up = d.s.h - VH - cy; g.fillStyle = ink ? Sketch.PAPER : L[0]; g.fillRect(0, 0, VW, VH); for (const [id, f, y, v] of L.slice(1)) { if (v !== null) { Paint.layer(g, Art.get(id), cx, f, Math.round((y + up * v) * 2) / 2); continue; } g.save(); g.scale(1, (226 + Math.max(0, up)) / 224); Paint.layer(g, Art.get(id), cx, f, 0); g.restore(); } } // null: сплошной задник тянется за полётом
  function sheet(g, cx, cy, from) { const a = Art.get('ch4.sheet'); g.save(); g.beginPath(); g.rect(Math.max(0, from - cx), 0, VW, VH); g.clip(); for (let y = -(cy % 135); y < VH; y += 135) Paint.layer(g, a, cx, 1, y); g.restore(); }
  // Дорога, которой ещё нет: бумага с рваным краем и каймой краски, заходит на соседей
  const bare = (d, q) => !!q && d.blank && !q.solid && !q.edge && !q.color;
  function torn(g, d, i, cx, cy) {
    const q = d.slots[i], x = q.x - cx, y = d.road - cy, L = !bare(d, d.slots[i - 1]), R = !bare(d, d.slots[i + 1]), h = n => hash(i * 31 + n), P = [];
    if (L) for (let v = 126; v > 8; v -= 13) P.push([x - 3 - h(v) * 13, y + v]); else P.push([x - 1, y + 130]);
    for (let u = L ? 6 : 0; u <= SW - (R ? 6 : 0); u += 12) { const e = Math.min(L ? u : 99, R ? SW - u : 99) / 30; P.push([x + u, y - 3 - hash(q.x + u) * 9 + (e < 1 ? (1 - e) * 9 : 0)]); }
    if (R) for (let v = 9; v < 130; v += 13) P.push([x + SW + 3 + h(v + 200) * 13, y + v]); else P.push([x + SW + 1, y + 130]);
    const way = () => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let k = 1; k < P.length - 1; k++) g.quadraticCurveTo(P[k][0], P[k][1], (P[k][0] + P[k + 1][0]) / 2, (P[k][1] + P[k + 1][1]) / 2); const e = P[P.length - 1]; g.lineTo(e[0], e[1]); };
    g.save(); g.lineJoin = 'round'; way(); g.strokeStyle = HEX[d.col] || HEX.yellow; g.lineWidth = 7; g.stroke(); way(); g.clip(); sheet(g, cx, cy, 0); g.restore();
  }
  function piece1(g, d, q, cx, cy, ink) {
    if (d.blank && !q.solid && !q.edge && ink) return; const y = d.road - cy, x = q.x - cx, id = skin(d, q), ground = q.wat ? 'ch4.water' : 'ch4.road';
    // Крашеный кусок посреди реки кончается берегом, а не срезом; к такому же соседу стыкуется прямо
    const dry = z => z && z.wat && z.color && z.color !== 'blue' && !z.mix, land = f => {
      if (!dry(q)) return f(); const A = q.wat === 'l' || dry(d.slots[q.i - 1]), B = q.wat === 'r' || dry(d.slots[q.i + 1]); lay(ground); const side = (X, k) => { g.lineTo(X + 20 * k, y + 2); g.quadraticCurveTo(X + 13 * k, y + 20, X + 2 * k, y + 60); };
      g.save(); g.beginPath(); if (A) { g.moveTo(x, y - 140); g.lineTo(x, y + 60); } else { g.moveTo(x + 20, y - 140); side(x, 1); } if (B) { g.lineTo(x + SW, y + 60); g.lineTo(x + SW, y - 140); } else { g.lineTo(x + SW - 2, y + 60); g.quadraticCurveTo(x + SW - 13, y + 20, x + SW - 20, y + 2); g.lineTo(x + SW - 20, y - 140); } g.closePath(); g.clip(); f(); g.restore();
      for (const [no, X, k] of [[A, x, 1], [B, x + SW, -1]]) if (!no) { g.lineCap = 'round'; g.strokeStyle = ink ? '#77747c' : '#6a3440'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(X + 20 * k, y + 1); side(X, k); g.stroke(); g.strokeStyle = ink ? '#a8a5a8' : '#e8fbff'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(X, y + 7); g.lineTo(X + 17 * k, y + 8); g.stroke(); }
    };
    const lay = (id, sy = 1) => {
      const a = Art.get(id), long = id === ground, step = d.base ? 6 : SW; if (!long && !d.base) { Paint.put(g, a, x, y, { sy }); return; }
      for (let u = 0; u < SW; u += step) { const X = x + u; if (X > VW || X + step < 0) continue; const yy = y + (long && q.wat ? 5 : 0) + lift(d, q.x + u + step / 2);
        if (d.base && yy + 47 < VH) { const R = Art.get('ch4.road'); for (const k of [2, 1]) if (yy + k * 31 < VH) Paint.tile(g, R, X, yy + k * 31 - R.ay, step + .5, R.h, q.x + u + k * 83); } // под поднятой дорогой та же земля пластами
        Paint.tile(g, a, X, yy - a.ay, Math.min(step + (d.base ? .5 : 0), SW - u), a.h, long ? q.x + u - (q.wat ? d.t * .7 : 0) : u); }
    };
    if (q.edge && !q.color) { lay(id); return; } if (q.wat === 'l' || q.wat === 'r') { g.save(); g.beginPath(); g.rect(q.wat === 'l' ? x + 96 : x, y - 20, 96, 80); g.clip(); lay(ground); g.restore(); g.save(); g.beginPath(); g.rect(q.wat === 'l' ? x : x + 96, y - 40, 96, 100); g.clip(); lay('ch4.road.blue'); g.restore(); if (!id && !q.mix) return; if (q.k >= 1 && !q.mix) { land(() => lay(id)); return; } } if (!id || q.k < 1 || q.wat || q.mix) { if (q.wat !== 'l' && q.wat !== 'r') lay(ground); const o = q.mix ? skin(d, { ...q, mix: null, color: null }) : q.k < 1 ? q.old : null; if (o) lay(o); }
    if (q.mix) { g.save(); g.beginPath(); g.rect(x, y - 130, SW, 180); g.clip(); Paint.put(g, Art.get(MIX[q.mix]), x, y + lift(d, q.x + 96), { sy: Math.max(.05, back(q.k)) }); g.restore(); return; } if (!id) return;
    if (q.k < 1) { const R = 130 * ez(q.k * 1.3); g.save(); g.beginPath(); g.ellipse(x + 96, y - 4, R, R * .9, 0, 0, 7); g.clip(); land(() => lay(id, q.color === 'red' && !d.base ? Math.max(.1, back(q.k)) : 1)); g.restore(); } else land(() => lay(id));
  }

  // ---------- Рисование: живое ----------
  function actor(g, d, q, veil) {
    const A = ACT[q.kind]; if (!A || !!A.veil !== !!veil) return; const a = Art.get(A.art), t = q.gt || 0, X0 = q.x + 96, Y0 = d.road + lift(d, X0) + (q.wat ? 10 : 0) + 1; let x = X0, y = Y0, rot = 0, s = A.s || 1, al = 1, sy = 1 + Math.sin(d.t * .08 + q.i) * .012, inkA = 1; if (A.air) y -= A.air + Math.sin(d.t * .09) * 7; if (A.veil) y -= 6; if (q.boo > 0) y -= Math.sin(q.boo / 14 * Math.PI) * 9;
    if (q.falling) { y -= q.falling; rot = q.falling * .01; }
    const ice = icy(q), rocket = q.kind === 'elka' && q.gone === 'red', bub = q.kind === 'mosquito' && q.gone === 'blue';
    if (ice) rot = Math.sin(t * .05) * .02; else if (rocket) { const u = Math.max(0, t - 14); y -= u * u * .13; x += u * .3; rot = Math.sin(t * .9) * .04 * (t < 14 ? 1 : .3); if (y < d.s.camY - 60) al = 0; else if (t % 2 === 0) d.s.fx(x, y, { n: 2, c: t % 4 ? 'yellow' : 'red', v: 1.2, up: -2, r: 3.6, g: 0, life: 24 }); }
    else if (bub) { y -= t * .55; x += Math.sin(t * .05) * 14; rot = Math.sin(t * .07) * .3; if (t > 220) al = 0; }
    else if (q.gone === 'blue') { const k = ez(t / 30); y += A.dip * k + Math.sin(t * .09) * 2.4; x += Math.min(26, Math.max(0, t - 20) * .3); rot = Math.sin(t * .06) * .06; if (A.air || A.veil) { y += t * 1.2; al = 1 - t / 50; } }
    else if (q.gone === 'red' || q.gone === 'toss') { const r = q.gone === 'red', v = r ? 7.4 : 5.6, T = v / .13, w = r ? 1.5 : 2.3; if (t < T) { y -= v * t - .13 * t * t; x -= t * w; rot = -t / T * TAU; } else { y = Y0; x = X0 - T * w; sy = 1 - Math.max(0, .3 - (t - T) * .02); } if (A.veil) { al = 1 - t / 40; rot = 0; } }
    else if (q.gone === 'yellow') { const k = ez(t / 26); y -= 9 * k; s *= 1 - .22 * k; x += 34 * k; rot = Math.sin(clamp((t - 30) / 40, 0, 1) * Math.PI) * .12; if (A.veil) { al = 1 - t / 50; s *= 1 + t * .01; } if (A.air) y -= t * .7; }
    if (al <= 0) return; g.save(); if (q.gone === 'blue' && !ice && !A.air && !A.veil) { g.beginPath(); g.rect(x - 160, y - 400, 320, 400 + Y0 + 9 - y); g.clip(); } g.globalAlpha *= al; const col = q.gone && q.gone !== 'toss' || d.blank && !q.falling, k = d.blank ? 1 : col ? clamp(t / 24, 0, 1) : 0; if (col && k < .5) inkA = 1; else inkA = col ? 0 : 1;
    Paint.put(g, a, x, y, { s, rot, sy, flip: q.kind === 'moose' && !q.gone }, !!inkA);
    if (bub) { g.strokeStyle = '#eafaff'; g.lineWidth = 2; g.fillStyle = 'rgba(150,215,255,.28)'; g.beginPath(); g.arc(x, y - 4, 32 * ez(t / 16) + Math.sin(t * .15), 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 13, y - 18, 7, 3.4, -.7, 0, 7); g.fill(); }
    if (ice) snowcap(g, x, y, s, t);
    if (q.gone === 'yellow' && !A.veil) for (let i = 0; i < 6; i++) { const z = i * 1.05 + t * .02; g.fillStyle = HEX[COL[i % 3]]; g.globalAlpha = al * (.6 + .4 * Math.sin(t * .2 + i)); g.beginPath(); g.arc(x + Math.cos(z) * 24, y - a.h * s * .5 + Math.sin(z) * a.h * s * .34, 2.4, 0, 7); g.fill(); } g.restore();
  }
  // Снег на ёлке: лапы по высоте, и гирлянда к празднику
  function snowcap(g, x, y, s, t) { const k = ez(t / 40); g.fillStyle = '#f4fbff'; for (const [h, w] of [[152, 9], [122, 19], [90, 27], [58, 34], [28, 38]]) for (const m of [-1, 1]) { g.beginPath(); g.ellipse(x + m * w * s * .5, y - h * s, w * s * .5 * k, 5 * s * k, m * .42, 0, 7); g.fill(); } }
  // Струя из ямы, лёд, фонарики над крышей
  function magic(g, d, vis) {
    for (const q of vis) if (icy(q)) { const y = d.road + lift(d, q.x + 96), k = ez(q.k * 1.4), a = q.x + 96 - 66 * k, b = q.x + 96 + 66 * k; g.fillStyle = '#a8dcf8'; g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.lineTo(b - 7, y + 11); g.lineTo(a + 7, y + 11); g.fill(); g.fillStyle = '#f2fcff'; g.fillRect(a, y - 1, b - a, 3.4); g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.beginPath(); for (const u of [-38, -6, 30]) { g.moveTo(q.x + 96 + u * k, y + 4); g.lineTo(q.x + 105 + u * k, y + 9); } g.stroke(); }
    const J = d.jet; if (J) { const X = J.q.x + 96, B = d.road + 12, k = Math.min(1, (80 - J.t) / 40), T = lerp(B, Math.min(B, d.y + 4), k), w = 22 * k + 4; for (const [c, f] of [['#2c74d0', 1], ['#5eb8f8', .74], ['#d8f4ff', .36]]) { g.fillStyle = c; g.beginPath(); g.moveTo(X - w * f, B); for (let i = 0; i <= 8; i++) g.lineTo(X - w * f + Math.sin(i * 1.3 + d.t * .5) * 2.6, lerp(B, T, i / 8)); g.quadraticCurveTo(X, T - 12 * k, X + w * f, T); for (let i = 8; i >= 0; i--) g.lineTo(X + w * f + Math.sin(i * 1.3 + d.t * .5 + 2) * 2.6, lerp(B, T, i / 8)); g.fill(); } }
    if (d.lift > 0) { const k = Math.min(1, (100 - d.lift) / 18, d.lift / 10); for (let i = 0; i < 5; i++) { const x = d.x - 58 + i * 24, y = d.y - 86 - k * (44 + (i % 2) * 22) + Math.sin(d.t * .07 + i) * 3; g.strokeStyle = '#6a4a3a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(d.x - 34 + i * 11, d.y - 80); g.lineTo(x, y + 9); g.stroke(); lamp(g, x, y, k); } }
  }
  const HALO = canv(32, 32, g => { const q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, 'rgba(255,226,110,.65)'); q.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); });
  function lamp(g, x, y, s = 1) { g.save(); g.translate(x, y); g.drawImage(HALO, -34 * s, -36 * s, 68 * s, 68 * s); g.scale(s, s); g.fillStyle = '#a8501c'; g.beginPath(); g.roundRect(-9, -13, 18, 21, 5); g.fill(); g.fillStyle = '#ffcf4a'; g.beginPath(); g.roundRect(-7.6, -11.6, 15.2, 18.2, 4); g.fill(); g.fillStyle = '#fff6c0'; g.beginPath(); g.ellipse(0, -1, 4, 6, 0, 0, 7); g.fill(); g.fillStyle = '#c84838'; g.fillRect(-5, 8, 10, 2.6); g.restore(); }
  function beam(g, x, y, y1) { const q = g.createLinearGradient(x, 0, x + 190, 0); q.addColorStop(0, 'rgba(255,242,168,.42)'); q.addColorStop(.45, 'rgba(255,242,168,.16)'); q.addColorStop(1, 'rgba(255,242,168,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + 190, y - 40); g.lineTo(x + 190, y1); g.lineTo(x + 60, y1); g.lineTo(x, y + 5); g.fill(); }
  function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * .785, q = i & 1 ? r * .3 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
  function shade(g, d) { if (wetAt(d, d.x)) return; const x = d.x; const gy = d.road + height(d, d.x), k = clamp(1 - (gy - d.y) / 160, 0, 1); g.fillStyle = `rgba(40,26,50,${.28 * k})`; g.beginPath(); g.ellipse(x + 4, gy + 1.5, 70 * (.6 + .4 * k), 4, d.air ? 0 : d.ang, 0, 7); g.fill(); }
  function car(g, d) {
    if (d.air && !d.surf) shade(g, d);
    const x = Math.round(d.x * 2) / 2, y = Math.round((d.y + (wetAt(d, d.x) && !d.air ? Math.sin(d.t * .09) * 1.6 : 0)) * 2) / 2, smooth = Math.abs(d.ang) > .012 || Math.abs(d.pitch) > .012, P = (id, X, Y, r) => { const a = Art.get(id); g.save(); g.translate(X, Y); if (r) g.rotate(r); g.drawImage(a.col, -a.ax, -a.ay, a.w, a.h); g.restore(); };
    if (d.surf) wave(g, d, x, y);
    if (d.stuck) { const t = d.stuck.t, u = Math.max(0, Math.min(1, t / 14, (120 - t) / 12)); g.save(); g.globalAlpha *= u; Paint.put(g, Art.anim('nik.push', t), x - 113 + Math.sin(t * .3) * 1.6, d.road + lift(d, d.x) + (d.stuck.wet ? 16 : 2), {}, false); g.restore(); }
    g.save(); g.translate(x, y); g.rotate(smooth ? d.ang : 0); g.imageSmoothingEnabled = smooth;
    g.save(); g.translate(0, Math.round(d.sb * 2) / 2); g.rotate(smooth ? d.pitch : 0); P('ch4.car.body', 0, 0); const O = Art.get('ch4.car.body');
    for (const [who, w, off] of [['n', WIN.n, d.hn], ['a', WIN.a, d.ha]]) {
      if (who === 'n' && d.stuck && d.stuck.t > 6 && d.stuck.t < 114) continue; const X = -O.ax, Y = -O.ay; g.save(); g.beginPath(); for (const [a, b] of who === 'n' ? [[52, 14], [69, 14], [69, 31.5], [47, 31.5]] : [[75.5, 14], [89.8, 14], [89.8, 31.5], [75.5, 31.5]]) g.lineTo(X + a, Y + b); g.clip(); const h = Art.get('ch4.car.' + who); g.drawImage(h.col, X + w[0] / 2, Y + w[1] / 2 + Math.round(off * 2) / 2, h.w, h.h); g.restore();
    }
    if (d.brush > 0) { const k = d.brush / 14; g.save(); g.translate(20, -60); g.rotate(1.7 - k * 2); g.strokeStyle = '#4a2a20'; g.lineWidth = 4.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -24); g.stroke(); g.strokeStyle = '#c8824c'; g.lineWidth = 2.4; g.stroke(); g.fillStyle = '#4a2a20'; g.beginPath(); g.ellipse(0, -30, 5.4, 8.4, 0, 0, 7); g.fill(); g.fillStyle = HEX[d.bc]; g.beginPath(); g.ellipse(0, -30, 4.2, 7.2, 0, 0, 7); g.fill(); g.restore(); }
    if (d.hornT > 0) { g.strokeStyle = '#3a3648'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(74, -44, 8 + i * 6 + (16 - d.hornT) * .5, -.6, .6); g.stroke(); } }
    if (d.lights) beam(g, 72, -44, -2);
    if (d.shine > 0) { g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const n = Math.floor(d.t / 9) + i * 7; star(g, -50 + hash(n) * 110, -20 - hash(n + 3) * 56, 5 * Math.sin((d.t % 9) / 9 * 3.1)); } }
    if (d.roof) d.roof(g, d); g.restore(); for (const w of [REAR, FRONT]) P('ch4.car.wheel', w, -17 + (d.air || d.fly ? 3.5 : 0), d.wa); g.restore(); g.imageSmoothingEnabled = false;
  }
  function wave(g, d, x, y) {
    const k = Math.min(1, (128 - d.surf) / 16, d.surf / 12), B = d.road + 60, T = y - 2; for (const [c, o, f] of [['#5c3cac', 0, 1], ['#9468e4', 5, .94], ['#c4a0ff', 10, .8]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - 150 * f, B); g.bezierCurveTo(x - 90 * f, B - 10, x - 90 * f, T + o, x - 20, T + o - 2); g.bezierCurveTo(x + 50, T + o - 4, x + 92, T - 20 * k + o, x + 108, T + 4 + o); g.bezierCurveTo(x + 96, T + 6 + o, x + 92, T + 30, x + 122 * f, B); g.fill(); }
    g.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x + 60 + i * 6, T - 4 - Math.sin(i / 9 * 3) * 10 + Math.sin(d.t * .3 + i) * 2, 4.4 - i * .2, 0, 7); g.fill(); }
  }
  function scrap(g, d, q) { // клочок карты, на котором вещь и прилетела
    const y = d.road + 3 - (q.falling || 0), x = q.x + 96, P = []; for (let i = 0; i <= 10; i++) P.push([x - 72 + i * 14.4, y - 4 - hash(q.i + i) * 4]); for (let i = 10; i >= 0; i--) P.push([x - 76 + i * 15, y + 11 + hash(q.i * 3 + i) * 7]);
    g.save(); g.translate(x, y); g.rotate((q.falling || 0) * .004); g.translate(-x, -y); g.beginPath(); for (const [a, b] of P) g.lineTo(a, b); g.closePath(); g.fillStyle = '#f4e2b0'; g.fill(); g.strokeStyle = '#4a2a34'; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke(); g.clip();
    g.fillStyle = '#a8d088'; g.beginPath(); g.ellipse(x - 44, y + 9, 34, 9, 0, 0, 7); g.fill(); g.strokeStyle = '#58b0e8'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 14, y + 20); g.quadraticCurveTo(x + 34, y + 2, x + 80, y + 6); g.stroke(); g.strokeStyle = '#e05048'; g.lineWidth = 1.6; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(x - 74, y + 2); g.lineTo(x + 74, y + 13); g.stroke(); g.setLineDash([]);
    if (q.kind === 'puddle') { g.fillStyle = '#3f9ce8'; g.beginPath(); g.ellipse(x, y + 3, 42, 6, 0, 0, 7); g.fill(); g.fillStyle = '#d8f4ff'; g.beginPath(); g.ellipse(x - 12, y + 1, 14, 1.6, 0, 0, 7); g.fill(); } g.restore();
  }
  function draw(g, s) {
    const d = s.car, vis = d.slots.filter(q => q.x > s.cam - 420 && q.x < s.cam + VW + 40), lf = Art.get('ch4.leaf'), pool = pools(d, vis), wave0 = d.surf > 0, tide = q => wetAt(d, q.x + 96) && !(q.kind === 'puddle' && !q.color), pen = (x, y) => !d.fly && !Paint.at(x, y);
    for (const q of vis) { if (q.fell && (!q.color || q.falling)) scrap(g, d, q); if (q.kind === 'pit' && (!q.color || q.k < .3)) Paint.put(g, Art.get('ch4.pit'), q.x + 96, d.road + 2 + lift(d, q.x + 96) - (q.falling || 0), { s: 1.6, rot: (q.falling || 0) * .01 }, !d.blank); sunk(g, d, pool, () => actor(g, d, q, 0)); }
    magic(g, d, vis); if (d.live) d.live(g, d); mark(g, d); if (wave0) { for (const q of vis) if (tide(q)) water(g, d, q); car(g, d); } else { if (d.air || d.fly) car(g, d); else { shade(g, d); sunk(g, d, pool, () => car(g, d)); } for (const q of vis) if (tide(q)) water(g, d, q); } for (const q of vis) actor(g, d, q, 1);
    for (const p of d.rows) Paint.put(g, lf, p.x, p.y, { rot: p.w }, pen(p.x, p.y));
    if (!d.noLeaves) for (let i = 0; i < 12; i++) { const X = s.cam + ((hash(i) * 560 - (s.cam + (d.laps || 0) * (d.loop0 || 0)) * (.6 + hash(i + 3) * .5) + Math.sin(d.t * .02 + i) * 16) % 520 + 520) % 520 - 20, Y = s.camY + (hash(i + 20) * 290 + d.t * (.35 + hash(i + 8) * .4)) % 290 - 16, p = pen(X, Y); if (Y < d.road - 4 && !(p && d.blank)) Paint.put(g, lf, X, Y, { rot: d.t * .03 * (i % 2 ? 1 : -1) + i, s: .8 + hash(i) * .5 }, p); }
    for (const q of d.shots) { const k = Math.min(1, q.t / 9), x0 = d.x + 26, y0 = d.y - 66; g.fillStyle = HEX[q.c]; g.globalAlpha = q.t > 10 ? (16 - q.t) / 6 : 1; for (let i = 0; i < 6; i++) { const u = clamp(k - i * .07, 0, 1); g.beginPath(); g.arc(lerp(x0, q.x, u), lerp(y0, q.y, u) - Math.sin(u * Math.PI) * 44, 7 - i, 0, 7); g.fill(); } g.globalAlpha = 1; }
    if (d.snow > 0) { g.fillStyle = '#ffffff'; g.globalAlpha = Math.min(1, d.snow / 50, (330 - d.snow) / 30) * .95; for (let i = 0; i < 46; i++) { const x = s.cam + ((hash(i) * 520 + Math.sin(d.t * .02 + i) * 14 - s.cam * .8) % 500 + 500) % 500 - 10, y = s.camY + (hash(i + 60) * 290 + d.t * (.8 + hash(i + 9) * .8)) % 290 - 10; g.beginPath(); g.arc(x, y, 1.3 + hash(i + 4) * 1.6, 0, 7); g.fill(); } g.globalAlpha = 1; }
    if (d.top) d.top(g, d);
  }
  // Вода: всё, что ниже её линии, рисуется бледно, поэтому край краски на листе не мешает
  const surface = (d, q) => { const y0 = d.road + (q.kind === 'deep' && !q.color ? 1 : 5), up = q.wat && q.color === 'blue' ? 20 * ez(q.k) : 0; return x => y0 + lift(d, x) - up * bump(x - q.x, 10, 182) + Math.sin(x * .09 + d.t * .08) * 1.6 - Math.exp(-Math.pow((x - d.x - 60) / 22, 2)) * 4 * Math.min(1, d.v); };
  const span = q => { const e = q.kind === 'deep' && !q.color ? 12 : 33; return [q.x + (q.wat && q.wat !== 'l' ? 0 : e), q.x + SW - (q.wat && q.wat !== 'r' ? 0 : e)]; };
  function pools(d, vis) { const p = new Path2D(); for (const q of vis) { if (!wetAt(d, q.x + 96) || q.wat && q.color && (q.color !== 'blue' || q.mix)) continue; const F = surface(d, q), [a, b] = span(q); p.moveTo(a, d.road + 90); p.lineTo(a, F(a)); for (let x = a; x < b; x += 6) p.lineTo(x, F(x)); p.lineTo(b, F(b)); p.lineTo(b, d.road + 90); p.closePath(); } return p; }
  function sunk(g, d, P, f) { const all = new Path2D(P); all.rect(d.s.cam - 300, d.s.camY - 400, VW + 600, 1200); g.save(); g.clip(all, 'evenodd'); f(); g.restore(); g.save(); g.clip(P); g.globalAlpha = .34; f(); g.restore(); }
  function water(g, d, q) {
    if (q.wat && q.color && (q.color !== 'blue' || q.mix)) return; const F = surface(d, q), [a, b] = span(q), line = () => { g.beginPath(); for (let x = a; x < b; x += 6) g.lineTo(x, F(x)); g.lineTo(b, F(b)); };
    g.save(); if (q.wat && q.color === 'blue') { line(); g.lineTo(b, d.road + 7); g.lineTo(a, d.road + 7); g.fillStyle = 'rgba(63,156,232,.72)'; g.fill(); } g.globalAlpha = q.color && !q.wat ? Math.min(1, q.k * 1.4) : 1; g.strokeStyle = Paint.at((a + b) / 2, d.road - 8) ? '#f0fdff' : '#6a6a78'; g.lineWidth = 2; line(); g.stroke(); g.restore();
  }
  // Куда ляжет следующий мазок
  function mark(g, d) {
    const q = target(d); if (!q || d.stuck || d.s.leaving || d.nomark) return; const y = d.road + lift(d, q.x + 96), p = Math.sin(d.t / 7) * 1.6, x0 = q.x + 10 - p, x1 = q.x + SW - 10 + p, y0 = y - 13 - p, y1 = y + 34 + p, L = 15; g.save(); g.lineCap = 'round'; if (d.s.hint.level) g.translate(Math.sin(d.t * .8) * 1.5, 0);
    for (const [w, c] of [[5, 'rgba(255,253,246,.9)'], [2.2, q.color ? HEX[q.color] : '#3a3648']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); for (const [x, Y, a, b] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { g.moveTo(x + a * L, Y); g.lineTo(x, Y); g.lineTo(x, Y + b * L * .7); } g.stroke(); }
    const learn = d.mixes && !d.blank && d.mixed < 3;
    if (d.mixes && !d.blank && q.color && !q.mix) COL.filter(c => c !== q.color).forEach((c, i) => { // уже лежит + вот эта клавиша = вот что выйдет
      const m = Things.blend(q.color, c), u = Math.min(q.x + 46, d.s.cam + VW - 152) + i * 100, Y = y - 62, dot = (e, cc, r) => { g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(u + e, Y, r + 1.8, 0, 7); g.fill(); g.fillStyle = HEX[cc]; g.beginPath(); g.arc(u + e, Y, r, 0, 7); g.fill(); };
      if (!learn) { dot(-11, q.color, 5); dot(0, c, 5); dot(16, m, 7.5); return; }
      g.fillStyle = 'rgba(255,253,246,.94)'; g.strokeStyle = '#3a3648'; g.lineWidth = 1.4; g.beginPath(); g.roundRect(u - 46, Y - 18, 92, 36, 9); g.fill(); g.stroke(); dot(-34, q.color, 7); dot(32, m, 9); for (const [e, str] of [[-21, '+'], [15, '=']]) text(g, str, u + e, Y - 9, '#3a3648', { size: 14, face: 'russo', align: 'center' });
      key1(g, c, u - 3, Y, .86 + .16 * Math.abs(Math.sin(d.t * .1 + i * 1.57)));
    });
    if (!d.strokes || d.keys || learn && !d.mixed && !q.color) keys(g, q.x + 96, y - 44 - (d.keyUp || 0)); g.restore();
  }
  // Три кнопки: только пока игрок не мазнул
  const ICON = { blue: new Path2D('M12 2C9 8 5 11 5 15.5a7 7 0 0 0 14 0C19 11 15 8 12 2z'), red: new Path2D('M3 9h9V4l9 8-9 8v-5H3z'), yellow: new Path2D('M12 7a5 5 0 1 0 .01 0zM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4z') }; // те же, что на кнопках телефона
  function key1(g, c, x, y, s = 1) {
    const k = keyName(c); g.save(); g.translate(x, y); g.scale(s, s); for (const [R, f] of [[16, '#fffdf6'], [13.5, HEX[c]]]) { g.fillStyle = f; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); } g.strokeStyle = '#3a3648'; g.lineWidth = 1.6; g.stroke();
    g.save(); g.translate(k ? -11 : -9.6, k ? -11.5 : -9.6); g.scale(.8, .8); g.fillStyle = '#fffdf6'; g.fill(ICON[c]); g.restore(); if (k) { g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(9.5, 9.5, 8, 0, 7); g.fill(); g.lineWidth = 1.4; g.stroke(); text(g, k, 9.5, 2.6, '#3a3648', { size: 11, face: 'russo', align: 'center' }); } g.restore();
  }
  function keys(g, x, y) { COL.forEach((c, i) => key1(g, c, x - 42 + i * 42, y + Math.sin(frame / 11 + i) * 2.5)); }
  // Крупный план в углу: Аня за рулём и Никита с картой
  function over(g, s) {
    const d = s.car; if (Core.paused || s.leaving) rev(0); else if (Talk.on) rev(.08); if (d.veil > .02) { g.globalAlpha = d.veil * .5; g.fillStyle = '#eef4ec'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; } if (d.after) d.after(g, d); if (Talk.on ? !d.cornerLow : d.peek <= 0) return;
    const x = 366, y = Talk.on ? 94 : 8 - 76 * (1 - ez(d.peek)), w = 106, h = 60, j = clamp(d.sb, -4, 5) * .7, t = d.t; g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(d.air || d.fly ? Math.sin(t * .09) * .025 : 0); g.translate(-x - w / 2, -y - h / 2); panel(g, x, y, w, h); g.beginPath(); g.rect(x + 3, y + 3, w - 6, h - 6); g.clip(); g.fillStyle = d.sky || '#b8dcf0'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 4; i++) { const u = ((i * 47 - d.x * .9) % 160 + 160) % 160 - 20; g.fillRect(x + u, y + 12 + i * 9, 20, 1.6); }
    g.fillStyle = '#5c6034'; g.fillRect(x, y + h - 9, w, 9); Paint.put(g, Art.anim('scene.drive', t), x + 80, y + h - 1 + j * .8 + d.ha * .5, {}, false); if (!d.stuck) { Paint.put(g, Art.anim('scene.map', t), x + 23, y + 75 + j + clamp(d.hn, -5, 5) * .8, {}, false); if (d.mapUp) Paint.put(g, Art.get('ch4.map'), x + 25, y + h + 1 + j, { s: .52, rot: Math.sin(t * .06) * .04 }, false); } else ['толкает', 'опять толкает', 'привык'][clamp(pushes - 1, 0, 2)].split(' ').forEach((str, i, L) => text(g, str, x + 35, y + 24 + (i - (L.length - 1) / 2) * 13, d.lights ? '#fffdf6' : '#3a3648', { size: 11, align: 'center' })); g.restore();
  }
  // Третья подсказка красит сама, но подсказку не гасит: это ещё не ход игрока. Если снова ждём, поможет ещё раз
  function help(s, f) { const h = { level: s.hint.level, t: s.hint.t }; f(); Object.assign(s.hint, h); s.car.idle = 0; }
  const hooks = { update(s) { update(s); const d = s.car; if (d.step) d.step(d, s); if (d.auto && !d.lock && !d.fly && !d.air && !s.leaving && d.t % 30 === 0) { const q = target(d); if (q && !q.color && d.blobs.length < 3) { d.shots.push({ x: q.x + SW / 2, y: d.road - 8, c: COL[d.strokes % 3], t: 0 }); help(s, () => paint(d, q, COL[d.strokes % 3], { quiet: 1 })); } } if (s.hint.level >= 3 && d.wait) { if (++d.idle > 600) s.def.onHint(3, s); } else d.idle = 0; }, world, draw, over, onHint(l, s) { const d = s.car; if (l === 3 && d.blank) d.auto = 1; if (l === 3) help(s, () => { const q = !d.air && target(d); if (q) paint(d, q, 'yellow'); }); } };
  // Деревья вдоль дороги: раскладка одна и та же при каждом входе
  function plant(d, from, to, ids, gap = 150, sd = 1) { d.props = d.props || []; for (let x = from, i = 0; x < to; i++) { d.props.push({ id: ids[Math.floor(hash(i * 3.7 + sd) * ids.length) % ids.length], x, flip: hash(i + sd * 5) > .5 }); x += gap * (.55 + hash(i * 2.3 + sd) * .9); } return d; }
  return { help, start, update, hooks, plant, toot, height, jump, target, keys, star, lamp, beam, hash, ez, back, lift, ACT, HEX, SW, FRONT, REAR };
})();
