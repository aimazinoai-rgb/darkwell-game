// Usta efsanelerinin gücü: varsayılan çubukta efsanesiz hasara oranı (tek hedef / 8'li sürü). node test/usta.mjs [sınıf]  Hedef: hiçbiri 1,8'i aşmasın, hiçbiri kaybettirmesin.
import { spawn } from 'node:child_process'; import * as D from '../shared/data.js';
const one = process.env.SINIF, G = [1, 2, 3, 4];
if (one) { process.argv.length = 2; const { bench } = await import('./balance.mjs'), K = D.KIT28[one], m = (leg, pk) => Math.exp(G.reduce((a, g) => a + Math.log(Math.max(1, bench(one, K, pk, g, { gear: g, leg })[0])), 0) / G.length), b = [m(null, false), m(null, true)];
  console.log(JSON.stringify([one, ...K.map(k => [k, m('u_' + k, false) / b[0], m('u_' + k, true) / b[1]])])); process.exit(0); }
const Q = process.argv[2] ? [process.argv[2]] : Object.keys(D.KIT28), R = []; await Promise.all([1, 2, 3, 4].map(async () => { let c; while (c = Q.shift()) R.push(await new Promise(r => { let o = ''; const p = spawn(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, SINIF: c }, stdio: ['ignore', 'pipe', 'inherit'] }); p.stdout.on('data', d => o += d); p.on('close', () => { try { r(JSON.parse(o)); } catch { r([c + ' HATA ' + o.slice(0, 200)]); } }); })); }));
for (const [c, ...L] of R) console.log(c.padEnd(12), L.map(([k, a, b]) => `${k.slice(4)} ${a.toFixed(2)}/${b.toFixed(2)}`).join('  '));
