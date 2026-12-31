// Предметы-наброски и смеси. Закон один на всех: СИНИЙ ЛЬЁТ (течёт, несёт), КРАСНЫЙ ТОЛКАЕТ (подбрасывает, бодает), ЖЁЛТЫЙ СВЕТИТ (держит, греет, показывает).
// Набросок никого не держит; исключение — дверь, она закрыта. Контракт: plan/tech.md, раздел 7. Рисунки: things-art.js и sheets.js, здесь поведение и эффекты.
//
// Для ядра:
//   Things.def(вид, описание)                    Things.kinds
//   Things.make(s, вид, id, x, y, props) → o     предмет сразу кладётся в s.things; Things.paper(s, id, x, y, w, h, props): x, y — левый верх
//   Things.update(s)                             раз в тик, ДО Body.step; сам ведёт s.solids (свои с полем o), s.water, возврат домой, смеси, угасание (s.fade)
//   Things.target(s, {x, y, w, h}) → o | null    одна цель мазка; Things.box(o) — её рамка
//   Things.paint(o, цвет, { dir, x, y, blob }) → { fresh, again, from } | null    blob: false — пятно в маску ставит сам зовущий
//   Things.wipe(o, 'pen' | 'grey' | null) → bool Things.brightest(s)    Things.emit(s, o, сигнал, радиус, extra)
//   Things.draw(c, s, camX, camY) под Аней       Things.fx(c, s, camX, camY) над Аней: вода, частицы, надписи. Сдвиг камеры оба вычитают сами, чужой translate не мешает
//   Things.push(s, b, vx, vy) бросок Ани, который не гасится управлением    Things.clear(s)
// Свойства предмета в props: key, prio, dir, word, keep, loose (падает от тряски), secret (виден только в свете), lock (дверь ждёт печати или света с open),
//   heavy (двигают только клерк и ленивец), soak (брызги другого цвета дают смесь), lift (подъём таза), range, w, h, mixSize: { green: { h } } (и у страницы s.mixSize), on: { сигнал(o, s, from) {} }.
// Твёрдое тело страницы с weak: 1 ломают Пёс, бюст и печать; с shove: 1 двигают клерк и ленивец. Хук: s.onSmash(sol, o), s.onSignal(сигнал, o, r).
const { Things, Mix } = (() => {
  const KINDS = {}, COLORS = ['blue', 'red', 'yellow'], HOME = 180, PAIR = 56, GROW = 40, THROTTLE = 20, TAU = Math.PI * 2;
  const PAIRS = { 'blue+yellow': 'green', 'red+yellow': 'orange', 'blue+red': 'violet' }, blend = (a, b) => PAIRS[[a, b].sort().join('+')] || null;
  const INK = '#34344a', clampN = (v, a, b) => v < a ? a : v > b ? b : v, toward = (v, to, d) => v < to ? Math.min(to, v + d) : Math.max(to, v - d);
  let seed = 7177; const R = (a = 1, b) => { seed = seed * 16807 % 2147483647; const v = seed / 2147483647; return b === undefined ? v * a : a + v * (b - a); }; // свой ряд: украшения не сбивают rng() игры
  const G = {}; for (const n of ['Paint', 'Art', 'Talk', 'Save', 'Sound', 'Sketch']) Object.defineProperty(G, n, { get: () => { try { return n === 'Paint' ? Paint : n === 'Art' ? Art : n === 'Talk' ? Talk : n === 'Save' ? Save : n === 'Sound' ? Sound : Sketch; } catch (e) { return null; } } });
  const sfx = (n, ...a) => G.Sound?.sfx?.[n]?.(...a);

  // --- Состояние страницы ---
  const store = new WeakMap();
  const T = s => { let t = store.get(s); if (!t) store.set(s, t = { t: 0, seq: 0, flows: [], parts: [], blobs: [], says: [], slip: 0, sent: 0 }); s.solids = s.solids || []; s.things = s.things || []; s.water = s.water || []; return t; };
  const body = s => { const a = s.anya; return a ? a.b || a.body || a : null; };
  const kindOf = o => KINDS[o.kind], beh = o => o.color && !o.mix ? KINDS[o.kind][o.color] || null : null;
  const b0 = b => ({ x: b.x - b.w / 2, y: b.y - b.h, w: b.w, h: b.h });
  const boxOf = o => { const w = o.w, h = o.h, a = o.anchor; return a === 'ground' ? { x: o.x - w / 2, y: o.y - h, w, h } : a === 'ceil' || a === 'top' ? { x: o.x - w / 2, y: o.y, w, h } : { x: o.x - w / 2, y: o.y - h / 2, w, h }; };
  const mid = (o, b = boxOf(o)) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
  // Рамка для кисти: пока смесь подняла предмет, до него всё равно можно дотянуться с пола
  const aimBox = o => { const b = boxOf(o); if (o.mix && o.y < o.home.y) b.h += o.home.y - o.y; return b; };

  // --- Геометрия ---
  const over = (a, x, y, w, h) => a.x < x + w && a.x + a.w > x && a.y < y + h && a.y + a.h > y;
  const wall = (s, x, y, w, h, own) => s.solids.some(q => !q.one && !q.climb && q.o !== own && over(q, x, y, w, h));
  const floorAt = (s, x, y, own = null) => { let f = 1e9; for (const q of s.solids) if (q.o !== own && !q.climb && x >= q.x && x <= q.x + q.w && q.y >= y - 3 && q.y < f) f = q.y; return f; };
  const grounded = (s, b) => b.vy >= 0 ? s.solids.find(q => !q.climb && Math.abs(b.y - q.y) < 1.6 && b.x + 9 > q.x && b.x - 9 < q.x + q.w) : null;
  const rides = (o, s) => { const b = body(s); return !!b && b.vy >= 0 && (o.solids || []).some(q => !q.climb && Math.abs(b.y - q.y) < 2.2 && b.x + 9 > q.x && b.x - 9 < q.x + q.w); };
  // Сдвиг Ани с проверкой стен: им пользуются вода, ветер, скользкий пол и броски
  function shift(s, dx, dy = 0) { const b = body(s); if (!b) return 0; let m = 0; const n = Math.ceil(Math.abs(dx) / 2), d = n ? dx / n : 0; for (let i = 0; i < n; i++) { const x = b.x + d; if (x < 9 || s.w && x > s.w - 9 || wall(s, x - 9, b.y - b.h, 18, b.h - 4)) break; b.x = x; m += d; } if (dy && !wall(s, b.x - 9, b.y + dy - b.h, 18, b.h - 2)) b.y += dy; return m; }
  function push(s, b, vx, vy) { b = b || body(s); if (!b) return; if (b !== body(s)) { b.vx = (b.vx || 0) + vx; if (vy) b.vy = vy; return; } b.px = vx; if (vy) { b.vy = vy; b.on = false; b.jumped = false; b.coyote = 0; } }
  // Шаг предмета вбок; false — упёрся
  function walk(o, s, dx, h = Math.min(o.h, 30)) { const nx = o.x + dx, w = Math.min(o.w, 40) / 2; if (nx < w || s.w && nx > s.w - w || wall(s, nx - w, o.y - h, w * 2, h - 5, o)) return false; o.x = nx; return true; }
  // Сломать слабое тело страницы
  function smash(o, s, x, y, w, h) { let n = 0; for (const q of [...s.solids]) if (q.weak && over(q, x, y, w, h)) { s.solids.splice(s.solids.indexOf(q), 1); n++; for (let i = 0; i < 14; i++) part(s, 'chip', q.x + R(q.w), q.y + R(q.h), { vx: o.dir * R(1, 4), vy: R(-4, -1), g: .2, life: 50, c: R() < .5 ? '#b9642c' : '#f3b86e', r: R(2, 4) }); s.onSmash?.(q, o); } if (n) { sfx('stamp'); shakeCam(s, 5); } return n; }
  const shakeCam = (s, n) => { try { Play.shake?.(n); } catch (e) { s.shake = n; } };

  // --- Частицы (только украшение) ---
  function part(s, k, x, y, o = {}) { const P = T(s).parts; if (P.length > 220) P.shift(); P.push({ k, x, y, vx: 0, vy: 0, g: 0, t: 0, life: 40, r: 2, c: '#fff', ...o }); }
  const drops = (s, x, y, n, sp = 2, c = '#5eb2f4') => { for (let i = 0; i < n; i++) part(s, 'drop', x + R(-4, 4), y, { vx: R(-sp, sp), vy: R(-sp * 1.3, -.4), g: .16, life: 36, r: R(1, 2.2), c }); };
  const puffs = (s, x, y, n, c = '#fffdf6', sp = 1) => { for (let i = 0; i < n; i++) part(s, 'puff', x + R(-8, 8), y + R(-4, 4), { vx: R(-sp, sp), vy: R(-sp, 0), life: R(20, 36), r: R(3, 7), c }); };
  const sparks = (s, x, y, n, c = '#ffe264', sp = 1.6) => { for (let i = 0; i < n; i++) part(s, 'star', x + R(-6, 6), y + R(-6, 6), { vx: R(-sp, sp), vy: R(-sp, sp * .3), life: R(24, 44), r: R(1.6, 3.4), c }); };
  const word = (s, x, y, txt, c = '#d4202c', o = {}) => part(s, 'text', x, y, { txt, c, vy: -.45, life: 80, r: 14, ...o });

  // --- Реплики: один раз на пару «предмет × цвет» за игру ---
  function say(o, s, key, list) { if (!list) return; if (typeof list[0] === 'string') list = [list]; list.forEach(([who, text, wait = 26], i) => T(s).says.push({ o, self: o.kind === who, c: o.color, mix: o.mix, who, text, at: T(s).t + wait, key: 'line.' + key + (i ? '.' + i : '') })); }
  const STALE = 200, busy = s => { const b = body(s), L = G.Talk?.barks; return !!(b && L && L.some(q => Math.abs(q.x - b.x) < 260)); };
  function speak(s) {
    const t = T(s), P = typeof Play !== 'undefined' && Play.s === s ? Play : null; if (P && P.quiet) return; for (const q of [...t.says]) { if (q.at > t.t) continue; t.says.splice(t.says.indexOf(q), 1); if (q.o.color !== q.c || q.o.mix !== q.mix) continue;
      if (busy(s)) { if (t.t - q.at < STALE) { t.says.push(q); return; } continue; } // кто-то уже говорит рядом с Аней: ждём, потом шутка не к месту
      const him = !P || q.self || q.who === 'me' ? null : P.who(q.who); if (P && !q.self && q.who !== 'me' && !him) continue; // говорящего нет на странице или в кадре: молчим, «один раз» не тратим
      const seen = G.Save?.data?.seen || (t.seen = t.seen || {}); if (seen[q.key]) continue; seen[q.key] = 1;
      const who = q.self ? q.o : him?.o || s.things.find(z => z.kind === q.who && z !== q.o) || q.o, at = q.who === 'anya' && body(s) ? { x: body(s).x, y: body(s).y - 66 } : him && !him.thing ? { get x() { return who.x; }, get y() { return (who.y ?? 224) - 62; } } : { get x() { return who.x; }, get y() { return boxOf(who).y + (who.oy || 0) - 4; } };
      t.last = { who: q.who, text: q.text, kind: q.o.kind, color: q.c }; if (G.Talk?.bark) G.Talk.bark(q.who, q.text, q.mix ? Object.assign(at, { low: q.key }) : at); else s.bark?.(q.o, q.text); }
  }

  // --- Сигналы: wet dry warm shake push light noise grow scare open. Один источник, один сигнал: не чаще раза в 20 тиков; ответ на сигнал не шлёт тот же сигнал ---
  let depth = 0;
  function emit(s, o, sig, r = 60, x = {}) {
    const t = T(s); o.sent = o.sent || {}; if (t.t - (o.sent[sig] ?? -99) < THROTTLE || o.hearing === sig || depth > 3) return 0; o.sent[sig] = t.t; t.sent++;
    const c = mid(o), X = x.x ?? c.x, Y = x.y ?? c.y; let n = 0; depth++;
    try { for (const q of [...s.things]) { if (q === o || q.gone) continue; const b = boxOf(q), hit = x.box ? over(b, x.box.x, x.box.y, x.box.w, x.box.h) : Math.hypot(Math.max(b.x - X, 0, X - b.x - b.w), Math.max(b.y - Y, 0, Y - b.y - b.h)) <= r; if (!hit) continue; n++; hear(q, sig, s, o, x); } s.onSignal?.(sig, o, r); } finally { depth--; } return n;
  }
  function hear(q, sig, s, from, x) { const was = q.hearing; q.hearing = sig; try { q.on?.[sig]?.(q, s, from, x); const f = beh(q)?.on?.[sig] || kindOf(q).on?.[sig]; if (!f || f(q, s, from, x) !== false) COMMON[sig]?.(q, s, from, x); } finally { q.hearing = was; } }
  const COMMON = {
    wet(q, s, from) { q.wetT = 70; q.dryT = 0; if (q.soak && q.color && from.color && q.color !== from.color) q.tint = { c: from.color, t: 240 }; },
    dry(q) { q.wetT = 0; q.dryT = 60; },
    warm(q, s) { if (q.wetT > 0) puffs(s, q.x, boxOf(q).y, 2); },
    shake(q, s) { q.jig = 14; if (q.loose && !q.fallen) { q.fallen = 1; q.vy = -1.5; } },
    push(q, s, from, x) { const d = x.dir || Math.sign(q.x - from.x) || 1; q.jig = 8; q.look = -d; if (kindOf(q).mass && !q.heavy && !q.busy && !q.mix) q.kick = d * (x.pow || 3) / kindOf(q).mass; },
    light(q) { q.lit = 45; }, noise(q) { if (kindOf(q).alive) q.sqv += .05; }, scare(q, s, from) { if (kindOf(q).alive && !q.busy) { q.sqv += .12; q.look = Math.sign(from.x - q.x) || 1; } },
    open(q, s) { if (q.lock) { q.lock = 0; sparks(s, q.x, mid(q).y, 12); sfx('right'); if (q.color) act(q, s, true); } },
  };

  // --- Потоки: действуют на Аню один тик, предмет подаёт их заново в каждом update. Поэтому после перекраски ничего не остаётся ---
  // slick — скользкий пол, несёт vx; wind — сдувает; up — поднимает; hold — держит на высоте y и несёт
  const flow = (s, type, x, y, w, h, o = {}) => T(s).flows.push({ type, x, y, w, h, ...o });
  // Вода: видна, держит на поверхности и несёт
  function pour(s, o, x, y, w, h, vx = 0) { if (w <= 0 || h < .5) return; s.water.push({ x, y, w, h, vx, o }); }
  function currents(s) {
    const t = T(s), b = body(s); if (!b) return; const g = grounded(s, b), hold = b.climb || typeof held !== 'undefined' && held.u && s.solids.some(q => q.climb && b.x > q.x - 4 && b.x < q.x + q.w + 4 && b.y > q.y && b.y - 20 < q.y + q.h); let slip = g?.carry || 0, own = slip; // hold: держится за стебель, скольжение и ветер не тащат
    for (const f of t.flows) { const inX = b.x + 7 > f.x && b.x - 7 < f.x + f.w;
      if (f.type === 'slick') { if (g && inX && !hold && Math.abs(b.y - f.y) < 5) slip = f.vx; continue; } if (!inX || b.y <= f.y || b.y - b.h >= f.y + f.h) continue;
      if (f.type === 'wind') { if (!hold) shift(s, f.vx); } else if (f.type === 'up') { b.vy = Math.max(-f.v, Math.min(b.vy, 1) - .95); b.jumped = false; b.on = false; if (f.vx) shift(s, f.vx); } else if (f.type === 'hold') { b.vy = Math.min(b.vy, 0); b.y = toward(b.y, f.top, 2.4); shift(s, f.vx); } }
    for (const w of s.water) { if (!w.o || b.x + 6 < w.x || b.x - 6 > w.x + w.w) continue; if (b.y > w.y + 1.6 && b.y < w.y + w.h + 6) { if (b.vy > -3 && !wall(s, b.x - 9, b.y - b.h - 2, 18, 40)) { b.y = Math.max(w.y, b.y - 1.8); b.vy = Math.min(b.vy, 0); } } if (Math.abs(b.y - w.y) < 3 && b.vy >= 0) slip = w.vx || slip; }
    if (slip) { if (slip !== own && slip !== b.rode) shift(s, slip); /* на стыке горки и лужи несёт что-то одно */ t.slip = slip; } else { if (!g && t.slip && b.vx * t.slip >= 0 && Math.abs(b.px || 0) < Math.abs(t.slip)) b.px = t.slip; t.slip = 0; } // с потока прыгают дальше, против потока он не добавляет
  }

  // --- Твёрдые тела предмета: объекты живут, пока жив их номер в списке; vx, vy — сдвиг за тик, Body возит на них Аню ---
  function sync(o, s) {
    o.solids = o.solids || []; let r = null; if (!o.gone && !(o.secret && !o.lit && !o.color)) r = o.mix ? Mix.solid(o, s) : o.color ? beh(o)?.solid?.(o, s) : kindOf(o).solid?.(o, s);
    const L = r ? Array.isArray(r) ? r : [r] : [], b = body(s);
    for (let i = 0; i < L.length; i++) { const n = L[i]; let q = o.solids[i];
      if (!q) { if (!n.one && b && over(b0(b), n.x, n.y, n.w, n.h)) { L.length = i; break; } q = { o }; o.solids.push(q); s.solids.push(q); Object.assign(q, n, { vx: 0, vy: 0 }); continue; } // закрываться на Ане нельзя
      const dx = n.x + n.w / 2 - q.x - q.w / 2, dy = n.y - q.y, far = Math.abs(dx) > 12 || Math.abs(dy) > 12, up = b && !far && dy < 0 && b.vy >= 0 && b.y > n.y && b.y <= q.y + 2 && b.x + 9 > n.x && b.x - 9 < n.x + n.w; for (const k in q) if (k !== 'o' && !(k in n)) delete q[k];
      Object.assign(q, n, { vx: n.anim || far ? 0 : dx, vy: far ? 0 : dy }); if (up) b.y = n.y; }
    for (const q of o.solids.splice(L.length)) { const i = s.solids.indexOf(q); if (i >= 0) s.solids.splice(i, 1); }
  }

  // --- Жизнь предмета ---
  function def(kind, d) { KINDS[kind] = { art: kind, w: 40, h: 40, anchor: 'ground', ...d }; return KINDS[kind]; }
  function make(s, kind, id, x, y, props = {}) {
    const K = KINDS[kind]; if (!K) throw new Error('Things: нет вида «' + kind + '»');
    const { color, ...p } = props, o = { id: id || kind + (T(s).seq + 1), kind, x, y, w: K.w, h: K.h, anchor: K.anchor, color: null, mix: null, last: null, k: 1, t: 0, at: 0, dir: 1, prio: 0, key: false, ...(K.props || {}), ...p, home: { x, y }, base: { x, y }, my: {}, solids: [], sent: {}, sq: 0, sqv: 0, no: ++T(s).seq, away: 0, wetT: 0, dryT: 0, lit: 0, jig: 0, stun: 0, vy: 0, kick: 0 };
    Object.defineProperty(o, 's', { value: s, enumerable: false }); s.things.push(o); if (color) paint(o, color, { dir: o.dir, blob: false, quiet: 1, now: 1 }); sync(o, s); return o;
  }
  const paper = (s, id, x, y, w, h = 10, props = {}) => make(s, 'paper', id, x + w / 2, y, { ...props, w, h });
  // Включить или выключить то, что предмет сейчас делает: цвет или смесь
  function act(o, s, quiet) { o.my = {}; o.t = 0; if (o.mix) Mix.enter(o, s); else if (o.color) { const B = beh(o); if (B?.enter) B.enter(o, s, quiet); if (!quiet) { say(o, s, o.kind + '.' + o.color, B?.line); } } sync(o, s); }
  function stop(o, s) { if (o.mix) Mix.leave(o, s); else beh(o)?.leave?.(o, s); o.busy = 0; o.light = 0; o.fr = undefined; o.pose = null; o.look = 0; o.oy = o.ox = 0; o.my = {}; s.water = drain(s, o); T(s).flows = T(s).flows.filter(f => f.o !== o); }
  const drain = (s, o) => { for (let i = s.water.length; i--;) if (s.water[i].o && (!o || s.water[i].o === o)) s.water.splice(i, 1); return s.water; };
  function paint(o, color, a = {}) {
    const s = o.s, t = T(s); if (!COLORS.includes(color) || o.gone || o.nopaint) return null; const from = o.color, same = from === color, fresh = !same;
    o.dir = a.dir || o.dir; o.sq = -.24; o.sqv = 0; o.blink = 0; o.age = 0; const c = mid(o);
    if (!same) { stop(o, s); o.mix = null; o.from = from; o.color = o.last = color; o.at = ++t.seq; o.k = a.now ? 1 : 0; o.q = null; o.hit = { x: clampN((a.x ?? c.x) - c.x, -o.w / 2, o.w / 2), y: clampN((a.y ?? c.y) - c.y, -o.h / 2, o.h / 2) }; o.word && (o.locked = Object.values(o.word)[0] === color); act(o, s, a.quiet); pairUp(s); }
    else { const B = beh(o); if (o.mix) act(o, s, true); else if (B?.again) B.again(o, s); else { o.busy = 0; act(o, s, true); } }
    if (!a.quiet) { if (a.blob !== false) { if (t.blobs.length > 11) t.blobs.shift(); t.blobs.push([c.x, c.y, 90, color]); } /* очередь не копим */ const C = { blue: '#5eb2f4', red: '#f2504a', yellow: '#ffcf4a' }[color]; for (let i = 0; i < 12; i++) part(s, 'drop', c.x + o.hit?.x || c.x, c.y, { vx: R(-3, 3), vy: R(-3.4, .5), g: .17, life: 34, r: R(1.4, 3), c: C }); s.onPaint?.(o, color, from); }
    return { fresh, again: same, from };
  }
  function wipe(o, how = null) {
    const s = o.s; if (!o.color || how === 'pen' && o.locked) return false; const c = mid(o); stop(o, s); o.mix = null; o.from = o.color; o.color = null; o.locked = false; o.k = 0; o.q = null; o.wiped = how || 'grey'; o.sq = .16; o.my = {}; o.tint = null; sync(o, s); pairUp(s);
    puffs(s, c.x, c.y, 6, '#c9c8c8'); if (how && G.Paint) T(s).blobs.push([c.x, c.y, 60, how, { e: 1 }]); return true;
  }
  function goHome(o, s) { const a = mid(o); puffs(s, a.x, Math.min(a.y, (s.h || 270) - 8), 7); o.x = o.base.x = o.home.x; o.y = o.base.y = o.home.y; o.away = 0; o.vy = 0; o.kick = 0; o.fallen = 0; o.gone = 0; o.sq = .3; const b = mid(o); puffs(s, b.x, b.y, 7); beh(o)?.home?.(o, s); }

  // Кинематика: толчок, падение, возврат в home через 180 тиков
  function motion(o, s) {
    const t = T(s); if (o.busy || o.mix) { o.away = 0; return; }
    if (o.kick) { if (!walk(o, s, o.kick)) o.kick *= -.4; o.kick *= .93; if (Math.abs(o.kick) < .15) o.kick = 0; o.base.x = o.x; }
    const moved = Math.abs(o.x - o.home.x) > 2 || Math.abs(o.y - o.home.y) > 2;
    if (o.anchor === 'ground' && !o.float && moved || o.fallen) { const foot = o.anchor === 'ground' ? 0 : o.anchor === 'air' || o.anchor === 'wall' ? o.h / 2 : o.h, f = floorAt(s, o.x, o.y + foot, o); if (o.y + foot < f) { o.vy = Math.min(7, o.vy + .34); o.y += o.vy; if (o.y + foot >= f) { o.y = f - foot; if (o.vy > 2) { o.sq = -.25; emit(s, o, 'noise', 80); sfx('land'); } o.vy = 0; } } o.base.y = o.y; if (o.y > (s.h || 270) + 60) o.y = (s.h || 270) + 60; }
    if (moved && !rides(o, s)) { if (++o.away >= HOME) goHome(o, s); } else if (!moved) o.away = 0;
  }

  // --- Смеси: пара ближе 56, цвета разные; эффект получает тот, кого покрасили позже ---
  const place = o => { const x = o.x, y = o.y; o.x = o.base.x; o.y = o.base.y; const c = mid(o); o.x = x; o.y = y; return c; };
  const allowed = (s, m) => { const L = Array.isArray(s.mix) ? s.mix : s.def?.mix || s.page?.mix; return !L || L.includes(m); };
  const apart = (a, b) => { const p = place(a), q = place(b); return Math.hypot(p.x - q.x, p.y - q.y); };
  function mixOf(o, s) {
    if (!o.color || kindOf(o).nomix || o.gone) return null; let best = null, d = PAIR;
    for (const q of s.things) { if (q === o || !q.color || q.color === o.color || q.at > o.at || q.gone || kindOf(q).nomix) continue; const m = blend(o.color, q.color), l = apart(o, q); if (l < d && allowed(s, m)) { d = l; best = m; } }
    if (!best && o.tint) { const m = blend(o.color, o.tint.c); if (m && allowed(s, m)) best = m; } return best;
  }
  function pairUp(s) { for (const o of s.things) { const m = mixOf(o, s); if (m === o.mix) continue; const was = o.mix; stop(o, s); if (was) { o.x = o.base.x; o.y = o.base.y; } o.mix = m; act(o, s, true); if (m) { sparks(s, o.x, mid(o).y, 12, Mix.color[m]); sfx('right'); say(o, s, 'mix.' + m, Mix.lines[m]); s.onMix?.(o, m); } } }
  // Пары для карандашного пунктира: могут смешаться, но хотя бы один ещё набросок
  const maybe = s => { const L = [], M = Array.isArray(s.mix) ? s.mix : s.def?.mix || s.page?.mix; if (M && !M.length) return L; const Q = s.things.filter(o => !kindOf(o).nomix && !o.gone && !(o.secret && !o.lit)); for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) if ((!Q[i].color || !Q[j].color) && apart(Q[i], Q[j]) < PAIR) L.push([Q[i], Q[j]]); return L; };

  // --- Тик ---
  function update(s) {
    const t = T(s), P = G.Paint; t.t++; t.flows.length = 0; drain(s); if (s.stun > 0) s.stun--;
    while (P && t.blobs.length && P.live < 4) { const [x, y, r, c, o] = t.blobs.shift(); P.blob(x, y, r, c, o || {}); }
    if (t.t % 4 === 0 || s.things.some(o => o.tint)) { for (const o of s.things) if (o.tint && --o.tint.t <= 0) o.tint = null; pairUp(s); }
    for (const o of [...s.things]) {
      o.t++; if (o.k < 1) o.k = Math.min(1, o.k + 1 / GROW); o.sqv += -o.sq * .16; o.sqv *= .84; o.sq = clampN(o.sq + o.sqv, -.45, .5); // пружина: вдохнул, раздулся, успокоился
      if (o.wetT > 0) { if (o.wetT-- % 14 === 0 && !o.mix) drops(s, o.x + R(-o.w, o.w) * .4, boxOf(o).y + 3, 1, .5); } if (o.dryT > 0) o.dryT--; if (o.lit > 0) o.lit--; if (o.jig > 0) o.jig--; if (o.stun > 0) { o.stun--; }
      const K = kindOf(o), B = beh(o); motion(o, s);
      if (!o.stun || !K.alive) { if (o.mix) Mix.update(o, s); else if (B) B.update?.(o, s); else K.idle?.(o, s); } K.always?.(o, s);
      o.light = o.mix ? 0 : B?.light || 0; if (o.light && (o.t + o.no) % THROTTLE === 0) emit(s, o, 'light', o.light);
      sync(o, s); const b = body(s); if (b) for (const q of o.solids) if (q.bounce && b.vy < -4 && Math.abs(b.y - q.y) < 16 && b.x + 9 > q.x && b.x - 9 < q.x + q.w && !(o.boing > t.t + 6)) { o.boing = t.t + 20; o.sq = -.2; o.sqv = 0; if (!K.quiet) puffs(s, b.x, q.y, 4, '#ffd6e6'); }
      if (o.color && s.fade && !K.nofade && !o.keep && !s.things.some(q => q.keep && q.color && apart(o, q) < PAIR)) { o.age = (o.age || 0) + 1; o.blink = o.age > s.fade - 120 ? 1 : 0; if (o.age >= s.fade) wipe(o, 'grey'); } else { o.age = 0; o.blink = 0; }
    }
    currents(s); speak(s);
    for (const p of t.parts) { p.t++; p.vy += p.g; p.x += p.vx; p.y += p.vy; if (p.k === 'puff') { p.vx *= .93; p.vy *= .93; } } for (let i = t.parts.length; i--;) if (t.parts[i].t >= t.parts[i].life) t.parts.splice(i, 1);
  }

  // --- Выбор цели ---
  function target(s, z, fresh) { // fresh: только ещё серые
    const X = z.x + z.w / 2, Y = z.y + z.h / 2; let best = null, bd = 1e9;
    for (const o of s.things) { if (o.gone || o.nopaint || fresh && o.color || o.secret && !o.lit && !o.color) continue; const b = aimBox(o); if (!over(b, z.x, z.y, z.w, z.h)) continue; const c = mid(o, b), dx = Math.max(b.x - X, 0, X - b.x - b.w), dy = Math.max(b.y - Y, 0, Y - b.y - b.h), d = Math.hypot(dx, dy) + .25 * Math.hypot(Math.min(60, c.x - X), Math.min(60, c.y - Y));
      if (d < bd - 4 || d < bd + 4 && best && (!o.color !== !best.color ? !o.color : o.prio !== best.prio ? o.prio > best.prio : d < bd)) { best = o; bd = d; } }
    return best;
  }
  const shine = o => !o.color ? 0 : (o.color === 'yellow' ? 60 : o.color === 'red' ? 30 : 20) + (beh(o)?.light || 0) + (o.mix ? 40 : 0) + (o.glow || 0);
  const brightest = s => { let r = null; for (const o of s.things) if (o.color && !o.keep && (!r || shine(o) > shine(r))) r = o; return r; };
  function clear(s) { for (const o of s.things) { stop(o, s); o.mix = null; o.color = null; o.gone = 1; sync(o, s); } s.things.length = 0; store.delete(s); }

  const api = { def, make, paper, update, target, paint, wipe, brightest, emit, push, clear, box: aimBox, kinds: KINDS, COLORS, PAIR, blend, pairs: maybe, parts: s => T(s).parts, state: s => T(s), rides };
  const kit = { T, body, b0, mid, boxOf, over, wall, floorAt, grounded, rides, shift, push, walk, smash, shakeCam, part, drops, puffs, sparks, word, say, emit, flow, pour, sfx, toward, clampN, R, def, INK, TAU, G, beh, kindOf, maybe, PAIRS };
  const Mix = { color: { green: '#52a83c', orange: '#f0882c', violet: '#8a5cd0' } }; api.kit = kit;
  return { Things: api, Mix };
})();

// ===================== Смеси: три эффекта, одинаковые для любого предмета =====================
// Пока смесь жива, собственное действие предмета молчит: из двух правил игроку видно одно.
(() => {
  const { body, flow, push, part, drops, puffs, sparks, clampN } = Things.kit, ease = k => k * k * (3 - 2 * k);
  const opt = (o, m, d) => o.mixSize?.[m]?.h || (o.s.mixSize || o.s.def?.mixSize)?.[m]?.h || d;
  const foot = o => o.base.y + (o.anchor === 'ground' ? 0 : o.anchor === 'ceil' || o.anchor === 'top' ? o.h : o.h / 2), low = o => o.y - o.base.y + foot(o);
  Object.assign(Mix, {
    H: { green: 80, orange: 120, violet: 120 }, UP: 240, PAUSE: 60, foot, low,
    lines: { green: ['nik', 'Оно растёт! Я только посмотрел!', 50], violet: ['anya', 'Меня понесло. Видимо, сюжет.', 90], orange: ['nik', 'Улетело! Я даже не чинил!', 90] },
    height: (o, m = o.mix) => opt(o, m, Mix.H[m]),
    enter(o) { o.my = { g: 0, h: opt(o, o.mix, Mix.H[o.mix]) }; o.x = o.base.x; o.y = o.base.y; },
    leave(o, s) { const up = o.base.y - o.y; o.x = o.base.x; o.y = o.base.y; if (up > 4) { o.sq = .3; puffs(s, o.x, foot(o) - up / 2, 6, Mix.color[o.mix]); } },
    update(o, s) {
      const m = o.my, t = o.t, b = body(s), F = foot(o);
      if (o.mix === 'green') { if (t < 16) { o.jig = 2; return; } m.g = Math.min(1, m.g + 1 / 46); o.y = o.base.y - m.h * ease(m.g); if (t % 5 === 0 && m.g < 1) part(s, 'leaf', o.x + (t % 2 ? 12 : -12), low(o), { vx: t % 2 ? 1 : -1, vy: -.6, g: .05, life: 40, r: 3, c: '#8cd054' });
      }
      else if (o.mix === 'orange') { const U = Mix.UP, P = Mix.PAUSE, w = 30, L = U * 2 + P * 2, q = t < w ? 0 : (t - w) % L; if (t < w) o.jig = 2; const k = t < w ? 0 : q < U ? q / U : q < U + P ? 1 : q < U * 2 + P ? 1 - (q - U - P) / U : 0; o.y = o.base.y - m.h * ease(k); m.fire = q < U && t >= w; if (t % 3 === 0 && (m.fire || t < w)) part(s, 'puff', o.x + (t % 6 ? 14 : -14), low(o) + 4, { vy: 1.4, vx: (t % 5 - 2) * .2, life: 24, r: 4, c: t % 2 ? '#ffc22c' : '#f2504a' }); }
      else { const q = t % 112, d = o.dir; m.q = q; if (q < 26) { m.x = o.x; m.a = q / 26; o.jig = 2; if (q === 0) m.got = 0; } else if (q < 26 + m.h / 2) { m.a = 1; m.x = o.x + d * (q - 26) * 2; flow(s, 'hold', m.x - 21, F - 44, 42, 48, { vx: d * 2, top: F - 16, o }); if (b && Math.abs(b.x - m.x) < 24 && b.y > F - 48 && b.y < F + 10) m.got = 1; if (t % 2 === 0) drops(s, m.x + d * 12, F - 20, 1, 1.6, '#b890ec'); if (t % 20 === 0) Things.emit(s, o, 'push', 0, { dir: d, pow: 2, box: { x: m.x - 20, y: F - 24, w: 40, h: 22 } }); }
        else { if (m.a === 1 && m.got && b) push(s, b, d * 2.4, -3.4); if (m.a === 1) drops(s, m.x, F - 10, 10, 2.4, '#b890ec'); m.a = Math.max(0, m.a - .1); } }
    },
    solid(o) {
      const m = o.my, F = foot(o), L = low(o);
      if (o.mix === 'green') { if (m.g <= 0) return null; const r = [{ x: o.x - 27, y: L, w: 54, h: 6, one: 1 }, { x: o.x - 5, y: L, w: 10, h: Math.max(1, F - L), one: 1, climb: 1 }]; for (let i = 1, y = F - 27; y > F - m.h + 16; y -= 27, i++) if (y > L + 8) r.push({ x: o.x + (i % 2 ? 2 : -32), y, w: 30, h: 5, one: 1 }); return r; }
      if (o.mix === 'orange') { const w = Math.max(60, o.w + 30); return { x: o.x - w / 2, y: L - 6, w, h: 6, one: 1 }; }
      return null;
    },
  });
})();

// ===================== Семнадцать набросков и таз =====================
(() => {
  const { T, body, b0, mid, boxOf, over, wall, floorAt, rides, shift, push, walk, smash, shakeCam, part, drops, puffs, sparks, word, say, emit, flow, pour, sfx, toward, clampN, R, def } = Things.kit;
  const key = k => { try { return !!held[k]; } catch (e) { return false; } };
  const top = (o, y, w, x = {}) => ({ x: o.x - w / 2, y: o.y - y, w, h: 6, one: 1, ...x }); // полка на высоте y над опорой
  const near = (o, s, d, up = 70) => { const b = body(s); return !!b && Math.abs(b.x - o.x) < d && b.y > o.y - up && b.y < o.y + 20; };
  const slick = (o, s, x0, x1, v = 1.6) => flow(s, 'slick', Math.min(x0, x1), o.y, Math.abs(x1 - x0), 4, { vx: v * o.dir, o });
  const every = (o, n, f = 0) => o.t % n === f;

  // Плот: стоит, пока не сели; везёт в сторону мазка и обратно; без пассажира через 180 тиков плывёт домой. Поднимается на любую воду
  const raft = (range, speed, h, w) => ({
    enter(o) { o.busy = 1; o.float = 1; o.my = { v: 0, d: o.dir, idle: 0, end: 0 }; },
    leave(o) { o.float = 0; o.base.x = o.x; },
    update(o, s) {
      const m = o.my, on = rides(o, s), R0 = o.range || range; let surf = 1e9; for (const q of s.water) if (q.o !== o && o.x > q.x && o.x < q.x + q.w && q.y < o.y + 30 && q.y > o.y - 90) surf = Math.min(surf, q.y); m.surf = surf < 1e9; o.y = toward(o.y, m.surf ? surf + 3 : o.home.y, .7);
      if (on) { m.idle = 0; if (m.end > 0) { if (--m.end === 0) m.d = -m.d; m.v = 0; } else { m.v = toward(m.v, m.d * speed, .06); const far = (o.x - o.home.x) * m.d >= R0, back = m.d !== o.dir && (o.x - o.home.x) * m.d >= 0; if (far || back || !walk(o, s, m.v)) { m.end = 60; o.sqv += .08; drops(s, o.x + m.d * w / 2, o.y - 4, 5); } } }
      else if (Math.abs(o.x - o.home.x) > 1.5) { m.v = 0; if (++m.idle > 180) { o.x = toward(o.x, o.home.x, 2); if (Math.abs(o.x - o.home.x) < 2) { o.x = o.home.x; m.d = o.dir; m.end = 0; } } } else { m.d = o.dir; m.end = 0; m.idle = 0; m.v = 0; }
      o.base.x = o.x; if (Math.abs(m.v) > .3 && o.t % 6 === 0) drops(s, o.x - m.d * w / 2, o.y - 3, 1, 1);
    },
    solid: o => top(o, h, w), raft: 1,
  });
  // Вода от предмета: растёт до h, течёт в сторону мазка, у стен кончается, ямы заполняет; сигнал dry её убирает
  function spill(o, s, back, fwd, h, rate, v) {
    const m = o.my; m.f = clampN((m.f || 0) + (o.dryT > 0 ? -.02 : rate), 0, 1); if (!m.f) return; const g = Math.min(1, m.f * 2.2), y = o.y - h * m.f; let a = 0, b = 0;
    const run = (d, max) => { let x = 0; while (x < max && !wall(s, o.x + d * (x + 4) - 4, o.y - 14, 8, 10, o) && o.x + d * (x + 8) > 0 && (!s.w || o.x + d * (x + 8) < s.w)) x += 8; return Math.min(x, max); };
    if (m.L === undefined || o.t % 15 === 0) { m.L = run(-o.dir, back); m.Rr = run(o.dir, fwd); } a = m.L * g; b = m.Rr * g; pour(s, o, o.dir > 0 ? o.x - a : o.x - b, y, a + b, h * m.f + 2, v * o.dir); m.x0 = o.x - o.dir * a; m.x1 = o.x + o.dir * b; if (o.t % 9 === 0 && b > 10) drops(s, m.x1, y + 2, 1, 1);
  }
  // Горка: ступени-ленты вниз по ходу мазка. Вверх по ней можно, но течение против
  const chute = (o, x0, len, h) => { const n = Math.round(len / 9), g = clampN(o.t / 30, 0, 1), L = []; for (let i = 0; i < Math.floor(n * g + .001); i++) { const u = i / (n - 1), a = x0 + i * 9; L.push({ x: o.dir > 0 ? o.x + a : o.x - a - 11, y: o.y - h * (1 - u * u * (3 - 2 * u)) - 1, w: 11, h: 5, one: 1, carry: 1.8 * o.dir, anim: 1 }); } return L; };

  // ---------- Облако ----------
  def('cloud', {
    w: 96, h: 40, anchor: 'air', mass: 1.2,
    blue: { line: ['nik', 'А почему только мне?', 70], enter(o) { o.busy = 1; o.my = { len: 0 }; }, leave(o) { o.base.x = o.x; },
      update(o, s) { const m = o.my, n = s.things.find(q => q.kind === 'nik' && Math.abs(q.x - o.home.x) < 170), to = o.home.x + (n ? clampN(n.x - o.home.x, -56, 56) : 0); o.x = toward(o.x, to, .5); o.base.x = o.x; m.y = Math.min(floorAt(s, o.x, o.y + 22, o), (s.h || 270) + 20); m.len = Math.min(m.len + 7, m.y - o.y - 12); const base = s.solids.reduce((f, z) => !z.o && !z.climb && o.x >= z.x && o.x <= z.x + z.w && z.y > o.y + 20 ? Math.min(f, z.y) : f, m.y + 60), down = o.y + 12 + m.len >= m.y;
        if (every(o, 20)) emit(s, o, 'wet', 0, { box: { x: o.x - 40, y: o.y + 10, w: 80, h: down ? base - o.y : m.len + 8 } }); if (down) { if (o.t % 3 === 0) drops(s, o.x + R(-38, 38), m.y - 1, 1, 1.2); if (o.t > 60 && !s.solids.some(z => z.o && z.y === m.y && Math.abs(z.x + z.w / 2 - o.x) < 40)) flow(s, 'slick', o.x - 42, m.y, 84, 4, { vx: 1.6 * o.dir, o }); } },
      back(g, o, X, Y) { const m = o.my; g.strokeStyle = '#3f86dc'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 22; i++) { const x = X - 40 + i * 3.8, y = (i * 37 + o.t * 7) % Math.max(12, m.len), a = Y + 12 + y; if (y < m.len) { g.moveTo(x, a); g.lineTo(x - 1, Math.min(Y + 12 + m.len, a + 9)); } } g.stroke(); } },
    red: { line: ['cloud', 'Прыгать можно. Кусать нельзя!'], solid: o => top(o, 21, 88, { bounce: 9.8 }), // вата упругая вся: влетела головой снизу и прыжок выдохся — подбросит наверх
      update(o, s) { const m = o.my, b = body(s); if (m.cd > 0) { m.cd--; return; } if (!b || b.on || b.vy >= 0 || b.vy < -2 || Math.abs(b.x - o.x) > 46 || b.y - 52 > o.y + 14 || b.y < o.y + 4) return; m.cd = 40; push(s, b, 0, -9.8); o.sq = -.3; o.sqv = 0; sfx('bounce'); puffs(s, b.x, o.y + 12, 6, '#ffc4d8', 1.6); } },
    yellow: { light: 120, line: ['cat', 'Наконец-то включили.', 60], update(o, s) { if (every(o, 24, 6)) { emit(s, o, 'dry', 0, { box: { x: o.x - 75, y: o.y - 60, w: 150, h: 240 } }); emit(s, o, 'warm', 130); } } },
  });

  // ---------- Кот ----------
  def('cat', {
    w: 32, h: 27, turn: 1, alive: 1, mass: 1.4, soakable: 1, props: { soak: 1 },
    blue: { line: ['cat', 'Я запомнил. Дату тоже.'], enter(o) { o.busy = 1; o.my = { p: 0, x0: o.x, run: 0 }; sfx('meow', 'angry'); }, home(o) { o.my.p = 3; }, leave(o) { o.base.x = o.x; },
      update(o, s) { const m = o.my; if (m.p === 0) { o.jig = 2; o.sq = -.12 * Math.min(1, o.t / 20); if (o.t % 4 === 0) drops(s, o.x, o.y - 20, 1); if (o.t > 30) { m.p = 1; o.sqv = .15; } }
        else if (m.p === 1) { o.pose = 'walk'; m.run += 3.4; if (!walk(o, s, 3.4 * o.dir) || m.run >= (o.range || 260)) { m.p = 2; o.pose = null; o.busy = 0; o.sq = -.3; o.base.x = o.x; puffs(s, o.x, o.y - 4, 4); } if (o.t % 20 === 0) { emit(s, o, 'shake', 70); emit(s, o, 'push', 30, { dir: o.dir, pow: 3 }); emit(s, o, 'scare', 60); } if (o.t % 3 === 0) drops(s, o.x - o.dir * 10, o.y - 4, 1, 1); m.x1 = o.x; }
        if (m.x1 !== undefined) slick(o, s, m.x0, m.x1); },
      leavePose: 1 },
    red: { line: ['cat', 'Не вижу разницы.'], enter(o) { o.my = { c: 0 }; sfx('meow', 'lion'); },
      update(o, s) { const m = o.my, q = o.t % 150; o.pose = null; m.roar = 0; if (m.cuc) { const u = o.t - m.cuc; m.oy = u < 40 ? -Math.abs(Math.sin(u / 40 * Math.PI)) * 46 : 0; o.oy = m.oy; if (u < 40) return; if (u === 40) { o.sq = -.35; puffs(s, o.x, o.y, 5); } if (u > 110) m.cuc = 0; return; } o.oy = 0;
        if (o.t === 330 && !m.seen) { m.cuc = o.t; m.seen = 1; m.cx = o.x - o.dir * 30; word(s, o.x, o.y - 44, '!', '#2f8030', { r: 20 }); return; }
        if (q > 20 && q <= 54) o.sq = toward(o.sq, .24, .02); if (q === 55) { sfx('meow', 'lion'); shakeCam(s, 3); o.sq = -.2; } if (q > 54 && q < 84) { m.roar = 1; o.pose = 'roar'; const x = o.dir > 0 ? o.x + 6 : o.x - 146; flow(s, 'wind', x, o.y - 80, 140, 84, { vx: 3 * o.dir, o }); emit(s, o, 'push', 0, { dir: o.dir, pow: 4, box: { x, y: o.y - 90, w: 140, h: 94 } }); emit(s, o, 'scare', 120); } },
      leave(o) { o.oy = 0; }, solid: o => o.my.cuc ? null : top(o, 28, 34),
      front(g, o, X, Y) { const m = o.my; if (!m.cuc) return; g.save(); g.translate(X - o.dir * 30, Y - 4); g.fillStyle = '#0e2e16'; g.beginPath(); g.ellipse(0, 0, 14, 5.4, -.08, 0, 7); g.fill(); g.fillStyle = '#52a83c'; g.beginPath(); g.ellipse(0, -.4, 12.8, 4.2, -.08, 0, 7); g.fill(); g.fillStyle = '#8cd054'; for (let i = -3; i < 4; i++) g.fillRect(i * 3.4, -2 + (i & 1), 1.6, 1.4); g.restore(); } },
    yellow: { light: 60, line: ['cat', 'Это не любовь. Это вибрация.'], enter() { sfx('purr'); }, update(o, s) { o.jig = 2; if (every(o, 320, 319)) sfx('purr'); if (every(o, 40, 10)) { emit(s, o, 'shake', 120); part(s, 'ring', o.x, o.y - 12, { life: 34, r: 8, c: '#f49c14' }); } if (every(o, 55, 5)) part(s, 'heart', o.x + R(-8, 8), o.y - 26, { vy: -.6, vx: R(-.3, .3), life: 60, r: 3.4, c: '#f2708c' }); }, solid: o => top(o, 25, 34) },
  });

  // ---------- Пёс ----------
  def('dog', {
    w: 44, h: 33, turn: 1, alive: 1,
    blue: { line: ['dog', 'ДЕЛЮСЬ!', 24], update(o, s) { const q = o.t % 170; o.still = !(q > 18 && q < 66); if (q < 18) o.sq = -.02 * q; if (q === 19) sfx('splash'); if (!o.still) { o.jig = 2; drops(s, o.x + R(-14, 14), o.y - R(12, 32), 2, 4); if (q % 20 === 0) emit(s, o, 'wet', 92); } if (o.t > 30) slick(o, s, o.x - 58, o.x + 58); }, leave(o) { o.still = 0; } },
    red: { enter(o) { o.busy = 1; o.my = { p: 0, n: 0 }; o.still = 0; }, leave(o) { o.base.x = o.x; o.pose = null; },
      update(o, s) { const m = o.my; m.n++; if (m.p === 0) { o.sq = -.1 - .06 * Math.sin(m.n * .9); if (m.n % 5 === 0) puffs(s, o.x - o.dir * 18, o.y - 2, 1, '#d8c8b0'); if (m.n > 32) { m.p = 1; m.n = 0; sfx('bark'); } }
        else if (m.p === 1) { o.pose = 'walk'; if (m.n % 3 === 0) puffs(s, o.x - o.dir * 20, o.y - 3, 1, '#d8c8b0'); if (m.n % 20 === 1) emit(s, o, 'push', 34, { dir: o.dir, pow: 5 }); smash(o, s, o.x + (o.dir > 0 ? 8 : -40), o.y - 30, 32, 26); if (!walk(o, s, 5 * o.dir) || Math.abs(o.x - o.home.x) >= (o.range || 260)) { m.p = 2; m.n = 0; o.sq = -.4; o.pose = null; shakeCam(s, 4); sfx('stamp'); emit(s, o, 'shake', 110); for (let i = 0; i < 5; i++) part(s, 'star', o.x + o.dir * 16, o.y - 30, { vx: R(-2, 2), vy: R(-2.4, -1), life: 40, r: 3, c: '#ffe264' }); } }
        else if (m.p === 2) { if (m.n > 40) { m.p = 3; m.door = 1; m.back = o.x > o.home.x ? -1 : 1; } } else if (m.p === 3) { o.pose = 'walk'; o.look = m.back; o.x = toward(o.x, o.home.x, 2.6); if (Math.abs(o.x - o.home.x) < 1) { o.x = o.home.x; m.p = 4; m.n = 0; o.pose = null; o.look = 0; o.sq = -.25; o.busy = 0; puffs(s, o.x, o.y, 5); say(o, s, 'dog.red', ['dog', 'ТЫ ПРОСИЛА ОТКРЫТЬ!', 16]); } } o.base.x = o.home.x; },
      solid: o => top(o, o.my.p >= 3 ? 40 : 29, o.my.p >= 3 ? 58 : 40),
      front(g, o, X, Y) { if (!o.my.door) return; const y = Y - 40 + (o.my.p === 3 ? Math.sin(o.t * .7) * 1.5 : 0); g.fillStyle = '#3a1408'; g.fillRect(X - 30, y - 1, 60, 9); g.fillStyle = '#b9642c'; g.fillRect(X - 29, y, 58, 7); g.fillStyle = '#f3b86e'; g.fillRect(X - 29, y, 58, 1.5); g.fillStyle = '#94471f'; g.fillRect(X - 23, y + 2.5, 18, 3); g.fillRect(X + 1, y + 2.5, 18, 3); g.fillStyle = '#ffcf4a'; g.fillRect(X + 23, y + 2.5, 3, 3); } },
    yellow: { light: 60, line: ['dog', 'Ты вернулась…', 40], update(o, s) { if (every(o, 40)) emit(s, o, 'warm', 70); if (every(o, 90, 20)) word(s, o.x + 12, o.y - 36, 'z', '#c97a12', { life: 60, r: 12 }); o.oy = Math.sin(o.t / 26) * .8; }, leave(o) { o.oy = 0; }, solid: o => top(o, 32, 42) },
  });

  // ---------- Никита ----------
  def('nik', {
    w: 26, h: 64, turn: 1, alive: 1, prio: -1,
    blue: { ...raft(160, 1.5, 8, 74), line: ['nik', 'Я моряк! Где берег? Мне туда'],
      front(g, o, X, Y) { const y = Y - 9 + Math.sin(o.t / 14) * .7; g.beginPath(); g.moveTo(X - 38, y); g.lineTo(X + 38, y); g.lineTo(X + 28, y + 13); g.lineTo(X - 28, y + 13); g.closePath(); g.fillStyle = '#3a0810'; g.fill(); g.beginPath(); g.moveTo(X - 36, y + 1.2); g.lineTo(X + 36, y + 1.2); g.lineTo(X + 27, y + 11.8); g.lineTo(X - 27, y + 11.8); g.closePath(); g.fillStyle = '#d4232f'; g.fill(); g.fillStyle = '#edf4fd'; g.fillRect(X - 37, y - .5, 74, 3); g.fillStyle = '#a81528'; g.fillRect(X - 29, y + 9, 58, 2); } },
    red: { line: ['nik', 'Плащ есть. Летать страшно. Полетишь ты'], solid: o => ({ x: o.x + o.dir * 32 - 22, y: o.y - 22, w: 44, h: 5, one: 1, bounce: 11.2 }),
      front(g, o, X, Y) { const a = X + o.dir * 11, b = X + o.dir * 54, y = Y - 22, d = 5 + o.sq * -26; g.strokeStyle = '#3a0810'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(a, y - 3); g.quadraticCurveTo((a + b) / 2, y + d, b, y - 1); g.stroke(); g.strokeStyle = '#d4232f'; g.lineWidth = 4.6; g.stroke(); g.strokeStyle = '#ffa08c'; g.lineWidth = 1; g.beginPath(); g.moveTo(a, y - 4.4); g.quadraticCurveTo((a + b) / 2, y + d - 1.4, b, y - 2.4); g.stroke(); g.fillStyle = '#6e2f16'; g.fillRect(b - 2, y - 2, 4, 24); } },
    yellow: { light: 110, line: ['nik', 'Аня, а где у меня кнопка?'], enter(o) { o.busy = 1; o.my = { v: 0 }; }, leave(o) { o.base.x = o.x; o.pose = null; o.look = 0; },
      update(o, s) { const b = body(s), m = o.my; if (!b) return; const d = b.x - o.x, far = Math.abs(d) > 46, to = far && Math.abs(b.x - o.home.x) < (o.range || 260) + 46 ? Math.sign(d) * 2 : 0; m.v = toward(m.v, to, .2); const nx = o.x + m.v; if (m.v && Math.abs(nx - o.home.x) <= (o.range || 260) && floorAt(s, nx + Math.sign(m.v) * 8, o.y, o) < o.y + 6) walk(o, s, m.v); else m.v = 0; o.pose = Math.abs(m.v) > .4 ? 'run' : null; o.look = Math.sign(d) || 1; o.base.x = o.x; if (every(o, 26)) sparks(s, o.x, o.y - 40, 1); } },
  });

  // ---------- Цветок ----------
  def('flower', {
    w: 32, h: 47, turn: 1,
    blue: { line: ['flower', 'Сам себя не польёшь…'], update(o, s) { const q = o.t % 64; if (q > 44) o.sq = toward(o.sq, .12, .02); if (q === 0) { drops(s, o.x + o.dir * 9, o.y - 32, 5, .8); o.sq = -.12; } if (q === 20) { emit(s, o, 'wet', 76); drops(s, o.x + o.dir * 9, o.y, 4, 1.6); } if (o.t > 24) slick(o, s, o.x - 50, o.x + 50); } },
    red: { line: [['flower', 'Очень приятно. Извините', 20]], enter(o) { o.my = { p: 0, n: 0 }; },
      update(o, s) { const m = o.my, b = body(s); m.n++; m.ox = 0; o.fr = m.p === 1 ? 2 : m.p === 3 && m.n < 22 ? 1 : 0; if (m.p < 3) o.look = b && near(o, s, 60) && Math.abs(b.x - o.x) > 3 ? Math.sign(b.x - o.x) : o.look || o.dir; const D = o.look; if (m.p === 0) { if (m.n > 24 && near(o, s, 46)) { m.p = 1; m.n = 0; } } else if (m.p === 1) { m.ox = Math.sin(m.n * .55) * 3; if (m.n > 38) { m.p = 2; m.n = 0; } } else if (m.p === 2) { m.ox = -D * m.n * .7; o.sq = -.02 * m.n; if (m.n > 13) { m.p = 3; m.n = 0; sfx('bounce'); shakeCam(s, 3); if (b && near(o, s, 60)) { push(s, b, 5.4 * D, -6); sparks(s, b.x, b.y - 30, 8, '#ffa08c', 3); } emit(s, o, 'push', 72, { dir: D, pow: 5 }); word(s, o.x + D * 30, o.y - 44, 'БАМ!', '#d4232f', { r: 18 }); } } else { m.ox = D * 18 * Math.max(0, 1 - m.n / 20); if (m.n > 70) { m.p = 0; m.n = 0; } } o.ox = m.ox; }, leave(o) { o.ox = 0; } },
    yellow: { light: 120, line: ['flower', 'Смотрю только на вас. Работа такая'], update(o, s) { const b = body(s); if (b && Math.abs(b.x - o.x) > 6) o.look = Math.sign(b.x - o.x); }, leave(o) { o.look = 0; }, s: .8, solid: o => top(o, 50, 36) },
  });

  // ---------- Чайник ----------
  def('kettle', {
    w: 40, h: 36, turn: 1, mass: 1,
    blue: { line: ['kettle', 'Всем налью! Даже полу!'], update(o, s) { if (o.t > 14) spill(o, s, 36, o.range || 150, 20, .011, 1.6); else o.sq = .012 * o.t; if (every(o, 30, 25)) emit(s, o, 'wet', 100); if (o.t % 4 === 0) drops(s, o.x + o.dir * 38, o.y - 4, 1, 1.4); } },
    red: { line: ['kettle', 'Я спокоен! Я СПОКОЕН!'], update(o, s) { const H = o.rise || 120; if (o.t < 26) { o.jig = 2; o.sq = .01 * o.t; return; } o.jig = 2; const q = o.t % 60; o.my.h = H - (q < 20 ? 0 : 14); if (q % 20 === 0) { o.sqv += q ? .03 : .08; part(s, 'note', o.x + R(-16, 16), o.y - 40, { vy: -1.2, vx: R(-.8, .8), life: 60, r: q ? 7 : 10, c: q ? '#a81528' : '#d4232f' }); } flow(s, 'up', o.x - 17, o.y - 28 - H, 34, H + 26, { v: 4.4, look: 'steam', o }); if (o.t % 3 === 0) part(s, 'puff', o.x + R(-7, 7), o.y - 32, { vy: -R(3, 5), vx: R(-.4, .4), life: 34, r: R(4, 8), c: '#fffdf6' }); if (every(o, 60, 30)) { emit(s, o, 'noise', 140); emit(s, o, 'warm', 60); } } },
    yellow: { light: 60, line: ['kettle', 'Тсс. Завариваюсь'], update(o, s) { if (every(o, 40, 8)) { emit(s, o, 'dry', 110); emit(s, o, 'warm', 110); } if (every(o, 22)) part(s, 'puff', o.x + o.dir * 14, o.y - 28, { vy: -.6, life: 50, r: 3, c: '#fff4b0' }); }, solid: o => top(o, 42, 34) },
  });

  // ---------- Книга ----------
  def('book', {
    w: 38, h: 41, turn: 1, mass: 1,
    blue: { line: ['book', 'Читайте быстрее! Сюжет уходит!'], update(o, s) { if (o.t > 30) slick(o, s, o.x + o.dir * 50, o.x + o.dir * (o.range || 140), 1.8); if (every(o, 14)) { if (o.t < 40) sfx('paper'); part(s, 'sheet', o.x + o.dir * 90, o.y - 6, { vx: o.dir * R(1, 2), vy: -R(.4, 1), g: .03, life: 50, r: 5, c: '#fcf6e4' }); } }, solid: o => [...chute(o, 2, 62, 36), { x: o.dir > 0 ? o.x - 30 : o.x + 4, y: o.y - 42, w: 26, h: 6, one: 1 }] },
    red: { line: ['book', 'Хвать! Ну что, увлекла?', 90], enter(o) { o.my = { p: 0, n: 0 }; },
      update(o, s) { const m = o.my, b = body(s); m.n++; const on = b && Math.abs(b.x - o.x) < 23 && b.y > o.y - 34 && b.y < o.y + 4; o.fr = m.p === 1 ? (m.n > 6 ? 1 : 0) : m.p === 2 ? 2 : m.p === 3 && m.n < 20 ? 1 : 0; if (m.p === 0) { if (on && m.n > 20) { m.p = 1; m.n = 0; } } else if (m.p === 1) { o.sq = toward(o.sq, .22, .03); o.jig = 2; if (m.n > 15) { m.p = 2; m.n = 0; o.sq = -.42; sfx('paper'); sfx('land'); m.got = on; emit(s, o, 'noise', 90); puffs(s, o.x, o.y - 14, 5, '#fcf6e4', 2); } } else if (m.p === 2) { if (m.got && b) { b.vy = 0; b.x = toward(b.x, o.x, 2); b.y = Math.min(b.y, o.y - 10); o.jig = 2; } if (m.n > 13) { m.p = 3; m.n = 0; o.sq = .4; if (m.got) { push(s, b, 1.4 * o.dir, -9.4); sfx('bounce'); } emit(s, o, 'push', 60, { dir: o.dir }); } } else if (m.n > 56) { m.p = 0; m.n = 0; } } },
    yellow: { light: 140, line: ['book', 'Спойлер! Финал светлый'], update(o, s) { if (every(o, 30)) sparks(s, o.x, o.y - 30, 1); }, solid: o => top(o, 34, 34) },
  });

  // ---------- Диван ----------
  def('sofa', {
    w: 104, h: 44,
    blue: (r => ({ ...r, line: ['sofa', 'Отплываем! Пульт за борт!'], enter(o, s) { r.enter(o, s); part(s, 'sheet', o.x + 30, o.y - 26, { vx: 1.6, vy: -3, g: .16, life: 50, r: 4, c: '#2c2a44' }); } }))(raft(220, 1.7, 26, 100)),
    red: { line: ['sofa', 'Засиделись?'], solid: o => top(o, 40, 98, { bounce: 10.8 }) },
    yellow: { light: 50, line: ['sofa', 'Гости? Раскладываюсь'], update(o, s) { o.my.g = clampN((o.t - 14) / 24, 0, 1); o.wide = .58 + .42 * o.my.g + (o.t > 38 && o.t < 52 ? Math.sin(o.t - 38) * .02 : 0); if (o.t < 14) o.sq = -.012 * o.t; if (o.t === 38) { sfx('land'); for (const d of [-84, 84]) puffs(s, o.x + d, o.y - 4, 4); } }, leave(o) { o.wide = 0; }, solid: o => top(o, 23, 104 + 72 * (o.my.g || 0), { anim: 1 }) },
  });

  // ---------- Бюст учёного ----------
  def('bust', {
    w: 42, h: 58, turn: 1,
    blue: { line: ['bust', 'Перечитал свои ранние труды…'], update(o, s) { spill(o, s, 90, o.range || 110, o.rise || 44, .0055, .5); if (o.t % 5 === 0) drops(s, o.x + (o.t % 10 ? 5 : -5), o.y - 34, 1, 1.4); if (every(o, 40, 30)) emit(s, o, 'wet', 100); } },
    red: { line: ['bust', 'Не согласен! Заранее!'], enter(o) { o.my = { ox: 0 }; }, leave(o) { o.ox = 0; },
      update(o, s) { const q = o.t % 104, b = body(s); o.fr = q < 30 ? 0 : q < 35 ? 2 : q < 48 ? 1 : 0; if (q < 30) { o.ox = -o.dir * q * .35; o.sq = -.006 * q; if (q > 20) o.jig = 2; } else if (q < 38) { o.ox = o.dir * (q - 30) * 6; const x = o.dir > 0 ? o.x + 6 : o.x - 74; smash(o, s, x, o.y - 40, 68, 34); if (b && over(b0(b), x, o.y - 44, 68, 42) && !(o.my.hit > o.t)) { o.my.hit = o.t + 40; push(s, b, 5 * o.dir, -5.2); sfx('bounce'); sparks(s, b.x, b.y - 26, 7, '#ffa08c', 3); } if (q === 33) emit(s, o, 'push', 0, { dir: o.dir, pow: 5, box: { x, y: o.y - 60, w: 68, h: 60 } }); if (q === 37) { shakeCam(s, 3); sfx('land'); } } else o.ox = toward(o.ox || 0, 0, 1.4); } },
    yellow: { light: 150, line: ['bust', 'Эврика! …Забыл. Но светло'], enter(o, s) { sfx('light'); part(s, 'bulb', o.x, o.y - 62, { life: 100, r: 7, vy: -.05, c: '#ffe264' }); }, update(o, s) { if (every(o, 300, 299)) { part(s, 'bulb', o.x, o.y - 62, { life: 60, r: 7, vy: -.05, c: '#ffe264' }); o.sqv = .06; } }, solid: o => top(o, 48, 38) },
  });

  // ---------- Дверь ----------
  const shut = o => ({ x: o.x - 6, y: o.y - o.h, w: 12, h: o.h });
  const rattle = (o, s) => { if (!o.lock) return false; if (o.t < 30) o.jig = 2; return true; };
  def('door', {
    w: 52, h: 86, turn: 1, solid: shut,
    blue: { line: ['door', 'Вход свободный. Выход вплавь'], solid: o => o.lock ? shut(o) : null, update(o, s) { if (rattle(o, s)) return; if (o.t === 1) sfx('splash'); const x = o.x - 20; flow(s, key('j') || key('u') ? 'up' : 'wind', x, o.y - 118, 40, 118, { v: 3.6, vx: 1.3 * o.dir, look: 'fall', o }); if (o.t % 3 === 0) drops(s, o.x + R(-18, 18), o.y - 2, 1, 1.8); slick(o, s, o.x - 26, o.x + o.dir * 60); if (every(o, 30, 3)) emit(s, o, 'wet', 60); } },
    red: { line: ['door', 'Стучаться надо! Вот так!', 40], solid: o => o.lock || !o.my.open ? shut(o) : null, enter(o) { o.my = { open: 0 }; }, update(o, s) { if (rattle(o, s)) return; const m = o.my, b = body(s), z = o.t - (m.at || 0); o.fr = !m.open ? 0 : z < 12 ? 1 : z < 28 ? 2 : 0; if (!m.open) { o.ox = -o.dir * o.t * .12; o.jig = o.t > 12 ? 2 : 0; if (o.t >= 24) { m.open = 1; m.at = o.t; o.ox = 0; o.sq = -.2; sfx('stamp'); shakeCam(s, 6); puffs(s, o.x + o.dir * 24, o.y - 20, 8, '#fffdf6', 2.4); if (b && (b.x - o.x) * o.dir > -8 && near(o, s, 64, 90)) push(s, b, 4.6 * o.dir, -3.6); emit(s, o, 'push', 86, { dir: o.dir, pow: 6 }); emit(s, o, 'noise', 160); word(s, o.x, o.y - 84, 'БАХ!', '#d4232f', { r: 18 }); } } }, leave(o) { o.ox = 0; } },
    yellow: { light: 90, line: ['nik', 'Я просто мимо стоял! Ухом!', 50], solid: o => o.lock || !(o.my.o > .5) ? shut(o) : null, enter(o) { o.my = { o: 0 }; }, update(o, s) { if (rattle(o, s)) return; const w = o.my.o; o.my.o = toward(w, near(o, s, 62, 90) || rides(o, s) ? 1 : 0, .07); if (w === 0 && o.my.o > 0) sfx('light'); } },
  });

  // ---------- Принтер ----------
  def('printer', {
    w: 54, h: 40, turn: 1, mass: 1,
    blue: { line: ['printer', 'Замял. Красиво замял'], update(o, s) { if (o.t < 40) o.jig = 2; if (o.t === 2) sfx('paper'); if (o.t > 30) slick(o, s, o.x + o.dir * 76, o.x + o.dir * (o.range || 180), 1.8); }, solid: o => [...chute(o, 16, 72, 26), { x: o.dir > 0 ? o.x - 26 : o.x - 16, y: o.y - 33, w: 42, h: 6, one: 1 }] },
    red: { line: ['printer', 'НЕ ТО! ЗАТО БЫСТРО!'], enter(o) { o.my = { sh: [null, null] }; }, update(o, s) { const m = o.my, q = o.t % 48; o.fr = o.t < 48 ? 0 : q < 7 ? 1 : q < 26 ? 2 : 0; if (o.t < 24) { o.jig = 2; return; } if (q > 36) o.sq = toward(o.sq, .12, .02); if (q === 0) { const i = o.t / 48 % 2; m.sh[i] = { x: o.x + o.dir * 46, y: o.y - 32, n: 0 }; o.sq = -.24; sfx('paper'); } for (let i = 0; i < 2; i++) { const p = m.sh[i]; if (!p) continue; p.x += 2.4 * o.dir; p.n++; if (p.n > 92 || wall(s, p.x - 6, p.y - 2, 12, 6, o)) { for (let k = 0; k < 5; k++) part(s, 'sheet', p.x + R(-10, 10), p.y, { vx: R(-1.4, 1.4), vy: -R(1), g: .05, life: 40, r: 4, c: '#fcf6e4' }); m.sh[i] = null; } else if (p.n % 20 === 0) emit(s, o, 'push', 0, { dir: o.dir, box: { x: p.x - 16, y: p.y - 6, w: 32, h: 16 } }); } }, solid: o => (o.my.sh || []).map(p => p ? { x: p.x - 18, y: p.y, w: 36, h: 5, one: 1 } : { x: -999, y: -999, w: 1, h: 1, one: 1 }),
      front(g, o, X, Y) { for (const p of o.my.sh || []) if (p) { const x = X + p.x - o.x, y = Y + p.y - o.y, d = o.dir; g.fillStyle = '#3a3450'; g.beginPath(); g.moveTo(x + d * 21, y + 1); g.lineTo(x - d * 19, y - 2); g.lineTo(x - d * 14, y + 8); g.closePath(); g.fill(); g.fillStyle = '#fcf6e4'; g.beginPath(); g.moveTo(x + d * 18, y + 1); g.lineTo(x - d * 17, y - .8); g.lineTo(x - d * 13, y + 2.4); g.closePath(); g.fill(); g.fillStyle = '#f2504a'; g.beginPath(); g.moveTo(x + d * 14, y + 2); g.lineTo(x - d * 12, y + 3); g.lineTo(x - d * 13, y + 6.4); g.closePath(); g.fill(); } } },
    yellow: { light: 100, line: ['printer', 'Свет в двух экземплярах. Распишитесь'], update(o, s) { o.my.n = o.t < 26 ? 0 : o.t < 52 ? 1 : 2; if (o.t === 26 || o.t === 52) { const i = o.t / 26; o.sq = -.25; sfx('paper'); sparks(s, o.x + o.dir * (6 + i * 48), o.y - i * 42, 8); } }, solid: o => { const L = [top(o, 34, 40)]; for (let i = 1; i <= (o.my.n || 0); i++) L.push({ x: o.x + o.dir * (6 + i * 48) - 21, y: o.y - i * 42, w: 42, h: 6, one: 1 }); return L; },
      front(g, o, X, Y) { for (let i = 1; i <= (o.my.n || 0); i++) { const x = X + o.dir * (6 + i * 48), y = Y - i * 42; g.fillStyle = 'rgba(255,214,70,.28)'; g.beginPath(); g.ellipse(x, y + 3, 32, 13, 0, 0, 7); g.fill(); g.fillStyle = '#94500c'; g.fillRect(x - 21, y - 1, 42, 8); g.fillStyle = '#fff4b0'; g.fillRect(x - 20, y, 40, 6); g.fillStyle = '#efa51e'; for (let k = 0; k < 3; k++) g.fillRect(x - 15 + k * 11, y + 2.5, 8, 1.2); } } },
  });

  // ---------- Клерк ----------
  def('clerk', {
    w: 28, h: 62, turn: 1, alive: 1, props: { keep: 1 },
    blue: { line: ['clerk', 'Баланс сошёлся… Как красиво…'], enter(o) { o.busy = 1; o.my = { x0: o.x, x1: o.x, p: 0 }; }, home(o) { o.my.p = 2; }, leave(o) { o.base.x = o.x; }, update(o, s) { const m = o.my; if (o.t % 4 === 0) drops(s, o.x, o.y - 48, 1, 1.6); if (o.t > 30 && m.p === 0) { if (!walk(o, s, 1.4 * o.dir) || Math.abs(o.x - m.x0) > (o.range || 160)) { m.p = 1; o.busy = 0; o.base.x = o.x; } m.x1 = o.x; } if (o.t > 30) slick(o, s, m.x0 - o.dir * 14, m.x1 + o.dir * 14); if (every(o, 40)) emit(s, o, 'wet', 50); } },
    red: { line: ['clerk', 'Годами! Мне! Мешал! Этот! Шкаф!'], enter(o) { o.busy = 1; o.my = { p: 0, n: 0 }; }, leave(o) { o.base.x = o.x; o.look = 0; },
      update(o, s) { const m = o.my, v = 1.2 * o.dir, F = { x: o.dir > 0 ? o.x + 4 : o.x - 26, y: o.y - 56, w: 22, h: 50 }; if (o.t < 28) { o.sq = -.008 * o.t; return; } if (m.p === 0) { let stuck = false; for (const q of s.solids) if (q.shove && over(q, F.x, F.y, F.w, F.h)) { const nx = q.x + v; if (s.solids.some(z => z !== q && !z.one && z.o !== o && over(z, nx, q.y + 2, q.w, q.h - 4)) || nx < 0 || s.w && nx + q.w > s.w) stuck = true; else { q.x = nx; m.load = 1; if (o.t % 6 === 0) puffs(s, q.x + q.w / 2, q.y + q.h, 1, '#d8c8b0'); } }
        for (const q of s.things) if (q !== o && q.heavy && !q.gone && over(boxOf(q), F.x, F.y, F.w, F.h)) { q.x += v; q.base.x = q.home.x = q.x; } o.sqv += o.t % 16 === 0 ? .05 : 0; if (every(o, 20)) emit(s, o, 'push', 0, { dir: o.dir, pow: 2, box: F }); if (stuck || !walk(o, s, v) || Math.abs(o.x - o.home.x) > (o.range || 180)) { m.p = 1; m.n = 0; puffs(s, o.x, o.y - 50, 3); } }
        else if (++m.n > 180) { o.look = o.home.x > o.x ? 1 : -1; o.x = toward(o.x, o.home.x, 1.6); if (Math.abs(o.x - o.home.x) < 1) { o.x = o.home.x; o.look = 0; o.busy = 0; } } } },
    // Приседает, пока рядом стоят на полу; сели на папку — поднимает
    yellow: { light: 60, line: ['clerk', 'Мне можно улыбаться? А по какому приказу?'], enter(o) { o.my = { up: 0 }; }, update(o, s) { const on = rides(o, s); o.my.up = toward(o.my.up, on ? 1 : 0, on ? .022 : .04); o.tall = .62 + .38 * o.my.up; if (on && o.my.up < 1) o.jig = 1; }, leave(o) { o.tall = 0; }, solid: o => top(o, 71 * (.62 + .38 * (o.my.up || 0)), 58) },
  });

  // ---------- Печать ----------
  def('stamp', {
    w: 38, h: 46,
    blue: { line: ['stamp', 'Это подпись. Неразборчивая'], update(o, s) { if (o.t < 14) o.sq = -.02 * o.t; if (o.t === 14) { sfx('splash'); drops(s, o.x, o.y - 3, 14, 4, '#3560b8'); } if (o.t > 14) { const g = Math.min(1, (o.t - 14) / 30); slick(o, s, o.x - 78 * g, o.x + 78 * g, 1.8); } } },
    red: { line: ['stamp', 'СРОЧНО! СРОЧНО! А что срочно?'], leave(o) { o.oy = 0; }, update(o, s) { const q = o.t % 84, b = body(s); o.fr = q < 26 ? 0 : q < 52 ? 1 : q < 68 ? 2 : 0; if (q < 26) { o.oy = 0; o.sq = -.012 * q; } else if (q < 48) o.oy = -30 * Math.sin(Math.PI * (q - 26) / 36); else if (q < 54) o.oy = toward(o.oy, 0, 9); else { if (q === 54) { o.oy = 0; o.sq = -.42; sfx('stamp'); shakeCam(s, 5); emit(s, o, 'shake', 120); emit(s, o, 'push', 76, { pow: 4 }); smash(o, s, o.x - 20, o.y - 6, 40, 34); puffs(s, o.x - 20, o.y - 2, 3, '#ffa08c', 2); puffs(s, o.x + 20, o.y - 2, 3, '#ffa08c', 2); if (b && Math.abs(b.x - o.x) < 84 && Math.abs(b.y - o.y) < 5) push(s, b, 0, -8); } o.oy = 0; } } },
    yellow: { light: 70, line: [['stamp', 'ОДОБРЕНО', 12], ['me', 'Меня? Наконец-то', 90]], update(o, s) { if (o.t === 14) { o.sq = -.36; sfx('stamp'); } if (o.t % 40 === 16) emit(s, o, 'open', 150); }, solid: o => top(o, 44, 42) },
  });

  // ---------- Шуба ----------
  const envy = (o, s, quiet) => { if (quiet) return; sfx('envy'); let n = 0; for (const q of s.things) if (q !== o && Things.kinds[q.kind].alive && Math.abs(q.x - o.x) < 300) { word(s, q.x, boxOf(q).y - 10, 'ЗАВИСТЬ +50', '#a81528', { r: 13, life: 100, vy: -.3 }); n++; } if (!n) word(s, o.x, o.y - 78, 'ЗАВИСТЬ +50', '#a81528', { r: 13, life: 100, vy: -.3 }); };
  def('coat', {
    w: 62, h: 66,
    blue: { line: ['clerk', 'Наконец-то отпуск!', 60], enter: envy, update(o, s) { const q = o.t % 130, d = o.dir, L = o.range || 220; o.my.a = 0; if (q < 24) { o.sq = .008 * q; return; } const x = o.x + d * (q - 24) * 3.4; if (Math.abs(x - o.x) > L) return; o.my.a = 1; o.my.x = x; if (q === 24) sfx('splash'); flow(s, 'wind', x - 24, o.y - 40, 48, 42, { vx: 3.2 * d, o }); if (q % 20 === 4) emit(s, o, 'wet', 0, { box: { x: x - 30, y: o.y - 50, w: 60, h: 52 } }); s.onWash?.(x, o.y - 20, 34, o); if (q % 2) drops(s, x + d * 14, o.y - 30, 1, 2); if (q % 5 === 0) sparks(s, x, o.y - 30, 1, '#ffffff'); } },
    red: { line: ['deputy', 'Я не завидую! Условно.', 50], enter(o, s, quiet) { envy(o, s, quiet); o.my = { f: 0 }; }, update(o, s) { const b = body(s); o.my.f = clampN((o.t - 18) / 12, 0, 1); if (o.t < 18) o.sq = -.02 * o.t; if (o.t === 20) { o.sq = .5; sfx('bounce'); shakeCam(s, 5); emit(s, o, 'push', 96, { pow: 6 }); if (b && near(o, s, 60, 90)) push(s, b, 5.6 * (Math.sign(b.x - o.x) || 1), -4.6); } o.oy = Math.sin(o.t / 22) * 1.2; }, leave(o) { o.oy = 0; }, solid: o => o.my.f >= 1 ? top(o, 52, 74, { bounce: 9 }) : null },
    yellow: { light: 170, line: ['chief', 'Выключите! Тут люди работают!', 60], enter: envy, update(o, s) { if (o.t % 260 === 12) { sfx('light'); s.stun = o.stunFor || 150; for (const q of s.things) if (q !== o && Things.kinds[q.kind].alive && Math.abs(q.x - o.x) < 260) { q.stun = s.stun; word(s, q.x, boxOf(q).y - 4, '…', '#c97a12', { r: 18 }); } part(s, 'ring', o.x, o.y - 34, { life: 40, r: 20, c: '#ffcf4a' }); } if (every(o, 12)) sparks(s, o.x + R(-20, 20), o.y - R(60), 1, '#fff4b0', .6); }, solid: o => top(o, 50, 48) },
  });

  // ---------- Пень ----------
  def('stump', {
    w: 56, h: 36,
    blue: { ...raft(170, 1.3, 13, 86), solid: o => [top(o, 13, 86), top(o, 34, 36)], line: ['stump', 'Сто лет стоял. Дайте поплавать'] },
    red: { line: ['stump', 'Срубили, но не сломили!'], solid: o => top(o, 48, 42, { bounce: 10.4 }) },
    yellow: { light: 130, line: ['stump', 'Присаживайтесь. Для того и пень'], update(o, s) { if (every(o, 34)) part(s, 'star', o.x + R(-28, 28), o.y - 46, { vy: .3, vx: R(-.2, .2), life: 60, r: 1.8, c: '#ffe264' }); }, solid: o => o.t > 12 ? [top(o, 31, 46), top(o, 70, 54)] : top(o, 31, 46) },
  });

  // ---------- Лужа ----------
  def('puddle', {
    w: 68, h: 16, on: { wet(o) { o.sqv += .04; } },
    blue: { line: ['puddle', 'А говорили: лужа, лужа!'], update(o, s) { spill(o, s, 90, o.range || 170, 14, .012, 2); if (every(o, 40, 30)) emit(s, o, 'wet', 60); } },
    red: { line: ['puddle', 'Ух, накипело!'], update(o, s) { const q = o.t % 136, H = o.rise || 120, m = o.my; m.h = 0; o.tall = .16; if (q < 42) { if (q % 4 === 0) drops(s, o.x + R(-14, 14), o.y - 3, 1, .8 + q / 30); o.jig = q > 24 ? 2 : 0; return; } if (q === 42) { sfx('splash'); shakeCam(s, 3); o.sq = -.3; } if (q < 100) { m.h = H * clampN((q - 40) / 10, 0, 1) * clampN((102 - q) / 8, 0, 1); o.tall = .16 + .84 * m.h / H; flow(s, 'up', o.x - 19, o.y - m.h, 38, m.h + 4, { v: 6.4, look: 'geyser', o }); drops(s, o.x + R(-14, 14), o.y - m.h * .8, 1, 2.6, '#f688bc'); } }, leave(o) { o.tall = 0; } },
    yellow: { light: 50, line: ['puddle', 'Всё. Ушла в себя'], update(o, s) { if (every(o, 40, 10)) { emit(s, o, 'dry', 140); } if (o.t < 60 && o.t % 5 === 0) puffs(s, o.x + R(-30, 30), o.y - 3, 1, '#d4f0ff'); }, solid: o => o.t < 20 ? null : [-28, 0, 28].map(d => ({ x: o.x + d - 13, y: o.y - 4, w: 26, h: 6, one: 1 })) },
  });

  // ---------- Ленивец ----------
  def('sloth', {
    w: 34, h: 20, turn: 1, alive: 1,
    blue: { ...raft(120, .7, 15, 38), line: ['sloth', 'Не… тону… Лень', 60] },
    red: { line: ['sloth', 'Толкаю… Завтра… заметите', 60], enter(o) { o.busy = 1; o.my = { p: 0 }; }, leave(o) { o.base.x = o.x; }, update(o, s) { const v = .14 * o.dir, b = body(s), F = { x: o.dir > 0 ? o.x + 6 : o.x - 26, y: o.y - 22, w: 20, h: 20 }; if (o.t < 40) return; if (Math.abs(o.x - o.home.x) < (o.range || 90)) { let ok = true; for (const q of s.solids) if (q.shove && over(q, F.x, F.y, F.w, F.h)) { const nx = q.x + v; if (s.solids.some(z => z !== q && !z.one && over(z, nx, q.y + 2, q.w, q.h - 4))) ok = false; else q.x = nx; } for (const q of s.things) if (q !== o && q.heavy && over(boxOf(q), F.x, F.y, F.w, F.h)) { q.x += v; q.base.x = q.home.x = q.x; } if (ok) walk(o, s, v, 16); if (b && over(b0(b), F.x, F.y, F.w, F.h)) shift(s, v * 4); if (every(o, 60)) emit(s, o, 'push', 0, { dir: o.dir, pow: 1, box: F }); if (every(o, 90)) part(s, 'drop', o.x + o.dir * 12, o.y - 18, { vy: -.6, g: .05, life: 40, c: '#5eb2f4' }); } }, solid: o => top(o, 18, 32) },
    yellow: { light: 160, line: ['sloth', 'Второй глаз… вечером', 80], update(o, s) { o.my.e = clampN(o.t / 60, 0, 1); }, solid: o => top(o, 18, 32), front(g, o, X, Y) { const e = o.my.e || 0, d = o.dir; g.fillStyle = `rgba(255,226,100,${.26 * e})`; g.beginPath(); g.moveTo(X + d * 8, Y - 13); g.lineTo(X + d * 160 * e, Y - 60); g.lineTo(X + d * 160 * e, Y + 2); g.closePath(); g.fill(); } },
  });

  // ---------- Таз ----------
  // Вода в тазу общая для всех цветов: наполняет дождь, брызги или синий цвет. Полный таз держится низко, сел в него — всплываешь
  const TUB = 20, tubY = o => TUB + (o.fill || 0) * (o.lift || 64);
  def('basin', {
    w: 68, h: 28, turn: 1, mass: 1.3,
    always(o, s) { const wet = o.mix ? 0 : o.color === 'red' ? 0 : o.color === 'yellow' ? 0 : o.color === 'blue' || o.wetT > 0 ? 1 : 0, on = rides(o, s); o.lvl = toward(o.lvl || 0, wet ? 1 : 0, wet ? .012 : .006); o.fill = toward(o.fill || 0, wet && o.lvl > .3 ? on ? 1 : .2 : 0, .013); if (o.lvl > .3 && o.fill > .02 && o.t % 8 === 0) drops(s, o.x + R(-28, 28), o.y - tubY(o), 1, 1.2); o.oy = o.mix ? 0 : -(o.fill * (o.lift || 64)); if (o.lvl > 0) o.busy = o.fill > .25 ? 1 : 0; },
    solid: o => o.lvl > .3 ? top(o, tubY(o), 58) : null,
    blue: { line: null, enter(o) { sfx('splash'); }, solid: o => top(o, tubY(o), 58), update(o, s) { if (every(o, 50)) emit(s, o, 'wet', 60); } },
    red: { solid: o => top(o, 34, 58, { bounce: 9.8 }) },
    yellow: { light: 170, update(o, s) { if (every(o, 40)) { const box = { x: o.dir > 0 ? o.x : o.x - 170, y: o.y - 90, w: 170, h: 92 }; emit(s, o, 'warm', 0, { box }); emit(s, o, 'dry', 0, { box }); } }, solid: o => top(o, 48, 40), back(g, o, X, Y) { const e = clampN(o.t / 30, 0, 1) * 170, d = o.dir; g.fillStyle = 'rgba(255,226,100,.2)'; g.beginPath(); g.moveTo(X + d * 16, Y - 52); g.lineTo(X + d * e, Y - 86); g.lineTo(X + d * e, Y); g.lineTo(X + d * 16, Y - 10); g.closePath(); g.fill(); } },
  });

  // ---------- Бумажная поверхность: пунктир, x — середина, y — верх ----------
  def('paper', {
    w: 64, h: 10, anchor: 'top', nomix: 1, quiet: 1, solid: o => o.secret && o.lit ? edge(o) : null,
    blue: { solid: o => edge(o, { carry: 1.6 * o.dir }) }, red: { solid: o => edge(o, { bounce: 9.8 }) }, yellow: { solid: o => edge(o) },
  });
  const edge = (o, x = {}) => ({ x: o.x - o.w / 2, y: o.y, w: o.w, h: o.h, one: 1, ...x });
})();

// ===================== Рисование: состояние не меняет =====================
(() => {
  const { T, mid, boxOf, beh, kindOf, clampN, INK, G } = Things.kit, SHEET = { cat: 1, dog: 1, nik: 1, sloth: 1 }, BLUE = ['#2466c4', '#5eb2f4', '#eefaff'], spot = {};
  const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  // Мягкие ореолы готовим один раз при загрузке скрипта
  for (const [k, c] of [['yellow', '255,214,70'], ['white', '255,253,246']]) { const t = Sketch.mk(128, 128), g = t.getContext('2d'), q = g.createRadialGradient(64, 64, 4, 64, 64, 64); q.addColorStop(0, `rgba(${c},.62)`); q.addColorStop(.55, `rgba(${c},.26)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); spot[k] = t; }
  const letters = (g, s, x, y, size, col, line) => { g.font = (typeof Type !== 'undefined' ? Type.font(size, 'russo') : '800 ' + size + 'px sans-serif'); g.textAlign = 'center'; g.lineJoin = 'round'; if (line) { g.lineWidth = Math.max(3, size * .26); g.strokeStyle = line; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; };

  // Какая картинка нужна предмету сейчас
  function pic(o, color, live = 1) {
    const A = G.Art, n = o.kind, C = color ? n + '.' + color : n, K = kindOf(o); if (K.nopic) return null; const art = K.art === n || !K.art ? C : color ? K.art + '.' + color : K.art;
    if (!SHEET[n]) return !color ? A.get(art) : live && o.fr !== undefined ? A.get(art + '.' + o.fr) : A.anim(art, o.t);
    if (live && color && o.pose) { const p = art + '.' + o.pose; if (A.has(p)) return o.pose === 'walk' || o.pose === 'run' ? A.run(p, Math.abs(o.x - o.home.x)) : A.anim(p, o.t); }
    return live && o.still ? A.get(art) : A.anim(art, o.t);
  }
  // Картинка-карандаш как «цвет»: для стирания, где вариант сменяется наброском
  const lead = new WeakMap(), penciled = a => { if (!a.ink.length) return a; let q = lead.get(a); if (!q) lead.set(a, q = { ...a, col: a.ink[0] }); return q; };
  const boingFrame = (o, t) => o.boing > t ? (o.boing - t > 13 ? 1 : 2) : undefined;

  function one(c, s, o, cx, cy) {
    if (o.gone) return; const X = o.x - cx, Y = o.y - cy, K = kindOf(o); if (X < -260 || X > 740) return; if (o.kind === 'paper') return sheet(c, s, o, X, Y);
    const hidden = o.secret && !o.lit && !o.color; if (hidden) return; const t = T(s).t, B = beh(o), aim = s.aim === o || o.aim || o.itch, jit = o.jig > 0 ? Math.sin(o.t * 2.3) * 1.3 : aim ? Math.sin(t * .9) * .9 : 0, x = X + jit + (o.ox || 0), y = Y + (o.oy || 0) + (K.anchor === 'air' && !o.mix ? Math.sin(t / 40 + o.no) * 1.5 : 0);
    const yl = o.color === 'yellow' && !o.mix && B?.light; if (yl) { const r = Math.min(120, 40 + B.light * .5) * (.96 + .04 * Math.sin(t / 17)) * Math.min(1, o.k * 1.4), m = mid(o); c.drawImage(spot.yellow, m.x - cx - r, m.y - cy - r, r * 2, r * 2); }
    if (o.mix) Mix.draw(c, o, cx, cy, t); if (B?.back) { c.globalAlpha = Math.min(1, o.k * 1.3); B.back(c, o, X, Y, s); c.globalAlpha = 1; }
    const bounce = !o.mix && o.color === 'red' && !SHEET[o.kind] && o.fr === undefined ? boingFrame(o, t) ?? 0 : undefined, was = o.fr; if (B && bounce !== undefined && ['cloud', 'sofa', 'stump', 'basin'].includes(o.kind)) o.fr = bounce; const to = pic(o, o.color), scale = (B?.s || 1); o.fr = was;
    const sy = (1 + o.sq) * (o.tall || 1), sx = (1 - o.sq * .65) * (o.wide || 1), dir = o.look || o.dir, flip = !!K.turn && dir < 0, opt = { flip, s: scale };
    c.save(); if (sy !== 1 || sx !== 1) { c.translate(x, y); c.scale(sx, sy); c.translate(-x, -y); }
    if (o.blink && (o.age >> 3) & 1) Paint.put(c, pic(o, null), x, y, { flip }, true);
    else if (o.k >= 1) Paint.put(c, to, x, y, opt, !o.color);
    else { const h = o.hit || { x: 0, y: 0 }; if (o.color) { const A = pic(o, o.from || null, 0); o.q = Paint.morph(c, A, to, o.k, x, y, { ...opt, inkA: o.from ? 0 : 1, c: o.color, dx: h.x, dy: h.y, seed: 3 + o.no, q: o.q }); } else o.q = Paint.morph(c, pic(o, o.from, 0), penciled(to), o.k, x, y, { flip, inkA: 0, c: o.wiped || 'grey', seed: 3 + o.no, q: o.q }); }
    c.restore(); if (B?.front) { c.globalAlpha = Math.min(1, o.k * 1.3); B.front(c, o, X, Y, s); c.globalAlpha = 1; }
    if (o.itch && !o.color && s.aim !== o && !o.aim) { const b = boxOf(o), k = 3 + Math.sin(t * .2) * 1.5, X0 = b.x - cx + b.w / 2, Y0 = b.y - cy; c.strokeStyle = INK; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); for (const u of [-1, 0, 1]) { c.moveTo(X0 + u * 9, Y0 - k - 1 + Math.abs(u) * 2); c.lineTo(X0 + u * 14, Y0 - k - 7 + Math.abs(u) * 3); } c.stroke(); } // «ау!»: чёрточки над вещью. Уголки — только у прицела
    if (o.lock) { const b = boxOf(o), lx = X, ly = b.y - cy + b.h * .5; c.fillStyle = '#3a1408'; c.fillRect(lx - 8, ly - 1, 16, 13); c.fillStyle = o.color ? '#ffcf4a' : '#d8d2c4'; c.fillRect(lx - 7, ly, 14, 11); c.strokeStyle = '#3a1408'; c.lineWidth = 2.4; c.beginPath(); c.arc(lx, ly - 1, 5, Math.PI, 0); c.stroke(); c.fillStyle = '#3a1408'; c.fillRect(lx - 1, ly + 3, 2, 5); }
  }
  // Бумажная полоска
  const PAL = { blue: ['#2466c4', '#5eb2f4', '#d4f0ff'], red: ['#a81528', '#f2504a', '#ffd6cc'], yellow: ['#c97a12', '#ffcf4a', '#fff4b0'] };
  function sheet(c, s, o, X, Y) {
    const x = X - o.w / 2, w = o.w, h = o.h, t = T(s).t, lit = o.secret && o.lit > 0, col = o.color || (lit ? 'yellow' : null); if (o.secret && !lit && !o.color) return;
    if (!col) { c.fillStyle = 'rgba(255,253,246,.72)'; c.fillRect(x, Y, w, h); c.strokeStyle = INK; c.lineWidth = 1.5; c.setLineDash([6, 4]); c.lineDashOffset = s.aim === o || o.aim || o.itch ? -t * .5 : 0; c.strokeRect(x, Y, w, h); c.setLineDash([]); return; }
    const P = PAL[col], k = o.color ? o.k : 1, a = w * clampN(k * 1.2, 0, 1), dip = o.boing > t ? Math.sin((o.boing - t) / 20 * Math.PI) * 4 : 0; if (k < 1) { c.strokeStyle = INK; c.lineWidth = 1.5; c.setLineDash([6, 4]); c.strokeRect(x, Y, w, h); c.setLineDash([]); }
    c.save(); if (lit && !o.color) c.globalAlpha = Math.min(1, o.lit / 14); const x0 = o.dir > 0 ? x : x + w - a; c.beginPath(); c.moveTo(x0, Y); c.quadraticCurveTo(x0 + a / 2, Y + dip * 2, x0 + a, Y); c.lineTo(x0 + a, Y + h); c.quadraticCurveTo(x0 + a / 2, Y + h + dip * 2, x0, Y + h); c.closePath(); c.fillStyle = P[1]; c.fill(); c.strokeStyle = P[0]; c.lineWidth = 1.8; c.stroke(); c.clip(); c.fillStyle = P[2]; c.fillRect(x0, Y + 1 + dip * .6, a, 2);
    c.strokeStyle = P[2]; c.lineWidth = 1.8; c.beginPath(); if (col === 'blue') for (let i = -1; i < w / 18 + 1; i++) { const u = x + i * 18 + o.dir * (t * 1.6 % 18), d = o.dir * 3; c.moveTo(u, Y + 4); c.lineTo(u + d, Y + h / 2 + 1); c.lineTo(u, Y + h - 2); } else if (col === 'red') for (let i = 0; i < w / 16; i++) { const u = x + 8 + i * 16; c.moveTo(u - 4, Y + h - 2); c.lineTo(u, Y + 4); c.lineTo(u + 4, Y + h - 2); } else for (let i = 0; i < w / 14; i++) { const u = x + 7 + i * 14; c.moveTo(u - 3, Y + h - 3); c.lineTo(u + 3, Y + h - 3); } c.stroke(); c.restore();
  }
  function water(c, w, cx, cy, t, a) {
    const x = w.x - cx, y = w.y - cy, d = Math.sign(w.vx) || 1, R0 = Math.min(16, w.w / 3), Q = i => { const e = Math.min(i, w.w - i) / R0; return y + (e < 1 ? w.h * (1 - Math.sqrt(1 - (1 - e) * (1 - e))) : 0) + Math.sin((i - t * w.vx * 1.6) / 11) * Math.min(1.7, w.h / 5) * Math.min(1, e); }; if (x > 480 || x + w.w < 0) return; c.globalAlpha = a; c.beginPath(); c.moveTo(x, y + w.h); for (let i = 0; i < w.w; i += 4) c.lineTo(x + i, Q(i)); c.lineTo(x + w.w, y + w.h); c.closePath(); c.fillStyle = BLUE[1]; c.fill();
    c.globalAlpha = Math.min(1, a + .35); c.strokeStyle = BLUE[2]; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < w.w; i += 4) c.lineTo(x + i, Q(i)); c.stroke(); c.strokeStyle = BLUE[0]; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < w.w / 34; i++) { const u = ((i * 34 + t * w.vx * 1.3) % w.w + w.w) % w.w, v = y + 5 + i * 5 % Math.max(3, w.h - 6); if (v < y + w.h - 1 && u > R0 && u < w.w - 12 - R0) { c.moveTo(x + u, v); c.lineTo(x + u + 11 * d, v); } } c.stroke(); c.globalAlpha = 1;
  }
  // Потоки рисует один общий код: одинаковое действие выглядит одинаково у любого предмета
  function stream(c, f, cx, cy, t) {
    const x = f.x - cx, y = f.y - cy, d = Math.sign(f.vx) || 1; if (x > 480 || x + f.w < 0) return;
    if (f.look === 'fall') return; if (f.type === 'slick') { c.globalAlpha = .82; c.fillStyle = BLUE[1]; c.beginPath(); c.ellipse(x + f.w / 2, y + 1.4, f.w / 2, 3.2, 0, 0, 7); c.fill(); c.globalAlpha = 1; c.strokeStyle = BLUE[2]; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i < f.w / 26; i++) { const u = ((i * 26 + t * f.vx) % f.w + f.w) % f.w; if (u > 8 && u < f.w - 8) { c.moveTo(x + u - 4 * d, y - .4); c.lineTo(x + u, y + 1.4); c.lineTo(x + u - 4 * d, y + 3); } } c.stroke(); }
    else if (f.type === 'wind') { c.strokeStyle = f.o?.color === 'blue' ? BLUE[1] : '#f2504a'; c.lineWidth = 1.8; c.globalAlpha = .75; c.beginPath(); const n = Math.max(3, Math.round(f.h / 13)); for (let i = 0; i < n; i++) { const u = ((hash(i) * f.w + t * f.vx * 1.8) % f.w + f.w) % f.w, v = y + (i + .5) * f.h / n, l = Math.min(26, f.w * .3); c.moveTo(x + u, v); c.quadraticCurveTo(x + u - l * .5 * d, v - 3, x + u - l * d, v); } c.stroke(); c.globalAlpha = 1; }
    else if (f.type === 'up' && f.look !== 'fall') { const S = f.look === 'steam', col = S ? '#fffdf6' : '#f688bc', dark = S ? '#aab4c8' : '#b43c7c'; c.globalAlpha = S ? .5 : .62; c.fillStyle = col; c.beginPath(); c.moveTo(x + 5, y + f.h); for (let i = 0; i <= 8; i++) c.lineTo(x + 2 + Math.sin(i * 1.1 - t * .3) * 2.4, y + f.h * (1 - i / 8)); for (let i = 8; i >= 0; i--) c.lineTo(x + f.w - 2 + Math.sin(i * 1.1 - t * .3 + 2) * 2.4, y + f.h * (1 - i / 8)); c.closePath(); c.fill(); c.globalAlpha = .9; c.strokeStyle = dark; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 5; i++) { const u = x + f.w * (i + .5) / 5, v = y + f.h - (t * f.v + i * 47) % f.h; c.moveTo(u, v); c.lineTo(u, Math.min(y + f.h, v + 11)); if (i % 2) { c.moveTo(u - 4, v + 4); c.lineTo(u, v); c.lineTo(u + 4, v + 4); } } c.stroke(); c.globalAlpha = S ? .9 : 1; c.fillStyle = col; for (const [a, r] of [[.2, 7], [.8, 7], [.5, 9]]) { c.beginPath(); c.arc(x + f.w * a, y + 2 + Math.sin(t * .4 + a * 9) * 2, r, 0, 7); c.fill(); } c.globalAlpha = 1; }
  }

  function crest(c, x, F, h, d, P) { const a = c.globalAlpha; c.save(); c.translate(x, F); c.scale(d, 1); c.globalAlpha = .92 * a; const wave = k => { c.beginPath(); c.moveTo(-44, 1); c.quadraticCurveTo(-14, -h * .5 - k, -2, -h - k); c.quadraticCurveTo(20 + k, -h - 5 - k, 25 + k, -h * .52); c.quadraticCurveTo(14, -h * .8, 9 + k * .5, -h * .4); c.quadraticCurveTo(9, -4, 24 + k, 1); c.closePath(); c.fill(); }; c.fillStyle = P[0]; wave(1.6); c.fillStyle = P[1]; wave(0); c.strokeStyle = P[2]; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-30, -4); c.quadraticCurveTo(-8, -h * .5, 1, -h * .84); c.moveTo(-12, -3); c.quadraticCurveTo(0, -h * .3, 4, -h * .6); c.stroke(); c.restore(); }
  Things.kinds.coat.blue.front = (g, o, X, Y) => { if (o.my.a) crest(g, X + o.my.x - o.x, Y, 44, o.dir, ['#123a7a', '#5eb2f4', '#ffffff']); };
  Mix.draw = (c, o, cx, cy, t) => {
    const m = o.my, X = o.x - cx, F = Mix.foot(o) - cy, L = Mix.low(o) - cy;
    if (o.mix === 'green') { if (F - L < 2) return; const wob = i => Math.sin(i * .9 + t / 24) * 2.2; for (const [w, col] of [[9, '#0e2e16'], [6, '#2f8030'], [2, '#8cd054']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(X, F); for (let y = F, i = 0; y > L; y -= 9, i++) c.lineTo(X + wob(i), y); c.lineTo(X, L); c.stroke(); }
      const leaf = (x, y, w, d) => { c.fillStyle = '#0e2e16'; c.beginPath(); c.moveTo(x, y + 3); c.quadraticCurveTo(x + d * w * .5, y - 5, x + d * w, y); c.quadraticCurveTo(x + d * w * .5, y + 11, x, y + 3); c.fill(); c.fillStyle = '#52a83c'; c.beginPath(); c.moveTo(x + d, y + 2.6); c.quadraticCurveTo(x + d * w * .5, y - 3.2, x + d * (w - 2), y + .4); c.quadraticCurveTo(x + d * w * .5, y + 8.6, x + d, y + 2.6); c.fill(); c.strokeStyle = '#8cd054'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + d * 3, y + 2.4); c.lineTo(x + d * (w - 5), y + 1); c.stroke(); };
      for (let i = 1, y = F - 27; y > F - m.h + 16; y -= 27, i++) if (y > L + 8) leaf(X, y, 34, i % 2 ? 1 : -1); leaf(X, L, 30, 1); leaf(X, L, 30, -1); }
    else if (o.mix === 'orange') { const w = Math.max(60, o.w + 30), f = m.fire ? 1 : .45; for (const d of [-1, 1]) for (const [r, col] of [[7, '#d4232f'], [5, '#f0882c'], [2.6, '#ffe264']]) { const h = (r * 2.6 + Math.sin(t * .9 + d) * 3) * f; c.fillStyle = col; c.beginPath(); c.moveTo(X + d * w * .34 - r, L + 2); c.quadraticCurveTo(X + d * w * .34, L + 4 + h * 2, X + d * w * .34 + r, L + 2); c.fill(); } c.fillStyle = '#4a1f06'; c.beginPath(); c.roundRect(X - w / 2, L - 7, w, 11, 4); c.fill(); c.fillStyle = '#f0882c'; c.beginPath(); c.roundRect(X - w / 2 + 1.4, L - 5.8, w - 2.8, 8.6, 3); c.fill(); c.fillStyle = '#ffcf4a'; c.fillRect(X - w / 2 + 4, L - 5.6, w - 8, 2); }
    else if (m.a > 0) crest(c, m.x - cx, F, 34 * m.a, o.dir, ['#24103e', '#8a5cd0', '#e8d6ff']);
  };

  function pairLines(c, s, cx, cy) { const t = T(s).t; for (const [a, b] of Things.pairs(s)) { const p = mid(a), q = mid(b), bright = a.itch || b.itch || s.aim === a || s.aim === b; c.strokeStyle = INK; c.globalAlpha = bright ? .95 : .55; c.lineWidth = bright ? 2.2 : 1.6; c.setLineDash([2, 5]); c.lineCap = 'round'; c.lineDashOffset = -t * .15; c.beginPath(); c.moveTo(p.x - cx, p.y - cy); c.quadraticCurveTo((p.x + q.x) / 2 - cx, Math.min(p.y, q.y) - 16 - cy, q.x - cx, q.y - cy); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; } }

  // Под Аней: потоки по полу, вода задним планом, пунктир пар, предметы
  Things.draw = (c, s, cx = 0, cy = 0) => {
    const S = T(s); c.save(); c.setTransform(2, 0, 0, 2, 0, 0); for (const f of S.flows) stream(c, f, cx, cy, S.t); for (const w of s.water) if (w.o) water(c, w, cx, cy, S.t, .9); pairLines(c, s, cx, cy);
    const L = s.things.length > 1 ? [...s.things].sort((a, b) => (a.kind === 'door' ? -1 : 0) - (b.kind === 'door' ? -1 : 0) || a.no - b.no) : s.things; for (const o of L) { tub(c, o, cx, cy, S.t); one(c, s, o, cx, cy); } c.restore();
  };
  // Столб пены под всплывшим тазом
  function tub(c, o, cx, cy, t) { if (o.kind !== 'basin' || o.mix || !(o.fill > .02)) return; const h = o.fill * (o.lift || 64), X = o.x - cx, Y = o.y - cy; c.fillStyle = BLUE[0]; c.beginPath(); c.moveTo(X - 24, Y); for (let i = 0; i <= 6; i++) c.lineTo(X - 21 + Math.sin(i + t * .2) * 2.4, Y - h * i / 6); for (let i = 6; i >= 0; i--) c.lineTo(X + 21 + Math.sin(i + t * .2 + 2) * 2.4, Y - h * i / 6); c.lineTo(X + 24, Y); c.fill(); c.fillStyle = BLUE[1]; c.fillRect(X - 15, Y - h, 30, h); c.fillStyle = BLUE[2]; for (let i = 0; i < 6; i++) { const v = (t * 1.6 + i * 19) % Math.max(8, h); c.fillRect(X - 13 + i * 5, Y - v, 2, Math.min(v, 7)); } for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(X - 25 + i * 10, Y - 1, 4 + Math.sin(t * .2 + i) * 1.2, 0, 7); c.fill(); } }

  // Над Аней: вода передним планом, частицы, надписи
  Things.fx = (c, s, cx = 0, cy = 0) => {
    const S = T(s); c.save(); c.setTransform(2, 0, 0, 2, 0, 0); for (const w of s.water) if (w.o) water(c, w, cx, cy, S.t, .42);
    for (const p of S.parts) {
      const x = p.x - cx, y = p.y - cy, u = p.t / p.life, a = Math.min(1, (1 - u) * 2.4); if (x < -60 || x > 540) continue; c.globalAlpha = a; c.fillStyle = p.c;
      switch (p.k) {
        case 'drop': c.beginPath(); c.arc(x, y, p.r, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(x - p.r * .4, y - p.r * .5, 1, 1); break;
        case 'chip': c.save(); c.translate(x, y); c.rotate(p.t * .3); c.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); c.restore(); break;
        case 'puff': c.globalAlpha = a * .85; c.beginPath(); c.arc(x, y, p.r * (.6 + u * .8), 0, 7); c.fill(); c.strokeStyle = 'rgba(52,52,74,.35)'; c.lineWidth = 1; c.stroke(); break;
        case 'star': { const r = p.r * (1 + .5 * Math.sin(p.t * .6)); c.beginPath(); c.moveTo(x, y - r * 1.7); c.lineTo(x + r * .45, y - r * .45); c.lineTo(x + r * 1.7, y); c.lineTo(x + r * .45, y + r * .45); c.lineTo(x, y + r * 1.7); c.lineTo(x - r * .45, y + r * .45); c.lineTo(x - r * 1.7, y); c.lineTo(x - r * .45, y - r * .45); c.fill(); break; }
        case 'leaf': c.beginPath(); c.ellipse(x, y, p.r * 1.5, p.r * .7, p.t * .1, 0, 7); c.fill(); break;
        case 'sheet': c.save(); c.translate(x, y); c.rotate(Math.sin(p.t * .2) * .8); c.fillRect(-p.r, -p.r * .7, p.r * 2, p.r * 1.4); c.strokeStyle = 'rgba(58,52,80,.7)'; c.lineWidth = .8; c.strokeRect(-p.r, -p.r * .7, p.r * 2, p.r * 1.4); c.restore(); break;
        case 'heart': { const r = p.r * Math.min(1, p.t / 8); c.beginPath(); c.arc(x - r * .5, y, r * .62, 0, 7); c.arc(x + r * .5, y, r * .62, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - r * 1.05, y + r * .25); c.lineTo(x, y + r * 1.5); c.lineTo(x + r * 1.05, y + r * .25); c.fill(); break; }
        case 'note': c.save(); c.translate(x, y + Math.sin(p.t * .2) * 2); c.scale(p.r / 8, p.r / 8); c.beginPath(); c.ellipse(-2, 4, 3.4, 2.6, -.4, 0, 7); c.fill(); c.fillRect(.4, -7, 1.6, 11); c.beginPath(); c.moveTo(2, -7); c.quadraticCurveTo(7, -4, 5, 0); c.quadraticCurveTo(5, -3, 2, -3.4); c.fill(); c.restore(); break;
        case 'ring': c.strokeStyle = p.c; c.lineWidth = 2 * (1 - u) + .4; c.beginPath(); c.arc(x, y, p.r + u * 46, 0, 7); c.stroke(); break;
        case 'bubble': c.strokeStyle = '#c97a12'; c.lineWidth = 1; c.globalAlpha = a * .9; c.beginPath(); c.arc(x, y, p.r, 0, 7); c.stroke(); break;
        case 'bulb': { const k = Math.min(1, p.t / 8); c.drawImage(spot.yellow, x - 22 * k, y - 22 * k, 44 * k, 44 * k); break; }
        case 'text': { const k = Math.min(1, p.t / 6), z = p.r * (k < 1 ? k * 1.3 : 1); letters(c, p.txt, clampN(x, 40, 440), Math.max(16, y), z, p.c, '#fffdf4'); break; }
      }
    } c.globalAlpha = 1; c.restore();
  };
})();
