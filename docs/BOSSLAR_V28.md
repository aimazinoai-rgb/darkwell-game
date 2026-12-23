# v28 boss dövüşleri — tasarım
Bugünkü durum: Gorvan'ın elle kurulmuş dövüşü var (server/gorvan.js); öteki 8 boss ortak hamle listesinden (BOSS_KIT) sırayla saldırıyor. Fark buradan geliyor.

**Kural (her boss):**
1. Dövüş bossun hikâyesini anlatır; hamleler onun günahından doğar.
2. Her hamle sahada görünen bir iz bırakır. Boss o izi sonra kullanır; oyuncu da o izi bossa karşı kullanabilir.
3. Her büyük hamlenin bir cevabı vardır; doğru cevap bossu açıkta bırakır (`open`: durur, fazla hasar alır).
4. Evre değişimi sahayı değiştirir, yalnız sayıları değil.
5. Ortak hamle (halka dalgası, can bağı, halı ateşi) bu dövüşlerde YOK.

| Boss | Sahadaki iz | Hamleler | Oyuncunun cevabı → açık kalma | Son evre |
|---|---|---|---|---|
| Mantar Kral (Gurur) | Yerden çıkan mantarlar, mantara dönen cesetler | Tohum serper · mantarı yer, iyileşir · kök dalgası · ölüleri mantar olarak kaldırır · spor nefesi | Olgun mantarı o yemeden vur: ağzında patlar | Saha sporla kaplanır, yalnız kesilen mantarların yeri temiz kalır |
| Kemik Kraliçe (Keder) | Üç çocuk mezarı | Ninni (yavaşlatır) · mezardan çocuk gölgesi çağırır · kemik kafes · ağıt halkası · gölgeyi kucaklar, kalkan alır | Gölgeyi öldürme, mezarına geri götür: kraliçe durup ağlar | Bütün mezarlar açılır, kraliçe çocuklarını aramaya başlar |
| Buz Kralı (Soğuk) | Buz sütunları, buz tutan zemin | Sütun diker · kapıyı kapatır (buz duvarı) · mızrak hücumu · donduran bakış · tipi | Bakıştan sütun arkasına saklan; hücumu sütuna çarptır | Saray çöker: sütunlar tek tek kırılır, saklanacak yer azalır |
| Azgarath (Öfke) | Yer yarıkları, zincir kazıkları | Yer yarar · zincirler · öfkeli hücum · lav fışkırması · kendini yaralar, hızlanır | Kazığa zincirlen, hücumda çek: yarığa düşer | Yarıklar birleşir, saha adalara bölünür |
| Vorthax (Kibir) | Yanan toprak, devrilen heykelleri | Alçak uçuş ateşi · kuyruk · heykelini diriltir · kanat rüzgârı · tapınma çağrısı | Heykelini devir: kibri kırılır, yere iner | Uçmayı bırakır, bütün sahayı dolanan nefes |
| Moragh (Taç) | Altı günah mührü | Her mühürle bir bekçinin hamlesini kullanır · kül ordusu · taç alevi · tahtına döner | Yanan mührü söndür: o hamleyi yitirir | Taç düşer; tacı kim alırsa öteki oyuncular onu korur |
| Malgor (Doymazlık) | Düşen canavarların ruhları | Ruh çeker · yuttuğu ruhun hamlesini kullanır · gölge kopya · kusma · ağız açar | Ruhu ondan önce topla: ağzına at, boğulur | Sahayı yutmaya başlar, güvenli alan daralır |
| Savaş Lordu (Sadakat) | Sancak, kalkan duvarı, askerler | Sancak diker · kalkan duvarı · mızrak yağmuru · düello çağrısı · düşen askerini kaldırır | Sancağı kır: askerler dağılır, tek kalır | Ordusu ölünce miğferini çıkarır, teke tek dövüşür |

**Durum (2026-12-23): 8 dövüşün hepsi yazıldı, test edildi, karelerle denetlendi.** Kapalı olan: gerçek telefonda FPS, oyuncuyla zorluk, sesin kulakla denetimi.

| Boss | Sunucu | İstemci | Olay | Film |
|---|---|---|---|---|
| Buz Kralı | server/hrimvald.js | client/king28.js | hv | tools/film/hrimvald28.mjs |
| Mantar Kral | server/mantar.js | client/mantar28.js | mk | mantar28.mjs |
| Kemik Kraliçe | server/ysolde.js | client/ysolde28.js | bq | ysolde28.mjs |
| Azgarath | server/azgarath.js | client/azgarath28.js | az | azgarath28.mjs |
| Vorthax | server/vorthax.js | client/vorthax28.js | vx | vorthax28.mjs |
| Moragh | server/moragh.js | client/moragh28.js | mg | moragh28.mjs |
| Savaş Lordu | server/warlord.js | client/warlord28.js | wl | warlord28.mjs |
| Malgor | server/malgor.js | client/malgor28.js | ml | malgor28.mjs |

- `KING28` (sim.js) boss türünü dövüşe bağlar; yalnız `z.bossRoom` olan kendi salonunda çalışır, başka yerde eski BOSS_KIT.
- Yardımcılar (mantar, cocuk, heykel, muhur, nobetci, sancak, kulruh) `plant: 1`; görünüşleri client/main.js `OWN28`.
- Hücumdan önceki hazırlık `m.stunT` ile yapılır; `F.act.w` 0 olmalı, yoksa hücum 1 sn geç başlar.
- `kill(q)` efektin süresini 1e9 yapar; fx.update bu durumda `upd` çağırmaz (yoksa "süre kadar parça üret" döngüsü belleği bitirir).
- Ham ShaderMaterial renkleri ekranda çok parlak çıkar: zemin için .01–.4 arası değer kullan.
