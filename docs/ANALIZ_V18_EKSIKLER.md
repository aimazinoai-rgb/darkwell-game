# Benzer oyunlarla karşılaştırma — eksikler (2026-12-13, v18.2.0)

Karşılaştırılanlar: Diablo Immortal, Diablo 4, Grim Dawn, Path of Exile 2, Last Epoch, Torchlight: Infinite, MU Origin / MU Archangel.
Kodda doğrulama: server/sim.js, client/*.js, shared/*.js anahtar kelime taraması.

## Bizde VAR (rakiplerle aynı seviyede)
Hikâye + açık dünya, Paragon + glif (D4), Kanlı Gelgit (D4 Helltide), Kabus Mühürleri (D4), Şeytan Meydanı (MU Devil Square), kanat + evcil hayvan (MU), rünler/beceri değiştiriciler, efsanevi güçler, set eşyalar, takas, kasa, ganimet filtresi + otomatik toplama (DI), otomatik av, ödül avları (bounty), dünya boss olayı, raid (Kanlı Kuyu), 10 sınıf × ~40 beceri, iOS/Android/PC.

## EKSİK (öncelik sırasıyla)
| # | Özellik | Kimde var | Neden önemli | İş büyüklüğü |
|---|---|---|---|---|
| 1 | Klan/lonca (sohbet, kasa, klan seviyesi) | DI (150 kişi), MU | Arkadaş grubunu bağlar, ortak hedef | Orta |
| 2 | Günlük/haftalık görevler + giriş ödülü | DI, TLI, MU | Her gün oynama sebebi | Küçük |
| 3 | Başarımlar + unvanlar | D4, DI, PoE | Uzun vadeli hedef, keşif | Küçük |
| 4 | Sıralama tablosu (rift/kat, güç, öldürme) | DI, D4, PoE, LE | Arkadaşlar arası rekabet | Küçük |
| 5 | Zanaat: özellik yeniden döküm/ekleme (affix reroll, LE tarzı ilerleyen zanaat) | LE, PoE, D4 | Ganimete anlam, "neredeyse mükemmel" eşyayı tamamlama | Orta |
| 6 | PvP: düello + küçük arena (3v3) | DI Battleground, MU Origin 3 | Arkadaşlarla kapışma | Orta-büyük |
| 7 | Kale kuşatması / klan savaşı | MU Loren Siege, DI Shadow War | Klanların son hedefi (1'e bağlı) | Büyük |
| 8 | Kan Kalesi (zamanlı kapı koruma zindanı) | MU Blood Castle | MU hissi; Şeytan Meydanı'nın eşi | Orta |
| 9 | Gardırop/transmog (görünümü koru, özelliği değiştir) | D4, DI, PoE | Kozmetik motivasyon | Orta |
| 10 | Paralı asker/yoldaş (D2/GD tarzı kalıcı yardımcı) | D2R, GD (pet), TLI | Tek oyuncuda güç ve his | Orta |
| 11 | Sezon (sıfırdan başla + sezon ödülü) | D4, PoE, LE, TLI | Tekrar oynanabilirlik | Büyük |
| 12 | Gamepad desteği | D4, DI, LE | PC/TV'de rahat oyun | Küçük |

## Rakiplerin hatalarından ders (yapmayalım)
- D4: her sezon öğrenme eğrisini sıfırlamak, sezon başı hatalar, "çok kolay ve sıkıcı" ilerleme şikâyeti.
- PoE2: düşmanların çok geç ölmesi (yavaş temizleme) oyuncu kaybettirdi.
- TLI: otomatik savaşı bot önlemi için kaldırdı — bizim LAN oyununda otomatik av kalabilir.
