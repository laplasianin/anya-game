// Сохранение. Ключ anna-1. Порча данных или запрет хранилища дают чистый старт в памяти, а не падение.
//   Save.data — всё состояние; Save.store() — записать; Save.commit(s) — цвета ключевых предметов страницы в память (при уходе);
//   Save.data.ch, page — последняя открытая страница; Save.data.far = [глава, страница] — самое дальнее место, просмотр глав его не трогает;
//   Save.color(id, def) — каким цветом игрок красил предмет; Save.has — есть что продолжать; Save.reset() — новая игра.
const MEMORY = ['dog', 'cloud', 'cat', 'door', 'book', 'bust', 'clerk', 'stamp', 'coat', 'sign', 'puddle', 'stump', 'spaghetti', 'kettle', 'nik', 'flower', 'printer', 'sloth'];
const Save = (() => {
  const KEY = 'anna-1', COLORS = ['blue', 'red', 'yellow'], obj = v => v && typeof v === 'object' && !Array.isArray(v);
  // Одно место правды: имя находки в сохранении. Записка — порядковый номер внутри главы (так её ждёт книга), ленивец — страница
  const NOTES = [['1.2', '1.3', '1.5'], ['2.2', '2.4', '2.5'], ['3.1', '3.3', '3.4'], ['4.1', '4.4', '4.5'], ['5.1', '5.2', '5.3']], pick = (kind, id) => { const c = +id[0], i = kind === 'notes' && NOTES[c - 1] ? NOTES[c - 1].indexOf(id) : -1; return i >= 0 ? `ch${c}.${i + 1}` : /^[1-5]\.\d$/.test(id) ? 'ch' + id : id; };
  const fresh = () => ({ v: 1, ch: 1, page: 0, seen: {}, mem: {}, notes: {}, sloths: {}, last: '', done: 0, top: 1, far: [1, 0], opt: { music: 1, sfx: 1, calm: 0 } });
  function clean(o) {
    const s = fresh(); if (!obj(o) || o.v !== 1) return s; const int = (v, a, b, d) => Number.isFinite(v) ? clamp(Math.floor(v), a, b) : d;
    s.ch = int(o.ch, 1, 5, 1); s.page = int(o.page, 0, 20, 0); s.top = Math.max(s.ch, int(o.top, 1, 5, 1)); { const F = Array.isArray(o.far) ? [int(o.far[0], 1, 5, 1), int(o.far[1], 0, 20, 0)] : [s.top, 0]; s.far = F[0] > s.ch || F[0] === s.ch && F[1] > s.page ? F : [s.ch, s.page]; } s.done = o.done ? 1 : 0; if (COLORS.includes(o.last)) s.last = o.last;
    for (const k of ['seen', 'notes', 'sloths']) if (obj(o[k])) for (const q in o[k]) if (o[k][q]) s[k][k === 'seen' ? q : pick(k, q)] = 1; // старые записи «1.3» переводим
    if (obj(o.mem)) for (const k of MEMORY) if (COLORS.includes(o.mem[k])) s.mem[k] = o.mem[k];
    if (obj(o.opt)) for (const k in s.opt) if (Number.isFinite(o.opt[k])) s.opt[k] = clamp(o.opt[k], 0, 1); return s;
  }
  let data = fresh();
  const S = {
    get data() { return data; }, get opt() { return data.opt; }, get has() { return data.ch > 1 || data.page > 0 || !!data.done || Object.keys(data.mem).length > 0; }, dev: false, clean, pick,
    load() { try { data = clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { data = fresh(); } return data; },
    store() { if (S.dev) return; try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* играем без сохранений */ } },
    reset() { const o = data.opt; data = fresh(); data.opt = o; S.store(); }, // настройки не сбрасываем
    commit(s) { for (const o of s.things) if (o.key && o.last) { const k = MEMORY.includes(o.id) ? o.id : o.kind; if (MEMORY.includes(k)) data.mem[k] = o.last; } if (s.lastColor) data.last = s.lastColor; S.store(); },
    at(ch, page) { if (!(ch >= 1 && ch <= 5)) return; data.ch = ch; data.page = page; data.top = Math.max(data.top, ch); if (ch > data.far[0] || ch === data.far[0] && page > data.far[1]) data.far = [ch, page]; S.store(); },
    color: (id, def = null) => data.mem[id] || def,
  };
  S.load(); return S;
})();
