// Запуск. ?go=1.2 — сразу на страницу, &mem=cat:red,dog:blue — память цвета, &boss=2 — фаза босса, &calm — без тряски, &touch — сенсорные кнопки, ?dev — страницы разработчика.
// С ?go и ?dev сохранение не трогаем.
{
  const q = new URLSearchParams(location.search), go = q.get('go') || (q.has('dev') ? 'dev.1' : null);
  if (go && !q.has('save')) Save.dev = true;
  for (const p of (q.get('mem') || '').split(',')) { const [k, v] = p.split(':'); if (MEMORY.includes(k) && ['blue', 'red', 'yellow'].includes(v)) Save.data.mem[k] = v; }
  if (q.has('calm')) Save.opt.calm = 1; Sound.setVolume({ music: Save.opt.music, sfx: Save.opt.sfx });
  const at = go && Chapters.find(go);
  if (at) boot(Play, at[0], at[1], { boss: +q.get('boss') || 1 }); else { if (go) console.error('нет страницы ' + go); boot(Title, 'press'); }
}
