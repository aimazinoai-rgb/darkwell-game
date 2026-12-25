// v28: iri boss (kanat, gövde) kahramanı tamamen örtünce oyuncu kendini göremiyordu → örtülen kısım gövdenin içinden soğuk (V31: ateşte kaybolmasın) bir silüet olarak seçilir.
// Aynı geometri ve iskelet, yalnız "arkada kalan" pikseller (GreaterDepth). Kahramandan önce çizilir, böylece kendi gövdesi silüeti tetiklemez. Yalnız boss yakınken görünür.
import * as THREE from 'three'; import { KIS } from './assets.js';
const BEYAZ = new THREE.Color(1, 1, 1); let M = null, HG = null, HM = null; const no = { get: () => false, set() { } };
/** görünüş yenilenince (yüz sonradan gelir, eşya değişir) eski kopyalar atılır */
const taze = (root, k) => { const u = root.userData; if (u[k] && u[k + 'S'] !== u.skins) { for (const c of u[k]) c.removeFromParent(); u[k] = null; } u[k + 'S'] = u.skins; };
const esle = L => { for (const c of L) if (c._o) { c.geometry = c._o.geometry; c.morphTargetInfluences = c._o.morphTargetInfluences; } };
/** guc 0..1: boss dövüşünde tam, kalabalıkta düşman sayısıyla artar; renk = sınıfın ana rengi. Işık malzemede (assets.charShade), burada yalnız açılır ve ayak halkası konur */
export function bossIsik(root, on, guc = 1, renk = 0x9cc4f0, P) { const u = root.userData; KIS.p.value.set(P.x, 0, P.y, on ? guc : 0); if (u.kiS !== u.skins || !u.hlk) { u.kiS = u.skins; root.traverse(o => { if (o.isMesh && o.name !== 'H_Hair') for (const m of [].concat(o.material)) if (m?.userData.ki) m.userData.ki.value = 1; }); }
  if (!u.hlk) { HG ||= new THREE.PlaneGeometry(2.2, 2.2).rotateX(-Math.PI / 2); HM ||= new THREE.ShaderMaterial({ uniforms: { k: { value: 1 }, c: { value: new THREE.Color() } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float k; uniform vec3 c; varying vec2 u; void main(){ float r = length(u), a = atan(u.y, u.x), y = .5 + .5 * sin(a * 3. + 1.3 * sin(a * 5. + 1.)) * sin(a * 7. + .6), h = smoothstep(.05, .01, abs(r - .74 - .025 * sin(a * 9. + 2. * sin(a * 4.)))) * mix(.35, 1., y), i = smoothstep(.74, .2, r) * .07; gl_FragColor = vec4(c, k * (h * .5 + i) * smoothstep(1., .86, r)); }' });
    
    u.hlk = new THREE.Mesh(HG, HM); u.hlk.position.y = .05; u.hlk.renderOrder = 2; u.hlk.name = 'H_Sil'; Object.defineProperty(u.hlk, 'castShadow', no); root.add(u.hlk); }
  u.hlk.visible = on; KIS.c.value.set(renk); HM.uniforms.k.value = guc; HM.uniforms.c.value.set(renk).lerp(BEYAZ, .2); }
export function siluet(root, on) {
  taze(root, 'sil'); let L = root.userData.sil; if (!on) { if (L) for (const c of L) c.visible = false; return; }
  if (!L) {
    M ||= new THREE.MeshBasicMaterial({ color: 0x35506e, blending: THREE.AdditiveBlending, depthFunc: THREE.GreaterDepth, depthWrite: false, fog: false, toneMapped: false });
    const S = []; root.traverse(o => { if (o.isMesh && o.visible && o.name !== 'H_Sil' && !o.material?.transparent && o.geometry?.attributes.position) S.push(o); }); L = root.userData.sil = [];
    for (const o of S) { o.renderOrder = 91; const c = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, M) : new THREE.Mesh(o.geometry, M); if (o.isSkinnedMesh) { c.bindMode = o.bindMode; c.bind(o.skeleton, o.bindMatrix); }
      c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale); c.renderOrder = 90; c.frustumCulled = false; Object.defineProperty(c, 'castShadow', no); c.name = 'H_Sil'; c._o = o; o.parent.add(c); L.push(c); } }
  esle(L); for (const c of L) c.visible = true;
}
