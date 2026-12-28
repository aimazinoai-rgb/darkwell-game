> Not: aşağıdaki `/tmp/.../scratchpad/...` yolları eski oturumundur, artık yok. Kanıt görüntülerinden saklananlar: `docs/img/arastirma/`; betikler `tools/arastirma/`, `.claude/skills/baba-blender/scripts/`.

# DERİN ARAŞTIRMA, 2. KOL: EFEKT, DÜNYA, SES (2026-12-25)

Kök klasörler: **P** = `/tmp/claude-0/s/188944502606/scratchpad/paket31`, **K** = `/tmp/claude-0/s/188944502606/scratchpad/piyasa/dunya`. Hiçbir proje dosyası değişmedi, indirilen kod çalıştırılmadı. Ölçümler kendi yazdığım numpy/ffmpeg betikleriyle yapıldı (`K/mv.py, iz.py, gor.py, tek.py, hiz.mjs, sesolc.py`).

## ÖNCE BİR HATA: açılış anlatımı bozuk
- Oyunun ilk sözü ("Gel otur evlat…", `shared/lore20.js` PROLOGUE; 325 harf) `public/assets/vo/p3y6g9.ogg` dosyasında 45,6 sn sürüyor. Yaklaşık 22,5. saniyeden sonra **23 sn boyunca aynı 0,4 sn'lik hece takılı dönüyor**.
- Kanıt: tayf `K/tts/mas.png`; tekrar katsayısı ilk 16 sn'de .07–.18, 24. sn'den sonra .56–.73. Dosyayı kulakla dinleyemem.
- Çağrı yolu: `main.js:246` → `ui.lore('p')` → `ui.js:126 sound.vo(L.s)`. Yani her yeni oyuncu duyabilir.
- 209 dosyanın hepsini taradım, takılan yalnız bu. (Metniyle eşleşen 188 sözün ortancası 12,3 harf/sn, bu 7,1.)
- Neden: `tools/gt/tts27.py:21` sınırı uzun metinde yüksek kalıyor. `tts27_run.py` yalnız yazıya çevirme puanına bakıyor, süreye bakmıyor.
- Düzeltme (küçük): metni 5 cümleye böl, ayrı üret, birleştir. `tts27_run.py`ye "harf/sn < 8 ise reddet" kuralı ekle (25 harften uzun satırlar için; 7,0 harf/sn'lik kısa bir boss sözü sağlam görünüyor).
- Kabul: süre 24–30 sn, tekrar katsayısı < .4.

## 1) EFEKT: patlama ve duman neden kötü
**Bugün** (`P/client/gaz.js:7-19`, `tools/gt/gaz29.py:8-31`, `gaz29_ciz.py:7-17`, `gaz29_serit.py`)

| Ölçüm | Sonuç |
|---|---|
| Patlama hücresinin dolu pikseli | **%15** (aday set %39); şeridin büyük bölümü boş siyah |
| Patlamanın son dolu karesi | 30/36, son sıra boş |
| Duman kenarı | alfa **.88** ile hücre kenarında kesik, düz çizgi görünüyor |
| Duman parlaklık aralığı (p5–p95) | .10–.28, neredeyse tek ton |
| Bellek | 5 şerit RGBA8 sıkıştırmasız ≈ **48 MB** (hesap) |
| Çizim | her `gaz()` ayrı ağ + ayrı malzeme kopyası; kalite 0–3'te en çok 10/18/34/60 çizim |

- **Asıl neden:** ışık resme gömülü. Duman meşaleye, büyüye ya da güneşe tepki vermiyor. Patlamada ateş bütün gövdeyi kaplıyor, koyu is kabuğu yok.
- v31'deki ısı rampası rengi kurtarıyor, hacmi kurtaramıyor.

**EN İYİ: altı yönlü ışıklı şerit + ayrı ateş kanalı + hareket vektörü**
- Hazır **CC0** set: `github.com/JedBorseth/shooter` @ddbd1de, `godot/assets/textures/effects/{fireball,smoke_cloud,impact_puff,dirt_jet,flash_burst}_{a,b}.png`. Lisans satırı deponun `godot/assets/CREDITS.md:117`de: "This repository | CC0". Dosyalar Git LFS'te; `media.githubusercontent.com` ile iniyor.
- Karşılaştırma görseli: **`K/fx/gor.png`**. Üst sıra aday patlama: parlak çekirdek, isli kabuk, sönen kor. 2. sıra duman: loblu, bir yanı gölgede. Alt sıra bizimki: tek renk sarı bulut.
- Kanal düzeni: `_a` = sağdan, soldan, üstten ışık + örtme; `_b` = alttan, önden, arkadan ışık + ateş (karekök kodlu).
- Karışım ışık yönünün karesiyle: `|x|²·(sağ ya da sol) + |y|²·(üst ya da alt) + |z|²·(ön ya da arka)`.
- **Bizim için kritik ders** (`tools/build_flipbooks.py` başlığı): yazar işlemcide yapılabilen çözünürlükte Mantaflow'un "düz, lobsuz duman" verdiğini görüp vazgeçmiş. Yayımlanan set, Cycles'ta **hareketli prosedürel yoğunluk alanı** ile üretilmiş. Bizim düz dumanımızla uyumlu bir açıklama.
- **Three.js'te çalışan tam örnek:** `github.com/Liorsultan94/ra2`, `web/src/render/fx/flipbook.ts` (609 satır; başlık ve ilgili satırları okudum). Bütün şeritler tek örneklemeli çizim, arkadan öne sıralı, telefonda ışık haritası yarım boy. Lisansı bulunamadı: **yalnız yöntem alınır, kod ve doku alınmaz.**

**Hareket vektörü denemesi** (kendi akış çözücüm, bizim karelerde; `K/mv.png`: soldan 2. sütun eritme, 3. vektör, 4. gerçek ara kare)

| Şerit | Kare atlama | Eritme hatası | Vektör hatası |
|---|---|---|---|
| toz | 4 | .0622 | **.0379** (−%39) |
| toz | 2 | .0364 | **.0280** (−%23) |
| patlama | 4 | .1010 | **.0858** (−%15) |
| patlama | 2 | **.0695** | .0749 (kötüleşti) |
| duman | 4 | **.0148** | .0159 (kötüleşti) |

- Sonuç: vektör hızlı ve az kareli efekte yarar, ağır dumana gerekmez. Kazanç "aynı kareyi yumuşatmak" değil, **kareyi yarıya indirip hücreyi büyütmek**.
- Yedek vektör aracı: `aki-null/MotionFrame` (GPL-3.0, yalnız dış araç, tarayıcı sürümü de var).

**Uygulama tarifi**
1. CC0 PNG'leri 1344² (patlama), 2048×1024 (duman), 1024×768 (toz) boyuna indir.
2. Yeni `tools/gt/gaz32_paket.py`: ateş kanalını örtme ≈ 0 olan yerde sıfırla. Benim denememde ilk karelerde kenarda kırmızı çerçeve çıktı (`gor.png`, sol üst).
3. Kareden kareye akışı 1/4 boyda R,G dokusuna yaz.
4. KTX2'ye kodla: `_a/_b` renk değil **doğrusal veri** olarak, çözme gölgelendiricide. Ek ≈ 9–10 MB, eskinin 48 MB'ı yerine.
5. `client/gaz.js`: malzeme kopyaları yerine tek `InstancedMesh`; öznitelik = konum, boy, kare, dönüş, tohum, renk, ateş. Dışarıya aynı `gaz()/blast()` arayüzü kalsın, 15 dosyadaki çağrılar değişmesin.
6. Işık: kareye bir kez CPU'da en yakın 2 ışık + ortam. Yönü bakış uzayına çevir; sprite dönüyorsa yönü de döndür.
7. Ateş rengi yalnız `_b.a`dan ve ısı rampasından gelsin. Buz ve zehir aynı şeritten başka renkle üretilir.
8. `blast`: 0–80 ms çekirdek, 80–350 ms ateş dilleri, sonra is; yere mevcut `damga`.
9. Eski `alev` ve `buzsis` şeritleri kalsın; alev iyi görünüyor.
10. `tools/film` ile aynı sahneyi 28 ve 31 ile yan yana çek.

**Kendi üretim tarifimiz (sonraki tur):** Cycles'ta 6 güneş = 6 ışık grubu + ateş grubu, kare başına tek çizim. Yoğunluk = Voronoi loblar + 3B gürültü (zamanla kayan, döngüde çember çizen). 64 örnek, hacim sekmesi 2–3, adım .5. Mantaflow kullanılacaksa ra2 değerleri: yakıt 3, hız 3,5, yanma .3, alev isi 1,2, girdap .3, gürültü ×2, topaklı kaynak. **Bizim `gaz29.py`de eksik olan altı yönlü ışık ve kadraj.** Kare süresi ölçülmedi.

- Telefon: örtme aynı, piksel başına doku okuması 4 → 6 (vektörsüz 4), çizim 34 → 1–2. FPS ölçülmedi.
- İş: orta. Risk: saydam sıralama; ışık yönü ters bağlanırsa duman yanlış gölgelenir.
- Kabul: patlamada aynı karede en az üç ton (çekirdek, kor, is); meşalenin iki yanındaki duman farklı taraftan aydınlık; telefonda 10 patlamada 60 FPS.
- **Kan:** `fx.js` tek kare `T.blood` parçası kullanıyor. Aynı `impact_puff` şeridi koyu kızılla kan buğusu olur (kaynak depo da öyle kullanmış). Damla ve yer izi bizde kalsın.

## 2) PARÇACIK DEPOLARI
- **three.quarks** (MIT; `shaders/chunks/soft_fragment`, `SpriteBatch.ts` arandı): örneklemeli toplu çizim, kare karışımı ve yumuşak kesişim var; hareket vektörü ve altı yönlü ışık bulamadım. Bizim `fx.js` havuzumuz tek çizim işini zaten yapıyor. **Bütünüyle geçiş kazanç getirmez.**
- Alınacak tek fikir **yumuşak kesişim**: derinlik farkıyla sönme. `gaz.js:9` şimdi derinliği öne iterek çözüyor. Çizim sırasında derinliği okumak hedef ayrımı ister; önce telefonda dene (küçük).
- `tigerfan/ashen-vigil` (MIT): alev ve ışık huzmesi piksel başına 4 kat gürültüyle; bizim hazır doku yöntemimiz daha ucuz. Alınmadı.

## 3) DÜNYA: kırılan mobilya ve gerçekçi nesne
**Bugün:** genel zindanda sunucu yalnız `urn` nesnesini kırıyor (`server/sim.js:57 breakNear`, yerleşim `server/mapgen.js:191`). `mapgen.js:208-209`daki dolap, masa, raf, fıçı kırılmıyor. Parçalayıcı hazır: `client/kirik28.js:21 shatter`, çağrıları `main.js:403,406`.

**EN İYİ: kaynak değil, kural değişikliği. Önce elimizdeki mobilyayı kırılır yap.** (orta iş)
1. `mapgen.js`: ahşap ve çömlek süslere `kr:1`, sınıf (ahşap/çömlek/kemik) ve can 1–2.
2. `breakNear` `urn` yerine `kr` nesnelerini de görsün; ödül yalnız %10–15, yoksa kırma "iş" olur.
3. Çarpışma karosunu aç; mevcut `break` olayını kullan (`k` alanı kullanma).
4. `shatter`: masa ve rafta uzun kıymık (`stave`), çömlekte `clay`.
5. İri darbede yarıçap büyüsün, canavar savrulunca da kırsın.
6. Ses: snd3 + kırılma türü.
- Telefon: 48 parça sınırı var, bedel düşük. Risk: çok oyunculu eşitleme ve kaçış alanı; boss odası dışında başlat.
- Kabul: bir odada en az 5 nesne tek alan becerisiyle kırılıyor, ikinci oyuncu aynı sonucu görüyor.

**Yeni modeller:** Sketchfab API düz JSON verdi. 254 CC0/CC-BY aday; Objaverse'te hesapsız inen 121'in 119'unun önizlemesine baktım (`K/mod/sayfa0-2.png`), 14'ünü indirip GLB içini okudum. Seçilenler CC-BY (Objaverse uid):

| Model | Kimlik | Yapımcı | Üçgen / doku |
|---|---|---|---|
| Medieval Era Chest | f688f86a0fd346c18a66f582fe0629d8 | Geeky_kek | 7 bin, renk+normal+pürüz 1K |
| wooden chest | e904b9d4186e4352b13ee212549b4ec6 | nofaced3d | <1 bin, tam set |
| A Wooden Crate (kapağı aralık) | 4ae035ea89ea40bbaa82403b9c36afab | Banketo | <1 bin, tam set |
| Old wooden Wagon | 8e92e18ae53d484ab334eede6421f0d5 | Peter.Nox | 3 bin, tam set |
| Medieval wooden cart | c4ee19920e9b45aaa6ebe37839b1ad2a | rakutin | 11 bin, tam set |
| Wheelbarrow (çuvallı) | b6b571899d484eb1b0f8798d1ba30d80 | Peter.Nox | 2 bin, tam set |
| Small Grave | 58408086fa3a422082d7200d823be4f2 | vardyart | 30 bin, tam set |
| Tree Roots (tarama) | cb3a7847f11444679196ca156972bb0b | Andre.Zakhya | 49 bin, yalnız renk |
| Cliff Rock Boulder Field (tarama) | d1f2ce6f71aa4c19adbdc541cc888194 | perz_scans | 122 bin → sadeleştir |
| Wooden Stump 3d scan | 24262ed417244b37971a9ed254410a9f | zdenkoroman | 100 bin → sadeleştir |

- İlk altısı hemen girebilir; tarama olanlara `tools/gt/lo.mjs` şart. Hat hazır: `tools/gt/env.mjs`.
- Yedek Poly Haven (CC0, bizde yok): `spinning_wheel_01` (çıkrık, masala çok uygun, 52 bin), `wooden_ladder_02`, `vintage_day_bed`, `wooden_broom`, `handsaw_wood`. **Görüntülerini göremedim** (cdn.polyhaven.com kapalı).
- ambientCG: `Leaking` serisi (30'a yakın sızıntı izi) duvara iz olarak girebilir; model listesi API süzgeci çalışmadığı için doğrulanmadı.
- Kabul: aynı ışıkta mevcut Poly Haven masasıyla yan yana fotoğraf; tonu tutmayan elenir.

## 4) IŞIK
**Zaten var, yeniden yapma:** hacimli meşale halesi kapalı integralle (`goruntu29.js:40-41`), yer sisi, ortam örtülmesi, temas gölgesi, ekran yansıması, gölge düşüren fener (`world.js:284`).

**Açık:** zindanda aynı anda yalnız en yakın **2/4/6/8** ateş ışık veriyor (`world.js:466, 627-630`), yarım saniyede bir seçiliyor. Uzaktaki meşale yanıyor ama taşı aydınlatmıyor, yaklaşınca ışık beliriyor. Sekme ışığı yok, her yerde aynı ortam ışığı var.

**EN İYİ: karo ışık haritası (kendi tasarımım; oyunda denenmedi).**
1. `buildZone` sonunda harita boyunda, karo başına 2×2 örnekli doku ayır (128² karo → 256², RGBA8, 256 KB).
2. Her sabit ateş için 14 m yarıçapta mesafe sönümü + karo ızgarasında duvar engeli hesapla.
3. Bir tur yayma (komşu karoya %30) = ucuz sekme ışığı.
4. Alfaya ağırlıklı yön ya da yükseklik sönümü yaz.
5. Duvar, zemin ve canavar malzemesinde dünya konumundan tek doku okuması; dolaylı ışığa ekle.
6. Yakındaki gerçek ışık açıkken aynı ateşin harita payını düş (çift sayma olmasın).
7. Titreşim: tek küresel katsayı. Ateş sönerse yalnız o bölgeyi yeniden yaz.
- Kanıt: `vvanghelue/threejs-probe-gi` aynı ilkeyi (`onBeforeCompile` ile ışık sondası) kullanıyor, telefonda gezilebildiğini yazıyor. Lisans dosyası yok, yalnız yöntem. Yalnız README okundu.
- Yedek: `Hoodgail/three-gpu-baker`, `pmndrs/react-three-lightmap` (MIT) UV2 ister; rastgele üretilen haritamıza uymaz.
- Telefon: +1 doku okuması; kalite 0–1'de gerçek ışık 4 → 2 inerek geri kazanılabilir. İş: orta. Risk: duvar arkasına sızma; `triFail` tuzağı.
- Kabul: ekrandaki bütün meşalelerin çevresi aydınlık, yürürken ışık belirmiyor, tek renk pus yok.

## 5) SES
**5a. Seslendirme.** Bugün Chatterbox, tek hazır sesin perdesi kaydırılıyor (`tts27.py:11-17`), karakterler hep aynı kişi gibi.
- **EN İYİ: VoxCPM2** (`openbmb/VoxCPM2`, Apache-2.0; 30 dil, Türkçe listede; 48 kHz). **Sesi yazıyla tarif ediyorsun**, gerçek kişi sesi gerekmiyor: `(Old man, gravelly, slow, tired storyteller)Gel otur evlat…`
- İşlemci yolu: `ggml-org/VoxCPM2-GGUF` (Q8 1.493 MB + 1.914 MB) ve llama.cpp `llama-tts`. Belgesi okundu.
- Türkçe kanıt: `ozgurguler/ahenk-tts-tr` (VoxCPM2 + Türkçe uyarlama, CC-BY-4.0, tek kadın sesi): kelime hatası %0,82–2,54, dinleme puanı tahmini 3,14–3,70; kendi ölçümleri. Örneği indirdim, bizimkinden geniş bantlı (`K/ses/tayf.png` son iki şerit).
- Tarif: karakter başına 3 tarif × 3 tohum → en iyisini seç → o kaydı `--tts-speaker-file` ile sabitle → 211 satırı üret → `tts27_chk.py` + süre kuralı → `vopost27.py`de perde kaydırmayı azalt.
- Hız: işlemcide **ölçülmedi**. Arama özeti Apple M4 Pro grafik biriminde sesin 1,76 katı süre diyor; burada daha yavaş olur, gece işi.
- Yedek: Chatterbox kalsın. Freya ve Antalia (Apache-2.0) hızlı; Freya'da tek ses var, ses klonlama yok; Antalia'nın ses çeşidi doğrulanmadı. Telefona bedeli yok.
- Kabul: Baba, Gorvan, Elif gözü kapalı ayrılıyor (Emre Bey dinler), yazıya çevirme ≥ .86.

**5b. Adım sesi (en ucuz büyük kazanç).** Bütün zeminlerde tek `step` havuzu (10 dosya) var ve **330 ms zamanlayıcıyla** çalıyor (`audio.js:126`, `main.js:827`); ayak basışına bağlı değil.
- Kaynak: `opengameart.org/content/footsteps-on-different-surfaces` (CC-BY 3.0, alt lisans dosyaları okundu): gravel 10, bones 10, wood 9, boots 9, grass 9, tile 9, metal 8, water 5. Kar: `42-snow-and-gravel-footsteps` (CC0). Zırh şıkırtısı: `footsteps-leather-cloth-armor` (CC0). Yedek: elimizdeki FSD50K.
- Tarif: `hareket29.js` ayak kilidinin basış anında çal; yüzeyi karo temasından al (gölette su, cesetlikte kemik); üstüne ağır zırhta metal katmanı; aynı örneği arka arkaya çalma. İş: küçük.
- Kabul: 4 zeminde ayırt edilir, ses-ayak farkı < 40 ms.

**5c. Müzik.** Bugün listeden rastgele tek parça + savaşta kısma (`audio.js:68,135`); gerilime göre katman yok. Aradığım yerlerde CC lisanslı, gerçekten **katmanlı** karanlık orkestra paketi bulamadım.

| Parça (OpenGameArt) | Lisans | Ölçüm | Karar |
|---|---|---|---|
| Darkness March (node/83150) | CC-BY 4.0 | 148 sn, −9,9 LUFS, 48 kHz | boss adayı |
| In Darkness (node/107840) | CC-BY 4.0 | 147 sn, −10,4 | boss adayı; melez orkestra |
| The Wraiths of Winter | CC-BY 3.0 | 207 sn, −23,5, seyrek vuruş | zindan/buz adayı |
| RPG Foreboding Ambiance | CC-BY 3.0 | 143 sn, −19, vuruşsuz | gerilim katmanı adayı |

- Hepsi −17 LUFS'a eşitlenmeli. **Kulakla dinleyemem; Emre Bey dinlemeden girmesin.**
- Katman çözümü: vuruşsuz zemin + bizim `davul` örneklerinden tempo katmanı + `ugultu30` gerilimine bağlı alçak geçiren süzgeç. Telefon: +1 ses akışı. İş: orta.

**5d. Canavar:** `80 CC0 creature SFX` + `#2` (CC0, 160 ses, çoğu 48 kHz stereo, ortalama 0,6 sn) kısa inilti/yara için iyi; "cute/burp/alien" elenmeli. `Big scary troll sounds` ve `CC0 Deep Monster Roar` (CC0) iri canavara. LICH's Horror Voicepack (CC-BY 3.0) kısmen indi. Vuruş ve büyüde snd3 (V30) zaten iyi, yeni kaynak gerekmez.

## ÖNCE BUNU YAP
1. Bozuk açılış anlatımı + süre denetimi (küçük).
2. Altı yönlü CC0 patlama/duman/toz + tek çizim (orta): en büyük görsel sıçrama.
3. Zemine göre adım sesi (küçük).
4. Genel zindanda kırılan mobilya + 6 hazır model (orta).
5. Karo ışık haritası (orta).
6. VoxCPM2 ile karakter sesleri (orta, gece üretimi).
7. İki boss parçası + gerilim katmanı (orta, dinleme onayıyla).

## ELENENLER
- XTTS-v2 ve MMS Türkçe (ticari yasak), Orpheus/Trendyol/Kızagan (2–3 milyar parametre, ekran kartı ister): lisanslar ve boyutlar ikinci elden.
- F5-TTS Türkçe: kelime hatası 24,3 (arama özeti).
- SFXMint (7.335 ses, CC0 yazıyor): yapay zekâ üretimi, model lisans koşulu doğrulanmadı.
- Bullier's Gate, Large Monster, Haunted House: CC-BY-SA. Menacing Otherworld: bilim kurgu. Evil Awaits: 32 sn, tiz.
- Fantasy Interior Items: normal haritasız, 512 doku. Stilize raflar ve arabalar: çizgi film havası.

## AÇILAMAYAN / DOĞRULANMAYAN
- Telefonda hiçbir öneri ölçülmedi; hiçbir ses kulakla dinlenmedi.
- Mantaflow'u bu turda çalıştırmadım (Blender kurulu değil, indirilen kod çalıştırılmadı).
- FreyaTTS makalesi, Unity Labs sayfası ve CGHEVEN açılmadı. sketchfab.com sayfası 202 dönüyor, zorlanmadı; API düz çalıştı.
- İndirme sınırını aştım: klasör en çok 467 MB oldu, sildim, şimdi ~301 MB.

## ARASTIRMA_KAYDI SATIRLARI
| Kaynak | Lisans | Sonuç |
|---|---|---|
| github.com/JedBorseth/shooter (build_flipbooks.py başlığı, sixway.gdshaderinc, CREDITS.md:117) | şeritler CC0 | ADAY 1: altı yönlü patlama/duman/toz; Git LFS → media.githubusercontent.com |
| github.com/Liorsultan94/ra2 (flipbook.ts, fx_volumes.py, fx_pack.py; kısmen) | bulunamadı | yalnız yöntem: Three.js'te tek çizim, hareket vektörü, telefonda yarım boy |
| github.com/aki-null/MotionFrame | GPL-3.0 | dış araç: şeritten hareket vektörü; toz −%39, ağır dumanda kazanç yok (kendi ölçümümüz) |
| github.com/Alchemist0823/three.quarks | MIT | havuzumuz yeterli; yalnız yumuşak kesişim fikri |
| github.com/tigerfan/ashen-vigil | MIT | alev/huzme pahalı gürültüyle; alınmadı |
| github.com/vvanghelue/threejs-probe-gi | yok | yalnız yöntem: ışık sondası → karo ışık haritası fikri |
| Hoodgail/three-gpu-baker, pmndrs/react-three-lightmap | MIT | UV2 ister, rastgele haritaya uymaz |
| openbmb/VoxCPM2 + ggml-org/VoxCPM2-GGUF | Apache-2.0 | ADAY: yazıyla ses tasarımı, Türkçe, 48 kHz; işlemci hızı ölçülmedi |
| ozgurguler/ahenk-tts-tr; freyavoice/freya-tts-small; cloud0day3/antalia-mini | CC-BY-4.0; Apache; Apache | Türkçe yedekler; ilk ikisi tek ses, Antalia'nın ses çeşidi doğrulanmadı |
| api.sketchfab.com/v3/search + Objaverse | CC-BY | 119 önizleme, 14 GLB incelendi; sandık ×2, kasa, araba ×2, el arabası, mezar, kök, kaya, kütük ADAY |
| OGA footsteps-on-different-surfaces; 42-snow-and-gravel; footsteps-leather-cloth-armor | CC-BY 3.0; CC0; CC0 | ADAY: zemine göre adım |
| OGA node/83150, node/107840, wraiths-of-winter, rpg-foreboding-ambiance | CC-BY 4.0/3.0 | müzik adayı, dinleme onayı bekliyor |
| OGA 80-cc0-creature-sfx, 80-cc0-creture-sfx-2, big-scary-troll-sounds, cc0-deep-monster-roar | CC0 | canavar sesi adayı |
| archive.org KevinMacLeod_2019-04_Discography | CC-BY 4.0 | 1.350 parça; liste okundu, dosya sunucusu kapalı |
| HF flreey/sfxmint-cc0-sound-effects | CC0 yazıyor | yapay zekâ üretimi, elendi |

## AÇILMASI YARARLI SUNUCULAR
- `*.archive.org` (dosyalar `dn710706.ca.archive.org` gibi adreslerden geliyor): Kevin MacLeod'un 1.350 parçalık CC-BY orkestra arşivi (Gathering Darkness, Darkest Child, Unholy Knight, Grim Idol). Müzikte en büyük kazanç.
- `unity.com` ve indirme sunucusu: Unity Labs CC0 Houdini patlama, alev ve duman dizileri.
- `cdn.polyhaven.com`: model önizlemeleri; çıkrık ve merdiveni görmeden seçmemek için.
- `download.blender.org`: iki depo da Mantaflow'u resmî Blender sürümüyle kullanmış; biri dağıtım paketinin çöktüğünü yazıyor. `manta_shim.c` yamasına gerek kalmayabilir.
- `cgheven.com`: 27 CC0 alev şeridi (4K, arama özeti; doğrulanmadı).