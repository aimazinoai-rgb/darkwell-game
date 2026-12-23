// v28: iri boss (kanat, gövde) kahramanı tamamen örtünce oyuncu kendini göremiyordu → örtülen kısım gövdenin içinden sıcak bir silüet olarak seçilir.
// Aynı geometri ve iskelet, yalnız "arkada kalan" pikseller (GreaterDepth). Kahramandan önce çizilir, böylece kendi gövdesi silüeti tetiklemez. Yalnız boss yakınken görünür.
import * as THREE from 'three';
let M = null; const no = { get: () => false, set() { } };
export function siluet(root, on) {
  let L = root.userData.sil; if (!on) { if (L) for (const c of L) c.visible = false; return; }
  if (!L) {
    M ||= new THREE.MeshBasicMaterial({ color: 0x5c2c12, blending: THREE.AdditiveBlending, depthFunc: THREE.GreaterDepth, depthWrite: false, fog: false, toneMapped: false });
    const S = []; root.traverse(o => { if (o.isMesh && o.visible && !o.material?.transparent && o.geometry?.attributes.position) S.push(o); }); L = root.userData.sil = [];
    for (const o of S) { o.renderOrder = 91; const c = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, M) : new THREE.Mesh(o.geometry, M); if (o.isSkinnedMesh) { c.bindMode = o.bindMode; c.bind(o.skeleton, o.bindMatrix); }
      c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale); c.renderOrder = 90; c.frustumCulled = false; Object.defineProperty(c, 'castShadow', no); c.name = 'H_Sil'; o.parent.add(c); L.push(c); } }
  for (const c of L) c.visible = true;
}
