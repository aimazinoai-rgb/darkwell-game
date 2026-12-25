import { land } from './kit28.js';
// v27 beceri mekanikleri (veri: shared/skills27.js). Durum yalnız p.v içinde; kaydedilmez. A = sim araçları.
const wrap = a => { while (a > Math.PI) a -= 6.283185; while (a < -Math.PI) a += 6.283185; return a; };
const near = (z, x, y, r) => [...z.mons.values()].filter(m => m.alive && Math.hypot(m.x - x, m.y - y) <= r + m.size * .4);
const big = m => m.def.boss || m.elite === 3 || m.pvp || m.size > 2.1;
const live = p => p.v || (p.v = {});
const say = (A, z, p, a, o = {}) => A.fx(z, { k: 'v27', act: a, id: p.id, ...o });
export const T = new Set(['charge', 'form', 'brand', 'spend', 'counter', 'grab', 'shade', 'steps', 'tether', 'recall']);

/** tek vuruş biçimi: bütün mekanikler bunları kullanır */
function strike(A, z, p, key, sk, S, mul, a, gx, gy) {
  const o = { ...sk, ...S, type: S.q ? 'aura' : S.shape }, ca = Math.cos(a), sa = Math.sin(a), H = (m, k = 1) => { A.hitMon(z, p, m, mul * k, o, { key }); if (sk.leech) A.healP(p, p.stats.maxHp * sk.leech / 8); };
  const shove = (m, v) => { if (m.alive && !big(m)) { const q = Math.atan2(m.y - p.y, m.x - p.x); m.charge = { vx: Math.cos(q) * v, vy: Math.sin(q) * v, t: .25, hit: new Set(), soft: 1, by: p }; } };
  switch (S.shape) {
    case 'nova': for (const m of near(z, p.x, p.y, o.radius)) { H(m); if (o.push) shove(m, 14); } say(A, z, p, 'nova', { x: p.x, y: p.y, ...(S.q ? { q: 1 } : {}), r: o.radius, c: sk.color, el: o.el, s: key }); break;
    case 'slam': { const d = Math.min(o.range || 9, Math.hypot(gx - p.x, gy - p.y)), x = p.x + ca * d, y = p.y + sa * d; say(A, z, p, 'sky', { x, y, r: o.radius, c: sk.color, el: o.el, s: key });
      A.later(.28, () => { if (p.zone !== z) return; for (const m of near(z, x, y, o.radius)) H(m); say(A, z, p, 'slam', { x, y, r: o.radius, c: sk.color, el: o.el, s: key }); }); break; }
    case 'beam': case 'line': case 'dash': { let L = o.range, ex = p.x + ca * L, ey = p.y + sa * L; const ox = p.x, oy = p.y;
      if (S.shape === 'dash') { const t = A.landSpot(z, p, ex, ey); ex = t.x; ey = t.y; L = Math.hypot(ex - ox, ey - oy); p.x = ex; p.y = ey; p.invuln = Math.max(p.invuln, .3); A.send(p, { t: 'tele', x: ex, y: ey, dash: 1 }); }
      for (const m of [...z.mons.values()]) if (m.alive && A.segDist(m.x, m.y, ox, oy, ex, ey) < (o.width || 1) + m.size * .4) H(m);
      say(A, z, p, S.shape, { x: ox, y: oy, d: +a.toFixed(3), l: +L.toFixed(1), w: o.width || 1, c: sk.color, el: o.el, s: key }); break; }
    case 'cone': for (const m of near(z, p.x, p.y, o.range)) if (Math.abs(wrap(Math.atan2(m.y - p.y, m.x - p.x) - a)) <= o.arc / 2 || A.dist(p, m) < 1) { H(m); if (o.push) shove(m, o.push); }
      say(A, z, p, 'cone', { x: p.x, y: p.y, d: +a.toFixed(3), r: o.range, arc: o.arc, c: sk.color, el: o.el, s: key }); break;
    case 'fan': { const n = o.count; for (let i = 0; i < n; i++) A.shoot(z, p, a + (i / (n - 1) - .5) * o.arc, { ...sk, el: o.el, type: 'proj', speed: 24, size: .35, pierce: 2, life: .7 }, key, mul); break; }
  }
}
const lineUp = (A, z, p, key, sk, mul, b, fromX, fromY, toX, toY, seen) => { for (const m of [...z.mons.values()]) if (m.alive && A.segDist(m.x, m.y, fromX, fromY, toX, toY) < .9 + m.size * .4) { const k = seen.get(m) || 0; if (k > 2) continue; seen.set(m, k + 1); A.hitMon(z, p, m, mul, sk, { key, noProc: b }); } };

/** yeniden tasarlanan güçlendirme/kaçış becerileri (veri: ACT27) — beceri çıktıktan sonra çağrılır; ox,oy = kalkış yeri */
export function act(A, z, p, key, sk, ox, oy) { const Q = sk.act, v = live(p), dur = Q.dur || sk.buff?.dur || 5, S = { ...sk, ...Q, type: Q.t, dur, exec: null, buff: null, heal: Q.heal || 0 };
  if (Q.t === 'after') { const L = Q.both ? [[ox, oy], [p.x, p.y]] : Q.at === 'to' ? [[p.x, p.y]] : [[ox, oy]]; for (const [x, y] of L) { say(A, z, p, 'mine', { x, y, r: Q.radius, t: Q.delay, c: sk.color, s: key }); A.later(Q.delay, () => { if (p.zone !== z) return; const ms = near(z, x, y, Q.radius); for (const m of ms) A.hitMon(z, p, m, Q.dmg, S, { key }); if (Q.heal && ms.length) A.healP(p, p.stats.maxHp * Q.heal); say(A, z, p, 'burst', { x, y, r: Q.radius, c: sk.color, el: Q.el, s: key }); }); } return; }
  v[key] = { act: 1, sk: S, mul: Q.dmg || 0, t: dur, age: 0, st: 0, n: 0, acc: 0, x: p.x, y: p.y, cd: 0 }; say(A, z, p, 'aura', { t: dur, c: sk.color, s: key, ty: Q.t }); }
const each = (p, ty, f) => { const v = p.v; if (v) for (const k in v) { const s = v[k]; if (s && s.act && s.sk.type === ty) f(s, k); } };
function burst27(A, z, p, key, s) { delete p.v[key]; const S = s.sk, f = 1 + Math.min(4, s.st * S.k); p.buffs = p.buffs.filter(b => b.id !== key && b.id !== key + '_b'); A.recalcMove(p); strike(A, z, p, key, S, { shape: 'nova', radius: S.radius }, s.mul * f, p.face, p.x, p.y); if (S.back) A.healP(p, p.stats.maxHp * Math.min(.5, s.st * S.back)); say(A, z, p, 'unload', { q: +Math.min(1, s.st).toFixed(2), c: S.color, s: key }); }
/** oyuncu d hasar yedi */
export function took(A, z, p, d, now) { each(p, 'store', s => { s.st += d / p.stats.maxHp; }); each(p, 'thorn', (s, k) => { if (now < s.cd) return; s.cd = now + .35; A.later(0, () => { if (p.zone === z && !p.dead) strike(A, z, p, k, s.sk, { shape: 'nova', radius: s.sk.radius, q: 1 }, s.mul, p.face, p.x, p.y); }); }); }
/** oyuncunun öldürüşü */
export function kill(A, z, p) { each(p, 'kill', (s, k) => { s.n++; s.t = Math.min(s.sk.dur * 1.6, s.t + s.sk.ext); if (s.sk.heal) A.healP(p, p.stats.maxHp * s.sk.heal); const b = p.buffs.find(b => b.id === k || b.id === k + '_b'); if (b) { if (s.d0 == null) s.d0 = b.dmgPct || 0; b.t = s.t; b.dmgPct = s.d0 + Math.min(12, s.n) * s.sk.step; } }); }
/** pusu: gizliyken atılan ilk hasar becerisi */
export function ambush(A, z, p, key, sk) { let k = 1; if (sk.dmg > 0) each(p, 'amb', (s, q) => { if (q === key || s.age < .05) return; k += s.sk.k; delete p.v[q]; say(A, z, p, 'ambush', { c: s.sk.color, s: q }); }); return k; }
/** temel saldırı atıldı */
export function basic(A, z, p) { each(p, 'combo', (s, k) => { if (++s.n % s.sk.n) return; strike(A, z, p, k, s.sk, { shape: 'nova', radius: s.sk.radius }, s.mul, p.face, p.x, p.y); }); }

/** ikinci/üçüncü basış. true → basış tüketildi. rep: tuş basılı tutuluyor / otomatik av → yalnız doğru anda */
export function again(A, z, p, key, sk, tx, ty, rep) {
  const v = p.v; if (!v) return false; const a = Math.atan2(ty - p.y, tx - p.x) || 0;
  if (v.hold) return true; // doldururken başka beceri çıkmaz
  const s = v[key]; if (!s) return false; if (s.age < .3) return true;
  if (s.act) { if (s.sk.type !== 'store') return false; if (rep) return true; burst27(A, z, p, key, s); return true; }
  if (sk.type === 'brand') { const top = s.ms.reduce((n, m) => Math.max(n, m.alive && m.bnd ? m.bnd.n : 0), 0); if (rep && top < s.max && s.t > .5) return true; detonate(A, z, p, key, s); }
  else if (sk.type === 'recall') { if (rep && s.age < 1.2) return true; recall(A, z, p, key, s); }
  else if (sk.type === 'form') { if (rep) return true; endForm(A, z, p, key, s, true); }
  else if (sk.type === 'grab') { if (rep && s.age < .5) return true; toss(A, z, p, key, s, a, tx, ty); }
  else if (sk.type === 'shade') { if (rep) return true; const x = p.x, y = p.y; p.x = s.x; p.y = s.y; s.x = x; s.y = y; p.invuln = Math.max(p.invuln, .25); A.send(p, { t: 'tele', x: p.x, y: p.y }); say(A, z, p, 'swap', { x, y, tx: p.x, ty: p.y, c: sk.color }); const X = sk.sw === 'mid' ? (x + p.x) / 2 : x, Y = sk.sw === 'mid' ? (y + p.y) / 2 : y; /* v27 dönüşüm: patlama geride kalan bedende ya da ikinizin ortasında */ if (sk.sw) A.fx(z, { k: 'boom', x: X, y: Y, r: sk.radius, c: sk.color, el: sk.el, shake: 1 });
    for (const m of near(z, X, Y, sk.radius)) { A.hitMon(z, p, m, s.mul, s.sk, { key }); if (sk.push && m.alive && !m.def.boss) { const q = Math.atan2(m.y - Y, m.x - X); m.charge = { vx: Math.cos(q) * sk.push * 1.6, vy: Math.sin(q) * sk.push * 1.6, t: .25, hit: new Set(), soft: 1, by: p }; } } s.sw = (s.sw || 0) + 1; s.age = -.7; if (s.sw >= 2) endShade(A, z, p, key, s); }
  else if (sk.type === 'steps') { p.face = a; const S = s.sk.st[s.i]; p.lockT = .22; strike(A, z, p, key, s.sk, S, s.mul * S.k, a, tx, ty); say(A, z, p, 'step', { i: s.i, s: key, c: sk.color }); s.i++; s.t = s.sk.win; s.age = 0; if (s.i >= s.sk.st.length) delete v[key]; }
  else return false;
  return true;
}
/** ilk basış */
export function cast(A, z, p, sk, key, mul, a, gx, gy, echo, spent) {
  const v = live(p);
  if (echo && sk.type !== 'spend' && sk.type !== 'charge') return;
  switch (sk.type) {
    case 'charge': if (echo) { strike(A, z, p, key, sk, sk, mul * .6, a, gx, gy); break; }
      v.hold = { key, sk, mul, t: 0, x: gx, y: gy, hp: 0 }; A.addBuff(p, { id: 'hold27', dur: sk.hold + .7, moveSpeed: -45 }); say(A, z, p, 'hold', { t: sk.hold, c: sk.color, s: key, el: sk.el }); break;
    case 'form': for (const k in v) if (v[k] && v[k].form) endForm(A, z, p, k, v[k], false); v[key] = { form: 1, sk, mul, t: sk.dur, age: 0 }; v.form = key; if (sk.buff) { A.addBuff(p, { id: key + '_b', ...sk.buff, dur: sk.dur }); A.fx(z, { k: 'buff', id: p.id, c: sk.color, s: key, t: sk.dur }); } strike(A, z, p, key, sk, { shape: 'nova', radius: 4 }, mul * .35, a, gx, gy); say(A, z, p, 'form', { t: sk.dur, c: sk.color, l: sk.look, s: key }); break;
    case 'brand': { const ms = near(z, gx, gy, sk.radius).sort((q, w) => Math.hypot(q.x - gx, q.y - gy) - Math.hypot(w.x - gx, w.y - gy)).slice(0, sk.single ? 1 : 12); if (!ms.length) { const m = near(z, gx, gy, sk.radius * 2).sort((q, w) => Math.hypot(q.x - gx, q.y - gy) - Math.hypot(w.x - gx, w.y - gy))[0]; if (m) ms.push(m); }
      for (const m of ms) { A.hitMon(z, p, m, mul * .4, sk, { key }); m.bnd = { o: p, n: 1, max: sk.max, cd: 0 }; }
      say(A, z, p, 'brand', { x: gx, y: gy, r: sk.radius, c: sk.color, m: ms.map(m => m.id), t: sk.dur, s: key }); if (ms.length) v[key] = { sk, mul, ms, t: sk.dur, age: 0, max: sk.max }; else p.cds[key] = Math.min(p.cds[key] || 0, 1); break; }
    case 'spend': { const k = 1 + (spent || 0) / 100 * sk.per; say(A, z, p, 'spend', { n: Math.round(spent || 0), c: sk.color, s: key }); strike(A, z, p, key, sk, sk, mul * k, a, gx, gy); break; }
    case 'counter': v[key] = { ctr: 1, sk, mul, t: sk.win, age: 0, a }; v.ctr = key; say(A, z, p, 'guard', { t: sk.win, c: sk.color, s: key }); break;
    case 'grab': { let m = null, bd = 1e9; for (const q of near(z, p.x, p.y, sk.range)) { const d = Math.hypot(q.x - gx, q.y - gy) + Math.abs(wrap(Math.atan2(q.y - p.y, q.x - p.x) - a)) * 2; if (d < bd) { bd = d; m = q; } }
      if (!m) { p.cds[key] = Math.min(p.cds[key] || 0, 1); say(A, z, p, 'miss', { c: sk.color }); break; }
      if (sk.siper && big(m)) p.siper = { t: A.now() + sk.siper, m: null }; if (sk.grip && !big(m)) m.lifted = A.now() + Math.max(2.6, (sk.siper || 0) + .5); // v28: heykel elde kırılmasın
      say(A, z, p, 'grab', { m: m.id, x: m.x, y: m.y, c: sk.color, s: key, b: big(m) ? 1 : 0, ...(sk.siper ? { sp: sk.siper } : {}), ...(sk.ez ? { hz: 1.5, ez: 1 } : {}) }); A.hitMon(z, p, m, mul * (big(m) ? 1 : .35), sk, { key }); if (sk.ez && big(m)) for (let i = 1; i < 4; i++) A.later(i * .4, () => { if (m.alive && p.zone === z && !p.dead) { m.slowT = 1; m.slowP = Math.max(m.slowP || 0, 40); say(A, z, p, 'ez', { m: m.id, x: m.x, y: m.y, c: sk.color, s: key }); A.hitMon(z, p, m, mul * .5 * ezK(m), sk, { key }); } }); if (sk.leech) A.healP(p, p.stats.maxHp * sk.leech);
      if (big(m) || !m.alive) { for (const q of near(z, m.x, m.y, sk.radius)) if (q !== m) A.hitMon(z, p, q, mul * .7, sk, { key }); say(A, z, p, 'slam', { x: m.x, y: m.y, r: sk.radius, c: sk.color, el: sk.el, s: key }); if (sk.cloud) A.cloud(z, p, m.x, m.y, sk, key); break; }
      m.charge = null; v[key] = { sk, mul, m, t: sk.siper || 2, age: 0 }; if (sk.siper) p.siper = { t: A.now() + sk.siper, m }; break; }
    case 'shade': v[key] = { sk, mul, t: sk.dur, age: 0, x: p.x, y: p.y }; v.shade = key; say(A, z, p, 'shade', { x: p.x, y: p.y, d: +a.toFixed(2), t: sk.dur, c: sk.color, s: key }); break;
    case 'steps': v[key] = { sk, mul, i: 1, t: sk.win, age: 0 }; strike(A, z, p, key, sk, sk.st[0], mul * sk.st[0].k, a, gx, gy); say(A, z, p, 'step', { i: 0, s: key, c: sk.color }); break;
    case 'tether': { const ms = near(z, gx, gy, sk.radius).sort((q, w) => (w.def.boss ? 9 : w.elite || 0) - (q.def.boss ? 9 : q.elite || 0)).slice(0, sk.n); if (!ms.length) { p.cds[key] = Math.min(p.cds[key] || 0, 1); say(A, z, p, 'miss', { c: sk.color }); break; }
      const s = v[key] = { sk, mul, ms, t: sk.dur, age: 0 }; for (const m of ms) { A.hitMon(z, p, m, mul, sk, { key }); m.tet = { o: p, s }; } say(A, z, p, 'tether', { m: ms.map(m => m.id), t: sk.dur, c: sk.color, s: key }); break; }
    case 'recall': { const n = sk.count, pts = [], seen = new Map(); for (let i = 0; i < n; i++) { const q = a + (sk.arc > 6 ? i / n * 6.283 : (i / (n - 1) - .5) * sk.arc), t = A.landSpot(z, p, p.x + Math.cos(q) * sk.range, p.y + Math.sin(q) * sk.range); pts.push([+t.x.toFixed(1), +t.y.toFixed(1)]); }
      const ox = p.x, oy = p.y; say(A, z, p, 'throw', { x: ox, y: oy, pts, c: sk.color, el: sk.el, s: key }); A.later(.15, () => { if (p.zone === z) for (const [x, y] of pts) lineUp(A, z, p, key, sk, mul, 0, ox, oy, x, y, seen); }); v[key] = { sk, mul, pts, t: 6, age: 0 }; break; }
  }
}
/** bas-tut-bırak: tuş bırakıldı (ya da süre taştı) */
export function release(A, z, p, x, y, auto) {
  const h = p.v && p.v.hold; if (!h || !z || p.zone !== z || p.dead) return; p.v.hold = null; p.buffs = p.buffs.filter(b => b.id !== 'hold27'); A.recalcMove(p);
  if (Number.isFinite(x) && Number.isFinite(y)) { h.x = x; h.y = y; } const a = Math.atan2(h.y - p.y, h.x - p.x) || 0, q = Math.min(1, h.t / h.sk.hold), perf = !auto && h.t >= h.sk.hold * .93 && h.t <= h.sk.hold + .3; p.face = a; p.lockT = .2;
  const o = { ...h.sk }; for (const k of ['range', 'radius', 'width']) if (o[k]) o[k] *= .6 + .4 * q; say(A, z, p, 'rel', { q: +q.toFixed(2), pf: perf ? 1 : 0, c: h.sk.color, s: h.key });
  strike(A, z, p, h.key, o, o, h.mul * (.2 + .8 * q * q) * (perf ? 1.35 : 1), a, h.x, h.y); if (perf && p.cds[h.key]) p.cds[h.key] *= .8;
}
function detonate(A, z, p, key, s) { delete p.v[key]; const B = [];
  for (const m of s.ms) if (m.bnd && m.bnd.o === p) { const n = m.bnd.n; m.bnd = null; if (m.alive) B.push([m, n]); }
  say(A, z, p, 'deton', { m: B.map(([m, n]) => [+m.x.toFixed(1), +m.y.toFixed(1), n]), mx: s.max, c: s.sk.color, el: s.sk.el, s: key });
  for (const [m, n] of B) { const f = n / s.max; A.hitMon(z, p, m, s.mul * s.sk.burst * f, s.sk, { key }); for (const q of near(z, m.x, m.y, 2.6)) if (q !== m) A.hitMon(z, p, q, s.mul * s.sk.burst * f * .25, s.sk, { key, noProc: 1 }); if (s.sk.raise && !m.alive) A.raise(z, p, m.x, m.y, key, s.mul * .5); } }
function recall(A, z, p, key, s) { delete p.v[key]; const seen = new Map(); say(A, z, p, 'recall', { pts: s.pts, c: s.sk.color, el: s.sk.el, s: key }); for (const [x, y] of s.pts) lineUp(A, z, p, key, s.sk, s.mul * s.sk.back, 0, x, y, p.x, p.y, seen); if (seen.size >= 4 && p.cds[key]) p.cds[key] *= .6; }
function endForm(A, z, p, key, s, burst) { delete p.v[key]; if (p.v.form === key) p.v.form = null; p.buffs = p.buffs.filter(b => b.id !== key + '_b'); A.recalcMove(p); say(A, z, p, 'formEnd', { c: s.sk.color, s: key }); if (burst) strike(A, z, p, key, s.sk, s.sk.end, s.mul, p.face, p.x, p.y); }
function endShade(A, z, p, key) { delete p.v[key]; if (p.v.shade === key) p.v.shade = null; say(A, z, p, 'shadeEnd', { s: key }); }
const ezK = m => 1 + (m.fire || m.uyku ? .35 : 0) + (m.ice ? .5 : 0) + (m.emb || 0) * .08; // v31 Sıkan Yumruk: izler ezişi ağırlaştırır
function toss(A, z, p, key, s, a, tx, ty) { delete p.v[key]; p.siper = null; const m = s.m; if (!m.alive) return;
  if (s.sk.ez) { m.lifted = 0; const k = ezK(m), x = m.x, y = m.y; say(A, z, p, 'ez', { m: m.id, x, y, c: s.sk.color, s: key, son: 1 }); land(A, z, p, m, s, key); if (m.alive) A.hitMon(z, p, m, s.mul * 1.9 * k, s.sk, { key }); for (const q of near(z, x, y, s.sk.radius)) if (q !== m) A.hitMon(z, p, q, s.mul * .4, s.sk, { key }); return; } const d = Math.min(s.sk.reach, Math.max(2, Math.hypot(tx - p.x, ty - p.y))), t = A.landSpot(z, p, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d); p.face = a;
  const dx = t.x - m.x, dy = t.y - m.y, T0 = .28; m.stunT = Math.max(m.stunT, .6); m.charge = { vx: dx / T0, vy: dy / T0, t: T0, hit: new Set(), soft: 1, by: p }; say(A, z, p, 'toss', { m: m.id, x: m.x, y: m.y, tx: t.x, ty: t.y, t: T0, c: s.sk.color, s: key });
  A.later(T0, () => { if (p.zone !== z) return; m.lifted = 0; if (s.sk.grip) land(A, z, p, m, s, key); say(A, z, p, 'slam', { x: t.x, y: t.y, r: s.sk.radius, c: s.sk.color, el: s.sk.el, s: key }); if (m.alive) A.hitMon(z, p, m, s.mul, s.sk, { key }); for (const q of near(z, t.x, t.y, s.sk.radius)) if (q !== m) A.hitMon(z, p, q, s.mul * .85, s.sk, { key }); if (s.sk.cloud) A.cloud(z, p, t.x, t.y, s.sk, key); }); }
/** gelen darbe: karşılama duruşu tuttuysa true (hasar yok) */
export function parry(A, z, p, src) { const k = p.v && p.v.ctr, s = k && p.v[k]; if (!s) return false; delete p.v[k]; p.v.ctr = null; const sk = s.sk; p.invuln = Math.max(p.invuln, .5); p.cds[k] = (p.cds[k] || 0) * .4; p.res = Math.min(p.stats.maxRes, p.res + 20); say(A, z, p, 'parry', { c: sk.color, s: k, x: p.x, y: p.y });
  if (sk.heal27) A.healP(p, p.stats.maxHp * sk.heal27); if (sk.haste) A.addBuff(p, { id: k + '_h', dur: 3, moveSpeed: 40, atkSpd: 20 });
  const at = src && src.alive && src.def && !src.pvp ? src : null; if (sk.dodge && at && A.dist(p, at) < 9) { const q = Math.atan2(at.y - p.y, at.x - p.x), t = A.landSpot(z, p, at.x + Math.cos(q) * (at.size * .5 + 1.2), at.y + Math.sin(q) * (at.size * .5 + 1.2)); p.x = t.x; p.y = t.y; A.send(p, { t: 'tele', x: t.x, y: t.y }); }
  strike(A, z, p, k, sk, { shape: 'nova', radius: sk.radius, push: sk.push }, s.mul, p.face, p.x, p.y);
  if (sk.back27) { const t = A.landSpot(z, p, p.x - Math.cos(s.a) * sk.back27, p.y - Math.sin(s.a) * sk.back27); p.x = t.x; p.y = t.y; A.send(p, { t: 'tele', x: t.x, y: t.y, dash: 1 }); } return true; }
/** isabet: damga birikir, bağ paylaşır */
export function hit(A, z, p, m, d, now) {
  if (m.bnd && m.bnd.o === p && now >= m.bnd.cd && m.bnd.n < m.bnd.max) { m.bnd.n++; m.bnd.cd = now + .12; if (m.bnd.n === m.bnd.max) say(A, z, p, 'ripe', { m: m.id }); }
  if (m.tet && m.tet.o === p) { const s = m.tet.s; for (const q of s.ms) if (q !== m && q.alive && q.tet && q.tet.s === s) A.damageMon(z, q, d * s.sk.share, false, p, { c: s.sk.color }); if (s.sk.leech) A.healP(p, p.stats.maxHp * s.sk.leech); }
}
export function clear(p) { if (!p.v) return; for (const k in p.v) { const s = p.v[k]; if (s && s.ms) for (const m of s.ms) { m.bnd = null; m.tet = null; } } p.v = null; p.buffs = p.buffs.filter(b => b.id !== 'hold27' && !(b.id.startsWith('v_') && b.id.endsWith('_b'))); }
/** her tik */
export function tick(A, z, p, dt) {
  const v = p.v; if (!v) return; if (v.z && v.z !== z) { clear(p); A.recalcMove(p); return; } v.z = z;
  const h = v.hold; if (h) { h.t += dt; if (h.sk.blood && h.t < h.sk.hold) { const c = p.stats.maxHp * h.sk.blood / h.sk.hold * dt; if (p.hp > c + p.stats.maxHp * .05) p.hp -= c; }
    if (h.sk.suck) for (const m of near(z, p.x, p.y, 9)) if (!big(m)) { const d = A.dist(m, p); if (d > 2) A.moveEnt(z, m, (p.x - m.x) / d * 4.5 * dt, (p.y - m.y) / d * 4.5 * dt); } if (h.t > h.sk.hold + .45) release(A, z, p, h.x, h.y, 1); }
  for (const k in v) { const s = v[k]; if (!s || !s.sk || k === 'hold') continue; s.t -= dt; s.age += dt;
    if (s.m) { const m = s.m; if (!m.alive) { delete v[k]; continue; } m.stunT = Math.max(m.stunT, .3); m.charge = null; const hx = p.x + Math.cos(p.face) * 1.3, hy = p.y + Math.sin(p.face) * 1.3; A.moveEnt(z, m, (hx - m.x) * Math.min(1, dt * 14), (hy - m.y) * Math.min(1, dt * 14)); if (s.t <= 0) toss(A, z, p, k, s, p.face, p.x + Math.cos(p.face) * 6, p.y + Math.sin(p.face) * 6); continue; }
    if (s.act && s.t > 0) { const S = s.sk; if (S.type === 'pulse') { s.acc += dt; if (s.acc >= S.every) { s.acc = 0; const el = S.cyc ? S.cyc[s.n++ % S.cyc.length] : S.el; strike(A, z, p, k, S, { shape: 'nova', radius: S.radius, el, q: 1 }, s.mul, p.face, p.x, p.y); if (S.heal) for (const q of z.players) if (!q.dead && A.dist(q, p) < S.radius) A.healP(q, q.stats.maxHp * S.heal); } }
      else if (S.type === 'run') { const d = Math.hypot(p.x - s.x, p.y - s.y); s.x = p.x; s.y = p.y; if (d < 3) s.acc += d; if (s.acc >= S.m) { s.acc = 0; const L = near(z, p.x, p.y, 9).sort((a, b) => A.dist(a, p) - A.dist(b, p)).slice(0, S.n); if (L.length) { say(A, z, p, 'arcs', { m: L.map(m => [+m.x.toFixed(1), +m.y.toFixed(1)]), c: S.color, el: S.el, s: k }); for (const m of L) A.hitMon(z, p, m, s.mul, S, { key: k }); } } } continue; }
    if (s.t > 0) continue;
    if (s.act) { if (s.sk.type === 'store') burst27(A, z, p, k, s); else delete v[k]; continue; }
    if (s.form) endForm(A, z, p, k, s, true); else if (s.ctr) { delete v[k]; v.ctr = null; strike(A, z, p, k, s.sk, { shape: 'nova', radius: s.sk.radius * .7 }, s.mul * .35, p.face, p.x, p.y); }
    else if (s.sk.type === 'shade') endShade(A, z, p, k); else if (s.sk.type === 'brand') detonate(A, z, p, k, s); else if (s.sk.type === 'recall') recall(A, z, p, k, s);
    else if (s.sk.type === 'tether') { delete v[k]; const L = s.ms.filter(m => m.alive); for (const m of s.ms) if (m.tet && m.tet.s === s) m.tet = null; if (s.sk.pull && L.length > 1) { const x = L.reduce((q, m) => q + m.x, 0) / L.length, y = L.reduce((q, m) => q + m.y, 0) / L.length; say(A, z, p, 'snap', { x, y, m: L.map(m => m.id), c: s.sk.color, s: k }); for (const m of L) { if (!big(m)) m.charge = { vx: (x - m.x) / .22, vy: (y - m.y) / .22, t: .22, hit: new Set(), soft: 1 }; A.hitMon(z, p, m, s.mul * 1.6, s.sk, { key: k }); } } }
    else delete v[k]; }
}
/** gölge, sahibinin becerisini kendi yerinden tekrarlar */
export function shadowOf(p, key) { const k = p.v && p.v.shade, s = k && p.v[k]; return s && key !== k ? s : null; }
/** dönüşümde temel saldırı */
/** v31: takım becerisinin açtığı beden değişimi (Ayı Postu); vuruşu beceri kendi yapar */
export function bicim(A, z, p, key, sk, mul) { const v = p.v ||= {}; for (const k in v) if (v[k] && v[k].form) endForm(A, z, p, k, v[k], false); v[key] = { form: 1, sk, mul, t: sk.dur, age: 0 }; v.form = key; if (sk.buff) A.addBuff(p, { id: key + '_b', ...sk.buff, dur: sk.dur }); say(A, z, p, 'form', { t: sk.dur, c: sk.color, l: sk.look, s: key }); }
export function formOf(p) { const k = p.v && p.v.form, s = k && p.v[k]; return s || null; }
/** arayüz: [beceri, durum, kalan oran, sayı] */
export function hud(p) { const v = p.v; if (!v) return null; const o = []; if (v.hold) o.push([v.hold.key, 'hold', +Math.min(1.35, v.hold.t / v.hold.sk.hold).toFixed(2), 0]);
  for (const k in v) { const s = v[k]; if (!s || !s.sk || k === 'hold') continue; const T0 = s.sk.type === 'recall' ? 6 : s.m ? s.sk.siper || 2 : s.sk.dur || s.sk.win; o.push([k, s.sk.type, +Math.max(0, s.t / T0).toFixed(2), s.sk.type === 'brand' ? s.ms.reduce((n, m) => Math.max(n, m.alive && m.bnd ? m.bnd.n : 0), 0) : s.sk.type === 'steps' ? s.i + 1 : s.sk.type === 'store' ? Math.round(Math.min(1, s.st) * 100) : s.sk.type === 'kill' ? Math.min(12, s.n) : s.sk.type === 'combo' ? s.n % s.sk.n : 0]); } return o.length ? o : null; }
