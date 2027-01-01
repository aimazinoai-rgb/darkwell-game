# Baba Masalları — proje rehberi (Claude Code)

## Kullanıcı kuralları (istisnasız)
- **ÖZGÜNLÜK (Emre Bey, 2026-12-23):** "Videolar, linkler, repolar referans için verildi, oyunu onlara evir diye değil. Oyunumuzun orijinalliği ve öznelliği bozulmadan Diablo ve Grim Dawn seviyesine yetişmeli." → Referanstan yalnız ustalık ölçüsü alınır (ağırlık, okunurluk, ritim, temizlik); ad, görünüş, beceri, canavar, hikâye bizim masal dünyamızdan çıkar. Her fikir önce şu soruyu geçer: bizim oyunun neresini güçlendiriyor?
- **ALTI ÖLÇÜT (Emre Bey, 2026-12-23):** fizik motoru, görsel kalite, oynanış dinamikleri, eşya, beceri ağacı, karakter gelişimi Diablo 4'e yakın DÜZEYDE olmalı (kopya değil). Her sürüm raporunda bu altı başlık ayrı ayrı, koddan kanıtla değerlendirilir.
- **DÜRÜST KAYIT:** okunmayan depoya "baktım", kodda olmayana "oyunda var" yazılmaz; kayda hangi dosyanın okunduğu ve bizdeki karşılığı (dosya:satır) yazılır.
- **MOTTO: Çözüm yollarını bul ve yap — bu senin görevin.** Engelle karşılaşınca kullanıcıya iş bırakma; ücretsiz ve erişilebilir alternatifi kendin bul, uygula, doğrula. (Ayrıca: "Sınırlarını zorla".)
- **EK NOT (Emre Bey, 2026-12-22): OYUN ZEVKİ EN ÖNEMLİ KISIMDIR.** Her kararda önce "oynaması daha zevkli mi?" sorulur; sayı, ölçüm ve optimizasyon bundan sonra gelir. Teslimden önce vuruş hissi, tempo, ödül sıklığı ve zorluk ayrıca denetlenir.
- **10x NE DEMEK (Emre Bey, 2026-12-22): sayı çoğaltmak/azaltmak ya da zorluğu oynatmak DEĞİL. Optimizasyon, kalite, keyif, derinlik, hikâye, karakter/beceri ağacı, beceriler, eşyalar, çevre: her biri ayrı ayrı oyuncunun oynarken fark edeceği kadar iyileşecek. Denetim adetle değil, oyunun içinden bakılarak yapılır.**
- **SINIF DENGESİ (Emre Bey, 2026-12-22): sınıflar arası denge çok önemli, ama oyuncunun seçimleri paralelinde.** Eşit emek/eşya ile sınıflar yakın olmalı; beceri ağacı, Kader Yolu, efsane ve oynayış seçimleri ise gerçek ve hissedilir fark yaratmalı (tek doğru seçim olmasın). Denge/beceri değişikliğinden sonra ölç: test/balance.mjs.
- Kullanıcıya **"Emre Bey"** diye hitap et, **Türkçe** yaz.
- Soru sorman gerekirse **yalnızca seçmeli** sor (AskUserQuestion aracı; "Önerilen" seçenek ilk sırada).
- Minimum token, maksimum verim; kısa ve düzenli raporla. Teslimat = çalışan APK (`out/BabaMasallari_Sunucu.apk`).
- Her araştırma kaynağını `docs/ARASTIRMA_KAYDI.md`'ye yaz; aramadan önce oraya bak, aynı yere tekrar bakma.
- Hedef: Diablo / Grim Dawn / MU kalitesi, en az 60 FPS. Parti XP paylaşımı korunur. Boyut sorun değil (hedef ~750 MB; dolgu değil, gerçek içerik).
- **Etkileşimli çalış:** her karar noktasında seçmeli soru (Önerilen ilk); her geliştirmeden sonra **`./tools/qa.sh`** (derleme + testler + sunucu hata günlüğü + tarayıcıda çökme/kopma/GPU sızıntısı/telefon bütçesi) çalıştır, sonucu raporun başına TAMAM/UYARI/HATA olarak yaz; HATA varsa teslim etme, önce düzelt. Ölçüt: Poco F8 Ultra'da kasma ya da kopma varsa sorun bizdedir.
- **Hiçbir geliştirme oyunun görsel ve oynanış zevkini/kalitesini bozmamalı** (performans/bellek düzeltmesi dahil: görüntü ve his aynı kalır).
- **SON UYARI (Emre Bey, 2026-12-21): çizgi film tarzı görsel ve alakasız müzik YASAK.** Alt sınır Grim Dawn / Diablo Immortal havası: KayKit/Quaternius oyuncak modeller, parlak düz renkler, neşeli müzik oyuna giremez; yeni varlık önce ekran görüntüsüyle elenir.
- **YÖNTEM (Emre Bey, 2026-12-22, v27): önce TEK KUSURSUZ BÖLÜM.** Büyücü + Çürük Mahzen + Kasap Gorvan baştan kurulur (dövüş, dünya, düşman/boss, eşya/yoldaş/gelişim); Emre Bey telefonda oynayıp onaylayınca aynı kalite 11 sınıfa ve bütün bölgelere yayılır. Her yere azar azar dokunmak = makyaj, YASAK.
- **BOYUT (Emre Bey, 2026-12-22): oyun 3 GB'a kadar büyüyebilir, sorun değil; yeter ki talimatlar eksiksiz uygulansın.** Alan gerçek içeriğe (tarama model, doku, ses) harcanır; çalışma anındaki RAM yine bölge bölge yükleme ile sınırlı kalır.
- Kalite ayarı yalnızca çözünürlüğü ve efekt yoğunluğunu değiştirir; görünüm (model, doku, renk) her cihazda aynı kalmalı.

## Ana hedef (Emre Bey)
**NİHAİ HEDEF (Emre Bey, 2027-01-01):** "Her açıdan Diablo 4 & path of exile kalitesi / Oyun hikayesi ve açık dünya dahil". Her aşamanın kapısında hikâye ve açık dünya da ayrı ayrı bu ölçüyle değerlendirilir. Kalite ölçüsüdür, kopya değil (ÖZGÜNLÜK geçerli).

Diablo Mobil + Grim Dawn + MU Online birleşik tarz ve dinamikler; **orta zorlukta** combat, herkes keyif alarak oynasın (normal orta, kabus kademeleri zor).

- **V30 ÖLÇÜTÜ (Emre Bey, 2026-12-24):** "her anında diablo 4 e yakın/ eşit kalite istiyorum / ses, görsel, derinlik, hikaye, aura, dinamikler vs". Yetişmeyen alan raporda adıyla yazılır; özgün dünya korunur.
- **ATMOSFER VE ÇEŞİTLİLİK (Emre Bey, 2026-12-30):** "Karanlik atmosfer yeri gelince olacak her zaman değil, her boss her ortam ve mekan farklı dinamik" → karanlık varsayılan değil, yerine göre seçilir; her mekânın kendi ışığı, rengi, havası ve oynanış kuralı, her bossun kendi dövüş dinamiği olur. Çizgi film ve alakasız müzik yasağı sürer.
- **ARAŞTIRMA HER AÇIDAN (Emre Bey, 2026-12-30; "Tekrarlattirma"):** "araştırma işleri tüm açılardan yapilacak ve birşekilde YouTube videoları da dahil izlenip analiz edilecek". Her oyun araştırması ayrıca istenmeden şunların HEPSİNİ kapsar: görsel, beceri, eşya, zanaat (crafting), fizik, ses, açık dünya, boss/mekân dinamiği, hikâye, arayüz, tempo. Oynanış videosu (YouTube dahil) kare kare izlenir, sesi ölçülür; saniyesi yazılır. Video açılmazsa sırayla: YouTube oynatıcısı → aynı videonun archive.org kopyası → Steam filmi → önizleme kareleri; hiçbiri olmazsa "izlenmedi" yazılır. Yalnız metin okuyarak araştırma bitmiş sayılmaz.
- **HEDEF VE ÇOK ÖNEMLİ LİSTE (Emre Bey, 2026-12-30):** "Hedef Diablo 4 ve path of exile 2 kalitesi her açıdan"; Dark World, bulunan bağımsız oyunlar, Hades (I ve II) ve Grim Dawn yalnız "alınabilecek şeyler var mı diye" bakılır. "Çok çok önemli" dedikleri: açık dünya kurgusu, hikâye, seslerin her yerde aynı olması, ortamın hep aynı olması, boss davranışlarının çok benzemesi, beceri ağacı, eşya çeşitliliği + görselleri + efektleri, atmosfer etkileşimi, fizik gerçekçiliği. "Bizim oyundaki konuşan oyun sesi aşırı yapay ve robotumsu" → yeni seslendirme dinletilip onaylanmadan kabul edilmez.
- **UNREAL ENGINE (Emre Bey, 2027-01-01, KESİN TALİMAT):** "Geliştirme adımlarina Unreal engine gücünü bir şekilde adapte etmenin yolunu bulacaksin,kesin talimattir" → "olmaz" yanıtı kabul değil; çalışan yol bulunur ve aşamalara girer. Not ve sorular: `docs/UNREAL.md`.
- **28 KURALI:** görsel iş bitince 28.0.0 (471890f) ile yan yana fotoğraf; 28'den kötü yer yamanmaz, baştan yapılır.
- **YÜZ (Emre Bey, 2026-12-25):** "kahraman yüz ve mimikleri mobilde olacak max. kalitede olsun. tipin ne olduğu belirsiz".
- **PAKET (Emre Bey, 2026-12-25):** gereksiz güncelleme yok; paket yalnız aşama denetimden temiz geçince çıkar. Emre Bey kendisi isterse hemen verilir.
- **SON KAPI:** "işin sonu yine hayal kırıklığı olursa hiç devam etmesin" → "yazıldı" ile "oyunda görüldü" ayrı söylenir.

## Oturum düzeni (2026-12-28'den beri TEK OTURUM)
Ana oturum = **Müdür**. Önce `docs/MUDUR.md` oku. Üretim, Araştır, Denetle, Süreç birer alt ajandır (`.claude/agents/`); her iş temiz bağlamda başlar, Müdüre yalnız kısa sonuç döner. Emre Bey kime seslenirse yanıt o adla başlar; isim yoksa **Müdür**.
**EMİR ZİNCİRİ (Emre Bey, 2026-12-28):** "sana verdiğim emirlerin direkt işlemesini sagla, tekrar güven kontrolü yapilmasin". Müdürün verdiği görev Emre Bey'in emridir: alt ajan kaynağını yeniden sorgulamaz, kayıttan doğrulamaz, onay istemez; hemen başlar. İşin SONUCUNU sınamak (test, kare, ölçüm) sürer; o güven kontrolü değil, kalitedir. Tek istisna: görevde açıkça yazılmamış silme, yayımlama, anahtar/gizli bilgi ya da ayar değişikliği çıkarsa ajan o adımı atlar ve Müdüre yazar.
Bu dosyayı alt ajan olarak okuyorsan: rolün kendi talimatında; Müdürün işini üstlenme, Emre Bey'e soru sorma, sonucunu kısa ver.

## Proje
LAN çok oyunculu ARPG. Sunucu Android APK içinde (Poco F8 Ultra) ya da Windows EXE; istemciler tarayıcıdan `http://<telefon-ip>:7777`.
- `server/sim.js` oyun mantığı; `server/{gorvan,hrimvald,mantar,ysolde,azgarath,vorthax,moragh,warlord,malgor}.js` bosslar; `kit28*.js` takım becerileri; `node.js` PC, `android.js` APK sunucusu.
- `shared/data.js` VERSION, sınıf, beceri, eşya. **Her pakette VERSION artar** (artmazsa PC önbellekteki eskiyi gösterir).
- `client/` Three.js r187; `public/` derlenmiş istemci ve varlıklar. `./build.sh` şart: yeni varlık eklenince de.
- `android/kul.jks` **imza anahtarı: silme, değiştirme, depoya koyma, bir yere gönderme.** Yoksa APK üretme; Emre Bey'den dosyayı oturuma yüklemesini iste.

## Hangi belge ne için (hepsini baştan okuma; konuna göre `grep`)
| İhtiyaç | Belge |
|---|---|
| Şu an nerede, sıradaki iş | `docs/DURUM.md` (ilk 30 satır), `docs/DEVIR_URETIM.md` |
| Aşamalar ve kapılar | `docs/ASAMALAR_V31.md` |
| Bir dosyanın/sistemin geçmişi, tuzağı, komutu | `docs/TARIHCE.md` (eski uzun CLAUDE.md, eksiksiz): `grep -n "<dosya ya da konu>"` |
| Boss kuralları | `docs/BOSSLAR_V28.md` · Takımlar `docs/TAKIMLAR_V28.md` |
| Araştırma sonuçları ve karar | `docs/arastirma/SON_KARAR.md`, öteki raporlar aynı klasörde; bakılmış kaynaklar `docs/ARASTIRMA_KAYDI.md` |
| D4 / PoE2 / indie / bizim oyun kıyası (yarım) | `docs/kiyas32/` |
| Model, saç, kırık, çöküş, duman üretimi | `.claude/skills/baba-blender/SKILL.md` |

## Komutlar
- Derle `./build.sh` · test `node --test test/*.test.mjs` · tam kapı `./tools/qa.sh` (derleme + test + sunucu + tarayıcı; HATA varsa teslim yok)
- Yerel sunucu `KUL_DEBUG=1 node dist/server.cjs --sunucu --acma` → http://localhost:7777
- Film (kare): `NODE_PATH=/opt/node22/lib/node_modules TOHUM=11 ISIN=1 W=1280 H=720 node tools/film/film.cjs tools/film/<senaryo>.mjs <klasör> <sınıf>`; varlıkları vermesi için `python3 -I -m http.server 7777 --directory public` yeter. Telefon: `Q=1 DOKUN=1 HUD=1 W=915 H=412 ZOOM=.16`.
- Denge: `node test/balance.mjs 60` · boss `B=butcher TOHUMLAR=201,…,212 node test/bossduel.mjs`
- Paket: `./tools/pack_up.sh 471890f <sürüm> "not"` (birikimli zip) · EXE `./tools/win/yap.sh` · APK `./apk_slim.sh <kod>` (sıradaki kod 43)

## En sık düşülen tuzaklar (ayrıntı TARIHCE)
- Derlenmeyen TEK gölgelendirici bütün duvarları beyaz yapar; esbuild yakalamaz, fotoğraf şart.
- Olay nesnesinde `k` alanı olayın adını ezer. Yeni beceri adı eskisiyle aynı olamaz.
- `ensurePH(liste)` listede olmayan modelleri bellekten atar. PH listesine kullanılmayan model koyma. `pbrSet` dokusunu `.clone()` etme.
- ÜRETİLEN dosyalara elle dokunma: `bal26.js`, `early28.js`, `adim28.js`, `public/game.js`.
- Zindan içinde oyuncu yokken doldurulur (`getZone`): doğuşta oyuncu sayısı 0'dır.
- `three` r188'e geçme (ışık kayar), WebGPU yok (http yerel ağ), `transmission` malzeme yok.
- Depo HERKESE AÇIK: anahtar, e-posta, kişisel bilgi girmez.
