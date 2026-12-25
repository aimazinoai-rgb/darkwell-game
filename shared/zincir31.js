// V31 üç vuruşluk temel zincir, sınıf başına. arc: savuruş açısı; it: yana itme (birim), yon: savuruş yönü (1 soldan sağa, -1 tersi);
// menzilli: n mermi sayısı, ac aralarındaki açı, del kaç düşman deler, boy mermi büyüklüğü, hiz hız çarpanı
// in: inme noktası (önünde kaç birim), r: çemberi, gec: inene kadar geçen sn, yik: küçük düşman yerde kalma sn. k: hasar payı (bitiricinin ×1,6'sı ayrıca)
export const ZN31 = {
  barb: [{ arc: 2.7, it: .55, yon: 1 }, { arc: 2.7, it: .55, yon: -1 }, { in: 1.7, r: 2.3, gec: .43, yik: .9 }],
  ayi: [{ arc: 2.2, it: .5, yon: 1 }, { arc: 2.2, it: .5, yon: -1 }, { in: 1.5, r: 2.4, gec: .25, yik: .8 }], // Druid pençesi ve ayı bedeni
  druid: [{}, { n: 2, ac: .3, k: .62 }, { boy: 1.9, del: 1 }],
  necro: [{}, { n: 2, ac: .24, k: .62 }, { del: 3, boy: 1.9, hiz: 1.3 }],
};
