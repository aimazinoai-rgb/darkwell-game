// v28 Kemik Kraliçe dövüşü, tam anında kareler: node film.cjs ysolde28.mjs <klasör> <sınıf> ; SAHNE=cagir,kucak,agit,ninni,kafes,hepsi
import { kids, graves } from '../../server/ysolde.js';
export default async ({ api: _, ...A }) => { const { sim, p, run } = A; let z, m; for (let f = 2; f >= 0 && !m; f--) { await A.zone('d2:0:' + f); z = p.zone; m = [...z.mons.values()].find(q => q.type === 'bonequeen'); } if (!m) return console.log('boss yok');
  p.lvl = 20; p.god = 1; for (const q of [...z.mons.values()]) if (q !== m) z.mons.delete(q.id); const R = z.bossRoom, put = (x, y) => sim.message(1, JSON.stringify({ t: 'dbg_tp', x, y })), to = (x, y) => put(R.cx + x, R.cy + y);
  to(3, 2); m.aggroed = 1; m.aggro = 60; m.target = p; m.x = R.cx; m.y = R.cy; await run(.5); z.king && (z.king.cd = 99); await A.settle(); await A.freeze(); await run(.3); m.def = { ...m.def, range: .1, abil: [] };
  const go = async (k, t, c) => { const F = z.king; m.stunT = m.vulnT = m.stagOn = 0; F.cd = 0; F.next = k; await run(.05); F.cd = 99; await run(t, c); }, son = async () => { for (const q of kids(z)) { q.g.kid = null; z.mons.delete(q.id); } await run(.3); };
  for (const k of (process.env.SAHNE || 'cagir,kucak,agit,ninni,kafes,hepsi').split(',')) { console.log('sahne', k, graves(z).length, 'mezar'); await son(); m.x = R.cx; m.y = R.cy; const G = graves(z).slice().sort((a, b) => b.y - a.y)[0];
    if (k === 'cagir') { for (const o of graves(z)) o.kid = o === G ? null : { alive: 1 }; put(G.x + 2.4, G.y + .5); await go(k, 3, [.5, 1.4, 1.8, 2.4]); const q = kids(z)[0]; if (q) put(q.x + 1, q.y + .6); await run(.6, [.4]); to(1.5, 2); await run(1.4, [.5, 1.2]); put(G.x + 1, G.y + .9); await run(2.6, [.5, 1, 1.4, 2.2]); for (const o of graves(z)) o.kid = null; }
    if (k === 'kucak') { to(4, 3.5); await go('cagir', 7.5, [3, 5, 6, 6.6, 7.2]); }
    if (k === 'agit') { put(G.x + .9, G.y + .9); await go(k, 3.6, [.6, 1.3, 1.6, 1.8, 2, 2.5]); }
    if (k === 'ninni') { to(5, 2.5); await go(k, 3.6, [.5, 1.5, 2.6, 2.95, 3.4]); }
    if (k === 'kafes') { to(2.2, 1.6); await go(k, 2.6, [.6, 1.35, 1.6, 2.2, 2.35]); await run(1); m.x = R.cx; m.y = R.cy; to(1, .6); await go(k, .5); to(5, 2); await run(2.4, [.6, .9, 1.4, 2]); }
    if (k === 'hepsi') { m.hp = m.mhp * .38; to(3, 3); await run(2.2); await go(k, 3, [.6, 1.5, 2, 2.8]); } } };
