// Eşya × beceri uyumu: aynı seviyede 8 efsanevi eşya, aynı özellikler; yalnız eşyaların gücü değişir.
//   dağınık = kendi sınıfından rastgele beceri güçleri • uyumlu = çubuktaki becerilere ait güçlerden en çok işe yarayan 8'i (+ takım kurulumunda iz özelliği)
// Kullanım: node test/uyum.mjs [seviye]   CLS=sınıf  JS=dosya  AY=1 (güç güç katkı)  SEC=önceki JS dosyası (kısa doğrulama)
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import * as D from '../shared/data.js';
const LV = +process.argv[2] || 60, one = process.argv[3], CAN = [3e6, 2.5e5], gm = a => Math.exp(a.reduce((x, y) => x + Math.log(Math.max(1, y)), 0) / a.length), K = x => Math.round(x / 1000);
const pool = JSON.parse(fs.readFileSync(new URL('./bars26.json', import.meta.url)));
if (one) {
  const { bench } = await import('./balance.mjs'), own = Object.keys(D.LEGENDS).filter(k => D.LEGENDS[k].cls === one), G = [1, 2, 3], memo = {};
  const E = (bar, pack, legs, gs = G, iz, thr) => memo[bar + pack + legs + gs + iz + '|' + thr] ??= gm(gs.map(g => bench(one, bar, pack, g, { gear: g, legs: legs === 'r' ? karis(g) : legs, iz, thr, can: CAN[pack ? 1 : 0] })[0])); // canı biten kukla: infaz ve öldürme güçleri de çalışır
  const karis = g => { let s = g * 7331; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, o = own.slice(), c = []; while (c.length < 8) c.push(o.splice(r() * o.length | 0, 1)[0]); return c; };
  // SEC=önceki.json: seçilmiş kurulum ve eşyalar aynen, başka 6 eşya tohumuyla (kısa, bağımsız doğrulama)
  if (process.env.SEC) { const o = JSON.parse(fs.readFileSync(process.env.SEC)).find(x => x.cls === one), Q = [4, 5, 6, 7, 8, 9]; for (const b of o.out) for (const [i, t] of ['tek', 'suru'].entries()) { const th = b.thr[i].split('').map(Number), B = b.bar.split(','); b[t] = [E(B, !!i, 'r', Q, 0, th), E(B, !!i, b[t + 'L'].map(q => q.split(' ')[0]), Q, b.kit ? 1 : 0, th), E(B, !!i, 'r', Q)]; } process.stdout.write(JSON.stringify(o)); process.exit(0); }
  // kurulumlar: takım + havuzun tek hedefte ve sürüde en iyi ikişeri
  const P = (pool[one] || []).map(s => s.split(',')), ilk = [false, true].flatMap(pk => P.map(b => [b, E(b, pk, 'r', [1])]).sort((x, y) => y[1] - x[1]).slice(0, 2).map(x => x[0])), bars = [...new Map([D.KIT28[one], ...ilk].map(b => [b + '', b])).values()], out = [];
  for (const bar of bars) { const kit = bar === D.KIT28[one], ad = own.filter(k => bar.includes(D.LEGENDS[k].sk)), r = { bar: bar + '', kit, guc: {} };
    for (const pk of [false, true]) { const t = pk ? 'suru' : 'tek', bos = E(bar, pk, [], [1]), tek = ad.map(k => [k, E(bar, pk, [k], [1]) / bos]).sort((x, y) => y[1] - x[1]);
      for (const [k, v] of tek) { const w = D.LEGENDS[k].pw || Object.keys(D.LEGENDS[k].fx || { rep: 1 }).join('+'); (r.guc[w] ||= []).push(+v.toFixed(3)); }
      const sec = tek.slice(0, 8).map(x => x[0]); let thr = [0, 0, 0, 0, 0]; if (kit) for (let sl = 1; sl < 5; sl++) for (const n of [3, 5]) { const q = thr.slice(); q[sl] = n; if (E(bar, pk, 'r', [1, 2], 0, q) > E(bar, pk, 'r', [1, 2], 0, thr) * 1.02) thr = q; } r[t] = [E(bar, pk, 'r', G, 0, thr), E(bar, pk, sec, G, kit ? 1 : 0, thr), E(bar, pk, 'r')]; r.thr = [...(r.thr || []), thr.join('')]; r[t + 'L'] = tek.slice(0, 8).map(([k, v]) => k + ' ' + v.toFixed(2)); } out.push(r); }
  process.stdout.write(JSON.stringify({ cls: one, out })); process.exit(0);
}
const cls = process.env.CLS ? process.env.CLS.split(',') : Object.keys(D.CLASSES), R = []; let i = 0;
await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, async () => { while (i < cls.length) { const c = cls[i++]; R.push(await new Promise(ok => { let s = ''; const p = spawn(process.execPath, [new URL(import.meta.url).pathname, LV, c]); p.stdout.on('data', d => s += d); p.stderr.on('data', d => process.stderr.write(d)); p.on('close', () => ok(JSON.parse(s))); })); } }));
R.sort((a, b) => cls.indexOf(a.cls) - cls.indexOf(b.cls)); if (process.env.JS) fs.writeFileSync(process.env.JS, JSON.stringify(R));
for (const t of ['tek', 'suru']) { console.log(t === 'tek' ? 'TEK HEDEF (bin/sn): takım acemi→usta→usta+uyumlu (kat) | en iyi kurulum dağınık→uyumlu (kat) | uyumlu en iyinin %80\'ine ulaşan kurulum' : 'SÜRÜ (8)');
  for (const { cls, out } of R) { const k = out[0][t], B = out.slice().sort((a, b) => b[t][1] - a[t][1]), b = B[0][t]; console.log(' ', cls.padEnd(11), `${K(k[2])}→${K(k[0])}→${K(k[1])} (${(k[0] / k[2]).toFixed(2)} × ${(k[1] / k[0]).toFixed(2)})`.padEnd(32), `${K(b[0])}→${K(b[1])} (${(b[1] / b[0]).toFixed(2)})`.padEnd(22), B.filter(x => x[t][1] > b[1] * .8).length + '/' + B.length, B[0].kit ? 'takım' : B[0].bar); }
  const f = q => { const a = R.map(q); return (Math.max(...a) / Math.min(...a)).toFixed(2); }; console.log('  en iyi/en zayıf sınıf: takım dağınık', f(r => r.out[0][t][0]), 'uyumlu', f(r => r.out[0][t][1]), '• en iyi kurulum dağınık', f(r => Math.max(...r.out.map(o => o[t][0]))), 'uyumlu', f(r => Math.max(...r.out.map(o => o[t][1])))); }
if (process.env.AY) { const W = {}; for (const { out } of R) for (const o of out) for (const k in o.guc) (W[k] ||= []).push(...o.guc[k]); for (const [k, a] of Object.entries(W).sort()) { a.sort((x, y) => x - y); const q = p => a[Math.floor((a.length - 1) * p)].toFixed(2); console.log(k.padEnd(12), String(a.length).padStart(4), 'en az', q(0), 'orta', q(.5), '%90', q(.9), 'en çok', q(1)); } }
