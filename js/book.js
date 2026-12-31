// Книга: день Ани в красках игрока. Обложка → 5 разворотов → последняя строка карандашом → Кот → письмо → сохранить картинками.
// Снаружи: Book.open(then), Book.text(глава), Book.cover(), Book.layout(глава), Book.thumb(глава). Book.kit — общие мелочи для menu.js.
// Координаты в игровых единицах (480×270). Рисунки берём из Art (предметы) и SHEETS (герои), указатель и спагетти рисуем сами.
const Book = (() => {
  const S = 2, TAU = Math.PI * 2, mk = Sketch.mk, INK = '#33313f', PAGE = '#f7f3e9', DAYS = ['blue', 'red', 'yellow'];
  const COL = { blue: ['#1f5fc4', '#4f94e8', '#bcd9fa'], red: ['#b8283e', '#ea5468', '#fbc4c8'], yellow: ['#c97f0e', '#f8c02e', '#ffe9a0'] };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v, ease = t => t * t * (3 - 2 * t);
  const canvas = (w, h, f, k = S) => { const q = mk(w * k, h * k), g = q.getContext('2d'); g.scale(k, k); f && f(g); return q; };

  // ───── Слова: гладкий шрифт из font.js, y — базовая линия ─────
  const width = (s, size, f) => Type.width(s, size, f);
  function T(g, s, x, y, o = {}) { g.save(); g.font = Type.font(o.size || 14, o.font); g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic'; if (o.a != null) g.globalAlpha *= o.a; if (o.line) { g.strokeStyle = o.line; g.lineWidth = o.lw || 4; g.lineJoin = 'round'; g.strokeText(s, x, y); } g.fillStyle = o.col || INK; g.fillText(s, x, y); g.restore(); }
  // Короткие слова не висят в конце строки: приклеиваем к следующему
  const glue = s => s.replace(/(^|[\s«])([а-яёА-ЯЁ]{1,2}) (?=\S)/g, '$1$2\u00a0').replace(/(^|[\s«\u00a0])([а-яёА-ЯЁ]{1,2}) (?=\S)/g, '$1$2\u00a0');
  function fold(s, size, W, f) { const out = []; let l = ''; for (const w of glue(s).split(' ')) { const n = l ? l + ' ' + w : w; if (l && width(n, size, f) > W) { out.push(l); l = w; } else l = n; } out.push(l); return out; }

  // ───── Почерк: однострочная азбука. Один набор букв, а руки разные: наклон, дрожь, ширина, нажим.
  // Буква = 'ширина|штрих;штрих', точка = 'x,y' (строчная высотой 10, заглавная 16, y вверх). Повтор точки = острый угол.
  const Hand = (() => {
    const G = {
      а: '10.4|8,8.4 5,10 1.7,8.6 .5,5 1.7,1.4 4.4,0 7,1.8 8.2,5;8.2,10 8.2,2 9.6,0', б: '10|8.2,16.6 3.6,14.4 1,10 .5,5 1.7,1.2 4.7,0 8,1.4 9,4.8 7.6,8.2 4.6,9.2 1.4,7', в: '8.8|1,0 1,10 1,10 4.8,10 6.8,8 5,5.6 1.2,5.3 1.2,5.3 5.6,5.2 7.8,2.8 5.8,0 1,0', г: '7.6|1,0 1,10 1,10 7,9.8', д: '10.4|8,8.4 5,10 1.7,8.6 .5,5 1.7,1.4 4.4,0 7,1.8 8.2,5;8.2,10 8.2,-3 5.4,-6 1.4,-4.6',
      е: '9.6|.9,5 8.2,5.6 7.4,8.8 4.6,10 1.6,8.6 .5,5 1.9,1.3 5,0 8.6,1.6', ж: '12|5.8,10 5.8,0;.6,10 5.4,5.2 .4,0;11,10 6.2,5.2 11.4,0', з: '8.6|.9,8.6 4,10 7,8.2 5.8,5.8 3,5.3 3,5.3 6.4,4.8 7.6,2.4 4.6,0 .5,1.4', и: '10.4|1,10 1,3 3,0 6,1.4 8,5;8,10 8,2 9.6,0', к: '8.8|1,10 1,0;7.6,10 1.3,4.8;2.8,6 8.2,0', л: '9.4|.2,.2 2.4,1.6 4,10 4,10 8,10 8,10 8,0', м: '11.6|.8,0 2,10 2,10 5.6,2 5.6,2 9.2,10 9.2,10 10.4,0', н: '9.6|1,10 1,0;8.2,10 8.2,0;1,5.2 8.2,5.2',
      о: '10|5.4,10 1.9,8.6 .5,5 1.7,1.4 4.7,0 8,1.4 9,5 7.8,8.6 4.6,10', п: '9.4|1,0 1,10 1,10 8,10 8,10 8,0', р: '9.8|1,10 1,-6;1,7.2 4.2,10 7.6,8.6 8.8,5 7.6,1.4 4.6,0 1.2,2', с: '8.8|8,8.2 5,10 1.7,8.6 .5,5 1.8,1.3 5,0 8.2,1.7', т: '9.4|4.7,10 4.7,0;.5,10 9,10', у: '9.2|1,10 4.8,1.8;8.6,10 4,-2.6 2.2,-5.4 .2,-5', ф: '12.6|6.2,14 6.2,-6;6.2,8.6 3.2,10 .9,7.8 .9,2.4 3.2,.2 6.2,1.6 9.2,.2 11.5,2.4 11.5,7.8 9.2,10 6.2,8.6', х: '9|1,10 8.2,0;8,10 .7,0',
      ц: '10.4|1,10 1,0 1,0 9.6,0 9.6,0 9.6,-3.2;8,10 8,0', ч: '9.4|1,10 1,7 2.8,4.8 8,5.4;8,10 8,0', ш: '12.8|1,10 1,0 1,0 11.2,0 11.2,0 11.2,10;6.1,10 6.1,0', щ: '14|1,10 1,0 1,0 12.8,0 12.8,0 12.8,-3.2;6.1,10 6.1,0;11.2,10 11.2,0', ъ: '9.6|.2,10 3,10 3,10 3,0 3,0 6.6,.1 8.6,3 6.6,5.9 3,5.6', ы: '11.4|1,10 1,0 1,0 4.4,.1 6.3,3 4.4,5.9 1,5.6;9.8,10 9.8,0', ь: '8.4|1,10 1,0 1,0 5,.1 7.2,3 5,5.9 1,5.6', э: '9.4|.9,8.4 4,10 7.4,8.6 8.6,5 7.3,1.4 4,0 .6,1.6;3,5.2 8.3,5.2', ю: '13.6|1,10 1,0;1,5.2 4.4,5.2;8.6,10 5.6,8.6 4.4,5 5.5,1.4 8.4,0 11.5,1.4 12.6,5 11.5,8.6 8.2,10', я: '9.6|8.2,0 8.2,10 8.2,10 4,10 1.3,8.6 1.3,6 4,4.7 8.2,4.7;4.8,4.7 .6,0',
      А: '12.6|.5,0 6.2,16 6.2,16 11.8,0;2.7,5.6 9.8,5.6', Б: '11|9,16 1,16 1,16 1,0 1,0 6.4,.1 9.7,4.4 6.6,8.9 1,8.7', В: '11|1,0 1,16 1,16 5.8,16 8.4,12.8 6,9 1.2,8.6 1.2,8.6 7,8.4 10,4.4 7,0 1,0', Г: '9.6|1,0 1,16 1,16 9,16', Д: '13.4|.3,-3 .3,0 .3,0 12.6,0 12.6,0 12.6,-3;2,0 4.6,16 4.6,16 10.6,16 10.6,16 10.6,0', Е: '10.4|9.2,16 1,16 1,16 1,0 1,0 9.4,0;1,8.4 8.2,8.4', Ж: '15|7.3,16 7.3,0;.6,16 6.8,8.4 .3,0;13.8,16 7.8,8.4 14.4,0', З: '11|.9,13.8 4.8,16 8.8,13.2 7.3,9.4 3.6,8.5 3.6,8.5 8.4,7.8 10,4 6.2,0 .4,2.2', И: '12|1,16 1,0 1,0 10.4,16 10.4,16 10.4,0', К: '10.8|1,16 1,0;9.6,16 1.3,7.4;3.6,9.4 10.2,0', Л: '12|.2,.2 3,2.6 4.6,16 4.6,16 10.6,16 10.6,16 10.6,0', М: '15.4|.8,0 2,16 2,16 7.6,4 7.6,4 13.2,16 13.2,16 14.4,0', Н: '11.8|1,16 1,0;10.4,16 10.4,0;1,8.3 10.4,8.3',
      О: '14.4|7.6,16 2.4,13.8 .5,8 2.3,2.3 7,0 11.8,2.3 13.6,8 11.7,13.8 6.4,16', П: '11.8|1,0 1,16 1,16 10.4,16 10.4,16 10.4,0', Р: '10.6|1,0 1,16 1,16 7,15.9 9.8,11.8 7,7.6 1,7.6', С: '12|11,13.4 7,16 2.3,13.8 .5,8 2.4,2.3 7,0 11.2,2.6', Т: '12|6.2,16 6.2,0;.5,16 12,16', У: '11|1,16 6,6.6;10.6,16 5.4,2.4 3,0 .7,.6', Ф: '15.6|7.6,17 7.6,-1;7.6,13.6 3.2,13.2 .7,8.6 3.2,4 7.6,3.6 12,4 14.5,8.6 12,13.2 7.6,13.6', Х: '11|1,16 10.2,0;10,16 .7,0', Ц: '13|1,16 1,0 1,0 12.2,0 12.2,0 12.2,-3.6;10.2,16 10.2,0', Ч: '11.6|1,16 1,11 3.4,8 10.2,8.8;10.2,16 10.2,0', Ш: '16|1,16 1,0 1,0 14.4,0 14.4,0 14.4,16;7.7,16 7.7,0', Щ: '17|1,16 1,0 1,0 16,0 16,0 16,-3.6;7.7,16 7.7,0;14.4,16 14.4,0', Ъ: '11.6|.2,16 3.2,16 3.2,16 3.2,0 3.2,0 7.6,.1 10.4,4.4 7.6,8.9 3.2,8.7', Ы: '14.4|1,16 1,0 1,0 5.4,.1 8.4,4.4 5.4,8.9 1,8.7;12.8,16 12.8,0', Ь: '10.4|1,16 1,0 1,0 6,.1 9.4,4.4 6,8.9 1,8.7', Э: '12.4|1,13.6 5,16 9.8,13.8 11.6,8 9.7,2.3 5,0 .6,2.6;4,8.3 11.3,8.3', Ю: '18.4|1,16 1,0;1,8.3 5.2,8.3;11.7,16 7,13.8 5.2,8 6.9,2.3 11.2,0 15.6,2.3 17.4,8 15.7,13.8 10.8,16', Я: '11.4|10,0 10,16 10,16 5,16 1.3,13.8 1.3,9.8 5,7.6 10,7.6;6,7.6 .6,0',
      '.': '4|1.6,.3 2.1,.1', ',': '4.4|2,.6 1.9,-1 .9,-2.8', '!': '4.6|2.2,16 1.9,4.6;1.8,.4 2.1,.2', '?': '9|1,13 4.4,16 7.8,13 6.6,9.6 4.2,7.4 4,4.6;3.9,.4 4.2,.2', '…': '12|1.6,.3 2.1,.1;5.4,.3 5.9,.1;9.2,.3 9.7,.1', ':': '4.4|1.8,8 2.2,7.8;1.8,.4 2.2,.2', ';': '4.4|1.8,8 2.2,7.8;2,.6 1.9,-1 .9,-2.8', '-': '7|1,5.4 6,5.6', '—': '13|1,5.4 12,5.8', '–': '10|1,5.4 9,5.7', '«': '10|4.6,9 1.2,5.4 1.2,5.4 4.4,1.8;8.4,9 5,5.4 5,5.4 8.2,1.8', '»': '10|1.4,9 4.8,5.4 4.8,5.4 1.6,1.8;5.2,9 8.6,5.4 8.6,5.4 5.4,1.8', '(': '5|4,17 1.4,11 1.4,5 4,-1.6', ')': '5|1,17 3.6,11 3.6,5 1,-1.6', '+': '10|5,10.4 5,1.6;.8,6 9.2,6',
      0: '11|5.8,16 1.9,13.4 .6,8 2,2.3 5.2,0 8.6,2.5 9.9,8 8.4,13.6 5,16', 1: '7|.8,11.4 4.6,16 4.6,16 4.6,0', 2: '10.4|.9,12.6 4.6,16 8.4,12.8 6.6,7.6 .8,0 .8,0 9.4,.1', 3: '10.2|.9,13.8 4.6,16 8.2,13 6.8,9.4 3.4,8.6 3.4,8.6 7.8,7.8 9.3,4 5.8,0 .5,2.2', 4: '10.6|7.4,0 7.4,16 7.4,16 .7,5 .7,5 9.7,5', 5: '10.2|8.6,16 2,16 2,16 1.4,9 1.4,9 5.6,10 9,6.2 7.4,1.4 4,0 .6,2', 6: '10.4|7.8,16 3,12 .7,6 2,1.4 5,0 8.4,1.6 9.4,5 7.6,8.6 4.6,9.2 1,6.4', 7: '9.6|.7,16 8.8,16 8.8,16 3.4,0', 8: '10.4|5.4,8.6 1.8,11.4 2.4,15 5.2,16 8,14.8 8.4,11.4 5,8.6 1.2,5 2,1 5.2,0 8.8,1.2 9.2,5 5.4,8.6', 9: '10.4|9.2,10 5.6,7 1.8,8.4 .8,11.6 2.4,15 5.4,16 8.6,14.4 9.4,10 7,3.6 2.6,0'
    }; G.й = G.и + ';2.2,14.4 4.4,12.8 6.8,14.4'; G.ё = G.е + ';2.8,13.6 3.1,13.3;6.4,13.6 6.7,13.3'; G.Й = G.И + ';3.2,20.4 5.6,18.6 8.2,20.4'; G.Ё = G.Е + ';3.4,19.8 3.7,19.4;7.2,19.8 7.5,19.4';
    // Почерки. s наклон, j дрожь, w ширина букв, b пляска строки, p нажим, col чернила, up только заглавные, gap просвет
    const HANDS = {
      anya: { s: .1, j: .35, w: .98, b: .35, p: 1.15, col: '#3b3b48', gap: 1 }, nik: { s: -.07, j: .6, w: 1.06, b: 1.1, p: 1.5, col: '#2456b8', gap: 1.1 }, alina: { s: .2, j: .25, w: 1.1, b: .4, p: 1.25, col: '#8a3a9a', gap: .9 },
      cat: { s: .02, j: 1.05, w: .92, b: 1.2, p: 1.9, col: '#5a4030', gap: 1.6 }, dog: { s: -.04, j: 1.2, w: 1.12, b: 2.2, p: 3, col: '#c25e1c', gap: 2, up: 1 }, prof: { s: .34, j: .08, w: .84, b: .1, p: 1.2, col: '#c0202c', gap: .9 },
      bust: { s: 0, j: .05, w: 1.12, b: 0, p: 1.6, col: '#6d7480', gap: 2.6, up: 1 }, deputy: { s: .16, j: .15, w: .88, b: .2, p: 1, col: '#1f6a4c', gap: .8 }, chief: { s: .28, j: .4, w: .95, b: .3, p: 2.3, col: '#8c1a34', gap: 1, up: 1 },
      clerk: { s: 0, j: .1, w: .8, b: .05, p: .95, col: '#41508a', gap: .8 }, sloth: { s: -.18, j: .5, w: 1.3, b: .8, p: 1.7, col: '#8a5a34', gap: 3.4, sink: 1 }, duck: { s: -.24, j: .9, w: .95, b: 1.4, p: 1.6, col: '#1b7f8c', gap: 1.2 }
    };
    const memo = {}, rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    function glyph(ch) {
      if (memo[ch]) return memo[ch]; const d = G[ch]; if (!d) return null; const [w, r] = d.split('|');
      const strokes = r.split(';').map(q => { const p = q.split(' ').map(v => v.split(',').map(Number)), runs = [[]]; p.forEach((a, i) => { const l = p[i - 1]; if (l && l[0] === a[0] && l[1] === a[1]) runs.push([a]); else runs[runs.length - 1].push(a); }); const out = [];
        for (const u of runs) { if (u.length < 3) { for (const a of u) out.push(a); continue; } for (let i = 0; i < u.length - 1; i++) { const a = u[i - 1] || u[i], b = u[i], e = u[i + 1], f = u[i + 2] || e; for (let k = 0; k < 5; k++) { const t = k / 5, m = v => .5 * (2 * b[v] + (e[v] - a[v]) * t + (2 * a[v] - 5 * b[v] + 4 * e[v] - f[v]) * t * t + (3 * b[v] - a[v] - 3 * e[v] + f[v]) * t * t * t); out.push([m(0), m(1)]); } } out.push(u[u.length - 1]); } return out; });
      return memo[ch] = { w: +w, strokes };
    }
    const has = s => [...s].every(ch => ch === ' ' || ch === '\u00a0' || G[ch] || G[ch.toUpperCase()]);
    // Ширина строки при высоте строчной буквы h
    function width(s, h, who = 'anya') { const H = HANDS[who], k = h / 10; let x = 0; for (let ch of s) { if (H.up) ch = ch.toUpperCase(); const q = glyph(ch); x += q ? q.w * H.w + H.gap : 6.5 * H.w + H.gap; } return x * k; }
    function wrap(s, h, W, who) { const out = []; for (const par of s.split('\n')) { let l = ''; for (const w of glue(par).split(' ')) { const n = l ? l + ' ' + w : w; if (l && width(n, h, who) > W) { out.push(l); l = w; } else l = n; } out.push(l); } return out; }
    // Строка в штрихи: [[x, y], …] от левого края базовой линии. Дрожь выводится из места буквы, поэтому буквы не прыгают
    function lay(s, h, who = 'anya', seed = 1) {
      const H = HANDS[who], k = h / 10, out = []; let x = 0, n = 0; const all = [...s].length;
      for (let ch of s) { n++; if (H.up) ch = ch.toUpperCase(); const q = glyph(ch), id = seed * 31 + n * 7, by = Math.sin(n * 1.7 + seed) * H.b * .5 + (rnd(id) - .5) * H.b - (H.sink ? Math.pow(n / all, 3) * 16 : 0), ks = 1 + (rnd(id + 3) - .5) * .06 * Math.min(2, H.j);
        if (q) q.strokes.forEach((st, si) => out.push(st.map(([a, b], i) => { const px = a * H.w * ks + (rnd(id + si * 5 + (i >> 1)) - .5) * H.j, py = b * ks + by + (rnd(id + 9 + si * 5 + (i >> 1)) - .5) * H.j; return [(x + px + py * H.s) * k, -py * k]; })));
        x += (q ? q.w * H.w : 6.5 * H.w) + H.gap; } return out;
    }
    // Рисует строку; len — сколько пути уже написано (для письма при игроке), возвращает { left, tip }
    function draw(g, s, x, y, h, who = 'anya', o = {}) {
      const H = HANDS[who], L = o.lay || lay(s, h, who, o.seed); g.save(); g.strokeStyle = o.col || H.col; g.lineWidth = Math.max(.7, H.p * h / 10 * (o.p || 1)); g.lineCap = g.lineJoin = 'round'; g.translate(x, y); if (o.rot) g.rotate(o.rot);
      let left = o.len ?? 1e9, tip = null; g.beginPath(); for (const st of L) { if (left <= 0) break; g.moveTo(st[0][0], st[0][1]); tip = st[0]; for (let i = 1; i < st.length; i++) { const d = Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]); if (d >= left) { const t = left / d; tip = [st[i - 1][0] + (st[i][0] - st[i - 1][0]) * t, st[i - 1][1] + (st[i][1] - st[i - 1][1]) * t]; g.lineTo(tip[0], tip[1]); left = 0; break; } left -= d; tip = st[i]; g.lineTo(tip[0], tip[1]); } } g.stroke(); g.restore(); return { left, tip: tip && [x + tip[0], y + tip[1]] };
    }
    const length = L => L.reduce((n, st) => { for (let i = 1; i < st.length; i++) n += Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]); return n + .01; }, 0);
    return { G, HANDS, has, width, wrap, lay, draw, length };
  })();

  // ───── Кляксы и бумага для меню, обложки, титров (без маски Paint) ─────
  function splat(g, x, y, r, c, seed = 1, sx = 1) {
    const C = COL[c] || c, sh = (R, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, f = 1 + .1 * Math.sin(a * 3 + seed) + .06 * Math.sin(a * 7 + seed * 3) + .05 * Math.sin(a * 11 + seed * 5); g.lineTo(x + Math.cos(a) * R * f * sx, y + Math.sin(a) * R * f); } g.fill(); for (let i = 0; i < 6; i++) { const a = rnd(seed + i) * TAU, l = 1.2 + rnd(seed + i + 9) * .4, q = r * (.04 + rnd(seed + i + 20) * .1) - (r - R) * .5; if (q > .3) { g.beginPath(); g.arc(x + Math.cos(a) * r * l * sx, y + Math.sin(a) * r * l, q, 0, TAU); g.fill(); } } };
    sh(r, C[0]); sh(r - Math.min(1.6, r * .12), C[1]); g.save(); g.globalAlpha *= .55; g.fillStyle = C[2]; g.beginPath(); g.ellipse(x - r * .3 * sx, y - r * .42, r * .3 * sx, r * .12, -.3, 0, TAU); g.fill(); g.restore();
  }
  // Мазок кистью под строкой, k 0..1 — сколько проведено
  function swipe(g, x, y, w, h, c, k = 1, seed = 3) {
    const C = COL[c]; g.save(); g.beginPath(); g.rect(x - 8, y - h, (w + 16) * k, h * 3); g.clip();
    for (const [d, col] of [[0, C[0]], [1.2, C[1]]]) { g.fillStyle = col; g.beginPath(); g.moveTo(x - 4 + d, y + h * .3); for (let i = 0; i <= 14; i++) g.lineTo(x + w * i / 14, y + d + (rnd(seed + i) - .5) * h * .12 + Math.sin(i * .7 + seed) * h * .04); g.lineTo(x + w + 5 - d, y + h * .35); g.lineTo(x + w + 1 - d, y + h * .55); g.lineTo(x + w + 4 - d, y + h * .8); for (let i = 14; i >= 0; i--) g.lineTo(x + w * i / 14, y + h - d + (rnd(seed + i + 40) - .5) * h * .12); g.lineTo(x - 6 + d, y + h * .7); g.closePath(); g.fill(); }
    g.globalAlpha = .35; g.strokeStyle = C[2]; g.lineWidth = .8; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(x + 4 + j * 6, y + h * (.22 + j * .17)); g.lineTo(x + w - 6 - j * 9, y + h * (.2 + j * .17)); g.stroke(); } g.restore();
  }
  // Лист бумаги с тенью и зерном
  function sheet(g, x, y, w, h, o = {}) { g.save(); if (o.rot) { g.translate(x + w / 2, y + h / 2); g.rotate(o.rot); x = -w / 2; y = -h / 2; } g.fillStyle = 'rgba(30,20,30,.28)'; g.beginPath(); g.roundRect(x + 1.5, y + 2.5, w, h, 3); g.fill(); g.fillStyle = o.col || PAGE; g.beginPath(); g.roundRect(x, y, w, h, 2.5); g.fill(); g.strokeStyle = 'rgba(70,60,80,.35)'; g.lineWidth = .7; g.stroke(); g.restore(); }
  function pencil(g, x, y, rot = .7, k = 1) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.lineJoin = 'round'; g.lineWidth = 1.4; g.strokeStyle = '#2e2230'; const P = (c, p) => { g.fillStyle = c; g.beginPath(); p.forEach(([a, b]) => g.lineTo(a, b)); g.closePath(); g.stroke(); g.fill(); }; P('#e9c79a', [[0, 0], [-4, -11], [4, -11]]); P('#f2b32e', [[-4, -11], [4, -11], [4, -54], [-4, -54]]); g.fillStyle = '#d48f18'; g.fillRect(1.4, -54, 2.6, 43); g.fillStyle = '#ffd76a'; g.fillRect(-3.4, -54, 1.6, 43); P('#b9bcc8', [[-4, -54], [4, -54], [4, -59], [-4, -59]]); P('#e57488', [[-4, -59], [4, -59], [3.4, -65], [-3.4, -65]]); g.fillStyle = '#3b3b48'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-1.4, -4); g.lineTo(1.4, -4); g.fill(); g.restore(); }

  // ───── Касания: ядро зовёт scene.tap(x, y), разбираем их в ближайшем тике ─────
  let tapAt = null; const onTap = (x, y) => { tapAt = { x, y }; return true; }, takeTap = () => { const t = tapAt; tapAt = null; return t; };
  const okHit = () => hit.ok || hit.j || hit.blue || hit.red || hit.yellow;
  const sfx = (n, ...a) => { try { Sound.sfx[n](...a); } catch (e) { /* без звука книга та же */ } }, music = (n, l) => { try { n ? Sound.play(n) : Sound.stop(); if (l) Sound.layers(l, 1); } catch (e) { /* без звука */ } };

  // ───── Герои из листов ─────
  // Кадр отдельным холстом: { c, ax, ay } в точках листа. Без flip все смотрят вправо
  function cut(k, f, flip) { const q = Art.crop(k, f, 3); if (!flip) return { c: q.col, ax: q.ax, ay: q.ay, tip: q.tip }; const t = mk(q.col.width, q.col.height), g = t.getContext('2d'); g.translate(t.width, 0); g.scale(-1, 1); g.drawImage(q.col, 0, 0); return { c: t, ax: t.width - q.ax, ay: q.ay }; }
  // Герой парой «цвет + карандаш». k — во сколько раз крупнее обычного
  function actor(sheetName, name, o = {}) { const q = cut(sheetName, name, o.flip), px = 2 / (o.k || 1); return Sketch.art(q.c, { px, ax: q.ax / px, ay: q.ay / px, halo: o.halo ?? 2, seed: 4, boil: o.boil || 1, hatch: .85 }); }
  // Только цвет, без карандаша
  function plain(sheetName, name, o = {}) { const q = cut(sheetName, name, o.flip), px = 2 / (o.k || 1); return { w: q.c.width / px, h: q.c.height / px, ax: q.ax / px, ay: q.ay / px, col: q.c, ink: [] }; }

  // ───── Слова книги (script.md, «Книга») ─────
  const DAY = [
    { name: 'Дом', line: 'Чтобы начать рассказ, пришлось передвинуть кота.', kinds: ['dog', 'cloud', 'cat'],
      dog: ['Пёс отряхнулся, и утро началось у всех сразу.', 'Пёс открыл дверь. Потом принёс её мне.', 'Пёс светился. Он просто увидел, что я встала.'],
      cloud: ['На кухне пошёл дождь. Никита сказал, что так и чинил.', 'Облако пружинило. Так высоко до завтрака я ещё не бывала.', 'Я повесила на кухне солнце. Кот лёг под него и объявил лето.'],
      cat: ['Кота я облила. Он простил меня к обеду. Обед назначил сам.', 'Дома жил лев. Он занимал одну тетрадь и всё остальное.', 'Кот мурчал так, что я чуть не осталась. Подозреваю, это и был план.'],
      notes: [['cat', 'Сам ушёл'], ['nik', 'Краски теперь чистые. Никто не похвалил'], ['dog', 'ТУТ ПРО МЕНЯ!']] },
    { name: 'Университет', line: 'У репы оказался артикль. У артикля оказался характер.', kinds: ['door', 'book', 'bust'],
      door: ['Дверь стала водопадом. В науку я вплыла, зато первой.', 'Дверь грохнула так, что меня отметили дважды.', 'Дверь стала стеклянной. За ней стоял Никита и не подслушивал.'],
      book: ['Книга потекла, и сюжет унёс меня на третий этаж.', 'Книга захлопнулась. Я тоже не люблю, когда мешают читать.', 'Книга светилась между строк. Там обычно и лежит главное.'],
      bust: ['Мраморный учёный плакал. Кажется, тоже сдавал немецкий.', 'Мы с учёным поспорили. Он привёл аргумент. Лбом.', 'Учёного озарило. Он успел сказать «Эврика». Остальное выясняет наука.'],
      notes: [['prof', 'Лишняя метафора. Оставьте'], ['bust', 'Меня цитируют неточно. Я молчал'], ['nik', 'Словарь вернул. Почти весь']] },
    { name: 'Банк', line: 'Шуба закрыла квартал.', kinds: ['clerk', 'stamp', 'coat'],
      clerk: ['Бухгалтер плакал: сошёлся баланс. Я отвернулась, это личное.', 'Бухгалтер сдвинул шкаф, который мешал ему годами. И извинился. Перед шкафом.', 'Один человек в банке улыбнулся. К шести улыбались четверо. Начата проверка.'],
      stamp: ['Печать расплылась. Впервые в банке что-то подписали от души.', 'Печать прыгала и кричала «срочно». Что срочно, не вспомнила.', 'Печать одобрила стену и меня. Стена до сих пор стоит гордая.'],
      coat: ['Шуба смыла все бумаги. Отчёт признали чистым.', 'Шуба шла первой. Я была внутри, но решала она.', 'Шуба сияла. Пять секунд в банке никто никуда не торопился.'],
      notes: [['deputy', 'Подтверждаю. Устно'], ['chief', 'Срочно допишите!'], ['clerk', 'Можно экземпляр? Кому писать заявление?']] },
    { name: 'Лес', line: 'Дорогу показал человек, который держал карту вверх ногами.', kinds: ['sign', 'puddle', 'stump'],
      sign: ['Мы свернули на реку. Рядом плыла утка. Дорогу знала она.', 'Мы ехали холмами. Сначала я кричала от страха. Потом просто кричала.', 'Мы ехали сквозь светлячков. Никита молчал целую минуту.'],
      puddle: ['Лужа стала рекой. Никита сказал, что тут мелко. Из-под воды.', 'Лужа ударила фонтаном. УАЗ впервые в жизни стал чистым.', 'Лужа высохла, и под ней нашлась дорога. А мы её объезжали.'],
      stump: ['Пень мы встретили трижды. На третий раз он посинел и уплыл первым.', 'Пень мы встретили трижды. На третий раз он покраснел и подбросил нас.', 'Пень мы встретили трижды. Потом он засветился. Видимо, пожалел Никиту.'],
      notes: [['nik', 'Это был другой пень'], ['sloth', 'Я… тоже… напи'], ['duck', 'Дорогу знала я']] },
    { name: 'Дорога домой', line: 'Домой я шла медленно. Оказалось, меня догоняли с чемоданом.', kinds: ['spaghetti', 'kettle', 'nik'],
      spaghetti: ['Соус вышел из берегов. Ужинали на островах.', 'Фрикадельки прыгали. Самую смелую поймал Пёс.', 'Ужин светился. С улицы это было похоже на праздник. Так и вышло.'],
      kettle: ['Чайник налил больше, чем нужно двоим. Он что-то знал.', 'Чайник свистел вальс. Мимо нот, зато от радости.', 'Чайник не остывал до самого звонка. Наверное, ждал.'],
      nik: ['Моряк весь день искал берег. Берегом оказалась кухня.', 'Супергерой боялся летать. Поэтому всю дорогу шёл рядом.', 'Он светился и не знал, как выключается. Я не стала.'],
      notes: [['alina', 'Тут мокрое пятно. Это чай'], ['nik', 'Спагетти ещё есть'], ['cat', 'Прочёл. Сел']] },
  ];
  const LAST = 'Алина спросила, как прошёл день. Ничего особенного. Просто все пришли.', COVERS = { blue: 'День, который лился через край', red: 'День, который всех подвинул', yellow: 'День, который светился', mix: 'Все краски сразу' };
  const data = () => W.old || typeof Save !== 'undefined' && Save.data || {}, colorOf = kind => { const v = (data().mem || {})[kind]; return DAYS.includes(v) ? v : null; };
  const text = ch => { const D = DAY[ch - 1]; return [D.line, ...D.kinds.filter(colorOf).map(k => D[k][DAYS.indexOf(colorOf(k))])]; };
  function cover() { const n = { blue: 0, red: 0, yellow: 0 }; for (const D of DAY) for (const k of D.kinds) if (colorOf(k)) n[colorOf(k)]++; const top = Math.max(n.blue, n.red, n.yellow), w = DAYS.filter(c => n[c] === top), color = w.length === 1 ? w[0] : 'mix'; return { color, title: COVERS[color], count: n }; }
  const noteOn = (ch, i) => !!(data().notes || {})['ch' + ch + '.' + (i + 1)], slothCount = () => Object.values(data().sloths || {}).filter(Boolean).length;

  // ───── Рисунки разворотов: задник 204×152, на нём Аня и три предмета в масштабе игры ─────
  const PX = 25, PY = 20, PW = 204, PH = 152;
  const R = (g, c, x, y, w, h, r) => { g.fillStyle = c; if (r) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); } else g.fillRect(x, y, w, h); }, poly = (g, c, ...a) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); g.closePath(); g.fill(); }, line = (g, c, w, ...a) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); g.stroke(); };
  const ball = (g, x, y, r, a, b, hi) => { g.fillStyle = b; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = a; g.beginPath(); g.arc(x - r * .14, y - r * .16, r * .84, 0, TAU); g.fill(); if (hi) { g.fillStyle = hi; g.beginPath(); g.arc(x - r * .34, y - r * .38, r * .42, 0, TAU); g.fill(); } };
  const grad = (g, y0, y1, ...st) => { const q = g.createLinearGradient(0, y0, 0, y1); st.forEach((c, i) => q.addColorStop(i / (st.length - 1), c)); return q; };
  const tree = (g, x, y, h, p, sd) => { R(g, '#6a4636', x - 3, y - h, 6, h); for (let j = 0; j < 7; j++) ball(g, x + (rnd(sd * 9 + j) - .5) * h * .5, y - h - 3 + (rnd(sd * 5 + j) - .45) * h * .45, h * (.16 + rnd(sd + j) * .09), p[0], p[1], j > 3 && p[2]); };
  const TREES = [['#e88a3c', '#b85a2c', '#f8b45c'], ['#5fae5a', '#3a8050', '#92d070'], ['#e05a48', '#a83a40', '#f58a66'], ['#f0b83c', '#c4842c', '#ffdc78']];
  const table = (g, x, y, w, h, c = '#c47a42') => { R(g, '#8a4a2c', x + 5, y + 4, 5, h); R(g, '#8a4a2c', x + w - 10, y + 4, 5, h); R(g, c, x, y, w, 6, 2); R(g, '#e8a868', x + 2, y + 1, w - 4, 1.6); };
  const BACK = [
    g => { R(g, grad(g, 0, 118, '#ffd99a', '#f7ae78'), 0, 0, PW, 118); for (let x = 8; x < PW; x += 17) R(g, 'rgba(255,240,205,.4)', x, 0, 7, 118); R(g, '#fff6e2', 20, 32, 62, 60, 3); R(g, grad(g, 34, 90, '#58a8ea', '#c8ecf8'), 25, 37, 52, 50); ball(g, 62, 50, 7, '#fff0a0', '#ffd048'); R(g, '#66b060', 25, 76, 52, 11); R(g, '#fff6e2', 49, 37, 3, 50); R(g, '#c8783c', 16, 91, 70, 5); poly(g, '#e85a5a', 14, 28, 40, 28, 28, 62, 14, 70); poly(g, '#e85a5a', 88, 28, 64, 28, 76, 62, 88, 70);
      R(g, '#a85c34', 136, 40, 60, 5); for (const [x, c, h] of [[140, '#4a9ad8', 14], [153, '#e8604c', 11], [165, '#f4c23c', 16], [179, '#58b070', 12]]) { R(g, c, x, 40 - h, 10, h, 2); R(g, 'rgba(255,255,255,.5)', x + 1.5, 42 - h, 2, h - 5); }
      R(g, '#d88a54', 0, 116, PW, 36); R(g, '#b0643a', 0, 116, PW, 3); for (let y = 126; y < 152; y += 9) R(g, '#c07444', 0, y, PW, 1); for (let i = 0; i < 9; i++) R(g, '#c07444', 12 + i * 24 + (i % 2) * 5, 119, 1, 33); g.fillStyle = '#c23c50'; g.beginPath(); g.ellipse(76, 139, 66, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#f0887a'; g.beginPath(); g.ellipse(76, 138.5, 54, 6, 0, 0, TAU); g.fill(); g.fillStyle = '#c23c50'; g.beginPath(); g.ellipse(76, 138.5, 46, 4.6, 0, 0, TAU); g.fill(); table(g, 134, 102, 66, 38); },
    g => { R(g, grad(g, 0, 120, '#a8e2cc', '#62b8a4'), 0, 0, PW, 120); for (const x of [4, 186]) { R(g, '#f4ecd6', x, 0, 15, 120); R(g, '#d8c8a4', x + 10, 0, 4, 120); R(g, '#fff8e8', x + 2, 0, 3, 120); R(g, '#d8c8a4', x - 3, 0, 21, 7); } R(g, '#a8683c', 66, 14, 92, 54, 3); R(g, '#24584c', 70, 18, 84, 46); T(g, 'der', 77, 38, { size: 15, col: '#8cc4ff' }); T(g, 'die', 104, 52, { size: 15, col: '#ff9ca4' }); T(g, 'das', 128, 38, { size: 15, col: '#ffe070' }); R(g, '#e8ddb8', 100, 66, 14, 3);
      R(g, '#e8d4a8', 0, 118, PW, 34); R(g, '#a88850', 0, 118, PW, 2.5); for (let y = 0; y < 3; y++) for (let x = 0; x < 12; x++) if ((x + y) % 2) poly(g, '#58a898', x * 18 - y * 5, 121 + y * 11, x * 18 + 18 - y * 5, 121 + y * 11, x * 18 + 13 - y * 5, 132 + y * 11, x * 18 - 5 - y * 5, 132 + y * 11); },
    g => { R(g, grad(g, 0, 120, '#7ea6d8', '#c4d4ee'), 0, 0, PW, 120); for (const x of [10, 78, 146]) { R(g, '#3c5488', x, 12, 50, 72, 2); R(g, grad(g, 14, 82, '#5a4ab0', '#f08a70', '#ffd48a'), x + 3, 15, 44, 66); for (let i = 0; i < 5; i++) { const h = 14 + rnd(x + i) * 26; R(g, '#2c3464', x + 3 + i * 9, 81 - h, 8, h); for (let k = 0; k < 4; k++) if (rnd(x + i * 7 + k) > .35) R(g, '#ffe07a', x + 5 + i * 9 + (k % 2) * 3, 85 - h + Math.floor(k / 2) * 6, 2, 3); } R(g, '#3c5488', x + 24, 15, 2, 66); }
      ball(g, 69, 26, 10, '#fff8ea', '#b0302c'); line(g, '#33313f', 1.3, 69, 26, 69, 19); line(g, '#33313f', 1.3, 69, 26, 65, 28); R(g, '#2e7a5c', 62, 88, 32, 32); for (const y of [90, 100, 110]) { R(g, '#54ac80', 64, y, 28, 8); R(g, '#f8d868', 75, y + 3, 6, 2); }
      R(g, '#8c3a58', 0, 118, PW, 34); R(g, '#5c2440', 0, 118, PW, 3); for (let x = -20; x < PW; x += 26) poly(g, '#a84c68', x + 12, 121, x + 24, 121, x + 14, 152, x, 152); },
    g => { R(g, grad(g, 0, 104, '#4a9ae0', '#a8dcf0', '#ffe4b4'), 0, 0, PW, 110); ball(g, 164, 24, 13, '#fff4b8', '#ffd450'); for (const [y, a, c] of [[64, 11, '#8cc0dc'], [78, 9, '#66b494']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 152); for (let x = 0; x <= PW; x += 4) g.lineTo(x, y - Math.sin(x / 30 + y) * a); g.lineTo(PW, 152); g.fill(); } for (let i = 0; i < 9; i++) tree(g, 6 + i * 25 + rnd(i) * 9, 116, 34 + rnd(i + 20) * 26, TREES[i * 7 % 4], i + 1);
      R(g, '#58a84c', 0, 110, PW, 42); R(g, '#8ad468', 0, 110, PW, 3); g.fillStyle = '#c8905c'; g.beginPath(); g.moveTo(0, 121); for (let x = 0; x <= PW; x += 6) g.lineTo(x, 121 + Math.sin(x / 26) * 2); for (let x = PW; x >= 0; x -= 6) g.lineTo(x, 137 + Math.sin(x / 22) * 2); g.fill(); g.fillStyle = '#a06c40'; for (let i = 0; i < 18; i++) g.fillRect(rnd(i) * 200, 123 + rnd(i + 50) * 12, 5, 1.6); for (let i = 0; i < 9; i++) { const x = 8 + rnd(i + 70) * 188; ball(g, x, 144 + rnd(i) * 5, 2, ['#ffe060', '#ff8ca0', '#ffffff'][i % 3], '#d86a4a'); } },
    g => { R(g, grad(g, 0, 118, '#6a54b8', '#a874c0'), 0, 0, PW, 118); for (let y = 10; y < 112; y += 15) for (let x = (y / 15 & 1) * 9; x < PW; x += 18) R(g, 'rgba(255,220,250,.16)', x, y, 3, 3); R(g, '#f6e4c4', 66, 14, 52, 56, 3); R(g, grad(g, 18, 66, '#1c2c74', '#5a4aa8'), 70, 18, 44, 48); ball(g, 102, 30, 6, '#fff8d8', '#f4d880'); for (let i = 0; i < 9; i++) R(g, '#fff4c0', 73 + rnd(i) * 38, 21 + rnd(i + 9) * 34, 1.4, 1.4); R(g, '#f6e4c4', 91, 18, 2.4, 48);
      g.fillStyle = 'rgba(255,214,120,.36)'; g.beginPath(); g.moveTo(142, 26); g.lineTo(96, 118); g.lineTo(202, 118); g.lineTo(164, 26); g.fill(); line(g, '#4a3470', 1.6, 153, 0, 153, 14); poly(g, '#f06a48', 145, 12, 161, 12, 170, 28, 136, 28); R(g, '#ffe9a0', 141, 28, 24, 3);
      R(g, '#b8703c', 0, 116, PW, 36); R(g, '#84482c', 0, 116, PW, 3); for (let y = 127; y < 152; y += 9) R(g, '#9c5a34', 0, y, PW, 1); R(g, '#e6eef6', 4, 86, 44, 54, 2); R(g, '#a8b8cc', 4, 86, 44, 5); R(g, '#3a4260', 9, 102, 34, 26, 2); R(g, '#f8a040', 12, 105, 28, 20, 2); for (const x of [10, 21, 32]) ball(g, x + 2, 96, 2.6, '#f06a50', '#a02c34'); table(g, 56, 106, 74, 34, '#d0884c'); },
      ];
  // Указатель и спагетти рисуем сами: в общих предметах их нет. v: '' набросок, blue, red, yellow
  const OWN = {
    sign: { w: 64, h: 78, draw(g, v) { line(g, '#3a1c18', 8, 32, 76, 32, 12); line(g, '#a86638', 5, 32, 75, 32, 12); line(g, '#d8965a', 1.4, 30.6, 74, 30.6, 14); const a = (y, d, c, c2) => { const p = d > 0 ? [8, y, 48, y, 58, y + 8, 48, y + 16, 8, y + 16] : [56, y, 16, y, 6, y + 8, 16, y + 16, 56, y + 16]; g.lineJoin = 'round'; g.strokeStyle = '#3a1c18'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 10; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.stroke(); poly(g, c, ...p); R(g, c2, d > 0 ? 10 : 18, y + 1.5, 36, 2); }; const Q = { blue: ['#4a94e4', '#a8d4fa'], red: ['#e4506a', '#fbb0b8'], yellow: ['#f6be30', '#fff0a8'] }[v] || ['#e0b07a', '#f6d8a8']; a(14, 1, ...Q); a(38, -1, ...(v ? ['#c8a078', '#e8cca4'] : Q));
      if (v === 'blue') { for (const y of [22, 26]) { g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); for (let x = 16; x < 48; x++) g.lineTo(x, y + Math.sin(x / 2.6) * 1.4); g.stroke(); } } if (v === 'red') line(g, '#fff', 2, 14, 28, 22, 19, 28, 26, 36, 18, 46, 28); if (v === 'yellow') { for (const [x, y] of [[18, 23], [29, 21], [40, 24], [6, 6], [56, 8], [52, 36], [10, 34]]) { g.fillStyle = 'rgba(255,226,110,.5)'; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); ball(g, x, y, 1.9, '#fffbd8', '#f0a020'); } } if (!v) { line(g, '#8a5a38', 1.6, 16, 23, 44, 23); } line(g, '#8a5a38', 1.6, 22, 46, 48, 46); poly(g, '#58a84c', 20, 78, 24, 68, 27, 78); poly(g, '#58a84c', 36, 78, 41, 66, 45, 78); } },
    spaghetti: { w: 76, h: 62, draw(g, v) { const X = 38, Y = 46; if (v === 'yellow') { const q = g.createRadialGradient(X, Y - 12, 6, X, Y - 12, 38); q.addColorStop(0, 'rgba(255,226,110,.95)'); q.addColorStop(1, 'rgba(255,214,80,0)'); g.fillStyle = q; g.fillRect(0, 0, 76, 62); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; line(g, '#ffd23c', 2, X + Math.cos(a) * 28, Y - 14 + Math.sin(a) * 24, X + Math.cos(a) * 35, Y - 14 + Math.sin(a) * 30); } }
      const el = (c, x, y, a, b) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); }; el('#3a1c28', X, Y + 6, 34, 9.6); el('#b8dcf0', X, Y + 5.6, 32.4, 8.4); el('#ffffff', X, Y + 4, 32, 7.8); el('#a8c4dc', X, Y + 4, 24, 5.4); el('#8a5210', X, Y - 1, 25, 11); el('#f4c040', X, Y - 2, 23.6, 9.6); for (let i = 0; i < 9; i++) { g.strokeStyle = i % 2 ? '#fff0a8' : '#d8962a'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(X - 14 + i * 3.6, Y - 2 + rnd(i) * 3, 8, 4 + rnd(i + 5) * 3, rnd(i) * 2, 0, 4); g.stroke(); }
      el('#8c1420', X, Y - 8, 18, 7); el('#e03a30', X, Y - 8.6, 16.6, 5.8); el('#ff8a70', X - 5, Y - 10.6, 6, 1.4); const meat = (x, y, r) => { ball(g, x, y, r + 1, '#3a1210', '#3a1210'); ball(g, x, y, r, '#b0623a', '#74341e', '#d88e58'); R(g, '#5cb050', x + 1, y - 2, 2, 1.4); R(g, '#f4d8a0', x - 3, y + 1, 1.6, 1.4); }; const j = v === 'red' ? [[X - 20, Y - 27], [X + 3, Y - 37], [X + 21, Y - 23]] : [[X - 9, Y - 13], [X + 9, Y - 12], [X, Y - 20]]; j.forEach(([x, y], i) => { if (v === 'red') { line(g, '#e03a30', 1.4, x - 5, y + 11, x - 5, y + 17); line(g, '#e03a30', 1.4, x + 5, y + 11, x + 5, y + 15); } meat(x, y, 6.6); });
      if (v === 'blue') { el('#8c1420', X, Y + 11, 37, 5); el('#e03a30', X, Y + 10.6, 35.6, 4); for (const x of [10, 24, 50, 64]) { R(g, '#e03a30', x, Y + 2, 5, 9, 2.5); R(g, '#ff8a70', x + 1, Y + 3, 1.2, 6); } el('#2f7ad0', X - 26, Y + 12, 7, 2); el('#7cc0f8', X - 26, Y + 11.6, 5, 1); el('#2f7ad0', X + 24, Y + 13, 8, 2); el('#7cc0f8', X + 24, Y + 12.6, 6, 1); } if (!v) for (const x of [28, 46]) line(g, '#c8b8a8', 1.6, x, 16, x + 3, 11, x - 1, 6, x + 2, 1); } },
  };
  // Где что стоит на рисунке: [предмет, x, y, цель кляксы dy, радиус]
  const PLACE = [
    [['dog', 28, 142, -30, 78], ['cloud', 108, 32, 0, 78], ['cat', 168, 103, -18, 78]], [['door', 32, 142, -52, 82], ['book', 112, 143, -48, 78], ['bust', 176, 143, -56, 80]], [['clerk', 26, 144, -44, 82], ['stamp', 97, 144, -40, 76], ['coat', 154, 143, -46, 84]], [['sign', 26, 142, -52, 80], ['puddle', 104, 149, -60, 80], ['stump', 176, 145, -56, 82]], [['spaghetti', 92, 108, -34, 78], ['kettle', 28, 88, 0, 82], ['nik', 180, 143, -56, 82]],
  ];
  const CAST = [[['anya', 'idle0', 84, 141]], [['anya', 'book0', 74, 143]], [['anya', 'idle0', 63, 143]], [['uaz', 'crew0', 104, 132, .84]], [['anya', 'dinner', 141, 146]], []];
  const NIK = { blue: 'blue.idle0', red: 'red.idle0', yellow: 'yellow.idle0' }, SHEETED = { cat: { '': 'sit0', blue: 'blue0', red: 'red0', yellow: 'yellow0' }, dog: { '': 'sit0', blue: 'blue1', red: 'red0', yellow: 'yellow0' }, nik: { '': 'idle0', ...NIK } };

  // ───── Печём разворот: рисунок, люди, предметы в нужных цветах ─────
  const baked = {};
  function thing(kind, c) { const v = c || '';
    if (OWN[kind]) { const o = OWN[kind], q = canvas(o.w, o.h, g => o.draw(g, v)); return v ? { w: o.w, h: o.h, ax: o.w / 2, ay: o.h - 2, col: q, ink: [] } : Sketch.art(q, { px: 2, ax: o.w / 2, ay: o.h - 2, halo: 2, seed: 7 }); }
    if (SHEETED[kind]) return v ? plain(kind, SHEETED[kind][v]) : actor(kind, SHEETED[kind]['']);
    return Art.get(v ? kind + '.' + v : kind); }
  // «Вечер»: прихожая с открытой дверью и растяжкой, уменьшенная под рисунок
  function eveHall(g) { g.scale(.62, .62); g.translate(-126, -6); g.imageSmoothingEnabled = true; hall(g, true); Paint.put(g, Art.get('ch5.banner'), 290, 16, {}, false); }
  // Готовый разворот. Цвета входят в ключ: перекрасили в игре — рисунок новый
  function spread(n) {
    const key = n < 5 ? DAY[n].kinds.map(colorOf).join() : [colorOf('nik'), slothCount()].join(); if (baked[n] && baked[n].key === key) return baked[n];
    const q = { n, key, back: Sketch.art(canvas(PW, PH, n === 5 ? eveHall : BACK[n]), { px: 2, ax: 0, ay: 0, solid: 1, light: .16, hatch: .8, seed: n + 2 }), cast: [], items: [], ops: [] };
    if (n < 5) { q.cast = CAST[n].map(([s, f, x, y, k]) => ({ a: actor(s, f, { k: k || 1, halo: 0 }), x, y })); q.items = PLACE[n].map(([kind, x, y, dy, r], i) => { const c = colorOf(kind); return { kind, x, y, c, a: thing(kind), b: c && thing(kind, c), by: y + dy, r, seed: n * 40 + i * 11 + 5 }; }); q.ops = q.items.filter(o => o.c).map(o => [PX + o.x, PY + o.by, o.r, o.c, o.seed, 0, 'dab']); }
    else { const put = (s, f, x, y, o = {}) => q.cast.push({ a: actor(s, f, { halo: 0, ...o }), x, y }), nc = colorOf('nik'); put('nik', nc ? NIK[nc] : 'idle0', 34, 141); put('anya', 'joy0', 92, 142); put('alina', 'wave0', 148, 141, { flip: 1 }); put('dog', 'happy', 66, 146); q.cast.push({ a: Sketch.art(canvas(52, 49, g => suitcase(g, 26, 46)), { px: 2.9, ax: 18, ay: 32 }), x: 184, y: 146 }); put('cat', 'happy', 184, 121);
      for (let i = 0, m = Math.min(10, slothCount()); i < m; i++) q.cast.push({ a: actor('sloth', i % 3 === 1 ? 'eye0' : 'sleep0', { k: .62, halo: 0, flip: i % 2 }), x: 11 + (i % 10) * 20.2, y: 151 - (i % 2) * 2 });
      q.ops = [[PX + 40, PY + 60, 92, 'blue', 77, 0, 'dab'], [PX + 168, PY + 50, 92, 'yellow', 31, 0, 'dab'], [PX + 104, PY + 112, 96, 'red', 52, 0, 'dab']]; }
    return baked[n] = q;
  }
  // Прихожая и чемодан те же, что в 5.6: рисунки берём у главы 5, своих копий нет. DOORX — порог двери, пол с y = 224
  const DOORX = 357; function hall(g, open) { const P = (k, x, y) => Paint.put(g, Art.get(k), x, y, {}, false); P('ch5.floor', 0, 224); P('ch5.floor', 240, 224); P('ch5.hall', 0, 0); P(open ? 'ch5.door.open' : 'ch5.door', DOORX, 224); }
  const suitcase = (g, x, y) => Paint.put(g, Art.get('ch5.suitcase'), x, y, {}, false);

  // Мир разворота для Paint: в цвете за краем рисунка лежит сама страница, поэтому клякса вылезает за рамку, а бумага под ней цела
  const world = (q, page) => (g, ink) => { if (!ink && page) g.drawImage(page, 0, 0, 480, 270); Paint.put(g, q.back, PX, PY, {}, ink); for (const o of q.cast) Paint.put(g, o.a, PX + o.x, PY + o.y, {}, ink); };
  // Рисунок целиком. k(i) — сколько проявился предмет i
  function picture(g, q, k, page) {
    g.save(); g.beginPath(); page ? g.rect(20.5, 12, 219, PY + PH - 11.5) : g.rect(PX, PY, PW, PH); g.clip(); Paint.frame(g, 0, 0, world(q, page)); g.restore(); g.save(); g.imageSmoothingEnabled = false;
    q.items.forEach((o, i) => { o.q = Paint.morph(g, o.a, o.b, o.b ? ease(clamp01(k(i))) : 0, PX + o.x, PY + o.y, { inkA: 1, c: o.c || 'blue', seed: o.seed, q: o.q }); }); g.restore();
  }

  // ───── Правая страница: строка главы и фразы. Размер букв подбирается, чтобы всё влезло ─────
  const TX = 250, TW = 205, TY = 21, TB = 245, ORDER = [14.5, 14, 13.5, 13, 12.5, 12];
  function layoutOf(n, cs) {
    const D = DAY[n], ph = D.kinds.map((k, i) => ({ kind: k, i, c: cs[i], s: cs[i] && D[k][DAYS.indexOf(cs[i])] })).filter(o => o.c); let r;
    for (const size of ORDER) { const lh = size * (size > 13.5 ? 1.17 : size > 13 ? 1.11 : 1.09), hs = Math.min(15.5, size + (size > 13 ? 1.5 : 1)), gap = size > 13.5 ? 8 : size > 13 ? 5 : 4, head = fold(D.line, hs, TW, 'russo'); let y = TY + 16 + hs * .8; const blocks = []; const hy = y; y += (head.length - 1) * hs * 1.11 + 7; for (const o of ph) { const ls = fold(o.s, size, TW - 16); blocks.push({ ...o, ls, y: y + lh }); y += ls.length * lh + gap; } y -= ph.length ? gap : 0; r = { size, lh, hs, head, hy, blocks, bottom: y + size * .25, wide: Math.max(...head.map(l => width(l, hs, 'russo')), ...blocks.flatMap(b => b.ls.map(l => width(l, size) + 16))) }; r.ok = r.bottom <= TB && r.wide <= TW + .5; if (r.ok) break; } return r;
  }
  const layout = ch => layoutOf(ch - 1, DAY[ch - 1].kinds.map(colorOf));
  // Заметки на полях под рисунком: почерк, рост букв, наклон. Возвращаем и для проверки
  function notesOf(n) {
    const out = [], on = DAY[n].notes.map((q, i) => i).filter(i => noteOn(n + 1, i)); let y = 183;
    for (const i of on) { const [who, s] = DAY[n].notes[i]; let h = who === 'dog' ? 7.6 : who === 'sloth' ? 5.3 : 6.8, ls = Hand.wrap(s, h, 172, who); while (ls.length > 1 && h > 6 && on.length > 1) { h -= .3; ls = Hand.wrap(s, h, 172, who); } const w = Math.max(...ls.map(l => Hand.width(l, h, who))), x = i === 1 ? (who === 'sloth' ? 204 : 220) - w : 30 + i * 5, step = h * 2.05; out.push({ who, ls, h, x, y: y + h, w, step, rot: [-.022, .018, -.012][i], bottom: y + h + (ls.length - 1) * step + h * .6 }); y += ls.length * step + (who === 'chief' ? 7 : ls.length > 1 ? 6 : 4.5); } return out;
  }
  function doodle(g, who, x, y) { // у каждого своя подпись
    g.save(); g.translate(x, y); const c = Hand.HANDS[who].col; g.fillStyle = g.strokeStyle = c; g.lineWidth = 1; g.lineCap = 'round'; const dot = (a, b, r, q = r) => { g.beginPath(); g.ellipse(a, b, r, q, 0, 0, TAU); g.fill(); };
    if (who === 'cat' || who === 'dog') { const k = who === 'dog' ? 1.35 : 1; g.scale(k, k); g.globalAlpha = .75; dot(0, 0, 3.4, 2.7); for (const [a, b] of [[-4, -3.2], [-1.5, -5.4], [1.7, -5.4], [4.2, -3.2]]) dot(a, b, 1.35, 1.7); }
    else if (who === 'alina') { g.strokeStyle = 'rgba(176,112,48,.4)'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(0, 0, 13, 12, 0, .5, 6.1); g.stroke(); g.lineWidth = .8; g.beginPath(); g.ellipse(1, 0, 15, 13.4, 0, 1, 4); g.stroke(); }
    else if (who === 'duck') for (const [a, b] of [[0, 0], [9, -4]]) for (const d of [-.6, 0, .6]) { g.beginPath(); g.moveTo(a, b); g.lineTo(a + Math.cos(d) * 6, b + Math.sin(d) * 6); g.stroke(); }
    else if (who === 'sloth') { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(9, 3, 7, 11); g.stroke(); for (let i = 0; i < 3; i++) Hand.draw(g, 'з', 12 + i * 6, 5 - i * 4, 3 + i, 'sloth'); }
    else if (who === 'chief') { g.lineWidth = 1.8; g.beginPath(); g.moveTo(-34, 3); g.quadraticCurveTo(-10, 0, 14, 2.4); g.moveTo(-28, 6); g.lineTo(6, 5); g.stroke(); }
    else if (who === 'nik') { g.lineWidth = 1.1; g.beginPath(); g.arc(0, -2, 5, 0, TAU); g.stroke(); dot(-1.8, -3.4, .7); dot(1.8, -3.4, .7); g.beginPath(); g.arc(0, -2, 2.8, .3, 2.8); g.stroke(); }
    else if (who === 'prof') { g.lineWidth = 1.3; g.beginPath(); g.moveTo(-3, -2); g.lineTo(-.5, 1.6); g.lineTo(5, -7); g.stroke(); } g.restore();
  }

  // ───── Книга на столе ─────
  let DESK = null; const BL = 12, BR = 468, BT = 7, BB = 263, MID = 240, CLOTH = { blue: ['#2c62b8', '#1d4488', '#5d92e2'], red: ['#c02f44', '#8a1c34', '#e8677a'], yellow: ['#e2a01f', '#a86c0c', '#f8cc58'], mix: ['#5a4a8c', '#3a2f62', '#8676c0'] };
  function desk() { if (DESK) return DESK; return DESK = canvas(480, 270, g => { R(g, '#7a4630', 0, 0, 480, 270); for (let i = 0; i < 6; i++) { R(g, ['#84503a', '#784430', '#8a563c'][i % 3], 0, i * 46 - 4, 480, 45); R(g, '#5a3022', 0, i * 46 + 41, 480, 1.4); R(g, 'rgba(255,214,160,.14)', 0, i * 46 - 3, 480, 1); } g.lineWidth = .8; for (let i = 0; i < 70; i++) { const y = rnd(i) * 270, x = rnd(i + 80) * 480, l = 40 + rnd(i + 30) * 110; g.strokeStyle = i % 3 ? 'rgba(66,32,22,.3)' : 'rgba(255,200,140,.13)'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + (rnd(i + 7) - .5) * 5, x + l, y); g.stroke(); } const q = g.createRadialGradient(240, 110, 90, 240, 135, 320); q.addColorStop(0, 'rgba(255,214,150,.22)'); q.addColorStop(.5, 'rgba(60,26,40,0)'); q.addColorStop(1, 'rgba(38,16,36,.55)'); g.fillStyle = q; g.fillRect(0, 0, 480, 270); for (const [x, y, c, s] of [[4, 262, 'blue', 3], [474, 14, 'red', 8], [476, 258, 'yellow', 5]]) splat(g, x, y, 7, c, s); }); }
  function bookBase(g, n) { // раскрытая тетрадь: обложка, стопки листов, две страницы
    const C = CLOTH[cover().color]; g.save(); g.fillStyle = 'rgba(24,8,20,.4)'; g.beginPath(); g.roundRect(BL + 2, BT + 4, BR - BL + 2, BB - BT + 2, 6); g.fill(); g.fillStyle = C[1]; g.beginPath(); g.roundRect(BL, BT, BR - BL, BB - BT, 5); g.fill(); g.fillStyle = C[0]; g.beginPath(); g.roundRect(BL + 1, BT + 1, BR - BL - 2, BB - BT - 3, 4); g.fill();
    for (const [side, m] of [[-1, 1 + n], [1, 6 - n]]) for (let i = m; i >= 0; i--) { g.fillStyle = i % 2 ? '#d9cfba' : '#efe7d6'; const x = side < 0 ? 17 - i * .7 + 3 : MID; g.fillRect(x, 11 + i * .3, side < 0 ? MID - x : 460 + i * .7 - MID, 247 + i * .3); }
    R(g, PAGE, 20, 11, 440, 246.5); const q = g.createLinearGradient(20, 0, 460, 0); q.addColorStop(0, 'rgba(90,70,60,.09)'); q.addColorStop(.05, 'rgba(90,70,60,0)'); q.addColorStop(.44, 'rgba(90,70,60,0)'); q.addColorStop(.494, 'rgba(80,56,60,.24)'); q.addColorStop(.5, 'rgba(60,36,50,.46)'); q.addColorStop(.506, 'rgba(80,56,60,.2)'); q.addColorStop(.555, 'rgba(255,255,255,.3)'); q.addColorStop(.6, 'rgba(90,70,60,0)'); q.addColorStop(.96, 'rgba(90,70,60,0)'); q.addColorStop(1, 'rgba(90,70,60,.09)'); g.fillStyle = q; g.fillRect(20, 11, 440, 246.5); g.fillStyle = 'rgba(110,90,70,.12)'; for (let i = 0; i < 170; i++) g.fillRect(21 + rnd(i) * 437, 12 + rnd(i + 300) * 244, .8, .6); g.restore();
  }
  function phrase(g, L, b, a = 1) { g.save(); g.globalAlpha *= a; splat(g, TX + 4.5, b.y - L.size * .34, 4.4, b.c, b.i + 3); b.ls.forEach((l, j) => T(g, l, TX + 16, b.y + j * L.lh, { size: L.size })); g.restore(); }
  // Неподвижная часть разворота: без рисунка, фразы только до shown
  function plate(g, n, shown) {
    bookBase(g, n); if (n < 5) {
      const L = layout(n + 1); T(g, 'Глава ' + (n + 1) + '. ' + DAY[n].name, TX, TY + 4, { size: 11, col: '#8d8595' }); L.head.forEach((l, i) => T(g, l, TX, L.hy + i * L.hs * 1.11, { size: L.hs, font: 'russo', col: '#2b2938' })); L.blocks.slice(0, shown).forEach(b => phrase(g, L, b));
      if (!L.blocks.length) { g.save(); g.globalAlpha = .5; pencil(g, 372, 196, 1.05, .9); g.restore(); Hand.draw(g, '…', 344, 197, 9, 'anya'); } // день ещё не раскрашен: просто карандаш ждёт
      for (const q of notesOf(n)) { q.ls.forEach((l, i) => Hand.draw(g, l, q.x, q.y + i * q.step, q.h, q.who, { rot: q.rot, seed: n + i })); const e = q.x + Hand.width(q.ls[q.ls.length - 1], q.h, q.who), y = q.y + (q.ls.length - 1) * q.step; doodle(g, q.who, q.who === 'sloth' ? q.x + q.w - 4 : q.who === 'alina' ? 205 : q.who === 'chief' ? q.x + 40 : Math.min(q.who === 'sloth' ? 206 : 226, e + 10), q.who === 'alina' ? 236 : q.who === 'chief' ? y + 4 : q.who === 'sloth' ? y + 6 : y - 3); }
      for (const s of [0, 1]) T(g, String(n * 2 + 1 + s), 128 + s * 222, 253, { size: 9, col: '#a39a9c', align: 'center' });
    } else { T(g, 'Вечер', TX, TY + 4, { size: 11, col: '#8d8595' }); if (slothCount()) Hand.draw(g, 'Все в сборе', 84, 206, 7.5, 'anya'); }
  }
  // Последняя строка: раскладка один раз, рисуем по длине пути
  let LINES = null; function lastLines() { if (LINES) return LINES; const h = 11, ls = Hand.wrap(LAST, h, TW - 4, 'anya'); let p = 0; LINES = ls.map((s, i) => { const lay = Hand.lay(s, h, 'anya', i + 2), len = Hand.length(lay), r = { s, lay, len, from: p, x: TX + 2, y: 92 + i * 25, h }; p += len; return r; }); LINES.total = p; return LINES; }
  function writeLast(g, d, tool) { let tip = null; for (const l of lastLines()) { if (d <= l.from) break; const r = Hand.draw(g, l.s, l.x, l.y, l.h, 'anya', { lay: l.lay, len: d - l.from, p: 1.15 }); if (r.tip) tip = r.tip; } if (tool) { const [x, y] = tip || [TX + 2, 92]; pencil(g, x, y, .62, .95); } }
  function coverFront(g, x = MID, back) { // закрытая тетрадь: x — корешок
    const o = cover(), C = CLOTH[o.color], w = 226, h = BB - BT; g.save(); g.translate(back ? x - w : x, BT); R(g, 'rgba(24,8,20,.42)', 3, 5, w + 2, h, 6); R(g, '#d9cfba', 2, 3, w - 1, h - 1.5, 5); R(g, '#f6efdf', 2, 2, w - 2.4, h - 3.5, 5); R(g, C[1], 0, 0, w - 2, h - 3, 5); R(g, C[0], back ? 1.5 : 13, 1.5, w - 17, h - 6, 4); R(g, C[2], back ? 4 : 16, 3, w - 23, 1.2); R(g, C[1], back ? w - 15 : 0, 0, 13, h - 3, 4); R(g, C[2], back ? w - 13 : 3, 6, 1.2, h - 16);
    g.strokeStyle = '#ffe2a0'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(back ? 9 : 22, 10, w - 35, h - 23, 5); g.stroke(); if (back) { g.restore(); return; }
    const X = 117; sheet(g, 34, 26, 166, 132, { rot: -.012, col: '#fdf8ec' }); let ls = fold(o.title, 22, 150, 'russo'), top = 22; if (ls.length > 3) top = 18.5, ls = fold(o.title, 18.5, 158, 'russo'); const many = ls.length > 2, fs = many ? Math.min(18.5, 62 / (ls.length - 1) * .84) : top, st = many ? Math.min(25, 62 / (ls.length - 1)) : 26; let y = many ? 104 - (ls.length - 1) * st / 2 - 8 : 74; Hand.draw(g, 'Рассказ', X - Hand.width('Рассказ', 7.5) / 2, 46, 7.5, 'anya'); ls.forEach((l, i) => T(g, l, X, y + 12 + i * st, { size: fs, font: 'russo', align: 'center' })); swipe(g, X - 44, 141, 88, 6, o.color === 'mix' ? 'blue' : o.color, 1, 5);
    if (o.color === 'mix') { swipe(g, X - 15, 141, 29, 6, 'red', 1, 7); swipe(g, X + 18, 141, 27, 6, 'yellow', 1, 9); } const m = DAYS.map(c => 9 + Math.min(15, o.count[c] * 1.9)); splat(g, X - 48, 199, m[0], 'blue', 4); splat(g, X + 2, 206, m[1], 'red', 9); splat(g, X + 50, 199, m[2], 'yellow', 6); g.restore();
  }

  // ───── Книга как сцена ─────
  // st: cover → turn → page … → last (пишем) → shut (Кот) → letter → end
  const W = {}; let PL, A, B; const wipe = q => { const g = q.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, q.width, q.height); g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = false; return g; };
  // Прожитая книга не пропадает, когда игру начинают заново: её цвета и находки лежат отдельно от сохранения
  const KEPT = 'anna-1-book'; let kept = null; const shelf = () => { if (!kept && !Save.dev) try { const o = Save.clean(JSON.parse(localStorage.getItem(KEPT))); if (o.done) kept = o; } catch (e) { /* полка пуста */ } return kept; };
  function keep() { const d = Save.data; if (!d.done) return; kept = Save.clean(JSON.parse(JSON.stringify(d))); if (!Save.dev) try { localStorage.setItem(KEPT, JSON.stringify(kept)); } catch (e) { /* останется до закрытия страницы */ } }
  function enter(then) {
    W.old = then && !Save.data.done ? shelf() : null;
    PL = PL || mk(960, 540); A = A || mk(960, 540); B = B || mk(960, 540); Object.assign(W, { st: 'cover', n: -1, t: 0, seen: -1, shown: 0, k: [0, 0, 0], q: null, turn: null, wr: 0, then: then || null, re: 0, menu: 0, lt: 0, li: 0, hush: 0, fast: 0, after: 0 }); Letter.reset(); tapAt = null; desk(); Paint.reset(); music('book', { pencil: 1, blue: .55, red: .55, yellow: .55 });
    return [...Array(6)].map((_, n) => () => spread(n));
  }
  function settle() { W.shown = 3; W.k = [1, 1, 1]; Paint.reset({ ops: W.q.ops }); replate(); }
  function replate() { plate(wipe(PL), W.n, W.shown); }
  function openPage(n, done) { W.n = n; W.q = spread(n); W.t = 0; W.live = -1; if (done) settle(); else { W.shown = 0; W.k = [0, 0, 0]; Paint.reset(); replate(); } }
  function drawPage(g) { g.drawImage(PL, 0, 0, 480, 270); if (W.q) picture(g, W.q, i => W.k[i], PL); }
  const snap = q => { const g = wipe(q); if (W.n < 0) coverFront(g); else if (W.st === 'shut') coverFront(g, MID, true); else { drawPage(g); if (W.n === 5 && W.wr > 0) writeLast(g, W.wr); } };
  function turnTo(n, dir) { snap(A); sfx('page'); W.st = n < 0 ? 'cover' : n > 5 ? 'shut' : 'page'; if (n >= 0 && n < 6) { openPage(n, n <= W.seen); W.seen = Math.max(W.seen, n); } else { W.n = n < 0 ? -1 : 5; W.t = 0; } snap(B); W.turn = { t: 0, dir, cover: n < 0 || dir > 0 && n === 0 || n > 5, len: 34 }; W.next = W.st; W.st = 'turn'; W.to = n; }
  const nItems = () => W.q.ops.length;
  function reveal(i, fast) { const o = W.q.ops[i]; Paint.blob(o[0], o[1], o[2], o[3], { kind: 'dab', s: o[4], t: fast ? 22 : 52 }); sfx('brush', o[3]); W.live = i; const L = { pencil: .7 }; for (const c of DAYS) L[c] = W.q.ops.slice(0, i + 1).some(p => p[3] === c) ? 1 : .3; music('book', L); }
  function endLetter() { W.st = 'end'; W.t = 0; W.menu = 3; /* курсор на «Дальше»: пробел по привычке ведёт к титрам */ music('book', { pencil: 1, blue: 1, red: 1, yellow: 1 }); }
  const END = [['Сохранить картинками', () => Export.open()], ['Перечитать письмо', () => { Letter.start(); W.re = 1; }], ['Перечитать книгу', () => { W.seen = 5; W.wr = 0; turnBack(); }], ['Дальше', () => W.then ? W.then() : typeof Title !== 'undefined' && Title.credits()]], endBox = i => ({ x: 268, y: 66 + i * 37, w: 186, h: 30 });
  function turnBack() { W.st = 'cover'; W.n = -1; W.t = 0; W.seen = 5; sfx('page'); }
  function update() {
    const t = takeTap(); W.t++; if (Export.on) { Export.update(); return; }
    if (W.then && W.st !== 'turn' && !Letter.on() && (hit.esc || t && t.x < 78 && t.y < 32)) { sfx('ok'); W.then(); return; } // книгу открыли из меню: выйти можно с любой страницы
    const back = hit.l || hit.u && W.st === 'page' || t && t.x < 90 && W.st !== 'end' && !Letter.on(), go = !back && (okHit() || hit.r || t);
    if (W.st === 'turn') { const q = W.turn; if (++q.t >= q.len) { W.st = W.next; W.turn = null; W.t = 0; } return; }
    if (W.st === 'cover') { if (go && W.t > 12) turnTo(0, 1); return; }
    if (W.st === 'page') {
      const items = nItems(); if (W.n < 5) { // кляксы одна за другой, фраза проступает вместе со своей
        if (W.live < items - 1 && W.t >= 14 + (W.live + 1) * 46) reveal(W.live + 1);
        for (let j = 0, m = 0; j < W.q.items.length; j++) if (W.q.items[j].c) { if (m <= W.live && W.k[j] < 1) W.k[j] = Math.min(1, W.k[j] + 1 / 44); m++; }
        const ks = W.q.items.map((o, j) => o.c ? W.k[j] : -1).filter(k => k >= 0), full = ks.filter(k => k >= 1).length; if (full !== W.shown && W.shown < 3) { W.shown = full; replate(); }
        const busy = full < items; if (back && W.n > 0) return turnTo(W.n - 1, -1); if (back) return turnTo(-1, -1); if (go && busy && W.t > 6) { while (W.live < items - 1) reveal(W.live + 1, true); W.k = [1, 1, 1]; W.shown = items; replate(); return; } if (go && !busy) turnTo(W.n + 1, 1); return;
      }
      if (W.live < items - 1 && W.t >= 14 + (W.live + 1) * 26 && W.shown < 3) reveal(W.live + 1); if (back) return turnTo(4, -1);
      if (W.t > 100 || W.shown === 3) { const all = lastLines().total, ch = lineEnd(W.wr); if (W.wr < all) { if (W.hush > 0) W.hush--; else { const n = Math.min(all, W.wr + (held.r || W.fast ? 7 : 2.7)); if (ch && n >= ch && W.wr < ch) { W.wr = ch; W.hush = W.fast ? 6 : ch === STOPS[STOPS.length - 2] ? 90 : 44; /* перед «Просто все пришли.» рука ждёт дольше */ } else W.wr = n; } if (go) W.fast = 1; } else { W.after = (W.after || 0) + 1; if (go && W.after > 20) { W.after = 0; turnTo(6, 1); } } } return;
    }
    if (W.st === 'shut') { if (W.t === 26) sfx('meow'); if (W.t === 34) sfx('land'); if (go && W.t > 60) Letter.start(); return; }
    if (Letter.on()) return Letter.update(t, go || back);
    if (W.st === 'end') { if (W.t < 60) { if (go || back) W.t = 60; return; } const old = W.menu; if (hit.u) W.menu = (W.menu + 3) % 4; if (hit.d) W.menu = (W.menu + 1) % 4; let act = okHit(); if (t) { act = false; END.forEach((_, i) => { const b = endBox(i); if (t.x > b.x - 6 && t.x < b.x + b.w + 6 && t.y > b.y - 4 && t.y < b.y + b.h + 4) { W.menu = i; act = true; } }); } if (W.menu !== old) sfx('menu'); if (act && W.t > 78) { sfx('ok'); END[W.menu][1](); } }
  }
  // Где кончается предложение: там рука отдыхает
  let STOPS = null; function lineEnd(d) { if (!STOPS) { STOPS = []; for (const l of lastLines()) { [...l.s].forEach((ch, i) => { if (ch === '.') STOPS.push(l.from + Hand.length(l.lay.slice(0, Hand.lay(l.s.slice(0, i + 1), l.h, 'anya').length))); }); } } return STOPS.find(s => s > d + .01); }
  // Перелистывание: лист складываем из полос, у корешка он ниже, на весу выше и темнее
  function flap(g, src, right, w, lift, shade, x0, x1) {
    const N = 14, sx0 = right ? MID : x0, span = right ? x1 - MID : MID - x0; for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, sx = right ? MID + a * span : MID - b * span, bow = Math.sin(a * Math.PI * .55) * lift, dx = right ? MID + a * w : MID - b * w, dw = w / N + .6, up = bow * 9; g.drawImage(src, sx * S, 0, span / N * S, 540, dx, -up, dw, 270 + up * 1.4); if (shade > 0) { g.globalAlpha = shade * (.35 + .65 * a); g.fillStyle = '#3a2030'; g.fillRect(dx, 11 - up, dw, 247 + up * 1.4); g.globalAlpha = 1; } }
  }
  function drawTurn(g) {
    const q = W.turn, p = ease(clamp01(q.t / q.len)), a = p * Math.PI, w = Math.abs(Math.cos(a)), lift = Math.sin(a), x0 = q.cover ? 11 : 20, x1 = q.cover ? 469 : 460, f = q.dir > 0; const half = (src, right) => g.drawImage(src, right ? 480 : 0, 0, 480, 540, right ? 240 : 0, 0, 240, 270);
    // сдвиг закрытой книги к середине стола
    const sh = q.cover ? (W.to < 0 ? lerp(0, -113, p) : W.to === 0 ? lerp(-113, 0, p) : lerp(0, 113, p)) : 0; g.save(); g.translate(sh, 0); half(f ? A : B, false); half(f ? B : A, true); const first = p < .5, src = first ? A : B, right = f === first, sp = (right ? x1 - MID : MID - x0) * w; if (sp > .5) { g.save(); g.globalAlpha = 1; flap(g, src, right, sp, lift, lift * .3, x0, x1); g.restore(); } g.restore();
  }
  let CATS = null; const cats = () => CATS || (CATS = { sit: plain('cat', 'sit0', { k: 4 }), wow: plain('cat', 'happy', { k: 4 }), zz: plain('cat', 'sleep0', { k: 4 }), z1: plain('cat', 'sleep1', { k: 4 }), s1: plain('cat', 'sit1', { k: 4 }) });
  function bubble(g, s, x, y, a = 1, col = '#a06a3c') { const w = width(s, 17) + 24; g.save(); g.globalAlpha *= a; g.fillStyle = '#fffdf4'; g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath(); g.roundRect(x - w / 2, y - 17, w, 27, 8); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 14, y + 9.4); g.lineTo(x - 20, y + 20); g.lineTo(x - 4, y + 9.4); g.fill(); g.beginPath(); g.moveTo(x - 14, y + 10); g.lineTo(x - 20, y + 20); g.lineTo(x - 4, y + 10); g.stroke(); T(g, s, x, y + 2.5, { size: 17, align: 'center' }); g.restore(); }
  function arrow(g, x, y, d = 1, a = 1) { g.save(); g.globalAlpha *= a; g.strokeStyle = '#6b6474'; g.lineWidth = 1.8; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 5 * d, y - 5); g.lineTo(x + 1 * d, y); g.lineTo(x - 5 * d, y + 5); g.stroke(); g.restore(); }
  // ───── Письмо: Кот поднимает лапу → лист выезжает → строки пишутся рукой → подпись → игрок красит ─────
  // st: paw (лист растёт) → letter (пишем, листает игрок) → blot (кляксы и маленький Никита) → away (лист уезжает под лапу) → end
  const Letter = (() => {
    const X = 44, WD = 392, SIGN = 'Никита', SPEED = 6, FLOOR = 240, RISE = 16, GROW = 40; let L = null, text = null, tom = null;
    const B = { st: 'off', n: 0, q: [], used: {} };
    // Раскладка: буквы 12.5…10; не влезло и так — лист длиннее экрана и едет вверх, пока пишем
    function layout(txt) { // txt — другое письмо, для проверки
      const src = (txt ?? (typeof LETTER === 'string' ? LETTER : '')).replace(/\r/g, '').trim().split('\n').map(s => s.trim()), last = src[src.length - 1] || '', signed = last.length < 26 && /никита[\s.!)…]*$/i.test(last); // подписался сам — второй раз не подписываем
      for (let h = 12.5; ; h -= .5) {
        const out = []; let y = 0; src.forEach((s, i) => { if (!s) { y += h; return; } const own = Hand.has(s), ls = own ? Hand.wrap(s, h, WD, 'nik') : fold(s, h * 1.55, WD); ls.forEach(l => { const lay = own ? Hand.lay(l, h, 'nik', i + 3) : null; out.push({ s: l, own, lay, y: y + h, i, len: own ? Hand.length(lay) : width(l, h * 1.55) * 3 }); y += h * 2.15; }); y += h * .75; });
        const all = y + (signed ? 0 : h * 1.9); if (all >= 236 && h > 10) continue; const top = all < 236 ? Math.max(18, 133 - all / 2 + h * .4) : 24; for (const l of out) l.y += top;
        out.h = h; out.n = [...new Set(out.map(l => l.i))]; out.bottom = top + y; out.sum = out.n.map(i => out.filter(l => l.i === i).reduce((a, l) => a + l.len, 0)); const sh = h * 1.2, lay = Hand.lay(SIGN, sh, 'nik', 5); out.sign = signed ? null : { x: X + WD - Hand.width(SIGN, sh, 'nik') - 8, y: top + y + h * .9, h: sh, lay, len: Hand.length(lay) }; out.end = out.sign ? out.sign.y + 6 : out.bottom; return out;
      }
    }
    const on = () => W.st === 'paw' || W.st === 'letter' || W.st === 'blot' || W.st === 'away';
    function reset() { Object.assign(B, { st: 'off', n: 0, q: [], used: {}, t: 0, x: -30, y: 0, suit: '', face: 1, say: null, parts: [], idle: 0, c: 0, hint: 0 }); text = null; }
    function start(txt) { reset(); L = layout(txt); Object.assign(W, { st: 'paw', re: 0, t: 0, li: 0, lw: 0, lt: 0, sw: 0, rest: 0, cam: 0, peek: 0 }); music(null); sfx('paper'); }
    // Лист: k 0 — уголок под лапой, 1 — почти весь экран (низ листа за краем)
    function paper(g, k, px = 300, py = 188) {
      const e = ease(k), l = (a, b) => a + (b - a) * e, x = l(px, 14), y = l(py, 5), w = l(56, 452), h = l(30, 330); g.save(); g.translate(x + w / 2, y + h / 2); g.rotate((1 - e) * -.22); g.translate(-w / 2, -h / 2); g.fillStyle = 'rgba(24,8,20,.4)'; g.beginPath(); g.roundRect(2, 4, w, h, 3); g.fill(); g.fillStyle = PAGE; g.beginPath(); g.roundRect(0, 0, w, h, 2.5); g.fill(); g.strokeStyle = 'rgba(70,60,80,.35)'; g.lineWidth = .8; g.stroke();
      g.fillStyle = 'rgba(110,90,70,.12)'; for (let i = 0; i < 150; i++) g.fillRect(rnd(i) * (w - 2), rnd(i + 300) * (h - 2), .8, .7); g.restore();
    }
    // Кот держит лист лапой: рука из крупных точек, как сам Кот. k — насколько поднята
    function paw(g, x, y, k) {
      const a = [x + 24, y - 34], b = [x + 45, y - 10 - k * 34], pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * 5 * (1 - k)]); } const dot = (r, col, dy = 0) => { g.fillStyle = col; for (const [i, [px, py]] of pts.entries()) { const q = r + (i > 9 ? 1.6 : 0); for (let v = -q; v <= q; v += 2) { const m = Math.sqrt(Math.max(0, q * q - v * v)); g.fillRect(Math.round((px - m) / 2) * 2, Math.round((py + v + dy) / 2) * 2, Math.max(2, Math.round(m) * 2), 2); } } }; dot(8, '#1c120f'); dot(6, '#4a3228'); dot(3, '#6b4a3a', -2); g.fillStyle = '#1c120f'; for (const d of [-3, 3]) g.fillRect(Math.round((b[0] + d) / 2) * 2, Math.round((b[1] + 4) / 2) * 2, 2, 4);
    }
    const lift = () => W.st === 'away' ? 1 : clamp01(W.t / RISE) * (1 - clamp01((W.t - RISE - 26) / 12));
    function rise(g, x, y) { const k = clamp01((W.t - RISE) / GROW); if (k < .5) paw(g, x, y, lift()); if (W.t > RISE - 8) paper(g, k, x + 34, y - 16); if (k < .5) paw(g, x, y, lift()); }
    // Текст письма: li строк готово, у последней написано lw, подпись sw
    function words(g, li, lw, sw, tool) {
      let tip = null; for (const l of L) { const j = L.n.indexOf(l.i); if (j >= li) continue; let d = 1e9; if (j === li - 1) { d = lw; for (const q of L) { if (q === l) break; if (q.i === l.i) d -= q.len; } } if (d <= 0) continue; if (l.own) { const r = Hand.draw(g, l.s, X, l.y, L.h, 'nik', { lay: l.lay, len: d }); if (d < l.len) tip = r.tip; } else { g.save(); g.beginPath(); g.rect(X - 2, l.y - L.h * 2, d / 3 + 2, L.h * 3); g.clip(); T(g, l.s, X, l.y, { size: L.h * 1.55, col: Hand.HANDS.nik.col }); g.restore(); if (d < l.len) tip = [X + d / 3, l.y]; } }
      const s = L.sign; if (s && sw > 0) { const r = Hand.draw(g, SIGN, s.x, s.y, s.h, 'nik', { lay: s.lay, len: sw, p: 1.1 }); if (sw < s.len) tip = r.tip; if (sw >= s.len) swipe(g, s.x - 2, s.y + 5, Hand.width(SIGN, s.h, 'nik') + 2, 2.4, 'blue', 1, 4); } if (tool && tip) pencil(g, tip[0], tip[1], .62, .85); return tip;
    }
    const camBlot = () => { const f = L.filter((l, i) => !i || L[i - 1].i !== l.i).find(l => L.end - l.y <= 104); return Math.max(0, f ? f.y - 27 : L.end - 104); }, // сверху остаётся последняя мысль письма, снизу чистый лист
      camLine = () => { const i = L.n[Math.max(0, W.li - 1)]; let y = 0; for (const l of L) if (l.i === i) y = l.y; if (W.sw > 0 || W.li >= L.n.length && W.rest > 20) y = Math.max(y, L.end); return Math.max(0, y - 238); };
    const slide = to => { const d = to - W.cam; W.cam = Math.abs(d) < .3 ? to : W.cam + d * .11; };
    // ── Завтрашний день: проступает под кляксами на пустой части листа ──
    function tomorrow(g) {
      const cl = () => { g.beginPath(); g.roundRect(14, 5, 452, 330, 2.5); }; g.save(); cl(); g.clip(); R(g, grad(g, 0, 236, '#dff0fb', '#c4e4f8', '#a4d8f4', '#ffe6b4'), 0, 0, 480, 270); ball(g, 398, 138, 17, '#fff4b0', '#ffd048'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(g, '#ffdc70', 2.4, 398 + Math.cos(a) * 22, 138 + Math.sin(a) * 22, 398 + Math.cos(a) * 28, 138 + Math.sin(a) * 28); } for (const [x, y, k] of [[92, 140, .8], [276, 126, .6]]) for (const [a, b, r] of [[-26, 5, 11], [-10, -4, 15], [10, -3, 16], [27, 5, 11], [0, 7, 14]]) ball(g, x + a * k, y + b * k, r * k, '#fff', '#cfe0f4');
      for (const [y, a, w, c] of [[190, 16, 44, '#86bfe0'], [208, 12, 33, '#63b494']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 270); for (let x = 0; x <= 480; x += 4) g.lineTo(x, y - Math.sin(x / w + y) * a); g.lineTo(480, 270); g.fill(); } for (let i = 0; i < 9; i++) tree(g, 26 + i * 53 + rnd(i) * 14, 232, 32 + rnd(i + 5) * 26, TREES[i * 3 % 4], i + 2);
      R(g, '#58ac4c', 0, 230, 480, 40); R(g, '#92e06c', 0, 230, 480, 3); g.fillStyle = '#d8a468'; g.beginPath(); g.moveTo(0, 241); for (let x = 0; x <= 480; x += 6) g.lineTo(x, 241 + Math.sin(x / 40) * 1.6); for (let x = 480; x >= 0; x -= 6) g.lineTo(x, 256 + Math.sin(x / 36) * 1.6); g.fill(); for (let i = 0; i < 22; i++) ball(g, 18 + rnd(i + 40) * 440, (i % 2 ? 234 : 262) + rnd(i) * 3, 2, ['#ffe060', '#ff7c94', '#fff'][i % 3], '#c86a4a'); g.restore();
    }
    function bake() { const base = g => { g.drawImage(desk(), 0, 0, 480, 270); paper(g, 1); }, w = g => { g.save(); g.beginPath(); g.rect(14, 5, 452, 265); g.clip(); g.translate(0, -W.cam); words(g, 99, 1e9, 1e9); g.restore(); }; text = canvas(480, 270, g => { base(g); w(g); }); tom = canvas(480, 270, g => { base(g); tomorrow(g); w(g); }); }
    // ── Маленький Никита: подбежит к любому цвету ──
    const SAY = { // по кругу, у каждого цвета свой счётчик
      blue: ['Подошёл! Тут мелко.', 'Плыву! Пешком.', 'Уже мокрый. Давай ещё.'], red: ['Подошёл! Отошёл! Подошёл!', 'Падаю! Сейчас помогу!', 'Выше некуда! А, есть.'], yellow: ['Подошёл. Теперь меня видно.', 'Кнопку так и не нашёл.', 'Тепло. Остаюсь.'], many: ['Иду! Иду! И туда иду!', 'По очереди! Хотя ладно.'] };
    const SPOTS = [[312, 206], [150, 196], [410, 190], [232, 184], [70, 208], [360, 158], [118, 154], [262, 226], [438, 226], [196, 148], [40, 160], [330, 236]];
    function blot(c, x, y) {
      if (!text) bake(); const p = x == null ? SPOTS[B.n % SPOTS.length] : [x, y]; if (B.n < 30) Paint.blob(p[0], p[1], 62 + rnd(B.n + 3) * 14, c, { t: 40, s: 300 + B.n * 13 }); B.n++; B.idle = 0; B.used[c] = (B.used[c] || 0); B.last = c; sfx('brush', c); const lay = { pencil: .5 }; for (const k of DAYS) lay[k] = B.used[k] != null ? 1 : 0; music('book', lay);
      B.q.push({ c, x: Math.max(44, Math.min(436, p[0])) }); if (B.q.length > 6) B.q.splice(0, B.q.length - 6); if (B.st === 'off') { B.st = 'run'; B.x = B.q[0].x > 240 ? -24 : 504; } if (B.q.length === 4 && B.st === 'run') tell('many'); // за всеми не успеть, но он старается
    }
    function tell(k) { const i = B['s' + k] = (B['s' + k] ?? -1) + 1; B.say = { s: SAY[k][i % SAY[k].length], t: 0, up: { red: 42, blue: 28 }[k] || 0 }; }
    const spray = (n, x, y, col, o = {}) => { for (let i = 0; i < n && B.parts.length < 80; i++) { const a = -Math.PI * (.15 + .7 * rnd(B.n * 7 + i)), v = (o.v || 2.4) * (.6 + rnd(i + B.t) * .8); B.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? .13, t: 0, life: o.life || 40, col, star: o.star }); } };
    function nikita() {
      B.t++; if (B.say && ++B.say.t > 130) B.say = null; B.parts = B.parts.filter(p => { p.x += p.vx; p.y += p.vy; p.vy += p.g; return ++p.t < p.life; }); if (B.st === 'off') return;
      if (B.st === 'idle') { if (B.q.length) { B.st = 'run'; B.t = 0; } return; }
      if (B.st === 'run') { const to = B.q[0], d = to.x - B.x, v = 3 + B.q.length * .7; B.face = d < 0 ? -1 : 1; if (Math.abs(d) > v) { B.x += v * B.face; if (B.t % 12 === 0) sfx('step'); return; } B.x = to.x; B.q.shift(); B.st = 'act'; B.t = 0; B.suit = to.c; B.y = 0; tell(to.c); if (to.c === 'blue') sfx('jump'); if (to.c === 'red') sfx('bounce'); if (to.c === 'yellow') { sfx('light'); spray(12, B.x, FLOOR - 40, '#ffe264', { star: 1, g: .02, v: 1.6, life: 60 }); } return; }
      const long = B.q.length ? 46 : 96; if (B.suit === 'blue') { B.y = B.t < 26 ? Math.sin(B.t / 26 * Math.PI) * 30 : 0; if (B.t === 26) { sfx('splash'); spray(22, B.x, FLOOR - 2, '#58a8f0'); } } if (B.suit === 'red') { const p = B.t % 30, n = Math.floor(B.t / 30), h = [46, 36, 24][n] || 0; B.y = Math.sin(p / 30 * Math.PI) * h; if (p === 0 && n && n < 3) { sfx('bounce'); spray(5, B.x, FLOOR, '#f07088', { v: 1.6 }); } } if (B.suit === 'yellow' && B.t % 24 === 0) spray(3, B.x, FLOOR - 46, '#ffe264', { star: 1, g: .01, v: 1.3, life: 50 });
      if (B.t >= long && B.y < 2) { B.st = 'idle'; B.y = 0; B.t = 0; }
    }
    function drawNikita(g) {
      if (B.st !== 'off') { const pre = B.suit ? B.suit + '.' : '', air = B.y > 3, f = B.st === 'run' ? pre + 'run' + Math.floor(B.t / 5) % 4 : air ? pre + 'jump' : B.st === 'idle' && B.t > 200 && !B.q.length ? 'doze' : B.st === 'act' && B.suit === 'blue' && B.t > 30 ? 'blue.idle' + (B.t % 60 > 52 ? 1 : 0) : pre + 'idle' + (B.t % 170 > 160 ? 1 : 0);
        if (B.suit === 'blue' && B.st !== 'run') { const k = B.st === 'act' ? clamp01((B.t - 20) / 14) : 1; for (const [r, col] of [[30, '#1f5fc4'], [28, '#4f94e8']]) { g.fillStyle = col; g.beginPath(); g.ellipse(B.x, FLOOR + 1, r * k, 6 * k, 0, 0, TAU); g.fill(); } g.strokeStyle = '#cfe6ff'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(B.x, FLOOR + 1, 12 * k + (B.t % 40) / 40 * 14 * k, 3.4 * k, 0, 0, TAU); g.stroke(); }
        if (B.suit === 'red' && B.st === 'act') { g.fillStyle = '#b8283e'; g.beginPath(); g.ellipse(B.x, FLOOR + 1, 22, air ? 5 : 3, 0, 0, TAU); g.fill(); g.fillStyle = '#ea5468'; g.beginPath(); g.ellipse(B.x, FLOOR - (air ? 1 : 0), 20, air ? 4 : 2, 0, 0, TAU); g.fill(); }
        if (B.suit === 'yellow' && B.st !== 'run') { const r = 54 + Math.sin(B.t / 14) * 4, q = g.createRadialGradient(B.x, FLOOR - 32, 6, B.x, FLOOR - 32, r); q.addColorStop(0, 'rgba(255,236,130,.7)'); q.addColorStop(1, 'rgba(255,220,90,0)'); g.fillStyle = q; g.fillRect(B.x - r, FLOOR - 32 - r, r * 2, r * 2); }
        g.fillStyle = 'rgba(60,30,60,.25)'; g.beginPath(); g.ellipse(B.x, FLOOR + 1, 15 - B.y * .1, 2.6, 0, 0, TAU); g.fill(); Paint.put(g, nik(f), B.x, FLOOR + 1 - B.y, { flip: B.face < 0 }, false); }
      for (const p of B.parts) { g.globalAlpha = 1 - p.t / p.life; g.fillStyle = p.col; if (p.star) { g.fillRect(p.x - .7, p.y - 3, 1.4, 6); g.fillRect(p.x - 3, p.y - .7, 6, 1.4); } else { g.beginPath(); g.arc(p.x, p.y, 1.9, 0, TAU); g.fill(); } } g.globalAlpha = 1;
      if (B.say && B.st !== 'off') { const w = width(B.say.s, 15) + 20, x = Math.max(22 + w / 2, Math.min(458 - w / 2, B.x)), y = FLOOR - 82 - (B.say.up || 0), a = Math.min(1, B.say.t / 6, (130 - B.say.t) / 10); g.save(); g.globalAlpha = Math.max(0, a); g.fillStyle = '#fffdf4'; g.strokeStyle = '#2456b8'; g.lineWidth = 1.6; g.beginPath(); g.roundRect(x - w / 2, y - 15, w, 23, 7); g.fill(); g.stroke(); const tx = Math.max(x - w / 2 + 10, Math.min(x + w / 2 - 10, B.x)); g.beginPath(); g.moveTo(tx - 5, y + 7.4); g.lineTo(tx, y + 15); g.lineTo(tx + 5, y + 7.4); g.fill(); g.beginPath(); g.moveTo(tx - 5, y + 8); g.lineTo(tx, y + 15); g.lineTo(tx + 5, y + 8); g.stroke(); T(g, B.say.s, x, y + 2, { size: 15, align: 'center' }); g.restore(); }
    }
    const NK = {}, nik = f => NK[f] || (NK[f] = plain('nik', f, { k: 1 }));
    const world = (q, ink) => q.drawImage(ink ? text : tom, 0, 0, 480, 270);
    // Подсказка: три кляксы с клавишами. Появляется, только если игрок ждёт
    function hint(g, a) { DAYS.forEach((c, i) => { const x = (B.n ? 80 : 190) + i * 50, y = 176 + Math.sin(W.t / 16 + i) * 2.5, s = keyName(c); g.save(); g.globalAlpha = a; splat(g, x, y, 15, c, i + 3); if (s) T(g, s, x, y + 5.5, { size: 15, align: 'center', col: '#fff', line: COL[c][0], lw: 3 }); g.restore(); }); }
    function paint() { W.st = 'blot'; W.t = 0; B.idle = 0; B.auto = 0; Paint.reset(); if (!W.old && typeof Save !== 'undefined') { Save.data.done = 1; Save.store(); } }
    // Пропуск только из паузы и после вопроса. Перечитывали — сразу назад к книге
    const skippable = () => W.st === 'paw' || W.st === 'letter'; function skip() { if (!skippable()) return; if (W.re) { endLetter(); return; } W.li = L.n.length; W.lw = 1e9; W.sw = 1e9; paint(); }
    function leave() { if (!text) bake(); W.shot = canvas(480, 270, g => { Paint.frame(g, 0, 0, world); g.imageSmoothingEnabled = false; B.say = null; drawNikita(g); }); W.st = 'away'; W.t = 0; sfx('paper'); }
    function update(t, go) {
      const all = L.n.length; if (W.st === 'paw') { if (go && W.t > 6 && W.t < RISE + GROW) W.t = RISE + GROW; if (W.t === RISE) sfx('page'); if (W.t >= RISE + GROW + 4) { W.st = 'letter'; W.t = 0; } return; }
      if (W.st === 'letter') {
        const full = W.li ? L.sum[W.li - 1] : 0; if (held.u) W.peek = Math.max(-W.cam, W.peek - 4); else W.peek *= .85; slide(camLine());
        if (!W.li) { if (W.t > 14 || go) { if (all) { W.li = 1; W.lw = 0; } else W.li = 0; if (!all && W.rest < 60) W.rest = 60; } if (all) return; }
        if (all && W.lw < full) { W.lw = go ? full : W.lw + SPEED * (held.r ? 3 : 1); if (W.t % 9 === 0) sfx('type', 'nik'); W.lt = 0; return; } W.lt++;
        if (W.li < all) { if (go) { W.li++; W.lw = 0; } return; } const sl = L.sign ? L.sign.len : 0; if (++W.rest < 60 && !go) return; if (W.sw < sl) { W.rest = 60; W.sw = go && W.sw > 0 ? sl : W.sw + 3; return; } if (W.rest > 105 || go) paint(); return;
      }
      if (W.st === 'blot') {
        slide(camBlot()); if (W.cam !== camBlot() && W.t < 90) { if (!hit.blue && !hit.red && !hit.yellow && !t && !(W.t > 30 && (hit.ok || hit.j))) return; } W.cam = camBlot(); let done = hit.ok || hit.j || hit.r; if (t && t.x > 424 && t.y > 222) done = true; else if (t) { B.c = (B.c + 1) % 3; blot(DAYS[(B.c + 2) % 3], Math.max(24, Math.min(456, t.x)), Math.max(118, Math.min(262, t.y))); }
        for (const c of DAYS) if (hit[c]) { hit[c] = 0; blot(c); } nikita(); B.idle++;
        if (done && W.t > 30) { if (!B.n) { blot('blue'); B.auto = 1; } else if (B.st !== 'run' && B.idle > 50) leave(); } return; // пробел по привычке не должен пропустить кляксы: первый ставит её сам
      }
      if (W.t >= 34) endLetter();
    }
    function draw(g) {
      if (W.st === 'blot') { if (W.cam === camBlot() && !text) bake(); if (text) { Paint.frame(g, 0, 0, world); g.imageSmoothingEnabled = false; drawNikita(g); if (!B.n && B.idle > 210) hint(g, clamp01((B.idle - 210) / 30)); else if (B.auto && B.n === 1 && B.idle > 110) hint(g, clamp01((B.idle - 110) / 30)); if (B.idle > (B.n ? 150 : 330)) arrow(g, 452, 250, 1.3, .6 + .35 * Math.sin(W.t / 14)); return; } }
      g.drawImage(desk(), 0, 0, 480, 270);
      if (W.st === 'away') { coverFront(g, 236, true); const x = 124, y = 194, k = 1 - clamp01(W.t / 26); g.fillStyle = 'rgba(30,10,24,.28)'; g.beginPath(); g.ellipse(x, 192, 52, 8, 0, 0, TAU); g.fill(); Paint.put(g, cats().sit, x, y, {}, false); if (k < .35) paw(g, x, y, clamp01(k * 4)); if (k > 0) { const e = ease(k), l = (a, b) => a + (b - a) * e; g.save(); g.translate(l(x + 60, 240), l(y - 4, 135)); g.rotate((1 - e) * -.22); g.scale(l(.12, 1), l(.12, 1)); g.drawImage(W.shot, 28, 10, 904, 530, -226, -130, 452, 265); g.restore(); } return; }
      paper(g, 1); g.save(); g.beginPath(); g.rect(14, 5, 452, 265); g.clip(); g.translate(0, -(W.cam + W.peek)); words(g, W.li, W.lw, W.sw, true); g.restore(); if (W.li && W.li < L.n.length && W.lw >= L.sum[W.li - 1] && W.lt > 20) arrow(g, 452, 250, 1, .5 + .3 * Math.sin(W.t / 14));
    }
    // Для сохранения картинками: длинное письмо делим по строкам
    function pages(txt) { L = layout(txt); const out = [[]]; let top = 0; for (const l of L) { if (l.y + 10 - top > 262) { top = l.y - L.h * 1.9 - 14; out.push([]); } out[out.length - 1].push(l); out[out.length - 1].top = top; } const p = out[out.length - 1]; p.top = p.top || 0; if (L.sign && L.end - p.top > 266) { out.push([]); out[out.length - 1].top = L.sign.y - 120; } return out; }
    function page(g, i) { const keep = L, P = pages(), p = P[i]; g.fillStyle = PAGE; g.fillRect(0, 0, 480, 270); g.save(); g.translate(0, -p.top); for (const l of p) if (l.own) Hand.draw(g, l.s, X, l.y, L.h, 'nik', { lay: l.lay }); else T(g, l.s, X, l.y, { size: L.h * 1.55, col: Hand.HANDS.nik.col }); if (i === P.length - 1 && L.sign) Hand.draw(g, SIGN, L.sign.x, L.sign.y, L.sign.h, 'nik', { lay: L.sign.lay, p: 1.1 }); g.restore(); if (keep) L = keep; }
    return { on, skippable, skip, start, reset, layout, update, draw, rise, pages, page, B, SAY, words };
  })();
  // Строка конца главы: полоска тетради, почерк Ани, карандаш. t — тики с начала, всё состояние снаружи. Возвращает true, когда дописано
  //   Book.chapterLine(ctx, text, t, { x: 240, y: 216, w: 400, h: 11, speed: 5, cat: 'три слова Кота' }) — y: середина полоски
  const LINEMEMO = new Map(); function lineLay(s, o) {
    const w = o.w || 400, h = o.h || 11, key = s + '|' + w + '|' + h; let L = LINEMEMO.get(key); if (!L) { const ls = Hand.wrap(s, h, w - 56, 'anya'); let from = 0; L = ls.map((l, i) => { const lay = Hand.lay(l, h, 'anya', i + 2), len = Hand.length(lay), r = { l, lay, len, from }; from += len; return r; }); L.total = from; if (LINEMEMO.size > 12) LINEMEMO.clear(); LINEMEMO.set(key, L); } return L;
  }
  function chapterLine(g, s, t, o = {}) {
    const w = o.w || 400, h = o.h || 11, L = lineLay(s, o);
    const step = h * 2.15, H = L.length * step + 16, x = (o.x ?? 240) - w / 2, y = (o.y ?? 216) - H / 2, k = ease(clamp01(t / 16)), d = Math.max(0, t - 20) * (o.speed || 5), done = d >= L.total; g.save(); g.globalAlpha *= clamp01(t / 8); g.translate(0, (1 - k) * 18); sheet(g, x, y, w, H, { rot: -.006 }); g.save(); g.beginPath(); g.rect(x, y, w, H); g.clip(); L.forEach((l, i) => line(g, 'rgba(90,140,210,.35)', .8, x + 6, y + 8 + (i + 1) * step - step * .22, x + w - 6, y + 8 + (i + 1) * step - step * .22)); line(g, 'rgba(230,90,110,.5)', .9, x + 20, y, x + 20, y + H); g.restore();
    let tip = null; L.forEach((l, i) => { if (d > l.from) { const r = Hand.draw(g, l.l, x + 28, y + 8 + (i + 1) * step - step * .3, h, 'anya', { lay: l.lay, len: d - l.from, p: 1.25 }); if (d < l.from + l.len) tip = r.tip; } }); if (t < 20) tip = [x + 28, y + 8 + step * .7]; if (!done && tip) pencil(g, tip[0], tip[1], .62, .8);
    if (o.cat && done) { const a = clamp01((d - L.total) / (o.speed || 5) / 14 - 1.5); if (a > 0) { g.globalAlpha *= a; const cw = Hand.width(o.cat, h * .72, 'cat'); sheet(g, x + w - cw - 40, y + H - 5, cw + 32, h * 1.9, { rot: .012, col: '#fff4dc' }); Hand.draw(g, o.cat, x + w - cw - 32, y + H - 5 + h * 1.25, h * .72, 'cat'); doodle(g, 'cat', x + w - 17, y + H - 5 + h * 1.05); } } g.restore(); return done;
  }
  function draw() { drawBook(); if (W.then && W.st !== 'turn' && !Letter.on()) { sheet(c, 5, 2, 62, 16, { rot: -.012 }); Hand.draw(c, '« назад', 12, 13.6, 6, 'anya', { p: 1.6 }); } }
  // Намёк на другое прохождение: каким Кот не был. Лежит рядом со спящим Котом, письма не касается
  const OTHER = { blue: 'Кот мог быть и мокрым.', red: 'Кот мог быть и львом.', yellow: 'Кот мог и светиться.' }, other = () => { const c = colorOf('cat'); return OTHER[{ blue: 'red', red: 'yellow' }[c] || 'blue']; };
  function drawBook() {
    const g = c; if (Letter.on() && W.st !== 'paw') return Letter.draw(g); g.drawImage(desk(), 0, 0, 480, 270); if (W.st === 'turn') { drawTurn(g); return; }
    if (W.st === 'cover') { g.save(); g.translate(-113, 0); coverFront(g); g.restore(); if (W.t > 40) { g.save(); g.lineWidth = 3; sheet(g, 392, 118, 44, 30, { rot: .03 }); arrow(g, 416, 133, 1.5, .7 + .3 * Math.sin(W.t / 12)); g.restore(); } return; }
    if (W.st === 'page') { drawPage(g); if (W.n === 5) writeLast(g, W.wr, W.wr < lastLines().total && (W.t > 80 || W.shown === 3)); else { const L = layout(W.n + 1), b = L.blocks[W.shown], j = b ? b.i : -1; if (b && W.k[j] > .25) phrase(g, L, b, clamp01((W.k[j] - .25) / .75)); } const busy = W.n < 5 ? W.shown < L0() : W.wr < lastLines().total; if (!busy) arrow(g, 451, 250, 1, .55 + .35 * Math.sin(W.t / 12)); return; }
    if (W.st === 'shut' || W.st === 'end' || W.st === 'paw') { const e = W.st === 'end', x = e || W.st === 'paw' && W.re ? 236 : 353; coverFront(g, x, true); const k = e || W.st === 'paw' ? 1 : clamp01((W.t - 14) / 20), y = 194 - (1 - k) * 210 * (1 - k * .3), C = cats(); if (k > 0) { g.fillStyle = 'rgba(30,10,24,.28)'; g.beginPath(); g.ellipse(x - 112, 192, 52 * k, 8 * k, 0, 0, TAU); g.fill(); Paint.put(g, e ? W.t % 100 < 50 ? C.zz : C.z1 : W.t > 60 && W.t % 200 > 186 ? C.wow : W.t % 80 < 40 ? C.sit : C.s1, x - 112, y, {}, false); } if (W.st === 'paw') return Letter.rise(g, x - 112, y); if (!e && W.t > 48) bubble(g, 'Теперь моя.', x - 40, 58, clamp01((W.t - 48) / 8));
      if (e && W.t > 170) { const s = other(), h = 6.8, w = Hand.width(s, h), a = clamp01((W.t - 170) / 30); g.save(); g.globalAlpha = a; sheet(g, 361 - w / 2 - 10, 222, w + 20, 21, { rot: -.012, col: '#fff4dc' }); Hand.draw(g, s, 361 - w / 2, 235.5, h, 'anya', { p: 1.4 }); g.restore(); }
      if (e && W.t >= 60) END.forEach(([s], i) => { const b = endBox(i), on = W.menu === i, h = 7.6, hx = b.x + (b.w - Hand.width(s, h)) / 2, hy = b.y + 15 + h * .5; sheet(g, b.x, b.y, b.w, b.h, { rot: (i - 1.5) * .006 }); if (on) swipe(g, b.x + 6, b.y + 5, b.w - 14, b.h - 10, DAYS[i % 3], 1, i + 2); if (on) Hand.draw(g, s, hx, hy, h, 'anya', { col: COL[DAYS[i % 3]][0], p: 3.6, seed: i + 2 }); Hand.draw(g, s, hx, hy, h, 'anya', { col: on ? '#fff' : INK, p: 1.65, seed: i + 2 }); }); }
  }
  const L0 = () => layout(W.n + 1).blocks.length;

  // ───── Сохранить картинками: обложка, шесть разворотов, письмо. Холст чистый (всё в base64), поэтому работает и с file:// ─────
  const Export = (() => {
    let N = 8; const NAMES = ['oblozhka', 'dom', 'universitet', 'bank', 'les', 'doroga-domoy', 'vecher', 'pismo'], MOB = () => Core.touch; let box = null, i = 0, list = [], long = null, keep = null;
    function pageTo(g, n) { // g уже в игровых единицах
      g.imageSmoothingEnabled = true; if (n >= 7) return Letter.page(g, n - 7); g.drawImage(desk(), 0, 0, 480, 270); if (n === 0) { g.save(); g.translate(-113, 0); coverFront(g); g.restore(); return; }
      const q = spread(n - 1), tmp = mk(960, 540), low = mk(960, 540), tg = wipe(tmp); plate(g, n - 1, 3); plate(wipe(low), n - 1, 3); Paint.reset({ ops: q.ops }); picture(tg, q, () => 1, low); g.imageSmoothingEnabled = false; g.drawImage(tmp, 0, 0, 480, 270); if (n === 6) writeLast(g, 1e9);
    }
    const page = (n, w = 1920) => { const q = mk(w, w * 9 / 16), g = q.getContext('2d'); g.scale(w / 480, w / 480); pageTo(g, n); return q; };
    const css = 'position:fixed;inset:0;z-index:99;overflow:auto;background:#efe7d6;color:#33313f;font:700 17px RubikA,"Trebuchet MS",sans-serif;text-align:center;padding:18px max(14px,env(safe-area-inset-left)) 40px;-webkit-overflow-scrolling:touch;touch-action:pan-y pinch-zoom;user-select:none', btn = 'font:inherit;color:#fff;background:#2c62b8;border:0;border-radius:10px;padding:13px 20px;margin:6px;min-height:48px;cursor:pointer';
    const save = (blob, name) => { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); };
    const files = () => list.map((q, n) => new File([q.blob], q.name, { type: 'image/png' }));
    function open() {
      if (box) return; keep = Paint.dump(); N = 7 + Letter.pages().length; i = 0; list = []; long = mk(1440, 810 * N); box = document.createElement('div'); box.id = 'anyaBook'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Книга картинками'); box.style.cssText = css;
      box.innerHTML = '<div data-t style="font-size:22px;margin:6px 0 4px">Рисую страницы…</div><div data-b></div><div data-l style="max-width:860px;margin:10px auto"></div>'; for (const n of ['pointerdown', 'pointerup', 'touchstart']) box.addEventListener(n, e => e.stopPropagation());
      box.addEventListener('keydown', e => { e.stopPropagation(); if (e.code === 'Escape') { e.preventDefault(); close(); } }); document.body.appendChild(box);
    }
    function button(s, f, ghost) { const b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.style.cssText = btn + (ghost ? ';background:#fffdf4;color:#33313f;box-shadow:inset 0 0 0 2px #33313f' : ''); b.onclick = f; box.querySelector('[data-b]').appendChild(b); return b; }
    function ready() {
      Paint.reset({ ops: keep || [] }); box.querySelector('[data-t]').textContent = MOB() ? 'Готово. Можно зажать любую страницу и сохранить' : 'Готово'; const first = button('Скачать одной картинкой', () => long.toBlob(b => save(b, 'anya-kniga.png'), 'image/png'));
      let share = false; try { share = !!(navigator.canShare && navigator.canShare({ files: files().slice(0, 1) })); } catch (e) { /* нет такой кнопки */ } if (share && MOB()) button('Поделиться', () => navigator.share({ files: files() }).catch(() => {})); button('Скачать по страницам', () => list.forEach((q, n) => setTimeout(() => save(q.blob, q.name), n * 400))); button('Закрыть', close, true); first.focus();
    }
    let busy = false;
    function update() { // по странице за тик: полоска не замирает
      if (!box) return; if (i < N) { if (busy) return; const n = i, q = page(n); long.getContext('2d').drawImage(q, 0, 810 * n, 1440, 810); busy = true; q.toBlob(b => { busy = false; i++; if (!box) return; const name = 'anya-' + (n + 1) + '-' + (NAMES[n] || 'pismo-' + (n - 6)) + '.png'; list.push({ blob: b, name }); const m = new Image(); m.src = URL.createObjectURL(b); m.alt = name; m.style.cssText = 'display:block;width:100%;height:auto;margin:12px 0;border-radius:6px;box-shadow:0 2px 10px #0004;-webkit-touch-callout:default;user-select:auto'; box.querySelector('[data-l]').appendChild(m); box.querySelector('[data-t]').textContent = 'Рисую страницы… ' + i + ' из ' + N; if (i === N) ready(); }, 'image/png'); return; }
      const bs = [...box.querySelectorAll('button')], at = bs.indexOf(document.activeElement); if (hit.l || hit.u) bs[(at - 1 + bs.length) % bs.length].focus(); if (hit.r || hit.d) bs[(at + 1) % bs.length].focus(); if (hit.ok || hit.j) (bs[at] || bs[0]).click(); if (hit.esc) close(); // геймпад
    }
    function close() { if (!box) return; for (const m of box.querySelectorAll('img')) URL.revokeObjectURL(m.src); box.remove(); box = null; list = []; long = null; busy = false; Paint.reset({ ops: keep || [] }); releaseAll(); cv.focus && cv.focus(); }
    return { open, update, close, page, get on() { return !!box; }, get count() { return list.length; }, get list() { return list; }, get N() { return N; } };
  })();

  // Рисунок главы для карты глав: в красках игрока или карандашом
  const thumbs = {}; function thumb(ch) { const q = spread(ch - 1), o = thumbs[ch]; if (o && o.key === q.key) return o.c; const keep = Paint.dump(), tmp = mk(960, 540), g = wipe(tmp), r = mk(PW * S, PH * S); Paint.reset({ ops: q.ops }); picture(g, q, () => 1); r.getContext('2d').drawImage(tmp, -PX * S, -PY * S); Paint.reset({ ops: keep }); thumbs[ch] = { key: q.key, c: r }; return r; }
  chapterLine.ticks = (s, o = {}) => 20 + Math.ceil(lineLay(s, o).total / (o.speed || 5)) + (o.cat ? 40 : 0);
  const self = {
    id: 'book', music: 'book', enter, update, draw, tap: onTap, get pausable() { return !Export.on && (!W.then || Letter.on()); }, leave() { W.old = null; Export.close(); for (const k in baked) delete baked[k]; W.q = null; }, state: () => ({ st: W.st, n: W.n, shown: W.shown, wr: W.wr, li: W.li, menu: W.menu, blots: Letter.B.n, nik: Letter.B.st, wait: Letter.B.q.length }),
    open: then => goto(self, then), keep, kept: () => !!shelf(), text, cover, layout, thumb, DAY, LAST, notes: ch => notesOf(ch - 1), letter: Letter.layout, Letter, chapterLine, layoutOf, export: Export, spread, go(n) { W.seen = 5; if (n < 5) W.wr = 0; openPage(n, true); W.st = 'page'; W.t = 0; W.fast = 0; W.after = 0; }, W,
    kit: { S, COL, INK, PAGE, DAYS, PW, PH, BACK, rnd, clamp01, ease, canvas, T, width, fold, splat, swipe, sheet, pencil, Hand, onTap, takeTap, okHit, sfx, music, actor, plain, thing, R, poly, line, ball, grad, tree, TREES, table, bubble, arrow, suitcase, hall, DOORX, colorOf, slothCount, data, bookBase, desk },
  };
  return self;
})();
