// V30 kanatlar: üç modelden (tools/gt/b30/kanat.py) dokuz kanat. Renk nötr pişmiş dokuyla çarpılır, damar/tüy sapı maskesi kademeyle parlar.
import * as THREE from 'three';
import { model } from './esya30.js';
// [model, renk çarpanı, büyüklük]
const K = { 'Melek Kanatları': ['w_tuy', [1.5, 1.42, 1.28], .92], 'Ruh Kanatları': ['w_tuy', [.62, .82, 1.1], 1.02], 'Gölge Kanatları': ['w_tuy', [.24, .2, .27], 1.06], 'Fırtına Kanatları': ['w_tuy', [.95, .72, .4], 1.2],
  'Şeytan Kanatları': ['w_zar', [.62, .3, .27], .92], 'Ejder Kanatları': ['w_zar', [1.05, .55, .32], 1.08], 'Kıyamet Kanatları': ['w_zar', [.3, .2, .19], 1.24],
  'Peri Kanatları': ['w_kem', [.82, .92, .68], .92], 'Işık Kanatları': ['w_kem', [1.35, 1.3, 1.15], 1.16] };
const MER = { w_tuy: [.5625, .065, -.1834], w_zar: [.5055, -.0547, -.1372], w_kem: [.5645, .0034, -.1316] }, MT = new Map(), PAR = [0, .1, .9, 1.7];
/** hemen döner; model yüklenmemişse içi sonra dolar (userData.wait). Kanat çırpma: userData.flap [sol, sağ] */
export function kanatKur(name, W, up) {
  const root = new THREE.Group(), [ad, c, b] = K[name] || K['Şeytan Kanatları'], L = new THREE.Group(), R = new THREE.Group(); L.position.x = -.05; R.position.x = .05; root.add(L, R); root.userData.flap = [L, R]; root.userData.tier = W.tier;
  const kur = e => { const mk = name + up; let M = MT.get(mk); if (!M) { M = e.L[0].mat.clone(); M.color.setRGB(...c); if (M.emissiveMap) { M.emissive.setHex(W.glow); M.emissiveIntensity = PAR[W.tier] + up * .07; } MT.set(mk, M); }
    e.n = (e.n || 0) + 1; for (const [g, s] of [[L, -1], [R, 1]]) { const t = new THREE.Group(); t.scale.set(s * b, b, b); for (const q of e.L) { const o = new THREE.Mesh(q.geo, M); o.position.fromArray(MER[ad]); o.castShadow = true; o.frustumCulled = false; o.userData.shared = 1; t.add(o); } g.add(t); } };
  const r = model(ad); if (r?.e) kur(r.e); else if (r?.wait) root.userData.wait = r.wait.then(() => { const q = model(ad); if (q?.e) kur(q.e); }); return root;
}
