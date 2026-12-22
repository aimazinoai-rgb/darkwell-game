// v25 bölge sahneleri: gerçek modellerle küçük hikâye köşeleri (mezarlık, infaz yeri, kurban sunağı, ejder mezarı…).
// Parça: [model, dx, dy (metre), dönüş°, ölçek, engel yarıçapı (metre, 0 = üstünden geçilir)]
export const SCENES = {
  mezarlik: { r: 7, p: [['e_crypt', 0, -4.6, 0, 1, 2.6], ['e_graves', -4.4, 0, 20, 1, 1.4], ['e_graves', 4.2, .6, 200, 1, 1.4], ['e_cross', -2, 3.4, 95, 1, .4], ['e_stone', 1.8, 3.6, 85, 1, .4], ['e_stone', 5.6, 4, 100, .9, .4], ['e_coffin', .6, 1.4, 35, 1, 0], ['e_cross', -6, 3.6, 80, .8, .4], ['e_skull', 1.6, 2.2, 40, 1, 0]] },
  infaz: { r: 6, p: [['e_gallows', 0, -3, 0, 1, 2.3], ['e_guil', 4.6, .4, -40, 1, 1], ['e_stocks', -4.2, .8, 30, 1, .8], ['e_corpse', 1.6, 2.2, 70, 1, 0], ['e_corpse', 2.6, 3.2, 95, 1, 0], ['e_cage2', -3.8, -3.4, 10, 1, .7], ['e_skull', .2, 1.6, 0, 1, 0], ['e_skull', 3.6, 2, 130, .9, 0]] },
  tapinak: { r: 7, p: [['e_temple', 0, -4, 0, 1.25, 2.2], ['e_cols', -4.6, .4, 0, 1, 1.4], ['e_cols', 4.8, -.6, 180, 1.1, 1.4], ['e_garg', -2.5, 1.4, 20, 1, .7], ['e_garg2', 2.5, 1.4, -20, 1, .7], ['e_win', 5.4, 3.8, 70, 1, .6]] },
  rune: { r: 6, p: [['e_mega', 0, 0, 0, 1, 1.8], ['e_runes', -4.4, -2, 60, 1, 1.3], ['e_runes', 4.4, -2, 120, 1, 1.3], ['e_obel', 0, -4.6, 0, 1.2, .8], ['e_obel', -3.6, 3.4, 30, .9, .7], ['e_beast', 2.6, 2.6, 60, 1, 0]] },
  ejder: { r: 6, p: [['e_dragon', 0, -1.4, 20, 1.5, 1.7], ['e_skel', -3.4, 1.4, 40, 1, 0], ['e_skel', 3, 2.2, 160, 1, 0], ['e_beast', 3.6, -2.4, 70, 1.1, .4], ['e_skull', -1.4, 2.8, 20, 1, 0], ['e_cage2', -4.6, -2.6, 0, 1, .7]] },
  kurban: { r: 6, p: [['e_altar', 0, -1.2, 0, 1.15, 1.2], ['e_demon', 0, -3.8, 0, 1.4, 1.1], ['e_cage', -3.6, -1, 0, 1, .7], ['e_pens', 3.8, -1.2, -60, 1, 1], ['e_corpse', 1.8, 1.4, 20, 1, 0], ['e_totem', -3.4, 2.8, 0, 1, .4], ['e_totem', 3.4, 2.8, 90, 1, .4], ['e_skull', -1, 1, 0, 1, 0]] },
};
/** açık dünya bölgesi → sahneler; zindan teması → [oda sahneleri, tek parçalar (duvar dibi)] */
export const WILD_SC = [['mezarlik', 'infaz'], ['rune', 'kurban'], ['tapinak', 'ejder'], ['mezarlik', 'rune'], ['infaz', 'tapinak'], ['ejder', 'kurban']];
export const DUN_SC = [
  [['infaz', 'kurban'], ['e_guil2', 'e_cage', 'e_pens', 'e_rack', 'e_pillory', 'e_cage2', 'e_stocks']],
  [['mezarlik'], ['e_sarc', 'e_coffin2', 'e_garg', 'e_win2', 'e_spire', 'e_coffin', 'e_garg3']],
  [['kurban', 'infaz'], ['e_demon', 'e_cage', 'e_garg4', 'e_guil2', 'e_altar', 'e_rack']],
  [['rune'], ['e_garg2', 'e_obel', 'e_sarc', 'e_skel']],
  [['rune', 'kurban'], ['e_totem', 'e_beast', 'e_pens', 'e_obel']],
  [['ejder'], ['e_demon', 'e_cage2', 'e_beast', 'e_garg4', 'e_skel']],
];
export const ENV25 = ['graves', 'coffin', 'crypt', 'coffin2', 'slab', 'cross', 'sarc', 'spire', 'stone', 'mega', 'cols', 'win', 'garg', 'garg2', 'garg3', 'garg4', 'totem', 'altar', 'win2', 'obel', 'runes', 'temple', 'arch', 'guil', 'guil2', 'cage', 'cage2', 'gallows', 'corpse', 'pens', 'rack', 'stocks', 'pillory', 'demon', 'beast', 'dragon', 'skel', 'skull', 'jug1', 'jug2', 'jug3', 'amph', 'barrel', 'shelf'].map(k => 'e_' + k);
/** parçayı dünya konumuna döndür: [model, x, y, r, ölçek, engel] (metre; TILE=2 birim, 1 birim = 1 m) */
export const placeScene = (k, x, y, a) => SCENES[k].p.map(([m, dx, dy, r, s, b]) => [m, x + Math.cos(a) * dx - Math.sin(a) * dy, y + Math.sin(a) * dx + Math.cos(a) * dy, r * Math.PI / 180 - a, s, b]);
