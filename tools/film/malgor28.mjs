// v28 Malgor dövüşü, tam anında kareler: node film.cjs malgor28.mjs <klasör> <sınıf> ; SAHNE=ruh,cek,tik,golge,pence,kus,karanlik
export default async ({ api: _, ...A }) => { const { sim, p, run } = A; await A.zone('raid:0:0'); const z = p.zone, m = [...z.mons.values()].find(q => q.type === 'raidboss'); if (!m) return console.log('boss yok');
  p.lvl = 40; p.god = 1; for (const q of [...z.mons.values()]) if (q !== m) z.mons.delete(q.id); const R = z.bossRoom, put = (x, y) => sim.message(1, JSON.stringify({ t: 'dbg_tp', x, y })), to = (x, y) => put(R.cx + x, R.cy + y);
  to(3, 2); m.aggroed = 1; m.aggro = 60; m.target = p; m.x = R.cx; m.y = R.cy; await run(.5); z.king && (z.king.cd = 99); await A.settle(); await A.freeze(); await run(.3); m.def = { ...m.def, range: .1, abil: [], speed: .01 };
  const go = async (k, t, c) => { const F = z.king; F.pull = null; F.next = k; m.stunT = m.vulnT = m.stagOn = 0; F.cd = 0; await run(.05); F.cd = 99; await run(t, c); };
  for (const k of (process.env.SAHNE || 'ruh,cek,tik,golge,pence,kus,karanlik').split(',')) { console.log('sahne', k); m.x = R.cx; m.y = R.cy; m.stunT = 0; const F = z.king;
    if (k === 'ruh') { to(4, 3); await go(k, 5, [.8, 2, 3.5, 4.8]); }
    if (k === 'cek') { to(6, 4); await go(k, 3.6, [.6, 1.4, 2.2, 3]); }
    if (k === 'tik') { to(6, 4); F.S.clear(); await go('ruh', .8); const s = [...F.S.values()][0]; if (s) { put(s.x, s.y); await run(1, [.3, .9]); to(4, 2); await go('cek', 1, [.8]); to(2, 1.5); await run(2, [.1, .3, .7, 1.6]); } }
    if (k === 'golge') { to(5, 1); await go(k, 1.4, [.5, 1.3]); for (let i = 0; i < 12; i++) { to(5 - i * .35, 1 + i * .35); await run(.12, i % 4 === 3 ? [.1] : []); } m.x = R.cx + 5; m.y = R.cy + 1; await run(2, [.4, .8, 1.4]); }
    if (k === 'pence') { to(3, 2); await go(k, 2.4, [.5, .8, .95, 1.5, 1.8]); }
    if (k === 'kus') { to(4, 3); await go(k, 4, [.6, 1.1, 1.5, 1.9, 2.5, 3.4]); }
    if (k === 'karanlik') { to(5, 3); m.hp = m.mhp * .35; await run(4, [.6, 2, 3.8]); F.R = 6.5; } } };
