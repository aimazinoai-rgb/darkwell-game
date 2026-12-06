// Eşya ikonları ve karakter portresi: oyundaki gerçek 3D modellerden çizilir
import * as THREE from 'three';
/** yalnız ışıma alanı olan malzemelere ışıma ver (MeshBasic'e verilirse çizim çöker) */
const canEm = m => !!(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial);
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { forgeWeapon, forgeHelm, forgeJewel } from './forge.js';
import { itemVar } from '../shared/data.js';
import { A, srcNode, WEAPON_VIS, HELM_VIS, PART_VIS, RAR_COL, gltfPlayer, playLoop, heroPart, buildWings, buildPet, GLOW_COL } from './assets.js';
// zırh tabanlarının malzemesi: [renk, metallik, pürüz]
const ARMOR_T = { 'Zırh': [0x7a5034, .1, .7], 'Cübbe': [0x4a2a5a, 0, .9], 'Zincir Zırh': [0x9a9aa0, .85, .45], 'Plaka Zırh': [0xc8ccd4, 1, .32], 'Eldiven': [0x6a4428, .1, .7], 'Pençe': [0x3a3434, .6, .5], 'Demir Eldiven': [0xb8bcc4, 1, .35], 'Çizme': [0x5a3a24, .1, .75], 'Sandalet': [0xa07a50, 0, .8], 'Demir Çizme': [0xb0b4bc, 1, .35] };
// dokunun kendi rengini (yeşil korucu kıyafeti) bastırıp taban malzemesinin rengini öne çıkarır
function desat(m) { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#ifdef USE_MAP\n vec4 sampledDiffuseColor = texture2D( map, vMapUv ); float lu = dot(sampledDiffuseColor.rgb, vec3(.3,.59,.11)); diffuseColor *= vec4(vec3(lu) * 1.35, sampledDiffuseColor.a);\n#endif'); }; m.customProgramCacheKey = () => 'desat'; m.needsUpdate = true; }
export function setIconEnv(env) { if (scene) scene.environment = env; }

let R = null, scene, cam, rt, rtP;
const cache = new Map();
export function initIcons(renderer) {
  R = renderer; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(28, 1, .05, 50);
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x302018, 2.2));
  const k = new THREE.DirectionalLight(0xffffff, 3); k.position.set(2, 3, 4); scene.add(k);
  const r = new THREE.DirectionalLight(0xffb070, 2.5); r.position.set(-3, 1, -3); scene.add(r);
  rt = new THREE.WebGLRenderTarget(160, 160, { samples: 4 }); rt.texture.colorSpace = THREE.SRGBColorSpace;
  rtP = new THREE.WebGLRenderTarget(256, 320, { samples: 4 }); rtP.texture.colorSpace = THREE.SRGBColorSpace;
}
function snap(obj, target, rar, yaw = .6, pitch = .25, pad = 1.15) {
  scene.add(obj); obj.updateMatrixWorld(true);
  const box = new THREE.Box3(); obj.traverse(o => { if (o.isMesh && o.visible) { let bb; if (o.isSkinnedMesh) { o.computeBoundingBox(); bb = o.boundingBox; } else { o.geometry.computeBoundingBox(); bb = o.geometry.boundingBox; } box.union(bb.clone().applyMatrix4(o.matrixWorld)); } });
  const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3()).length() * pad;
  cam.aspect = target.width / target.height; cam.updateProjectionMatrix();
  const d = sz / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
  cam.position.set(c.x + Math.sin(yaw) * d, c.y + Math.sin(pitch) * d, c.z + Math.cos(yaw) * d); cam.lookAt(c);
  const prevT = R.getRenderTarget(), prevC = R.getClearColor(new THREE.Color()), prevA = R.getClearAlpha(), prevS = R.shadowMap.enabled;
  R.shadowMap.enabled = false; R.setRenderTarget(target); R.setClearColor(0, 0); R.clear(); R.render(scene, cam);
  const px = new Uint8Array(target.width * target.height * 4); R.readRenderTargetPixels(target, 0, 0, target.width, target.height, px);
  R.setRenderTarget(prevT); R.setClearColor(prevC, prevA); R.shadowMap.enabled = prevS; scene.remove(obj);
  const cv = document.createElement('canvas'); cv.width = target.width; cv.height = target.height; const g = cv.getContext('2d');
  if (rar !== null) { const col = '#' + new THREE.Color(rar === 'exc' ? 0x3cff6a : RAR_COL[rar] || 0x888888).getHexString(); const gr = g.createRadialGradient(cv.width / 2, cv.height / 2, 4, cv.width / 2, cv.height / 2, cv.width * .7); gr.addColorStop(0, col + '66'); gr.addColorStop(.6, '#1a0e08'); gr.addColorStop(1, '#080402'); g.fillStyle = gr; g.fillRect(0, 0, cv.width, cv.height); }
  const im = g.createImageData(cv.width, cv.height); for (let y = 0; y < cv.height; y++) im.data.set(px.subarray((cv.height - 1 - y) * cv.width * 4, (cv.height - y) * cv.width * 4), y * cv.width * 4);
  const tmp = document.createElement('canvas'); tmp.width = cv.width; tmp.height = cv.height; tmp.getContext('2d').putImageData(im, 0, 0); g.drawImage(tmp, 0, 0);
  return cv.toDataURL('image/png');
}
function glow(obj, rar) { obj.traverse(o => { if (!o.isMesh) return; o.material = o.material.clone(); if (rar >= 1) { o.material.emissive = canEm(o.material) && new THREE.Color(RAR_COL[rar]); o.material.emissiveIntensity = rar >= 3 ? .35 : .12; } }); }
function partObj(model, part, rar) {
  const src = A.chars[model]; if (!src) return null; const c = SkeletonUtils.clone(src.scene);
  c.traverse(o => { if (o.isMesh) o.visible = new RegExp('_' + part).test(o.name + ' ' + (o.parent ? o.parent.name : '')); });
  glow(c, rar); return c;
}
function jewel(slot, rar) {
  const g = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: 0xd8a838, metalness: 1, roughness: .25 }), gem = new THREE.MeshStandardMaterial({ color: RAR_COL[Math.max(0, rar)], emissive: RAR_COL[Math.max(0, rar)], emissiveIntensity: .5, metalness: .2, roughness: .1 });
  if (slot === 'ring') { const t = new THREE.Mesh(new THREE.TorusGeometry(.5, .11, 16, 40), gold); t.rotation.x = 1.1; g.add(t); const s = new THREE.Mesh(new THREE.OctahedronGeometry(.2), gem); s.position.set(0, .5, .15); g.add(s); }
  else { const ch = new THREE.Mesh(new THREE.TorusGeometry(.6, .03, 8, 48), gold); g.add(ch); const p = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .08, 6), gold); p.rotation.x = Math.PI / 2; p.position.y = -.75; g.add(p); const s = new THREE.Mesh(new THREE.OctahedronGeometry(.17), gem); s.position.set(0, -.75, .08); g.add(s); }
  return g;
}
/** Eşya ikonu (data URL) — modeller yüklenmediyse null */
export function itemIconURL(it) {
  if (!R || !A.ok) return null; const slot = it.slot === 'ring1' || it.slot === 'ring2' ? 'ring' : it.slot, ug = (it.up || 0) >= 13 ? 13 : (it.up || 0) >= 11 ? 11 : (it.up || 0) >= 9 ? 9 : (it.up || 0) >= 7 ? 7 : 0, key = slot + '|' + it.base + '|' + it.rarity + '|' + ug + '|' + (it.exc ? 1 : 0) + '|' + itemVar(it);
  if (cache.has(key)) return cache.get(key);
  let obj = null, yaw = .6, pitch = .25;
  try {
    if (slot === 'wings') { obj = buildWings(it.base, it.up || 0); yaw = 0; pitch = .1; obj.traverse(o => { if (o.isSprite) o.visible = false; if (o.isMesh && o.material.emissiveIntensity != null) { o.material = o.material.clone(); o.material.emissiveIntensity *= .25; if (o.material.color) o.material.color.multiplyScalar(.55); } }); }
    else if (slot === 'pet') { obj = buildPet(it.base); yaw = .4; obj.traverse(o => { if (o.isSprite) o.material.opacity = .35; }); }
    else if (slot === 'weapon') { obj = new THREE.Group(); const w = forgeWeapon(it.base, itemVar(it), it.rarity); w.rotation.z = -.78; obj.add(w); yaw = .25; pitch = .1; }
    else if (slot === 'helm') { obj = forgeHelm(it.base, itemVar(it), it.rarity); yaw = .5; pitch = .3; }
    else if (slot === 'ring' || slot === 'amulet') { obj = forgeJewel(slot, it.base, itemVar(it), it.rarity); yaw = .3; pitch = .15; }
    else if (['chest', 'gloves', 'boots', 'helm'].includes(slot) && A.hero && (obj = heroPart(slot, it.rarity, it.up || 0))) { const T = ARMOR_T[it.base], tv = itemVar(it), tier = tv >> 3, st = tv & 7; if (T) obj.traverse(o => { if (!o.isMesh || !o.visible) return; const m = o.material; m.color.set(T[0]).multiplyScalar(1.25).offsetHSL(((st % 3) - 1) * .03, 0, (tier - 2) * .03); m.metalness = T[1]; desat(m); m.roughness = T[2] - tier * .05; if (T[1] > .5 && m.roughnessMap == null) m.roughness = Math.max(.2, m.roughness); if (tier >= 4) m.color.lerp(new THREE.Color(0xc89a40), .25); }); yaw = slot === 'helm' ? .5 : slot === 'chest' ? .35 : slot === 'gloves' ? 0 : .7; pitch = slot === 'boots' ? .5 : .15; if (slot === 'gloves') { obj.rotation.z = Math.PI / 2; obj.rotation.y = .4; } }
    else if (slot === 'weapon') { const n = srcNode(WEAPON_VIS[it.base] || '1H_Sword'); if (n) { obj = new THREE.Group(); const c = n.clone(true); c.position.set(0, 0, 0); c.quaternion.identity(); c.rotation.z = -.78; c.traverse(o => o.visible = true); glow(c, it.rarity); obj.add(c); yaw = .1; pitch = .1; } }
    else if (slot === 'helm') { const n = srcNode(HELM_VIS[it.base] || 'Knight_Helmet'); if (n) { obj = new THREE.Group(); const c = n.clone(true); c.position.set(0, 0, 0); c.quaternion.identity(); c.traverse(o => o.visible = true); glow(c, it.rarity); obj.add(c); } }
    else if (PART_VIS[slot]) { const [m, part] = PART_VIS[slot][it.base] || Object.values(PART_VIS[slot])[0]; obj = partObj(m, part, it.rarity); yaw = slot === 'chest' ? .3 : .9; }
    else obj = jewel(slot, it.rarity);
  } catch (e) { obj = null; }
  if (obj && slot === 'weapon') obj.traverse(o => { if (o.isMesh && !o.userData.forged) { o.material = o.material.clone(); o.material.metalness = .6; o.material.roughness = .38; if (ug) { o.material.emissive = canEm(o.material) && new THREE.Color(GLOW_COL(ug)); o.material.emissiveIntensity = .35; } } });
  const url = obj ? snap(obj, rt, it.exc ? 'exc' : it.rarity, yaw, pitch, slot === 'weapon' ? .92 : slot === 'gloves' ? .8 : 1.1) : null; cache.set(key, url); if (obj) obj.traverse(o => { if (o.isMesh && o.userData.forged) o.geometry.dispose(); }); /* demirci geometrisi her ikon için yeni: GPU'da birikmesin */ return url;
}
/** Karakter portresi (bekleme duruşunda, giyilen eşyalarla) */
export function portraitURL(cls, race, RACE, look) {
  if (!R || !A.ok) return null; const w = gltfPlayer(cls, race, RACE, look); if (!w) return null;
  playLoop(w, 'Idle'); w.userData.mixer.update(.6); w.rotation.y = -.35;
  return snap(w, rtP, null, 0, .12, .95);
}

window.KP = portraitURL;
window.KI = itemIconURL;
