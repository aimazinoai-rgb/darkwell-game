// v18.3 sosyal/uzun vadeli hedefler: giriş serisi ödülü, başarımlar + unvanlar, sıralama kategorileri
// Başarımlar yalnız kayıtta zaten tutulan sayaçlardan okunur (yeni sayaç yok): kills, bossKills, lvl, para, riftMax, playSec, logins, deaths, gold

const T = (id, k, n, name, title, d) => ({ id, k, n, name, title, d });
export const ACH = [
  T('k1', 'kills', 100, 'İlk Kan', 'Çaylak', '100 canavar öldür'),
  T('k2', 'kills', 1000, 'Kasap Çırağı', 'Kasap', '1.000 canavar öldür'),
  T('k3', 'kills', 10000, 'Kıyamet Getiren', 'Kıyamet', '10.000 canavar öldür'),
  T('k4', 'kills', 50000, 'Sonsuz Hasat', 'Ölüm Tırpanı', '50.000 canavar öldür'),
  T('b1', 'bossKills', 1, 'Boss Avcısı', 'Avcı', 'İlk bossunu yen'),
  T('b2', 'bossKills', 25, 'Tiran Katili', 'Tiran Katili', '25 boss yen'),
  T('b3', 'bossKills', 200, 'Efsane', 'Efsane', '200 boss yen'),
  T('l1', 'lvl', 10, 'Yola Çıkan', 'Gezgin', '10. seviyeye ulaş'),
  T('l2', 'lvl', 30, 'Sınanmış', 'Sınanmış', '30. seviyeye ulaş'),
  T('l3', 'lvl', 60, 'Kahraman', 'Kahraman', '60. seviyeye ulaş'),
  T('l4', 'lvl', 100, 'Yarı Tanrı', 'Yarı Tanrı', '100. seviyeye ulaş'),
  T('p1', 'para', 10, 'Paragon Kapısı', 'Paragon', '10 Paragon seviyesi'),
  T('p2', 'para', 100, 'Yüce', 'Yüce', '100 Paragon seviyesi'),
  T('r1', 'riftMax', 10, 'Yarık Yürüyücü', 'Yarık Yürüyücü', 'Yarık 10. katı geç'),
  T('r2', 'riftMax', 40, 'Uçurum Lordu', 'Uçurum Lordu', 'Yarık 40. katı geç'),
  T('t1', 'playSec', 3600, 'Bir Saat Masal', 'Dinleyici', '1 saat oyna'),
  T('t2', 'playSec', 36000, 'Gece Bekçisi', 'Gece Bekçisi', '10 saat oyna'),
  T('t3', 'playSec', 360000, 'Ebedi Masalcı', 'Masalcı', '100 saat oyna'),
  T('g1', 'logins', 7, 'Sadık', 'Sadık', '7 kez giriş yap'),
  T('g2', 'logins', 50, 'Kervanın Direği', 'Kervan Direği', '50 kez giriş yap'),
  T('d1', 'deaths', 25, 'Ölüm Ne ki', 'Ölümsüz(!)', '25 kez öl'),
  T('m1', 'gold', 100000, 'Zengin', 'Tüccar', 'Aynı anda 100.000 altına sahip ol'),
  T('m2', 'gold', 1000000, 'Hazine Ejderi', 'Hazine Ejderi', 'Aynı anda 1.000.000 altına sahip ol'),
];
// başarım ödülü: zorluk sırasına göre mücevher (id sonundaki rakam)
export const achReward = a => { const t = +a.id.slice(1) || 1; return { bless: t, soul: t >= 2 ? 1 : 0, chaos: t >= 3 ? 1 : 0, creation: t >= 4 ? 1 : 0 }; };

// giriş serisi: art arda gün 1..7 (7'den sonra 7'de kalır); kaçırılan gün seriyi 1'e düşürür
export const LOGIN_MAX = 7;
export const loginReward = (s, lvl) => ({ gold: Math.round(150 * s * (1 + lvl / 10)), jw: { bless: s, soul: s >= 3 ? 1 : 0, chaos: s >= 5 ? 1 : 0, creation: s >= 7 ? 1 : 0 } });

// sıralama kategorileri (kayıt alanından okunur; güç D.computeStats ile hesaplanır)
export const RANK_CATS = [
  { k: 'lvl', n: 'Seviye' }, { k: 'power', n: 'Güç' }, { k: 'riftMax', n: 'En derin yarık' },
  { k: 'kills', n: 'Öldürme' }, { k: 'bossKills', n: 'Boss' }, { k: 'playSec', n: 'Oyun süresi' }, { k: 'pvpW', n: 'PvP galibiyet' },
];

// v18.5 klan (DI/MU): en çok 20 üye, kurma bedeli, klan seviyesi üyelere XP bonusu verir
export const CLAN = { max: 20, cost: 50000, minLvl: 10, xpPct: 1 };
export const CLAN_LV = [0, 500, 2000, 6000, 15000, 35000, 70000, 120000, 200000, 320000];
export const clanLevel = xp => { let l = 1; while (l < CLAN_LV.length && xp >= CLAN_LV[l]) l++; return l; };
export const clanNameOk = n => typeof n === 'string' && /^[0-9A-Za-zÇĞİÖŞÜçğıöşü ]{3,16}$/.test(n.trim());
// v18.5 Kan Kalesi (MU Blood Castle): zamanlı olay — kapıyı açmak için öldür, Kale Kasabı'nı yen, Başmelek Heykeli'ne ilk dokunan kazanır
export const BC = { run: 480, idle: 1500, first: 900, minLvl: 15, kills: p => 25 + p * 10 };
// v18.6 PvP: oyuncu hasarı canavar ölçeğinde olduğu için azaltılır; düello tek ölümle biter, arenada yeniden doğulur ve puan sayılır
export const PVP = { mul: .12, duelLvl: 5, eq: .035 }; // eq: Eşitler Meydanı — temel vuruş rakip canının ~%3,5'i, güçlü beceri katı kadar

// v19.1 uyarlanır zorluk: sıradan canavar öldürme süresi hedefi (sn), her `every` öldürmede `step` kat ayar, en çok `max` kat can
export const ADAPT = { lo: 1.2, hi: 3.5, step: 1.12, every: 6, max: 14, min: .6 }; // min: Sv30 altında zorlanana can ve hasar iner, ödül inmez
export const EASE = l => Math.min(1, .34 + (l - 1) * .047);
// v19.1 Katliam (D3 massacre): aralarında en çok `gap` sn olan öldürmeler zincirlenir; en az `min` öldürmede zincir XP'sinin n·per (en çok cap) katı bonus
export const MASSACRE = { gap: 1.6, min: 10, per: .02, cap: 2 };
/** canlı katliam sayacı basamakları: [öldürme, ad, renk] */
export const STREAK = [[10, 'KIYIM', '#e8b060'], [25, 'KATLİAM', '#ff8a3a'], [50, 'KIRIM', '#ff5a24'], [100, 'KIYAMET', '#ff2e1a'], [200, 'TEK BAŞINA ORDU', '#ffd9a0']];
