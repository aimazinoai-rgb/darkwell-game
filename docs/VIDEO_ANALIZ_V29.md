# Son 10 video — kare kare inceleme (2026-12-23)
Kaynak: 7 telefon kaydı (bizim oyun) + 3 örnek kayıt (iki rakip ARPG'nin sınıf ve boss dövüşleri). Ölçüm: `olc` betiği, arayüzsüz orta alan.

| Ölçü | Örnek (sınıf) | Örnek (boss 1) | Örnek (boss 2) | Biz v28 (telefon) | Ne demek |
|---|---|---|---|---|---|
| p95 parlaklık | .29 | .30 | .37 | .42 | bizde geniş açık yüzey var; onlarda parlak olan yalnız meşale ve büyü |
| ortanca | .12 | .08 | .24 | .14 | yakın |
| renk doygunluğu | .37 | .54 | .51 | .29 | sıcak/soğuk ayrımı bizde ezilmiş |

## Onlarda olup bizde eksik olanlar → yapılan
| Gözlem | v29'da karşılığı | Durum |
|---|---|---|
| Duvar dibi toprak, moloz; cetvel çizgisi yok | `client/toprak29.js` kabartma + yükseklikli doku karışımı | yapıldı |
| Taş araları derin, toprak derze dolmuş | 142 yüzeye yükseklik + örtülme haritası (`tools/gt/yuk29.mjs`) | yapıldı, bakış sürüyor |
| Soğuk ortam + sıcak meşale | dolgu ışık −%38, meşale +%45, sarı soldurma %66 → %22 | yapıldı |
| Islak zemin yansıması | bölgeye göre gölcük | yapıldı |
| Düşman kenar ışığı, siluet okunur | FILL ×1,7, RIM ×2,1 | yapıldı |
| Karakter ekranda büyük | telefonda varsayılan kamera ~%14 yakın | yapıldı |
| Vuruşta yalnız vurulan donar | `don()` | yapıldı |
| Düşman hiç donuk durmaz | zombi koşusunun %78'i donuk pozdu; klip kırpıldı | yapıldı |
| Boss boşluğa saldırmaz, hamlesi gövdesinden okunur | `hamle29.js` | dövüşte denetlenecek |
| Işık sisi aydınlatır (hale) | denendi, görüntüyü turuncu pusa çevirdi; ~%80 azaltıldı | geri alındı sayılır |

## Bizim kayıtlarda görülen kusurlar
1. 4–17 FPS (dövüşün ilk 8 sn'si, Ultra) → gölgelendirici ısıtma, çizim sayısı ~417 → ~192. Telefonda ölçülmedi.
2. Ortada ganimet satırları ve duyurular → sağa alındı.
3. Düz turuncu üçgen alev, yüzen lav karesi → simülasyonlu alev; lav v28'de değişti.
4. Rakam yığını savaşı örtüyor → bakılacak.

## Ders (Emre Bey: "son görseller eskisinden kötü")
v29'un ilk hâli 28.0.0 ile aynı karede kıyaslanmadan ilerledi. Kötüleştiren üç şey: ince toz tabakası (taş deseni siliniyor), ışık halesi + yer sisi, 1,9'a çıkan pozlama. **Kural: görüntü değişikliği 28.0.0 ile yan yana (eski/yeni, telefon görünümü) bakılmadan kaydedilmez.**
**Canavar heykelleri (tools/gt/b29, paket.mjs oranı):** minotor .28 · golem/golem_ates/golem_buz .36 · trol .3 · kemik .36 · iblis/iblis_ayaz .38 · iblis_cin .32 · olu/olu_les .5 (hepsi 1024 doku). Yeni model eklenince sıra: uc.sh (HIZ= tam) → paket.mjs → client/assets.js MON_DEF → build.sh (dist'e kopyalar, atlanırsa model 404 ve görünmez) → `AD=tip,…` ile adim28.mjs.
Açık işler: dört ayaklılar (kurt, tazı, ayı), dragonling, unv_* (dretch, mantis, marauder, tyrant), rahipler ve iskelet; boss'lardan Gorvan, Ysolde, Hrimvald, Vorthax, Malgor; kahraman zırhları; kasaba/açık dünya/d5–d7 görüntü kontrolü; telefonda FPS.

## Heykel hattı — iskelet ailesi (v29)
- `tools/gt/b29/iskelet.py` (kılıçlı / okçu / rahip aynı kafes) → paket oranı .45 / .45 / .42 (5,4–7,3 bin üçgen).
- Rahip modeli ayrıca Lich, Kafatası Hortlağı, Mor Hayalet, Balçık Büyücü; kılıçlı model Hortlak. Hayalet ışıması: kemik dokusu × soğuk renk (`umBuild` wraith).
- Boy: `h` silahı da sayar; eski modelle aynı olsun diye kemik tepesi (galeri29 "boy") eşitlendi.
- Aynı anda tam pişirme + 2 tarayıcı = bellek dolar; sırayla.
- Sıradaki: kurt (696 üçgen, en zayıf model), kutup ayısı, ejder yavrusu, unv_* dörtlüsü, tribal (oga_skinny), whirl; sonra Gorvan, Ysolde, Hrimvald, Vorthax, Malgor.

## Dört ayaklılar ve pelerin (2026-12-23)
- `tools/gt/b29/dort.py` (iskelet + uzaklık alanı parçaları) → `kurt.py` iki biçim: Kül Tazısı (yanık deri, kemik diken, kor çatlağı) ve yoldaş Kül (kül rengi kalın post). 6,3–6,8 bin üçgen; eskisi 696.
- Eski kurdun üç gizli kusuru: bekleme klibi yere yatıyordu, çene hiçbir klipte oynamıyordu, çene kemiği başa değil boyna bağlıydı. Yeni klipler: tetikte bekleyiş, hamlede açılıp vuruşta kapanan çene. **Kaynaktan klip alınınca önce klibin tamamı izlenir.**
- `client/pelerin29.js`: oyun kamerası kahramanı arkadan görür → 11 sınıfa kendi armamız (solmuş nakış, çift şerit, tozlu etek), tek doku, ek çizim yok. Kemerin pelerini delmesi giderildi (`capeMat` belde dışa bombe).
- `tools/film/kahgal29.mjs`: 11 sınıf aynı ışıkta (DON=3.5 arka).
- `tools/gt/b29/ayi.py`: Buz Ayısı (yeti) — 6,2 bin üçgen; kaynakta olmayan Hit ve Death klipleri elle; buz prizmaları `kris()`. Sıradaki dört ayaklı: dragonling (oga_dragon).

## Kahraman malzemesi ve iki eski hata (2026-12-23)
- Neden siyah lekeydi: çelik dokusu 0,16 × palet 0,25 → yansıma 0,04; deri 0,007. `DEGER(m)` paletin parlaklığına göre alt sınır koyar, iki yolda da çalışır (HMAT ve tek malzemeli `oneMat`). Eşya zırhında `EDEG`. Önce yalnız `oneMat` değiştirildi ve galeride hiç etkisi olmadı: malzeme değişince önce katmanı düz renge boyayıp yolun çalıştığını gör.
- `kit28x.js` zincir/ip efekti: hedef ilk kareden önce öldüyse her karede hata verip oyun döngüsünü kesiyordu (28.0.0'da da var). Uç yoksa efekt biter; `fx.js` bozuk efekti siler ve günlüğe yazar.
- `barOf0`: çubukta tanınmayan beceri `setInv`'i yarıda kesiyor, kahramanın görünüşü güncellenmiyordu. Artık ayıklanır (test: dovus29).
- Küçük parçada ışıma (göz) `uvk` ≥ .9 ister; .15 dokuda birkaç piksel kalıyor.

## Dövüş açılışındaki takılma (telefon videosu, Kırık Diyar 20)
Ölçü: `tools/film/acilis29.mjs` (sınıf başına; dövüş sırasında derlenen gölgelendirici sayısı ve nedeni). Süre değil iş sayar; telefonda FPS ölçülmedi.
- **Neden 1:** Kırık Diyar 6 türü rastgele seçiyor ama istemciye bildirmiyordu; 16'dan uzun havuzda ön yükleme atlanıyordu → modeller dövüşün ortasında iniyordu. Sunucu artık `zone` mesajında `pool` yolluyor.
- **Neden 2:** ilk kullanımda derlenen malzemeler (kan izi, ok, donan / küle dönen gövde, dokulu kaya, eşya zırhı, hayalet kurt, gölge geçişi) → yükleme ekranına alındı (`warm28`, `warmGear`). 11 sınıfta toplam 41 derleme; düzeltme sonrası tekrar ölçülen alch, druid, hunter, necro, sorc, tempest'te toplam 2; barb, bloodknight, crusader, monk, plague ara ölçümlerde 0.
- **Neden 3:** kahraman zırhının değer ayrımı malzeme başına ayrı kod üretiyordu (bu sürümde ben ekledim) → tek kod, değerler parametre (`DEG` + `DV`).
- Kalan: Nekromant'ın iskelet yoldaşı ve Fırtına Savaşçısı'nın bir efekti (birer derleme).

## Düz turuncu alevler
v29'un ilk alev şeridi 28.0.0'dan kötüydü (11 iri kaynak üst üste yanıyor → opak top, dili yok, altı kesik). Simülasyon yeniden kuruldu (`gaz29.py`: 8 ince ayrık kaynak, güçlü yükselme, dar ızgara), kamera yaklaştırıldı, dip zemine yumuşatıldı. 28.0.0 ile yan yana bakıldı: dil dil, koyu kızıl uçlu. Hâlâ bakılmadı: buz/lav bölgelerinde ve düşük kalitede.

## Silahlar (yol haritası 2)
- Bulgu: silahlar oyun mesafesinde seçilmiyordu. Neden: okunurluk işlemi yalnız zırha uygulanıyordu; ölçü gerçek boydaydı. Şimdi zırhla aynı gölgelendirici (`EDEG`, değerler `EV`/`WV`), boy ×1.04–1.34, en ×1.32 (`W_BOY`, `W_EN`).
- İlk deneme (taban .30) çeliği krem plastiğe çevirdi → .10, doygunluk .72.
- `tools/gt/silah_sayfa.mjs`: bütün silah/zırh modelleri tek tabloda. Tona uymayan 6 model çıkarıldı: 30272 (yeşil disk), 739 (çivili beyzbol sopası), 45112 (dokusu siyah), 49855 (pembe plaka zırh), 51706 (porselen eldiven), 44851 (sarı haçlı miğfer). Turuncu tırpan 11116 koyu bronza, bembeyaz ağızlı 2633 çeliğe çekildi (`forge.js` `tn`).
- Test düzeneği: `bosslar28` ve `skills27` ara sıra düşüyordu; oyun hatası değil, sabit tohum sunucuya işlemiyordu (`R = Math.random` içe aktarımda yakalanıyor). `test/seed.mjs` artık bütün testlerde ilk sırada.
- Yan yana bakılan: Barbar (7 tür × 2 kademe), Haçlı (3 tür), Nekromant dövüşte. Bakılmadı: diğer 8 sınıf, düşük kalite.

## Kor Yiyen (yol haritası 4)
- `tools/gt/b29/ejder.py`: sıfırdan yontuldu (kambur kabuk, gerdanda/sırtta kor, yırtık kanat). Kaynak iskelette koşu yoktu; sıçramalı koşu elle kuruldu (`Isk.bas` iki kemik çözümü), yer hızı 2.37 ayak kemiğinden. Paket boyu 768, `h` 1.4.
- Kor önce yalnız gerdandaydı → oyun kamerası yukarıdan baktığı için görünmüyordu; sırta ve plaka diplerine taşındı. Kural: canavarın kimliği TEPEDEN okunmalı.

## Bölge ışığı: 28.0.0'dan karanlık ve griydi
- `tools/film/kiyas29.mjs`: iki sürüm aynı tohum, aynı noktalar, canavarsız. Bulgu: v29'da lavlı temaların ortam ışığı mavi-griye çevrilmişti, kontrast eğrisi koyu orta tonu ~%25 bastırıyordu, göz uyumu tavanı 1.18 telafi edemiyordu.
- Düzeltme: `world.js` d0/d2/d3/d4/d5 tema ışığı, `goruntu29.js` göz uyumu tavanı 1.5, mahzendeki karartma .78 → .62.
- Ölçüm (orta ton, eski→yeni): d2 46→47, d3 30→31, d5 35→30, d6 52→42, d7 30→32, d4 112→91, d1 56→43. Son üçü bilerek biraz koyu; kar ve taşın dokusu görünür oldu. Bakılmadı: ova, kasaba, Kanlı Kuyu, düşük kalite.
- **Siyah ekran (ova, Sazlık yanı):** `world.js` feneri `y`siz kaydediyordu → ışık konumu NaN → v29 ışık halesi (`goruntu29.js` MIX) bütün ekranı sıfırlıyordu; 28.0.0'da zararsızdı. Kaynağı, tüketicisi ve hale toplayıcısı düzeltildi; `test/legs` y'siz ateşi yakalar.
- Ova/kasaba/Kanlı Kuyu da kıyaslandı: orta ton 64→54, 55→40, 28→27.

## Sürü modelleri: zayıf bulunan beşi sıfırdan (24 Aralık)
- 18 eski sürü modeline yakından bakıldı; 13'ü yeterli, 5'i zayıftı: Veba Sıçanı (`b29_sican`), Kan Şamanı (`b29_saman`), Zincirli Tepegöz (`b29_tepegoz`), Kor Adam (`b29_koradam`), Goblin Şaman (`b29_goblin`).
- Kıyas aracı: `tools/film/kovala29.mjs` (iki sürümde aynı yerde, büyüsüz sürü).
- Kor Adam'ın kamburu patlamayı haber verir (öldüğünde patlar). İlk hali açık kül yüzünden beyaz örtü gibi, uzuvları sönüktü; eskisinden zayıf olduğu için kül koyultuldu, kor kollara ve bacaklara yayıldı.
- Tepegözün koşu hızı elle sabit (yürüyüş × 3.26, golem ile aynı klip); zincirler ölçümü şaşırtıyor.
- Üçgen: 12–17 bin, tepegöz 24 bin. Bakılmadı: telefonda FPS, düşük kalite, ölüm pozları yakından.

## Kasap Gorvan sıfırdan (24 Aralık)
- Model `b29_gorvan` (34 bin üçgen): "Sofra"nın aşçısı. Sırtında köz dolu bakır kazan (köz çarkının kaynağı), omzunda kazan kapağı, kanlı peşkir, dikilmiş deri yüz, sağda satır, solda zincirli kanca. Eski satır/önlük eklentisi `client/boss.js`den çıkarıldı.
- Hamle eşlemesi: sunucu gerilme başında `hz` olayı yollar (`server/gorvan.js`), istemci klibi vuruş karesi hasar anına denk gelecek hızda oynatır (`client/hamle29.js`). Klipler: Attack, Slam (yere saplanır), Kanca, Ye, Roar.
- **Hata (v27'den beri):** hücum çizgisi 1 sn'de sönüyor, koşu 2. sn'de başlıyordu (sersemlik + hücum sayacı üst üste). Ölçüldü, düzeltildi, `test/mahzen` sınar.
- Film: `SAHNE=satir,kanca,hucum,yemek,cark node tools/film/film.cjs tools/film/gorvan29.mjs <klasör> barb`. Bakılmadı: telefon FPS, ölüm pozu oyunda, kanca gerilmesi (sol kol kameradan uzakta kalıyor).

## Buz Kralı Hrimvald sıfırdan (24 Aralık)
- Model `b29_hrimvald` (33 bin üçgen): halkını dışarıda bırakıp kapattığı saray kapısının kırık kanadı sol kolunda kalkan; elinde buz mızrağı, sırtında tahttan kopan buz, göğsünde soğuk mühür.
- Klipler: Attack, Slam, Hucum (kapının ardına siper alıp buzda kayar), Bakis (2,6 sn), Roar; `server/hrimvald.js` `hz` ile hasar anına bağlandı.
- İlk pişirme oyunda kara bir kütleydi (stüdyoda iyi görünüyordu) → yüzey açıldı, küçük dikenler yerine az ve iri kırık. Ders: karanlık/karlı bölgede model yalnız oyunda elenir.
- Bakılmadı: telefon FPS, ölüm pozu oyunda.

## Kemik Kraliçe Ysolde sıfırdan (24 Aralık)
- Eski model hazır bir örümcek kadındı, hikâyeyle ilgisi yoktu. Yeni `b29_ysolde` (21 bin üçgen): göğsünden çıkan kaburgalar beşik olmuş, içinde boş kundak; tacında üç çocuk için üç mum; elinde ninni çanı; kefen etek.
- Klipler Cagir, Agit, Ninni (kundağı sallar, sonunda asayı indirir), Kafes (elini toprağa daldırıp kemikleri çeker), Agla (diz çöker, açık kaldığı sürece ağlar) `hz` ile zamana bağlı. İpucundaki "ipek koza" → "yas örtüsü".
- Etek yardımcısı `etek()` ysolde.py içinde: kapalı, kıvrımlı, yere inen giysi.
- Ayak kapalı olduğu için yürüyüş hızı elle (adim28 ELLE).

## Vorthax sıfırdan (24 Aralık)
- `b29_vorthax` (31 bin üçgen): iskelet de bizim (`Kend` sınıfı, vorthax.py: 40 kemik, bağ duruşunda bütün dönüşler birim). Kendine sunulan altını eritip göğsüne, omzuna ve boynuzlarına dökmüş ejder; boynunda bilezikler, göğsünde kibir mührü.
- Kanat: üç parmak + dört parça zar, yön vektörleriyle pozlanır (KAT/PEL/AC/IN). Klipler Uc, Kuyruk (tam dönüş), Kanat (şaha kalkar), Tapin, Kibir, Nefes, Sersem, Roar, Death; hepsi `hz` ile zamana bağlı. Heykelleri de aynı modelden.
- Kenar ışığı düz ve geniş zarın tamamını beyazlatıyordu → `charShade`: pürüz haritası 1,0 olan yüzeyde (gerilmiş zar) kenar ışığı kısılır. Yeni zar malzemesinde r=1 ver.

## Malgor sıfırdan (24 Aralık)
- `b29_malgor` (26 bin üçgen): asıl ağzı gövdesi. Kaburgaları iki kapak gibi açılır (`ac` derecesi), içinde yuttuğu ruhların közü; derisinden beş yüz bastırır, sırtından üç yutulmuş el uzanır. Eski model örümcek-iskeletti, masaldaki "Doymaz" kimliğini anlatmıyordu; `ry/oz` düzeltmesi de kalktı.
- Klipler: Cek (3,78 sn: .8'de açılır, 3,4'te kapanır, sunucudaki çekimle aynı), Kus, Golge, Pence (iki vuruş .75 / 1.65), Bogul, Roar, Death. `belly` kemiği `swell` ile şişer: yuttuğu her ruhta karnı büyür.
- Bastıran yüzler heykelde küçük kalıp kayboluyordu → çukurlar doku olarak boyanıp kabartmaya yazıldı (`YUZ` listesi).

## Zemin hafızası (24 Aralık)
- `client/izler29.js`: oyuncunun çevresinde 64×64 birimlik tek hedef; sekiz kanal (kömür, kor, kırağı, kan, zehir, çatlak, su, ayak izi), her birinin ömrü ayrı. Ateş gazı kor bırakır, kor kabuk damarı gibi sönüp kömüre döner; buz dikeni/dalgası kırağı; kan ve zehir taş aralarına oturur; toprak vuruşu karoyu çatlatır. Ot yanınca çöker ve kararır, buzda sertleşir, şok dalgasında dışa yatıp doğrulur.
- Eski yapıştırma lekeler (scorch) çizilmiyor, yerine damga: iz başına ek çizim yok. Yeni efekt `damga(tür, x, z, yarıçap, güç)` çağırır; `gaz()` alev/patlama/buzsis için kendisi basar.
- Ölçüm (`izolc29.mjs`, yazılımsal çizim): izsiz/dolu 1929/1483 ms (d1), 1703/1987 ms (ova): fark gürültü içinde. Telefonda ÖLÇÜLMEDİ.
- Kar: `snow_01/04/05` dokularında hazır bot/lastik izi var, `snow_floor` koyu çakıl gibi; `snow_02` kaldı.

## Denetim aracı düzeltmesi (24 Aralık)
- Boss olmayan katta `dbg_tp {boss:1}` konumu NaN yapıp botu donduruyordu; bot seviyesi olmayan `lvl` alanından hep 12 çıkıyordu; tek katlı bölgelerin bossu hiç ölçülmüyordu. Üçü de düzeldi (d2 5 → 321 av).

## Hareket motoru (24 Aralık)
- `client/hareket29.js`: `yon()` görünen yönü yayla döndürür (ağır sınıf 17, orta 21, çevik 26; canavar boyuna göre; vuruşta en az 34, nişan gecikmez). Oyun konumu, hızı, sunucuya giden yön DEĞİŞMEZ.
- `harPost()` yalnız oyuncu kahramanlarında: dönüşte içe yatma, kalkışta öne, frende geriye; baş ve göğüs kalçadan önce döner; basan ayak ters kinematikle yere kilitlenir, durunca açık kalan bacak adım atıp toplanır. Eklenen dönüşler karıştırıcıdan önce geri alınır (`harPre`), yoksa sabit izlerde birikir.
- Ölçüm (`OLC=1 hareket29.mjs`, dönüşlü parkur, eski → yeni): dururken kayma .64–.88 m → 0–.12 m; tek adımda dönüş 180° → 24°; koşuda basan ayak kayması %55–63 → %29–54 (düz koşuda ayak sabit, kalan kayma keskin dönüşlerde; en kötüsü druid %54).
- Canavarlar: `harCan()` aynı iskelet adını kullanan iki ayaklı b29 modellerinde ayak kilidi + dönüşte yatma, kare başına en çok 12 canavar, yalnız yakındakiler. Kurt, sıçan, ayı, ejder ve hayaletlerde YOK. Ölçüm (`cankayma29.mjs`): basan ayak kayması %88–152 → %18–56; bedel canavar başına ~.007 ms (bu makinede).
- Kilit sınırı .34 → .5 bacak boyu: druid %54 → %27, büyücü %45 → %40, barbar %27, haçlı %10. Telefonda kare bedeli ÖLÇÜLMEDİ.
- **Koşarken bütün ekranın bulanması (v29'da eklenmişti, düzeldi):** hareket bulanıklığı kameranın takip kaymasını da hız sayıyordu. `goruntu29.js` `pn`: kamera kayması çıkarılır; koşuda zemin ve kahraman net, yalnız savuruş, mermi ve atılma (11 birim/sn üstü) bulanır. Güç kare süresine bağlı, düşük FPS'te artmaz.

## Kayıtlı dizilim (24 Aralık)
- `server/dizilim.js`: 4 yuva; beceri, çubuk, dönüşüm, güçlendirme, mühür, Kader, Paragon ve kuşanılan eşya (kimlikle, çanta + depo) birlikte değişir. Yalnız kasabada giyilir, kaydetmek her yerde. Puan/eşya çoğalmaz (`test/dizilim29.test.mjs`). İstatistik puanları (`st`) ve adanmışlık (`dev`) dizilime DAHİL DEĞİL.
- `skilldown`: tek sıra geri alma, savaş dışında ücretsiz. Arayüz: beceri panelinde "Dizilimler" sekmesi ve − düğmesi; film `dizilim29.mjs`.

## İz özellikleri ve yönlü dökme (24 Aralık)
- `shared/iz29.js`: 7 özellik, metni oyuncunun sınıfına göre yazılır (açık yara, saplı ok, çıban…). Kural `server/kit28x.js` (`mark`, `unmark`, `obj`, `izGec`), `server/kit28.js` (`izSay`, `izOlum`), hasar `sim.hitMon`. Takım becerisi kullananın nadir+ eşyasında %60 çıkar; sınıfsız eşyada çıkmaz.
- Demirci: "Yönlü" dökme (Saldırı / Savunma / Akış / İz ailesi), bedel iki kat; uymayan aile para almaz.
- İlk değerlerde iz özelliği iyi düz eşyanın çok gerisindeydi (tuzak seçim) → `node test/izler29.mjs` ile ayarlandı. Ölçüm kukla karşısında; gerçek oyuncu elinde doğrulanmadı. Sayılar izsiz en iyi eşyaya oran:

```
sınıf        yön      tek  sürü dalga   (izsiz iyi eşya = 1,00)
barb         hiz     1.07  0.80  1.08
barb         derin   1.00  1.07  0.99
barb         yer     1.16  0.87  0.92
barb         salgin  0.91  1.03  1.11
sorc         hiz     0.78  0.71  0.74
sorc         derin   0.81  1.03  0.91
sorc         yer     0.83  0.92  0.91
sorc         salgin  0.84  0.78  1.19
hunter       hiz     0.86  0.65  0.75
hunter       derin   0.94  0.75  0.75
hunter       yer     1.09  1.17  1.25
hunter       salgin  0.94  0.74  1.16
plague       hiz     0.73  0.75  0.85
plague       derin   0.88  0.76  0.82
plague       yer     0.78  0.96  1.00
plague       salgin  0.82  0.69  1.21
necro        hiz     0.82  0.68  0.61
necro        derin   1.16  0.91  0.78
necro        yer     1.00  1.12  0.92
necro        salgin  1.06  0.90  1.08
crusader     hiz     1.15  1.18  1.26
crusader     derin   1.12  1.03  0.87
crusader     yer     0.79  0.70  0.75
crusader     salgin  0.86  0.82  0.86
monk         hiz     1.02  0.87  0.97
monk         derin   1.09  1.10  0.88
monk         yer     0.83  0.92  0.84
monk         salgin  1.05  1.10  1.01
bloodknight  hiz     0.83  0.99  0.92
bloodknight  derin   0.96  0.91  0.82
bloodknight  yer     0.95  1.08  1.05
bloodknight  salgin  0.85  0.78  1.01
tempest      hiz     0.84  0.70  0.82
tempest      derin   0.92  0.96  0.98
tempest      yer     0.99  0.99  0.79
tempest      salgin  0.86  0.95  1.23
druid        hiz     0.79  0.66  0.63
druid        derin   1.04  0.84  0.67
druid        yer     0.91  0.88  0.79
druid        salgin  0.90  0.77  1.17
alch         hiz     0.74  0.85  0.80
alch         derin   1.01  1.04  0.92
alch         yer     0.88  1.10  1.03
alch         salgin  0.95  1.04  1.18
```

## Eklemli ceset (24 Aralık)
- `client/ceset29.js` (`Ceset`): insan iskeletli canavar ölünce 16 noktalı gövde eklemlerinden çöker; yer, duvar (`world.blocked`), yamaç (`world.hAt`); patlama yerdeki cesedi de iter. Aynı anda en çok 4/7/10/12 (kaliteye göre), fazlası hazır klip. Boss, ejder, kurt, sıçan, ayı hazır klipte.
- Maliyet ceset başına ~0,045 ms (bu bilgisayar, ısınmış kod); yerleşince sıfır. Telefonda ölçülmedi.
- **Hata düzeltildi:** 2,6 sn'lik ölüm klibi 2,5 sn'de kesiliyordu, bazı canavarlar ölü hâlde ayakta donuyordu → klip 1,5 sn (boss 2,4 sn).
- Film `ceset29.mjs` (`TUR`, `BOL`, `ESKI=1`, `B3=1 ARA=2.2` boss ölümleri), test `test/ceset29.test.mjs`.

## Ses önceliği (24 Aralık)
- `client/audio.js`: `onem()` (3 uyarı/boss/kendi yaran/efsane, 2 beceri/ganimet, 1 kalabalık), kalabalık kanalı `dol`, `acYol()` önemli seste kısar; 20 ses sınırında önemli ses en eski kalabalık sesinin yerini alır.
- `uyari()`: yerdeki tehlike halkasının sesi (önceden HİÇ yoktu); `et()`: vuruş ağırlığıyla büyüyen ıslak katman, kemikte kuru çatırtı.
- Ölçüm `node tools/ses29.cjs`: boss kükremesi kalabalığa göre −6,7 dB → +2,6 dB; tehlike uyarısı sessiz → +2,3 dB. Kulakla dinlenmedi, yalnız ölçüldü.

## Ayarlar, kukuleta, silah denetimi (24 Aralık)
- Emre Bey'in kararı: Gorvan ipucu düzeltildi (`shared/lore20.js`), bölge ışığı BÖYLE KALACAK, iki yeni ayar eklendi.
- Yazı boyu `ys` (Normal/Büyük/Çok büyük = 1/1.18/1.36): `style.css`, `ui.js` ve tuval yazıları `--ys` / `game.ys` ile çarpılır. YENİ YAZI eklerken `calc(Npx*var(--ys,1))` kullan. Kart ekrana sığmazsa `showTip` küçültür.
- Renk körü yardımı `rk`: tehlike işareti (`dangerMat`, `AYIRT`) beyaz kenar + siyah-sarı çizgi; eşyada nadirlik noktası (`NOK`, set/mükemmel ◆). Film: `ayarlar29.mjs` (YS, RK, PAN).
- Kukuleta yeniden biçimlendi (kutu tepe → alna düşen kenar, arkada sivri uç). 31130 numaralı asa çıkarıldı (beyaz plastik yıldız), altın miğferler (22912, 9279) karartılmış demir.
- Silahlar yan yana bakıldı: Büyücü, Avcı, Keşiş, Kan Şövalyesi, Fırtına, Druid, Veba, Nekromant, Simyacı; Barbar ve Haçlı önceden bakılmıştı. Düşük kalitede bakılmadı.

## Son denetim: bölge gezisi (24 Aralık)
- 14 bölge (kasaba, açık dünya, d1–d7, mağara, yarık, ds, bc, baskın) 28.0.0 ile yan yana gezildi (`bolge28.mjs`, ADET=2): geride kalan bölge yok (bc, ds ve baskından birer kare).
- **Düzeltildi:** ışınlanma/bölge geçişi karesinde eski yansıma dokusu (`sr`) temizlenmiyordu; kamp ateşinin yansıması yeni sahneye leke olarak geçiyordu. Kenar yumuşatma ve göz uyumu bozuk piksele (NaN) karşı da korunuyor.
- **Çekim aracı düzeltildi:** `film.cjs` yalnız fotoğraf anında çiziyordu; kenar yumuşatma birikmediği için v29 kareleri oyundakinden basamaklı çıkıyordu. Şimdi fotoğraftan önce aynı an 8 kez çizilir (`ISIN`).
- **Düzeltildi:** yansımada tek piksellik kan/su parıltısı soluk lekeye dönüşüyordu (baskın havuzu); örnek komşularının en koyusuyla sınırlı. Kan artık gri değil kırmızı.
- **Düzeltildi:** boss ölümü 2,4 sn olması gerekirken 1,5 sn oynuyordu (`u.def.boss` hiç dolmuyordu → `s.boss`). 9 boss ölümü tek tek çekildi (`ceset29.mjs TUR=<boss> B3=1`): önce diz, sonra yıkılış. Mantar Kral yatmaz, kendi şapkasının altına yığılır (`yig`).
- Düşük kalite (Q0) kasaba + d3 eskiyle yan yana: yeni sürüm daha net, silah okunuyor.
- Kalan küçük kusur: Gorvan ve Savaş Ağası yüzüstü yatınca silahları zemine gömülüyor.

## Denetim ajanı (29.0.0, 16 bot, 180 sn): UYARI, paketi durduran hata yok
- Tek sefer 679 ms sunucu adımı; 5 ek turda tekrarlanmadı, neden doğrulanmadı. 100 ms üstü adım artık bölgesiyle günlüğe yazılıyor (`UZUN ADIM`, `server/denetci.js`).
- Simyacı boss dövüşünde zayıf: 4 bossta 22/64 kazanma (v28'de 31/64; botla, sıradan eşya). Neden: takımında hiç savunma yoktu. v29.1'de köpük kabukla çözüldü (62/80, altta).
- Tek hedefte sınıf farkı 1,45 → 1,63 (Büyücü en zayıf 191k, Okçu en iyi 311k); sürüde 1,51 → 1,24.
- Denetçi boss dövüşünü eksik sayıyor (`dnT` yalnız boss ölünce sıfırlanır); oyunu etkilemez.

## v29.1 sınıf dengesi: eşya × beceri uyumu
İstek: "bütün klaslar, item ve skill kombinasyonuna göre dengeli olacak / kullanıcı faktörü önemli olacak".
- **Uyum kuralı** (`D.UYUM`, `D.uyum`, `computeStats → s.uy`, `sim.js skillMul`): bir beceriye bağlı takılı her FARKLI efsanevi eşya o beceriyi güçlendirir (taban +%30/55/75/90, sınıfa göre `UY_BAL` ile çarpılır). Aynı efsanenin ikincisi sayılmaz. Kartlarda ◆◆◇◇ satırıyla görünür (eşya, beceri, karakter).
- **Hata düzeltildi:** `kit28x.js hit`: usta gücü düşmanı öldürünce `m.k28` boşalıyor, sunucu adımı hata veriyordu.
- **Ölçüm düzeltildi:** önceki "uyumlu eşya ≈1,0 kat" sonucu yanlıştı; `balance.mjs` 8 eşyalık listeyi `opt.leg` adıyla tek efsane sanıyordu (şimdi `opt.legs`).
- "3 mermi" efsaneleri tek başına 2,25 kat veriyordu → mermi başına %55. `bekle` yarım saniyede bir (havuz 2,8 kat veriyordu). Avcı Dönen Oklar 3 → 6 düşman; Keşiş Bin Avuç ölen düşmanın kalan noktalarını da geçirir.
- **Simyacı:** Dondurucu Köpük 4,5 sn kabuk olur (hasar −%45).
- Ayar: `tools/gt/uyum_tune.mjs` (`ANA=` ile beceri değişimi eski değerin 0,65–1,75 katıyla sınırlı), `LONE_BAL` (yalnız hedef çarpanı sınıfa göre), `early28.mjs`.

Sınıflar arası en iyi/en zayıf oranı (başka 6 eşya tohumuyla, `SEC=`, son hâl; ölçüm oynaması ±%10):

| | önce | sonra |
|---|---|---|
| takım, dağınık eşya, tek / sürü | 1,87 / 1,94 | 1,25 / 1,48 |
| takım, uyumlu eşya, tek / sürü | 1,81 / 4,70 | 1,43 / 2,25 |
| en iyi uyumlu kurulum, tek / sürü | – | 1,33 / 1,46 |

"Önce" sütunu uyum kuralı kapalıyken, 3 tohumla ölçüldü. Uyumlu eşyanın kazancı her sınıfta 1,4–3,4 kat. Boss düellosu (5 boss × 16 tohum, sıradan eşya, kaçan bot): 57–76/80.
Kalan: sürüde uyumlu takımda Nekromanser yüksek (2,27M), Avcı düşük (1,0M; Avcı'nın klasik dizilişi 2,16M). Uzak ve orta dövüşçüler bossta yakıncılardan 10–15 düello geride.
**Oynayış payı (dürüst kayıt):** izi biriktirip harcamak hasarı ortalama değiştirmiyor (0,85–1,12 kat). "Tam İz" kuralı (iz doluyken büyük beceri +%60) denendi: usta/acemi ortancası 1,03 kaldı, geri alındı. Neden: beceriler beklerken iz zaten doluyor. Oynayış farkı bugün kaçınmadan geliyor: 5 boss × 16 tohumda kaçan bot 733/880 (%83), durup vuran 634/880 (%72).

## v29.2 çevre: yaşanmış yüzey
- `client/yuzey29.js`: `yipran` (kenar aşınması `aB/aH` özniteliğinden, yerden yükselen kir, saçak akıntısı, yosun, yağmurda ıslanma), `islak` (zeminde ince film → çukurda su + damla halkası), `halka` (birikinti/gölcük), `ruzgar` (ot, çalı, ağaç). Ortak girdiler `YZ`; hava `atmo.updateAtmo` içinden gelir. Yeni doku yok.
- `client/koy29.js`: kiremit/saz sırası (`sira`), taş taş kuyu, ilan tahtası + yazılı kâğıt dokusu, tarikat taşı (eskiden dokusuz beyaz silindirdi).
- **Eski kusur:** Poly Haven modellerinin çoğu katalog dizilişi (3 köknar, 12 yosun yan yana tek dosya); oyun bütün sırayı tek bitki diye koyuyordu. `assets.propVar` parçaları ayırır, `phScatter` tek tek serper. Yeni serpme modeli eklerken parça sayısına bak.
- Köy fenerleri (`U.lamps`, aşama 2+) artık gerçek ışık kaynağı; cam ve fener de kesitte silinir.
- Denge düzeltmeleri: Eşitler Meydanı'nda uyum sayılmaz; köpük kabuk 9 sn'de bir; "takarsan +%X" yerinden çıkacak efsaneyi düşer (testleri kit28x.test.mjs).
- Film: `EVRE=3 KOY=0,1 YER=1,2 film.cjs koy29.mjs`; `ESKI=<eski game.js>` aynı sahneyi önceki derlemeyle çeker.

## 28.0.0 ile yan yana tarama (2026-12-24)
Aynı kadrajda 28.0.0 ve 29.2: 8 boss, 11 sınıf takımı, kasaba, köy, ova, mağara, d1-d7. Zindan haritaları iki sürümde aynı değil, oda oda değil bölge bölge kıyaslandı.
28'den kötü çıkıp baştan yapılanlar:
- donan düşman (beyaz kil gibiydi) → kendi dokusu buzun altında kalır (`kit28.frzM`)
- sıradan düşmanlar zemine karışıyordu → koyu gövde + kenar ışığı (`assets.grimify`), hareketli uzuvda daha dar geçmiş (`goruntu29` `an`)
- kapı perdesinin ortası gri (arkadaki sis biniyordu) → `arch.gateMat` derinlik yazar
- yerdeki kan/is izinin kenarı basamaklı → bükülmüş okuma + döndürülmüş gürültü (`izler29`)
- zindan toprağı krem yama → taşın ortalama parlaklığıyla sınırlı (`vK2`)
- Simyacı köpük kabuğunun beyaz halkası → gövdeye tutunan köpük (`kabuk` olayı)
İki sürümde de kötü olup baştan yapılanlar:
- yağ şişesinin krem patlaması → cam kırığı + siyah sıçrama (`sise28`)
- krem köpük örtüsü → tek tek patlayan kabarcıklar (`foamM`)
- ovada iki bölge zemininin karo kenarından kesilmesi → gürültülü, taş arasından başlayan geçiş (`sinirAgirlik`, `sinirMat`)
Rüzgâr: yalnız rüzgâr saati oynatılarak ölçüldü; bitkiler dışında hiçbir şey kıpırdamıyor.
