// v28 kırılan nesne kendi parçalarına ayrılır: modelin üçgenleri en yakın çekirdeğe göre 7–9 kabuğa bölünür (kendi dokusuyla), her kabuk phys.js katı cisim adımıyla savrulur.
import * as THREE from 'three';
const MAX = 48, cache = new Map(), live = [], K = { e: .22, mu: .6, clay: 1 }, V = () => new THREE.Vector3(), _m = new THREE.Matrix4(), _v = V(), _n = V();
const R = Math.random;
/** o: nesnenin kökü. Döner: [{ geo, mat, c (merkez), h (yarı boyut) }] kök uzayında */
function pieces(o, n, stave) {
  let key = '' + n; o.traverse(c => { if (c.isMesh) key += c.geometry.uuid; }); if (cache.has(key)) return cache.get(key);
  o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), box = new THREE.Box3(), T = [];
  o.traverse(c => { if (!c.isMesh || !c.visible || c.isInstancedMesh || c.userData.fuse || Array.isArray(c.material)) return; const g = c.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv; if (!P || !N) return; _m.multiplyMatrices(inv, c.matrixWorld); const nm = new THREE.Matrix3().getNormalMatrix(_m), I = g.index, L = I ? I.count : P.count;
    const vx = i => { _v.fromBufferAttribute(P, i).applyMatrix4(_m); _n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); box.expandByPoint(_v); return [_v.x, _v.y, _v.z, _n.x, _n.y, _n.z, U ? U.getX(i) : 0, U ? U.getY(i) : 0]; }, mid = (a, b) => a.map((q, i) => (q + b[i]) / 2), d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
    const put = (a, b, d, z) => { const x = d2(a, b), y = d2(b, d), w = d2(d, a), M = Math.max(x, y, w); if (z && M > .03) { if (M === x) { const e = mid(a, b); put(a, e, d, z - 1); put(e, b, d, z - 1); } else if (M === y) { const e = mid(b, d); put(a, b, e, z - 1); put(a, e, d, z - 1); } else { const e = mid(d, a); put(a, b, e, z - 1); put(e, b, d, z - 1); } return; } T.push([a, b, d, c.material]); };
    for (let i = 0; i + 2 < L; i += 3) put(vx(I ? I.getX(i) : i), vx(I ? I.getX(i + 1) : i + 1), vx(I ? I.getX(i + 2) : i + 2), L < 3000 ? 5 : 0); });
  const S = box.getSize(V()), C = box.getCenter(V()), sy = stave ? .3 : 1, seed = Array.from({ length: n }, (_, i) => { const a = (i + R() * .5) / n * 6.283 * (stave ? 1 : 1.62); return [C.x + Math.cos(a) * S.x * .45, C.y + (stave ? 0 : (i / (n - 1) - .5) * S.y * .9), C.z + Math.sin(a) * S.z * .45]; }), by = new Map();
  for (const t of T) { const x = (t[0][0] + t[1][0] + t[2][0]) / 3, y = (t[0][1] + t[1][1] + t[2][1]) / 3, z = (t[0][2] + t[1][2] + t[2][2]) / 3; let b = 0, bd = 1e9; for (let i = 0; i < n; i++) { const d = (x - seed[i][0]) ** 2 + ((y - seed[i][1]) * sy) ** 2 + (z - seed[i][2]) ** 2; if (d < bd) { bd = d; b = i; } } const k = b + t[3].uuid; (by.get(k) || by.set(k, []).get(k)).push(t); }
  const out = []; for (const l of by.values()) { if (l.length < 6) continue; const b = new THREE.Box3(); for (const t of l) for (let i = 0; i < 3; i++) b.expandByPoint(_v.set(t[i][0], t[i][1], t[i][2])); const c = b.getCenter(V()), h = b.getSize(V()).multiplyScalar(.5), p = [], nn = [], u = [];
    for (const t of l) { for (const i of [0, 1, 2]) { const q = t[i]; p.push(q[0] - c.x, q[1] - c.y, q[2] - c.z); nn.push(q[3], q[4], q[5]); u.push(q[6], q[7]); } for (const i of [2, 1, 0]) { const q = t[i]; p.push(q[0] - c.x - q[3] * .012, q[1] - c.y - q[4] * .012, q[2] - c.z - q[5] * .012); nn.push(-q[3], -q[4], -q[5]); u.push(q[6], q[7]); } } /* iç yüz: aynı malzeme, ters sarım (yeni gölgelendirici derlenmez) */
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.computeBoundingSphere(); out.push({ geo: g, mat: l[0][3], c, h: [Math.max(.03, h.x * .8), Math.max(.03, h.y * .8), Math.max(.03, h.z * .8)] }); }
  cache.set(key, out); return out;
}
/** o nesnesini yerinde parçalar. push: [x, z] itme yönü; döner: parça sayısı (0: bölünemedi, eski kırıklar kullanılsın) */
export function shatter(scene, o, { n = 8, stave = 0, sp = 3, up = 3.4, push = [0, 0] } = {}) {
  let L; try { L = pieces(o, n, stave); } catch (e) { console.warn('kırık', e); return 0; } if (!L.length) return 0; const q = o.getWorldQuaternion(new THREE.Quaternion()), s = o.getWorldScale(V()).x, w = o.getWorldPosition(V());
  for (const P of L) { while (live.length >= MAX) kill(0); const m = new THREE.Mesh(P.geo, P.mat); m.castShadow = live.length < 24; m.receiveShadow = true; m.scale.setScalar(s); const d = P.c.clone().multiplyScalar(s).applyQuaternion(q), a = Math.atan2(d.z, d.x), v = sp * (.5 + R() * .8), hi = .4 + d.y * .7; /* üst parçalar daha çok savrulur, dip yerinde kalır */
    const b = { p: w.clone().add(d), v: V().set(Math.cos(a) * v * hi + push[0] * hi * sp, up * hi * (.5 + R() * .7), Math.sin(a) * v * hi + push[1] * hi * sp), q: q.clone(), w: V().randomDirection().multiplyScalar(2 + 7 * hi * R()), h: P.h.map(x => x * s), t: 0, life: 7 + R() * 5, still: 0, s, m }; m.position.copy(b.p); m.quaternion.copy(b.q); m.updateMatrix(); scene.add(m); live.push(b); }
  return L.length;
}
const kill = i => { const [b] = live.splice(i, 1); b.m.parent?.remove(b.m); };
export function tickShards(phys, dt, blocked) { const h = Math.min(dt, .05) / 2; for (let i = live.length - 1; i >= 0; i--) { const b = live[i]; b.t += dt; const out = b.t - b.life; if (out > .8) { kill(i); continue; } if (b.sleep && out < 0) continue; if (!b.sleep) { phys.step(b, K, h, blocked); phys.step(b, K, h, blocked); } b.m.position.copy(b.p); if (out > 0) b.m.position.y -= out * .3; b.m.quaternion.copy(b.q); b.m.scale.setScalar(b.s * (out > 0 ? 1 - out / .8 : 1)); } }
export function blastShards(x, z, r, pw = 8) { for (const b of live) { const dx = b.p.x - x, dz = b.p.z - z, d = Math.hypot(dx, dz); if (d > r) continue; const f = pw * (1 - d / r) + 1; b.v.x += dx / (d || 1) * f; b.v.z += dz / (d || 1) * f; b.v.y += f * .6; b.sleep = false; b.still = 0; } }
export function clearShards() { while (live.length) kill(0); for (const l of cache.values()) for (const p of l) p.geo.dispose(); cache.clear(); }
export const shardCount = () => live.length;
