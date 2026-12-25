// KÜL DİYARI — oyun simülasyonu (Node ve Android ortak)
import * as D from '../shared/data.js'; import { createDenetci } from './denetci.js';
import { gorvan, open as gorvanOpen, yanki as gvYanki, ders as gvDers, DERS } from './gorvan.js'; import { hrimvald, clear as hrClear } from './hrimvald.js'; import { ysolde } from './ysolde.js'; import { azgarath } from './azgarath.js'; import { vorthax } from './vorthax.js'; import { moragh } from './moragh.js'; import { warlord } from './warlord.js'; import { malgor } from './malgor.js'; import { mantar, cut as mkCut, sprout as mkSprout } from './mantar.js';
import { wits, witsDie, witsHit } from './wits.js';
import { ugOl, ugTik } from './ugultu30.js';
import { companion, compTick, bond, petOf } from './companion.js';
import { smash as smashTable, genMahzen, populateMahzen, mahzenTick, tipKazan } from './mahzen.js';
import { genArena, genTown, genWilds, genDungeon, WALK } from './mapgen.js';
import { SCENES, WILD_SC, placeScene } from '../shared/scenes25.js';
import { BossMind, Habit, packOrders, ctxOf } from './ai.js';
import { MOVES, PAT, EXTRA, draw as drawMoves, cast as castMove, inShape } from './moves25.js';
import * as LP from './legs25.js';
import * as FT from './fate.js'; import * as DZ from './dizilim.js';
import * as V27 from './cast27.js'; import * as K28 from './kit28.js'; import { zincir as zincir31 } from './kit28x.js'; import { ZN31 } from '../shared/zincir31.js'; import * as GL from './gol28.js';
import * as FO from './forms27.js';
import { passHash } from '../shared/sha256.js';
const { TILE, TICK, CLASSES, RACES, SKILLS, MONSTERS, ZONES, SLOTS } = D;

// env: { send(conn, str), close(conn), save(key, str), load(key), list() -> [str], log(str) }
export function createSim(env) { const DN = createDenetci(env, D.VERSION); /* v29: sunucunun içinden denetim */
// ---------------- Dünya ----------------
let EID = 1;
const zones = new Map();           // key -> Zone
const players = new Map();         // id -> player
const R = Math.random, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function getZone(key, creator) {
  if (zones.has(key)) return zones.get(key);
  const [zid, tierS, flS] = key.split(':'), tier = +tierS || 0; let def = ZONES[zid];
  const floor = !def.rift && !def.single && def.type === 'dungeon' && !def.arena ? Math.max(0, Math.min(D.FLOORS - 1, +flS || 0)) : 0;
  if (floor < D.FLOORS - 1 && !def.rift && !def.single && def.type === 'dungeon' && !def.arena) def = { ...def, boss: null, w: def.w - 6 + floor * 4, h: def.h - 6 + floor * 4 }; // ara katlar: boss yok, merdiven var
  if (def.rift) { const th = (R() * 6) | 0, pool = [...def.pool].sort(() => R() - .5).slice(0, 6); def = { ...def, theme: th, pool, music: th === 2 || th === 5 ? 'hell' : 'dungeon' }; }
  const m = def.type === 'town' ? genTown(def) : def.type === 'wilds' ? genWilds(def) : def.arena ? genArena(def) : def.hand && !def.rift ? genMahzen(floor) : genDungeon(def);
  const z = { key, zid, def, tier, floor, w: m.w, h: m.h, tiles: m.tiles, props: m.props, spawn: m.spawn, rooms: m.rooms, bossRoom: m.bossRoom,
    mons: new Map(), projs: [], areas: [], drops: new Map(), players: new Set(), fx: [], flow: new Uint16Array(m.w * m.h), flowT: 0,
    spawnT: 0, emptyT: 0, event: null, eventT: 70 + R() * 40, eventN: 0, opened: new Set(), bossDead: false };
  let bs = ''; for (let i = 0; i < z.tiles.length; i++) bs += String.fromCharCode(z.tiles[i]); z.tilesStr = btoa(bs);
  zones.set(key, z); if (m.scenes) z.scenes = m.scenes;
  if (m.gol) GL.fixed(z, addProp, m.gol);
  if (m.hand) populateMahzen(MZ, z, creator); else if (def.rift) populateRift(z, creator); else if (def.type === 'dungeon' && !def.arena) populateDungeon(z, creator);
  if (def.raid) { const lv = Math.max(def.minLvl, creator ? creator.lvl : def.minLvl) + 2, b = spawnMon(z, def.boss, z.spawn.x, z.spawn.y - 14, lv); b.noRespawn = 1; z.raidLv = lv; z.bossRoom = z.rooms[0]; } // v15 haftalık boss
  if (def.type === 'wilds') { setupWilds(z); for (let i = 0; i < 90; i++) { const pt = randomFloor(z, [z.spawn], 14); if (pt) spawnPack(z, pt.x, pt.y, wildsLevel(z, pt.x, pt.y)); } }
  return z;
}

const blockedAt = (z, x, y) => { const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE); if (tx < 0 || ty < 0 || tx >= z.w || ty >= z.h) return true; return !WALK(z.tiles[ty * z.w + tx]); };
const projBlocked = (z, x, y) => { const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE); if (tx < 0 || ty < 0 || tx >= z.w || ty >= z.h) return true; const t = z.tiles[ty * z.w + tx]; return t === 0 || t === 4 || t === 6; };
function canStand(z, x, y, r = .4) { return !blockedAt(z, x - r, y - r) && !blockedAt(z, x + r, y - r) && !blockedAt(z, x - r, y + r) && !blockedAt(z, x + r, y + r); }
/** v25 fizik: itilen canavar duvara çarparsa hasar + sersemleme, başka canavara çarparsa onu da savurur (domino) */
function wallSlam(z, m, C, cx, cy, dt) {
  const v = Math.hypot(C.vx, C.vy); if (v < 5) return false;
  if (Math.hypot(m.x - cx, m.y - cy) < v * dt * .45) { const p = C.by, a = Math.atan2(C.vy, C.vx); m.charge = null; if (!m.elite) m.stunT = Math.max(m.stunT, .8); fx(z, { k: 'slam', id: m.id, x: m.x, y: m.y, a }); if (p.zone === z && !p.dead) hitMon(z, p, m, .45, { color: 0xd8c8a0 }, { noProc: 1 }); return true; }
  for (const o of z.mons.values()) if (o !== m && o.alive && !o.charge && !o.def.boss && !o.pvp && !C.hit.has(o) && dist(o, m) < ((o.size || 1) + (m.size || 1)) * .45) { C.hit.add(o); const a = Math.atan2(o.y - m.y, o.x - m.x); o.charge = { vx: Math.cos(a) * v * .6, vy: Math.sin(a) * v * .6, t: Math.min(.12, C.t + .04), hit: new Set([m, ...C.hit]), soft: 1, by: C.by }; C.vx *= .6; C.vy *= .6; }
  return false;
}
/** v25: beceriler ve patlamalar çevredeki kapları kırar; barut fıçısı patlar ve zincirleme yayılır */
function breakNear(z, p, x, y, r) { if (z.urns === undefined) z.urns = z.props.filter(o => o.k === 'urn'); if (!z.urns.length) return; for (const o of z.urns.slice()) if (Math.hypot(o.x - x, o.y - y) < r + .5) openUrn(z, p, o); }
/** v31: savrulan beden çarptığı küpü/fıçıyı ve Mahzen masasını kırar (barut patlar) */
function savrukKir(z, m, C) { const v = Math.hypot(C.vx, C.vy); if (v < 5) return; const x = m.x + C.vx / v * .7, y = m.y + C.vy / v * .7; breakNear(z, C.by, x, y, .35 + (m.size || 1) * .3); if (z.masa === undefined) z.masa = z.props.filter(o => o.br); if (!z.masa.length) return; const kr = Math.floor((m.y + C.vy / v * 1.1) / TILE) * z.w + Math.floor((m.x + C.vx / v * 1.1) / TILE); for (const o of z.masa) if (!z.opened.has(o.i) && o.br.includes(kr)) { smashTable(MZ, z, o); C.vx *= .5; C.vy *= .5; } }
function openUrn(z, p, pr) {
  if (z.opened.has(pr.i)) return; z.opened.add(pr.i); if (z.urns) z.urns = z.urns.filter(o => o !== pr); fx(z, { k: 'break', i: pr.i, x: pr.x, y: pr.y, keg: pr.keg }); const lv = zoneLevel(z), r = R();
  if (pr.keg) { later(.12, () => { fx(z, { k: 'boom', x: pr.x, y: pr.y, r: 3.6, c: 0xff6a20, shake: 1, el: 'fire' }); for (const m of [...z.mons.values()]) if (m.alive && !m.pvp && dist(m, pr) < 3.8) { if (!m.def.boss) { const a = Math.atan2(m.y - pr.y, m.x - pr.x); m.charge = { vx: Math.cos(a) * 11, vy: Math.sin(a) * 11, t: .2, hit: new Set(), soft: 1, by: p }; } hitMon(z, p, m, 2.6, { color: 0xff6a20 }, { noProc: 1 }); } for (const q of z.players) if (!q.dead && dist(q, pr) < 2.6) q.hp = Math.max(1, q.hp - q.stats.maxHp * .08); breakNear(z, p, pr.x, pr.y, 3.6); }); return; }
  if (r < .4) addDrop(z, p, { kind: 'gold', amt: Math.round((8 + lv * 4) * (1 + z.tier * .3) * (1 + p.stats.goldFind / 100)), x: pr.x, y: pr.y });
  else if (r < .5) addDrop(z, p, { kind: 'orb', x: pr.x, y: pr.y }); else if (r < .56) addDrop(z, p, { kind: 'item', item: D.genItem(lv, D.rollRarity(p.stats.magicFind, z.tier), null, p.cls), x: pr.x, y: pr.y }); else if (r < .57) addDrop(z, p, { kind: 'jewel', j: D.pick(['bless', 'soul', 'chaos']), x: pr.x, y: pr.y });
}
function moveEnt(z, e, dx, dy, r = .4) {
  if (canStand(z, e.x + dx, e.y, r)) e.x += dx;
  if (canStand(z, e.x, e.y + dy, r)) e.y += dy;
}
function los(z, a, b) {
  const d = dist(a, b), n = Math.ceil(d / .7);
  for (let i = 1; i < n; i++) { const t = i / n; if (projBlocked(z, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false; }
  return true;
}
function randomFloor(z, far = [], minD = 0) {
  for (let k = 0; k < 300; k++) {
    const tx = (R() * z.w) | 0, ty = (R() * z.h) | 0;
    if (!WALK(z.tiles[ty * z.w + tx])) continue;
    const p = { x: tx * TILE + 1, y: ty * TILE + 1 };
    if (far.every(f => dist(f, p) >= minD)) return p;
  }
  return null;
}
const fx = (z, o) => z.fx.push(o);
const msgZone = (z, text, c) => { for (const p of z.players) send(p, { t: 'msg', text, c }); };
const msgAll = (text, c) => { for (const p of players.values()) send(p, { t: 'msg', text, c }); };
function send(p, o) { env.send(p.conn, typeof o === 'string' ? o : JSON.stringify(o)); }

// ---------------- Canavarlar ----------------
/** MU tarzı bölge seviyesi: Ovalar'da kasabadan uzaklaştıkça canavar seviyesi artar (≈1 … 70) */
function wildsLevel(z, x, y) { const d = Math.hypot(x - z.spawn.x, y - z.spawn.y) / TILE; let L = Math.max(1, Math.min(40, Math.round(1 + d * .6)));
  // v11.1 seviye eşitleme (Diablo Immortal gibi): yakındaki en düşük seviyeli oyuncunun en fazla 3 üstü — Sv1 çocuk ovada Sv8 canavarla karşılaşmasın
  let mn = 1e9; for (const p of z.players) if (!p.dead && Math.hypot(p.x - x, p.y - y) < 60) mn = Math.min(mn, p.lvl); if (mn < 1e9) L = Math.min(L, mn + (mn < 10 ? 1 : 3)); return L; } // v10: kapı ağzı Sv3-5, en uç ~35 (eskiden kapıda Sv11)
// v10.3: zindan örneği partiye ya da tek oyuncuya özel (eskiden herkes ilk açanın seviyesindeki tek örneğe giriyordu → çocuklar Sv105 zindanda ölüyordu)
const instOf = p => p.party ? 'p' + p.party : 'u' + p.id;
// parti arkadaşı aynı zindandaysa onun örneğine gir (katı da onunki); yoksa yeni örnek
function dungeonKey(p, zid, tier) { const pt = p.party && parties.get(p.party); if (pt) for (const id of pt.members) { const q = players.get(id); if (q && q !== p && q.zone && q.zone.zid === zid && q.zone.tier === tier && !q.zone.def.rift) return q.zone.key; } return `${zid}:${tier}:0:${instOf(p)}`; }
function zoneLevel(z) {
  let mx = 1; for (const p of z.players) mx = Math.max(mx, p.lvl);
  // v14 (Diablo Immortal eleştirisi: hikâye ortasında zorunlu kasma yok): Normal kademede zindan oyuncunun en fazla 2 seviye üstünde; kabus kademeleri asıl seviyede
  if (z.def.type === 'dungeon') mx = (z.tier || z.key.startsWith('rift') ? Math.max(mx, z.def.minLvl) : Math.max(mx, Math.min(z.def.minLvl, mx + 2))) + z.tier * 2;
  return z.lvlLock || mx;
}
// v19.1 uyarlanır zorluk: her oyuncunun sıradan canavarı öldürme süresi (ilk vuruş → ölüm) ölçülür. Hedef D.ADAPT.lo–hi sn;
// çok hızlıysa p.adapt artar (can ×, hasar ×^.3), yavaşsa azalır. Bölgede en düşük adapt geçerli (zayıf arkadaş ezilmesin). Ödül (XP/altın) ×(1+(a-1)·.4).
function massacreEnd(p) { const n = p.ms || 0, M = D.MASSACRE; if (n >= M.min) { const b = Math.round(p.msXp * Math.min(M.cap, n * M.per) * (p.stats?.fate?.chain ? 2 : 1)); giveXp(p, b); send(p, { t: 'msg', text: `⚔ KATLİAM ×${n}!  +${b.toLocaleString('tr-TR')} XP`, c: n >= 30 ? '#ff5030' : '#ffb040', big: n >= 20 ? 1 : 0 }); send(p, { t: 'sfx', n: n >= 30 ? 'legend' : 'rare' }); if (n > (p.msBest || 0)) p.msBest = n; } p.ms = 0; p.msXp = 0; }
let simT = 0; // oyun saati (sn): öldürme süresi ölçümü (test ve donmalardan bağımsız)
function zoneAdapt(z) { if (z.def.safe || z.def.pvp || z.lvlLock) return 1; let a = Infinity; for (const p of z.players) a = Math.min(a, p.adapt || 1); return a === Infinity ? 1 : a; }
function adaptKill(m, p) {
  if (!p || !p.stats || m.elite || m.def.boss || m.hit0 == null) return; const t = simT - m.hit0, A = D.ADAPT;
  p.ttk = p.ttk == null ? t : p.ttk * .85 + t * .15; p.adN = (p.adN || 0) + 1; if (p.adN < A.every) return; p.adN = 0;
  const a = p.adapt || 1; p.adapt = +Math.max(p.lvl < 30 ? A.min : 1, Math.min(A.max, p.ttk < A.lo ? a * A.step : p.ttk > A.hi ? a / A.step : a)).toFixed(3);
}
function spawnMon(z, type, x, y, lvl, elite = 0, affixes = [], extra = {}) {
  const def = MONSTERS[type], sc = D.monsterLevelScale(lvl), np = Math.max(1, z.players.size);
  let hp = def.hp * sc.hp * Math.pow(1.17, z.tier) * (1 + (np - 1) * .45), dmg = def.dmg * sc.dmg * 1.3 * Math.pow(1.07, z.tier), speed = def.speed, size = def.size, cd = def.cd;
  if (z.nm && z.nm.elite && !elite && !def.boss && R() < z.nm.elite) elite = 1;
  if (elite === 1) { hp *= 4.5; dmg *= 1.5; } else if (elite === 2) { hp *= 7; dmg *= 1.7; size *= 1.15; }
  // denge v9: Sv85 tam donanımlı oyuncu → sıradan canavar ~3 sn (temel vuruş), boss ~80-100 sn (yeteneklerle, tek başına)
  // v9.6 orta zorluk: normal herkes için keyifli; kabus kademeleri (×1,22 can, ×1,10 hasar) zorluğu geri getirir
  hp *= 2.2; dmg *= 1.4;
  if (lvl < 15) { const e = D.EASE(lvl); hp *= e; dmg *= e; } // v25 oyun zevki: açılış akıcı; Sv15'te bugünkü zorluk
  if (def.boss) { hp *= 6; dmg *= 1.3; }
  let bk = 1; if (def.boss) { bk = D.BOSS_BIG * Math.pow(1.07, z.tier) * (lvl < 15 ? Math.sqrt(D.EASE(lvl)) : 1); const N = !z.tier && D.BOSS_N[type]; if (N) { hp *= N[0]; dmg *= N[1]; bk *= N[1]; } } // v28 ölçülmüş normal kademe eğrisi (test/bossduel.mjs)
  if (z.nm) { hp *= z.nm.hp || 1; dmg *= z.nm.dmg || 1; speed *= z.nm.spd || 1; } // v18 Kabus Mührü
  const ad = zoneAdapt(z); if (ad > 1) { hp *= def.boss ? Math.sqrt(ad) : ad; dmg *= Math.pow(ad, .3); } else if (ad < 1) { hp *= ad; dmg *= ad; } // v19.1 uyarlanır zorluk (bkz. adaptKill)
  if (affixes.includes('fast')) { speed *= 1.45; cd *= .75; }
  if (affixes.includes('giant')) { hp *= 1.6; size *= 1.4; dmg *= 1.2; }
  const m = { id: EID++, type, def, lvl, x, y, home: { x, y }, hp, mhp: hp, dmg, speed, size, cd, elite: def.boss ? 3 : elite, aff: affixes,
    atkT: R() * 1.5, wind: 0, face: R() * 6.28, target: null, aggro: z.def.type === 'wilds' ? 11 : 13, slowT: 0, slowP: 0, stunT: 0, dots: [], abilT: {}, affT: 3 + R() * 3,
    shieldT: 0, alive: true, enrage: false, prey: !!def.prey, hitrun: !!def.hitrun, rw: 1 + Math.max(0, ad - 1) * .4, bk, ...extra };
  if (def.abil && !def.boss) for (const a of def.abil) m.abilT[a] = 3 + R() * 4; // v20: bosslar ortak saldırı kullanmaz, kendi hamle setini (BOSS_KIT) kullanır
  z.mons.set(m.id, m);
  return m;
}
function spawnPack(z, x, y, lvl, forceElite) {
  if (z.vil && vilAt(z, x, y, 18) >= 0) return;
  const rg = z.def.type === 'wilds' ? regionOf(z, x, y) : -1, pool = rg >= 0 && R() < .75 ? D.REGIONS[rg].pool : z.def.pool, r = R(), n = lvl < 8 ? 3 + ((R() * 3) | 0) : 4 + ((R() * 5) | 0); // v11.1 ilk seviyelerde küçük sürü
  const elite = forceElite ?? (r < .08 ? 2 : r < .24 ? 1 : 0), lead = D.pick(pool);
  // v15: elit özellikleri önce canavar ailesinin havuzundan (ölümsüz buzlu/vampirik, iblis ateşli/dev…)
  const fam = (D.FAM_AFFIX[D.MON_FAM[lead]] || []).filter(a => D.ELITE_AFFIX[a]), affs = [...[...fam].sort(() => R() - .5), ...Object.keys(D.ELITE_AFFIX).filter(a => !fam.includes(a)).sort(() => R() - .5)];
  if (elite === 2) {
    spawnMon(z, lead, x, y, lvl, 2, affs.slice(0, 2));
    for (let i = 0; i < 3; i++) spawnMon(z, D.pick(pool), x + D.rnd(-3, 3), y + D.rnd(-3, 3), lvl, 0, z.tier > 0 ? affs.slice(0, 1) : []); // v15: yalnız kabusta; v14.1 (Diablo IV S11): elitin yardakçıları bir özelliğini taşır
  } else if (elite === 1) {
    const t = lead, a = [affs[0]];
    for (let i = 0; i < 3; i++) spawnMon(z, t, x + D.rnd(-2.5, 2.5), y + D.rnd(-2.5, 2.5), lvl, 1, a);
  } else for (let i = 0; i < n; i++) { const p = { x: x + D.rnd(-3, 3), y: y + D.rnd(-3, 3) }; if (canStand(z, p.x, p.y)) spawnMon(z, D.pick(pool), p.x, p.y, lvl); }
}
function populateRift(z, creator) {
  z.lvlLock = Math.max(10, creator ? creator.lvl : 10) + Math.floor(z.tier / 3); const lvl = z.lvlLock; let pts = 0; const cnt = m => { if (m) pts += m.elite === 2 ? 6 : m.elite === 1 ? 3 : 1; };
  const pack = (x, y, el) => { const before = new Set(z.mons.keys()); spawnPack(z, x, y, lvl, el); for (const [id, m] of z.mons) if (!before.has(id)) { m.noRespawn = 1; cnt(m); } };
  for (let i = 0; i < 10; i++) { const pt = randomFloor(z, [z.spawn], 14); if (pt) pack(pt.x, pt.y, R() < .2 ? 1 : 0); }
  z.rooms.forEach((r, i) => { if (!i) return; for (let k = 0, n = 3 + ((R() * 3) | 0); k < n; k++) { const x = r.x + 2 + R() * (r.w - 4), y = r.y + 2 + R() * (r.h - 4); if (canStand(z, x, y)) pack(x, y, R() < .14 ? 2 : R() < .3 ? 1 : 0); } });
  z.rift = { L: z.tier, need: Math.max(40, Math.round(pts * .62)), prog: 0, t: D.RIFT_TIME, state: 'run', start: Date.now() };
}
function riftKill(z, m, killer) {
  const rf = z.rift; if (!rf) return;
  if (m.riftG) { const ok = rf.state === 'boss'; rf.state = 'done'; const fast = Date.now() - rf.start < 300000, up = ok ? (fast ? 2 : 1) : 0;
    for (const p of z.players) { if (ok) qProg(p, { k: 'rift', L: rf.L }); if (up) { const cur = p.riftMax || 0; if (rf.L + up - 1 >= cur) p.riftMax = Math.max(cur, rf.L + up - 1); }
      p.jw.rift = (p.jw.rift || 0) + (R() < .5 ? 1 : 0); giveXp(p, 400 * z.lvlLock * (1 + rf.L * .3)); sendInv(p); }
    for (let i = 0; i < 6 + rf.L; i++) addDropAll(z, { kind: 'gold', amt: Math.round((60 + z.lvlLock * 12) * (1 + rf.L * .3)), x: m.x + D.rnd(-3, 3), y: m.y + D.rnd(-3, 3) });
    for (const p of [...z.players]) for (let i = 0; i < 2 + Math.floor(rf.L / 4); i++) addDrop(z, p, { kind: 'item', item: D.genItem(m.lvl + 2, R() < .2 + rf.L * .01 ? 4 : 3, null, p.cls, .5), x: m.x + D.rnd(-2.5, 2.5), y: m.y + D.rnd(-2.5, 2.5) });
    msgZone(z, ok ? `🌀 Diyar Bekçisi yenildi! ${fast ? 'Hızlı bitirdin: +2 seviye açıldı!' : 'Sonraki seviye açıldı.'}` : '🌀 Bekçi yenildi ama süre dolmuştu: seviye açılmadı.', '#d080ff');
    msgAll(`🌀 ${[...z.players].map(q => q.name).join(', ')} Kırık Diyar ${rf.L}. seviyeyi ${ok ? 'temizledi' : 'bitirdi'}!`, '#d080ff'); env.log(`DİYAR ${rf.L} ${ok ? 'başarılı' : 'süre aşımı'}: ${[...z.players].map(q => q.name).join(', ')}`);
    return; } // bekçi sonrası portal yok: ganimet toplarken yanlışlıkla şehre atıyordu (Şehre Dön tuşu var)
  if (rf.state !== 'run' && rf.state !== 'fail' || rf.guard) return;
  rf.prog += m.elite === 2 ? 6 : m.elite === 1 ? 3 : 1;
  if (rf.prog >= rf.need) { rf.prog = rf.need; if (rf.state === 'run') rf.state = 'boss';
    const near = killer && killer.x !== undefined ? killer : [...z.players][0]; let pt = null; for (let k = 0; k < 30 && !pt; k++) { const a = R() * 6.28, x = near.x + Math.cos(a) * 7, y = near.y + Math.sin(a) * 7; if (canStand(z, x, y, 1)) pt = { x, y }; }
    pt ||= { x: near.x + 1, y: near.y + 1 };
    const g = spawnMon(z, D.pick(D.RIFT_BOSSES), pt.x, pt.y, z.lvlLock + 2, 0, [], { riftG: 1, noRespawn: 1 }); g.hp *= 1.3 + z.players.size * .2; g.mhp = g.hp; g.aggro = 40; rf.guard = g.id;
    fx(z, { k: 'boom', x: pt.x, y: pt.y, r: 5, c: 0xc040ff, meteor: 1 }); msgZone(z, '🌀 DİYAR BEKÇİSİ GELDİ!', '#e060ff'); bossLine(z, g, 'start'); }
}
function addDropAll(z, d) { for (const p of z.players) addDrop(z, p, { ...d }); }
function riftOpen(p, L) {
  if (!p.zone || !p.zone.def.safe) return send(p, { t: 'msg', text: 'Kırık Diyar sadece kampta açılır', c: '#ff6060' });
  if (p.lvl < 10) return send(p, { t: 'msg', text: 'Kırık Diyar için seviye 10 gerekli', c: '#ff6060' });
  L = Math.max(1, L | 0); if (L > (p.riftMax || 0) + 1) return; if ((p.jw.rift || 0) < 1) return send(p, { t: 'msg', text: 'Diyar Taşı yok (bosslardan düşer ya da Yol Taşı\'ndan satın al)', c: '#ff6060' });
  p.jw.rift--; const key = `rift:${L}:${EID++}`; const pt = parties.get(p.party); if (pt) { pt.rift = key; partyMsg(pt, `${p.name} Kırık Diyar ${L} açtı — Yol Taşı'ndan katılabilirsin!`); }
  enterZone(p, key); p.ret = null; sendInv(p);
}
// ---------- Görevler ----------
const today = () => { const d = new Date(Date.now() + 3 * 3600e3); return d.toISOString().slice(0, 10); }; // Türkiye günü
function qInit(p) {
  p.q ||= { i: 0, p: 0, ready: 0 }; const day = today();
  for (const it of [...(p.inv || []), ...Object.values(p.eq || {}), ...(p.stash || [])]) if (it && it.rarity === 3 && it.leg && !it.set && it.ow == null && D.LEGENDS[it.leg]) [it.name, it.ow] = D.legName(it.leg, it.slot); // v26 göç: eski efsaneviler de adını ve hikâyesini alır
  if (p.q.t == null) p.q.t = D.OLD_QUESTS[p.q.i] ?? null; { const qi = D.QUESTS.findIndex(q => q.t === p.q.t); if (qi >= 0) p.q.i = qi; } // v10.6 göç: görev sırası ada göre
  if (!p.qb || p.qb.day !== day) { let h = 7; for (const ch of p.name + day) h = (h * 31 + ch.charCodeAt(0)) >>> 0; p.qb = { day, list: D.genBounties(p.lvl, h) }; }
  qStatic(p);
}
function qStatic(p) { // önceden yapılmış hedefler (diyar seviyesi, +7 eşya, set parçası) anında sayılır
  const q = D.QUESTS[p.q.i]; if (!q || p.q.ready) return;
  const all = [...p.inv, ...Object.values(p.eq || {})].filter(Boolean);
  if (q.k === 'rift' && (p.riftMax || 0) >= q.n || q.k === 'up' && all.some(it => (it.up || 0) >= q.n) || q.k === 'set' && all.some(it => it.set)) qDone(p, q.n);
}
function qDone(p, n) { p.q.p = n; p.q.ready = 1; const q = D.QUESTS[p.q.i]; send(p, { t: 'msg', text: `📜 Görev tamamlandı: ${q.t}! Ödül için ${D.QUEST_GIVER}'a dön.`, c: '#ffd040', big: 0 }); send(p, { t: 'sfx', n: 'levelup' }); env.log(`GÖREV ${p.name}: ${q.t} tamam`); }
function qProg(p, ev) {
  if (!p.q) return; let ch = false; if (p.qb && p.qb.day !== today()) { qInit(p); ch = true; }
  const q = D.QUESTS[p.q.i];
  if (q && !p.q.ready) {
    let add = 0;
    if (ev.k === 'kill') { if (q.k === 'kill' && ev.zone === q.zone || q.k === 'type' && q.mons.includes(ev.type) || q.k === 'boss' && ev.type === q.mon || q.k === 'kabus' && ev.boss && ev.tier >= q.tier) add = 1; }
    else if (ev.k === q.k) { if (q.k === 'ds' || q.k === 'set' || q.k === 'event' || q.k === 'lgem') add = 1; if (q.k === 'rift' && ev.L >= q.n || q.k === 'up' && ev.up >= q.n) add = q.n; }
    if (add) { p.q.p = Math.min(q.n, p.q.p + add); ch = true; if (p.q.p >= q.n) qDone(p, q.n); }
  }
  if (ev.k === 'kill' && p.qb) for (const b of p.qb.list) if (!b.done && b.zone === ev.zone) { b.p++; ch = true; if (b.p >= b.n) { b.done = 1; send(p, { t: 'msg', text: `🎯 Av görevi tamam: ${ZONES[b.zone].name} (${b.n}). Ödül için ${D.QUEST_GIVER}'a dön.`, c: '#ffd040' }); } }
  if (ch) { p.dirty = true; if (!p._qT || Date.now() - p._qT > 700) { p._qT = Date.now(); send(p, { t: 'quest', q: p.q, qb: p.qb.list }); } }
}
function giveReward(p, r, label) {
  p.gold += r.gold; for (const [j, n] of Object.entries(r.jw)) p.jw[j] = (p.jw[j] || 0) + n; giveXp(p, r.xp);
  if (r.set && p.inv.length < D.BAG) p.inv.push(D.genSet(p.lvl + 2));
  send(p, { t: 'msg', text: `🏆 ${label}: +${r.gold.toLocaleString('tr-TR')} altın, ${Object.entries(r.jw).map(([j, n]) => n + ' ' + D.JEWELS[j].n).join(', ')}`, c: '#ffd040' }); send(p, { t: 'sfx', n: 'legend' });
}
function riftTick(z, dt) { const rf = z.rift; if (!rf || rf.state === 'done' || rf.state === 'fail') return; rf.t -= dt; if (rf.t <= 0) { rf.t = 0; rf.state = 'fail'; msgZone(z, '⌛ Süre doldu! Bekçiyi yine öldürebilirsin ama seviye açılmaz.', '#ff8060'); } }
function populateDungeon(z, creator) {
  z.lvlLock = Math.max(z.def.minLvl, creator ? creator.lvl : 1) + z.tier * 2; // v11: katlar seviye eklemez
  const lvl = z.lvlLock;
  for (let i = 0; i < 6 + z.tier; i++) { const pt = randomFloor(z, [z.spawn], 18); if (pt) spawnPack(z, pt.x, pt.y, lvl, 0); }
  z.rooms.forEach((r, i) => {
    if (i === 0) return;
    if (r === z.bossRoom) { if (z.def.boss) spawnMon(z, z.def.boss, r.cx, r.cy, lvl + 1); else { const g = spawnMon(z, D.pick(z.def.pool), r.cx, r.cy + 3, lvl + 1, 2, [D.pick(Object.keys(D.ELITE_AFFIX))]); if (g) g.noRespawn = 1; } return; } // ara kat: merdiveni bekleyen elit
    if (r.kind !== 'shrine' && r.kind !== 'vault' && R() < .35) (z.traps ||= []).push({ x: r.cx + D.rnd(-r.w / 4, r.w / 4), y: r.cy + D.rnd(-r.h / 4, r.h / 4), t: R() * 3 });
    if (r.kind === 'ambush') { r.ambush = 1; return; } // oyuncu girince dört yandan saldırırlar
    if (r.kind === 'champion') { const c = spawnMon(z, D.pick(z.def.pool), r.cx, r.cy, lvl + 2, 2, [D.pick(Object.keys(D.ELITE_AFFIX))], { golden: true }); if (c) c.noRespawn = 1; }
    const packs = 2 + ((R() * 2.5) | 0);
    for (let k = 0; k < packs; k++) {
      const x = r.x + 2 + R() * (r.w - 4), y = r.y + 2 + R() * (r.h - 4);
      if (canStand(z, x, y)) spawnPack(z, x, y, lvl, R() < .12 + z.tier * .02 ? 2 : R() < .22 ? 1 : 0);
    }
  });
  GL.place(z, addProp);
}
function monName(m) { if (m.nm) return m.nm; const pre = m.aff.map(a => D.ELITE_AFFIX[a].name).join(' '); return (m.golden ? 'Altın ' : '') + (pre ? pre + ' ' : '') + m.def.name; }

function computeFlow(z) {
  const f = z.flow; f.fill(65535); const q = [];
  for (const p of z.players) { if (p.dead) continue; const i = Math.floor(p.y / TILE) * z.w + Math.floor(p.x / TILE); if (i >= 0 && i < f.length) { f[i] = 0; q.push(i); } }
  for (let h = 0; h < q.length; h++) {
    const i = q[h], x = i % z.w, y = (i / z.w) | 0, d = f[i]; if (d > 45) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= z.w || ny >= z.h) continue;
      const ni = ny * z.w + nx; if (f[ni] !== 65535 || !WALK(z.tiles[ni])) continue; f[ni] = d + 1; q.push(ni);
    }
  }
}
function flowDir(z, m) {
  const tx = Math.floor(m.x / TILE), ty = Math.floor(m.y / TILE); let best = z.flow[ty * z.w + tx], bx = 0, by = 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const nx = tx + dx, ny = ty + dy; if (nx < 0 || ny < 0 || nx >= z.w || ny >= z.h) continue;
    if (dx && dy && (!WALK(z.tiles[ty * z.w + nx]) || !WALK(z.tiles[ny * z.w + tx]))) continue;
    const v = z.flow[ny * z.w + nx]; if (v < best) { best = v; bx = dx; by = dy; }
  }
  if (!bx && !by) return null;
  const cx = (tx + bx) * TILE + 1 - m.x, cy = (ty + by) * TILE + 1 - m.y, l = Math.hypot(cx, cy) || 1; return [cx / l, cy / l];
}

function monProj(z, m, tgt, mul = 1, ang = null, extra = {}) {
  const pr = m.def.proj; const a = ang ?? Math.atan2(tgt.y - m.y, tgt.x - m.x);
  const p = { id: EID++, x: m.x, y: m.y, vx: Math.cos(a) * pr.speed, vy: Math.sin(a) * pr.speed, life: 1.6, size: pr.size, from: 'm', dmg: m.dmg * mul, lvl: m.lvl, aoe: pr.aoe, slow: pr.slow, src: m, c: pr.color, ...extra };
  z.projs.push(p); fx(z, { k: 'proj', id: p.id, x: p.x, y: p.y, vx: p.vx, vy: p.vy, c: p.c, s: p.size, l: p.life });
}
/** Konuşma balonu (tepki sistemi). kind: aggro/flee/fear/rage/kill/help — tür satırı yoksa genel satır */
function bark(z, m, kind, chance = 1) {
  if (!m || !m.alive || (m.sayT || 0) > Date.now() || R() > chance) return; const B = D.BARKS, L = (B[m.type] && B[m.type][kind]) || B._[kind]; if (!L) return;
  const now = Date.now(); if ((z.sayT || 0) > now) return; const l = L.filter(q => q !== z.sayL), t = D.pick(l.length ? l : L); z.sayT = now + 1400; z.sayL = t; // v26: sürü koro hâlinde aynı sözü söylemesin
  m.sayT = now + 6000 + R() * 4000; fx(z, { k: 'say', id: m.id, s: t });
}
function bossLine(z, m, key) { let L = D.BOSS_LINES[m.type]; if (key === 'intro' && D.BOSS_OATH[m.type]) { for (const p of z.players) { const o = !p.dead && D.oathOf(p.sc); if (o) { L = { intro: D.BOSS_OATH[m.type][o] }; break; } } } if (!L || !L[key]) return; // v25: yemine göre söz
  m.sayT = Date.now() + 4000; fx(z, { k: 'say', id: m.id, s: L[key], b: 1 }); msgZone(z, `${m.def.name}: “${L[key]}”`, '#ff9a60'); }
function warn(z, x, y, r, t, fn, c = 0xff2200) { const B = z.mindM; if (B && B.alive && t < 2.5) for (const p of z.players) if (!p.dead && p.hab && Math.hypot(p.x - x, p.y - y) < r + .3) { const X = p.x, Y = p.y; later(t, () => p.hab.learn(X - B.x, Y - B.y, p.x - X, p.y - Y)); }
  z.areas.push({ kind: 'warn', x, y, r, t, fn }); fx(z, { k: 'warn', x, y, r, t, c }); }
function hurtPlayersIn(z, x, y, r, dmg, lvl, src, extra = {}) {
  for (const p of z.players) if (!p.dead && Math.hypot(p.x - x, p.y - y) <= r + .4) hurtPlayer(z, p, dmg, lvl, src, { ...extra, y: 'alan saldırısı' });
}

// canavar karakter özellikleri (YZ)
const AGILE = new Set(['ghoul', 'ninja', 'imp', 'hound', 'dino', 'bee', 'whirl', 'ghost', 'dragonling', 'tribal']);
const LEAP = new Set(['orc', 'orcskull', 'demon', 'monkroose', 'bluedemon', 'yeti', 'hound', 'dino', 'golem']);
const BLOCK = new Set(['skeleton', 'orcskull', 'warlord', 'golem', 'frostking']);
const WT = { now: () => simT, aim: (z, m, p, t) => aim(z, m, p, t), fx: (...a) => fx(...a), move: (...a) => moveEnt(...a), later: (...a) => later(...a), warn: (...a) => warn(...a), hurt: (z, x, y, r, d, lv, m) => hurtPlayersIn(z, x, y, r, d, lv, m), spawn: (z, t, x, y, lv) => spawnMon(z, t, x, y, lv, 0, []),
  urns: z => z.urns ||= z.props.filter(o => o.k === 'urn' && !z.opened.has(o.i)), take: (z, o) => { z.opened.add(o.i); z.urns = z.urns.filter(q => q !== o); fx(z, { k: 'delprop', i: o.i }); },
  /** fırlatılan fıçı/küp: fıçı patlar, düşmanları da yakar */
  blast: (z, x, y, keg, m) => { if (keg) { fx(z, { k: 'boom', x, y, r: 3.2, c: 0xff6a20, shake: 1, el: 'fire' }); for (const q of [...z.mons.values()]) if (q.alive && !q.pvp && !q.def.boss && Math.hypot(q.x - x, q.y - y) < 3) { q.hp -= q.mhp * .3; if (q.hp <= 0) killMon(z, q, q.lastP || null); } } else fx(z, { k: 'shard', x, y }); } };
function monsterTick(z, m, dt) {
  if (!m.alive) return;
  if (m.stT > 0) m.stT -= dt; if (m.ccd > 0) m.ccd -= dt;
  // dot'lar
  for (let i = m.dots.length - 1; i >= 0; i--) {
    const d = m.dots[i]; d.t -= dt; d.acc += dt;
    if (d.acc >= .5) { d.acc -= .5; damageMon(z, m, d.dps * .5, false, d.owner, { dot: 1, c: d.c }); if (!m.alive) return; }
    if (d.t <= 0) m.dots.splice(i, 1);
  }
  if (m.slowT > 0) m.slowT -= dt; if (m.vulnT > 0) m.vulnT -= dt; if (m.shieldT > 0) m.shieldT -= dt; if (m.frontGuardT > 0) m.frontGuardT -= dt;
  if ((m.ice || m.emb || m.fire || m.lure || m.k28) && K28.mon(A27, z, m, dt)) return; if (!m.alive) return; if (z.king && z.king.b === m && z.king.tick) z.king.tick(dt); if (m.def.plant) { m.x = m.hx ?? m.x; m.y = m.hy ?? m.y; return; }
  if (m.stunT > 0) { m.stunT -= dt; if (m.charge && m.charge.soft) { const C = m.charge, cx = m.x, cy = m.y; C.t -= dt; moveEnt(z, m, C.vx * dt, C.vy * dt, .6); if (C.by) { savrukKir(z, m, C); if (wallSlam(z, m, C, cx, cy, dt)) return; } if (C.t <= 0) m.charge = null; } return; } // v13: sersemlemiş düşman da çekilir/savrulur
  const def = m.def;
  // hedef seç
  const had = m.target;
  let tgt = m.target && !m.target.dead && m.target.zone === z ? m.target : null, td = tgt ? dist(m, tgt) : 1e9;
  m.thinkT = (m.thinkT || R() * .5) - dt;
  if (!tgt || m.thinkT <= 0) { // YZ: tehdit + av seçimi (yarım saniyede bir)
    m.thinkT = .5; let best = tgt, bs = -1e9;
    for (const p of z.players) {
      if (p.dead) continue; const d = dist(m, p); if (d > (tgt ? 34 : m.aggro)) continue;
      let sc = -d * 2 + (m.threat ? m.threat.get(p.id) || 0 : 0) / Math.max(1, m.mhp) * 60;
      if (p.cls === 'plague' || p.cls === 'crusader') sc += 8; if (p === tgt) sc += 6;
      if (m.prey) sc += (1 - p.hp / p.stats.maxHp) * 25;
      if (sc > bs) { bs = sc; best = p; }
    }
    tgt = best; td = tgt ? dist(m, tgt) : 1e9;
  }
  if (tgt && td > 34 && !def.boss) tgt = null;
  if (m.calmT > 0) { m.calmT -= dt; tgt = null; } // v28: yol taşı ışığından kaçan (bkz. respawn); vurulursa döner
  m.target = tgt;
  if (tgt && !had) { alertPack(z, m, tgt); if (def.boss) { DN.boss(m); if (!m.intro) { m.intro = 1; bossLine(z, m, 'intro'); } } else bark(z, m, m.elite ? 'help' : 'aggro', m.elite ? 1 : .22); }
  const spd = m.speed * (m.slowT > 0 ? 1 - m.slowP / 100 : 1) * (m.enrage ? 1.25 : 1);
  if (m.flee) { // hazine goblini: en yakın oyuncudan kaçar, arada durup alay eder
    let near = null, nd = 14; for (const p of z.players) if (!p.dead && dist(p, m) < nd) { nd = dist(p, m); near = p; }
    m.ft = (m.ft || 0) + dt; if (near) { const a = Math.atan2(m.y - near.y, m.x - near.x) + Math.sin(m.ft * 2) * .6, ox = m.x, oy = m.y; moveEnt(z, m, Math.cos(a) * m.speed * dt, Math.sin(a) * m.speed * dt); if (m.x === ox && m.y === oy) moveEnt(z, m, Math.cos(a + 1.6) * m.speed * dt, Math.sin(a + 1.6) * m.speed * dt); m.face = a; }
    return;
  }
  if (m.charge) { // boss hücumu
    const cx = m.x, cy = m.y, C = m.charge; C.t -= dt; moveEnt(z, m, C.vx * dt, C.vy * dt, .6); if (C.by) { savrukKir(z, m, C); if (wallSlam(z, m, C, cx, cy, dt)) return; }
    if (!m.charge.soft) for (const p of z.players) if (!p.dead && !m.charge.hit.has(p) && dist(m, p) < m.size * .6 + .6) { m.charge.hit.add(p); hurtPlayer(z, p, m.dmg * (m.charge.mul || 1.6), m.lvl, m, { y: 'hamle' }); if (m.charge.push) knock(z, p, m.x, m.y, m.charge.push); }
    if (m.charge.t <= 0) m.charge = null; return;
  }
  if (!tgt) { // eve dön / dolaş
    const h = dist(m, m.home); if (h > 2) { const a = Math.atan2(m.home.y - m.y, m.home.x - m.x); const w = m.speed * (m.calmT > 0 ? 1.1 : .5) * dt; moveEnt(z, m, Math.cos(a) * w, Math.sin(a) * w); m.face = a; }
    if (m.hp < m.mhp) m.hp = Math.min(m.mhp, m.hp + m.mhp * .1 * dt);
    return;
  }
  m.atkT -= dt;
  let a = Math.atan2(tgt.y - m.y, tgt.x - m.x); m.face = a;
  // YZ: kaçış (yaralı uzaktan saldıranlar) ve vur-kaç (tazılar)
  if (m.fleeT > 0 || m.retreatT > 0) { m.fleeT -= dt; m.retreatT -= dt; const fa = a + Math.PI + Math.sin(m.id) * .6; moveEnt(z, m, Math.cos(fa) * spd * dt, Math.sin(fa) * spd * dt); m.face = fa; return; }
  if (!m.fled && !m.elite && !def.boss && (def.proj || def.hitrun || R() < .004) && m.hp < m.mhp * .25) { m.fled = true; m.fleeT = 2.2; bark(z, m, 'flee', .7); fx(z, { k: 'snd', n: 'mgrowl', x: m.x, y: m.y }); return; }
  // YZ: çevik canavarlar üzerine gelen mermiden yana sıçrar
  if (AGILE.has(m.type) || m.elite) { m.dgT = (m.dgT || 0) - dt; if (m.dgT <= 0) for (const pr of z.projs) { if (pr.from !== 'p') continue; const rx = m.x - pr.x, ry = m.y - pr.y, rd = Math.hypot(rx, ry), sp = Math.hypot(pr.vx, pr.vy) || 1; if (rd > 5 || (rx * pr.vx + ry * pr.vy) / (rd * sp) < .85) continue;
      if (R() < (m.elite ? .2 : .3)) { const sd = R() < .5 ? 1 : -1, nx = -pr.vy / sp * sd, ny = pr.vx / sp * sd; m.charge = { vx: nx * 11, vy: ny * 11, t: .2, hit: new Set(), soft: 1 }; fx(z, { k: 'atk', id: m.id }); }
      m.dgT = 3.5 + R(); break; } if (m.dgT <= 0) m.dgT = .25; } // mermi yoksa her karede taramasın
  // YZ: sıçrayan yakın dövüşçüler aradaki mesafeyi atlayarak kapatır (uyarı çizgisi ile)
  if (LEAP.has(m.type) && !def.proj && td > 4 && td < 9 && (m.lpT = (m.lpT ?? 2 + R() * 3) - dt) <= 0 && los(z, m, tgt)) { m.lpT = 6 + R() * 3; const la = a, ll = Math.min(td - .8, 8);
    fx(z, { k: 'line', x: m.x, y: m.y, a: la, l: ll, t: .45 }); fx(z, { k: 'atk', id: m.id }); bark(z, m, 'aggro', .4); m.stunT = .45;
    later(.45, () => { if (m.alive) m.charge = { vx: Math.cos(la) * 16, vy: Math.sin(la) * 16, t: ll / 16, hit: new Set(), mul: 1.3 }; }); return; }
  if (wits(WT, z, m, tgt, td, dt)) return; // v27 çevreyi kullanma
  // YZ: elitler yarı canın altında öfkelenir
  if (m.elite && !def.boss && !m.enrage && m.hp < m.mhp * .5) { m.enrage = true; bark(z, m, 'rage', 1); fx(z, { k: 'nova', x: m.x, y: m.y, r: 3, c: 0xff3010, s: 'rite' }); }
  // YZ: destek (rahip iyileştirir, kültist kan ayini yapar)
  if (def.support) { m.supT = (m.supT ?? 3) - dt; if (m.supT <= 0) { m.supT = 6; if (supportCast(z, m)) return; } }
  // v25: yeni türlerin imza hamlesi (bölgede aynı anda en çok bir uyarı kümesi: ekran okunur kalsın)
  if (def.sig && td < 11 && !m.wind && (m.sgT = (m.sgT ?? 2 + R() * 5) - dt) <= 0) { if ((z.sgT || 0) > simT) m.sgT = .5; else { const [p, n, ex, c, cd] = def.sig; m.sgT = cd * (.8 + R() * .5); z.sgT = simT + 1.6; castMove(MV, z, m, SIGS[m.type] ||= { p, n, c, ex: EXTRA[ex] || {} }, 1, m.elite ? .9 : .65); return; } }
  // boss yetenekleri & elit ekleri
  if (def.boss) { if (bossBrain(z, m, tgt, td, dt)) return; if (bossAbility(z, m, tgt, td, dt)) return; }
  if (m.aff.length) eliteAffix(z, m, tgt, dt);
  if (def.abil && !def.boss && heavyAbility(z, m, tgt, td, dt)) return;
  // saldırı penceresi
  if (m.recT > 0) { m.recT -= dt; m.face = m.lk ?? a; return; } // v29 boşa savurdu: toparlanana kadar açık
  if (m.wind > 0) {
    m.wind -= dt; const ml = !def.proj && !def.boss;
    if (ml) { if (m.wind > m.wind0 * .45) m.lk = a; else { m.face = m.lk; if (td > def.range * .55) moveEnt(z, m, Math.cos(m.lk) * m.ln * dt, Math.sin(m.lk) * m.ln * dt); } // v29 hazırlığın sonunda yön kilitlenir, gövdesiyle yüklenir: yana adım atan kurtulur
      if (m.wind > 0 && td > def.range * 2 + 1.2) { m.wind = 0; m.atkT = .3; return; } }
    if (m.wind <= 0) {
      if (ml && td > .9 && Math.abs(Math.atan2(Math.sin(a - m.lk), Math.cos(a - m.lk))) > 1.15) { m.recT = .45; m.atkT = m.cd * (m.enrage ? .7 : 1); return; }
      const fl = def.boss ? D.BOSS_FLAT : 1; /* v28: bossun uyarısız düz vuruşu hafif, kaçılabilir hamlesi ağır */ if (def.proj) monProj(z, m, tgt, fl);
      else if (dist(m, tgt) <= def.range * (m.size > 1.5 ? 1.3 : 1) + .8) { hurtPlayer(z, tgt, m.dmg * fl, m.lvl, m); }
      m.atkT = m.cd * (m.enrage ? .7 : 1);
    }
    return;
  }
  const range = def.range * (m.size > 1.5 ? 1.25 : 1), see = td < 9 || los(z, m, tgt), buf = m.buffT > 0 ? 1.25 : 1;
  if (m.buffT > 0) m.buffT -= dt;
  if (td <= range && see) {
    if (def.keep && td < def.keep - 1.5) { moveEnt(z, m, -Math.cos(a) * spd * .7 * dt, -Math.sin(a) * spd * .7 * dt); }
    else if (def.proj && m.atkT > .3) { // YZ: menzillilar beklerken yana kayar (hedef olmamak için)
      m.strafeT = (m.strafeT || 0) - dt; if (m.strafeT <= 0) { m.strafeT = 1 + R() * 1.5; m.strafeD = R() < .5 ? 1 : -1; if (m.ord) { const ca = Math.atan2(m.y - tgt.y, m.x - tgt.x); m.strafeD = Math.sin(m.ord.a - ca) > 0 ? -1 : 1; } }
      const sa = a + m.strafeD * Math.PI / 2; moveEnt(z, m, Math.cos(sa) * spd * .55 * dt, Math.sin(sa) * spd * .55 * dt);
    }
    if (m.atkT <= 0 && !def.proj && !m.elite && !def.boss) { // v25 saldırı sırası: bir oyuncuya aynı anda en çok 5 yakın dövüşçü vurur, kalanı çevresinde döner (kalabalık okunur, sürü yığılmaz)
      const T = tgt.atkQ ||= []; while (T.length && T[0] < simT) T.shift(); if (T.length >= 5 + (z.tier / 4 | 0)) { m.atkT = .2 + R() * .25; const sa = a + (m.id & 1 ? 1.57 : -1.57); moveEnt(z, m, Math.cos(sa) * spd * .5 * dt, Math.sin(sa) * spd * .5 * dt); return; } T.push(simT + .7); }
    if (m.atkT <= 0) { const wt = def.proj || def.boss ? 1 : Math.max(.82, Math.min(1.6, .6 + .42 * (m.size || 1))); /* v29 iri olan ağır kaldırır */ m.wind = m.wind0 = (def.proj ? .3 : .38) * wt / buf; m.lk = a; m.ln = 1.1 / m.wind; fx(z, { k: 'atk', id: m.id, q: +(m.wind / .38).toFixed(2) }); if (m.hitrun) m.retreatT = .9; }
  } else {
    let dir = null;
    if (td < 9 && see && !def.proj && td > range + .3) { // YZ: yakın dövüşçüler hedefi çevreler, üst üste yığılmaz
      let sa = (m.id * 2.39996) % 6.283, sr = range * .8; if (m.ord) { const ca = Math.atan2(m.y - tgt.y, m.x - tgt.x), df = Math.atan2(Math.sin(m.ord.a - ca), Math.cos(m.ord.a - ca)); sa = ca + Math.max(-.75, Math.min(.75, df)); if (Math.abs(df) > .5) sr = Math.max(range * .8, Math.min(td, m.ord.k === 'kanat' ? 4.2 : 3)); } const gx = tgt.x + Math.cos(sa) * sr, gy = tgt.y + Math.sin(sa) * sr, dd = Math.hypot(gx - m.x, gy - m.y);
      dir = dd > .3 ? [(gx - m.x) / dd, (gy - m.y) / dd] : [Math.cos(a), Math.sin(a)];
    }
    else if (td < 8 && see) dir = [Math.cos(a), Math.sin(a)];
    else dir = flowDir(z, m) || (see ? [Math.cos(a), Math.sin(a)] : null);
    if (dir) moveEnt(z, m, dir[0] * spd * buf * dt, dir[1] * spd * buf * dt, Math.min(.45, .3 * m.size + .1));
  }
}
/** v25 sürü yönetimi: yarım saniyede bir roller (öncü / kanat / geri hat); elit önder saldırı emri verir */
function packBrain(z, dt) {
  z.pkT = (z.pkT || 0) - dt; if (z.pkT > 0) return; z.pkT = .5; const G = new Map();
  for (const m of z.mons.values()) { const t = m.target; if (!m.alive || !t || m.def.boss || m.flee || t.dead) { m.ord = null; continue; } m._d = dist(m, t); if (m._d < 13) (G.get(t) || G.set(t, []).get(t)).push(m); else m.ord = null; }
  for (const [t, ms] of G) { packOrders(t, ms); const L = ms.length >= 5 && ms.find(m => m.elite && !(m.cmdT > simT)); if (L) { L.cmdT = simT + 11; for (const o of ms) if (dist(o, L) < 11) { o.buffT = Math.max(o.buffT || 0, 2.6); o.lpT = Math.min(o.lpT ?? 9, .2 + R() * .8); } bark(z, L, 'help', 1); fx(z, { k: 'nova', x: L.x, y: L.y, r: 7, c: 0xb02010, s: 'rite' }); fx(z, { k: 'snd', n: 'roar', x: L.x, y: L.y }); } }
}
/** önder ölünce: korkaklar dağılır, ölümsüzler çıldırır */
function morale(z, m) { for (const o of z.mons.values()) { if (o === m || !o.alive || o.elite || o.def.boss || dist(o, m) > 11) continue; if (/skelet|zombie|ghoul|lich|bone|ghost|golem/i.test(o.type)) { o.buffT = 4; o.enrage = true; } else if (R() < .6) { o.fleeT = 1.4 + R() * 1.2; o.fled = true; } } }
/** sürü yaratığı can damlatır; her 8 (Sv20+ 45) sürü ölümünde en zayıf yuvana uygun bir eşya düşer: kalabalığa dalmak ödüllü */
function hordeLoot(z, m, p) { healP(p, p.stats.maxHp * (p.lvl < 20 ? .012 : .003)); p.hrK = (p.hrK || 0) + 1; if (p.hrK % (p.lvl < 20 ? 8 : 45) === 0) { const sl = ['weapon', 'helm', 'chest', 'gloves', 'boots', 'ring', 'amulet'], pw = i => i ? (i.rarity + 1) * (i.ilvl || 1) : 0, val = k => k === 'ring' ? Math.min(pw(p.eq.ring1), pw(p.eq.ring2)) : pw(p.eq[k]), slot = sl.sort((a, b) => val(a) - val(b))[0], il = Math.max(m.lvl, p.lvl) + 1; let ra = p.lvl >= 20 || R() < .35 ? 2 : 1; if (ra < 2 && (ra + 1) * il <= val(slot)) ra = 2; /* ödül gerçekten işe yarasın */ addDrop(z, p, { kind: 'item', item: D.genItem(il, ra, slot, p.cls), x: m.x, y: m.y }); } return true; }
/** Sürü baskını: hızlı kırımda çevreden zayıf ama kalabalık bir dalga boşanır (ödülü canı kadar) */
const HORDE = { need: 8, gap: 8, gapHi: 11, max: 60 }; // v25: sık ve kalabalık ama tek vuruşluk sürüler; ekrandaki toplam canavar üst sınırı aynı (max)
function hordeKill(z, m, p) {
  if (!p || !p.stats || z.def.safe || z.def.pvp || (m.horde && hordeLoot(z, m, p)) || m.def.boss || !z.def.pool || z.ds || (z.def.type !== 'dungeon' && z.def.type !== 'wilds')) return; const H = z.hrd ||= new Map(), h = H.get(p.id) || { n: 0, t: 0, cd: 0 }; H.set(p.id, h); if (simT - h.t > 9) h.n = 0; h.t = simT; h.n++;
  let near = 0; for (const o of z.mons.values()) if (o.alive && dist(o, p) < 26) near++; if (h.n < HORDE.need || simT < h.cd || near > HORDE.max - 28) return; h.n = 0; h.cd = simT + (p.lvl < 20 ? HORDE.gap : HORDE.gapHi);
  const type = D.pick(z.def.pool.filter(k => D.MONSTERS[k] && !D.MONSTERS[k].abil && !D.MONSTERS[k].support && (D.MONSTERS[k].size || 1) < 1.5).flatMap(k => D.MONSTERS[k].prey ? [k, k, k] : [k])) || z.def.pool[0], N = Math.min(32, 26 + z.players.size * 2), a0 = R() * 6.28; fx(z, { k: 'horde', x: p.x, y: p.y }); fx(z, { k: 'snd', n: 'roar', x: p.x, y: p.y });
  for (let w = 0; w < 3; w++) later(.5 + w * .55, () => { for (let i = 0; i < N / 3; i++) { const a = a0 + w * 2.1 + (R() - .5) * 1.5, r = 6.5 + R() * 3, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (!canStand(z, x, y) || !los(z, { x, y }, p)) continue; const o = spawnMon(z, type, x, y, m.lvl); if (!o) continue; o.horde = 1; o.noRespawn = 1; o.target = p; o.aggro = 40; o.hp = o.mhp = Math.max(1, Math.round(o.mhp * (m.lvl < 20 ? .14 : .4))); o.dmg *= m.lvl < 20 ? .25 : .65; o.speed *= 1.18; o.rw = (o.rw || 1) * (m.lvl < 20 ? .16 : .38); fx(z, { k: 'dig', x, y }); } });
}
function alertPack(z, m, tgt) { for (const o of z.mons.values()) if (o !== m && !o.target && o.alive && Math.hypot(o.x - m.x, o.y - m.y) < 10) { o.target = tgt; o.thinkT = .5; } }
function supportCast(z, m) {
  if (m.def.support === 'heal') {
    let w = null; for (const o of z.mons.values()) if (o.alive && o !== m && o.hp < o.mhp * .7 && Math.hypot(o.x - m.x, o.y - m.y) < 10 && (!w || o.hp / o.mhp < w.hp / w.mhp)) w = o;
    if (!w) return false; w.hp = Math.min(w.mhp, w.hp + w.mhp * .22); fx(z, { k: 'atk', id: m.id }); fx(z, { k: 'heal', id: w.id, x: w.x, y: w.y }); return true;
  }
  if (m.def.support === 'rite') {
    let n = 0; for (const o of z.mons.values()) if (o.alive && Math.hypot(o.x - m.x, o.y - m.y) < 8) { o.buffT = 4; n++; }
    if (n < 2) return false; fx(z, { k: 'atk', id: m.id }); fx(z, { k: 'nova', x: m.x, y: m.y, r: 8, c: 0xaa1010, s: 'rite' }); fx(z, { k: 'snd', n: 'summon', x: m.x, y: m.y }); return true;
  }
  return false;
}

function eliteAffix(z, m, tgt, dt) {
  m.affT -= dt; if (m.affT > 0) return; m.affT = 5 + R() * 2;
  const x = tgt.x, y = tgt.y; v25Affix(z, m, tgt);
  if (m.aff.includes('burning')) warn(z, x, y, 2.4, .9, () => { hurtPlayersIn(z, x, y, 2.4, m.dmg * .9, m.lvl, m); fx(z, { k: 'boom', x, y, r: 2.4, c: 0xff5500 }); }, 0xff5500);
  if (m.aff.includes('frozen')) warn(z, x, y, 2.8, 1.1, () => { hurtPlayersIn(z, x, y, 2.8, m.dmg * .7, m.lvl, m, { slow: 50 }); fx(z, { k: 'boom', x, y, r: 2.8, c: 0x88ccff }); }, 0x66aaff);
  if (m.aff.includes('shield')) { m.shieldT = 2.2; }
}

// ---------- v25 elit özellikleri, ağır yaratık hamleleri, ölüm patlamaları ----------
function v25Affix(z, m, tgt) {
  const A = m.aff, d = dist(m, tgt);
  if (A.includes('blink') && d > 2.5 && d < 14) { const a = tgt.face ?? 0, x = tgt.x - Math.cos(a) * 1.6, y = tgt.y - Math.sin(a) * 1.6; if (canStand(z, x, y)) warn(z, x, y, 1.9, .85, () => { if (!m.alive) return; fx(z, { k: 'boom', x: m.x, y: m.y, r: 1, c: 0x6040a0 }); m.x = x; m.y = y; hurtPlayersIn(z, x, y, 1.9, m.dmg * 1.1, m.lvl, m); fx(z, { k: 'boom', x, y, r: 1.9, c: 0x8050ff }); m.atkT = .3; }, 0x8050ff); }
  if (A.includes('mortar')) for (let i = 0; i < 3; i++) { const x = tgt.x + (R() - .5) * 5 * Math.min(1, i), y = tgt.y + (R() - .5) * 5 * Math.min(1, i); if (Math.hypot(x - m.x, y - m.y) < 3.2) continue; warn(z, x, y, 1.9, 1.05 + i * .25, () => { hurtPlayersIn(z, x, y, 1.9, m.dmg, m.lvl, m); fx(z, { k: 'boom', x, y, r: 1.9, c: 0xff7a20, meteor: 1 }); }, 0xff6a20); }
  if (A.includes('linked')) { const k = m.linkM && z.mons.get(m.linkM); if (!k) { let b = null, bd = 9; for (const o of z.mons.values()) if (o !== m && o.alive && o.elite < 2 && !o.def.boss && dist(o, m) < bd) { bd = dist(o, m); b = o; } m.linkM = b ? b.id : 0; } if (m.linkM) fx(z, { k: 'tether', a: m.id, b: m.linkM, t: 6.5, c: 0x60ffb0 }); }
  if (A.includes('beam')) { const b0 = R() * 6.28, dir = R() < .5 ? 1 : -1; for (let i = 0; i < 6; i++) later(i * .35, () => { if (m.alive) for (const o of [0, Math.PI]) warnLine(z, m, m.x, m.y, b0 + o + i * .38 * dir, 7, .7, .55, m.dmg * .7, {}, 0xd040ff); }); }
  if (A.includes('vortex')) { fx(z, { k: 'nova', x: m.x, y: m.y, r: 8, c: 0x5030c0, s: 'rite' }); for (const p of z.players) if (!p.dead && dist(p, m) < 8 && dist(p, m) > 2) { const a = Math.atan2(m.y - p.y, m.x - p.x); knock(z, p, p.x - Math.cos(a), p.y - Math.sin(a), Math.min(3.5, dist(p, m) - 1.6)); } const x0 = m.x, y0 = m.y; warn(z, x0, y0, 3, 1.1, () => { if (!m.alive) return; hurtPlayersIn(z, x0, y0, 3, m.dmg * 1.2, m.lvl, m); fx(z, { k: 'boom', x: x0, y: y0, r: 3, c: 0x7040ff }); }, 0x7040ff); }
  if (A.includes('thorns')) { m.thornT = simT + 2.5; fx(z, { k: 'nova', x: m.x, y: m.y, r: 1.8, c: 0xff2020, s: 'rite' }); }
}
/** Ağır yaratıklar (boss olmayan, def.abil): uyarılı yer darbesi / boynuz hücumu — kaçana açık verir */
function heavyAbility(z, m, tgt, td, dt) {
  m.hvT = (m.hvT ?? 2 + R() * 3) - dt; if (m.hvT > 0 || m.wind > 0) return false;
  if (m.def.abil[0] === 'charge') { if (td < 3.5 || td > 11 || !los(z, m, tgt)) return false; m.hvT = 8 + R() * 2; const a = Math.atan2(tgt.y - m.y, tgt.x - m.x), l = Math.min(td + 2.5, 12); m.stunT = .75; fx(z, { k: 'atk', id: m.id }); fx(z, { k: 'line', x: m.x, y: m.y, a, l, t: .75, w: .9 }); fx(z, { k: 'snd', n: 'roar', x: m.x, y: m.y });
    later(.75, () => { if (!m.alive) return; m.charge = { vx: Math.cos(a) * 17, vy: Math.sin(a) * 17, t: l / 17, hit: new Set(), mul: 1.5, push: 3 }; later(l / 17 + .02, () => { if (m.alive) m.stunT = Math.max(m.stunT, .9); }); }); return true; }
  if (td > 3.4) return false; m.hvT = 7 + R() * 2; m.stunT = 1.15; fx(z, { k: 'atk', id: m.id }); const x = m.x + Math.cos(m.face) * 1.2, y = m.y + Math.sin(m.face) * 1.2;
  warn(z, x, y, 3, .95, () => { if (!m.alive) return; for (const p of z.players) if (!p.dead && Math.hypot(p.x - x, p.y - y) < 3.3) { hurtPlayer(z, p, m.dmg * 1.6, m.lvl, m); knock(z, p, x, y, 2.5); } fx(z, { k: 'boom', x, y, r: 3, c: 0xaa7040, el: 'earth', shake: 1 }); }, 0xc08040); return true;
}
/** Golemler ölünce parçalanır: uyarı halkası → kemik kıymığı / kor / ayaz */
function deathBurst(z, m) {
  const x = m.x, y = m.y, b = m.def.burst, S = { lvl: m.lvl, def: {}, aff: [] };
  if (b === 'bone') { later(.35, () => { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; const pr = { id: EID++, x, y, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9, life: .8, size: .35, from: 'm', dmg: m.dmg * .6, lvl: m.lvl, src: S, c: 0xe8dcc0 }; z.projs.push(pr); fx(z, { k: 'proj', id: pr.id, x, y, vx: pr.vx, vy: pr.vy, c: pr.c, s: pr.size, from: 'm' }); } }); return; }
  const ice = b === 'ice', c = ice ? 0x8fd0ff : 0xff5a18; warn(z, x, y, 2.7, 1.1, () => { hurtPlayersIn(z, x, y, 2.7, m.dmg * 1.1, m.lvl, S, ice ? { slow: 55 } : {}); fx(z, { k: 'boom', x, y, r: 2.7, c, shake: 1 }); }, c);
}
/** Sendeleme: bossa art arda vurdukça çubuk dolar; dolunca 3 sn çöker ve %25 fazla hasar alır. Her çöküş sonrakini zorlaştırır. */
function bossStagger(z, m, d) {
  if (m.vulnT > 0 && m.stagOn > simT) return; m.stagAt = simT; m.stag = (m.stag || 0) + d / m.mhp / (.14 * Math.pow(1.35, m.stagN || 0)) * 100;
  if (m.stag >= 100) { m.stag = 0; m.stagN = (m.stagN || 0) + 1; m.stagOn = simT + 3; m.wind = 0; m.channel = null; m.stunT = Math.max(m.stunT, 3); m.vulnT = 3; m.vulnP = Math.max(25, m.vulnP || 0); fx(z, { k: 'stag', id: m.id, v: 100 }); fx(z, { k: 'boom', x: m.x, y: m.y, r: 3.5, c: 0xffc860, shake: 1 }); fx(z, { k: 'snd', n: 'metal', x: m.x, y: m.y }); msgZone(z, `💥 ${m.def.name} SENDELEDİ! 3 sn boyunca +%25 hasar`, '#ffd070'); }
  else if (simT - (m.stagS || 0) > .3) { m.stagS = simT; fx(z, { k: 'stag', id: m.id, v: Math.round(m.stag) }); }
}

/** Boss beyni: fazlar (%70, %40), kalkanlı faz geçişi, hedef değiştirme, kuşatılınca alan saldırısı, son fazda arena tehlikeleri */
/** v25 öğrenen boss aklı: tür başına hafıza kalıcıdır ('__minds') */
const MINDS = (() => { try { const o = JSON.parse(env.load('__minds') || 'null'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } })(); let mindT = 0;
const mindOf = m => m.mind ||= (() => { const B = new BossMind(MINDS[m.type], R); MINDS[m.type] = B.mem; B.mem.f++; return B; })();
/** oyuncunun t saniye sonra olacağı yer (boss nişanı); zayıf ruhlu oyuncuya karşı yumuşar */
function aim(z, m, p, t) { const k = m.mind ? m.mind.zeal() : .5, [dx, dy] = p.hab ? p.hab.lead(t, .3 + .4 * k) : [0, 0]; return canStand(z, p.x + dx, p.y + dy) ? { x: p.x + dx, y: p.y + dy } : { x: p.x, y: p.y }; }
/** aldatma: alışkanlıkla hep aynı yöne kaçanın ineceği yere ikinci vuruş */
function feint(z, m, k) { for (const p of z.players) { if (p.dead || !p.hab || dist(p, m) > 16) continue; const d = p.hab.dodgeTo(p.x - m.x, p.y - m.y, 3.4); if (!d || R() > .6 * mindOf(m).zeal()) continue; const x = p.x + d[0], y = p.y + d[1]; if (!canStand(z, x, y)) continue;
  if (simT - (p.hab.said || -99) > 25) { p.hab.said = simT; say(z, m, [`Yine mi geri çekileceksin, ${p.name}?`, `Hep aynı yana kaçıyorsun, ${p.name}.`, `Adımlarını ezberledim, ${p.name}.`, `Üstüme gelmeni bekliyordum, ${p.name}.`][d[2]]); }
  later(.35, () => { if (m.alive) warn(z, x, y, 2.3, 1.05, () => { hurtPlayersIn(z, x, y, 2.3, m.dmg * 1.1 * k, m.lvl, m); fx(z, { k: 'boom', x, y, r: 2.3, c: m.def.proj ? m.def.proj.color : 0xff5500 }); }, 0xff5020); }); return; } }
const KING28 = { frostking: hrimvald, mushking: mantar, bonequeen: ysolde, azgarath, ashdragon: vorthax, ashking: moragh, warlord, raidboss: malgor }; // v28 kendi dövüşü olan bosslar
function bossBrain(z, m, tgt, td, dt) {
  if (z.feast && z.feast.b === m) { if (m.stag > 0 && simT - (m.stagAt || 0) > 5) { m.stag = Math.max(0, m.stag - 12 * dt); if (simT - (m.stagS || 0) > .5) { m.stagS = simT; fx(z, { k: 'stag', id: m.id, v: Math.round(m.stag) }); } } z.mindM = m; mindOf(m); return gorvan(MZ, z, m, tgt, td, dt); } // v27 elle kurulmuş dövüş
  if (KING28[m.type] && z.def.boss === m.type && z.bossRoom && !m.ds) { if (m.stag > 0 && simT - (m.stagAt || 0) > 5) { m.stag = Math.max(0, m.stag - 12 * dt); if (simT - (m.stagS || 0) > .5) { m.stagS = simT; fx(z, { k: 'stag', id: m.id, v: Math.round(m.stag) }); } } z.mindM = m; mindOf(m); return KING28[m.type](MZ, z, m, tgt, td, dt); } // v28 buz sütunları / mantarlar
  z.mindM = m; const mind = mindOf(m);
  const hp = m.hp / m.mhp;
  if (!m.ph70 && hp < .7) { m.ph70 = 1; bossLine(z, m, 'p70'); m.shieldT = 1.6; m.stunT = 1.4; fx(z, { k: 'snd', n: 'roar', x: m.x, y: m.y }); fx(z, { k: 'nova', x: m.x, y: m.y, r: 6, c: 0xff8844, s: 'rite' });
    addsAround(z, m, 2 + Math.min(3, z.players.size)); for (const k in m.abilT) m.abilT[k] = Math.min(m.abilT[k], 2); return true; }
  if (!m.ph40 && hp < .4) { m.ph40 = 1; m.enrage = true; bossLine(z, m, 'p40'); m.shieldT = 2; m.stunT = 1.6; fx(z, { k: 'snd', n: 'roar', x: m.x, y: m.y }); fx(z, { k: 'boom', x: m.x, y: m.y, r: 6, c: 0xff3010, shake: 1 });
    addsAround(z, m, 3 + Math.min(4, z.players.size)); m.hazT = 2; return true; }
  if (!m.ph15 && hp < .15) { m.ph15 = 1; m.shieldT = 1.2; m.sigT = .4; bossLine(z, m, 'p15'); fx(z, { k: 'snd', n: 'roar', x: m.x, y: m.y }); fx(z, { k: 'boom', x: m.x, y: m.y, r: 7, c: 0xff1808, shake: 1 }); K.ringWave(z, m, 1); return true; } // v25 son direniş
  if (m.stag > 0 && simT - (m.stagAt || 0) > 5) { m.stag = Math.max(0, m.stag - 12 * dt); if (simT - (m.stagS || 0) > .5) { m.stagS = simT; fx(z, { k: 'stag', id: m.id, v: Math.round(m.stag) }); } }
  // kişiliğe özgü mekanik: kabus kademesi ve seviye ile sıklaşır ve güçlenir
  const kit = BOSS_KIT[m.type]; if (kit && !m.channel) { m.sigT = (m.sigT ?? 3) - dt * (1 + z.tier * .04); if (m.sigT <= 0) { const kk = 1 + z.tier * .06; let cd = 0, many = 0; for (const p of z.players) if (!p.dead && dist(p, m) < 12) many++; const cx = ctxOf(td, tgt.cls, many > 1), mvs = bossMoves(z, m), nm = mvs.map(v => v.id); for (const q of mind.order(nm, cx, (m.kitR ||= []).slice(0, nm.length * .7 | 0), mind.zeal())) { const e = mvs[nm.indexOf(q)]; if (q === m.kitL) continue; cd = e.v ? castMove(MV, z, m, e.v, kk) : e.f(z, m, kk); if (cd) { m.kitL = q; m.kitR.unshift(q); m.kitR.length = Math.min(24, m.kitR.length); mind.begin(q, cx); if (!e.v) feint(z, m, kk); else { cd *= 1.45; const nx = m.ph40 && R() < .3 && m.deck.find(v => v !== e.v && v.ph === 1 && R() < .4); /* son faz: iki hamle zincirlenir */ if (nx) later(cd * .4, () => { if (m.alive && !(m.stagOn > simT)) castMove(MV, z, m, nx, kk, .7); }); } break; } } m.sigT = Math.max(3, (cd || 3) * .55) * (m.enrage ? .75 : 1); if (cd) return true; } } // v25: hamleyi öğrenen akıl seçer (aynısı art arda gelmez); bekleme hamle süresinin ~yarısı
  m.adT = (m.adT ?? 8) - dt; if (m.adT <= 0) { m.adT = 7; bossAdapt(z, m); }
  // Grim Dawn gibi: savaş uzadıkça boss güçlenir (3 dk sonra her 20 sn +%12 hasar, en çok +%120)
  m.fightT = (m.fightT || 0) + dt; if (m.fightT > 180 && (m.furyT = (m.furyT ?? 0) - dt) <= 0) { m.furyT = 20; m.fury = Math.min(10, (m.fury || 0) + 1); m.dmg = (m.baseDmg ??= m.dmg) * (1 + m.fury * .12); fx(z, { k: 'say', id: m.id, s: m.fury === 1 ? 'Sabrım tükeniyor!' : 'Öfkem büyüyor!', b: 1 }); fx(z, { k: 'nova', x: m.x, y: m.y, r: 4, c: 0xff2000, s: 'rite' }); }
  // son faz: oyuncuların ayağının altına uyarılı patlamalar
  if (m.ph40) { m.hazT -= dt; if (m.hazT <= 0) { m.hazT = 3.2; for (const p of z.players) { if (p.dead || dist(p, m) > 22) continue; const A = aim(z, m, p, 1.2), x = A.x + (R() - .5) * 2.4, y = A.y + (R() - .5) * 2.4; warn(z, x, y, 2.2, 1.2, () => { hurtPlayersIn(z, x, y, 2.2, m.dmg * .9, m.lvl, m); fx(z, { k: 'boom', x, y, r: 2.2, c: m.def.proj ? m.def.proj.color : 0xff5500 }); }, 0xff3300); } } }
  // akıllı hedef: arada en zayıf/uzaktan vuran oyuncuya geç
  m.swT = (m.swT ?? 5) - dt;
  if (m.swT <= 0) { m.swT = 4 + R() * 3; let best = null, bs = -1; for (const p of z.players) { if (p.dead || dist(p, m) > 16) continue; const sc = (1 - p.hp / p.stats.maxHp) * 40 + (p.cls === 'sorc' || p.cls === 'hunter' ? 15 : 0) + R() * 10; if (sc > bs) { bs = sc; best = p; } }
    if (best && best !== tgt && R() < .55) { m.target = best; fx(z, { k: 'say', id: m.id, s: D.pick(['Sıra sende, ' + best.name + '!', best.name + '… seni gördüm.', 'Önce sen, ' + best.name + '!']), b: 1 }); } }
  // kuşatıldıysa alan saldırısını öne al
  let near = 0; for (const p of z.players) if (!p.dead && dist(p, m) < 3.6) near++;
  if (near >= 2) for (const k of ['slam', 'nova', 'firenova']) if (m.abilT[k] > 1) { m.abilT[k] = Math.min(m.abilT[k], .2); break; }
  return false;
}
// ---------- Boss kişilikleri (her boss'un kendine özgü, seviye/kabus ile güçlenen mekaniği) ----------
function lineHit(z, m, x, y, a, l, w, dmg, extra = {}) { const ca = Math.cos(a), sa = Math.sin(a); for (const p of z.players) { if (p.dead) continue; const rx = p.x - x, ry = p.y - y, t = rx * ca + ry * sa, d = Math.abs(-rx * sa + ry * ca); if (t > -.5 && t < l && d < w) hurtPlayer(z, p, dmg, m.lvl, m, extra); } }
function warnLine(z, m, x, y, a, l, w, t, dmg, extra, c = 0xff2200) { fx(z, { k: 'line', x, y, a, l, t, w, c }); later(t, () => { if (m.alive) { lineHit(z, m, x, y, a, l, w, dmg, extra); for (let d = 1; d < l; d += 2.2) fx(z, { k: 'boom', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: w, c }); } }); }
const alivePl = (z, m, r = 26) => [...z.players].filter(p => !p.dead && dist(p, m) < r);
const BOSS_SIG = {
  // Kasap Gorvan: et kancası — en uzaktaki oyuncuyu yanına çeker (çizgiden kaçılabilir); öfkede kesimhane ızgaraları
  butcher(z, m, k) { const ps = alivePl(z, m).sort((a, b) => dist(b, m) - dist(a, m)), t = ps[0]; if (!t || dist(t, m) < 4) return 2;
    const a = Math.atan2(t.y - m.y, t.x - m.x), l = Math.min(16, dist(t, m) + 1); bossLine(z, m, 'summon'); fx(z, { k: 'say', id: m.id, s: D.pick(['Gel bakalım, ' + t.name + '!', 'Et kancası seni seçti!']), b: 1 }); m.stunT = .8; fx(z, { k: 'atk', id: m.id });
    fx(z, { k: 'line', x: m.x, y: m.y, a, l, t: .8, w: 1, c: 0xaa2200 }); later(.8, () => { if (!m.alive) return; for (const p of z.players) { if (p.dead) continue; const rx = p.x - m.x, ry = p.y - m.y, tt = rx * Math.cos(a) + ry * Math.sin(a), d = Math.abs(-rx * Math.sin(a) + ry * Math.cos(a)); if (tt > 0 && tt < l && d < 1.1) { const nx = m.x + Math.cos(a) * 1.8, ny = m.y + Math.sin(a) * 1.8; if (canStand(z, nx, ny)) { p.x = nx; p.y = ny; send(p, { t: 'tele', x: nx, y: ny }); } hurtPlayer(z, p, m.dmg * 1.2 * k, m.lvl, m); p.rootT = .8; fx(z, { k: 'boom', x: p.x, y: p.y, r: 1.2, c: 0xaa1010 }); break; } } });
    if (m.ph40) for (let i = 0; i < 2 + (z.tier / 3 | 0); i++) { const aa = R() * 6.28, x = m.x + Math.cos(aa) * 6, y = m.y + Math.sin(aa) * 6; warn(z, x, y, 2.4, 1.4, () => { hurtPlayersIn(z, x, y, 2.4, m.dmg * .8 * k, m.lvl, m); fx(z, { k: 'boom', x, y, r: 2.4, c: 0xff4400 }); }); }
    return 9; },
  // Kemik Kraliçe: kemik kafes — bir oyuncuyu kökler; bir müttefik yanına gelirse kafes kırılır. Kemik sarmalı.
  bonequeen(z, m, k) { const ps = alivePl(z, m); if (!ps.length) return 2; const t = D.pick(ps);
    t.rootT = 3; t.caged = 1; fx(z, { k: 'nova', x: t.x, y: t.y, r: 1.6, c: 0xddeeff, s: 'rite' }); fx(z, { k: 'say', id: m.id, s: t.name + ', kemiklerim seni tutsun.', b: 1 }); send(t, { t: 'msg', text: 'Kemik kafes! Bir dost yanına gelirse kırılır.', c: '#cdf' });
    const cx = t.x, cy = t.y; later(3, () => { if (t.caged && !t.dead) { hurtPlayer(z, t, m.dmg * 1.6 * k, m.lvl, m); fx(z, { k: 'boom', x: cx, y: cy, r: 1.8, c: 0xccddff }); } t.caged = 0; });
    const arms = 3 + (z.tier / 4 | 0); for (let w = 0; w < 6; w++) later(w * .25, () => { if (!m.alive) return; for (let i = 0; i < arms; i++) { const a = i / arms * 6.28 + w * .35, sp = 9; const pr = { id: EID++, x: m.x, y: m.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 2.2, size: .45, from: 'm', dmg: m.dmg * .55 * k, lvl: m.lvl, src: m, c: 0xddeeff }; z.projs.push(pr); fx(z, { k: 'proj', id: pr.id, x: pr.x, y: pr.y, vx: pr.vx, vy: pr.vy, c: pr.c, s: pr.size, from: 'm' }); } });
    return 11; },
  // Azgarath: kıyamet halkası — boss'un çevresi dışında her yer patlar (içeri koş!); iki oyuncuyu cehennem zinciriyle bağlar
  azgarath(z, m, k) { const ps = alivePl(z, m);
    if (ps.length >= 2 && R() < .5) { const [a, b] = ps.sort(() => R() - .5); fx(z, { k: 'tether', a: a.id, b: b.id, t: 6, c: 0xff3010 }); fx(z, { k: 'say', id: m.id, s: `${a.name} ve ${b.name}… zincirlendiniz.`, b: 1 });
      for (let i = 1; i <= 12; i++) later(i * .5, () => { if (a.dead || b.dead) return; if (dist(a, b) > 8) { hurtPlayer(z, a, m.dmg * .35 * k, m.lvl, m); hurtPlayer(z, b, m.dmg * .35 * k, m.lvl, m); } }); return 12; }
    fx(z, { k: 'say', id: m.id, s: 'Kıyamet halkası! Yanıma gelen yaşar.', b: 1 }); fx(z, { k: 'warn', x: m.x, y: m.y, r: 4.5, t: 2, c: 0x30ff60 });
    for (const p of ps) { if (dist(p, m) <= 4.5) continue; const x = p.x, y = p.y; warn(z, x, y, 3, 2, () => { if (dist({ x, y }, m) > 4.5) { hurtPlayersIn(z, x, y, 3, m.dmg * 2.2 * k, m.lvl, m); fx(z, { k: 'boom', x, y, r: 3, c: 0xff3300, meteor: 1, shake: 1 }); } }); }
    return 13; },
  // Kül Kralı Moragh (final): taç alevi (yalnız yanındaki halka güvenli), dönen kül fırtınası, kül ordusu
  ashking(z, m, k) { const ps = alivePl(z, m); if (!ps.length) return 2; const r = R();
    if (r < .4) { fx(z, { k: 'say', id: m.id, s: 'Taç alevleniyor! Yanıma gel… ya da yan.', b: 1 }); fx(z, { k: 'warn', x: m.x, y: m.y, r: 4, t: 2.2, c: 0x30ff60 });
      for (const p of ps) { if (dist(p, m) <= 4) continue; const x = p.x, y = p.y; warn(z, x, y, 3.2, 2.2, () => { if (dist({ x, y }, m) > 4) { hurtPlayersIn(z, x, y, 3.2, m.dmg * 2 * k, m.lvl, m); fx(z, { k: 'boom', x, y, r: 3.2, c: 0xff3a10, shake: 1 }); } }, 0xff3a10); } return 12; }
    if (r < .75) { const n = 5 + (z.tier / 3 | 0), base = R() * 6.28; fx(z, { k: 'say', id: m.id, s: 'Kül fırtınası!', b: 1 }); m.stunT = 1.5;
      for (let w = 0; w < 4; w++) later(w * .8, () => { if (!m.alive) return; for (let i = 0; i < n; i++) warnLine(z, m, m.x, m.y, base + i / n * 6.28 + w * .3, 16, 1.2, .9, m.dmg * 1.2 * k, {}, 0xff6020); }); return 12; }
    bossLine(z, m, 'summon'); for (let i = 0; i < 4 + (z.tier / 2 | 0); i++) { const a = i * 1.57 + R(), x = m.x + Math.cos(a) * 6, y = m.y + Math.sin(a) * 6; if (canStand(z, x, y)) { const s = spawnMon(z, D.pick(z.def.pool), x, y, m.lvl - 1, i === 0 ? 1 : 0, i === 0 ? ['fast'] : [], { noRespawn: 1 }); if (s) s.aggro = 40; fx(z, { k: 'boom', x, y, r: 1.4, c: 0xff3a10 }); } }
    return 10; },
  // Hrimvald: dönen buz haçı (çizgilerden kaç), donmuş zemin
  frostking(z, m, k) { const n = 4 + (z.tier / 3 | 0), base = R() * 6.28; fx(z, { k: 'say', id: m.id, s: 'Kış her yönden gelir.', b: 1 }); m.stunT = 1.2;
    for (let w = 0; w < 3; w++) later(w * .9, () => { if (!m.alive) return; for (let i = 0; i < n; i++) warnLine(z, m, m.x, m.y, base + i / n * 6.28 + w * .4, 14, 1.1, .9, m.dmg * 1.1 * k, { slow: 50 }, 0x88ccff); });
    return 12; },
  // Mantar Kral: patlayıcı mantarlar (4 sn içinde öldürülmezse patlar) ve kendini iyileştiren spor ayini (hasarla bölünür)
  mushking(z, m, k) { if (m.hp < m.mhp * .6 && R() < .5) { m.channel = { t: 3, need: m.mhp * .06 * (1 + z.tier * .05), got: 0 }; m.stunT = 3; fx(z, { k: 'say', id: m.id, s: 'Sporlar… beni iyileştirin!', b: 1 }); fx(z, { k: 'nova', x: m.x, y: m.y, r: 3, c: 0x88ff44, s: 'rite' });
      later(3, () => { if (!m.alive || !m.channel) return; m.hp = Math.min(m.mhp, m.hp + m.mhp * .12); fx(z, { k: 'heal', id: m.id, x: m.x, y: m.y }); m.channel = null; }); return 14; }
    const c = 3 + (z.tier / 3 | 0); for (let i = 0; i < c; i++) { const a = R() * 6.28, x = m.x + Math.cos(a) * (3 + R() * 4), y = m.y + Math.sin(a) * (3 + R() * 4); if (!canStand(z, x, y)) continue; const sp = spawnMon(z, 'spikyblob', x, y, m.lvl); if (!sp) continue; sp.noRespawn = 1; sp.mhp = sp.hp = sp.mhp * .25; sp.speed = 0;
      later(4, () => { if (sp.alive && z.mons.has(sp.id)) { hurtPlayersIn(z, sp.x, sp.y, 3, m.dmg * 1.3 * k, m.lvl, m, { poison: 1 }); fx(z, { k: 'boom', x: sp.x, y: sp.y, r: 3, c: 0x88ff22 }); killMon(z, sp, null); } }); fx(z, { k: 'warn', x, y, r: 3, t: 4, c: 0x88ff22 }); }
    return 10; },
  // Vorthax: göğe yükselir (dokunulmaz), arenayı ateş çizgileriyle tarar, iner; ateş nefesi konisi
  ashdragon(z, m, k) { if (R() < .45) { m.shieldT = 4.2; m.stunT = 4.2; fx(z, { k: 'say', id: m.id, s: 'Gökyüzü benim!', b: 1 }); fx(z, { k: 'snd', n: 'roar', x: m.x, y: m.y });
      for (let w = 0; w < 4; w++) later(.6 + w * .9, () => { if (!m.alive) return; const t = D.pick(alivePl(z, m, 30)); if (!t) return; const a = R() * 6.28, sx = t.x - Math.cos(a) * 8, sy = t.y - Math.sin(a) * 8; warnLine(z, m, sx, sy, a, 16, 1.4, 1, m.dmg * 1.5 * k, {}, 0xff5511); }); return 14; }
    const t = m.target; if (!t) return 2; const a0 = Math.atan2(t.y - m.y, t.x - m.x); m.stunT = 1.3; fx(z, { k: 'atk', id: m.id }); fx(z, { k: 'say', id: m.id, s: 'Yan!', b: 1 });
    for (let i = -2; i <= 2; i++) warnLine(z, m, m.x, m.y, a0 + i * .22, 11, 1.2, 1.1, m.dmg * 1.4 * k, {}, 0xff6611); return 9; },
  // Kül Savaş Lordu: kalkan duvarı (önden hasarı engeller, arkasına dolaş) + savaş borusu (eklentileri güçlendirir)
  warlord(z, m, k) { m.frontGuardT = 5; fx(z, { k: 'say', id: m.id, s: 'Kalkanlar! Arkama geçemezsiniz!', b: 1 }); fx(z, { k: 'nova', x: m.x, y: m.y, r: 2.5, c: 0xc0c0c0, s: 'rite' });
    for (const o of z.mons.values()) if (o !== m && o.alive && dist(o, m) < 12) { o.buffT = 6; } addsAround(z, m, 2 + (z.tier / 4 | 0)); return 12; },
};
// ---------- v20 Boss hamle setleri: her bekçinin kendine özgü 3-4 hamlesi; ortak saldırılar (meteor/nova/çağırma…) bosslarda kapalı ----------
// Her hamle bekleme süresi (sn) döner; 0 = şu an uygun değil (sıradaki denenir). Aynı hamle art arda gelmez.
function warnCone(z, m, a0, half, len, t, dmg, c, extra = {}) { for (let a = -half; a <= half + 1e-6; a += .2) warnLine(z, m, m.x, m.y, a0 + a, len, 1.1, t, dmg, extra, c); }
function knock(z, p, fx0, fy0, d) { const a = Math.atan2(p.y - fy0, p.x - fx0); for (let i = 0; i < 10; i++) { const nx = p.x + Math.cos(a) * d / 10, ny = p.y + Math.sin(a) * d / 10; if (!canStand(z, nx, ny)) break; p.x = nx; p.y = ny; } send(p, { t: 'tele', x: p.x, y: p.y }); }
const say = (z, m, s) => fx(z, { k: 'say', id: m.id, s, b: 1 });
const bossTgt = (z, m) => (m.target && !m.target.dead && m.target.zone === z ? m.target : D.pick(alivePl(z, m)));
const K = {
  cleave(z, m, k) { const t = bossTgt(z, m); if (!t || dist(t, m) > 7) return 0; const a = Math.atan2(t.y - m.y, t.x - m.x); m.stunT = 1; fx(z, { k: 'atk', id: m.id }); say(z, m, D.pick(['Satır iner!', 'Doğranacaksın!'])); warnCone(z, m, a, .9, 6, 1, m.dmg * 1.7 * k, 0xcc2200); return 6; },
  devour(z, m, k) { const ps = alivePl(z, m, 16).sort((a, b) => a.hp / a.stats.maxHp - b.hp / b.stats.maxHp), t = ps[0]; if (!t) return 0; const x = t.x, y = t.y; say(z, m, `${t.name}… kokunu aldım!`); m.stunT = 1.2;
    warn(z, x, y, 2.6, 1.1, () => { if (!m.alive || !canStand(z, x, y)) return; m.x = x; m.y = y; let hit = 0; for (const p of z.players) if (!p.dead && Math.hypot(p.x - x, p.y - y) <= 3) { hurtPlayer(z, p, m.dmg * 1.5 * k, m.lvl, m); hit = 1; } if (hit) { m.hp = Math.min(m.mhp, m.hp + m.mhp * .03); fx(z, { k: 'heal', id: m.id, x: m.x, y: m.y }); } fx(z, { k: 'boom', x, y, r: 2.6, c: 0x991100, shake: 1 }); }, 0x991100); return 8; },
  sporeCloud(z, m, k) { const ps = alivePl(z, m); if (!ps.length) return 0; say(z, m, 'Nefes al… sporlarımı!'); for (const p of ps.slice(0, 3)) { const { x, y } = aim(z, m, p, 1); fx(z, { k: 'warn', x, y, r: 2.6, t: 6, c: 0x66cc22 });
      for (let i = 1; i <= 6; i++) later(i, () => { if (m.alive) hurtPlayersIn(z, x, y, 2.6, m.dmg * .3 * k, m.lvl, m, { slow: 30 }); }); fx(z, { k: 'nova', x, y, r: 2.6, c: 0x66cc22, s: 'rite' }); } return 7; },
  rootLine(z, m, k) { const t = bossTgt(z, m); if (!t) return 0; const a = Math.atan2(t.y - m.y, t.x - m.x); say(z, m, 'Kökler, tutun onu!'); warnLine(z, m, m.x, m.y, a, 15, 1.6, 1.1, m.dmg * 1.1 * k, { slow: 80 }, 0x5a8a22);
    later(1.1, () => { for (const p of z.players) { if (p.dead) continue; const rx = p.x - m.x, ry = p.y - m.y, tt = rx * Math.cos(a) + ry * Math.sin(a), d = Math.abs(-rx * Math.sin(a) + ry * Math.cos(a)); if (tt > 0 && tt < 15 && d < 1.2) { p.rootT = 1.6; send(p, { t: 'msg', text: 'Köklere takıldın!', c: '#9c6' }); } } }); return 6; },
  lullaby(z, m, k) { say(z, m, 'Uyu… yavrum… uyu…'); fx(z, { k: 'warn', x: m.x, y: m.y, r: 7, t: 2.4, c: 0xaa66ff }); fx(z, { k: 'snd', n: 'summon', x: m.x, y: m.y });
    const x = m.x, y = m.y; later(2.4, () => { if (!m.alive) return; for (const p of z.players) if (!p.dead && Math.hypot(p.x - x, p.y - y) < 7) { p.rootT = 2; hurtPlayer(z, p, m.dmg * .9 * k, m.lvl, m); send(p, { t: 'msg', text: 'Ninniye kapıldın… uyuyakaldın!', c: '#c9f' }); } fx(z, { k: 'nova', x, y, r: 7, c: 0xaa66ff, s: 'rite' }); }); return 8; },
  mourners(z, m, k) { const ps = alivePl(z, m); if (!ps.length) return 0; say(z, m, 'Çocuklarım… gelin…'); for (let i = 0; i < Math.min(3, 1 + ps.length); i++) { const t = ps[i % ps.length], a = R() * 6.28, x = t.x + Math.cos(a) * 5, y = t.y + Math.sin(a) * 5; if (!canStand(z, x, y)) continue;
      const g = spawnMon(z, 'whirl', x, y, m.lvl, 0, [], { noRespawn: 1, nm: 'Yas Gölgesi' }); if (!g) continue; g.speed *= .7; g.target = t; fx(z, { k: 'warn', x, y, r: 3, t: 5, c: 0xaa66ff });
      later(5, () => { if (g.alive && z.mons.has(g.id)) { hurtPlayersIn(z, g.x, g.y, 3, m.dmg * 1.4 * k, m.lvl, m); fx(z, { k: 'boom', x: g.x, y: g.y, r: 3, c: 0xaa66ff }); killMon(z, g, null); } }); } return 10; },
  icicles(z, m, k) { const ps = alivePl(z, m); if (!ps.length) return 0; say(z, m, 'Gök buz ağlıyor.'); for (let i = 0; i < 4 + ps.length * 2; i++) { const t = aim(z, m, ps[i % ps.length], 1), x = t.x + (R() - .5) * 6, y = t.y + (R() - .5) * 6;
      warn(z, x, y, 1.8, 1.2 + i * .08, () => { hurtPlayersIn(z, x, y, 1.8, m.dmg * 1.2 * k, m.lvl, m, { slow: 50 }); fx(z, { k: 'boom', x, y, r: 1.8, c: 0x9fd8ff }); }, 0x66aaff); } return 7; },
  stillFreeze(z, m, k) { say(z, m, 'Kımıldamayan donar!'); for (const p of z.players) if (!p.dead) send(p, { t: 'msg', text: '❄ Hareket et! Duran donar.', c: '#9df', big: 1 });
    for (let w = 1; w <= 3; w++) { const pos = new Map(); later(w * 1.5 - .9, () => { for (const p of z.players) pos.set(p, [p.x, p.y]); }); later(w * 1.5, () => { if (!m.alive) return; for (const p of z.players) { const o = pos.get(p); if (!p.dead && o && Math.hypot(p.x - o[0], p.y - o[1]) < .6 && dist(p, m) < 26) { p.rootT = 1.4; hurtPlayer(z, p, m.dmg * .7 * k, m.lvl, m, { slow: 60 }); fx(z, { k: 'nova', x: p.x, y: p.y, r: 1.4, c: 0xbfe8ff, s: 'rite' }); } } }); } return 9; },
  wrathCharge(z, m, k) { const t = bossTgt(z, m); if (!t) return 0; say(z, m, 'ÖFKE!'); m.stunT = 3.2;
    for (let i = 0; i < 3; i++) later(i * 1.05, () => { if (!m.alive || t.dead) return; const a = Math.atan2(t.y - m.y, t.x - m.x), l = Math.min(14, dist(t, m) + 2), sx = m.x, sy = m.y; warnLine(z, m, sx, sy, a, l, 1.8, .8, m.dmg * 1.5 * k, {}, 0xff3300);
      later(.8, () => { if (!m.alive) return; for (let d = l; d > 0; d -= .5) { const nx = sx + Math.cos(a) * d, ny = sy + Math.sin(a) * d; if (canStand(z, nx, ny)) { m.x = nx; m.y = ny; break; } } fx(z, { k: 'boom', x: m.x, y: m.y, r: 2, c: 0xff4400 }); }); }); return 9; },
  lavaRifts(z, m, k) { if (m.hp > m.mhp * .7) return 0; say(z, m, 'Yer yarılsın!'); const ps = alivePl(z, m); for (let i = 0; i < 3; i++) { const t = ps[i % Math.max(1, ps.length)] || m, a = R() * 6.28, sx = t.x - Math.cos(a) * 10, sy = t.y - Math.sin(a) * 10; warnLine(z, m, sx, sy, a, 20, 1.6, 1.3 + i * .3, m.dmg * 1.6 * k, {}, 0xff5500); } return 8; },
  tailSweep(z, m, k) { if (!alivePl(z, m, 5).length) return 0; say(z, m, 'Kuyruğuma dokunma!'); fx(z, { k: 'warn', x: m.x, y: m.y, r: 5, t: .9, c: 0xff8800 }); const x = m.x, y = m.y;
    later(.9, () => { if (!m.alive) return; for (const p of z.players) if (!p.dead && Math.hypot(p.x - x, p.y - y) < 5) { hurtPlayer(z, p, m.dmg * 1.2 * k, m.lvl, m); knock(z, p, x, y, 5); } fx(z, { k: 'nova', x, y, r: 5, c: 0xff8800, s: 'rite' }); }); return 6; },
  brood(z, m, k) { if (m.hp > m.mhp * .55 || (m.broodT || 0) > simT) return 0; m.broodT = simT + 25; say(z, m, 'Yavrularım, yakın onları!'); for (let i = 0; i < 3 + (z.tier / 4 | 0); i++) { const a = i * 2.1, x = m.x + Math.cos(a) * 4, y = m.y + Math.sin(a) * 4; if (canStand(z, x, y)) spawnMon(z, 'dragonling', x, y, m.lvl - 1, 0, [], { noRespawn: 1 }); } return 5; },
  echoes(z, m, k) { if (m.hp > m.mhp * .5) return 0; const pick = D.pick([['butcher', 'Gorvan\'ın açlığı!'], ['icicles', 'Hrimvald\'ın kışı!'], ['lullaby', 'Ysolde\'nin ninnisi!'], ['wrathCharge', 'Azgarath\'ın öfkesi!'], ['sporeCloud', 'Mantar Kral\'ın gururu!']]);
    say(z, m, 'Altı günah benimle: ' + pick[1]); return pick[0] === 'butcher' ? BOSS_SIG.butcher(z, m, k) : K[pick[0]](z, m, k) || 6; },
  soulPull(z, m, k) { const ps = alivePl(z, m, 18); if (!ps.length) return 0; say(z, m, 'Ruhunu bana ver!'); for (const p of ps) { const a = Math.atan2(m.y - p.y, m.x - p.x), d = Math.max(0, dist(p, m) - 2.5); knock(z, p, p.x - Math.cos(a), p.y - Math.sin(a), Math.min(5, d)); }
    fx(z, { k: 'warn', x: m.x, y: m.y, r: 4.5, t: 2.4, c: 0x8844ff }); const x = m.x, y = m.y; later(2.4, () => { if (!m.alive) return; hurtPlayersIn(z, x, y, 4.5, m.dmg * 2.1 * k, m.lvl, m); fx(z, { k: 'boom', x, y, r: 4.5, c: 0x8844ff, shake: 1 }); }); return 9; },
  shades(z, m, k) { if ((m.shadeT || 0) > simT) return 0; m.shadeT = simT + 22; say(z, m, 'Yuttuğum ruhlar, kalkın!'); const ids = []; for (let i = 0; i < 3; i++) { const a = i * 2.09, x = m.x + Math.cos(a) * 6, y = m.y + Math.sin(a) * 6; if (!canStand(z, x, y)) continue; const g = spawnMon(z, 'whirl', x, y, m.lvl, 1, [], { noRespawn: 1, nm: 'Ruh Kopyası' }); if (g) ids.push(g.id); }
    m.shieldT = 9; for (let i = 1; i <= 18; i++) later(i * .5, () => { if (m.alive && m.shieldT > 0 && !ids.some(id => z.mons.has(id))) { m.shieldT = 0; say(z, m, 'Ruhlarım… dağıldı!'); } }); return 6; },
  soulOrbs(z, m, k) { say(z, m, 'Ruh küreleri!'); const arms = 8 + (z.tier / 3 | 0); for (let w = 0; w < 2; w++) later(w * .7, () => { if (!m.alive) return; for (let i = 0; i < arms; i++) { const a = i / arms * 6.28 + w * .4, sp = 6; const pr = { id: EID++, x: m.x, y: m.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 3, size: .55, from: 'm', dmg: m.dmg * .6 * k, lvl: m.lvl, src: m, c: 0x9966ff }; z.projs.push(pr); fx(z, { k: 'proj', id: pr.id, x: pr.x, y: pr.y, vx: pr.vx, vy: pr.vy, c: pr.c, s: pr.size, from: 'm' }); } }); return 6; },
  // ---------- v25 yeni hamleler ----------
  ringWave(z, m, k) { say(z, m, D.pick(['Zemin bile bana itaat eder!', 'Dalga dalga ezileceksiniz!'])); m.stunT = 1; const x = m.x, y = m.y; // iç içe büyüyen halkalar: aradaki güvenli kuşakta dur
    for (let w = 0; w < 3; w++) { const r0 = 2.5 + w * 3.6; fx(z, { k: 'ring', x, y, r: r0 + 1.8, r0, t: 1 + w * .55, c: 0xff5a20 }); later(1 + w * .55, () => { if (!m.alive) return; for (const p of z.players) { const d = Math.hypot(p.x - x, p.y - y); if (!p.dead && d > r0 && d < r0 + 1.8) hurtPlayer(z, p, m.dmg * 1.2 * k, m.lvl, m); } fx(z, { k: 'nova', x, y, r: r0 + 1.8, c: 0xff5a20 }); }); } return 8; },
  healLink(z, m, k) { if (m.hp > m.mhp * .8 || (m.hlT || 0) > simT) return 0; m.hlT = simT + 28; say(z, m, 'Kanınızı bana verin, kullarım!'); const ids = [];
    for (let i = 0; i < 2 + Math.min(2, z.players.size); i++) { const a = i * 2.1 + R(), x = m.x + Math.cos(a) * 7, y = m.y + Math.sin(a) * 7; if (!canStand(z, x, y)) continue; const g = spawnMon(z, z.def.theme === 2 ? 'cultist' : 'bonepriest', x, y, m.lvl, 0, [], { noRespawn: 1, nm: 'Kan Bağı Rahibi' }); if (!g) continue; g.hp = g.mhp = Math.min(g.mhp, m.mhp * .03); g.speed = 0; ids.push(g.id); fx(z, { k: 'tether', a: m.id, b: g.id, t: 12, c: 0xff2040 }); }
    msgZone(z, '🩸 Rahipler bossu iyileştiriyor — önce onları kes!', '#ff8090'); for (let i = 1; i <= 12; i++) later(i, () => { if (!m.alive) return; const n = ids.filter(id => z.mons.has(id)).length; if (n) { m.hp = Math.min(m.mhp, m.hp + m.mhp * .006 * n); if (i % 3 === 0) fx(z, { k: 'heal', id: m.id, x: m.x, y: m.y }); } }); return 7; },
  twins(z, m, k) { if (m.hp > m.mhp * .6 || (m.twT || 0) > simT) return 0; m.twT = simT + 40; say(z, m, 'Hangisi benim?'); const T = []; for (const o of [-1, 1]) { const x = m.x + o * 4, y = m.y; if (!canStand(z, x, y)) continue; const g = spawnMon(z, m.type, x, y, m.lvl, 0, [], { noRespawn: 1, nm: m.def.name + ' (Yansı)', def: { ...m.def, boss: false, abil: null, xp: 20 }, elite: 1, rw: .2 }); g.hp = g.mhp = m.mhp * .06; g.dmg = m.dmg * .5; g.size = m.size * .8; g.target = m.target; T.push(g); }
    m.shieldT = 14; msgZone(z, '👥 İki yansıyı 5 sn arayla öldür — yoksa kalan bossu besler!', '#d0a0ff'); let first = 0, done = 0;
    for (let i = 1; i <= 28; i++) later(i * .5, () => { if (done || !m.alive) return; const n = T.filter(g => z.mons.has(g.id)); if (!n.length) { done = 1; m.shieldT = 0; m.stag = 0; m.stunT = 2.5; m.vulnT = 4; m.vulnP = 30; say(z, m, 'Yansılarım… kırıldı!'); return; } if (n.length === 1) { first ||= simT; if (simT - first > 5) { done = 1; const g = n[0]; m.hp = Math.min(m.mhp, m.hp + m.mhp * .05); m.shieldT = 0; fx(z, { k: 'heal', id: m.id, x: m.x, y: m.y }); say(z, m, 'Geri dön bana!'); killMon(z, g, null); } } }); return 9; },
  hunt(z, m, k) { const t = bossTgt(z, m); if (!t) return 0; say(z, m, `${t.name}! KAÇ!`); send(t, { t: 'msg', text: '👁 Av sensin! 5 sn kaç, yorulunca savunmasız kalacak.', c: '#ff7050', big: 1 }); fx(z, { k: 'tether', a: m.id, b: t.id, t: 5, c: 0xff2010 }); const s0 = m.speed; m.speed = s0 * 1.7; let hit = 0;
    for (let i = 1; i <= 20; i++) later(i * .25, () => { if (!m.alive || hit) return; m.target = t; if (!t.dead && dist(t, m) < 2.6) { hit = 1; hurtPlayer(z, t, m.dmg * 1.8 * k, m.lvl, m); knock(z, t, m.x, m.y, 4); } }); later(5.1, () => { if (!m.alive) return; m.speed = s0; if (!hit) { m.stunT = 2.6; m.vulnT = 2.6; m.vulnP = 25; say(z, m, 'Hhh… nefesim…'); } }); return 11; },
  blizzard(z, m, k) { say(z, m, 'Sığınak ara… bulabilirsen.'); const ps = alivePl(z, m), S = []; for (let i = 0; i < 3; i++) { const t = ps[i % Math.max(1, ps.length)] || m, a = R() * 6.28, r = 3 + R() * 3, x = t.x + Math.cos(a) * r, y = t.y + Math.sin(a) * r; if (canStand(z, x, y)) S.push([x, y]); } if (!S.length) return 0;
    for (const [x, y] of S) fx(z, { k: 'warn', x, y, r: 2.4, t: 2.6, c: 0x30ff60 }); m.stunT = 2.6; later(2.6, () => { if (!m.alive) return; for (const p of z.players) if (!p.dead && dist(p, m) < 26 && !S.some(([x, y]) => Math.hypot(p.x - x, p.y - y) < 2.5)) { hurtPlayer(z, p, m.dmg * 2 * k, m.lvl, m, { slow: 60 }); fx(z, { k: 'nova', x: p.x, y: p.y, r: 1.6, c: 0xbfe8ff, s: 'rite' }); } fx(z, { k: 'nova', x: m.x, y: m.y, r: 14, c: 0xbfe8ff }); fx(z, { k: 'boom', x: m.x, y: m.y, r: 5, c: 0xbfe8ff, shake: 1 }); }); return 10; },
  carpet(z, m, k) { say(z, m, 'Yuvamı küle çeviririm, sizi de!'); m.stunT = 1; const a = R() < .5 ? 0 : 1.5708, t0 = bossTgt(z, m), t = t0 ? aim(z, m, t0, 1) : m, nx = -Math.sin(a), ny = Math.cos(a), cx = t.x, cy = t.y; for (let h = 0; h < 2; h++) later(h * 1.3, () => { if (!m.alive) return; for (let i = -3; i <= 3; i++) if (((i + 4) & 1) === h) warnLine(z, m, cx + nx * i * 2.6 - Math.cos(a) * 10, cy + ny * i * 2.6 - Math.sin(a) * 10, a, 20, 1.3, 1.15, m.dmg * 1.4 * k, {}, 0xff5511); }); return 9; },
  banner(z, m, k) { if ((m.bnT || 0) > simT) return 0; const x = m.x + 3, y = m.y + 2; if (!canStand(z, x, y)) return 0; m.bnT = simT + 24; say(z, m, 'Sancağı dikin!'); const g = spawnMon(z, 'skeleton', x, y, m.lvl, 1, [], { noRespawn: 1, nm: '⚑ Sancaktar' }); g.speed = 0; g.hp = g.mhp = g.mhp * .6; fx(z, { k: 'tether', a: m.id, b: g.id, t: 12, c: 0xffa020 });
    msgZone(z, '⚑ Sancaktar yaşadıkça ordu durmaz!', '#ffb050'); for (let i = 1; i <= 6; i++) later(i * 2, () => { if (!m.alive || !z.mons.has(g.id)) return; for (const o of z.mons.values()) if (o.alive && dist(o, g) < 14) o.buffT = 2.5; if (i % 2) addsAround(z, m, 1); }); return 8; },
  spearRain(z, m, k) { const ps = alivePl(z, m); if (!ps.length) return 0; say(z, m, 'Mızraklar, yağın!'); for (const p of ps) for (let i = 0; i < 3; i++) { const x = p.x + (R() - .5) * 6, y = p.y + (R() - .5) * 6; warn(z, x, y, 2, 1 + i * .35, () => { hurtPlayersIn(z, x, y, 2, m.dmg * 1.1 * k, m.lvl, m); fx(z, { k: 'boom', x, y, r: 2, c: 0xd0d0d0 }); }, 0xcccccc); } return 7; },
};
const BOSS_KIT = {
  butcher: [BOSS_SIG.butcher, K.cleave, K.hunt, K.devour, K.ringWave],
  mushking: [BOSS_SIG.mushking, K.sporeCloud, K.rootLine, K.ringWave, K.healLink],
  bonequeen: [BOSS_SIG.bonequeen, K.lullaby, K.healLink, K.mourners, K.twins],
  frostking: [BOSS_SIG.frostking, K.icicles, K.blizzard, K.stillFreeze, K.ringWave],
  azgarath: [BOSS_SIG.azgarath, K.wrathCharge, K.lavaRifts, K.hunt, K.healLink, K.carpet],
  ashdragon: [BOSS_SIG.ashdragon, K.tailSweep, K.carpet, K.brood, K.ringWave],
  ashking: [BOSS_SIG.ashking, K.echoes, K.carpet, K.twins, K.healLink, K.ringWave],
  raidboss: [K.soulPull, K.shades, K.soulOrbs, K.twins, K.healLink, K.ringWave, K.hunt],
  warlord: [BOSS_SIG.warlord, K.spearRain, K.banner, K.wrathCharge],
};
const SIGS = {};
/** v25 koreografi araçları (moves25.js) */
const MV = { later, R, fx, hurtPlayer, canStand, aim, knock, send, say, alivePl, bossTgt, pick: D.pick, now: () => simT, msg: (z, s) => msgZone(z, s, '#ffb060'),
  shuffle: a => { for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; },
  watch(z, m, q, t) { for (const p of z.players) if (!p.dead && p.hab && inShape(q, p.x, p.y)) { const X = p.x, Y = p.y; later(t, () => p.hab.learn(X - m.x, Y - m.y, p.x - X, p.y - Y)); } }, // kaçış alışkanlığını öğrenir
  spawn(z, x, y, m) { const g = spawnMon(z, D.pick(z.def.pool || ['zombie']), x, y, m.lvl, 0, [], { noRespawn: 1 }); if (g) { g.target = m.target; g.aggro = 30; } return g; },
  shot(z, m, a, sp, mul, mv) { const p = { id: EID++, x: m.x, y: m.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 14 / sp, size: .32, from: 'm', dmg: m.dmg * mul, lvl: m.lvl, slow: mv.ex.slow, src: m, c: mv.c }; z.projs.push(p); fx(z, { k: 'proj', id: p.id, x: p.x, y: p.y, vx: p.vx, vy: p.vy, c: p.c, s: p.size, l: p.life }); } };
/** dövüşün hamle listesi: eski imza hamleleri + faz ilerledikçe açılan deste */
function bossMoves(z, m) {
  const ph = m.hp < m.mhp * .4 ? 3 : m.hp < m.mhp * .7 ? 2 : 1, D1 = m.deck ||= [];
  while ((m.deckP || 0) < ph) { m.deckP = (m.deckP || 0) + 1; drawMoves(m.type, D1, m.deckP, m.deckP === 1 ? 6 : 4, mindOf(m).mem.m, R); }
  return [...(BOSS_KIT[m.type] || []).map((f, i) => ({ id: f.name + i, f })), ...D1.map(v => ({ id: v.id, v }))];
}
/** Boss uyarlanır: oyuncular uzaktan vuruyorsa yaklaşır (kanca/hücum), yakında kuşatıyorsa itici alan saldırılarına geçer */
function bossAdapt(z, m) { const r = m.rngD || 0, l = m.melD || 0, t = r + l; if (t < m.mhp * .05) return; const sh = r / t; m.rngD = m.melD = 0;
  const mode = sh > .6 ? 'av' : sh < .35 ? 'it' : null; if (!mode || mode === m.mode) return; m.mode = mode;
  fx(z, { k: 'say', id: m.id, s: mode === 'av' ? D.pick(['Uzaktan saklanamazsınız!', 'Korkaklar… gelin buraya!']) : D.pick(['Çok yakındasınız!', 'Etrafımdan çekilin!']), b: 1 });
  if (mode === 'av') { if (m.abilT.charge != null) m.abilT.charge = Math.min(m.abilT.charge, .5); m.sigT = Math.min(m.sigT || 0, 1); }
  else for (const k of ['slam', 'nova', 'firenova']) if (m.abilT[k] != null) m.abilT[k] = Math.min(m.abilT[k], .5); }
function addsAround(z, m, n) { const pool = z.def.pool || ['zombie']; for (let i = 0; i < n; i++) { const a = i / n * 6.28, x = m.x + Math.cos(a) * 3.5, y = m.y + Math.sin(a) * 3.5; if (canStand(z, x, y)) { const a2 = spawnMon(z, D.pick(pool), x, y, m.lvl); if (a2) { a2.target = m.target; a2.aggro = 30; a2.noRespawn = 1; } fx(z, { k: 'boom', x, y, r: 1.2, c: 0x8844ff }); } } }
function bossAbility(z, m, tgt, td, dt) {
  for (const k in m.abilT) m.abilT[k] -= dt * (m.enrage ? 1.35 : 1);
  const ready = Object.keys(m.abilT).filter(k => m.abilT[k] <= 0);
  if (!ready.length || m.wind > 0) return false;
  const ab = D.pick(ready); m.abilT[ab] = { charge: 7, slam: 6, nova: 8, summon: 16, volley: 6, meteor: 9, firenova: 8 }[ab] + R() * 2;
  if (ab === 'charge') {
    if (td < 4) { m.abilT[ab] = 1; return false; }
    const a = Math.atan2(tgt.y - m.y, tgt.x - m.x); m.stunT = .7; fx(z, { k: 'atk', id: m.id }); fx(z, { k: 'snd', n: 'roar', x: m.x, y: m.y });
    fx(z, { k: 'line', x: m.x, y: m.y, a, l: Math.min(td + 3, 14), t: .7 });
    later(.7, () => { if (m.alive) m.charge = { vx: Math.cos(a) * 20, vy: Math.sin(a) * 20, t: Math.min(td + 3, 14) / 20, hit: new Set() }; });
  } else if (ab === 'slam') {
    fx(z, { k: 'atk', id: m.id }); m.stunT = 1;
    warn(z, m.x, m.y, 5, 1, () => { hurtPlayersIn(z, m.x, m.y, 5, m.dmg * 1.9, m.lvl, m); fx(z, { k: 'boom', x: m.x, y: m.y, r: 5, c: 0xaa5522, shake: 1 }); });
  } else if (ab === 'nova') {
    m.stunT = 1; warn(z, m.x, m.y, 8, 1.1, () => { hurtPlayersIn(z, m.x, m.y, 8, m.dmg * 1.4, m.lvl, m, { slow: 45 }); fx(z, { k: 'boom', x: m.x, y: m.y, r: 8, c: 0x99ccff, shake: 1 }); }, 0x66aaff);
  } else if (ab === 'summon') {
    fx(z, { k: 'snd', n: 'summon', x: m.x, y: m.y }); bossLine(z, m, 'summon');
    for (let i = 0; i < 4 + (m.enrage ? 2 : 0); i++) { const a = i / 4 * 6.28, x = m.x + Math.cos(a) * 3, y = m.y + Math.sin(a) * 3; if (canStand(z, x, y)) { spawnMon(z, D.pick(z.def.pool || ['zombie']), x, y, m.lvl); fx(z, { k: 'boom', x, y, r: 1.2, c: 0x8844ff }); } }
  } else if (ab === 'volley' || ab === 'firenova') {
    const n = ab === 'volley' ? 10 : 16; fx(z, { k: 'atk', id: m.id });
    const pr = m.def.proj || { speed: 12, color: 0xff5511, size: .55 };
    for (let i = 0; i < n; i++) { const a = i / n * 6.28 + R() * .2; const p = { id: EID++, x: m.x, y: m.y, vx: Math.cos(a) * pr.speed * .8, vy: Math.sin(a) * pr.speed * .8, life: 2, size: .55, from: 'm', dmg: m.dmg * .8, lvl: m.lvl, src: m, c: pr.color }; z.projs.push(p); fx(z, { k: 'proj', id: p.id, x: p.x, y: p.y, vx: p.vx, vy: p.vy, c: p.c, s: p.size, l: p.life }); }
  } else if (ab === 'meteor') {
    for (const p of z.players) { if (p.dead || dist(p, m) > 25) continue; const x = p.x, y = p.y; warn(z, x, y, 3.2, 1.3, () => { hurtPlayersIn(z, x, y, 3.2, m.dmg * 2, m.lvl, m); fx(z, { k: 'boom', x, y, r: 3.2, c: 0xff4400, shake: 1, meteor: 1 }); }); }
  }
  return true;
}

/** v25 orta zorluk: 8 sn'lik dövüş penceresinde can hiç %75'in altına inmiyorsa canavarlar bu oyuncuya daha sert vurur, %35'in altına inerse yumuşar.
 *  Kişiye özeldir (partide güçsüzü ezmez), Sv15'te başlar, 0,8–5 arası; tek sıradan vuruş canın %22'sini geçemez. */
const PRESS = { win: 8, hi: .75, lo: .35, up: 1.25, down: 1.3, max: 5, min: .8 };
function pressTick(p, dt) { if (p.lvl < 15 || !(p.combatT > 0) || !p.zone || p.zone.def.pvp) return; const h = p.hp / p.stats.maxHp; p.prL = Math.min(p.prL ?? 1, h); if ((p.prT = (p.prT || 0) + dt) < PRESS.win) return;
  const a = p.press || 1; p.press = +Math.max(PRESS.min, Math.min(PRESS.max, p.prL > PRESS.hi ? a * PRESS.up : p.prL < PRESS.lo ? a / PRESS.down : a)).toFixed(3); p.prT = 0; p.prL = 1; }
function hurtPlayer(z, p, dmg, lvl, src, extra = {}) { if (p.god && !(p.v && p.v.ctr)) return;
  if (!p.dead && p.v && p.v.ctr && !z.def.safe && V27.parry(A27, z, p, src)) return; // v27 karşılama
  if (p.dead || p.invuln > 0 || z.def.safe) return; const gk = src && z.feast?.b === src /* ders yalnız Mahzen'deki Gorvan'ın; başka yerdeki Kasap eski dersten vuruyordu */ ? (gvDers(simT, p) - 1) * (DERS.s[p.cls] ?? 1) : 0; dmg *= 1 + gk; if (src && p.cls === 'sorc') dmg = K28.siper(A27, z, p, dmg, src); else if (p.meydan || p.o28 && p.o28.length) dmg = K28.darbe(A27, z, p, dmg, src);
  const s = p.stats; if (s.dodge && R() * 100 < s.dodge) { fx(z, { k: 'dmg', x: p.x, y: p.y, v: 'KAÇTI', p: p.id }); return; }
  let d = dmg * (1 - D.dmgReduction(s.armor * (1 + buffSum(p, 'armorPct') / 100), lvl)) * D.rnd(.9, 1.1) * (1 - (s.absorb || 0) / 100) * (1 - (s.dmgRed || 0) / 100);
  if (src && src.def && !src.pvp && p.press) { if (!src.def.boss) d = Math.min(d * p.press, Math.max(d, s.maxHp * .22)); else if (p.press > 1) d *= Math.sqrt(p.press); } // v25 baskı: bkz. pressTick
  if (src && src.def && src.def.boss) d = Math.min(d, s.maxHp * Math.min(.8, .5 + Math.min(z.tier || 0, 10) * .03)); // v20.1: boss tam candan tek vuruşta öldüremez (DI: uyarılı büyük vuruş can götürür, öldürmez)
  if (s.refl && src && src.alive && src.hp != null && !src.def?.boss) { src.hp -= dmg * s.refl / 100; if (src.hp <= 0) killMon(z, src, p); }
  const kb = buffSum(p, 'foam'); if (kb) { d *= 1 - kb / 100; if (simT - (p.kbT ?? -9) > .4) { p.kbT = simT; fx(z, { k: 'nova', x: p.x, y: p.y, r: 1.3, c: 0xc8e8e8, s: 'frostnova' }); } } // v29.1 köpük kabuk çatlar
  if (s.legs.soulshield && p.hp < s.maxHp * .5) d *= .75;
  if (s.legs.bu_watch && p.wtT > .5) d *= .75;
  if (s.legs.bu_gate && simT - (p.gateT ?? -9) > 6) { p.gateT = simT; fx(z, { k: 'nova', x: p.x, y: p.y, r: 5, c: 0x9fd4ff, s: 'frostnova' }); for (const q of z.mons.values()) if (q.alive && !q.pvp && dist(q, p) < 5) { hitMon(z, p, q, 2, { color: 0x9fd4ff, el: 'cold' }, { noProc: 1 }); if (!q.def.boss) q.stunT = Math.max(q.stunT || 0, 2); } }
  const L = s.lg || {}; if (L.berserk) d *= 1.05; if (L.respite) d *= 1 - (2 + L.respite * 2) / 100 * (1 - p.hp / s.maxHp); if (p.lgShield > 0) d *= .35;
  if (s.fate) { d = FT.hurt(LPS, z, p, d); if (!d) { fx(z, { k: 'dmg', x: p.x, y: p.y, v: 'EMİLDİ', p: p.id }); return; } }
  d = Math.max(1, Math.round(d)); p.hp -= d; if (p.v) V27.took(A27, z, p, d, simT); if (p.seal) FO.onHurt(A27, p, src); if (src && src.mind) src.mind.hurt(d / s.maxHp); if (p.cls === 'barb' || p.cls === 'crusader') p.res = Math.min(p.stats.maxRes, p.res + d / p.stats.maxHp * (p.cls === 'barb' ? 60 : 30)); /* v18.1 öfke/inanç darbe aldıkça dolar */ if (p.hp < 1 && buffSum(p, 'undying') > 0) p.hp = 1; // v13 Ölümsüz Öfke
  if (p.dev && p.dev.bear && !(p.lgT.bear_d > 0) && R() < .15) { p.lgT.bear_d = 10; p.lgShield = Math.max(p.lgShield || 0, 3); fx(z, { k: 'buff', id: p.id, c: 0xa07040 }); }
  if (L.blessing && !(p.lgT.blessing > 0) && R() < .2) { p.lgT.blessing = 12; fx(z, { k: 'nova', x: p.x, y: p.y, r: 5, c: 0xffd080 }); for (const q of [...z.mons.values()]) if (q.alive && dist(q, p) < 5) damageMon(z, q, s.maxHp * (8 + L.blessing * 3) / 100, false, p, { c: 0xffd080 }); }
  if (p.hp <= 0 && L.phoenix && !(p.lgT.phoenix > 0)) { p.lgT.phoenix = 200 - L.phoenix * 20; p.hp = s.maxHp * .3; p.lgShield = 4 + L.phoenix; fx(z, { k: 'nova', x: p.x, y: p.y, r: 4, c: 0xff7a10 }); fx(z, { k: 'buff', id: p.id, c: 0xff7a10 }); send(p, { t: 'msg', text: '🔥 Anka Külleri seni ölümden döndürdü!', c: '#ff7a10', big: 1 }); }
  fx(z, { k: 'dmg', x: p.x, y: p.y, v: d, p: p.id });
  if (extra.slow) { p.slowT = 2; p.slowP = extra.slow; }
  if (src && src.aff && src.aff.includes('vampire')) src.hp = Math.min(src.mhp, src.hp + d * .3);
  { const S = p.son5 ||= []; S.push({ t: simT, a: src ? src.name || src.def?.name || 'Bir oyuncu' : 'Zemin', y: extra.y || (src ? 'yakın vuruş' : 'tehlikeli alan'), d: Math.round(d) }); if (S.length > 40) S.shift(); } // V30: "beni ne öldürdü?"
  if (p.hp <= 0) killPlayer(z, p, src);
}
function killPlayer(z, p, src) {
  V27.clear(p); K28.clear(p);
  if (src && src.mind) { src.mind.mem.w++; src.mind.hurt(.3); }
  if (p.tide && p.tide.kor) { p.tide.kor = Math.floor(p.tide.kor / 2); p.tide.thr = 0; send(p, { t: 'msg', text: '🔥 Gelgitte öldün: korlarının yarısı yandı', c: '#ff6040' }); }
  if (z.def.pvp) { pvpDown(z, p, src && src.stats ? src : null); return; } // v18.6 PvP'de ölüm altın/XP kaybettirmez
  { const G = new Map(), S = p.son5 || []; for (const q of S) if (simT - q.t < 5) { const k = q.a + '|' + q.y, g = G.get(k) || { a: q.a, y: q.y, d: 0, n: 0 }; g.d += q.d; g.n++; G.set(k, g); } const v = S[S.length - 1]; send(p, { t: 'oldu', son: v && { a: v.a, y: v.y, d: v.d }, L: [...G.values()].sort((a, b) => b.d - a.d).slice(0, 3), hp: Math.round(p.stats.maxHp) }); p.son5 = []; }
  p.hp = 0; p.dead = true; if (p.press > 1) p.press = Math.max(1, p.press / 1.6); p.deathT = 5; if (p.lvl < 30 && !p.zone.def.pvp) p.adapt = +Math.max(D.ADAPT.min, (p.adapt || 1) / D.ADAPT.step).toFixed(3); /* v25: acemi peş peşe ölmesin */ p.deaths = (p.deaths || 0) + 1; const lost = Math.floor(p.gold * .08); p.gold -= lost;
  env.log(`ÖLÜM ${p.name} (${z.def.name})`); const killer = arguments[2]; DN.olum(z, p, killer); if (killer && killer.alive) { if (killer.def.boss) bossLine(z, killer, 'kill'); else bark(z, killer, 'kill', .8); } fx(z, { k: 'pdie', id: p.id }); msgZone(z, `${p.name} düştü!` + (lost ? ` (-${lost} altın)` : ''), '#ff5050'); sendInv(p);
}

// ---------------- Oyuncu savaş ----------------
function buffSum(p, k) { let s = 0; for (const b of p.buffs) s += b[k] || 0; return s; }
// v10.4 efsanevi mücevher tetikleri
function lgOnHit(z, p, m, sk, opts) {
  const L = p.stats.lg, T = p.lgT, mul = 1;
  if (L.fang) { m.fang ||= {}; m.fang[p.id] = Math.min(4 + L.fang * 2, (m.fang[p.id] || 0) + 1); }
  if (L.bile && m.alive && R() < .08) m.dots.push({ t: 6, acc: 0, dps: (p.stats.dmg[0] + p.stats.dmg[1]) / 2 * (60 + L.bile * 20) / 100 / 6 * 2, owner: p, c: 0x9adf2a, bile: 1 });
  if (sk.basic) {
    if (L.wolf && !(T.wolf > 0) && R() < .12) { T.wolf = 8; const a = Math.atan2(m.y - p.y, m.x - p.x); for (let d = 1; d <= 10; d += 2) fx(z, { k: 'boom', x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: 1.2, c: 0xb0d8ff });
      for (const q of [...z.mons.values()]) if (q.alive && segDist(q.x, q.y, p.x, p.y, p.x + Math.cos(a) * 10, p.y + Math.sin(a) * 10) < 1.4 + q.size * .4) hitMon(z, p, q, (180 + L.wolf * 60) / 100, { color: 0xb0d8ff }, { noProc: 1 }); }
    if (L.thunder && (p.lgThN = (p.lgThN || 0) + 1) >= 10) { p.lgThN = 0; let cur = m; const hit = new Set(); for (let i = 0; i < 5 && cur; i++) { hit.add(cur); fx(z, { k: 'bolt', x: cur.x, y: cur.y }); hitMon(z, p, cur, (120 + L.thunder * 40) / 100, { color: 0xffe14a }, { noProc: 1 }); let nb = null, bd = 8; for (const q of z.mons.values()) if (q.alive && !hit.has(q) && dist(q, cur) < bd) { bd = dist(q, cur); nb = q; } cur = nb; } }
  }
}
// v13 göksel güçler (Grim Dawn): adanmışlık takımyıldızlarının tetiklenen güçleri; bekleme lgT içinde
function devOnHit(z, p, m) { const V = p.dev, T = p.lgT, s = p.stats, base = (s.dmg[0] + s.dmg[1]) / 2;
  if (V.wolf && !(T.wolf_d > 0) && R() < .08) { T.wolf_d = 5; fx(z, { k: 'nova', x: p.x, y: p.y, r: 4, c: 0xc0d8ff }); for (const q of [...z.mons.values()]) if (q.alive && dist(q, p) < 4) hitMon(z, p, q, 1.8, { color: 0xc0d8ff, type: 'nova' }, { noProc: 1 }); }
  if (V.dragon && !(T.dragon_d > 0) && R() < .06) { T.dragon_d = 8; const a = Math.atan2(m.y - p.y, m.x - p.x); for (let d = 1.5; d <= 6; d += 1.5) fx(z, { k: 'boom', x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: 1.4, c: 0xff6a20 }); for (const q of [...z.mons.values()]) { if (!q.alive) continue; const dx = q.x - p.x, dy = q.y - p.y, dd = Math.hypot(dx, dy); if (dd < 6.5 && Math.abs(((Math.atan2(dy, dx) - a + 9.42) % 6.283) - 3.14) < .6) hitMon(z, p, q, 3, { color: 0xff6a20, type: 'cone', burn: { dur: 3, pct: .4 } }, { noProc: 1 }); } }
  if (V.titan && !(T.titan_d > 0) && R() < .05) { T.titan_d = 12; fx(z, { k: 'boom', x: m.x, y: m.y, r: 6, c: 0xffaa55, shake: 1 }); for (const q of [...z.mons.values()]) if (q.alive && dist(q, m) < 6) { q.stunT = Math.max(q.stunT, 1); hitMon(z, p, q, 2.5, { color: 0xffaa55, type: 'nova' }, { noProc: 1 }); } }
}
function lgOnKill(z, p, m) {
  if (p.dev && p.dev.reaper && !(p.lgT.reaper_d > 0) && R() < .25) { p.lgT.reaper_d = 4; const ts = [...z.mons.values()].filter(q => q.alive && q !== m && dist(q, m) < 10).sort((a, b) => dist(a, m) - dist(b, m)).slice(0, 3); for (const q of ts) { fx(z, { k: 'bolt', x: q.x, y: q.y }); hitMon(z, p, q, 2, { color: 0xb090ff, type: 'nova' }, { noProc: 1 }); } }
  const L = p.stats.lg, T = p.lgT;
  if (L.hunger && !(T.hunger > 0)) { T.hunger = 10; healP(p, p.stats.maxHp * (4 + L.hunger * 2) / 100); }
  if (L.zwenson && !(T.zwenson > 0)) { T.zwenson = 6; fx(z, { k: 'boom', x: m.x, y: m.y, r: 4, c: 0x7a4aff }); for (const q of [...z.mons.values()]) if (q.alive && dist(q, m) < 4) hitMon(z, p, q, (120 + L.zwenson * 40) / 100, { color: 0x7a4aff }, { noProc: 1 }); }
  if (L.seled && (m.elite || m.def.boss)) { addBuff(p, { id: 'seled', dur: 30, dmgPct: 5 + L.seled * 2 }); }
  if (m.dots && m.dots.some(d => d.bile)) for (const q of z.mons.values()) if (q.alive && q !== m && dist(q, m) < 4) q.dots.push({ ...m.dots.find(d => d.bile), t: 6, acc: 0 });
}
function rollDmg(p, mul, target) {
  const s = p.stats, L = s.lg || {}; if (L.jade) mul *= 1 + (3 + L.jade * 2) / 100 * (.5 + .5 * p.hp / s.maxHp); if (L.fang && target && target.fang) mul *= 1 + (target.fang[p.id] || 0) / 100;
  let d = D.rnd(s.dmg[0], s.dmg[1]) * mul * (1 + (s.dmgPct + buffSum(p, 'dmgPct')) / 100);
  if (s.legs.berserker && p.hp < s.maxHp * .4) d *= 1.5; d *= FT.dmgMul(p, target, simT);
  if (target && target.elite) { d *= 1 + s.eliteDmg / 100; if (s.legs.giantslayer) d *= 1.45; }
  const crit = R() * 100 < s.crit + buffSum(p, 'crit'); if (crit) { d *= 1 + s.critDmg / 100; if (p.seal && target) FO.onCrit(A27, p, target); } else if (s.excRate && R() * 100 < s.excRate) d *= 1.35;
  return [d, crit];
}
function skillMul(p, key) { const rank = (p.skills[key] || 1) + p.stats.allSkills; return D.skillRankBonus(rank) * (1 + (p.stats.uy && !p.zone?.def?.equal /* Eşitler Meydanı: eşya sayılmaz */ ? D.uyum(p.stats.uy[key], p.cls, key) : 0)); }

function lone(z, m) { if (m._lnT !== simT) { m._lnT = simT; let n = 0; for (const q of z.mons.values()) if (q !== m && q.alive && !q.def.plant && Math.abs(q.x - m.x) < 6 && Math.abs(q.y - m.y) < 6 && ++n > 1) break; m._ln = n < 2; } return m._ln; }
function hitMon(z, p, m, mul, sk, opts = {}) { if (m.alive && p.stats) breakNear(z, p, m.x, m.y, .4); /* v31: vuruşun indiği yerdeki kap da kırılır */
  if (!m.alive) return;
  if (p.cls === 'hunter') { const dd = Math.hypot(m.x - p.x, m.y - p.y); mul *= dd < 3 ? D.HUNT_NEAR : dd > 7 ? D.HUNT_FAR : 1; } // v18.1 okçu kimliği: uzaktan güçlü, dibinde zayıf
  if (sk.k28 && !sk.basic && !m.pvp && lone(z, m)) mul *= D.lone(p.cls); // v28 yalnız av: yanında en çok bir düşmanı olan hedefe izler daha ağır işler (boss dövüşü)
  if (sk.exec && m.hp < m.mhp * sk.exec.hp) mul *= sk.exec.mul; // v18 infaz: düşük canlıya ağır vuruş
  if (p.stats.iz && !m.pvp && p.stats.iz.izGuc) mul *= 1 + p.stats.iz.izGuc * K28.izSay(m, p) / 100; // v29 iz özelliği
  if (opts.key) m.lastK = opts.key; const [d, crit] = rollDmg(p, mul * skillMul(p, opts.key), m);
  damageMon(z, m, d, crit, p, { c: sk.color, el: sk.el });
  if (m.bnd || m.tet) V27.hit(A27, z, p, m, d, simT);
  if (z.gol && z.gol.length && !sk.basic && !opts.gl && sk.el) GL.touch(GLA, z, p, m.x, m.y, sk.el, mul);
  if (!m.alive) return; if (m.ice || m.uyku || sk.ember || sk.mk || m.k28 || opts.key === 'k_d_pack') { K28.hit(A27, z, p, m, sk, opts, mul); if (!m.alive) return; }
  // v10.2 geri itme + sendeleme: ağır vuruş (nova/sıçrama/yer) ya da kritik yakın vuruş canavarı iter; boss itilmez
  if (sk.pull && !m.def.boss && sk.type === 'proj') { const a = Math.atan2(p.y - m.y, p.x - m.x), dd = Math.max(0, dist(p, m) - 2); m.charge = { vx: Math.cos(a) * dd / .18, vy: Math.sin(a) * dd / .18, t: .18, hit: new Set(), soft: 1 }; } // v13 zincirli mızrak: yanına çek
  else if (!m.def.boss && !m.charge && (['nova', 'leap', 'ground'].includes(sk.type) || (crit && sk.type === 'melee'))) { const a = Math.atan2(m.y - p.y, m.x - p.x), k = (m.elite ? 5 : 9) / Math.sqrt(m.size || 1); m.charge = { vx: Math.cos(a) * k, vy: Math.sin(a) * k, t: .14, hit: new Set(), soft: 1, by: p }; }
  const s = p.stats;
  if (!opts.noProc && sk.basic && !(p.ultT > 0)) p.ug = Math.min(100, (p.ug || 0) + 2.2);
  if (!opts.noProc && p.lgs && p.lgs.length) lgOnHit(z, p, m, sk, opts);
  if (!opts.noProc && p.dev && m.alive) devOnHit(z, p, m);
  if (!opts.noProc && opts.key && s.lp && s.lp[opts.key]) LP.hit(LPS, z, p, m, opts.key, sk, s.lp[opts.key]);
  if (!opts.noProc) {
    if (s.fate && m.alive) FT.hit(LPS, z, p, m, crit, opts.key);
    if (s.lifeOnHit) healP(p, s.lifeOnHit);
    const ls = s.lifeSteal + buffSum(p, 'lifeSteal'); if (ls) healP(p, d * ls / 100);
    p.hitN = (p.hitN || 0) + 1;
    if (s.legs.flametrail && R() < .15) explode(z, p, m.x, m.y, 2.2, 1.2, 0xff5500);
    if (s.legs.stormcall && p.hitN % 8 === 0) { const t = nearestMon(z, m, 10); if (t) { fx(z, { k: 'bolt', x: t.x, y: t.y }); hitMon(z, p, t, 3.5, { color: 0xaaccff }, { noProc: 1, key: opts.key }); } }
    if (s.legs.frostheart) { m.slowT = 2; m.slowP = Math.max(m.slowP, 30); }
    const aw = s.awake || 0; if (aw >= 3 && p.hitN % (aw >= 5 ? 12 : 25) === 0) explode(z, p, m.x, m.y, 2.6, 2.2, 0xd8481c); // v25 uyanan silah
    if (s.legs.bu_hook && R() < .12) { fx(z, { k: 'nova', x: m.x, y: m.y, r: 5, c: 0x8a1c10, s: 'pull' }); for (const q of z.mons.values()) if (q.alive && q !== m && !q.def.boss && !q.pvp) { const dd = Math.hypot(q.x - m.x, q.y - m.y); if (dd < 7 && dd > 1.2) { const k = Math.min(3.5, dd - 1) / dd, nx = q.x + (m.x - q.x) * k, ny = q.y + (m.y - q.y) * k; if (canStand(z, nx, ny)) { q.x = nx; q.y = ny; } q.stunT = Math.max(q.stunT || 0, .4); hitMon(z, p, q, 1.5, { color: 0xb02010 }, { noProc: 1, key: opts.key }); } } }
    if (s.legs.bu_wyrm && crit && R() < .2) z.areas.push({ kind: 'cloud', x: m.x, y: m.y, r: 2.2, t: 3, tick: .5, acc: 0, owner: p, sk: { dmg: .45, color: 0xff5a14, el: 'fire' }, key: opts.key }), fx(z, { k: 'cloud', x: m.x, y: m.y, r: 2.2, t: 3, c: 0xff5a14 });
  }
  if (sk.el === 'fire') witsHit(WT, z, m, 'fire');
  if (sk.slow) { m.slowT = sk.slow.dur; m.slowP = sk.slow.pct; }
  if (sk.el === 'earth' && !m.pvp) m.crackU = simT + 3; // v20.1 toprak: Çatlak — 3 sn +%10 alınan hasar
  if (sk.stun && !m.def.boss) m.stunT = Math.max(m.stunT, sk.stun * (m.elite ? .5 : 1));
  const dot = sk.poison || sk.burn; if (dot) m.dots.push({ t: dot.dur, acc: 0, dps: d * dot.pct / dot.dur * 2, owner: p, c: sk.poison ? 0x66ff22 : 0xff6611 });
  if (!opts.noProc && sk.el && m.alive && !sk.k28) { /* v28 takımının kendi iz etkileşimi var; eski kombo patlaması onu örtmesin */ // v14 element kombosu: önceki elementin izi + yeni element → patlama
    const cb = m.stT > 0 && !(m.ccd > 0) && D.comboOf(m.st, sk.el);
    if (cb) { m.ccd = 1.2; m.stT = 0; m.st = null; fx(z, { k: 'combo', x: m.x, y: m.y, r: cb.r, c: cb.c, n: cb.n, o: p.id });
      explode2c(z, p, m.x, m.y, cb); }
    else { m.st = sk.el; m.stT = 4; }
  }
}
function takeCorpses(z, p, x, y, r, n) {
  if (!z.corpses || !z.corpses.length) return []; const out = [];
  z.corpses = z.corpses.filter(c => { if (out.length < n && Math.hypot(c.x - x, c.y - y) <= r) { out.push(c); return false; } return true; });
  for (const c of out) fx(z, { k: 'cx', x: c.x, y: c.y }); if (out.length && p.cls === 'necro') p.res = Math.min(p.stats.maxRes, p.res + out.length * 3);
  return out;
}
function explode2c(z, p, x, y, cb) {
  for (const o of z.mons.values()) { if (!o.alive || Math.hypot(o.x - x, o.y - y) > cb.r + o.size * .4) continue; hitMon(z, p, o, cb.mul, { color: cb.c }, { noProc: 1 });
    if (!o.alive) continue; if (cb.slow) { o.slowT = 3; o.slowP = Math.max(o.slowP, 45); } if (cb.stun && !o.def.boss) o.stunT = Math.max(o.stunT, cb.stun); }
  if (cb.heal) healP(p, p.stats.maxHp * cb.heal);
  if (cb.cloud) z.areas.push({ kind: 'cloud', x, y, r: cb.r * .8, t: 3, tick: .5, acc: 0, owner: p, sk: { dmg: .3, color: cb.c }, key: null });
  p.combos = (p.combos || 0) + 1;
}
function healP(p, v) { p.hp = Math.min(p.stats.maxHp, p.hp + v); }
function nearestMon(z, from, r) { let b = null, bd = r; for (const m of z.mons.values()) { if (!m.alive || m === from || m.def.soul) continue; const d = dist(m, from); if (d < bd) { bd = d; b = m; } } return b; }
function explode(z, p, x, y, r, mul, c) { fx(z, { k: 'boom', x, y, r, c }); for (const m of z.mons.values()) if (m.alive && Math.hypot(m.x - x, m.y - y) < r + m.size * .4) hitMon(z, p, m, mul, { color: c }, { noProc: 1 }); }

function damageMon(z, m, d, crit, p, o = {}) { if (m.def.soul) return 0;
  if (!m.alive) return; if (m.calmT > 0) m.calmT = 0;
  if (m.pvp) { if (p && p.stats && p !== m.pvp && !m.pvp.dead && !(m.pvp.party && m.pvp.party === p.party)) { if (z.def.equal) { const base = Math.max(1, (p.stats.dmg[0] + p.stats.dmg[1]) / 2 * (1 + (p.stats.dmgPct || 0) / 100)), T = m.pvp; T.hp -= Math.min(T.stats.maxHp * .3, T.stats.maxHp * d / base * D.PVP.eq); fx(z, { k: 'dmg', x: T.x, y: T.y, v: Math.round(d / base * D.PVP.eq * 100) + '%', p: T.id }); if (T.hp <= 0) pvpDown(z, T, p); } else hurtPlayer(z, m.pvp, d * D.PVP.mul, p.lvl, p); } return; } // v19 Eşitler Meydanı: hasar ekipmandan bağımsız (beceri gücü × rakibin canı) // v18.6 gölge hedef: hasar oyuncuya (parti dostu vurmaz)
  if (p && p.cls) { d *= D.clsDmg(p.cls, p.lvl); if (crit && p.cls === 'monk' && !o.dot) p.res = Math.min(p.stats.maxRes, p.res + 2); } // v18.1 denge + keşiş: kritik vuruş chi verir
  if (m.shieldT > 0) { fx(z, { k: 'dmg', x: m.x, y: m.y, v: 0, o: p && p.id, im: 1 }); return; }
  if (m.hit0 == null && p && p.stats) m.hit0 = simT;
  if (m.crackU > simT) d *= 1.1;
  if (m.linkM) { const k = z.mons.get(m.linkM); if (k && k.alive && dist(k, m) < 14) d *= .5; else m.linkM = 0; }
  if (m.thornT > simT && p && p.stats && !o.dot) hurtPlayer(z, p, Math.min(p.stats.maxHp * .05, m.dmg * .35), m.lvl, null);
  if (m.def.boss && p && p.stats) bossStagger(z, m, d);
  if (m.def.boss && p) { if (dist(p, m) > 6) m.rngD = (m.rngD || 0) + d; else m.melD = (m.melD || 0) + d;
    if (m.channel) { m.channel.got += d; if (m.channel.got >= m.channel.need) { m.channel = null; m.stunT = 1.5; fx(z, { k: 'say', id: m.id, s: 'Ayinimi bozdunuz!', b: 1 }); fx(z, { k: 'boom', x: m.x, y: m.y, r: 2, c: 0x88ff44 }); } }
    if (m.frontGuardT > 0) { const fa = Math.atan2(p.y - m.y, p.x - m.x), df = Math.abs(((fa - m.face) + 9.42) % 6.283 - 3.14); if (df < 1.4) { d *= .1; fx(z, { k: 'dmg', x: m.x, y: m.y, v: 0, o: p.id, bl: 1 }); } } }
  // YZ: kalkanlı canavarlar önden gelen vuruşu bloklar (arkadan/yandan vur)
  if (BLOCK.has(m.type) && p && !o.dot && m.target && !m.wind && R() < .3) { const fa = Math.atan2(p.y - m.y, p.x - m.x), df = Math.abs(((fa - m.face) + 9.42) % 6.283 - 3.14); if (df < 1.1) { d *= .2; fx(z, { k: 'dmg', x: m.x, y: m.y, v: 0, o: p.id, bl: 1 }); fx(z, { k: 'snd', n: 'metal', x: m.x, y: m.y }); } }
  // YZ: ilk kez ağır yaralanınca yardım çağırır (uzaktaki sürüler de gelir)
  if (!m.called && p && m.hp - d < m.mhp * .55 && !m.def.boss) { m.called = 1; bark(z, m, 'help', .5); for (const q of z.mons.values()) if (q !== m && !q.target && q.alive && Math.hypot(q.x - m.x, q.y - m.y) < 20) { q.target = p; q.thinkT = .4; } }
  if (m.vulnT > 0) d *= 1 + (m.vulnP || 0) / 100; // v18 lanet
  d = Math.max(1, Math.round(d)); m.hp -= d;
  if (p && p.id) { (m.threat ||= new Map()).set(p.id, (m.threat.get(p.id) || 0) + d); if (!m.target) { m.target = p; alertPack(z, m, p); } }
  fx(z, { k: 'dmg', x: m.x, y: m.y, v: d, c: crit ? 1 : 0, o: p && p.id, d: o.dot ? 1 : 0 });
  if (!o.dot) fx(z, { k: 'hit', id: m.id, c: o.c, el: o.el, o: p && p.id, cr: crit ? 1 : 0, w: Math.round(9 * Math.min(1, d / m.mhp) ** .6), a: p && p.x != null ? +Math.atan2(m.y - p.y, m.x - p.x).toFixed(2) : undefined }); // v29 w: darbenin ağırlığı (canına oranı, 0-9), a: vuranın yönü
  // Grim Dawn tarzı tepki: ağır darbede sendeleme + geri itilme; aşırı hasarla öldürmede parçalanma
  if (!o.dot && p && p.x != null && !m.def.boss && m.hp > 0 && (crit || d > m.mhp * .18)) { const a = Math.atan2(m.y - p.y, m.x - p.x), k = Math.min(1.2, .35 + d / m.mhp); const nx = m.x + Math.cos(a) * k, ny = m.y + Math.sin(a) * k; if (canStand(z, nx, ny)) { m.x = nx; m.y = ny; } m.stunT = Math.max(m.stunT, crit ? .35 : .18); m.wind = 0; }
  if (m.hp <= 0) { m.gib = !m.def.boss && (d > m.mhp * .55 || (crit && d > m.mhp * .3)); m.kcr = !!crit; m.kok = Math.min(1, -m.hp / m.mhp); m.kdir = p && p.x != null ? Math.atan2(m.y - p.y, m.x - p.x) : 0; killMon(z, m, p); }
}

function killMon(z, m, killer) {
  if (m.pvp) return; DN.kill(z, m); if (m.def.plant) { m.alive = false; m.hp = 0; z.mons.delete(m.id); (z.king && z.king.cut || mkCut)(MZ, z, m); return; }
  if (!m.horde || (killer && killer.lvl >= 20)) adaptKill(m, killer); /* açılıştaki tek vuruşluk sürü zorluğu yükseltmesin */ if (killer && killer.stats && m.lastK && SKILLS[m.lastK] && !m.pvp) { const M = killer.mst ||= {}, a = D.mastLv(M[m.lastK]); M[m.lastK] = (M[m.lastK] || 0) + (m.def.boss ? 25 : m.elite ? 5 : 1); const b = D.mastLv(M[m.lastK]); if (b > a) { send(killer, { t: 'msg', text: `${SKILLS[m.lastK].name} — ${D.MASTERY_N[b]}: ${D.MASTERY_D[b]}`, c: '#ffd27a', big: 1 }); send(killer, { t: 'sfx', n: 'levelup' }); killer.dirty = true; sendInv(killer); } } if (m.mind) { m.mind.settle(); m.mind.mem.w = 0; } if (m.elite === 2 && !m.def.boss) morale(z, m); hordeKill(z, m, killer);
  if (killer && killer.eq && killer.eq.pet) bond(CP, killer, m);
  if (killer && killer.stats && killer.stats.lp) K28.ustaKill(A27, z, killer, m); if (m.ice || m.fire || m.emb || m.k28) { if (killer && killer.stats && killer.stats.iz) K28.izOlum(A27, z, killer, m); K28.kill(A27, z, m); } if (killer && killer.v) V27.kill(A27, z, killer); if (killer && killer.seal) FO.onKill(A27, killer, m);
  if (killer && killer.cls === 'bloodknight' && killer.stats) killer.res = Math.min(killer.stats.maxRes, killer.res + 6); // v18.1 kan: her öldürme doldurur
  m.alive = false; m.hp = 0; z.mons.delete(m.id); witsDie(WT, z, m, killer, m.kcr); ugOl(UG, z, m, killer);
  if (m.mush && z.king) mkSprout(MZ, z, z.king.b, m.x, m.y, 3);
  if (!m.gib) { (z.corpses ||= []).push({ x: m.x, y: m.y, t: 25 }); if (z.corpses.length > 40) z.corpses.shift(); }
  if (m.camp != null) campKill(z, m);
  if (z.def.type === 'wilds') tideKill(z, m, killer);
  if (m.maiden) for (const p of z.players) if (!p.dead && dist(p, m) < 50) { const at = () => ({ x: m.x + D.rnd(-2, 2), y: m.y + D.rnd(-2, 2) }); const it = D.genItem(p.lvl + 3, 3, null, p.cls, 0, null, D.barOf(p, p.cls)); addDrop(z, p, { kind: 'item', item: it, ...at() }); addDrop(z, p, { kind: 'jewel', j: 'sigil', ...at() }); addDrop(z, p, { kind: 'lgem', g: D.pick(Object.keys(D.LGEMS)), ...at() }); }
  if (m.nemesis) { z.nemesis = null; msgZone(z, '☠ Nemesis Varuun düştü! Tarikat bir süre sessiz kalacak.', '#ffb040'); for (const p of z.players) if (!p.dead && dist(p, m) < 45) { addRep(p, { tarikat: 800, muhafiz: 300 }); addDrop(z, p, { kind: 'lgem', g: D.pick(Object.keys(D.LGEMS)), x: m.x, y: m.y }); } }
  if (z.def.type === 'wilds' && killer && killer.stats) { const rg = regionOf(z, m.x, m.y); if (D.CULT_TYPES.includes(m.type)) addRep(killer, { tarikat: -4, muhafiz: 2 }); if (rg >= 0) for (const p of z.players) if (!p.dead && dist(p, m) < 45) { btyProg(p, 'kill', m); if (R() < .5) btyProg(p, 'col', m); if (m.elite) btyProg(p, 'elite', m); if (m.bty === p.id) btyProg(p, 'hunt', m); sideProg(p, 'kill', rg); sideProg(p, 'type', rg, null, m.type); if (m.elite) sideProg(p, 'elite', rg); if (R() < .4) sideProg(p, 'col', rg); if (m.hunt) sideProg(p, 'hunt', D.SIDEQ.find(q => q.id === m.hunt).r, m.hunt); } }
  if (killer && killer.stats && !(killer.ultT > 0)) killer.ug = Math.min(100, (killer.ug || 0) + (m.def.boss ? 30 : m.elite ? 10 : 3));
  if (killer && killer.stats && ((killer.lgs && killer.lgs.length) || (killer.dev && killer.dev.reaper))) lgOnKill(z, killer, m);
  // MU tarzı yeniden doğma: canavar kendi yerinde tekrar doğar → sabit noktada kasılabilir
  if (!m.def.boss && !m.noRespawn && !m.golden && !z.def.safe) { const home = m.home, t = m.type, lv = m.lvl; later(z.def.type === 'wilds' ? 8 + R() * 5 : 20 + R() * 8, () => { if (zones.get(z.key) !== z || z.mons.size >= 260 || !canStand(z, home.x, home.y)) return; const n = spawnMon(z, t, home.x, home.y, z.def.type === 'wilds' ? wildsLevel(z, home.x, home.y) : lv, R() < .04 ? 1 : 0); if (n) fx(z, { k: 'spawnfx', x: home.x, y: home.y }); }); }
  if (m.def.boss) bossLine(z, m, 'die'); else if (m.def.burst) deathBurst(z, m);
  if (m.aff.includes('split') && !m.half) for (const o of [-1, 1]) { const x = m.x + o * .9, y = m.y + R() - .5; if (!canStand(z, x, y)) continue; const c = spawnMon(z, m.type, x, y, m.lvl, 0, [], { noRespawn: 1, half: 1, rw: .3 }); c.hp = c.mhp = m.mhp * .22; c.size *= .72; c.target = m.target; }
  if (m.def.boss && z.nm && !z.nmDone) { z.nmDone = 1; for (const p of z.players) if (dist(p, m) < 60) nmReward(z, p, m); }
  if (m.def.boss && z.def.raid) { const wk = D.RAID_WEEK(); for (const p of z.players) { if (p.dead && dist(p, m) > 60) continue; const at = () => ({ x: m.x + D.rnd(-3, 3), y: m.y + D.rnd(-3, 3) });
      if (p.wkRaid === wk) { send(p, { t: 'msg', text: 'Bu haftanın Kanlı Kuyu ödülünü zaten aldın — normal ganimet.', c: '#cdb' }); continue; } p.wkRaid = wk;
      addDrop(z, p, { kind: 'lgem', g: D.pick(Object.keys(D.LGEMS)), ...at() }); addDrop(z, p, { kind: 'item', item: D.genSet(p.lvl + 2), ...at() });
      const it = D.genItem(p.lvl + 3, 3, null, p.cls, 0, null, D.barOf(p, p.cls)); D.addExc(it, 2); addDrop(z, p, { kind: 'item', item: it, ...at() }); addDrop(z, p, { kind: 'jewel', j: 'rift', ...at() });
      const g = Math.round((2000 + p.lvl * 400) * (1 + p.stats.goldFind / 100)); p.gold += g; send(p, { t: 'gold', v: g }); giveXp(p, D.xpFor(p.lvl) * .5);
      send(p, { t: 'msg', text: '🩸 Haftalık Kanlı Kuyu ödülü! (efsanevi mücevher, antik set, mükemmel eşya)', c: '#ff6080', big: 1 }); env.log(`KANLI KUYU ${p.name} (Sv${p.lvl})`); } }
  else { let k = 0; for (const o of z.mons.values()) { if (k > 2 || o.def.boss || !o.target || Math.hypot(o.x - m.x, o.y - m.y) > 8) continue; k++;
    if (o.hp < o.mhp * .4 && !o.elite) { o.fleeT = 1.6; bark(z, o, 'fear', .6); } else if (R() < .3) { o.buffT = 3.5; bark(z, o, 'rage', .7); } } }
  fx(z, { k: 'die', id: m.id, x: m.x, y: m.y, t: m.type, b: m.elite, g: m.gib ? 1 : 0, a: +(m.kdir || 0).toFixed(2), cr: m.kcr ? 1 : 0, ok: +(m.kok || 0).toFixed(2) });
  if (m.kok > .22 && !m.def.boss && !m.gib) { let n = 0; const c = Math.cos(m.kdir), q = Math.sin(m.kdir); // v29 savrulan ceset arkasındakine çarpar
    for (const e of z.mons.values()) { if (n > 1 || !e.alive || e.def.boss || e.elite || e.size > m.size * 1.4) continue; const x = e.x - m.x, y = e.y - m.y, u = x * c + y * q; if (u < .2 || u > 2.6 || Math.abs(-x * q + y * c) > .8) continue; n++; e.stunT = Math.max(e.stunT || 0, .4); e.wind = 0; if (canStand(z, e.x + c * .6, e.y + q * .6)) { e.x += c * .6; e.y += q * .6; } fx(z, { k: 'hit', id: e.id, w: 5, a: +m.kdir.toFixed(2) }); } }
  // XP
  const near = [...z.players].filter(p => !p.dead && dist(p, m) < 45);
  let xp = m.def.xp * 1.4 * (1 + (m.lvl - 1) * .2) * (m.elite === 1 ? 3 : m.elite === 2 ? 5 : 1) * (1 + z.tier * .25) * (m.rw || 1);
  // XP: yakındaki herkes + aynı bölgedeki parti üyeleri (uzakta olsalar da) alır; her ek parti üyesi +%20
  const rec = new Set(near); const pset = new Set(near.map(p => p.party).filter(Boolean)); if (killer && killer.party) pset.add(killer.party);
  for (const p of z.players) if (!p.dead && p.party && pset.has(p.party)) rec.add(p);
  for (const p of rec) { const pm = p.party ? [...rec].filter(q => q.party === p.party).length : 1; giveXp(p, xp * (1 + (pm - 1) * .2)); qProg(p, { k: 'kill', zone: z.zid, type: m.type, boss: !!m.def.boss, tier: z.tier }); }
  if (m.def.boss) for (const p of rec) sideProg(p, 'boss', null, null, m.type);
  if (killer && killer.kills !== undefined) killer.kills++; else if (killer) killer.kills = 1;
  if (killer && killer.stats && !m.def.boss) { if (simT - (killer.msT ?? -9) > D.MASSACRE.gap + (killer.stats.fate?.chain ? 1 : 0)) massacreEnd(killer); killer.ms = (killer.ms || 0) + 1; killer.msT = simT; killer.msXp = (killer.msXp || 0) + xp; if (z.def.type === 'wilds' && killer.ms >= 30) sideProg(killer, 'ks', regionOf(z, m.x, m.y), null, killer.ms); } // v19.1 Katliam serisi
  if (killer && killer.stats) {
    const s = killer.stats;
    { const w = killer.eq && killer.eq.weapon; if (w && w.rarity >= 3 && !m.pvp) { const a = D.awakeLv(w); w.k = (w.k || 0) + (m.def.boss ? 30 : m.elite ? 6 : 1); const b = D.awakeLv(w); if (b > a) { recalc(killer); sendInv(killer); fx(z, { k: 'flowb', id: killer.id, c: 0xff5a20 }); send(killer, { t: 'msg', text: `${w.name} — ${D.AWAKE_N[b]}: ${D.AWAKE_D[b]}`, c: '#ff9a50', big: 1 }); send(killer, { t: 'sfx', n: 'legend' }); } } }
    if (s.awake >= 5 && R() < .08) explode(z, killer, m.x, m.y, 3.2, 4, 0xe0b090);
    if (s.fate && !m.pvp) FT.kill(LPS, z, killer, m, killer.ms);
    if (s.lp && s.lp[m.lastK]) LP.kill(LPS, z, killer, m, m.lastK, SKILLS[m.lastK], s.lp[m.lastK]);
    if (s.legs.bu_rot && R() < .25) z.areas.push({ kind: 'cloud', x: m.x, y: m.y, r: 2.4, t: 4, tick: .5, acc: 0, owner: killer, sk: { dmg: .5, color: 0x6f9a20, el: 'poison' }, key: m.lastK }), fx(z, { k: 'cloud', x: m.x, y: m.y, r: 2.4, t: 4, c: 0x6f9a20 });
    if (s.legs.bu_lull) { killer.lullN = (killer.lullN || 0) + 1; if (killer.lullN % 9 === 0) for (const q of [...z.mons.values()].filter(q => q.alive && !q.pvp && dist(q, m) < 11).sort((a, b) => dist(a, m) - dist(b, m)).slice(0, 3)) { fx(z, { k: 'bolt', x: q.x, y: q.y, c: 0xcfc8b0 }); hitMon(z, killer, q, 3, { color: 0xcfc8b0 }, { noProc: 1, key: m.lastK }); } }
    if (s.legs.bu_order) { const o = (killer.buffs || []).find(b => b.id === 'order'), n = Math.min(12, (o ? o.n : 0) + 1); addBuff(killer, { id: 'order', n, dur: 5, dmgPct: 3 * n * (killer.hp < s.maxHp * .35 ? 2 : 1) }); }
    if (s.legs.bu_well && m.elite) { healP(killer, s.maxHp * .3); addBuff(killer, { id: 'well', dur: 6, lifeSteal: 8 }); }
    if (s.legs.bloodlust) healP(killer, s.maxHp * .06);
    if (s.lifeKill) healP(killer, s.maxHp * s.lifeKill / 100); if (s.resKill) killer.res = Math.min(s.maxRes, killer.res + s.resKill);
    if (s.legs.speeddemon) addBuff(killer, { id: 'speeddemon', dur: 4, atkSpd: 30, moveSpeed: 20 });
    if (s.legs.corpseboom) explode(z, killer, m.x, m.y, 3, 1.5, 0xaa2200);
  }
  if (z.event && z.event.state === 'run' && dist(m, z.event) < 25) z.event.kills++;
  if (killer && killer.clan && CL.clans[killer.clan]) { CL.clans[killer.clan].xp += m.def.boss ? 20 : m.elite ? 3 : 1; clanDirty(); }
  if (m.bc && BCS.state === 'run') { BCS.kills++; if (killer && killer.id) BCS.score.set(killer.id, (BCS.score.get(killer.id) || 0) + (m.def.boss ? 30 : 1)); if (m.def.boss) bcBossDown(); }
  if (m.ds && killer && killer.id) DS.score.set(killer.id, (DS.score.get(killer.id) || 0) + (m.def.boss ? 50 : m.elite ? 5 : 1));
  // ganimet: yakındakiler + aynı bölgedeki parti üyeleri (uzakta ya da ölü olsalar da) kendi kişisel ganimetini alır
  { const lr = new Set(near); for (const p of z.players) if (p.party && pset.has(p.party)) lr.add(p); for (const p of lr) dropLoot(z, p, m); }
  if (z.rift) riftKill(z, m, killer);
  if (m.def.boss && z.def.type === 'dungeon' && !z.def.rift) {
    z.bossDead = true; if (z.king) (z.king.end || hrClear)(MZ, z); if (z.feast) { gvYanki(MZ, z, m); fx(z, { k: 'hound', x: z.bossRoom.cx + 7, y: 7 }); for (const q of near) { const has = [q.eq.pet, ...q.inv, ...(q.stash || [])].some(i => i && i.base === 'Kül Kurdu'); if (has) continue; const it = D.makePet('Kül Kurdu'); if (!q.eq.pet) q.eq.pet = it; else if (q.inv.length < D.BAG) q.inv.push(it); else continue; later(3.2, () => { if (!players.has(q.id)) return; recalc(q); send(q, { t: 'msg', text: '🐺 Zincir koptu. Gorvan\'ın tazısı Kül artık senin yanında!', c: '#ffb060', big: 1 }); sendInv(q); }); } }
    fx(z, { k: 'bossdown', id: m.id, x: m.x, y: m.y, n: m.nm || m.def.name, t: m.born ? Math.round(simT - (m.engT || simT)) : 0 });
    for (const q of near) q.bossKills = (q.bossKills || 0) + 1;
    msgAll(`⚔ ${m.def.name} yenildi! (${z.def.name}${z.tier ? ' Kabus ' + z.tier : ''})`, '#ffb040'); env.log(`BOSS ${m.def.name} yenildi: ${near.map(q => q.name).join(', ')} (${z.key})`);
    for (const p of near) { const cur = p.tiers[z.zid] ?? -1; if (z.tier >= cur) { p.tiers[z.zid] = z.tier; send(p, { t: 'msg', text: `Kabus ${z.tier + 1} açıldı: ${z.def.name}`, c: '#ff8a1a' }); } sendInv(p); }
  }
}

function giveXp(p, xp) {
  xp *= 1 + (RACES[p.race].mods.xp || 0); const cl = p.clan && CL.clans[p.clan]; if (cl) xp *= 1 + D.clanLevel(cl.xp) * D.CLAN.xpPct / 100; // v18.5 klan XP bonusu
  if (p.zone && p.zone.nm && p.zone.nm.xp) xp *= p.zone.nm.xp;
  if (p.lvl >= 50 && !p.gl) { p.gl = { hiddet: { l: 1, x: 0 } }; send(p, { t: 'msg', text: '✦ Paragon tahtası açıldı! İlk glifin: Hiddet (Karakter → Paragon)', c: '#ffb040', big: 1 }); }
  p.xp += Math.round(xp);
  const lv0 = p.lvl;
  let up = false;
  while (p.xp >= D.xpFor(p.lvl)) {
    p.xp -= D.xpFor(p.lvl);
    if (p.lvl < D.MAX_LVL) { p.lvl++; p.pts++; p.spts = (p.spts || 0) + D.STAT_PER_LVL + (p.resets ? 1 : 0); } else { p.para = (p.para || 0) + 1; }
    up = true;
  }
  if (up) {
    recalc(p); p.hp = p.stats.maxHp; p.res = CLASSES[p.cls].resRegen < 0 ? p.res : p.stats.maxRes; p.vendor = null;
    env.log(`SEVİYE ${p.name} → ${p.lvl}${p.para ? ' P' + p.para : ''}`); p.zone && fx(p.zone, { k: 'lvl', id: p.id }); FT.levelUp(LPS, p.zone, p);
    if (p.lvl > lv0) send(p, { t: 'lvlup', lvl: p.lvl, from: lv0 }); else send(p, { t: 'msg', text: `Paragon ${p.para}!`, c: '#ffd700', big: 1 }); sendInv(p);
  }
}

function dropLoot(z, p, m) {
  const s = p.stats, boss = !!m.def.boss, el = m.elite; if (boss) yolAc(p, m.type);
  const gold = () => Math.round((4 + m.lvl * 2.2) * D.rnd(.6, 1.4) * (1 + s.goldFind / 100) * (1 + z.tier * .3) * (m.rw || 1));
  const L = boss || el === 2 ? [] : null, put = d => L ? L.push(d) : addDrop(z, p, { ...d, f: [m.x, m.y] }); // V30: boss ve elit ganimeti sırayla fırlar, en değerlisi en son
  const at = () => ({ x: m.x + D.rnd(-1.6, 1.6), y: m.y + D.rnd(-1.6, 1.6) });
  if (R() < (el ? 1 : .42)) put({ kind: 'gold', amt: gold() * (boss ? 12 : el ? 3 : 1), ...at() });
  if (R() < .1) put({ kind: 'orb', ...at() });
  if (R() < .04 || boss) put({ kind: 'pot', ...at() });
  const n = boss ? 3 + ((R() * 2) | 0) + (z.tier ? 1 : 0) : el === 2 ? 2 : el === 1 ? (R() < .6 ? 1 : 0) : (R() < .085 ? 1 : 0);
  for (let i = 0; i < n; i++) { let r = D.rollRarity(s.magicFind, z.tier, boss || el === 2);
    if (boss) { const x = R() - Math.min(z.tier, 10) * .015 - Math.min(s.magicFind, 200) / 2000; r = Math.max(r, x < .05 ? 4 : x < .45 ? 3 : 2); } // v20.1: boss sıradan/büyülü düşürmez — en az Nadir, %40 efsanevi, %5 eşsiz
    else if (el === 2) r = Math.max(r, 2); else if (el === 1) r = Math.max(r, 1);
    if (r === 0 && (m.lvl >= 10 || R() < .6)) continue; /* Loot 2.0: Sv10 üstü özelliksiz eşya düşmez */
    put({ kind: 'item', item: D.genItem(m.lvl + (boss ? 2 : 0), r, undefined, boss || r >= 2 || R() < .75 ? p.cls : null, boss ? .5 : el === 2 ? .25 : 0, null, D.barOf(p, p.cls)), ...at() }); }
  // v15 boss garantisi (Diablo IV): her boss en az bir efsanevi (%20 eşsiz), %25 Kadim (+%25 özellik), seviyesinin 2 üstü
  if (boss) { const own = D.BOSS_UNIQ[m.type] && R() < .16 + Math.min(z.tier, 10) * .02, it = D.genItem(m.lvl + 2, own || R() < .2 + Math.min(z.tier, 10) * .02 ? 4 : 3, undefined, p.cls, .6, own ? m.type : null, D.barOf(p, p.cls)); ustaGift(p, it, m.type); if (R() < .25 + Math.min(z.tier, 10) * .03) { it.anc = 1; it.aff.forEach(a => { if (typeof a.v === 'number') a.v = Math.round(a.v * 1.25 * 10) / 10; }); if (it.ow == null) it.name = 'Kadim ' + it.name; } put({ kind: 'item', item: it, ...at() }); if (it.anc) send(p, { t: 'msg', text: '✦ Kadim eşya düştü: ' + it.name, c: '#ffb040', big: 1 }); }
  if (el === 2 && R() < .25) put({ kind: 'item', item: D.genItem(m.lvl + 1, Math.max(2, D.rollRarity(s.magicFind, z.tier, true)), undefined, p.cls), ...at() });
  // MU: mücevherler ve mükemmel eşyalar
  const jm = (boss ? 25 : el === 2 ? 6 : el === 1 ? 3 : 1) * (m.golden ? 8 : 1) * (1 + z.tier * .15) * (1 + Math.min(1, m.lvl / 40));
  for (const j in D.JEWELS) if (R() < D.JEWELS[j].rate * jm) put({ kind: 'jewel', j, ...at() });
  for (const c in D.COMPS) if (R() < D.COMPS[c].rate * jm) put({ kind: 'comp', c, ...at() });
  if (boss) for (let i = 0; i < 2 + z.tier; i++) put({ kind: 'jewel', j: D.pick(['bless', 'bless', 'soul', 'chaos', 'life']), ...at() });
  if ((boss && !z.def.rift) || (el === 2 && R() < .08)) put({ kind: 'jewel', j: 'rift', ...at() });
  const sc = (m.riftG ? .8 : boss ? .22 : m.golden ? .08 : el === 2 ? .015 : el === 1 ? .004 : .0006) * (1 + z.tier * .05) * (1 + s.magicFind / 300);
  if (m.lvl >= 8 && R() < sc) put({ kind: 'item', item: D.genSet(m.lvl + 1), ...at() });
  { const lgc = (m.riftG ? .35 : boss ? .12 : m.golden ? .05 : el === 2 ? .006 : el === 1 ? .002 : 0) * (1 + Math.min(z.tier, 10) * .06); if (m.lvl >= 10 && R() < lgc) put({ kind: 'lgem', g: D.pick(Object.keys(D.LGEMS)), ...at() }); }
  const ex = boss ? .3 : m.golden ? .35 : el === 2 ? .06 : el === 1 ? .02 : .0035;
  if (R() < ex * (1 + s.magicFind / 200)) { const it = D.genItem(m.lvl + 2, D.pick([0, 1, 1, 2])); if (['weapon', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring'].includes(it.slot)) { D.addExc(it, R() < .15 ? 3 : R() < .45 ? 2 : 1); if (R() < .3) it.up = 1 + ((R() * 4) | 0); put({ kind: 'item', item: it, ...at() }); } }
  if (L) { const deg = d => d.kind === 'item' ? 10 + (d.item.set ? 40 : 0) + (d.item.rarity || 0) * 10 + (d.item.anc ? 5 : 0) + (d.item.exc ? 25 : 0) : d.kind === 'lgem' ? 36 : d.kind === 'jewel' ? 5 : d.kind === 'comp' ? 4 : d.kind === 'gold' ? 0 : 1;
    L.sort((a, b) => deg(a) - deg(b)); const n = L.length, a0 = R() * 6.28; let w = boss ? .7 : .25;
    L.forEach((d, i) => { const son = boss && i === n - 1, a = a0 + i * 2.4, r = son ? 1.5 : 1.7 + 1.5 * Math.sqrt((i + 1) / n), b = son ? Math.atan2(p.y - m.y, p.x - m.x) : a; w += son ? .75 : boss ? Math.min(.16, 2.2 / n) : .1; d.x = m.x + Math.cos(b) * r; d.y = m.y + Math.sin(b) * r; if (!canStand(z, d.x, d.y, .2)) { d.x = m.x + Math.cos(b) * .9; d.y = m.y + Math.sin(b) * .9; } addDrop(z, p, { ...d, f: [m.x, m.y], w: Math.round(w * 100) / 100 }); }); }
}
function addDrop(z, p, d) {
  if (!canStand(z, d.x, d.y, .2)) { d.x = p.x + D.rnd(-1, 1); d.y = p.y + D.rnd(-1, 1); }
  d.id = EID++; d.owner = p.id; d.on = p.name; d.t = 0; d.born = Date.now(); z.drops.set(d.id, d); send(p, { t: 'drop', d });
  if (d.kind === 'item' && d.item.exc) env.log(`GANİMET ${p.name}: ${d.item.name}`);
  if (d.kind === 'item' && d.item.rarity >= 3) env.log(`GANİMET ${p.name}: ${D.RARITY[d.item.rarity].name} ${d.item.name} (Sv${d.item.ilvl})`);
}

function addBuff(p, b) { p.buffs = p.buffs.filter(x => x.id !== b.id); p.buffs.push({ ...b, t: b.dur }); recalcMove(p); }
function recalcMove(p) { p.moveMul = 1 + buffSum(p, 'moveSpeed') / 100; }

const LPS = { fx: (...a) => fx(...a), hitMon: (...a) => hitMon(...a), explode: (...a) => explode(...a), healP: (...a) => healP(...a), addBuff: (...a) => addBuff(...a), castEcho: (...a) => castSkill(...a), now: () => simT, later: (...a) => later(...a), send: (...a) => send(...a) }; // v25 beceri güçleri
const GLA = { fx: (...a) => fx(...a), hitMon: (...a) => hitMon(...a), damageMon: (...a) => damageMon(...a), tip: (p, s) => send(p, { t: 'msg', text: '◈ ' + s, c: '#d8c8a0' }), burn: (z, p, d) => hurtPlayer(z, p, d, 1, null) };
const A27 = { ...LPS, bicim: (...a) => V27.bicim(A27, ...a), kir: (...a) => breakNear(...a), blocked: (z, x, y) => projBlocked(z, x, y), castKey: (p, k, x, y, e) => castSkill(p, k, x, y, e), damageMon: (...a) => damageMon(...a), landSpot: (...a) => landSpot(...a), recalcMove: p => recalcMove(p), segDist: (...a) => segDist(...a), moveEnt: (...a) => moveEnt(...a), dist: (a, b) => dist(a, b), // v27 mekanik araçları
  shoot(z, p, a, sk, key, mul) { const pr = { id: EID++, x: p.x + Math.cos(a) * .6, y: p.y + Math.sin(a) * .6, vx: Math.cos(a) * sk.speed, vy: Math.sin(a) * sk.speed, life: sk.life, size: sk.size, from: 'p', owner: p, sk, key, mul, pierce: sk.pierce || 0, hit: new Set(), c: sk.color }; z.projs.push(pr); fx(z, { k: 'proj', id: pr.id, x: pr.x, y: pr.y, vx: pr.vx, vy: pr.vy, c: pr.c, s: pr.size, l: pr.life, sk: key, el: sk.el }); },
  cloud(z, p, x, y, sk, key) { const C = sk.cloud; z.areas.push({ kind: 'cloud', x, y, r: C.radius, t: C.dur, tick: C.tick, acc: 0, owner: p, sk: { dmg: C.dmg, color: sk.color, el: sk.el }, key }); fx(z, { k: 'cloud', x, y, r: C.radius, t: C.dur, c: sk.color, s: key }); },
  corpses: (z, p, x, y, r, n) => takeCorpses(z, p, x, y, r, n), gold: (z, p, m, g) => { p.gold += g; },
  ally(z, p, x, y, type, nm, key, mul, t, max, o = {}) { z.allies = z.allies || []; const M = z.allies.filter(a => a.owner === p && a.skKey === key); if (M.length >= max) M[0].t = 0; const ok = canStand(z, x, y); z.allies.push({ id: EID++, owner: p, type, nm, sz: 1, skKey: key, x: ok ? x : p.x, y: ok ? y : p.y, face: p.face, t, atkT: .3, mul, sk: SKILLS[key], ...o }); },
  raise(z, p, x, y, key, mul) { z.allies = z.allies || []; if (z.allies.filter(a => a.owner === p && a.skKey === key).length >= 4) return; z.allies.push({ id: EID++, owner: p, type: 'skeleton', nm: 'Fermanlı', sz: 1, skKey: key, x, y, face: p.face, t: 12, atkT: .4, mul, sk: SKILLS[key] }); } };
function castSkill(p, slot, tx, ty, echo = 0, rep27 = 0) { // echo: efsanevi yankı (bedava, bekleme yok, hasar çarpanı)
  const z = p.zone; if (!z || p.dead || z.def.safe) return;
  const key = typeof slot === 'string' ? slot : D.barOf(p, p.cls)[slot], vk = FO.pick(p, key); let sk = SKILLS[vk]; if (!sk || sk.type === 'passive' || !(p.skills[key] > 0)) return;
  if (!echo && p.w && K28.again(A27, z, p, key, tx, ty)) return; if (!echo && V27.again(A27, z, p, key, sk, tx, ty, rep27)) return; // v27 ikinci basış
  { const mi = p.mods && p.mods[key], md = mi != null && p.skills[key] >= D.MOD_RANK && D.skillMods(vk)[mi]; if (md) sk = D.modSkill(sk, md.fx); }
  const s = p.stats, mlv = D.mastLv(p.mst && p.mst[key]); let rep = null, flowEcho = 0; if (mlv) sk = D.modSkill(sk, D.mastFx(mlv)); // v25 ustalık
  if (slot === 0 && p.ultT > 0 && D.ULT[p.cls]) { const U = D.ULT[p.cls]; if (U.fx) sk = D.modSkill(sk, U.fx); if (U.set) sk = { ...sk, ...U.set, dmg: sk.dmg * (U.set.type === 'nova' ? 1 : 1) }; if (U.heal) healP(p, s.maxHp * U.heal); }
  { const fo = slot === 0 && !(p.ultT > 0) && V27.formOf(p); if (fo) sk = { ...sk, ...fo.sk.set, color: fo.sk.color, dmg: sk.dmg * fo.sk.set.k }; } // v27 dönüşüm: temel saldırı değişir
  let spent = 0;
  for (const lk in s.legs) { const LG = D.LEGENDS[lk]; if (LG && LG.sk === key) { if (LG.fx) sk = D.modSkill(sk, LG.fx); if (LG.rep && !echo) rep = LG.rep; } }
  const lp = s.lp && s.lp[key]; if (lp) sk = LP.shape(p, key, sk, lp); if (lp && lp.usta && sk.form === 0 && sk.ustaYol) sk = { ...sk, dmg: sk.dmg * 1.25 }; // v31: usta yolu + usta eşyası
  if (echo) { /* yankı: bedel/bekleme yok */ } else {
  if (slot === 0) { if (p.atkT > 0) return; p.atkT = 1 / (s.atkSpd * (1 + buffSum(p, 'atkSpd') / 100)); }
  else if (sk.ch) { const c = p.chg[key] ?? sk.ch; if (c <= 0 || p.lockT > 0) return; p.chg[key] = c - 1; } // v12 yük (Diablo Immortal): art arda kullanılabilir
  else { if ((p.cds[key] || 0) > 0 || p.lockT > 0) return; }
  const free = s.legs.echo && R() < .2;
  const full = slot && p.flow && p.flow.n >= D.FLOW.max && p.flow.t > simT;
  if (sk.cost && !free && !full) { if (p.res < sk.cost) { send(p, { t: 'nores' }); return; } p.res -= sk.cost; if (p.seal) FO.onSpend(A27, p, sk.cost, tx, ty); }
  if (!echo) DN.beceri(p, key);
  if (sk.type === 'spend') { spent = p.res; if (!free && !full) p.res = 0; }
  if (sk.gen) p.res = Math.min(s.maxRes, p.res + sk.gen);
  if (sk.cd && !sk.ch) p.cds[key] = sk.cd * (1 - s.cdr / 100);
  if (slot) p.lockT = .25;
  }
  if (!echo && slot) { const F = p.flow && p.flow.t > simT ? p.flow : (p.flow = { n: 0, t: 0, l: [] }); if (F.n >= D.FLOW.max) { flowEcho = D.FLOW.echo; F.n = 0; F.l = []; fx(z, { k: 'flowb', id: p.id, c: sk.color }); } else if (!F.l.includes(key)) { F.n++; F.l.push(key); if (F.l.length > 2) F.l.shift(); } F.t = simT + D.FLOW.t; send(p, { t: 'flow', n: F.n }); if (!flowEcho && mlv >= 5 && sk.dmg && R() < D.ECHO_CH) flowEcho = D.ECHO_MUL; if (flowEcho) later(.28, () => { if (p.zone === z && !p.dead) castSkill(p, slot, tx, ty, flowEcho); }); }
  if (!echo && (sk.type === 'dash' || sk.type === 'blink' || sk.type === 'leap')) { for (const A of z.areas) if (A.kind === 'warn' && A.t > 0 && A.t < D.PERFECT.win && Math.hypot(A.x - p.x, A.y - p.y) < A.r + .4) { addBuff(p, { id: 'perfect', dur: D.PERFECT.dur, dmgPct: D.PERFECT.dmg }); p.res = Math.min(s.maxRes, p.res + D.PERFECT.res); for (const q in p.cds) p.cds[q] = Math.max(0, p.cds[q] - D.PERFECT.cd); fx(z, { k: 'perfect', id: p.id, x: p.x, y: p.y }); break; } }
  if (rep) for (let i = 1; i <= rep.n; i++) later(rep.delay * i, () => { if (p.zone === z && !p.dead) castSkill(p, slot, tx + D.rnd(-(rep.spread || 0), rep.spread || 0), ty + D.rnd(-(rep.spread || 0), rep.spread || 0), rep.mul); });
  if (z.gol && z.gol.length && slot && !sk.basic && sk.el && Math.hypot(tx - p.x, ty - p.y) < 14) later(.35, () => { if (p.zone === z) GL.touch(GLA, z, p, tx, ty, sk.el); }); // yere atılan beceri göleti düşman olmadan da tetikler
  if (lp && !echo) LP.cast(LPS, z, p, slot, key, sk, tx, ty, lp);
  if (s.fate && !echo) { const f = FT.cast(LPS, z, p, slot, sk, p.x, p.y); if (f) later(.18, () => { if (p.zone === z && !p.dead) f === 'twin' ? castSkill(p, slot, p.x * 2 - tx, p.y * 2 - ty, .7) : castSkill(p, slot, tx, ty, .6); }); }
  p.combatT = 3;
  if (sk.heal) p.hp = Math.min(s.maxHp, p.hp + s.maxHp * sk.heal);
  if (sk.buff && sk.type !== 'buff' && sk.type !== 'form') { addBuff(p, { id: key + '_b', ...sk.buff }); fx(z, { k: 'buff', id: p.id, c: sk.color, s: key, t: sk.buff.dur }); }
  let a = Math.atan2(ty - p.y, tx - p.x); if (!isFinite(a)) a = p.face; p.face = a;
  let d = Math.hypot(tx - p.x, ty - p.y); if (sk.range) d = Math.min(d, sk.range);
  { const far = ['ground', 'cloud', 'leap', 'dash'].includes(sk.type), k = far ? d : sk.type === 'melee' ? 1.3 : 0; if (sk.type !== 'buff') breakNear(z, p, p.x + Math.cos(a) * k, p.y + Math.sin(a) * k, sk.type === 'nova' || far ? Math.min(6, sk.radius || sk.r || 2.5) : 1.6); }
  const ca = Math.cos(a), sa = Math.sin(a); let gx = p.x + ca * d, gy = p.y + sa * d;
  // kombo (Diablo Immortal / Grim Dawn Cadence): temel saldırının her 3. vuruşu %60 daha güçlü ve görsel olarak ayrı
  let fin = 0, zn = null, zi = 0; if (slot === 0 && sk.basic) { zi = p.combo = ((p.comboT > 0 ? p.combo : 0) || 0) + 1; p.comboT = 2; if (sk.k28 && !echo) zn = ZN31[sk.znk || p.cls]?.[zi - 1]; if (p.combo >= 3) { fin = 1; p.combo = 0; } }
  const rk30 = (p.skills[key] || 1) + (s.allSkills || 0), kd30 = echo || p._sh ? 0 : rk30 >= 12 ? 3 : rk30 >= 9 ? 2 : rk30 >= 5 ? 1 : 0; // V30 kademe: görüntü beceriyle büyür
  fx(z, { k: 'cast', id: p.id, s: vk, x: p.x, y: p.y, tx: gx, ty: gy, a, fin, ...(zn ? { zn: zi } : {}), ...(sk.znk ? { zk: sk.znk } : {}), el: sk.el, ...(kd30 ? { kd: kd30 } : {}), ...(p._sh ? { sh: 1 } : {}) });
  if (!echo && !['dash', 'blink', 'leap', 'buff', 'summon', 'rush'].includes(sk.type) && !V27.T.has(sk.type)) { const S = V27.shadowOf(p, key); if (S) later(.18, () => { if (p.zone !== z || p.dead) return; const o = [p.x, p.y, p.face]; p.x = S.x; p.y = S.y; p._sh = 1; try { castSkill(p, slot, tx, ty, S.sk.echo); } finally { [p.x, p.y, p.face] = o; p._sh = 0; } }); } // v27 gölge
  let mul = (sk.dmg || 0) * (fin ? 1.6 : 1) * (echo || 1) * D.linkMul(key, D.CLASSES[p.cls].tree, SKILLS, p.skills) * (p.flow && p.flow.t > simT ? 1 + p.flow.n * D.FLOW.pct / 100 : 1); // v25 kök bağları + akış
  // v14 Nekromant ceset ustalığı (Diablo/Grim Dawn): ölen canavarlar ceset bırakır; ceset tüketen beceriler güçlenir
  if (key === 'corpse') { const cs = takeCorpses(z, p, gx, gy, sk.radius * 2.2, 5);
    if (cs.length) { for (const c of cs) z.areas.push({ kind: 'delay', x: c.x, y: c.y, t: sk.delay, fn: () => { fx(z, { k: 'boom', x: c.x, y: c.y, r: sk.radius, c: 0x8a2a10, shake: 1 }); for (const m of z.mons.values()) if (m.alive && Math.hypot(m.x - c.x, m.y - c.y) <= sk.radius + m.size * .4) hitMon(z, p, m, mul * 1.15, sk, { key }); } }); return; }
    mul *= .6; }
  else if (p.cls === 'necro' && (key === 'skeletons' || key === 'golem')) { const cs = takeCorpses(z, p, p.x, p.y, 10, key === 'golem' ? 4 : 3); if (cs.length) sk = { ...sk, count: (sk.count || 3) + (key === 'golem' ? 0 : cs.length), dmg: sk.dmg * (1 + cs.length * (key === 'golem' ? .25 : .1)), dur: sk.dur * 1.3 }; }
  else if (key === 'soulharvest' || key === 'deathnova') { const cs = takeCorpses(z, p, p.x, p.y, sk.radius + 1, 5); if (cs.length) { mul *= 1 + cs.length * .15; healP(p, s.maxHp * .015 * cs.length); } }
  if (K28.T.has(sk.type)) { K28.cast(A27, z, p, sk, key, mul, a, gx, gy); return; }
  if (V27.T.has(sk.type)) { V27.cast(A27, z, p, sk, key, mul, a, gx, gy, echo, spent); return; }
  if (sk.seq) FO.seq(A27, z, p, key, sk, p.x, p.y, gx, gy, a, mul); // v27 dönüşüm dizisi
  if (p.seal && !echo && ['blink', 'dash', 'leap'].includes(sk.type)) later(.02, () => { if (p.zone === z && !p.dead) FO.onDodge(A27, p); });
  if (sk.act && !echo) { const ox = p.x, oy = p.y; later(0, () => { if (p.zone === z && !p.dead) V27.act(A27, z, p, key, sk, ox, oy); }); } // v27 yeniden tasarım
  if (!echo && p.v) { mul *= V27.ambush(A27, z, p, key, sk); if (slot === 0) V27.basic(A27, z, p); }
  switch (sk.type) {
    case 'melee':
      p.vz = zi; if (zn && (zn.arc || zn.in)) { zincir31(A27, z, p, sk, key, mul, a, zn); break; }
      for (const m of z.mons.values()) {
        if (!m.alive) continue; const md = dist(p, m); if (md > sk.range + m.size * .4) continue;
        let da = Math.atan2(m.y - p.y, m.x - p.x) - a; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283;
        if (Math.abs(da) <= sk.arc / 2 || md < 1) hitMon(z, p, m, mul, sk, { key });
      }
      break;
    case 'proj': {
      const n = (sk.count || 1) + (zn?.n ? zn.n - 1 : 0) + (s.legs.splitshot ? 2 : 0), sp = sk.spread || zn?.ac || (n > 1 ? .4 : 0), hz = sk.speed * (zn?.hiz || 1), rg = sk.ring ? new Map() : null; // v27: halkanın en çok 3 mermisi aynı hedefe değer (hedefin içinde durup hepsini yedirmek yok)
      for (let i = 0; i < n; i++) {
        const aa = sk.ring ? a + i / n * 6.283 : a + (n > 1 ? (i / (n - 1) - .5) * sp * (n > (sk.count || 1) ? 1.3 : 1) : 0);
        const pr = { id: EID++, x: p.x + ca * .6, y: p.y + sa * .6, vx: Math.cos(aa) * hz, vy: Math.sin(aa) * hz, life: (sk.life || 1.1) / (zn?.hiz || 1), size: sk.size * (zn?.boy ? 1.3 : 1), from: 'p', owner: p, sk, key, mul: mul * (zn?.k || 1), zn: zi, pierce: sk.ret ? 99 : (sk.pierce || 0) + (zn?.del || 0), hit: new Set(), c: sk.color, ret: sk.ret, rg };
        z.projs.push(pr); fx(z, { k: 'proj', id: pr.id, x: pr.x, y: pr.y, vx: pr.vx, vy: pr.vy, c: pr.c, s: pr.size, l: pr.life, sk: key, el: sk.el, ...(zn?.boy ? { b: zn.boy } : {}) });
      }
      break;
    }
    case 'nova': {
      const n = sk.pulses || 1, nv = () => { if (p.zone !== z || p.dead) return; for (const m of z.mons.values()) if (m.alive && dist(p, m) <= sk.radius + m.size * .4) { hitMon(z, p, m, mul / n * (n > 1 ? 1.2 : 1), sk, { key }); if (sk.taunt && !m.def.boss) { m.target = p; m.thinkT = .3; } }
        fx(z, { k: 'nova', x: p.x, y: p.y, r: sk.radius, c: sk.color, s: key }); };
      nv(); for (let i = 1; i < n; i++) later(i * (sk.pulseT || .5), nv); // v18 nabız (art arda dalgalar)
      break; }
    case 'leap': {
      const tgt = landSpot(z, p, gx, gy);
      p.x = tgt.x; p.y = tgt.y; p.invuln = .45; send(p, { t: 'tele', x: p.x, y: p.y, leap: .45 });
      later(.45, () => { if (p.zone !== z) return; for (const m of z.mons.values()) if (m.alive && dist(p, m) <= sk.radius + m.size * .4) hitMon(z, p, m, mul, sk, { key }); fx(z, { k: 'boom', x: p.x, y: p.y, r: sk.radius, c: sk.color, shake: 1 }); });
      break;
    }
    case 'blink': case 'dash': {
      const ox = p.x, oy = p.y, tgt = landSpot(z, p, gx, gy); p.x = tgt.x; p.y = tgt.y; if (sk.type === 'dash') p.invuln = .3;
      if (sk.dmg) for (const m of [...z.mons.values()]) if (m.alive && segDist(m.x, m.y, ox, oy, p.x, p.y) < 1.6 + m.size * .4) { hitMon(z, p, m, mul, { ...sk, type: 'leap' }, { key }); } // v13 Öfkeli Hücum: yolundakileri vurup savurur
      if (sk.trail) { const L = Math.hypot(p.x - ox, p.y - oy), n = Math.max(1, Math.round(L / 1.8)); for (let i = 0; i <= n; i++) { const x = ox + (p.x - ox) * i / n, y = oy + (p.y - oy) * i / n; z.areas.push({ kind: 'cloud', x, y, r: 1.2, t: sk.trail, tick: .5, acc: 0, owner: p, sk: { ...sk, dmg: sk.trailDmg || .3 }, key }); fx(z, { k: 'cloud', x, y, r: 1.2, t: sk.trail, c: sk.color, s: key }); } } // v18 iz bırakan atılma
      if (sk.endNova) { for (const m of z.mons.values()) if (m.alive && dist(p, m) <= sk.endNova + m.size * .4) hitMon(z, p, m, mul, { ...sk, type: 'nova' }, { key }); fx(z, { k: 'nova', x: p.x, y: p.y, r: sk.endNova, c: sk.color, s: key }); }
      send(p, { t: 'tele', x: p.x, y: p.y, dash: sk.type === 'dash' ? .3 : 0 }); break;
    }
    case 'buff':
      addBuff(p, { id: key, ...sk.buff }); fx(z, { k: 'buff', id: p.id, c: sk.color, s: key, t: sk.buff.dur }); break;
    case 'ground': case 'trap':
      fx(z, { k: sk.type === 'trap' ? 'trap' : 'meteor', x: gx, y: gy, r: sk.radius, t: sk.delay, c: sk.color, vis: sk.vis || 0 });
      if (sk.pull) for (let i = 0; i < 4; i++) later(i * sk.delay / 4, () => { for (const m of z.mons.values()) { if (!m.alive || m.def.boss) continue; const dd = Math.hypot(m.x - gx, m.y - gy); if (dd < sk.radius * 2 && dd > .8) { const a = Math.atan2(gy - m.y, gx - m.x); m.charge = { vx: Math.cos(a) * 8, vy: Math.sin(a) * 8, t: .15, hit: new Set(), soft: 1 }; } } }); // v13 kara delik / mezar kavrayışı: içine çek
      z.areas.push({ kind: 'delay', x: gx, y: gy, t: sk.delay, fn: () => {
        for (const m of z.mons.values()) if (m.alive && Math.hypot(m.x - gx, m.y - gy) <= sk.radius + m.size * .4) hitMon(z, p, m, mul, sk, { key });
        if (!sk.vis) fx(z, { k: 'boom', x: gx, y: gy, r: sk.radius, c: sk.color, shake: sk.type === 'ground' ? 1 : 0, meteor: sk.type === 'ground' ? 1 : 0 });
        if (sk.burn) z.areas.push({ kind: 'cloud', x: gx, y: gy, r: sk.radius * .8, t: 3, tick: .5, acc: 0, owner: p, sk: { ...sk, burn: null, dmg: .35 }, key });
      } });
      break;
    case 'summon': { // v12 Grim Dawn tarzı çağrılan yardımcılar: süreli, sahibini izler, en yakın canavara saldırır
      z.allies = (z.allies || []).filter(al => { if (al.owner !== p) return true; fx(z, { k: 'gone', id: al.id }); return false; });
      for (let i = 0; i < (sk.count || 3); i++) { const aa = a + (i - ((sk.count || 3) - 1) / 2) * .9, x = p.x + Math.cos(aa) * 1.8, y = p.y + Math.sin(aa) * 1.8, ok = canStand(z, x, y); z.allies.push({ id: EID++, owner: p, type: sk.ally || 'skeleton', nm: sk.anm || 'İskelet', sz: sk.asz || 1, skKey: key, x: ok ? x : p.x, y: ok ? y : p.y, face: a, t: sk.dur || 20, atkT: R(), mul, sk }); fx(z, { k: 'boom', x, y, r: 1, c: 0x9adf60 }); }
      break;
    }
    case 'cloud':
      if (sk.move) { const v = sk.move; z.areas.push({ kind: 'cloud', x: p.x + ca, y: p.y + sa, vx: ca * v, vy: sa * v, r: sk.radius, t: sk.dur, tick: sk.tick, acc: 0, owner: p, sk, key }); fx(z, { k: 'vortex', x: p.x + ca, y: p.y + sa, vx: ca * v, vy: sa * v, r: sk.radius, t: sk.dur, c: sk.color, el: sk.el }); break; } // v18 gezgin girdap
      z.areas.push({ kind: 'cloud', x: gx, y: gy, r: sk.radius, t: sk.dur, tick: sk.tick, acc: 0, owner: p, sk, key });
      fx(z, { k: 'cloud', x: gx, y: gy, r: sk.radius, t: sk.dur, c: sk.color, s: key });
      break;
    default: castV18(z, p, sk, key, mul, a, gx, gy);
  }
}
// ---------- v18 yeni beceri mekanikleri (Diablo Immortal / Grim Dawn / D4 araştırması): her biri ayrı oynanış ----------
const monsNear = (z, x, y, r) => [...z.mons.values()].filter(m => m.alive && Math.hypot(m.x - x, m.y - y) <= r + m.size * .4);
function castV18(z, p, sk, key, mul, a, gx, gy) {
  const ca = Math.cos(a), sa = Math.sin(a), H = (m, k = 1, s2 = sk) => hitMon(z, p, m, mul * k, s2, { key });
  switch (sk.type) {
    case 'chain': { // zincir: imlece en yakın düşmandan başlar, sıçradıkça zayıflar
      let cur = null, bd = 1e9; for (const m of z.mons.values()) { if (!m.alive || dist(p, m) > sk.range) continue; const d = Math.hypot(m.x - gx, m.y - gy); if (d < bd) { bd = d; cur = m; } }
      const pts = [[+p.x.toFixed(1), +p.y.toFixed(1)]], hit = new Set(); let k = 1;
      for (let i = 0; cur && i < sk.jumps; i++) { hit.add(cur.id); pts.push([+cur.x.toFixed(1), +cur.y.toFixed(1)]); H(cur, k); k *= sk.fall || .85; let nx = null, nd = sk.jr || 6; for (const m of z.mons.values()) { if (!m.alive || hit.has(m.id)) continue; const d = dist(cur, m); if (d < nd) { nd = d; nx = m; } } if (!nx && sk.back && cur.alive) nx = cur; cur = nx; }
      if (pts.length < 2) pts.push([+gx.toFixed(1), +gy.toFixed(1)]);
      fx(z, { k: 'chain', pts, c: sk.color, el: sk.el }); break; }
    case 'beam': { // ışın: anında delen çizgi; ticks>1 ise kanallı (aynı yöne art arda)
      const L = sk.range, w = sk.width || 1, n = sk.ticks || 1;
      for (let t = 0; t < n; t++) for (let q = 0; q < (sk.fan || 1); q++) later(t * (sk.tickT || .2), () => { if (p.zone !== z || p.dead) return; const b = a + (sk.sweep ? sk.sweep * t / n : 0) + (sk.fan ? (q - (sk.fan - 1) / 2) * sk.fanA : 0), ox = p.x, oy = p.y, ex = ox + Math.cos(b) * L, ey = oy + Math.sin(b) * L;
        for (const m of [...z.mons.values()]) if (m.alive && segDist(m.x, m.y, ox, oy, ex, ey) < w + m.size * .4) { H(m, 1 / n * (n > 1 ? 1.25 : 1)); if (sk.drain) healP(p, p.stats.maxHp * sk.drain); }
        fx(z, { k: 'beam', x: ox, y: oy, a: b, l: L, w, c: sk.color, el: sk.el, t: sk.tickT || .2 }); });
      break; }
    case 'cone': { // koni: nefes/yelpaze; push ise geri savurur
      if (sk.breath) { for (let t = 1; t < sk.breath; t++) later(t * sk.breathT, () => { if (p.zone === z && !p.dead) castV18(z, p, { ...sk, breath: 0 }, key, mul, p.face, gx, gy); }); }
      for (const m of z.mons.values()) { if (!m.alive) continue; const md = dist(p, m); if (md > sk.range + m.size * .4) continue; let da = Math.atan2(m.y - p.y, m.x - p.x) - a; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283;
        if (Math.abs(da) <= sk.arc / 2 || md < 1) { H(m); if (sk.push && m.alive && !m.def.boss) { const aa = Math.atan2(m.y - p.y, m.x - p.x); m.charge = { vx: Math.cos(aa) * sk.push, vy: Math.sin(aa) * sk.push, t: .25, hit: new Set(), soft: 1, by: p }; } } }
      fx(z, { k: 'cone', x: p.x, y: p.y, a, r: sk.range, arc: sk.arc, c: sk.color, el: sk.el }); break; }
    case 'orbit': // yörünge: etrafında dönen bıçak/ruh/küreler; sahibini izler
      z.areas = z.areas.filter(ar => !(ar.kind === 'orbit' && ar.owner === p && ar.key === key));
      z.areas.push({ kind: 'orbit', owner: p, r: sk.radius, t: sk.dur, tick: sk.tick || .4, acc: 0, sk, key, mul });
      fx(z, { k: 'orbit', id: p.id, r: sk.radius, t: sk.dur, c: sk.color, n: sk.count || 3, el: sk.el }); break;
    case 'turret': case 'totem': { // sabit kule (mermi atar) / totem (nabız atar)
      z.allies = (z.allies || []).filter(al => { if (al.owner !== p || al.skKey !== key) return true; fx(z, { k: 'gone', id: al.id }); return false; });
      const t = landSpot(z, p, gx, gy);
      for (let i = 0; i < (sk.count || 1); i++) { const x = t.x + (i ? D.rnd(-1.5, 1.5) : 0), y = t.y + (i ? D.rnd(-1.5, 1.5) : 0), ok = canStand(z, x, y);
        z.allies.push({ id: EID++, owner: p, type: sk.ally || 'ghostskull', nm: sk.anm || 'Kule', sz: sk.asz || .8, skKey: key, x: ok ? x : t.x, y: ok ? y : t.y, face: a, t: sk.dur || 12, atkT: .3, mul, sk, fixed: sk.type }); }
      fx(z, { k: 'boom', x: t.x, y: t.y, r: 1.4, c: sk.color }); break; }
    case 'wall': { // duvar: nişana dik bir sıra yanan/donduran alan
      const n = sk.count || 5, px = -sa, py = ca;
      for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * (sk.gap || 1.6), W = sk.walk ? { vx: ca * sk.walk, vy: sa * sk.walk } : {}, x = (sk.walk ? p.x + ca * 1.5 : gx) + px * o, y = (sk.walk ? p.y + sa * 1.5 : gy) + py * o; if (projBlocked(z, x, y)) continue;
        z.areas.push({ kind: 'cloud', x, y, ...W, r: sk.radius, t: sk.dur, tick: sk.tick, acc: 0, owner: p, sk, key }); if (sk.walk) fx(z, { k: 'vortex', x, y, ...W, r: sk.radius, t: sk.dur, c: sk.color, el: sk.el }); else fx(z, { k: 'cloud', x, y, r: sk.radius, t: sk.dur, c: sk.color, s: key }); }
      break; }
    case 'mark': // lanet/işaret: alandakiler daha çok hasar alır (Grim Dawn lanetleri)
      for (const m of monsNear(z, gx, gy, sk.radius)) { m.vulnT = sk.mark.dur; m.vulnP = Math.max(m.vulnT > 0 ? m.vulnP || 0 : 0, sk.mark.pct); if (sk.dmg) H(m); if (sk.taunt && !m.def.boss) { m.target = p; m.thinkT = .2; } }
      fx(z, { k: 'mark', x: gx, y: gy, r: sk.radius, c: sk.color, el: sk.el }); break;
    case 'barrage': { // yağmur: alana rastgele düşen çok sayıda küçük darbe
      const n = sk.count || 8, rr = sk.radius;
      for (let i = 0; i < n; i++) later(i * (sk.dur || 1.6) / n, () => { if (p.zone !== z) return; const r0 = Math.sqrt(R()) * rr, an = R() * 6.283, x = gx + Math.cos(an) * r0, y = gy + Math.sin(an) * r0;
        for (const m of monsNear(z, x, y, sk.hitR || 1.8)) H(m, 1 / Math.sqrt(n));
        fx(z, { k: 'impact', x, y, r: sk.hitR || 1.8, c: sk.color, el: sk.el }); });
      break; }
    case 'rush': { // akın: en yakın N düşmana sırayla ışınlanıp vurur (Yedi Yönlü Darbe tarzı)
      const hit = new Set(); let from = { x: gx, y: gy };
      for (let i = 0; i < (sk.count || 4); i++) later(i * .13, () => { if (p.zone !== z || p.dead) return; let tg = null, bd = sk.range; for (const m of z.mons.values()) { if (!m.alive || hit.has(m.id)) continue; const d = Math.hypot(m.x - from.x, m.y - from.y); if (d < bd) { bd = d; tg = m; } }
        if (!tg) return; hit.add(tg.id); const ox = p.x, oy = p.y, s0 = landSpot(z, p, tg.x - Math.cos(a) * .9, tg.y - Math.sin(a) * .9); p.x = s0.x; p.y = s0.y; from = tg; p.invuln = .2;
        H(tg, 1); send(p, { t: 'tele', x: p.x, y: p.y, dash: .12 }); fx(z, { k: 'beam', x: ox, y: oy, a: Math.atan2(p.y - oy, p.x - ox), l: Math.hypot(p.x - ox, p.y - oy), w: .4, c: sk.color, el: sk.el, t: .15 }); });
      break; }
  }
}
function landSpot(z, p, gx, gy) {
  const n = 12; let best = { x: p.x, y: p.y };
  for (let i = 1; i <= n; i++) { const x = p.x + (gx - p.x) * i / n, y = p.y + (gy - p.y) * i / n; if (canStand(z, x, y)) best = { x, y }; else if (projBlocked(z, x, y)) break; }
  return best;
}

// ---------------- Kombinasyon: tick ----------------
// v14 fizik: canavarlar üst üste binmez, oyuncunun içinden geçmez; kütle ~ boyut², büyük olan az itilir
function separate(z) {
  const G = new Map(), C = 2.5, key = (x, y) => (x / C | 0) * 8192 + (y / C | 0), rad = e => .42 * (e.size || 1);
  for (const m of z.mons.values()) if (m.alive) { const k = key(m.x, m.y); let c = G.get(k); if (!c) G.set(k, c = []); c.push(m); }
  for (const m of z.mons.values()) { if (!m.alive) continue; const cx = m.x / C | 0, cy = m.y / C | 0, mm = (m.size || 1) ** 2 * (m.def.boss ? 8 : 1);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const o of G.get((cx + dx) * 8192 + cy + dy) || []) {
      if (o.id <= m.id) continue; const ox = o.x - m.x, oy = o.y - m.y, d = Math.hypot(ox, oy) || .01, ov = rad(m) + rad(o) - d; if (ov <= 0) continue;
      const om = (o.size || 1) ** 2 * (o.def.boss ? 8 : 1), wm = om / (mm + om), nx = ox / d, ny = oy / d, k = Math.min(ov, .5) * .6;
      moveEnt(z, m, -nx * k * wm, -ny * k * wm); moveEnt(z, o, nx * k * (1 - wm), ny * k * (1 - wm)); }
    for (const p of z.players) { if (p.dead) continue; const ox = m.x - p.x, oy = m.y - p.y, d = Math.hypot(ox, oy) || .01, on = m.def.boss ? .4 : oy > 0 && Math.abs(ox) < 1 ? .95 : .62 /* V31: kameraya bakan yanda kahramanın önünü kapatmasın; boss mesafesi değişmez */, ov = Math.max(rad(m) + .4, Math.min(rad(m) + on, (m.def.range || 1.7) * .85)) - d; if (ov > 0) { const k = Math.min(ov, ov > rad(m) ? .4 : .14); moveEnt(z, m, ox / d * k, oy / d * k); } } }
}
function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1; let t = ((px - ax) * dx + (py - ay) * dy) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - t * dx, py - ay - t * dy); }

const CP = { PETS: D.PETS, id: () => EID++, fx: (...a) => fx(...a), dist: (...a) => dist(...a), move: (...a) => moveEnt(...a), stand: (z, x, y) => canStand(z, x, y), hit: (...a) => hitMon(...a), heal: (p, v) => healP(p, v), grab: (p, z, d) => grabMisc(p, z, d), inv: p => sendInv(p), msg: (p, text, c, big) => send(p, { t: 'msg', text, c, big: big ? 1 : 0 }), say: (z, al, s) => fx(z, { k: 'say', id: al.id, s }),
  shoot: (z, al, a, mul, o) => { const pr = { id: EID++, x: al.x, y: al.y, vx: Math.cos(a) * 17, vy: Math.sin(a) * 17, life: 1, size: .32, from: 'p', owner: al.owner, sk: { type: 'proj', radius: 0, ...o }, key: 'firebolt', mul, pierce: 0, hit: new Set(), c: o.color }; z.projs.push(pr); fx(z, { k: 'proj', id: pr.id, x: pr.x, y: pr.y, vx: pr.vx, vy: pr.vy, c: pr.c, s: pr.size, l: 1, sk: 'firebolt', el: o.el }); } };
function allyTick(z, dt) {
  for (let i = z.allies.length - 1; i >= 0; i--) { const al = z.allies[i], o = al.owner; al.t -= dt; al.atkT -= dt;
    if (al.t <= 0 || o.zone !== z || o.dead) { z.allies.splice(i, 1); if (al.ceset && !al.yutuldu && o.zone === z) (z.corpses ||= []).push({ x: al.x, y: al.y, t: 25 }); fx(z, { k: 'gone', id: al.id }); if (o.comp === al) o.comp = null; continue; }
    if (al.comp) { compTick(CP, z, al, dt); continue; }
    if (al.fixed) { if (al.atkT > 0) continue; const S = al.sk; al.atkT = S.rate || 1;
      if (al.fixed === 'totem') { const ms = monsNear(z, al.x, al.y, S.radius || 5); if (!ms.length && !S.heal) continue; for (const m of ms) hitMon(z, o, m, al.mul, S, { noProc: 1, key: al.skKey }); if (S.heal) for (const q of z.players) if (!q.dead && dist(q, al) < (S.radius || 5)) healP(q, q.stats.maxHp * S.heal); fx(z, { k: 'nova', x: al.x, y: al.y, r: S.radius || 5, c: S.color, s: al.skKey }); continue; }
      let tg = null, bd = S.trange || 12; for (const m of z.mons.values()) { if (!m.alive) continue; const d = dist(m, al); if (d < bd) { bd = d; tg = m; } } if (!tg) continue;
      const aa = Math.atan2(tg.y - al.y, tg.x - al.x); al.face = aa; fx(z, { k: 'atk', id: al.id });
      for (let j = 0; j < (S.shots || 1); j++) { const a2 = aa + (j - ((S.shots || 1) - 1) / 2) * .25, ps = { ...S, type: 'proj', radius: S.boom || 0 }, pr = { id: EID++, x: al.x, y: al.y, vx: Math.cos(a2) * (S.speed || 18), vy: Math.sin(a2) * (S.speed || 18), life: 1, size: S.size || .35, from: 'p', owner: o, sk: ps, key: al.skKey, mul: al.mul, pierce: 0, hit: new Set(), c: S.color };
        z.projs.push(pr); fx(z, { k: 'proj', id: pr.id, x: pr.x, y: pr.y, vx: pr.vx, vy: pr.vy, c: pr.c, s: pr.size, l: pr.life, sk: al.skKey, el: S.el }); }
      continue; }
    let tg = null, bd = 10; for (const m of z.mons.values()) { if (!m.alive) continue; const d = dist(m, al); if (d - (al.hunt && m.k28 && m.k28.mk && m.k28.mk[al.hunt] ? 9 : 0) < bd && dist(m, o) < 16) { bd = d - (al.hunt && m.k28 && m.k28.mk && m.k28.mk[al.hunt] ? 9 : 0); tg = m; } } const av = al.av && al.av.t > simT && al.av.m.alive && dist(al.av.m, o) < 16 ? al.av : null; if (av) tg = av.m; /* Sürü Çağrısı: bütün ölüler gösterilen hedefe atlar */
    if (tg) bd = dist(tg, al); const sp = (av ? 15 : al.v || 5.6) * dt, hk = av && av.ilk ? 2 : al.hunt && tg && tg.k28 && tg.k28.mk && tg.k28.mk[al.hunt] ? 2 : 1; if (tg) { const a = Math.atan2(tg.y - al.y, tg.x - al.x); al.face = a; if (bd > 1.4 + tg.size * .4) moveEnt(z, al, Math.cos(a) * sp, Math.sin(a) * sp); else if (al.atkT <= 0) { al.atkT = 1.1; if (av) av.ilk = 0; fx(z, { k: 'atk', id: al.id }); hitMon(z, o, tg, al.mul * hk, { color: al.sk.color || 0xd8f0c0, type: 'melee' }, { noProc: 1, key: al.skKey }); } }
    else { const d = dist(o, al); if (d > 3.5) { const a = Math.atan2(o.y - al.y, o.x - al.x); al.face = a; moveEnt(z, al, Math.cos(a) * sp * 1.2, Math.sin(a) * sp * 1.2); } } }
}
const MZ = { mon: (z, t, x, y, lv, el = 0, hot = 0) => { if (!canStand(z, x, y)) { let ok = 0; for (let r = 1; r < 5 && !ok; r++) for (let a = 0; a < 6.3 && !ok; a += .8) if (canStand(z, x + Math.cos(a) * r, y + Math.sin(a) * r)) { x += Math.cos(a) * r; y += Math.sin(a) * r; ok = 1; } if (!ok) return null; } const m = spawnMon(z, t, x, y, lv, el, el > 1 ? [D.pick(Object.keys(D.ELITE_AFFIX))] : []); if (m) { m.noRespawn = 1; if (hot) { m.aggro = 40; fx(z, { k: 'nova', x, y, r: 1.4, c: 0x6a1010, s: 'rite' }); } } return m; }, later: (...a) => later(...a), fx: (...a) => fx(...a), dist: (...a) => dist(...a), warn: (...a) => warn(...a), hitMon: (...a) => hitMon(...a), scale: lv => D.monsterLevelScale(lv).dmg, hurt: (z, x, y, r, d, lv, m) => hurtPlayersIn(z, x, y, r, d * (m?.bk || 1), lv, m), line: (z, s) => msgZone(z, s, '#d8c0a0'), prop: (z, k, x, y, e) => { const pr = addProp(z, k, x, y, e); fx(z, { k: 'prop', p: pr }); return pr; }, unprop: (z, pr) => { pr.k = 'yok'; fx(z, { k: 'delprop', i: pr.i }); fx(z, { k: 'dust', x: pr.x, y: pr.y }); }, open: (z, m, t, say) => gorvanOpen(MZ, z, m, t, say),
  tip: (z, k) => { const n = D.LORE.findIndex(l => l.tip === k); if (n < 0) return; for (const p of z.players) if (wxOf(p).notes.includes(n)) send(p, { t: 'tip', s: D.LORE[n].b }); },
  now: () => simT, pick: a => D.pick(a), say: (z, m, k) => bossLine(z, m, k), smash: (z, o) => smashTable(MZ, z, o), free: (z, x, y, r) => canStand(z, x, y, r) || z.props.some(o => o.br && !z.opened.has(o.i) && Math.hypot(o.x - x, o.y - y) < 3.4), move: (z, m, dx, dy) => moveEnt(z, m, dx, dy, .8), kill: (z, g) => killMon(z, g, null),
  stand: (z, x, y, r) => canStand(z, x, y, r), put: (z, e, x, y) => { e.x = x; e.y = y; if (e.eq) send(e, { t: 'tele', x, y }); },
  hurtP: (z, p, d, m) => hurtPlayer(z, p, d * (m.bk || 1), m.lvl, m), shove: (z, p, dx, dy) => { const x = p.x, y = p.y; for (let i = 0; i < 6; i++) moveEnt(z, p, dx / 6, dy / 6); if (p.x !== x || p.y !== y) send(p, { t: 'tele', x: p.x, y: p.y }); }, pullTo: (z, p, x, y) => { if (canStand(z, x, y)) { p.x = x; p.y = y; send(p, { t: 'tele', x, y }); } },
  stag: (z, m, v) => { if (m.stagOn > simT) return; m.stag = Math.min(99, (m.stag || 0) + v); bossStagger(z, m, 0); },
  cone: (z, m, a, h, r, t, dmg) => { const x = m.x, y = m.y; fx(z, { k: 'shp', q: { s: 'w', x, y, r, a, h }, t, c: 0xc02410 }); later(t, () => { if (!m.alive || m.stagOn > simT) return; fx(z, { k: 'swipe', id: m.id, x, y, a, r, h }); for (const p of [...z.players]) { if (p.dead) continue; const d = Math.hypot(p.x - x, p.y - y), q = Math.atan2(p.y - y, p.x - x) - a; if (d < r + .3 && (d < 1.2 || Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < h)) hurtPlayer(z, p, dmg, m.lvl, m); } }); } };
/* V30 Uğultu araçları. yol: noktaya oyuncudan yürünebilir mi (duvar arkasında doğmasın) */
const UG = { D, send: (...a) => send(...a), later: (...a) => later(...a), spawnMon: (...a) => spawnMon(...a), spawnPack: (...a) => spawnPack(...a), canStand: (...a) => canStand(...a), yol: (z, x, y) => z.flow[Math.floor(y / TILE) * z.w + Math.floor(x / TILE)] < 60 };
function zoneTick(z, dt) {
  ugTik(UG, z, dt);
  if (z.scn) mahzenTick(MZ, z, dt);
  packBrain(z, dt);
  for (const p of z.players) if (p.comp || petOf(p)) companion(CP, z, p);
  if (z.allies && z.allies.length) allyTick(z, dt);
  if (z.gol && z.gol.length) GL.tick(GLA, z, dt);
  if (z.traps) for (const tr of z.traps) { tr.t -= dt; if (tr.t > 0) continue; tr.t = 4.5; if ([...z.players].some(p => !p.dead && dist(p, tr) < 16)) { const lv = zoneLevel(z); warn(z, tr.x, tr.y, 1.8, 1, () => { hurtPlayersIn(z, tr.x, tr.y, 1.6, 6 * D.monsterLevelScale(lv).dmg, lv); /* v31: tuzak düşmana da işler; elit ve bossta tavan düşük */ const p = [...z.players].filter(q => !q.dead).sort((a, b) => dist(a, tr) - dist(b, tr))[0]; if (p) for (const m of [...z.mons.values()]) if (m.alive && !m.pvp && dist(m, tr) < 1.6 + (m.size || 1) * .3) damageMon(z, m, m.mhp * (m.def.boss ? .012 : m.elite ? .05 : .2), 0, p); }, 0xff7a20); } } // zemin tuzağı (uyarılı)
  if (z.rooms) for (const r of z.rooms) if (r.ambush) for (const p of z.players) if (!p.dead && p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h) {
    r.ambush = 0; const lv = zoneLevel(z); for (let k = 0; k < 2 + (z.tier >= 3 ? 1 : 0); k++) { const a = k * 3.1 + R(), x = r.cx + Math.cos(a) * r.w * .35, y = r.cy + Math.sin(a) * r.h * .35; if (canStand(z, x, y)) spawnPack(z, x, y, lv, k === 0 && z.tier >= 2 ? 1 : 0); } // v11: daha hafif pusu
    for (const q of z.players) send(q, { t: 'msg', text: '⚠ Pusu!', c: '#ff6040', big: 1 }); break; }
  // oyuncular
  for (const p of z.players) {
    if (p.dead) { p.deathT -= dt; if (p.deathT <= 0) respawn(p); continue; }
    const s = p.stats;
    p.atkT -= dt; p.lockT -= dt; if (p.comboT > 0) p.comboT -= dt; if (p.rootT > 0) { p.rootT -= dt; if (p.caged) for (const q of z.players) if (q !== p && !q.dead && dist(q, p) < 2.2) { p.caged = 0; p.rootT = 0; fx(z, { k: 'boom', x: p.x, y: p.y, r: 1.6, c: 0xddeeff }); fx(z, { k: 'say', id: q.id, s: 'Kafesi kırdım!' }); break; } } p.invuln -= dt; if (p.slowT > 0) p.slowT -= dt;
    for (const k in p.cds) if (p.cds[k] > 0) p.cds[k] -= dt;
    for (const k in p.lgT) if (p.lgT[k] > 0) p.lgT[k] -= dt; if (p.lgShield > 0) p.lgShield -= dt; if (p.ultT > 0) p.ultT -= dt;
    for (const k in p.chg) { const S = SKILLS[k]; if (!S || p.chg[k] >= S.ch) { p.cds[k] = 0; continue; } const cd = S.cd * (1 - s.cdr / 100); p.chgT[k] = (p.chgT[k] || 0) + dt; if (p.chgT[k] >= cd) { p.chgT[k] = 0; p.chg[k]++; } p.cds[k] = p.chg[k] > 0 ? 0 : cd - p.chgT[k]; }
    let ch = false; for (let i = p.buffs.length - 1; i >= 0; i--) { p.buffs[i].t -= dt; if (p.buffs[i].t <= 0) { p.buffs.splice(i, 1); ch = true; } } if (ch) recalcMove(p);
    if (p.v) V27.tick(A27, z, p, dt); if (p.w) K28.tick(A27, z, p, dt);
    p.hp = Math.min(s.maxHp, p.hp + s.hpRegen * dt * (z.def.safe ? 15 : 1));
    const rr = CLASSES[p.cls].resRegen, mv = Math.hypot(p.x - (p._lx ?? p.x), p.y - (p._ly ?? p.y)) > .02; p._lx = p.x; p._ly = p.y;
    // v18.1 sınıfa özgü kaynak: okçu odağı dururken, fırtına akıntısı koşarken hızlı dolar; druid her canlı çağrısı için ek doğa kazanır
    const rk = p.cls === 'hunter' ? (mv ? .5 : 2) : p.cls === 'tempest' ? (mv ? 2 : .5) : 1, rx = p.cls === 'druid' && z.allies ? z.allies.filter(a => a.owner === p).length * 1.5 : 0;
    p.res = Math.max(0, Math.min(s.maxRes, p.res + (rr < 0 ? (p.combatT > 0 ? 0 : rr) : (rr + s.resRegen) * rk + rx) * dt + (rr < 0 ? s.resRegen * dt * .5 : 0)));
    if (p.wtX === p.x && p.wtY === p.y) p.wtT = (p.wtT || 0) + dt; else { p.wtX = p.x; p.wtY = p.y; p.wtT = 0; }
    if (s.legs.bu_sins && p.combatT > 0 && simT - (p.sinT ?? -9) > 5) { p.sinT = simT; p.sinI = ((p.sinI ?? -1) + 1) % 6; addBuff(p, { id: 'sin', dur: 5, ...[{ dmgPct: 30 }, { crit: 20 }, { atkSpd: 25 }, { lifeSteal: 8 }, { armorPct: 50 }, { dmgPct: 12, moveSpeed: 15 }][p.sinI] }); if (p.sinI === 5) p.res = Math.min(s.maxRes, p.res + s.maxRes * .4); }
    pressTick(p, dt); p.combatT -= dt; p.achT = (p.achT || 0) - dt; if (p.achT <= 0) { p.achT = 5; achCheck(p); }
    // otomatik toplama
    for (const d of [...z.drops.values()]) {
      if (d.owner !== p.id || d.kind === 'item' || d.w && Date.now() - d.born < d.w * 1000 + 600) continue; // V30: daha cesetten fırlamamış parça alınmaz
      if (Math.hypot(d.x - p.x, d.y - p.y) < 1.8) grabMisc(p, z, d);
    }
  }
  z.dropT = (z.dropT || 0) + dt;
  if (z.dropT > 5) { z.dropT = 0; const old = Date.now() - 180000; for (const d of z.drops.values()) if (d.born < old) { z.drops.delete(d.id); const o = players.get(d.owner); if (o) send(o, { t: 'undrop', id: d.id }); } }
  if (z.def.safe) return;
  // akış alanı
  z.flowT -= dt; if (z.flowT <= 0) { z.flowT = .4; computeFlow(z); }
  for (const m of z.mons.values()) { monsterTick(z, m, dt); if (m.target) m.target.combatT = 3; }
  separate(z); if (z.corpses && z.corpses.length) z.corpses = z.corpses.filter(c => (c.t -= dt) > 0);
  // ayrışma
  const arr = []; for (const m of z.mons.values()) if (m.target) arr.push(m);
  for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) {
    const a = arr[i], b = arr[j], dx = b.x - a.x, dy = b.y - a.y, md = (a.size + b.size) * .38, d2 = dx * dx + dy * dy;
    if (d2 < md * md && d2 > .0001) { const d = Math.sqrt(d2), push = (md - d) * .5, nx = dx / d * push, ny = dy / d * push; moveEnt(z, a, -nx, -ny, .3); moveEnt(z, b, nx, ny, .3); }
  }
  // mermiler
  for (let i = z.projs.length - 1; i >= 0; i--) {
    const pr = z.projs[i]; const ox = pr.x, oy = pr.y; pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt;
    if (pr.ret === 1 && pr.life < (pr.sk.life || 1.1) / 2) { pr.ret = 2; pr.hit.clear(); const a2 = Math.atan2(pr.owner.y - pr.y, pr.owner.x - pr.x), sp = Math.hypot(pr.vx, pr.vy); pr.vx = Math.cos(a2) * sp; pr.vy = Math.sin(a2) * sp; fx(z, { k: 'px', id: pr.id, x: pr.x, y: pr.y }); pr.id = EID++; fx(z, { k: 'proj', id: pr.id, x: pr.x, y: pr.y, vx: pr.vx, vy: pr.vy, c: pr.c, s: pr.size, l: pr.life, sk: pr.key, el: pr.sk.el }); } // v18 bumerang: yarı yolda geri döner
    if (pr.from === 'p') breakNear(z, pr.owner, pr.x, pr.y, pr.size * .5); /* v31: mermi değdiği kabı kırar */
    let dead = pr.life <= 0 || (!pr.ret && projBlocked(z, pr.x, pr.y));
    if (!dead && pr.from === 'p') {
      for (const m of z.mons.values()) {
        if (!m.alive || pr.hit.has(m.id) || pr.rg && pr.rg.get(m.id) >= 3 || m.pvp && (m.pvp === pr.owner || pr.owner && pr.owner.owner === m.pvp)) continue; // v19: kendi gölge hedefine çarpmaz
        if (segDist(m.x, m.y, ox, oy, pr.x, pr.y) < pr.size + m.size * .45) {
          pr.hit.add(m.id); if (pr.rg) pr.rg.set(m.id, (pr.rg.get(m.id) || 0) + 1); pr.owner.combatT = 3;
          if (pr.sk.radius) { dead = true; break; }
          if (pr.zn) pr.owner.vz = pr.zn; hitMon(z, pr.owner, m, pr.mul, pr.sk, { key: pr.key });
          if (pr.sk.thru && !m.alive && (pr.thru = (pr.thru || 0) + 1) <= pr.sk.thru) { // v28: öldüren ok durmaz, öndeki en yakına döner
            const sp = Math.hypot(pr.vx, pr.vy), a0 = Math.atan2(pr.vy, pr.vx); let q = null, qd = 8; for (const o of z.mons.values()) { if (!o.alive || o.pvp || pr.hit.has(o.id)) continue; const d = dist(o, pr), t = Math.atan2(o.y - pr.y, o.x - pr.x) - a0; if (d < qd && Math.cos(t) > .3) { qd = d; q = o; } }
            if (q) { const a2 = Math.atan2(q.y - pr.y, q.x - pr.x); pr.vx = Math.cos(a2) * sp; pr.vy = Math.sin(a2) * sp; pr.life = Math.max(pr.life, .5); fx(z, { k: 'px', id: pr.id, x: pr.x, y: pr.y }); pr.id = EID++; fx(z, { k: 'proj', id: pr.id, x: pr.x, y: pr.y, vx: pr.vx, vy: pr.vy, l: pr.life, c: pr.c, s: pr.size, sk: pr.key }); } break; }
          if (pr.pierce-- <= 0) { dead = true; break; }
        }
      }
      if (dead && pr.sk.radius) { explode2(z, pr); breakNear(z, pr.owner, pr.x, pr.y, Math.min(6, pr.sk.radius)); }
    } else if (!dead && pr.from === 'm') {
      for (const p of z.players) if (!p.dead && segDist(p.x, p.y, ox, oy, pr.x, pr.y) < pr.size + .45) {
        if (pr.aoe) { dead = true; break; } hurtPlayer(z, p, pr.dmg, pr.lvl, pr.src, { slow: pr.slow, y: 'mermi' }); dead = true; break;
      }
      if (dead && pr.aoe) { hurtPlayersIn(z, pr.x, pr.y, pr.aoe, pr.dmg, pr.lvl, pr.src); fx(z, { k: 'boom', x: pr.x, y: pr.y, r: pr.aoe, c: pr.c }); }
    }
    if (dead) { z.projs.splice(i, 1); fx(z, { k: 'px', id: pr.id, x: pr.x, y: pr.y }); }
  }
  // alanlar
  for (let i = z.areas.length - 1; i >= 0; i--) {
    const ar = z.areas[i]; ar.t -= dt;
    if (ar.kind === 'orbit') { const o = ar.owner; if (o.zone !== z || o.dead) { z.areas.splice(i, 1); continue; } ar.acc += dt;
      if (ar.acc >= ar.tick) { ar.acc -= ar.tick; for (const m of z.mons.values()) if (m.alive && dist(o, m) <= ar.r + 1.2 + m.size * .4) hitMon(z, o, m, ar.mul * ar.tick / (ar.sk.tick || .4), ar.sk, { key: ar.key, noProc: 1 }); }
      if (ar.t <= 0) z.areas.splice(i, 1); continue; }
    if (ar.kind === 'cloud') {
      if (ar.vx) { const nx = ar.x + ar.vx * dt, ny = ar.y + ar.vy * dt; if (projBlocked(z, nx, ny)) { ar.vx = 0; ar.vy = 0; } else { ar.x = nx; ar.y = ny; }
        if (ar.sk.pull) for (const m of z.mons.values()) { if (!m.alive || m.def.boss) continue; const dd = Math.hypot(m.x - ar.x, m.y - ar.y); if (dd < ar.r * 1.6 && dd > .5) moveEnt(z, m, (ar.x - m.x) / dd * 3 * dt, (ar.y - m.y) / dd * 3 * dt); } }
      ar.acc += dt; if (ar.acc >= ar.tick) { ar.acc -= ar.tick; for (const m of z.mons.values()) if (m.alive && Math.hypot(m.x - ar.x, m.y - ar.y) <= ar.r + m.size * .4) hitMon(z, ar.owner, m, ar.sk.dmg, ar.sk, { key: ar.key, noProc: 1 }); }
      if (ar.t <= 0) z.areas.splice(i, 1);
    } else if (ar.t <= 0) { z.areas.splice(i, 1); try { ar.fn(); } catch (e) { env.log(String(e && e.stack || e)); } }
  }
  // vahşi doğa: yeniden doğma + olaylar
  if (z.def.type === 'wilds') { wildsTick(z, dt); wildsWorld(z, dt); }
}
function explode2(z, pr) {
  fx(z, { k: 'boom', x: pr.x, y: pr.y, r: pr.sk.radius, c: pr.c, ...(pr.key === 'k_a_oil' && { sk: pr.key }) });
  for (const m of z.mons.values()) if (m.alive && Math.hypot(m.x - pr.x, m.y - pr.y) <= pr.sk.radius + m.size * .4) hitMon(z, pr.owner, m, pr.mul, pr.sk, { key: pr.key });
}

// ---------- v18 Kabus Mührü (D4 Nightmare Dungeon) ----------
function applySigil(p) { const z = p.zone; p.jw.sigil--; const neg = Object.keys(D.NM_NEG).sort(() => R() - .5).slice(0, 2), pos = D.pick(Object.keys(D.NM_POS)); z.nm = { pos, neg };
  for (const k of neg) Object.assign(z.nm, D.NM_NEG[k]); Object.assign(z.nm, D.NM_POS[pos]); delete z.nm.n; delete z.nm.d;
  for (const mm of z.mons.values()) { mm.hp *= z.nm.hp || 1; mm.mhp = mm.hp; mm.dmg *= z.nm.dmg || 1; mm.speed *= z.nm.spd || 1; }
  send(p, { t: 'msg', text: `🩸 Kabus Mührü: ${D.NM_POS[pos].n} (${D.NM_POS[pos].d}) • ${neg.map(k => D.NM_NEG[k].n + ' (' + D.NM_NEG[k].d + ')').join(' • ')}`, c: '#ff5060', big: 1 }); sendInv(p); }
function glyphXp(p, n) { if (!p.gl) return; const ks = Object.values(p.gs || {}).filter(k => p.gl[k]); const tg = ks.length ? ks : [Object.keys(p.gl)[0]]; const ups = [];
  for (const k of tg) { const G = p.gl[k]; if (G.l >= D.GLYPH_MAX) continue; G.x += Math.round(n / tg.length); while (G.l < D.GLYPH_MAX && G.x >= D.glyphNeed(G.l)) { G.x -= D.glyphNeed(G.l); G.l++; ups.push(D.GLYPHS[k].n + ' ' + G.l); } }
  if (ups.length) send(p, { t: 'msg', text: '✦ Glif seviye atladı: ' + ups.join(', '), c: '#ffb040', big: 1 }); recalc(p); }
function nmReward(z, p, m) { if (!p.gl) p.gl = { hiddet: { l: 1, x: 0 } }; const n = Math.round((6 + z.tier * 4) * (z.nm.gxp || 1)); glyphXp(p, n);
  const at = () => ({ x: m.x + D.rnd(-2, 2), y: m.y + D.rnd(-2, 2) }); if (R() < .5) addDrop(z, p, { kind: 'jewel', j: 'sigil', ...at() });
  const miss = Object.keys(D.GLYPHS).filter(k => !p.gl[k]); if (miss.length && R() < .45) { const g = D.pick(miss); p.gl[g] = { l: 1, x: 0 }; send(p, { t: 'msg', text: '✦ Yeni glif: ' + D.GLYPHS[g].n, c: '#ffb040', big: 1 }); }
  addDrop(z, p, { kind: 'item', item: D.genItem(zoneLevel(z) + 1, 3, null, p.cls, 0, null, D.barOf(p, p.cls)), ...at() }); send(p, { t: 'msg', text: `🩸 Kabus tamamlandı: +${n} glif deneyimi`, c: '#ff8060', big: 1 }); sendInv(p); }

// ---------- v18 Kanlı Gelgit (D4 Helltide): bölge 10 dk cehenneme döner; kor → İşkence Sandıkları; Tehdit → avcılar; 2 Kin Kalbi → Kan Bakiresi ----------
function tideTick(z, dt) { const T = D.TIDE; z.tide ||= { on: 0, t: 90 }; const td = z.tide; td.t -= dt;
  if (!td.on && td.t <= 0) { td.on = 1; td.t = T.on; td.r = R() * D.REGIONS.length | 0; td.props = [];
    for (let i = 0; i < T.chests + 1; i++) { const s0 = sectorSpot(z, td.r, .35, .9); if (!s0) continue; const pr = addProp(z, i ? 'chest' : 'shrine', s0.x, s0.y, i ? { tc: T.chest, ev: 1 } : { s: 'maiden' }); td.props.push(pr.i); fx(z, { k: 'prop', p: pr }); }
    msgZone(z, `🔥 Kanlı Gelgit ${D.REGIONS[td.r].n} bölgesini sardı! Kor topla, İşkence Sandıklarını aç (10 dk)`, '#ff4020'); }
  else if (td.on && td.t <= 0) { td.on = 0; td.t = T.off; for (const i of td.props) { const pr = z.props[i]; if (pr && pr.k !== 'none') { pr.k = 'none'; fx(z, { k: 'propgone', i }); } } td.props = [];
    for (const p of z.players) if (p.tide) { p.tide = null; sendInv(p); } msgZone(z, '🔥 Kanlı Gelgit dindi. Kalan korlar söndü.', '#ff8060'); }
  if (!td.on) return;
  td.st = (td.st || 0) - dt; if (td.st <= 0) { td.st = 10; for (const p of z.players) if (!p.dead && regionOf(z, p.x, p.y) === td.r && z.mons.size < 240) { const a = R() * 6.28, x = p.x + Math.cos(a) * 14, y = p.y + Math.sin(a) * 14; if (canStand(z, x, y)) spawnPack(z, x, y, wildsLevel(z, x, y) + 2, R() < .25 ? 1 : 0); } }
  td.ut = (td.ut || 0) - dt; if (td.ut <= 0) { td.ut = 1; for (const p of z.players) if (p.tide) send(p, { t: 'tide', r: D.REGIONS[td.r].n, sec: Math.ceil(td.t), kor: p.tide.kor, thr: p.tide.thr, h: p.tide.h }); } }
function tideKill(z, m, killer) { const td = z.tide; if (!td || !td.on || regionOf(z, m.x, m.y) !== td.r) return; const v = m.def.boss ? 25 : m.elite ? 6 : 1 + (R() < .5 ? 1 : 0);
  for (const p of z.players) { if (p.dead || dist(p, m) > 30) continue; const t = p.tide ||= { kor: 0, thr: 0, h: 0 }; t.kor += v; t.thr += m.elite ? 8 : 2;
    if (t.thr >= D.TIDE.threat) { t.thr = 0; t.h++; send(p, { t: 'msg', text: '💀 Tehdit doldu! Cehennem avcıları peşinde (+1 Kin Kalbi)', c: '#ff3020', big: 1 });
      for (let i = 0; i < 3; i++) { const a = R() * 6.28, x = p.x + Math.cos(a) * 9, y = p.y + Math.sin(a) * 9; if (canStand(z, x, y)) { const h = spawnMon(z, D.pick(z.def.pool), x, y, p.lvl + 3, 1, [D.pick(Object.keys(D.ELITE_AFFIX))], { noRespawn: 1, nm: 'Cehennem Avcısı' }); h.target = p; } } } } }
function tideUse(z, p, pr) { const t = p.tide; if (!z.tide || !z.tide.on) return true;
  if (pr.tc) { if (!t || t.kor < pr.tc) { send(p, { t: 'msg', text: `İşkence Sandığı için ${pr.tc} kor gerekli (sende ${t ? t.kor : 0})`, c: '#f88' }); return true; } t.kor -= pr.tc; z.opened.add(pr.i); fx(z, { k: 'chest', i: pr.i, x: pr.x, y: pr.y });
    const lv = wildsLevel(z, pr.x, pr.y) + 2, at = () => ({ x: pr.x + D.rnd(-2, 2), y: pr.y + D.rnd(.8, 2.2) });
    for (let i = 0; i < 3; i++) addDrop(z, p, { kind: 'item', item: D.genItem(lv, R() < .3 ? 3 : 2, null, p.cls), ...at() }); if (R() < .3) addDrop(z, p, { kind: 'jewel', j: 'sigil', ...at() }); if (R() < .25) addDrop(z, p, { kind: 'jewel', j: D.pick(['bless', 'soul', 'chaos', 'life']), ...at() });
    sendInv(p); return true; }
  if (pr.s === 'maiden') { if (!t || t.h < D.TIDE.maidenHearts) { send(p, { t: 'msg', text: `Kan Bakiresi için ${D.TIDE.maidenHearts} Kin Kalbi gerekli (Tehdit çubuğunu doldur)`, c: '#f88' }); return true; }
    if ([...z.mons.values()].some(o => o.maiden)) return true; t.h -= D.TIDE.maidenHearts; const b = spawnMon(z, 'raidboss', pr.x + 3, pr.y, p.lvl + 3, 0, [], { noRespawn: 1, maiden: 1, wboss: 1 }); b.nm = '🩸 Kan Bakiresi'; b.hp = b.mhp = b.mhp * .35;
    msgZone(z, '🩸 Kan Bakiresi çağrıldı!', '#ff2040'); return true; }
  return false; }

// ---------- v14 açık dünya: bölgeler, kamplar, lore notları, yan görev NPC'leri, fraksiyon itibarı, Nemesis ----------
function regionOf(z, x, y) { const cx = z.w * TILE / 2, cy = z.h * TILE / 2, dx = x - cx, dy = y - cy; if (Math.hypot(dx, dy) < 14 * TILE) return -1; return Math.floor(((Math.atan2(dy, dx) + 6.2832) % 6.2832) / (6.2832 / D.REGIONS.length)); }
/** v25: başlangıçtan yürünerek ulaşılan karolar; kamp, not, görev nesnesi ve av hedefi yalnız buralara konur */
function reachMap(z) { const s = new Uint8Array(z.w * z.h), q = [((z.spawn.y / TILE) | 0) * z.w + ((z.spawn.x / TILE) | 0)]; s[q[0]] = 1; while (q.length) { const i = q.pop(); for (const d of [1, -1, z.w, -z.w]) { const j = i + d; if (j >= 0 && j < s.length && !s[j] && (z.tiles[j] === 1 || z.tiles[j] === 2)) { s[j] = 1; q.push(j); } } } z.reach = s; }
const reached = (z, x, y) => !z.reach || z.reach[((y / TILE) | 0) * z.w + ((x / TILE) | 0)];
function sectorSpot(z, r, f0, f1) { const cx = z.w * TILE / 2, cy = z.h * TILE / 2, Rm = Math.min(z.w, z.h) * TILE / 2;
  for (let k = 0; k < 400; k++) { const wide = k >= 120, a = (r + (wide ? .05 + R() * .9 : .2 + R() * .6)) * 6.2832 / D.REGIONS.length, d = Rm * (wide ? Math.max(.36, f0 - .1) + R() * (Math.min(.95, f1 + .15) - Math.max(.36, f0 - .1)) : f0 + R() * (f1 - f0)), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; if (canStand(z, x, y, k >= 250 ? .5 : 1.2) && regionOf(z, x, y) === r && reached(z, x, y)) return { x, y }; }
  for (let ty = 1; ty < z.h - 1; ty++) for (let tx = 1; tx < z.w - 1; tx++) { const x = (tx + .5) * TILE, y = (ty + .5) * TILE, d = Math.hypot(x - cx, y - cy); if (d > Rm * f0 && canStand(z, x, y, .4) && regionOf(z, x, y) === r && reached(z, x, y)) return { x, y }; } return null; } // dar alan bulunmazsa genişler, en son tarar
function addProp(z, k, x, y, extra = {}) { const pr = { i: z.props.length, k, x, y, r: R() * 6.28, ...extra }; z.props.push(pr); return pr; }
function carveRegion(z, r) { // bölge kayalarla kapalı kalmışsa merkezden geniş bir yol ve meydan aç
  const cx = z.w / 2, cy = z.h / 2, a = (r + .5) * 6.2832 / D.REGIONS.length, L = Math.min(z.w, z.h) / 2 * .6, ex = cx + Math.cos(a) * L, ey = cy + Math.sin(a) * L;
  const open = (x, y) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < z.w - 3 && y < z.h - 3 && z.tiles[y * z.w + x] !== 6) z.tiles[y * z.w + x] = 1; }; // evler (6) kalır
  for (let t = 0; t <= 1; t += 1 / (L * 2)) { const x = cx + (ex - cx) * t, y = cy + (ey - cy) * t; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) open(x + dx, y + dy); }
  for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) if (dx * dx + dy * dy <= 25) open(ex + dx, ey + dy);
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) open(cx + Math.cos(a) * L * .65 + dx, cy + Math.sin(a) * L * .65 + dy);
  z.carved = 1;
}
// ---------- v25 yerleşimler ----------
/** köy alanını aç, merkeze yol bağla, evlerin yerini kapat; z.vil[r] = {x,y} */
function setupVillage(z, r) {
  const N = D.REGIONS.length, a = (r + .5) * 6.2832 / N, cx = z.w / 2, cy = z.h / 2, L = Math.min(z.w, z.h) / 2 * .46, tx = Math.round(cx + Math.cos(a) * L), ty = Math.round(cy + Math.sin(a) * L), S = (x, y, v) => { if (x > 1 && y > 1 && x < z.w - 2 && y < z.h - 2) z.tiles[y * z.w + x] = v; };
  for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) if (dx * dx + dy * dy <= 46) S(tx + dx, ty + dy, 1);
  for (let t = 0; t <= 1; t += .5 / L) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) S(Math.round(cx + (tx - cx) * t) + dx, Math.round(cy + (ty - cy) * t) + dy, 1);
  const V = z.vil[r] = { x: (tx + .5) * TILE, y: (ty + .5) * TILE, burn: 0, rt: 90 + R() * 200 }, h = [];
  [-118, -66, 0, 66, 118].forEach((g, i) => { const b = a + g * Math.PI / 180, hx = Math.round(tx + Math.cos(b) * 4.6), hy = Math.round(ty + Math.sin(b) * 4.6); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (Math.abs(dx) + Math.abs(dy) < 2) S(hx + dx, hy + dy, 6); h.push([(hx - tx) * TILE, (hy - ty) * TILE, +Math.atan2(tx - hx, ty - hy).toFixed(2), i]); });
  S(tx, ty, 6); return h; }
function vilProps(z, r, h) { const V = z.vil[r], B = D.VILLAGES[r]; addProp(z, 'vil', V.x, V.y, { r: 0, v: r, h, name: B.n }); { const a = (r + .5) * 1.0472 + 3.14 - 2.05; addProp(z, 'board', V.x + Math.cos(a) * 5.2, V.y + Math.sin(a) * 5.2, { r: 0, v: r, name: 'İlan Tahtası' }); }
  const a = (r + .5) * 1.0472 + 3.14, at = (g, d) => [V.x + Math.cos(a + g) * d, V.y + Math.sin(a + g) * d];
  D.SIDEQ.filter(q => q.r === r && !q.root).forEach((q, i) => { const [x, y] = at([.9, -.9, 3.0][i % 3], 4.2); addProp(z, q.who, x, y, { sq: D.SIDEQ.indexOf(q), name: q.wn + ' (Yan görev)', v: r }); });
  const [x, y] = at(2.1, 4.4); addProp(z, 'npc_vendor', x, y, { name: B.n + ' Tüccarı', v: r }); const [wx, wy] = at(0, 5.2); addProp(z, 'waypoint', wx, wy, { rg: r });
  D.SIDEQ.forEach((q, qi) => { if (q.r === r && q.obj.k === 'use') for (let i = 0; i < q.obj.n + 1; i++) { const p = sectorSpot(z, r, .55, .92); if (p) addProp(z, 'qobj', p.x, p.y, { pk: q.obj.pk, qi, name: q.obj.it }); } }); }
const vilAt = (z, x, y, d) => { if (z.vil) for (let r = 0; r < z.vil.length; r++) if (Math.hypot(z.vil[r].x - x, z.vil[r].y - y) < d) return r; return -1; };
/** ticaret serbest mi: kamp ya da toparlanan köy */
const trade = p => p.zone && (p.zone.def.safe || (p.zone.vil && (r => r >= 0 && D.vilStage(p.wx, r, D.SIDEQ) >= 2 && !(p.zone.vil[r].burn > 0))(vilAt(p.zone, p.x, p.y, 12))));
/** ilan tahtası: p.wx.bt = { d: gün, a: etkin sözleşme, p: ilerleme, ok: [biten] , tr: {köy: güven} } */
const btyGet = (r, i, d) => D.btyOf(r, i, d, D.REGIONS[r], t => D.MONSTERS[t].name);
function btySt(p) { const w = wxOf(p), d = D.btyDay(), b = (w.bt ||= { d, a: null, p: 0, ok: [], tr: {} }); if (b.d !== d) { b.d = d; b.ok = []; } return b; } // etkin sözleşme gün değişince de sürer
function btyProg(p, k, m) { const b = btySt(p), a = b.a; if (!a || a.k !== k || (k === 'camp' ? m !== a.r : (k === 'kill' || k === 'col') && m.type !== a.mt)) return;
  if (++b.p < a.n) { if (a.n < 10 || b.p % 5 === 0) send(p, { t: 'msg', text: `${a.t}: ${b.p}/${a.n}`, c: '#cdb' }); return; }
  b.a = null; b.p = 0; b.ok.push(a.id); b.tr[a.r] = (b.tr[a.r] || 0) + 1; const lv = p.lvl, tr = Math.min(10, b.tr[a.r]), at = { x: p.x + D.rnd(-1, 1), y: p.y + 1.5 };
  const v = Math.round((180 + lv * 70) * (1 + tr * .05) * (a.rw === 'gold' ? 2 : 1)); p.gold += v; send(p, { t: 'gold', v }); giveXp(p, D.xpFor(lv) * .06); addRep(p, { muhafiz: 40 });
  if (a.rw === 'item') addDrop(p.zone, p, { kind: 'item', item: D.genItem(lv + 2, R() < .15 + tr * .02 ? 3 : 2, null, p.cls, .4), ...at }); else if (a.rw === 'lgem') addDrop(p.zone, p, { kind: 'lgem', g: D.pick(Object.keys(D.LGEMS)), ...at }); else if (a.rw === 'comp') addDrop(p.zone, p, { kind: 'comp', c: D.pick(Object.keys(D.COMPS)), ...at });
  send(p, { t: 'msg', text: `Sözleşme tamam: ${a.t}`, c: '#c9975a', big: 1 }); send(p, { t: 'sfx', n: 'rare' }); env.log(`SÖZLEŞME ${p.name}: ${a.t}`); sendInv(p); }
function btyTick(z, p) { const b = btySt(p), a = b.a; if (!a || a.k !== 'hunt') return; const m = p.btM && z.mons.get(p.btM); if (m && m.alive && m.bty === p.id) { const X = Math.round(m.x), Y = Math.round(m.y); if (Math.hypot((a.x || 0) - X, (a.y || 0) - Y) > 6) { a.x = X; a.y = Y; sendInv(p); } return; }
  const s = sectorSpot(z, a.r, .55, .92); if (!s) return; const g = spawnMon(z, a.mt, s.x, s.y, Math.max(p.lvl, 3) + 1, 2, Object.keys(D.ELITE_AFFIX).sort(() => R() - .5).slice(0, 2), { noRespawn: 1, golden: true, nm: a.nm, bty: p.id }); g.hp = g.mhp = g.mhp * 1.5; p.btM = g.id; a.x = Math.round(s.x); a.y = Math.round(s.y); sendInv(p); }
function vilTick(z, dt) {
  if (!z.vil) return;
  for (const p of z.players) { if (p.dead) continue; const w = wxOf(p), v = vilAt(z, p.x, p.y, 11); if ((p.btT = (p.btT || 0) - dt) <= 0) { p.btT = 1; btyTick(z, p); }
    if (v !== p.vilIn) { p.vilIn = v; if (v >= 0) { const s = D.vilStage(w, v, D.SIDEQ); send(p, { t: 'vil', v, s, burn: z.vil[v].burn > 0 }); } }
    if (v >= 0 && !z.vraid && D.vilStage(w, v, D.SIDEQ) >= 1 && p.combatT <= 0) { p.hp = Math.min(p.stats.maxHp, p.hp + p.stats.maxHp * .08 * dt); if (p.pot < p.mpot && (p.vpT = (p.vpT || 0) + dt) > 4) { p.vpT = 0; p.pot++; } }
    for (const id in w.side) { const st = w.side[id]; if (st.s !== 1) continue; const q = D.SIDEQ[D.SIDE_ID[id]]; if (!q) continue;
      if (q.obj.k === 'talk' && v === q.obj.to) { const n = z.props.find(o => o.sq === D.SIDEQ.findIndex(x => x.r === q.obj.to)); if (n && dist(p, n) < 5) sideProg(p, 'talk', q.r); }
      if (q.obj.k === 'hunt') { const m = z.hunt && z.mons.get(z.hunt[id]); if (m && m.alive) { if (st.x !== Math.round(m.x)) { st.x = Math.round(m.x); st.y = Math.round(m.y); } } else if (regionOf(z, p.x, p.y) === q.r || v === q.r) { const s = sectorSpot(z, q.r, .62, .9); if (s) { const b = spawnMon(z, q.obj.type, s.x, s.y, Math.max(p.lvl, 3) + 2, 2, Object.keys(D.ELITE_AFFIX).sort(() => R() - .5).slice(0, 2), { noRespawn: 1, golden: true, nm: q.obj.nm, hunt: id }); b.hp = b.mhp = b.mhp * 1.8; (z.hunt ||= {})[id] = b.id; st.x = Math.round(s.x); st.y = Math.round(s.y); sendInv(p); } } }
      if (q.obj.k === 'defend' && v === q.r && !z.vraid && (st.w = (st.w || 0) + dt) > 4) { st.w = 0; vilRaid(z, v); } } }
  if ((z.guardT = (z.guardT || 0) - dt) <= 0) { z.guardT = .7; const hit = new Set(); for (const m of z.mons.values()) { if (!m.alive || m.vr || m.def.boss || m.pvp) continue; const v = vilAt(z, m.x, m.y, 12.5); if (v < 0 || z.vil[v].burn > 0 || hit.has(v)) continue; if (![...z.players].some(p => dist(p, m) < 40)) { m.alive = false; z.mons.delete(m.id); continue; } hit.add(v); const V = z.vil[v], a = Math.atan2(m.y - V.y, m.x - V.x), sx = V.x + Math.cos(a) * 2, sy = V.y + Math.sin(a) * 2, d = Math.max(.2, dist(m, { x: sx, y: sy }) / 24); fx(z, { k: 'proj', id: EID++, x: sx, y: sy, vx: Math.cos(a) * 24, vy: Math.sin(a) * 24, c: 0xd8b070, s: .25, l: d }); later(d, () => { if (!m.alive) return; m.hp -= m.mhp * .34; fx(z, { k: 'hit', x: m.x, y: m.y, c: 0xd8b070 }); if (m.hp <= 0) killMon(z, m, null); }); } }
  for (let v = 0; v < z.vil.length; v++) { const V = z.vil[v]; if (V.burn > 0 && (V.burn -= dt) <= 0) fx(z, { k: 'vil', v, b: 0 }); if (!z.vraid && !z.event && !(V.burn > 0) && (V.rt -= [...z.players].some(p => !p.dead && dist(p, V) < 42) ? dt : 0) <= 0) { V.rt = 420 + R() * 240; vilRaid(z, v); } }
  const Q = z.vraid; if (!Q) return; const V = z.vil[Q.v], near = [...z.players].filter(p => dist(p, V) < 45), up = near.filter(p => !p.dead); Q.t -= dt;
  if (Q.w < 3 && (Q.next -= dt) <= 0) { Q.w++; Q.next = 13; const RG = D.REGIONS[Q.v], lv = up.length ? Math.max(1, Math.min(...up.map(p => p.lvl))) + 1 : wildsLevel(z, V.x, V.y), n = 8 + Q.w * 2 + near.length * 2, a0 = R() * 6.28; msgZone(z, Q.w === 3 ? `${RG.cn}: “Köyü yakın!”` : `${D.VILLAGES[Q.v].n}: ${Q.w}. dalga`, '#ff9060'); fx(z, { k: 'snd', n: 'roar', x: V.x, y: V.y });
    for (let i = 0; i <= n; i++) { const cap = i === n && Q.w === 3; if (i === n && !cap) break; for (let k = 0; k < 8; k++) { const a = a0 + (i % 3) * 2.1 + (R() - .5) * .9 + k * .3, d = 14.5 + R() * 3, x = V.x + Math.cos(a) * d, y = V.y + Math.sin(a) * d; if (!canStand(z, x, y)) continue; const m = spawnMon(z, cap ? RG.chief : D.pick(RG.pool), x, y, lv + (cap ? 2 : 0), cap ? 2 : 0, cap ? Object.keys(D.ELITE_AFFIX).sort(() => R() - .5).slice(0, 2) : [], { noRespawn: 1, vr: 1 }); m.aggro = 45; m.target = up.length ? D.pick(up) : null; if (cap) m.nm = 'Baskıncı Başı'; else { m.hp = m.mhp = Math.round(m.mhp * .7); } Q.ids.push(m.id); break; } } }
  const left = Q.ids.filter(id => { const m = z.mons.get(id); return m && m.alive; }).length;
  if (Q.w >= 3 && !left) { z.vraid = null; V.rt = 420 + R() * 240; msgZone(z, `${D.VILLAGES[Q.v].n} ayakta kaldı! Köylüler sandığı meydana çıkardı.`, '#a0e080'); evReward(z, { x: V.x + 2.5, y: V.y + 2.5 }, up, 300); for (const p of up) { addRep(p, { muhafiz: 90 }); sideProg(p, 'defend', Q.v); qProg(p, { k: 'event' }); } fx(z, { k: 'vil', v: Q.v, b: 0 }); }
  else if (Q.t <= 0 || (!up.length && Q.w)) { z.vraid = null; V.burn = 180; V.rt = 420; for (const id of Q.ids) { const m = z.mons.get(id); if (m) m.vr = 0; } msgZone(z, `${D.VILLAGES[Q.v].n} yanıyor. Üç dakika boyunca hizmet yok.`, '#ff5030'); fx(z, { k: 'vil', v: Q.v, b: 1 }); }
}
function vilRaid(z, v) { if (z.vraid) return; z.vraid = { v, t: 150, w: 0, next: 5, ids: [] }; const V = z.vil[v]; msgZone(z, `${D.VILLAGES[v].n} baskın altında! Köyü savun.`, '#ff6040'); fx(z, { k: 'snd', n: 'horn', x: V.x, y: V.y }); fx(z, { k: 'vil', v, b: 2 }); }
/** v25 harabeler: yıkık bina ayak izleri (duvarların bir kısmı çökmüş, içi gezilir). Tek 'ruins' nesnesi bütün parçaları taşır */
function ruins(z) {
  const L = []; const T = (x, y) => z.tiles[y * z.w + x];
  for (let n = 0, k = 0; n < 20 && k < 400; k++) { const w = 3 + (R() * 4 | 0), h = 3 + (R() * 3 | 0), x0 = 5 + (R() * (z.w - 14) | 0), y0 = 5 + (R() * (z.h - 14) | 0), X = (x0 + w / 2) * TILE, Y = (y0 + h / 2) * TILE;
    if (Math.hypot(X - z.spawn.x, Y - z.spawn.y) < 17 || z.vil.some(v => Math.hypot(v.x - X, v.y - Y) < 24) || L.some(l => Math.hypot(l.X - X, l.Y - Y) < 18)) continue; let ok = 0; for (let y = y0; y <= y0 + h; y++) for (let x = x0; x <= x0 + w; x++) if (WALK(T(x, y))) ok++; if (ok < (w + 1) * (h + 1) * .8) continue;
    const c = [], door = R() * 4 | 0; for (let y = y0; y <= y0 + h; y++) for (let x = x0; x <= x0 + w; x++) { const ex = x === x0 ? 1 : x === x0 + w ? 2 : 0, ey = y === y0 ? 3 : y === y0 + h ? 4 : 0; if (!ex && !ey || !WALK(T(x, y))) continue; if (z.props.some(p => (p.x / TILE | 0) === x && (p.y / TILE | 0) === y)) continue;
      const cor = ex && ey, side = (ex || ey) - 1, mid = ex ? Math.abs(y - y0 - h / 2) < 1 : Math.abs(x - x0 - w / 2) < 1; if (!cor && (side === door && mid || R() < .34)) continue; z.tiles[y * z.w + x] = 6; c.push(x, y, cor ? 2 : ex ? 1 : 0, cor ? 3 : R() * 3 | 0); }
    if (c.length > 16) { L.push({ X, Y, c }); n++; } }
  if (L.length) addProp(z, 'ruins', L[0].X, L[0].Y, { r: 0, c: L.flatMap(l => l.c) });
}
/** v25 açık dünya sahneleri: her bölgede iki tür, ikişer kez (gerçek modeller; shared/scenes25.js) */
function wildScenes(z) { const L = []; WILD_SC.forEach((S, r) => { for (const k of [...S, ...S]) { const R0 = SCENES[k].r; for (let t = 0; t < 60; t++) { const p = sectorSpot(z, r, .3, .92); if (!p) break;
      if (Math.hypot(p.x - z.spawn.x, p.y - z.spawn.y) < 24 || z.vil.some(v => Math.hypot(v.x - p.x, v.y - p.y) < 26) || L.some(l => Math.hypot(l.x - p.x, l.y - p.y) < 22)) continue;
      let ok = 0, n = 0; for (let j = -R0; j <= R0; j += 2) for (let i = -R0; i <= R0; i += 2) { n++; if (WALK(z.tiles[((p.y + j) / TILE | 0) * z.w + ((p.x + i) / TILE | 0)])) ok++; } if (ok < n * .62 || z.props.some(q => q.k !== 'deco' && Math.hypot(q.x - p.x, q.y - p.y) < R0)) continue;
      for (let j = -R0; j <= R0; j++) for (let i = -R0; i <= R0; i++) { const q = ((p.y + j) / TILE | 0) * z.w + ((p.x + i) / TILE | 0); if (Math.hypot(i, j) < R0 && (z.tiles[q] === 4 || z.tiles[q] === 5)) z.tiles[q] = 1; } // sahnenin içindeki taş ve ağaç temizlenir (yol yalnız genişler)
      L.push(p); for (const [m, x, y, a, s, b] of placeScene(k, p.x, p.y, R() * 6.28)) { const tx = x / TILE | 0, ty = y / TILE | 0; if (!WALK(z.tiles[ty * z.w + tx])) continue; addProp(z, 'deco', x, y, { m, s, r: a }); if (b > 0) { const w = b > 1.2 ? 1 : 0; for (let j = -w; j <= w; j++) for (let i = -w; i <= w; i++) if (WALK(z.tiles[(ty + j) * z.w + tx + i])) z.tiles[(ty + j) * z.w + tx + i] = 6; } } break; } } }); }
/** v28: mağara ağzı köyün çitine ya da başka sahneye gömülmesin; önü açık, ulaşılır bir yere taşınır */
function placeCaves(z) { const big = z.props.filter(p => p.k === 'vil' || p.k === 'deco' || p.k === 'ruins' || p.k === 'scene' || p.k === 'cave').concat((z.vil || []).filter(Boolean).map(v => ({ k: 'vil', x: v.x, y: v.y }))); /* köy nesnesi daha konmadı, yeri belli */ for (const c of z.props) { if (c.k !== 'cave') continue; const bad = (x, y) => { for (let j = -1; j <= 2; j++) for (let i = -1; i <= 1; i++) if (!WALK(z.tiles[((y / TILE | 0) + j) * z.w + (x / TILE | 0) + i])) return true; return big.some(q => q !== c && Math.hypot(q.x - x, q.y - y) < (q.k === 'vil' ? 17.5 : q.k === 'cave' ? 26 : 3.5)); };
  if (!bad(c.x, c.y)) continue; for (let i = 0; i < 1500; i++) { const t = randomFloor(z, [z.spawn], 26); if (t && !bad(t.x, t.y)) { z.tiles[(c.y / TILE | 0) * z.w + (c.x / TILE | 0)] = 1; c.x = t.x; c.y = t.y; break; } } for (let i = -1; i <= 1; i++) z.tiles[((c.y / TILE | 0) - 1) * z.w + (c.x / TILE | 0) + i] = z.tiles[(c.y / TILE | 0) * z.w + (c.x / TILE | 0) + i] = 6; } }
function setupWilds(z) {
  z.camps = []; z.vil = []; let note = 0; const vh = D.REGIONS.map((_, r) => setupVillage(z, r)); z.carved = 1; reachMap(z);
  D.REGIONS.forEach((RG, r) => { if (!sectorSpot(z, r, .66, .85)) { carveRegion(z, r); reachMap(z); } }); ruins(z); reachMap(z); wildScenes(z); reachMap(z); placeCaves(z); reachMap(z); /* mağara ağzı kaya oldu: görev nesnesi içine düşmesin */ D.REGIONS.forEach((_, r) => vilProps(z, r, vh[r]));
  if (z.carved) { let bs = ''; for (let i = 0; i < z.tiles.length; i++) bs += String.fromCharCode(z.tiles[i]); z.tilesStr = btoa(bs); }
  D.REGIONS.forEach((RG, r) => {
    const c = sectorSpot(z, r, .66, .85); if (c) { addProp(z, 'campfire', c.x, c.y); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4, k = ['tent', 'tent', 'wagon', 'brazier'][i]; addProp(z, k, c.x + Math.cos(a) * 4.5, c.y + Math.sin(a) * 4.5, { r: a + 1.57 }); }
      z.camps[r] = { x: c.x, y: c.y, ids: new Set(), done: false, rt: 0 }; spawnCamp(z, r); }
    for (let i = 0; i < 2; i++) { const p = sectorSpot(z, r, .3, .9); if (p) addProp(z, 'note', p.x, p.y, { n: note }); note++; }
  });
}
function spawnCamp(z, r) {
  const c = z.camps[r], RG = D.REGIONS[r], lv = wildsLevel(z, c.x, c.y) + 1; c.ids.clear(); c.done = false;
  for (let i = 0; i < 8; i++) { const a = i * .785, x = c.x + Math.cos(a) * 3, y = c.y + Math.sin(a) * 3; if (!canStand(z, x, y)) continue; const m = spawnMon(z, D.pick(RG.pool), x, y, lv, i < 2 ? 1 : 0, i < 2 ? ['fast'] : [], { noRespawn: 1, camp: r }); c.ids.add(m.id); }
  const ch = spawnMon(z, RG.chief, c.x, c.y, lv + 2, 2, Object.keys(D.ELITE_AFFIX).sort(() => R() - .5).slice(0, 2), { noRespawn: 1, camp: r, nm: '⚑ ' + RG.cn }); c.ids.add(ch.id);
}
const wxOf = p => (p.wx ||= { disc: [], notes: [], camps: [], side: {}, rep: {} });
function addRep(p, ch) { const w = wxOf(p), lines = []; for (const [f, v] of Object.entries(ch)) { if (!D.FACTIONS[f]) continue; const o = D.repRank(w.rep[f]); w.rep[f] = Math.max(-5000, Math.min(12000, (w.rep[f] || 0) + v)); const n = D.repRank(w.rep[f]);
  if (n !== o) lines.push(`${D.FACTIONS[f].n}: ${D.REP_RANKS[n][1]}`); } if (lines.length) { send(p, { t: 'msg', text: '⚖ ' + lines.join(' • '), c: '#e0c080', big: 1 }); recalc(p); } }
function campKill(z, m) {
  const c = z.camps && z.camps[m.camp]; if (!c || c.done) return; c.ids.delete(m.id); if (c.ids.size) return;
  c.done = true; c.rt = 600; const RG = D.REGIONS[m.camp]; msgZone(z, `⚑ ${RG.n} kampı dağıtıldı! Muhafızlar karakol kuruyor.`, '#ffd080');
  const pr = addProp(z, 'chest', c.x, c.y + 2, { ev: 1 }); fx(z, { k: 'prop', p: pr });
  for (const p of z.players) if (!p.dead && dist(p, c) < 45) { const w = wxOf(p); if (!w.camps[m.camp]) { w.camps[m.camp] = 1; giveXp(p, D.xpFor(p.lvl) * .08); } addRep(p, RG.fac === 'tarikat' ? { muhafiz: 120, tarikat: -120 } : { muhafiz: 120 });
    sideProg(p, 'camp', m.camp); btyProg(p, 'camp', m.camp); }
}
function sideProg(p, k, r, id2, ty) { /* ty: canavar türü (type/boss) ya da seri sayısı (ks) */ const w = wxOf(p); for (const id in w.side) { const st = w.side[id]; if (st.s !== 1) continue; const q = D.SIDEQ[D.SIDE_ID[id]]; if (!q || q.obj.k !== k || (r != null && q.r !== r) || (q.obj.ty && q.obj.ty !== ty)) continue;
  if (id2 && id2 !== id) continue; st.p = k === 'ks' ? Math.max(st.p || 0, ty) : (st.p || 0) + 1; if (k === 'ks' && st.p < q.obj.n) continue; if (!q.obj.n || st.p >= q.obj.n) { st.s = 2; send(p, { t: 'msg', text: `📜 ${q.t}: tamamlandı — ${q.wn} ile konuş`, c: '#8f8', big: 1 }); } else if (k === 'col' || k === 'type' || k === 'elite' || st.p % 5 === 0) send(p, { t: 'msg', text: `📜 ${q.t}: ${st.p}/${q.obj.n}`, c: '#cdb' }); sendInv(p); } }
function wildsWorld(z, dt) {
  tideTick(z, dt); vilTick(z, dt);
  for (const p of z.players) { if (p.dead) continue; const r = regionOf(z, p.x, p.y), w = wxOf(p); if (r >= 0 && !w.disc[r]) { w.disc[r] = 1; giveXp(p, D.xpFor(p.lvl) * .04); addRep(p, { muhafiz: 25 });
      send(p, { t: 'msg', text: `🗺 Yeni bölge keşfedildi: ${D.REGIONS[r].n} (bölge kapısı açıldı)`, c: '#ffd080', big: 1 }); send(p, { t: 'lore', k: 'r:' + r }); sendInv(p); }
    // Nemesis (Grim Dawn): tarikat nefreti eşiği aşınca seni avlamaya gelir
    if ((w.rep.tarikat || 0) <= D.NEMESIS.at && !z.nemesis && (p.nemT = (p.nemT || 120) - dt) <= 0) { p.nemT = 600; const a = R() * 6.28, x = p.x + Math.cos(a) * 16, y = p.y + Math.sin(a) * 16;
      if (canStand(z, x, y)) { const m = spawnMon(z, D.NEMESIS.type, x, y, p.lvl + 4, 2, Object.keys(D.ELITE_AFFIX).sort(() => R() - .5).slice(0, 3), { noRespawn: 1, golden: true, nemesis: 1, nm: D.NEMESIS.nm }); m.hp = m.mhp = m.mhp * 3; m.aggro = 40; m.target = p; z.nemesis = m.id;
        send(p, { t: 'msg', text: '☠ Tarikat seni avlamak için Celladı Varuun\'u yolladı!', c: '#ff5040', big: 1 }); } } }
  for (let r = 0; r < (z.camps || []).length; r++) { const c = z.camps[r]; if (!c || !c.done) continue; if ((c.rt -= dt) <= 0 && ![...z.players].some(p => dist(p, c) < 40)) spawnCamp(z, r); }
}

// v10.5 açık dünya olayları (Diablo Immortal bölge olayları + Grim Dawn kahramanları)
const HERO_NAMES = ['Kanlı Pençe Morgath', 'Kül Dişi Vreya', 'Kemik Kıran Thorg', 'Zehir Dili Sallas', 'Kara Kanat Odrin', 'Kör Kasap Hulgar'];
function evReward(z, ev, pl, xpMul) { const pr = { i: z.props.length, k: 'chest', x: ev.x, y: ev.y, ev: 1, r: 0 }; z.props.push(pr); fx(z, { k: 'prop', p: pr }); for (const p of pl) if (dist(p, ev) < 40) giveXp(p, xpMul * zoneLevel(z)); }
function wildsEvent(z, ev, dt, pl, near) {
  const nb = pl.filter(p => dist(p, ev) < 60), lvl = Math.max(1, nb.length ? Math.min(...nb.map(p => p.lvl)) + 1 : wildsLevel(z, ev.x, ev.y)); // olay: en düşük seviyeli katılımcıya göre
  if (ev.state === 'wait') { if (pl.some(p => dist(p, ev) < (ev.type === 'goblin' ? 16 : 10))) { ev.state = 'run'; ev.t = ev.type === 'ritual' ? 60 : ev.type === 'goblin' ? 30 : 180;
      if (ev.type === 'goblin') { const g = spawnMon(z, 'ghoul', ev.x, ev.y, lvl, 1, [], { flee: 1, golden: true, noRespawn: 1, nm: '💰 Hazine Goblini', dmg: 0 }); g.hp = g.mhp = g.mhp * 2.5; g.speed = 5.6; ev.ids = [g.id]; msgZone(z, '💰 Goblin kaçıyor!', '#ffd040'); }
      if (ev.type === 'hero') { const nm = D.pick(HERO_NAMES), affs = Object.keys(D.ELITE_AFFIX).sort(() => R() - .5).slice(0, 3), h = spawnMon(z, D.pick(z.def.pool), ev.x, ev.y, lvl + 3, 2, affs, { golden: true, noRespawn: 1, nm: '👑 ' + nm }); h.hp = h.mhp = h.mhp * 2.2; h.aggro = 30; ev.ids = [h.id]; ev.name = nm;
        for (let i = 0; i < 6; i++) { const a = i, x = ev.x + Math.cos(a) * 3, y = ev.y + Math.sin(a) * 3; if (canStand(z, x, y)) { const m = spawnMon(z, D.pick(z.def.pool), x, y, lvl + 1, 0, [], { noRespawn: 1 }); m.aggro = 30; } } msgZone(z, `👑 ${nm}: "Topraklarıma girmeye cüret mi ettin?"`, '#ff8a1a'); }
      if (ev.type === 'wboss') { const np = pl.filter(p => dist(p, ev) < 40).length, b = spawnMon(z, D.pick(D.RIFT_BOSSES), ev.x, ev.y, lvl + 4, 0, [], { noRespawn: 1, wboss: 1 }); b.nm = '☠ ' + b.def.name + ' (Dünya Bossu)'; b.hp = b.mhp = b.mhp * (1.5 + np * .8); b.size *= 1.3; b.aggro = 40; ev.ids = [b.id]; ev.name = b.nm; msgZone(z, `☠ ${b.def.name} yeryüzüne çıktı!`, '#ff3030'); }
      if (ev.type === 'ritual') { ev.ids = []; for (let i = 0; i < 3; i++) { const a = i * 2.09, x = ev.x + Math.cos(a) * 6, y = ev.y + Math.sin(a) * 6; if (!canStand(z, x, y)) continue; const t = spawnMon(z, 'golem', x, y, lvl, 0, [], { noRespawn: 1, nm: '🕯 Ritüel Totemi', dmg: 0 }); t.speed = 0; t.hp = t.mhp = t.mhp * 1.6; ev.ids.push(t.id); } ev.waveT = 0; msgZone(z, '🕯 Ritüel: 60 sn içinde üç totemi yık!', '#ff6040'); }
    } else if ((ev.t -= dt) <= 0) z.event = null; return; }
  ev.t -= dt; const alive = (ev.ids || []).filter(id => z.mons.has(id));
  if (ev.type === 'ritual') { ev.waveT -= dt; if (ev.waveT <= 0 && alive.length) { ev.waveT = 8; for (let i = 0; i < 4; i++) { const a = R() * 6.28, x = ev.x + Math.cos(a) * 10, y = ev.y + Math.sin(a) * 10; if (canStand(z, x, y)) { const m = spawnMon(z, 'cultist', x, y, lvl, 0, [], { noRespawn: 1 }); m.aggro = 30; } } } }
  ev.w = (ev.ids || []).length - alive.length;
  if (!alive.length) { msgZone(z, { goblin: '💰 Goblin düştü! Altın yağmuru!', hero: `👑 ${ev.name} yenildi! Ödül sandığı belirdi.`, wboss: `☠ ${ev.name} yenildi! Her kahramana efsanevi mücevher!`, ritual: '🕯 Ritüel bozuldu! Ödül sandığı belirdi.' }[ev.type], '#80ff80');
    for (const p of pl) if (dist(p, ev) < 60) qProg(p, { k: 'event' });
    if (ev.type === 'wboss') for (const p of pl) if (dist(p, ev) < 60) addDrop(z, p, { kind: 'lgem', g: D.pick(Object.keys(D.LGEMS)), x: ev.x + D.rnd(-2, 2), y: ev.y + D.rnd(-2, 2) });
    if (ev.type !== 'goblin') evReward(z, ev, pl, ev.type === 'wboss' ? 800 : ev.type === 'hero' ? 400 : 250); else for (const p of pl) if (dist(p, ev) < 60) for (let i = 0; i < 6; i++) addDrop(z, p, { kind: 'gold', amt: Math.round((30 + lvl * 15) * (1 + p.stats.goldFind / 100)), x: ev.x + D.rnd(-3, 3), y: ev.y + D.rnd(-3, 3) });
    z.event = null; return; }
  if (ev.type === 'goblin') { const g = z.mons.get(alive[0]); if (g) { ev.x = g.x; ev.y = g.y; } }
  if (ev.t <= 0) { for (const id of alive) { const m = z.mons.get(id); if (m && ev.type === 'goblin') { z.mons.delete(id); fx(z, { k: 'gone', id }); } } msgZone(z, { goblin: '💨 Goblin bir portaldan kaçtı…', hero: 'Kahraman gölgelere çekildi.', wboss: 'Dünya Bossu yeraltına geri çekildi.', ritual: '🕯 Ritüel tamamlandı… lanet yayılıyor.' }[ev.type], '#999'); z.event = null; }
}
function wildsTick(z, dt) {
  z.spawnT -= dt;
  const pl = [...z.players].filter(p => !p.dead);
  if (z.spawnT <= 0 && pl.length) {
    z.spawnT = 1.2;
    if (z.mons.size < 230) { const pt = randomFloor(z, pl, 22); if (pt && Math.hypot(pt.x - z.spawn.x, pt.y - z.spawn.y) > 14) spawnPack(z, pt.x, pt.y, z.def.type === 'wilds' ? wildsLevel(z, pt.x, pt.y) : zoneLevel(z)); }
  }
  // uzaktaki canavarları budama
  if (z.mons.size > 260) for (const m of z.mons.values()) { if (!m.target && pl.every(p => dist(p, m) > 50)) { z.mons.delete(m.id); fx(z, { k: 'gone', id: m.id }); if (z.mons.size < 230) break; } }
  // Lanet Olayı
  const ev = z.event;
  if (!ev) {
    z.eventT -= dt;
    if (z.eventT <= 0 && pl.length) {
      const base = D.pick(pl); let pt = null;
      for (let k = 0; k < 40 && !pt; k++) { const a = R() * 6.28, r = 18 + R() * 12, x = base.x + Math.cos(a) * r, y = base.y + Math.sin(a) * r; if (canStand(z, x, y, 1)) pt = { x, y }; }
      if (pt) { z.eventN++; const type = z.eventN % 5 === 0 ? 'wboss' : ['curse', 'goblin', 'hero', 'ritual'][z.eventN % 4];
        z.event = { type, x: pt.x, y: pt.y, state: 'wait', t: type === 'hero' || type === 'wboss' ? 240 : 75, wave: 0, kills: 0, boss: type === 'curse' && z.eventN % 3 === 0 };
        msgZone(z, { curse: `☠ Lanet Olayı başladı! ${z.event.boss ? '(Savaş Lordu bekliyor) ' : ''}Haritadaki kırmızı işarete git.`, goblin: '💰 Bir Hazine Goblini görüldü! Kaçmadan yakala.', hero: '👑 Bir Kahraman ortaya çıktı! Haritadaki işarette seni bekliyor.', ritual: '🕯 Kültistler bir ritüel başlattı! Totemleri yık.', wboss: '☠ DÜNYA BOSSU uyanıyor! Tüm kahramanlar haritadaki işarete!' }[type], '#ff3030'); }
      z.eventT = 110 + R() * 40;
    }
  } else {
    ev.t -= dt;
    const near = pl.some(p => dist(p, ev) < 8);
    if (ev.type && ev.type !== 'curse') { wildsEvent(z, ev, dt, pl, near); return; }
    if (ev.state === 'wait') { if (near) { ev.state = 'run'; ev.t = 45; ev.waveT = 0; msgZone(z, 'Lanet Olayı: Dalgalara dayan!', '#ff6040'); } else if (ev.t <= 0) z.event = null; }
    else if (ev.state === 'run') {
      ev.waveT -= dt;
      if (ev.waveT <= 0 && ev.wave < 4) {
        ev.wave++; ev.waveT = 10; const lvl = zoneLevel(z) + 1;
        for (let i = 0; i < 6 + ev.wave * 2; i++) { const a = R() * 6.28, x = ev.x + Math.cos(a) * 9, y = ev.y + Math.sin(a) * 9; if (canStand(z, x, y)) { const m = spawnMon(z, D.pick(z.def.pool), x, y, lvl, ev.wave >= 3 && i < 2 ? 1 : 0, ev.wave >= 3 && i < 2 ? ['fast'] : []); m.aggro = 30; fx(z, { k: 'boom', x, y, r: 1, c: 0xaa0000 }); } }
        if (ev.wave === 4 && ev.boss) { const m = spawnMon(z, 'warlord', ev.x + 5, ev.y, lvl + 2); m.aggro = 40; msgZone(z, '⚔ Kül Savaş Lordu geldi!', '#ff3030'); }
      }
      const alive = [...z.mons.values()].some(m => dist(m, ev) < 16 && m.aggro >= 30);
      if (ev.wave >= 4 && !alive) {
        msgZone(z, '✔ Lanet Olayı tamamlandı! Ödül sandığı belirdi.', '#80ff80'); for (const p of pl) if (dist(p, ev) < 40) qProg(p, { k: 'event' });
        const pr = { i: z.props.length, k: 'chest', x: ev.x, y: ev.y, ev: 1, r: 0 }; z.props.push(pr); fx(z, { k: 'prop', p: pr });
        for (const p of pl) if (dist(p, ev) < 40) giveXp(p, 200 * zoneLevel(z));
        z.event = null;
      } else if (!near && !alive && ev.t <= 0) { msgZone(z, 'Lanet Olayı başarısız.', '#999'); z.event = null; }
    }
  }
}

function respawn(p) {
  p.dead = false; recalc(p); p.hp = p.stats.maxHp; p.invuln = 3;
  const z = p.zone; p.x = z.spawn.x; p.y = z.spawn.y; send(p, { t: 'tele', x: p.x, y: p.y }); fx(z, { k: 'lvl', id: p.id });
  // v28: öldüren kalabalık dirilme noktasında bekliyordu (ölçüm: 10 dakikada 36–60 peş peşe ölüm) → taşın ışığı sürüyü dağıtır, oyuncu nefes alır
  if (z.def.pvp || z.def.safe) return; let n = 0; for (const m of z.mons.values()) { if (!m.alive || m.def.boss || m.pvp || m.flee || dist(m, p) > 18) continue; n++; m.calmT = 7; m.target = null; m.charge = null; if (dist(m.home, p) < 20) { const a = Math.atan2(m.y - p.y, m.x - p.x); for (const da of [0, .6, -.6, 1.2, -1.2, 2, -2, 3]) { const x = p.x + Math.cos(a + da) * 24, y = p.y + Math.sin(a + da) * 24; if (canStand(z, x, y)) { m.home = { x, y }; break; } } } }
  if (n) { fx(z, { k: 'nova', x: p.x, y: p.y, r: 12, c: 0xffc070, s: 'frostnova' }); send(p, { t: 'msg', text: 'Taşın ışığı sürüyü dağıttı.', c: '#e8c080' }); }
}

// ---------------- Oyuncu yönetimi ----------------
const saneName = n => String(n || '').replace(/[^\p{L}\p{N} _-]/gu, '').replace(/^[\s_]+/, '').trim().slice(0, 16) || 'Gezgin'; // baştaki _ yasak: '__clans' gibi sistem kayıtlarıyla çakışmasın
const saveKey = n => n.toLowerCase().replace(/[^a-z0-9ğüşıöç_-]/gi, '_');
// ---------- v18.5 klan ----------
const CL = (() => { try { const o = JSON.parse(env.load('__clans') || 'null'); return { clans: o && o.clans && typeof o.clans === 'object' ? o.clans : {} }; } catch { return { clans: {} }; } })();
function clanDirty() { CL.dirty = 1; for (const q of players.values()) if (q.clan) q._clDirty = 1; }
function clanMsg(k, text) { for (const q of players.values()) if (q.clan === k) { send(q, { t: 'msg', text, c: '#ffcc66' }); sendInv(q); } }
function clanInfo(k) { const cl = CL.clans[k]; if (!cl) return null; const lv = D.clanLevel(cl.xp), on = new Set([...players.values()].map(q => q.name));
  return { name: cl.name, lead: cl.lead, lvl: lv, xp: cl.xp, next: D.CLAN_LV[lv] ?? null, bonus: lv * D.CLAN.xpPct, members: cl.members.map(n => ({ name: n, on: on.has(n) })) }; }
// ---------- v18.5 Kan Kalesi (MU Blood Castle) ----------
const BCS = { t: D.BC.first, state: 'idle', z: null, kills: 0, need: 0, phase: 0, score: new Map(), spT: 0 };
function addBcPortal(z) { if (z.props.some(p => p.k === 'bcportal')) return; const p = { i: z.props.length, k: 'bcportal', x: z.spawn.x - 6, y: z.spawn.y + 6 }; z.props.push(p); fx(z, { k: 'prop', p }); }
function remBcPortal(z) { const i = z.props.findIndex(p => p.k === 'bcportal'); if (i >= 0) { const p = z.props[i]; p.k = 'none'; fx(z, { k: 'propgone', i: p.i }); } }
function bcTick(dt) {
  BCS.t -= dt; const ann = s => msgAll(s, '#ff4060');
  if (BCS.state === 'idle') { if (BCS.t <= 120 && !BCS.warned) { BCS.warned = 1; ann(`🏰 Kan Kalesi 2 dakika sonra açılıyor! (Sv ${D.BC.minLvl}+)`); }
    if (BCS.t <= 0 && DS.state === 'idle') { BCS.warned = 0; BCS.state = 'open'; BCS.t = 120; BCS.score = new Map(); zones.delete('bc'); for (const z of zones.values()) if (z.def.safe) addBcPortal(z); ann('🏰 Kan Kalesi kapısı kasabada açıldı! 2 dakika içinde gir.'); } return; }
  if (BCS.state === 'open') { if (BCS.t > 0) return; for (const z of zones.values()) if (z.def.safe) remBcPortal(z); const z = zones.get('bc');
    if (!z || !z.players.size) { BCS.state = 'idle'; BCS.t = D.BC.idle; ann('Kan Kalesi kimse girmediği için kapandı.'); return; }
    BCS.state = 'run'; BCS.z = z; BCS.t = D.BC.run; BCS.kills = 0; BCS.need = D.BC.kills(z.players.size); BCS.phase = 1; BCS.spT = 0; msgZone(z, `🏰 Kapıyı kırmak için ${BCS.need} düşman öldür! Süre ${Math.round(D.BC.run / 60)} dk`, '#ff4060'); return; }
  if (BCS.state !== 'run') return; const z = BCS.z; if (!z || !z.players.size || BCS.t <= 0) { bcEnd(null); return; }
  if (BCS.phase === 1) { if (BCS.kills >= BCS.need) { BCS.phase = 2; for (const m of [...z.mons.values()]) if (m.bc) { m.alive = false; z.mons.delete(m.id); fx(z, { k: 'gone', id: m.id }); }
      const lv = Math.max(...[...z.players].map(q => q.lvl)) + 3, b = spawnMon(z, 'butcher', z.spawn.x, z.spawn.y - 10, lv); if (b) { b.noRespawn = 1; b.bc = 1; b.aggro = 40; b.name = 'Kale Kasabı'; } msgZone(z, '🏰 Kapı kırıldı! Kale Kasabı geliyor — onu yen!', '#ff2040'); return; }
    BCS.spT -= dt; if (BCS.spT > 0) return; BCS.spT = 4; const live = [...z.mons.values()].filter(o => o.bc).length, cap = 12 + z.players.size * 4, lv = Math.max(...[...z.players].map(q => q.lvl)) + 1;
    for (let i = live; i < cap; i++) { const a = R() * 6.28, r = 7 + R() * 14, x = z.spawn.x + Math.cos(a) * r, y = z.spawn.y + Math.sin(a) * r; if (!canStand(z, x, y)) continue; const mm = spawnMon(z, D.pick(z.def.pool), x, y, lv); if (mm) { mm.noRespawn = 1; mm.bc = 1; mm.aggro = 30; } }
    if (!BCS.kAnn || BCS.kAnn !== Math.floor(BCS.kills / 10)) { BCS.kAnn = Math.floor(BCS.kills / 10); if (BCS.kills) msgZone(z, `Kapı: ${BCS.kills}/${BCS.need}`, '#ff8060'); } }
}
function bcBossDown() { const z = BCS.z; if (!z || BCS.phase !== 2) return; BCS.phase = 3; const p = { i: z.props.length, k: 'bcstatue', x: z.spawn.x, y: z.spawn.y - 6 }; z.props.push(p); fx(z, { k: 'prop', p }); msgZone(z, '🏰 Kasap düştü! Başmelek Heykeli\'ne İLK dokunan kazanır!', '#ffd040'); }
function bcWin(p) { bcEnd(p); }
function bcEnd(win) { const z = BCS.z; BCS.state = 'idle'; BCS.t = D.BC.idle; BCS.z = null; BCS.phase = 0; if (!z) return;
  msgAll(win ? `🏰 Kan Kalesi tamamlandı! Başmelek Silahı: ${win.name}` : '🏰 Kan Kalesi süresi doldu.', '#ffd040');
  for (const q of z.players) { const sc = BCS.score.get(q.id) || 0; if (!sc && q !== win) continue; q.jw.bless += 2; if (BCS.phase >= 0 && win) q.jw.soul += 1; giveXp(q, Math.round(D.xpFor(q.lvl) * (win ? .35 : .15)));
    if (q === win) { q.jw.chaos += 2; q.jw.life = (q.jw.life || 0) + 1; q.jw.creation = (q.jw.creation || 0) + 1; send(q, { t: 'msg', text: '👼 Başmelek Silahı senin! +2 Kaos, +1 Yaşam, +1 Yaratılış', c: '#ffd040', big: 1 }); } sendInv(q); }
  for (const m of [...z.mons.values()]) { m.alive = false; z.mons.delete(m.id); } for (const q of [...z.players]) later(6, () => { if (q.zone === z) enterZone(q, 'town'); }); }
// ---------- v18.6 PvP: düello + Kan Arenası (gölge hedef: becerilerin hepsi canavar tarar; oyuncunun yerinde görünmez bir hedef durur) ----------
function pvpTick(z) {
  for (const p of z.players) { let m = p._pvpM; if (!m || !z.mons.has(m.id)) { m = spawnMon(z, 'zombie', p.x, p.y, p.lvl); if (!m) continue; Object.assign(m, { pvp: p, noRespawn: 1, mhp: 1e12, hp: 1e12, stunT: 1e9, dmg: 0, aggro: 0, size: .9 }); p._pvpM = m; }
    m.x = p.x; m.y = p.y; m.hp = m.mhp; m.alive = !p.dead; }
  for (const m of [...z.mons.values()]) if (m.pvp && m.pvp.zone !== z) { z.mons.delete(m.id); if (m.pvp._pvpM === m) m.pvp._pvpM = null; }
}
function pvpDown(z, p, k) {
  p.hp = p.stats.maxHp; p.res = p.stats.maxRes; p.invuln = 2; p.pvpL = (p.pvpL || 0) + 1; if (k) k.pvpW = (k.pvpW || 0) + 1;
  if (z.duel) { msgAll(`⚔ Düello bitti: ${k ? k.name : '?'} kazandı, ${p.name} yenildi.`, '#ffd040'); env.log(`DÜELLO SONUÇ ${k ? k.name : '?'} > ${p.name}`); const all = [...z.players]; z.duel = null; for (const q of all) later(3, () => { if (q.zone === z) enterZone(q, 'town'); }); return; }
  const a = R() * 6.28; for (let i = 0; i < 20; i++) { const x = z.spawn.x + Math.cos(a + i) * (4 + R() * 10), y = z.spawn.y + Math.sin(a + i) * (4 + R() * 10); if (canStand(z, x, y)) { p.x = x; p.y = y; break; } }
  msgZone(z, `⚔ ${k ? k.name : '?'} → ${p.name} (${k ? k.pvpW : 0} galibiyet)`, '#ff8060');
}
// ---------- v18.3 giriş serisi, başarımlar + unvanlar, sıralama ----------
function loginBonus(p) { const d = today(); if (p.lr && p.lr.d === d) return;
  const y = new Date(Date.parse(d + 'T00:00:00Z') - 864e5).toISOString().slice(0, 10), s = p.lr && p.lr.d === y ? Math.min(D.LOGIN_MAX, (p.lr.s || 0) + 1) : 1;
  p.lr = { d, s, got: 0 }; send(p, { t: 'msg', text: `🎁 Günlük giriş ödülün hazır (seri ${s}/${D.LOGIN_MAX}) — 🏆 panelinden al`, c: '#ffd860', big: 1 }); }
function loginClaim(p) { const L = p.lr; if (!L || L.got || L.d !== today()) return; L.got = 1; const r = D.loginReward(L.s, p.lvl); p.gold += r.gold; for (const [j, n] of Object.entries(r.jw)) if (n) p.jw[j] = (p.jw[j] || 0) + n;
  send(p, { t: 'msg', text: `🎁 Giriş ödülü alındı: ${r.gold.toLocaleString('tr-TR')} altın + mücevher${L.s < D.LOGIN_MAX ? ' (yarın gel, ödül büyüsün)' : ' (en yüksek seri!)'}`, c: '#ffd860' }); send(p, { t: 'sfx', n: 'gold' }); sendInv(p); }
function achVal(p, k) { return k === 'playSec' ? Math.round(p.playSec || 0) : p[k] || 0; }
function achCheck(p) { p.ach ||= {}; let got = 0;
  for (const a of D.ACH) { if (p.ach[a.id] || achVal(p, a.k) < a.n) continue; p.ach[a.id] = Date.now(); got = 1; const r = D.achReward(a); for (const [j, n] of Object.entries(r)) if (n) p.jw[j] = (p.jw[j] || 0) + n;
    send(p, { t: 'msg', text: `🏆 Başarım: ${a.name} — unvan açıldı: «${a.title}»`, c: '#ffcc33' }); send(p, { t: 'sfx', n: 'legend' }); env.log(`BAŞARIM ${p.name}: ${a.name}`); }
  if (got) sendInv(p); }
function rankList() { const rows = new Map();
  for (const raw of env.list ? env.list() : []) { try { const o = JSON.parse(raw); if (o && o.name) rows.set(o.name.toLowerCase(), o); } catch { } }
  for (const q of players.values()) rows.set(q.name.toLowerCase(), q); // çevrimiçi olanın güncel hâli
  const all = [...rows.values()].map(o => { let power = 0; try { power = o.stats?.power ?? D.computeStats(o).power; } catch { } return { name: o.name, cls: o.cls, title: o.title ? (D.ACH.find(a => a.id === o.title) || {}).title || '' : '', lvl: (o.lvl || 0) + (o.para || 0) / 1000, para: o.para || 0, power: Math.round(power || 0), riftMax: o.riftMax || 0, pvpW: o.pvpW || 0, kills: o.kills || 0, bossKills: o.bossKills || 0, playSec: Math.round(o.playSec || 0) }; });
  const out = {}; for (const c of D.RANK_CATS) out[c.k] = all.filter(r => r[c.k] > 0).sort((a, b) => b[c.k] - a[c.k]).slice(0, 10).map(r => ({ name: r.name, cls: r.cls, title: r.title, v: r[c.k], para: r.para })); return out; }
function savePlayer(p) {
  const o = { adapt: p.adapt || 1, pvpW: p.pvpW || 0, pvpL: p.pvpL || 0, clan: p.clan || null, ach: p.ach || {}, lr: p.lr || null, title: p.title || null, pb: p.pb || [], gs: p.gs || {}, gl: p.gl, dvc: p.dvc, dvcV: p.dvcV, srvDvc: p.srvDvc, wkRaid: p.wkRaid || 0, wx: p.wx, autoSell: p.autoSell ?? -1, mods: p.mods || {}, forms: p.forms || {}, yol: p.yol || {}, seal: p.seal || null, mst: p.mst || {}, sc: p.sc || {}, k28: p.k28, old28: p.old28 || null, diz: p.diz || null, bar: p.bar, st: p.st, spts: p.spts, jw: p.jw, cp: p.cp, fate: p.fate || {}, dev: p.dev, stash: p.stash, lg: p.lg, lgs: p.lgs, resets: p.resets || 0, name: p.name, cls: p.cls, race: p.race, lvl: p.lvl, xp: p.xp, para: p.para, gold: p.gold, inv: p.inv, eq: p.eq, skills: p.skills, pts: p.pts, mpot: p.mpot, tiers: p.tiers, look: p.look, kills: p.kills || 0, playSec: Math.round(p.playSec || 0), logins: p.logins || 0, deaths: p.deaths || 0, bossKills: p.bossKills || 0, riftMax: p.riftMax || 0, q: p.q, qb: p.qb, pass: p.pass, pw: p.pw, created: p.created || Date.now(), seen: Date.now(), zoneName: p.zone ? p.zone.def.name : '' };
  try { env.save(saveKey(p.name), JSON.stringify(o)); } catch (e) { env.log('Kayıt hatası ' + e.message); }
}
// Hesap: ad/şifre değiştirme (oyuncu ve yönetici ortak). Hata metni ya da null döner.
function acctChange(oldName, nn, np) {
  const lo = String(oldName || '').toLowerCase(), q = [...players.values()].find(x => x.name.toLowerCase() === lo), d = q || loadPlayer(oldName);
  if (!d) return 'Kahraman bulunamadı';
  const adm = env.admin && env.admin(), isAdm = n => !!adm && !!adm.name && adm.name.toLowerCase() === n.toLowerCase();
  if (isAdm(d.name)) return 'Yönetici hesabı sunucu kurulumundan değiştirilir';
  const name = nn ? saneName(nn) : d.name;
  if (nn && String(nn).trim() !== name) return 'İsimde sadece harf, rakam, boşluk, _ ve - olabilir (en çok 16)';
  if (np != null && String(np).length < 4) return 'Şifre en az 4 karakter olmalı';
  const keyChange = saveKey(name) !== saveKey(d.name);
  if (isAdm(name) || keyChange && (loadPlayer(name) || [...players.values()].some(x => x.name.toLowerCase() === name.toLowerCase()))) return 'Bu isim alınmış';
  const old = d.name, pw = np != null ? String(np) : d.pw;
  d.name = name; d.pass = pw ? passHash(name, pw) : null; d.pw = pw || undefined;
  if (q) savePlayer(q); else env.save(saveKey(name), JSON.stringify(d));
  const cl = d.clan && CL.clans[d.clan]; if (cl && old !== name) { cl.members = cl.members.map(n => n === old ? name : n); if (cl.lead === old) cl.lead = name; clanDirty(); } // ad değişince klandan düşmesin
  if (keyChange && env.remove) env.remove(saveKey(old)); // önce yeni kayıt, sonra eskisini sil (kayıp olmasın)
  if (q) { send(q, { t: 'acct', name, pw: pw || '' }); if (q.party) partySync(parties.get(q.party) || { members: new Set() }); if (old !== name) msgAll(`${old} artık ${name} adını kullanıyor.`, '#a0d0ff'); }
  env.log(`HESAP ${old}${old !== name ? ' → ' + name : ''}${np != null ? ' (şifre)' : ''}`);
  return null;
}
function loadPlayer(name) { try { const s = env.load(saveKey(name)); return s ? JSON.parse(s) : null; } catch { return null; } }
function recalc(p) { p.stats = D.computeStats(p); recalcMove(p); }

/** v28: eski kahramanın bütün beceri puanı geri verilir, çubuğuna yeni takım gelir; eski dizilişi data.old28'de saklanır (Beceriler → Eski dizilişim) */
/** bossun efsanesi, taşıdığı usta güçlerinden sahip olunmayan birine döner: ilk iki denemede yarı yarıya, üçüncüde kesin */
/** v31: bossu ilk yenişte onun usta gücü kalıcı yol olur */
function yolAc(p, boss) { const Y = p.yol ||= {}; let n = 0; for (const k of D.ustaOf(D.KIT28, p.cls, boss)) if (!Y[k]) { Y[k] = 1; n++; send(p, { t: 'msg', text: `✦ ${D.SKILLS[k].name} için yeni yol açıldı: ${D.FORMS[k][0].n}`, c: '#ffb040', big: 1 }); } if (n) { p.dirty = true; sendInv(p); } }
function ustaGift(p, it, boss) { if (it.rarity !== 3 || it.set) return; const has = new Set([...p.inv, ...Object.values(p.eq), ...(p.stash || [])].filter(Boolean).map(q => q.leg)), L = D.ustaOf(D.KIT28, p.cls, boss).filter(k => !has.has('u_' + k)); if (!L.length) return; const N = p.ustaN ||= {}; N[boss] = (N[boss] || 0) + 1; if (N[boss] < 3 && R() > .5) return; N[boss] = 0; it.leg = 'u_' + L[(R() * L.length) | 0]; it.name = D.LEGENDS[it.leg].n; it.ow = null; }
function kit28Move(d) { const T = CLASSES[d.cls].tree, B = CLASSES[d.cls].skills; let n = 0; if (d.lvl > 1 || (d.skills && Object.keys(d.skills).length)) { d.old28 = { skills: { ...d.skills }, bar: d.bar ? [...d.bar] : null, forms: { ...(d.forms || {}) }, pts: d.pts || 0 }; for (const k of T) { n += d.skills[k] || 0; d.skills[k] = 0; } n = Math.max(0, n - 2); d.skills[B[0]] = d.skills[B[1]] = 1; for (let i = 2; i < B.length && n > 0; i++) if (d.lvl >= SKILLS[B[i]].unlock) { d.skills[B[i]] = 1; n--; } d.pts = (d.pts || 0) + n; d.bar = [...B]; d.k28new = 1; } d.k28 = 1; }
function newChar(name, cls, race) {
  const C = CLASSES[cls]; const skills = {}; C.skills.forEach((k, i) => skills[k] = i < 2 ? 1 : 0);
  const w = D.genItem(1, 0, 'weapon'); w.base = { axe: 'Savaş Baltası', staff: 'Asa', bow: 'Yay', mace: 'Topuz', sword: 'Kılıç', dagger: 'Hançer', scythe: 'Tırpan' }[C.weapon] || 'Kılıç'; w.name = 'Eski ' + w.base;
  return { name, cls, race, lvl: 1, xp: 0, para: 0, gold: 50, inv: [], eq: { weapon: w }, skills, pts: 0, mpot: 4, tiers: {}, st: { ...C.st }, spts: 0, jw: { bless: 0, soul: 0, chaos: 0, life: 0, creation: 0 }, cp: {}, dev: {}, stash: [], lg: {}, lgs: [], resets: 0, k28: 1 };
}

function grabMisc(p, z, d) { // altın/küre/taş/parça/mücevher/iksir: üstüne yürüyünce ya da tıklayınca alınır
  const s = p.stats;
  if (d.kind === 'gold') { p.gold += d.amt; send(p, { t: 'gold', v: d.amt }); }
  else if (d.kind === 'orb') { healP(p, s.maxHp * .3); send(p, { t: 'sfx', n: 'orb' }); }
  else if (d.kind === 'lgem') { const n = (p.lg[d.g] || 0) + 1, r0 = D.lgRank(n - 1); p.lg[d.g] = n; const r = D.lgRank(n); send(p, { t: 'msg', text: `💠 ${D.LGEMS[d.g].n} ${r > r0 ? '★' + r + (r0 ? ' (kademe atladı!)' : '') : '(' + n + '/' + D.LG_RANK[Math.min(5, r + 1)] + ')'}`, c: D.LGEMS[d.g].c, big: r > r0 ? 1 : 0 }); send(p, { t: 'sfx', n: 'legend' }); if (p.lgs.length < D.LG_SLOTS && !p.lgs.includes(d.g)) p.lgs.push(d.g); env.log(`MÜCEVHER ${p.name}: ${D.LGEMS[d.g].n} ★${r}`); qProg(p, { k: 'lgem' }); afterGear(p); }
  else if (d.kind === 'comp') { p.cp[d.c] = (p.cp[d.c] || 0) + 1; send(p, { t: 'msg', text: '🧩 ' + D.COMPS[d.c].n, c: D.COMPS[d.c].c }); send(p, { t: 'sfx', n: 'rare' }); p.dirty = true; sendInv(p); }
  else if (d.kind === 'jewel') { p.jw[d.j] = (p.jw[d.j] || 0) + 1; send(p, { t: 'msg', text: '💎 ' + D.JEWELS[d.j].n, c: D.JEWELS[d.j].c }); send(p, { t: 'sfx', n: 'rare' }); p.dirty = true; sendInv(p); }
  else if (d.kind === 'pot') { if (p.pot >= p.mpot) return false; p.pot++; send(p, { t: 'sfx', n: 'potpick' }); }
  z.drops.delete(d.id); send(p, { t: 'undrop', id: d.id }); return true;
}

/** V30: bölgeden çıkarken ya da bağlantı koparken yerde kalan değerli ganimet kaybolmaz: çantaya, doluysa kasaya */
function ganimetKurtar(p) {
  const z = p.zone; if (!z) return; const L = [...z.drops.values()].filter(d => d.owner === p.id && (d.kind === 'lgem' || d.kind === 'item' && (d.item.rarity >= 3 || d.item.set || d.item.exc))).sort((a, b) => (b.item?.rarity || 0) - (a.item?.rarity || 0)); let n = 0, kasa = 0;
  for (const d of L) { if (d.kind === 'lgem') { grabMisc(p, z, d); n++; continue; } if (!d.item.exc && d.item.rarity <= (p.autoSell ?? -1)) continue; if (p.inv.length < D.BAG) p.inv.push(d.item); else if ((p.stash ||= []).length < D.STASH) { p.stash.push(d.item); kasa++; } else continue; if (d.item.set) qProg(p, { k: 'set' }); z.drops.delete(d.id); n++; }
  if (n) { sendInv(p); send(p, { t: 'msg', text: `Yerde kalan ${n} değerli ganimet ${kasa ? 'çantana ve kasana' : 'çantana'} alındı`, c: '#ffb060' }); env.log(`GANİMET KURTARMA ${p.name}: ${n}`); }
}
function enterZone(p, key, pos) {
  if (p.zone) { ganimetKurtar(p); p.zone.players.delete(p); for (const d of [...p.zone.drops.values()]) if (d.owner === p.id) p.zone.drops.delete(d.id); }
  const z = getZone(key, p); p.zone = z; z.players.add(p); z.emptyT = 0;
  const sp = pos || z.spawn; p.x = sp.x; p.y = sp.y; p.dead = false;
  if (z.def.type === 'wilds') for (const m of [...z.mons.values()]) { if (m.target || m.def.boss || m.noRespawn || Math.hypot(m.x - p.x, m.y - p.y) > 70) continue; const L = Math.min(wildsLevel(z, m.home.x, m.home.y), wildsLevel(z, m.x, m.y)); if (m.lvl > L) { z.mons.delete(m.id); fx(z, { k: 'gone', id: m.id }); spawnMon(z, m.type, m.home.x, m.home.y, L, m.elite, m.aff); } } // v11.1 düşük seviyeli oyuncu girince yakındaki canavarlar ona göre
  if (z.def.safe) { p.pot = p.mpot; p.hp = p.stats.maxHp; }
  send(p, { t: 'zone', key, ...(z.feast ? { hall: 1 } : {}), ...(z.def.rift ? { pool: z.def.pool } : {}), /* v29: Kırık Diyar türleri rastgele; istemci modelleri yükleme ekranında hazırlasın */ zid: z.zid, name: z.def.rift ? `${z.def.name} ${z.tier}` : z.def.name + (z.tier ? ` — Kabus ${z.tier}` : '') + (z.def.type === 'dungeon' && !z.def.rift && !z.def.arena && !z.def.single ? ` — Kat ${(z.floor || 0) + 1}` : ''), type: z.def.type, theme: z.def.theme || 0, music: z.def.music, w: z.w, h: z.h, tiles: z.tilesStr, props: z.props, op: [...z.opened], x: p.x, y: p.y, tier: z.tier, lvl: z.lvlLock || 0, ret: !!p.ret && z.def.safe });
  for (const d of z.drops.values()) { if (d.on === p.name) d.owner = p.id; if (d.owner === p.id) send(p, { t: 'drop', d }); } // v18.0.4: yeniden bağlanınca (yeni oyuncu kimliği) kendi eşyaları yine onun; bölgeye dönünce/yeniden bağlanınca yerdeki eşyalar kaybolmasın
  if (z.def.safe && p.stash) sendInv(p); // kasa yalnızca kasabada gönderilir
}

function onMessage(p, m) {
  const z = p.zone, at = (arr, i) => arr && Number.isInteger(i) && i >= 0 && i < arr.length ? arr[i] : null, okSlot = s => SLOTS.includes(s);
  switch (m.t) {
    case 'acct': {
      if (p.admin) { send(p, { t: 'msg', text: 'Yönetici hesabı sunucu kurulumundan değiştirilir', c: '#ff6060' }); return; }
      const old = String(m.old || ''); if (passHash(p.name, old) !== p.pass) { send(p, { t: 'acctfail', text: 'Mevcut şifre hatalı' }); return; }
      p.pw = old; const nn = String(m.name || '').trim(), np = String(m.pass || '');
      const err = acctChange(p.name, nn && nn !== p.name ? nn : null, np ? np : null);
      send(p, err ? { t: 'acctfail', text: err } : { t: 'msg', text: '✅ Hesap bilgileri güncellendi', c: '#8f8' }); return;
    }
    case 'pos': {
      if (!z || p.dead || !isFinite(m.x) || !isFinite(m.y)) return;
      if (p.rootT > 0) { send(p, { t: 'tele', x: p.x, y: p.y }); return; } // kafes/kanca: hareket edemez
      const d = Math.hypot(m.x - p.x, m.y - p.y);
      if (d < 4 && canStand(z, m.x, m.y, .3)) { p.x = m.x; p.y = m.y; } else if (d >= 4) send(p, { t: 'tele', x: p.x, y: p.y });
      if (isFinite(m.f)) p.face = m.f; p.mv = !!m.mv; break;
    }
    case 'cast': if (m.s >= 0 && m.s < D.BAR_N) castSkill(p, m.s | 0, +m.x, +m.y, 0, m.r ? 1 : 0); break;
    case 'rel': if (z && !p.dead) V27.release(A27, z, p, +m.x, +m.y); break;
    case 'pot':
      if (p.dead || p.pot <= 0 || p.potT > Date.now()) return; p.pot--; p.potT = Date.now() + 800; if (p.stats.fate) FT.potion(LPS, z, p); healP(p, p.stats.maxHp * .45 * (z && z.nm && z.nm.pot || 1)); send(p, { t: 'sfx', n: 'potion' }); break;
    case 'pick': {
      const d = z && z.drops.get(m.id); if (!d || d.owner !== p.id) return;
      if (Math.hypot(d.x - p.x, d.y - p.y) > 3.5) return;
      if (d.kind !== 'item') { grabMisc(p, z, d); return; }
      if (!d.item.exc && d.item.rarity <= (p.autoSell ?? -1) && d.item.slot !== 'wings') { const v = D.itemValue(d.item); p.gold += v; z.drops.delete(d.id); send(p, { t: 'undrop', id: d.id }); send(p, { t: 'gold', v }); return; }
      if (p.inv.length >= D.BAG) { if (Date.now() - (p.fullT || 0) > 6000) { p.fullT = Date.now(); send(p, { t: 'msg', text: 'Çanta dolu! (Ayarlar → Oto Sat ile çöp eşyalar altına dönüşür)', c: '#ff6060' }); } return; }
      p.inv.push(d.item); if (d.item.set) qProg(p, { k: 'set' }); z.drops.delete(d.id); send(p, { t: 'undrop', id: d.id }); send(p, { t: 'sfx', n: 'pickup', r: d.item.rarity }); sendInv(p); break;
    }
    case 'equip': {
      const it = at(p.inv, m.i); if (!it) return;
      if (!D.reqOk(it, p.st)) { const r = D.itemReq(it); send(p, { t: 'msg', text: 'Gereksinim karşılanmıyor: ' + Object.entries(r).map(([k, v]) => D.STAT_NAME[k] + ' ' + v).join(', '), c: '#ff6060' }); return; }
      let sl = it.slot; if (sl === 'ring') sl = (m.ring === 'ring1' || m.ring === 'ring2' ? m.ring : null) || (!p.eq.ring1 ? 'ring1' : !p.eq.ring2 ? 'ring2' : 'ring1');
      p.inv.splice(m.i, 1); if (p.eq[sl]) p.inv.push(p.eq[sl]); p.eq[sl] = it; afterGear(p); break;
    }
    case 'unequip': { if (!okSlot(m.s)) return; const it = p.eq[m.s]; if (!it || p.inv.length >= D.BAG) return; delete p.eq[m.s]; p.inv.push(it); afterGear(p); break; }
    case 'sell': { if (!z || !trade(p)) return; const it = at(p.inv, m.i); if (!it) return; p.inv.splice(m.i, 1); p.gold += D.itemValue(it); send(p, { t: 'sfx', n: 'gold' }); sendInv(p); break; }
    case 'qclaim': { if (!z || !z.def.safe) return send(p, { t: 'msg', text: `Ödül için kampta ${D.QUEST_GIVER}'a git`, c: '#f88' });
      if (m.b == null) { const q = D.QUESTS[p.q.i]; if (!q || !p.q.ready) return; giveReward(p, D.questReward(q, p.lvl), 'Görev ödülü'); env.log(`GÖREV ÖDÜL ${p.name}: ${q.t}`); const en = D.STORY[q.t]; if (en) send(p, { t: 'story', who: en.who, text: en.en, act: en.act, q: D.SCENES[q.t] ? q.t : undefined }); p.q = { i: p.q.i + 1, p: 0, ready: 0, t: D.QUESTS[p.q.i + 1] ? D.QUESTS[p.q.i + 1].t : null }; qStatic(p); }
      else { const b = p.qb.list[m.b | 0]; if (!b || !b.done || b.got) return; b.got = 1; giveReward(p, D.bountyReward(b, p.lvl), 'Av ödülü'); }
      sendInv(p); break; }
    case 'rift': riftOpen(p, m.L); break;
    case 'riftjoin': { const pt = parties.get(p.party); if (!z || !z.def.safe || !pt || !pt.rift || !zones.has(pt.rift)) return send(p, { t: 'msg', text: 'Partinin açık bir diyarı yok', c: '#ff6060' }); enterZone(p, pt.rift); p.ret = null; break; }
    case 'buyrift': { if (!z || !z.def.safe) return; const c = D.riftStoneCost(p.lvl); if (p.gold < c) return send(p, { t: 'msg', text: 'Yetersiz altın', c: '#ff6060' }); p.gold -= c; p.jw.rift = (p.jw.rift || 0) + 1; send(p, { t: 'sfx', n: 'gold' }); sendInv(p); break; }
    case 'sortinv': { const key = it => (it.set ? 20 : 0) + (it.exc ? 10 : 0) + it.rarity; p.inv.sort((a, b) => key(b) - key(a) || D.SLOTS.indexOf(a.slot) - D.SLOTS.indexOf(b.slot) || (b.up || 0) - (a.up || 0) || b.ilvl - a.ilvl); sendInv(p); break; }
    case 'sellall': { if (!z || !z.def.safe) return; let g = 0; p.inv = p.inv.filter(it => { if (m.r === 9 ? it.slot !== 'pet' && it.slot !== 'wings' : it.rarity <= (m.r ?? 1) && !it.exc && !it.set) { g += D.itemValue(it); return false; } return true; }); p.gold += g; if (g) send(p, { t: 'sfx', n: 'gold' }); sendInv(p); break; }
    case 'buy': {
      if (!z || !trade(p) || !p.vendor) return; const it = at(p.vendor, m.i); if (!it) return; const cost = D.itemValue(it) * 4;
      if (p.gold < cost || p.inv.length >= D.BAG) return; p.gold -= cost; p.vendor.splice(m.i, 1); p.inv.push(it); send(p, { t: 'sfx', n: 'gold' }); sendInv(p); break;
    }
    case 'gamble': {
      if (!z || !z.def.safe || !['weapon', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring'].includes(m.slot)) return; const cost = D.gambleCost(p.lvl); if (p.gold < cost || p.inv.length >= D.BAG) return; p.gold -= cost;
      const r = R(); const rar = r < .02 ? 4 : r < .11 ? 3 : r < .45 ? 2 : 1;
      const it = D.genItem(p.lvl, rar, m.slot, p.cls); p.inv.push(it); send(p, { t: 'gambled', item: it }); sendInv(p); break;
    }
    case 'craft': { // v18.4 zanaat: demircide (kasaba) özellik yeniden dök / güçlendir
      if (!z || !z.def.safe) return send(p, { t: 'msg', text: 'Zanaat kasabadaki demircide yapılır', c: '#f88' });
      const it = m.eq ? (okSlot(m.eq) ? p.eq[m.eq] : null) : at(p.inv, m.i), a = m.a | 0, op = m.op === 'reroll' || m.op === 'yon' ? m.op : 'refine', yon = op === 'yon' && Object.hasOwn(D.YON, m.f) ? m.f : null; if (op === 'yon' && !yon) return;
      if (!D.craftOk(it, op, a)) return send(p, { t: 'msg', text: op !== 'refine' ? 'Bu eşyada yalnız daha önce dökülen özellik yeniden dökülebilir' : 'Bu eşya en fazla güçlendirildi', c: '#f88' });
      if (op !== 'refine' && !D.dokHavuz(it, a, yon).length) return send(p, { t: 'msg', text: 'Bu eşyaya o türden yeni özellik dökülemez', c: '#f88' });
      const c = D.craftCost(it, op); if (p.gold < c.gold || Object.entries(c.jw).some(([j, n]) => (p.jw[j] || 0) < n)) return send(p, { t: 'msg', text: 'Yeterli altın ya da mücevher yok', c: '#f88' });
      p.gold -= c.gold; for (const [j, n] of Object.entries(c.jw)) p.jw[j] -= n;
      if (op !== 'refine') { const x = D.rerollAffix(it, a, yon); send(p, { t: 'msg', text: `Yeni özellik: ${D.affixText(x, p.cls)}`, c: '#ffcc66' }); }
      else if (R() * 100 < D.CRAFT.refCh) { const x = D.refineAffix(it, a); send(p, { t: 'msg', text: `⬆ Güçlendi: ${D.affixText(x, p.cls)} (${it.ref}/${D.CRAFT.refMax})`, c: '#8f8' }); }
      else { it.ref = (it.ref || 0) + 1; send(p, { t: 'msg', text: `Güçlendirme başarısız (${it.ref}/${D.CRAFT.refMax})`, c: '#f88' }); }
      send(p, { t: 'sfx', n: 'anvil' }); afterGear(p); break;
    }
    case 'upgrade': { // MU: mücevherle +seviye (Kutsama +1~+6 %100, Ruh +7~+9 şanslı)
      const it = m.eq ? (okSlot(m.eq) ? p.eq[m.eq] : null) : at(p.inv, m.i); if (!it || it.slot === 'pet') return;
      const r = D.upRule(it); if (!r || r.where !== 'jewel') return; if ((p.jw[r.j] || 0) < r.n) { send(p, { t: 'msg', text: D.JEWELS[r.j].n + ' gerekli', c: '#f88' }); return; }
      p.jw[r.j] -= r.n; const ok = R() * 100 < r.ch, from = it.up || 0; it.up = ok ? from + 1 : r.fail; it.fails = ok ? 0 : (it.fails || 0) + 1;
      send(p, { t: 'upres', ok, name: D.itemTitle(it), up: it.up }); send(p, { t: 'sfx', n: ok ? 'anvil' : 'nores' });
      if (ok) qProg(p, { k: 'up', up: it.up }); if (it.up >= 7 && ok) env.log(`YÜKSELTME ${p.name}: ${D.itemTitle(it)}`); afterGear(p); break;
    }
    case 'comp': { // Bileşen ekle (her yerde): eşya başına bir bileşen, yenisi eskisinin yerini alır
      const k = m.c; if (!Object.hasOwn(D.COMPS, k) || !(p.cp[k] > 0)) return; const it = m.eq ? (okSlot(m.eq) ? p.eq[m.eq] : null) : at(p.inv, m.i);
      if (!D.compOk(k, it)) return send(p, { t: 'msg', text: 'Bu bileşen bu eşyaya takılamaz', c: '#f88' });
      p.cp[k]--; it.comp = k; send(p, { t: 'msg', text: `🧩 ${D.COMPS[k].n} → ${D.itemTitle(it)}`, c: D.COMPS[k].c }); send(p, { t: 'sfx', n: 'anvil' }); afterGear(p); break;
    }
    case 'pb': { // v18 Paragon düğümü al
      const i = m.i | 0, N = D.PBOARD[i]; p.pb ||= []; if (!N || p.pb.includes(i) || p.pb.length >= D.pbPts(p)) return;
      if (i !== D.PB_START && !D.pbAdj(i).some(j => p.pb.includes(j))) return; if (i !== D.PB_START && !p.pb.includes(D.PB_START)) return;
      p.pb.push(i); recalc(p); sendInv(p); break; }
    case 'pbreset': { if (!z || !z.def.safe) return; const c = 10000 + p.lvl * 1000; if (p.gold < c) return send(p, { t: 'msg', text: 'Yetersiz altın', c: '#f88' }); p.gold -= c; p.pb = []; p.gs = {}; recalc(p); sendInv(p); break; }
    case 'gsock': { const si = m.s | 0, g = m.g; if (si < 0 || si >= D.PB_SOCK.length) return; p.gs ||= {};
      if (g == null) delete p.gs[si]; else { if (!p.gl || !p.gl[g] || !Object.hasOwn(D.GLYPHS, g)) return; for (const k in p.gs) if (p.gs[k] === g) delete p.gs[k]; p.gs[si] = g; }
      recalc(p); sendInv(p); break; }
    case 'fate': { // Kader Yolu: ilk seçim her yerde, değiştirmek yalnız kasabada
      const i = m.i | 0, T = D.FATE[i], c = m.c | 0; if (!T || !T.o[c] || p.lvl < T.lv) return; if (p.fate[i] >= 0 && !(z && z.def.safe)) return send(p, { t: 'msg', text: 'Yolunu yalnız kasabada değiştirebilirsin', c: '#f88' });
      p.fate[i] = c; recalc(p); sendInv(p); send(p, { t: 'sfx', n: 'legend' }); send(p, { t: 'msg', text: `${T.n}: ${T.o[c][1]}`, c: '#ffb040', big: 1 }); break; }
    case 'devote': { // Adanmışlık takımyıldızı
      const k = m.k, C = Object.hasOwn(D.DEVOTION, k) ? D.DEVOTION[k] : null; if (!C || p.dev[k]) return; const spent = D.devSpent(p.dev);
      if (spent < C.need) return send(p, { t: 'msg', text: `Önce ${C.need} adanmışlık puanı harca`, c: '#f88' });
      if (spent + C.cost > D.devPts(p)) return send(p, { t: 'msg', text: 'Yetersiz adanmışlık puanı', c: '#f88' });
      p.dev[k] = 1; recalc(p); sendInv(p); break;
    }
    case 'stash_put': { if (!z || !z.def.safe || p.trade) return; const it = at(p.inv, m.i); if (!it || p.stash.length >= D.STASH) return; p.inv.splice(m.i, 1); p.stash.push(it); afterGear(p); break; }
    case 'stash_take': { if (!z || !z.def.safe || p.trade) return; const it = at(p.stash, m.i); if (!it || p.inv.length >= D.BAG) return; p.stash.splice(m.i, 1); p.inv.push(it); afterGear(p); break; }
    case 'ult': { if (p.dead || !z || z.def.safe || (p.ug || 0) < 100 || p.ultT > 0) return; p.ug = 0; p.ultT = D.ULT_TIME + (p.stats.fate?.ult2 ? 4 : 0); if (p.stats.fate?.ult3) { p.hp = p.stats.maxHp; explode(z, p, p.x, p.y, 8, 6, 0xffd080); } p.lgShield = Math.max(p.lgShield || 0, 3); const U = D.ULT[p.cls]; fx(z, { k: 'nova', x: p.x, y: p.y, r: 5, c: U.set && U.set.color || 0xff5030 }); fx(z, { k: 'buff', id: p.id, c: 0xffd040 }); send(p, { t: 'msg', text: `⚡ ${U.n}! (${D.ULT_TIME} sn)`, c: '#ffd040', big: 1 }); send(p, { t: 'sfx', n: 'warcry' }); break; }
    case 'transmute': { // v13 Dönüştürme Kazanı: aynı nadirlikte 3 eşya → bir üst nadirlik (3 efsanevi → yeni efsanevi, %20 eşsiz)
      if (!z || !z.def.safe || p.trade) return; const ix = Array.isArray(m.i) ? [...new Set(m.i.map(Number))] : []; if (ix.length !== 3) return;
      const its = ix.map(i => at(p.inv, i)); if (its.some(it => !it || it.set || it.exc || it.slot === 'wings' || it.slot === 'pet' || it.rarity == null)) return send(p, { t: 'msg', text: 'Set, mükemmel, kanat ve yoldaş dönüştürülemez', c: '#f88' });
      const r = its[0].rarity; if (its.some(it => it.rarity !== r) || r >= 4) return send(p, { t: 'msg', text: 'Üç eşya aynı nadirlikte olmalı (eşsiz hariç)', c: '#f88' });
      const cost = 500 * (r + 1) * (r + 1) * Math.max(1, Math.round(its.reduce((a, it) => a + it.ilvl, 0) / 3 / 10)); if (p.gold < cost) return send(p, { t: 'msg', text: `${cost.toLocaleString('tr-TR')} altın gerekli`, c: '#f88' });
      p.gold -= cost; const lv = Math.round(its.reduce((a, it) => a + it.ilvl, 0) / 3) + 1, nr = r >= 3 ? (R() < .2 ? 4 : 3) : r + 1;
      p.inv = p.inv.filter(it => !its.includes(it)); const out = D.genItem(lv, nr, null, p.cls); p.inv.push(out);
      send(p, { t: 'msg', text: `⚗ Kazan kaynadı: ${D.RARITY[out.rarity].name} ${D.itemTitle(out)}`, c: D.RARITY[out.rarity].color, big: 1 }); send(p, { t: 'sfx', n: out.rarity >= 3 ? 'legend' : 'rare' }); env.log(`DÖNÜŞTÜRME ${p.name}: ${D.itemTitle(out)}`); sendInv(p); break; }
    case 'lgsock': { const k = m.k; if (!Object.hasOwn(D.LGEMS, k) || !(p.lg[k] > 0)) return; const i = p.lgs.indexOf(k); if (i >= 0) p.lgs.splice(i, 1); else if (p.lgs.length < D.LG_SLOTS) p.lgs.push(k); else return send(p, { t: 'msg', text: `En fazla ${D.LG_SLOTS} mücevher takılır`, c: '#f88' }); afterGear(p); break; }
    case 'devreset': { if (!z || !z.def.safe) return; const cost = 5000 + p.lvl * 500; if (p.gold < cost) return send(p, { t: 'msg', text: `${cost.toLocaleString('tr-TR')} altın gerekli`, c: '#f88' }); p.gold -= cost; p.dev = {}; recalc(p); sendInv(p); break; }
    case 'smithup': { // Demirci: altınla geliştirme (kasabada)
      if (!z || !z.def.safe) return; const it = m.eq ? (okSlot(m.eq) ? p.eq[m.eq] : null) : at(p.inv, m.i); if (!it || it.slot === 'pet' || it.slot === 'wings') return;
      const r = D.smithRule(it); if (!r) { send(p, { t: 'msg', text: '+10 ve üstü için Kaos Makinesi gerekli', c: '#f88' }); return; }
      if (p.gold < r.gold) { send(p, { t: 'msg', text: `${r.gold.toLocaleString('tr-TR')} altın gerekli`, c: '#f88' }); return; }
      const prot = !!m.prot && r.drop; if (prot && (p.jw.bless || 0) < 1) { send(p, { t: 'msg', text: 'Koruma için Kutsama Mücevheri gerekli', c: '#f88' }); return; }
      p.gold -= r.gold; if (prot) p.jw.bless--;
      const ok = R() * 100 < r.ch, from = it.up || 0; if (ok) { it.up = from + 1; it.fails = 0; } else { it.up = prot ? from : r.fail; it.fails = (it.fails || 0) + 1; }
      send(p, { t: 'upres', ok, name: D.itemTitle(it), up: it.up, kept: !ok && it.up === from }); send(p, { t: 'sfx', n: ok ? 'anvil' : 'nores' });
      if (ok) qProg(p, { k: 'up', up: it.up }); if (it.up >= 7 && ok) env.log(`YÜKSELTME ${p.name}: ${D.itemTitle(it)} (demirci)`); afterGear(p); break;
    }
    case 'life': { // Yaşam Mücevheri: ek seçenek +4
      const it = m.eq ? (okSlot(m.eq) ? p.eq[m.eq] : null) : at(p.inv, m.i); if (!it || it.slot === 'pet' || ['amulet', 'ring'].includes(it.slot)) return;
      if ((it.opt || 0) >= D.LIFE_MAX || (p.jw.life || 0) < 1) return; p.jw.life--; const ok = R() < .5; it.opt = ok ? (it.opt || 0) + 1 : 0;
      send(p, { t: 'upres', ok, name: D.itemTitle(it), life: 1, opt: it.opt }); send(p, { t: 'sfx', n: ok ? 'anvil' : 'nores' }); afterGear(p); break;
    }
    case 'chaos': { // Kaos Makinesi: +10~+15 ve kanat yapımı
      if (!z || !z.def.safe) return; const have = (o) => Object.entries(o).every(([k, n]) => k === 'gold' ? p.gold >= n : (p.jw[k] || 0) >= n), take = (o) => { for (const [k, n] of Object.entries(o)) { if (k === 'gold') p.gold -= n; else p.jw[k] -= n; } };
      if (m.op === 'up') {
        const it = m.eq ? (okSlot(m.eq) ? p.eq[m.eq] : null) : at(p.inv, m.i); if (!it || it.slot === 'pet') return; const r = D.upRule(it); if (!r || r.where !== 'chaos') return;
        const cost = { chaos: r.n, ...r.extra, gold: r.gold }; if (!have(cost)) { send(p, { t: 'msg', text: 'Malzemeler yetersiz', c: '#f88' }); return; } take(cost);
        const ok = R() * 100 < r.ch; it.up = ok ? (it.up || 0) + 1 : r.fail; send(p, { t: 'upres', ok, name: D.itemTitle(it), up: it.up, chaos: 1 }); send(p, { t: 'sfx', n: ok ? 'legend' : 'nores' });
        if (ok) { qProg(p, { k: 'up', up: it.up }); msgAll(`✨ ${p.name}: ${D.itemTitle(it)} başarıyla yükseltildi!`, '#ffd040'); } env.log(`KAOS ${p.name} ${ok ? 'BAŞARI' : 'başarısız'} ${D.itemTitle(it)}`); afterGear(p); break;
      }
      if (m.op === 'wing') {
        const tier = m.tier | 0, rc = D.WING_RECIPE[tier]; if (!rc) return; const src = at(p.inv, m.i); if (!src) return;
        if (rc.need === 'item4' && !((src.up || 0) >= 4 && ['weapon', 'helm', 'chest', 'gloves', 'boots'].includes(src.slot))) { send(p, { t: 'msg', text: '+4 veya üstü bir silah/zırh gerekli', c: '#f88' }); return; }
        if (rc.need === 'wing1' && !(src.slot === 'wings' && src.tier === 1)) { send(p, { t: 'msg', text: '1. seviye kanat gerekli', c: '#f88' }); return; }
        if (rc.need === 'wing2' && !(src.slot === 'wings' && src.tier === 2 && (src.up || 0) >= 9)) { send(p, { t: 'msg', text: '+9 veya üstü 2. seviye kanat gerekli', c: '#f88' }); return; }
        const cost = { chaos: rc.chaos, bless: rc.bless, soul: rc.soul, gold: rc.gold, ...(rc.creation ? { creation: rc.creation } : {}), ...(rc.life ? { life: rc.life } : {}) };
        if (!have(cost)) { send(p, { t: 'msg', text: 'Malzemeler yetersiz', c: '#f88' }); return; } take(cost); p.inv.splice(m.i, 1);
        const ch = Math.min(90, rc.ch + Math.min(20, (src.up || 0) * 2 + (src.exc ? 8 : 0)));
        if (R() * 100 < ch) { const opts = Object.keys(D.WINGS).filter(n => D.WINGS[n].tier === tier); const w = D.makeWing(opts[m.pick | 0] && R() < .5 ? opts[m.pick | 0] : D.pick(opts), p.lvl); p.inv.push(w);
          send(p, { t: 'upres', ok: true, name: w.name, wing: 1 }); send(p, { t: 'sfx', n: 'legend' }); msgAll(`🪽 ${p.name} ${w.name} yaptı!`, '#ffd040'); env.log(`KANAT ${p.name}: ${w.name}`); }
        else { send(p, { t: 'upres', ok: false, name: 'Kanat birleşimi', wing: 1 }); send(p, { t: 'sfx', n: 'nores' }); }
        sendInv(p); break;
      }
      break;
    }
    case 'stat': { const k = m.k, n = Math.max(1, Math.min(p.spts || 0, m.n | 0 || 1)); if (!Object.hasOwn(D.STAT_NAME, k) || !(p.spts > 0)) return; p.st[k] += n; p.spts -= n; afterGear(p); break; }
    case 'statreset': { if (!z || !z.def.safe) return; const cost = 2000 + p.lvl * 400; if (p.gold < cost) return; p.gold -= cost; const C = CLASSES[p.cls]; let n = 0; for (const k in C.st) n += p.st[k] - C.st[k]; p.st = { ...C.st }; p.spts += n; afterGear(p); break; }
    case 'reset': { // MU Sıfırlama: 150. seviyede 1'e dön, istatistikler kalır, kalıcı bonus
      if (!z || !z.def.safe || p.lvl < D.MAX_LVL) return; const cost = 1000000 * (1 + (p.resets || 0)); if (p.gold < cost) { send(p, { t: 'msg', text: `Sıfırlama için ${cost.toLocaleString('tr-TR')} altın gerekli`, c: '#f88' }); return; }
      p.gold -= cost; p.resets = (p.resets || 0) + 1; p.lvl = 1; p.xp = 0; p.spts += 50; msgAll(`🔁 ${p.name} ${p.resets}. Sıfırlamayı yaptı!`, '#ffd040'); env.log(`SIFIRLAMA ${p.name} R${p.resets}`); afterGear(p); fx(z, { k: 'lvl', id: p.id }); break;
    }
    case 'buypet': { if (!z || !z.def.safe) return; const P = Object.hasOwn(D.PETS, m.n) && D.PETS[m.n]; if (!P || !P.price || p.gold < P.price || p.inv.length >= D.BAG) return; p.gold -= P.price; p.inv.push(D.makePet(m.n)); send(p, { t: 'sfx', n: 'gold' }); sendInv(p); break; }
    case 'buypot': { if (!z || !z.def.safe) return; const cost = 400 * (p.mpot - 3) ** 2; if (p.mpot >= 8 || p.gold < cost) return; p.gold -= cost; p.mpot++; p.pot = p.mpot; send(p, { t: 'sfx', n: 'gold' }); sendInv(p); break; }
    case 'scene': { // v25 sahne seçimi: yalnız biten görevin sahnesi, bir kez
      const S = Object.hasOwn(D.SCENES, m.q) && D.SCENES[m.q], i = D.QUESTS.findIndex(x => x.t === m.q), c = m.c | 0; if (!S || !S.ch || i < 0 || i >= p.q.i || p.sc[m.q] != null || !S.ch[c]) return;
      p.sc[m.q] = c; recalc(p); sendInv(p); env.log(`SEÇİM ${p.name}: ${m.q} → ${S.ch[c].o}`); break; }
    case 'skillup': {
      const key = m.k, sk = Object.hasOwn(SKILLS, key) && SKILLS[key]; if (!sk || !CLASSES[p.cls].tree.includes(key) || p.pts <= 0) return;
      if (p.lvl < sk.unlock && !p.resets || (p.skills[key] || 0) >= (sk.key ? 1 : D.SKILL_MAX)) return;
      if (sk.key && CLASSES[p.cls].tree.some(k => k !== key && SKILLS[k].key && p.skills[k] > 0)) { send(p, { t: 'msg', text: 'Yalnızca bir anahtar pasif seçebilirsin (sıfırlayıp değiştirebilirsin)', c: '#f88' }); return; }
      p.skills[key] = (p.skills[key] || 0) + 1; p.pts--; if (sk.type === 'passive') afterGear(p); else sendInv(p); break;
    }
    case 'skform': { // v27 dönüşüm: becerinin oynanışı değişir (−1 = asıl hâli)
      const key = m.k, i = m.i | 0; if (!Object.hasOwn(D.FORMS, key) || !CLASSES[p.cls].tree.includes(key) || (p.skills[key] || 0) < D.FORM_RANK || i < -1 || i >= D.FORMS[key].length) return; if (i === 0 && D.FORMS[key][0].set?.ustaYol && !(p.yol && p.yol[key])) { send(p, { t: 'msg', text: 'Bu yol, gücü taşıyan boss yenilince açılır', c: '#f88' }); return; }
      if (p.combatT > 0 && !(z && z.def.safe)) { send(p, { t: 'msg', text: 'Dönüşüm savaş dışında değiştirilebilir', c: '#f88' }); return; }
      p.forms = p.forms || {}; if (i < 0) delete p.forms[key]; else p.forms[key] = i; if (p.v) delete p.v[key]; sendInv(p); break;
    }
    case 'seal': { // v27 Mühür Yuvası: çubukta yeri olmayan beceri pasif yaşar
      const key = m.k; if (key != null && (!Object.hasOwn(D.SEALS, key) || !CLASSES[p.cls].tree.includes(key) || !(p.skills[key] > 0)) || p.lvl < D.SEAL_LV) return;
      if (p.combatT > 0 && !(z && z.def.safe)) { send(p, { t: 'msg', text: 'Mühür savaş dışında değiştirilebilir', c: '#f88' }); return; }
      p.seal = key || null; p._sq = null; sendInv(p); break;
    }
    case 'skmod': { // güçlendirme seçimi (3. sıradan sonra; kasabada ya da savaş dışında ücretsiz değişir)
      const key = m.k, sk = Object.hasOwn(SKILLS, key) && SKILLS[key], i = m.i | 0; if (!sk || !CLASSES[p.cls].tree.includes(key) || (p.skills[key] || 0) < D.MOD_RANK || i < 0 || i > 3 || !D.skillMods(key)[i]) return;
      if (p.combatT > 0 && !(z && z.def.safe)) { send(p, { t: 'msg', text: 'Güçlendirme savaş dışında değiştirilebilir', c: '#f88' }); return; }
      p.mods = p.mods || {}; p.mods[key] = i; sendInv(p); break;
    }
    case 'k28ok': p.k28new = 0; return;
    case 'old28': { const o = p.old28; if (!o || !z || !z.def.safe) return send(p, { t: 'msg', text: 'Dizilişini yalnızca köyde değiştirebilirsin', c: '#f88' }); /* v28: eski ↔ yeni takım tek dokunuş; puan toplamı değişmez */ const T = CLASSES[p.cls].tree, sum = k => T.reduce((n, q) => n + (k[q] || 0), 0), tot = sum(p.skills) + p.pts, now = { skills: { ...p.skills }, bar: p.bar ? [...p.bar] : null, forms: { ...(p.forms || {}) }, pts: 0 }; if (sum(o.skills) > tot) return; for (const k of T) p.skills[k] = o.skills[k] || 0; p.pts = tot - sum(p.skills); p.bar = o.bar ? [...o.bar] : [...D.CLASSES[p.cls].skills]; p.forms = { ...o.forms }; p.old28 = now; p.seal = null; afterGear(p); break; }
    case 'skilldown': { if (p.combatT > 0 && !(z && z.def.safe)) return send(p, { t: 'msg', text: 'Puanı savaş dışında geri alabilirsin', c: '#f88' }); if (DZ.geri(p, m.k)) afterGear(p); break; }
    case 'diz': { // v29 kayıtlı dizilim: a = kaydet | yukle | sil. Yükleme yalnız kasabada (eşya deposu da orada)
      const i = m.i | 0; if (m.a === 'kaydet') { if (DZ.kaydet(p, i)) { send(p, { t: 'msg', text: `Dizilim ${i + 1} kaydedildi`, c: '#8f8' }); sendInv(p); } break; } if (m.a === 'sil') { if (DZ.sil(p, i)) sendInv(p); break; }
      if (m.a !== 'yukle' || p.trade) break; if (!z || !z.def.safe) return send(p, { t: 'msg', text: 'Dizilimi kasabada giyebilirsin', c: '#f88' }); const y = DZ.yukle(p, i); if (y < 0) break; afterGear(p); send(p, { t: 'msg', text: y ? `Dizilim ${i + 1} giyildi. ${y} eşya bulunamadı ya da gereksinimi karşılanmıyor` : `Dizilim ${i + 1} giyildi`, c: y ? '#fc8' : '#8f8', big: 1 }); break; }
    case 'respec': { let n = 0; const base = CLASSES[p.cls].skills; CLASSES[p.cls].tree.forEach(k => { const keep = k === base[0] || k === base[1] ? 1 : 0; n += (p.skills[k] || 0) - keep; p.skills[k] = keep; }); p.pts += n; p.bar = [...base]; afterGear(p); break; }
    case 'setbar': { // beceri çubuğuna aktif beceri ata (sol tık: yalnızca temel saldırılar)
      const sl = m.s | 0, key = m.k, sk = Object.hasOwn(SKILLS, key) && SKILLS[key]; if (sl < 0 || sl >= D.BAR_N || !sk || sk.type === 'passive' || !CLASSES[p.cls].tree.includes(key) || !(p.skills[key] > 0)) return;
      if (sl === 0 && !sk.basic) { send(p, { t: 'msg', text: 'Sol tık yalnızca temel saldırı olabilir', c: '#f88' }); return; }
      if (sl > 0 && sk.basic && !sk.cd && !sk.cost) { send(p, { t: 'msg', text: 'Temel saldırılar sol tığa atanır', c: '#f88' }); return; }
      p.bar = [...D.barOf(p, p.cls)]; const old = p.bar.indexOf(key); if (old >= 0) p.bar[old] = p.bar[sl]; p.bar[sl] = key; sendInv(p); break;
    }
    case 'vendor': if (z && trade(p)) { if (!p.vendor) p.vendor = Array.from({ length: 8 }, () => D.genItem(p.lvl, R() < .25 ? 2 : 1, null, p.cls)); sendInv(p); } break;
    case 'portal': {
      if (m.zone === 'raid') { if (p.lvl < ZONES.raid.req) { send(p, { t: 'msg', text: `Kanlı Kuyu için en az ${ZONES.raid.req}. seviye gerekli`, c: '#f88' }); return; } enterZone(p, dungeonKey(p, 'raid', 0)); p.ret = null; break; }
      const def = Object.hasOwn(ZONES, m.zone) && ZONES[m.zone]; if (!def || def.hidden || def.safe && m.zone !== 'town') return;
      if (def.type === 'dungeon') { const tier = Math.max(0, m.tier | 0); const max = (p.tiers[m.zone] ?? -1) + 1; if (tier > max) return; if (tier > 0 && p.lvl < def.req) { send(p, { t: 'msg', text: `Seviye ${def.req} gerekli`, c: '#ff6060' }); return; } enterZone(p, dungeonKey(p, m.zone, tier)); if (m.sigil && tier > 0 && (p.jw.sigil || 0) > 0 && p.zone && !p.zone.nm && p.zone.players.size === 1) applySigil(p); }
      else enterZone(p, m.zone);
      p.ret = null; break;
    }
    case 'tp': if (z && !z.def.safe && !p.dead) { p.ret = { key: z.key, x: p.x, y: p.y }; enterZone(p, 'town'); } break;
    case 'return': if (p.ret && zones.has(p.ret.key)) { const r = p.ret; p.ret = null; enterZone(p, r.key, r); } else { p.ret = null; } break;
    case 'use': {
      const pr = z && at(z.props, m.i); if (!pr || Math.hypot(pr.x - p.x, pr.y - p.y) > 4) return;
      if (pr.k === 'urn') { openUrn(z, p, pr); return; }
      if (pr.k === 'kazan') { tipKazan(MZ, z, p, pr); return; }
      if (pr.k === 'qobj') { const q = D.SIDEQ[pr.qi], st = q && wxOf(p).side[q.id]; if (!st || st.s !== 1) { send(p, { t: 'msg', text: pr.name, c: '#a89880' }); return; } (st.u ||= []); if (st.u.includes(pr.i)) return; st.u.push(pr.i); fx(z, { k: 'dig', x: pr.x, y: pr.y }); send(p, { t: 'msg', text: `${pr.name}: ${Math.min(q.obj.n, (st.p || 0) + 1)}/${q.obj.n}`, c: '#cdb' }); sideProg(p, 'use', q.r, q.id); return; }
      if ((pr.tc || pr.s === 'maiden') && z.def.type === 'wilds' && !z.opened.has(pr.i) && tideUse(z, p, pr)) return;
      if (pr.k === 'chest' && !z.opened.has(pr.i)) {
        z.opened.add(pr.i); fx(z, { k: 'chest', i: pr.i, x: pr.x, y: pr.y });
        for (const q of z.players) if (dist(q, pr) < 30) {
          const lv = zoneLevel(z), n = pr.ev ? 3 : 1 + (R() < .5 ? 1 : 0);
          addDrop(z, q, { kind: 'gold', amt: Math.round((20 + lv * 8) * (1 + q.stats.goldFind / 100) * (pr.ev ? 3 : 1)), x: pr.x + D.rnd(-1.5, 1.5), y: pr.y + 1.5 });
          for (let i = 0; i < n; i++) addDrop(z, q, { kind: 'item', item: D.genItem(lv, Math.max(pr.ev ? 2 : 1, D.rollRarity(q.stats.magicFind + (pr.ev ? 150 : 50), z.tier)), null, q.cls), x: pr.x + D.rnd(-2, 2), y: pr.y + D.rnd(.8, 2.2) });
          if (pr.ev && R() < .6) addDrop(z, q, { kind: 'jewel', j: 'rift', x: pr.x + D.rnd(-1, 1), y: pr.y + 2 });
        }
      } else if (pr.k === 'shrine' && !z.opened.has(pr.i) && Object.hasOwn(D.SHRINES, pr.s)) { const S = D.SHRINES[pr.s]; z.opened.add(pr.i); fx(z, { k: 'shrine', i: pr.i, x: pr.x, y: pr.y, c: S.c });
        for (const q of z.players) if (!q.dead && dist(q, pr) < 30) { addBuff(q, { id: 'shrine', dur: 60, ...S.b }); recalc(q); send(q, { t: 'msg', text: `✨ ${S.n}: ${D.bonusText(S.b.moveSpeed ? { msPct: S.b.moveSpeed, asPct: S.b.atkSpd } : S.b)} (60 sn)`, c: S.c, big: 1 }); }
      } else if (pr.k === 'note' && Number.isInteger(pr.n) && D.LORE[pr.n]) { const w = wxOf(p); if (!w.notes.includes(pr.n)) { w.notes.push(pr.n); giveXp(p, D.xpFor(p.lvl) * .02); sendInv(p); } send(p, { t: 'lore', n: pr.n, have: w.notes.length });
      } else if (pr.k === 'cave' && z.def.type === 'wilds') { enterZone(p, dungeonKey(p, 'cave', 0)); send(p, { t: 'msg', text: '🕳 Gizli bir mağaraya indin!', c: '#ffd080', big: 1 });
      } else if (pr.k === 'stairs' && z.def.type === 'dungeon' && z.floor < D.FLOORS - 1) { enterZone(p, `${z.zid}:${z.tier}:${z.floor + 1}:${z.key.split(':')[3] || instOf(p)}`); send(p, { t: 'msg', text: `⬇ ${z.def.name} — Kat ${z.floor + 2}`, c: '#ffd080', big: 1 });
      } else if (pr.k === 'portal' || pr.k === 'exitportal') { p.ret = null; enterZone(p, 'town'); }
      else if (pr.k === 'bcportal' && BCS.state === 'open') { if (p.lvl < D.BC.minLvl && !p.resets) { send(p, { t: 'msg', text: `Kan Kalesi için en az ${D.BC.minLvl}. seviye gerekli`, c: '#f88' }); return; } enterZone(p, 'bc'); send(p, { t: 'msg', text: `🏰 Kan Kalesi ${Math.ceil(BCS.t)} sn sonra başlıyor!`, c: '#ff4060', big: 1 }); }
      else if (pr.k === 'bcstatue' && BCS.state === 'run' && z === BCS.z && BCS.phase === 3) bcWin(p);
      else if (pr.k === 'evportal' && DS.state === 'open') { if (p.lvl < 8 && !p.resets) { send(p, { t: 'msg', text: 'Şeytan Meydanı için en az 8. seviye gerekli', c: '#f88' }); return; } enterZone(p, 'ds'); send(p, { t: 'msg', text: `Şeytan Meydanı ${Math.ceil(DS.t)} sn sonra başlıyor!`, c: '#ff6040', big: 1 }); }
      break;
    }
    case 'rgate': { const r = m.r | 0, w = wxOf(p); if (!z || z.def.type !== 'wilds' || !w.disc[r]) return; const g = z.props.find(o => o.k === 'waypoint' && o.rg === r); if (!g) return;
      p.x = g.x; p.y = g.y + 2; send(p, { t: 'tele', x: p.x, y: p.y }); send(p, { t: 'msg', text: '🌀 ' + D.REGIONS[r].n, c: '#9cf' }); break; }
    case 'sacc': case 'schoose': { const q = D.SIDEQ[m.q | 0]; if (!q || !z) return; const rt = D.sideRoot(m.q | 0), npc = z.props.find(o => o.sq === rt); if (!npc || dist(p, npc) > 7) return; const w = wxOf(p), st = w.side[q.id];
      if (m.t === 'sacc') { if (st) return; if (q.after && !(w.side[q.after] && w.side[q.after].s === 3)) return; w.side[q.id] = { s: 1, p: 0 }; send(p, { t: 'msg', text: `📜 Yan görev: ${q.t}`, c: '#ffd080', big: 1 }); sendInv(p); break; }
      if (!st || st.s !== 2 || (m.c !== 'a' && m.c !== 'b')) return; const C = q[m.c]; st.s = 3; st.c = m.c; addRep(p, C.rep);
      const lv = p.lvl, at = { x: p.x + D.rnd(-1, 1), y: p.y + 1.5 };
      if (C.rw === 'gold') { const v = Math.round((300 + lv * 120) * (1 + p.stats.goldFind / 100)); p.gold += v; send(p, { t: 'gold', v }); }
      else if (C.rw === 'item') addDrop(z, p, { kind: 'item', item: D.genItem(lv + 2, 3, null, p.cls, 0, null, D.barOf(p, p.cls)), ...at });
      else if (C.rw === 'lgem') addDrop(z, p, { kind: 'lgem', g: D.pick(Object.keys(D.LGEMS)), ...at });
      else addDrop(z, p, { kind: 'comp', c: D.pick(Object.keys(D.COMPS)), ...at });
      giveXp(p, D.xpFor(lv) * .12); send(p, { t: 'sdone', q: m.q | 0, en: C.en }); env.log(`YAN GÖREV ${p.name}: ${q.t} → ${C.t}`); sendInv(p); break; }
    case 'bty': { const r = m.r | 0, i = m.i | 0, b = btySt(p); if (!z || !z.vil || !z.vil[r] || i < 0 || i > 4 || dist(p, z.vil[r]) > 16) return; if (m.x) { if (b.a) { b.a = null; b.p = 0; sendInv(p); } return; }
      const a = btyGet(r, i, b.d); if (b.a || b.ok.includes(a.id)) return; b.a = a; b.p = 0; send(p, { t: 'msg', text: `Sözleşme alındı: ${a.t}`, c: '#c9975a' }); btyTick(z, p); sendInv(p); break; }
    case 'clog': { const n = Date.now(); if (n - (p.clogT || 0) < 10000) return; p.clogT = n; DN.istemci(z, String(m.s || '')); env.log(`İSTEMCİ ${p.name}: ${String(m.s || '').replace(/[\r\n]/g, ' ').slice(0, 400)}`); break; } // v14.1 takılma/FPS teşhisi telefondaki günlüğe
    case 'chat': {
      const txt = String(m.text || '').trim().slice(0, 160); if (!txt) return; const ch = m.ch || 'g';
      const now = Date.now(); p.chatT = (p.chatT || []).filter(t => now - t < 4000); if (p.chatT.length >= 5) { send(p, { t: 'msg', text: 'Çok hızlı yazıyorsun, biraz bekle', c: '#f88' }); return; } p.chatT.push(now);
      if (ch === 'c') { const cl = p.clan && CL.clans[p.clan]; if (!cl) { send(p, { t: 'msg', text: 'Bir klanda değilsin', c: '#f88' }); return; } for (const q of players.values()) if (q.clan === p.clan) send(q, { t: 'chat', from: p.name, text: txt, ch: 'c' }); return; }
      if (ch === 'p') { const pt = parties.get(p.party); if (!pt) { send(p, { t: 'msg', text: 'Bir partide değilsin', c: '#f88' }); return; } for (const id of pt.members) { const q = players.get(id); if (q) send(q, { t: 'chat', from: p.name, text: txt, ch: 'p' }); } }
      else if (ch === 'w') { const q = [...players.values()].find(q => q.name.toLowerCase() === String(m.to || '').toLowerCase()); if (!q) { send(p, { t: 'msg', text: 'Oyuncu çevrimiçi değil', c: '#f88' }); return; } send(q, { t: 'chat', from: p.name, text: txt, ch: 'w' }); send(p, { t: 'chat', from: '→ ' + q.name, text: txt, ch: 'w' }); }
      else for (const q of players.values()) send(q, { t: 'chat', from: p.name, text: txt, ch: 'g' });
      env.log(`SOHBET [${ch === 'p' ? 'parti' : ch === 'w' ? 'fısıltı→' + m.to : 'genel'}] ${p.name}: ${txt}`); break;
    }
    case 'pinv': {
      const q = [...players.values()].find(q => q.name.toLowerCase() === String(m.name || '').toLowerCase()); if (!q || q === p) return;
      const pt = parties.get(p.party); if (pt && pt.leader !== p.id) { send(p, { t: 'msg', text: 'Sadece parti lideri davet edebilir', c: '#f88' }); return; }
      if (pt && pt.members.size >= 4) { send(p, { t: 'msg', text: 'Parti dolu (en fazla 4)', c: '#f88' }); return; }
      if (q.party) { send(p, { t: 'msg', text: q.name + ' başka bir partide', c: '#f88' }); return; }
      q.invFrom = p.id; send(q, { t: 'pinvite', from: p.name }); send(p, { t: 'msg', text: q.name + ' partiye davet edildi', c: '#8f8' }); break;
    }
    case 'pacc': {
      const l = players.get(p.invFrom); p.invFrom = null; if (!l || p.party) return;
      let pt = parties.get(l.party); if (!pt) { pt = { id: EID++, leader: l.id, members: new Set([l.id]) }; parties.set(pt.id, pt); l.party = pt.id; }
      if (pt.members.size >= 4) return; pt.members.add(p.id); p.party = pt.id; partyMsg(pt, `${p.name} partiye katıldı`); env.log(`PARTİ ${p.name} → ${l.name} partisi`); partySync(pt); break;
    }
    case 'dbg_rift': if (env.debug && z && z.rift) { z.rift.prog = z.rift.need - 1; const mm = [...z.mons.values()].find(x => !x.riftG); if (mm) killMon(z, mm, p); if (m.win) { const g = z.mons.get(z.rift.guard); if (g) killMon(z, g, p); } } break;
    case 'dbg_kill': if (env.debug && z) { let n = m.n || 99; for (const mm of [...z.mons.values()].sort((a, b) => dist(a, p) - dist(b, p))) { if (n-- <= 0) break; killMon(z, mm, p); } } break;
    case 'dbg_zone': if (env.debug && typeof m.key === 'string') enterZone(p, m.key); break; // belirli kata git (ör. d6:0:2)
    case 'dbg_tp': if (env.debug && z) { const L = [...z.mons.values()].filter(q => q.alive), b = m.boss && L.find(q => q.def.boss), sc = m.boss && !b && !L.length && (z.scenes || []).map(q => ({ x: (q.cx ?? q.x), y: (q.cy ?? q.y) })).filter(q => isFinite(q.x + q.y)), s = sc && sc[(z._dbs = (z._dbs || 0) + 1) % (sc.length || 1)], h = b || (m.boss && L.length ? L[Math.random() * L.length | 0] : null), X = h ? h.x + (b ? 4.5 : 1.5) : s ? s.x : +m.x, Y = h ? h.y + (b ? 3.5 : 0) : s ? s.y : +m.y; if (!isFinite(X + Y)) break; p.x = X; p.y = Y; /* boss yoksa canavara, o da yoksa sıradaki sahneye */ send(p, { t: 'tele', x: p.x, y: p.y }); } break;
    case 'dbg_item': if (env.debug) { const it = D.genItem(m.lvl || p.lvl, m.r ?? 3, m.slot, p.cls, .5, m.bu); if (m.k) it.k = m.k; if (m.base) it.base = m.base; if (m.eq) { const k = it.slot === 'ring' ? 'ring1' : it.slot; p.eq[k] = it; } else p.inv.push(it); recalc(p); sendInv(p); } break;
    case 'dbg_kit': if (env.debug) { p.lvl = Math.max(1, Math.min(D.MAX_LVL, m.lvl | 0)); const K = D.KIT28[p.cls]; for (const k of K) p.skills[k] = 1 + Math.min(4, p.lvl / 8 | 0); p.bar = [...K, '', '', '']; for (const s of ['weapon', 'helm', 'chest', 'gloves', 'boots', 'amulet']) p.eq[s] = D.genItem(p.lvl, 2, s, p.cls, .4, null, K); recalc(p); p.hp = p.stats.maxHp; sendInv(p); } break; // denetim botu: seviyesine uygun donanım
    case 'dbg_god': if (env.debug) p.god = !p.god; break;
    case 'dbg_lvl': if (env.debug) { p.lvl = Math.max(1, Math.min(D.MAX_LVL, m.lvl | 0)); recalc(p); sendInv(p); } break;
    case 'dbg_move': if (env.debug && z) { const b = [...z.mons.values()].find(q => q.alive && MOVES[q.type]), v = b && MOVES[b.type][m.i | 0]; if (v) { b.sigT = 9; castMove(MV, z, b, v, 1); } } break; // v25: hamle denemesi
    case 'dbg_cast': if (env.debug && z && Object.hasOwn(SKILLS, m.k) && CLASSES[p.cls].tree.includes(m.k)) { p.skills[m.k] = Math.max(5, p.skills[m.k] || 0); if (m.f != null) (p.forms = p.forms || {})[m.k] = m.f | 0; p.bar = [...D.barOf(p, p.cls)]; p.bar[1] = m.k; p.cds = {}; p.chg = {}; p.lockT = 0; p.res = p.stats.maxRes; castSkill(p, 1, +m.x, +m.y); } break; // v20 görsel inceleme: herhangi bir beceriyi dene
    case 'dbg_event': if (env.debug && z && z.key === 'wilds') { z.event = { type: ['curse', 'goblin', 'hero', 'ritual', 'wboss'].includes(m.ty) ? m.ty : 'curse', x: p.x + 3, y: p.y, state: 'wait', t: 60, wave: 0, kills: 0, boss: !!m.boss }; } break;
    case 'dbg_spawn': if (env.debug && z && !z.def.safe) { const t = m.type; if (t && MONSTERS[t]) spawnMon(z, t, p.x + (m.dx ?? 4), p.y + (m.dy ?? 2), p.lvl, m.elite | 0, m.elite ? ['fast'] : []); else spawnPack(z, p.x + 5, p.y + 3, zoneLevel(z)); } break;
    case 'tr_req': {
      const q = [...players.values()].find(q => q.name.toLowerCase() === String(m.name || '').toLowerCase());
      if (!q || q === p) return; if (p.trade || q.trade) { send(p, { t: 'msg', text: (q.trade ? q.name + ' şu an başka bir takasta' : 'Önce mevcut takası bitir'), c: '#f88' }); return; }
      q.trInv = p.id; send(q, { t: 'tr_invite', from: p.name }); send(p, { t: 'msg', text: q.name + ' adlı oyuncuya takas teklifi gönderildi', c: '#8f8' }); break;
    }
    case 'tr_acc': {
      const a = players.get(p.trInv); p.trInv = null; if (!a || a.trade || p.trade) return;
      const tr = { a: a.id, b: p.id, off: { [a.id]: { items: [], gold: 0 }, [p.id]: { items: [], gold: 0 } }, lock: {}, conf: {} };
      a.trade = p.trade = tr; env.log(`TAKAS başladı: ${a.name} ↔ ${p.name}`); trSync(tr); break;
    }
    case 'tr_dec': { const a = players.get(p.trInv); p.trInv = null; if (a) send(a, { t: 'msg', text: p.name + ' takası reddetti', c: '#f88' }); break; }
    case 'tr_set': {
      const tr = p.trade; if (!tr) return;
      const ids = Array.isArray(m.items) ? m.items.slice(0, 12) : [], items = ids.map(id => p.inv.find(it => it.id === id)).filter(Boolean);
      const gold = Math.max(0, Math.min(p.gold, Math.floor(+m.gold || 0))); const jw = {}; for (const j in D.JEWELS) { const n = Math.max(0, Math.min(p.jw[j] || 0, Math.floor(+(m.jw && m.jw[j]) || 0))); if (n) jw[j] = n; }
      tr.off[p.id] = { items: [...new Set(items)], gold, jw }; tr.lock = {}; tr.conf = {}; trSync(tr); break;
    }
    case 'tr_lock': { const tr = p.trade; if (!tr) return; tr.lock[p.id] = !tr.lock[p.id]; tr.conf = {}; trSync(tr); break; }
    case 'tr_conf': {
      const tr = p.trade; if (!tr || !tr.lock[tr.a] || !tr.lock[tr.b]) return; tr.conf[p.id] = true;
      if (tr.conf[tr.a] && tr.conf[tr.b]) trExec(tr); else trSync(tr); break;
    }
    case 'tr_cancel': trCancel(p, 'Takas iptal edildi'); break;
    case 'autosell': p.autoSell = Math.max(-1, Math.min(2, m.r | 0)); p.dirty = true; sendInv(p); break;
    case 'setlook': p.look = cleanLook(m.look); p.dirty = true; send(p, { t: 'msg', text: 'Görünüm güncellendi', c: '#8f8' }); break;
    case 'lrclaim': loginClaim(p); return;
    case 'duel': { const q = [...players.values()].find(x => x.name.toLowerCase() === String(m.to || '').toLowerCase()); if (!q || q === p) return send(p, { t: 'msg', text: 'Oyuncu çevrimiçi değil', c: '#f88' });
      if (!z || !z.def.safe || !q.zone || !q.zone.def.safe) return send(p, { t: 'msg', text: 'Düello için ikiniz de kasabada olmalısınız', c: '#f88' }); if (p.lvl < D.PVP.duelLvl || q.lvl < D.PVP.duelLvl) return send(p, { t: 'msg', text: `Düello için en az ${D.PVP.duelLvl}. seviye`, c: '#f88' });
      q.duelInv = p.id; send(q, { t: 'duelinv', from: p.name }); send(p, { t: 'msg', text: `${q.name} düelloya davet edildi`, c: '#ffcc66' }); return; }
    case 'duel_ok': { const q = players.get(p.duelInv); p.duelInv = null; if (!q || !q.zone || !q.zone.def.safe || !z || !z.def.safe) return; const key = `pvp:0:0:${EID++}`;
      enterZone(q, key); enterZone(p, key); const dz = zones.get(key); dz.duel = { a: q.id, b: p.id }; q.x = dz.spawn.x - 5; q.y = dz.spawn.y; p.x = dz.spawn.x + 5; p.y = dz.spawn.y; for (const x of [p, q]) { x.hp = x.stats.maxHp; x.res = x.stats.maxRes; }
      msgZone(dz, `⚔ Düello başladı: ${q.name} — ${p.name}! İlk düşen kaybeder.`, '#ff6040'); env.log(`DÜELLO ${q.name} — ${p.name}`); return; }
    case 'arena': if (!z || !z.def.safe) return send(p, { t: 'msg', text: 'Arenaya kasabadan girilir', c: '#f88' }); if (m.eq) { enterZone(p, 'equal'); send(p, { t: 'msg', text: '⚖ Eşitler Meydanı: ekipman sayılmaz, yalnız beceri ve ustalık. Çıkmak için T.', c: '#a0d0ff', big: 1 }); return; } enterZone(p, 'arena'); send(p, { t: 'msg', text: '⚔ Kan Arenası: herkes herkese karşı (parti dostları hariç). Çıkmak için kasabaya dön (T).', c: '#ff6040', big: 1 }); return;
    case 'cl_create': { const n = String(m.name || '').trim(), k = n.toLowerCase(); if (p.clan) return send(p, { t: 'msg', text: 'Zaten bir klandasın', c: '#f88' });
      if (!D.clanNameOk(n)) return send(p, { t: 'msg', text: 'Klan adı 3-16 harf/rakam olmalı', c: '#f88' }); if (CL.clans[k]) return send(p, { t: 'msg', text: 'Bu klan adı alınmış', c: '#f88' });
      if (p.lvl < D.CLAN.minLvl && !p.resets) return send(p, { t: 'msg', text: `Klan kurmak için en az ${D.CLAN.minLvl}. seviye gerekli`, c: '#f88' }); if (p.gold < D.CLAN.cost) return send(p, { t: 'msg', text: `Klan kurmak ${D.CLAN.cost.toLocaleString('tr-TR')} altın`, c: '#f88' });
      p.gold -= D.CLAN.cost; CL.clans[k] = { name: n, lead: p.name, members: [p.name], xp: 0, created: Date.now() }; p.clan = k; clanDirty(); msgAll(`🏰 ${p.name} «${n}» klanını kurdu!`, '#ffcc66'); env.log(`KLAN KURULDU ${n} (${p.name})`); sendInv(p); return; }
    case 'cl_invite': { const cl = p.clan && CL.clans[p.clan]; if (!cl || cl.lead !== p.name) return send(p, { t: 'msg', text: 'Yalnız klan lideri davet eder', c: '#f88' });
      const q = [...players.values()].find(x => x.name.toLowerCase() === String(m.to || '').toLowerCase()); if (!q) return send(p, { t: 'msg', text: 'Oyuncu çevrimiçi değil', c: '#f88' }); if (q.clan) return send(p, { t: 'msg', text: `${q.name} zaten bir klanda`, c: '#f88' });
      if (cl.members.length >= D.CLAN.max) return send(p, { t: 'msg', text: 'Klan dolu', c: '#f88' }); q.clInv = p.clan; send(q, { t: 'clinv', from: p.name, clan: cl.name }); send(p, { t: 'msg', text: `${q.name} davet edildi`, c: '#8f8' }); return; }
    case 'cl_accept': { const cl = p.clInv && CL.clans[p.clInv]; if (!cl || p.clan) return; if (cl.members.length >= D.CLAN.max) return send(p, { t: 'msg', text: 'Klan dolu', c: '#f88' });
      cl.members.push(p.name); p.clan = p.clInv; p.clInv = null; clanDirty(); clanMsg(p.clan, `🏰 ${p.name} klana katıldı!`); sendInv(p); return; }
    case 'cl_leave': { const cl = p.clan && CL.clans[p.clan]; if (!cl) return; const k = p.clan; cl.members = cl.members.filter(n => n !== p.name); p.clan = null;
      if (!cl.members.length) { delete CL.clans[k]; msgAll(`🏰 «${cl.name}» klanı dağıldı.`, '#aaa'); } else { if (cl.lead === p.name) cl.lead = cl.members[0]; clanMsg(k, `${p.name} klandan ayrıldı. Lider: ${cl.lead}`); }
      clanDirty(); sendInv(p); return; }
    case 'cl_kick': { const cl = p.clan && CL.clans[p.clan]; const n = String(m.name || ''); if (!cl || cl.lead !== p.name || n === p.name || !cl.members.includes(n)) return;
      cl.members = cl.members.filter(x => x !== n); const q = [...players.values()].find(x => x.name === n); if (q) { q.clan = null; sendInv(q); } clanDirty(); clanMsg(p.clan, `${n} klandan çıkarıldı.`); return; }
    case 'rank': { const n = Date.now(); if (n - (p.rankT || 0) < 2000) return; p.rankT = n; send(p, { t: 'rank', cats: rankList() }); return; }
    case 'settitle': { const id = m.id == null ? null : String(m.id); if (id && !(p.ach && p.ach[id])) return; p.title = id; sendInv(p); send(p, { t: 'msg', text: id ? `Unvanın: «${D.ACH.find(a => a.id === id).title}»` : 'Unvan kaldırıldı', c: '#ffcc33' }); return; }
    case 'plist': send(p, { t: 'plist', list: [...players.values()].map(q => ({ name: q.name, title: q.title ? (D.ACH.find(x => x.id === q.title) || {}).title || '' : '', lvl: q.lvl, cls: q.cls, zone: q.zone ? q.zone.def.name : '', party: !!q.party, me: q === p })) }); break;
    case 'pdec': { const l = players.get(p.invFrom); p.invFrom = null; if (l) send(l, { t: 'msg', text: p.name + ' daveti reddetti', c: '#f88' }); break; }
    case 'pleave': leaveParty(p); break;
    case 'pkick': { const pt = parties.get(p.party); if (!pt || pt.leader !== p.id) return; const q = [...players.values()].find(q => q.name === m.name && q.party === pt.id); if (q && q !== p) { send(q, { t: 'msg', text: 'Partiden çıkarıldın', c: '#f88' }); leaveParty(q); } break; }
    case 'ptp': {
      const pt = parties.get(p.party), q = [...players.values()].find(q => q.name === m.name); if (!pt || !q || q.party !== pt.id || !q.zone || q.zone.def.safe || q === p || p.dead) return;
      if (q.zone.def.type === 'dungeon' && q.zone.tier > 0 && p.lvl < q.zone.def.req) { send(p, { t: 'msg', text: `Seviye ${q.zone.def.req} gerekli`, c: '#f88' }); return; }
      p.ret = null; enterZone(p, q.zone.key, { x: q.x + 1, y: q.y + 1 }); break;
    }
  }
}
function afterGear(p) { if (p.trade) { p.trade.lock = {}; p.trade.conf = {}; trSync(p.trade); } const r = p.hp / p.stats.maxHp; recalc(p); p.hp = Math.max(1, p.stats.maxHp * r); p.res = Math.min(p.res, p.stats.maxRes); send(p, { t: 'sfx', n: 'equip' }); sendInv(p); }
function sendInv(p) { p.dirty = true; send(p, { t: 'inv', diz: DZ.ozet(p), k28new: p.k28new ? 1 : 0, old28: p.old28 ? 1 : 0, adapt: p.adapt || 1, clan: p.clan ? clanInfo(p.clan) : null, ach: p.ach || {}, lr: p.lr || null, title: p.title || null, pb: p.pb || [], gs: p.gs || {}, gl: p.gl || null, pbPts: D.pbPts(p), tide: p.tide || null, wkRaid: p.wkRaid || 0, wx: wxOf(p), mods: p.mods || {}, forms: p.forms || {}, yol: p.yol || {}, seal: p.seal || null, mst: p.mst || {}, sc: p.sc || {}, autoSell: p.autoSell ?? -1, bar: D.barOf(p, p.cls), st: p.st, spts: p.spts, jw: p.jw, cp: p.cp, fate: p.fate || {}, dev: p.dev, devPts: D.devPts(p), lg: p.lg, lgs: p.lgs, stash: p.zone && p.zone.def.safe ? p.stash : undefined, resets: p.resets || 0, look: p.look, inv: p.inv, eq: p.eq, gold: p.gold, stats: p.stats, skills: p.skills, pts: p.pts, lvl: p.lvl, para: p.para || 0, tiers: p.tiers, q: p.q, qb: p.qb && p.qb.list, riftMax: p.riftMax || 0, prift: !!(p.party && parties.get(p.party)?.rift && zones.has(parties.get(p.party).rift)), vendor: p.vendor, mpot: p.mpot, xp: p.xp, xpn: D.xpFor(p.lvl) }); }

const conns = new Map(), fails = new Map();
function open(conn) { conns.set(conn, null); }
function message(conn, raw) {
  let m; try { m = JSON.parse(raw); } catch { return; }
  if (!m || typeof m !== 'object' || typeof m.t !== 'string') return; // "null" ya da {t:5} sunucuyu düşürmesin
  let p = conns.get(conn);
  if (!p) {
    if (m.t === 'list') { let files = []; const ad = env.admin && env.admin(), ap = ad && ad.name && loadPlayer(ad.name); if (!(ap && ap.srvDvc && m.dvc === ap.srvDvc)) { env.send(conn, JSON.stringify({ t: 'list', chars: [], online: [] })); return; } /* v17.2: kayıtlı kahraman listesi yalnız sunucu cihazında */ try { files = env.list().map(s => { try { const o = JSON.parse(s); if (!o.name || !o.cls) return null; return { name: o.name, cls: o.cls, race: o.race, lvl: o.lvl, para: o.para || 0 }; } catch { return null; } }).filter(Boolean); } catch { } env.send(conn, JSON.stringify({ t: 'list', chars: files, online: [...players.values()].map(q => q.name) })); return; }
    if (m.t !== 'join') return;
    const name = saneName(m.name), pass = String(m.pass || '');
    if (pass.length < 4) { env.send(conn, JSON.stringify({ t: 'loginfail', text: 'Şifre en az 4 karakter olmalı' })); return; }
    const fk = name.toLowerCase(), fl = fails.get(fk);
    if (fl && fl.until > Date.now()) { env.send(conn, JSON.stringify({ t: 'loginfail', text: `Çok fazla hatalı deneme. ${Math.ceil((fl.until - Date.now()) / 1000)} sn bekleyin.` })); return; }
    const bad = () => { const f = fails.get(fk) || { n: 0, until: 0 }; f.n++; if (f.n >= 5) { f.n = 0; f.until = Date.now() + 30000; } fails.set(fk, f); };
    const h = passHash(name, pass), adm = env.admin && env.admin();
    const isAdmin = !!adm && !!adm.name && adm.name.toLowerCase() === name.toLowerCase();
    let data = loadPlayer(name);
    // v18 cihaz bağı: her kahraman ilk girdiği cihaza bağlanır; başka cihaz giremez. Sunucu cihazı (yöneticinin sunucunun kendisinden kaydettiği cihaz) her hesaba girebilir.
    const okD = v => typeof v === 'string' && /^[0-9a-f]{16,64}$/.test(v) ? v : null, dvc = okD(m.dvc), dvc0 = okD(m.dvc0), admData = isAdmin ? data : adm && adm.name ? loadPlayer(adm.name) : null;
    const srvDvc = admData && admData.srvDvc, onSrv = !!dvc && dvc === srvDvc;
    if (data && data.dvcV !== 2) { data.dvc = null; data.dvcV = 2; } // v17.2 tek seferlik: adres değişince kilitlenen hesaplar açılır, yeni (kalıcı) uygulama kimliğine bağlanır
    if (data && data.dvc && dvc0 && data.dvc === dvc0 && dvc) data.dvc = dvc; // v17.2: tarayıcı kimliğinden uygulama kimliğine geçiş
    // v18.0.3: cihaz bağı yok — doğru ad+şifre her cihazdan girer (yönetici yetkisi yine yalnız sunucu cihazında); data.dvc son cihaz
    if (isAdmin) { if (h !== adm.hash) { bad(); env.log(`GİRİŞ HATASI (yönetici) ${name}`); env.send(conn, JSON.stringify({ t: 'loginfail', text: 'Kullanıcı adı veya şifre hatalı' })); return; } }
    else if (data && data.pass && data.pass !== h) { bad(); env.log(`GİRİŞ HATASI ${name}`); env.send(conn, JSON.stringify({ t: 'loginfail', text: 'Kullanıcı adı veya şifre hatalı' })); return; }
    if (!data) { if (!Object.hasOwn(CLASSES, m.cls) || !Object.hasOwn(RACES, m.race)) { env.send(conn, JSON.stringify({ t: 'loginfail', text: 'Bu isimde kahraman yok. Irk ve sınıf seçip "Yeni Kahraman" deyin.', nochar: 1 })); return; } data = newChar(name, m.cls, m.race); data.created = Date.now(); data.dvcV = 2; data.look = cleanLook(m.look); }
    if (D.KIT28[data.cls] && data.k28 !== 1) kit28Move(data); if (D.KIT28[data.cls] && !data.yol) data.yol = D.yolGoc(D.KIT28, D.ZONES, data); // v28: eski kahraman da yeni takımla başlar
    data.pass = h; data.pw = pass; data.logins = (data.logins || 0) + 1;
    let admOk = isAdmin;
    if (isAdmin && dvc0 && data.srvDvc === dvc0 && dvc) data.srvDvc = dvc; // sunucu telefonu da uygulama kimliğine geçer
    if (isAdmin) { if (!srvDvc && dvc && m.host) { data.srvDvc = dvc; env.log(`SUNUCU CİHAZI kaydedildi (${name})`); } admOk = !!dvc && dvc === (data.srvDvc || srvDvc); }
    if (dvc) data.dvc = dvc; // son girilen cihaz
    let kicked = 0; for (const q of players.values()) if (q.name.toLowerCase() === name.toLowerCase()) { send(q, { t: 'kick', text: 'Bu hesapla başka bir cihazdan girildi' }); const c = q.conn; close(c); env.close(c); kicked = 1; }
    if (kicked) { const fresh = loadPlayer(name); if (fresh) data = { ...fresh, pass: h, pw: pass, logins: data.logins }; } // eski oturum kaydedildi: en güncel hâli yükle (eşya çoğaltma olmasın)
    p = { ...data, id: EID++, conn, admin: admOk, x: 0, y: 0, face: 0, hp: 1, res: 0, cds: {}, buffs: [], atkT: 0, lockT: 0, invuln: 0, combatT: 0, slowT: 0, pot: data.mpot, lgT: {}, lgShield: 0, ug: 0, ultT: 0, chg: {}, chgT: {}, dead: false, moveMul: 1, tiers: data.tiers || {} };
    // v4 göç: MU istatistikleri, mücevher cüzdanı, sıfırlama sayısı
    if (!p.st) { p.st = { ...CLASSES[p.cls].st }; p.spts = (p.lvl - 1) * D.STAT_PER_LVL; }
    p.wx = Object.assign({ disc: [], notes: [], camps: [], side: {}, rep: {} }, p.wx && typeof p.wx === 'object' ? p.wx : {}); p.jw = Object.assign(Object.fromEntries(Object.keys(D.JEWELS).map(k => [k, 0])), { rift: 1 }, p.jw || {}); /* tüm mücevherler 0'dan: takasta undefined+0 = NaN olmasın */ p.cp = p.cp || {}; p.mst = p.mst && typeof p.mst === 'object' ? p.mst : {}; p.sc = p.sc && typeof p.sc === 'object' ? p.sc : {}; p.dev = p.dev || {}; p.fate = p.fate && typeof p.fate === "object" ? p.fate : {}; p.stash = Array.isArray(p.stash) ? p.stash : []; p.lg = p.lg || {}; p.lgs = Array.isArray(p.lgs) ? p.lgs.filter(k => Object.hasOwn(D.LGEMS, k)).slice(0, D.LG_SLOTS) : []; p.resets = p.resets || 0; if (p.spts == null) p.spts = 0;
    recalc(p); p.hp = p.stats.maxHp; p.res = CLASSES[p.cls].resRegen < 0 ? 0 : p.stats.maxRes; qInit(p);
    players.set(p.id, p); conns.set(conn, p);
    send(p, { t: 'welcome', id: p.id, name: p.name, cls: p.cls, race: p.race, admin: p.admin, ver: env.version ? env.version() : D.VERSION });
    if (p.clan && !(CL.clans[p.clan] && CL.clans[p.clan].members.includes(p.name))) p.clan = null;
    loginBonus(p); sendInv(p); enterZone(p, 'town'); savePlayer(p);
    msgAll(`${p.name} (${CLASSES[p.cls].name}) kampa katıldı.`, '#a0d0ff');
    env.log(`+ ${p.name} bağlandı (${players.size} oyuncu)`);
    return;
  }
  if (m.t && m.t.startsWith('adm_')) { if (p.admin) try { adminMsg(p, m); } catch (e) { env.log('Yönetici hatası ' + e); } return; }
  try { onMessage(p, m); } catch (e) { env.log('Mesaj hatası ' + (e && e.stack || e)); }
}
function close(conn) {
  const p = conns.get(conn); conns.delete(conn); if (!p || !players.has(p.id)) return;
  trCancel(p, p.name + ' oyundan ayrıldı, takas iptal'); leaveParty(p); ganimetKurtar(p); savePlayer(p); players.delete(p.id); if (p.zone) p.zone.players.delete(p);
  msgAll(`${p.name} ayrıldı.`, '#888'); env.log(`- ${p.name} ayrıldı (${players.size} oyuncu)`);
}
const timers = [];
function later(sec, fn) { timers.push({ t: sec, fn }); }

let saveT = 0, partyT = 0, goldT = 480;
// ---------- Şeytan Meydanı (MU etkinliği): her 20 dk; 2 dk giriş, 4 dalga + lord, puana göre ödül ----------
const DS = { t: 360, state: 'idle', z: null, wave: 0, waveT: 0, score: new Map() };
function dsTick(dt) {
  DS.t -= dt; const ann = s => msgAll(s, '#ff6040');
  if (DS.state === 'idle') { if (DS.t <= 120 && !DS.warned) { DS.warned = 1; ann('😈 Şeytan Meydanı 2 dakika sonra açılıyor! (Sv 8+)'); } if (DS.t <= 0) { DS.warned = 0; DS.state = 'open'; DS.t = 120; DS.score = new Map(); zones.delete('ds'); for (const k of [...zones.keys()]) if (k.startsWith('ds')) zones.delete(k); ann('😈 ŞEYTAN MEYDANI AÇILDI! Kasabadaki kırmızı portaldan gir (2 dakika).'); for (const z of zones.values()) if (z.def.safe) addEvPortal(z); } return; }
  if (DS.state === 'open') { if (DS.t <= 0) { for (const z of zones.values()) if (z.def.safe) remEvPortal(z); const z = zones.get('ds'); if (!z || !z.players.size) { DS.state = 'idle'; DS.t = 1200; ann('Şeytan Meydanı kimse girmediği için kapandı.'); return; } DS.state = 'run'; DS.z = z; DS.wave = 0; DS.waveT = 0; DS.t = 480; DS.mut = null; msgZone(z, '⚔ Şeytan Meydanı başladı! 8 dalga, 8 dakika (3. ve 6. dalgada Göksel Lütuf)', '#ff4020'); } return; }
  if (DS.state === 'run') {
    const z = DS.z; if (!z || !z.players.size || DS.t <= 0) { dsEnd(); return; }
    const live = [...z.mons.values()].filter(o => o.ds).length; if (DS.wave && live === 0 && DS.waveT > 6) DS.waveT = 6; // v18 Crucible: dalga temizlenince 6 sn sonra sıradaki
    DS.waveT -= dt; if (DS.waveT <= 0 && DS.wave < 8) { DS.wave++; DS.waveT = 60; const lv = Math.max(...[...z.players].map(q => q.lvl)) + 2 + (DS.wave > 4 ? 2 : 0); const n = 8 + DS.wave * 5 + z.players.size * 4;
      if (DS.wave === 3 || DS.wave === 6) { const B = D.pick(D.DS_BLESS); for (const q of z.players) { addBuff(q, { id: 'dsbless' + DS.wave, dur: 900, ...B.b }); recalc(q); } msgZone(z, `✨ Göksel Lütuf: ${B.n}!`, '#ffe080'); }
      if (DS.wave >= 4) { DS.mut = D.DS_MUT.slice().sort(() => R() - .5).slice(0, Math.min(3, DS.wave - 3)); }
      msgZone(z, `Dalga ${DS.wave}/8${DS.mut && DS.wave >= 4 ? ' • Mutatör: ' + DS.mut.map(a => D.ELITE_AFFIX[a]?.name || a).join(', ') : ''}`, '#ff8040'); for (let i = 0; i < n; i++) { const a = R() * 6.28, r = 6 + R() * 18, x = z.spawn.x + Math.cos(a) * r, y = z.spawn.y + Math.sin(a) * r; if (canStand(z, x, y)) { const m = spawnMon(z, D.pick(z.def.pool), x, y, lv, R() < .08 ? 1 : 0, DS.wave >= 4 && R() < .5 ? [D.pick(DS.mut)] : []); if (m) { m.noRespawn = 1; m.aggro = 40; m.ds = 1; fx(z, { k: 'spawnfx', x, y }); } } }
      if (DS.wave === 4 || DS.wave === 8) { const b = spawnMon(z, 'warlord', z.spawn.x, z.spawn.y - 8, lv + 2); if (b) { b.noRespawn = 1; b.ds = 1; b.aggro = 40; } } }
  }
}
function addEvPortal(z) { if (z.props.some(p => p.k === 'evportal')) return; const p = { i: z.props.length, k: 'evportal', x: z.spawn.x + 6, y: z.spawn.y + 6 }; z.props.push(p); fx(z, { k: 'prop', p }); }
function remEvPortal(z) { const i = z.props.findIndex(p => p.k === 'evportal'); if (i >= 0) { const p = z.props[i]; p.k = 'none'; fx(z, { k: 'propgone', i: p.i }); } }
function dsEnd() {
  const z = DS.z; DS.state = 'idle'; DS.t = 1200; DS.z = null; if (!z) return;
  const rank = [...DS.score.entries()].sort((a, b) => b[1] - a[1]);
  msgAll(`😈 Şeytan Meydanı bitti! ${rank.slice(0, 3).map(([id, s], i) => `${i + 1}. ${players.get(id)?.name || '?'} (${s})`).join(' • ')}`, '#ffd040');
  rank.forEach(([id, sc], i) => { const p = players.get(id); if (!p) return; qProg(p, { k: 'ds' }); const n = i === 0 ? 3 : i === 1 ? 2 : 1; p.jw.chaos += n; p.jw.bless += n + 1; if (i === 0) p.jw.soul += 2; if (DS.wave >= 6 || i === 0) p.jw.sigil = (p.jw.sigil || 0) + 1; if (DS.wave >= 8 && p.lvl >= 50) glyphXp(p, 10); giveXp(p, sc * 40 * (1 + p.lvl / 20)); send(p, { t: 'msg', text: `Ödül: ${n} Kaos, ${n + 1} Kutsama${i === 0 ? ', 2 Ruh' : ''} + XP`, c: '#ffd040', big: 1 }); sendInv(p); });
  for (const m of [...z.mons.values()]) { m.alive = false; z.mons.delete(m.id); }
  for (const p of [...z.players]) later(6, () => { if (p.zone === z) enterZone(p, 'town'); });
}
function tick(dt) { const t0 = performance.now(); try { tick0(dt); } finally { DN.tick(Math.min(.1, dt), performance.now() - t0, players); } }
function tick0(dt) {
  dt = Math.min(.1, dt); simT += dt;
  mindT += dt; if (mindT > 60) { mindT = 0; env.save('__minds', JSON.stringify(MINDS)); }
  for (const q of players.values()) { (q.hab ||= new Habit()).tick(q.x, q.y, dt); q.playSec = (q.playSec || 0) + dt; if (q.ms && simT - q.msT > D.MASSACRE.gap + (q.stats.fate?.chain ? 1 : 0)) massacreEnd(q); }
  for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) { const f = timers.splice(i, 1)[0].fn; try { f(); } catch (e) { env.log(String(e)); } } }
  for (const [key, z] of zones) {
    if (!z.players.size) {
      z.emptyT += dt;
      if (z.def.type === 'dungeon' && z.emptyT > 90) zones.delete(key);
      continue;
    }
    zoneTick(z, dt); if (z.rift) riftTick(z, dt); if (z.def.pvp) pvpTick(z);
    // snapshot
    const e = [], me = [];
    for (const p of z.players) e.push([p.id, 'p', +p.x.toFixed(2), +p.y.toFixed(2), +p.face.toFixed(2), Math.round(p.hp / p.stats.maxHp * 1000), (p.dead ? 1 : 0) | (p.buffs.length ? 32 : 0), p.cls, p.race, p.name, p.lvl, D.lookStr(p.eq, p.look)]);
    for (const al of z.allies || []) me.push([al.x, al.y, false, [al.id, 'a', +al.x.toFixed(2), +al.y.toFixed(2), +al.face.toFixed(2), 1000, 0, al.type, al.owner.lvl, 0, al.nm + ' (' + al.owner.name + ')', al.sz || 1]]);
    for (const m of z.mons.values()) if (!m.pvp) me.push([m.x, m.y, m.elite === 3, [m.id, 'm', +m.x.toFixed(2), +m.y.toFixed(2), +m.face.toFixed(2), Math.round(m.hp / m.mhp * 1000), (m.stunT > 0 ? 2 : 0) | (m.slowT > 0 ? 4 : 0) | (m.shieldT > 0 ? 8 : 0) | (m.dots.length ? 16 : 0), m.type, m.lvl, m.elite, m.elite ? monName(m) : 0, +m.size.toFixed(2)]]);
    const pStr = JSON.stringify(e).slice(1, -1);
    const tail = ',"fx":' + JSON.stringify(z.fx) + ',"ev":' + JSON.stringify(z.event ? { x: z.event.x | 0, y: z.event.y | 0, s: z.event.state, w: z.event.type && z.event.type !== 'curse' ? z.event.w || 0 : z.event.wave, ty: z.event.type || 'curse', t: Math.max(0, z.event.t | 0), n: z.event.name } : 0) + (z.rift ? ',"rf":' + JSON.stringify({ L: z.rift.L, p: Math.round(z.rift.prog / z.rift.need * 100), t: Math.ceil(z.rift.t), s: z.rift.state }) : '') + ',"me":';
    z.fx = [];
    for (const p of z.players) {
      const vis = []; for (const q of me) if (q[2] || Math.abs(q[0] - p.x) < 36 && Math.abs(q[1] - p.y) < 36) vis.push(q[3]);
      const vStr = JSON.stringify(vis).slice(1, -1), head = '{"t":"s","e":[' + pStr + (pStr && vStr ? ',' : '') + vStr + ']' + tail;
      const cds = {}; for (const k in p.cds) if (p.cds[k] > 0) cds[k] = +p.cds[k].toFixed(2);
      send(p, head + JSON.stringify({ hp: Math.round(p.hp), mhp: p.stats.maxHp, res: Math.round(p.res), mres: p.stats.maxRes, xp: p.xp, xpn: D.xpFor(p.lvl), lvl: p.lvl, gold: p.gold, pot: p.pot, mpot: p.mpot, cds, at: p.atkT > 0 ? +p.atkT.toFixed(2) : 0, buffs: p.buffs.map(b => [b.id, +b.t.toFixed(1)]), dead: p.dead ? +p.deathT.toFixed(1) : 0, ...(p.v || p.w ? { v: [...(V27.hud(p) || []), ...K28.hud(p)] } : {}), ...(p.seal ? { sq: FO.state(A27, p) } : {}), ...(p.ms >= 5 ? { ks: [p.ms, +Math.max(0, 1 - (simT - p.msT) / (D.MASSACRE.gap + (p.stats.fate?.chain ? 1 : 0))).toFixed(2), p.msBest || 0] } : {}), ug: Math.round(p.ug || 0), ut: p.ultT > 0 ? +p.ultT.toFixed(1) : 0, chg: p.chg, ms: +(p.stats.moveSpeed * p.moveMul * (p.slowT > 0 ? 1 - p.slowP / 100 : 1)).toFixed(2) }) + '}');
    }
  }
  dsTick(dt); bcTick(dt); if (CL.dirty && (CL.saveT = (CL.saveT || 0) - dt) <= 0) { CL.saveT = 10; CL.dirty = 0; env.save('__clans', JSON.stringify({ clans: CL.clans })); }
  // Altın İstila: her 12 dakikada ovalarda altın canavarlar (bol mücevher ve mükemmel eşya)
  goldT += dt; if (goldT > 720) { goldT = 0; let any = false;
    for (const z of zones.values()) { if (z.def.type !== 'wilds' || !z.players.size) continue; any = true; const pl = [...z.players];
      for (let i = 0; i < 4 + pl.length * 2; i++) { const pt = randomFloor(z, pl, 16); if (!pt) continue; const lv = Math.max(...pl.map(q => q.lvl)); const g = spawnMon(z, D.pick(z.def.pool), pt.x, pt.y, lv + 2, 1, [], { golden: true }); if (g) { g.hp *= 3; g.mhp = g.hp; g.noRespawn = 1; later(300, () => { if (g.alive) { g.alive = false; z.mons.delete(g.id); } }); } } }
    if (any) msgAll('🌟 ALTIN İSTİLA! Küllü Ovalar\'da altın canavarlar belirdi! (5 dakika)', '#ffd040'); }
  partyT = (partyT || 0) + dt; if (partyT > 1) { partyT = 0; for (const pt of parties.values()) partySync(pt); for (const q of players.values()) if (q.dirty) { q.dirty = false; savePlayer(q); } }
  saveT += dt; if (saveT > 30) { saveT = 0; for (const p of players.values()) savePlayer(p); }
}
function saveAll() { for (const p of players.values()) savePlayer(p); }
function trView(tr, me) {
  const o = tr.a === me.id ? tr.b : tr.a, other = players.get(o);
  return { t: 'tr', with: other ? other.name : '?', mine: tr.off[me.id], theirs: tr.off[o], lockMe: !!tr.lock[me.id], lockThem: !!tr.lock[o], confMe: !!tr.conf[me.id], confThem: !!tr.conf[o] };
}
function trSync(tr) { for (const id of [tr.a, tr.b]) { const q = players.get(id); if (q) send(q, trView(tr, q)); } }
function trCancel(p, text) {
  const tr = p && p.trade; if (!tr) return;
  for (const id of [tr.a, tr.b]) { const q = players.get(id); if (q) { q.trade = null; send(q, { t: 'tr', closed: 1 }); send(q, { t: 'msg', text, c: '#f88' }); } }
}
function trExec(tr) {
  const A = players.get(tr.a), B = players.get(tr.b); if (!A || !B) return trCancel(A || B, 'Takas iptal edildi');
  const oa = tr.off[A.id], ob = tr.off[B.id];
  const owns = (p, o) => o.items.every(it => p.inv.includes(it)) && o.gold <= p.gold && Object.entries(o.jw || {}).every(([j, n]) => (p.jw[j] || 0) >= n);
  if (!owns(A, oa) || !owns(B, ob)) return trCancel(A, 'Takas başarısız: teklif değişmiş');
  if (A.inv.length - oa.items.length + ob.items.length > D.BAG || B.inv.length - ob.items.length + oa.items.length > D.BAG) return trCancel(A, 'Takas başarısız: çantada yer yok');
  A.inv = A.inv.filter(it => !oa.items.includes(it)); B.inv = B.inv.filter(it => !ob.items.includes(it));
  A.inv.push(...ob.items); B.inv.push(...oa.items); A.gold += ob.gold - oa.gold; B.gold += oa.gold - ob.gold;
  for (const j in D.JEWELS) { const a = (oa.jw || {})[j] || 0, b = (ob.jw || {})[j] || 0; A.jw[j] += b - a; B.jw[j] += a - b; }
  A.trade = B.trade = null;
  env.log(`TAKAS tamam: ${A.name} verdi [${oa.items.map(i => i.name).join(', ')}${oa.gold ? ' + ' + oa.gold + ' altın' : ''}] ↔ ${B.name} verdi [${ob.items.map(i => i.name).join(', ')}${ob.gold ? ' + ' + ob.gold + ' altın' : ''}]`);
  for (const q of [A, B]) { send(q, { t: 'tr', closed: 1 }); send(q, { t: 'msg', text: '🤝 Takas tamamlandı!', c: '#8f8' }); send(q, { t: 'sfx', n: 'gold' }); sendInv(q); savePlayer(q); }
}
function cleanLook(l) {
  const L = D.LOOK, o = l || {}, c = (v, n, d) => Number.isInteger(v) && v >= 0 && v < n ? v : d;
  return { s: c(o.s, L.skin.length, 0), c: c(o.c, L.cloth.length, 0), k: c(o.k, L.cape.length, 0), h: c(o.h, L.h.length, 2), w: c(o.w, L.w.length, 2), g: c(o.g, 2, 0), y: c(o.y, 4, 0), hc: c(o.hc, L.hair.length, 0) };
}
const parties = new Map();
function partyMsg(pt, text) { for (const id of pt.members) { const q = players.get(id); if (q) send(q, { t: 'msg', text: '👥 ' + text, c: '#8fd' }); } }
function partySync(pt) {
  const list = [...pt.members].map(id => players.get(id)).filter(Boolean).map(q => ({ name: q.name, cls: q.cls, lvl: q.lvl, hp: Math.round(q.hp / q.stats.maxHp * 1000), zone: q.zone ? q.zone.def.name + (q.zone.tier ? ' K' + q.zone.tier : '') : '', safe: q.zone ? !!q.zone.def.safe : true, id: q.id, leader: q.id === pt.leader, x: Math.round(q.x), y: Math.round(q.y), zk: q.zone ? q.zone.key : '' }));
  for (const q of list) { const pl = players.get(q.id); if (pl) send(pl, { t: 'party', list }); }
}
function leaveParty(p) {
  const pt = parties.get(p.party); p.party = null; send(p, { t: 'party', list: [] }); if (!pt) return;
  pt.members.delete(p.id); partyMsg(pt, `${p.name} partiden ayrıldı`);
  if (pt.members.size <= 1) { for (const id of pt.members) { const q = players.get(id); if (q) { q.party = null; send(q, { t: 'party', list: [] }); } } parties.delete(pt.id); return; }
  if (pt.leader === p.id) pt.leader = [...pt.members][0];
  partySync(pt);
}
function charSummary(o, q) {
  return { name: o.name, cls: o.cls, race: o.race, lvl: o.lvl, para: o.para || 0, gold: o.gold, online: !!q, admin: q ? !!q.admin : false, zone: q ? (q.zone ? q.zone.def.name : '') : o.zoneName || '', seen: q ? Date.now() : o.seen || 0, created: o.created || 0,
    hp: q ? Math.round(q.hp) + '/' + q.stats.maxHp : '', power: D.computeStats(o).power, tiers: o.tiers || {}, eq: o.eq, inv: o.inv, skills: o.skills, nopass: !o.pass, bound: !!o.dvc, pw: o.pw || '', playSec: Math.round(o.playSec || 0), logins: o.logins || 0, deaths: o.deaths || 0, kills: o.kills || 0, bossKills: o.bossKills || 0 };
}
function adminMsg(p, m) {
  const find = n => [...players.values()].find(q => q.name.toLowerCase() === String(n).toLowerCase());
  const reply = (text, c = '#8cf') => send(p, { t: 'msg', text, c });
  switch (m.t) {
    case 'adm_list': {
      const list = [], seen = new Set();
      for (const q of players.values()) { list.push(charSummary(q, q)); seen.add(q.name.toLowerCase()); }
      for (const s of env.list()) { try { const o = JSON.parse(s); if (!seen.has(o.name.toLowerCase())) list.push(charSummary(o, null)); } catch { } }
      send(p, { t: 'adm_list', list, zones: [...zones.values()].map(z => ({ name: z.def.name + (z.tier ? ' K' + z.tier : ''), players: z.players.size, mons: z.mons.size })), ver: env.version ? env.version() : D.VERSION });
      break;
    }
    case 'adm_log': send(p, { t: 'adm_log', text: env.logs ? env.logs() : '' }); return;
    case 'adm_unbind': { const q = find(m.name); if (q) q.dvc = null; const d = loadPlayer(m.name); if (d) { delete d.dvc; env.save(saveKey(d.name), JSON.stringify(d)); } reply(`${m.name}: cihaz bağı kaldırıldı (ilk girdiği cihaza yeniden bağlanır)`); env.log(`CİHAZ BAĞI KALDIRILDI ${m.name}`); break; }
    case 'adm_kick': { const q = find(m.name); if (q && q !== p) { send(q, { t: 'kick', text: 'Yönetici tarafından oyundan çıkarıldın' }); const c = q.conn; close(c); env.close(c); reply(q.name + ' çıkarıldı'); } break; }
    case 'adm_gold': {
      const amt = Math.round(Math.max(-1e12, Math.min(1e12, +m.amt || 0))), q = find(m.name); // Infinity/1e309 → kayıtta null altın olmasın
      if (q) { q.gold = Math.max(0, q.gold + amt); sendInv(q); send(q, { t: 'msg', text: `Yönetici: ${amt > 0 ? '+' : ''}${amt} altın`, c: '#ffd34a' }); }
      else { const d = loadPlayer(m.name); if (!d) return; d.gold = Math.max(0, d.gold + amt); env.save(saveKey(d.name), JSON.stringify(d)); }
      reply(`${m.name}: ${amt} altın`); break;
    }
    case 'adm_acct': { const nn = String(m.nn || '').trim(), np = String(m.np || ''); const err = acctChange(m.name, nn && nn !== m.name ? nn : null, np ? np : null); if (err) return reply(err, '#ff6060'); reply(`${m.name} hesabı güncellendi`); break; }
    case 'adm_resetpw': { const q = find(m.name); if (q) { q.pass = null; q.pw = undefined; } const d = loadPlayer(m.name); if (d) { d.pass = null; delete d.pw; env.save(saveKey(d.name), JSON.stringify(d)); } reply(`${m.name} şifresi sıfırlandı (ilk girişte yeni şifre belirler)`); break; }
    case 'adm_tp': { const q = find(m.name); if (q && q.zone && q !== p) { enterZone(p, q.zone.key, { x: q.x + 1, y: q.y }); reply(q.name + ' yanına ışınlandın'); } break; }
    case 'adm_say': { const t = String(m.text || '').slice(0, 160); if (t) for (const q of players.values()) send(q, { t: 'msg', text: '📢 ' + t, c: '#ffcc33', big: m.big ? 1 : 0 }); break; }
    case 'adm_lvl': { const q = find(m.name); if (q) { q.lvl = Math.max(1, Math.min(D.MAX_LVL, +m.lvl || 1)); q.xp = 0; recalc(q); q.hp = q.stats.maxHp; sendInv(q); reply(`${q.name} seviye ${q.lvl}`); } break; }
    case 'adm_del': { const q = find(m.name); if (q === p) return; if (q) { send(q, { t: 'kick', text: 'Kahramanın silindi' }); const c = q.conn; close(c); env.close(c); } if (env.remove) env.remove(saveKey(m.name)); reply(m.name + ' silindi'); break; }
  }
  env.log(`YÖNETİCİ ${p.name}: ${m.t.slice(4)} ${m.name || ''} ${m.amt || m.lvl || m.text || ''}`);
  if (m.t !== 'adm_list') adminMsg(p, { t: 'adm_list' });
}
function notifyUpdate(ver, notes) { env.log(`GÜNCELLEME ${ver} yayınlandı`); saveAll(); for (const q of players.values()) send(q, { t: 'update', ver, notes: notes || '' }); }
return { _dbg: env.debug ? { golTouch: (...a) => GL.touch(GLA, ...a), players, recalc, spawnMon, enterZone, hurtPlayer, hitMon, damageMon, killMon, giveXp, zones, MZ } : undefined, open, message, close, tick, denetim: DN.rapor, saveAll, notifyUpdate, acct: (o, nn, np) => acctChange(o, nn && nn !== o ? nn : null, np || null) || '', count: () => players.size, online: () => [...players.values()].map(q => ({ name: q.name, zone: q.zone ? q.zone.def.name : '', hp: Math.round(q.hp) + '/' + q.stats.maxHp, playSec: Math.round(q.playSec || 0), lvl: q.lvl })) };

}
