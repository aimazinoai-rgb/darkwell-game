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
Açık işler: minotor yürüyüş hızı ölçülmedi (client/adim28.js'de b29_ kaydı yok), şövalye mühür halkaları yüzleri örtüyor, kalan zayıf modeller (golemler, gravetroll, dragonling, kurt, zombi).
