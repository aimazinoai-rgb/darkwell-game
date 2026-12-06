// UAL (Rigify DEF- adları) animasyonlarını kahraman (UE adları) iskeletine aktarır.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import * as T from 'three';
import fs from 'fs';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const UAL = await io.read('/tmp/J-Ponzo_gltf-universal-animation-library/glTF/AnimationLibrary_Godot_Standard.gltf');
const HERO = await io.read('/tmp/galessandrodale93-pixel_tras-sus-pasos-modelos/hero/hero_m.glb');
const HANIM = await io.read('/tmp/galessandrodale93-pixel_tras-sus-pasos-modelos/hero/hero_anims.glb');
const map = { root: 'root', 'DEF-hips': 'pelvis', 'DEF-spine.001': 'spine_01', 'DEF-spine.002': 'spine_02', 'DEF-spine.003': 'spine_03', 'DEF-neck': 'neck_01', 'DEF-head': 'Head' };
for (const s of ['L', 'R']) { const l = s.toLowerCase();
  Object.assign(map, { [`DEF-shoulder.${s}`]: `clavicle_${l}`, [`DEF-upper_arm.${s}`]: `upperarm_${l}`, [`DEF-forearm.${s}`]: `lowerarm_${l}`, [`DEF-hand.${s}`]: `hand_${l}`, [`DEF-thigh.${s}`]: `thigh_${l}`, [`DEF-shin.${s}`]: `calf_${l}`, [`DEF-foot.${s}`]: `foot_${l}`, [`DEF-toe.${s}`]: `ball_${l}` });
  for (const f of ['index', 'middle', 'pinky', 'ring']) for (const i of [1, 2, 3]) map[`DEF-f_${f}.0${i}.${s}`] = `${f}_0${i}_${l}`;
  for (const i of [1, 2, 3]) map[`DEF-thumb.0${i}.${s}`] = `thumb_0${i}_${l}`;
}
function rig(doc) { // ad -> {node, parentName, restT, restR}
  const r = {}, skin = doc.getRoot().listSkins()[0], joints = skin.listJoints(), set = new Set(joints);
  for (const n of joints) { const p = n.getParentNode(); r[n.getName()] = { node: n, parent: p && set.has(p) ? p.getName() : null, t: new T.Vector3(...n.getTranslation()), q: new T.Quaternion(...n.getRotation()), s: new T.Vector3(...n.getScale()) }; }
  r.__order = joints.map(n => n.getName()); return r;
}
const U = rig(UAL), H = rig(HERO);
function sampler(anim) { // ad -> {rotation: fn(t), translation: fn(t)}
  const out = {};
  for (const ch of anim.listChannels()) {
    const n = ch.getTargetNode().getName(), path = ch.getTargetPath(), sm = ch.getSampler(), inp = sm.getInput().getArray(), o = sm.getOutput().getArray(), k = path === 'rotation' ? 4 : 3;
    const fn = t => { let i = 0; while (i < inp.length - 1 && inp[i + 1] < t) i++; const j = Math.min(i + 1, inp.length - 1), a = inp[i], b = inp[j], u = b > a ? Math.min(1, Math.max(0, (t - a) / (b - a))) : 0;
      if (k === 4) { const q1 = new T.Quaternion(o[i * 4], o[i * 4 + 1], o[i * 4 + 2], o[i * 4 + 3]), q2 = new T.Quaternion(o[j * 4], o[j * 4 + 1], o[j * 4 + 2], o[j * 4 + 3]); return q1.slerp(q2, u); }
      return new T.Vector3(o[i * 3], o[i * 3 + 1], o[i * 3 + 2]).lerp(new T.Vector3(o[j * 3], o[j * 3 + 1], o[j * 3 + 2]), u); };
    (out[n] ||= {})[path] = fn; out.__dur = Math.max(out.__dur || 0, inp[inp.length - 1]);
  }
  return out;
}
function fk(R, S, t) { // dünya dönüşleri ve konumları
  const W = {};
  for (const n of R.__order) { const b = R[n], s = S && S[n]; const q = s && s.rotation ? s.rotation(t) : b.q.clone(), p = s && s.translation ? s.translation(t) : b.t.clone();
    if (b.parent) { const P = W[b.parent]; W[n] = { q: P.q.clone().multiply(q), p: p.clone().applyQuaternion(P.q).add(P.p), lq: q, lp: p }; } else W[n] = { q, p, lq: q, lp: p }; }
  return W;
}
// sabit ofsetleri ortak klipten (Idle_Loop, t=0) hesapla
const uIdle = sampler(UAL.getRoot().listAnimations().find(a => a.getName() === 'Idle_Loop'));
const hIdle = sampler(HANIM.getRoot().listAnimations().find(a => a.getName() === 'Idle_Loop'));
const Wu0 = fk(U, uIdle, 0), Wh0 = fk(H, hIdle, 0), off = {};
for (const [u, h] of Object.entries(map)) if (Wu0[u] && Wh0[h]) off[h] = Wu0[u].q.clone().invert().multiply(Wh0[h].q);
const hipScale = Wh0.pelvis.p.y / Wu0['DEF-hips'].p.y;
console.log('kalça ölçeği', hipScale.toFixed(3));
function retarget(anim, fps = 30) {
  const S = sampler(anim), dur = S.__dur, n = Math.max(2, Math.round(dur * fps) + 1), times = [], tracks = {};
  for (let i = 0; i < n; i++) {
    const t = Math.min(dur, i / fps); times.push(t); const Wu = fk(U, S, t), Wh = {};
    for (const h of H.__order) {
      const b = H[h], u = Object.keys(map).find(k => map[k] === h);
      let wq; if (u && Wu[u] && off[h]) wq = Wu[u].q.clone().multiply(off[h]); else wq = (b.parent ? Wh[b.parent].q.clone().multiply(b.q) : b.q.clone());
      Wh[h] = { q: wq };
      const lq = b.parent ? Wh[b.parent].q.clone().invert().multiply(wq) : wq;
      (tracks[h] ||= []).push(...lq.toArray());
      if (h === 'pelvis') { const wp = Wu['DEF-hips'].p.clone().multiplyScalar(hipScale), rp = Wh.root ? wp.clone().applyQuaternion(Wh.root.q.clone().invert()) : wp; (tracks.__pos ||= []).push(...rp.toArray()); }
    }
  }
  const kf = Object.entries(tracks).filter(([k]) => k !== '__pos').map(([k, v]) => new T.QuaternionKeyframeTrack(k + '.quaternion', times, v));
  kf.push(new T.VectorKeyframeTrack('pelvis.position', times, tracks.__pos));
  return new T.AnimationClip(anim.getName(), dur, kf);
}
// doğrulama: Idle_Loop t=1 hata
const test = retarget(UAL.getRoot().listAnimations().find(a => a.getName() === 'Idle_Loop'));
let err = 0, cnt = 0; const qtr = test.tracks.filter(t => t.name.endsWith('.quaternion'));
for (const tr of qtr) { const bn = tr.name.split('.')[0], s = hIdle[bn]; if (!s || !s.rotation) continue; const k = 30; const q = new T.Quaternion().fromArray(tr.values, k * 4), r = s.rotation(tr.times[k]); err += q.angleTo(r); cnt++; }
console.log('ortalama açı hatası (derece):', (err / cnt * 57.3).toFixed(2), 'kemik', cnt);
const want = ['Idle_Loop', 'Walk_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop', 'Sword_Idle', 'Sword_Attack', 'Spell_Simple_Shoot', 'Spell_Simple_Enter', 'Spell_Simple_Idle_Loop', 'Hit_Chest', 'Hit_Head', 'Death01', 'Punch_Cross', 'Punch_Jab', 'Roll', 'Interact', 'PickUp_Table', 'Jump_Start', 'Jump_Loop', 'Jump_Land', 'Pistol_Shoot', 'Dance_Loop', 'Idle_Talking_Loop', 'Spell_Simple_Exit', 'Punch_Enter'];
const clips = want.map(w => UAL.getRoot().listAnimations().find(a => a.getName() === w)).filter(Boolean).map(a => T.AnimationClip.toJSON(retarget(a, 24)));
// boyut küçült: değerleri 4 haneye yuvarla
for (const c of clips) { c.tracks = c.tracks.filter(t => !/_04_leaf|ball_leaf/.test(t.name)); for (const t of c.tracks) { const k = t.type === 'quaternion' ? 4 : 3, v = t.values, n = t.times.length;
  let same = true; for (let i = 1; i < n && same; i++) for (let j = 0; j < k; j++) if (Math.abs(v[i * k + j] - v[j]) > 2e-3) { same = false; break; }
  if (same) { t.times = [0]; t.values = v.slice(0, k); }
  t.times = t.times.map(x => +x.toFixed(3)); t.values = t.values.map(x => +x.toFixed(3)); } }
fs.writeFileSync(process.argv[2] || '/tmp/hero_clips.json', JSON.stringify(clips));
console.log('klip', clips.length, 'boyut', (fs.statSync(process.argv[2] || '/tmp/hero_clips.json').size / 1024 | 0) + 'K');
