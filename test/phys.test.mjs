import './seed.mjs'; import { test } from 'node:test'; import assert from 'node:assert/strict'; import * as THREE from 'three'; import { Phys, limbKick, limbPre, limbPost } from '../client/phys.js';
test('katı cisimler yere oturur, uyur, duvardan geçmez, sonunda silinir', () => {
  const P = new Phys(new THREE.Scene()), wall = (x) => x > 3; for (const k of ['rock', 'bone', 'wood', 'flesh', 'ice', 'clay', 'metal']) P.burst(k, 0, 0, 30, { sp: 9, up: 7 });
  let t0 = performance.now(), max = 0; for (let i = 0; i < 60 * 5; i++) { const t = performance.now(); P.update(1 / 60, wall); max = Math.max(max, performance.now() - t); } const ms = (performance.now() - t0) / 300;
  let n = 0, sl = 0; for (const k in P.P) for (const b of P.P[k].b) if (b) { n++; if (b.sleep) sl++; assert.ok(isFinite(b.p.x + b.p.y + b.q.w), k); assert.ok(b.p.y > -.1 && b.p.y < 1, `${k} y=${b.p.y}`); assert.ok(b.p.x < 3.2, k); }
  console.log(`# ${n} cisim, uyuyan ${sl}, ort ${ms.toFixed(3)} ms/kare`); assert.ok(sl > n * .85, `uyuyan ${sl}/${n}`);
  for (let i = 0; i < 60 * 12; i++) P.update(1 / 60, wall); for (const k in P.P) assert.equal(P.P[k].live, 0, k);
});
test('uzuv yayı söner ve pozu bozmaz', () => {
  const root = new THREE.Object3D(); let p = root; for (const n of ['hips', 'spine', 'upperarm', 'lowerarm', 'hand']) { const b = new THREE.Bone(); b.name = n; p.add(b); p = b; } root.updateMatrixWorld(true); const u = { root };
  limbKick(u, 1, 0, 12); let mx = 0; for (let i = 0; i < 180; i++) { limbPre(u); limbPost(u, 1 / 60); for (const l of u.limb) mx = Math.max(mx, l.th.length()); } assert.ok(mx > .1 && mx < 1.2, mx); assert.equal(u.limbE, 0); limbPre(u); for (const l of u.limb) assert.ok(Math.abs(l.o.quaternion.w - 1) < 1e-3);
});
test('kırılan nesne: model kendi parçalarına ayrılır, yere iner, süresi bitince silinir', async () => {
  const T = await import('three'), { shatter, tickShards, clearShards, shardCount } = await import('../client/kirik28.js'), { Phys } = await import('../client/phys.js'); const sc = new T.Scene(), g = new T.Group(); g.add(new T.Mesh(new T.CylinderGeometry(.3, .3, .9, 16, 4), new T.MeshBasicMaterial())); g.children[0].position.y = .45; sc.add(g);
  const n = shatter(sc, g, { n: 8, stave: 1 }), ph = new Phys(new T.Scene()); assert.ok(n >= 5 && n <= 8, 'parça ' + n); assert.equal(shardCount(), n); const P = sc.children.filter(c => c.isMesh); assert.equal(P.length, n); for (let t = 0; t < 4; t += .05) tickShards(ph, .05, null); for (const m of P) assert.ok(m.position.y > -.05 && m.position.y < .6, 'yerde ' + m.position.y);
  for (let t = 0; t < 12; t += .05) tickShards(ph, .05, null); assert.equal(shardCount(), 0); assert.equal(sc.children.filter(c => c.isMesh).length, 0); clearShards(); });
