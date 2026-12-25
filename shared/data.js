import { SK_BAL, CLS_BAL, UY_BAL, LONE_BAL } from './bal26.js'; import { EARLY28 } from './early28.js';
import { SK18, TREE18 } from './skills18.js';
import { SK19, ALCH_CLASS } from './alch19.js';
import { IZ_AFF, YON, IZ_KIM, izMetin } from './iz29.js'; export { YON, IZ_KIM, IZ_AFF }; export { IZ_AD } from './iz29.js'; import { SK28, KIT28 } from './kit28.js'; export { KIT28 }; import { SK27, TREE27, MODS27, ACT27 } from './skills27.js'; export { T27 } from './skills27.js';
import { paragonBonus } from './endgame18.js';
export * from './endgame18.js';
export * from './social18.js';
export * from './lore20.js';
export * from './tree25.js';
import { legName, OWNERS } from './names26.js'; export { OWNERS, legName };
import { sceneBonus, BOSS_P15 } from './story25.js';
export * from './story25.js';
import { BOSS_UNIQ, BU_LEGENDS, awakeLv, AWAKE_DMG } from './items25.js';
export * from './items25.js';
import { SIDEQ25, vilBonus } from './village25.js';
import { chain25, sideAt as sideAt0 } from './quests25.js';
import { legends25 } from './legends25.js'; import { usta28 } from './legs28.js'; export { ustaBoss, ustaOf, yolGoc } from './legs28.js';
import { MON25, FAM25, BARK25, POOL25, REG25 } from './mon25.js';
export * from './village25.js';
import { FATE_B, fateOf } from './fate.js';
export * from './fate.js';
// KÜL DİYARI — ortak oyun verisi (sunucu + istemci)
export const TILE = 2;          // 1 karo = 2 birim
export const TICK = 20;         // sunucu simülasyon hızı (Hz)
export const PORT = 7777;
export const MAX_LVL = 150;   // MU tarzı: 150'de Sıfırlama (Reset)
export const STAT_PER_LVL = 5;
export const SHRINES = { fury: { n: 'Öfke Tapınağı', c: '#ff5030', b: { dmgPct: 40 } }, swift: { n: 'Rüzgâr Tapınağı', c: '#60e0ff', b: { moveSpeed: 30, atkSpd: 20 } }, iron: { n: 'Demir Tapınağı', c: '#c0c8d0', b: { armorPct: 60 } }, blood: { n: 'Kan Tapınağı', c: '#c01040', b: { lifeSteal: 5 } } };
// v10.4 Efsanevi Mücevherler (Diablo Immortal + Grim Dawn tetiklenen güçleri). 6 yuva; kopyalar kademeyi yükseltir (★1-★5: 1,3,5,8,12 kopya)
export const LGEMS = {
  berserk:  { n: 'Öfkeli Göz', c: '#ff5a3a', d: r => `+%${4 + r * 2} hasar verirsin, alınan hasar +%5` },
  jade:     { n: 'Kanlı Yeşim', c: '#5aff8a', d: r => `Canın doluyken +%${3 + r * 2} hasar (en az yarısı), +%10 hareket hızı` },
  respite:  { n: 'Dinlenme Taşı', c: '#8ab8ff', d: r => `Canın azaldıkça alınan hasar %${2 + r * 2}'e kadar azalır` },
  hunger:   { n: 'Açlık', c: '#c0203a', d: r => `Öldürünce canın %${4 + r * 2}'i yenilenir (10 sn'de bir)` },
  zwenson:  { n: 'Kara Canavar', c: '#7a4aff', d: r => `Öldürünce kara bir canavar çevreye %${120 + r * 40} hasar verir (6 sn'de bir)` },
  bile:     { n: 'Sızan Safra', c: '#9adf2a', d: r => `Vuruşların %8 şansla ${6} sn boyunca %${60 + r * 20} zehir verir; ölen yayar` },
  wolf:     { n: 'Uluyan Çağrı', c: '#b0d8ff', d: r => `Temel saldırın %12 şansla hayalet kurt saldırtır: yol boyunca %${180 + r * 60} hasar (8 sn'de bir)` },
  thunder:  { n: 'Şimşek Çekirdeği', c: '#ffe14a', d: r => `Her 10 temel saldırıda 5 düşmana sekiz şimşek: %${120 + r * 40} hasar` },
  fang:     { n: 'Ateşli Diş', c: '#ff9a3a', d: r => `Vurduğun düşman senden her vuruşta +%1 fazla hasar alır (en çok %${4 + r * 2})` },
  blessing: { n: 'Layıkların Kutsaması', c: '#ffd080', d: r => `Hasar alınca %20 şansla çevreye en yüksek canının %${8 + r * 3}'i kadar hasar (12 sn'de bir)` },
  phoenix:  { n: 'Anka Külleri', c: '#ff7a10', d: r => `Ölümcül darbeyi engeller, ${4 + r} sn kalkan verir (${200 - r * 20} sn'de bir)` },
  seled:    { n: 'Seled\'in Zaferi', c: '#e05aff', d: r => `Elit ya da boss öldürünce 30 sn +%${5 + r * 2} hasar` },
};
export const LG_RANK = [0, 1, 3, 5, 8, 12]; export const LG_SLOTS = 6;
export const lgRank = n => { let r = 0; for (let i = 1; i <= 5; i++) if (n >= LG_RANK[i]) r = i; return r; };
// v12 Ultimate Saldırı (Diablo Immortal): temel saldırı vuruşları göstergeyi doldurur; dolunca R ile 12 sn güçlenmiş temel saldırı + 3 sn kalkan
export const ULT = {
  barb:   { n: 'Kan ve Öfke', d: 'Yarma %70 güçlü, daha geniş; her vuruş canının %3\'ünü yeniler.', fx: { dmg: 1.7, range: 1.3, arc: 1.5 }, heal: .03 },
  sorc:   { n: 'Buz Füzesi Seli', d: 'Ateş Oku yerine 3 buz füzesi: yavaşlatır.', fx: { count: 2, dmg: .85 }, set: { color: 0x9ad8ff, slow: { pct: 40, dur: 1.5 } } },
  hunter: { n: 'Ok Sağanağı', d: 'Her atışta 5 delici ok.', fx: { count: 4, dmg: .62 }, set: { spread: .7, pierce: 3 } },
  necro:  { n: 'Açlık Çeken Ruh Ateşi', d: 'Ruh Ateşi yerine 4 güdümlü kemik ruhu.', fx: { count: 3, dmg: .7 }, set: { spread: 1.2, color: 0x9aff7a } },
  crusader: { n: 'Karşı Saldırı Fırtınası', d: 'Cezalandır önündeki herkesi vurur; +%60 hasar.', fx: { dmg: 1.6, range: 1.4, arc: 2 } },
  monk:   { n: 'Şimşek Akısı', d: 'Yumruklar 12 sn boyunca şimşek dalgası saçar.', set: { type: 'nova', radius: 4, color: 0x9ad8ff }, fx: { dmg: 1.7 } },
  bloodknight: { n: 'Kan Bayramı', d: 'Kan Kesiği her vuruşta canının %3\'ünü yeniler, +%50 hasar.', fx: { dmg: 1.5, arc: 1.4 }, heal: .03 },
  tempest: { n: 'Dalga Kıran', d: 'Dalga Kesiği çevreni saran su dalgasına dönüşür.', set: { type: 'nova', radius: 4.4, color: 0x60c0ff }, fx: { dmg: 1.8 } },
  druid:  { n: 'Diken Sağanağı', d: 'Diken Kırbacı 5 zehirli diken atar.', fx: { count: 4, dmg: .65 }, set: { spread: .8 } },
  alch:   { n: 'Kızıl İksir Seli', d: 'Asit Şişesi her atışta 5 şişe fırlatır.', fx: { count: 4, dmg: .65 }, set: { spread: .8 } },
  plague: { n: 'Korku Tırpanı', d: 'Çürük Kılıç yerine çevreni biçen dev tırpan: itip zehirler.', set: { type: 'nova', radius: 4.6, color: 0x9aff40 }, fx: { dmg: 1.9 } },
};
export const ULT_TIME = 12;
export const FLOORS = 3; // v10: Diablo gibi çok katlı zindanlar (boss son katta)
export const STASH = 120; // profil kasası (kasabada)
export const BAG = 64;   // MU gibi 8x8 çanta
export const VERSION = '31.0.0';
// Karakter görünüm düzenleyici paletleri (renk çarpanları)
export const LOOK = {
  skin: [0xffffff, 0xf4dcc8, 0xdcb494, 0xb88a64, 0x8c6040, 0x6a4630, 0xc4dcac, 0xd6d0ff],
  cloth: [0xffffff, 0xff8a80, 0x8aa8ff, 0x96e096, 0x707070, 0xe8c878, 0xc890ff, 0xffb46a],
  cape: [0xffffff, 0xd03028, 0x2848c8, 0x2a8a3a, 0x303030, 0xd8a838, 0x7a38c8, 0xf0f0f0],
  h: [.88, .94, 1, 1.07, 1.15], w: [.86, .93, 1, 1.1, 1.22],
  hair: [0x3a2618, 0x14100c, 0x7a4a24, 0xc89850, 0xa03a1c, 0x9a9a9a, 0xe8e0d0, 0x4a2a4a],
};
/** Irka özel ten paleti (0 = ırkın kendi rengi). Ork yeşil→kömür siyahı, elf porselen→kara elf, cüce kızıl ten, insan açık→koyu */
export const RACE_SKIN = {
  human: [0xe8c0a0, 0xf4dcc8, 0xc8966c, 0x9a6844, 0x6a4430, 0x3a2418],
  elf: [0xf0e0d0, 0xfff0e6, 0xdcbc94, 0xb4a8d0, 0x9aa0aa, 0x4a3e5a],
  dwarf: [0xd8a080, 0xecc0a0, 0xb47a58, 0x8a5a3c, 0x5c3a28, 0x8a8a84],
  orc: [0x6e8a48, 0x8aa050, 0x5a6a3a, 0x7a7060, 0x4a4a3e, 0x24241e],
};
export const RACE_SKIN_NAME = { human: ['Buğday', 'Açık', 'Esmer', 'Kumral', 'Koyu', 'Siyah'], elf: ['Fildişi', 'Porselen', 'Altın', 'Lavanta', 'Kül', 'Kara Elf'], dwarf: ['Kızıl', 'Açık', 'Bronz', 'Toprak', 'Koyu', 'Taş'], orc: ['Yeşil', 'Açık Yeşil', 'Bataklık', 'Kül', 'Kömür', 'Siyah'] };
export const LOOK_DEF = { s: 0, c: 0, k: 0, h: 2, w: 2, g: 0, y: 0, hc: 0 };
/** Eşya görünüm kodu: kademe (eşya seviyesi + nadirlik) << 3 | stil (eşyanın adı/kimliğinden). Aynı tabanın her eşyası farklı görünür. */
export function itemVar(it) {
  if (!it) return 0; let h = 2166136261; const s = String(it.name || it.id || it.base || ''); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  const t = Math.min(4, Math.floor((it.ilvl || 1) / 14) + (it.rarity >= 3 || it.set ? 1 : 0)); return t << 3 | (h & 7);
}
export function lookStr(eq, look) {
  const L = look || LOOK_DEF, r = it => it ? it.rarity : -1, u = it => it ? it.up || 0 : 0, x = it => it && it.exc ? 1 : 0;
  return [eq.weapon ? eq.weapon.base : '', r(eq.weapon), eq.weapon ? eq.weapon.up || 0 : 0, eq.helm ? eq.helm.base : '', r(eq.helm), r(eq.chest), r(eq.gloves), r(eq.boots), L.s, L.c, L.k, L.h, L.w, eq.chest ? eq.chest.base : '', eq.gloves ? eq.gloves.base : '', eq.boots ? eq.boots.base : '', L.g || 0, L.y || 0, L.hc || 0, u(eq.helm), u(eq.chest), u(eq.gloves), u(eq.boots), eq.wings ? eq.wings.base : '', u(eq.wings), eq.pet ? eq.pet.base : '', x(eq.weapon), x(eq.chest), itemVar(eq.weapon), awakeLv(eq.weapon), itemVar(eq.helm), itemVar(eq.chest), itemVar(eq.gloves), itemVar(eq.boots)].join('~');
}
export function parseLook(str) {
  const a = String(str || '').split('~'), n = i => (a[i] === undefined || a[i] === '' ? -1 : +a[i]);
  return { wb: a[0] || '', wr: n(1), wu: Math.max(0, n(2)), hb: a[3] || '', hr: n(4), cr: n(5), gr: n(6), br: n(7), s: Math.max(0, n(8)), c: Math.max(0, n(9)), k: Math.max(0, n(10)), h: n(11) < 0 ? 2 : n(11), w: n(12) < 0 ? 2 : n(12), cb: a[13] || '', gb: a[14] || '', bb: a[15] || '', g: Math.max(0, n(16)), y: Math.max(0, n(17)), hc: Math.max(0, n(18)), hu: Math.max(0, n(19)), cu: Math.max(0, n(20)), gu: Math.max(0, n(21)), bu: Math.max(0, n(22)), wing: a[23] || '', wingU: Math.max(0, n(24)), pet: a[25] || '', wx: Math.max(0, n(26)), cx: Math.max(0, n(27)), wv: Math.max(0, n(28)), wa: Math.max(0, n(29)), hv: Math.max(0, n(30)), cv: Math.max(0, n(31)), gv: Math.max(0, n(32)), bv: Math.max(0, n(33)) };
}

export const RACES = {
  human: { name: 'İnsan', desc: '+%10 XP, +%10 altın bulma', mods: { xp: .10, goldFind: 10 }, scale: [1, 1, 1], skin: 0xc8a07a },
  elf:   { name: 'Elf', desc: '+%8 kritik, +%10 hareket, -%10 can', mods: { crit: 8, moveSpeed: 10, hpMul: -.10 }, scale: [.92, 1.08, .92], skin: 0xead6b8 },
  dwarf: { name: 'Cüce', desc: '+%20 can, +25 zırh, +%10 altın, -%5 hareket', mods: { hpMul: .20, armor: 25, goldFind: 10, moveSpeed: -5 }, scale: [1.22, .8, 1.22], skin: 0xb07a58 },
  orc:   { name: 'Ork', desc: '+%15 hasar, +%2 can çalma', mods: { dmgPct: 15, lifeSteal: 2 }, scale: [1.1, 1.02, 1.1], skin: 0x6b8a4a },
};

export const CLASSES = {
  barb:   { tree: ['cleave', 'bash', 'whirl', 'axethrow', 'rend', 'hota', 'p_ruthless', 'p_weapon', 'leap', 'warcry', 'ancients', 'bloodnova', 'p_ironskin', 'quake', 'seismic', 'battlerage', 'p_bloodthirst', 'p_unstop', 'wrath', 'k_bloodrage', 'k_juggernaut'], st: { str: 28, agi: 20, vit: 25, ene: 10 }, prim: 'str',  name: 'Barbar', res: 'Öfke', resColor: '#b3241b', resMax: 100, resRegen: -3, hp: 150, hpLvl: 15, armor: 25, atkSpd: 1.15, speed: 5.4, color: 0x6b4226, accent: 0x9a9a9a, weapon: 'axe', desc: 'Yakın dövüş ustası. Vurdukça öfke biriktirir. %20 daha az hasar alır.', skills: ['cleave', 'leap', 'whirl', 'warcry', 'quake'] },
  sorc:   { tree: ['firebolt', 'iceshard', 'fireball', 'arcorb', 'chainlight', 'p_power', 'p_mind', 'frostnova', 'teleport', 'manashield', 'icearmor', 'p_flow', 'p_ward', 'meteor', 'lightning', 'blizzard', 'p_haste', 'firestorm', 'k_glass', 'k_arcane'], st: { str: 18, agi: 18, vit: 15, ene: 30 }, prim: 'ene',  name: 'Büyücü', res: 'Mana', resColor: '#2a5bd7', resMax: 130, resRegen: 9, hp: 95, hpLvl: 9, armor: 6, atkSpd: 1.2, speed: 5.2, color: 0x2a2450, accent: 0xd0a040, weapon: 'staff', desc: 'Ateş ve buz ile kalabalıkları siler.', skills: ['firebolt', 'fireball', 'frostnova', 'teleport', 'meteor'] },
  hunter: { tree: ['arrow', 'quickshot', 'multishot', 'explarrow', 'poisonarrow', 'p_sharp', 'p_marks', 'vault', 'wolves', 'smokescreen', 'shadowstep', 'p_agile', 'trap', 'rain', 'fanknives', 'strafe', 'p_slayer', 'p_lethal', 'arrowstorm', 'k_sniper', 'k_swift'], st: { str: 22, agi: 28, vit: 20, ene: 15 }, prim: 'agi',  name: 'İblis Avcısı', res: 'Odak', resColor: '#c98a1b', resMax: 100, resRegen: 6, hp: 105, hpLvl: 10, armor: 12, atkSpd: 1.45, speed: 5.8, color: 0x2b2b2b, accent: 0x8a1b1b, weapon: 'bow', desc: 'Uzaktan ölüm yağdırır, çevik ve tuzakçı.', skills: ['arrow', 'multishot', 'vault', 'trap', 'rain'] },
  plague: { tree: ['rotblade', 'plaguestrike', 'cloud', 'bonespear', 'corpse', 'p_rot', 'p_leech', 'skeletons', 'shieldbash', 'shroud', 'souldrain', 'p_carapace', 'p_vigor', 'pestilence', 'miasma', 'graspgrave', 'rotaura', 'p_toxic', 'blackplague', 'k_undying', 'k_contagion'], st: { str: 26, agi: 18, vit: 28, ene: 12 }, prim: 'str',  name: 'Veba Şövalyesi', res: 'Veba', resColor: '#4f9a2a', resMax: 100, resRegen: 8, hp: 135, hpLvl: 14, armor: 30, atkSpd: 1.0, speed: 5.0, color: 0x3b4a2a, accent: 0x7aff3a, weapon: 'mace', desc: 'Zehir ve kalkanla çürüten dayanıklı şövalye. %15 daha az hasar alır.', skills: ['rotblade', 'cloud', 'shieldbash', 'shroud', 'pestilence'] },
  necro: { tree: ['soulfire', 'bonescythe', 'deathnova', 'bonespear', 'corpse', 'p_n1', 'p_n2', 'bonearmor', 'dreadwalk', 'p_n3', 'p_n4', 'golem', 'cursedland', 'soulharvest', 'p_n5', 'p_n6', 'armyofdead', 'skeletons', 'k_n1', 'k_n2'], st: { str: 16, agi: 18, vit: 18, ene: 30 }, prim: 'ene', name: 'Nekromant', res: 'Ruh Özü', resColor: '#3aa060', resMax: 120, resRegen: 8, hp: 100, hpLvl: 10, armor: 10, atkSpd: 1.15, speed: 5.2, color: 1710626, accent: 10157946, weapon: 'scythe', desc: 'Ölüleri kaldırır, ruhları biçer.', skills: ['soulfire', 'skeletons', 'deathnova', 'bonearmor', 'golem'] },
  crusader: { tree: ['punish', 'sacredfire', 'spinshield', 'shieldglare', 'p_c1', 'p_c2', 'fallingsword', 'consecrate', 'warhorse', 'p_c3', 'p_c4', 'condemn', 'sweep', 'holyaura', 'angels', 'p_c5', 'p_c6', 'heavenfury', 'k_c1', 'k_c2'], st: { str: 28, agi: 16, vit: 28, ene: 12 }, prim: 'str', name: 'Haçlı', res: 'İnanç', resColor: '#e0c050', resMax: 100, resRegen: 6, hp: 150, hpLvl: 15, armor: 34, atkSpd: 1.05, speed: 5.0, color: 13680784, accent: 16769152, weapon: 'sword', desc: 'Kalkan ve kutsal ateşle savaşan zırhlı şövalye. %18 daha az hasar alır.', skills: ['punish', 'spinshield', 'shieldglare', 'fallingsword', 'consecrate'] },
  monk: { tree: ['fists', 'deadlyreach', 'waveoflight', 'cyclone', 'p_m1', 'p_m2', 'dashingstrike', 'sevensided', 'mantra', 'p_m3', 'p_m4', 'sanctuary', 'palm', 'allies', 'p_m5', 'p_m6', 'heavenfist', 'k_m1', 'k_m2', 'chainlight'], st: { str: 18, agi: 30, vit: 20, ene: 14 }, prim: 'agi', name: 'Keşiş', res: 'Chi', resColor: '#ffd070', resMax: 100, resRegen: 7, hp: 115, hpLvl: 11, armor: 18, atkSpd: 1.5, speed: 6.0, color: 12615728, accent: 16769184, weapon: 'dagger', desc: 'Işık hızında yumruklar ve kutsal teknikler. %8 daha az hasar alır.', skills: ['fists', 'waveoflight', 'cyclone', 'dashingstrike', 'sevensided'] },
  bloodknight: { tree: ['bloodslash', 'bloodlance', 'batswarm', 'bloodbath', 'p_b1', 'p_b2', 'crimson', 'bloodleap', 'feast', 'p_b3', 'p_b4', 'bloodpool', 'bats', 'sanguine', 'p_b5', 'p_b6', 'bloodmoon', 'k_b1', 'k_b2', 'bloodnova'], st: { str: 28, agi: 18, vit: 24, ene: 12 }, prim: 'str', name: 'Kan Şövalyesi', res: 'Kan', resColor: '#a01020', resMax: 100, resRegen: 6, hp: 140, hpLvl: 14, armor: 24, atkSpd: 1.1, speed: 5.3, color: 3803664, accent: 16719920, weapon: 'sword', desc: 'Kanla beslenen vampir şövalye; vurdukça iyileşir. %12 daha az hasar alır.', skills: ['bloodslash', 'batswarm', 'bloodbath', 'crimson', 'bloodleap'] },
  tempest: { tree: ['wavecut', 'squall', 'flurry', 'tempestrush', 'p_t1', 'p_t2', 'monsoon', 'whirlpool', 'seaborne', 'p_t3', 'p_t4', 'stormspirits', 'thunderclap', 'tidal', 'p_t5', 'p_t6', 'typhoon', 'k_t1', 'k_t2', 'chainlight'], st: { str: 20, agi: 30, vit: 20, ene: 14 }, prim: 'agi', name: 'Fırtına Savaşçısı', res: 'Akıntı', resColor: '#3090e0', resMax: 100, resRegen: 8, hp: 120, hpLvl: 12, armor: 18, atkSpd: 1.35, speed: 5.7, color: 2116202, accent: 8442111, weapon: 'sword', desc: 'Rüzgâr ve dalgayla dans eden ikiz kılıçlı savaşçı. %8 daha az hasar alır.', skills: ['wavecut', 'flurry', 'tempestrush', 'monsoon', 'whirlpool'] },
  druid: { tree: ['thornlash', 'stonefist', 'earthspike', 'entangle', 'p_d1', 'p_d2', 'barkskin', 'rejuv', 'wolves', 'p_d3', 'p_d4', 'grizzly', 'tornado', 'lavaburst', 'p_d5', 'p_d6', 'cataclysm', 'k_d1', 'k_d2', 'tempestrush'], st: { str: 20, agi: 18, vit: 24, ene: 26 }, prim: 'ene', name: 'Druid', res: 'Doğa', resColor: '#50a030', resMax: 110, resRegen: 8, hp: 120, hpLvl: 12, armor: 20, atkSpd: 1.15, speed: 5.3, color: 3820064, accent: 8437824, weapon: 'staff', desc: 'Toprak, fırtına ve vahşi yoldaşlarla savaşan doğa bekçisi. %10 daha az hasar alır.', skills: ['thornlash', 'earthspike', 'entangle', 'wolves', 'grizzly'] },
};

// type: melee | proj | nova | ground | leap | blink | dash | buff | trap | cloud
export const SKILLS = {
  // Barbar
  cleave:     { basic: 1, name: 'Yarma', icon: '🪓', type: 'melee', range: 2.8, arc: 2.2, dmg: 1.38, gen: 9, unlock: 1, color: 0xff7744, snd: 'swing', desc: 'Önündeki düşmanları yarar. Öfke üretir.' },
  leap:       { ch: 2, name: 'Sıçrayış', icon: '🦘', type: 'leap', range: 10, radius: 3.2, dmg: 3.13, cd: 7, gen: 15, unlock: 8, color: 0xffaa55, snd: 'slam', stun: .6, desc: 'Hedefe sıçrar, iner ve sersemletir.' },
  whirl:      { name: 'Girdap', icon: '🌀', type: 'nova', radius: 4.2, dmg: 2.6, cost: 30, cd: 1.5, unlock: 3, color: 0xdddddd, snd: 'whirl', desc: 'Etrafındaki herkese dönerek vurur.' },
  warcry:     { name: 'Savaş Narası', icon: '📯', type: 'buff', cd: 18, gen: 40, unlock: 8, color: 0xff3300, snd: 'warcry', buff: { dur: 8, dmgPct: 35, armorPct: 30 }, desc: '8 sn +%35 hasar, +%30 zırh, 40 öfke.' },
  quake:      { name: 'Deprem', icon: '🌋', type: 'nova', radius: 8, dmg: 9, cost: 50, cd: 25, unlock: 15, color: 0xff5500, snd: 'quake', stun: 1.2, desc: 'Yeri yarar: devasa alan hasarı ve sersemletme.' },
  // Büyücü
  firebolt:   { basic: 1, name: 'Ateş Oku', icon: '🔥', type: 'proj', speed: 22, dmg: 1.32, gen: 3, unlock: 1, color: 0xff6a1a, snd: 'firebolt', size: .35, desc: 'Hızlı ateş mermisi. Mana yeniler.' },
  fireball:   { name: 'Ateş Topu', icon: '☄', type: 'proj', speed: 16, dmg: 0.97, radius: 3, cost: 16, unlock: 3, color: 0xff4400, snd: 'fireball', size: .7, desc: 'Çarpınca patlayan ateş topu.' },
  frostnova:  { name: 'Buz Novası', icon: '❄', type: 'nova', radius: 5.5, dmg: 3, cost: 25, cd: 6, unlock: 8, color: 0x88ccff, snd: 'frost', slow: { pct: 55, dur: 3 }, desc: 'Etrafı dondurur ve yavaşlatır.' },
  teleport:   { ch: 2, name: 'Işınlanma', icon: '✨', type: 'blink', range: 11, cost: 12, cd: 4, unlock: 8, color: 0xaa88ff, snd: 'blink', desc: 'Anında hedef noktaya ışınlan.' },
  meteor:     { name: 'Meteor', icon: '🌠', type: 'ground', range: 16, radius: 4.5, dmg: 3.2, delay: 1.0, cost: 45, cd: 12, unlock: 15, color: 0xff3300, snd: 'meteor', burn: { dur: 3, pct: .4 }, desc: 'Gökten meteor indirir, yere ateş bırakır.' },
  // İblis Avcısı
  arrow:      { basic: 1, name: 'Delici Ok', icon: '🏹', type: 'proj', speed: 30, dmg: 1.0, gen: 6, pierce: 2, unlock: 1, color: 0xffe0a0, snd: 'arrow', size: .25, desc: 'Bir düşmanı delip geçen ok. Odak üretir.' },
  multishot:  { name: 'Çoklu Atış', icon: '🎯', type: 'proj', speed: 28, dmg: 0.42, pierce: 1, count: 5, spread: .55, cost: 12, unlock: 3, color: 0xffd080, snd: 'multishot', size: .25, desc: 'Yelpaze şeklinde 5 ok.' },
  vault:      { ch: 3, name: 'Takla', icon: '💨', type: 'dash', range: 7, cost: 8, cd: 3, unlock: 8, color: 0xcccccc, snd: 'dash', desc: 'Hızla yuvarlanıp kaç.' },
  trap:       { name: 'Bomba Tuzağı', icon: '💣', type: 'trap', range: 12, radius: 3.4, dmg: 3, delay: .8, cost: 22, cd: 2.5, unlock: 15, color: 0xff8822, snd: 'trap', desc: 'Kurulup patlayan tuzak.' },
  rain:       { name: 'Ok Yağmuru', icon: '🌧', type: 'cloud', range: 16, radius: 5, dmg: 1.41, dur: 4, tick: .5, cost: 40, cd: 15, unlock: 15, color: 0xffd9a0, snd: 'rain', desc: 'Bölgeye 4 sn ok yağdırır.' },
  // Veba Şövalyesi
  rotblade:   { basic: 1, name: 'Çürük Kılıç', icon: '🗡', type: 'melee', range: 2.7, arc: 2.0, dmg: 1.15, gen: 8, unlock: 1, color: 0x88ff44, snd: 'swing', poison: { dur: 3, pct: .3 }, desc: 'Vurur ve zehirler.' },
  cloud:      { name: 'Veba Bulutu', icon: '☣', type: 'cloud', range: 13, radius: 3.8, dmg: 0.55, dur: 6, tick: .5, cost: 22, cd: 3, unlock: 3, color: 0x77dd33, snd: 'poison', slow: { pct: 25, dur: 1 }, desc: 'Zehirli bulut: sürekli hasar ve yavaşlatma.' },
  shieldbash: { ch: 2, name: 'Kalkan Darbesi', icon: '🛡', type: 'melee', range: 3.2, arc: 1.4, dmg: 7.8, cost: 15, cd: 4, unlock: 8, color: 0xccff88, snd: 'bash', stun: 1.2, desc: 'Ağır darbe, uzun sersemletme.' },
  shroud:     { name: 'Ölüm Örtüsü', icon: '💀', type: 'buff', cd: 20, unlock: 8, color: 0x55ff33, snd: 'shroud', buff: { dur: 8, armorPct: 50, lifeSteal: 8 }, desc: '8 sn +%50 zırh, +%8 can çalma.' },
  pestilence: { name: 'Salgın', icon: '🦠', type: 'nova', radius: 8, dmg: 4.2, cost: 45, cd: 22, unlock: 15, color: 0x66ff22, snd: 'pestilence', poison: { dur: 5, pct: 1.2 }, desc: 'Dev zehir dalgası, ağır zehir bırakır.' },
  // ---- v4: genişletilmiş beceri ağacı (her sınıfa +5 aktif, +5 pasif) ----
  bash:        { name: 'Ezici Darbe', icon: '🔨', type: 'melee', range: 2.6, arc: 1.2, dmg: 0.92, gen: 7, unlock: 1, basic: 1, color: 0xffcc88, snd: 'bash', stun: .35, desc: 'Tek hedefe ağır darbe, kısa sersemletme. Öfke üretir.' },
  axethrow: { name: 'Zincirli Mızrak', icon: '⛓', type: 'proj', speed: 22, dmg: 1.48, cost: 14, pierce: 3, pull: 1, unlock: 3, color: 0xc0a080, snd: 'metal', size: .4, desc: 'Delici zincirli mızrak: vurduğu düşmanları yanına çeker.' },
  seismic: { ch: 3, name: 'Öfkeli Hücum', icon: '🐂', type: 'dash', range: 9, dmg: 2.4, knock: 1, cd: 5, gen: 10, unlock: 15, color: 0xc08a50, snd: 'dash', desc: 'Yolundaki herkesi vurup savurarak ileri atılır. 3 yük.' },
  rend:        { name: 'Parçalama', icon: '🩸', type: 'nova', radius: 3.6, dmg: 0.65, cost: 20, unlock: 3, color: 0xaa1010, snd: 'whirl', poison: { dur: 5, pct: 1.1 }, desc: 'Etrafı parçalar, 5 sn kanama bırakır.' },
  battlerage: { name: 'Ölümsüz Öfke', icon: '😤', type: 'buff', cd: 30, gen: 25, unlock: 15, color: 0xff3010, snd: 'warcry', buff: { dur: 5, undying: 1, lifeSteal: 15, dmgPct: 15 }, desc: '5 sn ölmezsin; +%15 can çalma ve hasar.' },
  iceshard:    { name: 'Buz Kıymığı', icon: '🧊', type: 'proj', speed: 24, dmg: 0.61, gen: 3, unlock: 1, basic: 1, color: 0x9ad8ff, snd: 'frost', size: .32, slow: { pct: 30, dur: 1.5 }, desc: 'Yavaşlatan buz mermisi. Mana yeniler.' },
  lightning:   { name: 'Yıldırım Çarpması', icon: '⚡', type: 'ground', vis: 'bolt', range: 15, radius: 2.6, dmg: 1.31, delay: .15, cost: 18, cd: 1, unlock: 15, color: 0xaaccff, snd: 'blink', stun: .3, desc: 'Hedefe gökten yıldırım indirir.' },
  blizzard:    { name: 'Kar Fırtınası', icon: '🌨', type: 'cloud', range: 15, radius: 5, dmg: 0.58, dur: 5, tick: .5, cost: 35, cd: 10, unlock: 15, color: 0xbfe6ff, snd: 'frost', slow: { pct: 50, dur: 1 }, desc: 'Bölgeye 5 sn dondurucu fırtına.' },
  arcorb: { name: 'Kara Delik', icon: '🌑', type: 'ground', range: 13, radius: 4.5, dmg: 3.4, delay: 1.2, pull: 1, cost: 30, cd: 8, unlock: 3, color: 0x8040ff, snd: 'summon', desc: 'Düşmanları içine çeken, sonra patlayan kara delik.' },
  manashield:  { name: 'Mana Kalkanı', icon: '🛡', type: 'buff', cd: 22, unlock: 8, color: 0x6a8aff, snd: 'shroud', buff: { dur: 10, armorPct: 70 }, desc: '10 sn +%70 zırh.' },
  quickshot: { name: 'Dönen Çakram', icon: '🌀', type: 'proj', speed: 22, dmg: 0.8, gen: 5, pierce: 4, unlock: 1, basic: 1, color: 0xffd0a0, snd: 'multishot', size: .4, desc: '4 düşmanı delip geçen dönen çakram. Odak üretir.' },
  explarrow:   { name: 'Patlayan Ok', icon: '💥', type: 'proj', speed: 26, dmg: 1.02, radius: 2.6, cost: 18, unlock: 3, color: 0xff9944, snd: 'arrow', size: .3, desc: 'Çarpınca patlayan ok.' },
  fanknives:   { name: 'Bıçak Yelpazesi', icon: '🔪', type: 'nova', radius: 3.8, dmg: 4.5, cost: 20, cd: 4, unlock: 15, color: 0xdddddd, snd: 'whirl', slow: { pct: 40, dur: 2 }, desc: 'Etrafa bıçak saçar, yavaşlatır.' },
  smokescreen: { name: 'Duman Perdesi', icon: '🌫', type: 'buff', cd: 14, unlock: 8, color: 0x888888, snd: 'shroud', buff: { dur: 4, moveSpeed: 45, armorPct: 50 }, desc: '4 sn +%45 hız, +%50 zırh.' },
  strafe:      { name: 'Tarama', icon: '🎇', type: 'proj', speed: 28, dmg: 1.86, count: 9, spread: 2.2, cost: 30, cd: 5, unlock: 15, color: 0xffd080, snd: 'multishot', size: .22, desc: 'Geniş açıya 9 ok yağdırır.' },
  // --- v9.3 yeni beceriler (Diablo 4 kümeleri: çekirdek / savunma / nihai, anahtar pasifler) ---
  hota:        { name: 'Atalar Çekici', icon: '🔨', type: 'melee', range: 3, arc: 1.3, dmg: 2.0, cost: 35, stun: .5, unlock: 3, color: 0xffaa33, snd: 'slam', desc: 'Tek ağır çekiç darbesi, kısa sersemletme.' },
  bloodnova:   { name: 'Kan Girdabı', icon: '🩸', type: 'nova', radius: 4.5, dmg: 1.8, cd: 8, heal: .08, unlock: 8, color: 0xcc1010, snd: 'whirl', desc: 'Etrafı yarar, canının %8\'ini geri kazanırsın.' },
  wrath:       { name: 'Yıkıcı Öfke', icon: '💢', type: 'buff', cd: 50, gen: 50, unlock: 25, ult: 1, color: 0xff2200, snd: 'warcry', buff: { dur: 12, dmgPct: 60, moveSpeed: 25, atkSpd: 25 }, desc: 'NİHAİ: 12 sn +%60 hasar, +%25 hız ve saldırı hızı.' },
  k_bloodrage: { name: 'Kan Öfkesi', icon: '🔥', type: 'passive', key: 1, unlock: 35, pas: { dmgPct: 30, armorPct: -15 }, desc: 'ANAHTAR: +%30 hasar, -%15 zırh.' },
  k_juggernaut:{ name: 'Dev Gövde', icon: '🛡', type: 'passive', key: 1, unlock: 35, pas: { armorPct: 30, hpPct: 20, msPct: -8 }, desc: 'ANAHTAR: +%30 zırh, +%20 can, -%8 hız.' },
  chainlight:  { name: 'Zincir Şimşek', icon: '⚡', type: 'proj', speed: 26, dmg: 1.4, pierce: 1, cost: 18, unlock: 3, color: 0x9ad0ff, snd: 'bolt', size: .3, desc: 'Düşmanları delip geçen şimşek.' },
  icearmor:    { name: 'Buz Zırhı', icon: '🧊', type: 'buff', cd: 16, unlock: 8, color: 0x9ad8ff, snd: 'frost', heal: .05, buff: { dur: 8, armorPct: 60 }, desc: '8 sn +%60 zırh, canının %5\'i.' },
  firestorm:   { name: 'Kıyamet Fırtınası', icon: '☄', type: 'cloud', range: 14, radius: 6, dmg: 1.6, dur: 6, tick: .5, cost: 40, cd: 45, unlock: 25, ult: 1, color: 0xff5010, snd: 'fireball', desc: 'NİHAİ: geniş alana 6 sn ateş yağdırır.' },
  k_glass:     { name: 'Cam Top', icon: '🔮', type: 'passive', key: 1, unlock: 35, pas: { dmgPct: 35, hpPct: -15 }, desc: 'ANAHTAR: +%35 hasar, -%15 can.' },
  k_arcane:    { name: 'Gizem Akışı', icon: '✨', type: 'passive', key: 1, unlock: 35, pas: { cdr: 20, resRegen: 3 }, desc: 'ANAHTAR: %20 bekleme azaltma, +3 kaynak yenilenmesi.' },
  poisonarrow: { name: 'Zehirli Ok', icon: '🟢', type: 'proj', speed: 28, dmg: 0.7, cost: 14, unlock: 3, color: 0x88ff44, snd: 'arrow', size: .25, poison: { dur: 4, pct: .4 }, desc: 'Zehirleyen ok.' },
  shadowstep:  { name: 'Gölge Adımı', icon: '👤', type: 'blink', range: 9, cd: 6, unlock: 8, color: 0x8a6aff, snd: 'teleport', buff: { dur: 3, dmgPct: 40 }, desc: 'Gölgeden gölgeye geç, 3 sn +%40 hasar.' },
  arrowstorm:  { name: 'Ok Fırtınası', icon: '🌪', type: 'cloud', range: 16, radius: 6, dmg: 1.3, dur: 6, tick: .4, cost: 40, cd: 45, unlock: 25, ult: 1, color: 0xffe0a0, snd: 'rain', desc: 'NİHAİ: geniş alana 6 sn ok fırtınası.' },
  k_sniper:    { name: 'Keskin Göz', icon: '🎯', type: 'passive', key: 1, unlock: 35, pas: { critDmg: 40, crit: 6, msPct: -5 }, desc: 'ANAHTAR: +%40 kritik hasarı, +%6 kritik, -%5 hız.' },
  k_swift:     { name: 'Rüzgâr Ayak', icon: '💨', type: 'passive', key: 1, unlock: 35, pas: { msPct: 15, asPct: 20 }, desc: 'ANAHTAR: +%15 hız, +%20 saldırı hızı.' },
  souldrain:   { name: 'Ruh Emme', icon: '👻', type: 'nova', radius: 4, dmg: 1.6, cd: 7, cost: 15, heal: .1, unlock: 8, color: 0x99ff66, snd: 'poison', desc: 'Etraftan ruh emer, canının %10\'u.' },
  ancients:    { name: 'Atalar\'ın Çağrısı', icon: '🗿', type: 'summon', ally: 'orc', anm: 'Ata', asz: 1.35, count: 2, dur: 15, dmg: 2.6, cost: 40, cd: 24, unlock: 15, color: 0xffcc66, snd: 'summon', desc: 'İki dev ata savaşçısını yanına çağırır (15 sn).' },
  wolves:      { name: 'Kurt Sürüsü', icon: '🐺', type: 'summon', ally: 'hound', anm: 'Kurt', asz: 1.1, count: 3, dur: 20, dmg: 1.2, cost: 25, cd: 16, unlock: 8, color: 0xd0c0a0, snd: 'summon', desc: 'Senin için avlanan 3 kurt çağırır (20 sn).' },
  soulfire: { basic: 1, name: 'Ruh Ateşi', icon: '🔥', type: 'proj', speed: 18, dmg: 1.42, radius: 2, gen: 4, unlock: 1, color: 7012250, snd: 'firebolt', size: .45, desc: 'Çarpınca patlayan ruh ateşi topu. Ruh Özü üretir.' },
  bonescythe: { basic: 1, name: 'Kemik Tırpanı', icon: '⚔', type: 'melee', range: 3.2, arc: 2.6, dmg: 1.26, gen: 4, unlock: 1, color: 14215360, snd: 'swing', desc: 'Önündekileri geniş bir kemik tırpanla biçer.' },
  deathnova: { name: 'Ölüm Novası', icon: '💀', type: 'nova', radius: 5, dmg: 4.9, cost: 25, cd: 6, unlock: 3, color: 9109344, snd: 'poison', poison: { dur: 3, pct: .5 }, desc: 'Etrafına zehirli ölüm dalgası yayar.' },
  bonearmor: { name: 'Kemik Zırh', icon: '🦴', type: 'buff', cost: 20, cd: 14, unlock: 8, color: 15261896, snd: 'summon', buff: { dur: 8, armorPct: 60 }, desc: '8 sn boyunca +%60 zırh.' },
  dreadwalk: { ch: 2, name: 'Dehşet Adımı', icon: '👻', type: 'blink', range: 9, cd: 6, unlock: 8, color: 7012250, snd: 'teleport', desc: 'Gölgelerden geçerek ışınlanır.' },
  golem: { name: 'Kemik Golemi', icon: '🗿', type: 'summon', ally: 'golem', anm: 'Kemik Golemi', asz: 1.4, count: 1, dur: 25, dmg: 6.09, cost: 35, cd: 28, unlock: 15, color: 15261896, snd: 'summon', desc: 'Dev bir kemik golemi çağırır (25 sn); yakındaki her ceset golemi %25 güçlendirir.' },
  cursedland: { name: 'Lanetli Toprak', icon: '🕸', type: 'cloud', range: 12, radius: 4.5, dmg: .87, dur: 6, tick: .5, cost: 25, cd: 8, unlock: 15, color: 5933626, snd: 'poison', slow: { pct: 40, dur: 1 }, desc: 'Toprağı lanetler: hasar ve yavaşlatma.' },
  soulharvest: { name: 'Ruh Hasadı', icon: '🌀', type: 'nova', radius: 4.5, dmg: 3.77, heal: .08, cost: 20, cd: 7, unlock: 15, color: 10157946, snd: 'shroud', desc: 'Ruhları biçer, canını yeniler; yakındaki her ceset +%15 hasar ve ek can verir.' },
  armyofdead: { name: 'Ölüler Ordusu', icon: '☠', type: 'cloud', range: 14, radius: 7, dmg: 2.32, dur: 6, tick: .5, cost: 40, cd: 45, unlock: 25, ult: 1, color: 8060762, snd: 'summon', desc: 'NİHAİ: ölüler topraktan fışkırıp alanı yutar.' },
  p_n1: { name: 'Ruh Ustası', icon: '📕', type: 'passive', unlock: 3, pas: { dmgPct: 5 }, desc: 'Sıra başına +%5 hasar.' },
  p_n2: { name: 'Kemik Beden', icon: '🦴', type: 'passive', unlock: 3, pas: { hpPct: 3 }, desc: 'Sıra başına +%3 can.' },
  p_n3: { name: 'Ölüm Dokunuşu', icon: '🖤', type: 'passive', unlock: 8, pas: { critDmg: 6 }, desc: 'Sıra başına +%6 kritik hasarı.' },
  p_n4: { name: 'Karanlık Akış', icon: '⌛', type: 'passive', unlock: 8, pas: { cdr: 2 }, desc: 'Sıra başına -%2 bekleme.' },
  p_n5: { name: 'Ruh Kuyusu', icon: '💧', type: 'passive', unlock: 15, pas: { resRegen: 1 }, desc: 'Sıra başına +1 kaynak/sn.' },
  p_n6: { name: 'Kan Bedeli', icon: '🩸', type: 'passive', unlock: 15, pas: { lifeSteal: .3 }, desc: 'Sıra başına +%0,3 can çalma.' },
  k_n1: { name: 'Ruh Bağı', icon: '💚', type: 'passive', key: 1, unlock: 35, pas: { hpPct: 20, dmgPct: 10 }, desc: 'ANAHTAR: +%20 can, +%10 hasar.' },
  k_n2: { name: 'Ölümün Kucağı', icon: '⚫', type: 'passive', key: 1, unlock: 35, pas: { dmgPct: 35, hpPct: -15 }, desc: 'ANAHTAR: +%35 hasar, -%15 can.' },
  punish: { basic: 1, name: 'Cezalandır', icon: '🗡', type: 'melee', range: 2.8, arc: 1.8, dmg: 1.88, gen: 8, unlock: 1, color: 16769184, snd: 'swing', desc: 'Kılıçla vurur, İnanç üretir.' },
  sacredfire: { basic: 1, name: 'Kutsal Ateş', icon: '🔥', type: 'melee', range: 3.6, arc: 1.2, dmg: 1.65, gen: 6, unlock: 1, color: 16756800, snd: 'firebolt', burn: { dur: 3, pct: .3 }, desc: 'Silahından fışkıran kutsal alev; yakar.' },
  spinshield: { name: 'Dönen Kalkan', icon: '🛡', type: 'proj', speed: 20, dmg: 4.41, pierce: 3, cost: 15, cd: 2, unlock: 3, color: 16769162, snd: 'metal', size: .5, desc: 'Yolundaki herkesi delen dönen kalkan.' },
  shieldglare: { name: 'Kalkan Parıltısı', icon: '✨', type: 'nova', radius: 4.5, dmg: 3.36, stun: .8, cost: 15, cd: 7, unlock: 3, color: 16773296, snd: 'blink', desc: 'Kalkandan çıkan ışık düşmanları kör eder.' },
  fallingsword: { name: 'Düşen Kılıç', icon: '⚔', type: 'leap', range: 10, radius: 3.6, dmg: 7.14, cd: 8, unlock: 8, color: 16769184, snd: 'slam', stun: .6, desc: 'Göğe yükselip kılıcıyla yere çakılır.' },
  consecrate: { name: 'Kutsama', icon: '✝', type: 'cloud', range: 1, radius: 5, dmg: 1.16, dur: 6, tick: .5, cost: 25, cd: 10, unlock: 8, color: 16769152, snd: 'shroud', heal: .06, desc: 'Ayağının altındaki toprağı kutsar.' },
  condemn: { name: 'Lanetleme', icon: '💥', type: 'ground', range: 1, radius: 5.5, dmg: 9.24, delay: 1, cost: 30, cd: 9, unlock: 15, color: 16773312, snd: 'boom', desc: '1 sn sonra çevresinde kutsal patlama.' },
  sweep: { name: 'Süpürme', icon: '🌙', type: 'melee', range: 4.2, arc: 2.8, dmg: 5.04, cost: 15, cd: 2, unlock: 15, color: 16765056, snd: 'whirl', desc: 'Mistik gürzle önünü süpürür.' },
  warhorse: { ch: 2, name: 'Savaş Atı', icon: '🐎', type: 'dash', range: 9, cd: 7, unlock: 8, color: 16777215, snd: 'dash', desc: 'Göksel bir atla ileri atılır.' },
  holyaura: { name: 'Kutsal Hale', icon: '☀', type: 'buff', cost: 20, cd: 16, unlock: 15, color: 16769152, snd: 'rare', buff: { dur: 8, armorPct: 40, dmgPct: 15 }, desc: '8 sn +%40 zırh, +%15 hasar.' },
  angels: { name: 'Melek Muhafızlar', icon: '👼', type: 'summon', ally: 'ghost', anm: 'Melek', asz: 1.2, count: 2, dur: 20, dmg: 4.2, cost: 35, cd: 24, unlock: 15, color: 16773312, snd: 'summon', desc: 'İki melek muhafız çağırır (20 sn).' },
  heavenfury: { name: 'Göklerin Gazabı', icon: '⚡', type: 'cloud', range: 14, radius: 6.5, dmg: 3.57, dur: 6, tick: .5, cost: 40, cd: 45, unlock: 25, ult: 1, color: 16773280, snd: 'bolt', desc: 'NİHAİ: gökten kutsal ışık yağdırır.' },
  p_c1: { name: 'Kutsal Güç', icon: '📖', type: 'passive', unlock: 3, pas: { dmgPct: 5 }, desc: 'Sıra başına +%5 hasar.' },
  p_c2: { name: 'Çelik İnanç', icon: '🛡', type: 'passive', unlock: 3, pas: { armorPct: 6 }, desc: 'Sıra başına +%6 zırh.' },
  p_c3: { name: 'Haçlı Yemini', icon: '✝', type: 'passive', unlock: 8, pas: { hpPct: 3 }, desc: 'Sıra başına +%3 can.' },
  p_c4: { name: 'Adalet', icon: '⚖', type: 'passive', unlock: 8, pas: { crit: 1 }, desc: 'Sıra başına +%1 kritik.' },
  p_c5: { name: 'Lütuf', icon: '🙏', type: 'passive', unlock: 15, pas: { hpRegen: 2 }, desc: 'Sıra başına +2 can/sn.' },
  p_c6: { name: 'Kutsal Kılıç', icon: '🗡', type: 'passive', unlock: 15, pas: { eliteDmg: 4 }, desc: 'Sıra başına +%4 elit hasarı.' },
  k_c1: { name: 'Yenilmez Kale', icon: '🏰', type: 'passive', key: 1, unlock: 35, pas: { armorPct: 40, hpPct: 15 }, desc: 'ANAHTAR: +%40 zırh, +%15 can.' },
  k_c2: { name: 'Kutsal Öfke', icon: '🔥', type: 'passive', key: 1, unlock: 35, pas: { dmgPct: 30, armorPct: -15 }, desc: 'ANAHTAR: +%30 hasar, -%15 zırh.' },
  fists: { basic: 1, name: 'Gök Gürültüsü Yumrukları', icon: '👊', type: 'melee', range: 2.4, arc: 1.6, dmg: 1.35, gen: 7, unlock: 1, color: 10148095, snd: 'bash', desc: 'Şimşek hızında yumruklar; Chi üretir.' },
  deadlyreach: { basic: 1, name: 'Ölümcül Uzanış', icon: '🌬', type: 'melee', range: 4.4, arc: .8, dmg: 1.58, gen: 6, unlock: 1, color: 16769184, snd: 'swing', desc: 'Uzağa ulaşan delici güç çizgisi.' },
  waveoflight: { name: 'Işık Dalgası', icon: '🔔', type: 'ground', range: 11, radius: 3.6, dmg: 4.64, delay: .5, cost: 25, cd: 5, unlock: 3, color: 16769152, snd: 'slam', desc: 'Hedefe dev bir ışık çanı indirir.' },
  cyclone: { name: 'Kasırga Tekmesi', icon: '🌀', type: 'nova', radius: 5, dmg: 3.19, cost: 20, cd: 4, unlock: 3, color: 12642559, snd: 'whirl', slow: { pct: 30, dur: 2 }, desc: 'Dönen tekmeyle çevresini savurur.' },
  dashingstrike: { ch: 3, name: 'Atılgan Vuruş', icon: '💨', type: 'leap', range: 9, radius: 2.4, dmg: 3.19, cd: 4, unlock: 8, color: 10148095, snd: 'dash', desc: 'Hedefe atılıp vurur. 3 yük.' },
  sevensided: { name: 'Yedi Yönlü Vuruş', icon: '✴', type: 'nova', radius: 4, dmg: 6.67, cost: 30, cd: 10, unlock: 8, color: 16765056, snd: 'rend', desc: 'Yedi kez ışınlanıp vurur.' },
  mantra: { name: 'Hız Mantrası', icon: '🕉', type: 'buff', cost: 15, cd: 14, unlock: 8, color: 16769184, snd: 'shroud', buff: { dur: 8, atkSpd: 25, moveSpeed: 15 }, desc: '8 sn +%25 saldırı ve +%15 hareket hızı.' },
  sanctuary: { name: 'İç Tapınak', icon: '⛩', type: 'buff', cost: 25, cd: 18, unlock: 15, color: 16773312, snd: 'shroud', buff: { dur: 5, armorPct: 90 }, heal: .1, desc: '5 sn +%90 zırh, canın %10\'u yenilenir.' },
  palm: { name: 'Patlayan Avuç', icon: '🖐', type: 'melee', range: 3, arc: 1.2, dmg: 4.06, cost: 15, cd: 3, unlock: 15, color: 16736320, snd: 'bash', poison: { dur: 3, pct: .6 }, desc: 'Kanatan, sonra patlayan avuç darbesi.' },
  allies: { name: 'Mistik Yoldaşlar', icon: '🧘', type: 'summon', ally: 'ninja', anm: 'Ruh Keşiş', asz: 1, count: 2, dur: 20, dmg: 2.61, cost: 30, cd: 22, unlock: 15, color: 10148095, snd: 'summon', desc: 'İki ruh keşişi yanında savaşır (20 sn).' },
  heavenfist: { name: 'Gök Yumruğu', icon: '☄', type: 'ground', range: 12, radius: 6.5, dmg: 13.05, delay: .6, cost: 40, cd: 45, unlock: 25, ult: 1, color: 16769152, snd: 'quake', stun: 1, desc: 'NİHAİ: göklerden dev bir yumruk indirir.' },
  p_m1: { name: 'İç Huzur', icon: '📿', type: 'passive', unlock: 3, pas: { dmgPct: 5 }, desc: 'Sıra başına +%5 hasar.' },
  p_m2: { name: 'Rüzgâr Adımı', icon: '🍃', type: 'passive', unlock: 3, pas: { msPct: 1 }, desc: 'Sıra başına +%1 hız.' },
  p_m3: { name: 'Bin Yumruk', icon: '👊', type: 'passive', unlock: 8, pas: { asPct: 2 }, desc: 'Sıra başına +%2 saldırı hızı.' },
  p_m4: { name: 'Demir Beden', icon: '🗿', type: 'passive', unlock: 8, pas: { armorPct: 5 }, desc: 'Sıra başına +%5 zırh.' },
  p_m5: { name: 'Chi Akışı', icon: '💠', type: 'passive', unlock: 15, pas: { resRegen: 1 }, desc: 'Sıra başına +1 kaynak/sn.' },
  p_m6: { name: 'Kusursuz Darbe', icon: '🎯', type: 'passive', unlock: 15, pas: { crit: 1 }, desc: 'Sıra başına +%1 kritik.' },
  k_m1: { name: 'Aydınlanma', icon: '☯', type: 'passive', key: 1, unlock: 35, pas: { asPct: 20, dmgPct: 10 }, desc: 'ANAHTAR: +%20 saldırı hızı, +%10 hasar.' },
  k_m2: { name: 'Taş Yürek', icon: '🪨', type: 'passive', key: 1, unlock: 35, pas: { hpPct: 25, armorPct: 20 }, desc: 'ANAHTAR: +%25 can, +%20 zırh.' },
  bloodslash: { heal: .008, basic: 1, name: 'Kan Kesiği', icon: '🩸', type: 'melee', range: 2.8, arc: 2, dmg: 1.38, gen: 7, unlock: 1, color: 13635616, snd: 'swing', desc: 'Vurur ve canını biraz yeniler.' },
  bloodlance: { basic: 1, name: 'Kan Mızrağı', icon: '🗡', type: 'proj', speed: 26, dmg: 1.21, pierce: 2, gen: 5, unlock: 1, color: 16719920, snd: 'arrow', size: .3, desc: 'Delici kan mızrağı fırlatır.' },
  batswarm: { name: 'Yarasa Sürüsü', icon: '🦇', type: 'proj', speed: 18, dmg: .68, count: 6, spread: 1, cost: 18, unlock: 3, color: 5247000, snd: 'multishot', size: .3, desc: 'Yelpaze şeklinde 6 yarasa.' },
  bloodbath: { name: 'Kan Banyosu', icon: '🌊', type: 'nova', radius: 4.8, dmg: 4.42, heal: .06, cost: 20, cd: 5, unlock: 3, color: 12587040, snd: 'shroud', desc: 'Çevresine kan dalgası; canını yeniler.' },
  crimson: { name: 'Kızıl Örtü', icon: '🧛', type: 'buff', cost: 20, cd: 14, unlock: 8, color: 16719920, snd: 'shroud', buff: { dur: 8, lifeSteal: 4, dmgPct: 12 }, desc: '8 sn +%4 can çalma, +%12 hasar.' },
  bloodleap: { ch: 2, name: 'Kan Sıçrayışı', icon: '🦘', type: 'leap', range: 9, radius: 3, dmg: 4.42, cd: 6, unlock: 8, color: 13635616, snd: 'slam', desc: 'Sıçrar, indiği yerde kan patlatır.' },
  feast: { name: 'Ziyafet', icon: '🍷', type: 'nova', radius: 4, dmg: 3.4, heal: .12, cost: 25, cd: 9, unlock: 8, color: 9441312, snd: 'bonedie', desc: 'Çevreden kan emer: canının %12\'si.' },
  bloodpool: { name: 'Kan Gölü', icon: '🔴', type: 'cloud', range: 12, radius: 4.5, dmg: 1.1, dur: 6, tick: .5, cost: 25, cd: 8, unlock: 15, color: 8392720, snd: 'poison', desc: 'Hedefte kaynayan kan gölü.' },
  bats: { name: 'Vampir Yarasalar', icon: '🦇', type: 'summon', ally: 'bee', anm: 'Vampir Yarasa', asz: 1.1, count: 3, dur: 18, dmg: 2.21, cost: 30, cd: 20, unlock: 15, color: 16719920, snd: 'summon', desc: 'Üç vampir yarasa çağırır (18 sn).' },
  bloodmoon: { name: 'Kan Ayı', icon: '🌑', type: 'cloud', range: 14, radius: 6.5, dmg: 2.72, dur: 6, tick: .5, cost: 40, cd: 45, unlock: 25, ult: 1, color: 16715808, snd: 'summon', burn: { dur: 2, pct: .3 }, desc: 'NİHAİ: kızıl ay ışığı alanı kaynatır.' },
  sanguine: { name: 'Kan Mührü', icon: '⭕', type: 'ground', range: 12, radius: 4, dmg: 6.12, delay: .6, cost: 25, cd: 6, unlock: 15, color: 13635616, snd: 'boom', desc: 'Hedefte kan mührü patlatır.' },
  p_b1: { name: 'Kan Gücü', icon: '🩸', type: 'passive', unlock: 3, pas: { dmgPct: 5 }, desc: 'Sıra başına +%5 hasar.' },
  p_b2: { name: 'Kalın Kan', icon: '❤', type: 'passive', unlock: 3, pas: { hpPct: 3 }, desc: 'Sıra başına +%3 can.' },
  p_b3: { name: 'Vampir Dişi', icon: '🦷', type: 'passive', unlock: 8, pas: { lifeSteal: .3 }, desc: 'Sıra başına +%0,3 can çalma.' },
  p_b4: { name: 'Kızıl Zırh', icon: '🛡', type: 'passive', unlock: 8, pas: { armorPct: 5 }, desc: 'Sıra başına +%5 zırh.' },
  p_b5: { name: 'Kan Susuzluğu', icon: '🍷', type: 'passive', unlock: 15, pas: { critDmg: 6 }, desc: 'Sıra başına +%6 kritik hasarı.' },
  p_b6: { name: 'Gece Avcısı', icon: '🌙', type: 'passive', unlock: 15, pas: { eliteDmg: 4 }, desc: 'Sıra başına +%4 elit hasarı.' },
  k_b1: { name: 'Kadim Kan', icon: '🧛', type: 'passive', key: 1, unlock: 35, pas: { lifeSteal: 4, hpPct: 10 }, desc: 'ANAHTAR: +%4 can çalma, +%10 can.' },
  k_b2: { name: 'Kan Öfkesi', icon: '💢', type: 'passive', key: 1, unlock: 35, pas: { dmgPct: 32, hpPct: -12 }, desc: 'ANAHTAR: +%32 hasar, -%12 can.' },
  wavecut: { basic: 1, name: 'Dalga Kesiği', icon: '🌊', type: 'melee', range: 3, arc: 2.6, dmg: 1.44, gen: 7, unlock: 1, color: 6340863, snd: 'swing', desc: 'İkiz kılıçla dalga gibi keser.' },
  squall: { basic: 1, name: 'Sağanak', icon: '💧', type: 'proj', speed: 26, dmg: 1.25, pierce: 1, gen: 5, unlock: 1, color: 8442111, snd: 'frost', size: .3, desc: 'Delici su oku.' },
  flurry: { name: 'Kasırga Dansı', icon: '🌀', type: 'nova', radius: 3.8, dmg: 3.19, cost: 15, cd: 2, unlock: 3, color: 10148095, snd: 'whirl', desc: 'Dönerek çevresini keser.' },
  tempestrush: { ch: 3, name: 'Fırtına Atılışı', icon: '⚡', type: 'leap', range: 9, radius: 2.4, dmg: 2.66, cd: 4, unlock: 3, color: 10148095, snd: 'dash', desc: 'Rüzgârla hedefe atılır. 3 yük.' },
  monsoon: { name: 'Muson', icon: '🌧', type: 'cloud', range: 13, radius: 5, dmg: .93, dur: 6, tick: .5, cost: 30, cd: 10, unlock: 8, color: 6336767, snd: 'rain', slow: { pct: 30, dur: 1 }, desc: 'Alanda 6 sn sağanak fırtına.' },
  whirlpool: { name: 'Girdap Akıntısı', icon: '🌀', type: 'nova', radius: 5.5, dmg: 3.72, cost: 25, cd: 7, unlock: 8, color: 3178704, snd: 'frost', slow: { pct: 50, dur: 2 }, desc: 'Düşmanları yavaşlatan girdap.' },
  stormspirits: { name: 'Fırtına Ruhları', icon: '🌪', type: 'summon', ally: 'whirl', anm: 'Fırtına Ruhu', asz: 1.1, count: 3, dur: 18, dmg: 1.86, cost: 30, cd: 20, unlock: 15, color: 10148095, snd: 'summon', desc: 'Üç fırtına ruhu çağırır (18 sn).' },
  seaborne: { name: 'Deniz Doğumlu', icon: '🐚', type: 'buff', cost: 15, cd: 14, unlock: 8, color: 8442111, snd: 'shroud', buff: { dur: 8, moveSpeed: 30, atkSpd: 20 }, desc: '8 sn +%30 hareket, +%20 saldırı hızı.' },
  thunderclap: { name: 'Gök Gürlemesi', icon: '🌩', type: 'ground', range: 12, radius: 4, dmg: 5.05, delay: .5, cost: 25, cd: 6, unlock: 15, color: 12640511, snd: 'bolt', stun: .6, desc: 'Hedefe yıldırım düşürür, sersemletir.' },
  typhoon: { name: 'Tayfun', icon: '🌪', type: 'cloud', range: 14, radius: 7, dmg: 2.26, dur: 6, tick: .5, cost: 40, cd: 45, unlock: 25, ult: 1, color: 6340863, snd: 'rain', desc: 'NİHAİ: devasa tayfun alanı parçalar.' },
  tidal: { name: 'Gelgit Dalgası', icon: '🌊', type: 'proj', speed: 16, dmg: 2.13, count: 3, spread: .6, pierce: 5, cost: 20, cd: 3, unlock: 15, color: 3178704, snd: 'frost', size: .6, desc: 'Üç delici dalga gönderir.' },
  p_t1: { name: 'Fırtına Gücü', icon: '⚡', type: 'passive', unlock: 3, pas: { dmgPct: 5 }, desc: 'Sıra başına +%5 hasar.' },
  p_t2: { name: 'Rüzgâr Ayağı', icon: '🍃', type: 'passive', unlock: 3, pas: { msPct: 1 }, desc: 'Sıra başına +%1 hız.' },
  p_t3: { name: 'Dalga Ritmi', icon: '🌊', type: 'passive', unlock: 8, pas: { asPct: 2 }, desc: 'Sıra başına +%2 saldırı hızı.' },
  p_t4: { name: 'Tuz Derisi', icon: '🧂', type: 'passive', unlock: 8, pas: { armorPct: 5 }, desc: 'Sıra başına +%5 zırh.' },
  p_t5: { name: 'Akıntı', icon: '💧', type: 'passive', unlock: 15, pas: { resRegen: 1 }, desc: 'Sıra başına +1 kaynak/sn.' },
  p_t6: { name: 'Şimşek Gözü', icon: '👁', type: 'passive', unlock: 15, pas: { crit: 1 }, desc: 'Sıra başına +%1 kritik.' },
  k_t1: { name: 'Okyanus Kalbi', icon: '🌊', type: 'passive', key: 1, unlock: 35, pas: { hpPct: 18, msPct: 10 }, desc: 'ANAHTAR: +%18 can, +%10 hız.' },
  k_t2: { name: 'Fırtına Öfkesi', icon: '🌩', type: 'passive', key: 1, unlock: 35, pas: { dmgPct: 30, armorPct: -15 }, desc: 'ANAHTAR: +%30 hasar, -%15 zırh.' },
  thornlash: { basic: 1, name: 'Diken Kırbacı', icon: '🌿', type: 'proj', speed: 22, dmg: 1.2, gen: 4, unlock: 1, color: 6340672, snd: 'arrow', size: .35, poison: { dur: 2, pct: .2 }, desc: 'Zehirli diken fırlatır.' },
  stonefist: { basic: 1, name: 'Taş Yumruk', icon: '🪨', type: 'melee', range: 2.8, arc: 1.8, dmg: 1.25, gen: 6, unlock: 1, color: 10518624, snd: 'bash', desc: 'Taşlaşmış yumrukla vurur.' },
  earthspike: { name: 'Yer Dikeni', icon: '⛰', type: 'ground', range: 11, radius: 3.4, dmg: 4.35, delay: .4, cost: 22, cd: 4, unlock: 3, color: 10518624, snd: 'slam', stun: .5, desc: 'Topraktan dikenler fırlatır.' },
  entangle: { name: 'Sarmaşık', icon: '🌱', type: 'cloud', range: 12, radius: 4.5, dmg: .75, dur: 6, tick: .5, cost: 22, cd: 8, unlock: 3, color: 4235312, snd: 'poison', slow: { pct: 60, dur: 1 }, desc: 'Sarmaşıklar düşmanları yavaşlatır.' },
  barkskin: { name: 'Ağaç Kabuğu', icon: '🌳', type: 'buff', cost: 20, cd: 14, unlock: 8, color: 9071168, snd: 'shroud', buff: { dur: 8, armorPct: 70 }, desc: '8 sn +%70 zırh.' },
  rejuv: { name: 'Yenilenme', icon: '💚', type: 'buff', cost: 25, cd: 12, unlock: 8, color: 6356832, snd: 'potion', heal: .2, buff: { dur: 6, moveSpeed: 15 }, desc: 'Canının %20\'sini yeniler.' },
  grizzly: { name: 'Boz Ayı', icon: '🐻', type: 'summon', ally: 'yeti', anm: 'Boz Ayı', asz: 1.1, count: 1, dur: 25, dmg: 6.26, cost: 35, cd: 26, unlock: 15, color: 10514496, snd: 'roar', desc: 'Dev bir boz ayı çağırır (25 sn).' },
  tornado: { name: 'Hortum', icon: '🌪', type: 'cloud', range: 12, radius: 3.5, dmg: 1.22, dur: 5, tick: .5, cost: 25, cd: 7, unlock: 15, color: 12632224, snd: 'whirl', desc: 'Hedefte dönen hortum.' },
  lavaburst: { name: 'Volkan', icon: '🌋', type: 'ground', range: 12, radius: 4.2, dmg: 5.44, delay: .7, cost: 30, cd: 8, unlock: 15, color: 16732176, snd: 'boom', burn: { dur: 3, pct: .4 }, desc: 'Topraktan lav fışkırtır.' },
  cataclysm: { name: 'Felaket', icon: '🌍', type: 'cloud', range: 14, radius: 7, dmg: 2.31, dur: 6, tick: .5, cost: 40, cd: 45, unlock: 25, ult: 1, color: 8429632, snd: 'quake', desc: 'NİHAİ: doğanın tüm öfkesi alanı yıkar.' },
  p_d1: { name: 'Doğa Gücü', icon: '🍃', type: 'passive', unlock: 3, pas: { dmgPct: 5 }, desc: 'Sıra başına +%5 hasar.' },
  p_d2: { name: 'Kök Salma', icon: '🌳', type: 'passive', unlock: 3, pas: { hpPct: 3 }, desc: 'Sıra başına +%3 can.' },
  p_d3: { name: 'Vahşi Ruh', icon: '🐺', type: 'passive', unlock: 8, pas: { critDmg: 6 }, desc: 'Sıra başına +%6 kritik hasarı.' },
  p_d4: { name: 'Kabuk', icon: '🪵', type: 'passive', unlock: 8, pas: { armorPct: 5 }, desc: 'Sıra başına +%5 zırh.' },
  p_d5: { name: 'Mevsim Döngüsü', icon: '🔄', type: 'passive', unlock: 15, pas: { cdr: 2 }, desc: 'Sıra başına -%2 bekleme.' },
  p_d6: { name: 'Çiçek Açan', icon: '🌸', type: 'passive', unlock: 15, pas: { hpRegen: 2 }, desc: 'Sıra başına +2 can/sn.' },
  k_d1: { name: 'Kadim Orman', icon: '🌲', type: 'passive', key: 1, unlock: 35, pas: { hpPct: 25, armorPct: 15 }, desc: 'ANAHTAR: +%25 can, +%15 zırh.' },
  k_d2: { name: 'Fırtına Druidi', icon: '⛈', type: 'passive', key: 1, unlock: 35, pas: { dmgPct: 32, hpPct: -12 }, desc: 'ANAHTAR: +%32 hasar, -%12 can.' },
  skeletons:   { name: 'İskelet Ordusu', icon: '💀', type: 'summon', count: 3, dur: 20, dmg: 1.4, cost: 30, cd: 14, unlock: 8, color: 0xd8f0c0, snd: 'summon', desc: 'Yanında savaşan 3 iskelet çağırır (20 sn); yakındaki her ceset +1 iskelet ve daha uzun süre.' },
  corpse:      { name: 'Ceset Patlaması', icon: '💥', type: 'ground', vis: 'burst', range: 12, radius: 3.5, dmg: 2.4, delay: .35, cost: 20, cd: 3, unlock: 3, color: 0x88aa22, snd: 'smallboom', desc: 'Hedefe yakın 5 cesedi patlatır (her biri tam hasar). Ceset yoksa zayıf bir çürük et patlaması.' },
  blackplague: { name: 'Kara Veba', icon: '☠', type: 'cloud', range: 14, radius: 6.5, dmg: 1.4, dur: 8, tick: .5, cost: 40, cd: 45, unlock: 25, ult: 1, color: 0x4a7a1a, snd: 'poison', slow: { pct: 30, dur: 1 }, desc: 'NİHAİ: 8 sn dev veba bulutu, yavaşlatır.' },
  k_undying:   { name: 'Ölümsüz', icon: '💚', type: 'passive', key: 1, unlock: 35, pas: { hpPct: 25, lifeSteal: 2 }, desc: 'ANAHTAR: +%25 can, +%2 can çalma.' },
  k_contagion: { name: 'Bulaşıcı', icon: '🦠', type: 'passive', key: 1, unlock: 35, pas: { dmgPct: 35, armorPct: -10 }, desc: 'ANAHTAR: +%35 hasar, -%10 zırh.' },
  plaguestrike:{ name: 'Veba Vuruşu', icon: '🧪', type: 'melee', range: 2.8, arc: 1.6, dmg: .57, gen: 8, unlock: 1, basic: 1, color: 0x66ee22, snd: 'swing', poison: { dur: 4, pct: .5 }, desc: 'Ağır zehirli vuruş.' },
  bonespear:   { name: 'Kemik Mızrak', icon: '🦴', type: 'proj', speed: 26, dmg: 1.45, pierce: 9, cost: 14, unlock: 3, color: 0xeeeedd, snd: 'arrow', size: .35, desc: 'Sıradaki tüm düşmanları delen mızrak.' },
  miasma:      { name: 'Çürüme Halkası', icon: '🟢', type: 'nova', radius: 5, dmg: 1.69, cost: 20, cd: 5, unlock: 15, color: 0x55cc22, snd: 'poison', poison: { dur: 4, pct: .8 }, desc: 'Etrafa çürüme yayar.' },
  graspgrave:  { name: 'Mezar Kavrayışı', icon: '🪦', type: 'ground', pull: 1, vis: 'grasp', range: 13, radius: 3.6, dmg: 8.4, delay: .6, cost: 25, cd: 8, unlock: 15, color: 0x9aaa66, snd: 'quake', stun: 1.0, desc: 'Yerden çıkan eller düşmanları sıkar ve tutar.' },
  rotaura:     { name: 'Çürük Aura', icon: '☠', type: 'buff', cd: 16, unlock: 15, color: 0x77ff33, snd: 'shroud', buff: { dur: 10, lifeSteal: 5, dmgPct: 20 }, desc: '10 sn +%5 can çalma, +%20 hasar.' },
  // pasifler (sıra başına)
  p_ruthless:  { name: 'Acımasızlık', icon: '🎯', type: 'passive', unlock: 3, pas: { crit: 2 }, desc: 'Sıra başına +%2 kritik şansı.' },
  p_ironskin:  { name: 'Demir Deri', icon: '🧱', type: 'passive', unlock: 8, pas: { armorPct: 6, hpPct: 4 }, desc: 'Sıra başına +%6 zırh, +%4 can.' },
  p_bloodthirst:{ name: 'Kana Susamışlık', icon: '🩸', type: 'passive', unlock: 15, pas: { lifeSteal: 1 }, desc: 'Sıra başına +%1 can çalma.' },
  p_weapon:    { name: 'Silah Ustalığı', icon: '⚔', type: 'passive', unlock: 3, pas: { dmgPct: 5 }, desc: 'Sıra başına +%5 hasar.' },
  p_unstop:    { name: 'Durdurulamaz', icon: '🐂', type: 'passive', unlock: 15, pas: { msPct: 3, asPct: 4 }, desc: 'Sıra başına +%3 hız, +%4 saldırı hızı.' },
  p_power:     { name: 'Büyü Kudreti', icon: '📖', type: 'passive', unlock: 3, pas: { dmgPct: 5 }, desc: 'Sıra başına +%5 hasar.' },
  p_mind:      { name: 'Keskin Zihin', icon: '🧠', type: 'passive', unlock: 3, pas: { crit: 2, critDmg: 6 }, desc: 'Sıra başına +%2 kritik, +%6 kritik hasarı.' },
  p_flow:      { name: 'Mana Akışı', icon: '💧', type: 'passive', unlock: 8, pas: { resRegen: 1.5 }, desc: 'Sıra başına +1.5 kaynak yenilenmesi.' },
  p_haste:     { name: 'Çabukluk', icon: '⏳', type: 'passive', unlock: 15, pas: { cdr: 4 }, desc: 'Sıra başına %4 bekleme azaltma.' },
  p_ward:      { name: 'Koruma Mührü', icon: '🔰', type: 'passive', unlock: 8, pas: { armorPct: 8, hpPct: 5 }, desc: 'Sıra başına +%8 zırh, +%5 can.' },
  p_sharp:     { name: 'Keskin Nişancı', icon: '👁', type: 'passive', unlock: 3, pas: { crit: 2 }, desc: 'Sıra başına +%2 kritik şansı.' },
  p_marks:     { name: 'Usta Okçu', icon: '🏹', type: 'passive', unlock: 3, pas: { dmgPct: 5 }, desc: 'Sıra başına +%5 hasar.' },
  p_agile:     { name: 'Çeviklik Eğitimi', icon: '🐆', type: 'passive', unlock: 8, pas: { msPct: 3, asPct: 4 }, desc: 'Sıra başına +%3 hız, +%4 saldırı hızı.' },
  p_slayer:    { name: 'İblis Avcısı', icon: '👹', type: 'passive', unlock: 15, pas: { eliteDmg: 8 }, desc: 'Sıra başına elitlere +%8 hasar.' },
  p_lethal:    { name: 'Ölümcül', icon: '☠', type: 'passive', unlock: 15, pas: { critDmg: 10 }, desc: 'Sıra başına +%10 kritik hasarı.' },
  p_rot:       { name: 'Çürüme Ustası', icon: '🦠', type: 'passive', unlock: 3, pas: { dmgPct: 5 }, desc: 'Sıra başına +%5 hasar.' },
  p_carapace:  { name: 'Kabuk', icon: '🐢', type: 'passive', unlock: 8, pas: { armorPct: 6, hpPct: 4 }, desc: 'Sıra başına +%6 zırh, +%4 can.' },
  p_leech:     { name: 'Sülük', icon: '🪱', type: 'passive', unlock: 3, pas: { lifeSteal: 1 }, desc: 'Sıra başına +%1 can çalma.' },
  p_vigor:     { name: 'Dirilik', icon: '💚', type: 'passive', unlock: 8, pas: { hpRegen: 3 }, desc: 'Sıra başına +3 can yenilenmesi.' },
  p_toxic:     { name: 'Zehirli Kan', icon: '🧫', type: 'passive', unlock: 15, pas: { critDmg: 10 }, desc: 'Sıra başına +%10 kritik hasarı.' },
};

export const MONSTERS = {
  zombie:     { name: 'Çürük Ölü', hp: 42, dmg: 7, speed: 2.3, range: 1.7, cd: 1.4, xp: 12, model: 'zombie', color: 0x56663a, size: 1 },
  hound:      { name: 'Kül Tazısı', prey: 1, hitrun: 1, hp: 26, dmg: 5, speed: 6.0, range: 1.6, cd: .9, xp: 10, model: 'hound', color: 0x3a2a22, size: .9 },
  skelarcher: { name: 'İskelet Okçu', hp: 28, dmg: 7, speed: 3.0, range: 13, cd: 1.9, xp: 14, model: 'skeleton', color: 0xd8d0b8, size: 1, proj: { speed: 17, color: 0xeeeedd, size: .2 }, keep: 7 },
  cultist:    { name: 'Kül Kültisti', support: 'rite', hp: 34, dmg: 10, speed: 3.0, range: 12, cd: 2.4, xp: 16, model: 'cultist', color: 0x4a1010, size: 1, proj: { speed: 11, color: 0xff5522, size: .45, aoe: 1.6 }, keep: 8 },
  skeleton:   { name: 'İskelet Savaşçı', hp: 48, dmg: 9, speed: 3.4, range: 1.9, cd: 1.2, xp: 14, model: 'skeleton', color: 0xe0d8c0, size: 1.05, armed: true },
  ghoul:      { name: 'Leş Yiyici', prey: 1, hp: 30, dmg: 6, speed: 5.2, range: 1.6, cd: .8, xp: 12, model: 'zombie', color: 0x7a5a4a, size: .85 },
  bonepriest: { name: 'Kemik Rahibi', support: 'heal', hp: 40, dmg: 9, speed: 2.8, range: 12, cd: 2.2, xp: 18, model: 'cultist', color: 0xbfb7a0, size: 1.05, proj: { speed: 12, color: 0x99ccff, size: .4, slow: 40 }, keep: 8 },
  demon:      { name: 'Zincirli İblis', hp: 85, dmg: 14, speed: 3.7, range: 2.2, cd: 1.3, xp: 26, model: 'demon', color: 0x7a1a12, size: 1.3 },
  imp:        { name: 'Ateş Cini', hitrun: 1, hp: 30, dmg: 9, speed: 5.0, range: 10, cd: 1.6, xp: 16, model: 'imp', color: 0xff5a1a, size: .7, proj: { speed: 15, color: 0xffaa22, size: .35 }, keep: 6 },
  // Yeni yaratıklar (Quaternius CC0 modelleri)
  orc:        { name: 'Kül Haydudu', hp: 70, dmg: 12, speed: 3.4, range: 2.0, cd: 1.3, xp: 22, model: 'demon', color: 0x4a6a2a, size: 1.15 },
  orcskull:   { name: 'Kara Şövalye', hp: 95, dmg: 15, speed: 3.6, range: 2.1, cd: 1.2, xp: 30, model: 'demon', color: 0x6a5a3a, size: 1.25 },
  ninja:      { name: 'Gölge Suikastçı', hitrun: 1, prey: 1, hp: 38, dmg: 12, speed: 6.2, range: 1.8, cd: .9, xp: 20, model: 'zombie', color: 0x202028, size: .95 },
  tribal:     { name: 'Kan Şamanı', support: 'heal', hp: 44, dmg: 10, speed: 2.9, range: 12, cd: 2.2, xp: 20, model: 'cultist', color: 0x8a5a2a, size: 1.05, proj: { speed: 12, color: 0x66ff88, size: .4 }, keep: 8 },
  dino:       { name: 'Gölge Pençesi', prey: 1, hp: 52, dmg: 10, speed: 5.4, range: 1.9, cd: 1.0, xp: 20, model: 'hound', color: 0x4a7a3a, size: 1.1 },
  monkroose:  { name: 'Vahşi Tiran', hp: 80, dmg: 13, speed: 4.2, range: 2.0, cd: 1.3, xp: 24, model: 'demon', color: 0x7a5a3a, size: 1.2 },
  ormandevi:  { name: 'Orman Devi', hp: 400, dmg: 20, speed: 3, range: 3, cd: 1.6, xp: 0, model: 'demon', color: 0x5a6a3a, size: 1.6 }, // v31: yalnız Druid'in yoldaşı
  yeti:       { name: 'Buz Ayısı', hp: 130, dmg: 18, speed: 2.8, range: 2.4, cd: 1.7, xp: 34, model: 'demon', color: 0xd8e8ff, size: 1.5 },
  bluedemon:  { name: 'Zincirli Ayaz İblisi', hp: 100, dmg: 16, speed: 3.9, range: 2.2, cd: 1.2, xp: 32, model: 'demon', color: 0x2a4a9a, size: 1.35 },
  ghost:      { name: 'Hortlak', hitrun: 1, hp: 34, dmg: 11, speed: 4.4, range: 1.8, cd: 1.1, xp: 18, model: 'imp', color: 0xbfd8ff, size: 1 },
  ghostskull: { name: 'Kafatası Hortlağı', hp: 36, dmg: 11, speed: 3.6, range: 11, cd: 1.9, xp: 20, model: 'imp', color: 0xaaccff, size: 1, proj: { speed: 13, color: 0x88aaff, size: .4, slow: 30 }, keep: 7 },
  dragonling: { name: 'Kor Yiyen', hp: 50, dmg: 12, speed: 4.0, range: 10, cd: 1.8, xp: 24, model: 'imp', color: 0xaa3a1a, size: 1.1, proj: { speed: 15, color: 0xff6622, size: .45, aoe: 1.4 }, keep: 6 },
  golem:      { name: 'Taş Golem', hp: 150, dmg: 16, speed: 2.4, range: 2.2, cd: 1.8, xp: 32, model: 'demon', color: 0x8a8070, size: 1.3 },
  squidle:    { name: 'Mor Hayalet', hp: 40, dmg: 10, speed: 3.0, range: 11, cd: 2.0, xp: 20, model: 'imp', color: 0x8a4a9a, size: 1, proj: { speed: 11, color: 0x9a5aff, size: .45, slow: 35 }, keep: 7 },
  bee:        { name: 'Zehir Örümceği', hitrun: 1, hp: 24, dmg: 8, speed: 6.4, range: 1.6, cd: .8, xp: 12, model: 'imp', color: 0xe8c040, size: .8 },
  spikyblob:  { name: 'Leş Böceği', hp: 60, dmg: 9, speed: 2.2, range: 1.7, cd: 1.2, xp: 16, model: 'zombie', color: 0x4a8a3a, size: .9 },
  blobwizard: { name: 'Balçık Büyücü', support: 'rite', hp: 32, dmg: 10, speed: 2.6, range: 11, cd: 2.3, xp: 18, model: 'cultist', color: 0x5a4aaa, size: .9, proj: { speed: 12, color: 0xaa66ff, size: .4 }, keep: 7 },
  whirl:      { name: 'Rüzgar Cini', hitrun: 1, hp: 28, dmg: 9, speed: 5.6, range: 1.7, cd: .9, xp: 14, model: 'imp', color: 0x9ad8ff, size: .8 },
  // v25 ağır yaratıklar: yavaş, dayanıklı, telegraflı darbe vururlar
  gravetroll: { name: 'Mezar Trolü', hp: 140, dmg: 17, speed: 3.0, range: 2.4, cd: 1.7, xp: 34, model: 'brute', color: 0x7a8060, size: 1.4, abil: ['slam'] },
  minotaur:   { name: 'Lanetli Minotor', hp: 125, dmg: 18, speed: 3.9, range: 2.3, cd: 1.5, xp: 36, model: 'brute', color: 0x5a3a28, size: 1.4, abil: ['charge'] },
  bonegolem:  { name: 'Kemik Yığını', hp: 135, dmg: 15, speed: 2.7, range: 2.3, cd: 1.6, xp: 34, model: 'skeleton', color: 0xd8ccb0, size: 1.4, burst: 'bone' },
  firegolem:  { name: 'Kor Golemi', hp: 140, dmg: 17, speed: 2.6, range: 2.3, cd: 1.7, xp: 36, model: 'demon', color: 0xff5a1a, size: 1.4, burst: 'fire' },
  icegolem:   { name: 'Buz Golemi', hp: 145, dmg: 16, speed: 2.5, range: 2.3, cd: 1.7, xp: 36, model: 'demon', color: 0x9ad0ff, size: 1.4, burst: 'ice' },
  lichlord:   { name: 'Mor Cüppeli', support: 'rite', hp: 60, dmg: 13, speed: 2.7, range: 12, cd: 2.2, xp: 30, model: 'cultist', color: 0x8a50c0, size: 1.15, proj: { speed: 11, color: 0xa050ff, size: .5, aoe: 1.8 }, keep: 8 },
  // Bosslar
  c_kurt: { name: 'Kül', hp: 1, dmg: 1, speed: 6, range: 1.6, cd: 1, xp: 0, model: 'hound', color: 0x3a2a22, size: 1 }, c_melek: { name: 'Koruyucu Melek', hp: 1, dmg: 1, speed: 6, range: 6, cd: 1, xp: 0, model: 'skeleton', color: 0xd8c8a0, size: 1 }, c_seytan: { name: 'Küçük Şeytan', hp: 1, dmg: 1, speed: 6, range: 6, cd: 1, xp: 0, model: 'hound', color: 0x7a2010, size: 1 }, // yoldaş gövdeleri: hiçbir bölge havuzunda yok
  butcher:    { name: 'Kasap Gorvan', boss: true, hp: 1000, dmg: 22, speed: 3.8, range: 2.8, cd: 1.6, xp: 450, model: 'brute', color: 0x6a2a20, size: 2.3, abil: ['charge', 'slam'] },
  bonequeen:  { name: 'Kemik Kraliçe Ysolde', boss: true, hp: 1400, dmg: 18, speed: 3.0, range: 13, cd: 1.5, xp: 700, model: 'queen', color: 0xe8e0d0, size: 2.1, proj: { speed: 14, color: 0x99ccff, size: .6, aoe: 2 }, keep: 6, abil: ['nova', 'summon', 'volley'] },
  azgarath:   { name: 'Dehşet Lordu Azgarath', boss: true, hp: 2600, dmg: 30, speed: 3.4, range: 3.2, cd: 1.4, xp: 1400, model: 'lord', color: 0x8a1408, size: 3.2, abil: ['meteor', 'firenova', 'summon', 'charge'] },
  frostking:  { name: 'Buz Kralı Hrimvald', boss: true, hp: 2000, dmg: 24, speed: 3.0, range: 3.0, cd: 1.5, xp: 1000, model: 'brute', color: 0xbfe0ff, size: 2.8, abil: ['nova', 'slam', 'summon', 'charge'] },
  cocuk:      { name: 'Ysolde\'nin çocuğu', plant: 1, soul: 1, hp: 99, dmg: 0, speed: 2.4, range: .1, cd: 9, xp: 0, model: 'ghost', color: 0xb8d0e0, size: .62 },
  nobetci:    { name: 'Kül Nöbetçisi', plant: 1, hp: 60, dmg: 0, speed: .01, range: .1, cd: 9, xp: 0, model: 'skeleton', color: 0x5a544c, size: 1.1 },
  sancak:     { name: 'Tahtın Sancağı', plant: 1, hp: 110, dmg: 0, speed: .01, range: .1, cd: 9, xp: 0, model: 'skeleton', color: 0x5a1010, size: 1 },
  muhur:      { name: 'Günah Mührü', plant: 1, hp: 130, dmg: 0, speed: .01, range: .1, cd: 9, xp: 0, model: 'brute', color: 0x3a3430, size: 1 },
  kulruh:     { name: 'Kül Ruhu', plant: 1, hp: 34, dmg: 0, speed: .01, range: .1, cd: 9, xp: 0, model: 'ghost', color: 0x8a8078, size: 1 },
  karkas:     { name: 'Asılı Leş', plant: 1, hp: 90, dmg: 0, speed: .01, range: .1, cd: 9, xp: 0, model: 'brute', color: 0x6a2018, size: 1 },
  heykel:     { name: 'Vorthax\'ın Heykeli', plant: 1, hp: 150, dmg: 0, speed: .01, range: .1, cd: 9, xp: 0, model: 'brute', color: 0x6a645c, size: 1 },
  mantar:     { name: 'Çürük Mantar', plant: 1, hp: 46, dmg: 0, speed: .01, range: .1, cd: 9, xp: 0, model: 'brute', color: 0x5c2620, size: 1 },
  mushking:   { name: 'Çürük Mantar Kral', boss: true, hp: 1700, dmg: 20, speed: 2.6, range: 3.0, cd: 1.4, xp: 850, model: 'brute', color: 0x9a4a6a, size: 2.6, proj: { speed: 11, color: 0x88ff44, size: .55, aoe: 2 }, abil: ['volley', 'summon', 'slam'] },
  ashdragon:  { name: 'Kül Behemotu Vorthax', boss: true, hp: 3400, dmg: 32, speed: 3.6, range: 3.4, cd: 1.4, xp: 1900, model: 'lord', color: 0x5a1a10, size: 3.4, proj: { speed: 16, color: 0xff5511, size: .7, aoe: 2.2 }, abil: ['meteor', 'firenova', 'charge', 'volley', 'summon'] },
  raidboss:   { name: 'Ruh Yiyici Malgor', boss: true, hp: 7000, dmg: 38, speed: 3.4, range: 3.8, cd: 1.3, xp: 6000, model: 'lord', color: 0x6a2050, size: 4, proj: { speed: 15, color: 0xff2060, size: .8, aoe: 2.4 }, abil: ['meteor', 'firenova', 'summon', 'charge', 'volley'] },
  ashking:    { name: 'Kül Kralı Moragh', boss: true, hp: 5200, dmg: 36, speed: 3.6, range: 3.6, cd: 1.3, xp: 4000, model: 'lord', color: 0x2a0a06, size: 3.8, proj: { speed: 15, color: 0xff3a10, size: .8, aoe: 2.4 }, abil: ['meteor', 'firenova', 'summon', 'charge', 'volley'] },
  warlord:    { name: 'Kül Savaş Lordu', boss: true, hp: 900, dmg: 20, speed: 4, range: 2.8, cd: 1.3, xp: 300, model: 'demon', color: 0x3a3a3a, size: 2, abil: ['charge', 'firenova'] },
};

// Canavar/boss konuşmaları (tepki sistemi)
export const BARKS = {
  _: { aggro: ['Kokunu aldım…', 'Sıcak kan…', 'Buradan dönüş yok.', '*hırıltı*'], flee: ['Kaçın!', 'Geri çekil!', 'Çok güçlü!'], fear: ['Kardeşim düştü!', 'Bu insan değil…'], rage: ['Öcünü alacağım!', 'Kan dökülecek!'], kill: ['Küle karış.', 'Soğuyor…', 'Bir tane daha.'], help: ['Sürü, bana!', 'Kan çağırıyor!', 'Onu parçalayın!'] },
  skeleton: { aggro: ['*takırtı*', 'Kemiklerin benim olacak…'], kill: ['Bize katıl…'] }, skelarcher: { aggro: ['*takırtı*', 'Nişan al…'] },
  zombie: { aggro: ['Sıcaksın… hâlâ sıcaksın…', 'Hhhaaa…'], kill: ['Açım…'] }, ghoul: { aggro: ['Ölmeni bekleyemem…', '*dişler gıcırdar*'] }, hound: { aggro: ['*hırlama*', '*havlama*'], flee: ['*inleme*'] },
  cultist: { aggro: ['Kül için!', 'Kurban bulduk!'], help: ['Ayine katılın!'] }, bonepriest: { aggro: ['Ölüm döngüsü sürsün…'], help: ['Kalkın kardeşlerim!'] },
  orc: { aggro: ['Keseni bırak!', 'Yakalayın onu!'], kill: ['Ceplerine bakın!'] }, orcskull: { aggro: ['Yeminim ölümle bozuldu…', 'Diz çök!'], kill: ['Bir ruh daha.'] }, ninja: { aggro: ['…', 'Gölgelerden geldim.'], flee: ['*duman*'] },
  gravetroll: { aggro: ['Et… taze et…', '*homurtu*'], kill: ['*kemik kırılır*'] }, minotaur: { aggro: ['*böğürme*', 'Labirentim seni yutacak!'] }, bonegolem: { aggro: ['*yüz kemik birden takırdar*'] }, firegolem: { aggro: ['*kor çatırtısı*'] }, icegolem: { aggro: ['*buz gıcırtısı*'] }, lichlord: { aggro: ['Adını mezar taşına kazıdım bile.', 'Ölüm bir kapıdır. Gir.'], help: ['Ayini tamamlayın!'] },
  yeti: { aggro: ['*dağı titreten bir kükreme*', '*kükreme*'] }, golem: { aggro: ['YABANCI… EZ…'], kill: ['TAŞ… KALIR…'] }, ghost: { aggro: ['Huuuu…', 'Soğuk… çok soğuk…'] }, ghostskull: { aggro: ['Ruhunu ver…'] },
  dragonling: { aggro: ['*kıvılcım*', '*kül kokan bir nefes*'] }, bee: { aggro: ['*tıkırtı*'] }, spikyblob: { aggro: ['*cıyaklama*'] }, blobwizard: { aggro: ['Çürüğün içinden doğduk…'] }, tribal: { aggro: ['Kan, kana çağırır!'] },
  demon: { aggro: ['Kapı senin için açıldı.', 'Ruhun yanacak!'] }, bluedemon: { aggro: ['Mavi alev kemiği de yakar.'] }, imp: { aggro: ['Etin ince, ateşim sabırsız.', 'Yavaş yavaş yan.'] },
};
// v15 haftalık parti bossu (Diablo Immortal Helliquary): haftada bir büyük ödül, 4 kişiye kadar ölçeklenir
export const RAID_WEEK = () => Math.floor((Date.now() / 86400000 + 3) / 7); // pazartesi sıfırlanır
// v15 canavar ailesine özel elit özellikleri (Diablo IV tartışması: her elit aynı hissettirmesin)
export const FAM_AFFIX = { undead: ['frozen', 'vampire', 'linked', 'split', 'shield'], demon: ['burning', 'mortar', 'vortex', 'beam', 'giant'], beast: ['fast', 'giant', 'thorns', 'vampire'], human: ['shield', 'mortar', 'linked', 'blink'], spirit: ['frozen', 'blink', 'beam', 'vortex'] };
export const MON_FAM = { zombie: 'undead', ghoul: 'undead', skeleton: 'undead', skelarcher: 'undead', bonepriest: 'undead', ghost: 'spirit', ghostskull: 'spirit', whirl: 'spirit', squidle: 'spirit',
  demon: 'demon', imp: 'demon', bluedemon: 'demon', dragonling: 'demon', orcskull: 'demon', golem: 'demon', hound: 'beast', monkroose: 'beast', yeti: 'beast', dino: 'beast', bee: 'beast', spikyblob: 'beast',
  cultist: 'human', orc: 'human', ninja: 'human', tribal: 'human', blobwizard: 'spirit', gravetroll: 'beast', minotaur: 'beast', bonegolem: 'undead', firegolem: 'demon', icegolem: 'spirit', lichlord: 'undead' };
export const BOSS_LINES = { // v26: her bekçi kendi hikâyesinden konuşur (lore20 BOSS_LORE); canı azaldıkça kim olduğunu hatırlar
  raidboss: { intro: 'Bekçilerimi siz öldürdünüz, ben yedim. Sofraya hoş geldiniz.', p70: 'İçimde altı ses var. Yedincisi senin olacak.', p40: 'Kuyunun dibi yok. Düştükçe anlayacaksın.', kill: 'Adını da yedim.', die: 'Hepsi… birden… bağırıyor…', summon: 'Yediklerim, kusun kendinizi.' },
  butcher: { intro: 'Kazan kaynıyor. Bu gece kimse aç yatmayacak.', p70: 'Yemişlerdi. Hepsi yemişti. Kimse sormadı.', p40: 'Açım. Hâlâ açım. Neden hâlâ açım?', kill: 'Kervana yeter bu.', die: 'Kazanın altını… söndürün…', summon: 'Sofraya kalkın, soğuyor.' },
  bonequeen: { intro: 'Çocuklarımı mı getirdin? …Hayır. Sen onlar değilsin.', p70: 'Sessiz olun, uyuyorlar.', p40: 'Beklerim dedim. Sonsuza kadar beklerim dedim!', kill: 'Sen de bekle benimle.', die: 'Ayak sesleri… geldiniz mi…', summon: 'Uyanın yavrularım, misafir var.' },
  azgarath: { intro: 'Beni ölüme yollayan da böyle duruyordu karşımda.', p70: 'Emir verdiler, gittim. Kimse geri çağırmadı.', p40: 'YER BENİM ÖFKEMLE YARILDI, SENİNLE Mİ KAPANACAK?', kill: 'Bir asker daha. Unutulacak.', die: 'Komutanım… görev… tamam…', summon: 'Terk edilenler, safa geçin.' },
  frostking: { intro: 'Kapıyı kapatmıştım. İçeri kim aldı seni?', p70: 'Dışarıda ağlıyorlardı. Buz sesi sandım.', p40: 'KAPILAR AÇILMAYACAK!', kill: 'Sen de dışarıda kaldın.', die: 'Açın… kapıları… üşüyorlar…', summon: 'Halkım, duvarı tutun.' },
  mushking: { intro: 'Hastasın. Belli. Uzan, iyileştireyim.', p70: 'Ölüm bir hastalıktır. Ben çaresini buldum.', p40: 'KÖK SALDINIZ HEPİNİZ, HÂLÂ TEŞEKKÜR ETMEDİNİZ!', kill: 'Baharda yeniden yeşerirsin.', die: 'Kendimi… iyileştiremedim…', summon: 'Hastalarım, kalkın.' },
  ashdragon: { intro: 'Diz çöken köyler hâlâ ayakta. Sen ayaktasın.', p70: 'Onları ben korudum. Bana taş attılar.', p40: 'BİR TANRININ YANDIĞINI GÖRMEDİNİZ DAHA!', kill: 'Duan geç kaldı.', die: 'Köyler… kim koruyacak…', summon: 'Kanatlarımın altındakiler, uçun.' },
  ashking: { intro: 'Altı günahı ben taşıdım, siz rahat uyuyun diye. Uyudunuz mu?', p70: 'Bekçileri öldürdün. Yükleri bana döndü.', p40: 'TACI SEN TAK, BAK KAÇ GÜN İNSAN KALIYORSUN!', kill: 'Bir masal daha bitti.', die: 'Hafifledi… kervan… yola çıksın…', summon: 'Küllerim, son bir kez kalkın.' },
  warlord: { intro: 'Kral “tahtı koru” dedi. Kral öldü. Emir ölmedi.', p70: 'Hat bozulmayacak!', p40: 'Kırk yıldır nöbetteyim. Kimse değiştirmeye gelmedi!', kill: 'Mevzi korundu.', die: 'Nöbeti… devrediyorum…', summon: 'Yedekler, ileri!' },
};
for (const k in BOSS_P15) if (BOSS_LINES[k]) BOSS_LINES[k].p15 = BOSS_P15[k];

export const ELITE_AFFIX = {
  fast:    { name: 'Hızlı' },
  burning: { name: 'Ateşli' },
  giant:   { name: 'Dev' },
  vampire: { name: 'Vampirik' },
  frozen:  { name: 'Buzlu' },
  shield:  { name: 'Kalkanlı' },
  // v25 elit özellikleri (sim.eliteAffix)
  blink:   { name: 'Gölge Adımlı', d: 'Yere işaret bırakıp yanına ışınlanır; işaretten çık.' },
  mortar:  { name: 'Havan', d: 'Uzağa ağır gülle yağdırır; yakında kalmak güvenlidir.' },
  linked:  { name: 'Ruh Bağlı', d: 'Yanındaki yardakçı yaşadıkça %50 az hasar alır; önce onu öldür.' },
  beam:    { name: 'Işın Nöbetçisi', d: 'Çevresinde dönen ışınlar saçar; dönüş yönünde yürü.' },
  vortex:  { name: 'Girdaplı', d: 'Herkesi kendine çeker, sonra patlar.' },
  split:   { name: 'Bölünen', d: 'Ölünce iki küçük kopyaya ayrılır.' },
  thorns:  { name: 'Dikenli', d: 'Kızıl parlarken vurma: hasarın bir kısmı geri döner.' },
};

export const ZONES = {
  raid:  { name: 'Kanlı Kuyu', type: 'dungeon', arena: 1, raid: 1, w: 32, h: 32, pool: ['demon', 'imp', 'dragonling', 'dino', 'minotaur', 'firegolem'], boss: 'raidboss', minLvl: 20, req: 20, music: 'hell', theme: 2, hidden: 1 },
  ds:    { name: 'Şeytan Meydanı', type: 'dungeon', arena: 1, w: 34, h: 34, pool: ['demon', 'imp', 'bluedemon', 'orcskull', 'cultist', 'hound', 'ninja', 'minotaur', 'firegolem'], boss: 'warlord', minLvl: 8, req: 8, music: 'hell', theme: 2, hidden: 1 },
  bc:    { name: 'Kan Kalesi', type: 'dungeon', arena: 1, w: 36, h: 36, pool: ['skeleton', 'skelarcher', 'ghoul', 'orcskull', 'cultist', 'bluedemon', 'bonegolem', 'gravetroll'], boss: 'butcher', minLvl: 15, req: 15, music: 'hell', theme: 1, hidden: 1 },
  pvp:   { name: 'Düello Alanı', type: 'dungeon', arena: 1, pvp: 1, w: 22, h: 22, pool: [], minLvl: 1, music: 'hell', theme: 1, hidden: 1 },
  equal: { name: 'Eşitler Meydanı', type: 'dungeon', arena: 1, pvp: 1, equal: 1, w: 26, h: 26, pool: [], minLvl: 1, music: 'hell', theme: 3, hidden: 1 },
  arena: { name: 'Kan Arenası', type: 'dungeon', arena: 1, pvp: 1, w: 30, h: 30, pool: [], minLvl: 1, music: 'hell', theme: 2, hidden: 1 },
  town:  { name: 'Son Kervan', type: 'town', w: 23, h: 23, safe: true, music: 'town' },
  wilds: { name: 'Küllü Ovalar', type: 'wilds', w: 80, h: 80, pool: ['zombie', 'hound', 'skelarcher', 'cultist', 'orc', 'dino', 'bee', 'whirl', 'spikyblob', 'monkroose', 'tribal', 'gravetroll'], minLvl: 1, music: 'wild' },
  d1:    { name: 'Çürük Mahzen', hand: 1, type: 'dungeon', w: 50, h: 50, pool: ['zombie', 'ghoul', 'skelarcher', 'spikyblob', 'ghost', 'gravetroll'], boss: 'butcher', minLvl: 3, req: 1, music: 'dungeon', theme: 0 },
  d5:    { name: 'Çürümüş Bataklık', type: 'dungeon', w: 56, h: 56, pool: ['spikyblob', 'blobwizard', 'dino', 'bee', 'tribal', 'monkroose', 'gravetroll'], boss: 'mushking', minLvl: 5, req: 3, music: 'dungeon', theme: 4 },
  d2:    { name: 'Kemik Katakombu', type: 'dungeon', w: 54, h: 54, pool: ['skeleton', 'skelarcher', 'bonepriest', 'ghoul', 'ghostskull', 'ninja', 'bonegolem', 'lichlord'], boss: 'bonequeen', minLvl: 7, req: 5, music: 'dungeon', theme: 1 },
  d4:    { name: 'Donmuş Mağaralar', type: 'dungeon', w: 56, h: 56, pool: ['yeti', 'golem', 'ghost', 'ghostskull', 'squidle', 'icegolem'], boss: 'frostking', minLvl: 9, req: 8, music: 'dungeon', theme: 3 },
  d3:    { name: 'Cehennem Kapısı', type: 'dungeon', w: 58, h: 58, pool: ['demon', 'imp', 'cultist', 'hound', 'bluedemon', 'orcskull', 'minotaur', 'firegolem'], boss: 'azgarath', minLvl: 12, req: 10, music: 'hell', theme: 2 },
  rift:  { name: 'Kırık Diyar', type: 'dungeon', rift: 1, w: 54, h: 54, pool: ['zombie', 'ghoul', 'skelarcher', 'skeleton', 'bonepriest', 'cultist', 'demon', 'imp', 'orcskull', 'bluedemon', 'yeti', 'golem', 'ghost', 'ghostskull', 'dragonling', 'ninja', 'dino', 'spikyblob', 'blobwizard', 'tribal', 'monkroose', 'hound', 'gravetroll', 'minotaur', 'bonegolem', 'firegolem', 'icegolem', 'lichlord'], minLvl: 10, req: 10, music: 'hell', theme: 2, hidden: 1 },
  cave:  { name: 'Gizli Mağara', type: 'dungeon', single: 1, hidden: 1, w: 38, h: 38, pool: ['zombie', 'ghoul', 'skelarcher', 'spikyblob', 'bee', 'tribal', 'hound', 'gravetroll'], boss: 'warlord', minLvl: 1, req: 1, music: 'dungeon', theme: 3 },
  d7:    { name: 'Kül Tahtı', type: 'dungeon', w: 64, h: 64, pool: ['demon', 'bluedemon', 'orcskull', 'cultist', 'imp', 'dragonling', 'ninja', 'firegolem', 'minotaur', 'lichlord'], boss: 'ashking', minLvl: 20, req: 18, music: 'hell', theme: 2 },
  d6:    { name: 'Ejder Yuvası', type: 'dungeon', w: 62, h: 62, pool: ['dragonling', 'orcskull', 'bluedemon', 'ninja', 'imp', 'orc', 'firegolem', 'minotaur'], boss: 'ashdragon', minLvl: 16, req: 14, music: 'hell', theme: 5 },
};

export const RARITY = [
  { name: 'Sıradan', color: '#c8c8c8' },
  { name: 'Büyülü', color: '#6b8cff' },
  { name: 'Nadir', color: '#ffe14a' },
  { name: 'Efsanevi', color: '#ff8a1a' },
  { name: 'Eşsiz', color: '#d8b77a' },
];

export const SLOTS = ['weapon', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring1', 'ring2', 'wings', 'pet'];
export const SLOT_NAME = { weapon: 'Silah', helm: 'Kask', chest: 'Zırh', gloves: 'Eldiven', boots: 'Çizme', amulet: 'Kolye', ring1: 'Yüzük', ring2: 'Yüzük', ring: 'Yüzük', wings: 'Kanat', pet: 'Yoldaş' };
export const BASES = {
  weapon: ['Kılıç', 'Savaş Baltası', 'Asa', 'Yay', 'Topuz', 'Hançer', 'Tırpan'],
  helm: ['Miğfer', 'Başlık', 'Kemik Taç', 'Kukuleta'],
  chest: ['Zırh', 'Cübbe', 'Zincir Zırh', 'Plaka Zırh'],
  gloves: ['Eldiven', 'Pençe', 'Demir Eldiven'],
  boots: ['Çizme', 'Sandalet', 'Demir Çizme'],
  amulet: ['Kolye', 'Muska', 'Tılsım'],
  ring: ['Yüzük', 'Mühür', 'Halka'],
};

// v: (ilvl) => [min,max]
export const AFFIXES = {
  hp:        { n: '+{v} Can', r: l => [10 + l * 3, 20 + l * 7], int: 1 },
  dmgPct:    { n: '+%{v} Hasar', r: l => [5 + l * .2, 12 + l * .5], int: 1 },
  crit:      { n: '+%{v} Kritik Şansı', r: l => [2, 4 + l * .1], int: 0 },
  critDmg:   { n: '+%{v} Kritik Hasarı', r: l => [10, 25 + l * .8], int: 1 },
  atkSpd:    { n: '+%{v} Saldırı Hızı', r: l => [4, 9 + l * .15], int: 0 },
  armor:     { n: '+{v} Zırh', r: l => [5 + l * 1.2, 12 + l * 3], int: 1 },
  moveSpeed: { n: '+%{v} Hareket Hızı', r: () => [4, 12], int: 1, slots: ['boots', 'amulet'] },
  resRegen:  { n: '+{v} Kaynak Yenilenmesi/sn', r: l => [1, 2 + l * .08], int: 0 },
  lifeOnHit: { n: '+{v} Vuruşta Can', r: l => [1 + l * .3, 3 + l * .8], int: 1 },
  hpRegen:   { n: '+{v} Can Yenilenmesi/sn', r: l => [1 + l * .2, 3 + l * .6], int: 0 },
  cdr:       { n: '-%{v} Bekleme Süresi', r: () => [3, 10], int: 1 },
  goldFind:  { n: '+%{v} Altın Bulma', r: () => [10, 35], int: 1 },
  magicFind: { n: '+%{v} Büyülü Eşya Bulma', r: () => [8, 25], int: 1 },
  lifeSteal: { n: '+%{v} Can Çalma', r: () => [1, 3], int: 0, slots: ['weapon', 'ring', 'amulet'] },
  allSkills: { n: '+{v} Tüm Beceri Seviyesi', r: () => [1, 2], int: 1, slots: ['amulet', 'helm', 'weapon'] },
  eliteDmg:  { n: '+%{v} Elit/Boss Hasarı', r: l => [8, 20 + l * .4], int: 1 },
};

Object.assign(AFFIXES, IZ_AFF); // v29 iz özellikleri

export const LEGENDS = {
  flametrail:  { n: 'Alev İzi', d: 'Vuruşların %15 şansla patlama yaratır (%120 hasar).' },
  vampfang:    { n: 'Vampir Dişi', d: '+%4 can çalma.' },
  stormcall:   { n: 'Fırtına Çağıran', d: 'Her 8. vuruşta yakındaki düşmana yıldırım (%350).' },
  giantslayer: { n: 'Dev Katili', d: 'Elit ve bosslara +%45 hasar.' },
  splitshot:   { n: 'Bölünen Atış', d: 'Mermi becerileri +2 mermi atar.' },
  frostheart:  { n: 'Buz Kalbi', d: 'Saldırıların düşmanı %30 yavaşlatır.' },
  bloodlust:   { n: 'Kan Hırsı', d: 'Öldürünce %6 can kazan.' },
  speeddemon:  { n: 'Hız Şeytanı', d: 'Öldürünce 4 sn +%30 saldırı, +%20 hareket hızı.' },
  soulshield:  { n: 'Ruh Kalkanı', d: 'Canın %50 altındayken %25 daha az hasar al.' },
  goldpurse:   { n: 'Altın Kesesi', d: '+%100 altın bulma.' },
  corpseboom:  { n: 'Patlayan Cesetler', d: 'Ölen düşmanlar patlar (%150, 3 m).' },
  endless:     { n: 'Bitmeyen Güç', d: 'Bekleme süreleri %25 kısalır.' },
  berserker:   { n: 'Çılgın Öfke', d: 'Canın %40 altındayken +%50 hasar.' },
  echo:        { n: 'Yankı', d: 'Becerilerin %20 şansla bedava olur.' },
  // v10.7 sınıfa özel, beceriyi değiştiren efsanevi güçler (Diablo Immortal gibi)
  whirlstorm:   { cls: 'barb', sk: 'whirl', fx: { radius: 1.25, dmg: 1.2, stun: .4 }, n: 'Kasırga Kalbi', d: 'Girdap %25 daha geniş, %20 daha güçlü ve sersemletir.' },
  quakeecho:    { cls: 'barb', sk: 'quake', rep: { n: 1, delay: 1.2, mul: .6 }, n: 'Yer Yarığı', d: 'Deprem 1,2 sn sonra %60 güçle yeniden sarsar.' },
  leaptwin:     { cls: 'barb', sk: 'leap', fx: { cd: .5, dmg: 1.3 }, n: 'Atalar\'ın Bacakları', d: 'Sıçrayış bekleme süresi yarıya iner, +%30 hasar.' },
  meteorshower: { cls: 'sorc', sk: 'meteor', rep: { n: 3, delay: .35, mul: .45, spread: 3.5 }, n: 'Yıldız Yağmuru', d: 'Meteor ardından 3 küçük meteor daha düşürür.' },
  frostbite:    { cls: 'sorc', sk: 'frostnova', fx: { radius: 1.3, stun: .8 }, n: 'Kışın Isırığı', d: 'Buz Novası %30 daha geniş ve düşmanları dondurur.' },
  fireballrain: { cls: 'sorc', sk: 'fireball', fx: { count: 2, dmg: .55 }, n: 'Üçlü Ateş', d: 'Ateş Topu 3 top birden atar (her biri %55 güçle).' },
  volley:       { cls: 'hunter', sk: 'multishot', rep: { n: 2, delay: .22, mul: .7 }, n: 'Sağanak Yay', d: 'Çoklu Atış art arda 3 kez atılır.' },
  twintrap:     { cls: 'hunter', sk: 'trap', rep: { n: 1, delay: .15, mul: 1, spread: 2.5 }, n: 'İkiz Tuzak', d: 'Bomba Tuzağı yanına ikinci bir tuzak kurar.' },
  firerain:     { cls: 'hunter', sk: 'rain', fx: { dmg: 1.4, dur: 1.3 }, n: 'Alevli Oklar', d: 'Ok Yağmuru %40 daha güçlü ve %30 daha uzun.' },
  plaguecloud:  { cls: 'plague', sk: 'cloud', fx: { radius: 1.4, dur: 1.5 }, n: 'Kara Sis', d: 'Veba Bulutu %40 daha geniş, %50 daha uzun.' },
  corpsechain:  { cls: 'plague', sk: 'corpse', rep: { n: 2, delay: .4, mul: .7, spread: 2.5 }, n: 'Zincirleme Çürüme', d: 'Ceset Patlaması iki kez daha zincirlenir.' },
  pestwave:     { cls: 'plague', sk: 'pestilence', rep: { n: 1, delay: 1, mul: .7 }, n: 'İkinci Dalga', d: 'Salgın 1 sn sonra %70 güçle yeniden yayılır.' },
};
Object.assign(LEGENDS, BU_LEGENDS);

export const UNIQUES = [
  { name: 'Kül Kralının Tacı', slot: 'helm', aff: { allSkills: 2, hp: 1, crit: 1 }, leg: 'endless' },
  { name: 'Ejder Dişi', slot: 'weapon', base: 'Kılıç', aff: { dmgPct: 1, critDmg: 1, atkSpd: 1 }, leg: 'flametrail' },
  { name: 'Ölüm Fısıltısı', slot: 'weapon', base: 'Yay', aff: { crit: 1, critDmg: 1, dmgPct: 1 }, leg: 'splitshot' },
  { name: 'Kanlı Ay Yüzüğü', slot: 'ring', aff: { lifeSteal: 1, dmgPct: 1, crit: 1 }, leg: 'vampfang' },
  { name: 'Sonsuz Kervan Çizmeleri', slot: 'boots', aff: { moveSpeed: 1, hp: 1, goldFind: 1 }, leg: 'speeddemon' },
  { name: 'Yıldırım Muskası', slot: 'amulet', aff: { allSkills: 1, atkSpd: 1, cdr: 1 }, leg: 'stormcall' },
  { name: 'Veba Kalbi Zırhı', slot: 'chest', aff: { armor: 1, hp: 1, hpRegen: 1 }, leg: 'soulshield' },
  { name: 'Dev Avcısı Eldivenleri', slot: 'gloves', aff: { eliteDmg: 1, atkSpd: 1, critDmg: 1 }, leg: 'giantslayer' },
  // V30 sınıf eşsizleri: gücü, oyuncunun çubuğundaki usta becerisinden gelir
  { name: 'Atalar Yarığı', slot: 'weapon', cls: 'barb', aff: { dmgPct: 1, critDmg: 1, lifeSteal: 1 } },
  { name: 'Kıvılcımın Anası', slot: 'weapon', cls: 'sorc', aff: { allSkills: 2, cdr: 1, crit: 1 } },
  { name: 'Sessiz Sürek', slot: 'weapon', cls: 'hunter', aff: { crit: 1, critDmg: 1, atkSpd: 1 } },
  { name: 'Kara Hasat', slot: 'weapon', cls: 'plague', aff: { dmgPct: 1, cdr: 1, hp: 1 } },
  { name: 'Mezar Çağrısı', slot: 'weapon', cls: 'necro', aff: { allSkills: 2, dmgPct: 1, cdr: 1 } },
  { name: 'Yemin Bekçisi', slot: 'weapon', cls: 'crusader', aff: { armor: 1, dmgPct: 1, hp: 1 } },
  { name: 'Bin Adımın Sonu', slot: 'weapon', cls: 'monk', aff: { atkSpd: 1, crit: 1, critDmg: 1 } },
  { name: 'Son Damla', slot: 'weapon', cls: 'bloodknight', aff: { lifeSteal: 1, dmgPct: 1, hp: 1 } },
  { name: 'Fırtına Omurgası', slot: 'weapon', cls: 'tempest', aff: { allSkills: 2, atkSpd: 1, crit: 1 } },
  { name: 'Kök Tutan', slot: 'weapon', cls: 'druid', aff: { hp: 1, allSkills: 2, armor: 1 } },
  { name: 'Yedinci Damıtma', slot: 'weapon', cls: 'alch', aff: { cdr: 1, dmgPct: 1, allSkills: 2 } },
];

const RARE_A = ['Kan', 'Kül', 'Gölge', 'Ölüm', 'Kemik', 'Fırtına', 'Kıyamet', 'Lanet', 'Ruh', 'Demir', 'Ateş', 'Kuzgun'];
const RARE_B = ['Fısıltısı', 'Yemini', 'Laneti', 'Çığlığı', 'Dişi', 'Hükmü', 'Pençesi', 'Kaderi', 'Gözü', 'Mührü', 'Şarkısı', 'Gazabı'];

// ---------- yardımcılar ----------
export function xpFor(lvl) { return Math.floor(120 * Math.pow(lvl, 1.75)); }
export function rnd(a, b) { return a + Math.random() * (b - a); }
export function pick(a) { return a[(Math.random() * a.length) | 0]; }
/** v29.1 uyum: bir beceriye bağlı takılı her FARKLI efsanevi eşya o beceriyi güçlendirir. Getiri azalır: yığmak da yaymak da geçerli seçim. n = takılı eşya sayısı */
export const UYUM = [0, .3, .55, .75, .9]; /** sınıfa göre ölçülmüş kazanç: UY_BAL[sınıf] = [takım becerileri, klasik beceriler] (bal26.js, tools/gt/uyum_tune.mjs) */
export const uyum = (n, cls, key) => UYUM[Math.min(4, n | 0)] * (UY_BAL[cls]?.[key && key.startsWith('k_') && KIT28[cls]?.includes(key) ? 0 : 1] ?? 1);
export function skillRankBonus(rank) { return 1 + (rank - 1) * .13; }
export const SKILL_MAX = 10;
export const BAR_N = 8; // sol tık + 7 aktif beceri
function padBar(b, cls) { const r = [...b]; for (const k of CLASSES[cls].tree) { if (r.length >= BAR_N) break; const sk = SKILLS[k]; if (!r.includes(k) && sk.type !== 'passive' && !(sk.basic && !sk.cd && !sk.cost)) r.push(k); } return r; }
// v14 element etiketleri + kombolar (Diablo Immortal: Scorch + Arcane Wind = Firestorm). Bir element canavarda iz bırakır (4 sn),
// farklı bir element o izi patlatır. Sıra önemsiz: anahtar alfabetik.
Object.assign(SKILLS, SK18); for (const c in TREE18) if (CLASSES[c]) CLASSES[c].tree.push(...TREE18[c]); // v18: ağaçlar 2 kat
Object.assign(SKILLS, SK19); CLASSES.alch = ALCH_CLASS; // v19: 11. sınıf Simyacı (MU Online S20 esinli)
Object.assign(SKILLS, SK27, SK28); for (const c in KIT28) { CLASSES[c].tree.unshift(...KIT28[c]); CLASSES[c].skills = [...KIT28[c]]; } /* v28 yeni takım */ for (const c in TREE27) CLASSES[c].tree.push(...TREE27[c]); for (const k in ACT27) SKILLS[k] = { ...SKILLS[k], act: ACT27[k], desc: SKILLS[k].desc + ' ' + ACT27[k].d }; // v27: ikinci basışlı/zamanlamalı 44 beceri
for (const k of ['stonefist', 'earthspike', 'd_boulder', 'd_roots', 'cataclysm', 'd_pulse', 'd_stampede', 'quake']) if (SKILLS[k]) SKILLS[k] = { ...SKILLS[k], el: 'earth', color: k === 'quake' ? 0xd08a40 : 0xb08850 }; // v20.1 toprak elementi (Druid, Barbar Deprem)
for (const k of ['seismic', 'b_earthsplit', 'b_avalanche', 'leap', 'waveoflight', 'fallingsword', 'pl_quake']) if (SKILLS[k]) SKILLS[k] = { ...SKILLS[k], el: 'earth', ...(k[1] === '_' || k === 'seismic' ? { color: 0xc09060 } : {}) }; // v24 toprak: Barbar 5, Keşiş/Haçlı/Veba 1
// v20.1 sınıf efsanevileri (DI: her sınıfa kendi becerisini değiştiren efsaneviler): her sınıfa toplam 6 olacak şekilde, becerinin türüne göre
// anlamlı bir değiştirici. Adlar "<sıfat> <beceri>" (ör. Çoğalan Ateş Topu); düşen efsaneviler artık hiç başka sınıfın gücünü getirmez (genItem).
{ const T = { proj: ['Çoğalan', { count: 2, dmg: .55 }, n => `${n} 3 mermi birden atar (her biri %55 güçle).`], ground: ['Yıkıcı', { radius: 1.35, dmg: 1.2 }, n => `${n} %35 daha geniş, %20 daha güçlü.`],
    nova: ['Sarsan', { radius: 1.3, stun: .6 }, n => `${n} %30 daha geniş ve sersemletir.`], cloud: ['Dinmeyen', { radius: 1.3, dur: 1.5 }, n => `${n} %30 daha geniş, %50 daha uzun.`],
    beam: ['Kızgın', { dmg: 1.35, width: 1.5 }, n => `${n} %35 daha güçlü ve kalın.`], cone: ['Kavuran', { arc: 1.4, dmg: 1.25 }, n => `${n} %40 daha geniş açı, %25 daha güçlü.`],
    chain: ['Sıçrayan', { jumps: 3, dmg: 1.15 }, n => `${n} 3 hedefe daha sıçrar, %15 daha güçlü.`], orbit: ['Dönen', { dur: 1.5, dmg: 1.25 }, n => `${n} %50 daha uzun, %25 daha güçlü.`],
    barrage: ['Bitmeyen', { dmg: 1.3, radius: 1.2 }, n => `${n} %30 daha güçlü, %20 daha geniş.`], buff: ['Sonsuz', { bdur: 1.8 }, n => `${n} etkisi %80 daha uzun sürer.`],
    melee: ['Yankılanan', null, n => `${n} bir kez daha yankılanır (%80 hasar).`], summon: ['Sadık', { dur: 1.6, dmg: 1.3 }, n => `${n} %60 daha uzun kalır, %30 daha güçlü.`] };
  for (const t of ['turret', 'totem']) T[t] = T.summon; for (const t of ['leap', 'dash', 'blink', 'rush']) T[t] = ['Çevik', { cd: .5, dmg: 1.3 }, n => `${n} bekleme süresi yarıya iner, %30 daha güçlü.`];
  for (const t of ['wall', 'mark', 'trap']) T[t] = ['Kalıcı', { dur: 1.5, dmg: 1.25 }, n => `${n} %50 daha uzun, %25 daha güçlü.`];
  for (const [cls, C] of Object.entries(CLASSES).reverse()) { const have = new Set(Object.values(LEGENDS).filter(L => L.cls === cls).map(L => L.sk)); let need = 6 - have.size;
    for (const k of C.tree) { if (need <= 0) break; const sk = SKILLS[k]; if (!sk || sk.type === 'passive' || sk.basic || have.has(k) || !T[sk.type]) continue; let [adj, fx, d] = T[sk.type]; if (sk.type === 'proj' && sk.count > 1) { fx = { count: 2, dmg: 1.1 }; d = n => `${n} 2 mermi fazla atar, %10 daha güçlü.`; }
      const key = LEGENDS['c_' + k] ? 'c_' + cls + '_' + k : 'c_' + k; LEGENDS[key] = fx ? { cls, sk: k, fx, n: `${adj} ${sk.name}`, d: d(sk.name) } : { cls, sk: k, rep: { n: 1, delay: .25, mul: .8 }, n: `${adj} ${sk.name}`, d: d(sk.name) }; have.add(k); need--; } } }
// v18.1 sınıf dengesi (Sv60 ölçümü: okçu diğerlerinin ~1,5–2 katı, nekromant tek hedefte en zayıf) ve okçu mesafe çarpanları
/** v28 açılış: sınıf katsayısı seviye duraklarında (1, 3, 8, 40) ölçülür, aradaki seviyeler yumuşak geçer. Takım becerileri Sv 1/3/8'de açıldığı için her durakta güç dengesi başkadır. EARLY28 ÜRETİLİR: tools/gt/early28.mjs */
const ESTOP = [1, 3, 8, 40]; export const clsDmg = (c, l = 1) => { const e = [...(EARLY28[c] || [1, 1, 1]), CLS_DMG[c] || 1]; let i = 0; while (i < 2 && l >= ESTOP[i + 1]) i++; const k = Math.max(0, Math.min(1, (l - ESTOP[i]) / (ESTOP[i + 1] - ESTOP[i]))); return e[i] * (e[i + 1] / e[i]) ** k; };
/** v28 Oto Av: takım dışı beceri yalnız kalan kaynak takımın en pahalı becerisine yetiyorsa basılır (yoksa eski dizi kaynağı bitirip yeni takımı susturuyordu) */
export const spare = (c, bar, i, res, sk) => { const K = KIT28[c] || []; if (K.includes(bar[i])) return true; let q = 0; for (const k of K) if (sk?.[k] > 0) q = Math.max(q, SKILLS[k].cost || 0); return res - (SKILLS[bar[i]].cost || 0) >= q; };
/** v28 normal kademe boss eğrisi [can, hasar]: test/bossduel.mjs ile ölçülür. Hedef: seviyesindeki oyuncu 60 → 150 sn dövüşür; uyarıdan kaçan çoğunlukla kazanır, durup vuran zorlanır */
export const BOSS_FLAT = .3, BOSS_BIG = 4; /* düz vuruş / uyarılı hamle çarpanı (eskiden canın %80'i uyarısız düz vuruştan gidiyordu) */
export const BOSS_N = { butcher: [2, 1.8], mushking: [1.4, 2.8], bonequeen: [.7, 1.7], frostking: [.9, 1.35], azgarath: [.6, .8], ashdragon: [.48, .7], ashking: [.32, .54] };
export const lone = c => LONE_BAL[c] ?? 2; // v28: yalnız hedefe takım becerilerinin çarpanı (v29.1: sınıfa göre, tek hedef/sürü dengesi)
export const CLS_DMG = CLS_BAL; for (const k in SK_BAL) if (SKILLS[k]) SKILLS[k] = { ...SKILLS[k], dmg: Math.round(SKILLS[k].dmg * SK_BAL[k] * 100) / 100 }; // v26 ölçülmüş denge (bal26.js)
export const HUNT_NEAR = .8, HUNT_FAR = 1.15;
// sınıf kaynak kuralı (sınıf seçim kartında gösterilir)
export const RES_TIP = { alch: 'sürekli dolar; temel şişeler öz üretir', barb: 'vurdukça ve darbe aldıkça dolar, savaş dışında söner', sorc: 'sürekli dolar', hunter: 'dururken 2 kat hızlı dolar, koşarken yavaşlar; uzaktan vuruş %15 güçlü, dipten %20 zayıf', plague: 'sürekli dolar', necro: 'cesetler patladıkça dolar', crusader: 'darbe aldıkça dolar', monk: 'kritik vuruşlar chi verir', bloodknight: 'her öldürme kan verir', tempest: 'koşarken 2 kat hızlı dolar', druid: 'her canlı çağrı doğa üretir' };
export const SKCLS = {};
for (const [c, C] of Object.entries(CLASSES)) for (const k of C.tree || []) { SKCLS[k] ||= c; const s = SKILLS[k]; if (!s || s.el || s.type === 'passive') continue; const n = s.name.toLowerCase();
  if (c === 'necro') { s.el = s.poison ? 'poison' : s.slow ? 'cold' : 'death'; continue; } // v17.4: Nekromant ruhu/kemiği ölüm elementi (Ruh Ateşi ateş sayılıyordu)
  s.el = s.burn || /ateş|alev|meteor|kor|yan/.test(n) ? 'fire' : s.poison || /zehir|veba|çürü|leş|vebal/.test(n) ? 'poison' : s.slow || /buz|don|kar |ayaz|soğuk/.test(n) ? 'cold'
    : s.snd === 'bolt' || /şimşek|yıldırım|fırtına|elektrik|akım/.test(n) ? 'lightning' : c === 'bloodknight' || /kan /.test(n + ' ') ? 'blood' : c === 'necro' || /ruh|ölüm|kemik|lanet/.test(n) ? 'death' : 'phys'; }
if (SKILLS.corpse) SKILLS.corpse.el = 'death'; // ceset patlaması (veba şövalyesi ile ortak) ölüm
export const EL_NAME = { earth: 'Toprak', fire: 'Ateş', cold: 'Buz', poison: 'Zehir', lightning: 'Şimşek', blood: 'Kan', death: 'Ölüm', phys: 'Fiziksel' };
export const COMBOS = {
  'cold+phys': { n: 'Paramparça', mul: 1.6, r: 3, c: 0xbfe8ff }, 'cold+lightning': { n: 'Buz Fırtınası', mul: 1.5, r: 3.5, c: 0x9ad8ff, slow: 1 },
  'fire+lightning': { n: 'Alev Fırtınası', mul: 1.7, r: 3.8, c: 0xff7a20 }, 'cold+fire': { n: 'Buhar Patlaması', mul: 1.5, r: 3.5, c: 0xe0f0ff, stun: .8 },
  'fire+poison': { n: 'Zehir Alevi', mul: 1.3, r: 4, c: 0x9adf2a, cloud: 1 }, 'blood+phys': { n: 'Kan Patlaması', mul: 1.4, r: 3, c: 0xc01010, heal: .03 },
  'blood+death': { n: 'Kan Ayini', mul: 1.6, r: 3.5, c: 0x8a0a30, heal: .04 }, 'death+fire': { n: 'Ruh Yangını', mul: 1.5, r: 3.5, c: 0x6aff9a },
  'death+poison': { n: 'Çürüme', mul: 1.4, r: 4, c: 0x5a8a3a, cloud: 1 }, 'lightning+phys': { n: 'Aşırı Yük', mul: 1.4, r: 3, c: 0xc0e0ff, stun: .6 },
  'death+phys': { n: 'Kemik Kırığı', mul: 1.3, r: 3, c: 0xf0ead8 }, 'blood+fire': { n: 'Kaynayan Kan', mul: 1.5, r: 3.5, c: 0xff3010 },
  'lightning+poison': { n: 'Asit Yağmuru', mul: 1.4, r: 3.8, c: 0xb0ff40 }, 'cold+death': { n: 'Mezar Ayazı', mul: 1.5, r: 3.5, c: 0x8ab0d0, slow: 1 },
  'blood+cold': { n: 'Donmuş Kan', mul: 1.4, r: 3, c: 0xd04060, stun: .6 }, 'blood+lightning': { n: 'Kan Şimşeği', mul: 1.5, r: 3.5, c: 0xff5080 },
  'death+lightning': { n: 'Ruh Akımı', mul: 1.5, r: 3.5, c: 0x9affd0 }, 'cold+poison': { n: 'Zehirli Ayaz', mul: 1.3, r: 3.5, c: 0x70c0a0, slow: 1 },
  // v20.1 toprak kombolar
  'earth+fire': { n: 'Magma Patlaması', mul: 1.6, r: 3.6, c: 0xff5a10, stun: .5 }, 'cold+earth': { n: 'Buzul Kaya', mul: 1.5, r: 3.2, c: 0xa8d0e8, slow: 1 }, 'earth+lightning': { n: 'Manyetik Fırtına', mul: 1.5, r: 3.6, c: 0xd0c080, stun: .6 },
  'earth+poison': { n: 'Bataklık', mul: 1.3, r: 4, c: 0x6a7a2a, cloud: 1 }, 'earth+phys': { n: 'Göçük', mul: 1.4, r: 3.2, c: 0xb09070, stun: .7 }, 'blood+earth': { n: 'Toprak Kanı', mul: 1.4, r: 3.2, c: 0x8a3a20, heal: .03 }, 'death+earth': { n: 'Mezar Toprağı', mul: 1.5, r: 3.5, c: 0x5a6a4a },
  'blood+poison': { n: 'Kara Veba', mul: 1.4, r: 3.5, c: 0x6a2a10, cloud: 1 }, 'fire+phys': { n: 'Kor Darbesi', mul: 1.3, r: 3, c: 0xff9040 }, 'phys+poison': { n: 'Yarık', mul: 1.2, r: 2.8, c: 0x88aa44 },
};
// v14.1 element rünleri (Diablo 3 rünleri gibi): her becerinin 3. ve 4. güçlendirmesi elementini değiştirir → kombo hazırlar/patlatır
export const CLS_EL = { alch: ['poison', 'fire', 'lightning'], barb: ['earth', 'fire', 'blood'], sorc: ['lightning', 'cold', 'fire'], hunter: ['fire', 'cold', 'poison'], plague: ['poison', 'fire', 'death'], necro: ['death', 'cold', 'poison'],
  crusader: ['fire', 'lightning', 'blood'], monk: ['lightning', 'cold', 'fire'], bloodknight: ['blood', 'death', 'fire'], tempest: ['lightning', 'cold', 'phys'], druid: ['poison', 'earth', 'fire'] };
export const EL_COL = { earth: 0xb08850, fire: 0xff6a20, cold: 0x9ad8ff, poison: 0x8adf3a, lightning: 0xc0e0ff, blood: 0xc01020, death: 0x6aff9a, phys: 0xe8e0d0 };
export const comboOf = (a, b) => a && b && a !== b ? COMBOS[[a, b].sort().join('+')] : null;
/* v29: tanınmayan beceri (eski kayıt, boş yuva) çubuğu çizerken arayüzü çökertiyordu → yalnız o yuva doldurulur, ötekiler yerinde kalır */
function barOf0(inv, cls) { const b = inv && inv.bar; if (!b || b.length !== BAR_N && b.length !== 5) return padBar(CLASSES[cls].skills, cls); if (b.length === BAR_N && b.every(k => SKILLS[k])) return b;
  const ok = b.filter(k => SKILLS[k]), pad = padBar(ok, cls).slice(ok.length); return Array.from({ length: BAR_N }, (_, i) => SKILLS[b[i]] ? b[i] : pad.shift()); }
// v15: öğrenilmemiş beceri yuvada ölü durmasın (6. yuva basınca çalışmıyordu) → yerine öğrenilmiş ama çubukta olmayan beceri gelir
export function barOf(inv, cls) { const b = barOf0(inv, cls), S = inv && inv.skills; if (!S) return b; const used = new Set(b);
  return b.map((k, i) => { if (!i || (S[k] || 0) > 0) return k; const alt = CLASSES[cls].tree.find(q => !used.has(q) && (S[q] || 0) > 0 && SKILLS[q].type !== 'passive' && !(SKILLS[q].basic && !SKILLS[q].cd && !SKILLS[q].cost)); if (alt) { used.add(alt); return alt; } return k; }); }

/** görevin geçtiği bölge (yol taşı ve yön oku için) */
export const questZone = q => !q ? null : ZONES[q.zone] ? q.zone : q.k === 'boss' ? Object.keys(ZONES).find(z => ZONES[z].type === 'dungeon' && !ZONES[z].hidden && ZONES[z].boss === q.mon) || null : q.k === 'event' ? 'wilds' : null;
let _iid = 1;
export function itemId() { return (Date.now() % 1e9) * 100 + (_iid++ % 100); }

function rollAffix(k, ilvl, mul = 1, q = 0) { // q: kalite tabanı (0-1) — v20.1 boss eşyası aralığın üst kısmından
  const a = AFFIXES[k]; const [mn, mx] = a.r(ilvl); let v = (mn + (mx - mn) * (q + (1 - q) * Math.random())) * mul;
  return a.int ? Math.max(1, Math.round(v)) : Math.round(v * 10) / 10;
}
function affixPoolFor(slot, iz) { // iz: iz özellikleri de çıkabilir mi (sınıfı bilinen eşya)
  const s = slot === 'ring1' || slot === 'ring2' ? 'ring' : slot;
  return Object.keys(AFFIXES).filter(k => (iz || !IZ_AFF[k]) && (!AFFIXES[k].slots || AFFIXES[k].slots.includes(s)));
}

// ================= v18.4 zanaat (D4 büyüleme + MU mücevher) =================
// Yeniden dök: bir özellik rastgele başka bir özellikle değişir (eşyada yalnız ilk seçilen özellik dökülebilir). Güçlendir: değer +%10 (%65 şans, eşya başına 5)
export const CRAFT = { refMax: 5, refCh: 65, refMul: 1.1 };
/* yon = yönlü dök: aileyi oyuncu seçer (Saldırı / Savunma / Akış / İz), bedeli iki kat */
export const craftCost = (it, op) => op === 'yon' ? { gold: Math.round((400 + it.ilvl * 40) * (1 + (it.rrN || 0) * .5) * 2), jw: { chaos: 2 } } : op === 'reroll' ? { gold: Math.round((400 + it.ilvl * 40) * (1 + (it.rrN || 0) * .5)), jw: { chaos: 1 } } : { gold: Math.round(300 + it.ilvl * 25), jw: { bless: 2 } };
export function craftOk(it, op, a) { if (!it || !it.aff || !it.aff[a] || it.rarity < 1 || it.rarity > 3 || it.slot === 'pet' || it.slot === 'wings') return false;
  return op !== 'refine' ? it.rr == null || it.rr === a : (it.ref || 0) < CRAFT.refMax && it.aff[a].k !== 'izCok'; }
export const dokHavuz = (it, a, yon) => { const have = new Set(it.aff.map(x => x.k)); return affixPoolFor(it.slot, 1).filter(k => !have.has(k) && (!yon || YON[yon].k.includes(k))); };
export function rerollAffix(it, a, yon) { const pool = dokHavuz(it, a, yon); if (!pool.length) return null;
  const k = pick(pool); it.aff[a] = { k, v: rollAffix(k, it.ilvl, it.rarity === 3 ? 1.15 : 1) }; it.rr = a; it.rrN = (it.rrN || 0) + 1; return it.aff[a]; }
export function refineAffix(it, a) { const x = it.aff[a], A = AFFIXES[x.k]; const v = x.v * CRAFT.refMul; x.v = A.int ? Math.max(x.v + 1, Math.round(v)) : Math.round(v * 10) / 10; it.ref = (it.ref || 0) + 1; return x; }

// ================= MU tarzı sistemler =================
export const STAT_NAME = { str: 'Güç', agi: 'Çeviklik', vit: 'Dayanıklılık', ene: 'Zeka' };
// v18.2 sınıfa göre net stat etkisi (computeStats ile aynı katsayılar): ana stat hasarı büyütür, diğerleri yan etkiler verir
export function statDesc(cls, k) { const C = CLASSES[cls]; if (!C) return STAT_DESC[k]; const p = C.prim, o = [];
  if (k === p) o.push('★ ANA STAT: her puan +0,32 hasar ve +%0,12 hasar');
  if (k === 'str' && p !== 'str') o.push('her puan +%0,03 hasar');
  if (k === 'vit') o.push(`her puan +${(C.hpLvl / 5 + 1.2).toFixed(1).replace('.', ',')} can`);
  if (k === 'agi') o.push('her puan +0,35 zırh, +%0,06 saldırı hızı');
  if (k === 'ene') o.push(`her puan +${p === 'ene' ? '0,9' : '0,3'} ${C.res}`);
  return o.join(' • '); }
export const STAT_DESC = { str: 'Yakın dövüş hasarı', agi: 'Savunma, saldırı hızı, okçu hasarı', vit: 'Can', ene: 'Büyü hasarı ve kaynak' };
export const JEWELS = {
  bless: { n: 'Kutsama Mücevheri', c: '#7fd4ff', hex: 0x7fd4ff, rate: 1 / 95, d: 'Eşyayı +6\'ya kadar yükseltir (%100)' },
  soul: { n: 'Ruh Mücevheri', c: '#ffd25a', hex: 0xffd25a, rate: 1 / 140, d: 'Eşyayı +7 ~ +9 yükseltir (şanslı)' },
  chaos: { n: 'Kaos Mücevheri', c: '#ff7a3a', hex: 0xff7a3a, rate: 1 / 120, d: 'Kaos Makinesi birleşimleri: +10 ~ +15, kanatlar' },
  life: { n: 'Yaşam Mücevheri', c: '#ff5a9a', hex: 0xff5a9a, rate: 1 / 230, d: 'Ek seçenek ekler (+4 … +16)' },
  rift: { n: 'Diyar Taşı', c: '#d040ff', hex: 0xd040ff, rate: 1 / 380, d: 'Kırık Diyar açar (Yol Taşı). Bosslardan, elitlerden ve Lanet Olayından düşer' },
  sigil: { n: 'Kabus Mührü', c: '#ff3050', hex: 0xff3050, rate: 0, d: 'Kabus kademesindeki zindana girerken kullanılır: 1 olumlu + 2 olumsuz ek, boss glif deneyimi verir (D4)' },
  creation: { n: 'Yaratılış Mücevheri', c: '#c07aff', hex: 0xc07aff, rate: 1 / 420, d: '2. ve 3. seviye kanat yapımı' },
};
// Bileşenler (Grim Dawn): canavarlardan düşer, uygun yuvadaki eşyaya kalıcı eklenir (eşya başına 1; yenisi eskisinin yerini alır)
export const COMPS = {
  scale:  { n: 'Kararmış Pul', c: '#9fb3c8', s: ['chest', 'helm'], b: { armorPct: 8, hp: 40 }, rate: 1 / 160 },
  fang:   { n: 'Kan Dişi', c: '#e0533d', s: ['weapon'], b: { dmgPct: 10, lifeSteal: 1 }, rate: 1 / 170 },
  ember:  { n: 'Kor Taşı', c: '#ff8a2a', s: ['weapon', 'gloves'], b: { critDmg: 18, dmgPct: 4 }, rate: 1 / 190 },
  sinew:  { n: 'Gerilmiş Sinir', c: '#d8c08a', s: ['gloves', 'boots'], b: { asPct: 6, msPct: 4 }, rate: 1 / 180 },
  rune:   { n: 'Mühür Rünü', c: '#8c7aff', s: ['amulet', 'ring', 'helm'], b: { cdr: 5, resRegen: 2 }, rate: 1 / 220 },
  marrow: { n: 'Kemik İliği', c: '#e8e0c8', s: ['chest', 'boots'], b: { hpPct: 6, hpRegen: 6 }, rate: 1 / 200 },
  hex:    { n: 'Lanet Düğümü', c: '#7aff3a', s: ['amulet', 'ring'], b: { eliteDmg: 12, crit: 2 }, rate: 1 / 240 },
  ward:   { n: 'Koruyucu Mühür', c: '#7fd4ff', s: ['helm', 'gloves'], b: { dmgRed: 3, armor: 25 }, rate: 1 / 260 },
};
export const compOk = (k, it) => !!(COMPS[k] && it && COMPS[k].s.includes(it.slot === 'ring1' || it.slot === 'ring2' ? 'ring' : it.slot));
// Adanmışlık (Grim Dawn devotion): seviye ve boss zaferleriyle puan; takımyıldızı tamamlanınca bonus, üst kademe için toplam harcama şartı
export const DEVOTION = {
  crow:   { n: 'Karga', need: 0, cost: 3, b: { dmgPct: 8 } },
  hound:  { n: 'Tazı', need: 0, cost: 3, b: { armorPct: 10 } },
  viper:  { n: 'Engerek', need: 0, cost: 3, b: { crit: 3 } },
  falcon: { n: 'Doğan', need: 6, cost: 4, b: { asPct: 8, msPct: 4 } },
  tortoise: { n: 'Kaplumbağa', need: 6, cost: 4, b: { hpPct: 10, hpRegen: 5 } },
  lotus:  { n: 'Lotus', need: 6, cost: 4, b: { cdr: 6, resRegen: 2 } },
  wolf:   { n: 'Kurt Sürüsü', need: 14, cost: 5, b: { dmgPct: 14, lifeSteal: 1 }, p: 'Göksel güç — Uluma: vuruşta %8 şansla çevreye %180 şok dalgası (5 sn)' },
  bear:   { n: 'Ayı', need: 14, cost: 5, b: { dmgRed: 4, hpPct: 8 }, p: 'Göksel güç — Ayı Postu: hasar alınca %15 şansla 3 sn kalkan (10 sn)' },
  dragon: { n: 'Ejder', need: 24, cost: 6, b: { dmgPct: 18, critDmg: 25 }, p: 'Göksel güç — Ejder Nefesi: vuruşta %6 şansla önüne %300 ateş (8 sn)' },
  titan:  { n: 'Titan', need: 24, cost: 6, b: { hpPct: 15, armorPct: 15 }, p: 'Göksel güç — Titan Adımı: vuruşta %5 şansla %250 deprem ve sersemletme (12 sn)' },
  reaper: { n: 'Orakçı', need: 34, cost: 7, b: { eliteDmg: 25, crit: 4 }, p: 'Göksel güç — Ruh Biçme: öldürünce %25 şansla en yakın 3 düşmana %200 (4 sn)' },
};
export const devPts = ch => Math.min(50, Math.floor((ch.lvl || 1) / 5) + Math.min(20, Math.floor((ch.bossKills || 0) / 3)) + (ch.resets || 0) * 2);
export const devSpent = dev => Object.keys(dev || {}).reduce((a, k) => a + (DEVOTION[k] ? DEVOTION[k].cost : 0), 0);
export const bonusText = b => Object.entries(b).map(([k, v]) => ({ dmgPct: `+%${v} Hasar`, armorPct: `+%${v} Zırh`, hpPct: `+%${v} Can`, asPct: `+%${v} Saldırı Hızı`, msPct: `+%${v} Hareket`, crit: `+%${v} Kritik`, critDmg: `+%${v} Kritik Hasarı`, lifeSteal: `+%${v} Can Çalma`, cdr: `-%${v} Bekleme`, resRegen: `+${v} Kaynak/sn`, hpRegen: `+${v} Can/sn`, hp: `+${v} Can`, eliteDmg: `+%${v} Elit Hasarı`, dmgRed: `+%${v} Hasar Azaltma`, armor: `+${v} Zırh` })[k] || k).join(', ');
// +seviye çarpanı (MU gibi +10 sonrası büyük sıçrama)
export const UP_MUL = [1, 1.07, 1.14, 1.22, 1.3, 1.39, 1.49, 1.61, 1.74, 1.89, 2.08, 2.3, 2.55, 2.85, 3.2, 3.6];
export const MAX_UP = 15;
/** bir sonraki +seviye için gereken: { j: mücevher, n: adet, ch: başarı %, where: 'jewel'|'chaos', fail: başarısızlıkta yeni seviye } */
export function upRule(it) {
  const u = it.up || 0; if (u >= MAX_UP) return null;
  if (u < 6) return { j: 'bless', n: 1, ch: 100, where: 'jewel', fail: u };
  if (u < 9) return { j: 'soul', n: 1, ch: Math.min(100, [75, 65, 55][u - 6] + (it.luck ? 25 : 0)), where: 'jewel', fail: u - 1 };
  return { j: 'chaos', n: 1, extra: { bless: u - 7, soul: u - 7 }, gold: 20000 * (u - 7) ** 2, ch: [62, 56, 50, 44, 38, 32][u - 9] + (it.luck ? 15 : 0), where: 'chaos', fail: 7 };
}
// Demirci: altınla +1~+9 (mücevherle yükseltmeye ek yol). Başarısızlıkta şans birikir (+%5), Kutsama Mücevheri düşüşü önler.
export const SMITH_CH = [100, 100, 100, 90, 80, 70, 55, 45, 35];
export function smithRule(it) {
  const u = it.up || 0; if (u >= SMITH_CH.length) return null;
  const gold = Math.round((250 + (it.ilvl || 1) * 55) * (1 + (it.rarity || 0) * .3) * (it.exc ? 2 : 1) * 1.65 ** u);
  const bonus = Math.min(30, (it.fails || 0) * 5), ch = Math.min(100, SMITH_CH[u] + (it.luck ? 15 : 0) + bonus);
  return { gold, ch, bonus, drop: u >= 6, fail: u >= 6 ? u - 1 : u };
}
export const LIFE_MAX = 4; // ek seçenek seviyesi (her biri +4)
// Mükemmel (yeşil) seçenekler
export const EXC = {
  weapon: [['excRate', 'Mükemmel vuruş şansı +%10', 10], ['excDmgLvl', 'Hasar +Seviye/20', 1], ['excDmgPct', 'Hasar +%2', 2], ['excAtk', 'Saldırı hızı +%7', 7], ['excLifeKill', 'Öldürünce can +%12', 12], ['excResKill', 'Öldürünce kaynak +10', 10]],
  armor: [['excHp', 'Maksimum can +%4', 4], ['excRes', 'Maksimum kaynak +%4', 4], ['excRed', 'Hasar azaltma +%4', 4], ['excRefl', 'Hasar yansıtma +%5', 5], ['excDef', 'Savunma başarısı +%10', 10], ['excGold', 'Altın bulma +%30', 30]],
};
export const EXC_COLOR = '#3cff6a';
// Kanatlar (Kaos Makinesi ile yapılır) — tip: feather | membrane | fairy
export const WINGS = {
  'Melek Kanatları': { tier: 1, type: 'feather', c: 0xf4f0e8, glow: 0xffffff }, 'Şeytan Kanatları': { tier: 1, type: 'membrane', c: 0x2a1a1a, glow: 0xff3010 }, 'Peri Kanatları': { tier: 1, type: 'fairy', c: 0x9affd0, glow: 0x6affb0 },
  'Ruh Kanatları': { tier: 2, type: 'feather', c: 0x9ac8ff, glow: 0x5aa0ff }, 'Ejder Kanatları': { tier: 2, type: 'membrane', c: 0x6a1a10, glow: 0xff6a20 }, 'Gölge Kanatları': { tier: 2, type: 'feather', c: 0x1a1420, glow: 0xa040ff },
  'Fırtına Kanatları': { tier: 3, type: 'feather', c: 0xffe8a0, glow: 0xffc040 }, 'Kıyamet Kanatları': { tier: 3, type: 'membrane', c: 0x200606, glow: 0xff2000 }, 'Işık Kanatları': { tier: 3, type: 'fairy', c: 0xe0f8ff, glow: 0x80e0ff },
};
export const WING_STAT = [null, { dmg: 12, abs: 12, hp: 40 }, { dmg: 32, abs: 25, hp: 120 }, { dmg: 39, abs: 30, hp: 250 }];
export const WING_RECIPE = [null,
  { need: 'item4', chaos: 1, bless: 2, soul: 2, gold: 10000, ch: 60 },
  { need: 'wing1', chaos: 1, creation: 1, bless: 5, soul: 5, gold: 150000, ch: 55 },
  { need: 'wing2', chaos: 2, creation: 2, bless: 10, soul: 10, life: 1, gold: 800000, ch: 45 }];
export const PETS = {
  'Kül Kurdu': { dmg: 6, price: 0, kind: 'wolf', mon: 'c_kurt', n: 'Kül', sz: 1, d: "Hasar +%6. Boğaza atlar, kanatır; altın ve küreleri sana getirir. Bağ 5: daha sık atlar. Bağ 10: ısırdığı düşman %12 fazla hasar alır." },
  'Koruyucu Melek': { abs: 20, hp: 50, price: 60000, kind: 'angel', mon: 'c_melek', sz: .8, d: "Alınan hasarın %20'sini emer, +50 can. Canın %30'un altına inince önüne atılır: iter, iyileştirir. Bağ 5: savaşta grubu iyileştirir. Bağ 10: iten ışığı sersemletir." },
  'Küçük Şeytan': { dmg: 30, price: 180000, kind: 'satan', mon: 'c_seytan', sz: .62, d: "Hasar +%30. Uzaktan ateş atar. Bağ 5: koni halinde köz üfler. Bağ 10: nefesi %50 daha sık." } };
/** yoldaş bağı: 0–20 (öldürdükçe artar) */
export const bondLv = it => Math.min(20, Math.floor(Math.sqrt((it && it.px || 0) / 12)));
export function makeWing(name, ilvl) { const w = WINGS[name]; return { id: itemId(), slot: 'wings', base: name, name, ilvl, rarity: w.tier + 1, up: 0, opt: 0, aff: [], tier: w.tier }; }
export function makePet(name) { return { id: itemId(), slot: 'pet', base: name, name, ilvl: 1, rarity: 2, up: 0, aff: [] }; }
export function addExc(it, n) {
  const pool = (it.slot === 'weapon' ? EXC.weapon : ['helm', 'chest', 'gloves', 'boots'].includes(it.slot) ? EXC.armor : [...EXC.armor.slice(0, 2), ...EXC.weapon.slice(2, 4)]).slice().sort(() => Math.random() - .5);
  it.exc = pool.slice(0, n).map(e => e[0]); it.name = 'Mükemmel ' + (it.rarity === 0 ? it.base : it.name.replace(/^Büyülü /, '')); return it;
}
export const EXC_INFO = Object.fromEntries([...EXC.weapon, ...EXC.armor].map(e => [e[0], { n: e[1], v: e[2] }]));
// MU: eşya gereksinimleri (Güç / Çeviklik / Zeka) ve ek seçenekler (+Şans, +Beceri)
const REQ_STR = ['Kılıç', 'Savaş Baltası', 'Topuz', 'Tırpan', 'Miğfer', 'Kemik Taç', 'Zırh', 'Zincir Zırh', 'Plaka Zırh', 'Demir Eldiven', 'Pençe', 'Demir Çizme'], REQ_AGI = ['Hançer', 'Yay', 'Kukuleta', 'Eldiven', 'Çizme'], REQ_ENE = ['Asa', 'Başlık', 'Cübbe', 'Sandalet'];
export function itemReq(it) { if (!it || ['amulet', 'ring', 'wings', 'pet'].includes(it.slot)) return null; const v = Math.round(14 + it.ilvl * 1.9 * (it.slot === 'weapon' ? 1 : .8));
  return REQ_STR.includes(it.base) ? { str: v } : REQ_AGI.includes(it.base) ? { agi: v } : REQ_ENE.includes(it.base) ? { ene: v } : null; }
export function reqOk(it, st) { const r = itemReq(it); if (!r || !st) return true; return Object.entries(r).every(([k, v]) => (st[k] || 0) >= v); }
export function itemTitle(it) { return (it.name || it.base) + (it.up ? ' +' + it.up : ''); }

// rarity: 0-4
// v15 akıllı ganimet (Diablo 3 Loot 2.0): cls verilirse %75 sınıfın giyebileceği taban, nadir+ eşyada güçlü özellikler önde
const GOOD_AFF = ['dmgPct', 'crit', 'critDmg', 'atkSpd', 'hp', 'armor', 'allSkills', 'eliteDmg', 'cdr', 'lifeSteal'];
const CLS_WB = { axe: 'Savaş Baltası', staff: 'Asa', bow: 'Yay', mace: 'Topuz', sword: 'Kılıç', dagger: 'Hançer', scythe: 'Tırpan' };
function smartBase(slot, cls) { const C = CLASSES[cls]; if (!C || Math.random() >= .75) return null; if (slot === 'weapon') return CLS_WB[C.weapon] || null;
  const R = { str: REQ_STR, agi: REQ_AGI, ene: REQ_ENE }[C.prim] || [], ok = (BASES[slot] || []).filter(b => R.includes(b) || !(REQ_STR.includes(b) || REQ_AGI.includes(b) || REQ_ENE.includes(b))); return ok.length ? pick(ok) : null; }
export function genItem(ilvl, rarity, slot, cls, q = 0, bu = null, bar = null) { // bar: oyuncunun kullandığı beceriler (efsanevi güç çoğunlukla onlardan birine gelir)
  slot = slot || pick(['weapon', 'weapon', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring']);
  const it = { id: itemId(), slot, ilvl, rarity, up: 0, aff: [] };
  if (rarity === 4) {
    const uy = u => !cls || (u.cls ? u.cls === cls : u.slot !== 'weapon' || !u.base || u.base === CLS_WB[CLASSES[cls].weapon]), H = UNIQUES.filter(uy), own = H.filter(u => u.cls && (!slot || u.slot === slot)), HS = H.filter(u => u.slot === slot); // V30: başka sınıfın silahı/gücü eşsiz olarak düşmez
    const u = bu && BOSS_UNIQ[bu] ? BOSS_UNIQ[bu] : pick(own.length && Math.random() < .18 ? own : HS.length ? HS : H);
    it.slot = u.slot; it.name = u.name; it.base = u.base || (u.cls && CLS_WB[CLASSES[u.cls].weapon]) || (bu && u.slot === 'weapon' && cls && CLASSES[cls] && CLS_WB[CLASSES[cls].weapon]) || (cls && smartBase(u.slot, cls)) || pick(BASES[u.slot]); it.leg = u.leg || (k => 'u_' + pick(k))((bar || []).filter(k => KIT28[u.cls].includes(k) && LEGENDS['u_' + k]).length ? bar.filter(k => KIT28[u.cls].includes(k) && LEGENDS['u_' + k]) : KIT28[u.cls].filter(k => LEGENDS['u_' + k]));
    for (const k in u.aff) it.aff.push({ k, v: rollAffix(k, ilvl, 1.3, q) });
  } else {
    it.base = (cls && smartBase(slot, cls)) || pick(BASES[slot]);
    const n = [0, 1 + (Math.random() < .5 ? 1 : 0), 3 + (Math.random() < .4 ? 1 : 0), 4][rarity];
    let pool = affixPoolFor(slot).sort(() => Math.random() - .5); if (cls && rarity >= 2) { const good = pool.filter(k => GOOD_AFF.includes(k)), rest = pool.filter(k => !GOOD_AFF.includes(k)); pool = [...good.slice(0, q ? 3 : 2), ...[...good.slice(q ? 3 : 2), ...rest].sort(() => Math.random() - .5)]; } // v20.1: en az 2 (boss: 3) iyi özellik
    for (let i = 0; i < n && i < pool.length; i++) it.aff.push({ k: pool[i], v: rollAffix(pool[i], ilvl, rarity === 3 ? 1.15 : 1, q) });
    if (cls && KIT28[cls] && rarity >= 2 && (!bar || bar.some(k => KIT28[cls].includes(k))) && Math.random() < .6) { const I = affixPoolFor(slot, 1).filter(k => IZ_AFF[k]); if (I.length && it.aff.length) { const k = pick(I); it.aff[it.aff.length - 1] = { k, v: rollAffix(k, ilvl, rarity === 3 ? 1.15 : 1, q) }; } } // v29: takım becerisi kullanana iz özelliği
    if (rarity === 3) { const K = Object.keys(LEGENDS), own = cls ? K.filter(k => LEGENDS[k].cls === cls) : [], gen = K.filter(k => !LEGENDS[k].cls && !LEGENDS[k].bu && k !== 'goldpurse'); const r = Math.random(); const use = bar ? own.filter(k => bar.includes(LEGENDS[k].sk)) : []; it.leg = use.length && r < .78 ? pick(use) : own.length && r < .85 ? pick(own) : r < .98 || !cls ? pick(cls ? gen : K) : 'goldpurse'; } // v20.1: %80 kendi sınıfının beceri efsanevisi, başka sınıfın gücü asla // v15: efsanevi güç çoğunlukla sınıfına uygun
    if (rarity === 0) it.name = it.base;
    else if (rarity === 1) it.name = 'Büyülü ' + it.base;
    else if (rarity === 2) it.name = pick(RARE_A) + ' ' + pick(RARE_B);
    else { [it.name, it.ow] = legName(it.leg, it.slot); if (LEGENDS[it.leg].usta) it.name = LEGENDS[it.leg].n; }
  }
  if (['weapon', 'helm', 'chest', 'gloves', 'boots'].includes(it.slot)) { if (Math.random() < .22) it.luck = 1; if (it.slot === 'weapon' && Math.random() < .3) it.skill = 1; }
  const qm = [1, 1.1, 1.25, 1.45, 1.6][rarity];
  if (it.slot === 'weapon') { const b = (6 + ilvl * 2.4) * qm; it.dmg = [Math.round(b * .75), Math.round(b * 1.3)]; }
  else if (['helm', 'chest', 'gloves', 'boots'].includes(it.slot)) {
    const f = { helm: .8, chest: 1.4, gloves: .6, boots: .6 }[it.slot]; it.armor = Math.round((5 + ilvl * 1.8) * f * qm);
  }
  return it;
}
export function upMul(it) { return UP_MUL[Math.min(MAX_UP, it.up || 0)]; }
export function itemValue(it) { return Math.round((it.set ? 2.5 : 1) * 6 * it.ilvl * (1 + it.rarity * it.rarity) * (1 + (it.up || 0) * .3) * (it.exc ? 3 : 1) * (it.slot === 'wings' ? 20 : 1)); }
export function upgradeCost(it) { return Math.round(80 * it.ilvl * ((it.up || 0) + 1) * (1 + it.rarity)); }
export function gambleCost(lvl) { return 250 + lvl * 70; }
export function affixText(a, cls) { return (IZ_AFF[a.k] ? izMetin(a.k, cls) : AFFIXES[a.k].n).replaceAll('{v}', a.v); }

export function rollRarity(mf, tier = 0, boss = false) {
  const m = 1 + Math.min(mf, 200) / 100 * .5 + Math.min(tier, 12) * .08; // v10.3: tavanlı (eskiden MF+kabus ile boss %60 efsanevi düşürüyordu)
  const r = Math.random();
  if (r < .004 * m * (boss ? 6 : 1)) return 4;
  if (r < .02 * m * (boss ? 6 : 1)) return 3;
  if (r < .12 * m * (boss ? 2.5 : 1)) return 2;
  if (r < .42 * m) return 1;
  return 0;
}

// ---------- karakter istatistikleri ----------
export function computeStats(ch) {
  const C = CLASSES[ch.cls], R = RACES[ch.race];
  const s = {
    maxHp: C.hp + C.hpLvl * (ch.lvl - 1), maxRes: C.resMax, resRegen: C.resRegen, armor: C.armor + ch.lvl * 2,
    dmg: [6 + ch.lvl * 1.2, 10 + ch.lvl * 1.6], dmgPct: 0, crit: 5, critDmg: 50, atkSpd: C.atkSpd, moveSpeed: C.speed,
    lifeOnHit: 0, hpRegen: 1 + ch.lvl * .2, cdr: 0, goldFind: 0, magicFind: 0, lifeSteal: 0, allSkills: 0, eliteDmg: 0, legs: {},
  };
  let hpMul = 1, msPct = 0, asPct = 0;
  const rm = R.mods;
  if (rm.hpMul) hpMul += rm.hpMul; if (rm.crit) s.crit += rm.crit; if (rm.moveSpeed) msPct += rm.moveSpeed;
  if (rm.armor) s.armor += rm.armor; if (rm.goldFind) s.goldFind += rm.goldFind; if (rm.dmgPct) s.dmgPct += rm.dmgPct; if (rm.lifeSteal) s.lifeSteal += rm.lifeSteal;
  const para = ch.para || 0; s.dmgPct += para; s.maxHp += para * 6;
  // MU istatistikleri: Güç / Çeviklik / Dayanıklılık / Enerji
  const st = ch.st || C.st, prim = C.prim; s.st = st; s.absorb = 0; s.dmgRed = 0; s.refl = 0; s.dodge = 0; s.excRate = 0; s.lifeKill = 0; s.resKill = 0; let resPct = 0;
  s.maxHp += (st.vit - C.st.vit) * (C.hpLvl / 5 + 1.2); s.armor += (st.agi - C.st.agi) * .35; asPct += (st.agi - C.st.agi) * .06; s.maxRes += (st.ene - C.st.ene) * (prim === 'ene' ? .9 : .3);
  const pv = st[prim] - C.st[prim]; s.statDmg = pv * .32; s.dmgPct += pv * .12; if (prim !== 'str') s.dmgPct += (st.str - C.st.str) * .03;
  for (const sl of SLOTS) {
    const it = ch.eq && ch.eq[sl]; if (!it) continue; const um = upMul(it);
    if (sl === 'weapon') { const a = s.awake = awakeLv(it); if (a) { s.dmgPct += (AWAKE_DMG[a] - 1) * 100; if (a >= 2) s.critDmg += 10; if (a >= 4) asPct += 4; } }
    if (it.dmg) s.dmg = [it.dmg[0] * um + ch.lvl * .4 + (it.opt || 0) * 4, it.dmg[1] * um + ch.lvl * .6 + (it.opt || 0) * 4];
    if (it.armor) s.armor += it.armor * um + (it.opt || 0) * 4;
    if (it.slot === 'wings') { const W = WING_STAT[it.tier || 1]; s.dmgPct += W.dmg + (it.up || 0) * 2; s.absorb += W.abs + (it.up || 0); s.maxHp += W.hp + (it.opt || 0) * 25; }
    if (it.slot === 'pet') { const P = PETS[it.base]; if (P) { s.absorb += P.abs || 0; s.maxHp += P.hp || 0; s.dmgPct += P.dmg || 0; } }
    if (it.exc) for (const k of it.exc) { const v = EXC_INFO[k].v;
      if (k === 'excRate') s.excRate += v; else if (k === 'excDmgLvl') s.statDmg += ch.lvl / 20 * 4; else if (k === 'excDmgPct') s.dmgPct += v; else if (k === 'excAtk') asPct += v; else if (k === 'excLifeKill') s.lifeKill += v; else if (k === 'excResKill') s.resKill += v;
      else if (k === 'excHp') hpMul += v / 100; else if (k === 'excRes') resPct += v; else if (k === 'excRed') s.dmgRed += v; else if (k === 'excRefl') s.refl += v; else if (k === 'excDef') s.dodge += v; else if (k === 'excGold') s.goldFind += v; }
    for (const a of it.aff) {
      if (IZ_AFF[a.k]) { (s.iz ||= {})[a.k] = (s.iz[a.k] || 0) + a.v * (IZ_AFF[a.k].flat ? 1 : um); continue; }
      const v = a.v * um;
      if (a.k === 'hp') s.maxHp += v; else if (a.k === 'moveSpeed') msPct += v; else if (a.k === 'atkSpd') asPct += v; else s[a.k] += v;
    }
    if (it.luck) s.crit += 5; if (it.skill) s.dmgPct += 10;
    if (it.leg) { const L = LEGENDS[it.leg]; if (L && L.sk && !s.legs[it.leg]) (s.uy ||= {})[L.sk] = (s.uy[L.sk] || 0) + 1; s.legs[it.leg] = 1; if (L && L.pw) ((s.lp ||= {})[L.sk] ||= {})[L.pw] = 1; } // v25 beceri gücü
  }
  // set bonusları
  let armorPas = 0;
  const addB = b => { for (const [a, v] of Object.entries(b)) { if (a === 'hpPct') hpMul += v / 100; else if (a === 'asPct') asPct += v; else if (a === 'msPct') msPct += v; else if (a === 'armorPct') armorPas += v; else if (a === 'hp') s.maxHp += v; else s[a] += v; } };
  for (const sl of SLOTS) { const it = ch.eq && ch.eq[sl]; if (it && it.comp && COMPS[it.comp]) addB(COMPS[it.comp].b); }
  for (const k in (ch.dev || {})) if (DEVOTION[k]) addB(DEVOTION[k].b);
  { const F = fateOf(ch); if (Object.keys(F).length) { s.fate = F; for (const k in F) if (FATE_B[k]) addB(FATE_B[k]); } }
  if (ch.wx) addB(vilBonus(ch.wx, SIDEQ)); // v25 müttefik köyler
  if (ch.sc) addB(sceneBonus(ch.sc)); // v25 sahne seçimleri
  if (ch.pb && ch.pb.length) addB(paragonBonus(ch)); // v18 D4 Paragon tahtası + glifler
  for (const f of ['muhafiz', 'surgun']) { const n = Math.max(0, repRank(ch.wx && ch.wx.rep && ch.wx.rep[f]) - 3); if (n) addB(Object.fromEntries(Object.entries(FACTIONS[f].b).map(([a, v]) => [a, v * n]))); } // v14 fraksiyon itibarı
  for (const [k, n] of Object.entries(setCounts(ch.eq))) { const S = SETS[k]; if (!S) continue; for (const need of [2, 3, 5]) if (n >= need) for (const [a, v] of Object.entries(S.b[need])) {
    if (a === 'hpPct') hpMul += v / 100; else if (a === 'asPct') asPct += v; else if (a === 'msPct') msPct += v; else if (a === 'armorPct') armorPas += v; else s[a] += v; } }
  // pasif beceriler
  for (const k in (ch.skills || {})) { const sk = SKILLS[k], r = ch.skills[k]; if (!sk || sk.type !== 'passive' || !r) continue; for (const [a, v] of Object.entries(sk.pas)) {
    if (a === 'hpPct') hpMul += v * r / 100; else if (a === 'msPct') msPct += v * r; else if (a === 'asPct') asPct += v * r; else if (a === 'armorPct') armorPas += v * r; else s[a] += v * r; } }
  s.armor *= 1 + armorPas / 100;
  s.lg = {}; for (const k of (ch.lgs || [])) { const r = lgRank((ch.lg || {})[k] || 0); if (r && LGEMS[k]) s.lg[k] = r; }
  if (s.lg.berserk) s.dmgPct += 4 + s.lg.berserk * 2; if (s.lg.jade) msPct += 10;
  if (s.legs.vampfang) s.lifeSteal += 4; if (s.legs.goldpurse) s.goldFind += 100; if (s.legs.endless) s.cdr += 25;
  s.maxHp = Math.round(s.maxHp * hpMul); s.armor = Math.round(s.armor);
  s.moveSpeed = C.speed * (1 + msPct / 100); s.atkSpd = C.atkSpd * (1 + asPct / 100);
  s.cdr = Math.min(60, s.cdr); s.crit = Math.min(75, s.crit);
  s.dmg = [Math.round(s.dmg[0] + s.statDmg), Math.round(s.dmg[1] + s.statDmg)]; s.maxRes = Math.round(s.maxRes * (1 + resPct / 100)); s.absorb = Math.min(60, s.absorb); s.dodge = Math.min(40, s.dodge); s.dmgRed = Math.min(30, s.dmgRed) + ({ barb: 20, plague: 15, hunter: 12, sorc: 5, necro: 5, crusader: 18, monk: 8, bloodknight: 12, tempest: 8, druid: 10 }[ch.cls] || 0); /* D4 gibi: yakın dövüşçüler doğuştan dayanıklı */
  s.power = Math.round(((s.dmg[0] + s.dmg[1]) / 2) * (1 + s.dmgPct / 100) * (1 + s.crit / 100 * s.critDmg / 100) * s.atkSpd);
  return s;
}
export function dmgReduction(armor, lvl) { return armor / (armor + 40 + lvl * 25); }
// Canavar canı oyuncu hasarıyla birlikte büyür: sıradan canavar ≈3-5 vuruş, güçlü ≈6-10, elit ≈15+ (MU / Grim Dawn hissi)
export function monsterLevelScale(lvl) { const l = lvl - 1; return { hp: 1.6 * (1 + l * .25 + l * l * .012) * Math.min(1, .6 + l * .045), dmg: (1 + l * .2) * Math.min(1, .4 + l * .04) }; } // v10: ilk 15 seviyede yumuşak giriş

// Kırık Diyar (Grim Dawn: Shattered Realm / D3: Rift) — sonsuz seviye, süre, bekçi boss
export const RIFT_BOSSES = ['butcher', 'bonequeen', 'azgarath', 'frostking', 'mushking', 'ashdragon', 'warlord'];
export const RIFT_TIME = 600;
export const riftStoneCost = lvl => Math.round(1500 + lvl * lvl * 12);

// MU Online "Antik" set eşyaları — Grim Dawn set bonusları (2/3/5 parça)
export const SET_COLOR = '#3cdc8c';
export const SETS = {
  gorvan: { n: 'Gorvan\'ın Öfkesi', b: { 2: { dmgPct: 15 }, 3: { critDmg: 40, lifeSteal: 3 }, 5: { asPct: 25, dmgPct: 30 } } },
  ysolde: { n: 'Ysolde\'nin Laneti', b: { 2: { hpPct: 12 }, 3: { cdr: 15 }, 5: { allSkills: 1, dmgPct: 25 } } },
  azgar: { n: 'Azgarath\'ın Kor Zırhı', b: { 2: { armorPct: 25 }, 3: { absorb: 8 }, 5: { dmgRed: 10, hpPct: 25 } } },
  golge: { n: 'Gölge Avcısı', b: { 2: { crit: 5 }, 3: { critDmg: 50 }, 5: { msPct: 15, asPct: 15, dmgPct: 20 } } },
  ejder: { n: 'Kül Ejderinin Mirası', b: { 2: { dmgPct: 10, hpPct: 10 }, 3: { goldFind: 60, magicFind: 60 }, 5: { allSkills: 2, dmgPct: 35 } } },
};
export const SET_SLOTS = ['weapon', 'helm', 'chest', 'gloves', 'boots'];
const SET_STAT = { dmgPct: '+%{v} Hasar', critDmg: '+%{v} Kritik Hasarı', lifeSteal: '%{v} Can Çalma', asPct: '+%{v} Saldırı Hızı', hpPct: '+%{v} Can', cdr: '-%{v} Bekleme', allSkills: '+{v} Tüm Beceriler', armorPct: '+%{v} Zırh', absorb: '%{v} Hasar Emme', dmgRed: '%{v} Hasar Azaltma', crit: '+%{v} Kritik Şansı', msPct: '+%{v} Hareket Hızı', goldFind: '+%{v} Altın Bulma', magicFind: '+%{v} Büyü Bulma' };
export const setBonusText = b => Object.entries(b).map(([k, v]) => SET_STAT[k].replace('{v}', v)).join(', ');
export function genSet(ilvl, key, slot) {
  key = key || pick(Object.keys(SETS)); slot = slot || pick(SET_SLOTS);
  const it = genItem(ilvl, 3, slot); it.set = key; delete it.leg; it.name = SETS[key].n + ' ' + SLOT_NAME[slot];
  it.aff = it.aff.slice(0, 3); return it;
}
export function setCounts(eq) { const c = {}; for (const sl of SLOTS) { const it = eq && eq[sl]; if (it && it.set) c[it.set] = (c[it.set] || 0) + 1; } return c; }

// ---------- Görevler (MU Online / Grim Dawn tarzı hikâye zinciri + günlük av görevleri) ----------
// k: kill (bölgede n canavar) • type (belirli türler) • boss (belirli boss) • ds (Şeytan Meydanı'na katıl) • rift (Kırık Diyar'da n. seviyeyi bitir) • up (bir eşyayı +n yap) • set (Antik parça bul) • kabus (Kabus n zindan bossu)
export const QUESTS = [
  { t: 'Kervanı Koru', k: 'kill', zone: 'wilds', n: 15, lvl: 1, d: 'Küllü Ovalar\'da kervana saldıran 15 yaratığı öldür.', r: { xp: .6, gold: 400, jw: { bless: 1 } } },
  { t: 'Mahzendeki Koku', k: 'kill', zone: 'd1', n: 25, lvl: 2, d: 'Çürük Mahzen\'e in ve 25 ölüyü temizle.', r: { xp: .6, gold: 700, jw: { bless: 1 } } },
  { t: 'Kasabın Sonu', k: 'boss', mon: 'butcher', n: 1, lvl: 3, d: 'Mahzenin dibindeki Kasap Gorvan\'ı öldür.', r: { xp: .8, gold: 1200, jw: { soul: 1 } } },
  { t: 'Bataklık Vebası', k: 'kill', zone: 'd5', n: 30, lvl: 4, d: 'Çürümüş Bataklık\'ta vebayı yayan 30 yaratığı yok et.', r: { xp: .6, gold: 1500, jw: { bless: 2 } } },
  { t: 'Kahramanın İzi', k: 'event', n: 2, lvl: 4, d: 'Küllü Ovalar\'da 2 bölge olayını tamamla (Lanet, Goblin, Kahraman ya da Ritüel).', r: { xp: .6, gold: 2000, jw: { bless: 2 } } },
  { t: 'Mantar Kral', k: 'boss', mon: 'mushking', n: 1, lvl: 5, d: 'Bataklığın efendisi Çürük Mantar Kral\'ı yen.', r: { xp: .8, gold: 2500, jw: { soul: 1, life: 1 } } },
  { t: 'Kemik Avcısı', k: 'type', mons: ['skeleton', 'skelarcher', 'bonepriest'], n: 30, lvl: 6, d: 'Kemik Katakombu\'nda 30 iskelet kır.', r: { xp: .6, gold: 3000, jw: { bless: 2 } } },
  { t: 'Kemik Kraliçe', k: 'boss', mon: 'bonequeen', n: 1, lvl: 7, d: 'Katakombun kraliçesi Ysolde\'yi sonsuz uykusuna gönder.', r: { xp: .8, gold: 4500, jw: { soul: 2 } } },
  { t: 'Şeytan Meydanı', k: 'ds', n: 1, lvl: 8, d: 'Şeytan Meydanı etkinliğine katıl ve sonuna kadar dayan.', r: { xp: .7, gold: 6000, jw: { chaos: 2 } } },
  { t: 'Buzun Kalbi', k: 'kill', zone: 'd4', n: 40, lvl: 9, d: 'Donmuş Mağaralar\'da 40 buz yaratığını parçala.', r: { xp: .6, gold: 7000, jw: { bless: 3 } } },
  { t: 'Kayıp Mücevher', k: 'lgem', n: 1, lvl: 10, d: 'Bir Efsanevi Mücevher bul (bosslar, Diyar bekçileri, altın canavarlar, kahramanlar).', r: { xp: .6, gold: 8000, jw: { soul: 2 } } },
  { t: 'Buz Kralı', k: 'boss', mon: 'frostking', n: 1, lvl: 10, d: 'Buz Kralı Hrimvald\'ın tahtını devir.', r: { xp: .8, gold: 9000, jw: { soul: 2, life: 1 } } },
  { t: 'Kırık Diyar', k: 'rift', n: 3, lvl: 11, d: 'Yol Taşı\'ndan Kırık Diyar aç ve 3. seviyeyi bitir.', r: { xp: .8, gold: 10000, jw: { rift: 2, chaos: 2 } } },
  { t: 'Cehennem Kapısı', k: 'kill', zone: 'd3', n: 50, lvl: 12, d: 'Cehennem Kapısı\'ndan taşan 50 iblisi geri püskürt.', r: { xp: .6, gold: 12000, jw: { soul: 2 } } },
  { t: 'Dehşet Lordu', k: 'boss', mon: 'azgarath', n: 1, lvl: 13, d: 'Dehşet Lordu Azgarath\'ı alevlerine geri gönder.', r: { xp: .9, gold: 16000, jw: { creation: 1, soul: 2 } } },
  { t: 'Usta Demirci', k: 'up', n: 7, lvl: 13, d: 'Mücevherle ya da Demirci\'de bir eşyayı +7\'ye yükselt.', r: { xp: .5, gold: 8000, jw: { soul: 3 } } },
  { t: 'Ejder Kuluçkası', k: 'kill', zone: 'd6', n: 60, lvl: 15, d: 'Ejder Yuvası\'nda 60 ejder soylu yaratığı öldür.', r: { xp: .6, gold: 20000, jw: { bless: 4 } } },
  { t: 'Kül Ejderi', k: 'boss', mon: 'ashdragon', n: 1, lvl: 16, d: 'Kül Ejderi Vorthax\'ı yere indir.', r: { xp: 1, gold: 30000, jw: { creation: 2, life: 2 } } },
  { t: 'Antik Miras', k: 'set', n: 1, lvl: 16, d: 'Bir Antik set parçası bul (bosslardan ve Diyar Bekçisi\'nden düşer).', r: { xp: .6, gold: 25000, jw: { chaos: 4 } } },
  { t: 'Kabus Avcısı', k: 'kabus', n: 3, tier: 3, lvl: 18, d: 'Kabus 3 ya da üstü zindanlarda 3 boss yen.', r: { xp: .9, gold: 40000, jw: { soul: 4, creation: 1 } } },
  { t: 'Kül Kralı', k: 'boss', mon: 'ashking', n: 1, lvl: 20, d: 'Kül Tahtı\'nın son katında Kül Kralı Moragh\'ı yen ve masalı bitir.', r: { xp: 1.5, gold: 80000, jw: { creation: 3, chaos: 3 }, set: 1 } },
  { t: 'Diyar Yürüyüşçüsü', k: 'rift', n: 10, lvl: 22, d: 'Kırık Diyar\'da 10. seviyeyi bitir.', r: { xp: 1, gold: 60000, jw: { rift: 3, creation: 2 } } },
  { t: 'Efsanelerin Efsanesi', k: 'rift', n: 20, lvl: 30, d: 'Kırık Diyar\'da 20. seviyeyi bitir. Kervan seni asla unutmayacak.', r: { xp: 1.5, gold: 150000, jw: { creation: 5 }, set: 1 } },
];
// v10.6 hikâye: perde, anlatıcı, giriş (st) ve bitiş (en) metni — görev adına göre
export const STORY = {"Kervanı Koru": {"act": 1, "who": "Komutan Darius", "st": "Kül yağmuru üç gündür dinmedi. Kervanın son atları ovada can veriyor; yaratıklar kokumuzu aldı. Kılıcını çek, yabancı — bu kasaba bir gece daha ayakta kalmalı.", "en": "Ovadan dönen izcilerin yüzü bembeyaz. \"Yaratıklar bir yerden akıyor\" diyorlar, \"yerin altından.\""}, "Mahzendeki Koku": {"act": 1, "who": "Komutan Darius", "st": "Eski şaraphanenin mahzeninden çürük et kokusu yükseliyor. Ölüler yürüyor ve hepsi aynı yöne bakıyor: aşağıya.", "en": "Mahzenin duvarlarında kanla çizilmiş yedi mühür buldun. Biri kırık. Altına bir isim kazınmış: Gorvan."}, "Kasabın Sonu": {"act": 1, "who": "Kasaba Ozanı", "st": "Gorvan bir zamanlar kervanın aşçısıydı. Kıtlık yılında aç kalanları \"besledi\"… kimse ne yediğini sormadı. Şimdi mahzenin dibinde kancasını sallıyor.", "en": "Kasap düştü, ama ölmeden önce fısıldadı: \"Mühürler çözülüyor… Kül Kralı uyanıyor.\" Birinci Perde sona erdi."}, "Bataklık Vebası": {"act": 2, "who": "Bilge Yaşlı Kadın", "st": "İkinci Perde: Çürüyen Topraklar. Güneydeki bataklıktan kara bir veba yayılıyor. Ağaçlar konuşuyor, mantarlar nefes alıyor. Kaynağı bul.", "en": "Vebalı yaratıkların içinden ikinci mührün parçaları çıktı. Bataklık bir şeyi besliyor."}, "Kahramanın İzi": {"act": 2, "who": "Komutan Darius", "st": "Ovalarda garip şeyler oluyor: kültistler ritüel yapıyor, altın goblinler kaçışıyor, adı korkuyla anılan kahramanlar yol kesiyor. Kervan buna göz yumamaz.", "en": "Ova biraz olsun nefes aldı. Bir kahramanın cesedinde Mantar Kral'ın mührü vardı."}, "Mantar Kral": {"act": 2, "who": "Bilge Yaşlı Kadın", "st": "Mantar Kral bir zamanlar bataklığın şifacısıydı. Mührün gücü onu çürüttü; şimdi kendi sporlarıyla yeniden doğuyor. Mantarlarını patlamadan yok et.", "en": "Kral çürüyüp toprağa karıştı. İkinci mühür kapandı. İkinci Perde sona erdi."}, "Kemik Avcısı": {"act": 3, "who": "Kasaba Ozanı", "st": "Üçüncü Perde: Ölülerin Kraliçesi. Katakomblardaki iskeletler bir şarkı söylüyor — bir ninni. Ysolde çocuklarını çağırıyor.", "en": "Kırılan her kemikle ninni biraz daha sustu. Ama kraliçe hâlâ uyanık."}, "Kemik Kraliçe": {"act": 3, "who": "Kasaba Ozanı", "st": "Ysolde ölümsüzlük için kendi kanını mühre adadı. Yüzyıllardır kafesler içinde dostlarını bekliyor. Yalnız gitme — kafes ancak bir dostla kırılır.", "en": "Kraliçenin taşı soğudu. Üçüncü mühür kapandı. Üçüncü Perde sona erdi."}, "Şeytan Meydanı": {"act": 4, "who": "Komutan Darius", "st": "Dördüncü Perde: Buzun Sessizliği. Mühürler kapandıkça Kül Kralı öfkeleniyor; Şeytan Meydanı'nda ordusunu topluyor. Meydana in ve sonuna kadar dayan.", "en": "Meydandan sağ çıkanlar az. Sen onlardan birisin. Kuzeyden soğuk bir rüzgâr esiyor."}, "Buzun Kalbi": {"act": 4, "who": "Bilge Yaşlı Kadın", "st": "Donmuş Mağaralar'da buz yaratıkları mührü koruyor. Her biri Hrimvald'ın kalbinden bir parça taşıyor.", "en": "Buz parçaları erirken bir yüz belirdi: Hrimvald tahtında seni bekliyor."}, "Kayıp Mücevher": {"act": 4, "who": "Bilge Yaşlı Kadın", "st": "Eski kahramanlar güçlerini mücevherlere hapsetti: Anka, Kara Canavar, Uluyan Çağrı… Bir efsanevi mücevher bul; yolun bundan sonra çok daha karanlık.", "en": "Mücevher avucunda nabız gibi atıyor. Karakter panelinden onu tak."}, "Buz Kralı": {"act": 4, "who": "Kasaba Ozanı", "st": "Hrimvald kardeşini mühre kurban etti, karşılığında sonsuz kış aldı. Buz haçından kaçınmayı öğren, yoksa heykel olursun.", "en": "Buz Kralı çatladı. Dördüncü mühür kapandı. Dördüncü Perde sona erdi."}, "Kırık Diyar": {"act": 5, "who": "Yol Taşı Bekçisi", "st": "Beşinci Perde: Kapının Ötesi. Mühürler arasındaki boşluklar Kırık Diyar'a açılıyor. Her seviye seni Kül Kralı'nın rüyasına yaklaştırır.", "en": "Diyar'ın üçüncü katında bir kapı gördün. Üzerinde alevli bir el izi."}, "Cehennem Kapısı": {"act": 5, "who": "Komutan Darius", "st": "Cehennem Kapısı aralandı. İblisler kervanın kuzeyine sızıyor. Geri püskürt onları.", "en": "Kapı titriyor. Ardında biri gülüyor: Azgarath."}, "Dehşet Lordu": {"act": 5, "who": "Kasaba Ozanı", "st": "Azgarath kurbanlarını birbirine zincirler. Dostunla yakın dur; halkasında en güvenli yer onun yanıdır.", "en": "Dehşet Lordu alevlerine döndü. Beşinci mühür kapandı. Beşinci Perde sona erdi."}, "Usta Demirci": {"act": 6, "who": "Usta Demirci", "st": "Altıncı Perde: Ejderin Mirası. Ejderin pullarını delmek için sıradan çelik yetmez. Bir silahını ya da zırhını +7'ye çıkar.", "en": "Örsten kıvılcımlar yükseldi. Bu çelik ejder ateşine dayanır."}, "Ejder Kuluçkası": {"act": 6, "who": "Bilge Yaşlı Kadın", "st": "Ejder Yuvası'nda yumurtalar çatlıyor. Vorthax'ın soyu çoğalırsa gökyüzü kül olur.", "en": "Kuluçka sustu. Yalnızca büyük kanatların sesi kaldı."}, "Kül Ejderi": {"act": 6, "who": "Kasaba Ozanı", "st": "Vorthax, Kül Kralı'nın bineğiydi. Göğe yükseldiğinde gölgesinden kaç, yere indiğinde nefesinden.", "en": "Ejder yere çakıldı. Altıncı mühür kapandı; geriye tek bir mühür kaldı. Altıncı Perde sona erdi."}, "Antik Miras": {"act": 7, "who": "Usta Demirci", "st": "Yedinci Perde: Kül Kralı. Eski kahramanların antik setleri hâlâ bir yerlerde. Birini bul; son savaşta onların gücüne ihtiyacın olacak.", "en": "Antik zırhın soğuk metali tenine değdiğinde eski bir savaş narası duydun."}, "Kabus Avcısı": {"act": 7, "who": "Komutan Darius", "st": "Kül Kralı kâbuslarıyla dünyayı sınıyor. Kabus zindanlarında üç boss yen ki korku sende kalmasın.", "en": "Kâbuslar artık senden korkuyor."}, "Kül Kralı": {"act": 7, "who": "Komutan Darius", "st": "Altı mühür kapandı. Yedincisi Kül Tahtı'nda, Moragh'ın kendi kalbinde. Ateşin içinden geç ve kralı rüyasından uyandır. Taç alevlendiğinde yanına koş, uzak kalan yanar.", "en": "Kül Kralı Moragh düştü ve kül yağmuru ilk kez dindi. Kervan meydanda şarkı söylüyor: masalın kahramanı sensin. Ama Kırık Diyar'ın derinliklerinde hâlâ bir şey kıpırdıyor…"}, "Diyar Yürüyüşçüsü": {"act": 7, "who": "Yol Taşı Bekçisi", "st": "Yedinci mühür Kırık Diyar'ın derinliklerinde. Onuncu seviyeye in.", "en": "Onuncu seviyede bir taht gördün. Boş. Ama hâlâ sıcak."}, "Efsanelerin Efsanesi": {"act": 7, "who": "Kasaba Ozanı", "st": "Son mühür Diyar'ın yirminci seviyesinde. Orada Kül Kralı'nın rüyası sona erer. Kervan seni bekliyor, kahraman.", "en": "Masal burada biter — ya da yeniden başlar. Kervan adını şarkılarına kattı. Kırık Diyar her zaman daha derine iner."}};
// ---------- v14 açık dünya (Grim Dawn: keşif, fraksiyonlar, lore notları, seçimli yan görevler; Diablo IV: kamplar → dost karakol) ----------
export const REGIONS = [
  { n: 'Yanık Değirmen', pool: ['cultist', 'tribal', 'zombie'], chief: 'tribal', cn: 'Kül Rahibesi Isra', fac: 'tarikat' },
  { n: 'Kemik Tarlası', pool: ['skelarcher', 'skeleton', 'zombie', 'whirl', 'bonegolem'], chief: 'skelarcher', cn: 'Mezar Bekçisi Oswin', fac: null },
  { n: 'Leş Çukuru', pool: ['bee', 'spikyblob', 'dino', 'gravetroll'], chief: 'dino', cn: 'Kuluçka Annesi', fac: null },
  { n: 'Kurt Sırtı', pool: ['hound', 'monkroose', 'hound'], chief: 'monkroose', cn: 'Sürü Lideri Kara Yele', fac: null },
  { n: 'Kırık Kale', pool: ['orc', 'orc', 'cultist'], chief: 'orc', cn: 'Haydut Başı Draven', fac: 'tarikat' },
  { n: 'Kül Tapınağı', pool: ['cultist', 'tribal', 'minotaur'], chief: 'cultist', cn: 'Tarikat Kâhini Velkar', fac: 'tarikat' },
];
export const FACTIONS = {
  muhafiz: { n: 'Kül Muhafızları', c: '#e0b060', d: 'Son Kervan\'ı koruyan askerler. Dost oldukça can bonusu.', b: { hpPct: 2 } },
  surgun: { n: 'Sürgünler', c: '#80d0a0', d: 'Kasabadan kovulmuş kaçaklar ve kaçakçılar. Dost oldukça ganimet ve altın bulma.', b: { magicFind: 6, goldFind: 6 } },
  tarikat: { n: 'Kül Tarikatı', c: '#ff5040', d: 'Kül Kralı\'na tapan tarikat. Nefretleri büyüdükçe Nemesis\'i seni avlamaya yollar.', hostile: 1 },
};
export const REP_RANKS = [[-Infinity, 'Nefret'], [-1500, 'Düşman'], [-500, 'Soğuk'], [0, 'Kayıtsız'], [500, 'Dost'], [1500, 'Saygın'], [4000, 'Yüce'], [9000, 'Kahraman']];
export const repRank = v => { let r = 0; for (let i = 0; i < REP_RANKS.length; i++) if ((v || 0) >= REP_RANKS[i][0]) r = i; return r; }; // 3 = Kayıtsız
export const CULT_TYPES = ['cultist', 'tribal', 'ninja', 'bonepriest'];
export const NEMESIS = { type: 'cultist', nm: '☠ Nemesis: Tarikat Celladı Varuun', at: -1500 };
export const LORE = [
  { t: 'Değirmencinin Günlüğü', x: 'Üç gündür un yerine kül öğütüyoruz. Taşın altından sıcak bir nefes geliyor. Karım "kapat şu kapağı" diyor ama kapak artık kendiliğinden açılıyor.' },
  { t: 'Kömürleşmiş Dua', x: 'Ey Kül Kralı, yedi mührün efendisi… Bize ateşten bir taç ver, biz de sana kervanın kalbini verelim. — Tarikat ayin metni, yarısı yanık' },
  { t: 'Mezarcının Notu', x: 'Gömdüğüm ölüler sabah mezarlarının başında oturuyordu. Kızmadılar. Sadece kuzeye, Kül Tapınağı\'na bakıyorlardı.' },
  { t: 'Askerin Son Mektubu', x: 'Anne, Kemik Tarlası\'nda nöbetteyiz. Gece iskeletler bir ninni söylüyor. Komutan "kulaklarınızı tıkayın" dedi. Ben tıkayamadım.' },
  { t: 'Simyacının Defteri', x: 'Çukurdaki böceklerin kanı zehir değil, mühür mürekkebi. Biri onları yetiştiriyor. Kuluçka annesi… bir zamanlar insandı.' },
  { t: 'Avcının Uyarısı', x: 'Kurt Sırtı\'ndaki kurtların gözleri kor gibi yanıyor. Kül onların kanına karışmış. Kara Yele sürüyü artık güneye, kervana sürüyor.' },
  { t: 'Kaçağın İtirafı', x: 'Biz Sürgünler hırsızız, evet. Ama tarikata kimseyi satmadık. Muhafızlar bizi kapıdan kovdu; tarikat kapısını açtı. Seçimi biz yapmadık.' },
  { t: 'Kale Kumandanının Raporu', x: 'Kırık Kale düştü. Draven kapıyı içeriden açtı. Tarikatın altını onu satın aldı, ama Draven kimseye uzun süre sadık kalmaz.' },
  { t: 'Rahibin Yırtık Sayfası', x: 'Yedi mühür yedi günahı bağlar: açlık, gurur, keder, soğuk, öfke, kibir ve taç. Sonuncusu kralın kendi kalbidir.' },
  { t: 'Velkar\'ın Vaazı', x: 'Kervan düşecek, kül dinecek, kral uyanacak. Mühürleri kapatan kahraman, farkında olmadan kapıyı açan anahtardır.' },
  { t: 'Çocuk Çizimi', x: 'Bir kağıda kömürle çizilmiş: büyük bir taç, altında yanan bir kervan ve kılıç tutan küçük bir figür. Altında "babam gelecek" yazıyor.' },
  { t: 'Eski Kahramanın Yazıtı', x: 'Ben, Moragh\'ın mührünü ilk kapatan değil, sonuncuyu açan oldum. Sen benden sonra gelen: tacı yakma, kalbi kır.' },
  // v27 Gorvan'ın defteri: her sayfa hem hikâyesi hem dövüşteki bir açığı (tip: hamle)
  { t: "Kasabın Defteri: Kanca", x: "Kancam yine tahtaya saplandı. Sökmek yarım sabahımı aldı. Masanın arkasına saklanan çocuklar güldü. Ben de güldüm. O zaman hâlâ gülebiliyordum.", tip: 'kanca', b: 'Kanca gelirken bir masanın arkasına geç: masaya takılır, Gorvan açıkta kalır.' },
  { t: "Kasabın Defteri: Kış", x: "Kar yolu kapattı. Un bitti. Tuz bitti. Muhtar bana baktı, ben kilere baktım. Kilerde kervandan dokuz kişi yatıyordu. Soğuk onları benden önce almıştı. O akşam herkes iki kâse içti. Kimse sormadı.", tip: 'yemek', b: 'Yemeğe başlayınca durmadan vur: lokmasını bırakır, iyileşemez.' },
  { t: "Kasabın Defteri: Köz", x: "Artık doymuyorum. Tolm tabağımı almaya kalktı, kolunu kırdım. Közün başında beklersem açlık susuyor. Köz dönerken ortasında duran yanmaz. Onu da yazayım, belki bir gün biri okur. Belki biri beni durdurur.", tip: 'cark', b: 'Köz çarkında iki kolun arasında dön; yarı yolda yön değişir.' },
];
export const SIDEQ = [
  { id: 'deg', who: 'npc_side0', wn: 'Dul Değirmenci Hanna', r: 0, t: 'Değirmenin Laneti', st: 'Kocam tarikata katıldı ve değirmenimizi ayin yerine çevirdiler. Kampı dağıt… ama onu görürsen öldürme, lütfen.', obj: { k: 'camp' },
    a: { t: 'Kocasını kurtarıp getir', en: 'Hanna kocasına sarıldı. Muhafızlar ikisini de kasabaya aldı.', rep: { muhafiz: 300, tarikat: -150 }, rw: 'comp' },
    b: { t: 'Tarikatçıyı infaz et', en: 'Hanna sessizce ağladı ama değirmenin kapağını kendi elleriyle mühürledi.', rep: { muhafiz: 150, tarikat: -400 }, rw: 'item' } },
  { id: 'kem', who: 'npc_side1', wn: 'Mezarcı Ulric', r: 1, t: 'Huzursuz Ölüler', st: 'Kemik Tarlası\'nda ölüler ninni söylüyor. 30 tanesini yeniden toprağa göm, sonra ne yapacağımıza karar verelim.', obj: { k: 'kill', n: 30 },
    a: { t: 'Kemikleri kutsal ateşle yak', en: 'Ninni sustu. Muhafızlar sana minnettar.', rep: { muhafiz: 250 }, rw: 'gold' },
    b: { t: 'Kemikleri Sürgünlere sat', en: 'Sürgünler kemikleri mühür mürekkebi için iyi paraya aldı. Muhafızlar bunu duyunca kaşlarını çattı.', rep: { surgun: 350, muhafiz: -100 }, rw: 'comp' } },
  { id: 'les', who: 'npc_side2', wn: 'Simyacı Ferid', r: 2, t: 'Kuluçka Annesi', st: 'Çukurdaki yaratıkların annesi bir zamanlar köyümüzün ebesiydi. Kampını temizle; bana bezlerinden getir, belki bir panzehir yaparım.', obj: { k: 'camp' },
    a: { t: 'Bezleri Ferid\'e ver', en: 'Ferid panzehiri buldu. Köyde veba geriledi.', rep: { muhafiz: 200, surgun: 100 }, rw: 'comp' },
    b: { t: 'Bezleri kendin sakla (güç)', en: 'Bezlerden damıttığın öz damarlarında yanıyor. Ferid seni bir daha selamlamadı.', rep: { surgun: 150 }, rw: 'lgem' } },
  { id: 'kur', who: 'npc_side3', wn: 'Avcı Sela', r: 3, t: 'Kara Yele', st: 'Kara Yele sürüsünü kervana sürüyor. 25 kurt ve canavar avla; sürü dağılsın.', obj: { k: 'kill', n: 25 },
    a: { t: 'Postları Muhafızlara ver', en: 'Muhafızlar kışlık pelerin dikti. Nöbet yerleri artık daha sıcak.', rep: { muhafiz: 250 }, rw: 'item' },
    b: { t: 'Postları Sürgün pazarında sat', en: 'Sürgünler iyi bir fiyat verdi ve sana gizli yollarını gösterdi.', rep: { surgun: 300 }, rw: 'gold' } },
  { id: 'kal', who: 'npc_side4', wn: 'Sürgün Kaçakçı Mira', r: 4, t: 'Kırık Kale\'nin Hazinesi', st: 'Draven tarikatın altınıyla kaleyi aldı. Kampını dağıt. Altın bize kalırsa Sürgünler seni unutmaz… ama Muhafızlar da onu istiyor.', obj: { k: 'camp' },
    a: { t: 'Altını Sürgünlere ver', en: 'Mira sırıttı: "Kapımız sana hep açık." Muhafızlar bundan hoşlanmadı.', rep: { surgun: 500, muhafiz: -200 }, rw: 'gold' },
    b: { t: 'Altını Muhafızlara teslim et', en: 'Komutan Darius altını kervanın onarımına harcadı. Mira bir daha yüzüne bakmadı.', rep: { muhafiz: 450, surgun: -250 }, rw: 'item' } },
  { id: 'tap', who: 'npc_side5', wn: 'Pişman Tarikatçı Oren', r: 5, t: 'Kâhinin Sırrı', st: 'Velkar\'ın vaazlarına inandım, sonra kurbanları gördüm. Tapınaktaki kampı dağıt. Sonra beni ya Muhafızlara teslim et ya da Sürgünlerle kaçmama izin ver.', obj: { k: 'camp' },
    a: { t: 'Oren\'i Muhafızlara teslim et', en: 'Oren mahkemede tarikatın bütün sırlarını anlattı. Tarikat senin adını lanetle anıyor.', rep: { muhafiz: 400, tarikat: -600 }, rw: 'lgem' },
    b: { t: 'Oren\'i Sürgünlerle kaçır', en: 'Oren karanlıkta kayboldu. Bir hafta sonra Sürgün kampından sana bir hediye geldi.', rep: { surgun: 450, tarikat: -200 }, rw: 'comp' } },
];
SIDEQ.push(...SIDEQ25); SIDEQ.push(...chain25(SIDEQ)); // v25: 18 sahip + 42 zincir halkası = 60 yan görev
export const SIDE_ID = Object.fromEntries(SIDEQ.map((q, i) => [q.id, i])), sideRoot = i => { const q = SIDEQ[i]; return q ? SIDE_ID[q.root || q.id] : i; }, sideAt = (wx, i) => sideAt0(SIDEQ, wx, i);
export const ACTS = ['', 'Küllerin Gölgesi', 'Çürüyen Topraklar', 'Ölülerin Kraliçesi', 'Buzun Sessizliği', 'Kapının Ötesi', 'Ejderin Mirası', 'Kül Kralı'];
export const OLD_QUESTS = ["Kervanı Koru", "Mahzendeki Koku", "Kasabın Sonu", "Bataklık Vebası", "Mantar Kral", "Kemik Avcısı", "Kemik Kraliçe", "Şeytan Meydanı", "Buzun Kalbi", "Buz Kralı", "Kırık Diyar", "Cehennem Kapısı", "Dehşet Lordu", "Usta Demirci", "Ejder Kuluçkası", "Kül Ejderi", "Antik Miras", "Kabus Avcısı", "Diyar Yürüyüşçüsü", "Efsanelerin Efsanesi"]; // v10.6 öncesi sıra (kayıt göçü)
export const QUEST_GIVER = 'Komutan Darius';
// günlük av görevleri (her gün yenilenir, 3 tane): oyuncu seviyesine uygun bölgeden
const BOUNTY_Z = [['wilds', 1], ['d1', 1], ['d5', 3], ['d2', 5], ['d4', 8], ['d3', 10], ['d6', 14]];
export function genBounties(lvl, seed) {
  let s = seed >>> 0; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const zs = BOUNTY_Z.filter(z => lvl >= z[1]), out = [];
  for (let i = 0; i < 3; i++) { const [zone] = zs[Math.floor(rnd() * zs.length)], n = 40 + Math.floor(rnd() * 5) * 10; out.push({ k: 'kill', zone, n, p: 0, done: 0, got: 0 }); }
  return out;
}
export const questReward = (q, lvl) => ({ xp: Math.round(xpFor(lvl) * q.r.xp * (1 + Math.max(0, q.lvl - lvl) * .3)), /* v14: geride kalan hikâyeyle yetişir */ gold: Math.round(q.r.gold * (1 + Math.max(0, lvl - q.lvl) * .08)), jw: q.r.jw || {}, set: q.r.set });
export const bountyReward = (b, lvl) => ({ xp: Math.round(xpFor(lvl) * .3), gold: Math.round(b.n * (30 + lvl * 6)), jw: { bless: 1, chaos: 1, ...(b.n >= 70 ? { soul: 1 } : {}) } });

/** Beceri ikonu (game-icons.net, CC BY 3.0, Diablo tarzı çerçeve ve parıltı ile işlendi) */
export function skIcon(k, cls = 'ski') { const b = SKILLS[k]?.type === 'buff' && SKILLS[k].buff, n = !b ? '' : b.armorPct >= 40 || b.undying ? 'savunma' : b.dmgPct || b.atkSpd ? 'guc' : b.lifeSteal ? 'can' : 'hiz'; /* V30: güçlendirmenin köşesinde işlevi */ return `<img class="${cls}" src="assets/skillicons/${k}.webp" alt="" draggable="false">${n ? `<s class="isl ${n}"></s>` : ''}`; }

/** Beceri ağacı kümeleri (Diablo 4 düzeni, sadeleştirilmiş) */
export const SKILL_TIERS = [
  { n: 'Temel', lv: 1, d: 'Kaynak üreten temel saldırılar' }, { n: 'Çekirdek', lv: 3, d: 'Kaynak harcayan ana hasar becerileri' },
  { n: 'Savunma ve Hareket', lv: 8, d: 'Kaçış, kalkan, can' }, { n: 'Ustalık', lv: 15, d: 'Güçlü bekleme süreli beceriler' },
  { n: 'Nihai', lv: 25, d: 'Tek bir büyük beceri (uzun bekleme)' }, { n: 'Anahtar Pasif', lv: 35, d: 'Yalnızca BİRİNİ seçebilirsin' },
];
export const TIER_OF = {}; for (const C of Object.values(CLASSES)) C.tree.forEach(k => { const lv = SKILLS[k].unlock; TIER_OF[k] = SKILL_TIERS.findLastIndex(t => t.lv <= lv); });
/** v26 açılış akışı: kademenin becerileri tek seviyede yığılmaz, sonraki kademeye kadar yayılır (neredeyse her seviyede yeni bir şey). Çubuktaki ana beceriler önde; anahtar pasifler bir seçimdir, birlikte açılır */
const spread = new Set(); /* iki sınıfın ortak becerisi (Zincir Şimşek) ilk sınıfın düzeninde kalır */
for (const [c, C] of Object.entries(CLASSES)) { const bar = barOf(null, c); SKILL_TIERS.forEach((t, i) => { if (!i || !SKILL_TIERS[i + 1]) return; const L = C.tree.filter(k => TIER_OF[k] === i).sort((a, b) => (bar.includes(b) ? 1 : 0) - (bar.includes(a) ? 1 : 0)), W = i === 4 ? 6 : i === 3 ? 17 : SKILL_TIERS[i + 1].lv - t.lv;
  const cnt = {}; for (const k of L) if (spread.has(k)) cnt[SKILLS[k].unlock] = (cnt[SKILLS[k].unlock] || 0) + 1; const U = L.filter(k => !spread.has(k)); U.forEach((k, n) => { let v = t.lv + Math.floor(n * W / U.length); for (let q = 0; (cnt[v] || 0) >= 3 && q < W; q++) v = v + 1 < t.lv + W ? v + 1 : t.lv; cnt[v] = (cnt[v] || 0) + 1; spread.add(k); SKILLS[k].unlock = v; }); }); }
import { buildForms, hideIn } from './forms27.js'; export { FORMS, SEALS, ROLE27, FORM_RANK, SEAL_LV, FBAL } from './forms27.js';
{ const F = buildForms(SKILLS), C = {}; for (const k in F) C[k] = SKCLS[F[k].base]; hideIn(SKILLS, F); hideIn(SKCLS, C); } // v27 dönüşümler
export const MOD_RANK = 3;
/** Güçlendirmeler (Diablo 4 "skill upgrade" / Grim Dawn "modifier"): 3. sıradan sonra iki seçenekten biri, kasabada ücretsiz değişir */
export function skillMods(k) { const b = skillMods0(k), sk = SKILLS[k]; if (!b.length || !sk.dmg) return b;
  const els = (CLS_EL[SKCLS[k]] || ['fire', 'cold']).filter(e => e !== sk.el).slice(0, 2);
  return [...b, ...els.map(e => ({ n: EL_NAME[e] + ' Rünü', d: `Element ${EL_NAME[e]} olur (kombo için), +%10 hasar`, fx: { el: e, dmg: 1.1, color: EL_COL[e] } }))]; }
function skillMods0(k) {
  const sk = SKILLS[k]; if (!sk || sk.type === 'passive') return [];
  if (sk.ult) return [{ n: 'Uzun Kıyamet', d: '+%40 süre ve alan', fx: { dur: 1.4, bdur: 1.4, radius: 1.2 } }, { n: 'Erken Dönüş', d: '-%30 bekleme', fx: { cd: .7 } }];
  if (sk.basic && !sk.cost && !sk.cd) return [{ n: 'Hırs', d: '+%60 kaynak üretimi', fx: { gen: 1.6 } }, { n: 'Keskin', d: '+%30 hasar', fx: { dmg: 1.3 } }];
  if (MODS27[sk.type]) return MODS27[sk.type];
  switch (sk.type) {
    case 'melee': return [{ n: 'Geniş Savuruş', d: '+%40 menzil ve açı', fx: { range: 1.25, arc: 1.4 } }, { n: 'Ezici', d: '+%35 hasar, 0.5 sn sersemletme', fx: { dmg: 1.35, stun: .5 } }];
    case 'proj': return [{ n: 'Çoğalma', d: '+2 mermi (mermi başına -%35 hasar)', fx: { count: 2, dmg: .65 } }, { n: 'Yoğun', d: '+%45 hasar, daha büyük', fx: { dmg: 1.45, size: 1.3 } }];
    case 'nova': return [{ n: 'Genişleme', d: '+%40 alan', fx: { radius: 1.4 } }, { n: 'Yoğunlaşma', d: '+%50 hasar, -%20 alan', fx: { dmg: 1.5, radius: .8 } }];
    case 'ground': case 'trap': return [{ n: 'Geniş Etki', d: '+%40 alan', fx: { radius: 1.4 } }, { n: 'Yıkım', d: '+%50 hasar, +%25 bekleme', fx: { dmg: 1.5, cd: 1.25 } }];
    case 'cloud': return [{ n: 'Kalıcı', d: '+%50 süre', fx: { dur: 1.5 } }, { n: 'Yayılma', d: '+%35 alan', fx: { radius: 1.35 } }];
    case 'summon': return [{ n: 'Lejyon', d: '+2 iskelet', fx: { count: 2 } }, { n: 'Ölüm Ustası', d: '+%50 hasar ve süre', fx: { dmg: 1.5, dur: 1.5 } }];
    case 'buff': return [{ n: 'Uzun Soluk', d: '+%50 süre', fx: { bdur: 1.5 } }, { n: 'Çabuk Dönüş', d: '-%35 bekleme', fx: { cd: .65 } }];
    case 'chain': return [{ n: 'Uzun Zincir', d: '+3 sıçrama', fx: { jumps: 3 } }, { n: 'Yoğun Akım', d: '+%40 hasar', fx: { dmg: 1.4 } }];
    case 'beam': return [{ n: 'Uzak Erim', d: '+%40 uzunluk', fx: { range: 1.4 } }, { n: 'Kalın Işın', d: '+%35 hasar, +%50 genişlik', fx: { dmg: 1.35, width: 1.5 } }];
    case 'cone': return [{ n: 'Geniş Koni', d: '+%30 menzil ve açı', fx: { range: 1.3, arc: 1.3 } }, { n: 'Kavurucu', d: '+%40 hasar', fx: { dmg: 1.4 } }];
    case 'orbit': return [{ n: 'Kalabalık Yörünge', d: '+2 küre, +%20 yarıçap', fx: { count: 2, radius: 1.2 } }, { n: 'Uzun Dönüş', d: '+%50 süre', fx: { dur: 1.5 } }];
    case 'turret': case 'totem': return [{ n: 'İkiz', d: '+1 adet', fx: { count: 1 } }, { n: 'Dayanıklı', d: '+%40 hasar ve süre', fx: { dmg: 1.4, dur: 1.4 } }];
    case 'wall': return [{ n: 'Uzun Sur', d: '+2 parça', fx: { count: 2 } }, { n: 'Kalıcı', d: '+%50 süre', fx: { dur: 1.5 } }];
    case 'mark': return [{ n: 'Geniş Lanet', d: '+%40 alan', fx: { radius: 1.4 } }, { n: 'Sık Lanet', d: '-%35 bekleme', fx: { cd: .65 } }];
    case 'barrage': return [{ n: 'Sağanak', d: '+4 darbe', fx: { count: 4 } }, { n: 'Ağır Darbeler', d: '+%30 hasar ve alan', fx: { dmg: 1.3, radius: 1.3 } }];
    case 'rush': return [{ n: 'Zincirleme Akın', d: '+2 hedef', fx: { count: 2 } }, { n: 'Ölümcül Akın', d: '+%40 hasar', fx: { dmg: 1.4 } }];
    default: return [{ n: 'Çevik', d: '-%35 bekleme', fx: { cd: .65 } }, { n: 'Atılım', d: 'Sonrasında 3 sn +%35 hız ve +%20 hasar', fx: { addBuff: { dur: 3, moveSpeed: 35, dmgPct: 20 } } }];
  }
}
/** güçlendirmeyi beceriye uygula (kopya döner) */
export function modSkill(sk, fx) {
  const o = { ...sk }, m = (k, f) => { if (o[k] != null && fx[f] != null) o[k] *= fx[f]; };
  m('dmg', 'dmg'); m('radius', 'radius'); m('range', 'range'); m('arc', 'arc'); m('cd', 'cd'); m('size', 'size'); m('dur', 'dur'); m('gen', 'gen');
  m('width', 'width'); m('cost', 'cost'); if (o.cost) o.cost = Math.round(o.cost); if (fx.jumps) o.jumps = (sk.jumps || 3) + fx.jumps;
  if (fx.count) o.count = (sk.count || 1) + fx.count; if (fx.stun) o.stun = (sk.stun || 0) + fx.stun;
  for (const k of ['hold', 'win', 'echo', 'share', 'back']) if (fx[k] && sk[k]) o[k] = sk[k] * fx[k]; for (const k of ['max', 'n']) if (fx[k] && sk[k]) o[k] = sk[k] + fx[k]; // v27
  if (fx.bdur && sk.buff) o.buff = { ...sk.buff, dur: sk.buff.dur * fx.bdur };
  if (fx.addBuff) o.buff = { ...(sk.buff || {}), ...fx.addBuff };
  if (fx.el) { o.el = fx.el; o.color = fx.color; }
  return o;
}
Object.assign(LEGENDS, usta28(KIT28), legends25(CLASSES, SKILLS)); // v25: beceri başına 3 güç
// v25 yeni canavarlar bölge havuzlarına eklenir
Object.assign(MONSTERS, MON25); Object.assign(MON_FAM, FAM25); Object.assign(BARKS, BARK25); for (const z in POOL25) ZONES[z].pool.push(...POOL25[z]); REG25.forEach((l, i) => REGIONS[i].pool.push(...l));
