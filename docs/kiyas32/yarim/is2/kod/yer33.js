// İş 2, oyun sesinin tabloları ve kuralları (saf mantık: tarayıcı ve three gerekmez, test/yer33.test.mjs sınar)
//   yuzey()  — basılan karonun sesi · MALZEME — hangi düşman hangi malzeme · YER — her mekânın yatağı, tekilleri, yankısı, müziği
import { TILE, REGIONS, ZONES } from '../shared/data.js';

// ---------- 1. zemin ----------
export const YUZEY = ['tas', 'su', 'kemik', 'ahsap', 'toprak', 'kar', 'camur', 'cakil', 'yaprak', 'kul'];
/** iri gövdenin adımı daha az takımla: yakın yüzeye iner */
export const IRI = { tas: 'tas', ahsap: 'tas', cakil: 'tas', toprak: 'toprak', yaprak: 'toprak', kul: 'toprak', kar: 'kar', su: 'su', camur: 'su', kemik: 'kemik' };
const ZINDAN = ['tas', 'tas', 'kul', 'kar', 'camur', 'cakil']; // tema sırası: mahzen, katakomb, cehennem, buz, bataklık, ejder yuvası
const ZIN2 = ['toprak', 'cakil', 'tas', 'kar', 'toprak', 'tas']; // aşınmış karo (2)
// ova bölgeleri, zemin dokusuyla aynı sırada (world.js regionGround): 0 yol, sonra D.REGIONS
const OVA = ['toprak', 'kul', 'cakil', 'camur', 'yaprak', 'tas', 'kul'], OVA2 = ['yaprak', 'toprak', 'toprak', 'toprak', 'toprak', 'cakil', 'cakil'];
const IZGARA = .8;
/** kemik ve kafatası bulunan yerler (bir kez kurulur) */
function kemikler(z) { const S = new Set(); for (const p of z.props || []) if (p.k === 'bones' || p.k === 'skull') for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) S.add((Math.round(p.x / IZGARA) + a) + ',' + (Math.round(p.y / IZGARA) + b)); return S; }
/** W: { z, tiles, w, h, bol?, zemAd? } ; x, y dünya konumu */
export function yuzey(W, x, y) {
  const z = W.z; if (!z || !W.tiles) return 'tas';
  const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE), at = (a, b) => a < 0 || b < 0 || a >= W.w || b >= W.h ? 0 : W.tiles[b * W.w + a], t = at(tx, ty);
  if (W._kz !== z) { W._kz = z; W._kb = kemikler(z); }
  if (z.hall) { const d = Math.hypot(x - 45, y - 11); if (d < 3.6) return 'su'; /* ızgaranın çevresindeki kan */ if (y < 8 && Math.abs(x - 45) < 4) return 'kul'; /* ocağın önü */ }
  if (W._kb.has(Math.round(x / IZGARA) + ',' + Math.round(y / IZGARA))) return 'kemik';
  const siv = at(tx + 1, ty) === 3 || at(tx - 1, ty) === 3 || at(tx, ty + 1) === 3 || at(tx, ty - 1) === 3;
  if (z.type === 'dungeon') return siv && z.theme === 4 ? 'su' : siv ? 'kul' : (t === 2 ? ZIN2 : ZINDAN)[z.theme] || 'tas';
  if (z.type === 'wilds') { const b = W.bol ? W.bol[ty * W.w + tx] | 0 : bolge(z, x, y) + 1; return siv ? b === 3 ? 'su' : 'kul' : (t === 2 ? OVA2 : OVA)[b] || 'toprak'; }
  const d = W.zemAd || ''; return /wood|plank/.test(d) ? 'ahsap' : /cobble/.test(d) && t !== 2 ? 'tas' : 'toprak';
}
/** ovada bölge numarası (-1 merkez), sunucudaki regionOf ile aynı */
export function bolge(z, x, y) { const dx = x - z.w * TILE / 2, dy = y - z.h * TILE / 2; return Math.hypot(dx, dy) < 14 * TILE ? -1 : Math.floor(((Math.atan2(dy, dx) + 6.2832) % 6.2832) / (6.2832 / REGIONS.length)) % REGIONS.length; }

// ---------- 2. vurulan malzeme: her düşman tek satırda ----------
const M = {
  et: 'zombie hound ninja tribal goblin yeti ghoul cocuk monkroose dino gravetroll plaguerat worm werewolf horror hellhound cyclops clawzombie drakee butcher karkas c_kurt c_seytan raidboss imp bluedemon demon',
  kemik: 'skeleton skelarcher bonegolem bonepriest lichlord bonequeen ghostskull nobetci',
  zirh: 'orc orcskull minotaur warlord frostking azgarath ashking c_melek cultist',
  tas: 'golem muhur heykel ashdragon', kor: 'firegolem lavaman dragonling', buz: 'icegolem',
  ahsap: 'ormandevi sancak mantar mushking', kabuk: 'bee spikyblob spider brainspider', ruh: 'ghost squidle whirl kulruh blobwizard'
};
export const MALZEME = Object.fromEntries(Object.entries(M).flatMap(([m, s]) => s.split(' ').map(t => [t, m])));
export const malzeme = t => MALZEME[t] || 'et';
/** w: vuruşun ağırlığı 0-1 */
export const vurusAd = (m, w) => m === 'et' ? w > .5 ? 'k_meat' : w > .22 ? 'k_wet' : 'hit' : m === 'kemik' ? w > .5 ? 'k_bone' : 'hitbone' : (w > .5 && m !== 'ruh' && m !== 'kor' ? 'ma_' : 'm_') + m;

// ---------- 3. tekrar ----------
/** aynı adın son 1 saniyede en çok kaç kez çalacağı; yazmayan 8. Uyarı, boss ve kendi yaran sınırsızdır (audio.js onem 3) */
const SIK = [[/^(i_|c_)/, 5], [/^(m_|ma_|k_meat|k_wet|k_bone$|hit)/, 6], [/^(k_stick|k_shatter|k_ember|k_spark)/, 4], [/^(boom|quake|slam|meteor)/, 3], [/^(smallboom|bash|crit|metal)/, 4], [/^(v_|rattle|mdie|mgrowl|bonedie|ceset)/, 4], [/^ir_/, 5], [/^ad_/, 9], [/^(rare|levelup|legend|essiz)/, 1], [/^(pickup|gold|drop|urnbreak)/, 4]];
export const sinir = ad => { for (const [r, n] of SIK) if (r.test(ad)) return n; return 8; };
export class Tekrar {
  constructor() { this.s = {}; this.g = {}; }
  /** çalabilir mi (son 1 sn'deki sayı); çalarsa kaydeder */
  izin(ad, t, n = sinir(ad)) { const L = this.s[ad] ||= []; while (L.length && t - L[0] >= 1) L.shift(); if (L.length >= n) return false; L.push(t); return true; }
  /** torbadan çek: son çalan yarının dışından; aynı kayıt arka arkaya gelmez */
  sec(ad, n, r = Math.random) { if (n < 2) return 0; const G = this.g[ad] ||= [], k = Math.max(1, n >> 1); while (G.length > k) G.shift(); const L = []; for (let i = 0; i < n; i++) if (!G.includes(i)) L.push(i); const i = L[Math.min(L.length - 1, r() * L.length | 0)]; G.push(i); return i; }
}

// ---------- 4. mekânlar ----------
// yat: uzun yatak (assets/music/yer_*.ogg) · tek: [ses, düzey, alçak geçiren Hz, hız] · ara: iki tekil arası en az/en çok sn
// yan: yankı [sn, sönüm, pay] · muz: bu yere ayrılmış parçalar
export const YER = {
  d1_0: { yat: 'yer_d1_0', ara: [4, 10], yan: [1.5, 2.6, .2], muz: ['dungeon_7', 'dungeon_16'], tek: [['t_damla', .5, 5000], ['t_gicirti', .3, 1500, .85], ['t_yarasa', .2, 4000], ['t_zincir', .26, 1300], ['t_gonul', .2, 700, .8]] },
  d1_1: { yat: 'yer_d1_1', ara: [4, 9], yan: [1.2, 3, .16], muz: ['dungeon_18', 'dungeon_2'], tek: [['t_satir', .42, 1600], ['t_kan', .4, 4000], ['t_zincir', .34, 1800], ['t_sinek', .3, 5000], ['t_kor', .3, 3500], ['gv_growl', .22, 450, .8]] },
  d1_2: { yat: 'yer_d1_2', ara: [6, 13], yan: [2.2, 2.2, .26], muz: ['dungeon_15'], tek: [['t_zincir', .36, 1500], ['t_kor', .34, 4000], ['t_gurle', .3, 200], ['t_satir', .3, 900, .8]] },
  d5: { yat: 'yer_d5', ara: [3, 8], yan: [.7, 3, .08], muz: ['dungeon_17', 'dungeon_8'], tek: [['t_kurbaga', .45, 3500], ['t_kabarcik', .5, 2200], ['t_sinek', .32, 5000], ['t_agac', .4, 1600, .8], ['t_baykus', .28, 1600]] },
  d2: { yat: 'yer_d2', ara: [6, 15], yan: [2.8, 1.9, .3], muz: ['dungeon_13', 'dungeon_1'], tek: [['t_kemik', .42, 2600], ['t_gonul', .3, 900, .7], ['t_tas', .3, 1200], ['t_gong', .2, 700, .6], ['t_kapi', .26, 900, .8]] },
  d4: { yat: 'yer_d4', ara: [5, 11], yan: [2.2, 2.4, .24], muz: ['dungeon_11', 'wild_14'], tek: [['t_buz', .5, 3000, .8], ['t_buz', .4, 900, .6], ['t_kurt', .22, 900, .85], ['t_tas', .26, 1400]] },
  d3: { yat: 'yer_d3', ara: [4, 9], yan: [1.8, 2.4, .2], muz: ['hell_9', 'hell_7'], tek: [['t_lav', .5, 1400], ['t_zincir', .36, 1200, .8], ['warcry', .16, 600, .7], ['t_gurle', .4, 260], ['v_demon_atk', .2, 600, .75]] },
  d7: { yat: 'yer_d7', ara: [6, 14], yan: [1.6, 2.6, .18], muz: ['hell_8', 'hell_2'], tek: [['t_can', .3, 1100, .7], ['t_kumas', .36, 2500], ['t_kor', .32, 4000], ['t_karga', .24, 1500, .8], ['t_kapi', .3, 1200, .7]] },
  d6: { yat: 'yer_d6', ara: [5, 12], yan: [3, 1.8, .3], muz: ['hell_10'], tek: [['t_tas', .48, 1500, .8], ['t_gurle', .46, 220, .8], ['roar', .16, 420, .65], ['t_gonul', .34, 420, .5], ['t_kor', .26, 3000]] },
  rift: { yat: 'yer_rift', ara: [5, 11], yan: [3.4, 1.5, .32], muz: ['dungeon_9'], tek: [['t_buz', .3, 1600, .5], ['t_gong', .3, 1400, .5], ['t_gonul', .3, 900, .5], ['t_can', .22, 1500, .5], ['t_agac', .3, 900, .5]] },
  cave: { yat: 'yer_cave', ara: [4, 10], yan: [2.4, 2.2, .26], muz: ['dungeon_6'], tek: [['t_damla', .5, 6000], ['t_yarasa', .36, 6000], ['t_tas', .3, 1500], ['t_damla', .4, 2000, .7]] },
  raid: { yat: 'yer_raid', ara: [4, 9], yan: [2.4, 2, .26], muz: ['hell_8'], tek: [['t_kan', .5, 2500, .7], ['t_gonul', .4, 700, .55], ['t_gurle', .4, 240], ['t_kabarcik', .4, 1200, .7]] },
  ds: { yat: 'yer_ds', ara: [4, 9], yan: [1.2, 2.6, .14], muz: ['hell_1'], tek: [['horn', .2, 900, .8], ['t_kumas', .36, 3000], ['warcry', .2, 800, .8], ['t_kor', .34, 4000], ['t_gok', .3, 500]] },
  bc: { yat: 'yer_bc', ara: [5, 11], yan: [2, 2.3, .24], muz: ['dungeon_8', 'hell_2'], tek: [['t_zincir', .4, 1700], ['t_kapi', .4, 1500], ['t_karga', .24, 1300], ['t_can', .2, 800, .8]] },
  arena: { yat: 'yer_arena', ara: [7, 15], yan: [1.4, 2.6, .16], muz: ['hell_1'], tek: [['t_kumas', .34, 3000], ['t_karga', .3, 2200], ['t_gong', .16, 1200, .8]] },
  koy: { yat: 'yer_koy', ara: [5, 13], yan: [.6, 3, .05], muz: ['town_7', 'town_11', 'town_12', 'town_13', 'town_14'], tek: [['t_at', .3, 3000], ['t_ors', .3, 3500], ['t_kor', .24, 6000], ['t_baykus', .16, 1500], ['t_gicirti', .16, 2000], ['t_kumas', .24, 3000]] },
  o_yol: { yat: 'yer_o_yol', ara: [6, 14], yan: [.6, 3, .05], muz: ['wild_11', 'wild_12'], tek: [['t_leskus', .3, 3500], ['t_cekirge', .2, 6000], ['t_karga', .2, 1800], ['t_agac', .24, 2000]] },
  o0: { yat: 'yer_o0', ara: [4, 9], yan: [.7, 2.8, .07], muz: ['wild_17'], tek: [['t_gicirti', .5, 2800, .75], ['t_agac', .44, 2200, .8], ['t_kor', .4, 6000], ['t_karga', .32, 3000]] },
  o1: { yat: 'yer_o1', ara: [5, 12], yan: [1, 2.6, .1], muz: ['wild_16'], tek: [['t_kemik', .5, 4000], ['t_leskus', .36, 3500], ['t_tas', .24, 2000], ['t_gonul', .16, 900, .7]] },
  o2: { yat: 'yer_o2', ara: [3, 8], yan: [.5, 3, .05], muz: ['wild_9'], tek: [['t_sinek', .5, 7000], ['t_kabarcik', .5, 2500, .85], ['t_karga', .4, 3500], ['t_kemik', .24, 2500]] },
  o3: { yat: 'yer_o3', ara: [5, 11], yan: [1.4, 2.2, .14], muz: ['wild_8'], tek: [['t_kurt', .44, 2200], ['t_kurt', .3, 1100, .9], ['t_agac', .4, 2500], ['t_baykus', .3, 2200]] },
  o4: { yat: 'yer_o4', ara: [4, 10], yan: [1.4, 2.4, .16], muz: ['wild_10'], tek: [['t_kumas', .5, 4000], ['t_kapi', .44, 2600], ['t_zincir', .36, 3000], ['t_tas', .4, 2200], ['t_ors', .2, 1200, .85]] },
  o5: { yat: 'yer_o5', ara: [6, 13], yan: [1.8, 2.2, .2], muz: ['wild_15'], tek: [['t_can', .34, 1800, .8], ['t_gong', .34, 1500, .8], ['t_karga', .34, 2600], ['t_lav', .3, 1100, .8], ['t_kor', .3, 5000]] }
};
/** bölge kaydından mekân anahtarı; ovada b = zemindeki bölge numarası (0 yol) */
export function yerAd(z, b = 0) {
  if (z.type === 'town') return 'koy'; if (z.type === 'wilds') return b > 0 ? 'o' + (b - 1) : 'o_yol';
  if (z.zid === 'd1') { const k = +(String(z.key).split(':')[2] || 0); return 'd1_' + Math.max(0, Math.min(2, z.hall ? 2 : k)); }
  if (['pvp', 'equal', 'arena'].includes(z.zid)) return 'arena'; if (YER[z.zid]) return z.zid; return ['d1_0', 'd2', 'd3', 'd4', 'd5', 'd6'][z.theme] || 'cave';
}
/** bölgenin adım ve malzeme sesleri: yalnız bunlar belleğe alınır. z.pool yoksa D.ZONES */
export function gerek(z) {
  const w = z.type === 'wilds', Y = new Set(w ? ['toprak', 'kul', 'cakil', 'camur', 'yaprak', 'tas', 'su', 'kemik'] : z.type === 'town' ? ['toprak', 'ahsap', 'tas'] : [ZINDAN[z.theme], ZIN2[z.theme], 'kemik', ...(z.theme === 4 || z.hall ? ['su'] : []), ...(z.theme === 4 ? [] : ['kul'])]), P = ZONES[z.zid] || {}, D = w ? [...(P.pool || []), ...REGIONS.flatMap(r => r.pool)] : [...(z.pool || P.pool || []), P.boss];
  const L = [...Y].filter(Boolean).map(y => 'ad_' + y); if (z.type === 'town') return L; for (const y of new Set([...Y].map(y => IRI[y]))) if (y) L.push('ir_' + y);
  for (const m of new Set(D.map(t => MALZEME[t]))) if (m && m !== 'et' && m !== 'kemik') { L.push('m_' + m); if (m !== 'ruh' && m !== 'kor') L.push('ma_' + m); } return L;
}
/** her bossun kendi parçası (4 kayıt var); Gorvan'ınki yalnız onundur ve altında kendi dövüş yatağı döner */
export const BOSS_MUZ = { butcher: 'boss_13', bonequeen: 'boss_9', mushking: 'boss_8', frostking: 'boss_9', azgarath: 'boss_12', ashdragon: 'boss_8', ashking: 'boss_12', raidboss: 'boss_9', warlord: 'boss_8' }, BOSS_YAT = { butcher: 'savas_gorvan' };
/** parçaların ölçülen gürlüğü (LUFS): hepsi aynı düzeye çekilir (eskiden aralarında 11 dB fark vardı) */
export const GUR = { boss_12: -17.5, boss_13: -16.6, boss_8: -19.1, boss_9: -19.2, dungeon_1: -18.4, dungeon_11: -17.4, dungeon_13: -19, dungeon_15: -18.5, dungeon_16: -18.1, dungeon_17: -15.3, dungeon_18: -19.7, dungeon_2: -20.1, dungeon_6: -19.2, dungeon_7: -22.6, dungeon_8: -19.4, dungeon_9: -18.8, hell_1: -19.1, hell_10: -18.3, hell_2: -19, hell_7: -18.1, hell_8: -17.9, hell_9: -16.9, town_11: -17.1, town_12: -18, town_13: -16.6, town_14: -18, town_7: -18.6, wild_10: -20, wild_11: -17.6, wild_12: -17.4, wild_14: -17.3, wild_15: -18.2, wild_16: -17.5, wild_17: -18, wild_8: -19.7, wild_9: -20.1 };
export const muzKaz = ad => 10 ** ((-19 - (GUR[ad] ?? -19)) / 20);

// ---------- 6. karışım: sakinken yer, sürüde vuruş, bossta hepsi ----------
/** durum → kanal kazançları [müzik, ortam, efekt]; değerler tarayıcı kaydından ölçülerek ayarlandı (tools/ses/ses_kayit.cjs) */
export const KARISIM = { sakin: [.55, 1, 1], suru: [.8, .7, 1], boss: [1.5, 1, 1.15] };
