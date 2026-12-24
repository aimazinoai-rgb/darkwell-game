// V30: süreli güçlendirme ve savunma, etkin olduğu SÜRE BOYUNCA bedende durur. Biçim işlevi, malzeme beceriyi anlatır:
//   savunma = önünde dolaşan plaka · güç = elden ve silahtan yükselen kor · hız = arkada kalan hava · can çalma = bedene akan kan. Bitince dağılır.
import * as THREE from 'three';
import { geoOf, matOf } from './skillfx.js';
import { inst, mt, artN } from './kit28x.js';
import { add, alive, size, iceM } from './kit28.js';
import { gaz } from './gaz.js';
import { SKILLS } from '../shared/data.js';
const O = new THREE.Object3D(), C = new THREE.Color(), v = new THREE.Vector3(), R = (a, b = 0) => b + Math.random() * (a - b), ease = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 - (1 - u) ** 3;
let PL = null, LV = null;
/** kavisli kalkan paneli: kalınlığı ve pahlı kenarı var, tabanı y=0, boyu 1 */
const plaka = () => PL ||= (() => { const s = new THREE.Shape([[-.3, .12], [-.18, 0], [.18, 0], [.3, .12], [.34, .7], [.2, .94], [0, 1], [-.2, .94], [-.34, .7]].map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .035, bevelThickness: .03, bevelSegments: 2, curveSegments: 4, steps: 1 }), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) - P.getX(i) ** 2 * .75); g.computeVertexNormals(); return g; })();
/** ağır levha: kurşun kalkan ve ağaç kabuğu için düzensiz kenarlı kalın parça */
const levha = () => LV ||= (() => { const g = new THREE.BoxGeometry(.62, 1, .13, 5, 7, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), k = 1 - Math.max(0, Math.abs(y) - .25) * .7; P.setXYZ(i, x * k + Math.sin(y * 13) * .03, y + .5 + Math.sin(x * 17) * .04, P.getZ(i) - x * x * .6 + Math.sin(x * 11 + y * 7) * .025); } g.computeVertexNormals(); return g; })();
// beceri: [parça, malzeme (g = ışıyan ruh), adet, boy, yarıçap, yükseklik, renk, eğim]
const SAV = {
  shroud: ['wraith', 'g', 4, .8, .78, .75, 0x5a7a5a], battlerage: ['chain', 'iron', 5, .85, .62, .6], manashield: [plaka, 'g', 5, 1.15, .88, .5, 0x4a80ff], 
  icearmor: ['shard', 'buz', 9, 1.05, .62, .5, 0, .42], bonearmor: ['rib', 'bone', 8, 1, .7, .5], holyaura: ['shield', 'gold', 3, 1.05, 1, .55], sanctuary: [plaka, 'g', 6, 1.15, .95, .3, 0xffd890], barkskin: [levha, 'bark', 6, .85, .7, .5],
  b_challenge: ['axe', 'iron', 4, 1.25, 1, .4], s_prismatic: [plaka, 'g', 6, 1.05, .9, .55, 0], pl_stench: ['wraith', 'g', 5, .7, .85, .5, 0x8a9a30], n_soulshield: ['skull', 'g', 5, .36, .85, 1.05, 0x5affa0], c_provoke: ['shield', 'bronze', 4, .92, .98, .6], c_divine: [plaka, 'g', 5, 1.25, .9, .5, 0xffc040],
  m_serenity: ['palm', 'g', 4, 1.15, .95, .5, 0xffd080], bk_arena: ['sword', 'iron', 6, 1.2, .95, .35], d_bear: ['claw', 'bone', 5, .95, .8, .5], al_ward: [levha, 'iron', 5, 1, .85, .45], crimson: null };
const SIS = { smokescreen: [0x55555c, 0x101014, .95], t_mist: [0xb8d0da, 0x6a8a98, .6] }; // bedeni saran gerçek duman/sis
const geo = p => typeof p === 'function' ? p() : p === 'shard' || p === 'wraith' || p === 'chain' ? geoOf(p) : artN(p);
/** beceri işlevi: arayüz ve gövde işareti aynı ayrımı kullanır */
export const ISLEV = { savunma: ['Savunma', '#8fb4d8'], guc: ['Güç', '#ff9440'], hiz: ['Hız', '#9adf8a'], can: ['Can', '#e04848'] };
export const islev = b => { const L = []; if (b) { if (b.armorPct || b.undying) L.push('savunma'); if (b.dmgPct || b.atkSpd) L.push('guc'); if (b.moveSpeed) L.push('hiz'); if (b.lifeSteal) L.push('can'); } return L; };
export const ozet = b => [b.undying && 'ölümsüz', b.armorPct && `+%${b.armorPct} zırh`, b.dmgPct && `+%${b.dmgPct} hasar`, b.atkSpd && `+%${b.atkSpd} saldırı hızı`, b.moveSpeed && `+%${b.moveSpeed} hız`, b.lifeSteal && `+%${b.lifeSteal} can çalma`].filter(Boolean);
const kemik = (E, ad) => (E._el30 ||= {})[ad] !== undefined ? E._el30[ad] : E._el30[ad] = E.mesh.getObjectByName(ad) || null;
/** f: { s beceri, t süre }. Kendi kahramanımızda süre sunucudaki gerçek kalan süredir (öldürdükçe uzayanlar doğru biter) */
export function aura30(g, f, E) {
  const sk = SKILLS[f.s]; if (!E || !sk?.buff) return; const b = sk.buff, L = islev(b), fx = g.fx, mine = f.id === g.myId, K = E.au30 ||= {}, s = size(E);
  if (mine) (g._au30 ||= {})[f.s] = f;
  if (K[f.s]) { K[f.s].son = Math.max(K[f.s].son, K[f.s].t + (f.t || b.dur)); K[f.s].vur = 1; return; }
  const P = new THREE.Group(), S = b.armorPct >= 40 || b.undying ? SAV[f.s] : null, col = sk.color || 0xffffff; let I = null, D = [];
  if (S) { const n = S[2]; I = inst(g, geo(S[0]), S[1] === 'g' ? matOf('g') : S[1] === 'buz' ? iceM() : S[1], n); I.castShadow = S[1] !== 'g'; for (let i = 0; i < n; i++) { D.push([i / n * 6.283, R(1.1, .9), R(.25), R(.12, -.12)]); if (S[1] === 'g') { S[6] ? C.setHex(S[6]) : C.setHSL(i / n, .6, .55); if (S[0] === plaka) C.multiplyScalar(.5); I.setColorAt(i, C); } /* katılarda renk yok: hazır gölgelendirici kullanılır, ilk basışta takılma olmaz */ } P.add(I); }
  let ac = 0, as = 0, aw = 0, ah = 0, son0 = E.hp, yan30 = 1;
  // güç: iki el süre boyunca yanar (gerçek alev şeridi); elin içindeki silah da onunla ışır
  if (b.dmgPct >= 12) for (const ad of ['hand_r', 'hand_l']) { const h = kemik(E, ad); if (h) gaz(fx, 'alev', E.x, 1.9, E.y, { s: .95 * s, w: .6 * s, d: 60, g: 1.25, at: () => { if (!yan30 || !alive(g, E)) return null; h.getWorldPosition(v); return [v.x, v.y - .1, v.z]; } }); }
  const e = add(g, P, 1e6, (q, k, dt) => {
    const sv = mine && g.me?.buffs, B = sv && sv.find(x => x[0] === f.s || x[0] === f.s + '_b'); if (B) { q.gor = 1; q.son = q.t + B[1]; } else if (sv && q.gor && q.son > q.t) q.son = q.t;
    if (!alive(g, E) || E.dead) { bit(q, 0); return; } const kal = q.son - q.t; if (kal <= -.35) { bit(q, 1); return; }
    P.position.copy(E.mesh.position); const gir = ease(q.t / .4), cik = kal < 0 ? 1 + kal / .35 : 1, yan = kal < 1.4 && kal > 0 ? .72 + .28 * Math.sin(kal * 16) : 1; q.vur = Math.max(0, (q.vur || 0) - dt * 4); if (E.hp < son0 - 2) q.vur = 1; son0 = E.hp;
    if (I) { D.forEach((d, i) => { const w = d[0] + q.t * (S[1] === 'g' ? .9 : .65), r = S[4] * s * (1 + (1 - gir) * 1.6 + (1 - cik) * 1.4 - q.vur * .16), y = (S[5] + d[3] + Math.sin(q.t * 1.7 + i * 2) * .035) * s * gir; O.position.set(Math.cos(w) * r, y * cik, Math.sin(w) * r); O.rotation.set((S[7] || 0) + (1 - gir) * 2 + (1 - cik) * 2.4, -w + Math.PI / 2, 0, 'YXZ'); O.scale.setScalar(Math.max(.001, S[3] * d[1] * s * gir * cik * yan * (Math.sin(w) > .3 ? .82 : 1))); /* kameraya yakın parça kahramanı örtmesin */ O.updateMatrix(); I.setMatrixAt(i, O.matrix); }); I.instanceMatrix.needsUpdate = true; }
    if (kal < 0) return; const x = E.x, z = E.y, m = (fx.mul || 1) * (mine ? 1 : .5); ac += dt; ah += dt;
    if (SIS[f.s] && (as += dt) > .028 / m) { as = 0; const Q = SIS[f.s], a = R(6.28), r = R(1.05, .35); fx.emit(x + Math.cos(a) * r, R(1.3, .1), z + Math.sin(a) * r, { n: 1, f: 2, blend: 'alpha', c: Q[0], c2: Q[1], vx: -Math.sin(a) * 1.1, vz: Math.cos(a) * 1.1, sp: .15, up: .35, life: R(1.3, .8), s: R(1.25, .8), a: Q[2], drag: .8 }); }
    if (L.includes('guc') && ac > .07 / m) { ac = 0; for (const ad of ['hand_r', 'hand_l']) { const h = kemik(E, ad); if (h) h.getWorldPosition(v); else v.set(x + R(.3, -.3), .9 * s, z + R(.3, -.3)); fx.emit(v.x + R(.08, -.08), v.y, v.z + R(.08, -.08), { n: 1, f: 6, c: 0xffd890, c2: b.dmgPct ? col : 0xffa040, sp: .25, up: R(1.7, .9), life: R(.7, .4), s: R(.24, .13), drag: 1 }); } fx.emit(x + R(.35, -.35), R(.5), z + R(.35, -.35), { n: 1, f: 6, c: 0xffb060, c2: 0xc03a08, sp: .2, up: R(2.6, 1.6), life: .8, s: .12, drag: .6 }); }
    if (L.includes('hiz') && ah > .06 / m) { ah = 0; const V = Math.hypot(x - (q.px ?? x), z - (q.pz ?? z)) / Math.max(.02, dt); if (V > 2) { const a = Math.atan2(z - q.pz, x - q.px); fx.emit(x - Math.cos(a) * .5 + R(.3, -.3), R(1.3, .2), z - Math.sin(a) * .5 + R(.3, -.3), { n: 1, f: 0, c: 0xdfeef0, c2: 0x8fb8b0, vx: -Math.cos(a) * 3, vz: -Math.sin(a) * 3, sp: .1, up: .1, life: .32, s: .1, drag: 1.5 }); } }
    q.px = x; q.pz = z; aw += dt; if (L.includes('can') && aw > .16 / m) { aw = 0; const a = R(6.28), r = R(1.7, 1.1); fx.emit(x + Math.cos(a) * r, R(1.2, .3), z + Math.sin(a) * r, { n: 1, f: 0, blend: 'alpha', c: 0x9a0a0a, c2: 0x500404, vx: -Math.cos(a) * r * 2.1, vz: -Math.sin(a) * r * 2.1, sp: .05, up: .4, life: .45, s: .13, drag: 0 }); }
  }, () => I && I.dispose());
  const bit = (q, normal) => { q.t = 1e9; yan30 = 0; delete K[f.s]; if (mine && normal && g._au30) delete g._au30[f.s]; /* beden bölge değişince silindiyse kayıt kalır */ if (!normal) return; if (I) fx.emit(E.x, .8 * s, E.y, { n: 10, f: 2, blend: 'alpha', c: S[1] === 'g' ? col : 0x5a4a3a, sp: 2.2, up: 1.4, life: .6, s: .14, grav: -8 }); if (mine) g.sound.play(b.armorPct >= 40 ? 'k_shatter' : 'k_steam', E.x, E.y, .4); };
  e.son = f.t || b.dur; K[f.s] = e;
}
/** bölge değişince beden yeniden kurulur: süresi bitmemiş işaretler (kalan süre sunucudan) yeni bedene geri gelir */
export function auraGeri(g) { const E = g._au30 && g.ents.get(g.myId), B = g.me?.buffs; if (!E || !E.mesh || E.dying || !B) return; const K = E.au30 ||= {}; for (const k in g._au30) { const b = B.find(x => x[0] === k || x[0] === k + '_b'); if (!b) continue; if (!K[k] && b[1] > .3) aura30(g, { ...g._au30[k], t: b[1] }, E); } }
