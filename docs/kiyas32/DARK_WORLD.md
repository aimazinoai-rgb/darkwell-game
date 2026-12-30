# DARK WORLD (dark-world-play.pages.dev), 2026-12-30
Emre Bey: "Bunu inceleyin", "Oyunu 5 dk dene de gel", "Özellikle büyücü ya da sorcerer ol".

## Nasıl bakıldı
- Orta zorluk, Ashen (asalı ateş büyücüsü), seviye 1 → 4. Kasaba + ilk savaş alanı (Gallows Road), 1 seçkin düşman, 1 ölüm. Botla oynandı: yaklaşık 2,5 dk gerçek dövüş/yürüyüş, kalanında bot bir yıkıntıya takıldı.
- Makinede ekran kartı yok: çizim yalnız fotoğraf anında açıldı, düşük kalite. **FPS, akıcılık, vuruş hissi, ses ÖLÇÜLMEDİ.** İlk bölge dışındaki her şey oyunun kendi metninden (lang/en.json, 6554 satır), oynanarak görülmedi.
- Kod ve varlıkları alınmadı; "ALL RIGHTS RESERVED". Yalnız ustalık ölçüsü.

## Teknik (kaynaktan)
three r180, WebGL2, tek paket 3,9 MB js; açılışta 102 istek, ~62 MB. Tek kişilik; bulut kaydı var. Site kendini masaüstü tarayıcı oyunu diye tanıtıyor. Çizim kapalıyken 60 kare/sn: oyun hesabı hafif.

## Görülen güçlü yanlar
1. Beceri birleştirme: bir becerinin gövdesi + başka sınıftan bile olabilen ikinci becerinin ruhu = yeni beceri. 1. seviyede ekranı açık, sonuç önizlemesi canlı.
2. Her beceride 6 taş yuvası; beceri seviyesiyle açılır (4/10/22/40/65). Aynı ekranda önce/sonra sayısı.
3. Beceri kartında canlı küçük film: almadan önce ne yaptığı görülür.
4. Altın ok + metre + büyük haritada noktalı yol: hiçbir an "nereye gideceğim" denmiyor.
5. Gece/gündüz saati (üstte 15:00 …): gece canavar güçlü, deneyim +%25, nadirlik +%40. Risk seçimi.
6. Ölüm ekranı nedeni ve çareyi yazıyor ("hasarın çoğu fiziksel, zırhın %7'sini kesiyor, zırh ya da can al").
7. İlk bölgede üst üste küçük olay: ilk ödül avı, kaçan mezar soyguncusu, canavar defteri (öğrenilen zayıflık +%4 hasar), yeni toprak keşfi.
8. Arayüz tek dilde: siyah demir + kan kırmızısı, melek ve gargoyle küreler; bölgeye özel yağlıboya yükleme resmi.
9. Sahne kompozisyonu: darağacı, asılı iskelet, mangal; bölge kimliği tek karede okunuyor.

## Zayıf yanlar
- Kahraman küçük ve soluk, zeminle karışıyor; kalabalıkta patlama kahramanı ve düşmanı tamamen örtüyor (kare s1_42).
- Üstte 14+ simge ve 1. seviyede bütün sistemler açık: yeni oyuncuya ağır.
- Bir sıradan seçkin (Bonewalker 556 can) ~1 dakika sürdü (botla; insan daha hızlı olabilir).
- 5 dakikada çantaya 1 eşya düştü. 960x540'ta yazılar üst üste biniyor; telefon için tasarlanmamış.

## Bizdeki karşılık (kodda arandı)
| Konu | Bizde |
|---|---|
| Kaçan hazine düşmanı | Var (`server/sim.js:318`) |
| Öndeki duvarın saydamlaşması | Var (`client/world.js:21`, `:382`) |
| Ölüm nedeni ekranı | DURUM'a göre var; çare önerisi yazıp yazmadığı bakılmadı |
| Gece/gündüz döngüsü, canavar defteri, beceri birleştirme, yol oku | Aramada bulunamadı; `surec` kesinleştirsin |

## Bize uyarlanabilecek öneriler (BEKLEMEDE: Emre Bey, 30.12 "şimdilik beklesin"; üretime verilmez)
1. **Masal düğümü**: iki beceriyi bizim Tekerleme Sözleri ile bağlamak (birleştirme fikrinin bizdeki hali).
2. **Uyku vakti / gece masalı**: gece daha tehlikeli, ödül daha iyi; Üç Gecelik Masal (ASAMALAR 5.5) ile aynı sistem olsun.
3. **Beceri kartında canlı önizleme.**
4. **Yol gösteren iz** (ok değil, masaldaki ekmek kırıntısı) + kalan mesafe.
5. **Ölüm ekranına çare satırı.**
6. Yapma: 1. seviyede her sistemi açmak, kahramanı örten patlama, simge kalabalığı.

Kaldığım yer: boss, 2. bölge, yüksek seviye büyücü becerileri ve gerçek ekran kartında akıcılık görülmedi. Bizim Büyücü ile yan yana kare çekilmedi.
