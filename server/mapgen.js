// Harita üretimi. Karo kodları: 0 duvar, 1 zemin, 2 zemin(alt), 3 lav/su, 4 kaya, 5 ölü ağaç, 6 obje-engeli
import { TILE } from '../shared/data.js';
import { DUN_SC, SCENES, placeScene } from '../shared/scenes25.js';

export const WALK = t => t === 1 || t === 2;
const R = Math.random;
const ri = (a, b) => a + ((R() * (b - a + 1)) | 0);

function mk(w, h, fill) { return { w, h, tiles: new Uint8Array(w * h).fill(fill), props: [] }; }
function set(m, x, y, v) { if (x >= 0 && y >= 0 && x < m.w && y < m.h) m.tiles[y * m.w + x] = v; }
function get(m, x, y) { return (x < 0 || y < 0 || x >= m.w || y >= m.h) ? 0 : m.tiles[y * m.w + x]; }
const W = t => t * TILE + TILE / 2;
function prop(m, k, tx, ty, block, extra) { m.props.push({ i: m.props.length, k, x: W(tx), y: W(ty), ...extra }); if (block) set(m, tx, ty, 6); }

function valueNoise(w, h, scale) {
  const gw = Math.ceil(w / scale) + 2, gh = Math.ceil(h / scale) + 2, g = new Float32Array(gw * gh).map(() => R());
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const fx = x / scale, fy = y / scale, ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const a = g[iy * gw + ix], b = g[iy * gw + ix + 1], c = g[(iy + 1) * gw + ix], d = g[(iy + 1) * gw + ix + 1];
    out[y * w + x] = (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
  }
  return out;
}

function floodKeep(m, sx, sy, replaceWith) {
  const seen = new Uint8Array(m.w * m.h), q = [sy * m.w + sx]; seen[q[0]] = 1;
  while (q.length) {
    const i = q.pop(), x = i % m.w, y = (i / m.w) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, ni = ny * m.w + nx;
      if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || seen[ni] || !WALK(m.tiles[ni])) continue;
      seen[ni] = 1; q.push(ni);
    }
  }
  for (let i = 0; i < m.tiles.length; i++) if (WALK(m.tiles[i]) && !seen[i]) m.tiles[i] = replaceWith;
}

export function genTown(def) {
  const m = mk(def.w, def.h, 1);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (x === 0 || y === 0 || x === m.w - 1 || y === m.h - 1) set(m, x, y, 0);
    else if (R() < .25) set(m, x, y, 2);
  }
  const c = m.w >> 1;
  prop(m, 'campfire', c, c, true);
  prop(m, 'waypoint', c, c - 5, true);
  prop(m, 'npc_vendor', c - 5, c - 2, true, { name: 'Tüccar Mirela' });
  prop(m, 'npc_smith', c + 5, c - 2, true, { name: 'Demirci Hagan' });
  prop(m, 'npc_gamble', c, c + 5, true, { name: 'Kumarbaz Zeyd' });
  prop(m, 'npc_healer', c - 5, c + 4, true, { name: 'Şifacı Elora' });
  prop(m, 'npc_goblin', c + 5, c + 4, true, { name: 'Goblin Zırgo (Kaos Makinesi)' });
  prop(m, 'chaosmachine', c + 6, c + 5, true);
  prop(m, 'npc_quest', c - 3, c - 5, true, { name: 'Komutan Darius (Görevler)' });
  for (const [x, y] of [[c - 4, 3], [c + 4, 3], [c - 4, m.h - 4], [c + 4, m.h - 4]]) prop(m, 'npc_guard', x, y, true, { name: 'Kervan Muhafızı' });
  prop(m, 'npc_bard', c + 3, c + 1, true, { name: 'Ozan Kerem' });
  for (const [x, y, r] of [[4, 4, 0], [m.w - 5, 4, 1.2], [4, m.h - 5, 2.4], [m.w - 5, m.h - 5, 3.9], [c - 8, c, 1.6], [c + 8, c + 1, 4.5]]) prop(m, 'tent', x, y, true, { r });
  for (const [x, y, r] of [[c - 3, 3, .3], [c + 4, m.h - 4, 1.9], [3, c + 3, 1.57], [m.w - 4, c - 3, 1.4]]) prop(m, 'wagon', x, y, true, { r });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; prop(m, 'torch', Math.round(c + Math.cos(a) * 7), Math.round(c + Math.sin(a) * 7), true); }
  for (let i = 0; i < 10; i++) prop(m, 'crate', ri(2, m.w - 3), ri(2, m.h - 3), false);
  // v25: kampın çevresine gerçek yapılar (demirhane, tapınak, büyük salon, evler); üstlerine denk gelen eşyalar kalkar ya da içeri kayar
  const H = [['lodge', 0, -8, 2], ['lodge', 5, -8, 0], ['lodge', 8, 7, 3], ['mill', -5, -8, 0], ['mill', -8, -4, 1], ['mill', -5, 8, 3], ['mill', 0, 8, 1], ['mill', 5, 8, 0], ['forge', 8, -3, 2], ['forge', 8, 2, 1], ['crypt', -8, 5, 2], ['crypt', -8, 0, 3]];
  m.props = m.props.filter(p => { for (const [, hx, hy] of H) { const x = W(c + hx), y = W(c + hy), d = Math.hypot(p.x - x, p.y - y); if (d > 4.4) continue; if (/tent|wagon|crate|torch/.test(p.k)) return false; const a = Math.atan2(W(c) - y, W(c) - x); p.x = x + Math.cos(a) * 5; p.y = y + Math.sin(a) * 5; } return true; });
  const by = {}; for (const [A, x, y, i] of H) { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) set(m, c + x + dx, c + y + dy, Math.abs(dx) + Math.abs(dy) < 2 ? 6 : 1); (by[A] ||= []).push([x * TILE, y * TILE, Math.abs(x) > Math.abs(y) ? (x < 0 ? 1.57 : -1.57) : y < 0 ? 0 : 3.14, i]); }
  for (const A in by) prop(m, 'vil', c, c, false, { v: 0, tw: A, h: by[A], r: 0 });
  m.spawn = { x: W(c), y: W(c + 2) };
  return m;
}

export function genWilds(def) {
  const m = mk(def.w, def.h, 1), n1 = valueNoise(m.w, m.h, 7), n2 = valueNoise(m.w, m.h, 11), n3 = valueNoise(m.w, m.h, 3);
  const cx = m.w >> 1, cy = m.h >> 1;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const i = y * m.w + x, edge = Math.min(x, y, m.w - 1 - x, m.h - 1 - y), dc = Math.hypot(x - cx, y - cy);
    if (edge < 2 || (edge < 4 && n3[i] > .5)) { m.tiles[i] = 0; continue; }
    if (dc < 7) { m.tiles[i] = 1; continue; }
    if (n2[i] > .83) m.tiles[i] = 3;
    else if (n1[i] > .7) m.tiles[i] = 4;
    else if (R() < .035) m.tiles[i] = 5;
    else m.tiles[i] = n3[i] > .55 ? 2 : 1;
  }
  // v25: korular ve kaya çıkıntıları — düz ova yerine siper, dar geçit ve pusu yeri
  for (let i = 0; i < 74; i++) { const x = ri(5, m.w - 6), y = ri(5, m.h - 6), rr = 1.2 + R() * 1.9, k = R() < .55 ? 5 : 4; if (Math.hypot(x - cx, y - cy) < 8) continue; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (Math.hypot(dx, dy) < rr && R() < (k === 5 ? .42 : .7) && WALK(get(m, x + dx, y + dy))) set(m, x + dx, y + dy, k); }
  floodKeep(m, cx, cy, 4);
  prop(m, 'waypoint', cx, cy - 3, true);
  // harabeler & mangallar
  for (let i = 0; i < 22; i++) {
    const x = ri(4, m.w - 5), y = ri(4, m.h - 5);
    if (!WALK(get(m, x, y)) || Math.hypot(x - cx, y - cy) < 8) continue;
    prop(m, pick3(['pillar', 'brazier', 'grave', 'pillar', 'statue']), x, y, true, { r: R() * 6.28 });
  }
  for (let i = 0; i < 60; i++) { const x = ri(3, m.w - 4), y = ri(3, m.h - 4); if (WALK(get(m, x, y))) prop(m, R() < .5 ? 'bones' : 'skull', x, y, false, { r: R() * 6.28 }); }
  for (let i = 0; i < 7; i++) {
    for (let k = 0; k < 30; k++) { const x = ri(5, m.w - 6), y = ri(5, m.h - 6); if (WALK(get(m, x, y)) && Math.hypot(x - cx, y - cy) > 14) { prop(m, 'chest', x, y, true, { r: R() * 6.28 }); break; } }
  }
  // v13 gizli mağaralar: haritada işaretsiz 4 yan zindan girişi (girişten uzakta)
  for (let i = 0; i < 4; i++) for (let k = 0; k < 60; k++) { const x = ri(6, m.w - 7), y = ri(6, m.h - 7); if (WALK(get(m, x, y)) && Math.hypot(x - cx, y - cy) > 18 + i * 6) { prop(m, 'cave', x, y, true, { r: R() * 6.28 }); break; } }
  m.spawn = { x: W(cx), y: W(cy + 1) };
  return m;
}
function pick3(a) { return a[(R() * a.length) | 0]; }

/** Hücresel otomat mağara (buz, bataklık, ejder): tamamen organik, odasız; her seferinde farklı */
function genCave(def) {
  const m = mk(def.w, def.h, 0), fill = def.theme === 5 ? .41 : .45, A = new Uint8Array(m.w * m.h);
  for (let y = 2; y < m.h - 2; y++) for (let x = 2; x < m.w - 2; x++) A[y * m.w + x] = R() > fill ? 1 : 0;
  for (let it = 0; it < 5; it++) { const B = new Uint8Array(A); for (let y = 2; y < m.h - 2; y++) for (let x = 2; x < m.w - 2; x++) { let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (A[(y + dy) * m.w + x + dx]) n++; B[y * m.w + x] = n >= 5 ? 1 : 0; } A.set(B); }
  for (let i = 0; i < A.length; i++) if (A[i]) m.tiles[i] = R() < .3 ? 2 : 1;
  // en büyük bölgeyi bul, gerisini kapat
  const lab = new Int32Array(m.w * m.h).fill(-1); let best = -1, bestN = 0, bestI = 0, id = 0;
  for (let i = 0; i < A.length; i++) { if (!WALK(m.tiles[i]) || lab[i] >= 0) continue; const q = [i]; lab[i] = id; let n = 0; while (q.length) { const j = q.pop(); n++; const x = j % m.w, y = (j / m.w) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (y + dy) * m.w + x + dx; if (lab[k] < 0 && WALK(m.tiles[k])) { lab[k] = id; q.push(k); } } } if (n > bestN) { bestN = n; best = id; bestI = i; } id++; }
  for (let i = 0; i < A.length; i++) if (WALK(m.tiles[i]) && lab[i] !== best) m.tiles[i] = 0;
  // "oda" = birbirinden uzak örnek noktalar; başlangıç → en uzak nokta (boss mağarası)
  const cells = []; for (let i = 0; i < A.length; i++) if (lab[i] === best) cells.push(i);
  const pts = []; for (let t = 0; t < 600 && pts.length < 12; t++) { const i = cells[(R() * cells.length) | 0], x = i % m.w, y = (i / m.w) | 0; if (pts.every(p => Math.hypot(p.cx - x, p.cy - y) > 13)) pts.push({ cx: x, cy: y }); }
  const st = pts[0]; pts.sort((a, b) => Math.hypot(a.cx - st.cx, a.cy - st.cy) - Math.hypot(b.cx - st.cx, b.cy - st.cy));
  const order = [pts.shift()]; while (pts.length) { const L = order[order.length - 1]; let bi = 0, bd = 1e9; pts.forEach((r, i) => { const d = Math.hypot(r.cx - L.cx, r.cy - L.cy); if (d < bd) { bd = d; bi = i; } }); order.push(pts.splice(bi, 1)[0]); }
  const boss = order[order.length - 1];
  for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (x * x + y * y <= 49 - R() * 8) { const tx = boss.cx + x, ty = boss.cy + y; if (tx > 1 && ty > 1 && tx < m.w - 2 && ty < m.h - 2) set(m, tx, ty, 1); }
  for (const r of order) { r.w = 8; r.h = 8; r.x = r.cx - 4; r.y = r.cy - 4; } boss.x = boss.cx - 7; boss.y = boss.cy - 7; boss.w = boss.h = 14;
  // ejder yuvası: lav gölleri (yürünmez)
  if (def.theme === 5) for (let k = 0; k < 10; k++) { const r = order[1 + ((R() * (order.length - 2)) | 0)]; if (!r) break; const lx = r.cx + ri(-3, 3), ly = r.cy + ri(-3, 3), rr = 1 + R() * 1.6; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= rr * rr && Math.hypot(lx + x - r.cx, ly + y - r.cy) > 2 && WALK(get(m, lx + x, ly + y))) set(m, lx + x, ly + y, 3); }
  return { m, order };
}
/** v25: dar geçidin ağzına denk gelen mangal/sütun/sandık yolu kesiyordu (2. zindanda her 4 haritadan 1'inde boss odası kapalıydı) → kesen engel kaldırılır */
export function unblock(m) {
  const W2 = m.w, T = m.tiles, N = T.length, D4 = [1, -1, W2, -W2], S0 = (m.spawn.y / 2 | 0) * W2 + (m.spawn.x / 2 | 0); let cut = 0;
  for (let go = 1; go;) { go = 0; const s = new Uint8Array(N), par = new Int32Array(N).fill(-1), q = [S0]; s[S0] = 1; for (let k = 0; k < q.length; k++) for (const d of D4) { const j = q[k] + d; if (!s[j] && WALK(T[j])) { s[j] = 1; q.push(j); } }
    for (let k = 0; k < q.length && !go; k++) for (const d of D4) { const j = q[k] + d, x = j % W2; if (s[j] || par[j] >= 0 || x < 2 || x > W2 - 3 || j < W2 * 2 || j >= N - W2 * 2) continue; par[j] = q[k]; if (!WALK(T[j])) { q.push(j); continue; }
      for (let i = q[k]; !s[i]; i = par[i]) { T[i] = 1; cut = 1; m.props = m.props.filter(p => !(/^(pillar|brazier)$/.test(p.k) && (p.y / 2 | 0) * W2 + (p.x / 2 | 0) === i)); } go = 1; break; } } // en kısa kopukluğu aç, baştan tara
  if (cut) m.props.forEach((p, i) => p.i = i);
}
export function genDungeon(def) {
  if ([3, 4, 5].includes(def.theme)) { const { m, order } = genCave(def); if (['frostking', 'mushking', 'ashdragon', 'ashking', 'raidboss', 'warlord'].includes(def.boss)) { const b = order[order.length - 1], ox = b.cx, oy = b.cy, cl = (v, n) => Math.max(9, Math.min(n - 10, v)); b.cx = cl(ox, m.w); b.cy = cl(oy, m.h); b.x += b.cx - ox; b.y += b.cy - oy; for (let q = 0; q <= 12; q++) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) set(m, Math.round(b.cx + (ox - b.cx) * q / 12) + i, Math.round(b.cy + (oy - b.cy) * q / 12) + j, 1); for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (Math.hypot(x, y) <= 6.3 && b.cx + x > 1 && b.cy + y > 1 && b.cx + x < m.w - 2 && b.cy + y < m.h - 2) set(m, b.cx + x, b.cy + y, 1); } /* v28: Hrimvald'ın yuvarlak salonu, sütun dövüşü için açık */ return dressDungeon(def, m, order); }
  // tema başına yerleşim: 0 mahzen (oda+koridor), 1 katakomb (çok küçük oda, dar dolambaçlı koridor), 2 cehennem (az ama dev arena, geniş geçit, lav)
  const L = [{ n: 12, a: 6, b: 12, cw: 2 }, { n: 18, a: 4, b: 7, cw: 1 }, { n: 8, a: 11, b: 16, cw: 4 }][def.theme] || { n: 12, a: 6, b: 12, cw: 2 };
  const m = mk(def.w, def.h, 0), rooms = [];
  for (let tries = 0; tries < 600 && rooms.length < L.n; tries++) {
    const w = ri(L.a, L.b), h = ri(L.a, L.b), x = ri(2, m.w - w - 3), y = ri(2, m.h - h - 3);
    if (rooms.some(r => x < r.x + r.w + 3 && x + w + 3 > r.x && y < r.y + r.h + 3 && y + h + 3 > r.y)) continue;
    rooms.push({ x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1) });
  }
  // sırala: en yakın komşu zinciri
  const order = [rooms.shift()];
  while (rooms.length) {
    const L = order[order.length - 1]; let bi = 0, bd = 1e9;
    rooms.forEach((r, i) => { const d = Math.hypot(r.cx - L.cx, r.cy - L.cy); if (d < bd) { bd = d; bi = i; } });
    order.push(rooms.splice(bi, 1)[0]);
  }
  // oda biçimleri: mağara temalarında (3,4) organik, diğerlerinde dikdörtgen/oval/haç/sütunlu karışık
  const cave = false, shapes = def.theme === 1 ? ['rect'] : def.theme === 2 ? ['oval', 'blob', 'oval'] : ['rect', 'rect', 'oval', 'cross', 'hall'];
  for (const r of order) { const sh = pick3(shapes), rx = r.w / 2, ry = r.h / 2;
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      const nx = (x + .5 - r.x - rx) / rx, ny = (y + .5 - r.y - ry) / ry; let ok = true;
      if (sh === 'oval') ok = nx * nx + ny * ny <= 1.05; else if (sh === 'blob') ok = nx * nx + ny * ny <= .8 + R() * .45; else if (sh === 'cross') ok = Math.abs(nx) < .45 || Math.abs(ny) < .45;
      else if (sh === 'hall') ok = !(Math.abs(nx) < .5 && Math.abs(ny) < .5 && (x + y) % 3 === 0 && r.w > 8);
      if (ok) set(m, x, y, R() < .3 ? 2 : 1); }
    set(m, r.cx, r.cy, 1); }
  const cw = L.cw, carve = (x, y) => { const o = def.theme === 2 ? (R() * 2 | 0) - 1 : 0; for (let dy = 0; dy < cw; dy++) for (let dx = 0; dx < cw; dx++) if (get(m, x + dx + o, y + dy + o) === 0 && x + dx + o > 0 && y + dy + o > 0 && x + dx + o < m.w - 1 && y + dy + o < m.h - 1) set(m, x + dx + o, y + dy + o, 1); };
  for (let i = 1; i < order.length; i++) {
    const a = order[i - 1], b = order[i]; let x = a.cx, y = a.cy;
    if (def.theme === 1) { // katakomb: dolambaçlı dar geçit
      let g = 0; while ((x !== b.cx || y !== b.cy) && g++ < 600) { carve(x, y); if (R() < .3) { const d = R() < .5; if (d && x !== b.cx) x += Math.sign(b.cx - x); else if (y !== b.cy) y += Math.sign(b.cy - y); else x += Math.sign(b.cx - x); } else if (R() < .5 && x !== b.cx) x += Math.sign(b.cx - x); else if (y !== b.cy) y += Math.sign(b.cy - y); else x += Math.sign(b.cx - x); } continue; }
    const hFirst = R() < .5;
    if (hFirst) { while (x !== b.cx) { carve(x, y); x += Math.sign(b.cx - x); } while (y !== b.cy) { carve(x, y); y += Math.sign(b.cy - y); } }
    else { while (y !== b.cy) { carve(x, y); y += Math.sign(b.cy - y); } while (x !== b.cx) { carve(x, y); x += Math.sign(b.cx - x); } }
  }
  // ekstra döngü bağlantısı
  if (def.theme === 1) for (let k = 0; k < 3; k++) { const a = order[ri(0, order.length - 1)], b = order[ri(0, order.length - 1)]; let x = a.cx, y = a.cy; while (x !== b.cx) { carve(x, y); x += Math.sign(b.cx - x); } while (y !== b.cy) { carve(x, y); y += Math.sign(b.cy - y); } }
  if (order.length > 5) { const a = order[1], b = order[order.length - 2]; let x = a.cx, y = a.cy; while (x !== b.cx) { carve(x, y); x += Math.sign(b.cx - x); } while (y !== b.cy) { carve(x, y); y += Math.sign(b.cy - y); } }
  // mağara/cehennem/ejder temaları: köşeleri yontarak organik mağara kenarı (yalnız zemin ekler, bağlantı bozulmaz)
  if (def.theme === 2) for (let it = 0; it < 2; it++) { const add = [];
    for (let y = 2; y < m.h - 2; y++) for (let x = 2; x < m.w - 2; x++) if (get(m, x, y) === 0) { let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (WALK(get(m, x + dx, y + dy))) n++; if (n >= 5 || n >= 3 && R() < .18) add.push([x, y]); }
    for (const [x, y] of add) set(m, x, y, 1); }
  { const boss = order[order.length - 1];
  // boss odasını büyüt
  for (let y = boss.y - 2; y < boss.y + boss.h + 2; y++) for (let x = boss.x - 2; x < boss.x + boss.w + 2; x++) if (x > 1 && y > 1 && x < m.w - 2 && y < m.h - 2) set(m, x, y, 1);
  boss.x -= 2; boss.y -= 2; boss.w += 4; boss.h += 4; }
  // cehennem: arenalarda lav gölleri (orta açık kalır)
  if (def.theme === 2) for (const r of order.slice(1, -1)) for (let k = 0; k < 2; k++) { const lx = ri(r.x + 2, r.x + r.w - 3), ly = ri(r.y + 2, r.y + r.h - 3), rr = 1.2 + R() * 1.5; if (Math.hypot(lx - r.cx, ly - r.cy) < 3) continue; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= rr * rr && WALK(get(m, lx + x, ly + y))) set(m, lx + x, ly + y, 3); }
  return dressDungeon(def, m, order);
}
function dressDungeon(def, m, order) {
  const start = order[0], boss = order[order.length - 1];
  for (const r of order) {
    if (r.w >= 9 && r.h >= 9 && r !== start) for (const [px, py] of [[r.x + 2, r.y + 2], [r.x + r.w - 3, r.y + 2], [r.x + 2, r.y + r.h - 3], [r.x + r.w - 3, r.y + r.h - 3]]) if (WALK(get(m, px, py))) prop(m, 'pillar', px, py, true);
    for (const [px, py] of [[r.x, r.y], [r.x + r.w - 1, r.y + r.h - 1]]) if (WALK(get(m, px, py))) prop(m, 'brazier', px, py, true);
    for (let k = 0, nb = def.theme === 1 ? 9 : def.theme >= 3 ? 2 : 4; k < nb; k++) { const x = ri(r.x, r.x + r.w - 1), y = ri(r.y, r.y + r.h - 1); if (WALK(get(m, x, y))) prop(m, R() < .5 ? 'bones' : 'skull', x, y, false, { r: R() * 6.28 }); }
    if (r !== start && r !== boss && R() < .4) { const x = ri(r.x + 1, r.x + r.w - 2), y = ri(r.y + 1, r.y + r.h - 2); if (WALK(get(m, x, y))) prop(m, 'chest', x, y, true, { r: R() * 6.28 }); }
    if (r !== start && r !== boss) for (let k = 0, n = 2 + ((R() * 3) | 0); k < n; k++) { const x = ri(r.x + 1, r.x + r.w - 2), y = ri(r.y + 1, r.y + r.h - 2); if (WALK(get(m, x, y))) prop(m, 'urn', x + (R() - .5) * .5, y + (R() - .5) * .5, false, R() < .2 ? { r: R() * 6.28, keg: 1 } : { r: R() * 6.28 }); } // kırılabilir küpler, barut fıçıları (Grim Dawn)
  }
  // v25 sahne parçaları: lahit, kırık sütun, mum öbeği, zemin mührü. Engel yalnız çevresi tümüyle boş karoya konur → yol asla kapanmaz
  const sc = [], free = (x0, y0, x1, y1) => { for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if (!WALK(get(m, x, y)) || m.props.some(p => (p.x / 2 | 0) === x && (p.y / 2 | 0) === y)) return false; return true; };
  // v25 bölgeye özel gerçek modeller: geniş odalarda sahne, duvar diplerinde tek parça. Engel yalnız çevresi boş karoya konur
  const DS = DUN_SC[def.theme] || DUN_SC[0], blk = (x, y, b) => { if (b <= 0) return; const n = b > 1.2 ? 1 : 0; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (WALK(get(m, (x / 2 | 0) + i, (y / 2 | 0) + j))) set(m, (x / 2 | 0) + i, (y / 2 | 0) + j, 6); };
  const SM = new Set(['bones', 'skull']), open = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!WALK(get(m, x + i, y + j))) return false; return !m.props.some(p => !SM.has(p.k) && Math.hypot(p.x - W(x), p.y - W(y)) < 2.4); }, clr = (x, y, d) => { for (const p of m.props) if (SM.has(p.k) && Math.hypot(p.x - x, p.y - y) < d) { p.k = 'deco'; p.m = 'e_skull'; p.s = .9; } }; // mahzende kemik yığını yerine gerçek kafatası
  let nsc = 0; for (const r of order) { if (r === start || r === boss) continue; const cx = r.x + (r.w >> 1), cy = r.y + (r.h >> 1);
    if (nsc < 2 && Math.min(r.w, r.h) >= 8 && !r.kind) { const k = pick3(DS[0]), P = placeScene(k, W(cx), W(cy), ((R() * 4) | 0) * 1.5708); if (P.every(([, x, y, , , b]) => b <= 0 || WALK(get(m, x / 2 | 0, y / 2 | 0)))) { nsc++; for (const [mm, x, y, a, s, b] of P) { m.props.push({ i: m.props.length, k: 'deco', x, y, m: mm, s, r: a }); blk(x, y, b); } continue; } }
    for (let k = 0, n = 0; k < 14 && n < 2; k++) { const x = ri(r.x + 1, r.x + r.w - 2), y = ri(r.y + 1, r.y + r.h - 2); if (Math.hypot(x - cx, y - cy) < Math.min(2.6, Math.min(r.w, r.h) * .28) || !open(x, y)) continue; n++; clr(W(x), W(y), 1.5); set(m, x, y, 6); m.props.push({ i: m.props.length, k: 'deco', x: W(x), y: W(y), m: pick3(DS[1]), s: 1, r: Math.atan2(cx - x, cy - y) }); } }
  if (def.theme < 3 || def.theme === 5) for (const r of order) { const cx = r.x + (r.w >> 1), cy = r.y + (r.h >> 1); if (r === boss) sc.push(W(cx), W(cy), 5, Math.min(r.w, r.h, 11) * 1.4);
    for (let k = 0, n = Math.min(12, r.w * r.h / 8 | 0); k < n; k++) { const x = ri(r.x + 1, r.x + r.w - 2), y = ri(r.y + 1, r.y + r.h - 2); if (Math.hypot(x - cx, y - cy) < (r === boss ? 4.5 : 2.6)) continue; const t = R(), v = R() < .5, lz = t < (def.theme === 1 ? .6 : .35);
      if (lz ? !free(x, y, x + (v ? 0 : 1), y + (v ? 1 : 0)) : !free(x, y, x, y)) continue; set(m, x, y, 6); if (lz) set(m, x + (v ? 0 : 1), y + (v ? 1 : 0), 6);
      if (lz) sc.push(W(x) + (v ? 0 : 1), W(y) + (v ? 1 : 0), R() < .45 ? 1 : 0, v ? 1.571 : 0); else sc.push(W(x), W(y), R() < .6 ? 2 : 3, +(R() * 6.28).toFixed(2)); if (R() < .55) sc.push(W(x) + (lz ? (v ? 1.15 : 2.1) : .95), W(y) + (lz ? (v ? 2.1 : 1.15) : .7), 4, 0); } }
  if (sc.length) prop(m, 'scene', start.x + (start.w >> 1), start.y + (start.h >> 1), false, { r: 0, c: sc });
  // v10.2 tema süslemesi (Poly Haven CC0): büyük eşyalar duvar dibine, küçükler aralarına; hiçbiri yolu kapatmaz
  const DECO = [
    [['GothicCabinet_01', 'WoodenTable_01', 'wooden_barrels_01', 'wine_barrel_01', 'e_barrel', 'e_shelf', 'GothicBed_01', 'vintage_wooden_drawer_01', 'wooden_table_02', 'ladder_sectioned_01'], ['wooden_bowl_01', 'wooden_lantern_01', 'wooden_hammer_01', 'wooden_bucket_02', 'wicker_basket_02', 'e_jug1', 'wooden_candlestick', 'wooden_stool_02', 'folding_wooden_stool', 'book_encyclopedia_set_01', 'brass_diya_lantern', 'street_rat']],
    [['GothicCommode_01', 'gothic_statue', 'gothic_coffee_table', 'large_castle_door', 'large_iron_gate', 'WoodenTable_03'], ['ornate_medieval_dagger', 'brass_vase_01', 'brass_vase_02', 'wooden_candlestick', 'kite_shield', 'lion_head', 'brass_vase_03', 'brass_vase_04', 'brass_pot_02', 'brass_pan_01']],
    [['bull_head', 'horse_head', 'kite_shield', 'e_barrel', 'cannon_01'], ['hatchet', 'wooden_axe_02', 'wooden_handle_saber', 'ornate_war_hammer', 'ornate_medieval_mace', 'antique_estoc', 'wooden_axe', 'e_jug1', 'street_rat']],
    [['coast_rocks_01', 'rock_09', 'boulder_01', 'dead_quiver_branch_02', 'gothic_statue'], ['kite_shield', 'antique_estoc', 'wooden_axe_03', 'hatchet', 'ornate_war_hammer']],
    [['tree_stump_02', 'root_cluster_01', 'tree_small_02', 'dead_quiver_branch_02', 'coast_rocks_05', 'fir_sapling_medium', 'pine_sapling_medium'], ['moss_01', 'fern_02', 'wicker_basket_02', 'weed_plant_02', 'dry_branches_medium_01']],
    [['gothic_statue', 'coast_rocks_05', 'rock_09', 'boulder_01', 'dead_quiver_branch_02', 'bull_head'], ['ornate_medieval_mace', 'kite_shield', 'wooden_axe_03', 'antique_estoc', 'ornate_war_hammer', 'hatchet']],
  ][def.theme] || [[], []];
  for (const r of order) { if (r === start) continue;
    const edge = []; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { if (!WALK(get(m, x, y))) continue; const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => get(m, x + dx, y + dy) === 0); if (n) edge.push([x, y, Math.atan2(-n[0], -n[1])]); }
    for (let k = 0, nb = Math.min(edge.length, 2 + ((R() * 3) | 0)); k < nb && DECO[0].length; k++) { const [x, y, a] = edge.splice((R() * edge.length) | 0, 1)[0]; prop(m, 'deco', x, y, false, { g: 1, m: pick3(DECO[0]), h: 1.5 + R() * .7, r: a }); }
    for (let k = 0, nb = 2 + ((R() * 4) | 0); k < nb && DECO[1].length; k++) { const x = ri(r.x + 1, r.x + r.w - 2), y = ri(r.y + 1, r.y + r.h - 2); if (WALK(get(m, x, y))) prop(m, 'deco', x + (R() - .5) * .6, y + (R() - .5) * .6, false, { g: 1, m: pick3(DECO[1]), h: .4 + R() * .45, r: R() * 6.28 }); } }
  // v9.8 oda olayları (Diablo/Grim Dawn): tapınak, pusu, şampiyon, hazine kasası — her zindan farklı akar
  const mids = order.filter(r => r !== start && r !== boss).sort(() => R() - .5);
  mids.forEach((r, i) => { r.kind = i < 2 ? 'shrine' : i < 4 ? 'ambush' : i < 5 ? 'champion' : i < 6 && R() < .6 ? 'vault' : '';
    if (r.kind === 'shrine' && WALK(get(m, r.cx, r.cy))) prop(m, 'shrine', r.cx, r.cy, true, { s: pick3(['fury', 'swift', 'iron', 'blood']) });
    if (r.kind === 'vault') for (const dx of [-1, 1]) if (WALK(get(m, r.cx + dx, r.cy))) prop(m, 'chest', r.cx + dx, r.cy, true, { ev: 1, r: 0 }); });
  prop(m, 'exitportal', start.cx, start.cy - 2, true);
  if (!def.boss && WALK(get(m, boss.cx, boss.cy))) prop(m, 'stairs', boss.cx, boss.cy, true); // ara kat: aşağı inen merdiven
  m.spawn = { x: W(start.cx), y: W(start.cy) };
  m.rooms = order.map(r => ({ x: W(r.x), y: W(r.y), w: r.w * TILE, h: r.h * TILE, cx: W(r.cx), cy: W(r.cy), kind: r.kind || '' }));
  m.bossRoom = m.rooms[m.rooms.length - 1];
  unblock(m); return m;
}

/** Şeytan Meydanı: açık, sütunlu, mangallı kare arena (etkinlik) */
export function genArena(def) {
  const m = mk(def.w, def.h, 0); for (let y = 2; y < m.h - 2; y++) for (let x = 2; x < m.w - 2; x++) set(m, x, y, R() < .3 ? 2 : 1);
  const c = m.w >> 1; for (const [dx, dy] of [[-6, -6], [6, -6], [-6, 6], [6, 6], [-10, 0], [10, 0], [0, -10], [0, 10]]) prop(m, 'pillar', c + dx, c + dy, true);
  for (const [dx, dy] of def.pvp ? [[-12, -12], [12, -12], [-12, 12], [12, 12]] : [[-12, -12], [12, -12], [-12, 12], [12, 12], [-4, -7], [4, -7], [-7, 5], [7, 5]]) prop(m, 'brazier', c + dx, c + dy, true);
  m.spawn = { x: W(c), y: W(c) }; m.rooms = [{ x: 2, y: 2, w: m.w - 4, h: m.h - 4, cx: W(c), cy: W(c) }]; m.bossRoom = null; if (!def.pvp) arenaDress(def, m); return m;
}
/** v28: meydanların hikâyesi köşelerde (yakından geçilir, ortayı kapatmaz); göletler dövüşün aracı: m.gol → sim GL.fixed */
const ARENA = { raid: { sc: ['kurban', 'infaz', 'mezarlik', 'kurban'], gol: [] }, ds: { sc: ['rune', 'kurban', 'infaz', 'ejder'], gol: [['kor', -5.4, 1, 3], ['kor', 5.4, 1, 3], ['kor', 0, -6.4, 3.2]] }, bc: { sc: ['mezarlik', 'infaz', 'tapinak', 'mezarlik'], gol: [['zift', -5.4, -1.5, 3.2], ['zift', 5.4, -1.5, 3.2], ['zift', 0, 6, 3.2]] } };
function arenaDress(def, m) { const A = def.raid ? ARENA.raid : def.theme === 1 ? ARENA.bc : ARENA.ds, c = m.w >> 1, q = c - 6.5, put = (k, x, y, s, r, b) => { const tx = x / 2 | 0, ty = y / 2 | 0; if (!WALK(get(m, tx, ty)) || m.props.some(p => p.k !== 'deco' && Math.hypot(p.x - x, p.y - y) < 1.6 + b)) return; m.props.push({ i: m.props.length, k: 'deco', x, y, m: k, s, r }); if (b > 0) { const n = b > 1.2 ? 1 : 0; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (WALK(get(m, tx + i, ty + j))) set(m, tx + i, ty + j, 6); } };
  A.sc.forEach((k, i) => { const a = i * 1.5708 + .7854, x = W(c) + Math.sign(Math.cos(a)) * q * 2, y = W(c) + Math.sign(Math.sin(a)) * q * 2; for (const [mm, X, Y, rr, s, b] of placeScene(k, x, y, a - 1.5708)) put(mm, X, Y, s, rr, b); });
  const S = DUN_SC[def.theme][1]; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + .26, t = (c - 3.4) * 2; if (i % 3 !== 1) put(S[i % S.length], W(c) + Math.max(-1, Math.min(1, Math.cos(a) * 1.35)) * t, W(c) + Math.max(-1, Math.min(1, Math.sin(a) * 1.35)) * t, 1, -a - 1.5708, .8); }
  m.gol = A.gol.map(([k, dx, dy, rr]) => [k, W(c) + dx * 2, W(c) + dy * 2, rr]); unblock(m); }
