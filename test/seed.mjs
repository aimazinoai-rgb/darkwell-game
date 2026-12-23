// ilk sırada içe aktarılır: sunucu modülleri Math.random'u yüklenirken aldığı için tohum ondan önce kurulmalı
// Math.random hep aynı sarmalayıcıdır; testin `Math.random = f` ataması modüllerin elindeki kopyaya da işler
let s = 1; const own = () => (s = (s * 16807) % 2147483647) / 2147483647; let cur = own;
const wrap = () => cur(); Object.defineProperty(Math, 'random', { configurable: true, get: () => wrap, set: f => { cur = f === wrap ? own : f; } });
export const seed = n => { s = n % 2147483646 + 1; };
