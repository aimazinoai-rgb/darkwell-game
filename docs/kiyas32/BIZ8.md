# BİZİM OYUN: sekiz alan ve Emre Bey'in öncelik listesi (31.0.3, 2026-12-30)

**Okurken bil.** Puanlar benim yargım (10 = Diablo 4 / PoE2 düzeyi). Kareler yazılım çizicide; FPS ve süre ölçülmedi. Karedeki "FPS 40" sahte saattir. Hiçbir ses KULAKLA DUYULMADI, yalnız dosya ölçüldü. Gerçek telefon ya da Windows denenmedi. "Kodda" ile "oyunda görüldü" ayrı yazılır.
Yöntem: gerçek oyun + aynı süreçte gerçek sunucu (tools/film), Büyücü, ölümsüz; PC 1280x720 Q=3 varsayılan yakınlık .3; telefon 915x412 Q=1 dokunmatik, **telefonun bugünkü varsayılan yakınlığı .03** (client/main.js:63; BIZ.md'deki .16 eskidi). 10 dakikalık ova botu 2 tohum. BIZ.md'de ölçülen yinelenmedi.

## Puan özeti
| Alan | Puan | En kısa gerekçe |
|---|---|---|
| Görsel | 5 | zindanlar ayrışıyor; ovanın 6 bölgesi aynı gri-kahve; kalabalıkta kahraman kayboluyor |
| Ortam çeşitliliği | zindan 6, ova 3 | renk örtüşmesi zindanlar arası ort. %50, ova bölgeleri arası ort. %69 |
| Beceriler | 6 | Büyücünün 5 takım becerisi gerçekten farklı; öteki sınıflarda seçenek yok denecek kadar az |
| Beceri ağacı | 4 | bağ çizgileri önkoşul değil, sıra başına +%1; dallanma yok |
| Eşya | 4 | 859 ad, Büyücü cübbesinde 2 model; efsane kuşanan ile sıradan kuşanan uzaktan aynı |
| Zanaat | 4 | 11 işlem var; gücü belirleyen +N (x13), düşünülen kararlar +%5 ile +%18 |
| Fizik | 6 | gerçek katı cisim ve eklemli ceset var; yalnız küp/fıçı/masa kırılıyor |
| Atmosfer etkileşimi | 4 | zindan göletleri tepki veriyor; hava, sis, ot, ateş yalnız görüntü |
| Ses | 3 | iki ayrı zindanda çalan seslerin %70'i aynı; 6 ova bölgesi tek ortam sesi |
| Konuşma sesi | 2 | 18 rol tek hazır sesten kaydırılmış, üstüne sabit yankı ve doyurma |
| Açık dünya | 3 | 160x160 birim; bütün sabit içerik 2,5-4 dakikada tükeniyor |
| Hikâye | 4 | yapı var; seçimlerin sonucu %2-8 sayı |

## 1 Görsel
Oyunda görüldü (13 PC yeri, 5 telefon yeri). Maske: aynı an kahramanlı/kahramansız iki kare; L = 0-255 parlaklık.

| Yer | kahraman boyu | kahraman L / çevre zemin L | ekranda L<32 (çok koyu) |
|---|---|---|---|
| PC Son Kervan | 192 px, %27 | 39 / 57 = 0,69 | %41 |
| PC Küllü Ovalar | 134 px, %19 | 63 / 81 = 0,78 | %14 |
| PC Çürük Mahzen | 134 px, %19 | 60 / 65 = 0,92 | %45 |
| PC Donmuş Mağaralar | 134 px, %19 | (kalabalık, geçersiz) | %32 |
| PC Cehennem Kapısı | 136 px, %19 | (kalabalık, geçersiz) | **%78** |
| Tel Son Kervan | 156 px, %38 | 41 / 66 = 0,62 | %36 |
| Tel Ovalar | 108 px, %26 | 75 / 90 = 0,83 | %7 |
| Tel Mahzen | 107 px, %26 | 67 / 64 = 1,05 | %36 |
| Tel Donmuş | 107 px, %26 | 59 / 85 = 0,69 | %25 |
| Tel Cehennem | 108 px, %26 | (kalabalık, geçersiz) | %62 |

- Boy iyi. Parlaklık farkı zayıf: kahraman çoğu yerde zeminden KOYU ya da ona eşit; onu taşıyan yalnız mor renk ve ayak halkası.
- Zindanlar bir bakışta ayrılıyor (mavi kar, kızıl cehennem, yeşil bataklık). Son Kervan, Mahzen, Ejder Yuvası ve Kül Tahtı aynı turuncu-kahve aileden (örtüşme %50-81).
**En can yakan 3:** (1) 12-15 düşman çevreleyince kahraman hiç görünmüyor (PC Donmuş ve Cehennem kareleri; 4 saniye duran ölümsüz kahraman, yani en kötü hâl). "Önündeki düşman açılır" önlemi (sim.separate) bunu kurtarmıyor. (2) Cehennem ekranının %78'i çok koyu, %38'i neredeyse siyah (L<16). (3) Telefonda görev oku yazısı yetenek/portre kuşağının içinde, düşman ad levhaları kahramanın üstüne biniyor (Tel Ovalar karesi).

## 2 Ortam aynılığı (aynı kamera açısı, PC)
| Yer | ort. RGB | L | doygunluk |
|---|---|---|---|
| Ovalar r0 Yanık Değirmen | 53,46,39 | 47 | .22 |
| r1 Kemik Tarlası | 52,45,39 | 46 | .26 |
| r2 Leş Çukuru | 71,61,53 | 63 | .23 |
| r3 Kurt Sırtı | 79,68,62 | 70 | .22 |
| r4 Kırık Kale | 58,47,42 | 50 | .28 |
| r5 Kül Tapınağı | 64,51,44 | 54 | .32 |
| Donmuş Mağaralar | 60,65,76 | 65 | .30 |
| Bataklık | 36,34,20 | 34 | .46 |
| Cehennem | 41,22,18 | 26 | .60 |
| Katakomb | 41,33,33 | 35 | .32 |
| Ejder Yuvası / Kül Tahtı | 64,38,27 / 57,34,27 | 43 / 39 | .59 / .54 |

- Altı ova bölgesinin rengi aynı eksende; r4-r5 %90, r0-r4 %85, r0-r1 %80 örtüşüyor.
- **Neden (kodda):** her bölgenin zemini ayrı doku ama hepsi aynı .34 koyulukla ve aynı ikinci katman tonuyla çarpılıyor (client/world.js:553-565). Işık ve gökyüzü bölgeye göre değişmiyor; yalnız sis rengi (client/atmo.js:21,82) ve seyrek parçacık (atmo.js:76-80).
- **Çelişki:** Kurt Sırtı'nın havası "kar" (atmo.js:20) ama zemini yaprak dokusu (world.js:554); karede kar yok. Kare bölgeye varıştan 1,6 sn sonra çekildi; sis tam oturmamış olabilir, zemin kesin.
- Zindan yerleşimi: yalnız Mahzen elle kurulu; ötekiler rastgele (server/mapgen.js:105-182).

## 3 Beceriler
Temas anı kareleri: 5 takım becerisi + Buz Novası + Meteor (0,2-0,8 sn).
- **Beş takım becerisi birbirinin rengi DEĞİL:** saplanan kor, yerden buz sırası, tutan el, yanan iz + suret, çatlak + yuvarlanan kaya. Bu alanın iyi yanı.
- Donan Dalga 0,2-0,8 sn boyunca düşmanı bütünüyle örtüyor; Kül Adımı'nda alev kahramanın belinden altını kapatıyor; Düşen Dağ patlaması hedefi 0,8-1,0 sn arasında gizliyor (sonra açılıyor).
- Kor Savurma (en sık vuruş) isabetinde alev düşman gövdesinin dörtte biri kadar; düşman duruşu değişmiyor: temel vuruş cılız.
- **Sınıf dengesizliği güncel kodda doğru:** yol sayısı Büyücü 38 beceride 89; Barbar, Nekromant, Druid 15; Keşiş, Fırtına 8; Avcı, Veba, Haçlı, Kan Şövalyesi, Simyacı 5. Bu beş sınıfta o 5 yolun hepsi boss yenilmeden KİLİTLİ (server/sim.js:1811).
**En can yakan 3:** (1) beş sınıfta oyuncunun kendi seçeceği tek yol yok. (2) **Yazı ile kural çelişiyor:** takım becerisinde "Şimşek Rünü … (kombo için)" yazıyor (panel karesinde Donan Dalga), ama element kombosu takım becerilerinde kapalı (server/sim.js:779 `!sk.k28`). (3) temel vuruşun ağırlığı.

## 4 Beceri ağacı (Büyücü 49 düğüm; ekran görüldü)
- Kademe: Temel 6 (Sv 1), Çekirdek 14 (3), Savunma/Hareket 13 (8), Ustalık 11 (15), Nihai 2 (25), Anahtar Pasif 3 (35).
- **Dallanma yok:** hiçbir düğümde önkoşul yok; tek kapı seviye (sim.js:1806). Ekranda onlarca altın çizgi var, oyuncu yol sanar; gerçekte bağ, bağlı becerinin her sırasına +%1 hasardır (shared/tree25.js:11-12). Karşılıklı dışlama yalnız 3 anahtar pasifte (sim.js:1807).
- Sayı/davranış: 11 pasifin 8'i düz sayı. 4'lü güçlendirme seçiminde 142 seçeneğin 66'sı "elementi değişir, +%10 hasar".
- Gerçek seçim ağacın DIŞINDA: Yollar (sıra 5'te), Kader Yolu (15 basamak x 3; ilk dördünde çoğu davranış), Mühür. İyi fikirler, dağınık yerde.
**En can yakan 3:** çizgiler yalan söylüyor · puan harcamanın çoğu sayı · 49 düğüm varken çubuğa 5 beceri hazır takım olarak veriliyor, ağacın 38 aktifi yedekte kalıyor.

## 5 Eşya
- **Ayrı model:** zırh/eldiven/çizme/başlık için 12 taban, her birinin normal + usta hâli = 24 ikon/yer modeli (client/esya30.js:3-9), 8 renk tonu (:4). Silah, miğfer, kalkan ve birkaç zırh 115 gerçek model (public/assets/wep/list.json): Kılıç 24, Topuz 13, Balta 11, Hançer 9, Yay 7, **Asa 5, Tırpan 5**.
- **Aynı model kaç eşyada:** 40.000 Büyücü eşyasında 859 ayrı ad çıktı; gövde zırhının %82'si Cübbe → 2 model; silahın %79'u Asa → 5 model; çizmenin %83'ü Sandalet → 2 model.
- **Gövdede görünen:** 10 yuvanın 7'si (silah, başlık, zırh, eldiven, çizme, kanat, yoldaş); kolye ve iki yüzük görünmez. Büyücüde zırh tabanı ne olursa olsun gövde cübbe kalır (client/assets.js:217). Yakınlık .03'te bile sıradan cübbe, büyülü plaka ve tam efsane takım arasında, kukuleta dışında, ilk bakışta fark yok (beceri kontak sayfası, alt sıra). Miğfer varsayılan olarak yüzü kapatıyorsa gizli, takınca değişmemiş görünür.
- **Üstte görünen efekt:** nadirliğe göre omuz ve pelerin (assets.js:220), efsane silahta renk, +7 damar, +13 parıltı, uyanan silahta kor damar (assets.js:412-418). **Özelliğe göre hiçbir şey yok:** ateş hasarlı asa ile buz asası aynı.
- **Oynayış değiştiren efsane:** Büyücü 110 efsanesinden 5'i (usta) becerinin çalışmasını değiştirir; 52'si ekrana ek bir olay koyar (sıçrama, girdap, patlama); 53'ü sayı/bekleme (benim ayrımım, türe göre). Nadir eşyada iz özelliği payı %18. 5 setin ödülleri hep sayı.
- **Çöp:** taban düşüşün %58'i sıradan, %30'u büyülü (20.000 zar); bunun tek sonu satmak, sökme/parçalama yok.
- **Kıyas kartı (görüldü):** karar için YETERLİ: "Kuşanılırsa ▲ +28 Güç", takılı güçten ne gider, uyum artışı. Eksiği: kart 600 px boyunda, en önemli satır EN ALTTA ve en küçük yazıda.
**En can yakan 3:** yeni zırh giyince görünüşün değişmemesi · özelliklerin silahta iz bırakmaması · Asa ve Tırpan'da 5 model.

## 6 Zanaat (BIZ.md'de bakılmamıştı)
| İşlem | Nerede | Malzeme | Risk | Karar mı sayı mı |
|---|---|---|---|---|
| Rastgele dök | sim.js:1701, data.js:641-648 | 1 Kaos + altın | sonuç rastgele; yalnız ilk seçilen satır dökülür | karar |
| Yönlü dök (4 aile) | shared/iz29.js:21 | 2 Kaos + 2x altın | aile seçilir; İz ailesinde 2-4 aday kalır | en iyi karar |
| Güçlendir | data.js:641 | 2 Kutsama | %65, 5 hak, her biri +%10 | sayı |
| Mücevherle +1..+9 | data.js:704 | Kutsama, Ruh | +6'dan sonra düşer | sayı |
| Altınla +1..+9 | data.js:712 | altın | başarısızlıkta şans birikir, Kutsama korur | sayı |
| Kaos +10..+15 | data.js:708 | Kaos+Kutsama+Ruh+altın | başarısızlık +7'ye düşürür, eşya yanmaz | kumar |
| Yaşam | sim.js:1765 | Yaşam | %50, düşerse sıfır | kumar |
| Bileşen (8 tür) | data.js:672 | düşen parça | yok, yenisi eskisini ezer | sayı |
| Kanat 1-3 | data.js:732 | Kaos, Yaratılış… | %60/55/45, girdi yanar | uzun hedef |
| Kazan 3→1 | sim.js:1745 | 3 aynı nadirlik + altın | yuva ve güç rastgele | kumar |
| Efsane mücevheri 6 yuva | data.js:30-44 | yarık | yok | yarı karar |
- **Ölçüm (nadir takım, Sv 45, "Güç" değeri):** her şey +0 = 1,00 · +9 = 2,80 · **+15 = 12,98** · her parçada 3 güçlendirme = 1,05 · bileşenler = 1,18. Yani derinlik +N'de değil ama ödül tamamen orada.
- +9'dan +15'e ortalama 247 deneme: 247 Kaos, 743 Kutsama, 1429 Ruh, 52 milyon altın (şanslı eşya: 56 deneme). Kaos düşme oranı 1/120 ölüm.
- **Hedefe yürünebiliyor mu:** yarım. Usta eşyasını hangi bossun taşıdığı yazıyor (client/ui.js:292) ve aile seçilebiliyor. Ama efsane gücü eşyaya eklenemiyor, taşınamıyor, bossa göre istenen yuva seçilemiyor.
- **Ekran (görüldü):** 4 özellikli eşyada 24 aynı boy düğme; olası sonuç, değer aralığı ve "önceki/sonraki" yok. Kaos Makinesi eşya seçilmeden boş çanta gibi duruyor, tarif göstermiyor.
**En can yakan 3:** +N'nin öteki her kararı ezmesi · efsane gücünü taşıyan işlem olmaması · ekranın neyin çıkabileceğini söylememesi.

## 7 Fizik
| Gerçekten hesaplanan | Yer |
|---|---|
| Kıymık/taş/kemik/buz: 8 köşeli katı cisim, sürtünme, uyku | client/phys.js:15-50 (tür başına 72) |
| İnsan iskeletli ceset: 16 noktalı eklemli çöküş, yığılma, duvara değme | client/ceset29.js |
| Vuruş irkilmesi: 14 uzuv yayı | phys.js:51-66 |
| İtilen düşman duvara çarpınca hasar + sersemleme, domino | server/sim.js:49 |
| Kırılan küp/fıçı kendi modelinden 7-9 parçaya bölünür | client/kirik28.js |
| Pelerin: iki yaylı salınım, gölgelendiricide | assets.js:290-297 (gövdeye çarpışma yok) |

Hazır canlandırma: insan iskeleti olmayan canavarların ölümü, bütün saldırılar, cübbe eteği, saç.
- **Tepkisiz nesneler:** kırılan yalnız `urn` (küp, fıçı) ve Gorvan'ın masası (sim.js:57, mahzen.js:155). Süs fıçısı, sandalye, çadır, çit, sütun, mezar taşı, köy evi, kaya, ağaç hiçbir beceriye tepki vermez; dev kaya sütunun yanından geçer. Kasabadaki bütün fıçı ve masalar sabit.
- Kare dizisi (kontak sayfası "Olum" 0,5-2,2 sn): taş kıymıklar savrulup yere iniyor, görüldü. Ceset kayanın altında kaldı, eklemli çöküş BU TURDA SEÇİLEMEDİ (DURUM.md'ye göre v30'da görülmüş).
**En can yakan 3:** çevrenin büyük çoğunluğunun tepkisiz dekor olması · insan dışı iri canavarların kalıp ölmesi · boss itilmez, tepki vermez (sim.js:754).

## 8 Atmosfer etkileşimi
| Öğe | Oyuncuya/beceriye tepki | Yalnız görüntü |
|---|---|---|
| Zindan göleti (buz, gaz, kor, zift) | **VAR**, element kuralı: server/gol28.js:26-43; en çok 6 oda, ovada yok | |
| Ayak izi, ıslaklık, kan, buz izi | iz bırakır (client/izler29.js) | oynanışa etkisi yok |
| Yağmur + şimşek (ova) | yok | world.js:644-653; **istemcide rastgele: yan yana iki oyuncu farklı hava görür**; yıldırım kimseye vurmaz |
| Bölge havası, sis | yok | atmo.js:76-84; görüşü ya da düşmanı etkilemez |
| Ot, çalı | yok; yalnız rüzgârla eğilir (yuzey29.js:64) | kahraman, patlama, ateş otu yatırmaz, yakmaz |
| Mangal, meşale, kamp ateşi | yok | devrilmez, tutuşturmaz |
| Gölcük, birikinti (ova) | yok | dalga dokusu kayar |
**En can yakan 3:** ateş hiçbir şeyi yakmıyor (gaz ve zift dışında) · hava ortak ve kurallı değil · oyuncunun geçtiği yer kıpırdamıyor.

## 9 Ses aynılığı (ölçüm; duyulmadı)
Envanter: snd 685 dosya/182 ad, snd3 650/71 ad, havuz 5.017, müzik+ortam 47, konuşma 209 kayıt.

| Boyut | Kaç ayrı ses | Paylaşım |
|---|---|---|
| Bölge müziği | 4 grup | "dungeon": Mahzen, Bataklık, Katakomb, Donmuş, Gizli Mağara AYNI 12 parça · "hell": Cehennem, Kırık Diyar, Kül Tahtı, Ejder Yuvası AYNI 7 parça (audio.js:5, data.js:428-446) |
| Boss müziği | 4 parça | bütün bosslar ortak |
| Ortam sesi | 9 döngü, 60-80 sn | 6 ova bölgesi TEK amb_ash; Katakomb = mahzen sesi; Cehennem = Ejder Yuvası (audio.js:6-8, main.js:250) |
| Ayak sesi | **1 takım** | kar, taş, çamur, kül, tahta aynı `step` (main.js:856) |
| Düşman sesi | 15 aile / 65 tür | "brute" tek başına 16 tür: ork, buz golemi, ateş golemi, tepegöz (main.js:501) |
| Beceri | 67 ad / 410 aktif | summon 34, shroud 25, whirl 21 beceride; 43 beceride ad yok |
| Silah | sınıf/silah ayrımı yok | et sesi yalnız ağırlık ve et/kemik/metale göre (audio.js:107) |

**60 sn dövüş (Büyücü Sv 40, ölümsüz, istek sayısı; 60 ms ve 20 ses sınırı bir kısmını eler):**
| Ses | dosya | Katakomb | Donmuş | dosya başına (en çok) |
|---|---|---|---|---|
| i_fire | 12 | 511 | 1103 | 92 |
| k_stick (kor saplanması) | **3** | 375 | 1026 | **342** |
| bash | 12 | 222 | 358 | 30 |
| k_meat | 12 | 215 | 400 | 33 |
| gv_step (Gorvan'ın adımı, bütün iri düşmanlarda) | **3** | 260 | 84 | 87 |
| k_shatter | 3 | 25 | 291 | 97 |
- İki zindanın ses karışımı **%70 aynı**; düşman sesinin payı yalnız %9-11: yeri ve düşmanı değil kendi becerini duyuyorsun.
- Dakikada 11-15 "efsane", 12-16 "seviye atlama", 88-121 "nadir" ödül sesi isteği (Sv 40 güçle hızlı öldürme; gerçek oyuncuda az olur).
- Gürlük: müzik parçaları arası fark 11,7 dB (hell_1 -7,1 / wild_9 -18,8); ortam sesleri -16 ile -32 dB arası, amb_crypt neredeyse duyulmaz. Tepe değerleri 0 dB'ye dayalı; `essiz`, `warcry` ve savaş yatağında kırpılmış örnekler var.
- Olay kodunda ses satırı bulunmayan (başka dosyadan gelmiyorsa sessiz): boss evre değişimi (main.js:366), bossun yere serilmesi (:412), başka oyuncunun ölümü (:386), düşman doğması (:388), tuzak kurma (:383), köyün değişmesi (:165).
**En can yakan 3:** her yerde aynı ayak ve ortam sesi · 3 dosyalı vuruş seslerinin yüzlerce tekrarı · müziğin yere değil türe bağlı olması.

## 10 Konuşma sesi (209 kayıt, 18,9 dk; duyulmadı)
| Konuşan | kayıt | F0 Hz | F0 oynaklığı (yarım ton) | cümle sonu | harf/sn |
|---|---|---|---|---|---|
| Baba (anlatıcı) | 83 | 118 | 5,2 | -1,9 | 10,8 |
| Gorvan | 31 | 82 | 5,3 | -2,7 | 8,7 |
| Darius | 11 | 110 | 5,2 | -1,5 | 11,7 |
| Elora | 8 | 152 | 5,5 | -1,5 | 10,4 |
| Ozan Kerem | 8 | 135 | 5,8 | -1,4 | 10,9 |
| Ysolde (kraliçe) | 7 | 123 | 5,6 | -0,2 | 10,3 |
| Hrimvald / Moragh (Kül Kralı) | 7 / 7 | 97 / 91 | 6,2 / 6,1 | +0,3 / -2,7 | 8,5 / 9,2 |
| Azgarath / Savaş Lordu | 7 / 5 | 95 / 117 | 5,0 / 5,9 | -0,3 / +0,8 | 7,7 / 8,6 |

**Neden robotumsu, kanıt gücüne göre:**
1. **18 rolün tamamı TEK sesten.** Model yalnız kendi hazır örnek sesini kullanıyor, karakter = o sesin 0 ile -6 yarım ton kaydırılması (tools/gt/tts27.py başlığı ve `cond`, vo27.mjs:4-5). Kraliçe Ysolde de aynı erkek kaynaktan, 123 Hz.
2. **Üstüne ikinci kez kaydırma + yapay yankı.** vopost27.py:6-8: asetrate ile .84-.98 kalınlaştırma, sıkıştırma, tanh doyurma, sabit gecikmeli `aecho`. Ölçümde yankı tepeleri aynen çıkıyor: anlatıcıda 60 ms'de zeminin 30 katı; Gorvan'da 45 ve 85 ms'de 52 ve 30 katı; Azgarath'ta 55, 110, 190 ms'de 65, 29, 22 katı. Yankısız Darius'ta tepe yok (3-4 kat). Sabit gecikme oda değil tarak süzgeci yapar: metalik/teneke tını. Yankılı süzgeçten anlatıcı, Gorvan ve öteki bosslar geçiyor (209 kaydın yaklaşık dörtte üçü).
3. **Telefon bandı:** enerjinin %99'u 3,3-4,8 kHz altında; nefes ve ünsüz ayrıntısı yok.
4. **Duraklama az:** noktalama işaretlerinin yalnız %49'unda 0,12 sn üstü duraklama var; Ysolde, Moragh ve Yol Taşı Bekçisi'nde hiç yok. Metin nefes almadan okunuyor.
5. **Bitiş belirsiz:** cümlelerin %53'ü belirgin düşerek bitiyor, %20'si yükseliyor (soru olmayanlar dahil).
6. Dil modeli küçültülmüş (q4) ve seçim ölçütü yazıya dökülünce doğru çıkması (tts27_run.py); oyunculuk hiç ölçülmemiş.
- Tek düzelik (düz perde) neden DEĞİL: oynaklık 5-6 yarım ton, yani perde geziyor; sorun tını, yankı ve ritim. (Perde ölçerinin oktav hatası oynaklığı büyütmüş olabilir.) 46 kayıtta ani örnek sıçraması var; bozulma mı patlamalı ünsüz mü ayıramadım. Kayıt tepeleri kırpık değil.
- Kapsam: sahne satırlarının 36/57'si sesli (kalanın çoğu "Sen"), 60 yan görevin 180 metninin 0'ı, 48 köylü sözünün 0'ı.

## 11 Açık dünya
- Ovalar tek harita: 80x80 karo = **160x160 birim**, içinde 6 bölge + merkez (data.js:436, sim.js:1322). Koşu 5,2 birim/sn → uçtan uca **31 sn**.
- Bölgeler arası kesintisiz; kasaba, ova ve her zindan katı arasında yükleme kartı (görüldü). Windows'ta ovaya giriş son günlükte 58 sn, düzeltme sonrası ölçülmedi (DURUM.md:10).
- **Bot, 2 tohum, sandık/köy yerini bilerek:** 6 bölge, 6 köy, 6 kamp, 7 sandık, 4 mağara, 12 not ilk kez en geç **156-229. saniyede** hepsi görülmüş. Geri kalan 6-7 dakikada yeni yer yok.
- 10 dakikada görülen AYRI olay türü: **9** (hazine goblini, kahraman düşman, ritüel, Lanet Olayı, Kanlı Gelgit, Altın İstila, köy baskını, kamp dağıtma, Şeytan Meydanı çağrısı). Tür iyi; ama rastgele olay 110-150 sn'de bir, hep aynı sıra (sim.js:1481): goblin, kahraman, ritüel, lanet, dünya bossu.
- Keşif ödülü: sandık 1-2 eşya, not %2 tecrübe, bölge %4 tecrübe. Gizli yer: 4 mağara (tek kat, aynı kalıp). Kestirme, kilitli kapı, tırmanma, bulmaca aramada bulunamadı. Zindanda tek ek döngü (mapgen.js:171).
- Geri dönme nedeni: köy yeniden kurulur ve kalıcı değişir, kamp 10 dk'da döner, itibar, av görevi. Sandık aynı harita yaşadıkça dolmaz.
**En can yakan 3:** dünyanın 4 dakikada bitmesi · bölgelerin aynı görünmesi (madde 2) · hiçbir bölgenin kendi oynanış kuralı olmaması.

## 12 Hikâye (BIZ.md madde 11 doğrulandı)
- 13 sahne, 57 satır, 23 ana görev (7 boss, 6 öldürme, 3 yarık, 7 başka), 60 yan görev (hepsi iki sonlu), 17 yer + 6 bölge + 9 boss anlatımı, 15 not, 6 köy: sayılar güncel kodda aynı.
- **Seçimin sonucu:** 7 sahnede 3'er seçenek → kalıcı %2-8 sayı (story25.js, data.js:848) + boss giriş sözü yemine göre değişir (sim.js:269) + bir metin. Yan görevde itibar ve ödül türü; köyün aşaması. Hiçbir seçim harita, boss, kişi ya da son değiştirmiyor (aramada bulunamadı).
- Bölge anlatımı 23/23 sesli kart; olay yerinde canlandırma yok. Sahne kutusu bu turda oyunda izlenmedi.
**En can yakan 3:** seçimin dünyada görünmemesi · yan görevlerin sessiz metin olması · 60 yan görevin 11 hedef kalıbı.

## 13 Boss
Yinelenmedi; bkz. INDIE5_2026.md "BİZDE BENZEŞEN" ve BIZ.md madde 4.

## Kesinleşen yedi madde
| Madde | Sonuç | Kod | Bu turda oyunda görüldü mü |
|---|---|---|---|
| Gece/gündüz döngüsü | **YOK** | güneş şiddeti sabit taban + yağmur (world.js:653); saat değişkeni yok | – |
| Canavar defteri | **YARIM** | Masal Kitabı'nda boss ve yer sayfaları (ui.js:77, 360); sıradan canavar kaydı yok | hayır |
| Beceri birleştirme | **YARIM** | iki beceriden yeni beceri yok; bağ +%1/sıra (tree25.js:11), takım becerileri birbirini tetikler (buz heykeli + kor/kaya), element kombosu takımda kapalı (sim.js:779) | panel evet, tetikleme hayır |
| Yol/görev oku | **VAR** | main.js:918-923, 987-991 | evet (kasaba, ova; PC + telefon) |
| Beceri kartında canlı önizleme | **YOK** | kart yazı + simge (ui.js:276-293); canlı önizleme yalnız kahraman yaratmada (main.js:234) | kart görüldü, önizleme yok |
| Ölüm ekranında çare önerisi | **VAR** | 5 ölüm türüne birer öneri + son 5 sn dökümü (main.js:170-171) | hayır |
| Bölgeye özel oynanış kuralı | **YARIM** | zindan temasına göre gölet kuralı (gol28.js); ovanın 6 bölgesinde yok | hayır |

## Bakılamayan
Kulakla dinleme · gerçek telefon/Windows · FPS ve yükleme süresi · hava değişimi, ölüm ekranı ve sahne kutusu oyunda · eklemli ceset karede · Büyücü dışındaki sınıfların kareleri · 10. saat dengesi · konuşmada "aynı kişi" benzerliği kulak ya da ses kimliği modeliyle sınanmadı, üretim betiğinden biliniyor · kareler yer başına tek örnek.
