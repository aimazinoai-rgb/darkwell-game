# Üretim devri (2026-12-28)

Önce `CLAUDE.md`, `docs/DURUM.md`, `docs/ASAMALAR_V31.md` okunur; burada yalnız onlarda olmayanlar var.
**Oyun geliştirme DURAKLATILMIŞ.** Emre Bey'in ikinci emri ("devam") gelmeden 4. bölümdeki işlere başlanmaz. Yeni düzende Müdürün üretim ajanına verdiği görev Emre Bey'in emridir, yeniden onay aranmaz (`docs/MUDUR.md` emir zinciri). Emre Bey'in doğrudan istediği düzeltme (PC, sunucu, joystick gibi) yapılır.

## 1. Sürüm ve dallar
- Son gönderilen paket: **31.0.3** (güncelleme zip'i), sunucu APK **42 hafif** (sıradaki 43), masaüstü EXE (31.0.2 ile gönderildi). Oyuncu APK kodu 101.
- `v31-paket` = gönderilen sürümün dalı, kayıt b5895c4. **Yeni yüzler, portre ve sınıf yolları YOK.** Acil düzeltme paketi buradan çıkar.
- `v9-full` = ana geliştirme dalı (yeni yüzler, 4 sınıfın bedeni ve yolları burada). v31-paket'teki her düzeltme buraya da taşındı.
- Taşıma: `git diff <kayıt>~1 <kayıt> -- client shared tools | git apply --3way`; `shared/data.js` VERSION satırı çakışırsa elle.
- Paket tabanı her zaman 28.0.0 = `471890f` (tek birikimli zip).
- Testler: v9-full 367, v31-paket 303, hepsi geçiyor. v31-paket qa.sh çıkış 0. v9-full'da yeni yüzlerle qa.sh ve kare süresi SON HALİYLE koşulmadı.

## 2. Emre Bey'in cihazları ve son geri bildirim
- PC: GTX 1080, 60 Hz ekran, Chrome/EXE, ANGLE D3D11. Telefon: Poco F8 Ultra (Adreno 840, 120 Hz, HyperOS); sunucu da bu telefonda çalışıyor.
- Günlük 25 (31.0.2, PC): ilk giriş Son Kervan ~35 sn, Çürük Mahzen ~19 sn, Bataklık ~14 sn; tekrar giriş 1-4 sn. Küllü Ovalar 31.0.1'de 58 sn idi, 31.0.2'de ölçülmedi. Dövüşte 0,4-2,2 sn donmalar sürüyor (`[TAKILMA] … yeni:Steel, b29_iskelet, thing`).
- 31.0.3 (joystick) ve APK 42 (durma/başlamama) için henüz geri bildirim yok.

## 3. Açık PC işi (duraklama dışında sayıldı, Emre Bey "Duzelt" dedi; BİTMEDİ)
1. İlk giriş süresinin nedeni gölgelendirici hazırlığı (indirme değil). Bölge başına çeşit sayısını azalt; kasabada beklerken sonraki bölgeninkileri arka planda hazırla; nadir efektleri perde kalktıktan sonra derle.
2. Dövüşte ilk kez görülen model/gölgelendirici donması: `main.js` `parcaCiz`/`derlendi`, `warmMesh`; model kurma ~0,6 sn, parçalara bölünecek. `world.build` tek nefeste.
3. Denenmemiş seçenek: EXE'de `--use-angle=gl`. TAHMİN olanlar: D3D11'in ilk çizimde yeniden derlediği, önbelleğin 6 MB'a sığmadığı.
4. Kısıt: **"Görüntü kalitesini bozma"**: çözünürlük, doku, model, ışık, efekt düşürülmez; her değişiklikte yan yana kare (`tools/film/kiyas.mjs`).

## 4. "Devam" gelince sıra
**Önce** Diablo 4 / Path of Exile 2 / indie analizi biter ve Emre Bey kararı onaylar (`docs/kiyas32/`, `docs/MUDUR.md`). Aşağıdaki sıra ondan sonra ve o karara göre işler.
1. A1 saç telleri inceltme (en kötüler: Avcı erkek, Veba kadın, Keşiş kadın tepesi, Fırtına kadın arkasındaki gri şeritler).
2. Erkek boğazında yırtık beyaz/ten üçgenler (Keşiş, Avcı, Fırtına, Simyacı).
3. Yüz belleği: yalnız ekrandaki kahramanın yüzü yüklü, bölgeden çıkınca bırakılır; ölçülür.
4. qa.sh + kare süresi → yeni yüzlü paket ancak bundan sonra.
5. A2 ten, A3 bakış; Druid alın saçı, Haçlı erkek çene altı, Haçlı kadın kaşı koyu, dev ırkta üst ışık. Sonra B-F listeleri (`ASAMALAR_V31.md` "Araştırmadan eklenenler").
6. Denge: Nekromant ≤ 1,3 kat (`test/balance.mjs`).
7. Grup 2-4 sınıfları (beden, üçlü zincir, yollar), 8 bossa Gorvan modeli, Tekerleme Sözleri, temiz ganimet yazısı.
8. 3. dalga: usta ocağı, set/mühür, Üç Gecelik Masal, masal odaları, köy, sahneler, "Adını söyle", ezgi.
- KORU: boss karşı hamleleri, takım zinciri, Kader Yolu. KOPYALAMA: Tılsım, küp, balıkçılık.
- Emre Bey'e söylenecek: yüzü kapatan miğfer varsayılan olarak gizli (ayarda 3 seçenek).
- Yanıtsız soru: yeni yüzlerle ara paket isteniyor mu (öneri: 4. madde bitsin).

## 5. Belgelere geçmemiş kurallar ve kararlar (Emre Bey'in ana oturumdaki sözleri)
- "28 den kötü bir yer varsa bastan başlarsın": her sürüm 28.0.0 ile de kıyaslanır.
- "kahraman yüz ve mimikleri mobilde olacak max. kalitede olsun", "tipin ne olduğu belirsiz": yüz ve tip telefonda okunur olacak.
- "mazaret ve hata istemiyorum"; Ultra, GTX 1080 ve Poco F8 Ultra'da ~60 FPS ve en yüksek kalite.
- "sen müdürsün onlar şefler": alt ajanın hatası üretimin sorumluluğu; bulguları kodda doğrulanmadan iş açılmaz.
- "ben aralarda bişey yazdıkça sürecinden kopma, cevap ver devam et".
- "Her yere azar azar dokunmak = makyaj, YASAK". Adımları makyajla geçiştirme; "yaptım deyip yalan söyleme".
- Atılan bağlantı/video için: önce aç ve incele, açılamadıysa açıkça söyle, karşılığını GitHub'da ara.
- "bütün klaslar, item ve skill kombinasyonuna göre dengeli olacak", oyuncu seçimi belirleyici.
- Zemin ve çevre büyü/dövüş etkisine göre değişir; koşu/yürüme güzel görünür.
- Mobilde yalnız joystick yürütür, ekrana dokunmak yürütmez (31.0.3). Oto Av'a dokunulmadı.
- Her şey ücretsiz ve hesapsız; kimlik bilgisi istenmez. Boyut 3 GB'a kadar serbest. GitHub Release bu iş için yasak; paket dosya olarak gönderilir (dosya sınırı 400 MiB).
- "araştır" → araştırma ajanı, "denetle" → denetim ajanı, "süreç / ne durumda / son durum / bitti mi" → süreç ajanı.
- Sorular yalnız seçmeli, önerilen ilk. Rapor kısa; başında qa sonucu; sonda atlanan/bakılmayan yazılır. Kod işinde Ponytail `full`.
- Haftalık kullanım %92'de iş durur.

## 6. Komutlar
- Derle `./build.sh`; test `ls test/*.test.mjs | xargs -P 4 -n 5 node --test --test-reporter=tap` ("not ok" aranır; dosyada çakışma işareti kalırsa hepsi düşer).
- Yerel sunucu `KUL_DEBUG=1 node dist/server.cjs --sunucu --acma` (7777). **Sunucu/varlık değişince yeniden başlat.** qa.sh bu sunucuyu öldürür.
- Tam denetim `./tools/qa.sh` (5-8 dk; o sırada derleme/film/düzenleme yapma).
- Tarayıcı araçları için `export NODE_PATH=/opt/node22/lib/node_modules`; Playwright ve Chromium hazır kurulu.
- **Paket:** VERSION artır (`shared/data.js`; ZORUNLU, önbellek anahtarı `?v=VERSION`) → kaydet → `./tools/pack_up.sh 471890f <sürüm> "ascii not"` → `out/BabaMasallari_guncelleme_<sürüm>.zip` (~315 MB). Kaydedilmemiş değişiklikte durur.
- **EXE:** `./tools/win/yap.sh` → `out/BabaMasallari_Masaustu.zip`. **Hafif sunucu APK:** `./apk_slim.sh 43`. Tam APK `./apk.sh <kod>` (varlıklar içinde, ~640 MB; gönderme sınırını aşar).
- **Film** (gerçek oyun + sunucu, kare kare): `Q=3 HUD=1 W=1100 H=560 BOLGE=d1:0:0 node -r ./tools/film/tohum.cjs tools/film/film.cjs tools/film/<senaryo>.mjs <çıktı klasörü> <sınıf>`; eski sürümle kıyas `ESKI=<eski game.js>`. `film.cjs` ortam değişkenleri dosyanın başında. Aynı anda en çok 2 tarayıcı.
- **Ölçüm** (`tools/olc/`): `hata.cjs` sayfa hatası (boş = temiz); `gec.cjs`, `gec2.cjs` bölge geçişi; `ac.cjs` açılış (`MBPS=6 PR=<profil>`); `dokunma.cjs` joystick/dokunma; `shader_dok.cjs <klasör>` gölgelendirici dökümü. `tools/derle_olc.cjs 3` (`BOLGE=wilds`) derleme sayımı. Çoğu `P=<geçici klasör>` ister.
- **Yüz:** `tools/gt/yuz31/pisir.sh sorc:m sorc:f` (takım kimliği `kimlik.py`); boss/canavar `tools/gt/b29`, eşya `b30`, imza parçaları `b31`; ses `tools/gt/tts27_run.py <model> <whisper> <işler.json> <çıktı>`.

## 7. Tuzaklar
- Burada ekran kartı yok (yazılım çizici): süreler yalnız eski/yeni kıyasında anlamlı; gerçek Windows/telefon süresi günlükten okunur.
- `d3dcompiler` burada wine ile çalışmadı. Depo herkese açık: kişisel bilgi ve anahtar kaydedilmez.
- `three` güncellenirse `world.js`'teki gölgelendirici parça değişiklikleri kırılabilir ("three parçası değişmiş" hatası).
- Rastgele dekor kıyası bozar: `tohum.cjs` ve `kiyas.mjs` tohumlar.
- `git cherry-pick -n` yarım kalırsa `git cherry-pick --quit`.
- HyperOS uygulamayı kaydırınca kapatır; koddan önlenemez (kilitle, otomatik başlat, pil kısıtsız).

## 8. Yeni makinede kurulacaklar
- **Depo sığ kopyalanır; paket tabanı 28.0.0 (`471890f`) gelmez, `pack_up.sh` çalışmaz.** Önce `git fetch --unshallow --filter=blob:none origin v9-full` (içerik gerektikçe iner), sonra `git log -1 471890f` ile bak.
- Node 24 (EXE aynı Node sürümünün Windows dosyasını indirir), `npm ci`, sonra kilit dosyasında olmayan `npm i --no-save ktx2-encoder@0.6.0` (KTX2 dokular). `tools/gt/ao29.mjs` için ayrı klasörde `three` + `three-mesh-bvh` (`BVH=<klasör>`).
- Python 3.13; pip: `bpy==5.3.1 numpy pillow scipy soundfile librosa onnxruntime tokenizers faster-whisper fonttools brotli`. (Gaz/duman şeritleri ayrı bir ortamda `bpy 5.2.6` ile üretildi.)
- apt: `ffmpeg default-jdk zip unzip`. Android SDK: `build-tools;35.0.0`, `platforms;android-34`, konum `ANDROID_HOME` ya da `~/android/sdk`.

## 9. Git'te OLMAYAN dosyalar
Aşağıdaki `X` = `/tmp/claude-0/x` (araçlarda bu yol sabit yazılı; yeni makinede aynı yolu kur). Oyunun çalışması ve paketlenmesi için yalnız ilk satır ve npm gerekir; ötekiler yeni varlık üretmek içindir.

| Yol | Boyut | Nereden | Yeniden üretilir mi |
|---|---|---|---|
| `android/kul.jks` | 2,5 KB | Emre Bey'deki yedek | **HAYIR**; yalnız APK imzası için. Bu makinede VAR |
| `out/` paketler, APK, EXE | 12 GB | 6. bölüm komutları | Evet (eskiler kayıttan) |
| `X/src/mpfb` | 82 MB | github makehumancommunity/mpfb2 (varlıklar CC0) | İndirilir |
| `X/yuz/src/src/mpfb/data` | 4,2 MB | aynı deponun `targets`, `uv_layers`, `mesh_metadata` klasörleri | İndirilir |
| `X/hero/old_m.glb`, `old_f.glb` | 7 MB | kopyası `tools/gt/girdi/` | Kopyala |
| `X/hero/fit_m.pkl`, `fit_f.pkl` | 16 MB | `tools/gt/hero/mh.py` | Evet |
| `X/hero/t` | 38 MB | `tools/gt/hero/tex.py` | Evet |
| `X/yuz/taban.pkl` | 196 MB | `yuz31/doku.py` ilk koşuda kurar | Evet |
| `X/yuz/t` | 259 MB | `yuz31/pisir.sh` (tarif `kimlik.py`) | Evet |
| `X/b29/kaynak` | 7,3 MB | kopyası `tools/gt/girdi/iskelet/` | Kopyala |
| `X/b29`, `X/b30` ham pişirmeler | 730 MB | `b29`, `b30`, `b31` betikleri | Evet (uzun); bitmiş hali `public/assets` |
| `X/disp` | 389 MB | Poly Haven yükseklik/ARM dokuları (CC0), `tools/gt/yuk29.mjs` girdisi | İndirilir |
| `X/cbm` | 1,5 GB | huggingface onnx-community/chatterbox-multilingual-ONNX (MIT) | İndirilir |
| `X/wh` | 464 MB | faster-whisper modeli (ses denetimi) | İndirilir |
| `X/tts` | 129 MB | ham seslendirme; metin/ton listesi `tools/gt/girdi/seslendirme.json` | Yaklaşık (tohumlu); bitmiş hali `public/assets/vo` |
| `.cache/phm` | 4 GB | Poly Haven modelleri, `tools/gt/phmodel.mjs <id>` | İndirilir |
| `.cache/tex2k_new`, `.cache/v25tex` | 930 MB | Poly Haven 2K dokuları (`enc3.mjs`, `v25_*` girdisi) | İndirilir |

`kul.jks` sertifika parmak izi (SHA-256): `0C:22:71:FC:B6:23:E5:06:C0:93:84:74:04:11:6B:FA:F3:33:99:C9:32:50:42:62:E1:65:E0:16:FD:1D:17:34`; dosya özeti `1c01b3d39187d51c…25c2ad3a`. Depoya girmez, yenisi üretilmez.

"Evet" yazan üretimler bu devir sırasında yeniden koşulmadı; betiklerden okundu. Geçici klasördeki eski film/deneme çıktıları (~16 GB) gerekli değil.

## 10. Çalışan iş
Arka planda iş yok, bu oturuma ait zamanlanmış görev yok. Yarım iş dalı yok.
