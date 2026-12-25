// V31: kalabalıkta kahraman görünsün — kameraya bakan yandaki düşman üstüne binmez ama vurmayı sürdürür; boss mesafesi değişmez
import './seed.mjs'; import test from 'node:test'; import assert from 'node:assert/strict'; import { createSim } from '../server/sim.js';
function kur(tur) { const sim = createSim({ debug: true, send() {}, close() {}, save() {}, load: () => null, list: () => [], log() {} }); sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'Kalaba', pass: '1234', cls: 'barb', race: 'human' }));
  const p = [...sim._dbg.players.values()][0]; sim._dbg.enterZone(p, 'wilds'); const z = p.zone; z.mons.clear(); z.guardT = 1e9; z.tiles.fill(1); const m = sim._dbg.spawnMon(z, tur, p.x, p.y + .5, 5); m.hp = m.mhp = 1e9; m.elite = 0; return { sim, p, m }; }
test('kahramanın önündeki sıradan düşman açılır, yine de vurur', () => { const { sim, p, m } = kur('zombie'); let en = 0; for (let i = 0; i < 160; i++) { p.hp = 1e6; p.invuln = 0; sim.tick(.05); en = Math.max(en, 1e6 - p.hp); }
  const d = Math.hypot(m.x - p.x, m.y - p.y); assert.ok(d > 1.15, 'üst üste ' + d); assert.ok(d < 1.7, 'menzil dışına itildi ' + d); assert.ok(en > 0, 'hiç vurmadı'); });
