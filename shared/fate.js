// Kader Yolu: dönüm seviyelerinde üç yoldan biri seçilir. Güç çoğaltmaz, dövüşme biçimini değiştirir; kasabada ücretsiz değişir.
// Çalıştıran taraf: server/fate.js. b = kalıcı istatistik (computeStats), gerisi olay (öldürme, vuruş, kullanım, darbe, iksir, katliam).
export const FATE = [
  { lv: 5, n: 'İlk Kan', t: 'Kervan ilk kez arkana saklandı. Eline bulaşan kan soğumadan bir karar ver.', o: [
    ['spark', 'Kıvılcım', 'Her 12. öldürüşün cesedi patlar: 4 m alana %250 hasar.', 'corpse'],
    ['shell', 'Kül Kabuğu', 'Her öldürüş 6 sn +%3 zırh verir, %30’a kadar birikir.', 'p_carapace'],
    ['trail', 'İz Süren', 'Her öldürüş 4 sn +%3 hareket hızı verir, %24’e kadar birikir.', 'k_swift']] },
  { lv: 10, n: 'Savaşın Dili', t: 'Artık düşmanını değil, düşmanın seni okumaya çalışıyor.', o: [
    ['echo', 'Yankı', 'Her 6. becerin bedelsiz bir kez daha çıkar (%60 güçle).', 's_timewarp'],
    ['flask', 'Kor İksiri', 'Can iksiri çevrendekileri yakar (%300, 5 m) ve 5 sn +%20 hasar verir.', 'al_bomb'],
    ['blast', 'Boş Yer', 'Atılma ya da ışınlanmadan sonra ayrıldığın yer patlar (%220, 4 m).', 'shadowstep']] },
  { lv: 20, n: 'Av', t: 'Sürünün başını kes. Geri kalanı zaten kaçacak yer arıyor.', o: [
    ['hunt', 'Baş Avcısı', 'Seçkin ve bosslara +%20 hasar; seçkin öldürünce 8 sn +%25 hasar.', 'p_slayer'],
    ['trophy', 'Ganimet Hakkı', 'Seçkin öldürünce canının %25’i dolar ve bir can iksiri kazanırsın.', 'k_b1'],
    ['fear', 'Korku Salan', 'Seçkin öldürünce 9 m içindekiler 2 sn donakalır.', 'warcry']] },
  { lv: 30, n: 'Kalabalık', t: 'Sayıları seni korkutmuyor. Onları korkutan şey bu.', o: [
    ['rain', 'Kızıl Yağmur', 'Katliam serisinde her 20 öldürüşte 6 düşmana gökten ateş düşer (%350).', 's_meteorshower'],
    ['wall', 'Kuşatılmış', '6 m içinde 5 ya da daha çok düşman varken %20 az hasar alırsın.', 'c_ironwall'],
    ['chain', 'Durmayan El', 'Katliam serisi 1 sn daha geç söner ve seri ödülü iki katına çıkar.', 'b_bloodlust']] },
  { lv: 40, n: 'Ölümün Eşiği', t: 'Bir kez yere düştün. Kalkarken yanında bir şey getirdin.', o: [
    ['edge', 'Son Nefes', 'Canın %40’ın altındayken +%35 hasar verirsin.', 'battlerage'],
    ['cheat', 'Borçlu Ölüm', 'Ölümcül darbe seni öldürmez: %30 canla kalkar, çevreni savurursun (90 sn).', 'k_undying'],
    ['drink', 'Kana Kanan', 'Her öldürüş canının %2’sini, canın yarının altındaysa %5’ini doldurur.', 'feast']] },
  { lv: 45, n: 'Yarım Yol', t: 'Geriye baktın: kervanın ateşi bir nokta. İleride hiç ışık yok.', o: [
    ['comet', 'Düşen Yıldız', 'Her 8. becerin en yakın düşmanın üstüne bir göktaşı indirir (%500, 3 m).', 'meteor'],
    ['opener', 'Kan Davası', 'Canı dolu seçkin ve bosslara vurduğun ilk darbe beş kat iner.', 'b_execute'],
    ['second', 'Kanlı Mola', 'Katliam serin 50’ye ulaşınca canın ve iksirlerin tümüyle dolar.', 'p_bloodthirst']] },
  { lv: 50, n: 'Element Yemini', t: 'Taş, ateş ve fırtına adını duydu. Hangisi cevap verecek?', o: [
    ['arc', 'Zincir', 'Kritik vuruşların yakındaki 2 düşmana sıçrar (%110).', 'chainlight'],
    ['rime', 'Taş Kesen', 'Vuruşların %10 şansla düşmanı 0,8 sn sersemletir.', 'frostnova'],
    ['pool', 'Kara Toprak', 'Ölenlerin %30’u yerde 4 sn yakan bir leke bırakır.', 'cursedland']] },
  { lv: 55, n: 'Karanlıkla Pazarlık', t: 'Kuyunun kenarında bir ses fiyat sordu. Pahalı değildi.', o: [
    ['pact', 'Kan Sözleşmesi', '+%30 hasar, –%20 can.', 'bloodnova'],
    ['shatter', 'Kıran', 'Sersemlemiş ya da yavaşlamış düşmana +%35 hasar verirsin.', 'frostnova'],
    ['wave', 'Kızıl Dalga', '3 sn içinde 10 düşman öldürürsen kan dalgası 7 m yayılır (%300) ve sürüyü savurur (8 sn).', 'warcry']] },
  { lv: 60, n: 'Kan ve Demir', t: 'Zırhın artık bir eşya değil, bir alışkanlık.', o: [
    ['grind', 'Diş Bileyen', 'Aynı düşmana her vuruş ona +%2 hasar verir, %40’a kadar birikir.', 'b_sunder'],
    ['thorn', 'Kan Bedeli', 'Darbe alınca çevrene %180 hasar saçarsın (1 sn).', 'd_thorns'],
    ['surge', 'Taşan Güç', 'Kritik vuruş kaynağının %3’ünü geri verir.', 'p_flow']] },
  { lv: 75, n: 'Nefes', t: 'Savaşın da bir nefesi var. Artık onu duyuyorsun.', o: [
    ['breath', 'Tutulan Nefes', '6 sn’de bir, sıradaki becerin iki kat vurur.', 'k_sniper'],
    ['haste', 'Hızlanan Kalp', 'Her öldürüş tüm bekleme sürelerini 0,3 sn kısaltır.', 'p_haste'],
    ['calm', 'Sakin Göz', '4 sn darbe almazsan sıradaki darbeyi tümüyle emersin.', 'm_serenity']] },
  { lv: 90, n: 'Ruhlar', t: 'Öldürdüklerin seni takip ediyor. Kızgın değiller. Sırada bekliyorlar.', o: [
    ['ghost', 'Ruh Alayı', 'Ölenlerin %25’inden bir ruh çıkar ve 3 düşmana çarpar (%150).', 'n_bonespirit'],
    ['giant', 'Dev Kalıbı', '+%25 can, +%15 zırh.', 'k_juggernaut'],
    ['fortune', 'Talihli', '+%30 büyülü eşya bulma, +%40 altın.', 'al_transmute']] },
  { lv: 105, n: 'Taşma', t: 'Kap dolu. Ya taşacak ya kırılacak.', o: [
    ['full', 'Dolu Kap', 'Kaynağın %80’in üstündeyken +%25 hasar verirsin.', 'k_glass'],
    ['steel', 'Çelik Ritim', '+%12 saldırı hızı, +%6 bekleme azaltma.', 'p_barb7'],
    ['leech', 'Emici', '+%2 can çalma, canın doluyken +%12 hasar.', 'p_leech']] },
  { lv: 120, n: 'Nihai Yemin', t: 'Son silahını erken çeken, son sözü de erken söyler.', o: [
    ['ult1', 'Aç Nihai', 'Öldürüşler ultimate gücünü doldurur (+%1).', 'b_ult'],
    ['ult2', 'Uzun Gece', 'Ultimate 4 sn daha uzun sürer.', 'bk_ult'],
    ['ult3', 'Kurtarıcı', 'Ultimate açılınca canın dolar ve çevren savrulur (%600, 8 m).', 'c_ult']] },
  { lv: 135, n: 'Efsane', t: 'Ozanlar adını yanlış söylüyor. Düzeltmene gerek yok.', o: [
    ['avatar', 'Kül Hükümdarı', 'Katliam 40’a ulaşınca 10 sn +%50 hasar, +%25 hız ve alevden bir hale.', 'wrath'],
    ['twin', 'Gölgenin Eli', 'Becerilerinin %12’si arkandan bir kez daha çıkar.', 'm_mirror'],
    ['skill', 'Usta Eli', 'Tüm becerilerine +2.', 'p_power']] },
  { lv: 150, n: 'Masalın Sonu', t: 'Bu masalı artık sen anlatıyorsun.', o: [
    ['king', 'Yedi Mühür', 'Her 77. öldürüşte ekrandaki her düşman %777 hasar alır.', 'heavenfury'],
    ['fort', 'Son Kervan', 'Canın %30’un altına inince 5 sn hiçbir şey seni yaralayamaz (60 sn).', 'k_c1'],
    ['free', 'Sınırsız', 'Öldürüşlerin %5’i tüm bekleme sürelerini sıfırlar.', 'k_arcane']] },
];
export const FATE_B = { giant: { hpPct: 25, armorPct: 15 }, fortune: { magicFind: 30, goldFind: 40 }, steel: { asPct: 12, cdr: 6 }, leech: { lifeSteal: 2 }, skill: { allSkills: 2 }, hunt: { eliteDmg: 20 }, pact: { dmgPct: 30, hpPct: -20 } };
/** seçilmiş yolları {ad: 1} olarak verir; seviyesi yetmeyen seçim sayılmaz */
export const fateOf = ch => { const o = {}; FATE.forEach((T, i) => { const c = (ch.fate || {})[i]; if ((ch.lvl || 1) >= T.lv && T.o[c]) o[T.o[c][0]] = 1; }); return o; };
/** seçim bekleyen ilk dönüm (yoksa -1) */
export const fateOpen = ch => FATE.findIndex((T, i) => (ch.lvl || 1) >= T.lv && !((ch.fate || {})[i] >= 0));
