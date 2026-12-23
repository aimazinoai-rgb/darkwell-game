// Bölge gezisi: SAHNE=<bölge anahtarları> ; her bölgede ADET (5) farklı yerden, düşmanlar yerindeyken genel kareler
export default async ({ api: _, ...A }) => { const { sim, p, run } = A, n = +(process.env.ADET || 5); let first = 1;
  for (const k of (process.env.SAHNE || 'd1:0:0').split(',')) { await A.zone(k); const z = p.zone; p.lvl = 40; p.god = 1; console.log('sahne', k, z.w, z.h, 'oda', z.rooms?.length, 'canavar', z.mons.size);
    const PK = process.env.NESNE, LV = PK ? z.props.filter(q => q.k === PK).map(q => [q.x, q.y + 2]) : process.env.LAV ? [...z.tiles].map((t, i) => t === 3 ? [i % z.w * 2, (i / z.w | 0) * 2] : 0).filter(Boolean) : null, P = LV?.length ? LV.filter((_, i) => i % Math.max(1, LV.length / n | 0) === 0) : z.rooms?.length ? z.rooms.map(r => [r.cx, r.cy]) : [...Array(n)].map((_, i) => [z.w * (.2 + .6 * (i / (n - 1))), z.h * (.3 + .4 * (i % 2))]), st = Math.max(1, P.length / n);
    if (first) { await A.settle(); await A.freeze(); first = 0; }
    for (let i = 0; i < Math.min(n, P.length); i++) { const [x, y] = P[Math.floor(i * st)]; sim.message(1, JSON.stringify({ t: 'dbg_tp', x: x + .5, y: y + 2 })); await run(1.6); await run(.1, [.05]); } } };
