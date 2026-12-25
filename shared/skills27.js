// v27: her sınıfa 4 yeni beceri. Önceki 22 türden farkı: tek basışlık değiller — oyuncu zamanlama, konum ve ikinci basışla sonucu belirler.
// charge  bas-tut-bırak (dolunca bırakmak KUSURSUZ) | form   dönüşüm: temel saldırı değişir, ikinci basış bitirir
// brand   damgala, vurdukça biriktir, ikinci basışla patlat | spend  elindeki bütün kaynağı boşaltır
// counter darbeyi karşıla, misilleme yap | grab   yakala, ikinci basışla fırlat | shade  gölge becerilerini tekrarlar, ikinci basış yer değiştirir
// steps   üç ayrı hamle | tether düşmanları bağla: birine vurulan hepsine gider | recall saplanan silahları geri çağır
// Kurallar server/cast27.js; görseller client/fx27.js
export const T27 = { charge: 'BASILI TUT', form: 'DÖNÜŞÜM', brand: 'DAMGA', spend: 'BOŞALT', counter: 'KARŞILA', grab: 'YAKALA', shade: 'GÖLGE', steps: 'ÜÇ HAMLE', tether: 'BAĞ', recall: 'GERİ ÇAĞIR' };
const S = (type, name, unlock, cd, cost, dmg, color, snd, o, desc) => ({ name, icon: '✦', type, unlock, cd, ...(cost ? { cost } : {}), dmg, color, snd, ...o, desc });
export const SK27 = {
  // Barbar
  v_b_hurl: S('grab', 'Et Gülle', 3, 6, 20, 4.2, 0xb8693a, 'whirl', { range: 5, reach: 11, radius: 3.6, stun: .8 }, 'Önündeki düşmanı boğazından kaldırır; ikinci basışta nişan aldığın yere fırlatır, düştüğü yerdekileri ezer. Kaldıramayacağın kadar iri olanı yere çarpar.'),
  v_b_split: S('charge', 'Dağ Yaran', 8, 9, 25, 9, 0xc07a3c, 'quake', { hold: 1.3, shape: 'line', range: 13, width: 1.7, el: 'earth', stun: .6 }, 'Baltanı basılı tuttukça ağırlaştırırsın; bırakınca önündeki toprak yarılır. Tam dolduğu anda bırakırsan KUSURSUZ vuruş.'),
  v_b_rage: S('spend', 'Son Damla Öfke', 15, 10, 20, 3.2, 0xd8401c, 'warcry', { shape: 'nova', radius: 6.5, per: 2.2, stun: .5, leech: .1 }, 'Bütün öfkeni tek haykırışta boşaltır: ne kadar öfken varsa o kadar yıkıcı, o kadar can verir.'),
  v_b_beast: S('form', 'İçindeki Canavar', 15, 28, 0, 7, 0xa02814, 'warcry', { dur: 10, look: 'beast', set: { type: 'nova', radius: 3.4, k: 1.15, stun: .15 }, buff: { dur: 10, atkSpd: 25, lifeSteal: 4, moveSpeed: 15 }, end: { shape: 'nova', radius: 6 } }, '10 sn boyunca insanlığını bırakırsın: temel saldırın çevreni biçer, hızlanır ve can çalarsın. İkinci basışta son bir böğürtüyle biter.'),
  // Büyücü
  v_s_ray: S('charge', 'Kıyamet Işını', 8, 9, 30, 10, 0x9a6cff, 'meteor', { hold: 1.4, shape: 'beam', range: 17, width: 1.5 }, 'Basılı tuttukça avucunda toplanan güç, bırakınca hattaki her şeyi delen bir ışına dönüşür. Tam dolduğunda bırak: KUSURSUZ.'),
  v_s_sigil: S('brand', 'Yanık Mühür', 3, 7, 18, 2.4, 0xff6a24, 'fireball', { range: 14, radius: 4, max: 8, dur: 7, burst: 3, el: 'fire' }, 'Düşmanlara mühür kazır; aldıkları her vuruş mührü kızdırır. İkinci basışta hepsi birden patlar — sabreden büyücünün becerisi.'),
  v_s_twin: S('shade', 'Ayna İkizi', 15, 22, 25, 1.5, 0x6c8cff, 'blink', { dur: 8, echo: .5, range: 10, radius: 3.5 }, 'Bıraktığın ikizin 8 sn boyunca attığın her beceriyi kendi yerinden yarı güçte tekrarlar. İkinci basışta onunla yer değiştirirsin.'),
  v_s_shards: S('recall', 'Buzdan Dönüş', 15, 8, 25, 1.7, 0x8cd0ff, 'frostnova', { count: 7, range: 11, arc: 1.5, back: 1.5, el: 'cold', slow: { pct: 40, dur: 2 } }, 'Yedi buz sivrisi saplanır ve orada kalır. İkinci basışta sana dönerken yollarındaki herkesi yeniden deler.'),
  // İblis Avcısı
  v_h_draw: S('charge', 'Nefesini Tut', 8, 7, 25, 9, 0xd8b060, 'arrow', { hold: 1.2, shape: 'beam', range: 20, width: .9, exec: { hp: .35, mul: 1.5 } }, 'Yayı sonuna kadar ger: tek ok bütün hattı deler, yaralıya daha derin girer. Tam gerildiği anda bırak: KUSURSUZ.'),
  v_h_quarry: S('brand', 'Av Damgası', 3, 7, 15, 2, 0xc83c28, 'shroud', { range: 16, radius: 3, max: 10, dur: 8, burst: 4.5 }, 'Avını işaretlersin; her ok damgayı derinleştirir. İkinci basışta damga açılır. Boss avı için.'),
  v_h_return: S('recall', 'Kınına Dönen', 15, 7, 20, 1.6, 0xb0b8c4, 'vault', { count: 6, range: 10, arc: 1.2, back: 1.8 }, 'Altı bıçak yere saplanır. Yerini değiştirip ikinci kez bas: bıçaklar senin yeni yerine dönerken aradakileri keser.'),
  v_h_stalk: S('steps', 'Gölge Avı', 15, 11, 30, 3, 0x806ab0, 'shadowstep', { win: 2.2, st: [{ shape: 'dash', range: 7, width: 1.6, k: .8 }, { shape: 'fan', count: 7, arc: 1.4, k: .5 }, { shape: 'slam', range: 12, radius: 4, k: 1.7 }] }, 'Üç basış, üç hamle: aralarından süzül, dönüp ok yelpazesi aç, sonra tepelerine yağmur indir.'),
  // Veba Şövalyesi
  v_p_chain: S('tether', 'Hastalık Zinciri', 3, 9, 20, 1.6, 0x7a9a30, 'pestilence', { range: 12, radius: 6, n: 6, dur: 7, share: .35, el: 'poison', pull: 1 }, 'En çok 6 düşmanı irinli bir zincirle bağlar: birine verdiğin hasarın %35\'i hepsine geçer. Süre bitince zincir gerilir, hepsini birbirine çarpar.'),
  v_p_spew: S('spend', 'Veba Kusmuğu', 8, 9, 20, 3, 0x90a832, 'pestilence', { shape: 'cone', range: 9, arc: 1.3, per: 2.2, el: 'poison', poison: { pct: .4, dur: 4 } }, 'İçinde biriken bütün vebayı önüne boşaltır. Ne kadar doluysan o kadar öldürücü.'),
  v_p_hook: S('grab', 'Et Kancası', 15, 7, 20, 4, 0x9a5a3a, 'bolt', { range: 11, reach: 9, radius: 3.4, el: 'poison', cloud: { radius: 3, dur: 4, tick: .5, dmg: .35 } }, 'Uzaktaki düşmanı kancayla yanına çeker; ikinci basışta savurur. Düştüğü yerde patlayıp veba bulutu bırakır.'),
  v_p_swarm: S('form', 'Sinek Efendisi', 15, 28, 0, 6, 0x6a7a24, 'pestilence', { dur: 10, look: 'swarm', set: { type: 'cone', range: 5.5, arc: 1.8, k: 1.15, el: 'poison', poison: { pct: .3, dur: 3 } }, buff: { dur: 10, armorPct: 30, dmgPct: 10 }, end: { shape: 'nova', radius: 6 } }, '10 sn boyunca bedenin sürüye dönüşür: temel saldırın bulut kusar, zırhın kalınlaşır. İkinci basışta sürü patlayarak dağılır.'),
  // Nekromant
  v_n_bond: S('tether', 'Ruh Prangası', 3, 9, 20, 1.6, 0x5cc8a0, 'shroud', { range: 13, radius: 6, n: 7, dur: 7, share: .3, leech: .004 }, 'En çok 7 düşmanın ruhunu birbirine zincirler: birinin acısı hepsine geçer, sana can akar.'),
  v_n_writ: S('brand', 'Ölüm Fermanı', 8, 8, 20, 2.2, 0x9ad0b0, 'corpse', { range: 14, radius: 4, max: 8, dur: 8, burst: 3, raise: 1 }, 'Alınlarına ferman yazarsın; her darbe süreyi kısaltır. İkinci basışta infaz: fermanla ölen, iskelet olarak sana hizmet eder.'),
  v_n_lord: S('form', 'Mezar Lordu', 15, 30, 0, 7, 0x4aa080, 'deathnova', { dur: 11, look: 'lich', set: { type: 'chain', range: 13, jumps: 4, k: 1.15 }, buff: { dur: 11, dmgPct: 12, armorPct: 20 }, end: { shape: 'nova', radius: 7 } }, '11 sn ölümün kendisi olursun: temel saldırın düşmandan düşmana sıçrayan ruh yıldırımına döner. İkinci basışta mezarlar açılır.'),
  v_n_echo: S('shade', 'Mezar Yankısı', 15, 22, 25, 1.5, 0x3c9078, 'shroud', { dur: 8, echo: .45, range: 10, radius: 3.5 }, 'Bedeninden kopan hayalet 8 sn boyunca becerilerini tekrarlar. İkinci basışta yer değiştirirsiniz; bıraktığın yer patlar.'),
  // Haçlı
  v_c_riposte: S('counter', 'İlahi Karşılık', 8, 9, 0, 6, 0xffd070, 'shieldbash', { win: 1, radius: 5.5, stun: 1, heal27: .08 }, 'Kalkanını 1 sn kaldırırsın. Tam o anda darbe gelirse hasar almaz, gelen gücü ışık olarak geri patlatır, can kazanır ve becerin çabuk döner.'),
  v_c_judge: S('spend', 'Hüküm Günü', 15, 11, 20, 3.4, 0xffc040, 'fallingsword', { shape: 'slam', range: 11, radius: 5, per: 2.4, leech: .08 }, 'Bütün inancını gökten inen tek hükme verir. İnancın ne kadarsa hüküm o kadar ağır.'),
  v_c_triad: S('steps', 'Üç Yemin', 3, 9, 25, 2.8, 0xf0c060, 'punish', { win: 2.2, st: [{ shape: 'dash', range: 6, width: 1.7, k: .8, stun: .4 }, { shape: 'nova', radius: 4.5, k: .9 }, { shape: 'slam', range: 9, radius: 4.5, k: 1.6, stun: .8 }] }, 'Üç basış, üç yemin: kalkanla yar, çevreni kutsa, gökten kılıç indir.'),
  v_c_spears: S('recall', 'Işık Mızrakları', 15, 9, 25, 1.8, 0xffdc80, 'consecrate', { count: 6, range: 10, arc: 6.283, back: 1.5, stun: .3 }, 'Altı ışık mızrağı çevrene saplanır. İkinci basışta kalbine dönerler; aradaki kim varsa delinir.'),
  // Keşiş
  v_m_breath: S('steps', 'Üç Nefes', 3, 8, 25, 2.8, 0x80d8c0, 'fists', { win: 2.2, st: [{ shape: 'dash', range: 7, width: 1.5, k: .8 }, { shape: 'cone', range: 5, arc: 2, k: 1, push: 14 }, { shape: 'nova', radius: 5.5, k: 1.5, stun: .6 }] }, 'Üç basış: rüzgâr gibi geç, avucunla savur, topuğunla yeri sars.'),
  v_m_empty: S('counter', 'Boş El', 8, 7, 0, 6.5, 0xb0e8d8, 'fists', { win: .9, radius: 4.5, stun: .8, dodge: 1 }, 'Gelen darbeyi 0,9 sn içinde boşa çıkarır, saldıranın arkasına geçer ve sinir noktasına vurursun. Tutarsa beceri çabuk döner.'),
  v_m_void: S('spend', 'Chi Boşalması', 15, 9, 20, 3.2, 0x60c8b0, 'waveoflight', { shape: 'beam', range: 13, width: 2, per: 2.2 }, 'Biriken bütün chi tek avuçtan akar. Dolu bir keşiş duvar yıkar.'),
  v_m_soul: S('shade', 'Ruh Bedeni', 15, 20, 25, 1.5, 0x90e0d0, 'dashingstrike', { dur: 8, echo: .5, range: 9, radius: 3.5 }, 'Ruhun bedeninden ayrılır ve 8 sn boyunca seninle birlikte dövüşür. İkinci basışta bedenin ruhunun yanına geçer.'),
  // Kan Şövalyesi
  v_k_claw: S('grab', 'Damar Kancası', 3, 7, 20, 4, 0xb01828, 'bloodslash', { range: 9, reach: 9, radius: 3.2, leech: .06 }, 'Damarlarından çıkan pençe düşmanı kavrayıp çeker, kanını emer; ikinci basışta posasını fırlatır.'),
  v_k_pact: S('tether', 'Kan Kardeşliği', 8, 10, 20, 1.6, 0xc02030, 'bloodbath', { range: 11, radius: 6, n: 6, dur: 7, share: .3, leech: .006, pull: 1 }, 'En çok 6 düşmanı aynı damara bağlar: birinden akan hepsinden akar, hepsinden sana gelir.'),
  v_k_night: S('form', 'Gecenin Soyu', 15, 28, 0, 7, 0x801020, 'bats', { dur: 10, look: 'night', set: { type: 'melee', range: 4.6, arc: 2.6, k: 1.35 }, buff: { dur: 10, lifeSteal: 6, moveSpeed: 25, atkSpd: 20 }, end: { shape: 'nova', radius: 6 } }, '10 sn soyunun gerçek yüzü: pençelerin geniş biçer, adımların uçar, her vuruş can verir. İkinci basışta kan patlaması.'),
  v_k_spill: S('charge', 'Açık Damar', 15, 9, 0, 11, 0xd02030, 'bloodlance', { hold: 1.3, shape: 'cone', range: 9, arc: 1.5, blood: .12, leech: .1 }, 'Basılı tuttukça kendi kanını harcar (en çok %12); bırakınca kan dalgası olur ve vurdukça geri döner. Tam anında: KUSURSUZ.'),
  // Fırtına Savaşçısı
  v_t_eye: S('charge', 'Fırtınanın Gözü', 8, 9, 30, 8.5, 0x60b8ff, 'monsoon', { hold: 1.3, shape: 'nova', radius: 7, el: 'lightning', suck: 1 }, 'Basılı tuttukça rüzgâr düşmanları sana çeker; bırakınca hepsine yıldırım düşer. Tam anında: KUSURSUZ.'),
  v_t_blades: S('recall', 'Gelgit Bıçakları', 3, 7, 20, 1.6, 0x50a0d8, 'wavecut', { count: 6, range: 10, arc: 1.4, back: 1.7, el: 'cold' }, 'Su bıçakları ileri akar ve durur. İkinci basışta gelgit çekilir: hepsi sana döner, yoldakileri biçer.'),
  v_t_veil: S('counter', 'Rüzgâr Perdesi', 15, 8, 0, 6, 0x90d0f0, 'tempestrush', { win: 1, radius: 6, push: 1, haste: 1 }, '1 sn rüzgâra sarılırsın. Darbe gelirse perdeye çarpar, çevrendekiler savrulur ve 3 sn hızlanırsın.'),
  v_t_waves: S('steps', 'Üç Dalga', 15, 10, 30, 2.8, 0x4090e0, 'whirlpool', { win: 2.2, el: 'cold', st: [{ shape: 'cone', range: 7, arc: 1.6, k: .8 }, { shape: 'dash', range: 8, width: 1.8, k: .9 }, { shape: 'nova', radius: 6, k: 1.6, el: 'lightning' }] }, 'Üç basış, üç dalga: önünü süpür, dalganın sırtında geç, yıldırımla kırıl. Islanan düşman son dalgada çarpılır.'),
  // Druid
  v_d_moon: S('form', 'Ay Kurdu', 8, 28, 0, 7, 0xb8c8d8, 'wolves', { dur: 10, look: 'wolf', set: { type: 'melee', range: 4, arc: 2.4, k: 1.85, znk: 'ayi' }, buff: { dur: 10, moveSpeed: 30, atkSpd: 30, lifeSteal: 3 }, end: { shape: 'nova', radius: 5.5, stun: 1 } }, '10 sn kurt soyuna dönersin: pençelerin hızlı ve geniş, adımların av peşinde. İkinci basışta uluman yeri titretir.'),
  v_d_vine: S('grab', 'Sarmaşık Kement', 3, 7, 20, 4, 0x6a8a30, 'entangle', { range: 11, reach: 10, radius: 3.6, stun: 1 }, 'Sarmaşık düşmanı yerden söküp yanına çeker; ikinci basışta kırbaç gibi savurup çarpar.'),
  v_d_web: S('tether', 'Kök Ağı', 15, 10, 20, 1.6, 0x7a7038, 'entangle', { range: 12, radius: 6.5, n: 7, dur: 7, share: .3, slow: { pct: 45, dur: 3 }, pull: 1 }, 'En çok 7 düşmanı aynı köke bağlar: hepsi yavaşlar, birine vurulan hepsini sarsar. Süre bitince kökler onları bir araya toplar.'),
  v_d_wrath: S('charge', 'Ayın Gazabı', 15, 10, 30, 10, 0xc8d8f0, 'meteor', { hold: 1.4, shape: 'slam', range: 13, radius: 4.5, el: 'earth' }, 'Basılı tuttukça ay ışığı nişan aldığın yere toplanır; bırakınca gökten iner. Tam anında: KUSURSUZ.'),
  // Simyacı
  v_a_react: S('brand', 'Tepkime', 3, 7, 18, 2.2, 0xa0d040, 'cloud', { range: 13, radius: 4.5, max: 8, dur: 7, burst: 3, el: 'poison' }, 'Üzerlerine ayıraç serpersin; her vuruş tepkimeyi hızlandırır. İkinci basışta kıvılcım: hepsi zincirleme patlar.'),
  v_a_unstable: S('spend', 'Kararsız Karışım', 8, 9, 20, 3, 0xd88030, 'fireball', { shape: 'slam', range: 12, radius: 4.8, per: 2.2, el: 'fire', burn: { pct: .4, dur: 3 } }, 'Kemerindeki bütün özü tek şişeye doldurup fırlatırsın. Ne kadar öz, o kadar büyük facia.'),
  v_a_mutate: S('form', 'Yasak Serum', 15, 28, 0, 7, 0x80b030, 'cloud', { dur: 10, look: 'mutant', set: { type: 'nova', radius: 3.8, k: 1.1, el: 'poison' }, buff: { dur: 10, armorPct: 35, dmgPct: 12, atkSpd: 10 }, end: { shape: 'nova', radius: 6.5 } }, '10 sn kendi serumunla başkalaşırsın: yumrukların asit saçar, derin taşlaşır. İkinci basışta fazlasını kusar ve kendine gelirsin.'),
  v_a_powder: S('counter', 'Barut Kalkanı', 15, 9, 0, 6.5, 0xe09040, 'trap', { win: 1, radius: 5.5, el: 'fire', burn: { pct: .4, dur: 3 }, back27: 5 }, '1 sn boyunca önünde barut kesesi tutarsın. Darbe gelirse kese patlar, sen geri sıçrarsın; vuran yanar.'),
};
const PX = { b: 'barb', s: 'sorc', h: 'hunter', p: 'plague', n: 'necro', c: 'crusader', m: 'monk', k: 'bloodknight', t: 'tempest', d: 'druid', a: 'alch' };
export const TREE27 = {}; for (const k in SK27) (TREE27[PX[k[2]]] ||= []).push(k);
/** beceri panelindeki güçlendirmeler (tür başına iki gerçek seçim) */
export const MODS27 = {
  charge: [{ n: 'Çabuk Dolum', d: 'Yarı sürede dolar, −%20 hasar', fx: { hold: .5, dmg: .8 } }, { n: 'Taşan Güç', d: '+%35 hasar, +%20 alan', fx: { dmg: 1.35, radius: 1.2, width: 1.2, arc: 1.2 } }],
  form: [{ n: 'Uzun Gece', d: '+%40 süre', fx: { dur: 1.4, bdur: 1.4 } }, { n: 'Vahşi Son', d: 'Bitiş patlaması ve pençe +%40', fx: { dmg: 1.4 } }],
  brand: [{ n: 'Derin Damga', d: '+4 birikim', fx: { max: 4 } }, { n: 'Yayılan Damga', d: '+%50 alan', fx: { radius: 1.5 } }],
  spend: [{ n: 'Son Kuruş', d: '+%35 hasar', fx: { dmg: 1.35 } }, { n: 'Geniş Boşalma', d: '+%35 alan', fx: { radius: 1.35, range: 1.2, arc: 1.3, width: 1.4 } }],
  counter: [{ n: 'Sabırlı Duruş', d: 'Karşılama süresi +%60', fx: { win: 1.6 } }, { n: 'Acımasız Karşılık', d: '+%50 hasar', fx: { dmg: 1.5 } }],
  grab: [{ n: 'Uzun Kol', d: '+%50 menzil', fx: { range: 1.5 } }, { n: 'Ezici Fırlatış', d: '+%35 hasar ve alan', fx: { dmg: 1.35, radius: 1.35 } }],
  shade: [{ n: 'Kalıcı Gölge', d: '+%50 süre', fx: { dur: 1.5 } }, { n: 'Tok Yankı', d: 'Tekrar gücü +%40', fx: { echo: 1.4 } }],
  steps: [{ n: 'Ustalaşan Adım', d: '+%35 hasar', fx: { dmg: 1.35 } }, { n: 'Bitmeyen Dans', d: '−%35 bekleme', fx: { cd: .65 } }],
  tether: [{ n: 'Uzun Zincir', d: '+3 düşman', fx: { n: 3 } }, { n: 'Ortak Acı', d: 'Paylaşılan hasar +%50', fx: { share: 1.5 } }],
  recall: [{ n: 'Dolu Kın', d: '+3 silah', fx: { count: 3 } }, { n: 'Keskin Dönüş', d: 'Dönüş hasarı +%50', fx: { back: 1.5 } }],
};
/** v27 yeniden tasarım: "bas ve unut" güçlendirme/kaçış becerilerine oynanış. t: store darbeyi biriktir-patlat | kill öldürdükçe uzar ve sertleşir | amb sonraki beceri pusu
 *  after geride tuzak/patlama | thorn vuranı yaralar | pulse aralıklı dalga | run koştukça yıldırım | combo temel saldırı biriktirir */
export const ACT27 = {
  warcry: { t: 'kill', ext: .8, step: 4, d: 'Bu sırada her öldürüş narayı 0,8 sn uzatır ve hasarını +%4 artırır.' },
  battlerage: { t: 'store', dmg: 5, radius: 6.5, k: 5, d: 'Yediğin darbeler birikir; ikinci basışta (ya da süre bitince) hepsi çevrene patlar.' },
  b_challenge: { t: 'thorn', dmg: 1.1, radius: 3.4, d: 'Sana vuran, baltanın tersini yer: her darbe çevrene karşılık verir.' },
  b_bloodlust: { t: 'kill', ext: 1, step: 5, heal: .03, d: 'Her öldürüş süreyi 1 sn uzatır, +%5 hasar ve %3 can verir.' },
  teleport: { t: 'after', dmg: 1.5, radius: 3.2, both: 1, delay: .35, el: 'lightning', d: 'Ayrıldığın ve vardığın yerde hava yarılır: iki patlama.' },
  manashield: { t: 'store', dmg: 4.5, radius: 6.5, k: 5, el: 'lightning', d: 'Kalkanın emdiği güç birikir; ikinci basışta şimşek olarak boşalır.' },
  icearmor: { t: 'thorn', dmg: .9, radius: 3.4, el: 'cold', slow: { pct: 50, dur: 2 }, d: 'Zırhına vuran donar: her darbe çevrene buz kırığı saçar.' },
  s_prismatic: { t: 'pulse', dmg: 1.1, radius: 5.5, every: 1, cyc: ['fire', 'cold', 'lightning'], d: 'Kalkan her saniye sırayla ateş, buz ve yıldırım dalgası yayar; element kombolarını tek başına kurar.' },
  s_frostwalk: { t: 'after', dmg: 2.2, radius: 3.4, delay: .5, el: 'cold', stun: .8, d: 'Ayrıldığın yerde buz patlar ve yakındakileri dondurur.' },
  vault: { t: 'after', dmg: 1.1, radius: 2.6, delay: .6, slow: { pct: 50, dur: 2 }, d: 'Kalktığın yere çivili kapan bırakır: basan yavaşlar.' },
  smokescreen: { t: 'amb', k: 1.6, d: 'Dumandan attığın ilk beceri pusudur: +%160 hasar.' },
  shadowstep: { t: 'amb', k: 1.1, dur: 3, d: 'Gölgeden çıkarken attığın ilk beceri pusudur: +%110 hasar.' },
  h_cloak: { t: 'amb', k: 2, d: 'Pelerin altından attığın ilk beceri pusudur: +%200 hasar.' },
  shroud: { t: 'store', dmg: 4.5, radius: 6, k: 5, el: 'poison', d: 'Örtü darbeleri emer; ikinci basışta emdiği ölümü çevrene kusar.' },
  rotaura: { t: 'pulse', dmg: 1, radius: 5.5, every: 1, el: 'poison', d: 'Her saniye çürük dalgası yayılır; içindekiler erir.' },
  pl_stench: { t: 'thorn', dmg: 1, radius: 3.6, el: 'poison', d: 'Sana vuran irin saçar: her darbe çevreni zehirler.' },
  pl_rotcharge: { t: 'after', dmg: 2, radius: 3.4, delay: .3, at: 'to', el: 'poison', d: 'Vardığın yerde çürük kabarır ve patlar.' },
  pl_fungus: { t: 'kill', ext: 1, step: 5, heal: .03, d: 'Her öldürüşte mantar büyür: +1 sn, +%5 hasar, %3 can.' },
  bonearmor: { t: 'store', dmg: 4.5, radius: 6, k: 5, d: 'Kemikler darbeyi tutar; ikinci basışta dört yana saplanır.' },
  dreadwalk: { t: 'after', dmg: 1.8, radius: 3.2, delay: .4, stun: 1, d: 'Ayrıldığın yerden mezar elleri çıkar ve yakındakileri tutar.' },
  n_soulshield: { t: 'store', dmg: 4.5, radius: 6, k: 5, back: .5, d: 'Emdiği her darbe bir ruhtur; ikinci basışta ruhlar saldırır ve emilenin yarısı can olarak döner.' },
  n_deathwalk: { t: 'after', dmg: 2, radius: 3.4, delay: .4, both: 1, d: 'Yolun iki ucunda ölüm açılır.' },
  warhorse: { t: 'after', dmg: 2, radius: 3.4, delay: .3, at: 'to', stun: .5, d: 'At şaha kalkar: vardığın yerdekiler sersemler.' },
  holyaura: { t: 'pulse', dmg: .9, radius: 5.5, every: 1, heal: .012, d: 'Her saniye kutsal dalga: düşmanı yakar, sana ve yanındakilere can verir.' },
  c_provoke: { t: 'thorn', dmg: 1.1, radius: 3.6, d: 'Sana vuran ışıkla dağlanır: her darbe çevrene geri döner.' },
  c_divine: { t: 'store', dmg: 5, radius: 6.5, k: 5, back: .4, d: 'Koruma darbeleri tartar; ikinci basışta hüküm iner, emilenin %40\'ı can olur.' },
  mantra: { t: 'combo', n: 6, dmg: 3, radius: 5, d: 'Her 6. temel saldırın ritmi tamamlar ve çevrene şok dalgası yayar.' },
  sanctuary: { t: 'store', dmg: 5, radius: 6.5, k: 5, back: .5, d: 'Tapınakta yediğin darbeler birikir; ikinci basışta çan gibi geri vurur.' },
  m_serenity: { t: 'store', dmg: 4, radius: 5.5, k: 8, d: 'Dinginken gelen her darbe tartılır; ikinci basışta hepsi sahibine döner.' },
  crimson: { t: 'kill', ext: 1, step: 4, heal: .02, d: 'Her öldürüş örtüyü koyultur: +1 sn, +%4 hasar, %2 can.' },
  bk_mist: { t: 'after', dmg: 2, radius: 3.4, delay: .4, el: 'blood', heal: .04, d: 'Sis yoğunlaştığın yerde patlar; değdiği kan sana döner.', at: 'to' },
  bk_pact: { t: 'kill', ext: .8, step: 5, heal: .03, d: 'Pakt kanla beslenir: her öldürüş +0,8 sn, +%5 hasar, %3 can.' },
  seaborne: { t: 'run', m: 5, dmg: 1.6, n: 3, el: 'lightning', d: 'Koştuğun her 5 adımda dalgandan yakındaki 3 düşmana yıldırım sıçrar.' },
  t_mist: { t: 'run', m: 5, dmg: 1.4, n: 3, el: 'cold', d: 'Siste koştuğun her 5 adımda buz iğneleri en yakın 3 düşmana saplanır.' },
  barkskin: { t: 'thorn', dmg: 1, radius: 3.4, el: 'poison', d: 'Kabuğuna vuran dikene çarpar: her darbe çevrene diken saçar.' },
  rejuv: { t: 'pulse', dmg: .7, radius: 5, every: 1, heal: .015, el: 'poison', d: 'Her saniye yeşeren toprak düşmanı ısırır, sana ve yanındakilere can verir.' },
  d_bear: { t: 'combo', n: 4, dmg: 2.6, radius: 4.2, stun: .4, el: 'earth', d: 'Her 4. temel saldırın pençeyi yere indirir: yer sarsılır.' },
  al_smoke: { t: 'after', dmg: 2, radius: 3.4, delay: .6, el: 'fire', d: 'Geride bıraktığın duman kıvılcımla tutuşur.' },
  al_elixir: { t: 'combo', n: 6, dmg: 2.6, radius: 4, el: 'poison', d: 'Her 6. temel saldırın şişeyi taşırır: asit sıçrar.' },
  al_ward: { t: 'store', dmg: 4.5, radius: 6, k: 5, el: 'fire', d: 'Kurşun darbeyle ısınır; ikinci basışta erimiş metal saçılır.' },
};
