// Gerçek 3D model kütüphanesi (KayKit CC0 paketleri): animasyonlu karakterler + zindan/mezarlık objeleri
import { initEsya } from './esya30.js';
import { arma } from './pelerin29.js';
import { kanatKur } from './kanat30.js';
import { agPre, agPost } from './agirlik29.js'; import { harPre, harPost, harCan } from './hareket29.js';
import { ADIM } from './adim28.js';
import { tightenRun } from './kosu28.js'; import { hood, flatBack } from './kukuleta28.js';
import * as THREE from 'three';
import { loadArt } from './skillfx.js';
import { ENV25 } from '../shared/scenes25.js';
/** yalnız ışıma alanı olan malzemelere ışıma ver (MeshBasic'e verilirse çizim çöker) */
const canEm = m => !!(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial);
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { TEN, GOVDE, YUZ, yuzKur, yuzAl, yuzParca, yuzSac, yuzTak, yuzKat, yuzTik, yuzDurum } from './yuz31.js'; export { yuzKat, yuzTik, yuzDurum };
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { MeshoptSimplifier } from 'meshoptimizer';
import { bossVein, dressBoss } from './boss.js';
import { limbPre, limbPost } from './phys.js';
import { MONSTERS, PETS, LOOK, parseLook, RACE_SKIN, RACES, SKILLS, SKCLS } from '../shared/data.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { B31, IRK, oran, durus, imza } from './beden31.js';
import { forgeWeapon, forgeShield, setForgeMats, initWep, realWep } from './forge.js';

// v25: KayKit süsleri yerine tek kasvetli paket (tools/gt/v25_props.py → assets/props.glb; düğüm adı = süs adı) + aynı işlevli Poly Haven modelleri
const ALIAS = { barrel_large: ['wine_barrel_01', 2], barrel_small: ['wine_barrel_01', 1.3], keg: ['wooden_barrels_01', 2], crates_stacked: ['wooden_crate_01', 1.7], box_stacked: ['wooden_military_crate', 1.5], chest: ['treasure_chest', 1.5], chest_gold: ['treasure_chest', 1.7], table_long_decorated_A: ['WoodenTable_01', 1.6], stool: ['wooden_stool_02', 1], shelves: ['wooden_bookshelf_worn', 3.8] };
/** v25: sadeleştirilmiş modellerin doku koordinatı 12 bitlik değerle 16 bitlik alana yazılmış → dokunun %6'sı bütün modele geriliyordu (dümdüz, köşeli kayalar) */
const fixUV = root => root.traverse(o => { const u = o.isMesh && o.geometry.attributes.uv; if (!u || !u.normalized || o.geometry.userData.uvx) return; o.geometry.userData.uvx = 1; let mx = 0; for (let i = 0; i < u.count; i++) mx = Math.max(mx, u.getX(i), u.getY(i)); if (mx > .0626 || mx <= 0) return; const F = new Float32Array(u.count * 2); for (let i = 0; i < u.count; i++) { F[i * 2] = u.getX(i) * 65535 / 4095; F[i * 2 + 1] = u.getY(i) * 65535 / 4095; } o.geometry.setAttribute('uv', new THREE.BufferAttribute(F, 2)); });
/** v25 kafatası: yontulmuş yoğun küre — göz/burun çukuru, elmacık, şakak, diş sırası; aynı boyut ve taban */
function skullProp() { const b = A.propBox.hb_skull; if (!b) return; const g = new THREE.IcosahedronGeometry(1, 6), P = g.attributes.position, v = new THREE.Vector3(), C = new Float32Array(P.count * 3), D = (x, y, z) => new THREE.Vector3(x, y, z).normalize(), ss = THREE.MathUtils.smoothstep;
  const B = [[D(.37, -.06, .93), .034, -.36, 1], [D(-.37, -.06, .93), .034, -.36, 1], [D(0, -.36, .93), .010, -.2, .9], [D(.66, -.3, .7), .03, .1, 0], [D(-.66, -.3, .7), .03, .1, 0], [D(.9, 0, .42), .07, -.1, .15], [D(-.9, 0, .42), .07, -.1, .15], [D(.3, .2, .93), .03, .06, 0], [D(-.3, .2, .93), .03, .06, 0]];
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); let r = 1, dk = 0; for (const [c, w, h, k] of B) { const e = Math.exp(-v.distanceToSquared(c) / w); r += h * e; dk = Math.max(dk, k * e); } const lo = Math.max(0, -v.y), f = ss(v.z, -.2, .6); let x = v.x * r * .74 * (1 - .42 * ss(lo, .25, .85)), y = v.y * r * .8 * (1 - .12 * f), z = v.z * r * (1 - .1 * lo) + lo * .22 * f; if (v.y < -.45) z -= (1 - f) * .2 * v.z;
    const th = ss(lo, .5, .58) * (1 - ss(lo, .74, .82)) * ss(v.z, .25, .45); dk = Math.max(dk, th * (Math.abs(Math.sin(v.x * 26)) < .34 ? .85 : lo > .63 && lo < .68 ? .8 : .1)); z -= th * .03; const st = .78 + .22 * Math.sin(v.x * 5 + v.y * 7) * Math.sin(v.z * 6 + 1), k = (1 - dk * .94) * st * (1 - .35 * lo); C[i * 3] = .36 * k; C[i * 3 + 1] = .3 * k; C[i * 3 + 2] = .22 * k; P.setXYZ(i, x, y, z); }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.deleteAttribute('uv'); g.deleteAttribute('normal'); const q = mergeVertices(g, 1e-4); q.computeVertexNormals(); q.computeBoundingBox(); const k = (b.max.y - b.min.y) / (q.boundingBox.max.y - q.boundingBox.min.y); q.scale(k, k, k); q.translate(0, b.min.y - q.boundingBox.min.y * k, 0);
  const m = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: .82 })), w = new THREE.Group(); m.castShadow = m.receiveShadow = true; w.add(m); A.props.hb_skull = w; A.propBox.hb_skull = new THREE.Box3().setFromObject(w); }
function aliasProps() { skullProp(); for (const k in ALIAS) { const [n, h] = ALIAS[k], src = A.props['ph_' + n], b = A.propBox['ph_' + n]; if (!src) continue; const g = new THREE.Group(), c = src.clone(true), sc = h / Math.max(.05, b.max.y - b.min.y), mid = b.getCenter(new THREE.Vector3()); c.scale.multiplyScalar(sc); c.position.set(-mid.x * sc, -b.min.y * sc, -mid.z * sc); g.add(c); g.updateMatrixWorld(true); A.props[k] = g; A.propBox[k] = new THREE.Box3().setFromObject(g); } }
// karakterlerin üzerindeki aksesuar/silah düğümleri (varsayılan gizli, tanıma göre gösterilir)

export const A = { ok: false, chars: {}, props: {}, weapons: {}, hero: false, propBox: {}, um: {} };
const HERO = {}, HCLIPS = {}; A.H = HERO;
let D_WINGS = {}; export function setWingDefs(W) { D_WINGS = W; }
const sane = n => n.replace(/[\s.\[\]:\/]/g, '');

// Poly Haven (CC0) doğa/eşya modelleri ve Leonhart kale eşyaları (CC0)
export const PH18 = [ 'wooden_military_crate', 'GothicBed_01', 'gothic_statue', 'gothic_coffee_table', 'ornate_medieval_dagger', 'hatchet', 'wooden_axe_02', 'wooden_axe_03', 'wooden_handle_saber', 'wooden_lantern_01', 'wooden_bowl_01', 'wooden_hammer_01', 'rusted_spade_01', 'coast_rocks_05', 'namaqualand_stones_01', 'tree_small_02', 'dead_quiver_branch_02', 'searsia_burchellii', 'searsia_lucida', 'island_tree_02']; // v18 Poly Haven (CC0)
export const PH19 = ['WoodenTable_03', 'book_encyclopedia_set_01', 'brass_diya_lantern', 'brass_pan_01', 'brass_pot_02', 'brass_vase_03', 'brass_vase_04', 'cannon_01', 'coastal_cliff_04', 'fir_sapling', 'fir_sapling_medium', 'fir_tree_01', 'grass_bermuda_01', 'ladder_sectioned_01', 'large_castle_door', 'large_iron_gate', 'modular_fort_01', 'pine_sapling_medium', 'pine_tree_01', 'small_wooden_table_01', 'street_rat', 'vintage_wooden_drawer_01', 'weed_plant_02', 'wooden_table_02', ...ENV25]; // v19 Poly Haven modelleri (CC0) — tembel yüklenir (ensurePH)
export const PH19_WILD = ['fir_tree_01', 'pine_tree_01', 'fir_sapling', 'grass_bermuda_01', 'weed_plant_02', 'coastal_cliff_04']; // v25: hiç dikilmeyen çiçekler belleğe boşuna yükleniyordu
export const PH = [...PH18, 'boulder_01', 'namaqualand_boulder_02', 'namaqualand_boulder_03', 'namaqualand_boulder_05', 'namaqualand_cliff_01', 'namaqualand_cliff_02', 'coastal_cliff_02', 'rock_face_01', 'rock_face_02', 'rock_07', 'rock_09', 'stone_01', 'dead_tree_trunk', 'dead_tree_trunk_02', 'tree_stump_01', 'quiver_tree_01', 'root_cluster_02', 'dry_branches_medium_01', 'shrub_02', 'shrub_04', 'wild_rooibos_bush', 'nettle_plant', 'treasure_chest', 'Lantern_01', 'wooden_crate_01', 'wooden_crate_02', 'wooden_bucket_01', 'wicker_basket_01', 'brass_pot_01', 'planter_pot_clay', 'wooden_candlestick', 'wooden_barrels_01', 'wooden_bucket_02', 'wicker_basket_02', 'GothicCabinet_01', 'GothicCommode_01', 'wooden_bookshelf_worn', 'WoodenTable_01', 'wooden_stool_02', 'folding_wooden_stool', 'bull_head', 'horse_head', 'lion_head', 'marble_bust_01', 'kite_shield', 'ornate_medieval_mace', 'ornate_war_hammer', 'antique_estoc', 'wooden_axe', 'brass_vase_01', 'brass_vase_02', 'rock_moss_set_01', 'rock_moss_set_02', 'tree_stump_02', 'root_cluster_01', 'moss_01', 'fern_02', 'coast_rocks_01', 'namaqualand_boulder_04', 'namaqualand_boulder_06', 'dead_quiver_trunk', 'dead_quiver_branch_01', 'shrub_03', 'grass_medium_02', 'wine_barrel_01'];
const PH_VL = [ 'searsia_burchellii', 'dead_quiver_branch_02', /* v22: v19 serpme modelleri (üçgen bütçesi) */ 'boulder_01', 'coastal_cliff_02', 'dead_tree_trunk', 'dead_tree_trunk_02', 'dry_branches_medium_01', 'namaqualand_boulder_02', 'namaqualand_boulder_03', 'namaqualand_boulder_05', 'namaqualand_cliff_01', 'namaqualand_cliff_02', 'nettle_plant', 'quiver_tree_01', 'rock_07', 'rock_09', 'rock_face_01', 'rock_face_02', 'root_cluster_02', 'shrub_02', 'shrub_04', 'stone_01', 'tree_stump_01', 'wild_rooibos_bush'];
export const CASTLE = ['pottery_updraft_kiln', 'dairy_lever_cheese_press', 'laundry_wash_tub', 'courtyard_post_dovecote', 'pantry_rotary_quern', 'spinning_great_wheel', 'apiary_straw_skep', 'bakery_kneading_trough'];
let KTX = null;
export function initLoaders(R) { if (KTX || !R) return; KTX = new KTX2Loader().setTranscoderPath('basis/'); try { KTX.detectSupport(R); } catch (e) { KTX = null; } yuzKur(KTX); }
const TEXC = {};
/** v25 bellek: GPU'ya yüklenen sıkıştırılmış dokunun RAM kopyası bırakılır (aynı veri iki kez tutuluyordu) */
const freeMips = t => { if (t && t.isCompressedTexture) t.onUpdate = () => { t.mipmaps = t.mipmaps.map(m => ({ width: m.width, height: m.height, data: null })); t.onUpdate = null; }; return t; };
/** v25 doku akıtma: süs modellerinin dokuları açılışta değil, model o bölgede ilk kullanıldığında yüklenir; iki bölge kullanılmayan boşaltılır. Görüntü aynı, bellek bölge kadar */
const LZS = new Map(), LZG = {}, LZI = {}; let LZQ = [], LZN = 0;
const lazyTex = url => parser => ({ name: 'KHR_texture_basisu', loadTexture(i) { const d = parser.json.textures[i], e = d.extensions && d.extensions.KHR_texture_basisu; if (!e) return null; const t = new THREE.CompressedTexture([], 1, 1), s = (parser.json.samplers || [])[d.sampler] || {}, W = { 33071: THREE.ClampToEdgeWrapping, 33648: THREE.MirroredRepeatWrapping }; t.flipY = false; t.wrapS = W[s.wrapS] || THREE.RepeatWrapping; t.wrapT = W[s.wrapT] || THREE.RepeatWrapping; t.userData.lz = [url, e.source]; return Promise.resolve(t); } });
const lzSlot = async f => { while (LZN >= 6) await new Promise(r => setTimeout(r, 8)); LZN++; try { return await f(); } finally { LZN--; } };
const lzImg = (url, i) => LZI[url + i] ||= lzSlot(async () => { const b = await (LZG[url] ||= fetch(url).then(r => { if (!r.ok) throw Error(url + ' ' + r.status); return r.arrayBuffer(); })), n = new DataView(b).getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n))), v = j.bufferViews[j.images[i].bufferView], o = 28 + n + (v.byteOffset || 0); return new Promise((ok, no) => KTX.parse(b.slice(o, o + v.byteLength), ok, no)); });
export function texNeed(root) { root.traverse(o => { if (o.material) for (const m of [].concat(o.material)) for (const k in m) { const t = m[k]; if (!t || !t.isTexture || !t.userData.lz) continue; const S = LZS.get(t); if (S) { S.g = TEXG; continue; } if (!(t.mipmaps || []).length) t.version = 0; /* yükleyicinin kopyaladığı boş doku 'hazır' sayılıp çizimi düşürüyordu */ LZS.set(t, { g: TEXG });
  LZQ.push(lzImg(...t.userData.lz).then(r => { if (!LZS.has(t)) return; t.format = r.format; t.type = r.type; t.minFilter = r.minFilter; t.magFilter = r.magFilter; const M = r.mipmaps.slice(); if (A.lowq && M.length > 9 && M[0].width >= 1024) M.shift(); /* Optimum: süs dokusunun en üst katmanı bu kamerada hiç örneklenmez → bellek 1/4 */ t.image = { width: M[0].width || r.image.width, height: M[0].height || r.image.height }; t.mipmaps = M; freeMips(t); t.needsUpdate = true; }).catch(e => { LZS.delete(t); console.warn('doku yüklenemedi', t.userData.lz, e); })); } }); }
/** bölge kurulunca: bekleyen dokular bitince ara tamponlar bırakılır */
export function texFlush() { const q = LZQ; LZQ = []; return Promise.all(q).then(() => { if (!LZQ.length) { for (const k in LZG) delete LZG[k]; for (const k in LZI) delete LZI[k]; } }); }
/** Poly Haven PBR doku seti (diff/nor/rough, KTX2). Döndürür: Promise<{map, normalMap, roughnessMap}> */
// dokusu henüz gelmemiş malzeme (0 örneklenir) ayna gibi parlayıp beyaz patlama yapıyordu: 0 pürüz = mat say
THREE.ShaderChunk.map_fragment = THREE.ShaderChunk.map_fragment.replace('diffuseColor *= sampledDiffuseColor;', '#ifdef STANDARD\n if (sampledDiffuseColor.r + sampledDiffuseColor.g + sampledDiffuseColor.b < .0004) sampledDiffuseColor.rgb = vec3(.05, .043, .036); /* doku yoldayken simsiyah leke yerine koyu toprak */\n#endif\n diffuseColor *= sampledDiffuseColor;');
THREE.ShaderChunk.roughnessmap_fragment = THREE.ShaderChunk.roughnessmap_fragment.replace('roughnessFactor *= texelRoughness.g;', 'roughnessFactor *= texelRoughness.g > .004 ? texelRoughness.g : 1.;');
const TEXU = {}; let TEXG = 0;
/** v18 bellek: her bölge girişinde çağrılır; son iki bölgede kullanılmayan doku setlerini GPU'dan atar (48 yeni setle bellek birikmesin) */
/** V30 bayt sınırı: tahmini doku belleği (sıkışık biçim ≈ 1 bayt/piksel + alt katmanlar) sınırı aşınca önceki bölgenin dokusu da bekletilmez */
export const texMB = () => { let n = 0; for (const [t] of LZS) n += (t.image?.width || 0) * (t.image?.height || 0); for (const id in TEXS) if (TEXC[id]) n += TEXS[id]; return n * 1.34 / 1048576; }; const TEXS = {};
export function texEvict() { TEXG++; const SG = texMB() > (A.lowq ? 150 : A.hd ? 420 : 280) ? TEXG : TEXG - 1; for (const [t, S] of LZS) if (S.g < SG) { LZS.delete(t); t.dispose(); t.version = 0; t.mipmaps = []; } for (const id in TEXC) if ((TEXU[id] ?? -9) < SG) { const p = TEXC[id]; delete TEXC[id]; p.then(t => { if (t) for (const k in t) t[k] && t[k].dispose && t[k].dispose(); }); } }
export function pbrSet(id, rep = 1) {
  if (!KTX) return Promise.resolve(null); TEXU[id] = TEXG;
  return TEXC[id] ||= Promise.all(['diff', 'nor', 'rough'].map(k => (A.hd ? KTX.loadAsync(`assets/tex2k/${id}_${k}.ktx2`).catch(() => KTX.loadAsync(`assets/tex/${id}_${k}.ktx2`)) : KTX.loadAsync(`assets/tex/${id}_${k}.ktx2`)) /* 2K yoksa 1K'ya düş: normal/pürüz eksik kalmasın */.then(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = A.hd ? 8 : 4; if (k !== 'diff') t.colorSpace = THREE.NoColorSpace; return freeMips(t); }).catch(() => null)))
    .then(([map, normalMap, roughnessMap]) => { TEXS[id] = [map, normalMap, roughnessMap].reduce((a, t) => a + (t ? t.image.width * t.image.height : 0), 0); return map ? { map, normalMap, roughnessMap } : null; });
}
export async function loadAssets(onProg, R, hd, lean) {
  if (A.ok || A.loading) return A.loading;
  initLoaders(R); A.hd = !!hd; // Ultra: 2K dokular, HD kahraman, sadeleştirilmemiş eşyalar
  const HD = A.hd ? '_hd' : '', PHD = A.hd && !lean ? '_hd' : ''; // telefon: eşya/kale modelleri 1K (bellek ~1 GB → ~0,3 GB); zemin 2K ve kahraman HD kalır
  const L = new GLTFLoader(), jobs = []; L.setMeshoptDecoder(MeshoptDecoder); if (KTX) L.setKTX2Loader(KTX); LZL = L; LZD = PHD; const wl = initWep(L, A.lowq); initEsya(L, A.lowq); loadArt(L); const lazyL = url => { if (!KTX) return L; const q = new GLTFLoader(); q.setMeshoptDecoder(MeshoptDecoder); q.setKTX2Loader(KTX); q.register(lazyTex(url)); return q; }; LZF = lazyL;
  for (const n of PH) jobs.push(['p', 'ph_' + n, `assets/ph${PHD}/${n}.glb`]);
  if (A.hd && !lean) for (const n of PH) jobs.push(['p', 'phlo_' + n, `assets/ph/${n}.glb`]); // telefonda yok: HD model gölgeyi de çizer (bellek)
  for (const n of PH_VL) jobs.push(['p', 'phvl_' + n, `assets/ph_lo/${n}.glb`]); // çok kopyalı dağıtım için sadeleştirilmiş (%20 üçgen) sürüm // Ultra: gölge için hafif kopya (gölge geçişi 3-4 kat ucuz)
  for (const n of CASTLE) jobs.push(['p', 'cs_' + n, `assets/castle${PHD}/${n}.glb`]);
  jobs.push(['k', '', 'assets/props.glb']);
  const HV = A.lowq && !hd ? '_lo' : ''; /* zayıf cihaz: %47 üçgenli sade kahraman (kasabada 16 insan 1M üçgen ediyordu) */
  jobs.push(['h', 'm', `assets/hero/m${HV}.glb`], ['h', 'f', `assets/hero/f${HV}.glb`]);
  const clipsP = Promise.all(['anims', 'anims2'].map(n => fetch(`assets/hero/${n}.json`).then(r => r.json()))).then(L => { const a = L.flat(); for (const c of a) { const cl = THREE.AnimationClip.parse(c); cl.tracks = cl.tracks.filter(t => !t.name.endsWith('.scale')); HCLIPS[c.name] = cl; } } /* ölçek izleri yok: ırk kemik ölçekleri (ork omuz, elf ince) animasyonda kalsın */).catch(e => console.warn('anim', e));
  let done = 0;
  // v18 bellek: ~300 model aynı anda yükleniyordu (günlük 12: telefon yükleme sırasında DÜŞÜK BELLEK) → en çok 6 eşzamanlı
  const pool = (arr, n, fn) => { let i = 0; const w = async () => { while (i < arr.length) { const j = arr[i++]; await fn(j); } }; return Promise.all(Array.from({ length: n }, w)); };
  A.loading = wl.then(() => pool(jobs, 6, async ([t, key, url]) => {
    try {
      const g = await (t === 'p' ? lazyL(url) : L).loadAsync(url); if (t === 'p' && key.startsWith('ph_')) await slim(g.scene);
      g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = 4; } });
      if (t === 'h') { const hs = { parts: {} }; let sk = null; const ms = []; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isSkinnedMesh) { ms.push(o); sk ||= o.skeleton; } }); // v25: gerçekçi kahraman — parçalar düz dizilere çevrilir, görünüme göre malzeme başına tek ağda birleşir
        for (const o of ms) { const n = o.name.replace(/_\d+$/, ''), q = o.geometry, A_ = q.attributes, N = A_.position.count, mt = o.material.name, r = { mat: mt, n: N, pos: new Float32Array(N * 3), nor: new Int8Array(N * 3), uv: new Float32Array(N * 2), col: new Float32Array(N), si: new Uint8Array(N * 4), sw: new Uint8Array(N * 4), idx: q.index.array };
          for (let i = 0; i < N; i++) { r.pos[i * 3] = A_.position.getX(i); r.pos[i * 3 + 1] = A_.position.getY(i); r.pos[i * 3 + 2] = A_.position.getZ(i); r.nor[i * 3] = A_.normal.getX(i) * 127; r.nor[i * 3 + 1] = A_.normal.getY(i) * 127; r.nor[i * 3 + 2] = A_.normal.getZ(i) * 127; r.uv[i * 2] = A_.uv.getX(i); r.uv[i * 2 + 1] = A_.uv.getY(i); r.col[i] = A_.color.getX(i);
            let k = 255; const W = [A_.skinWeight.getX(i), A_.skinWeight.getY(i), A_.skinWeight.getZ(i), A_.skinWeight.getW(i)].map(v => Math.round(v * 255)); k -= W[0] + W[1] + W[2] + W[3]; W[0] += k; r.sw.set(W, i * 4); r.si[i * 4] = A_.skinIndex.getX(i); r.si[i * 4 + 1] = A_.skinIndex.getY(i); r.si[i * 4 + 2] = A_.skinIndex.getZ(i); r.si[i * 4 + 3] = A_.skinIndex.getW(i); }
          if (n === 'Skin_Torso') { // V30: pantolonun arkası düşük kesik, kalça açıkta kalıyordu → gövdenin bel altı kumaş, üstüne deri kemer; alttaki deri içeri çekilir
            const seri = (mat, alt, ust, kal) => { const p = r.pos.slice(), id = []; for (let i = 0; i < N * 3; i++) if (i % 3 !== 1) p[i] += r.nor[i] / 127 * kal; for (let i = 0; i < r.idx.length; i += 3) { const y = [0, 1, 2].map(k => r.pos[r.idx[i + k] * 3 + 1]); if (Math.max(...y) < ust && Math.min(...y) > alt) id.push(r.idx[i], r.idx[i + 1], r.idx[i + 2]); } return { ...r, mat, pos: p, idx: new r.idx.constructor(id) }; };
            hs.parts.Bel = [seri('Cloth', 0, 1.06, .009), seri('Leather', .985, 1.07, .017)]; for (let i = 0; i < N * 3; i += 3) { const d = Math.min(1, Math.max(0, (1.03 - r.pos[i + 1]) / .03)) * .012; for (let k = 0; k < 3; k += 2) r.pos[i + k] -= r.nor[i + k] / 127 * d; } }
          (hs.parts[n] ||= []).push(r); if (key === 'm' || mt === 'Skin') (hs.mats ||= {})[mt] ||= o.material; o.removeFromParent(); }
        const hd = hs.parts.Skin_Head[0]; let top = 0; for (let i = 1; i < hd.pos.length; i += 3) top = Math.max(top, hd.pos[i]); if (key === 'm') setForgeMats(hs.mats); HERO[key] = Object.assign(hs, { scene: g.scene, h: top, names: sk.bones.map(b => b.name), inv: sk.boneInverses }); { /* V30: miğfer altı saç. Açık = arkası açık taç, Kask = yalnız siperin altında kalan ense */ const H = hs.parts.Hair_Buzzed || hs.parts.Hair_Short || []; hs.parts.Hair_Acik = H; { let cx = 0, cz = 0, c = 0; for (let i = 0; i < hd.pos.length; i += 3) if (hd.pos[i + 1] > top - .1) { cx += hd.pos[i]; cz += hd.pos[i + 2]; c++; } cx /= c; cz /= c; const y0 = top - .125; hs.parts.Skin_HeadK = hs.parts.Skin_Head.map(r => { const p = r.pos.slice(); for (let i = 0; i < p.length; i += 3) { const k = Math.min(1, Math.max(0, (p[i + 1] - y0) / .03)); if (k) { p[i] += (cx - p[i]) * .2 * k; p[i + 2] += (cz - p[i + 2]) * .2 * k; p[i + 1] -= (p[i + 1] - y0) * .25 * k; } } return { ...r, pos: p }; }); } /* kafatası çeliği delip çıkıyordu */ hs.parts.Hair_Kask = H.map(r => { const id = []; for (let i = 0; i < r.idx.length; i += 3) if ([0, 1, 2].every(k => r.pos[r.idx[i + k] * 3 + 1] < top - .115)) id.push(r.idx[i], r.idx[i + 1], r.idx[i + 2]); return { ...r, idx: new r.idx.constructor(id) }; }); } hs.parts.Head_robe = hood(hs, key === 'f' ? -.055 : 0, { mat: 'Cloth', trim: 'trim', on: .03, uc: .012 }); hs.parts.Head_leather = hood(hs, key === 'f' ? -.055 : 0, { mat: 'Cloth2', trim: 'Leather', on: .012, uc: .03 }); }
      else if (t === 'k') { g.scene.updateMatrixWorld(true); for (const o of [...g.scene.children]) { const w = new THREE.Group(); w.add(o); w.updateMatrixWorld(true); A.props[o.name] = w; A.propBox[o.name] = new THREE.Box3().setFromObject(w); } }
      else { if (/^ph(vl|lo)_/.test(key)) fixUV(g.scene); g.scene.updateMatrixWorld(true); A.props[key] = g.scene; const bb = new THREE.Box3().setFromObject(g.scene); A.propBox[key] = bb; }
    } catch (e) { console.warn('model yüklenemedi', url, e); }
    done++; onProg && onProg(done / jobs.length);
  })).then(() => clipsP).then(() => { if (HERO.m && HCLIPS.Jog_Fwd_Loop) HCLIPS.Jog_Fwd_Loop = tightenRun(HCLIPS.Jog_Fwd_Loop, HERO.m.scene); aliasProps(); A.hero = !!(HERO.m && HCLIPS.Idle_Loop); A.ok = A.hero; return A.ok; });
  return A.loading;
}
// v19 tembel model yükleme: yeni Poly Haven modelleri açılışta değil, yalnız gerektiği bölgeye girerken yüklenir; o bölgede gerekmeyenler bellekten atılır
// (telefon belleği: açılışta topluca yüklemek ~90 MB ek ekran belleği demekti)
let LZF, LZL = null, LZD = ''; const LZ = {};
/** v25: tarama süs modelleri 7000 üçgendi (ekranda 30 piksellik kâse bile). Yüklenirken hata sınırlı sadeleşir: köşeler, UV ve dokular aynı, yalnız dizin kısalır. Yaprak/ot (alfa) ve Ultra dokunulmaz */
let SIMP = false; MeshoptSimplifier.ready.then(() => { SIMP = MeshoptSimplifier.supported; }).catch(() => { });
/** v25: canavar modelleri bölge bölge yüklenir (açılışta hepsi değil): türler → gereken dosyalar; keep verilirse listede olmayanlar bellekten atılır */
const UMP = {};
/* v29: kaynağında sonu donuk T-poz olan klipler (tools/film/klip29.mjs ölçer): yalnız hareketli bölüm kalır. zombi koşusunun %78'i heykeldi */
const KES = { oga_cityzombie: { Run: .222, Attack: .6, Hit: .5 }, obv_brainspider: { Attack: .5 } };
function loadUM(key) { const url = `assets/mon/${key}.glb`; return LZL.loadAsync(url).then(g => { const clips = {}; for (const c of g.animations) { c.name = c.name.replace(/^.*\|/, ''); clips[c.name] = c; const k = KES[key]?.[c.name]; if (k) { c.duration *= k; c.trim(); } }
    g.scene.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; for (const m of [].concat(o.material)) { if (m.map) m.map.anisotropy = 4; for (const k in m) m[k] && m[k].isTexture && freeMips(m[k]); } });
    let box = new THREE.Box3(); g.scene.updateMatrixWorld(true); if (/^o(ga|bv)_/.test(key)) box.setFromObject(g.scene, true); /* kesin (kemik dönüşümlü) ölçüm: Mixamo/Blender iskelet ölçeği */ else g.scene.traverse(o => { if (o.isSkinnedMesh) { o.computeBoundingBox(); box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld)); } else if (o.isMesh) box.union(new THREE.Box3().setFromObject(o)); });
    A.um[key] = { scene: g.scene, clips, h: Math.max(1e-3, box.max.y - box.min.y) /* küçük birimle dışa aktarılmış iskelet de doğru boya gelsin */, minY: box.min.y }; }).catch(e => { console.warn('canavar yüklenemedi', key, e); delete UMP[key]; }); }
export function ensureUM(types, evict) { if (!LZL) return Promise.resolve(); const need = new Set(types.map(t => MON_DEF[t] && MON_DEF[t].um).filter(Boolean));
  if (evict) for (const k in A.um) if (!need.has(k)) { A.um[k].scene.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); for (const m of [].concat(o.material)) { for (const q in m) if (m[q] && m[q].isTexture) { m[q].dispose(); m[q].version = 0; } m.dispose(); } }); delete A.um[k]; delete UMP[k]; }
  return Promise.all([...need].map(k => UMP[k] ||= loadUM(k))); }
export const umWait = type => { const d = MON_DEF[type]; return A.ok && !!d && !A.um[d.um]; };
/** dizini hata sınırıyla kısaltır (köşe verisi, UV, kemik ağırlığı aynı) */
function thin(g, ratio, err) { const P = g.attributes.position, n = g.index ? g.index.count : 0; if (!SIMP || n < 900 || g.userData.slim) return; const f = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { f[i * 3] = P.getX(i); f[i * 3 + 1] = P.getY(i); f[i * 3 + 2] = P.getZ(i); }
  const [ix] = MeshoptSimplifier.simplify(new Uint32Array(g.index.array), f, 3, Math.ceil(n * ratio / 3) * 3, err); if (ix.length > 90) g.setIndex(new THREE.BufferAttribute(P.count > 65535 ? ix : new Uint16Array(ix), 1)); g.userData.slim = 1; }
const slim = async root => { root.traverse(o => { for (const m of [].concat(o.material || [])) if (m.transmission) { m.transmission = 0; if (/glass|wine|lens/.test(m.name)) { m.transparent = true; m.opacity = .6; } } }); /* transmission (cam) three'ye bütün sahneyi ikinci kez çizdirir + tam ekran hedef açar */ if (A.hd || !MeshoptSimplifier.supported) return; await MeshoptSimplifier.ready; SIMP = true; const L = []; let T = 0; root.traverse(o => { if (o.isMesh && o.geometry.index) { T += o.geometry.index.count; if (!o.material.alphaTest && !o.material.transparent) L.push(o); } }); if (T < 9000) return;
  for (const o of L) thin(o.geometry, 7200 / T, .008); };
/** keep: yalnız ekle; yoksa listede olmayan modeller bellekten atılır (bölge girişi) */
export function ensurePH(names, keep) { if (!LZL) return Promise.resolve(); const need = new Set(names.filter(n => PH19.includes(n)));
  if (!keep) for (const n of PH19) if (!need.has(n) && A.props['ph_' + n]) { A.props['ph_' + n].traverse(o => { if (o.isMesh) { o.geometry.dispose(); for (const m of [].concat(o.material)) { for (const k in m) if (m[k] && m[k].isTexture) { LZS.delete(m[k]); m[k].dispose(); m[k].version = 0; m[k].mipmaps = []; } m.dispose(); } } }); delete A.props['ph_' + n]; delete A.propBox['ph_' + n]; delete LZ[n]; }
  return Promise.all([...need].map(n => LZ[n] ||= (u => LZF(u).loadAsync(u))(n.startsWith('e_') ? `assets/env/${n}.glb` : `assets/ph${LZD}/${n}.glb`).then(async g => { await slim(g.scene); g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = 4; } }); g.scene.updateMatrixWorld(true); A.props['ph_' + n] = g.scene; A.propBox['ph_' + n] = new THREE.Box3().setFromObject(g.scene); }).catch(e => console.warn('model yüklenemedi', n, e)))); }

// ---------- karakter tanımları ----------
const CLASS_DEF = {
  barb: { model: 'Barbarian', show: ['Barbarian_Cape'], idle: '2H_Melee_Idle' },
  sorc: { model: 'Mage', show: ['Mage_Cape'] },
  alch: { model: 'Mage', show: ['Mage_Cape'] },
  hunter: { model: 'Rogue_Hooded', show: ['Rogue_Cape'] },
  plague: { model: 'Knight', show: ['Knight_Cape'] },
};
export const MON_DEF = {
  // v25: oyuncak/çizgi film modeli yok; her tür gerçekçi model (oga_/pbr_/unv_/zad_) ya da gerçekçi insan (MON_HERO)
  spider: { um: 'obv_spider', h: 1.15 }, brainspider: { um: 'obv_brainspider', h: .85, tint: 0xb8a8a0 }, plaguerat: { um: 'b29_sican', h: .95 }, worm: { um: 'obv_worm', h: .48, tint: 0xd0c0b8 }, werewolf: { um: 'obv_werewolf', h: 2.1 }, horror: { um: 'obv_horror', h: 2.15 }, goblin: { um: 'b29_goblin', h: 1.75 }, drakee: { um: 'obv_drakee', h: 1.4, tint: 0xd8ccc0 }, lavaman: { um: 'b29_koradam', h: 2.3 }, hellhound: { um: 'obv_hellhound', h: 1.6, ry: Math.PI / 2 }, cyclops: { um: 'b29_tepegoz', h: 2.2 }, clawzombie: { um: 'obv_clawzombie', h: 1.9 }, // v25 yeni türler
  c_kurt: { um: 'b29_kurt_kul', h: 1.1 }, c_seytan: { um: 'b29_iblis', h: 2.0 },
  hound: { um: 'b29_kurt_tazi', h: .95 }, skeleton: { um: 'b29_iskelet', h: 2.28 }, skelarcher: { um: 'b29_iskelet_okcu', h: 2.22 },
  zombie: { um: 'b29_olu' }, ghoul: { um: 'b29_olu_les' }, spikyblob: { um: 'unv_dretch', h: .8 }, bee: { um: 'unv_mantis', h: .8, tint: 0xb8e090 }, dino: { um: 'unv_marauder', h: 1.2 },
  bonepriest: { um: 'b29_iskelet_rahip', h: 2.4 }, blobwizard: { um: 'b29_iskelet_rahip', h: 2.25, tint: 0x9ab070 }, tribal: { um: 'b29_saman', h: 2.7 },
  demon: { um: 'b29_iblis', h: 2.15 }, bluedemon: { um: 'b29_iblis_ayaz', h: 2.25 }, imp: { um: 'b29_iblis_cin', h: 1.75 },
  monkroose: { um: 'unv_tyrant', h: 1.7, tint: 0xc0a080 }, yeti: { um: 'b29_ayi', h: 1.62 }, ormandevi: { um: 'b29_ormandevi', h: 3.3 }, ayipost: { um: 'b29_ayi_post', h: 2.3 }, golem: { um: 'b29_golem', h: 2.1 }, dragonling: { um: 'b29_ejder', h: 1.4 },
  gravetroll: { um: 'b29_trol', h: 2.1 }, minotaur: { um: 'b29_minotor', h: 2.35 }, bonegolem: { um: 'b29_kemik', h: 2.15 }, firegolem: { um: 'b29_golem_ates', h: 2.15 }, icegolem: { um: 'b29_golem_buz', h: 2.15 }, lichlord: { um: 'b29_iskelet_rahip', h: 2.6, tint: 0xa890c8 },
  ghost: { um: 'b29_iskelet', h: 2.2, wraith: 0x0c1c30, tint: 0x5c6878 }, ghostskull: { um: 'b29_iskelet_rahip', h: 2.3, wraith: 0x08201c, tint: 0x566a64 }, squidle: { um: 'b29_iskelet_rahip', h: 2.15, wraith: 0x180a2a, tint: 0x5e5068 }, whirl: { um: 'oga_thinzombie', h: 1.8, wraith: 0x16161c, tint: 0x6c6c78 },
  butcher: { um: 'b29_gorvan', h: 2.25 }, bonequeen: { um: 'b29_ysolde', h: 2.35 }, azgarath: { um: 'b29_azgarath', h: 2.25 }, frostking: { um: 'b29_hrimvald', h: 2.3 },
  mushking: { um: 'b29_mantar', h: 2.15, yig: 1 /* ölünce yatmaz: dizleri üstünde kendi şapkasının altına yığılır (yatınca dev şapka zemine gömülüyordu) */ }, ashking: { um: 'b29_moragh', h: 2.15 }, warlord: { um: 'b29_savas_agasi', h: 2.1 }, ashdragon: { um: 'b29_vorthax', h: 1.95 }, raidboss: { um: 'b29_malgor', h: 1.75 },
};

const UM_AN = { b29: { idle: 'Idle', walk: 'Walk', run: 'Run', death: 'Death', hit: ['Hit', 'Hit'], atk: 'Attack', stun: 'Hit', sk: null }, obv: { idle: 'Idle', walk: 'Walk', run: 'Run', death: 'Death', hit: ['Hit', 'Hit'], atk: 'Attack', stun: 'Hit', sk: null }, oga: { idle: 'Idle', walk: 'Walk', run: 'Run', death: 'Death', hit: ['Hit', 'Hit'], atk: 'Attack', stun: 'Hit', sk: null }, unv: { idle: 'Idle', walk: 'Walk', run: 'Run', death: 'Death', hit: ['Hit', 'Hit'], atk: 'Attack', stun: 'Hit', sk: null }, zad: { idle: 'Idle', walk: 'Walk', run: 'Run', death: 'Death', hit: [], atk: 'Attack', stun: 'Idle', sk: null }, pbr: { idle: 'Idle', walk: 'Walk', run: 'Run', death: 'Death', hit: [], atk: 'Attack', stun: 'Idle', sk: null } };
export const hasGltfMonster = type => { const d = MON_DEF[type]; return A.ok && (d ? !!A.um[d.um] : !!MON_HERO[type] && A.hero); }; // v25: kutu adam yedeği yalnız varlıklar hiç yüklenemezse
/** v27 kül postu: sarı/kahve tüy → soğuk kül grisi, sırtı is karası, tüy uçlarında sönük köz */
/** v28: sunucu hasarı hamleden .38 sn sonra işler; klip, pençenin değdiği kare o ana düşecek hızda oynar */
export const atkDurOf = type => { const f = ADIM[MON_DEF[type]?.um + ' @']; return f ? Math.max(.5, Math.min(1.25, .37 / f)) : 0; };
function ashen(m) { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  { float L = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(vec3(L) * vec3(.93, .97, 1.04), diffuseColor.rgb, .12) * (.45 + 7. * L); }`); }; m.customProgramCacheKey = () => 'ash'; }
function umBuild(def, height) {
  const src = A.um[def.um]; if (!src) return null; const fam = def.um.split('_')[0], N = { ...UM_AN[fam] }; if (!src.clips.Run) N.run = 'Walk'; if (!src.clips.Hit) { N.hit = []; N.stun = 'Idle'; }
  const root = SkeletonUtils.clone(src.scene), mats = [], tint = def.tint ? new THREE.Color(def.tint) : null;
  root.traverse(o => { if (!o.isMesh) return; if (def.hide && def.hide.some(n => o.name.startsWith(n) || o.parent && o.parent.name.startsWith(n))) { o.visible = false; return; } o.frustumCulled = false; o.castShadow = true; o.material = o.material.clone(); if (tint) o.material.color.multiply(tint); if (def.eyes && canEm(o.material)) { o.material.emissive = new THREE.Color(def.eyes); o.material.emissiveMap = o.material.map; o.material.emissiveIntensity = def.ei || .22; } if (def.ash) ashen(o.material); /* v14 bozulma ışıltısı: dokunun açık yerleri kor gibi yanar */ if (def.wraith) { const m = o.material; m.transparent = true; m.opacity = .62; m.depthWrite = false; if (canEm(m)) m.emissive = new THREE.Color(def.wraith); m.emissiveIntensity = .9; if (fam === 'b29') { m.emissiveMap = m.map; m.emissiveIntensity = 34; } /* v29: kemiğin açık yerleri soğuk ışır, kefen karanlık kalır */ } if (fam === 'b29') { const tk = /akC|wlC/.exec(o.name + (o.parent?.name || '')); if (tk) o.userData[tk[0]] = 1; /* taç / miğfer: dövüşte çıkar */ } if (fam !== 'b29') { o.material.roughness = .85; o.material.roughness = Math.max(.55, o.material.roughness ?? .8); } mats.push(o.material); });
  const wrap = new THREE.Group(), s = height / src.h; root.scale.setScalar(s); if (def.ry) root.rotation.y = def.ry; if (def.oz) root.position.z = def.oz * s; root.position.y = -src.minY * s + (def.wraith ? .35 : 0); wrap.add(root);
  const mixer = new THREE.AnimationMixer(root), d = { idle: N.idle, walk: N.walk, atk: def.atk && src.clips[def.atk] ? def.atk : N.atk };
  wrap.userData = { gltf: true, um: def.um, yig: def.yig, root, mixer, clips: src.clips, def: d, an: N, mats, emis: mats.map(m => [m.emissive.getHex(), m.emissiveIntensity]), cur: null, curName: '', one: null };
  playLoop(wrap, N.idle); return wrap;
}

export function gltfPlayer(cls, race, R, lookStr) { const L = parseLook(lookStr), w = heroBuild(L.g ? 'f' : 'm', { cls, scale: R.scale, race }); if (w) applyLook(w, L); return w; }
export const heroSrc = () => HERO.m;
/** kahramanın aynısı (gölge, kül suret): sınıf/ırk bilgisi ağ kaydında yok, gövdeden okunur */
export const heroCopy = E => { const u = E.mesh.userData, r = RACES[u.race] ? u.race : 'human'; return u.hero ? gltfPlayer(u.cls, r, RACES[r], E.wr || '') : null; };
// ---------- giyilen eşyaya göre görünüm ----------
export const RAR_COL = [0xcfcfcf, 0x4f78ff, 0xffd23a, 0xff7a10, 0xe0b878];
// ---------- gerçekçi kahraman (v25: MakeHuman CC0 gövde, zırhlar tools/gt/hero) ----------
const H_AN = { idle: 'Idle_Loop', walk: 'Walk_Loop', run: 'Jog_Fwd_Loop', death: 'Death01', hit: ['Hit_Chest', 'Hit_Head'], atk: 'Sword_Attack', stun: 'Hit_Head',
  sk: { cleave: 'Sword_Attack', leap: 'Jump_Start', whirl: 'Sword_Attack', warcry: 'Spell_Simple_Enter', quake: 'Sword_Attack', firebolt: 'Spell_Simple_Shoot', k_s_ember: 'Spell_Simple_Shoot', k_b_rend: 'Sword_Attack', k_b_rift: 'Sword_Attack', k_p_blade: 'Sword_Attack', k_c_seal: 'Sword_Attack', k_c_hammer: 'Sword_Attack', k_k_cut: 'Sword_Attack', k_k_harvest: 'Sword_Attack', k_t_static: 'Sword_Attack', k_b_axe: 'Punch_Cross', k_h_roll: 'Punch_Cross', k_p_hook: 'Punch_Cross', k_c_shield: 'Punch_Cross', k_m_kick: 'Punch_Cross', k_k_spear: 'Punch_Cross', k_a_oil: 'Punch_Cross', k_m_palm: 'Punch_Cross', k_m_point: 'Punch_Jab', k_m_hundred: 'Punch_Jab', k_h_spikes: 'Punch_Jab', k_a_keg: 'Punch_Jab', k_h_arrow: 'Pistol_Shoot', k_h_rope: 'Pistol_Shoot', k_h_recall: 'Pistol_Shoot', k_b_howl: 'Spell_Simple_Enter', k_p_flies: 'Spell_Simple_Enter', k_n_hands: 'Spell_Simple_Enter', k_n_raise: 'Spell_Simple_Enter', k_n_ava: 'Spell_Simple_Enter', k_c_ground: 'Spell_Simple_Enter', k_c_oath: 'Spell_Simple_Enter', k_m_bell: 'Spell_Simple_Enter', k_k_pool: 'Spell_Simple_Enter', k_t_twister: 'Spell_Simple_Enter', k_t_sky: 'Spell_Simple_Enter', k_d_roots: 'Spell_Simple_Enter', k_d_pack: 'Spell_Simple_Enter', k_d_forest: 'Spell_Simple_Enter', k_a_gold: 'Spell_Simple_Enter', k_n_wall: 'Spell_Simple_Enter', k_p_pop: 'Spell_Simple_Shoot', k_n_spear: 'Spell_Simple_Shoot', k_k_stake: 'Spell_Simple_Shoot', k_t_rod: 'Spell_Simple_Shoot', k_d_seed: 'Spell_Simple_Shoot', k_d_bear: 'Spell_Simple_Shoot', k_a_spark: 'Spell_Simple_Shoot', k_a_foam: 'Spell_Simple_Shoot', k_p_pool: 'Spell_Simple_Shoot', k_t_leap: 'Roll', k_b_bull: 'Jog_Fwd_Loop', fireball: 'Spell_Simple_Shoot', frostnova: 'Spell_Simple_Enter', teleport: 'Roll', meteor: 'Spell_Simple_Shoot',
    arrow: 'Pistol_Shoot', multishot: 'Pistol_Shoot', vault: 'Roll', trap: 'PickUp_Table', rain: 'Spell_Simple_Shoot', rotblade: 'Sword_Attack', cloud: 'Spell_Simple_Shoot', shieldbash: 'Punch_Cross', shroud: 'Spell_Simple_Enter', pestilence: 'Sword_Attack' } };
const KK_AN = { idle: 'Idle', walk: 'Walking_A', run: 'Running_A', death: 'Death_A', hit: ['Hit_A', 'Hit_B'], atk: '1H_Melee_Attack_Chop', stun: 'Hit_B', sk: null };
const H_IDLE = { barb: 'Sword_Idle', plague: 'Sword_Idle', crusader: 'Sword_Idle', bloodknight: 'Sword_Idle', tempest: 'Sword_Idle' };
export const HAND_FIX = { r: [0, 0, 0], l: [0, 0, 0] }, HAND_POS = { r: [0, 0, 0], l: [0, 0, 0] };
const W_MUL = { 'Kılıç': 1.08, 'Hançer': 1.25, 'Topuz': 1.1, 'Asa': .84 }, W_LEN = { '1H_Sword': .95, '2H_Sword': 1.35, '2H_Axe': .95, '1H_Axe': .75, '2H_Staff': 1.7, '2H_Crossbow': .8, Knife: .38, Spike_Shield: .62 };
A.HF = HAND_FIX; A.HP = HAND_POS;
function heroBuild(g, o = {}) {
  const src = HERO[g] || HERO.m; if (!src || !HERO.m) return null;
  const root = src.scene.clone(true), bones = {}; root.traverse(n => { if (n.isBone) bones[n.name] = n; });
  const wrap = new THREE.Group(), s = 1.95 / src.h; root.scale.setScalar(s); if (o.scale) root.scale.multiply(new THREE.Vector3(...o.scale)); wrap.add(root);
  const mixer = new THREE.AnimationMixer(root), def = { idle: H_IDLE[o.cls] || 'Idle_Loop', atk: 'Sword_Attack' };
  wrap.userData = { gltf: true, hero: true, g: HERO[g] ? g : 'm', root, bones, skel: new THREE.Skeleton(src.names.map(n => bones[n]), src.inv), skins: [], mixer, clips: HCLIPS, def, an: H_AN, mats: [], emis: [], cur: null, curName: '', one: null, cls: o.cls, race: o.race, baseScale: root.scale.clone() };
  playLoop(wrap, o.mon ? def.idle : 'Idle_Loop'); return wrap;
}
const HAIR = { m: [['Hair_Short'], ['Hair_Buzzed'], ['Hair_Long', 'Hair_Beard'], ['Hair_Buzzed', 'Hair_Beard']], f: [['Hair_Long'], ['Hair_Buns'], ['Hair_Short'], ['Hair_Long']] };
/** v25: sınıf → zırh takımı (B gövde, A kol, L bacak, F ayak, P omuz, H baş); eşyanın türü (Cübbe, Plaka Zırh…) bunu değiştirir */
const RB = { B: 'robe', A: 'robe', L: 'robe', F: 'robe', P: 'robe', H: 'robe' }, PT = { B: 'plate', A: 'plate', L: 'plate', F: 'plate', P: 'plate', H: 'plate' }, LT = { B: 'leather', A: 'leather', L: 'leather', F: 'leather', P: 'leather', H: 'leather' };
const CSET = { npc: { ...LT, B: 'leather' }, plate: PT, robe: RB,  barb: { B: 'leather', A: 'plate', L: 'leather', F: 'plate', P: 'leather', H: 'plate' }, crusader: PT, bloodknight: PT, sorc: RB, necro: RB, tempest: RB, plague: RB, hunter: LT, alch: LT, druid: LT, monk: { B: 'robe', A: 'leather', L: 'leather', F: 'leather', P: 'robe', H: 'leather' } };
const BSET = { 'Cübbe': 'robe', 'Plaka Zırh': 'plate', 'Zincir Zırh': 'plate', 'Miğfer': 'plate', 'Kemik Taç': 'plate', 'Kukuleta': 'leather', 'Başlık': 'robe', 'Demir Eldiven': 'plate', 'Pençe': 'plate', 'Demir Çizme': 'plate' };
/** sınıf paleti: [kumaş, ikinci kumaş ve pelerin, çelik, deri] */
const CPAL = { barb: [0x4e1e17, 0x6a2018, 0x8a827a, 0x4c2c22], sorc: [0x342c58, 0x4a2c70, 0xa0a0b4, 0x4a3830], hunter: [0x38322c, 0x5a1414, 0x74747c, 0x4a382c], plague: [0x40462f, 0x343a1c, 0x74745e, 0x382e24], necro: [0x26242a, 0x163a30, 0x5c5c62, 0x302826], crusader: [0x7a7060, 0x9a8660, 0xd0ccc2, 0x6a5038], monk: [0x7a4e1c, 0x8a662e, 0xa09070, 0x5a402c], bloodknight: [0x2c181a, 0x700c14, 0x4c4246, 0x342020], alch: [0x5a4a28, 0x38501c, 0x90846a, 0x5a4028], tempest: [0x24444f, 0x2e6476, 0xa4b4be, 0x463e3a], druid: [0x4a522e, 0x5a4226, 0x807a62, 0x5a4430] }, NPAL = [0x6a5e50, 0x5a4638, 0x8a8680, 0x5a402c];
const TRIM = [0x8a8078, 0x8a9cc0, 0xd8a850, 0xc8844c, 0xe8d0a0], HMUL = { Cloth: 2.6, Cloth2: 2.6, Cape: 2.4, Hair: 1.5, HairCap: .8, Fur: 1.1, Leather: 1.9, Steel: 1.15, trim: 1.25, Chain: 1.2 };
function heroParts(u, L) {
  const S = CSET[u.set || u.cls] || LT, k = (slot, base) => BSET[base] || S[slot], P = [], chest = L.cr >= 0, glove = L.gr >= 0, boot = L.br >= 0, helm = L.hr >= 0, b = S === RB ? 'robe' : k('B', L.cb) /* v29.3: büyücü takımı plaka giyince cübbesi kaybolup taytla kalıyordu; zırh cübbenin üstüne biner */, bare = u.cls === 'barb' && !chest;
  P.push([helm && u.rh && L.hb === 'Miğfer' ? 'Skin_HeadK' : 'Skin_Head', -1], ['Eyes', -1]); if (bare) P.push(['Skin_Torso', -1], ['Bel', -1]);
  P.push(...(chest ? [['Body_' + b, L.cr]] : bare ? [] : [['Body_rag', -1]]));
  if (glove || (chest && b === 'robe')) P.push(['Arms_' + (glove ? k('A', L.gb) : 'robe'), glove ? L.gr : L.cr]); else P.push(['Skin_Arms', -1], ['Skin_Hands', -1], ...(bare ? [] : [['Arms_rag', -1]]));
  if (boot) P.push(['Legs_' + (BSET[L.bb] || S.L), L.br], ['Feet_' + k('F', L.bb), L.br]); else P.push(...(chest ? [['Legs_' + b, L.cr]] : [['Legs_rag', -1], ['Skin_Legs', -1]]), ['Feet_rag', -1]);
  const im = !u.npc && !u.mon && B31[u.cls]; if (chest && L.cr >= 1 && !im?.imza) P.push([(L.cr >= 3 ? 'PauldronBig_' : 'Pauldron_') + k('P', L.cb), L.cr]); if ((chest && L.cr >= 2 || u.cape) && !L.wing && !im?.pelerinsiz) P.push(['Cape', L.cr]);
  if (helm && u.rh) { P.push([L.hb === 'Miğfer' ? 'Hair_Kask' : 'Hair_Acik', -1]); /* V30: arkası açık miğferde kel kafa görünüyordu */ if (u.cls === 'druid') P.push(['Antler_druid', L.hr]); } else if (helm) { const h = k('H', L.hb); P.push(['Head_' + h, L.hr]); if (L.hb === 'Kemik Taç' || u.cls === 'bloodknight') P.push(['Horn_blood', L.hr]); else if (u.cls === 'barb') P.push(['Horn_barb', L.hr]); if (u.cls === 'crusader') P.push(['Wing_crus', L.hr]); if (u.cls === 'druid') P.push(['Antler_druid', L.hr]); }
  else for (const n of (HAIR[u.g] || HAIR.m)[L.y % 4]) if (!(u.race === 'dwarf' && n === 'Hair_Beard')) P.push([n, -1]);
  if (u.cls === 'plague' && !u.rh) P.push(['Beak_plague', L.hr]); if (u.race === 'dwarf' && u.g !== 'f') P.push(['Hair_BeardLong', -1]); if (u.race === 'elf' && !u.rh) P.push(['Ear_elf', -1]); if (u.race === 'orc') P.push(['Tusk_orc', -1]);
  for (const x of u.extra || []) P.push([x, L.hr]); const R = (u.gear || []).map(q => q.s); if (R.includes('c')) for (const q of P) if (q[0].startsWith('Body_')) { if (q[0] === 'Body_plate') q[0] = 'Body_leather'; q[2] = 1; } return R.length ? P.filter(q => !(R.includes('p') && q[0].startsWith('Pauldron')) && !(R.includes('b') && q[0].startsWith('Feet_'))) : P;
}
/** v25 gerçek zırh parçaları: [liste adı, çeşit, kemik(ler), eşya kademesi]; model gövdeye bağlama duruşunda oturur (tools/gt/wep_jobs.mjs GEAR) */
const FIN = [0xffffff, 0x8f8880, 0xb88a5c, 0x9a5a48, 0x76869c, 0xc8b890, 0x6a6460, 0xa89c86]; // işçilik: çelik, karartılmış, bronz, pas kızılı, mavi çelik, soluk altın, is karası, kemik
export function gearSpec(L) { const o = []; if (L.cr >= 1 && L.cb && L.cb !== 'Cübbe') { o.push({ s: 'c', n: L.cb, v: L.cv || 0, b: ['spine_03'], u: L.cu }); if (L.cr >= 2 && L.cb === 'Plaka Zırh') o.push({ s: 'p', n: 'omuz', v: L.cv || 0, b: ['clavicle_l', 'clavicle_r'], u: L.cu }); }
  if (L.gr >= 1 && L.gb === 'Demir Eldiven') o.push({ s: 'g', n: L.gb, v: L.gv || 0, b: ['lowerarm_l', 'lowerarm_r'], u: L.gu }); if (L.br >= 1 && L.bb === 'Çizme') o.push({ s: 'b', n: L.bb, v: L.bv || 0, b: ['calf_l', 'calf_r'], u: L.bu }); return o; }
/* v29: eşya zırhının simsiyah dokusu açılır (yalnız koyu yer), kenarı aşınır */
const EDEG = `{ float l = dot(diffuseColor.rgb, vec3(.3, .59, .11)), cv = length(fwidth(normalize(vNormal))) / (length(fwidth(vViewPosition)) + 1e-5), ed = smoothstep(10., 48., cv) * smoothstep(.25, .7, csD.z); diffuseColor.rgb *= clamp(pow(uDg.x / max(l, .008), .6), 1., uDg.y); diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), diffuseColor.rgb, uDg.w); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * uDa + uDb, ed); metalnessFactor *= uDg.z; }`;
const EV = { g: [.16, 3, .8, .75], a: [1.4, 1.4, 1.4], b: [.05, .05, .05] }, /* v29 silah: gövdeden bir kademe açık, ağzı parlak → oyun mesafesinden seçilir */ WV = { g: [.1, 2.4, .9, .72], a: [1.6, 1.65, 1.75], b: [.05, .054, .062] };
const W_BOY = { 'Kılıç': 1.14, 'Savaş Baltası': 1.16, 'Asa': 1.04, 'Yay': 1.12, 'Topuz': 1.2, 'Hançer': 1.34, 'Tırpan': 1.06 }, W_EN = 1.32; /* tepeden kamerada gerçek ölçü kıl gibi kalıyordu: boy az, en ve kalınlık daha çok büyür */
/** ısıtma: eşya zırhı (kabartmalı / kabartmasız) ve iki yüzü çizilen zırh parçası */
export const warmGear = () => { const P = new THREE.Group(), t = () => new THREE.DataTexture(new Uint8Array(4), 1, 1), g = new THREE.PlaneGeometry(.01, .01), c = g.clone(); c.setAttribute('color', new THREE.BufferAttribute(new Float32Array(12).fill(1), 3)); for (const o of [{ map: t() }, { map: t(), normalMap: t() }]) P.add(gearMesh(new THREE.Mesh(g, new THREE.MeshStandardMaterial(o)), 0, 0)); const L = HERO && HERO.m && HERO.m.mats.Leather; if (L) { const m = L.clone(); m.onBeforeCompile = L.onBeforeCompile; m.customProgramCacheKey = L.customProgramCacheKey; m.side = THREE.DoubleSide; P.add(new THREE.Mesh(c, m)); } return P; };
/** +7 ve üstü parıltı (yalnız kenar ve damar) */
export const parla = (m, lv) => { m.emissive = new THREE.Color(GLOW_COL(lv)); m.emissiveIntensity = .5 + (lv - 7) * .22; if (m.userData.gm) m.userData.gm.value = 1; };
/** V31 genel kural: zırhın yakası ve boyun tokası önde çenenin altında kalır, ağzı örtmez. Biçim gövdeye bağlı kaynak başına bir kez çıkarılır */
const YAKA = new WeakMap(), YAKA_Y = 1.455; function yakaIn(h, f) { h.updateMatrixWorld(true); const V = new THREE.Vector3(), I = new THREE.Matrix4(); h.traverse(o => { if (!o.isMesh) return; const c = YAKA.get(o.geometry) || {}, k = f ? 'f' : 'm'; if (c[k] === undefined) { const g = o.geometry.clone(), P = g.attributes.position, sc = f ? .955 : 1, of = 1 + (f ? .06 : 0); I.copy(o.matrixWorld).invert(); let n = 0; for (let i = 0; i < P.count; i++) { V.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); const y = V.y * sc + (of - 1), e = y - YAKA_Y, on = Math.max(0, Math.min(1, V.z / .05)) * Math.max(0, Math.min(1, (.13 - Math.abs(V.x)) / .05)); if (e > 0 && on) { V.y -= e * .9 * on / sc; V.applyMatrix4(I); P.setXYZ(i, V.x, V.y, V.z); n++; } } c[k] = n ? g : null; YAKA.set(o.geometry, c); } if (c[k]) o.geometry = c[k]; }); }
export function gearMesh(g, v, up) { g.traverse(q => { if (!q.isMesh) return; q.material = charShade(q.material.clone(), { deg: EDEG, dv: EV }) || q.material; q.userData.forged = 0; q.userData.own = 1; q.material.color.setHex(FIN[v & 7]).multiplyScalar(.9); if (up >= 7) { parla(q.material, up); } }); return g; }
/** parçaları malzeme başına tek ağda birleştirir; renkler köşe renginde (ortam karartması × boya) */
function heroMerge(src, list, tint) {
  const by = {}; for (const [n, rar, tuck] of list) for (const r of src.parts[n] || []) (by[r.mat] ||= []).push([r, tint(r.mat, rar), tuck]); const out = {};
  for (const m in by) { let N = 0, I = 0; for (const [r] of by[m]) { N += r.n; I += r.idx.length; } const pos = new Float32Array(N * 3), nor = new Int8Array(N * 3), uv = new Float32Array(N * 2), col = new Uint16Array(N * 3), si = new Uint8Array(N * 4), sw = new Uint8Array(N * 4), idx = new Uint32Array(I); let v = 0, q = 0;
    for (const [r, c, tuck] of by[m]) { pos.set(r.pos, v * 3); if (tuck) for (let i = v * 3; i < (v + r.n) * 3; i += 3) { const y = pos[i + 1], k = Math.max(0, Math.min(1, (y - .98) / .08, (1.55 - y) / .05)); if (k > 0 && Math.abs(pos[i]) < .2) { pos[i] *= 1 - .1 * k; pos[i + 2] = .03 + (pos[i + 2] - .03) * (1 - .32 * k); } } // gerçek göğüslüğün altında kalan giysi incelir
      nor.set(r.nor, v * 3); uv.set(r.uv, v * 2); si.set(r.si, v * 4); sw.set(r.sw, v * 4); for (let i = 0; i < r.n; i++) { const a = r.col[i] * 65535, o = (v + i) * 3; col[o] = Math.min(65535, a * c.r); col[o + 1] = Math.min(65535, a * c.g); col[o + 2] = Math.min(65535, a * c.b); } for (let i = 0; i < r.idx.length; i++) idx[q + i] = r.idx[i] + v; v += r.n; q += r.idx.length; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); g.setIndex(new THREE.BufferAttribute(idx, 1)); out[m] = g; }
  return out;
}
/** v25 karakter yüzeyi: arka kenar ışığı (siluet ortamdan ayrılır), gözenek/çizik ince kabartması, düzensiz parlaklık ve ayağa doğru kir. Kahraman, NPC ve tüm canavarlarda ortak */
/** karakter dolgu ışığı: zindan karanlık kalır, canavar/kahraman okunur (bölgeye göre main.js ayarlar) */
export const FILL = { value: new THREE.Color(.3, .32, .36) };
/** V31: kendi kahramanımız kalabalıkta ve boss önünde seçilsin; ışık malzemenin içinde (p = yer + güç, c = sınıf rengi). Yalnız kahraman malzemesi (userData.ki) alır */
export const KIS = { p: { value: new THREE.Vector4(0, 0, 0, 0) }, c: { value: new THREE.Color() } };
export const RIM = { value: new THREE.Color(.5, .56, .7) };
export const VT = { value: 0 };
let DTL = null; function detailTex() { if (DTL) return DTL; const S = 256, h = new Float32Array(S * S), R = Math.random; // tekrarlı: gözenek + çizik + leke; rg = eğim, b = leke
  const dab = (x, y, r, a) => { for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) { const d = Math.hypot(i, j) / r; if (d < 1) h[((y + j + S) % S | 0) * S + ((x + i + S) % S | 0)] += a * (1 - d * d); } };
  for (let i = 0; i < 5200; i++) dab(R() * S, R() * S, 1.2 + R() * 2.2, -.35 * R()); for (let i = 0; i < 260; i++) dab(R() * S, R() * S, 5 + R() * 12, (R() - .5) * .5); for (let i = 0; i < 90; i++) { let x = R() * S, y = R() * S, a = R() * 6.28; for (let k = 0; k < 24; k++) { dab(x, y, 1.1, -.5); x += Math.cos(a); y += Math.sin(a); a += (R() - .5) * .2; } }
  const m = new Float32Array(S * S); { const t = h; const L = [[1, 9], [2, 23], [4, 61]]; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let v = 0; for (const [f, q] of L) v += (Math.sin((x * f + 40 * Math.sin(y * f * 6.283 / S + q)) * 6.283 / S) * Math.sin((y * f + 30 * Math.sin(x * f * 6.283 / S + q * 2)) * 6.283 / S)) / f; m[y * S + x] = v * .28 + .5; } }
  const d = new Uint8Array(S * S * 4), at = (x, y) => h[((y + S) % S) * S + (x + S) % S]; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const o = (y * S + x) * 4; d[o] = Math.max(0, Math.min(255, 128 + (at(x + 1, y) - at(x - 1, y)) * 110)); d[o + 1] = Math.max(0, Math.min(255, 128 + (at(x, y + 1) - at(x, y - 1)) * 110)); d[o + 2] = Math.max(0, Math.min(255, m[y * S + x] * 255)); d[o + 3] = 255; }
  DTL = new THREE.DataTexture(d, S, S); DTL.wrapS = DTL.wrapT = THREE.RepeatWrapping; DTL.magFilter = THREE.LinearFilter; DTL.minFilter = THREE.LinearMipmapLinearFilter; DTL.generateMipmaps = true; DTL.anisotropy = 4; DTL.needsUpdate = true; return DTL; }
export function charShade(mat, o = {}) {
  if (!mat || !mat.isMeshStandardMaterial || mat.userData.cs) return mat; mat.userData.cs = 1; const prev = mat.onBeforeCompile, pk = mat.customProgramCacheKey.bind(mat), U = { uRim: RIM, uFill: FILL, uGm: mat.userData.gm = { value: 0 }, uKi: mat.userData.ki = { value: 0 }, uKp: KIS.p, uKc: KIS.c, uVt: VT, uDt: { value: detailTex() }, uDk: { value: new THREE.Vector3(o.scale ?? 5, o.bump ?? .5, o.rim ?? 1) } }; if (o.dv) Object.assign(U, { uDg: { value: o.dv.g }, uDa: { value: o.dv.a }, uDb: { value: o.dv.b } }); if (o.vein) Object.assign(U, { uVn: { value: new THREE.Color(o.vein) }, uVt: VT });
  mat.onBeforeCompile = (sh, r) => { prev.call(mat, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCP; varying float vCY, vKi; uniform vec4 uKp; uniform float uKi;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCP = position;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec3 kw = (modelMatrix * vec4(transformed, 1.)).xyz; vCY = kw.y; vKi = uKi * uKp.w * smoothstep(2.4, 1.6, distance(kw.xz, uKp.xz)); }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vCP; varying float vCY, vKi; uniform vec3 uKc; uniform vec3 uRim, uFill; uniform sampler2D uDt; uniform vec3 uDk; uniform float uGm, uVt; vec3 csD;${o.dv ? ' uniform vec4 uDg; uniform vec3 uDa, uDb;' : ''}
      vec3 csT(vec3 n) { vec3 w = abs(n); w = w * w; w /= w.x + w.y + w.z + 1e-4; vec3 p = vCP * uDk.x; return texture2D(uDt, p.zy).xyz * w.x + texture2D(uDt, p.xz).xyz * w.y + texture2D(uDt, p.xy).xyz * w.z; }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      csD = csT(normalize(cross(dFdx(vCP), dFdy(vCP)) + 1e-6)); diffuseColor.rgb *= (.62 + .76 * csD.z) * (.5 + .5 * smoothstep(-.05, .75, vCY));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat csR = roughnessFactor; roughnessFactor = clamp(roughnessFactor + (csD.z - .5) * .5, .12, 1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec2 g = (csD.xy - .502) * 2. * uDk.y; vec3 T = normalize(dFdx(vViewPosition) + 1e-6); T = normalize(T - normal * dot(T, normal)); normal = normalize(normal + T * g.x + cross(normal, T) * g.y); }\n${o.deg || ''}`)
      /* v29.3 geliştirme parıltısı: metalin tamamı boyanmaz; ışıma aşınmış kenarda ve ince kazıma damarlarda yürür */
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if (uGm > 0.) { vec3 w = abs(normalize(cross(dFdx(vCP), dFdy(vCP)) + 1e-6)); w = w * w * w; w /= w.x + w.y + w.z; vec3 p = vCP * uDk.x * .34; float q = texture2D(uDt, p.zy).z * w.x + texture2D(uDt, p.xz).z * w.y + texture2D(uDt, p.xy).z * w.z, d = abs(q - .5), cv = length(fwidth(normalize(vNormal))) / (length(fwidth(vViewPosition)) + 1e-5);
        totalEmissiveRadiance *= (smoothstep(.03, .004, d) + smoothstep(16., 60., cv) * .5) * (.55 + .45 * sin(uVt - vCY * 5.)); }`)
      .replace('#include <opaque_fragment>', `{ vec3 V = normalize(vViewPosition); float f = min(1. - saturate(dot(normal, V)), .72); vec3 up = (viewMatrix * vec4(0., .55, -.83, 0.)).xyz; float b = saturate(dot(normal, up) * .75 + .25); outgoingLight += uRim * uDk.z * (1. - .88 * smoothstep(.94, .99, csR)) /* tam mat = gerilmiş zar: düz yüzeyin bütünü kenar sayılmasın */ * f * f * f * b * (.5 + diffuseColor.rgb * 1.6) + diffuseColor.rgb * uFill * (.35 + .65 * saturate(dot(normal, up) * .5 + .5)) * (.55 + .45 * (1. - f)); if (vKi > 0.) { float kl = 1. - smoothstep(.02, .3, dot(outgoingLight, vec3(.3, .6, .1))); /* yalnız karanlıkta kalan yer açılır; ten ve saç tebeşirleşmesin */ outgoingLight += vKi * (min(diffuseColor.rgb, vec3(.34)) * vec3(1.5, 1.32, 1.15) * kl * (.35 + .65 * saturate(dot(normal, up) * .6 + .4)) + uKc * f * f * f * (.35 + b) * (.12 + .75 * kl)); } }
      ${o.vein ? `{ vec3 w = abs(normalize(cross(dFdx(vCP), dFdy(vCP)) + 1e-6)); vec3 p = vCP * uDk.x * .42; w = w * w * w; w /= w.x + w.y + w.z; float q = texture2D(uDt, p.zy).z * w.x + texture2D(uDt, p.xz).z * w.y + texture2D(uDt, p.xy).z * w.z; float d = abs(q - .5), a = .75 + .25 * sin(uVt + vCP.y * 4.); outgoingLight = mix(outgoingLight, outgoingLight * .35, smoothstep(.09, .02, d)); outgoingLight += uVn * (smoothstep(.028, .006, d) * 1.7 + smoothstep(.11, .0, d) * .22) * a; }` : ''}
      #include <opaque_fragment>`); if (o.vein) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uVn;'); };
  mat.customProgramCacheKey = () => pk() + 'cs' + (o.vein ? 'v' : '') + (o.deg || ''); return mat;
}
/** v25 pelerin kumaşı: hızın tersine yatar, dönüşte savrulur, dururken hafif dalgalanır (yay + gölgelendirici; kemik gerekmez) */
let CAPE_Y = null; function capeMat(c) {
  if (!CAPE_Y) { let a = 9, b = -9; for (const r of HERO.m.parts.Cape || []) for (let i = 1; i < r.pos.length; i += 3) { a = Math.min(a, r.pos[i]); b = Math.max(b, r.pos[i]); } CAPE_Y = [b, b - a || 1]; }
  const U = c.userData.U = { uSw: { value: new THREE.Vector3() }, uCy: { value: new THREE.Vector2(...CAPE_Y) } };
  c.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = 'uniform vec3 uSw; uniform vec2 uCy;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float ck = clamp((uCy.x - position.y) / uCy.y, 0., 1.), cw = sin(uSw.z * 3.1 + position.y * 7. + position.x * 5.) + .6 * sin(uSw.z * 5.3 + position.y * 11. - position.x * 9.); float cb = smoothstep(.1, .24, ck) * (1. - smoothstep(.42, .7, ck)); ck *= ck; transformed.z -= .045 * cb; /* kemer pelerini delmesin */
    transformed.x += (uSw.x + cw * .012) * ck; transformed.z -= (uSw.y + cw * (.018 + abs(uSw.y) * .09)) * ck; transformed.y += (uSw.x * uSw.x + uSw.y * uSw.y) * .45 * ck;`).replace('#include <project_vertex>', `#include <project_vertex>
    { vec3 vd = normalize(-mvPosition.xyz); vec4 q = projectionMatrix * vec4(mvPosition.xyz + vd * .16 * smoothstep(.0, .3, dot(normalize(transformedNormal), vd)), 1.); gl_Position.z = q.z / q.w * gl_Position.w; } /* v29: arkadan bakınca pelerin derinlikte öne alınır; eğilince sırt zırhı pelerini delmesin */`); };
  c.customProgramCacheKey = () => 'cape';
}
function capeSway(w, u, dt) {
  const S = u.capeS ||= { x: w.position.x, z: w.position.z, r: w.rotation.y, a: 0, b: 0, va: 0, vb: 0, t: Math.random() * 9 }, h = Math.min(dt, .033) || .001; let dx = (w.position.x - S.x) / h, dz = (w.position.z - S.z) / h, dr = w.rotation.y - S.r; S.x = w.position.x; S.z = w.position.z; S.r = w.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)) / h;
  const c = Math.cos(w.rotation.y), s = Math.sin(w.rotation.y), k = Math.min(1, 9 / (Math.hypot(dx, dz) || 1)); dx *= k; dz *= k; const f = dx * s + dz * c, l = dx * c - dz * s, tb = Math.max(-.12, Math.min(.62, f * .075)), ta = Math.max(-.4, Math.min(.4, -l * .05 - dr * .035));
  S.va += ((ta - S.a) * 70 - S.va * 7) * h; S.vb += ((tb - S.b) * 70 - S.vb * 8) * h; S.a += S.va * h; S.b += S.vb * h; S.t += h * (1 + Math.min(3, Math.abs(S.b) * 5)); u.capeU.uSw.value.set(S.a, S.b, S.t);
}
/* v29 malzeme değerleri: palet ne kadar koyu olursa olsun çelik ~.17 yansıtır (eskiden .04), deri ~.03, kumaş ~.035 ve soluk; çelik ve derinin çıkıntılı kenarı aşınır. pl = paletin parlaklığı */
const DV = m => { const st = /^(Steel|Chain|trim)$/.test(m), le = m === 'Leather', cl = /^Cloth/.test(m), tr = m === 'trim'; return { g: [tr ? .5 : m === 'Chain' ? 2.7 : st ? .92 : le ? .15 : cl ? .08 : 0, st ? .7 : le ? .8 : cl ? .74 : 1, +st, +(st || le)], a: tr || !st && !le ? [1, 1, 1] : st ? [.93, .99, 1.09] : [1.04, .98, .9], b: tr ? [.05, .05, .05] : st ? [.07, .073, .077] : [.05, .034, .02] }; };
/* tek kod, değerler parametre: bütün kahraman malzemeleri aynı gölgelendiriciyi paylaşır (ayrı kod = malzeme başına ayrı derleme = takılma) */
const DEG = `{ float pl = max(dot(vColor.rgb, vec3(.3, .59, .11)), .012); diffuseColor.rgb *= clamp(pow(uDg.x / pl, .8), 1., 9.); diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), diffuseColor.rgb, uDg.y);
  float cv = length(fwidth(normalize(vNormal))) / (length(fwidth(vViewPosition)) + 1e-5), ed = smoothstep(10., 48., cv) * smoothstep(.25, .7, csD.z) * uDg.w; diffuseColor.rgb *= uDa; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.5 + uDb, ed);
  diffuseColor.rgb *= 1. - .4 * uDg.z * smoothstep(.42, .2, csD.z); metalnessFactor *= 1. - .2 * uDg.z; roughnessFactor = mix(roughnessFactor, clamp(roughnessFactor * mix(1., .72, ed), .24, 1.), uDg.z); }`;
const HMAT = (src, m) => { const c = (m === 'Skin' ? src : HERO.m).mats[m].clone(); c.color.setScalar(HMUL[m] || 1); if (m === 'Cape') capeMat(c); if (m !== 'Eyes') charShade(c, { deg: DEG, dv: DV(m), ...(m === 'Skin' ? { bump: .28, scale: 7 } : m === 'Steel' ? { bump: .3, scale: 4 } : m === 'Hair' ? { bump: .1 } : {}) }); return c; }, HGEO = new Map();
// ---------- MU tarzı kanatlar (prosedürel: tüy / zar / peri), yoldaşlar ve +seviye parıltısı ----------
function buildWings(name, up) { const W = D_WINGS[name]; return W ? kanatKur(name, W, up || 0) : null; } // V30: client/kanat30.js
let _glowTex = null; export function glowTex() { if (_glowTex) return _glowTex; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return _glowTex = new THREE.CanvasTexture(c); }
function buildPet(name) {
  const g = new THREE.Group();
  if (/Melek/.test(name)) { const orb = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 10), new THREE.MeshBasicMaterial({ color: 0xb8ac90 })); g.add(orb); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffe8a0, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .3, transparent: true })); sp.scale.setScalar(.6); g.add(sp);
    const w = buildWings('Melek Kanatları', 0); w.scale.setScalar(.28); w.position.z = -.05; g.add(w); g.userData.flap = w.userData.flap; }
  else { const src = A.um.oga_chained; if (src) { const m = SkeletonUtils.clone(src.scene); m.scale.setScalar(.45 / src.h); m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.multiplyScalar(.6); o.material.emissive = canEm(o.material) && new THREE.Color(0x601000); o.material.emissiveIntensity = .5; o.frustumCulled = false; } }); g.add(m);
      if (src.clips.Idle) { const mx = new THREE.AnimationMixer(m); mx.clipAction(src.clips.Idle).play(); g.userData.mixer = mx; } }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xff3010, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .5, transparent: true })); sp.scale.setScalar(.8); g.add(sp); }
  return g;
}
const GLOW_COL = l => l >= 13 ? 0xffb060 : l >= 11 ? 0xff5a18 : l >= 9 ? 0xe0a040 : l >= 7 ? 0x6a9ae0 : 0;
/** Gerçekçi zırh ikonları için kahraman modelinden tek parça (bind pozunda) */
export function heroPart(slot, rar, up, base) {
  const src = HERO.m; if (!src) return null; const st = BSET[base] || (base === 'Sandalet' ? 'robe' : 'leather'), rr = Math.max(0, rar);
  const want = { chest: [['Body_' + st, rr], ...(rr >= 1 ? [[(rr >= 3 ? 'PauldronBig_' : 'Pauldron_') + st, rr]] : [])], gloves: [['Arms_' + st, rr]], boots: [['Feet_' + st, rr]], helm: [['Head_' + st, rr], ...(base === 'Kemik Taç' ? [['Horn_blood', rr]] : [])] }[slot]; if (!want) return null;
  const pal = { plate: [0x4a4a50, 0x5a1c18, 0xb8b4b0, 0x5a402c], leather: [0x4a4034, 0x4a2018, 0x84807a, 0x6a4830], robe: [0x382c50, 0x5a2430, 0x9a96a0, 0x4a3830] }[st], G = heroMerge(src, want, heroTint(pal, new THREE.Color(1, 1, 1), new THREE.Color(0x3a2618))), c = new THREE.Group();
  for (const m in G) { const mt = HMAT(src, m), g = G[m]; g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); if (slot === 'gloves' || slot === 'boots') { const id = g.index.array, P = g.attributes.position.array, k = []; for (let i = 0; i < id.length; i += 3) if (P[id[i] * 3] > (slot === 'gloves' ? .40 : 0)) k.push(id[i], id[i + 1], id[i + 2]); if (!k.length) continue; const ng = new THREE.BufferGeometry(), us = new Map(), ps = [], ix = k.map(v => { if (!us.has(v)) { us.set(v, us.size); ps.push(v); } return us.get(v); }); for (const a in g.attributes) { const A_ = g.attributes[a], n = A_.itemSize, arr = new A_.array.constructor(ps.length * n); ps.forEach((v, i) => { for (let j = 0; j < n; j++) arr[i * n + j] = A_.array[v * n + j]; }); ng.setAttribute(a, new THREE.BufferAttribute(arr, n, A_.normalized)); } ng.setIndex(ix); G[m] = ng; }
    if (up >= 7 && (m === 'trim' || m === 'Steel')) { mt.emissive = new THREE.Color(GLOW_COL(up)); mt.emissiveIntensity = .25; } const o = new THREE.Mesh(G[m], mt); o.userData.forged = 1; c.add(o); }
  return c;
}
/** boya: malzeme + nadirlik → köşe rengi */
function heroTint(pal, skin, hair) { const C = h => new THREE.Color(h), [cl, c2, st, le] = pal.map(C), T = TRIM.map(C), W = C(0xffffff);
  return (m, rar) => m === 'Skin' ? skin : m === 'Cloth' ? cl : m === 'Cloth2' || m === 'Cape' ? c2 : m === 'Leather' ? le : m === 'Steel' ? (rar >= 2 ? st.clone().lerp(T[rar], .12) : st) : m === 'trim' ? T[Math.max(0, rar)] : /Hair|Fur/.test(m) ? hair : W; }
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
  const u = w.userData, B = u.bones; for (const k of IRK) if (B[k]) B[k].scale.setScalar(1);
  const rb = RACE_BONES[race] || {}, iri = L.w >= 3 ? (L.w - 2) * .06 : 0; // "Geniş/İri" yapı: göğüs ve kollar da kalınlaşır
  for (const [k, v] of Object.entries(rb)) if (B[k]) B[k].scale.setScalar(v);
  if (iri) for (const k of ['spine_03', 'upperarm_l', 'upperarm_r']) if (B[k]) B[k].scale.multiplyScalar(1 + iri);
  if (B.Head && (B.spine_03 || B.neck_01)) B.Head.scale.multiplyScalar(1 / ((B.spine_03?.scale.x || 1) * (B.neck_01?.scale.x || 1)) ** .5); // baş göğüsle birlikte büyümesin
}
/** v25: insan modelinin 8-12 malzemesi tek katmanlı dokuda → gövde TEK çizim (kasaba halkı, insansı canavarlar; zayıf cihazda oyuncular da). Pelerin ve göz ayrı kalır */
const ONE = ['Skin', 'SkinF', 'Chain', 'Steel', 'trim', 'Leather', 'Cloth', 'Fur', 'Cloth2', 'Bone', 'HairCap', 'Hair'], ONE_S = 512; let OT; // undefined: denenmedi, null: bu cihazda olmuyor
function oneTex() {
  if (OT !== undefined) return OT; const H = HERO.m.mats, ms = ONE.map(k => k === 'SkinF' ? HERO.f?.mats?.Skin || H.Skin : H[k]);
  const mk = slot => { const T = ms.map(m => m && m[slot]), t0 = T[0]; if (T.some(t => !t || !t.mipmaps?.length || t.format !== t0.format || t.type !== t0.type)) return null;
    const L = T.map(t => t.mipmaps.filter(q => q.width <= ONE_S)), n = Math.min(...L.map(l => l.length)); if (L.some(l => l[0].width !== ONE_S || l[0].height !== ONE_S || !l[0].data)) return null;
    const mips = []; for (let i = 0; i < n; i++) { const b = L[0][i].data.byteLength; if (L.some(l => !l[i].data || l[i].data.byteLength !== b)) return null; const d = new Uint8Array(b * L.length); L.forEach((l, j) => d.set(new Uint8Array(l[i].data.buffer, l[i].data.byteOffset, b), j * b)); mips.push({ data: d, width: L[0][i].width, height: L[0][i].height }); }
    const a = new THREE.CompressedArrayTexture(mips, ONE_S, ONE_S, ONE.length, t0.format, t0.type); a.colorSpace = t0.colorSpace; a.wrapS = a.wrapT = THREE.RepeatWrapping; a.magFilter = THREE.LinearFilter; a.minFilter = THREE.LinearMipmapLinearFilter; a.needsUpdate = true; return a; };
  const a = mk('map'), b = a && mk('normalMap'), c = b && mk('roughnessMap'); return OT = c ? [a, b, c] : null;
}
function heroOne(G, sex) {
  if (!oneTex()) return null; const ks = Object.keys(G).filter(m => ONE.includes(m)); if (ks.length < 2) return null; const out = {}, KS = ['position', 'normal', 'uv', 'color', 'skinIndex', 'skinWeight'];
  for (const m in G) if (!ks.includes(m)) out[m] = G[m];
  let N = 0, I = 0; for (const m of ks) { N += G[m].attributes.position.count; I += G[m].index.count; } const g = new THREE.BufferGeometry(), lay = new Uint8Array(N), idx = N > 65535 ? new Uint32Array(I) : new Uint16Array(I);
  for (const k of KS) { const A0 = G[ks[0]].attributes[k], d = new A0.array.constructor(N * A0.itemSize); let v = 0; for (const m of ks) { const q = G[m].attributes[k]; d.set(q.array.subarray(0, q.count * q.itemSize), v); v += q.count * q.itemSize; } g.setAttribute(k, new THREE.BufferAttribute(d, A0.itemSize, A0.normalized)); }
  let v = 0, q = 0; for (const m of ks) { const n = G[m].attributes.position.count, ix = G[m].index, l = ONE.indexOf(m === 'Skin' && sex === 'f' ? 'SkinF' : m); lay.fill(l, v, v + n); for (let i = 0; i < ix.count; i++) idx[q + i] = ix.array[i] + v; v += n; q += ix.count; }
  g.setAttribute('lay', new THREE.BufferAttribute(lay, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); out.All = g; return out;
}
let ONE_M = null; function oneMat() {
  if (!ONE_M) { ONE_M = HERO.m.mats.Steel.clone(); ONE_M.color.setScalar(1); ONE_M.side = THREE.DoubleSide; ONE_M.alphaTest = 0; }
  const c = ONE_M.clone(), T = oneTex(), F = a => a.map(x => Number(x).toFixed(3)).join(), n = ONE.length; charShade(c); const prev = c.onBeforeCompile, pk = c.customProgramCacheKey;
  c.onBeforeCompile = (sh, R) => { prev.call(c, sh, R); sh.uniforms.uA1 = { value: T[0] }; sh.uniforms.uA2 = { value: T[1] }; sh.uniforms.uA3 = { value: T[2] };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float lay; flat varying float vLay;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLay = lay;');
    sh.fragmentShader = sh.fragmentShader.replace('uniform vec3 uDk;', `vec3 uDk; flat varying float vLay; uniform highp sampler2DArray uA1, uA2, uA3;
      const vec4 DG[${n}] = vec4[${n}](${ONE.map(k => `vec4(${F(DV(k).g)})`)}); const vec3 DA[${n}] = vec3[${n}](${ONE.map(k => `vec3(${F(DV(k).a)})`)}), DB[${n}] = vec3[${n}](${ONE.map(k => `vec3(${F(DV(k).b)})`)});
      const float HU[${n}] = float[${n}](${F(ONE.map(k => HMUL[k] || 1))}), HS[${n}] = float[${n}](${F(ONE.map(k => k.startsWith('Skin') ? 7 : k === 'Steel' ? 4 : 5))}), HB[${n}] = float[${n}](${F(ONE.map(k => k.startsWith('Skin') ? .28 : k === 'Steel' ? .3 : k === 'Hair' ? .1 : .5))});`)
      .replace('#include <map_fragment>', `int hL = int(vLay + .5); uDk = vec3(HS[hL], HB[hL], 1.); vec4 hT = texture(uA1, vec3(vMapUv, vLay)); if (hT.a < .4 && (hL == ${ONE.indexOf('Hair')} || hL == ${ONE.indexOf('Fur')})) discard; diffuseColor.rgb *= hT.rgb * HU[hL];`)
      .replace('#include <roughnessmap_fragment>', 'vec4 hR = texture(uA3, vec3(vMapUv, vLay)); float roughnessFactor = roughness * hR.g;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalness * hR.b;')
      .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('texture2D( normalMap, vNormalMapUv )', 'texture(uA2, vec3(vNormalMapUv, vLay))') + '\nvec4 uDg = DG[hL]; vec3 uDa = DA[hL], uDb = DB[hL]; ' + DEG); };
  c.customProgramCacheKey = () => pk.call(c) + 'one'; return c;
}
const SKIN_REF = new THREE.Color(0xd8a888);
/** yüzü kapatan miğfer: 0 kapalı olan gizli, 1 hep göster, 2 hep gizle (yalnız kendi yüzü olan sınıflar) */
export const MIGFER = { v: 0 }, migfer = (u, L) => u.npc || u.mon || !YUZ.has(u.cls) || L.hr < 0 || MIGFER.v === 1 || !MIGFER.v && L.hb !== 'Miğfer' && L.hb !== 'Kemik Taç' ? L : { ...L, hr: -1, hu: 0, hb: '' };
function heroLook(w, L) {
  const u = w.userData, root = u.root, src = HERO[u.g]; (u.attached || []).forEach(o => o.parent && o.parent.remove(o)); u.attached = []; L = migfer(u, L); u.kalkan = 0;
  for (const o of u.skins) { root.remove(o); if (o.userData.own) o.geometry.dispose(); o.material.dispose(); } u.skins = [];
  const RS = RACE_SKIN[u.race], LK = LOOK, SR = new THREE.Color(SKIN_REF), sk = new THREE.Color(L.skinHex ?? (RS ? RS[Math.min(L.s, RS.length - 1)] : LK.skin[L.s]) ?? 0xffffff), skin = L.skinHex || L.s || u.race !== 'human' ? new THREE.Color(Math.min(1, sk.r / SR.r), Math.min(1, sk.g / SR.g), Math.min(1, sk.b / SR.b)) : new THREE.Color(1, 1, 1);
  const pal = (CPAL[u.cls] || NPAL).slice(), dye = (i, hex, k) => { if (hex != null && hex !== 0xffffff) pal[i] = new THREE.Color(pal[i]).lerp(new THREE.Color(hex).multiplyScalar(.45), k).getHex(); }; if (L.clothHex) pal[0] = L.clothHex; else dye(0, LK.cloth[L.c], .55); if (L.capeHex) pal[1] = L.capeHex; else dye(1, LK.cape[L.k], .7); if (L.steelHex) pal[2] = L.steelHex;
  if (u.npc) for (let i = 0; i < pal.length; i++) { if (i === 0 && L.clothHex || i === 1 && L.capeHex) continue; const c = new THREE.Color(pal[i]), h = c.getHSL({}); pal[i] = c.setHSL(h.h * .6 + .03, h.s * .38, h.l * .85).getHex(); } // v25: köylüler soluk, topraklı kumaş giyer
  const rh = !u.mon && !u.npc && L.hr >= 0 && L.hb ? realWep(L.hb, L.hv || 0) : null; u.wepL = L; u.rh = !!(rh && rh.g); u.gear = u.mon || u.npc ? [] : gearSpec(L).map(q => { const r = realWep(q.n, q.v); if (r && r.wait) r.wait.then(() => { if (u.wepL === L && !w.userData.gone) heroLook(w, L); }); q.g = r && r.g; return q; }).filter(q => q.g); // v25 gerçek zırh
  if (rh && rh.wait) rh.wait.then(() => { if (u.wepL === L && !w.userData.gone) heroLook(w, L); }); // v25 gerçek miğfer
  u.yuz = null; const yz = !u.mon && !u.npc && yuzAl(u.cls, u.g, () => { if (u.wepL === L && !w.userData.gone) heroLook(w, L); }); /* V31: sınıfın kendi yüzü */
  let list = heroParts(u, L); const kask = list.some(q => q[0] === 'Skin_HeadK'); const ks = yz && !(L.y % 4) && u.race !== 'dwarf'; if (yz) { list = list.filter(q => !/^(Skin_Head|Eyes)/.test(q[0]) && !(ks && /^Hair_/.test(q[0]))); const t = TEN[u.cls]; if (t) skin.setRGB(skin.r * t[0], skin.g * t[1], skin.b * t[2]); } const tint = heroTint(pal, yz ? new THREE.Color(skin.r * GOVDE[0], skin.g * GOVDE[1], skin.b * GOVDE[2]) : skin, new THREE.Color(LK.hair[L.hc] ?? 0x3a2618)), shared = u.mon || u.npc, key = shared && u.g + JSON.stringify([list, pal, L.skinHex, L.s, L.hc]); let G = shared && HGEO.get(key); if (!G) { G = heroMerge(yz ? { parts: yuzParca(yz, src.parts, src.names) } : src, list, tint); if (u.npc && !A.hd) for (const m in G) thin(G[m], .4, .004); if (shared) HGEO.set(key, G); }
  const sacM = {}; if (yz) for (const m of ['Hair', 'HairCap']) if (G[m]) { yuzSac(yz, G[m]); sacM[m] = G[m]; delete G[m]; }
  const one = (shared || A.lowq && Math.max(L.cu, L.gu, L.bu, L.hu) < 7) && !u.sep && !G.All && heroOne(G, u.g); if (one) { G = one; if (shared) HGEO.set(key, G); } Object.assign(G, sacM);
  for (const m in G) { if (m === 'Eyes' && shared && A.lowq && !L.eyes) continue; /* kuş bakışında pikselden küçük */ const o = new THREE.SkinnedMesh(G[m], m === 'All' ? oneMat() : HMAT(src, m)); o.name = 'H_' + m; if (m === 'Cape') { u.capeU = o.material.userData.U; if (!shared) arma(o.material, G[m], u.cls, L.cr); } o.frustumCulled = false; o.castShadow = m !== 'Eyes'; o.receiveShadow = false; if (!shared) o.userData.own = 1; root.add(o); o.bind(u.skel, new THREE.Matrix4()); u.skins.push(o); }
  if (yz) yuzTak(u, root, yz, src, skin, L.hr >= 0 && !list.some(q => /^Head_(robe|leather)/.test(q[0])), charShade, ks && (L.hc ? new THREE.Color(LK.hair[L.hc]) : 1), list.some(q => /^Head_(robe|leather)/.test(q[0])));
  u.mats = u.skins.map(o => o.material); const MT = m => u.skins.find(o => o.name === 'H_' + m)?.material, top = Math.max(L.cr, L.gr, L.br, L.hr);
  if (L.eyes && MT('Eyes')) { MT('Eyes').emissive = new THREE.Color(L.eyes); MT('Eyes').emissiveIntensity = 1.6; } if (top >= 3 && MT('trim')) { MT('trim').emissive = new THREE.Color(RAR_COL[top]); MT('trim').emissiveIntensity = .035; }
  u.emis = u.mats.map(m => [m.emissive.getHex(), m.emissiveIntensity]);
  root.scale.copy(u.baseScale).multiply(new THREE.Vector3(LK.w[L.w] ?? 1, LK.h[L.h] ?? 1, LK.w[L.w] ?? 1));
  raceBody(w, u.race, L, skin); oran(u);
  root.updateMatrixWorld(true);
  const attach = (name, side, rar, up, fw) => { if (fw?.userData.wait) fw.userData.wait.then(() => { if (u.wepL === L && !u.gone) heroLook(w, L); }); const sn = fw, b = u.bones['hand_' + side]; if (!sn || !b) return;
    const c = fw; c.traverse(q => { if (q.isMesh) { q.material = q.material.clone(); if (name !== 'Shield') q.material = charShade(q.material, { deg: EDEG, dv: WV }) || q.material; q.userData.forged = 0; q.userData.own = 1; } });
    const bb = new THREE.Box3().setFromObject(c), sz = bb.getSize(new THREE.Vector3()), len = Math.max(sz.x, sz.y, sz.z);
    const hs = new THREE.Vector3(); b.getWorldScale(hs); const hold = new THREE.Group(); const ax = name === 'Shield' ? 'x' : ['x', 'y', 'z'].reduce((a, k) => sz[k] > sz[a] ? k : a, 'x') /* kalkanın boyu düşey dursun */, wdir = new THREE.Vector3(); wdir[ax] = Math.abs(bb.max[ax]) >= Math.abs(bb.min[ax]) ? 1 : -1;
    const B = n => u.bones[n + '_' + side], fing = B('middle_01').position.clone(), across = B('index_01').position.clone().sub(B('pinky_01').position);
    const fd = fing.clone().normalize(), sd = across.sub(fd.clone().multiplyScalar(across.dot(fd))).normalize(), pn = new THREE.Vector3().crossVectors(fd, sd);
    hold.quaternion.setFromUnitVectors(wdir, sd); hold.quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...(HAND_FIX[name] || HAND_FIX[side]))));
    hold.position.copy(fing.multiplyScalar(.55)).add(pn.multiplyScalar(fd.length() * 0 + (side === 'r' ? 1 : -1) * B('middle_01').position.length() * HAND_POS[side][0]));
    hold.scale.setScalar((fw ? fw.userData.len * (W_MUL[L.wb] || .9) * (name === 'Shield' ? 1 : W_BOY[name] || 1) : W_LEN[name] || .9) / len / hs.x); if (name === 'Shield') c.rotation.y = Math.PI; else for (const k of 'xyz') if (k !== ax) c.scale[k] *= W_EN; hold.add(c); b.add(hold); u.attached.push(hold); };
  if (L.wb) { attach(L.wb, 'r', L.wr, L.wu, forgeWeapon(L.wb, L.wv, L.wr)); if ((u.cls === 'crusader' || u.shield) && ['Kılıç', 'Topuz', 'Hançer'].includes(L.wb)) { attach('Shield', 'l', L.wr, L.wu, forgeShield(L.wv, L.wr)); u.kalkan = 1; } }
  // +seviye parıltısı (MU: +7 mavi, +9 altın, +11 alev, +13 gökkuşağı)
  u.glow = [];
  const lv = Math.max(L.cu, L.gu, L.bu, L.hu) || 0; if (lv >= 7) { const q = MT('trim'); if (q) { q.emissive = new THREE.Color(GLOW_COL(lv)); q.emissiveIntensity = .1 + (lv - 7) * .03; } }
  for (const h of u.attached) h.traverse(o => { if (o.isMesh && L.wu >= 7) { if (canEm(o.material)) { parla(o.material, L.wu); if (!o.material.userData.gm) o.material.emissiveIntensity *= .1; } } });
  if (L.wr >= 3 && L.wu < 13 && u.attached[0] && !u.mon) { const gc = L.wr === 3 ? 0xff7a20 : 0xe0b860; u.attached[0].traverse(o => { if (o.isMesh && canEm(o.material)) { o.material.emissive = new THREE.Color(gc); o.material.emissiveIntensity = .014; } }); } // v21: efsanevi/eşsiz silah kuşanınca kendi renginde parlar (DI)
  if (L.wu >= 13 && u.attached[0]) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: GLOW_COL(L.wu), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .22 })); sp.scale.setScalar(.9); u.attached[0].children[0]?.add(sp); u.glow.push({ sp, lv: L.wu }); }
  if (L.wa && u.attached[0]) { const vc = new THREE.Color(0xff4a10).multiplyScalar(.25 + L.wa * .22); u.attached[0].traverse(o => { if (!o.isMesh || !o.material.isMeshStandardMaterial) return; const m = o.material.clone(); m.userData = {}; o.material = charShade(m, { scale: 9, bump: .5, rim: 1.2 + L.wa * .15, vein: vc.getHex() }); if (L.wu >= 7) o.material.userData.gm.value = 1; o.userData.own = 1; }); // v25: uyanan silahın çeliğinde kor damarlar, aşama arttıkça parlar
    if (L.wa >= 3) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xff5a18, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .05 + L.wa * .025 })); sp.scale.setScalar(.8); u.attached[0].children[0]?.add(sp); u.glow.push({ sp, lv: 7 }); } }
  // kanatlar: sırt kemiğine, karakter uzayına hizalı
  const bk = u.bones.spine_03 || u.bones.spine_02;
  if (L.wing && D_WINGS[L.wing] && bk) { const wg = buildWings(L.wing, L.wingU); root.updateMatrixWorld(true); w.updateMatrixWorld(true);
    const bp = new THREE.Vector3().setFromMatrixPosition(bk.matrixWorld), inv = w.matrixWorld.clone().invert(); bp.applyMatrix4(inv);
    const Wm = new THREE.Matrix4().compose(new THREE.Vector3(0, bp.y + .02, bp.z - .16), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)).premultiply(w.matrixWorld);
    const loc = bk.matrixWorld.clone().invert().multiply(Wm); loc.decompose(wg.position, wg.quaternion, wg.scale); bk.add(wg); u.attached.push(wg); u.wings = wg; } else u.wings = null;
  if (u.rh && u.bones.Head) { const hg = rh.g; hg.traverse(q => { if (q.isMesh) { q.material = charShade(q.material.clone()); q.userData.forged = 0; q.userData.own = 1; if (L.hu >= 7) parla(q.material, L.hu); } }); if (u.g === 'f') hg.scale.setScalar(.93); if (L.hb === 'Kemik Taç') { const v = new THREE.Vector3(0, -.05, .004).transformDirection(u.skel.boneInverses[u.skel.bones.indexOf(u.bones.Head)]).multiplyScalar(.05); hg.position.add(v); } u.bones.Head.add(hg); u.attached.push(hg); }
  { const im = imza(u, L); if (im?.wait) im.wait.then(() => { if (u.wepL === L && !w.userData.gone) heroLook(w, L); }); // V31 sınıf imzası
    if (im?.g) for (const [bn, m] of im.g) { const i = u.skel.bones.findIndex(x => x.name === bn); if (i < 0) continue; const G = new THREE.Group(); G.matrixAutoUpdate = false; G.matrix.copy(u.skel.boneInverses[i]); if (u.g === 'f' && u.cls === 'barb') G.matrix.multiply(new THREE.Matrix4().makeTranslation(0, -.042, -.012)); /* kürk ağzı örtmesin */ else if (yz) yakaIn(m, false); m.castShadow = true; m.userData.shared = 1; G.add(m); u.skel.bones[i].add(G); u.attached.push(G); } }
  for (const q of u.gear) { if (q.s === 'p' && B31[u.cls]?.imza) continue; for (const bn of q.b) { const i = u.skel.bones.findIndex(x => x.name === bn); if (i < 0) continue; const h = bn === q.b[0] ? q.g : realWep(q.n, q.v).g, W = new THREE.Group(); gearMesh(h, q.v, q.u); if (B31[u.cls]?.gr) h.traverse(k => { if (k.isMesh) k.material.color.multiply(new THREE.Color(B31[u.cls].gr)); }); if (q.s === 'c' && list.some(x => x[0] === 'Cape')) flatBack(h); if (q.s === 'c' && yz) yakaIn(h, u.g === 'f'); h.position.y = 1; W.add(h); W.matrixAutoUpdate = false; W.matrix.copy(u.skel.boneInverses[i]); if (q.s === 'c') W.matrix.multiply(new THREE.Matrix4().makeTranslation(0, 0, -.001).scale(new THREE.Vector3(1.03, 1, 1.17))); /* alttaki giysinin dışında kalsın */ if (bn.endsWith('_r')) W.matrix.multiply(new THREE.Matrix4().makeScale(-1, 1, 1)); if (u.g === 'f') W.matrix.multiply(new THREE.Matrix4().makeTranslation(0, .06, 0).scale(new THREE.Vector3(.92, .955, .95))); u.skel.bones[i].add(W); u.attached.push(W); } }
  if (L.pet && !PETS[L.pet]?.mon) { const pt = buildPet(L.pet); pt.position.set(.75, 2.1, -.3); w.add(pt); u.attached.push(pt); u.pet = pt; } else u.pet = null;
  u.lookKey = JSON.stringify(L);
}
export const applyLook = heroLook;
// Karanlık gerçekçi insansı düşmanlar: kahraman iskeleti + yıpranmış kıyafet, solgun/çürük ten, parlayan gözler
const MON_HERO = {
  c_melek: { g: 'f', set: 'robe', L: { skinHex: 0xc8b49c, clothHex: 0x8a7a60, capeHex: 0x5a4a34, hc: 3, y: 0, cr: 1, wing: 'Melek Kanatları' }, wb: 'Kılıç' },
  cultist: { g: 'm', set: 'robe', L: { skinHex: 0xb89478, clothHex: 0x5a1210, capeHex: 0x3a0806, hr: 0, cr: 0, eyes: 0xff3010 }, wb: 'Hançer' },
  orc: { g: 'm', set: 'barb', L: { skinHex: 0xa88468, clothHex: 0x4a4238, capeHex: 0x2a2420, cr: 0, br: 0, gr: 0, y: 2, hc: 1 }, wb: 'Topuz' },
  orcskull: { g: 'm', set: 'plate', L: { skinHex: 0x8a7a6a, clothHex: 0x2a2a2e, capeHex: 0x1a1a1e, hr: 1, cr: 2, gr: 1, br: 1, eyes: 0xff2010, w: 3 }, wb: 'Tırpan' },
  ninja: { g: 'f', set: 'hunter', L: { skinHex: 0xc8a888, clothHex: 0x1c1c22, capeHex: 0x101014, hr: 0, cr: 1, gr: 0, br: 0, eyes: 0xa0e0ff }, wb: 'Hançer' },
};
// v21 Grim Dawn/Diablo görünümü: canavar malzemeleri soldurulur, koyulaşır, matlaşır (oyuncak/çizgi film doygunluğu yerine) — malzemeler kopyaya özel
const _gc = new THREE.Color(); function grimify(o, vein, er) { o.traverse(c => { if (!c.isMesh || !c.material) return; for (const m of [].concat(c.material)) { if (m.userData.grim || !m.color) continue; m.userData.grim = 1; if (m.name.startsWith('b29_')) { charShade(m, er ? { bump: .3, rim: 1.8 } : { bump: 0 }); if (er) m.color.multiplyScalar(.76); continue; } /* v29: yüzeyi Blender'da pişti; v29.2: sıradan düşman (er) zeminden koyu + kenarı ışıklı, silüeti kalabalıkta okunur */ if (!m.transparent) { const ge = c.geometry; if (!ge.boundingBox) ge.computeBoundingBox(); const bs = ge.boundingBox.getSize(new THREE.Vector3()); charShade(m, { bump: .7, vein, scale: (/fungi|forest|mush/i.test(m.name + c.name) || vein === 0x8aa818 ? 3.4 : 9) / (Math.max(bs.x, bs.y, bs.z) || 1) }); } const l = m.color.r * .3 + m.color.g * .59 + m.color.b * .11; m.color.lerp(_gc.setRGB(l, l, l), .35).multiplyScalar(.82); if (m.roughness != null) m.roughness = Math.max(m.roughness, .72); } }); return o; }
export function gltfMonster(type, size) { const r = gltfMonster0(type, size); if (!r) return r; grimify(r, bossVein(type), !MONSTERS[type]?.boss); return dressBoss(type, r, A, charShade); }
function gltfMonster0(type, size) {
  const h = MON_HERO[type];
  if (h && A.hero) { const w = heroBuild(h.g, { cls: h.wb === 'Asa' ? 'sorc' : 'barb' }); if (w) { const L = Object.assign({ s: 0, c: 0, k: 0, h: 2, w: 2, g: h.g === 'f' ? 1 : 0, y: 0, hc: 0, wb: h.wb || '', wr: 0, wu: 0, hb: '', hr: -1, cr: -1, gr: -1, br: -1 }, h.L); w.userData.mon = 1; Object.assign(w.userData, { sep: type === 'ashking' /* zırhına ayrı işlem yapılıyor */, set: h.set, extra: h.extra, cape: h.cape }); applyLook(w, L); if (h.scale) w.userData.root.scale.multiplyScalar(h.scale); w.userData.mon = 1; if (h.wb === 'Asa' || type === 'cultist') { w.userData.def.atk = 'Spell_Simple_Shoot'; w.userData.def.idle = 'Spell_Simple_Idle_Loop'; } if (type === 'zombie' || type === 'ghoul') w.userData.def.atk = 'Punch_Cross'; return w; } }
  const d = MON_DEF[type]; return umBuild(d, d.h || 1.9); }
// NPC'ler gerçekçi kahraman modeliyle (cinsiyet, saç, kıyafet, eldeki eşya)
const NPC_HERO = { npc_vendor: { g: 'f', L: { clothHex: 0x7a5418, capeHex: 0x4a2a14, c: 3, k: 2, y: 1, hc: 2, cr: 0, s: 1 }, w: '' }, npc_smith: { g: 'm', L: { clothHex: 0x5c3014, capeHex: 0x33241a, c: 6, y: 2, hc: 0, gr: 1, br: 0, s: 2, w: 3 }, w: 'Topuz' },
  npc_gamble: { g: 'm', L: { clothHex: 0x4a1c3a, capeHex: 0x2a1422, c: 5, k: 5, hr: 1, cr: 1, s: 0, y: 0 }, w: 'Hançer' }, npc_healer: { g: 'f', set: 'robe', L: { clothHex: 0x7c7050, capeHex: 0x4c5a38, c: 1, k: 1, hr: 0, y: 0, hc: 3, s: 0 }, w: 'Asa' },
  npc_quest: { g: 'm', set: 'plate', cape: 1, L: { c: 6, y: 2, hc: 0, gr: 1, br: 1, cr: 0, s: 1, w: 3 }, w: 'Kılıç', scale: 1.08 }, npc_guard: { g: 'm', set: 'plate', cape: 1, L: { c: 6, y: 1, hc: 1, gr: 1, br: 1, cr: 1, s: 2, w: 2 }, w: 'Tırpan' },
  npc_villager0: { g: 'f', L: { c: 2, k: 1, y: 1, hc: 2, s: 0 }, w: '' }, npc_villager1: { g: 'm', L: { c: 4, k: 2, hr: 0, y: 2, hc: 1, s: 1 }, w: '' },
  npc_villager2: { g: 'f', L: { c: 5, k: 3, y: 0, hc: 3, s: 2 }, w: '' }, npc_villager3: { g: 'm', L: { c: 1, k: 5, y: 1, hc: 0, gr: 0, s: 0 }, w: 'Topuz' },
  npc_bard: { g: 'm', set: 'robe', L: { clothHex: 0x5e1a16, capeHex: 0x3a2a14, c: 2, k: 4, hr: 1, y: 0, hc: 2, s: 0 }, w: '' },
  // v14 yan görev NPC'leri (açık dünya)
  npc_side0: { g: 'f', L: { c: 5, k: 2, y: 2, hc: 3, s: 0 }, w: '' }, npc_side1: { g: 'm', L: { c: 1, k: 5, hr: 1, y: 2, hc: 0, gr: 0, s: 0 }, w: 'Topuz' },
  npc_side2: { g: 'm', L: { c: 3, k: 1, hr: 0, y: 1, hc: 2, s: 0 }, w: 'Asa' }, npc_side3: { g: 'f', L: { c: 4, k: 3, y: 0, hc: 1, cr: 0, s: 1 }, w: 'Hançer' },
  npc_side4: { g: 'f', L: { c: 6, k: 4, y: 1, hc: 0, hr: 1, s: 1 }, w: 'Hançer' }, npc_side5: { g: 'm', L: { c: 5, k: 5, hr: 1, cr: 0, y: 0, hc: 3, s: 0 }, w: '' },
  cocuk0: { g: 'f', L: { c: 6, k: 3, y: 1, hc: 0, hr: 1, s: 0, cr: 0, gr: 0 }, w: '', scale: .98 }, cocuk1: { g: 'm', L: { c: 5, k: 3, y: 2, hc: 3, hr: 1, s: 0, cr: 0, gr: 0 }, w: '', scale: .9 },
  npc_goblin: { g: 'm', L: { skinHex: 0x7a9a4a, c: 4, k: 3, cr: 0, gr: 0, y: 3, hc: 1, eyes: 0xffcc40, h: 0, w: 4 }, w: 'Topuz', scale: .72 } };
export function gltfNpc(kind) {
  const h = NPC_HERO[kind];
  if (h && A.hero) { const w = heroBuild(h.g, { cls: 'npc' }); if (w) { const L = Object.assign({ s: 0, c: 0, k: 0, h: 2, w: 2, g: h.g === 'f' ? 1 : 0, y: 0, hc: 0, wb: h.w, wr: 0, wu: 0, hb: '', hr: -1, cr: -1, gr: -1, br: -1 }, h.L); Object.assign(w.userData, { npc: 1, set: h.set || 'npc', cape: h.cape }); applyLook(w, L); if (h.scale) w.userData.root.scale.multiplyScalar(h.scale); w.userData.npc = 1; return w; } } return null; }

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
// v27 adım ölçümü: yer hızını kutudan değil AYAK KEMİĞİNDEN oku (kutuya pelerin, kanat, asa, yoldaş giriyordu → adım 24 birim sanılıyor, kahraman kayıyordu)
const GAIT = new WeakMap(), _gv = new THREE.Vector3(), _gw = new THREE.Vector3();
function gaitOf(w, name) {
  if (w.userData.um) { const g = ADIM[w.userData.um + ' ' + name]; if (g !== undefined) return g * w.children[0].scale.y * w.scale.y; } // v28: önceden ölçülmüş (deri noktalarından)
  const u = w.userData, k = name + w.scale.y.toFixed(2), G = GAIT.get(u.clips) || {}; GAIT.set(u.clips, G); if (k in G) return G[k];
  const clip = u.clips[name]; let feet = [], v = 0; w.traverse(o => { if (o.isBone && /foot|ankle|hoof|paw|(^|_)ball_[lr]$/i.test(o.name) && !/leaf|end|ctrl|ik|pole/i.test(o.name)) feet.push(o); }); feet = feet.slice(0, 6);
  if (clip && feet.length) { const mx = new THREE.AnimationMixer(u.mixer.getRoot()); mx.clipAction(clip).play(); const N = 24, T = clip.duration, P = feet.map(() => []);
    for (let i = 0; i <= N; i++) { mx.setTime(T * i / N * .9999); w.updateMatrixWorld(true); w.getWorldPosition(_gw); feet.forEach((f, j) => { f.getWorldPosition(_gv); P[j].push([_gv.x - _gw.x, _gv.y, _gv.z - _gw.z]); }); }
    mx.stopAllAction(); const V = []; for (const q of P) { const ys = q.map(a => a[1]), lo = Math.min(...ys), hi = Math.max(...ys); for (let i = 0; i < N; i++) if ((q[i][1] + q[i + 1][1]) / 2 < lo + (hi - lo) * .22) V.push(Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][2] - q[i][2]) * N / T); }
    V.sort((a, b) => a - b); v = V[V.length * .6 | 0] || 0; }
  if (!(v > .3)) { const sz = new THREE.Vector3(); if (u.skel) { const b = new THREE.Box3(); for (const o of u.skel.bones || []) b.expandByPoint(o.getWorldPosition(_gv)); b.getSize(sz); } const h = Math.min(6, Math.max(.6, sz.y || 1.8, Math.max(sz.x, sz.z) * .7)); v = h * (/run|sprint|jog/i.test(name) ? 2.4 : .85); }
  return G[k] = v; }
/** koşarken saldırı: klibin yalnız üst gövdesi. Bacaklar koşmaya devam eder */
function upperClip(w, name) { const u = w.userData, n = name + '^'; if (n in u.clips) return u.clips[n] && n; const c = u.clips[name]; let sp = null; w.traverse(o => { if (!sp && o.isBone && /spine|torso|chest|abdomen/i.test(o.name)) sp = o; }); if (!c || !sp) { u.clips[n] = null; return null; }
  const S = new Set(); sp.traverse(o => S.add(THREE.PropertyBinding.sanitizeNodeName(o.name))); const tr = c.tracks.filter(t => S.has(t.name.slice(0, t.name.lastIndexOf('.'))) || S.has(t.name.split('.')[0].replace(/^.*\[|\]$/g, ''))); u.clips[n] = tr.length ? new THREE.AnimationClip(n, c.duration, tr) : null; return u.clips[n] && n; }
const WHOLE = /Roll|Jump|Dodge|Death|Hit|Spin|Slide/i, _ty = new THREE.Vector3(), _tq = new THREE.Quaternion(), _tr = new THREE.Quaternion();
export function playUpper(w, name, dur, at = 0) { const u = w.userData, n = upperClip(w, name); if (!n) return false; const a = act(w, n), len = a.getClip().duration; if (u.up && u.up.a !== a) u.up.a.stop(); a.reset(); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.timeScale = dur ? Math.max(.6, Math.min(3.5, len / dur)) : 1; a.time = at; a.enabled = true; a.setEffectiveWeight(.01); a.play(); u.up = { a, t: (len - at) / a.timeScale, e: 0 }; return true; }
function upperTick(u, dt) { const q = u.up; if (!q) return; q.t -= dt; q.e += dt; const k = Math.min(1, q.e / .07, Math.max(0, q.t) / .14); if (q.t <= 0) { q.a.stop(); u.up = null; } else q.a.setEffectiveWeight(Math.max(.01, k * k * 14)); }
/** gövdeyi nişana çevir: bacaklar gittiği yöne, omuzlar hedefe */
function twist(u, s, dt) { const want = s.aimT > 0 ? Math.max(-1.75, Math.min(1.75, s.aim || 0)) : 0; if (s.aimT > 0) s.aimT -= dt; u.tw = (u.tw || 0) + (want - (u.tw || 0)) * Math.min(1, dt * 14); if (Math.abs(u.tw) < .02) return; u.twB ||= ['spine_01', 'spine_02', 'spine_03'].map(n => u.bones?.[n]).filter(b => b?.isBone); for (const b of u.twB) { b.parent.getWorldQuaternion(_tq).invert(); _ty.set(0, 1, 0).applyQuaternion(_tq).normalize(); b.quaternion.premultiply(_tr.setFromAxisAngle(_ty, u.tw / u.twB.length)); } }
const SKILL_ANIM = {
  cleave: '2H_Melee_Attack_Slice', leap: 'Jump_Full_Short', whirl: '2H_Melee_Attack_Spin', warcry: 'Cheer', quake: '2H_Melee_Attack_Chop',
  k_s_ember: 'Spellcast_Shoot', k_s_wave: 'Spellcast_Raise', k_s_grip: 'Spellcast_Long', k_s_ash: 'Spellcast_Raise', k_s_rock: 'Spellcast_Long',
  firebolt: 'Spellcast_Shoot', fireball: 'Spellcast_Shoot', frostnova: 'Spellcast_Raise', teleport: 'Spellcast_Raise', meteor: 'Spellcast_Long',
  arrow: '2H_Ranged_Shoot', multishot: '2H_Ranged_Shoot', vault: 'Dodge_Forward', trap: 'Throw', rain: '2H_Ranged_Shoot',
  rotblade: '1H_Melee_Attack_Slice_Diagonal', cloud: 'Throw', shieldbash: 'Block_Attack', shroud: 'Cheer', pestilence: '1H_Melee_Attack_Stab',
};
// v18.0.6: kahraman modelinde yalnız ilk becerilerin animasyonu tanımlıydı; sonradan eklenenler 'Sword_Attack'a düşüyordu (okçu kılıç savuruyor gibiydi).
// Sınıf + beceri türüne göre seç: okçu nişan alıp atar, büyücüler büyü atar, keşiş yumruk atar, yakın dövüşçüler kılıç savurur.
const H_RANGED = new Set(['hunter']), H_CASTER = new Set(['sorc', 'necro', 'plague', 'tempest', 'druid', 'alch']), H_FIST = new Set(['monk']);
// v29.3 savuruş zinciri: art arda vuruşlar birbirini sürdüren ayrı hamleler (1,4 sn ara verilirse baştan). [klip, süre]; k: = yalnız kalkan eldeyken
const Z1 = ['Kilic1', .56], Z2 = ['Kilic2', .66], Z3 = ['Kilic3', .85], AT = ['Firlat', .62];
const ZINCIR = { ayi: [['Punch_Cross', .38], ['Punch_Jab', .38], ['Kilic3', .6]], k_d_seed: [['Spell_Simple_Shoot', .42], ['Punch_Cross', .42], ['Spell_Simple_Enter', .5]], k_n_spear: [['Spell_Simple_Shoot', .42], ['Punch_Cross', .42], ['Spell_Simple_Enter', .5]], cleave: [Z1, Z2, Z3], k_b_rend: [Z1, Z2, ['Kilic3', .95]], k_b_rift: [Z3], quake: [Z3], whirl: [['Kilic2', .7]], k_b_axe: [AT], k_p_blade: [Z2, Z1], rotblade: [Z2, Z1], k_p_hook: [AT], k_c_seal: [Z1, ['k:KalkanVur', .5], Z3], k_c_shield: [['k:KalkanVur', .5]], shieldbash: [['k:KalkanVur', .5]], k_c_hammer: [Z3],
  k_k_cut: [Z2, Z1, Z3], k_k_harvest: [['Kilic2', .65]], k_k_spear: [AT], k_t_static: [Z1, Z2], k_a_oil: [AT], k_h_spikes: [AT], k_m_point: [['Punch_Jab', .4], ['Punch_Cross', .45], ['Kanca', .5]], k_m_kick: [['SicraJump', .5]] };
function heroHamle(u, s) {
  const Z = ZINCIR[s.sk]; if (!Z) return null; const n = performance.now(), i = s.zn ? (s.zn - 1) % Z.length : u.zk === s.sk && n - u.zt < 1400 ? (u.zi + 1) % Z.length : 0; u.zk = s.sk; u.zt = n; u.zi = i;
  let [k, d] = Z[i]; if (k.startsWith('k:')) { k = k.slice(2); if (!u.kalkan) [k, d] = Z1; } if (!u.clips[k]) return null; s.animDur = Math.max(s.animDur || 0, d); return k;
}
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
  if (u.wings || u.pet || (u.glow && u.glow.length)) { const t = performance.now() / 1000;
    if (u.wings) { const f = u.wings.userData.flap, a = Math.sin(t * (s.mv > .3 ? 5 : 2)) * (s.mv > .3 ? .35 : .15); f[0].rotation.y = a; f[1].rotation.y = -a; if (u.wings.userData.halo) u.wings.userData.halo.material.opacity = .25 + Math.sin(t * 2) * .1; }
    if (u.pet) { u.pet.position.y = 2.1 + Math.sin(t * 2.2) * .12; u.pet.position.x = .75 + Math.sin(t * .9) * .15; if (u.pet.userData.flap) { const a = Math.sin(t * 9) * .5; u.pet.userData.flap[0].rotation.y = a; u.pet.userData.flap[1].rotation.y = -a; } u.pet.userData.mixer?.update(dt); }
    if (u.glow) for (const gl of u.glow) { if (gl.sp && gl.lv >= 13) gl.sp.material.opacity = .16 + Math.sin(t * 2.2) * .06; } }
  if (s.flash > 0) { s.flash -= dt; const f = Math.max(0, s.flash) / .15; u.mats.forEach((m, i) => { m.emissive.setHex(f > 0 ? 0xc8481c : u.emis[i][0]); m.emissiveIntensity = f > 0 ? f * .1 : u.emis[i][1]; /* v25: bembeyaz siluet yerine sıcak parıltı; biçim kaybolmaz */ }); }
  if (s.dead) { if (!s.deadPlayed) { s.deadPlayed = true; u.tip = !act(w, N.death); playOnce(w, N.death, u.um ? (s.boss ? 2.4 : 1.5) : 0, true); } s.dt = (s.dt || 0) + dt; if (u.har) harPre(u); if (u.tip) w.rotation.z = Math.min(1.45, s.dt * 4); if (s.dt > 2.6) w.position.y = -(s.dt - 2.6) * .5; if (u.ag) agPre(u); limbPre(u); u.mixer.update(u.yig ? dt * Math.max(0, Math.min(1, (u.yig + .5 - s.dt) / .5)) : dt); limbPost(u, dt, u.fax || 0, u.faz || 0, 34, 4.5); return; }
  if (s.deadPlayed) { s.deadPlayed = false; u.one = null; u.curName = ''; w.position.y = 0; w.rotation.z = 0; }
  if (s.atkNew) { s.atkNew = false; let nm = (N.sk ? (u.hero && heroHamle(u, s)) || N.sk[s.sk] || (u.hero && heroSkAnim(s.sk)) : s.anim || SKILL_ANIM[s.sk]) || u.def.atk || N.atk; if (s.zn === 3 && u.clips.Kalk) { nm = 'Kalk'; s.animDur = .74; } /* V31 ayı: üçüncü vuruşta ayağa kalkıp iki pençeyle iner */ if (u.kalkan && nm === 'Spell_Simple_Shoot' && u.clips.KalkanVur) { nm = 'KalkanVur'; s.animDur = Math.max(s.animDur || 0, .5); } /* V30 kalkanlı kahraman büyüyü kalkanın yüzüyle iter (eskiden kalkanı tepsi gibi yatırıyordu) */ if (!(s.mv > .12 && !WHOLE.test(nm) && playUpper(w, nm, s.animDur || .55))) playOnce(w, nm, s.animDur || .55); }
  if (s.hitNew) { s.hitNew = false; if (!u.one && s.mv < .2) playOnce(w, N.hit[Math.random() < .5 ? 0 : 1], .35); }
  if (u.one && !u.one.hold && s.mv > .3 && u.one.t > .12 && !WHOLE.test(u.curName) && playUpper(w, u.curName.slice(1), u.one.t + u.one.a.time / u.one.a.timeScale, u.one.a.time)) { u.one = null; } // dururken başlayan büyü sırasında yürüyünce bacaklar serbest kalır
  upperTick(u, dt);
  if (u.one) { u.one.t -= dt; if (u.one.t <= 0 && !u.one.hold) { u.one = null; u.curName = ''; } }
  if (!u.one) {
    const vel = s.vel ?? speed * s.mv, wn = u.clips[u.def.walk] ? u.def.walk : N.walk;
    if (s.mv > .12 && !s.dur) { const gw = u.gW ??= gaitOf(w, wn), gr = u.gR ??= u.clips[N.run] ? gaitOf(w, N.run) : 0; let run;
      if (u.um) { const T = g => g ? vel / g : 0, tw = T(gw), tr = T(gr), dev = t => t ? Math.abs(Math.log(t)) : 9; run = !!u.clips[N.run] && (tw && tr ? dev(tr) < dev(tw) : tr || !tw); const c = u.clips[run ? N.run : wn], t = run ? tr : tw; playLoop(w, run ? N.run : wn, t ? Math.max(.6, Math.min(3, c.duration / .3, t)) : Math.max(.8, Math.min(1.4, vel / 3))); }
      else { run = gr && (vel > gw * 1.7 || vel > gr * .75); playLoop(w, run ? N.run : wn, Math.max(.5, Math.min(3, vel / (run ? gr : gw)))); } }
    else { if (s.atk >= 0) u.fgt = performance.now(); playLoop(w, s.stun ? N.stun : u.hero && !u.mon && performance.now() - (u.fgt || -9e9) > 5000 ? 'Idle_Loop' : (u.def.idle || N.idle), 1); } // v25: savaş duruşu yalnız dövüşte, sonra dik durur
  }
  if (u.ag) agPre(u); if (u.har) harPre(u); if (u.limbE) limbPre(u);
  u.macc = (u.macc || 0) + dt; u.fc = (u.fc || 0) + 1; if (u.fc % (s.lod || 1) === 0 || u.one) { u.mixer.update(u.macc); u.macc = 0; }
  if (u.hero && (s.aimT > 0 || Math.abs(u.tw || 0) > .02)) twist(u, s, dt);
  if (u.um && s.yy != null && !(s.lod > 1) && !u.def.wraith) harCan(w, u, s, dt, !!u.one || s.stun || s.frz || w.position.y > .05);
  if (u.hero && !u.mon && !u.npc && s.yy != null && !(s.lod > 1)) harPost(w, u, s, dt, !!u.one || s.stun || w.position.y > .05);
  if (u.limbE) limbPost(u, dt); if (u.um && !(s.lod > 1)) agPost(w, u, s, dt);
  if (u.capeU) capeSway(w, u, dt);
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
export function propClone(name, scale = 1) { const p = A.props[name]; if (!p) return null; texNeed(p); const c = p.clone(true); c.scale.setScalar(scale); return c; }
/** Aynı objeyi çok sayıda yerleştirmek için InstancedMesh grubu. mats: Matrix4[] */
const SHADOW_MAT = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
/** aynı malzemeli parçaları (yosun kümesi 24, çalı 8 ayrı ağ) tek ağa indirir; görüntü aynı, çizim 24 → 1. Sonuç model başına bir kez üretilir */
const JOIN = new WeakMap();
function joinParts(src, parts, mm) {
  let R = JOIN.get(src); if (R) return R; const by = new Map(); R = [];
  parts.forEach((o, i) => { const mt = mm.length ? mm[Math.min(i, mm.length - 1)] : o.material; (by.get(mt) || by.set(mt, []).get(mt)).push(o); });
  for (const [mt, L] of by) {
    if (L.length < 2 || Array.isArray(mt)) { for (const o of L) R.push({ geometry: o.geometry, material: mt, matrixWorld: o.matrixWorld }); continue; }
    const KS = ['position', 'normal', 'uv'].filter(k => L.every(o => o.geometry.attributes[k])), v = new THREE.Vector3(), N = L.reduce((a, o) => a + o.geometry.attributes.position.count, 0), out = {}, idx = []; let base = 0;
    for (const k of KS) out[k] = new Float32Array(N * (k === 'uv' ? 2 : 3));
    for (const o of L) { const g = o.geometry, n = g.attributes.position.count, nm = new THREE.Matrix3().getNormalMatrix(o.matrixWorld), flip = o.matrixWorld.determinant() < 0;
      for (let i = 0; i < n; i++) { v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(o.matrixWorld).toArray(out.position, (base + i) * 3); if (out.normal) v.fromBufferAttribute(g.attributes.normal, i).applyMatrix3(nm).normalize().toArray(out.normal, (base + i) * 3); if (out.uv) { out.uv[(base + i) * 2] = g.attributes.uv.getX(i); out.uv[(base + i) * 2 + 1] = g.attributes.uv.getY(i); } }
      const c = g.index ? g.index.count : n; for (let i = 0; i < c; i += 3) { const t = [i, i + 1, i + 2].map(q => base + (g.index ? g.index.getX(q) : q)); if (flip) t.reverse(); idx.push(...t); } base += n; }
    const G = new THREE.BufferGeometry(); for (const k of KS) G.setAttribute(k, new THREE.BufferAttribute(out[k], k === 'uv' ? 2 : 3)); G.setIndex(idx); G.computeBoundingSphere(); R.push({ geometry: G, material: mt, matrixWorld: new THREE.Matrix4() });
  }
  JOIN.set(src, R); return R;
}
/** v29.2: Poly Haven modellerinin çoğu katalog dizilişidir (3 ağaç, 12 yosun yan yana). Ayrı duran parçaların kutularını verir; tek parçaysa bütün kutu */
const PVAR = new Map(), merkezde = (o, b) => { o.geometry.boundingBox || o.geometry.computeBoundingBox(); const c = o.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(o.matrixWorld); return c.x >= b.min.x && c.x <= b.max.x && c.z >= b.min.z && c.z <= b.max.z; };
export function propVar(name) {
  let R = PVAR.get(name); if (R) return R; const p = A.props[name]; if (!p) return []; R = []; p.updateMatrixWorld(true);
  p.traverse(o => { if (o.isMesh) R.push(new THREE.Box3().setFromObject(o)); });
  for (let d = 1; d;) { d = 0; for (let i = 0; i < R.length && !d; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i], b = R[j], ex = Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x), ez = Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z), w = .12 * Math.min(a.max.x - a.min.x + a.max.z - a.min.z, b.max.x - b.min.x + b.max.z - b.min.z); if (ex > w && ez > w || ex > 0 && ez > 0 && ex * ez > .3 * Math.min((a.max.x - a.min.x) * (a.max.z - a.min.z), (b.max.x - b.min.x) * (b.max.z - b.min.z))) { a.union(b); R.splice(j, 1); d = 1; break; } } }
  PVAR.set(name, R); return R;
}
const VKEY = new WeakMap(), vkey = (src, i) => { let m = VKEY.get(src); if (!m) VKEY.set(src, m = []); return m[i] ||= {}; };
export function propInstances(name, mats, opts = {}) {
  const p = A.props[name]; if (!p || !mats.length) return null; texNeed(name.startsWith('phvl_') && A.props['ph_' + name.slice(5)] || p); const g = new THREE.Group(); const parts = [];
  // Ultra: çok kopyalı (uçurum, kaya duvarı, çalı) ph modellerinde yüksek poligonlu sürüm milyonlarca üçgen ediyordu → orta sürüm
  const mid = name.startsWith('ph_') && (mats.length > 24 || A.lowq) && (A.props['phvl_' + name.slice(3)] || A.props['phlo_' + name.slice(3)]);
  (mid || p).updateMatrixWorld(true); (mid || p).traverse(o => { if (o.isMesh) parts.push(o); });
  const VB = opts.box, tut = VB ? parts.map(o => merkezde(o, VB)) : null; if (VB && !tut.some(Boolean)) return null;
  const lo = !mid && opts.shadow !== false && name.startsWith('ph_') && A.props['phlo_' + name.slice(3)];
  // sadeleştirilmiş kopyada doku yok: malzemeyi asıl modelden al (aynı doku, ek bellek yok)
  const ms = name.startsWith('phvl_') ? A.props['ph_' + name.slice(5)] : mid ? p : null, mm = []; if (ms) ms.traverse(o => { if (o.isMesh) mm.push(o.material); });
  const sec = L => VB ? L.filter((_, i) => tut[i]) : L; if (VB && mm.length) while (mm.length < parts.length) mm.push(mm[mm.length - 1]);
  for (const o of joinParts(VB ? vkey(mid || p, opts.vi) : mid || p, sec(parts), sec(mm))) {
    let mat = o.material; if (opts.tint || opts.rough || opts.matte) { mat = mat.clone(); if (opts.matte) { mat.roughnessMap = mat.metalnessMap = null; mat.metalness = 0; mat.roughness = .96; mat.color.multiply(new THREE.Color(0x9a9690)); } if (opts.tint) mat.color.multiply(new THREE.Color(opts.tint)); if (opts.rough) { mat.roughness = 1; mat.metalness = 0; } }
    const im = new THREE.InstancedMesh(o.geometry, mat, mats.length), m = new THREE.Matrix4();
    mats.forEach((pm, i) => { m.multiplyMatrices(pm, o.matrixWorld); im.setMatrixAt(i, m); });
    im.castShadow = opts.shadow !== false && !lo; if (mid) im.userData.mid = 1; im.receiveShadow = true; im.userData.local = o.matrixWorld.clone(); im.computeBoundingSphere(); g.add(im);
  }
  if (lo) { lo.updateMatrixWorld(true); const lp = []; lo.traverse(o => { if (o.isMesh && (!VB || merkezde(o, VB))) lp.push(o); }); if (!lp.length) g.children.forEach(o => { o.castShadow = true; }); joinParts(VB ? vkey(lo, opts.vi) : lo, lp, [SHADOW_MAT]).forEach(o => { const im = new THREE.InstancedMesh(o.geometry, SHADOW_MAT, mats.length), m = new THREE.Matrix4();
    mats.forEach((pm, i) => { m.multiplyMatrices(pm, o.matrixWorld); im.setMatrixAt(i, m); }); im.castShadow = true; im.receiveShadow = false; im.layers.set(1); im.userData.shadowProxy = 1; im.computeBoundingSphere(); g.add(im); }); }
  g.userData.base = mats; return g;
}
