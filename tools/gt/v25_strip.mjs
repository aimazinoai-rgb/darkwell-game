// glb → Blender'ın okuyabileceği sade glb (doku yok, sıkıştırma yok): node tools/gt/v25_strip.mjs <girdi.glb> <çıktı.glb>
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder } from 'meshoptimizer'; import { dequantize } from '@gltf-transform/functions';
await MeshoptDecoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const d = await io.read(process.argv[2]); for (const t of d.getRoot().listTextures()) t.dispose(); await d.transform(dequantize()); for (const e of d.getRoot().listExtensionsUsed()) e.dispose(); await io.write(process.argv[3], d);
console.log(d.getRoot().listMaterials().map(m => m.getName()), d.getRoot().listNodes().length);
