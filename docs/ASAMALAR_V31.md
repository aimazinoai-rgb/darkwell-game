# V31 aşamaları

Kaynak: ajan oturumunun 25.12.2026 tarihli mesajı. Emre Bey'in onayladığı reçeteyi aşamalara böler. Biten madde `docs/DURUM.md` içinde işaretlenir.

**Paket kuralı (aynı oturum, sonraki mesaj):** ara parça için paket hazırlanmaz; paket yalnız aşama bitip denetim GEÇTİ deyince çıkar. Biten her parça kayıt numarası, film komutu ve bilinen zayıf yeriyle bildirilir.

ÇALIŞMA KURALI
- Sıra bozulmaz. Bir aşama, kapısından geçmeden sonraki başlamaz.
- KAPI: sen "hazır" yazıp film komutunu verirsin; ben aynı sahneyi burada bağımsız çeker, önceki sürümle ve D4 kareleriyle kıyaslar, GEÇTİ ya da eksik listesini iletirim. GEÇTİ gelince sonraki aşama, yeni onay sormadan.
- "Yazıldı" bitti değildir; oyunda karede görülen biter.
- Her aşama sonunda qa.sh TAMAM ve Emre Bey'e güncelleme paketi. Emre Bey "olmadı" derse o aşama yeniden açılır.
- Silme gerekirse seçmeli sor. Telefon kare süresi önceki sürümden %5'ten fazla kötüleşmez. Çalışan içerik (pasif, rün, 8 bileşen) kalır.

AŞAMA 1: TEK KUSURSUZ BÖLÜM (Büyücü + Çürük Mahzen + Gorvan), 31.0.0
1.1 Gölge: her bedenin altında yönlü koyu gölge. Ölçü: gölgedeki zemin yanındakinden en az %35 koyu; d1 ve d2 karesinde 8 düşmanın 8'i zeminden ayrılıyor.
1.2 Zemin kusuru: d1 ocağının solundaki dikdörtgen toprak yaması ve birikintinin düz kenarı doğal kenara döner.
1.3 Donan Dalga: en çok 12 diken, üç ayrı boy ve biçim; işaret, yayılma, vuruş, sönme ayrı okunur; donan düşmanın bedeni görünür kalır. **[GEÇTİ 56e4cb9]**
1.4 Gorvan'ın yeni parçaları filmde: zincir, kemik, ocak, asma, halka, giriş, ölüm (gorvan29'a sahneler). Alt kenar kirişi görünmüyor. Üç dövüşte hamle sırası farklı. **[GEÇTİ]**
1.5 Gorvan dersi: hareketsiz oyuncu belirgin zorlansın (şu an %86 kazanıyor, hedef %50-65), kaçan yine %95 üstü. **[GEÇTİ e50bcf9: ders ağırlığı sınıfın dayanıklılığına göre (`DERS.s`, server/gorvan.js). Kaçan 11 sınıf %100 (12 tohum, 101–112); duran sınıflar %50–75 (son ayar: Haçlı 58, Kan Şövalyesi 54, Nekromant 58, 24 tohum). Ölçüm: `DUR=1 B=butcher TOHUMLAR=… node test/bossduel.mjs`]**
1.6 Büyücü'nün 15 yolu filmde (sorc28'e YOL=); arayüzsüz 3 saniyede ayırt edilir. Denge: hiçbir yol ötekinin 1,3 katını aşmaz. **[GEÇTİ e50bcf9: is kahverengi-siyah ve taş görünür (izler29), göktaşı gerçek kor kayası + büyüyen gölge ve kızaran çatlak (`fx.gelis`), patlama bulutu ısı rampası + is (gaz.js). Film: `BECERI=rock|ash|grip YOL=… KARE=.7,.76 tools/film/yol31.mjs`]**
- 1.6b DARBE ÇEVREYE İŞLER (Çürük Mahzen + Büyücü; kural sunucuda ortak): duvara savrulan hasar yer (bir itmede bir kez); mermi, alan ve buz dalgası uzaktaki kabı kırar; savrulan düşman kap ve Mahzen masasını kırar, barut patlar; zemin tuzağı düşmana da işler (sıradan %20, elit %5, boss %1,2); ceset yığını üst üste oturur, ağır vuruş ve patlama uyuyan bedenleri de savurur. **[kod bitti, denetim bekliyor; film: `darbe31.mjs SAHNE=duvar,kap,tuzak,yigin` ve `BOLGE=d1:0:2 SAHNE=masa`; test: `test/darbe31`, `test/ceset29`]**
1.7 Düşük kalite (q=1, dokunmatik) çekimi ve telefon bütçesi. Beceri ağacı yerleşim düzeltmesi pakette. **[kod bitti, son denetim bekliyor. Kare süresi (yazılımsal çizici, telefon ayarı, sabit çözünürlük, 30.0.0'a göre, iki dönüşümlü döngü, 5 ve 2 koşu): boş +%0–4, kalabalık +%2–5, kor kayası +%5 (2 koşu), ceset yığını ortancada fark yok (372/371 ms; bir koşuda açıklanamayan 495 ms). İşlemci süresi aynı. Kazanç: zemin öteki katı nesnelerden sonra çizilir, taş deseni dokuda, gölge noktaları sabit. Gerçek telefon ölçülmedi. Araç: tools/film/sure31.mjs]**
KAPI 1 → paket. **[GEÇTİ, 31.0.0 paketlendi]**

AŞAMA 2: SINIFLAR (üçerli gruplar; her grup ayrı kapı)
Her sınıf: (a) beden: boy, omuz, duruş, tek ana renk, üç vuruşluk temel zincir; siyah siluetten tanınır. (b) 2. ve 3. yollar iki ADLI OYNAYIŞ kurar: beş becerinin 2. yolu birinci oynayışa, 3. yolu ikinciye hizmet eder. Yalnız kural değiştiren yol; sayı artışı yol değil. Mevcut usta güçleriyle çakışma kontrol edilir.
Grup 1
- Barbar (iri, kan kızılı): Yarıkçı = yer ve tuzak; Zincirkıran = yakala, sürükle, çarp. **[BİTTİ, kapı bekliyor: beden + imza modeli (client/beden31.js, tools/gt/b31), üç vuruşluk zincir (shared/zincir31.js), 10 yol, oynayış seçimi düğmesi; oynayış farkı 1,08 / 1,07. Bakılmadı: cüce/ork bedeni, gerçek telefonda FPS]**
- Nekromant (ince uzun, kemik yeşili): Mezar Çobanı = kalabalık ordu; Kemik Ustası = ordu yok, duvar ve kıymık. **[BİTTİ, kapı bekliyor: 10 yol (test/yol31n), sırtta açılmış göğüs kafesi, zincir = çivi / çapraz çift çivi / delen kaburga mızrağı, ordunun ayağında kemik yeşili halka; oynayış farkı 1,17 / 1,12]**
- Druid (geniş, yosun yeşili): Ayı Postu = gerçekten ayı bedenine dönüşme, yakın dövüş; Orman Ana = ağaç ve kök alanı. **[BİTTİ, kapı bekliyor: 10 yol (test/yol31d), postundan yosunlu dal büyüyen beden, kök ve ağaç baştan modellendi (kit28x kokG/kabukM), Orman Devi yoldaşı, pençe zinciri; oynayış farkı 1,13 / 1,25]**
Grup 2
- Haçlı (kalkanlı, altın): Nöbetçi = dostu koruyan, hasarı bölüşen; Hâkim = mühür ve çekiç.
- Keşiş (çıplak kol, safran): Çan Taşıyan = çan sırtta, her tekme çalar; Gölge Yumruk = hız ve basınç noktası.
- Kan Şövalyesi (ağır zırh, koyu bordo): Borçlu = canını harcayıp büyütür; Kan Bağı = ipler dostu besler.
Grup 3
- Avcı (çevik, deri kahve): Tuzakçı = halat, çivi, barut; Keskin Göz = saplı ok ve geri çağırma.
- Veba (gagalı, zehir sarısı): Taşıyıcı = hasta düşman sürüye yayar; Cerrah = tek hedefte çıban ve patlatma.
Grup 4
- Fırtına (dalgalı pelerin, elektrik mavisi): Direk Ustası = sabit alan; Göz = kasırgayla birlikte yürüme.
- Simyacı (çantalı, bakır): Kundakçı = yağ, ateş, fıçı; Altın Eli = köpük, altın, heykel.
Ölçü: takım başına film, uyum ve denge ölçümü; sınıflar birbirinin %15 içinde, iki oynayış birbirinin 1,3 katını aşmaz.

AŞAMA 3: ÖTEKİ 8 BOSS (ikişerli, her ikili ayrı kapı). Her birine Gorvan modeli: giriş, BossMind.order seçimi, 7-8 hamle, birleşik hamle, ara evre, daralan ya da değişen saha, ölüm yankısı.
- Telefonda Vorthax kadrajı (BOSS=ashdragon, bosstel28 1. ve 4. kare): kanat ekranı kaplıyor, kahraman görünmüyor. Öteki 7 bossta 8 karelik kahraman görünürlüğü kapısı.
- Buz Kralı ara evre: salon donar, üç mangal yakılır; yanan mangalın çevresi güvenli.
- Kemik Kraliçe: ışıklar söner, çocuğun sesi izlenir, mezarına götürülür.
- Mantar Kral: şapkasını gömer, sahte mantarların arasından nefes alanı bulunur.
- Azgarath: zincirleri kopar, oyuncu onu kazıklara yeniden bağlatır.
- Vorthax: yükseğe konar, nefesi kendi heykellerine çarptırılır.
- Moragh: taç düşer, gölgeler taca ulaşmadan durdurulur. Büyücü ve Veba kazanma oranı da ölçülür.
- Savaş Lordu: ordusu halkayı daraltır, boruyu çalan vurulunca halka açılır.
- Malgor: oyuncuyu yutar, içerideki kalbi vuran dışarı çıkar.
Ölçü: kaçan %75-95, hareketsiz %50 altı (ilk boss hariç); ara evre yazısız karede anlaşılır.

AŞAMA 4: EŞYA VE KOMBİNASYON
4.1 Tekerleme Sözleri: bileşende koşul + sonuç, aynı anda en çok 2 söz, 8x8=64.
Koşullar: 40 adım yürü · üç ayrı beceri kullan · 6 sn hasar alma · izli üç düşman öldür · boss uyarısından son anda kaç · canın yarının altına insin · iksir iç · 5 düşmana birden vur.
Sonuçlar: çevredeki izler patlar · sıradaki beceri bedelsiz · kısa kalkan · ölen düşman 8 sn yanında dövüşür · en uzun bekleme yarıya iner · düşmanlar sana çekilir · dostlar iyileşir · sonraki vuruş ikinci kez vurur.
4.2 Temiz ganimet: dövüşte yalnız değerli eşyanın adı ve ışığı; gerisi dövüş bitince.
4.3 Usta ocağı: özellik kilitleme; son adım "Kaderine Bırak" (son güç, bir daha değişmez, eşya yok olmaz).
4.4 Beş setin son ödülü kural olur: Gorvan = her 5. vuruş kancayla çeker; Ysolde = ilk öldürdüğün gölge olarak dövüşür; Azgarath = darbe yiyince yer yarılır; Gölge Avcısı = kaçınca suret kalır; Kül Ejderi = altıncı saniyede bir nefes.
Ölçü: en az 10 farklı söz eşleşmesi değişik oynayış verir; hiçbiri zorunlu değil (kazancı %20'yi aşmaz).

AŞAMA 5: DÜNYA VE OYUN SONU
5.1 Yeni zemin ve gölge bütün zindanlara; her zindana elle kurulu bir masal odası.
5.2 En sık 10 düşmana ayrı boy, biçim ve tek belirgin hamle.
5.3 Köy: desenli zemin, büyük çatı gölgesi, iş yapan insanlar.
5.4 Beş mühür eki kural olur; örnek: Kör Gece (yalnız ateş yanında görürsün), Aç Zemin (ceset toprağa çekilir, yenisi çıkar).
5.5 Üç Gecelik Masal: var olan üç etkinlik zincirlenir, her gecenin sonucu ertesini değiştirir, büyük ödül sonda.
Ölçü: yazısız kareden bölge tanınır; pace ve farm testlerinde boşluk artmaz.

AŞAMA 6: HİKÂYE VE SES
6.1 Üç kilit sahne oyun içi kamera, ışık ve jestle. 6.2 Bütün bölgelerde değişerek dönen tek tekerleme ezgisi. 6.3 "Adını söyle": dostun 3 sn yanında durup onu kaldırır, iki botlu test. 6.4 Seslerin kulak onayı Emre Bey'de.

SÜREKLİ: Poco F8 Ultra ve GTX 1080 kaydı (Emre Bey paketi denedikçe günlükten), V31 testleri.

## Fizik/çevre araştırmasından sonraki aşamalara notlar (2026-12-25)
- Aşama 3: boss ölümü hazır klip yerine ağırlıklı çöküş; çevresindeki nesneler sarsılsın.
- Aşama 5: (a) ağır vuruşta yerden kalkan yaprak/saman/kül, tek InstancedMesh; (b) sallanan fener ve zincir, ışığı da oynasın (ekranda en çok 3-4), sancak rüzgâra ve patlamaya tepki versin; (c) genel zindanda kırılan sandık, masa, raf; (d) buz, su ve gaz oyuncuya da uyarılı işlesin, ovada da yüzey olsun; (e) alan becerisinin ışığı ön cephesiyle duvarda yürüsün; (f) iki kişilik basma taşı kapısı (tek oyuncuda yoldaş basar); (g) d2:0:0'da ekranın solundaki yamaç tepesinde uzamış tuğla dokusu.
- Yapılmayacak: gerçek zamanlı duvar oyma, tam kumaş/sıvı benzetimi, yeni fizik motoru.

## 2.0 YÜZ, MİMİK VE TİP (Emre Bey, 25.12: "kahraman yüz ve mimikleri mobilde olacak max. kalitede olsun. tipin ne olduğu belirsiz")
- Yüz: 11 sınıf x erkek/kadın, her birinin kendi kemik yapısı, yaşı, teni, kaşı, yarası, boyası. Kaynak: MakeHuman/MPFB hedefleri (CC0); doku üretimi bizim (`tools/gt/yuz31/doku.py`, gerçek kimsenin fotoğrafı yok). Hat: `kimlik.py` (kim) → `doku.py` → `disa.py` → `paket.mjs` → `public/assets/yuz31` → `client/yuz31.js`.
- Mimik: 12 kanal (iki göz kapağı, çene, çatma, kaldırma, diş sıkma, bağırma, acı, gülümseme, korku, yorgunluk).
- Yer: yakın yüz kadrajları, can küresi yanında canlı portre, kasabada kamera yaklaşması, miğferi gizle ayarı.
- Tip: siluet, saç/sakal, ana renk, açık koyu ayrımı.
- Kapı: 11 yüz yan yana; Büyücü 8 mimik; telefonda HUD'lu dövüş; 915x412 siluet. Kare süresi 31.0.0'a göre en çok %5.
- Durum: Büyücü ve Barbar'ın yüzü oyunda (ham). Film: `Q=2 TOHUM=11 node tools/film/film.cjs tools/film/yuz31.mjs <klasör> sorc` (MIMIK=1: 8 mimik).

## Araştırmadan eklenenler (2026-12-25; Müdür'ün aktardığına göre Emre Bey: "Sürece eklensin")
- **2.0 yüz:** A1 saç: portre kopyasında alphaTest 0 + alphaToCoverage (alfa One/One), `sac.py` ~230 ince tel, 9 küme, alın çizgisinde seyrek kısa şerit, parıltı bandı .30. A2 ten: pürüz haritası (alın/burun .32-.42, yanak .55-.65), kırmızı düşük, göz parıltısı ana ışığı izler, alt kapakta yaş çizgisi. A3 bakış: göz, sonra Head %40, neck %20, en çok 50°, 120 ms gecikme.
- **2 yürüyüş:** codepawl/100style-glb (CC BY 4.0, Ian Mason; CREDITS): topallama (can %30 altı), yaşlı Büyücü, ağır Barbar; kayma28 kötüleşmesin. CMU klipleri kullanılabilir (Emre Bey, 28.12); ham arşiv depoya konmaz.
- **2. aşama kapısından önce:** C1 ws 8.23.4; C2 güneş ve fener gölgesi sırayla (q>=2); C3 cull.js kapalı nesnede matris hesabı durur; C4 GPU süresi günlüğe. D `tools/kare_olc.mjs` + bossduel üç oyuncu düzeyi.
- **3:** Gorvan'a çene kemiği + ağız çizelgesi (metin + ses gücü), öteki konuşan bosslara yayılır. **5:** SGSR 1 denemesi.
- YAPILMAZ: three r188, WebGPU, parallax-threejs, Mint eklentileri.
