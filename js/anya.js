// Аня: она же тело (x, y — подошвы, vx, vy, w, h). Управление, мазок, здоровье, вид.
//   Anya.stroke(color, aim?) — заказать мазок; Anya.target() — цель прицела сейчас; Anya.hurt(fromX); Anya.fall(); Anya.place(x, y)
//   Anya.pose = 'read' | 'joy' | … — поза из листа для сцен; Anya.outfit = 'coat' — в шубе; Anya.hp 0..3 — ступени цвета.
// Мазок: 12 кадров, краска касается цели на 4-м, буфер нажатия 8. aim: 'f' вперёд, 'u' вверх, 'd' вниз.
const Anya = (() => {
  const HIT = 4, LEN = 12, BUF = 8, PAINTS = ['blue', 'red', 'yellow'], RGB = { blue: [58, 126, 226], red: [226, 52, 76], yellow: [250, 190, 40] }, A = Body.make(40, 224);
  const near2 = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - ax - dx * k, py - ay - dy * k); };

  // --- Печь: ступени здоровья и цвет щетины ---
  const art = {}; // 'idleb0|3|blue' → холст; geom[кадр] = { w, h, ax, ay, tip }
  const geom = {}, HELD = ['idleb0', 'idleb1', 'blinkb', ...[...Array(8)].map((_, i) => 'runb' + i), 'jumpb', 'apexb', 'fallb', 'landb'], BARE = ['hurt', 'joy0', 'joy1'], SWING = PAINTS.flatMap(k => [`swing.${k}0`, `swing.${k}1`, `swing.${k}2`, `up.${k}0`, `up.${k}1`, `down.${k}0`, `down.${k}1`]);
  function bakeFrame(f) {
    if (geom[f] || !SHEETS.anya.frames[f]) return; const q = Art.crop('anya', f, 5), W = q.col.width, H = q.col.height, d = q.col.getContext('2d').getImageData(0, 0, W, H).data, inkC = Sketch.make(q.col, { seed: SHEETS.anya.frames[f].i % 3 + 2, hatch: .8 }), z = inkC.getContext('2d').getImageData(0, 0, W, H).data, n = W * H;
    geom[f] = { w: W / 2, h: H / 2, ax: q.ax / 2, ay: q.ay / 2, tip: q.tip && [q.tip[0] / 2, q.tip[1] / 2] }; const tx = q.tip ? q.ax + q.tip[0] : 0, ty = q.tip ? q.ay + q.tip[1] : 0, hx = q.ax + 6, hy = q.ay - 58, L = Math.hypot(hx - tx, hy - ty) || 1, bx = tx + (hx - tx) / L * 44, by = ty + (hy - ty) / L * 44;
    const kind = new Uint8Array(n); // 1 свитер, 2 волосы, 3 кисть, 4 щетина
    for (let i = 0; i < n; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; if (d[i * 4 + 3] < 128) continue; const x = i % W, y = (i - x) / W;
      if (q.tip && near2(x, y, tx, ty, bx, by) < 10) { kind[i] = Math.hypot(x - tx, y - ty) < 19 && r > 120 && g > 90 && b > 60 && r - b < 110 ? 4 : r > g + 24 && b > g + 3 && r > b ? 1 : 3; continue; }
      if (r > g + 24 && b > g + 3 && r > b) kind[i] = 1; else if (r > g + 16 && g > b + 6 && !(r > 205 && g > 130 && b > 95 && r - g < 100)) kind[i] = 2; }
    const held = HELD.includes(f), tints = held ? ['', ...PAINTS] : [''];
    for (let hp = 0; hp < 4; hp++) for (const p of tints) {
      const t = Sketch.mk(W, H), u = t.getContext('2d'), im = u.createImageData(W, H), o = im.data, C = RGB[p];
      for (let i = 0; i < n; i++) { const j = i * 4, k = kind[i], color = k >= 3 || hp === 3 || hp === 2 && k !== 1 || hp === 1 && k === 0, s = color ? d : z; if (hp === 0 && k < 3) { o[j] = z[j]; o[j + 1] = z[j + 1]; o[j + 2] = z[j + 2]; o[j + 3] = z[j + 3]; continue; } let r = s[j], g = s[j + 1], b = s[j + 2]; if (C && k === 4) { const l = Math.min(1.25, (r * .3 + g * .59 + b * .11) / 190); r = Math.min(255, C[0] * l); g = Math.min(255, C[1] * l); b = Math.min(255, C[2] * l); } o[j] = r; o[j + 1] = g; o[j + 2] = b; o[j + 3] = color ? d[j + 3] : z[j + 3]; }
      u.putImageData(im, 0, 0); Art.rim(t); art[f + '|' + hp + '|' + p] = t;
    }
  }
  // Позы сцен бледнеют так же, как обычные кадры. Шуба — отдельный лист: серая копия кадра (Art, .pale) поверх цветной, тем плотнее, чем меньше сил
  const POSES = Object.keys(SHEETS.anya.frames).filter(f => /^(angry|shock|panic|book|sad|mug|sip|drive|read|dinner|paint|idle\d|blink$|walk|run\d|jump$|apex$|fall$|land$)/.test(f));
  function posed(g, id, x, y) {
    const a = /run|walk/.test(id) ? Art.run(id, A.way) : Art.anim(id, frame), f = A.hp < 3 && a.id && a.id.startsWith('anya.') ? a.id.slice(5) : '', im = f && geom[f] && art[f + '|' + A.hp + '|']; if (im) { put(g, im, geom[f], x, y); return; }
    put(g, a.col, a, x, y); if (A.hp < 3 && a.pale) { const k = g.globalAlpha; g.globalAlpha = k * [.95, .7, .4][A.hp]; put(g, a.pale, a, x, y); g.globalAlpha = k; }
  }
  const steps = () => [...HELD, ...BARE, ...SWING, ...POSES].filter(f => !geom[f]).map(f => () => bakeFrame(f));

  // --- Начало страницы ---
  function place(x, y) { Object.assign(A, Body.make(x, y), { hp: 3, inv: 0, stun: 0, sw: -1, want: null, sx: 1, sy: 1, vsx: 0, way: 0, idle: 0, landT: 0, aim: 'f', swAim: 'f', color: A.color || '', aimed: null, edge: { x, y }, shade: null, arc: 0, pose: null, jq: 0, drop: 0, fell: 0, safeX: x, way2: null, miss: 0, far: 0 }); }
  // Нажатия во время стоп-кадра не теряются
  function listen() { for (const k of PAINTS) if (hit[k]) A.want = { c: k, aim: aimNow(), t: BUF }; if (hit.j) A.jq = 1; }
  const aimNow = () => held.u ? 'u' : held.d ? 'd' : 'f';
  function zone(aim, face = A.face) {
    const { x, y } = A; if (aim === 'u') return { x: x - 22, y: y - 100, w: 44, h: 58 }; if (aim === 'd') return A.on ? { x: face > 0 ? x - 4 : x - 44, y: y - 12, w: 48, h: 30 } : { x: x - 22, y: y - 10, w: 44, h: 50 };
    return { x: face > 0 ? x - 2 : x - 51, y: y - 50, w: 53, h: 52 };
  }
  const target = (aim = aimNow()) => Things.target(Play.s, zone(aim));
  // Что достанет мазок: { o, face, far } или null. Рамка и кисть спрашивают одно и то же, поэтому рамка не врёт.
  // Сначала обычная зона; пусто — серая вещь чуть дальше кисти (выпад) или вплотную за спиной (Аня обернётся).
  // Где промах сам что-то значит (def.onMiss), прощения нет
  function pick(aim = aimNow()) {
    const s = Play.s, o = Things.target(s, zone(aim)), f = A.face; if (o) return { o, face: f }; if (s.def.onMiss || aim !== 'f') return null;
    const y = A.y - 50, q = Things.target(s, { x: f > 0 ? A.x + 40 : A.x - 68, y, w: 28, h: 52 }, 1); if (q) return { o: q, face: f, far: 1 };
    const b = Math.abs(A.vx) < 1 && Things.target(s, { x: f > 0 ? A.x - 30 : A.x, y, w: 30, h: 52 }, 1); if (b) return { o: b, face: -f }; const w = other(); return w && { o: w.o, face: f, d: w.d }; // дотянется только вверх или вниз: туда и мажем
  }
  // Серая вещь, до которой достаёт только «вверх» или «вниз»: рамка со стрелкой
  function other() { const s = Play.s; if (s.def.onMiss || aimNow() !== 'f') return null; for (const d of ['u', 'd']) { const o = Things.target(s, zone(d), 1); if (o) return { o, d }; } return null; }
  function stroke(c, aim = aimNow()) { A.want = { c, aim, t: BUF }; }

  // --- Тик ---
  function update(s) {
    listen(); if (A.inv > 0) A.inv--; if (A.landT > 0) A.landT--; if (A.stun > 0) A.stun--;
    if (A.drop > 0) { if (--A.drop === 0) { A.x = A.edge.x; A.y = A.edge.y - 26; A.vx = A.vy = A.px = 0; A.inv = 50; s.fx(A.x, A.y - 20, { n: 10, kind: 'dust', v: 1.6, g: 0 }); } return; }
    const free = !s.lock && !s.leaving && !A.stun, i = { l: 0, r: 0, u: 0, d: 0, j: 0, jp: 0 };
    if (free) { for (const k of ['l', 'r', 'u', 'd', 'j']) i[k] = held[k] ? 1 : 0; i.jp = A.jq; }
    else if (s.auto) { const dx = s.auto.x - A.x; if (Math.abs(dx) < 3) { const f = s.auto.then; s.auto = null; s.lock = false; if (f) f(s); } else i[dx > 0 ? 'r' : 'l'] = 1; }
    A.jq = 0; brush(s, free);
    const vy0 = A.vy, on0 = A.on, x0 = A.x, f0 = A.face; Body.step(A, i, s); if (A.sw >= 0 && A.sw < HIT) A.face = f0; feel(s, on0, vy0, x0);
    A.aimed = s.aim = A.way2 = null; for (const o of s.things) o.aim = 0; if (free) { const p = pick(); A.aimed = p && p.o; if (A.aimed) A.aimed.aim = 1; if (A.aimed && A.aimed.color) { A.way2 = other(); if (A.way2 && (A.way2.d === 'd' || A.way2.o === A.aimed)) A.way2 = null; } s.aim = A.aimed; }
    if (A.fell && A.on && !A.drop && !s.lock) { A.fell = 0; if (!Talk.barks.some(b => b.who === 'anya')) once('fall.first', 'Это я вычеркну.'); } // первое падение за игру; занята другой репликой — скажет в следующий раз
    if (A.ev.fall) fall();
    if (A.on && !A.ev.bounce) { const q = Body.under(A, s.solids); if (q && q.hurt) hurt(A.x - A.face * 4); if (q && q.fixed && A.x - 16 > q.x && A.x + 16 < q.x + q.w) A.edge = { x: A.x, y: A.y }; for (const p of s.safes) if (p.x <= A.x + 4) A.safe = p; }
    // Точку возврата засчитываем и в полёте, если под ней твёрдо и она на нашей высоте
    if (!A.on && !A.stun && !A.ev.fall) for (const p of s.safes) if (p.x <= A.x && A.x - p.x < 60 && (!A.safe || p.x > A.safe.x)) { const y = p.y ?? Page.top(s, p.x); if (y !== null && Math.abs(y - A.y) < 170 && s.solids.some(q => !q.climb && !q.hurt && p.x >= q.x && p.x <= q.x + q.w && Math.abs(q.y - y) < 6)) A.safe = p; }
    let sh = null; for (const q of s.solids) if (!q.climb && A.x > q.x - 4 && A.x < q.x + q.w + 4 && q.y >= A.y - 2 && q.y < A.y + 130 && (sh === null || q.y < sh)) sh = q.y; A.shade = sh;
  }
  function brush(s, free) {
    if (A.sw >= 0) { A.sw++; if (A.sw === HIT) touch(s); if (A.sw >= LEN) A.sw = -1; }
    const w = A.want; if (!w) return; if (free && (A.sw < 0 || A.sw >= LEN - 3)) { A.want = null; A.color = w.c; A.swAim = w.aim; A.sw = 0; const p = pick(w.aim); if (p && p.d) A.swAim = w.aim = p.d; A.first = p ? p.o : A.aimed && !A.aimed.gone ? A.aimed : null; A.far = p && p.far ? 1 : 0; if (p) A.face = p.face; A.up = w.aim === 'u'; if (!A.on) A.hang = 6; A.idle = 0; } else if (--w.t <= 0) A.want = null;
  }
  // Касание: одна цель. Убежала за четыре кадра — прощаем
  function touch(s) {
    const c = A.color, aim = A.swAim, z = zone(aim); let o = Things.target(s, z); if (!o && A.first && !A.first.gone) { const b = Things.box(A.first), m = 60; /* рамка обещала: вещь отпрыгнула — выпад достанет */ if (b.x < z.x + z.w + m && b.x + b.w > z.x - m && b.y < z.y + z.h + m && b.y + b.h > z.y - m) o = A.first; }
    const px = aim === 'f' ? A.x + A.face * 36 : aim === 'u' ? A.x : A.on ? A.x + A.face * 24 : A.x, py = aim === 'f' ? A.y - 28 : aim === 'u' ? A.y - 74 : A.y + (A.on ? 4 : 14);
    if (o) {
      A.miss = 0; const had = o.had || (o.had = {}), r = Things.paint(o, c, { dir: A.face, x: px, y: py, s }), b = Things.box(o); if (!r) { Sound.sfx.wrong(); return; }
      if (r.fresh && r.from) Sound.sfx.repaint(c); else Sound.sfx.brush(c); Play.freeze(3); Play.shake(r.fresh ? 2.2 : 1); s.fx(clamp(px, b.x, b.x + b.w), clamp(py, b.y, b.y + b.h), { n: r.fresh ? 12 : 6, c, v: 3.4, r: 2.4, up: 1 });
      if (r.fresh && !had[c]) { had[c] = 1; if (A.hp < 3) { A.hp++; s.fx(A.x, A.y - 30, { n: 10, c, kind: 'star', v: 1.8, g: -.03 }); } s.progress(); } A.sx = 1.08; A.sy = .94; if (!A.on && aim === 'd') A.vy = Math.min(A.vy, -1.5);
    } else { trail(aim, c); Sound.sfx.splash(); s.fx(px, py, { n: 5, c, v: 2, r: 1.8 }); s.lastMiss = { color: c, aim, x: px, y: py }; if (!s.def.onMiss && ++A.miss >= 2) s.lost = 240; if (s.def.onMiss) s.def.onMiss(c, aim, px, py, s); }
  }
  // Мимо цели: штрих ложится по ходу кисти; вниз на земле — широкий мазок по полу
  function trail(aim, c) {
    const f = A.face, m = a => f > 0 ? a : Math.PI - a, y = A.y; if (aim === 'd' && A.on) { const u = Body.under(A, Play.s.solids), mx = A.x + f * 24, L = u ? Math.max(-22, u.x + 5 - mx) : -22, R = u ? Math.min(22, u.x + u.w - 5 - mx) : 22; if (R - L < 8) return; const q = [Math.PI / 2 - R / 120, Math.PI / 2 - L / 120]; if (f > 0) q.reverse(); Paint.stroke(mx, y - 114, 120, q[0], q[1], c, { w: 14 }); return; }
    const [a0, a1, cy, r] = aim === 'u' ? [.35, -1.75, -40, 40] : aim === 'd' ? [-1.2, 1.7, -24, 38] : [-1.9, .75, -30, 44]; Paint.stroke(A.x, y + cy, r, m(a0), m(a1), c);
  }
  // Сжатие, пыль, шаги: вся «резина» здесь
  function feel(s, on0, vy0, x0) {
    const ev = A.ev, dx = A.x - x0; if (A.on) A.way += Math.abs(dx); if (ev.jump) { A.sx = .86; A.sy = 1.16; Sound.sfx.jump(); s.fx(A.x, A.y, { n: 5, kind: 'dust', v: 1.3, g: 0, r: 3 }); }
    if (ev.land > 2) { const k = clamp(ev.land / 7, 0, 1); A.sx = 1 + .2 * k; A.sy = 1 - .2 * k; A.landT = ev.land > 4.5 ? 7 : 3; Sound.sfx.land(); s.fx(A.x, A.y, { n: 4 + 5 * k, kind: 'dust', v: 1.2 + k, g: -.01, r: 3.4 }); }
    if (ev.bounce) { A.sx = .8; A.sy = 1.24; Sound.sfx.bounce(); s.fx(A.x, A.y, { n: 8, c: 'red', v: 2.4, a: -1.57, spread: 2 }); } if (ev.bump) { A.sx = 1.08; A.sy = .9; }
    const st = Math.floor(A.way / 27.5); if (st !== A.foot && A.on && Math.abs(A.vx) > 1) { A.foot = st; Sound.sfx.step(); if (Math.abs(A.vx) > 2.2 && st % 2) s.fx(A.x - A.face * 6, A.y - 1, { n: 1, kind: 'dust', v: .5, g: -.01, r: 2.2 }); }
    if (A.on && Math.abs(A.vx) > .8 && A.vx * A.face < 0) s.fx(A.x + A.face * -8, A.y - 1, { n: 1, kind: 'dust', v: .9, g: 0, r: 2.6 });
    A.vsx = (A.vsx + (1 - A.sy) * .22) * .74; A.sy += A.vsx; A.sx += (2 - A.sy - A.sx) * .45; A.idle = Math.abs(A.vx) < .2 && A.on ? A.idle + 1 : 0;
  }

  // --- Урон ---
  const LINES = ['Черновик. Сейчас перепишу.', 'Так. Это уже личное.', 'На ярлычке было написано «не линяет».'];
  function hurt(from) {
    const s = Play.s; if (!s || A.inv > 0 || A.drop || Talk.on || s.lock || s.leaving) return false; A.hp--; A.inv = 90; A.stun = 14; A.vx = 0; A.px = (A.x < from ? -1 : 1) * 3.2; A.vy = -3.2; A.on = false; A.sw = -1; A.want = null; Sound.sfx.hurt(); Play.freeze(5); Play.shake(5); s.fails += .5;
    s.fx(A.x, A.y - 30, { n: 16, c: A.hp === 2 ? '#c03468' : A.hp === 1 ? '#c87a34' : 'grey', v: 3.2, r: 2.6, up: 1 }); if (A.hp > 0) once('hurt' + A.hp, LINES[A.hp]); else flip(s); return true;
  }
  function once(k, str) { if (Save.data.seen[k]) return; Save.data.seen[k] = 1; Talk.bark('anya', str, A); }
  // Третий удар: лист переворачивается, начинаем с этого же экрана. Краска остаётся
  function flip(s) { s.lock = true; s.auto = null; Sound.sfx.page(); Core.flipNow(() => { const p = A.safe || s.safes[0], x = p.x, y = p.y ?? Page.top(s, x) ?? 224; place(x, y); A.safe = p; A.inv = 60; s.lock = false; s.fails = Math.ceil(s.fails); if (s.boss) Boss.retry(s); else Threats.clear(); s.cam = clamp(x + 60 - VW / 2, 0, Math.max(0, s.w - VW)); s.camY = clamp(y - 178, 0, s.h - VH); s.lead = 60; Play.turned(); once('hurt0', LINES[0]); }); }
  function fall() { const s = Play.s; if (A.drop) return; A.drop = 18; A.fell = 1; A.sw = -1; A.want = null; A.vx = A.px = 0; A.vy = 0; s.fails++; Sound.sfx.lose(); Play.shake(3); s.fx(A.x, Math.min(s.h - 4, A.y), { n: 14, c: 'grey', kind: 'paper', v: 3, up: 3, life: 40 }); }

  // --- Вид ---
  function frameName() {
    if (A.inv > 74 && A.stun > 0) return 'hurt'; if (A.sw >= 0) { const k = A.color, q = A.sw; return A.swAim === 'f' || A.swAim === 'd' && A.on ? (A.swAim === 'd' ? 'swing.' + k + (q < 2 ? 1 : 2) : 'swing.' + k + (q < 3 ? 0 : q < 8 ? 1 : 2)) : (A.swAim === 'u' ? 'up.' : 'down.') + k + (q < 3 ? 0 : 1); }
    if (!A.on && A.coyote <= 3) return A.climb ? 'jumpb' : A.vy < -2.2 ? 'jumpb' : A.vy < 1.6 ? 'apexb' : 'fallb'; if (Math.abs(A.vx) > .45) return 'runb' + Math.floor(A.way / 55 * 8) % 8; if (A.landT > 0) return 'landb';
    const t = A.idle % 210; return t > 200 ? 'blinkb' : 'idleb' + (Math.floor(A.idle / 30) & 1);
  }
  function draw(g, s, sub = 0) { // sub — доля камеры, съеденная округлением: Аня не дрожит относительно экрана
    if (A.drop > 0 && A.drop < 15) return; const x = Math.round((A.x - sub) * 2) / 2 + 0, y = Math.round(A.y * 2) / 2;
    if (A.shade !== null) { const k = 1 - clamp((A.shade - A.y) / 130, 0, 1); g.fillStyle = `rgba(40,30,56,${.26 * k})`; g.beginPath(); g.ellipse(x, A.shade + .5, 15 * (.5 + .5 * k), 2.6, 0, 0, 7); g.fill(); }
    if (A.inv > 0 && A.stun <= 0 && A.inv % 8 < 3) g.globalAlpha = .4;
    if (A.sw >= 1 && A.sw <= 9) smear(g, x, y);
    if (A.pose || A.outfit) { const n = A.outfit ? 'anyacoat.' : 'anya.', id = A.pose ? (Art.has(A.pose) ? A.pose : n + A.pose) : n + (!A.on ? (A.vy < 0 ? 'jump' : 'fall') : Math.abs(A.vx) > .4 ? 'run' : 'idle'); posed(g, id, x, y); g.globalAlpha = 1; return; }
    const f = frameName(), G = geom[f] || geom.idleb0, tinted = HELD.includes(f) ? A.color : '', im = art[f + '|' + A.hp + '|' + tinted] || art['idleb0|3|']; if (im) put(g, im, G, x, y); g.globalAlpha = 1;
  }
  function put(g, im, G, x, y) { const sq = Math.abs(A.sx - 1) + Math.abs(A.sy - 1) > .015; g.save(); g.translate(x, y); g.scale((A.face < 0 ? -1 : 1) * (sq ? A.sx : 1), sq ? A.sy : 1); g.drawImage(im, -G.ax, -G.ay, G.w, G.h); g.restore(); }
  // Дуга краски за кистью
  function smear(g, x, y) {
    const C = Paint.COL[A.color], q = A.sw, aim = A.swAim, [a0, a1, cy, r0] = aim === 'u' ? [.5, -1.9, -36, 34] : aim === 'd' && !A.on ? [-1.7, 1.75, -24, 32] : aim === 'd' ? [-.6, 1.25, -26, 32] : [-2.3, .75, -30, 38], r = r0 + (A.far ? 14 : 0), e = k => { k = clamp(k, 0, 1); return a0 + (a1 - a0) * k * k * (3 - 2 * k); }, h = e(q / 5.5), t = e((q - 3.6) / 5.5), n = 26; if (Math.abs(h - t) < .04) return;
    g.save(); g.translate(x, y + cy); if (A.face < 0) g.scale(-1, 1); g.globalAlpha *= clamp((10 - q) / 4, 0, 1);
    for (const [w, col, d] of [[13, C[0], 0], [8, C[1], 1.5]]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= n; i++) { const a = t + (h - t) * i / n; g.lineTo(Math.cos(a) * (r + 2 - d), Math.sin(a) * (r + 2 - d)); } for (let i = n; i >= 0; i--) { const k = i / n, a = t + (h - t) * k, tip = k > .86 ? Math.sqrt(Math.max(0, 1 - ((k - .86) / .14) ** 2)) : 1, m = r + 2 - d * .4 - w * Math.pow(k, 1.5) * tip * (.94 + .06 * Math.sin(i * 1.7)); g.lineTo(Math.cos(a) * m, Math.sin(a) * m); } g.fill(); } g.restore();
  }
  // Цель кисти: четыре карандашных уголка
  function mark(g, s) { if (A.aimed) corners(g, A.aimed); if (A.way2) corners(g, A.way2.o, A.way2); } // перед Аней уже цветное, а серое над головой: видны обе рамки
  function corners(g, o, w2) {
    if (!o || o.gone) return; const b = Things.box(o), p = 3 + Math.sin(frame / 7) * 1.4, j = Math.floor(frame / 8) % 3 * .5, x0 = b.x - p, y0 = b.y - p + j, x1 = b.x + b.w + p, y1 = b.y + b.h + p, l = Math.min(9, b.w / 3, Math.max(4, b.h / 2.5)); g.lineCap = 'round';
    for (const [w, col] of [[4, 'rgba(255,253,246,.9)'], [1.6, '#3a3648']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { g.moveTo(x + dx * l, y); g.lineTo(x, y); g.lineTo(x, y + dy * l); } g.stroke(); }
    if (w2) Play.arrow(g, A.x + A.face * -27, A.y - 40 + (w2.d === 'u' ? -1 : 1) * Math.sin(frame / 9) * 2, w2.d === 'u' ? -Math.PI / 2 : Math.PI / 2, 1);
  }
  Object.assign(A, { steps, listen, update, stroke, target, pick, zone, hurt, fall, place, draw, mark, touch, outfit: null, color: '', bakeFrame }); place(40, 224); return A;
})();
