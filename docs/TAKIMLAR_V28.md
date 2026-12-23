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

## Usta efsaneleri

| Sınıf | Beceri | Eşya | Ne değişir | Kim taşır |
|---|---|---|---|---|
| Büyücü | Kor Savurma | Sönmeyen Tohum | Tutuşturduğun düşman ölünce korları en yakın üç düşmana sıçrar. | Kasap Gorvan, Kül Behemotu Vorthax |
| Büyücü | Donan Dalga | Üç Kollu Kış | Donan Dalga üç kola ayrılır, önünü yelpaze gibi dondurur. | Kemik Kraliçe Ysolde, Kül Kralı Moragh |
| Büyücü | Görünmez El | Aç Avuç | Fırlattığın düşman yere çarpınca çevresindekileri üstüne çeker. | Dehşet Lordu Azgarath, Kül Savaş Lordu |
| Büyücü | Kül Adımı | İkinci Beden | Külden suret dağılmadan yeniden basarsan suretin yerine geri dönersin. | Buz Kralı Hrimvald, Ruh Yiyici Malgor |
| Büyücü | Düşen Dağ | Yanan Çekirdek | Yuvarlanan kaya ardında yanan bir yol bırakır, ezdiğine kor saplar. | Çürük Mantar Kral, Kül Kralı Moragh |
| Barbar | Yarık Vuruş | Beşinci Yara | Beşinci yarayı açtığın düşmandan sıçrayan kıymıklar yanındakilere de yara açar. | Kasap Gorvan, Kül Behemotu Vorthax |
| Barbar | Balta Saplama | İkiz Baltalar | İki balta birden saplarsın; geri çağırınca ikisi de döner. | Kemik Kraliçe Ysolde, Kül Kralı Moragh |
| Barbar | Yeri Yar | Çatal Yarık | Yarık iki kola ayrılır, daha çok düşman içine düşer. | Dehşet Lordu Azgarath, Kül Savaş Lordu |
| Barbar | Uçuruma Sür | Toprak Süren | Sürüklemen bittiğinde önünde enlemesine yeni bir yarık açılır. | Buz Kralı Hrimvald, Ruh Yiyici Malgor |
| Barbar | Kan Çığlığı | Kanın Çağrısı | Yaralardan fışkıran kan yerde göl olur; göldeki düşmandan can çekersin. | Çürük Mantar Kral, Kül Kralı Moragh |
| İblis Avcısı | İğneli Ok | Dolu Sadak | Bir düşmana sekizinci ok saplanınca oklar kendiliğinden fırlar, çevresini deler. | Kasap Gorvan, Kül Behemotu Vorthax |
| İblis Avcısı | İp Oku | Dörtlü Düğüm | İp iki yerine dört düşmanı birbirine bağlar ve ortada tokuşturur. | Kemik Kraliçe Ysolde, Kül Kralı Moragh |
| İblis Avcısı | Çivi Tarlası | Aç Çiviler | Çivi tarlasına savrulan düşman çivilenir, 2 saniye kıpırdayamaz. | Dehşet Lordu Azgarath, Kül Savaş Lordu |
| İblis Avcısı | Barut Taklası | Hurda Kesesi | Kese patlayınca yere çivi saçar. | Buz Kralı Hrimvald, Ruh Yiyici Malgor |
| İblis Avcısı | Ok Çekilişi | Dönen Oklar | Geri çağırdığın oklar elinde kalmaz, en yakın üç düşmana saplanır. | Çürük Mantar Kral, Kül Kralı Moragh |
| Veba Şövalyesi | Çıban Kesiği | Çürük Miras | Çıbanlı düşman ölünce yerinde küçük bir irin gölü kalır. | Kasap Gorvan, Kül Behemotu Vorthax |
| Veba Şövalyesi | Sinek Bulutu | İkinci Sürü | İki sinek bulutu salarsın; her biri başka düşmana konar. | Kemik Kraliçe Ysolde, Kül Kralı Moragh |
| Veba Şövalyesi | İrin Gölü | Aç Göl | İrin gölü yerinde durmaz, en yakın düşmana doğru akar. | Dehşet Lordu Azgarath, Kül Savaş Lordu |
| Veba Şövalyesi | Paslı Çengel | Üç Çengel | Üç çengel atarsın; üç düşman birden göle çekilir. | Buz Kralı Hrimvald, Ruh Yiyici Malgor |
| Veba Şövalyesi | Patlat | Doğuran Çıban | Patlatınca ölen düşman senin safında ayağa kalkar. | Çürük Mantar Kral, Kül Kralı Moragh |
| Nekromant | Kaburga Çivisi | Kıymık Yağmuru | Dördüncü kemik saplanınca kemikler patlar, yanındaki üç düşmana saplanır. | Kasap Gorvan, Kül Behemotu Vorthax |
| Nekromant | Mezar Elleri | Doyuran Mezar | Mezar ellerinin içinde ölen düşmandan sana bir iskelet kalkar. | Kemik Kraliçe Ysolde, Kül Kralı Moragh |
| Nekromant | Ceset Kaldır | Açık Mezar | Kaldırdığın her ölünün çıktığı yerden mezar elleri de uzanır. | Dehşet Lordu Azgarath, Kül Savaş Lordu |
| Nekromant | Kemik Duvar | Kemik Kale | Üç kemik duvar birden yükselir, önünü yarım ay gibi kapatır; hepsi birden patlar. | Buz Kralı Hrimvald, Ruh Yiyici Malgor |
| Nekromant | Ceset Çığı | Doymayan Çığ | Dağılan ceset çığı yeniden toplanır ve geri yuvarlanır. | Çürük Mantar Kral, Kül Kralı Moragh |
| Haçlı | Mühür Darbesi | Üçüncü Mühür | Üçüncü mührü vurduğun düşmanın üstüne gökten küçük bir çekiç iner. | Kasap Gorvan, Kül Behemotu Vorthax |
| Haçlı | Kalkan Fırlat | Yere Saplanan Kalkan | Kalkanın son vurduğu yerde kutsal zemin açılır. | Kemik Kraliçe Ysolde, Kül Kralı Moragh |
| Haçlı | Zincirli Yemin | Bitmeyen Yemin | Zincirdeki biri ölünce yerini yakındaki başka bir düşman alır. | Dehşet Lordu Azgarath, Kül Savaş Lordu |
| Haçlı | Kutsal Zemin | Yürüyen Tapınak | Kutsal zemin seninle birlikte yürür. | Buz Kralı Hrimvald, Ruh Yiyici Malgor |
| Haçlı | Hüküm Çekici | Hükmün Yankısı | Çekicin indiği yerden yakındaki iki düşmana mühür sıçrar. | Çürük Mantar Kral, Kül Kralı Moragh |
| Keşiş | Basınç Noktası | Kilitli Nefes | Altıncı nokta düşmanı kilitler ve yanındaki üç düşmana ikişer nokta yayar. | Kasap Gorvan, Kül Behemotu Vorthax |
| Keşiş | Gölge Tekmesi | Geç Kalan Gölge | Her tekmeyi yarım saniye sonra gölgen de atar. | Kemik Kraliçe Ysolde, Kül Kralı Moragh |
| Keşiş | Tapınak Çanı | İkiz Çanlar | İki çan birden durur; biri çalınca öteki de çalar. | Dehşet Lordu Azgarath, Kül Savaş Lordu |
| Keşiş | Rüzgâr Eli | Fırtınanın Gözü | Rüzgâr Eli yalnız önüne değil, çevrene birden savurur. | Buz Kralı Hrimvald, Ruh Yiyici Malgor |
| Keşiş | Bin Avuç | Yüz Birinci Avuç | Noktaları patlayan düşman, kalan nefesi en yakın düşmana geçirir. | Çürük Mantar Kral, Kül Kralı Moragh |
| Kan Şövalyesi | Damar Kesiği | Kopmayan İp | İple bağladığın düşman ölünce ip en yakın düşmana atlar. | Kasap Gorvan, Kül Behemotu Vorthax |
| Kan Şövalyesi | Çivileyen Kan | Üç Dişli | Tek canla üç mızrak birden atarsın; üçü de yerde dikili kalır. | Kemik Kraliçe Ysolde, Kül Kralı Moragh |
| Kan Şövalyesi | Kana Dalış | İki Kıyı | Yalnız girdiğin yerde değil, çıktığın yerde de kan gölü kalır. | Dehşet Lordu Azgarath, Kül Savaş Lordu |
| Kan Şövalyesi | Kan Kazığı | Akan Kazık | Mızrağa çakılan düşmanın altında kan gölü birikir. | Buz Kralı Hrimvald, Ruh Yiyici Malgor |
| Kan Şövalyesi | Kızıl Hasat | Kızıl Tarla | Kopardığın her ipin yerinde bir kan mızrağı yükselir. | Çürük Mantar Kral, Kül Kralı Moragh |
| Fırtına Savaşçısı | Statik Kesik | Taşan Yük | Beşinci yükte düşmanın üstüne gökten yıldırım iner. | Kasap Gorvan, Kül Behemotu Vorthax |
| Fırtına Savaşçısı | Yıldırım Direği | Gerili Tel | Direklerin arasına yıldırım teli gerilir, telden geçen çarpılır. | Kemik Kraliçe Ysolde, Kül Kralı Moragh |
| Fırtına Savaşçısı | Yutan Kasırga | Çatal Kasırga | İki kasırga birden salarsın, ikisi ayrı yöne yürür. | Dehşet Lordu Azgarath, Kül Savaş Lordu |
| Fırtına Savaşçısı | Şimşek Atlayışı | Boşalmayan Direk | Atladığın direk yerinde kalır ve atlayışın iki kat çabuk hazır olur. | Buz Kralı Hrimvald, Ruh Yiyici Malgor |
| Fırtına Savaşçısı | Gök Yarılması | Göğün Çivileri | Gök Yarılmasının ilk vurduğu iki düşmanın yerine birer direk çakılır. | Çürük Mantar Kral, Kül Kralı Moragh |
| Druid | Tohum | Aceleci Filiz | Üçüncü tohum o anda kök salar, düşmanı olduğu yere bağlar. | Kasap Gorvan, Kül Behemotu Vorthax |
| Druid | Kök Pençe | Mezardan Orman | Köklerin içinde ölen düşmanın yerinde kırbaç dallı bir ağaç büyür. | Kemik Kraliçe Ysolde, Kül Kralı Moragh |
| Druid | Av Sürüsü | Eken Dişler | Kurtlar ısırdıkları düşmana tohum eker. | Dehşet Lordu Azgarath, Kül Savaş Lordu |
| Druid | Ayı Hücumu | Yeşeren İz | Ayının koştuğu yol boyunca yerden kök fışkırır. | Buz Kralı Hrimvald, Ruh Yiyici Malgor |
| Druid | Orman Uyanışı | Bereketli Dallar | Ağaçların kırbacı vurduğu düşmana tohum eker. | Çürük Mantar Kral, Kül Kralı Moragh |
| Simyacı | Yağ Şişesi | Sızan Şişe | Yağlı düşman yürüdüğü yolda yağ izi bırakır. | Kasap Gorvan, Kül Behemotu Vorthax |
| Simyacı | Çakmak | Ejder Çakmağı | Çakmak önündeki yolu yakar, alev yerde kalır. | Kemik Kraliçe Ysolde, Kül Kralı Moragh |
| Simyacı | Dondurucu Köpük | Basınçlı Köpük | Köpük süresi bitince patlar, içindekileri savurur. | Dehşet Lordu Azgarath, Kül Savaş Lordu |
| Simyacı | Barut Fıçısı | Gebe Fıçı | Patlayan fıçıdan üç küçük fıçı dört bir yana yuvarlanır. | Buz Kralı Hrimvald, Ruh Yiyici Malgor |
| Simyacı | Altına Çevir | Midas Lekesi | Altın heykel kırılınca yanındaki düşman da altına döner. | Çürük Mantar Kral, Kül Kralı Moragh |
