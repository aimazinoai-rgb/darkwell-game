// v28 Moragh dövüşü, tam anında kareler: node film.cjs moragh28.mjs <klasör> <sınıf> ; SAHNE=muhur,tac,kin,curuk,yas,ofke,kibir,aclik,takma
import { seals, SINS, drop } from '../../server/moragh.js';
export default async ({ api: _, ...A }) => { const { sim, p, run } = A; let z, m; for (let f = 3; f >= 0 && !m; f--) { await A.zone('d7:0:' + f); z = p.zone; m = [...z.mons.values()].find(q => q.type === 'ashking'); } if (!m) return console.log('boss yok');
  p.lvl = 40; p.god = 1; for (const q of [...z.mons.values()]) if (q !== m) z.mons.delete(q.id); const R = z.bossRoom, put = (x, y) => sim.message(1, JSON.stringify({ t: 'dbg_tp', x, y })), to = (x, y) => put(R.cx + x, R.cy + y);
  to(3, 2); m.aggroed = 1; m.aggro = 60; m.target = p; m.x = R.cx; m.y = R.cy; await run(.5); z.king && (z.king.cd = 99); await A.settle(); await A.freeze(); await run(1); m.def = { ...m.def, range: .1, abil: [], speed: .01 };
  const go = async (k, t, c) => { const F = z.king; F.act = null; F.next = k; m.stunT = m.vulnT = m.stagOn = 0; F.cd = 0; await run(.05); F.cd = 99; await run(t, c); };
  for (const k of (process.env.SAHNE || 'muhur,tac,kin,curuk,yas,ofke,kibir,aclik,takma').split(',')) { console.log('sahne', k, seals(z).map(s => s.sin).join()); m.x = R.cx; m.y = R.cy; m.stunT = 0; const s = seals(z).slice().sort((a, b) => (b.x + b.y) - (a.x + a.y))[0], a = s ? Math.atan2(s.y - R.cy, s.x - R.cx) : 0;
    if (k === 'muhur') { s && put(s.x + 1.8, s.y + 1.2); await run(1.4, [.5, 1.3]); }
    if (k === 'tac') { to(2, 1.5); await go(k, 3, [.6, 1.6, 2.05, 2.3, 2.6]); }
    if (k === 'kin') { s && put(s.x + Math.cos(a) * 1.5, s.y + Math.sin(a) * 1.5); await go(k, 3, [.5, 1.6, 2.3, 2.6]); }
    if (k === 'curuk') { to(4, 3); await go(k, 4, [.7, 1.8, 2.7, 3.6]); }
    if (k === 'yas') { to(4, 3); await go(k, 5, [.7, 2, 3.5, 4.8]); }
    if (k === 'ofke' && s) { put(s.x + Math.cos(a) * 1.5, s.y + Math.sin(a) * 1.5); await go(k, 3, [.6, 1.15, 1.4, 1.55, 1.8, 2.4]); }
    if (k === 'kibir') { to(4, 2); await go(k, 3.4, [.6, 1.6, 2.4, 2.75, 3]); }
    if (k === 'aclik') { to(6, 3); await go(k, 3, [.5, .95, 1.1, 1.4, 2, 2.3]); }
    if (k === 'takma') { to(3, 3); m.stunT = 99; drop(sim._dbg.MZ, z, z.king, m); m.stunT = 99; await run(1.6, [.3, .6, 1.2]); const C = z.king.crown; C && put(C.x, C.y); await run(3, [.3, 1, 2.5]); } } };
