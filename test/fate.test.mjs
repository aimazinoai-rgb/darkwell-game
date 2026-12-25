// Kader Yolu: her seçenek hatasız çalışır ve ölçülebilir bir etki yapar; seçim kuralları; seviye atlama
import { seed } from './seed.mjs'; import test from 'node:test'; import assert from 'node:assert/strict'; import { createSim } from '../server/sim.js'; import * as D from '../shared/data.js';
const mk = (cls = 'barb', lvl = 150) => { seed(77); const errs = [], out = [], saves = {}, sim = createSim({ debug: true, send: (c, s) => out.push(JSON.parse(s)), close() { }, save: (k, v) => saves[k] = v, load: () => null, log(...a) { errs.push(a.join(' ')); }, list: () => [] }); sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'Kader', pass: '1234', cls, race: 'human' })); const p = [...sim._dbg.players.values()][0]; p.lvl = lvl; sim._dbg.enterZone(p, 'wilds'); sim._dbg.recalc(p); for (let i = 0; i < 20; i++) sim.tick(.05); return { sim, p, out, errs, z: p.zone }; };
const arena = (g, n = 9, hp = 1, el = 0) => { const { sim, p, z } = g; for (const m of [...z.mons.values()]) z.mons.delete(m.id); z.areas.length = 0; z.tiles.fill(1); p.x = z.w; p.y = z.h; p.invuln = 0; for (let i = 0; i < n; i++) sim.message(1, JSON.stringify({ t: 'dbg_spawn', type: 'zombie', dx: 1.5 + i % 3 * .7, dy: (i / 3 | 0) - 1 })); const M = [...z.mons.values()]; for (const m of M) { m.hp = m.mhp = hp; m.elite = el; m.stunT = 99; } return M; };
const run = (g, s) => { for (let i = 0; i < s * 20; i++) g.sim.tick(.05); };
const swing = (g, n = 1) => { for (let i = 0; i < n; i++) { g.p.atkT = 0; g.sim.message(1, JSON.stringify({ t: 'cast', s: 0, x: g.p.x + 2, y: g.p.y })); run(g, .15); } };
const only = (g, id) => { g.p.fate = {}; D.FATE.forEach((T, i) => T.o.forEach((o, j) => { if (o[0] === id) g.p.fate[i] = j; })); g.sim._dbg.recalc(g.p); };

test('her seçenek tanımlı: simgesi gerçek beceri, açıklaması var, adı tek', () => {
  const ids = D.FATE.flatMap(T => T.o.map(o => o[0])); assert.equal(new Set(ids).size, 45); for (const T of D.FATE) { assert.equal(T.o.length, 3); assert.ok(T.t.length > 20); for (const o of T.o) assert.ok(D.SKILLS[o[3]], o[3]); }
});
test('seçim kuralları: seviye yetmezse olmaz, ilk seçim her yerde, değiştirmek yalnız kasabada, geçersiz girdi yok sayılır', () => {
  const g = mk('barb', 10), { sim, p } = g, S = o => sim.message(1, JSON.stringify({ t: 'fate', ...o })); S({ i: 2, c: 0 }); assert.equal(p.fate[2], undefined); S({ i: 0, c: 1 }); assert.equal(p.fate[0], 1); assert.ok(p.stats.fate.shell);
  S({ i: 0, c: 2 }); assert.equal(p.fate[0], 1); S({ i: 0, c: 9 }); S({ i: 99, c: 0 }); S({ i: '__proto__', c: 0 }); assert.equal(p.fate[0], 1); sim._dbg.enterZone(p, 'town'); S({ i: 0, c: 2 }); assert.equal(p.fate[0], 2); assert.equal(D.fateOpen(p), 1);
});
test('45 seçeneğin tamamı dövüşte hatasız', () => {
  const g = mk('sorc'); g.p.st = { ...g.p.st }; for (const id of D.FATE.flatMap(T => T.o.map(o => o[0]))) { only(g, id); arena(g, 9, 30, 1); g.p.hp = g.p.stats.maxHp; swing(g, 3); g.sim.message(1, '{"t":"pot"}'); run(g, .3); } assert.deepEqual(g.errs.filter(e => /HATA|[Ee]rror|undefined|\bNaN\b/.test(e)), []); assert.ok(Number.isFinite(g.p.hp) && Number.isFinite(g.p.res));
});
test('hücum yolları hasarı gerçekten artırır', () => {
  const dmg = (id, hp = 1, res = 1) => { const g = mk(); only(g, id); const M = arena(g, 9, 1e9); let t = 0; for (let i = 0; i < 25; i++) { g.p.hp = g.p.stats.maxHp * hp; g.p.res = g.p.stats.maxRes * res; swing(g); run(g, .35); /* gerçek tempo: inen vuruş sonrakinden önce değer */ } for (const m of M) t += 1e9 - m.hp; return t; };
  const b = dmg('trail'), b3 = dmg('trail', .3); assert.ok(dmg('edge', .3) > b3 * 1.2); assert.ok(dmg('full') > b * 1.12); assert.ok(dmg('grind') > b * 1.15); assert.ok(dmg('arc') > b * 1.01); });
test('öldürme yolları: kıvılcım, kabuk, iz, yağmur, mühür', () => {
  let g = mk(); only(g, 'shell'); arena(g); swing(g, 4); assert.ok(g.p.buffs.find(b => b.id === 'ft_shell')?.armorPct >= 6);
  g = mk(); only(g, 'spark'); g.p.ftN = 10; const M = arena(g, 9, 1); M.slice(5).forEach(m => { m.x = g.p.x + 4.6; m.hp = m.mhp = 5; }); g.out.length = 0; swing(g, 4); assert.ok(JSON.stringify(g.out).includes('"boom"'));
  g = mk(); only(g, 'king'); g.p.ftN = 74; arena(g, 9, 1); const far = arena(g, 9, 1); far.slice(6).forEach(m => { m.x = g.p.x + 11; }); swing(g, 5); run(g, .5); assert.ok(far.slice(6).every(m => !m.alive));
});
test('savunma yolları: borçlu ölüm, son kervan, sakin göz', () => {
  let g = mk(); only(g, 'cheat'); arena(g, 0); g.p.hp = 5; g.sim._dbg.hurtPlayer(g.z, g.p, 1e7, 150, null); assert.ok(!g.p.dead && g.p.hp > g.p.stats.maxHp * .25); g.sim._dbg.hurtPlayer(g.z, g.p, 1e9, 150, null); assert.ok(g.p.dead);
  g = mk(); only(g, 'fort'); g.p.hp = g.p.stats.maxHp * .4; g.sim._dbg.hurtPlayer(g.z, g.p, 1e8, 150, null); g.sim._dbg.hurtPlayer(g.z, g.p, 1e8, 150, null); assert.ok(!g.p.dead);
  g = mk(); only(g, 'calm'); g.p.hp = g.p.stats.maxHp; g.p.stats.dodge = 0; g.sim._dbg.hurtPlayer(g.z, g.p, 1e5, 150, null); assert.equal(g.p.hp, g.p.stats.maxHp); g.sim._dbg.hurtPlayer(g.z, g.p, 1e5, 150, null); assert.ok(g.p.hp < g.p.stats.maxHp);
});
test('seviye atlama: patlama, coşku, istemciye olay; mühür XP çarpanı işler', () => {
  const g = mk('barb', 4), M = arena(g, 6, 1e6); g.out.length = 0; g.sim._dbg.giveXp(g.p, D.xpFor(4)); run(g, .3); assert.equal(g.p.lvl, 5); assert.ok(g.out.find(o => o.t === 'lvlup' && o.lvl === 5 && o.from === 4)); assert.ok(g.p.buffs.find(b => b.id === 'lvlup')); assert.ok(M.every(m => m.hp < 1e6));
  g.p.lvl = 100; g.p.xp = 0; g.sim._dbg.giveXp(g.p, 100); const a = g.p.xp; g.p.xp = 0; g.z.nm = { xp: 2 }; g.sim._dbg.giveXp(g.p, 100); assert.ok(g.p.xp >= a * 1.9);
});

test('v26 açılış akışı: her sınıfta 3-31 arası en çok 2 seviye boş, tek seviyede en çok 3 beceri', () => {
  for (const c of Object.keys(D.CLASSES)) { const u = D.CLASSES[c].tree.map(k => D.SKILLS[k].unlock); let run = 0;
    for (let l = 3; l <= 31; l++) { const n = u.filter(q => q === l).length; assert.ok(n <= 3, `${c} Sv${l}: ${n} beceri`); run = n || D.FATE.some(f => f.lv === l) ? 0 : run + 1; assert.ok(run <= 2, `${c} Sv${l}: boşluk`); }
    for (const k of D.CLASSES[c].tree) assert.ok(D.TIER_OF[k] >= 0 && D.SKILLS[k].unlock >= D.SKILL_TIERS[D.TIER_OF[k]].lv, k); }
});
test('v26 efsanevi adları: her eşyada ad ve sahip hikâyesi var, aynı güç + yuva hep aynı adı alır', () => {
  const by = {}; for (let i = 0; i < 600; i++) { const it = D.genItem(60, 3, null, Object.keys(D.CLASSES)[i % 11]); assert.ok(it.name && !/undefined|NaN/.test(it.name) && D.OWNERS[it.ow][1].length > 20, it.name); const k = it.leg + it.slot; assert.equal(by[k] ||= it.name, it.name); }
  assert.ok(new Set(Object.values(by)).size > 150);
});
test('45 ve 55. seviye yolları: göktaşı, kızıl dalga, kanlı mola', () => {
  let g = mk(); only(g, 'wave'); arena(g, 14, 1); g.out.length = 0; swing(g, 6); assert.ok(g.p.ftW && JSON.stringify(g.out).includes('"nova"'), 'dalga');
  g = mk(); only(g, 'second'); assert.equal(g.p.stats.fate.second, 1);
  g = mk(); only(g, 'pact'); const h1 = g.p.stats.maxHp; only(g, 'shatter'); assert.ok(h1 < g.p.stats.maxHp * .9, 'bedel');
});
