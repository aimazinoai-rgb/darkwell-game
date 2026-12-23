// v28 koşu: hazır klip boyunun 1,7 katı adım atıyor, oyun hızında ağır çekim sıçrayışa dönüyordu. Klip bir kez yeniden yazılır:
// bacak salınımı kısalır (tempo gaitOf ile kendiliğinden artar), gövde dikleşir, kalça her karede yere göre yeniden oturur.
import * as THREE from 'three';
const Q = THREE.Quaternion, V = THREE.Vector3, UP = new V(0, 1, 0);
export function tightenRun(clip, scene, step = .46, lean = .5) {
  const R = scene.clone(true), B = {}, T = Object.fromEntries(clip.tracks.map(t => [t.name, t])), pel = T['pelvis.position']; R.traverse(o => { if (o.isBone) B[o.name] = o; }); if (!pel || !B.ball_l || !B.Head) return clip;
  const N = pel.times.length, mx = new THREE.AnimationMixer(R), pose = c => { mx.stopAllAction(); mx.clipAction(c).play(); }, at = i => { mx.setTime(Math.min(pel.times[i], clip.duration * .9999)); R.updateMatrixWorld(true); }, wp = n => B[n].getWorldPosition(new V()), low = () => Math.min(wp('ball_l').y, wp('ball_r').y);
  pose(clip); const lo0 = [], hp = new V(); for (let i = 0; i < N; i++) { at(i); lo0.push(low()); hp.add(wp('Head').sub(wp('pelvis'))); } const base = Math.min(...lo0);
  for (const s of ['l', 'r']) for (const b of ['thigh', 'calf', 'foot', 'ball']) { const t = T[`${b}_${s}.quaternion`]; if (!t || t.times.length < 3) continue; const v = t.values, m = [0, 0, 0, 0], q0 = new Q().fromArray(v), a = new Q(), n = v.length / 4;
    for (let i = 0; i < n; i++) { const g = a.fromArray(v, i * 4).dot(q0) < 0 ? -1 : 1; for (let j = 0; j < 4; j++) m[j] += g * v[i * 4 + j]; } const mean = new Q(...m).normalize(); for (let i = 0; i < n; i++) mean.clone().slerp(a.fromArray(v, i * 4), b === 'calf' ? (1 + step) / 2 : step).toArray(v, i * 4); }
  hp.normalize(); const fix = new Q().setFromUnitVectors(hp, hp.clone().lerp(UP, lean).normalize()), half = new Q().slerp(fix, .5), pq = new Q(); at(0);
  for (const [n, r] of [['spine_01', half], ['spine_02', half], ['neck_01', half.clone().invert()]]) { const t = T[n + '.quaternion']; if (!t) continue; B[n].parent.getWorldQuaternion(pq); const l = pq.clone().invert().multiply(r).multiply(pq), a = new Q(); for (let i = 0; i < t.values.length; i += 4) l.clone().multiply(a.fromArray(t.values, i)).toArray(t.values, i); }
  const up = B.pelvis.parent.getWorldQuaternion(new Q()).invert(), sc = B.pelvis.parent.getWorldScale(new V()).y, d = new V(); pose(clip = new THREE.AnimationClip(clip.name, clip.duration, clip.tracks)); const D = [];
  for (let i = 0; i < N; i++) { at(i); D.push(base + (lo0[i] - base) * step * .6 - low()); } for (let i = 0; i < N; i++) { d.set(0, D[i] / sc, 0).applyQuaternion(up); pel.values[i * 3] += d.x; pel.values[i * 3 + 1] += d.y; pel.values[i * 3 + 2] += d.z; } mx.stopAllAction(); return clip; }
