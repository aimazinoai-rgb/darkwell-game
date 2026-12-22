// v25 yerleşimler: köyler ulaşılabilir, baskın kazanılır/kaybedilir, her yan görev türü biter
import test from 'node:test'; import assert from 'node:assert/strict';
import { createSim } from '../server/sim.js'; import * as D from '../shared/data.js'; import { genDungeon } from '../server/mapgen.js';
const mk = () => { const out = [], sim = createSim({ debug: true, send: (c, s) => out.push(JSON.parse(s)), close() { }, save() { }, load: () => null, log() { }, list: () => [] }); sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'Vil', pass: '1234', cls: 'barb', race: 'human' }));
  const p = [...sim._dbg.players.values()][0]; sim._dbg.enterZone(p, 'wilds'); p.lvl = 40; sim._dbg.recalc(p); const z = p.zone; return { out, sim, p, z, run(s, x, y) { for (let i = 0; i < s / .05; i++) { p.dead = false; p.hp = p.stats.maxHp; if (x != null) { p.x = x; p.y = y; } sim.tick(.05); } } }; };
const reach = z => { const seen = new Uint8Array(z.w * z.h), q = [((z.spawn.y / 2) | 0) * z.w + ((z.spawn.x / 2) | 0)]; seen[q[0]] = 1; while (q.length) { const i = q.pop(); for (const d of [1, -1, z.w, -z.w]) { const j = i + d; if (j < 0 || j >= seen.length || seen[j]) continue; if (z.tiles[j] === 1 || z.tiles[j] === 2) { seen[j] = 1; q.push(j); } } } return seen; };
test('köyler ve görev nesneleri başlangıçtan yürünerek ulaşılır', () => { for (let k = 0; k < 25; k++) { const { z } = mk(), s = reach(z), at = o => s[((o.y / 2) | 0) * z.w + ((o.x / 2) | 0)];
  assert.equal(z.vil.length, 6); for (const o of z.props) if (o.k === 'qobj' || o.sq != null || (o.k === 'npc_vendor' && o.v != null) || o.k === 'waypoint' || o.k === 'board' || o.k === 'note' || o.k === 'campfire') assert.ok(at(o), `${o.k} ${o.name || ''} ulaşılamıyor`); } });
test('kasaba: bütün kişiler ve ışınlanma taşı ulaşılır', () => { const { sim, p } = mk(); sim._dbg.enterZone(p, 'town'); const z = p.zone, s = reach(z); for (const o of z.props) if (o.k.startsWith('npc_') || o.k === 'waypoint' || o.k === 'chaosmachine') { let ok = 0; for (const [dx, dy] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) ok ||= s[(((o.y + dy) / 2) | 0) * z.w + (((o.x + dx) / 2) | 0)]; assert.ok(ok, o.k); } });
test('köy baskını: savunulunca görev biter, terk edilince köy yanar ve söner', () => {
  const q = D.SIDEQ.find(q => q.obj.k === 'defend'); { const { sim, p, z, run } = mk(), V = z.vil[q.r]; p.wx.side[q.id] = { s: 1, p: 0 }; run(9, V.x + 3, V.y + 3); assert.ok(z.vraid); for (let i = 0; i < 90 && z.vraid; i++) { run(1, V.x + 3, V.y + 3); for (const m of [...z.mons.values()]) if (m.vr && m.alive) sim._dbg.killMon(z, m, p); } assert.ok(!z.vraid); assert.equal(p.wx.side[q.id].s, 2); assert.ok(!(V.burn > 0)); }
  { const { p, z, run } = mk(), V = z.vil[q.r]; p.wx.side[q.id] = { s: 1, p: 0 }; run(9, V.x + 3, V.y + 3); assert.ok(z.vraid); for (let i = 0; i < 300 && z.vraid; i++) run(1, z.spawn.x, z.spawn.y); assert.ok(V.burn > 0, 'köy yanmalı'); run(200, z.spawn.x, z.spawn.y); assert.ok(!(V.burn > 0), 'yangın sönmeli'); } });
test('köy durumu görevlerle ilerler ve kalıcı güç verir', () => { const w = { side: {}, disc: [], camps: [] }, r = 0, L = D.SIDEQ.filter(q => q.r === r), a = D.vilStage(w, r, D.SIDEQ); assert.equal(a, 0); for (const q of L) w.side[q.id] = { s: 3, c: 'a' }; w.camps[r] = 1; assert.equal(D.vilStage(w, r, D.SIDEQ), 3); });
test('ilan tahtası: her sözleşme türü alınır, ilerler, bir kez ödenir; gün içinde aynı kalır', () => {
  const N = t => D.MONSTERS[t].name, day = D.btyDay(), kinds = new Set(); for (let d = 0; d < 40; d++) for (let r = 0; r < 6; r++) for (let i = 0; i < 5; i++) { const a = D.btyOf(r, i, d, D.REGIONS[r], N); assert.deepEqual(a, D.btyOf(r, i, d, D.REGIONS[r], N)); assert.ok(a.t && a.st && a.rw && a.n > 0 && D.MONSTERS[a.mt], JSON.stringify(a)); assert.ok(!/undefined/.test(a.t + a.st)); kinds.add(a.k); } assert.equal(kinds.size, 5);
  const { sim, p, z, run } = mk(), r = 0, V = z.vil[r], say = m => sim.message(1, JSON.stringify(m)); run(.1, V.x + 3, V.y + 3); const g0 = p.gold;
  for (let i = 0; i < 4; i++) { p.x = V.x + 3; p.y = V.y + 3; say({ t: 'bty', r, i }); const b = p.wx.bt; assert.ok(b.a, 'alınmadı ' + i); const a = b.a, sp = z.def && [...z.mons.values()].find(m => m.camp === r);
    if (a.k === 'camp') { for (const m of [...z.mons.values()].filter(m => m.camp === r)) { p.x = m.x; p.y = m.y; sim._dbg.killMon(z, m, p); } }
    else for (let k = 0; k < 400 && b.a === a; k++) { const m = a.k === 'hunt' ? z.mons.get(p.btM) : [...z.mons.values()].find(m => m.alive && !m.vr && (a.k !== 'elite' || m.elite) && (a.k === 'elite' || m.type === a.mt)); if (!m) { run(1, V.x + 3, V.y + 3); continue; } p.x = m.x; p.y = m.y; sim._dbg.killMon(z, m, p); }
    assert.equal(b.a, null, `${a.k} bitmedi ${b.p}/${a.n}`); assert.ok(b.ok.includes(a.id)); p.x = V.x + 3; p.y = V.y + 3; say({ t: 'bty', r, i }); assert.equal(b.a, null, 'biten sözleşme yeniden alınamaz'); }
  assert.ok(p.gold > g0); assert.equal(p.wx.bt.tr[r], 4);
});

test('zindan: her bölgede boss odası dahil bütün zemin yürünerek ulaşılır', () => {
  for (const [k, def] of Object.entries(D.ZONES)) if (def.type === 'dungeon' && !def.arena) for (let n = 0; n < 12; n++) {
    const m = genDungeon(def), W = m.w, s = new Uint8Array(m.tiles.length), q = [(m.spawn.y / 2 | 0) * W + (m.spawn.x / 2 | 0)], ok = t => t === 1 || t === 2; s[q[0]] = 1;
    while (q.length) { const c = q.pop(); for (const d of [1, -1, W, -W]) if (!s[c + d] && ok(m.tiles[c + d])) { s[c + d] = 1; q.push(c + d); } }
    let miss = 0; m.tiles.forEach((t, i) => { if (ok(t) && !s[i]) miss++; }); assert.equal(miss, 0, k + ' ulaşılamayan karo: ' + miss);
  }
});
