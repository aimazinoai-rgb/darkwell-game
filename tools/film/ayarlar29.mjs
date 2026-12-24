// yazı boyu (ys 0-2) + renk körü yardımı (rk) ekranları. W=915 H=412 S=1.5 HUD=1 DOKUN=1; YS=2 RK=1
export default async ({ api: _, ...A }) => { const { p, D, run, js } = A; await A.zone('d1:0:0'); const [X, Y] = A.open(p.zone), z = p.zone; z.guardT = 1e9; z.mons.clear(); p.lvl = 30; p.god = 1; A.msg({ t: 'dbg_tp', x: X, y: Y });
  p.inv = Array.from({ length: 14 }, (_, i) => D.genItem(30, i % 5, ['weapon', 'helm', 'chest', 'gloves', 'boots', 'ring', 'amulet'][i % 7], p.cls, .6, null, D.KIT28[p.cls])); A.msg({ t: 'dbg_item', slot: 'ring' }); await A.settle();
  await js(`game.setSetting('ys',${+(process.env.YS ?? 2)});game.setSetting('rk',${+(process.env.RK ?? 1)})`);
  await js(`(()=>{const q=${+(process.env.SN || 12)},f=game.fx,x=${X},y=${Y};f.warn(x-3.2,y,2.2,+q,0xff2200);f.line(x+1,y-2,.35,7,+q,1.1,0xaa2200);f.warn(x+2.5,y+2.6,1.8,+q,0x30ff60)})()`); await run(.5, [.4]); await js(`game.ui.hideTip?.()`);
  for (const k of (process.env.PAN || 'inv,skills,char,settings').split(',')) { await js(`game.ui.open?game.ui.open('${k}'):game.ui.toggle('${k}')`).catch(e => console.log('RAG', e.message)); await run(.4, [.35]); } };
