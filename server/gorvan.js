// v27 Kasap Gorvan: ezberlenebilir, okunur, karşılık verilebilir dövüş. Her hamlenin bir boşluğu ve bir cezası var.
//   satır üçlemesi → üçüncüsü yere saplanır (açık kalır) · kanca → masanın arkasına saklan, masaya takılır
//   hücum → duvara çarptır, sersemler · yemek → vurup yarıda kes, yoksa iyileşir · köz çarkı → kolların arasında dön
import { elifAid } from './mahzen.js';
const O = { 1: ['satir', 'kanca', 'satir', 'hucum'], 2: ['hucum', 'yemek', 'satir', 'kanca'], 3: ['cark', 'satir', 'hucum', 'yemek', 'kanca'] };
const tables = z => z.props.filter(o => o.br && !z.opened.has(o.i));
/** v27: Gorvan çok konuşmaz — aynı sözü 35 sn, herhangi bir sözü 6 sn geçmeden yinelemez; susunca hamleyi hırıltısı ve yer işareti anlatır */
function utter(A, z, m, ls) { const t = A.now(), S = m.saidT ||= {}, q = ls.filter(l => t - (S[l] ?? -99) > 35); if (!q.length || t - (m.gvSay ?? -99) < 6) return; const s = A.pick(q); S[s] = m.gvSay = t; A.fx(z, { k: 'say', id: m.id, s, b: 1 }); }
/** açık kalma penceresi: durur, %30 fazla hasar alır, sersemleme çubuğu dolar */
export function open(A, z, m, t, say) { m.stunT = Math.max(m.stunT || 0, t); m.vulnT = Math.max(m.vulnT || 0, t); m.vulnP = Math.max(30, m.vulnP || 0); A.fx(z, { k: 'open', id: m.id, t }); const S = m.saidT ||= {}, n = A.now(); if (say && n - (S[say] ?? -99) > 35) { S[say] = n; A.fx(z, { k: 'say', id: m.id, s: say, b: 1 }); } }
const ang = (m, t) => Math.atan2(t.y - m.y, t.x - m.x), face = (A, z, m) => A.fx(z, { k: 'atk', id: m.id });
/** hz: istemciye gerilme başlat — klibin vuruş karesi t saniye sonraya denk gelir */
export const hz = (A, z, m, c, t) => A.fx(z, { k: 'hz', id: m.id, c, t });
const MOVE = {
  satir(A, z, F, m, t) { if (A.dist(m, t) > 7.5) return 0; const n = m.ph40 ? 4 : 3, trick = F.dodge >= 2; let T = 0; F.hitN = 0; m.stunT = .85 + (n - 1) * .62 + (trick ? .4 : 0) + .1;
    utter(A, z, m, trick ? ['Alıştın mı? Bak şimdi…', 'Acele etme. Et bekledikçe yumuşar.'] : ['Doğra! Doğra! DOĞRA!', 'Kemiğine kadar doğrayacağım!', 'Satırım bu gece hâlâ aç!']);
    for (let i = 0; i < n; i++) { const tell = i ? .55 : .8, w = i === n - 1 && trick ? .4 : 0; A.later(T + w, () => { if (!m.alive || m.stagOn > A.now()) return; const a = ang(m, t); m.face = a; hz(A, z, m, i === n - 1 ? 'Slam' : 'Attack', tell); A.cone(z, m, a, i === n - 1 ? .5 : .85, i === n - 1 ? 8 : 5.6, tell, 15 * A.scale(m.lvl) * (i === n - 1 ? 1.4 : 1)); A.later(tell, () => m.alive && face(A, z, m)); }); T += tell + .07; }
    const h0 = t.hp; A.later(T + .5 + (trick ? .4 : 0), () => { if (!m.alive || m.stagOn > A.now()) return; F.dodge = t.hp >= h0 * .97 ? (F.dodge || 0) + 1 : 0; open(A, z, m, 1.7); A.fx(z, { k: 'stuck', x: m.x + Math.cos(m.face || 0) * 2, y: m.y + Math.sin(m.face || 0) * 2 }); }); return T + 3.4; },
  kanca(A, z, F, m, t) { const d = A.dist(m, t); if (d < 4) return 0; const a = ang(m, t), l = Math.min(18, d + 2), ca = Math.cos(a), sa = Math.sin(a); m.face = a; m.stunT = 1.15; utter(A, z, m, ['Gel bakalım, gel soframa!', 'Kanca bu gece seni seçti!']); A.fx(z, { k: 'line', x: m.x, y: m.y, a, l, t: .95, w: 1, c: 0xaa2200 }); hz(A, z, m, 'Kanca', .95);
    A.later(.95, () => { if (!m.alive || m.stagOn > A.now()) return; const on = (o, w) => { const x = o.x - m.x, y = o.y - m.y, s = x * ca + y * sa; return s > 1 && s < l && Math.abs(y * ca - x * sa) < w ? s : 0; }; let tb = null, td = 1e9; for (const o of tables(z)) { const s = on(o, 1.9); if (s && s < td) { td = s; tb = o; } }
      let hit = null, hd = 1e9; for (const p of z.players) { if (p.dead) continue; const s = on(p, 1.1); if (s && s < hd) { hd = s; hit = p; } } face(A, z, m);
      if (tb && td < hd) { A.fx(z, { k: 'hook', x: m.x, y: m.y, a, l: td }); A.smash(z, tb); A.stag(z, m, 30); open(A, z, m, 2, 'Masamı kırdın! Masamı!'); return; }
      A.fx(z, { k: 'hook', x: m.x, y: m.y, a, l: hit ? hd : l }); if (!hit) return; A.pullTo(z, hit, m.x + ca * 1.9, m.y + sa * 1.9); A.hurtP(z, hit, 14 * A.scale(m.lvl), m); hit.rootT = .6; F.next = 'satir'; F.cd = .5; }); return 3; },
  hucum(A, z, F, m, t) { const a = ang(m, t), ca = Math.cos(a), sa = Math.sin(a); let l = 0; while (l < 26 && A.free(z, m.x + ca * (l + .5), m.y + sa * (l + .5), 1)) l += .5; if (l < 5) return 0; m.face = a; utter(A, z, m, ['ÇEKİL SOFRAMDAN!', 'Seni duvara yapıştıracağım!', 'Kaçan etin tadı başka olur!']); A.fx(z, { k: 'snd', n: 'gv_charge', x: m.x, y: m.y }); A.fx(z, { k: 'snd', n: 'gv_growl', x: m.x, y: m.y }); A.fx(z, { k: 'line', x: m.x, y: m.y, a, l, t: 1, w: 2.6, c: 0xff4a10 }); hz(A, z, m, 'Roar', .7);
    F.act = { k: 'hucum', w: 1, a, l, hit: new Set() }; return 4.5; },
  yemek(A, z, F, m) { let g = null, gd = 1e9; for (const q of z.mons.values()) if (q.alive && q !== m && !q.pvp) { const d = A.dist(q, m); if (d < gd && d < 18) { gd = d; g = q; } } if (!g) { const a = Math.random() * 6.28; g = A.mon(z, 'zombie', m.x + Math.cos(a) * 7, m.y + Math.sin(a) * 7, m.lvl, 0, 1); if (!g) return 0; } utter(A, z, m, ['Acıktım. Sen… gel buraya.', 'Bir lokma daha, sonra sıra sende.']); F.act = { k: 'yemek', g, t: 0, n: 0 }; return 5; },
  cark(A, z, F, m) { const R = z.bossRoom; utter(A, z, m, ['Közler! Sofrayı ısıtın!', 'Ocak soğudu, biraz daha köz atın!']); F.act = { k: 'cark', x: R.cx, y: R.cy, t: 0 }; return 4; } };
/** süren hamleler (hücum koşusu, yemek, çark) */
function run(A, z, F, m, dt) { const c = F.act; if (m.stagOn > A.now()) { F.act = null; return false; }
  if (c.k === 'hucum') { if ((c.w -= dt) > 0) return true; const st = 17 * dt, ca = Math.cos(c.a), sa = Math.sin(c.a), nx = m.x + ca * st, ny = m.y + sa * st; c.l -= st; m.face = c.a;
    for (const o of tables(z)) if (Math.hypot(o.x - nx, o.y - ny) < 3) A.smash(z, o);
    for (const p of z.players) if (!p.dead && !c.hit.has(p) && Math.hypot(p.x - nx, p.y - ny) < 1.9) { c.hit.add(p); A.hurtP(z, p, 20 * A.scale(m.lvl), m); A.shove(z, p, Math.cos(c.a + (Math.random() < .5 ? 1.2 : -1.2)) * 3, Math.sin(c.a + 1.2) * 3); }
    if (A.free(z, nx, ny, .9)) { m.x = nx; m.y = ny; if ((c.f = (c.f || 0) + dt) > .12) { c.f = 0; A.fx(z, { k: 'dust', x: nx, y: ny }); } if (c.l > 0) return true; }
    F.act = null; A.fx(z, { k: 'boom', x: m.x + ca * 1.5, y: m.y + sa * 1.5, r: 3, c: 0x9a8468, shake: 1, meteor: 1 }); if (!c.hit.size) { A.stag(z, m, 35); open(A, z, m, 2.6, 'Dişlerim… dişlerimi kırdın!'); } else open(A, z, m, .8); return true; }
  if (c.k === 'yemek') { const g = c.g; if (!c.on) { if (!g.alive || (c.t += dt) > 5) { F.act = null; return false; } const d = A.dist(g, m), a = ang(m, g); if (d > 2.4) { A.move(z, m, Math.cos(a) * 6.2 * dt, Math.sin(a) * 6.2 * dt); m.face = a; return true; } c.on = 1; c.t = 0; c.h = m.hp; g.stunT = 9; A.kill(z, g); A.fx(z, { k: 'eat', id: m.id, x: m.x, y: m.y, t: 3.6 }); A.line(z, 'Gorvan yiyor! Vur, yoksa iyileşecek!'); }
    c.t += dt; if (c.h - m.hp > m.mhp * (z.players.size > 1 ? .05 : .035)) { F.act = null; A.stag(z, m, 25); open(A, z, m, 2.2, 'Lokmamı ağzımdan aldın!'); A.fx(z, { k: 'eatx', id: m.id }); return true; }
    if (c.t > (c.n + 1) * .9) { c.n++; const v = m.mhp * .02; m.hp = Math.min(m.mhp, m.hp + v); c.h += v; A.fx(z, { k: 'heal', id: m.id, x: m.x, y: m.y }); } if (c.n >= 4) { F.act = null; F.cd = 1.4; } return true; }
  // köz çarkı: ortaya yürür, satırı saplar; iki ateş kolu döner, yön yarıda tersine döner
  if (!c.on) { const d = Math.hypot(c.x - m.x, c.y - m.y); if (d > 1.2 && (c.t += dt) < 6) { const a = Math.atan2(c.y - m.y, c.x - m.x); A.move(z, m, Math.cos(a) * 7 * dt, Math.sin(a) * 7 * dt); return true; } c.on = 1; c.t = 0; hz(A, z, m, 'Slam', 1.1); c.x = m.x; c.y = m.y; c.a = Math.random() * 6.28; c.v = .62; c.L = 13; c.H = new Map(); A.fx(z, { k: 'wheel', id: m.id, x: c.x, y: c.y, a: c.a, v: c.v, l: c.L, w: 1.6, t: 11, r: 6.3 }); return true; }
  c.t += dt; if (c.t < 1.6) return true; const u = c.t - 1.6, h = 4.7, a = c.a + c.v * (u < h ? u : h - (u - h)); // istemci aynı formülü kullanır (fx.wheel)
  for (const p of z.players) { if (p.dead || (c.H.get(p) || 0) > c.t) continue; const x = p.x - c.x, y = p.y - c.y, r = Math.hypot(x, y); if (r < 1.6 || r > c.L) continue; if (Math.abs(-x * Math.sin(a) + y * Math.cos(a)) < .85) { c.H.set(p, c.t + .5); A.hurtP(z, p, 9 * A.scale(m.lvl), m); } }
  if (c.t >= 11) { F.act = null; open(A, z, m, 3, 'Köz söndü… içim üşüyor…'); } return true; }
/** boss beyni: true = bu kare meşgul */
export function gorvan(A, z, m, t, td, dt) { const F = z.feast, h = m.hp / m.mhp; if (F.act) return run(A, z, F, m, dt);
  const P = h < .4 ? 3 : h < .66 ? 2 : 1; if (P !== (F.P || 1)) { F.P = P; F.i = 0; F.cd = 1.2; m.stunT = 1.5; m.shieldT = 1.2; if (P > 1) m.ph70 = 1; if (P > 2) { m.ph40 = 1; m.enrage = true; } A.say(z, m, P === 2 ? 'p70' : 'p40'); A.fx(z, { k: 'phase', id: m.id, n: P }); A.fx(z, { k: 'snd', n: 'gv_growl', x: m.x, y: m.y }); return true; }
  if (!m.ph15 && h < .15) { m.ph15 = 1; A.say(z, m, 'p15'); F.cd = Math.min(F.cd, .6); A.later(1.4, () => m.alive && elifAid(A, z, m)); }
  F.cd = (F.cd ?? 2) - dt; if (F.cd > 0) return false; const L = O[P]; let k = F.next || L[(F.i = F.i || 0) % L.length]; if (k === 'satir' && td > 7.5) k = td > 11 ? 'hucum' : 'kanca'; // uzak duranı çeker ya da üstüne koşar
  const cd = MOVE[k](A, z, F, m, t); if (cd) A.tip(z, k); F.next = null; F.i++; F.cd = cd ? cd - (m.ph15 ? 1 : 0) : .3; return !!cd; }
