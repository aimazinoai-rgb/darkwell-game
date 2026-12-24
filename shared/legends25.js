// v25 beceri güçleri: her aktif beceriye, türüne uyan 3 ayrı efsanevi güç (311 beceri → ~900 güç). Güç sayıyı şişirmez, becerinin oynanışını değiştirir.
// Çalıştıran taraf: server/legs25.js. c = kullanınca, h = isabette, k = öldürünce, f = becerinin kendisi.
const EL_AD = { fire: 'ateş', cold: 'ayaz', lightning: 'yıldırım', poison: 'zehir', blood: 'kan', death: 'ölüm', earth: 'toprak', holy: 'kutsal ışık', phys: 'toz' };
const VUR = new Set(['melee', 'nova', 'proj', 'leap', 'dash', 'beam', 'cone', 'chain', 'barrage', 'ground', 'cloud', 'orbit', 'wall', 'trap', 'rush', 'totem', 'turret', 'blink']);
const YON = new Set(['melee', 'proj', 'cone', 'beam']), UZUN = s => (s.cd || 0) >= 6;
/** kod: [ad seçenekleri, açıklama, hangi beceride olur] */
export const PW = {
  dort:  [['Dördüncü Mühür:', 'Sabırlı', 'Ağır Yeminli'], n => `${n} her 4. kullanımda 2,5 kat vurur ve %40 genişler.`, s => VUR.has(s.type) && !UZUN(s)],
  iz:    [['Küllenen', 'İz Bırakan', 'Lekeli'], (n, e) => `${n} yerde 4 sn süren ${e} alanı bırakır.`, s => VUR.has(s.type) && s.type !== 'cloud' && s.type !== 'wall'],
  ikiz:  [['İki Yüzlü', 'Aynalı', 'Gölgesi Olan'], n => `${n} aynı anda arkana da çıkar (%60 güçle).`, s => YON.has(s.type)],
  bedel: [['Bedelsiz', 'Borçsuz', 'Adaksız'], n => `${n} kaynak harcamaz.`, s => s.cost >= 10],
  kalkan:[['Zırhlı', 'Demir Kabuklu', 'Siperli'], n => `${n} kullanınca 4 sn +%40 zırh.`, s => !s.basic],
  cember:[['Kükreyen', 'Patlayan', 'Halkalı'], (n, e) => `${n} kullanınca çevrende ${e} patlar (%250, 5 m).`, s => ['buff', 'summon', 'dash', 'blink', 'leap', 'mark', 'totem', 'turret', 'rush'].includes(s.type)],
  tazele:[['Saat Kıran', 'Aceleci', 'Uyanık'], n => `${n} kullanınca öbür becerilerin bekleme süresi 1,2 sn kısalır.`, s => (s.cd || 0) >= 3],
  sifa:  [['Merhametli', 'Yara Kapatan', 'Kan Bağlı'], n => `${n} kullanınca canının %8’i dolar.`, s => (s.cd || 0) >= 5],
  sicra: [['Bulaşan', 'Sekmeli', 'Sıçrayan Lanetli'], (n, e) => `${n} isabetleri %20 şansla yakındaki 3 düşmana ${e} sıçratır (%110).`, s => VUR.has(s.type)],
  infaz: [['Cellat', 'Son Nefes', 'Darağacı'], n => `${n} canı %30 altındaki düşmana 2,2 kat vurur.`, s => VUR.has(s.type)],
  curuk: [['Çürüten', 'Zırh Yiyen', 'Pas Tutan'], n => `${n} değdiği düşmanı 4 sn çürütür: her kaynaktan +%15 hasar alır.`, s => VUR.has(s.type)],
  girdap:[['Yutan', 'Dipsiz', 'Çeken'], n => `${n} isabetleri %15 şansla çevredeki düşmanları hedefe çeker.`, s => ['proj', 'ground', 'melee', 'barrage', 'chain', 'beam'].includes(s.type)],
  dondur:[['Taş Kesen', 'Dilsiz', 'Kilitleyen'], n => `${n} isabetleri %15 şansla 0,8 sn sersemletir.`, s => VUR.has(s.type)],
  ceset: [['Mezar Açan', 'Leş Patlatan', 'Cenazeci'], n => `${n} ile ölen düşman patlar (%180, 3,5 m).`, s => VUR.has(s.type)],
  av:    [['Av Sayan', 'Çentikli', 'Doymayan'], n => `${n} ile her öldürüş 6 sn +%4 hasar verir, %40’a kadar birikir.`, s => VUR.has(s.type)],
  ruh:   [['Ruh Salan', 'Fısıldayan', 'Hortlak'], n => `${n} ile ölenden 3 ruh çıkar, en yakın düşmanlara çarpar (%130).`, s => VUR.has(s.type)],
  bekle: [['Durmayan', 'Kana Susamış', 'Nöbetçi'], n => `${n} ile her öldürüş bu becerinin bekleme süresini 1 sn kısaltır (yarım saniyede bir).`, s => VUR.has(s.type) && (s.cd || 0) >= 3],
  oz:    [['Tortulu', 'Bataklık', 'Zehirli Toprak'], (n, e) => `${n} ile ölenin yerinde 3 sn ${e} alanı kalır.`, s => VUR.has(s.type)],
};
/** her beceriye 3 güç: sırayla döner, böylece aynı sınıfta güçler dengeli dağılır */
export function legends25(CLASSES, SKILLS) {
  const out = {}, codes = Object.keys(PW); let at = 0;
  for (const cls in CLASSES) for (const k of CLASSES[cls].tree) { const s = SKILLS[k]; if (!s || s.type === 'passive' || s.k28) continue; /* takım becerilerinin gücü el yapımı: legs28.js */
    for (let n = 0, tries = 0; n < 3 && tries < codes.length; tries++) { const c = codes[at++ % codes.length], P = PW[c]; if (!P[2](s) || out[`p_${k}_${c}`]) continue;
      out[`p_${k}_${c}`] = { cls, sk: k, pw: c, n: `${P[0][at % P[0].length]} ${s.name}`, d: P[1](s.name, EL_AD[s.el] || EL_AD.phys) }; n++; } }
  return out;
}
