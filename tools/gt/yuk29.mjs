// v29 yüzey paketi: <set>_rough.ktx2 → R örtülme (AO), G pürüz, B yükseklik. Kaynak: Poly Haven (CC0) arm + Displacement. node tools/gt/yuk29.mjs 0/3
import { encodeToKTX2 } from 'ktx2-encoder'; import sharp from 'sharp'; import fs from 'fs'; import { execFileSync } from 'child_process';
const C = '/tmp/claude-0/x/disp/', K = './public/assets/', [SH, SN] = (process.argv[2] || '0/1').split('/').map(Number), sets = [...new Set(fs.readdirSync(K + 'tex2k').map(f => f.replace(/_(diff|nor|rough)\.ktx2$/, '')))].sort();
const al = (u, o) => { if (!fs.existsSync(o)) { execFileSync('curl', ['-sf', '--retry', '3', '-o', o + '.p', u]); fs.renameSync(o + '.p', o); } return o; };
const dec = async b => { const { data, info } = await sharp(Buffer.from(b)).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { data: new Uint8Array(data), width: info.width, height: info.height }; };
for (const s of sets.filter((_, i) => i % SN === SH)) { if (fs.existsSync(C + s + '.ok')) continue; try {
  const j = JSON.parse(execFileSync('curl', ['-sf', '--retry', '3', 'https://api.polyhaven.com/files/' + s], { maxBuffer: 1 << 26 })), arm = al((j.arm['2k'] || j.arm['1k']).jpg.url, `${C}${s}_arm.jpg`), dsp = al((j.Displacement['2k'] || j.Displacement['1k']).jpg.url, `${C}${s}_disp.jpg`);
  for (const [dir, sz] of [['tex2k', 1024], ['tex', 512]]) { if (!fs.existsSync(`${K}${dir}/${s}_rough.ktx2`)) continue;
    const a = await sharp(arm).resize(sz, sz, { fit: 'fill' }).removeAlpha().raw().toBuffer(), h = await sharp(dsp).resize(sz, sz, { fit: 'fill' }).greyscale().normalise({ lower: 1, upper: 99 }).raw().toBuffer(), n = sz * sz, ac = a.length / n, hc = h.length / n, o = Buffer.alloc(n * 3);
    for (let i = 0; i < n; i++) { o[i * 3] = a[i * ac]; o[i * 3 + 1] = a[i * ac + 1]; o[i * 3 + 2] = h[i * hc]; }
    const png = await sharp(o, { raw: { width: sz, height: sz, channels: 3 } }).png().toBuffer(); fs.writeFileSync(`${K}${dir}/${s}_rough.ktx2`, await encodeToKTX2(new Uint8Array(png), { imageDecoder: dec, generateMipmap: true, isUASTC: true, needSupercompression: true, isPerceptual: false, isSetKTX2SRGBTransferFunc: false, enableRDO: false, uastcLDRQualityLevel: 1 })); }
  fs.writeFileSync(C + s + '.ok', ''); console.log('tamam', s); } catch (e) { console.log('HATA', s, String(e.message).slice(0, 160)); } }
console.log('BITTI', SH);
