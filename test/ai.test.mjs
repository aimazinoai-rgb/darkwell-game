import test from 'node:test'; import assert from 'node:assert'; import { BossMind, Habit, packOrders, ctxOf } from '../server/ai.js';
test('boss işe yarayan hamleyi öğrenir, art arda tekrarlamaz, hatırlar', () => {
  let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647, keys = ['a', 'b', 'c', 'd', 'e'], good = 'd', B = new BossMind(null, R), n = {}; let last = null;
  for (let i = 0; i < 120; i++) { const k = B.order(keys, 'kyt', last)[0]; assert.notStrictEqual(k, last); B.begin(k, 'kyt'); B.hurt(k === good ? .5 : .04); last = k; if (i >= 40) n[k] = (n[k] || 0) + 1; } B.settle();
  assert.ok(n[good] > 30, JSON.stringify(n)); for (const k of keys) assert.ok(n[k] > 0, 'keşif biter ' + k); assert.strictEqual(B.best('kyt'), good);
  const mem = JSON.parse(JSON.stringify(B.mem)), C = new BossMind(mem, R); assert.strictEqual(C.order(keys, 'kyt', null)[0], good);
});
test('kaçış alışkanlığı ve öncü nişan', () => {
  const h = new Habit(); for (let i = 0; i < 60; i++) h.tick(i * .1, 0, .02); const [x, y] = h.lead(1); assert.ok(x > 2 && Math.abs(y) < .01); for (let i = 0; i < 8; i++) h.learn(1, 0, 0, 2); assert.strictEqual(h.bias(), 2); const d = h.dodgeTo(1, 0, 3); assert.ok(Math.abs(d[0]) < 1e-6 && d[1] > 2.9); });
test('sürü kuşatır', () => { const T = { x: 0, y: 0 }, ms = Array.from({ length: 12 }, (_, i) => ({ x: 6 + i * .2, y: 0, _d: 6 + i * .2, def: { proj: i > 9 } })); packOrders(T, ms); const back = ms.filter(m => m.ord.k === 'kanat' && Math.cos(m.ord.a) < -.3).length; assert.ok(back >= 2, 'arkada ' + back); assert.strictEqual(ms.filter(m => m.ord.k === 'geri').length, 2); assert.strictEqual(ctxOf(3, 'sorc', 1), 'kug'); });
