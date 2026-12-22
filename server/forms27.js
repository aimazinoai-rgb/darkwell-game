// v27 Dönüşümler + Mühür Yuvası (sunucu). Tanımlar: shared/forms27.js. A: sim araçları
import { FORMS, SEALS, FORM_RANK } from '../shared/forms27.js';
const TAU = 6.2832, near = (z, x, y, r) => { const o = []; for (const m of z.mons.values()) if (m.alive && Math.hypot(m.x - x, m.y - y) <= r + (m.size || 1) * .4) o.push(m); return o; };
/** oyuncunun bu beceride seçtiği dönüşümün anahtarı (yoksa becerinin kendisi) */
export function pick(p, key) { const i = p.forms && p.forms[key]; return i != null && FORMS[key]?.[i] && (p.skills[key] || 0) >= FORM_RANK ? key + ':' + i : key; }
/** tek darbe: çek / it / vur / yerde bırak + görüntü */
function blow(A, z, p, key, sk, Q, x, y, mul) {
  const sq = key + (sk.base ? ':' + sk.form : ''), r = Q.r, ms = near(z, x, y, Q.pull ? r * 1.9 : r);
  for (const m of ms) { const d = Math.hypot(m.x - x, m.y - y) || 1;
    if (Q.pull && !m.def.boss && !m.pvp) A.moveEnt(z, m, (x - m.x) / d * Math.min(Q.pull * .45, Math.max(0, d - .7)), (y - m.y) / d * Math.min(Q.pull * .45, Math.max(0, d - .7)));
    if (Q.push && !m.def.boss && !m.pvp) m.charge = { vx: (m.x - x) / d * Q.push, vy: (m.y - y) / d * Q.push, t: .28, hit: new Set(), soft: 1, by: p };
    if (mul && Math.hypot(m.x - x, m.y - y) <= r + (m.size || 1) * .4) A.hitMon(z, p, m, mul, Q.stun ? { ...sk, stun: Q.stun } : sk, { key }); }
  if (Q.cloud) { A.cloud(z, p, x, y, { ...sk, cloud: { radius: r, dur: Q.cloud, tick: .5, dmg: sk.dmg } }, key); return; }
  if (Q.vis === 'bolt') A.fx(z, { k: 'meteor', x, y, r, t: .01, c: sk.color, vis: 'bolt', sq }); else if (Q.vis === 'rock') A.fx(z, { k: 'boom', x, y, r, c: sk.color, shake: 1, meteor: 1 }); else A.fx(z, { k: 'impact', x, y, r, c: sk.color, el: sk.el, pull: Q.pull ? 1 : 0, sq }); }
/** ana etkiden sonraki dizi */
export function seq(A, z, p, key, sk, ox, oy, gx, gy, a, mul) {
  const Q = sk.seq, n = Q.n || 1, m1 = Q.flat ? Q.k : mul * (Q.k ?? 1), ca = Math.cos(a), sa = Math.sin(a), sx = ox, sy = oy; let stop = 0, last = null;
  for (let i = 0; i < n; i++) A.later((Q.wait || 0) + i * (Q.dt || 0), () => { if (p.zone !== z || p.dead || stop) return; let x = gx, y = gy;
    if (Q.p === 'line') { x = sx + ca * Q.gap * (i + 1); y = sy + sa * Q.gap * (i + 1); if (A.blocked(z, x, y)) { stop = 1; return; } }
    else if (Q.p === 'self') { x = p.x; y = p.y; } else if (Q.p === 'from') { x = ox; y = oy; }
    else if (Q.p === 'ring' || Q.p === 'spiral') { const an = a + i / n * TAU * (Q.p === 'spiral' ? 2.2 : 1), R = Q.rad * (Q.p === 'spiral' ? 1 - i / n : 1); x = gx + Math.cos(an) * R; y = gy + Math.sin(an) * R; if (A.blocked(z, x, y)) return; }
    else if (Q.p === 'near') { const L = near(z, gx, gy, Q.rad), t = L.length && Math.random() < .65 ? L[Math.random() * L.length | 0] : null, an = Math.random() * TAU, R = Math.sqrt(Math.random()) * Q.rad; x = t ? t.x : gx + Math.cos(an) * R; y = t ? t.y : gy + Math.sin(an) * R; }
    else if (Q.p === 'hunt') { const L = near(z, p.x, p.y, Q.rad).sort((q, w) => (q.id === last) - (w.id === last) || A.dist(q, p) - A.dist(w, p)); if (!L.length) return; last = L[0].id; x = L[0].x; y = L[0].y; }
    blow(A, z, p, key, sk, Q, x, y, m1); }); }
// ---- Mühür Yuvası ----
function fire(A, p, S, key, x, y) { const z = p.zone; p._sq = p._sq || {}; const t = A.now(); if (t < (p._sq.t || 0)) return; p._sq.t = t + Math.max(.6, S.cd || 0);
  A.later(0, () => { if (p.zone !== z || p.dead) return; const f = p.face; A.fx(z, { k: 'seal', id: p.id, s: key }); p._sh = 1; try { A.castKey(p, key, x, y, S.k); } finally { p._sh = 0; p.face = f; } }); }
const cur = (p, on) => { const k = p.seal, S = k && SEALS[k]; return S && S.on === on && p.skills[k] > 0 ? S : null; };
const count = (p, S, v) => { p._sq = p._sq || {}; p._sq.n = (p._sq.n || 0) + v; if (p._sq.n < S.n) return false; p._sq.n -= S.n; return true; };
export function onKill(A, p, m) { const S = cur(p, 'kill'); if (S && (S.n ? count(p, S, 1) : Math.random() < S.p)) fire(A, p, S, p.seal, m.x, m.y); }
export function onCrit(A, p, m) { const S = cur(p, 'crit'); if (S && Math.random() < S.p) fire(A, p, S, p.seal, m.x, m.y); }
export function onSpend(A, p, v, x, y) { const S = cur(p, 'spend'); if (S && count(p, S, v)) fire(A, p, S, p.seal, x, y); }
export function onDodge(A, p) { const S = cur(p, 'dodge'); if (S) fire(A, p, S, p.seal, p.x + Math.cos(p.face) * 3, p.y + Math.sin(p.face) * 3); }
export function onHurt(A, p, src) { const S = cur(p, 'hurt'); if (!S || p.hp > p.stats.maxHp * S.low || p.hp <= 0) return; const a = src ? Math.atan2(p.y - src.y, p.x - src.x) : p.face; fire(A, p, S, p.seal, p.x + Math.cos(a) * 9, p.y + Math.sin(a) * 9); }
/** arayüz: mühür ne kadar doldu (0-100) */
export function state(A, p) { const S = p.seal && SEALS[p.seal]; if (!S || !p._sq) return p.seal ? (S && S.n ? 0 : 100) : undefined; const w = (p._sq.t || 0) - A.now(); return S.n ? Math.min(100, p._sq.n / S.n * 100 | 0) : w > 0 ? Math.max(0, 100 - w / Math.max(.6, S.cd || 0) * 100 | 0) : 100; }
