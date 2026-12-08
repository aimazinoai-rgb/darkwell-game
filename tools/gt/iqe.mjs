// Unvanquished (Tremulous kökenli, CC-BY-SA) IQE canavar modeli → animasyonlu oyun glb'si.
// Kullanım: node tools/gt/iqe.mjs <res-players_src.dpkdir klasörü>
// Çıktı: public/assets/mon/unv_<ad>.glb — klipler: Idle, Walk, Run, Attack, Attack2, Death, Hit
import fs from 'fs'; import path from 'path';
import * as THREE from 'three';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, quantize, meshopt, weld, simplify } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const SRC = process.argv[2];
const LIST = {
  dretch: { dir: 'level0', an: { Idle: 'stand', Walk: 'walk', Run: 'run', Attack: 'attack', Attack2: 'attack2', Death: 'die', Hit: 'pain1' } },
  mantis: { dir: 'level1', an: { Idle: 'stand', Walk: 'walk', Run: 'run', Attack: 'attack', Attack2: 'attack2', Death: 'die', Hit: 'pain' } },
  marauder: { dir: 'level2', an: { Idle: 'stand', Walk: 'walk', Run: 'run', Attack: 'attack', Attack2: 'attack2', Death: 'die', Hit: 'pain1' } },
  dragoon: { dir: 'level3', an: { Idle: 'stand', Walk: 'walk', Run: 'run', Attack: 'attack', Attack2: 'pounce', Death: 'die', Hit: 'pain' } },
  tyrant: { dir: 'level4', an: { Idle: 'stand', Walk: 'walk', Run: 'run', Attack: 'attack', Attack2: 'attack2', Death: 'die', Hit: 'pain1' } },
};

function parseIQE(file) {
  const J = [], base = [], meshes = [], anims = {}; let mesh = null, anim = null, frame = null, inBase = true;
  const V = { vp: [], vt: [], vn: [], vb: [] };
  for (const raw of fs.readFileSync(file, 'utf8').split('\n')) {
    const l = raw.trim(); if (!l || l[0] === '#') continue;
    const sp = l.indexOf(' '), k = sp < 0 ? l : l.slice(0, sp), rest = sp < 0 ? '' : l.slice(sp + 1);
    const nums = () => rest.trim().split(/\s+/).map(Number);
    if (k === 'joint') { const m = rest.match(/"([^"]*)"\s+(-?\d+)/); J.push({ name: m[1], parent: +m[2] }); }
    else if (k === 'pq') { const n = nums(); (frame || base).push(n); }
    else if (k === 'mesh') { inBase = false; mesh = { name: rest.replace(/"/g, ''), start: V.vp.length, faces: [] }; meshes.push(mesh); }
    else if (k === 'material') mesh.material = rest.replace(/"/g, '');
    else if (k === 'vp' || k === 'vt' || k === 'vn' || k === 'vb') V[k].push(nums());
    else if (k === 'fm') { const n = nums(); mesh.faces.push(n.map(i => i + mesh.start)); }
    else if (k === 'fa') mesh.faces.push(nums());
    else if (k === 'animation') { anim = anims[rest.replace(/"/g, '')] = { fps: 30, frames: [] }; frame = null; }
    else if (k === 'framerate') anim.fps = +rest;
    else if (k === 'frame') { frame = []; anim.frames.push(frame); }
  }
  void inBase; return { J, base, meshes, anims, V };
}
const pqM = p => new THREE.Matrix4().compose(new THREE.Vector3(p[0], p[1], p[2]), new THREE.Quaternion(p[3], p[4], p[5], p[6]).normalize(), new THREE.Vector3(p[7] ?? 1, p[8] ?? 1, p[9] ?? 1));

await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });

for (const [id, m] of Object.entries(LIST)) try {
  const dir = path.join(SRC, 'models/players', m.dir), q = parseIQE(path.join(dir, m.dir + '.iqe'));
  const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene(id);
  // Quake: Z yukarı, X ileri → glTF: Y yukarı, Z ileri
  const root = doc.createNode('root').setRotation(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, -Math.PI / 2, 'YXZ')).toArray()); scene.addChild(root);
  const world = [], joints = q.J.map((j, i) => { const p = q.base[i], n = doc.createNode(j.name).setTranslation([p[0], p[1], p[2]]).setRotation(new THREE.Quaternion(p[3], p[4], p[5], p[6]).normalize().toArray());
    world[i] = j.parent < 0 ? pqM(p) : world[j.parent].clone().multiply(pqM(p)); return n; });
  q.J.forEach((j, i) => (j.parent < 0 ? root : joints[j.parent]).addChild(joints[i]));
  const ibm = new Float32Array(16 * joints.length); world.forEach((w, i) => ibm.set(w.clone().invert().elements, i * 16));
  const skin = doc.createSkin().setInverseBindMatrices(doc.createAccessor().setType('MAT4').setArray(ibm).setBuffer(buf)).setSkeleton(joints[0]); joints.forEach(j => skin.addJoint(j));
  const nv = q.V.vp.length, pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), ji = new Uint16Array(nv * 4), jw = new Float32Array(nv * 4);
  for (let i = 0; i < nv; i++) { pos.set(q.V.vp[i].slice(0, 3), i * 3); nor.set(q.V.vn[i] || [0, 0, 1], i * 3); uv.set(q.V.vt[i] || [0, 0], i * 2);
    const b = q.V.vb[i] || [0, 1], pairs = []; for (let k = 0; k < b.length; k += 2) pairs.push([b[k], b[k + 1]]); pairs.sort((a, c) => c[1] - a[1]);
    let s = 0; for (let k = 0; k < 4 && k < pairs.length; k++) s += pairs[k][1]; for (let k = 0; k < 4 && k < pairs.length; k++) { ji[i * 4 + k] = pairs[k][0]; jw[i * 4 + k] = pairs[k][1] / (s || 1); } }
  const A = (t, a) => doc.createAccessor().setType(t).setArray(a).setBuffer(buf), aPos = A('VEC3', pos), aNor = A('VEC3', nor), aUV = A('VEC2', uv), aJ = A('VEC4', ji), aW = A('VEC4', jw);
  const meshNode = doc.createNode(id + '_mesh').setSkin(skin), gm = doc.createMesh(id); meshNode.setMesh(gm); root.addChild(meshNode);
  const texCache = {};
  for (const ms of q.meshes) {
    const idx = new Uint32Array(ms.faces.length * 3); ms.faces.forEach((f, i) => idx.set([f[0], f[2], f[1]], i * 3)); // IQE saat yönü → glTF saat tersi
    const base = path.join(SRC, ms.material), mat = doc.createMaterial(ms.material).setRoughnessFactor(.6).setMetallicFactor(0);
    const tex = async (f, n) => texCache[f] ||= fs.existsSync(f) ? doc.createTexture(n).setImage(await sharp(f).resize(1024, 1024, { fit: 'inside' }).removeAlpha().jpeg({ quality: 86 }).toBuffer()).setMimeType('image/jpeg') : null;
    const c = await tex(base + '.png', path.basename(base)), nm = await tex(base + '_n.png', path.basename(base) + '_n');
    if (c) mat.setBaseColorTexture(c); if (nm) mat.setNormalTexture(nm);
    gm.addPrimitive(doc.createPrimitive().setMaterial(mat).setIndices(A('SCALAR', idx)).setAttribute('POSITION', aPos).setAttribute('NORMAL', aNor).setAttribute('TEXCOORD_0', aUV).setAttribute('JOINTS_0', aJ).setAttribute('WEIGHTS_0', aW));
  }
  for (const [clip, src] of Object.entries(m.an)) {
    const a = q.anims[src]; if (!a || !a.frames.length) { console.log('  yok', id, src); continue; }
    const anim = doc.createAnimation(clip), times = A('SCALAR', Float32Array.from(a.frames, (_, i) => i / a.fps));
    joints.forEach((n, j) => { const T = new Float32Array(a.frames.length * 3), R = new Float32Array(a.frames.length * 4);
      a.frames.forEach((fr, i) => { const p = fr[j]; T.set(p.slice(0, 3), i * 3); const qq = new THREE.Quaternion(p[3], p[4], p[5], p[6]).normalize(); if (i && qq.dot(new THREE.Quaternion().fromArray(R, (i - 1) * 4)) < 0) qq.set(-qq.x, -qq.y, -qq.z, -qq.w); R.set(qq.toArray(), i * 4); });
      for (const [p, arr] of [['translation', A('VEC3', T)], ['rotation', A('VEC4', R)]]) { const s = doc.createAnimationSampler().setInput(times).setOutput(arr).setInterpolation('LINEAR'); anim.addSampler(s).addChannel(doc.createAnimationChannel().setTargetNode(n).setTargetPath(p).setSampler(s)); } });
  }
  await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: 7000 / Math.max(7000, q.meshes.reduce((s, x) => s + x.faces.length, 0)), error: .01 }), dedup(), prune(), quantize(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  const out = `public/assets/mon/unv_${id}.glb`; fs.writeFileSync(out, await io.writeBinary(doc));
  console.log('OK', id, (fs.statSync(out).size / 1e3).toFixed(0) + 'KB', q.meshes.reduce((s, x) => s + x.faces.length, 0) + 'üç', Object.keys(m.an).join(','));
} catch (e) { console.log('HATA', id, e.stack.split('\n').slice(0, 3).join(' | ')); }
