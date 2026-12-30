# Araştırma kaydı — Baba Masalları varlık (asset) kaynakları

**Kural:** Yeni GitHub/web araştırmasına başlamadan önce bu dosyayı oku. Burada "kullanıldı" ya da "işe yaramaz" yazan bir kaynağı tekrar arama. Her araştırmadan sonra bu dosyayı güncelle.

## Ortam kısıtları (değişmedikçe tekrar deneme)
- Kabuktan erişilebilen: github.com (git clone), raw.githubusercontent.com, npm, pip.
- ENGELLİ (curl 403/000): opengameart.org, itch.io, freesound.org, muted.io, sketchfab, kenney.nl, polyhaven.com (doğrudan). Bu sitelerdeki paketler ancak GitHub'daki bir oyunun deposunda kopyası varsa alınabilir.
- `gh api` yalnızca eklenmiş depolarda çalışır; diğerleri için `git clone --depth 1 --filter=blob:none --no-checkout` + `git ls-tree` kullan.
- `gh search code "<dosya adı>"` bir paketin hangi GitHub deposunda kopyası olduğunu bulmanın en hızlı yolu.

## KULLANILDI (tekrar arama)
| Ne | Kaynak (GitHub) | Lisans | Nerede |
|---|---|---|---|
| 2186 CC0 SFX dizini (Kenney + OGA: RPG Sound Pack, Zombies, rubberduck creatures/rpg/water, impact, rpg-audio…) | Legerdo/open-game-sfx-index | CC0 | snd/ v4.3 (canavar, eşya, iksir) |
| Tasarlanmış büyü/vuruş/kritik/canavar sesleri (Lentikula Basic Spell Impacts, StarNinjas, qubodup, Kenney katmanları) | AryaDSingh/Barrowlight `assets/sounds/sfx` | CC0 (voice_human = CC-BY, KULLANILMADI) | snd/ v6 |
| Lentikula Druid Spell Impacts (toprak/rüzgâr/bitki) | KaloyanG17/hexbound `apps/web/public/sounds/spells` | CC0 | snd/ v6 (slam, quake, whirl, dash, trap) |
| Kasaba müzikleri (RandomMind Old Tower Inn, Market Day; Pro Sensory; Geomancer), Tozan Casket, Tad Treasure Hunter, Scary Demon Haunting | arianne/stendhal (`doc/sources/audio-music.txt` lisans listesi) | CC0 / PD | music/ v5 |
| Dark Forest (cynicmusic), Battle Theme A, ortam sesleri (rüzgâr, mağara, ürkütücü, yağmur+gök gürültüsü, kalabalık) | Pasta-Devs/Marinara-Engine `default-game-assets` | CC0 | music/ v5 |
| Dungeon Ambience (yd), Dark Cavern Ambient (Paul Wortmann), Battle RPG Theme (CleytonRX) | ManaInfectedRP/Ash-Hollow `public/assets/audio/music` | CC0 | music/ v5 |
| Gerçekçi PBR iskelet, lich, kurt (tevy, tomek) | parvitium/DungeonDiver `refs/pull/4/head` `assets/models/monsters` | CC0 | mon/pbr_*.glb v6 |
| Poly Haven model/doku (ph, ph_hd, tex2k) | (önceki sürümler) | CC0 | assets/ph* |

| Poly Haven 2K dokular (diff/nor_gl/rough) — Godot projelerinin depolarındaki kopyalar; `gh search code "<set>_<harita>_2k"` + raw.githubusercontent indirme (/tmp/fetch2k.py) | JakubSakar9/two-tech-demo, vierth/qianlongsworld, ssammarshall/SinglePlayerHorror, Solarcemir/Super-Smash-Ottawa, mucahidyazar/tanhu, mictony6/digging-game, SweatyTryhardx10/GodotOnlineVehiclePrototype, salandered/Godot-Souls-like-Game-Template, th-efool/Parallax, The64thGamer/Give-LIFE, aimforbigfoot/NAD-LAB-Godot-Projects, ShriramAzhagarasan/walker-vidiyum-mun-shriram-a, xDiR0/DEvBuILd, dorianvp/MechGame, TeKatz/casino-anomaly, michel-adelino/fps-mode-godot | CC0 (Poly Haven) | assets/tex2k v7.1 |
| KTX2 kodlayıcı: npm `ktx2-encoder` + `sharp` (/tmp/gt/enc.mjs) | npm | MIT | — |

## BAKILDI, İŞE YARAMAZ (tekrar bakma)
- 2K bulunamayanlar (2026-12-01): japanese_stone_wall, monastery_stone_floor, old_sandstone_02 (hiç), withered_grass nor/rough, dirt_floor rough, large_sandstone_blocks rough, white_sandstone_bricks rough, patterned_clay_plaster rough, plastered_stone_wall nor; rock_boulder_dry yalnız 1K.
- Admiral456/HalloweenCore — ses dosyası depoda yok.
- soundza/soundkit — depoda ses dosyası yok.
- novincode/atomcut-library — sadece 38 UI/geçiş sesi.
- hipdiscovery/Free-Sound-Effects — sadece Kenney arayüz sesleri (zaten var).
- Gammja17/merge-defense, KOIKOIMARU/AZRAID — bilim kurgu/arcade sesleri, ARPG'ye uymuyor.
- DungeonDiver pbr_troll.glb — CC-BY ve Idle animasyonu T-poz; kullanılmadı.
- maximilianfeix/plinkfx — sentez sesler (kod), gerçek kayıt değil.
- Gobkit (Ariescar/gobkit-free-assets) — sevimli low-poly, Grim Dawn tarzına uymuyor.
- KayKit Skeletons, Quaternius Ultimate Monsters — çizgi film tarzı (Quaternius zaten var).
- AlexBell101/ShadowRat — dosyaları depoda değil, dış sitelerden indiriyor.

- `gh search code` ile "zombie/demon/ghoul/werewolf/orc/spider .glb cc0" (2026-12-01) — sonuç yok.
- huggingface.co (OpenGameArt CC0 veri seti aynası), hakyong-tae.github.io (game-asset-library) — kabuktan ENGELLİ.
- DAMNinc/zombie-hugs — Quaternius zombi (zaten var olan çizgi film tarzı).

- npm @netforge/asset-library-files (CC0, 35 MB) — voxel/lowpoly/pixel, MU tarzına uymuyor. npm @jgengine/assets — sadece dizin (dosya yok).
- NOT: npm kayıt defteri açık → içinde gerçek dosya olan CC0 paketler npm'den `npm pack` ile alınabilir (yeni kanal).

## SIRADAKİ ADAYLAR (henüz denenmedi)
- GrindForgeGames/lost-ticket-godot `sounds/sfx/swishes/` — qubodup "swishes" (CC0, 13 savurma sesi).
- `gh search code` ile: "skinny troll" dışında gerçekçi CC0 zombi/iblis/ork modelleri.

## 2026-12-01 (v7.2.0)
- gh search code "*.glb.import" (demon/werewolf/ghoul/spider/minotaur/wraith): sonuç yok ya da işe yaramaz (Godot proje JSON'ları). TEKRAR ARAMA.
- gh search repos "rpg icons / item icons / weapon icons / inventory icons / painted rpg icons": boyanmış fantastik ikon paketi YOK (FiveM, Minecraft, pixel). TEKRAR ARAMA.
- Karar: eşya görselleri prosedürel PBR "demirci" (client/forge.js) ile üretiliyor; taban × kademe(5) × stil(8).
- Duvar: ph/ düşük poligon kaya (rock_09, rock_07, rock_face_01/02, namaqualand_boulder_02) mağara temalarında duvar olarak kullanıldı.

## 2026-12-01 (v8.0.0) — yeni 2K doku setleri (gh search code "<set>_<harita>_2k", /tmp/fetchnew.py)
- KULLANILDI (Poly Haven CC0, Godot depolarındaki kopyalar): aerial_rocks_02/04, brick_wall_10, broken_brick_wall, castle_brick_07, castle_wall_slates, coast_sand_rocks_02, cobblestone_floor_08, dark_brick_wall, forest_ground_04, red_laterite_soil_stones, rock_face_03, rock_wall_08/10, rocks_ground_05, rough_block_wall, snow_02, stone_tiles_02. Eksik pürüz/normal haritaları üretildi (pürüz = ters parlaklık, normal = düz).
- BULUNAMADI (tekrar arama): medieval_blocks_02, stone_brick_wall_001, gravel_floor_02, mossy_cobblestone, stone_floor, cracked_red_ground diff.

## 2026-12-02 (v9.0.0)
- Unreal Engine: motor kaynak kodu GitHub'da yalnız Epic hesabı bağlanınca, UE EULA ile açılıyor (açık kaynak değil, C++; tarayıcı/Three.js oyununa taşınamaz). Alınabilecek tek şey içerik: Fab "Standard License" varlıkları başka motorlarda da kullanılabiliyor (fab.com/cla). Ama Fab giriş istiyor; buradan indirilemez → kullanıcı indirip yüklerse kullanılabilir. "Reference Only" ve "Quixel Legacy" lisanslı olanlar HARİÇ.
- Tasarım (Diablo 3/4, Grim Dawn, MU): canavar rolleri (kalkanlı blok, sıçrayan, çevik/kaçan, destek, menzilli), yardım çağırma, elit öfkesi, üstel kademe ölçeği (D3 Büyük Yarık ~%15 can/seviye) → v9'da uygulandı. Tema başına farklı yerleşim (mahzen/katakomb/arena/mağara) → v9.
- gltf-transform simplify ile ph modellerinin %20 üçgenli sürümü (assets/ph_lo, dokusuz; malzeme asıl modelden) — açık dünyada üçgen 6,2M → 0,84M.

## 2026-12-02 (v9.1.0)
- KULLANILDI: Kenney Particle Pack 1.1 (CC0, 80 doku) — kopya: devloglogan/MultiplayerFPSTutorial `addons/kenney_particle_pack/` (gh search code "twirl_02.png"). 14 doku 256 px'e küçültülüp public/assets/vfx'e kondu (ateş, duman, iz, yıldız parlaması, halka, yanık, enerji). Diğer kopyalar: Freedom-Hunter/Freedom-Hunter, SakuyaCN/TowDownGame.

## 2026-12-02 (v9.2.0)
- KULLANILDI: game-icons/icons (GitHub, CC BY 3.0, 4176 SVG) — 60 beceri ikonu, Diablo tarzı çerçeve/parıltı ile sharp'ta PNG'ye işlendi (public/assets/skillicons). Atıf menü alt bilgisinde.
- OKUNDU: grimdawn.fandom.com/wiki/Masteries (çift ustalık, ustalık çubuğu, değiştiriciler, silah havuzu becerileri, Cadence 3. vuruş), maxroll.gg/d4/getting-started/skill-trees (Temel/Çekirdek/Savunma/Nihai kümeleri, üretici-harcayıcı). Uygulanan: temel saldırı 3. vuruş kombosu, sınıf başına hasar azaltma (barbar %20, veba %15, avcı %5), beceri katsayıları test/balance.mjs ile eşitlendi.

## 2026-12-02 (v9.3.0) — beceri ağacı
- maxroll D4 sayfası tekrar okundu: kümeler toplam puanla açılır (0/2/6/11/16/23/33), her aktif beceride iki katmanlı güçlendirme, nihai 45+ sn bekleme, anahtar pasiften yalnız biri. Grim Dawn: değiştirici/dönüştürücü (transmuter) takas mantığı.
- Uygulanan (sadeleştirilmiş): 6 küme seviyeyle açılır (1/3/8/15/25/35), 3. sıradan sonra iki güçlendirmeden biri (savaş dışında ücretsiz değişir), sınıf başına +2 aktif, +1 nihai, +2 anahtar pasif. game-icons'tan 20 yeni ikon.
- Hata: PC Ultra'da GTAO parçacık/efekt karelerini katı sanıp yerde siyah dikdörtgen çiziyordu → saydam nesneler AO'dan çıkarıldı.

## v9.4 (2026-12-06) — Emre Bey'in 4 YouTube videosu + boss kişilikleri
- YouTube erişimi: doğrudan sayfa ve yt-dlp proxy'de engelli (403). ÇALIŞAN YOL: `youtube.com/oembed?url=...&format=json` ve `noembed.com/embed?url=...` → başlık/kanal verir. Video içeriği izlenemez; konuya göre web araması yapıldı.
  - aoa29OmTl4s = "What are the BEST Classes in Diablo Immortal 2025" (ECHO tv)
  - BqsNGbfCEe0 = "Grim Dawn Beginner Guide | Quick Tips 2025" (Manarith)
  - OPenJYya9h8 = "Diablo 4 - All Boss Fights & True Ending" (MELOO)
  - zKkBwYa6Xao = "Grim Dawn All Bosses (4K)" (Walkthrough! Database)
- Bakılan: wowhead D4 en zor 10 boss; blizzardwatch boss ladder; game8 Uber Lilith (kan kabarcıkları yok edilir); crate forum "Rambling quest for a good boss encounter" (GD bossları sıkıcı: etkileşim az), crate forum FG son bosslar (GD bossları uzadıkça güçlenir, tehlikeli mekaniği erken kullanmak iyi tasarım); dexerto/vortexgaming DI tier list 2025; earlyguides/bloxodes GD (çift mastery, devotion, bileşenler).
- Uygulanan: boss başına imza mekanik (kanca, kemik kafes+dost kurtarma, zincir/kıyamet halkası, buz haçı, patlayan mantar+bölünebilir iyileşme ayini, uçuş+ateş konisi, kalkan duvarı), uyarlanır YZ (uzak/yakın hasar oranına göre mod), 3 dk sonra öfke birikimi.
- Sıradaki (araştırıldı, uygulanacak): GD tarzı devotion/takımyıldız benzeri ikinci gelişim ağacı, bileşen (component) ile item kombinasyonu, DI tarzı sınıf rolleri.
- 2026-12-06 (Code oturumu): youtube hostları ağa eklendi; youtube-transcript-api ile çekim YouTube bot engeline takıldı (google.com/sorry yönlendirmesi, bulut IP). Bu ortamdan altyazı alınamıyor; tekrar deneme.

## v10.2 (2026-12-06) — Poly Haven doğrudan erişim (Code oturumu)
- AÇIK: api.polyhaven.com + dl.polyhaven.org (Mazzzino ağ izni). `api.polyhaven.com/assets?t=models` (522 model), `/files/<id>` → gltf 1k/2k/4k/8k. CC0.
- Araç: `tools/gt/phmodel.mjs <id...>` → ph_hd (renk 2K, normal 1K UASTC) + ph (1K ETC1S), meshopt, ÜÇGEN BÜTÇESİ (HD 14k / normal 7k). Bütçesiz dönüşüm ağacı 14k→1,6M üçgene çıkarıyordu!
- KULLANILAMAZ: pine_tree_01, fir_tree_01, *_sapling_medium (milyonlarca üçgen, yaprak sadeleşmez), decorative_book_set_01 (2K yok).
- Eklenen: zindan tema süsleri (gotik dolap, kitaplık, fıçı, şamdan, büst, hayvan başları, kalkan/silah), ova (yosunlu kaya, kök, eğrelti, yosun, çiçek). Node fetch vekil kullanmıyor → curl.

## v11 ses kütüphanesi (2026-12-06)
- Herkese açık GitHub depoları `git clone --filter=blob:none --sparse` ile alınabiliyor (raw/codeload/API engelli).
- 0ad/0ad `binaries/data/mods/public/audio` — CC-BY-SA 3.0: kılıç/kalkan/ok/ateş/yıkım/insan ölümü/hayvan/maden.
- wesnoth/wesnoth `data/core/sounds` — GPL-2: büyü, iskelet, lich/hayalet, trol, ogre, kurt, böcek, fanfar (bir kısmı .wav).
- Eski Kenney/OGA çizgi film sesleri (Emre Bey: "komik") tamamen değişti. Araç: tools/gt/sfx_v11.py (LUFS eşitleme).

## v12 (2026-12-06) — Emre Bey'in linkleri
- OKUNDU: game8.co/games/Diablo-Immortal/archives/377352 (tüm skiller): her sınıfta 2 temel saldırı + Ultimate (12 sn güçlenme + %20 can kalkanı), yük (Cleave 3 yük), şarjlı/kanallı beceriler, 4 beceri yuvası. Uygulanan: ULT (R tuşu, gösterge temel vuruşla dolar), yük (vault 3, leap/teleport/shieldbash 2).
- ENGELLİ (bot koruması 403): grimdawn.miraheze.org (Template:Skill_tree/Necromancer), diablo.fandom.com (Category:Diablo_Immortal_Classes). İzinli host olsa da JS doğrulaması istiyor; dolanılmadı.
- Grim Dawn Nekromant (bilgiyle): çağrılan iskeletler + birbirini dışlayan dönüştürücüler → İskelet Ordusu (Lejyon / Ölüm Ustası).
- Ekran kararması: şok dalgası gölgelendiricisinde pow(negatif) → NaN → bloom tüm ekranı kararttı (mobil GPU). Sunucu logu istemci çizim hatasını göremez.

## v13.1 (2026-12-06) — gerçekçi canavar kaynağı
- github.com/0ad/0ad (sparse clone): art/meshes/skeletal, animation/quadraped, textures/skins/skeletal, audio/actor/fauna — CC-BY-SA 3.0. Boyalı gerçekçi hayvan modelleri + iskelet animasyonları. Croc.dae ve bear_death_01.dae assimp'i çökertiyor; dragon.dae animasyonsuz.
- Erişilemeyenler: huggingface, opengameart, quaternius, kenney, zenodo, blender.org (vekil engeli). bpy PyPI'de yalnız 5.x (COLLADA yok) → assimp-utils (apt) kullanıldı.

## v14 (2026-12-08)
- oyungezer.com.tr/inceleme/diablo-immortal-inceleme (Emre Bey'in linki; ortama izin eklendi): az ama öz beceri + **beceri kombosu** (Scorch + Arcane Wind = Firestorm; buz kristali + ışın yansıması) → v14 element kombo sistemi (COMBOS). Efsaneviler rün gibi beceri değiştirir (bizde LEGENDS var). Geliştirme seviyesinin eşyadan eşyaya aktarılması, Essence Transfer. Hikâye karanlık/trajik tonda iyi; **hikâye ortasında "5 seviye kas gel" kapısı en kötü tasarım** → v14'te Normal kademe seviye kapısı kaldırıldı, zindan oyuncunun en fazla 2 üstü, geride kalan hikâye XP'siyle yetişir. Her bölgede hikâye zindanı; otomatik toplama; altınla kumar; Helliquary 8 kişilik raid; Cycle of Strife (PvP) — alınmadı.
- Web araması "Grim Dawn story structure…": grimdawn.com/guide/gameplay/questing, /guide/character/factions, Wikipedia, PC Gamer incelemesi, Crate forumu → 35+ görev, 75+ lore notu, yan görevlerde **seçim ve sonuç**, 11 fraksiyon (birine yardım diğerini düşman eder), düşman fraksiyon **Nemesis** gönderir → v14: REGIONS, FACTIONS, LORE, SIDEQ, Nemesis Varuun.
- Web araması "ARPG open world expectations Diablo IV": PC Gamer, Gameranx, Engadget, Rappler → oyuncular hem özgürlük hem yönlendirme istiyor; kamplar temizlenince dost karakola dönüşür; dünyada yalnız sürü kesmekten fazlası lazım → bölge keşfi, kamp→karakol, bölge kapıları.
- Web araması "Grim Dawn necromancer skills": wikiwiki.jp/gdcrate, grimdawn.com/guide/masteries/necromancer, Crate forumu → iskelet/lejyon çekirdeği, Blight Fiend tank, Ravenous Earth → v14 ceset ustalığı (patlatma, diriltme, hasat).
- Model kaynağı: github.com/UnvanquishedAssets/res-players_src.dpkdir (IQE, CC-BY-SA) — gerçekçi karanlık fantastik canavarlar. MegaGlest/megaglest-data da erişilebilir (G3D, kullanılmadı). gh search code/repos glb araması verimsiz.
- Videolar (Emre Bey, 06-08.12): telefonda Ultra'da FPS 9-29, hasar sayısı yığını, ganimet etiketi kalabalığı, ayak kayması → dinamik çözünürlük, sayı birleştirme (56K), etiket sınırı, adım boyuna bağlı animasyon hızı, canavar itişmesi.

## v14.1 (2026-12-08)
- Kapsamlı beklenti araştırması: docs/ARASTIRMA_V14.md (12 web araması, 40+ kaynak; savaş hissi, build çeşitliliği, ganimet filtresi, açık dünya yönlendirmesi, hikâye, düşman çeşitliliği, oyun sonu, ortak oyun, mobil kullanım, performans).

## v15 (2026-12-09)
- Ganimet/boss ödülü araştırması → docs/ARASTIRMA_V14.md "V15 ekleri" (Icy Veins, PC Gamer, Mobalytics, Diablo Wiki Loot 2.0, Engadget, Den of Geek).

## v16 (2026-12-09)
- Ses + VFX araştırması → docs/ARASTIRMA_V14.md "V16 ekleri". Ses kaynakları: flareteam/flare-game, freedoom/freedoom (git sparse clone).

## v17 (2026-12-09)
- Video ses analizi + Unvanquished res-legacy (canavar ve ortam sesleri), 0 A.D./Wesnoth ambient → docs/ARASTIRMA_V14.md "V17".

## v17.3 (2026-12-09)
- Korna/komik ses analizi + Grim Dawn/Diablo ses tonu araması → docs/ARASTIRMA_V14.md "V17.3".

## v17.4 (2026-12-09)
- "Kutsal müzik / Nekromant sesleri / doku kaybolması": zindan-ova-cehennem listesinden 0 A.D. ilahi-Kelt parçalar çıkarıldı, Flare karanlık temaları (github.com/flareteam/flare-game mods/fantasycore/music, CC-BY-SA 3.0) eklendi; ölüm elementi kemik sesleri (Freedoom dsskeswg/dsskepch, Flare/Wesnoth iskelet); ganimet çanları koyulaştırıldı; kaya kesiti daraltıldı, yürünemeyen zemin koyulaştırıldı.

## v18 (2026-12-09) — beceriler 2 kat + D4/MU/GD sistemleri + iOS
- OKUNDU (önceki): game8 DI tüm beceriler 377352, Grim Dawn ustalıkları, maxroll D4 beceri ağaçları → 17 yeni mekanik türü (zincir, ışın, koni, yörünge, kule, totem, duvar, lanet, yağmur, akın, nabız, gezgin girdap, bumerang, halka, kanca, iz bırakan atılma, infaz/kışkırtma); sınıf başına 16 aktif + 4 pasif; her sınıfın NİHAİ'si farklı mekanikte.
- İKON: npm @iconify-json/game-icons 1.2.4 (game-icons.net, CC BY 3.0, 4134 SVG; GitHub/codeload bu oturumda 403 → npm üzerinden). tools/gt/icons18.mjs.
- WEB: D4 Paragon/glif (maxroll.gg/d4/resources/paragon-boards, paragon-glyphs; pcgamer; mobalytics): tahta başına 1 efsanevi düğüm, glif yuvası yarıçap 2-3 içindeki düğümleri güçlendirir, glif Kabus zindanlarıyla seviye alır (en çok 21).
- WEB: D4 Helltide (maxroll helltide-guide, icy-veins, pcgamer): kor (ölünce yarısı gider, gelgit bitince silinir) → İşkence Hediyesi sandıkları (75-125 kor); kişisel Tehdit çubuğu 3 kademe → avcı dalgaları; Kin Kalpleri → Kan Bakiresi çağırma (2-3 kalp).
- WEB: D4 Nightmare Dungeon (maxroll, windowscentral, gamespot): mühür kademesi 1-100, 1 olumlu + 2-4 olumsuz ek, rastgele; glif XP kademeyle artar.
- WEB: MU Online Blood Castle / Devil Square (muonline.webzen.com rehber 116/126/127, gitbook rehberleri): seviye kademeli giriş bileti (Kaos Makinesinde), sınırlı oyuncu, ölünce kasabaya, skora göre ödül (Kutsama/Ruh/Yaşam/Kaos mücevherleri).
- WEB: Grim Dawn Crucible (grimdawn.com/guide/game-settings/crucible, fandom): dalga arenası, her 10 dalgada Haraç, haraçla savunma kulesi ve 25 dk Göksel Lütuf, 31. dalgadan itibaren rastgele mutatörler (en çok 5), kontrol noktası.
- WEB/GitHub: KayKit-Game-Assets (GitHub, CC0 glTF, Adventurers 75 animasyon, Dungeon Remastered 200+ parça) → stilize/çizgi görünüm; oyunun gerçekçi karanlık PBR tarzıyla uyuşmaz, KULLANILMADI. Quaternius (opengameart, engelli). Poly Haven (CC0 gerçekçi) tarza uyar → v18 içerik genişlemesi buradan.
- GitHub ARPG örnekleri: marginsystems/the-lost-storm (Three.js+TS izometrik ARPG, MIT), Reterics/another-try (Three.js çok oyunculu RPG), orion3dgames/t5c (Babylon+Colyseus, Diablo tıkla-yürü), Julian-adv/OpenMMO (Three/Threlte + Rust WebSocket). Bizim mimari (yetkili sunucu sim + WebSocket + Three) aynı yolda; ek fikir: bağlam kaybında yeniden kurma.
- WEB iOS (firt.dev/notes/pwa-ios, abratabia ios-safari-gotchas, WebKit bug 300782/291892, magicbell PWA rehberi): WebGL bellek baskısında sekme yeniden yüklenir (~256-500 MB), ses ilk dokunuşla açılır ve PWA'da uygulama geri gelince yeniden başlatılmalı (resume), safe-area env() ve 100dvh, webglcontextlost/restored ele alınmalı, display:standalone manifest + apple-touch-icon.
- WEB akıcılık/ısınma: GDC 2023 "Rendering Lights and Shadows on Mobile" (gdcvault 1029299, NetEase/Diablo Immortal: bellek/performans sınırında çoklu ışık+gölge), developer.android.com/stories/games/diablo-raytracing (Vulkan, görünürlük tamponu), Pixelworks basın bülteni (DI: sıcaklık ve pil darboğaz), three.js forum "mobile best practices" + salivity "limit device pixel ratio" + viverse optimizasyon (ısınma → kısma; piksel oranı tavanı; boşta çizim = boşa enerji; <500 çizim çağrısı).
- UYGULANAN v18 (görüntü aynı): 120 Hz ekranlarda 60 FPS kilidi (ölçülen tazeleme hızıyla), telefonda gölge haritası 30 Hz, telefonda bloom yarım çözünürlük, kasaba NPC görüş/gölge ayıklama (1,16M→744k üçgen, 715→522 çizim), model kopyalama kare bütçesi 6 ms, bölge değişince kullanılmayan dokuları GPU'dan atma, telefonda gölge için ikinci model kopyası yüklenmez.
- GÜNLÜK 11 bulgusu: kopmaların ana nedeni sunucu telefonunun DÜŞÜK BELLEK ile oyun motorunu kapatması (aynı telefonda Ultra oyun x1,75 çözünürlük, 1-3M üçgen) ve HyperOS "SwipeUpClean". İstemci artık sayfa yenilemeden yeniden bağlanır, 8 sn sessizlikte bağlantıyı kendisi yeniler.
- GÜNLÜK 12 (v18.0.0): oyuna girişten ~9 sn sonra sunucu telefonu yine DÜŞÜK BELLEK. Neden: açılışta ~300 model AYNI ANDA yükleniyordu + telefonda Ultra'da 137 eşya modeli 2K (~1 GB GPU). v18.0.1: yükleme 6 eşzamanlı havuz; telefonda eşya/kale modelleri 1K (zemin 2K, kahraman HD).

## v18.2 (2026-12-11) — Irk/sınıf görselleri: mitolojik ve Tolkien tarzı arketipler (birebir kopya yok)
- Kuzey mitolojisinde cüceler (dvergar): "dvergr of voxt" (kısa boylu), usta demirciler; Tolkien cücelerinin kaynağı Völuspá/Dvergatal — https://www.worldhistory.org/article/1695/elves%E2%80%93dwarves-in-norse-mythology , https://www.Wikipedia.org/wiki/Dvergr , https://www.uhi.ac.uk/en/research-enterprise/cultural/institute-for-northern-studies/blogs--exhibitions/old-mimirs-well-articles/rings-dwarves-elves-and-dragons-j-r-r-tolkiens-old-norse-influences/
- Tolkien orkları: mektupta bodur, geniş, basık burunlu, soluk tenli; elfler uzun boylu, uzun saçlı (sivri kulak filmlerden) — https://en.wikipedia.org/wiki/Orc , https://www.h2g2.com/edited_entry/A87871684 , https://lotr.fandom.com/wiki/Orcs
- Sınıf arketipleri (nekromant: kemik/çürüme, paladin: kutsal ikonografi, barbar: kaba güç, druid: doğa/hayvan motifi, keşiş: zırhsız) — https://www.giantbomb.com/diablo-immortal/3030-70843/concepts/ , https://windowscentral.com/gaming/pc-gaming/diablo-immortal-list-of-classes , https://massivelyop.com/2020/06/22/not-so-massively-my-top-10-favorite-arpg-classes/
- Uygulanan: cüce fıçı gövde + uzun örgülü sakal (altın boncuk), ork bodur-geniş, Barbar İskandinav boynuzu, Druid Cernunnos geyik boynuzu, Veba veba doktoru gagası.

## 2026-12-13 — Benzer oyunlar ve eksik analizi (docs/ANALIZ_V18_EKSIKLER.md)
- Diablo Immortal güncel: https://news.blizzard.com/en-us/article/24315745/ , https://news.blizzard.com/en-us/article/24277444 , https://news.blizzard.com/en-gb/article/24297201/cross-server-bout-of-realms-returns , https://fr.wowhead.com/news/diablo-immortal-developers-blog-mmo-and-social-implications-326108 , https://icy-veins.com/forums/topic/68459-the-forgotten-nightmares-diablo-immortal-update
- Torchlight Infinite: https://www.pocketgamer.com/torchlight-infinite/review , https://www.pcgamesn.com/torchlight-infinite/update-lunaria-season , https://www.gamedeveloper.com/press-release/new-season-torchlight-infinite-ss7-arcana-embrace-your-destiny- , https://www.commonsensemedia.org/app-reviews/torchlight-infinite
- LE/GD/PoE2: https://www.pcgamer.com/games/rpg/last-epochs-excellent-new-update-proves-were-in-a-golden-age-of-arpgs-and-theres-something-here-for-everyone , https://sportskeeda.com/mmo/last-epoch-vs-path-exile-which-better-arpg , https://www.windowscentral.com/gaming/as-path-of-exile-2s-review-score-continues-to-plummet-another-arpg-overtakes-it-on-steam , https://www.gaming.net/best-games-like-path-of-exile-2/
- MU: https://www.pocketgamer.com/mu-origin/mu-origin-gets-its-first-update-for-android-and-ios , https://www.pocketgamer.com/mu-origin/mu-origins-latest-patch-promises-all-server-battles-and-powerful-pets , https://www.pocketgamer.com/mu-archangel/what-to-expect-from-mu-archangel-the-exciting-mobile-spin-off-from-mu-online , https://apps.apple.com/gb/app/mu-origin-3/id1596902287
- D4 2026 eleştirileri: https://pcgamer.com/games/rpg/lord-of-hatred-upgraded-diablo-4-into-one-of-the-best-action-rpgs-out-there-but-its-new-season-ignores-everything-that-made-it-great/ , https://mein-mmo.de/en/diablo-4-has-undone-in-just-one-season-what-players-particularly-loved-about-lord-of-hatred,1583031/ , https://www.videogamer.com/news/diablo-4-season-9-is-another-dud-for-fans-so-far-as-players-become-tired-with-seasons-that-dont-push-the-game-forward , https://icy-veins.com/d4/news/does-diablo-4-still-know-what-it-wants-to-be/
- Grafik/atmosfer: https://news.blizzard.com/en-us/article/23788294/diablo-iv-quarterly-updatemarch-2022 , https://techradar.com/features/diablo-4-feels-like-a-painting-thanks-to-its-classical-influences , https://gamespot.com/articles/diablo-4s-art-direction-emphasizes-hand-crafted-details-plenty-of-customization-and-just-enough-realism/1100-6493411/ , https://overwatch.blizzard.com/en-us/news/23964183/ , https://developer.android.com/stories/games/diablo-raytracing , https://gdcvault.com/play/1029299/Rendering-Lights-and-Shadows-on , https://techradar.com/news/diablo-4-looks-gritty-and-dark-so-dark-youll-need-to-squint-to-see-anything , https://www.gamepressure.com/diablo-immortal/best-settings-mobile/z0feb3 , https://cdn.jsdelivr.net/npm/three-good-godrays@0.12.0/README.md , https://developer.arm.com/community/arm-community-blogs/b/mobile-graphics-and-gaming-blog/posts/clustered-volumetric-fog , https://threejs.org/examples/webgpu_volume_lighting

## 2026-12-13 — v19: son sürüm karşılaştırması ve 2 GB içerik
- Diablo Immortal "Rule in Flames" (Aralık 2026): https://news.blizzard.com/en-us/article/24315745/ ; Eşitler Meydanı (Challenge of Equals): https://news.blizzard.com/en-us/article/24317683
- MU Online S20/S21 (Simyacı sınıfı, efsanevi teçhizat, yeni av alanları): https://mmos.com/news/mu-onlines-season-20-part-1-update-introduces-the-alchemist , https://www.gamedeveloper.com/press-release/mu-online-introduces-new-class-crusader-and-revamps-speed-server-in-latest-update , https://www.gamedeveloper.com/press-release/webzen-updates-mu-online-with-sanctuary-of-aquilas-ancestral-imperial-gear-and-new-server-idavoll , https://muguides.pages.dev/news/season20
- Uygulanan: 11. sınıf Simyacı (shared/alch19.js), Eşitler Meydanı (ZONES.equal, PVP.eq).
- İçerik kaynakları: Poly Haven API (https://api.polyhaven.com — dokular, modeller, HDRI; CC0), OpenGameArt müzik araması (https://opengameart.org/art-search-advanced — CC0/CC-BY/OGA-BY; atıflar public/assets/music/CREDITS.md). Kenney.nl bu ağdan 403 verdi (kullanılmadı).

## 2026-12-14 — Diablo Immortal mobilde bellek/kopma nasıl çözüyor (günlük 16 sonrası)
- Kaynaklar: https://eu.support.blizzard.com/en/article/276850 (mobil performans/çökme), https://eu.support.blizzard.com/en/article/276851 (mobil bağlantı), https://support.blizzard.com/en/article/311744 (kaynak paketi indirme), https://blizzardwatch.com/2021/02/20/diablo-immortal-lag/ (oturum birkaç dk korunur), https://game8.co/games/Diablo-Immortal/archives/378465 (10 sn yeniden bağlanma), https://www.gamepressure.com/diablo-immortal/best-settings-mobile/z0feb3 (düşük yük: 30 FPS, AA düşük), https://gamepressure.com/diablo-immortal/disk-space/z0fd0f (2 GB istemci + ~10 GB paket), https://discussions.apple.com/thread/255731110 (iOS bellek: uygulama öldürülür), https://www.engadget.com/diablo-immortal-samsung-exynos-issues-210945310.html (cihaza özel doku hataları), https://www.gamepro.de/artikel/diablo-immortal-samsung-xiaomi-bugs-probleme,3381206.html (Xiaomi geçici çözüm).
- Bulgu: DI sunucusu veri merkezinde (telefon sadece istemci); içerik paketleri sonradan indirilir; çökme rehberi = arka plan uygulamalarını kapat, grafik düşür, 30 FPS; kopmada oturum sunucuda korunur, istemci kısa sürede yeniden bağlanır. GDC NetEase/Messiah bellek konuşması bu aramada bulunamadı (önceki kayıt: gdcvault 1029299).
- 2026-12-14 Google ücretsiz sunucu: https://docs.cloud.google.com/free , https://cloud.google.com/free/docs/compute-getting-started — e2-micro (paylaşımlı 2 vCPU, 1 GB RAM) yalnız ABD bölgeleri, 30 GB disk, ayda 1 GB çıkış trafiği. Sonuç: oyun sunucusuna yetmez (Türkiye→ABD ~150 ms; 2 GB içerik her cihaza indirilince 1 GB kota aşılır).
- 2026-12-14 Ücretsiz sürekli sunucu: Oracle Cloud Always Free — https://docs.oracle.com/iaas/Content/FreeTier/resourceref.htm , https://infoq.com/news/2026/07/oracle-cloud-free-tier-limits/ , https://lowendtalk.com/discussion/comment/3615095 . A1 (ARM) sınırı 2026'da 4 OCPU/24 GB'tan 2 OCPU/12 GB'a düşmüş olabilir (kullanıcı raporları, resmi teyit yok); 7 gün boşta (A1'de bellek <%10) kalan örnek geri alınabilir. 10 TB çıkış bu aramada teyit edilmedi. Avrupa bölgeleri (Frankfurt vb.) Türkiye'ye en yakın.

## 2026-12-14 — v20 Diablo Immortal derin kıyas
- Boss: https://www.icy-veins.com/diablo-immortal/gorgothra-the-claimer-helliquary-raid-guide , https://game8.co/games/Diablo-Immortal/archives/379316 , https://game8.co/games/Diablo-Immortal/archives/380026 , https://progameguides.com/guides/diablo-immortal-final-boss-guide-how-to-beat-skarn/ , https://gamerant.com/diablo-immortal-beat-skarn-boss-fight-how-tips/ (Skarn ısı ışını + kopyalar; Gorgothra asit koni + taşlaştırma)
- Zindan/boss listesi: https://www.icy-veins.com/diablo-immortal/dungeons , https://game8.co/games/Diablo-Immortal/archives/377918 , https://zathong.com/diablo-immortal-dungeon-list/ , https://diabloimmortal.wiki.fextralife.com/Dungeons
- Hikâye/bölge: https://news.blizzard.com/en-us/article/23805084/diablo-immortal-the-story-so-far , https://diabloimmortal.wiki.fextralife.com/Lore , https://diablo.fandom.com/wiki/Wortham , https://diablo.fandom.com/wiki/Diablo_Immortal_quests , https://news.blizzard.com/en-us/article/23800889/zone-preview-realm-of-damnation
- Savaş hissi röportajları: https://www.androidcentral.com/diablo-immortal-interview , https://screenrant.com/diablo-immortal-interview-hunter-shulz-scott-burgess/ , https://wccftech.com/diablo-immortal-qa-blizzard-on-mobile-gameplay-benefits-campaign-length-guilds-and-post-launch-updates/
- Sınıflar: https://news.blizzard.com/en-us/article/23967323/introducing-the-newest-diablo-immortal-class-blood-knight , https://dotesports.com/general/news/all-diablo-immortal-classes-and-abilities
- Eşya/görünüm: https://news.blizzard.com/en-us/article/23574266/itemization-in-diablo-immortal , https://news.blizzard.com/en-us/article/23785115/transforming-yourself-in-diablo-immortal
- Elit: https://diablo.fandom.com/wiki/Champion_monsters , https://game8.co/games/Diablo-Immortal/archives/380749
- Eleştiriler: https://www.engadget.com/diablo-immortal-review-120001807.html , https://www.tomsguide.com/reviews/diablo-immortal , https://www.nme.com/reviews/game-reviews/diablo-immortal-review-devilishly-fun-before-the-grind-3240706
- Özet tablo: docs/KIYAS_DI_V20.md

## 2026-12-14 — v21 kaliteli görsel kaynak + fizik motoru araştırması
- Fizik: https://github.com/directivegames/physics-eval (Rapier/Jolt/PhysX/Ammo karşılaştırma), https://threejs.org/manual/en/physics.html , https://discourse.threejs.org/t/best-physics-engine-for-three-js-with-typescript/63645 , https://threejsresources.com/guides/physics , https://www.abratabia.com/game-physics/best-web-physics-engine.php , https://www.mysimulator.uk/content/references/physics-engines-comparison.html . Sonuç: Rapier (npm @dimforge/rapier3d-compat 0.21.0, erişilebilir) en hızlı; Jolt (npm jolt-physics, erişilebilir) özellikli, çok iş parçacıklı sürüm SharedArrayBuffer ister; cannon-es kolay ama yavaş. Mobil kıyas yok → kendi ölçümümüz gerekir.
- VFX: https://unity.com/en/blog/engine-platform/free-vfx-image-sequences-flipbooks (Unity Labs CC0 Houdini flipbook: patlama, ateş topu, alev, duman), https://opengameart.org/content/free-vfx-asset-pack (CC0 piksel), https://opengameart.org/content/fire-smoke-animations
- İkon: https://opengameart.org/content/skill-item-and-spell-icons (CC0, "Diablo Like GUI" koleksiyonu), https://opengameart.org/content/fantasy-rpg-icons-0 (CC0 boyalı), https://opengameart.org/content/fantasy-rpg-dark-icons (CC-BY 3.0), https://inking.itch.io/50-dark-skill-icons (lisans belirsiz/ücretli), https://v-ktor.itch.io/rpg-skill-icons (CC0 düz)
- 3B üretim: Hunyuan3D 2.1 (https://huggingface.co/tencent/Hunyuan3D-2.1 , https://arxiv.org/abs/2506.15442 — tek görselden PBR dokulu model; Space erişilebilir), TRELLIS Space erişilebilir, UniRig otomatik iskelet (https://arxiv.org/abs/2504.12451 , https://github.com/unitycoder/UniRig ; huggingface.co/VAST-AI/UniRig erişilebilir), FLUX schnell Space erişilebilir (konsept/ikon görseli).
- Hazır model pazarları (lisans tek tek kontrol): https://www.cgtrader.com/free-3d-models/monster , https://www.blendkit.com/asset-gallery-detail/292c77df-1e19-4770-a536-751ff5775118/ — çoğu özel lisans; CC0/CC-BY olarak kabul edilmemeli.

## 2026-12-14 — v23 gerçekçi canavar modelleri (OpenGameArt, ücretsiz)
- OGA 3B arama: https://opengameart.org/art-search-advanced?keys=monster+rigged&field_art_type_tid%5B%5D=10 — KULLANILDI: forest-monster (CC0, animasyonlu, 2K PBR), cethiels-dragon-3d (CC0), male-city-zombie (CC0, 11 Mixamo animasyonu), thin-zombie-awake-zombie-asset (CC-BY 3.0). Atıflar public/assets/mon/CREDITS_OGA.md.
- Adaylar (ileride): night-demon (CC-BY, rar), ogre-lowpoly (CC-BY, rar), angler-man-3d (CC-BY, animasyonsuz), fatty (CC0, animasyonsuz), fireicestone-golem / lava-spawn / werebear / white-death (CC-BY-SA), nightmare-monsters (CC0, blend), mutant-grunt (CC0, çizgi), 50-monsters-pack (CC0, çizgi).
- Araç: PyPI bpy 5.3.1 (Blender Python, ücretsiz) .blend/.fbx → glb; NOT: gltf-transform meshopt iskeletli modelde konumu nicemler, ters bağlama matrisiyle telafi edilir (sorunsuz).

## 2026-12-22 — v25 kıyas ve kaynak araştırması
- Diablo Immortal 2026: news.blizzard.com 24315207 , https://news.blizzard.com/en-us/article/24262571
- Grim Dawn: Fangs of Asterkarn haberleri: pcgamer.com, wccftech.com, massivelyop.com
- GitHub ARPG'leri: marginsystems/the-lost-storm (MIT), miguelsolorio/hallowmere, feuvan/abyssfire, relintai/broken_seals — kod ya da varlık alınmadı.
- Three.js forumu (çizim yükü, parça birleştirme): discourse.threejs.org konu 58196, 47326, 89928
- OpenGameArt 3B arama: 54 model incelendi; kullanılanlar public/assets/mon/CREDITS_OGA.md. Elenen: flareteam/flare-game art_src. Kullanılmayan aday: night-demon (CC-BY 3.0).
- Kahraman: makehumancommunity/mpfb2 (CC0 gövde ve giysi) KULLANILDI.
- Doku: Poly Haven thatch_roof_angled, roof_slates_02, reed_roof_04, roof_planks, rough_plaster_broken, worn_mossy_plasterwall, weathered_peeling_timber (CC0) KULLANILDI.
- v25 kıyas tablosu: docs/KIYAS_V25.md (dört GitHub projesinin README'si 2026-12-22'de okundu).
- **Objaverse (allenai/objaverse, huggingface.co; Sketchfab CC0/CC BY)**: 53 bin adaylık süzülmüş liste. KULLANILDI: silah/kalkan/miğfer (public/assets/wep/CREDITS.md), zırh parçaları (12140, 49855, 23733, 31761, 34233, 6884, 51706, 277), çevre modelleri ve beceri geometrileri (public/assets/env/CREDITS.md), canavarlar (public/assets/mon/CREDITS_OBV.md). Aranıp BULUNAMAYAN (iyi, ücretsiz): kanat, yarasa, boğa, çan, köşesiz yumruk, ikinci bir omuzluk/kolluk. Elenen: başka oyundan sökülmüş modeller, gerçek adlı mezar taşları, çizgi film tarzı olanlar.
- **FSD50K (Freesound, CC0/CC BY; huggingface.co)**: public/assets/snd2 ses havuzu (~5.000 ses) KULLANILDI; atıf snd2 içindeki kredi dosyasında, araçlar tools/gt/ses_*.py.

## v26: seviye ilerleyişi, simgeler ve tablolar (2026-12-22)
- **Rakip ilerleyiş analizi (arama özetleri, sayfalar tek tek açılmadı):**
  - Grim Dawn: 2-50 arası seviye başına 3 beceri puanı, 51-90 arası 2, sonra 1; adanmışlık puanı seviyeden değil tapınaktan gelir (temel oyunda en çok 50); seçimler geri alınabilir. https://www.grimdawn.com/guide/character/character-basics/ , https://www.grimdawn.com/guide/character/devotion
  - Diablo 4: tavan 60'a indi, sonrası Paragon (diyar ortak); eleştiri 150 saatlik tırmanışın uzunluğuydu. https://www.ginx.tv/en/level-changes-realm-wide-paragon , https://www.pcgamesn.com/diablo-4/blizzcon-interview-max-level
  - Diablo Immortal: 60'a 16-30 saat; ~33, ~40 ve 60'ta seviye kapıları (oyuncu anlatımı). https://www.icy-veins.com/diablo-immortal/speed-leveling , https://mein-mmo.de/en/leveling-up-quickly-in-diablo-immortal-guide-to-max-level-60,832907
  - Chris Wilson (Path of Exile): eşikli güç sıçraması, düz artıştan daha ödüllendirici. https://www.windowscentral.com/gaming/diablo-2-addictive-secret-chris-wilson
  - Diablo 3 katliam ödülü: XP'den çok eğlence için; uzun seri iki kısa seriden çok verir. https://di.diablowiki.net/Massacre
- **Bizde bulunan açık:** beceriler 35. seviyede bitiyordu, 50'de Paragon tahtası, sonrası 150'ye kadar boş. Seviye atlama tek satır yazıydı, sıradaki ödül görünmüyordu.
- **Uygulanan:** shared/fate.js Kader Yolu (15 dönüm, 45 seçenek, oynanış değiştirir), seviye atlama patlaması + ekranı, XP çubuğunda sıradaki hedef.
- **Resim üretimi:** OpenVINO/LCM_Dreamshaper_v7-fp16-ov (huggingface.co, MIT), yerelde işlemciyle, hesapsız. FLUX.1-schnell Space hesapsız kotası dolu; FLUX yerelde bu makine için çok yavaş (hesap, denenmedi). openvino-genai (PyPI, Apache 2.0).
- 2026-12-22 (v27): https://m.youtube.com/watch?v=oyqf3-T_gew — "Diablo Immortal Walkthrough Part 10 | Gameplay" (Metaphysical Gaming Reviews). Emre Bey'in gönderdiği bağlantı (share.google → www.google.com → YouTube). Yalnız başlık/açıklama okunabildi; video ve altyazı YouTube bot denetiminde kapalı (LOGIN_REQUIRED). İzlenmedi. Tekrar deneme; dosya olarak istenmeli.

## v27 (2026-12-22): işleyiş kıyası (tek kusursuz bölüm için)
| Kaynak | Ne alındı | Durum |
|---|---|---|
| Emre Bey'in 3 videosu: "All Character Classes (Gameplay)", "Diablo 4 – All Boss Fights & True Ending" (@meloo), "Grim Dawn All Bosses (4K)" (@walkthroughdatabase) | Boss 2,5–4 kahraman boyu; ince üst çubuk + evre çentiği + sersemletme çubuğu; arena dövüş içinde değişir; "savunmasız" penceresi; sayılar küçük ve beyaz; ölçülen ışık .11–.165, saf siyah %0–3 | kare kare incelendi |
| d4builds.gg/database/class-skills (8 sınıf, sınıf başına 23–28 beceri) | Az beceri, her birinde küçük seçimler + 2–3 dönüşüm (element, atış biçimi ya da görev değişir); becerinin pasif ikinci hayatı → bizde **Dönüşüm** ve **Mühür Yuvası** (kendi tasarımımız) | tamamı okundu |
| forums.crateentertainment.com konu 49673, 103495, 109523, 150895 ve kategori 21 | 1.434 ayrı kurulum dizini, 84 tam metin: kurulum = tek beceri + hasar türü çevirme + tetiklenen güçler; puanlama: tek hedef, alan, dayanıklılık, can yenileme, rahatlık, eşyaya ulaşım | okundu |
| maxroll.gg/d4/resources/bosses-overview | boss mekanik özeti | okundu |
| github.com/luccacerfz/character-factory-skills (MIT) | model denetim ölçütleri: basan ayak ≤0,1 cm/kare, döngü ≤2 mm, zemin altı yok | okundu |
| grimtools.com/builds | Cloudflare 403 (yerine resmî forum kullanıldı) | KAPALI, tekrar deneme |
| x.com luccacerf/2135158063698939918 ve kolko2damage/2133526825204920376 | giriş yapmadan video ve metin vermiyor; web aramasında da izi yok | KAPALI, tekrar deneme (Emre Bey dosya olarak atarsa incelenir) |
| icy-veins.com | ağda engelli | KAPALI |

## 2026-12-23 — v27 Türkçe seslendirme
| Kaynak | Sonuç |
|---|---|
| https://huggingface.co/onnx-community/chatterbox-multilingual-ONNX (MIT) | SEÇİLDİ: Türkçe, hesapsız, işlemcide çalışır (q4 dil modeli 354 MB). Metin küçük harf + NFKD olmalı; `tokenizers<1`. Araç: tools/gt/tts27.py |
| https://huggingface.co/Systran/faster-whisper-small (MIT) | Denetim: ses yazıya çevrilip metinle kıyaslanır (tools/gt/tts27_chk.py). İlk iki cümle 0,98–0,99 |
| https://huggingface.co/rhasspy/piper-voices (tr_TR dfki) | Yedek; daha düz ses, kullanılmadı |
| x.com/kolko2damage (2133526825204920376) | Açılmadı: X girişsiz göstermiyor, web aramasında izi yok |
| publish.x.com/oembed (2026-12-23, izinli) | **X metni böyle okunur** (video değil). heynexushq/2135441024965083295 → "9 GitHub deposu ile 3B stüdyo" (liste videonun içinde, okunamadı); bağlantısı woodxbt/2135151437453631831 → "Blender + Unreal + Three.js ile hareket tasarımı"; luccacerf → "Opus 5.6 → Tripo 3.5 → ARPG, 1 sa 45 dk"; kolko2damage → yalnız video | okundu |
| github.com/zhuyansen/awesome-3d-skills | 250 depo, 25'i aynı işte denenmiş; sonuç: düz Blender Python yeterli, araçlar yalnız hızlandırıyor | okundu |
| pypi `bpy` 5.3.1 (Python 3.13) | **KURULU ÇALIŞIYOR** (/tmp/claude-0/x/bl/v): başsız Blender, Mantaflow + Cycles var → ateş/duman/buz görüntü şeritleri ve modeller burada ücretsiz üretilir | denendi |

### v28 yöntemi (2026-12-23): depolar + videolar + d4builds harmanı
| Kaynak | Alınan ders | Oyundaki karşılığı |
|---|---|---|
| x.com/de1lymoon/2135483087614332962 (oembed) | "12 GitHub deposu, 1 model, 3 aşama": önce kompozisyon | sahne önce filme alınır, sonra düzeltilir (tools/film) |
| x.com/woodxbt/2135151437453631831 | Blender + Three.js hareket tasarımı | bpy model/Cycles |
| effekseer-vfx-skill (MIT) | evre zinciri: hazırlık → kısa temas → renkli gövde → ikincil madde → dağılma; renk rolleri | client/gaz.js `blast`, client/kit28.js |
| threejs-game-skills, blender-game-skills, dream-loop (MIT) | ölç → bak → düzelt döngüsü | kare kare film + kontak tablo |
| Emre Bey'in Diablo 4 sınıf videosu | koyu sahnede en parlak şey beceri; beceri başına tek büyük biçim, tek renk ailesi | 5 Büyücü becerisi |
| d4builds | temel → çekirdek → savunma → ustalık ve becerilerin birbirini beslemesi | kor/buz/el/kaya birbirini tetikler |
- Mantaflow bpy 5.2.6 ve 5.3.1'de BOZUK (`LevelsetGrid.setConst` yok) → kendi gaz çözücümüz: `tools/gt/gaz28.py` (MacCormack + girdap + DCT basınç, ışın yürütme).
- Kopyalanan kod yok; yalnız yöntem alındı.
| x.com/mirku21/2135480609807958517 (oembed, t.co ile bağlantılar) | "12 açık kaynak depo": blender-mcp, manifold (Apache-2.0), CadQuery, nokta bulutu sahne; 5–12 yalnız videoda, web aramasında liste yok | manifold fikri: nesne kendi parçalarına kesilir (bpy'de aynı çözücü var). Nokta bulutu telefon bütçesine ve ışığımıza uymaz; blender-mcp gereksiz (başsız bpy var) |
- **Uygulandı (28.0.0):** mirku21 listesindeki manifold fikri (nesne kendi parçalarına kırılır) kütüphanesiz yapıldı → `client/kirik28.js`; üçgen → en yakın çekirdek yeterli, boolean gerekmedi.

## 2026-12-23 — v29 kaynakları
| Kaynak | Ne | Karar |
|---|---|---|
| x.com/yapayaracIar/2135645635671998487 (oembed + t.co) | "Oyun geliştirirken 20 site"; metin 3. maddede kesik, kalan 17'si açık web'de bulunamadı | aşağıdaki 3 satır |
| game-icons.net (CC BY 3.0) | 4 bin+ simge | zaten kullanılıyor (v18); v26'da boyalı simgelere geçildi |
| redblobgames.com | yol bulma, ızgara, harita üretimi anlatımı | düşman sürüsü yol bulma ve harita üretimi için başvuru |
| gameuidatabase.com | oyun arayüzü ekran arşivi | dövüş ekranı sadeleştirmede (v29) düzen başvurusu; ekran kopyalanmaz |
- **Mantaflow çözümü:** pip bpy'de bozuk, Ubuntu `blender` 4.0.2 + `tools/gt/manta_shim.c` (LD_PRELOAD) ile çalışıyor. Simülasyon `gaz29.py`, çizim bpy 5.3 ile `gaz29_ciz.py`, şerit `gaz29_serit.py`.

## 2026-12-23 — "araştır": zemin, görüntü hattı, hareket, model, dövüş hissi
| Kaynak | Lisans | Sonuç |
|---|---|---|
| api.polyhaven.com Displacement + AO | CC0 | ADAY 1: 142 tex2k setinin hepsi Poly Haven'da; harita varlığı 5 sette denendi, hepsinde var. Bizde yükseklik haritası yok |
| Poly Haven rubble, concrete_debris, muddy_tracks, dirty_tiles, rock_tile_floor_02, cobblestone_floor_09, slate_floor_03 | CC0 | ADAY 2: bizde yok |
| Poly Haven modelleri (522) | CC0 | taş/moloz süzgecinden kalan 49 modelin çoğu modern eşya ya da milyonluk kıyı taraması; yeni moloz modeli yok |
| huggingface.co/datasets/nyuuzyou/ambientcg | CC0 | ADAY 2: ambientCG aynası (2.356 varlık; Leaking 15, SurfaceImperfections 20, Smear 8, Moss 4). ambientcg.com kapalı |
| huggingface.co/datasets/gvecchio/MatSynth | CC0 / CC-BY karışık | yedek: yükseklik haritalı PBR seti; kaynak çoğu Poly Haven + ambientCG |
| github.com/localai-org/kimodo.cpp + HF LocalAI-io/Kimodo-SOMA-RP-v1.1-GGML, Llama-3-Kimodo-GGML | Apache-2.0 / NVIDIA Open Model / Llama 3 | ADAY 3: metinden hareket, işlemcide, hesapsız; süre ölçülmedi |
| github.com/nv-tlabs/kimodo | Apache-2.0 | 3'ün aslı (PyTorch); SMPL-X sürümü yalnız iç araştırma, KULLANMA |
| github.com/pwilkin/trellis.cpp + HF ilintar/trellis2-gguf | MIT; GGUF sayfası "other", DINOv3 koşulu doğrulanmadı | ADAY 4: resimden PBR model; işlemcide çok yavaş, ölçülmedi |
| github.com/TencentARC/Pixal3D (HF mousebar01/Pixal3D.cpp-GGUF) | MIT | trellis.cpp içinde de var; F16 ağırlık 11 GB+, belleğe sığmaz |
| github.com/localai-org/skin-tokens.cpp + HF LocalAI-io/SkinTokens-GGUF | Apache-2.0 / MIT | ADAY 4: otomatik iskelet + ağırlık, ~1,25 GB, işlemcide |
| HF codepawl/100style-glb | CC BY 4.0 (Ian Mason) | ADAY 5: 810 yürüyüş/koşu klibi, 100 tarz |
| HF codepawl/cmu-mocap-glb | CMU özel; asıl sayfa kapalı, doğrulanmadı | ADAY 5: 2.426 klip, 2.067'si retarget_ok |
| HF codepawl/parkour-mocap-glb | Apache-2.0 | 98 parkur klibi; dövüş yok |
| HF codepawl/rocketbox-motions-glb | MIT | 326 günlük hareket; dövüş/yara/ölüm yok |
| HF codepawl/objaverse-clean-glb | CC0 / CC BY 4.0 | ADAY 10: 21 küçük resim elendi; KNIGHT, Lion/Old Armor, Gargoyle ×2, Gothic window |
| github.com/Mesh2Motion/mesh2motion-app ve -assets | MIT + CC0 (CC-SA klasörü hariç) | ADAY 8: ejderha/kaiju/örümcek/yılan/at/tilki klipleri; modeller low-poly |
| github.com/NVIDIA/soma-retargeter, NVlabs/SOMA-X | Apache-2.0 | aktarım aracı; bpy ile kendi aktarımımız yeterli |
| HF bones-studio/seed | özel | giriş istiyor, KAPALI |
| Bandai Namco hareket seti | CC BY-NC-ND (arama özeti) | ticari yasak, ELENDİ |
| Truebones Zoo | özel | artık ücretli (100 $), yeniden dağıtım belirsiz, ELENDİ |
| Mixamo kopyaları (HF Linzhan vb.) | belirsiz | yeniden dağıtım lisansı yok, ELENDİ |
| RancidMilk (itch.io) | özel | CMU çevirisi; itch.io ağda kapalı |
| github.com/nwpointer/three-landscape | MIT | arazi harmanı; altıgen döşememiz zaten var, kod gerekmez |
| github.com/unitycoder/TerrainHeightBlend-Shader | MIT | Unity; yalnız yöntem |
| npm @promontis/threejs-pom | bakılmadı | WebGPU ister, uymaz |
| github.com/marcofugaro/three-projected-material | MIT | yansıtmalı doku; atlas çözümümüz daha ucuz |
| github.com/0beqz/realism-effects | MIT | TAA/SSGI/hareket bulanıklığı; goruntu29.js karşılıyor, telefon kanıtı yok |
| github.com/Ameobea/three-volumetric-pass | lisans dosyası yok | ELENDİ |
| github.com/N8python/n8ao | CC0 | kendi ortam örtülmemiz var |
| github.com/cdrinmatane/SSRT3 | MIT | Unity SSGI; telefona taşındığına dair kanıt yok |
| npm aramaları (three decal/splat/parallax/volumetric/ssgi/taa/puddle/froxel) | — | WebGL2'de telefon kanıtlı yeni paket yok; tekrar arama |
| Sun 2005 analitik saçılma, cs.columbia.edu/~bosun/sig05.htm | makale | ADAY 6: sayfa açılmadı, arama özeti |
| Capcom SFV semineri 131545; Sakurai sütunu (sourcegaming.info) | makale | ADAY 7: 9/11/13 kare; ikili donma. Yalnız arama özeti |
| arxiv 2208.06155 (vuruş hissi çalışması) | makale | arama özeti: duraklama + ses uyumu + kamera etkili; sayfa 403 |
| pcgamer (Avowed, MH Wilds), wikidocs.net/461505, ssbwiki Hitlag | makale | pcgamer Avowed, wikidocs ve ssbwiki 403; MH Wilds denenmedi |
| marginsystems/the-lost-storm (yeniden) | MIT | README'de vuruş duraklaması yok; yer işareti gölgelendiricisi (ground-light.ts) fikir olabilir |
| miguelsolorio/hallowmere | lisans dosyası yok | kod alınamaz |
| Cinderwake, Chain Slainer, living-superweapon | bulunamadı/doğrulanmadı | kaynak alınmadı |
| OpenGameArt 3B (monster, demon, creature, armor, zombie, skeleton, beast, knight; en yeni önce) | karışık | yalnız başlıklar tarandı; kayıttakilerin üstünde belirgin gerçekçi yeni model görülmedi |

## 2026-12-23 — X gönderilerindeki depo listeleri (ikinci tur)
| Kaynak | Lisans | Sonuç |
|---|---|---|
| cdn.syndication.twimg.com (4 gönderi) | — | 403; X videoyu dışarı vermiyor, zorlanmadı. Videonun içindeki listeler okunamadı |
| t.co zincirleri: x.com/i/article/2135143098682601472, 2135310546949865472, 2131342090516766720 | — | X makaleleri giriş istiyor, okunmadı |
| github.com/adamroszyk/awesome-3d-studio (web araması) | liste | 20 depo; X listeleriyle aynı konular (aynı liste olduğu doğrulanmadı). Bize yarayan aday: TRELLIS ailesi (resimden model), lygia (gölgelendirici parçaları; lisansı özel, kod alınmadı). Kalanlar CAD/tarama/nokta bulutu |
| github.com/iamlukethedev/The-Ninth-Vigil | MIT | Tarayıcıda izometrik ARPG. Alınan ders: meşale havayı değil taşı aydınlatmalı (tek renk pusun ana sebebi), pozlama tavanı sahneye göre düşük tutulmalı, siyah gerçek siyah kalmalı. v29'a uygulandı: pozlama tavanı 1,9 → 1,18, ışık halesi ~%80 azaltıldı. Kod kopyalanmadı |
| github.com/VictorZakharov/last-stand, Sonali-Sharma-tech/exilum | MIT | kısmen okundu → aşağıda "Kod düzeyinde okuma" |

### v29 "20 site" listesi (Emre Bey'in ekran görüntüsü, 17'si okunuyor; ağ izni verildi)
| Kaynak | Ne çıktı | Bizde |
|---|---|---|
| gamedeveloper.com/design/7-design-lessons-from-the-history-of-diablo | "Anne testi": kılavuzsuz anlaşılmalı; oynanabilir hâl hep elde olsun; her karar için eksisini tart; yeni/eski dengesi 70/30 | ders; arayüz denetiminde ölçüt |
| gamedeveloper.com …accessibility-in-diablo-ii-resurrected | renk körü seçeneği, büyük yazı + arayüz ölçeği, ıska yazısı, sarsıntı kapatma, ses kanalı ayarları | sarsıntı, titreşim, hasar sayısı ayarı VAR; **yazı/arayüz ölçeği ve renk körü seçeneği YOK** |
| gamedeveloper.com/audio/how-audio-design-enhances-diablo-2 | yakın dövüş sesleri: streç filmli kavun/sebze ezme kaydı (etli + oyuk ses) | öneri: vuruş sesine ıslak/oyuk katman |
| gdcvault.com 1034343 (Diablo IV ses, yalnız özet okundu) | canavar sesi sınırı + ÖNEM sırası, konuşma/efekt/müzik kısma | sınır (20 efekt, 9 canavar) ve kısma VAR; **önem sırası YOK** |
| gdcvault.com 1034222, 1034353, 1027558, 1021776 (yalnız özet; video izlenmedi) | D4 çevre sanatı, sanat performansı; D2R çizici; ganimet dönüşümü | başvuru |
| redblobgames.com/pathfinding/tower-defense | tek taramayla bütün düşmanlara yol (akış alanı) | VAR (sim.js computeFlow, 0,4 sn'de bir) |
| gameaccessibilityguidelines.com/full-list | okunur yazı boyu, yüksek karşıtlık, yalnız renkle anlatma, basılı tutmaya seçenek, ayrı ses ayarları | yukarıdaki eksiklerle aynı |
| easings.net | easeOutBack .34,1.56,.64,1 · easeOutExpo .16,1,.3,1 | skillfx `back/ease` VAR |
| game-icons.net (4180), fonts.google.com, freesound.org (indirme girişli; FSD50K ile alındı) | simge, yazı tipi, ses | simge ve ses KULLANILDI |
| mapeditor.org, lospec.com, sfxr.me, beepbox.co | 2B harita, piksel palet, retro ses/müzik | tarzımıza uymuyor (çizgi film/alakasız müzik yasağı) |
| gamalytic.com | Steam satış tahmini | oyuna katkısı yok |
| shadertoy.com, gameuidatabase.com, itch.io/jams, steamdb.info | robot denetimi (403) | okunamadı, zorlanmadı |
| 18–20. maddeler | ekran görüntüsünde kapalı | okunamadı |

### mirku21 "12 açık kaynak depo" — 5–12. maddeler (Emre Bey'in ekran görüntüsüyle adları okundu; depolar indirilip bakıldı)
| Depo | Lisans | Ne işe yarar | Bizde |
|---|---|---|---|
| playcanvas/supersplat | MIT | nokta bulutu sahne düzenleyici | uymuyor: sahne sabit, ışık almaz, telefonda ağır |
| Genesis-Embodied-AI/Genesis | Apache-2.0 | robotik/akışkan benzetimi (GPU ister) | duman/ateş benzetimi Blender Mantaflow ile yapıldı (gaz.js); ek kazanç yok |
| raysan5/raylib | zlib | C oyun kütüphanesi | tarayıcı/three.js oyununa taşınmaz |
| dimforge/rapier | Apache-2.0 | 3B fizik | oyunda YOK (kodda arandı); parçalar ve savrulma kendi motorumuzla: `client/phys.js` |
| patriciogonzalezvivo/lygia | Prosperity 3.0 (ticari olmayan) | gölgelendirici parçaları | kod alınmadı (lisans); ssao/ssr/pbr karşılıkları goruntu29.js'te var |
| remotion-dev/skills, motion-canvas, rive-wasm | – / MIT / MIT | video ve vektör animasyonu | oyun içi 3B'ye katkısı yok; tanıtım videosu istenirse remotion |
| pmndrs/postprocessing | zlib | 30+ görüntü efekti | parıltı, TAA, AO, yansıma, göz uyumu bizde VAR; **eksik olan ShockWave fikri alındı** → goruntu29.js `dalga` (kendi yazımımız: yere yatık elips, en çok 3 dalga, tek geçişin içinde) |

### mirku21 listesinin 1–3, 6, 7. maddeleri: depoların dosyaları da açıldı (2026-12-23, ikinci tur)
| Kaynak | Lisans | Sonuç |
|---|---|---|
| github.com/ahujasid/blender-mcp | MIT | Kılavuzlar (animasyon, bölüm tasarımı, malzeme) okundu. Alınan: kuyruk ve yele gövdeden 2–4 kare geç gelir, büyük hamleden önce gerilme, sonra taşma → dört ayaklıların klipleri (`tools/gt/b29/dort.py`). Köprünün kendisi gereksiz: Blender burada zaten doğrudan çalışıyor |
| github.com/elalish/manifold | Apache-2.0 | Parçalama fikri v28'de alındı (`client/kirik28.js`); örnekler matematik biçimleri |
| github.com/CadQuery/cadquery | Apache-2.0 | Makine parçası çizimi (delik, pah, plaka); canavar ve zindan için karşılığı yok |
| github.com/raysan5/raylib | zlib | C oyun çekirdeği; gölgelendirici örnekleri (sis, bloom, kontur, PBR) bizde olanın basiti |
| github.com/dimforge/rapier | Apache-2.0 | **Düzeltme: oyunda YOK**, fizik kendi motorumuz (`client/phys.js`, v25). Yeni sürümlerde kumaş ve yumuşak cisim örnekleri var; web paketinde karşılığı ve telefondaki maliyeti denenmedi |

### Kod düzeyinde okuma: hangi dosya, bizde ne var (2026-12-23)
Kural: kaynaktan yalnız ilke alınır, kod ve görünüş alınmaz; karşılığı bizim dünyamızın diliyle yazılır.
| Depo · dosya (okunan kısım) | İlke | Bizde | Durum |
|---|---|---|---|
| The-Ninth-Vigil · `HitFeel.js` (ilk ~19 KB) | tepki, darbenin cana oranına göre büyür | `server/sim.js` damageMon `w`, `client/main.js` case 'hit' ve `don` | v29'da eklendi |
| The-Ninth-Vigil · `AI.js`, `ai/Brain.js` | hazırlık süresi bedene göre; ıskalayan açık kalır | `server/sim.js` canavar saldırı döngüsü (`wind0`, `lk`, `recT`) | v29'da eklendi |
| The-Ninth-Vigil · `CombatSystem.js` (savurma bölümü) | kurbanlar kılıcın geçiş sırasıyla tepki verir | yok, hepsi aynı anda | eksik |
| The-Ninth-Vigil · `Brain.js` | bekleyen düşman aldatma hamlesi yapar | yok, bekleyenler yalnız çevreler (`server/ai.js` packOrders) | eksik |
| The-Ninth-Vigil · `Pacing.js`, `PackDirector.js` (ilk bölümleri) | boss öncesi sessizlik; sürüler okunur dizilişle kurulur | sürü rolleri var, sessizlik ve diziliş yok | eksik |
| last-stand · `combat/fling.ts` (ilk yarı) | ceset, artan hasar kadar ve vuruş yönünde savrulur | `sim.js` killMon `ok`, `main.js` case 'die'; arkadakini devirme bizim ekimiz | v29'da eklendi |
| exilum · `combat/combat.js` (25–130, 250–420) | en çok birkaç düşman aynı anda saldırır | zaten var (`sim.js`, 5 yakıncı) | var |
| blender-mcp · animasyon ve bölüm kılavuzları | kuyruk ve yele gövdeden geç gelir | `tools/gt/b29/dort.py` klip `gec` | v29'da eklendi |

**Okunmadı:** yukarıdaki dosyaların kalan kısımları; The-Ninth-Vigil Loot/Director/Encounters/Shrines/Bestiary/Trails; last-stand ragdoll/enemyAI/strikes/models; exilum ai.js. Genesis, supersplat, motion-canvas, rive ve remotion'ın kodu da okunmadı, yalnız tanıtım ve klasör yapısı görüldü.

## 24 Aralık — Emre Bey'in görseli: Three.js + WebGPU + yapay zekâ modelli dövüş sahnesi (Portekizce yazı; proje adı görselde yok, sahnenin kendisi görülmedi)
| Kaynak | Lisans | Sonuç |
|---|---|---|
| opengameart.org/content/universal-animation-library-2 (Quaternius; paket indirildi, UAL2_Standard.glb içi okundu) | CC0 | ADAY 1: 43 hareket; Sword_Regular_A/B/C + toparlanma, Sword_Dash, Sword_Block, Shield_OneShot/Dash, Melee_Hook, Hit_Knockback. Uygulanmadı, onay bekliyor |
| TRELLIS.2 (github.com/microsoft/TRELLIS.2) | MIT; nvdiffrast ve DINOv3 koşulu ayrı | yalnız arama özeti okundu; bu makinede ekran kartı yok (RTX 5090'da ~100 sn/model, topluluk ölçümü) |
| MOSS-Image (github.com/OpenMOSS/MOSS-Image) | Apache-2.0 olduğu ikinci elden, doğrulanmadı | aynı engel; resimlerimizi zaten yerelde üretiyoruz |
| Marigold (github.com/prs-eth/Marigold) | kod Apache-2.0, ağırlık OpenRAIL++ | resimden normal/pürüz; Poly Haven dokularımızda bunlar hazır, gerek yok |
| SeedVR2 | bakılmadı | doku büyütme |
| Three.js 0.188 WebGPU | MIT | bizde r187 WebGL; geçiş tüm gölgelendiricilerin yeniden yazımı demek |

## 24 Aralık 2026 — V30 kıyası: Diablo 4 neden iyi hissettiriyor (rapor: docs/D4_KIYAS_V30.md)
Yalnız tasarım ilkesi alındı; ses, görsel, metin ve kod alınmadı. Kod okundu, oyun çalıştırılmadı.

| Kaynak | Ne kadarı okundu | Alınan ilke |
|---|---|---|
| news.blizzard.com 23731236 (Ekim 2021, ses) | tamamı | rastgele çeşitleme, ses başına kesin sınır, önem sırası, atış + yol + isabet, yaşayan ortam, kırılan parça sesleri |
| news.blizzard.com 23746639 (Aralık 2021, efekt) | büyük bölümü | önce oynanış okunurluğu, efekt gücü beceri gücüyle orantılı, hasarın silah hareketini izlemesi, beceriye göre ölüm |
| news.blizzard.com 23788294 (Mart 2022, çevre) | eşleşen bölümler | ayrıntıyı oyun alanına göre artır/azalt, yumuşak ışık, bölgesel hava |
| news.blizzard.com 24077223 (Sezon 4) | eşleşen bölümler | üstün eşyaya ayrı ses ve simge, üç kademeli tehdit |
| news.blizzard.com 24243142 (Sezon 11) | eşleşen bölümler | her canavara belirgin rol, daha az yığılan sürü |
| us.forums.blizzard.com 106390, 221394, 220352, 259106, 7049, 211473, 246766, 169577 | tamamı | kalkan göstergesi, efekt saydamlığı, ölüm nedeni, ödül basamağı, ses sürgüleri, konuşmada kısma, lanet işareti |
| us.forums.blizzard.com 13290 | tamamına yakını | savuruş çeşidi, kahramanı saklamayan savunma efekti, sisle solmayan karanlık |
| us.forums.blizzard.com 11146 | eşleşen bölümler | rapora girmedi |
| us.forums.blizzard.com 204062, 227673; gamingtrend.com sayfası | dizine alındı, okunmadı | — |
| killscreen, violetrecording, Riviere (Scribd), aigamedev.ai, gamepressure, pcgamer, kotaku, dexerto, mein-mmo, screenrant, nme, GDC 2024 oturum özetleri | yalnız arama özeti | vuruş katmanları, 4–12 çeşit, en önemli iki düşman öne |
| discourse.threejs.org 84622, electron #9938, forum.babylonjs.com 47791 | yalnız arama özeti | exe kendiliğinden FPS kazandırmaz |
| www.icy-veins.com | site otomatik erişimi reddetti (403) | zorlanmadı |
| screenrant.com | ağ izni yok | özet kullanıldı |
- **Universal Animation Library 2 (Quaternius, CC0)** — https://opengameart.org/content/universal-animation-library-2 , https://quaternius.com/packs/universalanimationlibrary2.html : 11 kılıç/kalkan hareketi KULLANILDI (public/assets/hero/anims2.json ← tools/gt/ual2.py).
- **FSD50K, ikinci kullanım (V30)**: başlık/etiketle türü doğrulanmış 526 kayıt KATMANLANDI → public/assets/snd3 (648 dosya; atıf snd3/CREDITS.md; araçlar tools/gt/ses30_al.py → ses30_olc.py → ses30.py). snd2 havuzundan yalnız türü uyan 1.058 kayıt kullanılıyor (pool30.json); kalan ~3.950 kayıt tınıya göre seçilmişti, artık çalınmıyor. Oyun içi kıyas: tools/ses30.cjs.

## 24 Aralık 2026 — Diablo 4 derin analizi (süreç ajanı okudu/izledi; ana oturum bu kaynakları kendisi AÇMADI)
| Kaynak | Ne için |
|---|---|
| news.blizzard.com 24267729, 24267728, 24302578, 24244399, 24107497 | yeni beceri ağacı (her aktif beceriye üç yol), Warlock, Tılsım, War Plans |
| maxroll.gg/d4: item-crafting, horadric-cube, masterworking-guide, runewords-overview, paragon-boards, nightmare-dungeons, war-plans, charged-bolts-sorcerer-guide, 19 boss rehberi | eşya geliştirme, kombinasyon, boss hamleleri |
| Steam 2344520 / 3043530 / 3958690 resmî videoları | görüntü kıyası (tanıtım videosu en iyi anı gösterir) |
| archive.org twitch-vod v1868173197, v1768553881, v1769207137, v1828432162, v1839532085, v2280842855; youtube-ek7XcV4chm4, QR7cE-FrDyQ, 7KSBys3K1oU, ogA7FwDRZ30, 7ekgufLa-q4, 8rIIxuG8WWs | sınıf ve boss oynanışı |
| Kapalı: YouTube videosu, GameSpot, X videosu, news.xbox.com, mobalytics.gg | zorlanmadı |

### Fizik ve çevre araştırması (2026-12-25; ajan oturumu izledi, bu oturum yalnız kod bulgularını doğruladı)
| Kaynak | İzlenen yer | Alınan ilke |
|---|---|---|
| Steam 2694490: 257551408, 257512453, 257495599, 257407742 | PoE2 fizik/çevre, seçilmiş saniyeler | yürüyen beceri ışığı, kalan moloz, kırağı yayı |
| archive.org twitch-vod-v2322464155 | PoE2 1700-1790, 2000-2060, 3640-3700 | sis arenası, ateş duvarı, kırağı kalıntısı |
| Steam 3043530/257062664 | D4 20-32, 56-78 | ceset yığını, ip hattı, iki kişilik kapı |
| youtube be-uij9ysBKs4w, be-ek7XcV4chm4, be-q1Sb0Yo8U6k | D4, fizik için yeniden | kalıcı ceset, yıldırım ışığı |
| Steam 1371980/257463222, 257129364; youtube 7FnTubWXxyM | No Rest for the Wicked | uçuşan yaprak, gürültü halkası |
| Steam 1154030/257173772, 219990/2029862, 435150/256694830 | Titan Quest 2, Grim Dawn, Divinity OS2 | kalabalık köprü, zincir patlama |
| news.blizzard.com 23788294, 23746639 | yalnız fizik/yıkım paragrafları | menteşeli kırılma, isabet kemiğine kuvvet |

### V31 2.0 yüz ve mimik kaynakları (2026-12-25)
- makehumancommunity/mpfb2 (GitHub, `src/mpfb/data`, veri CC0): `targets/*` yüz kemiği ve mimik hedefleri, `uv_layers` → `tools/gt/yuz31/kafa.py`, `kimlik.py`. Kullanıldı.
- npm'deki MakeHuman deri dokuları: 512 px, yetersiz → kullanılmadı. Ten, göz, kirpik ve saç bütünüyle kendi üretimimiz (`doku.py`, `goz.py`, `sac.py`); gerçek kişi fotoğrafı yok.

### Dark World (2026-12-30)
- https://dark-world-play.pages.dev/ : tarayıcı ARPG demosu, büyücüyle ~5 dk oynandı (seviye 4, ilk bölge), metin dosyası tarandı. Not ve öneriler: `docs/kiyas32/DARK_WORLD.md`. Kod/varlık alınmadı.

### Beş güncel bağımsız ARPG (2026-12-30), rapor `docs/kiyas32/INDIE5_2026.md`
Oyunlar oynanmadı, video ve görüntüye bakılmadı. Kod/varlık alınmadı, yalnız tasarım dersi.
| Kaynak | Nasıl bakıldı | Sonuç |
|---|---|---|
| Shape of Dreams: https://store.steampowered.com/app/2444750/ , https://store.steampowered.com/news/app/2444750/view/671756462640335823 , https://store.steampowered.com/news/app/2444750/view/675132259300278483 , https://store.steampowered.com/news/app/2444750/view/519725729918747801 , https://store.steampowered.com/news/app/2444750/view/500584344614600756 , https://store.steampowered.com/news/app/2444750/view/686381111896442772 | mağaza sayfası ve geliştirici yazıları okundu (ilgili bölümler) | SEÇİLDİ, raporda |
| Alabaster Dawn: https://store.steampowered.com/app/3110760/ , https://store.steampowered.com/news/app/3110760/view/684147707010351694 , https://store.steampowered.com/news/app/3110760/view/686392527015641539 | mağaza sayfası ve geliştirici yazıları okundu (ilgili bölümler) | SEÇİLDİ, raporda |
| Cinderwake: https://store.steampowered.com/app/5404010/ , https://store.steampowered.com/news/app/5404010/view/705537268888110061 , https://store.steampowered.com/news/app/5404010/view/705537268888109956 , https://store.steampowered.com/news/app/5404010/view/705537268888110032 , https://store.steampowered.com/news/app/5404010/view/431946223142833057 | mağaza sayfası ve geliştirici yazıları okundu (ilgili bölümler) | SEÇİLDİ, raporda |
| Mina the Hollower: https://store.steampowered.com/app/1875580/ , https://store.steampowered.com/news/app/1875580/view/618845604788830688 | mağaza sayfası ve geliştirici yazıları okundu (ilgili bölümler) | SEÇİLDİ, raporda |
| Echoes of Mystralia: https://store.steampowered.com/news/app/974480/view/696523089338436161 , https://store.steampowered.com/app/974480/ , https://store.steampowered.com/news/app/974480/view/678516939583128083 , https://store.steampowered.com/news/app/974480/view/678516939583129164 , https://store.steampowered.com/news/app/974480/view/707780820824228674 | mağaza sayfası ve geliştirici yazıları okundu (ilgili bölümler) | SEÇİLDİ, raporda |
| Steam mağaza: Titan Quest II 1154030, Hell Clock 1782460, Slormancer 1104280, Realm of Ink 2597080, Dragonkin 1863430, Dimraeth 2402680, Cursemark 3219180, Windblown 1911610, Draemony 5452650, Tormentis 1782480, Fleshgrinder 5078480 | yalnız tarih, oran, yorum sayısı | elendi, nedeni raporda |
| Steam mağaza: The Hero's Legacy 5416430, Achilles Survivor 2922410, Striving for Light 1646790, LORT 2956680, Ravenswatch 2071280, Hyper Light Breaker 1534840, Moonlighter 2 2350790, Wizard of Legend 2 2193540, SWORN 1763250, Soulstone Survivors 2066020, Towerborne 2458830, Rotwood 2015270, Tiny Rogues 2088570, Hammerwatch II 1538970, Curse of the Dead Gods 1123770, Fatekeeper 2186990, Wish Me Well 2140310, Tower of Kalemonvo 2351860, Halls of Torment 2218750, Hades II 1145350, Death Must Die 2334730 | yalnız tarih, oran, yorum sayısı | aday taraması; seçilmedi |
| https://cogconnected.com/review/shape-of-dreams-review/ , https://www.indie-games.eu/shape-of-dreams-deep-and-rewarding-roguelite/ , https://www.thegamer.com/shape-of-dreams-mixed-reviews-steam/ , https://steamcommunity.com/app/2444750/discussions/0/599665349675535247/ , https://steamcommunity.com/app/2444750/reviews/ , https://need4games.ro/en/alabaster-dawn-review , https://powerupgaming.co.uk/2026/05/12/alabaster-dawn-early-access-review/ , https://steamcommunity.com/app/3110760/negativereviews/ , https://finalboss.io/alabaster-dawn-how-to-clear-the-prologue-boss , https://www.digitaltq.com/game/alabaster-dawn/unyielding-solidarity-part-two , https://steamcommunity.com/app/5404010/reviews/?browsefilter=toprated , https://gamedb.ai/games/5404010-cinderwake , https://giantbomb.com/reviews/mina-the-hollower-review , https://stevivor.com/reviews/mina-the-hollower-review/ , https://www.wavebeem.com/blog/2026/review-mina-the-hollower/ , https://minathehollowerwiki.com/wiki/guides/all-regions , https://www.minathehollower.cc/walkthrough/complete-guide-overview/ , https://www.minahollower.com/blog/boss-tier-list.html , https://gameobserver.com/echoes-of-mystralia-early-access-review-memories-of-magic-gameobserver-recommends/ , https://tryhardguides.com/echoes-of-mystralia-early-access-review/ , https://www.gamepressure.com/games/echoes-of-mystralia/zf73c2 , https://gametyrant.com/news/echoes-of-mystralia-early-access-impressions , https://echoesofmystralia.wiki/guides/ , https://echoesofmystralia.wiki/guides/beat-therakan/ | yalnız ARAMA ÖZETİ, sayfa açılmadı | övgü, yakınma ve boss bilgisi raporda [A] |
| Tarayıcı oyunları: Veydris (moddb.com/games/veydris), Grimward (bogdanionescu.itch.io/grimward), Grim Embers (itch.io listesi) | yalnız arama özeti | bağımsız yorum yok, seçilmedi |
| steamcommunity.com, shared.akamai.steamstatic.com, arpgfinder.com, cinderwake.wiki, bullethaven.com, vaporlens.app, metacritic.com, noobfeed.com, pcgamer.com, moddb.com, crazygames.com, play.google.com, gamespress.com, en.wikipedia.org | ağda kapalı; game8.co ve itch.io 403 | okunamadı, zorlanmadı |

### Sekiz alan kıyası (2026-12-30), rapor `docs/kiyas32/SEKIZ_ALAN.md`
Hiçbiri oynanmadı; kareye bakıldı, ses yalnız ölçüldü. Kod/varlık alınmadı.
| Kaynak | Nasıl bakıldı | Sonuç |
|---|---|---|
| archive.org youtube-7KSBys3K1oU (D4) | indirildi; 8 sn'de bir + 4 sık kesit, ses ölçümü | gezinti −26, boss −14 LUFS; boss ölümü ~5 sn; su canavarı doğuşu |
| archive.org twitch-vod-v2765709045 (D4) | bayt aralığı (dosya .ts yapısında); 40 nokta + 3 kesit | kent, lağım, yer altı ışığı; yalnız ilk ~5000 sn D4 |
| archive.org twitch-vod-v2642162223, LucyPyre.20251213-165956 (PoE2) | aynı yol; 40'ar nokta + 5 kesit | tarla, yer sisi, ağaç gezme; ses yayıncı yüzünden kirli |
| archive.org alabaster-dawn, youtube-9N8EG2RM25k (Mina) | indirildi; genel + sık kesit | temiz ada rengi; bossların zemini değişiyor |
| Steam filmleri: 2444750/1164321452, 3110760/438249169, 5404010/1415709438 ve 1489529898, 1875580/204589115, 974480/997478249 ve 517989472, 1371980/1937132430, 899770/29619754 ve 885041956, 2694490/448308184 | kare tablosu; bir bölümünde ses ve parlak alan ölçümü | kırılma süresi (Mystralia 85,6–87,3), dönüşüm (LE 55–59, PoE2 158–164), WICKED 27 dk'lık filmde kurgusuz oynanış |
| Steam filmi 2344520/65795957 (D4) | genel bakış | bütünüyle sinematik, oynanış yok |
| YouTube önizleme kareleri: 4z5-3ZD-vGM, Z-O5w3zwrmU, InrwbwqMMz4, Iz5yfLTRjF8, fJxDEhAvi3k, bl8pyuIg9ck, cCEmdR0XNTY, 5TYNwd4AkAE | 10 sn'de bir küçük kare (vuruş hissi için yetmez) | menüde geçen süre (~%60 CIN, ~%40 MYS); V Rising gece–gündüz ~18 dk |
| YouTube duvarda: E11d1dwbNlw, INy_QHj7bFg, npFe3rx545A, UztuCIStPf0, TbiZdpMy2sc, GHCo7vxFdCw, NdKrsAetqtY, CJ2czV1SOEE | bot/yaş duvarı, aşılmadı | bakılmadı |
| https://news.blizzard.com/en-us/article/23731236/diablo-iv-quarterly-updateoctober-2021 , https://news.blizzard.com/en-us/article/23788294/diablo-iv-quarterly-updatemarch-2022 | özetleyici araçla okundu | D4 "yaşayan ses"; menteşeli kırılma, hava ve zemin |
| https://store.steampowered.com/news/app/2694490/view/521968650881597513 | ilgili cümleler okundu | PoE2 ses katmanı, sınır, öncelik |
| Steam geliştirici yazıları 2444750, 3110760, 5404010, 1875580, 974480, 1371980, 219990, 899770, 1604030, 2694490, 2344520 | indirildi, sözcükle arandı (baştan sona okunmadı) | LE ragdoll sınırı, WICKED fizik/ot, CIN çatlak eşya, LE dövme payı |
| https://maxroll.gg/last-epoch/resources/beginner-crafting-guide | özetleyici araçla okundu | dövme payı, mühürle/sök/kır |
| twitch-vod-v2730528486 (Shape of Dreams) | 24 noktadan kare çıkmadı | bakılamadı |
| Kapalı: blog.playstation.com, www.asoundeffect.com, blog.stunlock.com | ağda kapalı | zorlanmadı |

## 30 Aralık 2026 — Diablo 4 derin analizi, üçüncü tur (rapor: docs/kiyas32/D4_DERIN.md)
| Kaynak | Ne bakıldı | Sonuç |
|---|---|---|
| archive.org twitch-vod-v1769207137 (Büyücü; daha sık kareyle yeniden) | 50 nokta + 3 kesit + 15–30/sn şerit | büyü 1 karede tam boy, parlaklık 0,1–0,2 sn, iz 0,5 sn |
| archive.org twitch-vod-v2272299290 (Vessel of Hatred bütün hikâye) | ~290 nokta + 6 kesit | Haberci, Ah Bulan, Muhafız, Ashava; 15 yerin renk ölçümü; 10 dk'da 9 olay |
| archive.org twitch-vod-v1868173197 (Barbar, Lilith; daha sık yeniden) | 50 nokta + 5 kesit | Lilith iki evre, Karum, Ashava uyarı süreleri |
| archive.org 2023-06-17_Destiny_Finishing…, twitch-vod-v1828432162, twitch-vod-v1888179246, twitch-vod-v2771472706 | genel + 30–60 sn kesit | Haydut, Druid, Nekromant, İblis çağıran |
| archive.org twitch-vod-v1768553881, v2280843524, v2768792226 | yalnız genel tablo | yeni bulgu yok; ilki Büyücü/Barbar 2023 |
| archive.org youtube-QR7cE-FrDyQ, youtube-7ekgufLa-q4, youtube-7KSBys3K1oU (yeniden) | tamamı 2,5–8 sn'de bir + sık şerit | Barbar, İblis çağıran, Şövalye; koşu/sürü gürlük farkı |
| archive.org diablo-4-lilith-all-cutscenes-cinematic-topaz-hdr | 24 sn'de bir + ses ölçümü | kötünün yüzü ~200 sn sonra; cümle arası 1,3–2,6 sn sessizlik |
| archive.org youtube-3AAZJXcb0AU (Rise of the Butcher) | konuşmanın tamamı makineyle yazıya döküldü | Kasap tasarımı: hız, tek kanca, sol-sağ ritim, unutulunca dönüş (Gorvan için) |
| archive.org youtube-8rIIxuG8WWs | 2 sn'de bir | güncel 8 sınıf listesinin kanıtı |
| us.forums.blizzard.com/en/d4 (sınıf bölümleri, LoH, genel; 2026) | 277 ileti, 146'sı ayrıldı; 34 eski konu; hikâye 4, Büyücü 6 konu | hata 45, şans 29, dar yapı 22, yapı zevki 17 |
| maxroll.gg d4/resources/bosses-overview, d4/bosses/{mephisto,the-butcher,belial-lord-of-lies,harbinger-of-hatred,urivar,corrupted-reaper}-boss-guide, ball-lightning-sorcerer-guide | özetleyici araçla okundu | güncel boss listesi ve ayırıcı kurallar |
| news.blizzard.com 24267729 (yeniden) | özetleyici araçla okundu | Druid biçim seçimi, Nekromant ayrımı |
| pcgamer, pcgamesn, windowscentral, gameinformer, gamingbolt, destructoid, gamingtrend, stevivor | SAYFA AÇILMADI; yalnız arama özeti | ilk altısı ağda kapalı; son ikisi hiç denenmedi |
| icy-veins.com, game8.co (403); Steam appreviews (302, ana sayfaya) | alınamadı | zorlanmadı |
| archive.org kapalı sunucularda: youtube-DQpmhw46EUY, v34rg4Fa9Lw, mO3LMZIlUXk, -w8brdAEYvM, 39A0oIAHwgU, 5DaVf5G5GsU; twitch-vod-v2758983557, v2759147355, v2759209478, v2763146385, v2768416093, v2770670220, v2272372475, v2270834073, v2281577900, v2362275685, v2362395177, v1837434104, v1859359454 | bakılmadı | izin çıkarsa önce DQpmhw46EUY ve v2758983557 |

### PoE2 derin analiz (2026-12-30) → `docs/kiyas32/POE2_DERIN.md`
| Kaynak | Lisans / erişim | Sonuç |
|---|---|---|
| archive.org twitch-vod-v2554507990 (PoE2 0.3, Büyücü, 6 sa) | yalnız izleme | baştan 2. perdeye; beceri 20/sn, 2 yürüyüş, bölge rengi, sürüde kahraman okunurluğu, temiz vuruş sesi |
| archive.org twitch-vod-v2320592167 (Geonor), v2323915037 (Doryani) | yalnız izleme | hamle uyarısı 8/sn; yayıncının sustuğu uzun aralıklar (ses) |
| archive.org fubgun-poe2-050, 29.05.2026 yayını (Korucu 0.5) | yalnız izleme | oyun sonu sürüsü; kahraman zor okunuyor. Aynı arşivin 27.05 kaydı çoğunlukla sohbet |
| twitch-vod-v2784064674, v2767476505, v2792312214 | bakıldı | **PoE2 oynanışı YOK**, yeniden bakma |
| twitch-vod-v2320610365 (0.1), v2784489320 (0.5; oyun ~22000. sn'den sonra), LucyPyre.20251213 | yalnız genel bakış | sınıf ayrıntısı için bakılabilir |
| YouTube önizleme kareleri: bYojhaQh5wk (yalnız liste), qayHNdVBDdQ, Dls8DuoXWOk, 0hr_kBlDz3g, XCwz3HhQw1c, nh_oSZDrV8U, LGQwr8DXLY8, Z2jo7PekrEM ve 15 tek boss kaydı | yalnız önizleme | 1.0'ın 1-6. perde bossları; sonra bot duvarı, durduruldu |
| Steam filmleri 257407742, 257512453, 257512436 | yalnız izleme | 2,5 sn'de bir genel bakış |
| store.steampowered.com PoE2 duyuruları (284 metin; 1.0 SSS, 17.12 düzeltmeleri, ölüm dökümü, müzik albümü okundu) | yalnız okuma | 10 sınıf / 26 yükseliş; Gölge zayıf, 5. perde bossu haksız |
| steamcommunity.com/app/2694490/reviews | yalnız okuma, çerezsiz | 160 yorum, konu sayımı |
| www.pathofexile.com/forum 2213, 2217, 2218 | açık; yalnız okuma | 3603 başlık tarandı, 23'ü okundu; efekt/görünürlük yakınması |
| maxroll.gg: 1.0 yama notu kopyası, sınıf tablosu, 1. perde boss ve sır rehberi, zanaat | yalnız okuma | Geonor sözü bitince atlıyor; kalıcı sapak ödülleri; boss becerisi veren tek eşya |
| Kapalı: pathofexile2.com, poe2wiki, poewiki, poe2db, pcgamer, gameinformer, cogconnected, pixeltwelve, multiplayer.it, notebookcheck; archive sunucuları ia601402, ia903206, ia801005, dn800206, dn801203, dn801208 | ağda kapalı | zorlanmadı |

### 2026-12-30 öteki oyunlar derin bakış (Hades, Hades II, Grim Dawn; ayrıntı `kiyas32/DIGER_DERIN.md`)
| Kaynak | Nasıl | Sonuç |
|---|---|---|
| YouTube önizleme kareleri: tQBbFaGCstQ, SuuDstAXuNg, p4KJ6W65izI, J8khwIrF3LQ, N7JpEmIYtqs | tamamı 2 sn'de bir | Hades: Megaera, Tisiphone, Alecto, Hidra, Theseus; bossu odanın yaptığı şey ayırıyor |
| YouTube önizleme: lfMD9xv6Pww, DSltkdG4t-8, GlV6omZqbJo, KkxNV4ThQlE, cbef5_XBzqU | 5–10 sn'de bir (sonuncusu yalnız tablo) | Hades bütün bosslar, tam kaçış temposu, bölge renk ölçümü, altı silah |
| YouTube önizleme: KuVrNscAq8w (22 boss), kb-f0t7Rogw (5 saat) | 10 ve 80 sn'de bir + renk ölçümü | Grim Dawn: bosslar birbirine benziyor; mekân 11 renk ailesi, L 23–99 |
| archive.org hades-life-1 (dn800305.us) | tamamı 10 sn'de bir, 326. sn 30 kare/sn, 9 parça konuşma ölçümü | ilk ölüm → ev sırası; kişi başına hız 12,5–21 harf/sn |
| archive.org youtube-0N56i59V9JI (ia600604.us), yapımcılar 25 dk'lık koşuyu izliyor | tamamı + 8 boss sık kare + konuşma yazıya döküldü | Hades II uyarı merdiveni 0,7 / 1,6 / 3 / 4,8 sn |
| archive.org twitch-vod-v2578924074 (dn601702.us) | 52 noktadan genel | Hades II ilk oynayış; ana kötüye ~6 saat |
| Steam 2699230/257344266 (Fangs of Asterkarn filmi) | saniyede 1 + 8/sn | ortam çeşitliliği; ceset savrulması seçilemedi |
| steamcommunity.com/app/…/reviews ve tartışmalar (12 oyun) | açık, çerezsiz; ~247 yorum + 6 konu | GD 1.3: zorunlu kaçınma ve tek vuruş tepkisi; Hades II bitişi; Hades'te tekrar |
| Kapalı: Dailymotion video/resim sunucusu (cdndirector.dailymotion.com, s1/s2.dmcdn.net), api.dailymotion.com, gameshub, invenglobal, vice, rpgsite, archive.org dn720400.ca (yorumsuz temiz Hades kaydı pc-longplay-hades-ww-1-001) | bakılmadı | izin çıkarsa önce sonuncusu |
| YouTube izleme sayfası | ~25 sayfadan sonra robot duvarı, durduruldu | No Rest for the Wicked yorum sayfası da yaş duvarı, bakılmadı |
| archive.org youtube-DQpmhw46EUY (D4 15. sezon oynanışı, Büyücü, 18 dk, yorumsuz; ia801409) | izlendi 30.12 | Belial, Mephisto ×2, Baal, Diablo uyarı süreleri; beceri ömrü; boss sesi → `kiyas32/D4_DERIN.md` EK |
| archive.org youtube-xLCtk5tXtPU (D4 Switch 2, Barbar, 13,5 dk; ia903108) | izlendi 30.12 | 2026 Barbar vuruşu, Belial 2. evre → EK |
| archive.org youtube-q1Sb0Yo8U6k (D4 Skovos, İblis çağıran, 21 dk, yorumsuz; ia903108) | izlendi 30.12 | bölge ortam sesi ölçümü, deniz canavarı, pençe ömrü → EK |
| archive.org twitch-vod-v2758983557 (D4 2026 hikâyesi, 5,5 saat; dn802903) | 100 sn'de bir kare + 4 sahne, 30.12 | anlatım payı, sahneye çıkışlar; final kayıtta yok → EK |
| archive.org youtube-3AAZJXcb0AU (D4 Kasap belgeseli), kalan 145–568 sn | izlendi 30.12 | Kasap ritmi 0,58 sn, kaçışta dönüş 2,5 sn → EK; aynı dosyaya yeniden bakma |
| archive.org youtube--w8brdAEYvM (ia903104 kapalı), youtube-Hre9UuZKLug (video dosyası yok); Duriel/Andariel araması (kayıt yok) | bakılmadı | izin çıkarsa ilk: ia903104 |

### PoE2 eksikleri tamamlandı (2026-12-30) → `docs/kiyas32/POE2_DERIN.md` "EK (30.12)"
| Kaynak | Nasıl | Sonuç |
|---|---|---|
| archive.org youtube-hZMpdgHb75U (Cadı, resmî 2024 gösterimi; ia801005) | tamamı 4 sn'de bir, 5 kesit 2-30/sn, ses ölçüldü | Cadı beceri süreleri, Asinia halkaları 1,0-1,1 sn, temiz oyun sesi |
| archive.org twitch-vod-v2956485226 (1.0, Düellocu; ia903206) | 5 dk'da bir + 5 kesit; parçalı mp4, bayt aralığıyla açılır | Miller, Rotten Druid, Candlemass, Geonor uyarı süreleri; 1. perde ışığı ve 10 dk yürüyüş |
| archive.org twitch-vod-v2955732513 (1.0, 3 kişi; ia601402) | 15 dk'da bir + 3 kesit; 39.500. sn'den sonrası oyun değil | Draven, Tor Gul, Xyclucian |
| archive.org chinese-winter-amazon-ssf (Avcı 0.2; dn801203) | 4 dk'da bir + 4 kesit | hortum zeminin elementini alıyor; yayıncı konuşuyor, ses ölçümüne uymaz |
| archive.org twitch-vod-v2642162223 (Druid 0.4; dn802906) | 330 sn'de bir + 4 kesit | ayı/kurt/insan süreleri |
| archive.org poe-2-lich (dn801208), taming-beasts (dn800206) | genel bakış; Lich 2 kesit | Lich oyun sonu; taming-beasts çoğu menü, yeniden bakma |
| archive.org v2956436415 (ia600803), jerma PoE2 (dn801708), youtube-o1LCvnyKYj8 (ia803200) | bakılmadı, ağda kapalı | izin çıkarsa: Savaşçı/Gölge aranacak |
| VoxCPM2 model kartı (Hugging Face) + resmî Python paketi, 2026-12-30 | kart okundu, model indirildi, 3 karaktere örnek üretildi | Apache-2.0, ticari kullanım serbest; taklit yasak, yapay ses etiketlenmeli. Bizdeki karşılığı `tools/ses32/` (tarif, tohum, referans); ses onayı bekliyor, oyunda yok |
