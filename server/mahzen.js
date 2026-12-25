// v27 elle kurulmuş Çürük Mahzen: Şaraplık → Mutfak → Sofra. Karo resmi: # duvar  . zemin  , aşınmış zemin
// B dev fıçı  b fıçı yığını  k kırılır fıçı  u küp  C sandık  T masa  t küçük masa  S raf  P sütun  F mangal  L yer feneri  K kazan (devrilir)
// H kafes  R işkence askısı  G giyotin  X ceset  s kemik  h at/boğa başı  c hazine  D devrik fıçı  @ giriş  > merdiven  ! boss
import { TILE, LORE } from '../shared/data.js';
import { hz, dersIzle, HALKA } from './gorvan.js';
const F1 = `
##############################################
##############################################
####BBBBBB.BBBBBB.BBBBBB####################c#
####....................####TT.S.S.SS#####k..#
####.b..k.........k...b.####.........#####...#
####L.......L.......L...####..t.L.t..#####u..#
####P..BB.BB.BB.BB.BB..P####.........####...##
####...BB.BB.BB.BB.BB.......X........S.....###
####...L......,,,...L.....,.........u####.####
####P..BB.BB.BB.BB.BB..P####..t...t..#########
####...BB.BB.BB.BB.BB...####........F#########
####..k...L.......k..L..####C.L....CC#########
####b..................D#####,.#####,,########
####F........,........F#####,.######.,########
##########,.################..######..########
##########..###############,..######.,########
##########.,###########......#######..########
#####CC.....u##########.H..H.#####.......#####
#####...L....##########..,...####..S...S..####
#####........##########.X....####.........####
#####..@.....##########.H..H.####P...>...P####
#####........##########......####.........####
#####C..s..bb##########F....C####F.......F####
###########################################.##
##############################################
`;
const F2 = `
################################################
#########SS.SS.SS######################c.k######
####C.........u..k#####################....#####
####..@..........,.....,,.############..R..#####
####..........C..L#######..############.,#######
####bb....CC.....########,.############.,#######
#########################..####################
####################..H..H..H..H..##############
####################L............L##############
####################.X....,.....X.##############
####################..H..H..H..H..##############
####################F......,.....F##############
###########################..###################
###########################,.###################
######SSSS..SSSS..SS...........##SS..SS..SS#####
######...................................######
######..TT...TT...TT..,.,..TT..TT...TT....######
######....................................######
######P...K.....K..........K.....K......P######
######......................................####
######....G.....X...,,,.....h......G.........>##
######......................................####
######P...K.....K..........K.....K......P######
######....................................######
######..TT...TT...TT......TT..TT...TT.....######
######F..............u.k..................F######
################################################
`;
const F3 = `
##########################################
################P.F..!..F.P###############
###########P....................P#########
#########..........................#######
########F...........................F#####
########............................######
########...TT.TT.TT.TT.TT.TT.TT.....######
########...TT.TT.TT.TT.TT.TT.TT.....######
########............................######
########P..K....................K..P######
########............................######
########...TT.TT.TT.TT.TT.TT.TT.....######
########...TT.TT.TT.TT.TT.TT.TT.....######
########............................######
########F...........................F#####
#########..........................#######
###########P....................P#########
################P.......P#################
####################,.####################
####################.,####################
################H........H################
################..X...s..#################
################F...@...F#################
################.........#################
##########################################
`;
/** kat sahneleri: [ad, karo x0,y0,x1,y1, olay] — oyuncu ilk girince bir kez çalışır */
const S1 = [['giris', 5, 17, 12, 21], ['fici', 8, 6, 20, 9], ['kafes', 23, 17, 28, 21], ['tadim', 28, 4, 36, 10], ['bekci', 34, 18, 41, 21]];
const S2 = [['kiler', 4, 2, 17, 5], ['kanca', 21, 8, 32, 10], ['mutfak', 12, 17, 36, 22], ['asci', 36, 18, 44, 22]];
const S3 = [['kapi', 18, 18, 23, 23]];
// dar geçitler: [kat] → karo dikdörtgenleri
const CUT = [[[37, 8, 41, 8], [30, 11, 31, 17], [31, 16, 33, 17], [37, 11, 38, 17]], [[38, 2, 39, 6], [25, 6, 26, 8], [27, 3, 38, 4]], []];
const DECO = { B: ['wine_barrel_01', 1.9, 1], b: ['wooden_barrels_01', 1.7, 1], C: ['wooden_crate_01', 1.15, 1], T: ['wooden_table_02', 1, 1], t: ['WoodenTable_01', .85, 1], S: ['wooden_bookshelf_worn', 2.5, 1], H: ['e_cage', 2.6, 1], R: ['e_rack', 1.6, 1], G: ['e_guil', 3, 1], X: ['e_corpse', .5, 0], h: ['bull_head', .7, 0], D: ['wine_barrel_01', 1.7, 1], L: ['wooden_lantern_01', .6, 0] };
export function genMahzen(floor) {
  const L = [F1, F2, F3][floor].trim().split('\n'), w = Math.max(...L.map(l => l.length)) + 2, h = L.length + 2, m = { w, h, tiles: new Uint8Array(w * h), props: [], hand: 1 };
  const W = t => t * TILE + TILE / 2, set = (x, y, v) => { m.tiles[y * w + x] = v; }, prop = (k, x, y, e = {}) => m.props.push({ i: m.props.length, k, x, y, ...e });
  const done = new Set(); let sp = [0, 0], end = [0, 0];
  L.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = row[i], x = i + 1, y = j + 1, at = (a, b) => (L[j + b] || '')[i + a]; if (c === '#') continue; set(x, y, c === ',' ? 2 : 1); if (c === '.' || c === ',') continue;
    const cx = W(x), cy = W(y), rnd = Math.sin(i * 12.9 + j * 78.2) * 43758.5453 % 1, id = i + ',' + j;
    if (c === '@') sp = [x, y]; else if (c === '>' || c === '!') end = [x, y];
    else if (c === 'P') { prop('pillar', cx, cy); set(x, y, 6); } else if (c === 'F') { prop('brazier', cx, cy); set(x, y, 6); }
    else if (c === 'c') { prop('chest', cx, cy, { r: 0 }); set(x, y, 6); } else if (c === 's') prop('bones', cx, cy, { r: rnd * 6 });
    else if (c === 'u' || c === 'k') prop('urn', cx, cy, c === 'k' ? { r: rnd * 6, keg: 1 } : { r: rnd * 6 });
    else if (c === 'K') { prop('kazan', cx, cy); set(x, y, 6); }
    else if (DECO[c]) { set(x, y, DECO[c][2] ? 6 : 1); if (done.has(id)) continue; const [mm, H] = DECO[c]; let px = cx, py = cy, e = { m: mm, h: H, r: rnd * .3 };
      if (c === 'T' && at(1, 0) === 'T') { done.add((i + 1) + ',' + j); px += TILE / 2; e.r = 0; e.w = 3.4; if (at(0, 1) === 'T') { done.add(i + ',' + (j + 1)); done.add((i + 1) + ',' + (j + 1)); py += TILE / 2; } }
      else if (c === 'B' && at(1, 0) === 'B' && at(0, 1) === 'B') { for (const q of [[1, 0], [0, 1], [1, 1]]) done.add((i + q[0]) + ',' + (j + q[1])); px += TILE / 2; py += TILE / 2; e = { m: mm, h: 3.1, r: 0 }; }
      else if (c === 'X' || c === 'h') e.r = rnd * 6.28; else if (c === 'S') e.r = 0; else if (c === 'D') e.tip = 1;
      if (c === 'T' && floor === 2) { e.br = []; for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) if (at(a, b) === 'T') e.br.push((y + b) * w + x + a); } prop('deco', px, py, e); if (c === 'L') prop('fener', px, py); } } });
  m.spawn = { x: W(sp[0]), y: W(sp[1]) }; prop('exitportal', W(sp[0]), W(sp[1]) - 2 * TILE); set(sp[0], sp[1] - 2, 6);
  for (const [x, y, n] of [[[29, 8, 'Kanca']], [[13, 4, 'Kış'], [39, 21, 'Köz']], []][floor]) prop('note', W(x + 1), W(y + 1), { n: LORE.findIndex(l => l.t.endsWith(n) && l.tip) }); // Gorvan'ın defteri
  if (floor < 2) { prop('stairs', W(end[0]), W(end[1])); set(end[0], end[1], 6); }
  for (const [x0, y0, x1, y1] of CUT[floor]) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!m.tiles[(y + 1) * w + x + 1]) set(x + 1, y + 1, (x + y) % 3 ? 1 : 2);
  const R = ([k, x0, y0, x1, y1]) => ({ x: (x0 + 1) * TILE, y: (y0 + 1) * TILE, w: (x1 - x0 + 1) * TILE, h: (y1 - y0 + 1) * TILE, cx: (x0 + x1 + 3) * TILE / 2, cy: (y0 + y1 + 3) * TILE / 2, kind: 'sahne', ev: k });
  m.rooms = [{ x: m.spawn.x - 6, y: m.spawn.y - 6, w: 12, h: 12, cx: m.spawn.x, cy: m.spawn.y, kind: '' }]; m.scenes = [S1, S2, S3][floor].map(R);
  m.bossRoom = floor === 2 ? { x: 9 * TILE, y: 2 * TILE, w: 28 * TILE, h: 16 * TILE, cx: W(22), cy: W(5), kind: 'boss' } : { x: W(end[0]) - 6, y: W(end[1]) - 6, w: 12, h: 12, cx: W(end[0]), cy: W(end[1]) + 3, kind: '' }; m.rooms.push(...m.scenes, m.bossRoom);
  return m;
}
const TAU = 6.2832;
/** sahne beklenmedik olmalı ama haksız olmamalı: her olaydan önce ses, titreme ya da uyarı halkası */
const EV = {
  giris(A, z, r, lv) { for (let i = 0; i < 3; i++) { const m = A.mon(z, 'zombie', r.cx + 5 + i, r.cy - 6 - i, lv); if (m) m.sleep = 1; } A.line(z, 'Kapı arkandan kapandı. Aşağıdan et kokusu geliyor… ve biri şarkı söylüyor.'); },
  fici(A, z, r, lv, p) { A.line(z, 'Fıçıların içinden tırnak sesi geliyor.'); const U = z.props.filter(o => o.k === 'urn' && o.keg && !z.opened.has(o.i)).sort((a, b) => A.dist(a, p) - A.dist(b, p)).slice(0, 5);
    U.forEach((o, i) => { A.later(.7 + i * .55, () => { if (z.opened.has(o.i)) return; z.opened.add(o.i); if (z.urns) z.urns = z.urns.filter(q => q !== o); A.fx(z, { k: 'break', i: o.i, x: o.x, y: o.y, keg: 0, wine: 1 }); for (let j = 0; j < 2; j++) A.mon(z, 'ghoul', o.x + j * .8, o.y + .4, lv, 0, 1); }); }); A.later(4.5, () => { for (const [dx, t] of [[-6, 'zombie'], [-4, 'zombie'], [5, 'skelarcher'], [7, 'skelarcher']]) A.mon(z, t, r.cx + dx, r.cy + 2, lv); }); },
  kafes(A, z, r, lv) { A.fx(z, { k: 'dark', t: 3.2 }); A.line(z, 'Işık söndü. Karanlıkta bir şey nefes alıyor.'); A.later(1.1, () => A.fx(z, { k: 'snd', n: 'roar', x: r.cx, y: r.cy })); A.later(1.8, () => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; A.mon(z, i % 3 ? 'ghoul' : 'zombie', r.cx + Math.cos(a) * 4, r.cy + Math.sin(a) * 3, lv, 0, 1); } }); },
  tadim(A, z, r, lv) { A.line(z, '"Yılın mahsulü," diyor bir ses. "Kervancı kanı. Biraz ekşi."'); for (let i = 0; i < 3; i++) A.mon(z, 'skelarcher', r.x + r.w - 3, r.cy - 3 + i * 3, lv); A.mon(z, 'gravetroll', r.cx + 3, r.cy, lv); for (let i = 0; i < 3; i++) A.mon(z, 'zombie', r.cx, r.cy - 3 + i * 3, lv); },
  bekci(A, z, r, lv) { const b = A.mon(z, 'gravetroll', r.cx, r.cy, lv + 1, 2); if (b) { b.name = b.nm = 'Kilerci Orban'; b.noRespawn = 1; } for (let i = 0; i < 4; i++) A.mon(z, i % 2 ? 'skeleton' : 'zombie', r.cx - 5 + i * 3, r.cy + 3, lv); },
  kiler(A, z, r, lv) { A.line(z, 'Raflarda isim yazılı kavanozlar. Kervan listesindeki isimler.'); for (let i = 0; i < 4; i++) A.mon(z, i % 2 ? 'ghoul' : 'zombie', r.cx + 3 + i, r.cy + 1, lv); },
  kanca(A, z, r, lv) { A.line(z, 'Kancalar sallanıyor. Rüzgâr yok.'); for (let w = 0; w < 2; w++) A.later(.8 + w * 2.6, () => { for (let i = 0; i < 7; i++) A.mon(z, 'plaguerat', r.x + 2 + i * (r.w - 4) / 6, w ? r.y + 1.5 : r.y + r.h - 1.5, lv, 0, 1); }); },
  mutfak(A, z, r, lv) { A.line(z, 'Kazanlar kaynıyor. Kazanı düşmana doğru devirebilirsin!'); const W = [['zombie', 7], ['skeleton', 5], ['ghoul', 8]]; W.forEach(([t, n], w) => A.later(1 + w * 5.5, () => { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; A.mon(z, t, r.cx + s * (8 + i), r.cy + (i % 3 - 1) * 2, lv, w === 2 && i === 0 ? 1 : 0, 1); } })); },
  asci(A, z, r, lv) { const b = A.mon(z, 'gravetroll', r.cx - 1, r.cy, lv + 1, 2); if (b) { b.name = b.nm = 'Aşçı Yamağı Tolm'; b.noRespawn = 1; z.tolm = b; const e = A.prop(z, 'npc_side0', r.cx + 5, r.y + 2.6, { name: 'Elif', elif: 1 }); A.later(2.4, () => A.line(z, '"Anahtar yamağın kuşağında! Lütfen… sıradaki benim."')); z.elif = e; } A.line(z, '"Usta… malzeme kendi ayağıyla gelmiş!"'); for (let i = 0; i < 4; i++) A.mon(z, 'zombie', r.cx - 3, r.cy - 3 + i * 2, lv); },
  kapi(A, z) { A.line(z, 'Sofra kurulmuş. Bir sandalye boş. Senin için.'); },
};
export function populateMahzen(A, z, creator) { z.lvlLock = Math.max(z.def.minLvl, creator ? creator.lvl : 1) + z.tier * 2; z.scn = z.scenes.map(r => ({ r, on: 0 })); if (z.floor === 2) { const b = A.mon(z, 'butcher', z.bossRoom.cx, z.bossRoom.cy, z.lvlLock + 1); z.feast = { b, st: 0, t: 0, n: 0 }; } }
export function mahzenTick(A, z, dt) {
  if (!z.scn) return; for (const s of z.scn) if (!s.on) for (const p of z.players) if (!p.dead && p.x > s.r.x && p.x < s.r.x + s.r.w && p.y > s.r.y && p.y < s.r.y + s.r.h) { s.on = 1; EV[s.r.ev](A, z, s.r, z.lvlLock, p); break; }
  if (z.elif && z.tolm && !z.tolm.alive) { z.tolm = null; for (const p of z.players) p.elif = 1; const e = z.elif; A.line(z, '"Dokuz kışı burada geçirdim. Kasabı tanırım. Aşağıda görüşürüz."'); A.fx(z, { k: 'snd', n: 'metal', x: e.x, y: e.y }); A.later(4, () => A.unprop(z, e)); }
  const F = z.feast; if (F && F.b && F.b.alive) feast(A, z, F, dt); }
/** Elif: 2. katta kurtarıldıysa Gorvan'ın son direnişinde kancayı ona geri atar */
export function elifAid(A, z, m) { if (![...z.players].some(p => p.elif)) return; const R = z.bossRoom, x = Math.max(R.x + 3, Math.min(R.x + R.w - 3, m.x + (m.x > R.cx ? -11 : 11))), y = Math.min(R.y + R.h - 3, m.y + 4); const e = A.prop(z, 'npc_side0', x, y, { name: 'Elif' }); A.fx(z, { k: 'nova', x, y, r: 2, c: 0xc08040, s: 'rite' }); A.line(z, '"Kasap! Beni hatırladın mı?"');
  A.later(1.7, () => { if (!m.alive) return; A.fx(z, { k: 'hook', x: e.x, y: e.y, a: Math.atan2(m.y - e.y, m.x - e.x), l: Math.hypot(m.x - e.x, m.y - e.y) }); A.open(z, m, 4.5, 'Küçük kız… çorbanı bitirmemiştin.'); }); A.later(9, () => A.unprop(z, e)); for (const p of z.players) p.elif = 0; }
/** Sofra: 1) misafirler kalkar 2) Gorvan masaları kırıp geçer 3) kaynar yağ salonu şerit şerit yakar */
function feast(A, z, F, dt) { const m = F.b, h = m.hp / m.mhp, R = z.bossRoom, lv = z.lvlLock; F.t -= dt;
  if (F.gir && F.gir <= A.now()) dersIzle(A, z, m); /* boss sersem ya da hamledeyken de izlenir; yoksa birikmiş yürüyüş 'beceri taşıması' sayılıp siliniyordu */
  if (F.halka && (F.hbT = (F.hbT ?? 3) - dt) <= 0) { F.hbT = 3; A.fx(z, { k: 'halka', on: 1, x: R.cx, y: R.cy, ...HALKA, s: +(A.now() - F.halka).toFixed(1) }); } /* sonradan giren ya da kopup dönen de halkayı görsün */
  if (!F.gir) { if (m.aggroed || m.hp < m.mhp) F.gir = -1; else for (const p of z.players) if (!p.dead && p.y > R.y && p.y < R.y + R.h - 1 && A.dist(p, m) < 20) { F.gir = A.now() + 3.4; F.cd = .8; m.shieldT = 3.4; m.face = Math.PI / 2; A.fx(z, { k: 'gvgir', id: m.id, x: m.x, y: m.y, t: 3.6 }); hz(A, z, m, 'Attack', .5); A.later(1, () => hz(A, z, m, 'Attack', .5)); A.later(1.9, () => { if (m.alive) { hz(A, z, m, 'Roar', .6); A.fx(z, { k: 'snd', n: 'gv_growl', x: m.x, y: m.y }); A.fx(z, { k: 'say', id: m.id, s: 'Bir tabak daha koyun. Misafir ayağıyla geldi.', b: 1 }); } }); break; } }
  if (F.st === 0 && h < .88) { F.st = 1; A.fx(z, { k: 'say', id: m.id, s: 'Misafirler! Tabağınız kaçıyor!' }); const T = z.props.filter(o => o.br && !z.opened.has(o.i)); for (let i = 0; i < 8; i++) { const o = T[(i * 5) % T.length]; if (o) A.later(.3 + i * .22, () => { const q = A.mon(z, 'skeleton', o.x, o.y + 2.4, lv, 0, 1); if (q) q.noRespawn = 1; }); } }
  else if (F.st === 1 && h < .66) { F.st = 2; A.fx(z, { k: 'say', id: m.id, s: 'Sofra kalktı! Herkes ayağa!' }); A.fx(z, { k: 'snd', n: 'roar', x: m.x, y: m.y }); const T = z.props.filter(o => o.br && !z.opened.has(o.i)).sort((a, b) => A.dist(a, m) - A.dist(b, m)).filter((o, i) => i % 2 === 0); /* v31: yarısı kalır — ocağın soluğunda siper */ T.forEach((o, i) => { const t = 1 + i * .22; A.warn(z, o.x, o.y, 2.4, t, () => { smash(A, z, o); A.hurt(z, o.x, o.y, 2.4, 11 * A.scale(lv), lv, m); }, 0xff7a20); }); }
  else if (F.st === 2 && h < .4) { F.st = 3; F.t = 2.5; A.line(z, 'Mangallar devrildi. Kaynar yağ salona yayılıyor!'); }
  else if (F.st === 3 && F.t <= 0 && F.act?.k !== 'cark' && F.act?.k !== 'asma') { F.t = 8.5; const k = F.n++ % 3, n = 6; // sırayla: dikey şerit, yatay şerit, dama; her zaman güvenli aralık kalır
    for (let i = 0; i < (k === 2 ? 9 : n); i++) for (let j = 0; j < (k === 2 ? 1 : 5); j++) { const o = F.n % 2; let x, y; if (k === 0) { if (i % 2 === o) continue; x = R.x + R.w * (i + .5) / n; y = R.y + R.h * (j + .5) / 5; } else if (k === 1) { if (j % 2 === o) continue; x = R.x + R.w * (i + .5) / n; y = R.y + R.h * (j + .5) / 5; } else { x = R.cx + ((i % 3) - 1) * R.w * .3; y = R.y + R.h * (.2 + (i / 3 | 0) * .3); }
      A.warn(z, x, y, k === 2 ? 3.6 : 3, 1.7, () => { A.hurt(z, x, y, k === 2 ? 3.4 : 2.8, 13 * A.scale(lv), lv, m); A.fx(z, { k: 'boom', x, y, r: 2.6, c: 0xff6a18, el: 'fire' }); }, 0xff5a10); } } }
export function smash(A, z, o) { if (z.opened.has(o.i)) return; z.opened.add(o.i); for (const i of o.br) z.tiles[i] = 1; let s = ''; for (const t of z.tiles) s += String.fromCharCode(t); z.tilesStr = btoa(s); A.fx(z, { k: 'smash', i: o.i, x: o.x, y: o.y, t: o.br }); }
/** kazanı devir: oyuncunun baktığı yöne kaynar dalga; Gorvan'ı da sersemletir */
export function tipKazan(A, z, p, pr) { if (z.opened.has(pr.i)) return; z.opened.add(pr.i); const a = Math.atan2(pr.y - p.y, pr.x - p.x), S = { color: 0xff7a28, el: 'fire' }; A.fx(z, { k: 'kazan', i: pr.i, x: pr.x, y: pr.y, a });
  for (let k = 0; k < 5; k++) A.later(.25 + k * .13, () => { const x = pr.x + Math.cos(a) * (1.4 + k * 1.7), y = pr.y + Math.sin(a) * (1.4 + k * 1.7), r = 1.6 + k * .45; A.fx(z, { k: 'boom', x, y, r, c: 0xff7a28, el: 'fire' }); for (const m of [...z.mons.values()]) if (m.alive && !m.pvp && Math.hypot(m.x - x, m.y - y) < r + (m.size || 1) * .4 && !(m.kzT === pr.i)) { m.kzT = pr.i; A.hitMon(z, p, m, m.def.boss ? 7 : 6, S, { noProc: 1 }); if (m.def.boss) { m.stunT = Math.max(m.stunT || 0, 2.4); A.fx(z, { k: 'say', id: m.id, s: 'Çorbamı döktün! Çorbamı!' }); } } }); }
