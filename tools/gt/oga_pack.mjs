// v23 OpenGameArt canavarları (tools/gt/oga_export.py çıktısı) → public/assets/mon/oga_<ad>.glb: dokular malzemeye bağlanır, 1K KTX2 + meshopt.
// Kullanım: node tools/gt/oga_pack.mjs <glb_klasör> <kaynak_klasör>
import fs from 'fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRTextureBasisu } from '@gltf-transform/extensions';
import { meshopt, quantize, dedup, prune, weld } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import { encodeToKTX2 } from 'ktx2-encoder';
import sharp from 'sharp';
const [GLB, SRC] = process.argv.slice(2);
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const dec = async b => { const { data, info } = await sharp(Buffer.from(b)).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { data: new Uint8Array(data), width: info.width, height: info.height }; };
const ktx = async (file, nor) => { const img = await sharp(file).resize(1024, 1024, { fit: 'inside', withoutEnlargement: true }).png().toBuffer();
  return encodeToKTX2(new Uint8Array(img), { imageDecoder: dec, generateMipmap: true, isUASTC: false, isNormalMap: nor, needSupercompression: true, qualityLevel: 200, isPerceptual: !nor, isSetKTX2SRGBTransferFunc: !nor }); };
// malzeme adı → [renk, normal] (kaynak klasöre göre)
const F = `${SRC}/forest-monster/x/texture/`, Z = `${SRC}/male-city-zombie-ready-for-use-in-game-engines/x/InfectedCityMan_`;
const MAP = {
  forest: { Monster: [F + 'forest-monster-skin1.png', F + 'forest-monster-norm.png'], Tree: [F + 'tree.png', F + 'tree-norm.png'] },
  thinzombie: { zombie: [`${SRC}/thin-zombie-awake-zombie-asset/x/new_thin_zombie.png`, null] },
  cityzombie: { City_Man_Infected_Outfit1: [Z + 'City_Man_Infected_Outfit1_BaseColor.png', Z + 'City_Man_Infected_Outfit1_Normal.png'], City_Infected_Man_Body1: [Z + 'City_Infected_Man_Body1_BaseColor.png', Z + 'City_Infected_Man_Body1_Normal.png'] },
  dragon: {},
};
for (const name of Object.keys(MAP)) {
  const doc = await io.read(`${GLB}/${name}.glb`), root = doc.getRoot();
  for (const m of root.listMaterials()) { const t = MAP[name][m.getName()]; if (!t) continue;
    const c = doc.createTexture(m.getName() + '_c').setImage(await ktx(t[0], false)).setMimeType('image/ktx2'); m.setBaseColorTexture(c).setBaseColorFactor([1, 1, 1, 1]).setRoughnessFactor(.85).setMetallicFactor(0);
    if (t[1]) m.setNormalTexture(doc.createTexture(m.getName() + '_n').setImage(await ktx(t[1], true)).setMimeType('image/ktx2')); }
  for (const tex of root.listTextures()) if (tex.getMimeType() === 'image/png') { const p = `/tmp/oga_${name}.png`; fs.writeFileSync(p, tex.getImage()); tex.setImage(await ktx(p, false)).setMimeType('image/ktx2'); }
  doc.createExtension(KHRTextureBasisu).setRequired(true);
  await doc.transform(dedup(), weld(), prune(), quantize({ pattern: /^(?!POSITION)/ }) /* iskeletli modelde konum nicemlemesi düğüm dönüşümüne kayar ve yok sayılır → bozulur */, meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  const out = `public/assets/mon/oga_${name}.glb`; fs.writeFileSync(out, await io.writeBinary(doc)); console.log(out, (fs.statSync(out).size / 1024 | 0) + ' KB');
}
