# ÖTEKİ OYUNLAR DERİN ANALİZ (2026-12-30): Hades, Hades II, Grim Dawn ve ötekiler
Hedef düzey Diablo 4 ve PoE2; buradakilere yalnız "alınabilecek şey var mı" diye bakıldı. Kod, varlık, ad, hikâye alınmaz. **Bütün işler ÖNERİDİR, oyun kodu değişmedi.**
Üstüne kurulduğu raporlar: `INDIE.md`, `INDIE5_2026.md`, `DARK_WORLD.md`, `SEKIZ_ALAN.md`, `BIZ8.md`, `D4_DERIN.md`. Oralarda ölçülen burada yinelenmez.

## 0. Nasıl bakıldı, sınırı ne
- Hiçbir oyun oynanmadı. **Hiçbir ses kulakla duyulmadı**; dosya ölçüldü, konuşma makineyle yazıya döküldü (küçük model, yanlış sözcük yapar).
- **[İ]** gerçek oynanış videosu, kare kare · **[Ö]** gerçek oynanışın YouTube önizleme kareleri (2 ya da 10 sn'de bir; tempo ve mekân için yeter, **vuruş hissi için yetmez**) · **[O]** yalnız okundu · **[E]** eski raporumuzda izlenmiş.
- Hades'in (ilk oyun) akan videosu yalnız 26 dakikalık ilk koşuda açıldı. Bossları 2 sn'de bir kareyle izlendi: hamlenin **ne** olduğu görüldü, uyarı süresi milisaniyeyle ölçülemedi.
- Saniyeler videonun kendi saniyesidir.

| Kısa ad | Kayıt | Bakılan yer |
|---|---|---|
| H1-İLK [İ] | archive.org hades-life-1, ilk koşu, ilk ölüm, ilk eve dönüş (26 dk) | tamamı 10 sn'de bir; 9 konuşma parçasında ses ölçümü |
| H1-MEG, H1-HİD, H1-THE [Ö] | YT tQBbFaGCstQ, J8khwIrF3LQ, N7JpEmIYtqs | tamamı 2 sn'de bir (96 + 84 + 124 kare) |
| H1-TİS, H1-ALE [Ö] | YT SuuDstAXuNg, p4KJ6W65izI | tamamı 2 sn'de bir (90 + 86) |
| H1-BOSS [Ö] | YT lfMD9xv6Pww, bütün bosslar, yorumsuz (30 dk) | tamamı 10 sn'de bir (182) |
| H1-TAM [Ö] | YT DSltkdG4t-8, tek tam kaçış, yorumsuz (48 dk) | tamamı 10 sn'de bir (287) + renk ölçümü |
| H1-SİL [Ö] | YT GlV6omZqbJo ve KkxNV4ThQlE, altı silah | tamamı 5 ve 10 sn'de bir (131 + 185) |
| H2-HIZ [İ] | archive.org youtube-0N56i59V9JI, yapımcılar 25 dakikalık koşuyu izliyor (Nisan 2026) | tamamı 8 sn'de bir; 8 boss 1–2 kare/sn; 6 uyarı 3–10 kare/sn; yapımcı konuşmasının tamamı okundu |
| H2-YAY [İ] | archive.org twitch-vod-v2578924074, 1.0 çıkış günü ilk oynayış (7,3 saat, Almanca) | 52 noktadan genel, 500 sn'de bir |
| GD-BOSS [Ö] | YT KuVrNscAq8w, üç bölümün 22 bossu (60 dk) | tamamı 10 sn'de bir (364) |
| GD-TAM [Ö] | YT kb-f0t7Rogw, ana oyunun tamamı, yorumsuz (5 saat) | 80 sn'de bir (227) + renk ölçümü |

Kontak sayfaları: `/tmp/claude-0/s/287340615725/scratchpad/diger/k/` (geçici klasör; kalıcı istenirse `docs/img/arastirma/`ya taşınmalı).

---
## 1. HADES (ilk oyun)
### 1.1 Bosslar: 7 dövüş izlendi
| Boss | Kayıt, saniye | Hamleler (görülen) | Oyuncudan istenen | Evre ve sahne |
|---|---|---|---|---|
| **Megaera** | H1-MEG 10–172 | düz hat atılışı (10, 36, 50); üstüne gelen 3–6 kırmızı halka (40, 44, 90, 136, 164); halkadan pembe sütun (60, 64); yarasa çağrısı (106, 158) | halkadan çık, atılışın yanına geç | canı azalınca düşman çağırıyor; sütunlar saklanacak yer, ama kırılıyor (150'den sonra moloz) |
| **Tisiphone** | H1-TİS 40–156 | koca yeşil kesik (42, 74), dönen halka (116, 124), 6 sütunluk sıra (136) | alan daralırken yakında yaşa | **oda iki kez küçülüyor**: 88 ve 128'de ekran bütünüyle kararıyor, açılınca duvar daha yakın. Dövüşün bütün kimliği bu |
| **Alecto** | H1-ALE 40–155 | pembe bıçak (86, 114), iz bırakan dönen halkalar (128–154) | öfkesi dolmadan bastır | 126'da **bütün oda kızarıyor** ve dövüş bitene dek kırmızı kalıyor: öfke bir çubuk değil, ışık |
| **Kemik Hidra** | H1-HİD 8–163 | yere kafa vuruşu (18, 36), halka dalga (20, 32), yerde yanan birikinti (88–144) | önce küçük kafaları kes, sonra ana kafa | 30–46 ve 78–136'da kıyıdan 4–5 küçük kafa çıkıyor, bu sırada ana kafa **mavi kabukla korunuyor**; oyuncunun kaçtığı kıyı artık saldırının çıktığı yer |
| **Asterius** (yarı yol) | H1-BOSS 780–900 | boğa hücumu, balta savurması | sütuna saklanma, yana çık | yenince konuşup gidiyor; aynı rakip sonra patronunun yanında dönüyor |
| **Theseus + Minotaur** | H1-THE 36–228 | mızrak ve öne kalkan (42, 82, 172); hücum (56, 82); sonunda gökten kırmızı halkalar (118, 128, 142, 168) | kalkanın arkasına geç; ikisinden **hangisini önce** öldüreceğini seç | iki can çubuğu; kalan güçleniyor. H1-BOSS iki sırayı da gösteriyor (974 ve 1158): sonuç farklı |
| **Hades** | H1-BOSS 1304–1750, H1-TAM 2190–2500 | geniş orak (1370, 1480), yere kan çanağı, tüm ekranı süpüren ışınlar (H1-TAM 2340, 2370, 2420) | ışında mezar taşının arkası; çanağı kır | **sahte ölüm**: 2320'de düşüyor, 2330'da ayağa kalkıp konuşuyor, dünya grisi kızıla dönüyor, ikinci can çubuğu geliyor |

**Neden benzemiyorlar:** üç kız kardeş aynı odada, aynı boyda, benzer silahla dövüşüyor; ayrım **odanın ne yaptığı**: Megaera odayı doldurur, Tisiphone küçültür, Alecto boyar. Yeni model değil, tek kural. Bizim 9 boss için en ucuz ve en güçlü ders bu.
- Giriş sözü her dövüşte var ve **kısa**: 8–28 sn, 2–4 kutu, atlanabilir (H1-MEG 0–9; H1-THE 6–35). Ölüm sahnesi hep aynı kalıp: ekran siyah, boss tek renk siluet, bir söz, "yenildi" yazısı (H1-MEG 174–178; H1-THE 228–232): ~4–6 sn, neredeyse bedava.
- Dövüş süresi: Megaera ~160 sn, Tisiphone ~115, Alecto ~115, Hidra ~155, Theseus ~190, Hades 300–400.

### 1.2 Hades II: 8 boss izlendi (H2-HIZ, 2026 sürümü)
Oyuncu çok güçlü; süreler normal oyuncuyu göstermez, **uyarı süreleri** geçerlidir (30 kare/sn kaynak, ±0,1 sn).
| Boss | Saniye | Kimliği | Ölçülen uyarı |
|---|---|---|---|
| Hecate | 1016–1051 | mor ağaçlı açıklık; **kendi kopyaları** (1034–1040), kalkan halesi, meşaleden yay mermiler | – |
| Skylla ve grubu | 1195–1225 | **sahne ışıklı konser**: şarkıcı, davulcu, çalgıcı; hangisi "solo"da ise o tehlikeli | pembe halkalar 1203 |
| Kerberos | 1391–1421 | önce insanla dost, sonra üç kafalı öfke; ekranı dolduran 7 kızıl daire | tek daire 1401,9 → ~1405 = **~3 sn**; yedi daire 1409,5 → 1412,7 = **3,1 sn** |
| Khronos | 1531–1579 | saat; 1. evreden sonra oyunu **durdurup** oyuncuyu kendi kadranına alıyor (1558); "üç, iki, bir" diye sayıp bütün alanı kızartıyor | sayım 1557 → 1561,8 = **~4,8 sn**; kızıl alan → vuruş **~2 sn** |
| Polyphemos | 210–232 | kör dev; koyunlara tutunup iyileşir [O]; büyük kızıl yarım halka (218–227) | – |
| Eris | 393–424 | gökten topçu; yer lavla doluyor, güvenli yer azalıyor | nişan halkası 408,6 → 410,2 = **1,6 sn**; yelpaze 406,1 → 406,8 = **0,7 sn** |
| Prometheus | 594–641 | **geleceği bilen**: üç kızıl şeridi sırayla 0,2–0,4 sn gösterip söndürüyor (604,0 · 605,4 · 606,8), sonra aynı sırayla ateş geliyor (608,2'den) | hafıza: gösterimden vuruşa **~4,2 sn** |
| Typhon | 757–811 | ekranın üst yarısı kadar yüz; 777–784'te bir tanrı araya girip onu ışıkla durduruyor | – |

- **Uyarı merdiveni** (ölçüm): küçük yelpaze 0,7 · nişan 1,6 · büyük daire 3 · hafıza 4,2 · tüm alan ~5 sn. Uyarı, kaçılacak yolun uzunluğuyla uzuyor. Eski ölçümümüz (LE 1,15–1,3; NRFTW 0,73) bu merdivenin alt basamaklarına uyuyor.
- Dairenin içi **ortadan kenara doluyor** (Kerberos 1402 → 1404): kalan süre yazısız okunuyor.
- Öleni aynı kalıpla veriyor, ama anlam değişiyor: Kerberos ölmüyor, **kızıl siluetten çıkıp sakin köpeğe dönüyor** ve kapanış kutusu geliyor (1415–1421). Hecate'de "yenildi" değil "**sınav bitti**" yazıyor (1050).

### 1.3 Bölgeler: ışık, renk, tehlike (ÖLÇÜM: H1-TAM kareleri, arayüz kırpıldı)
| Bölge | Kare | Ort. renk | L | Doygunluk | Çok koyu (L<32) | Bölgenin tek kuralı (görülen) |
|---|---|---|---|---|---|---|
| Tartaros | 17 | 52,60,47 yeşil-gri | 56 | .38 | %32 | sütun ve duvar: düşmanı duvara çarp |
| Asphodel | 25 | 86,42,37 kızıl | 55 | .58 | %33 | lav: yürünecek yer adalar, sal yolculuğu (560) |
| Elysium | 30 | 30,85,83 turkuaz | **69** | .72 | %13 | açık çayır, saklanacak yer az; ölen savaşçı geri kalkıyor [O] |
| Styks | 18 | 63,43,32 kahve | 48 | .50 | %43 | dar tünel, sarı zehir bulutları (1950–2000) |
| Yeryüzü (son boss) | 9 | 109,114,112 kar | **112** | .14 | %5 | açık kar, tek siper mezar taşları |
- "Karanlık yeraltı" sanılan oyunun **ikinci ve son yarısı aydınlık**. Yeraltından kara çıkınca parlaklık 48'den 112'ye sıçrıyor (2180'de bütünüyle beyaz ekran): final duygusunu müzikten önce ışık veriyor. Sonunda annesine giden bahçe yemyeşil (2610–2830).
- Bizde altı ova yöresi L 46–70 ve aynı renk ekseninde, örtüşme ort. %69 (`BIZ8.md` §2). Hades'in dört bölgesi tek karede karışmıyor.
- Hades II de aynı ilkede (H2-HIZ): mor-mavi orman (1016), yeşil batık kat (1112–1184), kızıl yas ovası (1248–1400), altın-siyah saat sarayı (1496–1576); yüzeyde kent, mor deniz (390), mavi buz dağı (456–590).
- Yolculuk anı: Asphodel'de sal (H1-TAM 560), bölge arası el çizimi harita (450, 930). Yükleme yerine sahne.

### 1.4 Silahlar ve büyücüye en yakın oynayış
- Hades: 6 silah, her birinin 4 biçimi (H1-SİL silah ekranları: her panelde 3–4 satır). Kılıç, mızrak, kalkan, yay, yumruk, tüfek. Hades II'de asa, kafatası, meşale, balta, hançer ve zırh sınıfı (adları [O]; kafatası H2-HIZ'da izlendi).
- **Biçim sayı değil hareket değiştiriyor** [Ö]: yayın bir biçimi yere hedef halkası koyuyor (285–290); kalkan biri düz fırlıyor, biri sürünüp hücuma dönüyor (335–345); kılıcın gizli biçimi yere koruma halkası bırakıp hilal savuruyor (605–620); mızrak dönen kızıl hücuma dönüyor (485).
- **Büyücüye en yakın:** Hades II'nin kahramanı cadı. Yere **büyü dairesi** kurar, düşman içinde yavaşlar; her düğmeye basılı tutunca mana ile büyüyen ikinci hâli (Omega) çıkar [O]; H2-HIZ 215–217, 399–402 ve 1537–1556'da daire + ışın birlikte görülüyor. Yani altı düğme değil **üç düğme × basılı tutma**: telefonda parmak sayısı azalır, seçenek artar.
- Yapımcı sözü (H2-HIZ 1257–1293): kafatası, eski oyunun ileri atılmasını andırsın diye korunmuş. Yeni sınıfa eski hissin kapısı bırakılıyor.

### 1.5 Lütuflar beceriyi davranışça nasıl değiştiriyor
- **Yer:** lütuf "beceriye +%" değil, **kahramanın kullandığı beş yere** takılıyor: vuruş, özel, büyü, kaçış, çağrı. Aynı tanrı kaçışa girince başka, vuruşa girince başka.
- İzlenen örnek [İ] H1-İLK 326,0–326,63: kaçışa takılan kalkan lütfu. Kaçış altın iz bırakıyor, bitiminde altın patlama yapıyor; kaçış **savunma olmaktan çıkıp vuruş** oluyor. Bir atılış **5–6 kare (~0,17–0,2 sn)**, ikincisi yarım saniye sonra.
- H2-YAY 1600 ve 3600'de okunan kart: dalga lütfu **koşuya** takılınca çarptığını patlatıyor. Seçim kartında 3 seçenek, 1–2 satır yazı; ölçü "ne yapar".
- Etki dili [O, arama özeti; kare kare doğrulanmadı]: şimşek sekiyor, deniz itiyor, kış yavaşlatıyor, şarap üst üste binen zehir, savaş gecikmeli ölüm damgası, zekâ mermiyi geri çeviriyor. İki tanrı birlikte üçüncü bir kural veriyor (ör. damga, zayıf düşmanı durmadan vuruyor).
- Renk sabit: her tanrı bir renk; sol kenardaki beş simge kimden ne aldığını gösteriyor.
- **Zayıf yanı oyuncudan:** "yükseltmelerin neredeyse hepsi düz sayı" (39 saat, 28.4.2024). Kalıcı ağaç sayı, geçici lütuf davranış: sevilen ikincisi.
- H1-TAM'da seçim ve dükkân ekranı 252 karenin ~27'si: **sürenin yaklaşık %11'i** (Mystralia'da ~%40, Cinderwake'te ~%60 ölçülmüştü, [E]).

### 1.6 Ölümle ilerleyen hikâye (H1-İLK, gerçek ilk ölüm)
| Saniye | Ne oluyor |
|---|---|
| 940 | ölüm: siyah ekran, kahraman kızıl, çevre siyah |
| 950–960 | kan havuzundan **evde** çıkıyor; babası uzaktan laf atıyor (yürürken) |
| 970 | kapıdaki uykucu, ölüm kaydına bakıp karşılıyor (seni **neyin** öldürdüğünü söylediği satırlar var [O]) |
| 990–1016 | analık: yeni bilgi, gizli yardımı itiraf ediyor |
| 1060–1076 | hoca: "acı bir engeldir" diye öğüt + ders |
| 1080, 1140 | anlatıcı, eşyaya ve köpeğe dokununca konuşuyor; oyuncu isterse duyuyor |
| 1160 | baba karşısında: alay |
| 1280 | ayna: ölürken topladığıyla kalıcı güç |
| 1385 | talim iskeleti: yeni kişi, yeni silah odası |
| 1440 | pencereden yeniden çıkış |
- Sıra bilerek: **önce kişi, sonra güç, sonra kapı.** Ölüm cezası 0, ölümden sonra ilk duyulan şey bir insan sesi.
- Kart 1–3 cümle, büyük yarım gövde çizim. Dünya durmuyor, kişi başına bir konuşma.
- Boyut: ilk oyun 22.000'den çok, ikinci 30.000'den çok sesli satır [O: GDC tanıtımı ve GamesRadar, arama özeti].
- Seçilme kuralı [O, oyuncu anlatımı]: iki havuz var; bir kez söylenen **hikâye** satırları önceliklidir, bittiğinde yinelenebilen havuz konuşur. Önceliğin iç ayrıntısı doğrulanamadı.
- **Bedeli:** 10. zaferde hâlâ "Hidra'yı ilk kez yendin" diyen satır şikâyet edilmiş ([konu](https://steamcommunity.com/app/1145360/discussions/0/2987539784417139179/)). Sıradaki satır **eskimişse atılmalı**.
- **Son uyarısı:** Hades II'de olumsuz 10 yorumun **7'si bitişi** eleştiriyor (Eylül–Ekim 2025). Oyuncunun sebebi: ilk oyunda yeniden başlamanın tek cümlelik gerekçesi vardı ("artık işi bu"), ikincide gerekçe zorlama. Bizim Kül Tahtı sonrası yinelemeye tek cümlelik masal gerekçesi şart.

### 1.7 Ses ve konuşma: neden doğal geliyor (ölçüm H1-İLK; duyulmadı)
| Konuşan | sn | Konuşurken harf/sn | Duraklamalar (sn) | F0 ortanca |
|---|---|---|---|---|
| Anlatıcı (giriş) | 37,5–56 | **12,5** | 0,42 · 0,96 · 1,08 · 1,56 | 73 Hz |
| Baba | 1158–1168 | 15,0 | 1,06 · 1,02 | 118 Hz (müzik karışık) |
| Hoca | 1060–1076 | 16,0 | 0,42 · 0,72 · 1,06 · 0,54 (1,52 yayıncı) | 96 Hz |
| Ana | 987–1016 | 14,9 | 0,52 · 0,76 · 0,64 | 160 Hz |
| Zekâ tanrıçası | 179–190 | 17,7 | 0,22 · 0,76 · 0,24 · 0,52 · 0,20 · 0,66 | 151 Hz |
| Talim iskeleti | 1385–1404 | **20,9** | 9 duraklama, 0,26–1,16 | 95 Hz (yayıncı da konuşuyor) |
Perde aralığı müzikle karıştığı için güvenilmez, yazılmadı. Süreler sözcük sınırından, ±0,1 sn.
1. **Herkes ayrı hızda.** Anlatıcı 12,5, iskelet 21: neredeyse iki kat. Bizde 10 konuşanın hepsi 7,7–11,7 (`BIZ8.md` §10; ölçü farklı, duraklama dahil; aynı ölçüyle Hades 9,1–15,4). Karakteri perde değil **ritim** ayırıyor.
2. **Duraklama eşit değil.** Kısa nefes 0,2–0,3, düşünce 0,5–0,8, vurgu 1,0–1,6. Bizde noktalamanın yarısında hiç duraklama yok.
3. Yankı, mikrofon yakınlığı ve nefes: **ölçülmedi** (müzik ve yayıncı karışık), yargı yok.
4. Kahramanı stüdyonun ses yöneticisi oynuyor: "çok sık kayıt yapabiliyoruz, bol çeşit ve özgün ayrıntı alıyoruz" (yapımcı, [Steam, 2019–20](https://steamcommunity.com/app/1145360/discussions/0/2632850028533853248/)). Doğallığın nedeni pahalı ses değil **tekrar kayıt**.
5. Yazı konuşma dili: yarım cümle, "hm", lakap. Aynı oyuncu 5–6 role giriyor (oyuncu konusu, aynı bağlantı): **tek kişi çok role yeter, ama tek kayıt yetmez.** Bizim hatamız ikincisi: 18 rol aynı kaydın kaydırılmışı.
6. Eleştiri de var: Megaera "fısıltı videosu gibi, tonu anlaşılmıyor" (aynı konu). Sürekli kısık ses karakter sayılmıyor.

**Müzik:** ölçülmedi (yayıncı sesi karışık). Görülen: Skylla dövüşünde müzik **bossun kendisi**; oyuncunun yorumu "boss benim hakkımda şarkı yazdı" (65 saat, 31.5.2024). H2-YAY 14600'de Skylla yeni şarkısını duyuruyor: aynı boss, ikinci karşılaşmada yeni şarkı.

### 1.8 Vuruş, kaçış, düşman tepkisi [İ] H1-İLK 326–327,6 (30 kare/sn)
- İri düşman hamleden önce **bedeniyle uyarıyor**: 326,17–326,53 arasında (**~0,37 sn**) turuncudan soluk beyaza dönüp arkaya geriliyor, 326,57'de rengi geri gelip fırlıyor. Yerde işaret yok. (Bizde beyaz siluet yasak; ilke "beden rengi + gerilme", ton sıcak olmalı.)
- Kan birikintisi ölümden sonra ~0,5 sn'de küçülüp gidiyor (128,0–128,5): zemin temiz kalıyor.
- Doğan düşman yerde halka çiziyor (128,97 → 129,57'de tam): ≥0,6 sn haber. Eski ölçümle (0,27–0,33 sn, Hades II) birlikte: yakına doğan daha uzun haber veriyor olabilir, tek örnek.
- Can azalınca ekran kenarı kızarıyor ve **hep** görünüyor (H1-İLK 380–680): oyuncu can çubuğuna bakmadan bilir.
- Yapımcı (H2-HIZ 1183–1232): oda giriş-çıkışı gibi anlardan **saniyenin kesirlerini** tıraşlamışlar; çok oynayan herkes kazanıyor.

### 1.9 Tempo ve arayüz (H1-TAM, 48 dk'lık tam kaçış)
Tartaros 0–440 · Asphodel 460–890 · Elysium 940–1660 · Styks 1700–2150 · son boss 2190–2500 sn. Dört boss, **her 6–11 dakikada bir**. Her oda ~20–45 sn, kapıda **ne ödül geleceği yazıyor**. Konuşma ekranı ~24/252 kare (~%10).
- İlk oyunda gerçek yeni oyuncu 14. dakikada öldü ve 24. dakikada yeniden yola çıktı (yayıncı konuşarak oynuyor).
- Hades II ilk oynayışta ilk boss (Hecate) 2600, Skylla 5100, Kerberos 16100, Khronos 21600. sn: ana kötüye **~6 saatte** varılıyor (H2-YAY).
- Eşya yok; zanaat Hades'te yok, II'de kazan ve malzeme var (H2-YAY 12100, 25600: tarif listesi + kısa masal metni). Fizik: kırılan sütun, duvara çarpma; ceset kalmıyor.

### 1.10 Oyuncu yorumları (Steam topluluk sayfası, İngilizce; 2020–2026)
Hades 29 yorum (19 olumlu, 10 olumsuz) + ~40 konu iletisi · Hades II 30 yorum (20/10). Konu geçen yorum sayısı, olumlu/olumsuz (sözcük aramasıyla):
| Konu | Hades | Hades II |
|---|---|---|
| hikâye, kişi, yazı | 13 / 8 | 9 / 8 |
| ses, müzik | 9 / 3 | 6 / 4 |
| dövüş, his | 8 / 4 | 7 / 6 |
| tekrar, aynılık | 2 / **9** | 1 / 3 |
| bitiş | – | 0 / **7** |
- Seven: "daha çok hikâye kaybederek açılıyor" (156 saat), "ölümü ceza değil fırsat yapan tek oyun" (9.8.2026), dururken çalan ozanın yanında **sürenin durması** (3.10.2026).
- Bırakan: "aynı üç dört canavar, aynı zindan" (17 saat), "yalnız 6 boss, çok dayanıklı" (39 saat), renk körü: "ikinci kattan sonra ayırt edilemez" (174 saat). **Az içerik + iyi ses bile aynılığı örtmüyor.**

> **Bizde bugün:** boss sözü var, evreye ve yemine göre değişiyor (`server/sim.js:269`, `shared/data.js:398-409`), boss oyuncuyu öldürünce konuşuyor (`sim.js:702`). Köyün sözü yalnız köy aşamasına bağlı, köy başına ~8 satır (`shared/village25.js:6-25`). Ölümden 5 sn sonra diriliyor (`sim.js:701`, `:1200`), ölüm ekranı çare yazıyor (`client/main.js:170-171`), ama **hiçbir kişi ölümüne ya da son yaptığına değinmiyor** (aramada bulunamadı).
> **Gereken:** ölüm ve boss sonrası kasabada tek satırlık, bir kez söylenen, eskiyince atılan sözler. **Telefon:** bedelsiz (yazı ve küçük ses). **Ölçüt:** art arda 5 ölümde 5 ayrı söz; hiç yinelenen yok; en az biri öldüren düşmanı anıyor.

---
## 2. GRIM DAWN
### 2.1 Açık dünya kurgusu
- **Mekân zinciri** (GD-TAM): yeşil bataklık ormanı (240–1360) → yanık köy, alacakaranlık (1440–1840) → gece köyü (2560–3760) → sular altındaki hapishane (4080–4580) → turuncu kayalık (4730, 5920–7760) → buz kristalli mağara (9600–9920) → altın buğday tarlası (10560–10960) → mor karanlık orman (12160–12560) → karlı dağ kalesi (14160–14560) → savaş alanı (16160–17280) → kızıl boyut (17840–18000). **5 saatte 11 ayrı renk ailesi**; ışık her 10–30 dakikada değişiyor.
- ÖLÇÜM (GD-TAM kareleri): buğday 129,93,57 (L 99, koyu alan %9) · turuncu kayalık L 96 · yeşil orman L 58 · dağ 57,60,76 (L 61) · sel basmış hapishane 22,45,26 (L 36, koyu %56) · kristal mağara L 29 (koyu %73) · son boss 34,17,23 (L 23, koyu %78). **Karanlık, aydınlıktan geldiği için karanlık**: en parlak yer ile en koyu yer arası 4,3 kat. Bizde ova yöreleri 1,5 kat (L 46–70).
- **Dünya kapısı görevle açılıyor:** 4460–4520'de müdür yeniliyor → 4640–4680'de kasabadaki usta "köprüyü onaralım" diyor → 4720'de aynı köprüden geçiliyor → 4730'da bambaşka renkte yeni bölge. Boss ödülü eşya değil, **ufuk**.
- **Her yer bir parça kazıyor:** aynı hapishanede 9 dakikada (4080–4590) kristal kümesi, isimli seçkin (4300), yan bodrum (4220), gizli laboratuvar (4460), harita gibi açılan not (4590, tecrübe veriyor). Kabaca **90 sn'de bir ad taşıyan bir şey** (tek kesit).
- Yıkık sunak onarılınca ya da lanetlisi temizlenince **yıldız puanı** (12480'de "sunak alındı" ışığı): keşif ile güç aynı şey. [O: resmî rehber] Bu, oyundaki en iyi keşif gerekçesi.
- Gizli yerler: köprü altından geçilen tepe, haritada olmayan tüccarlar, itibar "saygın" olunca açılan kapılar ([oyuncu konusu, 2018](https://steamcommunity.com/app/219990/discussions/0/1743343017635391852/)).
- **Bedeli:** "haritalar vaktine saygı duymuyor, sayısız çıkmaz ve moloz" (190 saat, 29.7.2026). Görev listesi ekranın sağında 8–15 satır, sürekli açık; harita kapkara zemin üstünde ince yol. İkisi de alınmaz.

### 2.2 Çift sınıf ve takımyıldız
- İki ustalık bir arada; oyuncuların en çok övdüğü yan (olumlu 19 yorumun 9'u). 22. kahramanını oynayıp hâlâ denemediği beceri bulan var (konu 3800525761529769954).
- Takımyıldız haritası (10800, 17760): mavi gece göğünde parlayan hayvan şekilleri; düz liste değil **resim**. Kural [O]: yıldızlar yakınlık puanı veriyor, puan daha uzak takımyıldızı açıyor; parlak yıldızın gücü **kullandığın bir beceriye bağlanıyor** ve yalnız o kullanıldıkça gelişiyor.
- Zayıf: beceri ekranı ince çizgili, çubuklu, küçük simge (320, 4380): telefonda okunmaz. Beceri dönüştürücü az, çoğu sayı.

### 2.3 Bosslar (GD-BOSS, 22 dövüş genel bakış)
| Ne zaman | Görülen | Ders |
|---|---|---|
| Çoğu (Kyzogg 0–100, Krieg 390–650, Kilrian 1000–1480) | yakın dövüş, yere mor/yeşil halka, çağrılan sürü; sahne koyu | **birbirine benziyor**; ayıran yalnız renk. Alınmamalı |
| Darius 680–990 | dövüşten önce ~80 sn yazı penceresinde pazarlık, birkaç seçenek | düşmanla konuşup dövüşü seçmek: iyi; uzun yazı penceresi: kötü |
| Zehirli depo 260–340 | bütün oda sarı-yeşil gaz; boss gazın içinden geliyor | mekân = boss |
| Loghorrean 2300–2520 | duvarı kaplayan kıpırdamayan dev ağız; kollar ve kızıl kesecikler yerden çıkıyor | boss bir **yer**: çevresinde dolaşılıyor |
| Et Ustası 2720–3170 | yeşil kristalli iç organ mağarası, ~450 sn, ekranı örten yeşil | en uzun; efekt düşmanı siliyor |
| Kor Güneş (Korvaak) 3310–3620 | aynı yerde art arda biçim değiştiriyor: buz, zehir, ateş | tek boss, üç element evresi |
- Efektler üst üste binince siluet kayboluyor (3280, 3540, 2670): eski bulgumuzu 22 dövüşte doğruluyor.

### 2.4 Eşya, zanaat, fizik, ses
- Boss ölünce 5–6 adlı eşya halka gibi düşüyor, adları üst üste ama okunur (4520–4560); oyuncu ~50 sn kıyas kartı okuyor. **Toplam sürenin yaklaşık dörtte biri çanta, beceri ve harita ekranında** (227 karenin ~55'i, 80 sn'de bir, gözle). Telefon için fazla.
- Parça takma: düşen bileşen eşyaya yeni **beceri** verebiliyor [O]. Bizde 8 bileşenin hepsi sayı (`BIZ8.md` §6).
- Ceset ve savrulma: tanıtım filminde [T] (Steam 2699230/257344266, 9,5–10,3 ve 10,5–11,1) sürü beyaz halkayla devriliyor, cesetler yerde kalıyor. Savrulma mesafesi ve eklemli çöküş 8 kare/sn'de **seçilemedi**; oynanışta izlenmedi.
- Ses: **izlenmedi/ölçülmedi** (önizlemenin sesi yok).
- Eklentinin mekânları (aynı film [T]): gündüz karı, tipi (26–27), mor çayırla turkuaz çağlayan (28–29), uçurum üstünde devrilmiş ağaç köprü (24–25), dağın yamacında ahşap üs (31–34): **en iyi ortam çeşitliliği dersi burada**, kahraman küçük, manzara büyük.

### 2.5 Yorumlar: 2026'nın dersi
29 Steam yorumu (19 olumlu, 10 olumsuz) + iki sürüm konusu + 4 yapımcı duyurusu. (Önceki 3.227 yorumluk sayımımız `docs/arastirma/piyasa.md`.)
| Konu | Olumlu / olumsuz |
|---|---|
| yapı ve sınıf çeşidi | **9** / 6 |
| ganimet | 6 / 3 |
| hikâye, dünya bilgisi | 6 / 3 |
| paralı düzen olmayışı | 6 / 5 (olumsuzda eklenti fiyatı) |
| **tek vuruşta ölüm, can havuzu** | 1 / **9** |
| **sonradan zorunlu kaçınma** | 0 / **6** |
- Temmuz 2026'da 1.3 ile kaçınma temel mekanik oldu; 10 olumsuzun 9'u bu tarihten sonra; 3.879 saatlik oyuncu "tembel yol" diyor. Eski övgülerde ise 70 yaşında bir oyuncu ve "hızlı el istemiyor" diyen bir başkası var. **Aynı oyunun kitlesi, sakin yapısı için gelmişti.**
- Yapımcı yanıtı: 25 Temmuz'da "zorluktan memnunuz, budamayacağız", 19 Ağustos'ta "ikinci büyük dert, orantısız zorluk" deyip art arda düzeltme ([duyurular](https://store.steampowered.com/news/app/219990)). 1.3.0.5'te hayran: "Viloth artık tek vuruşta öldürmüyor".
- **Bizim için:** Emre Bey'in "orta zorluk" ölçütünün dış kanıtı. Kaçınma ödül versin (kusursuz kaçış, `server/sim.js:997`), ama kaçamayan da ölmesin.

> **Bizde bugün:** fraksiyon ve Nemesis var (`shared/data.js:933`, `server/sim.js:1435`), notlar %2 tecrübe, 4 gizli mağara (`server/mapgen.js:97`), 160×160 ova 4 dakikada bitiyor (`BIZ8.md` §11). Tek vuruş sınırı yalnız bosslarda (`sim.js:677`, `piyasa.md`).
> **Gereken:** keşfi doğrudan beceriye bağlayan sunaklar; bossun ardından açılan yeni yer; yöre başına ışık farkı en az 2,5 kat. **Telefon:** ışık ve kapı bedelsiz; yeni yer = içerik işi. **Ölçüt:** 10 dk yürüyüşte ≥7 adı olan şey; bir boss sonrası haritada gözle görülen değişme.

---
## 3. LAST EPOCH VE NO REST FOR THE WICKED (yalnız eksikler)
**Last Epoch** — bu turda yeni video açılamadı (üç archive.org kaydı kapalı sunucuda). Eski kesitler geçerli ([E], `SEKIZ_ALAN.md` §2–4). 20 yorum okundu (10/10):
- Seven tek cümleyi yineliyor: "PoE gibi ama Google ve tablo gerekmiyor", "D4 gibi zekâma hakaret etmiyor, PoE gibi doktora istemiyor". **Derinlik + anlaşılırlık** boşluğu gerçek bir talep.
- Bırakan 10'un 6'sı para ve sözünden dönme (Kasım 2025 ücretli sınıf, satın alınma); oynanıştan tek sert yergi: bossun "çok hasar yersem azaltırım" kuralı (138 saat, 7.6.2024): **oyuncunun gücünü gizlice kısma**. Bizde benzeri: canavarın oyuncuyla büyümesi (`shared/social18.js:54`).
- Boss farkları, dünya, müzik, ses: **izlenmedi**.

**No Rest for the Wicked** — yeni kayıt açılamadı (dört kayıt kapalı sunucuda); Steam yorum sayfası **yaş duvarı, bakılmadı**. Eski ölçümler geçerli ([E]: 0,73 sn beden uyarısı, çatıdan inme, bölge başına ışık). Yorum: 0. Boss farkları **izlenmedi**.

## 4. ALTI GÜNCEL BAĞIMSIZ OYUN: kapanan ve kapanmayan boşluklar
| Oyun | Bu turda | Yeni bulgu (yorumlar Steam topluluk sayfası) | Hâlâ açık |
|---|---|---|---|
| Dark World | yeni bakış yok (site oynanışı eski raporda) | – | boss, 2. bölge, yüksek seviye büyücü, akıcılık |
| Shape of Dreams | iki Twitch kaydı açık sunucuda ama 100 sn'de kare vermedi | 20 yorum (10/10): seven derinlik ve **kopan arkadaşın 2 saatlik koşuya geri girebilmesi**; bırakan "son bossu geçiren yalnız birkaç beceri var", "ağaç seviye arkasına kilitlenmiş", "her yere rastgele alan bombası" | boss, vuruş hissi: **izlenmedi** |
| Alabaster Dawn | yeni kayıt yok | 20 yorum (10/10): olumsuzların 9'u hikâye/kişi zayıf, 7'si ağaç "sıradan, sayısal"; görsel 8 olumsuzun içinde bile övülüyor. **Güzel görüntü düz ağacı kurtarmıyor** | tam boss dövüşü |
| Cinderwake | yeni kayıt yok | 18 yorum (10/8): yapı 7 olumlu; olumsuz: "yapay zekâ çöpü" hissi veren arayüz, "çabuk bitiyor", not yazılmayan yamalar | uzun oynanış yoğun kare |
| Mina the Hollower | iki kayıt kapalı sunucuda | 20 yorum (10/10): **zorluk 20 yorumun 19'unda geçiyor**; olumsuz: başta aşırı zor, sonra kolay ("ön yüklü"), hareketle dövüş uyumsuz | sıradan boss ritmi |
| Echoes of Mystralia | archive.org'da kayıt yok | 20 yorum (10/10): büyü kurma 17'sinde; olumsuz: "seçim büyük fark yaratmıyor", "alan saldırısı + sürü + tuzak hepsi birden", hızlı büyüyle dur-bas çözümü | boss farkları |
- Death's Door: 20 yorum (10/10): olumsuzların 8'i **boş yürüyüş ve yol bulma** ("oyunun %80'i içinde bir şey olmayan büyük haritalarda koşmak"). Harita yok. Büyük dünya değil, dolu dünya. Yeni video açılamadı; hikâye ve ses **izlenmedi**.
- Halls of Torment: 20 yorum (10/10): olumsuzda "tekrar" 5. Kayıtlar kapalı sunucuda; ilk vuruş, eşya düşme, ses **izlenmedi**.
- Dördünde aynı yakınma: **seçim çok görünüyor, fark hissedilmiyor**. Bizim beceri ağacı puanımızla (4/10) aynı hastalık.

---
## 5. ALINABİLECEKLER (tek tablo)
Telefon bedelleri tahmindir, denenmedi. "Güçlendirdiği": Emre Bey'in "çok çok önemli" listesi.
| # | Ne (ilke) | Kanıt | Bizde bugün | Masal dünyamıza çevrilişi | Telefon | Güçlendirdiği |
|---|---|---|---|---|---|---|
| 1 | Bossu **odanın yaptığı şey** ayırır | §1.1 üç kız kardeş; Kemik Hidra; MINA [E] | "arkasına saklan" 4, "çarptır" 4, "yetiş kes" 4 bossta (`INDIE5_2026.md`) | her bekçinin odaya bir fiili olur: daraltır, boyar, sayar, susturur… (§6) | ışık/sınır değişimi: çok düşük | boss davranışı, ortam |
| 2 | Ölüm hikâyeyi ilerletir | §1.6, 940–1160 | 5 sn'de diriliş, kimse anmıyor (`server/sim.js:701,1200`) | "Masal yarım kaldı": Baba cümleyi bıraktığı yerden alır, kasabalı ölümüne değinir | yazı + ses: yok | hikâye |
| 3 | Uyarı merdiveni 0,7 / 1,6 / 3 / 5 sn, içten dolan daire | §1.2 ölçüm | tek tip halka (`client/fx.js:217`, `server/sim.js:272`) | halka, tekerleme gibi sayılır; dolunca söz biter | yok | boss, orta zorluk |
| 4 | Lütuf kaçışa takılır, kaçış vuruş olur | §1.5, 326,0–326,63 | **VAR (yarım):** Mühür'ün kaçınma yuvası (`server/forms27.js:33`, `sim.js:1024`) ve Kül Adımı'nın yanan izi (`shared/kit28.js:9`) | yeni sistem değil; var olan yuvanın **gözle görünür** olması: iz, renk, bitiş patlaması | küçük efekt | beceri ağacı |
| 5 | Keşif = güç puanı (yıkık sunak) | §2.1–2.2, 12480 | not %2, bölge %4 tecrübe (`BIZ8.md` §11) | **Sönmüş ocaklar**: yeniden yakılan her ocak Masal Göğü'nde bir yıldız yakar | ocak başına 1 ışık | açık dünya, ağaç |
| 6 | Boss ödülü yeni ufuk | §2.1, 4460–4730 | boss sonrası harita aynı (aramada bulunamadı) | Gorvan ölünce mahzenin arka kapısı açılır, tutsaklar ovada köprüyü kurar | tek nesne + kapı | açık dünya, hikâye |
| 7 | Renk ve parlaklık sıçraması | §1.3 (48 → 112), §2.1 (4,3 kat) | ova L 46–70, örtüşme %69 | yöre başına ayrı saat: ikindi tarlası, kar sabahı, kör gece | yok | ortam aynılığı, atmosfer |
| 8 | Her konuşanın kendi hızı ve susuşu | §1.7 (12,5 ↔ 21) | herkes 7,7–11,7; 18 rol tek kaynak (`BIZ8.md` §10) | Baba ağır ve uzun susar, Kerem hızlı, Gorvan ağzı doluyken keser | aynı boyut | seslerin aynılığı |
| 9 | Boss müziğin kendisi | §1.2 Skylla | bütün bosslar ortak 4 parça | Ysolde: ninniyi söyleyen gölgeler tek tek susturulur, müzikten bir ses eksilir | 3–4 katman ses, ~2–4 MB | ses, boss |
| 10 | Beklenmedik son: yenilen dönüşür | Kerberos 1415–1421; Hecate "sınav bitti" | her boss ölüyor (`sim.js:848`) | Vorthax taş kabuğundan çıkar, Ysolde uyur; ölüm yalnız hak edene | siluet + kısa canlandırma | hikâye, boss |
| 11 | Son evrede sahte ölüm ve can çubuğunun yeniden dolması | §1.1 Hades 2320–2340 | evre eşikleri %70/%40 (`sim.js:479-481`) | yalnız Malgor'da, bir kez | yok | boss |
| 12 | Geleceği gösterip sonra vuran boss | Prometheus 604–608 | Moragh yedi hamlesini adıyla haber veriyor ama sıralı ön gösterim yok (`server/moragh.js:14-20`) | Moragh: tacın gösterdiği üç gölge sırayla gerçek olur | 3 şerit | boss |
| 13 | Kapıda ödülün yazması | §1.9 | zindan yolu seçimsiz | iki kapı: "Bu kapıda ekmek var, bunda demir" | iki simge | tempo, eşya |
| 14 | Bileşen beceri verir | §2.4 [O] | 8 bileşenin hepsi sayı (`shared/data.js:672`) | iki bileşen "tılsım" olur: çağrıldığında tek iş yapar | küçük | eşya |
| 15 | Kopan arkadaş kaldığı yere döner | Shape yorumu | sınanmadı | `surec` denetlesin | – | birlikte oyun |

## 6. BOSS FİİLLERİ (öneri; `INDIE5_2026.md` boss tablosunun üstüne tek satır)
| Bekçi | Odanın fiili | Kaynağı değil, dayanağı |
|---|---|---|
| Gorvan | **pişirir**: ocak harlandıkça yağlı zemin tutuşur | Hidra'nın yanan birikintisi |
| Mantar Kral | **büyür**: oda her dakika bir karış daralır, kesilen mantar yeri geri verir | Tisiphone (88, 128. sn) |
| Ysolde | **söyler**: her gölge ninninin bir sesi | Skylla |
| Hrimvald | **kayar**: zemin buz | MINA [E] |
| Azgarath | **çeker**: zincir oyuncuyu yarığa sürükler | – |
| Vorthax | **karartır**: gölgesi nereye düşerse orası tehlikeli | – |
| Savaş Lordu | **sıraya dizer**: ikiliden hangisini önce indirdiğin sonu değiştirir | Theseus + Minotaur |
| Moragh | **önceden gösterir**: üç gölge, sonra üç vuruş | Prometheus |
| Malgor | **sayar ve durdurur**: "bir varmış… bir yokmuş", söz bitince ışık söner; tek güvenli yer taşıdığın ruhun ışığı | Khronos (1557–1564) |
Böylece "istenen cevap" 9 bossta 9 ayrı olur; bugün üç kalıp dörder kez yineleniyor.

## 7. EN İYİ 10 (sıra: oyuncunun fark etmesi × ucuzluk)
| Sıra | Fikir | Oyuncu ne fark eder | Dosya | İş | Kabul ölçütü |
|---|---|---|---|---|---|
| 1 | **Yarım kalan masal** (ölüm sözleri) | ölünce Baba "yok, öyle olmadı" deyip düzeltir; kasabada biri seni öldüreni anar | `server/sim.js:1509` (respawn), `shared/village25.js` | orta | 5 ölümde 5 ayrı söz; eskiyen söz çıkmaz |
| 2 | **Bekçi fiilleri** (§6) | her dövüşte ayağının altı başka davranır | `server/{gorvan,mantar,…}.js` | büyük (boss başına orta) | sessiz 10 sn'lik 9 kesitte oyuncu 9 ayrı şey anlatır |
| 3 | **Yörenin saati** | altı yöre tek karede ayrılır; en az üçü aydınlık | `client/world.js:553-565`, `client/atmo.js` | küçük–orta | en parlak/en koyu yöre ≥ 2,5 kat; renk örtüşmesi ≤ %45 |
| 4 | **Uyarı merdiveni** | haksız ölüm azalır, büyük vuruş büyük duyulur | `client/fx.js`, boss dosyaları | küçük | küçük 0,7–0,9 · orta 1,3–1,6 · büyük 2,5–3 · tüm alan 4–5 sn |
| 5 | **Konuşma ritmi** | kimin konuştuğu gözü kapalı bilinir | `tools/gt/` ses üretimi | orta; **önce 3 örnek Emre Bey'e dinletilir** | en yavaş–en hızlı konuşan ≥ 1,6 kat; duraklama 3 boyda; yapay yankı kalkar |
| 6 | **Sönmüş ocaklar + Masal Göğü** | harita gezmek beceriyi değiştirir | `server/mapgen.js`, `shared/tree25.js` | büyük | 6 yörede 12+ ocak; her üçüncüsü **davranış** açar, sayı değil |
| 7 | **Ninnideki sesler** (Ysolde) | bossu yenerken şarkı eksilir, sonunda sessizlik | `client/audio.js`, `server/ysolde.js` | orta | her gölge susunca bir katman ≤ 0,3 sn'de iner |
| 8 | **Açılan ufuk** | boss sonrası dünyada bir şey kalıcı değişir | `server/sim.js:842-848`, `client/world.js` | orta | önce/sonra karesi ilk bakışta ayrılır |
| 9 | **İki kapı** (kapıda ödülün yazması) | zindanda her 3–4 odada gerçek bir seçim: "bu kapıda ekmek var, bunda demir" | `server/mapgen.js`, `client/dekor28.js` | orta | seçim ≤ 5 sn, yazısız simgeyle anlaşılır; 10 dk'da ≥ 3 seçim |
| 10 | **Başka türlü bitiş** | en az iki bekçi ölmez, dönüşür | `server/vorthax.js`, `server/ysolde.js`, `client/boss.js` | orta | sahne ≤ 6 sn, atlanabilir |

## 8. ALINMAYACAKLAR
- **Koşu düzeni (her ölümde baştan)**: 29 Hades yorumunda en büyük yergi tekrar; bizim dünya kalıcı. Yalnız *ölünce konuşulan söz* alınır.
- Hades'in çizgi görünüşü, mor-yeşil neonu, boydan boya hazır portreleri (kural: çizgi film yok). Yalnız "koyu zemin, tek parlak eylem" ilkesi.
- Tanrı adları, kişiler, replikler, ezgiler, müzikli boss sahnesi düzeni (sahne ışığı, grup). Ninni bizim kendi hikâyemizden.
- Grim Dawn'ın yazı penceresi, sağdaki 15 satırlık görev listesi, kapkara haritası, moloz ve çıkmaz labirenti, sürenin dörtte birini alan çantası.
- Grim Dawn'ın birbirine benzeyen bossları ve 450 sn süren can havuzu.
- Tek vuruşta öldüren hamle, **zorunlu** kaçınma, gizli hasar kısma (Last Epoch): üçü de 2024–2026'nın en sert yergisi.
- Yalnız sayı veren kalıcı ağaç ("davranış değil, artı yüzde").
- Beyaz siluet (kural). Düşman gerilmesi sıcak renkle anlatılır.
- Zorlama bitiş gerekçesi: yinelemenin nedeni tek cümle olmalı.

## 9. İZLENMEYEN, AÇILAMAYAN
- **Hades, akan video:** 40 kadar archive.org kaydı bulundu, denenenlerin biri dışında hepsi kapalı sunucuda. İzin çıkarsa ilk açılacak: `pc-longplay-hades-ww-1-001` (yorumsuz, temiz sesli, 16 saat) → **dn720400.ca.archive.org / dn601208.us.archive.org**; sonra `switch-longplay-hades-us` → dn721907.ca.archive.org, `PS5_Longplay_-__Hades` → dn721607.ca.archive.org, `PS4_Longplay_-_Hades` → dn721602.ca.archive.org. Bu tek izin, eksik kalan **vuruş hissi, müzik ve temiz konuşma ölçümünü** kapatır.
- Dailymotion: bilgi sayfası açık, **video sunucusu `cdndirector.dailymotion.com` ve resim sunucusu `s1/s2.dmcdn.net` kapalı**. Orada hazır duran: x89nlbh, x89nkqp, x89nld9, x89njsc, x89nkuy (Hades bossları), x83hcp8 (dakikalı tam koşu), x8y8uek, x8y8uj2, x8y8ul8, x8yzwey, x9a7mr2, x9rbo3w (Hades II bossları).
- YouTube: akan video sunucusu kapalı; yaklaşık 25 sayfa sonra "robot değilim" duvarı çıktı, **orada durduruldu**. Bu yüzden Hades'in yarı bossları (Megagorgon, Tiny Vermin), zorlaştırılmış boss biçimleri ve yalnız Asterkarn eklentisi videoları izlenmedi.
- gameshub, invenglobal, vice, rpgsite: kapalı; sesin nasıl yönetildiğine dair söyleşiler yalnız arama özetinden. Steam `appreviews` hizmeti ana sayfaya yönlendirdi; yorumlar herkese açık topluluk sayfasından okundu. No Rest for the Wicked yorumları: yaş duvarı, bakılmadı.
- Last Epoch, NRFTW, Death's Door, Halls of Torment, Mina, Shape of Dreams kayıtlarının sunucuları: dn711500.ca, dn800304.us, dn721600.ca, dn710201.ca, ia800906.us, dn800203.us, dn601204.us, dn710203.ca, dn720404.ca, dn721900.ca, ia800805.us, dn710003.ca, ia903109.us, ia903200.us (hepsi `.archive.org`).
- **Ses:** hiçbir ses duyulmadı. Hades'in müziği, vuruş katmanları, Grim Dawn'ın bütün sesi ölçülmedi.
- Doğrulanmayan: satır sayıları, lütuf etkilerinin adları, konuşma önceliği (arama özeti ya da oyuncu anlatımı); H1 bosslarında uyarı süresi; Grim Dawn'da ceset savrulması; Kerberos'un ilk dairesinin tam patlama anı (±0,3 sn).

## 10. KALDIĞIM YER
Hades ve Hades II ile Grim Dawn'ın mekân, boss, tempo, yorum başlıkları tamam; ses ve vuruş hissi izin bekliyor. Betikler: `scratchpad/diger/s/` (`sb.py` önizleme tablosu, `renk.py` renk ölçümü, `ses.py` konuşma ritmi, `yorum2.py` yorum sayımı).
