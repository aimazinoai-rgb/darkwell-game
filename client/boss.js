// v25 boss siluetleri: her bossa kendi boynuzu, tacı, silahı, zırhı ve damar ışıması (kendi üretimimiz geometri; malzeme ve geometri bellekte tek kopya)
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), G = {}, geo = (k, f) => G[k] ||= f();
let MT = null; function mats(A, shade) {
  if (MT) return MT; const H = A.H.m.mats, c = (n, col, o = {}) => { const m = H[n].clone(); m.color.set(col); Object.assign(m, o); m.vertexColors = false; return shade(m, { bump: .6, scale: 3 }); };
  return MT = { bone: c('Bone', 0xb09c7c), horn: c('Bone', 0x3c3028, { roughness: .55 }), steel: c('Steel', 0x8c867e), dark: c('Steel', 0x4a4644), gold: c('Steel', 0x9a7038), skin: c('Leather', 0x5a2a20), cap: c('Leather', 0x5c2620, { roughness: .45 }), stem: c('Leather', 0x9c8c70),
    ice: shade(new THREE.MeshStandardMaterial({ color: 0x7fa8c8, roughness: .12, metalness: .15, transparent: true, opacity: .88, flatShading: true, emissive: 0x0c2a4a })), ember: new THREE.MeshBasicMaterial({ color: 0xff5a14 }) };
}
/** kıvrık, boğumlu boynuz: kökten uca incelir */
function horn(pts, r, ridge = .12, seg = 26, rad = 9) {
  const cv = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), g = new THREE.TubeGeometry(cv, seg, r, rad), P = g.attributes.position, c = V(0, 0, 0);
  for (let i = 0; i <= seg; i++) { const t = i / seg; cv.getPointAt(t, c); const k = (1 - t) ** .8 * (1 + ridge * Math.sin(t * 46)) + .01; for (let j = 0; j <= rad; j++) { const q = i * (rad + 1) + j; P.setXYZ(q, c.x + (P.getX(q) - c.x) * k, c.y + (P.getY(q) - c.y) * k, c.z + (P.getZ(q) - c.z) * k); } }
  g.computeVertexNormals(); return g;
}
const mir = g => { const c = g.clone(); c.scale(-1, 1, 1); const i = c.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } c.computeVertexNormals(); return c; }, both = g => mergeGeometries([g, mir(g)]);
const blade = (shape, d, b = .012) => { const s = new THREE.Shape(shape.map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b * 1.6, bevelSegments: 1, steps: 1 }); g.translate(0, 0, -d / 2); return g; };
const crown = (n, r, h, tilt, irr = .35) => { const L = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = h * (1 - irr + irr * (i % 2 ? .4 : 1) + Math.abs(Math.cos(a / 2)) * irr), q = horn([[0, 0, 0], [0, k * .5, tilt * .35], [0, k, tilt]], r * .2, .05, 8, 6); q.rotateY(Math.PI / 2 - a); q.translate(Math.cos(a) * r, 0, Math.sin(a) * r); L.push(q); } const ring = new THREE.TorusGeometry(r, r * .13, 6, 24).rotateX(Math.PI / 2); return mergeGeometries([...L, ring]); };
const plate = (r, sp, n = 3) => { const L = []; for (let i = 0; i < 3; i++) { const q = new THREE.SphereGeometry(r * (1 - i * .1), 14, 6, 0, 6.283, 0, 1.15).scale(1, .72, 1.1); q.translate(i * r * .28, -i * r * .3, 0); L.push(q); } for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .6, q = horn([[0, r * .5, 0], [r * .5, r * .5 + sp * .5, 0], [r * .75, r * .5 + sp, 0]], r * .2, .1, 10, 7); q.rotateY(a); q.translate(0, 0, a * r * .5); L.push(q); } return mergeGeometries(L.map(q => q.index ? q : mergeVertices(q))); };
const chain = (a, b, sag, n = 13) => { const L = []; for (let i = 0; i < n; i++) { const t = i / (n - 1), q = new THREE.TorusGeometry(.045, .013, 5, 8).scale(1, 1.5, 1); if (i % 2) q.rotateY(1.57); const dx = b[0] - a[0], dy = b[1] - a[1] - sag * 4 * (1 - 2 * t); q.rotateZ(Math.atan2(dy, dx) - 1.57); q.translate(a[0] + dx * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t); L.push(q); } return mergeGeometries(L); };
const fungus = seed => { let s = seed; const R = () => (s = s * 16807 % 2147483647) / 2147483647, C = [], S = []; for (let i = 0; i < 9; i++) { const h = .1 + R() * .3, r = .06 + R() * .15, x = (R() - .5) * .55, z = (R() - .5) * .45, cap = new THREE.LatheGeometry([[0, .5], [.45, .44], [.85, .22], [1, 0], [.9, -.06], [.3, .02], [.12, .02]].map(p => new THREE.Vector2(p[0] * r, p[1] * r)), 12); cap.rotateX((R() - .5) * .7); cap.rotateZ(-x * 1.1); cap.translate(x * 1.25, h, z * 1.2); C.push(cap); const st = new THREE.CylinderGeometry(r * .13, r * .22, h, 6); st.translate(x * 1.1, h / 2, z * 1.1); S.push(st); } return [mergeGeometries(C), mergeGeometries(S)]; };
/** tür → parçalar: [kemik adı düzenli ifadesi, geometri anahtarı, üretici, malzeme, konum(wrap uzayı, kemiğe göre), dönüş, ölçek] */
const KIT = {
  azgarath: { vein: 0xff4a0c, p: [
    ['^head$', 'azH', () => both(horn([[.1, .1, 0], [.42, .16, -.05], [.72, .5, .02], [.62, .98, .16], [.4, 1.2, .3]], .105, .14)), 'horn', [0, .1, 0]],
    ['^upperarmleft$', 'azP', () => plate(.27, .42), 'dark', [.03, .08, 0]], ['^upperarmright$', 'azPm', () => mir(plate(.27, .42)), 'dark', [-.03, .08, 0]],
    ['^head$', 'azB', () => { const L = []; for (let i = 0; i < 5; i++) { const q = horn([[0, 0, 0], [0, .22, -.2], [0, .3, -.44 + i * .03]], .075 - i * .007, .1, 9, 7); q.translate(0, -i * .2, -.2 - i * .035); L.push(q); } return mergeGeometries(L); }, 'horn', [0, 0, -.05]]] },
  frostking: { vein: 0x2a86ff, p: [['^head$', 'frC', () => crown(9, .24, .62, .12).toNonIndexed(), 'ice', [0, .16, 0]], ['^shoulderl$', 'frS', () => mergeGeometries([0, 1, 2, 3].map(i => horn([[0, 0, 0], [.16, .3, 0], [.3 + i * .06, .72 - i * .13, 0]], .1 - i * .012, 0, 6, 5).rotateY((i - 1.5) * .55))), 'ice', [.1, .16, 0]], ['^shoulderr$', 'frSm', () => mir(mergeGeometries([0, 1, 2, 3].map(i => horn([[0, 0, 0], [.16, .3, 0], [.3 + i * .06, .72 - i * .13, 0]], .1 - i * .012, 0, 6, 5).rotateY((i - 1.5) * .55)))), 'ice', [-.1, .16, 0]]] },
  bonequeen: { vein: 0x7a40c0, p: [
    ['^head$', 'bqH', () => { const L = []; for (let i = -6; i <= 6; i++) { const a = i * .235, l = .95 - Math.abs(i) * .045 - (i % 2 ? .22 : 0), q = horn([[0, .12, 0], [.05 * Math.sign(i), l * .55, -.1], [0, l, .04]], .036, .1, 12, 6); q.rotateZ(-a); L.push(q); } return mergeGeometries(L); }, 'bone', [0, .05, -.14]],
    ['^upper_arml$', 'bqS', () => mergeGeometries([0, 1, 2].map(i => horn([[0, 0, 0], [.2, .2 + i * .06, 0], [.26, .56 - i * .1, 0]], .05, .1, 10, 6).rotateY((i - 1) * .6))), 'bone', [.02, .06, 0]], ['^upper_armr$', 'bqSm', () => mir(mergeGeometries([0, 1, 2].map(i => horn([[0, 0, 0], [.2, .2 + i * .06, 0], [.26, .56 - i * .1, 0]], .05, .1, 10, 6).rotateY((i - 1) * .6)))), 'bone', [-.02, .06, 0]]] },
  butcher: { blood: 1, p: [
    ['^handr$', 'buC', () => blade([[-.05, 0], [.3, -.03], [.36, .1], [.38, .72], [.3, .82], [-.04, .78], [-.08, .3]], .035), 'steel', [-.02, .22, .12], [1.25, 0, 0]], ['^handr$', 'buG', () => new THREE.CylinderGeometry(.038, .045, .5, 8), 'skin', [0, .02, .04], [1.25, 0, 0]],
    ['^handl$', 'buK', () => mergeGeometries([horn([[0, .1, 0], [0, -.2, 0], [.02, -.46, .04], [.02, -.56, .24], [.02, -.36, .4]], .045, 0, 20, 7), chain([0, .1, 0], [-.1, .75, -.1], .06, 9)]), 'steel', [0, -.02, .05]],
    ['^shoulderl$', 'buP', () => plate(.3, .3), 'dark', [.28, .12, 0]], ['^shoulderl$', 'buN', () => chain([-.28, .1, .28], [.34, -.05, .3], .14, 15), 'steel', [-.12, -.05, .1]]] },
  mushking: { vein: 0x8aa818, p: [['^shoulder_l$', 'mk1', () => fungus(11), 'fung', [.05, .05, 0], [0, 0, -.5], .6], ['^shoulder_r$', 'mk2', () => fungus(29), 'fung', [-.05, .05, 0], [0, 0, .5], .6], ['^head$', 'mk3', () => fungus(53), 'fung', [0, .08, -.05], null, .55], ['^spine2$', 'mk4', () => fungus(97), 'fung', [0, .05, -.2], [-1.2, 0, 0], .8]] },
  ashdragon: { vein: 0xff4a08, p: [['^jaw_upper$', 'drH', () => both(horn([[.05, 0, 0], [.16, .14, -.2], [.2, .34, -.5], [.12, .46, -.72]], .055, .14)), 'horn', [0, .06, -.08]]] },
  raidboss: { vein: 0xb00c28, p: [['^head$', 'rbC', () => crown(11, .3, .7, -.18), 'dark', [0, .1, -.1]]] },
  lichlord: { vein: 0x3aa060, p: [['^head$', 'llH', () => both(mergeGeometries([horn([[.06, .05, 0], [.22, .3, -.05], [.38, .52, .06], [.34, .86, .14]], .04, .1), horn([[.22, .3, -.05], [.42, .34, .05], [.56, .52, .1]], .026, .1, 12, 6), horn([[.36, .55, .06], [.52, .68, .1], [.56, .86, .06]], .022, .1, 12, 6)])), 'bone', [0, .1, 0]]] },
  ashking: { vein: 0xff5a10, only: /Steel|trim/, p: [['^head$', 'akC', () => crown(9, .15, .27, .04), 'gold', [0, .2, 0]]] }, warlord: { p: [['^head$', 'wlC', () => both(horn([[.08, .05, 0], [.3, .02, .05], [.42, .22, .16], [.36, .42, .3]], .055, .12)), 'horn', [0, .12, 0]]] },
};
export const bossVein = type => KIT[type] && KIT[type].vein;
export function dressBoss(type, wrap, A, shade) {
  const K = KIT[type]; if (!K || !A.H.m) return wrap; const M = mats(A, shade), u = wrap.userData, bones = []; u.root.traverse(o => { if (o.isBone) bones.push(o); }); wrap.updateMatrixWorld(true); const inv = wrap.matrixWorld.clone().invert(), p = V(0, 0, 0);
  for (const [re, key, make, mat, at, rot, sc] of K.p) { const r = new RegExp(re, 'i'), b = bones.find(o => r.test(o.name)); if (!b) continue; const g = geo(key, make), list = mat === 'fung' ? [[g[0], M.cap], [g[1], M.stem]] : [[g, M[mat]]], h = new THREE.Group();
    for (const [ge, m] of list) { const o = new THREE.Mesh(ge, m); o.castShadow = true; o.userData.shared = o.userData.forged = 1; h.add(o); }
    p.setFromMatrixPosition(b.matrixWorld).applyMatrix4(inv); h.position.set(p.x + at[0], p.y + at[1], p.z + at[2]); if (rot) h.rotation.set(...rot); if (sc) h.scale.setScalar(sc); wrap.add(h); h.updateMatrixWorld(true); b.attach(h); }
  return wrap;
}
