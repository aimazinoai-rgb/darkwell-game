// v25 canavarları: tools/gt/v25_export.py çıktısı + tools/gt/v25_img (dokular) → public/assets/mon/oga_<ad>.glb (KTX2 1K, meshopt).
// Kullanım: node tools/gt/v25_pack.mjs <glb_klasör> <doku_klasör> [ad...]
import fs from 'fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRTextureBasisu } from '@gltf-transform/extensions';
import { meshopt, quantize, dedup, prune, weld, resample } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import { encodeToKTX2 } from 'ktx2-encoder';
import sharp from 'sharp';
const [GLB, TEX, ...ONLY] = process.argv.slice(2);
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const dec = async b => { const { data, info } = await sharp(Buffer.from(b)).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { data: new Uint8Array(data), width: info.width, height: info.height }; };
const ktx = async (file, nor) => { const img = await sharp(file).flatten({ background: '#808080' }).resize(1024, 1024, { fit: 'fill', withoutEnlargement: true }).png().toBuffer();
  return encodeToKTX2(new Uint8Array(img), { imageDecoder: dec, generateMipmap: true, isUASTC: false, isNormalMap: nor, needSupercompression: true, qualityLevel: 200, isPerceptual: !nor, isSetKTX2SRGBTransferFunc: !nor }); };
const hex = h => [16, 8, 0].map(s => Math.pow(((h >> s) & 255) / 255, 2.2)).concat(1);
// m: malzeme → { c: renk dokusu, n: normal, e: ışıma, f: renk çarpanı, r: pürüz, k: metal }
const J = {
  bonegolem: { m: { Bone_Golem: { c: 'bonegolem/Bone_Golem_Diffuse' } } },
  troll: { m: { med: { x: [.42, .46, .36], c: 'troll/troll_baseTexBaked_png', n: 'troll/troll_normals_png' }, cloth: { x: [.45, .4, .36], c: 'troll/cloth_uv_png', n: 'troll/cloth_uv_NRM_png' }, eye: { c: 'troll/eye_Diffuse_Color' } } },
  minotaur: { m: { Fur: { c: 'minotaur/catfur_jpg', f: 0x5a3a28 }, Horns: { f: 0xb8a888, r: .5 }, Black: { f: 0x14100e }, Skin: { n: 'minotaur/minotaur_muscle_n', f: 0x6a3a2a }, SkinNoNormal: { f: 0x6a3a2a }, Iron: { f: 0x6a6660, k: .8, r: .5 }, Red: { f: 0x6a0a08 }, Gold: { f: 0x8a6a28, k: .8, r: .45 }, RoughWood: { f: 0x3a2616 }, Leather: { f: 0x3a2214 }, Steel: { f: 0x8a8a90, k: .9, r: .4 } } },
  lavagolem: { m: { golem_mat: { c: 'lavagolem/diff', e: 'lavagolem/golem_emit_png' } } },
  rockgolem: { m: { Golem_mat: { c: 'rockgolem/GolemTex_v9_png', n: 'rockgolem/GolemTex_norm_V6' } } },
  firegolem: { src: 'elegolem', m: { fireBaked: { c: 'elegolem/fire_diffuse', n: 'elegolem/fire_normal' } } },
  icegolem: { src: 'elegolem', m: { fireBaked: { c: 'elegolem/iceDiffuse', n: 'elegolem/iceNormal', r: .45 } } },
  lavaspawn: { m: { LavaSpawn: { c: 'lavaspawn/med_texture', n: 'lavaspawn/low_normal' } } },
  werewolf: { m: { 'MAT-werewolf': { c: 'werewolf/werewolf_diffuse_png', n: 'werewolf/werewolf_normal_png' } } },
  priest: { m: { 'body.002': { c: 'priest/body_high_png', n: 'priest/body_normal_png_001' }, gloves: { c: 'priest/body_high_png', n: 'priest/body_normal_png_001' }, glass: { f: 0x14100e, r: .4 }, helmet: { c: 'priest/helmet_text_png', n: 'priest/helmet_normal' }, tunic: { c: 'priest/mantle_text', n: 'priest/mantle_normal' }, metal: { f: 0x6a5a40, k: .8, r: .5 }, body: { c: 'priest/robe_text', n: 'priest/robe_normal_png' }, stripes: { c: 'priest/stripes_png', n: 'priest/stripes_normal' } } },
  hound: { m: { main: { c: 'hound/retopo_high_defaultMat_color_png', n: 'hound/retopo_high_defaultMat_nmap_png', r: .7 } } },
  skinny: { m: { None: { c: 'skinny/test_None_color_png', n: 'skinny/test_None_nmap_png', r: .7 }, eyes: { f: 0x8a2008, r: .3 }, Material: { c: 'skinny/skirt_test_Volume97_color_png', n: 'skinny/skirt_test_Volume97_nmap_png' } } },
  chained: { m: { MatChainedDemon: { c: 'chained/diffuse' } } },
  glutton: { m: { glutton_toon: { c: 'glutton/gluttonPaint_png' } } },
  skeleton: { old: process.env.SKEL, m: { pas: { f: 0x5a4a40, k: .75, r: .55 }, deri: { f: 0x2a1a10 }, tahta: { f: 0x3a2818, r: .8 } } }, // dokular eski pbr_skeleton.glb'den (SKEL) aynen alınır
  dragon: { m: { Material: { c: 'dragon/dragon_black' } } },
  cityzombie: { m: { City_Man_Infected_Outfit1: { c: 'cityzombie/Outfit_BaseColor', n: 'cityzombie/Outfit_Normal' }, City_Infected_Man_Body1: { c: 'cityzombie/Body1_BaseColor', n: 'cityzombie/Body1_Normal' } } },
};
for (const name of (ONLY.length ? ONLY : Object.keys(J))) {
  const j = J[name], doc = await io.read(`${GLB}/${j.src || name}.glb`), root = doc.getRoot();
  const T = async (f, nor) => doc.createTexture(f).setImage(await ktx(`${TEX}/${f}.png`, nor)).setMimeType('image/ktx2');
  const old = j.old && (await io.read(j.old)).getRoot().listMaterials();
  const cp = t => t && doc.createTexture(t.getName()).setImage(t.getImage()).setMimeType(t.getMimeType());
  for (const m of root.listMaterials()) { const o = old && old.find(x => x.getName() === m.getName()); if (o) { m.setBaseColorTexture(cp(o.getBaseColorTexture())).setNormalTexture(cp(o.getNormalTexture())).setMetallicRoughnessTexture(cp(o.getMetallicRoughnessTexture())).setBaseColorFactor(o.getBaseColorFactor()).setMetallicFactor(o.getMetallicFactor()).setRoughnessFactor(o.getRoughnessFactor()).setAlphaMode(o.getAlphaMode()); continue; }
    const t = j.m[m.getName()]; m.setMetallicFactor(t?.k ?? 0).setRoughnessFactor(t?.r ?? .85); if (!t) continue;
    m.setBaseColorFactor(t.x ? [...t.x, 1] : t.f != null ? hex(t.f).map((v, i) => i < 3 && t.c ? Math.min(1, v * 6) : v) : [1, 1, 1, 1]).setAlphaMode('OPAQUE');
    if (t.c) m.setBaseColorTexture(await T(t.c, false)); if (t.n) m.setNormalTexture(await T(t.n, true)); if (t.e) m.setEmissiveTexture(await T(t.e, false)).setEmissiveFactor([1, 1, 1]); }
  for (const tex of root.listTextures()) if (tex.getMimeType() !== 'image/ktx2') tex.setImage(await ktx(Buffer.from(tex.getImage()), false)).setMimeType('image/ktx2');
  doc.createExtension(KHRTextureBasisu).setRequired(true);
  await doc.transform(dedup(), weld(), prune(), resample(), quantize({ pattern: /^(?!POSITION)/ }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  const out = `public/assets/mon/oga_${name}.glb`; fs.writeFileSync(out, await io.writeBinary(doc)); console.log(name, (fs.statSync(out).size / 1024 | 0) + ' KB');
}
