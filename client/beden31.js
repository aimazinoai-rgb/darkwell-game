// V31 sınıf bedeni: siyah siluetten sınıfı tanıtan oran, duruş ve imza parçası (model tools/gt/b31, public/assets/esya30/i_<sınıf>.glb).
import * as THREE from 'three';
import { esyaAl } from './esya30.js';
/* b: kök [en, boy]; k: kemik ölçeği (zincirleme çarpılır); d: duruş, derece [öne eğilme, dışa açılma]; imza parçası omuzluk ve pelerinin yerini alır; gr: takılan eşya zırhının tonu */
export const B31 = {
  barb: { b: [1.07, 1.05], k: { spine_03: 1.13, clavicle_l: 1.1, clavicle_r: 1.1, upperarm_l: 1.06, upperarm_r: 1.06, hand_l: 1.06, hand_r: 1.06, thigh_l: 1.05, thigh_r: 1.05 },
    d: { spine_02: [7, 0], spine_03: [6, 0], neck_01: [-6, 0], Head: [-4, 0], upperarm_l: [0, 14], upperarm_r: [0, 14] }, imza: 'i_barb', pelerinsiz: 1, gr: 0xb08478 },
  necro: { b: [.93, 1.07], k: { spine_03: .94, neck_01: 1.06, clavicle_l: .93, clavicle_r: .93, upperarm_l: .93, upperarm_r: .93, lowerarm_l: 1.05, lowerarm_r: 1.05, hand_l: 1.1, hand_r: 1.1, thigh_l: .94, thigh_r: .94 },
    d: { spine_01: [4, 0], spine_02: [8, 0], spine_03: [12, 0], neck_01: [6, 0], Head: [-20, 0], upperarm_l: [-10, -3], upperarm_r: [-10, -3] }, imza: 'i_necro', gr: 0x8c9676 },
  druid: { b: [1.09, .99], k: { spine_03: 1.08, neck_01: 1.04, clavicle_l: 1.08, clavicle_r: 1.08, upperarm_l: 1.05, upperarm_r: 1.05, lowerarm_l: 1.08, lowerarm_r: 1.08, hand_l: 1.08, hand_r: 1.08, thigh_l: 1.07, thigh_r: 1.07, calf_l: 1.05, calf_r: 1.05 },
    d: { spine_01: [3, 0], spine_02: [6, 0], spine_03: [5, 0], neck_01: [-4, 0], Head: [-8, 0], upperarm_l: [0, 9], upperarm_r: [0, 9] }, imza: 'i_druid', pelerinsiz: 1, gr: 0x7c8a5a },
};
/** raceBody'nin sıfırladığı kemikler */
export const IRK = new Set(['spine_02', 'spine_03', 'neck_01', 'Head', 'upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r', 'hand_l', 'hand_r', 'thigh_l', 'thigh_r', 'calf_l', 'calf_r']);
const R = Math.PI / 180, X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1), P = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
/** kemik oranları (ırk bedeninin üstüne). raceBody'nin sıfırlamadığı kemiği önce 1'e çeker, yoksa her kuşanışta büyür */
export function oran(u) { const t = B31[u.cls]; if (!t || u.npc || u.mon) return; u.root.scale.x *= t.b[0]; u.root.scale.z *= t.b[0]; u.root.scale.y *= t.b[1]; for (const k in t.k) { const b = u.bones[k]; if (b) (IRK.has(k) ? b.scale : b.scale.setScalar(1)).multiplyScalar(t.k[k]); } }
/** duruş: klibin üstüne, dünya ekseninde; yaw = bedenin baktığı yön. sakla(o): karıştırıcıdan önce geri alınacak kemik */
export function durus(u, yaw, guc, sakla) {
  const t = B31[u.cls]; if (!t || guc < .02) return; q1.setFromAxisAngle(Y, yaw);
  for (const k in t.d) { const o = u.bones[k]; if (!o) continue; const [e, a] = t.d[k], s = k.endsWith('_l') ? 1 : k.endsWith('_r') ? -1 : 0; sakla(o); o.parent.updateWorldMatrix(true, false); o.parent.getWorldQuaternion(P);
    if (e) { v.copy(X).applyQuaternion(q1); don(o, v, e * R * guc); } if (a && s) { v.copy(Z).applyQuaternion(q1); don(o, v, a * s * R * guc); } }
}
function don(o, ax, a) { q2.setFromAxisAngle(ax, a); o.quaternion.premultiply(P.clone().invert().multiply(q2).multiply(P)); }
/** imza parçası: düğüm adı = kemik; '.demir' = yalnız göğüs zırhı kuşanınca. Döner: {g:[[kemik, ağ]]} | {wait} | null */
export function imza(u, L) { const t = B31[u.cls]; if (!t?.imza || u.npc || u.mon) return null; const r = esyaAl(t.imza); if (!r || r.wait) return r; r.e.n = Math.max(1, r.e.n || 0); return { g: r.e.L.filter(q => L.cr >= 1 || !/demir/.test(q.ad)).map(q => [q.ad.replace(/\.?demir/, ''), new THREE.Mesh(q.geo, q.mat)]) }; }
/** sınıfın tek ana rengi (halka ve kenar ışığı) */
export const SRENK = { barb: 0xff6a3a, sorc: 0x9a7cff, hunter: 0xd8b070, plague: 0xc8d848, necro: 0x7ff0b8, crusader: 0xffd878, monk: 0xffa838, bloodknight: 0xff4458, tempest: 0x68c8ff, druid: 0xa8d060, alch: 0xf0a060 };
