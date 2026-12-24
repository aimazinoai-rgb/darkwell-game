// v25 beceri güçleri (shared/legends25.js) — sunucu etkileri. S: sim'in araçları {fx, hitMon, explode, healP, addBuff, castEcho, now}
const R = Math.random, near = (z, x, y, r, not) => { const l = []; for (const m of z.mons.values()) if (m.alive && !m.pvp && m !== not && Math.hypot(m.x - x, m.y - y) < r) l.push(m); return l; };
/** aynı güç kalabalıkta her isabette tetiklenip sunucuyu ve ekranı boğmasın */
const ready = (p, k, t, now) => { const L = p.lpT ||= {}; if ((L[k] || 0) > now) return false; L[k] = now + t; return true; };
const area = (z, p, x, y, r, t, mul, sk, key) => z.areas.push({ kind: 'cloud', x, y, r, t, tick: .5, acc: 0, owner: p, sk: { dmg: mul, color: sk.color, el: sk.el }, key });

/** beceri hazırlanırken: becerinin kendisini değiştiren güçler */
export function shape(p, key, sk, P) {
  if (P.bedel && sk.cost) sk = { ...sk, cost: 0 };
  if (P.infaz) sk = { ...sk, exec: { hp: Math.max(.3, sk.exec?.hp || 0), mul: Math.max(2.2, sk.exec?.mul || 0) } };
  if (P.dort) { const n = p.lpN ||= {}; if ((n[key] || 0) >= 3) { sk = { ...sk, big: 1, dmg: (sk.dmg || 0) * 2.5 }; if (sk.radius) sk.radius *= 1.4; if (sk.arc) sk.arc *= 1.3; if (sk.size) sk.size *= 1.4; if (sk.width) sk.width *= 1.4; } }
  return sk;
}
/** beceri gerçekten kullanıldıktan sonra (bedel ödendi) */
export function cast(S, z, p, slot, key, sk, tx, ty, P) {
  const now = S.now(), far = ['ground', 'cloud', 'leap', 'dash', 'blink', 'trap', 'barrage'].includes(sk.type), a = Math.atan2(ty - p.y, tx - p.x), d = Math.min(Math.hypot(tx - p.x, ty - p.y), sk.range || 3), k = far ? d : sk.type === 'nova' || sk.type === 'orbit' ? 0 : Math.min(d, 4);
  if (P.dort) { const n = p.lpN ||= {}; n[key] = sk.big ? 0 : (n[key] || 0) + 1; }
  if (P.iz && ready(p, key + 'iz', .9, now)) { const x = p.x + Math.cos(a) * k, y = p.y + Math.sin(a) * k; area(z, p, x, y, 2.4, 4, .4, sk, key); S.fx(z, { k: 'cloud', x, y, r: 2.4, t: 4, c: sk.color }); }
  if (P.ikiz) S.castEcho(p, slot, p.x * 2 - tx, p.y * 2 - ty, .6);
  if (P.kalkan) S.addBuff(p, { id: 'lp_kalkan', dur: 4, armorPct: 40 });
  if (P.cember) S.explode(z, p, p.x, p.y, 5, 2.5, sk.color);
  if (P.tazele) for (const q in p.cds) if (q !== key) p.cds[q] = Math.max(0, p.cds[q] - 1.2);
  if (P.sifa) S.healP(p, p.stats.maxHp * .08);
}
export function hit(S, z, p, m, key, sk, P) {
  const now = S.now();
  if (P.curuk) { m.vulnT = 4; m.vulnP = Math.max(m.vulnP || 0, 15); }
  if (P.dondur && !m.def.boss && R() < .15) m.stunT = Math.max(m.stunT, .8);
  if (P.sicra && R() < .2 && ready(p, key + 'si', .25, now)) { const T = near(z, m.x, m.y, 7, m).slice(0, 3); if (T.length) { S.fx(z, { k: 'chain', pts: [[m.x, m.y], ...T.map(q => [q.x, q.y])], c: sk.color, el: sk.el }); for (const q of T) S.hitMon(z, p, q, 1.1, { color: sk.color, el: sk.el }, { noProc: 1, key }); } }
  if (P.girdap && R() < .15 && ready(p, key + 'gi', 1.5, now)) { S.fx(z, { k: 'nova', x: m.x, y: m.y, r: 5, c: sk.color, s: 'pull' }); for (const q of near(z, m.x, m.y, 5, m)) if (!q.def.boss && !q.charge) { const dx = m.x - q.x, dy = m.y - q.y, dd = Math.hypot(dx, dy); if (dd > 1.4) q.charge = { vx: dx / dd * 12, vy: dy / dd * 12, t: (dd - 1.2) / 12, hit: new Set(), soft: 1 }; } }
}
export function kill(S, z, p, m, key, sk, P) {
  const now = S.now();
  if (P.ceset && ready(p, key + 'ce', .12, now)) S.explode(z, p, m.x, m.y, 3.5, 1.8, sk.color);
  if (P.av) { const b = (p.buffs || []).find(b => b.id === 'lp_av'), n = Math.min(10, (b ? b.n : 0) + 1); S.addBuff(p, { id: 'lp_av', n, dur: 6, dmgPct: 4 * n }); }
  if (P.ruh && ready(p, key + 'ru', .2, now)) for (const q of near(z, m.x, m.y, 9, m).slice(0, 3)) { S.fx(z, { k: 'chain', pts: [[m.x, m.y], [q.x, q.y]], c: sk.color, el: sk.el }); S.hitMon(z, p, q, 1.3, { color: sk.color, el: sk.el }, { noProc: 1, key }); }
  if (P.bekle && p.cds[key] && ready(p, key + 'be', .5, now)) p.cds[key] = Math.max(0, p.cds[key] - 1);
  if (P.oz && ready(p, key + 'oz', .4, now)) { area(z, p, m.x, m.y, 2.2, 3, .4, sk, key); S.fx(z, { k: 'cloud', x: m.x, y: m.y, r: 2.2, t: 3, c: sk.color }); }
}
