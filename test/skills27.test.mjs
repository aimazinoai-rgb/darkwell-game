// v27 ikinci basışlı/zamanlamalı beceriler: her mekanik oyuncunun yaptığına göre farklı sonuç vermeli
import './seed.mjs'; import test from 'node:test'; import assert from 'node:assert/strict';
import { createSim } from '../server/sim.js'; import * as D from '../shared/data.js'; import { SK27, TREE27, MODS27, ACT27 } from '../shared/skills27.js';
function arena(cls, bar, mons = 4, seed = 5) {
  let s = seed; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; const fx = [];
  const sim = createSim({ debug: true, send(c, m) { try { const o = JSON.parse(m); if (o.fx) fx.push(...o.fx); } catch { } }, close() {}, save() {}, load: () => null, list: () => [], log() {} });
  sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'T' + cls, pass: '1234', cls, race: 'human' })); const p = [...sim._dbg.players.values()][0], C = D.CLASSES[cls];
  p.lvl = 60; for (const k of C.tree) p.skills[k] = D.SKILLS[k].key ? 0 : 5; p.inv.bar = p.bar = [C.skills[0], ...bar, '', '', '', ''].slice(0, 5); sim._dbg.recalc(p); sim._dbg.enterZone(p, 'wilds'); const z = p.zone; z.mons.clear(); z.guardT = 1e9; z.tiles.fill(1);
  p.hp = p.stats.maxHp; p.res = p.stats.maxRes; const M = []; for (let i = 0; i < mons; i++) { const m = sim._dbg.spawnMon(z, 'zombie', p.x + 3 + i * .8, p.y + (i % 2) * .8, 60); m.hp = m.mhp = 1e9; m.elite = 0; m.size = 1; m.stunT = 99; M.push(m); }
  const press = (sl = 1, o = {}) => sim.message(1, JSON.stringify({ t: 'cast', s: sl, x: p.x + 4, y: p.y, ...o })), run = t => { for (let i = 0; i < t / .05; i++) { sim.tick(.05); p.respT = 0; } }, lost = m => 1e9 - m.hp, all = () => M.reduce((a, m) => a + lost(m), 0);
  return { sim, p, z, M, press, run, lost, all, fx, heal: () => { for (const m of M) m.hp = 1e9; } };
}
const R0 = Math.random; test.afterEach(() => { Math.random = R0; });
test('veri: 11 sınıfın her birinde 4 yeni beceri, 4 ayrı mekanik; her beceri tür açıklaması ve iki gerçek güçlendirme taşır', () => {
  assert.equal(Object.keys(SK27).length, 44); for (const c in D.CLASSES) { const L = TREE27[c]; assert.equal(L.length, 4, c); assert.equal(new Set(L.map(k => SK27[k].type)).size, 4, c + ' mekanikleri ayrı'); }
  assert.equal(new Set(Object.values(SK27).map(s => s.name)).size, 44); const old = new Set(Object.entries(D.SKILLS).filter(([k]) => !SK27[k]).map(([, s]) => s.name)); for (const s of Object.values(SK27)) { assert.ok(!old.has(s.name), s.name + ' eski adla çakışıyor'); assert.ok(D.T27[s.type] && MODS27[s.type].length === 2 && s.desc.length > 40); } });
test('44 becerinin hepsi hasar verir ve durum bırakmadan biter', () => {
  for (const c in TREE27) for (const k of TREE27[c]) { const A = arena(c, [k]); A.press(); A.run(1.45); A.press(); A.run(.4); A.press(); A.run(k.length + 14); assert.ok(A.all() > 0, k + ' hasar vermedi'); const v = A.p.v || {}; assert.ok(!v[k] && !v.hold, k + ' takılı kaldı'); assert.ok(A.M.every(m => !m.bnd && !m.tet), k + ' işaret kaldı'); assert.ok(!A.p.buffs.some(b => b.id === 'hold27' || b.id === k + '_b'), k + ' etkisi kaldı'); } });
test('bas-tut-bırak: erken < tam < kusursuz; doldururken yavaşlar, başka beceri çıkmaz', () => {
  const g = (t, auto, sd) => { const A = arena('sorc', ['v_s_ray', 'meteor'], 4, sd); A.press(); A.run(t); if (!auto) A.sim.message(1, JSON.stringify({ t: 'rel', x: A.p.x + 4, y: A.p.y })); A.run(.3); return A.all(); }, f = (t, auto) => { let n = 0; for (let i = 1; i < 13; i++) n += g(t, auto, i * 77); return n / 12; };
  const e = f(.4), full = f(2, 1), pf = f(1.45); assert.ok(e < full * .5, `erken ${e | 0} tam ${full | 0}`); assert.ok(pf > full * 1.2, `kusursuz ${pf | 0}`);
  const A = arena('sorc', ['v_s_ray', 'meteor']); const m0 = A.p.moveMul; A.press(); A.run(.2); assert.ok(A.p.moveMul < m0 * .7); A.press(2); assert.ok(!(A.p.cds.meteor > 0)); });
test('damga: vurdukça birikir, dolu damga boş damgadan çok daha sert patlar', () => {
  const f = n => { const A = arena('hunter', ['v_h_quarry'], 1); A.press(); A.run(.4); for (let i = 0; i < n; i++) { A.press(0); A.run(.7); } assert.ok(A.M[0].bnd, 'damga duruyor'); const s = A.M[0].bnd.n; A.heal(); A.press(); return [s, A.all()]; };
  const [a, x] = f(0), [b, y] = f(8); assert.ok(b > a + 3, `birikim ${a}→${b}`); assert.ok(y > x * 2.5, `patlama ${x | 0} → ${y | 0}`); });
test('boşalt: dolu kaynak, boş kaynaktan belirgin sert; kaynak sıfırlanır', () => {
  const f = r => { const A = arena('crusader', ['v_c_judge']); A.p.res = A.p.stats.maxRes * r; A.press(); const left = A.p.res; A.run(.6); return [A.all(), left]; }; const [lo] = f(.3), [hi, left] = f(1); assert.ok(hi > lo * 1.5, `${lo | 0} ${hi | 0}`); assert.ok(left < 5); });
test('karşılama: zamanında gelen darbe can götürmez, geri patlar ve beceri çabuk döner; süre geçince korumaz', () => {
  const A = arena('monk', ['v_m_empty']); A.press(); A.run(.4); const h = A.p.hp, cd = A.p.cds.v_m_empty; A.sim._dbg.hurtPlayer(A.z, A.p, 1e5, 60, A.M[0]); assert.ok(A.p.hp >= h, 'hasar aldı'); assert.ok(A.all() > 0); assert.ok(A.p.cds.v_m_empty < cd * .5);
  const B = arena('monk', ['v_m_empty']); B.press(); B.run(1.6); const h2 = B.p.hp; B.p.invuln = 0; for (let i = 0; i < 6; i++) B.sim._dbg.hurtPlayer(B.z, B.p, 1e5, 60, null); assert.ok(B.p.hp < h2 || B.p.dead); });
test('yakala-fırlat: düşman ele gelir, fırlatılınca düştüğü yer hasar alır; irisi yere çarpılır', () => {
  const A = arena('barb', ['v_b_hurl'], 2); const far = A.M[1]; far.x = A.p.x + 11; far.y = A.p.y; A.press(); A.run(.5); const m = A.M[0]; assert.ok(Math.hypot(m.x - A.p.x, m.y - A.p.y) < 2.2, 'elde değil'); A.sim.message(1, JSON.stringify({ t: 'cast', s: 1, x: far.x, y: far.y })); A.run(.6); assert.ok(m.x > A.p.x + 5, 'uçmadı'); assert.ok(A.lost(far) > 0, 'düştüğü yerdeki hasar almadı');
  const B = arena('barb', ['v_b_hurl'], 1); B.M[0].size = 3; B.press(); B.run(.3); assert.ok(B.all() > 0 && !B.p.v?.v_b_hurl); });
test('gölge: beceriler gölgenin yerinden tekrarlanır; ikinci basış yer değiştirir', () => {
  const A = arena('monk', ['v_m_soul', 'cyclone'], 1), m = A.M[0]; m.x = A.p.x + 1; A.press(); A.run(.4); const sx = A.p.x; A.p.x += 25; A.heal(); A.press(2); A.run(.6); assert.ok(A.lost(m) > 0, 'gölge vurmadı'); assert.ok(Math.abs(A.p.x - sx - 25) < .5, 'oyuncu yerinden oynadı'); A.press(); assert.ok(Math.abs(A.p.x - sx) < .5, 'yer değişmedi'); });
test('üç hamle: üç basış üç ayrı hamle, beklemeden; süre geçerse zincir biter', () => {
  const A = arena('monk', ['v_m_breath']); const d = []; for (let i = 0; i < 3; i++) { A.heal(); A.press(); A.run(.4); d.push(A.p.v?.v_m_breath?.i || 0); } assert.deepEqual(d, [2 - 1, 2, 0]); const B = arena('monk', ['v_m_breath']); B.press(); B.run(2.6); assert.ok(!B.p.v?.v_m_breath); });
test('bağ: birine vurulan bağlı olanlara da geçer, bağlı olmayana geçmez', () => {
  const A = arena('necro', ['v_n_bond'], 8), out = A.M[7]; out.x += 25; A.press(); A.run(.1); A.heal(); A.press(0); A.run(.8); const hit = A.M.filter(m => A.lost(m) > 0).length; assert.ok(hit >= 6, 'paylaşılmadı ' + hit); assert.equal(A.lost(out), 0); });
test('geri çağır: silahlar oyuncunun YENİ yerine döner, aradakini keser', () => {
  const A = arena('hunter', ['v_h_return'], 1), m = A.M[0]; m.x = A.p.x + 5; m.y = A.p.y + 14; A.press(); A.run(.5); assert.equal(A.lost(m), 0, 'gidişte vurmamalı'); A.p.y += 22; A.press(); A.run(.2); assert.ok(A.lost(m) > 0, 'dönüşte kesmedi'); });
test('dönüşüm: temel saldırı değişir, ikinci basış bitirir', () => {
  let r = 0; for (let sd = 5; sd < 25; sd++) { const A = arena('druid', ['v_d_moon'], 4, sd); const atk = () => { A.heal(); for (let i = 0; i < 40; i++) { A.press(0); A.run(.1); } return A.all(); }; const a = atk(); A.press(); A.run(.5); r += atk() / a / 20; A.press(); assert.ok(!A.p.v?.v_d_moon); } assert.ok(r > 1.25, 'pençe güçlü değil ' + r); }); // tek deneme kritiklere çok duyarlıydı

test('yeniden tasarlanan 40 güçlendirme/kaçış becerisi gerçek beceri ve hepsi oynanışa dokunur', () => { assert.equal(Object.keys(ACT27).length, 40); for (const k in ACT27) assert.ok(D.SKILLS[k].act && D.SKILLS[k].desc.includes(ACT27[k].d), k);
  for (const c in D.CLASSES) for (const k of D.CLASSES[c].tree) { const Q = ACT27[k]; if (!Q) continue; const A = arena(c, [k]); if (Q.t === 'combo') A.p.x += 1.6; A.press(); let w = 0; for (let i = 0; i < (Q.t === 'combo' ? 75 : 30); i++) { if (Q.t === 'combo') w = Math.max(w, A.lost(A.M[3])); if (Q.t === 'combo') A.press(0); if (Q.t === 'thorn' || Q.t === 'store') { A.p.invuln = 0; A.p.hp = A.p.stats.maxHp; A.sim._dbg.hurtPlayer(A.z, A.p, 400, 60, null); } if (Q.t === 'run') A.p.x += i % 2 ? 1 : -1; if (Q.t === 'kill' && i > 0 && i < 4) { const m = A.sim._dbg.spawnMon(A.z, 'zombie', A.p.x + 1, A.p.y, 60); A.sim._dbg.killMon(A.z, m, A.p); } A.run(.1); }
    if (Q.t === 'kill') assert.equal(A.p.v[k].n, 3, k); else if (Q.t === 'amb') assert.ok(!A.p.v || !A.p.v[k] || A.p.v[k].t > 0); else { A.press(); A.run(.2); assert.ok(A.all() > 0, k + ' hasar vermedi'); } } });
test('darbeyi biriktiren kalkan: çok darbe yiyen daha sert patlatır; pusu ilk beceriyi güçlendirir', () => {
  const f = n => { let s = 0; for (let j = 1; j < 9; j++) { const A = arena('necro', ['bonearmor'], 4, j * 31); A.press(); A.run(.4); for (let i = 0; i < n; i++) { A.p.invuln = 0; A.p.hp = A.p.stats.maxHp; A.sim._dbg.hurtPlayer(A.z, A.p, A.p.stats.maxHp * .5, 60, null); } A.heal(); A.press(); A.run(.1); s += A.all(); } return s; }; const a = f(0), b = f(6); assert.ok(b > a * 1.8, `${a | 0} ${b | 0}`);
  const g = w => { let s = 0; for (let j = 1; j < 9; j++) { const A = arena('hunter', ['h_cloak', 'multishot'], 3, j * 31); if (w) A.press(1); A.run(.4); A.heal(); A.press(2); A.run(.6); s += A.all(); } return s; }; const x = g(0), y = g(1); assert.ok(y > x * 2.3, `${x | 0} ${y | 0}`); });
