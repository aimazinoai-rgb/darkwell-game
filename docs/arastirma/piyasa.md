> Not: aşağıdaki `/tmp/.../scratchpad/...` yolları eski oturumundur, artık yok. Kanıt görüntülerinden saklananlar: `docs/img/arastirma/`; betikler `tools/arastirma/`, `.claude/skills/baba-blender/scripts/`.

# 4. KOL: PİYASA (2026-12-25)

**En önemli üç sonuç**
1. İlk 2 saatte bırakan oyuncu eşyadan ya da son oyundan değil, oyun kolu ve tuş düzeninden, arayüzden, vuruş hissinden ve takılmadan yakınıyor. Bizde oyun kolu desteği yok.
2. No Rest for the Wicked'da (NRFTW) en çok övülen konulardan biri birlikte oynamak: İngilizce yorumların %19'u anıyor, bunların %85'i övgü. Bizde düşen arkadaşı kaldırma yok.
3. Türkçe yorumlarda "Türkçe dil desteği" başlı başına bir konu: Path of Exile 2'de (PoE2) yorumların %20'si. Oyunumuzun baştan Türkçe olması gerçek bir üstünlük.

## Yöntem ve sınır
- İstenen Steam ucu (`appreviews?json=1`) artık veri vermiyor. Yenisi `api.steampowered.com`; bu oturumun ağ ayarında kapalı, zorlanmadı.
- Metinler, herkese açık `PerrySquared/SteamReviewsLive` veri setinden okundu (Hugging Face, 17 Aralık 2026'ya kadar). Lisansı "other": yalnız okundu, dağıtılamaz. Yazar tablosu açılmadı.
- Çekilen: 14 başlıkta yaklaşık 386 bin İngilizce, 11,7 bin Türkçe yorum. Sayıma giren: İngilizce son 12 ay (oyun başına en çok 6000, rastgele), Türkçe son 24 ay, en az 30 harf.
- Konu ve övgü/yergi, cümle düzeyinde anahtar sözcükle sayıldı. Yaklaşık 40 İngilizce ve 40 Türkçe cümleye gözle baktım; kabaca %80'i doğruydu. Türkçe sözlüğü sonra düzelttim, yeniden ölçmedim. 10 puandan küçük farka güvenmeyin.
- Diablo Immortal Steam'de yok, yorumu sayılamadı. Undecember'da son 12 ayda yalnız 138 yorum var, tabloya girmedi.

## Tablo 1. İngilizce: anma % : övgü % (duygu taşıyan yorum sayısı)
| Oyun (n, olumlu oy) | vuruş | eşya | beceri/yapı | son oyun | zorluk | performans | hikâye | arayüz | birlikte | para | tempo |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Diablo 4 (5357, %62) | 5:81 (189) | 14:69 (434) | 18:72 (516) | 20:60 (607) | 11:40 (301) | 11:11 (467) | 23:74 (820) | 3:58 (64) | 5:72 (141) | 20:32 (542) | 16:40 (623) |
| Path of Exile 2 (6000, %67) | 7:68 (295) | 15:63 (492) | 22:71 (705) | 16:54 (512) | 16:53 (562) | 14:12 (692) | 11:69 (353) | 4:46 (127) | 3:76 (104) | 7:39 (208) | 13:40 (482) |
| Last Epoch (1451, %55) | 6:66 (71) | 24:77 (239) | 33:76 (282) | 29:54 (229) | 14:52 (126) | 11:12 (130) | 15:57 (115) | 7:69 (58) | 4:66 (29) | 15:32 (97) | 14:29 (140) |
| Titan Quest 2 (1519, %67) | 14:63 (147) | 23:56 (222) | 33:65 (312) | 6:77 (31) | 15:57 (138) | 24:12 (283) | 35:84 (307) | 7:39 (57) | 4:60 (25) | 5:42 (40) | 18:21 (205) |
| Grim Dawn (3227, %89) | 6:73 (120) | 18:87 (372) | 31:90 (589) | 10:79 (132) | 13:59 (209) | 5:26 (113) | 20:87 (373) | 7:65 (110) | 5:78 (94) | 14:77 (169) | 10:46 (208) |
| No Rest for the Wicked (6000, %79) | 29:83 (1202) | 24:75 (872) | 15:70 (438) | 5:66 (127) | 28:72 (933) | 13:17 (593) | 22:90 (860) | 7:38 (192) | 19:85 (680) | 5:32 (139) | 14:49 (478) |
| Torchlight Infinite (1044, %47) | 5:64 (45) | 19:53 (101) | 17:70 (94) | 24:59 (141) | 10:48 (48) | 4:23 (30) | 10:50 (48) | 9:45 (51) | 4:50 (14) | 34:16 (263) | 12:39 (83) |
| Halls of Torment (832, %85) | 4:63 (19) | 14:86 (69) | 16:79 (78) | 14:78 (51) | 15:70 (61) | 10:10 (69) | 6:88 (25) | 2:40 (10) | az | 13:58 (48) | 21:58 (127) |
| Diablo 2 Resurrected (3266, %83) | 2:47 (36) | 15:82 (246) | 17:88 (278) | 5:70 (63) | 7:55 (94) | 5:21 (125) | 4:83 (53) | 14:86 (243) | 4:65 (46) | 10:29 (161) | 8:59 (153) |
| Hell Clock (567, %80) | 11:78 (41) | 28:77 (95) | 36:76 (119) | 18:66 (41) | 24:38 (64) | 9:22 (37) | 29:84 (102) | 4:50 (8) | az | 14:60 (25) | 25:38 (113) |

- Görsel ve atmosfer neredeyse her yerde övülüyor: NRFTW %97, TQ2 %93, Grim Dawn %88. Yalnız güzel görünmek ayrıştırmıyor.
- "Telefon" konusu Steam'de Steam Deck ya da "mobil oyun gibi" demektir. Gerçek telefon oyuncusunun görüşü değildir.
- Eklentiler: Grim Dawn "Fangs of Asterkarn" yalnız %72 olumlu; öne çıkan yergi, refleks isteyen dövüş ve bosslara kayması. Diablo 4 "Lord of Hatred" %72, yergisi para.

## Tablo 2. Türkçe: anma % : övgü % (duygu taşıyan yorum sayısı)
| Oyun (n, olumlu) | vuruş | eşya | beceri | performans | hikâye | birlikte | para | dil |
|---|---|---|---|---|---|---|---|---|
| Diablo 4 (688, %75) | 11:94 (47) | 10:58 (36) | 16:53 (47) | 6:14 (29) | 21:80 (86) | 6:80 (20) | 36:33 (107) | 4:65 (20) |
| PoE2 (2612, %61) | 6:83 (107) | 11:39 (114) | 13:56 (167) | 13:10 (252) | 5:46 (61) | 5:47 (45) | 12:40 (134) | 21:43 (211) |
| NRFTW (256, %84) | 26:91 (34) | 20:62 (21) | 11:64 (14) | 11:17 (18) | 14:59 (17) | 11:91 (11) | 11:75 (12) | 19:58 (12) |
| Last Epoch (182, %70) | 8:80 (10) | 15:65 (17) | 21:75 (20) | az | az | az | 14:31 (13) | 14:50 (12) |
| Titan Quest 2 (182, %88) | 15:78 (18) | 14:50 (16) | 22:55 (20) | 25:8 (26) | 31:64 (28) | az | 18:71 (14) | az |

- Grim Dawn'da 105, Torchlight Infinite'te 108 Türkçe yorum var; ayrıntı için az. PoE2 dışında Türkçe hücreler yalnız eğilimdir.
- Mağazanın bugünkü oranları (İngilizce / Türkçe): Diablo 4 74/84, PoE2 78/75, Last Epoch 80/75, TQ2 81/90, Grim Dawn 95/92, NRFTW 86/89, Torchlight Infinite 61/68, Halls of Torment 96/96.
- PoE2'de dilden söz eden 639 Türkçe yorumun %50'si olumlu, geneli %63. Kısa alıntı: "Türkçe dil desteği gelene kadar incelemem olumsuz olarak kalacak."

## Oranı düşüren olaylar
- **Last Epoch, Kasım–Aralık 2025: %18 olumlu.** En beğenilen yergi: "asla ücretli içerik olmayacak" sözü bozuldu.
- **NRFTW, Eylül 2026: %54.** "Bir haftan var, fiyat artacak" baskısı ve ertelenen sürüm. Birlikte oynama ayı (Ocak 2026) 4616 yorumla dönemin en kalabalık ayı, %80 olumlu.
- **Titan Quest 2: %85'ten (Ağustos 2025) %62–65'e (Mayıs–Ekim 2026), Kasım'da %80.** Yergi: az canavar, yavaş yürüme, sade beceri ağacı.
- **PoE2, Aralık 2026 (1.0): %77.** Yergi: yapılar belirli silah ve becerilere kilitleniyor.

## İlk dakikalar: bırakma verisi
Son 24 ay, 11 oyun, yalnız olumsuz İngilizce yorumlar. "Erken" = 2 saatten az oynayıp dönmeyen (n=3407). "Uzun" = 50 saat üstü (n=18.545).

| Yakınma | erken | uzun |
|---|---|---|
| oyun kolu, tuş, kontrol | %10,4 | %1,8 |
| arayüz | %4,3 | %1,3 |
| "mobil oyun gibi" | %3,7 | %0,5 |
| vuruş hissi | %5,7 | %3,1 |
| para | %14,0 | %5,7 |
| performans | %14,1 | %20,0 |
| eşya / son oyun | %3,3 / %0,9 | %10,3 / %13,2 |

- Bu Steam verisidir. Mobil ARPG'ye özgü, güvenilir bir "ilk 10 dakika" araştırması bulamadım.
- Yalnız arama özetinden, asıl rapor açılamadı: GameAnalytics 2026, 16.262 mobil oyunda ertesi gün geri dönme ortancası yaklaşık %22, en iyi %10'da yaklaşık %40. Ücretsiz mobil oyunlarda açılış öğretisi yaklaşık 7 dakika (CHI Play).

## Tarayıcı oyunları
- **last-stand** (MIT; kayıtta var, yeni bilgi): 4 kişilik çevrimiçi oyun. Can bitince düşüyorsun, arkadaşın 2 saniyede kaldırıyor, 25 saniye süre var. **Bu bizden iyi.** 3 kahraman ve 2 savaş alanıyla içerikte bizden çok küçük.
- Aynı proje WebGPU'ya geçişi ölçtü (PR #331, 77+ kayıt): WebGL yaklaşık 145 FPS, WebGPU 122; geri dönüşte açılış 1,7 sn daha yavaş. **WebGPU'ya geçmeyelim.** Belgeye göre `navigator.gpu` HTTPS ister; bizim `http://<telefon-ip>:7777` adresinde büyük olasılıkla hiç açılmaz (denenmedi).
- **ThreeNative** (MIT): 512 iskeletli karakter 1026 çizimden 4'e, kare 47'den 24 ms'ye (kendi ölçümleri, yalnız sayfası okundu).
- LAN'da çok oyunculu, WebGPU'lu Diablo benzeri açık bir proje bulamadım. fable-lite ve or3 yalnız arama özetinden görüldü.

## Bizde de olan 5 hata (paket31, v31.0.0; kod okundu, oyun oynanmadı)
1. **Oyun kolu yok.** `client/` içinde `getGamepads` hiç geçmiyor.
2. **Ölüm yürütüyor ve yalnız bırakıyor.** `server/sim.js:1509-1511` bölgenin başına atıyor, `:701` altının %8'ini alıyor. Arkadaşını kaldırma kodu yok. Grim Dawn'ın Türkçe yergisi: "öldüğünüz yere gitmek için 2 saat yürüyorsunuz". Telafi: `ptp` (`:1973`) arkadaşın yanına ışınlıyor.
3. **Canavar oyuncuyla büyüyor.** `shared/social18.js:54` can çarpanını 14'e kadar çıkarıyor, `sim.js:108-113` uyguluyor. Güçlenmenin bir kısmı geri alınıyor. Grim Dawn'ın olumsuz yorumlarının %2,6'sı bunu söylüyor. Kısmi telafi: ödül de artıyor, arayüzde "Güç ×" yazıyor.
4. **Tek vuruşta ölüm sınırı yalnız bosslarda.** `sim.js:677` bossu sınırlıyor; elit ve sıradan canavar için aynı sınırı bulamadım. Grim Dawn'ın olumsuz yorumlarının %8,5'i, PoE2'nin %3,8'i tek vuruştan yakınıyor. Bizde ne sıklıkta olduğu ölçülmedi. Ölüm nedeni kartı var (`:700`).
5. **Birlikte oyunun ayarı yarım.** Can çarpanı (kişi başı +%45) yalnız canavar doğarken hesaplanıyor (`sim.js:115-116`). `enterZone` (`:1635`) içinde yeniden hesap görmedim. Yan görev nesnesi yalnız dokunana sayılıyor (`:1852`); PoE2'de aynı yakınma var. Düşen üye o sırada ölen canavarın XP ve görev payını almıyor (`:867-868`).

**Yerilip bizde olmayanlar:** ücretli içerik, internet zorunluluğu, paralı puan sıfırlama (`:1831` ücretsiz), süzgeçsiz ganimet, paylaşılamayan ganimet (herkese ayrı düşüyor, `:892` ve `:1854`), dost ateşi (kodda görmedim).

## 7 özgün öneri (etki × iş büyüklüğü sırası)
1. **Sönmeyen Kor.** Can bitince kahraman 20 saniye kor halinde kalır. Arkadaşı başında 2 saniye durup üfleyerek kaldırır; tek oyuncuda yoldaşı dövüş başına bir kez yapar. Dosya: `sim.js` killPlayer/respawn, `companion.js`, `olum30.js`. Orta. **Kabul:** 2–4 botla düşenlerin en az yarısı kalkar; `bossduel.mjs`'de hiçbir boss %15'ten fazla kolaylaşmaz; PvP'de kapalı.
2. **Külün İzi.** Öldüğün yerde bir kül gölgen bekler, oraya soluk bir iz uzanır. Dokununca altının döner. Dosya: `sim.js:701,1509`, `nesne28.js`. Küçük. **Kabul:** ölümden dövüşe dönüş ortancası 25 saniyenin altında; ölüm döngüsü artmaz.
3. **Kol desteği.** Oyun kolu, ekranda düğme simgeleriyle. **Tuzak:** tarayıcılar bu özelliği HTTPS'e bağlıyor. Oyuncu APK'sında tuşları köprülemek, PC başlatıcısında `localhost` aracısı gerekir. Dosya: yeni `client/kol.js`, `android/client`, `tools/win/baslat.cjs`. Orta. **Kabul:** kahraman seçiminden ilk bossa kadar yalnız kolla; dokunmatik değişmez.
4. **Masal Ağırlaşıyor.** Gizli güç çarpanı oyuncunun seçimi olur: ocakta "hafif, ağır, kanlı" anlatım seçilir, ödülü baştan görünür. Sv 30 altı koruması kalır. Dosya: `social18.js:54`, `sim.js:108-113`, `ui.js`. Orta. **Kabul:** aynı anlatımda yeni efsane takınca öldürme süresi ölçülür biçimde kısalır; `pace.mjs` ve `balance.mjs` geçer.
5. **Ev Defteri.** Oturum sonunda Baba o geceyi bir sayfa masal olarak yazar: kim düştü, kim kaldırdı, hangi boss, en iyi eşya. Sonraki açılışta "nerede kalmıştık" diye özetler. Dosya: `denetci.js`/`sim.js` olayları, `lore20.js`, `ui.js`. Küçük–orta. **Kabul:** her cümle gerçek olaydan; 50 sayfada boş ya da yanlış ad yok; açılışta atlanabilir.
6. **Bir Varmış, Bir Yokmuş.** İki oyuncu aynı yerin iki yüzünü görür: biri gizli yolu ve bekçinin zayıf anını, öteki yalnız vurabileceği bedeni. Konuşmadan geçilmez; tek oyuncuda yoldaş gösterir. Dosya: `mahzen.js`, `companion.js`, `wits.js`. Büyük. **Kabul:** Çürük Mahzen'de tek oda; 2 kişi ve tek kişi botla tamamlanır; Emre Bey ikinci oyuncuyla onaylar. Dayanak yalnız arama özeti: karşılıklı bağımlılık iletişimi artırıyor (Emmerich ve Masuch).
7. **Sofraya Oturan.** Biri katılınca ya da çıkınca canavarların canı yüzdesi korunarak yeni sayıya ayarlanır; görev nesnesi yakındaki partiye sayılır; düşen üye payını alır. Dosya: `sim.js:115,867,1635,1852`. Küçük, en ucuz düzeltme. **Kabul:** 1→2→1 kişi testinde can oranı doğru; nesne iki oyuncuya da sayılır.

**Sıra önerim:** 7 ve 2 aynı gün, ardından 1. Bu üçü birlikte oynayışı en az işle güçlendirir.

## Doğrulanmayanlar
- Kendi oyunumuzda ilk 10 dakikayı, yükleme süresini, elit tek vuruşunu ve "Güç ×" etkisini ölçmedim.
- Diablo Immortal (yalnız arama özeti: dövüş övülüyor, para yeriliyor) ve Undecember için sayılı sonuç yok. 2026'da çıkan yeni ARPG'ler ayrıca taranmadı; tek ek, Hell Clock (2025).
- Ağ ayarında kapalı: api.steampowered.com, steamcommunity.com, partner.steamgames.com, mixed-news.com, vaporlens.app, nature.com, discourse.threejs.org, gamedevreports.substack.com, envisage-h2020.eu.

## Kaynaklar
- https://huggingface.co/datasets/PerrySquared/SteamReviewsLive
- https://store.steampowered.com/app/2344520 (öteki oyunlar: 2694490, 899770, 1154030, 219990, 1371980, 1974050, 1549250, 2218750, 2536520, 1782460, 3958690, 2699230)
- https://github.com/VictorZakharov/last-stand , https://github.com/VictorZakharov/last-stand/pull/331
- https://github.com/ThreeNativeHQ/threenative-engine
- Yalnız arama özeti: https://partner.steamgames.com/doc/webapi/IUserReviewsService , https://www.gameanalytics.com/reports/2026-mobile-pc-gaming-benchmarks , https://dl.acm.org/doi/pdf/10.1145/3116595.3116606 , https://www.envisage-h2020.eu/wp-content/uploads/2017/10/CHI-Play_petersen.pdf , https://developer.mozilla.org/docs/Web/API/Navigator/gpu , https://hacks.mozilla.org/2020/07/securing-gamepad-api/
- Ham veri ve betikler: `/tmp/claude-0/s/188944502606/scratchpad/piyasa/pazar/veri`, `/tmp/claude-0/s/188944502606/scratchpad/piyasa/pazar/kod`

## ARASTIRMA_KAYDI satırları
| Kaynak | Lisans | Sonuç |
|---|---|---|
| huggingface PerrySquared/SteamReviewsLive | other, yalnız okuma | 14 ARPG başlığı, ~386 bin İngilizce + 11,7 bin Türkçe yorum sayıldı; uzaktan SQLite okunur, 93 GB indirilmez |
| store.steampowered.com/appreviews | — | json ucu veri vermiyor; yenisi api.steampowered.com, ağda kapalı |
| Steam mağaza sayfaları (13 ARPG) | — | dil başına resmî oran alındı |
| last-stand README + PR #331 (ilk 100 bin harf) | MIT | düşeni kaldırma: bizde yok, öneri 1; WebGPU, WebGL'den yavaş |
| ThreeNativeHQ/threenative-engine (yalnız sayfası) | MIT | toplu iskelet çizimi fikri; kod okunmadı |
| GameAnalytics 2026, CHI Play, Emmerich ve Masuch, MDN | — | yalnız arama özeti |