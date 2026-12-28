# Araştırma raporu: teknik ve skill kolu (2026-12-25)

**Yöntem.** Depoların kaynağı indirildi ve okundu; üçüncü taraf kod çalıştırılmadı. Kendi oyunumuzu `tools/film/film.cjs` ile ölçtüm: Büyücü, dokunmatik, 915×412, kalite 2, TOHUM=11. Varlıkları geçici bir sunucuyla (7777) verdim, sonra kapattım. Depoda değişen dosya yok.
**Ölçümün sınırı.** Bu makinede ekran kartı yok. Çizim ve üçgen sayıları gerçek, telefondaki kazançlar TAHMİN. `public/game.js` 25 Aralık 05:17 derlemesi; HEAD ile birebir aynı olduğu doğrulanmadı.

## 0. Asıl bulgu: karenin çoğu gölgeye gidiyor
| Sahne (20 canavarla) | Ana çizim | Gölge çizimi | Yalnız güneş | Yalnız fener | Duranlar | Canlılar |
|---|---|---|---|---|---|---|
| d1 zindan | 114 / 274 bin üçgen | **181 / 491 bin** | 94 | 87 | 107 / 220 bin | 74 / 271 bin |
| ova | 122 / 313 bin | 95 / 266 bin | 95 | yok | 61 / 144 bin | 34 / 122 bin |

- Kasabada (tek ölçüm, canavarsız) gölge 114 çizimi 292'ye çıkarıyor.
- `client/main.js:778` telefonda gölgeyi iki karede bir çiziyor, ama güneş ile feneri AYNI karede. Zindanda kareler 114 / 295 / 114 / 295 çizim diye gidiyor. 60 FPS'i ağır kare belirler.

## 1. Three.js performansı: bizde olmayan 5 teknik
**1.1 Güneş ve fener gölgesini sırayla çizmek (küçük iş, ilk yapılacak)**
- Bugün: `main.js:778`; güneş `world.js:257`, fener `world.js:259`, ayarlar `world.js:439-440`.
- Kanıt: `node_modules/three/src/renderers/webgl/WebGLShadowMap.js`. Işık başına `shadow.autoUpdate===false && shadow.needsUpdate===false` ise o ışık atlanıyor. Gölge matrisi yalnız çizilen ışıkta yenileniyor, yani atlanan karede harita ve matris uyumlu kalıyor.
- Tarif: iki ışıkta `shadow.autoUpdate=false`. Her karede `shadowMap.needsUpdate=true`; çift karede `sun.shadow.needsUpdate=true`, tek karede `fener.shadow.needsUpdate=true`. Fener yoksa bugünkü düzen kalır.
- Beklenen: zindanda en ağır kare 295 → ~208 çizim (hesap, denenmedi). Ortalama yük aynı kalır, kare süresi düzleşir. Ek bedel yok.
- Risk: ısınma çizimi (`main.js:436`) iki ışığın da `needsUpdate`'ini açmalı, yoksa ilk karede gölge eksik olur.
- Kabul: ardışık 60 karede çizim farkı ≤10; koşarken çekilen filmde gölge titremesi yok.

**1.2 Duran gölgeyi saklayıp üstüne yalnız canlıları çizmek (orta iş)**
- Kanıt: last-stand (MIT) bunu köy ışığında yapmış: `src/world/moonShadow.ts` başlığı "duranlar bir kez çizilir, hareketliler kopyanın üstüne, derinlik ham GL ile kopyalanır". Motor değişince kaldırmışlar. `renderer.ts` (~satır 305) yorumunda, saklanan harita yanlışlıkla her kare çizilince karenin 1,3M üçgeninin 430 bini buraya gidiyordu.
- Tarif: güneş kamerasını (`world.js:598`) doku pikseli yerine 2 m'lik ızgaraya oturt. Hücre değişince duranları ikinci derinlik hedefine çiz. Öteki karelerde `blitFramebuffer` (DEPTH, NEAREST) ile kopyala, yalnız canlıları çiz. Three her seferinde `renderer.clear()` çağırdığı için kopyalama o çağrının yerine geçirilir.
- Yalnız güneşte işe yarar; fener kahramanla yürüdüğü için saklanamaz.
- Beklenen: ovada gölge 95 → ~34 çizim. Bedeli bir 2048² derinlik hedefi (~16 MB) ve kopyalama bant genişliği; karo tabanlı GPU'da net kazanç doğrulanmadı.
- Risk: kırılan nesne, eriyen duvar ve kapı değişince saklanan harita yenilenmeli.
- Yedek: kapsamı ±26'dan daraltmak.
- Kabul: aynı TOHUM ile önce/sonra fotoğraf farkı ≤%0,5; gölge üçgeni en az %40 az.

**1.3 Düşük çözünürlükte çizip zamansal büyütme: SGSR 2, iki geçişli (büyük iş, en büyük GPU adayı)**
- Bugün: TAA aynı çözünürlükte (`goruntu29.js:44`, hedef boyu `:83`). Küçültülen görüntü SON geçişinde düz örnekleme + 4 komşulu keskinlikle büyüyor (`:62-71`).
- Kaynak: github.com/SnapdragonGameStudios/snapdragon-gsr, BSD-3-Clause (LICENSE okundu). `sgsr/v2/include/glsl_2_pass_fs/sgsr2_upscale.fs` okundu: hesaplama gölgelendiricisi istemiyor, WebGL2'ye taşınabilir görünüyor.
- Üretici ölçümü (Snapdragon 8 Gen 3, 1260×2800 çıktı): 1,5 kat 1,107 ms, 1,7 kat 1,024 ms, 2 kat 0,905 ms.
- Beklenen: 1,5 katta sahne pikseli %44'e iner.
- Tarif: TAA'nın yerine iki geçiş. Hız zaten `:36-38`'de hesaplanıyor, ilk geçiş onu kullanır. Titreşim adımı 8'den 16-32'ye çıkar. Bizim `an` (hareketli yaratıkta geçmişi azaltma) korunur.
- Risk: ince silah ve parçacıklarda iz. BSD bildirimi CREDITS'e yazılmalı.
- Yedek: SGSR 1 (tek geçiş, 141 satır, 1240×576 girdide 0,16–0,48 ms), yalnız SON'daki büyütmenin yerine. **Önce bunu dene**, küçük iş.
- Mali tablet için Arm ASR (MIT): kendi tablosunda 2400×1080 için 2,0–5,3 ms, daha pahalı.
- Kabul: iç çözünürlük %67'de çekilen kare, bugünkü %100 ile yan yana ayırt edilmemeli; koşu filminde iz yok.

**1.4 Kırpılan nesnelerde matris gezintisini durdurmak (küçük iş)**
- Ölçüm: ovada 4.868 nesnenin 3.656'sı dünya ağacında, yalnız 460'ı görünür. `updateMatrixWorld` 0,73 ms, dünya ağacı atlanınca 0,18 ms. Kasabada 0,40 → 0,01 ms. Değerler bu sunucu işlemcisinde; telefonda daha yüksek olması beklenir, ölçülmedi.
- Neden: üç matris bayrağı kodda hiç kullanılmıyor (grep boş) ve `visible=false` gezintiyi durdurmuyor.
- Tarif: `client/cull.js:37`'de nesne kapanınca `top.updateMatrixWorld = () => {}`, açılınca `delete top.updateMatrixWorld` ve bir kez `updateMatrixWorld(true)`. `matrixWorldAutoUpdate=false` tek başına çocuk gezintisini kesmez.
- Risk: dışarıdan taşınan süs yerinde kalabilir; `scan` canlı nesneleri zaten ayırıyor.
- Kabul: aynı betikte ova ≤0,3 ms; fotoğraf aynı.

**1.5 GPU işini kareye yayan ısınma ve gerçek GPU süresi (orta iş)**
- Kanıt: the-lost-storm (MIT) `src/render/warm-up.ts`: kare başına 12 MB doku, 4 MB çizim maliyeti, aynı anda 6 gölgelendirici bağlama, görünürken 1. last-stand `tools/stalls/gpuWaits.mjs`: ana iş parçacığının GPU beklemesini adıyla buluyor, bütçe 500 ms.
- Bugün: ısınma toplu (`main.js:430-437`), doku yükleme `main.js:250`; bayt bütçesi yok.
- Tarif: `texFlush` kuyruğuna kare başına bayt sınırı ekle. Günlüğe `EXT_disjoint_timer_query_webgl2` varsa sahne, gölge ve son işlem süresini yaz; bugün "yavaş"ın gölgeden mi pikselden mi geldiği bilinmiyor.
- Risk: uzantının Poco'da açık olduğu doğrulanmadı; yoksa sessizce atlanmalı.
- Kabul: bölge girişinde 50 ms üstü kare sayısı yarıya iner.

**Ek (küçük):** `goruntu29.js:31` ve `:71`, `yuzey29.js:14`, `world.js:37` hâlâ `fract(sin(...)*43758)` kullanıyor. v20.1'de telefonda kırık yamaların nedeni buydu. MIX'teki sis gürültüsü `vnTex` dokusuna geçmeli. Bugün bozuk göründüğüne dair kanıtım yok.

**WebGPU/TSL kararı: ŞİMDİ GEÇME.**
- Belirtim (gpuweb `spec/index.bs`, `NavigatorGPU`) `gpu` özelliğini **[SecureContext]** sayıyor. Oyun `http://<telefon-ip>:7777` ile açıldığı için istemcilerde `navigator.gpu` olmaz. Bu, r187 ya da telefon desteğinden önce gelen engel.
- Uygulama durumu sayfası: Chrome Android 12+ Qualcomm/ARM'de var, Firefox Android bayrak arkasında, iOS 26'da var, Samsung Xclipse belirsiz.
- Three r187/r188'deki `MeshletDrawingPipeline`, `TileShadowNode`, r188 `Impostor` bu hatta ait. Yerel HTTPS olmadan denemek boşa iş.
- three.ez/instanced-mesh (MIT) `FrustumCulling`, `LOD`, `Skeleton` özellikleri: kırpma `cull.js`'te var. Geçiş `onBeforeCompile` yamalarımızı riske atar, önermiyorum.

## 2. Açık kaynak ARPG'ler: bizden iyi çözülen ne var
| Depo (hepsi MIT, son itme) | Okunan | Bizden iyi olan | Nereye girer |
|---|---|---|---|
| marginsystems/the-lost-storm, 25 Ara | `docs/simulate.md`, `tools/simulate-policies.json`, `sim/bot.ts` (ilk ~170 satır), `sim/threat.ts` (başı), `rl/README.md` | 3 oyuncu düzeyi × kurulum × tohum; rapor ortanca + p10/p90 | `test/bossduel.mjs`, `test/pace.mjs` |
| VictorZakharov/last-stand, 25 Ara | `moonShadow.ts`, `renderer.ts` gölge bölümü, `swarmBank.ts` (ilk 110), `tools/stalls`, `tools/lab/README` | kare takılmasının nedenini adlandıran araç; en yakın 16 düşman canlı iskelet, kalanı tek çizim | 1.2, 1.5 |
| iamlukethedev/The-Ninth-Vigil, 17 Ara | `CRITIC_RUBRIC.md` (tamamı), `tools/{guard,diff,sheet}.mjs` (başları) | puanlı görsel eleştiri + sayısal kare ölçümü | 4. bölüm |

- **Ağ:** değiştirmeye değmez. Ölçüm: ova + 20 canavar 1.786 bayt/kare × 20 Hz ≈ 35 KB/sn. Yalnız değişen alanlar gönderilse varlık verisi 1.467 → 438 bayt olur ama yerel ağda darboğaz bu değil. the-lost-storm'da okuduğum canlı protokol yalnız sığınak bölümü; dövüş ağı okunmadı.
- **Sürü tek çizimde:** last-stand yöntemi kendi motoruna bağlı. Bizde 20 canavar ana geçişe ~35 çizim ekliyor; 40+ canavar hedeflenirse düşünülmeli.
- **Yapay zekâ ve ganimet:** bu turda dövüş zekâsı ve ganimet kodunu derin okumadım; "bizden iyi/kötü" diyemem. Ninth Vigil `AI.js` zaten kayıtta.
- the-lost-storm'un pekiştirmeli öğrenme botu: ekran kartlı eğitim ister, elendi.

## 3. Claude Code skill, agent, MCP, plugin
**parallax-threejs: bulundu.** github.com/propersloth/parallax-threejs, v0.4.12, MIT, 24 Ekim, 1 yıldız.
- Yaptığı: sahne grafiği + konsol + piksel farkı. Komutlar `/checkpoint /diff /sweep /memcheck /replay`, alt ajan `shader-reviewer`.
- Çalıştırdığı: `.mcp.json` ile 4 sunucu: 3'ü `npx -y` (chrome-devtools-mcp 1.6.0, threejs-devtools-mcp 0.2.1, @playwright/mcp 0.0.78), 1'i gömülü Spector. Her Edit/Write sonrası `hooks/post-edit.js`; okudum, yalnız projeye `.parallax/pending-checkpoint` yazıyor, ağ çağrısı yok.
- Risk: npx paketlerinin içi okunmadı; Deno ister (README `curl | sh` öneriyor); projeye dosya kopyalar. README kendisi "kendi hattı olan profesyonele göre değil" diyor.
- **Karar: kurma, fikri al.** `scripts/check-shader-bindings.ts` mantığı (uniform/varying adı ve türü uyuşmazlığı) bizim "tek bozuk gölgelendirici bütün duvarları beyaz yapar" tuzağımıza uyuyor. Kendi `tools/golge_denet.mjs`'imiz yazılabilir: gerçek tarayıcıda bütün malzemeleri derletip `getProgramInfoLog` boş mu bakar (küçük iş).

**Mint "Three.js Games and 3D Sites by Mint": bulundu.** github.com/mintdotgg/mint-threejs-skills, `plugins/mint-threejs` v1.0.5, MIT, 24 Aralık, 129 yıldız.
- Çalıştırdığı: kanca yok. Tek uzak MCP `https://mcp.mint.gg/mcp/library`; README'ye göre arama sözcükleri ve model adı oraya gidiyor.
- İçeriği başlangıç kiti (küp yerine model, basit kontrol) ve 700 CC0 model; savaş/fantezi modelleri düşük poligonlu çizgi film. **Elendi.** Aynı depodaki tam sürüm Mint hesabı isteyen model üretimine bağlı.
- Tek yararlı parça: `inspect-threejs-canvas.mjs` (tamamı okundu): p5/p95 parlaklık, renk entropisi, kenar yoğunluğu.

| Aday | Lisans / son itme | Ne okundu | Karar |
|---|---|---|---|
| ndragun92/gamedev-craft | MIT, 23 Ara, 381 yıldız | audit, frame-pacing, loading, encounters, loot | **EN İYİ.** Metinden ibaret, ağ yok, `tools/install.py` gereksiz. audit'in "Gözlendi / İzlendi / Çıkarıldı / Denenmedi" etiketi ve sıfırlama-saat-kayıt taraması `denetle` ajanına eklenmeli |
| RNT56/agent-skill-blender-export-three.js | MIT, 20 Kas, 1 yıldız | SKILL.md tamamı | Kapı fikri iyi (boş bake, negatif ölçek, köken tabanda değil, döşenmeyen doku). `tools/gt/b30/paket.mjs`'e hata kodu olarak eklenebilir; depo 220 MB, kurma |
| gamedev-skills/awesome-gamedev-agent-skills | Apache-2.0, 20 Ara, 18 bin yıldız | performance-optimization (büyük bölümü) | Unity/Godot ağırlıklı; bize yeni bilgi az. Yedek |
| michaelheina/threejs-cinematic-skill | MIT, 10 Ara | dosya listesi ve betik taraması | tek sahne sineması, oyun değil |
| cesartevisual/threejs-skills | MIT, 23 Ara | dosya boyları | 15–25 satırlık genel özetler, elendi |
| op7418/guizang-game-skill | AGPL-3.0 | lisans, dosya listesi | lisans nedeniyle elendi |

- Resmî eklenti dizininde (316) ve topluluk dizininde (2.272) ad/açıklama taraması bu iki eklentiyi vermedi; Three.js ARPG'ye uyan başka eklenti de çıkmadı.

## 4. Otomatik görsel kalite ve denge denetimi
**4.1 Kare ölçüm kapısı (küçük–orta).** Bugün: `tools/qa.cjs` çizim, üçgen, sızıntı ve hata sayıyor; **görüntüye hiç bakmıyor**.
- Kanıt: `sheet.mjs` ayrımı: sert kural (ortalama <0,05 siyah ekran, >0,5 fazla parlak, <90 renk kovası dokusuz) yapıyı durdurur; öneri kuralı (p01>0,06 kalkık siyah, p99<0,72 parıltı yok, sapma<0,13) yalnız uyarır.
- Tarif: `film.cjs` ile 6 sabit sahne (TOHUM, durmuş saat), kendi `tools/kare_olc.mjs`'imiz, 3×3 bölgeli fark + değişen kutu. Eşikler onaylı karelerimizden çıkarılmalı; kayıttaki D4 ışık ölçümü (,11–,165) onların 0,16–0,34 hedefinden koyu.
- Telefon bedeli yok. Risk: `film.cjs` iki koşuda birebir aynı kareyi veriyor mu, doğrulanmadı; önce bu ölçülmeli.
- Kabul: bilerek bozulan bir duvar gölgelendiricisi HATA verir, değişiklik yokken temiz geçer.

**4.2 Puanlı görsel eleştirmen (küçük).** 10 eksen + "anında kalır" listesi + "varsayılan görüş: değil" ilkesi. Kendi sözlerimizle `denetle.md`'ye girer; metin kopyalanmaz.

**4.3 Denge: tek refleks yerine üç oyuncu (küçük).** Bugün `bossduel.mjs:16` tek değer: 0,35 sn tepki ya da hiç kaçmama; 4 tohum, ortalama.
- Tarif: dikkatli 0,1 / ortalama 0,4 / zayıf hiç; iksir eşiği %50 / %30 / %15. Ortalama yerine ortanca + p10/p90, ≥12 tohum, "hiç kazanamayan ya da hiç ölmeyen" bayrağı.
- Bedel: koşu yaklaşık 3–4 kat uzar (tahmin).
- Kabul: her boss için "ortalama oyuncu kazanır, zayıf oyuncu zorlanır" tek satırda görünür.

## 5. Bağımlılıklar
| Paket | Bizde kurulu | En son | Karar |
|---|---|---|---|
| **ws** | 8.23.1 | 8.23.4 (18 Ara) | **HEMEN.** 8.23.2 ve 8.23.4 sürüm notlarında 4 uzaktan çökertme/bellek açığı: GHSA-rx28-c24h-x234, -w7p6-25gg-jppr, -8862-65x6-997w, -25qv-j4h4-x525. Yalnız `server/node.js:9` kullanıyor (PC/masaüstü sunucu). `perMessageDeflate:false` olduğu için açma açığı büyük olasılıkla bizi tutmaz; danışma metinleri okunmadı |
| three | 0.187.0 | 0.188.0 (21 Ara) | **BEKLE.** `HemisphereLight` artık PBR yüzeye yansıma ekliyor (paketin `lights_pars_begin` farkı okundu). `world.js:256` onu her bölgede kullanıyor, bütün oyunun ışığı değişir. WebGL tarafında bize kayda değer hız yok; `Skeleton.js` farkı yalnız açıklama. Metin yamalarımız (`onBeforeCompile`) düz metin taramasında kırılmıyor; şablon dizgeler taranmadı |
| esbuild, meshoptimizer, @gltf-transform/core | 0.28.2 kurulu, ^1.3.0, ^4.5.1 | aynı | güncel |

- Kurulu r187'de duran fırsat: `examples/jsm/lighting/LightProbeGridWebGL.js`, WebGL'de pişen dolaylı ışık ızgarası (küresel harmonik, 3B doku). Meşale renginin taşa sıçraması için aday. Yalnız başı okundu, telefon bedeli bilinmiyor; 1.1–1.3'ten sonra tek odada denenir.

## Önce bunu yap
1. ws 8.23.4 (küçük). 2. Gölgeyi sırayla çiz, 1.1 (küçük). 3. Kırpılanın matrisini durdur, 1.4 (küçük). 4. Kare ölçüm kapısı + üç oyunculu denge, 4.1 ve 4.3. 5. GPU süresini günlüğe yaz, 1.5; telefondan sayı gelsin. 6. Sayı pikseli gösterirse SGSR 1, sonra 2; gölgeyi gösterirse 1.2.

## Öteki kollara tek satırlık notlar (yalnız ad ve lisans etiketi görüldü, içerik okunmadı)
- **Ses:** ACE-Step 1.5 (MIT, müzik); alexturkey/voxcpm2-turkce-ses-tasarimi, canberk7/ema-lightning, freyavoiceai/FreyaTTS, ahenk-turkish-tts (depo lisansı Apache-2.0; model ağırlığının lisansı ayrıca bakılmalı).
- **Yüz/saç:** met4citizen/HeadAudio (MIT, sesten dudak), naver/anny (Apache-2.0), HF hyz317/HairDeck (Apache etiketi).
- **Model/ışık:** HF codepawl/smithsonian-3d-glb ve leodriesch/open-hdri-1k (CC0 etiketi).
- **Hareket:** Bath Üniversitesi "Touché" kılıç dövüşü kaydı (researchdata.bath.ac.uk/754) ve OSU ACCAD; ikisi de ağda kapalı, lisans görülmedi.

## ARASTIRMA_KAYDI satırları
| Kaynak | Lisans | Sonuç |
|---|---|---|
| Kendi ölçümümüz: gölge payı (film.cjs, TOHUM=11) | — | zindan 114 ana + 181 gölge çizimi; ova 122 + 95 |
| github.com/SnapdragonGameStudios/snapdragon-gsr | BSD-3 | ADAY: sgsr1 mobil .frag yedek, sgsr2 iki geçişli ana aday; sgsr2_upscale.fs okundu |
| github.com/arm/accuracy-super-resolution-generic-library | MIT | README okundu; 2,0–5,3 ms, Mali yedeği |
| github.com/agargaro/instanced-mesh, batched-mesh-extensions | MIT | README + dosya yapısı; kırpma bizde var, gerek yok |
| the-lost-storm: docs/simulate.md, simulate-policies.json, warm-up.ts | MIT | ADAY: üç oyuncu düzeyi, bayt bütçeli ısınma |
| last-stand: moonShadow.ts, tools/stalls | MIT | ADAY: saklanan duran gölge, GPU bekleme ölçümü |
| The-Ninth-Vigil: CRITIC_RUBRIC.md, sheet/diff/guard.mjs | MIT | ADAY: kare ölçüm kapısı |
| github.com/propersloth/parallax-threejs | MIT | incelendi; kurulmaz, gölgelendirici bağ denetimi fikri alınır |
| github.com/mintdotgg/mint-threejs-skills | MIT | incelendi; çizgi film modeller + uzak MCP, elendi |
| github.com/ndragun92/gamedev-craft | MIT | ADAY: audit kuralları denetle ajanına |
| github.com/RNT56/agent-skill-blender-export-three.js | MIT | yalnız SKILL.md; kapı kodları fikri |
| three r186–r188 geçiş kılavuzu + r187/r188 sürüm notları | MIT | r188 bekletildi: HemisphereLight yansıması ışığı değiştirir |
| gpuweb belirtimi | — | WebGPU güvenli bağlam ister; http LAN'da yok |
| ws 8.23.2–8.23.4 sürüm notları | MIT | 4 güvenlik düzeltmesi, güncelle |

## Açılması gereken sunucular
- Ağ izni yok: polyhaven.com, cdn.polyhaven.com, ambientcg.com, sketchfab.com, reddit.com, developer.mozilla.org, researchdata.bath.ac.uk, accad.osu.edu, steamcommunity.com. itch.io 403.
- api.github.com'da depo araması çalışıyor, tek depo sorgusu bu oturumda kapalı; açık web sayfaları ve arşiv indirmesi kullanıldı.

## Doğrulanmayanlar
Bütün telefon ms/FPS kazançları; SGSR'nin WebGL2'de derlenmesi; Poco'da GPU süre uzantısı; ws açıklarının bizi tutup tutmadığı; `film.cjs` karelerinin birebir yinelenmesi.
[MÜDÜR NOTU] Güncel dalda (8f4b9b2) Optimum'da (q=1) güneş gölgesi zaten kapalı, tek gölge fener; 1.1 yalnız q>=2'de kazandırır. "Matris bayrağı hiç kullanılmıyor" güncel dalda tam doğru değil (assets.js, portre31.js). WebGLShadowMap.js:170 ışık başına atlama doğrulandı.
