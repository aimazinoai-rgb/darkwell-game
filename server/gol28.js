// v28 yaşayan zemin: zindan odalarındaki göletler (buz, bataklık gazı, lav, zift) beceri elementine gerçekten tepki verir. Kural: temel saldırı tetiklemez, seçerek yapılır.
// Durum nesnenin kendisinde (pr.st), geç katılan oyuncu da doğru hâli görür. Görünüş: client/gol28.js. Olay: { k: 'gl', i, st, a: ne oldu }
import * as D from '../shared/data.js';
export const KIND = { 1: 'zift', 2: 'zift', 3: 'buz', 4: 'gaz', 5: 'kor' };
const HOT = { fire: 1, lightning: 1, holy: 1 }, HEAVY = { earth: 1, phys: 1, blood: 1, death: 1 }, hyp = Math.hypot, big = m => m.def.boss || m.elite;
const TIP = { buz: 'Donmuş gölet: ateş eritir, ağır darbe kırar. Suya düşeni yıldırım çarpar, soğuk olduğu yerde dondurur.', gaz: 'Bataklık gazı: ateş, yıldırım ya da kutsal ışık değerse patlar.', kor: 'Lav gölü: düşmanı içine savur. Soğuk üstünü taşa çevirir; taş kabuğa vurulunca lav fışkırır.', zift: 'Zift birikintisi: düşmanı yavaşlatır, ateş değince tutuşur.' };
export const inside = (g, e) => hyp(e.x - g.x, e.y - g.y) < g.rr * .92;
const mons = (z, g, k = .92) => [...z.mons.values()].filter(m => m.alive && !m.pvp && !m.def.plant && hyp(m.x - g.x, m.y - g.y) < g.rr * k + m.size * .3);
function set(A, z, g, st, t, a) { g.st = st; g.t = t; g.at = z.glT; A.fx(z, { k: 'gl', i: g.i, st, a }); }
/** oda ortasına yakın, tamamı yürünen ve hiçbir işlevli nesneye değmeyen yer */
export function place(z, add) {
  const kind = KIND[z.def.theme]; if (!kind || !z.rooms) return; z.gol = []; z.glT = 0; const T = 2, R = Math.random;
  const SUS = { deco: 1, bones: 1, skull: 1, urn: 1 };
  /* oda süs dolu: en az süs kaldıran yer seçilir; işlevli nesneye (sandık, tapınak, merdiven, mangal) ve duvara yaklaşılmaz. Dönüş: kalkacak süsler | null */
  const site = (x, y, r) => { for (let a = 0; a < 16; a++) for (const q of [0, .5, 1.05]) { const tx = (x + Math.cos(a * .393) * r * q) / T | 0, ty = (y + Math.sin(a * .393) * r * q) / T | 0, v = z.tiles[ty * z.w + tx]; if (v !== 1 && v !== 2 && v !== 6) return null; } if (hyp(z.spawn.x - x, z.spawn.y - y) < r + 7) return null; const out = []; for (const p of z.props) { if (p.k === 'yok') continue; const d = hyp(p.x - x, p.y - y); if (SUS[p.k]) { if (d < r + (p.k === 'deco' ? 1.5 : .6)) out.push(p); } else if (d < r + 1.8) return null; } return out; };
  for (const r of z.rooms) { if (r === z.rooms[0] || r === z.bossRoom || r.kind === 'shrine' || r.kind === 'vault' || z.gol.length >= 6 || R() < .2) continue; let best = null;
    for (let i = 0; i < 70; i++) { const rr = Math.min(3.8, Math.min(r.w, r.h) * .21) * (1 - (i % 5) * .08), x = r.cx + (R() - .5) * (r.w - rr * 2.4), y = r.cy + (R() - .5) * (r.h - rr * 2.4), o = site(x, y, rr); if (o && (!best || o.length < best.o.length)) best = { x, y, rr, o }; }
    if (!best || best.o.length > 6) continue; const { x, y, rr } = best; for (const p of best.o) p.k = 'yok';
    for (let ty = (y - rr) / T | 0; ty <= (y + rr) / T; ty++) for (let tx = (x - rr) / T | 0; tx <= (x + rr) / T; tx++) if (z.tiles[ty * z.w + tx] === 6) z.tiles[ty * z.w + tx] = 1;
    const g = add(z, 'gol', x, y, { m: kind, rr: +rr.toFixed(2), st: 0, r: 0 }); g.t = 0; g.own = null; z.gol.push(g); }
  let s = ''; for (const t of z.tiles) s += String.fromCharCode(t); z.tilesStr = btoa(s);
}
/** meydanlar: yeri haritada yazılı göletler */
export function fixed(z, add, L) { z.gol = []; z.glT = 0; for (const [m, x, y, rr] of L) { const g = add(z, 'gol', x, y, { m, rr, st: 0, r: 0 }); g.t = 0; g.own = null; z.gol.push(g); } }
/** beceri vuruşu ya da yere atış gölete değdi */
export function touch(A, z, p, x, y, el, mul = 1) {
  for (const g of z.gol) { if (hyp(x - g.x, y - g.y) > g.rr + .5 || z.glT - (g.at ?? -9) < .7) continue; g.own = p; const M = mons(z, g), hit = (k, el, c, f) => { for (const m of M) { A.hitMon(z, p, m, k * Math.min(1.6, Math.max(.6, mul)), { el, color: c, type: 'area', k28: 1 }, { noProc: 1, gl: 1 }); if (m.alive && f) f(m); } }, stun = (m, t) => { m.stunT = Math.max(m.stunT, big(m) ? t * .35 : t); };
    if (g.m === 'buz') { if (!g.st) { if (HOT[el] && el !== 'lightning') { set(A, z, g, 1, 16, 'erit'); hit(.5, 'fire', 0xffa060); } else if (HEAVY[el]) { set(A, z, g, 1, 16, 'kir'); hit(.9, 'phys', 0xbfd8e8, m => stun(m, 1)); } }
      else if (el === 'lightning') { set(A, z, g, 1, g.t, 'carp'); hit(1.5, 'lightning', 0xbfd0ff, m => stun(m, 1.1)); } else if (el === 'cold') { set(A, z, g, 0, 0, 'don'); hit(.7, 'cold', 0xa8d8f0, m => stun(m, 2)); } }
    else if (g.m === 'gaz') { if (!g.st && HOT[el]) { set(A, z, g, 1, 15, 'patla'); hit(2.1, 'fire', 0xff9040, m => { if (!big(m)) { const a = Math.atan2(m.y - g.y, m.x - g.x); m.charge = { vx: Math.cos(a) * 11, vy: Math.sin(a) * 11, t: .2, hit: new Set(), soft: 1, by: p }; } }); } }
    else if (g.m === 'kor') { if (!g.st) { if (el === 'cold') { set(A, z, g, 1, 14, 'tas'); hit(.6, 'cold', 0xa8b0b8, m => stun(m, 2.2)); } } else if (el !== 'cold') { set(A, z, g, 0, 0, 'fiskir'); hit(2.1, 'fire', 0xff6a20, m => stun(m, .6)); } }
    else if (!g.st && el === 'fire' || !g.st && HOT[el]) set(A, z, g, 1, 6.5, 'yak');
  }
}
/** göletin içindekiler: yavaşlar, yanar; durum süresi dolunca eski hâline döner */
export function tick(A, z, dt) {
  z.glT += dt; z.glK = (z.glK || 0) + dt; const beat = z.glK >= .5; if (beat) z.glK -= .5;
  for (const g of z.gol) { if (g.t > 0 && (g.t -= dt) <= 0) g.m === 'zift' && g.st === 1 ? set(A, z, g, 2, 22, 'son') : set(A, z, g, 0, 0, 'don0');
    if (!beat) continue; let near = 0; for (const p of z.players) { const d = hyp(p.x - g.x, p.y - g.y); if (d < 24) near = 1; if (d < g.rr + 4 && !p.dead) { const s = p.glS ||= {}; if (!s[g.m]) { s[g.m] = 1; A.tip(p, TIP[g.m]); } } }
    if (!near) continue; const hot = g.m === 'kor' && !g.st || g.m === 'zift' && g.st === 1, wet = g.m === 'buz' ? g.st === 1 : g.m === 'zift' ? g.st < 2 : g.m === 'gaz'; if (!hot && !wet) continue;
    const o = g.own && z.players.has(g.own) && !g.own.dead ? g.own : null; for (const m of mons(z, g)) { if (wet) { m.slowT = Math.max(m.slowT, .7); m.slowP = Math.max(m.slowT > .7 ? m.slowP : 0, big(m) ? 18 : 38); }
      if (hot) { const by = o || (m.target && m.target.stats ? m.target : null); if (by) A.damageMon(z, m, Math.min(m.mhp * (m.def.boss ? .002 : m.elite ? .009 : .03), (by.stats.dmg[0] + by.stats.dmg[1]) * .9 * (1 + (by.stats.dmgPct || 0) / 100)), false, by, { c: 0xff7020, el: 'fire', dot: 1 }); } }
    if (hot) for (const p of z.players) if (!p.dead && inside(g, p)) A.burn(z, p, p.stats.maxHp * .035);
  }
}
