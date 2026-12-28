// Oyunun glb'si (meshopt + KTX2) → Blender'ın açabildiği düz glb (PNG doku). pip bpy'de meshopt çözücüsü YOK, bu adım şart.
// PROJE=/home/user/darkwell-game node coz.mjs girdi.glb cikti.glb [enBuyukDoku=1024]
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import { readFileSync } from 'node:fs';
const [gir, cik, enb = 1024] = process.argv.slice(2), PR = process.env.PROJE || '/home/user/darkwell-game', rq = createRequire(PR + '/package.json'), al = async a => import(pathToFileURL(rq.resolve(a)));
const { NodeIO } = await al('@gltf-transform/core'), { ALL_EXTENSIONS } = await al('@gltf-transform/extensions'), { dequantize } = await al('@gltf-transform/functions'), { MeshoptDecoder } = await al('meshoptimizer'), sharp = (await al('sharp')).default;
await MeshoptDecoder.ready; const doc = await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder }).read(gir);
const D = PR + '/node_modules/three/examples/jsm/libs/basis/', B = await new Function('require', '__dirname', '__filename', readFileSync(D + 'basis_transcoder.js', 'utf8') + '\nreturn BASIS;')(rq, D, D + 'basis_transcoder.js')({ wasmBinary: readFileSync(D + 'basis_transcoder.wasm') }); B.initializeBasis();
for (const t of doc.getRoot().listTextures()) {
  if (t.getMimeType() !== 'image/ktx2') { t.getMimeType() === 'image/webp' && t.setImage(await sharp(Buffer.from(t.getImage())).png().toBuffer()).setMimeType('image/png'); continue; }
  const k = new B.KTX2File(new Uint8Array(t.getImage())); if (!k.isValid() || !k.startTranscoding()) throw Error('KTX2 çözülemedi ' + t.getName());
  let l = 0; while (l < k.getLevels() - 1 && Math.max(k.getWidth(), k.getHeight()) >> l > +enb) l++;
  const i = k.getImageLevelInfo(l, 0, 0), a = new Uint8Array(k.getImageTranscodedSizeInBytes(l, 0, 0, 13)); if (!k.transcodeImage(a, l, 0, 0, 13, 0, -1, -1)) throw Error('çözüm'); k.close(); k.delete();
  t.setImage(await sharp(Buffer.from(a), { raw: { width: i.origWidth, height: i.origHeight, channels: 4 } }).png({ compressionLevel: 3 }).toBuffer()).setMimeType('image/png');
}
await doc.transform(dequantize()); for (const e of doc.getRoot().listExtensionsUsed()) if (['KHR_texture_basisu', 'EXT_meshopt_compression', 'KHR_mesh_quantization'].includes(e.extensionName)) e.dispose();
await new NodeIO().registerExtensions(ALL_EXTENSIONS).write(cik, doc); console.log('çözüldü', cik);
