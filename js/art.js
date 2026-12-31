// Картинки: ленивое объявление, печь по шагам в загрузке, анимации из листов SHEETS.
//   Art.add('ch1.sky', () => Sketch.art(холст, {…}))   Art.get(имя) → Art   Art.anim(имя, t) → кадр   Art.run(имя, путь) → кадр бега по пройденному пути
//   Art.sheet('имя', { sheet, frames, fps, scale, boil, halo })   Art.bake(имена, onStep)   Art.steps(имена) → шаги загрузки   Art.drop('ch1.')
// Имена листов: 'cat' (первая анимация), 'cat.blue.walk' (анимация), 'cat.walk3' (кадр), 'items.book'. Все герои без flip смотрят ВПРАВО.
// Лист 'coat' (Аня в шубе) отвечает на имя 'anyacoat': 'coat' и 'coat.*' — всегда предмет, шуба на вешалке.
// Art.frame('book.red', i) — кадр по номеру: у предметов это позы (замах, удар, отскок).
// Набор для Art.bake: 'dog' берёт всё семейство 'dog' и 'dog.*', 'ch1.*' — всё с этой приставкой.
const Art = (() => {
  const defs = new Map(), baked = new Map(), sheets = {}, anims = new Map(), missed = new Set(), NAME = { coat: 'anyacoat' }, LEFT = { prof: 1, chief: 1, deputy: 1, alina: 1, sloth: 1 }, S = () => typeof SHEETS === 'undefined' ? {} : SHEETS;
  const COLORED = /\.(blue|red|yellow)(\.|\d|$)/;
  // Листы — картинки base64: портить холст им нечем
  function load() {
    const all = S(), names = Object.keys(all).filter(k => all[k] && all[k].png);
    return Promise.all(names.map(k => new Promise((ok, bad) => { const im = new Image(); im.onload = () => { sheets[k] = im; ok(); }; im.onerror = () => bad(new Error('лист ' + k)); im.src = all[k].png.startsWith('data:') ? all[k].png : 'data:image/png;base64,' + all[k].png; }))).then(() => {
      for (const k of names) { if (k === 'faces') continue; const sh = all[k], n = NAME[k] || k;
        for (const f in sh.frames) if (!defs.has(n + '.' + f)) defs.set(n + '.' + f, () => cut(k, f));
        for (const a in sh.anims || {}) { const id = a === k ? n : n + '.' + (a.startsWith(k + '.') ? a.slice(k.length + 1) : a); if (!anims.has(id)) anims.set(id, { ids: sh.anims[a].frames.map(f => n + '.' + f), fps: sh.anims[a].fps || 6, stride: sh.anims[a].stride || 0 }); }
        if (!anims.has(n)) anims.set(n, { ids: [n + '.' + Object.keys(sh.frames)[0]], fps: 1, stride: 0 }); }
    });
  }
  // Кадр листа → холст только с рисунком (область b) и полем под белую кромку
  function crop(k, f, pad = 4) {
    const sh = S()[k], q = sh.frames[f], [cw, ch] = sh.cell, cols = sh.cols || Math.floor(sheets[k].width / cw), [bx, by, bw, bh] = q.b || [0, 0, cw, ch], t = Sketch.mk(bw + pad * 2, bh + pad * 2), g = t.getContext('2d', { willReadFrequently: true }), flip = LEFT[k];
    g.imageSmoothingEnabled = false; if (flip) { g.translate(t.width, 0); g.scale(-1, 1); } g.drawImage(sheets[k], q.i % cols * cw + bx, Math.floor(q.i / cols) * ch + by, bw, bh, pad, pad, bw, bh);
    const ax = q.ax - bx + pad; return { col: t, ax: flip ? t.width - ax : ax, ay: q.ay - by + pad, tip: q.tip && [flip ? -q.tip[0] : q.tip[0], q.tip[1]] };
  }
  // Светлый ореол под готовым кадром: Аня не теряется на сером. Печём один раз
  function rim(t, r = 2.5) { const q = Sketch.mk(t.width, t.height), u = q.getContext('2d'); for (let i = 0; i < 12; i++) u.drawImage(t, Math.cos(i * Math.PI / 6) * r, Math.sin(i * Math.PI / 6) * r); u.globalCompositeOperation = 'source-in'; u.fillStyle = '#fffdf6'; u.fillRect(0, 0, t.width, t.height); const g = t.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; g.drawImage(q, 0, 0); g.restore(); return t; }
  // Серая бледная копия кадра: раненая Аня в шубе
  function pale(t) { const q = Sketch.mk(t.width, t.height), g = q.getContext('2d'); g.drawImage(t, 0, 0); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, t.width, t.height); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(255,253,246,.42)'; g.fillRect(0, 0, t.width, t.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(t, 0, 0); return q; }
  function cut(k, f, o = {}) {
    const q = crop(k, f), px = 2 / (o.scale || S()[k].frames[f].k || 1), flat = o.ink === 0 || o.ink === undefined && (COLORED.test('.' + f) || k === 'coat' || k === 'anya'), opt = { px, ax: q.ax / px, ay: q.ay / px, boil: o.boil || 1, halo: o.halo ?? 2, seed: S()[k].frames[f].i + 3, hatch: .8 };
    if (flat && (k === 'anya' || k === 'coat')) rim(q.col);
    return flat ? { w: q.col.width / px, h: q.col.height / px, ax: opt.ax, ay: opt.ay, col: q.col, ink: [], ...(k === 'coat' ? { pale: pale(q.col) } : k === 'anya' ? { id: 'anya.' + f } : {}) } : Sketch.art(q.col, opt); // цветные варианты карандаша не требуют
  }
  function add(id, f) { defs.set(id, f); baked.delete(id); }
  function sheet(id, o = {}) { // своя анимация из листа: масштаб, дрожь
    const k = o.sheet || id.split('.')[0], fr = o.frames || Object.keys(S()[k].frames); fr.forEach((f, i) => add(id + '#' + i, () => cut(k, f, { ink: 1, ...o }))); anims.set(id, { ids: fr.map((f, i) => id + '#' + i), fps: o.fps || 6, stride: o.stride || 0 });
  }
  function pink(id) { const t = Sketch.mk(80, 80), g = t.getContext('2d'); g.fillStyle = '#ff5fb0'; g.fillRect(0, 0, 80, 80); g.fillStyle = '#fff'; g.font = '700 13px sans-serif'; id.split('.').forEach((w, i) => g.fillText(w, 4, 18 + i * 16)); return { w: 40, h: 40, ax: 20, ay: 40, col: t, ink: [] }; }
  // Нет цветного варианта: перекрашиваем набросок сами и предупреждаем
  function guess(id) {
    const m = /^(.+?)\.(blue|red|yellow)/.exec(id); if (!m || !has(m[1])) return null; console.warn('нет картинки ' + id + ', перекрашиваю ' + m[1]);
    const a = get(m[1]), t = Sketch.mk(a.col.width, a.col.height), g = t.getContext('2d'); g.drawImage(a.col, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .5; g.fillStyle = { blue: '#3f86e0', red: '#ea4860', yellow: '#ffc53a' }[m[2]]; g.fillRect(0, 0, t.width, t.height); return { ...a, col: t, ink: [] };
  }
  const has = id => baked.has(id) || defs.has(id) || anims.has(id);
  function get(id) {
    let a = baked.get(id); if (a) return a; const f = defs.get(id);
    if (f) a = f(); else if (anims.has(id)) return get(anims.get(id).ids[0]); else { a = guess(id); if (!a) { if (!missed.has(id)) { missed.add(id); console.error('нет картинки: ' + id); } a = pink(id); } }
    baked.set(id, a); return a;
  }
  function anim(id, t = 0) {
    const a = anims.get(id); if (a) return get(a.ids[Math.floor(Math.max(0, t) * a.fps / 60) % a.ids.length]);
    return frameOf(id, Math.max(0, t) / 8);
  }
  function run(id, way) { const a = anims.get(id); if (!a) return get(id); const n = a.ids.length; return get(a.ids[((Math.floor(way / (a.stride || 40) * n) % n) + n) % n]); }
  const count = id => { if (anims.has(id)) return anims.get(id).ids.length; let n = 0; while (defs.has(id + '.' + n)) n++; return n || 1; };
  function frameOf(id, i = 0) { const n = count(id), a = anims.get(id); i = ((Math.floor(i) % n) + n) % n; return get(a ? a.ids[i] : defs.has(id + '.' + i) ? id + '.' + i : id); }
  function expand(ids) {
    const out = new Set(); for (const q of ids) { const p = q.endsWith('*') ? q.slice(0, -1) : q + '.'; if (defs.has(q)) out.add(q); if (anims.has(q)) for (const f of anims.get(q).ids) out.add(f); for (const k of defs.keys()) if (k.startsWith(p) || !q.endsWith('*') && k.startsWith(q + '#')) out.add(k); if (!q.endsWith('*') && !has(q) && ![...out].some(k => k.startsWith(p))) out.add(q); }
    return [...out].filter(k => !baked.has(k));
  }
  const steps = ids => expand(ids).map(id => () => { get(id); });
  function bake(ids, onStep) { const L = steps(ids); L.forEach((f, i) => { f(); if (onStep) onStep(i + 1, L.length); }); }
  function drop(prefix) { for (const k of [...baked.keys()]) if (k.startsWith(prefix)) baked.delete(k); }
  // Портрет 56×56: окно с лицом из клетки листа faces
  function face(g, id, x, y) { const sh = S().faces, q = sh && sheets.faces && sh.frames[id]; if (!q) return false; const [cw, ch] = sh.cell, cols = sh.cols, [wx, wy] = q.win || [18, 2]; g.drawImage(sheets.faces, q.i % cols * cw + wx, Math.floor(q.i / cols) * ch + wy, 56, 56, x, y, 56, 56); return true; }
  const size = () => { let n = 0; for (const a of baked.values()) n += a.col.width * a.col.height + a.ink.reduce((m, q) => m + q.width * q.height, 0); return n; };
  return { load, add, sheet, get, has, anim, run, frame: frameOf, count, bake, steps, drop, face, crop, rim, size };
})();
