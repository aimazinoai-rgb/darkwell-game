# DIABLO 4 DERİN ANALİZ (2026-12-30): sınıf, boss, dünya, hikâye, ses, yorum
Üstüne kurulduğu raporlar: `D4.md`, `SEKIZ_ALAN.md`, `docs/arastirma/D4_*.md`; oralarda ölçülen burada yinelenmez, yalnız anılır. Bizim durum `BIZ8.md` + kodda baktığım satırlardır. **Bütün işler ÖNERİDİR; kod değişmedi.**

## 0. Nasıl bakıldı, sınırı ne
- Oyun oynanmadı. Kayıtlara kare kare bakıldı. **Hiçbir ses kulakla duyulmadı**, dosya ölçüldü.
- **[İ]** izlendi (oynanış, sık kare) · **[İ1]** saniyede 1–2 kare · **[G]** yalnız genel tablo · **[E]** önceki raporumuzda izlenmiş · **[O]** yalnız okundu · **[T]** tanıtım filmi.
- Saniyeler dosyanın iç damgasıdır; oynatıcıdaki saniye: VOH = damga − 585, BARB-L = damga − ~70, BÜY = damga − ~57, DRU = damga − ~2227, NEK = damga − ~1390 (± birkaç sn). Genel tablolardaki saniyeler bayt oranından hesaptır, ~2 dk kayabilir.
- Sürüm: BÜY, DRU, NEK, ROG, BARB-L 2023; VOH Ekim 2024; ŞÖV, İBL 2026. **2026'nın yeni ağacıyla oynayan Büyücü, Barbar, Druid, Nekromant, Haydut kaydı bulunamadı**; o sınıflarda hareket ritmi 2023'ten, güncel ağaç yazıdan.

| Kısa ad | Kayıt (archive.org) | Bakılan yer |
|---|---|---|
| BÜY | twitch-vod-v1769207137, Büyücü | 50 noktadan genel; 11719–11748, 12339–12365, 14513–14542 (2/sn); beceri anları 15–30/sn |
| VOH | twitch-vod-v2272299290, Ruh sınıfı, ek paketin bütün hikâyesi (9 saat) | 96 + 69 + 68 + 58 noktadan genel; 6 kesit, ~380 sn (1/sn); boss anları 3–4/sn |
| BARB-L | twitch-vod-v1868173197, Barbar, son perde | 50 noktadan genel; 5 kesit, ~290 sn (1/sn); boss anları 3–5/sn |
| ROG | 2023-06-17_Destiny_Finishing… , Haydut | 79 noktadan genel; 1880–1940, 5255–5305 (1/sn) |
| DRU | twitch-vod-v1828432162, Druid | 40 noktadan genel; 4462–4506, 6192–6226 |
| NEK | twitch-vod-v1888179246, Nekromant | 29 noktadan genel; 32106–32138 (2/sn) |
| BARB | youtube-QR7cE-FrDyQ, Barbar | tamamı 8 sn'de bir (eskiden yalnız 1 kare bakılmıştı); 199–201 (12/sn) |
| ŞÖV | youtube-7KSBys3K1oU, Şövalye (D4-G'nin aynısı) | yalnız YENİ: 288–290, 335–337, 424–426 (10/sn) |
| İBL / İBL-S | youtube-7ekgufLa-q4 / twitch-vod-v2771472706, İblis çağıran | 2,5 sn'de bir + 4 kesit 8–10/sn / 9000–9030 (2/sn) |
| SAHNE | diablo-4-lilith-all-cutscenes… (36 dk) | tamamı 24 sn'de bir; ses ölçümü |
| KASAP | youtube-3AAZJXcb0AU, yapımcı belgeseli (9,5 dk) | konuşmanın tamamı makineyle yazıya döküldü ve okundu; ilk 150 sn görüldü |
| S15 | youtube-8rIIxuG8WWs, 15. sezon filmi [T] | tamamı 2 sn'de bir |

Kontak sayfaları: `/tmp/claude-0/s/287340615725/scratchpad/d4/k/` (en yararlılar: `BUYUCU_sik`, `SINIF_sik`, `PALADIN_sik`, `WARLOCK_sik`, `BOSS_sik1`, `BOSS_sik2`, `voh19000`, `ahbulan2`, `z_vohB`, `z_vohC`, `g_cut`, hepsi .jpg).

## 1. Güncel liste (kaynaktan)
- **8 sınıf:** Barbar, Haydut, Druid, İblis çağıran (Warlock), Ruh sınıfı (Spiritborn), Nekromant, Şövalye (Paladin), Büyücü. Kanıt: S15 118–126. sn her sınıfı adıyla gösteriyor; resmî forumda sekizinin de bölümü var.
- **Sürüm:** 3.3.x, 16. sezon (1 Aralık 2026). 
- **Oyun sonu bossları** ([maxroll, 19 Eylül 2026](https://maxroll.gg/d4/resources/bosses-overview)): giriş: Urivar, Grigoire, Buzdaki Canavar, Varshan, Lord Zir · büyük: Duriel, Nefretin Habercisi, Andariel, Kasap · üst: Belial · dünya: Ashava, Avarice, Gezgin Ölüm, Azmodan · zirve: Lilith'in Yankısı, Mephisto · öteki: Astaroth, Bartuc · 16. sezon: çift Azrail.

---
## 2. SINIFLAR
### 2.1 Ortak ölçüm: imza becerinin ömrü (kare sayılarak)
| Beceri (kayıt) | Görünme | En parlak | İz / sönme | Not |
|---|---|---|---|---|
| Buz halkası (BÜY 14524,07→) | 1 karede tam boy (0,03 sn) | 0,10–0,17 sn | parlak ip 0,3 sn'de biter, soluk mavi pus 0,5 sn'de kaybolur | aynı ölçü 11734,43'te yinelendi |
| Şimşek inişi (BÜY 11729,23) | 1 kare | 1–2 kare | 0,17–0,25 sn | en kısa ömürlü |
| Alev ışını (BÜY 14533,47→14534,87) | 0,2–0,3 sn'de uzar | sürekli, ~1,2 sn | bırakınca 0,07 sn'de kesilir, düşmanda ve yerde küçük kor kalır | hat boyunca zemini aydınlatıyor |
| Çift bıçak bombası (ROG 37,47 / 37,80) | 1 kare | 1 kare halka | 0,1–0,2 sn | halka ince; gövde görünüyor |
| Ruh halkası (VOH 12026,72→12027,80) | 0,1 sn | ~1,1 sn döner | 0,15 sn'de sönüp yerde çatlak bırakır | içi BOŞ halka: düşman ortada okunuyor |
| Kan patlaması (NEK 32123,08 / ,50) | 1 kare | 1–2 kare | kızıl zemin saniyelerce | ~0,35–0,45 sn'de bir atıyor: nabız gibi |
| Kanatlı iniş (ŞÖV 335,9→336,5) | yükseliş 0,3–0,4 sn (hazırlık) | temas 336,3–336,4 | 0,2–0,3 sn beyaz, zeminde kıvılcım | hazırlığı okunan tek örnek |
| Işık çekici (ŞÖV 288,8→290) | 1 kare | küçük beyaz çekirdek | uçar, 1 sn'den uzun gezer | küçük ama en parlak nesne |
| Alev zinciri (İBL 114–116,5) | sürekli | – | parça parça kor; kıvrılarak yön değiştirir | ışın değil, ayrı alevlerden dizi |

**Sonuç:** etki 1 karede tam boya ulaşıyor, parlaklık **0,1–0,2 sn** sürüyor, görünür iz 0,5 sn'de bitiyor; kalıcı olan yalnız kan, çatlak ve ceset. Bizde Donan Dalga düşmanı **0,2–0,8 sn** örtüyor (`BIZ8.md` §3). En büyük beceri farkı burada.
Tersi de var: 2026'da oyuncular yeni top şimşeği "beyaz çakmalardan kaotik", eskisini "koyu çekirdeği güzel" diye anlatıyor ([konu 274011](https://us.forums.blizzard.com/en/d4/t/274011)). **Koyu çekirdek + parlak kenar, beyaz çekirdekten iyi okunuyor.**

### 2.2 BÜYÜCÜ (en ayrıntılı)
- **Döngü [İ]:** 11719–11735: ışınlan → halka → buz zırhı içinde şimşek kırbacı → halka. Yaklaşık 15 sn'de 2 halka, 2 kabuk, 1 iniş. Alev kuran aynı oyuncu (14513–14535) bambaşka oynuyor: uzakta dur, zırhın içinden ~1,2 sn'lik ışınlar at. Aynı sınıf, iki mesafe.
- **Savunma görünür:** buz kabuğu kahramanın kendisini kaplıyor; ekranda "Absorbed" yazıyor. Oyuncu ne zaman güvende olduğunu gövdeden anlıyor.
- **Boss kapanı:** 14513–14534'te seçkin düşman çevresinde mor-beyaz bastırma küresi; oyuncu kenarına çıkıp içeri ışın atıyor. Konum kararı yazısız veriliyor.
- **Güncel döngü [O]** ([maxroll, 22 Aralık 2026](https://maxroll.gg/d4/build-guides/ball-lightning-sorcerer-guide)): sürekli top at, zırhı ve su canavarını yenile, ışınlanmayı ancak yük biriktirince kullan. Darboğaz mana; Meteor'un "Hava Patlaması" ile Tipi'nin "Dolu" yolu mana üretiyor. Yani **ağaç seçimi kaynağı besliyor**.
- **Siluet [İ]:** cübbe + asa, küçük beden; kahramanı ayıran şey elindeki renk ve kabuk. Yakın çekimde mücevher ve kumaş (S15 126).
- **Seven ne diyor:** "alev duvarı özgün ve eğlenceli" (261548), "prizma yoldaşı en güçlü değil ama çok eğlenceli" (265662), "top şimşekle dönerken çok komik" (272360).
- **Bırakan ne diyor:** hareketli sınıfı daire içinde durmaya zorlamak (261548, iki ayrı kişi); üç ayrı sayı takımı yüzünden tek geçerli yapı; pasiflerin kaldırılmasıyla küçük faydaların kaybolması (274683); çağrı ve buz yapılarının zayıf kalması (258576, 270492).
- **Ders:** Büyücü oyuncusu gücü değil **gezerek büyü yapmayı** istiyor. Bizim daire kuran beceriler (Kaynar halka, Düşen Dağ) oyuncuyu yere çivilememeli.

### 2.3 Öteki sınıflar
| Sınıf | İzlenen | Temel vuruş ve kaynak | Ağaçta/sınıfta davranış değiştiren | Siluet ve renk | Oyuncu: sevdiği / bıraktığı (forum 2026) |
|---|---|---|---|---|---|
| Barbar | [İ1] BARB, BARB-L 7300–7327 | bağır (halka), gir, tek ağır vuruş; öfke boşalıp doluyor; 176 ve 200'de tek anda 6–8 iri sayı | 4 silah: beceri silahı değiştiriyor [E]; üçüncü daldan üç yol [O] | iri gövde, sırtta silahlar; toprak rengi, vuruş beyaz | + meta dışı yapı kurmak (269743) / − aranan tek eşya 35–40 denemede çıkmıyor (269935) |
| Haydut | [İ1] ROG 1916–1939 | atıl, bomba, geri çekil; enerji çabuk doluyor | temel vuruşa element yükleyen eşya (272952) [O] | ince, mor kukuleta; mor iz | + tek vuruşa element yükleme / − 4 sn'de bir çalan yutkunma sesi (248561, ilk iletisi 21 beğeni) |
| Druid | [İ1] DRU 6192–6226 | yakında döv, kasırga gezdir, toprak kalkan 4–5 sn | **beden seçimi:** aynı beceri ayı, kurt ya da insan biçiminde; "Ezme" kurda geçince sıçramaya dönüyor ([Blizzard](https://news.blizzard.com/en-us/article/24267729)) | geniş, kürklü; karda bile okunuyor | + toprak ve fırtına / − "bir biçim ötekileri eziyorsa seçim niye var" (255081); hayvan görünüşü yok (263503) |
| Nekromant | [İ1] NEK 32106–32138 | öldür → ceset → patlat; 0,4 sn'de bir kan nabzı | iskelet, büyücü iskelet, golem ağaçta ayrı dal; "feda" ordu varken de kullanılıyor [O] | soluk ten, kemik; kan kızılı + camgöbeği | + çok çeşitli ordu (251947) / − çağrı sayısı hataları (247244) |
| Ruh sınıfı | [İ] VOH | üç vuruş, dördüncüsü büyük; hareket saldırının içinde | iki ruh salonu: birincil + ikincil hayvan; beceri başka hayvana dönebiliyor [O] | boynuzlu maske, uzun sopa; hayvan başına bir renk | + "akıcı, müthiş" (262413) / − hareketliliği kısılınca "bu sayı değil, his meselesi" deyip bırakan (262413) |
| Şövalye | [İ] ŞÖV | çekiç gezdir, kanatlan, in; inanç biriktir | üç yemin; meleğe dönüşme; duruş değişince renk değişiyor [O]+[İ] | kalkan + ak kanat; en temiz siluet | + kılıç-kalkan ve saf ilerleme yapıları (271262) / − meleğe bağlı set hatası aylarca sürdü (263844) |
| İblis çağıran | [İ] İBL, İBL-S | iki kaynak: gazap + hükmetme; diken, zincir, pençe | iblise dönüşme (150–152); dört ruh parçası [E] | kızıl-mor, boynuz; büyünün kendisi canlı | + "yalnız iri iblis" yapısı (254276) / − "her çağırışta durup kol sallıyor" (250163) |

- **Sınıfa özgü ses:** yazılı kaynak yalnız Kasap ve genel ilkeyi anlatıyor; sınıf sesleri **doğrulanmadı**.
- **İBL-S uyarısı [İ]:** oyun sonunda kahramanın çevresinde **30 saniyenin çoğunda** kızıl halka yanıyor; 9015–9024 arasında ganimet adları kahramanın üstünde ~9 sn duruyor. Alınmamalı.

**Bizde bugün:** Büyücü 38 beceride 89 yol (`shared/forms27.js:6`, `shared/yol31.js:4-16`), beş sınıfta yalnız 5 yol ve hepsi boss kilidinde (`server/sim.js:1811`). Üç vuruş zinciri yok (`D4_TAM_ANALIZ` §8).
→ **D4 düzeyi için:** (a) etki ömrü bütçesi, (b) sınıf başına bir "beden değişimi" anı, (c) beş sınıfa en az üçer açık yol, (d) daire yerine gezerek büyü.
→ **Telefonda:** evet; (a) eksi bedel. **Kabul:** Büyücü'nün 5 becerisinde tam boy ≤ 0,07 sn, parlak süre ≤ 0,2 sn, düşman silueti ≥ 0,25. sn'de yeniden okunur; sessiz 3 sn'lik kayıttan 11 sınıfın 11'i ayırt edilir.

---
## 3. BOSSLAR
### 3.1 İzlenenler
| Boss | Kayıt | Hamle ve uyarı (ölçüm) | İstenen cevap | Evre / sahne değişimi |
|---|---|---|---|---|
| **Nefretin Habercisi** (ek paketin son bossu) | VOH 19480–19553 [İ]; dövüş ~18800–19370, **~9,5 dk** | kızıl küreler; 19496'da çekiliyor, **6 sn boş sahne ve sözü**, 19501,5'te ateş halkası | halka içinde sürüyle dövüş; ışıklı yoldaşın yanında kal; sarı dairelere gir | halka 19502→19529 **27 sn'de gözle ~yarıçapın %40'ına** iniyor; 19530'da yoldaşın durduğu yerden beyaz patlama çıkıyor ve halka SÖNÜYOR; en az 5 tur yineleniyor |
| **Ah Bulan** (delirmiş dost) | VOH 12005–12200 [İ1] | 13 sn veda konuşması, 12019'da denetim, 12021–24 gövde ayağa kalkıyor | yakında kal; bölününce hedef seç | 22. sn'de **üçe ayrılıyor** (12046–47: binek + iki hayalet, iki can çubuğu) |
| **Unutulmuş Muhafız** | VOH 18865–18928 [İ] | 18871,75 kızıl daireler → 18872,5 vuruş: **~0,75 sn** | küreli hâlde uzak dur, sonra dön | yeşil zincir halkası (18874) 6 sn; ikinci tur 18890; saydam küre içinde **dokunulmaz, ~4,5 sn** |
| **Lilith, Yaradan** | BARB-L 11476–11550 [İ]; ROG 5255–5304 [İ1] | kaybolup iniyor (11496–98); kanat açılışı 11500,0 → çağrı 11500,5; gölge sürüsü sağdan sola tarıyor 11501–11511 | dalganın boşluğuna kaç; iki sınıfta da aynı | son evrede tür değişiyor |
| **Lilith, Nefretin Kızı** | BARB-L 11822–11894 [İ] | kan dalgası: yerde koyu diken 11876,0 → kızıl dalga 11878,0: **2,0 sn** | dar koridorda kal; kan çıbanına basma | çıbanlar yerde kalıyor; 11880–84 kızıl çizgi, ardından **zeminin üst sağı kopuyor**; yürünecek alan gözle ~yarıya iniyor |
| **Karum, Nefretin Köpeği** | BARB-L 8332–8395 [İ] | ön pençe yarığı: 8334,2 ısınıyor → 8334,4 vuruyor (**~0,2–0,4 sn**, kısa) | yana kaç | oyuncu 8357'de **boss öldükten sonra kalan ateşten ölüyor** |
| **Ashava** (iki kez) | BARB-L 8676–8730; VOH 20511–20573 [İ1] | kol kaldırma 8690,0 → açılma 8691,4: **~1,4 sn**; zehir göleti | kolun altına gir ya da arkasına geç | sersemleme çubuğu dolunca 8694–8703 **~9 sn yere yapışıyor**, üstünde beyaz mızrak |
| **Lilith'in Yakarışı** (1. perde) | DRU 4462–4506 [İ] | yelpaze kızıl çizgi 4468,25 → 4470,75: **~2,5 sn** | çizginin dışına çık | her hamle yerde **kalıcı kanlı kuyu** bırakıyor: 45 sn'de sahne delik deşik |
| Gemi yılanı, üç cadı | [E] | `D4.md` §4, `SEKIZ_ALAN` §9 | | |

**Ortak arayüz dili [İ]:** can çubuğunun üstünde 3, 4 ya da 8 **küçük üçgen**; can oraya inince üçgen sönüyor. [O] Bunlar iksir düşen eşikler: boss canı aynı zamanda oyuncunun nefesi. Altta ince sersemleme çubuğu.

### 3.2 Uyarı süresi özeti
0,2–0,4 sn (Karum pençesi) · 0,75 (Muhafız) · 1,4 (Ashava) · 2,0 (Lilith dalgası) · 2,5 (Yakarış). **Hızlı vuruşlar küçük, ölümcül olanlar 2 sn ve üstü.** Bizim Gorvan: 1,15–2,4 sn (`server/gorvan.js:28,38,44`); aralık doğru, ama 1 sn'nin altında "bıçak ritmi" hamlesi yalnız satır üçlemesi.

### 3.3 Yalnız okunanlar
| Boss | Ayıran tek kural | Kaynak |
|---|---|---|
| Mephisto (3 evre) | 1. evre kutsal kılıkta: ışın desenleri; %66'da yankıları aynı hamleyi yineliyor. 2: beş element. 3: yalnız kafa ve eller, sudan çıkıyor; kesik başların arasında dur; yavaş dalga **becerilerini elinden alıyor**, kürelerle geri alıyorsun; dalınca dalga merkeze çekiyor | [maxroll](https://maxroll.gg/d4/bosses/mephisto-boss-guide) |
| Kasap (oyun sonu) | sahne dilimleri saat yönünün tersine yanıyor; her %33'te 15 sn dönen beş ışın; ara evreden hemen önce sersemletirsen zemin yanmıyor | [maxroll](https://maxroll.gg/d4/bosses/the-butcher-boss-guide) |
| Belial | gözlerin BAKTIĞI yer yanıyor: bakmadığı yere geç; sahte kendini öldür; başka bossun ölümünden sonra pusu kuruyor | [maxroll](https://maxroll.gg/d4/bosses/belial-lord-of-lies-boss-guide) |
| Urivar | mızrakları sen dizdiriyorsun: dar daire çizersen kılıçlar dar yerden gelir; %33'te yerini üçer şövalye alır | [maxroll](https://maxroll.gg/d4/bosses/urivar-boss-guide) |
| Çift Azrail | tuzağın içinde 3 sn durursan patlıyor; ikisini birden sersemletmek tuzakları siliyor; %66'da mermi 4→6 | [maxroll](https://maxroll.gg/d4/bosses/corrupted-reaper-boss-guide) |
| Duriel, Andariel, Grigoire, Zir, Varshan, Bartuc, Azmodan, Avarice, Gezgin Ölüm, Buzdaki Canavar, Lilith'in Yankısı | [E] eski raporda okunmuş | `D4_DERIN_ANALIZ_V2.md` §3 |
| Hikâyenin öteki bossları (toplam ~28 + 8) | adları arama özetinden; tam liste sayfası kapalı | **doğrulanmadı** |

### 3.4 Yapımcı ağzından: Kasap nasıl kuruldu (KASAP, saniyeli) — Gorvan için en değerli kaynak
- 166–173: bütün hareketler "profesyonel futbolcu" gözüyle: iri ama **sandığından hızlı**.
- 196–201: boynuzların V'si silueti taşısın; kumaş bacağı yutmasın.
- 251–264: bağırınca yavaşlatıyor; tek zincir, tek kanca: çıkar, takılır, geri çeker. "Gerçekçi ve ağır."
- 284–294: kaçınca saniyelerce güvende olduğun bir-iki dev savuruş YERİNE sol-sağ-sol-sağ hızlı vuruş, sonra kafa.
- 303–315: süs çıkarıldı: "yalnız bir demir parçası; onu hiç zorlanmadan sallıyor." **Güç, silahın büyüklüğünden değil kolaylığından okunuyor.**
- 324–334: ödül güç değil, **gösterilecek ganimet** (atının yanına asılan satır).
- 412–424: oyuncu bir açık bulursa boss buna alışıyor.
- 475–498: kapıdan koşarak girişinde "dövüşeyim mi kaçayım mı" kararı için **tam yetecek süre** var; oyuncu onu UNUTTUĞUNDA geri gelmesi hedeflenmiş.

### 3.5 Birbirinden nasıl ayrılıyorlar
Sekiz dövüşte sekiz ayrı soru: *halkayı kim kıracak* (Haberci) · *hangisi gerçek düşman* (Ah Bulan) · *ne zaman vurulmaz* (Muhafız) · *nerede yer kaldı* (Lilith) · *neresi delik* (Yakarış) · *kolun altı mı arkası mı* (Ashava). Zayıfı: çoğunda ana cevap yine kaçmak. Oyuncu yakınması da okunurluk: Horadrik Muhafız'da kalkanın niçin kalkmadığı anlaşılmadığı için "40 kez öldüm", oyunu silen var (246274).

**Bizde bugün:** Gorvan 8 hamle, seçerek (`server/gorvan.js:7-9`), %66'da leş asması (`:47-48`), %40'ta 27→10 birim daralan ateş halkası, 40 sn (`:10-12`), ölüm yankısı (`:49`). **Halka D4'ün son bossuyla aynı ölçekte; eksiğimiz halkanın bir SONU ve kahramanı olmaması.** Öteki yedi boss sabit sırada (`BIZ.md` §4). Can çubuğunda eşik işareti kodda aramamda çıkmadı.
→ **Gereken:** her bossun tek sorusu; ölümcül hamle ≥ 2 sn, hızlı hamle ≤ 0,8 sn; halkayı bir olay kırar; boss öldüğü an sahnedeki tehlike söner.
→ **Telefonda:** evet, sunucu mantığı. **Kabul:** 9 bossta 9 ayrı cümle; test oyuncusu cümleyi kendisi söyler; bossun ölümünden sonra 0 ölüm (Karum hatası).

---
## 4. AÇIK DÜNYA
### 4.1 Işık ve renk ölçümü (tek kare, orta bölge; parlaklık 0–1, ton derece) [G]
| Yer (kayıt, sn) | Parlaklık | Ton | Doygunluk | Gözle |
|---|---|---|---|---|
| Güneşli bozkır (VOH 22802) | .40 | 22 kum | .42 | uzun gölge, at yolu |
| Ruh âlemi (11233) | .38 | 206 mavi | .63 | kendi ışığı olan su ve bitki |
| Kar kenti (22761) | .37 | 203 | .12 | soluk, meşale lekeli |
| Kutsal daire (12471) | .36 | 37 altın | .16 | tek beyaz kaynak |
| Kale (22914) | .33 | 27 | .49 | altın ışık huzmesi |
| Gece ormanı (19637) | .28 | 76 | .16 | mavi-yeşil pus |
| Liman kent (9200) | .27 | 67 | .17 | kırık güneş lekesi |
| Şelaleli orman (17644) | .26 | 84 | .20 | su, yosun |
| Kurak yayla (10260) | .19 | 32 | .57 | kahve, sandık ve çit |
| Yanan kamp (14592) | .16 | 331 | .39 | turuncu ateş + mor gece |
| Mor bataklık (13531) | .14 | 281 | .30 | turuncu tek kaynak |
| Mezar (18115) | .14 | 184 | .19 | yeşil taş |
| Nefret kovuğu (10614) | .12 | 1 kızıl | .61 | et zemin |
| Orman altı (9642) | .11 | 85 | .37 | |
| Mor-kızıl çekirdek (12205) | .05 | 333 | .60 | |

- **Parlaklık .05–.40 (8 kat), ton çemberin dört yanında.** Bizim altı ova bölgemiz L 46–70/255 = **.18–.27**, hepsi aynı kahve eksende; doygunluk .22–.32 (`BIZ8.md` §2). Yakınmanın sayısal karşılığı bu.
- **Bölge değişimi:** 9200–14592 arası 90 dakikada en az 9 ayrı palet: ortalama **~10 dk'da bir**; hikâye, karanlıktan sonra hep parlak yere çıkarıyor (kızıl kovuk → mavi ruh âlemi; mor çekirdek → altın daire). **Kontrast sırayla kuruluyor.**

### 4.2 On dakikalık yürüyüş (VOH 22660–23260, 10 sn'de bir, 58 kare)
| Dakika | Olay |
|---|---|
| 0–2 | kapıdan sığınağa, buluntu yazı; güneşli kente geçiş |
| 2–2,5 | başka bölgenin kentine uğrama, geri dönüş; at |
| 2,5–5 | düşman kalesi: üç ayrı alan, küre, 4,5. dakikada kale bossu |
| 5–6 | "Kale alındı" yazısı ve sahne; harita |
| 6–7,5 | kiler: dövüş, bir ruhla konuşma (iki replik), çıkış |
| 7,5–9,5 | açık alanda dört sürü dövüşü, eşya bakma, harita |
| 9,5–10 | yeni zindana giriş, ilk sürü |

**Ayrı olay: 9** (2 kent, kale, kale bossu, ele geçirme sahnesi, kiler görevi, ruhla konuşma, açık alan çatışması, zindan). Oyuncu usta; yeni oyuncuda az olur. Tek örnek.
- **Keşif nedeni:** yazıyla adı çıkan yer + haritada işaret + kapısı açık küçük iç mekân. **Geri dönme nedeni [O]:** ele geçirilen kale köye dönüşüyor; aynı yerde saatlik cehennem gelgiti ve dünya bossu.
- **Zemin ve düşman birlikte [İ]:** Yakarış'ta kan kuyusu, gemide sudan çıkan, ruh âleminde ışıklı hayvan.
- **Ses:** bölge ortam sesi ölçülemedi (yayıncı konuşuyor); yalnız [O].

**Bizde bugün:** 160×160 ova 2,5–4 dakikada bitiyor; ışık ve gök bölgeye göre değişmiyor, yalnız sis (`client/world.js:249-254`, `:553-565`, `client/atmo.js:21,82`); hava istemcide rastgele (`world.js:644-653`). Gerilim eğrisi ve 18 sn nefes var (`server/ugultu30.js:3`).
→ **Gereken:** 6 ova bölgesi parlaklıkta .10–.40'a, tonda en az 4 yöne yayılsın; her bölgede bir "alınınca değişen" yer. → **Telefonda:** evet (renk değerleri bedelsiz; değişen yer = iki hazır yerleşim). **Kabul:** yazısız 6 karenin 6'sı doğru bölgeye eşlenir; 10 dk'da ≥ 7 ayrı olay; alınan yer dönüşte farklı görünür.

---
## 5. HİKÂYE ANLATIMI
| Bölüm | Biçim (izlenen) | Kötünün sahneye çıkışı |
|---|---|---|
| Giriş [İ] SAHNE 0–560 | tek film: üç hırsız, kapı, ihanet; ilk 77 sn neredeyse karanlık | önce **sözü** (380), sonra kan (461), sonra **eli ve çıplak ayağı** (485–509). Yüz yok |
| 1. perde [İ] 557–760 | oyun içi motor: vaaz veren rahip; sakin, gündüz | 653'te vitray önünde **boynuz gölgesi**, 677'de yüz. İlk belirtiden yüze **~200 sn**. Bağırmıyor: insanların kendi günahını yüzlerine söylüyor |
| 2.–3. perde 845–1300 | baba-oğul, kalede ateş; iblisle pazarlık | 1085'te köpek başlı kötü, gövdesinin parçası parçası |
| 4. perde sonu 1301–1750 | melek sahnesi, tek büyük savaş filmi | öteki kötü ışıkla geliyor: iyi görünen soğukluk |
| Son 1800–2166 | karşılıklı konuşma; göze yaklaşma (2117) | kötü yenilince hüzün; asıl tehlike başka |
| Ek paket [G] VOH | 9 saatin çoğunda: kamera yaklaşır, arayüz silinir, iki-üç replik; 5–10 dakikada bir. Filmler yalnız dönüm noktalarında (300–640, 6080, 12620–12700, 18514–18768) | kötü, **yoldaşın kolunda** yaşıyor (12620–12700): tehdit, sevdiğin kişinin içinde |

- **Bossu yenmek ödül değil, kayıp [İ]:** Ah Bulan oynatıcıda ~11610'da düşüyor; yaslı konuşma, ölü hayvanın başı okşanıyor (11640–11760); **ganimet adları ancak 11780'de görülüyor**, yani ~2,5 dakika sonra (20 sn'de bir kare). Dövüşten önce de 13 sn veda var. Kötü değil, geç kalınmış dost.
- **Yazılı not akışı bozmuyor [İ]:** NEK 32126–32138 ve BÜY 14535–14542: dövüş bittiği anda "ölüler listesi" altta akıyor, oyuncu 12 sn boyunca yürümeyi ve toplamayı sürdürüyor. Aynı not iki ayrı kayıtta aynı yerde: ölüm nedenleri sayımı, mekânı tek kâğıtla anlatıyor.
- **Oyuncu niçin umursuyor (246267):** "Eski oyunların bossları yalnız ganimet torbasıydı… bunun ne düşüreceği umurumda değildi, ölsün istedim." 
- **Neye kızıyor (248314, 245364):** iblisin sonradan iyi niyetli çıkarılması; ağlayan yoldaşın uzaması; sevilen kişinin eziyetle öldürülmesi; "75 dakika ilahi"; yavaş yürütülen bölüm (245938).

**Bizde bugün:** 13 sahne, 57 satır (`BIZ.md` §11); masal kartı düşman yakındayken bekliyor (`client/ui.js:118-119`), parşömen ise ekran açıyor (`client/main.js:186`); sahne kamerası Gorvan'da var (`client/main.js:801`, `client/gorvan31.js`).
→ **Gereken:** Gorvan yüzünden önce sesiyle, eliyle, sofrasıyla gelsin; ölümünden sonra eşyadan önce bir insan anı. → **Telefonda:** evet. **Kabul:** ilk belirtiden yüze ≥ 60 sn ve ≥ 3 ayrı iz; ölümden ilk eşyaya kadar oyuncunun yürüyebildiği 8–12 sn'lik an; not okunurken denetim hiç kesilmez.

---
## 6. SES (ölçüm; duyulmadı)
| Kesit | Gürlük / oynama (LUFS / LRA) | Bas/orta/tiz % | Sıçrama/sn |
|---|---|---|---|
| BARB koşu 13–24 | −54,9 / 5,4 | 78/8/3 | 1,0 |
| BARB koşu 160–172 | −41,0 / 14,5 | 81/8/3 | 2,25 (ortanca ara 0,25 sn) |
| BARB sürü 60–110 / 170–230 | −36,1 / −35,8 | 71/15/4 | 1,26 / 1,08 |
| BARB boss 428–458 | −35,5 | 73/11/4 | 1,03 |
| SAHNE giriş 25–120 | −22,4 / **14,7** | 64/32/4 | 0,73 |
| SAHNE rahip + Lilith 575–745 | −20,9 / 13,5 | 63/30/7 | 0,89 |
| SAHNE savaş 1330–1500 | −16,7 / 13,7 | 61/33/7 | 0,30 |
BARB kaydı kısık alınmış; mutlak değil, **fark** geçerli: koşudan sürüye en az **5 LU**, sakin yerden 19 LU. Eski ölçüm 10–12 LU idi (`SEKIZ_ALAN` §6). 2,25/sn ritim adımla uyumlu ama adım olduğu doğrulanmadı.

**Konuşma** (makine yazıya döktü, süre sözcük sınırından; müzik altta olduğu için kaba):
| Ölçü | D4 | Biz (57 dosya, ortanca) |
|---|---|---|
| Hız | konuşurken 103–149 söz/dk | ölçülmedi (Türkçe ek yapısı kıyası bozar) |
| Cümleler arası sessizlik | **ortanca 1,3–2,6 sn**; duraklarla ortalama hız 34–78 söz/dk'ya iniyor | dosya içinde ≥ 0,3 sn duraklama ortancası **0**; dosya ortanca 3,7 sn |
| Perde aralığı (%10–90) | 7–12 yarım ses (kaba) | 11 yarım ses |

**Sonuç:** bizim sesin perdesi düz değil; eksik görünen şey **nefes ve sessizlik**. "Robotumsu" yakınmasının öteki kanıtlı nedeni 18 rolün tek sesten kaydırılması ve üstüne sabit yankı konması (`BIZ8.md` özet). Karar kulakladır, Emre Bey'in.
- **Tekrar cezası [O]:** 4 saniyede bir aynı yutkunma sesi yüzünden oyuncular "oyunun sesini kapattım" yazıyor (248561; 5 ileti; ilki 21 beğeni, Mayıs'tan Temmuz'a sürüyor). Bizde `k_stick` 3 dosyayla dakikada 375–1026 istek alıyor (`BIZ8.md` §9): aynı hata, daha sık.
- **Yapımcı [O]:** "yaşayan ses", malzemeye göre kırılma, önemli canavarın öne çıkması (`SEKIZ_ALAN` §6). Boss müziğinin yapısı: **doğrulanmadı**.

**Bizde bugün:** tek adım havuzu, 330 ms (`client/audio.js:126`); önem sırası var (`:14`); sessizlik anı var (`:66-67`); bütün bosslara 4 parça.
→ **Gereken:** konuşmada noktada 0,5–0,9 sn, sahnede 1,3 sn ve üstü sus; 3 dosyalı sesleri 8+ çeşide çıkar ve saniyede 4 ile sınırla; bölge başına ortam. → **Telefonda:** evet. **Kabul:** 60 sn dövüşte tek dosya ≤ 12 kez; sahnede duraklama payı ≥ %35; iki zindanın ses karışımı ≤ %40 aynı.

---
## 7. BECERİ AĞACI, EŞYA, ZANAAT
- **Ağaç [O]:** her becerinin üç dalı, dal başına bir seçim; üçüncü dal üç yoldan biri. 2026'da pasifler kaldırıldı ve bu **pişmanlık** doğurdu: "her yapının kullandığı küçük faydalar eşya yuvasına taşındı, kimse yuva harcamıyor" (274683). → Bizim 11 pasif silinmesin; sayıdan davranışa çevrilsin.
- **Eşya görünüşü [T]:** S15 114–126: sekiz sınıfın takımı tek karede ayrılıyor; fark **baş, omuz, sırt**. Güç kaynağı üç renk taş olarak kahramanın yanında dolaşıyor (74–82).
- **Eşya adı kirliliği [İ]:** İBL-S 9015–9024, NEK 32119–32128: sıradan ad, dövüş sürerken cesedin üstünde. BARB-L 8373–8395: bosstan sonra **22 sn kesintisiz kart karşılaştırma**.
- **Zanaat [O]:** küp ekler, çıkarır, kilitler, dönüştürür. En sık yakınma **yön verilememesi**: "her bir satır eşyayı bozuyor" (273381), "5 set taşı verdim, istediğim takım gelmedi, en azından yönlendirebileyim" (273381). Aranan tek eşya için 35–40 deneme (269935). Sezon gücü sezon bitince geliyor (273734, 41 beğeni; 273990, 83 beğeni).
- **Ders:** şansın üst sınırı olmalı. "N denemede kesin" sözü, en sevilen küçük iyilik olur.

**Bizde bugün:** yönlü dökme zaten var ve en iyi kararımız (`shared/iz29.js:21`); ama +N gücü ×13'e çıkarıp ötekini eziyor, +15 ortalama 247 deneme (`BIZ8.md` §6); ağaç çizgileri +%1 (`shared/tree25.js:11-12`).
→ **Gereken:** aranan usta eşyada sabır sayacı; dövüşte sıradan ad gizli; ağaçta bir puan = bir görünür değişim. → **Telefonda:** evet, bedelsiz. **Kabul:** hedef eşya en çok 12 boss ölümünde kesin; dövüşte ekranda ≤ 3 ad; 49 düğümün ≥ %40'ı davranış.

## 8. FİZİK VE ATMOSFER
- [İ] **Zemin hafıza tutuyor:** DRU 6216–6225 karda kan gölleri; NEK 32122–27 parça yığını; Yakarış kuyuları; ruh halkasının çatlağı. Hepsi basit damga, gerçek benzetim gerekmiyor.
- [İ] **Araba izi, ayak izi** karda DRU 6192–6197 boyunca kahramanın ardında.
- [İ] **Büyü zemini aydınlatıyor:** alev ışını hat boyunca taşı turuncuya boyuyor (14533,7–14534,8); buz halkası kısa süre camgöbeği (14524,1–,3).
- [İ] **Gölge sahneyi büyütüyor:** Lilith'in kanat gölgesi gövdeden önce ve daha iri (11497,25–11498,5); inişi yerdeki gölge haber veriyor.
- Vuruş donması **ölçülmedi**: yayın sıkıştırması donmayla yinelenen kareyi ayırtmıyor.

**Bizde bugün:** iz sistemi 96 damga (`client/izler29.js:14`), 48 kırık parçası (`client/kirik28.js:3`), eklemli ceset (`client/ceset29.js`); süslerin çoğu tepkisiz, ateş hiçbir şeyi yakmıyor (`BIZ8.md` §7–8).
→ **Gereken:** boss sahnesinde izler dövüş boyunca kalsın; iniş hamlesinde önce büyüyen gölge. → **Telefonda:** evet; gölge = tek damga. **Kabul:** Gorvan bitince zeminden dövüşün hikâyesi okunur; iniş yerini oyuncu yalnız gölgeden bulur.

---
## 9. YORUMLAR
### 9.1 Bugünkü sürüm (28 Nisan – 26 Aralık 2026)
Resmî forumdan sınıf ve genel bölümlerin en çok konuşulan konuları: 277 ileti okundu (konu başına ilk + en beğenilen 5; her birinin ilk ~300 karakteri), **146'sı konuya göre elle ayrıldı** (39 konu). Bir ileti birden çok yere girebilir. Forum yakınmaya eğilimlidir; oranlar bütün oyuncuları temsil etmez. Bağlantı: `https://us.forums.blizzard.com/en/d4/t/<numara>`.
| Konu | İleti | Ayrı konu | Örnek numara |
|---|---|---|---|
| Hata, giderilmeyen bozukluk | 45 | 13 | 255501, 263844, 262749, 246784 |
| Ganimet/zanaat şansı − | 29 | 9 | 273990, 273734, 269773, 273381 |
| Yapı çeşidi dar, tek yol − | 22 | 12 | 265662, 255081, 258576 |
| Yapı kurma zevki **+** | 17 | 11 | 254276, 271262, 251947 |
| Stüdyo dinlemiyor − | 13 | 11 | 273990, 274565 |
| Görünüş isteği | 13 | 3 | 247146, 262524, 263503 |
| Hareket/canlandırma akmıyor − | 11 | 7 | 262413, 250163, 250519 |
| Etkinlik ve sezon zayıf − | 7 | 3 | 274583, 273734 |
| Tekrar eden ses − | 5 | 1 | 248561 |
| Boss kuralı anlaşılmıyor − / açık **+** | 4 / 1 | 1 | 246274 |
| PoE2 daha derin / D4 daha kolay | 4 / 2 | 2 | 274270 |
| Hareket akıcı **+** | 3 | 1 | 262413 |
Ayrıca hikâye konuları (248314, 246267, 245364) ve 251947'den: **olumsuz 10, olumlu 6** (benim sayımım). 248314'ün ilk iletisi başka oyuncularca yapay zekâ yazısı olmakla suçlanıyor; ağırlığı düşük tutuldu. Büyücü'ye özel 5 konu daha okundu (274683, 274011, 272360, 272987, 270437).

### 9.2 Eski sürüm (Mart 2023 – Haziran 2024)
En beğenilen 34 konu başlığı ve girişi okundu. Dert başka: güç kısıtlamaları (87517: 3548 beğeni; 89131), Büyücü zayıf (68778, 87491), **heyecan verici eşya yok** (85930: 840; 50962: 778), düşmanın oyuncuyla seviye atlaması (40559: 771), kamera çok yakın (2088: 823), Druid gövdesi (8659: 3531), "kaynak beklemek istemiyoruz" (31222: 997), efektten hiçbir şey görünmüyor (25130: 327).
**Bitmiş dertler:** eşya sıkıcılığı ve güç hissi büyük ölçüde değişmiş. **Süren:** efekt kirliliği, sınıf gövdesi, tek geçerli yapı. **Yeni:** hata çokluğu, kesin yolu olmayan şans, sezon gücünün geç gelmesi.

### 9.3 İncelemeler (Nisan–Mayıs 2026)
**Uyarı: hiçbirinin sayfası açılmadı** (pcgamer, pcgamesn, windowscentral, gameinformer, gamingbolt, destructoid bu oturumun ağında kapalı; icy-veins 403). Aşağıdakiler web aramasının özetidir; tam metinle doğrulanmalı.
| Yayın | Not | Övgü | Yergi |
|---|---|---|---|
| [PC Gamer](https://pcgamer.com/games/rpg/diablo-4-lord-of-hatred-review) | 90 | oynayışı kökten değiştirmiş | – |
| [PCGamesN](https://www.pcgamesn.com/diablo-4/lord-of-hatred-review) | 8/10 | en iyi oyun sonu | hikâye şoka yaslanıyor, bedel hissi yok |
| [Windows Central](https://www.windowscentral.com/gaming/a-masterpiece-diablo-4-lord-of-hatred-review) | 5/5 | hikâye, müzik, görüntü; Şövalye'nin sesi | – |
| [Gaming Trend](https://gamingtrend.com/reviews/diablo-iv-lord-of-hatred-review/) | 95 | iki yeni sınıf | cevapsız hikâye soruları, zayıf balık tutma |
| [GamingBolt](https://gamingbolt.com/?p=642939) | – | sınıflar eğlenceli | hikâye ağır aksak kapanıyor |
| [Stevivor](https://stevivor.com/reviews/diablo-4-lord-of-hatred-review-ya-hate-to-see-it/) | – | yeni ağaç | Şövalye fazla edilgen |

---
## 10. BİZİM OYUNA: SIRALI 10 İŞ (Büyücü + Çürük Mahzen + Gorvan önce)
| # | İş (masal diliyle) | Dosya | Kabul | Bedel | Büyüklük |
|---|---|---|---|---|---|
| 1 | **Büyü çakar, örtmez:** 5 becerinin parlaklığı 0,2 sn'de iner; koyu çekirdek, parlak kenar; kalıcı olan yalnız yerdeki iz | client/kit28.js, kit28x.js, skillfx.js | §2 kabulü; önce/sonra 30/sn şerit | eksi | orta |
| 2 | **Halkayı Elif kırar:** ateş halkası daralırken Gorvan geri çekilir, leşleri salar; Elif kazanı devirince halka söner (yardımcı akış `elifAid` var) | server/gorvan.js:10-12, server/mahzen.js:142-157 | halka 25–30 sn; kıran olay görülür; tek oyuncu da yapabilir | yok | orta |
| 3 | **Kasabın eli:** tek dev savuruş yerine 0,4 sn arayla sol-sağ-sol-sağ, sonra kafa; bıçak eline hafif gelsin. (D4 Kasabı kopyalanmaz: bizim satır sofraya, masaya saplanır) | server/gorvan.js:24, client/gorvan31.js | kaçan oyuncu en çok 1,5 sn "boş" kalır; test: 12 tohumda kaçan kazanır | yok | küçük |
| 4 | **Yüzünden önce sofrası:** 1. katta satır sesi, 2. katta uzayan gölgesi, kapıda eli; yüz yalnız salonda | server/mahzen.js, client/gorvan31.js, golge29.js | ≥ 3 iz, ≥ 60 sn; oyuncu "geliyor" der | düşük | orta |
| 5 | **Önce insan, sonra ganimet:** Gorvan ölünce bütün tehlike söner, ışık ısınır, tutsak bir cümle söyler, 8–12 sn sonra eşya | server/gorvan.js:49, client/olum30.js, ganimet30.js | ölümden sonra 0 ölüm; oyuncu yürüyebilir | yok | küçük |
| 6 | **Sus payı:** konuşmada noktada nefes, sahnede 1,3 sn ve üstü sessizlik; 3 dosyalı vuruş seslerine çeşit ve saniye sınırı. Yeni ses Emre Bey'in kulağından geçer | client/audio.js:91,126, public/assets/vo, snd | §6 kabulü | düşük | orta |
| 7 | **Altı ova, altı saat:** değirmen öğle, kemik tarlası ak sis, kurt sırtı mavi kar, tapınak kor… ışık + gök + zemin tonu | client/world.js:249-254,553-565, atmo.js | parlaklık .10–.40; 6/6 eşleme | yok denecek kadar az | orta |
| 8 | **Yer unutmaz:** boss sahnesinde satır yarığı, kan ve kor dövüş sonuna kadar kalır; iniş önce büyüyen gölge | client/izler29.js:14 | §8 kabulü | düşük | küçük |
| 9 | **Kurtarılan yer:** ovada bir değirmen/kervan kampı; alınınca ateşi yanar, insan gelir, düşman azalır | server/mapgen.js, sim.js, client/koy29.js | 10 dk'da ≥ 7 olay; dönüşte farklı görünür | düşük | büyük |
| 10 | **Sabır sayacı:** aranan usta eşya N boss ölümünde kesin; yazısı örste görünür | server/sim.js, shared/iz29.js, client/ui.js | ≤ 12 ölüm; sayaç hiç sıfırlanmaz | yok | küçük |
**Alınmayacaklar:** bütün ekranı saran kalıcı halka (İBL-S), üst üste ganimet adları, sezonla silinen güç, beceriyi eşya hatasına bağlayan set, uzun ağlayan yoldaş, D4'ün Kasabı/adı/sözü.
Ortak kapı: "yok" yazan bedeller tahmindir, **telefonda ölçülmedi**.

## 11. İzlenmeyen, açılamayan, doğrulanamayan
- **İzlenmedi:** Mephisto, Duriel, Andariel, Belial, Kasap (oynanışta), Zir, Grigoire, Varshan, Buzdaki Canavar, Bartuc, Astaroth, Azmodan, Avarice, Azrail'ler; 2026 ek paketinin hikâyesi (yalnız ilk 12 dk [E]). Urivar yalnız genel tabloda (15034–15211).
- **Eksik kalan görev maddeleri:** sınıf başına 3 imza becerinin hepsi sayılamadı (Büyücü 3, Şövalye 2, ötekiler 1; Barbar ve Druid'de kalabalıktan net kare çıkmadı); boss müziği; sınıf sesi; bölge ortam sesi; 5 incelemenin tam metni.
- **Kapalı sunucu** (zorlanmadı): archive.org'un dn600301, dn601206, dn600204, dn802903, dn601709, dn601700, dn601708, dn801205, dn801207, dn800302, dn800307, ia803106, ia903104, ia801409, ia803107, ia600101, ia600709 sunucuları; dolayısıyla 15. sezon oynanışı (DQpmhw46EUY), İblis çağıran uzun yayınları ve hikâye anlatım söyleşisi (v34rg4Fa9Lw) bakılmadı. İzin verilirse ilk bakılacak: ia801409, dn802903, ia600101.
- **Steam yorumları:** `appreviews` adresi bu oturumda ana sayfaya yönlendirdi (302); yorumlar bu yüzden resmî forumdan alındı.
- srf_20230706 (Boss Killer) dosyası 70 sn'de açılmadı.
- Tek kişi saydı; yayın sıkıştırması ±1–2 kare hata yapar.

## 12. Kaldığım yer
1. Kapalı sunuculara izin çıkarsa: DQpmhw46EUY (Diablo'nun dönüşü, 18 dk) ve v2758983557 (İblis çağıran + 2026 hikâyesi).
2. Barbar ve Druid için 1080p kayıttan 30/sn şerit; vuruş donması ancak sıkıştırmasız kayıtta ölçülür.
3. Aynı şeritleri bizim oyunda çek (1, 3 ve 8. işler için önce hâli), yan yana koy.

---
## EK (30.12): tamamlanan eksikler
Kod değişmedi, oyun oynanmadı, **hiçbir ses kulakla duyulmadı** (dosya ölçüldü). [İ] sık kare · [İ1] saniyede 1–2 kare · [G] genel tablo. Saniyeler dosyanın kendi saniyesidir.

| Kısa ad | Kayıt (archive.org) | Bakılan yer |
|---|---|---|
| S15-O | youtube-DQpmhw46EUY, 12 Eylül 2026, buz Büyücüsü, 18 dk, yorumcu sesi YOK | tamamı 6 sn'de bir; Belial, Mephisto (iki hâli), Diablo saniyede 1; Baal 1,4 sn'de bir; 12 kesit 10–15/sn |
| SW2 | youtube-xLCtk5tXtPU, 17 Eylül 2026, Barbar, 13,5 dk, yorumsuz | tamamı 16 sn'de bir; 10–34 (3/sn), 17–20 (12/sn), 750–814 |
| SKO | youtube-q1Sb0Yo8U6k, 9 Nisan 2026, İblis çağıran, 21 dk, yorumsuz | tamamı 16 sn'de bir; 10–18, 298–322 (2/sn), 1176–1266; üç kesit 6–15/sn |
| HİK | twitch-vod-v2758983557, 28 Nisan 2026, İblis çağıran + 2026 hikâyesi, 5,5 saat | 2300–19900 arası 100 sn'de bir kare; dört sahne 20–40 sn'de bir |
| KASAP | youtube-3AAZJXcb0AU, yapımcı belgeseli | kalan 145–568 sn; içindeki gerçek oynanış kesitleri 8–12/sn |

### EK.1 Güncel sınıflar: becerinin ömrü [İ]
| Beceri | Hazırlık | Tam boy / parlak | Sönme ve iz |
|---|---|---|---|
| Büyücü, buz halkası (S15-O 936,3) | görülmedi | 0,1 sn / 1–2 kare | 936,6'da bitti: **0,3 sn** |
| Büyücü, büyük beyaz patlama (188,9) | – | ekranın üçte ikisi, **0,2 sn** | 189,2'de yalnız soluk pus |
| Büyücü, buz küresi patlaması (127,6) | ince iz ~1 sn uçar | 0,1 sn | 127,9'da bitti |
| Büyücü, duran soğuk alanı (119,3→~123) | 0,2 sn | 119,47'de halka biter | soluk alan **~4 sn** kalır; boss içinde koyu gövde olarak okunuyor |
| İblis çağıran, pençe yayı (SKO 15,58 / 17,08) | elde pembe kor ~0,25 sn (14,9–15,17) | 0,08 sn | 0,17–0,25 sn |
| Barbar, yeşil şok küresi (SW2 18,42 / 19,50) | – | **1 kare** dolu küre | ince çerçeve 0,35 sn |
| Barbar, yerdeki kor yarığı (SW2 17,25→) | 0,4 sn'de çizilir | sürekli kor | **3–5 sn** yerde kalır, gövdeyi örtmez |

- **§2.1'in sonucu 2026'da da geçerli** (parlak ≤ 0,2 sn). Eklenen kural: *kalıcı alan soluk olur, düşman üstünde koyu kalır; parlaklık yalnız ilk karelerde.*
- **Sınıf rengi:** İblis çağıran pembe-kızıl, buz Büyücüsü ak-mavi, Barbar yeşil + kor. Bu üç yapı 320 piksellik karede bile ayrılıyor. İblis çağıranın iri iblisi kahramanın yanında **kalıyor**; kahraman gövdesi ise koyu bölgede sık sık kayboluyor (SKO 304–322): alınmamalı.

### EK.2 Bosslar
| Boss | Kayıt ve ölçüm | İstenen cevap | Evre / sahne |
|---|---|---|---|
| **Kasap** [İ] (KASAP) | satır ve kanca elleri değişerek vuruyor: 290,38 · 291,00 · 291,58 · 292,17 · 292,75 · 293,33 · 293,92 → **0,58 sn'de bir, aralıksız 7 vuruş**; her birinde kol ~0,25–0,3 sn önce kalkıyor. Oyuncu 271,5'te ışınlanıyor, boss karede yok; 273,5'te ekranın kenarında beliriyor, **274,0'da çarpıp sersemletiyor** | ritmin arasında yana geç; kaçınca kazandığın süre ~2,5 sn, dönüşü sersemletme | açık evre yok; boss kaçanın üstüne geri geliyor. Büyü parlarken (306–311) gövdesi hep koyu ve okunur |
| **Belial** [İ] (S15-O 113–207; SW2 750–809) | (a) yer halkaları iki kenardan ortaya yürüyor: 110,8 → ilk patlama 112,4 = **1,6 sn**. (b) kayboluyor 125,0; ışık çizgileri 126,0; kopyaları 126,1–126,5; hepsi birden püskürtüyor 127,8 = **çizgiden 1,8 sn**. (c) beliren gözler (177'den sonra) kırmızı halka açıyor | dalganın arkasına geç; iki çizginin arasında dur | SW2 784–793: kürsüde çöküyor, ışık yeşile dönüyor, salonun ardından **dev gövdesi yükseliyor (~9 sn, tehlikesiz)**; sonra gözlerinden yeri biçen ışın (799–801) |
| **Mephisto, eski hâli** [İ] (S15-O 317–396) | kollar açılır 354,5; gökte taşlar 354,8; ilk çarpma 356,2 = **1,4 sn**, 1,5 sn'yi aşkın yağıyor | alandan çık, sürekli yürü | tek evre; salonun kızıl sisi sınırı gizliyor |
| **Mephisto, çürüyen ilah** [İ] (926–1056; iki ışık turu 959 ve 1006) | (a) salonun yarısını kesen çizgi: 936,9 → patlama 938,0 = **1,1 sn**. (b) ince ışık damlaları ~1 sn. (c) **salon kararıyor 958,5 → ışık patlıyor 959,7 = 1,2 sn**, yakıcı ışık ~19 sn sürüyor | (c)'de boynuz sütunların **gölgesine** gir; ışık gerçekten siperin arkasına vurmuyor | sütunları önceki hamlesiyle (948–955) **boss kendisi dikiyor**: saldırısı sonraki sığınağın oluyor. 1046–1051'de yere serilip ~5 sn açık kalıyor |
| **Diablo** (15. sezon) [İ] | giriş: yerde kor çizgileri 745,8 → 748,5, boss 748,7'de fırlıyor = **3 sn**. Alev halkası 771,0 → 772,3 = **1,3 sn**. Kemik kafes: sarı toz 825,7 → kafes 826,8 = **1,1 sn** | halkadan çık; kafes kapanmadan yürü | 785–791 ve 799–805: ekran kararıyor, **yalnız oyuncunun çevresi** aydınlık; 792–812 taş canavar kalbini kırma arası; sonra geri dönüyor |
| **Baal** (15. sezon) [İ1] | 580–670; uçuruma uzanan dar taş yol, ateş püskürtme, yerden kollar | yolda kal, kolları kes | ayrı evre görülmedi |
| **Dipsiz deniz canavarı** (SKO, bölge olayı) [İ1] | oyuncu dar kumsalda; iki dev kol kıyıyı süpürüyor; baş sudan çıkınca vuruluyor (1189–1206) | kolların arasında kal | 1207 dalıyor, 1210'da oyuncu **canavarın içinde**: ~43 sn midedeki urları kırıyor, 1255'te yeniden kıyıda |

- Uyarı sürelerinin güncel özeti: 1,1 · 1,1 · 1,2 · 1,3 · 1,4 · 1,6 · 1,8 sn. §3.2'deki 0,2–2,5 aralığını doğruluyor; **oyun sonunda çoğunluk 1,1–1,8**. Bizim Gorvan 0,55–2,4 (`server/gorvan.js:26,28,38,44`): aynı aralık.
- Bu kayıtlarda bosslar güçlü karakterle çabuk ölüyor (Belial ~90 sn, Mephisto ~75 ve ~130 sn): **dövüş süresi örnek alınmaz.**
- **Birbirinden ayıran şey hamle sayısı değil, salonun tek kuralı:** Belial = nereye baktığı, Mephisto = siperin gölgesi, Diablo = görüşün daralması, Baal = dar yol, canavar = yer değiştirme. Bizde her bossa bir cümlelik böyle bir "salon kuralı" yazılmalı.

### EK.3 2026 hikâyesi, ilk 12 dakikadan sonrası (olay örgüsü bilerek yazılmadı) [G]
- **Anlatım payı** (2300–19800 arası, 176 kare, gözle sınıflandı, ±3 puan): film **~%6**, oyun kamerasıyla arayüzsüz sahne **~%11**, oynarken alt yazılı konuşma **~%5**; kalanı oyun, harita ve menü. Açılış filmi uzun (geçmiş özetiyle 2260–2760, ≥ 500 sn); sonrasında oyuncu 3000'de hemen yürüyor.
- **Kötünün sahneye çıkışı [20 sn'de bir]:** 6240–6560 (en az 320 sn) tek film; asıl yüzü yalnız **bir görüntüde, birkaç saniye** (6380), kalanında sıradan bir insan bedeninde ve kalabalığın önünde. Şok, canavardan değil **tanıdık yüzdeki kandan** geliyor (6400–6420, el yakın çekimi 6440). Oyuncu bunu bilir, kalabalık bilmez: gerilimin kaynağı bu.
- **İkinci güçlü kişinin gelişi:** 8160–8280'de oyuncu yaklaşık iki dakika kendi bedeninden uzanan **kızıl bir ışık izini** izleyerek yürüyor; yüz yüze gelme ancak 8300'de. Konuşma (8320–8440) **oyunun yüksek kamerasında**, küçük figürlerle; tek yakın çekim oyuncunun kendi yüzü (8340). Ucuz ve etkili.
- **Anı zindanı** (18900–19620): düşman ve boss "bir anı"; dövüşürken konuşuyor (19420), yenilince ölmüyor, **oturup konuşmayı bitiriyor** (19540). Boss ile hikâye aynı yerde.
- **Mekân anlatıyor:** kıyı kenti ak taş ve öğle güneşi (6600–7600), altındaki lağım yeşil ve kapkara (5000–5900). Kötülük güneşin altında oluyor; karanlık varsayılan değil.
- **Uyaklı anlatıcı [makine yazıya döktü] (S15-O):** her yeni yerde yaşlı bir anlatıcı birkaç uyaklı dize söylüyor, oyuncu **dövüşmeyi bırakmadan** dinliyor: 2–23, 23–50, 221–238, 408–430, 675–697, 870–897, 1067–1088. Yedi yerde yedi kısa parça, oyunu durduran sahne yok.
  → **Masal oyunu için en uygun bulgu:** tekerleme geleneğimiz hazır. Sözler bize ait olur; dize yapısı ve metin alınmaz.
- **Finali izlenmedi:** yayın 19800'de hikâye bitmeden kapanıyor.

### EK.4 Ses (konuşmasız aralıklar; ölçüldü, duyulmadı)
Aynı kayıt içinde **fark** geçerli; iki kaydın mutlak gürlüğü kıyaslanmaz (S15-O çok yüksek alınmış). Efekt ile müzik ayrılamadı.
| Yer (SKO) | Gürlük LUFS | Bas <120 / orta-alt / orta / tiz % | Ağırlık merkezi |
|---|---|---|---|
| Bataklık 52–78 | −23,9 | 45/30/19/6 | 611 Hz |
| Kule 140–156 | −25,7 | 42/35/16/7 | 609 |
| Gri kayalık 164–190 | −23,3 | 35/32/24/10 | 793 |
| Güz tepeleri 544–570 | −24,2 | 36/35/19/10 | 775 |
| Kıyı 576–616 | −20,2 | 34/33/24/9 | 758 |
| Lav yamacı 624–700 | −19,2 | 46/31/17/6 | 549 |
| Arşiv: konuşmalı sakin 240–290 → dövüş 300–335 | −26,5 → −15,8 | 46/28/20/6 → 56/20/16/8 | 601 → 655 |
- **Bölgeler iki kümeye ayrılıyor:** kapalı/ağır yer (bataklık, kule, lav) baslı, merkez 550–610 Hz; açık yer (kayalık, güz, kıyı) havalı, 760–790 Hz. Gezinti sessiz (−19…−26), dövüş **~11 LU** yüksek. Eski 10–12 LU ölçümünü doğruluyor.
- **Boss girişleri birbirinin tersi:** çürüyen ilahta 915–922 arası **neredeyse sessiz** (−31…−44 dB; yalnız kapı 917'de −15), boss inince 926–927'de −10 dB: **~30 dB sıçrama**. Diablo'da sessizlik yok, 740'tan beri −12…−18 dB uğultu ve tek yıldız çizimi.
- **Boss ölümü:** Belial düşünce ses 204'te −14 → 211'de −32 dB: **7 sn'de ~18 dB iniyor**, sonra yeni kapı.
- **Boss dövüş sesi** (bas payı): Belial 38, Mephisto 37 ve 34, Baal 43, Diablo **48**. Diablo en ağır ve en tonlu (tonal pay 69; ötekiler 59–64). Müziğin yapısı hâlâ doğrulanmadı.

### EK.5 §10'daki 10 işi değiştiren bulgular
| # | Değişiklik | Neden |
|---|---|---|
| **3** | **DÜZELTME:** "0,4 sn arayla" → **0,58 sn**. Bizim satır aralığı zaten 0,62 (`server/gorvan.js:26`), yani hız doğru. Eksik olan: el değiştirme, 3 yerine **6–7 kesintisiz vuruş** ve arada kapanmayan takip. Kabul "1,5 sn boş" → **2,5 sn**, dönüş kenardan ve sersemleten hücumla | Kasap artık ölçüldü (EK.2) |
| **2** | Halka işi kalır; `ocak` hamlesi (`gorvan.js:44`) güçlenir: önce salon 1,2 sn **kararır**, sonra soluk **gerçekten masanın arkasına vurmaz** ve birkaç saniye sürer. Siperi boss kurar: astığı leşler (`gorvan.js:48`) yere düşünce sığınak olur. Yazılı uyarı ("Bir masanın arkasına geç!") ikinci sıraya iner | Mephisto'nun ışığı |
| **4** | Kapıda sessizlik ölçülü olsun: **7–8 sn neredeyse sus, tek kapı sesi, sonra ~1 sn'de tam ses**. `sus()` hazır (`client/audio.js:66`) | EK.4 |
| **1** | Kurala ek: kalıcı alan soluk, düşman koyu; bütün ekranı kaplayan patlama en çok 0,25 sn | EK.1 |
| **5** | Doğrulandı: ölümden sonra ses 7 sn'de sönsün, ganimet ondan sonra düşsün (SW2: ölüm 803, ganimet 808) | EK.2, EK.4 |
| **7** | Ortam sesi de iki kümeye ayrılsın: açık ova havalı, kapalı yer baslı; yalnız ışık değişmesi yetmez | EK.4 |
| **YENİ 11** | **Tekerleme:** her yeni kata girerken masalcı 3–4 özgün dize söyler, oyun durmaz, dövüş başlayınca kısılır. Büyüklük küçük, telefon bedeli yok denecek kadar az. Kabul: oyunu durduran 0 sn; aynı dize 1 saatte yinelenmez; ses Emre Bey'in kulağından geçer | EK.3 |

**Sıra önerisi:** 3 ve 4, 1'in hemen ardına çıksın (ikisi de küçük, ölçüsü kesin). 6, 8, 9, 10 değişmedi. Bedeller tahmindir, telefonda ölçülmedi.

### EK.6 Hâlâ izlenmeyen, doğrulanamayan
- **Duriel, Andariel:** archive.org'da açık kayıt bulunamadı (bir arama yapıldı). **İzlenmedi.** Kasap'ın oyun sonu sürümü (yanan dilimler) de izlenmedi; ölçülen, zindanda basan hâlidir ve kesitler kurgulanmış belgeseldendir (yavaşlatma ihtimali dışlanamadı).
- 2026'nın Druid, Nekromant, Haydut, Ruh sınıfı ve Şövalye oynanışı bu kayıtlarda yok; 2026 hikâyesinin finali; Mephisto'nun üçüncü evresi (S15-O'da görülmedi).
- Kapalı çıkan ve zorlanmayan sunucular: ia803108, ia903104 (youtube--w8brdAEYvM, 61 dk). SW2, arşivin aynı kayıt için listelediği öteki sunucudan (ia903108) alındı.
- youtube-Hre9UuZKLug (İblis çağıran oyun sonu): arşivde video dosyası yok, yalnız bilgi sayfası.
- Kontak sayfaları: `/tmp/claude-0/s/287340615725/scratchpad/d4b/k/` (en yararlılar: `kasapR_1`, `kasapA_1`, `bel_1`, `mef2_1`, `mef2_2`, `dia_1`, `dia_2`, `Y_Xm3Xd1`, `W4_1`, `B1_1`, `hikaye`, `wlh_ll_aa`, hepsi .jpg).
