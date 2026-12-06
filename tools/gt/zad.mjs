// 0 A.D. (CC-BY-SA 3.0) iskeletli hayvan modeli → animasyonlu oyun glb'si.
// Kullanım: node tools/gt/zad.mjs <0ad art klasörü>   (assimp CLI gerekir: apt-get install assimp-utils)
// Çıktı: public/assets/mon/zad_<ad>.glb — klipler: Idle, Walk, Run, Attack, Death
import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFileSync } from 'child_process';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, quantize, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';

const ART = process.argv[2], TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'zad-'));
const Q = 'animation/quadraped/', S = 'meshes/skeletal/', T = 'textures/skins/skeletal/';
const LIST = {
  mastiff: { mesh: 'mastiff.dae', tex: 'brit/mastiff_a_01.png', an: { Idle: 'mastiff_idle', Walk: 'mastiff_run', Run: 'mastiff_run', Attack: 'mastiff_attack', Death: 'mastiff_death' } },
  wolf: { mesh: 'wolf.dae', tex: 'animal_wolf_grey.png', an: { Idle: 'wolf_idle_01', Walk: 'wolf_walk', Run: 'wolf_run', Attack: 'wolf_attack_01', Death: 'wolf_death_01' } },
  // Croc.dae assimp'i çökertiyor (segfault)
  // croc: { mesh: 'Croc.dae', tex: 'animal_crocodile.png', an: { Idle: 'Croc_idle1', Walk: 'Croc_walk', Run: 'Croc_run', Attack: 'Croc_attack', Death: 'Croc_death' } },
  boar: { mesh: 'animal_boar.dae', tex: 'animal_boar_01.png', an: { Idle: 'animal_boar_idle_01', Walk: 'animal_boar_run_01', Run: 'animal_boar_run_01', Attack: 'animal_boar_attack_01', Death: 'animal_boar_death_01' } },
  bear: { mesh: 'bear.dae', tex: 'animal_bear_brown.png', an: { Idle: 'bear_idle_01', Walk: 'bear_walk', Run: 'bear_run', Attack: 'bear_attack_01', } }, // bear_death_01 assimp'i çökertiyor: istemci devirerek öldürür
  polarbear: { mesh: 'bear_polar.dae', tex: 'animal_bear_white.png', an: { Idle: 'bear_idle_01', Walk: 'bear_walk', Run: 'bear_run', Attack: 'bear_attack_02', } }, // bear_death_01 assimp'i çökertiyor: istemci devirerek öldürür
  tiger: { mesh: 'tiger.dae', tex: 'animal_tiger.png', an: { Idle: 'feline_idle_01', Walk: 'feline_walk', Run: 'feline_run', Attack: 'feline_attack', Death: 'feline_death' } },
};

await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const toGlb = (src, name) => { const o = path.join(TMP, name + '.glb'); execFileSync('assimp', ['export', src, o, '-fglb2'], { stdio: 'ignore' }); return o; };

for (const [id, m] of Object.entries(LIST)) try {
  const doc = await io.read(toGlb(ART + S + m.mesh, id)), root = doc.getRoot(), buf = root.listBuffers()[0];
  root.listAnimations().forEach(a => a.dispose());
  const byName = new Map(root.listNodes().map(n => [n.getName(), n]));
  for (const [clip, file] of Object.entries(m.an)) {
    const src = (await io.read(toGlb(ART + Q + file + '.dae', id + clip))).getRoot().listAnimations()[0];
    if (!src) throw new Error(`${id}: ${file} animasyon yok`);
    const anim = doc.createAnimation(clip); let n = 0;
    for (const ch of src.listChannels()) {
      const node = byName.get(ch.getTargetNode()?.getName()); if (!node) continue;
      const s = ch.getSampler(), cp = a => doc.createAccessor().setType(a.getType()).setArray(a.getArray().slice()).setBuffer(buf);
      const smp = doc.createAnimationSampler().setInput(cp(s.getInput())).setOutput(cp(s.getOutput())).setInterpolation(s.getInterpolation());
      anim.addSampler(smp).addChannel(doc.createAnimationChannel().setTargetNode(node).setTargetPath(ch.getTargetPath()).setSampler(smp)); n++;
    }
    if (!n) throw new Error(`${id}/${clip}: kemik adları eşleşmedi`);
  }
  // doku: orijinal boyalı deri (1K JPEG); 0 A.D. alfa kanalı oyuncu rengi maskesi, kullanılmıyor
  const jpg = await sharp(ART + T + m.tex).resize(1024, 1024, { fit: 'inside', withoutEnlargement: true }).removeAlpha().jpeg({ quality: 86 }).toBuffer();
  const tex = doc.createTexture(id).setImage(jpg).setMimeType('image/jpeg');
  for (const mat of root.listMaterials()) mat.setBaseColorTexture(tex).setBaseColorFactor([1, 1, 1, 1]).setRoughnessFactor(.85).setMetallicFactor(0).setAlphaMode('OPAQUE');
  await doc.transform(dedup(), prune(), quantize(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  const out = `public/assets/mon/zad_${id}.glb`; fs.writeFileSync(out, await io.writeBinary(doc));
  console.log('OK', id, (fs.statSync(out).size / 1e3).toFixed(0) + 'KB', root.listAnimations().map(a => a.getName() + ':' + a.listChannels().length).join(' '));
} catch (e) { console.log('HATA', id, e.message.split('\n')[0]); }
