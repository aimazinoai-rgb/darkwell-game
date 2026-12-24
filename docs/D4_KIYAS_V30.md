# V30 kıyas raporu: Diablo 4'ün işleyen ilkeleri ve bizim durumumuz

Tarih: 2026-12-24 · Taban sürüm: 29.2.0 · Yapılan iş: web araştırması ve kod okuma.
**Oyun çalıştırılmadı, kare hızı ölçülmedi, ses dinlenmedi.** Kodla kanıtlanan bulgu "kodda kesin", kulakla veya gözle bakılması gereken "doğrulanmadı" diye yazıldı.
Yalnız tasarım ilkesi alındı. Yeni ses, model ve doku CC0 ya da ticari kullanıma açık ücretsiz kaynaktan gelmeli veya kendi üretimimiz olmalı.

Kaynak işareti: **[O]** sayfa metni okundu · **[K]** sayfanın bir bölümü okundu · **[A]** yalnız arama özeti görüldü.
Doğrulama satırlarındaki eşikler (örneğin dakikada 40 öldürme) bu raporun önerisidir, D4 ölçümü değildir.
Satır numaraları 24 Aralık 18:58 UTC'deki dosyalara göredir. O sırada başka bir çalışma `client/assets.js` dosyasını değiştiriyordu.

## Kısa sonuç

1. Güçlendirme ve savunma becerileri 4–12 saniye sürüyor, görüntüleri yaklaşık 1,5 saniyede bitiyor. Sunucu kalan süreyi yolluyor, istemci hiç okumuyor. Emre Bey'in "anlaşılmıyor" dediği şeyin kodda kesin olan nedeni bu.
2. "Mekanik ve alakasız ses" şikâyetini açıklayan üç şey var: vuruşların pes kısmını süzen filtre, kritikte tek kayıt, savaş sesleriyle çalınan sabit davul kalıbı. Hangisinin kulağa en çok battığı dinlenerek doğrulanmalı.
3. Boss ganimeti ölüm anında, tek karede, küçük bir alana dökülüyor. Bazı ödüller düz sekizyüzlü taş olarak çiziliyor.
4. Kaos sistemi kurulu (sürü, roller, öfke serisi). Eksik olan: kalabalığın sesi, yükselip alçalan gerilim ve ilk zindanın yoğunluğu.
5. Exe, takılmayı kendiliğinden çözmez. Önce takılmanın nedeni ölçülmeli (madde 24, 25).

## Maddeler (oyuncunun fark edeceği etkiye göre)

### 1. Güçlendirme ve savunma görünmüyor — EKSİK, kodda kesin
- **İlke:** Karakterin durumu her bölgede ve her ışıkta okunmalı ([Blizzard, Aralık 2021][b12] [K]). D4 oyuncuları kalkanın ne kadar kaldığını göremediğinden yakınıyor; dolu ve etkin olunca parlayan ayrı göstergeler istiyor ([forum][f-barrier] [O]).
- **Bizde:** `server/sim.js:1053` yalnız kimlik ve renk yolluyor. `sim.js:2070` kalan süreyi (`buffs`), `sim.js:2060` "güçlendirmesi var" işaretini (32) yolluyor; `client/` içinde ikisini de okuyan satır yok. `client/main.js:369` bir kez 50 parçacık ve halka çiziyor. `client/skillfx.js:98` süreleri 0,7–1,6 sn.
- **İş:** (a) Beceri çubuğunun üstünde simge + azalan süre halkası, en çok 6 tane. (b) `fx 'buff'` mesajına beceri kimliği ve süre eklensin. (c) Beş aile, beş kalıcı gövde işareti: *kalkan* (önde duran levha), *zırh* (gövdeye yapışan kabuk), *hız* (ayakta iz), *öfke* (silahta kor), *iyileşme* (yükselen ince ışık). Son 2 saniyede titreyip sönsün. Hazır örnek: `client/kit28x.js:69` `stick()` ve `:150` `kabuk`. (d) `undying` ve `lgShield` de aynı yoldan görünsün (`sim.js:682-685`).
- **Doğrulama:** `kahraman28.mjs` ile 41 güçlendirmenin 0,5 / 4 / bitişten 1 sn önceki karesi. Beceri adını görmeyen biri aileyi en az 8/10 doğru söylemeli.

### 2. Vuruşun ağırlığı filtrede kayboluyor — YANLIŞ, kodda kesin; etkisi dinlenmedi
- **İlke:** Vuruş = orta frekansta sağlam gövde + üstünde değişen metal katmanı ([Kill Screen][ks] [A]). Miks temiz ama yumruk gibi olmalı ([Blizzard, Ekim 2021][b10] [O]).
- **Bizde:** `client/audio.js:24` bütün efektleri 80 Hz altından kesiyor. Vuruş gövdesi 150→52 Hz (`:133-137`), toplu kırım 74→28 Hz (`:146`). Hesapla: 52 Hz'de yaklaşık −6 dB, 28 Hz'de −18 dB. Ayrıca kendi vuruşumuz kalabalık kanalından (`this.dol`) geçiyor; tehlike sesi çalınca o da kısılıyor (`:15`).
- **İş:** Masaüstünde filtre 35–40 Hz'e insin. Telefonda filtre kalsın, vuruşa 120–200 Hz arası ikinci bir gövde eklensin. Kendi vuruşumuz kalabalık kanalından çıksın.
- **Doğrulama:** `node tools/ses29.cjs` ile önce/sonra 30–200 Hz enerjisi; kulaklık ve telefonda A/B dinleme.

### 3. En sık duyulan seslerin çeşidi az — EKSİK, kodda kesin
- **İlke:** Rastgele çeşitleme "son derece önemli" ([Blizzard, Ekim 2021][b10] [O]). Sektör pratiği ses başına 4–12 kayıt ([violetrecording][vr] [A]).
- **Bizde:** `crit` **1** kayıt; `k_wet`, `k_meat`, `k_bone` üçer. Her vuruşta çalan bu dört sesin `assets/snd2` havuzunda yedeği yok. Buna karşılık `step` için 210, `swing` için 110 dosya var.
- **İş:** Dört sesin her birine en az 12 kayıt. Vuruşu üç katmandan (savurma, temas, kuyruk) rastgele kur. Aynı kayıt art arda gelmesin.
- **Doğrulama:** Dosya sayımı testi; 60 saniyelik savaş kaydında aynı kaydın art arda tekrarı 0.

### 4. Savaş müziği savaş sesleriyle çalınıyor — YANLIŞ, kodda kesin; "mekanik" etkisi dinlenmedi
- **İlke:** Oyuncunun kulağı en önemli sese yönelmeli; miks duruma göre değişmeli ([Blizzard, Ekim 2021][b10] [O]).
- **Bizde:** `client/audio.js:140-144` sabit 16 adımlık kalıp, 84–130 vuruş/dk. Kullandığı `slam`, `quake`, `bash` kayıtları dövüşte de çalıyor; oyuncu davulu vuruş sanabiliyor.
- **İş:** Davulları ayrı, gerçek kayıtlardan yap. Dört yoğunluk katmanı ve katman başına en az 4 farklı cümle olsun, 8 ölçüde bir değişsin, bitiş cümlesiyle sussun.
- **Doğrulama:** Dövüş ve müzik kayıt listelerinin kesişimi boş olmalı; 3 dakikalık savaş kaydını dinle.

### 5. Beceri sesleri kopuk: 30 beceri olmayan bir sesi istiyor — YANLIŞ, kodda kesin
- **İlke:** Beceri = atış + yol boyunca süren ses + isabet, gerçek kayıttan ([Blizzard, Ekim 2021][b10] [O]). Önemli becerinin zayıf sesi keyfi düşürüyor ([forum][f-curse] [O]).
- **Bizde:** `shared/data.js` içinde 25 ses adının ne kaydı ne üretimi var (`teleport`, `rend`, `corpse`, `shieldbash`, `consecrate`, `fists`, `wolves`, `entangle`, `cloud`…). Hepsi sessiz değil: `client/main.js:308-311` elementli becerilerde `c_<element>` sesini çalıyor. Fiziksel olanlarda atış sesi büyük olasılıkla yok; beceri beceri doğrulanmadı. `shroud` 25 beceride ortak ve 2 kayıtlı. `holyaura` güçlendirmesi ganimet sesi `rare`'i çalıyor (`data.js:203`).
- **İş:** 30 adı gerçek kayda bağla. Savunma (metal ve taş), güçlenme (nefes ve gövde), gizlenme (kumaş) için üç ayrı ses ailesi kur. `rare` ve `legend` becerilerden çıksın.
- **Doğrulama:** `tools/qa.sh`'e kural: her becerinin sesi ya kayıt ya üretim olarak bulunmalı; eksik 0.

### 6. Tehlike sesi ve ilk dakikalar elektronik — kodda kesin; "polifonik" algısı doğrulanmadı
- **İlke:** Gelen hasar sesle anlatılır; kaynak gerçek kayıttır ([Blizzard, Ekim 2021][b10] [O]).
- **Bizde:** `client/audio.js:125-131` her yer uyarısında üç testere dalgası çalıyor. Kayıtlar yüklenene kadar `:148-201` osilatör sesine düşüyor; 685 dosyanın tümü açılışta birden isteniyor (`:48-64`).
- **İş:** Uyarıyı saldırı türüne göre gerçek kayda çevir (taş gıcırtısı, ateş emişi, nefes). Önce 40 çekirdek ses yüklensin, sonra gerisi. Çekirdek hazır değilse osilatör yerine sessiz kal.
- **Doğrulama:** Bölgeye girişten sonraki 10 saniyede üretilmiş ses sayısı 0.

### 7. Boss ganimeti sahnesiz dökülüyor — EKSİK, kodda kesin
- **İlke:** D4 oyuncusu boss ödülünün zorlukla görünür biçimde artmasını istiyor ([forum][f-lair] [O]); üst boss alttakinden iyi hissettirmeyince emek boşa gidiyor ([forum][f-boss] [O]).
- **Bizde:** `server/sim.js:917-943` bütün ödülleri aynı adımda yere koyuyor. Aynı anda boss 2,4 saniyelik ölümünü oynuyor. `client/main.js:724` eşyayı olduğu yerde 0,4 saniye zıplatıyor.
- **İş:** Ganimet ölüm bitince çıksın: altın, taşlar, sıradan parçalar, 0,5 saniye sessizlik, en iyi parça en son. Parçalar boss gövdesinden yay çizerek savrulsun, malzemesine göre ses çıkararak düşsün. Eşya sunucuda yine ölüm anında kesinleşsin ki kopmada kayıp olmasın.
- **Doğrulama:** `bosstel28.mjs` filminde sıra görünmeli; ölümden hemen sonra kopan oyuncunun ganimeti kaybolmamalı.

### 8. Bazı ödüller düz geometrik taş — YANLIŞ, kodda kesin
- **İlke:** Malzeme inandırıcı olmalı ([Blizzard, Mart 2022][b03] [K]). Köşeli ve donuk biçimler D4'te de "ucuz" bulunuyor ([forum][f-gfx] [O]).
- **Bizde:** `client/main.js:504` modeli olmayan yuvalar (kanat, yoldaş vb.), `:514` mücevher, `:516` efsanevi taş hep sekizyüzlü; `:517` bileşen on iki yüzlü ve kendinden parlak.
- **İş:** Bu yuvalara gerçek model. Mücevherlere kesimli yüzey, içten kırılma görünümü ve metal yuva. Kendinden parlamayı düşür, ışığı sahneden alsın.
- **Doğrulama:** `esya28.mjs` ile her ödül türünün yerde ve envanterde yan yana karesi; sekizyüzlü sayısı 0.

### 9. En değerli eşya ötekilere benziyor — YANLIŞ, kodda kesin
- **İlke:** Üstün eşyanın kendine ait sesi, dünyada ve envanterde kendine ait simgesi var ([Blizzard, Sezon 4][s4] [K]).
- **Bizde:** Efsanevi, eşsiz, set ve Kadim aynı ışık sütununu (`main.js:505`) ve aynı `legend` sesini kullanıyor. Aynı ses hikâye, güncelleme ve başarımda da çalıyor (`main.js:154,183`, `ui.js:102,138`). Eşsizin rengi soluk bej (`main.js:35`). Nadirlik renkleri üç dosyada farklı (`forge.js:7`, `main.js:35`, `models.js:72`). Düşen eşya haritada görünmüyor.
- **İş:** Tek renk tablosu. Eşsiz, set ve Kadim için ayrı sütun biçimi, ses ve harita işareti. `legend` yalnız ganimette çalsın.
- **Doğrulama:** Dört türü yan yana düşür; etiketleri kapalıyken ayırt edilebilmeli.

### 10. Kalabalık dövüşün sesi kalabalık değil — EKSİK
- **İlke:** Ekrandaki her şey ses verir ama ses başına kesin sınır vardır; miks ne tıkış tıkış ne boş olur ([Blizzard, Ekim 2021][b10] [O]). En önemli iki düşman öne çıkar, kalanı dolgu olur ([Riviere][rv] [A]).
- **Bizde:** Sınırlar var: 20 efekt, 9 canavar sesi, aynı ses 60 ms (`audio.js:117-123`). 10 düşmana vuran alan becerisi tek darbe gibi duyuluyor, çünkü `et` 70 ms'de bir çalıyor (`:134`).
- **İş:** Yakındaki iki düşman net kalsın. Geri kalanı düşman sayısıyla büyüyen, sürekli değişen bir "uzak boğuşma" yatağı olsun. Alan vuruşunda 3–5 temas 30–50 ms arayla yayılsın.
- **Doğrulama:** 5 / 15 / 40 düşmanlı üç kayıt; ses doluluğu artmalı, tepe seviyesi taşmamalı.

### 11. Tehlike rengi tek değil, bazıları oyuncu becerisiyle karışıyor — YANLIŞ, kodda kesin
- **İlke:** İşaretler her bölge ve ışıkta okunmalı ([Blizzard, Aralık 2021][b12] [K]). Saldırının zeminle aynı renkte olması D4'te de eleştirildi ([Gamepressure][gp] [A]).
- **Bizde:** `server/sim.js` uyarıları turuncu (`:576`), mor (`:563,566,582`) ve yeşil (`:519,524,598`). Yeşil çoğunlukla "buraya gir" demek; bu iyi. Ama mor zarar ve yeşil zehir oyuncu büyüleriyle aynı aileden. `client/fx.js:189-206` rengi %45 oranında kırmızıya çekiyor, tam ayırmıyor.
- **İş:** Kural: zarar = kor kırmızısı ve sıcak kenar; güvenli bölge = soğuk beyaz ve içe akan çizgi; element yalnız iç dokuda. Uyarı her zaman oyuncu etkilerinin üstünde çizilsin.
- **Doğrulama:** 8 boss × 5 zemin kareleri; renk körü kipinde de zarar ve güvenli ayrılmalı.

### 12. Kendi ve dost efektleri boss saldırısını örtebilir — EKSİK
- **İlke:** Gürültülü efekt güçlü beceriye ayrılır, zayıf beceri geri çekilir ([Blizzard, Aralık 2021][b12] [K]). D4 oyuncuları yer efektlerine saydamlık ayarı istiyor ([forum][f-lair] [O]).
- **Bizde:** `client/fx.js` içinde sahibine göre ayrım bulunmadı.
- **İş:** Dost etkisi %45, kendi kalıcı alanımız %70 görünürlük; boss hazırlanırken ikisi de kısılsın. Ayarlara "Efekt yoğunluğu" sürgüsü.
- **Doğrulama:** `takim28.mjs` ile 4 oyunculu boss karesi; uyarı kenarı kesintisiz görünmeli.

### 13. Kalabalıkta kahraman kaybolabilir — kısmen VAR
- **İlke:** Kamera sabit; ayrıntı, oyun alanı okunsun diye azaltılır veya artırılır ([Blizzard, Mart 2022][b03] [K]).
- **Bizde:** Kenar ışığı var (`assets.js:239-242`, `main.js:230`). Siluet yalnız boyu 1,9'dan büyük düşman örtünce çıkıyor (`main.js:760`). Kahramanı vurgulama ayarı yok.
- **İş:** Siluet, kahramanın yarısından çoğu örtülünce de çıksın. "Kahramanı vurgula" ayarı ekle. Zırh ana rengi zeminden açıklık olarak ayrılsın.
- **Doğrulama:** 30 düşmanlı karede kahraman 1 saniyede bulunmalı; kahraman ve zemin parlaklık farkını ölç.

### 14. Seslendirme sırasında müzik geri yükseliyor — YANLIŞ, kodda kesin
- **İlke:** D4 oyuncusu da çatışmanın konuşmayı bastırmasından yakınıyor ([forum][f-duck] [O]).
- **Bizde:** `audio.js:111` konuşmada müziği %38'e indiriyor. `main.js:742` her yarım saniyede `duck()` çağırıp (`audio.js:67`) bu değeri eziyor.
- **İş:** `duck()` konuşma sürerken aynı çarpanı uygulasın (tek satır).
- **Doğrulama:** Konuşma boyunca müzik kazancı 0,5 saniyede bir okunup sabit kaldığı görülmeli.

### 15. Beceri güçlendikçe görüntüsü büyümüyor — EKSİK, kodda kesin
- **İlke:** Beceri yükseldikçe görsel yoğunluk artar; tek ölçek yerine parçacık sayısı, hız ve parlaklık ayrı ayarlanır ([Blizzard, Aralık 2021][b12] [K]). Oyuncular yalnız sayı artışını sıkıcı buluyor ([forum][f-loot] [O]).
- **Bizde:** `server/sim.js:1002` atış mesajında beceri seviyesi yok; istemci bilemiyor.
- **İş:** Mesaja 0–3 kademe ekle. 1: temel, 2: ikinci hareket katmanı, 3: ışık ve yerde iz. Silah efsunu gövdede de görünsün.
- **Doğrulama:** Aynı becerinin dört kademesi yan yana; sıralama yazısız anlaşılmalı.

### 16. Kurbanlar aynı anda tepki veriyor — EKSİK
- **İlke:** Yakın dövüş hasarı silahın hareketini izler, alan dışa doğru genişler; darbe itişi vurulan yerden uygulanır ([Blizzard, Aralık 2021][b12] [K]).
- **Bizde:** Savurma alanındaki herkes tek anda vuruluyor (`docs/ARASTIRMA_KAYDI.md`, 23 Aralık). Hedef başına donma ve itme var (`main.js:317,483-487`).
- **İş:** Yalnız görüntü ve ses savurma açısına göre 0–120 ms gecikmeli başlasın; hasar sunucuda aynı kalsın.
- **Doğrulama:** `savas28.mjs` ağır çekiminde tepki soldan sağa akmalı.

### 17. Eşya karşılaştırması üç sayıya bakıyor — EKSİK
- **İlke:** Yalnız "biraz daha çok hasar" olan eşya anlamsız geliyor ([forum][f-loot] [O]). D4'ün ilk dönemi envanter yükü yüzünden eleştirildi ([Kotaku][kt] [A]).
- **Bizde:** `client/ui.js:614-619` yalnız Güç, Can, Zırh farkını yazıyor. Yüzük iki yuvayla ayrı kıyaslanmıyor.
- **İş:** Özellik özellik fark: kazanılan, kaybedilen, değişen. Efsanevi güç en üstte. İki yüzüğe ayrı sütun. Telefonda basılı tutunca aynı pencere.
- **Doğrulama:** 10 eşya çiftinde ekrandaki fark, giydikten sonraki gerçek değişimle eşleşmeli.

### 18. İlk zindan seyrek olabilir — doğrulanmadı
- **İlke:** Oyuncular yoğun sürüleri ve dalgaları seviyor ([PC Gamer][pcg] [A]). Yeni yaklaşımda sürüler daha az yığılıyor, her canavarın rolü belli ([Blizzard, Sezon 11][s11] [K]).
- **Bizde:** Bot ölçümünde d1'de 6 bot-dakikada 62, d2'de 596 öldürme (`docs/DENETIM.md`). Botun yolunu bulamaması da neden olabilir. Sürü sistemi var: `sim.js:400-408`.
- **İş:** Önce gerçek oyuncu yoluyla ölç. Doğrulanırsa d1'de ilk 60 saniyeye bir sürü koy; acemiyi korumak için hasarı düşük, sayısı çok olsun.
- **Doğrulama:** `test/pace.mjs`: d1'de dakikada en az 40 öldürme, acemi ölümü artmamalı.

### 19. Gerilim yükselip alçalmıyor — EKSİK
- **İlke:** Tehdit üç kademede artar, yoğun sürüyle kuşatır, seçkin avcıyla doruğa çıkar, sonra sıfırlanır ([Blizzard, Sezon 4][s4] [K]).
- **Bizde:** Sürü ve öfke serisi var. Ekranda görünen bir tehdit kademesi ve boss öncesi sessizlik bulunmadı.
- **İş:** Üç kademeli "Uğultu": müzik katmanı, sis ve sürü aralığı birlikte yükselsin, avcıyla bitsin, 15–20 saniye nefes versin. Boss kapısından önce 3 saniye müzik ve ortam sussun.
- **Doğrulama:** 10 dakikalık koşuda düşman sayısı grafiğinde en az 3 belirgin tepe ve çukur.

### 20. Ortam yaşamıyor olabilir — kısmen VAR, dinlenmedi
- **İlke:** Ortam sesi hiç sabit kalmaz. Canavar önce ayak sesi ve gövde hışırtısıyla duyulur; köşenin ardındaki şey sesten anlaşılır. Kırılan eşyanın her parçası küçük sesler verir ([Blizzard, Ekim 2021][b10] [O]).
- **Bizde:** Bölge ortamları tek dosyalık döngüler (`public/assets/music/amb_*.ogg`). Ayak sesi oyuncu için var (`audio.js:207`); canavarda bulunmadı.
- **İş:** Bölge başına 8–12 rastgele uzak ses. İri canavarlara ayak ve zırh sesi. Duvar arkasını boğuklaştır.
- **Doğrulama:** Görüntüsüz 60 saniyelik kayıttan bölge ve yaklaşan iri canavar anlaşılmalı.

### 21. "Beni ne öldürdü?" yanıtı yok — EKSİK, kodda kesin
- **İlke:** D4 oyuncusu ölüm nedenini görmek istiyor ([forum][f-lair] [O]). Ya hiç işlemeyen ya tek vuruşta öldüren saldırı kötü hissettiriyor ([forum][f-boss] [O]).
- **Bizde:** `client/main.js:299` yalnız geri sayım gösteriyor. Sunucu öldüreni biliyor (`sim.js:697`) ama oyuncuya yazmıyor.
- **İş:** Ölüm ekranına son 5 saniyenin üç büyük darbesi: kim, hangi saldırı, ne kadar can. Altına tek satır ipucu.
- **Doğrulama:** 8 boss'ta öl; ad ve saldırı doğru olmalı.

### 22. Vurulan malzeme üç türle sınırlı — kısmen VAR
- **İlke:** Ölüm ve isabet, beceri türüne ve bedene göre değişir: donup kırılma, yanıp kömürleşme, ezilme ([Blizzard, Aralık 2021][b12] [K]). D4'te durağan ölüm canlandırması eleştirildi ([forum][f-death] [O]).
- **Bizde:** `client/main.js:455` hayalet, kemik, ateş ve et döndürüyor; zırh, taş ve odun yok.
- **İş:** `matKind`'e metal, taş, odun ekle: kıvılcım, toz, kıymık ve kendi sesi. Donmuş düşman kırılarak, yanan kömürleşerek ölsün.
- **Doğrulama:** `savas28.mjs`: 6 malzeme × 4 element ölüm kareleri.

### 23. Zindan zemini hiç ıslanmıyor — EKSİK, kodda kesin
- **İlke:** Sis, yumuşak gölge ve seken ışık yumuşak, doğal bir ışık kurar; hava bölgeye göre değişir ([Blizzard, Mart 2022][b03] [K]). Karanlık yerde sisle solan görüntü eleştirildi ([forum][f-gfx] [O]).
- **Bizde:** `client/atmo.js:68` ıslaklığı yalnız `wilds` bölgesinde açıyor. Yansıma altyapısı hazır (`goruntu29.js`).
- **İş:** Mahzen, bataklık ve buz zindanlarına bölgesel ıslaklık ve su birikintisi. Sis siyahı griye çevirmesin.
- **Doğrulama:** `bolge28.mjs` önce/sonra kareleri; en koyu %5'lik alan grileşmemeli; kare süresi artışı ölçülmeli.

### 24. Güçlü telefon düşük ayarla açılıyor — kodda kesin; 60 FPS ölçülmedi
- **İlke:** Görüntü kararı oynanışın akıcılığını bozmamalı ([Blizzard, Aralık 2021][b12] [K]).
- **Bizde:** `client/main.js:50` telefonda hep 1. kademeyle, masaüstünde 2 ile başlıyor; Poco F8 Ultra da "Optimum" açılıyor. `:694-700` kare 19,5 ms'yi aşınca iç çözünürlüğü %58'e kadar düşürüyor, oyuncu bunu bulanıklık olarak görüyor.
- **İş:** İlk açılışta 5 saniyelik gizli ölçümle kademe seç. Ultra'da önce pahalı etkileri (yansıma, AO örneği) kıs, çözünürlüğü en son düşür ve %80'in altına indirme.
- **Doğrulama:** GTX 1080 ve Poco F8 Ultra'da 40 düşmanlı sahne, 5 dakika: ortalama 60 FPS, en yavaş %1'lik kareler 45 FPS üstü, iç çözünürlük en az %80.

### 25. Masaüstü takılma ve kapanma: exe kararı — neden doğrulanmadı
- **Kanıt:** Electron, Chrome ile aynı grafik motorunu kullanır. Örnekler "fark yok" ile "Electron daha yavaş" arasında değişiyor ([three.js forumu][e1], [Electron #9938][e2], [Babylon forumu][e3] [A]).
- **Bizde:** Şimdiki exe yalnız sunucuyu paketliyor ve oyunu tarayıcıda açıyor (`server/node.js` `openGame`). Grafik bağlamı kaybolunca sayfa 1,5 saniye sonra yenileniyor (`main.js:53`); oyuncu bunu "kapandı" diye yaşıyor olabilir.
- **İş:** Önce GTX 1080'de günlükteki `GRAFİK` ve `TAKILMA` satırlarını topla. Bağlam kaybı varsa bellek kullanımını düşür. Sonra Electron kabuğunu dene: tam ekran, sabit Chromium sürümü, harici ekran kartını zorlama, çökme günlüğü.
- **Öneri:** Exe'yi FPS için değil kararlılık için yap. Chrome ile aynı sahnede ölçmeden geçme.
- **Doğrulama:** Aynı sahne, aynı ayar, 10'ar dakika Chrome ve exe: ortalama FPS, en yavaş %1, en uzun kare, bağlam kaybı sayısı.

## Zaten iyi olanlar (bozmayalım)

- Hedef başına donma, kritikte uzayan duruş, toplu kırımda birleşen ses (`main.js:317,363,483-488`).
- Aynı anda en çok 5 yakın saldırgan, sürü rolleri, komutan güçlendirmesi (`sim.js:376,394`, `server/ai.js`).
- Önemli ses çalınca kalabalığın kısılması ve ses sınırları (`audio.js:13-15,117-123`).
- Boss'un büyük vuruş sonrası açık kalması ve sersemletme çubuğu (`sim.js:455-457`).
- Üçüncü öldürmede garantili usta efsanesi, 10. seviyeden sonra özelliksiz eşya düşmemesi, ganimet süzgeci, otomatik toplama.

## D4'te yerilen, tekrar etmeyeceğimiz şeyler

- Boss'un uzun dokunulmazlık evreleri: güçlenme hissini öldürüyor ([forum][f-boss] [O]).
- Çatışma sesinin yorması ve tek "Efektler" sürgüsünün ortam ile ganimet sesini de kısması ([forum][f-loud] [O]). Bizde de tek sürgü var (`ui.js:315`): "Savaş" ve "Ortam ve ganimet" diye ikiye ayrılabilir.
- Lanetin düşmanda görünmemesi ([forum][f-curse] [O]). Bizde zehir ve yavaşlatma yalnız seyrek tek parçacıkla gösteriliyor (`main.js:832-833`); 1. maddedeki gövde işareti düşmana da uygulanmalı.
- Büyük, köşeli savunma efektleri: "yürüyen buzdağı" gibi kahramanı saklayan zırh görüntüsü ([forum][f-gfx] [O]). 1. maddede işaretler ince ve gövdeye yakın olmalı.
- Aynı saldırı canlandırmasının döngüde kalması ([forum][f-gfx] [O]).

## Önerilen sıra

1. **Hızlı ve kesin:** 2, 5, 9, 14, 21.
2. **V30'un yüzü:** 1, 3, 4, 6, 7, 8, 10.
3. **Okunurluk:** 11, 12, 13, 16, 17.
4. **Derinlik:** 15, 18, 19, 20, 22, 23.
5. **24 ve 25** cihaz ölçümüne bağlı; ölçüm hemen başlayabilir.

## Doğrulanmayanlar

- GTX 1080 ve Poco F8 Ultra'da FPS, takılma ve kapanmanın nedeni.
- Hangi sesin "mekanik" veya "polifonik" geldiği; 2, 4 ve 6. maddeler koddan çıkarımdır.
- 30 becerinin hangilerinin tamamen sessiz kaldığı.
- D1'in gerçek oyuncu için de seyrek olup olmadığı.
- Electron'un bizim oyundaki farkı.

## Engellenen kaynaklar

- `www.icy-veins.com`: izin açıldı, site otomatik erişimi kendisi reddetti (403). Zorlanmadı.
- Yararlı olacak ama okunamayan: `screenrant.com` (D4 ses ekibi röportajı; ağ izni yok). `www.gdcvault.com` (GDC 2024 D4 ses sunumları) izin sonrası denenmedi; izin gerekebilir. İkisi de raporu bekletmez.

[b10]: https://news.blizzard.com/en-gb/article/23731236/diablo-iv-quarterly-updateoctober-2021
[b12]: https://news.blizzard.com/en-us/article/23746639/diablo-iv-quarterly-updatedecember-2021
[b03]: https://news.blizzard.com/en-us/article/23788294/diablo-iv-quarterly-updatemarch-2022
[s4]: https://news.blizzard.com/en-us/article/24077223/galvanize-your-legend-in-season-4-loot-reborn
[s11]: https://news.blizzard.com/en-us/article/24243142/sanctuary-ignites-with-itemization-systems-changes
[f-barrier]: https://us.forums.blizzard.com/en/d4/t/barrier-and-fortify-display/106390
[f-lair]: https://us.forums.blizzard.com/en/d4/t/lair-bosses-feedback-s8/221394
[f-boss]: https://us.forums.blizzard.com/en/d4/t/bossing-feels-bad-and-the-loot-is-undertuned/220352
[f-loot]: https://us.forums.blizzard.com/en/d4/t/with-changes-to-loot-drops-game-feels-unrewarding/259106
[f-gfx]: https://us.forums.blizzard.com/en/d4/t/feedback-on-d4s-graphics-ui-and-visual-presentation/13290
[f-death]: https://us.forums.blizzard.com/en/d4/t/monsters-death-animation-and-hit-physics/7049
[f-loud]: https://us.forums.blizzard.com/en/d4/t/suggestion-combat-sounds-in-d4-are-too-loud-how-about-new-volume-filters-for-sfx/211473
[f-duck]: https://us.forums.blizzard.com/en/d4/t/sound-design-ducking/246766
[f-curse]: https://us.forums.blizzard.com/en/d4/t/curses-improve-visual-sound-effects/169577
[ks]: https://killscreen.com/previously/articles/diablo-iii-best-sound-effects/
[vr]: https://violetrecording.com/how-to-design-weapon-sounds/
[rv]: https://www.scribd.com/document/658646800/Alex-Riviere-Game-Audio-Mixing-Insights-to-Improve-Your-Mixing-Performance
[gp]: https://www.gamepressure.com/newsroom/the-fight-with-lilith-gets-worse-with-each-season-according-to-fa/z58319
[pcg]: https://pcgamer.com/blizzard-just-dumped-buckets-of-demons-on-diablo-4-to-make-the-endgame-grind-way-less-miserable
[kt]: https://kotaku.com/diablo-4-news-iv-inventory-bag-management-1850722800
[e1]: https://discourse.threejs.org/t/desktop-application-vs-webgl-webgpu-in-the-browser-is-it-worth-it/84622
[e2]: https://github.com/electron/electron/issues/9938
[e3]: https://forum.babylonjs.com/t/electron-performance-much-worse-than-chrome-what-am-i-doing-wrong/47791
