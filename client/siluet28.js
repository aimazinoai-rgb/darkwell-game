// v28: iri boss (kanat, gövde) kahramanı tamamen örtünce oyuncu kendini göremiyordu → örtülen kısım gövdenin içinden soğuk (V31: ateşte kaybolmasın) bir silüet olarak seçilir.
// Aynı geometri ve iskelet, yalnız "arkada kalan" pikseller (GreaterDepth). Kahramandan önce çizilir, böylece kendi gövdesi silüeti tetiklemez. Yalnız boss yakınken görünür.
import * as THREE from 'three';
let M = null, KM = null, HG = null, HM = null; const no = { get: () => false, set() { } };
/** V31: boss dövüşünde kendi kahramanımız bir bakışta seçilsin: bedenin görünen yüzüne soğuk kenar ışığı, ayağının altına aşınmış açık halka */
const kenarM = () => { if (KM) return KM; KM = new THREE.MeshBasicMaterial({ color: 0x9cc4f0, blending: THREE.AdditiveBlending, depthFunc: THREE.LessEqualDepth, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  KM.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vKn, vKv;').replace('#include <project_vertex>', `#include <project_vertex>
      #ifdef USE_SKINNING
      vKn = transformedNormal;
      #else
      vKn = normalMatrix * normal;
      #endif
      vKv = -mvPosition.xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vKn, vKv;').replace('#include <opaque_fragment>', 'float kf = 1. - abs(dot(normalize(vKn), normalize(vKv))); outgoingLight *= .07 + .75 * kf * kf * kf;\n#include <opaque_fragment>'); }; return KM; };
export function bossIsik(root, on) { let q = root.userData.bIs; if (!on) { if (q) for (const c of q) c.visible = false; return; }
  if (!q) { q = root.userData.bIs = []; const S = []; root.traverse(o => { if (o.isMesh && o.visible && o.name !== 'H_Sil' && !o.material?.transparent && o.geometry?.attributes.normal) S.push(o); }); const E = kenarM();
    for (const o of S) { const c = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, E) : new THREE.Mesh(o.geometry, E); if (o.isSkinnedMesh) { c.bindMode = o.bindMode; c.bind(o.skeleton, o.bindMatrix); } c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale); c.renderOrder = 92; c.frustumCulled = false; Object.defineProperty(c, 'castShadow', no); c.name = 'H_Sil'; o.parent.add(c); q.push(c); }
    HG ||= new THREE.PlaneGeometry(2.7, 2.7).rotateX(-Math.PI / 2); HM ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec2 u; void main(){ float r = length(u), a = atan(u.y, u.x), y = .5 + .5 * sin(a * 3. + 1.3 * sin(a * 5. + 1.)) * sin(a * 7. + .6), k = smoothstep(.09, .02, abs(r - .74 - .025 * sin(a * 9. + 2. * sin(a * 4.)))) * mix(.35, 1., y), i = smoothstep(.74, .2, r) * .16; gl_FragColor = vec4(.62, .76, .92, (k * .42 + i) * smoothstep(1., .86, r)); }' });
    const h = new THREE.Mesh(HG, HM); h.position.y = .05; h.renderOrder = 2; h.name = 'H_Sil'; Object.defineProperty(h, 'castShadow', no); root.add(h); q.push(h); }
  for (const c of q) c.visible = true; }
export function siluet(root, on) {
  let L = root.userData.sil; if (!on) { if (L) for (const c of L) c.visible = false; return; }
  if (!L) {
    M ||= new THREE.MeshBasicMaterial({ color: 0x35506e, blending: THREE.AdditiveBlending, depthFunc: THREE.GreaterDepth, depthWrite: false, fog: false, toneMapped: false });
    const S = []; root.traverse(o => { if (o.isMesh && o.visible && o.name !== 'H_Sil' && !o.material?.transparent && o.geometry?.attributes.position) S.push(o); }); L = root.userData.sil = [];
    for (const o of S) { o.renderOrder = 91; const c = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, M) : new THREE.Mesh(o.geometry, M); if (o.isSkinnedMesh) { c.bindMode = o.bindMode; c.bind(o.skeleton, o.bindMatrix); }
      c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale); c.renderOrder = 90; c.frustumCulled = false; Object.defineProperty(c, 'castShadow', no); c.name = 'H_Sil'; o.parent.add(c); L.push(c); } }
  for (const c of L) c.visible = true;
}
