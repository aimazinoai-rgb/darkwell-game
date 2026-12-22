// v25 fizik: havuzlu katı cisimler (8 köşe teması, sürtünme, dönme, uyku), patlama itmesi, uzuv yayları (vuruş irkilmesi + savrulan ceset)
import * as THREE from 'three';
const G = 20, CAP = 72, V = () => new THREE.Vector3(), _q = new THREE.Quaternion(), _p = V(), _s = V(), _r = V(), _c = V(), _m = new THREE.Matrix4(), _a = V();
const rough = (g, k, seed = 1) => { const P = g.attributes.position, seen = {}; let s = seed; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < P.count; i++) { const key = [P.getX(i), P.getY(i), P.getZ(i)].map(v => v.toFixed(3)).join(), f = seen[key] ||= 1 - k + R() * 2 * k; P.setXYZ(i, P.getX(i) * f, P.getY(i) * f, P.getZ(i) * f); } g.computeVertexNormals(); return g; };
const lathe = (pts, n = 8) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);
const KINDS = { // h: yarı boyutlar, e: sekme, mu: sürtünme
  rock: { h: [.11, .09, .1], e: .28, mu: .7, t: 'Leather', g: () => { const g = rough(new THREE.IcosahedronGeometry(.13, 2).scale(1, .72, .9), .3, 7); g.computeVertexNormals(); return g; }, m: { color: 0x8a7a66, roughness: 1 } },
  bone: { h: [.05, .2, .05], e: .38, mu: .45, t: 'Bone', g: () => lathe([[0, -.21], [.045, -.2], [.055, -.17], [.026, -.13], [.021, 0], [.026, .13], [.055, .17], [.045, .2], [0, .21]]), m: { color: 0xb8a88a, roughness: .8 } },
  wood: { h: [.045, .2, .025], e: .3, mu: .6, g: () => rough(new THREE.BoxGeometry(.09, .42, .045, 1, 3, 1), .2, 11), m: { color: 0x4e3826, roughness: .9, flatShading: true } },
  flesh: { h: [.08, .06, .1], e: .08, mu: .95, t: 'Leather', g: () => rough(new THREE.IcosahedronGeometry(.11, 2).scale(.9, .6, 1.15), .2, 5), m: { color: 0x7a1410, roughness: .32 } },
  ice: { h: [.05, .15, .05], e: .35, mu: .15, g: () => rough(new THREE.OctahedronGeometry(.1, 0).scale(.7, 1.8, .7), .2, 3), m: { color: 0x8fb4c8, roughness: .12, metalness: .1, transparent: true, opacity: .82, flatShading: true } },
  clay: { h: [.09, .02, .09], e: .2, mu: .6, g: () => rough(new THREE.SphereGeometry(.2, 5, 3, 0, 1.1, 1, .8).translate(-.1, -.06, -.09), .12, 9), m: { color: 0x7a4a30, roughness: .85, side: THREE.DoubleSide } },
  metal: { h: [.09, .015, .06], e: .42, mu: .4, t: 'Steel', g: () => rough(new THREE.BoxGeometry(.2, .025, .13, 2, 1, 2), .16, 13), m: { color: 0x9a948c, roughness: .6, metalness: 1 } },
};
export class Phys {
  constructor(scene, tex) { this.scene = scene; this.tex = tex; this.P = {}; this.n = 0; this.limbs = new Set(); }
  pool(kind) {
    if (this.P[kind]) return this.P[kind]; const K = KINDS[kind], M = K.t && this.tex && this.tex(K.t), mat = new THREE.MeshStandardMaterial(Object.assign({}, K.m, M ? { map: M.map, normalMap: M.normalMap } : {}));
    const im = new THREE.InstancedMesh(K.g(), mat, CAP); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.castShadow = true; im.receiveShadow = true; im.visible = false; for (let i = 0; i < CAP; i++) im.setMatrixAt(i, _m.makeScale(0, 0, 0)); this.scene.add(im);
    return this.P[kind] = { K, im, b: Array(CAP).fill(null), at: 0, live: 0 };
  }
  spawn(kind, x, y, z, vx, vy, vz, size = 1, life = 9) {
    const P = this.pool(kind), i = P.at; P.at = (P.at + 1) % CAP; if (!P.b[i]) P.live++; const s = size * (.7 + Math.random() * .6), w = 6 + Math.random() * 12;
    P.b[i] = { p: V().set(x, y, z), v: V().set(vx, vy, vz), q: new THREE.Quaternion().random(), w: V().randomDirection().multiplyScalar(w), s, h: P.K.h.map(q => q * s), t: 0, life: life * (.7 + Math.random() * .6), still: 0, sleep: false, hit: 0 }; P.im.visible = true;
  }
  /** a verilirse o yöne doğru yelpaze, verilmezse her yöne */
  burst(kind, x, z, n, o = {}) { const sp = o.sp ?? 5; for (let i = 0; i < n; i++) { const a = o.a == null ? Math.random() * 6.283 : o.a + (Math.random() - .5) * (o.fan ?? 1.5), v = sp * (.35 + Math.random() * .75), r = (o.r || .3) * Math.random(); this.spawn(kind, x + Math.cos(a) * r, (o.y ?? .4) + Math.random() * (o.dy ?? .5), z + Math.sin(a) * r, Math.cos(a) * v, (o.up ?? 4) * (.5 + Math.random() * .8), Math.sin(a) * v, o.size ?? 1, o.life ?? 9); } }
  blast(x, z, r, pw = 8) { for (const k in this.P) for (const b of this.P[k].b) if (b) { const dx = b.p.x - x, dz = b.p.z - z, d = Math.hypot(dx, dz); if (d > r) continue; const f = pw * (1 - d / r) + 1, i = 1 / (d || 1); b.v.x += dx * i * f; b.v.z += dz * i * f; b.v.y += f * .7; b.w.x += (Math.random() - .5) * f * 3; b.w.z += (Math.random() - .5) * f * 3; b.sleep = false; b.still = 0; } }
  clear() { for (const k in this.P) { const P = this.P[k]; P.b.fill(null); P.live = 0; P.im.visible = false; for (let i = 0; i < CAP; i++) P.im.setMatrixAt(i, _m.makeScale(0, 0, 0)); P.im.instanceMatrix.needsUpdate = true; } }
  step(b, K, dt, blocked) {
    b.v.y -= G * dt; const ox = b.p.x, oz = b.p.z; b.p.addScaledVector(b.v, dt);
    if (blocked) { if (blocked(b.p.x, oz, .08)) { b.p.x = ox; b.v.x *= -K.e; b.w.z *= -.6; } if (blocked(b.p.x, b.p.z, .08)) { b.p.z = oz; b.v.z *= -K.e; b.w.x *= -.6; } }
    const w = b.w.length(); if (w > .001) { _q.setFromAxisAngle(_a.copy(b.w).divideScalar(w), Math.min(w, 25) * dt); b.q.premultiply(_q).normalize(); }
    const [hx, hy, hz] = b.h, iI = 3 / (hx * hx + hy * hy + hz * hz); let pen = 0, nC = 0;
    for (let i = 0; i < 8; i++) { _r.set(i & 1 ? hx : -hx, i & 2 ? hy : -hy, i & 4 ? hz : -hz).applyQuaternion(b.q); const y = b.p.y + _r.y; if (y > .01) continue; nC++; pen = Math.max(pen, .01 - y);
      _c.crossVectors(b.w, _r).add(b.v); if (_c.y >= 0) continue; const jn = -(1 + (_c.y < -1.2 ? K.e : 0)) * _c.y / (1 + (_r.x * _r.x + _r.z * _r.z) * iI); if (!b.hit && _c.y < -2) { b.hit = 1; this.onHit && this.onHit(K, b); }
      const vt = Math.hypot(_c.x, _c.z), jt = vt > 1e-4 ? Math.min(K.mu * jn, vt / (1 + _r.lengthSq() * iI)) / vt : 0, jx = -_c.x * jt, jz = -_c.z * jt; b.v.x += jx; b.v.y += jn; b.v.z += jz;
      b.w.x += (_r.y * jz - _r.z * jn) * iI; b.w.y += (_r.z * jx - _r.x * jz) * iI; b.w.z += (_r.x * jn - _r.y * jx) * iI; }
    if (pen) b.p.y += pen * .8; if (nC) { { const sl = b.v.lengthSq() < .5; b.w.multiplyScalar(1 - (sl ? 9 : 2) * dt); if (sl) { b.v.x *= 1 - 5 * dt; b.v.z *= 1 - 5 * dt; } } if (b.v.lengthSq() < .2 && b.w.lengthSq() < 3) { b.still += dt; if (b.still > .3) b.sleep = true; } else b.still = 0; }
  }
  update(dt, blocked) {
    let any = 0; const h = Math.min(dt, .05) / 2;
    for (const k in this.P) { const P = this.P[k]; if (!P.live) { if (P.im.visible) P.im.visible = false; continue; } let ch = false;
      for (let i = 0; i < CAP; i++) { const b = P.b[i]; if (!b) continue; b.t += dt; const out = b.t - b.life; if (b.sleep && out < 0) continue; ch = true; any++;
        if (out > .8) { P.b[i] = null; P.live--; P.im.setMatrixAt(i, _m.makeScale(0, 0, 0)); continue; }
        if (!b.sleep) { this.step(b, P.K, h, blocked); this.step(b, P.K, h, blocked); } P.im.setMatrixAt(i, _m.compose(_p.copy(b.p), b.q, _s.setScalar(b.s * (out > 0 ? 1 - out / .8 : 1)))); }
      if (ch) P.im.instanceMatrix.needsUpdate = true; }
    return any;
  }
}
// ---------- uzuv yayları: canlıda vuruş irkilmesi, ölüde savrulma gecikmesi (animasyonun üstüne eklenir) ----------
const LIMB = /(arm|elbow|hand|thigh|calf|shin|knee|leg|head|neck|tail|jaw|spine_?0?[23]|chest|wing|clav|shoulder)/i, SKIP = /(finger|thumb|index|middle|ring|pinky|toe|ik|pole|target|end$)/i;
export function limbs(u) { // iskeletten en çok 14 uzuv
  if (u.limb) return u.limb; const all = []; u.root && u.root.traverse(o => { if (o.isBone) { let d = 0; for (let p = o.parent; p && p.isBone; p = p.parent) d++; all.push([o, d]); } });
  let L = all.filter(([o]) => LIMB.test(o.name) && !SKIP.test(o.name)); if (L.length < 4) L = all.filter(([o, d]) => d >= 2 && o.children.some(c => c.isBone)); L = L.sort((a, b) => a[1] - b[1]).slice(0, 14);
  return u.limb = L.map(([o, d]) => ({ o, k: .45 + Math.min(d, 7) * .12, th: V(), w: V(), base: new THREE.Quaternion(), on: false }));
}
export function limbKick(u, dx, dz, f) { const L = limbs(u); for (const l of L) { l.w.x += dz * f * l.k * (.7 + Math.random() * .6); l.w.z -= dx * f * l.k * (.7 + Math.random() * .6); l.w.y += (Math.random() - .5) * f * .4; } u.limbE = 1; }
export function limbPre(u) { if (u.limbE) for (const l of u.limb) if (l.on) l.o.quaternion.copy(l.base); }
/** ax, az: gövdenin ivmesi (savrulan ceset); stiff: canlıda sert, cesette gevşek */
export function limbPost(u, dt, ax = 0, az = 0, stiff = 190, damp = 15) {
  if (!u.limbE) return; let e = 0; const h = Math.min(dt, .033), dx = Math.max(-60, Math.min(60, ax)), dz = Math.max(-60, Math.min(60, az));
  for (const l of u.limb) { const g = l.th, w = l.w; w.x += (-stiff * g.x - damp * w.x - dz * l.k) * h; w.y += (-stiff * g.y - damp * w.y) * h; w.z += (-stiff * g.z - damp * w.z + dx * l.k) * h; g.addScaledVector(w, h); const n = g.length(); if (n > 1.15) { g.multiplyScalar(1.15 / n); w.multiplyScalar(.5); } e = Math.max(e, n + w.length() * .05);
    l.base.copy(l.o.quaternion); l.on = true; if (n < .004) continue; l.o.parent.matrixWorld.decompose(_p, _q, _s); _q.normalize(); _a.copy(g).divideScalar(n).applyQuaternion(_q.invert()); l.o.quaternion.premultiply(_q.setFromAxisAngle(_a, Math.min(n, 1.15))); }
  if (e < .006) { u.limbE = 0; for (const l of u.limb) { l.on = false; l.th.set(0, 0, 0); l.w.set(0, 0, 0); } }
}
