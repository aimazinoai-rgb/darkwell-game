import { encodeToKTX2 } from 'ktx2-encoder';
import sharp from 'sharp'; import fs from 'fs';
const dec = async b => { const { data, info } = await sharp(Buffer.from(b)).toColourspace('srgb').ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { data: new Uint8Array(data), width: info.width, height: info.height }; };
const SRC = '.cache/tex2k_new/', K = './public/assets/';
const files = fs.readdirSync(SRC); const sets = [...new Set(files.map(f => (f.match(/^(.*)_(diff|nor_gl|rough)\./) || [])[1]).filter(Boolean))].filter(s => files.some(f => f.startsWith(s + '_diff.')));
const [SH, SN] = (process.argv[2] || '0/1').split('/').map(Number); // paralel parça: node enc3.mjs 0/3
const find = (s, k) => files.find(f => f.startsWith(`${s}_${k}.`));
for (const s of sets.filter((_, i) => i % SN === SH)) for (const [dir, sz] of [['tex2k', 2048], ['tex', 1024]]) for (const kind of ['diff', 'nor', 'rough']) {
  const on = `${K}${dir}/${s}_${kind}.ktx2`; if (fs.existsSync(on)) continue;
  let img; const src = find(s, kind === 'nor' ? 'nor_gl' : kind);
  if (src) img = sharp(SRC + src).resize(sz, sz, { fit: 'fill' });
  else if (kind === 'rough') img = sharp(SRC + find(s, 'diff')).resize(sz, sz, { fit: 'fill' }).greyscale().negate().linear(.6, 90);
  else img = sharp({ create: { width: sz, height: sz, channels: 3, background: { r: 128, g: 128, b: 255 } } });
  const buf = await img.toColourspace('srgb').png().toBuffer(), nor = kind === 'nor', diff = kind === 'diff';
  const out = await encodeToKTX2(new Uint8Array(buf), { imageDecoder: dec, generateMipmap: true, isUASTC: nor, isNormalMap: nor, needSupercompression: true, qualityLevel: diff ? 200 : 160, isPerceptual: diff, isSetKTX2SRGBTransferFunc: diff, enableRDO: nor, rdoQualityLevel: 1.5 });
  fs.writeFileSync(on, out); console.log(dir, s, kind, out.length);
}
console.log('BITTI', sets.join(' '));
