// Глава 4 «Лес». Пять страниц на УАЗе (вся езда в drive.js) и одна пешком, у костра.
// 4.1 по одному препятствию; 4.2 цвет указателя выбирает путь; 4.3 два мазка дают смесь; 4.4 круг с пнём; 4.5 тишина; 4.6 белый лист.
(() => {
  const SW = Drive.SW, ROAD = 354, { hash, ez, HEX, hooks } = Drive, DAY = ['#ffd4a0', ['ch4.sky', .05, 0, 0], ['ch4.far', .15, 116, .5], ['ch4.wood', .4, 78, 1]], TREES = ['ch4.birch', 'ch4.maple', 'ch4.spruce', 'ch4.bush', 'ch4.fern', 'ch4.stones', 'ch4.bush'];
  const BG = {
    blue: ['#ffd4a0', ['ch4.sky', .05, 0, 0], ['ch4.far', .15, 116, .5], ['ch4.bank', .4, 120, 1]], red: ['#ffd4a0', ['ch4.sky', .05, 0, 0], ['ch4.far', .15, 116, .5], ['ch4.hills', .4, 100, 1]], yellow: ['#1c4a70', ['ch4.grove', .1, 0, null]],
    swamp: ['#2f7480', ['ch4.swamp', .1, 0, null]], loop: ['#ffd4a0', ['ch4.sky', 0, 0, 0], ['ch4.far', .25, 116, .5], ['ch4.wood', .5, 78, 1]], dusk: ['#38308c', ['ch4.sunset', .05, 0, .12]],
  };
  // Память о том, чем красили: сам отрезок дороги живёт в Drive, а в книгу идёт этот невидимый предмет
  Things.def('ch4.memo', { art: 'ch4.leaf', w: 1, h: 1, nomix: 1 });
  const memo = (P, id) => P.thing('ch4.memo', id, 0, 0, { key: true, gone: 1, still0: 1, nopaint: 1 });
  Things.def('ch4.sign', { w: 70, h: 76, nomix: 1, blue: {}, red: {}, yellow: { light: 90 } });
  const at = (y, x) => ({ x, y }), near1 = (d, x, w = 26) => Math.abs(d.x - x) < w;
  // К концу страницы лист в цвете, даже если красили мало
  const finale = (d, x) => d.at(x - 620, () => { if (Paint.share(d.s.cam, d.s.cam + VW, d.s.camY, d.s.camY + 230) > .97) return; const c = d.col || 'yellow'; for (let i = 0; i < 6; i++) d.blobs.push([x - 420 + i * 150, ROAD - 70 - (i % 2) * 70, 150, ['blue', 'red', 'yellow'][(i + 'bry'.indexOf(c[0])) % 3], 'splash']); for (let i = 0; i < 5; i++) d.blobs.push([x - 400 + i * 200, ROAD + 24, 125, c], [x - 330 + i * 200, ROAD - 190, 120, c]); }); // низ и верх листа закрываем ровно, без белых клоков

  Art.add('ch4.ground', () => ({ ...Art.get('ch4.road'), top: 10 })); // Page.world ждёт у top число
  Art.add('ch4.x.branch', () => Sketch.art((() => { const k = Sketch.mk(180, 60), g = k.getContext('2d'); g.scale(2, 2); g.lineCap = 'round'; for (const [c, w] of [['#3a2030', 8], ['#9a6048', 5], ['#d09468', 1.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(6, 14); g.quadraticCurveTo(40, 6, 84, 13); g.stroke(); } for (let i = 0; i < 9; i++) { g.fillStyle = ['#e0603c', '#ffc040', '#c84838'][i % 3]; g.beginPath(); g.ellipse(8 + i * 9.4, 13 + (i % 2 ? 5 : -5), 6, 3.4, i, 0, 7); g.fill(); } return k; })(), { px: 2, ax: 45, ay: 11, halo: 2, seed: 4 }));
  // Костёр трёх цветов: пламя художника с другим светом
  const flame = (id, f) => { for (let i = 0; i < 3; i++) Art.add(id + '.' + i, () => { const a = Art.get('ch4.fire.' + i), t = Sketch.mk(a.col.width, a.col.height), g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(a.col, 0, 0); const im = g.getImageData(0, 0, t.width, t.height), d = im.data; for (let j = 0; j < d.length; j += 4) if (d[j + 3] && Math.floor(j / 4 / t.width) < 86) { const q = f(d[j], d[j + 1], d[j + 2]); if (q) [d[j], d[j + 1], d[j + 2]] = q; } g.putImageData(im, 0, 0); return { ...a, col: t, ink: [] }; }); };
  flame('ch4.x.fire.blue', (r, g, b) => r > b + 40 ? [b * .8 + g * .3, g * .7 + 60, Math.min(255, r + 10)] : null); flame('ch4.x.fire.red', () => null); flame('ch4.x.fire.yellow', (r, g, b) => r > b + 40 ? [Math.min(255, r + 12), Math.min(255, g * .7 + 90), b] : null);
  Art.add('ch4.x.fire', () => Art.get('ch4.fire')); for (const c of ['blue', 'red', 'yellow']) Art.add('ch4.x.fire.' + c, () => Art.get('ch4.x.fire.' + c + '.0'));
  Things.def('ch4.x.fire', { w: 46, h: 44, nomix: 1,
    blue: { update(o, s) { if (o.t % 34 === 0) s.fx(o.x, o.y - 40, { n: 1, c: '#bfe6ff', v: .3, up: .7, g: -.004, r: 1.8, life: 110 }); } }, red: { update(o, s) { if (o.t % 5 === 0) s.fx(o.x, o.y - 36, { n: 1, c: o.t % 10 ? 'red' : 'yellow', v: .8, up: 1.5, g: -.012, r: 1.8, life: 80 }); } }, yellow: { light: 170, update(o, s) { if (o.t % 16 === 0) s.fx(o.x, o.y - 38, { n: 1, c: 'yellow', kind: 'star', v: .7, up: .7, g: -.005, r: 2, life: 100 }); } } });
  for (const [c, [a, b, e]] of Object.entries({ blue: ['#ffffff', '#8cd4ff', '#3a7ce0'], red: ['#fff0e0', '#ff8a70', '#d83a48'], yellow: ['#ffffff', '#ffe680', '#ffae38'] })) Art.add('ch4.x.lamp.' + c, () => { const q = Art.get('ch4.lantern'), t = Sketch.mk(q.col.width, q.col.height), g = t.getContext('2d'); g.drawImage(q.col, 0, 0); g.fillStyle = e; g.fillRect(6, 16, 24, 26); g.fillStyle = b; g.fillRect(8, 18, 20, 23); g.fillStyle = a; g.fillRect(11, 21, 9, 14); return { ...q, col: t, ink: [] }; });
  Art.add('ch4.x.lamp', () => Art.get('ch4.lantern'));
  const LAMP = { light: 80 }; Things.def('ch4.x.lamp', { w: 22, h: 30, anchor: 'top', nomix: 1, nopic: 0, blue: LAMP, red: LAMP, yellow: LAMP });

  // ================= 4.1. Сто раз ездил =================
  const CLOUD = 10, p41 = {
    id: '4.1', w: 3800, h: 400, start: [110, ROAD], mix: [], ...hooks,
    build(P) {
      memo(P, 'puddle'); P.solid(0, ROAD, 3800, 60, null); P.thing('cloud', 'cloud', CLOUD * SW + 96, ROAD - 170, { still0: 1 }); P.note(7 * SW + 164, 205);
      const d = Drive.start(P, { slots: { 3: { kind: 'puddle', key: 'puddle' }, 5: 'moose', 7: 'pit', 10: 'puddle', 12: 'elka', 14: 'mosquito', 16: { kind: 'puddle', line: '' } } }); d.bg = { a: DAY }; Drive.plant(d, 40, 3800, TREES, 150, 3);
      d.gate(3 * SW - 4, () => d.slots[3].color); d.keys = 1; const coat = { blue: 'Говорят, банк смыло. Зато чисто.', red: 'Говорят, шуба вышла сама. Ты следом.', yellow: 'Из банка звонили. Просят выключить шубу.' }[Save.color('coat')];
      d.at(150, () => Talk.once('4.1', [['nik', 'Я тут сто раз ездил.', { mood: 'proud' }], ['anya', 'А почему за рулём я?'], ['nik', 'Сто первый хочу посмотреть.', { pause: 24, mood: 'smile' }]])); if (coat) d.at(4.4 * SW, () => d.say('nik', coat));
      d.onPaint = () => { d.keys = 0; }; d.live = fauna; finale(d, 3340); P.exit(3340, ROAD);
    },
    onPaint(o, c, s) { const d = s.car; if (o.kind === 'cloud') d.drop = { t: 46, c }; }, // что пролилось с облака, то и на дороге
    update(s) { hooks.update(s); const d = s.car, q = d.drop; if (q && --q.t <= 0) { d.drop = null; const z = d.slots[CLOUD]; if (z.x + 30 > d.x + Drive.FRONT) d.paint(CLOUD, q.c, { quiet: 1 }); } },
    routes: ride({ 'река': 'blue', 'холмы': 'red', 'сухо': 'yellow' }, [3, 5, 7, 10, 12, 14, 16]),
  };
  // Каждая синяя вода со своими жильцами: в одной рыбы прыгают, в другой утка с утятами
  function fauna(g, d) {
    const a = d.slots[CLOUD], b = d.slots[16], on = q => q.color === 'blue' && q.k > .5 && Math.abs(q.x + 96 - d.s.cam - 240) < 400;
    if (on(a)) for (let i = 0; i < 4; i++) { const u = (d.t * .016 + i * .27) % 1.1; if (u > 1) continue; const x = a.x + 50 + i * 20 + u * 34, y = ROAD + 10 - Math.sin(u * Math.PI) * (54 + i * 9); g.save(); g.translate(x, y); g.rotate((u - .5) * 2.2); for (const [c, o] of [['#7a3224', 1.4], [i % 2 ? '#ff9a4a' : '#ffcf5a', 0]]) { g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 9 + o, 4.6 + o, 0, 0, 7); g.moveTo(-6, 0); g.lineTo(-15 - o, -6 - o); g.lineTo(-15 - o, 6 + o); g.fill(); } g.fillStyle = '#2a1a24'; g.fillRect(4, -2, 2, 2); g.restore(); }
    if (on(b)) for (let i = 0; i < 4; i++) { const x = b.x + 138 - i * 23 + Math.sin(d.t * .03) * 6, near = Math.abs(x - d.x) < 78 ? 1 : 0; Paint.put(g, Art.get('ch4.duck'), x, ROAD + 9 + Math.sin(d.t * .1 + i) * 1.6 - near * 34, { s: i ? .55 : .95, rot: near ? Math.sin(d.t * .3 + i) * .2 : 0 }, false); }
  }
  // Маршрут бота: подъехать к отрезку и мазнуть
  function ride(cols, list, pre = []) { const out = {}; for (const n in cols) out[n] = [...pre, ...list.flatMap(i => [['until', s => s.car.x > i * SW - 200 || s.car.wait, 1500], ['paint', cols[n], 'f']]), ['until', s => s.leaving || s.exits.some(e => s.car.x > e.x - 300), 2400], ['exit']]; return out; }

  // ================= 4.2. Развилка =================
  const FORK = 6, LAST = 17, p42 = {
    id: '4.2', w: 4240, h: 400, start: [110, ROAD], mix: [], ...hooks,
    build(P) {
      P.thing('ch4.sign', 'sign', 640, ROAD - 2, { key: true }); const d = Drive.start(P, {}); d.bg = { a: DAY }; Drive.plant(d, 30, 560, TREES, 130, 11); Drive.plant(d, 740, 1100, TREES, 140, 5); d.flies = []; d.nomark = 1;
      d.gate(560, () => d.road2); d.aim0 = null;
      d.step = () => { if (!d.talked && d.x > 440) { d.talked = 1; Talk.once('4.2', [['nik', 'Ищу станцию Тее… Опять нет!', { mood: 'think' }], ['anya', 'А что тебе там надо?'], ['nik', 'Не мне. Одному человеку.', { pause: 20, mood: 'calm' }]]); d.aim0 = P.find('sign'); } if (d.fork && --d.fork.t <= 0 && !d.road2) open(d, d.fork.c); if (d.road2) BRANCH[d.road2].step(d); };
      d.live = (g, d) => { if (d.aim0 && !d.fork) { const o = d.aim0, y = o.y - 104; Drive.keys(g, o.x, y); } if (d.road2 && BRANCH[d.road2].live) BRANCH[d.road2].live(g, d); }; d.top = (g, d) => { if (d.road2 && BRANCH[d.road2].top) BRANCH[d.road2].top(g, d); };
      finale(d, 3700); P.exit(3700, ROAD, s => s.car.road2);
    },
    onPaint(o, c, s) { const d = s.car; if (o.id !== 'sign' || d.road2) return; if (d.fork) d.fork.c = c; else d.fork = { c, t: 44 }; }, need: ['sign'],
    onHint(l, s) { const d = s.car; if (l === 3 && !d.road2) { if (!d.fork) Drive.help(s, () => Things.paint(s.find('sign'), 'yellow', { dir: 1 })); return; } hooks.onHint(l, s); },
    routes: { ...ride({ 'река': 'blue', 'холмы': 'red', 'роща': 'yellow' }, [8, 10, 13, 15], [['until', s => s.car.aim0 || s.car.road2, 900]]) },
  };
  for (const n in p42.routes) p42.routes[n].splice(1, 0, ['paint', { 'река': 'blue', 'холмы': 'red', 'роща': 'yellow' }[n], 'f'], ['until', s => s.car.road2, 200]);
  function open(d, c) {
    d.road2 = c; d.nomark = 0; d.aim0 = null; d.bg = { a: DAY, b: BG[c], k: 0 }; d.bg.k = 0; d.wait0 = d.x; const X0 = FORK * SW, X1 = LAST * SW, K = { blue: { 8: 'log', 10: 'snag', 13: { kind: 'moose', line: '' }, 15: 'stones' }, red: { 8: 'stones', 10: 'log', 13: 'fog', 15: 'snag' }, yellow: { 8: 'snag', 10: 'fog', 13: 'stones', 15: 'mosquito' } }[c];
    for (const i in K) Object.assign(d.slots[i], typeof K[i] === 'string' ? { kind: K[i] } : K[i]); if (c === 'blue') for (let i = FORK; i <= LAST; i++) d.slots[i].wat = i === FORK ? 'l' : i === LAST ? 'r' : 1;
    if (c === 'red') { d.base = x => { const e = ez((x - X0) / 300) * ez((X1 - x) / 300); return e <= 0 ? 0 : -e * 34 * (1 - Math.cos((x - X0) / 620 * Math.PI * 2)) / 2 - e * 7 * Math.sin((x - X0) / 170); }; Drive.plant(d, X0, 4240, ['ch4.maple', 'ch4.bush', 'ch4.spruce', 'ch4.bush', 'ch4.fern'], 230, 7); }
    if (c === 'blue') Drive.plant(d, X1 + 120, 4240, TREES, 150, 9); if (c === 'yellow') { d.lights = 1; d.noLeaves = 1; d.sky = '#2b5a9c'; Drive.plant(d, X0, 4240, ['ch4.fern', 'ch4.fern', 'ch4.bush', 'ch4.stones'], 240, 8); for (let i = 0; i < 7; i++) d.flies.push(fly(i, d.x + 500 + i * 90)); }
    Sound.sfx.win(); Paint.blob(d.x + 210, ROAD - 90, 230, c, { kind: 'splash', t: 56 }); d.onPaint = (q, col) => { if (d.road2 === 'yellow') for (let i = 0; i < (col === 'yellow' ? 7 : 3); i++) if (d.flies.length < 44) { const f = fly(d.flies.length, q.x + 30 + i * 22); f.y = ROAD - 20 - i * 8; d.flies.push(f); } if (d.duck) d.duck.hop = 22; };
    if (c === 'blue') d.duck = { x: d.x + 700, y: 0, hop: 0, said: 0 };
  }
  const fly = (i, x) => ({ i, x, y: ROAD - 60 - hash(i) * 120, vx: 0, vy: 0 });
  const BRANCH = {
    blue: { // утка знает дорогу
      step(d) { const k = d.duck; k.x += ((d.x + 176 + Math.sin(d.t * .013) * 34) - k.x) * .05; if (k.x < FORK * SW + 70) k.x = FORK * SW + 70; if (k.hop > 0) k.hop--; k.y = ROAD + 7 + Math.sin(d.t * .11) * 1.6 - Math.sin(k.hop / 22 * Math.PI) * 26; const q = d.slots[Math.floor(k.x / SW)]; if (q && q.kind && !q.gone) k.y -= 30 * ez(1 - Math.abs(k.x - q.x - 96) / 70); if (q && q.color === 'red') k.y -= 40 * ez(1 - Math.abs(k.x - q.x - 96) / 80); if (k.x > LAST * SW + 60) k.y = Math.min(k.y, ROAD - 2); if (!k.said && d.x > FORK * SW + 40) { k.said = 1; d.say('me', 'Держитесь за мной! Кря, я сказала!', { get x() { return k.x; }, get y() { return k.y - 28; } }); } },
      live(g, d) { const k = d.duck, w = k.hop > 0 || d.t % 60 < 14; g.save(); Paint.put(g, Art.get(w && d.t % 8 < 4 ? 'ch4.duck.1' : 'ch4.duck'), k.x, k.y + 4, { rot: Math.sin(d.t * .11) * .05 }, !Paint.at(k.x, ROAD - 14)); g.restore(); },
    },
    red: { step() {} },
    yellow: { // светлячки собираются вокруг машины, к концу складываются в сердце
      step(d) { const end = ez((d.x - 2700) / 260) * ez((3900 - d.x) / 200); d.flies.forEach((f, i) => { const a = i / d.flies.length * Math.PI * 2, got = f.got || (f.got = f.x < d.x + 130 ? 1 : 0); if (!got) { f.y += Math.sin(d.t * .05 + i) * .3; return; } const hx = 16 * Math.pow(Math.sin(a), 3), hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)), rx = Math.cos(a * 3 + d.t * .012 + i) * (90 + hash(i) * 70), ry = Math.sin(a * 2 + d.t * .017 + i) * 46, tx = d.x + 20 + lerp(rx, hx * 5.2 + 70, end), ty = d.y - 100 + lerp(ry, hy * 4.4 - 24, end); f.vx = (f.vx + (tx - f.x) * .006) * .92; f.vy = (f.vy + (ty - f.y) * .006) * .92; if (end > .5) { f.vx = (tx - f.x) * .12 + d.v * .9; f.vy = (ty - f.y) * .12; } f.x += f.vx; f.y += f.vy; }); },
      live() {}, top(g, d) { const a = Art.get('ch4.firefly'); for (const f of d.flies) Paint.put(g, a, f.x, f.y, { s: .8 + .25 * Math.sin(d.t * .12 + f.i), flip: f.vx < 0 }, false); },
    },
  };

  // ================= 4.3. Болото =================
  const p43 = {
    id: '4.3', w: 4100, h: 400, start: [110, ROAD], mix: [], ...hooks,
    build(P) {
      P.sloth(14 * SW + 205, 150); const d = Drive.start(P, { mixes: true, slots: { 2: { kind: 'deep' }, 5: { kind: 'puddle', line: '' }, 6: { kind: 'puddle', line: '' }, 8: 'fog', 10: 'snag', 12: { kind: 'puddle', line: '' }, 14: { kind: 'puddle', line: '' }, 15: 'pit', 17: 'mosquito' } });
      d.bg = { a: BG.swamp }; d.noLeaves = 1; d.sky = '#86b89c'; Drive.plant(d, 20, 4100, ['ch4.reed', 'ch4.snag', 'ch4.reed', 'ch4.spruce', 'ch4.fern', 'ch4.reed', 'ch4.stones'], 170, 6); d.gate(2 * SW + 96 + Drive.FRONT + 10, () => d.slots[2].color && d.slots[2].t > 30); d.keyUp = 34; d.sl = null; d.lock = 1;
      d.at(230, () => Talk.once('4.3a', [['nik', 'Тут мелко. Я помню.', { mood: 'proud' }]]));
      d.step = () => {
        if (d.wait && !d.sunk) d.sunk = 1; else if (d.sunk && d.sunk < 400) d.sunk++; if (d.sunk === 40) Talk.once('4.3b', [['nik', 'Помню не тут.', { pause: 40, mood: 'pain' }]]); if (d.sunk === 56) { d.sl = { t: 0 }; d.roofH = 18; } if (d.sl) d.sl.t++; if (d.sl && d.sl.t === 60) Talk.once('4.3c', [['sloth', '…едет…', { pause: 20, mood: 'eye' }], ['anya', 'Едет, едет. Третий час едет.', { mood: 'grump' }]], () => { d.keys = 1; d.lock = 0; }); if (d.sl && d.sl.t === 64 && d.lock) { d.keys = 1; d.lock = 0; }
        const q = d.slots[2]; if (d.sunk && !q.color && d.t % 16 === 0) P.fx(d.x - 30 + hash(d.t) * 80, ROAD - 2, { n: 1, c: '#eafaff', v: .4, up: .5, g: -.01, r: 2.6, life: 40 });
      };
      d.onPaint = q => { d.keys = 0; if (q.i === 2) { Play.shake(4); P.fx(d.x, ROAD - 10, { n: 40, c: 'blue', v: 5, up: 4, r: 3.2, life: 50 }); Sound.sfx.splash(); } };
      // Свою остановку ленивец не проспит: слезает раньше, чем на ветке покажется второй
      d.at(2230, () => { if (!d.sl) return; d.sl.off = d.t; d.sl.x = d.x - 26; d.roofH = 0; d.say('nik', 'Его остановка!'); });
      d.live = g => { const X = 14 * SW + 205; if (Math.abs(X - P.cam - 240) < 380) { const T = Art.get('ch4.spruce'); Paint.put(g, T, X + 40, ROAD + 2, { s: 236 / T.ay }, !Paint.at(X + 40, 240)); Paint.put(g, Art.get('ch4.x.branch'), X, 152, {}, !Paint.at(X, 156)); } if (!d.sl || !d.sl.off) return; const k = Math.min(1, (d.t - d.sl.off) / 46); Paint.put(g, Art.anim(k < 1 ? 'sloth.eye' : 'sloth.sleep', d.t), d.sl.x - k * 30, ROAD + 6 - 84 * (1 - k * k) - Math.sin(k * Math.PI) * 26, { rot: (1 - k) * -.3 }, false); };
      d.roof = g => { if (!d.sl || d.sl.off) return; const t = d.sl.t, y = -84 - Math.max(0, 1 - t / 34) ** 2 * 190; Paint.put(g, Art.anim(d.air || d.surf ? 'sloth.eye' : 'sloth.sleep', d.t), -26, y + Math.max(0, d.sb) * -.4, { rot: d.air ? Math.sin(d.t * .1) * .1 : 0 }, false); };
      finale(d, 3560); P.exit(3560, ROAD);
    },
    routes: { ...mixes({ 'мосты': ['blue', 'yellow'], 'взлёты': ['red', 'yellow'], 'волны': ['blue', 'red'] }), ...ride({ 'просто синим': 'blue' }, [2, 5, 6, 10, 12, 14, 15, 17], [['until', s => s.car.keys || s.car.strokes, 1500]]) },
  };
  function mixes(M) { const out = {}; for (const n in M) out[n] = [['until', s => s.car.keys || s.car.strokes, 1500], ['paint', M[n][0], 'f'], ...[5, 7, 10, 12, 14, 17].flatMap(i => [['until', s => s.car.x > i * SW - 230, 1500], ['paint', M[n][0], 'f'], ['paint', M[n][1], 'f']]), ['until', s => s.car.x > 3260 || s.leaving, 2400], ['exit']]; return out; }

  // ================= 4.4. Тот же пень =================
  const L = 1920, ST = 7, p44 = {
    id: '4.4', w: 3020, h: 400, start: [110, ROAD], mix: [], ...hooks,
    build(P) {
      memo(P, 'stump'); P.note(3 * SW + 164, 205); const d = Drive.start(P, { slots: { 3: { kind: 'puddle', line: '' }, 5: { kind: 'pit', line: '' }, 9: { kind: 'puddle', line: '' } } }); d.bg = { a: BG.loop }; d.loop = d.loop0 = L; d.speed = 3; d.laps = 0; d.st = { c: null, t: 0, x: ST * SW + 150 };
      Drive.plant(d, 60, 1180, TREES, 170, 21); d.props.push({ id: 'ch4.birch', x: 1300 }, { id: 'ch4.fern', x: 1570 }, { id: 'ch4.maple', x: 1690 }, { id: 'ch4.bush', x: 1800 }); const copy = d.props.filter(p => p.x < 700).map(p => ({ ...p, x: p.x + L, copy: 1 })); d.props.push(...copy);
      d.gate(3 * SW - 4, () => d.slots[3].color); d.gate(ST * SW + 10, () => d.st.c); d.keys = 1; d.keyUp = 14;
      d.at(ST * SW - 420, () => d.say('me', 'Я тут стоял!', at(ROAD - 50, d.st.x)));
      d.onPaint = (q, c) => {
        d.keys = 0; if (q.i !== ST || d.free) return; const st = d.st; if (d.third && c === st.c) { st.t = 40; d.chat.length = 0; d.lastSay = -999; if (!d.stub) d.say('me', 'Этот цвет я уже носил!', at(ROAD - 50, st.x)); d.stub = 1; return; }
        st.from = st.c; st.c = c; st.k = 0; const m = P.find('stump'); m.last = m.color = c; if (d.third) release(d, c); else { d.speed = 3.5; Drive.toot && Sound.sfx.right(); const L0 = { blue: 'Сто лет стоял. Дайте поплавать', red: 'Срубили, но не сломили!', yellow: 'Присаживайтесь. Для того и пень' }[c]; if (!Save.data.seen['line.stump.' + c]) { Save.data.seen['line.stump.' + c] = 1; d.chat.length = 0; d.say('me', L0, at(ROAD - 50, st.x)); } }
      };
      d.step = () => {
        const st = d.st; if (st.k < 1) st.k = Math.min(1, st.k + 1 / 26); if (st.t > 0) st.t--; if (d.flip) d.flip++;
        if (d.loop) for (let j = 0; j < 4; j++) { const a = d.slots[j], b = d.slots[j + 10], [f, t] = (a.at || 0) >= (b.at || 0) ? [a, b] : [b, a]; for (const k of ['color', 'mix', 'k', 't', 'n', 'old', 'from', 'jump', 'at', 'kind', 'gone', 'gt', 'done', 'line']) t[k] = f[k]; }
        if (d.loop && d.x > L + 120 && !d.air) { d.laps++; for (const o of [d, P]) { if (o === d) d.x -= L; } P.cam -= L; d.tr -= L; for (const p of P.parts) p.x -= L; for (const p of d.rows) p.x -= L; for (const p of d.shots) p.x -= L; for (const q of d.slots) q.jump = 0; lap(d); }
        if (d.free) third(d, P);
      };
      d.live = (g, d) => { const st = d.st, i = st.c && !st.raw ? 1 : 0; let x = st.x, y = ROAD + 1, rot = 0, s = 1.15; if (d.free && d.free.on) return; if (st.swim) { y += 9 + Math.sin(d.t * .1) * 2; rot = Math.sin(d.t * .07) * .09; } if (st.t > 0) y -= Math.abs(Math.sin(st.t * .2)) * 14; if (st.k < 1 && st.from) i; for (const X of d.loop ? [x, x - L] : [x]) { Paint.put(g, Art.get('ch4.stump'), X, y, { s, rot }, !i); if (i) glow(g, X, y - 24, st.c, 40, d.t); } };
      d.roof = g => { if (d.free && d.free.on) { const t = d.t - d.free.on, k = ez(t / 50), y = -85 + (d.sb > 0 ? -d.sb * .5 : 0) - Math.sin(Math.min(1, t / 50) * Math.PI) * 70; Paint.put(g, Art.get('ch4.stump'), lerp(120, -28, k), y, { rot: (1 - k) * 5 + (d.air ? Math.sin(d.t * .1) * .1 : 0) }, false); glow(g, -28, -108, d.st.c, 30, d.t); } };
      d.after = (g, d) => { if (!d.flip || d.flip > 150) return; const t = d.flip, k = Math.min(1, t / 12, (150 - t) / 16), r = Math.PI * ez((t - 30) / 44) + Math.sin(t * .1) * .03; g.save(); g.translate(240, 104); g.scale(1.7 * k, 1.7 * k); g.rotate(r); Paint.put(g, Art.get('ch4.map'), 0, 30, {}, false); g.restore(); };
      P.exit(2560, ROAD, () => d.free);
    },
    onHint(l, s) { const d = s.car; if (l === 3 && d.third && !d.free) { Drive.help(s, () => d.paint(ST, ['blue', 'red', 'yellow'].find(c => c !== d.st.c))); return; } hooks.onHint(l, s); },
    routes: Object.fromEntries([['синий, потом красный', 'blue', 'red'], ['красный, потом жёлтый', 'red', 'yellow'], ['жёлтый, упрямо, потом синий', 'yellow', 'blue']].map(([n, a, b]) => [n, [['until', s => s.car.x > 3 * SW - 200, 900], ['paint', a, 'f'], ['until', s => s.car.st.c || s.car.wait, 900], ['paint', a, 'f'], ['until', s => s.car.third && s.car.wait || s.car.free, 3600], ...(n[0] === 'ж' ? [['paint', a, 'f'], ['wait', 60]] : []), ['paint', b, 'f'], ['until', s => s.car.free, 400], ['until', s => s.car.x > 9 * SW - 230, 900], ['paint', a, 'f'], ['until', s => s.car.x > 2260, 900], ['exit']]])),
  };
  const glow = (g, x, y, c, r, t) => { const q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, HEX[c] + '70'); q.addColorStop(1, HEX[c] + '00'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  function lap(d) { // второй круг: та же дорога, тот же пень, спор и другой цвет
    const q = d.slots[ST]; Object.assign(d.slots[5], { kind: 'log', color: null, mix: null, gone: null, gt: 0, k: 1, jump: 0, done: 0, said: 0, line: '' }); d.speed = 3.5; q.solid = 1; d.third = 1; d.gate(ST * SW + 10, () => d.free);
    d.at(5.5 * SW, () => d.say('me', 'Опять вы?', at(ROAD - 50, d.st.x))); const ask = () => { for (const b of Talk.barks) b.t = Math.max(b.t, b.life - 8); d.cornerLow = 0; q.solid = 0; d.want1 = ST; d.keys = 1; d.mixes = false; };
    d.at(ST * SW - 70, () => { d.mapUp = d.cornerLow = 1; Talk.once('4.4', [['nik', 'Это другой пень. Они родственники.', { mood: 'proud' }], ['anya', 'Никита, этот пень я сама красила.', { mood: 'grump' }], ['nik', 'Значит, у вас один вкус.', { mood: 'smile' }], ['anya', 'У тебя карта вверх ногами.', { pause: 24 }], ['nik', 'Так мы же обратно едем!', { pause: 24, mood: 'proud' }]], ask); });
  }
  // Третья встреча, уже за кругом: пень снова серый и сам берёт выбранный цвет. Синий уплывает первым, красный подбрасывает, жёлтый светит. Книга помнит именно её
  function third(d, P) {
    const st = d.st, c = d.free.c; if (!st.last) { if (d.x < st.x + 170) return; st.last = 1; st.raw = 1; st.x = 11 * SW + 24; return; }
    if (st.last === 1 && st.x - d.x < 285) { st.last = 2; st.raw = 0; st.t = 40; if (c === 'blue') st.swim = 1; Sound.sfx.swap(c); Sound.sfx.right(); P.fx(st.x, ROAD - 30, { n: 26, c, kind: 'star', v: 3, g: .02, life: 50 }); d.blobs.push([st.x, ROAD - 40, 120, c, 'splash']); d.chat.length = 0; d.lastSay = -999; d.say('me', { blue: 'Третий раз! Дальше я сам!', red: 'Третий раз! Подбросить?', yellow: 'Третий раз! Вам посветить?' }[c], { get x() { return st.x; }, get y() { return ROAD - 54; } }); }
    if (st.last === 2) { if (c === 'blue') { st.x = Math.max(st.x, Math.min(d.x + 205, 12 * SW + 130)); if (d.x > 12 * SW + 10) hop(d); } else if (c === 'red' ? d.air && d.x > 10 * SW + 60 || d.x > st.x - 60 : st.x - d.x < 125) hop(d); }
  }
  const hop = d => { d.st.last = 3; d.free.on = d.t; d.roofH = 46; if (d.free.c === 'yellow') d.lights = 1; Sound.sfx.bounce(); };
  function release(d, c) { // круг разомкнулся: дальше совсем другая дорога
    d.free = { c }; d.speed = 2.8; d.mapUp = 0; d.want1 = 0; d.loop = null; d.flip = 1; Sound.sfx.page(); Sound.sfx.win(); d.props = d.props.filter(p => !p.copy); for (let i = 9; i < d.slots.length; i++) d.slots[i] = { i, x: i * SW, kind: null, color: null, mix: null, k: 1, t: 0 }; d.slots[9].kind = 'elka'; for (const [i, wat] of c === 'blue' ? [[10, 'l'], [11, 1], [12, 'r']] : [[10, 0]]) Object.assign(d.slots[i], { solid: 1, color: c, n: 1, last: c, ...(wat ? { wat } : {}), ...(c === 'red' ? { kind: 'ramp', pow: 1.35 } : {}) });
    Drive.plant(d, L + 90, 3020, ['ch4.maple', 'ch4.birch', 'ch4.bush', 'ch4.spruce', 'ch4.stones'], 130, 40); d.bg = { a: BG.loop, b: c === 'red' ? BG.red : c === 'blue' ? BG.blue : DAY, k: 0 }; Paint.blob(ST * SW + 200, ROAD - 100, 230, c, { kind: 'splash', t: 56 }); for (let i = 0; i < 5; i++) d.blobs.push([ST * SW + 420 + i * 190, ROAD - 60 - i % 2 * 90, 150, ['blue', 'red', 'yellow'][(i + 'bry'.indexOf(c[0])) % 3], '']); finale(d, 2560);
  }

  // ================= 4.5. Привал =================
  const G0 = 224, FIRE = 420, PH = 640, p45 = {
    id: '4.5', w: 1060, h: 270, start: [226, G0], mix: [],
    build(P) {
      P.layers = { pencil: .6, blue: .5, red: 0, yellow: 0 }; P.back('ch4.sunset', .05); P.ground(0, G0, 1060); P.solid(66, G0 - 84, 72, 8, null, { one: 1 }); P.solid(140, G0 - 50, 40, 8, null, { one: 1 });
      for (const [id, x] of [['spruce', 14], ['maple', 250], ['spruce', 330], ['maple', 560], ['spruce', 730], ['maple', 850], ['spruce', 960], ['spruce', 1030]]) P.art('ch4.camp.' + id, x, 226, { flip: x % 3 === 0 }); P.art('ch4.tent', 520, 225); P.art('ch4.pot', FIRE, 225); P.art('ch4.log', 560, 226); for (const [x, y] of [[306, 117], [706, 119], [822, 125]]) P.art('ch4.x.branch', x, y, { flip: x > 700 && x < 800 });
      P.thing('ch4.x.fire', 'fire', FIRE, 225); P.thing('ch4.x.lamp', 'l1', 306, 138); P.thing('ch4.x.lamp', 'l2', 700, 140); P.thing('ch4.x.lamp', 'l3', 818, 146); P.note(100, 98).sloth(30, G0);
      const c = P.camp = { t: 0, car: 100, cx: 0, nik: 482, call: 0, train: 0, sit: 0 }; Paint.blob(120, 150, 120, 'violet' in Paint.COL ? 'violet' : 'blue', { kind: 'splash' }); 
      P.zone(PH - 30, G0, 60, s => { const f = s.find('fire'); if (!f.color) Things.paint(f, s.lastColor || 'yellow', { dir: 1 }); c.call = 1; s.lock = true; s.hint.t = 0; }); P.exit(920, G0, () => c.ready);
      P.exit.why = s => !s.find('fire').color ? 'Сначала чай. Потом дорога.' : !c.call ? 'Там телефон звонит.' : 'Он едет. Надеюсь, сюда.'; P.goal = s => !s.find('fire').color ? 'fire' : !c.call ? { x: PH, y: G0 - 30 } : { x: 920, y: G0 };
    },
    under(g, s, ink) { const m = g.getTransform(), cx = -m.e / 2; g.save(); g.translate(cx, 0); // виадук за деревьями: по нему и едет поезд
      g.fillStyle = ink ? '#b9b4ac' : '#7a3c80'; g.fillRect(0, 135, VW, 5); for (let x = 20 - (cx * .1) % 64; x < VW + 64; x += 64) { g.fillRect(x - 4, 138, 8, 74); g.beginPath(); g.moveTo(x - 32, 139); g.lineTo(x + 32, 139); g.lineTo(x + 32, 162); g.quadraticCurveTo(x + 28, 145, x, 145); g.quadraticCurveTo(x - 28, 145, x - 32, 162); g.fill(); } if (s.camp.train > 0) { const x = -130 + s.camp.train * 1.3; Paint.put(g, Art.get('ch4.train'), x, 134, {}); } g.restore(); },
    world(g, s, ink) { const m = g.getTransform(), cx = -m.e / 2; g.save(); g.translate(cx, 0); Paint.layer(g, Art.get('ch4.camp.bush'), cx, 1, 202); g.restore(); },
    onPaint(o, c, s) { if (o.id === 'fire') { Paint.blob(FIRE + 60, 90, 150, c, { t: 60 }); Paint.blob(FIRE - 60, 170, 110, c, { t: 60 }); Paint.blob(PH, 130, 170, c, { t: 60 }); Paint.blob(PH + 150, 200, 130, c, { t: 60 }); Paint.blob(PH - 80, 262, 100, c, { t: 60 }); s.camp.sit = 1; } },
    update(s) {
      const c = s.camp, a = Anya, f = s.find('fire'); c.t++; if (c.sit && c.sit < 200) { c.sit++; ['l1', 'l2', 'l3'].forEach((id, i) => { const o = s.find(id); if (c.sit === 26 + i * 22 && !o.color) { Things.paint(o, f.color, { quiet: 1 }); Sound.sfx.light(); s.fx(o.x, o.y + 14, { n: 8, c: f.color, kind: 'star', v: 1.2, g: -.005, life: 50 }); } }); } // фонари загораются от костра по одному
      if (!s.leaving && a.x > 928) { a.x = 928; a.vx = Math.min(0, a.vx); } // дальше только на машине
      if (c.call) { const t = ++c.call; if (t === 4) Paint.blob(835, 50, 210, f.color, { t: 60 }); if (t === 34) Paint.blob(1000, 130, 200, f.color, { t: 60 }); if (t === 2) a.face = 1; if (t > 1 && !c.go) { const q = Talk.line; Anya.pose = q ? q.who === 'alina' ? 'sip' : 'mug' : t > 90 && t < 150 ? 'sip' : 'mug'; } if (t === 4) { s.layers = { pencil: 0, blue: 0, red: 0, yellow: 0 }; Sound.layers(s.layers, .8); } if (t === 70) { Drive.toot('train'); Drive.toot('phone'); c.hoot = 110; c.train = 1; } if (t === 170) s.zoom(1.5, PH - 24, 150, 70); if (t === 200) Talk.once('4.5', [['anya', 'Алин, у тебя тоже гудит.', { mood: 'calm' }], ['alina', 'Чайник!', { pause: 40, mood: 'happy' }], ['anya', 'В рассказе я бы такое совпадение вычеркнула.', { pause: 20 }], ['nik', 'Вычеркни! Прямо сейчас вычеркни!', { mood: 'panic' }]], () => { c.go = 1; }); if (t === 204 && !Talk.on && !c.go) c.go = 1; }
      if (c.go) { if (c.go++ === 1) { s.zoom(1, 0, 0, 80); Anya.pose = null; s.lock = false; Talk.bark('nik', 'Жди справа! Машина, правда, слева.', { get x() { return c.nik; }, y: G0, h: 62 }); Paint.blob(900, 110, 190, s.lastColor || 'yellow', { t: 90 }); } } if (c.hoot > 0) c.hoot--; if (c.train > 0 && c.train < 760) c.train++;
      if (c.go) { if (c.nik > 176 && c.go < 400 && !c.in) { c.nik -= 2.6; c.run = 1; } else if (!c.in) { c.in = 1; for (const q of s.solids.filter(q => q.one && !q.o)) s.solids.splice(s.solids.indexOf(q), 1); s.fx(120, G0, { n: 8, kind: 'dust', v: 1.6, g: 0 }); } if (c.in) { const v = Math.min(3, (930 - c.car) * .03, c.in++ * .05); c.car += Math.max(0, v); if (c.car > 890 && !c.ready) { c.ready = 1; Drive.toot(); Talk.bark('nik', 'Садись, я доехал!', { get x() { return c.car; }, y: G0, h: 90 }); for (const [x, y, r, k] of [[930, 120, 150, 'yellow'], [760, 90, 140, 'red'], [1000, 200, 120, 'blue']]) Paint.blob(x, y, r, k, { t: 70 }); } } }
      if (f.color && c.t % 90 === 0) s.progress && (s.hint.t = Math.min(s.hint.t, 1199));
    },
    draw(g, s) {
      const c = s.camp, f = s.find('fire'), t = c.t; carAt(g, c.car, G0 + 1, c.in ? Math.sin(t * .5) * .6 : 0, c.in ? c.car / 17.5 : 0, c.in, t); if (f.color) { const r = 1 + .05 * Math.sin(t * .11); g.save(); g.globalAlpha = Math.min(1, c.sit / 50); g.translate(FIRE, G0 - 20); g.scale(r * 1.3, r * 1.3); Paint.put(g, Art.get('ch4.glow'), 0, 0, {}, false); g.restore(); }
      Paint.put(g, Art.get('ch4.stump'), PH, G0 + 1, { s: 1.1 }, !Paint.at(PH, G0 - 30)); const buzz = f.color && !c.call ? Math.sin(t * 1.4) * (t % 80 < 30 ? .16 : 0) : 0; Paint.put(g, Art.get('ch4.phone'), PH, G0 - 27, { rot: buzz }, false);
      if (buzz) for (let i = 0; i < 2; i++) { g.strokeStyle = '#fffdf4'; g.lineWidth = 1.6; g.beginPath(); g.arc(PH, G0 - 38, 14 + i * 6, -.7, .7); g.stroke(); g.beginPath(); g.arc(PH, G0 - 38, 14 + i * 6, Math.PI - .7, Math.PI + .7); g.stroke(); }
      if (!c.in) { const sit = f.color && !c.go; if (c.run) Paint.put(g, Art.run('nik.run', 482 - c.nik), c.nik, G0 + 1, { flip: 1 }, false); else { const fear = c.call && Talk.line && Talk.line.who === 'nik'; Paint.put(g, Art.anim(fear ? 'nik.scared' : sit ? 'nik.crouch' : 'nik.think', t), c.nik, G0 + (sit ? -2 : 1), { flip: sit && !fear }, false); } }
      if (c.ready && !s.leaving) { const y = G0 - 104 + Math.sin(t * .12) * 4; for (const [col, w] of [['#4c2350', 9], ['#ffe070', 5]]) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(c.car, y - 22); g.lineTo(c.car, y); g.moveTo(c.car - 9, y - 9); g.lineTo(c.car, y); g.lineTo(c.car + 9, y - 9); g.stroke(); } }
      if (c.hoot > 0) { const k = Math.min(1, (110 - c.hoot) / 10, c.hoot / 20), w = Math.sin(t * .3) * 1.5; text(g, 'Ту-у-у-у!', s.cam + 118, 150 + w, '#fffdf4', { size: 22, face: 'russo', line: '#4c2350', lw: 5, alpha: k, align: 'center', wave: t * .15 }); text(g, 'Ту-у-у-у!', PH + 4, G0 - 84 + w, '#fffdf4', { size: 14, face: 'russo', line: '#1f8a7c', lw: 4, alpha: k, align: 'center', wave: t * .15 }); }
    },
    need: s => s.find('fire').color ? [] : ['fire'], help: [FIRE + 70, 176],
    routes: Object.fromEntries([['синий чай', 'blue'], ['красный костёр', 'red'], ['жёлтый свет', 'yellow']].map(([n, c]) => [n, [['go', FIRE - 44], ['paint', c, 'f', 'fire'], ['go', PH - 30], ['until', s => s.camp.ready, 2400], ['exit']]])),
  };
  function carAt(g, x, y, bob, rot, crew, t) { const P = (id, X, Y, r) => { const a = Art.get(id); g.save(); g.translate(X, Y); if (r) { g.imageSmoothingEnabled = true; g.rotate(r); } g.drawImage(a.col, -a.ax, -a.ay, a.w, a.h); g.restore(); }; g.fillStyle = 'rgba(40,16,60,.35)'; g.beginPath(); g.ellipse(x + 4, y, 72, 4, 0, 0, 7); g.fill(); if (crew) Drive.beam(g, x + 72, y - 44, y); P('ch4.car.body', x, y + Math.round(bob * 2) / 2); if (crew) { const b = Art.get('ch4.car.body'), h = Art.get('ch4.car.n'); g.save(); g.beginPath(); g.moveTo(x - b.ax + 52, y - b.ay + 14); g.lineTo(x - b.ax + 69, y - b.ay + 14); g.lineTo(x - b.ax + 69, y - b.ay + 31.5); g.lineTo(x - b.ax + 47, y - b.ay + 31.5); g.clip(); g.drawImage(h.col, x - b.ax + 46, y - b.ay + 13.5 + bob, h.w, h.h); g.restore(); } for (const w of [Drive.REAR, Drive.FRONT]) P('ch4.car.wheel', x + w, y - 17, rot); }

  // ================= 4.6. Бумага кончилась =================
  const R6 = 494, A2 = 9, A3 = 18, FLY = 21, DOWN = 39, W6 = 47 * SW, KEY = ['blue', 'red', 'yellow'];
  const POP = { blue: ['ch4.reed', 'ch4.reed', 'ch4.stones', 'ch4.reed'], red: ['ch4.camp.maple', 'ch4.bush', 'ch4.maple'], yellow: ['ch4.birch', 'ch4.fern', 'ch4.camp.bush1'], green: ['ch4.spruce', 'ch4.fern', 'ch4.camp.spruce'] };
  function grow(d, q, c, n = 0) { // под мазком вырастает кусок леса: каждое дерево со своей нотой
    const L0 = POP[c].filter(Art.has); L0.forEach((id, j) => { const t0 = d.t + 8 + j * 9; d.props.push({ id, x: q.x + 26 + j * (150 / L0.length) + hash(q.i * 5 + j) * 26, flip: hash(q.i + j) > .5, t0, s: .86 + hash(q.i * 3 + j) * .3 }); d.pops.push({ t: t0, c: KEY[(j + q.i) % 3], x: q.x + 40 + j * 50 }); }); if (d.props.length > 90) d.props.splice(20, 1);
  }
  Boss.def('ch4.blank', {
    phases: 3,
    start(s, ph) {
      const d = s.car; d.phase = ph; if (ph > 1 && d.x < 600) { const to = ph === 2 ? A2 : A3; for (let i = 3; i < to; i++) { const q = d.slots[i], c = KEY[(i * 2) % 3]; q.color = c; q.n = 1; Paint.blob(q.x + 96, R6 - 90, 150, c, { t: 4 }); grow(d, q, c); s.painted[c] = 1; } d.gates = d.gates.filter(g => g.x > to * SW); d.events = d.events.filter(e => e.x > to * SW); d.keys = d.lock = 0; d.nomark = 0; d.x = (to - 1) * SW - 40; d.y = R6; d.v = 2; s.cam = d.x - 118; }
      if (ph === 2) { d.mapOn = d.t; d.noCorner = 1; } if (ph === 3) { d.mapOff = d.mapOff || d.t; d.noCorner = 0; for (let i = A3; i < FLY; i++) Object.assign(d.slots[i], { kind: 'ramp', color: null, solid: 0, pow: [1.1, 1.3, 1.5][i - A3], line: '' }); }
    },
    next: s => { const d = s.car; return d.phase === 1 ? d.x > (A2 - 1) * SW : d.phase === 2 ? d.x > (A3 - 1) * SW + 20 && !d.air : d.over; },
  });
  // Что и куда падает с карты. put: 1 — прямо на готовую дорогу, придётся красить заново
  const FALL = { 10: 'pit', 12: 'stump', 14: 'moose', 16: 'elka', 17: 'puddle' }, FELL = { stump: 'Я тут НЕ стоял!', moose: 'Я был на главной!', elka: 'Предупреждать надо!', puddle: 'Заходите! Я сама только что!' };
  const p46 = {
    id: '4.6', w: W6, h: 540, start: [110, R6], mix: [], ...hooks,
    build(P) {
      const slots = { 0: { solid: 1 }, 1: { solid: 1 }, 2: { solid: 1 }, 3: { edge: 1 } }; for (let i = DOWN - 1; i < 60; i++) slots[i] = { solid: 1 }; const d = Drive.start(P, { road: R6, blank: true, trail: true, slots }); d.paper = 3 * SW + 70; d.props = []; d.pops = []; d.zoo = []; d.sky = '#ff9a74'; d.bg = null; P.layers = { pencil: .9, blue: 0, red: 0, yellow: 0 };
      Drive.plant(d, 20, 560, ['ch4.camp.maple', 'ch4.camp.spruce', 'ch4.camp.maple', 'ch4.bush'], 120, 2); Drive.plant(d, DOWN * SW - 100, W6, ['ch4.camp.maple', 'ch4.birch', 'ch4.camp.spruce', 'ch4.bush', 'ch4.maple'], 120, 14); for (const [x, y, r] of [[120, 330, 190], [330, 420, 170], [440, 300, 130], [60, 460, 160], [520, 450, 70]]) Paint.blob(x, y, r, x % 3 ? 'red' : 'yellow', { t: 6 });
      d.layers = scenery; d.gate(3 * SW - 4, () => d.slots[3].color); d.lock = 1; d.nomark = 1; d.keyUp = 30;
      d.at(300, () => { P.zoom(1.5, d.x + 40, P.camY + 150, 60); const go = () => { P.zoom(1, 0, 0, 50); d.lock = d.nomark = 0; d.keys = 1; }; Talk.once('4.6a', [['anya', 'Дорога кончилась.', { mood: 'shock' }], ['nik', 'Это карта кончилась. Дорогу ты рисуй.', { mood: 'think' }], ['anya', 'Куда?'], ['nik', 'Не знаю. Тут я точно не ездил.', { pause: 30, mood: 'smile' }]], go); });
      d.onPaint = (q, c) => { d.keys = 0; if (q.i > 2 && q.kind !== 'ramp') { grow(d, q, c, q.n); if (q.pit) { q.pit = 0; d.say('nik', 'Осторожно, яма! …Была.'); } } beast(d, c, q.x + 120, R6 - 170 - hash(q.i) * 60); }; d.step = step46; d.live = zoo; d.after = mapDraw; d.front = null;
      d.at((DOWN + 1) * SW + 40, () => { d.home = 1; }); d.gate((DOWN + 2) * SW - 60, () => d.over); P.boss('ch4.blank'); P.exit((DOWN + 3) * SW + 60, R6, () => d.over);
    },
    onHint(l, s) { const d = s.car; if (l === 3 && !d.fly) { d.lock = d.nomark = 0; } hooks.onHint(l, s); }, need: [],
    routes: Object.fromEntries([['всеми красками', i => KEY[i % 3]], ['одним красным', () => 'red'], ['синим и жёлтым', i => i % 2 ? 'blue' : 'yellow']].map(([n, f]) => [n, [['until', s => s.car.keys || s.car.strokes, 1500], ...Array.from({ length: 58 }, (_, i) => [['until', s => s.car.wait || s.car.fly || s.car.over || free46(s.car), 700], ['paint', f(i), 'f']]).flat(), ['until', s => s.car.over || s.leaving, 3000], ['exit']]])),
  };
  const free46 = d => { const q = Drive.target(d); return q && !q.color && !q.falling && q.x < d.x + 260; };
  // Закат, лес с высоты и ближние кусты. На бумаге ничего этого нет, пока не мазнули
  function scenery(g, d, ink, cx, cy) {
    const up = d.s.h - VH - cy, k = ez((up - 20) / 110); g.fillStyle = ink ? Sketch.PAPER : '#4a2a74'; g.fillRect(0, 0, VW, VH); Paint.layer(g, Art.get('ch4.sunset'), cx, .05, 0); if (!ink && d.sun) { g.fillStyle = `rgba(255,236,150,${.16 * d.sun})`; g.fillRect(0, 0, VW, VH); }
    if (k > 0) Paint.layer(g, Art.get('ch4.flight'), cx, .4, Math.round((140 + (1 - k) * 140) * 2) / 2); if (up < 120) { g.save(); g.translate(0, up); Paint.layer(g, Art.get('ch4.camp.bush'), cx, .7, 200); Paint.layer(g, Art.get('ch4.camp.bush'), cx + 70, 1, 206); g.restore(); }
      }
  // Живность неба: синие журавлики, красный салют, жёлтые фонарики
  function beast(d, c, x, y) {
    if (d.zoo.length > 46) d.zoo.splice(0, 8); if (c === 'blue') for (let i = 0; i < 5; i++) d.zoo.push({ c, x: x - Math.abs(i - 2) * 20, y: y + (i - 2) * 13, vx: 3 + hash(i + d.t) * .3 + d.v * .1, vy: -.55, t: -i * 3, life: 260, i }); else if (c === 'red') d.zoo.push({ c, x, y: y - 10, vx: d.v * .7, vy: -.3, t: 0, life: 84, i: d.t }); else for (let i = 0; i < 5; i++) d.zoo.push({ c, x: x - 60 + i * 30, y: y + 50 + hash(i + d.t) * 50, vx: d.v * .55 + .2, vy: -.7 - hash(i) * .5, t: -i * 5, life: 320, i });
  }
  function zoo(g, d) {
    for (const b of d.zoo) { if (b.t < 0) continue; const k = Math.min(1, b.t / 14), u = b.t / b.life, a = Math.min(1, (1 - u) * 4); g.save(); g.translate(b.x, b.y); g.globalAlpha = a;
      if (b.c === 'blue') { const w = Math.sin(d.t * .22 + b.i) * 9; g.scale(k * 1.15, k * 1.15); for (const [col, o] of [['#2458a8', 1.6], ['#eefaff', 0]]) { g.fillStyle = col; g.beginPath(); g.moveTo(15 + o, 0); g.lineTo(-2, -3 - o); g.lineTo(-7, -w - 9 - o); g.lineTo(-9 - o, 0); g.lineTo(-18 - o, -5 - o); g.lineTo(-9, 5 + o); g.closePath(); g.fill(); } g.fillStyle = '#5eb2f4'; g.beginPath(); g.moveTo(3, 0); g.lineTo(-9, 1); g.lineTo(-13, w - 2); g.closePath(); g.fill(); }
      else if (b.c === 'red') { const R = 58 * (1 - Math.pow(1 - u, 3)); for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const z = i * .5236 + r * .26, q = R * (1 - r * .3); g.fillStyle = ['#ff5a5a', '#ffd05c', '#fff4d8'][r]; g.beginPath(); g.arc(Math.cos(z) * q, Math.sin(z) * q + u * u * 18, 3.6 * (1 - u) + .6, 0, 7); g.fill(); } }
      else Drive.lamp(g, 0, 0, k * (1 + .04 * Math.sin(d.t * .1 + b.i))); g.restore(); }
    if (d.fly) { const x = d.s.cam + 520 - (d.fly.t * .62) % 900, y = d.s.camY + 152; g.save(); if (d.full) Paint.put(g, Art.get('ch4.train'), x, y, { s: .5 }, false); g.restore(); }
  }
  // Карта Никиты над дорогой: с неё всё и сыплется
  const LINE = { y: 46, w: 440, speed: 8, cat: 'Меня забыли.' };
  function mapDraw(g, d) {
    const on = d.mapOn ? Math.min(1, (d.t - d.mapOn) / 30) : 0, off = d.mapOff ? Math.min(1, (d.t - d.mapOff) / 40) : 0; if (on && off < 1) { const sh = d.shed > 0 ? Math.sin(d.t * 1.1) * .09 : 0; g.save(); g.translate(420 + off * 130, 40 - (1 - ez(on)) * 120 + Math.sin(d.t * .05) * 3); g.rotate(sh + Math.sin(d.t * .04) * .04 + off * 2); Paint.put(g, Art.get('ch4.map'), 0, 30, {}, false); g.restore(); }
    if (d.line) { g.save(); g.globalAlpha = clamp((d.line0 + 130 - d.lineT) / 20, 0, 1); Book.chapterLine(g, d.line, d.lineT, LINE); g.restore(); }
  }
  function step46(d, s) {
    if (d.blankDone) return; for (const p of [...d.pops]) if (d.t >= p.t) { d.pops.splice(d.pops.indexOf(p), 1); Sound.sfx.swap(p.c); s.fx(p.x, R6 - 40, { n: 6, c: p.c, kind: 'star', v: 1.8, g: -.01, life: 40 }); } for (const b of d.zoo) { b.t++; if (b.t > 0) { b.x += b.vx; b.y += b.vy; } } d.zoo = d.zoo.filter(b => b.t < b.life); if (d.shed > 0) d.shed--;
    // Музыка собирается по краске, в полёте звучит вся
    const P = s.painted, f = !!d.fly || d.over || d.landed; s.layers = { pencil: f ? .7 : .85, blue: f || P.blue ? 1 : 0, red: f || P.red ? 1 : 0, yellow: f || P.yellow ? 1 : 0 };
    if (d.phase === 2 && !d.mapOff && d.t - d.mapOn > 300) { d.mapOff = d.t; d.noCorner = 0; } // показали, откуда сыплется, и убрали
    if (d.phase === 2) for (const i in FALL) { const q = d.slots[i]; if (!q.fell && q.x < s.cam + VW - 130) { q.fell = 1; q.falling = 250; q.vf = 0; q.kind = FALL[i]; q.line = FELL[q.kind] || ''; q.said = 0; q.gone = null; d.shed = 40; Sound.sfx.paper(); if (+i === 12) d.say('nik', 'Осторожно! Масштаб сыплется!'); s.fx(q.x + 90, s.camY + 70, { n: 8, c: '#f4e2b0', kind: 'paper', v: 2, life: 50 }); } if (q.falling > 0) { q.vf += .32; q.falling -= q.vf; if (q.falling <= 0) { q.falling = 0; Sound.sfx.stamp(); Play.shake(4); d.sv -= 1.4; s.fx(q.x + 96, R6 - 4, { n: 14, kind: 'dust', v: 2.6, g: 0, r: 5 }); if (q.color && d.x + Drive.FRONT < q.x) { q.color = q.mix = null; q.k = 1; d.sv -= 1; } else if (q.color) { q.gone = q.color; q.gt = 0; } if (q.kind === 'pit') q.pit = +i === 10 ? 1 : 0; } } }
    if (d.phase === 3 && !d.fly && !d.landed && d.x > (FLY - 1) * SW + (d.air ? 60 : 150)) { // полёт будет при любой краске: не прыгнули сами — подбросит
      if (!d.air) { d.surf = d.lift = 0; d.air = 1; d.airT = 0; d.vy = -6.4; d.y -= 1; Sound.sfx.bounce ? Sound.sfx.bounce() : 0; } takeoff(d, s); }
    if (d.home && !d.asked && d.v < .1 && !d.air) { d.asked = 1; s.zoom(1.6, d.x + 20, s.camY + 150, 70); const end = () => { s.zoom(1, 0, 0, 110); d.line = 'Дорогу показал человек, который держал карту вверх ногами.'; d.lineT = 0; d.line0 = 1e9; d.noCorner = 1; Sound.sfx.page(); }; Talk.say([['anya', 'Ты помогал?', { mood: 'happy' }], ['nik', 'Я не мешал.', { pause: 40, mood: 'smile' }]], end); }
    if (d.line) { d.lineT++; const end = Book.chapterLine.ticks(d.line, LINE); if (d.lineT > 20 && d.lineT < end && d.lineT % 4 === 0) Sound.sfx.type(); if (!d.over && (d.lineT > end + 45 || d.lineT > 40 && (hit.j || hit.ok || hit.blue || hit.red || hit.yellow))) { d.over = 1; d.line0 = d.lineT; } if (d.lineT > d.line0 + 130) d.line = null; }
  }
  function takeoff(d, s) {
    d.noCorner = 1; d.say('nik', 'Мы летим! Тут написано «грунтовка»!', { get x() { return d.x - 14; }, get y() { return d.y - 122; } }); d.sun = 0; s.progress(); Sound.sfx.win(); d.keys = 1; d.keyUp = 0; const X1 = DOWN * SW + 40;
    d.blobs = [[d.x + 250, d.y - 10, 235, d.col || 'yellow', 'splash']]; d.fly = { t: 0, vy: d.vy, up: 0, x0: d.x,
      stroke(c, d) { const f = d.fly, X = d.x + 190 + hash(f.t) * 90, Y = d.y - 40 - hash(f.t + 3) * 90; d.keys = 0; f.up = Math.min(46, f.up + 24); d.col = c; d.strokes++; s.painted[c] = 1; s.lastColor = c; d.shots.push({ x: X, y: Y, c, t: 0 }); if (Paint.live < 2) Paint.blob(X, Y, 96, c, { t: 24 }); Sound.sfx.brush(c); Play.shake(1.4); beast(d, c, X, Y); beast(d, c, d.x + 60, d.y - 110); d.hnv -= 1.4; s.fx(d.x - 60, d.y - 10, { n: 14, c, kind: 'star', v: 3, g: .01, life: 50, r: 2.6 }); },
      step(d) {
        const f = this, k = ez((d.x - f.x0) / 700), e = ez((d.x - X1 + 900) / 900), y0 = d.y; f.t++; if (f.t === 190) d.s.letterbox(true); d.v += (3.6 - d.v) * .02; d.x += d.v; f.up *= .975; const goal = lerp(R6 - 130, 214, k) + Math.sin(f.t * .023) * 20 - f.up * .7; f.vy += ((lerp(goal, R6 + 20, e) - d.y) * .0022 - f.vy * .05); if (f.t < 20) f.vy = Math.min(f.vy, -2.5); d.y += f.vy; d.ang += (clamp(f.vy * .085, -.24, .24) + Math.sin(f.t * .03) * .03 - d.ang) * .06; d.wa += .05; d.sun = ez((f.t - 300) / 200) * (1 - e);
        const L = d.s.cam + VW, T = d.s.camY, hole = [40, 135, 235].find(y => !Paint.at(L - 30, clamp(T + y, 2, d.s.h - 2)) || !Paint.at(L + 50, clamp(T + y, 2, d.s.h - 2))); // лес открывается сам, полосой перед машиной
        if (hole !== undefined && Paint.live < 2 && !d.blobs.length) { f.n = (f.n || 0) + 1; Paint.blob(L + 60, T + (hole === 135 ? 135 : hole < 135 ? 90 : 180), 205, KEY[f.n % 3], { t: 22 }); }
        if (d.x > X1 - 1500 && f.t % 26 === 0) Paint.blob(L + 40, R6 + 6, 150, KEY[(f.t / 26) % 3], { t: 20 }); // к посадке земля внизу уже в цвете
        if (!d.full && f.t > 400) { d.full = 1; Sound.sfx.win(); Sound.sfx.light(); Play.shake(5); Paint.blob(d.x + 60, d.y - 40, 300, 'yellow', { kind: 'splash', t: 50 }); for (const c of KEY) beast(d, c, d.x + 120, d.y - 60); }
        if (d.full && f.t % 58 === 0) beast(d, KEY[(f.t / 58) % 3], d.x + 80 + hash(f.t) * 220, d.y - 90 + hash(f.t + 1) * 90); const g = R6 + (Drive.height(d, d.x + Drive.REAR) + Drive.height(d, d.x + Drive.FRONT)) / 2; if (d.y >= g && f.t > 100) { d.fly = null; d.landed = 1; d.noCorner = 0; s.letterbox(false); d.air = 1; d.vy = Math.max(2, f.vy + 1); d.y = g - 1; d.col = 'yellow'; for (let i = 0; i < 6; i++) d.blobs.push([d.x + 200 + i * 170, R6 - 60 - (i % 2) * 90, 170, KEY[i % 3], 'splash']); }
      } };
  }

  Chapters.add(4, { title: 'Лес', song: 'forest', art: ['ch4.*', 'cloud', 'uaz.crew0', 'scene.drive', 'scene.map', 'nik.run', 'nik.push', 'nik.crouch', 'nik.think', 'sloth.sleep', 'sloth.eye', 'nik.scared', 'anya.idle', 'anya.mug', 'anya.sip'], pages: [p41, p42, p43, p44, p45, p46] });
})();
