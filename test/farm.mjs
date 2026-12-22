// Gerçek kasma ölçümü: her sınıf, seviyesine uygun sıradan donanımla, gerçek (karşılık veren) canavarlara karşı bir botla oynar.
// Kullanım: node test/farm.mjs [seviye] [bölge] [saniye]   → sınıf başına öldürme/dk, ölüm, ortalama can
import { createSim } from '../server/sim.js';
import * as D from '../shared/data.js';
const LV = +process.argv[2] || 10, ZN = process.argv[3] || 'wilds', T = +process.argv[4] || 180, DT = .05;
export function farm(cls, seed = 7, lv = LV, zn = ZN, T0 = T) {
  let s = seed; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const saves = {}, st = { dmg: 0, casts: 0, shots: 0 }; const sim = createSim({ debug: true, send(c, m) { if (m.includes('"dmg"')) { const o = JSON.parse(m); for (const f of (o.fx || [o])) if (f.k === 'dmg' && f.p === undefined && typeof f.v === 'number') st.dmg += f.v; } }, close() {}, save: (k, v) => saves[k] = v, load: k => saves[k] || null, list: () => [], log() {} });
  sim.open(1); sim.message(1, JSON.stringify({ t: 'join', name: 'F' + cls, pass: '1234', cls, race: 'human' }));
  const { players, recalc, enterZone } = sim._dbg, p = [...players.values()][0], C = D.CLASSES[cls];
  p.lvl = lv; p.st = { ...C.st }; p.st[C.prim] += (lv - 1) * 4; p.st.vit += lv - 1;
  const WB = { barb: 'Savaş Baltası', sorc: 'Asa', hunter: 'Yay', plague: 'Topuz', necro: 'Tırpan', crusader: 'Kılıç', monk: 'Hançer', bloodknight: 'Kılıç', tempest: 'Kılıç', druid: 'Asa' }[cls];
  p.eq = {}; for (const sl of D.SLOTS) if (D.BASES[sl]) { const it = D.genItem(lv, 2, sl); if (sl === 'weapon' && D.BASES.weapon.some(b => b.n === WB || b === WB)) it.base = WB; p.eq[sl] = it; }
  p.eq.weapon = p.eq.weapon || D.genItem(lv, 2, 'weapon');
  // beceri puanı: seviye-1 puan, önce temel saldırı, sonra çubuktaki beceriler sırayla (açılış seviyesine uyarak)
  const bar = D.barOf(p, cls); p.skills = {}; let pts = lv + 1;
  for (let g = 0; g < 40 && pts > 0; g++) for (const k of bar) { const sk = D.SKILLS[k]; if (pts <= 0 || !sk || lv < sk.unlock || (p.skills[k] || 0) >= D.SKILL_MAX) continue; p.skills[k] = (p.skills[k] || 0) + 1; pts--; }
  p.mpot = 4; recalc(p); p.hp = p.stats.maxHp; p.res = p.stats.maxRes;
  enterZone(p, zn === 'wilds' ? 'wilds' : zn + ':0'); const z = p.zone;
  let t = 0, deaths = 0, hpSum = 0, n = 0, wasDead = false, k0 = p.kills || 0, pots = 0;
  const rng = { melee: 2.2, nova: 3, leap: -1, ground: 9, cloud: 9, proj: 9, trap: 6, dash: -1, blink: -1, buff: 99 }; // oyunun Oto Av'ı gibi: atlama/ışınlanma kullanılmaz
  while (t < T0) {
    if (p.dead) { if (!wasDead) deaths++; wasDead = true; sim.tick(DT); t += DT; continue; } wasDead = false;
    let near = 0; for (const m of z.mons.values()) if (m.alive !== false && m.hp > 0 && Math.hypot(m.x - p.x, m.y - p.y) < 12) near++; st.near = (st.near || 0) + near; st.nn = (st.nn || 0) + 1; st.max = Math.max(st.max || 0, near);
    let tg = null, bd = 30; for (const m of z.mons.values()) { if (m.alive === false || m.hp <= 0) continue; const d = Math.hypot(m.x - p.x, m.y - p.y); if (d < bd) { bd = d; tg = m; } }
    if (p.hp < p.stats.maxHp * .4 && p.pot > 0) { const b = p.pot; p.potT = 0; sim.message(1, JSON.stringify({ t: 'pot' })); if (p.pot < b) pots++; }
    if (tg) { const basicR = rng[D.SKILLS[bar[0]].type] || 2.2;
      if (bd > basicR * .9) { const sp = p.stats.moveSpeed * (p.moveMul || 1) * DT, a = Math.atan2(tg.y - p.y, tg.x - p.x);
        for (const da of [0, .7, -.7, 1.4, -1.4]) { const nx = p.x + Math.cos(a + da) * sp, ny = p.y + Math.sin(a + da) * sp; const ox = p.x, oy = p.y; sim.message(1, JSON.stringify({ t: 'pos', x: nx, y: ny, mv: 1 })); if (p.x !== ox || p.y !== oy) break; } }
      for (let sl = bar.length - 1; sl >= 0; sl--) { const sk = D.SKILLS[bar[sl]]; if (!sk || !(p.skills[bar[sl]] > 0)) continue; if (bd <= (rng[sk.type] ?? 3)) sim.message(1, JSON.stringify({ t: 'cast', s: sl, x: tg.x, y: tg.y })); } }
    else { const a = t * .3; sim.message(1, JSON.stringify({ t: 'pos', x: p.x + Math.cos(a) * .2, y: p.y + Math.sin(a) * .2, mv: 1 })); }
    hpSum += p.hp / p.stats.maxHp; n++; sim.tick(DT); t += DT; }
  return { dps: st.dmg / T0, kpm: ((p.kills || 0) - k0) / (T0 / 60), deaths, hp: hpSum / n, pots, near: (st.near || 0) / (st.nn || 1), max: st.max || 0 };
}
if (import.meta.url === `file://${process.argv[1]}`) for (const cls of Object.keys(D.CLASSES)) { const r = [1, 2, 3].map(sd => farm(cls, sd * 7919)); const av = k => r.reduce((a, x) => a + x[k], 0) / r.length;
  console.log(`${cls.padEnd(7)} Sv${LV} ${ZN}: öldürme/dk ${av('kpm').toFixed(1).padStart(5)}  hasar/sn ${av('dps').toFixed(0).padStart(5)}  ölüm ${av('deaths').toFixed(1)}  ort.can %${(av('hp') * 100).toFixed(0)}  iksir ${av('pots').toFixed(1)}  çevrede ${av('near').toFixed(1)} en çok ${av('max').toFixed(0)}`); }
