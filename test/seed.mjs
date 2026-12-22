// ilk sırada içe aktarılır: sunucu modülleri Math.random'u yüklenirken aldığı için tohum ondan önce kurulmalı
let s = 1; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
export const seed = n => { s = n % 2147483646 + 1; };
