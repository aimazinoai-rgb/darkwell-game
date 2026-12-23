// Büyücünün v28 takımı: her beceri gerçek düşmanlarla, kareler tam anında. SAHNE=ember,wave… ile seçilir
export default async ({ api: _, ...A }) => { const { sim, p, D, run, cast, js } = A; await A.zone(process.env.BOLGE || 'd1:0:0'); const [X, Y] = A.open(p.zone); p.lvl = 60; for (const k of D.KIT28.sorc) p.skills[k] = 5; p.bar = [...D.KIT28.sorc, '', '', '']; sim._dbg.recalc(p); const z = p.zone; z.guardT = 1e9; const ids = []; p.x = X; p.y = Y; A.msg({ t: 'dbg_tp', x: X, y: Y });
  const set = (n, o = {}) => { z.mons.clear(); p.x = X; p.y = Y; p.hp = p.stats.maxHp = 1e7; p.res = 1e6; p.cds = {}; p.w = null; const M = []; for (let i = 0; i < n; i++) { const m = sim._dbg.spawnMon(z, o.t || ['zombie', 'ghoul', 'skeleton'][i % 3], X + 5 + (i % 3) * 1.3, Y - 1.2 + (i / 3 | 0) * 1.6 + (i % 2) * .4, 1); m.elite = 0; if (o.hp !== 0) m.hp = m.mhp = o.hp || 1e8; M.push(m); } return M; };
  const only = (process.env.SAHNE || 'ember,wave,grip,ash,rock').split(','); set(6); await A.settle(); await A.freeze();
  const S = { ember: async () => { const M = set(3); await run(.4); for (let i = 0; i < 3; i++) { cast(0, M[0].x - p.x, M[0].y - p.y); await run(i < 2 ? .8 : .45, i < 2 ? [.6] : [.15]); } await run(1.4, [.15, .6, 1.3]); },
    wave: async () => { set(6); await run(.3); cast(1, 6, 0); await run(1.1, [.15, .35, .55, 1]); cast(0, 5, 0); await run(.8, [.3, .4, .5]); },
    grip: async () => { const M = set(6); await run(.3); cast(1, 6, 0); await run(.9); cast(2, M[0].x - p.x, M[0].y - p.y); await run(.6, [.3, .55]); cast(2, 9, 2); await run(.8, [.15, .3, .35, .5]); },
    ash: async () => { set(6); await run(.8); cast(3, -8, 0); await run(3.1, [.1, .5, 1.3, 2.3, 2.65, 2.8]); },
    rock: async () => { const M = set(6); await run(.2); cast(4, 3.4, -.4); await run(1.6, [.55, .75, .85, 1.5]); cast(4, 12, 0); await run(1.4, [.25, .4, .55, .9]); } };
  for (const k of only) { console.log('sahne', k); await S[k](); await run(1.5); } };
