import test from 'node:test'; import assert from 'node:assert/strict'; import { createDenetci } from '../server/denetci.js';
test('denetçi: ölüm nedeni, boss süresi, FPS ve hata rapora girer; oyuncu adı girmez', () => {
  const L = [], env = { log: s => L.push(s) }, A = createDenetci(env, 'x'), z = { key: 'd1:0:2', def: {} }, p = { cls: 'sorc', name: 'GizliAd', zone: z }, P = new Map([[1, p]]), b = { type: 'butcher', def: { boss: 1 } };
  for (let i = 0; i < 5; i++) A.olum(z, p, { type: 'zombie', def: {} }); A.tick(1, 3, P); A.boss(b); for (let i = 0; i < 40; i++) A.tick(1, 3, P); A.kill(z, b); A.istemci(z, '[FPS] ort 22 • en düşük 9'); env.log('Tick hatası GizliOlmayan'); for (let i = 0; i < 100; i++) A.beceri(p, 'k_s_x');
  const R = A.rapor(); assert.equal(R.bolge.d1.olum, 5); assert.equal(R.boss.butcher.sn, 40); assert.equal(R.bolge.d1.fps, 22); assert.deepEqual(new Set(R.bulgu.map(q => q.tur)), new Set(['KASMA', 'DENGE', 'OYNANIŞ', 'HATA'])); assert.ok(!JSON.stringify(R).includes('GizliAd'));
  for (let i = 0; i < 601; i++) A.tick(1, 1, P); const s = L.find(l => l.startsWith('DENETİM ')); assert.ok(JSON.parse(s.slice(8)).bulgu.length); assert.equal(L.length, 2); });
test('100 ms üstü sunucu adımı bölgesiyle günlüğe yazılır, kısa adım yazılmaz', () => {
  const L = [], A = createDenetci({ log: s => L.push(s) }, 'x'), P = new Map([[1, { cls: 'barb', zone: { key: 'd2:0:0', def: {}, mons: new Map([[1, 1]]) } }]]);
  A.tick(.05, 12, P); assert.equal(L.length, 0); A.tick(.05, 240, P); assert.match(L[0], /UZUN ADIM 240 ms.*d2:0:0 1 canavar/);
});
