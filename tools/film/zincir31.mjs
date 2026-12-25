// V31 üç vuruşluk zincir: her vuruştan KARE anları. ADET=5 BOLGE=d1:0:0. film.cjs zincir31.mjs <klasör> <sınıf>
export default async ({ api: _, ...A }) => { const { sim, p, D, run } = A; await A.zone(process.env.BOLGE || 'd1:0:0'); const [X, Y] = A.open(p.zone), z = p.zone, key = D.KIT28[p.cls][0], n = +(process.env.ADET || 5); z.guardT = 1e9; z.mons.clear(); p.lvl = 60;
  p.god = 1; p.bar = [...D.KIT28[p.cls]]; for (const k of p.bar) p.skills[k] = 5; const lk = [];
  for (const s of ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots']) try { p.eq[s] = D.genItem(60, 3, s, p.cls, .6, null, D.KIT28[p.cls]); } catch { }
  sim._dbg.recalc(p); A.msg({ t: 'dbg_tp', x: X, y: Y }); A.msg({ t: 'dbg_item', slot: 'ring' }); await A.settle(); await A.freeze(); await run(.3, []);
  for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .5, m = sim._dbg.spawnMon(z, process.env.TUR || 'zombie', p.x + Math.cos(a) * 2, p.y + Math.sin(a) * 2, 30, 0); m.hp = m.mhp = 1e9; m.dmg = 0; m.speed = .4; m.elite = 0; }
  await run(.5, []); const K = (process.env.KARE || '.12,.3').split(',').map(Number), son = +(process.env.ARA || .55); for (let i = 0; i < 3; i++) { p.cds = { zz: 9 }; p.lockT = p.atkT = 0; p.res = p.stats.maxRes; A.cast(0, 2, 0); await run(son, K); } };
