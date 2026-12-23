// v28 boss dövüşü, tam anında kareler: node film.cjs boss28.mjs <klasör> hrimvald ; SAHNE=bakis,mizrak…
import { pillars } from '../../server/hrimvald.js';
export default async ({ api: _, ...A }) => { const { sim, p, run } = A; let z, m; for (let f = 2; f >= 0 && !m; f--) { await A.zone('d4:0:' + f); z = p.zone; m = [...z.mons.values()].find(q => q.type === 'frostking'); } if (!m) return console.log('boss yok');
  p.lvl = 20; p.god = 1; for (const q of [...z.mons.values()]) if (q !== m) z.mons.delete(q.id); const R = z.bossRoom, put = (x, y) => sim.message(1, JSON.stringify({ t: 'dbg_tp', x, y })), T = { x: p.x, y: p.y };
  const to = (x, y) => { put(x, y); }; to(R.cx + 5, R.cy + 1); m.aggroed = 1; m.aggro = 60; m.target = p; m.x = R.cx; m.y = R.cy; await run(.5); z.king && (z.king.cd = 99); await A.settle(); await A.freeze(); await run(.3);
  const only = (process.env.SAHNE || 'sutun,bakis,mizrak,kir,cokus').split(','), go = async (k, t, c, f) => { const F = z.king; F.act = null; m.stunT = m.vulnT = 0; F.cd = 0; F.next = k; await run(.05); F.cd = 99; f && f(); await run(t, c); };
  for (const k of only) { console.log('sahne', k, pillars(z).length, 'sütun'); m.x = R.cx; m.y = R.cy; const o = pillars(z)[0], a = o ? Math.atan2(o.y - R.cy, o.x - R.cx) : 0; if (o && k !== 'sutun') { m.x = o.x - Math.cos(a) * 5; m.y = o.y - Math.sin(a) * 5; }
    if (k === 'sutun') { to(R.cx + 4, R.cy + 2); await go(k, 2.2, [.1, .8, 1.2, 1.3, 1.6, 2.1]); }
    if (k === 'bakis') { to(o.x + Math.cos(a) * 2, o.y + Math.sin(a) * 2); await go(k, 3.6, [.3, 1.4, 2.3, 2.6, 2.75, 3.1]); }
    if (k === 'mizrak') { to(o.x + Math.cos(a) * 2.3, o.y + Math.sin(a) * 2.3); await go(k, 2.2, [.5, 1.05, 1.15, 1.25, 1.35, 1.5, 2]); }
    if (k === 'kir') { const q = pillars(z).sort((b, c) => Math.hypot(b.x - m.x, b.y - m.y) - Math.hypot(c.x - m.x, c.y - m.y))[0]; to(q.x + 3, q.y + 3.4); await go(k, 1.8, [.5, 1.1, 1.2, 1.3, 1.5]); }
    if (k === 'cokus') { m.hp = m.mhp * .38; to(R.cx + 4, R.cy); await run(1.8); await go(k, 5, [.1, 1.6, 2.5, 2.7, 3.2, 4.2]); } } };
