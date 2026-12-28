> Not: aşağıdaki `/tmp/.../scratchpad/...` yolları eski oturumundur, artık yok. Kanıt görüntülerinden saklananlar: `docs/img/arastirma/`; betikler `tools/arastirma/`, `.claude/skills/baba-blender/scripts/`.

# BİZİM OYUN: aynı ölçütle iç döküm (YARIM; ölçüm müdür emriyle durduruldu)
Kod: paket31, b8ed30f, 31.0.2. Kök `P` = scratchpad/paket31, betik ve kareler `B` = scratchpad/kiyas32/biz.
**Okurken bil:** puanlar benim yargım ve geçici. Botlar uyarıdan kaçmaz, çevreyi bilmez; ölüm ve tempo sayıları insan oyuncu değildir. Kareler yazılımsal çizicide, Optimum, 915x412, 1x piksel; tırtık gerçek telefonda daha az olabilir. Karedeki "FPS 40" sahte saatten gelir, ölçüm DEĞİL. Ses dinlenmedi. Hiçbir şey gerçek telefonda ya da PC'de denenmedi.

## 14 başlık
**1 İlk 10 dakika: 5/10.** Bot doğrudan ovaya konunca (tohum 11, `B/ilk10.txt`):
| Sınıf | ilk öldürme | ilk eşya | ilk efsane | 10 dk sonunda | öldürme | ölüm |
|---|---|---|---|---|---|---|
| Büyücü | 6,7 sn | 11 sn | 293 sn | Sv 18 | 2008 | 9 |
| Barbar | 2,2 sn | 11,8 sn | 58 sn | Sv 17 | 1327 | 21 |
| Avcı | 1,9 sn | 25,7 sn | 509 sn | Sv 10 | 704 | 6 |
- İki takım becerisi baştan açık; ötekiler Sv 3, 3, 8 (`B/kasaba.mjs`). Gerçek oyuncu kasabada başlar: 11 NPC, 6-17 m uzakta. Kasabadan ovaya geçiş süresi ölçülmedi.
- Büyücüye 10 dakikada **225 yazılı ileti** (2,7 sn'de bir): 60'ı KATLİAM, çoğu rün, mücevher, taş. 11. sn'de aynı anda seviye, KATLİAM, görev bitti, mücevher; 21. sn'de rün.
- İlk boss: ÖLÇÜLEMEDİ (yol bulan bot 2. katta takıldı). Yalnız 1. kat → 2. kat görüldü: Büyücü 73 sn, Barbar 47 sn. Keşiş botu Sv 2'de 1. katta 25 kez öldü.
- Öğretme biçimi ve ilk oyuncu filmi: sonuç görülmedi.

**2 Vuruş hissi: 6/10 (yalnız durağan kare).** Karede hasar sayısı, BLOK, kan, buz, ateş okunuyor (`B/savas_p.jpg`). Avcıda ok ve isabet çok ince, vuruş zayıf (`B/avci_p.jpg`). Donma, sarsıntı, iptal: bakılmadı.

**3 Düşman ve sürü: 6/10.** 45 sıradan tür, veri alanlarına göre 19 davranış imzası (`B/rol.mjs`, shared/data.js MONSTERS).
- 10 tür aynı düz yakıncı: Çürük Ölü, Zincirli İblis, Kül Haydudu, Kara Şövalye, Vahşi Tiran, Orman Devi, Buz Ayısı, Ayaz İblisi, Taş Golem, Leş Böceği. 7 tür daha "yakın + imza"; imzaların birbirinden farkına bakılmadı.
- Modeller çoğunlukla ayrı (client/assets.js:151 MON_DEF). İskelet rahip modeli 5, iskelet 2, iblis 2 yerde ortak.
- Sürü rolü var: öncü, kanat, kuşatma, geri hat (server/ai.js:37); seçkin lider sürüyü coşturur (server/sim.js:397). Trol fıçı fırlatır, leş yiyici ceset yer (server/wits.js:1-6).
- Okunurluk zayıf: Avcı karesinde gri düşman gri taşta kayboluyor.

**4 Boss: 7/10.** `B/duel.txt` (sınıf başına 4 deneme), `B/bossmoves.mjs`, `B/tele2.mjs`:
| Boss | ayrı hamle | sıra | kaçan / duran kazanma | dövüş |
|---|---|---|---|---|
| Gorvan | 8 | seçerek | %100 / %61 | 52 sn |
| Mantar Kral | 6 | sabit | %100 / %98 | 55 sn |
| Ysolde | 5 + "hepsi" | sabit | %84 / %70 | 50 sn |
| Hrimvald | 5 | sabit | %98 / %84 | 67 sn |
| Azgarath | 6 | sabit | %86 / %43 | 71 sn |
| Vorthax | 6 | sabit | %89 / %73 | 81 sn |
| Moragh | sayılmadı | üçte bir taç, gerisi rastgele (moragh.js:45) | %91 / %86 | 89 sn |
| Savaş Lordu | 7 | sabit | ölçülmedi | ölçülmedi |
| Malgor | 4 | sabit | ölçülmedi | ölçülmedi |
- **9 bossun 7'si evre içinde sabit diziyi döndürüyor** (`L[F.i % L.length]`; mantar, ysolde, hrimvald, azgarath, vorthax, warlord, malgor .js).
- Uyarılar okunur: çoğu 0,9-2,8 sn; en kısa çizgi uyarısı 0,45 sn. Üç evre var, hamlelerin sahada izi ve cevabı var.
- **Ölçülen hata:** zindan bossunun canı parti sayısıyla artmıyor. Ysolde 1 kişide de 4 kişide de 625.068. Çarpan kodda var (sim.js:115-116), ama canavar oyuncu bölgeye eklenmeden doğuyor (sim.js:27-41, denetle raporu).
- Mantar Kral ders vermiyor: hiç kaçmayan %98 kazanıyor. Ölüm anı: bakılmadı.

**5 Beceri ve yapı: 6/10.** Sınıf başına ağaçta 48-50 beceri (33-39 aktif, 11-15 pasif; `B/sec.mjs`).
- Oynayış değiştiren yol çok dengesiz: Büyücü 38 beceride 89; Barbar, Nekromant, Druid 15; Keşiş, Fırtına 8; Avcı, Veba, Haçlı, Kan Şövalyesi, Simyacı yalnız 5.
- Kader Yolu: 45 seçenekten kabaca 21'i davranış, 24'ü sayı (kelimeye göre ayrıldı, elle okunmadı).

**6 Eşya ve ödül: 5/10.** 10 dakikada Büyücü 320 eşya düşürdü, 48 kuşandı; Barbar 214/34; Avcı 105/24. Yaklaşık %77-85'i kullanılmıyor. Botun kuralı "nadirlik x seviye"; insan daha az değiştirir.
- 1207 efsane kaydı: 1129 sınıf becerisine bağlı, 55 usta, 23 genel. Beceriye bağlıların 55'i takım becerisine, 1129'u takım dışına. Çubuk bilgisi verilince efsanelerin %77-80'i çubuğa uyuyor; verilmezse yalnız %3-5 (`B/leg.mjs`). Hangi ganimet yolunun çubuğu verdiği doğrulanmadı.
- 1129 beceri efsanesi 19 kalıptan türüyor. Özelliklerin yaklaşık %16'sı beceri izini değiştirir, gerisi düz sayı (`B/uy.mjs`, 20.000 eşya). Okunan 4 setin ödülleri hep sayı.
- Zanaat ekranı ve derinliği: bakılmadı.

**7 Zindan ve dünya: 5/10.** (`B/zin.mjs`)
- Elle kurulan tek zindan Çürük Mahzen (server/mahzen.js; 7, 6, 3 oda). Ötekiler rastgele dikdörtgen oda (mapgen.js:138-149).
- Donmuş Mağaralar: 8-10 oda, hepsi 16x16, sonda 28x28. Bataklığın ilk katı aynı kalıp.
- Katakomb 17-18 küçük oda, 126-175 düşman; Cehennem Kapısı 4-7 büyük oda, 36-56 düşman: aralarında gerçek his farkı beklenir.
- Kat başına 1 sahne, 0-2 türbe. Haritada işaretsiz 4 gizli mağara (mapgen.js:97). d6, d7, dönüş yolu: bakılmadı.

**8 Görsel yön: 6/10.** İyi: mahzende sıcak ocak ve soğuk taş ayrımı, tehlike halkaları, Savaş Lordu silueti. Kötü: ovada kahraman küçük, renk kahverengi-gri, kaya kalabalığı; karda tekrar eden desen; Optimum'da bulanık ve tırtıklı kenar (`B/ova_p.jpg`, `B/boss_p.jpg`). Köy ve öteki zindan kareleri görülmedi.

**9 Ses ve müzik: puan yok.** Dinlenmedi. Seslendirme klasöründe 211 dosya. Takılan açılış anlatımı 31.0.1'de düzeltilmiş (docs/DURUM.md:7, :50); doğrulamadım.

**10 Arayüz (telefon): 5/10.** Dövüşte yaklaşık 20 öğe birden. Portre, can, kaynak ve tecrübe ekranın alt ortasında; **boss güneye geçince bunların arkasında kalıyor** (`B/boss_p.jpg`). Bölge kartı "yeni bölge" yazısının üstüne biniyor; görev oku beceri düğmesine çakışıyor (`B/ova_p.jpg`). Panel ve sekme sayısı kesin sayılmadı.

**11 Hikâye ve sahneleme: 5/10.** 13 sahne, 57 satır; 23 ana görev (7 boss, 6 öldürme, 3 yarık, 7 başka); 60 yan görev kaydı. Eski kıyas "ara sahne yok" diyor (docs/KIYAS_V28.md). 22 kahraman yüzü yapılmış, konuşurken çene hareketi açık iş (docs/DURUM.md:49). Sahne oyunda izlenmedi.

**12 Tempo ve gerilim: 5/10.** 12 m içinde düşman olan süre: Büyücü %80, Keşiş %99, Druid %100; en uzun düşmansız süre 30,8 / 1,9 / 1,7 sn (`B/tempo.mjs`, ova). Öldürmesiz en uzun ara çoğu sınıfta 9-23 sn. Ovada neredeyse nefes yok. Gerilim eğrisi kodu var (server/ugultu30.js), etkisi ölçülmedi. Zindan temposu ölçülmedi.

**13 Uzun vade: 5/10 (yalnız kodda).** Paragon, glif, adanmışlık, Kader, mühür, yarık, Gelgit, Şeytan Meydanı, klan, PvP, başarım, giriş serisi var. 10. ve 50. saat oynanmadı, ölçülmedi. Sv 60 Cehennem Kapısı'nda dakikada 29-68 öldürme; Avcı 0 (büyük olasılıkla bot takıldı).

**14 Teknik: 4/10.** Günlük 24'e göre PC'de ovaya giriş 58 sn, 54,8'i gölgelendirici; düzeltmenin Windows kazancı ölçülmedi (docs/DURUM.md:5). Varlıklar 2,5 GB. 16 botta sunucu adımı ort. 13,5, en uzun 57 ms (docs/DENETIM.md, 31.0.0). Telefon FPS'i 31 için bilinmiyor.

## Yarım duran sistemler
1. Beceri yolları: 5 sınıfta yalnız usta yolu. 2. Boss seçme aklı yalnız Gorvan'da tam. 3. Elle kurulu zindan yalnız Mahzen. 4. Parti can çarpanı bossa işlemiyor. 5. Set ödülleri sayı (kural hâli 4.4'te planlı, ASAMALAR_V31.md:61). 6. Yüzde konuşma ve bakış. 7. 28 element kombosu takım becerilerinde çalışmıyor (CLAUDE.md v28 notu; kodda bakmadım).

## En can yakan 12 yanlış
**Tasarım:** 1. İlk 10 dakikada 225 ileti ve ödül yağmuru; hiçbiri değerli kalmıyor. 2. Ovada nefes yok. 3. Sınıflar arası yol sayısı 5 ile 89. 4. 1207 efsane var, kalıp sayısı 19. 5. On düşman aynı davranıyor.
**Uygulama:** 6. Partide boss canı artmıyor. 7. Yedi boss ezberlenen sabit sırada. 8. Telefonda boss arayüzün arkasında kalıyor. 9. Mağara ve bataklık odaları tek ölçü.
**Süreç:** 10. Gerçek cihaz ve kulak sınaması yok; belgelerde "ölçülmedi" 17, "denenmedi" 8, "dinlenmedi" 8 kez geçiyor. 11. Aynı iş defalarca baştan: boss hamleleri v20, v25, v27, v28, v31; beceriler v18, v25, v27, v28; lav v10.7, v22.1, v28 (CLAUDE.md sürüm notları). 12. "Önce tek kusursuz bölüm" kuralı konduktan sonra onay kaydı görmeden 11 sınıf ve bütün bosslara yayıldı. Git geçmişi burada 23 Aralık'tan başlıyor (105 kayıt); öncesi yalnız notlardan.

## Gerçekten iyi olan 5 şey
1. Boss fikirleri özgün: çocuk mezarı, buz sütunu, sancak, günah mührü. 2. Uyarı süreleri okunur, kaçan ödüllenir. 3. Gorvan ve Mahzen bütünlüklü. 4. Düşmanın çevreyi kullanması ve sürü rolleri. 5. Büyücü'nün yol derinliği ve mahzenin ışığı.

## Bakılmadı ya da doğrulanmadı
Köy, zindan ve ilk oyuncu filmleri (başlatıldı, sonucu görülmedi) · ses · gerçek FPS · ilk boss süresi · Savaş Lordu ve Malgor düellosu · zanaat · panel sayısı · kasabadan çıkış süresi · ölüm sahnesi · üç vuruşluk zincir.

## Kaldığım yer ve sıradaki 5 adım
Kaldığım yer: Avcı, mahzen, ova ve Savaş Lordu kareleri incelendi; ilk oyuncu, köy ve zindan filmlerini bekliyordum.
1. `B/ilk`, `B/koy`, `B/zindan` klasörlerinde kare varsa bak; yoksa yeniden çek.
2. `B/boss1.mjs` botunun 2. katta neden takıldığını bul, ilk boss saniyesini ölç.
3. Ganimet çağrılarının hangisi çubuğu veriyor, server/sim.js'te doğrula.
4. Savaş Lordu ve Malgor için düello ölç; Moragh'ın hamlelerini say.
5. d4, poe2 ve indie raporları gelince 14 başlıkta karşılaştır, puanları o ölçüye göre yeniden tart.
