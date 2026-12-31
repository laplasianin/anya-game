// Звук игры «Аня»: чиптюн на чистом WebAudio, без файлов. Все мелодии оригинальные.
// Каждая песня сыграна четырьмя слоями: pencil (шорох карандаша, редкие ноты), blue (арпеджио), red (барабаны, бас), yellow (мелодия).
// «Тема Ани» — скачок на квинту вверх, шаг вверх и падение на терцию (соль-ре-ми-до). Она звучит почти в каждой песне, в минорных — в миноре.
const Sound = (() => {
  const LAYERS = ['pencil', 'blue', 'red', 'yellow'];

  // ---------- Ноты и аккорды ----------
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, freq = m => 440 * Math.pow(2, (m - 69) / 12);
  const pc = s => N[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0);
  const midi = n => { const m = /^([A-G][#b]?)(\d)$/.exec(n); return 12 * (+m[2] + 1) + pc(m[1]); };
  const CH = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], 6: [0, 4, 7, 9] };
  const chord = (c, up = 0) => { const m = /^([A-G][#b]?)(m7|M7|m|7|6)?$/.exec(c); if (!m) throw new Error('chord ' + c); const r = (pc(m[1]) + up + 24) % 12; return { root: r, iv: CH[m[2] || ''], pcs: CH[m[2] || ''].map(i => (r + i) % 12) }; };
  // Лесенка звуков аккорда от base вверх: idx 0, 1, 2… — плавное голосоведение без прыжков
  const rung = (c, base, idx) => { const s = c.pcs.map(p => base + ((p - base) % 12 + 12) % 12).sort((a, b) => a - b), n = s.length; return s[idx % n] + 12 * Math.floor(idx / n); };

  // ---------- Мелодии (нота.длина в шестнадцатых, | — такт; «F,G» — два аккорда в такте) ----------
  // Тема Ани, вальс
  const WALTZ = { ch: 'C Am F G C Am Dm G7 C Am F Fm C Dm G7 C', mel: 'G4.4 D5.2 E5.2 C5.4 | A4.4 D5.2 E5.2 C5.4 | A4.4 E5.2 F5.2 D5.2 C5.2 | B4.4 D5.8 | G4.4 D5.2 E5.2 G5.4 | A5.6 G5.2 E5.4 | F5.4 E5.2 D5.2 A4.4 | B4.4 D5.4 G4.4 | G4.4 D5.2 E5.2 C5.4 | A4.4 D5.2 E5.2 C5.4 | A4.4 E5.2 F5.2 A5.4 | Ab5.6 G5.2 F5.4 | E5.4 G5.2 E5.2 C5.4 | F5.4 E5.2 D5.2 A4.4 | G4.4 D5.2 F5.2 B4.4 | C5.12',
    cnt: 'E4.12 | E4.12 | F4.12 | D4.12 | E4.12 | C4.12 | D4.12 | B3.4 D4.4 F4.4 | E4.12 | E4.12 | F4.12 | F4.12 | G4.12 | F4.12 | F4.12 | E4.12' };
  const WALTZ_B = { ch: 'F G Em Am Dm Fm C G7', mel: 'C5.4 A5.4 G5.2 F5.2 | B4.4 G5.4 F5.2 D5.2 | G5.6 E5.2 B4.4 | A5.6 G5.2 E5.4 | F5.4 A5.4 F5.2 D5.2 | Ab5.6 G5.2 F5.4 | E5.4 G5.4 C6.4 | B5.6 A5.2 G5.4',
    cnt: 'A4.8 C5.4 | D4.8 G4.4 | B4.12 | C5.8 A4.4 | D4.8 A4.4 | C5.12 | G4.12 | D4.4 F4.4 D4.4' };
  // Она же на четыре четверти
  const SONG4 = { ch: 'C Am F G C Am Dm,G7 C', mel: 'G4.4 D5.2 E5.2 C5.8 | A4.4 D5.2 E5.2 C5.8 | A4.4 E5.2 F5.2 A5.4 G5.2 F5.2 | D5.4 B4.2 D5.2 G4.8 | G4.4 D5.2 E5.2 G5.8 | A5.4 G5.2 E5.2 C5.8 | F5.4 E5.2 D5.2 B4.4 D5.4 | C5.12 r.4' };
  const SONG4_B = { ch: 'F Fm C A7 Dm Fm C,G7 C', mel: 'C5.4 A5.4 G5.2 F5.2 C5.4 | C5.4 Ab5.4 G5.2 F5.2 C5.4 | E5.4 G5.2 E5.2 C5.8 | C#5.4 E5.4 G5.6 E5.2 | F5.4 E5.2 D5.2 A4.8 | Ab5.6 G5.2 F5.8 | E5.4 C5.4 D5.4 B4.4 | C5.12 r.4' };
  const HOME = { ch: 'GM7 Em7 CM7 D7 G E7 Am7,D7 G', mel: 'D5.6 B4.2 G4.4 r.2 D4.2 | E4.2 G4.2 B4.4 G4.2 A4.2 G4.4 | E5.6 C5.2 G4.4 r.2 E4.2 | F#4.2 A4.2 C5.4 A4.2 B4.2 A4.4 | D5.6 B4.2 G4.2 B4.2 D5.2 G5.2 | E5.4 D5.2 B4.2 G#4.8 | C5.2 E5.2 A4.4 F#4.2 A4.2 C5.4 | B4.4 G4.4 r.8' };
  const ROAD = { ch: 'G F C G G Em Am,D7 G', mel: 'D5.2 G5.2 B5.4 A5.2 G5.2 D5.4 | C5.2 F5.2 A5.4 G5.2 F5.2 C5.4 | E5.2 G5.2 C6.4 A5.2 G5.2 E5.4 | D5.4 B4.2 D5.2 G5.8 | D5.2 G5.2 B5.4 D6.4 B5.4 | B5.2 G5.2 E5.4 G5.2 F#5.2 E5.4 | C5.2 E5.2 A5.4 F#5.2 A5.2 D5.4 | G5.4 D5.2 B4.2 G4.4 r.4' };

  // ---------- Песни ----------
  // Секция: up подъём в полутонах; pen карандаш (s длинный штрих, z короткий, t стук); arp арпеджио (номера звуков лесенки);
  // dr барабаны [такт, каждый 4-й, последний]; bass (R 3 5 7 8 — ступени); cmp аккорды; sw свинг; lead/arpI инструменты; gate длина нот; harm второй голос
  const W3 = { pen: 's...t.z.t.z.', arp: ['0.1.2.3.2.1.', '0.2.1.3.2.4.'], dr: ['K...b...b.h.', 'K...b...b.b.', 'K...b.h.bbbb'], bass: 'R.......5...', cmp: '....x...x...' };
  const FOUR = 'K.h.S.h.K.h.S.h.';
  const SONGS = {
    title: { bpm: 132, m: 3, form: 'A B A', g: 1, S: { A: { ...WALTZ, ...W3, up: 2, lead: 'lead' }, B: { ...WALTZ_B, ...W3, up: 2, lead: 'flute', harm: 1, arp: ['0.2.4.3.2.1.', '0.1.3.4.3.1.'] } } },
    home: { bpm: 100, m: 4, form: 'A A T B A', g: 1, base: { sw: .55, up: 0, pen: 's...t...s.z.t...', arp: ['0...2.3...1.2...', '0...1.3...2.4...'], dr: ['K..hb..hK.hhb..h', 'K..hb..hK.K.b.bb'], bass: 'R.....5.8...5...', cmp: '....x.......x...', lead: 'soft' },
      S: { A: HOME, T: { ...SONG4, up: -5, dbl: 1 }, B: { ...SONG4_B, up: -5, dbl: 1 } } },
    uni: { bpm: 112, m: 4, form: 'A B A D D', loops: { march: 'A B', dance: 'D' }, g: 1, base: { pen: 't..zt...t..zt.z.', arp: ['0...2...1...2...', '0...2...3...2...'], dr: ['K..rS...K..rS...', 'K..rS...K.rrS.rr'], bass: 'R...5...R...5...', cmp: '..x...x...x...x.', lead: 'brass', gate: .7 },
      S: {
        A: { ch: 'Cm G7 Cm G7 Ab Fm Cm,G7 Cm', mel: 'C5.3 C5.1 G4.4 Eb5.3 D5.1 C5.4 | D5.3 D5.1 B4.4 G4.4 r.4 | Eb5.3 Eb5.1 C5.4 G5.3 F5.1 Eb5.4 | D5.4 F5.4 D5.4 r.4 | C5.3 Eb5.1 Ab5.4 Eb5.3 F5.1 Eb5.4 | F5.3 G5.1 Ab5.4 F5.4 C5.4 | Eb5.3 D5.1 C5.4 D5.3 C5.1 B4.4 | C5.4 G4.2 G4.2 C5.4 r.4' },
        // der, die, das — три чеканных шага и пауза
        B: { ch: 'Cm G7 Cm D7 Eb Ab Fm,G7 G7', dr: ['K...S...K...r.r.', 'K...S...K...rrrr'], mel: 'C5.4 D5.4 Eb5.4 r.4 | D5.4 F5.4 B4.4 r.4 | Eb5.4 F5.4 G5.4 r.4 | F#5.4 A5.4 D5.4 r.4 | G5.3 F5.1 Eb5.4 Bb4.4 Eb5.4 | C5.4 Eb5.2 C5.2 Ab4.4 C5.4 | Ab4.4 C5.4 D5.4 B4.4 | G4.2 A4.2 B4.2 C5.2 D5.2 E5.2 F5.2 D5.2' },
        D: { ch: 'C Am F G7 C Am Dm,G7 C', sw: .6, gate: .8, lead: 'lead', harm: 1, pen: 't.z.t.z.t.z.t.zz', arp: ['0.2.3.2.1.2.3.2.', '0.2.4.2.1.3.4.3.'], dr: ['K.h.c.h.K.hhc.h.', 'K.h.c.h.K.K.c.cc'], bass: 'R...5...R...5.7.', mel: 'G4.4 D5.2 E5.2 C5.4 G4.4 | A4.4 D5.2 E5.2 C5.4 E5.4 | A4.2 C5.2 E5.2 F5.2 A5.4 F5.4 | G5.2 F5.2 D5.2 F5.2 B4.4 G4.4 | G4.4 D5.2 E5.2 G5.4 E5.4 | A5.4 G5.2 E5.2 C5.4 E5.4 | F5.2 E5.2 D5.4 B4.2 D5.2 G5.4 | C5.2 E5.2 G5.2 E5.2 C5.4 r.4' },
      } },
    boss_uni: { bpm: 140, m: 4, form: 'A A B A B', g: 1, base: { pen: 'z.t.z.t.z.t.zzt.', arp: ['0.1.2.3.0.1.2.3.', '3.2.1.2.4.3.2.1.'], dr: ['K.h.S.hKK.h.S.h.', 'K.h.S.hKK.S.SrSr'], bass: 'R.R.R.8.R.R.5.7.', cmp: 'X.......X.......', lead: 'brass', gate: .8 },
      S: {
        A: { ch: 'Dm Dm Bb A7 Gm Dm Gm A7', mel: 'D5.2 D5.2 r.2 D5.2 F5.4 E5.2 D5.2 | A4.2 D5.2 F5.2 A5.4 G5.2 F5.2 E5.2 | D5.2 D5.2 r.2 D5.2 Bb5.4 A5.2 F5.2 | E5.2 G5.2 E5.2 C#5.2 A4.8 | G5.2 G5.2 r.2 G5.2 Bb5.4 A5.2 G5.2 | A5.4 F5.2 E5.2 D5.8 | Bb4.2 D5.2 G5.2 Bb5.4 A5.2 G5.4 | A5.4 G5.4 E5.4 C#5.4' },
        B: { ch: 'Dm Bb Gm A7 Dm C Bb A7', harm: 1, dr: ['K.hhS.h.K.hhS.h.', 'K.hhS.h.KKS.SSSS', 'K.S.K.S.KSKSSSSS'], mel: 'A4.4 E5.2 F5.2 D5.8 | Bb4.4 E5.2 F5.2 D5.8 | Bb4.4 F5.2 G5.2 Bb5.8 | A5.4 G5.2 E5.2 C#5.8 | A4.4 E5.2 F5.2 A5.8 | G5.4 F5.2 E5.2 C5.8 | D5.4 F5.4 Bb5.4 A5.2 F5.2 | E5.4 C#5.4 A4.4 r.4' },
      } },
    bank: { bpm: 108, m: 4, form: 'A A B A B', g: 1, base: { pen: 't.t.t.t.t.t.t.s.', arp: ['0...1...2...1...', '0...2...1...2...'], dr: ['K.y.w.yyK.y.w.y.', 'K.y.w.yyK.yyw..D'], bass: 'R...R...5...5...', cmp: '..x...x...x...x.', lead: 'dull', gate: .55 },
      S: {
        A: { ch: 'Em Em Am B7 Em C Am,B7 Em', mel: 'E4.2 r.2 G4.2 r.2 B4.2 r.2 G4.2 r.2 | E4.2 r.2 G4.2 r.2 B4.2 A4.2 r.4 | A4.2 r.2 C5.2 r.2 E5.2 r.2 C5.2 r.2 | B4.2 r.2 D#5.2 r.2 F#5.2 D#5.2 r.4 | E4.2 r.2 G4.2 r.2 B4.2 r.2 E5.2 r.2 | G4.2 r.2 E5.2 r.2 C5.2 B4.2 C5.2 r.2 | A4.2 C5.2 E5.4 D#5.2 r.2 B4.2 r.2 | E5.2 r.2 B4.2 r.2 E4.2 r.6' },
        // Аня засмотрелась в окно: обрывки темы, потом снова конвейер
        B: { ch: 'G Em C D7 G Em Am B7', gate: .9, lead: 'soft', arp: ['0.1.2.1.3.2.1.2.', '0.2.1.3.2.4.3.2.'], mel: 'D5.4 A5.2 B5.2 G5.4 r.4 | E5.4 A5.2 B5.2 G5.4 r.4 | E5.4 D5.2 E5.2 C5.4 r.4 | A4.1 r.3 C5.1 r.3 F#5.1 r.3 D5.1 r.3 | D5.4 A5.2 B5.2 G5.2 F#5.2 D5.4 | B4.1 r.3 E5.1 r.3 G5.1 r.3 E5.1 r.3 | C5.2 r.2 A4.2 r.2 E5.4 C5.4 | B4.1 r.3 D#5.1 r.3 F#5.1 r.3 A5.1 r.3' },
      } },
    boss_bank: { bpm: 122, m: 4, form: 'A A B', loops: { disco: 'D' }, full: { disco: 1 }, g: 1, base: { pen: 't.t.s...t.t.s...', arp: ['0.0.1.1.2.2.1.1.', '0.1.2.3.2.1.2.1.'], dr: ['K.y.S.y.KKy.S.y.', 'K.y.S.y.K.S.SSSD'], bass: 'R...R.R.R...5.7.', cmp: 'X...x...X...x...', lead: 'brass', gate: .75 },
      S: {
        A: { ch: 'Am F Dm E7 Am F Dm,E7 Am', mel: 'A4.4 A4.2 A4.2 C5.4 B4.2 A4.2 | A4.4 A4.2 A4.2 F5.4 E5.2 C5.2 | D5.4 D5.2 D5.2 F5.4 E5.2 D5.2 | B4.4 D5.2 B4.2 G#4.8 | E5.4 E5.2 E5.2 A5.4 G5.2 E5.2 | F5.4 C5.2 F5.2 A5.4 F5.4 | D5.2 F5.2 A5.4 G#5.4 E5.4 | A5.4 E5.2 C5.2 A4.4 r.4' },
        B: { ch: 'F G Am Am F Dm E7 E7', bass: 'R.R.R.R.R.R.R.R.', dr: ['K.h.S.h.K.h.S.h.', 'K.h.S.h.K.S.SSSS'], mel: 'C5.2 C5.2 A4.2 C5.2 F5.4 r.4 | D5.2 D5.2 B4.2 D5.2 G5.4 r.4 | E5.2 E5.2 C5.2 E5.2 A5.4 r.4 | A5.2 G5.2 E5.2 G5.2 A5.8 | A5.4 C6.2 A5.2 F5.8 | F5.4 A5.2 F5.2 D5.8 | E5.2 r.2 E5.2 r.2 G#5.2 r.2 B5.2 r.2 | D5.2 B4.2 G#4.2 B4.2 E5.8' },
        // Шуба!
        D: { ch: 'C Am F G C Am Dm7,G7 C', gate: .95, lead: 'lead', harm: 1, first: 'C', pen: 'z.z.z.z.z.z.z.z.', arp: ['0123432101234321', '4321234543212345'], dr: ['K.o.C.o.K.o.C.oh', 'K.o.C.o.K.o.CCoC'], bass: 'R.8.R.8.R.8.5.8.', cmp: '..x..x....x..x..', mel: 'G4.4 D5.2 E5.2 C5.4 E5.2 G5.2 | A4.4 D5.2 E5.2 C5.4 E5.2 A5.2 | A5.4 G5.2 F5.2 A5.4 C6.4 | B5.4 A5.2 G5.2 D5.4 G5.4 | G5.4 D6.2 E6.2 C6.8 | A5.4 D6.2 E6.2 C6.4 A5.4 | F5.2 A5.2 C6.4 B5.4 D6.4 | C6.4 G5.2 E5.2 C5.4 r.4' },
      } },
    forest: { bpm: 156, m: 4, form: 'A T C A T', g: 1, base: { pen: 'z.zzz.zzz.zzz.zz', arp: ['0.2.1.2.3.2.1.2.', '0.1.3.2.4.3.1.2.'], dr: ['K.hhS.hhK.hhS.hh', 'K.hhS.hhK.KhS.SS'], bass: 'R...5...8...5...', cmp: '....x.......x.x.', lead: 'lead', gate: .9 },
      S: { A: ROAD,
        T: { ch: 'G Em C D G Em C,D G', harm: 1, mel: 'D5.4 A5.2 B5.2 G5.4 D5.4 | E5.4 A5.2 B5.2 G5.4 E5.4 | E5.4 B5.2 C6.2 G5.4 E5.4 | A5.4 F#5.2 A5.2 D5.8 | D5.4 A5.2 B5.2 D6.8 | B5.4 A5.2 G5.2 E5.8 | E5.4 G5.4 F#5.4 A5.4 | G5.8 r.4 D5.4' },
        // Ухабы
        C: { ch: 'Em D C B7 Em A7 C D7', lead: 'soft', dr: ['K..KS..hK..KS..h', 'K..KS..hK.T.T.TT'], bass: 'R..R..5.R..R..5.', mel: 'E5.2 r.2 E5.2 G5.2 B5.4 G5.4 | D5.2 r.2 D5.2 F#5.2 A5.4 F#5.4 | C5.2 r.2 C5.2 E5.2 G5.4 E5.4 | B4.4 D#5.4 F#5.8 | E5.2 r.2 G5.2 B5.2 E6.4 B5.4 | C#6.4 A5.2 G5.2 E5.8 | C5.2 D5.2 E5.2 G5.2 C6.4 G5.4 | D5.2 r.2 F#5.2 r.2 A5.2 r.2 C6.2 r.2' } } },
    night: { bpm: 84, m: 4, form: 'A T', g: 1, base: { pen: 's.......z...t...', arp: ['0.1.2.3.4.3.2.1.', '0.2.1.3.2.4.3.2.'], dr: ['K.......b.....h.', 'K.......b...h.b.'], bass: 'R.....5.8.......', cmp: '........X.......', lead: 'flute', gate: 1 },
      S: {
        A: { ch: 'Am F C G Am F Dm7 E7', mel: 'E5.6 D5.2 C5.4 A4.4 | C5.6 A4.2 F4.8 | E5.6 D5.2 C5.4 G4.4 | B4.6 C5.2 D5.8 | E5.6 G5.2 A5.4 E5.4 | F5.4 E5.2 C5.2 A4.8 | D5.4 F5.4 A5.2 F5.2 D5.4 | E5.4 D5.4 B4.4 G#4.4' },
        T: { ch: 'Am F C G F Fm C,E7 Am', mel: 'E4.4 B4.2 C5.2 A4.8 | F4.4 B4.2 C5.2 A4.8 | G4.4 D5.2 E5.2 C5.8 | G4.4 B4.2 D5.2 G5.8 | A5.4 G5.2 F5.2 C5.8 | Ab5.6 G5.2 F5.8 | E5.4 G5.4 E5.4 D5.4 | A4.12 r.4' },
      } },
    finale: { bpm: 144, m: 3, form: 'A B U V Z', g: 1, base: { ...W3, lead: 'lead', harm: 1, dbl: 1, dr: ['K.h.S.h.S.h.', 'K.h.S.h.S.SS', 'K.S.S.S.SSSS'], arp: ['0.2.4.5.4.2.', '0.1.2.4.3.2.'], bass: 'R...5...8...', first: 'C' },
      S: { A: WALTZ, B: { ...WALTZ_B, lead: 'flute' }, U: { ...WALTZ, up: 2 }, V: { ...WALTZ_B, up: 2 },
        Z: { ch: 'G Gm D Bm Em A7 D G7', mel: 'B5.6 A5.2 G5.4 | Bb5.6 A5.2 G5.4 | F#5.4 A5.4 D6.4 | B5.6 A5.2 F#5.4 | G5.4 F#5.2 E5.2 B4.4 | A4.4 E5.2 G5.2 C#5.4 | D5.12 | r.4 B4.4 D5.4' } } },
    book: { bpm: 84, m: 3, form: 'A L', g: 1, base: { up: 7, pen: 's.......z...', arp: ['0.1.2.3.2.1.', '0.2.1.3.2.1.'], dr: ['k...........', 'k.......b...'], bass: 'R...........', cmp: '....X.......', lead: 'box', arpI: 'harp' },
      S: { A: WALTZ, L: { ch: 'F C Dm Am F Fm C G7', mel: 'A5.8 G5.2 F5.2 | E5.8 r.4 | F5.8 E5.2 D5.2 | C5.8 r.4 | A4.4 C5.4 F5.4 | Ab5.8 F5.4 | E5.4 D5.4 C5.4 | B4.8 r.4' } } },
    credits: { bpm: 116, m: 4, form: 'T B H R T', g: 1, base: { sw: .5, pen: 't.z.t.z.s...t.z.', arp: ['0.2.3.2.1.2.3.2.', '0.1.3.2.4.3.2.1.'], dr: ['K.hhc.h.K.hKc.h.', 'K.hhc.h.K.K.c.cc'], bass: 'R..R..5.8...5.7.', cmp: '..x...x...x...x.', lead: 'lead', gate: .92 },
      S: { T: { ...SONG4, harm: 1 }, B: SONG4_B, H: { ...HOME, up: 5, lead: 'soft' }, R: { ...ROAD, up: -7, harm: 1 } } },
  };
  // Громкости, подобранные по замерам: песни звучат одинаково громко
  const GAIN = { title: 0.95, home: 1.07, uni: 1.14, boss_uni: 1.02, bank: 1.16, boss_bank: 1.07, forest: 0.99, night: 0.89, finale: 0.93, book: 0.68, credits: 1.06 };

  const parse = (src, up, len) => src.split('|').map(b => { let t = 0; const r = []; for (const s of b.trim().split(/\s+/)) { const [n, l] = s.split('.'); if (n !== 'r') r.push({ t, n: midi(n) + up, l: +l }); t += +l; } if (t !== len) throw new Error('такт ' + b); return r; });
  for (const name in SONGS) {
    const s = SONGS[name], len = s.m * 4, secs = {}; s.name = name; s.len = len; s.g = GAIN[name];
    for (const id in s.S) { const o = { up: 0, gate: .9, sw: 0, arpI: 'water', ...s.base, ...s.S[id] }, mel = parse(o.mel, o.up, len), cnt = o.cnt ? parse(o.cnt, o.up, len) : null, ch = o.ch.split(' '); if (ch.length !== mel.length) throw new Error(name + id);
      secs[id] = mel.map((m, i) => ({ o, i, id, last: i === mel.length - 1, mel: m, cnt: cnt && cnt[i], ch: ch[i].split(',').map(c => chord(c, o.up)) })); }
    s.parts = {}; for (const [p, f] of Object.entries({ main: s.form, ...s.loops })) s.parts[p] = f.split(' ').flatMap(id => secs[id]);
  }
  const chordAt = (s, bar, k) => bar.ch[bar.ch.length > 1 && k >= s.len / 2 ? 1 : 0];

  // ---------- Состояние ----------
  const TRIM = { pencil: 1.35, blue: 1.75, red: .55, yellow: 1 };
  let G = null, song = null, start = 0, step = 0, muted = false, fake = null, paused = false, hidden = false, last = 0, delta = 0, live = false, tried = 0, engine = null, engineOn = 0, lastType = 0;
  const lv = { pencil: 1, blue: 1, red: 1, yellow: 1 }, vol = { music: 1, sfx: 1 };
  const clamp = v => Math.max(0, Math.min(1, +v || 0)), rnd = (a, b) => a + Math.random() * (b - a);

  // ---------- Звуковой тракт ----------
  function pulse(ac, d) { const n = 20, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) im[i] = 2 / (i * Math.PI) * Math.sin(Math.PI * i * d); return ac.createPeriodicWave(re, im); }
  function graph(ac) {
    const gn = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, g = { ac };
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .18; lim.connect(gn(.62, ac.destination)); // у компрессора WebAudio своя прибавка около 4 дБ, убираем её после него
    g.master = gn(muted ? 0 : .8, lim); g.sfx = gn(vol.sfx, g.master); g.vol = gn(vol.music, g.master); g.duck = gn(1, g.vol);
    // Мягкое эхо справа налево: даёт мечтательность
    g.echo = gn(1); const d1 = g.d1 = ac.createDelay(1.5), d2 = g.d2 = ac.createDelay(1.5), f = ac.createBiquadFilter(), fb = gn(.3); f.type = 'lowpass'; f.frequency.value = 2400;
    g.echo.connect(f); f.connect(d1); d1.connect(d2); d2.connect(fb); fb.connect(f); d1.connect(pan(ac, .6, g.duck)); d2.connect(pan(ac, -.6, g.duck));
    g.lfo = ac.createOscillator(); g.lfo.frequency.value = 5.3; g.lfo.start();
    const nb = g.noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    g.waves = { p12: pulse(ac, .125), p25: pulse(ac, .25), p50: pulse(ac, .5) }; return g;
  }
  function pan(ac, v, to) { if (!ac.createStereoPanner) { const g = ac.createGain(); g.connect(to); return g; } const p = ac.createStereoPanner(); p.pan.value = v; p.connect(to); return p; }

  function tone(w, f, t, len, v, { f2, f3, bus = G.sfx, att = .003, hold = 0, lp = 0, vib = 0 } = {}) {
    const ac = G.ac, o = ac.createOscillator(), g = ac.createGain(); if (G.waves[w]) o.setPeriodicWave(G.waves[w]); else o.type = w;
    o.frequency.setValueAtTime(f, t); if (f3) { o.frequency.exponentialRampToValueAtTime(f2, t + len * .4); o.frequency.exponentialRampToValueAtTime(f3, t + len); } else if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); if (hold) g.gain.setValueAtTime(v, t + att + hold); g.gain.exponentialRampToValueAtTime(.0006, t + len + .01);
    let vg = null, fl = null; if (vib) { vg = ac.createGain(); vg.gain.value = vib; G.lfo.connect(vg); vg.connect(o.detune); }
    if (lp) { fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); fl.connect(g); } else o.connect(g);
    const L = G.lfo; g.connect(bus); o.start(t); o.stop(t + len + .03); o.onended = () => { g.disconnect(); if (vg) try { L.disconnect(vg); } catch (e) { /* уже отключён */ } };
  }
  function noise(t, len, v, { type = 'highpass', f = 0, f2 = 0, q = .8, bus = G.sfx, att = .002, rate = 1 } = {}) {
    const ac = G.ac, s = ac.createBufferSource(), g = ac.createGain(); s.buffer = G.noise; s.loop = true; s.playbackRate.value = rate;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(.0006, t + len);
    if (f) { const b = ac.createBiquadFilter(); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + len); s.connect(b); b.connect(g); } else s.connect(g);
    g.connect(bus); s.start(t, Math.random() * .8); s.stop(t + len + .02); s.onended = () => g.disconnect();
  }
  // Инструменты: o [волна, сдвиг, доля, расстройка]; a атака; d спад до s; r хвост; vib вибрато на длинных нотах
  const INST = {
    lead: { o: [['p25', 0, .6, 0], ['triangle', 0, .7, 4]], a: .008, d: .3, s: .55, r: .07, vib: 11 },
    flute: { o: [['triangle', 0, 1, 0], ['p50', 0, .16, 5], ['sine', 12, .18, 0]], a: .03, d: .4, s: .75, r: .12, vib: 13 },
    soft: { o: [['triangle', 0, 1, 0], ['p25', 0, .28, -5]], a: .012, d: .35, s: .5, r: .1, vib: 9 },
    brass: { o: [['p50', 0, .72, 0], ['p25', 0, .72, 8], ['triangle', -12, .6, 0]], a: .012, d: .16, s: .7, r: .04, vib: 5 },
    dull: { o: [['p50', 0, .85, 0], ['triangle', 0, 1.1, 0]], a: .003, d: .14, s: .4, r: .03, vib: 0 },
    box: { o: [['sine', 0, 1, 0], ['sine', 24, .2, 0], ['triangle', 12, .16, 3]], a: .003, d: .9, s: .12, r: .6, vib: 0 },
    harp: { o: [['triangle', 0, .9, 0], ['sine', 12, .2, 0]], a: .004, d: .5, s: .1, r: .3, vib: 0 },
    water: { o: [['p25', 0, .42, -4], ['triangle', 0, .6, 5]], a: .005, d: .24, s: .15, r: .12, vib: 0 },
    kalimba: { o: [['triangle', 0, 1, 0], ['sine', 19, .12, 0]], a: .002, d: .5, s: .08, r: .25, vib: 0 },
  };
  function note(inst, m, t, len, v, bus) {
    const I = INST[inst], ac = G.ac, g = ac.createGain(), dl = Math.min(I.d, len), sv = v * (I.s + (1 - I.s) * (1 - dl / I.d)), end = t + len + I.r; let vg = null; const L = G.lfo;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + I.a); g.gain.linearRampToValueAtTime(sv, t + Math.max(I.a + .001, dl)); if (len > dl) g.gain.setValueAtTime(sv, t + len); g.gain.linearRampToValueAtTime(0, end);
    if (I.vib && len > .34) { vg = ac.createGain(); vg.gain.setValueAtTime(0, t + .16); vg.gain.linearRampToValueAtTime(I.vib, t + .5); L.connect(vg); }
    let first = null; for (const [w, d, k, det] of I.o) { const o = ac.createOscillator(); if (G.waves[w]) o.setPeriodicWave(G.waves[w]); else o.type = w; o.frequency.value = freq(m + d); o.detune.value = det; if (vg) vg.connect(o.detune); const og = ac.createGain(); og.gain.value = k; o.connect(og); og.connect(g); o.start(t); o.stop(end + .01); first = first || o; }
    g.connect(bus); first.onended = () => { g.disconnect(); if (vg) try { L.disconnect(vg); } catch (e) { /* уже отключён */ } };
  }
  const DRUM = {
    K(t, b, v) { tone('sine', 145, t, .2, .62 * v, { f2: 45, bus: b }); noise(t, .02, .1 * v, { type: 'lowpass', f: 1500, bus: b }); },
    k(t, b, v) { tone('sine', 110, t, .24, .34 * v, { f2: 48, bus: b, att: .01 }); },
    S(t, b, v) { noise(t, .15, .24 * v, { type: 'bandpass', f: 2600, q: .5, bus: b }); tone('triangle', 230, t, .09, .24 * v, { f2: 130, bus: b }); },
    b(t, b, v) { noise(t, .16, .15 * v, { type: 'bandpass', f: 3400, f2: 2200, q: .6, bus: b, att: .02 }); },
    c(t, b, v) { for (const d of [0, .012, .026]) noise(t + d, d ? .1 : .02, .22 * v, { type: 'bandpass', f: 1700, q: 1.1, bus: b }); },
    C(t, b, v) { DRUM.c(t, b, v); DRUM.K(t, b, v * .9); },
    h(t, b, v) { noise(t, .04, .09 * v, { f: 7500, bus: b }); },
    o(t, b, v) { noise(t, .17, .1 * v, { f: 7000, bus: b }); },
    r(t, b, v) { for (const d of [0, .045]) noise(t + d, .06, .13 * v, { type: 'bandpass', f: 3000, q: .6, bus: b }); },
    T(t, b, v) { tone('sine', 190, t, .2, .4 * v, { f2: 90, bus: b }); },
    w(t, b, v) { tone('triangle', 880, t, .05, .3 * v, { f2: 700, bus: b }); },
    y(t, b, v) { noise(t, .022, .2 * v, { type: 'bandpass', f: 4200, q: 1.5, bus: b }); tone('p50', 1700, t, .018, .035 * v, { bus: b }); },
    D(t, b, v) { tone('sine', 2093, t, .7, .1 * v, { bus: b }); tone('sine', 5200, t, .3, .03 * v, { bus: b }); },
  };
  const PEN = {
    s(t, b) { noise(t, .26, .3, { type: 'bandpass', f: 2300, f2: 4200, q: 1.1, bus: b, att: .09 }); },
    z(t, b) { noise(t, .1, .22, { type: 'bandpass', f: 4300, f2: 2700, q: 1.2, bus: b, att: .03 }); },
    t(t, b) { noise(t, .02, .22, { type: 'bandpass', f: 1900, q: 2, bus: b }); tone('triangle', 620, t, .035, .14, { f2: 480, bus: b }); },
  };

  // ---------- Проигрыватель ----------
  const barOf = (s, n) => { const q = Math.max(0, n - s.org), i = Math.floor(q / s.d.len); return { bar: s.bars[i % s.bars.length], k: q % s.d.len, pass: Math.floor(i / s.bars.length), i }; };
  const goal = (s, l) => s.d.full && s.d.full[s.part] && !s.solo ? 1 : lv[l];
  function wire(s) {
    const ac = G.ac, t = ac.currentTime, P = { pencil: -.12, blue: .28, red: 0, yellow: -.06 }, out = ac.createGain(); out.gain.value = s.d.g; out.connect(G.duck); s.bus = { ac, out, off: {} };
    for (const l of LAYERS) { const g = ac.createGain(); g.gain.value = goal(s, l) * TRIM[l]; g.connect(pan(ac, P[l], out)); s.bus[l] = g; s.bus.off[l] = goal(s, l) ? 1e9 : 0; if (l === 'blue' || l === 'yellow') { const e = ac.createGain(); e.gain.value = l === 'blue' ? .3 : .2; g.connect(e); e.connect(G.echo); s.bus['e' + l] = e; } }
    const dt = Math.min(1.4, 45 / s.d.bpm); G.d1.delayTime.setValueAtTime(dt, t); G.d2.delayTime.setValueAtTime(dt, t);
  }
  function unwire(s, fade) {
    if (!s || !s.bus || !G || s.bus.ac !== G.ac) return; const b = s.bus, t = G.ac.currentTime; b.out.gain.cancelScheduledValues(t); b.out.gain.setTargetAtTime(0, t, fade / 4); for (const l of ['eblue', 'eyellow']) b[l].gain.setTargetAtTime(0, t, fade / 4); s.bus = null;
    setTimeout(() => { for (const l of LAYERS) b[l].disconnect(); b.out.disconnect(); }, fade * 1000 + 400);
  }
  function mix(s, t, tau) { if (!s || !s.bus) return; for (const l of LAYERS) { const v = goal(s, l), p = s.bus[l].gain; p.cancelScheduledValues(t); p.setTargetAtTime(v * TRIM[l], t, tau); s.bus.off[l] = v > .001 ? 1e9 : t + tau * 6; } }
  function advance(s, n, t) {
    if (s.next && n >= s.next.at) { const q = s.next; s.next = null; s.part = q.id; s.bars = s.d.parts[q.id]; s.org = q.at; if (q.bars) s.next = { at: q.at + q.bars * s.d.len, id: q.back }; if (t != null) mix(s, t, .04); return true; } return false;
  }
  function playStep(s, n, t0) {
    const sw = advance(s, n, t0), { bar, k, pass, i } = barOf(s, n), o = bar.o, st = 15 / s.d.bpm, B = s.bus, b4 = k % 4, t = t0 + (o.sw ? st * o.sw * (b4 === 2 ? 1 : b4 ? .5 : 0) : 0), c = chordAt(s.d, bar, k), on = l => t < B.off[l], acc = k === 0 ? 1 : b4 === 0 ? .92 : .82;
    if (on('pencil')) {
      const p = o.pen[k]; if (p !== '.') PEN[p](t, B.pencil);
      const f = bar.mel[0], z = bar.mel[bar.mel.length - 1]; if (f && k === f.t) note('kalimba', f.n, t, .4, .17, B.pencil); else if (i % 2 && z && k === z.t && z.l >= 4) note('kalimba', z.n, t, .4, .11, B.pencil);
    }
    if (on('blue')) { const a = o.arp[(pass + (i >> 3)) % o.arp.length][k]; if (a !== '.') note(o.arpI, rung(c, 60, +a), t, o.arpI === 'harp' ? .5 : st * 1.7, .16 * acc, B.blue); }
    if (on('red')) {
      const D = o.dr, x = (bar.last ? D[D.length - 1] : i % 4 === 3 ? D[1] || D[0] : D[0])[k]; if (x !== '.') DRUM[x](t, B.red, acc); if (o.first && k === 0 && bar.i % 8 === 0) noise(t, 1.1, .11, { f: 5200, bus: B.red });
      const q = o.bass[k]; if (q !== '.') { let l = 1; while (k + l < s.d.len && o.bass[k + l] === '.') l++; const r = 40 + ((c.root - 40) % 12 + 12) % 12, m = r + ({ R: 0, 3: c.iv[1], 5: 7, 7: c.iv[3] || 7, 8: 12 }[q]), d = Math.min(l, 7) * st * .85; tone('triangle', freq(m), t, d + .05, .4 * acc, { bus: B.red, att: .006, hold: d * .55 }); tone('p25', freq(m), t, d * .7, .07, { bus: B.red, lp: 900 }); }
      const y = o.cmp[k]; if (y !== '.') for (let j = 0; j < 3; j++) tone('p50', freq(rung(c, 55, j)), t, y === 'X' ? st * 5 : st * 1.3, y === 'X' ? .034 : .042, { bus: B.red, lp: 2600, att: .005 });
    }
    if (on('yellow')) {
      for (const e of bar.mel) if (e.t === k) {
        const d = Math.max(.06, e.l * st * o.gate - .03); note(o.lead, e.n, t, d, .26 * acc, B.yellow); if (o.dbl) note('box', e.n + 12, t, d, .05, B.yellow);
        if ((o.harm || pass % 2) && e.l >= 2) { let h = e.n - 3; while (!c.pcs.includes(h % 12)) h--; note('soft', h, t, d, .095, B.yellow); }
      }
      if (bar.cnt) for (const e of bar.cnt) if (e.t === k) note('flute', e.n, t, e.l * st * .92, .085, B.yellow);
    }
    return sw;
  }

  // Часы. Пока звук идёт — время аудио; если звука нет (автоплей, бот), тикают сами и не прыгают.
  function clock() {
    if (paused || hidden) return last; const sys = performance.now() / 1000, on = !!G && G.ac.state === 'running';
    if (on) {
      const now = G.ac.currentTime; if (!live) { const j = now - last; if (Math.abs(j) > .3) { start += j; step = 0; } if (song) step = Math.max(step, Math.ceil((now - start) / (15 / song.d.bpm)), 0); }
      last = now; delta = now - sys;
    } else last = Math.max(last, sys + delta);
    live = on; return last;
  }
  function pump() {
    if (!G) return; const ac = G.ac; if (paused || hidden) return;
    if (ac.state !== 'running') { if (ac.state === 'closed') { rebuild(); return; } const n = performance.now(); if (n - tried > 900) { tried = n; wake(); } return; }
    clock(); if (engineOn && !engine) startEngine(); if (!song) return; if (!song.bus) wire(song);
    const st = 15 / song.d.bpm; while (start + step * st < ac.currentTime + .14) { const t = start + step * st; if (t > ac.currentTime - .04) playStep(song, step, Math.max(t, ac.currentTime)); else advance(song, step, ac.currentTime); step++; }
  }
  const wake = () => { if (!G || paused || hidden || G.ac.state === 'running') return; try { const p = G.ac.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ждём следующего нажатия */ } };
  const sleep = () => { if (!G) return; try { const p = G.ac.suspend(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* уже спит */ } };
  function rebuild() { lastType = heatT = trainT = -9; for (const k in lastAt) delete lastAt[k]; const AC = window.AudioContext || window.webkitAudioContext; engine = null; live = false; if (song) song.bus = null; try { G = AC ? graph(new AC()) : null; } catch (e) { G = null; } }
  function freeze(set) { const was = paused || hidden; if (!was) clock(); set(); const now = paused || hidden; if (was === now) return; live = false; if (now) sleep(); else { delta = last - performance.now() / 1000; wake(); } }
  let hooked = false;
  function init() {
    if (!hooked && typeof document !== 'undefined') {
      hooked = true; document.addEventListener('visibilitychange', () => freeze(() => { hidden = document.hidden; })); window.addEventListener('pageshow', () => freeze(() => { hidden = document.hidden; }));
      for (const e of ['pointerdown', 'touchend', 'keydown', 'focus']) window.addEventListener(e, wake, true); setInterval(() => { try { pump(); } catch (e) { if (!pump.err) { pump.err = 1; console.warn('Sound:', e); } } }, 25);
    }
    if (!G) { clock(); rebuild(); } wake(); return !!G;
  }
  function play(name, opt) {
    const o = opt === true ? { again: true } : opt || {}; if (o.layers) layers(o.layers); if (!name || !SONGS[name]) { if (name) console.warn('Sound: нет песни', name); stop(); return; }
    if (song && song.d.name === name && !o.again) { if (o.part) part(o.part); return; }
    unwire(song, .5); const d = SONGS[name], p = d.parts[o.part] ? o.part : 'main'; song = { d, part: p, bars: d.parts[p], org: 0, next: null, bus: null }; step = 0; start = clock() + .1;
  }
  function stop(fade = .6) { unwire(song, fade); song = null; }
  // Сменить кусок песни на ближайшей доле: disco у boss_bank, march/dance у uni; bars — через сколько тактов вернуться
  function part(id = 'main', bars = 0) { if (!song || !song.d.parts[id]) return false; const now = Math.max(step, Math.ceil(beat() * 4)); advance(song, now); if (song.part === id && !bars && !song.next) return true; song.next = { at: Math.ceil(now / 4) * 4, id, bars, back: 'main' }; return true; }
  function layers(o, time = .8) { if (o) { let ch = false; for (const l of LAYERS) if (o[l] != null && clamp(o[l]) !== lv[l]) { lv[l] = clamp(o[l]); ch = true; } if (ch && G && song) mix(song, G.ac.currentTime, Math.max(.01, time / 3)); } return { ...lv }; }
  function beat() { if (fake) return fake(); const now = clock(); if (!song) return now * 2; const lat = live ? Math.min(.12, G.ac.outputLatency || G.ac.baseLatency || 0) : 0; return Math.max(0, (now - start - lat) * song.d.bpm / 60); }
  const cur = () => { if (!song) return chord('C'); const { bar, k } = barOf(song, Math.floor(Math.max(0, (G.lead ? G.lead - .3 : clock() - start) * song.d.bpm / 15))); return chordAt(song.d, bar, k); };
  function duck(v, len) { const p = G.duck.gain, t = G.ac.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, .04); p.setTargetAtTime(1, t + len, .35); }

  // ---------- Звуки ----------
  // Цветные звуки берут ноты из звучащего сейчас аккорда, поэтому всегда попадают в музыку
  const now = () => G.ac.currentTime + (G.lead || 0), hook = (t, m, st, v, minor) => [[0, 0], [7, 2], [minor ? 8 : 9, 3], [minor ? 3 : 5, 4]].forEach(([d, q]) => { note('lead', m + d, t + q * st, q > 3 ? st * 5 : st * (q ? .9 : 1.8), v, G.sfx); note('box', m + d + 12, t + q * st, st * 2, v * .5, G.sfx); });
  const splat = (t, v, f) => { noise(t, .1, .3 * v, { type: 'lowpass', f, f2: f * .3, q: 2, att: .001 }); noise(t + .025, .14, .13 * v, { type: 'bandpass', f: f * 1.8, f2: f * .7, q: 1 }); };
  // Мазки подряд: каждый следующий чуть тише (до -6 дБ) и с другой ступени аккорда; секунда паузы возвращает полный голос
  let heat = 0, heatT = -9, walk = 0; const tired = () => { const t = now(), dt = Math.max(0, t - heatT); heat = Math.min(6, heat * Math.exp(-dt / .7) + 1); heatT = t; walk = dt > 1.2 ? 0 : walk + 1; return Math.pow(.5, (heat - 1) / 3.2); }, WALK = [0, 1, 2, 1, 3, 2, 0, 2], lift = () => WALK[walk % WALK.length];
  const PAINT = {
    blue(t, v) { splat(t, v, 900); const c = cur(); [5, 4, 3, 2].forEach((i, k) => note('water', rung(c, 60, i + lift()), t + .02 + k * .05, .12, .17 * v, G.sfx)); tone('sine', 300, t + .03, .16, .2 * v, { f2: 720 }); },
    red(t, v) { splat(t, v * 1.25, 1500); const c = cur(); tone('sine', 170, t, .16, .45 * v, { f2: 60 }); [0, 1, 2].forEach(i => note('brass', rung(c, 55, i + lift() % 3), t + .015, .12, .11 * v, G.sfx)); },
    yellow(t, v) { splat(t, v * .8, 2200); const c = cur(); [2, 4, 5].forEach((i, k) => note('box', rung(c, 67, i + lift()), t + .02 + k * .045, .06, .085 * v, G.sfx)); },
  };
  const VOICE = { // [волна, высота, разброс, длина, громкость]
    clerk: ['p25', 300, 60, .04, .24], grey: ['sawtooth', 92, 8, .09, .4], bust: ['sine', 205, 14, .075, .4],
    anya: ['triangle', 560, 90, .05, .34], nikita: ['p25', 190, 30, .05, .24], alina: ['sine', 720, 130, .055, .3], teacher: ['p12', 330, 20, .035, .3], boss: ['p50', 145, 14, .06, .27], deputy: ['p50', 235, 46, .045, .24], cat: ['p25', 840, 170, .045, .2], dog: ['sawtooth', 165, 40, .045, .3], sloth: ['triangle', 130, 14, .1, .32], narrator: ['triangle', 400, 26, .035, .3],
  };
  const ALIAS = { me: 'narrator', anna: 'anya', ann: 'anya', аня: 'anya', nik: 'nikita', никита: 'nikita', алина: 'alina', prof: 'teacher', professor: 'teacher', frau: 'teacher', chief: 'boss', zam: 'deputy', assistant: 'deputy', kot: 'cat', кот: 'cat', pes: 'dog', пёс: 'dog' };
  function startEngine() {
    const ac = G.ac, t = now(), g = ac.createGain(), f = ac.createBiquadFilter(), a = ac.createOscillator(), b = ac.createOscillator(), am = ac.createOscillator(), ag = ac.createGain(), n = ac.createBufferSource(), ng = ac.createGain();
    f.type = 'lowpass'; f.frequency.value = 420; a.type = 'sawtooth'; b.type = 'square'; am.type = 'square'; a.frequency.value = 44; b.frequency.value = 88.7; am.frequency.value = 11; ag.gain.value = .35; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.068, t + .5);
    const v = ac.createGain(); v.gain.value = .65; am.connect(ag); ag.connect(v.gain); n.buffer = G.noise; n.loop = true; n.playbackRate.value = .25; ng.gain.value = .5; n.connect(ng); ng.connect(f); a.connect(f); b.connect(f); f.connect(v); v.connect(g); g.connect(G.sfx); for (const o of [a, b, am, n]) o.start(t); engine = { ac, g, a, b, am, f, all: [a, b, am, n] }; revEngine();
  }
  function revEngine() { const t = now(), r = engineOn, q = (p, v) => p.setTargetAtTime(v, t, .18); q(engine.a.frequency, 34 + r * 46); q(engine.b.frequency, 69 + r * 92); q(engine.am.frequency, 8 + r * 13); q(engine.f.frequency, 300 + r * 650); }
  // Телефонный динамик: узкая полоса, перегруз, шипение. Источник тот же, что и вживую, поэтому звук узнаётся
  function phoneBus(t, len, v) {
    const ac = G.ac, i = ac.createGain(), h = ac.createBiquadFilter(), m = ac.createBiquadFilter(), w = ac.createWaveShaper(), l = ac.createBiquadFilter(), o = ac.createGain(), k = new Float32Array(257); for (let j = 0; j < 257; j++) k[j] = Math.tanh((j - 128) / 128 * 3.2);
    h.type = 'highpass'; h.frequency.value = 520; m.type = 'peaking'; m.frequency.value = 1500; m.gain.value = 9; m.Q.value = 1.1; l.type = 'lowpass'; l.frequency.value = 2900; w.curve = k; o.gain.setValueAtTime(v, t); for (const [a, b] of [[.3, .35], [.36, 1], [.71, .5], [.75, 1]]) o.gain.setValueAtTime(v * b, t + a * len);
    i.connect(h); h.connect(m); m.connect(w); w.connect(l); l.connect(o); o.connect(pan(ac, .35, G.sfx)); noise(t, len + .15, .035, { type: 'bandpass', f: 1800, q: .7, bus: i, att: .05 }); return i;
  }
  // Гудок поезда: «ту-у-у, ту-ту-у», аккорд ре-фа#-ля-си
  const TOOT = [[0, .8], [.98, .16], [1.24, .62]], HORN = 2;
  const whistle = (t, bus) => { for (const [d, l] of TOOT) for (const [m, v] of [[62, .3], [66, .24], [69, .24], [71, .15]]) for (const [w, k, q] of [['sawtooth', .5, 1], ['triangle', .7, 1.004]]) tone(w, freq(m) * q * .965, t + d, l, v * k, { f2: freq(m) * q, f3: freq(m) * q * .985, att: Math.min(.07, l * .25), hold: l * (l < .3 ? .45 : .72), bus }); };
  let trainT = -9;
  const sfx = {
    // car — УАЗ; train — далёкий поезд; phone — он же через телефон. Если позвать train и phone вместе, телефон сам отстанет на полсекунды, как связь
    horn(kind = 'car') {
      const t = now(), ac = G.ac;
      if (kind === 'train') {
        const i = ac.createGain(), f = ac.createBiquadFilter(), d = ac.createDelay(1), f2 = ac.createBiquadFilter(), fb = ac.createGain(), e = ac.createGain(); f.type = f2.type = 'lowpass'; f.frequency.value = 1150; f2.frequency.value = 700; d.delayTime.value = .43; fb.gain.value = .42; e.gain.value = .34;
        i.gain.value = .66; i.connect(f); f.connect(pan(ac, -.3, G.sfx)); f.connect(d); d.connect(f2); f2.connect(fb); fb.connect(d); f2.connect(e); e.connect(pan(ac, .15, G.sfx)); whistle(t, i); trainT = t; if (!G.lead) setTimeout(() => { fb.disconnect(); e.disconnect(); }, 7000); return;
      }
      if (kind === 'phone') { const at = Math.abs(t - trainT) < .3 ? trainT + .5 : t; whistle(at + .08, phoneBus(at, HORN, .3)); return; }
      for (const [d, l] of [[0, .09], [.15, .24]]) for (const [w, m, v] of [['p50', 67, .15], ['p50', 71, .13], ['sawtooth', 55, .12]]) tone(w, freq(m) * .98, t + d, l, v, { f2: freq(m), att: .008, hold: l * .7, lp: 1700 });
    },
    jump() { const t = now(); tone('triangle', 280, t, .17, .38, { f2: 640 }); tone('p25', 280, t, .12, .05, { f2: 640 }); },
    land() { const t = now(); noise(t, .08, .45, { type: 'lowpass', f: 700 }); tone('sine', 130, t, .09, .32, { f2: 70 }); },
    step() { const t = now(); noise(t, .035, rnd(.38, .5), { type: 'bandpass', f: rnd(1100, 1700), q: 1.2 }); },
    brush(c = 'blue') { (PAINT[c] || PAINT.blue)(now(), tired()); },
    repaint(c = 'blue') { const t = now(), v = tired(); noise(t, .2, .24 * v, { type: 'bandpass', f: 700, f2: 3800, q: 1.4, att: .1 }); (PAINT[c] || PAINT.blue)(t + .14, .95 * v); },
    swap(c) { const t = now(), i = { blue: 0, red: 1, yellow: 2 }[c] || 0; tone('triangle', 900, t, .04, .16); note('kalimba', rung(cur(), 67, i + 1), t + .035, .12, .21, G.sfx); },
    splash() { const t = now(), v = tired(); noise(t, .45, .75 * v, { type: 'bandpass', f: 1300, f2: 420, q: .6, att: .01 }); for (let i = 0; i < 6; i++) tone('sine', rnd(420, 900), t + .08 + i * .055, .09, .24 * v, { f2: rnd(1000, 1800) }); },
    bounce() { const t = now(); tone('triangle', 170, t, .32, .42, { f2: 760 }); tone('p25', 340, t, .24, .06, { f2: 1500, vib: 60 }); },
    light() { const t = now(), c = cur(); for (let i = 0; i < 6; i++) note('box', rung(c, 72, i), t + i * .05, .5, .09, G.sfx); noise(t, .7, .045, { f: 6000, f2: 9500, att: .2 }); },
    meow(mood) {
      const t = now(); if (mood === 'lion') { const v = tired(); tone('sawtooth', 120, t, 1, .36 * v, { f2: 175, f3: 65, att: .12, hold: .4, lp: 900, vib: 50 }); noise(t, 1, .23 * v, { type: 'lowpass', f: 900, f2: 260, att: .15 }); return; }
      if (mood === 'angry' || mood === 'wet') { tone('sawtooth', 520, t, .75, .3, { f2: 860, f3: 380, att: .05, hold: .3, lp: 2300, vib: 70 }); noise(t + .5, .4, .2, { type: 'bandpass', f: 5200, q: .8, att: .05 }); return; }
      const p = rnd(.93, 1.08); tone('p25', 560 * p, t, .48, .2, { f2: 830 * p, f3: 470 * p, att: .05, hold: .18, lp: 2000, vib: 22 }); tone('triangle', 560 * p, t, .48, .2, { f2: 830 * p, f3: 470 * p, att: .05, hold: .18 });
    },
    purr() { const t = now(); for (let i = 0; i < 30; i++) { const e = Math.sin(Math.PI * (i + .5) / 30); noise(t + i * .043, .04, 1 * e, { type: 'lowpass', f: 420, att: .008 }); tone('triangle', 82, t + i * .043, .038, .4 * e, { f2: 66, att: .008 }); } },
    bark() { const t = now(), p = rnd(.93, 1.08); for (const d of [0, .19]) { tone('sawtooth', 240 * p, t + d, .13, .42, { f2: 430 * p, f3: 150 * p, lp: 1500, att: .008, hold: .04 }); noise(t + d, .07, .2, { type: 'bandpass', f: 1300 }); } },
    stamp() { const t = now(); tone('sine', 165, t, .17, .7, { f2: 48 }); noise(t, .06, .38, { type: 'lowpass', f: 1500 }); noise(t + .09, .05, .1, { type: 'bandpass', f: 2600 }); },
    paper() { const t = now(); for (let i = 0; i < 6; i++) noise(t + i * .035 + rnd(0, .02), rnd(.03, .07), rnd(.35, .62), { type: 'bandpass', f: rnd(2600, 5600), q: .8, att: .008 }); },
    wrong() { const t = now(); [[63, 0], [62, .15], [61, .3]].forEach(([m, d]) => note('brass', m - 3, t + d, d > .2 ? .26 : .1, .22, G.sfx)); },
    right() { const t = now(), c = cur(); [2, 3, 5].forEach((i, k) => note('lead', rung(c, 67, i), t + k * .075, k > 1 ? .3 : .07, .21, G.sfx)); },
    hurt() { const t = now(); tone('p50', 470, t, .24, .24, { f2: 150 }); tone('triangle', 330, t, .26, .42, { f2: 100 }); noise(t, .08, .16, { type: 'lowpass', f: 1800 }); },
    page() { const t = now(); noise(t, .3, .62, { type: 'bandpass', f: 1500, f2: 5200, q: .9, att: .14 }); noise(t + .27, .06, .2, { type: 'lowpass', f: 1400 }); },
    sloth() { const t = now(); [48, 52, 55, 60].forEach((m, k) => note('flute', m, t + k * .2, .3, .24, G.sfx)); tone('triangle', 262, t + .8, .7, .28, { f2: 294, f3: 175, att: .08, hold: .25, vib: 25 }); },
    // Шуба: фанфара на теме Ани, блеск меха и аплодисменты
    envy() {
      const t = now(), q = .13; duck(.25, 2.3); tone('sine', 150, t, .5, .5, { f2: 40 }); noise(t, 1.4, .14, { f: 4800 });
      [[55, 0, 2], [62, 2, 1], [64, 3, 1], [60, 4, 9]].forEach(([m, d, l]) => { for (const [i, v] of [[0, .16], [12, .14]]) note('brass', m + i, t + d * q, l * q * .9, v, G.sfx); });
      [[48, 52, 55, 60], [53, 57, 60, 65], [48, 55, 64, 67]].forEach((c, i) => c.forEach(m => note('brass', m, t + (4 + i * 3) * q, (i > 1 ? 6 : 2.8) * q, .07, G.sfx)));
      for (let i = 0; i < 14; i++) note('box', [72, 76, 79, 84, 88, 91, 96][i % 7], t + 5 * q + i * .075, .2, .055, G.sfx); for (let i = 0; i < 22; i++) noise(t + 6 * q + i * .055 + rnd(0, .03), .05, .1 * (1 - i / 26), { type: 'bandpass', f: rnd(1100, 2100), q: 1.2 });
    },
    // engine(true) или engine(0.1…1) — завести и держать обороты; engine(false) — заглушить
    train() { const t = now(); for (const d of [0, .13, .62, .75]) { tone('sine', 120, t + d, .09, .42, { f2: 58 }); noise(t + d, .05, .22, { type: 'bandpass', f: 900, q: 1.2 }); tone('p12', 1350, t + d, .035, .025); } },
    phoneBad(len = .9) { const t = now(); len = Math.min(4, +len || .9); for (let d = 0; d < len; d += rnd(.03, .11)) { noise(t + d, rnd(.02, .09), rnd(.35, .95), { type: 'bandpass', f: rnd(900, 3200), q: 1.6 }); if (Math.random() < .55) tone('p50', rnd(320, 900), t + d, rnd(.02, .06), .16, { lp: 2600 }); } tone('sine', 1900, t + len * .6, .2, .05, { f2: 2700 }); },
    doorbell(kind) { const t = now(), bus = kind === 'phone' ? phoneBus(t, 1.9, .3) : G.sfx; duck(.35, 1.6); [[76, 0], [72, .55]].forEach(([m, d]) => { tone('sine', freq(m), t + d, 1.5, .34, { bus }); tone('sine', freq(m) * 2.76, t + d, .5, .07, { bus }); tone('triangle', freq(m + 12), t + d, .9, .09, { bus }); }); },
    type(who = 'narrator') { const t = now(); if (t - lastType < .034 && t >= lastType) return; lastType = t; const k = String(who || '').toLowerCase(), [w, f, d, l, v] = VOICE[k] || VOICE[ALIAS[k]] || VOICE.narrator; tone(w, f + rnd(-d, d), t, l, v, { lp: w === 'sawtooth' ? 900 : 0 }); },
    menu() { const t = now(); noise(t, .03, .1, { type: 'bandpass', f: 3000 }); note('kalimba', 72, t, .06, .22, G.sfx); },
    ok() { const t = now(); note('kalimba', 72, t, .06, .24, G.sfx); note('kalimba', 79, t + .07, .14, .26, G.sfx); },
    win() { const t = now(); duck(.3, 1.6); hook(t, 67, .11, .24); [60, 64, 67].forEach(m => note('soft', m, t + .44, .9, .12, G.sfx)); [84, 88, 91, 96].forEach((m, i) => note('box', m, t + .62 + i * .08, .4, .12, G.sfx)); },
    lose() { const t = now(); duck(.35, 1.7); hook(t, 57, .17, .22, true); note('flute', 45, t + .68, .8, .3, G.sfx); },
  };
  const ready = () => !!G && G.ac.state === 'running' && !paused && !hidden, safe = {}, lastAt = {};
  // Один и тот же звук из двух мест в одном кадре звучит один раз; фанфара шубы не чаще раза в полторы секунды
  for (const k in sfx) safe[k] = (...a) => { if (ready()) try { const id = k + a[0], t = now(); if (t - (lastAt[id] ?? -9) < (k === 'envy' ? 1.5 : .045)) return; lastAt[id] = t; sfx[k](...a); } catch (e) { console.warn('Sound.sfx.' + k, e); } };
  safe.engine = (on = true) => { engineOn = on === true ? .45 : on ? Math.max(.05, clamp(on)) : 0; if (!G) return; if (engineOn) { if (engine) revEngine(); else if (ready()) startEngine(); } else if (engine) { const t = now(); engine.g.gain.cancelScheduledValues(t); engine.g.gain.setTargetAtTime(0, t, .1); for (const o of engine.all) o.stop(t + .7); const g = engine.g; engine.all[0].onended = () => g.disconnect(); engine = null; } };

  // Для проверок: отрисовать песню или звук в буфер без колонок
  function render(name, { secs = 20, layers: L, part: p, rate = 44100, fx, solo } = {}) {
    const keep = [G, song, { ...lv }, engine, engineOn, lastType, step], oc = new OfflineAudioContext(2, Math.ceil(secs * rate), rate); let out;
    try {
      G = graph(oc); G.lead = .3; // разогрев компрессора
      engine = null; engineOn = 0; lastType = heatT = trainT = -9; heat = walk = 0; Object.assign(lv, { pencil: 1, blue: 1, red: 1, yellow: 1 }, L); song = null;
      if (name) { const d = SONGS[name], id = p || 'main'; song = { d, part: id, bars: d.parts[id], org: 0, next: null, bus: null, solo }; wire(song); const st = 15 / d.bpm; for (let n = 0; n * st < secs - .1; n++) playStep(song, n, .3 + n * st); }
      for (const [at, k, ...a] of !fx ? [] : Array.isArray(fx[0]) ? fx : [[0, ...fx]]) { G.lead = .3 + at; if (k === 'engine') { engineOn = a[0] === true ? .45 : a[0]; startEngine(); } else sfx[k](...a); }
      out = oc.startRendering();
    } finally { Object.assign(lv, keep[2]); [G, song, , engine, engineOn, lastType, step] = keep; heatT = trainT = -9; } return out;
  }

  return {
    init, play, stop, part, layers, beat, pause(p = true) { freeze(() => { paused = !!p; }); }, resume() { freeze(() => { paused = false; }); wake(); },
    mute(v) { muted = v == null ? !muted : !!v; if (G) G.master.gain.setTargetAtTime(muted ? 0 : .8, G.ac.currentTime, .02); return muted; },
    setVolume(o = {}) { for (const k of ['music', 'sfx']) if (o[k] != null) { vol[k] = clamp(o[k]); if (G) (k === 'music' ? G.vol : G.sfx).gain.setTargetAtTime(vol[k], G.ac.currentTime, .03); } return { ...vol }; },
    setFake(f) { fake = f || null; }, sfx: safe, SONGS, render,
    get bpm() { return song ? song.d.bpm : 120; }, get meter() { return song ? song.d.m : 4; }, get name() { return song ? song.d.name : null; }, get muted() { return muted; }, get volume() { return { ...vol }; }, get state() { return G ? G.ac.state : 'none'; }, get section() { if (song && !fake) advance(song, Math.floor(beat() * 4)); return song ? song.part : null; },
  };
})();
if (typeof window !== 'undefined') window.Sound = Sound;
