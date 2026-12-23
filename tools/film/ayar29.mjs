// Aynı donmuş karede ayar kıyası: SAHNE=d1:0:0 ODA=2 AYAR='kod1;;kod2;;…' (sayfada çalışır: W=game.world, B=game.composer)
export default async ({ api: _, ...A }) => { const { sim, p, run } = A, V = (process.env.AYAR || '').split(';;'); let f = 1;
  for (const k of (process.env.SAHNE || 'd1:0:0').split(',')) { await A.zone(k); const z = p.zone; p.lvl = 40; p.god = 1; if (f) { await A.settle(); await A.freeze(); f = 0; } const r = z.rooms?.[+(process.env.ODA || 0) % (z.rooms?.length || 1)]; if (r) sim.message(1, JSON.stringify({ t: 'dbg_tp', x: r.cx + .5, y: r.cy + 2 })); await run(2.2); z.mons.clear();
    for (const v of V) { await _.js(`(()=>{const W=game.world,B=game.composer;${v};B.rs=1})()`); await run(.5, [.45]); } } };
