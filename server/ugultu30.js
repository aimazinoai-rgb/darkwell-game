// V30 Uğultu: zindanda gerilim eğrisi. Öldürdükçe karanlık uyanır (3 kademe): 1 fısıltı, 2 iki yandan kuşatma, 3 Avcı.
// Avcı ölünce gerçek bir nefes (18 sn hiçbir şey birikmez). Boss kapısına ilk yaklaşmada istemci 3 sn susar.
const ESIK = [30, 65, 100], NEFES = 18, AV_SURE = 90;
const uygun = z => z.def.type === 'dungeon' && !z.rift && !z.def.raid && !z.def.arena && !z.def.pvp && z.bossRoom;
const oda = (z, p, pay) => { const b = z.bossRoom; return p.x > b.x - pay && p.x < b.x + b.w + pay && p.y > b.y - pay && p.y < b.y + b.h + pay; };
const bossta = z => { for (const m of z.mons.values()) if (m.def.boss && m.alive && m.target) return true; return false; };
const yolla = (G, z, ek) => { const u = z.ug; u.son = u.v | 0; for (const p of z.players) G.send(p, { t: 'ug', v: u.son, k: u.k, ...ek }); };
/** görüş kenarında, ayakta durulabilen bir nokta: önce oyuncunun arkası */
function kenar(G, z, p, a, uz) { for (let i = 0; i < 40; i++) { const b = a + (i % 2 ? 1 : -1) * ((i % 14) >> 1) * .45, r = uz - (i / 14 | 0) * 3, x = p.x + Math.cos(b) * r, y = p.y + Math.sin(b) * r; if (G.canStand(z, x, y) && G.yol(z, x, y) && !oda(z, { x, y }, 1)) return { x, y }; } return null; }
function kusat(G, z, p, u) {
  const n = p.lvl < 8 ? 1 : 2, a = p.face != null ? p.face : 0; let c = 0;
  for (let i = 0; i < n; i++) { const q = kenar(G, z, p, a + Math.PI * (i ? .55 : 1), 12); if (!q) continue; const once = new Set(z.mons.keys()); G.spawnPack(z, q.x, q.y, z.lvlLock || p.lvl, 0); for (const [id, m] of z.mons) if (!once.has(id)) { m.target = p; m.noRespawn = 1; m.ug = 1; c++; } }
  if (!c) { u.v = ESIK[1] - 6; u.k = 1; } // yer yoksa kademe geri alınır, sonra yeniden dener
  return c;
}
function avci(G, z, p, u) {
  const q = kenar(G, z, p, (p.face || 0) + Math.PI, 13) || kenar(G, z, p, 0, 8); if (!q) { u.v = ESIK[2] - 8; u.k = 2; return; }
  const m = G.spawnMon(z, G.D.pick(z.def.pool), q.x, q.y, (z.lvlLock || p.lvl) + (p.lvl < 8 ? 0 : 1), p.lvl < 8 ? 1 : 2, [G.D.pick(Object.keys(G.D.ELITE_AFFIX))], { noRespawn: 1, nm: 'Uğultunun Avcısı' }); if (!m) return;
  m.target = p; m.ugAv = 1; u.av = m.id; u.avT = AV_SURE;
}
export function ugOl(G, z, m, killer) {
  if (!uygun(z) || !killer || !killer.stats) return; const u = z.ug ||= { v: 0, k: 0, n: 0, d: 0 };
  if (m.ugAv && m.id === u.av) { u.v = 0; u.k = 0; u.av = 0; u.n = NEFES; u.tur = (u.tur || 0) + 1; yolla(G, z, { nefes: NEFES }); return; }
  if (u.n > 0 || u.k === 3 || m.def.boss || m.ug && u.k === 3 || bossta(z)) return;
  let kisi = 0; for (const p of z.players) if (!p.dead) kisi++;
  u.v = Math.min(100, u.v + (m.golden ? 9 : m.elite ? 6 : 2.1) / Math.sqrt(Math.max(1, kisi))); u.d = 0;
  const k = u.v >= ESIK[2] ? 3 : u.v >= ESIK[1] ? 2 : u.v >= ESIK[0] ? 1 : 0; if (k <= u.k) return;
  u.k = k; yolla(G, z, { yeni: 1 }); if (k > 1) G.later(k === 2 ? 1.6 : 2.4, () => { const p = killer.zone === z && !killer.dead ? killer : [...z.players].find(q => !q.dead); if (!p || bossta(z)) return; k === 2 ? kusat(G, z, p, u) : avci(G, z, p, u); });
}
export function ugTik(G, z, dt) {
  if (!uygun(z)) return; const u = z.ug ||= { v: 0, k: 0, n: 0, d: 0 };
  if ((u.t = (u.t || 0) - dt) > 0) return; const D = .5 - u.t; u.t = .5;
  if (!z.bossDead) for (const p of z.players) if (!p.dead && !(u.kapi ||= new Set()).has(p.id) && oda(z, p, 7) && !oda(z, p, 0)) { u.kapi.add(p.id); G.send(p, { t: 'ug', v: u.v | 0, k: u.k, sus: 3 }); }
  if (u.n > 0) { u.n -= D; return; }
  if (u.k === 3) { u.avT = (u.avT ?? AV_SURE) - D; const m = u.av && z.mons.get(u.av); if (u.avT <= 0 || u.av && !m) { u.v = 0; u.k = 0; u.av = 0; u.avT = AV_SURE; u.n = NEFES / 2; yolla(G, z); } return; }
  if ((u.d += D) > 14 && u.v > 0) { u.v = Math.max(u.k ? ESIK[u.k - 1] : 0, u.v - 1.1 * D); }
  if (Math.abs((u.son || 0) - u.v) >= 2) yolla(G, z);
}
