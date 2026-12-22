// Ölçümden denge katsayısı: CLIMB=1 JS=b.json node test/builds.mjs 60 && node tools/gt/balance_tune.mjs b.json [adım .8]
// Her sınıf için 4 ölçüt (varsayılan tek/sürü, en iyi boss, en iyi sürü) sınıf ortalamasına çekilir: bilinmeyenler sınıf katsayısı + kurulumlardaki becerilerin hasarı,
// becerinin payı tek başına katkısından; en küçük değişiklik (ridge). Hiçbir kurulumda işe yaramayan zayıf hasar becerileri de yükseltilir.
import fs from 'node:fs'; import { SK_BAL, CLS_BAL } from '../../shared/bal26.js'; import * as D from '../../shared/data.js';
const R = JSON.parse(fs.readFileSync(process.argv[2])), ETA = +process.argv[3] || .8, cl = (v, a, b) => Math.max(a, Math.min(b, v)), r3 = v => Math.round(v * 1000) / 1000, ln = Math.log, avg = a => a.reduce((x, y) => x + y, 0) / a.length;
const LM = [0, 1, 2, 3].map(j => avg(R.map(r => ln(r.m[j])))), lift = process.argv[4] ? ln(+process.argv[4]) : 0, sk = { ...SK_BAL }, cb = {};
for (const r of R) { const e = r.m.map((v, j) => ln(v) - LM[j] - lift), keys = [...new Set(r.bars.flatMap(b => b.slice(1)))].filter(k => D.SKILLS[k].dmg > 0), solo = Object.fromEntries(r.solo.map(s => [s[0], s]));
  const A = r.bars.map((b, j) => { const c = 2 + j % 2, z = r.z[j % 2], T = z + b.slice(1).reduce((a, k) => a + Math.max(0, solo[k]?.[c] || 0), 0); return [1.6, ...keys.map(k => b.includes(k) ? Math.max(.03, (solo[k]?.[c] || 0) / T) * 1.4 : 0)]; }); // ilk sütun sınıf katsayısı (ucuz değişken)
  const M = A.map((a, i) => [...A.map((b, j) => a.reduce((s, v, k) => s + v * b[k], 0) + (i === j ? .04 : 0)), e[i]]); for (let c = 0; c < 4; c++) { let p = c; for (let i = c; i < 4; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; [M[c], M[p]] = [M[p], M[c]]; for (let i = 0; i < 4; i++) if (i !== c) { const f = M[i][c] / M[c][c]; for (let j = c; j < 5; j++) M[i][j] -= f * M[c][j]; } }
  const y = M.map((q, i) => q[4] / q[i]), x = A[0].map((_, k) => -A.reduce((s, a, i) => s + a[k] * y[i], 0)); cb[r.cls] = r3((CLS_BAL[r.cls] || 1) * Math.exp(cl(ETA * x[0] * 1.6, -.25, .25)));
  keys.forEach((k, i) => { sk[k] = r3(cl((sk[k] || 1) * Math.exp(cl(ETA * x[i + 1] * 1.4, -.35, .35)), .4, 3)); });
  for (const s of r.solo) if (D.SKILLS[s[0]].dmg > 0 && !keys.includes(s[0]) && Math.max(s[2] / r.m[0], s[3] / r.m[1]) < .1) sk[s[0]] = r3(cl((sk[s[0]] || 1) * 1.15, .4, 3)); }
for (const k in sk) if (sk[k] === 1) delete sk[k];
const J = o => JSON.stringify(o).replace(/"/g, '').replace(/,/g, ', ').replace(/:/g, ': ');
fs.writeFileSync(new URL('../../shared/bal26.js', import.meta.url), `// v26 beceri dengesi — tools/gt/balance_tune.mjs üretir (test/builds.mjs ölçümünden). Elle düzenleme yerine aracı yeniden çalıştır.\nexport const SK_BAL = ${J(sk)};\nexport const CLS_BAL = ${J(cb)};\n`);
console.log(J(cb));
