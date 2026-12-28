> Not: aşağıdaki `/tmp/.../scratchpad/...` yolları eski oturumundur, artık yok. Kanıt görüntülerinden saklananlar: `docs/img/arastirma/`; betikler `tools/arastirma/`, `.claude/skills/baba-blender/scripts/`.

UYARI: öneri sınaması bitti. Dört rapor ve ASAMALAR_V31 tamamen okundu; kod `scratchpad/paket31` üzerinde doğrulandı. "Çalıştırdım" yazan satırları `scratchpad/denet_ar/s.mjs` ile sunucu kodunu çalıştırarak ölçtüm. Proje dosyası değişmedi. Telefonda ve tarayıcıda hiçbir şey ölçülmedi. Sınır yüzünden 15 öneriye daralttım.

**Raporlarda olmayan, en önemli bulgu.** Zindan, içinde oyuncu yokken dolduruluyor: `getZone` (`sim.js:27-41`) canavarları koyuyor, oyuncu bölgeye ancak sonra ekleniyor (`:1637`). `spawnMon`daki kişi başı +%45 can (`:115-116`) bu yüzden ilk canavarlara ve bossa hiç işlemiyor. Çalıştırdım: Sv 40 Kemik Kraliçe 1 kişide de 4 kişide de 625.068 can; dört kişi içerideyken doğan aynı boss 1.468.909. Azgarath da aynı (995.005 / 2.338.263). Kalabalık partide zindan bossu tek kişilik canla dövüşüyor. Mahzen'i (d1) ayrıca çalıştırmadım.

| Öneri | Hüküm | Kanıt | Risk | İş |
|---|---|---|---|---|
| 1. Açılış anlatımı onarımı | SAĞLAM (ölçtüm) | `vo/p3y6g9.ogg` 45,6 sn; 24. sn'den sonra aynı ses ~0,41 sn'de bir dönüyor (benzerlik .55–.88; ilk 16 sn'de en çok .29) | Yok; yeni ses kulak onayı ister | küçük |
| 2. Sofraya Oturan (canı kişiye göre ayarla, XP, görev) | ŞARTLI; eksik rapordakinden büyük | `sim.js:115,867,1635,1852`; düşen üye 0 XP, ayaktaki 102 (çalıştırdım) | "En ucuz düzeltme" değil: 4 kişide boss canı 2,35 kat olur. Çarpan yeniden ölçülmeli, dövüş sürerken can sıçramamalı | küçük kod, orta denge |
| 3. ws 8.23.4 | SAĞLAM | kurulu 8.23.1, npm'de 8.23.4; yalnız `server/node.js:9,91` | Çok düşük; APK'yı etkilemez. Açıkların bizi tuttuğu doğrulanmadı | küçük |
| 4. Adım sesi | SAĞLAM, kanıtın bir parçası yanlış | 330 ms zamanlayıcı `audio.js:126`; yalnız kendi kahramanın yürüyüşünden çağrılıyor (`main.js:827`); basış anı `hareket29.js`te var | CC-BY 3.0 atıf satırı; ayak kilidi kapalıyken yedek zamanlayıcı gerekir | küçük-orta |
| 5. Altı yönlü patlama ve duman | ŞARTLI, görsel kazanç gerçek | karşılaştırma karesine baktım; patlama şeridinin %14,9'u dolu, son kare boş, dumanın alt kenarı .49–.86 alfayla kesik | saydam sıralama, ışık yönü, 15 dosyadaki çağrı, KTX2'de alfa kaybı | orta-büyük |
| 6. Portre saçında A2C | SAĞLAM, kazanç ölçülü | `portre31.js:5` 4 örnekli; kareye baktım, uçlar yumuşuyor | `alphaTest=0`da derinlik ve arka plan sızması. Yalnız portreyi düzeltir, oyun kamerasını değil | küçük |
| 7. 100STYLE yürüyüşleri | SAĞLAM (ajan ölçtü, ben yinelemedim) | tek ölüm klibi `assets.js:190`; yaralı yürüyüş yok | ayak kayması; CC BY 4.0 atıf | orta |
| 8. CMU klipleri | ŞARTLI | asıl lisans sayfası okunamadı | Emre Bey kararı | orta |
| 9. Ağız çizelgesi + Gorvan çenesi | ŞARTLI | `d.konus` beslenmiyor (`yuz31.js:63`) | Düşük getiri: Gorvan'da çene yok, kahraman sessiz. Harf zamanlaması sınanmadı | orta |
| 10. Güneş ve fener gölgesini sırayla çizmek | ŞARTLI | `main.js:786-787` (rapordaki 778 kaymış); q=1'de güneş gölgesi zaten kapalı `world.js:465` | Yalnız q≥2 ve fenerli bölge; ısınma çizimi | küçük |
| 11. Kırpılanın matrisini durdurmak | ŞARTLI | `cull.js`te yalnız `visible` değişiyor | Kazanç sunucu işlemcisinde ~0,5 ms; kırılan ve eriyen nesne yerinde kalabilir | küçük |
| 12. Genel zindanda kırılan mobilya | SAĞLAM, zaten planlı | `breakNear` yalnız `urn` (`sim.js:57`); süsler `mapgen.js:208`; Aşama 5(c) | Raporun dediği "kural değişikliği"nden fazlası: karo 6 açılmalı, istemci karosu ve sonradan giren oyuncu eşitlenmeli. Mahzen'deki `smashTable` + `opened` yolu genellenmeli | orta |
| 13. Karo ışık haritası | ŞARTLI | 2/4/6/8 ışık `world.js:466`, yarım saniyede bir seçim `:627` | Bütün duvar malzemesine yama (`triFail`: beyaz duvar), duvardan sızma; kanıtı yalnız README | orta-büyük |
| 14. Sönmeyen Kor (düşeni kaldırma) | SAĞLAM, zaten planlı | kaldırma kodu yok; Aşama 6.3 "Adını söyle" aynı iş | boss dengesi, PvP, ölüm sayacı. İki tasarım birleşmeli | orta |
| 15. Külün İzi | ŞARTLI | `sim.js:701` altının %8'i, `:1509` başa dönüş | öldüren sürüye geri çekip ölüm döngüsü kurabilir; altın geri gelince ceza kalmaz | küçük-orta |

**Piyasa raporunun 5 hata iddiası**
1. Oyun kolu yok: DOĞRU (`client`, `android`, `tools/win` aramasında sonuç yok).
2. Ölüm başa atıyor ve %8 altın alıyor: DOĞRU.
3. "Canavar oyuncuyla büyüyor": ABARTILI. `zoneAdapt` seviye kilitli bölgede hep 1 döndürüyor (`sim.js:108`), yani zindanda hiç çalışmıyor (çalıştırdım: çarpan 1 ile 5 aynı canı verdi). Yalnız kilitsiz bölgede ve sonradan doğan canavarda işler; bossta karekökü alınır.
4. Tek vuruş sınırı yalnız bossta: DOĞRU. `:676` baskı çarpanını sınırlıyor, vuruşun kendisini değil. Eşyasız kahramanda elit düz vuruşu Sv 40–60'ta canın %80–100'ünü aldı (Sv 10'da %19–41). Bu üst sınırdır, eşyalı oyuncuda ölçülmedi.
5. Birlikte oyun ayarı yarım: DOĞRU, gerçekte daha kötü (yukarıdaki bulgu).

**CC0 patlama seti:** beyan CC0 ve tutarlı.
- CREDITS satırı "This repository | CC0"; `tools/build_flipbooks.py` başlığı "Original, CC0" diyor ve seti işlemsel hacimden üretiyor.
- İndirilen ölçüler betikle uyuşuyor: 6×448 = 2688; 2048×1536 = 48 kare × 256.
- Depo kökünde LICENSE yok (LICENSE, .md, .txt: 404). Beyan yalnız bu iki dosyada; commit numarasıyla kayda geçirilmeli. Atıf zorunlu değil.
- Betik renk kanallarının sRGB kodlu olduğunu söylüyor; paketleyici bunu bilmeli.

**Çürük ya da abartılı**
- "48 MB yerine 9–10 MB": bellek hesabı doğru (45,6 MiB), ama tarif `alev` ve `buzsis`i tutuyor. Gerçek sonuç yaklaşık 24 MB.
- "Tek adım havuzu, 10 dosya": `snd`de 10, `snd2`de 210 adım kaydı var. Eksik olan çeşit değil, zemin ayrımı ve zamanlama. Önce eldeki kayıtlar ayıklanmalı.
- Patlama karşılaştırması oyun içinden değil; alt sıra oyundaki v31 ısı rampasından geçmemiş görünüyor. Fark karede olduğundan küçük olabilir.

**Çelişen ya da aynı dosyaya dokunanlar**
- 2, 14 ve 15: üçü de `sim.js` ölüm, dirilme ve bölge girişi; tek elden ve sırayla.
- 14 ile 15 birbirini zayıflatır: arkadaş kaldırınca iz gereksiz kalır.
- 5 ile 13: ikisi de en yakın ışık seçimine dayanıyor; ortak ışık listesi gerekir.
- 10 ile 11: `main.js` döngüsü ve gölge ısınması; ayrı ayrı ölçülmeli.
- 6 ile Aşama 2.0 yüz işi aynı dosyalarda.

**Önce yapılması gereken 3 şey**
1. Açılış anlatımını onar; üretim betiğine harf/sn denetimi ekle.
2. Parti canını düzelt. Emre Bey'e seçmeli sorulmalı, çünkü zindan birlikte oynayana belirgin zorlaşır. Ardından 1/2/4 kişiyle boss süresi ölçülmeli.
3. ws güncellemesi ve adım sesini ayağa bağlama. Görselde ilk iş 5, ancak tek patlama oyun içinde yan yana çekilip onaylandıktan sonra.

**Sınanmadı:** SGSR, saklanan gölge, ısınma bütçesi, kare ölçüm kapısı, üç oyunculu denge, ten ve göz, bakış, Sketchfab/Objaverse modelleri ve lisansları, VoxCPM2, müzik ve canavar sesleri, kol desteğinin çözüm yolu, Masal Ağırlaşıyor, Ev Defteri, Bir Varmış Bir Yokmuş, Steam sayıları, skill ve eklenti incelemeleri. Poco'nun varsayılan kalite düzeyini de doğrulamadım; öneri 10'un değeri buna bağlı.

**Araştır'a devredilecek konu:** yok.