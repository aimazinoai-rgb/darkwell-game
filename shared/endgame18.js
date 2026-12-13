// v18 oyun sonu (Diablo 4 + Grim Dawn + MU Online araştırması; docs/ARASTIRMA_KAYDI.md):
// Paragon tahtası + glifler (D4), Kabus Mühürleri (D4 Nightmare Dungeon), Kanlı Gelgit (D4 Helltide),
// Şeytan Meydanı'na Grim Dawn Crucible lütufları ve mutatörleri.

// ---------- Paragon tahtası: 13x13 elmas; alttan girilir, komşu düğüm alınır; ortada sınıfın efsanevi düğümü ----------
export const PB_W = 13, PB_START = 6 + 12 * 13, PB_SOCK = [6 + 3 * 13, 3 + 7 * 13, 9 + 7 * 13], PB_LEG = 6 + 6 * 13;
export const PB_LEGB = {
  barb: { n: 'Kanlı Hiddet', b: { dmgPct: 15, critDmg: 20 } }, sorc: { n: 'Element Taşkını', b: { dmgPct: 15, cdr: 8 } },
  hunter: { n: 'Ölüm Nişanı', b: { crit: 6, critDmg: 15 } }, plague: { n: 'Çürük Kalp', b: { hpPct: 15, dmgPct: 10 } },
  necro: { n: 'Ruh Mührü', b: { dmgPct: 12, lifeSteal: 3 } }, crusader: { n: 'Kutsal Ant', b: { armorPct: 25, dmgPct: 10 } },
  monk: { n: 'Bin Avuç', b: { asPct: 12, dmgPct: 8 } }, bloodknight: { n: 'Kızıl Taht', b: { lifeSteal: 4, dmgPct: 10 } },
  tempest: { n: 'Göz', b: { dmgPct: 12, msPct: 8 } }, druid: { n: 'Kadim Kök', b: { hpPct: 12, dmgPct: 10 } },
  alch: { n: 'Felsefe Taşı', b: { dmgPct: 12, cdr: 6 } },
};
const NORM = [{ dmgPct: .6 }, { hpPct: .8 }, { armorPct: 1 }, { dmgPct: .6 }];
const MAGIC = [{ dmgPct: 1.5 }, { hpPct: 2 }, { crit: .5 }, { critDmg: 2.5 }, { asPct: 1 }, { eliteDmg: 3 }];
const RARE = [{ dmgPct: 3, hpPct: 2 }, { crit: 1, critDmg: 4 }, { armorPct: 4, hpPct: 3 }, { eliteDmg: 5, dmgPct: 2 }];
/** düğüm: { t: 'n'|'m'|'r'|'g'|'L'|'s', b } ; null = boş */
export const PBOARD = (() => { const B = [];
  for (let y = 0; y < PB_W; y++) for (let x = 0; x < PB_W; x++) { const i = x + y * PB_W, d = Math.abs(x - 6) + Math.abs(y - 6);
    if (d > 8 && i !== PB_START || (d === 7 && (x + y) % 3 === 0 && i !== PB_START)) { B.push(null); continue; }
    if (i === PB_START) B.push({ t: 's', b: {} }); else if (i === PB_LEG) B.push({ t: 'L', b: {} }); else if (PB_SOCK.includes(i)) B.push({ t: 'g', b: {} });
    else if ((d === 2 || d === 4 || d === 6) && (x * 3 + y) % 4 === 0) B.push({ t: 'r', b: RARE[(x + y) % RARE.length] });
    else if ((x * 3 + y * 5) % 4 === 0) B.push({ t: 'm', b: MAGIC[(x * 5 + y) % MAGIC.length] });
    else B.push({ t: 'n', b: NORM[(x + y * 2) % NORM.length] }); }
  return B; })();
export const pbAdj = i => { const x = i % PB_W, y = i / PB_W | 0, o = []; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < PB_W && ny < PB_W && PBOARD[nx + ny * PB_W]) o.push(nx + ny * PB_W); } return o; };
/** paragon puanı: D4 gibi 50. seviyeden sonra her seviye 1; 150 sonrası (MU paragon) her seviye 1; her sıfırlama 5 */
export const pbPts = ch => Math.max(0, (ch.lvl || 1) - 49) + (ch.para || 0) + (ch.resets || 0) * 5;

// ---------- Glifler: yuvaya takılır, yarıçap içindeki alınmış düğüm başına bonus; Kabus zindanlarında seviye atlar ----------
export const GLYPHS = {
  hiddet: { n: 'Hiddet', k: 'dmgPct', v: .35 }, kale: { n: 'Kale', k: 'armorPct', v: .6 }, yasam: { n: 'Yaşam', k: 'hpPct', v: .45 },
  keskin: { n: 'Keskin Göz', k: 'crit', v: .12 }, vahset: { n: 'Vahşet', k: 'critDmg', v: .7 }, ruzgar: { n: 'Rüzgar', k: 'asPct', v: .2 },
  avci: { n: 'Avcı', k: 'eliteDmg', v: .8 }, kan: { n: 'Kan', k: 'lifeSteal', v: .06 },
};
export const GLYPH_MAX = 21, glyphNeed = l => 10 + l * 6, glyphRad = l => l >= 15 ? 5 : l >= 4 ? 4 : 3;
/** paragon + glif bonusları (computeStats'ta addB ile) */
export function paragonBonus(ch) { const out = {}, add = b => { for (const [k, v] of Object.entries(b)) out[k] = (out[k] || 0) + v; };
  const pb = ch.pb || []; const has = new Set(pb);
  for (const i of pb) { const N = PBOARD[i]; if (!N) continue; if (N.t === 'L') { const L = PB_LEGB[ch.cls]; if (L) add(L.b); } else add(N.b); }
  for (const [si, gk] of Object.entries(ch.gs || {})) { const s = PB_SOCK[si], G = GLYPHS[gk]; if (!G || !has.has(s)) continue; const lv = (ch.gl && ch.gl[gk] && ch.gl[gk].l) || 1, R = glyphRad(lv);
    let n = 0; for (const i of pb) { const N = PBOARD[i]; if (!N || i === s || N.t === 's') continue; const dx = Math.abs(i % PB_W - s % PB_W), dy = Math.abs((i / PB_W | 0) - (s / PB_W | 0)); if (dx + dy <= R) n += N.t === 'r' ? 3 : N.t === 'm' ? 2 : 1; }
    add({ [G.k]: +(n * G.v * (1 + (lv - 1) * .08)).toFixed(2) }); }
  return out; }

// ---------- Kabus Mühürleri: zindana 1 olumlu + 2 olumsuz rastgele ek; boss → glif XP ----------
export const NM_NEG = {
  kemik: { n: 'Kemik Zırh', d: 'Canavarlar +%40 can', hp: 1.4 }, ofke: { n: 'Öfke', d: 'Canavarlar +%25 hasar', dmg: 1.25 },
  hiz: { n: 'Telaş', d: 'Canavarlar +%20 hız', spd: 1.2 }, elit: { n: 'Kalabalık Seçkinler', d: 'Daha çok elit', elite: .12 },
  lanet: { n: 'Lanetli Toprak', d: 'İksir iyileşmesi -%30', pot: .7 },
};
export const NM_POS = {
  bilgi: { n: 'Bilgelik', d: '+%30 deneyim', xp: 1.3 }, servet: { n: 'Servet', d: '+%60 altın', gold: 1.6 }, ganimet: { n: 'Ganimet', d: '+120 büyü bulma', mf: 120 },
  glif: { n: 'Glif Ustası', d: '+%50 glif deneyimi', gxp: 1.5 },
};

// ---------- Kanlı Gelgit (Helltide): bir bölge 10 dk cehenneme döner; kor topla, İşkence Sandıklarını aç, Tehdit dolunca avcılar gelir ----------
export const TIDE = { on: 600, off: 300, chest: 75, chests: 4, maidenHearts: 2, threat: 100 };
// ---------- Şeytan Meydanı + Crucible: dalga 3 ve 6'da göksel lütuf; 4. dalgadan sonra mutatör ----------
export const DS_BLESS = [{ n: 'Göksel Ateş', b: { dmgPct: 25 } }, { n: 'Taş Deri', b: { armorPct: 50 } }, { n: 'Kan Pınarı', b: { lifeSteal: 6 } }, { n: 'Rüzgar Ayini', b: { atkSpd: 20, moveSpeed: 20 } }];
export const DS_MUT = ['fast', 'frozen', 'vampire', 'shield', 'burning', 'giant'];
