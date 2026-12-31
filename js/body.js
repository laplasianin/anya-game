// Тело: прямоугольник против прямоугольников. Чистая функция: меняет только b. Ею же ходит бот, заглядывая вперёд.
//   b = { x, y (подошвы), w, h, vx, vy, on, face }; i = { l, r, u, d, j (держат), jp (нажали) }; world = { solids, water, w, h }
//   b.ev за тик: jump, land (скорость удара), bounce, bump, drop, fall
// Поверхность: { x, y, w, h, one?, vx?, vy?, bounce?, slip?, carry?, climb?, hurt? }
const Body = (() => {
  const RUN = 2.35, ACC = .34, G = .34, JUMP = -6.6, CUT = -2.7, MAX = 7, COYOTE = 7, BUFFER = 7, STEP = 7;
  const make = (x, y, w = 18, h = 52) => ({ x, y, w, h, vx: 0, vy: 0, px: 0, on: false, face: 1, coyote: 0, buf: 0, thru: 0, hang: 0, jumped: false, climb: false, swim: false, ev: {} });
  const inX = (b, s, m = 0) => b.x + b.w / 2 - m > s.x && b.x - b.w / 2 + m < s.x + s.w, solid = s => !s.one && !s.climb;
  // Опора под ногами. За тик она могла сдвинуться на свою скорость
  function under(b, L, slack = 1.5) { let f = null; for (const s of L) if (!s.climb && inX(b, s) && !(s.one && b.thru > 0)) { const m = slack + Math.abs(s.vy || 0); if (Math.abs(s.y - b.y) <= m && (!f || s.y < f.y || s.y === f.y && f.one && !s.one)) f = s; } return f; }
  function moveX(b, d, L) {
    if (!d) return true; const hw = b.w / 2, to = b.x + d; let x = to, up = 0;
    for (const s of L) { if (!solid(s) || s.y >= b.y - .01 || s.y + s.h <= b.y - b.h + .01) continue; const a = s.x - hw, z = s.x + s.w + hw; if (d > 0 ? b.x <= a + 2.5 && to > a : b.x >= z - 2.5 && to < z) { if (b.on && b.y - s.y <= STEP && free(b, to, s.y, L)) { up = Math.max(up, b.y - s.y); continue; } x = d > 0 ? Math.min(x, a) : Math.max(x, z); } }
    b.x = x; if (up && x === to) b.y -= up; return x === to;
  }
  function free(b, x, y, L) { const hw = b.w / 2 - .5; for (const s of L) if (solid(s) && x + hw > s.x && x - hw < s.x + s.w && y - .5 > s.y && y - b.h + .5 < s.y + s.h) return false; return true; }
  function step(b, i, W) {
    const L = W.solids, ev = b.ev = {}; if (b.thru > 0) b.thru--; if (b.hang > 0) b.hang--;
    // 1. Едем вместе с опорой
    let s = b.on ? under(b, L) : null; b.rode = s && s.carry || 0; if (s) { b.y = s.y; if (s.vx) moveX(b, s.vx, L); if (s.carry) moveX(b, s.carry, L); if (W.w) b.x = clamp(b.x, b.w / 2, W.w - b.w / 2); }
    // 2. Вода: у предметов её держит Things, у страницы — выталкивание здесь
    let sea = null; for (const q of W.water || []) if (b.x > q.x && b.x < q.x + q.w && b.y > q.y - 2.6 && b.y - b.h * .4 < q.y + q.h) sea = q; b.swim = !!sea;
    // 3. Разгон: с места чуть резче, разворот ещё резче
    const dir = (i.r ? 1 : 0) - (i.l ? 1 : 0), top = RUN * (sea && !sea.o ? .75 : 1), slip = s && s.slip, turn = dir && b.vx * dir < 0; if (dir) b.face = dir;
    b.vx = near(b.vx, dir * top, slip ? (dir ? .1 : .035) : b.on ? (turn ? .62 : dir ? ACC : .42) : turn ? .42 : dir ? .28 : .15);
    if (b.px) { b.px *= b.on ? .86 : .96; if (Math.abs(b.px) < .1) b.px = 0; }
    // 4. Лестницы
    let lad = null; for (const q of L) if (q.climb && b.x > q.x - 4 && b.x < q.x + q.w + 4 && b.y > q.y && b.y - 20 < q.y + q.h) lad = q;
    if (lad && (i.u || i.d && !b.on || b.climb)) { if (!b.climb) { b.climb = true; b.vy = 0; } } else b.climb = false;
    // 5. Прыжок: «койот» и буфер
    if (i.jp) { if (i.d && s && s.one && !s.climb) { b.thru = 12; b.on = false; b.y += 1; b.vy = 1.2; ev.drop = 1; b.buf = b.coyote = 0; } else b.buf = BUFFER; } else if (b.buf > 0) b.buf--;
    if (b.buf > 0 && (b.on || b.coyote > 0 || b.climb || sea && b.y < sea.y + 34)) { b.vy = JUMP; b.on = b.climb = false; b.buf = b.coyote = 0; b.jumped = true; b.hang = 0; ev.jump = 1; s = null; }
    if (b.jumped && !i.j && b.vy < CUT) b.vy = CUT; if (b.vy >= 0) b.jumped = false;
    // 6. Тяготение
    if (b.climb) { b.vy = i.u ? -1.9 : i.d ? 2.1 : 0; b.vx *= .7; if (i.u && b.y - 2 <= lad.y) { b.vy = 0; b.y = lad.y; b.climb = false; b.on = true; } }
    else if (sea && !sea.o) { const deep = Math.min(1, (b.y - sea.y) / 26); b.vy = (b.vy + G - deep * .72) * .92; if (sea.vx) moveX(b, sea.vx, L); }
    else if (b.hang > 0 && b.vy > -1) b.vy = Math.min(b.vy, .25); else if (!s || b.vy < 0) b.vy = Math.min(MAX, b.vy + G); else b.vy = 0;
    // 7. Вбок
    const dx = b.vx + b.px; if (!moveX(b, dx, L)) { if (Math.abs(b.vx) > 1.5) ev.wall = 1; b.vx = 0; b.px = 0; } if (W.w) { const x = clamp(b.x, b.w / 2, W.w - b.w / 2); if (x !== b.x) { if (b.vx * (b.x - x) > 0) b.vx = 0; if (b.px * (b.x - x) > 0) b.px = 0; b.x = x; } } // край листа гасит только скорость наружу: от потока у края можно уйти
    // 8. По вертикали: проверяем весь путь, сквозь тонкое не проскочить
    const was = b.on, y0 = b.y, v = b.vy; b.on = false;
    if (v >= 0) {
      let f = null; const y1 = y0 + v + (was ? STEP : 0); // was: сходим по ступенькам вниз, не отрываясь
      for (const q of L) { if (q.climb || !inX(b, q) || q.one && b.thru > 0) continue; const dy = Math.max(0, -(q.vy || 0)); if (q.y >= y0 - (q.one ? 1.6 : 3) - dy && q.y <= y1 + .01 && (!f || q.y < f.y)) f = q; }
      if (f) { b.y = f.y; if (f.bounce) { b.vy = -f.bounce; b.jumped = false; b.coyote = 0; ev.bounce = f; } else { b.on = true; b.vy = 0; if (!was && v > 1) ev.land = v; } } else b.y = y0 + v;
    } else {
      let y = y0 + v; for (const q of L) { if (!solid(q) || !inX(b, q, .5)) continue; const e = q.y + q.h; if (y0 - b.h >= e - 3 && y - b.h < e) { // угол: подвинуть вбок, а не бить головой
        const a = b.x + b.w / 2 - q.x, z = q.x + q.w - b.x + b.w / 2; if (a < 8 && free(b, b.x - a, y, L)) { b.x -= a; continue; } if (z < 8 && free(b, b.x + z, y, L)) { b.x += z; continue; } y = Math.max(y, e + b.h); b.vy = 0; ev.bump = 1; } } b.y = y;
    }
    // 9. Нас накрыло твёрдым: выталкиваем туда, где ближе
    for (const q of L) if (solid(q) && inX(b, q, 1) && b.y > q.y + 2 && b.y - b.h < q.y + q.h - 2) { const up = b.y - q.y, a = b.x + b.w / 2 - q.x, z = q.x + q.w - b.x + b.w / 2; if (up < 26 && up <= Math.min(a, z) + 10) { b.y = q.y; b.vy = Math.min(0, b.vy); b.on = true; } else b.x += a < z ? -Math.min(a, 4) : Math.min(z, 4); }
    if (b.on) b.coyote = COYOTE; else if (ev.jump || ev.bounce) b.coyote = 0; else if (b.coyote > 0) b.coyote--;
    if (b.y > (W.h || VH) + 46) ev.fall = 1; return b;
  }
  return { make, step, under, free, RUN, JUMP, G };
})();
