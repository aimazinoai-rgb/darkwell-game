// Güçlendirme/savunma becerileri: DIZI=beceri,beceri… her biri için yakından 3 an (kurulma, ortası, son)
export default async ({ api: _, ...A }) => { const { sim, p, D, run, cast } = A; await A.zone('d1:0:0'); const [X, Y] = A.open(p.zone), z = p.zone; z.guardT = 1e9; z.mons.clear();
  for (const s of ['weapon', 'helm', 'chest', 'gloves', 'boots']) { let it; for (let i = 0; i < 60; i++) { it = D.genItem(40, 3, s, p.cls, .6); if (it) break; } if (it) p.eq[s] = it; }
  p.lvl = 60; await A.settle(); await A.freeze(); await run(.3);
  for (const k of (process.env.DIZI || 'warcry').split(',')) { p.buffs = []; await run(.6); p.skills[k] = 5; p.bar = D.barOf(p, p.cls).slice(); p.bar[0] = k; p.cds = {}; p.atkT = 0; p.w = null; p.v = null; p.res = 999; cast(0, 1.9, 0); await run(1.6, [.35, 1.5]); } };
