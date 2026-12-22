// Sınıf dengesi × oyuncu seçimi. Her sınıf: varsayılan çubuk + bilinen en iyi kurulum havuzu (test/bars26.json), 12 eşya setinin geometrik ortalaması.
// Kullanım: node test/builds.mjs [seviye]   G0=100 (başka eşya setleri) CLIMB=1 (yeni kurulum ara, havuza ekle) JS=dosya (tuner girdisi)
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os';
import * as D from '../shared/data.js';
const LV = +process.argv[2] || 60, one = process.argv[3], G0 = +process.env.G0 || 0, G = Array.from({ length: 12 }, (_, i) => i + 1 + G0), K = x => Math.round(x / 1000), PF = new URL('./bars26.json', import.meta.url);
const pool = fs.existsSync(PF) ? JSON.parse(fs.readFileSync(PF)) : {}, gm = a => Math.exp(a.reduce((x, y) => x + Math.log(Math.max(1, y)), 0) / a.length);
if (one) {
  const { bench } = await import('./balance.mjs'), C = D.CLASSES[one], b0 = C.skills[0], act = C.tree.filter(k => k !== b0 && D.SKILLS[k].type !== 'passive' && !D.SKILLS[k].ult), memo = {};
  const E = (b, pk, gs) => memo[b + pk + gs] ??= gm(gs.map(g => bench(one, b, pk, g, { gear: g })[0])), g3 = G.slice(0, 3), P = (pool[one] || []).map(s => s.split(','));
  const z = [E([b0, '', '', '', ''], false, g3), E([b0, '', '', '', ''], true, g3)], solo = act.map(k => [k, D.SKILLS[k].type, E([b0, k, '', '', ''], false, g3) - z[0], E([b0, k, '', '', ''], true, g3) - z[1]]);
  const best = pk => [C.skills, ...P].map(b => [b, E(b, pk, g3)]).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([b]) => [b, E(b, pk, G)]).sort((x, y) => y[1] - x[1])[0];
  if (process.env.CLIMB) for (const pk of [false, true]) { let b = best(pk)[0].slice(), v = E(b, pk, g3); const rank = solo.slice().sort((x, y) => y[pk ? 3 : 2] - x[pk ? 3 : 2]).slice(0, 14).map(x => x[0]);
    for (let sl = 1; sl < 5; sl++) for (const k of rank) { if (b.includes(k)) continue; const n = b.slice(); n[sl] = k; const q = E(n, pk, g3); if (q > v * 1.02) { v = q; b = n; } } if (!P.some(x => x + '' === b + '') && b + '' !== C.skills + '') P.push(b); }
  const B = best(false), S = best(true), st = G.map(g => bench(one, C.skills, false, g, { gear: g })[2]);
  process.stdout.write(JSON.stringify({ cls: one, m: [E(C.skills, false, G), E(C.skills, true, G), B[1], S[1]], bars: [C.skills, C.skills, B[0], S[0]], z, solo, ehp: gm(st.map(x => x.maxHp * (1 + (x.armor || 0) / (LV * 40 + 400)))), pool: P.map(String) })); process.exit(0);
}
const cls = Object.keys(D.CLASSES), out = []; let i = 0;
await Promise.all(Array.from({ length: Math.max(1, os.cpus().length - 1) }, async () => { while (i < cls.length) { const c = cls[i++]; out.push(await new Promise(ok => { let s = ''; const p = spawn(process.execPath, [process.argv[1], LV, c], { stdio: ['ignore', 'pipe', 'inherit'] }); p.stdout.on('data', d => s += d); p.on('close', () => ok(JSON.parse(s))); })); } }));
out.sort((a, b) => cls.indexOf(a.cls) - cls.indexOf(b.cls)); if (process.env.CLIMB) fs.writeFileSync(PF, JSON.stringify(Object.fromEntries(out.map(r => [r.cls, r.pool])), null, 1));
if (process.env.JS) fs.writeFileSync(process.env.JS, JSON.stringify(out));
let sd = 0; ['varsayılan tek', 'varsayılan sürü', 'en iyi boss', 'en iyi sürü'].forEach((n, j) => { const M = gm(out.map(r => r.m[j])), q = out.map(r => r.m[j] / M); sd += q.reduce((a, x) => a + Math.log(x) ** 2, 0); console.log(n.padEnd(16), 'ort', String(K(M)).padStart(4), ' ' + Math.min(...q).toFixed(2) + '–' + Math.max(...q).toFixed(2) + '  ', out.map((r, k) => r.cls.slice(0, 5) + ' ' + q[k].toFixed(2)).join('  ')); });
const sv = out.flatMap(r => { const m = r.solo.filter(s => D.SKILLS[s[0]].dmg > 0).map(s => Math.max(s[2] / r.m[0], s[3] / r.m[1])); return m; }); console.log('sapma', Math.sqrt(sd / 4 / out.length).toFixed(3), ' işe yaramaz beceri', sv.filter(v => v < .08).length + '/' + sv.length);
