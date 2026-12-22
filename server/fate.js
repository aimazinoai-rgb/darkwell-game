// Kader Yolu olayları (shared/fate.js). S: {fx, hitMon, explode, healP, addBuff, later, now, send}; p.stats.fate = {ad: 1}
const R = Math.random, near = (z, x, y, r, not) => { const l = []; for (const m of z.mons.values()) if (m.alive && !m.pvp && m !== not && Math.hypot(m.x - x, m.y - y) < r) l.push(m); return l; };
const ready = (p, k, t, now) => { const L = p.ftT ||= {}; if ((L[k] || 0) > now) return false; L[k] = now + t; return true; };
const stack = (S, p, id, max, dur, key, per) => { const b = p.buffs.find(b => b.id === id), n = Math.min(max, (b ? b.n : 0) + 1); S.addBuff(p, { id, n, dur, [key]: per * n }); };
/** hasar çarpanı (rollDmg) */
export function dmgMul(p, m, now) {
  const F = p.stats.fate; if (!F) return 1; let k = 1; const h = p.hp / p.stats.maxHp;
  if (F.edge && h < .4) k *= 1.35; if (F.pact) k *= 1.3; // v26: çarpan olarak uygulanır (toplamalı +%30 yüksek seviyede %7'ye iniyordu)
  if (F.full && p.res > p.stats.maxRes * .8) k *= 1.25;
  if (F.leech && h > .98) k *= 1.12;
  if (F.grind && m && m.fgP === p.id) k *= 1 + Math.min(20, m.fgN) * .02;
  if (F.opener && m && m.hp >= m.mhp && (m.elite || m.def?.boss)) k *= 5;
  if (F.shatter && m && (m.stunT > 0 || m.slowT > 0)) k *= 1.35;
  if (p.breathU > now) k *= 2;
  return k;
}
export function hit(S, z, p, m, crit, key) {
  const F = p.stats.fate, now = S.now();
  if (F.grind) { if (m.fgP !== p.id) { m.fgP = p.id; m.fgN = 0; } m.fgN++; }
  if (F.rime && !m.def.boss && R() < .1) m.stunT = Math.max(m.stunT, .8);
  if (crit && F.surge) p.res = Math.min(p.stats.maxRes, p.res + p.stats.maxRes * .03);
  if (crit && F.arc && ready(p, 'arc', .2, now)) { const T = near(z, m.x, m.y, 7, m).slice(0, 2); if (T.length) { S.fx(z, { k: 'chain', pts: [[m.x, m.y], ...T.map(q => [q.x, q.y])], c: 0x9fc8ff, el: 'lightning' }); for (const q of T) S.hitMon(z, p, q, 1.1, { color: 0x9fc8ff, el: 'lightning' }, { noProc: 1, key }); } }
}
/** ölüm: n = süren katliam serisi */
export function kill(S, z, p, m, n) {
  const F = p.stats.fate, s = p.stats, now = S.now(), k = p.ftN = (p.ftN || 0) + 1, key = m.lastK;
  if (F.spark && k % 12 === 0) S.explode(z, p, m.x, m.y, 4, 2.5, 0xff6a20);
  if (F.shell) stack(S, p, 'ft_shell', 10, 6, 'armorPct', 3);
  if (F.trail) stack(S, p, 'ft_trail', 8, 4, 'moveSpeed', 3);
  if (F.drink) S.healP(p, s.maxHp * (p.hp < s.maxHp / 2 ? .05 : .02));
  if (F.haste) for (const q in p.cds) p.cds[q] = Math.max(0, p.cds[q] - .3);
  if (F.free && R() < .05) { for (const q in p.cds) p.cds[q] = 0; S.fx(z, { k: 'flowb', id: p.id, c: 0xb080ff }); }
  if (F.ult1 && !(p.ultT > 0)) p.ug = Math.min(100, (p.ug || 0) + 1);
  if (m.elite || m.def.boss) {
    if (F.hunt) S.addBuff(p, { id: 'ft_hunt', dur: 8, dmgPct: 25 });
    if (F.trophy) { S.healP(p, s.maxHp * .25); p.pot = Math.min(p.mpot, p.pot + 1); }
    if (F.fear) { S.fx(z, { k: 'nova', x: m.x, y: m.y, r: 9, c: 0x7a1c10 }); for (const q of near(z, m.x, m.y, 9)) if (!q.def.boss) q.stunT = Math.max(q.stunT, 2); }
  }
  if (F.pool && R() < .3 && ready(p, 'pool', .3, now)) { z.areas.push({ kind: 'cloud', x: m.x, y: m.y, r: 2.4, t: 4, tick: .5, acc: 0, owner: p, sk: { dmg: .5, color: 0x8a3a18, el: 'fire' }, key }); S.fx(z, { k: 'cloud', x: m.x, y: m.y, r: 2.4, t: 4, c: 0x8a3a18 }); }
  if (F.ghost && R() < .25 && ready(p, 'ghost', .2, now)) for (const q of near(z, m.x, m.y, 9, m).slice(0, 3)) { S.fx(z, { k: 'chain', pts: [[m.x, m.y], [q.x, q.y]], c: 0x80d0b0, el: 'death' }); S.hitMon(z, p, q, 1.5, { color: 0x80d0b0, el: 'death' }, { noProc: 1, key }); }
  // alan ölümleri iç içe saymasın diye toplu etkiler sonraki adımda
  if (F.rain && n && n % 20 === 0) near(z, p.x, p.y, 13).slice(0, 6).forEach((q, i) => S.later(.12 * i, () => { if (p.zone === z && q.alive) S.explode(z, p, q.x, q.y, 2.6, 3.5, 0xff4a14); }));
  if (F.second && n === 50) { p.hp = s.maxHp; p.pot = p.mpot; S.fx(z, { k: 'buff', id: p.id, c: 0xff3a20 }); }
  if (F.wave) { const L = p.ftW ||= []; L.push(now); while (L[0] < now - 3) L.shift(); if (L.length >= 10 && ready(p, 'wave', 8, now)) { L.length = 0; S.later(.05, () => { if (p.zone === z) shove(S, z, p, 7, 3, 0xc02818, 'blood', key); }); } }
  if (F.avatar && n === 40) { S.addBuff(p, { id: 'ft_avatar', dur: 10, dmgPct: 50, moveSpeed: 25 }); S.fx(z, { k: 'buff', id: p.id, c: 0xff5a14 }); S.send(p, { t: 'msg', text: 'KÜL HÜKÜMDARI', c: '#ff7a30', big: 1 }); }
  if (F.king && k % 77 === 0) S.later(.05, () => { if (p.zone !== z) return; S.fx(z, { k: 'nova', x: p.x, y: p.y, r: 14, c: 0xffb040 }); for (const q of near(z, p.x, p.y, 14)) S.hitMon(z, p, q, 7.77, { color: 0xffb040, el: 'holy' }, { noProc: 1, key }); });
}
/** beceri gerçekten kullanıldı; 'echo' | 'twin' dönerse çağıran taraf beceriyi yineler */
export function cast(S, z, p, slot, sk, x0, y0) {
  const F = p.stats.fate, now = S.now(); let r = null;
  if (F.breath && sk.dmg && slot && ready(p, 'breath', 6, now)) { p.breathU = now + .6; S.fx(z, { k: 'flowb', id: p.id, c: 0xffe0a0 }); }
  if (F.blast && ['dash', 'blink', 'leap', 'rush'].includes(sk.type)) S.explode(z, p, x0, y0, 4, 2.2, 0x8a5aff);
  if (F.comet && slot && (p.ftM = (p.ftM || 0) + 1) % 8 === 0) { const q = near(z, p.x, p.y, 14).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (q) { const { x, y } = q; S.fx(z, { k: 'meteor', x, y, r: 3, t: .5, c: 0xff6a20 }); S.later(.5, () => { if (p.zone === z) S.explode(z, p, x, y, 3, 5, 0xff6a20); }); } }
  if (F.echo && slot && (p.ftC = (p.ftC || 0) + 1) % 6 === 0) r = 'echo';
  else if (F.twin && sk.dmg && R() < .12) r = 'twin';
  return r;
}
/** gelen hasar: 0 dönerse darbe tümüyle emildi */
export function hurt(S, z, p, d) {
  const F = p.stats.fate, now = S.now(), s = p.stats;
  if (p.fortU > now) return 0;
  if (F.wall && near(z, p.x, p.y, 6).length >= 5) d *= .8;
  if (F.calm) { const quiet = now - (p.ftHurt ?? -9) > 4; p.ftHurt = now; if (quiet) { S.fx(z, { k: 'buff', id: p.id, c: 0xc8e0ff }); return 0; } }
  if (F.thorn && ready(p, 'thorn', 1, now)) S.later(0, () => { if (p.zone === z && !p.dead) S.explode(z, p, p.x, p.y, 4, 1.8, 0x9a2818); });
  if (F.fort && p.hp - d < s.maxHp * .3 && ready(p, 'fort', 60, now)) { p.fortU = now + 5; S.fx(z, { k: 'buff', id: p.id, c: 0xffd080 }); S.send(p, { t: 'msg', text: 'SON KERVAN', c: '#ffd080', big: 1 }); return 0; }
  if (F.cheat && p.hp - d <= 0 && ready(p, 'cheat', 90, now)) { p.hp = s.maxHp * .3 + d; S.later(0, () => { if (p.zone === z) S.explode(z, p, p.x, p.y, 6, 3, 0xc02818); }); S.send(p, { t: 'msg', text: 'BORÇLU ÖLÜM', c: '#ff6040', big: 1 }); }
  return d;
}
export function potion(S, z, p) { if (p.stats.fate.flask && z && !z.def.safe) { S.explode(z, p, p.x, p.y, 5, 3, 0xff6a20); S.addBuff(p, { id: 'ft_flask', dur: 5, dmgPct: 20 }); } }
/** çevreyi vurup savuran halka */
function shove(S, z, p, r, k, c, el, key) { S.fx(z, { k: 'nova', x: p.x, y: p.y, r, c }); for (const m of near(z, p.x, p.y, r)) { S.hitMon(z, p, m, k, { color: c, el }, { noProc: 1, key }); if (m.alive && !m.def.boss) { const a = Math.atan2(m.y - p.y, m.x - p.x); m.charge = { vx: Math.cos(a) * 16, vy: Math.sin(a) * 16, t: .25, hit: new Set(), soft: 1 }; m.stunT = Math.max(m.stunT, .7); } } }
/** seviye atlama: çevreyi savuran patlama + kısa coşku */
export function levelUp(S, z, p) {
  if (!z || z.def.safe || p.dead) return;
  S.addBuff(p, { id: 'lvlup', dur: 6, dmgPct: 25, moveSpeed: 15 });
  S.later(.05, () => { if (p.zone === z) shove(S, z, p, 8, 3, 0xffb040, 'holy'); });
}
