// v19 11. sınıf: Simyacı (MU Online S20 "Alchemist" fikri; mekanikler kendi motorumuzla) — şişe fırlatır, asit/ateş/şimşek iksirleri,
// homunkülüs ve golem yaratır, Felsefe Taşı ile dönüştürür. Ana stat Zeka, kaynak "Öz" (iksir kaynatırken dolar: her beceri vuruşu öz üretir).
const P = (name, unlock, pas, desc, gi) => ({ name, icon: '✦', type: 'passive', unlock, pas, desc, gi });
const K = (name, pas, desc, gi) => ({ name, icon: '✦', type: 'passive', key: 1, unlock: 35, pas, desc: 'ANAHTAR: ' + desc, gi });
export const SK19 = {
  // temel (kaynak üretir)
  al_vial: { basic: 1, name: 'Asit Şişesi', icon: '🧪', type: 'proj', speed: 20, dmg: .9, gen: 6, unlock: 1, color: 0x9ae030, snd: 'arrow', size: .35, radius: 1.4, poison: { dur: 2, pct: .2 }, el: 'poison', desc: 'Çarpınca patlayan asit şişesi.', gi: 'potion-ball' },
  al_spark: { basic: 1, name: 'Kıvılcım Tozu', type: 'barrage', range: 10, radius: 1.8, count: 3, dur: .3, hitR: 1.4, dmg: 1.25, gen: 7, el: 'fire', unlock: 1, color: 0xff9030, snd: 'fireball', desc: 'Hedefe 3 yanıcı toz serper.', gi: 'powder' },
  al_flask: { basic: 1, name: 'Şimşek Kabı', type: 'chain', range: 12, jumps: 3, dmg: 1.2, gen: 6, el: 'lightning', unlock: 1, color: 0x9ad0ff, snd: 'bolt', desc: '3 düşmana sekiz şimşek.', gi: 'electrical-crescent' },
  // aktifler
  al_acid: { name: 'Asit Gölü', type: 'cloud', range: 12, radius: 4.5, dmg: 1.1, dur: 6, tick: .5, cost: 20, cd: 6, unlock: 3, el: 'poison', color: 0x8ad020, snd: 'poison', slow: { pct: 35, dur: 1 }, desc: 'Yerde yakıcı asit gölü (6 sn).', gi: 'acid-blob' },
  al_bomb: { name: 'Patlayıcı İksir', type: 'ground', range: 11, radius: 4.2, dmg: 4.4, delay: .5, cost: 22, cd: 4, unlock: 3, el: 'fire', color: 0xff6020, snd: 'fireball', stun: .4, desc: 'Gecikmeli büyük patlama.', gi: 'fizzing-flask' },
  al_stream: { name: 'Aşındırıcı Akış', type: 'beam', range: 12, width: 1, ticks: 5, dmg: 5.8, el: 'poison', cost: 26, cd: 9, unlock: 3, color: 0xb0ff40, snd: 'poison', desc: 'Kanallı asit akışı.', gi: 'chemical-drop' },
  al_frost: { name: 'Buz Esansı', type: 'nova', radius: 5, dmg: 3.2, cost: 22, cd: 7, unlock: 3, el: 'cold', color: 0x9ae0ff, snd: 'frost', slow: { pct: 50, dur: 2 }, desc: 'Etrafı donduran esans patlaması.', gi: 'ice-spell-cast' },
  al_mark: { name: 'Katalizör', type: 'mark', range: 12, radius: 4.5, mark: { dur: 6, pct: 22 }, dmg: .4, el: 'fire', cost: 15, cd: 6, unlock: 3, color: 0xffc040, snd: 'pestilence', desc: 'İşaretlenenler +%22 hasar alır.', gi: 'targeting' },
  al_smoke: { ch: 2, name: 'Duman Adımı', type: 'blink', range: 9, cd: 6, unlock: 8, color: 0xa0a0a0, snd: 'teleport', desc: 'Duman bulutunda ışınlanır.', gi: 'smoke-bomb' },
  al_homun: { name: 'Homunkülüs', type: 'turret', ally: 'imp', anm: 'Homunkülüs', range: 9, shots: 2, rate: 1, dur: 14, dmg: .6, speed: 18, el: 'fire', cd: 16, unlock: 8, color: 0xff7040, snd: 'summon', desc: '14 sn ateş tüküren homunkülüs.', gi: 'imp' },
  al_elixir: { name: 'Güç İksiri', type: 'buff', cd: 22, unlock: 8, color: 0xff4060, snd: 'warcry', buff: { dur: 10, dmgPct: 25, atkSpd: 15 }, desc: '10 sn +%25 hasar, +%15 saldırı hızı.', gi: 'drinking' },
  al_vials: { name: 'Dönen Şişeler', type: 'orbit', radius: 2.2, count: 4, dur: 6, tick: .4, dmg: .65, el: 'fire', cost: 22, cd: 9, unlock: 8, color: 0xffa040, snd: 'fireball', desc: 'Etrafında dönen 4 yanıcı şişe.', gi: 'round-bottom-flask' },
  al_firewall: { name: 'Ateş Seddi', type: 'wall', range: 11, count: 5, radius: 1.3, dur: 5, tick: .5, dmg: .6, el: 'fire', cost: 22, cd: 8, unlock: 8, color: 0xff5010, snd: 'fireball', desc: 'Ateşten sed çeker.', gi: 'fire-wave' },
  al_golem: { name: 'Simya Golemi', type: 'summon', ally: 'golem', anm: 'Simya Golemi', asz: 1.1, count: 1, dur: 25, dmg: 5.6, cost: 35, cd: 24, unlock: 15, color: 0xc0a060, snd: 'roar', desc: 'Kurşundan dev golem (25 sn).', gi: 'rock-golem' },
  al_breath: { name: 'Ejder Nefesi', type: 'cone', range: 7, arc: 1.4, dmg: 3.6, el: 'fire', cost: 24, cd: 6, unlock: 15, color: 0xff6020, snd: 'fireball', burn: { dur: 3, pct: .3 }, desc: 'Yanıcı sıvıyla alev püskürtür.', gi: 'fire-breath' },
  al_rain: { name: 'Şişe Yağmuru', type: 'barrage', range: 12, radius: 2.4, count: 8, dur: 1.2, hitR: 1.8, dmg: 2.6, el: 'poison', cost: 30, cd: 11, unlock: 15, color: 0x9ae030, snd: 'arrow', desc: 'Bölgeye 8 asit şişesi yağdırır.', gi: 'falling-ovoid' },
  al_quick: { name: 'Cıva Koşusu', type: 'rush', range: 10, count: 5, dmg: 5.4, cost: 28, cd: 12, unlock: 15, color: 0xd0d0e0, snd: 'dash', desc: 'Cıva gibi akıp 5 düşmanı keser.', gi: 'mercury' },
  al_storm: { name: 'Tuz Fırtınası', type: 'nova', radius: 6, pulses: 3, pulseT: .5, dmg: 6.6, cost: 34, cd: 13, unlock: 15, color: 0xf0f0e0, snd: 'quake', desc: '3 kez kristal tuz patlar.', gi: 'crystal-cluster' },
  al_transmute: { name: 'Dönüşüm', type: 'proj', speed: 14, life: 1.6, size: .8, pierce: 99, dmg: 3, cost: 24, cd: 5, unlock: 15, color: 0xffd040, snd: 'fireball', stun: .3, desc: 'Yolundakileri altına çeviren delici küre.', gi: 'gold-bar' },
  al_brew: { name: 'Kaynayan Kazan', type: 'totem', ally: 'blobwizard', anm: 'Kazan', range: 8, radius: 6, rate: 1, dur: 15, dmg: .7, heal: .03, cd: 20, unlock: 25, color: 0x70c050, snd: 'summon', desc: '15 sn yakını iyileştiren, düşmanı yakan kazan.', gi: 'cauldron' },
  al_ult: { name: 'Felsefe Taşı', type: 'cloud', range: 14, radius: 7, dmg: 2.4, dur: 6, tick: .5, cost: 40, cd: 45, unlock: 25, ult: 1, el: 'fire', color: 0xff3040, snd: 'quake', desc: 'NİHAİ: kızıl taş alanı dönüştürüp yakar.', gi: 'crystal-ball' },
  al_venom: { name: 'Zehir Yelpazesi', type: 'proj', speed: 18, dmg: 1.6, count: 5, spread: .9, cost: 18, cd: 3, unlock: 8, el: 'poison', color: 0x80e020, snd: 'arrow', size: .3, poison: { dur: 3, pct: .3 }, desc: 'Yelpaze gibi 5 zehirli şişe.', gi: 'poison-bottle' },
  al_ward: { name: 'Kurşun Kalkan', type: 'buff', cd: 20, unlock: 15, color: 0xa0a0b0, snd: 'shroud', buff: { dur: 8, armorPct: 80 }, desc: '8 sn +%80 zırh.', gi: 'shield-reflect' },
  al_rift: { name: 'Uçucu Yarık', type: 'ground', vis: 'grasp', range: 12, radius: 3.5, delay: .4, dmg: 1.6, stun: 1.4, cd: 10, unlock: 15, el: 'poison', color: 0x9ae040, snd: 'summon', desc: 'Yerden fışkıran gaz düşmanları sersemletir.', gi: 'gas-mask' },
  // pasifler (sıra başına)
  p_al1: P('Saf Öz', 3, { dmgPct: 5 }, 'Sıra başına +%5 hasar.', 'distillery'),
  p_al2: P('Damıtma', 3, { resRegen: 1.5 }, 'Sıra başına +1,5 Öz yenilenmesi.', 'drop'),
  p_al3: P('Panzehir', 3, { hpPct: 4 }, 'Sıra başına +%4 can.', 'heart-bottle'),
  p_al4: P('Kurşun Deri', 8, { armorPct: 6 }, 'Sıra başına +%6 zırh.', 'metal-plate'),
  p_al5: P('Hızlı Karışım', 8, { asPct: 3 }, 'Sıra başına +%3 saldırı hızı.', 'stopwatch'),
  p_al6: P('Uçucu Bileşik', 8, { critDmg: 8 }, 'Sıra başına +%8 kritik hasarı.', 'explosion-rays'),
  p_al7: P('Kristal Göz', 15, { crit: 1.5 }, 'Sıra başına +%1,5 kritik şansı.', 'crystal-eye'),
  p_al8: P('Altın Formül', 15, { goldFind: 6 }, 'Sıra başına +%6 altın bulma.', 'two-coins'),
  p_al9: P('Hayat İksiri', 15, { hpRegen: 2 }, 'Sıra başına +2 can yenilenmesi.', 'health-potion'),
  p_al10: P('Usta Simyacı', 25, { dmgPct: 4 }, 'Sıra başına +%4 hasar.', 'scroll-quill'),
  p_al11: P('Erimiş Metal', 25, { armorPct: 4, hpPct: 2 }, 'Sıra başına +%4 zırh, +%2 can.', 'molten-metal'),
  p_al12: P('Gizli Tarif', 25, { cdr: 2 }, 'Sıra başına %2 bekleme azalması.', 'book-cover'),
  k_al1: K('Büyük Eser', { dmgPct: 25, hpPct: -10 }, '+%25 hasar, -%10 can.', 'sun'),
  k_al2: K('Ölümsüzlük İksiri', { hpPct: 30, hpRegen: 10 }, '+%30 can, +10 can yenilenmesi.', 'magic-potion'),
  k_al3: K('Evrensel Çözücü', { asPct: 15, cdr: 10 }, '+%15 saldırı hızı, %10 bekleme azalması.', 'bubbling-flask'),
};
export const ALCH_TREE = Object.keys(SK19);
export const ALCH_CLASS = { tree: ALCH_TREE, st: { str: 16, agi: 20, vit: 20, ene: 30 }, prim: 'ene', name: 'Simyacı', res: 'Öz', resColor: '#c0e040', resMax: 120, resRegen: 8, hp: 108, hpLvl: 11, armor: 12, atkSpd: 1.15, speed: 5.4, color: 0xa0c030, accent: 0xffc040, weapon: 'staff',
  desc: 'İksir, asit ve ateşle savaşan; homunkülüs ve golem yaratan simya ustası (MU Online Simyacısı esinli).', skills: ['al_vial', 'al_acid', 'al_bomb', 'al_homun', 'al_golem'] };
