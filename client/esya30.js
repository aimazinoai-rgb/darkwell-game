// V30 eşya modelleri: yerde, çantada ve mücevherde aynı gerçek model (public/assets/esya30, üretici tools/gt/b30). Efsanevi ve üstü "usta" hâlini (_u) alır.
import * as THREE from 'three';
const AD = { 'Demir Eldiven': 'g_plaka', 'Pençe': 'g_pence', 'Eldiven': 'g_deri', 'Demir Çizme': 'b_plaka', 'Çizme': 'b_deri', 'Sandalet': 'b_sargi', 'Plaka Zırh': 'c_plaka', 'Zincir Zırh': 'c_zincir', 'Zırh': 'c_deri', 'Cübbe': 'c_cubbe', 'Kukuleta': 'h_kukul', 'Başlık': 'h_buyucu' };
const TON = [0xffffff, 0xb8b2ac, 0xd8b894, 0xc89a88, 0xa8b4c8, 0xe0d4b4, 0x9c9690, 0xd0c6ae]; // işçilik tonu: aynı tabanın eşyaları birbirinden ayrılsın
const WC = new Map(); let LD = null, LOW = false;
/** @param {THREE.Loader} loader ana glTF yükleyici */
export function initEsya(loader, low) { LD = loader; LOW = low; }
/** eşyanın model adı; bu dosyada modeli yoksa null (silah, miğfer, yüzük kendi yolunda) */
export const esyaAd = it => { const a = AD[it.base]; return a ? a + (it.rarity >= 3 || it.set || it.exc ? '_u' : '') : null; };
export const dropAd = d => d.kind === 'jewel' ? 'm_' + d.j : d.kind === 'lgem' ? 'm_efsane' : d.kind === 'comp' ? 'k_' + d.c : null;
/** hazırsa {e}, değilse {wait}; yüklenemezse null */
function al(ad) {
  let e = WC.get(ad); if (e) { WC.delete(ad); WC.set(ad, e); return e.bad ? null : e.L ? { e } : { wait: e.p }; } if (!LD) return null;
  e = { L: null, p: null }; WC.set(ad, e);
  e.p = LD.loadAsync(`assets/esya30/${ad}.glb`).then(g => { g.scene.updateMatrixWorld(true); const L = []; g.scene.traverse(o => { if (!o.isMesh) return; const m = o.material; { const p = o.geometry.attributes.position, q = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { q[i * 3] = p.getX(i); q[i * 3 + 1] = p.getY(i); q[i * 3 + 2] = p.getZ(i); } o.geometry.setAttribute('position', new THREE.BufferAttribute(q, 3)); } /* 16 bitlik konum 1 birimi aşınca taşar */ o.geometry.applyMatrix4(o.matrixWorld); for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) m[k].anisotropy = 4; m.envMapIntensity = 1.15; if (m.emissiveMap) m.emissiveIntensity = 1.6; L.push({ geo: o.geometry, mat: m, tas: o.name === 'tas', ad: o.name }); }); e.L = L; e.box = new THREE.Box3(); for (const q of L) { q.geo.computeBoundingBox(); e.box.union(q.geo.boundingBox); }
    for (const [k, o] of WC) { if (WC.size <= (LOW ? 16 : 44)) break; if (!o.L || o === e || o.n > 0) continue; WC.delete(k); for (const q of o.L) { q.geo.dispose(); for (const t of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) q.mat[t]?.dispose(); q.mat.dispose(); } } // yerde duran (n > 0) silinmez
  }).catch(() => { e.bad = 1; });
  return { wait: e.p };
}
export { al as esyaAl };
/** model kopyası: hex = taşın rengi, v = D.itemVar, cift = eldiven/çizme teki yanına aynası. Döner: {g}|{wait}|null. Bırakırken esyaBirak(g). */
export function esyaKur(ad, { hex = 0, v = 0, cift = false } = {}) {
  const r = al(ad); if (!r || r.wait) return r; const { e } = r, g = new THREE.Group(), sz = e.box.getSize(new THREE.Vector3());
  const M = e.L.map(q => { const m = q.mat.clone(); if (q.tas && hex) { m.color.setHex(hex).lerp(new THREE.Color(0xffffff), .12); m.emissive.setHex(hex); m.emissiveIntensity = .9; } else if (!q.tas) m.color.setHex(TON[v & 7]); return m; });
  const tek = s => { const t = new THREE.Group(); e.L.forEach((q, i) => { const o = new THREE.Mesh(q.geo, M[i]); o.castShadow = true; o.userData.shared = 1; t.add(o); }); t.scale.x = s; g.add(t); return t; };
  if (cift) { const a = tek(1), b = tek(-1), w = sz.x * .56; a.position.set(w, 0, 0); a.rotation.z = -.10; b.position.set(-w, -.01, -sz.z * .22); b.rotation.z = .10; b.rotation.y = -.35; a.rotation.y = .2; } else tek(1);
  e.n = (e.n || 0) + 1; g.userData.esya = e; g.userData.boy = sz; return { g };
}
export const model = al;
export const esyaBirak = g => { const e = g.userData.esya; if (e) { e.n--; g.userData.esya = null; } };
