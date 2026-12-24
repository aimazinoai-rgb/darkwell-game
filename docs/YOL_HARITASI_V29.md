# Oturum analizi ve yol haritası (2026-12-23)
Kaynak: oturum kaydındaki tüm mesajlar (6–23 Aralık), `shared/data.js` sayımı, git geçmişi, `test/pace.mjs`. Hafızadan yazılan satır yok; ölçülmeyen "ölçülmedi" diye yazıldı.

## Ne tekrar etti, neden bitmedi
| Tekrar eden şikâyet | Kaç mesajda | Neden bitmedi | Kalıcı çözüm |
|---|---|---|---|
| Görseller zayıf, çizgi film gibi | 12 | v21–v25'te hazır model boyandı; temel aynı kaldı | kendi heykel hattımız (v29), sırası ekranda görünme süresine göre |
| Beceri/skill: aynı, ne olduğu belirsiz | 16 | önce sayı ve efekt eklendi, işlev v27–v28'de geldi | iz bırakan beceri takımları (v28) + eşya ve ağaçla bağ (aşağıda 6–7) |
| Eşya sıradan | 8 | 1207 efsane gücü var ama düz özellik 16 genel + 7 iz özelliği (v29) | — |
| Boss ve canavar birbirine benziyor | 7 | işleyiş v28'de ayrıldı; 5 boss ve 20'den çok tür hâlâ eski modelde | 4–5 |
| Takılma, kayma | 7 | masaüstünde ölçülüp telefonda ölçülmedi | 3: telefonun kendi kaydıyla ölçüm |

**Süreç hataları:** adet artışını gelişme saymak; görünmeyen işe öncelik vermek; okunmayan kaynağa "baktım" demek; bir işi yarım bırakıp yenisine geçmek. Kural: aşağıdaki sıra bozulmaz, bir madde kapısından geçmeden sonraki başlamaz.

## Altı ölçüt: bugünkü durum
| Ölçüt | Bizde (kanıt) | Eksik |
|---|---|---|
| Fizik motoru | uzuv yayları, savrulma, kırılan nesne (`client/phys.js`, `kirik28.js`); darbe ağırlığı cana oranlı, ceset arkadakini devirir (`sim.js` damageMon/killMon, `test/dovus29.test.mjs`) | — (v29: eklemli ceset `client/ceset29.js`, zemin izi `toprak29.js`; bosslar bilerek klip oynatır) |
| Görsel kalite | HDR görüntü hattı (`goruntu29.js`), 22 heykel model (`b29_*`), sınıf armalı pelerin (`pelerin29.js`) | telefonda FPS ölçülmedi; çevre parçalarının çoğu hazır tarama (Poly Haven), kendi heykelimiz değil |
| Oynanış dinamikleri | iri canavar ağır kaldırır, yönü kilitlenir, yana adım kurtarır, boşa savuran açık kalır; roller, çevre kullanımı | bekleyen canavarların aldatma hamlesi yok |
| Eşya | 1207 efsane, 5 takım, 55 usta efsanesi | — (v29: 7 iz özelliği `shared/iz29.js`, yönlü dökme) |
| Beceri ağacı | sınıf başına 48–50 düğüm, 5'li takımlar, biçim ve rünler | — (v29: tek puan geri alma ve 4 kayıtlı dizilim, `server/dizilim.js`) |
| Karakter gelişimi | Kader Yolu, 169 düğümlü Paragon, yoldaş bağı | — (dizilim Kader ve Paragon'u da taşır) |

## Yol haritası (sıra = oyuncunun ekranda görme ve hissetme süresi)
| # | İş | Bitti sayılması için |
|---|---|---|
| 1 | Dövüş ağırlığı — oyunda | dovus29 testi geçti; barbar, büyücü, veba ilerleyişi geri değil, avcı 3 tohumda eşit (Sv 9,0 / 9,3); kalan 7 sınıfın ortalaması Sv 7,4 → 9,1 (3 dk, tek tohum) |
| 2 | Kahraman (sürüyor): 11 sınıf arması, çelik/deri/kumaş ayrımı ve aşınmış kenar oyunda (`client/assets.js` DEGER/EDEG); pelerini delen sırt zırhı ve iri miğferler düzeldi; silah ayıklaması ve kukuleta bitti, 11 sınıfın silahına yan yana bakıldı | 11 sınıf aynı açıdan önce/sonra; geri olan girmez |
| 3 | Telefon: kalabalık dövüş açılışı, ekran sadeliği | masaüstünde kare süresi ölçümü; son söz telefon kaydında |
| 4 | Sürü modelleri: Kül Tazısı ve Kül (oyunda), Buz Ayısı, Kor Yiyen, Veba Sıçanı, Kan Şamanı, Tepegöz, Kor Adam, Goblin Şaman (oyunda). Kalan 13 eski model yakından bakıldı, yeterli bulundu | önce/sonra + yürüyüş ölçümü |
| 5 | (BİTTİ: beşi de oyunda) Gorvan, Ysolde, Hrimvald, Vorthax, Malgor: heykel + ağırlıklı animasyon | dövüşün içinden film |
| 6 | (BİTTİ) Eşya: beceri izlerine bağlı özellikler, demircide hedefli dökme | builds.mjs: sınıf başına en az 3 farklı güçlü kurulum |
| 7 | (BİTTİ) Ağaç ve gelişim: tek puan geri alma, kayıtlı dizilimler (beceri + eşya + paragon) | tek dokunuşla geçiş testi |
| 8 | (BİTTİ) Eklemli ceset: yere, duvara ve yamaca göre çöken gövde | aynı ölüm iki kez aynı görünmez; kare süresi artmaz |
| 9 | (BİTTİ) Ses dengesi: önemli ses öne çıkar, ıslak vuruş katmanı | kalabalıkta boss uyarısı duyulur |
| 10 | (BÖLGE GEZİSİ BİTTİ) Bütün bölgeleri gezerek son denetim, qa, 29.0.0 paketi | HATA yok, altı ölçüt raporu |

## Emre Bey'in 24 Aralık istekleri (sıranın başında)
| # | İş | Kanıt |
|---|---|---|
| A (BİTTİ) | Denetim ajanı: sunucunun içinden ölçen kayıt + "denetle" ajanı, "araştır" ajanına konu devreder | ajan gerçek sunucuda bir tur atıp rapor yazar |
| B (BİTTİ) | Büyü ve dövüş zemini/çevreyi değiştirir: yanık, buz, çatlak, zehir, kan; eşya/bitki de tepki verir | aynı kadrajda önce/sonra, kare süresi artmaz |
| C (BİTTİ; dört ayaklılar ve hayaletler hariç) | Koşu, yürüme, dönüş, durma hareketleri güzel görünür | 11 sınıf + canavar filmi, ayak kayması ölçümü |
