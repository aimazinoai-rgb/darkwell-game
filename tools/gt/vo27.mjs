// v27 seslendirme listesi: oyundaki bütün hikâye metinleri → işler.json (öncelik sırasıyla). node tools/gt/vo27.mjs <çıktı.json>
// Dosya adı = metnin özeti (voKey); istemci aynı özeti hesaplar, kaydı olan her metin seslenir (sunucuya ek yük yok).
import fs from 'fs'; import * as D from '../../shared/data.js'; import { voKey } from '../../shared/vo.js';
const V = { baba: { ref: -4, e: .5, t: .6 }, gorvan: { ref: -6, e: 1, t: .75 }, elif: { ref: 1, e: .7 }, Darius: { ref: -5, e: .5 }, 'Ozan Kerem': { ref: -2, e: .55 }, Elora: { ref: 0, e: .5 }, Hagan: { ref: -5, e: .6 }, Moragh: { ref: -1, e: .8 }, 'Yol Taşı Bekçisi': { ref: -6, e: .5 }, Malgor: { ref: -6, e: .8 },
  butcher: { ref: -6, e: 1 }, mushking: { ref: -5, e: .7 }, bonequeen: { ref: 0, e: .9 }, frostking: { ref: -4, e: .5 }, azgarath: { ref: -6, e: 1.1 }, ashdragon: { ref: -6, e: .9 }, ashking: { ref: -5, e: .8 }, raidboss: { ref: -6, e: .8 }, tolm: { ref: -2, e: .9 } };
const J = [], S = new Set(), add = (v, s, p) => { s = String(s || '').trim(); if (s.length < 3 || /[{}$]/.test(s)) return; const id = voKey(s); if (S.has(id)) return; S.add(id); const c = V[v] || { ref: -2, e: .6 }; J.push({ id, v, p, s: s.replace(/["“”»«]/g, '').replace(/…/g, '... ').replace(/\s+/g, ' ').replace(/([a-zçğıöşü])!+ ?/gi, '$1! ').trim(), ...c }); };
const src = f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8'), lit = (t, re) => [...t.matchAll(re)].map(m => m[1].replace(/\\'/g, "'"));
const G = src('server/gorvan.js'), M = src('server/mahzen.js');
for (const s of Object.values(D.BOSS_LINES.butcher)) add('gorvan', s, 0); add('gorvan', D.BOSS_P15?.butcher, 0); for (const s of [D.BOSS_UNIQ?.butcher, D.BOSS_OATH?.butcher].flatMap(o => typeof o === 'string' ? [o] : Object.values(o || {})).filter(s => typeof s === 'string' && /[.!?…]/.test(s))) add('gorvan', s, 0);
for (const t of [G, M]) for (const m of t.matchAll(/s: (?:trick \? )?'([^']+)'(?: : A\.pick\(\[([^\]]+)\])?|A\.pick\(\[([^\]]+)\]\)|open\([^)]*?, '([^']+)'\)/g)) for (const s of [m[1], m[4], ...((m[2] || m[3] || '').match(/'([^']+)'/g) || []).map(q => q.slice(1, -1))]) if (s && /[ !…?.]/.test(s) && !/Kancası$/.test(s)) add('gorvan', s, 0);
for (const s of lit(M + G, /A\.line\(z, '((?:[^'\\]|\\.)+)'/g)) add(/^"/.test(s) && /"$/.test(s) && !/diyor/.test(s) ? /Usta/.test(s) ? 'tolm' : 'elif' : 'baba', s, 0);
for (const m of G.matchAll(/utter\(A, z, m, (.*)\);?/g)) for (const q of m[1].match(/'([^']+)'/g) || []) if (/ /.test(q)) add('gorvan', q.slice(1, -1), 0);
for (const l of D.LORE) if (l.tip) add('gorvan', l.x, 0);
add('baba', D.PROLOGUE.s, 1); add('baba', D.ZONE_LORE.d1.s, 1); add('baba', D.ZONE_LORE.town.s, 1);
const sc = Object.entries(D.SCENES); sc.forEach(([, s], i) => { const p = i < 3 ? 1 : 3; for (const [w, t] of s.l) if (w !== 'Sen') add(w || 'baba', t, p); add('baba', s.q, p); for (const c of s.ch || []) add('baba', c.r, p); });
for (const [b, L] of Object.entries(D.BOSS_LINES)) for (const s of Object.values(L)) add(b, s, 2); for (const [b, s] of Object.entries(D.BOSS_P15 || {})) if (typeof s === 'string') add(b, s, 2);
for (const z of Object.values(D.ZONE_LORE)) add('baba', z.s, 2); for (const z of D.REGION_LORE) add('baba', z.s, 3); for (const l of D.LORE) add('baba', l.x, 4); for (const b of Object.values(D.BOSS_LORE)) add('baba', b.s, 4);
J.sort((a, b) => a.p - b.p); fs.writeFileSync(process.argv[2], JSON.stringify(J)); const n = {}; for (const j of J) { n[j.p] ||= [0, 0]; n[j.p][0]++; n[j.p][1] += j.s.length; } console.log(n);
if (process.argv[3]) for (const j of J.filter(j => j.p < 1)) console.log(j.v, '|', j.s);
