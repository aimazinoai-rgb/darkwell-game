// v28 Kül Savaş Lordu, tam anında kareler: node film.cjs warlord28.mjs <klasör> <sınıf> ; SAHNE=hat,sancak,duvar,mizrak,duello,migfer,sicra
import { men, flag } from '../../server/warlord.js';
export default async ({ api: _, ...A }) => { const { sim, p, run } = A; let z, m; for (let f = 2; f >= 0 && !m; f--) { await A.zone('cave:0:' + f); z = p.zone; m = [...z.mons.values()].find(q => q.type === 'warlord'); } if (!m) return console.log('boss yok');
  p.lvl = 20; p.god = 1; for (const q of [...z.mons.values()]) if (q !== m) z.mons.delete(q.id); const R = z.bossRoom, put = (x, y) => sim.message(1, JSON.stringify({ t: 'dbg_tp', x, y })), to = (x, y) => put(R.cx + x, R.cy + y);
  to(3, 2); m.aggroed = 1; m.aggro = 60; m.target = p; m.x = R.cx; m.y = R.cy; await run(.5); z.king && (z.king.cd = 99); await A.settle(); await A.freeze(); await run(1); m.def = { ...m.def, range: .1, abil: [], speed: .01 };
  const go = async (k, t, c) => { const F = z.king; F.wall = F.duel = null; F.next = k; m.stunT = m.vulnT = m.stagOn = 0; F.cd = 0; await run(.05); F.cd = 99; await run(t, c); };
  for (const k of (process.env.SAHNE || 'hat,sancak,duvar,mizrak,duello,migfer,sicra').split(',')) { console.log('sahne', k, men(z).length, 'asker'); m.x = R.cx; m.y = R.cy; m.stunT = 0;
    if (k === 'hat') { to(5, 3); await run(1.2, [1.1]); }
    if (k === 'sancak') { to(4, 3); await go(k, 1.6, [.3, 1.4]); const q = flag(z); if (q) { put(q.x + 1.4, q.y + 1); await run(.4, [.3]); sim.message(1, JSON.stringify({ t: 'dbg_kill', n: 1 })); await run(1.6, [.15, .5, 1]); } }
    if (k === 'duvar') { if (men(z).length < 4) { await go('boru', 1.6, [1.3]); } to(6, 2); await go(k, 4, [.6, 1.2, 1.8, 2.6]); }
    if (k === 'mizrak') { to(4, 3); await go(k, 3.6, [.9, 1.4, 2, 2.8, 3.4]); }
    if (k === 'duello') { to(3, 2); await go(k, 7, [.6, 1.6, 2.05, 3.2, 4.4, 5.25, 5.7, 6.5]); }
    if (k === 'migfer') { to(3, 2); m.hp = m.mhp * .35; await run(2.2, [.2, .5, 1, 1.8]); }
    if (k === 'sicra') { to(5, 3); await go(k, 2.4, [.35, .7, 1, 1.15, 1.5]); } } };
