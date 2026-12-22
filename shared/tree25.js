// v25 beceri dinamikleri: ustalık (kullandıkça gelişen beceri), kök bağları (sinerji), akış (beceri çeşitliliği ödülü), kusursuz kaçış
export const MASTERY = [0, 40, 140, 400, 1000, 2200]; // öldürme → 0-5
export const MASTERY_N = ['Acemi', 'Çırak', 'Kalfa', 'Usta', 'Üstat', 'Efsane'];
export const MASTERY_D = ['', '+%6 hasar', '+%10 alan ve menzil', '−%10 bekleme ve bedel', '+%10 hasar', 'Yankı: %15 olasılıkla beceri kendiliğinden bir kez daha çıkar'];
export const mastLv = n => { let i = 0; while (i < 5 && (n || 0) >= MASTERY[i + 1]) i++; return i; };
const FX = [null, { dmg: 1.06 }, { dmg: 1.06, radius: 1.1, range: 1.1, width: 1.1 }, { dmg: 1.06, radius: 1.1, range: 1.1, width: 1.1, cd: .9, cost: .9 }, { dmg: 1.17, radius: 1.1, range: 1.1, width: 1.1, cd: .9, cost: .9 }];
export const mastFx = lv => FX[Math.min(4, lv)]; export const ECHO_CH = .15, ECHO_MUL = .6;
export const LINK_PCT = 2.5; // bağlı beceride her sıra
const LC = {};
/** aynı sınıf ağacında aynı element (yoksa aynı tür) becerilerden en çok 3 kök */
export function linksOf(k, tree, SK) { return LC[k] ||= (() => { const s = SK[k]; if (!s || !s.dmg) return []; const o = tree.filter(q => q !== k && SK[q] && SK[q].dmg); const sc = q => (SK[q].el && SK[q].el === s.el ? 4 : 0) + (SK[q].type === s.type ? 3 : 0) + (SK[q].color === s.color ? 1 : 0) - Math.abs((SK[q].unlock || 0) - (s.unlock || 0)) * .06; return o.map(q => [q, sc(q)]).filter(e => e[1] > .5).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0]); })(); }
export const linkMul = (k, tree, SK, ranks) => 1 + linksOf(k, tree, SK).reduce((a, q) => a + (ranks[q] || 0), 0) * LINK_PCT / 100;
export const FLOW = { max: 5, t: 6, pct: 4, echo: .7 }; // farklı beceriler art arda: yığın başına +%4 hasar; 5'te sonraki beceri bedelsiz ve yankılı
export const PERFECT = { win: .5, dur: 3, dmg: 35, res: 20, cd: 1.5 };
