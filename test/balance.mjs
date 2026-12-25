// Sınıf dengesi ölçümü: her sınıf, aynı seviye ve donanımla, her aktif beceriyi tek başına ve en iyi 5'li çubukla 20 sn kukla canavarlara karşı dener.
// Kullanım: node test/balance.mjs [seviye]
import { createSim } from '../server/sim.js';
import * as D from '../shared/data.js'; import { izSay } from '../server/kit28.js';
const LV = +process.argv[2] || +process.argv[3] || 60, T = 20, DT = .05;
function bench(cls, bar, pack, seed = 1, opt = {}) { // opt: gear eşya tohumu, fate kader seçimleri, key anahtar beceri
  let s = seed; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; // tekrarlanabilir
  const saves = {}, sim = createSim({ debug: true, send() {}, close() {}, save: (k, v) => saves[k] = v, load: k => saves[k] || null, list: () => [], log() {} });
  sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'B' + cls, pass: '1234', cls, race: 'human' }));
  const { players, recalc, spawnMon, enterZone } = sim._dbg, p = [...players.values()][0], C = D.CLASSES[cls];
  p.lvl = LV; p.st = { ...C.st }; p.st[C.prim] += (LV - 1) * 4; p.st.vit += (LV - 1);
  p.eq = {}; let k = 7; for (const sl of D.SLOTS) if (D.BASES[sl.replace(/\d/, '')] && (opt.legs || D.BASES[sl])) { /* yüzükler yalnız uyum ölçümünde: eski sayılarla kıyas bozulmasın */ s = 1000 + (opt.gear || 0) * 97 + k++; const it = D.genItem(LV, 3, sl.replace(/\d/, '')); it.up = 7; if (opt.legs) it.leg = opt.legs[k - 8]; if (opt.iz) { const I = { weapon: 'izGuc', gloves: 'izCok', helm: 'izBol', chest: 'izBol', boots: 'izUzat', amulet: 'izYer', ring: 'izGuc' }[sl.replace(/\d/, '')]; if (I) it.aff[it.aff.length - 1] = { k: I, v: D.IZ_AFF[I].r(LV).reduce((a, b) => a + b) / 2 }; } p.eq[sl] = it; }
  // sınıfa uygun silah tabanı
  const WB = { barb: 'Savaş Baltası', sorc: 'Asa', hunter: 'Yay', plague: 'Topuz', necro: 'Tırpan', crusader: 'Kılıç', monk: 'Hançer', bloodknight: 'Kılıç', tempest: 'Kılıç', druid: 'Asa' }[cls]; if (p.eq.weapon) p.eq.weapon.base = WB;
  if (opt.forms) p.forms = { ...opt.forms }; p.skills = {}; for (const key of C.tree) p.skills[key] = D.SKILLS[key].key ? 0 : key.startsWith('p_') ? 10 : 15; if (opt.key) p.skills[opt.key] = 1; if (opt.fate) p.fate = { ...opt.fate }; p.skills['-'] = 1; p.bar = p.inv.bar = Array.from({ length: D.BAR_N }, (_, i) => bar[i] || '-'); /* '-' = gerçekten boş yuva; yoksa barOf boşluğa başka beceri koyar ve ölçüm yanılır */
  if (opt.leg !== undefined) { for (const e in p.eq) delete p.eq[e].leg; if (opt.leg) p.eq.helm.leg = opt.leg; } /* usta efsanesi ölçümü: test/usta.mjs */
  if (opt.iz) for (const e in opt.iz) if (p.eq[e]) p.eq[e].aff = ['dmgPct', 'crit', 'critDmg', opt.iz[e]].map(k => { const n = D.AFFIXES[k], q = n.r(LV), v = (q[0] + q[1]) / 2 * 1.15; return { k, v: n.int ? Math.round(v) : v }; }); /* iz özelliği ölçümü (test/izler29.mjs): üç iyi özellik sabit, dördüncüsü seçim */
  recalc(p); p.hp = p.stats.maxHp; p.res = p.stats.maxRes;
  enterZone(p, 'wilds'); const z = p.zone; for (const m of z.mons.values()) z.mons.delete(m.id); z.guardT = 1e9; /* köy muhafızı canavarın canının %34'ünü alır: ölçümü bozuyordu */
  p.x = z.spawn.x; p.y = z.spawn.y; p.invuln = 1e9; const TL = z.w ? (z.spawn.x / (z.spawn.tx ?? z.spawn.x)) : 1;
  for (let ty = 0; ty < z.h; ty++) for (let tx = 0; tx < z.w; tx++) z.tiles[ty * z.w + tx] = 1; // engelsiz düz alan
  const dum = []; const n = pack ? 8 : 1;
  for (let i = 0; i < n; i++) { const a = i / n * 6.28, r = pack ? 1.3 : 0; const m = spawnMon(z, 'zombie', p.x + 2.4 + (pack ? .8 : 0) + Math.cos(a) * r, p.y + Math.sin(a) * r, LV); m.hp = m.mhp = opt.can || 1e9; m.dmg = 0; m.spd = 0; m.noRespawn = 1; m.hx = m.x; m.hy = m.y; dum.push(m); }
  let olen = 0, ctrN = 0, t = 0, casts = 0, basics = 0;
  while (t < T) { p.invuln = 1e9; p.hp = p.stats.maxHp; const tg = dum[0];
    for (let sl = bar.length - 1; sl >= 0; sl--) { if (opt.thr && opt.thr[sl] && izSay(tg, p) < opt.thr[sl]) continue; /* usta: izi biriktirir, sonra harcar */ const r0 = p.res, c0 = p.cds[bar[sl]] || 0, l0 = p.lockT; const a0 = p.atkT; sim.message(1, JSON.stringify({ t: 'cast', s: sl, x: tg.x, y: tg.y, r: 1 })); if (!sl && p.atkT > a0) basics++; if (sl && (p.res < r0 || (p.cds[bar[sl]] || 0) > c0 || p.lockT > l0)) casts++; }
    { const v = p.v, h = v && v.hold, c = v && v.ctr && v[v.ctr]; if (h && h.t >= h.sk.hold * .97) sim.message(1, JSON.stringify({ t: 'rel', x: tg.x, y: tg.y })); if (c && !c.see) { c.see = 1; c.hitAt = ++ctrN % 3 ? .3 : 9; } if (c && c.age >= c.hitAt) sim._dbg.hurtPlayer(z, p, 1, LV, tg); } // usta oyuncu: tam anında bırakır, karşılamaların üçte ikisini tutturur
    if (pack && Math.floor(t / 2.5) !== Math.floor((t - DT) / 2.5)) (z.corpses ||= []).push({ x: tg.hx + 1, y: tg.hy, t: 25 }); // sürü dövüşünde ölenler olur: Nekromant'ın kaynağı
    for (const m of dum) { const dx = m.hx - m.x, dy = m.hy - m.y, d = Math.hypot(dx, dy), k = d > .05 ? Math.min(1, 4 * DT / d) : 0; m.x += dx * k; m.y += dy * k; m.stunT = 1; } // savrulan düşman yürüyerek geri gelir
    { const dx = tg.x - p.x, dy = tg.y - p.y, d = Math.hypot(dx, dy), rg = D.SKILLS[bar[0]]?.type === 'melee' ? 2 : 7; if (d > rg) { const k = Math.min(1, 5 * DT / d); p.x += dx * k; p.y += dy * k; } } // oyuncu menziline yürür
    sim.tick(DT); t += DT;
    if (opt.can) dum.forEach((o, i) => { if (o.alive) return; olen++; const m = spawnMon(z, 'zombie', o.hx, o.hy, LV); m.hp = m.mhp = opt.can; m.dmg = 0; m.spd = 0; m.noRespawn = 1; m.hx = o.hx; m.hy = o.hy; dum[i] = m; }); } // dalga: ölenin yerine yenisi gelir
  const dmg = olen * (opt.can || 0) + dum.reduce((a, m) => a + (m.mhp - Math.max(0, m.hp)), 0);
  if (process.env.DBG) console.log(cls, bar.join('/'), 'basic', basics, 'casts', casts, 'atkSpd', p.stats.atkSpd.toFixed(2), 'dist', Math.hypot(p.x - dum[0].x, p.y - dum[0].y).toFixed(2), 'alive', dum.filter(m => m.alive !== false).length);
  return [dmg / T, casts, p.stats];
}
export { bench };
if (import.meta.url === `file://${process.argv[1]}`) {
const out = {};
for (const cls of Object.keys(D.CLASSES)) {
  const C = D.CLASSES[cls], act = C.tree.filter(k => D.SKILLS[k].type !== 'passive'), basic = C.skills[0];
  const res = act.map(k => { const bar = [basic, k, k === basic ? act[1] : basic, basic, basic].slice(0, 5); const b2 = [basic, k, '', '', '']; const A1 = bench(cls, b2, false), B1 = bench(cls, b2, true); return [k, A1[0] | 0, B1[0] | 0, A1[1]]; });
  const def = bench(cls, C.skills, false)[0] | 0, defP = bench(cls, C.skills, true)[0] | 0;
  out[cls] = { default: [def, defP], skills: res };
  console.log(`\n${cls}  varsayılan çubuk ${C.skills.join(',')}: tek ${def}/sn  sürü(8) ${defP}/sn`);
  for (const [k, a, b, c] of res) console.log(`  ${k.padEnd(12)} ${D.SKILLS[k].type.padEnd(7)} tek ${String(a).padStart(8)}  sürü ${String(b).padStart(9)}  kullanım ${c}`);
}
}
