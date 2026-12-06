// Poly Haven modeli → oyun glb'leri (CC0). Kullanım: node tools/gt/phmodel.mjs id1 id2 ...
// Çıktı: public/assets/ph_hd/<id>.glb (2K doku; normal UASTC), public/assets/ph/<id>.glb (1K ETC1S). Meshopt + nicemleme.
import fs from 'fs'; import path from 'path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRTextureBasisu } from '@gltf-transform/extensions';
import { meshopt, quantize, dedup, prune, weld, simplify } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import { encodeToKTX2 } from 'ktx2-encoder';
import sharp from 'sharp'; import { execFileSync } from 'child_process';

const CACHE = '.cache/phm/', OUT = 'public/assets/';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const dec = async b => { const { data, info } = await sharp(Buffer.from(b)).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { data: new Uint8Array(data), width: info.width, height: info.height }; };
// curl: Node fetch sistem vekilini (HTTPS_PROXY) kullanmıyor
const curl = url => execFileSync('curl', ['-sfL', '--max-time', '300', url], { maxBuffer: 1 << 30 });
const get = async (url, f) => { if (fs.existsSync(f)) return; const b = curl(url); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b); };

// üçgen bütçesi: eski sürümlerdeki sadeleştirme korunur (ağaç 1,6M → 14k); FPS hedefi 60
const tris = doc => { let t = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const i = p.getIndices(); t += (i ? i.getCount() : p.getAttribute('POSITION').getCount()) / 3; } return t; };
async function build(id, size, out, hd) {
  const doc = await io.read(`${CACHE}${id}/${id}.gltf`), budget = hd ? 14000 : 7000;
  await doc.transform(weld());
  for (let k = 0; k < 3 && tris(doc) > budget * 1.15; k++) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: budget / tris(doc), error: .02 + k * .03, lockBorder: false }));
  for (const tex of doc.getRoot().listTextures()) {
    const slots = doc.getGraph().listParentEdges(tex).map(e => e.getName()), nor = slots.includes('normalTexture'), col = slots.includes('baseColorTexture') || slots.includes('emissiveTexture');
    const img = await sharp(Buffer.from(tex.getImage())).resize(nor && hd ? size / 2 : size, nor && hd ? size / 2 : size, { fit: 'inside', withoutEnlargement: true }) /* HD: normal 1K UASTC (boyut bütçesi), renk 2K */.png().toBuffer();
    const k = await encodeToKTX2(new Uint8Array(img), { imageDecoder: dec, generateMipmap: true, isUASTC: nor && hd, isNormalMap: nor, needSupercompression: true, qualityLevel: col ? 200 : 160, isPerceptual: col, isSetKTX2SRGBTransferFunc: col, enableRDO: false });
    tex.setImage(k).setMimeType('image/ktx2').setURI(tex.getURI().replace(/\.(jpg|png)$/, '.ktx2'));
  }
  doc.createExtension(KHRTextureBasisu).setRequired(true);
  await doc.transform(dedup(), weld(), prune(), quantize(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  fs.writeFileSync(out, await io.writeBinary(doc));
}

for (const id of process.argv.slice(2)) {
  if (fs.existsSync(`${CACHE}${id}/done`)) continue;
  try {
    const files = JSON.parse(curl(`https://api.polyhaven.com/files/${id}`)), g = files.gltf['2k'].gltf;
    await get(g.url, `${CACHE}${id}/${id}.gltf`);
    for (const [rel, f] of Object.entries(g.include)) await get(f.url, `${CACHE}${id}/${rel}`);
    await build(id, 2048, `${OUT}ph_hd/${id}.glb`, true); await build(id, 1024, `${OUT}ph/${id}.glb`, false);
    fs.writeFileSync(`${CACHE}${id}/done`, '1');
    console.log('OK', id, Math.round(tris(await io.read(`${OUT}ph_hd/${id}.glb`))) + 'üç', (fs.statSync(`${OUT}ph_hd/${id}.glb`).size / 1e6).toFixed(1) + 'MB', (fs.statSync(`${OUT}ph/${id}.glb`).size / 1e6).toFixed(1) + 'MB');
  } catch (e) { console.log('HATA', id, e.message); }
}
