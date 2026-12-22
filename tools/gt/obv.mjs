// v25 Objaverse (Sketchfab CC-BY/CC0) canavarları → public/assets/mon/obv_<ad>.glb
// Kullanım: node tools/gt/obv.mjs <glb_klasör> [ad...]   (klasörde <uid>.glb; işler ve hareket aralıkları obv_jobs.mjs'de)
// Uzun tek kayıt hareketlere bölünür; duruşu olup yürüyüşü/saldırısı olmayan insansılara kahramanın CC0 hareketleri (hero/anims.json) dünya dönüşüyle aktarılır.
import fs from 'fs'; import os from 'os'; import { createHash } from 'crypto';
import * as T from 'three';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRTextureBasisu } from '@gltf-transform/extensions';
import { meshopt, quantize, dedup, prune, weld, resample, simplify, metalRough, unpartition, joinPrimitives } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import { encodeToKTX2 } from 'ktx2-encoder';
import sharp from 'sharp';
import { JOBS } from './obv_jobs.mjs';
const [DIR, ...ONLY] = process.argv.slice(2), FPS = 24;
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const dec = async b => { const { data, info } = await sharp(Buffer.from(b)).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { data: new Uint8Array(data), width: info.width, height: info.height }; };
const CACHE = os.tmpdir() + '/obv_ktx/'; fs.mkdirSync(CACHE, { recursive: true });
const ktx = async (buf, kind, size, alpha) => { const f = CACHE + createHash('sha1').update(buf).update(kind + size + alpha).digest('hex'); if (fs.existsSync(f)) return new Uint8Array(fs.readFileSync(f)); const r = await ktx_(buf, kind, size, alpha); fs.writeFileSync(f, r); return r; };
const ktx_ = async (buf, kind, size, alpha) => { let s = sharp(Buffer.from(buf)); if (!alpha) s = s.removeAlpha(); const img = await s.resize(size, size, { fit: 'fill', withoutEnlargement: false }).png().toBuffer(), nor = kind === 'n';
  return encodeToKTX2(new Uint8Array(img), { imageDecoder: dec, generateMipmap: true, isUASTC: false, isNormalMap: nor, needSupercompression: true, qualityLevel: 220, isPerceptual: kind === 'c', isSetKTX2SRGBTransferFunc: kind === 'c' }); };

/** gltf-transform sahnesini three nesnelerine çevirir (yalnız dönüşümler) */
function mirror(doc) { const root = new T.Group(), map = new Map(), sc = doc.getRoot().getDefaultScene() || doc.getRoot().listScenes()[0];
  const add = (n, p) => { const o = new T.Object3D(); o.name = n.getName(); o.position.fromArray(n.getTranslation()); o.quaternion.fromArray(n.getRotation()); o.scale.fromArray(n.getScale()); p.add(o); map.set(n, o); n.listChildren().forEach(c => add(c, o)); };
  sc.listChildren().forEach(n => add(n, root)); root.updateMatrixWorld(true); return { root, map, sc }; }
function clipOf(an, map) { const tr = []; for (const c of an.listChannels()) { const o = map.get(c.getTargetNode()), s = c.getSampler(), p = c.getTargetPath(); if (!o || p === 'weights') continue; const t = s.getInput().getArray(); let v = s.getOutput().getArray(); const k = p === 'rotation' ? 4 : 3;
    if (s.getInterpolation() === 'CUBICSPLINE') { const w = new Float32Array(t.length * k); for (let i = 0; i < t.length; i++) for (let j = 0; j < k; j++) w[i * k + j] = v[(i * 3 + 1) * k + j]; v = w; }
    v = Float32Array.from(v); const K = p === 'rotation' ? T.QuaternionKeyframeTrack : T.VectorKeyframeTrack, tk = new K(o.uuid + (p === 'rotation' ? '.quaternion' : p === 'translation' ? '.position' : '.scale'), Array.from(t), v); if (s.getInterpolation() === 'STEP' && k === 3) tk.setInterpolation(T.InterpolateDiscrete); tr.push(tk); }
  const c = new T.AnimationClip(an.getName(), -1, tr); c.t0 = Math.min(...tr.filter(t => t.times.length > 1).map(t => t.times[0]), c.duration); return c; }

// ---- insansı kemik eşleme (Mixamo, 3ds Max Biped, Blender adları) ----
const SIDE = s => ({ l: s === 'l' ? '(left|\\bl\\b|_l\\b|\\.l\\b|_l_|\\bl_)' : '(right|\\br\\b|_r\\b|\\.r\\b|_r_|\\br_)' }).l;
function autoMap(names, over = {}) { const N = names.map(n => n.replace(/^.*?(mixamorig\d*[:_]?|QuickRigCharacter_|Bip0*1[ _])/i, '').replace(/_0*\d+$/, '')), find = re => { const i = N.findIndex(n => re.test(n)); return i < 0 ? null : names[i]; }, M = {};
  M.pelvis = find(/^(hips|pelvis)/i); const sp = names.filter((n, i) => /^(spine\d*|torso|chest)$/i.test(N[i])); M.spine_01 = sp[0]; M.spine_02 = sp[1]; M.spine_03 = sp[2]; M.neck_01 = find(/^neck/i); M.Head = find(/^head$/i);
  for (const s of 'lr') { const w = s === 'l' ? ['Left', 'L ', '.L'] : ['Right', 'R ', '.R'], g = (a, b, c) => find(new RegExp('^' + w[0] + a + '$', 'i')) || find(new RegExp('^' + w[1] + b + '$', 'i')) || find(new RegExp('^' + c + '\\' + w[2] + '$', 'i'));
    M['clavicle_' + s] = g('Shoulder', 'Clavicle', 'Shoulder'); M['upperarm_' + s] = g('Arm', 'UpperArm', 'Upper_?arm'); M['lowerarm_' + s] = g('ForeArm', 'Forearm', 'Forearm'); M['hand_' + s] = g('Hand', 'Hand', 'Hand'); M['thigh_' + s] = g('UpLeg', 'Thigh', '(Thigh|Upper_?leg)'); M['calf_' + s] = g('Leg', 'Calf', '(Shin|Calf|Lower_?leg)'); M['foot_' + s] = g('Foot', 'Foot', 'Foot'); }
  for (const k in over) M[k] = over[k] && names.find(n => n.startsWith(over[k])); for (const k in M) if (!M[k]) delete M[k]; return M; }
const NEXT = { upperarm: 'lowerarm', lowerarm: 'hand', thigh: 'calf', calf: 'foot' };
// kaynak: kahraman iskeleti
const HD = await io.read('public/assets/hero/m.glb'), H = mirror(HD), HB = {}; H.root.traverse(o => HB[o.name] = o); const hs = HD.getRoot().listSkins()[0], HR = {};
{ const J = hs.listJoints(), A = hs.getInverseBindMatrices().getArray(); J.forEach((j, i) => { const m = new T.Matrix4().fromArray(A, i * 16).invert(), o = H.map.get(j), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(); m.decompose(p, q, s); HR[o.name] = { p, q }; }); }
const HC = {}; for (const c of JSON.parse(fs.readFileSync('public/assets/hero/anims.json'))) { const cl = T.AnimationClip.parse(c); cl.tracks = cl.tracks.filter(t => !t.name.endsWith('.scale')); HC[c.name] = cl; }
const wq = o => o.getWorldQuaternion(new T.Quaternion()), wp = o => o.getWorldPosition(new T.Vector3());
const RT = { Idle: ['Idle_Loop', 1], Walk: ['Walk_Loop', 1], Run: ['Jog_Fwd_Loop', 1], Attack: ['Sword_Attack', 1.1], Death: ['Death01', 1.1], Hit: ['Hit_Chest', 1], Cast: ['Spell_Simple_Shoot', .8], Slam: ['Punch_Cross', 1] };

for (const name of ONLY.length ? ONLY : Object.keys(JOBS)) try {
  const J = JOBS[name], doc = await io.read(`${DIR}/${J.uid}.glb`), R = doc.getRoot(); await doc.transform(metalRough());
  const { root, map, sc } = mirror(doc), back = new Map([...map].map(([a, b]) => [b, a])), all = [...map.values()], byName = n => all.find(o => o.name === n) || all.find(o => o.name.startsWith(n));
  const src = R.listAnimations().map(a => clipOf(a, map)), pick = re => src.find(c => re === undefined || new RegExp(re, 'i').test(c.name)) || src[0];
  const mx = new T.AnimationMixer(root), pose = (c, t) => { mx.stopAllAction(); const a = mx.clipAction(c); a.reset().play(); a.time = Math.min(t, c.duration - 1e-4); mx.update(0); root.updateMatrixWorld(true); };
  const skins = R.listSkins(), joints = new Set(skins.flatMap(s => s.listJoints().map(j => map.get(j)))), anim = new Set(src.flatMap(c => c.tracks.map(t => t.name.split('.')[0]))), live = new Set(all.filter(o => joints.has(o) || anim.has(o.uuid))), OUT = {};
  const rest = new Map(all.map(o => [o, [o.position.toArray(), o.quaternion.toArray(), o.scale.toArray()]]));
  const snap = () => {  const m = new Map(); for (const o of live) m.set(o, [o.position.toArray(), o.quaternion.toArray(), o.scale.toArray()]); return m; };
  // ---- kendi hareketleri ----
  const hip = J.root ? byName(J.root) : null;
  for (const [out, d] of Object.entries(J.clips || {})) { const [re, a, b, sp = 1, still] = d, c = pick(re), t0 = a ?? c.t0, t1 = b ?? c.duration, n = Math.max(2, Math.round((t1 - t0) / sp * FPS) + 1), F = []; for (let i = 0; i < n; i++) { pose(c, t0 + (t1 - t0) * i / (n - 1)); F.push(snap()); if (hip) F[i].w = wp(hip); }
    if (hip && /Walk|Run|Attack|Idle/.test(out)) { const P0 = F[0].w, P1 = F[n - 1].w; pose(c, t0); const inv = hip.parent.matrixWorld.clone().invert(), base = F[0].w.clone(); for (let i = 0; i < n; i++) { const w = F[i].w.clone(); if (still || out === 'Attack') { w.x = base.x; w.z = base.z; } else { w.x -= (P1.x - P0.x) * i / (n - 1); w.z -= (P1.z - P0.z) * i / (n - 1); } F[i].get(hip)[0] = w.applyMatrix4(inv).toArray(); } }
    OUT[out] = { F, dt: (t1 - t0) / sp / (n - 1) }; }
  // ---- aktarım ----
  if (J.rt) { const ic = J.clips?.Idle ? pick(J.clips.Idle[0]) : src[0], it = J.clips?.Idle?.[1] ?? 0; pose(ic, it); const names = [...joints].map(o => o.name), M = autoMap(names, J.map), B = {}, idle = snap(), iq = {}, ip = {}; for (const k in M) { B[k] = byName(M[k]); iq[k] = wq(B[k]); ip[k] = wp(B[k]); }
    if (process.env.V) console.log(name, 'eşleme', JSON.stringify(M));
    // bağlanma pozu: B0 = kök eklemin dünya matrisi × ters bağ matrisi
    const bind = {}; for (const s of skins) { const L = s.listJoints(), A = s.getInverseBindMatrices().getArray(), r = map.get(L[0]), G = r.matrixWorld.clone().multiply(new T.Matrix4().fromArray(A, 0)); L.forEach((j, i) => { const m = G.clone().multiply(new T.Matrix4().fromArray(A, i * 16).invert()), p = new T.Vector3(), q = new T.Quaternion(), sc = new T.Vector3(); m.decompose(p, q, sc); bind[map.get(j).uuid] ||= { p, q }; }); }
    const bd = k => J.bindIdle ? { p: ip[k], q: iq[k] } : bind[B[k].uuid];
    const lv = bd('thigh_l').p.clone().sub(bd('thigh_r').p), yaw = Math.atan2(-lv.z, lv.x), Y = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), yaw), Yi = Y.clone().invert(); OUT.yaw = yaw; // sol bacak +X olmalı (yüz +Z)
    const leg = () => ip.thigh_l.distanceTo(ip.calf_l) + ip.calf_l.distanceTo(ip.foot_l), hl = HR.thigh_l.p.distanceTo(HR.calf_l.p) + HR.calf_l.p.distanceTo(HR.foot_l.p), ratio = leg() / hl;
    const C = {}; for (const k in M) { const [b, s] = k.split('_'), nx = NEXT[b] && NEXT[b] + '_' + s; if (nx && M[nx]) { const ds = HR[nx].p.clone().sub(HR[k].p).normalize().applyQuaternion(Y), dt = bd(nx).p.clone().sub(bd(k).p).normalize(); C[k] = new T.Quaternion().setFromUnitVectors(dt, ds); } else if (b === 'hand' && C['lowerarm_' + s]) C[k] = C['lowerarm_' + s].clone(); }
    const order = Object.keys(M).sort((a, b) => { let d = o => { let n = 0; while (o.parent) { n++; o = o.parent; } return n; }; return d(B[a]) - d(B[b]); }), atts = Object.entries(J.att || {}).map(([a, h]) => { const o = byName(a), ho = B[h]; return [o, ho, ho.matrixWorld.clone().invert().multiply(o.matrixWorld)]; });
    const hm = new T.AnimationMixer(H.root), core = J.hunch ?? 1;
    for (const out of J.rt) { const [cn, sp] = [...(J.rtc?.[out] || RT[out])], c = HC[cn], n = Math.round(c.duration / sp * FPS) + 1, F = [], g0 = J.arms ?? 1; for (let i = 0; i < n; i++) {
        hm.stopAllAction(); const a = hm.clipAction(c); a.reset().play(); a.time = Math.min(c.duration - 1e-4, c.duration * i / (n - 1)); hm.update(0); H.root.updateMatrixWorld(true); for (const [o, v] of idle) { o.position.fromArray(v[0]); o.quaternion.fromArray(v[1]); o.scale.fromArray(v[2]); } root.updateMatrixWorld(true);
        for (const k of order) { const o = B[k], hb = HB[k]; if (!hb) continue; const del = Y.clone().multiply(wq(hb).multiply(HR[k].q.clone().invert())).multiply(Yi), body = /pelvis|spine|neck|Head|clavicle/.test(k), q = body && core ? del.multiply(iq[k]) : C[k] ? del.multiply(C[k]).multiply(bd(k).q) : del.multiply(bd(k).q);
          if (k === 'pelvis') { const d = wp(hb).sub(HR.pelvis.p).multiplyScalar(ratio).applyQuaternion(Y); if (!/Death|Hit/.test(out)) { d.x *= .5; d.z *= .5; } const w = ip.pelvis.clone().add(d); o.position.copy(w.applyMatrix4(o.parent.matrixWorld.clone().invert())); }
          o.quaternion.copy(wq(o.parent).invert().multiply(q)); if (J.keep?.[k]) o.quaternion.slerp(new T.Quaternion().fromArray(idle.get(o)[1]), J.keep[k]); o.updateMatrixWorld(true); }
        for (const [o, h, rel] of atts) { const m = o.parent.matrixWorld.clone().invert().multiply(h.matrixWorld).multiply(rel); m.decompose(o.position, o.quaternion, o.scale); o.updateMatrixWorld(true); }
        // ayak yere basar: en alttaki ayak duruştaki yüksekliğin altına inmez
        if (out !== 'Death') { const lo = Math.min(wp(B.foot_l).y - ip.foot_l.y, wp(B.foot_r).y - ip.foot_r.y); if (Math.abs(lo) > 1e-5) { const o = B.pelvis, w = wp(o); w.y -= lo; o.position.copy(w.applyMatrix4(o.parent.matrixWorld.clone().invert())); o.updateMatrixWorld(true); for (const [a2, h, rel] of atts) { const m = a2.parent.matrixWorld.clone().invert().multiply(h.matrixWorld).multiply(rel); m.decompose(a2.position, a2.quaternion, a2.scale); } } }
        F.push(snap()); }
      OUT[out] = { F, dt: c.duration / sp / (n - 1) }; } }
  // ---- eski hareketler gider, yenileri yazılır ----
  const yaw = J.yaw ?? OUT.yaw ?? 0; delete OUT.yaw; for (const a of R.listAnimations()) { for (const c of a.listChannels()) { c.getSampler()?.dispose(); c.dispose(); } a.dispose(); }
  const buf = R.listBuffers()[0]; for (const [out, { F, dt }] of Object.entries(OUT)) { const an = doc.createAnimation(out), inp = doc.createAccessor().setType('SCALAR').setArray(Float32Array.from(F, (_, i) => i * dt)).setBuffer(buf);
    for (const o of live) for (const [ix, path, ty, k] of [[0, 'translation', 'VEC3', 3], [1, 'rotation', 'VEC4', 4], [2, 'scale', 'VEC3', 3]]) { const v = new Float32Array(F.length * k); let mv = 0; const nd = back.get(o), def = [nd.getTranslation(), nd.getRotation(), nd.getScale()][ix]; F.forEach((f, i) => { let q = f.get(o)[ix]; if (k === 4 && i) { let d = 0; for (let j = 0; j < 4; j++) d += q[j] * v[(i - 1) * 4 + j]; if (d < 0) q = q.map(x => -x); } v.set(q, i * k); for (let j = 0; j < k; j++) mv = Math.max(mv, Math.abs(q[j] - def[j]) / (k === 3 && ix === 0 ? Math.max(1e-4, Math.hypot(...def)) : 1)); }); if (mv < 1e-3) continue;
      const s = doc.createAnimationSampler().setInput(inp).setOutput(doc.createAccessor().setType(ty).setArray(v).setBuffer(buf)); an.addSampler(s).addChannel(doc.createAnimationChannel().setTargetNode(nd).setTargetPath(path).setSampler(s)); } }
  // ---- yüz +Z, istenmeyen parçalar, malzeme ----
  for (const n of R.listNodes()) if (n.getMesh() && J.drop && new RegExp(J.drop, 'i').test(n.getName() + ' ' + n.getMesh().getName() + ' ' + n.getMesh().listPrimitives().map(p => p.getMaterial()?.getName()).join(' '))) n.setMesh(null);
  if (yaw) { const w = doc.createNode('yon').setRotation(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -yaw).toArray()); for (const n of sc.listChildren()) { sc.removeChild(n); w.addChild(n); } sc.addChild(w); }
  for (const c of R.listCameras()) c.dispose(); for (const m of R.listMeshes()) for (const p of m.listPrimitives()) { for (const t of p.listTargets()) p.removeTarget(t); for (const s of p.listSemantics()) if (/TEXCOORD_[1-9]|COLOR|TANGENT|JOINTS_1|WEIGHTS_1/.test(s)) p.setAttribute(s, null); }
  const size = J.tex || 1024; for (const m of R.listMaterials()) { m.setOcclusionTexture(null).setDoubleSided(!!J.ds).setAlphaMode(J.alpha && new RegExp(J.alpha, 'i').test(m.getName()) ? 'MASK' : 'OPAQUE').setAlphaCutoff(.4); for (const e of m.listExtensions()) m.setExtension(e.extensionName, null); if (J.mat) J.mat(m); }
  await doc.transform(dedup(), prune(), weld());
  // kemiğe asılı (ya da J.fix ile kemiği söylenen) iskeletsiz parça → gövde iskeletine tam ağırlıkla bağlanır: ayrı çizim ve kopan göz/diş kalmaz
  { const sk = R.listSkins().sort((a, b) => b.listJoints().length - a.listJoints().length)[0], jl = sk.listJoints(), ibm = sk.getInverseBindMatrices(), jo = jl.map(j => map.get(j)); for (const [o, v] of rest) { o.position.fromArray(v[0]); o.quaternion.fromArray(v[1]); o.scale.fromArray(v[2]); } root.updateMatrixWorld(true);
    for (const n of R.listNodes()) { const m = n.getMesh(); if (!m || n.getSkin()) continue; const o = map.get(n); let i = -1; for (const [re, bn] of Object.entries(J.fix || {})) if (new RegExp(re).test(o.name)) i = jo.indexOf(byName(bn)); for (let q = o.parent; q && i < 0; q = q.parent) i = jo.indexOf(q); if (i < 0) continue;
      const M = new T.Matrix4().fromArray(ibm.getElement(i, [])).invert().multiply(jo[i].matrixWorld.clone().invert()).multiply(o.matrixWorld), Nm = new T.Matrix3().getNormalMatrix(M), nm = doc.createMesh(o.name);
      for (const p of m.listPrimitives()) { const q = p.clone(), N = p.getAttribute('POSITION').getCount(), v = new T.Vector3(), a = []; for (const [sem, f] of [['POSITION', () => v.applyMatrix4(M)], ['NORMAL', () => v.applyMatrix3(Nm).normalize()]]) { const src = p.getAttribute(sem); if (!src) continue; const d = new Float32Array(N * 3); for (let k = 0; k < N; k++) { v.fromArray(src.getElement(k, a)); f(); v.toArray(d, k * 3); } q.setAttribute(sem, doc.createAccessor().setType('VEC3').setArray(d).setBuffer(R.listBuffers()[0])); }
        const jb = new Uint16Array(N * 4), wb = new Float32Array(N * 4); for (let k = 0; k < N; k++) { jb[k * 4] = i; wb[k * 4] = 1; } q.setAttribute('JOINTS_0', doc.createAccessor().setType('VEC4').setArray(jb).setBuffer(R.listBuffers()[0])).setAttribute('WEIGHTS_0', doc.createAccessor().setType('VEC4').setArray(wb).setBuffer(R.listBuffers()[0])); nm.addPrimitive(q); }
      const w = doc.createNode(o.name).setMesh(nm).setSkin(sk); n.setMesh(null); sc.addChild(w); }
    for (const s of R.listSkins()) if (s !== sk && s.listJoints().length === jl.length && s.listJoints().every((j, i) => j === jl[i])) for (const n of R.listNodes()) if (n.getSkin() === s) n.setSkin(sk); }
  // aynı iskelet + malzeme → tek ağ (iskeletli ağda düğüm dönüşümü yok sayılır)
  { const G = new Map(); for (const n of R.listNodes()) { const m = n.getMesh(), k = n.getSkin(); if (!m || !k) continue; for (const p of m.listPrimitives()) { const jt = k.listJoints().map(j => j.getName()).join(); const key = jt + '|' + R.listMaterials().indexOf(p.getMaterial()) + '|' + p.listSemantics().sort().join() + ''; (G.get(key) || G.set(key, []).get(key)).push([n, m, p]); } }
    for (const L of G.values()) { if (L.length < 2) continue; for (const l of L) for (const [se, C] of [['JOINTS_0', Uint16Array], ['WEIGHTS_0', Float32Array]]) { const a = l[2].getAttribute(se); if (a.getArray().constructor !== C || a.getNormalized()) { const v = [], d = new C(a.getCount() * 4); for (let i = 0; i < a.getCount(); i++) d.set(a.getElement(i, v), i * 4); l[2].setAttribute(se, a.clone().setNormalized(false).setArray(d)); } } const j = joinPrimitives(L.map(l => l[2])); for (const [n, m, p] of L) m.removePrimitive(p); L[0][1].addPrimitive(j); } for (const n of R.listNodes()) if (n.getMesh() && !n.getMesh().listPrimitives().length) n.setMesh(null); await doc.transform(prune()); }
  let tri = 0; for (const m of R.listMeshes()) for (const p of m.listPrimitives()) tri += (p.getIndices()?.getCount() || 0) / 3; const want = J.tri || 9000; if (tri > want) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: want / tri, error: J.err || .02 }));
  const kind = new Map(), al = new Set(); for (const m of R.listMaterials()) { const c = m.getBaseColorTexture(); if (c) { kind.set(c, 'c'); if (m.getAlphaMode() === 'MASK') al.add(c); } if (m.getEmissiveTexture()) kind.set(m.getEmissiveTexture(), 'c'); if (m.getNormalTexture()) kind.set(m.getNormalTexture(), 'n'); if (m.getMetallicRoughnessTexture()) kind.set(m.getMetallicRoughnessTexture(), 'm'); }
  await Promise.all([...kind].map(async ([t, k]) => t.setImage(await ktx(t.getImage(), k, k === 'm' ? size / 2 : size, al.has(t))).setMimeType('image/ktx2')));
  doc.createExtension(KHRTextureBasisu).setRequired(true); await doc.transform(resample({ tolerance: 2e-4 }), prune(), dedup(), unpartition(), quantize({ pattern: /^(?!POSITION)/ }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  let t2 = 0, dc = 0; for (const m of R.listMeshes()) for (const p of m.listPrimitives()) { t2 += p.getIndices().getCount() / 3; dc++; } const out = `public/assets/mon/obv_${name}.glb`; fs.writeFileSync(out, await io.writeBinary(doc));
  console.log(`${name}: ${fs.statSync(out).size >> 10} KB, üçgen ${tri | 0}→${t2 | 0}, çizim ${dc}, kemik ${skins.reduce((a, s) => a + s.listJoints().length, 0)}, yön ${yaw.toFixed(2)}, ${Object.entries(OUT).map(([k, v]) => k + ' ' + ((v.F.length - 1) * v.dt).toFixed(1)).join(', ')}`);
} catch (e) { console.log(name, 'HATA', e.stack.split('\n').slice(0, 3).join(' | ')); }
