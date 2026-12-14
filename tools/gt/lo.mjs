// Çok kopyalı serpme modelleri için sadeleştirilmiş sürüm (~%20 üçgen, hata sınırlı) → public/assets/ph_lo/<id>.glb. Kullanım: node tools/gt/lo.mjs id1 id2 ...
import fs from 'fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt, quantize, weld, simplify, prune } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const tris = doc => { let t = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const i = p.getIndices(); t += (i ? i.getCount() : p.getAttribute('POSITION').getCount()) / 3; } return t; };
for (const id of process.argv.slice(2)) {
  const doc = await io.read(`public/assets/ph/${id}.glb`), t0 = tris(doc);
  await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: .2, error: .01 }), prune(), quantize(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  fs.writeFileSync(`public/assets/ph_lo/${id}.glb`, await io.writeBinary(doc)); console.log(id, Math.round(t0), '→', Math.round(tris(doc)));
}
