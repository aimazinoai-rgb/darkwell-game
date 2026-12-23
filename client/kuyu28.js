// v28 Kanlı Kuyu: meydanın ortasındaki kan kuyusu. Dört köşedeki kurban yerlerinden gelen kan olukları burada birleşir; Malgor'un ruhları bu kuyudan çıkar (malgor28.js 'ruh').
// Üstünden yürünür (bilezik alçak), dövüşü engellemez.
import * as THREE from 'three';
import { pbrSet } from './assets.js'; import { noiseTex } from './fx.js';
const RR = 2.7;
export function bloodWell(cx, cz, half) {
  const g = new THREE.Group(); g.position.set(cx, 0, cz); const u = { t: { value: 0 }, n: { value: noiseTex() } };
  const blood = new THREE.MeshStandardMaterial({ color: 0x1e0101, roughness: .2, metalness: 0, emissive: 0x160000, emissiveIntensity: 1 });
  blood.onBeforeCompile = s => { s.uniforms.uKt = u.t; s.uniforms.uKn = u.n; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = (modelMatrix * vec4(position, 1.)).xz;'); /* ağır akan yüzey: gürültüden eğim */
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vK; uniform float uKt; uniform sampler2D uKn; float kH(vec2 p){ return texture2D(uKn, p * .11 + uKt * vec2(.012, .008)).r + .5 * texture2D(uKn, p * .27 - uKt * vec2(.01, .017)).r; }').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nfloat kh = kH(vK); vec3 kn = vec3(kH(vK + vec2(.06, 0.)) - kh, .09, kH(vK + vec2(0., .06)) - kh); normal = normalize((viewMatrix * vec4(normalize(kn), 0.)).xyz); diffuseColor.rgb *= .6 + kh * .7;'); };
  const stone = new THREE.MeshStandardMaterial({ color: 0x6a5a50, roughness: .95 }); pbrSet('castle_brick_broken_06').then(t => { if (!t) return; stone.map = t.map; stone.normalMap = t.normalMap; stone.needsUpdate = true; }).catch(() => { });
  const pool = new THREE.Mesh(new THREE.CircleGeometry(RR, 40).rotateX(-Math.PI / 2), blood); pool.position.y = .07; pool.receiveShadow = true; g.add(pool);
  const N = 22, im = new THREE.InstancedMesh(new THREE.BoxGeometry(.82, .3, .55, 2, 1, 1), stone, N * 2), m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N * 2; i++) { const o = i >= N, a = (i % N + (o ? .5 : 0)) / N * 6.283, r = RR + (o ? .62 : .12); q.setFromAxisAngle(Y, -a + 1.5708 + (R() - .5) * .12); m.compose(new THREE.Vector3(Math.cos(a) * r, (o ? .02 : .09) + R() * .05, Math.sin(a) * r), q, new THREE.Vector3(o ? 1.12 : .95, .8 + R() * .3, 1)); im.setMatrixAt(i, m); }
  im.castShadow = im.receiveShadow = true; g.add(im);
  const L = half * 1.414 - RR - 3.4; for (let k = 0; k < 4; k++) { const a = k * 1.5708 + .7854, c = new THREE.Group(); c.rotation.y = -a; const rim = new THREE.Mesh(new THREE.BoxGeometry(L, .1, .62), stone), fl = new THREE.Mesh(new THREE.PlaneGeometry(L, .3).rotateX(-Math.PI / 2), blood); rim.position.set(RR + .5 + L / 2, .005, 0); fl.position.set(RR + .5 + L / 2, .062, 0); rim.receiveShadow = fl.receiveShadow = true; c.add(rim, fl); g.add(c); }
  g.userData.tick = dt => { u.t.value += dt; }; return g;
}
