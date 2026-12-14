# Baba Masalları — proje rehberi (Claude Code)

## Kullanıcı kuralları (istisnasız)
- Kullanıcıya **"Emre Bey"** diye hitap et, **Türkçe** yaz.
- Soru sorman gerekirse **yalnızca seçmeli** sor (AskUserQuestion aracı; "Önerilen" seçenek ilk sırada).
- Minimum token, maksimum verim; kısa ve düzenli raporla. Teslimat = çalışan APK (`out/BabaMasallari_Sunucu.apk`).
- Her araştırma kaynağını `docs/ARASTIRMA_KAYDI.md`'ye yaz; aramadan önce oraya bak, aynı yere tekrar bakma.
- Hedef: Diablo / Grim Dawn / MU kalitesi, en az 60 FPS. Parti XP paylaşımı korunur. Boyut sorun değil (hedef ~750 MB; dolgu değil, gerçek içerik).
- **Etkileşimli çalış:** her karar noktasında seçmeli soru (Önerilen ilk); her geliştirmeden sonra **`./tools/qa.sh`** (derleme + testler + sunucu hata günlüğü + tarayıcıda çökme/kopma/GPU sızıntısı/telefon bütçesi) çalıştır, sonucu raporun başına TAMAM/UYARI/HATA olarak yaz; HATA varsa teslim etme, önce düzelt. Ölçüt: Poco F8 Ultra'da kasma ya da kopma varsa sorun bizdedir.
- **Hiçbir geliştirme oyunun görsel ve oynanış zevkini/kalitesini bozmamalı** (performans/bellek düzeltmesi dahil: görüntü ve his aynı kalır).
- Kalite ayarı yalnızca çözünürlüğü ve efekt yoğunluğunu değiştirir; görünüm (model, doku, renk) her cihazda aynı kalmalı.

## Ana hedef (Emre Bey)
Diablo Mobil + Grim Dawn + MU Online birleşik tarz ve dinamikler; **orta zorlukta** combat, herkes keyif alarak oynasın (normal orta, kabus kademeleri zor).

## Proje
LAN çok oyunculu ARPG. Sunucu bir Android APK içinde çalışır (Poco F8 Ultra); istemciler tarayıcıdan `http://<telefon-ip>:7777` ile bağlanır (PC, Samsung tablet Mali-G57, GTX 1080 PC).
- `server/sim.js` — tüm oyun mantığı: canavar YZ'si; bosslar (`bossBrain`, `BOSS_SIG` boss başına imza mekanik, `bossAdapt` uyarlanır mod); ganimet, parti, skill.
- `server/node.js` PC sunucusu, `server/android.js` APK içi sunucu.
- `shared/data.js` — VERSION, sınıflar, skiller, itemler, ırklar. **Her sürümde VERSION'ı artır.**
- `client/` — Three.js r187 istemci (`main.js`, `world.js`, `assets.js`, `fx.js`, `ui.js`, `forge.js`, `icons.js`). `public/` derlenmiş istemci ve varlıklar (KTX2, glb).
- `android/server/` — sunucu APK kaynağı. `android/kul.jks` **imza anahtarı: asla silme ya da değiştirme** (yoksa telefondaki oyun güncellenemez).

## Komutlar (Git Bash)
- Derle: `./build.sh`
- Test: `node --test test/sim.test.mjs` (hepsi geçmeli). Denge: `node test/balance.mjs 60`
- Yerel sunucu: `KUL_DEBUG=1 node dist/server.cjs --sunucu --acma` → tarayıcıda `http://localhost:7777`
- APK: `./apk.sh <versionCode> "sürüm notu"` (son APK kodu **37** = 10.2.0; sıradaki APK kodu **38**; VERSION satırını grep ile bul, satır numarasıyla değiştirme)
- Telefona kur (USB hata ayıklama açık): `adb install -r out/BabaMasallari_Sunucu.apk`
- Tarayıcı duman testleri (gerçek GPU, Playwright; önce yerel sunucu açık olmalı): `python tools/dev/probe2.py d3 1` (bölge, kalite 0-3; görüntü `shots/` klasörüne). Diğerleri: `sk.py` skill efektleri, `races.py` portreler, `panel.py`, `create.py`, `tri.py` üçgen sayımı.
- Varlık araçları: `tools/gt/` (KTX2 kodlayıcı, doku sıyırma, skill ikonu üretici).

## Bekleyen işler (Emre Bey'in listesi)
**v10.7 durumu (2026-12-06):** zindan katları/tuzak/süs, efsanevi mücevherler (LGEMS), beceri değiştiren efsaneviler (LEGENDS cls/sk/rep, castSkill echo), açık dünya olayları (curse/goblin/hero/ritual/wboss), 7 perde hikâye (STORY/ACTS, OLD_QUESTS göçü), kişiye/partiye özel zindan örneği (dungeonKey), yeni lav gölgelendiricisi. Teslim: güncelleme zip'i (APK 36 üstüne, değişen dosyalar `git diff --no-renames --name-only --diff-filter=AM 8265f55 HEAD -- public` (--no-renames şart: yoksa taşındı sayılan dosyalar zipten düşer) + sim.bundle.js + sim.html + version.json; telefonda "Güncelleme Yükle"). SendUserFile sınırı 400 MiB (zip -9 kullan, kullanılmayan müzikleri çıkar); GitHub Release bu oturumda yasak.
**v13 (2026-12-06):** 10 sınıf (necro, crusader, monk, bloodknight, tempest, druid eklendi; tools/gt/newicons.py ikon), ULT (R), yük (ch), yoldaşlar (summon/ally), Kül Kralı + d7 Kül Tahtı, gizli mağara (cave, single), Dönüştürme Kazanı, göksel güçler (dev procs), yer sisi, 0 A.D. müzik + 0 A.D./Wesnoth ses (tools/gt/sfx_v11.py), ova seviye eşitleme. Denge: test/balance.mjs (10 sınıf), test/farm.mjs.
**v13.1:** 0 A.D. gerçekçi hayvan modelleri (tools/gt/zad.mjs; kurt, mastiff, domuz, ayı, kutup ayısı, kaplan → hound/bee/spikyblob/monkroose/yeti/dino/dragonling), kedi/domuz ses aileleri, sınıf imza efektleri (fx.motif).
**v14 (2026-12-08):** Unvanquished fantastik canavarları (tools/gt/iqe.mjs, unv_*), canavar itişmesi (sim separate), adım boyuna bağlı animasyon hızı, dinamik çözünürlük + hasar sayısı birleştirme + etiket sınırı, element kombo (D.COMBOS, hitMon), Nekromant cesetleri (z.corpses, takeCorpses), açık dünya (REGIONS/FACTIONS/LORE/SIDEQ, setupWilds, kamp→karakol, bölge kapıları, Nemesis), Normal kademede seviye kapısı yok, sınıf imzası (assets CLASS_SIG).
**v14.1:** sunucu çökme koruması (ServerService onRenderProcessGone + 15 sn donma bekçisi + ApplicationExitInfo günlüğü; MainActivity güncellemeyi birleştirir) → hafif APK `./apk_slim.sh 38` (içerik live/'dan, APK sürümü 0.0.0); istemci TAKILMA/FPS → sunucu günlüğü (clog); element rünleri (skillMods 3-4), ganimet filtresi + otomatik toplama + titreşim, hedef oku (goal), kapalı bölgeye yol (carveRegion), araştırma raporu docs/ARASTIRMA_V14.md.
**v15:** kritikte durma/sarsıntı kısıtı + düzgün sarsıntı (doku titremesi), ganimet önbelleği (DC/keep), BLOK yığılması, Kanlı Kuyu haftalık boss (ZONES.raid, raidboss, RAID_WEEK, p.wkRaid), aile elit özellikleri (FAM_AFFIX/MON_FAM), akıllı ganimet (genItem cls, smartBase, GOOD_AFF), boss efsanevi garantisi + Kadim, öğrenilmemiş yuva düzeltmesi (barOf), beceri paneli 2x2 rün, denetim düzeltmeleri (adm_gold sınırı, kullanılmayan sesler).
**v16:** ses tasarımı tools/gt/sfx_v16.py (c_/i_ element sesleri, Flare+Freedoom canavar sesleri); cast/hit/proj fx'e el alanı; main.sndEl; fx.elemFx (element isabet/iz/patlama), beyaz rün mührü kaldırıldı, element yer izleri.
**v17:** tools/gt/sfx_v17.py (v_unv0-4 canavar sesleri, katmansız i_/c_, amb_swamp/ice/crypt/lava/ash/town2), audio.js EQ+kısa yankı+DRY+14 ses sınırı+duck, AMB_THEME. Kasaba ağır: 1000 çizim / 1,8M üçgen (FPS ~45) → sıradaki optimizasyon.
**v17.1:** cihaz bağı (join dvc/host; data.dvc, yönetici data.srvDvc = sunucu cihazı; yalnız sunucu cihazı her hesaba girer ve yönetici olur; adm_unbind), ayarlarda bağlantı adresleri + hotspot/Tailscale yardımı.
**v17.2:** hafif sunucu APK 38 (`./apk_slim.sh 38`, içerik live/'dan; güncelleme zip'leri BİRLEŞTİRİLİR) + tam içerik 2 parça (out/BabaMasallari_icerik_*_parca1/2.zip); oyuncu APK 101 (android/client, KD.deviceId kalıcı kimlik; apk/BabaMasallari_Oyun.apk GitHub'da, sunucuda live/apk/KulDiyari.apk); dvcV=2 tek seferlik bağ sıfırlama, dvc0 geçişi, kahraman listesi yalnız sunucu cihazında, kopunca otomatik yeniden giriş. Son APK kodu artık **38** (hafif); sıradaki 39.
**v18 (2026-12-09):** beceriler 2 kat (shared/skills18.js: sınıf başına 16 aktif + 4 pasif; 17 yeni mekanik sim castV18: chain/beam/cone/orbit/turret/totem/wall/mark/barrage/rush + nova pulses/taunt, dash trail/endNova, proj ring/ret, cloud move, exec; fx chain/beam/coneFx/orbit/mark/impact/vortex; ikonlar tools/gt/icons18.mjs ← npm @iconify-json/game-icons), oyun sonu shared/endgame18.js (Paragon tahtası + glifler, Kabus Mührü jw.sigil → z.nm, Kanlı Gelgit tideTick, Şeytan Meydanı 8 dalga + lütuf/mutatör), iOS PWA, bölge zeminleri (world.regionGround) + 48 Poly Haven doku + 41 model, ısınma (60 FPS kilidi, telefonda 30 Hz gölge, yarım bloom), kopmasız yeniden bağlanma (openWs), doku tahliyesi (texEvict). Günlük 11: kopmaların nedeni sunucu telefonunda DÜŞÜK BELLEK.
**v18.0.2:** hafif sunucu APK **39** → v18.1.1 ile **40** (sıradaki 41): ips() mobil veri arayüzlerini (rmnet/ccmni/v4-/dummy) atlar, wlan0 önce — PC/iPad "sayfa açılmıyor" (yanlış 10.x adres gösteriliyordu).
**v18.0.3:** cihaz bağı kaldırıldı (doğru ad+şifre her cihazdan; yönetici yetkisi yine yalnız srvDvc), istemci 300 deneme (~15 dk) yeniden bağlanır. Günlük 13: kopmalar sunucu telefonunun HyperOS tarafından kapatılması (SwipeUpClean/OptimizationClean/DÜŞÜK BELLEK).
**v18.0.4:** ekran yanıp sönmesi = dinamik çözünürlük tuvali yeniden boyutluyordu → kapatıldı; pencere boyutu döngüde (_rsz/_resQ); grabMisc: mücevher/parça/taş tıklayınca alınır; d.on (isim) ile yeniden bağlanınca eşyalar sahibinde; BAĞLANTI/GRAFİK olayları sunucu günlüğüne (clog).
**v18.0.6:** 18.0.5 (şifre özeti) kullanıcı isteğiyle geri alındı. build_apk.sh: kul.jks yoksa yeni anahtar ÜRETMEZ, hata verir (anahtar kullanıcıda yedekli; yeni oturumda android/kul.jks olarak yüklenmeli).
**v18.0.7:** kahraman (Quaternius) H_AN.sk yalnız ilk becerileri kapsıyordu → yeniler Sword_Attack oynuyordu; assets.heroSkAnim sınıf+türe göre (okçu Pistol_Shoot/PickUp_Table, büyücü Spell_Simple_*, keşiş Punch_*, dash Roll). Denge (Sv60): hunter tek 204k sürü 419k (en güçlü), necro tek 101k (en zayıf).
**v18.1.0:** sınıf dengesi D.CLS_DMG {hunter .8, necro 1.2} (damageMon) → Sv60 tek 122–160k, sürü 233–290k; okçu HUNT_NEAR .8 (<3 m) / HUNT_FAR 1.15 (>7 m) + autoHunt geri çekilme; yay pozu assets.bowPose (kemik eklemesi Pistol_Shoot üstüne); kaynak: barb/crusader darbe alınca, hunter dururken x2, tempest koşarken x2, monk kritik +2, bloodknight öldürme +6, druid çağrı başına +1.5/sn (D.RES_TIP sınıf kartında).
**v18.1.1:** Gelgit mesajı çift t anahtarı (süre t türü eziyordu) → sec; düşük FPS (1 dk ort <30) oturumda bir kez kalite önerisi. İnsansı bosslar zaten hero modelinde (MON_HERO); bonequeen/raidboss özel um modelleri (lich/tyrant) kalır.
**v18.2.0:** boş/öğrenilmemiş mobil yuva basınca işlemez; cüce RACE_BONES (fıçı gövde, zincirleme kemik ölçeği!) + uzun sakal/örgü (raceBody), ork scale [1.2,.98,1.2]; sınıf başlıkları raceBody: barb boynuz, druid geyik boynuzu, plague gaga; D.statDesc(cls,k) stat panelinde, sınıf kartında Ana stat. Araştırma: docs/ARASTIRMA_KAYDI.md v18.2.
**v18.3.0:** shared/social18.js (ACH 23 başarım → unvan + mücevher, LOGIN_MAX 7 seri, RANK_CATS); sim loginBonus/loginClaim (lrclaim; ödül panelden alınır, girişte altın değişmez → eski testler), achCheck 5 sn, rankList (kayıtlar + çevrimiçi), settitle; UI 🏆 paneli (H): Başarımlar/Sıralama/Giriş serisi. NOT: varsayılan node artık 24 (playwright için NODE_PATH=/opt/node22/lib/node_modules; test çıktısı için --test-reporter=tap).
**v18.4–v18.7:** zanaat (craft: rerollAffix D4 kuralı it.rr, refineAffix ref≤5), klan (CL.clans → env '__clans', cl_* mesajları, /k sohbet, klan XP bonusu) + Kan Kalesi (BCS durum makinesi, bcportal/bcstatue), PvP (gölge hedef m.pvp: becerilerin hepsi canavar tarar → hurtPlayer; düello pvp:* örneği, Kan Arenası, pvpDown ölüm cezasız; mermiler sahibinin gölgesine çarpmaz), grafik client/atmo.js (bölge havası, ıslak zemin, birikinti, gölcük, ışık huzmesi, HDRI zoneEnv), propFit genişlik sınırı (yassı modeller devleşmiyordu), gölge kamerası piksel hizası, zemin tekrar kırıcı (splat).
**v19.0.0 (2026-12-13):** 11. sınıf Simyacı (shared/alch19.js, 39 beceri, CLS_DMG alch .7), Eşitler Meydanı (ZONES.equal, PVP.eq), içerik ~1,9 GB: +60 Poly Haven doku (PBR_FLOOR/WALL), +45 model (PH19 tembel yükleme: assets.ensurePH, bölgeye girerken), 7 HDRI (public/assets/hdri), 18 OpenGameArt müzik (CREDITS.md). Paket: tools/pack4.py (parça ≤370 MiB, sayısı otomatik). Hafif sunucu APK **41** (sıradaki 42). İkon: tools/gt/icons18.mjs <icons.json> (npm pack @iconify-json/game-icons).
**v19.0.1:** denetim düzeltmeleri: saneName baştaki _ yasak ('__clans' kaydıyla çakışma → çökme), join tüm D.JEWELS 0'dan (takasta NaN), acctChange klan üyeliğini taşır, node.js bozuk URL/mesaj/tick çökmesin + ws maxPayload 1 MiB. Teslim: out/BabaMasallari_guncelleme_19.0.1.zip (APK gerekmez).
**v19.1.0:** uyarlanır zorluk (p.adapt: sıradan canavar öldürme süresi simT ile ölçülür, hedef D.ADAPT 1,2–3,5 sn, ×14'e kadar can, hasar ×^.3, ödül m.rw ×(1+(a-1)·.4); bölgede en düşük adapt; HUD 'Güç ×'), Katliam serisi (D.MASSACRE, massacreEnd), isabette ezilme (E.pop) + öldürmede kısa donma; bozuk görseller: yan görev NPC adı undefined (addProp name), lore notu Sprite haritasız → krem kare (glowTex), bölge zemini kıvrımlı sınır (world.regionGround + atmo.regionAt aynı formül), merkez zemin dry_ground_rocks.
**v19.1.1:** GPU sızıntısı: ölen/silinen her canavarın iskelet dokusu (SkinnedMesh boneTexture), elit halkası ve insansı canavarların ırk süsü konileri (raceBody add → userData.own) bellekte kalıyordu → main.freeEnt (tüm varlık silme yerleri). tools/qa.sh + qa.cjs (geliştirme sonrası hata kontrolü).
**Sırada:** boss modelleri (insansı bosslar hero modelinde), ses: kombo/kamp özel sesleri, gerçek GPU'da FPS ölçümü.
1. Görsel geliştirmeler; skill dinamikleri ve çeşitliliği; sınıf dengesi (Sv60 tek hedef ~94-123k DPS, 8'li paket ~334-363k).
2. ✅ v9.6: bileşenler (COMPS) + adanmışlık (DEVOTION). Kalan: item kombinasyonları ve çeşitliliği (Grim Dawn bileşen fikri); Grim Dawn devotion benzeri ikinci gelişim ağacı.
3. ✅ v9.7: profil kasası (120 yuva, kasabada).
4. Harita gelişimi, açık dünya serbestliği, dungeon çeşitliliği ve derinliği.
5. Boyut ~750 MB, "v9 full" sürüm.
6. Emre Bey'in YouTube videoları — burada internet serbest, altyazılarını çekip analiz et (`youtube-transcript-api`):
   aoa29OmTl4s (Diablo Immortal sınıflar 2025), BqsNGbfCEe0 (Grim Dawn başlangıç), OPenJYya9h8 (D4 tüm bosslar), zKkBwYa6Xao (Grim Dawn tüm bosslar).

## İmza anahtarı
`android/kul.jks` depo herkese açık olduğu için yüklenmedi. APK üretmeden önce Emre Bey'den bu dosyayı iste (yoksa yeni anahtarla imzalanan APK telefondaki eski sürümün üstüne kurulamaz).
