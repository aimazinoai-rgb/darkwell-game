// v27 çevreyi kullanan canavarlar. Hepsi okunur (hazırlık süresi var) ve her birinin karşılığı var:
//   Mezar trolü fıçı/küp kapıp fırlatır, yoksa yanındaki çürük ölüyü atar  → işaretten çık; kaldırırken sersemlet, elinde patlar
//   Leş yiyici cesetle beslenir, bitirirse semirir                          → yerken vur, lokması düşer
//   İskelet kemiklerinden toplanır                                          → kemik yığınının üstüne bas, toplanamaz
//   Lideri ölen sürü panikler; sıçanlar ateşten dağılır
const TROLL = new Set(['gravetroll', 'cyclops']), hyp = Math.hypot;
export function wits(A, z, m, t, td, dt) { m.wT = (m.wT ?? 1.5 + Math.random() * 3) - dt;
  if (m.eat) { const c = m.eat; if (m.hp < c.hp * .93) { m.eat = null; m.wT = 6; A.fx(z, { k: 'say', id: m.id, s: 'Benim lokmam!' }); return false; } const d = hyp(c.x - m.x, c.y - m.y);
    if (!c.on) { if ((c.t += dt) > 3) { m.eat = null; return false; } if (d > .9) { const a = Math.atan2(c.y - m.y, c.x - m.x); m.face = a; A.move(z, m, Math.cos(a) * m.speed * 1.25 * dt, Math.sin(a) * m.speed * 1.25 * dt); return true; } c.on = 1; c.t = 0; A.fx(z, { k: 'gnaw', id: m.id, x: c.x, y: c.y, t: 2.4 }); }
    if ((c.t += dt) < 2.4) return true; z.corpses = (z.corpses || []).filter(q => q !== c.c); m.eat = null; m.wT = 12; m.fat = 1; m.mhp *= 1.6; m.hp = m.mhp; m.dmg *= 1.35; m.size *= 1.28; A.fx(z, { k: 'fat', id: m.id, s: m.size }); return true; }
  if (m.wT > 0 || m.wind > 0 || m.def.boss) return false;
  if (TROLL.has(m.type) && td > 3.5 && td < 14) { let o = null, b = 6; for (const u of A.urns(z)) { const d = hyp(u.x - m.x, u.y - m.y); if (d < b) { b = d; o = u; } } let q = null; if (!o) { b = 3.6; for (const e of z.mons.values()) if (e !== m && e.alive && e.type === 'zombie' && !e.elite && !(e.stunT > 0)) { const d = hyp(e.x - m.x, e.y - m.y); if (d < b) { b = d; q = e; } } }
    if (!o && !q) { m.wT = 1.5; return false; } m.wT = 7 + Math.random() * 4; const T = .95; m.stunT = T + .25; if (o) A.take(z, o); else { q.stunT = T + .9; q.x = m.x; q.y = m.y; } A.fx(z, { k: 'lift', id: m.id, q: q ? q.id : 0, keg: o ? (o.keg ? 1 : 2) : 0, t: T }); m.lift = 1; const h0 = m.stagOn || 0;
    A.later(T, () => { m.lift = 0; if (!m.alive) { if (o) A.blast(z, m.x, m.y, o.keg, m); return; } if ((m.stagOn || 0) !== h0 || m.stunT > .4) { if (o) A.blast(z, m.x, m.y, o.keg, null); return; } // sersemletilen trolün elinde patlar
      const F = .75, { x, y } = A.aim(z, m, t, F); A.fx(z, { k: 'lob', id: m.id, q: q ? q.id : 0, keg: o ? (o.keg ? 1 : 2) : 0, x: m.x, y: m.y, tx: x, ty: y, t: F }); A.fx(z, { k: 'atk', id: m.id });
      A.warn(z, x, y, q ? 1.8 : 2.6, F, () => { if (q) { if (q.alive) { q.x = x; q.y = y; A.hurt(z, x, y, 1.8, m.dmg * .8, m.lvl, m); A.fx(z, { k: 'dust', x, y }); q.target = t; } } else { A.hurt(z, x, y, 2.6, m.dmg * (o.keg ? 1.3 : .9), m.lvl, m); A.blast(z, x, y, o.keg, m); } }, 0xff7a20); }); return true; }
  if (m.type === 'ghoul' && !m.fat && td > 3 && z.corpses && z.corpses.length) { let c = null, b = 7; for (const q of z.corpses) { const d = hyp(q.x - m.x, q.y - m.y); if (d < b) { b = d; c = q; } } if (c && (z.eatT || 0) < A.now()) { z.eatT = A.now() + 2.5; m.eat = { c, x: c.x, y: c.y, t: 0, hp: m.hp }; return true; } m.wT = 1; }
  return false; }
/** ölüm: iskelet toplanması + panik */
export function witsDie(A, z, m, killer, crit) {
  if (m.elite && !m.def.boss) { let n = 0; for (const q of z.mons.values()) if (q.alive && !q.elite && !q.def.boss && !q.pvp && hyp(q.x - m.x, q.y - m.y) < 9) { q.fleeT = 1.4 + Math.random() * .9; q.eat = null; n++; } if (n > 2) A.fx(z, { k: 'panic', x: m.x, y: m.y, n }); return; }
  if ((m.type === 'skeleton' || m.type === 'skelarcher') && !m.risen && !m.horde && !crit && m.xp !== 0 && Math.random() < .28) { const T = 3.6, x = m.x, y = m.y, { type, lvl } = m; A.fx(z, { k: 'bones', x, y, t: T }); let done = 0;
    const chk = i => A.later(.2, () => { if (done) return; for (const p of z.players) if (!p.dead && hyp(p.x - x, p.y - y) < 1.25) { done = 1; A.fx(z, { k: 'bonesx', x, y }); return; } if (i * .2 < T) chk(i + 1); else { done = 1; if (!z.players.size) return; const q = A.spawn(z, type, x, y, lvl); if (q) { q.risen = 1; q.noRespawn = 1; q.hp = q.mhp *= .5; q.xp = 0; A.fx(z, { k: 'rise', id: q.id, x, y }); } } }); chk(1); } }
/** ateş yiyen sıçan sürüsü dağılır */
export function witsHit(A, z, m, el) { if (el !== 'fire' || m.type !== 'plaguerat') return; const n = A.now(); if ((m.scT || 0) > n) return; for (const q of z.mons.values()) if (q.alive && q.type === 'plaguerat' && hyp(q.x - m.x, q.y - m.y) < 4.5) { q.scT = n + 6; q.fleeT = 1.3; } }
