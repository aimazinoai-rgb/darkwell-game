// v27 dönüşüm ölçümü: her biçim tek hedefte ve sürüde ana beceriye göre ne yapıyor. node test/forms.mjs [YAZ=1 → shared/formbal27.js]
import { createSim } from '../server/sim.js'; import * as D from '../shared/data.js'; import fs from 'fs';
const R0 = Math.random;
/** rastgele düşen biçimlerde dört denemenin ortalaması */
export function shot(cls, k, f, mons, T = 9) { const q = f >= 0 && D.FORMS[k][f].seq?.p, n = q === 'near' || q === 'hunt' ? 4 : 1; let v = 0; for (let i = 0; i < n; i++) v += one(cls, k, f, mons, T, 5 + i * 11) / n; return v; }
function one(cls, k, f, mons, T, seed) { let s = seed; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const sim = createSim({ debug: true, send() {}, close() {}, save() {}, load: () => null, list: () => [], log() {} }); sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'Ff', pass: '1234', cls, race: 'human' })); const p = [...sim._dbg.players.values()][0], C = D.CLASSES[cls];
  p.lvl = 60; for (const q of C.tree) p.skills[q] = D.SKILLS[q].type === 'passive' ? 0 : 5; const basic = D.SKILLS[k].basic; p.inv.bar = p.bar = basic ? [k, C.skills[1], '', '', ''] : [C.skills[0], k, '', '', '']; if (f >= 0) p.forms = { [k]: f }; sim._dbg.recalc(p); sim._dbg.enterZone(p, 'wilds'); const z = p.zone; z.mons.clear(); z.guardT = 1e9; z.tiles.fill(1); z.props = [];
  p.stats.crit = 0; p.hp = p.stats.maxHp; p.res = p.stats.maxRes; const M = []; for (let i = 0; i < mons; i++) { const m = sim._dbg.spawnMon(z, 'zombie', p.x + 3.4 + (i % 3) * 1.3, p.y + ((i / 3 | 0) - (mons > 1 ? 1 : 0)) * 1.4, 60); m.hp = m.mhp = 1e9; m.elite = 0; m.size = 1; m.stunT = 99; M.push(m); }
  let n = 0; const x0 = p.x, y0 = p.y; for (let i = 0; i < T / .05; i++) { if (basic ? i % 10 === 0 : i === 0) { sim.message(1, JSON.stringify({ t: 'cast', s: basic ? 0 : 1, x: p.x + 4, y: p.y })); n++; } sim.tick(.05); for (const m of M) m.stunT = 99; if (basic && i > 60) break; }
  Math.random = R0; return M.reduce((a, m) => a + 1e9 - m.hp, 0) / (basic ? n : 1); }
if (process.argv[1].endsWith('forms.mjs')) { const out = {}, L = [];
  for (const k in D.FORMS) { const c = D.SKCLS[k], b1 = shot(c, k, -1, 1), b9 = shot(c, k, -1, 9); D.FORMS[k].forEach((f, i) => { const a1 = shot(c, k, i, 1), a9 = shot(c, k, i, 9), r1 = a1 / b1, r9 = a9 / b9, nd = !b1 && !b9;
    const T = f.r === 'Tek hedef' ? r1 / 1.3 : f.r === 'Sürü' ? r9 / 1.2 : (r1 < .1 ? r9 : Math.sqrt(r1 * r9)) / (f.r === 'Kontrol' || f.r === 'Kaçış' ? .8 : 1.05); L.push([k + ':' + i, f.n, f.r, nd ? 'taban0 ' + Math.round(a9) : r1.toFixed(2), nd ? '' : r9.toFixed(2)].join(' | ')); if (!nd && isFinite(T) && T > 0) out[k + ':' + i] = +Math.min(12, Math.max(.05, (D.FBAL[k + ':' + i] || 1) / T)).toFixed(3); }); }
  console.log(L.join('\n')); if (process.env.YAZ) fs.writeFileSync(new URL('../shared/formbal27.js', import.meta.url), '// ÜRETİLİR: YAZ=1 node test/forms.mjs\nexport const FBAL = ' + JSON.stringify(out) + ';\n'); }
