// v28 Mantar Kral dövüşü, tam anında kareler: node film.cjs mantar28.mjs <klasör> <sınıf> ; SAHNE=tohum,ye,agiz,kok,nefes,kaldir,spor
import { shrooms, sprout } from '../../server/mantar.js';
export default async ({ api: _, ...A }) => { const { sim, p, run } = A; let z, m; for (let f = 2; f >= 0 && !m; f--) { await A.zone('d5:0:' + f); z = p.zone; m = [...z.mons.values()].find(q => q.type === 'mushking'); } if (!m) return console.log('boss yok');
  p.lvl = 20; p.god = 1; for (const q of [...z.mons.values()]) if (q !== m) z.mons.delete(q.id); const R = z.bossRoom, MZ = sim._dbg.MZ, to = (x, y) => sim.message(1, JSON.stringify({ t: 'dbg_tp', x: R.cx + x, y: R.cy + y }));
  to(4, 2); m.aggroed = 1; m.aggro = 60; m.target = p; m.x = R.cx; m.y = R.cy; await run(.5); z.king && (z.king.cd = 99); await A.settle(); await A.freeze(); await run(.3);
  const go = async (k, t, c) => { const F = z.king; F.act = null; m.stunT = m.vulnT = m.stagOn = 0; F.cd = 0; F.next = k; await run(.05); F.cd = 99; await run(t, c); };
  const at = (x, y, age = 7) => sprout(MZ, z, m, R.cx + x, R.cy + y, age), kes = q => q && sim._dbg.killMon(z, q, p);
  for (const k of (process.env.SAHNE || 'tohum,ye,agiz,kok,nefes,kaldir,spor').split(',')) { console.log('sahne', k); for (const q of shrooms(z)) kes(q); for (const q of [...z.mons.values()]) if (q !== m) z.mons.delete(q.id); await run(.4); m.x = R.cx; m.y = R.cy; to(4, 2);
    if (k === 'tohum') { await go(k, 2.4, [.2, .7, 1.15, 1.6]); z.king.cd = 99; await run(6.6, [2, 5.4, 6.5]); }
    if (k === 'ye') { at(3, -1.5); at(5.5, 0, 2); await run(1, [.8]); await go(k, 3.6, [.6, 1.1, 1.6, 2.4, 2.7]); }
    if (k === 'agiz') { const q = at(3, -1.5); await run(.6); await go(k === 'agiz' ? 'ye' : k, 1.1, [1]); kes(q); await run(1.6, [.05, .15, .4, .9, 1.4]); }
    if (k === 'kok') { at(6.5, -2, 5); at(-2, 3.5, 5); at(1, -4, 3); await run(1); await go(k, 2.8, [.6, 1.15, 1.25, 1.5, 2.2]); }
    if (k === 'nefes') { at(5.5, 1, 1); at(-3, 2, 1); await run(.8); await go(k, 2.6, [.5, 1.1, 1.3, 1.5, 1.9]); }
    if (k === 'kaldir') { await go(k, 3, [.5, 1.1, 1.4, 2, 2.6]); }
    if (k === 'spor') { const q = at(4, 2); await run(.8); kes(q); await run(1, [.6]); await go(k, 5, [.8, 2, 3.2, 3.5, 3.8, 4.4]); } } };
