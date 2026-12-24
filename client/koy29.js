// v29.2 köy parçaları: düz kutu yerine tek tek dizilmiş kiremit/saz sırası, taş taş örülmüş kuyu, yıpranmış ilan kâğıdı. K = village.js Kit
import * as THREE from 'three';

/** çatı yüzüne üst üste binen sıralar. s yön (-1/1), an eğim, L eğim boyu, D uzunluk; saz: kalın ve lif lif uçlu */
export function sira(K, s, cx, cy, cz, L, D, an, saz, mat = 'roof', bos = .05) {
  const R = K.rnd, adim = saz ? .62 : .4, gen = saz ? .5 : .34, nr = Math.max(2, Math.round(L / adim)), nc = Math.max(3, Math.round(D / gen)), ca = Math.cos(an), sa = Math.sin(an);
  for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) { if (R() < bos && r) continue; const len = L / nr * (1.32 + R() * (saz ? .3 : .16)), u = -L / 2 + (r + .5) * L / nr + (R() - .3) * .07, t = saz ? .13 + R() * .07 : .035 + R() * .02, yk = (saz ? .11 : .07) + R() * .02, w = D / nc;
    K.box(mat, len, t, w * (saz ? 1.06 : .9 + R() * .07), cx + s * (u * ca + yk * sa), cy - u * sa + yk * ca, cz - D / 2 + (c + .5 + (r % 2 ? .18 : -.18)) * w, (R() - .5) * .05, (R() - .5) * (saz ? .1 : .07), -s * (an - (saz ? .1 : .075) + (R() - .5) * .035), .3); }
}

/** taş kuyu: şaşırtmalı dört sıra taş, kapak taşları, çıkrık, ip ve kova */
export function kuyu(K) {
  const R = K.rnd, y0 = .1; for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) { const b = (k + (r % 2) * .5) / 11 * 6.283, q = .84 + (R() - .5) * .05 + (3 - r) * .018; K.box('stone', .44 + R() * .07, .185 + R() * .02, .25 + R() * .05, Math.cos(b) * q, y0 + r * .195, Math.sin(b) * q, (R() - .5) * .07, -b + 1.571 + (R() - .5) * .09, (R() - .5) * .06); }
  for (let k = 0; k < 9; k++) { const b = (k + .3) / 9 * 6.283; K.box('stone', .56 + R() * .07, .13, .4 + R() * .05, Math.cos(b) * .85, .86 + R() * .02, Math.sin(b) * .85, (R() - .5) * .06, -b + 1.571, (R() - .5) * .05); }
  for (let k = 0; k < 7; k++) { const b = R() * 6.283, q = 1.15 + R() * .35; K.box('stone', .16 + R() * .2, .1 + R() * .1, .14 + R() * .16, Math.cos(b) * q, .05, Math.sin(b) * q, R() * .5, R() * 6, R() * .5); }
  K.cyl('dark', .7, .7, .04, 14, 0, .5, 0);
  for (const x of [-1, 1]) { K.box('wood', .15, 2.25, .15, x * .86, 1.12, 0, .02, 0, x * .025); K.box('wood', .1, .72, .09, x * .78, 2.02, .27, -.75); K.box('wood', .1, .72, .09, x * .78, 2.02, -.27, .75); }
  K.box('wood', 2.1, .13, .13, 0, 2.24, 0, 0, 0, .015); K.cyl('wood', .085, .085, 1.62, 8, 0, 1.62, 0, 0, 0, Math.PI / 2); K.cyl('cloth2', .115, .115, .5, 9, 0, 1.62, 0, 0, 0, Math.PI / 2);
  K.cyl('dark', .02, .02, .34, 5, 1.04, 1.52, 0, 0, 0, .5); K.cyl('dark', .02, .02, .2, 5, 1.2, 1.38, 0, 0, 0, Math.PI / 2); K.cyl('cloth2', .017, .017, .58, 5, .1, 1.32, .1); K.cyl('wood', .17, .13, .28, 9, .1, .97, .1, .05, 0, .12); K.cyl('dark', .175, .165, .03, 9, .1, 1.04, .1, .05, 0, .12);
  const an = .62; for (const s of [-1, 1]) { K.box('roof', 1.1, .05, 1.9, s * .44, 2.52, 0, 0, 0, -s * an, .3); sira(K, s, s * .46, 2.54, 0, 1.2, 2, an, false, 'roof', .07); } K.cyl('wood', .06, .06, 2.1, 6, 0, 2.93, 0, Math.PI / 2);
}

let KT = null; /* dört kâğıt: yırtık kenar, solmuş mürekkep, mum mühür */
export function kagitTex() {
  if (KT) return KT; const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); let s = 71; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 4; i++) { const X = i % 2 * 256, Y = (i >> 1) * 256; g.save(); g.beginPath(); for (let k = 0; k <= 60; k++) { const t = k / 15, e = Math.floor(t) % 4, f = t % 1, j = 9 + R() * 7 + (R() < .07 ? 15 : 0), P = [[f * 256, j], [256 - j, f * 256], [256 - f * 256, 256 - j], [j, 256 - f * 256]][e]; g[k ? 'lineTo' : 'moveTo'](X + Math.max(6, Math.min(250, P[0])), Y + Math.max(6, Math.min(250, P[1]))); } g.closePath(); g.clip();
    g.fillStyle = ['#8d7a55', '#7f6c4a', '#95835f', '#76654a'][i]; g.fillRect(X, Y, 256, 256); for (let k = 0; k < 26; k++) { const a = X + R() * 256, b = Y + R() * 256, r = 18 + R() * 60, q = g.createRadialGradient(a, b, r * .3, a, b, r); q.addColorStop(0, `rgba(48,32,14,${.05 + R() * .13})`); q.addColorStop(1, 'rgba(48,32,14,0)'); g.fillStyle = q; g.fillRect(X, Y, 256, 256); }
    g.strokeStyle = 'rgba(26,16,9,.78)'; g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(X + 60, Y + 38); g.lineTo(X + 196, Y + 36); g.stroke();
    if (i === 1 || i === 2) { g.lineWidth = 4; g.beginPath(); g.arc(X + 128, Y + 92, 30, 0, 7); g.moveTo(X + 98, Y + 76); g.lineTo(X + 84, Y + 46); g.lineTo(X + 112, Y + 66); g.moveTo(X + 158, Y + 76); g.lineTo(X + 172, Y + 46); g.lineTo(X + 144, Y + 66); g.moveTo(X + 114, Y + 90); g.lineTo(X + 122, Y + 95); g.moveTo(X + 142, Y + 90); g.lineTo(X + 134, Y + 95); g.moveTo(X + 114, Y + 109); g.lineTo(X + 142, Y + 107); g.stroke(); }
    g.lineWidth = 2.4; for (let l = i === 1 || i === 2 ? 5 : 0; l < 9; l++) { let x = X + 34; const y = Y + 62 + l * 18; while (x < X + 208 - R() * 40) { const w = 8 + R() * 22; g.beginPath(); g.moveTo(x, y); for (let k = 1; k < 5; k++) g.lineTo(x + w * k / 4, y + (R() - .5) * 8); g.stroke(); x += w + 6; } }
    if (i % 3 === 0) { g.fillStyle = '#5a1410'; g.beginPath(); g.arc(X + 196, Y + 214, 16, 0, 7); g.fill(); g.fillStyle = '#3a0c0a'; g.beginPath(); g.arc(X + 196, Y + 214, 9, 0, 7); g.fill(); } g.restore(); }
  KT = new THREE.CanvasTexture(c); KT.colorSpace = THREE.SRGBColorSpace; KT.anisotropy = 4; KT.userData.keep = 1; return KT;
}

/** ilan tahtası gövdesi */
export function ilan(K) {
  const R = K.rnd; for (const x of [-1, 1]) { K.box('wood', .17, 2.6, .17, x * 1.07, 1.28, 0, 0, 0, x * .022); K.box('wood', .11, .95, .1, x * 1.04, .42, -.28, .62); for (let k = 0; k < 3; k++) K.box('stone', .2 + R() * .13, .16, .2 + R() * .1, x * (1.02 + R() * .2), .05, (k - 1) * .2, R() * .3, R() * 5, R() * .3); }
  for (let i = 0; i < 6; i++) { const w = 2.02 + R() * .22; K.box('board', w, .2 + R() * .025, .045 + R() * .02, (R() - .5) * .1, .86 + i * .235, .01 + R() * .015, (R() - .5) * .04, 0, (R() - .5) * .022); for (const x of [-.98, .98]) K.cyl('dark', .016, .016, .02, 5, x, .86 + i * .235, .055, Math.PI / 2); }
  K.box('wood', 2.45, .12, .13, 0, 2.36, 0, 0, 0, -.012); K.box('wood', 2.3, .1, .1, 0, .7, .02);
  const an = .56; for (const s of [-1, 1]) { K.M = new THREE.Matrix4().makeRotationY(Math.PI / 2); K.box('roof', .56, .04, 2.6, s * .22, 2.56, 0, 0, 0, -s * an, .3); sira(K, s, s * .24, 2.56, 0, .64, 2.75, an, false, 'roof', .06); } K.M = new THREE.Matrix4(); K.cyl('wood', .05, .05, 2.8, 6, 0, 2.76, 0, 0, 0, Math.PI / 2);
  /* kâğıtlar: her biri başka eğik, alt köşesi kıvrık, çivili */
  for (let i = 0; i < 7; i++) { const w = .36 + R() * .1, h = w * (1.15 + R() * .2), g = new THREE.PlaneGeometry(w, h, 4, 5), P = g.attributes.position, U = g.attributes.uv, q = i * 3 % 4, yon = R() < .5 ? -1 : 1, kv = .05 + R() * .1; for (let j = 0; j < P.count; j++) { const x = P.getX(j) / w * yon + .5, y = .5 - P.getY(j) / h, e = Math.max(0, x * .55 + y * .75 - .55); P.setZ(j, e * e * kv * 9 + Math.sin(y * 5 + i) * .006); P.setY(j, P.getY(j) + e * e * .12); U.setXY(j, (U.getX(j) + q % 2) / 2, (U.getY(j) + (q >> 1)) / 2); } g.computeVertexNormals();
    const X = -.8 + (i % 4) * .52 + (i > 3 ? .24 : 0) + (R() - .5) * .08, Y = i > 3 ? 1.2 + R() * .08 : 1.8 + (R() - .5) * .1; K.put('pap', g, K.mat(X, Y, .062 + i * .004, 0, 0, (R() - .5) * .3)); K.cyl('dark', .014, .014, .03, 5, X, Y + h * .42, .08, Math.PI / 2); }
}

/** tarikat taşı: kabaca yontulmuş, bir yanı kırık dikili taş; oyulmuş halka ve çentikler kor gibi yanar. Döndürdüğü: [taş, oyuk] geometrileri */
export function dikit(R) {
  const g = new THREE.CylinderGeometry(.3, .46, 2.1, 9, 11).toNonIndexed(), P = g.attributes.position, h = (x, y, z) => { const s = Math.sin(x * 12.7 + y * 31.1 + z * 7.3) * 43758.5; return s - Math.floor(s); }, k = R() * 9;
  const boz = (x, y, z) => { const a = Math.atan2(z, x), r = Math.hypot(x, z), t = (y + 1.05) / 2.1, f = 1 + .13 * Math.sin(a * 2 + k + y * 1.3) + .07 * Math.sin(a * 5 - y * 4 + k) + (h(Math.round(a * 9), Math.round(y * 9), k) - .5) * .1, on = Math.max(0, Math.cos(a - 1.571)); return [Math.cos(a) * r * f * (1 - .12 * on), y + (t > .9 ? Math.cos(a - .6 - k) * .24 * (r > .05 ? 1 : 0) - .04 : 0) + 1.02, Math.min(Math.sin(a) * r * f, r * (.86 + .02 * h(1, y * 5 | 0, k)))]; };
  for (let i = 0; i < P.count; i++) P.setXYZ(i, ...boz(P.getX(i), P.getY(i), P.getZ(i))); g.computeVertexNormals(); const U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * 1.3, U.getY(i));
  const o = [], yuz = y => .4 - y * .055; const T = (geo, x, y, rz = 0) => { geo.rotateZ(rz); geo.rotateX(-.06); geo.translate(x, y, yuz(y)); o.push(geo.toNonIndexed()); };
  T(new THREE.TorusGeometry(.15, .013, 4, 22, 5.2), 0, 1.38, .9); T(new THREE.BoxGeometry(.02, .5, .02), 0, 1.02); for (const [x, y, z] of [[-.07, .95, .8], [.07, 1.05, -.8], [-.06, .74, .5], [.05, .66, -1.1]]) T(new THREE.BoxGeometry(.018, .16, .02), x, y, z); return [g, o];
}
