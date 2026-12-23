// Oyun zevki ölçümü: 1. seviyeden başlayan oyuncunun ilk dakikaları. Kullanım: node test/pace.mjs [dakika] [kök klasör]
const MIN = +process.argv[2] || 10, ROOT = process.argv[3] || new URL('..', import.meta.url).pathname, DT = .05;
const { createSim } = await import(ROOT + '/server/sim.js'), D = await import(ROOT + '/shared/data.js');
export function pace(cls, seed) {
  let s = seed; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; const saves = {}, r = { drop: [0, 0, 0, 0, 0, 0], lv: [], death: 0, dang: 0, idle: 0, gap: 0, ups: 0, kills: 0, multi: 0 };
  const sim = createSim({ debug: true, send(c, m) { if (m.startsWith('{"t":"drop"')) { const d = JSON.parse(m).d; if (d.kind === 'item') { r.drop[d.item.rarity]++; Q.push(d); } } }, close() { }, save: (k, v) => saves[k] = v, load: k => saves[k] || null, list: () => [], log() { } }); const Q = [];
  sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'P' + cls, pass: '1234', cls, race: 'human' })); const p = [...sim._dbg.players.values()][0], bar = D.barOf(p, cls); sim._dbg.enterZone(p, 'wilds');
  let tk = 0, kt = 0, kd = 0, t = 0, last = 0, k0 = 0, lv = 1, dead = false, low = false, burst = 0, bt = 0; const val = i => i ? (i.rarity + 1) * (i.ilvl || 1) : 0;
  while (t < MIN * 60) { const z = p.zone; t += DT; if (p.dead) { if (!dead) r.death++; dead = true; sim.tick(DT); continue; } dead = false;
    if (!z || z.def.type !== 'wilds') { sim._dbg.enterZone(p, 'wilds'); continue; }
    if (p.lvl > lv) { lv = p.lvl; r.lv.push([lv, Math.round(t)]); } if ((tk = (tk || 0) + 1) % 40 === 0) { for (const k of bar) sim.message(1, JSON.stringify({ t: 'skillup', k })); const C = D.CLASSES[cls]; for (const k of [C.prim, C.prim, 'vit']) sim.message(1, JSON.stringify({ t: 'stat', k })); }
    while (Q.length) { const i = Q.shift().item; if (val(i) > val(p.eq[i.slot]) && (!i.cls || i.cls === cls)) { p.eq[i.slot] = i; r.ups++; sim._dbg.recalc(p); } }
    if ((p.kills || 0) > k0) { const n = p.kills - k0; k0 = p.kills; if (t - bt > 3) burst = 0; burst += n; bt = t; if (burst >= 5) { r.multi++; burst = 0; } r.gap = Math.max(r.gap, t - last); last = t; }
    const h = p.hp / p.stats.maxHp; if (h < .35 && !low) { r.dang++; low = true; } if (h > .6) low = false; if (h < .4 && p.pot > 0) sim.message(1, '{"t":"pot"}');
    let g = null, bd = 60; for (const m of z.mons.values()) if (m.alive && m.hp > 0 && !m.vr) { const d = Math.hypot(m.x - p.x, m.y - p.y); if (d < bd) { bd = d; g = m; } } if (bd > 14) r.idle += DT;
    if (g) { const B = D.SKILLS[bar[0]], R0 = B.type === 'melee' ? 2 : 8; if (cls === 'hunter' && bd < 3.5 && t - kt > .9) { kt = t; kd = 4.5; } /* Oto Av: okçu 4,5 m geri sıçrar */ if (bd > R0 || kd > 0) { const a = Math.atan2(g.y - p.y, g.x - p.x) + (kd > 0 ? Math.PI : 0), v = p.stats.moveSpeed * DT; kd -= v; for (const da of [0, .7, -.7, 1.4, -1.4, 2.2, -2.2]) { const ox = p.x, oy = p.y; sim.message(1, JSON.stringify({ t: 'pos', x: ox + Math.cos(a + da) * v, y: oy + Math.sin(a + da) * v, mv: 1 })); if (p.x !== ox || p.y !== oy) break; } }
      if (bd < R0 + 1) for (const i of [1, 2, 3, 4, 5, 6, 7, 0]) { /* Oto Av sırası */ const sk = D.SKILLS[bar[i]]; if (sk && D.spare(cls, bar, i, p.res, p.skills) && (i === 0 || p.skills[bar[i]]) && !['dash', 'blink', 'leap', 'rush'].includes(sk.type)) sim.message(1, JSON.stringify({ t: 'cast', s: i, x: g.x, y: g.y })); } }
    sim.tick(DT); }
  r.kills = p.kills || 0; r.lvl = p.lvl; return r; }
const S = {}, C = Object.keys(D.CLASSES); for (const c of C) { const r = pace(c, +process.env.SEED || 11); for (const k of ['kills', 'lvl', 'death', 'dang', 'idle', 'gap', 'ups', 'multi']) S[k] = (S[k] || 0) + r[k] / C.length; S.drop = (S.drop || [0, 0, 0, 0, 0, 0]).map((v, i) => v + r.drop[i] / C.length); console.log(c.padEnd(12), 'Sv', r.lvl, 'öldürme', r.kills, 'ölüm', r.death, 'tehlike', r.dang, 'boş', Math.round(r.idle) + 'sn', 'uzun ara', Math.round(r.gap) + 'sn', 'yükseltme', r.ups, 'toplu', r.multi, 'nadirlik', r.drop.join('/')); }
console.log('ORTALAMA', D.VERSION, JSON.stringify(S, (k, v) => typeof v === 'number' ? +v.toFixed(1) : v));
