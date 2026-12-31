// Заставка, главы, настройки, управление, титры, сцена после титров и пауза.
//   Title — сцена: goto(Title) заставка, Title.credits() титры и сцена после них. Pause — окно поверх игры, зовёт его ядро.
// Подзаголовок: «Обычный день в трёх красках». Запасные: «Рассказ, который раскрасил всех», «День, который все раскрасили».
const { Title, Pause } = (() => {
  const { S, COL, INK, PAGE, DAYS, rnd, clamp01, ease, canvas, T, width, splat, swipe, sheet, pencil, Hand, okHit, sfx, music, actor, plain, R, poly, line, ball, grad, tree, TREES, bubble, suitcase, hall, DOORX, slothCount, takeTap, onTap } = Book.kit, TAU = Math.PI * 2, SUB = 'Обычный день в трёх красках';
  const wipe = (g, s, x, y, h, k, who = 'anya', o = {}) => { const lay = Hand.lay(s, h, who, o.seed || 2); return Hand.draw(g, s, x, y, h, who, { ...o, lay, len: k >= 1 ? 1e9 : Hand.length(lay) * k }); };

  // ───── Список пунктов: одинаковый в заставке и паузе ─────
  // it: { s, act, off, get, set } — get/set у ползунков (0..1 шагом .1) и переключателей (toggle)
  class List {
    constructor(items, x, y, w, row = 26, h = 9.4) { Object.assign(this, { items, x, y, w, row, h, sel: 0, t: 0 }); }
    move(d) { const n = this.items.length; this.sel = (this.sel + d + n) % n; this.t = 0; sfx('menu'); }
    change(it, d) { if (it.toggle) it.set(it.get() ? 0 : 1); else it.set(Math.round(clamp01(it.get() + d * .1) * 10) / 10); sfx('menu'); }
    update(tap) {
      this.t++; const it = this.items[this.sel]; if (hit.u) return this.move(-1); if (hit.d) return this.move(1); if (it.get && (hit.l || hit.r)) return this.change(it, hit.r ? 1 : -1);
      if (tap) { const i = Math.floor((tap.y - this.y) / this.row); if (tap.x < this.x - 10 || tap.x > this.x + this.w + 10 || i < 0 || i >= this.items.length) return false; this.sel = i; const q = this.items[i]; this.t = 9; if (q.get && !q.toggle) { const b = this.x + this.w - 104; if (tap.x > b - 14) { q.set(clamp01(Math.round((tap.x - b) / 9.4) / 10)); sfx('menu'); } return true; } if (q.get) this.change(q); else { sfx('ok'); q.act(); } return true; }
      if (okHit()) { if (it.get) { if (it.toggle) this.change(it); else return; } else { sfx('ok'); it.act(); } } return undefined;
    }
    draw(g, a = 1) {
      this.items.forEach((it, i) => { const on = i === this.sel, y = this.y + i * this.row, c = DAYS[i % 3], k = ease(clamp01(this.t / 9)), p = clamp01(a * (this.items.length + 1) - i); if (p <= 0) return; g.save(); g.globalAlpha *= p;
        sheet(g, this.x, y + 1.5, this.w, this.row - 4, { rot: (i % 2 ? 1 : -1) * .006 }); if (on) swipe(g, this.x + 5, y + 3.6, this.w - 12, this.row - 8.4, c, k, i + 2); const cy = y + this.row / 2 + this.h * .5 - .4, col = on && k > .5 ? '#ffffff' : INK, lw = on && k > .5;
        const put = (s, x) => { if (lw) Hand.draw(g, s, x, cy, this.h, 'anya', { col: COL[c][0], p: 3.6, seed: i + 2 }); Hand.draw(g, s, x, cy, this.h, 'anya', { col, p: 1.65, seed: i + 2 }); };
        if (!it.get) put(it.s, this.x + (this.w - Hand.width(it.s, this.h)) / 2); else { put(it.s, this.x + 12); const b = this.x + this.w - 104; if (it.toggle) put(it.get() ? 'да' : 'нет', this.x + this.w - 46); else for (let j = 0; j < 10; j++) { const f = j < Math.round(it.get() * 10); g.fillStyle = on ? '#fff' : INK; g.globalAlpha = p * (f ? 1 : .28); g.beginPath(); g.roundRect(b + j * 9.4, cy - 1 - (f ? 4 + j * .9 : 2.4), 6.6, f ? 4 + j * .9 : 2.4, 1); g.fill(); } } g.restore(); });
    }
  }
  const volume = () => { try { Sound.setVolume({ music: Save.opt.music, sfx: Save.opt.sfx }); } catch (e) { /* без звука */ } };
  const setting = (s, k, toggle) => ({ s, toggle, get: () => Save.opt[k], set: v => { Save.opt[k] = v; Save.store(); volume(); } });
  const settings = (back, keys, y = 74) => new List([setting('Музыка', 'music'), setting('Звуки', 'sfx'), setting('Спокойный режим', 'calm', 1), { s: 'Управление', act: keys }, { s: 'Назад', act: back }], 115, y, 250, 30, 9.6);

  // ───── Управление ─────
  function cap(g, s, x, y, c) { const w = Math.max(24, width(s, 13) + 14); g.save(); g.fillStyle = 'rgba(40,30,40,.35)'; g.beginPath(); g.roundRect(x + .5, y + 2.4, w, 21, 5); g.fill(); g.fillStyle = c ? COL[c][1] : '#fffdf6'; g.strokeStyle = c ? COL[c][0] : '#55506a'; g.lineWidth = 1.4; g.beginPath(); g.roundRect(x, y, w, 21, 5); g.fill(); g.stroke(); T(g, s, x + w / 2, y + 15.2, { size: 13, align: 'center', col: c ? '#fff' : INK, line: c ? COL[c][0] : null, lw: 2.4 }); g.restore(); return w + 5; }
  function drawKeys(g) {
    const dev = Core.device, touch = dev === 'touch', pad = dev === 'pad', K = pad ? { mv: ['Стик'], j: ['A'], b: 'X', r: 'B', y: 'Y', up: ['Стик'], p: ['Menu'] } : touch ? { mv: ['Крестовина'], j: ['Белая кнопка'], b: 'Капля', r: 'Стрелка', y: 'Луч', up: ['Вверх, вниз'], p: ['II'] } : { mv: ['←', '→'], j: ['Пробел'], b: 'Z', r: 'X', y: 'C', up: ['↑', '↓'], p: ['Esc'] };
    title(g, 'Управление'); const rows = [['Идти', K.mv], ['Прыгнуть', K.j], ['Красить', [K.b, 'blue'], [K.r, 'red'], [K.y, 'yellow']], ['Красить выше и ниже', K.up, '+ краска'], ['Пауза', K.p]];
    rows.forEach(([s, ...v], i) => { const y = 68 + i * 33; T(g, s, 52, y + 16, { size: 16 }); let x = 250; for (const q of v) { if (typeof q === 'string') { T(g, q, x + 3, y + 15.4, { size: 14 }); continue; } if (DAYS.includes(q[1])) x += cap(g, q[0], x, y, q[1]); else for (const w of q) x += cap(g, w, x, y); } });
    T(g, 'Перекрасить можно всегда. Неправильных цветов нет.', 240, 249, { size: 13, align: 'center', col: '#6d6578' });
  }
  function title(g, s) { const w = Hand.width(s, 14); Hand.draw(g, s, 240 - w / 2, 44, 14, 'anya', { p: 1.7 }); swipe(g, 240 - w / 2, 49, w, 4.4, 'blue', 1, 6); }
  function paper(g, a = 1) { g.save(); g.globalAlpha = a; g.fillStyle = PAGE; g.fillRect(0, 0, 480, 270); g.fillStyle = 'rgba(110,90,70,.12)'; for (let i = 0; i < 150; i++) g.fillRect(rnd(i) * 480, rnd(i + 300) * 270, .8, .7); g.restore(); }

  // ───── Мир заставки ─────
  let A = null; const G = 246, LET = [['А', 146, 'blue'], ['н', 239, 'red'], ['я', 318, 'yellow']], LK = 6.2, LY = 118;
  function letters(g) { // толстые буквы кистью: обводка, заливка, блик
    const all = (w, f, dx = 0, dy = 0) => { for (const [ch, x, c] of LET) { g.strokeStyle = f(c); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; for (const st of Hand.lay(ch, LK * 10, 'title', 1)) { g.beginPath(); st.forEach(([a, b]) => g.lineTo(a + x + dx, b + LY + dy)); g.stroke(); } } };
    all(29, () => '#fff8e6'); all(24.5, () => '#38203a', 0, 1.5); all(19.5, c => COL[c][0], 0, .5); all(15.5, c => COL[c][1], -.6, -1); all(3, c => COL[c][2], -3.6, -5);
  }
  Hand.HANDS.title = { s: 0, j: 0, w: 1, b: 0, p: 1, col: '#000', gap: 0 };
  function world(g) {
    R(g, grad(g, 0, 200, '#3f8fe0', '#8fd0f2', '#ffe9bc', '#ffc890'), 0, 0, 480, 270); ball(g, 432, 40, 22, '#fff6bc', '#ffd348'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(g, '#ffe48a', 3, 432 + Math.cos(a) * 28, 40 + Math.sin(a) * 28, 432 + Math.cos(a) * 36, 40 + Math.sin(a) * 36); }
    for (const [x, y, k] of [[52, 40, 1], [398, 92, .72]]) for (const [a, b, r] of [[-26, 5, 11], [-10, -4, 15], [10, -3, 16], [27, 5, 11], [0, 7, 14]]) ball(g, x + a * k, y + b * k, r * k, '#ffffff', '#c6d8f0');
    for (const [y, a, w, c, d] of [[168, 18, 46, '#8fbce0', '#7dabd4'], [190, 13, 34, '#69b49a', '#58a288']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 270); for (let x = 0; x <= 480; x += 4) g.lineTo(x, y - Math.sin(x / w + y) * a); g.lineTo(480, 270); g.fill(); g.fillStyle = d; for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(rnd(i + y) * 480, y + 14 + rnd(i) * 24, 17, 4, 0, 0, TAU); g.fill(); } }
    for (let i = 0; i < 8; i++) { const x = [6, 34, 116, 142, 350, 378, 448, 474][i]; tree(g, x, 228, 46 + rnd(i + 3) * 32, TREES[i * 3 % 4], i + 4); }
    // дом с тёплыми окнами
    R(g, '#f4cf98', 384, 172, 66, 56); for (let y = 180; y < 228; y += 8) R(g, '#dfae72', 384, y, 66, 1.4); poly(g, '#c44a42', 376, 175, 396, 146, 440, 146, 458, 175); for (let y = 153; y < 174; y += 7) line(g, '#97333a', 1, 396 - (y - 146) * .69, y, 440 + (y - 146) * .62, y); R(g, '#8a5a48', 428, 136, 8, 14); for (const x of [391, 427]) { R(g, '#fff4dc', x - 1.5, 185, 19, 21); R(g, '#ffd45c', x, 187, 16, 17); R(g, '#fff4dc', x + 7.2, 187, 1.6, 17); } R(g, '#3f7a94', 411, 196, 13, 32, 2); ball(g, 421, 212, 1.4, '#ffe070', '#b87820');
    R(g, '#58ac4c', 0, 224, 480, 46); R(g, '#8fdc68', 0, 224, 480, 3.4); g.fillStyle = '#46943f'; for (let i = 0; i < 80; i++) { const x = rnd(i) * 480, y = 232 + rnd(i + 90) * 36; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 6); g.lineTo(x + 4, y); g.fill(); } for (let i = 0; i < 26; i++) { const x = rnd(i + 200) * 480, y = 234 + rnd(i + 50) * 32; ball(g, x, y, 2.4, ['#ffe060', '#ff7c94', '#ffffff', '#7cb4ff'][i % 4], '#c86a4a'); } letters(g);
  }
  const DROPS = [[35, 190, 76, 84, 'blue'], [60, 272, 84, 78, 'red'], [85, 344, 82, 84, 'yellow'], [118, 420, 200, 98, 'blue'], [132, 92, 214, 108, 'red'], [146, 256, 220, 108, 'yellow'], [158, 60, 70, 62, 'yellow'], [168, 440, 80, 62, 'red']], FULL = 176;

  // ───── Заставка ─────
  const M = { mode: 'main', t: 0 }; let list = null;
  const opened = n => n <= Save.data.top || !!Save.data.done, play = (ch, page = 0) => goto(Play, ch, page);
  // Куда ведёт «Продолжить»: самое дальнее место, «Главы» его не сбивают. После финала — только если начали проходить заново: на последней странице продолжать нечего
  const LASTPAGE = () => { const d = typeof Chapters !== 'undefined' && Chapters.get && Chapters.get(5); return d && d.pages.length ? d.pages.length - 1 : 5; };
  function place() { const d = Save.data; if (!Save.has || d.done && d.ch === 5 && d.page >= LASTPAGE()) return null; return !d.done && Array.isArray(d.far) ? d.far : [d.ch, d.page]; }
  function mainList() {
    const it = [], at = place(); if (at) it.push({ s: 'Продолжить', act: () => play(...at) }); it.push({ s: 'Начать', act: () => Save.has ? show('sure') : play(1) }); if (Save.has) it.push({ s: 'Главы', act: () => show('chapters') }); if (Save.data.done || Book.kept()) it.push({ s: 'Книга', act: () => Book.open(() => goto(Title)) }); it.push({ s: 'Настройки', act: () => show('settings') });
    const row = it.length > 4 ? 19.5 : it.length > 3 ? 23 : 27; return new List(it, 196, 262 - it.length * row, 150, row, row > 25 ? 9.6 : row > 20 ? 8.4 : 7.4);
  }
  function show(mode, from) {
    M.mode = mode; M.mt = 0; if (mode === 'main') list = mainList(); if (mode === 'settings') list = settings(() => show('main'), () => show('keys')); if (mode === 'keys') list = new List([], 0, 0, 0); M.from = from;
    if (mode === 'sure') list = new List([{ s: 'Нет, оставить', act: () => show('main') }, { s: 'Да, с чистого листа', act: () => { Book.keep(); Save.reset(); play(1); } }], 125, 158, 230, 34, 10);
    if (mode === 'chapters') { M.sel = Math.max(0, Math.min(4, Save.data.done ? 0 : Save.data.ch - 1)); M.thumbs = M.thumbs || []; }
  }
  function bakeTitle() {
    if (A) return []; const q = {}; return [() => { q.back = Sketch.art(canvas(480, 270, world), { px: 2, ax: 0, ay: 0, solid: 1, light: .1, hatch: .75, seed: 5 }); }, () => { const p = Art.crop('anya', 'paint', 3); q.anya = { w: p.col.width, h: p.col.height, ax: p.ax, ay: p.ay, col: p.col, ink: [] }; q.idle = plain('anya', 'joy0', { k: 2 }); },
      () => { q.cat = actor('cat', 'sit0', { k: 2, boil: 2 }); q.catN = plain('cat', 'sit0', { k: 2, flip: 1 }); q.catB = plain('cat', 'blink', { k: 2, flip: 1 }); q.catH = plain('cat', 'happy', { k: 2, flip: 1 }); }, () => { q.sw = {}; for (const c of DAYS) q.sw[c] = [0, 1, 2].map(i => plain('anya', 'swing.' + c + i, { k: 2 })); q.sit = ['look0', 'look1', 'laugh0', 'laugh1'].map(f => plain('alina', 'sit.' + f, { k: 2, flip: 1 })); }, () => { q.dog = actor('dog', 'sit0', { k: 2, boil: 2 }); q.dogN = plain('dog', 'sit0', { k: 2, flip: 1 }); q.dogH = plain('dog', 'happy', { k: 2, flip: 1 }); A = q; }];
  }
  // Первый экран: браузер не даёт звука до нажатия, поэтому музыка и краски ждут его вместе. Esc и Shift звука не разрешают; касание — на отпускании, как велит iOS
  let any = false; const anyKey = e => { if (M.mode !== 'press' || e.type === 'keydown' && /^(Escape|Shift|Control|Alt|Meta|CapsLock|Tab|Fn|OS)/.test(e.key)) return; any = true; Sound.init(); };
  for (const n of ['keydown', 'pointerup']) addEventListener(n, anyKey);
  const curtain = () => { M.t = 0; tapClear(); show('main'); music('title', { pencil: 1, blue: 0, red: 0, yellow: 0 }); };
  function enter(what) {
    tapClear(); if (what === 'credits') { M.mode = 'credits'; M.t = 0; M.mt = 0; Paint.reset(); return bakeEnd(); }
    M.t = 0; M.extra = 0; M.catK = M.dogK = M.catT = M.dogT = 0; Paint.reset(); volume(); if (what === 'press') { any = false; show('press'); } else curtain(); M.lay = { pencil: 1, blue: 0, red: 0, yellow: 0 }; return bakeTitle();
  }
  const tapClear = () => takeTap(), tip = () => [128, 172];
  function dropPaint([, x, y, r, col], i) { Paint.blob(x, y, r, col, { kind: i < 3 && !Save.opt.calm ? 'splash' : '', s: 90 + i * 17, t: 46 }); if (i < 3) sfx('brush', col); M.lay[col] = 1; music('title', M.lay); }
  function finish() { DROPS.forEach((d, i) => { if (d[0] >= M.t) { Paint.blob(d[1], d[2], d[3], d[4], { s: 90 + i * 17, t: 24 }); M.lay[d[4]] = 1; } }); sfx('splash'); music('title', M.lay); M.t = FULL; M.catK = M.dogK = 1; M.subK = 1; }
  function update() {
    const t = takeTap(); M.mt = (M.mt || 0) + 1; if (M.mode === 'credits' || M.mode === 'after' || M.mode === 'last') return endUpdate(t);
    if (M.mode === 'press') { if (any || Core.device !== 'touch' && (okHit() || hit.l || hit.r || hit.u || hit.d)) { any = false; sfx('ok'); curtain(); } return; }
    if (M.t < FULL) { if (M.t > 8 && (okHit() || t || hit.u || hit.d)) { finish(); list.t = 0; return; } M.t++; DROPS.forEach((d, i) => { if (M.t === d[0]) dropPaint(d, i); }); } else M.t++;
    if (M.t > 128) M.dogK = Math.min(1, M.dogK + 1 / 36); if (M.t > 100) M.catK = Math.min(1, M.catK + 1 / 36); if (M.catK >= 1) M.catT++; if (M.dogK >= 1) M.dogT++; if (M.t === 146 && M.mode === 'main') sfx('purr'); if (M.t < 140) return;
    if (M.mode === 'main') { if (list.update(t) === false && t && M.extra < 24) { M.extra++; const c = DAYS[M.extra % 3]; Paint.blob(t.x, t.y, 34 + rnd(M.extra) * 16, c, { t: 34 }); sfx('brush', c); } return; } // ткни в лист: клякса
    if (hit.esc) { sfx('menu'); show(M.mode === 'keys' ? 'settings' : 'main'); return; }
    if (M.mode === 'keys') { if (M.mt > 6 && (okHit() || t)) { sfx('ok'); show('settings'); } return; } if (M.mode === 'chapters') return chapters(t); list.update(t);
  }
  const card = i => ({ x: 14 + (i % 3) * 154 + (i > 2 ? 77 : 0), y: 58 + (i > 2 ? 100 : 0), w: 144, h: 92 });
  function chapters(t) {
    const n = M.mt - 3; if (n >= 0 && n < 5 && opened(n + 1)) M.thumbs[n] = Book.thumb(n + 1); let go = okHit(); const old = M.sel; if (hit.l) M.sel = (M.sel + 4) % 5; if (hit.r) M.sel = (M.sel + 1) % 5; if (hit.d && M.sel < 3) M.sel = Math.min(4, M.sel + 3); if (hit.u && M.sel > 2) M.sel -= 3;
    if (t) { go = false; for (let i = 0; i < 5; i++) { const b = card(i); if (t.x > b.x && t.x < b.x + b.w && t.y > b.y && t.y < b.y + b.h) { M.sel = i; go = true; } } if (!go && t.x < 90 && t.y < 56) { sfx('ok'); show('main'); return; } } if (old !== M.sel) sfx('menu'); if (go && M.mt > 6) { if (opened(M.sel + 1)) { sfx('ok'); play(M.sel + 1); } else sfx('wrong'); }
  }
  function draw() {
    const g = c; if (M.mode === 'credits' || M.mode === 'after' || M.mode === 'last') return endDraw(g);
    Paint.frame(g, 0, 0, (q, ink) => Paint.put(q, A.back, 0, 0, {}, ink)); g.imageSmoothingEnabled = false; const t = M.t;
    if (M.mode === 'main' || M.mode === 'press') {
      // Раскрасились: подпрыгнули и обернулись к Ане
      const pet = (key, a, k, n, x, y, o, now) => { if (k < 1) A[key] = Paint.morph(g, a, plainOf(a), ease(k), x, y, { ...o, q: A[key] }); else Paint.put(g, n < 7 ? plainOf(a) : now, x, y - (n < 14 ? Math.sin(n / 14 * Math.PI) * 7 : 0), {}, false); };
      pet('cq', A.cat, M.catK, M.catT, 269, 69, { inkA: 1, c: 'red', seed: 8 }, t > FULL + 60 && t % 300 > 288 ? A.catB : t % 900 > 760 ? A.catH : A.catN); pet('dq', A.dog, M.dogK, M.dogT, 396, G + 8, { inkA: 1, c: 'blue', seed: 12 }, t % 420 > 250 || M.dogT < 70 ? A.dogH : A.dogN);
      if (Save.data.done && t > 60) { g.save(); g.globalAlpha = clamp01((t - 60) / 30); suitcase(g, 158, G + 14); Paint.put(g, A.sit[(t % 520 > 400 ? 2 : 0) + Math.floor(t / 40) % 2], 158, G + 34, {}, false); g.restore(); } // день прожит: Алина рядом, на своём чемодане
      if (M.mode === 'press') { // карандашный лист ждёт
        Paint.put(g, A.anya, 74, G + 12 + Math.round(Math.sin(M.mt / 34) * .6), {}, false); const s = Core.device === 'touch' ? 'Коснись экрана' : 'Нажми любую кнопку', w = Hand.width(s, 11.4), up = Math.sin(M.mt / 22) * 1.6;
        sheet(g, 256 - w / 2 - 11, 158 + up, w + 22, 28, { rot: -.008 }); Hand.draw(g, s, 256 - w / 2, 177.5 + up, 11.4, 'anya', { p: 2 }); return;
      }
      const next = DROPS.find(d => d[0] >= t && d[0] - t < 16), up = next ? -Math.sin((16 - next[0] + t) / 16 * Math.PI) * 5 : Math.sin(t / 34) * .6, sw = DROPS.slice(0, 3).find(d => t >= d[0] - 12 && t < d[0] + 9); if (sw) { const n = t - sw[0]; Paint.put(g, A.sw[sw[4]][n < -5 ? 0 : n < 1 ? 1 : 2], 74, G + 12, {}, false); } else Paint.put(g, A.anya, 74, G + 12 + Math.round(up), { rot: next ? -.035 * Math.sin((16 - next[0] + t) / 16 * Math.PI) : 0 }, false);
      if (next) { const k = 1 - (next[0] - t) / 16, [x, y] = tip(); for (let i = 0; i < 4; i++) { const q = clamp01(k - i * .07); splat(g, x + (next[1] - x) * q, y + (next[2] - y) * q - Math.sin(q * Math.PI) * 40, 5.4 - i, next[4], i); } }
      const k = t >= FULL ? 1 : clamp01((t - 112) / 60); if (k > 0) { const h = Save.data.done ? 7.6 : 9.4, w = Hand.width(SUB, h), x = (Save.data.done ? 324 : 272) - w / 2; /* с Алиной подзаголовок подвинулся */ g.save(); g.globalAlpha = clamp01(k * 4); sheet(g, x - 10, 141, w + 20, 20, { rot: -.008 }); g.restore(); const r = wipe(g, SUB, x, 155, h, k, 'anya', { p: 1.5 }); if (k < 1 && r.tip) pencil(g, r.tip[0], r.tip[1], .7, .6); }
      list.draw(g, clamp01((t - 140) / 34)); return;
    }
    paper(g, .93); if (M.mode === 'keys') { drawKeys(g); return; } if (M.mode === 'settings') { title(g, 'Настройки'); list.draw(g); T(g, 'Спокойный режим: без тряски и резких вспышек', 240, 244, { size: 12.5, align: 'center', col: '#6d6578' }); return; }
    if (M.mode === 'sure') { title(g, 'Начать заново?'); const safe = Save.data.done || Book.kept(); T(g, 'Все выбранные цвета сотрутся,', 240, 96, { size: 17, align: 'center' }); T(g, safe ? 'а прожитая книга с письмом останется.' : 'и книга станет другой.', 240, 118, { size: 17, align: 'center' }); list.draw(g); return; }
    title(g, 'Главы'); Hand.draw(g, '« назад', 16, 32, 7.4, 'anya', { p: 1.5 });
    for (let i = 0; i < 5; i++) { const b = card(i), on = M.sel === i, ok = opened(i + 1), dy = on ? -2 : 0; if (on) splat(g, b.x + b.w / 2, b.y + b.h / 2 + dy, 57, DAYS[i % 3], i + 2, 1.5); sheet(g, b.x + 3, b.y + 2 + dy, b.w - 6, b.h - 4, { rot: (i % 2 ? 1 : -1) * .009 }); if (ok && M.thumbs[i]) { g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.beginPath(); g.rect(b.x + 9, b.y + 8 + dy, b.w - 18, 60); g.clip(); g.drawImage(M.thumbs[i], b.x + 9, b.y + 8 + dy - 24, b.w - 18, (b.w - 18) * 152 / 204); g.restore(); } else if (!ok) { g.save(); g.globalAlpha = .4; pencil(g, b.x + 62, b.y + 56, .8, .7); g.restore(); }
      T(g, ok ? i + 1 + '. ' + Book.DAY[i].name : 'Ещё не написано', b.x + b.w / 2, b.y + 82 + dy, { size: 13, align: 'center', col: ok ? INK : '#948b99' }); }
  }
  const flat = new WeakMap(), plainOf = a => { let q = flat.get(a); if (!q) flat.set(a, q = { ...a, ink: [] }); return q; };

  // ───── Титры и сцена после титров ─────
  let E = null; const DW = 480, DH = 270;
  const CRED = [['Идея и повод', 'Никита'], ['Краски и все решения', 'Аня'], ['Дорога, чай и враньё', 'Алина'], ['Хозяин всего', 'Кот'], ['Всем рад', 'Пёс'], ['Скоро подойдут', 'Ленивцы'], ['Последнее слово', 'Преподавательница']];
  // Сумрак по краям и тёплый свет лампы над дверью. Сама прихожая общая с 5.6: Book.kit.hall
  function lampLight(g) {
    let q = g.createRadialGradient(357, 60, 4, 357, 60, 110); q.addColorStop(0, 'rgba(255,240,180,.42)'); q.addColorStop(.4, 'rgba(255,226,150,.14)'); q.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = q; g.fillRect(0, 0, 480, 270);
    q = g.createRadialGradient(260, 170, 150, 260, 170, 310); q.addColorStop(0, 'rgba(84,32,72,0)'); q.addColorStop(1, 'rgba(84,32,72,.3)'); g.fillStyle = q; g.fillRect(0, 0, 480, 270);
  }
  // Кто где уснул: места по порядку, первые три самые смешные
  const BEDS = [[268, 66], [444, 86], [424, 222], [36, 262], [226, 266], [216, 66], [68, 58], [300, 264], [90, 257], [174, 267]];
  function bakeEnd() {
    if (E) return []; const q = {}; const flatArt = f => ({ w: DW, h: DH, ax: 0, ay: 0, col: canvas(DW, DH, f), ink: [] }), big = (s, f, o) => plain(s, f, { k: 2, ...o });
    return [() => { q.shut = flatArt(g => { g.imageSmoothingEnabled = false; hall(g, false); Paint.put(g, Art.get('ch5.garland.on'), 240, 4, {}, false); }); q.open = flatArt(g => { g.imageSmoothingEnabled = false; hall(g, true); Paint.put(g, Art.get('ch5.garland.on'), 240, 4, {}, false); }); }, () => { q.light = flatArt(lampLight); q.trio = [big('scene', 'trio0'), big('scene', 'trio1')]; q.item = plain('items', 'coat', { k: 1.4 }); }, () => { q.nik = big('nik', 'idle0'); q.anya = big('anya', 'idle0'); q.chief = big('chief', 'idle0', { flip: 1 }); q.chiefC = [0, 1].map(i => big('chief', 'coat' + i, { flip: 1 })); },
      () => { q.cat = [0, 1, 2, 3, 4, 5].map(i => big('cat', 'walk' + i)); q.catS = [big('cat', 'sit0'), big('cat', 'sit1')]; q.catB = big('cat', 'blink'); q.dog = big('dog', 'happy', { flip: 1 }); q.dog1 = big('dog', 'sit0', { flip: 1 }); q.sl = [0, 1].map(i => plain('sloth', 'sleep0', { k: 1.5, flip: i })); q.minis = [plain('nik', 'win', { k: 1 }), plain('anya', 'joy0', { k: 1 }), plain('alina', 'kiss0', { k: 1 }), plain('cat', 'sit0', { k: 1.5 }), plain('dog', 'happy', { k: 1.4 }), plain('sloth', 'sleep0', { k: 1.4 }), plain('prof', 'idle0', { k: 1, flip: 1 })]; E = q; }];
  }
  function lunch(g, x, y) { R(g, '#38203a', x - 15, y - 17, 30, 18, 3); R(g, '#bfe2f4', x - 13.5, y - 11, 27, 10.6, 2); R(g, '#f4c040', x - 11, y - 8, 22, 6, 2); for (const a of [-6, 1, 7]) ball(g, x + a, y - 7, 3, '#b0623a', '#74341e'); R(g, '#e8506a', x - 15, y - 17, 30, 5.4, 2); R(g, '#ff9caa', x - 13, y - 16, 26, 1.4); }
  function endUpdate(t) {
    M.t++; const go = okHit() || t;
    if (M.mode === 'credits') { if (M.t % 62 === 20 && M.t < 62 * 7) sfx('brush', DAYS[Math.floor(M.t / 62) % 3]); if (go && M.t > 30) { if (M.t < 62 * 7 + 40) M.t = 62 * 7 + 40; else after(); } else if (M.t > 62 * 7 + 420) after(); return; }
    if (M.mode === 'after') { // шаги: звонок → Никита → дверь, Начальница → шуба и контейнер → финал
      if (M.step === 0 && M.t === 50) sfx('doorbell'); if (M.step === 0 && M.t === 110) { M.step = 1; Talk.say([['nik', 'Вот это точно сам!', { mood: 'proud' }]], () => { M.step = 2; M.t = 0; }); }
      if (M.step === 2 && M.t === 16) sfx('page'); if (M.step === 2 && M.t === 64) { M.step = 3; Talk.say([['chief', 'Пять минуточек прошло.', { mood: 'smile' }]], () => { M.step = 4; M.t = 0; }); }
      if (M.step === 4 && M.t === 70) { M.step = 5; Talk.say([['chief', 'Это взятка?', { mood: 'sly' }], ['anya', 'Это спагетти.'], ['chief', 'Тогда в двух экземплярах.', { pause: 40, mood: 'smile' }]], () => { M.step = 6; M.t = 0; }); } if (M.step === 6 && M.t === 40) { sfx('page'); M.mode = 'last'; M.t = 0; } return; }
    if (M.t === 130) sfx('envy'); if (M.t === 170) sfx('purr'); if (go && M.t > 150) goto(Title);
  }
  function after() { M.mode = 'after'; M.t = 0; M.step = 0; Paint.reset(); music(null); }
  function endDraw(g) {
    const P = (a, x, y, o) => Paint.put(g, a, x, y, o || {}, false); g.imageSmoothingEnabled = false;
    if (M.mode === 'credits') { paper(g); Hand.draw(g, 'Аня', 240 - Hand.width('Аня', 15) / 2, 40, 15, 'anya', { p: 2 }); T(g, SUB, 240, 60, { size: 13, align: 'center', col: '#6d6578' }); CRED.forEach(([a, b], i) => { const k = clamp01((M.t - 20 - i * 62) / 24); if (k <= 0) return; const y = 88 + i * 26, w = Hand.width(b, 11); swipe(g, 252, y - 15, w + 12, 20, DAYS[i % 3], ease(k), i + 3); T(g, a, 236, y, { size: 13, align: 'right', a: k }); g.save(); g.globalAlpha = k; Hand.draw(g, b, 258, y, 11, 'anya', { col: COL[DAYS[i % 3]][0], p: 3.6 }); Hand.draw(g, b, 258, y, 11, 'anya', { col: '#fff', p: 1.7 }); if (E.minis[i]) { const b = Math.sin((M.t + i * 9) / 31 * Math.PI), [mx, my] = [[31, 126], [446, 98], [40, 204], [446, 146], [62, 262], [394, 216], [446, 224]][i]; P(E.minis[i], mx, my - Math.abs(b) * 2, { rot: b * .055 }); } /* качаются в такт титрам, 116 ударов в минуту */ g.restore(); }); if (M.t > 62 * 7 + 40) Book.kit.arrow(g, 240, 262, 1, .5 + .4 * Math.sin(M.t / 12)); return; }
    if (M.mode === 'after') {
      const s = M.step, open = s > 2 || s === 2 && M.t > 16, k4 = s < 4 ? 0 : s === 4 ? ease(clamp01((M.t - 10) / 50)) : 1; P(open ? E.open : E.shut, 0, 0); if (s === 0 && M.t > 50 && M.t < 90) for (const r of [8, 14, 20]) { g.strokeStyle = 'rgba(216,60,80,.8)'; g.lineWidth = 1.8; g.beginPath(); g.arc(DOORX + 48, 140, r, -2.4, -.7); g.stroke(); }
      if (open) P(k4 > 0 ? E.chief : E.chiefC[Math.floor(M.t / 40) % 2], DOORX + 4 + (s === 2 ? (1 - ease(clamp01((M.t - 16) / 30))) * 40 : 0), 244, {}); P(E.nik, 108, 250); P(E.anya, 204, 252); if (open) { const cx = 324 + (236 - 324) * k4, cy = 226 - Math.sin(k4 * Math.PI) * 26; if (k4 > 0) P(E.item, cx, cy); if (s >= 4) lunch(g, 236 + (322 - 236) * k4, 200 - Math.sin(k4 * Math.PI) * 60); } P(E.light, 0, 0); return;
    }
    // последний кадр
    const n = Math.min(10, slothCount()), nap = i => P(E.sl[i % 2], ...BEDS[i]), walk = clamp01((M.t - 20) / 110), shade = (x, y, w) => { g.fillStyle = 'rgba(80,28,50,.28)'; g.beginPath(); g.ellipse(x, y, w, w * .1, 0, 0, TAU); g.fill(); };
    P(E.shut, 0, 0); shade(424, 256, 26); suitcase(g, 424, 256); shade(244, 239, 82); P(walk < 1 ? E.cat[Math.floor(M.t / 7) % 6] : M.t % 190 > 182 ? E.catB : E.catS[Math.floor(M.t / 32) % 2], 62 + walk * 68, 237); P(E.trio[Math.floor(M.t / 40) % 2], 240, 240); shade(362, 257, 26); P(M.t % 260 > 196 ? E.dog1 : E.dog, 362, 258); for (let i = 0; i < n; i++) nap(i); P(E.light, 0, 0);
    if (M.t > 130) { const k = clamp01((M.t - 130) / 12), s = 1 + (1 - k) * .8; g.save(); g.translate(92, 180 - Math.min(10, (M.t - 130) / 8)); g.scale(s, s); g.globalAlpha = k; T(g, 'ЗАВИСТЬ +50', 0, 0, { size: 15.5, font: 'russo', align: 'center', col: '#ffd84a', line: '#5a1c3c', lw: 4 }); g.restore(); } if (M.t > 200) { sheet(g, 420, 12, 48, 20); Hand.draw(g, 'Конец', 444 - Hand.width('Конец', 7) / 2, 26, 7, 'anya', { p: 1.5 }); }
  }
  const Title = { id: 'title', enter, update, draw, tap: onTap, get pausable() { return M.mode === 'credits' || M.mode === 'after' || M.mode === 'last'; }, credits: () => { goto(Title, 'credits'); music('credits', { pencil: 1, blue: 1, red: 1, yellow: 1 }); }, after, show, SUB, state: () => ({ mode: M.mode, t: M.t, step: M.step, sel: M.mode === 'chapters' ? M.sel : list && list.sel, items: list && list.items.map(i => i.s) }) };

  // ───── Пауза ─────
  const Q = { mode: 'main' }; let pl = null;
  const pauseMain = () => { Q.mode = 'main'; try { Sound.setVolume({ music: 0 }); } catch (e) { /* без звука */ } // ползунок в настройках даёт послушать музыку, здесь снова тихо
    const it = [{ s: 'Дальше', act: () => Core.resume() }]; if (scene && scene.id === 'play') it.push({ s: 'Перерисовать страницу', act: () => Play.restart ? Play.restart() : goto(Play, Save.data.ch, Save.data.page) }); if (skippable()) it.push({ s: 'Пропустить письмо', act: askSkip }); it.push({ s: 'Настройки', act: () => { Q.mode = 'settings'; pl = settings(pauseMain, () => { Q.mode = 'keys'; Q.t = 0; }); } }, { s: 'В меню', act: () => goto(Title) }); pl = new List(it, 125, 72, 230, 32, 10); };
  const skippable = () => scene === Book && Book.Letter.skippable(); // письмо пропускают только отсюда и со второго раза
  const askSkip = () => { Q.mode = 'skip'; pl = new List([{ s: 'Нет, читать дальше', act: () => Core.resume() }, { s: 'Да, пропустить', act: () => { Core.resume(); Book.Letter.skip(); } }], 125, 158, 230, 34, 10); };
  const found = () => { const ch = Play.s && Play.s.ch || Save.data.ch, f = o => Object.keys(o || {}).filter(k => k.startsWith('ch' + ch + '.')).length; return [f(Save.data.notes), f(Save.data.sloths)]; };
  const Pause = {
    open() { takeTap(); Q.t = 0; pauseMain(); }, tap: onTap,
    update() { const t = takeTap(); Q.t++; if (hit.esc) { sfx('menu'); if (Q.mode === 'main') Core.resume(); else pauseMain(); return; } if (Q.mode === 'keys') { if (Q.t > 6 && (okHit() || t)) pauseMain(); return; } pl.update(t); },
    draw(g) { g.save(); g.fillStyle = 'rgba(40,30,52,.45)'; g.fillRect(0, 0, 480, 270); sheet(g, 26, 8, 428, 254, { rot: -.004 }); if (Q.mode === 'keys') drawKeys(g); else { title(g, { main: 'Пауза', skip: 'Пропустить письмо?' }[Q.mode] || 'Настройки'); pl.draw(g); if (Q.mode === 'skip') { T(g, 'Оно ещё не дописано.', 240, 96, { size: 17, align: 'center' }); T(g, 'Перечитать можно в конце книги.', 240, 118, { size: 17, align: 'center' }); } if (Q.mode === 'main' && skippable()) T(g, 'Письмо подождёт.', 240, 240, { size: 13, align: 'center', col: '#6d6578' }); if (Q.mode === 'main' && scene.id === 'play') { const [a, b] = found(); T(g, 'Страницы рассказа: ' + Math.min(3, a) + ' из 3', 240, 224, { size: 13, align: 'center', col: '#6d6578' }); T(g, 'Ленивцы: ' + Math.min(2, b) + ' из 2', 240, 241, { size: 13, align: 'center', col: '#6d6578' }); /* двумя строками: между сенсорными кнопками */ } } g.restore(); },
    state: () => ({ mode: Q.mode, sel: pl && pl.sel }),
  };
  return { Title, Pause };
})();
