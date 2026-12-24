// v29 eşya yönleri: aynı takım, aynı sayıda özellik, üç iz yönü + düz hasar. Her sınıfta hangi yön hangi dövüşte önde?
// Kullanım: node test/izler29.mjs [sınıf]   → tek (boss), sürü (ölmeyen 8), dalga (ölüp yenisi gelen 8); izsiz iyi eşyaya oran (hiz = hepsi saldırı hızı)
import { spawnSync, spawn } from 'node:child_process'; import * as D from '../shared/data.js';
const one = process.argv[2], S = ['weapon', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring1', 'ring2'], hep = k => Object.fromEntries(S.map(s => [s, k]));
export const YONLER = { duz: { weapon: 'allSkills', helm: 'allSkills', amulet: 'cdr', ring1: 'atkSpd', ring2: 'cdr', gloves: 'atkSpd', boots: 'armor', chest: 'hp' }, hiz: hep('atkSpd'),
  derin: { ...hep('izBol'), weapon: 'izCok', gloves: 'izCok', amulet: 'izGuc', ring1: 'izGuc', ring2: 'izGuc' },
  yer: { ...hep('izYer'), weapon: 'allSkills', gloves: 'izUzat', helm: 'izUzat', ring1: 'cdr', ring2: 'cdr' },
  salgin: { ...hep('izBol'), weapon: 'izGuc', gloves: 'izYay', ring1: 'izYay', ring2: 'izYay', helm: 'izCd', amulet: 'izCd' } };
const gm = a => Math.exp(a.reduce((x, y) => x + Math.log(Math.max(1, y)), 0) / a.length), G = Array.from({ length: 12 }, (_, i) => i + 1);
if (one) { const { bench } = await import('./balance.mjs'), bar = [...D.KIT28[one]], can = gm(G.map(g => bench(one, bar, true, g, { gear: g, iz: YONLER.duz })[0])) / 8 * 3, R = {};
  for (const y in YONLER) R[y] = [gm(G.map(g => bench(one, bar, false, g, { gear: g, iz: YONLER[y] })[0])), gm(G.map(g => bench(one, bar, true, g, { gear: g, iz: YONLER[y] })[0])), gm(G.map(g => bench(one, bar, true, g, { gear: g, iz: YONLER[y], can })[0]))];
  process.stdout.write(JSON.stringify(R)); process.exit(0); }
const L = Object.keys(D.CLASSES), Q = [...L], out = {}; await Promise.all([1, 2, 3, 4].map(async () => { while (Q.length) { const c = Q.shift(); out[c] = await new Promise(r => { let b = ''; const q = spawn(process.execPath, [new URL(import.meta.url).pathname, c, '60']); q.stdout.on('data', d => b += d); q.on('close', () => r(JSON.parse(b))); }); } }));
console.log('sınıf        yön      tek  sürü dalga   (izsiz iyi eşya = 1,00)'); for (const c of L) for (const y of ['hiz', 'derin', 'yer', 'salgin']) console.log(c.padEnd(12), y.padEnd(7), out[c][y].map((v, i) => (v / out[c].duz[i]).toFixed(2)).join('  '));
