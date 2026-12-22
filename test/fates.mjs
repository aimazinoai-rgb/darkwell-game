// Kader Yolu seçim dengesi: her dönümde 3 seçeneğin hasar ve dayanıklılık etkisi (seçimsize göre). Bir seçenek her sınıfta açık ara öndeyse uyarır.
import { bench } from './balance.mjs'; import * as D from '../shared/data.js';
const cl = ['barb', 'sorc', 'hunter'], LV = +process.argv[2] || 60, med = a => a.sort((x, y) => x - y)[a.length >> 1], ehp = s => s.maxHp * (1 + (s.armor || 0) / (LV * 40 + 400));
const run = (c, fate) => { let t = 0, s = 0, e = 0; for (const g of [1, 2]) { const a = bench(c, D.CLASSES[c].skills, false, g, { gear: g, fate }), b = bench(c, D.CLASSES[c].skills, true, g, { gear: g, fate }); t += a[0]; s += b[0]; e += ehp(a[2]); } return [t, s, e]; };
const base = Object.fromEntries(cl.map(c => [c, run(c, null)])); let bad = 0;
D.FATE.forEach((T, i) => { if (T.lv > LV) return; const r = T.o.map((o, j) => { const q = cl.map(c => run(c, { [i]: j }).map((v, k) => v / base[c][k])); return [o[0], med(q.map(x => x[0])), med(q.map(x => x[1])), med(q.map(x => x[2]))]; });
  const mx = Math.max(...r.map(x => Math.max(x[1], x[2]))); if (mx > 1.45) bad++; console.log(String(T.lv).padStart(3), T.n.padEnd(20), r.map(x => `${x[0]} ${x.slice(1).map(v => v.toFixed(2)).join('/')}`).join('   '), mx > 1.45 ? ' ⚠' : ''); });
console.log(bad ? `UYARI ${bad} dönümde aşırı güçlü seçenek` : 'TAMAM kader seçimleri'); process.exit(0);
