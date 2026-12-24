// V30 Uğultu: kademeler sırayla gelir, Avcı doğar, ölünce nefes verir; şehirde/yarıkta hiç çalışmaz; boss kapısı bir kez susar
import test from 'node:test'; import assert from 'node:assert'; import { createSim } from '../server/sim.js';
const kur = key => { const L = []; const sim = createSim({ debug: true, send: (c, m) => { if (m.startsWith('{"t":"ug"')) L.push(JSON.parse(m)); }, close() { }, save() { }, load: () => null, list: () => [], log() { } }); sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'Ug', pass: '1234', cls: 'barb', race: 'human' })); const p = [...sim._dbg.players.values()][0]; p.lvl = 20; p.god = 1; sim._dbg.recalc(p); sim._dbg.enterZone(p, key); return { sim, p, L, D: sim._dbg }; };
const tik = (sim, s) => { for (let i = 0; i < s * 20; i++) sim.tick(.05); };
function oldur(o, n) { let c = 0; for (let i = 0; i < n; i++) { const z = o.p.zone; o.p.hp = 1e9; const m = [...z.mons.values()].find(m => m.alive && !m.def.boss && !m.ugAv); if (!m) break; o.D.killMon(z, m, o.p); c++; tik(o.sim, .1); if (z.ug?.k === 3) break; } return c; }
test('Uğultu üç kademe, Avcı ve nefes', () => {
  const o = kur('d2:0:0'), z = o.p.zone; tik(o.sim, 1); oldur(o, 200); const Y = o.L.filter(m => m.yeni).map(m => m.k); assert.deepEqual(Y, [1, 2, 3]);
  for (let i = 0; i < 160; i++) { o.p.dead = false; o.p.hp = 1e9; tik(o.sim, .1); if ([...z.mons.values()].some(m => m.ugAv)) break; if (z.ug.k < 3) oldur(o, 3); } const a = [...z.mons.values()].find(m => m.ugAv); assert.ok(a, 'Avcı doğmadı'); assert.equal(a.target, o.p); assert.ok(Math.hypot(a.x - o.p.x, a.y - o.p.y) < 16);
  o.D.killMon(z, a, o.p); assert.ok(o.L.at(-1).nefes > 10 && o.L.at(-1).k === 0); const m = [...z.mons.values()].find(m => m.alive && !m.def.boss); if (m) { o.D.killMon(z, m, o.p); assert.equal(z.ug.v, 0, 'nefeste birikmemeli'); }
});
test('Uğultu açık dünyada ve kasabada yok', () => { const o = kur('wilds'); tik(o.sim, 1); oldur(o, 12); assert.equal(o.L.length, 0); });
test('Boss kapısı bir kez susar', () => { const o = kur('d2:0:0'), z = o.p.zone, b = z.bossRoom; o.p.x = b.x - 3; o.p.y = b.y + b.h / 2; for (let i = 0; i < 30; i++) { o.p.x = b.x - 3; o.p.y = b.y + b.h / 2; o.sim.tick(.05); } assert.equal(o.L.filter(m => m.sus).length, 1); });
