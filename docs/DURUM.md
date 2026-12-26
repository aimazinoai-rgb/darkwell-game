# Durum (süreç ajanının başlangıç noktası; ana oturum her iş bitince günceller)

**31.0.1 TESLİM (2026-12-26, dal v31-paket 9f5a4e3; Emre Bey istedi):** yalnız PC düzeltmeleri + açılış anlatımı, yeni yüzler YOK. (1) girişte donma: `derlendi`, `parcaCiz`, `Boru.derle` (gölgelendirici hazır olmadan kullanılmaz); (2) her bölgede yeniden indirme: `client/onbellek.js` force-cache + `?v=VERSION` → **her pakette VERSION artmazsa PC eski dosyayı gösterir**; (3) 144/165 Hz titremesi: kare sınırı tazelemenin tam böleni. Ölçü aracı `tools/derle_olc.cjs`. Günlükte yeni satırlar: EKRAN (kart, Hz), YÜKLEME (indirme/kurma/hazırlık), FPS'te kare aralığı. AÇIK: gerçek Windows'ta doğrulama; ova kurulumu (`world.build`) tek nefeste ~13 sn (bu makinede), bölünecek. Geliştirme geri kalanı duraklatılmış durumda.

Telefondaki sürüm: 29.2.0 · Gönderilen: 30.0.0 (Emre Bey henüz denemedi) · Güncelleme: 2026-12-24

## Biten (30.0.0 paketinde)
- Kahraman bozulması: koşu duruşu, renkler, savuruş zinciri, savuruşta öne kapanma (gövde eğimi 60° → 34°). Barbar + dört sınıfın savuruşu oyunda görüldü.
- Kahraman ayrıntısı: miğfer çeşitlerinde kafa/saç çeliği delmiyor, arkadan kel görünmüyor, zırhsız Barbar'ın pantolonu tam. Oyunda görüldü.
- 9 kanat baştan modellendi (tüylü, yırtık derili, kefenli iskelet). Sırtta ve çantada görüldü, koşarken görüldü.
- Savaş sesi baştan; aynı kayıt art arda çalmaz, efsane sesi yalnız ganimette, ortam sesi yaşayan. Ölçüldü, dinlenmedi.
- Güçlendirme ve savunma becerileri: süre boyunca görünen işaret + kalan süre. Oyunda görüldü.
- 40 yeni eşya modeli, boss ganimeti cesetten sırayla saçılır, 11 sınıf eşsizi. Oyunda görüldü.
- Ölüm: öldüren elemente göre ceset (kömür, buz, seğirme, erime, ışık). Oyunda görüldü.
- Vuruşun görüntüsü ve sesi temas anında, sırayla gelir (hasar sunucuda anında işler); dövüş gerilim eğrisi. Test edildi.
- Paket öncesi denetim: 8 bulgu, hepsi kodda doğrulanıp düzeltildi (yerde kalan değerli ganimet çantaya gelir, Uğultu kasabada susar, savunma işareti bölge geçişinde kalır). 268 test.
- Windows başlatıcısı (tools/win): sunucuyu bulur, güçlü ekran kartını zorlar, çökmeyi günlüğe yazar. Linux'ta denendi, Windows'ta denenmedi.
- Ölüm nedeni ekranı, zindan ıslaklığı, gerçek zincir. Oyunda görüldü.
- Eşya kıyası, zarar/sığınak renk ayrımı oyunda görüldü; haritada efsanevi işareti görüldü; boss uyarısında ikinci oyuncu efektinin kısılması görülmedi.
- İlk zindan yoğunluğu ölçüldü: dakikada 41–63 av, en uzun boşluk 11–13 sn.

## Süren
- Beceri kademesi tamam: ateş, buz, yıldırım, kutsal (ışık huzmesi, ışık sızan çatlak), fiziksel (zemin taşları kalkar). Oyunda görüldü.
- Masaüstü takılma ve kapanma: piksel sınırı, kendiliğinden kalite düşürme, tek hatada kapanmayan sunucu yazıldı. Gerçek Windows + GTX 1080'de denenmedi.
- Ultra'da 60 FPS bandı: ilk açılışta kademe ekran kartına göre; yavaşlarsa önce yansıma küçülür, çözünürlük %80 altına inmez. Yeni sürümde cihazdan ölçüm yok.

## Sırada
- Windows başlatıcısının Emre Bey'in bilgisayarında denenmesi.

## Takip listesi (süreç ajanının 2026-12-24 analizi; ajan oturumundan geldi)
İşaret: ✔ bitti · ◐ yarım · ○ açık. "K" = ana oturum kodda doğruladı, "?" = yalnız ajanın bulgusu, işe başlamadan doğrulanır.
- ✔ S1 yaşayan ortam sesi, S2 iri canavar adımı, H1 boss kapısında sessizlik, H3 Uğultu, E3 V30 testleri (268) ve denetimi. K. Sesler dinlenmedi.
- ✔ V1 tepki savuruş yönünde sırayla. K. Risk: temas gecikmesi .1 sn ağ gecikmesine biner; telefonda geç hissediliyor mu, sorulacak.
- ◐ B1 beceri kademesi alanlı ve menzilli takım becerilerinde artık hedefte (K), ötekiler kahramanın önünde · B2 kutsal ve fiziksele kalıcı biçim geldi, yıldırım izi kısa · V3 elemente göre ölüm var, malzeme türü az (?) · E2 kod var, ikinci oyuncuyla görülmedi · S3 temas sesi 70 ms sınırlı (?).
- ○ G1 ateş gölgesi, G2 telefonda su yansıması, G3 zindan imza heykelleri, V2 vuruş donması sınırı, B3 Keşiş'e görünüş anahtarı, H2 boss ölümünden sonra sessizlik, K1 denetim botu işaretten kaçsın, K2 Moragh'ta Büyücü/Veba, K3 yardımcılı düello ölçümü, E1 GTX 1080'de gerçek ölçüm.
- ○ Görüntülü kıyastan: R1 zemin karosu tekrarı, R2 cesetlerin yerde kalması, R3 beden gölgesi, R4 buz dikeni kalabalığı, R5 canavar silueti, R6 dev bakır tava, R7 kamera uzaklığı, R8 köyün sönüklüğü (hepsi ?).
- Düzeltme: ajan "tek telefon kaydı v25 öncesi" dedi; yanlış. 29.2.0'dan Kırık Diyar 20, Ultra 70–75 FPS ortalama kaydı var (günlük 21).

## Reçete (Emre Bey TAMAMINI ONAYLADI, sürüyor)
**31.0.0 AŞAMA 1: 1.1–1.6b GEÇTİ; 1.7 kodu tamam, son bağımsız denetim bekliyor.** 1.7'de düzelen: boss can çubuğu 2. perdeden sonra panel başlığına dönüşüp canı gizliyordu (v27'den beri, bütün bosslar); telefonda perde başlığı ile boss sözü çakışıyordu; görünmeyen 8 parlayan çatlak artık gerçek kırık (`fx.korCatlak`); alev bulutu düşmanı turuncu perdeyle örtmüyor; duvara çarpan düşmanda toz ve taş; buz şeridinin kenarı ve çatlakları; Gorvan'ın yüz ışığı; taş deseni dokuya pişti (`levhaDesen`). Bilinen zayıf yerler: kare süresi yazılımsal çizicide 30.0.0'a göre en çok +%5 (sınırda; kor kayası), gerçek telefonda ve GTX 1080'de FPS ölçülmedi; sesler dinlenmedi; telefonda ocak hamlesinde Gorvan'ın üst bedeni can çubuğunun arkasında kalıyor.

Biten: zindan zemini + gölge + ceset (kod tamam, kalan: düşük kalite ve arena filmi) · Büyücü'nün 15 yolu (usta yolu boss yenilince açılır; öteki 10 sınıfın usta yolu da açıldı) · V30'da bozulan beceri ağacı yerleşimi düzeldi. Gorvan tam boss modeli bitti: tanıtım sahnesi, 8 hamle (yeni: kanca savuruşu, kaynar kemik, ocağın soluğu), oyuncunun uzaklığına ve kaçışına göre hamle seçimi, birleşik hamleler, %66'da leş askısı (üç leş düşmeden vurulmaz), %40'ta daralan ateş halkası, öldürmeyen ölüm yankısı. Düello (11 sınıf, 4'er deneme): kaçan %100 / en düşük can %63, hiç kaçmayan %86; önceki sürümde ikisi de %100. Eski kayıtlarda yenilmiş bossların usta yolu açık gelir. Kalan: telefonda ve düşük kalitede film. Kahramanı ve bossu örten sütun, heykel, kapı, lahit ve geçit artık öne gelince üstten saydamlaşıyor (zindanlarda). Aşamalar artık `docs/ASAMALAR_V31.md` sırasıyla yürür. Yazıldı ve filmde görüldü: 1.1 beden gölgesi (fener gölgesi yerde öteki ışıkları da kısar; en koyu yer %50, eskiden %15-28; Optimum'da da açık) ve 1.2 düzensiz toprak yaması. Film: `BOLGE=d1:0:0 film.cjs golge31.mjs`. Kare süresi cihazda ölçülmedi. Sıradaki: 1.3 Donan Dalga.
1. dalga: zemin + gölge + ceset · Büyücü'nün 5 takım becerisine üçer yol (K: 55 takım becerisinin hiçbirinde dönüşüm yok) · Gorvan tam boss modeli (K: Gorvan, Ysolde, Vorthax, Hrimvald, Savaş Ağası hamleyi sabit sırayla seçiyor) · kahramanı örten kürsü ve kirişler.
2. dalga: sınıf bedeni ve üç vuruşluk zincir · öteki 10 sınıfa yollar · öteki 8 bossa aynı model · Tekerleme Sözleri · temiz ganimet yazısı.
3. dalga: usta ocağı, kural değiştiren set ve mühür, Üç Gecelik Masal, masal odaları, köy, sahneler.
