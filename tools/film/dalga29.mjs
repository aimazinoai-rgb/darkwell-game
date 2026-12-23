// şok dalgası bükülmesi: aynı kare dalgasız ve dalgalı. BOLGE
export default async ({ api: _, ...A }) => { const { p, run } = A; await A.zone(process.env.BOLGE || 'd1:0:0'); const [X, Y] = A.open(p.zone); p.zone.guardT = 1e9; p.zone.mons.clear(); A.msg({ t: 'dbg_tp', x: X, y: Y }); await _.sleep(2500); await A.settle(); await A.js(`document.querySelector('#k28card [data-x=ok]')?.click();document.querySelectorAll('#lore').forEach(e=>e.remove())`); await A.freeze(); await run(.3, [.25]);
  await _.js(`game.fx.boom(${X + 2}, ${Y}, 6, 0xff8a30, true)`); await run(.5, [.08, .16, .26]); };
