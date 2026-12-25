// V31 Yollar: takım becerisinin üç oynanışı. 1. yol = usta gücü (o gücü taşıyan boss ilk yenilince kalıcı açılır; usta eşyası onu güçlendirir). 2. ve 3. yol kuralı değiştirir.
import { USTA } from './legs28.js';
export const YOL = {
  k_s_ember: [
    { n: 'Avuç Dolusu Kor', d: 'Tek kor yerine önüne beş kor saçarsın. Kısa menzillidir; dibindekine hepsi saplanır ve onu o anda tutuşturur.', r: 'Sürü', k: .24, set: { count: 5, spread: .95, life: .36, size: .4 } },
    { n: 'Uyuyan Kor', d: 'Korlar tutuşmaz, düşmanda sekize kadar birikir. Başka bir becerin değdiği an hepsi birden patlar.', r: 'Tek hedef', k: 1, set: { uyku: 8 } }],
  k_s_wave: [
    { n: 'Kış Çemberi', d: 'Buz önünde değil, dört bir yanında yükselir. Yanındakileri heykele çevirir, üstüne gelen okları havada durdurur.', r: 'Savunma', k: .9, set: { cember: 8, rows: 3, range: 4.4, width: 1.3 } },
    { n: 'Kaygan Yol', d: 'Düşman donmaz; dalganın geçtiği yer altı saniye buz tutar. Düşman üstünde kayıp düşer; ne kadar çoğu birlikte düşerse yerdekiler o kadar ağır yer. Sen hızlanırsın, Düşen Dağ üstünden çok daha hızlı yuvarlanır.', r: 'Kontrol', k: .95, set: { buzyol: 6 } }],
  k_s_grip: [
    { n: 'Etten Kalkan', d: 'Yakaladığın düşmanı üç buçuk saniye önünde tutarsın; sana gelen darbenin çoğunu o yer. Boss tutulmaz ama elin önünde kalkan olur.', r: 'Savunma', k: .9, set: { siper: 3.5 } },
    { n: 'Sıkan Yumruk', d: 'Fırlatmazsın; ikinci basışta avucunu kapatır, düşmanı olduğu yerde ezersin. Üstündeki kor ve buz ezişi ağırlaştırır. Bossu da ezer.', r: 'Tek hedef', k: .85, set: { ez: 1 } }],
  k_s_ash: [
    { n: 'Kül Beden', d: 'İleri atılmazsın; iki saniye küle dönersin. Hızlanırsın, hiçbir şey sana değmez, içinden geçtiğin düşmana kor saplanır.', r: 'Kaçış', k: 1.6, set: { kul: 2 } },
    { n: 'Geri Tepen Köz', d: 'Durduğun yeri patlatıp geriye sıçrarsın. Patlama herkesi savurur, sen dört saniye %40 sert vurursun; üç düşmana değerse bekleme yarıya iner.', r: 'Saldırı', k: 6, set: { geri: 4.5 } }],
  k_s_rock: [
    { n: 'Kor Yağmuru', d: 'Tek kaya yerine altı küçük kaya yağar. Yuvarlanmazlar ama her biri düştüğü yerdekine kor saplar.', r: 'Sürü', k: .18, set: { yagmur: 6, radius: 1.9 } },
    { n: 'Aç Taş', d: 'Kaya yuvarlanmaz; yerde durdukça çevresindekileri kendine çeker. İkinci basışta hepsini yanında patlatır.', r: 'Kontrol', k: .4, set: { cek: 6.5, stay: 4 } }],
  // Barbar: 2. yollar YARIKÇI (yer ve tuzak), 3. yollar ZİNCİRKIRAN (yakala, sürükle, çarp)
  k_b_rend: [
    { n: 'Toprağı Yaran', o: 'Yarıkçı', d: 'Her üçüncü vuruşun yere iner: önünde kısa bir yarık açılır, üstündeki düşer.', r: 'Kontrol', k: 1, set: { yer: 3.2 } },
    { n: 'Kancalı Ağız', o: 'Zincirkıran', d: 'Her üçüncü vuruşun uzaktaki düşmanları zincirle önüne çeker; ne kadar çoğu gelirse o kadar sert çarpışırlar. Çekecek kimse yoksa zincirin bütün gücü önündekine biner.', r: 'Sürü', k: .88, set: { kanca: 1 } }],
  k_b_axe: [
    { n: 'Gömülü Balta', o: 'Yarıkçı', d: 'Baltayı düşmana değil yere gömersin; çevresinden geçen kanar. Geri çağırınca saplandığı yerden sana kadar yer yarılır.', r: 'Bölge', k: .52, set: { gom: 1 } },
    { n: 'Zincirli Balta', o: 'Zincirkıran', d: 'Balta saplandığı düşmanın yanındaki dört düşmanı zincirler. Geri çağırınca hepsi birbirine çarpar. Yanında kimse yoksa zincir gövdesine dolanıp onu ezer.', r: 'Sürü', k: .57, set: { zincir: 1 } }],
  k_b_rift: [
    { n: 'Kapanan Çene', o: 'Yarıkçı', d: 'İkinci basışta yarık çene gibi kapanır. İçinde ne kadar çok düşman ve yara varsa o kadar ağır ezer.', r: 'Tek hedef', k: .56, set: { kapan: 1 } },
    { n: 'Dipteki Zincir', o: 'Zincirkıran', d: 'Yarıktan zincirler çıkar, iki yanındaki düşmanları içine çeker.', r: 'Kontrol', k: .8, set: { dip: 4.6, stay: 3 } }],
  k_b_bull: [
    { n: 'Depreme İniş', o: 'Yarıkçı', d: 'Koşmazsın; sıçrar, nişan aldığın yere inersin. İndiğin yerden üç yana yarık açılır.', r: 'Bölge', k: .72, set: { dep: 1 } },
    { n: 'Peşine Tak', o: 'Zincirkıran', d: 'Çarptığın beş düşmana kadar zincire vurursun, dört saniye arkandan sürünürler. İkinci basışta hepsini çevrende savurup fırlatırsın.', r: 'Sürü', k: .52, set: { tak: 4 } }],
  k_b_howl: [
    { n: 'Yer Kusar', o: 'Yarıkçı', d: 'Haykırışın yaraları değil toprağı uyandırır: açık bütün yarıklar taş ve kan fışkırtır. Yarık yoksa önünde bir tane açar.', r: 'Bölge', k: 1, set: { kus: 1 } },
    { n: 'Meydan Okuma', o: 'Zincirkıran', d: 'Kimse kaçmaz; herkesi zincirle üstüne çekersin. Dört saniye darbeler sana %40 az işler, sana vuran yaralanır.', r: 'Savunma', k: .8, set: { meydan: 4 } }],
  // ---------- Nekromant: Mezar Çobanı (kalabalık ordu) / Kemik Ustası (ordu yok, duvar ve kıymık) ----------
  k_n_spear: [
    { n: 'Sürü Çağrısı', o: 'Mezar Çobanı', d: 'Her üçüncü çivi hedefi sürüne gösterir: bütün ölülerin üstüne atlar, ilk ısırıkları iki kat işler. Sürün yoksa hedefin dibinden bir iskelet kalkar.', r: 'Tek hedef', k: .8, set: { coban: 1 } },
    { n: 'Kıymık Sökümü', o: 'Kemik Ustası', d: 'Her üçüncü çivi hedefe saplı bütün kıymıkları söker; sökülenler yanındaki dört düşmana saplanır. Yanında kimse yoksa hepsi hedefin içinde kırılır.', r: 'Tek hedef', k: .9, set: { sok: 1 } }],
  k_n_hands: [
    { n: 'Mezar Kapısı', o: 'Mezar Çobanı', d: 'Eller yalnız tutmaz, çıkmaya çalışır: mezar açık kaldıkça içinden teker teker iskelet tırmanır (en çok 3).', r: 'Bölge', k: .68, set: { kapi: 3 } },
    { n: 'Kaburga Kafesi', o: 'Kemik Ustası', d: 'Eller yerine dev kaburgalar yükselir, içeridekileri ortaya sıkıştırır ve kapanır. Kapanınca her kıymık ayrıca kırılır.', r: 'Kontrol', k: 1, set: { kafes: 1.5 } }],
  k_n_raise: [
    { n: 'Bitmeyen Sürü', o: 'Mezar Çobanı', d: 'Altı ölü birden kalkar ama daha güçsüzdürler. Süresi dolan ölü yerinde ceset bırakır: o cesedi yeniden kaldırabilirsin.', r: 'Güçlenme', k: .75, set: { suru: 1, count: 6 } },
    { n: 'Kemik Zırhı', o: 'Kemik Ustası', d: 'Ölüler kalkmaz; kemikleri çevrende dönen plakalara dönüşür (en çok 6). Her plaka bir darbeyi yarıya indirip kırılır ve vurana saplanır. İkinci basışta kalanlar düşmanlara fırlar.', r: 'Savunma', k: 1, set: { zirh: 6 } }],
  k_n_wall: [
    { n: 'Asker Duvar', o: 'Mezar Çobanı', d: 'Duvar patlamaz: ikinci basışta ya da süresi dolunca kaburgalar çözülür, içinden üç iskelet asker çıkar.', r: 'Güçlenme', k: .9, set: { asker: 3 } },
    { n: 'Yürüyen Duvar', o: 'Kemik Ustası', d: 'Duvar yerinde durmaz, önündekileri süpürerek ilerler ve onlara kıymık saplar. İkinci basışta olduğu yerde patlar.', r: 'Kontrol', k: .8, set: { yuru: 2.6 } }],
  k_n_ava: [
    { n: 'Yutan Çığ', o: 'Mezar Çobanı', d: 'Çığ yanındaki bütün ölülerini yutup büyür. Dağıldığı yerde hepsi düşmanın ortasında yeniden ayağa kalkar.', r: 'Sürü', k: 1, set: { yut: 1 } },
    { n: 'Kemik Fitili', o: 'Kemik Ustası', d: 'Et yığını yuvarlanmaz: önünde yerden sırayla kemik dikenler fışkırır. Dikenin değdiği her ceset patlayıp çevresine kıymık saçar.', r: 'Sürü', k: .74, set: { fitil: 13 } }],
  // ---------- Druid: Ayı Postu (yakın dövüş, dönüşüm) / Orman Ana (ağaç ve kök alanı) ----------
  k_d_seed: [
    { n: 'Pençe', o: 'Ayı Postu', d: 'Tohum atmaz, pençeyle ekersin: yakın ve geniş vurur. Üçüncü pençe düşmandaki bütün tohumları söker, her tohum sana can verir.', r: 'Yakın dövüş', k: 1.3, set: { type: 'melee', range: 3.4, arc: 2.2, pence: 1, znk: 'ayi' } },
    { n: 'Fidan', o: 'Orman Ana', d: 'Her üçüncü tohum düşmanın dibinde fidana dönüşür: beş saniye durur, dallarıyla kendiliğinden kırbaçlar (en çok 4).', r: 'Bölge', k: .66, set: { fidan: 1 } }],
  k_d_roots: [
    { n: 'Ayı İni', o: 'Ayı Postu', d: 'Kökler senin çevrende yükselip in olur. İnin içinde durdukça darbeler sana %35 az işler ve canın dolar; içeri giren tutulur.', r: 'Savunma', k: 1, set: { ayiin: 1, stay: 5 } },
    { n: 'Kök Ağı', o: 'Orman Ana', d: 'Kökler yalnız hedefte değil, dikili her ağacının dibinde de çıkar. Hiç ağacın yoksa kökün ortasında bir fidan büyür.', r: 'Kontrol', k: .7, set: { ag: 4 } }],
  k_d_pack: [
    { n: 'Sürü Başı', o: 'Ayı Postu', d: 'Kurtlar kendi başına avlanmaz: son vurduğun düşmana hep birlikte koşarlar ve her ısırık sana biraz can verir.', r: 'Tek hedef', k: 1.5, set: { surubas: 1 } },
    { n: 'Orman Devi', o: 'Orman Ana', d: 'Kurtların yerine topraktan tek bir çürük orman devi kalkar. Yavaştır, ama vurduğu yerden kök çıkar.', r: 'Kontrol', k: .9, set: { dev: 1, dur: 14 } }],
  k_d_bear: [
    { n: 'Ayı Postu', o: 'Ayı Postu', d: 'Ruh çağırmaz, ayı OLURSUN: önündekileri savurarak koşar, yedi saniye ayı bedeninde kalırsın. Temel saldırın geniş pençeye döner, postun darbeyi keser.', r: 'Güçlenme', k: 1.5, set: { don: 7 } },
    { n: 'Kök Geçidi', o: 'Orman Ana', d: 'Toprağa batar, gösterdiğin yerden çıkarsın; yakınında ağacın varsa ağacın dibinden. Battığın ve çıktığın yerde kökler kalır.', r: 'Kaçış', k: .9, set: { gecit: 1 } }],
  k_d_forest: [
    { n: 'Devrilen Orman', o: 'Ayı Postu', d: 'Ağaçlar büyür büyümez pençenle devrilir: her biri senden dışarı doğru yıkılır, altında kalanı ezer.', r: 'Sürü', k: 1.7, set: { devir: 1 } },
    { n: 'Koru', o: 'Orman Ana', d: 'Ağaçlar on saniye kalır ve birbirine kökle bağlanır. İki ağacın arasından geçen her düşman yaralanır ve takılır.', r: 'Bölge', k: .66, set: { koru: 1, stay: 10 } }],
};
/** her takım becerisine: [usta yolu, …öteki yollar] */
export const yollar = ROLE => Object.fromEntries(Object.entries(USTA).map(([k, [n, d]]) => [k, [{ n, d, r: ROLE[k], k: 1, set: { ustaYol: 1 } }, ...(YOL[k] || [])]]));
