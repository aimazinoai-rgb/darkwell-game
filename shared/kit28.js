// v28 başlangıç takımları: her sınıfın çubuğu baştan. Kural: her beceri düşmanda ya da yerde KALAN, gözle görülen bir iz bırakır ve takımdaki başka bir beceri o izi kullanır.
// Kurallar server/kit28.js, görünüş client/kit28.js
const S = (type, name, unlock, cd, cost, dmg, color, snd, o, desc) => ({ name, icon: '✦', type, unlock, cd, ...(cost ? { cost } : {}), dmg, color, snd, ...o, desc, k28: 1 });
export const SK28 = {
  k_s_ember: S('proj', 'Kor Savurma', 1, 0, 0, 1.3, 0xff7a2a, 'firebolt', { basic: 1, gen: 3, speed: 21, size: .45, el: 'fire', ember: 1 }, 'Korlar düşmana SAPLANIR ve yanar kalır. Üçüncü kor onu tutuşturur: alev alan düşman kaçışır, değdiğini de yakar.'),
  k_s_wave: S('icewave', 'Donan Dalga', 1, 6, 18, 2.6, 0x9adcff, 'frostnova', { el: 'cold', rows: 6, range: 11, width: 1.7, ice: 3.2, shard: 1.5 }, 'Önünde yerden sıra sıra buz yükselir; yakalanan BUZ HEYKELİNE döner. Heykele vur: parçalanır, kırıkları çevresini deler. Boss donmaz, ağırlaşır ve sıradaki ateşten 1,6 kat yer.'),
  k_s_grip: S('grab', 'Görünmez El', 3, 7, 16, 3.4, 0xb08aff, 'blink', { range: 12, radius: 3.2, reach: 13, grip: 1 }, 'Bir düşmanı havaya kaldırırsın; ikinci basışta nişan aldığın yere FIRLATIRSIN. Fırlattığın buz heykeli bomba gibi parçalanır, yanan düşman düştüğü yeri tutuşturur.'),
  k_s_ash: S('ashstep', 'Kül Adımı', 5, 7, 14, 1.1, 0xff8a4a, 'blink', { el: 'fire', range: 9, trail: 3, decoy: 2.6, radius: 3 }, 'Küle dönüp ileri geçersin. Geride YANAN bir iz ve kül suretin kalır; düşmanlar surete saldırır, suret dağılırken patlar.'),
  k_s_rock: S('boulder', 'Düşen Dağ', 8, 12, 34, 7.5, 0xff6a2a, 'meteor', { el: 'fire', range: 13, radius: 3.4, delay: .8, stay: 9, roll: 15, reach: 17 }, 'Gökten kor hâlinde bir kaya iner ve YERDE KALIR. İkinci basışta nişan aldığın yöne yuvarlanır: ezer, savurur, heykelleri kırar, duvarda paramparça olur.'),
};
export const KIT28 = { sorc: ['k_s_ember', 'k_s_wave', 'k_s_grip', 'k_s_ash', 'k_s_rock'] };
export const T28 = new Set(['icewave', 'ashstep', 'boulder']);
