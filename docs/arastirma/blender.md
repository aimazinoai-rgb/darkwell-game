> Not: aşağıdaki `/tmp/.../scratchpad/...` yolları eski oturumundur, artık yok. Kanıt görüntülerinden saklananlar: `docs/img/arastirma/`; betikler `tools/arastirma/`, `.claude/skills/baba-blender/scripts/`.

# 5. KOL: BLENDER YETENEĞİ — çalışan araçlar ve bulgular
Kök: `/tmp/claude-0/s/188944502606/scratchpad/piyasa/blender/` (aşağıda **B/**). Yetenek: `B/skill/SKILL.md` + `B/skill/scripts/` (12 dosya, hepsi bizim yazımımız). Depoya yazılmadı, üçüncü taraf kodu çalıştırılmadı. Tek dış paket, projenin de kullandığı npm `ktx2-encoder` (MIT); scratchpad'e kuruldu.
Kareler Blender çizimidir. **Hiçbir şey oyunun içinde ya da telefonda denenmedi**; telefon bedelleri üçgen, doku ve çizim sayısından tahmindir.

## 1. Bugünkü hattımız (okunan: b29/lib.py, ayi.py, paket.mjs; b30/esya.py ilk 70 satır; yuz31/sac.py, doku.py 95-135; gaz29_ciz.py; client/kirik28.js)
- PyPI'de en yeni bpy **5.3.1** (Python 3.13); ekransız kuruldu ve çalıştı.
- Teknik: numpy ile kafes + `sculpt()` → yüksek modelden düşüğe Cycles pişirme (`b29/lib.py:168`).
- Zayıf yerler:
  - Gövde %17'ye sadeleşiyor (`ayi.py:17`), kürk ayrıntısı yalnız dokuda kalıyor.
  - Saç şeridi .012-.017 m; telin kök kalınlığı 2048'lik çizimde 4 piksel (`sac.py:13`).
  - Kırık parçalar içi boş kabuk: iç yüz aynı üçgenin ters sarımı (`kirik28.js:16`).
  - Efekt şeridinin ışığı pişmiş, sahne ışığını almıyor; kareler arası düz `mix` (`client/gaz.js`).
- **Yeni tuzak:** pip bpy'de meshopt kitaplığı yok, oyun glb'miz Blender'da açılmıyor. Dışa aktarırken KTX2/meshopt seçeneği **hatasız geçiyor ama dosyaya girmiyor** (denendi: 0 KTX2). `coz.mjs` ve `paketle.mjs` bu döngüyü kapatıyor. Gidiş-dönüş masada denendi, animasyon bozulmadı (`B/kare/geri.png`).

## 2. Araçlar
| Araç | Durum | Süre | Kare | Kapattığı eksik |
|---|---|---|---|---|
| `cek.py`: 4 açı, oyun açısı, kil, telefon boyu | çalıştı | 11-17 sn | `B/kare/cek_b29_ayi.png`, `cek_b29_gorvan.png` | modele oyuna girmeden bakış |
| `denet.py`: üçgen, doku, ters normal, iskelet, düz yüzey | çalıştı, 34 b29 modelinin hepsinde | 3-4 sn | `B/kare/duz_b29_gorvan.png` | düz yeri pembe gösterir |
| `serit.py`: klip şeridi | çalıştı | 3-8 sn | `B/kare/cokus.png` | klip denetimi |
| `parcala.py`: içi dolu kırık + Bullet | çalıştı (masa, sandık, fıçı, kasa; işkence askısında yalnız betik bitti, karesine bakılmadı) | 1-2 sn | `B/kare/parca/ikisi.png`, `B/kare/kasa.png` | mobilya kırılması |
| `cokus.py`: boss çöküş klibi | çalıştı (Gorvan, Azgarath) | 4-5 sn | `B/kare/cokus.png` | hazır ölüm klibi |
| `sac_karti.py`: ince saç dokusu | çalıştı | 4 sn | `B/kare/sac/kiyas.png` (sol bizim, sağ yeni) | kurdele saç |
| `tuy.py`: ağdan kürk | çalıştı (ayı) | 1 sn | `B/kare/cek_ayi_tuy.png` | tek parça yüzey |
| `duman.py --tur patlama`: 6 yönlü ışık + hareket vektörü | çalıştı | 30-36 sn | `B/kare/duman/patlama_tablo.png` | düz patlama |
| `duman.py --tur duman` | **TASLAK**, biçimi zayıf | ~25 sn | `B/kare/duman/duman_tablo.png` | — |
| `duman.py --tur toz` | **hiç çalıştırılmadı** | — | — | — |
| `coz.mjs`, `paketle.mjs` | çalıştı | ölçülmedi | — | meshopt/KTX2 engeli |

**Denetçinin bulduğu model kusurları (telefon boyunda düz alan, oyun açısı / üstten):**
- Gorvan %33,8 / %31,3: satır ağzı ve önlük bomboş. Mantar %13,5 / %26,4. Savaş Ağası %10,8 / %11,1. Vorthax üstten %11. Minotor %9,9.
- Sıfır alanlı üçgen (NaN normal riski): Mantar 1856, Gorvan 856, Ysolde 824, Hrimvald 756, Kor Adam 488.
- Savaş Ağası 49.714 üçgen, Moragh 38.642.
- **Sınır:** denetçi ayının "tek kabarcık" sorununu sayıyla yakalayamadı (kürk öncesi 0,071, sonrası 0,070). Bunu yalnız `cek.py`deki "kil USTTEN" karesi gösteriyor.

## 3. Zayıf yerler: seçenek, tarif, bedel, kabul
**A. Mobilya kırılması** — en iyi: `parcala.py`; yedek: bugünkü `kirik28.js`.
1. `coz.mjs`. 2. `parcala.py --n 12 --lif 2.5` (taşta 1). 3. `serit.py` ile bak. 4. Kırık glb kendi dokusunu taşımasın, sağlam modelinkini kullansın (bugün masada 509 KB'a karşı 832 KB). 5. `client/main.js:406` 'break' olayında vuruş karesinde takas. 6. Sunucu tarafı `server/sim.js:61`; masa ve rafın kırılabilir sayılması ayrı iş.
- Bedel: 1 çizim, 12 kemik, 3-5,5 bin üçgen, 2 sn. İş: orta.
- Risk: t=0'da ince yarık var, takas geç kalırsa görünür; yön klipte sabit (nesne döndürülür).
- Kabul: parçalar dolu, yere batma ≤1 cm, telefonda kare süresi değişmez.

**B. Boss çöküşü** — en iyi: `cokus.py`; yedek: `ceset29.js`i bosslara açmak.
1. Boss glb'sini çöz. 2. `cokus.py --klip Hit --it 0 1.5 .2`. 3. `serit.py`. 4. Klibi b29 hattına ekle. 5. Ölümde 'Cokus' oynat, 2,4 sn süreyi `s.boss`'tan oku.
- Bedel: çalışma anında hazır klip kadar. Azgarath 1,74 → 0,72 m yığıldı; Gorvan diz çökmüş kaldı (1,53 → 0,88 m). İş: küçük-orta.
- Risk: dört ayaklı ve ejderha denenmedi; yan yatış için `--it` ayarı gerekir.
- Kabul: 6 insansı bossun şeridinde bükülme hatası yok, batma ≤1 cm.

**C. Kürk ve tek parça yüzey** — en iyi: `tuy.py`; yedek: `ayi.py:49`da sırt tutamlarını artırmak.
- Tarif: çöz → `tuy.py --adet 620 --boy .15 --en .017` → `cek.py` → `paketle.mjs`. Kürk yalnız gövde adasına dikilir, buz ve dişe değmez.
- Bedel: +2.480 üçgen (6.184 → 8.664), yeni doku/çizim yok; dosya 1,82 → 1,93 MB. Kalabalıkta sadeleştirilmiş hâli gerekir. İş: küçük.
- Kabul: "kil USTTEN" karesinde omuz, sırt ve bel ayrı okunur.

**D. Patlama ve duman** — en iyi: 6 yönlü ışık + hareket vektörü; yedek: `gaz29.py` + `gaz29_ciz.py`.
1. `duman.py`. 2. a/b/v dokularını KTX2 yap. 3. `client/gaz.js` gölgelendiricisine 6 yönlü ağırlık (`duman_bak.py` içindeki `isikla`). 4. En yakın iki ışığı ver. 5. Düz `mix` yerine vektörle kaydırılmış iki örnek.
- Kanıt: alt sırada düz geçişte çift kenar var, vektörle yok; üst sıralarda aynı duman meşalede turuncu, zehirde yeşil.
- Bedel: şerit başına 1020 px'lik 3 doku (v küçültülebilir), piksel başına 6 okuma (bugün 4). Dolgu maliyeti telefonda ölçülmeli. İş: orta.
- Risk: son karelerde duman kutunun üstüne ve yanına değip kesiliyor; oyundan önce kutu büyütülmeli.
- Kabul: aynı efekt iki farklı ışıkta farklı görünür, Optimum'da 60 FPS.

**E. Saç** — en iyi: `sac_karti.py` dokusu; yedek: şerit enini .008'e indirip sayıyı artırmak.
- `yuz31/disa.py:25` `tutamdoku` yerine `sac.png`, taban 0-2, dış kat 3-7. `sac_veri.png` yön kanalı saç parlaması için; `sac.json` mip çarpanları.
- Bedel: aynı üçgen, aynı doku boyu. İş: küçük. Yakında fark açık, telefon boyunda küçük. Deneme küre üzerindeydi, gerçek kahramanda denenmedi.
- Kabul: yüz yakın çekiminde uçlar tel tel, 110 pikselde saç erimiyor.

**F. Silah/zırh benzerliği: ARAÇ YAZILMADI.** Öneri: `denet.py`ye siluet kıyası, sonra `b30/esya.py`de aile başına ayrı siluet. İş: büyük.

## 4. Okunan Blender yetenek/MCP depoları
| Depo | Lisans, son güncelleme | Sonuç |
|---|---|---|
| majidmanzarpour/blender-game-skills (330★) | MIT, 2026-12-03 | En yararlısı. SKILL.md ilk 110, validate.py ilk 200, bake_maps.py ilk 200, review_render.py ilk 160 satır okundu. Alınan fikir: her aşamada telefon pikselinde kare ve ölçü. Ekransız çalışacak biçimde yazılmış |
| EL4CTEO/blender-skills (7.513★) | MIT, 2026-12-23 | 5.x API tablosu, simülasyon SKILL.md, qa_check.py 60-289 okundu; ada bazlı ters hacim testi iyi fikir |
| MartinRapcan/blender-claude-skill (5★) | MIT, 2026-11-13 | Tuzak listesi okundu, 5.x maddeleri alındı |
| ahujasid/mcp-for-blender (41.333★) | GPL-3.0, 2026-12-21 | README parçaları ve `addon.py:2684` okundu: açık Blender içinde `exec`; telemetri isteğe bağlı. Bizde gereksiz |
| arjun988, capybala18, nirholas | MIT / MIT / Apache-2.0 | İndirildi, yalnız dosya listesi ve tehlikeli çağrı taraması; **içerikleri okunmadı** |

"Satır satır" okuma yalnız yukarıda yazılan aralıklarda yapıldı.

## 5. Sürüm, eklenti, CC0 kaynak
- Blender 5.3, 10 Kasım 2026'da çıktı (arama özeti). Bize yarayan: glTF'te KTX2/meshopt (pip'te çalışmıyor), SDF ızgara düğümleri (`GeometryNodeSDFGridBoolean/Fillet`; ekransız listede görüldü, denenmedi). Resmi notlar kapalı; API farkları EL4CTEO tablosundan.
- extensions.blender.org: 1.745 kayıt. İlgililer: `cell_fracture` 0.2.1, `better_ragdoll` 1.0.0, `h_style_rbd_nodes` 1.0.2, `bulletproof_retarget` 1.3.5, `hair_net` 1.0.0. Hepsi GPL-3.0+; yalnız tanıtım satırı okundu, kod okunmadı. İlk üçünün işini kendi betiklerimiz görüyor.
- Blender Studio Human Base Meshes 1.4.1 (49 MB): arama özetine göre CC0; dosyası download.blender.org'da duruyor, indirilmedi. Studio'nun ayrı "base-meshes" sayfasında "License CC-0" yazısını gördüm. MakeHuman gövdemiz varken öncelik düşük.
- Rigify pip bpy'de var, denenmedi. Kumaş, prosedürel zindan/ağaç ve Poly Haven .blend **araştırılmadı**.

## 6. Önce bunu yap
1. Yeteneği `.claude/skills/baba-blender/` altına al, `denet.py`yi yeni model kapısı yap (küçük).
2. Sıfır alanlı üçgenleri ve Gorvan'ın satır/önlük düzlüğünü düzelt (küçük).
3. `cokus.py` ile insansı bossların ölümü.
4. `tuy.py` ile ayı, kurt, trol. 5. `parcala.py` ile Mahzen mobilyası. 6. 6 yönlü patlama. 7. Saç dokusu.

**Elenenler:** MCP köprüleri (açık Blender ister, sınırsız `exec`); pip Mantaflow (kayıtta bozuk, yeniden denenmedi); cell_fracture (kendi kesicimiz yeterli); scenario-labs eklentisi (tanıtımına göre üretken yapay zekâ hizmeti; hesap/ücret koşulu doğrulanmadı).

## 7. ARASTIRMA_KAYDI satırları
| Kaynak | Sonuç | Durum |
|---|---|---|
| pypi bpy 5.3.1 (yeniden) | meshopt/KTX2 kitaplığı YOK: oyun glb'si açılmaz, dışa aktarma sessizce sıkıştırmaz → `coz.mjs`/`paketle.mjs` | denendi 2026-12-25 |
| github majidmanzarpour/blender-game-skills | MIT; telefon pikselinde kapı fikri; validate, bake_maps, review_render kısmen okundu | fikir alındı |
| github EL4CTEO/blender-skills | MIT; 5.x API tablosu, simülasyon, qa_check 60-289 | fikir alındı |
| github MartinRapcan/blender-claude-skill | MIT; gotchas.md | fikir alındı |
| github ahujasid/mcp-for-blender | artık GPL-3.0; açık Blender'da `exec` | elendi |
| github arjun988/blender-skills, capybala18/capybala-bpy-skill, nirholas/blender-mcp | yalnız dosya listesi | okunmadı |
| extensions.blender.org | 1.745 kayıt; kırma/bez bebek/aktarma eklentileri GPL-3.0+ | kendi betiklerimiz yeterli |
| Blender Studio Human Base Meshes 1.4.1 | CC0 (arama özeti) | indirilmedi |

## 8. Kapalı sunucular
- `developer.blender.org`: resmi 5.0-5.3 sürüm notları (glTF, saç, geometry nodes). Kazanç: orta.
- `cdn.polyhaven.com`, `dl.polyhaven.org` (521): .blend ve doku indirme. Kazanç: orta.
- `studio.blender.org`: curl ile açılıyor, WebFetch'te çözülmüyor. Kazanç: düşük.
- `www.blender.org`, `projects.blender.org`: 403, zorlanmadı.