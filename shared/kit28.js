// v28 başlangıç takımları: her sınıfın çubuğu baştan. Kural: her beceri düşmanda ya da yerde KALAN, gözle görülen bir iz bırakır ve takımdaki başka bir beceri o izi kullanır.
// Kurallar server/kit28.js, görünüş client/kit28.js
const S = (type, name, unlock, cd, cost, dmg, color, snd, o, desc) => ({ name, icon: '✦', type, unlock, cd, ...(cost ? { cost } : {}), dmg, color, snd, ...o, desc, k28: 1 });
const X = (name, unlock, cd, cost, dmg, color, o, desc) => S('x28', name, unlock, cd, cost, dmg, color, '', o, desc);
export const SK28 = {
  k_s_ember: S('proj', 'Kor Savurma', 1, 0, 0, 1.3, 0xff7a2a, 'k_ember', { basic: 1, gen: 3, speed: 21, size: .45, el: 'fire', ember: 1 }, 'Korlar düşmana SAPLANIR ve yanar kalır. Üçüncü kor onu tutuşturur: alev alan düşman kaçışır, değdiğini de yakar.'),
  k_s_wave: S('icewave', 'Donan Dalga', 1, 6, 18, 2.6, 0x9adcff, '', { el: 'cold', rows: 6, range: 11, width: 1.7, ice: 3.2, shard: 1.5 }, 'Önünde yerden sıra sıra buz yükselir; yakalanan BUZ HEYKELİNE döner. Heykele vur: parçalanır, kırıkları çevresini deler. Boss donmaz, ağırlaşır ve sıradaki ateşten 1,6 kat yer.'),
  k_s_grip: S('grab', 'Görünmez El', 3, 7, 16, 3.4, 0xb08aff, 'k_grip', { range: 12, radius: 3.2, reach: 13, grip: 1 }, 'Bir düşmanı havaya kaldırırsın; ikinci basışta nişan aldığın yere FIRLATIRSIN. Fırlattığın buz heykeli bomba gibi parçalanır, yanan düşman düştüğü yeri tutuşturur.'),
  k_s_ash: S('ashstep', 'Kül Adımı', 5, 7, 14, 1.1, 0xff8a4a, '', { el: 'fire', range: 9, trail: 3, decoy: 2.6, radius: 3 }, 'Küle dönüp ileri geçersin. Geride YANAN bir iz ve kül suretin kalır; düşmanlar surete saldırır, suret dağılırken patlar.'),
  k_s_rock: S('boulder', 'Düşen Dağ', 8, 12, 34, 7.5, 0xff6a2a, '', { el: 'fire', range: 13, radius: 3.4, delay: .8, stay: 9, roll: 15, reach: 17 }, 'Gökten kor hâlinde bir kaya iner ve YERDE KALIR. İkinci basışta nişan aldığın yöne yuvarlanır: ezer, savurur, heykelleri kırar, duvarda paramparça olur.'),

  // ---------- Barbar: açık yara / yarık
  k_b_rend: S('melee', 'Yarık Vuruş', 1, 0, 0, 1.25, 0xc22a1a, 'k_rend', { basic: 1, gen: 9, range: 2.9, arc: 2.2, el: 'phys', mk: 'yara', mx: 5, mt: 8 }, 'Her vuruş gövdede AÇIK YARA bırakır (en çok 5). Yaralar Balta Saplama ve Kan Çığlığı için birikir.'),
  k_b_axe: X('Balta Saplama', 1, 5, 14, 2.6, 0xd04a2a, { el: 'phys', range: 12, stay: 6 }, 'Baltan ilk düşmana SAPLANIP KALIR. İkinci basışta geri çağır: yaraları söker, yol üstündeki herkesi biçer, sapladığını önüne savurur.'),
  k_b_rift: X('Yeri Yar', 3, 9, 22, 2.8, 0xb06a3a, { el: 'earth', range: 10, width: 1.3, stay: 5 }, 'Önünde yer AÇILIR ve açık kalır. İçine düşen beline kadar sıkışır; sıkışana inen her vuruş fazladan yara açar.'),
  k_b_bull: X('Uçuruma Sür', 5, 8, 16, 2.4, 0xd88a4a, { el: 'phys', range: 9.5, radius: 1.7 }, 'Omuz atarak koşar, önüne geleni SÜRÜKLERSİN. Duvara çarptırırsan ezilir, yarığa sürüklersen içine düşer.'),
  k_b_howl: X('Kan Çığlığı', 8, 12, 30, 2.2, 0xe02a1a, { el: 'blood', radius: 8 }, 'Haykırırsın: bütün açık yaralar FIŞKIRIR, kan yerden sana akar ve canını doldurur. Yara ne kadar çoksa patlama o kadar ağır.'),
  // ---------- İblis Avcısı: saplı ok / ip
  k_h_arrow: S('proj', 'İğneli Ok', 1, 0, 0, 1.05, 0xd8c8a0, 'arrow', { basic: 1, gen: 6, speed: 30, size: .25, el: 'phys', mk: 'ok', mx: 8, mt: 11, thru: 4 }, 'Oklar gövdede SAPLI KALIR (en çok 8); Ok Çekilişi hepsini söker. ÖLDÜREN ok durmaz, öndeki düşmana döner.'),
  k_h_rope: X('İp Oku', 1, 7, 14, 1.8, 0xc8a878, { el: 'phys', range: 14, radius: 7, tie: 6 }, 'İki düşmanı halatla BİRBİRİNE BAĞLAR ve çarpıştırır. Bağlıyken biri savrulunca öteki de gider, birine vurduğun hasarın %40\'ı ötekine geçer.'),
  k_h_spikes: X('Çivi Tarlası', 3, 9, 18, 1.7, 0x9aa0a8, { el: 'phys', range: 13, radius: 2.8, stay: 8 }, 'Yere demir çiviler saçarsın. Üstünde yürüyen yavaşlar ve kanar; üstüne SAVRULAN üç kat yer.'),
  k_h_roll: X('Barut Taklası', 5, 7, 12, 3.4, 0xff8a3a, { el: 'fire', range: 6, radius: 3.2, stay: 2.6 }, 'Geri takla atar, yerinde fitili yanan BARUT KESESİ bırakırsın. Yanındaki düşmana ok saplarsan hemen patlar.'),
  k_h_recall: X('Ok Çekilişi', 8, 9, 26, 1.3, 0xffd890, { el: 'phys', radius: 16 }, 'Düşmanlara saplı BÜTÜN OKLAR sana geri fırlar: çıktığı bedeni yırtar, yolundakini deler.'),
  // ---------- Veba Şövalyesi: çıban / irin gölü
  k_p_blade: S('melee', 'Çıban Kesiği', 1, 0, 0, 1.15, 0x9ab03a, 'k_wet', { basic: 1, gen: 8, range: 2.8, arc: 2, el: 'poison', mk: 'ciban', mx: 5, mt: 9 }, 'Kestiğin yerde ÇIBAN şişer, her vuruşta büyür (en çok 5). Patlat hepsini açar.'),
  k_p_flies: X('Sinek Bulutu', 1, 9, 16, 1.5, 0x5a5a30, { el: 'poison', range: 12, radius: 1.8, stay: 7 }, 'Et sinekleri en çok çıbanlı düşmana KONAR, onu yer ve yeni çıban açar. Ölünce sıradakine uçar.'),
  k_p_pool: X('İrin Gölü', 3, 10, 20, 1.5, 0x8a9a2a, { el: 'poison', range: 11, radius: 3.2, stay: 7 }, 'Yere irin kusarsın; göl KAYGANDIR. Giren ayakta duramaz, kayıp düşer ve çürür.'),
  k_p_hook: X('Paslı Çengel', 5, 7, 14, 2.8, 0xa0784a, { el: 'phys', range: 12 }, 'Zincirli kanca düşmanı söküp getirir. Yerde irin gölün varsa düşmanı GÖLE sürükler.'),
  k_p_pop: X('Patlat', 8, 10, 30, 2.2, 0xc8d040, { el: 'poison', radius: 14, splash: 2.4 }, 'Bütün çıbanlar sırayla PATLAR. İrin sıçrayan komşuda yeni çıban çıkar; göldekiler daha ağır patlar.'),
  // ---------- Nekromant: ceset / kemik
  k_n_spear: S('proj', 'Kaburga Çivisi', 1, 0, 0, 1.4, 0xd8d0b0, 'k_bone', { basic: 1, gen: 4, speed: 22, size: .35, el: 'death', mk: 'kemik', mx: 4, mt: 9 }, 'Kemik kıymıkları gövdede KALIR (en çok 4). Kemik Duvar patlarken kıymıklı düşman daha çok yer.'),
  k_n_hands: X('Mezar Elleri', 1, 8, 16, 1.4, 0x8ab070, { el: 'death', range: 12, radius: 3, stay: 3.6 }, 'Yerden ölü eller çıkar, içindekileri bacağından TUTAR ve kıpırdatmaz.'),
  k_n_raise: X('Ceset Kaldır', 3, 8, 20, 1.1, 0x9ad070, { el: 'death', radius: 11, count: 4, dur: 14 }, 'Yerdeki cesetler ayağa kalkıp SENİN İÇİN savaşır (en çok 4). Kalkarken çevresine kemik kıymığı saplar. Ceset yoksa mezardan iki iskelet çıkar.'),
  k_n_wall: X('Kemik Duvar', 5, 10, 20, 3, 0xe0d8b8, { el: 'death', range: 8, length: 7, stay: 6 }, 'Kaburgalardan bir duvar yükselir, düşman GEÇEMEZ. İkinci basışta duvar düşmanın üstüne patlar.'),
  k_n_ava: X('Ceset Çığı', 8, 12, 32, 4.2, 0x9a5a4a, { el: 'death', reach: 14, roll: 11, radius: 1.3 }, 'Cesetler birleşip YUVARLANAN bir et yığını olur; yoldaki cesetleri de alıp büyür, sonunda dağılıp yeni ceset bırakır.'),
  // ---------- Haçlı: mühür / kutsal zemin
  k_c_seal: S('melee', 'Mühür Darbesi', 1, 0, 0, 1.8, 0xffd070, 'k_seal', { basic: 1, gen: 8, range: 2.9, arc: 1.9, el: 'phys', mk: 'muhur', mx: 3, mt: 10 }, 'Vurduğun düşmanın başında ışıyan MÜHÜR belirir (en çok 3). Kalkan mühürlüyü bulur, çekiç mühürlüye iner.'),
  k_c_shield: X('Kalkan Fırlat', 1, 6, 14, 1.7, 0xffe0a0, { el: 'phys', range: 13, hops: 6 }, 'Kalkanın mühürlüden mühürlüye SEKER ve sana döner. Mühürlüyü sersemletir.'),
  k_c_oath: X('Zincirli Yemin', 3, 9, 18, 1.6, 0xffc850, { el: 'phys', range: 12, radius: 7, tie: 6, count: 3 }, 'Üç düşmanı ışık zinciriyle BAĞLAR. Uzaklaşamazlar ve birine vurduğunun yarısı ötekilere geçer.'),
  k_c_ground: X('Kutsal Zemin', 5, 11, 20, 1.2, 0xffe8b0, { el: 'phys', range: 9, radius: 4, stay: 8 }, 'Taşlar ışıldar. Üstünde duran sen ve dostların İYİLEŞİR, düşmanlar mühürlenir ve yanar.'),
  k_c_hammer: X('Hüküm Çekici', 8, 11, 32, 3, 0xffd890, { el: 'phys', range: 12, radius: 14 }, 'Gökten her MÜHÜRLÜNÜN üstüne dev bir çekiç iner. Mühür çoksa ağır, kutsal zemindeyse daha ağır.'),
  // ---------- Keşiş: basınç noktası / çan
  k_m_point: S('melee', 'Basınç Noktası', 1, 0, 0, 1.15, 0x9adcd0, 'k_palm', { basic: 1, gen: 7, range: 2.5, arc: 1.7, el: 'phys', mk: 'nokta', mx: 6, mt: 9 }, 'Yumruğun gövdede ışıyan BASINÇ NOKTASI bırakır (en çok 6). Bin Avuç hepsini patlatır.'),
  k_m_kick: X('Gölge Tekmesi', 1, 6, 12, 1.5, 0xb0f0e0, { el: 'phys', range: 10, hops: 5 }, 'Noktası olan düşmandan düşmana UÇARSIN. Çana doğru basarsan çanı tekmelersin.'),
  k_m_bell: X('Tapınak Çanı', 3, 12, 20, 2.6, 0xc89a50, { el: 'phys', range: 11, radius: 2.4, ring: 6.5, delay: .5, stay: 9 }, 'Gökten dev bir ÇAN iner ve kalır. Ona tekme atar ya da düşman çarptırırsan ÇALAR: dalgası sersemletir ve nokta bırakır.'),
  k_m_palm: X('Rüzgâr Eli', 5, 7, 14, 2.2, 0xd0fff0, { el: 'phys', radius: 7.5, arc: 1.3 }, 'Avucundan çıkan rüzgâr düşmanları UÇURUR. Duvara çarpan ezilir, çana çarpan çanı çaldırır.'),
  k_m_hundred: X('Bin Avuç', 8, 10, 30, 1.1, 0xfff0b0, { el: 'phys', radius: 10 }, 'Bütün basınç noktaları art arda PATLAR. Ne kadar nokta, o kadar yumruk.'),
  // ---------- Kan Şövalyesi: kan ipi / mızrak
  k_k_cut: S('melee', 'Damar Kesiği', 1, 0, 0, 1.3, 0xb0101a, 'k_rend', { basic: 1, gen: 7, range: 2.9, arc: 2, el: 'blood', heal: .006, mk: 'ip', mx: 3, mt: 8 }, 'Kestiğin düşmanla aranda KAN İPİ kalır. İp durdukça ondan sana can akar.'),
  k_k_spear: X('Çivileyen Kan', 1, 5, 10, 2.6, 0xd01824, { el: 'blood', range: 12, stay: 10, hp: .04 }, 'Kendi kanından (canının %4\'ü) mızrak atarsın. Yolundakileri deler, sonunda YERE DİKİLİ kalır (en çok 3).'),
  k_k_pool: X('Kana Dalış', 3, 9, 16, 2.4, 0x8a0a14, { el: 'blood', range: 10, radius: 2.8, stay: 4 }, 'Kana dönüp yere BATAR, nişan aldığın yerden fışkırırsın. Battığın yerdeki göl düşmanı yakar.'),
  k_k_stake: X('Kan Kazığı', 5, 9, 18, 2.7, 0xc01420, { el: 'blood', radius: 13 }, 'İpleri çekersin: bağlı düşmanlar en yakın mızrağa sürüklenip KAZIĞA oturur. Mızrak yoksa ayağına gelirler.'),
  k_k_harvest: X('Kızıl Hasat', 8, 11, 28, 2.6, 0xe0202a, { el: 'blood', radius: 14 }, 'Bütün kan ipleri birden KOPAR, her biri canını doldurur. Yerdeki mızraklar da patlar.'),
  // ---------- Fırtına Savaşçısı: yük / yıldırım direği
  k_t_static: S('melee', 'Statik Kesik', 1, 0, 0, 1.35, 0x8ac8ff, 'k_spark', { basic: 1, gen: 7, range: 3, arc: 2.5, el: 'lightning', mk: 'yuk', mx: 5, mt: 9 }, 'Kestiğin düşmanda YÜK birikir, üstünde kıvılcım gezer. Beşinci yükte yıldırım komşulara atlar.'),
  k_t_rod: X('Yıldırım Direği', 1, 7, 16, 1.2, 0x9ad0ff, { el: 'lightning', range: 11, radius: 6.5, stay: 11 }, 'Yere demir direk ÇAKARSIN (en çok 3). Çevresindekileri çarpar ve yükler.'),
  k_t_twister: X('Yutan Kasırga', 3, 10, 20, 1.3, 0xa8b8c0, { el: 'phys', radius: 2.2, stay: 4.5, roll: 4.2 }, 'Yürüyen bir hortum hafif düşmanları HAVADA döndürüp taşır. Direğe değerse elektriklenir.'),
  k_t_leap: X('Şimşek Atlayışı', 5, 7, 14, 2.4, 0xb0e0ff, { el: 'lightning', range: 11, radius: 3 }, 'Yıldırım olup atlarsın. Direğe yakın basarsan DİREĞE inersin ve direk boşalır: alan ve hasar büyür.'),
  k_t_sky: X('Gök Yarılması', 8, 12, 32, 2.8, 0xd8f0ff, { el: 'lightning', range: 12, radius: 15 }, 'Gökten her yüklü düşmana ve her direğe art arda YILDIRIM iner. Yük çoksa ağır iner.'),
  // ---------- Druid: tohum / kök
  k_d_seed: S('proj', 'Tohum', 1, 0, 0, 1.25, 0x8aa84a, 'k_seed', { basic: 1, gen: 4, speed: 22, size: .3, el: 'poison', mk: 'tohum', mx: 3, mt: 11 }, 'Dikenli tohum ete EKİLİR ve filizlenir (en çok 3). Kurtlar kokusuna koşar, Orman Uyanışı onu ağaca çevirir.'),
  k_d_roots: X('Kök Pençe', 1, 8, 16, 1.4, 0x6a8a3a, { el: 'earth', range: 12, radius: 3.2, stay: 3.6 }, 'Yerden kalın KÖKLER çıkar, içindekileri sarıp tutar ve tohum eker.'),
  k_d_pack: X('Av Sürüsü', 3, 11, 20, .9, 0xb0b8a0, { el: 'phys', count: 3, dur: 11 }, 'Üç hayalet kurt gelir; TOHUMLU düşmanı kovalar ve ona iki kat ağır dişler.'),
  k_d_bear: X('Ayı Hücumu', 5, 9, 18, 3, 0xa89060, { el: 'earth', reach: 11, roll: 13, radius: 1.9 }, 'Dev bir ayı ruhu önündekileri savurarak koşar. Köke tutulmuşları köküyle birlikte SÖKER.'),
  k_d_forest: X('Orman Uyanışı', 8, 12, 32, 2.8, 0x7ab04a, { el: 'earth', range: 12, radius: 14, stay: 6 }, 'Her tohum düşmanın altından AĞAÇ olup fışkırır, onu havaya kaldırır. Ağaçlar kalır ve dallarıyla kırbaçlar.'),
  // ---------- Simyacı: yağ / fıçı
  k_a_oil: S('proj', 'Yağ Şişesi', 1, 0, 0, .95, 0x6a5a2a, 'k_glass', { basic: 1, gen: 6, speed: 20, size: .3, radius: 1.4, el: 'phys', mk: 'yag', mx: 3, mt: 9 }, 'Şişe kırılır, düşman ve yer YAĞLANIR. Yağ tek başına zararsızdır; kıvılcımı bekler.'),
  k_a_spark: X('Çakmak', 1, 6, 14, 1.7, 0xff9a3a, { el: 'fire', radius: 7.5, arc: 1.3 }, 'Kıvılcım saçarsın. Yağlı düşman TUTUŞUR, yerdeki yağ gölleri birbirini yakar, fıçılar patlar.'),
  k_a_foam: X('Dondurucu Köpük', 3, 9, 18, 2, 0xc8e8e8, { el: 'cold', range: 11, radius: 2.8, stay: 2.8, kab: 4.5, kabP: 45 }, 'Köpük şişip SERTLEŞİR, düşman içinde sıkışır. Köpüğe ateş verirsen buhar patlar. Üstüne sıçrayan köpük KABUK olur: 4,5 sn boyunca aldığın hasar %45 azalır.'),
  k_a_keg: X('Barut Fıçısı', 5, 9, 18, 4, 0xd07030, { el: 'fire', range: 10, radius: 3.4, stay: 10, roll: 11, reach: 14 }, 'Yere bir fıçı koyarsın. İkinci basışta nişan aldığın yöne YUVARLANIR ve patlar; yakındaki yağı da yakar.'),
  k_a_gold: X('Altına Çevir', 8, 13, 32, 3.4, 0xffc83a, { el: 'phys', range: 11, radius: 2.8, stay: 3.2 }, 'Düşmanlar ALTIN HEYKEL olur. Süre dolunca ya da ölünce parçalanır, kırıkları çevreyi biçer ve yere altın saçar.'),
};
export const KIT28 = { sorc: ['k_s_ember', 'k_s_wave', 'k_s_grip', 'k_s_ash', 'k_s_rock'] };
for (const [c, l] of Object.entries({ barb: 'b', hunter: 'h', plague: 'p', necro: 'n', crusader: 'c', monk: 'm', bloodknight: 'k', tempest: 't', druid: 'd', alch: 'a' })) KIT28[c] = Object.keys(SK28).filter(k => k.startsWith(`k_${l}_`));
export const T28 = new Set(['icewave', 'ashstep', 'boulder', 'x28']);
