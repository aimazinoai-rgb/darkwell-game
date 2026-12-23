// v28 açılış: dirilme güvenliği, öldüren ok, Oto Av kaynak kuralı, sınıf açılış tablosu
import './seed.mjs'; import test from 'node:test'; import assert from 'node:assert/strict'; import { createSim } from '../server/sim.js'; import * as D from '../shared/data.js';
const mk = cls => { const out = [], sim = createSim({ debug: true, send(c, m) { out.push(m); }, close() { }, save() { }, load: () => null, list: () => [], log() { } }), say = m => sim.message(1, JSON.stringify(m)); sim.open(1); say({ t: 'join', name: 'A' + cls, pass: '1234', cls, race: 'human' }); const p = [...sim._dbg.players.values()][0]; sim._dbg.enterZone(p, 'wilds'); const z = p.zone; z.mons.clear(); z.spawnT = z.eventT = 1e9; return { sim, say, p, z, out, run: s => { for (let i = 0; i < s * 20; i++) { z.spawnT = z.eventT = 1e9; sim.tick(.05); } } }; };
test('dirilen oyuncu kalabalığın içinde kalmaz', () => {
  const { sim, p, z, out, run } = mk('hunter'); for (let i = 0; i < 16; i++) sim._dbg.spawnMon(z, 'orc', z.spawn.x + Math.cos(i) * 4, z.spawn.y + Math.sin(i) * 4, 5); const M = [...z.mons.values()];
  p.x = z.spawn.x; p.y = z.spawn.y; p.dead = true; p.deathT = .1; run(.3); assert.ok(!p.dead); assert.ok(out.some(m => m.includes('sürüyü dağıttı'))); run(5);
  assert.equal(p.hp, p.stats.maxHp, 'ilk 5 saniyede hasar almamalı'); const near = M.filter(m => Math.hypot(m.x - p.x, m.y - p.y) < 8).length; assert.ok(near <= 3, 'yakında kalan ' + near);
});
test('dağılan canavar vurulursa geri döner', () => {
  const { sim, p, z, run } = mk('hunter'); const m = sim._dbg.spawnMon(z, 'orc', z.spawn.x + 6, z.spawn.y, 5); p.x = z.spawn.x; p.y = z.spawn.y; p.dead = true; p.deathT = .1; run(.2); assert.ok(m.calmT > 0); sim._dbg.damageMon?.(z, m, 1, false, p); if (sim._dbg.damageMon) assert.ok(!(m.calmT > 0));
});
test('öldüren İğneli Ok öndeki düşmana döner', () => {
  const { sim, say, p, z, run } = mk('hunter'); p.god = 1; const L = [[4, 0], [6, 1.5], [8, -1], [10, .8]].map(([x, y]) => { const m = sim._dbg.spawnMon(z, 'zombie', p.x + x, p.y + y, 1); m.stunT = 99; m.hp = 1; return m; });
  say({ t: 'cast', s: 0, x: L[0].x, y: L[0].y }); run(1.2); assert.ok(L.filter(m => !m.alive).length >= 3, 'tek okla ölen ' + L.filter(m => !m.alive).length);
});
test('Oto Av yedek beceriyi takıma kaynak kalmıyorsa basmaz', () => {
  for (const c in D.KIT28) { const K = D.KIT28[c], bar = [...K, 'x'], sk = Object.fromEntries(K.map(k => [k, 1])); assert.ok(D.spare(c, bar, 1, 0, sk)); }
  const K = D.KIT28.hunter, mx = Math.max(...K.map(k => D.SKILLS[k].cost || 0)), c = D.SKILLS.multishot.cost, sk = Object.fromEntries(K.map(k => [k, 1])); assert.equal(D.spare('hunter', [...K, 'multishot'], 5, mx + c - 1, sk), false); assert.equal(D.spare('hunter', [...K, 'multishot'], 5, mx + c, sk), true);
});
test('açılış tablosu bütün sınıfları kapsar, geçiş süreklidir', () => {
  for (const c in D.CLASSES) { for (let l = 1; l < 80; l++) { const a = D.clsDmg(c, l), b = D.clsDmg(c, l + 1); assert.ok(a > 0 && Number.isFinite(a)); if (l > 3) assert.ok(Math.abs(Math.log(b / a)) < .2, c + ' ' + l); } assert.ok(Math.abs(D.clsDmg(c, 60) - D.CLS_DMG[c]) < 1e-9); }
});
