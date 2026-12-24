// v28 Buz Kralı Hrimvald: buz sütunları dövüşün dili. Boss diker, oyuncu saklanır ve bossu onlara çarptırır.
//   sütun → yerde çatlak, sonra sütun yükselir (iz) · bakış → sütunun arkasına saklan, herkes saklanırsa boss şaşar, açık kalır
//   mızrak hücumu → sütuna çarptır: sütun kırılır, boss 3 sn açık · kır → sütunu parçalar, kıymıkları savurur · çöküş (son evre) → tavan sütunları tek tek kırar
import { open, hz } from './gorvan.js';
export const RP = .95; // sütunun gölge yarıçapı
const O = { 1: ['sutun', 'mizrak', 'bakis', 'kir'], 2: ['sutun', 'bakis', 'mizrak', 'sutun', 'kir', 'mizrak'], 3: ['cokus', 'mizrak', 'sutun', 'bakis', 'mizrak', 'kir'] };
const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x), TL = 2;
export const pillars = z => z.props.filter(o => o.k === 'buzsutun' && !z.opened.has(o.i));
const live = z => [...z.players].filter(p => !p.dead);
/** p, bossa göre bir sütunun arkasında mı */
export const hidden = (z, m, p) => pillars(z).some(o => { const dx = p.x - m.x, dy = p.y - m.y, l2 = dx * dx + dy * dy || 1, u = ((o.x - m.x) * dx + (o.y - m.y) * dy) / l2; return u > .05 && u < 1 && Math.hypot(m.x + dx * u - o.x, m.y + dy * u - o.y) < RP; });
const retile = z => { let s = ''; for (const t of z.tiles) s += String.fromCharCode(t); z.tilesStr = btoa(s); };
/** sütun bir kareyi kapatır: oyuncu, boss ve mermi geçemez; üstünde duran yana itilir */
function raise(A, z, x, y) { const tx = Math.floor(x / TL), ty = Math.floor(y / TL), i = ty * z.w + tx, cx = tx * TL + 1, cy = ty * TL + 1; if (z.tiles[i] !== 1 || pillars(z).length >= 7 || pillars(z).some(o => Math.hypot(o.x - cx, o.y - cy) < 3.2)) return null;
  z.tiles[i] = 6; retile(z); /* 6: süsün kapattığı zemin (duvar değil) */ for (const e of [...live(z), ...[...z.mons.values()].filter(q => q.alive)]) { const dx = e.x - cx, dy = e.y - cy; if (Math.max(Math.abs(dx), Math.abs(dy)) > 1.45) continue; const a0 = Math.atan2(dy, dx); for (let k = 0; k < 16; k++) { const a = a0 + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * .4, nx = cx + Math.cos(a) * 2.3, ny = cy + Math.sin(a) * 2.3; if (A.stand(z, nx, ny)) { A.put(z, e, nx, ny); break; } } }
  const pr = A.prop(z, 'buzsutun', cx, cy, { br: [i], t: 1 }); A.fx(z, { k: 'hv', a: 'cik', i: pr.i, x: cx, y: cy }); return pr; }
function shatter(A, z, o) { if (z.opened.has(o.i)) return; z.opened.add(o.i); for (const i of o.br) z.tiles[i] = 1; retile(z); A.fx(z, { k: 'hv', a: 'kir', i: o.i, x: o.x, y: o.y, t: o.br }); }
const hurt = (A, z, m, p, d) => A.hurtP(z, p, d * A.scale(m.lvl), m);
const MOVE = {
  sutun(A, z, F, m, t) { const L = live(z), n = Math.min(3, L.length + 1); m.stunT = 1.3; hz(A, z, m, 'Slam', .5); A.later(.5, () => m.alive && A.fx(z, { k: 'hv', a: 'vur', id: m.id, x: m.x, y: m.y })); for (let i = 0; i < n; i++) { const p = L[i % L.length], a = Math.random() * 6.28, r = i < L.length ? 0 : 5, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; A.warn(z, x, y, 1.7, 1.15, () => { if (!m.alive) return; A.hurt(z, x, y, 1.7, 15 * A.scale(m.lvl), m.lvl, m); raise(A, z, x, y); }, 0x9adcff); } return 3; },
  mizrak(A, z, F, m, t) { if (A.dist(m, t) < 3.5) return 0; const a = ang(m, t), ca = Math.cos(a), sa = Math.sin(a); let l = 0, o = null; while (l < 24) { const x = m.x + ca * (l + .5), y = m.y + sa * (l + .5); if (o = pillars(z).find(q => Math.hypot(q.x - x, q.y - y) < 1.75)) break; if (!A.stand(z, x, y, .8)) { o = pillars(z).find(q => Math.hypot(q.x - x, q.y - y) < 2.7); break; } l += .5; }
    m.face = a; m.stunT = 1; A.fx(z, { k: 'line', x: m.x, y: m.y, a, l: l + 1, t: 1, w: 2.2, c: 0x9adcff }); hz(A, z, m, 'Hucum', 1); A.fx(z, { k: 'hv', a: 'gerin', id: m.id, x: m.x, y: m.y, d: a }); F.act = { k: 'mizrak', a, l, w: 0 /* hazırlık stunT ile geçer; beyin o sırada çalışmaz */, o, hit: new Set() }; return 3.4; },
  bakis(A, z, F, m) { if (!pillars(z).length) return 0; const T = 2.6; m.stunT = T + .2; hz(A, z, m, 'Bakis', T); A.fx(z, { k: 'hv', a: 'bakis', id: m.id, x: m.x, y: m.y, t: T }); A.line(z, 'Hrimvald gözlerini açıyor… bir sütunun arkasına saklan!'); A.later(T, () => { if (!m.alive || (m.stagOn || 0) > A.now()) return; const L = live(z), hit = L.filter(p => !hidden(z, m, p)); for (const p of hit) { hurt(A, z, m, p, 26); p.rootT = Math.max(p.rootT || 0, 1.4); }
      A.fx(z, { k: 'hv', a: 'don', x: m.x, y: m.y, id: m.id, L: hit.map(p => p.id), P: pillars(z).map(o => [o.x, o.y]) }); if (!hit.length && L.length) { A.stag(z, m, 30); open(A, z, m, 2.6, 'Herkes… kapının ardında mı kaldı?'); } }); return 4.4; },
  kir(A, z, F, m) { const o = pillars(z).sort((a, b) => A.dist(a, m) - A.dist(b, m))[0]; if (!o) return 0; m.stunT = 1.3; m.face = ang(m, o); hz(A, z, m, 'Slam', 1.1); A.fx(z, { k: 'hv', a: 'gerin', id: m.id, x: m.x, y: m.y, d: m.face }); const n = m.ph40 ? 12 : 9, b = Math.random() * .6; for (let i = 0; i < n; i++) A.fx(z, { k: 'line', x: o.x, y: o.y, a: b + i / n * 6.283, l: 7.5, t: 1.1, w: .8, c: 0x9adcff });
    A.later(1.1, () => { if (!m.alive || z.opened.has(o.i)) return; shatter(A, z, o); for (const p of live(z)) { const d = Math.hypot(p.x - o.x, p.y - o.y); if (d > 7.9) continue; const w = Math.atan2(p.y - o.y, p.x - o.x) - b, s = 6.283 / n, off = Math.abs(w - Math.round(w / s) * s) * d; if (off < .75) hurt(A, z, m, p, 17); } A.fx(z, { k: 'hv', a: 'kiymik', x: o.x, y: o.y, b, n }); }); return 3.2; },
  cokus(A, z, F, m) { F.fall = 9; F.ft = 0; m.stunT = 1.2; hz(A, z, m, 'Slam', .7); A.later(.7, () => m.alive && A.fx(z, { k: 'hv', a: 'vur', id: m.id, x: m.x, y: m.y, b: 1 })); A.line(z, 'Saray çöküyor! Sütunlar tek tek kırılıyor.'); return 2.4; },
};
/** süren hücum + tavanın çöküşü */
function run(A, z, F, m, dt) { const c = F.act; if ((m.stagOn || 0) > A.now()) { F.act = null; return false; } if ((c.w -= dt) > 0) return true;
  const st = Math.min(c.l, 19 * dt), ca = Math.cos(c.a), sa = Math.sin(c.a); m.x += ca * st; m.y += sa * st; c.l -= st; m.face = c.a; if ((c.f = (c.f || 0) + dt) > .09) { c.f = 0; A.fx(z, { k: 'hv', a: 'iz', x: m.x, y: m.y, d: c.a }); }
  for (const p of live(z)) if (!c.hit.has(p) && Math.hypot(p.x - m.x, p.y - m.y) < 1.8) { c.hit.add(p); hurt(A, z, m, p, 21); A.shove(z, p, Math.cos(c.a + 1.2) * 3, Math.sin(c.a + 1.2) * 3); }
  if (c.l > .01) return true; F.act = null; if (c.o && !z.opened.has(c.o.i)) { shatter(A, z, c.o); A.stag(z, m, 40); open(A, z, m, 3, 'Kendi… duvarım…'); } else open(A, z, m, .9); return true; }
export function begin(A, z, m) { const F = z.king = { b: m, cd: 1.6, i: 0, P: 1 }, R = z.bossRoom; for (let i = 0; i < 4; i++) yer: for (const da of [0, .3, -.3, .6, -.6]) for (const r of [8, 7, 9, 6]) { const a = .785 + i * 1.571 + da; if (raise(A, z, R.cx + Math.cos(a) * r, R.cy + Math.sin(a) * r)) break yer; } return F; }
/** dövüş biter ya da herkes ölürse saha temizlenir */
export function clear(A, z) { for (const o of pillars(z)) shatter(A, z, o); z.king = null; }
/** boss beyni: true = bu kare meşgul */
export function hrimvald(A, z, m, t, td, dt) { const F = z.king && z.king.b === m ? z.king : begin(A, z, m), h = m.hp / m.mhp;
  if (F.fall > 0) { F.fall -= dt; if ((F.ft -= dt) <= 0) { F.ft = 1.5; const P = pillars(z), o = P.length > 1 && Math.random() < .55 ? A.pick(P) : null, p = A.pick(live(z)), x = o ? o.x : p ? p.x : m.x, y = o ? o.y : p ? p.y : m.y; A.warn(z, x, y, o ? 2.4 : 1.8, 1.2, () => { if (!m.alive) return; A.fx(z, { k: 'hv', a: 'dus', x, y }); A.hurt(z, x, y, o ? 2.4 : 1.8, 16 * A.scale(m.lvl), m.lvl, m); if (o) shatter(A, z, o); }, 0x9adcff); } }
  if (F.act) return run(A, z, F, m, dt);
  const P = h < .4 ? 3 : h < .7 ? 2 : 1; if (P > F.P) { F.P = P; F.i = 0; F.cd = 1.2; m.stunT = 1.5; m.shieldT = 1.2; m.ph70 = 1; if (P > 2) { m.ph40 = 1; m.enrage = true; } A.say(z, m, P === 2 ? 'p70' : 'p40'); A.fx(z, { k: 'phase', id: m.id, n: P }); A.fx(z, { k: 'snd', n: 'roar', x: m.x, y: m.y }); return true; }
  F.cd -= dt; if (F.cd > 0) return false; const L = O[F.P]; let k = F.next || L[F.i % L.length]; if (k === 'bakis' && pillars(z).length < Math.min(2, live(z).length)) k = 'sutun'; if (k === 'mizrak' && td < 3.5) k = 'kir';
  const cd = MOVE[k](A, z, F, m, t); F.next = null; F.i++; F.cd = cd || .3; return !!cd; }
