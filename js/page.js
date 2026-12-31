// Страница: сборка (P), камера, выход, подсказки, частицы. Play — единственная игровая сцена.
//   Chapters.add(n, { title, song, art, pages: [{ id, w, h, start, mix, build(P), update(s), draw(c, s), over(c, s), world(g, s, ink), onMiss, onPaint, onHint, need, help, routes… }] })
//   P и s — один и тот же объект. P.back .art .ground .pit .safe .sloth .note .zone .exit .boss возвращают P; thing и paper — предмет; solid — поверхность.
const Chapters = (() => {
  const list = new Map();
  return { add(n, d) { d.n = n; d.pages = d.pages || []; list.set(n, d); }, get: n => list.get(n), get list() { return [...list.values()].sort((a, b) => a.n - b.n); },
    find(id) { for (const d of list.values()) { const i = d.pages.findIndex(p => p.id === String(id)); if (i >= 0) return [d.n, i]; } return null; } };
})();

const Page = (() => {
  // --- Запасные поверхности ядра: пока у главы нет своих ('chN.ground', 'chN.plank', 'chN.pit') ---
  const canv = (w, h, f) => { const k = Sketch.mk(w * 2, h * 2), g = k.getContext('2d'); g.scale(2, 2); f(g); return k; };
  Art.add('core.ground', () => Sketch.art(canv(256, 60, g => { g.fillStyle = '#b87a4c'; g.fillRect(0, 0, 256, 60); g.fillStyle = '#e0a468'; g.fillRect(0, 0, 256, 4); g.fillStyle = '#8a5436'; for (let y = 14; y < 60; y += 13) { g.fillRect(0, y, 256, 2); for (let x = (y * 7) % 64; x < 256; x += 64) g.fillRect(x, y, 2, 13); } }), { px: 2, wrap: 1 }));
  Art.add('core.plank', () => Sketch.art(canv(64, 14, g => { g.fillStyle = '#b87848'; g.fillRect(0, 0, 64, 14); g.fillStyle = '#e8b070'; g.fillRect(0, 0, 64, 4); g.fillStyle = '#7c4a34'; g.fillRect(0, 12, 64, 2); g.fillRect(31, 5, 2, 7); }), { px: 2, wrap: 1 }));
  Art.add('core.pit', () => Sketch.art(canv(64, 60, g => { const q = g.createLinearGradient(0, 0, 0, 60); q.addColorStop(0, '#84705f'); q.addColorStop(.3, '#59464a'); q.addColorStop(1, '#2c2233'); g.fillStyle = q; g.fillRect(0, 0, 64, 60); }), { px: 2, wrap: 1, solid: 1 }));

  const PAIR = { green: ['blue', 'yellow'], orange: ['red', 'yellow'], violet: ['blue', 'red'] };
  function make(ch, idx) {
    const def = Chapters.get(ch).pages[idx], own = n => { const id = 'ch' + ch + '.' + n; return Art.has(id) ? id : 'core.' + n; };
    const s = {
      ch, idx, def, id: def.id, w: def.w || 960, h: def.h || 270, mix: def.mix || [], fade: def.fade || 0, t: 0, slow: 1, layers: null, hero: true, lock: false, leaving: null,
      things: [], solids: [], water: [], anya: Anya, cam: 0, camY: 0, lead: 60, backs: [], decor: [], floors: [], pits: [], drawn: [], zones: [], safes: [], picks: [], exits: [], parts: [], painted: {}, seenAt: {}, fails: 0, hint: { t: 0, level: 0 }, lastColor: '', helper: null,
      // --- Сборка ---
      back(id, f = 0, y = 0) { s.backs.push({ id, f, y }); return s; },
      art(id, x, y, o = {}) { s.decor.push({ id, x, y, o }); return s; }, // неподвижная картинка мира: и карандаш, и цвет
      ground(x, y, w, art) { s.floors.push({ x, y, w, art: art || own('ground') }); return s; },
      pit(x, w = 48) { s.pits.push({ x, w }); return s; },
      solid(x, y, w, h, art, o = {}) { const q = { x, y, w, h, ...o, fixed: 1 }; if (art !== null) q.art = art || own('plank'); s.solids.push(q); s.drawn.push(q); return q; }, // art: null — невидимая
      thing: (kind, id, x, y, p = {}) => Things.make(s, kind, id, x, y, p),
      paper: (id, x, y, w = 64, h = 10, p = {}) => Things.paper(s, id, x, y, w, h, p),
      safe(x, y) { s.safes.push({ x, y }); return s; },
      zone(x, y, w, f) { s.zones.push({ x, y, w, f }); return s; },
      sloth(x, y) { if (!Save.data.sloths[Save.pick('sloths', s.id)]) s.picks.push({ kind: 'sloths', x, y }); return s; },
      note(x, y) { if (!Save.data.notes[Save.pick('notes', s.id)]) s.picks.push({ kind: 'notes', x, y }); return s; },
      exit(x, y, ok, to) { s.exits.push({ x, y, ok, to }); return s; },
      boss(id, x, y) { s.boss = Boss.make(s, id, x, y); return s; },
      // --- Для предметов и глав ---
      find: id => s.things.find(o => o.id === id) || null,
      emit: (o, sig, r, x) => Things.emit(s, o, sig, r, x), push: (b, vx, vy) => Things.push(s, b, vx, vy),
      spawn: (kind, x, y, p = {}) => Things.make(s, kind, p.id || null, x, y, p),
      bark: (o, str, who) => Talk.bark(who || (WHO[o.kind] ? o.kind : 'me'), str, { get x() { return o.x; }, get y() { return Things.box(o).y; } }),
      // Кино: наезд к k (1…2.5) вокруг мировой точки за n тиков и держим; zoom(1, 0, 0, n) — назад. Идёт и во время диалога
      zoom(k, x, y, n = 40) { k = clamp(k, 1, 2.5); const [a, u, v] = Play.view(s); s.zm = { a, u, v, k, x: k > 1 ? x : u, y: k > 1 ? y : v, f: frame, n: Math.max(1, n) }; if (a === 1 && k > 1) { s.zm.u = x; s.zm.v = y; } Play.lens(); return s; },
      letterbox(on = true) { s.bars = { from: Play.bars(s), to: on ? 1 : 0, f: frame }; return s; },
      shake: n => Play.shake(n), freeze: n => Play.freeze(n), fx: (x, y, o) => burst(s, x, y, o),
      walk(x, then) { s.auto = { x, then }; s.lock = true; }, // Аня идёт сама; потом управление возвращается
      progress() { s.hint.t = 0; s.hint.level = 0; s.fails = 0; s.slow = 1; for (const o of s.things) o.itch = 0; },
      onPaint(o, color, from) { s.painted[color] = 1; s.lastColor = color; if (s.boss) Boss.paint(s, o, color); if (def.onPaint) def.onPaint(o, color, s, from); },
      onMix(o, m) { for (const k of PAIR[m] || []) s.painted[k] = 1; s.progress(); if (def.onMix) def.onMix(o, m, s); },
      onSmash(q, o) { const i = s.drawn.indexOf(q); if (i >= 0) s.drawn.splice(i, 1); if (def.onSmash) def.onSmash(q, o, s); },
    };
    return s;
  }
  // Земля минус ямы → твёрдые куски
  function settle(s) {
    for (const f of s.floors) {
      let x = f.x; const end = f.x + f.w, put = (a, z) => { if (z - a > 1) { const q = { x: a, y: f.y, w: z - a, h: Math.max(60, s.h - f.y + 60), fixed: 1, ground: 1, art: f.art }; s.solids.push(q); s.drawn.push(q); } };
      for (const p of s.pits.filter(p => p.x < end && p.x + p.w > f.x && p.y === undefined).sort((a, b) => a.x - b.x)) { put(x, p.x); p.y = f.y; x = p.x + p.w; } put(x, end);
    }
  }
  // Верх земли под точкой: куда ставить Аню
  function top(s, x, y = -1e9) { let f = 1e9; for (const q of s.solids) if (q.fixed && !q.climb && x >= q.x && x <= q.x + q.w && q.y >= y - 2 && q.y < f && (q.ground || !q.one)) f = q.y; return f < 1e9 ? f : null; }

  // Яма — дыра в листе: рваные края бумаги, под ними темнота стола
  const jag = (n, i) => { const v = Math.sin(n * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };
  function torn(g, p, x, y) {
    const side = (x0, d, k, deep, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x0 - d * .5, y + 1); for (let i = 0; i <= 12; i++) g.lineTo(x0 + d * (deep + jag(p.x + k, i) * 4.5 - (i ? 0 : 2)), y + 1 + i * 5.2); g.lineTo(x0 - d * .5, y + 64); g.fill(); };
    for (const [x0, d, k] of [[x, 1, 0], [x + p.w, -1, 7]]) { side(x0, d, k, 5, 'rgba(24,16,30,.35)'); side(x0, d, k, 1.5, '#cdbfa4'); side(x0, d, k, .4, '#fbf5e6'); }
    g.fillStyle = '#fbf5e6'; g.beginPath(); g.moveTo(x, y); const n = Math.ceil(p.w / 6); for (let i = 0; i <= n; i++) g.lineTo(x + p.w * i / n, y + 1.5 + jag(p.x + 3, i) * 3.5); g.lineTo(x + p.w, y); g.fill();
  }

  // --- Рисование мира: зовёт Paint.frame, карандашом и цветом ---
  function world(g, s, cx, cy, ink) {
    const see = (x, w) => x + w > cx - 4 && x < cx + VW + 4, at = f => { g.save(); g.translate(-cx, -cy); f(g, s, ink); g.restore(); };
    for (const b of s.backs) Paint.layer(g, Art.get(b.id), cx, b.f, b.y - (b.f ? cy : 0)); if (s.def.under) at(s.def.under);
    for (const d of s.decor) { const a = Art.get(d.id); if (see(d.x - a.w, a.w * 2)) Paint.put(g, a, d.x - cx + (s.t - d.knock < 24 ? Math.sin(s.t * 1.3) * (1 - (s.t - d.knock) / 24) * 2 : 0), d.y - cy, d.o); }
    const pit = Art.has('ch' + s.ch + '.pit') ? 'ch' + s.ch + '.pit' : 'core.pit'; for (const p of s.pits) if (p.y !== undefined && see(p.x, p.w)) Paint.tile(g, Art.get(pit), p.x - cx, p.y + 1 - cy, p.w, 80, p.x, pit === 'core.pit' ? false : ink);
    const edge = ink ? 'rgba(52,52,66,.75)' : 'rgba(44,24,30,.6)';
    for (const q of s.drawn) {
      if (!q.art || !see(q.x, q.w)) continue; const a = Art.get(q.art), up = q.top ?? a.top ?? 0, x = q.x - cx, y = q.y - cy;
      if (!q.ground && (q.fit || Math.abs(a.w - q.w) < 3)) { Paint.put(g, a, x + q.w / 2 - a.w / 2 + a.ax, y - up + a.ay); continue; } // картинка по размеру; q.top — насколько рисунок выше поверхности
      Paint.tile(g, a, x, y - up, q.w, q.ground ? a.h : q.h + up, q.ground ? q.x : 0); g.fillStyle = edge; if (!q.ground) { g.strokeStyle = edge; g.lineWidth = 1.5; g.strokeRect(x + .5, y + .5, q.w - 1, q.h - 1); }
    }
    for (const p of s.pits) if (p.y !== undefined && see(p.x, p.w)) torn(g, p, p.x - cx, p.y - cy);
    if (s.def.world) at(s.def.world);
  }

  // --- Частицы: свой ряд случайных чисел, логику не сбивают ---
  let sd = 4711; const R = (a, b) => { sd = sd * 16807 % 2147483647; return a + sd / 2147483647 * (b - a); };
  const tone = c => Paint.COL[c] || (/^#/.test(c || '') ? [c, c] : ['#6a6678', '#cfcad8']);
  function burst(s, x, y, o = {}) {
    const n = o.n ?? 8, v = o.v ?? 2.4, C = tone(o.c);
    for (let i = 0; i < n; i++) { if (s.parts.length > 160) s.parts.shift(); const a = o.a === undefined ? R(0, 6.283) : o.a + R(-.6, .6) * (o.spread ?? 1), q = R(.35, 1) * v; s.parts.push({ x: x + R(-3, 3), y: y + R(-3, 3), vx: Math.cos(a) * q, vy: Math.sin(a) * q - (o.up || 0), g: o.g ?? .18, r: (o.r || 2) * R(.6, 1.3), t: 0, life: Math.round((o.life || 28) * R(.7, 1.2)), c: C[i % 3 ? 0 : 1], kind: o.kind || 'dot', w: R(0, 6) }); }
  }
  function stepParts(s) { for (const p of s.parts) { p.t++; p.vy += p.g; p.vx *= .97; p.x += p.vx; p.y += p.vy; if (p.kind === 'dust') { p.vy *= .9; p.vx *= .93; } } if (s.parts.length) s.parts = s.parts.filter(p => p.t < p.life); }
  function drawParts(g, s) {
    for (const p of s.parts) { const k = 1 - p.t / p.life; g.fillStyle = p.c;
      if (p.kind === 'dust') { g.globalAlpha = k * .5; g.beginPath(); g.arc(p.x, p.y, p.r * (1.8 - k), 0, 7); g.fill(); g.globalAlpha = 1; }
      else if (p.kind === 'star') { const r = p.r * 2 * k; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * .785 + p.w, q = i & 1 ? r * .35 : r; g.lineTo(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q); } g.fill(); }
      else if (p.kind === 'paper') { g.save(); g.translate(p.x, p.y); g.rotate(p.w + p.t * .12); g.globalAlpha = Math.min(1, k * 2); g.fillRect(-p.r, -p.r * .7, p.r * 2, p.r * 1.4); g.restore(); }
      else { const l = Math.min(5, Math.hypot(p.vx, p.vy)), a = Math.atan2(p.vy, p.vx), r = p.r * Math.min(1, k * 1.8); g.beginPath(); g.ellipse(p.x, p.y, r * (1 + l * .16), r, a, 0, 6.3); g.fill(); } }
  }
  return { make, settle, top, world, burst, stepParts, drawParts, PAIR };
})();

const Play = (() => {
  let s = null, freeze = 0, shake = 0, warmed = false, lastCh = null, pend = null, adv = 0;
  // --- Кто на странице: предмет, актёр главы (s.cast, s.ac, s.my.имя) или седок машины. near — виден или у самого края кадра ---
  const seen = (x, y = 0) => x > s.cam - 40 && x < s.cam + VW + 40 && y > s.camY - 40 && y < s.camY + VH + 80;
  function who(id, near = true) {
    if (!s) return null; const ok = (o, x) => o && typeof o === 'object' && Number.isFinite(o.x) && !o.gone && !o.hide && o.on !== 0 && o.on !== false && (!near || seen(o.x, o.y ?? 224)) ? { o, ...x } : null;
    if (id === 'anya') return s.hero && !Anya.drop ? ok(Object.assign(Object.create(null), { x: Anya.x, y: Anya.y })) : s.car ? ok({ x: s.car.x, y: s.car.y }) : null; const C = s.cast;
    for (const o of s.things) if (o.kind === id) { const r = ok(o, { thing: 1 }); if (r) return r; }
    return ok(Array.isArray(C) ? C.find(q => q.id === id) : C && C[id]) || ok(s.ac && s.ac[id]) || ok(s.my && s.my[id]) || (id === 'nik' && s.car ? ok({ x: s.car.x, y: s.car.y }) : null) || (s.boss && s.boss.id === id ? ok(s.boss) : null);
  }
  // --- Тишина: 40 тиков после того, как лист лёг, ни реплик, ни выкриков ---
  const QUIET = 40, AIR = 90; let laid = 0; const quiet = () => frame - laid < QUIET || Core.flipping;
  // --- Постановка диалога. true — ещё не готовы, панель не показываем. Глава главнее: s.stage = false — не трогать никого;
  //     s.looks = { anya: 1, nik: -1 } — свои взгляды; под s.lock (сцена) никого не поворачиваем; Anya.pose остаётся ---
  function stage(n, crew) {
    if (!s) return false; const a = Anya, own = s.stage === false, hang = s.lock && !a.vy; // под замком и без скорости: Аню держит глава
    if (s.hero && !own && n < AIR) {
      if (a.drop > 0) { a.drop = 0; Object.assign(a, { x: a.edge.x, y: a.edge.y, vx: 0, vy: 0, px: 0, on: true }); }
      if (!a.on && !a.climb && !a.swim && !hang) { Body.step(a, { l: 0, r: 0, u: 0, d: 0, j: 0, jp: 0 }, s); if (a.y > s.h + 20) Object.assign(a, { x: a.edge.x, y: a.edge.y, vx: 0, vy: 0, px: 0, on: true }); if (!a.on) return true; Sound.sfx.land(); }
    }
    if (quiet()) return true; if (own) return false;
    if (s.hero) { Object.assign(a, { vx: 0, px: 0, sw: -1, want: null, sx: 1, sy: 1, vsx: 0, landT: 0, jq: 0, idle: 1 }); if (a.climb || !a.on && !hang) a.vy = 0; }
    const L = s.looks || {}, face = (r, d) => { if ('face' in r.o) r.o.face = d; else if (r.thing) { if (Things.kinds[r.o.kind].alive) r.o.look = d; } else if ('flip' in r.o) r.o.flip = d < 0; }; let first = null;
    for (const id of new Set(crew)) { if (id === 'anya' || id === 'me') continue; const r = who(id); if (!r) continue; first = first || r; if (L[id]) face(r, L[id]); else if (!s.lock && s.hero && Math.abs(r.o.x - a.x) > 4) face(r, a.x < r.o.x ? -1 : 1); }
    if (s.hero && !a.pose) { if (L.anya) a.face = L.anya; else if (!s.lock && first && Math.abs(first.o.x - a.x) > 4) a.face = first.o.x < a.x ? -1 : 1; } return false;
  }
  // Крупный план с панелью реплик: если говорит Аня, кадр опускается, чтобы она была видна вся
  function sink() {
    const z = s.zm; let w = 0; if (z && z.k > 1 && s.hero && Talk.on && s.bars && s.bars.to && Talk.crew.includes('anya') && Math.abs(Anya.x - z.x) < VW / z.k / 2 - 8) { const Y = clamp(z.y - s.camY - VH / z.k / 2, 0, VH - VH / z.k), y = Anya.y - s.camY; w = Math.max(0, Math.min(y + 4 - 243 / z.k, Math.max(0, y - 66 - 84 / z.k), VH - VH / z.k) - Y); for (const id of Talk.crew) { const r = id !== 'anya' && w > 0 && who(id); if (r && r.thing) w = Math.max(0, Math.min(w, Things.box(r.o).y - s.camY - 9 - 84 / z.k - Y)); } } // и собеседника под панель не прячем
    s.low = z && z.n <= 1 && frame - z.f < 3 ? w : near(s.low || 0, w, 1.5);
  }

  const ADVICE = ['Крась в тот цвет, который нужный.', 'Я такое уже решал. Неправильно.', 'Попробуй толкнуть. Не меня.', 'Спроси у Кота. Он знает, но не скажет.', 'Я бы обошёл. Не знаю что, но обошёл бы.', 'Я бы позвал мастера. Но мастер я.', 'Главное, уверенно. Дальше как пойдёт.', 'Переверни карту. Мне помогало.'];
  // page: номер с нуля или id '1.2'; o.boss — с какой фазы босса начать
  function enter(ch = 1, page = 0, o = {}) {
    if (typeof ch === 'string' && Chapters.find(ch)) page = ch; if (typeof page === 'string') { const f = Chapters.find(page); if (f) [ch, page] = f; else page = 0; } const C = Chapters.get(ch); page = C ? clamp(page, 0, C.pages.length - 1) : 0;
    if (s) Things.clear(s); s = null; pend = [ch, page]; freeze = shake = 0; if (!C || !C.pages[page]) { console.error('нет страницы ' + ch + '/' + page); return null; }
    if (lastCh !== null && lastCh !== ch) Art.drop('ch' + lastCh + '.'); lastCh = ch;
    const steps = [...Anya.steps(), ...Art.steps([...(C.art || []), 'core.*', 'items.notebook', 'sloth.sleep'])];
    if (!warmed) steps.push(() => { warmed = true; c.setTransform(2, 0, 0, 2, 0, 0); Paint.warm(c, Art.get('core.plank')); });
    // Сборка в конце: страница могла назвать ещё картинки, допекаем их здесь же
    steps.push(() => { build(ch, page, o); const kinds = [...new Set(s.things.map(q => Things.kinds[q.kind].art || q.kind))].filter(k => typeof k === 'string' && Art.has(k)); steps.push(...Art.steps([...kinds, ...[...s.backs, ...s.decor].map(b => b.id), ...s.drawn.map(b => b.art).filter(Boolean)])); });
    return steps;
  }
  function build(ch, page, o) {
    laid = frame; seed(ch * 100 + page + 7); const n = Page.make(ch, page), d = n.def, [x, y] = d.start || [40, 224]; Paint.reset({ w: n.w, h: n.h }); s = n; Threats.clear(); Anya.place(x, y); if (d.build) d.build(n); if (typeof n.boss === 'function') n.boss = null; /* P.boss не звали */ Page.settle(n);
    n.safes.push({ x, y }); n.safes.sort((a, b) => a.x - b.x); if (n.boss) Boss.begin(n, o.boss || 1); n.cam = clamp(x + 60 - VW / 2, 0, Math.max(0, n.w - VW)); n.camY = clamp(y - 178, 0, n.h - VH); n.seenAt[Math.floor(x / VW)] = 1; if (ch) Save.at(ch, page);
  }
  const leave = () => Threats.clear();

  function update() {
    if (!s) { goto(Title); return; } if (freeze > 0) { freeze--; Anya.listen(); return; }
    if (Core.flipping) laid = frame; sink(); s.t++; const d = s.def, a = Anya; Things.update(s); if (d.update) d.update(s); if (s.boss) Boss.update(s); Threats.update(s); if (s.hero) Anya.update(s);
    Talk.stepBarks(); Page.stepParts(s); if (shake > 0) shake = shake > .3 ? shake * .86 : 0;
    for (const z of [...s.zones]) { // перелетела прыжком — сработает, когда приземлится на той же высоте
      const inX = Math.abs(a.x - z.x) < z.w / 2, lvl = Math.abs(a.y - z.y) < 60; if (!a.on) { if (inX && a.y < z.y + 60 && a.y > z.y - 150) z.over = 1; continue; }
      if (s.lock) continue; const go = lvl && (inX || z.over); z.over = 0; if (go) { if (z.f(s) !== false) { const i = s.zones.indexOf(z); if (i >= 0) s.zones.splice(i, 1); } } }
    for (const p of [...s.picks]) if (Math.abs(a.x - p.x) < 22 && Math.abs(a.y - a.h / 2 - p.y + 10) < 40) { s.picks.splice(s.picks.indexOf(p), 1); Save.data[p.kind][Save.pick(p.kind, s.id)] = 1; Save.store(); Sound.sfx[p.kind === 'notes' ? 'page' : 'sloth'](); s.fx(p.x, p.y - 8, { n: 14, c: 'yellow', kind: 'star', v: 2.2, g: .04, life: 40 }); if (p.kind === 'sloths' && !Save.data.seen['sloth.first']) s.zzz = { t: 20, x: p.x, y: p.y - 24 }; if (d.onPick) d.onPick(p.kind, s); }
    if (s.zzz && --s.zzz.t <= 0) { Save.data.seen['sloth.first'] = 1; Talk.bark('sloth', 'Я… не прятался… Я лёг.', { x: s.zzz.x, y: s.zzz.y }); s.zzz = null; } // первый ленивец за игру
    const scr = Math.floor(a.x / VW); if (!s.seenAt[scr]) { s.seenAt[scr] = 1; s.progress(); }
    s.held = s.lock ? (s.held || 0) + 1 : 0; s.scene = near(s.scene || 0, s.held > 20 && !s.nobars ? 1 : 0, 1 / 28); // управление отобрано дольше 20 тиков — это сцена: полосы
    hints(); music(); follow(); exits(); guide(); if (s.helper) s.helper.t++;
  }
  function follow() { // s.still = 1: камеру ведёт глава
    if (s.still) return; const a = Anya; s.lead = near(s.lead, a.face * 60, Math.abs(a.vx) > .5 ? 2.2 : .5); const x = clamp(a.x + s.lead - VW / 2, 0, Math.max(0, s.w - VW)); s.cam += (x - s.cam) * .14; if (Math.abs(x - s.cam) < .02) s.cam = x;
    if (a.y - s.camY < 74 && a.y < 74 || s.camY < 0) { const y = Math.min(0, a.y - 74); s.camY += (y - s.camY) * (y < s.camY ? .3 : .12); if (!y && s.camY > -.3) s.camY = 0; } // взлетела выше листа: камера приподнимается
    else if (s.h > VH) { const y = clamp(a.y - 178, 0, s.h - VH), dy = y - s.camY; if (a.on || dy > 26 || dy < -58) s.camGo = 1; else if (Math.abs(dy) < 2) s.camGo = 0; if (s.camGo) s.camY += dy * (dy > 40 ? .2 : .1); }
  }
  function exits() {
    if (s.leaving) { if ((Paint.live === 0 || (s.leaveT = (s.leaveT || 0) + 1) > 150) && !Core.flipping) { const e = s.leaving; Save.commit(s); if (typeof e.to === 'function') e.to(s); else if (e.to) goto(Play, ...(Chapters.find(e.to) || [s.ch, s.idx])); else next(); } return; }
    for (const e of s.exits) { e.open = (!s.boss || s.boss.over) && (!e.ok || !!e.ok(s)); if (e.open && !s.lock && Anya.on && Math.abs(Anya.x - e.x) < 16 && Math.abs(Anya.y - e.y) < 40) { s.leaving = e; Sound.sfx.page(); return; } if (!e.open) shut(e); }
  }
  // Запертая дверь отвечает не чаще раза в 4 с: s.exit.why = 'Сначала телефон!' (строка или функция от s) — Аня пузырём; нет строки — дверь дёргается и стрелка к делу
  function shut(e) {
    if (e.shake > 0) e.shake--; if (e.rest > 0) e.rest--; const a = Anya, d = Math.abs(a.x - e.x); if (d > 40) { e.armed = 1; e.said = 0; } if (!e.armed || e.said && !(held.l || held.r || held.u) || e.rest > 0 || s.lock || !s.hero || !a.on || d > 20 || Math.abs(a.y - e.y) > 40) return;
    const w = s.exit.why, str = typeof w === 'function' ? w(s) : w; e.rest = 240; e.said = 1; e.shake = 24; Sound.sfx.wrong(); if (str) Talk.bark('anya', str, a); else s.lost = 240;
    for (const q of [...s.decor, ...s.things]) if (/door|exit|dver/i.test(q.id) && Math.abs(q.x - e.x) < 70 && Math.abs(q.y - e.y) < 70) q.knock = s.t;
  }
  // Куда идти: s.goal главы (вещь, её id, точка или функция) → серая вещь из need → открытый выход → ближайшая серая вещь
  function goal(any) {
    const g = typeof s.goal === 'function' ? s.goal(s) : s.goal, o = typeof g === 'string' ? s.find(g) : g; if (o) return o; const raw = typeof s.def.need === 'function' ? s.def.need(s) : s.def.need, L = (raw || []).map(q => typeof q === 'string' ? s.find(q) : q).filter(q => q && !q.gone);
    const dist = q => Math.hypot(q.x - Anya.x, q.y - Anya.y), nearest = A => A.reduce((p, q) => !p || dist(q) < dist(p) ? q : p, null), e = s.exits.find(e => e.open), n = e && s.boss ? null : nearest(L.filter(q => !q.color && (!e || (q.x - Anya.x) * Math.sign(e.x - Anya.x) > -40))); if (n) return n; // дверь открыта: назад не водим
    if (e) return e; return raw && !raw.length && !any ? null : nearest(s.things.filter(q => !q.color && !q.gone && !q.nopaint && !q.secret && q.kind !== 'paper')) || L[0] || null;
  }
  // Стрелка-проводник: два пустых мазка или запертая дверь (s.lost), 3 с покоя без цели в кадре, 10 с без успехов без цели в кадре
  function guide() {
    if (!s.hero || s.nohint || s.lock || s.leaving) { s.loaf = 0; s.guide = null; return; } if (s.lost > 0) s.lost--; const busy = held.l || held.r || held.u || held.d || held.j || Anya.sw >= 0 || !Anya.on || Talk.barks.length; s.loaf = busy ? 0 : (s.loaf || 0) + 1;
    if (s.t % 6 === 0 || !s.guide) { const lost = s.lost > 0, q = lost || s.loaf > 180 || s.hint.t > 600 ? goal(s.lost > 0 && Anya.miss >= 2) : null, x = q ? q.x : 0, y = q ? q.y : 0, seen = q && x > s.cam + 8 && x < s.cam + VW - 8 && y > s.camY && y < s.camY + VH + 20; s.guide = q && (lost || !seen) ? q : null; }
    s.guideA = near(s.guideA || 0, s.guide ? 1 : 0, .05); if (s.guide) s.guideQ = s.guide;
  }
  function arrow(g, x, y, a, k = 1) { g.save(); g.globalAlpha *= k; g.translate(x, y); g.rotate(a); g.lineCap = g.lineJoin = 'round'; for (const [w, col] of [[7, '#fffdf6'], [2.8, '#3a3648']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(-9, 1); g.quadraticCurveTo(-1, -2, 8, 0); g.moveTo(2, -6); g.lineTo(9, 0); g.lineTo(3, 6); g.stroke(); } g.restore(); }
  function drawGuide() {
    const q = s.guideQ, k = s.guideA; if (!q || !(k > .02)) return; const thing = !!q.kind, b = thing ? Things.box(q) : { x: q.x, y: q.y - 60, w: 0, h: 60 }, x = b.x + b.w / 2, y = b.y + b.h / 2, bob = Math.sin(frame / 9) * 3;
    if (thing && x > s.cam + 8 && x < s.cam + VW - 8 && b.y > s.camY + 26 && b.y < s.camY + VH) { arrow(c, x, b.y - 16 + bob, Math.PI / 2, k); return; }
    const ax = Anya.x, ay = Anya.y - 34, a = Math.atan2(y - ay, x - ax); arrow(c, clamp(ax + Math.cos(a) * (44 + bob), s.cam + 14, s.cam + VW - 14), clamp(ay + Math.sin(a) * (44 + bob), s.camY + 14, s.camY + VH - 14), a, k);
  }
  function next() {
    const C = Chapters.get(s.ch), N = Chapters.get(s.ch + 1); if (s.idx + 1 < C.pages.length) return goto(Play, s.ch, s.idx + 1); if (s.ch === 0) return goto(Play, 0, 0);
    if (N && N.pages.length) return goto(Play, s.ch + 1, 0); Save.data.done = 1; Save.store(); goto(typeof Book !== 'undefined' && Book.enter ? Book : Title);
  }
  // Подсказки: 10 с дрожат нужные, 25 с Кот смотрит и Никита советует мимо, 60 с или три неудачи — жёлтая платформа
  function hints() {
    const h = s.hint, d = s.def; if (s.lock || s.nohint) return; h.t++; const lv = h.t >= 3600 || s.fails >= 3 ? 3 : h.t >= 1500 ? 2 : h.t >= 600 ? 1 : 0; if (lv <= h.level) return;
    const L = ((typeof d.need === 'function' ? d.need(s) : d.need) || []).map(q => typeof q === 'string' ? s.find(q) : q).filter(Boolean);
    for (let i = h.level + 1; i <= lv; i++) {
      if (i === 1) for (const o of L) o.itch = 1;
      if (i === 2) { const cat = s.things.find(o => o.kind === 'cat'), nik = who('nik'); if (cat && L[0]) { cat.look = Math.sign(L[0].x - cat.x) || 1; cat.gaze = L[0]; } if (nik) Talk.bark('nik', ADVICE[adv++ % ADVICE.length], { get x() { return nik.o.x; }, get y() { return (nik.o.y ?? 224) - 62; } }); }
      if (i === 3) { if (s.boss) s.slow = .7; const p = typeof d.help === 'function' ? d.help(s) : d.help; if (p && !s.helper) { s.helper = { x: p[0] - 32, y: p[1], w: 64, h: 10, one: 1, fixed: 1, t: 0 }; s.solids.push(s.helper); Paint.blob(p[0], p[1] + 4, 52, 'yellow'); s.fx(p[0], p[1], { n: 16, c: 'yellow', kind: 'star', v: 2, g: 0 }); Sound.sfx.light(); } }
      if (d.onHint) d.onHint(i, s);
    }
    h.level = lv;
  }
  function music() {
    if (Talk.on ? frame % 10 : s.t % 30 !== 1) return; if (s.layers) { Sound.layers(s.layers, .8); return; } const m = { pencil: 1 - .6 * Paint.share(s.cam, s.cam + VW, s.camY, s.camY + VH) };
    for (const k of ['blue', 'red', 'yellow']) m[k] = s.painted[k] ? .55 : 0; for (const o of s.things) if (o.color && (Math.abs(o.x - Anya.x) < 240 || o.x > s.cam && o.x < s.cam + VW)) for (const k of o.mix ? Page.PAIR[o.mix] : [o.color]) m[k] = 1; Sound.layers(m, .8);
  }
  // Наезд: [k, x, y] на этом кадре — чистая функция от frame
  const soft = k => k * k * (3 - 2 * k), bars = s => { const b = s.bars; return Math.max(soft(s.scene || 0), b ? lerp(b.from, b.to, soft(clamp((frame - b.f) / 28, 0, 1))) : 0); };
  function view(s) { const z = s.zm; if (!z) return [1, 0, 0]; const q = soft(clamp((frame - z.f) / z.n, 0, 1)); return [lerp(z.a, z.k, q), lerp(z.u, z.x, q), lerp(z.v, z.y, q)]; }
  let big = null; const lens = () => { if (!big) { big = Sketch.mk(1920, 1088).getContext('2d'); big.imageSmoothingEnabled = false; } };
  // Готовый мир увеличиваем целиком: краска и предметы совпадают сами. Сперва вдвое или втрое точка в точку, потом до нужного размера — пиксели ровные
  function zoomIn(k, x, y, low = 0) {
    const w = VW / k, h = VH / k, X = Math.round(clamp(x - w / 2, 0, VW - w) * 2) / 2, Y = Math.round(clamp(clamp(y - h / 2, 0, VH - h) + low, 0, VH - h) * 2) / 2, n = k <= 2 ? 2 : 3, sw = Math.ceil(w * 2), sh = Math.ceil(h * 2);
    if (k === 2) { big.drawImage(cv, X * 2, Y * 2, sw, sh, 0, 0, sw, sh); c.drawImage(big.canvas, 0, 0, sw, sh, 0, 0, VW, VH); } // ровно вдвое: без сглаживания
    else { big.drawImage(cv, X * 2, Y * 2, sw, sh, 0, 0, sw * n, sh * n); c.imageSmoothingEnabled = true; c.drawImage(big.canvas, 0, 0, w * 2 * n, h * 2 * n, 0, 0, VW, VH); c.imageSmoothingEnabled = false; }
    return { k, x: X, y: Y };
  }
  function curtain(k) { const h = 25 * k; for (const [y0, y1] of [[0, h], [VH, VH - h]]) { const q = c.createLinearGradient(0, y0, 0, y1 + (y1 - y0) * .5); q.addColorStop(0, 'rgba(30,24,40,.96)'); q.addColorStop(.6, 'rgba(30,24,40,.9)'); q.addColorStop(1, 'rgba(30,24,40,0)'); c.fillStyle = q; c.fillRect(0, y0 ? VH - h * 1.5 : 0, VW, h * 1.5); } }
  function draw() {
    if (!s) { c.fillStyle = Sketch.PAPER; c.fillRect(0, 0, VW, VH); return; } const q = Save.opt.calm ? 0 : shake, d = s.def, half = v => Math.round(v * 2) / 2;
    const cx = half(clamp(s.cam + Math.sin(frame * 2.7) * q / 2, 0, Math.max(0, s.w - VW))), cy = half(s.camY + Math.cos(frame * 3.3) * q / 2), layer = f => { c.save(); c.translate(-cx, -cy); f(); c.restore(); };
    Paint.frame(c, cx, cy, (g, ink) => Page.world(g, s, cx, cy, ink)); c.setTransform(2, 0, 0, 2, 0, 0); c.imageSmoothingEnabled = false; c.globalAlpha = 1;
    layer(() => { marks(cx); Things.draw(c, s, cx, cy); }); if (d.draw) layer(() => d.draw(c, s)); if (s.boss) layer(() => Boss.draw(c, s)); layer(() => Threats.draw(c, s));
    const [k, zx, zy] = view(s), near1 = k < 1.002; if (s.hero) layer(() => { Anya.mark(c, s); drawGuide(); }); let V; if (s.hero) layer(() => { Anya.draw(c, s, s.cam - half(s.cam)); }); layer(() => { Things.fx(c, s, cx, cy); Page.drawParts(c, s); });
    if (!near1) V = zoomIn(k, zx - cx, zy - cy, s.low || 0); const bar = bars(s); if (bar > .01) curtain(bar);
    if (d.over) { c.save(); d.over(c, s); c.restore(); } Talk.drawBarks(c, cx, cy, V); // реплики поверх карт, плашек и полос
  }
  // Находки, выход, платформа подсказки
  function marks(cx) {
    const see = x => x > cx - 40 && x < cx + VW + 40;
    for (const p of s.picks) if (see(p.x)) { if (p.kind === 'notes') Paint.put(c, Art.get('items.notebook'), p.x, p.y - 3 + Math.sin((frame + p.x) / 22) * 2, {}, false); else { Paint.put(c, Art.anim('sloth.sleep', frame), p.x, p.y, {}, false); const z = frame / 50 % 1; text(c, 'z', p.x + 12 + z * 8, p.y - 24 - z * 14, '#6a6678', { size: 9 + z * 3, alpha: 1 - z }); } }
    const h = s.helper; if (h) { c.globalAlpha = Math.min(1, h.t / 30); c.fillStyle = '#ffd84a'; c.strokeStyle = '#c98a12'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(h.x, h.y, h.w, h.h, 5); c.fill(); c.stroke(); c.fillStyle = '#fff2b0'; c.fillRect(h.x + 5, h.y + 2, h.w - 10, 2); c.globalAlpha = 1; }
    for (const e of s.exits) if (e.open && !s.leaving && see(e.x)) { const left = e.x < 120 || e.x < s.w - 120 && e.x < Anya.x - 24, x = clamp(e.x, 26, s.w - 26) + Math.sin(frame / 14) * 2.5; arrow(c, x, e.y - 78, left ? Math.PI : 0, 1); }
  }
  function state() { if (!s) return {}; const colors = {}; for (const o of s.things) if (o.color) colors[o.id] = o.color; return { page: s.id, x: +Anya.x.toFixed(3), y: +Anya.y.toFixed(3), hp: Anya.hp, colors, mix: s.things.filter(o => o.mix).map(o => o.id + ':' + o.mix).join(), hint: s.hint.level, share: +Paint.share().toFixed(4), exit: !!s.leaving || s.exits.some(e => e.open), boss: s.boss ? s.boss.phase : 0 }; }
  return { id: 'play', pausable: true, hear: () => { if (!s) return; if (Core.flipping) laid = frame; sink(); if (s.hero && Anya.on) Anya.idle++; if (!s.leaving) music(); }, // диалог останавливает страницу, но не слои музыки
    music() { const C = pend && Chapters.get(pend[0]), d = C && C.pages[pend[1]]; return d && (d.song || C.song) || null; }, enter, leave, update, draw, state, next, view, bars, lens, who, stage, arrow, goal, turned() { laid = frame; }, get quiet() { return !!s && quiet(); },
    get s() { return s; }, freeze(n) { freeze = Math.max(freeze, n); }, shake(n) { shake = Math.max(shake, n); }, restart() { if (s) goto(Play, s.ch, s.idx); } };
})();
