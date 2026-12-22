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
| Bellekte tutulan doku verisi | 1272 MB | 101–142 MB | 9–12,6 kat az | sınırda |
| Yan görev | 6 | 18 | 3 | **hayır** |
| Yan görev türü | 2 | 7 | 3,5 | **hayır** |
| Zindan üçgeni (d2, aynı yer) | 3,28 M | 0,66 M | 5 kat az | **hayır** |
| Zindan çizim sayısı (d2) | 551 | 305 | 1,8 kat az | **hayır** |
| Ova üçgeni / çizimi | 3,30 M / 1136 | 1,38 M / 735 | 2,4 / 1,5 kat az | **hayır** |
| Kasaba çizimi (v25 geliştirilirken 954 → son) | 1025 | 717 | 1,4 kat az | **hayır** |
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
**10 kat şartı her başlıkta sağlanmadı.** v24'te hiç olmayan ya da bozuk olan şeylerde sağlandı (köyler, baskın, sözleşme, sahneler, cesetler). Sayıca zaten dolu olan başlıklarda (efsaneviler, sesler, çevredeki canavar, çizim yükü) artış 1,1 ile 5 kat arasında. Görsel kalite sayıyla ölçülmedi; kararı ekran görüntüsü ve Emre Bey verir.

## Ölçülemeyenler
- Gerçek telefonda FPS (v25 henüz telefonda çalışmadı). 19 numaralı günlükteki (v25 öncesi) değerler: Poco 55–57, zayıf cihaz 20–26.
- v24'ün toplam işlem belleği. v25 kasabada tarayıcı işlemi 934 MB, ekran kartı işlemi 1179 MB (yazılım çizimiyle).

## Ölçüm yöntemi
- Sürü ve öldürme: `test/farm.mjs`, 11 sınıf, 3 tohum, 60 sn.
- Ceset/parça: `tools/qa.cjs` "ölüm" adımı. v24 için aynı paket sırası `sim.js` çıktısından doğrulandı: ölen canavar, ölüm olayını taşıyan pakette artık yok; istemci onu olaydan önce siliyordu.
- Çizim/üçgen: aynı bölge ve kalite, `renderer.info`.
- Sunucu adımı: 1200 adım, 4 oyuncu, 40 ek canavar.
