// V30 beceri kademesi: beceri güçlendikçe görüntüsü de büyür (Sv 5 → 1, Sv 9 → 2, Sv 12 → 3; eşyadaki "+tüm beceriler" sayılır).
// 1: element elde toplanır · 2: çarptığı yerde elementin kendi maddesi (buz kristali, alev, taş, kemik, ışık) · 3: yerde birkaç saniye kalan iz + hafif sarsıntı.
import * as THREE from 'three';
import { FX_T as T } from './fx.js';
import { grow, add, rockM } from './kit28.js';
import { gaz } from './gaz.js';
import { dirt } from './kit28x.js';
const RENK = { fire: 0xff7a28, cold: 0x9fd8f4, lightning: 0xbcd0ff, holy: 0xffdc98, death: 0x8fe0a8, blood: 0xc01c14, poison: 0x9ac840, earth: 0xa08058, phys: 0xe8d8c0 };
const R = (a = 1, b = 0) => b + Math.random() * a;
const halka = (x, z, n, r, h, w, e) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + R(.5), q = r * R(.35, .75); return [x + Math.cos(a) * q, z + Math.sin(a) * q, h * R(.6, .6), w * R(.5, .7), a, e, R(.08)]; });
/** f.kd: 1-3; f: cast mesajı */
export function kademe30(g, sk, f) {
  const fx = g.fx, k = f.kd, el = RENK[f.el] ? f.el : 'phys', c = RENK[el], E = g.ents.get(f.id), x = f.x, z = f.y; if (sk.basic && k < 3) return;
  const hx = x + Math.cos(f.a) * .6, hz = z + Math.sin(f.a) * .6;
  for (let i = 0; i < 4 + k * 3; i++) { const a = R(6.283), q = R(.6, .9); fx.emit(hx + Math.cos(a) * q, 1.2 + R(.8, -.4), hz + Math.sin(a) * q, { n: 1, f: el === 'phys' ? T.spark : T.ember, c, vx: -Math.cos(a) * q / .24, vz: -Math.sin(a) * q / .24, sp: .01, up: 0, drag: 0, life: .26, s: .16 }); }
  fx.light(hx, hz, c, 2 + k * 2, 5 + k, .25);
  if (k < 2 || ['buff', 'form', 'dash', 'blink', 'summon', 'totem', 'turret'].includes(sk.type)) return;
  const uz = ['ground', 'cloud', 'leap', 'barrage', 'mark', 'wall'].includes(sk.type), kend = sk.type === 'nova' || sk.type === 'orbit', d = Math.hypot(f.tx - x, f.ty - z), m = kend ? 0 : uz ? d : Math.min(d, sk.type === 'melee' || sk.type === 'cone' ? 1.7 : 2.4), X = x + Math.cos(f.a) * m, Z = z + Math.sin(f.a) * m, r = Math.min(2.6, 1 + k * .25 + (sk.radius || sk.r || 0) * .18);
  add(g, new THREE.Group(), uz ? .26 : .13, () => { }, () => {
    if (!g.fx || g.world?.gone) return; const P = halka(X, Z, 3 + k * 2, r, .8, .8, .35);
    if (el === 'cold') { grow(g, P, 1.1 + k * .5); gaz(fx, 'buzsis', X, .2, Z, { s: r * 1.6, d: 1.1, o: .5 }); }
    else if (el === 'fire') { for (let i = 0; i < k + 1; i++) gaz(fx, 'alev', P[i][0], .1, P[i][1], { s: r * R(.5, .7), d: R(.3, .7), dl: i * .05 }); fx.emit(X, .3, Z, { n: 10, f: T.ember, c, c2: 0xb02000, sp: 3.5, up: 4, grav: -7, life: .8, s: .13 }); }
    else if (el === 'lightning') { fx.decal(X, Z, r * 1.1, T.crack, { dur: .55, color: 0x7fa4ff, add: true, opacity: .9 }); for (let i = 0; i < k; i++) { const [a, b] = P[i]; fx.arcLine(X, Z, a + (a - X) * .8, b + (b - Z) * .8, 0x9ab8ff, .5, .35, .018, .22); } fx.sparks(X, .4, Z, 0xa8c4ff, 6 + k * 2, 5); fx.light(X, Z, c, 9, 9, .16); }
    else if (el === 'holy') { fx.light(X, Z, c, 9, 9, .5, 2.5); fx.emit(X, .2, Z, { n: 14, f: T.glow, c, sp: .8, up: 4.5, life: 1, s: .16, spread: r }); }
    else if (el === 'death') { gaz(fx, 'duman', X, .2, Z, { s: r * 1.5, d: 1.2, o: .45 }); fx.emit(X, .2, Z, { n: 9, f: T.ember, c, sp: .7, up: 3, life: 1, s: .14, spread: r }); }
    else if (el === 'poison') { gaz(fx, 'buzsis', X, .15, Z, { s: r * 1.7, d: 1.6, o: .4, c: 0x8fae3a }); fx.emit(X, .2, Z, { n: 8, f: T.glow, c, sp: 1, up: 2, life: .9, s: .14, spread: r * .6 }); }
    else if (el === 'blood') { fx.emit(X, .8, Z, { n: 12, f: T.blood, blend: 'alpha', c: 0x7a0c08, sp: 4, up: 3.4, grav: -12, life: .6, s: .3 }); fx.decal(X, Z, r * .6, T.blood, { dur: 5, color: 0x4a0604, opacity: .8 }); }
    else { dirt(g, X, Z, .5 + k * .15); if (el === 'earth') grow(g, P.slice(0, 4 + k), 1.4, null, rockM()); else fx.sparks(X, .7, Z, 0xffe0a8, 5 + k * 3, 6); }
    if (k > 2) { fx.decal(X, Z, r * 1.15, el === 'fire' ? T.scorch : T.crack, { dur: 4.5, color: el === 'fire' || el === 'phys' || el === 'earth' ? 0x120c08 : new THREE.Color(c).multiplyScalar(.35).getHex(), opacity: .75 }); if (f.id === g.myId && g.settings.shake) fx.shake = Math.max(fx.shake, .16); }
  });
}
