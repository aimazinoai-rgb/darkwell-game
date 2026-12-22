// Ölçümden denge katsayısı üretir: JS=/tmp/b.json node test/builds.mjs 60 && node tools/gt/balance_tune.mjs /tmp/b.json
// Amaç: her beceri seçilmeye değer olsun (zayıflar yükselir, aykırılar törpülenir; uzmanlık kalır), sınıflar en iyi kurulumlarıyla da yakın olsun.
// Kırılgan sınıf biraz daha çok vurur (risk = ödül).
import fs from 'node:fs'; import { SK_BAL, CLS_BAL } from '../../shared/bal26.js'; import * as D from '../../shared/data.js';
const G = +process.argv[3] || 1; /* adım gücü: sonraki turlarda küçült */ const R = JSON.parse(fs.readFileSync(process.argv[2])), med = a => a.slice().sort((x, y) => x - y)[a.length >> 1], cl = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = v => Math.round(v * 100) / 100;
const N = R.map(r => (r.boss[0] * r.suru[1]) ** .5), all = R.flatMap((r, i) => r.solo.filter(s => D.SKILLS[s[0]].dmg > 0 && s[1] !== 'buff').map(s => [r.cls, s[0], s[2] / N[i], s[3] / N[i]]));
const mt = med(all.map(a => a[2]).filter(v => v > 0)), ms = med(all.map(a => a[3]).filter(v => v > 0)), sk = { ...SK_BAL };
for (const [, k, t, s] of all) { const q = Math.max(t / mt, s / ms, .12), f = cl(q ** ((q < 1 ? -.4 : -.35) * G), .7, 1.5); sk[k] = r2(cl((sk[k] || 1) * f, .5, 2.2)); if (Math.abs(sk[k] - 1) < .05) delete sk[k]; }
const F = [r => r.std[0], r => r.std[1], r => r.boss[0], r => r.boss[0], r => r.suru[1], r => r.suru[1]], M = F.map(f => med(R.map(f))), E = med(R.map(r => r.ehp)), cb = {};
for (const r of R) { const pow = F.reduce((a, f, i) => a * (f(r) / M[i]), 1) ** (1 / F.length), want = cl((E / r.ehp) ** .15, .95, 1.1), v = r2((CLS_BAL[r.cls] || 1) * (want / pow) ** .8); if (v !== 1) cb[r.cls] = v; }
for (const r of R) { const b = r.boss[0] / M[2], u = r.suru[1] / M[4], q = Math.sqrt(b * u), B = r.bars.boss, S = r.bars.suru; // boss ve sürü kurulumu arasındaki fark, yalnız o kurulumun becerilerinden düzeltilir
  for (const [L, O, v] of [[B, S, b / q], [S, B, u / q]]) for (const k of L.slice(1)) if (!O.includes(k) && D.SKILLS[k].dmg > 0) sk[k] = r2(cl((sk[k] || 1) * cl(v ** -.7, .75, 1.35), .45, 2.4)); }
fs.writeFileSync(new URL('../../shared/bal26.js', import.meta.url), `// v26 beceri dengesi — tools/gt/balance_tune.mjs üretir (test/builds.mjs ölçümünden). Elle düzenleme yerine aracı yeniden çalıştır.\nexport const SK_BAL = ${JSON.stringify(sk).replace(/"/g, '').replace(/,/g, ', ')};\nexport const CLS_BAL = ${JSON.stringify(cb).replace(/"/g, '').replace(/,/g, ', ')};\n`);
console.log(Object.keys(sk).length, 'beceri', JSON.stringify(cb));
