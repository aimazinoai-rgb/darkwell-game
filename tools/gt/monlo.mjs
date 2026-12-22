// Yakın plana hiç girmeyen canavar modellerini sadeleştir (iskelet, animasyon ve doku aynı). Kullanım: node tools/gt/monlo.mjs ad:üçgen ...
import fs from 'fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt, weld, simplify, prune } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const tris = doc => { let t = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) t += (p.getIndices() || p.getAttribute('POSITION')).getCount() / 3; return t; };
for (const a of process.argv.slice(2)) {
  const [id, n] = a.split(':'), f = `public/assets/mon/${id}.glb`, doc = await io.read(f), t0 = tris(doc), s0 = fs.statSync(f).size;
  await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: n / t0, error: .012 }), prune({ keepAttributes: true, keepLeaves: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  const b = await io.writeBinary(doc); fs.writeFileSync(f, b); console.log(id, Math.round(t0), '→', Math.round(tris(doc)), 'üçgen', s0 >> 10, '→', b.length >> 10, 'KB');
}
