// Eşya ikonları ve karakter portresi: oyundaki gerçek 3D modellerden çizilir
import * as THREE from 'three';
/** yalnız ışıma alanı olan malzemelere ışıma ver (MeshBasic'e verilirse çizim çöker) */
const canEm = m => !!(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial);
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { forgeWeapon, forgeHelm, forgeJewel, realWep } from './forge.js';
import { esyaAd, esyaKur, esyaBirak } from './esya30.js';
import { itemVar } from '../shared/data.js';
import { A, RAR_COL, gltfPlayer, playLoop, heroPart, buildWings, buildPet, GLOW_COL, gearMesh } from './assets.js';
// zırh tabanlarının malzemesi: [renk, metallik, pürüz]
// dokunun kendi rengini (yeşil korucu kıyafeti) bastırıp taban malzemesinin rengini öne çıkarır
export function setIconEnv(env) { if (scene) scene.environment = env; }

let R = null, scene, cam, rt, rtP, L3;
const cache = new Map(), BOS = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; // model inene dek boş kare (eski çirkin parça görünmesin)
export function initIcons(renderer) {
  R = renderer; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(28, 1, .05, 50);
  const hl = new THREE.HemisphereLight(0xd8dcf0, 0x2a1a10, .8); scene.add(hl);
  const k = new THREE.DirectionalLight(0xfff0dc, 3.6); k.position.set(-2.2, 3.4, 3.2); scene.add(k);
  const r = new THREE.DirectionalLight(0xffa868, 4.2); r.position.set(3, 1.4, -2.6); scene.add(r); L3 = [hl, k, r];
  rt = new THREE.WebGLRenderTarget(192, 192, { samples: 4 }); rt.texture.colorSpace = THREE.SRGBColorSpace;
  rtP = new THREE.WebGLRenderTarget(400, 560, { samples: 4 }); rtP.texture.colorSpace = THREE.SRGBColorSpace;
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
  if (rar !== null) { const col = '#' + new THREE.Color(rar === 'exc' ? 0x3cff6a : RAR_COL[rar] || 0x888888).getHexString(); const gr = g.createRadialGradient(cv.width / 2, cv.height / 2, 4, cv.width / 2, cv.height / 2, cv.width * .7); gr.addColorStop(0, '#' + new THREE.Color(col).lerp(new THREE.Color(0x0c0908), .9).getHexString()); gr.addColorStop(.55, '#120d0b'); gr.addColorStop(1, '#060403'); g.fillStyle = gr; g.fillRect(0, 0, cv.width, cv.height); }
  const im = g.createImageData(cv.width, cv.height); for (let y = 0; y < cv.height; y++) im.data.set(px.subarray((cv.height - 1 - y) * cv.width * 4, (cv.height - y) * cv.width * 4), y * cv.width * 4);
  const tmp = document.createElement('canvas'); tmp.width = cv.width; tmp.height = cv.height; tmp.getContext('2d').putImageData(im, 0, 0); g.drawImage(tmp, 0, 0);
  return cv.toDataURL('image/png');
}
function glow(obj, rar) { obj.traverse(o => { if (!o.isMesh) return; o.material = o.material.clone(); if (rar >= 1 && !o.material.userData.gem) { o.material.emissive = canEm(o.material) && new THREE.Color(RAR_COL[rar]); o.material.emissiveIntensity = rar >= 3 ? .12 : .05; } }); }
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
  let obj = null, yaw = .6, pitch = .25, rw = null, ek = null;
  try {
    if ((ek = esyaAd(it)) && (ek = esyaKur(ek, { v: itemVar(it), cift: slot === 'gloves' || slot === 'boots' }))) { if (ek.g) { obj = ek.g; yaw = slot === 'chest' ? .38 : slot === 'helm' ? .5 : .25; pitch = .14; } else rw = ek; }
    else if (slot === 'wings') { obj = buildWings(it.base, it.up || 0); yaw = 0; pitch = .1; obj.traverse(o => { if (o.isSprite) o.visible = false; if (o.isMesh && o.material.emissiveIntensity != null) { o.material = o.material.clone(); o.material.emissiveIntensity *= .25; if (o.material.color) o.material.color.multiplyScalar(.55); } }); }
    else if (slot === 'pet') { obj = buildPet(it.base); yaw = .4; obj.traverse(o => { if (o.isSprite) o.material.opacity = .35; }); }
    else if (slot === 'weapon') { obj = new THREE.Group(); const w = forgeWeapon(it.base, itemVar(it), it.rarity); w.rotation.z = -.78; obj.add(w); yaw = .25; pitch = .1; }
    else if (slot === 'ring' || slot === 'amulet') { obj = forgeJewel(slot, it.base, itemVar(it), it.rarity); yaw = .3; pitch = .15; }
    else if (slot === 'helm' && (rw = realWep(it.base, itemVar(it))) && rw.g) { obj = new THREE.Group(); obj.add(rw.g); yaw = .55; pitch = .12; }
    else if (['chest', 'gloves', 'boots'].includes(slot) && (rw = realWep(it.base, itemVar(it))) && rw.g) { obj = new THREE.Group(); const q = gearMesh(rw.g, itemVar(it), it.up || 0); if (slot === 'gloves') q.rotation.z = -.7; obj.add(q); yaw = slot === 'chest' ? .4 : .7; pitch = .12; }
    else if (['chest', 'gloves', 'boots', 'helm'].includes(slot) && A.hero && (obj = heroPart(slot, it.rarity, it.up || 0, it.base))) { yaw = slot === 'helm' ? .5 : slot === 'chest' ? .35 : slot === 'gloves' ? 0 : .7; pitch = slot === 'boots' ? .5 : .15; if (slot === 'gloves') { obj.rotation.z = Math.PI / 2; obj.rotation.y = .4; } }
    else obj = jewel(slot, it.rarity);
  } catch (e) { obj = null; }
  if (obj && slot === 'weapon') obj.traverse(o => { if (o.isMesh && !o.userData.forged) { o.material = o.material.clone(); o.material.metalness = .6; o.material.roughness = .38; if (ug) { o.material.emissive = canEm(o.material) && new THREE.Color(GLOW_COL(ug)); o.material.emissiveIntensity = .35; } } });
  const url = obj ? snap(obj, rt, it.exc ? 'exc' : it.rarity, yaw, pitch, slot === 'weapon' ? .92 : slot === 'gloves' || slot === 'boots' ? .86 : slot === 'chest' || slot === 'helm' ? .84 : .92) : null; if (obj?.userData.esya) { esyaBirak(obj); obj.traverse(o => o.isMesh && o.material.dispose()); } const wt = rw?.wait || obj?.children[0]?.userData.wait; if (wt) { wt.then(() => { if (it.id != null) document.querySelectorAll(`img[data-w="${it.id}"]`).forEach(i => { i.src = itemIconURL(it) || i.src; }); }); } else cache.set(key, url); if (!url && rw?.wait) return BOS; if (obj) obj.traverse(o => { if (o.isMesh && o.userData.forged) o.geometry.dispose(); }); /* demirci geometrisi her ikon için yeni: GPU'da birikmesin */ return url;
}
/** Karakter portresi (bekleme duruşunda, giyilen eşyalarla) */
export function portraitURL(cls, race, RACE, look) {
  if (!R || !A.ok) return null; const w = gltfPlayer(cls, race, RACE, look); if (!w) return null;
  playLoop(w, 'Idle'); w.userData.mixer.update(.6); w.rotation.y = -.35;
  // portre ışığı: loş dolgu, soğuk yan ışık, sıcak kenar (eşya ikonlarının düz ışığı kahramanı oyuncak bebek gibi gösteriyordu)
  const o = L3.map(l => l.intensity); [.75, 2.6, 5].forEach((v, i) => L3[i].intensity = v); L3[1].position.set(3.5, 3, 2); const u = snap(w, rtP, null, 0, .1, .92); L3[1].position.set(-2.2, 3.4, 3.2); o.forEach((v, i) => L3[i].intensity = v); return u;
}

window.KP = portraitURL;
window.KI = itemIconURL;
