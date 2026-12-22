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
| Tarayıcı işlemi belleği (kasaba → ova → zindan → kasaba turu sonu) | 2118 MB | 1093 MB | 1,9 kat az | **hayır** |
| Oyunun ayırdığı doku belleği, aynı turun sonu | 987 MB | 451 MB | 2,2 kat az | **hayır** |
| Aynısı, turun en yüksek noktası | 987 MB | 639 MB (ova) | 1,5 kat az | **hayır** |
| Yan görev | 6 | 60 | 10 | evet |
| Yan görev türü | 2 | 11 | 5,5 | **hayır** |
| Yeni oyuncu, ilk 5 dk: toplu katliam (3 sn içinde 5+) | 4,5 | 135 | 30 | evet |
| Yeni oyuncu, ilk 5 dk: öldürme | 57 | 903 | 15,8 | evet |
| Yeni oyuncu, ilk 5 dk: işe yarar eşya | 2,9 | 30,1 | 10,4 | evet |
| Yeni oyuncu, ilk 5 dk: ölüm (bot hiç kaçınmaz) | 24 | 3,2 | 7,4 kat az | **hayır** (0 ölüm sıkıcı olur, orta zorluk hedefi) |
| Ova, kare başına çizim / üçgen | 375 / 0,65 M | 219 / 0,64 M | 1,7 / 1 kat az | **hayır** |
| İlk zindan, çizim / üçgen (harita her girişte değişir) | 166 / 0,64 M | 127–151 / 0,30–0,68 M | aynı düzey ile 2,1 kat az arası | **hayır** |
| Kasaba, çizim / üçgen | 512 / 0,74 M | 471 / 0,89 M | 1,1 az / 1,2 fazla | **hayır** |
| Boss özel hamlesi (sunucu kodunda) | 25 | 284 | 11,4 | evet |
| Çevredeki canavar, Sv50 ova (ortalama, 3 tohum × 11 sınıf) | 5,0 | 5,5 | 1,1 | **hayır** |
| Dakikada öldürme, Sv50 ova (aynı koşu) | 93 | 163 | 1,8 | **hayır** |
| Efsanevi eşya gücü | 80 | 1.020 | 12,8 | evet |
| Beceriye özel görsel | 50 | 311 (bütün aktif beceriler) | 6,2 | **hayır** (tamamı kapsandı, tavan) |
| Gerçek silah, kalkan, miğfer, zırh modeli | 0 | 122 | 0'dan | evet |
| Mezar, darağacı, heykel gibi çevre modeli | 0 | 44 | 0'dan | evet |
| Canavar türü | 35 | 53 | 1,5 | **hayır** |
| Ses dosyası (müzik dahil) | 522 | 5.533 | 10,6 | evet |
| Sunucu adım süresi, 4 oyuncu, 230 canavar | 0,9–1,1 ms | 0,8–1,1 ms | 1 | **hayır** (zaten düşük) |
| Otomatik test | 63 | 94 | 1,5 | **hayır** |

## Önce / sonra
![v24 solda, v25 sağda](img/v24_v25.jpg)

Aynı karakter, aynı komutlar. Altta: 8 canavar öldürüldükten sonra v24'te yerde 0, v25'te 8 ceset var. v24 karesinde oyuncu ölmüş durumda, bu yüzden ekran kırmızı.

## Sonuç
**10 kat şartı oyuncunun gördüğü başlıkların çoğunda sağlandı, her başlıkta değil.** Sağlanmayanlar üç gruptur:
- **Tavanı olanlar:** beceri görseli (hepsi kapsandı), ölüm sayısı (sıfırlamak oyunu sıkıcı yapar).
- **Görüntüyü bozmadan 10 kat düşmeyenler:** bellek, çizim, üçgen (1,1 ile 2,2 kat arası iyileşti).
- **Yapılabilir ama 10 kat olmayanlar:** canavar türü, yüksek seviyede sürü yoğunluğu, yan görev türü, test sayısı.

Yükleme (ekran kartsız test makinesi, v25 içi): perde arkasındaki boşa çizim kaldırılınca ova 63 → 33 sn, zindan 92 → 14 sn. v24 ile kıyas değildir.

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
| Ova, 24 canavarlı dövüş (son hal) | — | 151 / 0,46 M |
| Ova, ~33 canavarlı dövüş | — | 304 / 0,64 M (insan ve ganimet birleştirmesinden önce) |
| Ova, ~100 canavarlı dövüş | — | 467 / 1,07 M |

Görüntü değişmeden yapılanlar: insan modeli 8–12 çizimden 1'e (katmanlı doku), yosun/çalı/taş kümeleri tek ağ, zemin gürültüsü 11 hesap yerine 4 doku okuması, menzil dışı ateş ışığı atlanır, telefonda 32 bit HDR ara görüntü, üst üste binen eş patlamalar teke iner, efekt süresi gerçek zamana bağlı (kasınca birikmiyor), kolye zinciri tek çizim, darboğaz işlemciyse çözünürlük %76'nın altına inmez.

## Bellek turu, 2026-12-22

Yöntem: tarayıcının ekran kartı ayırma çağrıları tek tek sayıldı (doku), kasaba → ova → zindan → kasaba. Yazılım çiziminde ekran kartı işlemi sıkıştırılmış dokuyu açtığı için toplam RSS şişer; telefonda belirleyici olan doku satırıdır.

| Durak | v24 | v25 Yüksek | v25 Optimum |
|---|---|---|---|
| Kasaba, ilk giriş | 412 MB | 315 MB | 220 MB |
| Ova | 743 MB | 639 MB | 415 MB |
| Zindan | 987 MB | 594 MB | 463 MB |
| Kasabaya dönüş | 987 MB | 451 MB | ölçülmedi |

Bu turda bulunan ve düzeltilen hatalar:
- Her bölge değişiminde gölge haritası (32 MB) ve ortam ışığı hedefi (16 MB) bırakılmıyordu.
- Fener, büyüteç ve şarap şişesi modellerindeki cam malzeme motoru sahneyi ikinci kez çizmeye zorluyordu (Optimum'da ayrıca 55 MB çizim hedefi).
- Eski bölgelerin dokuları üç bölge boyunca tutuluyordu; artık yalnız bir önceki bölgeninki tutuluyor.
