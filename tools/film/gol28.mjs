// Göletler: SAHNE=d4:0:0,d5:0:0,d6:0:0,d2:0:0 — her durumun öncesi, anı ve sonrası
import * as GL from '../../server/gol28.js';
export default async ({ api: _, ...A }) => { const { sim, p, run } = A; let first = 1; const SEQ = { buz: ['earth', 'lightning', 'cold'], gaz: ['fire'], kor: ['cold', 'earth'], zift: ['fire'] };
  for (const k of (process.env.SAHNE || 'd4:0:0').split(',')) { await A.zone(k); const z = p.zone; p.lvl = 40; p.god = 1; z.mons.clear(); console.log('sahne', k, 'gölet', z.gol?.length, (z.gol || []).map(g => g.m + g.rr).join(' ')); const g = (z.gol || []).sort((a, b) => b.rr - a.rr)[0]; if (!g) continue;
    sim.message(1, JSON.stringify({ t: 'dbg_tp', x: g.x - g.rr - 1, y: g.y + 1.5 })); if (first) { await A.settle(); await A.freeze(); first = 0; }
    for (let i = 0; i < 5; i++) { const m = sim._dbg.spawnMon(z, z.def.pool[0], g.x + Math.cos(i * 1.26) * g.rr * .5, g.y + Math.sin(i * 1.26) * g.rr * .5, 40); if (m) { m.hp = m.mhp = 1e8; m.speed = 0; m.dmg = 0; } }
    await run(1.2, [1.1]); for (const el of SEQ[g.m]) { sim._dbg.golTouch(z, p, g.x, g.y, el, 1); await run(1.4, [.12, .4, 1.2]); } } };
