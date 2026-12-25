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
    { n: 'Gömülü Balta', o: 'Yarıkçı', d: 'Baltayı düşmana değil yere gömersin; çevresinden geçen kanar. Geri çağırınca saplandığı yerden sana kadar yer yarılır.', r: 'Bölge', k: .7, set: { gom: 1 } },
    { n: 'Zincirli Balta', o: 'Zincirkıran', d: 'Balta saplandığı düşmanın yanındaki dört düşmanı zincirler. Geri çağırınca hepsi birbirine çarpar. Yanında kimse yoksa zincir gövdesine dolanıp onu ezer.', r: 'Sürü', k: .64, set: { zincir: 1 } }],
  k_b_rift: [
    { n: 'Kapanan Çene', o: 'Yarıkçı', d: 'İkinci basışta yarık çene gibi kapanır. İçinde ne kadar çok düşman ve yara varsa o kadar ağır ezer.', r: 'Tek hedef', k: .72, set: { kapan: 1 } },
    { n: 'Dipteki Zincir', o: 'Zincirkıran', d: 'Yarıktan zincirler çıkar, iki yanındaki düşmanları içine çeker.', r: 'Kontrol', k: .8, set: { dip: 4.6, stay: 3 } }],
  k_b_bull: [
    { n: 'Depreme İniş', o: 'Yarıkçı', d: 'Koşmazsın; sıçrar, nişan aldığın yere inersin. İndiğin yerden üç yana yarık açılır.', r: 'Bölge', k: .9, set: { dep: 1 } },
    { n: 'Peşine Tak', o: 'Zincirkıran', d: 'Çarptığın beş düşmana kadar zincire vurursun, dört saniye arkandan sürünürler. İkinci basışta hepsini çevrende savurup fırlatırsın.', r: 'Sürü', k: .52, set: { tak: 4 } }],
  k_b_howl: [
    { n: 'Yer Kusar', o: 'Yarıkçı', d: 'Haykırışın yaraları değil toprağı uyandırır: açık bütün yarıklar taş ve kan fışkırtır. Yarık yoksa önünde bir tane açar.', r: 'Bölge', k: 1, set: { kus: 1 } },
    { n: 'Meydan Okuma', o: 'Zincirkıran', d: 'Kimse kaçmaz; herkesi zincirle üstüne çekersin. Dört saniye darbeler sana %40 az işler, sana vuran yaralanır.', r: 'Savunma', k: .8, set: { meydan: 4 } }],
};
/** her takım becerisine: [usta yolu, …öteki yollar] */
export const yollar = ROLE => Object.fromEntries(Object.entries(USTA).map(([k, [n, d]]) => [k, [{ n, d, r: ROLE[k], k: 1, set: { ustaYol: 1 } }, ...(YOL[k] || [])]]));
