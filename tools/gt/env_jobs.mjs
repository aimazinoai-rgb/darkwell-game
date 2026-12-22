// ad: [aday no, yükseklik (m), en çok üçgen, { w: ölçü en olarak, x/z: döndürme derecesi, dm: atılacak malzeme }]
export const ENV = {
  // mezarlık / mahzen
  e_graves: [9236, 1.5, 1100], e_coffin: [4992, 2.2, 1800, { w: 1 }], e_crypt: [28846, 5.6, 5200], e_coffin2: [15087, 2.2, 500, { w: 1 }], e_slab: [6277, 2.3, 1200, { w: 1, x: -90 }], e_cross: [35234, 2.7, 800], e_sarc: [16143, 2.8, 2200, { w: 1 }], e_spire: [37518, 3.9, 3400], e_stone: [48062, 1.7, 900], e_mega: [10836, 5.2, 3000, { w: 1 }],
  // harabe / tapınak
  e_cols: [15222, 3.4, 1900], e_win: [6242, 3.6, 1800], e_garg: [32078, 2.3, 3000], e_garg2: [28640, 2.1, 3000], e_garg3: [46672, 1.9, 2600], e_garg4: [5374, 1.9, 3000], e_totem: [27335, 3.2, 1000], e_altar: [26759, 1.35, 2600], e_win2: [39600, 4, 2400], e_obel: [8119, 2.9, 1600], e_runes: [43498, 2.7, 2100], e_temple: [2627, 5, 4800], e_arch: [27396, 5, 804],
  // işkence / infaz
  e_guil: [15434, 3.3, 400], e_guil2: [9020, 3.5, 2600], e_cage: [48934, 2.4, 3200], e_cage2: [466, 3, 3000], e_gallows: [44182, 3.9, 3000], e_corpse: [14466, 2, 624, { w: 1 }], e_pens: [15156, 2, 1770], e_rack: [28361, 2.2, 2600, { w: 1 }], e_stocks: [12777, 1.8, 2600], e_pillory: [17999, 2, 700],
  // kemik
  e_demon: [34569, 1.4, 3000], e_beast: [52011, .8, 1800], e_dragon: [15783, 2.6, 3200], e_skel: [49030, 1.8, 2400, { w: 1, x: -90 }], e_skull: [8483, .34, 700],
  // eşya (v25: plastik varil, beyaz vazo ve modern raf yerine)
  e_jug1: [50122, .62, 650], e_jug2: [40798, .7, 500], e_jug3: [16078, .66, 600], e_amph: [32636, .85, 600], e_barrel: [52528, 1.05, 700], e_shelf: [27895, 1.9, 700],
};
