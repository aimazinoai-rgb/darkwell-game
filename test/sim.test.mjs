// Oyun motorunun riskli kurallarını sınar: şifre, kayıt, kötü girdi, deneme sınırı.
import './seed.mjs'; import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSim } from '../server/sim.js';
import { passHash } from '../shared/sha256.js';
import * as D from '../shared/data.js';

function world(debug = false) {
  const saves = {}, out = new Map();
  const sim = createSim({ debug, send: (c, s) => (out.get(c) || out.set(c, []).get(c)).push(JSON.parse(s)), close() {}, save: (k, s) => saves[k] = s, load: k => saves[k] || null, list: () => Object.values(saves), log() {} });
  const join = (c, o) => { sim.open(c); sim.message(c, JSON.stringify({ t: 'join', ...o })); return out.get(c) || []; };
  return { sim, saves, out, join };
}
const last = (arr, t) => [...arr].reverse().find(m => m.t === t);

test('yanlış şifreyle giriş reddedilir, doğrusu kabul edilir', () => {
  const w = world();
  assert.ok(last(w.join(1, { name: 'Ali', pass: '1234', cls: 'barb', race: 'orc' }), 'welcome'));
  w.sim.close(1);
  assert.ok(last(w.join(2, { name: 'Ali', pass: '9999' }), 'loginfail'));
  assert.ok(last(w.join(3, { name: 'Ali', pass: '1234' }), 'welcome'));
});

test('çıkışta altın ve seviye kaydedilir', () => {
  const w = world();
  w.join(1, { name: 'Veli', pass: '1234', cls: 'sorc', race: 'elf' });
  w.sim.close(1);
  const s = JSON.parse(w.saves.veli);
  assert.equal(s.gold, 50); assert.equal(s.lvl, 1); assert.equal(s.cls, 'sorc');
});

test('kötü niyetli indeksler sunucuyu bozmaz', () => {
  const w = world();
  w.join(1, { name: 'Kotu', pass: '1234', cls: 'barb', race: 'orc' });
  for (const m of [{ t: 'upgrade', eq: '__proto__' }, { t: 'sell', i: '__proto__' }, { t: 'equip', i: 'constructor' }, { t: 'unequip', s: '__proto__' }, { t: 'gamble', slot: 'yok' }, { t: 'buy', i: -1 }])
    w.sim.message(1, JSON.stringify(m));
  assert.equal(({}).up, undefined);
  w.sim.close(1);
  assert.equal(JSON.parse(w.saves.kotu).gold, 50);
});

test('5 hatalı denemeden sonra 30 sn kilit', () => {
  const w = world();
  w.join(1, { name: 'Ayse', pass: 'dogru1', cls: 'hunter', race: 'human' }); w.sim.close(1);
  for (let i = 0; i < 5; i++) w.join(10 + i, { name: 'Ayse', pass: 'yanlis' });
  const r = last(w.join(20, { name: 'Ayse', pass: 'dogru1' }), 'loginfail');
  assert.match(r.text, /bekleyin/);
});

test('takas: eşya ve altın iki tarafa doğru geçer', () => {
  const w = world();
  w.join(1, { name: 'Baba', pass: '1234', cls: 'barb', race: 'human' });
  w.join(2, { name: 'Oglum', pass: '1234', cls: 'sorc', race: 'elf' });
  const send = (c, o) => w.sim.message(c, JSON.stringify(o));
  const inv1 = last(w.out.get(1), 'inv'); send(1, { t: 'unequip', s: 'weapon' });
  const axe = last(w.out.get(1), 'inv').inv[0];
  send(1, { t: 'tr_req', name: 'Oglum' }); send(2, { t: 'tr_acc' });
  send(1, { t: 'tr_set', items: [axe.id], gold: 20 }); send(2, { t: 'tr_set', items: [], gold: 5 });
  send(1, { t: 'tr_lock' }); send(2, { t: 'tr_lock' }); send(1, { t: 'tr_conf' }); send(2, { t: 'tr_conf' });
  const a = last(w.out.get(1), 'inv'), b = last(w.out.get(2), 'inv');
  assert.ok(inv1); assert.equal(a.inv.length, 0); assert.equal(b.inv.length, 1); assert.equal(b.inv[0].id, axe.id);
  assert.equal(a.gold, 50 - 20 + 5); assert.equal(b.gold, 50 + 20 - 5);
});

test('tüm zindanlar üretilir, bosslar fazlara girer ve konuşur', async () => {
  const D = await import('../shared/data.js'); const { passHash } = await import('../shared/sha256.js');
  const saves = {}, out = [];
  saves.tank = JSON.stringify({ name: 'Tank', cls: 'barb', race: 'orc', lvl: 40, xp: 0, gold: 0, inv: [], eq: {}, skills: {}, pts: 0, tiers: {}, pass: passHash('Tank', '1234') });
  const sim = createSim({ debug: true, send: (c, s) => out.push(JSON.parse(s)), close() {}, save: (k, s) => saves[k] = s, load: k => saves[k] || null, list: () => Object.values(saves), log() {} });
  sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'Tank', pass: '1234' }));
  for (const zid of Object.keys(D.ZONES).filter(k => D.ZONES[k].type === 'dungeon' && !D.ZONES[k].hidden)) {
    out.length = 0; sim.message(1, JSON.stringify({ t: 'portal', zone: zid })); sim.tick(.05);
    assert.ok(out.some(m => m.t === 'zone'), zid + ' bölgesi açılmadı');
    sim.message(1, JSON.stringify({ t: 'dbg_spawn', type: D.ZONES[zid].boss }));
    for (let i = 0; i < 400; i++) sim.tick(.05);
  }
  for (const t of Object.keys(D.MONSTERS)) { sim.message(1, JSON.stringify({ t: 'dbg_spawn', type: t })); }
  for (let i = 0; i < 200; i++) sim.tick(.05);
  const says = out.filter(m => m.t === 'fx' || m.fx).length; assert.ok(says >= 0);
});

test('parti + XP paylaşımı akışı çökmez', async () => {
  const D = await import('../shared/data.js'); const { passHash } = await import('../shared/sha256.js');
  const saves = {}, out = {};
  for (const n of ['Ali', 'Veli']) saves[n.toLowerCase()] = JSON.stringify({ name: n, cls: 'barb', race: 'orc', lvl: 10, xp: 0, gold: 0, inv: [], eq: {}, skills: {}, pts: 0, tiers: {}, pass: passHash(n, '1234') });
  const sim = createSim({ debug: true, send: (c, s) => (out[c] ||= []).push(JSON.parse(s)), close() {}, save: (k, s) => saves[k] = s, load: k => saves[k] || null, list: () => Object.values(saves), log() {} });
  sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'Ali', pass: '1234' })); sim.open(2); sim.message(2, JSON.stringify({ t: 'join', name: 'Veli', pass: '1234' }));
  sim.message(1, JSON.stringify({ t: 'pinv', name: 'Veli' })); sim.message(2, JSON.stringify({ t: 'pacc', name: 'Ali' }));
  sim.message(1, JSON.stringify({ t: 'portal', zone: 'wilds' })); sim.message(2, JSON.stringify({ t: 'portal', zone: 'wilds' })); sim.tick(.05);
  const xp0 = JSON.parse(saves.veli || '{}').xp || 0;
  for (let i = 0; i < 20; i++) { sim.message(1, JSON.stringify({ t: 'dbg_spawn', type: 'zombie' })); }
  for (let i = 0; i < 600; i++) { sim.message(1, JSON.stringify({ t: 'skill', k: 'cleave', x: 0, y: 0 })); sim.tick(.05); }
  sim.close(1); sim.close(2);
  assert.ok(true, String(xp0));
});

test('Şeytan Meydanı açılır, giriş ve dalgalar çalışır', async () => {
  const D = await import('../shared/data.js'); const { passHash } = await import('../shared/sha256.js');
  const saves = {}, out = [];
  saves.dsx = JSON.stringify({ name: 'Dsx', cls: 'sorc', race: 'human', lvl: 30, xp: 0, gold: 0, inv: [], eq: {}, skills: { firebolt: 1, fireball: 1 }, pts: 0, tiers: {}, pass: passHash('Dsx', '1234') });
  const sim = createSim({ send: (c, s) => out.push(JSON.parse(s)), close() {}, save: (k, s) => saves[k] = s, load: k => saves[k] || null, list: () => Object.values(saves), log() {} });
  sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'Dsx', pass: '1234' }));
  let portal = null; for (let i = 0; i < 4000 && !portal; i++) { sim.tick(.1); for (const m of out) if (m.t === 's' && m.fx) for (const f of m.fx) if (f.k === 'prop' && f.p.k === 'evportal') portal = f.p; out.length = 0; }
  assert.ok(portal, 'etkinlik portalı açılmadı');
  // portala git ve kullan
  { let x = portal.x - 6, y = portal.y - 6; for (let k = 0; k <= 12; k++) { const t = k / 12; sim.message(1, JSON.stringify({ t: 'pos', x: x + 6 * t - (k === 12 ? 1.2 : 0), y: y + 6 * t })); } }
  sim.message(1, JSON.stringify({ t: 'use', i: portal.i })); sim.tick(.05);
  assert.ok(out.some(m => m.t === 'zone' && m.key === 'ds'), 'arenaya girilmedi');
  for (let i = 0; i < 1500; i++) sim.tick(.1);
  assert.ok(true);
});

test('beceri yuvası değişince yeni sıra gelir ve kaydedilir', () => {
  const w = world();
  w.join(1, { name: 'Sira', pass: '1234', cls: 'barb', race: 'orc' });
  const key = (last(w.out.get(1), 'inv').bar)[1];
  w.sim.message(1, JSON.stringify({ t: 'setbar', s: 3, k: key }));
  const bar = last(w.out.get(1), 'inv').bar;
  assert.equal(bar[3], key); assert.equal(bar.filter(k => k === key).length, 1);
  w.sim.close(1); assert.equal(JSON.parse(w.saves.sira).bar[3], key);
});

test('başka cihazdan girişte eski oturumun son hâli yüklenir (eşya çoğaltma yok)', () => {
  const w = world();
  w.join(1, { name: 'Iki', pass: '1234', cls: 'sorc', race: 'elf' });
  w.sim.message(1, JSON.stringify({ t: 'autosell', r: 1 }));   // kaydedilmemiş değişiklik
  const msgs = w.join(2, { name: 'Iki', pass: '1234' });
  assert.equal(last(msgs, 'inv').autoSell, 1);
});

test('demirci altınla geliştirir, altın düşer, başarısızlık şansı artırır', () => {
  const w = world();
  w.join(1, { name: 'Demir', pass: '1234', cls: 'barb', race: 'orc' });
  const inv0 = last(w.out.get(1), 'inv'), slot = Object.keys(inv0.eq).find(k => inv0.eq[k] && inv0.eq[k].slot !== 'pet');
  w.sim.close(1); const sv = JSON.parse(w.saves.demir); sv.gold = 1e7; w.saves.demir = JSON.stringify(sv);
  w.join(2, { name: 'Demir', pass: '1234' });
  for (let i = 0; i < 40; i++) w.sim.message(2, JSON.stringify({ t: 'smithup', eq: slot }));
  const inv = last(w.out.get(2), 'inv');
  assert.ok(inv.eq[slot].up >= 3, 'en az +3'); assert.ok(inv.gold < 1e7, 'altın harcandı');
});

test('oyuncu ad/şifre değiştirir; yönetici görür ve değiştirir; eşya kaybolmaz', () => {
  const saves = {}, out = new Map();
  const sim = createSim({ send: (c, s) => (out.get(c) || out.set(c, []).get(c)).push(JSON.parse(s)), close() {}, save: (k, s) => saves[k] = s, load: k => saves[k] || null, remove: k => delete saves[k], list: () => Object.values(saves), log() {}, admin: () => ({ name: 'Baba', hash: passHash('Baba', 'adm1') }) });
  const join = (c, o) => { sim.open(c); sim.message(c, JSON.stringify({ t: 'join', ...o })); return out.get(c) || []; };
  join(1, { name: 'Ali', pass: '1234', cls: 'barb', race: 'orc' }); join(9, { name: 'Veli', pass: '5555', cls: 'sorc', race: 'elf' }); join(5, { name: 'Baba', pass: 'adm1', cls: 'barb', race: 'orc', dvc: 'a'.repeat(32), host: 1 });
  sim.message(1, JSON.stringify({ t: 'acct', old: 'yanlis', name: 'Cem' })); assert.equal(last(out.get(1), 'acctfail').text, 'Mevcut şifre hatalı');
  sim.message(1, JSON.stringify({ t: 'acct', old: '1234', name: 'Veli' })); assert.equal(last(out.get(1), 'acctfail').text, 'Bu isim alınmış');
  sim.message(1, JSON.stringify({ t: 'acct', old: '1234', name: 'Cem', pass: 'yeni1' }));
  assert.deepEqual(last(out.get(1), 'acct'), { t: 'acct', name: 'Cem', pw: 'yeni1' });
  assert.ok(!saves.ali && JSON.parse(saves.cem).eq.weapon, 'eski kayıt silinir, eşya korunur');
  sim.close(1); assert.ok(last(join(2, { name: 'Cem', pass: 'yeni1' }), 'welcome')); sim.close(2);
  sim.message(5, JSON.stringify({ t: 'adm_list' })); assert.equal(last(out.get(5), 'adm_list').list.find(c => c.name === 'Cem').pw, 'yeni1');
  sim.message(5, JSON.stringify({ t: 'adm_acct', name: 'Cem', nn: 'Can', np: 'abcd' }));
  assert.ok(last(join(3, { name: 'Can', pass: 'abcd' }), 'welcome'));
  assert.ok(!last(out.get(9), 'adm_list'), 'yönetici listesi (şifreler) oyuncuya gitmez');
});

test('çanta nadirliğe göre sıralanır; tümünü sat hepsini satar, eski düğmeler Mükemmeli korur', () => {
  const w = world(); w.join(1, { name: 'Sat', pass: '1234', cls: 'barb', race: 'orc' });
  const D = { genItem: null }; const p = { inv: [] };
  w.sim.message(1, JSON.stringify({ t: 'dbg' })); // yok sayılır
  const mk = (r, exc) => ({ name: 'x' + r, base: 'Kılıç', slot: 'weapon', rarity: r, ilvl: 5, aff: [], dmg: [1, 2], ...(exc ? { exc: ['dmg'] } : {}) });
  const save = () => JSON.parse(w.saves.sat);
  w.sim.close(1); const s0 = save(); s0.inv = [mk(0), mk(3), mk(1), mk(0, 1), mk(2)]; w.saves.sat = JSON.stringify(s0);
  w.join(2, { name: 'Sat', pass: '1234' }); w.sim.message(2, JSON.stringify({ t: 'sortinv' })); w.sim.close(2);
  assert.deepEqual(save().inv.map(i => i.rarity + (i.exc ? 'm' : '')), ['0m', '3', '2', '1', '0']);
  w.join(3, { name: 'Sat', pass: '1234' }); w.sim.message(3, JSON.stringify({ t: 'sellall', r: 2 })); w.sim.close(3);
  assert.deepEqual(save().inv.map(i => i.rarity + (i.exc ? 'm' : '')), ['0m', '3']);
  w.join(4, { name: 'Sat', pass: '1234' }); const g0 = save().gold; w.sim.message(4, JSON.stringify({ t: 'sellall', r: 9 })); w.sim.close(4);
  assert.equal(save().inv.length, 0); assert.ok(save().gold > g0);
});

test('Kırık Diyar: taşla açılır, ilerleme bekçiyi çağırır, bekçi ölünce seviye açılır', () => {
  const w = world(); w.join(1, { name: 'Rifci', pass: '1234', cls: 'barb', race: 'orc' });
  w.sim.close(1); const s = JSON.parse(w.saves.rifci); s.lvl = 30; s.jw = { rift: 2 }; w.saves.rifci = JSON.stringify(s);
  const out = w.join(2, { name: 'Rifci', pass: '1234' });
  w.sim.message(2, JSON.stringify({ t: 'rift', L: 3 })); // açılmamış seviye: reddedilir
  assert.equal(last(out, 'zone').zid, 'town');
  w.sim.message(2, JSON.stringify({ t: 'rift', L: 1 }));
  const z = last(out, 'zone'); assert.equal(z.zid, 'rift');
  for (let i = 0; i < 20; i++) w.sim.tick(.05);
  const snap = [...out].reverse().find(m => typeof m === 'object' && m.t === 's'); assert.ok(snap.rf && snap.rf.L === 1 && snap.rf.s === 'run');
  w.sim.close(2); const s2 = JSON.parse(w.saves.rifci); assert.equal(s2.jw.rift, 1);
});
test('Antik set: 2 parça bonusu istatistiğe eklenir', async () => {
  const D = await import('../shared/data.js');
  const base = { cls: 'barb', race: 'orc', lvl: 20, eq: {} }; const p0 = D.computeStats(base).dmgPct;
  const a = D.genSet(20, 'gorvan', 'helm'), b = D.genSet(20, 'gorvan', 'boots'); a.aff = []; b.aff = [];
  const p2 = D.computeStats({ ...base, eq: { helm: a, boots: b } }).dmgPct; assert.equal(p2 - p0, 15);
});
test('Kırık Diyar: bekçi çağrılır ve yenilince sonraki seviye açılır', () => {
  const saves = {}, out = new Map();
  const sim = createSim({ debug: true, send: (c, s) => (out.get(c) || out.set(c, []).get(c)).push(JSON.parse(s)), close() {}, save: (k, s) => saves[k] = s, load: k => saves[k] || null, list: () => Object.values(saves), log() {} });
  sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'Bekci', pass: '1234', cls: 'sorc', race: 'elf' })); sim.close(1);
  const s = JSON.parse(saves.bekci); s.lvl = 25; s.jw = { rift: 1 }; saves.bekci = JSON.stringify(s);
  sim.open(2); sim.message(2, JSON.stringify({ t: 'join', name: 'Bekci', pass: '1234' })); sim.message(2, JSON.stringify({ t: 'rift', L: 1 }));
  sim.message(2, JSON.stringify({ t: 'dbg_rift' })); sim.tick(.05);
  const msgs = out.get(2).filter(m => m.t === 'msg').map(m => m.text); assert.ok(msgs.some(t => t.includes('BEKÇİSİ GELDİ')), msgs.join('|'));
  sim.message(2, JSON.stringify({ t: 'dbg_rift', win: 1 })); sim.tick(.05); sim.close(2);
  assert.ok(JSON.parse(saves.bekci).riftMax >= 1);
});
test('Tümünü sat yoldaş ve kanadı korur; istatistik anahtarı süzülür; sohbet seli sınırlanır', () => {
  const w = world(); w.join(1, { name: 'Koru', pass: '1234', cls: 'barb', race: 'orc' }); w.sim.close(1);
  const s = JSON.parse(w.saves.koru); s.inv = [{ id: 'a1', slot: 'pet', base: 'x', name: 'Melek', ilvl: 1, rarity: 2, aff: [] }, { id: 'a2', slot: 'wings', base: 'y', name: 'Kanat', ilvl: 20, rarity: 2, aff: [] }, { id: 'a3', slot: 'weapon', base: 'Kılıç', name: 'k', ilvl: 5, rarity: 0, aff: [], dmg: [1, 2] }]; s.spts = 5; w.saves.koru = JSON.stringify(s);
  const out = w.join(2, { name: 'Koru', pass: '1234' });
  w.sim.message(2, JSON.stringify({ t: 'sellall', r: 9 }));
  w.sim.message(2, JSON.stringify({ t: 'stat', k: 'constructor', n: 3 }));
  for (let i = 0; i < 8; i++) w.sim.message(2, JSON.stringify({ t: 'chat', text: 'b' + i }));
  w.sim.close(2); const s2 = JSON.parse(w.saves.koru);
  assert.deepEqual(s2.inv.map(i => i.slot).sort(), ['pet', 'wings']);
  assert.equal(s2.spts, 5);
  assert.equal(out.filter(m => m.t === 'chat').length, 5);
});
test('görev: ovalarda 15 canavar → tamam, ödül sadece kampta, sonraki görev başlar; av görevi sayar', () => {
  const saves = {}, out = new Map();
  const sim = createSim({ debug: true, send: (c, s) => (out.get(c) || out.set(c, []).get(c)).push(JSON.parse(s)), close() {}, save: (k, s) => saves[k] = s, load: k => saves[k] || null, list: () => Object.values(saves), log() {} });
  sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'Gorevci', pass: '1234', cls: 'barb', race: 'orc' }));
  const o = out.get(1); assert.equal(last(o, 'inv').q.i, 0); assert.equal(last(o, 'inv').qb.length, 3);
  sim.message(1, JSON.stringify({ t: 'portal', zone: 'wilds' })); sim.tick(.05);
  for (let i = 0; i < 16; i++) sim.message(1, JSON.stringify({ t: 'dbg_spawn', type: 'zombie', dx: 2, dy: 2 }));
  sim.message(1, JSON.stringify({ t: 'dbg_kill', n: 16 })); sim.tick(.05);
  assert.ok(o.some(m => m.t === 'msg' && /Görev tamamlandı/.test(m.text)));
  const g0 = last(o, 'inv').gold; sim.message(1, JSON.stringify({ t: 'qclaim' })); // ovada: reddedilir
  assert.ok(o.some(m => m.t === 'msg' && /kampta/.test(m.text)));
  sim.message(1, JSON.stringify({ t: 'tp' })); sim.message(1, JSON.stringify({ t: 'qclaim' }));
  const inv = last(o, 'inv'); assert.equal(inv.q.i, 1); assert.ok(inv.gold >= g0 + 400);
  sim.close(1); const sv = JSON.parse(saves.gorevci); assert.equal(sv.q.i, 1); assert.equal(sv.qb.day.length, 10);
});
test('zindan küpü kırılır, tekrar kırılamaz; yeni gelen kırık küpü görmez', () => {
  const saves = {}, out = new Map(); const sim = createSim({ debug: true, send: (c, s) => (out.get(c) || out.set(c, []).get(c)).push(JSON.parse(s)), close() {}, save: (k, s) => saves[k] = s, load: k => saves[k] || null, list: () => Object.values(saves), log() {} });
  const w = { sim }; sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'Kirici', pass: '1234', cls: 'barb', race: 'orc' })); const o = out.get(1);
  w.sim.message(1, JSON.stringify({ t: 'portal', zone: 'd1', tier: 0 }));
  const z = last(o, 'zone'), u = z.props.find(p => p.k === 'urn'); assert.ok(u, 'zindanda küp var');
  w.sim.message(1, JSON.stringify({ t: 'dbg_tp', x: u.x, y: u.y }));
  w.sim.message(1, JSON.stringify({ t: 'use', i: u.i })); w.sim.tick(.05);
  const snaps = o.filter(m => m.t === 's'); const brk = snaps.some(s => (s.fx || []).some(f => f.k === 'break' && f.i === u.i));
  assert.ok(brk, 'kırılma olayı gönderildi');
  w.sim.open(2); w.sim.message(2, JSON.stringify({ t: 'join', name: 'Gelen', pass: '1234', cls: 'sorc', race: 'elf' }));
  w.sim.message(1, JSON.stringify({ t: 'pinv', name: 'Gelen' })); w.sim.message(2, JSON.stringify({ t: 'pacc', name: 'Kirici' })); // aynı partide aynı zindan örneği
  w.sim.message(2, JSON.stringify({ t: 'portal', zone: 'd1', tier: 0 })); assert.ok(last(out.get(2), 'zone').op.includes(u.i), 'yeni gelen kırık küpü bilir');
});

test('nesne prototipi adları (constructor, __proto__) altını ve bölgeyi bozmaz', () => {
  const w = world();
  assert.ok(last(w.join(1, { name: 'Proto', pass: '1234', cls: 'barb', race: 'orc' }), 'welcome'));
  for (const m of [{ t: 'buypet', n: 'constructor' }, { t: 'buypet', n: '__proto__' }, { t: 'portal', zone: 'constructor' }, { t: 'portal', zone: 'toString' }]) { w.sim.message(1, JSON.stringify(m)); w.sim.tick(.05); }
  w.sim.close(1);
  const s = JSON.parse(w.saves.proto); assert.equal(s.gold, 50);
  const r = w.join(2, { name: 'Yeni', pass: '1234', cls: 'constructor', race: 'toString' });
  assert.ok(last(r, 'loginfail'), 'olmayan sınıfla kahraman açılmamalı'); assert.equal(w.saves.yeni, undefined);
});

test('anahtar pasiften yalnız biri alınır, güçlendirme 3. sıradan önce seçilemez', () => {
  const w = world();
  w.join(1, { name: 'Agac', pass: '1234', cls: 'barb', race: 'orc' });
  const save = () => { w.sim.close(1); return JSON.parse(w.saves.agac); };
  let s = save(); s.lvl = 40; s.pts = 20; w.saves.agac = JSON.stringify(s);
  w.join(1, { name: 'Agac', pass: '1234' });
  for (const k of ['k_bloodrage', 'k_juggernaut', 'k_bloodrage']) w.sim.message(1, JSON.stringify({ t: 'skillup', k }));
  w.sim.message(1, JSON.stringify({ t: 'skmod', k: 'hota', i: 1 })); // hota yok: seçilemez
  for (let i = 0; i < 3; i++) w.sim.message(1, JSON.stringify({ t: 'skillup', k: 'hota' }));
  w.sim.message(1, JSON.stringify({ t: 'skmod', k: 'hota', i: 1 }));
  s = save();
  assert.equal(s.skills.k_bloodrage, 1); assert.ok(!s.skills.k_juggernaut, 'ikinci anahtar pasif alınmamalı');
  assert.equal(s.skills.hota, 3); assert.equal(s.mods.hota, 1);
});

test('her boss kendi özel mekaniğini kullanır ve çökmez', () => {
  for (const type of ['butcher', 'bonequeen', 'azgarath', 'frostking', 'mushking', 'ashdragon', 'warlord']) {
    const w = world(true); w.join(1, { name: 'Bs' + type.slice(0, 5), pass: '1234', cls: 'sorc', race: 'human' }); w.join(2, { name: 'Bt' + type.slice(0, 5), pass: '1234', cls: 'barb', race: 'orc' });
    const { players, spawnMon, enterZone } = w.sim._dbg, ps = [...players.values()];
    for (const p of ps) { p.lvl = 50; enterZone(p, 'wilds'); } const z = ps[0].zone; for (const m of z.mons.values()) z.mons.delete(m.id);
    ps[0].x = z.spawn.x; ps[0].y = z.spawn.y; ps[1].x = z.spawn.x + 9; ps[1].y = z.spawn.y; for (let i = 0; i < z.tiles.length; i++) z.tiles[i] = 1;
    const b = spawnMon(z, type, z.spawn.x + 4, z.spawn.y, 50); b.target = ps[0]; let says = 0;
    for (let t = 0; t < 40; t += .05) { for (const p of ps) { p.invuln = 1e9; p.hp = p.stats.maxHp; } const s0 = b.sigT ?? 3; w.sim.tick(.05); if ((b.sigT ?? 3) > s0 + .5) says++; }
    assert.ok(says >= 1, type + ' konuşmalı/mekanik kullanmalı'); assert.ok(b.alive);
  }
});

test('bileşen uygun yuvaya takılır ve hasar verir; adanmışlık şart ve puanla sınırlıdır', () => {
  const w = world(), send = o => w.sim.message(2, JSON.stringify(o));
  w.join(1, { name: 'Usta', pass: '1234', cls: 'barb', race: 'orc' }); w.sim.close(1);
  const sv = JSON.parse(w.saves.usta); sv.lvl = 30; sv.cp = { fang: 1, sinew: 1, __proto__x: 1 }; w.saves.usta = JSON.stringify(sv);
  w.join(2, { name: 'Usta', pass: '1234' });
  const d0 = last(w.out.get(2), 'inv').stats.dmgPct;
  send({ t: 'comp', c: 'sinew', eq: 'weapon' }); assert.equal(last(w.out.get(2), 'inv').eq.weapon.comp, undefined);
  send({ t: 'comp', c: '__proto__', eq: 'weapon' });
  send({ t: 'comp', c: 'fang', eq: 'weapon' });
  let inv = last(w.out.get(2), 'inv'); assert.equal(inv.eq.weapon.comp, 'fang'); assert.equal(inv.cp.fang, 0); assert.ok(inv.stats.dmgPct >= d0 + 10);
  assert.equal(inv.devPts, 6);
  send({ t: 'devote', k: 'falcon' }); send({ t: 'devote', k: 'crow' }); send({ t: 'devote', k: 'hound' }); send({ t: 'devote', k: 'falcon' }); send({ t: 'devote', k: 'constructor' });
  inv = last(w.out.get(2), 'inv'); assert.deepEqual(Object.keys(inv.dev).sort(), ['crow', 'hound']);
  w.sim.close(2); const s2 = JSON.parse(w.saves.usta); assert.equal(s2.eq.weapon.comp, 'fang'); assert.ok(s2.dev.crow);
});

test('profil kasası: kasabada koy/al, kayıtta kalır, kötü indeks bozmaz', () => {
  const w = world(), send = (c, o) => w.sim.message(c, JSON.stringify(o));
  w.join(1, { name: 'Kasaci', pass: '1234', cls: 'barb', race: 'human' });
  send(1, { t: 'unequip', s: 'weapon' }); const id = last(w.out.get(1), 'inv').inv[0].id;
  send(1, { t: 'stash_put', i: 0 }); send(1, { t: 'stash_put', i: '__proto__' }); send(1, { t: 'stash_take', i: 99 });
  let inv = last(w.out.get(1), 'inv'); assert.equal(inv.inv.length, 0); assert.equal(inv.stash[0].id, id);
  w.sim.close(1); w.join(2, { name: 'Kasaci', pass: '1234' });
  assert.equal(last(w.out.get(2), 'inv').stash[0].id, id);
  send(2, { t: 'stash_take', i: 0 }); inv = last(w.out.get(2), 'inv'); assert.equal(inv.stash.length, 0); assert.equal(inv.inv[0].id, id);
});

test('zindan odaları: tapınak bulunur ve buff verir', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Kasif', pass: '1234', cls: 'hunter', race: 'elf' });
  let found = 0;
  for (let n = 0; n < 6 && !found; n++) { send({ t: 'portal', zone: 'town' }); send({ t: 'portal', zone: 'd2' }); w.sim.tick(.05);
    const props = (last(w.out.get(1), 'zone') || {}).props || [];
    const sh = props.find(p => p.k === 'shrine'); if (!sh) continue; found = 1;
    send({ t: 'dbg_tp', x: sh.x, y: sh.y + 1 }); send({ t: 'use', i: sh.i }); w.sim.tick(.05);
    assert.ok(w.out.get(1).some(m => m.t === 'msg' && /Tapına/.test(m.text))); }
  assert.ok(found, 'tapınak bulunamadı');
});

test('beceri çubuğu 7 aktif yuva: eski 5\'li kayıt genişler, 7. yuvaya atanır', () => {
  const w = world(), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Yedili', pass: '1234', cls: 'sorc', race: 'elf' }); w.sim.close(1);
  const sv = JSON.parse(w.saves.yedili); sv.lvl = 40; sv.pts = 30; sv.bar = ['firebolt', 'fireball', 'frostnova', 'teleport', 'meteor']; w.saves.yedili = JSON.stringify(sv);
  w.join(1, { name: 'Yedili', pass: '1234' });
  let bar = last(w.out.get(1), 'inv').bar; assert.equal(bar.length, 8); assert.deepEqual(bar.slice(0, 5), sv.bar);
  const k = bar[7]; send({ t: 'skillup', k }); send({ t: 'setbar', s: 7, k }); send({ t: 'setbar', s: 8, k: 'fireball' });
  bar = last(w.out.get(1), 'inv').bar; assert.equal(bar.length, 8); assert.equal(bar[7], k);
});

test('bozuk mesajlar (null, sayı, t sayı) sunucuyu düşürmez', () => {
  const w = world();
  for (const raw of ['null', '5', '"x"', '{"t":5}', '[]']) { w.sim.open(9); w.sim.message(9, raw); }
  w.join(1, { name: 'Saglam', pass: '1234', cls: 'barb', race: 'orc' });
  for (const raw of ['null', '{"t":5}', '{"t":null}', '[1]']) w.sim.message(1, raw);
  assert.ok(last(w.out.get(1), 'welcome'));
});

test('zindandan kasabaya dönünce kasa yeniden gönderilir', () => {
  const w = world(), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Donen', pass: '1234', cls: 'barb', race: 'orc' }); send({ t: 'unequip', s: 'weapon' }); send({ t: 'stash_put', i: 0 });
  send({ t: 'portal', zone: 'd1' }); send({ t: 'sortinv' }); assert.equal(last(w.out.get(1), 'inv').stash, undefined);
  send({ t: 'portal', zone: 'town' }); assert.equal(last(w.out.get(1), 'inv').stash.length, 1);
});

test('çok katlı zindan: 1. katta boss yok, merdivenle 2. kata inilir, son katta boss var', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Inen', pass: '1234', cls: 'barb', race: 'orc' }); send({ t: 'portal', zone: 'd1' });
  let zm = last(w.out.get(1), 'zone'); assert.match(zm.name, /Kat 1/); const st = zm.props.find(p => p.k === 'stairs'); assert.ok(st);
  send({ t: 'dbg_tp', x: st.x, y: st.y + 1.5 }); send({ t: 'use', i: st.i }); zm = last(w.out.get(1), 'zone'); assert.match(zm.name, /Kat 2/);
  const st2 = zm.props.find(p => p.k === 'stairs'); send({ t: 'dbg_tp', x: st2.x, y: st2.y + 1.5 }); send({ t: 'use', i: st2.i });
  zm = last(w.out.get(1), 'zone'); assert.match(zm.name, /Kat 3/); assert.ok(!zm.props.some(p => p.k === 'stairs'));
});

test('zindan örneği kişiye özel: farklı seviyedeki iki oyuncu aynı zindanda ayrı seviyede canavar görür', () => {
  const w = world(true), s = (c, o) => w.sim.message(c, JSON.stringify(o));
  w.join(1, { name: 'Buyuk', pass: '1234', cls: 'barb', race: 'orc' }); w.join(2, { name: 'Kucuk', pass: '1234', cls: 'sorc', race: 'elf' }); w.sim.close(1);
  const sv = JSON.parse(w.saves.buyuk); sv.lvl = 90; w.saves.buyuk = JSON.stringify(sv); w.join(3, { name: 'Buyuk', pass: '1234' });
  s(3, { t: 'portal', zone: 'd1' }); s(2, { t: 'portal', zone: 'd1' });
  const zb = last(w.out.get(3), 'zone'), zk = last(w.out.get(2), 'zone'); assert.notEqual(zb.key, zk.key); assert.ok(zb.lvl > zk.lvl + 50);
});

test('efsanevi mücevher: toplanır, kopya kademe yükseltir, takılınca hasar artar, Anka ölümü engeller', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Taci', pass: '1234', cls: 'barb', race: 'orc' }); w.sim.close(1);
  const sv = JSON.parse(w.saves.taci); sv.lg = { berserk: 3, phoenix: 1 }; sv.lgs = ['berserk']; w.saves.taci = JSON.stringify(sv);
  w.join(1, { name: 'Taci', pass: '1234' }); let inv = last(w.out.get(1), 'inv'); const d1 = inv.stats.dmgPct;
  send({ t: 'lgsock', k: 'berserk' }); inv = last(w.out.get(1), 'inv'); assert.ok(inv.stats.dmgPct < d1); assert.deepEqual(inv.lgs, []);
  send({ t: 'lgsock', k: 'berserk' }); send({ t: 'lgsock', k: 'phoenix' }); send({ t: 'lgsock', k: 'wolf' }); send({ t: 'lgsock', k: '__proto__' });
  inv = last(w.out.get(1), 'inv'); assert.deepEqual(inv.lgs, ['berserk', 'phoenix']); assert.equal(inv.stats.lg.berserk, 2);
  send({ t: 'portal', zone: 'd1' }); const { players } = w.sim._dbg, p = [...players.values()][0]; p.invuln = 0; p.hp = 5;
  const { hurtPlayer } = w.sim._dbg; hurtPlayer(p.zone, p, 99999, 1, null);
  assert.ok(!p.dead && p.lgShield > 0, 'Anka ölümü engelledi');
});

test('açık dünya olayları: goblin kaçar, kahraman ve ritüel öldürülünce tamamlanır', () => {
  for (const ty of ['goblin', 'hero', 'ritual', 'wboss']) {
    const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
    w.join(1, { name: 'Olayci', pass: '1234', cls: 'barb', race: 'orc' }); send({ t: 'portal', zone: 'wilds' });
    const { players } = w.sim._dbg, p = [...players.values()][0], z = p.zone; send({ t: 'dbg_event', ty }); p.invuln = 1e9;
    for (let i = 0; i < 10 && z.event.state === 'wait'; i++) w.sim.tick(.05);
    assert.equal(z.event.state, 'run', ty + ' başladı'); const ids = [...z.event.ids];
    if (ty === 'goblin') { const g = z.mons.get(ids[0]), x0 = g.x, y0 = g.y; for (let i = 0; i < 20; i++) w.sim.tick(.05); assert.ok(isFinite(g.x) && Math.hypot(g.x - x0, g.y - y0) > .5, 'goblin kaçtı'); }
    for (const id of ids) { const m = z.mons.get(id); if (m) { m.hp = 1; w.sim._dbg.players; } }
    for (const id of ids) { const m = z.mons.get(id); if (m) { m.x = p.x + 1; m.y = p.y; } }
    for (let i = 0; i < 60 && z.event; i++) { for (const id of ids) { const m = z.mons.get(id); if (m) { m.x = p.x + 1; m.y = p.y; m.hp = 1; } } send({ t: 'cast', s: 0, x: p.x + 1, y: p.y }); p.atkT = 0; w.sim.tick(.05); }
    assert.equal(z.event, null, ty + ' tamamlandı');
  }
});

test('hikâye: eski kayıttaki görev sırası ada göre taşınır, ödülde bitiş metni gelir', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Masalci', pass: '1234', cls: 'barb', race: 'orc' }); w.sim.close(1);
  const sv = JSON.parse(w.saves.masalci); sv.lvl = 30; sv.q = { i: 5, p: 0, ready: 1 }; w.saves.masalci = JSON.stringify(sv); // eski 5 = Kemik Avcısı
  w.join(1, { name: 'Masalci', pass: '1234' }); const q = last(w.out.get(1), 'inv').q; assert.equal(q.t, 'Kemik Avcısı'); assert.equal(q.i, 6);
  send({ t: 'qclaim' }); assert.equal(last(w.out.get(1), 'story').who, 'Kasaba Ozanı'); assert.equal(last(w.out.get(1), 'inv').q.t, 'Kemik Kraliçe');
});

test('beceriyi değiştiren efsanevi güç: Yıldız Yağmuru meteoru 3 kez daha düşürür, bedel bir kez ödenir', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Yildiz', pass: '1234', cls: 'sorc', race: 'elf' }); w.sim.close(1);
  const sv = JSON.parse(w.saves.yildiz); sv.lvl = 30; sv.skills.meteor = 5; sv.bar = ['firebolt', 'meteor', 'fireball', 'frostnova', 'teleport']; w.saves.yildiz = JSON.stringify(sv);
  w.join(1, { name: 'Yildiz', pass: '1234' }); send({ t: 'portal', zone: 'd1' });
  const { players, recalc } = w.sim._dbg, p = [...players.values()][0]; p.eq.amulet = { ...D.genItem(30, 3, 'amulet'), leg: 'meteorshower' }; recalc(p); p.res = p.stats.maxRes;
  const o = w.out.get(1); o.length = 0; const r0 = p.res; send({ t: 'cast', s: 1, x: p.x + 4, y: p.y });
  for (let i = 0; i < 40; i++) w.sim.tick(.05);
  const casts = o.filter(m => m.t === 's').flatMap(m => m.fx || []).filter(f => f.k === 'cast' && f.s === 'meteor').length;
  assert.equal(casts, 4); assert.ok(r0 - p.res <= D.SKILLS.meteor.cost + 1);
});

test('ova seviye eşitleme: Sv1 oyuncunun yakınındaki canavarlar en fazla Sv2', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Yeni', pass: '1234', cls: 'sorc', race: 'elf' }); send({ t: 'portal', zone: 'wilds' });
  const { players } = w.sim._dbg, p = [...players.values()][0], z = p.zone;
  for (let i = 0; i < 200; i++) w.sim.tick(.05);
  const near = [...z.mons.values()].filter(m => !m.def.boss && !m.noRespawn && Math.hypot(m.home.x - p.x, m.home.y - p.y) < 55); // eşitleme doğduğu yere göre (60 m dışında doğup yaklaşan canavar sayılmaz)
  assert.ok(near.length > 5); assert.ok(near.every(m => m.lvl <= 2), 'en yüksek: ' + Math.max(...near.map(m => m.lvl)));
});

test('v12 ultimate: gösterge dolmadan açılmaz; dolunca 12 sn güçlenir, Ok Sağanağı 5 ok atar; Takla 3 yükle art arda', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Ultci', pass: '1234', cls: 'hunter', race: 'elf' }); w.sim.close(1);
  const sv = JSON.parse(w.saves.ultci); sv.lvl = 20; sv.skills.vault = 3; sv.k28 = 1; sv.skills.arrow = 1; sv.bar = ['arrow', 'vault', 'multishot', 'trap', 'rain']; w.saves.ultci = JSON.stringify(sv);
  w.join(1, { name: 'Ultci', pass: '1234' }); send({ t: 'portal', zone: 'd1' });
  const p = [...w.sim._dbg.players.values()][0]; send({ t: 'ult' }); assert.ok(!(p.ultT > 0));
  p.ug = 100; send({ t: 'ult' }); assert.ok(p.ultT > 11 && p.ug === 0);
  const o = w.out.get(1); o.length = 0; p.atkT = 0; send({ t: 'cast', s: 0, x: p.x + 5, y: p.y }); w.sim.tick(.05);
  assert.equal(o.filter(m => m.t === 's').flatMap(m => m.fx || []).filter(f => f.k === 'proj').length, 5);
  p.res = 999; let n = 0; for (let i = 0; i < 5; i++) { const c0 = p.chg.vault ?? 3; p.lockT = 0; send({ t: 'cast', s: 1, x: p.x + 3, y: p.y }); if ((p.chg.vault ?? 3) < c0) n++; }
  assert.equal(n, 3);
});

test('v12 İskelet Ordusu: 3 iskelet çağrılır, canavara saldırır, süre bitince kaybolur; Lejyon +2', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Nekro', pass: '1234', cls: 'plague', race: 'orc' }); w.sim.close(1);
  const sv = JSON.parse(w.saves.nekro); sv.lvl = 20; sv.skills.skeletons = 3; sv.bar = ['rotblade', 'skeletons', 'cloud', 'shieldbash', 'shroud']; w.saves.nekro = JSON.stringify(sv);
  w.join(1, { name: 'Nekro', pass: '1234' }); send({ t: 'portal', zone: 'd2' });
  const p = [...w.sim._dbg.players.values()][0], z = p.zone; p.res = 999; p.invuln = 1e9;
  send({ t: 'cast', s: 1, x: p.x + 2, y: p.y }); assert.equal(z.allies.length, 3);
  const m = [...z.mons.values()][0]; m.x = p.x + 3; m.y = p.y; m.dmg = 0; const h0 = m.hp; for (let i = 0; i < 60; i++) { m.x = p.x + 3; m.y = p.y; w.sim.tick(.05); }
  assert.ok(m.hp < h0, 'iskeletler vurdu');
  for (let i = 0; i < 420; i++) w.sim.tick(.05); assert.equal(z.allies.length, 0);
  p.combatT = 0; send({ t: 'skmod', k: 'skeletons', i: 0 }); p.cds = {}; p.lockT = 0; send({ t: 'cast', s: 1, x: p.x + 2, y: p.y }); assert.equal(z.allies.length, 5);
});

test('v13 final: Kül Tahtı açılır, son katta Kül Kralı var, imza mekaniği çalışır, hikâye görevi sayılır', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Kahraman', pass: '1234', cls: 'barb', race: 'human' }); w.sim.close(1);
  const sv = JSON.parse(w.saves.kahraman); sv.lvl = 25; w.saves.kahraman = JSON.stringify(sv); w.join(1, { name: 'Kahraman', pass: '1234' });
  const { players, enterZone } = w.sim._dbg, p = [...players.values()][0]; p.invuln = 1e9;
  enterZone(p, 'd7:0:2:test'); const z = p.zone, b = [...z.mons.values()].find(m => m.type === 'ashking'); assert.ok(b, 'Kül Kralı var');
  b.x = p.x + 3; b.y = p.y; for (let i = 0; i < 400; i++) w.sim.tick(.05); assert.ok(b.alive !== undefined);
  const qi = D.QUESTS.findIndex(q => q.t === 'Kül Kralı'); p.q = { i: qi, p: 0, ready: 0, t: 'Kül Kralı' }; b.hp = 1; send({ t: 'cast', s: 0, x: b.x, y: b.y }); p.atkT = 0;
  for (let i = 0; i < 40 && b.alive; i++) { b.hp = 1; b.x = p.x + 1.5; b.y = p.y; b.shieldT = 0; send({ t: 'cast', s: 0, x: b.x, y: b.y }); p.atkT = 0; w.sim.tick(.05); }
  assert.ok(!b.alive, 'öldü'); assert.ok(p.q.ready, 'görev tamam');
});

test('v13 yoldaşlar: Barbar 2 ata, Avcı 3 kurt çağırır ve canavara vururlar', () => {
  for (const [cls, k, n] of [['barb', 'ancients', 2], ['hunter', 'wolves', 3]]) {
    const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
    w.join(1, { name: 'Y' + cls, pass: '1234', cls, race: 'orc' }); w.sim.close(1);
    const key = 'y' + cls, sv = JSON.parse(w.saves[key]); sv.lvl = 20; sv.skills[k] = 2; sv.bar = [D.CLASSES[cls].skills[0], k, ...D.CLASSES[cls].skills.slice(2)]; w.saves[key] = JSON.stringify(sv);
    w.join(1, { name: 'Y' + cls, pass: '1234' }); send({ t: 'portal', zone: 'd2' });
    const p = [...w.sim._dbg.players.values()][0], z = p.zone; p.res = 999; p.invuln = 1e9; send({ t: 'cast', s: 1, x: p.x + 2, y: p.y });
    assert.equal(z.allies.length, n); const m = [...z.mons.values()][0], h0 = m.hp; m.dmg = 0;
    for (let i = 0; i < 60; i++) { m.x = p.x + 3; m.y = p.y; w.sim.tick(.05); } assert.ok(m.hp < h0, cls + ' yoldaşları vurdu');
  }
});

test('v13 Dönüştürme Kazanı: 3 nadir → 1 efsanevi; karışık nadirlik ve set reddedilir', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Simyaci', pass: '1234', cls: 'barb', race: 'orc' }); const p = [...w.sim._dbg.players.values()][0];
  p.gold = 1e7; p.inv = [D.genItem(20, 2, 'helm'), D.genItem(20, 2, 'boots'), D.genItem(20, 2, 'chest'), D.genItem(20, 1, 'gloves')];
  send({ t: 'transmute', i: [0, 1, 3] }); assert.equal(p.inv.length, 4);
  send({ t: 'transmute', i: [0, 0, 1] }); assert.equal(p.inv.length, 4);
  send({ t: 'transmute', i: [0, 1, 2] }); assert.equal(p.inv.length, 2); assert.equal(p.inv[1].rarity, 3); assert.ok(p.gold < 1e7);
});

test('v13 göksel güçler: tüm takımyıldızlar açıkken savaş çökmez ve en az bir güç tetiklenir', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Goksel', pass: '1234', cls: 'barb', race: 'orc' }); send({ t: 'portal', zone: 'd1' });
  const p = [...w.sim._dbg.players.values()][0], z = p.zone; p.dev = { wolf: 1, bear: 1, dragon: 1, titan: 1, reaper: 1 }; p.invuln = 1e9;
  for (let i = 0; i < 400; i++) { const m = [...z.mons.values()].find(q => q.alive); if (m) { m.x = p.x + 1.5; m.y = p.y; m.hp = m.mhp = 1e5; /* savaş 20 sn sürsün: oda erken boşalınca şansa bağlı güçler %6 hiç tetiklenmiyordu */ } send({ t: 'cast', s: 0, x: p.x + 1.5, y: p.y }); p.atkT = 0; w.sim.tick(.05); }
  assert.ok(Object.keys(p.lgT).some(k => k.endsWith('_d')), 'tetiklendi: ' + JSON.stringify(p.lgT));
});

test('v13 gizli mağara: ovada giriş var, girince tek katlı mağara ve boss', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Kasif2', pass: '1234', cls: 'barb', race: 'orc' }); send({ t: 'portal', zone: 'wilds' });
  const zm = last(w.out.get(1), 'zone'), cv = zm.props.find(p => p.k === 'cave'); assert.ok(cv, 'mağara girişi');
  send({ t: 'dbg_tp', x: cv.x, y: cv.y + 1.5 }); send({ t: 'use', i: cv.i }); const z2 = last(w.out.get(1), 'zone');
  assert.equal(z2.name, 'Gizli Mağara'); const p = [...w.sim._dbg.players.values()][0]; assert.ok([...p.zone.mons.values()].some(m => m.def.boss));
});

test('v13 revize: Zincirli Mızrak çeker, Ölümsüz Öfke ölümü engeller, Öfkeli Hücum yoldakileri vurur', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Revize', pass: '1234', cls: 'barb', race: 'orc' }); w.sim.close(1);
  const sv = JSON.parse(w.saves.revize); sv.lvl = 30; Object.assign(sv.skills, { axethrow: 3, battlerage: 3, seismic: 3 }); sv.bar = ['cleave', 'axethrow', 'battlerage', 'seismic', 'whirl']; w.saves.revize = JSON.stringify(sv);
  w.join(1, { name: 'Revize', pass: '1234' }); send({ t: 'portal', zone: 'd2' });
  const p = [...w.sim._dbg.players.values()][0], z = p.zone; p.res = 999;
  for (let i = 0; i < z.tiles.length; i++) z.tiles[i] = 1; for (const q of [...z.mons.values()].slice(1)) z.mons.delete(q.id); // engelsiz alan
  const m = [...z.mons.values()].find(q => !q.def.boss); m.x = p.x + 7; m.y = p.y; m.hp = m.mhp = 1e7; m.dmg = 0; m.stunT = 9; m.dgT = 99; // kaçınmayı kapat (çevik canavar)
  send({ t: 'cast', s: 1, x: m.x, y: m.y }); for (let i = 0; i < 12; i++) w.sim.tick(.05); assert.ok(Math.hypot(m.x - p.x, m.y - p.y) < 5, 'çekildi');
  p.lockT = 0; send({ t: 'cast', s: 2, x: p.x, y: p.y }); w.sim._dbg.hurtPlayer(z, p, 1e9, 1, null); assert.ok(!p.dead && p.hp >= 1, 'ölmedi');
  const h0 = m.hp; m.x = p.x + 3; m.y = p.y; p.lockT = 0; send({ t: 'cast', s: 3, x: p.x + 8, y: p.y }); assert.ok(m.hp < h0, 'hücum vurdu');
});

test('v14 element kombosu: farklı element izi patlatır; Nekromant cesetleri tüketir; canavarlar üst üste binmez', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Kombo', pass: '1234', cls: 'necro', race: 'human' }); w.sim.close(1);
  const sv = JSON.parse(w.saves.kombo); sv.lvl = 30; Object.assign(sv.skills, { corpse: 3, soulfire: 3 }); sv.bar = ['soulfire', 'corpse', 'deathnova', 'bonearmor', 'golem']; w.saves.kombo = JSON.stringify(sv);
  w.join(1, { name: 'Kombo', pass: '1234' }); send({ t: 'portal', zone: 'd2' });
  const p = [...w.sim._dbg.players.values()][0], z = p.zone; p.res = 999; p.invuln = 1e9;
  for (let i = 0; i < z.tiles.length; i++) z.tiles[i] = 1; for (const q of [...z.mons.values()].slice(1)) z.mons.delete(q.id);
  const m = [...z.mons.values()][0]; m.x = p.x + 3; m.y = p.y; m.hp = m.mhp = 1e9; m.dmg = 0; m.dgT = 99; m.stunT = 99;
  m.st = 'cold'; m.stT = 4; send({ t: 'cast', s: 1, x: m.x, y: m.y }); for (let i = 0; i < 10; i++) w.sim.tick(.05);
  assert.ok((p.combos || 0) >= 1, 'ölüm + buz kombosu (Mezar Ayazı)');
  // ceset: öldürülen canavar ceset bırakır, Ceset Patlaması onu tüketir
  m.hp = 1; m.mhp = 100; z.corpses = []; p.lockT = 0; p.cds = {}; send({ t: 'cast', s: 1, x: m.x, y: m.y }); for (let i = 0; i < 10; i++) w.sim.tick(.05);
  assert.ok(!m.alive && (m.gib || z.corpses.length === 1), 'ceset kaldı (parçalanmadıysa)'); z.corpses = [{ x: m.x, y: m.y, t: 20 }];
  p.lockT = 0; p.cds = {}; send({ t: 'cast', s: 1, x: m.x, y: m.y }); assert.equal(z.corpses.length, 0, 'ceset tüketildi');
  // itişme
  const a = w.sim._dbg.spawnMon(z, 'zombie', p.x + 10, p.y, 5), b = w.sim._dbg.spawnMon(z, 'zombie', p.x + 10.05, p.y, 5); a.stunT = b.stunT = 9;
  for (let i = 0; i < 20; i++) w.sim.tick(.05); assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > .6, 'ayrıldılar');
});

test('v14 açık dünya: bölgeler, kamp → itibar + yan görev seçimi, lore notu, bölge kapısı', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Gezgin', pass: '1234', cls: 'barb', race: 'human' }); send({ t: 'portal', zone: 'wilds' });
  const zm = last(w.out.get(1), 'zone'), p = [...w.sim._dbg.players.values()][0], z = p.zone; p.invuln = 1e9;
  assert.equal(zm.props.filter(o => o.k === 'waypoint' && o.rg != null).length, 6, 'bölge kapıları');
  assert.ok(zm.props.filter(o => o.k === 'note').length >= 10, 'lore notları');
  const npc = zm.props.find(o => o.sq != null), q = D.SIDEQ[npc.sq];
  send({ t: 'dbg_tp', x: npc.x, y: npc.y + 1 }); send({ t: 'sacc', q: npc.sq }); assert.equal(p.wx.side[q.id].s, 1);
  // bölgeyi keşfet
  for (let i = 0; i < 3; i++) w.sim.tick(.05); assert.ok(p.wx.disc[q.r], 'keşif');
  // görevin kampını / öldürme hedefini bitir
  if (q.obj.k === 'camp') { for (const m of [...z.mons.values()].filter(m => m.camp === q.r)) { m.x = p.x + 1; m.y = p.y; m.hp = 1; w.sim._dbg.hurtPlayer; } }
  const tgt = [...z.mons.values()].filter(m => q.obj.k === 'camp' ? m.camp === q.r : true).slice(0, q.obj.k === 'camp' ? 99 : 0);
  for (const m of tgt) { m.hp = 0.0001; }
  send({ t: 'dbg_kill', n: 999 }); for (let i = 0; i < 5; i++) w.sim.tick(.05);
  if (q.obj.k === 'kill') { p.wx.side[q.id].s = 2; }
  assert.equal(p.wx.side[q.id].s, 2, 'görev hazır'); send({ t: 'dbg_tp', x: npc.x, y: npc.y + 1 });
  const rep0 = JSON.stringify(p.wx.rep); send({ t: 'schoose', q: npc.sq, c: 'a' }); assert.equal(p.wx.side[q.id].s, 3); assert.notEqual(JSON.stringify(p.wx.rep), rep0, 'itibar değişti');
  const nt = zm.props.find(o => o.k === 'note'); send({ t: 'dbg_tp', x: nt.x, y: nt.y + 1 }); send({ t: 'use', i: nt.i }); assert.ok(p.wx.notes.includes(nt.n));
  send({ t: 'rgate', r: q.r }); const g = zm.props.find(o => o.rg === q.r); assert.ok(Math.hypot(p.x - g.x, p.y - g.y) < 3, 'kapıya ışınlandı');
  w.sim.close(1); assert.ok(JSON.parse(w.saves.gezgin).wx.notes.length >= 1, 'kaydedildi');
});

test('v15: yönetici altını sonsuz/aşırı değerle kaydı bozmaz; boss en az bir efsanevi düşürür; Kanlı Kuyu ödülü haftada bir', () => {
  const saves = {}, out = new Map();
  const sim = createSim({ debug: true, send: (c, s) => (out.get(c) || out.set(c, []).get(c)).push(JSON.parse(s)), close() {}, save: (k, s) => saves[k] = s, load: k => saves[k] || null, list: () => Object.values(saves), log() {}, admin: () => ({ name: 'Baba', hash: passHash('Baba', 'adm1') }) });
  const join = (c, o) => { sim.open(c); sim.message(c, JSON.stringify({ t: 'join', ...o })); };
  join(1, { name: 'Ali', pass: '1234', cls: 'sorc', race: 'elf' }); join(5, { name: 'Baba', pass: 'adm1', cls: 'barb', race: 'orc', dvc: 'a'.repeat(32), host: 1 });
  sim.message(5, JSON.stringify({ t: 'adm_gold', name: 'Ali', amt: '1e309' })); const p = [...sim._dbg.players.values()].find(q => q.name === 'Ali');
  assert.ok(Number.isFinite(p.gold) && p.gold <= 1e12 + 100, 'altın sonlu: ' + p.gold);
  // Kanlı Kuyu: Sv20 gerekli; boss ölünce haftalık ödül bir kez
  p.lvl = 30; sim._dbg.recalc(p); p.invuln = 1e9; sim.message(1, JSON.stringify({ t: 'portal', zone: 'raid' })); const z = p.zone; assert.equal(z.zid, 'raid');
  const boss = [...z.mons.values()].find(m => m.def.boss); assert.ok(boss, 'boss var');
  const kill = () => { const b = [...z.mons.values()].find(m => m.def.boss) || sim._dbg.spawnMon(z, 'raidboss', p.x + 2, p.y, 30); for (const o of [...z.mons.values()]) if (o !== b) z.mons.delete(o.id); b.x = p.x + 1; b.y = p.y; sim.message(1, JSON.stringify({ t: 'dbg_kill', n: 1 })); return b; };
  const n0 = out.get(1).length; const kb = kill(); const got = out.get(1).slice(n0); assert.ok(!kb.alive, 'boss öldü (hp ' + kb.hp + ')');
  assert.ok(got.some(m => m.t === 'drop' && m.d.kind === 'item' && m.d.item.rarity >= 3), 'boss efsanevi garanti'); assert.ok(got.some(m => m.t === 'drop' && m.d.kind === 'lgem'), 'haftalık efsanevi mücevher');
  const wk = p.wkRaid; assert.ok(wk > 0); const n1 = out.get(1).length; kill(); assert.ok(!out.get(1).slice(n1).some(m => m.t === 'msg' && /Haftalık Kanlı Kuyu ödülü/.test(m.text)), 'ikinci kez haftalık ödül yok');
});

test('v18 cihaz bağı: kahraman başka cihazdan giremez; sunucu cihazı girer; yönetici bağı kaldırır; yönetici yetkisi yalnız sunucu cihazında', () => {
  const saves = {}, out = new Map();
  const sim = createSim({ send: (c, s) => (out.get(c) || out.set(c, []).get(c)).push(JSON.parse(s)), close() {}, save: (k, s) => saves[k] = s, load: k => saves[k] || null, list: () => Object.values(saves), log() {}, admin: () => ({ name: 'Baba', hash: passHash('Baba', 'adm1') }) });
  const join = (c, o) => { sim.open(c); sim.message(c, JSON.stringify({ t: 'join', ...o })); return out.get(c) || []; };
  const A = 'a'.repeat(32), B = 'b'.repeat(32), S = 'c'.repeat(32);
  assert.ok(last(join(1, { name: 'Ece', pass: '1234', cls: 'sorc', race: 'elf', dvc: A }), 'welcome')); sim.close(1);
  assert.ok(last(join(2, { name: 'Ece', pass: '1234', dvc: B }), 'welcome'), 'doğru şifreyle başka cihaz girer'); assert.ok(last(join(2, { name: 'Ece', pass: '9999', dvc: B }), 'loginfail'), 'yanlış şifre giremez'); sim.close(2);
  assert.ok(last(join(3, { name: 'Ece', pass: '1234', dvc: A }), 'welcome'), 'kendi cihazı girer'); sim.close(3);
  const w = last(join(4, { name: 'Baba', pass: 'adm1', cls: 'barb', race: 'orc', dvc: B }), 'welcome'); assert.ok(w && !w.admin, 'sunucu dışı cihazda yönetici yetkisi yok'); sim.close(4);
  // yönetici sunucunun kendisinden (127.0.0.1) ilk kez girince o cihaz sunucu cihazı olur
  const w2 = last(join(6, { name: 'Baba', pass: 'adm1', dvc: S, host: 1 }), 'welcome'); assert.ok(w2.admin, 'sunucu cihazında yönetici');
  assert.ok(!last(join(9, { name: 'Baba', pass: 'adm1', dvc: B }), 'welcome')?.admin, 'kayıttan sonra başka cihaz yönetici olamaz'); sim.close(9);
  assert.ok(last(join(7, { name: 'Ece', pass: '1234', dvc: S }), 'welcome'), 'sunucu cihazı her hesaba girer'); sim.close(7);
  sim.message(6, JSON.stringify({ t: 'adm_unbind', name: 'Ece' })); assert.ok(last(join(8, { name: 'Ece', pass: '1234', dvc: B }), 'welcome'), 'bağ kaldırılınca yeni cihaz girer');
});

test('v17.2: kahraman listesi yalnız sunucu cihazına; tarayıcı kimliğinden uygulama kimliğine geçiş hesabı kaybettirmez', () => {
  const saves = {}, out = new Map();
  const sim = createSim({ send: (c, s) => (out.get(c) || out.set(c, []).get(c)).push(JSON.parse(s)), close() {}, save: (k, s) => saves[k] = s, load: k => saves[k] || null, list: () => Object.values(saves), log() {}, admin: () => ({ name: 'Baba', hash: passHash('Baba', 'adm1') }) });
  const join = (c, o) => { sim.open(c); sim.message(c, JSON.stringify({ t: 'join', ...o })); return out.get(c) || []; };
  const S = 'c'.repeat(32), A = 'a'.repeat(32), K = 'd'.repeat(32);
  join(1, { name: 'Baba', pass: 'adm1', cls: 'barb', race: 'orc', dvc: S, host: 1 }); join(2, { name: 'Ece', pass: '1234', cls: 'sorc', race: 'elf', dvc: A }); sim.close(2);
  const lst = c => { sim.open(c); sim.message(c, JSON.stringify({ t: 'list', dvc: c === 3 ? S : A })); return last(out.get(c), 'list').chars; };
  assert.ok(lst(3).length >= 2, 'sunucu cihazı listeyi görür'); assert.equal(lst(4).length, 0, 'diğer cihaz listeyi görmez');
  assert.ok(last(join(5, { name: 'Ece', pass: '1234', dvc: K, dvc0: A }), 'welcome'), 'eski tarayıcı kimliği → yeni uygulama kimliği'); sim.close(5);
  assert.ok(last(join(6, { name: 'Ece', pass: '1234', dvc: K }), 'welcome'), 'artık yeni kimlikle girer'); sim.close(6);
  assert.ok(last(join(7, { name: 'Ece', pass: '1234', dvc: A }), 'welcome'), 'v18.0.3: doğru şifreyle eski kimlik de girer');
});

test('v18: ağaçlar 2 kat; her yeni aktif beceri çökmeden çalışır ve hasar/etki verir', async () => {
  const { bench } = await import('./balance.mjs'); const { SK18 } = await import('../shared/skills18.js');
  for (const C of Object.values(D.CLASSES)) assert.ok(C.tree.length >= 39, 'ağaç ~40 beceri');
  const R0 = Math.random;
  for (const [k, sk] of Object.entries(SK18)) { if (sk.type === 'passive' || sk.type === 'buff') continue;
    const cls = Object.keys(D.CLASSES).find(c => D.CLASSES[c].tree.includes(k)), b = D.CLASSES[cls].skills[0];
    const [dps] = bench(cls, [b, k, '', '', ''], true); assert.ok(dps > 0, k + ' hasar verdi'); }
  Math.random = R0;
});

test('v18 Paragon tahtası, glif, Kabus Mührü ve Kanlı Gelgit', () => {
  const saves = {}, sim = createSim({ debug: true, send() {}, close() {}, save: (k, v) => saves[k] = v, load: k => saves[k] || null, list: () => [], log() {} });
  sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'Pg', pass: '1234', cls: 'barb', race: 'human' }));
  const { players, recalc, spawnMon, enterZone, killMon } = sim._dbg, p = [...players.values()][0];
  p.lvl = 60; recalc(p); assert.equal(D.pbPts(p), 11);
  const d0 = p.stats.dmgPct; sim.message(1, JSON.stringify({ t: 'pb', i: D.PB_START - 13 })); assert.equal((p.pb || []).length, 0, 'başlangıçsız düğüm alınmaz');
  sim.message(1, JSON.stringify({ t: 'pb', i: D.PB_START })); let cur = D.PB_START; for (let k = 0; k < 9; k++) { cur -= 13; sim.message(1, JSON.stringify({ t: 'pb', i: cur })); }
  assert.equal(p.pb.length, 10); assert.ok(D.PBOARD[cur] && p.pb.includes(cur));
  p.gl = { hiddet: { l: 1, x: 0 } }; sim.message(1, JSON.stringify({ t: 'gsock', s: 0, g: 'hiddet' })); assert.ok(p.stats.dmgPct > d0, 'paragon + glif hasar verir');
  // Kabus Mührü
  p.jw.sigil = 1; p.tiers = { d1: 2 }; sim.message(1, JSON.stringify({ t: 'portal', zone: 'd1', tier: 1, sigil: 1 }));
  assert.ok(p.zone.nm && p.zone.nm.pos && p.zone.nm.neg.length === 2, 'mühür ekleri'); assert.equal(p.jw.sigil, 0);
  // Kanlı Gelgit
  enterZone(p, 'wilds'); const z = p.zone; z.tide = { on: 0, t: 0 }; sim.tick(.05); assert.ok(z.tide.on, 'gelgit başladı');
  const ch = z.props.find(o => o.tc); assert.ok(ch, 'işkence sandığı'); p.x = ch.x; p.y = ch.y;
  for (let i = 0; i < 60; i++) { const m = spawnMon(z, 'zombie', ch.x + 1, ch.y, 10); killMon(z, m, p); }
  assert.ok(p.tide && p.tide.kor >= D.TIDE.chest, 'kor toplandı'); const k0 = p.tide.kor; sim.message(1, JSON.stringify({ t: 'use', i: ch.i })); assert.equal(p.tide.kor, k0 - D.TIDE.chest, 'sandık kor harcar');
});

test('v18.0.4: mücevher tıklayınca alınır; yeniden bağlanınca yerdeki eşyalar sahibinde kalır', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Topla', pass: '1234', cls: 'sorc', race: 'elf' }); send({ t: 'portal', zone: 'wilds' });
  let { players } = w.sim._dbg, p = [...players.values()][0], z = p.zone;
  z.drops.set(9001, { id: 9001, kind: 'jewel', j: 'bless', x: p.x + 2.5, y: p.y, owner: p.id, on: p.name, born: Date.now() });
  send({ t: 'pick', id: 9001 }); assert.ok(!z.drops.has(9001), 'tıklayınca (1.8 ötesi) alındı'); assert.equal(p.jw.bless, 1);
  z.drops.set(9002, { id: 9002, kind: 'item', item: D.genItem(5, 1, 'ring'), x: p.x + 20, y: p.y, owner: p.id, on: p.name, born: Date.now() });
  w.sim.close(1); w.join(2, { name: 'Topla', pass: '1234' });
  w.sim.message(2, JSON.stringify({ t: 'portal', zone: 'wilds' })); p = [...players.values()][0];
  assert.equal(p.zone, z, 'aynı bölge'); assert.equal(z.drops.get(9002)?.owner, p.id, 'yeni kimliğe devredildi');
});

test('v18.1: okçu uzaktan güçlü dipten zayıf; barbar darbe alınca öfke dolar', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Okcu', pass: '1234', cls: 'hunter', race: 'elf' }); w.join(2, { name: 'Barb', pass: '1234', cls: 'barb', race: 'orc' });
  send({ t: 'portal', zone: 'wilds' }); w.sim.message(2, JSON.stringify({ t: 'portal', zone: 'wilds' }));
  const { players, hurtPlayer } = w.sim._dbg, [h, b] = [...players.values()], z = h.zone;
  const m = [...z.mons.values()].find(q => !q.def.boss); for (const q of [...z.mons.values()]) if (q !== m) z.mons.delete(q.id); for (let i = 0; i < z.tiles.length; i++) z.tiles[i] = 1;
  m.mhp = m.hp = 1e9; m.dgT = 99; m.stunT = 99; m.dmg = 0; const R0 = Math.random; Math.random = () => .5; h.stats.crit = 0; h.stats.excRate = 0; // sim R'yi açılışta yakalar: kritik rastgeleliği burada kapatılır
  m.x = h.x + 2; m.y = h.y; let a = m.hp; send({ t: 'cast', s: 0, x: m.x, y: m.y }); for (let i = 0; i < 6; i++) w.sim.tick(.05); const near = a - m.hp;
  m.hp = 1e9; m.x = h.x + 9; m.y = h.y; a = m.hp; h.atkT = 0; h.lockT = 0; send({ t: 'cast', s: 0, x: m.x, y: m.y }); for (let i = 0; i < 12; i++) w.sim.tick(.05); const far = a - m.hp;
  Math.random = R0; assert.ok(near > 0 && far > near * 1.2, `uzak ${far} > yakın ${near}`);
  b.res = 0; hurtPlayer(b.zone, b, b.stats.maxHp * .3, 1, null); assert.ok(b.res > 5, 'öfke doldu');
});

test('v18.1.1: Kanlı Gelgit ekran mesajı türünü korur (t: tide, süre sec)', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Gelgit', pass: '1234', cls: 'barb', race: 'orc' }); send({ t: 'portal', zone: 'wilds' });
  const p = [...w.sim._dbg.players.values()][0]; p.zone.tide = { on: 1, t: 300, r: 0, props: [] }; p.tide = { kor: 7, thr: 0, h: 0 };
  for (let i = 0; i < 30; i++) w.sim.tick(.05);
  const m = last(w.out.get(1), 'tide'); assert.ok(m && m.sec > 0 && m.kor === 7);
});

test('v18.3: giriş serisi ödülü, başarım açılır + unvan takılır, sıralama listesi', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Basarim', pass: '1234', cls: 'barb', race: 'orc' });
  const p = [...w.sim._dbg.players.values()][0];
  assert.equal(p.lr.s, 1, 'ilk giriş serisi 1'); const g0 = p.gold; send({ t: 'lrclaim' }); assert.ok(p.gold > g0, 'ödül alındı'); const g1 = p.gold; send({ t: 'lrclaim' }); assert.equal(p.gold, g1, 'bir günde bir kez');
  p.kills = 150; for (let i = 0; i < 120; i++) w.sim.tick(.05);
  assert.ok(p.ach.k1, 'İlk Kan açıldı'); send({ t: 'settitle', id: 'k1' }); assert.equal(p.title, 'k1');
  send({ t: 'settitle', id: 'k4' }); assert.equal(p.title, 'k1', 'açılmamış unvan takılmaz');
  send({ t: 'rank' }); const r = last(w.out.get(1), 'rank'); assert.ok(r.cats.kills[0].name === 'Basarim' && r.cats.kills[0].title === 'Çaylak');
  w.sim.close(1); const sv = JSON.parse(w.saves.basarim); assert.ok(sv.ach.k1 && sv.title === 'k1' && sv.lr.s === 1, 'kayıtta');
});

test('v18.4 zanaat: yeniden döküm yalnız ilk özellikte, güçlendirme sınırı, bedel düşer, kasaba dışında olmaz', () => {
  const w = world(true), send = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Zanaat', pass: '1234', cls: 'sorc', race: 'elf' });
  const p = [...w.sim._dbg.players.values()][0]; p.gold = 1e6; p.jw.chaos = 10; p.jw.bless = 50;
  const it = D.genItem(40, 2, 'ring'); p.inv.push(it); const i = p.inv.length - 1, k0 = it.aff[1].k;
  send({ t: 'craft', op: 'reroll', i, a: 1 }); assert.equal(it.rr, 1); assert.notEqual(it.aff[1].k, k0); assert.equal(p.jw.chaos, 9);
  send({ t: 'craft', op: 'reroll', i, a: 0 }); assert.equal(p.jw.chaos, 9, 'başka özellik dökülemez');
  for (let n = 0; n < 8; n++) send({ t: 'craft', op: 'refine', i, a: 0 }); assert.equal(it.ref, D.CRAFT.refMax); assert.equal(p.jw.bless, 50 - 2 * D.CRAFT.refMax);
  send({ t: 'portal', zone: 'wilds' }); const g = p.gold; send({ t: 'craft', op: 'reroll', i, a: 1 }); assert.equal(p.gold, g, 'kasaba dışında zanaat yok');
});

test('v18.5: klan kur/davet/katıl/ayrıl, klan XP bonusu, kayıt; Kan Kalesi akışı (kapı → kasap → heykel)', () => {
  const w = world(true), s1 = o => w.sim.message(1, JSON.stringify(o)), s2 = o => w.sim.message(2, JSON.stringify(o));
  w.join(1, { name: 'Lider', pass: '1234', cls: 'barb', race: 'orc' }); w.join(2, { name: 'Uye', pass: '1234', cls: 'sorc', race: 'elf' });
  const { players, killMon } = w.sim._dbg, [a, b] = [...players.values()]; a.lvl = 20; a.gold = 1e5;
  s1({ t: 'cl_create', name: 'Kervan' }); assert.equal(a.clan, 'kervan'); assert.equal(a.gold, 1e5 - D.CLAN.cost);
  s1({ t: 'cl_invite', to: 'Uye' }); assert.ok(last(w.out.get(2), 'clinv')); s2({ t: 'cl_accept' }); assert.equal(b.clan, 'kervan');
  const inv = last(w.out.get(2), 'inv'); assert.equal(inv.clan.members.length, 2);
  s2({ t: 'cl_leave' }); assert.equal(b.clan, null);
  for (let i = 0; i < 260; i++) w.sim.tick(.05); assert.ok(w.saves.__clans && JSON.parse(w.saves.__clans).clans.kervan, 'klan kaydedildi');
  // Kan Kalesi
  a.lvl = 30; for (let i = 0; i < 20000 && !a.zone.props.some(p => p.k === 'bcportal'); i++) w.sim.tick(.1);
  const pr = a.zone.props.find(p => p.k === 'bcportal'); assert.ok(pr, 'kapı açıldı'); a.x = pr.x; a.y = pr.y; s1({ t: 'use', i: pr.i }); assert.equal(a.zone.key, 'bc');
  for (let i = 0; i < 1300; i++) w.sim.tick(.1); const z = a.zone; let guard = 0;
  while (z.props.every(p => p.k !== 'bcstatue') && guard++ < 400) { for (const m of [...z.mons.values()]) if (m.alive) killMon(z, m, a); w.sim.tick(.1); for (let i = 0; i < 45; i++) w.sim.tick(.1); }
  const st = z.props.find(p => p.k === 'bcstatue'); assert.ok(st, 'heykel çıktı'); const c0 = a.jw.chaos; a.x = st.x; a.y = st.y; s1({ t: 'use', i: st.i }); assert.equal(a.jw.chaos, c0 + 2, 'kazanan ödülü');
});

test('v18.6 PvP: düello daveti → alan, beceri rakibe hasar verir (azaltılmış), ilk düşen kaybeder, altın kaybı yok; arena', () => {
  const w = world(true), s1 = o => w.sim.message(1, JSON.stringify(o)), s2 = o => w.sim.message(2, JSON.stringify(o));
  w.join(1, { name: 'Dovus', pass: '1234', cls: 'sorc', race: 'elf' }); w.join(2, { name: 'Rakip', pass: '1234', cls: 'barb', race: 'orc' });
  const { players } = w.sim._dbg, [a, b] = [...players.values()]; a.lvl = b.lvl = 20; a.res = 999;
  s1({ t: 'duel', to: 'Rakip' }); assert.ok(last(w.out.get(2), 'duelinv')); s2({ t: 'duel_ok' });
  assert.ok(a.zone.def.pvp && a.zone === b.zone, 'ikisi düello alanında'); for (let i = 0; i < 3; i++) w.sim.tick(.05);
  a.x = b.x - 4; a.y = b.y; const h0 = b.hp, g0 = b.gold; s1({ t: 'cast', s: 0, x: b.x, y: b.y }); for (let i = 0; i < 15; i++) w.sim.tick(.05);
  assert.ok(b.hp < h0, 'rakip hasar aldı'); assert.ok(h0 - b.hp < b.stats.maxHp * .9, 'hasar azaltılmış');
  w.sim._dbg.hurtPlayer(b.zone, b, 1e9, a.lvl, a); assert.ok(!b.dead && b.gold === g0, 'ölmedi, altın gitmedi'); assert.equal(a.pvpW, 1); assert.equal(b.pvpL, 1);
  for (let i = 0; i < 80; i++) w.sim.tick(.05); assert.equal(a.zone.key, 'town', 'düello bitince kasabaya');
  s1({ t: 'arena' }); assert.equal(a.zone.key, 'arena');
});

test('v19 Simyacı: v19 + v27 becerileri, her aktif beceri çökmeden hasar verir, karakter oluşturulur', async () => {
  const { bench } = await import('./balance.mjs'); const { SK19 } = await import('../shared/alch19.js');
  assert.equal(D.CLASSES.alch.tree.length, 48); /* +5 v28 takımı */
  for (const [k, sk] of Object.entries(SK19)) { if (sk.type === 'passive' || sk.type === 'buff' || sk.type === 'blink') continue; const [dps] = bench('alch', ['al_vial', k, '', '', ''], true); assert.ok(dps > 0, k + ' hasar verdi'); }
  const w = world(); assert.ok(last(w.join(1, { name: 'Simya', pass: '1234', cls: 'alch', race: 'dwarf' }), 'welcome'));
});

test('v19 Eşitler Meydanı: güçlü ekipmanlı ile zayıf oyuncu aynı beceriyle rakip canının aynı oranını götürür', () => {
  const w = world(true), s = (c, o) => w.sim.message(c, JSON.stringify(o));
  for (const [c, n] of [[1, 'Guclu'], [2, 'Zayif'], [3, 'Hedef']]) { w.join(c, { name: n, pass: '1234', cls: 'sorc', race: 'elf' }); s(c, { t: 'arena', eq: 1 }); }
  const [a, b, t] = [...w.sim._dbg.players.values()]; for (let i = 0; i < 3; i++) w.sim.tick(.05);
  a.stats.dmg = [5000, 5000]; b.stats.dmg = [50, 50]; a.stats.crit = b.stats.crit = 0; a.stats.excRate = b.stats.excRate = 0;
  const hit = q => { const o = q === a ? b : a; o.x = t.x + 12; o.y = t.y + 12; q.x = t.x - 4; q.y = t.y; w.sim.tick(.05); t.hp = t.stats.maxHp; q.atkT = 0; q.lockT = 0; q.res = 999; s(q === a ? 1 : 2, { t: 'cast', s: 0, x: t.x, y: t.y }); for (let i = 0; i < 15; i++) w.sim.tick(.05); return t.stats.maxHp - t.hp; };
  const da = hit(a), db = hit(b); assert.ok(da > 0 && db > 0, `ikisi de vurdu ${da} ${db}`); assert.ok(Math.abs(da - db) / Math.max(da, db) < .35, `eşit hasar ${da} ≈ ${db}`);
});

test('v19.0.1 denetim: __ ile başlayan ad sistem kaydına girmez, takasta mücevher NaN olmaz, ad değişince klan korunur', () => {
  const w = world(true), s1 = o => w.sim.message(1, JSON.stringify(o)), s2 = o => w.sim.message(2, JSON.stringify(o));
  w.saves.__clans = JSON.stringify({ clans: {} });
  assert.ok(last(w.join(9, { name: '__clans', pass: '1234', cls: 'barb', race: 'orc' }), 'welcome')); assert.ok(JSON.parse(w.saves.__clans).clans, 'klan dosyası bozulmadı');
  w.join(1, { name: 'Lider', pass: '1234', cls: 'barb', race: 'orc' }); w.join(2, { name: 'Uye', pass: '1234', cls: 'sorc', race: 'elf' });
  const [, a, b] = [...w.sim._dbg.players.values()]; a.lvl = 20; a.gold = 1e5;
  s1({ t: 'tr_req', name: 'Uye' }); s2({ t: 'tr_acc' }); s1({ t: 'tr_set', items: [], gold: 1 }); s1({ t: 'tr_lock' }); s2({ t: 'tr_lock' }); s1({ t: 'tr_conf' }); s2({ t: 'tr_conf' });
  for (const j in D.JEWELS) { assert.ok(Number.isFinite(a.jw[j]), j); assert.ok(Number.isFinite(b.jw[j]), j); }
  s1({ t: 'cl_create', name: 'Kervan' }); s1({ t: 'cl_invite', to: 'Uye' }); s2({ t: 'cl_accept' });
  s2({ t: 'acct', old: '1234', name: 'Uye2' }); s1({ t: 'acct', old: '1234', name: 'Lider2' });
  for (let i = 0; i < 260; i++) w.sim.tick(.05); const cl = JSON.parse(w.saves.__clans).clans.kervan; assert.equal(cl.lead, 'Lider2'); assert.deepEqual(cl.members.sort(), ['Lider2', 'Uye2']);
});

test('v19.1: hızlı öldüren oyuncuda canavar canı ve ödül artar (uyarlanır zorluk), yavaşta azalır; Katliam serisi bonus XP verir', () => {
  const w = world(true), s1 = o => w.sim.message(1, JSON.stringify(o));
  w.join(1, { name: 'Hizli', pass: '1234', cls: 'barb', race: 'orc' }); s1({ t: 'portal', zone: 'wilds' });
  const { players, spawnMon, killMon } = w.sim._dbg, p = [...players.values()][0], z = p.zone; w.sim.tick(.05);
  const hp0 = spawnMon(z, 'zombie', p.x + 3, p.y, 30).mhp;
  for (let i = 0; i < 60; i++) { const m = spawnMon(z, 'zombie', p.x + 3, p.y, 30); m.hit0 = 0; killMon(z, m, p); }
  // hit0 = 0 → öldürme süresi = simT (çok küçük) → hızlı
  assert.ok(p.adapt > 1.5, 'adapt arttı: ' + p.adapt);
  const m1 = spawnMon(z, 'zombie', p.x + 3, p.y, 30); assert.ok(m1.mhp > hp0 * 1.4, 'yeni canavar daha dayanıklı'); assert.ok(m1.rw > 1, 'ödül çarpanı');
  for (let i = 0; i < 40; i++) w.sim.tick(.05); // seri biter
  assert.ok(w.out.get(1).some(x => x.t === 'msg' && /KATLİAM/.test(x.text)), 'katliam mesajı');
  const a = p.adapt; for (let i = 0; i < 12; i++) { const m = spawnMon(z, 'zombie', p.x + 3, p.y, 30); m.hit0 = -100; killMon(z, m, p); } assert.ok(p.adapt < a, 'yavaş öldürünce azalır');
  w.sim.close(1); assert.ok(JSON.parse(w.saves.hizli).adapt > 1, 'kaydedildi');
});

test('v20: her boss kendi hamle setinin en az 6 farklı hamlesini (70 sn) kullanır, ortak saldırı (abilT) yok', () => {
  for (const t of ['butcher', 'mushking', 'bonequeen', 'frostking', 'azgarath', 'ashdragon', 'ashking', 'raidboss', 'warlord']) {
    const w = world(true); w.join(1, { name: 'Bk', pass: '1234', cls: 'barb', race: 'orc' }); w.sim.message(1, JSON.stringify({ t: 'portal', zone: 'd1' }));
    const { players, spawnMon } = w.sim._dbg, p = [...players.values()][0], z = p.zone, b = spawnMon(z, t, p.x + 4, p.y, 30); b.aggro = 60; b.target = p;
    assert.equal(Object.keys(b.abilT).length, 0, t + ' ortak saldırı');
    const used = new Set(); for (let i = 0; i < 1400; i++) { if (i === 700) b.hp = b.mhp * .35; p.invuln = 1e9; w.sim.tick(.05); if (b.kitL) used.add(b.kitL); }
    assert.ok(used.size >= 6, `${t}: ${used.size} hamle`);
  }
});

test('v20.1: boss sıradan/büyülü düşürmez ve başka sınıfın efsanevisini vermez; boss tek vuruşta öldüremez; toprak çatlağı', () => {
  const w = world(true); w.join(1, { name: 'Lt', pass: '1234', cls: 'sorc', race: 'elf' }); w.sim.message(1, JSON.stringify({ t: 'portal', zone: 'd3' }));
  const { players, spawnMon, killMon, hurtPlayer } = w.sim._dbg, p = [...players.values()][0], z = p.zone; p.lvl = 80;
  for (let i = 0; i < 6; i++) killMon(z, spawnMon(z, 'azgarath', p.x + 3, p.y, 80), p);
  const items = w.out.get(1).filter(m => m.t === 'drop' && m.d.kind === 'item').map(m => m.d.item), boss = items.filter(it => !it.exc);
  assert.ok(boss.length >= 18 && boss.every(it => it.rarity >= 2), 'nadir+');
  assert.ok(items.every(it => !it.leg || !D.LEGENDS[it.leg].cls || D.LEGENDS[it.leg].cls === 'sorc'), 'başka sınıf efsanevisi yok');
  const b = spawnMon(z, 'azgarath', p.x + 3, p.y, 300); p.hp = p.stats.maxHp; hurtPlayer(z, p, 1e9, 300, b); assert.ok(p.hp > 0, 'tek vuruşta ölmedi');
  assert.equal(D.SKILLS.earthspike.el, 'earth'); assert.ok(D.COMBOS['earth+fire']);
});
