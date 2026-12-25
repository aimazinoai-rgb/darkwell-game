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
let LEV; const O = new THREE.Object3D(), levha = () => { if (LEV) return LEV; const b = new THREE.BoxGeometry(1, .26, 1, 2, 1, 2).toNonIndexed(), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * 12.9 + z * 78.2) * 43758.5, q = n - Math.floor(n) - .5; p.setXYZ(i, x + (Math.abs(x) > .4 ? q * .42 : 0), y + (y > 0 ? q * .07 : q * .1 - .05), z + (Math.abs(z) > .4 ? q * .46 : 0)); } b.computeVertexNormals(); return LEV = b; };
const TASM = new THREE.MeshStandardMaterial({ roughness: 1 }); /* bulunulan bölgenin zemin dokusu: kopan taş, koptuğu yere benzer */
/** Yerinden kalkan zemin taşları. L: [x, z, en, yön, eğim, gecikme] — kenar vuruştan uzağa doğru kalkar, sonra yerine çöker */
function taslar(g, L, life) { const Z = g.world.zem, n = L.length; if (Z && Z.map) { if (TASM.map !== Z.map) { const ilk = !TASM.map; TASM.map = Z.map; TASM.normalMap = Z.normalMap; TASM.roughnessMap = Z.roughnessMap; if (ilk) TASM.needsUpdate = true; } TASM.envMapIntensity = Z.envMapIntensity; TASM.color.copy(Z.color).multiplyScalar(.4); } else TASM.color.set(0x4a443c);
  const M = new THREE.InstancedMesh(levha(), TASM, n); M.castShadow = M.receiveShadow = true;
  add(g, M, life, o => { for (let i = 0; i < n; i++) { const [x, z, w, a, tl, dl] = L[i], u = Math.max(0, Math.min(1, (o.t - dl) / .13)), v = Math.max(0, Math.min(1, (life - o.t) / .5)), zip = u < 1 ? Math.sin(u * 2.2) * 1.12 : 1 + Math.exp(-(o.t - dl - .13) * 9) * .1, e = zip * v * v * (3 - 2 * v); O.position.set(x, -.24 + e * (.2 + w * .22), z); O.rotation.set(0, -a, tl * e, 'YXZ'); O.scale.set(u ? w : 0, u ? .8 : 0, u ? w * .85 : 0); O.updateMatrix(); M.setMatrixAt(i, O.matrix); } M.instanceMatrix.needsUpdate = true; }, () => M.dispose()); }
/** f.kd: 1-3; f: cast mesajı */
export function kademe30(g, sk, f) {
  const fx = g.fx, k = f.kd, el = f.el === 'phys' && /^k_c_|^k_m_bell/.test(f.s) ? 'holy' /* Haçlı takımı sunucuda fiziksel, görünüşte ışık */ : RENK[f.el] ? f.el : 'phys', c = RENK[el], E = g.ents.get(f.id), x = f.x, z = f.y; if (sk.basic && k < 3) return;
  const hx = x + Math.cos(f.a) * .6, hz = z + Math.sin(f.a) * .6;
  for (let i = 0; i < 4 + k * 3; i++) { const a = R(6.283), q = R(.6, .9); fx.emit(hx + Math.cos(a) * q, 1.2 + R(.8, -.4), hz + Math.sin(a) * q, { n: 1, f: el === 'phys' ? T.spark : T.ember, c, vx: -Math.cos(a) * q / .24, vz: -Math.sin(a) * q / .24, sp: .01, up: 0, drag: 0, life: .26, s: .16 }); }
  fx.light(hx, hz, c, 2 + k * 2, 5 + k, .25);
  if (k < 2 || ['buff', 'form', 'dash', 'blink', 'summon', 'totem', 'turret'].includes(sk.type)) return;
  const uz = ['ground', 'cloud', 'leap', 'barrage', 'mark', 'wall'].includes(sk.type) || sk.type === 'x28' && sk.radius && sk.range, kend = sk.type === 'nova' || sk.type === 'orbit', d = Math.hypot(f.tx - x, f.ty - z), m = kend ? 0 : uz ? d : Math.min(d, sk.type === 'melee' || sk.type === 'cone' ? 1.7 : 2.4), X = x + Math.cos(f.a) * m, Z = z + Math.sin(f.a) * m, r = Math.min(2.6, 1 + k * .25 + (sk.radius || sk.r || 0) * .18);
  add(g, new THREE.Group(), uz ? .26 : .13, () => { }, () => {
    if (!g.fx || g.world?.gone) return; const P = halka(X, Z, 3 + k * 2, r, .8, .8, .35);
    if (sk.type === 'icewave') return; /* dalga kendi buzunu dizer */
    if (el === 'cold') { grow(g, P, 1.1 + k * .5); gaz(fx, 'buzsis', X, .2, Z, { s: r * 1.6, d: 1.1, o: .5 }); }
    else if (el === 'fire') { for (let i = 0; i < k + 1; i++) gaz(fx, 'alev', P[i][0], .1, P[i][1], { s: r * R(.5, .7), d: R(.3, .7), dl: i * .05 }); fx.emit(X, .3, Z, { n: 10, f: T.ember, c, c2: 0xb02000, sp: 3.5, up: 4, grav: -7, life: .8, s: .13 }); }
    else if (el === 'lightning') { fx.decal(X, Z, r * 1.1, T.crack, { dur: .55, color: 0x7fa4ff, add: true, opacity: .9 }); for (let i = 0; i < k; i++) { const [a, b] = P[i]; fx.arcLine(X, Z, a + (a - X) * .8, b + (b - Z) * .8, 0x9ab8ff, .5, .35, .018, .22); } fx.sparks(X, .4, Z, 0xa8c4ff, 6 + k * 2, 5); fx.light(X, Z, c, 9, 9, .16); }
    else if (el === 'holy') { fx.light(X, Z, c, 9 + k * 3, 10, .7, 2.5); fx.pillar(X, Z, .5 + k * .16, 8, 0xffd890, .55 + k * .12); if (k > 2) for (let i = 0; i < 3; i++) fx.pillar(P[i * 2][0], P[i * 2][1], .24, 6, 0xffcf80, .5 + i * .12); fx.emit(X, .2, Z, { n: 14, f: T.glow, c, sp: .8, up: 4.5, life: 1, s: .16, spread: r }); }
    else if (el === 'death') { gaz(fx, 'duman', X, .2, Z, { s: r * 1.5, d: 1.2, o: .45 }); fx.emit(X, .2, Z, { n: 9, f: T.ember, c, sp: .7, up: 3, life: 1, s: .14, spread: r }); }
    else if (el === 'poison') { gaz(fx, 'buzsis', X, .15, Z, { s: r * 1.7, d: 1.6, o: .4, c: 0x8fae3a }); fx.emit(X, .2, Z, { n: 8, f: T.glow, c, sp: 1, up: 2, life: .9, s: .14, spread: r * .6 }); }
    else if (el === 'blood') { fx.emit(X, .8, Z, { n: 12, f: T.blood, blend: 'alpha', c: 0x7a0c08, sp: 4, up: 3.4, grav: -12, life: .6, s: .3 }); fx.decal(X, Z, r * .6, T.blood, { dur: 5, color: 0x4a0604, opacity: .8 }); }
    else { dirt(g, X, Z, .5 + k * .15); if (el === 'earth') grow(g, P.slice(0, 4 + k), 1.4, null, rockM()); else { fx.sparks(X, .7, Z, 0xffe0a8, 5 + k * 3, 6); const n = sk.basic ? 4 : k > 2 ? 8 : 5; taslar(g, Array.from({ length: n }, (_, i) => { const y = i % 2 ? 1 : -1, a = kend ? i / n * 6.283 + R(.5) : f.a + y * R(.5, .28), q = kend ? r * R(.35, .7) : .35 + i / n * (.5 + k * .42) + R(.2), w = R() < .35 ? R(.2, .68) : R(.22, .3); return [X + Math.cos(a) * q, Z + Math.sin(a) * q, w, a + R(1, -.5), R(.5, .18), q * .05]; }), 1 + k * .25); } }
    if (k > 2 && el === 'holy') { fx.decal(X, Z, r * 1.3, T.crack, { dur: 4.5, color: 0x241808, opacity: .8 }); fx.decal(X, Z, r * 1.25, T.crack, { dur: 2.6, color: 0xffb850, add: true, opacity: .95 }); } else if (k > 2) fx.decal(X, Z, r * 1.15, el === 'fire' ? T.scorch : T.crack, { dur: 4.5, color: el === 'fire' || el === 'phys' || el === 'earth' ? 0x120c08 : new THREE.Color(c).multiplyScalar(.35).getHex(), opacity: .75 }); if (k > 2 && f.id === g.myId && g.settings.shake) fx.shake = Math.max(fx.shake, .16);
  });
}
