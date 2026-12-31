// Ядро: холст 480×270 (буфер вдвое плотнее), ввод, сцены и переворот листа, загрузка по шагам, текст, главный цикл.
//
// Сцена — { id, enter(...a), update(), draw(), leave?(), pausable?, music? }.
//   goto(scene, ...a) — перелистнуть на сцену. enter может вернуть массив шагов загрузки: ядро выполнит их под карандашной полосой.
//   held[k], hit[k] — кнопки l r u d blue red yellow j ok esc; hit живёт один тик.
//   rng(), seed(n) — случайность в логике. Math.random и часы не использовать.
//   Core.setPause(), Core.resume(), Core.paused — пауза.
const VW = 480, VH = 270, DT = 1 / 60, cv = document.getElementById('game'), c = cv.getContext('2d');
cv.width = VW * 2; cv.height = VH * 2;
let scene = null, frame = 0;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, near = (v, to, by) => v < to ? Math.min(to, v + by) : Math.max(to, v - by);
const { rng, seed } = (() => { let s = 12345; return { seed: n => { s = (Math.abs(Math.floor(n)) % 2147483646) + 1; }, rng: () => (s = s * 16807 % 2147483647) / 2147483647 }; })();

// Safari до 16 не знает roundRect
for (const C of [CanvasRenderingContext2D, window.Path2D]) if (C && !C.prototype.roundRect) C.prototype.roundRect = function (x, y, w, h, r = 0) {
  if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } const R = (Array.isArray(r) ? r : [r]).map(Number), q = [R[0], R[1] ?? R[0], R[2] ?? R[0], R[3] ?? R[1] ?? R[0]], k = Math.min(1, w / Math.max(q[0] + q[1], q[2] + q[3], 1e-6), h / Math.max(q[0] + q[3], q[1] + q[2], 1e-6)), [a, b, d, e] = q.map(v => v * k);
  this.moveTo(x + a, y); this.lineTo(x + w - b, y); this.arcTo(x + w, y, x + w, y + b, b); this.lineTo(x + w, y + h - d); this.arcTo(x + w, y + h, x + w - d, y + h, d); this.lineTo(x + e, y + h); this.arcTo(x, y + h, x, y + h - e, e); this.lineTo(x, y + a); this.arcTo(x, y, x + a, y, a); this.closePath();
};

// --- Текст и бумага ---
// (x, y) — верх строки. o: size, align, face, line (обводка), lw, shadow, wave, alpha
function text(g, s, x, y, col = '#2c2838', o = {}) {
  s = String(s); const size = o.size || 14, w = o.align ? Type.width(s, size, o.face) : 0;
  x = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x; y += size * .82;
  g.save(); g.font = Type.font(size, o.face); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  const put = f => { if (o.wave === undefined) return f(s, x, y); let u = x; for (let i = 0; i < s.length; i++) { f(s[i], u, y + Math.sin(o.wave + i * .6) * size * .12); u += Type.width(s[i], size, o.face); } };
  if (o.shadow) { g.fillStyle = o.shadow; put((q, a, b) => g.fillText(q, a + size * .07, b + size * .09)); }
  if (o.line) { g.strokeStyle = o.line; g.lineWidth = o.lw || Math.max(2.5, size * .24); put((q, a, b) => g.strokeText(q, a, b)); }
  g.fillStyle = col; put((q, a, b) => g.fillText(q, a, b)); g.restore();
}
function wrap(s, w, size = 14, face) { // ширина в единицах
  const out = []; for (const part of String(s).split('\n')) { let l = ''; for (const q of part.split(' ')) { const n = l ? l + ' ' + q : q; if (l && Type.width(n, size, face) > w) { out.push(l); l = q; } else l = n; } out.push(l); } return out;
}
// Лист бумаги с карандашной рамкой: две линии чуть разной кривизны
function panel(g, x, y, w, h, o = {}) {
  g.save(); g.fillStyle = 'rgba(40,34,56,.22)'; g.fillRect(x + 2, y + 3, w, h); g.fillStyle = o.fill || '#fffdf4'; g.fillRect(x, y, w, h); g.strokeStyle = o.line || '#3a3648'; g.lineWidth = 1.5; g.lineJoin = 'round';
  for (const k of [0, 1]) { const d = q => Math.sin(q * 12.9 + x * .7 + y * .3 + k * 5) * .9 + k * .6; g.globalAlpha = k ? .35 : 1; g.beginPath(); g.moveTo(x + d(1), y + d(2)); g.quadraticCurveTo(x + w / 2, y + d(3) * 1.4, x + w + d(4), y + d(5)); g.quadraticCurveTo(x + w + d(6) * 1.2, y + h / 2, x + w + d(7), y + h + d(8)); g.quadraticCurveTo(x + w / 2, y + h + d(9) * 1.4, x + d(10), y + h + d(11)); g.quadraticCurveTo(x + d(12) * 1.2, y + h / 2, x + d(1), y + d(2)); g.stroke(); }
  g.restore();
}

// --- Ввод ---
const held = {}, hit = {};
function press(k) { if (!held[k]) hit[k] = 1; held[k] = 1; if (typeof Sound !== 'undefined') Sound.init(); }
function release(k) { held[k] = 0; }
function releaseAll() { for (const k in held) held[k] = 0; for (const k in hit) delete hit[k]; }
function keyName(k) { const d = Core.device; return (d === 'touch' ? { ok: 'тап', esc: 'II' } : d === 'pad' ? { blue: 'X', red: 'B', yellow: 'Y', j: 'A', ok: 'A', esc: 'Menu' } : { blue: 'Z', red: 'X', yellow: 'C', j: 'Пробел', ok: 'Enter', esc: 'Esc' })[k] || ''; }

const Core = (() => {
  const TOUCH = matchMedia('(pointer:coarse)').matches || /[?&]touch/.test(location.search), FLIP = 24;
  let paused = false, under = '', load = null, loadN = 0, flip = 0, turn = null, device = TOUCH ? 'touch' : 'keys';
  const snap = document.createElement('canvas'); snap.width = cv.width; snap.height = cv.height; const sg = snap.getContext('2d'); let snapped = false, loadAge = 0;
  const snd = f => { if (typeof Sound !== 'undefined') f(Sound); };

  // Клавиши по e.code: русская раскладка не мешает
  const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', KeyZ: 'blue', KeyJ: 'blue', KeyX: 'red', KeyK: 'red', KeyC: 'yellow', KeyL: 'yellow', Space: 'j', Enter: 'ok', NumpadEnter: 'ok', Escape: 'esc', KeyP: 'esc' }, down = {};
  // Нет e.code (экранные клавиатуры, пульты): разбираем саму букву, русскую тоже
  const CHAR = { arrowleft: 'l', arrowright: 'r', arrowup: 'u', arrowdown: 'd', ' ': 'j', spacebar: 'j', enter: 'ok', escape: 'esc', esc: 'esc' }; for (const [q, k] of Object.entries({ 'aф': 'l', 'dв': 'r', 'wц': 'u', 'sы': 'd', 'zяjо': 'blue', 'xчkл': 'red', 'cсlд': 'yellow', 'pз': 'esc' })) for (const a of q) CHAR[a] = k;
  const code = e => e.code && e.code !== 'Unidentified' ? e.code : '?' + String(e.key || '').toLowerCase(), keyOf = q => q[0] === '?' ? CHAR[q.slice(1)] : KEY[q];
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const q = code(e), k = keyOf(q); if (!k) return; away = false; e.preventDefault(); if (e.repeat) return; device = 'keys'; down[q] = k; press(k); });
  addEventListener('keyup', e => { if (/^(Meta|OS)/.test(e.code)) { for (const q in down) delete down[q]; releaseAll(); return; } const u = code(e), k = down[u]; delete down[u]; if (k && !Object.values(down).includes(k)) release(k); }); // две клавиши одной кнопки: отпускаем с последней
  let away = false, backAt = 0, late = false; // away — окно без фокуса; late — ушли во время загрузки: пауза, как только страница готова
  const lost = () => { away = true; for (const q in down) delete down[q]; releaseAll(); if (load || turn) late = true; else setPause(); }, home = () => { late = false; if (away) { away = false; backAt = performance.now(); } };
  addEventListener('blur', lost); addEventListener('focus', home);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { lost(); snd(s => s.pause()); } else { home(); snd(s => s.resume()); } });
  for (const n of ['pointerup', 'touchend']) addEventListener(n, () => snd(s => s.init())); // iOS разрешает звук только на отпускании

  // Сенсор: кнопки data-k и крестовина, по которой палец может скользить
  if (TOUCH) document.body.classList.add('touch');
  for (const b of document.querySelectorAll('button[data-k]')) {
    const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); device = 'touch'; try { b.setPointerCapture(e.pointerId); } catch (x) { /* синтетическое событие */ } b.classList.add('on'); press(k); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { b.classList.remove('on'); release(k); });
  }
  const dp = document.getElementById('dpad');
  if (dp) {
    let id = null; const set = (x, y) => { const m = Math.hypot(x, y), on = m > .22, a = Math.abs(y) / (m || 1), v = { l: on && x < 0 && a < .88, r: on && x > 0 && a < .88, u: on && y < 0 && a > .5, d: on && y > 0 && a > .5 }; for (const k in v) { if (v[k]) { if (!held[k]) press(k); } else release(k); dp.classList.toggle('on-' + k, !!v[k]); } };
    const mv = e => { if (e.pointerId !== id) return; const b = dp.getBoundingClientRect(); set((e.clientX - b.left - b.width / 2) / (b.width / 2), (e.clientY - b.top - b.height / 2) / (b.height / 2)); };
    dp.addEventListener('pointerdown', e => { e.preventDefault(); device = 'touch'; id = e.pointerId; try { dp.setPointerCapture(id); } catch (x) { /* синтетическое событие */ } mv(e); }); dp.addEventListener('pointermove', mv);
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) dp.addEventListener(n, e => { if (e.pointerId === id) { id = null; set(0, 0); } }); addEventListener('resize', () => { id = null; set(0, 0); releaseAll(); });
  }
  cv.addEventListener('pointerdown', e => { if (away || performance.now() - backAt < 350) { away = false; backAt = -1e4; if (paused) return; } /* этим щелчком вернулись в окно */ const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * VW, y = (e.clientY - b.top) / b.height * VH, to = paused ? P() : !Talk.on && scene; if (to && to.tap && to.tap(x, y)) return; hit.ok = 1; });

  const was = [];
  function gamepads() { // ключ — номер геймпада: исчез с нажатым — отпускаем всё, что он держал
    const g = navigator.getGamepads ? [...navigator.getGamepads()].map((q, n) => q && q.connected !== false ? [q, q.index ?? n] : null).filter(Boolean) : [];
    for (const i in was) if (was[i] && !g.some(q => q[1] === +i)) { for (const k in was[i]) if (was[i][k]) release(k); was[i] = null; }
    g.forEach(([q, i]) => {
      const b = n => !!(q.buttons[n] && q.buttons[n].pressed), ax = q.axes || [], m = { l: b(14) || ax[0] < -.4, r: b(15) || ax[0] > .4, u: b(12) || ax[1] < -.4, d: b(13) || ax[1] > .4, blue: b(2), red: b(1), yellow: b(3), j: b(0), esc: b(9) };
      if (!was[i]) { was[i] = m; return; } // только что подключён: залипшие оси не ввод
      for (const k in m) { if (m[k] && !was[i][k]) { device = 'pad'; press(k); } if (!m[k] && was[i][k]) release(k); } was[i] = m;
    });
  }

  // --- Экран: целый масштаб, если теряем меньше 13 % ---
  function fit() {
    const d = window.devicePixelRatio || 1, wide = innerWidth > innerHeight, W = Math.max(240, innerWidth) * d, H = (TOUCH && !wide ? innerHeight * .56 : innerHeight) * d;
    let s = Math.min(W / VW, H / VH); if (Math.floor(s) / s > (d >= 2 ? .985 : .87)) s = Math.floor(s); cv.style.width = VW * s / d + 'px'; cv.style.height = VH * s / d + 'px';
  }
  addEventListener('resize', fit); fit();

  // --- Пауза ---
  const hush = on => snd(s => s.setVolume({ music: on ? 0 : Save.opt.music })); // в паузе молчит музыка, а щелчки меню и ползунки слышны
  function setPause() { if (paused || load || turn || !scene || !scene.pausable) return; paused = true; releaseAll(); hush(true); if (typeof Pause !== 'undefined' && Pause.open) Pause.open(); }
  function resume() { if (!paused) return; paused = false; releaseAll(); hush(false); }
  const plain = { // пока нет menu.js
    update() { if (hit.esc || hit.ok || hit.j) resume(); }, draw(g) { g.fillStyle = 'rgba(40,36,56,.45)'; g.fillRect(0, 0, VW, VH); panel(g, 160, 100, 160, 64); text(g, 'Пауза', 240, 110, '#2c2838', { size: 24, face: 'russo', align: 'center' }); text(g, keyName('esc') + ': дальше', 240, 142, '#7a7488', { size: 12, align: 'center' }); },
  };
  const P = () => typeof Pause !== 'undefined' && Pause.update ? Pause : plain;

  // --- Переворот листа. Старый кадр снимаем с экрана, под ним уже новая сцена ---
  function flipNow(f) { if (!turn) { sg.drawImage(cv, 0, 0); snapped = true; } turn = f || (() => {}); }
  function drawFlip(k) {
    const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, lean = 46 * Math.sin(e * Math.PI), x = VW + 60 - (VW + 170) * e, w = Math.min(150, (VW + 60 - x) * .55) * (1 - e * .3); // x — сгиб
    c.save(); c.beginPath(); c.moveTo(-1, 0); c.lineTo(x + lean, 0); c.lineTo(x - lean, VH); c.lineTo(-1, VH); c.closePath(); c.clip(); c.drawImage(snap, 0, 0, VW, VH); c.restore();
    const g = c.createLinearGradient(x, 0, x + w + 50, 0); g.addColorStop(0, 'rgba(40,34,56,.3)'); g.addColorStop(w / (w + 50), 'rgba(40,34,56,.26)'); g.addColorStop(1, 'rgba(40,34,56,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x + lean, 0); c.lineTo(x + lean + w + 50, 0); c.lineTo(x - lean + w + 40, VH); c.lineTo(x - lean, VH); c.fill();
    if (w > 1) { const q = c.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, '#cfc7b4'); q.addColorStop(.2, '#fffdf4'); q.addColorStop(.75, '#f3eddd'); q.addColorStop(1, '#ddd5c3'); c.fillStyle = q; c.beginPath(); c.moveTo(x + lean, 0); c.quadraticCurveTo(x + lean + w * .6, -4, x + lean + w, 14 * Math.sin(e * 3)); c.lineTo(x - lean + w * .82, VH); c.lineTo(x - lean, VH); c.closePath(); c.fill(); c.strokeStyle = 'rgba(60,54,72,.4)'; c.lineWidth = 1; c.stroke(); }
  }
  function drawLoad() { // карандаш чертит линию
    const k = load ? 1 - load.length / loadN : 1; c.fillStyle = Sketch.PAPER; c.fillRect(0, 0, VW, VH); const x0 = 130, x1 = 130 + 220 * k, y = q => 150 + Math.sin(q * .11) * 2.2 + Math.sin(q * .037) * 3; c.lineCap = 'round';
    c.strokeStyle = 'rgba(52,52,66,.16)'; c.lineWidth = 1; c.beginPath(); for (let x = x0; x <= 350; x += 4) c.lineTo(x, y(x)); c.stroke(); c.strokeStyle = Sketch.LEAD; c.lineWidth = 2; c.beginPath(); for (let x = x0; x <= x1; x += 3) c.lineTo(x, y(x)); c.stroke();
    c.save(); c.translate(x1, y(x1)); c.rotate(-.9); c.fillStyle = '#f0c890'; c.beginPath(); c.moveTo(0, 0); c.lineTo(12, -5); c.lineTo(12, 5); c.fill(); c.fillStyle = '#34343f'; c.beginPath(); c.moveTo(0, 0); c.lineTo(5, -2.1); c.lineTo(5, 2.1); c.fill(); c.fillStyle = '#f0b429'; c.fillRect(12, -5, 42, 10); c.fillStyle = '#d98f18'; c.fillRect(12, 1.5, 42, 3.5); c.fillStyle = '#e8637a'; c.fillRect(56, -5, 8, 10); c.fillStyle = '#b9bcc8'; c.fillRect(53, -5, 4, 10); c.restore();
    text(c, 'Рисуем…', 240, 176, '#6a6678', { size: 13, align: 'center' });
  }

  function go(s, a) { if (load) return; flipNow(() => enter(s, a)); }
  function enter(s, a) { if (scene && scene.leave) scene.leave(); Talk.clear(); if (paused) resume(); scene = s; const st = s.enter ? s.enter(...a) : null; if (Array.isArray(st) && st.length) { load = st; loadN = st.length; window.__ready = false; } else begin(); }
  function begin() { load = null; for (const k in hit) delete hit[k]; const m = scene.music, n = typeof m === 'function' ? m.call(scene) : m; if (n) snd(s => s.play(n)); if (snapped) flip = FLIP; window.__ready = true; if (late) { late = false; setPause(); } }
  function loadStep() { try { load.shift()(); } catch (e) { console.error('загрузка: ' + (e.stack || e)); } if (!load.length) begin(); }

  // --- Цикл ---
  function tickOnce() {
    if (load) { loadStep(); return; }
    frame++; gamepads();
    if (turn) { const f = turn; turn = null; f(); if (load) return; if (snapped) flip = FLIP; if (late) { late = false; setPause(); } }
    if (flip > 0 && --flip === 0) snapped = false;
    if (paused) P().update(); else if (flip > FLIP * .45) { /* лист ещё закрывает сцену */ }
    else if (hit.esc && scene.pausable) setPause(); else if (Talk.on) { Talk.update(); if (scene.hear) scene.hear(); } else scene.update();
    if (!paused) Paint.step(); for (const k in hit) delete hit[k];
  }
  function renderOnce() {
    c.setTransform(2, 0, 0, 2, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = false;
    if (load) { if (snapped && loadAge++ < 10) c.drawImage(snap, 0, 0, VW, VH); else drawLoad(); return; } loadAge = 0; if (!scene) return; c.save(); scene.draw(); c.restore(); Talk.draw(c); if (flip > 0) drawFlip(1 - flip / FLIP); if (paused) P().draw(c); if (TOUCH) veil();
  }
  // Аня под крестовиной или кнопкой — та становится прозрачнее
  let rects = null, veilN = 0; const PADS = TOUCH ? [...document.querySelectorAll('#dpad, #pad button')] : []; addEventListener('resize', () => { rects = null; });
  function veil() {
    if (veilN++ % 6) return; if (!rects || veilN % 120 === 1) { const b = cv.getBoundingClientRect(); rects = { b, L: PADS.map(p => p.getBoundingClientRect()) }; } const s = !paused && scene && scene.s, b = rects.b, k = b.width / VW, x = s && s.hero ? b.left + (Anya.x - s.cam) * k : -999, y = s ? b.top + (Anya.y - s.camY) * k : 0;
    const on = rects.L.map(r => x + 16 * k > r.left && x - 16 * k < r.right && y > r.top && y - 62 * k < r.bottom ? 1 : 0), key = on.join(''); if (key !== under) { under = key; PADS.forEach((p, i) => p.classList.toggle('under', !!on[i])); }
  }
  // 60 тиков в секунду на любом экране; рисуем каждый пришедший кадр, в котором что-то изменилось
  let last = 0, acc = 0, avg = 16.7;
  function loop(t) {
    requestAnimationFrame(loop); let d = Math.min(120, t - last || 16.7); last = t; if (document.hidden) return;
    if (load) { const a = performance.now(); do loadStep(); while (load && performance.now() - a < 12); acc = 0; avg = 16.7; render(); return; }
    avg = lerp(avg, d, .05); if (Math.abs(avg - 16.667) < .3) d = 16.667 * Math.max(1, Math.round(d / 16.667)); // экран 60 Гц: ровно тик на кадр, без дрожи
    acc = Math.min(125, acc + d); let n = 0; while (acc >= 16.66) { tick(); acc -= 16.667; n++; } if (n) render();
  }
  function start(first, ...a) {
    window.__ready = false;
    Promise.all([Type.load(), Art.load()]).catch(e => console.error('картинки: ' + e)).then(() => { enter(first, a); if (!window.__manual) requestAnimationFrame(loop); });
  }
  return { get paused() { return paused; }, get loading() { return !!load; }, get flipping() { return flip > 0 || !!turn; }, get device() { return device; }, touch: TOUCH, setPause, resume, flipNow, go, tick: tickOnce, render: renderOnce, start, fit };
})();
function goto(s, ...a) { Core.go(s, a); }
function tick() { Core.tick(); }     // ровно 1/60 с логики
function render() { Core.render(); } // только рисует
function boot(first, ...a) { Core.start(first, ...a); }
window.__state = () => ({ scene: scene && scene.id, ...(scene && scene.state ? scene.state() : {}), talk: Talk.on, paused: Core.paused });
