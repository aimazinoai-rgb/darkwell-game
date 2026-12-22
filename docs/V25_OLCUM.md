# v24 → v25 ölçümü (2026-12-22)

Ölçüt: Emre Bey'in "her açıdan 10 kat" şartı. Sayılabilen her başlık aynı yöntemle iki sürümde ölçüldü. 10 kata ulaşmayan başlık açıkça yazıldı.
v24 = c039363, v25 = bu sürüm. FPS yalnız gerçek telefonda ölçülebilir; buradaki makinede ekran kartı yok.

| Başlık | v24 | v25 | Kat | 10x? |
|---|---|---|---|---|
| Ölen canavarın cesedi / kopan parçası (6 ölüm) | 0 / 0 | 6 / 30 | 0'dan | evet |
| Ölüm sesi, savrulma, parçalanma, boss ölüm ağır çekimi | hiç çalışmıyordu | çalışıyor | 0'dan | evet |
| Köy / yerleşim | 0 | 6 (4 durumlu, yanabilen, kapısı, tüccarı var) | 0'dan | evet |
| Köy baskını | 0 | 3 dalgalı, kazanılır ya da köy yanar | 0'dan | evet |
| Köy ilan tahtası sözleşmesi | 0 | her gün 30 yeni (6 köy × 5, 5 tür) | 0'dan | evet |
| Hikâye sahnesi / kalıcı seçim | 0 / 0 | 13 / 7 sahnede 21 seçenek | 0'dan | evet |
| Tarayıcı işlemi belleği (kasaba → ova → zindan → kasaba turu sonu) | 2118 MB | 995 MB | 2,1 kat az | **hayır** |
| Oyunun ayırdığı doku belleği, aynı turun sonu | 987 MB | 542 MB | 1,8 kat az | **hayır** |
| Aynısı, turun en yüksek noktası (zindan) | 987 MB | 671 MB | 1,5 kat az | **hayır** |
| Yan görev | 6 | 18 | 3 | **hayır** |
| Yan görev türü | 2 | 7 | 3,5 | **hayır** |
| Yeni oyuncu, ilk 5 dk: toplu katliam (3 sn içinde 5+) | 4,5 | 57 | 12,7 | evet |
| Yeni oyuncu, ilk 5 dk: öldürme | 57 | 358 | 6,2 | **hayır** |
| Yeni oyuncu, ilk 5 dk: işe yarar eşya | 2,9 | 16,6 | 5,7 | **hayır** |
| Yeni oyuncu, ilk 5 dk: ölüm (bot hiç kaçınmaz) | 24 | 5,5 | 4,4 kat az | **hayır** |
| Ova, kare başına çizim / üçgen | 375 / 0,65 M | 288 / 0,38 M | 1,3 / 1,7 kat az | **hayır** |
| İlk zindan, çizim / üçgen | 166 / 0,64 M | 193 / 0,59 M | aynı düzey | **hayır** |
| Kasaba, çizim / üçgen | 512 / 0,74 M | 665 / 0,78 M | **1,3 kat daha ağır** (12 bina, gerçekçi insanlar) | **hayır** |
| Boss özel hamlesi (sunucu kodunda) | 25 | 32 | 1,3 (+ öğrenen, aldatan boss) | **hayır** |
| Çevredeki canavar, Sv50 ova (12 m, ortalama) | 11,9 | 15,0 | 1,3 | **hayır** |
| Dakikada öldürme, Sv50 ova | 174 | 192 | 1,1 | **hayır** |
| Efsanevi eşya gücü | 80 | 89 (+ 5 aşamalı silah uyanışı) | 1,1 | **hayır** |
| Ses dosyası | 484 | 485 (+ dövüşe göre çalan savaş davulu) | 1 | **hayır** |
| Sunucu adım süresi, 4 oyuncu, 230 canavar | 0,9–1,1 ms | 0,8–1,1 ms | 1 | **hayır** (zaten düşük) |
| Otomatik test | 63 | 76 | 1,2 | **hayır** |

## Önce / sonra
![v24 solda, v25 sağda](img/v24_v25.jpg)

Aynı karakter, aynı komutlar. Altta: 8 canavar öldürüldükten sonra v24'te yerde 0, v25'te 8 ceset var. v24 karesinde oyuncu ölmüş durumda, bu yüzden ekran kırmızı.

## Sonuç
**10 kat şartı her başlıkta sağlanmadı.** v24'te hiç olmayan ya da bozuk olan şeylerde sağlandı (köyler, baskın, sözleşme, sahneler, cesetler). Sayıca zaten dolu olan başlıklarda (efsaneviler, sesler, çevredeki canavar, çizim yükü) artış 1,1 ile 6 kat arasında, kasaba ise ağırlaştı. Görsel kalite sayıyla ölçülmedi; kararı ekran görüntüsü ve Emre Bey verir.

## Ölçülemeyenler
- Gerçek telefonda FPS (v25 henüz telefonda çalışmadı). 19 numaralı günlükteki (v25 öncesi) değerler: Poco 55–57, zayıf cihaz 20–26.

## Ölçüm yöntemi
- Bellek: aynı makine, yazılım çiziminde Chromium'un iki işleminin toplam RSS değeri; telefonda mutlak değerler farklı olur.
- Sürü ve öldürme: `test/farm.mjs`, 11 sınıf, 3 tohum, 60 sn.
- Ceset/parça: `tools/qa.cjs` "ölüm" adımı. v24 için aynı paket sırası `sim.js` çıktısından doğrulandı: ölen canavar, ölüm olayını taşıyan pakette artık yok; istemci onu olaydan önce siliyordu.
- Çizim/üçgen: iki sürümde aynı betik, aynı bölge girişi, 960×540, kalite Yüksek, kararlı kare (gölge ve ortam gölgesi geçişleri dahil). Zindan haritası her girişte farklıdır. Geliştirme sırasındaki ara değerler (3,3 M gibi) v24'ün değil, v25'in yarım hâlinindi; tablodan çıkarıldı.
- Yeni oyuncu: `test/pace.mjs 5`, 11 sınıfın ortalaması, 1. seviyeden ovada.
- Sunucu adımı: 1200 adım, 4 oyuncu, 40 ek canavar.

## Optimum ayarı (zayıf cihaz), 2026-12-22

Yöntem: dokunmatik benzetimli tarayıcı, kalite Optimum, 1120×630 (piksel oranı 1,25). "Eski" sütunu Emre Bey'in 19 numaralı günlüğündeki gerçek tablet kayıtlarıdır (20–26 FPS, çözünürlük x1.00). Gerçek cihazda FPS yeni sürümle henüz ölçülmedi.

| Yer | Eski çizim / üçgen | Yeni çizim / üçgen |
|---|---|---|
| Kasaba | 496 / 0,49 M | 238 / 0,29 M |
| Ova, dövüşsüz | — | 172 / 0,32 M (yosun birleştirmesinden önce) |
| Zindan / kat dövüşü | 383–610 / 0,86–1,43 M | — |
| Ova, ~33 canavarlı dövüş | — | 304 / 0,64 M (insan ve ganimet birleştirmesinden önce) |
| Ova, ~100 canavarlı dövüş | — | 467 / 1,07 M |

Görüntü değişmeden yapılanlar: insan modeli 8–12 çizimden 1'e (katmanlı doku), yosun/çalı/taş kümeleri tek ağ, zemin gürültüsü 11 hesap yerine 4 doku okuması, menzil dışı ateş ışığı atlanır, telefonda 32 bit HDR ara görüntü, üst üste binen eş patlamalar teke iner, efekt süresi gerçek zamana bağlı (kasınca birikmiyor), kolye zinciri tek çizim, darboğaz işlemciyse çözünürlük %76'nın altına inmez.

## Bellek turu, 2026-12-22

Yöntem: tarayıcının ekran kartı ayırma çağrıları tek tek sayıldı (doku), kasaba → ova → zindan → kasaba. Yazılım çiziminde ekran kartı işlemi sıkıştırılmış dokuyu açtığı için toplam RSS şişer; telefonda belirleyici olan doku satırıdır.

| Durak | v24 | v25 Yüksek | v25 Optimum |
|---|---|---|---|
| Kasaba, ilk giriş | 412 MB | 315 MB | 220 MB |
| Ova | 743 MB | 558 MB | 415 MB |
| Zindan | 987 MB | 671 MB | 463 MB |
| Kasabaya dönüş | 987 MB | 542 MB | ölçülmedi |

Bu turda bulunan ve düzeltilen hatalar:
- Her bölge değişiminde gölge haritası (32 MB) ve ortam ışığı hedefi (16 MB) bırakılmıyordu.
- Fener, büyüteç ve şarap şişesi modellerindeki cam malzeme motoru sahneyi ikinci kez çizmeye zorluyordu (Optimum'da ayrıca 55 MB çizim hedefi).
- Eski bölgelerin dokuları üç bölge boyunca tutuluyordu; artık yalnız bir önceki bölgeninki tutuluyor.
