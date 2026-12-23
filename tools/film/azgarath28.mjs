// v28 Azgarath dövüşü, tam anında kareler: node film.cjs azgarath28.mjs <klasör> <sınıf> ; SAHNE=yar,fiskir,zincir,cengel,ofke,bol
import { stakes } from '../../server/azgarath.js';
export default async ({ api: _, ...A }) => { const { sim, p, run } = A; let z, m; for (let f = 2; f >= 0 && !m; f--) { await A.zone('d3:0:' + f); z = p.zone; m = [...z.mons.values()].find(q => q.type === 'azgarath'); } if (!m) return console.log('boss yok');
  p.lvl = 20; p.god = 1; for (const q of [...z.mons.values()]) if (q !== m) z.mons.delete(q.id); const R = z.bossRoom, put = (x, y) => sim.message(1, JSON.stringify({ t: 'dbg_tp', x, y })), to = (x, y) => put(R.cx + x, R.cy + y);
  to(3, 2); m.aggroed = 1; m.aggro = 60; m.target = p; m.x = R.cx; m.y = R.cy; await run(.5); z.king && (z.king.cd = 99); await A.settle(); await A.freeze(); await run(.3); m.def = { ...m.def, range: .1, abil: [], speed: .01 };
  const go = async (k, t, c) => { const F = z.king; F.act = null; F.next = k; m.stunT = m.vulnT = m.stagOn = 0; F.cd = 0; await run(.05); F.cd = 99; await run(t, c); };
  for (const k of (process.env.SAHNE || 'yar,fiskir,zincir,cengel,ofke,bol').split(',')) { console.log('sahne', k, stakes(z).length, 'kazık'); m.x = R.cx; m.y = R.cy; m.stunT = 0; const s = stakes(z).slice().sort((a, b) => (b.x + b.y) - (a.x + a.y))[0];
    if (k === 'yar') { to(4, 2.5); await go(k, 3, [.5, 1, 1.12, 1.3, 1.8, 2.8]); }
    if (k === 'fiskir') { to(4, 2.5); await go('yar', 1.6); to(2, 5); await go(k, 2.4, [.6, 1.15, 1.25, 1.4, 1.7, 2.1]); }
    if (k === 'zincir') { put(s.x + .7, s.y + .6); await run(1, [.15, .4, .9]); await go('hucum', 4.2, [.5, .95, 1.1, 1.2, 1.35, 1.8, 3, 4]); }
    if (k === 'cengel') { to(5, 2); await go(k, 2.6, [.4, .8, .95, 1.1, 1.3, 2]); }
    if (k === 'ofke') { to(3, 2.5); await go(k, 2, [.1, .3, .8, 1.6]); z.king.fury = 0; }
    if (k === 'bol') { m.hp = m.mhp * .38; to(3, 3); await run(2.2); await go(k, 3.4, [1.3, 1.5, 1.8, 2.6, 3.3]); } } };
