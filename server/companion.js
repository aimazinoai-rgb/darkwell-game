// v27 yoldaş: çantadaki süs değil, yanında savaşan canlı. Bağ seviyesi (it.px) öldürmeyle artar; Bağ 5 ve 10'da yeni huy açılır.
//   Kül Kurdu: işaretlinin/en zayıfın boğazına atlar, yerdeki altın ve küreleri getirir · Küçük Şeytan: uzaktan ateş, köz nefesi
//   Koruyucu Melek: canın %30'un altına inince önüne geçer, iter, iyileştirir
import { bondLv } from '../shared/data.js';
export const petOf = p => { const it = p.eq && p.eq.pet; return it && it.slot === 'pet' ? it : null; };
export function companion(A, z, p) { // bölgeye girince, takınca, değişince çağrılır (tik içinden)
  const it = petOf(p), P = it && A.PETS[it.base], c = p.comp; if (c && (c.zone !== z || c.it !== it || p.dead)) { if (c.zone.allies) { const i = c.zone.allies.indexOf(c); if (i >= 0) c.zone.allies.splice(i, 1); } A.fx(c.zone, { k: 'gone', id: c.id }); p.comp = null; }
  if (!P || !P.mon || p.dead || p.comp || !z.def || z.def.pvp) return; const a = p.face + 2.4, x = p.x + Math.cos(a) * 1.8, y = p.y + Math.sin(a) * 1.8, ok = A.stand(z, x, y); z.allies = z.allies || [];
  z.allies.push(p.comp = { id: A.id(), owner: p, zone: z, it, comp: P.kind, type: P.mon, nm: P.n || it.base, sz: P.sz || 1, skKey: 'comp', x: ok ? x : p.x, y: ok ? y : p.y, face: p.face, t: 1e9, atkT: 1, ab: 4, sv: 0, sk: { color: 0xd8c0a0 } }); }
/** öldürme → bağ */
export function bond(A, p, m) { const it = petOf(p); if (!it) return; const a = bondLv(it); it.px = Math.min(99999, (it.px || 0) + (m.def.boss ? 40 : m.elite ? 6 : 1)); const b = bondLv(it); if (b > a) { A.msg(p, `🐾 ${it.base}: Bağ ${b}${b === 5 || b === 10 ? ' — yeni huy açıldı!' : ''}`, '#ffd080', b === 5 || b === 10); if (p.comp) A.fx(p.zone, { k: 'nova', x: p.comp.x, y: p.comp.y, r: 2.4, c: 0xffb050, s: 'rite' }); A.inv(p); } }
const near = (A, z, al, r, f) => { let t = null, b = 1e9; for (const m of z.mons.values()) { if (!m.alive || m.pvp) continue; const d = A.dist(m, al); if (d > r || A.dist(m, al.owner) > 17) continue; const v = f ? f(m, d) : d; if (v < b) { b = v; t = m; } } return t; };
const go = (A, z, al, t, v, stop) => { const d = A.dist(t, al); if (d <= stop) return true; const a = Math.atan2(t.y - al.y, t.x - al.x); al.face = a; A.move(z, al, Math.cos(a) * v, Math.sin(a) * v); return false; };
export function compTick(A, z, al, dt) { const o = al.owner, L = bondLv(al.it), mul = .3 + L * .035; al.ab -= dt; al.sv -= dt; if (A.dist(o, al) > 22) { al.x = o.x - Math.cos(o.face) * 1.5; al.y = o.y - Math.sin(o.face) * 1.5; if (!A.stand(z, al.x, al.y)) { al.x = o.x; al.y = o.y; } return; }
  const hit = (m, k, sk) => A.hit(z, o, m, mul * k, { color: 0xd8c0a0, type: 'melee', ...sk }, { noProc: 1, key: 'comp' }), sp = (al.comp === 'wolf' ? 8.4 : 6.6) * dt;
  if (al.comp === 'angel') { // koruma: her karede bakar
    if (al.sv <= 0 && o.hp < o.stats.maxHp * .3 && o.combatT > 0) { al.sv = Math.max(24, 45 - L * 1.5); al.x = o.x; al.y = o.y; o.invuln = Math.max(o.invuln || 0, .9); A.heal(o, o.stats.maxHp * (.12 + L * .01)); A.fx(z, { k: 'guard', id: al.id, x: o.x, y: o.y, r: 5 }); A.say(z, al, 'Arkama geç!'); for (const m of z.mons.values()) if (m.alive && A.dist(m, o) < 5) { hit(m, 1.2, { knock: 3, el: 'holy' }); if (!m.def.boss) m.stunT = Math.max(m.stunT || 0, L >= 10 ? 1.6 : .8); } return; }
    if (L >= 5 && al.ab <= 0 && o.combatT > 0) { al.ab = 9; let n = 0; for (const q of z.players) if (!q.dead && A.dist(q, al) < 7 && q.hp < q.stats.maxHp * .85) { A.heal(q, q.stats.maxHp * .05); n++; } if (n) A.fx(z, { k: 'nova', x: al.x, y: al.y, r: 3.5, c: 0xffe0a0, s: 'heal' }); } }
  if (al.comp === 'wolf') { // getirme: savaş yokken yerdeki altın/küre/iksiri toplar
    if (al.fetch && (!z.drops.has(al.fetch.id) || (al.ft -= dt) <= 0)) al.fetch = null;
    if (al.fetch) { if (go(A, z, al, al.fetch, sp, .8)) { A.grab(o, z, al.fetch); al.fetch = null; } return; } }
  const t = al.comp === 'wolf' ? near(A, z, al, 11, (m, d) => d + m.hp / m.mhp * 6 - (m.vulnT > 0 ? 5 : 0) - (m.elite ? 2 : 0)) : near(A, z, al, 11);
  if (!t) { if (al.comp === 'wolf' && !al.fetch) { let b = 9; for (const d of z.drops.values()) if (d.owner === o.id && !['item', 'jewel'].includes(d.kind)) { const q = A.dist(d, al); if (q < b) { b = q; al.fetch = d; al.ft = 4; } } if (al.fetch) return; } const d = A.dist(o, al); if (d > 3.2) go(A, z, al, o, sp * (d > 7 ? 1.4 : .9), 2.2); return; }
  if (al.comp === 'wolf') { const far = A.dist(t, al);
    if (al.ab <= 0 && far > 2.5 && far < 9) { al.ab = L >= 5 ? 5 : 7; const a = Math.atan2(t.y - al.y, t.x - al.x), x = t.x - Math.cos(a) * 1.3, y = t.y - Math.sin(a) * 1.3; if (A.stand(z, x, y)) { al.x = x; al.y = y; } al.face = a; A.fx(z, { k: 'pounce', id: al.id, x, y }); hit(t, 2.4, { burn: { dur: 4, pct: .6 } }); if (!t.def.boss) t.stunT = Math.max(t.stunT || 0, .7); if (L >= 10) { t.vulnT = 4; t.vulnP = Math.max(12, t.vulnP || 0); } al.atkT = .8; return; }
    if (go(A, z, al, t, sp, 1.3 + t.size * .4) && al.atkT <= 0) { al.atkT = .85; A.fx(z, { k: 'atk', id: al.id }); hit(t, .8, {}); } return; }
  // uzaktan savaşanlar mesafe tutar
  const d = A.dist(t, al), a = Math.atan2(t.y - al.y, t.x - al.x); al.face = a; if (A.dist(o, al) > 5) go(A, z, al, o, sp, 3); else if (d < 3.2) A.move(z, al, -Math.cos(a) * sp * .7, -Math.sin(a) * sp * .7);
  if (al.comp === 'satan' && L >= 5 && al.ab <= 0 && d < 6.5) { al.ab = L >= 10 ? 6 : 9; A.fx(z, { k: 'swipe', id: al.id, x: al.x, y: al.y, a, r: 6, h: .5, fire: 1 }); A.fx(z, { k: 'atk', id: al.id }); for (const m of z.mons.values()) { if (!m.alive) continue; const q = A.dist(m, al), w = Math.atan2(m.y - al.y, m.x - al.x) - a; if (q < 6.2 && Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) < .55) hit(m, 1.6, { el: 'fire', color: 0xff6a20, burn: { dur: 3, pct: .4 } }); } return; }
  if (al.atkT <= 0) { al.atkT = al.comp === 'satan' ? 1.15 : 1.5; A.fx(z, { k: 'atk', id: al.id }); A.shoot(z, al, a, mul * (al.comp === 'satan' ? 1 : .8), al.comp === 'satan' ? { el: 'fire', color: 0xff6a20 } : { el: 'holy', color: 0xffe0a0 }); } }
