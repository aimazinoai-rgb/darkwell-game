import { FBAL } from './formbal27.js'; export { FBAL };
import { yollar } from './yol31.js';
// v27 Dönüşümler: bir beceri aynı kalır, OYNANIŞI değişir (biçimi, elementi, görevi). Sayı güçlendirmesi değildir.
// k: ana becerinin hasarına oranı · set: üzerine yazılan alanlar · seq: ana etkiden sonra sırayla olanlar (sunucu forms27.js)
const fr = 0xff5a1a, ic = 0x9ad8ff, st = 0xa8c4ff, vo = 0x8a50ff;
export const FORMS = {
  firebolt: [
    { n: 'Köz Yelpazesi', d: 'Ok yerine önüne köz savurur: kısa menzil, önündeki herkesi yakar.', r: 'Sürü', k: .8, set: { type: 'cone', range: 5.6, arc: 1.15 } },
    { n: 'Geri Dönen Kor', d: 'Ok deler geçer, uçta döner ve sana geri gelir: aynı düşmana iki kez değer.', r: 'Tek hedef', k: .62, set: { pierce: 1, ret: 1, speed: 19 } }],
  iceshard: [
    { n: 'Kırağı Sıçraması', d: 'Kıymık çarptığı düşmandan üç kişiye daha sıçrar.', r: 'Sürü', k: .85, set: { type: 'chain', range: 11, jumps: 4, fall: .85 } },
    { n: 'Buz Sırığı', d: 'Yakın ama kalın: önündeki hattı baştan sona deler.', r: 'Kontrol', k: 1.15, set: { type: 'beam', range: 7.5, width: 1 } }],
  s_arcbolt: [
    { n: 'Topraklama', d: 'Kıvılcım sıçramaz, ayağının altından yayılır: çevrendeki herkesi çarpar.', r: 'Sürü', k: 1, set: { type: 'nova', radius: 3.6 } },
    { n: 'Kaynak Arkı', d: 'Tek düşmana kilitlenen ince ark; hattakiler de yanar.', r: 'Tek hedef', k: 1.6, set: { type: 'beam', range: 9, width: .5 } }],
  s_frostray: [
    { n: 'Kış Feneri', d: 'Işın yayılır, önündeki yayı ağır ağır dondurur.', r: 'Kontrol', k: .85, set: { type: 'cone', range: 6.5, arc: .9, slow: { pct: 45, dur: 1.5 } } },
    { n: 'Kartopu', d: 'Yuvarlandıkça büyüyen bir top: çarptığı yerde dağılır.', r: 'Sürü', k: 1, set: { type: 'proj', speed: 13, size: .7, radius: 2.2 } }],
  fireball: [
    { n: 'Seken Güneş', d: 'Top yerde sekerek ilerler, her sekişte patlar. Dört patlama, bir atış.', r: 'Sürü', k: .55, set: { type: 'hop', range: 4 }, seq: { p: 'line', n: 4, gap: 3.4, dt: .2, r: 2.7 } },
    { n: 'Ayaz Yüreği', d: 'Buza döner: patladığı yerden sekiz kıymık fışkırır ve yer donar.', r: 'Kontrol', k: .8, set: { el: 'cold', color: ic, slow: { pct: 55, dur: 2 } }, seq: { p: 'ring', n: 8, rad: 3.4, dt: .03, wait: .55, r: 1.4, k: .3, at: 'aim' } },
    { n: 'Kor Muhafız', d: 'Fırlatmazsın: üç ateş topu çevrende döner, yaklaşanı yakar. Düşmanın içine gir.', r: 'Yakın dövüş', k: .3, set: { type: 'orbit', radius: 2.7, count: 3, dur: 7, tick: .4, cost: 28 } }],
  arcorb: [
    { n: 'Yürüyen Boşluk', d: 'Delik durmaz: ileri doğru yürür, yolundakileri peşinden sürükler.', r: 'Kontrol', k: .3, set: { type: 'hop' }, seq: { p: 'line', n: 6, gap: 2.1, dt: .28, r: 3.1, pull: 3 } },
    { n: 'Ters Yüz', d: 'Çekmez, iter: çevrendeki herkes savrulur. Sıkışınca nefes açar.', r: 'Kaçış', k: .7, set: { type: 'nova', radius: 6, cd: 6 }, seq: { p: 'self', n: 1, dt: 0, r: 6, push: 13, k: 0 } },
    { n: 'Açlık', d: 'Küçük ama aç: dört saniye açık kalır ve bırakmaz.', r: 'Kontrol', k: .16, set: { type: 'hop' }, seq: { p: 'aim', n: 9, dt: .45, r: 3.6, pull: 2.2 } }],
  chainlight: [
    { n: 'Dallanan Şimşek', d: 'Delmez, dallanır: yedi düşmana sıçrar.', r: 'Sürü', k: .55, set: { type: 'chain', range: 13, jumps: 7, jr: 7, fall: .92 } },
    { n: 'Göğün Çivisi', d: 'Tek düşmana inen kalın bir şimşek; sersemletir.', r: 'Tek hedef', k: 1.5, set: { type: 'ground', vis: 'bolt', delay: .12, radius: 1.5, range: 15, stun: .7 } },
    { n: 'Volta', d: 'Şimşek senden çıkar, sana döner: yolundaki herkes iki kez çarpılır.', r: 'Sürü', k: .62, set: { ret: 1, speed: 24, size: .5 } }],
  frostnova: [
    { n: 'Uzak Ayaz', d: 'Çevrende değil, gösterdiğin yerde patlar.', r: 'Kontrol', k: .9, set: { type: 'hop', range: 13 }, seq: { p: 'aim', n: 1, dt: .1, r: 4.6 } },
    { n: 'Sisin Kalbi', d: 'Patlamaz: beş saniye seninle yürüyen dondurucu bir sis olur.', r: 'Yakın dövüş', k: .13, set: { type: 'orbit', radius: 4, count: 5, dur: 5, tick: .5 } },
    { n: 'Cam Kırığı', d: 'Önce dondurur, bir saniye sonra donanları paramparça eder.', r: 'Sürü', k: .45, set: {}, seq: { p: 'self', n: 1, wait: .95, r: 5.5, k: 1.6 } }],
  teleport: [
    { n: 'Kor Adımı', d: 'Işınlanmaz, yanarak geçersin: yolunda ateş bırakır.', r: 'Kaçış', k: 1, set: { type: 'dash', range: 8, el: 'fire', color: fr, trail: 3, trailDmg: .45 } },
    { n: 'Boş Kabuk', d: 'Geride bir kabuk bırakırsın: düşmanları kendine çeker, sonra patlar.', r: 'Kaçış', k: 1, set: {}, seq: { p: 'from', n: 3, dt: .4, r: 3.8, pull: 3, k: .9, flat: 1 } },
    { n: 'Gök Gürültüsü', d: 'Vardığın yere yıldırım gibi inersin: çevrendekiler sersemler.', r: 'Saldırı', k: 1, set: { el: 'lightning', color: st, stun: .8 }, seq: { p: 'self', n: 1, r: 4.2, k: 2.6, flat: 1, vis: 'bolt' } }],
  manashield: [
    { n: 'Kan Bedeli', d: 'Kalkan birikmez; her öldürdüğün düşman süresini uzatır.', r: 'Savunma', k: 1, act: { t: 'kill', ext: 1.2, step: 3 } },
    { n: 'Kıvılcım Zırhı', d: 'Sana vuran çarpılır: her darbe çevrene şimşek saçar.', r: 'Savunma', k: 1, act: { t: 'thorn', dmg: 1, radius: 3.6, el: 'lightning' } }],
  icearmor: [
    { n: 'Buzul Nabzı', d: 'Zırh her saniye soğuk bir dalga yayar.', r: 'Yakın dövüş', k: 1, act: { t: 'pulse', dmg: .9, radius: 4.6, every: 1, cyc: ['cold'] } },
    { n: 'Çığ Kabuğu', d: 'Yediğin darbeler buzda birikir; ikinci basışta çığ olup iner.', r: 'Savunma', k: 1, act: { t: 'store', dmg: 4.5, radius: 6, k: 5, el: 'cold' } }],
  s_prismatic: [
    { n: 'Kor Prizma', d: 'Kalkan yalnız ateş yayar ama iki kat hızlı.', r: 'Yakın dövüş', k: 1, act: { t: 'pulse', dmg: .95, radius: 4.6, every: .5, cyc: ['fire'] } },
    { n: 'Kırık Prizma', d: 'Işığı biriktirir, ikinci basışta boşaltır.', r: 'Savunma', k: 1, act: { t: 'store', dmg: 5, radius: 6.5, k: 5, el: 'fire' } }],
  meteor: [
    { n: 'Taş Sektiren', d: 'Meteor yere değer, sekerek yürür: önündeki hat boyunca beş çarpma.', r: 'Sürü', k: .42, set: { type: 'hop', range: 5 }, seq: { p: 'line', n: 5, gap: 3, dt: .22, r: 2.8, vis: 'rock' } },
    { n: 'Kutup Taşı', d: 'Gökten buz dağı iner: çarptığı yerdekiler donar kalır.', r: 'Kontrol', k: .8, set: { el: 'cold', color: ic, stun: 1.5, burn: null, slow: { pct: 60, dur: 3 } } },
    { n: 'Ağır Gök', d: 'Geç iner ama altındakileri kendine çeker. Kaçırırsan boşa gider.', r: 'Tek hedef', k: 1.9, set: { delay: 2.2, pull: 1, radius: 4.8 } }],
  lightning: [
    { n: 'Yürüyen Fırtına', d: 'Şimşekler senden uzağa doğru sırayla iner.', r: 'Sürü', k: .5, set: { type: 'hop', range: 3 }, seq: { p: 'line', n: 5, gap: 2.6, dt: .13, r: 2, vis: 'bolt' } },
    { n: 'Paratoner', d: 'Yere bir kazık çakarsın; gök beş saniye oraya vurur.', r: 'Bölge', k: .42, set: { type: 'hop', cd: 5 }, seq: { p: 'near', n: 9, dt: .55, r: 1.9, rad: 4.4, vis: 'bolt' } }],
  blizzard: [
    { n: 'Kış Pelerini', d: 'Fırtına seni izler: nereye gidersen kış oraya gelir.', r: 'Yakın dövüş', k: .8, set: { type: 'orbit', radius: 4.2, count: 6, dur: 7, tick: .5 } },
    { n: 'Dolu', d: 'Yavaşlatmaz, döver: iri buz parçaları yağar.', r: 'Sürü', k: 8, set: { type: 'barrage', count: 12, dur: 2.6, hitR: 1.9, radius: 4.6, slow: null } },
    { n: 'Gezgin Ayaz', d: 'Fırtına attığın yönde yürür ve önündekileri süpürür.', r: 'Kontrol', k: 1.1, set: { move: 2.6, radius: 3.4 } }],
  s_disint: [
    { n: 'Değirmen', d: 'Işın çevrende tam tur döner. Kuşatıldığında kullan.', r: 'Sürü', k: 1.1, set: { sweep: 6.283, ticks: 10, tickT: .11, range: 8 } },
    { n: 'Çatal Işık', d: 'Işın üçe ayrılır: geniş tutar, tek hedefe az vurur.', r: 'Sürü', k: .55, set: { fan: 3, fanA: .32, ticks: 4 } }],
  s_firewall: [
    { n: 'Kor Çemberi', d: 'Duvar kapanır: ortada kalan çıkamaz, çıkan yanar.', r: 'Bölge', k: .7, set: { type: 'hop' }, seq: { p: 'ring', n: 9, rad: 3.6, dt: .03, r: 1.3, cloud: 5, k: 1, at: 'aim' } },
    { n: 'Yürüyen Alev', d: 'Duvar durmaz, ileri yürür.', r: 'Sürü', k: 1.15, set: { walk: 3.2, dur: 3.2 } },
    { n: 'Kırağı Seti', d: 'Ateş yerine buzdan set: geçen ağırlaşır.', r: 'Kontrol', k: .7, set: { el: 'cold', color: ic, slow: { pct: 65, dur: 1.5 }, dur: 6 } }],
  s_icecone: [
    { n: 'Uzun Nefes', d: 'Tek üfleyiş değil: bir saniye boyunca üflersin, yürürken de.', r: 'Kontrol', k: .4, set: { breath: 5, breathT: .2 } },
    { n: 'Kırağı Mızrakları', d: 'Nefes katılaşır: beş mızrak deler geçer.', r: 'Sürü', k: .5, set: { type: 'proj', count: 5, speed: 22, size: .4, pierce: 1 } }],
  s_hydra: [
    { n: 'Tek Baş', d: 'Üç baş birleşir: ağır atar, attığı patlar.', r: 'Tek hedef', k: 2.6, set: { shots: 1, rate: 1.5, asz: 1.25, radius: 2.4, speed: 15 } },
    { n: 'Buz Hidrası', d: 'Baş sayısı beşe çıkar, yavaşlatır, az yakar.', r: 'Kontrol', k: .55, set: { shots: 5, el: 'cold', color: ic, slow: { pct: 35, dur: 1.5 } } }],
  s_orbs: [
    { n: 'Kor Kuşağı', d: 'Küreler genişler ve yanar: beş küre, uzak halka.', r: 'Sürü', k: .75, set: { count: 5, radius: 3.8, el: 'fire', color: fr } },
    { n: 'Salıverme', d: 'Küreler dönmez, düşman arar: dokuz kıvılcım sırayla çarpar.', r: 'Tek hedef', k: 2.1, set: { type: 'hop', range: 10 }, seq: { p: 'hunt', n: 9, dt: .16, r: 1.1, rad: 11 } }],
  s_frostwalk: [
    { n: 'Kırılan Ayna', d: 'Ayrıldığın yerde kalan buz suretin parçalanır.', r: 'Kaçış', k: 1, set: { trail: 0 }, seq: { p: 'from', n: 1, wait: .5, r: 4.2, k: 3, flat: 1 } },
    { n: 'Kızak', d: 'Işınlanmaz, kayarsın: daha uzun, yolunda buz.', r: 'Kaçış', k: 1, set: { type: 'dash', range: 13, trail: 4 } }],
  s_timewarp: [
    { n: 'Durmuş An', d: 'Zaman bir buçuk saniye tamamen durur; alan dardır.', r: 'Kontrol', k: 1.2, set: { radius: 4, stun: 1.5 } },
    { n: 'Hızlanan An', d: 'Zamanı düşmana değil kendine bükersin: 6 sn hız ve saldırı hızı.', r: 'Güçlenme', k: 1, set: { type: 'buff', buff: { dur: 6, moveSpeed: 25, atkSpd: 30 } } }],
  s_pylon: [
    { n: 'Buz Dikilitaşı', d: 'Şimşek yerine ayaz salar, yaklaşan ağırlaşır.', r: 'Kontrol', k: .8, set: { el: 'cold', color: ic, slow: { pct: 50, dur: 1.2 }, anm: 'Buz Dikilitaşı' } },
    { n: 'İkiz Direk', d: 'İki direk dikilir; aralarında durmak ölümdür.', r: 'Bölge', k: .62, set: { count: 2, radius: 4.6 } }],
  s_ballight: [
    { n: 'Uydu', d: 'Küre gitmez, çevrende döner.', r: 'Yakın dövüş', k: .24, set: { type: 'orbit', radius: 3, count: 1, dur: 6, tick: .3 } },
    { n: 'Bekleyen Fırtına', d: 'Gösterdiğin yerde asılı kalır ve orayı döver.', r: 'Bölge', k: .75, set: { move: 0, range: 13, radius: 3, dur: 4.5 } }],
  s_meteorshower: [
    { n: 'Daralan Halka', d: 'Taşlar dıştan içe düşer: ortada kalan kaçamaz.', r: 'Bölge', k: .3, set: { type: 'hop', range: 14 }, seq: { p: 'spiral', n: 14, rad: 6.5, dt: .11, r: 2.1, vis: 'rock', at: 'aim' } },
    { n: 'Kuyruklu Yıldız', d: 'Hepsi tek taş olur: bir kez, çok ağır.', r: 'Tek hedef', k: 1.15, set: { type: 'ground', delay: 1.4, radius: 4, burn: { dur: 3, pct: .4 } } }],
  s_glacier: [
    { n: 'Buz Kafesi', d: 'Yarık halka olur: içeridekiler donar, dışarıdakiler giremez.', r: 'Kontrol', k: .42, set: { type: 'hop' }, seq: { p: 'ring', n: 10, rad: 3.4, dt: .03, r: 1.7, at: 'aim', stun: 1.6 } },
    { n: 'Üç Yarık', d: 'Buz üç koldan yürür; yanlardan dolanan da donar.', r: 'Sürü', k: .5, set: { fan: 3, fanA: .4, range: 11 } }],
  s_stormchain: [
    { n: 'Kısa Devre', d: 'Az düşman bulursa kudurur: kalan sıçramalar son düşmana biner.', r: 'Tek hedef', k: .75, set: { jumps: 6, back: 1 } },
    { n: 'Fırtına Ağı', d: 'Düşman aramaz, yere yayılır: önünde altı yıldırım sırayla iner.', r: 'Sürü', k: .7, set: { type: 'hop', range: 5 }, seq: { p: 'near', n: 8, dt: .12, r: 2.2, rad: 5, vis: 'bolt' } }],
  firestorm: [
    { n: 'Kül Kasırgası', d: 'NİHAİ yürür: önüne kattığını yakar.', r: 'Sürü', k: 1.05, set: { move: 2.4, radius: 5 } },
    { n: 'Göğün Öfkesi', d: 'NİHAİ yıldırıma döner: sekiz saniye boyunca gök en yakına vurur.', r: 'Tek hedef', k: 2.4, set: { type: 'hop' }, seq: { p: 'hunt', n: 24, dt: .3, r: 1.8, rad: 13, vis: 'bolt' } }],
  s_ult: [
    { n: 'Kıyamet Değirmeni', d: 'NİHAİ ışın çevrende iki tur döner.', r: 'Sürü', k: 1, set: { sweep: 12.566, ticks: 20, tickT: .13, range: 12, width: 1.8 } },
    { n: 'Bin Yara', d: 'NİHAİ ışın beşe bölünür; önündeki bütün sürü ışıkta kalır.', r: 'Sürü', k: .5, set: { fan: 5, fanA: .3, width: 1.2 } }],
  v_s_ray: [
    { n: 'Ejder Nefesi', d: 'Biriken güç ışın olmaz: önünü baştan başa yakan kısa bir nefes olur. Sürünün dibine sokul.', r: 'Sürü', k: .8, set: { shape: 'cone', range: 8, arc: 1.35, el: 'fire', color: fr } },
    { n: 'Göğün Yumruğu', d: 'Doldurduğun güç gösterdiğin yere gökten iner ve oradakileri dondurur.', r: 'Kontrol', k: .9, set: { shape: 'slam', range: 14, radius: 4.2, el: 'cold', slow: { pct: 60, dur: 2.5 }, stun: 1, color: ic } }],
  v_s_sigil: [
    { n: 'Ayaz Mührü', d: 'Mühür yakmaz, ağırlaştırır: mühürlüler yavaş yürür, patladığında oldukları yerde donar.', r: 'Kontrol', k: .8, set: { el: 'cold', radius: 5, slow: { pct: 45, dur: 3 }, stun: 1.2, color: ic } },
    { n: 'Tek İsim', d: 'Mühür yalnız bir düşmana kazınır ama iki kat derine iner. Boss avcısının tercihi.', r: 'Tek hedef', k: 1.1, set: { single: 1, max: 16, dur: 9 } }],
  v_s_twin: [
    { n: 'Patlayan Kabuk', d: 'İkizin becerini daha az tekrarlar; yer değiştirdiğinde geride kalan beden patlar ve savurur.', r: 'Kaçış', k: 1.8, set: { sw: 'end', echo: .25, el: 'fire', radius: 5, push: 9, color: fr } },
    { n: 'Ayaz İkizi', d: 'Yer değiştirdiğin an, iki ucun ortasındaki herkes donar.', r: 'Kontrol', k: .9, set: { sw: 'mid', echo: .35, el: 'cold', radius: 5, stun: 1.6, slow: { pct: 50, dur: 3 }, color: ic } }],
  v_s_shards: [
    { n: 'Kış Tacı', d: 'Sivriler dört bir yanına saplanır; geri dönerken ortadaki seni değil, çevreni biçer.', r: 'Yakın dövüş', k: .8, set: { arc: 6.6, count: 10, range: 7 } },
    { n: 'Üç Mızrak', d: 'Yedi sivri yerine dar hatta üç ağır mızrak: uzaktaki tek hedefi gidişte de dönüşte de deler.', r: 'Tek hedef', k: 1.5, set: { arc: .16, count: 3, range: 15 } }],
};
/** Becerinin görevi: oyuncu ne zaman basacağını tek bakışta görsün */
export const ROLE27 = { k_s_ember: 'Tek hedef', k_s_wave: 'Kontrol', k_s_grip: 'Kontrol', k_s_ash: 'Kaçış', k_s_rock: 'Sürü', k_b_rend: 'Tek hedef', k_h_arrow: 'Tek hedef', k_p_blade: 'Tek hedef', k_n_spear: 'Tek hedef', k_c_seal: 'Tek hedef', k_m_point: 'Tek hedef', k_m_hundred: 'Tek hedef', k_k_cut: 'Tek hedef', k_t_static: 'Tek hedef', k_d_seed: 'Tek hedef', k_a_oil: 'Tek hedef', k_b_axe: 'Kontrol', k_h_rope: 'Kontrol', k_p_hook: 'Kontrol', k_n_hands: 'Kontrol', k_c_oath: 'Kontrol', k_m_kick: 'Kontrol', k_k_pool: 'Kontrol', k_k_stake: 'Kontrol', k_t_twister: 'Kontrol', k_d_roots: 'Kontrol', k_a_foam: 'Kontrol', k_a_gold: 'Kontrol', k_b_rift: 'Sürü', k_b_howl: 'Sürü', k_h_recall: 'Sürü', k_p_pop: 'Sürü', k_n_ava: 'Sürü', k_c_shield: 'Sürü', k_c_hammer: 'Sürü', k_m_palm: 'Sürü', k_k_spear: 'Sürü', k_k_harvest: 'Sürü', k_t_sky: 'Sürü', k_d_bear: 'Sürü', k_a_spark: 'Sürü', k_a_keg: 'Sürü', k_h_spikes: 'Bölge', k_p_flies: 'Bölge', k_p_pool: 'Bölge', k_c_ground: 'Bölge', k_m_bell: 'Bölge', k_t_rod: 'Bölge', k_d_forest: 'Bölge', k_b_bull: 'Kaçış', k_h_roll: 'Kaçış', k_t_leap: 'Kaçış', k_n_raise: 'Güçlenme', k_d_pack: 'Güçlenme', k_n_wall: 'Savunma', firebolt: 'Tek hedef', iceshard: 'Kontrol', s_arcbolt: 'Sürü', s_frostray: 'Kontrol', fireball: 'Sürü', arcorb: 'Kontrol', chainlight: 'Sürü', frostnova: 'Kontrol', teleport: 'Kaçış', manashield: 'Savunma', icearmor: 'Savunma', s_prismatic: 'Güçlenme', meteor: 'Sürü', lightning: 'Tek hedef', blizzard: 'Bölge', s_disint: 'Tek hedef', s_firewall: 'Bölge', s_icecone: 'Kontrol', s_hydra: 'Tek hedef', s_orbs: 'Yakın dövüş', s_frostwalk: 'Kaçış', s_timewarp: 'Kontrol', s_pylon: 'Bölge', s_ballight: 'Sürü', s_meteorshower: 'Sürü', s_glacier: 'Kontrol', s_stormchain: 'Sürü', firestorm: 'Sürü', s_ult: 'Tek hedef', v_s_ray: 'Tek hedef', v_s_sigil: 'Güçlenme', v_s_twin: 'Güçlenme', v_s_shards: 'Sürü' };
/** Mühür Yuvası: çubukta yeri olmayan bir beceri pasif olarak yaşar, kendi koşulunda kendiliğinden çıkar.
 *  on: kill öldürünce · hurt darbe alınca · spend kaynak harcadıkça · dodge kaçış kullanınca · crit kritikte */
export const SEALS = {
  fireball: { on: 'kill', p: .3, cd: 1, k: .6, d: 'Öldürdüğün düşman %30 ihtimalle Ateş Topu gibi patlar.' },
  meteor: { on: 'crit', p: .12, cd: 4, k: .6, d: 'Kritik vuruşların bazen gökten meteor indirir.' },
  lightning: { on: 'crit', p: .3, cd: 1, k: 1, d: 'Kritik vurduğun düşmana yıldırım düşer.' },
  frostnova: { on: 'hurt', p: 1, cd: 10, k: .6, low: .5, d: 'Canın yarının altındayken darbe alırsan Buz Novası kendiliğinden patlar.' },
  chainlight: { on: 'spend', n: 100, k: .8, d: 'Her 100 mana harcadığında Zincir Şimşek kendiliğinden çıkar.' },
  s_hydra: { on: 'spend', n: 200, k: .8, d: 'Her 200 mana harcadığında yanına bir Hidra çıkar.' },
  s_firewall: { on: 'dodge', cd: 5, k: .8, d: 'Kaçış becerisi kullanınca vardığın yerde Ateş Duvarı yükselir.' },
  s_orbs: { on: 'kill', n: 12, k: .8, d: 'Her 12 öldürmede Arkan Küreler çevrende dönmeye başlar.' },
  blizzard: { on: 'spend', n: 160, k: .7, d: 'Her 160 mana harcadığında hedefinde Kar Fırtınası başlar.' },
  s_ballight: { on: 'crit', p: .15, cd: 3, k: .7, d: 'Kritik vuruşların bazen bir Yıldırım Küresi bırakır.' },
  teleport: { on: 'hurt', p: 1, cd: 25, k: 1, low: .3, d: 'Canın %30 altına inince kendiliğinden güvenli yere ışınlanırsın.' },
  s_glacier: { on: 'dodge', cd: 8, k: .5, d: 'Kaçış becerisi kullanınca baktığın yöne Buzul Yarığı açılır.' },
};
Object.assign(FORMS, yollar(ROLE27)); // v31: 55 takım becerisi de yol seçer
export const FORM_RANK = 5, SEAL_LV = 15;
/** ':0' gibi dönüşüm kayıtları SKILLS'in prototipinde durur: SKILLS[k] bulur, döngüler görmez */
export function hideIn(T, F) { const P = {}; for (const k in F) Object.defineProperty(P, k, { value: F[k], enumerable: false }); Object.setPrototypeOf(T, P); }
/** dönüşümleri gerçek beceri kayıtlarına çevirir: 'fireball:0' … */
export function buildForms(SKILLS) {
  const F = {}, bal = (k, i) => FBAL[k + ':' + i] || 1; for (const [k, L] of Object.entries(FORMS)) { const b = SKILLS[k]; if (!b) throw new Error('dönüşüm: beceri yok ' + k);
    L.forEach((f, i) => { F[k + ':' + i] = { ...b, ...f.set, name: f.n, desc: f.d, role: f.r, base: k, form: i, dmg: b.dmg ? +(b.dmg * f.k * bal(k, i)).toFixed(3) : b.dmg, ...(f.set?.trailDmg ? { trailDmg: f.set.trailDmg * bal(k, i) } : {}), ...(f.act ? { act: f.act } : {}), ...(f.seq ? { seq: f.seq.flat ? { ...f.seq, k: f.seq.k * bal(k, i) } : f.seq } : {}) }; }); }
  return F; }
