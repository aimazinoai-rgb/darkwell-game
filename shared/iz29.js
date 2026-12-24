// v29 iz özellikleri: eşya, sınıfın bıraktığı izle (açık yara, saplı ok, çıban…) konuşur. Sayı değil oynanış değiştirir; kural server/kit28x.js + kit28.js.
// flat: eşya geliştirmesiyle (+) büyümez
export const IZ_AFF = {
  izGuc:  { n: 'Düşmandaki her {iz} için ona +%{v} hasar (en çok 5)', nS: 'Yanan ya da donmuş düşmana +%{v} hasarın üç katı, korluya kor başına +%{v}', r: l => [2.5, 6.4 + l * .035], int: 0, slots: ['weapon', 'ring', 'amulet'] },
  izCok:  { n: 'Bir düşmanda en çok +{v} {iz}; tüketirken de {v} fazla sayılır', nS: 'Tutuşma {v} düşmana daha sıçrar, buz kırıkları %30 daha ağır vurur', r: () => [1, 1], int: 1, flat: 1, slots: ['weapon', 'gloves'] },
  izBol:  { n: 'İz bırakan vuruşların %{v} şansla bir {iz} daha bırakır', nS: 'Kor bırakan vuruşların %{v} şansla bir kor daha bırakır', r: () => [20, 40], int: 1, slots: ['helm', 'chest', 'boots'] },
  izYay:  { n: '{li} düşman ölünce %{v} şansla yakındaki iki düşmana {iz} geçer', r: () => [20, 45], int: 1, slots: ['ring', 'gloves', 'helm'] },
  izUzat: { n: 'Düşmandaki {iz} ve yere bıraktıkların %{v} uzun kalır', r: () => [16, 36], int: 1, slots: ['helm', 'chest', 'boots', 'gloves'] },
  izYer:  { n: 'Yere bıraktıkların %{v} geniş alana işler', r: () => [12, 24], int: 1, slots: ['chest', 'boots', 'amulet'] },
  izCd:   { n: '{li} düşman ölünce beklemeler {v} sn kısalır (sn\'de bir)', r: () => [.3, .7], int: 0, flat: 1, slots: ['helm', 'amulet'] },
};
/** sınıfın izi: ad, "…li" hâli, sunucudaki tür */
export const IZ_AD = {
  barb: ['açık yara', 'Açık yaralı', 'yara'], hunter: ['saplı ok', 'Ok saplı', 'ok'], plague: ['çıban', 'Çıbanlı', 'ciban'], necro: ['kemik kıymığı', 'Kemik saplı', 'kemik'], crusader: ['mühür', 'Mühürlü', 'muhur'], monk: ['basınç noktası', 'Noktalı', 'nokta'],
  bloodknight: ['kan ipi', 'Kan ipli', 'ip'], tempest: ['yük', 'Yüklü', 'yuk'], druid: ['tohum', 'Tohumlu', 'tohum'], alch: ['yağ', 'Yağlı', 'yag'], sorc: ['kor ya da buz', 'Yanan ya da donmuş', 'kor'],
};
/** metnin kime göre yazılacağı (istemci girişte kendi sınıfını koyar) */
export const IZ_KIM = { cls: null };
export const izMetin = (k, cls) => { const A = IZ_AFF[k], [ad, li] = IZ_AD[cls || IZ_KIM.cls] || ['iz', 'İzli']; return ((cls || IZ_KIM.cls) === 'sorc' && A.nS || A.n).replace('{iz}', ad).replace('{li}', li); };
/** yönlü dökme: demirci hangi aileden döksün */
export const YON = {
  saldiri: { n: 'Saldırı', k: ['dmgPct', 'crit', 'critDmg', 'atkSpd', 'eliteDmg', 'allSkills'] },
  savunma: { n: 'Savunma', k: ['hp', 'armor', 'lifeOnHit', 'hpRegen', 'lifeSteal'] },
  akis:    { n: 'Akış', k: ['resRegen', 'cdr', 'moveSpeed', 'goldFind', 'magicFind'] },
  iz:      { n: 'İz', k: Object.keys(IZ_AFF) },
};
