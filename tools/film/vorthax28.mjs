// v28 Vorthax dövüşü, tam anında kareler: node film.cjs vorthax28.mjs <klasör> <sınıf> ; SAHNE=heykel,ucus,dirilt,kir,kuyruk,kanat,tapin,dolan
import { statues } from '../../server/vorthax.js';
export default async ({ api: _, ...A }) => { const { sim, p, run } = A; let z, m; for (let f = 2; f >= 0 && !m; f--) { await A.zone('d6:0:' + f); z = p.zone; m = [...z.mons.values()].find(q => q.type === 'ashdragon'); } if (!m) return console.log('boss yok');
  p.lvl = 30; p.god = 1; for (const q of [...z.mons.values()]) if (q !== m) z.mons.delete(q.id); const R = z.bossRoom, put = (x, y) => sim.message(1, JSON.stringify({ t: 'dbg_tp', x, y })), to = (x, y) => put(R.cx + x, R.cy + y);
  to(3, 2); m.aggroed = 1; m.aggro = 60; m.target = p; m.x = R.cx; m.y = R.cy; await run(.5); z.king && (z.king.cd = 99); await A.settle(); await A.freeze(); await run(.3); m.def = { ...m.def, range: .1, abil: [], speed: .01 };
  const go = async (k, t, c) => { const F = z.king; F.act = null; F.next = k; m.stunT = m.vulnT = m.stagOn = 0; F.cd = 0; await run(.05); F.cd = 99; await run(t, c); };
  for (const k of (process.env.SAHNE || 'heykel,ucus,dirilt,kir,kuyruk,kanat,tapin,dolan').split(',')) { console.log('sahne', k, statues(z).length, 'heykel'); m.x = R.cx; m.y = R.cy; m.stunT = 0; const s = statues(z).slice().sort((a, b) => (b.x + b.y) - (a.x + a.y))[0], a = s && Math.atan2(s.y - R.cy, s.x - R.cx);
    if (k === 'heykel') { s && put(s.x + 1.6, s.y + 1.4); await run(1.2, [1]); }
    if (k === 'ucus') { to(4, 1); await go(k, 5, [.6, 1.2, 1.5, 1.8, 2.2, 3, 4]); }
    if (k === 'dirilt') { to(3, 3); await go(k, 2.6, [.4, 1, 1.35, 1.5, 1.8]); }
    if (k === 'kir' && s) { m.x = s.x - Math.cos(a) * 3; m.y = s.y - Math.sin(a) * 3; to(3, 3); await run(.4); A.sim.message(1, JSON.stringify({ t: 'dbg_kill', id: s.id })); if (s.alive) { s.hp = 1; p.zone && sim._dbg.MZ.kill && sim._dbg.MZ.kill(z, s, p); } await run(2, [.15, .35, .6, .9, 1.6]); }
    if (k === 'kuyruk') { to(3.5, 2); await go(k, 1.8, [.6, 1, 1.15, 1.35]); }
    if (k === 'kanat') { s && put(s.x + Math.cos(a) * 1.5, s.y + Math.sin(a) * 1.5); await go(k, 2.4, [.8, 1.5, 1.7, 2]); }
    if (k === 'tapin') { to(4, 2); await go(k, 4, [.5, 1.6, 2.4, 2.9, 3.4]); }
    if (k === 'dolan') { to(5, 3); await go(k, 8.5, [.8, 1.6, 2.4, 3.6, 5, 6.5]); } } };
