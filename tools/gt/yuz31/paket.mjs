// yüz dokuları → KTX2: node tools/gt/yuz31/paket.mjs sorc_m barb_m …   (renk ve kabartma tam kalite)
import { encodeToKTX2 } from 'ktx2-encoder'; import sharp from 'sharp'; import fs from 'fs';
const T = '/tmp/claude-0/x/yuz/t/', O = new URL('../../../public/assets/yuz31/', import.meta.url).pathname;
const dec = async b => { const { data, info } = await sharp(Buffer.from(b)).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { data: new Uint8Array(data), width: info.width, height: info.height }; };
const k = async (ad, s, o) => (!process.env.SADECE || ad.endsWith('_' + process.env.SADECE)) && fs.writeFileSync(O + ad + '.ktx2', await encodeToKTX2(new Uint8Array(await sharp(T + ad + '.png').resize(s, s, { kernel: 'lanczos3' }).png({ compressionLevel: 1 }).toBuffer()), { imageDecoder: dec, generateMipmap: true, needSupercompression: true, ...o }));
await Promise.all(process.argv.slice(2).filter(a => a !== '-').flatMap(a => [k(a + '_c', 2048, { isUASTC: true, isPerceptual: true, isSetKTX2SRGBTransferFunc: true }), k(a + '_n', 2048, { isUASTC: true, isNormalMap: true, isPerceptual: false, isSetKTX2SRGBTransferFunc: false }), k(a + '_o', 1024, { isUASTC: false, qualityLevel: 255, isPerceptual: false, isSetKTX2SRGBTransferFunc: false }), k(a + '_g', 512, { isUASTC: true, isPerceptual: true, isSetKTX2SRGBTransferFunc: true })]));
await sharp(T + 'kirpik.png').webp({ quality: 92 }).toFile(O + 'kirpik.webp');
await sharp(T + 'sac.png').webp({ quality: 90, alphaQuality: 95 }).toFile(O + 'sac.webp');
