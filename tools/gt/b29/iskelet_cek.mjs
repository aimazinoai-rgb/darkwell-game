// Eldeki dört ayaklı modelin iskeletini, ağırlığını ve kliplerini düz JSON'a açar (dort.py okur): node tools/gt/b29/iskelet_cek.mjs <model> <çıktı.json>
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder } from 'meshoptimizer'; import fs from 'fs';
await MeshoptDecoder.ready; const [ad, out] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const R = (await io.read(`public/assets/mon/${ad}.glb`)).getRoot(), sk = R.listSkins()[0], J = sk.listJoints(), nd = R.listNodes(), ix = n => nd.indexOf(n), ib = sk.getInverseBindMatrices();
const el = a => { const o = []; for (let i = 0; i < a.getCount(); i++) o.push(a.getElement(i, [])); return o; };
const mn = nd.find(n => n.getSkin()), M = mn.getMesh().listPrimitives().map(p => ({ P: el(p.getAttribute('POSITION')), J: el(p.getAttribute('JOINTS_0')), W: el(p.getAttribute('WEIGHTS_0')), I: [...p.getIndices().getArray()] }));
fs.writeFileSync(out, JSON.stringify({ nodes: nd.map(n => ({ n: n.getName(), p: ix(n.getParentNode()), t: n.getTranslation(), r: n.getRotation(), s: n.getScale() })), joints: J.map(ix), ib: el(ib), mesh: M,
  anim: R.listAnimations().map(a => ({ n: a.getName(), ch: a.listChannels().map(c => ({ b: ix(c.getTargetNode()), k: c.getTargetPath(), t: [...c.getSampler().getInput().getArray()], v: el(c.getSampler().getOutput()), i: c.getSampler().getInterpolation() })) })) }));
