# Durum (süreç ajanının başlangıç noktası; ana oturum her iş bitince günceller)

**GEÇERLİ PLAN (Emre Bey, 02.01.2027): `docs/GELISIM_PLANI.md`. "Bu adımların dışında hiçbirsey yapilmayacak."** Aşağıdaki "ilk iş" notları ve eski sıra buna girdi olur, kendi başına yapılmaz.

**HER ŞEY DURAKLATILDI (Emre Bey, 30.12: "Bu haftalık oturumu duraklat ben diyene kadar").** O açıkça "devam" demeden iş, ajan ya da analiz başlatılmaz. Kalan yer: `docs/kiyas32/yarim/OKU.md`. Seslendirme A/B seçimi Emre Bey'de (`tools/ses32/`). Aşağıdaki "geliştirme açık" kaydı devam denince geçerlidir.

**NOT, Dönüştürme Kazanı (Emre Bey'in ekran görüntüsü, 01.01.2027: "İtem oluşmuyor"; "Notlarında kalsın").** Düzeltme yapılmadı.
- Neden: seçilen üçü de set parçası (Kül Ejderinin Mirası, Azgarath'ın Kor Zırhı ×2). Sunucu reddediyor (`server/sim.js:1747`), ekran ise seçtiriyor (`client/ui.js:530`). Denendi: 3 normal efsane → 1 efsane; 3 set → ret, altın ve eşya kaybolmuyor.
- Yapılacak: (1) kazana giremeyen eşya seçilemesin ya da sönük dursun, nedeni kazanın yanında yazsın; düğme yalnız geçerli üçlüde açılsın (nadirlik ve altın dahil, bedel görünsün). (2) Seçilen eşya yazı yerine resmiyle dursun; adlar kutudan taşıp üst üste biniyor (`client/ui.js:230`). (3) Çıkan eşya kazanda gösterilsin. (4) Karar: set parçaları için ayrı tarif olsun mu (3 set → aynı setten eksik parça gibi), Emre Bey'e sorulacak.

**KESİN TALİMAT, devam denince (Emre Bey, 01.01.2027):** Unreal Engine gücü geliştirme adımlarına katılacak → `docs/UNREAL.md`. Yalnız not alındı.

**AÇIK HATA, devam denince İLK İŞ (Emre Bey'in videosu, 01.01.2027):** Köyde Yol Taşı → en üstteki görev satırı "Ejder Yuvası" → zindana girilmiyor, oyuncu aynı köyde başlangıç noktasına kayıyor (video 9,35 sn; can dolu, yükleme ekranı hiç görünmüyor). Druid, Sv 105, Kül Ejderi görevi.
- Sınandı, temiz: `questZone` → d6 doğru; sunucu `portal` d6 kabus 0 her durumda, kabus 1 (açıksa) bölgeyi açıyor ve `zone` gönderiyor (yeni Druid, sahte kayıt). `respawn` (sim.js:1509) yalnız ölümde.
- **NEDEN BULUNDU (sunucu günlüğü, 01.01 11:45:26, 11:45:53, 11:46:04, 11:46:24; sürüm 31.0.3):** `Converting circular structure to JSON`. Zindandaki bir nesneye oyuncunun kendisi yazılıyor (`server/gol28.js:27` `.own = p`); `enterZone` (sim.js:1641) `props` listesini gönderirken patlıyor. Oyuncu sunucuda zindana geçiyor, telefona bölge bilgisi gitmiyor. Yalnız nesne kullanılmış ve hâlâ açık duran zindana YENİDEN girişte olur; yeni zindanda çıkmaz (ilk deneme bu yüzden temizdi).
- Düzeltme (YAPILMADI, Emre Bey: "şimdi geliştirme yapma"): nesneye oyuncu yerine kimliği (`p.id`) yazılır ya da alan gönderimden gizlenir; aynı kalıp başka nesnelerde de aranır; test: nesneyi kullan, köye dön, yeniden gir.


**GELİŞTİRME AÇIK (Emre Bey, 30.12: "Geliştirmeyi başlat"):** sıra `docs/kiyas32/ONCELIK.md`, iş tanımları `docs/kiyas32/ASAMA1_ISLER.md`. Üretim ajanı aynı anda bir tane.
- Şimdi: (a) seslendirme örneği (Baba, Gorvan, Elif) üretiliyor, yalnız scratchpad'de; Emre Bey dinleyip onaylamadan oyuna girmez. (b) `denetle`: 1. aşamanın "önce" ölçümü → `docs/kiyas32/TABAN_A1.md`.
- Sırada: ses örneği bitince üretim İŞ 2 (oyun sesleri) ile başlar.
- 1. aşama bitince Emre Bey telefonda oynar; onaysız 2. aşamaya geçilmez.
- Video izleme: `tools/arastirma/OKU.md`.

**DEVİR (2026-12-28):** bütün ajanlar tek oturumda; Müdür `docs/MUDUR.md` ile başlar, üretimin ayrıntısı `docs/DEVIR_URETIM.md`.
Taşıma sonrası envanter (28.12): derleme temiz, 367 test geçti, bpy ve ses kütüphaneleri kuruldu, 28.0.0 tabanı erişilir, imza anahtarı doğrulandı. qa.sh koşulmadı. Emre Bey her şeyi duraklattı; "devam" bekleniyor, ilk iş `docs/MUDUR.md` "İlk iş".

**31.0.3 TESLİM (2026-12-27, v31-paket b5895c4):** mobilde ekrana dokunmak yürütmez, yalnız joystick yürütür (main.js #gl touchstart; preventDefault sahte fare tıklamasını da keser). Yanındaki eşya (3 birim) ve kişi/sandık (3,5 birim) dokunuşla çalışır.

**Sunucu APK 42 hafif (2026-12-26, sıradaki 43):** günlük 25. Uygulama açılınca sunucu kendi başlıyor, o an basılan düğme durduruyordu (51 durdurmanın 32'si motor hazır olur olmaz) → durdurma onaylı. Hızlı dur-başlada port meşgul kalınca bir daha açılmıyordu → port hemen bırakılıyor, saniyede bir yeniden deneniyor. HyperOS SwipeUpClean/OptimizationClean kapatması koddan önlenemez (kilit + otomatik başlatma). 15:20:54'te telefonda oynanırken gelen kapanmanın nedeni kesin değil.

**31.0.2 TESLİM (2026-12-26, dal v31-paket 52cdc73):** günlük 24 (GTX 1080, 60 Hz, D3D11): ovaya giriş 58 sn, bunun 54,8'i gölgelendirici (indirme 0,4). Yapılan: gölgesiz nokta ışıkları tek döngü (`world.js`, 100k → 90k karakter, ışık çağrısı 18 → 2), EXE'de `--gpu-disk-cache-size-kb` (tarayıcı varsayılanı 6 MB), model derlenmeden görünmez (4 sn). Günlükte 'en ağır' adım adları. Windows'ta kazanç ÖLÇÜLMEDİ (d3dcompiler burada wine ile çalışmadı); 'tanesi 1 sn' ve 'önbelleğe sığmıyor' TAHMİN; sıradaki günlük söyler. Yetmezse: gölgelendirici çeşidini azalt, EXE'de OpenGL (`--use-angle=gl`) denemesi.

**31.0.1 TESLİM (2026-12-26, dal v31-paket 9f5a4e3; Emre Bey istedi):** yalnız PC düzeltmeleri + açılış anlatımı, yeni yüzler YOK. (1) girişte donma: `derlendi`, `parcaCiz`, `Boru.derle` (gölgelendirici hazır olmadan kullanılmaz); (2) her bölgede yeniden indirme: `client/onbellek.js` force-cache + `?v=VERSION` → **her pakette VERSION artmazsa PC eski dosyayı gösterir**; (3) 144/165 Hz titremesi: kare sınırı tazelemenin tam böleni. Ölçü aracı `tools/derle_olc.cjs`. Günlükte yeni satırlar: EKRAN (kart, Hz), YÜKLEME (indirme/kurma/hazırlık), FPS'te kare aralığı. AÇIK: gerçek Windows'ta doğrulama; ova kurulumu (`world.build`) tek nefeste ~13 sn (bu makinede), bölünecek. Geliştirme geri kalanı duraklatılmış durumda.

**V31 KALABALIKTA OKUNURLUK + BARBAR (2026-12-25):** kahraman ışığı artık malzemede (`assets.KIS`), sınıf renginde ince ayak halkası (`siluet28.bossIsik`), önündeki sıradan düşman açılır (`sim.separate`, boss hariç; test/kalabalik31). Barbar: yarık = kırık kenarlı kor çatlak, zincir parlak ve gergin, toz yarı saydam ve kısa, üçüncü vuruş daha uzun kurulum + ağır iniş. Kalabalık kare süresi +%2,3 (yazılım çizici). Film: `zincir31.mjs`, `yol31b.mjs`.

**V31 2.0 YÜZ, MİMİK, TİP (2026-12-25, sürüyor):** Büyücü ve Barbar (erkek + kadın) kendi yüzü, saçı, sakalı; 12 mimik kanalı dövüşe bağlı; can küresinin üstünde canlı portre; dururken ve kasabada yakın kamera; miğfer ayarı (varsayılan: yüzü kapatan gizli). Kalan: konuşmada çene, çanta/sınıf seçimi yakın kadrajı, Büyücü cübbesinde açık koyu ayrımı, öteki 9 sınıf, cüce/elf/ork kontrolü, gerçek telefonda süre. Film: `tools/film/yuz31.mjs`, `portre31.mjs`.

Telefondaki sürüm: 29.2.0 · Gönderilen: 30.0.0 (Emre Bey henüz denemedi) · Güncelleme: 2026-12-24

## Biten (30.0.0 paketinde)
- Kahraman bozulması: koşu duruşu, renkler, savuruş zinciri, savuruşta öne kapanma (gövde eğimi 60° → 34°). Barbar + dört sınıfın savuruşu oyunda görüldü.
- Kahraman ayrıntısı: miğfer çeşitlerinde kafa/saç çeliği delmiyor, arkadan kel görünmüyor, zırhsız Barbar'ın pantolonu tam. Oyunda görüldü.
- 9 kanat baştan modellendi (tüylü, yırtık derili, kefenli iskelet). Sırtta ve çantada görüldü, koşarken görüldü.
- Savaş sesi baştan; aynı kayıt art arda çalmaz, efsane sesi yalnız ganimette, ortam sesi yaşayan. Ölçüldü, dinlenmedi.
- Güçlendirme ve savunma becerileri: süre boyunca görünen işaret + kalan süre. Oyunda görüldü.
- 40 yeni eşya modeli, boss ganimeti cesetten sırayla saçılır, 11 sınıf eşsizi. Oyunda görüldü.
- Ölüm: öldüren elemente göre ceset (kömür, buz, seğirme, erime, ışık). Oyunda görüldü.
- Vuruşun görüntüsü ve sesi temas anında, sırayla gelir (hasar sunucuda anında işler); dövüş gerilim eğrisi. Test edildi.
- Paket öncesi denetim: 8 bulgu, hepsi kodda doğrulanıp düzeltildi (yerde kalan değerli ganimet çantaya gelir, Uğultu kasabada susar, savunma işareti bölge geçişinde kalır). 268 test.
- Windows başlatıcısı (tools/win): sunucuyu bulur, güçlü ekran kartını zorlar, çökmeyi günlüğe yazar. Linux'ta denendi, Windows'ta denenmedi.
- Ölüm nedeni ekranı, zindan ıslaklığı, gerçek zincir. Oyunda görüldü.
- Eşya kıyası, zarar/sığınak renk ayrımı oyunda görüldü; haritada efsanevi işareti görüldü; boss uyarısında ikinci oyuncu efektinin kısılması görülmedi.
- İlk zindan yoğunluğu ölçüldü: dakikada 41–63 av, en uzun boşluk 11–13 sn.

## Süren
- Beceri kademesi tamam: ateş, buz, yıldırım, kutsal (ışık huzmesi, ışık sızan çatlak), fiziksel (zemin taşları kalkar). Oyunda görüldü.
- Masaüstü takılma ve kapanma: piksel sınırı, kendiliğinden kalite düşürme, tek hatada kapanmayan sunucu yazıldı. Gerçek Windows + GTX 1080'de denenmedi.
- Ultra'da 60 FPS bandı: ilk açılışta kademe ekran kartına göre; yavaşlarsa önce yansıma küçülür, çözünürlük %80 altına inmez. Yeni sürümde cihazdan ölçüm yok.

## Sırada
- Windows başlatıcısının Emre Bey'in bilgisayarında denenmesi.

## Takip listesi (süreç ajanının 2026-12-24 analizi; ajan oturumundan geldi)
İşaret: ✔ bitti · ◐ yarım · ○ açık. "K" = ana oturum kodda doğruladı, "?" = yalnız ajanın bulgusu, işe başlamadan doğrulanır.
- ✔ S1 yaşayan ortam sesi, S2 iri canavar adımı, H1 boss kapısında sessizlik, H3 Uğultu, E3 V30 testleri (268) ve denetimi. K. Sesler dinlenmedi.
- ✔ V1 tepki savuruş yönünde sırayla. K. Risk: temas gecikmesi .1 sn ağ gecikmesine biner; telefonda geç hissediliyor mu, sorulacak.
- ◐ B1 beceri kademesi alanlı ve menzilli takım becerilerinde artık hedefte (K), ötekiler kahramanın önünde · B2 kutsal ve fiziksele kalıcı biçim geldi, yıldırım izi kısa · V3 elemente göre ölüm var, malzeme türü az (?) · E2 kod var, ikinci oyuncuyla görülmedi · S3 temas sesi 70 ms sınırlı (?).
- ○ G1 ateş gölgesi, G2 telefonda su yansıması, G3 zindan imza heykelleri, V2 vuruş donması sınırı, B3 Keşiş'e görünüş anahtarı, H2 boss ölümünden sonra sessizlik, K1 denetim botu işaretten kaçsın, K2 Moragh'ta Büyücü/Veba, K3 yardımcılı düello ölçümü, E1 GTX 1080'de gerçek ölçüm.
- ○ Görüntülü kıyastan: R1 zemin karosu tekrarı, R2 cesetlerin yerde kalması, R3 beden gölgesi, R4 buz dikeni kalabalığı, R5 canavar silueti, R6 dev bakır tava, R7 kamera uzaklığı, R8 köyün sönüklüğü (hepsi ?).
- Düzeltme: ajan "tek telefon kaydı v25 öncesi" dedi; yanlış. 29.2.0'dan Kırık Diyar 20, Ultra 70–75 FPS ortalama kaydı var (günlük 21).

## Reçete (Emre Bey TAMAMINI ONAYLADI, sürüyor)
**2.0 YÜZ, ikinci grup (2026-12-25):** Nekromant (is boyalı kafatası, tepesi çıplak; kadın kara yaş çizgili), Druid (yele, örgü, yaprak damarı), Haçlı (altın yemin çizgisi, yara) erkek + kadın yüzleri oyunda, kapıda bekliyor; ağız açılınca bıyık kalkar. Kalan 6 sınıf: Keşiş, Kan Şövalyesi, Avcı, Veba, Fırtına, Simyacı. Kalan ortak iş: konuşurken çene, hedefe bakış, çanta/sınıf seçimi/konuşma kadrajı, cüce-elf-ork, ölüm karesi.
**2.0 YÜZ, üçüncü ve dördüncü grup (2026-12-25):** Keşiş (safran yarım güneş), Kan Şövalyesi (kurumuş kan bandı, and çizgisi), Avcı (üç yosun çizgisi), Veba (kükürt merhemi; gagası boynuna iner), Fırtına (yıldırım yanığı), Simyacı (is maskesi, temiz gözlük izi) erkek + kadın oyunda: **11 sınıfın 22 yüzü tamam**, kapıda bekliyor. Boyun ve gövde derisi yüzle aynı ton (`yuz31.GOVDE`), çene altı gölgesi. 366 test geçti; bu kayıt için qa.sh KOŞULMADI. Portre (8f4b9b2) + yaka + Haçlı yüzleri GEÇTİ.
**DURAKLAMA EMRİ (Emre Bey, Müdür'ün aktardığı):** haftalık kullanım %92'de her iş durur, Emre Bey'in ikinci emrine kadar başlanmaz. Sıra: (1) ~~açılış anlatımı takılıyor~~ BİTTİ: 5 cümle ayrı üretildi, 24,9 sn, takılma yok; 209 kayıt tarandı (`tools/gt/tts27_tekrar.py`), başka takılan yok; oyuna sonraki paketle girer; (1b) PAKETTEN ÖNCE ŞART: A1 saç (Avcı erkek, Veba kadın, Keşiş kadın tepesi, Fırtına kadın arkası), erkek boğazında beyaz/ten üçgenler (Keşiş, Avcı, Fırtına, Simyacı), yüz belleği yalnız ekrandaki kahramanlar + bölge çıkışında atma, qa.sh + kare süresi; (2) saç A1, ten A2, bakış A3; (3) Druid alın saçı testere dişi, Haçlı erkek çene altı iki açık parça, Haçlı kadın kaşı bir ton koyu, dev gövdesine üst ışık; (4) ASAMALAR_V31.md "Araştırmadan eklenenler".
**2.0 PORTRE + YAKA + AYI DUVARI (2026-12-25):** portre ışığı kısıldı (renk korunur, boya okunur), mimik küçük karede büyütülür, göz açık durur, vuruşta yüz öne gelir, darbede baş yana savrulur; genel kural: zırh yakası ve boyun tokası önde çene altında (`assets.yakaIn`); ayı bedeni duvardan içeri kayar (`main.postPay`); yuz31 filminde silah gizli. Kapıda bekliyor.
**AŞAMA 2 kapıları (2026-12-25):** ortak kalabalık okunurluğu ve Barbar GEÇTİ (e035275). Druid'in ayısı ayrı model oldu (`b29_ayi_post`: iri yuvarlak baş, açık burun, kök-boynuz; üçüncü vuruşta ayağa kalkar), Orman Devi kendi modelini aldı (`b29_ormandevi`: dal taç, kütük omuz, yosun sakal; boy 3,3); ikisi de GEÇTİ (7c3c433; not: ayı duvar dibinde gövdesiyle duvara giriyor, devin üst ışığı bir ton açılacak). Kan izi kızıllaştı, Kapanan Çene'nin taşı alçaldı. Barbar'ın göz boyası inceltildi ve pişti. Eksik: ayının sırtı üstten hâlâ büyük tek yüzey.
**AŞAMA 2 başladı:** Barbar'ın 10 yolu kodda (kayıt 48bc0d5'ten sonra; 31.0.0 paketi AŞAMA 1 kaydından, 48bc0d5'ten alınır).
**31.0.0 PAKETLENDİ (2026-12-25):** AŞAMA 1 GEÇTİ; dal `v31-paket`, kayıt c162450 (Barbar yolları YOK), out/BabaMasallari_guncelleme_31.0.0.zip 314,8 MiB, taban 471890f. Paket öncesi `denetle` üç hata buldu, düzeltildi: Gorvan dersi başka yerdeki Kasap'a 10 kata kadar hasarla taşınıyordu; hamle sırasında yürüyen oyuncu cezalanıyordu; ateş halkası sonradan girene bildirilmiyordu. bossduel Gorvan: kaçan %100, duran %55. Telefon FPS'i ve sesler denenmedi.
**AŞAMA 1 son denetim düzeltmeleri (GEÇTİ):** boss dövüşünde kahramana kenar ışığı + ayak halkası, boss içinde soğuk silüet (`siluet28.bossIsik`); kor bossta alçak ve seyrek (`kit28.js` ember/fire); d2'deki düz çizgi su değil sütun gölgesiydi, zeminde gölge kenarı kırıldı (`world.js` gKir), su parıltısı yumuşatıldı; hasar sayısı sözden kaçar. qa.sh çıkış 0.
**31.0.0 AŞAMA 1: 1.1–1.6b GEÇTİ; 1.7 kodu tamam, son bağımsız denetim bekliyor.** 1.7'de düzelen: boss can çubuğu 2. perdeden sonra panel başlığına dönüşüp canı gizliyordu (v27'den beri, bütün bosslar); telefonda perde başlığı ile boss sözü çakışıyordu; görünmeyen 8 parlayan çatlak artık gerçek kırık (`fx.korCatlak`); alev bulutu düşmanı turuncu perdeyle örtmüyor; duvara çarpan düşmanda toz ve taş; buz şeridinin kenarı ve çatlakları; Gorvan'ın yüz ışığı; taş deseni dokuya pişti (`levhaDesen`). Bilinen zayıf yerler: kare süresi yazılımsal çizicide 30.0.0'a göre en çok +%5 (sınırda; kor kayası), gerçek telefonda ve GTX 1080'de FPS ölçülmedi; sesler dinlenmedi; telefonda ocak hamlesinde Gorvan'ın üst bedeni can çubuğunun arkasında kalıyor.

Biten: zindan zemini + gölge + ceset (kod tamam, kalan: düşük kalite ve arena filmi) · Büyücü'nün 15 yolu (usta yolu boss yenilince açılır; öteki 10 sınıfın usta yolu da açıldı) · V30'da bozulan beceri ağacı yerleşimi düzeldi. Gorvan tam boss modeli bitti: tanıtım sahnesi, 8 hamle (yeni: kanca savuruşu, kaynar kemik, ocağın soluğu), oyuncunun uzaklığına ve kaçışına göre hamle seçimi, birleşik hamleler, %66'da leş askısı (üç leş düşmeden vurulmaz), %40'ta daralan ateş halkası, öldürmeyen ölüm yankısı. Düello (11 sınıf, 4'er deneme): kaçan %100 / en düşük can %63, hiç kaçmayan %86; önceki sürümde ikisi de %100. Eski kayıtlarda yenilmiş bossların usta yolu açık gelir. Kalan: telefonda ve düşük kalitede film. Kahramanı ve bossu örten sütun, heykel, kapı, lahit ve geçit artık öne gelince üstten saydamlaşıyor (zindanlarda). Aşamalar artık `docs/ASAMALAR_V31.md` sırasıyla yürür. Yazıldı ve filmde görüldü: 1.1 beden gölgesi (fener gölgesi yerde öteki ışıkları da kısar; en koyu yer %50, eskiden %15-28; Optimum'da da açık) ve 1.2 düzensiz toprak yaması. Film: `BOLGE=d1:0:0 film.cjs golge31.mjs`. Kare süresi cihazda ölçülmedi. Sıradaki: 1.3 Donan Dalga.
1. dalga: zemin + gölge + ceset · Büyücü'nün 5 takım becerisine üçer yol (K: 55 takım becerisinin hiçbirinde dönüşüm yok) · Gorvan tam boss modeli (K: Gorvan, Ysolde, Vorthax, Hrimvald, Savaş Ağası hamleyi sabit sırayla seçiyor) · kahramanı örten kürsü ve kirişler.
2. dalga: sınıf bedeni ve üç vuruşluk zincir · öteki 10 sınıfa yollar · öteki 8 bossa aynı model · Tekerleme Sözleri · temiz ganimet yazısı.
3. dalga: usta ocağı, kural değiştiren set ve mühür, Üç Gecelik Masal, masal odaları, köy, sahneler.
