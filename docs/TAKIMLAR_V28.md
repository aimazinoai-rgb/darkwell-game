# v28 sınıf takımları (tasarım)
Kural: her beceri düşmanda ya da yerde **kalan, gözle görülen** bir iz bırakır; takımdaki başka beceri o izi kullanır. Sınıf başına tek renk ailesi. 11 sınıfın hepsi yapıldı.

| Sınıf | 1 Temel | 2 | 3 | 4 | 5 | Ortak iz |
|---|---|---|---|---|---|---|
| Büyücü | **Kor Savurma**: üçüncü kor tutuşturur | **Donan Dalga**: düşman heykel olur | **Görünmez El**: yakalar, heykeli fırlatır | **Kül Adımı**: ardında külden suret kalır | **Düşen Dağ**: gökten kaya iner | kor / buz heykeli |
| Barbar | **Yarık Vuruş**: her vuruş gövdede açık yara bırakır | **Balta Saplama**: balta düşmanda kalır, geri çağırınca yarayı söker | **Yeri Yar**: ileri giden yarık, içine düşen sıkışır | **Uçuruma Sür**: önüne geleni sürükler, duvara ya da yarığa çarpar | **Kan Çığlığı**: açık yaralar fışkırır, kan yerden ona akar | yara / yarık |
| İblis Avcısı | **İğneli Ok**: gövdede kalır, sayısı görülür | **İp Oku**: iki düşmanı birbirine bağlar, biri uçunca öteki de gider | **Çivi Tarlası**: yerde görünür tuzak | **Barut Taklası**: ardında fitili yanan kese kalır | **Ok Çekilişi**: saplı bütün oklar geri fırlar | saplı ok / ip |
| Veba Şövalyesi | **Çıban Kesiği**: kestiği yerde çıban şişer | **Sinek Bulutu**: çıbanlıya konar | **İrin Gölü**: kaygan zehir gölü | **Paslı Çengel**: düşmanı göle çeker | **Patlat**: çıbanlar sırayla patlar, komşuya bulaşır | çıban / göl |
| Nekromant | **Kaburga Çivisi**: gövdede kemik kalır | **Mezar Elleri**: yerden eller tutar | **Ceset Kaldır**: ölen düşman ayağa kalkar, kıymık saçar | **Kemik Duvar**: düşman geçemez, ikinci basışta patlar | **Ceset Çığı**: cesetler yuvarlanır, birleşir | ceset / kemik |
| Haçlı | **Mühür Darbesi**: alnına ışıyan mühür | **Kalkan Fırlat**: mühürlüler arasında seker | **Zincirli Yemin**: iki düşman ışık zinciriyle bağlı, hasarı paylaşır | **Kutsal Zemin**: ışıyan taş döşeme | **Hüküm Çekici**: mühürlünün üstüne iner | mühür / zemin |
| Keşiş | **Basınç Noktası**: gövdede ışıyan nokta | **Gölge Tekmesi**: noktadan noktaya | **Tapınak Çanı**: yere dev çan iner | **Rüzgâr Eli**: iter, çana çarptırır | **Bin Avuç**: bütün noktalar art arda patlar | nokta / çan |
| Kan Şövalyesi | **Damar Kesiği**: kan ipi onu düşmana bağlar | **Çivileyen Kan**: canından yapılır, yerde dikili kalır | **Kana Dalış**: içine batıp başka yerden çıkar | **Kan Kazığı**: ipli düşman mızrağa çekilir | **Kızıl Hasat**: bütün ipler kopar | kan ipi / mızrak |
| Fırtına Savaşçısı | **Statik Kesik**: tüyleri diken eden yük birikir | **Yıldırım Direği**: yere çakılır | **Yutan Kasırga**: hafifleri havada taşır | **Şimşek Atlayışı**: direğe ışınlanır | **Gök Yarılması**: yüklülere ve direklere art arda düşer | yük / direk |
| Druid | **Tohum**: düşmana ekilir | **Kök Pençe**: yerden kök tutar | **Av Sürüsü**: tohumluyu kovalar | **Ayı Hücumu**: kökleri söküp savurur | **Orman Uyanışı**: tohumlar ağaç olur | tohum / kök |
| Simyacı | **Yağ Şişesi**: ıslanır, kayar | **Çakmak**: yağı tutuşturur | **Dondurucu Köpük**: köpükte sıkışır | **Barut Fıçısı**: itilir, yuvarlanır | **Altına Çevir**: düşman altına döner, kırılınca saçılır | sıvı / fıçı |

**Yalnız av (`D.LONE`):** yanında en çok bir düşmanı olan hedefe takım becerileri (temel vuruş hariç) 2 kat işler; yoksa takımlar sürüde güçlü, bossta sönük kalıyordu (tek/sürü oranı 1:5 → 1:3). PvP'de kapalı. Ayar: `tools/gt/kit_tune.mjs` (yalnız takımlar), sonra `balance_tune.mjs` (tümü).

Her sınıf için bitti ölçütü: sunucu testi, kare kare film, kendi sesi, boyalı simge, denge (sapma ≤ 0,08), telefon bütçesi.
