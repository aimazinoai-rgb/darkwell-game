// v31 1.6b: darbe çevreye işler — duvar, kap, masa, tuzak
import './seed.mjs'; import test from 'node:test'; import assert from 'node:assert/strict';
import { createSim } from '../server/sim.js'; import * as D from '../shared/data.js'; import { throwOff } from '../server/kit28.js';
const R0 = Math.random; test.afterEach(() => { Math.random = R0; });
function arena() { let s = 5; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; const fx = [];
  const sim = createSim({ debug: true, send(c, m) { const q = JSON.parse(m); if (q.fx) fx.push(...q.fx); }, close() {}, save() {}, load: () => null, list: () => [], log(...a) { if (/hata/i.test(a.join(' '))) throw new Error(a.join(' ')); } });
  sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'Darbe', pass: '1234', cls: 'sorc', race: 'human' })); const p = [...sim._dbg.players.values()][0];
  p.lvl = 60; p.bar = p.inv.bar = ['firebolt', 'k_s_wave', '', '', '']; for (const k of p.bar) if (k) p.skills[k] = 5; sim._dbg.recalc(p); sim._dbg.enterZone(p, 'wilds'); const z = p.zone; z.mons.clear(); z.guardT = 1e9; z.tiles.fill(1); z.props = []; z.urns = z.masa = undefined; z.traps = []; z.allies = []; p.stats.maxRes = p.res = 9999;
  const mon = (x, y, o = {}) => { const m = sim._dbg.spawnMon(z, o.type || 'zombie', p.x + x, p.y + y, 60); m.hp = m.mhp = 1e6; m.elite = o.elite || 0; m.speed = m.dmg = 0; return m; }, run = t => { for (let i = 0; i < t / .05; i++) { p.invuln = 1; sim.tick(.05); } };
  const kap = (x, y, o) => { const q = { k: 'urn', i: z.props.length, x: p.x + x, y: p.y + y, ...o }; z.props.push(q); z.urns = z.masa = undefined; return q; }, press = (sl, x, y = 0) => { p.atkT = 0; p.cds = {}; sim.message(1, JSON.stringify({ t: 'cast', s: sl, x: p.x + x, y: p.y + y })); };
  return { sim, p, z, fx, mon, run, kap, press }; }
const T = 2, duvar = (z, x) => { for (let y = 0; y < z.h; y++) z.tiles[y * z.w + Math.floor(x / T)] = 0; };

test('takım itmesi duvarda karşılık bulur: hasar + sersemleme, bir itmede bir kez', () => { const A = arena(), m = A.mon(3, 0); duvar(A.z, A.p.x + 5); throwOff(m, 0, 12, .5, A.p); A.run(.8);
  assert.equal(A.fx.filter(f => f.k === 'slam' && f.id === m.id).length, 1); assert.ok(m.hp < 1e6); assert.ok(m.x < A.p.x + 5); });
test('duvarsız itme hasar vermez', () => { const A = arena(), m = A.mon(3, 0); throwOff(m, 0, 12, .5, A.p); A.run(.8); assert.equal(m.hp, 1e6); });
test('uzak beceri hedefteki kabı kırar: mermi ve buz dalgası', () => { let A = arena(), u = A.kap(6, 0); A.press(0, 6); A.run(1.2); assert.ok(A.z.opened.has(u.i), 'mermi');
  A = arena(); u = A.kap(6, 0); const yan = A.kap(0, 7); A.press(1, 6); A.run(1.2); assert.ok(A.z.opened.has(u.i), 'dalga'); assert.ok(!A.z.opened.has(yan.i), 'yolda olmayan durur'); });
test('savrulan düşman fıçıyı kırar, barut patlar', () => { const A = arena(), m = A.mon(3, 0), o = A.mon(6.5, 1); A.kap(5, 0, { keg: 1 }); throwOff(m, 0, 12, .5, A.p); A.run(1); assert.ok(A.fx.some(f => f.k === 'boom' && f.r === 3.6)); assert.ok(o.hp < 1e6, 'yanındaki de yanar'); });
test('savrulan düşman Mahzen masasını kırar', () => { const A = arena(), m = A.mon(3, 0), tx = Math.floor((A.p.x + 6) / T), ty = Math.floor(A.p.y / T), br = [-1, 0, 1].map(k => (ty + k) * A.z.w + tx); /* üç karo geniş masa, ucundan vurulur */ for (const i of br) A.z.tiles[i] = 0; const t = A.kap(0, 0, { k: 'deco', br }); t.x = (tx + .5) * T; t.y = (ty + .5) * T; m.y = t.y + 2; throwOff(m, 0, 12, .5, A.p); A.run(.8); assert.ok(A.z.opened.has(t.i)); assert.equal(A.z.tiles[br[0]], 1); });
test('zemin tuzağı düşmana da işler; elit ve boss için tavan düşük', () => { const A = arena(), a = A.mon(4, 0), e = A.mon(4.4, 0, { elite: 1 }), b = A.mon(3.6, 0, { type: 'butcher' }), uz = A.mon(9, 0); A.z.traps = [{ x: A.p.x + 4, y: A.p.y, t: .05 }]; for (const m of [a, e, b, uz]) m.stunT = 99; A.run(1.6);
  const k = m => (1e6 - m.hp) / 1e6; assert.ok(k(a) > .1 && k(a) <= .3, 'sıradan ' + k(a)); assert.ok(k(e) > 0 && k(e) <= .08, 'elit ' + k(e)); assert.ok(k(b) > 0 && k(b) <= .02, 'boss ' + k(b)); assert.equal(uz.hp, 1e6); });
