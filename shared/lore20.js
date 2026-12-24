// v20 Masal Kitabı: Baba evladına anlatır. Yedi mühür = yedi günah = yedi bekçi (bölüm bosları).
// Gösterim: bölgeye/boss'a ilk girişte masal kartı (client), sonra 🏆 panelinde "📖 Masal Kitabı" sekmesi.
export const PROLOGUE = { t: 'Masalın Başı', s: 'Gel otur evlat, ateş sönmeden anlatayım. Bir zamanlar Kül Diyarı yeşildi; yedi kral yedi günahını yedi mühre bağlamış, mühürleri yerin altına gömmüşlerdi. Sonra kül yağmaya başladı. Mühürler birer birer çatladı, günahlar uyandı. Bizim kervan, Son Kervan, o diyarın son ışığıydı… ve sen, kapısından giren o yorgun yabancıydın.' };

export const ZONE_LORE = {
  town: { t: 'Son Kervan', s: 'Kervan yürümeyi bırakalı yedi yıl oldu evlat. Arabalar çember olup duvara döndü, çadırlar eve. Darius\'un muhafızları gece nöbet tutar, Mirela tüccarlığı bırakmaz, Hagan\'ın örsü hiç susmaz. Ozan Kerem her akşam aynı türküyü söyler: "Kül diner, yol açılır." Kimse inanmaz ama herkes dinler.' },
  wilds: { t: 'Küllü Ovalar', s: 'Eskiden buğday tarlasıydı buralar. Şimdi rüzgâr kül taşır, kül kemik örter. Altı bölgeye ayrıldı ova: her birinde bir mührün zehri kendi yaratığını doğurdu. Yolunu kaybedersen ateş kokusunu takip et, kervanın ocağı hep yanar.' },
  d1: { t: 'Çürük Mahzen', s: 'Kervanın şaraphanesiydi. Kıtlık yılında kapısı kilitlendi; içeride ne olduğunu bir tek aşçı Gorvan bilirdi. Açlık mührü bu mahzenin taşına gömülüydü. Merdivenler aşağı indikçe soğuk artar, koku ağırlaşır… ve bir kanca sesi yankılanır.' },
  d5: { t: 'Çürümüş Bataklık', s: 'Bataklık bir zamanlar şifa otlarıyla doluydu; köylüler oraya hastalarını götürürdü. Gurur mührü suyun dibinde parladıkça otlar mantara, mantarlar dişe döndü. Basma o kabarcıklara evlat; her biri birinin son nefesidir.' },
  d2: { t: 'Kemik Katakombu', s: 'Eski kralların mezarı. Duvarlardaki her kemik bir isim taşır, her isim bir ninni bilir. Keder mührü kraliçe Ysolde\'nin tabutunun altındaydı. Geceleri katakombdan bir anne sesi yükselir: çocuklarını çağırır, ama çocukları çoktan toprak oldu.' },
  d4: { t: 'Donmuş Mağaralar', s: 'Dağın içinde, güneşin hiç ulaşmadığı bir saray. Soğuk mührü buzun kalbine gömüldü ve buz büyüdü, büyüdü… Mağaraya giren nefesini duyar, sonra nefesinin donduğunu görür. Kral Hrimvald orada tahtında oturur; yüz yıldır kımıldamadığı söylenir.' },
  d3: { t: 'Cehennem Kapısı', s: 'Burası bir kapı değil evlat, bir yara. Öfke mührü kırıldığında yer yarıldı ve yarıktan ateş taştı. Tarikat bu kapıya "Kurtuluş" der. Kapının ardındaki şey kurtuluş değil; Azgarath\'tır, öfkenin ta kendisi.' },
  d6: { t: 'Ejder Yuvası', s: 'Kül dağının tepesinde, kemiklerden örülmüş bir yuva. Kibir mührü bir ejderin göğsüne gömüldü; ejder kendini tanrı sandı. Yuvaya çıkan yol, ejderin yaktığı köylerin küllerinden geçer. Rüzgâr orada bile sıcaktır.' },
  d7: { t: 'Kül Tahtı', s: 'Yedinci mühür bir taçtır. Taçı takan Kül Kralı Moragh, diyarın ilk kralıydı; halkını kurtarmak için altı günahı kendi kalbinde toplamaya kalktı. Kalbi kül oldu, tahtı kül oldu, diyarı kül oldu. Masalın sonu burada evlat… ya da yeni masalın başı.' },
  raid: { t: 'Kanlı Kuyu', s: 'Mühürler kırıldıkça akan kan bir yere toplanmalıydı. Toplandığı yer bu kuyudur. Dibinde Malgor yaşar; mühür bekçilerinin bıraktığı ruhları yer, her haftaya bir ruh daha. Tek başına inme evlat, kuyu yalnızları sever.' },
  cave: { t: 'Gizli Mağara', s: 'Haritada yoktur, kervanda adı fısıldanır. Kül Savaş Lordu ordusunu burada saklar, hazinesini burada sayar. Girdiysen sessiz ol; mızrak sesleri yaklaşıyorsa çok geç kalmışsındır.' },
  rift: { t: 'Kırık Diyar', s: 'Mühürler çatladığında dünya da çatladı. Çatlaklardan biri seni başka bir diyara götürür: her girişte değişen, sonu gelmeyen bir yer. Orada zaman da kırıktır; ne kadar derine inersen o kadar güçlü dönersin… dönebilirsen.' },
  ds: { t: 'Şeytan Meydanı', s: 'Kül Kralı\'nın ordusu yirmi dakikada bir bu meydanda toplanır. Kervanın cesurları da öyle. Dalga dalga gelirler; en sonunda Savaş Lordu iner. Meydanı tutanın adı türkülere geçer.' },
  bc: { t: 'Kan Kalesi', s: 'Gorvan ölmeden önce kalesini kanla mühürledi. Her gün bir kez kapısı açılır, içinde kancalı gölgesi yeniden doğar. Heykeli kırmadan çıkan olmadı evlat; kırıp çıkanı da Gorvan hiç unutmaz.' },
  arena: { t: 'Kan Arenası', s: 'Muhafızlar kılıç talimini burada yapardı. Şimdi kervanın gençleri birbirini sınar. Kural tek: düşen kalkar, kalkan bir daha dener.' },
  equal: { t: 'Eşitler Meydanı', s: 'Burada zırh susar, yalnız el konuşur. Kervanın yaşlıları der ki: gerçek güç, kılıcın değil elin hüneridir.' },
  pvp: { t: 'Düello Alanı', s: 'İki kişi, bir çember. Kervanda kavga yasaktır; o yüzden kavgalar burada biter.' },
};

// Ovanın altı bölgesi (D.REGIONS ile aynı sıra)
export const REGION_LORE = [
  { t: 'Yanık Değirmen', s: 'Değirmen taşı un yerine kül öğütür oldu. Kül Rahibesi Isra ayinlerini burada yapar; tarikat buraya "ilk kapı" der.' },
  { t: 'Kemik Tarlası', s: 'Savaşta düşenler buraya gömüldü. Mezar Bekçisi Oswin onları hâlâ korur; kimden, artık kendisi de bilmez.' },
  { t: 'Leş Çukuru', s: 'Simyacılar buraya atık dökerdi. Çukur doydu, sonra doğurdu. Kuluçka Annesi bir zamanlar köyün ebesiydi.' },
  { t: 'Kurt Sırtı', s: 'Kurtlar kervanın en eski düşmanı, en eski komşusudur. Ama Kara Yele\'nin gözleri artık kor gibi yanıyor.' },
  { t: 'Kırık Kale', s: 'Kale düştüğünde kapı içeriden açılmıştı. Haydut Başı Draven tarikatın altınını aldı; sadakatini kimseye vermez.' },
  { t: 'Kül Tapınağı', s: 'Tarikatın kalbi. Kâhin Velkar burada vaaz eder: "Kervan düşecek, kül dinecek." İlk yarısına inananlar çok.' },
];

// Bekçiler: sin = günah, ep = lakap, s = hikâye, tip = dövüş ipucu (kartta gösterilir)
export const BOSS_LORE = {
  butcher: { ep: 'Açlığın Bekçisi', sin: 'Açlık', s: 'Gorvan kervanın aşçısıydı. Kıtlık yılı kimse aç ölmesin diye kazanını kaynattı; kimse ne yediğini sormadı. Açlık mührü onu seçti, çünkü o açlığı hiç unutmadı.', tip: 'Kancadan masanın arkasına saklan: kanca masaya takılırsa sersemler. Hücumunu duvara çarptır. Yemeye başlayınca vur, yoksa iyileşir.' },
  mushking: { ep: 'Gururun Bekçisi', sin: 'Gurur', s: 'Bataklığın şifacısıydı. Ölümü de iyileştirebileceğine inandı. Gurur mührü ona hak verdi; şimdi her ölüyü mantar olarak geri getiriyor.', tip: 'Olgun mantara yürüdüğünde mantarı ağzına varmadan patlat: açıkta kalır. Kökler her mantardan çıkar; sahada az mantar bırak.' },
  bonequeen: { ep: 'Kederin Bekçisi', sin: 'Keder', s: 'Ysolde çocuklarını kıtlıkta yitirdi. Ölümsüz olursa onları geri bekleyebileceğini düşündü. Keder mührü dileğini verdi: sonsuza dek bekliyor.', tip: 'Çocuk gölgesine dokun, peşinden gelir: mezarına götürürsen kraliçe durup ağlar. Annesine varırsa yas örtüsüne bürünür, vuramazsın.' },
  frostking: { ep: 'Soğuğun Bekçisi', sin: 'Soğuk', s: 'Hrimvald halkını kıştan korumak için dağın içine bir saray kurdu, kapıları da kapattı. Dışarıda kalanları hiç düşünmedi. Soğuk mührü yüreğine işledi.', tip: 'Gözlerini açınca buz sütununun arkasına saklan. Hücuma kalktığında sütunun önünde bekle, son anda çekil: sütuna çarpan kral açıkta kalır.' },
  azgarath: { ep: 'Öfkenin Bekçisi', sin: 'Öfke', s: 'Azgarath bir iblis değildi, bir askerdi. Komutanı onu ölüme yolladığında öfkesi o kadar büyüdü ki yer yarıldı. Kapı onun açtığı yaradır.', tip: 'Kazığa dokun, zinciri ger: hücumda zincire takılırsa yere bağlanır. Yarıklar parlayınca üstünden çekil.' },
  ashdragon: { ep: 'Kibrin Bekçisi', sin: 'Kibir', s: 'Vorthax köyleri korurdu; köyler onu tanrı saydı. Kibir mührü bunu duydu. Artık tapılmayan her köyü yakıyor.', tip: 'Heykelini kır: kibri kırılır, uçuyorsa yere iner. Kanat çırpınca heykelin arkasına geç. “Diz çök!” derse kıpırdama.' },
  ashking: { ep: 'Tacın Bekçisi', sin: 'Taç', s: 'Moragh diyarın ilk kralıydı. Halkı günahlarından kurtulsun diye altı günahı kendi kalbine aldı. Taç o yükü taşıyamadı; kral kül, diyar kül oldu.', tip: 'Yanan her mühür ona bir hamle verir; kırdığın mührün hamlesini yitirir. Taç alev alınca dibine koş.' },
  raidboss: { ep: 'Ruhların Yiyicisi', sin: 'Doymazlık', s: 'Malgor mühürlerden sızan kanla büyüdü. Her bekçi düştüğünde ruhunu o yer; yedi ruh dolarsa yeni bir kral doğacak derler.', tip: 'Ruhları ondan önce kap. Ağzını açtığında ruhla yanına var: boğulur. Üç ruh yutarsa kusar.' },
  warlord: { ep: 'Kül Ordusunun Generali', sin: 'Sadakat', s: 'Moragh\'ın son askeri. Kral kül olunca bile emrini bırakmadı; o hâlâ "tahtı koru" emrini yerine getiriyor.', tip: 'Önce sancağı kır, yoksa düşen askerler geri kalkar. Düelloda üçüncü baltası yere saplanır: o an vur.' },
};
