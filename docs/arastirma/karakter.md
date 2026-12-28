> Not: aşağıdaki `/tmp/.../scratchpad/...` yolları eski oturumundur, artık yok. Kanıt görüntülerinden saklananlar: `docs/img/arastirma/`; betikler `tools/arastirma/`, `.claude/skills/baba-blender/scripts/`.

# KARAKTER KOLU: derin araştırma (25 Aralık 2026)
Yol kısaltmaları: `P/` = /tmp/claude-0/s/188944502606/scratchpad/paket31/ · `K/` = /tmp/claude-0/s/188944502606/scratchpad/kar_arac/ · `V/` = /tmp/claude-0/s/188944502606/scratchpad/piyasa/karakter/
Proje dosyası değişmedi. İndirilen kod çalıştırılmadı. Telefonda hiçbir ölçüm yapılmadı; bedeller tahmindir.

**En büyük iki bulgu**
1. Serbest hareket yakalama arşivi, kahramanımızla **aynı iskelette** hazır duruyor: 65/65 kemik adı ortak, dinlenme dönüşleri farksız. Yeniden hedefleme gerekmiyor.
2. Saçın "plastik tutam" görünmesinin ölçülmüş bir nedeni var: sert alfa kesmesi. Aynı saç ağında, tek malzeme ayarıyla belirgin yumuşadı.

## 1) SAÇ
**Bugün**
- Doku `P/tools/gt/yuz31/sac.py:4-14`: 1024², 8 tutam; tel kökte yaklaşık 6, ortada 2,8, uçta 1,3 piksel. (Üretim `sac.py`'de; `kil.py` yalnız ön izleme çizimi.)
- Şerit `sac.py:40-49`. Malzeme `P/client/yuz31.js:55` (`alphaTest: .30`). Parıltı `yuz31.js:47` (iki sabit bant, sabit ışık yönü).

**Ölçüm** (sac.webp, kesme .30)

| Küçültme düzeyi | Kök kapsama | Uç kapsama |
|---|---|---|
| Tam çözünürlük | %57 | %17 |
| 3 | %74 | %7 |
| 5 | %87 | %2 |

Uzaklaştıkça kök kaska dönüyor, uçlar siliniyor.

**En iyi: portrede alfa → örnek kapsaması (A2C) + ince telli doku**
- Portre hedefi zaten 4 örnekli (`P/client/portre31.js:5`). Oyun hedefi örneksiz (`P/client/goruntu29.js:75`), orada A2C işe yaramaz.
- Kanıt: bizim saç ağıyla dört yol yan yana: `K/dene/sonuc.png`, yakını `K/dene/yakin.png`. Sütunlar: bugünkü / yalnız kapsama korumalı mip / A2C / A2C + yeni doku. 3. ve 4. sütunda uçlar tel tel eriyor.
- Yöntem kaynağı: github.com/creategamecharacters/threejs-hair-shader (MIT; hair-shader.js'nin ilgili bölümleri okundu).

**Yedek:** oyun kamerası için kapsama korumalı mip. Yakında tek başına daha **gürültülü** (2. sütun); kazancı yalnız uzakta beklenir, görüntüyle kanıtlanmadı.

**Tarif**
1. `portre31.js:13`, yalnız `H_Hair` kopyasına: `alphaTest = 0`, `alphaToCoverage = true`.
2. Aynı yere `CustomBlending`; renk One/Zero, alfa One/One. Şart: portre gölgelendiricisi `c.a` ile karıştırıyor (`portre31.js:7`), yoksa saçın içinden arka plan görünür.
3. `sac.py:9` tel sayısı 74 → yaklaşık 230.
4. `sac.py:13` kalınlık 4.2 → yaklaşık 2.1; 4 kat büyük çiz, küçült. Çalışan taslak: `K/dene/yenidoku.py`.
5. `sac.py:11` tel yerini 9 kümeye topla, yedide birini serbest bırak (uçuşan tel).
6. `yuz31.js:47` parıltı bandını telin tonuyla kaydır (`kay = (map.r - .45) * .5`), beyaz bandı .55 → .30 yap.
7. `sac.py:27` alın çizgisine %15 kadar kısa, ince, seyrek şerit ekle (sert peruk kenarı `r_y/yuz.jpg`'de belli).
8. `sac.py` `adim` değerini uzun saçta 9 → 12 yap; dar açıda köşe kırıkları görünüyor.
9. Oyun kamerası: mipleri `paket.mjs`'de kapsama korumalı üret. Seçenek: `alphaHash` + TAA; titreme denenmedi.

- **Bedel:** 1–6 üçgen eklemez, doku boyutu aynı. 7–8 üçgeni yaklaşık %15–30 artırır.
- **İş:** 1–6 küçük, 7–9 orta. **Risk:** açık zeminde kenar rengi; sakalda seyrelme.
- **Kabul:** 256 px portrede basamaklı uç yok; mip 3'te uç kapsama en az %14; 28.0.0 ve bugünle yan yana.

## 2) TEN VE GÖZ
**Bugün**
- Kendi 2048² boyamamız: `P/tools/gt/yuz31/doku.py:8`.
- Işık sızması var: `yuz31.js:45`. Göz parıltısı sabit yönlü: `yuz31.js:48`, sahne ışığını izlemiyor. Kapak–göz arasında yaş çizgisi yok.
- Görüntüde (`r_y/yuz.jpg`) ten kiremit-turuncuya kaçıyor ve parlaklığı tekdüze.

**En iyi:** tarama almak yerine kendi dokumuzu gerçek ölçüyle ayarlamak ve gölgelendiriciye ikinci parlaklık katı eklemek.
- Ölçü kaynağı: Lee Perry-Smith baş taraması (three.js deposu, **CC BY 3.0**, lisans metni okundu): `V/lps/`, bakılan `K/lps.jpg`.
- Haritalar yalnız 1024² ve gerçek bir kişi. Oyuna konmamalı; parlaklık dağılımı (alın/burun parlak, çene/yanak mat) ve leke sıklığı ölçülmeli.

**Yedek:** Sketchfab "Rigged T-Pose Human Male w 50 Face Blendshapes" (CC BY, tek renk haritası): bizimkinden iyi değil.

**Tarif**
1. `doku.py` pürüz haritası: alın, burun, elmacık .32–.42; yanak, çene .55–.65.
2. `yuz31.js:45`'e ikinci dar parlaklık katı (yaklaşık %15 ağırlık), gözenek haritasıyla kırılsın.
3. Sızmayı eğriliğe bağla: burun, kulak, dudak kenarında güçlü, alında az. Eğrilik `_o` dokusunun boş kanalına pişsin (hangi kanalın boş olduğu doğrulanmadı).
4. `yuz31.js:53` ten çarpanında kırmızıyı düşür.
5. `yuz31.js:48` sabit yön yerine sahnenin ana ışığını kullan.
6. `goz.py`: alt kapak kenarına yaklaşık 0,4 mm şerit, pürüz .05 (iki göz için yaklaşık 100 üçgen).
7. Saç dibine pişmiş yumuşak gölge.

- **Bedel:** birkaç işlem, ek doku yok, en çok +1 küçük çizim (şerit göz ağına katılırsa 0). **İş:** orta. **Risk:** fazla parlaklık plastik gösterir.
- **Kabul:** portre ve karakter ekranı, bugünkü hâlle üç ışıkta yan yana; en az bir bağımsız göz yeniyi seçmeli.

## 3) MİMİK, DUDAK, BAKIŞ
**Bugün**
- 11 mimik kanalı var (`P/tools/gt/yuz31/kimlik.py:21-32`).
- **`d.konus` hiçbir yerden beslenmiyor**: istemcide yalnız `yuz31.js:58,63`'te geçiyor. Kimsenin ağzı sesle oynamıyor.
- Göz gezinmesi rastgele: `yuz31.js:65`. Düşmana bakış, bakılan dosyalarda bulunmadı.
- 209 ses kaydının hepsinin metni elimizde (`tools/gt/vo27.mjs`). Dağılım: anlatıcı 83, Gorvan 31, öteki bosslar 55, köylüler ve yan kişiler 40.
- **Kahraman ("Sen") seslendirilmemiş** (`vo27.mjs:30`). **Gorvan'ın çene kemiği ve mimik kanalı yok** (`b29_gorvan.glb` okundu; ayıda `Jaw_01/02` var). Dudak uyumunun ilk görüleceği yüz Gorvan; önce ona çene gerekir.

**En iyi:** modelsiz, kendi pişirmemiz: **metin + ses gücü → ağız çizelgesi**.
- Türkçe yazıldığı gibi okunur; 7 ağız biçimi yeter: b/p/m kapalı, f/v diş-dudak, o/ö/u/ü yuvarlak, a/e açık, ı/i gergin, öteki, sessiz.
- Ölçtüm: 34.623 kare (30/sn), ham **67 KB**, konuşma hızı ortalama 4,95 hece/sn. Betik `K/dudak.py`.
- Harf zamanlaması yaklaşık olur; doğruluğu sınanmadı.

**Yedekler**
- Rhubarb: MIT, lisans metni okundu, çıktısı size ait. Türkçe başarımı doğrulanmadı.
- `huggingface.co/parseh/aligner-tr`: CC BY 4.0, harf düzeyinde hizalama, işlemcide yaklaşık 2,9 GB bellek. Gerçek konuşmada doğruluğu kendi sayfasında da ölçülmemiş.

**Tarif**
1. Yeni `tools/gt/dudak31.py`: hece çekirdeklerini ses gücü tepelerine oturt, b/p/m'yi çukura zorla → `public/assets/vo/agiz.bin`.
2. `P/client/audio.js` `voPlay` (satır 86 dolayı): çalan kaydın anahtarı ve başlangıç zamanı dışarı verilsin.
3. `tools/gt/b29/gorvan.py`: `Jaw` kemiği + ağız içi; alt dudak ve çene ağırlığı.
4. `P/client/main.js:486` konuşan bossu biliyor: o varlığın çenesi çizelgeyle dönsün.
5. Yüzlü sınıflarda `d.konus` bağlansın; kahraman seslendirilirse hazır olur. `dudakKapali` ve `yuvarlak` için iki yeni hedef.
6. Bakış: hedef varsa göz kayması ona (`yuz31.js:65`), ardından `Head` %40, `neck_01` %20, en çok 50°, 120 ms gecikmeli.
7. Mikro mimik: iki sakin kare arası rastgele yarım kırpma, tek kaş, yutkunma (%5–10 genlik).

- **Bedel:** ihmal edilebilir. **İş:** 6–7 küçük; Gorvan'a çene orta. **Risk:** çene ağırlığı yüzü yırtabilir.
- **Kabul:** b/p/m karelerinin en az %90'ında ağız kapalı; sesle fark 80 ms altında; hedef değişince baş 0,3 sn içinde döner.

## 4) HAREKET YAKALAMA (en yüksek değer)
**Bugün:** kahramanda 25 + 11 hareket var; tek ölüm klibi `Death01` (`P/client/assets.js:190`). Yaralı yürüyüş ve hantal yürüyüş klibi yok.

**En iyi: HF `codepawl/100style-glb` + `codepawl/cmu-mocap-glb`** (kayıtta ADAY 5'ti; şimdi dosya düzeyinde doğrulandı)
- `m_lo.glb` ile iki örnek dosya (birer CMU ve 100STYLE) kıyaslandı: **65/65 kemik, dönüş farkı 0,0**; kalça ve baldır yerleri aynı. Betik `K/iskelet.py`.
- Bizim `P/tools/gt/ual2.py` yalnız klip listesi değiştirilerek iki klibi çevirdi: 4 sn ≈ 88 KB JSON (`K/139_20-walk-wounded-leg.json`, `K/80_71-chopping-wood.json`).

**Lisans**
- 100STYLE: CC BY 4.0. Ian Mason anılır.
- CMU: standart lisans değil. Aynadaki "birebir" alıntı okundu (`K/cmulic.md`): "free for all uses… may include this data in commercially-sold products, but you may not resell this data directly, even in converted form". Asıl sayfa kapalı. Bizim "yalnız açık lisans" süzgecimize harfiyen uymuyor: **kullanım kararı Emre Bey'in.**

**Çizip baktıklarım** (`K/h1.jpg`, `h2.jpg`, `h3.jpg`)

| İhtiyaç | Klip | Hüküm |
|---|---|---|
| Yaralı yürüyüş | CMU 139_20; 100STYLE LimpLeft/LimpRight | çok iyi; 139_20'de eller yaralı bacağa basıyor |
| Yaşlı büyücü | 100STYLE Old, WalkingStickRight | iyi; asa için uygun |
| İri gövde | 100STYLE Heavyset | iyi; barbar yürüyüşü |
| Ağır silah | CMU 79_01, 80_71 (odun yarma) | iki elli tepeden iniş gerçek; ayaklar duruk, alt gövde bizden |
| Kılıç | CMU 02_07 | kullanılabilir, kesmek gerekir |
| Ölüm | CMU 90_18 (sırtüstü), 90_16 (yüzüstü) | iyi; ikisi de `retarget_ok=false`, elle bakılmalı |
| Büyü | CMU 120_03 | abartılı, çizgi film: **elendi** |
| Dört ayaklı | CMU "bear/dog" | ayakta taklit yapan insan: **işe yaramaz** |

Açılmadan listeden aday: 105_26 karın yarası, 105_24, 77_20/22/23 topallama, 81_10 ağır itme; 100STYLE Zombie, DragLeftLeg, Crouched, InTheDark, Drunk (810 klibin 810'u denetimden geçmiş).

**Tarif**
1. `ual2.py`'yi `mocap31.py` olarak genelle (kaynak, başlangıç, bitiş listesi).
2. Yürüyüşlerde iki aynı ayak basışı arasını kes, son 6 kareyi başa harmanla.
3. Parmak yakalanmamış; el açık kalıyor. Kavrama pozunu var olan kılıç klibinden bindir.
4. Can %30 altında alt gövdeye topallama, üst gövdeye mevcut duruş (`client/kosu28.js` yolu).
5. Büyücüye Old + WalkingStick karışımı (%35), barbara Heavyset.
6. Ölümü yöne göre seç: önden vuruş → 90_18, arkadan → 90_16, öteki → Death01.
7. Baltaya 80_71 üst gövde + bizim adım; vuruş karesini isabet anına hizala.
8. `CREDITS.md`'ye iki atıf; `kayma28.mjs` ile ayak kaymasını ölç.

- **Bedel:** 12 klip ≈ 1 MB JSON; çizim yükü yok. **İş:** orta. **Risk:** hız eşleşmezse ayak kayar.
- **Kabul:** ayak kayması bugünkünden kötü değil; oyuncu 3 sn izleyince yaralıyı ayırt ediyor.

**Lisans yüzünden elenen:** LAFAN1 CC BY-NC-ND 4.0 (metin okundu). Bandai Namco iki set de **CC BY-NC 4.0** (README okundu; kayıttaki "NC-ND" düzeltilmeli). MANN/AI4Animation köpek verisi ticari kullanıma kapalı (arama özeti).

**Dört ayaklı:** serbest ve gerçek yakalama bulunamadı. Kendi `tools/gt/b29/dort.py` klipleri kalmalı; bkz. 5'teki ayı.

## 5) KARANLIK CANAVAR / BOSS MODELLERİ
**Bugün:** 32 Blender modeli (`public/assets/mon/b29_*`).
**Yöntem:** Sketchfab API'si düz istekle JSON verdi; 16 sorgu, 232 model, 88 küçük resme bakıldı (`K/sfc.jpg`, `sfk.jpg`, büyükler `K/sfb.jpg`).
**İndirme hesap ister** (genel bilgim; denemedim), yani "hesapsız" kuralımıza takılır. Emre Bey isterse kendi hesabıyla indirebilir.

| Model | Lisans | Ölçü | Hüküm |
|---|---|---|---|
| Realistic Animated Bear (WildMesh_3D) | CC BY | 7.508 üçgen, 81 animasyon | **en iyisi**; yapımcı iskelet kusuru olduğunu yazıyor. Dört ayaklı hareketine kaynak |
| The Human Deer (ceeleste) | CC BY | 86 bin üçgen, 1 animasyon | gerçekten karanlık, özgün; sadeleşme ve yeni klip ister |
| Creeping Flesh Creature (Purple.Point) | CC BY | 683 bin, iskeletsiz | ölü yiyici için iyi doku; çömelik poz bağlamayı zorlaştırır |
| Hybrid (Robin.Mikalsen) | CC BY | 80 bin, iskeletsiz | yedek |

- **Sonuç:** hazır boss yok; en iyi yol kendi hattımız. Ayı alınırsa animasyonları `dort.py` ölçüsü olur.
- **Tarif:** glb → `oga_export.py` → `grimify` → 1K KTX2 → `adim28.mjs`. **Bedel:** mevcut ayıyla (6.184 üçgen) aynı düzey. **İş:** orta. **Risk:** hayvan hareketi "belgesel" durabilir.
- **Kabul:** `b29_ayi` ile yan yana yürüyüş ve saldırı filminde açıkça iyi olması.
- **Elenen:** LOTR trolleri, Pinky, Wolfenstein canavarı, D&D Beholder (başka eser). s8819296'nın 1–2 milyon üçgenlik modelleri yapay zekâ üretimi görünüyor (doğrulanmadı), iskeletsiz.

## 6) AÇIK YAPAY ZEKÂ 3B ÜRETİMİ
| Araç | Lisans (okunan) | Bu makinede |
|---|---|---|
| Hunyuan3D 2.1 | **AB, Birleşik Krallık ve Güney Kore'de geçersiz; çıktının da orada kullanımı yasak** (LICENSE) | ELENDİ |
| TRELLIS.2 | MIT; nvdiffrast ayrı lisanslı | en az 24 GB NVIDIA kart şart |
| TripoSG | MIT (ağırlık dahil); RMBG ön işleyicisi ticari olmayan | en az 8 GB CUDA kart şart |
| trellis.cpp | MIT (kayıttan) | işlemci yolu için kendi README'si "very slow, RAM-hungry"; süre ölçülmedi |
| HairDeck (saç kartı) | Apache-2.0; SAM 3 ve DINOv3 onaylı hesap ister | CUDA/Apple kart şart; adı üstünde "stylized" |

**Sonuç:** burada (4 çekirdek, 15 GB, kart yok) uygun değil. GTX 1080'li PC'de (8 GB) TripoSG kâğıt üstünde sınırda; denenmedi. Beklentiyi buna kurmayın.

## ÖNCE BUNU YAP
Portre saçında A2C + yeni tel dokusu → 100STYLE topallama, yaşlı ve iri yürüyüş → düşmana bakış → Emre Bey onaylarsa CMU ölüm ve balta klipleri → ten parlaklığı ve göz yaşı çizgisi → Gorvan'a çene + ağız çizelgesi.

## ARASTIRMA_KAYDI SATIRLARI
| Kaynak | Lisans | Sonuç |
|---|---|---|
| HF codepawl/100style-glb (metadata, 4 klip indirildi, çizilip bakıldı) | CC BY 4.0 | iskelet kahramanla 65/65 aynı; LimpLeft, Old, WalkingStickRight, Heavyset uygun |
| HF codepawl/cmu-mocap-glb (metadata, 12 klip çizilip bakıldı) | CMU özel; alıntı EntVista LICENSE.md'de okundu, asıl sayfa kapalı | 139_20, 80_71, 79_01, 02_07, 90_16/18 uygun; hayvan ve 120_03 elendi |
| Bandai Namco hareket seti (README) | CC BY-NC 4.0 (eski "NC-ND" kaydı düzeltildi) | ELENDİ |
| ubisoft LAFAN1 (license.txt) | CC BY-NC-ND 4.0 | ELENDİ |
| creategamecharacters/threejs-hair-shader (hair-shader.js, ilgili bölümler) | MIT | A2C + alfa biriktirme yöntemi; kendi saçımızda denendi |
| hyz317/HairDeck (README) | Apache-2.0 | kart ve onaylı hesap ister, stilize; ELENDİ |
| DanielSWolf/rhubarb-lip-sync (LICENSE.md) | MIT | yedek; Türkçe başarımı doğrulanmadı |
| HF parseh/aligner-tr (sayfa) | CC BY 4.0 | Türkçe harf hizalama, yedek |
| three.js LeePerrySmith (lisans + 3 harita) | CC BY 3.0 | gerçek kişi, 1K; yalnız ölçü |
| api.sketchfab.com (16 sorgu, 232 model) | CC BY / NC karışık | ayı ve The Human Deer aday; indirme hesap ister |
| Hunyuan3D-2.1 LICENSE | bölge kısıtlı | ELENDİ |
| TripoSG, TRELLIS.2, trellis.cpp README | MIT | ekran kartı ister |

## AÇILMASI GEREKEN SUNUCULAR
- `mocap.cs.cmu.edu`: CMU koşulunun asıl metni (en önemlisi).
- `kinemiq.app`: arama özetine göre 460 klip, CC0/CC BY karışık; kılıç ve ölüm dahil. İçerik doğrulanmadı.
- `accad.osu.edu`: CC BY 3.0 hareket arşivi.
- `static.makehumancommunity.org`: MPFB saç editörü paketi; ağız biçimi paketi olup olmadığı bilinmiyor.
- `zenodo.org`: büyük olasılıkla 100STYLE aslı.
- `github.com` sürüm dosyaları: Rhubarb ikilisi.

## YAPILAMAYAN / DOĞRULANMAYAN
- **Bir komutum izin denetimince reddedildi** (gerekçe: "Undermining Oversight"). Komut, proje içi aramalarla birlikte PyPI'den `rhubarb-lip-sync` paketini indirecekti. Paketi başka yoldan indirmedim. Kaynak aramalarından gerekenleri sonra olağan arama aracıyla yaptım. Rhubarb denenecekse Emre Bey'in izni gerekir.
- `gh api` bu oturumda kapalı: son commit ve açık sorunlar **bakılamadı**; dosyalar raw.githubusercontent.com'dan okundu.
- Hugging Face ara ara hız sınırı koydu (429); 105_26 bu yüzden görülmedi.
- ambientCG ve Poly Haven'da ten dokusu aranmadı.
- Saç denemesi yazılımsal çizimle yapıldı; oyunun içinde ve telefonda sınanmadı.
[MÜDÜR NOTU] Saç karşılaştırma karesine ve hareket şeridine bakıldı: ikisi de rapordaki gibi; saç farkı var ama ölçülü. d.konus'un beslenmediği güncel dalda doğrulandı.
