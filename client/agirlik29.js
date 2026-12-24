// v29 beden ağırlığı: her canavarın klibinin üstüne fizik — nefes, hızlanınca öne yatma, durunca savrulma, vuruştan önce gerilip vururken gövdeyle inme.
// Klibi olmayan/yarı donuk modelde bile gövde ölü durmaz. Kemik adı bilinmese de çalışır: gövde kemiği ada, yoksa taşıdığı kemik sayısına göre bulunur.
import * as THREE from 'three';
const Q = new THREE.Quaternion(), R = new THREE.Quaternion(), I = new THREE.Quaternion(), X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), W = new THREE.Quaternion();
function bul(u, w) {
  const B = []; w.traverse(o => { if (o.isBone) B.push(o); }); if (B.length < 5) return u.ag = null; const say = b => { let n = 0; b.traverse(() => n++); return n; }, T = B.length;
  const ad = r => B.filter(b => r.test(b.name)), dal = B.filter(b => b.children.filter(c => c.isBone).length > 1).sort((a, b) => say(a) - say(b));
  let g = ad(/spine_?0?[23]|chest|torso|spine2|spine1|upper_?body|ribcage/i).filter(b => say(b) > T * .2).pop() || dal.find(b => say(b) >= T * .3 && b.parent?.isBone) || null; // omuzları taşıyan en küçük dal
  const bas = ad(/^(?!.*(end|nub|top|eye|jaw)).*head/i)[0] || null; if (!g) return u.ag = null;
  return u.ag = { L: [g, bas && bas !== g ? bas : null].filter(Boolean).map(o => ({ o, b: new THREE.Quaternion(), on: 0 })), p: 0, v: 0, y: 0, m: 0, f: Math.random() * 9, k: 1 };
}
export function agPre(u) { const A = u.ag; if (A) for (const l of A.L) if (l.on) { l.o.quaternion.copy(l.b); l.on = 0; } }
export function agPost(w, u, s, dt) {
  const A = u.ag === undefined ? bul(u, w) : u.ag; if (!A || dt <= 0) return; const n = performance.now() / 1000 + A.f, sz = Math.max(.7, Math.min(2.6, w.scale.y || 1)), at = s.dead ? -1 : s.atk; /* V30: vuruş ortasında ölünce iki hareket üst üste binip gövdeyi havaya yatırıyordu */
  const hz = (s.mv - A.m) / Math.max(dt, .008); A.m = s.mv; // hızlanma → öne/arkaya savrulma
  let h = s.mv * .1 + Math.max(-.3, Math.min(.3, hz * .035)), st = 60 / sz; if (at >= 0) { h += at < .34 ? -.34 * Math.sin(at / .34 * 1.57) : at < .56 ? .42 : .42 * (1 - (at - .56) / .44); st = at < .34 ? 90 : 260; } if (s.stun) h += .22 + Math.sin(n * 2.4) * .07;
  A.v += ((h - A.p) * st - A.v * 2 * Math.sqrt(st) * .62) * Math.min(dt, .033); A.p += A.v * Math.min(dt, .033); // az sönümlü yay: ağır gövde geç kalkar, taşar, oturur
  const ne = Math.sin(n * 1.9 / Math.sqrt(sz)) * .035 * (1 - s.mv * .6), sa = Math.sin(n * .63) * .06 * (1 - s.mv) * (at >= 0 ? 0 : 1); X.set(1, 0, 0).applyQuaternion(w.getWorldQuaternion(W));
  A.L.forEach((l, i) => { l.b.copy(l.o.quaternion); l.on = 1; l.o.parent.getWorldQuaternion(Q); I.copy(Q).invert(); R.setFromAxisAngle(X, i ? -A.p * .55 + ne * .5 : A.p + ne); const r = R.multiply(W.setFromAxisAngle(Y, i ? sa * 1.6 : sa)); l.o.quaternion.premultiply(I.multiply(r).multiply(Q)); });
}
