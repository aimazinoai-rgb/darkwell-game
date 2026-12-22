// v25 boss koreografisi: her hamle çalışır, duran oyuncuya bir şey yapar, uyarısını izleyen oyuncu çoğundan kaçabilir
import { seed } from './seed.mjs'; import test from 'node:test'; import assert from 'node:assert/strict'; import { createSim } from '../server/sim.js'; import { MOVES, PAT, inShape, draw } from '../server/moves25.js';
const mk = () => { const out = [], sim = createSim({ debug: true, send: (c, s) => out.push(JSON.parse(s)), close() { }, save() { }, load: () => null, log(...a) { errs.push(a.join(' ')); }, list: () => [] }), errs = []; sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'Mov', pass: '1234', cls: 'barb', race: 'human' }));
  const p = [...sim._dbg.players.values()][0]; sim._dbg.enterZone(p, 'wilds'); p.lvl = 40; sim._dbg.recalc(p); return { out, sim, p, z: p.zone, errs }; };
/** açık alanda tek boss, tek oyuncu; dodge: gelen şekillerden kaçan basit oyuncu */
function run(type, i, dodge) {
  seed(7919 + i * 31 + type.length); // tohumlu: sonuç her çalıştırmada aynı
  const { out, sim, p, z, errs } = mk(); for (const m of [...z.mons.values()]) z.mons.delete(m.id); z.tiles.fill(1); p.x = z.w; p.y = z.h; p.zoneInv = 0;
  sim.message(1, JSON.stringify({ t: 'dbg_spawn', type, dx: 5, dy: 0 })); const b = [...z.mons.values()].find(m => m.type === type); assert.ok(b, type); b.aggro = 0; b.abilT = {}; b.hp = b.mhp; b.speed = 0; b.atkT = 99; b.def = { ...b.def, range: 0 };
  sim.message(1, JSON.stringify({ t: 'dbg_move', i })); let hits = 0, acts = 0, T = []; const h0 = b.hp;
  for (let s = 0; s < 200; s++) { p.dead = false; p.hp = p.stats.maxHp; p.invuln = 0; b.sigT = 9; b.cdT = 9; b.atkCd = 9; const n = out.length; sim.tick(.05); for (const o of out.slice(n)) for (const f of o.fx || o.f || []) { if (f.k === 'shp' && !f.st) { acts++; T.push({ q: f.q, e: s * .05 + f.t }); } if (f.k === 'proj') acts++; }
    if (p.hp < p.stats.maxHp - 1) hits++; const now = s * .05; T = T.filter(t => t.e > now);
    if (dodge) { const dmg = (x, y) => { let c = 0; for (const t of T) if (inShape(t.q, x, y, .45)) c += 1 / (t.e - now + .15); return c; }; let best = [p.x, p.y], bc = dmg(p.x, p.y); if (bc > 0) for (let a = 0; a < 16; a++) for (const r of [1, 2, 3.5, 5]) { const x = p.x + Math.cos(a * .3927) * r, y = p.y + Math.sin(a * .3927) * r, c = dmg(x, y) + r * .01; if (c < bc - .001) { bc = c; best = [x, y]; } } const d = Math.hypot(best[0] - p.x, best[1] - p.y), st = Math.min(d, 5.5 * .05); if (d > .01) { p.x += (best[0] - p.x) / d * st; p.y += (best[1] - p.y) / d * st; } } }
  return { hits, acts, errs, out };
}
test('252 hamle: adlar tek, kalıplar tanımlı, deste faza uyar', () => { const A = Object.values(MOVES).flat(); assert.equal(A.length, 252); assert.equal(new Set(A.map(v => v.nm)).size, 252); for (const v of A) assert.ok(PAT[v.p], v.p); const d = draw('butcher', [], 1, 6, {}, Math.random); assert.equal(d.length, 6); assert.ok(d.every(v => v.ph === 1)); assert.equal(new Set(d).size, 6); });
for (const type of Object.keys(MOVES)) test(type + ': bütün hamleler çalışır ve adildir', () => { let stand = 0, dodge = 0; const dead = [];
  MOVES[type].forEach((v, i) => { const a = run(type, i, 0), b = run(type, i, 1); assert.deepEqual(a.errs.filter(e => /hata/i.test(e)), [], v.nm); if (!a.hits && !['cagri', 'mayin', 'karsi', 'iz', 'ada'].includes(v.p)) dead.push(v.p); stand += a.hits; dodge += b.hits; });
  console.log(`# ${type} duran ${stand} kaçan ${dodge} etkisiz: ${dead.join()}`); assert.ok(dead.length <= 3, dead.join()); assert.ok(dodge < stand * .5, `duran ${stand} kaçan ${dodge}`); });
test('boss en iyi iki hamleye kilitlenmez: 8 hamlede en az 6 farklısı', async () => { const { BossMind } = await import('../server/ai.js'); const b = new BossMind(null, () => .5), K = 'abcdefghij'.split(''), R = [], used = [];
  for (let i = 0; i < 40; i++) { const k = b.order(K, 'x', R.slice(0, 7))[0]; used.push(k); R.unshift(k); b.begin(k, 'x'); b.hurt(k < 'c' ? .9 : .05); }
  for (let i = 0; i + 8 <= 40; i += 8) assert.ok(new Set(used.slice(i, i + 8)).size >= 6, used.join('')); const c = used.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {}); assert.ok(c.a + c.b >= 8, 'öğrenme sürüyor'); });
