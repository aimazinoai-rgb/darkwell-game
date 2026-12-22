// v25 eşya işlevi: uyanan silahlar (öldürdükçe gelişir) ve yalnız kendi bossundan düşen eşsizler
export const AWAKE = [0, 60, 250, 800, 2200, 6000]; // silahın aldığı can → uyanış 0-5
export const AWAKE_N = ['Uykuda', 'Kıpırtı', 'Nabız', 'Bakış', 'Fısıltı', 'Uyanık'];
export const AWAKE_D = ['', '+%4 silah hasarı', '+%8 silah hasarı, +%10 kritik hasarı', 'Her 25 vuruşta kor patlaması (%220)', '+%14 silah hasarı, +%4 saldırı hızı', 'Patlama her 12 vuruşta; öldürmede %8 olasılıkla ruh hasadı (%400)'];
export const awakeLv = it => { if (!it || it.slot !== 'weapon' || it.rarity < 3) return 0; let i = 0; while (i < 5 && (it.k || 0) >= AWAKE[i + 1]) i++; return i; };
export const AWAKE_DMG = [1, 1.04, 1.08, 1.08, 1.14, 1.14];
export const BOSS_UNIQ = {
  butcher: { name: 'Gorvan’ın Kancası', slot: 'weapon', aff: { dmgPct: 1, lifeSteal: 1, critDmg: 1 }, leg: 'bu_hook' },
  mushking: { name: 'Çürüyen Taç', slot: 'helm', aff: { hp: 1, hpRegen: 1, cdr: 1 }, leg: 'bu_rot' },
  bonequeen: { name: 'Ysolde’nin Ninnisi', slot: 'amulet', aff: { allSkills: 1, crit: 1, cdr: 1 }, leg: 'bu_lull' },
  frostking: { name: 'Kapanmayan Kapı', slot: 'chest', aff: { armor: 1, hp: 1, hpRegen: 1 }, leg: 'bu_gate' },
  azgarath: { name: 'Son Emir', slot: 'weapon', aff: { dmgPct: 1, atkSpd: 1, crit: 1 }, leg: 'bu_order' },
  ashdragon: { name: 'Vorthax’ın Pençesi', slot: 'gloves', aff: { critDmg: 1, crit: 1, atkSpd: 1 }, leg: 'bu_wyrm' },
  ashking: { name: 'Altı Günahın Tacı', slot: 'helm', aff: { allSkills: 2, dmgPct: 1, hp: 1 }, leg: 'bu_sins' },
  raidboss: { name: 'Malgor’un Halkası', slot: 'ring', aff: { lifeSteal: 1, critDmg: 1, dmgPct: 1 }, leg: 'bu_well' },
  warlord: { name: 'Bitmeyen Nöbet', slot: 'boots', aff: { armor: 1, hp: 1, moveSpeed: 1 }, leg: 'bu_watch' },
};
export const BU_LEGENDS = {
  bu_hook: { n: 'Kanca', d: 'Vuruşların %12 olasılıkla 7 m içindeki düşmanları hedefe çeker ve %150 hasar verir.', bu: 1 },
  bu_rot: { n: 'Çürük', d: 'Öldürdüklerin %25 olasılıkla 4 sn süren zehir bulutu bırakır.', bu: 1 },
  bu_lull: { n: 'Ninni', d: 'Her 9. öldürmede üç kemik ruhu en yakın düşmanlara saplanır (%300).', bu: 1 },
  bu_gate: { n: 'Kapı', d: 'Darbe alınca (6 sn’de bir) buz patlaması: %200 hasar, 2 sn sersemletme.', bu: 1 },
  bu_order: { n: 'Emir', d: 'Her öldürme 5 sn +%3 hasar verir, 12 kez birikir. Birikim canın %35 altındayken iki katı.', bu: 1 },
  bu_wyrm: { n: 'Ejder Kanı', d: 'Kritik vuruşların %20 olasılıkla yeri 3 sn yakar.', bu: 1 },
  bu_sins: { n: 'Altı Günah', d: 'Savaşta her 5 sn’de sıradaki günah uyanır: hasar, kritik, hız, can çalma, zırh, kaynak.', bu: 1 },
  bu_well: { n: 'Kuyu', d: 'Elit öldürünce canın %30’u dolar, 6 sn +%8 can çalma.', bu: 1 },
  bu_watch: { n: 'Nöbet', d: 'Yarım saniye kıpırdamazsan aldığın hasar %25 azalır.', bu: 1 },
};
