// Sınıf dengesi × oyuncu seçimi: her sınıf 5 farklı eşya setiyle; varsayılan çubuk, boss avcısı ve sürü biçici kurulumları, anahtar beceri ve Kader seçimi farkı.
// Kullanım: [G0=20 başka eşya setleri] node test/builds.mjs [seviye]   (sınıflar ayrı işlemlerde koşar)
import { spawn } from 'node:child_process';
import os from 'node:os';
import * as D from '../shared/data.js';
const LV = +process.argv[2] || 60, one = process.argv[3], G0 = +process.env.G0 || 0, G = [1, 2, 3, 4, 5].map(g => g + G0), med = a => a.sort((x, y) => x - y)[a.length >> 1], K = x => Math.round(x / 1000);
if (one) {
  const { bench } = await import('./balance.mjs'), C = D.CLASSES[one], b0 = C.skills[0], act = C.tree.filter(k => k !== b0 && D.SKILLS[k].type !== 'passive' && !D.SKILLS[k].ult);
  // tepe tırmanışı: oyuncunun bulacağı en iyi kurulum (varsayılandan başla, yuva yuva değiştir)
  const E = (b, pack) => (bench(one, b, pack, G[0], { gear: G[0] })[0] + bench(one, b, pack, G[1], { gear: G[1] })[0]) / 2;
  // tek becerinin katkısı (yalnız temel saldırıya göre): tek hedef ve sürü ayrı; uzman beceri uzmanlığıyla değerlenir
  const z0 = E([b0, '', '', '', ''], false), z1 = E([b0, '', '', '', ''], true), solo = act.map(k => [k, D.SKILLS[k].type, E([b0, k, '', '', ''], false) - z0, E([b0, k, '', '', ''], true) - z1]);
  const climb = pack => { let b = C.skills.slice(), v = E(b, pack); const rank = solo.slice().sort((x, y) => y[pack ? 3 : 2] - x[pack ? 3 : 2]).map(x => x[0]); for (let r = 0; r < 2; r++) for (let sl = 1; sl < 5; sl++) for (const k of rank.slice(0, r ? 10 : 16)) { if (b.includes(k)) continue; const n = b.slice(); n[sl] = k; const q = E(n, pack); if (q > v * 1.01) { v = q; b = n; } } return b; };
  const B = { std: C.skills, boss: climb(false), suru: climb(true) }, r = { cls: one, solo };
  const M = (bar, pack, o = {}) => med(G.map(g => bench(one, bar, pack, g, { gear: g, ...o })[0]));
  for (const n in B) r[n] = [M(B[n], false), M(B[n], true)];
  const st = G.map(g => bench(one, C.skills, false, g, { gear: g })[2]); r.ehp = med(st.map(x => x.maxHp * (1 + (x.armor || 0) / (LV * 40 + 400)))); // yaklaşık dayanıklılık
  r.key = C.tree.filter(k => D.SKILLS[k].key).map(k => [k, M(B.boss, false, { key: k }) / r.boss[0]]); r.bars = B;
  process.stdout.write(JSON.stringify(r)); process.exit(0);
}
const cls = Object.keys(D.CLASSES), out = []; let i = 0;
await Promise.all(Array.from({ length: Math.max(1, os.cpus().length - 1) }, async () => { while (i < cls.length) { const c = cls[i++]; out.push(await new Promise(ok => { let s = ''; const p = spawn(process.execPath, [process.argv[1], LV, c], { stdio: ['ignore', 'pipe', 'inherit'] }); p.stdout.on('data', d => s += d); p.on('close', () => ok(JSON.parse(s))); })); } }));
out.sort((a, b) => cls.indexOf(a.cls) - cls.indexOf(b.cls)); const mean = f => out.reduce((a, r) => a + f(r), 0) / out.length;
console.log('sınıf        std tek/sürü   boss tek/sürü   sürü tek/sürü   dayanık   anahtar beceri etkisi');
for (const r of out) console.log(r.cls.padEnd(12), [r.std, r.boss, r.suru].map(x => (K(x[0]) + '/' + K(x[1])).padEnd(14)).join(' '), String(K(r.ehp)).padStart(5), '  ', r.key.map(([k, v]) => k + ' ' + v.toFixed(2)).join('  '));
for (const [n, f] of [['std tek', r => r.std[0]], ['std sürü', r => r.std[1]], ['boss kurulumu tek', r => r.boss[0]], ['sürü kurulumu sürü', r => r.suru[1]]]) { const m = mean(f); console.log(n.padEnd(20), 'ort', K(m), ' ', out.map(r => r.cls.slice(0, 5) + ' ' + (f(r) / m).toFixed(2)).join('  ')); }
if (process.env.JS) (await import('node:fs')).writeFileSync(process.env.JS, JSON.stringify(out));
if (process.env.BAR) for (const r of out) console.log(r.cls, JSON.stringify(r.bars));
