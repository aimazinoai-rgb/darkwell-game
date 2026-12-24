// v28 takım kuralları (veri: shared/kit28.js). Durum: p.w (oyuncu, kaydedilmez) ve m.emb / m.fire / m.ice / m.lure (canavar).
import { T28 } from '../shared/kit28.js';
import * as X from './kit28x.js';
export { T28 as T };
export const big = m => m.def.boss || m.elite === 3 || m.pvp || m.size > 2.1;
export const near = (z, x, y, r) => [...z.mons.values()].filter(m => m.alive && Math.hypot(m.x - x, m.y - y) <= r + m.size * .4);
export const say = (A, z, act, o) => A.fx(z, { k: 'k28', act, ...o });
export const throwOff = (m, a, v, t, p) => { if (m.k28 && m.k28.tie) X.yank(m, a, v, t, p, throwOff); if (m.alive && !big(m)) { m.stunT = Math.max(m.stunT, t); m.charge = { vx: Math.cos(a) * v, vy: Math.sin(a) * v, t, hit: new Set(), soft: 1, by: p }; } };

/** dondur: küçükler heykel olur (kıpırdayamaz), büyükler çatlar (yavaş + sıradaki ateş ağır vurur) */
function freeze(A, z, p, m, sk, key, mul) {
  if (!m.alive) return; if (m.fire) { m.fire = null; m.emb = 0; say(A, z, 'douse', { id: m.id }); }
  m.ice = { t: big(m) ? 5 : sk.ice, p, sk, key, mul, big: big(m) }; if (big(m)) { m.slowT = 4; m.slowP = Math.max(m.slowP || 0, 35); } else { m.stunT = Math.max(m.stunT, sk.ice); m.charge = null; m.fleeT = 0; }
  say(A, z, 'ice', { id: m.id, t: m.ice.t, b: big(m) ? 1 : 0 });
}
/** heykel kırılır: kırıklar çevreyi deler; değdiği başka heykel de kırılır (zincir) */
function shatter(A, z, m, x = m.x, y = m.y, dead = 0) {
  const I = m.ice; if (!I) return; m.ice = null; say(A, z, 'shatter', { id: m.id, x, y, r: 3.2, b: I.big ? 1 : 0, dead }); const { p, sk, key, mul } = I; if (!p || p.zone !== z || p.dead) return; if (!I.big) m.stunT = Math.min(m.stunT, .5);
  for (const q of near(z, x, y, 3.2)) if (q !== m) { const had = q.ice && !q.ice.big; A.hitMon(z, p, q, mul * sk.shard / sk.dmg * (1 + .3 * (p.stats.iz && p.stats.iz.izCok || 0)), { ...sk, noIce: 1 }, { key, noProc: 1 }); if (had && q.ice) A.later(.12, () => q.ice && shatter(A, z, q)); }
}
/** tutuştur: yanar, panikle koşar, değdiğini (en çok iki kuşak) yakar */
export function ignite(A, z, p, m, gen, mul, key) { m.emb = 0; const T = (big(m) ? 5 : 3.6) * (1 + (p.stats.iz && p.stats.iz.izUzat || 0) / 100); m.fire = { t: T, k: .5, gen, p, mul, key, seen: new Set() }; if (!big(m)) { m.fleeT = Math.max(m.fleeT || 0, T * .6); m.stunT = Math.min(m.stunT, .15); } say(A, z, 'fire', { id: m.id, t: T }); }

/** hitMon'dan sonra: kor sayımı, buz kırılması */
export function hit(A, z, p, m, sk, opts, mul) {
  if (m.k28 || sk.mk || opts && opts.key === 'k_d_pack') { X.hit(A, z, p, m, sk, opts || {}, mul); if (!m.alive) return; }
  if (m.ice && !sk.noIce && opts && opts.key && !opts.noProc && sk.el !== 'cold' && !(opts && opts.dot)) { const I = m.ice; if (I.big) { if (sk.el === 'fire') { say(A, z, 'crack', { id: m.id }); shatter(A, z, m); if (m.alive) A.hitMon(z, p, m, mul * .6, { color: 0xffffff, el: 'cold', noIce: 1 }, { key: opts && opts.key, noProc: 1 }); } } else if (!(m.lifted > A.now())) shatter(A, z, m); }
  if (sk.ember && m.alive && !m.fire) { m.emb = (m.emb || 0) + 1 + (p.stats.iz && Math.random() * 100 < p.stats.iz.izBol ? 1 : 0); m.embT = 6; say(A, z, 'ember', { id: m.id, n: m.emb }); if (m.emb >= 3) ignite(A, z, p, m, 0, mul * 1.1, opts && opts.key); }
}
/** Görünmez El ile fırlatılan yere indi: yanan düşman çevresini tutuşturur (buz heykeli zaten hitMon'da patlar) */
export function land(A, z, p, m, s, key) { if (X.usta(p, key)) { A.fx(z, { k: 'nova', x: m.x, y: m.y, r: 6, c: 0xb08aff, s: 'pull' }); A.later(.04, () => { for (const q of near(z, m.x, m.y, 6)) if (q !== m && !big(q)) { const d = Math.hypot(q.x - m.x, q.y - m.y); if (d > 1.3) throwOff(q, Math.atan2(m.y - q.y, m.x - q.x), (d - 1) / .22, .22, p); } }); } if (m.fire) for (const q of near(z, m.x, m.y, s.sk.radius)) if (q !== m && !q.fire && !q.ice) ignite(A, z, p, q, 1, s.mul * .3, key); }
export function ustaKill(A, z, p, m) { X.ustaKill(A, z, p, m);
  if ((m.fire && m.fire.p === p || m.emb) && X.usta(p, 'k_s_ember')) for (const q of near(z, m.x, m.y, 7).filter(q => q !== m && !q.fire).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y)).slice(0, 3)) { A.fx(z, { k: 'chain', pts: [[m.x, m.y], [q.x, q.y]], c: 0xff7a2a, el: 'fire' }); q.emb = Math.min(2, (q.emb || 0) + 1); q.embT = 6; say(A, z, 'ember', { id: q.id, n: q.emb }); } }
/** v29 iz özellikleri (shared/iz29.js): bu düşman bu oyuncunun izini taşıyor mu */
export const izli = (m, p) => { if (m.fire && m.fire.p === p || m.ice && m.ice.p === p || m.emb && p.cls === 'sorc') return true; const K = m.k28 && m.k28.mk; if (K) for (const k in K) if (K[k].p === p) return true; return false; };
/** düşmandaki iz sayısı (en çok 5); yanan ya da donmuş 3 sayılır */
export const izSay = (m, p) => { if (!izli(m, p)) return 0; let n = m.fire || m.ice ? 3 : p.cls === 'sorc' ? m.emb || 0 : 0; const K = m.k28 && m.k28.mk; if (K) for (const k in K) if (K[k].p === p) n += K[k].n; return Math.min(5, n); };
export function izOlum(A, z, p, m) { const I = p.stats.iz; if (!I.izYay && !I.izCd || !izli(m, p)) return;
  if (I.izCd && (p.izT || 0) <= A.now()) { p.izT = A.now() + 1; for (const k in p.cds) if (p.cds[k] > 0) p.cds[k] = Math.max(0, p.cds[k] - I.izCd); }
  if (I.izYay && Math.random() * 100 < I.izYay) { X.izGec(A, z, p, m); if (m.fire || m.ice || m.emb) for (const q of near(z, m.x, m.y, 6).filter(q => q !== m && !q.fire && !q.ice).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y)).slice(0, 2)) { A.fx(z, { k: 'chain', pts: [[m.x, m.y], [q.x, q.y]], c: m.ice ? 0x9fd8ff : 0xff7a2a, el: m.ice ? 'cold' : 'fire' }); if (m.ice) freeze(A, z, p, q, m.ice.sk, m.ice.key, m.ice.mul); else if (m.fire) ignite(A, z, p, q, 1, m.fire.mul * .7, m.fire.key); else { q.emb = Math.min(2, (q.emb || 0) + 1); q.embT = 6; say(A, z, 'ember', { id: q.id, n: q.emb }); } } } }
export function kill(A, z, m) { if (m.k28) X.kill(A, z, m); if (m.ice) shatter(A, z, m, m.x, m.y, 1); m.fire = null; m.emb = 0; }

export function cast(A, z, p, sk, key, mul, a, gx, gy) {
  if (sk.type === 'x28') return X.cast(A, z, p, sk, key, mul, a, gx, gy);
  if (p.stats.iz) { const y = 1 + (p.stats.iz.izYer || 0) / 100, u = 1 + (p.stats.iz.izUzat || 0) / 100; sk = { ...sk }; for (const k of ['radius', 'width']) if (sk[k]) sk[k] *= y; for (const k of ['ice', 'trail', 'stay']) if (sk[k]) sk[k] *= u; }
  const W = p.w ||= {}, ca = Math.cos(a), sa = Math.sin(a);
  if (sk.type === 'icewave') { const seen = new Set(), x0 = p.x, y0 = p.y, n = sk.rows, st = sk.range / n; for (const da of X.usta(p, key) ? [-.55, 0, .55] : [0]) { const ca = Math.cos(a + da), sa = Math.sin(a + da); let L = n; for (let i = 0; i < n; i++) if (A.blocked(z, x0 + ca * (1.2 + i * st), y0 + sa * (1.2 + i * st))) { L = i; break; } if (!L) L = 1;
    say(A, z, 'wave', { id: p.id, x: x0, y: y0, d: +(a + da).toFixed(3), n: L, st: +st.toFixed(2), w: sk.width, c: sk.color, s: key });
    for (let i = 0; i < L; i++) A.later(.06 + i * .075, () => { if (p.zone !== z) return; const d = 1.2 + i * st, x = x0 + ca * d, y = y0 + sa * d, w = sk.width + i * .32; for (const m of near(z, x, y, w)) if (!seen.has(m)) { seen.add(m); A.hitMon(z, p, m, mul, sk, { key }); freeze(A, z, p, m, sk, key, mul); } }); } return; }
  if (sk.type === 'ashstep') { const ox = p.x, oy = p.y, d = Math.min(sk.range, Math.max(3, Math.hypot(gx - ox, gy - oy))), t = A.landSpot(z, p, ox + ca * d, oy + sa * d); p.x = t.x; p.y = t.y; p.invuln = Math.max(p.invuln, .35); A.send(p, { t: 'tele', x: t.x, y: t.y, dash: 1 }); if (X.usta(p, key)) p.ash28 = { z, x: ox, y: oy, t0: A.now() + .3, t: A.now() + sk.decoy, T: sk.decoy, sn: A.now };
    say(A, z, 'ash', { id: p.id, x: ox, y: oy, tx: t.x, ty: t.y, d: +a.toFixed(2), t: sk.trail, dt: sk.decoy, c: sk.color, s: key });
    for (const m of near(z, ox, oy, 11)) if (!big(m)) m.lure = { x: ox, y: oy, t: sk.decoy };
    const n = Math.round(sk.trail / .5); for (let i = 1; i <= n; i++) A.later(i * .5, () => { if (p.zone !== z || p.dead) return; for (const m of [...z.mons.values()]) if (m.alive && A.segDist(m.x, m.y, ox, oy, t.x, t.y) < 1.1 + m.size * .4) A.hitMon(z, p, m, mul * .5, { ...sk, ember: i % 2 }, { key, noProc: 1 }); });
    A.later(sk.decoy, () => { if (p.zone !== z) return; say(A, z, 'ashpop', { id: p.id, x: ox, y: oy, r: sk.radius, c: sk.color }); if (!p.dead) for (const m of near(z, ox, oy, sk.radius)) { A.hitMon(z, p, m, mul * 2.6, { ...sk, ember: 1 }, { key }); throwOff(m, Math.atan2(m.y - oy, m.x - ox), 9, .25, p); } }); return; }
  if (sk.type === 'boulder') { const d = Math.min(sk.range, Math.max(2, Math.hypot(gx - p.x, gy - p.y))), t = A.landSpot(z, p, p.x + ca * d, p.y + sa * d), x = t.x, y = t.y; say(A, z, 'rockfall', { id: p.id, x, y, r: sk.radius, t: sk.delay, c: sk.color, s: key }); W[key] = { fall: 1, t: sk.delay + sk.stay, age: 0, x, y, sk, mul };
    A.later(sk.delay, () => { const s = W[key]; if (!s || p.zone !== z || p.w !== W) return; s.fall = 0; s.age = 0; for (const m of near(z, x, y, sk.radius)) { A.hitMon(z, p, m, mul, sk, { key }); throwOff(m, Math.atan2(m.y - y, m.x - x), 12, .3, p); } }); }
}
/** ikinci basış: kaya yuvarlanır. true = tuş harcandı */
export function again(A, z, p, key, tx, ty) {
  if (X.again(A, z, p, key, tx, ty)) return true;
  if (key === 'k_s_ash' && p.ash28) { const B = p.ash28; if (B.z !== z || B.t < A.now()) p.ash28 = null; else { if (B.t0 > A.now()) return true; p.ash28 = null; const x = p.x, y = p.y; p.x = B.x; p.y = B.y; p.invuln = Math.max(p.invuln, .35); A.send(p, { t: 'tele', x: B.x, y: B.y, dash: 1 }); A.fx(z, { k: 'nova', x, y, r: 2.5, c: 0xff8a40, s: 'nova' }); A.fx(z, { k: 'nova', x: B.x, y: B.y, r: 2.5, c: 0xff8a40, s: 'nova' }); return true; } }
  const s = p.w && p.w[key]; if (!s || !s.sk || s.sk.type !== 'boulder') return false; if (s.fall || s.roll || s.age < .25) return true;
  const a = Math.atan2(ty - s.y, tx - s.x) || 0; s.roll = { vx: Math.cos(a), vy: Math.sin(a), v: 4, d: 0, seen: new Set() }; s.t = 6; p.face = Math.atan2(s.y - p.y, s.x - p.x); say(A, z, 'roll', { id: p.id, a: +a.toFixed(3), x: s.x, y: s.y }); return true;
}
function crumble(A, z, p, key, s, hard) { delete p.w[key]; say(A, z, 'crumble', { id: p.id, x: s.x, y: s.y, r: 3, h: hard ? 1 : 0, c: s.sk.color }); if (hard) for (const m of near(z, s.x, s.y, 3)) { A.hitMon(z, p, m, s.mul * .7, { ...s.sk, ember: 1 }, { key }); throwOff(m, Math.atan2(m.y - s.y, m.x - s.x), 11, .28, p); } }
export function tick(A, z, p, dt) { const W = p.w; if (!W) return; if (p.o28 && p.o28.length) X.tick(A, z, p, dt); if (!p.w) return;
  for (const key in W) { const s = W[key]; s.age += dt; s.t -= dt; const R = s.roll;
    if (R) { R.v = Math.min(s.sk.roll, R.v + 34 * dt); const st = R.v * dt, nx = s.x + R.vx * st, ny = s.y + R.vy * st; if (A.blocked(z, nx + R.vx * .8, ny + R.vy * .8) || (R.d += st) > s.sk.reach) { crumble(A, z, p, key, s, true); continue; } s.x = nx; s.y = ny; const U = X.usta(p, key); if (U && R.d - (R.iz || 0) > 1.7) { R.iz = R.d; z.areas.push({ kind: 'cloud', x: nx, y: ny, r: 1.5, t: 3.5, tick: .5, acc: 0, owner: p, sk: { dmg: s.mul * .1, color: 0xff5a14, el: 'fire' }, key }); A.fx(z, { k: 'cloud', x: nx, y: ny, r: 1.5, t: 3.5, c: 0xff5a14 }); }
      for (const m of near(z, s.x, s.y, 1.35)) if (!R.seen.has(m)) { R.seen.add(m); A.hitMon(z, p, m, s.mul * .75, U ? { ...s.sk, ember: 1 } : s.sk, { key }); const side = Math.sign(R.vx * (m.y - s.y) - R.vy * (m.x - s.x)) || 1; throwOff(m, Math.atan2(R.vy, R.vx) + side * .7, 13, .3, p); if (m.alive && big(m)) { crumble(A, z, p, key, s, true); break; } } }
    else if (s.t <= 0) crumble(A, z, p, key, s, false); } }
/** canavar adımı: true = bu karede başka düşünme (surete saldırıyor) */
export function mon(A, z, m, dt) {
  if (m.k28) X.mon(A, z, m, dt); if (!m.alive) return true;
  if (m.ice && (m.ice.t -= dt) <= 0) { m.ice = null; say(A, z, 'thaw', { id: m.id }); }
  if (m.emb && (m.embT -= dt) <= 0) { m.emb = 0; say(A, z, 'ember', { id: m.id, n: 0 }); }
  const F = m.fire; if (F) { F.t -= dt; if ((F.k -= dt) <= 0) { F.k = .5; const p = F.p; if (p && p.zone === z && !p.dead) { A.hitMon(z, p, m, F.mul * .55, { color: 0xff7a2a, el: 'fire' }, { key: F.key, noProc: 1, dot: 1 }); if (m.alive && F.gen < 2 + (p.stats.iz && p.stats.iz.izCok || 0)) for (const q of near(z, m.x, m.y, 1.5)) if (q !== m && !q.fire && !F.seen.has(q)) { F.seen.add(q); if (q.ice) shatter(A, z, q); else ignite(A, z, p, q, F.gen + 1, F.mul * .7, F.key); } } } if (F.t <= 0 && m.fire) { m.fire = null; say(A, z, 'douse', { id: m.id }); } }
  const L = m.lure; if (L && m.alive) { if ((L.t -= dt) <= 0) m.lure = null; else if (!(m.stunT > 0)) { const d = Math.hypot(L.x - m.x, L.y - m.y), a = Math.atan2(L.y - m.y, L.x - m.x); m.face = a; if (d > 1.2 + m.size * .3) A.moveEnt(z, m, Math.cos(a) * m.speed * dt, Math.sin(a) * m.speed * dt, .5); else if ((L.k = (L.k || 0) - dt) <= 0) { L.k = 1.1; A.fx(z, { k: 'atk', id: m.id }); } return true; } }
  return false;
}
export function clear(p) { p.w = null; p.o28 = null; }
/** tuş göstergesi: [beceri, tür, doluluk, sayı] — V27.hud ile aynı biçim */
export const hud = p => { const o = []; for (const k in p.w || {}) { const s = p.w[k]; if (!s.fall && !s.roll) o.push([k, 'boulder', +(s.t / s.sk.stay).toFixed(2), 0]); } if (p.ash28 && p.ash28.sn) o.push(['k_s_ash', 'suret', +Math.max(0, (p.ash28.t - p.ash28.sn()) / p.ash28.T).toFixed(2), 0]); return [...o, ...X.hud(p)]; };
