// Demirci: her eşya tabanı için kademe (eşya seviyesi) ve stil (eşya kimliği) ile değişen, PBR malzemeli, prosedürel silah/miğfer/takı modelleri.
// Model +Y boyunca uzanır, kabza (tutma noktası) orijindedir. İkon, yerdeki ganimet ve karakterin elindeki silah aynı modeli kullanır.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { charShade } from './assets.js';

const RCOL = [0xc8c8c8, 0x6a9cff, 0xffd84a, 0xff8a1e, 0xc07a3a];
const cache = new Map();
let SCR = null;
function scratchTex() { // metal için ince çizik/leke pürüz haritası (gerçekçi yansıma kırılması)
  if (SCR) return SCR; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, 256, 256); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i++) { const v = 90 + r() * 90 | 0; g.strokeStyle = `rgba(${v},${v},${v},${.25 + r() * .4})`; g.lineWidth = .5 + r(); g.beginPath(); const x = r() * 256, y = r() * 256, a = r() * 6.28, l = 4 + r() * 30; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  for (let i = 0; i < 60; i++) { const v = 40 + r() * 160 | 0; g.fillStyle = `rgba(${v},${v},${v},.18)`; g.beginPath(); g.arc(r() * 256, r() * 256, 4 + r() * 22, 0, 6.28); g.fill(); }
  SCR = new THREE.CanvasTexture(c); SCR.wrapS = SCR.wrapT = THREE.RepeatWrapping; return SCR;
}
let WRAP = null;
function wrapTex() { // deri sargı (çapraz bant)
  if (WRAP) return WRAP; const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 256); for (let y = -64; y < 320; y += 18) { g.fillStyle = '#b8b8b8'; g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 14); g.lineTo(64, y + 17); g.lineTo(0, y + 3); g.fill(); g.fillStyle = '#5a5a5a'; g.fillRect(0, y + 1, 64, 1); }
  WRAP = new THREE.CanvasTexture(c); WRAP.colorSpace = THREE.SRGBColorSpace; WRAP.wrapS = WRAP.wrapT = THREE.RepeatWrapping; WRAP.repeat.set(1, 3); return WRAP;
}
let HM = null; /** v25: zırhla aynı gerçek dokular (dövme çelik, deri, kemik) silahlarda da kullanılır */
export function setForgeMats(m) { HM = m; cache.clear(); }
const TX = {}; function tx(m, k, rx, ry) { const t = HM && HM[m] && HM[m][k]; if (!t) return null; const id = m + k + rx + '_' + ry; if (!TX[id]) { const c = TX[id] = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); c.needsUpdate = true; } return TX[id]; }
function mats(tier, rar, st) {
  const k = 'm' + tier + '_' + rar + '_' + st; if (cache.has(k)) return cache.get(k);
  const rough = scratchTex(), P = (src, col, met, ro, rx, ry, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: col, metalness: met, roughness: ro, map: tx(src, 'map', rx, ry), normalMap: tx(src, 'normalMap', rx, ry), roughnessMap: tx(src, 'roughnessMap', rx, ry) || (met > .5 ? rough : null) }, o)), S = (c, r) => P('Steel', new THREE.Color(c).multiplyScalar(HM ? 2.1 : 1), 1, r, 3, 3);
  const blade = [S(0x7a746a, 1.1), S(0xa8aab0, .95), S(0xc4c8d0, .8), S(0x7c8290, .8), S(0x5c5260, .72)][tier];
  const trim = [S(0x5a4634, 1.1), S(0x7a6c5c, 1), S(0x9a7838, .85), S(0xb48c38, .75), S(0xc4a058, .65)][tier];
  const gc = st % 2 ? (tier >= 3 ? 0xa01810 : 0x2a5a8a) : (tier >= 3 ? 0x5a2890 : 0x2a7048), gemc = rar >= 1 ? [0, 0x3a5a9a, 0xb08828, 0xb8521a, 0x9a6a38][rar] : gc;
  const o = {
    blade, trim, dark: S(0x3c3836, 1),
    grip: P('Leather', new THREE.Color([0x8a5a3a, 0x6a4430, 0x543424, 0x40282c, 0x34221a][tier]).multiplyScalar(1.6), 0, 1, 1, 3),
    wood: P('Leather', new THREE.Color([0x8a6848, 0x78543a, 0x644230, 0x543a28, 0x40302a][tier]).multiplyScalar(1.2), 0, 1.2, 1, 6),
    bone: P('Bone', 0xffffff, 0, 1, 1, 2), gem: new THREE.MeshStandardMaterial({ color: gemc, metalness: .1, roughness: .12, emissive: gemc, emissiveIntensity: .25 + tier * .1 }),
    rune: new THREE.MeshBasicMaterial({ color: rar >= 3 ? 0xc8601c : gc, transparent: true, opacity: .55 }),
  };
  cache.set(k, o); return o;
}
function rng(seed) { let s = (seed >>> 0) || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const lathe = (pts, m, seg = 20) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), m);
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
function at(o, x, y, z, rx = 0, ry = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; }
/** İki kenar profili L(t), R(t) ve merkez çizgisi C(t) ile pahlı (iki yüzü sivri) bıçak */
function bladeGeo(len, wid, thick, L, Rr, C = () => 0, n = 40) {
  const s = new THREE.Shape(); s.moveTo(C(0) + Rr(0) * wid, 0);
  for (let i = 1; i <= n; i++) { const t = i / n; s.lineTo(C(t) + Rr(t) * wid, t * len); }
  for (let i = n; i >= 0; i--) { const t = i / n; s.lineTo(C(t) - L(t) * wid, t * len); }
  const g = new THREE.ExtrudeGeometry(s, { depth: thick * .15, bevelEnabled: true, bevelThickness: thick, bevelSize: Math.min(wid * .35, .02), bevelSegments: 2, steps: 1, curveSegments: 4 });
  g.translate(0, 0, -thick * .075); g.computeVertexNormals(); return g;
}
const tip = (t, a = .8) => t < a ? 1 : Math.max(0, 1 - (t - a) / (1 - a)) ** .8;
function grip(g, M, len, r, tier, st) {
  g.add(lathe([[0, -len * .5], [r, -len * .5], [r * 1.08, 0], [r, len * .5], [0, len * .5]], M.grip, 14));
  const pom = st % 3; // kabza topuzu
  if (pom === 0) { const p = new THREE.Mesh(new THREE.SphereGeometry(r * 2, 16, 12), M.trim); p.position.y = -len * .5 - r * 1.6; g.add(p); }
  else if (pom === 1) g.add(lathe([[0, -len * .5 - r * 3.6], [r * 1.1, -len * .5 - r * 3.2], [r * 2.4, -len * .5 - r * 1.6], [r * 1.2, -len * .5], [0, -len * .5]], M.trim, 8));
  else { g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(r * 2.2, r * 2.2, r * 1.4, 18), M.trim), 0, -len * .5 - r * .8, 0, Math.PI / 2)); }
  if (tier >= 2) { const gm = new THREE.Mesh(new THREE.OctahedronGeometry(r * 1.1, 1), M.gem); gm.position.set(0, -len * .5 - r * (pom === 1 ? 2.2 : .9), r * (pom === 2 ? 1 : 1.6)); g.add(gm); }
}
function guard(g, M, wid, tier, st, y = 0) {
  const k = (st + tier) % 4, w = wid * (2.6 + tier * .25);
  if (k === 0) g.add(at(box(w, .035, .05, M.trim), 0, y, 0));
  else if (k === 1) { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-w / 2, y + .07, 0), new THREE.Vector3(-w / 4, y, 0), new THREE.Vector3(w / 4, y, 0), new THREE.Vector3(w / 2, y + .07, 0)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 24, .018, 8), M.trim)); for (const sx of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.SphereGeometry(.028, 10, 8), M.trim), sx * w / 2, y + .07, 0)); }
  else if (k === 2) { for (const sx of [-1, 1]) { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(w * .25, .02, w * .5, .1); s.lineTo(w * .45, -.01); s.quadraticCurveTo(w * .2, -.04, 0, -.03); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelThickness: .008, bevelSize: .006, bevelSegments: 1 }), M.trim); m.scale.x = sx; m.position.set(0, y, -.015); g.add(m); } }
  else { g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(wid * 1.5, wid * 1.5, .03, 6), M.trim), 0, y, 0)); for (const sx of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.ConeGeometry(.018, w * .45, 6), M.dark), sx * w * .35, y, 0, 0, 0, -sx * Math.PI / 2)); }
  if (tier >= 3) g.add(at(new THREE.Mesh(new THREE.OctahedronGeometry(.03, 1), M.gem), 0, y, .035));
}
function runes(g, M, len, y0, wid, n) { for (let i = 0; i < n; i++) for (const z of [1, -1]) g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(wid * .25, len * .05), M.rune), 0, y0 + len * (.12 + i * .1), z * .0105, 0, z < 0 ? Math.PI : 0)); }

const B = {
  'Kılıç'(g, M, t, st, r) {
    const P = [[x => 1, x => 1, () => 0, .82], [x => .85 + .3 * Math.sin(Math.PI * x * .9), x => .85 + .3 * Math.sin(Math.PI * x * .9), () => 0, .86], [x => 1.25 - .3 * x, x => 1.25 - .3 * x, () => 0, .88], [x => 1 + .16 * Math.sin(x * 26) * (1 - x), x => 1 + .16 * Math.sin(x * 26 + 3.1) * (1 - x), () => 0, .85], [x => .8, x => .8 + .7 * x, x => x * x * .08, .8]][(st + t) % 5];
    const len = .86 + t * .07, wid = .036 + t * .004; g.add(new THREE.Mesh(bladeGeo(len, wid, .012, x => P[0](x) * tip(x, P[3]), x => P[1](x) * tip(x, P[3]), P[2]), M.blade));
    if (t >= 1) g.add(at(box(wid * .3, len * .7, .0235, M.dark), 0, len * .38, 0)); // oluk
    if (r >= 3 || t >= 4) runes(g, M, len, 0, wid, 5);
    guard(g, M, wid, t, st); const gg = new THREE.Group(); grip(gg, M, .2, .017, t, st); gg.position.y = -.11; g.add(gg); g.userData.len = len + .26;
  },
  'Hançer'(g, M, t, st, r) {
    const cur = st % 2 ? (x => x * x * .05) : () => 0, len = .26 + t * .02, wid = .028;
    g.add(new THREE.Mesh(bladeGeo(len, wid, .009, x => tip(x, .5), x => (st % 2 ? .6 : 1) * tip(x, .55), cur), M.blade));
    if (r >= 3) runes(g, M, len, 0, wid, 2);
    guard(g, M, wid * .8, t, st + 1); const gg = new THREE.Group(); grip(gg, M, .11, .014, t, st); gg.position.y = -.06; g.add(gg); g.userData.len = len + .14;
  },
  'Tırpan'(g, M, t, st, r) {
    const H = 1.5 + t * .05; g.add(at(lathe([[0, -.2], [.022, -.2], [.019, H * .5], [.022, H], [0, H]], M.wood, 10), 0, 0, 0));
    for (const y of [-.05, .3, H - .05]) g.add(at(new THREE.Mesh(new THREE.TorusGeometry(.024, .008, 6, 14), M.trim), 0, y, 0, Math.PI / 2));
    const bl = .62 + t * .05, wid = .07, geo = bladeGeo(bl, wid, .01, x => (1 - x) ** .6 * .5, x => (1 - x) ** .6 * 1.2, x => -Math.sin(x * 1.2) * .35 * x);
    const m = new THREE.Mesh(geo, M.blade); m.rotation.z = Math.PI / 2 + (st % 2 ? .15 : 0); m.position.set(0, H - .04, 0); g.add(m);
    if (r >= 3 || t >= 3) { const sk = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 10), M.bone); sk.scale.set(1, 1.1, 1.1); sk.position.set(0, H + .02, 0); g.add(sk); }
    g.userData.len = H + .25;
  },
  'Savaş Baltası'(g, M, t, st, r) {
    const H = .9 + t * .06; g.add(lathe([[0, -.18], [.024, -.18], [.02, H * .5], [.026, H + .06], [0, H + .06]], M.wood, 10));
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .12, 10), M.dark), 0, H - .02, 0));
    const head = (sx, sz) => { const s = new THREE.Shape(), w = (.2 + t * .02) * sz, h = (.12 + t * .025 + (st % 3) * .03) * sz; s.moveTo(0, -.04); s.quadraticCurveTo(w * .5, -.03, w, -h); s.quadraticCurveTo(w * 1.18, 0, w, h); s.quadraticCurveTo(w * .5, .03, 0, .04); s.lineTo(0, -.04);
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .006, bevelEnabled: true, bevelThickness: .014, bevelSize: .012, bevelSegments: 2, curveSegments: 10 }), M.blade); m.scale.x = sx; m.position.set(0, H - .02, -.003); g.add(m); };
    head(1, 1); if (st % 2 || t >= 3) head(-1, .85); else { g.add(at(new THREE.Mesh(new THREE.ConeGeometry(.02, .12, 6), M.dark), -.07, H - .02, 0, 0, 0, Math.PI / 2)); }
    if (t >= 2) g.add(at(new THREE.Mesh(new THREE.ConeGeometry(.018, .14, 6), M.trim), 0, H + .12, 0));
    if (r >= 3) g.add(at(new THREE.Mesh(new THREE.OctahedronGeometry(.028, 1), M.gem), 0, H - .02, .04));
    grip(g, M, .01, .02, t, st); g.userData.len = H + .2;
  },
  'Topuz'(g, M, t, st, r) {
    const H = .55 + t * .03; g.add(lathe([[0, -.1], [.02, -.1], [.018, H], [0, H]], st % 2 ? M.dark : M.wood, 10));
    const k = (st + t) % 3, hy = H + .05;
    if (k === 0) { g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .14, 12), M.blade), 0, hy, 0)); for (let i = 0; i < 6 + t; i++) { const a = i / (6 + t) * 6.28, f = box(.008, .15, .05 + t * .006, M.blade); f.position.set(Math.cos(a) * .055, hy, Math.sin(a) * .055); f.rotation.y = -a; g.add(f); } }
    else if (k === 1) { g.add(at(new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), M.blade), 0, hy, 0)); const ico = new THREE.IcosahedronGeometry(1, 0).attributes.position; const seen = new Set(); for (let i = 0; i < ico.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(ico, i), key = v.toArray().map(n => n.toFixed(2)).join(); if (seen.has(key)) continue; seen.add(key); const c = new THREE.Mesh(new THREE.ConeGeometry(.016, .07, 6), M.dark); c.position.copy(v).multiplyScalar(.085).add(new THREE.Vector3(0, hy, 0)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); g.add(c); } }
    else { g.add(at(lathe([[0, -.08], [.05, -.07], [.075, 0], [.05, .07], [0, .09]], M.blade, 8), 0, hy, 0)); for (const y of [-.04, .04]) g.add(at(new THREE.Mesh(new THREE.TorusGeometry(.068, .01, 6, 16), M.trim), 0, hy + y, 0, Math.PI / 2)); }
    if (t >= 2) g.add(at(new THREE.Mesh(new THREE.OctahedronGeometry(.025, 1), M.gem), 0, hy + .1, 0));
    if (r >= 3) runes(g, M, .4, H - .4, .06, 2);
    grip(g, M, .01, .02, t, st); g.userData.len = H + .25;
  },
  'Asa'(g, M, t, st, r) {
    const H = 1.45 + t * .05, mat = st % 3 === 2 ? M.bone : M.wood; const pts = []; for (let i = 0; i <= 12; i++) { const y = -.25 + i / 12 * (H + .25); pts.push([.022 + (i % 3 === 0 ? .006 : 0) + (i / 12) * .006, y]); } pts.unshift([0, -.25]); pts.push([0, H]); g.add(lathe(pts, mat, 9));
    const k = (st + t) % 3, ty = H + .1;
    if (k === 0) { for (let i = 0; i < 3; i++) { const a = i / 3 * 6.28, c = new THREE.CatmullRomCurve3([new THREE.Vector3(Math.cos(a) * .02, H - .05, Math.sin(a) * .02), new THREE.Vector3(Math.cos(a) * .09, H + .08, Math.sin(a) * .09), new THREE.Vector3(Math.cos(a) * .04, H + .22, Math.sin(a) * .04)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 12, .01, 6), M.trim)); } const cr = new THREE.Mesh(new THREE.OctahedronGeometry(.07, 0), M.gem); cr.scale.y = 1.8; cr.position.y = ty + .02; g.add(cr); }
    else if (k === 1) { const sk = new THREE.Group(); sk.add(new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 12), M.bone)); const jaw = box(.07, .035, .06, M.bone); jaw.position.set(0, -.06, .02); sk.add(jaw); for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.016, 8, 6), M.gem); e.position.set(sx * .026, 0, .06); sk.add(e); } sk.position.y = ty; g.add(sk); if (t >= 2) for (const sx of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.ConeGeometry(.014, .16, 6), M.dark), sx * .07, ty + .07, 0, 0, 0, -sx * .5)); }
    else { g.add(at(new THREE.Mesh(new THREE.TorusGeometry(.1, .012, 8, 28), M.trim), 0, ty + .04, 0)); const o = new THREE.Mesh(new THREE.SphereGeometry(.055, 18, 14), M.gem); o.position.y = ty + .04; g.add(o); }
    if (r >= 3 || t >= 3) for (let i = 0; i < 3; i++) g.add(at(new THREE.Mesh(new THREE.TorusGeometry(.03, .006, 6, 14), M.trim), 0, H - .3 - i * .06, 0, Math.PI / 2));
    g.userData.len = H + .45;
  },
  'Yay'(g, M, t, st, r) {
    const L = .6 + t * .03, rc = st % 2 ? .1 : .04, pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16 * 2 - 1, y = u * L; pts.push(new THREE.Vector3(-.16 * (1 - u * u) + rc * Math.sign(u) * Math.max(0, Math.abs(u) - .75) * 4, y, 0)); }
    const c = new THREE.CatmullRomCurve3(pts), lim = new THREE.Mesh(new THREE.TubeGeometry(c, 40, .022, 8), st % 3 === 2 ? M.bone : M.wood); lim.geometry.scale(1, 1, 1.4); g.add(lim);
    g.add(at(lathe([[0, -.08], [.024, -.08], [.026, 0], [.024, .08], [0, .08]], M.grip, 10), -.16, 0, 0));
    const a = pts[0], b = pts[pts.length - 1]; g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.002, .002, b.y - a.y, 4), new THREE.MeshStandardMaterial({ color: 0xd8d0b8, roughness: .6 })), a.x, 0, 0));
    if (t >= 2) for (const y of [L * .55, -L * .55]) g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .05, 8), M.trim), -.16 * (1 - .3), y, 0));
    if (r >= 3) g.add(at(new THREE.Mesh(new THREE.OctahedronGeometry(.025, 1), M.gem), -.16, .1, .02));
    g.position.x = .16; g.userData.len = L * 2 + .05;
  },
};
/** v25: aynı malzemeli parçaları tek parça yap (görüntü aynı, çizim ~8 → 2-3). Kök grubun kendi dönüşümü korunur. */
export function fuse(g, ok = () => true) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), by = new Map(); g.traverse(o => { if (o.isMesh && !Array.isArray(o.material) && ok(o)) { const k = o.material.uuid + '|' + Object.keys(o.geometry.attributes).sort(); (by.get(k) || by.set(k, []).get(k)).push(o); } });
  for (const l of by.values()) { if (l.length < 2) continue; const G = mergeGeometries(l.map(o => { const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), m = inv.clone().multiply(o.matrixWorld); q.applyMatrix4(m); if (m.determinant() < 0) for (const a of Object.values(q.attributes)) for (let i = 0; i < a.count; i += 3) for (let c = 0; c < a.itemSize; c++) { const t = a.array[(i + 1) * a.itemSize + c]; a.array[(i + 1) * a.itemSize + c] = a.array[(i + 2) * a.itemSize + c]; a.array[(i + 2) * a.itemSize + c] = t; } return q; })); if (!G) continue; for (const o of l) { o.parent.remove(o); o.geometry.dispose(); } const m = new THREE.Mesh(G, l[0].material); m.castShadow = l[0].castShadow; m.receiveShadow = l[0].receiveShadow; g.add(m); }
}
/** Silah modeli: taban + kademe(0-4) + stil + nadirlik */
// ---- v25 gerçek modeller (public/assets/wep, 89 adet): istenince yüklenir, son kullanılanlar bellekte tutulur; gelene kadar demirci modeli görünür ----
const WC = new Map(), WLEN = { 'Kılıç': 1.2, 'Savaş Baltası': 1.16, 'Asa': 1.95, 'Yay': 1.34, 'Topuz': .86, 'Hançer': .44, 'Tırpan': 1.8, Shield: .78 }; let WL = null, WLD = null, WMAX = 32;
/** @param {THREE.Loader} loader ana glTF yükleyici  @param {boolean} low zayıf cihaz: 1024 katmanı atılır, daha az model tutulur */
export function initWep(loader, low) { WLD = { loader, low }; WMAX = low ? 14 : 32; return fetch('assets/wep/list.json').then(r => r.json()).then(j => { WL = j; }).catch(() => {}); }
/** eşya kademesi arttıkça listenin görkemli ucuna gider (v = D.itemVar: kademe<<3 | stil) */
const wepNo = (base, v) => { const l = WL && WL[base]; return l && l.length ? l[Math.min(l.length - 1, Math.floor((Math.min(4, v >> 3 & 7) + (v & 7) / 8) / 5 * l.length))] : 0; };
const dropTop = t => { if (t && t.isCompressedTexture && t.mipmaps.length > 2 && t.mipmaps[0].width > 512) { t.mipmaps = t.mipmaps.slice(1); t.image = { width: t.mipmaps[0].width, height: t.mipmaps[0].height }; } };
/** gerçek modeli hazırlar; yoksa null döner */
export function wepReady(base, v = 0) { const no = wepNo(base, v); if (!no || !WLD) return null; let e = WC.get(no); if (e) { WC.delete(no); WC.set(no, e); return e.p; }
  e = { g: null, p: null }; WC.set(no, e); e.p = WLD.loader.loadAsync(`assets/wep/${no}.glb`).then(g => { let me = null; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) me = o; }); const m = me.material; me.geometry.applyMatrix4(me.matrixWorld); for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap']) { if (WLD.low) dropTop(m[k]); if (m[k]) m[k].anisotropy = 4; } m.envMapIntensity = 1.15; const tn = { 11116: [.3, .46, .85], 2633: [.3, .31, .34], 43730: [.5, .5, .52], 22912: [.36, .37, .42], 9279: [.36, .37, .42], 47522: [.55, .55, .58] }[no]; if (tn) m.color.setRGB(...tn); /* v29: turuncu boya → koyu bronz; bembeyaz ağız → çelik; altın miğfer → karartılmış demir */ e.g = { geo: me.geometry, mat: m };
    for (const [k, o] of WC) { if (WC.size <= WMAX) break; if (!o.g || o === e) continue; WC.delete(k); o.g.geo.dispose(); for (const t of ['map', 'normalMap', 'roughnessMap', 'aoMap']) o.g.mat[t]?.dispose(); o.g.mat.dispose(); } return e; }).catch(() => { e.bad = 1; return e; }); return e.p; }
export function realWep(base, v) { const no = wepNo(base, v); const p = no && wepReady(base, v), e = p && WC.get(no); if (!e || e.bad) return null; if (!e.g) return { wait: p };
  const g = new THREE.Group(), m = new THREE.Mesh(e.g.geo, e.g.mat); m.scale.setScalar(g.userData.len = WLEN[base] ? WLEN[base] * (1 + (v >> 3 & 7) * .03) : 1); /* miğfer: baş kemiğine göre gerçek ölçüde */ const mk = { 32668: .6, 4022: .82, 22698: .9 }[no]; if (mk) { m.scale.multiplyScalar(mk); m.position.y = .06 * (1 - mk); } /* v29: baştan büyük duran üç miğfer (tools/gt/migfer_olc.mjs) */ m.castShadow = true; m.userData.forged = 1; g.userData.real = no; g.add(m); return { g }; }
export function forgeWeapon(base, v = 0, rar = 0, real = true) {
  const rw = real && realWep(base, v); if (rw && rw.g) return rw.g;
  const t = Math.min(4, (v >> 3) & 7), st = v & 7, g = new THREE.Group(), M = mats(t, Math.max(0, rar), st);
  (B[base] || B['Kılıç'])(g, M, t, st, rar); fuse(g); if (rw) g.userData.wait = rw.wait; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.forged = 1; } }); return g;
}
/** v25 kalkan: kavisli uçurtma/ısı kalkanı, çelik kenar, deri yüz, göbek ve haç kuşağı */
export function forgeShield(v = 0, rar = 0) {
  const rw = realWep('Shield', v); if (rw && rw.g) return rw.g;
  const t = Math.min(4, (v >> 3) & 7), st = v & 7, g = new THREE.Group(), M = mats(t, Math.max(0, rar), st), H = .78, W = .27, wf = st % 2 ? q => Math.min(1, .82 + q * 1.4) * Math.sqrt(Math.max(0, 1 - Math.max(0, q - .35) ** 2 / .4225)) : q => (q < .5 ? 1 : Math.cos((q - .5) * Math.PI) ** .7), m = 14, n = 10;
  const pt = (q, u, z = 0) => { const w = W * wf(q); return new THREE.Vector3(u * w, H * (.5 - q), .07 * (1 - (u * w / W) ** 2) - .05 * (2 * q - 1) ** 2 + z); };
  for (const [mat, z, side] of [[t >= 2 ? M.blade : M.grip, .012, 1], [M.wood, 0, -1]]) { const pos = [], uv = [], ix = []; for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const q = i / m, u = j / n * 2 - 1, P = pt(q, u, z); pos.push(P.x, P.y, P.z); uv.push(P.x * 2.2, P.y * 2.2 / (mat === M.grip ? 3 : 1)); if (i < m && j < n) { const a = i * (n + 1) + j, b = a + n + 1; side > 0 ? ix.push(a, b, a + 1, b, b + 1, a + 1) : ix.push(a, a + 1, b, b, a + 1, b + 1); } }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(ix); ge.computeVertexNormals(); g.add(new THREE.Mesh(ge, mat)); }
  const tb = (ps, r, mt, cl) => g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps, cl), ps.length * 3, r, 6, cl), mt)), rim = []; for (let i = 0; i <= m; i++) rim.push(pt(i / m, 1, .006)); for (let i = m - 1; i >= 0; i--) rim.push(pt(i / m, -1, .006)); for (let j = 1; j < 5; j++) rim.push(pt(0, -1 + j * .4, .006)); tb(rim, .014, M.trim, true);
  tb([.04, .2, .4, .6, .8, .96].map(q => pt(q, 0, .02)), .011, M.trim); tb([-1, -.5, 0, .5, 1].map(u => pt(.36, u * .98, .02)), .011, M.trim);
  const c = pt(.36, 0, .015), bs = new THREE.Mesh(new THREE.SphereGeometry(.065, 16, 8, 0, 6.283, 0, 1.4), M.blade); bs.position.copy(c); bs.rotation.x = Math.PI / 2; g.add(bs); if (t >= 2 || rar >= 2) { const sp = new THREE.Mesh(new THREE.ConeGeometry(.022, .11, 8), M.trim); sp.position.copy(c).z += .1; sp.rotation.x = Math.PI / 2; g.add(sp); }
  for (const [q, u] of [[.1, .7], [.1, -.7], [.55, .72], [.55, -.72], [.2, .8], [.2, -.8]]) { const r = new THREE.Mesh(new THREE.SphereGeometry(.011, 6, 5), M.trim); r.position.copy(pt(q, u, .016)); g.add(r); }
  g.userData.len = H; if (rw) g.userData.wait = rw.wait; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.forged = 1; } }); return g;
}
/** Miğfer ikonu modeli */
export function forgeHelm(base, v = 0, rar = 0) {
  const t = Math.min(4, (v >> 3) & 7), st = v & 7, g = new THREE.Group(), M = mats(t, Math.max(0, rar), st);
  if (base === 'Başlık' || base === 'Kukuleta') { const cl = new THREE.MeshStandardMaterial({ color: [0x5a4630, 0x4a3450, 0x34384e, 0x5a2020, 0x2a2436][t], roughness: .92, side: THREE.DoubleSide, map: wrapTex() });
    if (base === 'Kukuleta') { const h = new THREE.Mesh(new THREE.SphereGeometry(.34, 28, 18, Math.PI * .5 + .7, Math.PI * 2 - 1.4, 0, Math.PI * .72), cl); h.scale.set(1, 1.2, 1.15); g.add(h);
      const tipm = new THREE.Mesh(new THREE.ConeGeometry(.12, .3, 12), cl); tipm.position.set(0, .3, -.3); tipm.rotation.x = -1.1; g.add(tipm);
      const dr = new THREE.Mesh(new THREE.CylinderGeometry(.3, .5, .3, 24, 1, true, Math.PI * .5 + .5, Math.PI * 2 - 1), cl); dr.position.y = -.32; g.add(dr);
      const face = new THREE.Mesh(new THREE.SphereGeometry(.27, 16, 12), new THREE.MeshBasicMaterial({ color: 0x050302 })); face.scale.set(1, 1.15, .9); face.position.z = .02; g.add(face);
      for (const sx of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), new THREE.MeshBasicMaterial({ color: rar >= 2 ? RCOL[rar] : 0xffa040, toneMapped: false })), sx * .08, .02, .24));
      if (t >= 2) g.add(at(new THREE.Mesh(new THREE.TorusGeometry(.31, .014, 6, 30, Math.PI * 1.4), M.trim), 0, -.12, 0, Math.PI / 2, 0, Math.PI * .3)); }
    else { g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .025, 40), cl), 0, -.1, 0));
      const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(new THREE.Vector3(Math.sin(u * 1.6) * .18 * u * u, -.1 + u * .95, -Math.sin(u * 2.2) * .12 * u)); }
      const c = new THREE.CatmullRomCurve3(pts), hat = new THREE.Mesh(new THREE.TubeGeometry(c, 30, .3, 20), cl), pa = hat.geometry.attributes.position, tmp = new THREE.Vector3();
      for (let i = 0; i < pa.count; i++) { const k = Math.floor(i / 21) / 30, p = c.getPointAt(Math.min(1, k)); tmp.fromBufferAttribute(pa, i).sub(p).multiplyScalar((1 - k) ** 1.1).add(p); pa.setXYZ(i, tmp.x, tmp.y, tmp.z); } hat.geometry.computeVertexNormals(); g.add(hat);
      g.add(at(new THREE.Mesh(new THREE.TorusGeometry(.3, .04, 8, 30), t >= 2 ? M.trim : M.grip), 0, -.04, 0, Math.PI / 2)); if (t >= 1) g.add(at(new THREE.Mesh(new THREE.OctahedronGeometry(.06, 1), M.gem), 0, -.02, .32)); } }
  else if (base === 'Kemik Taç') { g.add(at(new THREE.Mesh(new THREE.TorusGeometry(.3, .04, 8, 30), M.trim), 0, 0, 0, Math.PI / 2)); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28, c = new THREE.Mesh(new THREE.ConeGeometry(.04, .18 + (i % 2) * .1, 6), i % 2 ? M.bone : M.trim); c.position.set(Math.cos(a) * .3, .12, Math.sin(a) * .3); g.add(c); } g.add(at(new THREE.Mesh(new THREE.OctahedronGeometry(.05, 1), M.gem), 0, .05, .32)); }
  else { const k = (st + t) % 3; g.add(lathe([[0, .38], [.15, .36], [.27, .24], [.31, .02], [.31, -.28], [0, -.28]], M.blade, 24));
    g.add(at(box(.36, .025, .05, M.dark), 0, -.02, .29)); g.add(at(box(.025, .22, .03, M.trim), 0, -.12, .31));
    if (k === 0) for (const sx of [-1, 1]) { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(sx * .28, .1, 0), new THREE.Vector3(sx * .46, .2, 0), new THREE.Vector3(sx * .5, .45, 0)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 12, .03, 8), M.bone)); }
    else if (k === 1) { const cr = box(.03, .2, .36, new THREE.MeshStandardMaterial({ color: RCOL[Math.max(0, rar)] === 0xc8c8c8 ? 0x8a1a10 : RCOL[rar], roughness: .8 })); cr.position.y = .42; g.add(cr); }
    else for (const sx of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.ConeGeometry(.05, .2, 6), M.trim), sx * .3, .15, 0, 0, 0, -sx * .7));
    if (t >= 3) g.add(at(new THREE.Mesh(new THREE.OctahedronGeometry(.04, 1), M.gem), 0, .2, .26)); }
  return g;
}
/** Yüzük/kolye ikonu: tabana ve stile göre farklı biçim, taş rengi ve işleme */
/** v25 takılar: burgulu dövme bant, gerçek zincir halkaları, pençeli yuva, kesme taş, kemik ve diken süsleri; metal eskimiş ve çizikli */
export function forgeJewel(slot, base, v = 0, rar = 0) {
  const t = Math.min(4, (v >> 3) & 7), st = v & 7, g = new THREE.Group(), M = mats(t, Math.max(0, rar), st), H = (g1, m, x, y, z, rx, ry, rz) => at(new THREE.Mesh(g1, m), x, y, z, rx, ry, rz);
  const metal = charShade(M.trim.clone(), { scale: 14, bump: 1.1, rim: 1.1 }), dark = charShade(M.dark.clone(), { scale: 14, bump: 1.2, rim: .8 }), gem = M.gem.clone(); gem.flatShading = true; gem.roughness = .06; gem.metalness = .15; gem.color.multiplyScalar(.3); gem.metalness = .5; if (gem.emissive) { gem.emissive.multiplyScalar(.5); gem.emissiveIntensity = .16 + rar * .04; } gem.userData.gem = 1;
  const bone = charShade(new THREE.MeshStandardMaterial({ color: 0x4f4433, roughness: .8, metalness: 0 }), { scale: 12, bump: 1, rim: .7 });
  const stone = (r, h = .7) => { const q = new THREE.Group(), n = 8; const top = new THREE.CylinderGeometry(r * .55, r, r * .35 * h, n), bot = new THREE.CylinderGeometry(r, r * .15, r * .8 * h, n); q.add(H(top, gem, 0, r * .17 * h, 0)); q.add(H(bot, gem, 0, -r * .4 * h, 0)); return q; };
  const claws = (q, r, n, m, len = .16) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .3, c = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(r * .7, -len, 0), new THREE.Vector3(r * 1.35, -len * .1, 0), new THREE.Vector3(r * .72, len * .55, 0)), 8, .022, 6), m); c.rotation.y = a; q.add(c); q.add(H(new THREE.SphereGeometry(.03, 8, 6), m, Math.cos(a) * r * .72, len * .55, -Math.sin(a) * r * .72)); } };
  const skull = (s, m) => { const q = new THREE.Group(); q.add(H(new THREE.SphereGeometry(.5, 16, 12), m, 0, .12, 0)); q.add(H(new THREE.BoxGeometry(.5, .34, .5), m, 0, -.3, .12)); for (const x of [-.19, .19]) q.add(H(new THREE.SphereGeometry(.14, 10, 8), rar >= 3 ? gem : dark, x, .04, .4)); q.add(H(new THREE.ConeGeometry(.07, .16, 4), dark, 0, -.13, .46)); for (let i = -2; i <= 2; i++) q.add(H(new THREE.BoxGeometry(.06, .13, .06), m, i * .085, -.48, .34)); q.scale.setScalar(s); return q; };
  class Tw extends THREE.Curve { constructor(R, r, n, ph) { super(); Object.assign(this, { R, r, n, ph }); } getPoint(u, o = new THREE.Vector3()) { const a = u * 6.28318, b = a * this.n + this.ph; return o.set(Math.cos(a) * (this.R + Math.cos(b) * this.r), Math.sin(a) * (this.R + Math.cos(b) * this.r), Math.sin(b) * this.r); } }
  if (slot === 'ring') {
    const b = new THREE.Group(); b.rotation.x = -.55; b.rotation.y = .35; g.add(b); const thick = base === 'Halka' ? .075 : .055;
    for (let i = 0; i < 3; i++) b.add(new THREE.Mesh(new THREE.TubeGeometry(new Tw(.5, thick * .8, 7 + st, i * 2.094), 160, thick, 8, true), i ? metal : dark));
    const head = new THREE.Group(); head.position.y = .66; head.scale.setScalar(1.75); b.add(head); b.rotation.x = .5;
    if (base === 'Mühür') { head.add(H(new THREE.CylinderGeometry(.3, .2, .14, 8), metal, 0, 0, 0)); head.add(H(new THREE.TorusGeometry(.27, .035, 8, 8), dark, 0, .07, 0, Math.PI / 2)); const k = skull(.32, bone); k.position.set(0, .16, 0); k.rotation.x = -.9; head.add(k); }
    else if (base === 'Halka') { for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; b.add(H(new THREE.ConeGeometry(.045, .2, 5), i % 2 ? metal : dark, Math.cos(a) * .63, Math.sin(a) * .63, 0, 0, 0, a - 1.571)); } const s = stone(.15); s.position.y = -.02; head.add(s); }
    else { const s = stone(.24 + t * .015, 1); s.position.y = .06; head.add(s); head.add(H(new THREE.CylinderGeometry(.2, .1, .12, 8), dark, 0, -.1, 0)); claws(head, .25, 5, metal, .2); for (const x of [-1, 1]) { const k = skull(.17, metal); k.position.set(x * .27, -.09, .05); k.rotation.z = -x * .5; head.add(k); } }
  } else {
    const n = 40, W = .62; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, x = Math.sin(u * 1.75) * W * (1 - Math.max(0, Math.abs(u) - .75) * 1.2), y = -.42 + Math.pow(Math.abs(u), 1.35) * .95; const l = H(new THREE.TorusGeometry(.036, .012, 6, 12), i % 2 ? metal : dark, x, y, 0, 0, i % 2 ? 1.2 : .2, u * 1.2); l.scale.x = 1.35; g.add(l); }
    const p = new THREE.Group(); p.position.y = -.92; p.scale.setScalar(1.75); g.add(p); p.add(H(new THREE.TorusGeometry(.055, .018, 8, 16), metal, 0, .3, 0));
    if (base === 'Muska') { p.add(H(new THREE.CylinderGeometry(.31, .31, .06, 40), dark, 0, 0, 0, Math.PI / 2)); p.add(H(new THREE.TorusGeometry(.3, .035, 10, 48), metal, 0, 0, .02)); p.add(H(new THREE.TorusGeometry(.17, .016, 8, 32), metal, 0, 0, .04)); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; p.add(H(new THREE.BoxGeometry(.018, .07, .02), rar >= 3 ? gem : metal, Math.cos(a) * .235, Math.sin(a) * .235, .04, 0, 0, a + (i % 3) * .7)); } const k = skull(.24, bone); k.position.z = .1; p.add(k); }
    else if (base === 'Tılsım') { for (let i = 0; i < 5; i++) { const a = -1.571 + (i - 2) * .62, L = .36 - Math.abs(i - 2) * .06, f = H(new THREE.ConeGeometry(.05, L, 8), bone, Math.cos(a) * .27, Math.sin(a) * .27 + .08, 0, 0, 0, a - 1.571); p.add(f); } p.add(H(new THREE.TorusGeometry(.19, .04, 10, 32), metal, 0, .06, 0)); const s = stone(.15); s.position.set(0, .06, .04); s.rotation.x = Math.PI / 2; p.add(s); }
    else { const s = stone(.2, 1); s.scale.set(.8, 1, 1.5); s.rotation.x = Math.PI / 2; p.add(s); const c = new THREE.Group(); c.rotation.x = Math.PI / 2; claws(c, .24, 6, metal, .14); c.scale.z = 1.35; p.add(c); for (const x of [-1, 1]) for (let i = 0; i < 3; i++) p.add(H(new THREE.ConeGeometry(.03, .26 - i * .05, 5), dark, x * (.27 + i * .02), .16 - i * .15, -.02, 0, 0, -x * (.9 + i * .5))); }
  }
  return g;
}
