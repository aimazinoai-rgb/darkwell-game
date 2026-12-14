// Gerçek 3D model kütüphanesi (KayKit CC0 paketleri): animasyonlu karakterler + zindan/mezarlık objeleri
import * as THREE from 'three';
/** yalnız ışıma alanı olan malzemelere ışıma ver (MeshBasic'e verilirse çizim çöker) */
const canEm = m => !!(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial);
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { LOOK, parseLook, RACE_SKIN, SKILLS, SKCLS } from '../shared/data.js';
import { forgeWeapon } from './forge.js';

const CHARS = ['Barbarian', 'Knight', 'Mage', 'Rogue', 'Rogue_Hooded', 'Skeleton_Mage', 'Skeleton_Minion', 'Skeleton_Rogue', 'Skeleton_Warrior'];
const SKW = ['Skeleton_Axe', 'Skeleton_Blade', 'Skeleton_Crossbow', 'Skeleton_Staff', 'Skeleton_Shield_Small_A'];
const DNG = ['wall', 'wall_corner', 'floor_tile_large', 'floor_tile_large_rocks', 'floor_dirt_large', 'floor_tile_big_grate', 'pillar', 'pillar_decorated', 'column', 'torch_mounted', 'torch_lit', 'barrel_large', 'barrel_small', 'crates_stacked', 'box_stacked', 'keg', 'chest', 'chest_gold', 'table_long_decorated_A', 'banner_red', 'banner_patternA_red', 'banner_triple_red', 'rubble_large', 'sword_shield_broken', 'candle_triple', 'shelves', 'stool', 'coin_stack_large'];
const HB = ['tree_dead_large', 'tree_dead_medium', 'tree_dead_small', 'tree_dead_large_decorated', 'gravestone', 'grave_A', 'grave_B', 'gravemarker_A', 'fence', 'fence_broken', 'fence_pillar', 'lantern_standing', 'post_lantern', 'shrine_candles', 'arch_gate', 'ribcage', 'skull', 'bone_A', 'coffin', 'pillar'];
// karakterlerin üzerindeki aksesuar/silah düğümleri (varsayılan gizli, tanıma göre gösterilir)
const ACC = new Set(['1H_Axe_Offhand', 'Barbarian_Round_Shield', '1H_Axe', '2H_Axe', 'Mug', 'Barbarian_Hat', 'Barbarian_Cape', '1H_Sword_Offhand', 'Badge_Shield', 'Rectangle_Shield', 'Round_Shield', 'Spike_Shield', '1H_Sword', '2H_Sword', 'Knight_Helmet', 'Knight_Cape', 'Spellbook', 'Spellbook_open', '1H_Wand', '2H_Staff', 'Mage_Hat', 'Mage_Cape', 'Knife_Offhand', '1H_Crossbow', '2H_Crossbow', 'Knife', 'Throwable', 'Rogue_Cape']);

export const A = { ok: false, chars: {}, props: {}, weapons: {}, hero: false, propBox: {}, um: {} };
const HERO = {}, HCLIPS = {}; A.H = HERO;
let D_WINGS = {}; export function setWingDefs(W) { D_WINGS = W; }
const sane = n => n.replace(/[\s.\[\]:\/]/g, '');

// Poly Haven (CC0) doğa/eşya modelleri ve Leonhart kale eşyaları (CC0)
export const PH18 = ['Barrel_01', 'Barrel_02', 'barrel_03', 'wooden_military_crate', 'GothicBed_01', 'gothic_statue', 'gothic_coffee_table', 'ornate_medieval_dagger', 'hatchet', 'wooden_axe_02', 'wooden_axe_03', 'wooden_handle_saber', 'wooden_lantern_01', 'wooden_ladder', 'wooden_bowl_01', 'wooden_hammer_01', 'rusted_spade_01', 'drawer_cabinet', 'coast_rocks_05', 'moon_rock_02', 'moon_rock_03', 'moon_rock_05', 'moon_rock_06', 'moon_rock_07', 'namaqualand_stones_01', 'tree_small_02', 'dead_quiver_branch_02', 'searsia_burchellii', 'searsia_lucida', 'island_tree_02']; // v18 Poly Haven (CC0)
export const PH19 = ['WoodenTable_03', 'antique_katana_01', 'book_encyclopedia_set_01', 'brass_diya_lantern', 'brass_pan_01', 'brass_pot_02', 'brass_vase_03', 'brass_vase_04', 'cannon_01', 'cheiridopsis_succulent', 'chess_set', 'coastal_cliff_04', 'didelta_spinosa', 'fir_sapling', 'fir_sapling_medium', 'fir_tree_01', 'flower_empodium', 'flower_gazania', 'flower_heliophila', 'flower_ursinia', 'food_apple_01', 'food_pomegranate_01', 'grass_bermuda_01', 'jacaranda_tree', 'ladder_sectioned_01', 'lambis_shell', 'large_castle_door', 'large_iron_gate', 'leipoldtia_schultzei', 'magnifying_glass_01', 'modular_fort_01', 'ornate_mirror_01', 'othonna_cerarioides', 'painted_wooden_stool', 'periwinkle_plant', 'pine_sapling_medium', 'pine_tree_01', 'small_wooden_table_01', 'street_rat', 'vintage_grandfather_clock_01', 'vintage_wooden_drawer_01', 'watering_can_metal_01', 'weed_plant_02', 'wooden_cutting_board', 'wooden_table_02']; // v19 Poly Haven modelleri (CC0) — tembel yüklenir (ensurePH)
export const PH19_WILD = ['fir_tree_01', 'pine_tree_01', 'jacaranda_tree', 'fir_sapling', 'grass_bermuda_01', 'weed_plant_02', 'flower_heliophila', 'flower_empodium', 'periwinkle_plant', 'flower_gazania', 'flower_ursinia', 'didelta_spinosa', 'othonna_cerarioides', 'leipoldtia_schultzei', 'cheiridopsis_succulent', 'coastal_cliff_04'];
export const PH = [...PH18, 'boulder_01', 'namaqualand_boulder_02', 'namaqualand_boulder_03', 'namaqualand_boulder_05', 'namaqualand_cliff_01', 'namaqualand_cliff_02', 'coastal_cliff_02', 'rock_face_01', 'rock_face_02', 'rock_07', 'rock_09', 'stone_01', 'dead_tree_trunk', 'dead_tree_trunk_02', 'tree_stump_01', 'quiver_tree_01', 'quiver_tree_02', 'root_cluster_02', 'dry_branches_medium_01', 'shrub_02', 'shrub_04', 'wild_rooibos_bush', 'nettle_plant', 'treasure_chest', 'stone_fire_pit', 'Lantern_01', 'wooden_crate_01', 'wooden_crate_02', 'wooden_bucket_01', 'wicker_basket_01', 'wooden_stool_01', 'ceramic_vase_01', 'ceramic_vase_03', 'antique_ceramic_vase_01', 'brass_candleholders', 'brass_goblets', 'brass_pot_01', 'planter_pot_clay', 'jug_01', 'island_tree_01', 'island_tree_03', 'pine_sapling_small', 'grass_medium_01', 'wooden_candlestick', 'vintage_oil_lamp', 'wooden_barrels_01', 'wooden_bucket_02', 'wicker_basket_02', 'GothicCabinet_01', 'GothicCommode_01', 'wooden_bookshelf_worn', 'Shelf_01', 'WoodenTable_01', 'WoodenTable_02', 'round_wooden_table_01', 'wooden_stool_02', 'folding_wooden_stool', 'painted_wooden_bench', 'bull_head', 'horse_head', 'lion_head', 'marble_bust_01', 'horse_statue_01', 'kite_shield', 'ornate_medieval_mace', 'ornate_war_hammer', 'antique_estoc', 'wooden_axe', 'brass_vase_01', 'brass_vase_02', 'metal_jug', 'wine_bottles_01', 'rock_moss_set_01', 'rock_moss_set_02', 'tree_stump_02', 'root_cluster_01', 'moss_01', 'fern_02', 'coast_rocks_01', 'namaqualand_boulder_04', 'namaqualand_boulder_06', 'namaqualand_rocks_01', 'dead_quiver_trunk', 'dead_quiver_branch_01', 'shrub_01', 'shrub_03', 'single_root', 'pine_roots', 'grass_medium_02', 'celandine_01', 'dandelion_01', 'wine_barrel_01'];
const PH_VL = ['moon_rock_05', 'moon_rock_03', 'single_root', 'didelta_spinosa', 'celandine_01', 'searsia_burchellii', 'dead_quiver_branch_02', /* v22: v19 serpme modelleri (üçgen bütçesi) */ 'boulder_01', 'coastal_cliff_02', 'dead_tree_trunk', 'dead_tree_trunk_02', 'dry_branches_medium_01', 'namaqualand_boulder_02', 'namaqualand_boulder_03', 'namaqualand_boulder_05', 'namaqualand_cliff_01', 'namaqualand_cliff_02', 'nettle_plant', 'quiver_tree_01', 'quiver_tree_02', 'rock_07', 'rock_09', 'rock_face_01', 'rock_face_02', 'root_cluster_02', 'shrub_02', 'shrub_04', 'stone_01', 'tree_stump_01', 'wild_rooibos_bush'];
export const CASTLE = ['pottery_updraft_kiln', 'dairy_lever_cheese_press', 'laundry_wash_tub', 'courtyard_post_dovecote', 'pantry_rotary_quern', 'spinning_great_wheel', 'apiary_straw_skep', 'bakery_kneading_trough'];
let KTX = null;
export function initLoaders(R) { if (KTX || !R) return; KTX = new KTX2Loader().setTranscoderPath('basis/'); try { KTX.detectSupport(R); } catch (e) { KTX = null; } }
const TEXC = {};
/** Poly Haven PBR doku seti (diff/nor/rough, KTX2). Döndürür: Promise<{map, normalMap, roughnessMap}> */
const TEXU = {}; let TEXG = 0;
/** v18 bellek: her bölge girişinde çağrılır; son iki bölgede kullanılmayan doku setlerini GPU'dan atar (48 yeni setle bellek birikmesin) */
export function texEvict() { TEXG++; for (const id in TEXC) if ((TEXU[id] ?? -9) < TEXG - 2) { const p = TEXC[id]; delete TEXC[id]; p.then(t => { if (t) for (const k in t) t[k] && t[k].dispose && t[k].dispose(); }); } }
export function pbrSet(id, rep = 1) {
  if (!KTX) return Promise.resolve(null); TEXU[id] = TEXG;
  return TEXC[id] ||= Promise.all(['diff', 'nor', 'rough'].map(k => (A.hd ? KTX.loadAsync(`assets/tex2k/${id}_${k}.ktx2`).catch(() => KTX.loadAsync(`assets/tex/${id}_${k}.ktx2`)) : KTX.loadAsync(`assets/tex/${id}_${k}.ktx2`)) /* 2K yoksa 1K'ya düş: normal/pürüz eksik kalmasın */.then(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = A.hd ? 8 : 4; if (k !== 'diff') t.colorSpace = THREE.NoColorSpace; return t; }).catch(() => null)))
    .then(([map, normalMap, roughnessMap]) => map ? { map, normalMap, roughnessMap } : null);
}
export async function loadAssets(onProg, R, hd, lean) {
  if (A.ok || A.loading) return A.loading;
  initLoaders(R); A.hd = !!hd; // Ultra: 2K dokular, HD kahraman, sadeleştirilmemiş eşyalar
  const HD = A.hd ? '_hd' : '', PHD = A.hd && !lean ? '_hd' : ''; // telefon: eşya/kale modelleri 1K (bellek ~1 GB → ~0,3 GB); zemin 2K ve kahraman HD kalır
  const L = new GLTFLoader(), jobs = []; L.setMeshoptDecoder(MeshoptDecoder); if (KTX) L.setKTX2Loader(KTX); LZL = L; LZD = PHD;
  for (const n of PH) jobs.push(['p', 'ph_' + n, `assets/ph${PHD}/${n}.glb`]);
  if (A.hd && !lean) for (const n of PH) jobs.push(['p', 'phlo_' + n, `assets/ph/${n}.glb`]); // telefonda yok: HD model gölgeyi de çizer (bellek)
  for (const n of PH_VL) jobs.push(['p', 'phvl_' + n, `assets/ph_lo/${n}.glb`]); // çok kopyalı dağıtım için sadeleştirilmiş (%20 üçgen) sürüm // Ultra: gölge için hafif kopya (gölge geçişi 3-4 kat ucuz)
  for (const n of CASTLE) jobs.push(['p', 'cs_' + n, `assets/castle${PHD}/${n}.glb`]);
  for (const n of UM_FILES) jobs.push(['u', n, `assets/mon/${n}.glb`]);
  for (const c of CHARS) jobs.push(['c', c, `assets/chars/${c}.glb`]);
  for (const w of SKW) jobs.push(['w', w, `assets/chars/${w}.gltf`]);
  for (const d of DNG) jobs.push(['p', d, `assets/dng/${d}.glb`]);
  for (const h of HB) jobs.push(['p', 'hb_' + h, `assets/hb/${h}.gltf`]);
  const HV = A.lowq && !hd ? '_lo' : HD; /* zayıf cihaz: %47 üçgenli sade kahraman (kasabada 16 insan 1M üçgen ediyordu) */
  jobs.push(['h', 'm', `assets/hero/m${HV}.glb`], ['h', 'f', `assets/hero/f${HV}.glb`]);
  const clipsP = fetch('assets/hero/anims.json').then(r => r.json()).then(a => { for (const c of a) { const cl = THREE.AnimationClip.parse(c); cl.tracks = cl.tracks.filter(t => !t.name.endsWith('.scale')); HCLIPS[c.name] = cl; } } /* ölçek izleri yok: ırk kemik ölçekleri (ork omuz, elf ince) animasyonda kalsın */).catch(e => console.warn('anim', e));
  let done = 0;
  // v18 bellek: ~300 model aynı anda yükleniyordu (günlük 12: telefon yükleme sırasında DÜŞÜK BELLEK) → en çok 6 eşzamanlı
  const pool = (arr, n, fn) => { let i = 0; const w = async () => { while (i < arr.length) { const j = arr[i++]; await fn(j); } }; return Promise.all(Array.from({ length: n }, w)); };
  A.loading = pool(jobs, 6, async ([t, key, url]) => {
    try {
      const g = await L.loadAsync(url);
      g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = 4; } });
      if (t === 'h') { // giysi/saç ayrı sahnelerde ve ayrı iskelette: hepsini ana iskelete bağla
        const main = g.scenes[0], bn = {}; main.traverse(o => { if (o.isBone) bn[o.name] = o; }); let arm = null; main.traverse(o => { if (!arm && o.isSkinnedMesh) arm = o.parent; });
        for (const sc of g.scenes.slice(1)) { const ms = []; sc.traverse(o => { if (o.isSkinnedMesh) ms.push(o); });
          for (const m of ms) { const sk = new THREE.Skeleton(m.skeleton.bones.map(b => bn[b.name] || bn[b.name.replace(/_\d+$/, "")] || b), m.skeleton.boneInverses); const top = m.parent && m.parent.isGroup && m.parent !== sc && !m.parent.isBone && m.parent.name !== 'Armature' ? m.parent : m;
            arm.add(top); m.bind(sk, m.bindMatrix); } }
        g.scene = main; g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        g.scene.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(g.scene); HERO[key] = { scene: g.scene, h: box.max.y - box.min.y }; }
      else if (t === 'u') { const clips = {}; for (const c of g.animations) { c.name = c.name.replace(/^.*\|/, ''); clips[c.name] = c; }
        g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; } }); let box = new THREE.Box3(); g.scene.updateMatrixWorld(true);
        g.scene.traverse(o => { if (o.isSkinnedMesh) { o.computeBoundingBox(); box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld)); } else if (o.isMesh) box.union(new THREE.Box3().setFromObject(o)); });
        A.um[key] = { scene: g.scene, clips, h: Math.max(.3, box.max.y - box.min.y), minY: box.min.y }; }
      else if (t === 'c') {
        const box = new THREE.Box3(); g.scene.updateMatrixWorld(true);
        g.scene.traverse(o => { if (o.isMesh && !ACC.has(accName(o))) { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); box.union(b); } });
        const clips = {}; for (const c of g.animations) clips[c.name] = c;
        A.chars[key] = { scene: g.scene, clips, h: Math.max(.5, box.max.y - box.min.y) };
      } else if (t === 'w') A.weapons[key] = g.scene;
      else { g.scene.updateMatrixWorld(true); A.props[key] = g.scene; const bb = new THREE.Box3().setFromObject(g.scene); A.propBox[key] = bb; }
    } catch (e) { console.warn('model yüklenemedi', url, e); }
    done++; onProg && onProg(done / jobs.length);
  }).then(() => clipsP).then(() => { A.hero = !!(HERO.m && HCLIPS.Idle_Loop); A.ok = Object.keys(A.chars).length >= 5; return A.ok; });
  return A.loading;
}
// v19 tembel model yükleme: yeni Poly Haven modelleri açılışta değil, yalnız gerektiği bölgeye girerken yüklenir; o bölgede gerekmeyenler bellekten atılır
// (telefon belleği: açılışta topluca yüklemek ~90 MB ek ekran belleği demekti)
let LZL = null, LZD = ''; const LZ = {};
export function ensurePH(names) { if (!LZL) return Promise.resolve(); const need = new Set(names.filter(n => PH19.includes(n)));
  for (const n of PH19) if (!need.has(n) && A.props['ph_' + n]) { A.props['ph_' + n].traverse(o => { if (o.isMesh) { o.geometry.dispose(); for (const m of [].concat(o.material)) { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); } } }); delete A.props['ph_' + n]; delete A.propBox['ph_' + n]; delete LZ[n]; }
  return Promise.all([...need].map(n => LZ[n] ||= LZL.loadAsync(`assets/ph${LZD}/${n}.glb`).then(g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = 4; } }); g.scene.updateMatrixWorld(true); A.props['ph_' + n] = g.scene; A.propBox['ph_' + n] = new THREE.Box3().setFromObject(g.scene); }).catch(e => console.warn('model yüklenemedi', n, e)))); }
function accName(o) { let n = o; for (let i = 0; i < 3 && n; i++, n = n.parent) if (ACC.has(n.name)) return n.name; return ''; }

// ---------- karakter tanımları ----------
const CLASS_DEF = {
  barb: { model: 'Barbarian', show: ['Barbarian_Cape'], idle: '2H_Melee_Idle' },
  sorc: { model: 'Mage', show: ['Mage_Cape'] },
  alch: { model: 'Mage', show: ['Mage_Cape'] },
  hunter: { model: 'Rogue_Hooded', show: ['Rogue_Cape'] },
  plague: { model: 'Knight', show: ['Knight_Cape'] },
};
const MON_DEF = {
  hound: { um: 'zad_wolf', h: .85, tint: 0x6a605a, eyes: 0xff5010 },
  zombie: { model: 'Skeleton_Minion', tint: 0x8fae6a, walk: 'Walking_D_Skeletons', atk: 'Unarmed_Melee_Attack_Punch_A' },
  ghoul: { model: 'Skeleton_Minion', tint: 0xc08a70, atk: 'Unarmed_Melee_Attack_Punch_B' },
  skeleton: { um: 'pbr_skeleton' },
  skelarcher: { um: 'pbr_skeleton', tint: 0xcfc0a0 },
  bonepriest: { um: 'pbr_lich' },
  cultist: { model: 'Rogue_Hooded', tint: 0xb04848, show: ['Knife', 'Rogue_Cape'], atk: 'Spellcast_Shoot' },
  demon: { model: 'Barbarian', tint: 0xd88070, show: ['2H_Axe', 'Barbarian_Hat'], atk: '2H_Melee_Attack_Chop', idle: '2H_Melee_Idle' },
  butcher: { model: 'Barbarian', tint: 0xd88a80, show: ['2H_Axe', 'Barbarian_Hat', 'Barbarian_Cape'], atk: '2H_Melee_Attack_Slice', idle: '2H_Melee_Idle' },
  bonequeen: { um: 'pbr_lich', tint: 0xd8e4ff },
  ashking: { model: 'Knight', tint: 0x2a0a06, show: ['2H_Sword', 'Knight_Helmet', 'Knight_Cape'], atk: '2H_Melee_Attack_Slice', idle: '2H_Melee_Idle' },
  azgarath: { um: 'big_demon', atk: 'Weapon', tint: 0xff7a60, eyes: 0xffaa20 }, // v20: öfke iblisi (Moragh ile aynı şövalye değil)
  orc: { um: 'big_orc', atk: 'Weapon' }, orcskull: { um: 'big_orc_skull', atk: 'Weapon' }, ninja: { um: 'big_ninja', atk: 'Weapon' }, tribal: { um: 'big_tribal', atk: 'Wave' },
  dino: { um: 'unv_marauder', h: 1.2 }, monkroose: { um: 'unv_tyrant', h: 1.7, tint: 0xc0a080 }, yeti: { um: 'zad_polarbear', h: 1.1, tint: 0xe0ecff }, bluedemon: { um: 'big_bluedemon', atk: 'Weapon' },
  ghost: { um: 'pbr_skeleton', wraith: 0x5080c0, tint: 0x8090b0 }, ghostskull: { um: 'pbr_lich', wraith: 0x40c0a0, tint: 0x70a090 }, dragonling: { um: 'unv_dragoon', h: 1.1, tint: 0xffa070, eyes: 0xff6010 }, golem: { um: 'flying_goleling_evolved' },
  squidle: { um: 'pbr_skeleton', wraith: 0x9040c0, tint: 0x9070a0 }, bee: { um: 'unv_mantis', h: .8, tint: 0xb8e090 }, spikyblob: { um: 'unv_dretch', h: .8 }, blobwizard: { um: 'pbr_lich', tint: 0x80a060 }, whirl: { um: 'pbr_skeleton', wraith: 0xc0c0d0, tint: 0xa0a0b0 },
  imp: { um: 'flying_demon' }, frostking: { um: 'big_yeti', tint: 0xb8d8ff }, mushking: { um: 'big_mushroomking', atk: 'Weapon' }, ashdragon: { um: 'unv_dragoon', h: 1.5, tint: 0x9a5030, eyes: 0xff4010 } /* v20: yavrularıyla aynı ejder soyu */,
  raidboss: { um: 'unv_tyrant', h: 1.5, tint: 0x8a3050, eyes: 0xff2060 },
  warlord: { model: 'Skeleton_Warrior', tint: 0x9a9a9a, weapon: 'Skeleton_Axe', shield: 'Skeleton_Shield_Small_A', atk: '1H_Melee_Attack_Chop' },
};
const NPC_DEF = {
  npc_vendor: { model: 'Rogue', show: ['Rogue_Cape'] }, npc_smith: { model: 'Barbarian', show: ['Mug'], scale: [1.15, .92, 1.15] },
  npc_gamble: { model: 'Rogue_Hooded', show: ['Throwable'], tint: 0xb090d0 }, npc_healer: { model: 'Mage', show: ['Spellbook_open', 'Mage_Hat'], tint: 0xf0f0ff },
};
const UM_FILES = ['pbr_skeleton', 'pbr_lich', 'pbr_wolf', 'big_bluedemon', 'big_demon', 'big_dino', 'big_monkroose', 'big_mushroomking', 'big_ninja', 'big_orc', 'big_orc_skull', 'big_tribal', 'big_yeti', 'blob_greenspikyblob', 'blob_wizard', 'flying_armabee_evolved', 'flying_demon', 'flying_dragon', 'flying_dragon_evolved', 'flying_ghost', 'flying_ghost_skull', 'flying_goleling', 'flying_goleling_evolved', 'flying_hywirl', 'flying_squidle', 'zad_wolf', 'zad_polarbear', 'unv_dretch', 'unv_mantis', 'unv_marauder', 'unv_dragoon', 'unv_tyrant'];
const UM_AN = { unv: { idle: 'Idle', walk: 'Walk', run: 'Run', death: 'Death', hit: ['Hit', 'Hit'], atk: 'Attack', stun: 'Hit', sk: null }, zad: { idle: 'Idle', walk: 'Walk', run: 'Run', death: 'Death', hit: [], atk: 'Attack', stun: 'Idle', sk: null }, pbr: { idle: 'Idle', walk: 'Walk', run: 'Run', death: 'Death', hit: [], atk: 'Attack', stun: 'Idle', sk: null }, big: { idle: 'Idle', walk: 'Walk', run: 'Run', death: 'Death', hit: ['HitReact', 'HitReact'], atk: 'Punch', stun: 'HitReact', sk: null },
  flying: { idle: 'Flying_Idle', walk: 'Flying_Idle', run: 'Fast_Flying', death: 'Death', hit: ['HitReact', 'HitReact'], atk: 'Headbutt', stun: 'HitReact', sk: null },
  blob: { idle: 'Idle', walk: 'Walk', run: 'Walk', death: 'Death', hit: ['HitRecieve', 'HitRecieve'], atk: 'Bite_Front', stun: 'HitRecieve', sk: null } };
export const hasGltfMonster = type => { const d = MON_DEF[type]; return A.ok && !!d && (d.um ? !!A.um[d.um] : !!A.chars[d.model]); };
function umBuild(def, height) {
  const src = A.um[def.um]; if (!src) return null; const fam = def.um.split('_')[0], N = UM_AN[fam] || UM_AN.big;
  const root = SkeletonUtils.clone(src.scene), mats = [], tint = def.tint ? new THREE.Color(def.tint) : null;
  root.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; o.castShadow = true; o.material = o.material.clone(); if (fam !== 'pbr' && fam !== 'zad' && fam !== 'unv') { const c = o.material.color, l = (c.r + c.g + c.b) / 3; c.lerp(new THREE.Color(l, l, l), .45).multiplyScalar(.62); } if (tint) o.material.color.multiply(tint); if (def.eyes && canEm(o.material)) { o.material.emissive = new THREE.Color(def.eyes); o.material.emissiveMap = o.material.map; o.material.emissiveIntensity = .22; } /* v14 bozulma ışıltısı: dokunun açık yerleri kor gibi yanar */ if (def.wraith) { const m = o.material; m.transparent = true; m.opacity = .62; m.depthWrite = false; if (canEm(m)) m.emissive = new THREE.Color(def.wraith); m.emissiveIntensity = .9; } o.material.roughness = .85; o.material.roughness = Math.max(.55, o.material.roughness ?? .8); mats.push(o.material); });
  const wrap = new THREE.Group(), s = height / src.h; root.scale.setScalar(s); root.position.y = -src.minY * s + (fam === 'flying' ? .45 : 0) + (def.wraith ? .35 : 0); wrap.add(root);
  const mixer = new THREE.AnimationMixer(root), d = { idle: N.idle, walk: N.walk, atk: def.atk && src.clips[def.atk] ? def.atk : N.atk };
  wrap.userData = { gltf: true, um: true, root, mixer, clips: src.clips, def: d, an: N, mats, emis: mats.map(m => [m.emissive.getHex(), m.emissiveIntensity]), cur: null, curName: '', one: null };
  playLoop(wrap, N.idle); return wrap;
}

function build(def, height, extra = {}) {
  const src = A.chars[def.model]; if (!src) return null;
  const root = SkeletonUtils.clone(src.scene), show = new Set(def.show || []), mats = [];
  const tint = def.tint ? new THREE.Color(def.tint) : null;
  root.traverse(o => {
    if (!o.isMesh) return; const an = accName(o);
    if (an && !show.has(an)) { o.visible = false; return; }
    o.frustumCulled = false; o.castShadow = true;
    o.material = o.material.clone(); if (tint) o.material.color.multiply(tint);
    if (extra.headTint && /Head/.test(o.name + (o.parent ? o.parent.name : ''))) o.material.color.multiply(new THREE.Color(extra.headTint));
    if (extra.glow && an && (def.wpn || []).includes(an)) { o.material.emissive = canEm(o.material) && new THREE.Color(extra.glow); o.material.emissiveIntensity = .45; }
    mats.push(o.material);
  });
  const hand = n => { let b = null; root.traverse(o => { if (!b && sane(o.name) === n) b = o; }); return b; };
  const attach = (w, bone) => { const src = A.weapons[w], h = hand(bone); if (!src || !h) return; const c = src.clone(true); c.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); if (tint) o.material.color.multiply(tint); mats.push(o.material); o.castShadow = true; } }); h.add(c); };
  if (def.weapon) attach(def.weapon, 'handslotr'); if (def.shield) attach(def.shield, 'handslotl');
  const wrap = new THREE.Group(), s = height / src.h; root.scale.setScalar(s);
  if (def.scale) root.scale.multiply(new THREE.Vector3(...def.scale));
  if (extra.scale) root.scale.multiply(new THREE.Vector3(...extra.scale));
  wrap.add(root);
  const mixer = new THREE.AnimationMixer(root);
  wrap.userData = { gltf: true, root, mixer, clips: src.clips, def, mats, emis: mats.map(m => [m.emissive.getHex(), m.emissiveIntensity]), cur: null, curName: '', one: null };
  playLoop(wrap, def.idle || 'Idle');
  return wrap;
}
export function gltfPlayer(cls, race, R, lookStr) {
  if (A.hero) { const L = parseLook(lookStr), w = heroBuild(L.g ? 'f' : 'm', { cls, scale: R.scale, race }); if (w) { applyLook(w, L); return w; } }
  const w = build(CLASS_DEF[cls], 1.95, { scale: R.scale, headTint: race === 'orc' ? 0x88b070 : race === 'dwarf' ? 0xe0b090 : null }); if (!w) return null;
  const u = w.userData; u.cls = cls; u.baseScale = w.userData.root.scale.clone(); u.baseCol = new Map();
  w.userData.root.traverse(o => { if (o.isMesh) u.baseCol.set(o, o.material.color.clone()); });
  applyLook(w, parseLook(lookStr)); return w;
}
// ---------- giyilen eşyaya göre görünüm ----------
const ACC_SRC = { '1H_Axe': 'Barbarian', '2H_Axe': 'Barbarian', 'Barbarian_Hat': 'Barbarian', '1H_Sword': 'Knight', '2H_Sword': 'Knight', 'Knight_Helmet': 'Knight', 'Spike_Shield': 'Knight', '2H_Staff': 'Mage', 'Mage_Hat': 'Mage', '2H_Crossbow': 'Rogue', 'Knife': 'Rogue', 'Skeleton_Rogue_Hood': 'Skeleton_Rogue' };
export const WEAPON_VIS = { 'Kılıç': '1H_Sword', 'Savaş Baltası': '2H_Axe', 'Asa': '2H_Staff', 'Yay': '2H_Crossbow', 'Topuz': '1H_Axe', 'Hançer': 'Knife', 'Tırpan': '2H_Sword' };
export const HELM_VIS = { 'Miğfer': 'Knight_Helmet', 'Başlık': 'Mage_Hat', 'Kemik Taç': 'Barbarian_Hat', 'Kukuleta': 'Skeleton_Rogue_Hood' };
export const PART_VIS = { chest: { 'Zırh': ['Knight', 'Body'], 'Cübbe': ['Mage', 'Body'], 'Zincir Zırh': ['Barbarian', 'Body'], 'Plaka Zırh': ['Knight', 'Body'] }, gloves: { 'Eldiven': ['Rogue', 'ArmLeft'], 'Pençe': ['Barbarian', 'ArmLeft'], 'Demir Eldiven': ['Knight', 'ArmLeft'] }, boots: { 'Çizme': ['Rogue', 'LegLeft'], 'Sandalet': ['Mage', 'LegLeft'], 'Demir Çizme': ['Knight', 'LegLeft'] } };
export const RAR_COL = [0xcfcfcf, 0x4f78ff, 0xffd23a, 0xff7a10, 0xe0b878];
export function srcNode(name) { const m = A.chars[ACC_SRC[name]]; if (!m) return null; let n = null; m.scene.traverse(o => { if (!n && o.name === name) n = o; }); return n; }
function glowMats(obj, rar, up) {
  obj.traverse(o => { if (!o.isMesh) return; o.material = o.material.clone(); o.castShadow = true; o.frustumCulled = false; o.material.metalness = Math.max(o.material.metalness || 0, .55); o.material.roughness = Math.min(o.material.roughness ?? 1, .42);
    if (rar >= 1) { o.material.emissive = canEm(o.material) && new THREE.Color(RAR_COL[rar]); o.material.emissiveIntensity = (rar >= 3 ? .18 : .05) + up * .02; } });
}
// ---------- gerçekçi kahraman (Quaternius CC0) ----------
const H_AN = { idle: 'Idle_Loop', walk: 'Walk_Loop', run: 'Jog_Fwd_Loop', death: 'Death01', hit: ['Hit_Chest', 'Hit_Head'], atk: 'Sword_Attack', stun: 'Hit_Head',
  sk: { cleave: 'Sword_Attack', leap: 'Jump_Start', whirl: 'Sword_Attack', warcry: 'Spell_Simple_Enter', quake: 'Sword_Attack', firebolt: 'Spell_Simple_Shoot', fireball: 'Spell_Simple_Shoot', frostnova: 'Spell_Simple_Enter', teleport: 'Roll', meteor: 'Spell_Simple_Shoot',
    arrow: 'Pistol_Shoot', multishot: 'Pistol_Shoot', vault: 'Roll', trap: 'PickUp_Table', rain: 'Spell_Simple_Shoot', rotblade: 'Sword_Attack', cloud: 'Spell_Simple_Shoot', shieldbash: 'Punch_Cross', shroud: 'Spell_Simple_Enter', pestilence: 'Sword_Attack' } };
const KK_AN = { idle: 'Idle', walk: 'Walking_A', run: 'Running_A', death: 'Death_A', hit: ['Hit_A', 'Hit_B'], atk: '1H_Melee_Attack_Chop', stun: 'Hit_B', sk: null };
const H_IDLE = { barb: 'Sword_Idle', plague: 'Sword_Idle', crusader: 'Sword_Idle', bloodknight: 'Sword_Idle', tempest: 'Sword_Idle' };
const hpart = n => n.replace(/^(Male|Female)_/, '').replace('Pauldrons', 'Pauldron').replace('Feet_Boots', 'Feet').replace(/^Super[hH]ero_(Male|Female)$/, 'Skin');
export const HAND_FIX = { r: [0, 0, 0], l: [0, 0, 0] }, HAND_POS = { r: [0, 0, 0], l: [0, 0, 0] };
const W_LEN = { '1H_Sword': .95, '2H_Sword': 1.35, '2H_Axe': .95, '1H_Axe': .75, '2H_Staff': 1.7, '2H_Crossbow': .8, Knife: .38, Spike_Shield: .62 };
A.HF = HAND_FIX; A.HP = HAND_POS;
function heroBuild(g, o = {}) {
  const src = HERO[g] || HERO.m; if (!src) return null;
  const root = SkeletonUtils.clone(src.scene), parts = {}, mats = [], bones = {};
  root.traverse(n => { if (n.isBone) bones[n.name] = n; const k = hpart(n.name); if (/^(Peasant|Ranger|Hair|Eyes|Eyebrows|Skin)/.test(k) && !parts[k]) parts[k] = n;
    if (n.isMesh) { n.frustumCulled = false; n.castShadow = true; n.receiveShadow = false; n.material = n.material.clone(); mats.push(n.material); } });
  const wrap = new THREE.Group(), s = 1.95 / src.h; root.scale.setScalar(s); if (o.scale) root.scale.multiply(new THREE.Vector3(...o.scale)); wrap.add(root);
  const mixer = new THREE.AnimationMixer(root), def = { idle: H_IDLE[o.cls] || 'Idle_Loop', atk: 'Sword_Attack' };
  wrap.userData = { gltf: true, hero: true, g, root, parts, bones, mixer, clips: HCLIPS, def, an: H_AN, mats, emis: mats.map(m => [m.emissive.getHex(), m.emissiveIntensity]), cur: null, curName: '', one: null, cls: o.cls, race: o.race, baseScale: root.scale.clone() };
  wrap.userData.baseCol = new Map(); root.traverse(n => { if (n.isMesh) wrap.userData.baseCol.set(n, n.material.color.clone()); });
  playLoop(wrap, def.idle);
  return wrap;
}
const HAIR = { m: [['Hair_SimpleParted'], ['Hair_Buzzed'], ['Hair_SimpleParted', 'Hair_Beard'], ['Hair_Beard']], f: [['Hair_Long'], ['Hair_Buns'], ['Hair_BuzzedFemale'], ['Hair_Long']] };
// ---------- MU tarzı kanatlar (prosedürel: tüy / zar / peri), yoldaşlar ve +seviye parıltısı ----------
const WTEX = {};
function featherTex() { if (WTEX.f) return WTEX.f; const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#ddd'); g.fillStyle = gr; g.beginPath(); g.moveTo(32, 2); g.quadraticCurveTo(62, 60, 54, 200); g.quadraticCurveTo(40, 254, 32, 254); g.quadraticCurveTo(24, 254, 10, 200); g.quadraticCurveTo(2, 60, 32, 2); g.fill();
  g.strokeStyle = 'rgba(120,120,120,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 6); g.lineTo(32, 252); g.stroke(); g.lineWidth = 1; g.strokeStyle = 'rgba(0,0,0,.12)'; for (let y = 20; y < 240; y += 6) { g.beginPath(); g.moveTo(32, y); g.lineTo(6, y + 14); g.moveTo(32, y); g.lineTo(58, y + 14); g.stroke(); }
  return WTEX.f = new THREE.CanvasTexture(c); }
function membraneGeo(span, h) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(span * .35, h * .55); sh.lineTo(span, h * .4); sh.quadraticCurveTo(span * .85, h * .05, span * .78, -h * .25); sh.quadraticCurveTo(span * .62, -h * .05, span * .55, -h * .45); sh.quadraticCurveTo(span * .4, -h * .2, span * .3, -h * .55); sh.quadraticCurveTo(span * .15, -h * .25, 0, -h * .3); sh.lineTo(0, 0); return new THREE.ShapeGeometry(sh, 10); }
function buildWingSide(W, tier, up, side) {
  const g = new THREE.Group(), span = [0, .95, 1.25, 1.55][tier], glowI = .15 + tier * .12 + (up || 0) * .03, dir = side;
  if (W.type === 'feather') { const mat = new THREE.MeshStandardMaterial({ map: featherTex(), color: W.c, emissive: W.glow, emissiveIntensity: glowI, alphaTest: .45, side: THREE.DoubleSide, roughness: .6 });
    const rows = [[11, 1, .0], [9, .72, .14], [7, .48, .26]];
    for (const [n, len, off] of rows) for (let i = 0; i < n; i++) { const t = i / (n - 1), q = new THREE.Mesh(new THREE.PlaneGeometry(.14 * (1 + tier * .1), span * len * (.55 + .45 * Math.sin(t * Math.PI * .9 + .2))), mat);
      q.geometry.translate(0, -q.geometry.parameters.height / 2, 0); const a = -.25 - t * 1.75; q.position.set(dir * (span * .52 * Math.sin(t * 1.5) + off * .2), span * .32 * Math.cos(t * 1.4) - off * .1, -.02 - off * .05); q.rotation.z = dir * a; q.rotation.y = dir * .15; g.add(q); } }
  else if (W.type === 'membrane') { const geo = membraneGeo(span, span * .85); if (dir < 0) { geo.scale(-1, 1, 1); }
    const mem = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: W.c, emissive: W.glow, emissiveIntensity: glowI * .6, side: THREE.DoubleSide, transparent: true, opacity: .92, roughness: .7 })); g.add(mem);
    const bm = new THREE.MeshStandardMaterial({ color: 0x1a1210, emissive: W.glow, emissiveIntensity: glowI * 1.4, roughness: .4 });
    for (const [x, y] of [[.35, .55], [1, .4], [.78, -.25], [.55, -.45], [.3, -.55]]) { const L = Math.hypot(x * span, y * span * .85), b = new THREE.Mesh(new THREE.CylinderGeometry(.018, .03, L, 5), bm); b.geometry.translate(0, L / 2, 0); b.rotation.z = -Math.atan2(x * span * dir, y * span * .85); g.add(b); } }
  else { const mat = new THREE.MeshBasicMaterial({ color: W.glow, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    for (const [sx, sy, ry, rz] of [[span * .55, span * .42, span * .32, .5], [span * .4, span * .26, -span * .25, -.4]]) { const e = new THREE.Mesh(new THREE.CircleGeometry(1, 24), mat); e.scale.set(sx, sy, 1); e.position.set(dir * sx * .85, ry, 0); e.rotation.z = dir * rz; g.add(e); const r = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); r.scale.copy(e.scale); r.position.copy(e.position); r.rotation.copy(e.rotation); g.add(r); } }
  return g;
}
function buildWings(name, up) { const W = D_WINGS[name]; if (!W) return null; const root = new THREE.Group(); const L = buildWingSide(W, W.tier, up, -1), R = buildWingSide(W, W.tier, up, 1); L.position.x = -.08; R.position.x = .08; root.add(L, R); root.userData.flap = [L, R]; root.userData.tier = W.tier;
  if (W.tier >= 2) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: W.glow, transparent: true, opacity: .14, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(1.2 + W.tier * .3); sp.position.set(0, .1, -.25); root.add(sp); root.userData.halo = sp; }
  root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.frustumCulled = false; } }); return root; }
let _glowTex = null; export function glowTex() { if (_glowTex) return _glowTex; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return _glowTex = new THREE.CanvasTexture(c); }
function buildPet(name) {
  const g = new THREE.Group();
  if (/Melek/.test(name)) { const orb = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 10), new THREE.MeshBasicMaterial({ color: 0xb8ac90 })); g.add(orb); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffe8a0, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .3, transparent: true })); sp.scale.setScalar(.6); g.add(sp);
    const w = buildWings('Melek Kanatları', 0); w.scale.setScalar(.28); w.position.z = -.05; g.add(w); g.userData.flap = w.userData.flap; }
  else { const src = A.um.flying_demon; if (src) { const m = SkeletonUtils.clone(src.scene); m.scale.setScalar(.45 / src.h); m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.multiplyScalar(.6); o.material.emissive = canEm(o.material) && new THREE.Color(0x601000); o.material.emissiveIntensity = .5; o.frustumCulled = false; } }); g.add(m);
      if (src.clips.Flying_Idle) { const mx = new THREE.AnimationMixer(m); mx.clipAction(src.clips.Flying_Idle).play(); g.userData.mixer = mx; } }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xff3010, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .5, transparent: true })); sp.scale.setScalar(.8); g.add(sp); }
  return g;
}
const GLOW_COL = l => l >= 13 ? 0xffffff : l >= 11 ? 0xff7a20 : l >= 9 ? 0xffc840 : l >= 7 ? 0x8ab8ff : 0;
/** Gerçekçi zırh ikonları için kahraman modelinden tek parça (bind pozunda) */
export function heroPart(slot, rar, up) {
  const src = HERO.m; if (!src) return null; const c = SkeletonUtils.clone(src.scene);
  const want = { chest: /^(Ranger_Body|Ranger_Body_Belt_1|Ranger_Body_Belt_2|Ranger_Acc_Pauldron)$/, gloves: /^(Ranger_Arms|Ranger_Arms_Bracer)$/, boots: /^Ranger_Feet$/, helm: /^Ranger_Head_Hood$/ }[slot]; if (!want) return null;
  const rc = new THREE.Color(RAR_COL[Math.max(0, rar)]);
  c.traverse(o => { if (!o.isMesh) return; let p = o; while (p && p.parent && !/Armature/.test(p.parent.name)) p = p.parent; const ok = !!p && want.test(hpart(p.name)); o.visible = ok; if (!ok) return;
    o.material = o.material.clone(); if (!/Regular|Superhero/i.test(o.material.name)) { if (rar >= 1) o.material.color.lerp(rc, .25); if (up >= 7) { o.material.emissive = canEm(o.material) && new THREE.Color(GLOW_COL(up)); o.material.emissiveIntensity = .2; } } else o.visible = slot !== 'gloves' ? false : true; });
  return c;
}
export { buildWings, buildPet, GLOW_COL };
A.heroPart = (...a) => heroPart(...a);
// ---------- ırk beden yapısı: kemik ölçekleri + ork dişleri / elf kulakları ----------
const RACE_BONES = {
  orc: { spine_03: 1.12, neck_01: 1.08, Head: .86, upperarm_l: 1.14, upperarm_r: 1.14, hand_l: 1.08, hand_r: 1.08, thigh_l: 1.06, thigh_r: 1.06 },
  elf: { spine_03: .94, Head: 1.04, upperarm_l: .95, upperarm_r: .95 },
  // v18.2 mitolojik cüce: fıçı gövde, iri baş, kalın kol-bacak, kocaman eller (boy RACES.scale ile kısa)
  dwarf: { spine_03: 1.28, spine_02: 1.12, neck_01: 1.06, Head: 1.12, upperarm_l: 1.22, upperarm_r: 1.22, lowerarm_l: .96, lowerarm_r: .96, hand_l: 1.02, hand_r: 1.02, thigh_l: 1.16, thigh_r: 1.16, calf_l: .94, calf_r: .94 }, // kemik ölçekleri zincirleme çarpılır (kol × önkol × el)
};
function raceBody(w, race, L, skin) {
  const u = w.userData, B = u.bones; for (const k of ['spine_02', 'spine_03', 'neck_01', 'Head', 'upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r', 'hand_l', 'hand_r', 'thigh_l', 'thigh_r', 'calf_l', 'calf_r']) if (B[k]) B[k].scale.setScalar(1);
  const rb = RACE_BONES[race] || {}, iri = L.w >= 3 ? (L.w - 2) * .06 : 0; // "Geniş/İri" yapı: göğüs ve kollar da kalınlaşır
  for (const [k, v] of Object.entries(rb)) if (B[k]) B[k].scale.setScalar(v);
  if (iri) for (const k of ['spine_03', 'upperarm_l', 'upperarm_r']) if (B[k]) B[k].scale.multiplyScalar(1 + iri);
  if (B.Head && (B.spine_03 || B.neck_01)) B.Head.scale.multiplyScalar(1 / ((B.spine_03?.scale.x || 1) * (B.neck_01?.scale.x || 1)) ** .5); // baş göğüsle birlikte büyümesin
  const H = B.Head; if (!H) return; w.updateMatrixWorld(true);
  const toHead = (x, y, z) => { const v = new THREE.Vector3(x, y, z).applyMatrix4(w.matrixWorld); return H.worldToLocal(v); };
  const hp = new THREE.Vector3().setFromMatrixPosition(H.matrixWorld).applyMatrix4(w.matrixWorld.clone().invert()), hs = new THREE.Vector3(); H.getWorldScale(hs); const ws = new THREE.Vector3(); w.getWorldScale(ws); const k = ws.x / hs.x;
  const add = (geo, mat, pos, dir) => { const m = new THREE.Mesh(geo, mat); m.userData.own = 1; /* kopyaya özel: freeEnt bellekten bırakır */ m.position.copy(toHead(...pos)); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize()); const hq = new THREE.Quaternion(); H.getWorldQuaternion(hq); const wq = new THREE.Quaternion(); w.getWorldQuaternion(wq); m.quaternion.copy(hq.invert().multiply(wq).multiply(q)); m.scale.setScalar(k); m.castShadow = true; H.add(m); u.attached.push(m); };
  if (race === 'orc') { const tm = new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: .45 }); for (const sx of [-1, 1]) add(new THREE.ConeGeometry(.013, .055, 7), tm, [hp.x + sx * .03, hp.y + .045, hp.z + .085], [sx * .25, 1, .35]); }
  if (race === 'dwarf' && u.g !== 'f') { // v18.2 uzun dolgun sakal + iki örgü (saç rengiyle)
    const bm = new THREE.MeshStandardMaterial({ color: LOOK.hair[L.hc] ?? 0x6a3a1a, roughness: .9 });
    const g = new THREE.CylinderGeometry(.05, .12, .42, 10); g.scale(1, 1, .6); add(g, bm, [hp.x, hp.y - .12, hp.z + .19], [0, -1, .3]); // silindir +Y ucu (dar) aşağı bakar
    for (const sx of [-1, 1]) { add(new THREE.CylinderGeometry(.026, .02, .26, 6), bm, [hp.x + sx * .075, hp.y - .27, hp.z + .23], [0, -1, .15]); add(new THREE.SphereGeometry(.032, 8, 6), new THREE.MeshStandardMaterial({ color: 0xc8a040, metalness: .8, roughness: .35 }), [hp.x + sx * .075, hp.y - .41, hp.z + .25], [0, 1, 0]); } }
  // v18.2 mitolojik sınıf başlıkları: Barbar — İskandinav savaşçı boynuzları, Druid — Cernunnos geyik boynuzu, Veba — veba doktoru gagası
  const C = u.cls;
  if (C === 'barb') { const hm = new THREE.MeshStandardMaterial({ color: 0xc8b48a, roughness: .55 }); for (const sx of [-1, 1]) { add(new THREE.ConeGeometry(.05, .22, 8), hm, [hp.x + sx * .1, hp.y + .19, hp.z], [sx * .9, 1, .15]); add(new THREE.ConeGeometry(.022, .1, 6), hm, [hp.x + sx * .2, hp.y + .3, hp.z + .02], [sx * .2, 1, .3]); } }
  if (C === 'druid') { const am = new THREE.MeshStandardMaterial({ color: 0x6a4a2a, roughness: .8 }); for (const sx of [-1, 1]) { add(new THREE.CylinderGeometry(.012, .018, .24, 6), am, [hp.x + sx * .08, hp.y + .26, hp.z - .01], [sx * .45, 1, -.15]); add(new THREE.ConeGeometry(.012, .1, 5), am, [hp.x + sx * .14, hp.y + .3, hp.z + .03], [sx * .1, 1, .6]); add(new THREE.ConeGeometry(.012, .12, 5), am, [hp.x + sx * .17, hp.y + .38, hp.z - .03], [sx * 1, .7, 0]); } }
  if (C === 'plague') add(new THREE.ConeGeometry(.05, .24, 8), new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: .6 }), [hp.x, hp.y + .02, hp.z + .2], [0, -.45, 1]);
  if (race === 'elf') { const em = new THREE.MeshStandardMaterial({ color: skin.clone().multiplyScalar(.95), roughness: .7 }); for (const sx of [-1, 1]) { const g = new THREE.ConeGeometry(.018, .09, 6); g.scale(1, 1, .4); add(g, em, [hp.x + sx * .085, hp.y + .115, hp.z - .01], [sx * 1, .9, -.35]); } }
}
const SKIN_REF = new THREE.Color(0xd8a888);
// v14 sınıf imzası: aynı gövde modelinde her sınıf uzaktan tanınsın — renk paleti (oyuncu rengiyle karışık), kukuleta, beden oranı, etrafında dönen sınıf nesneleri, hale
const CLASS_SIG = {
  barb: { cloth: 0x6a4a30, cape: 0x6a1a10, sc: [1.1, 1.03] }, sorc: { cloth: 0x3a2a6a, cape: 0x2a1850, orb: { n: 3, c: 0xa070ff, k: 'orb', r: .7, y: 1.5 } },
  hunter: { cloth: 0x2a2624, cape: 0x6a1010, hood: 1, sc: [.96, 1.02], eyes: 0xff5040 }, plague: { cloth: 0x3a4a2a, cape: 0x2a3a18, orb: { n: 2, c: 0x8aff40, k: 'orb', r: .65, y: 1.1 } },
  necro: { cloth: 0x161c18, cape: 0x0a120c, hood: 1, eyes: 0x60ff90, sc: [.93, 1.04], orb: { n: 4, c: 0xf0ead8, k: 'bone', r: .75, y: 1.6, glow: 0x60ff90 } },
  crusader: { cloth: 0xe0d8c8, cape: 0xd0a030, halo: 0xffd870, sc: [1.08, 1.04] }, monk: { cloth: 0xe08a20, cape: 0xc06010, orb: { n: 8, c: 0xffd060, k: 'bead', r: .45, y: 1.05 } },
  bloodknight: { cloth: 0x4a0a10, cape: 0x8a0a14, eyes: 0xff2020, sc: [1.05, 1.03], orb: { n: 4, c: 0xc01010, k: 'drop', r: .7, y: 1.3 } },
  alch: { cloth: 0x5a4a20, cape: 0x3a5a18, orb: { n: 3, c: 0xa0e040, k: 'orb', r: .7, y: 1.3, glow: 0xffc040 } },
  tempest: { cloth: 0x1a4a6a, cape: 0x2a8aa0, orb: { n: 3, c: 0x80d8ff, k: 'orb', r: .8, y: 1.2 } }, druid: { cloth: 0x4a5a2a, cape: 0x5a4020, sc: [1.04, 1], orb: { n: 6, c: 0x8ad050, k: 'leaf', r: .8, y: 1.4 } },
};
const ORB_GEO = { orb: () => new THREE.SphereGeometry(.12, 12, 10), bone: () => new THREE.ConeGeometry(.06, .4, 5), bead: () => new THREE.SphereGeometry(.065, 8, 6), drop: () => new THREE.SphereGeometry(.1, 10, 8), leaf: () => new THREE.PlaneGeometry(.24, .13) };
function classSig(w, u) {
  const S = CLASS_SIG[u.cls]; if (!S || u.mon) return; const P = u.parts, cl = new THREE.Color(S.cloth), cp = new THREE.Color(S.cape);
  if (S.hood && P.Ranger_Head_Hood) { P.Ranger_Head_Hood.visible = true; for (const k of Object.keys(P)) if (k.startsWith('Hair_') && k !== 'Hair_Beard') P[k].visible = false; }
  u.root.traverse(o => { if (!o.isMesh || !u.baseCol.has(o) || /Regular|Superhero|Hair|Eyes/i.test(o.material.name || '')) return; let p = o; while (p && !/^(Male|Female)_(Ranger|Peasant)/.test(p.name)) p = p.parent; if (!p) return; const pn = hpart(p.name);
    if (/Hood|Pauldron/.test(pn)) o.material.color.lerp(cp, .9); else if (/Body|Belt|Arms|Legs|Feet/.test(pn)) o.material.color.lerp(cl, .85); }); /* renkler doğrusal uzayda: belirgin olsun diye yüksek oran */
  if (S.eyes) u.root.traverse(o => { if (o.isMesh && /Eyes/.test(o.material.name || '') && canEm(o.material)) { o.material.emissive = new THREE.Color(S.eyes); o.material.emissiveIntensity = 1.6; } });
  if (S.sc) u.root.scale.multiply(new THREE.Vector3(S.sc[0], S.sc[1], S.sc[0]));
  if (S.orb) { const O = S.orb, g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: O.c, emissive: O.glow || O.c, emissiveIntensity: O.k === 'bone' ? .35 : 1.2, roughness: .5, side: THREE.DoubleSide });
    for (let i = 0; i < O.n; i++) { const e = new THREE.Mesh(ORB_GEO[O.k](), m); e.userData.a = i / O.n * 6.283; g.add(e); } g.position.y = O.y; g.userData = { r: O.r, k: O.k }; w.add(g); u.attached.push(g); u.orbit = g; } else u.orbit = null;
  if (S.halo) { const h = new THREE.Mesh(new THREE.TorusGeometry(.22, .025, 6, 24), new THREE.MeshBasicMaterial({ color: S.halo, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false })); h.rotation.x = Math.PI / 2; h.position.y = 2.2 * (u.root.scale.y / (u.baseScale?.y || 1)); w.add(h); u.attached.push(h); u.halo = h; } else u.halo = null;
}
function heroLook(w, L) {
  const u = w.userData, P = u.parts, root = u.root; (u.attached || []).forEach(o => o.parent && o.parent.remove(o)); u.attached = [];
  const vis = (k, v) => { if (P[k]) P[k].visible = v; };
  const chest = L.cr >= 0, glove = L.gr >= 0, boot = L.br >= 0, helm = L.hr >= 0;
  vis('Peasant_Body', !chest); vis('Ranger_Body', chest); vis('Ranger_Body_Belt_1', chest); vis('Ranger_Body_Belt_2', chest && L.cr >= 1);
  vis('Peasant_Legs', !chest && !boot); vis('Ranger_Legs', chest || boot);
  vis('Peasant_Arms', !glove); vis('Ranger_Arms', glove); vis('Ranger_Arms_Bracer', glove && L.gr >= 1);
  vis('Peasant_Feet', !boot); vis('Ranger_Feet', boot); vis('Ranger_Acc_Pauldron', chest && L.cr >= 2);
  vis('Ranger_Head_Hood', helm); vis('Skin', true);
  const hs = HAIR[u.g] || HAIR.m, sel = new Set(hs[L.y % hs.length] || hs[0]); if (u.race === 'dwarf' && u.g !== 'f') sel.add('Hair_Beard');
  for (const k of Object.keys(P)) if (k.startsWith('Hair_')) P[k].visible = sel.has(k) && !(helm && k !== 'Hair_Beard');
  const RS = RACE_SKIN[u.race], LK = LOOK, skin = new THREE.Color(L.skinHex ?? (RS ? RS[Math.min(L.s, RS.length - 1)] : LK.skin[L.s]) ?? 0xffffff), cloth = new THREE.Color(L.clothHex ?? LK.cloth[L.c] ?? 0xffffff), cape = new THREE.Color(L.capeHex ?? LK.cape[L.k] ?? 0xffffff), hair = new THREE.Color(LK.hair[L.hc] ?? 0x3a2618);
  const mix = (col, rar, k) => rar >= 0 ? col.clone().lerp(new THREE.Color(RAR_COL[rar]), k) : col.clone();
  root.traverse(o => {
    if (!o.isMesh || !u.baseCol.has(o)) return; const mn = o.material.name || '', base = u.baseCol.get(o); let p = o; while (p && !/^(Male|Female|Hair|Eyebrows|Eyes|Super)/.test(p.name)) p = p.parent; const pn = p ? hpart(p.name) : '';
    let c = base.clone();
    if (/Regular|Superhero/i.test(mn)) { const rf = SKIN_REF; c.multiply(new THREE.Color(Math.min(1.6, skin.r / rf.r), Math.min(1.6, skin.g / rf.g), Math.min(1.6, skin.b / rf.b))); } /* doku zaten ten renginde: ona göre oranla (turuncu/yanlış ton olmasın) */
    else if (/Hair/i.test(mn)) c.copy(hair).multiplyScalar(1.4);
    else if (/Eyes/.test(mn)) { if (L.eyes) { c.setHex(L.eyes); o.material.emissive = canEm(o.material) && new THREE.Color(L.eyes); o.material.emissiveIntensity = 2.5; o.material.color.copy(c); return; } }
    else if (/Hood|Pauldron/.test(pn)) c.multiply(mix(cape, pn.includes('Hood') ? L.hr : L.cr, .25));
    else if (/Body|Belt/.test(pn)) c.multiply(mix(cloth, L.cr, .22));
    else if (/Arms/.test(pn)) c.multiply(mix(cloth, L.gr, .3));
    else if (/Legs|Feet/.test(pn)) c.multiply(mix(cloth, L.br, .3));
    o.material.color.copy(c);
    const rr = /Body|Belt|Pauldron/.test(pn) ? L.cr : /Arms/.test(pn) ? L.gr : /Feet|Legs/.test(pn) ? L.br : /Hood/.test(pn) ? L.hr : -1;
    if (rr >= 3) { o.material.emissive = canEm(o.material) && new THREE.Color(RAR_COL[rr]); o.material.emissiveIntensity = .06; } else { if (o.material.emissive) o.material.emissive.setHex(0); o.material.emissiveIntensity = 1; }
  });
  u.emis = u.mats.map(m => [m.emissive.getHex(), m.emissiveIntensity]);
  root.scale.copy(u.baseScale).multiply(new THREE.Vector3(LK.w[L.w] ?? 1, LK.h[L.h] ?? 1, LK.w[L.w] ?? 1));
  raceBody(w, u.race, L, skin);
  root.updateMatrixWorld(true);
  const attach = (name, side, rar, up, fw) => { const sn = fw || srcNode(name), b = u.bones['hand_' + side]; if (!sn || !b) return;
    const c = fw || sn.clone(true); if (!fw) { c.position.set(0, 0, 0); c.quaternion.identity(); c.scale.set(1, 1, 1); c.visible = true; c.traverse(q => q.visible = true); glowMats(c, rar, up); } else c.traverse(q => { if (q.isMesh) { q.material = q.material.clone(); q.userData.forged = 0; } });
    const bb = new THREE.Box3().setFromObject(c), sz = bb.getSize(new THREE.Vector3()), len = Math.max(sz.x, sz.y, sz.z);
    const hs = new THREE.Vector3(); b.getWorldScale(hs); const hold = new THREE.Group(); const ax = ['x', 'y', 'z'].reduce((a, k) => sz[k] > sz[a] ? k : a, 'x'), wdir = new THREE.Vector3(); wdir[ax] = Math.abs(bb.max[ax]) >= Math.abs(bb.min[ax]) ? 1 : -1;
    const B = n => u.bones[n + '_' + side], fing = B('middle_01').position.clone(), across = B('index_01').position.clone().sub(B('pinky_01').position);
    const fd = fing.clone().normalize(), sd = across.sub(fd.clone().multiplyScalar(across.dot(fd))).normalize(), pn = new THREE.Vector3().crossVectors(fd, sd);
    hold.quaternion.setFromUnitVectors(wdir, sd); hold.quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...(HAND_FIX[name] || HAND_FIX[side]))));
    hold.position.copy(fing.multiplyScalar(.55)).add(pn.multiplyScalar(fd.length() * 0 + (side === 'r' ? 1 : -1) * B('middle_01').position.length() * HAND_POS[side][0]));
    hold.scale.setScalar((fw ? fw.userData.len * .78 : W_LEN[name] || .9) / len / hs.x); hold.add(c); b.add(hold); u.attached.push(hold); };
  if (L.wb && WEAPON_VIS[L.wb]) { attach(WEAPON_VIS[L.wb], 'r', L.wr, L.wu, L.wv || !u.mon ? forgeWeapon(L.wb, L.wv, L.wr) : null); if ((u.cls === 'plague' || u.cls === 'crusader') && ['Kılıç', 'Topuz', 'Hançer'].includes(L.wb)) attach('Spike_Shield', 'l', 0, 0); }
  // +seviye parıltısı (MU: +7 mavi, +9 altın, +11 alev, +13 gökkuşağı)
  u.glow = [];
  root.traverse(o => { if (!o.isMesh || !u.baseCol.has(o)) return; let p = o; while (p && !/^(Male|Female)_(Ranger|Peasant)/.test(p.name)) p = p.parent; if (!p) return; const pn = hpart(p.name);
    const lv = /Body|Belt|Pauldron/.test(pn) ? L.cu : /Arms/.test(pn) ? L.gu : /Feet|Legs/.test(pn) ? L.bu : /Hood/.test(pn) ? L.hu : 0; if (lv >= 7) { o.material.emissive = canEm(o.material) && new THREE.Color(GLOW_COL(lv)); o.material.emissiveIntensity = .05 + (lv - 7) * .02; u.glow.push({ m: o.material, lv }); } });
  for (const h of u.attached) h.traverse(o => { if (o.isMesh && L.wu >= 7) { o.material.emissive = canEm(o.material) && new THREE.Color(GLOW_COL(L.wu)); o.material.emissiveIntensity = .15 + (L.wu - 7) * .05; u.glow.push({ m: o.material, lv: L.wu, wpn: 1 }); } });
  if (L.wr >= 3 && L.wu < 13 && u.attached[0] && !u.mon) { const gc = L.wr === 3 ? 0xff7a20 : 0xe0b860, sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: gc, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(1.05); u.attached[0].children[0]?.add(sp); u.glow.push({ sp, lv: 10 }); u.attached[0].traverse(o => { if (o.isMesh && canEm(o.material)) { o.material.emissive = new THREE.Color(gc); o.material.emissiveIntensity = .22; } }); } // v21: efsanevi/eşsiz silah kuşanınca kendi renginde parlar (DI)
  if (L.wu >= 13 && u.attached[0]) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: GLOW_COL(L.wu), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .22 })); sp.scale.setScalar(.9); u.attached[0].children[0]?.add(sp); u.glow.push({ sp, lv: L.wu }); }
  // kanatlar: sırt kemiğine, karakter uzayına hizalı
  const bk = u.bones.spine_03 || u.bones.spine_02;
  if (L.wing && D_WINGS[L.wing] && bk) { const wg = buildWings(L.wing, L.wingU); root.updateMatrixWorld(true); w.updateMatrixWorld(true);
    const bp = new THREE.Vector3().setFromMatrixPosition(bk.matrixWorld), inv = w.matrixWorld.clone().invert(); bp.applyMatrix4(inv);
    const Wm = new THREE.Matrix4().compose(new THREE.Vector3(0, bp.y + .02, bp.z - .16), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)).premultiply(w.matrixWorld);
    const loc = bk.matrixWorld.clone().invert().multiply(Wm); loc.decompose(wg.position, wg.quaternion, wg.scale); bk.add(wg); u.attached.push(wg); u.wings = wg; } else u.wings = null;
  if (L.pet) { const pt = buildPet(L.pet); pt.position.set(.75, 2.1, -.3); w.add(pt); u.attached.push(pt); u.pet = pt; } else u.pet = null;
  classSig(w, u);
  u.lookKey = JSON.stringify(L);
}
export function applyLook(w, L) {
  if (w.userData.hero) return heroLook(w, L);
  const u = w.userData, root = u.root; (u.attached || []).forEach(o => o.parent && o.parent.remove(o)); u.attached = [];
  const bone = n => { let b = null; root.traverse(o => { if (!b && o.name === n) b = o; }); return b; };
  const attach = (name, rar, up) => { const src = srcNode(name); if (!src || !src.parent) return; const b = bone(src.parent.name); if (!b) return; const c = src.clone(true); c.visible = true; c.traverse(o => o.visible = true); glowMats(c, rar, up); b.add(c); u.attached.push(c); };
  if (L.wb && WEAPON_VIS[L.wb]) { attach(WEAPON_VIS[L.wb], L.wr, L.wu); if ((u.cls === 'plague' || u.cls === 'crusader') && ['Kılıç', 'Topuz', 'Hançer'].includes(L.wb)) attach('Spike_Shield', 0, 0); }
  if (L.hb && HELM_VIS[L.hb]) attach(HELM_VIS[L.hb], L.hr, 0);
  const mix = (col, rar, k) => rar >= 0 ? col.clone().lerp(new THREE.Color(RAR_COL[rar]), k) : col.clone();
  const LK = LOOK, skin = new THREE.Color(LK.skin[L.s] ?? 0xffffff), cloth = new THREE.Color(LK.cloth[L.c] ?? 0xffffff), cape = new THREE.Color(LK.cape[L.k] ?? 0xffffff);
  root.traverse(o => {
    if (!o.isMesh || !u.baseCol.has(o)) return; const nm = o.name + ' ' + (o.parent ? o.parent.name : ''), base = u.baseCol.get(o), an = accName(o);
    if (an && !an.endsWith('_Cape')) return;
    if (an && an.endsWith('_Cape')) { o.visible = L.cr >= 0; o.material.color.copy(base).multiply(cape); return; }
    let c = base.clone();
    if (/_Head/.test(nm)) c.multiply(skin);
    else if (/_Body/.test(nm)) c.multiply(mix(cloth, L.cr, .22));
    else if (/_Arm/.test(nm)) c.multiply(mix(cloth, L.gr, .3));
    else if (/_Leg/.test(nm)) c.multiply(mix(cloth, L.br, .3));
    o.material.color.copy(c);
  });
  if (u.baseScale) root.scale.copy(u.baseScale).multiply(new THREE.Vector3(LK.w[L.w] ?? 1, LK.h[L.h] ?? 1, LK.w[L.w] ?? 1));
  u.lookKey = JSON.stringify(L);
}
// Karanlık gerçekçi insansı düşmanlar: kahraman iskeleti + yıpranmış kıyafet, solgun/çürük ten, parlayan gözler
const MON_HERO = {
  zombie: { g: 'm', L: { skinHex: 0x7d8a68, clothHex: 0x4a4038, y: 3, hc: 1, eyes: 0xb8ff60, w: 2 } },
  ghoul: { g: 'm', L: { skinHex: 0x9a8270, clothHex: 0x3a2e26, y: 1, eyes: 0xff4020, w: 1 }, scale: .92 },
  cultist: { g: 'm', L: { skinHex: 0xb89478, clothHex: 0x5a1210, capeHex: 0x3a0806, hr: 0, cr: 0, eyes: 0xff3010 }, wb: 'Hançer' },
  orc: { g: 'm', L: { skinHex: 0xa88468, clothHex: 0x4a4238, capeHex: 0x2a2420, cr: 0, br: 0, gr: 0, y: 2, hc: 1 }, wb: 'Topuz' },
  orcskull: { g: 'm', L: { skinHex: 0x8a7a6a, clothHex: 0x2a2a2e, capeHex: 0x1a1a1e, hr: 1, cr: 2, gr: 1, br: 1, eyes: 0xff2010, w: 3 }, wb: 'Tırpan' },
  frostking: { g: 'm', L: { skinHex: 0xb8d0e8, clothHex: 0x3a4a6a, capeHex: 0x203050, cr: 1, gr: 1, br: 1, y: 3, hc: 1, w: 4, eyes: 0x80e0ff }, wb: 'Tırpan', scale: 1.5 },
  bluedemon: { g: 'm', L: { skinHex: 0x4a6a9a, clothHex: 0x1a1a2a, capeHex: 0x10101a, y: 2, hc: 1, w: 3, eyes: 0x40c0ff }, wb: 'Savaş Baltası', scale: 1.15 },
  imp: { g: 'm', L: { skinHex: 0xa03020, clothHex: 0x2a0a08, y: 1, hc: 1, eyes: 0xffa020 }, wb: 'Hançer', scale: .72 },
  golem: { g: 'm', L: { skinHex: 0x6a6660, clothHex: 0x3a3834, y: 3, hc: 1, w: 4, eyes: 0xff8020 }, wb: 'Topuz', scale: 1.45 },
  ninja: { g: 'f', L: { skinHex: 0xc8a888, clothHex: 0x1c1c22, capeHex: 0x101014, hr: 0, cr: 1, gr: 0, br: 0, eyes: 0xa0e0ff }, wb: 'Hançer' },
  tribal: { g: 'f', L: { skinHex: 0x8a6448, clothHex: 0x6a2a18, capeHex: 0x4a1a10, hr: 0, cr: 0, y: 0, hc: 1, eyes: 0x60ff90 }, wb: 'Asa' },
  mushking: { g: 'm', L: { skinHex: 0x5a6a3a, clothHex: 0x1a2010, capeHex: 0x2a3018, y: 3, hc: 1, w: 4, eyes: 0xc0ff40 }, wb: 'Savaş Baltası', scale: 1.55 }, // v21: çürümüş insansı (sevimli mantar modeli değil)
  azgarath: { g: 'm', L: { skinHex: 0x5a0a06, clothHex: 0x0a0202, capeHex: 0x2a0404, cr: 3, gr: 3, br: 3, y: 3, hc: 1, w: 4, eyes: 0xff5010, wing: 'Kıyamet Kanatları', wingU: 0 }, wb: 'Savaş Baltası', scale: 1.75 }, // v21: kızıl tenli, kanatlı öfke iblisi
  butcher: { g: 'm', L: { skinHex: 0xb88a70, clothHex: 0x5a2a20, cr: 0, gr: 2, br: 0, y: 3, hc: 1, w: 4, eyes: 0xff3010 }, wb: 'Savaş Baltası' },
  ashking: { g: 'm', L: { skinHex: 0x3a1a14, clothHex: 0x0a0202, capeHex: 0xff3a10, hr: 3, cr: 3, gr: 3, br: 3, w: 4, eyes: 0xffd040 }, wb: 'Tırpan' },
  warlord: { g: 'm', L: { skinHex: 0x7a6a60, clothHex: 0x2a2a2a, capeHex: 0x3a3a3a, hr: 2, cr: 2, gr: 2, br: 2, w: 4, eyes: 0xffaa20 }, wb: 'Savaş Baltası' },
};
// v21 Grim Dawn/Diablo görünümü: canavar malzemeleri soldurulur, koyulaşır, matlaşır (oyuncak/çizgi film doygunluğu yerine) — malzemeler kopyaya özel
const _gc = new THREE.Color(); function grimify(o) { o.traverse(c => { if (!c.isMesh || !c.material) return; for (const m of [].concat(c.material)) { if (m.userData.grim || !m.color) continue; m.userData.grim = 1; const l = m.color.r * .3 + m.color.g * .59 + m.color.b * .11; m.color.lerp(_gc.setRGB(l, l, l), .35).multiplyScalar(.82); if (m.roughness != null) m.roughness = Math.max(m.roughness, .72); } }); return o; }
export function gltfMonster(type, size) { const r = gltfMonster0(type, size); return r && grimify(r); }
function gltfMonster0(type, size) {
  const h = MON_HERO[type];
  if (h && A.hero && A.heroMon) { const w = heroBuild(h.g, { cls: h.wb === 'Asa' ? 'sorc' : 'barb' }); if (w) { const L = Object.assign({ s: 0, c: 0, k: 0, h: 2, w: 2, g: h.g === 'f' ? 1 : 0, y: 0, hc: 0, wb: h.wb || '', wr: 0, wu: 0, hb: '', hr: -1, cr: -1, gr: -1, br: -1 }, h.L); w.userData.mon = 1; applyLook(w, L); if (h.scale) w.userData.root.scale.multiplyScalar(h.scale); w.userData.mon = 1; if (h.wb === 'Asa' || type === 'cultist') { w.userData.def.atk = 'Spell_Simple_Shoot'; w.userData.def.idle = 'Spell_Simple_Idle_Loop'; } if (type === 'zombie' || type === 'ghoul') w.userData.def.atk = 'Punch_Cross'; return w; } }
  const d = MON_DEF[type]; return d.um ? umBuild(d, d.h || 1.9) : build(d, 1.9); }
// NPC'ler gerçekçi kahraman modeliyle (cinsiyet, saç, kıyafet, eldeki eşya)
const NPC_HERO = { npc_vendor: { g: 'f', L: { c: 3, k: 2, y: 1, hc: 2, cr: 0, s: 1 }, w: '' }, npc_smith: { g: 'm', L: { c: 6, y: 2, hc: 0, gr: 1, br: 0, s: 2, w: 3 }, w: 'Topuz' },
  npc_gamble: { g: 'm', L: { c: 5, k: 5, hr: 1, cr: 1, s: 0, y: 0 }, w: 'Hançer' }, npc_healer: { g: 'f', L: { c: 1, k: 1, hr: 0, y: 0, hc: 3, s: 0 }, w: 'Asa' },
  npc_quest: { g: 'm', L: { c: 6, y: 2, hc: 0, gr: 1, br: 1, cr: 0, s: 1, w: 3 }, w: 'Kılıç', scale: 1.08 }, npc_guard: { g: 'm', L: { c: 6, y: 1, hc: 1, gr: 1, br: 1, cr: 1, s: 2, w: 2 }, w: 'Tırpan' },
  npc_villager0: { g: 'f', L: { c: 2, k: 1, y: 1, hc: 2, s: 0 }, w: '' }, npc_villager1: { g: 'm', L: { c: 4, k: 2, hr: 0, y: 2, hc: 1, s: 1 }, w: '' },
  npc_villager2: { g: 'f', L: { c: 5, k: 3, y: 0, hc: 3, s: 2 }, w: '' }, npc_villager3: { g: 'm', L: { c: 1, k: 5, y: 1, hc: 0, gr: 0, s: 0 }, w: 'Topuz' },
  npc_bard: { g: 'm', L: { c: 2, k: 4, hr: 1, y: 0, hc: 2, s: 0 }, w: '' },
  // v14 yan görev NPC'leri (açık dünya)
  npc_side0: { g: 'f', L: { c: 5, k: 2, y: 2, hc: 3, s: 0 }, w: '' }, npc_side1: { g: 'm', L: { c: 1, k: 5, hr: 1, y: 2, hc: 0, gr: 0, s: 0 }, w: 'Topuz' },
  npc_side2: { g: 'm', L: { c: 3, k: 1, hr: 0, y: 1, hc: 2, s: 0 }, w: 'Asa' }, npc_side3: { g: 'f', L: { c: 4, k: 3, y: 0, hc: 1, cr: 0, s: 1 }, w: 'Hançer' },
  npc_side4: { g: 'f', L: { c: 6, k: 4, y: 1, hc: 0, hr: 1, s: 1 }, w: 'Hançer' }, npc_side5: { g: 'm', L: { c: 5, k: 5, hr: 1, cr: 0, y: 0, hc: 3, s: 0 }, w: '' },
  npc_goblin: { g: 'm', L: { skinHex: 0x7a9a4a, c: 4, k: 3, cr: 0, gr: 0, y: 3, hc: 1, eyes: 0xffcc40, h: 0, w: 4 }, w: 'Topuz', scale: .72 } };
export function gltfNpc(kind) {
  const h = NPC_HERO[kind];
  if (h && A.hero) { const w = heroBuild(h.g, { cls: 'npc' }); if (w) { const L = Object.assign({ s: 0, c: 0, k: 0, h: 2, w: 2, g: h.g === 'f' ? 1 : 0, y: 0, hc: 0, wb: h.w, wr: 0, wu: 0, hb: '', hr: -1, cr: -1, gr: -1, br: -1 }, h.L); applyLook(w, L); if (h.scale) w.userData.root.scale.multiplyScalar(h.scale); w.userData.npc = 1; return w; } }
  const d = NPC_DEF[kind]; return d ? build(d, 1.95) : null; }

// ---------- animasyon ----------
function act(w, name) { const u = w.userData; const c = u.clips[name] || (u.hero && u.clips[H_AN[{ Idle: 'idle' }[name]]]); if (!c) return null; u.acts ||= {}; return u.acts[name] ||= u.mixer.clipAction(c); }
export function playLoop(w, name, ts = 1) {
  const u = w.userData; if (u.curName === name) { if (u.cur) u.cur.timeScale = ts; return; }
  const a = act(w, name) || act(w, (u.an || KK_AN).idle); if (!a) return;
  a.reset(); a.setLoop(THREE.LoopRepeat, Infinity); a.timeScale = ts; a.enabled = true; a.setEffectiveWeight(1);
  if (u.cur && u.cur !== a) a.crossFadeFrom(u.cur, .18, false); a.play(); u.cur = a; u.curName = name;
}
export function playOnce(w, name, dur, hold) {
  const u = w.userData, a = act(w, name); if (!a) return;
  const len = a.getClip().duration; a.reset(); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = !!hold;
  a.timeScale = dur ? Math.max(.6, Math.min(3.5, len / dur)) : 1; a.enabled = true; a.setEffectiveWeight(1);
  if (u.cur) a.crossFadeFrom(u.cur, .08, false); a.play(); u.one = { a, t: len / a.timeScale, hold }; u.cur = a; u.curName = '#' + name;
}
const SKILL_ANIM = {
  cleave: '2H_Melee_Attack_Slice', leap: 'Jump_Full_Short', whirl: '2H_Melee_Attack_Spin', warcry: 'Cheer', quake: '2H_Melee_Attack_Chop',
  firebolt: 'Spellcast_Shoot', fireball: 'Spellcast_Shoot', frostnova: 'Spellcast_Raise', teleport: 'Spellcast_Raise', meteor: 'Spellcast_Long',
  arrow: '2H_Ranged_Shoot', multishot: '2H_Ranged_Shoot', vault: 'Dodge_Forward', trap: 'Throw', rain: '2H_Ranged_Shoot',
  rotblade: '1H_Melee_Attack_Slice_Diagonal', cloud: 'Throw', shieldbash: 'Block_Attack', shroud: 'Cheer', pestilence: '1H_Melee_Attack_Stab',
};
// v18.0.6: kahraman modelinde yalnız ilk becerilerin animasyonu tanımlıydı; sonradan eklenenler 'Sword_Attack'a düşüyordu (okçu kılıç savuruyor gibiydi).
// Sınıf + beceri türüne göre seç: okçu nişan alıp atar, büyücüler büyü atar, keşiş yumruk atar, yakın dövüşçüler kılıç savurur.
const H_RANGED = new Set(['hunter']), H_CASTER = new Set(['sorc', 'necro', 'plague', 'tempest', 'druid', 'alch']), H_FIST = new Set(['monk']);
function heroSkAnim(key) {
  const sk = SKILLS[key]; if (!sk) return null; const t = sk.type, c = SKCLS[key] || '';
  if (t === 'dash' || t === 'blink' || t === 'rush') return 'Roll';
  if (t === 'leap') return 'Jump_Start';
  if (t === 'buff' || t === 'summon' || t === 'totem' || t === 'orbit') return 'Spell_Simple_Enter';
  if (t === 'trap' || t === 'turret' || t === 'wall') return H_RANGED.has(c) ? 'PickUp_Table' : 'Spell_Simple_Enter';
  if (H_RANGED.has(c)) return t === 'melee' ? 'Punch_Cross' : 'Pistol_Shoot';
  if (H_FIST.has(c)) return t === 'melee' || t === 'nova' || t === 'cone' ? (key.length % 2 ? 'Punch_Jab' : 'Punch_Cross') : 'Spell_Simple_Shoot';
  if (H_CASTER.has(c)) return t === 'melee' ? 'Sword_Attack' : t === 'nova' ? 'Spell_Simple_Enter' : 'Spell_Simple_Shoot';
  return t === 'melee' || t === 'nova' || t === 'cone' ? 'Sword_Attack' : t === 'mark' ? 'Spell_Simple_Enter' : 'Spell_Simple_Shoot';
}
// s: {mv, atk, atkNew, sk, dead, flash, stun}
export function animateGltf(w, s, dt, speed = 1) {
  const u = w.userData, N = u.an || KK_AN;
  if (u.orbit) { const t = performance.now() / 1000, O = u.orbit.userData; u.orbit.children.forEach((e, i) => { const a = e.userData.a + t * (O.k === 'bead' ? 1.2 : 1.8); e.position.set(Math.cos(a) * O.r, Math.sin(t * 2 + i) * (O.k === 'bead' ? .02 : .15), Math.sin(a) * O.r); e.rotation.set(t * 2 + i, a, 0); }); }
  if (u.halo) u.halo.rotation.z = performance.now() / 1500;
  if (u.wings || u.pet || (u.glow && u.glow.length)) { const t = performance.now() / 1000;
    if (u.wings) { const f = u.wings.userData.flap, a = Math.sin(t * (s.mv > .3 ? 5 : 2)) * (s.mv > .3 ? .35 : .15); f[0].rotation.y = a; f[1].rotation.y = -a; if (u.wings.userData.halo) u.wings.userData.halo.material.opacity = .25 + Math.sin(t * 2) * .1; }
    if (u.pet) { u.pet.position.y = 2.1 + Math.sin(t * 2.2) * .12; u.pet.position.x = .75 + Math.sin(t * .9) * .15; if (u.pet.userData.flap) { const a = Math.sin(t * 9) * .5; u.pet.userData.flap[0].rotation.y = a; u.pet.userData.flap[1].rotation.y = -a; } u.pet.userData.mixer?.update(dt); }
    if (u.glow) for (const gl of u.glow) { if (gl.lv >= 13) { const c = new THREE.Color().setHSL((t * .25) % 1, .9, .6); gl.m ? gl.m.emissive.copy(c) : gl.sp.material.color.copy(c); } else if (gl.lv >= 11 && gl.m) gl.m.emissiveIntensity = (gl.wpn ? .3 : .1) + Math.sin(t * 4) * .06; } }
  if (s.flash > 0) { s.flash -= dt; const f = Math.max(0, s.flash) / .15; u.mats.forEach((m, i) => { m.emissive.setHex(f > 0 ? 0xffffff : u.emis[i][0]); m.emissiveIntensity = f > 0 ? f * .5 : u.emis[i][1]; }); }
  if (s.dead) { if (!s.deadPlayed) { s.deadPlayed = true; u.tip = !act(w, N.death); playOnce(w, N.death, 0, true); } s.dt = (s.dt || 0) + dt; if (u.tip) w.rotation.z = Math.min(1.45, s.dt * 4); if (s.dt > 2.6) w.position.y = -(s.dt - 2.6) * .5; u.mixer.update(dt); return; }
  if (s.deadPlayed) { s.deadPlayed = false; u.one = null; u.curName = ''; w.position.y = 0; w.rotation.z = 0; }
  if (s.atkNew) { s.atkNew = false; const nm = (N.sk ? N.sk[s.sk] || (u.hero && heroSkAnim(s.sk)) : s.anim || SKILL_ANIM[s.sk]) || u.def.atk || N.atk; playOnce(w, nm, s.animDur || .55); }
  if (s.hitNew) { s.hitNew = false; if (!u.one && s.mv < .2) playOnce(w, N.hit[Math.random() < .5 ? 0 : 1], .35); }
  if (u.one) { u.one.t -= dt; if (u.one.t <= 0 && !u.one.hold) { u.one = null; u.curName = ''; } }
  if (!u.one) {
    // v14: ayak kaymasın — klip hızı gerçek yer hızına ve modelin adım boyuna (dünya boyutu) bağlı
    if (!u.stride) { const b = new THREE.Box3().setFromObject(w), v = b.getSize(new THREE.Vector3()); u.stride = Math.max(.6, Math.max(v.y, Math.max(v.x, v.z) * .7)); }
    const vel = s.vel ?? speed * s.mv;
    if (s.mv > .12 && vel > u.stride * 1.5) playLoop(w, N.run, Math.max(.45, Math.min(2.4, vel / (u.stride * 2.4))));
    else if (s.mv > .12) playLoop(w, u.def.walk || N.walk, Math.max(.45, Math.min(2.2, vel / (u.stride * .85))));
    else playLoop(w, s.stun ? N.stun : (u.def.idle || N.idle), 1);
  }
  u.macc = (u.macc || 0) + dt; u.fc = (u.fc || 0) + 1; if (u.fc % (s.lod || 1) === 0 || u.one) { u.mixer.update(u.macc); u.macc = 0; }
  if (u.hero && u.one && SKCLS[s.sk] === 'hunter' && u.curName === '#Pistol_Shoot') bowPose(u, 1 - Math.max(0, u.one.t) / (u.one.a.getClip().duration / u.one.a.timeScale));
}
// v18.1 yay çekme pozu: tabanca atışının üstüne kemik eklemesi — sol kol yayı ileri tutar, sağ kol kirişi yanağa çeker, sonunda bırakır
const BOW_POSE = { lu: [.7, 0, 0], ll: [0, 0, 0], ru: [0, 0, .6], rl: [0, 0, 0], sp: [0, 0, 0] }; // deneme ekran görüntüleriyle ayarlandı: sağ kol yayı dik tutup ileri uzatır, sol el kirişi göğse çeker
const _bq = new THREE.Quaternion(), _be = new THREE.Euler();
function bowPose(u, k) { const w = k < .75 ? Math.min(1, k / .25) : Math.max(0, 1 - (k - .75) / .25), B = u.bones, P = BOW_POSE;
  for (const [n, v] of [['upperarm_l', P.lu], ['lowerarm_l', P.ll], ['upperarm_r', P.ru], ['lowerarm_r', P.rl], ['spine_03', P.sp]]) { const b = B[n]; if (!b) continue; _be.set(v[0] * w, v[1] * w, v[2] * w); b.quaternion.multiply(_bq.setFromEuler(_be)); } }

// ---------- objeler ----------
/** Objeyi istenen yüksekliğe ölçekleme katsayısı */
// v18.7: yalnız yüksekliğe göre ölçek yassı modelleri (yatık kök, kütük, gövde) yatayda 10-50 m'ye şişirip dokuyu geriyordu → genişlik sınırı
export const propFit = (name, h) => { const b = A.propBox[name]; if (!b) return 1; let sc = h / Math.max(.05, b.max.y - b.min.y); const wd = Math.max(b.max.x - b.min.x, b.max.z - b.min.z), lim = h * 2.2 + 1.5; if (wd * sc > lim) sc = lim / Math.max(.05, wd); return sc; };
export function propClone(name, scale = 1) { const p = A.props[name]; if (!p) return null; const c = p.clone(true); c.scale.setScalar(scale); return c; }
/** Aynı objeyi çok sayıda yerleştirmek için InstancedMesh grubu. mats: Matrix4[] */
const SHADOW_MAT = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
export function propInstances(name, mats, opts = {}) {
  const p = A.props[name]; if (!p || !mats.length) return null; const g = new THREE.Group(); const parts = [];
  if (opts.chunk) { // bölgelere böl: görünmeyen bölgeler kamera dışı kalınca hiç çizilmez
    const cells = new Map(), v = new THREE.Vector3(); for (const m of mats) { v.setFromMatrixPosition(m); const k = Math.floor(v.x / opts.chunk) + ',' + Math.floor(v.z / opts.chunk); (cells.get(k) || cells.set(k, []).get(k)).push(m); }
    for (const list of cells.values()) { const sub = propInstances(name, list, { ...opts, chunk: 0, total: mats.length }); if (sub) for (const c of [...sub.children]) g.add(c); }
    g.userData.base = mats; return g;
  }
  // Ultra: çok kopyalı (uçurum, kaya duvarı, çalı) ph modellerinde yüksek poligonlu sürüm milyonlarca üçgen ediyordu → orta sürüm
  const mid = name.startsWith('ph_') && ((opts.total || mats.length) > 24 || A.lowq) && (A.props['phvl_' + name.slice(3)] || A.props['phlo_' + name.slice(3)]);
  (mid || p).updateMatrixWorld(true); (mid || p).traverse(o => { if (o.isMesh) parts.push(o); });
  const lo = !mid && opts.shadow !== false && name.startsWith('ph_') && A.props['phlo_' + name.slice(3)];
  // sadeleştirilmiş kopyada doku yok: malzemeyi asıl modelden al (aynı doku, ek bellek yok)
  const ms = name.startsWith('phvl_') ? A.props['ph_' + name.slice(5)] : mid ? p : null, mm = []; if (ms) ms.traverse(o => { if (o.isMesh) mm.push(o.material); });
  for (const [pi, o] of parts.entries()) {
    let mat = mm.length ? mm[Math.min(pi, mm.length - 1)] : o.material; if (opts.tint || opts.rough) { mat = mat.clone(); if (opts.tint) mat.color.multiply(new THREE.Color(opts.tint)); if (opts.rough) { mat.roughness = 1; mat.metalness = 0; } }
    const im = new THREE.InstancedMesh(o.geometry, mat, mats.length), m = new THREE.Matrix4();
    mats.forEach((pm, i) => { m.multiplyMatrices(pm, o.matrixWorld); im.setMatrixAt(i, m); });
    im.castShadow = opts.shadow !== false && !lo; if (mid) im.userData.mid = 1; im.receiveShadow = true; im.userData.local = o.matrixWorld.clone(); im.computeBoundingSphere(); g.add(im);
  }
  if (lo) { lo.updateMatrixWorld(true); lo.traverse(o => { if (!o.isMesh) return; const im = new THREE.InstancedMesh(o.geometry, SHADOW_MAT, mats.length), m = new THREE.Matrix4();
    mats.forEach((pm, i) => { m.multiplyMatrices(pm, o.matrixWorld); im.setMatrixAt(i, m); }); im.castShadow = true; im.receiveShadow = false; im.layers.set(1); im.userData.shadowProxy = 1; im.computeBoundingSphere(); g.add(im); }); }
  g.userData.base = mats; return g;
}
