// Bölge (harita) inşası: zemin, duvarlar, objeler, ışık ve atmosfer
import { cliffGeo, sink } from './cliff.js'; import { gol } from './gol28.js'; import { bloodWell } from './kuyu28.js'; import { hideTent, caveMouth } from './dekor28.js';
import { stairwell, shrine, waystone, talePage, chaosPot } from './nesne28.js';
import { edgeMap, raise, setWalk } from './ground.js';
import { noiseTex } from './fx.js'; import { mounds, moundH } from './toprak29.js';
import { wallSet, aoTex, stainTex, sigilTex, gateMat, gateFrame } from './arch.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { npcModel, animate } from './models.js';
import { TILE, VILLAGES } from '../shared/data.js';
import { buildHall, HALL_TH } from './hall.js';
import { buildVillage, setCut, ilanTahtasi, tarikatTasi } from './village.js'; import { YZ, ruzgar } from './yuzey29.js'; setTimeout(() => { setCut(CUT.value); YZ.uVn.value = vnTex(); });
import { fuse } from './forge.js';
import { pillar } from './king28.js'; import { grave as kidGrave } from './ysolde28.js'; import { stake } from './azgarath28.js'; import { buildAtmo, updateAtmo, zoneEnv, skyEnv } from './atmo.js';
import { IZ, IZ_GLSL, IZ_ZEMIN, izAl, izAlHepsi } from './izler29.js';
import { A, gltfNpc, animateGltf, propClone, propInstances, propVar, pbrSet, propFit, texEvict, texNeed, glowTex } from './assets.js';
// Poly Haven PBR doku seçenekleri (bölge türüne göre; her bölge kendi tohumuna göre birini seçer)
const PBR_FLOOR = { town: ['rocky_trail_02', 'dirt_floor', 'cobblestone_floor_08', 'old_wood_floor', 'patterned_cobblestone', 'cobblestone_01', 'cobblestone_color', 'cobblestone_floor_04', 'grass_path_2', 'weathered_planks'], wilds: ['withered_grass', 'rocky_trail_02', 'forest_ground_04', 'dirt_floor', 'rocks_ground_05', 'forrest_ground_01', 'rocky_terrain_02', 'aerial_grass_rock', 'rocks_ground_02', 'gravelly_sand', 'forest_leaves_04'],
  d0: ['cobblestone_floor_08', 'stone_tiles_02', 'monastery_stone_floor', 'mossy_brick_floor', 'stone_floor', 'slab_tiles', 'large_floor_tiles_02'], d1: ['stone_tiles_02', 'cobblestone_floor_08', 'granite_tile', 'mixed_stone_tiles', 'cobblestone_floor_05', 'pebble_cemented_floor', 'cobblestone_floor_04', 'floor_tiles_06'], d2: ['volcanic_rock_tiles', 'dark_rock_02'], d3: ['snow_02', 'snow_01'], d4: ['brown_mud_03', 'brown_mud_02', 'mud_forest'], d5: ['rock_tile_floor', 'dark_rock_02', 'gray_rocks'] };
const PBR_WALL = { d0: ['granite_wall', 'rock_wall_10', 'rough_block_wall', 'castle_wall_slates', 'medieval_blocks_03'], d1: ['castle_wall_slates', 'granite_wall', 'rock_wall_13', 'medieval_blocks_03', 'defense_wall'], d2: ['rock_wall_13', 'rock_wall_08', 'granite_wall', 'quarry_wall'], d3: ['rock_boulder_dry', 'coral_fort_wall_03', 'rocks_ground_05', 'rock_wall_08'], d4: ['rock_face_03', 'mossy_stone_wall', 'mossy_rock', 'rock_wall_08'], d5: ['rock_wall_08', 'rock_face_03', 'dark_rock_02', 'rabdentse_ruins_wall'] };
/** v10 kesit (Diablo IV / Grim Dawn tarzı): duvarlar hiç hareket etmez; oyuncuyla kamera arasındaki kısım piksel düzeyinde noktalı şeffaflaşır */
const BX = new THREE.Box3(), CUT = { value: new THREE.Vector3(0, -999, 0) };
export const CUTB = { value: new THREE.Vector3() }; // dövüşülen boss: x, yarı genişlik (0 = yok), z
function addCut(mat, rock) {
  if (!mat || mat.userData.cut) return; izAl(mat); /* v29: büyü izi alır */ mat.userData.cut = 1; const prev = mat.onBeforeCompile, pk = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => '';
  mat.onBeforeCompile = (sh, r) => { if (prev) prev.call(mat, sh, r); sh.uniforms.uCut = CUT; sh.uniforms.uCutB = CUTB;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCutW;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 cw = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        cw = instanceMatrix * cw;
      #endif
      vCutW = (modelMatrix * cw).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCutW; uniform vec3 uCut, uCutB;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      { float dz = vCutW.z - uCut.z, dx = abs(vCutW.x - uCut.x);
        float a = ${rock === 'h' ? 'smoothstep(.3, 1.1, dz) * (1. - smoothstep(13., 15., dz)) * (1. - smoothstep(1.9 + dz * .2, 2.8 + dz * .2, dx)) * smoothstep(.5, 1.1, vCutW.y)' : rock ? 'smoothstep(.4, 1.2, dz) * (1. - smoothstep(5., 6.5, dz)) * (1. - smoothstep(1.1 + dz * .22, 1.8 + dz * .22, dx)) * smoothstep(.9, 1.6, vCutW.y)' : 'smoothstep(.2, .9, dz) * (1. - smoothstep(6., 7.5, dz)) * (1. - smoothstep(1.5 + dz * .28, 2.4 + dz * .28, dx)) * smoothstep(.25, .7, vCutW.y)'};
        if (uCutB.y > .5) { dz = vCutW.z - uCutB.z; dx = max(0., abs(vCutW.x - uCutB.x) - uCutB.y); a = max(a, ${rock === 'h' ? 'smoothstep(.3, 1.1, dz) * (1. - smoothstep(13., 15., dz)) * (1. - smoothstep(1.9 + dz * .2, 2.8 + dz * .2, dx)) * smoothstep(.5, 1.1, vCutW.y)' : rock ? 'smoothstep(.4, 1.2, dz) * (1. - smoothstep(5., 6.5, dz)) * (1. - smoothstep(1.1 + dz * .22, 1.8 + dz * .22, dx)) * smoothstep(.9, 1.6, vCutW.y)' : 'smoothstep(.2, .9, dz) * (1. - smoothstep(6., 7.5, dz)) * (1. - smoothstep(1.5 + dz * .28, 2.4 + dz * .28, dx)) * smoothstep(.25, .7, vCutW.y)'}); } /* boss da duvar/kaya arkasında kalmaz */ // v17.4: kayalarda yalnız oyuncunun tam önü ve üst kısım (doku sürekli kaybolmasın, yol kenarı görünsün)
        vec3 cb = floor(vCutW * vec3(1.7, 2.6, 1.7)); float br = fract(sin(mod(dot(cb, vec3(12.99, 78.2, 37.7)), 6.2831)) * 437.58), n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
        if (smoothstep(.47, .55, a + (br - .5) * .34) > n * .98 + .01) discard; }`); };
  mat.customProgramCacheKey = () => pk() + '|cut' + (rock === 'h' ? 'h' : rock ? 'r' : 'w'); mat.needsUpdate = true;
}
// v25: menzili dışındaki ateş ışığı piksel başına hesaplanmaz (sonuç zaten sıfırdı; görüntü aynı, zayıf GPU'da zemin belirgin ucuzlar)
{ const C = THREE.ShaderChunk, a = C.lights_fragment_begin, i = a.indexOf('RE_Direct( directLight', a.indexOf('getPointLightInfo( pointLight')); if (i > 0) C.lights_fragment_begin = a.slice(0, i) + 'if ( directLight.visible ) ' + a.slice(i); const b = C.lights_fragment_begin, j = b.indexOf('RE_Direct( directLight', b.indexOf('getSpotLightInfo( spotLight')); if (j > 0) C.lights_fragment_begin = b.slice(0, j) + 'if ( directLight.visible ) ' + b.slice(j); /* v31: fener konisi dışındaki piksel de atlanır */ }
/* v31: 17 nokta ışığın çoğu piksele uzaktır ya da sönüktür; menzil denetimi kök/üs hesabından önce yapılır, sonuç aynı */
{ const C = THREE.ShaderChunk, h = 'light.direction = normalize( lVector );\n\n\t\tfloat lightDistance = length( lVector );\n\n\t\tlight.color = pointLight.color;', p = C.lights_pars_begin; if (p.includes(h)) C.lights_pars_begin = p.replace(h, 'light.visible = false; light.color = vec3( 0. ); light.direction = vec3( 0., 1., 0. ); float d2 = dot( lVector, lVector ); if ( pointLight.color == vec3( 0. ) || ( pointLight.distance > 0. && d2 >= pointLight.distance * pointLight.distance ) ) return;\n' + h); else console.warn('ışık yaması tutmadı'); }
/* v31: gölge süzgecinin beş noktası sabit; piksel başına beş sin/cos yerine tek dönüş, aynı sonuç */
{ const C = THREE.ShaderChunk, N = ['vec2(0.31623, 0.00000)', 'vec2(-0.40387, 0.36998)', 'vec2(0.06182, -0.70440)', 'vec2(0.50906, 0.66397)', 'vec2(-0.93418, -0.16524)']; let k = 0; C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace(/float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;/g, m => m + ' float pc = cos( phi ), ps = sin( phi ); mat2 pR = mat2( pc, ps, - ps, pc );').replace(/vogelDiskSample\( (\d), 5, phi \)/g, (m, i) => { k++; return '( pR * ' + N[i] + ' )'; }); if (k < 5) console.warn('gölge yaması tutmadı'); }
/** V31: duvar ve sütun gölgesi yerde cetvelle çizilmiş gibi duruyordu; zeminde gölge sınırı taşın girintisine göre kırılır. Kayma zemin düzleminde yapılır, yoksa gölge lekelenir */
{ const C = THREE.ShaderChunk, a = 'vSpotLightCoord[ i ]', s = C.lights_fragment_begin, k = s.lastIndexOf(a, s.indexOf(')', s.indexOf('getShadow( spotShadowMap'))); if (k > 0) { C.lights_fragment_begin = s.slice(0, k) + '( vSpotLightCoord[ i ] + spotLightMatrix[ i ] * gKir )' + s.slice(k + a.length); C.lights_fragment_begin = '\n#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0\n vec4 gKir = vec4( 0. ); if ( dot( nonPerturbedNormal, viewMatrix[ 1 ].xyz ) > .9 ) { vec2 gp = ( - vViewPosition * mat3( viewMatrix ) + cameraPosition ).xz; gKir.xz = .085 * sin( gp.yx * 2.3 + 1.7 * sin( gp * 1.1 ) ) + .035 * sin( gp.yx * 6.1 + gp * 2.7 ) + .025 * sin( gp.yx * 14.3 - gp * 5.9 ); }\n#endif\n' + C.lights_fragment_begin;
  C.shadowmap_pars_fragment = '#if NUM_SPOT_LIGHT_COORDS > 0\n uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];\n#endif\n' + C.shadowmap_pars_fragment; } else console.warn('gölge kenarı yaması tutmadı'); }
/* v31: ışığın hiç ulaşmadığı piksel (arkası dönük, gölgede, menzil ucu) parlaklık hesabına girmez; sonuç zaten sıfırdı */
{ const C = THREE.ShaderChunk, h = 'vec3 irradiance = dotNL * directLight.color;'; C.lights_physical_pars_fragment = C.lights_physical_pars_fragment.replace(h, h + '\n#if !defined( USE_CLEARCOAT ) && !defined( USE_SHEEN )\n if ( max( irradiance.r, max( irradiance.g, irradiance.b ) ) < .002 ) return;\n#endif'); }
/* v31 beden gölgesi: fenerin gölgesi yerde yalnız feneri değil öteki ışıkları da kısar; yoksa ocak ve gök ışığı gölgeyi %15'e kadar yıkıyordu. Yatay yüzeylerde, fenerin aydınlattığı kadar. */
{ const C = THREE.ShaderChunk, a = C.lights_fragment_begin, h = 'directLight.color *= ', k = a.indexOf('spotShadowMap['), b = a.lastIndexOf(h, k), e = a.indexOf(';', b); if (k > 0 && b > 0) { C.lights_fragment_begin = (a.slice(0, b) + 'fGolge = min( fGolge, mix( 1., ' + a.slice(b + h.length, e) + ', smoothstep( .2, 1.2, max( directLight.color.r, directLight.color.g ) ) ) ); directLight.color *= ' + a.slice(b + h.length)).replace('IncidentLight directLight;', 'IncidentLight directLight; float fGolge = 1.;');
/* 31.0.2: gölgesiz nokta ışıkları tek döngüde (three 17 ışığı 17 kez yazıyordu: gölgelendirici ~100 bin karakter, Windows'ta tanesi 1 sn'den uzun derleniyordu). Hesap aynı; sınırdaki opacity yalnız derleyicinin döngüyü yeniden açmasını önler. */
{ const C = THREE.ShaderChunk, a = C.lights_fragment_begin, b = a.indexOf('#pragma unroll_loop_start', a.indexOf('PointLight pointLight;')), son = '#pragma unroll_loop_end', e = a.indexOf(son, b) + son.length, g = a.slice(b, e), s = g.indexOf('#if defined( USE_SHADOWMAP )'), t = g.indexOf('#endif', s) + 6;
  if (b < 0 || s < 0 || !g.includes('i < NUM_POINT_LIGHTS;')) console.error('nokta ışığı döngüsü: three parçası değişmiş');
  else C.lights_fragment_begin = a.slice(0, b) + g.replace('i < NUM_POINT_LIGHTS;', 'i < NUM_POINT_LIGHT_SHADOWS;') + '\n' + (g.slice(0, s) + g.slice(t)).replace('#pragma unroll_loop_start', '').replace(son, '').replace('int i = 0; i < NUM_POINT_LIGHTS;', 'int i = NUM_POINT_LIGHT_SHADOWS; i < NUM_POINT_LIGHTS - int( opacity < - 1. );') + a.slice(e); }
  C.lights_fragment_end += '\n#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0\n { float gz = mix( 1., fGolge, .55 * smoothstep( .55, .85, dot( nonPerturbedNormal, viewMatrix[ 1 ].xyz ) ) ); reflectedLight.directDiffuse *= gz; reflectedLight.directSpecular *= gz; reflectedLight.indirectDiffuse *= gz; reflectedLight.indirectSpecular *= gz; }\n#endif\n'; } }
const LOD = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
/** 32x32 hücreli tekrarlı değer gürültüsü, bir kez hesaplanır (zemin gölgelendiricisi piksel başına ~11 kez okur; eskiden her biri 4 karma hesabıydı) */
let VN = null; export function vnTex() {
  if (VN) return VN; const S = 256, G = 32, K = S / G, L = Float32Array.from({ length: G * G * 4 }, Math.random), d = new Uint8Array(S * S * 4), g = (x, y, c) => L[((y % G) * G + x % G) * 4 + c], w = t => t * t * (3 - 2 * t);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x / K | 0, Y = y / K | 0, u = w(x / K - X), v = w(y / K - Y); for (let c = 0; c < 4; c++) d[(y * S + x) * 4 + c] = 255 * ((g(X, Y, c) * (1 - u) + g(X + 1, Y, c) * u) * (1 - v) + (g(X, Y + 1, c) * (1 - u) + g(X + 1, Y + 1, c) * u) * v); }
  VN = new THREE.DataTexture(d, S, S); VN.wrapS = VN.wrapT = THREE.RepeatWrapping; VN.magFilter = THREE.LinearFilter; VN.minFilter = THREE.LinearMipmapLinearFilter; VN.generateMipmaps = true; VN.needsUpdate = true; return VN;
}
/** Zemin harmanı: ikinci PBR setini büyük ölçekli gürültüyle karıştırır (renk + normal) */
/** ovada iki bölge zemini karo kenarından kesilmesin: j ve üstü bölgelerin köşedeki payı (5x5 karo ortalaması) */
function sinirAgirlik(bol, W, H, N) { const K = Array.from({ length: N + 1 }, () => new Float32Array((W + 1) * (H + 1))), C = (v, m) => v < 0 ? 0 : v >= m ? m - 1 : v; for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) { const i = y * (W + 1) + x; for (let b = -2; b < 2; b++) for (let a = -2; a < 2; a++) { const r = bol[C(y + b, H) * W + C(x + a, W)]; for (let j = 1; j <= r; j++) K[j][i] += 1 / 16; } } return K; }
/** üst bölgenin zemini gürültülü bir çizgide, önce taşların arasından başlayarak alttakine karışır (delikli çizim: derinlik ve son işlem bozulmaz) */
function sinirMat(m) { const p = m.onBeforeCompile, k = m.customProgramCacheKey.bind(m); m.onBeforeCompile = (s, r) => { p.call(m, s, r); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSn; varying float vSn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSn = aSn;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSn;').replace('#include <color_fragment>', '{ float sg = vSn + min(1., 6. * vSn * (1. - vSn)) * ((texture2D(uVN, vSW * .023).r - .5) * .62 + (texture2D(uVN, vSW * .09 + .3).g - .5) * .3 + (texture2D(uVN, vSW * .41).b - .5) * .16 + (gO.b - .5) * .12); if (vSn < .02 || (sg - .5) * 28. + .5 < fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))) discard; }\n#include <color_fragment>'); }; m.customProgramCacheKey = () => k() + '|snr'; }
/** v31 taş döşeme: her zindanda elle dizilmiş gibi düzensiz levhalar (dörtlü bölme), kırık kenar, çatlak, çökmüş ve eksik taş; eksiğin yerini toprak doldurur, çukurda su birikir */
const LEVHA = new Set(['stone_tiles_02', 'monastery_stone_floor', 'slab_tiles', 'large_floor_tiles_02', 'granite_tile', 'mixed_stone_tiles', 'floor_tiles_06', 'volcanic_rock_tiles', 'rock_tile_floor', 'stone_floor']), LEVHA_TAS = 'rock_pitted_mossy';
const LV_P = 33.6; let LVM = null;
/** levha deseni bir kez dokuya pişer (12x12 göz, 1024²): R kenara uzaklık, G taş kimliği + çökük, B çatlağa uzaklık, A kenar yönü. Piksel başına hesap yerine tek okuma */
const levhaDesen = () => { if (LVM) return LVM; const N = 1024, S = 2.8, M = 12, d = new Uint8Array(N * N * 4), fr = v => v - Math.floor(v), h = (x, y) => { let a = fr(x * .1031), b = fr(y * .1031), c = a; const q = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += q; b += q; c += q; return fr((a + b) * c); }, md = (a, b) => ((a % b) + b) % b;
  const nz = (x, y, F) => { const T = Math.round(LV_P * F); x *= F; y *= F; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const g = (a, b) => h(md(a, T) + 3.7 * F, md(b, T) + 91.3); return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; }, ROW = Array.from({ length: M }, (_, r) => h(r, 7.3) * S);
  for (let py = 0, k = 0; py < N; py++) for (let px = 0; px < N; px++, k += 4) { const Y = (py + .5) / N * LV_P, X0 = (px + .5) / N * LV_P, R = Math.floor(Y / S), X = X0 + ROW[R], cx = md(Math.floor(X / S), M), qx = fr(X / S), qy = fr(Y / S), r1 = h(cx, R), r2 = h(cx + 17.3, R + 17.3); let ax = 0, ay = 0, bx = 1, by = 1, sx = .34 + .32 * r2, sy = .34 + .32 * fr(r2 * 7.31);
    if (r1 > .16) { if (r1 < .42 || r1 >= .7) { if (qx < sx) bx = sx; else { ax = sx; sy = .34 + .32 * fr(r2 * 23.7); } } if (r1 >= .42) { if (qy < sy) by = sy; else ay = sy; } }
    const id = Math.floor(h(cx * 3.17 + ax * 11.7 + .5, R * 3.17 + ay * 11.7 + .5) * 127) / 127, i2 = fr(id * 57.31); let i3 = fr(id * 131.7); const hx = (bx - ax) * .5 * S, hy = (by - ay) * .5 * S, lx = (qx - (ax + bx) * .5) * S, ly = (qy - (ay + by) * .5) * S, rr = .1 + .14 * i3, mx = Math.abs(lx) - hx + rr, my = Math.abs(ly) - hy + rr, ox = Math.max(mx, 0), oy = Math.max(my, 0), L = Math.hypot(ox, oy);
    let D = rr - L - Math.min(Math.max(mx, my), 0), K = .15; if (i2 > .7) { const c = fr(id * 97.3) * 2 - 1, kc = lx * c + ly * Math.sqrt(1 - c * c) + (nz(X0, Y, 1.25) - .5) * .5 + (nz(X0, Y, 5) - .5) * .1; K = Math.min(.15, Math.abs(kc)); if (kc > 0) i3 = fr(i3 + .37); if (i2 > .93 && kc > .12 && lx > 0) D = -1; }
    if (id > .955) D = Math.min(D, (Math.hypot(lx / hx, ly / hy) + (nz(X0, Y, 2.5) - .5) * .7 + (nz(X0, Y, 7.5) - .5) * .3 - .74) * .4);
    const A = L > .001 ? Math.atan2(oy * Math.sign(ly), ox * Math.sign(lx)) : mx > my ? (lx < 0 ? Math.PI : 0) : (ly < 0 ? -1 : 1) * Math.PI / 2; d[k] = Math.max(0, Math.min(255, (D + .2) / .8 * 255 + .5)); d[k + 1] = Math.round(id * 127) * 2 + (i3 < .2 ? 1 : 0); d[k + 2] = K / .15 * 255; d[k + 3] = fr(A / 6.2832 + 1) * 255; }
  const t = LVM = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapNearestFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
const LV_GLSL = `
        ${LOD ? 'vec2 lgx = dFdx(vSW), lgy = dFdy(vSW); float lgL = .5 * log2(max(dot(lgx, lgx), dot(lgy, lgy))); /* türev ve log bir kez: desen ve üç taş okuması paylaşır */' : ''} vec2 lP = vSW + (vec2(n2.b, n4.a) - .5) * .5; vec4 lT = textureLod(lvM, lP / ${LV_P.toFixed(1)}, ${LOD ? 'clamp(lgL + 4.93, 0., 1.5)' : '0.'}); /* desen dokuda pişmiş: levhaDesen */
        float lG = floor(lT.g * 255. + .5), id = floor(lG * .5) / 127., lH = 1. - mod(lG, 2.), i2 = fract(id * 57.31), i3 = fract(id * 131.7), lK = smoothstep(.004, .05, lT.b * .15), lD = lT.r * .8 - .2 - (n3.r - .5) * .09 - max(0., n1.a - .6) * .5, lA = lT.a * 6.2832;
        float lM = smoothstep(.02, .07, lD) * lK, lB = (1. - smoothstep(.03, .17, lD)) * step(0., lD); vec2 lE = vec2(0.); if (lB > 0.) lE = vec2(cos(lA), sin(lA));
        float la = floor(id * 8.), lc = mod(la, 2.) < .5 ? (mod(la, 4.) < 1. ? 1. : -1.) : 0., ls = mod(la, 2.) < .5 ? 0. : (mod(la, 4.) < 2. ? 1. : -1.); mat2 lr = mat2(lc, ls, -ls, lc); /* çeyrek dönüş: sin/cos gerekmez */ vec2 lU = lr * vSW * .23 + vec2(i2, i3) * 7.;
        #ifdef LV_LOD
        float lgD = lgL + ${Math.log2(.23).toFixed(4)} + lvL - .4;
        #define LG(t) textureLod(t, lU, lgD)
        #else
        vec2 lgX = lr * dFdx(vSW) * .23, lgY = lr * dFdy(vSW) * .23;
        #define LG(t) textureGrad(t, lU, lgX, lgY)
        #endif
        vec3 LO = vec3(1., .9, .25), LC = vec3(0.), LN = vec3(.5, .5, 1.); if (lM > .17) { /* toprağın altında kalan taş okunmaz */ LO = LG(lvR).rgb; LO.r *= mix(.3, 1., smoothstep(0., .2, lD)) * mix(.45, 1., lK) * (lH > .5 ? 1. : .5 + .5 * smoothstep(.05, .6, lD)); LO.b = mix(.25, LO.b * .6 + .4, lM) * (.8 + .2 * lH);
        LC = LG(lvC).rgb * vKS * (.72 + .5 * fract(id * 9.7)); LC = mix(LC, vec3(dot(LC, vec3(.3, .59, .11))), .35) * mix(vec3(1.05, 1., .93), vec3(.95, 1., 1.06), i2);
        LN = LG(lvN).xyz; LN.xy = (LN.xy * 2. - 1.) * lr * .5; LN.xy += lE * lB * .6 + (vec2(id, i2) - .5) * .2; LN.xy = LN.xy * .5 + .5; }`;
function splat(mat, t2, sat = .8, tint = [1, 1, 1], ed = null, tile = 0, wet = 0, lv = null) { // tile: 0 kaydırmalı (kasaba), 1 altıgen (doğal zemin: tekrar yok), 2 düz (desenli zindan karosu)
  for (const k of ['map', 'normalMap', 'roughnessMap']) if (t2[k]) t2[k].repeat.set(2, 2);
  const u = { map2: { value: t2.map }, nmap2: { value: t2.normalMap || mat.normalMap }, rmap2: { value: t2.roughnessMap || mat.roughnessMap }, uEd: { value: ed && ed.tex }, uVN: { value: vnTex() }, uEs: { value: new THREE.Vector2(ed ? ed.w * TILE : 1, ed ? ed.h * TILE : 1) }, uIz: IZ.uIz, uIzC: IZ.uIzC }; mat.userData.iz = 1; if (lv) { for (const k of ['map', 'normalMap', 'roughnessMap']) lv[k].repeat.set(1, 1); Object.assign(u, { lvC: { value: lv.map }, lvN: { value: lv.normalMap }, lvR: { value: lv.roughnessMap }, lvM: { value: levhaDesen() }, lvL: { value: Math.log2(lv.roughnessMap.image?.width || 1024) } }); }
  mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSW;' + (tile === 2 ? ' varying float vK2; uniform sampler2D map, map2;' : '') + (lv ? ' varying vec3 vKS; uniform sampler2D lvC;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvSW = (modelMatrix * vec4(transformed, 1.)).xz;' + (tile === 2 ? '\n#ifdef USE_MAP\nvK2 = clamp(dot(textureLod(map, vec2(.5), 12.).rgb, vec3(.3, .59, .11)) * .95 / max(dot(textureLod(map2, vec2(.5), 12.).rgb, vec3(.3, .59, .11)), .01), .3, 1.);\n#endif' : '') + (lv ? '\n#ifdef USE_MAP\nvKS = clamp(textureLod(map, vec2(.5), 12.).rgb / max(textureLod(lvC, vec2(.5), 12.).rgb, vec3(.02)), .1, 3.);\n#endif' : '')); /* v29.2: zindanda toprak/kum yaması taştan parlak olamaz (krem leke); ortalama renk köşede bir kez okunur */
    const nz = 'float h2(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);} uniform sampler2D uVN; \n#define VN4(p) texture2D(uVN, (p) * .03125)\n';
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + (tile === 2 ? 'varying float vK2; ' : '') + (lv ? 'varying vec3 vKS; uniform sampler2D lvC, lvN, lvR, lvM; uniform float lvL; ' : '') + 'varying vec2 vSW; uniform sampler2D map2; uniform sampler2D nmap2; uniform sampler2D uEd; uniform vec2 uEs; float sF; uniform sampler2D rmap2; vec3 gO; float gP = 0.; float gW = 0.; ' + nz + IZ_GLSL + IZ_ZEMIN.on)
      // v25: rastgele kaydırmalı doku (karo tekrarı görünmez); her noktada yalnız gereken katman okunur → ortalama okuma sayısı eskisinden az
      .replace('#include <map_fragment>', `
#ifdef USE_MAP
        vec2 gX = dFdx(vMapUv), gY = dFdy(vMapUv);
        ${LOD ? `float gD = .5 * log2(max(dot(gX, gX), dot(gY, gY))) - .4; // Mali/Adreno: açık türevli okuma pahalı, düzeyi bir kez hesapla
        #define SG(t, u) textureLod(t, u, gD + log2(float(textureSize(t, 0).x)))` : `
        #define SG(t, u) textureGrad(t, u, gX, gY)`}
        vec4 n1 = VN4(vSW * .55), n2 = VN4(vSW * .055), n3 = VN4(vSW * 2.), n4 = VN4(vSW * .2); // 4 okuma = 11 gürültü
        ${tile === 1 ? `vec2 hS = mat2(1., 0., -.57735027, 1.15470054) * (vMapUv * 1.35), hB = floor(hS), hF = fract(hS); float hZ = 1. - hF.x - hF.y, hs = step(0., -hZ), hq = 2. * hs - 1.; vec3 hW = pow(vec3(-hZ * hq, hs - hF.y * hq, hs - hF.x * hq), vec3(7.)); hW /= hW.x + hW.y + hW.z;
        #define HO(v) vec2(h2(v), h2(v + 31.7))
        vec2 o1 = HO(hB + hs), o2 = HO(hB + vec2(hs, 1. - hs)), o3 = HO(hB + vec2(1. - hs, hs));
        #define ST(t) ((hW.x > .02 ? SG(t, vMapUv + o1) * hW.x : vec4(0.)) + (hW.y > .02 ? SG(t, vMapUv + o2) * hW.y : vec4(0.)) + (hW.z > .02 ? SG(t, vMapUv + o3) * hW.z : vec4(0.)))` : tile === 2 ? `
        #define ST(t) SG(t, vMapUv)` : `float kI = n4.g * 7.; vec2 oA = sin(vec2(3., 7.) * floor(kI)), oB = sin(vec2(3., 7.) * (floor(kI) + 1.)); float kF = smoothstep(.25, .75, fract(kI));
        #define ST(t) mix(SG(t, vMapUv + oA), SG(t, vMapUv + oB), kF)`}
        ${lv && LOD ? '#define LV_LOD' : ''}
        ${lv ? LV_GLSL : ''}
        vec3 eD = vec3(0.); ${ed ? 'vec2 wb = n1.rg - .5; eD = texture2D(uEd, (vSW + wb * 2.4 + (n3.rg - .5) * .7) / uEs).rgb;' : ''}
        sF = n2.r * .6 + n4.r * .28 + n3.b * .12; sF = smoothstep(${tile === 2 ? '.42, 1.05' : '.40, .62'}, sF${tile === 2 ? ' * .55 + (n1.b - .5) * .3 + (n3.r - .5) * .16 + eD.r * .95 - .06' : ' + eD.r * .16'}); ${lv ? 'sF = max(sF, 1. - lM);' : ''}
        ${wet ? `gW = smoothstep(.0, .09, n4.a * .55 + n2.b * .45 - ${(1 - wet).toFixed(2)} - eD.r * .1 + (n1.g - .5) * .06${lv ? ' + (1. - lH) * .07 * smoothstep(.05, .5, lD + (n3.g - .5) * .5) + (1. - lM) * .03' : ''});` : ''}
        vec3 gc; 
        #ifdef USE_ROUGHNESSMAP
        if (sF < .2) sF = 0.; else if (sF > .83) sF = 1.; /* v31: aşağıdaki yükseklik karşılaştırması bu sınırların dışında zaten 0 ya da 1 verir (2.5·sF ± doku); ikinci yüzey boşuna okunmaz */ gO = sF > .99 ? ST(rmap2).rgb : ST(roughnessMap).rgb; if (sF > .01 && sF < .99) { vec3 oB = ST(rmap2).rgb; float hA = gO.b * .7 + (1. - sF) * 1.15, hB = oB.b * .45 + sF * 1.35; sF = smoothstep(-.1, .13, hB - hA + (n3.b - .5) * .16); /* toprak yalnız derzde ve duvar dibinde: v29'un ince toz tabakası taşı bulanıklaştırıyordu, kaldırıldı */ gO = mix(gO, oB, sF); } /* v29 gerçek yükseklik: toprak önce derzlere dolar, taşın sırtı en son örtülür */
        #else
        gO = vec3(1., .9, .5);
        #endif
        gW *= smoothstep(.75, .35, gO.b); if (sF < .01) gc = ST(map).rgb; else if (sF > .99) gc = ST(map2).rgb${tile === 2 ? ' * vK2' : ''}; else gc = mix(ST(map).rgb, ST(map2).rgb${tile === 2 ? ' * vK2' : ''}, sF); gc *= mix(.35, 1., gO.r) * (.8 + .4 * gO.b); // dokunun kabartısına göre keskin geçiş (taşların arası dolar)
        float gL = dot(gc, vec3(.3, .59, .11)); gP = smoothstep(.14, .44, eD.g + (n3.a - .5) * .22 - gL * .18); if (gP > .003) gc = mix(gc, vec3(.21, .165, .125) * (.6 + gL * .9) * (.75 + .5 * textureLod(uVN, vSW * .14, 0.).b), gP * .88); // çiğnenmiş patika
        gc = mix(vec3(dot(gc, vec3(.3, .59, .11))), gc, ${sat.toFixed(2)}) * vec3(${tint.map(v => v.toFixed(3))}); gc *= .62 + .7 * n2.g * (.7 + .6 * mix(n4.b, n1.b, .35)); gc *= 1. - .62 * eD.r * eD.r; gc *= 1. - gW * .5; ${lv ? '{ float tk = (1. - lM) * smoothstep(.1, .5, sF); gc *= mix(1., .46 + .5 * smoothstep(.34, .66, n3.r) + .4 * smoothstep(.4, .75, gO.b), tk); }' : ''} /* v31: derz ve eksik taşın içi koyu/açık öbekli toprak (telefonda doku tanesi eriyip düz kahverengi kalıyordu) */ diffuseColor.rgb *= gc;
        ${IZ_ZEMIN.renk}
#endif`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += izE;')
      .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;', 'vec3 mapN = (sF < .02 ? ST(normalMap).xyz : sF > .98 ? ST(nmap2).xyz : mix(ST(normalMap).xyz, ST(nmap2).xyz, sF)) * 2.0 - 1.0; mapN.xy *= (1. - gP * .45) * (1. - gW * .9);'))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness;\n#ifdef USE_ROUGHNESSMAP\n roughnessFactor *= mix(gO.g, .72, gP * .5);\n#endif\n roughnessFactor = mix(roughnessFactor, .07, gW);' + IZ_ZEMIN.puruz);
    if (lv) for (const [a, b] of [['ST(map)', 'vec4(LC, 1.)'], ['ST(roughnessMap)', 'vec4(LO, 1.)'], ['ST(normalMap)', 'vec4(LN, 1.)']]) sh.fragmentShader = sh.fragmentShader.replaceAll(a, b); };
  mat.customProgramCacheKey = () => 'splat' + sat + tint + !!ed + tile + wet + !!lv; mat.needsUpdate = true;
}
/** Dünya koordinatından üç yönlü (triplanar) doku: UV'si olmayan/atlas UV'li kit duvarlarına gerçek taş dokusu giydirir */
export function triplanar(mat, set, scale = .35) {
  mat.map = set.map; mat.normalMap = set.normalMap; mat.roughnessMap = set.roughnessMap; mat.roughness = 1; mat.metalness = 0; mat.vertexColors = !!mat.userData.vc;
  mat.onBeforeCompile = sh => {
    sh.uniforms.tpS = { value: scale };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN;').replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
      vec4 tpw = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        tpw = instanceMatrix * tpw;
      #endif
      tpw = modelMatrix * tpw; vTP = tpw.xyz;
      vec3 tpn = objectNormal;
      #ifdef USE_INSTANCING
        tpn = mat3(instanceMatrix) * tpn;
      #endif
      vTN = normalize(mat3(modelMatrix) * tpn);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vTP; varying vec3 vTN; uniform float tpS;
      vec3 tpW() { vec3 w = pow(abs(normalize(vTN + vec3(1e-5))), vec3(4.0)) + vec3(1e-4); return w / (w.x + w.y + w.z); }
      vec4 tpT(sampler2D t) { vec3 w = tpW(); vec3 p = vTP * tpS; return texture2D(t, p.zy) * w.x + texture2D(t, p.xz) * w.y + texture2D(t, p.xy) * w.z; }`)
      .replace('#include <map_fragment>', '#ifdef USE_MAP\n diffuseColor *= tpT(map);\n #endif')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness;\n #ifdef USE_ROUGHNESSMAP\n { vec3 rm = tpT(roughnessMap).rgb; roughnessFactor = max(roughnessFactor * rm.g, .84); diffuseColor.rgb *= mix(.3, 1., rm.r); } // taş metal gibi parlamasın\n #endif')
      .replace('#include <normal_fragment_maps>', `#ifdef USE_NORMALMAP
      { vec3 wn = normalize(vTN), w = tpW(), p = vTP * tpS;
        vec3 tx = texture2D(normalMap, p.zy).xyz * 2.0 - 1.0, ty = texture2D(normalMap, p.xz).xyz * 2.0 - 1.0, tz = texture2D(normalMap, p.xy).xyz * 2.0 - 1.0;
        tx = vec3(tx.xy + wn.zy, abs(tx.z) * wn.x); ty = vec3(ty.xy + wn.xz, abs(ty.z) * wn.y); tz = vec3(tz.xy + wn.xy, abs(tz.z) * wn.z);
        vec3 nw = normalize(tx.zyx * w.x + ty.xzy * w.y + tz.xyz * w.z); normal = normalize((viewMatrix * vec4(nw, 0.0)).xyz); }
      #endif`);
  };
  mat.customProgramCacheKey = () => 'tp' + scale + (mat.userData.vc ? 'c' : '') + (mat.map ? 'm' : '') + (mat.normalMap ? 'n' : '') + (mat.roughnessMap ? 'r' : ''); mat.needsUpdate = true;
}

/** v25: yeni/parlak görünen eşyalar kirli ve koyu (paylaşılan malzemeye bir kez) */
const grime = (o, k) => o.traverse(c => { const m = c.material; if (m && m.color && !m.userData.gr) { m.userData.gr = 1; m.color.multiplyScalar(k).multiply(new THREE.Color(1, .94, .86)); } });
const WALK = t => t === 1 || t === 2;
function canvasTex(size, draw, repeat = 1) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); draw(g, size);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function speckle(g, s, n, cols, rmax = 2) { for (let i = 0; i < n; i++) { g.fillStyle = cols[(Math.random() * cols.length) | 0]; const r = Math.random() * rmax + .5; g.globalAlpha = Math.random() * .5 + .2; g.beginPath(); g.arc(Math.random() * s, Math.random() * s, r, 0, 7); g.fill(); } g.globalAlpha = 1; }
function cracks(g, s, n, col) { g.strokeStyle = col; g.lineWidth = 1.2; for (let i = 0; i < n; i++) { let x = Math.random() * s, y = Math.random() * s; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - .5) * 40; y += (Math.random() - .5) * 40; g.lineTo(x, y); } g.globalAlpha = .4; g.stroke(); } g.globalAlpha = 1; }
const TEX = {};
function normalOf(tex, strength = 2.5) { // parlaklıktan yükselti → normal haritası (zemin derinliği)
  const src = tex.image, w = src.width, h = src.height, d = src.getContext('2d').getImageData(0, 0, w, h).data, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), out = g.createImageData(w, h), H = (x, y) => d[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x - 1, y) - H(x + 1, y)) * strength, dy = (H(x, y - 1) - H(x, y + 1)) * strength, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    out.data[i] = (dx / l * .5 + .5) * 255; out.data[i + 1] = (dy / l * .5 + .5) * 255; out.data[i + 2] = (1 / l * .5 + .5) * 255; out.data[i + 3] = 255;
  }
  g.putImageData(out, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
function floorTex(kind) {
  if (TEX[kind]) return TEX[kind];
  return TEX[kind] = canvasTex(512, (g, s) => {
    if (kind === 'flag') { // döşeme taş
      g.fillStyle = '#5a5550'; g.fillRect(0, 0, s, s);
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = 70 + Math.random() * 30; g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122); }
      speckle(g, s, 2500, ['#3a3530', '#7a7570', '#2a2520']); cracks(g, s, 25, '#1a1510');
    } else if (kind === 'ash') {
      g.fillStyle = '#4a3f38'; g.fillRect(0, 0, s, s); speckle(g, s, 5000, ['#2a2420', '#5a4a40', '#6a5a50', '#3a2a22', '#7a3a20'], 3); cracks(g, s, 40, '#1a0f0a');
    } else { // toprak
      g.fillStyle = '#4e4030'; g.fillRect(0, 0, s, s); speckle(g, s, 5000, ['#3a2e20', '#6a5840', '#5a4a30', '#2a2015'], 3);
      for (let i = 0; i < 120; i++) { g.strokeStyle = '#5a6a2a'; g.globalAlpha = .5; g.beginPath(); const x = Math.random() * s, y = Math.random() * s; g.moveTo(x, y); g.lineTo(x + (Math.random() - .5) * 6, y - 6 - Math.random() * 6); g.stroke(); } g.globalAlpha = 1;
    }
  });
}
function wallTex() { if (TEX.wall) return TEX.wall; return TEX.wall = canvasTex(256, (g, s) => { g.fillStyle = '#4a4540'; g.fillRect(0, 0, s, s); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { const v = 55 + Math.random() * 30; g.fillStyle = `rgb(${v},${v - 3},${v - 8})`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } speckle(g, s, 1500, ['#2a2520', '#6a6560']); }); }
/** v10.3 lav: akan, çatlaklı, nefes alan magma (dünya koordinatlı gürültü; karo sınırında desen tekrar etmez) */
const LAVA_T = { value: 0 };
// v22.1: lav gürültüsü önceden hesaplanmış tekrarlı doku (telefon GPU'sunda gölgelendirici içi fbm farklı sonuç verip büyük krem yamalar üretiyordu)
let LAVA_N = null; function lavaNoise() { if (LAVA_N) return LAVA_N; const S = 256, G = 32, d = new Uint8Array(S * S * 4), rnd = [];
  for (let c = 0; c < 3; c++) { const g = []; for (let i = 0; i < G * G; i++) g.push(Math.random()); rnd.push(g); }
  const vn = (g, x, y, per) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), at = (a, b) => g[(((yi + b) % per + per) % per) * G + (((xi + a) % per + per) % per)];
    return (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) for (let c = 0; c < 3; c++) { let s = 0, a = .5, per = 4; for (let o = 0; o < 4; o++) { s += a * vn(rnd[c], x / S * per, y / S * per, per); a *= .5; per *= 2; } d[(y * S + x) * 4 + c] = Math.min(255, s * 270); }
  for (let c = 0; c < 3; c++) { let lo = 255, hi = 0; for (let i = c; i < d.length; i += 4) { lo = Math.min(lo, d[i]); hi = Math.max(hi, d[i]); } for (let i = c; i < d.length; i += 4) d[i] = (d[i] - lo) * 255 / Math.max(1, hi - lo); } // tam aralık (kontrast)
  LAVA_N = new THREE.DataTexture(d, S, S); LAVA_N.wrapS = LAVA_N.wrapT = THREE.RepeatWrapping; LAVA_N.magFilter = THREE.LinearFilter; LAVA_N.minFilter = THREE.LinearMipmapLinearFilter; LAVA_N.generateMipmaps = true; LAVA_N.needsUpdate = true; return LAVA_N; }
function lavaMat(mask, W, H) {
  const m = new THREE.MeshStandardMaterial({ color: 0x120604, roughness: .85, metalness: 0 });
  m.onBeforeCompile = sh => { sh.uniforms.uT = LAVA_T; sh.uniforms.uLN = { value: lavaNoise() }; sh.uniforms.uLM = { value: mask }; sh.uniforms.uLS = { value: new THREE.Vector2(W * TILE, H * TILE) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLW; varying vec2 vLP;').replace('#include <project_vertex>', `#include <project_vertex>
      vLP = position.xz;
      vec4 lw = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        lw = instanceMatrix * lw;
      #endif
      vLW = (modelMatrix * lw).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vLW; varying vec2 vLP; uniform float uT; uniform sampler2D uLN; uniform sampler2D uLM; uniform vec2 uLS;
      float lf(vec2 p){return texture2D(uLN,p*.125).r;} float lg(vec2 p){return texture2D(uLN,p*.125+vec2(.37,.61)).g;} vec4 lv(vec2 q, float f){return texture2D(uLN,q*f*.25);}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec2 p = vLW.xz * .22; vec2 w = vec2(lf(p + vec2(uT * .04, 0.)), lg(p + vec2(5.2, 1.3) - vec2(0., uT * .03)));
        float mk = texture2D(uLM, vLW.xz / uLS + (vec2(lf(p * 2.3), lg(p * 2.3)) - .5) * (2.6 / uLS)).r; if (mk < .5) discard; float rim = smoothstep(.5, .78, mk); /* v22.1: tek yüzey + maske: yuvarlak düzensiz göl kenarı, ızgara yok */
        /* v28: soğumuş kabuk plakaları + aralarında ince, keskin kor damarları; geniş krem/gri leke yok */
        vec2 q = vLW.xz + (w - .5) * 2.2, dr = vec2(uT * .05, -uT * .035); float a = lv(q, .42).x - .5, b = lv(q + 7.3, 1.05).y - .5, c = lv(q + dr * .4, 2.7).z - .5;
        float ck = min(abs(a) * 1.15 + abs(c) * .08, abs(b) * 1.9 + .035 + abs(c) * .1), low = lv(q + dr, .2).y, nehir = smoothstep(.6, .72, low + c * .16) * rim;
        vec2 r1 = vec2(q.x * .8 - q.y * .6, q.x * .6 + q.y * .8) + vec2(b, c) * 1.3, r2 = vec2(q.x * .5 + q.y * .866, -q.x * .866 + q.y * .5) + a; float fine = lv(r1, 1.9).x * .55 + lv(r2, 3.7).z * .45, fx = lv(r1 + vec2(.12, .05), 1.9).x * .55 + lv(r2 + vec2(.08, .05), 3.7).z * .45, kab = clamp(.6 + (fine - fx) * 1.9, .2, 1.2);
        float isi = exp(-ck * 34.) + .22 * exp(-ck * 9.), pulse = .8 + .2 * sin(uT * 1.3 + low * 14.); vec2 ak = q * vec2(1., 1.25) + dr * 6. + vec2(c, a) * .9; float deri = abs(lv(ak, .9).z - .5) * 2.;
        isi = mix(isi, .16 + pow(1. - deri, 5.) * .95 + (fine - .5) * .22, nehir) * rim; isi = clamp(isi, 0., 1.) * pulse;
        diffuseColor.rgb = mix(vec3(.03, .025, .023), vec3(.095, .072, .06), fine) * kab * mix(.55, 1., rim);
        totalEmissiveRadiance = mix(vec3(.16, .012, .002), vec3(.95, .2, .018), smoothstep(.05, .5, isi)) * smoothstep(.015, .3, isi) + vec3(.35, .28, .1) * smoothstep(.62, 1., isi); }`);
  };
  m.customProgramCacheKey = () => 'lava6'; return m;
}

const THEMES = {
  town:   { fog: 0x2a2620, fogD: .016, amb: 0x7a7266, ambI: .85, sun: 0xd8c0a0, sunI: 1.15, floor: 'dirt', tint: [.95, .92, .86], bg: 0x1c1915 },
  wilds:  { fog: 0x191b1e, fogD: .023, amb: 0x545a64, ambI: .8, sun: 0xcfc4b8, sunI: 1.15, floor: 'ash', tint: [.95, .9, .88], bg: 0x140c08, ash: 1 },
  d0:     { fog: 0x121816, fogD: .03, amb: 0x688084, ambI: 1.75, sun: 0xaab6b0, sunI: .66, floor: 'flag', tint: [.8, .86, .84], bg: 0x0a0e0d, shd: [.88, 1, 1], lf: [.034, .042, .039], tor: [0xe6c096, 15], fr: 1.15 },
  d1:     { fog: 0x0a0c12, fogD: .022, amb: 0x646e84, ambI: 1.5, sun: 0x9098b0, sunI: .7, floor: 'flag', tint: [.86, .9, .98], bg: 0x05060a, shd: [.84, .94, 1.1] },
  d3:     { fog: 0x0c1418, fogD: .02, amb: 0x7090b0, ambI: 1.6, sun: 0xbfe0ff, sunI: .86, floor: 'flag', tint: [.85, .95, 1.15], bg: 0x060a0e },
  d4:     { fog: 0x0e140a, fogD: .024, amb: 0x6a7456, ambI: 1.65, sun: 0xb4c090, sunI: .64, floor: 'flag', tint: [.8, .82, .66], bg: 0x070a05, shd: [.92, 1.02, .9] },
  d5:     { fog: 0x150b08, fogD: .018, amb: 0x84685c, ambI: 1.9, sun: 0xc09474, sunI: .7, floor: 'flag', tint: [1.08, .87, .74], bg: 0x0a0403, ash: 1, shd: [1.06, .93, .87], mist: .1 },
  d2:     { fog: 0x170907, fogD: .018, amb: 0x86625a, ambI: 1.95, sun: 0xb67a64, sunI: .64, floor: 'flag', tint: [.98, .82, .75], bg: 0x0b0302, ash: 1, shd: [1.07, .91, .85], mist: .1 },
};

/** v25 alevler: bölgedeki en yakın 40 ateş tek çizimde; gürültüyle yalpalayan, tabanı parlak ucu kopuk alev dili */
/** aynı malzemeli parçaları tek ağa indirir (kamp ateşi 35 → 5 çizim) */
function mergeKids(g) { const by = new Map(); for (const o of g.children) if (o.isMesh) (by.get(o.material) || by.set(o.material, []).get(o.material)).push(o); for (const [mt, L] of by) { if (L.length < 2) continue; const q = mergeGeometries(L.map(o => { o.updateMatrix(); const c = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); return c.applyMatrix4(o.matrix); })); if (!q) continue; const m = new THREE.Mesh(q, mt); m.castShadow = L[0].castShadow; m.receiveShadow = true; g.remove(...L); g.add(m); } }
const FLN = 80, ironMat = () => new THREE.MeshStandardMaterial({ color: 0x4a4540, roughness: .62, metalness: .55, vertexColors: true });
function flameMesh() {
  const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv); g.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(FLN * 4), 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Float32Array(FLN * 3), 3)); g.instanceCount = 0;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { nt: { value: noiseTex() }, t: LAVA_T },
    vertexShader: 'attribute vec4 iP; attribute vec3 iC; varying vec2 p; varying vec3 c; varying float sd; void main(){ p = vec2(uv.x * 2. - 1., uv.y); c = iC; sd = fract(iP.x * .37 + iP.z * .73); vec4 m = viewMatrix * vec4(iP.xyz, 1.); vec3 up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); m.xyz += (vec3(1., 0., 0.) * position.x * 1.15 + up * position.y * 1.9) * iP.w; m.z += .2 * iP.w; gl_Position = projectionMatrix * m; }',
    fragmentShader: `varying vec2 p; varying vec3 c; varying float sd; uniform sampler2D nt; uniform float t; void main(){ float y = p.y; vec2 w = texture2D(nt, vec2(p.x * .16 + sd, y * .3 - t * .42 + sd * 3.)).rg - .5; float x = p.x + w.x * 1.5 * y; float n = texture2D(nt, vec2(x * .34 + sd * 5., y * .42 - t * .72)).r * .6 + texture2D(nt, vec2(x * .8 - sd, y * 1.05 - t * 1.2)).g * .4;
      float wd = mix(.62, .12, pow(y, .8)) * smoothstep(-.06, .16, y), d = abs(x) / max(wd, .01), b = (1. - d) * 1.1 + (.5 - n) * (1.1 + y * 1.9) - y * y * .55; float a = smoothstep(.0, .3, b) * smoothstep(1., .8, y) * smoothstep(1., .75, abs(p.x)); float h = smoothstep(.25, 1.05, b + .25 - y * .55);
      vec3 q = mix(c * vec3(.75, .5, .4), c * 1.5 + .12, h) + vec3(1., .86, .62) * pow(h, 4.) * .9; gl_FragColor = vec4(q * a, a * .55); }` })); m.frustumCulled = false; m.renderOrder = 3; m.userData.flame = 1; return m;
}
export class World {
  static triFail = false;
  constructor(scene) { this.scene = scene; this.root = null; this.flm = this.ironM = null; this.walls = null; this.fires = []; this.fireLights = []; this.labels = []; this.vils = null, this._vs = 0, this.npcs = []; this.anim = []; this.t = 0; this.q = 1; }
  applyCut() { for (const W of this.walls || []) for (const im of W.ims) if (!im.userData.shadowProxy) [].concat(im.material).forEach(m => addCut(m, W.rock)); }
  build(z, q, renderer) { this._rend = renderer; this.gols = [];
    this.texP = [];
    this.dispose(); texEvict(); this.q = q; this.z = z;
    const root = this.root = new THREE.Group(); this.scene.add(root);
    const th = this.th = z.type === 'dungeon' ? z.hall || z.zid === 'bc' ? { ...THEMES['d' + z.theme], ...HALL_TH, ...(z.hall ? {} : { ambI: 1.1, sunI: .75 }) } : THEMES['d' + z.theme] : THEMES[z.type]; this.hall = null;
    const tkey = z.type === 'dungeon' ? 'd' + z.theme : z.type; let seed = 7; for (const ch of String(z.name) + z.w + z.h) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const pick = (arr, k = 0) => arr ? arr[(seed >>> k) % arr.length] : null; this.seed = seed; this.pbr = A.ok; /* görünüm her kalitede aynı: düşük kalitede yalnız 1K doku */
    const tiles = this.tiles = Uint8Array.from(atob(z.tiles), c => c.charCodeAt(0)); const W = z.w, H = z.h; this.w = W; this.h = H;
    this.scene.fog = new THREE.FogExp2(th.fog, th.fogD); this.scene.background = new THREE.Color(th.bg);
    // ışıklar
    this.hemi = new THREE.HemisphereLight(th.amb, 0x0a0806, th.ambI * (z.type === 'dungeon' ? .78 : 1.6)); root.add(this.hemi);
    this.sun = new THREE.DirectionalLight(th.sun, th.sunI * (z.type === 'dungeon' ? 4.6 : 3.1)); this.sun.shadow.camera.layers.enable(1); this.sun.position.set(-20, 40, 20); root.add(this.sun); root.add(this.sun.target);
    this.th = th; this.torch = new THREE.PointLight(th.tor ? th.tor[0] : 0xffb070, 32, 22, 1.5); this.torch.position.y = 3; root.add(this.torch);
    this.fener = null; if (z.type === 'dungeon') { const f = this.fener = new THREE.SpotLight(this.torch.color, 0, 24, 1.15, .7, 1.35), c = f.shadow; c.camera.near = 3; c.camera.far = 24; c.bias = -.0012; c.normalBias = .03; root.add(f, f.target); } /* v31: gölge düşüren fener; bedenlerin gölgesi kahramandan dışarı uzar. near 3: dibindeki duvar ışığı kesmez */
    for (let i = 0; i < 8; i++) { const l = new THREE.PointLight(0xff8833, 0, 14, 1.6); root.add(l); this.fireLights.push(l); }
    // zemin (vertex renkli ızgara)
    { const T = o => [Math.max(1, Math.min(W - 2, o.x / TILE | 0)), Math.max(1, Math.min(H - 2, o.y / TILE | 0))], pr = Object.values(z.props || {}); this.ed = edgeMap(tiles, W, H, z.type === 'wilds' && z.spawn ? T(z.spawn) : z.type === 'wilds' ? [W >> 1, (H >> 1) + 1] : null, z.type === 'wilds' ? pr.filter(o => o.k === 'vil' || o.k === 'campfire' || o.k === 'cave').map(T) : []); Object.assign(this.ed, { w: W, h: H }); }
    const g = new THREE.PlaneGeometry(W * TILE, H * TILE, W, H); g.rotateX(-Math.PI / 2); g.translate(W * TILE / 2, 0, H * TILE / 2);
    const col = new Float32Array(g.attributes.position.count * 3), uv = g.attributes.uv;
    const nearT = (x, y, f) => { for (let dy = -1; dy <= 0; dy++) for (let dx = -1; dx <= 0; dx++) { const tx = x + dx, ty = y + dy; if (tx >= 0 && ty >= 0 && tx < W && ty < H && f(tiles[ty * W + tx])) return true; } return false; };
    for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) {
      const i = y * (W + 1) + x; let v = .75 + Math.random() * .3;
      if (nearT(x, y, t => t === 0)) v *= .22; if (nearT(x, y, t => t === 2)) v *= .85; // v17.4: yürünemeyen alan belirgin koyu → yol seçilsin
      let r = v * th.tint[0], gg = v * th.tint[1], b = v * th.tint[2];
      if (nearT(x, y, t => t === 3)) { r = v * 1.05; gg = v * .5; b = v * .34; } /* v28: kıyı yanmış topraktır; turuncu kare leke yok (ışığı lav verir) */
      col[i * 3] = r; col[i * 3 + 1] = gg; col[i * 3 + 2] = b;
      uv.setXY(i, x * TILE / 8, y * TILE / 8);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); this.hAt = z.type === 'wilds' ? raise(g, tiles, W, H, this.ed.d, 1.15) : () => 0;
    if (z.type === 'dungeon') { const src = g.index.array, k = []; for (let i = 0; i < W * H; i++) { let on = tiles[i] !== 0; const x = i % W; for (let b = -1; b <= 1 && !on; b++) for (let a = -1; a <= 1; a++) if (x + a >= 0 && x + a < W && tiles[i + b * W + a] > 0) on = 1; if (on) for (let j = 0; j < 6; j++) k.push(src[i * 6 + j]); } g.setIndex(k); } // v27: zemin duvarın altına kadar uzanır; ötesini kaya kütlesi kapatır
    const ft = floorTex(th.floor), nt = TEX[th.floor + '_n'] ||= normalOf(ft); const ground = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: ft, normalMap: nt, normalScale: new THREE.Vector2(1.4, 1.4), vertexColors: true, roughness: .92, metalness: 0 })); ground.receiveShadow = true; root.add(ground); this.ground = ground;
    if (this.pbr && PBR_FLOOR[tkey]) { const gm = ground.material, me = root; ground.renderOrder = 1; /* v31: en pahalı yüzey, öteki katı nesnelerden SONRA çizilir; örtülen zemin hesaplanmaz (sıra yoksa malzeme numarasına göre ilk çiziliyordu) */ const ftk = pick(PBR_FLOOR[tkey]), lvP = LEVHA.has(ftk) ? pbrSet(LEVHA_TAS) : null; (this.texP ||= []).push(pbrSet(ftk).then(t => { if (!t || this.root !== me) return; gm.map = t.map; gm.normalMap = t.normalMap; gm.roughnessMap = t.roughnessMap; gm.roughness = 1; this.zem = gm; gm.normalScale.setScalar(z.type === 'dungeon' ? 1.7 : 1); if (z.type === 'dungeon') gm.envMapIntensity = .25; gm.color.setScalar(z.type === 'dungeon' ? .95 : z.type === 'wilds' ? .4 : .5); gm.needsUpdate = true;
      for (const k of ['map', 'normalMap', 'roughnessMap']) { const tx = t[k]; if (tx) tx.repeat.set(2, 2); } }));
      // açık dünya/kasaba: ikinci doku, dünya koordinatlı gürültüyle harmanlanır (tek düze zemin yerine toprak+çimen+taş yamaları)
      if (z.type === 'wilds') this.regionGround(g, gm, W, H, me); // v18: her bölgenin kendi zemini (Grim Dawn/D4 bölge kimliği)
      const B2 = z.type === 'dungeon' ? [['brown_mud_rocks_01', 'dry_ground_rocks'], ['gravel_floor', 'dry_ground_rocks'], ['burned_ground_01', 'cracked_red_ground'], ['rocks_ground_05', 'rock_boulder_dry'], ['brown_mud_leaves_01', 'mud_forest'], ['burned_ground_01', 'gravel_floor']][z.theme] : { wilds: ['forest_ground_04', 'withered_grass', 'rocks_ground_05', 'aerial_rocks_02'], town: ['forest_ground_04', 'brown_mud_02'] }[z.type];
      if (B2) (this.texP ||= []).push(Promise.all([pbrSet(B2[(seed >>> 2) % B2.length]), lvP]).then(([t2, lv]) => { if (!t2 || this.root !== me || !t2.map) return; splat(gm, t2, z.type === 'wilds' ? .5 : z.type === 'dungeon' ? .72 : .8, z.type === 'wilds' ? [.86, .92, 1.02] : [1, 1, 1], this.ed, z.type === 'wilds' ? 1 : z.type === 'dungeon' ? 2 : 0, z.type === 'dungeon' ? [.46, .42, 0, .44, .5, 0][z.theme] || 0 : 0, lv && lv.normalMap && lv.roughnessMap ? lv : null); if (z.type === 'dungeon') this.toprak(t2, me); })); }
    // duvarlar / kayalar / ağaçlar / lav
    const wallPos = [], rockPos = [], treePos = [], lavaPos = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const t = tiles[y * W + x], cx = x * TILE + 1, cz = y * TILE + 1;
      if (t === 0) { let edge = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const tt = tiles[(y + dy) * W + x + dx]; if (tt !== undefined && tt !== 0 && x + dx >= 0 && x + dx < W) edge = true; } if (edge) wallPos.push([cx, cz]); }
      else if (t === 4) rockPos.push([cx, cz]); else if (t === 5) treePos.push([cx, cz]); else if (t === 3) lavaPos.push([cx, cz]);
    }
    const dummy = new THREE.Object3D();
    const inst = (geo, mat, list, fn) => { if (!list.length) return; const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((p, i) => { dummy.position.set(p[0], 0, p[1]); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); fn(dummy, i); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); }); im.castShadow = im.receiveShadow = true; root.add(im); return im; };
    if (A.ok && z.type === 'dungeon') this.kitDungeon(z, tiles, W, H);
    else if (z.type === 'dungeon') {
      const wt = wallTex(); const wm = new THREE.MeshStandardMaterial({ map: wt, roughness: .9, color: new THREE.Color(...th.tint) });
      const a = inst(new THREE.BoxGeometry(TILE, 2, TILE).translate(0, 1, 0), wm, wallPos, () => { });
      const b = inst(new THREE.BoxGeometry(TILE * 1.02, .16, TILE * 1.02).translate(0, 2.08, 0), new THREE.MeshStandardMaterial({ color: 0x3a3430, roughness: 1 }), wallPos, () => { });
      this.walls = [{ ims: [a, b], pos: wallPos, base: wallPos.map(p => new THREE.Matrix4().makeTranslation(p[0], 0, p[1])), st: new Uint8Array(wallPos.length) }];
    } else if (z.type === 'town' && A.ok) this.kitFence(tiles, W, H);
    else if (z.type === 'town') {
      const stake = mergeGeometries([new THREE.CylinderGeometry(.18, .2, 2.6, 6).translate(0, 1.3, 0), new THREE.ConeGeometry(.2, .5, 6).translate(0, 2.85, 0)]);
      const sm = new THREE.MeshStandardMaterial({ color: 0x4a3420, roughness: .95 }); const list = []; wallPos.forEach(p => { for (let k = 0; k < 3; k++) list.push([p[0] - .66 + k * .66 + (Math.random() - .5) * .2, p[1] + (Math.random() - .5) * .3]); });
      inst(stake, sm, list, d => { d.rotation.z = (Math.random() - .5) * .15; d.scale.y = .8 + Math.random() * .4; });
    } else if (this.pbr) {
      this.phScatter(wallPos, ['ph_coastal_cliff_04', 'ph_namaqualand_cliff_01', 'ph_namaqualand_cliff_02', 'ph_coastal_cliff_02', 'ph_rock_face_01', 'ph_rock_face_02', 'ph_boulder_01', 'ph_namaqualand_boulder_05'], 3, [2.4, 4.2], 1.1, true);
      wallPos.length = 0;
    } else {
      const cliff = new THREE.DodecahedronGeometry(1.6, 0); const cm = new THREE.MeshStandardMaterial({ color: 0x2a221e, roughness: 1, flatShading: true });
      inst(cliff, cm, wallPos, d => { d.position.y = .8 + Math.random() * .6; d.scale.set(1 + Math.random() * .4, 1.4 + Math.random() * 1.2, 1 + Math.random() * .4); d.rotation.set(Math.random(), Math.random() * 6, Math.random()); });
    }
    if (this.pbr && rockPos.length) { this.phScatter(rockPos, z.theme === 3 || z.theme === 5 ? ['ph_rock_09', 'ph_boulder_01', 'ph_rock_moss_set_02'] : ['ph_namaqualand_boulder_02', 'ph_namaqualand_boulder_03', 'ph_stone_01', 'ph_rock_09', 'ph_boulder_01', 'ph_rock_moss_set_01', 'ph_rock_moss_set_02', 'ph_namaqualand_boulder_04', 'ph_namaqualand_boulder_06'], 5, [.9, 1.6], .5, true); rockPos.length = 0; }
    if (this.pbr && treePos.length && z.type !== 'town') { const half = treePos.filter((_, i) => (i + seed) % 2 === 0); this.phScatter(half, ['ph_fir_tree_01', 'ph_pine_tree_01', 'ph_fir_sapling', 'ph_dead_quiver_trunk', 'ph_tree_stump_02', 'ph_dead_tree_trunk', 'ph_dead_tree_trunk_02', 'ph_quiver_tree_01', 'ph_root_cluster_02', 'ph_dry_branches_medium_01', 'ph_tree_stump_01', 'ph_tree_small_02', 'ph_island_tree_02', 'ph_dead_quiver_branch_02'], 5, [1.2, 4.5], .4, true); for (let i = treePos.length - 1; i >= 0; i--) if ((i + seed) % 2 === 0) treePos.splice(i, 1); }
    if (z.type === 'wilds' || z.type === 'town') this.grass(tiles, W, H, seed, z.type === 'town' ? ['#5a6a34', '#6e7a40', '#7a7448'] : ['#5c5844', '#6a6048', '#48463a'], (z.type === 'town' ? 3 : 4) * (q === 0 ? 3 : q === 1 ? 2 : 1)); /* düşük kalitede daha seyrek ama yine var */
    if (this.pbr && z.type === 'wilds') { const deco = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (tiles[y * W + x] === 1 && ((x * 73856093 ^ y * 19349663 ^ seed) >>> 0) % (this.ed.d[y * W + x] < 3 ? 4 : 8) === 0 && !this.ed.path[y * W + x]) deco.push([x * TILE + .3 + Math.random() * 1.4, y * TILE + .3 + Math.random() * 1.4]);
      this.phScatter(deco, ['ph_grass_bermuda_01', 'ph_weed_plant_02', 'ph_shrub_02', 'ph_shrub_04', 'ph_wild_rooibos_bush', 'ph_nettle_plant', 'ph_dry_branches_medium_01', 'ph_rock_09', 'ph_fern_02', 'ph_moss_01', 'ph_shrub_03', 'ph_grass_medium_02', 'ph_dead_quiver_branch_01', 'ph_root_cluster_01', 'ph_searsia_burchellii', 'ph_searsia_lucida', 'ph_namaqualand_stones_01'], 6, [.35, .9], 0, false); }
    const rm = new THREE.MeshStandardMaterial({ color: 0x3e3530, roughness: 1, flatShading: true });
    inst(new THREE.DodecahedronGeometry(1.1, 0), rm, rockPos, d => { d.position.y = .4; d.scale.set(1 + Math.random() * .3, .7 + Math.random() * .6, 1 + Math.random() * .3); d.rotation.set(Math.random(), Math.random() * 6, Math.random()); });
    if (A.ok && treePos.length) {
      const kinds = ['hb_tree_dead_large', 'hb_tree_dead_medium', 'hb_tree_dead_large_decorated', 'hb_tree_dead_small'], buckets = kinds.map(() => []);
      treePos.forEach(p => { const k = (Math.random() * kinds.length) | 0; buckets[k].push(new THREE.Matrix4().compose(new THREE.Vector3(p[0], 0, p[1]), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.random() * 6.28), new THREE.Vector3().setScalar(.7 + Math.random() * .35))); });
      kinds.forEach((k, i) => { const g = propInstances(k, buckets[i], { tint: 0x9a8a80 }); if (g) root.add(g); });
      treePos.length = 0;
    }
    const branches = [new THREE.CylinderGeometry(.1, .22, 3.5, 5).translate(0, 1.75, 0)];
    for (let i = 0; i < 4; i++) { const b = new THREE.CylinderGeometry(.03, .08, 1.6, 4).translate(0, .8, 0); b.rotateZ(.7 + Math.random() * .4); b.rotateY(i * 1.6); b.translate(0, 1.8 + i * .4, 0); branches.push(b); }
    inst(mergeGeometries(branches), new THREE.MeshStandardMaterial({ color: 0x221a14, roughness: 1 }), treePos, d => { d.rotation.y = Math.random() * 6; d.rotation.z = (Math.random() - .5) * .2; d.scale.setScalar(.8 + Math.random() * .5); });
    if (lavaPos.length) { this.lava = 1; const md = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) md[i * 4] = tiles[i] === 3 ? 255 : 0; const mt = new THREE.DataTexture(md, W, H); mt.magFilter = mt.minFilter = THREE.LinearFilter; mt.needsUpdate = true;
      const lm = new THREE.Mesh(new THREE.PlaneGeometry(W * TILE, H * TILE).rotateX(-Math.PI / 2), lavaMat(mt, W, H)); lm.position.set(W * TILE / 2, .03, H * TILE / 2); lm.receiveShadow = true; root.add(lm); }
    // objeler
    this.props = {}; // v25: this.fires burada sıfırlanmaz — duvar meşaleleri yukarıda eklendi (eskiden ışıkları siliniyordu)
    const op = new Set(z.op || []); this.urns = []; for (const p of z.props) { if ((p.k === 'urn' || p.br || p.k === 'kazan') && op.has(p.i)) continue; this.addProp(p); if (p.k === 'urn') this.urns.push(p); }
    this.fuseProps(z, root);
    if (z.hall && A.ok) this.hall = buildHall(this, z);
    this.well = null; if (z.zid === 'raid') { this.well = bloodWell(W * TILE / 2 + 1, H * TILE / 2 + 1, W * TILE / 2 - 13); root.add(this.well); }
    if (z.zid === 'bc') { const m = new THREE.Mesh(new THREE.PlaneGeometry(11, 11).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: sigilTex(), color: 0x2a0503, transparent: true, opacity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(W * TILE / 2 + 1, .02, H * TILE / 2 + 1); root.add(m); } /* v28 Kan Kalesi: meydanın ortasında kanla çizilmiş mühür */
    // kül parçacıkları
    if (z.type === 'town' && A.ok) { const c = z.w / 2; for (let i = 0; i < 7; i++) { const kind = 'npc_villager' + (i % 4), m = gltfNpc(kind); if (!m) continue; const a = Math.random() * 6.28, r = 7 + Math.random() * 6, x = c + Math.cos(a) * r, zz = c + Math.sin(a) * r; m.position.set(x, 0, zz); root.add(m); this.npcs.push({ m, s: { mv: 0, atk: -1, t: Math.random() * 6, flash: 0 }, x, z: zz, k: 'villager', walk: { c, tx: x, tz: zz, wait: Math.random() * 4 }, base: 0, gT: 99 }); } }
    // v13 yer sisi: dünya koordinatlı, ağır akan iki katman gürültü (her kalitede aynı)
    if (z.type !== 'town') { const fc = new THREE.Color(th.fog).lerp(new THREE.Color(z.type === 'wilds' ? 0x8a7a68 : z.hall ? 0x6a4a36 : 0x5c6a70), z.type === 'wilds' ? .55 : .4);
      const fm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { uT: LAVA_T, uC: { value: fc }, uA: { value: z.type === 'wilds' ? .22 : .3 }, uVN: { value: vnTex() }, uEd: { value: this.ed.tex }, uEs: { value: new THREE.Vector2(W * TILE, H * TILE) } },
        vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `uniform float uT; uniform vec3 uC; uniform float uA; varying vec3 vW;
          uniform sampler2D uVN, uEd; uniform vec2 uEs; float n(vec2 p){ return texture2D(uVN, p * .03125).r; }
          void main(){ vec2 p = vW.xz * .08; float a = n(p + vec2(uT * .03, uT * .01)) * .6 + n(p * 2.3 - vec2(uT * .02, uT * .04)) * .4; a = clamp(smoothstep(.35, .85, a) * uA, 0., 1.); gl_FragColor = vec4(uC, a); }` });
      const fp = new THREE.Mesh(new THREE.PlaneGeometry(W * TILE, H * TILE).rotateX(-Math.PI / 2), fm); fp.position.set(W * TILE / 2, .1, H * TILE / 2); fp.renderOrder = 2; root.add(fp); this.fogLayer = fp; }
    this._W = W; this._H = H; setWalk(tiles, W, H, TILE, WALK); try { buildAtmo(this, z, tiles, W, H, root, q, renderer, WALK); } catch (e) { console.warn('atmo', e); }
    try { zoneEnv(this.scene, z, renderer, q); } catch (e) { console.warn('env', e); }
    this.ashOn = !!th.ash || z.type === 'wilds'; this.ztype = z.type; this.theme = z.theme; this.fogBase = th.fogD; this.sunBase = this.sun.intensity; this.hemiBase = this.hemi.intensity; this.rain = 0; this.rainT = 60 + Math.random() * 120; this.raining = false;
    // mini harita
    const mc = this.mini = document.createElement('canvas'); mc.width = W * 3; mc.height = H * 3; const mg = mc.getContext('2d');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = tiles[y * W + x]; mg.fillStyle = WALK(t) ? (t === 2 ? '#4a4038' : '#554a40') : t === 3 ? '#a03010' : t === 0 ? '#111' : '#2a2420'; mg.fillRect(x * 3, y * 3, 3, 3); }
    if (z.type !== 'town' && z.type !== 'wilds') this.cutProp(root); this.setQuality(q, renderer);
  }
  /** V31: sütun, kürsü, kiriş gibi yüksek süsler de duvar gibi: kahramanın ya da bossun önüne gelince üstü saydamlaşır, dibi kalır */
  cutProp(g) { g.updateMatrixWorld(true); const M = new THREE.Matrix4(); g.traverse(o => { if (!o.isMesh || o.isSkinnedMesh) return; M.copy(o.matrixWorld); if (o.isInstancedMesh) { if (o.name !== 'fuse') return; const I = new THREE.Matrix4(); o.getMatrixAt(0, I); M.multiply(I); } if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); if (BX.copy(o.geometry.boundingBox).applyMatrix4(M).max.y > 1.4) for (const m of [].concat(o.material)) if (m.isMeshStandardMaterial && !m.transparent) addCut(m, 1); }); }
  addProp(p) {
    const g = new THREE.Group(); g.position.set(p.x, 0, p.y); if (p.r) g.rotation.y = p.r;
    const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? .85, metalness: o.m ?? 0, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 1 });
    const add = (geo, m, x = 0, y = 0, z = 0, s) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); if (s) me.scale.set(...s); me.castShadow = me.receiveShadow = true; g.add(me); return me; };
    const wood = M(0x4a3020), stone = M(0x6a6560), dark = M(0x2a2420);
    if (A.ok && this.kitProp(p, g)) { this.root.add(g); this.props[p.i] = { g, p }; return; }
    switch (p.k) {
      case 'kazik': g.rotation.y = 0; g.add(stake(p)); break;
      case 'gol': { g.rotation.y = 0; const q = gol(p, skyEnv(this._rend)); q.position.copy(g.position); (this.gols ||= []).push(q); q.position.set(0, 0, 0); g.add(q); break; }
      case 'cocukmezari': g.rotation.y = 0; g.add(kidGrave(p)); break;
      case 'buzsutun': g.rotation.y = 0; g.add(pillar(p)); for (const i of p.br) this.tiles[i] = 6; break;
      case 'vil': { g.rotation.y = 0; const v = buildVillage(p, VILLAGES[p.v], addCut); g.add(v); const U = v.userData.vil; (this.vils ||= []).push(U); for (const l of U.lamps) this.fires.push({ lan: 1, vl: U, x: l[0], z: l[2], y: l[1], s: .5, c: 0xff9440 }); /* v29.2: köy fenerleri yeri gerçekten aydınlatır */ break; }
      case 'ruins': { const K = wallSet().ruin, B = [[], [], [], []], C = p.c, d = new THREE.Object3D(), rub = [], mt = new THREE.MeshStandardMaterial({ color: 0x8a857c, roughness: .96, vertexColors: true }); mt.userData.vc = 1; addCut(mt);
        for (let i = 0; i < C.length; i += 4) { const x = C[i] * TILE + 1, y = C[i + 1] * TILE + 1, f = (C[i] * 31 + C[i + 1] * 17) % 7 / 7; d.position.set(x - p.x, 0, y - p.y); d.rotation.set((f - .5) * .05, C[i + 2] === 1 ? Math.PI / 2 : f > .5 ? Math.PI : 0, (f - .5) * .04); d.scale.set(1, .8 + f * .45, 1); d.updateMatrix(); B[C[i + 3]].push(d.matrix.clone()); for (let k = 0; k < 5; k++) rub.push([x - p.x + (Math.random() - .5) * 2.6, y - p.y + (Math.random() - .5) * 2.6]); }
        B.forEach((l, i) => { if (!l.length) return; const im = new THREE.InstancedMesh(K[i], mt, l.length); l.forEach((m, j) => im.setMatrixAt(j, m)); im.castShadow = im.receiveShadow = true; g.add(im); });
        wallSet().rubble.forEach((q, k) => { const l = rub.filter((_, i) => i % 3 === k), im = new THREE.InstancedMesh(q, mt, l.length); l.forEach((o, i) => { d.position.set(o[0], .02, o[1]); d.rotation.set(0, Math.random() * 6, 0); d.scale.setScalar(.5 + Math.random() ** 2 * 1.8); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.castShadow = im.receiveShadow = true; g.add(im); });
        const me = this.root; (this.texP ||= []).push(pbrSet('old_stone_wall').then(t => { if (t && this.root === me && !World.triFail) triplanar(mt, t, .42); })); break; }
      case 'scene': { const C = p.c, B = [[], [], [], []], d = new THREE.Object3D(), can = [], ring = [], mt = new THREE.MeshStandardMaterial({ color: 0x77716a, roughness: .92, vertexColors: true }); mt.userData.vc = 1; addCut(mt); // v25: tüm sahne parçaları tür başına tek çizim
        for (let i = 0; i < C.length; i += 4) { const [x, y, k, a] = C.slice(i, i + 4); d.position.set(x - p.x, 0, y - p.y); d.rotation.set(0, a, 0); d.scale.setScalar(1); if (k < 4) { d.updateMatrix(); B[k].push(d.matrix.clone()); } else if (k === 4) for (let j = 0; j < 6; j++) can.push([x - p.x + Math.cos(j * 2.4) * .09 * j, y - p.y + Math.sin(j * 2.4) * .09 * j, .1 + (j * 7 % 5) * .055]); else ring.push([x - p.x, y - p.y, a]); if (k === 4) this.fires.push({ x, z: y, s: .3, c: 0xffa050, y: .5, cnd: 1 }); }
        B.forEach((l, i) => { if (!l.length) return; const im = new THREE.InstancedMesh(wallSet().set[i], mt, l.length); l.forEach((m, j) => im.setMatrixAt(j, m)); im.castShadow = im.receiveShadow = true; g.add(im); });
        if (can.length) { const wx = new THREE.MeshStandardMaterial({ color: 0x9c8a6a, roughness: .7, emissive: 0x3a1c08 }), im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.036, .046, 1, 8).translate(0, .5, 0), wx, can.length), fl = new THREE.InstancedMesh(new THREE.SphereGeometry(.018, 6, 5).scale(1, 2.4, 1), new THREE.MeshBasicMaterial({ color: 0xffb45a }), can.length); can.forEach((o, i) => { d.rotation.set(0, 0, 0); d.position.set(o[0], 0, o[1]); d.scale.set(1, o[2], 1); d.updateMatrix(); im.setMatrixAt(i, d.matrix); d.position.y = o[2] + .045; d.scale.setScalar(1); d.updateMatrix(); fl.setMatrixAt(i, d.matrix); }); im.castShadow = true; g.add(im, fl); }
        if (ring.length) { const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: sigilTex(), color: 0x1c0604, transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), ring.length); ring.forEach((o, i) => { d.position.set(o[0], .015, o[1]); d.rotation.set(0, 0, 0); d.scale.setScalar(o[2]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.renderOrder = 1; g.add(im); }
        const me = this.root; (this.texP ||= []).push(pbrSet('marble_01').then(t => { if (t && this.root === me && !World.triFail) triplanar(mt, t, .4); })); break; }
      case 'board': { g.add(ilanTahtasi(addCut, p.i | 0)); this.labels.push({ x: p.x, z: p.y, y: 3, text: p.name, color: '#c9a878', i: p.i }); break; }
      case 'qobj': { if (p.pk === 'sack') for (let i = 0; i < 3; i++) { const sg = new THREE.SphereGeometry(.34, 14, 11), sp = sg.attributes.position; for (let j = 0; j < sp.count; j++) { const X = sp.getX(j), Y = sp.getY(j), Z = sp.getZ(j), b = 1 + Math.sin(X * 13 + i * 2) * Math.cos(Z * 11 + i) * .13 + Math.sin(Y * 17 + X * 9) * .05; sp.setXYZ(j, X * b * 1.1, Math.max(Y * b, -.24), Z * b); } sg.computeVertexNormals(); const o = add(sg, M(0x3d3323), (i - 1) * .42, .26 + (i === 1 ? .1 : 0), (i % 2) * .3); o.scale.set(1, .85 + (i % 2) * .2, .8); add(new THREE.CylinderGeometry(.11, .06, .16, 7), M(0x2a2217), (i - 1) * .42, .6, (i % 2) * .3); }
        else if (p.pk === 'lamp') { add(new THREE.CylinderGeometry(.03, .05, 1.3, 6), wood, 0, .5, 0).rotation.z = .3; add(new THREE.BoxGeometry(.24, .34, .24), M(0x14211c, { r: .4 }), -.2, 1.05, 0).material.emissive?.set(0x2f8f6a); }
        else g.add(tarikatTasi(addCut, p.i | 0));
        break; }
      case 'campfire': { // v25: çatılmış yanık kütükler, kor yatağı, isli taş halkası
        const bark = new THREE.MeshStandardMaterial({ color: 0x3a2c22, roughness: 1, vertexColors: true }), ash = M(0x1a1614, { r: 1 }), rk = new THREE.MeshStandardMaterial({ color: 0x5c554d, roughness: 1, vertexColors: true }); rk.userData.vc = 1; pbrSet('weathered_peeling_timber').then(t => { if (t) { Object.assign(bark, { map: t.map, normalMap: t.normalMap }); bark.color.set(0x8a7462); bark.needsUpdate = true; } });
        for (let i = 0; i < 7; i++) { const L = 1.15 + (i % 3) * .18, q = new THREE.CylinderGeometry(.055 + (i % 2) * .02, .1, L, 9, 5), P = q.attributes.position, C = []; for (let j = 0; j < P.count; j++) { const t = P.getY(j) / L + .5, w = Math.sin(j * 7.3 + i) * .012; P.setX(j, P.getX(j) * (1 + w * 6) + Math.sin(t * 4 + i) * .03); P.setZ(j, P.getZ(j) * (1 - w * 5)); const c = .12 + (1 - t) * .9; C.push(c, c * .96, c * .92); } q.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); q.computeVertexNormals(); const l = add(q, bark, 0, .3, 0), a = i * .9 + .3; l.position.set(Math.cos(a) * .3, .3, Math.sin(a) * .3); l.rotation.order = 'YXZ'; l.rotation.y = -a + Math.PI / 2; l.rotation.x = -.95 + (i % 3) * .08; }
        add(new THREE.CircleGeometry(.95, 20).rotateX(-Math.PI / 2), ash, 0, .025, 0).castShadow = false; const EM = [.5, 1.6].map(ei => M(0x140a06, { e: 0xff3a08, ei, r: 1 })); for (let i = 0; i < 14; i++) add(new THREE.IcosahedronGeometry(.07 + (i % 3) * .03, 0), EM[i % 2], Math.cos(i * 2.4) * (.1 + i * .028), .04, Math.sin(i * 2.4) * (.1 + i * .028)).castShadow = false;
        const SK = ['phvl_rock_09', 'phvl_stone_01', 'phvl_rock_07'].filter(k => A.props[k]), ring = SK.length && SK.map((k, n) => propInstances(k, Array.from({ length: 5 }, (_, i) => { const a = (i * SK.length + n) / (5 * SK.length) * 6.283, q = i * 2.7 + n; return new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * (.9 + (i % 2) * .06), .02, Math.sin(a) * (.9 + (n % 2) * .06)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, q, 0)), new THREE.Vector3().setScalar(propFit(k.replace('phvl_', 'ph_'), .32 + (i * 5 % 4) * .05))); }), { tint: 0x7a7068 })); // v25: köşeli taş yerine gerçek kaya
        const RB = wallSet().rubble; if (!ring) for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283, o = add(RB[i % 3], rk, Math.cos(a) * (.86 + (i % 3) * .05), .06, Math.sin(a) * (.86 + (i % 2) * .06)); o.scale.setScalar(1 + (i * 5 % 4) * .2); o.rotation.set(i, i * 2.1, 0); } mergeKids(g); if (ring) ring.forEach(r => r && g.add(r)); } this.fires.push({ x: p.x, z: p.y, s: 1.4, c: 0xff7722, y: .3 }); break;
      case 'torch': add(new THREE.CylinderGeometry(.06, .08, 2.2, 5), wood, 0, 1.1, 0); add(new THREE.CylinderGeometry(.14, .08, .3, 6), dark, 0, 2.25, 0); this.fires.push({ x: p.x, z: p.y, s: .5, c: 0xff8833, y: 2.45 }); break;
      case 'brazier': add(new THREE.CylinderGeometry(.08, .12, 1, 6), M(0x3a3a3a, { m: .8, r: .4 }), 0, .5, 0); add(new THREE.CylinderGeometry(.45, .25, .35, 10), M(0x3a3a3a, { m: .8, r: .4 }), 0, 1.15, 0); this.fires.push({ x: p.x, z: p.y, s: .8, c: this.z.theme === 1 ? 0x55aaff : this.z.theme === 0 && this.z.type === 'dungeon' ? 0xff8a3a : 0xff7722, y: 1.35 }); break;
      case 'deco': { const k = 'ph_' + p.m, o = A.ok && propClone(k, 1); if (!o) break; grime(o, /bust|statue|lion_head/.test(k) ? .38 : /shelf/.test(k) ? .42 : .8); if (p.br) o.traverse(c => { const m = c.material; if (m && m.color && !m.userData.kr) { m.userData.kr = 1; m.color.multiply(new THREE.Color(.5, .68, .74)); m.roughness = 1; } }); /* şölen masası: kararmış ahşap */ g.add(o); const bk = A.propBox[k], sc = p.s || (p.g && bk ? Math.min(Math.max(bk.max.y - bk.min.y, bk.max.x - bk.min.x, bk.max.z - bk.min.z) < .8 ? 1.6 : 1.2, propFit(k, (p.h || 1) * 1.4)) : propFit(k, p.h || 1)); /* v31: p.g = tarama modeller gerçek metre ölçüsünde (dev tava, insandan yüksek masa yok) */ o.scale.setScalar(sc); if (p.w && A.propBox[k]) { const bx = A.propBox[k], sx = bx.max.x - bx.min.x, sz = bx.max.z - bx.min.z, long = sz > sx; o.scale.set(long ? 2.1 / sx : p.w / sx, sc, long ? p.w / sz : 2.1 / sz); if (long) { o.position.y = -bx.min.y * sc; o.rotation.y = Math.PI / 2; break; } } if (p.tip) { o.rotation.set(Math.PI / 2, 0, p.r || 0); o.position.y = .8; break; } o.position.y = -((A.propBox[k] && A.propBox[k].min.y) || 0) * sc; o.rotation.y = p.r || 0; break; }
      case 'fener': this.fires.push({ lan: 1, x: p.x, z: p.y, s: .3, c: 0xff9a4a, y: .5 }); break;
      case 'kazan': { // üç ayaklı dökme demir kazan: altında kor, içinde kaynayan yağ
        const iron = this.kzM ||= new THREE.MeshStandardMaterial({ color: 0x24201d, roughness: .62, metalness: .75 }), pot = this.kzG ||= new THREE.LatheGeometry([[.02, 0], [.42, .05], [.78, .3], [.95, .7], [.9, 1.05], [.78, 1.2], [.9, 1.3], [.86, 1.34], [.72, 1.24], [.82, 1.04], [.86, .7], [.7, .36], [.02, .14]].map(q => new THREE.Vector2(...q)), 28);
        const body = new THREE.Group(); body.position.y = .42; g.add(body); const m = new THREE.Mesh(pot, iron); m.castShadow = m.receiveShadow = true; body.add(m); const oil = new THREE.Mesh(this.kzO ||= new THREE.CircleGeometry(.8, 24).rotateX(-Math.PI / 2), this.kzL ||= new THREE.MeshStandardMaterial({ color: 0x3a1404, emissive: 0x7a2406, emissiveIntensity: .7, roughness: .18 })); oil.position.y = 1.08; body.add(oil); g.userData.body = body; g.userData.oil = oil;
        for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5, l = add(new THREE.CylinderGeometry(.07, .05, .62, 6), iron, Math.cos(a) * .66, .3, Math.sin(a) * .66); l.rotation.z = Math.cos(a) * .22; l.rotation.x = -Math.sin(a) * .22; } for (const s of [-1, 1]) { const h = new THREE.Mesh(this.kzH ||= new THREE.TorusGeometry(.17, .035, 6, 14), iron); h.position.set(s * .98, 1.05, 0); body.add(h); }
        for (let i = 0; i < 5; i++) { const a = i * 1.257, l = add(new THREE.CylinderGeometry(.08, .1, 1, 6), wood, Math.cos(a) * .3, .1, Math.sin(a) * .3); l.rotation.set(Math.PI / 2, 0, -a, 'YXZ'); } this.fires.push({ x: p.x, z: p.y, s: .5, c: 0xff6a1e, y: .25 }); break; }
      case 'urn': { if (p.keg) { const o = A.ok && propClone('ph_wine_barrel_01', 1); if (o) { o.scale.setScalar(propFit('ph_wine_barrel_01', 1)); g.add(o); } else add(new THREE.CylinderGeometry(.32, .32, .9, 12), wood, 0, .45, 0); { const f = add(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff7a28 }), .12, .98, 0); f.userData.fuse = 1; } break; } const k = ['ph_e_jug2', 'ph_e_jug3', 'ph_e_amph', 'ph_wooden_bucket_01', 'ph_e_jug1'][(p.i * 7) % 5], o = A.ok && propClone(k, 1);
        if (o) { o.scale.setScalar(propFit(k, .7)); grime(o, .5); g.add(o); } else { add(new THREE.CylinderGeometry(.22, .3, .7, 10), M(0x8a5a3a), 0, .35, 0); add(new THREE.SphereGeometry(.28, 10, 8), M(0x8a5a3a), 0, .55, 0); } break; }
      case 'tent': { g.add(hideTent(p.i || 0)); break; }
      case 'wagon': add(new THREE.BoxGeometry(2.6, .7, 1.4), wood, 0, .9, 0); for (const [x, z] of [[-.9, .75], [.9, .75], [-.9, -.75], [.9, -.75]]) { const w = add(new THREE.CylinderGeometry(.45, .45, .1, 12), dark, x, .45, z); w.rotation.x = Math.PI / 2; } { const c = add(new THREE.CylinderGeometry(.75, .75, 2.4, 10, 1, true, 0, Math.PI), M(0xb0a080), 0, 1.25, 0); c.rotation.z = Math.PI / 2; c.material.side = THREE.DoubleSide; } break;
      case 'cave': { g.rotation.y = 0; g.add(caveMouth()); this.fires.push({ x: p.x, y: 1, z: p.y + 1, s: .4, c: 0xffa040 }); break; }
      case 'stairs': g.rotation.y = 0; g.add(stairwell(this.fires, p)); break;
      case 'shrine': { const c = { fury: 0xc03018, swift: 0x3888a8, iron: 0x8c8478, blood: 0x90102c, maiden: 0xa81020 }[p.s] || 0x988c78, q = shrine(p, c, sigilTex()); g.rotation.y = 0; g.add(q); g.userData.orb = q.userData.orb; this.fires.push({ x: p.x, z: p.y, s: .45, c, y: 2.3, magic: 1 }); break; }
      case 'crate': add(new THREE.BoxGeometry(.8, .8, .8), wood, 0, .4, 0); break;
      case 'note': g.rotation.y = 0; g.add(talePage(this.fires, p)); break; /* v14 masal sayfası */
      case 'pillar': add(new THREE.CylinderGeometry(.5, .6, 3 - Math.random() * 1.5, 8), stone, 0, 1.2, 0); add(new THREE.BoxGeometry(1.4, .3, 1.4), stone, 0, .15, 0); break;
      case 'grave': add(new THREE.BoxGeometry(.8, 1.1, .2), stone, 0, .55, 0); add(new THREE.BoxGeometry(.8, .12, 1.6), M(0x3a3028), 0, .06, .8); break;
      case 'statue': add(new THREE.BoxGeometry(1.2, .6, 1.2), stone, 0, .3, 0); add(new THREE.CapsuleGeometry(.35, 1.2, 4, 8), stone, 0, 1.5, 0); add(new THREE.SphereGeometry(.28, 8, 6), stone, 0, 2.5, 0); break;
      case 'bones': for (let i = 0; i < 4; i++) { const b = add(new THREE.CylinderGeometry(.04, .04, .6, 4), M(0xc8c0a8), (Math.random() - .5) * .8, .05, (Math.random() - .5) * .8); b.rotation.z = Math.PI / 2; b.rotation.y = Math.random() * 6; b.castShadow = false; } break;
      case 'skull': add(new THREE.SphereGeometry(.18, 8, 6), M(0xd0c8b0), 0, .15, 0).castShadow = false; break;
      case 'chest': { add(new THREE.BoxGeometry(1.1, .6, .7), M(0x5a3a1a), 0, .3, 0); const lid = add(new THREE.BoxGeometry(1.15, .25, .75), M(0x6a4a2a), 0, .72, 0); add(new THREE.BoxGeometry(1.16, .08, .76), M(0xb08a30, { m: .9, r: .3 }), 0, .45, 0); g.userData.lid = lid; if (p.ev) add(new THREE.BoxGeometry(1.2, .1, .8), M(0xff2200, { e: 0xff2200 }), 0, .02, 0); break; }
      case 'waypoint': g.rotation.y = 0; g.add(waystone(sigilTex(), r => { g.userData.spin = r; })); this.fires.push({ x: p.x, z: p.y, s: .6, c: 0x3388ff, y: .5, magic: 1 }); break;
      case 'chaosmachine': g.rotation.y = 0; g.add(chaosPot(sigilTex(), r => { g.userData.spin = r; })); this.fires.push({ x: p.x, z: p.y, s: .5, c: 0xff6a20, y: 1.9, magic: 1 }); break;
      case 'bcportal': { this.gate(g, 0xd08020, 1.25); this.fires.push({ x: p.x, z: p.y, s: .6, c: 0xffa030, y: 1.5, magic: 1 }); break; }
      case 'bcstatue': { const gold = M(0xd8b040, { e: 0x604010, ei: .6, m: .9, r: .3 }); add(new THREE.CylinderGeometry(.9, 1.1, .5, 8), stone, 0, .25, 0); add(new THREE.CylinderGeometry(.28, .38, 1.6, 8), gold, 0, 1.3, 0); add(new THREE.SphereGeometry(.26, 12, 10), gold, 0, 2.3, 0); for (const sx of [-1, 1]) { const wg = add(new THREE.BoxGeometry(.9, .5, .06), gold, sx * .6, 1.9, -.1); wg.rotation.z = sx * .5; } this.fires.push({ x: p.x, z: p.y, s: .5, c: 0xffe080, y: 2.4, magic: 1 }); break; }
      case 'evportal': { this.gate(g, 0xc01808, 1.25); this.fires.push({ x: p.x, z: p.y, s: .6, c: 0xff2010, y: 1.5, magic: 1 }); break; }
      case 'portal': case 'exitportal': { const c = p.k === 'portal' ? 0x2a5ac0 : 0xa8380e; this.gate(g, c); this.fires.push({ x: p.x, z: p.y, s: .4, c: p.k === 'portal' ? 0x4a88ff : 0xff6a28, y: 1.3, magic: 1 }); break; }
      default:
        if (p.k.startsWith('npc_')) { const m = (A.ok && gltfNpc(p.k)) || npcModel(p.k); if (m.userData.gltf) m.rotation.y = Math.PI; g.add(m); this.npcs.push({ m, s: { mv: 0, atk: -1, t: Math.random() * 6, flash: 0 }, x: p.x, z: p.y, k: p.k, name: p.name, v: p.v, base: m.rotation.y, gT: 0 }); this.labels.push({ x: p.x, z: p.y, y: 2.6, text: p.name, color: '#ffd27a', npc: p.k, i: p.i }); }
    }
    if (!p.k.startsWith('npc_') && p.k !== 'vil' && !p.keg) { const sp = g.userData.spin; fuse(g, o => o !== sp && o.geometry.type !== 'BufferGeometry' && !o.material.transparent && !o.userData.k && o.parent === g); } // elle kurulan eşyaların parçaları tek çizim
    this.root.add(g); this.props[p.i] = { g, p };
  }
  /** v25: yerinden oynamayan aynı eşyalar tek çizimde (InstancedMesh). Kırılan, alınan, dönen ve canlı nesneler dışarıda kalır; görüntü aynı. */
  fuseProps(z, root) {
    if (z.type === 'wilds') return; // açık dünya parça parça kırpılıyor; orada birleştirmek kırpmayı bozar
    const FIX = new Set(['deco', 'torch', 'brazier', 'pillar', 'statue', 'grave', 'campfire', 'crate', 'barrel']), by = new Map(); root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert();
    for (const { g, p } of Object.values(this.props)) { if (!FIX.has(p.k) || p.keg || p.br || g.userData.spin) continue; g.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.morphTargetInfluences /* çoklu kopya şekil verisi taşımaz: çizim tümden durur */ || Array.isArray(o.material) || !o.visible) return; const k = o.geometry.uuid + o.material.uuid; (by.get(k) || by.set(k, []).get(k)).push(o); }); }
    let n = 0; for (const l of by.values()) { if (l.length < 2) continue; const o0 = l[0], im = new THREE.InstancedMesh(o0.geometry, o0.material, l.length); l.forEach((o, i) => im.setMatrixAt(i, inv.clone().multiply(o.matrixWorld))); im.castShadow = o0.castShadow; im.receiveShadow = o0.receiveShadow; im.name = 'fuse'; im.computeBoundingSphere(); root.add(im); l.forEach(o => o.parent.remove(o)); n += l.length - 1; }
    this.fused = n;
  }
  breakUrn(i) { this.urns = (this.urns || []).filter(u => u.i !== i); this.removeProp(i); }
  removeProp(i) { const o = this.props[i]; if (!o) return; this.root.remove(o.g); delete this.props[i]; }
  openChest(i) { const o = this.props[i]; if (o && !o.g.userData.lid) { o.p.open = 1; if (o.g.userData.kchest) o.g.userData.kchest.rotation.z = .15; return; } if (o && o.g.userData.lid) { o.g.userData.lid.rotation.x = -1.2; o.g.userData.lid.position.z = -.35; o.g.userData.lid.position.y = .9; o.p.open = 1; } }
  setQuality(q, renderer) {
    this.q = q; const sh = q > 0;
    if (renderer) { renderer.shadowMap.enabled = sh; renderer.shadowMap.type = THREE.PCFShadowMap; }
    this.sun.castShadow = sh; const ms = (matchMedia('(pointer: coarse)').matches ? [0, 1024, 2048, 2048] : [0, 1024, 2048, 4096])[q]; if (sh) { this.sun.shadow.mapSize.set(ms, ms); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; const c = this.sun.shadow.camera; c.left = c.bottom = -26; c.right = c.top = 26; c.near = 1; c.far = 90; c.updateProjectionMatrix(); this.sun.shadow.bias = -.0008; this.sun.shadow.normalBias = .04; }
    if (this.fener) { const on = this.fener.visible = q > 0; this.fener.castShadow = on; if (q === 1) this.sun.castShadow = false; /* Optimum: tek gölge haritası, o da fenerin; çizim yükü aynı, bedenler yine yere oturur */ const n = matchMedia('(pointer: coarse)').matches ? 1024 : 2048; this.fener.shadow.mapSize.set(n, n); this.fener.shadow.map?.dispose(); this.fener.shadow.map = null; }
    this.torch.castShadow = false; this.nFire = [2, 4, 6, 8][q];
    this.fireLights.forEach((l, i) => l.visible = i < this.nFire);
    if (renderer) this.root.traverse(o => { if (o.material) o.material.needsUpdate = true; });
  }
  kitDungeon(z, tiles, W, H) {
    const tint = [0xb8c8a8, 0xb0b8d8, 0xe0a090, 0xc8e0ff, 0xa8c890, 0xd89070][z.theme] || 0xffffff, walk = (x, y) => x >= 0 && y >= 0 && x < W && y < H && WALK(tiles[y * W + x]);
    const floors = [[], [], []], segs = [], segPos = [], cols = [], torches = [], banners = [];
    const Q = a => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a), S = (x, y, z) => new THREE.Vector3(x, y, z);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const cx = x * TILE + 1, cz = y * TILE + 1;
      if (walk(x, y) || tiles[y * W + x] === 6) { const r = Math.random(); floors[r < .8 ? 0 : r < .93 ? 1 : 2].push(new THREE.Matrix4().compose(S(cx, 0, cz), Q(((Math.random() * 4) | 0) * Math.PI / 2), S(.5, .5, .5))); continue; }
      if (tiles[y * W + x] !== 0) continue;
      let any = false;
      for (const [dx, dy, rot] of [[0, 1, 0], [0, -1, Math.PI], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]]) {
        if (!walk(x + dx, y + dy) && tiles[(y + dy) * W + x + dx] !== 6) continue; any = true; // v27: eşya/portal duran kare de zemindir; kenarı duvarsız kalınca arkadaki boşluk görünüyordu
        const px = cx + dx * .75, pz = cz + dy * .75;
        segs.push(new THREE.Matrix4().compose(S(px, 0, pz), Q(rot), S(.5, .65, .5))); segPos.push([px, pz]);
        const r = Math.random();
        if (r < .2 && !torches.some(q => Math.hypot(q.elements[12] - cx, q.elements[14] - cz) < 9)) torches.push(new THREE.Matrix4().compose(S(cx + dx * .98, 1.4, cz + dy * .98), Q(rot), S(.7, .7, .7)));
        else if (r > .95) banners.push(new THREE.Matrix4().compose(S(cx + dx * 1.02, 0, cz + dy * 1.02), Q(rot), S(.5, .6, .5)));
      }
      if (!any) for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) if (walk(x + dx, y + dy) && !walk(x + dx, y) && !walk(x, y + dy)) { const px = cx + dx * .75, pz = cz + dy * .75; segs.push(new THREE.Matrix4().compose(S(px, 0, pz), Q(dx * dy > 0 ? 0 : Math.PI / 2), S(.5, .65, .5))); segPos.push([px, pz]); }
    }
    // mağara (buz, bataklık), cehennem ve ejder temalarında tuğla değil doğal kaya duvar (her zindan farklı görünsün)
    const ROCK = { 3: 0xa8c0d8, 4: 0x5a5a40, 5: 0x4a3a34 }, rocks = ['rock_09', 'boulder_01', 'rock_face_01', 'namaqualand_boulder_02', 'rock_face_02'].map(n => A.props['phvl_' + n] ? 'phvl_' + n : A.props['phlo_' + n] ? 'phlo_' + n : 'ph_' + n).filter(k => A.props[k]); /* düşük poligonlu kopya: 500 parça duvar telefonda hafif kalsın */
    if (ROCK[z.theme] && rocks.length) { const sets = []; rocks.forEach(() => sets.push({ m: [], p: [] }));
      segs.forEach((m, i) => { const v = new THREE.Vector3().setFromMatrixPosition(m), k = (i * 7 + (this.seed & 7)) % rocks.length, h = 1.25 + Math.random() * .6, fs = propFit(rocks[k], h);
        sets[k].m.push(new THREE.Matrix4().compose(v, Q(Math.random() * 6.28), S(fs * (1 + Math.random() * .25), fs, fs * (1 + Math.random() * .25)))); sets[k].p.push([v.x, v.z]); });
      this.walls = []; sets.forEach((st, k) => { if (!st.m.length) return; const g = propInstances(rocks[k], st.m, { tint: ROCK[z.theme], rough: 1 }); if (!g) return; this.root.add(g); this.walls.push({ ims: g.children, pos: st.p, base: st.m, st: new Uint8Array(st.m.length), rock: 1 }); });
      { const me = this.root, rk = { 3: ['rock_wall_10', 'rock_face_03'], 4: ['mossy_rock', 'rock_face_03'], 5: ['rock_wall_08', 'rock_wall_13'] }[z.theme], W = this.walls.slice(), old = W.map(w => w.ims.map(i => i.material)); old.flat(2).forEach(m => { m.roughness = 1; m.metalness = 0; m.envMapIntensity = .25; }); (this.texP ||= []).push(pbrSet(rk[this.seed % rk.length]).then(t => { if (!t || this.root !== me || World.triFail) return; const m = new THREE.MeshStandardMaterial({ color: { 3: 0xa8b4c4, 4: 0x8c8c74, 5: 0x8a7a70 }[z.theme], envMapIntensity: .3 }); triplanar(m, t, .42); m.userData.tri = 1; W.forEach(w => w.ims.forEach(i => { if (!i.userData.shadowProxy) i.material = m; })); this.triRevert = () => W.forEach((w, j) => w.ims.forEach((i, l) => i.material = old[j][l])); this.applyCut(); })); } // v25: kaya duvarlar parlak plastik değil, gerçek kaya dokusu
      segs.length = 0; }
    const rk0 = !segs.length; if (segs.length) this.gothicWalls(z, segs, segPos); this.earthMass(z, rk0);
    this.dressing(z, segPos, floors);
    const cg = propInstances('column', cols.map(p => new THREE.Matrix4().compose(S(p[0], 0, p[1]), Q(0), S(.8, 1.9, .8))), { tint }); if (cg) this.root.add(cg);
    if (torches.length) { const im = new THREE.InstancedMesh(wallSet().iron[0], ironMat(), torches.length); torches.forEach((m, i) => im.setMatrixAt(i, new THREE.Matrix4().multiplyMatrices(m, new THREE.Matrix4().makeTranslation(0, .1, -.1)))); im.castShadow = true; this.root.add(im); }
    torches.forEach(m => { const v = new THREE.Vector3(0, .62, .38).applyMatrix4(m); this.fires.push({ x: v.x, z: v.z, s: .45, c: z.theme === 3 ? 0x66aaff : z.theme === 4 ? 0x99c060 : 0xff8a3a, y: v.y }); });
    const bg = [3, 4, 5].includes(z.theme) ? null : propInstances(z.theme === 2 ? 'banner_triple_red' : 'banner_patternA_red', banners, { tint: 0xb0a8a0 }); if (bg) this.root.add(bg); /* mağarada sancak olmaz; diğerlerinde soluk (çizgi film kırmızı-beyaz değil) */
    this.ground.visible = !!this.pbr;
  }
  /** v25 taş bloklu gotik duvarlar: 6 parça türü, payandalar, tek malzeme (üç düzlemli PBR + köşe karartması) */
  gothicWalls(z, segs, pos) {
    const K = wallSet(), me = this.root, V = new THREE.Vector3(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), sets = K.walls.map(() => ({ m: [], p: [] })), piers = [], seen = new Set(), rnd = i => { const x = Math.sin(i * 127.1 + (this.seed & 255)) * 43758.5453; return x - Math.floor(x); };
    segs.forEach((m, i) => { V.setFromMatrixPosition(m); q.setFromRotationMatrix(new THREE.Matrix4().extractRotation(m)); const r = rnd(i), k = r < .27 ? 0 : r < .5 ? 1 : r < .72 ? 2 : r < .82 ? 3 : r < .88 ? 4 : 5; sets[k].m.push(new THREE.Matrix4().compose(V, q, one)); sets[k].p.push(pos[i]);
      for (const sd of [-1, 1]) { const o = new THREE.Vector3(sd, 0, .22).applyQuaternion(q).add(V), g = Math.round(o.x) + ',' + Math.round(o.z), gx = Math.round(o.x / 2), gz = Math.round(o.z / 2); if (seen.has(g) || (gx + gz) % 3) continue; seen.add(g); piers.push([new THREE.Matrix4().compose(o, q, one), [o.x, o.z]]); } });
    const base = new THREE.Color(...this.th.tint).lerp(new THREE.Color(.8, .78, .74), .5), mk = () => { const m = new THREE.MeshStandardMaterial({ color: base.clone().multiplyScalar(z.theme === 2 ? .8 : 1.15), roughness: .95, vertexColors: true }); m.userData.vc = 1; return m; }, plain = mk(); this.walls = [];
    const put = (geo, ms, ps) => { if (!ms.length) return; const im = new THREE.InstancedMesh(geo, plain, ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = im.receiveShadow = true; me.add(im); this.walls.push({ ims: [im], pos: ps, base: ms, st: new Uint8Array(ms.length) }); };
    sets.forEach((st, k) => put(K.walls[k], st.m, st.p)); put(K.pier, piers.map(p => p[0]), piers.map(p => p[1])); const W = this.walls.slice();
    const wset = PBR_WALL['d' + z.theme]; this.stoneSet = pbrSet(wset[(this.seed >>> 3) % wset.length]); (this.texP ||= []).push(this.stoneSet.then(t => { if (!t || this.root !== me || World.triFail) return; const m = mk(); triplanar(m, t, .5); m.userData.tri = 1; for (const w of W) w.ims[0].material = m; if (this.rubM) this.rubM.forEach(im => im.material = m); this.triRevert = () => W.forEach(w => w.ims[0].material = plain); this.applyCut(); }));
  }
  /** v27: duvarların arkası boşluk değil, tepesi görünen yekpare kaya/toprak kütlesi; uzaklaştıkça karanlığa gömülür. Tek çizim. */
  earthMass(z, rock) {
    if (rock) { const me = this.root, mk = () => new THREE.MeshStandardMaterial({ color: { 3: 0x8494a8, 4: 0x5c5c48, 5: 0x5c4a40 }[z.theme] || 0x6a6058, roughness: 1, vertexColors: true, envMapIntensity: .25 }), m = new THREE.Mesh(cliffGeo(this.tiles, this.w, this.h), sink(mk(), CUT, CUTB)); m.receiveShadow = true; m.name = 'mass'; me.add(m);
      (this.texP ||= []).push(pbrSet(z.theme === 4 ? 'mossy_rock' : 'rock_face_03').then(t => { if (!t || this.root !== me || World.triFail) return; const q = mk(); q.userData.vc = 1; triplanar(q, t, .3); q.userData.tri = 1; sink(q, CUT, CUTB); const o = m.material; m.material = q; (this.massRevert = () => { m.material = o; }); })); return; }
    const T = this.tiles, W = this.w, H = this.h, me = this.root, P = 6, w2 = W + P * 2, h2 = H + P * 2, D = new Float32Array((w2 + 1) * (h2 + 1)).fill(99), at = (x, y) => y * (w2 + 1) + x, wk = (x, y) => x >= 0 && y >= 0 && x < W && y < H && T[y * W + x] !== 0;
    for (let y = 0; y <= h2; y++) for (let x = 0; x <= w2; x++) { const X = x - P, Y = y - P; if (wk(X, Y) || wk(X - 1, Y) || wk(X, Y - 1) || wk(X - 1, Y - 1)) D[at(x, y)] = 0; }
    for (let k = 0; k < 2; k++) { for (let y = 0; y <= h2; y++) for (let x = 0; x <= w2; x++) { const i = at(x, y); if (x) D[i] = Math.min(D[i], D[i - 1] + 1); if (y) D[i] = Math.min(D[i], D[i - w2 - 1] + 1); if (x && y) D[i] = Math.min(D[i], D[i - w2 - 2] + 1.4); } for (let y = h2; y >= 0; y--) for (let x = w2; x >= 0; x--) { const i = at(x, y); if (x < w2) D[i] = Math.min(D[i], D[i + 1] + 1); if (y < h2) D[i] = Math.min(D[i], D[i + w2 + 1] + 1); if (x < w2 && y < h2) D[i] = Math.min(D[i], D[i + w2 + 2] + 1.4); } }
    const N = 2, V = [], C = [], I = [], top = rock ? 1.5 : 2.71, hs = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); }, ns = (x, y) => { const a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hs(a, b) * (1 - u) + hs(a + 1, b) * u) * (1 - v) + (hs(a, b + 1) * (1 - u) + hs(a + 1, b + 1) * u) * v; };
    const vid = new Map(), vert = (gx, gy) => { const k = gy * 4096 + gx; let i = vid.get(k); if (i !== undefined) return i; const fx = gx / N, fy = gy / N, x0 = Math.min(w2 - 1, fx | 0), y0 = Math.min(h2 - 1, fy | 0), u = fx - x0, v = fy - y0, d = (D[at(x0, y0)] * (1 - u) + D[at(x0 + 1, y0)] * u) * (1 - v) + (D[at(x0, y0 + 1)] * (1 - u) + D[at(x0 + 1, y0 + 1)] * u) * v;
      const X = (fx - P) * TILE, Y = (fy - P) * TILE, n = ns(X * .55, Y * .55) * .6 + ns(X * 1.7, Y * 1.7) * .4, e = Math.min(1, d), jx = (hs(gx, gy) - .5) * .5 * e, jy = (hs(gy, gx) - .5) * .5 * e; V.push(X + jx, top + e * ((n - .35) * 1.5 + Math.min(1.2, d * .16)), Y + jy); const c = Math.max(0, 1 - d / 4.2); const q = (.1 + .72 * c * c) * (.62 + n * .6) * (d > 5.4 ? 0 : 1); C.push(q, q, q); vid.set(k, i = V.length / 3 - 1); return i; };
    for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) { if (wk(x - P, y - P) || Math.min(D[at(x, y)], D[at(x + 1, y)], D[at(x, y + 1)], D[at(x + 1, y + 1)]) > 5) continue; for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) { const X = x * N + a, Y = y * N + b, p = vert(X, Y), q = vert(X + 1, Y), r = vert(X, Y + 1), t = vert(X + 1, Y + 1); (X + Y) % 2 ? I.push(p, r, q, q, r, t) : I.push(p, r, t, p, t, q); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
    const mk = () => new THREE.MeshStandardMaterial({ color: new THREE.Color(...this.th.tint).lerp(new THREE.Color(.62, .58, .52), .55).multiplyScalar(.8), roughness: 1, vertexColors: true, envMapIntensity: .3 }), m = new THREE.Mesh(g, mk()); m.receiveShadow = true; m.name = 'mass'; this.root.add(m); sink(m.material, CUT, CUTB); /* delinmez, alçalır: altından boşluk görünmez */
    (this.texP ||= []).push(pbrSet(rock ? 'rock_face_03' : 'rock_wall_08').then(t => { if (!t || this.root !== me || World.triFail) return; const q = mk(); q.userData.vc = 1; /* yoksa kararma kayboluyordu */ triplanar(q, t, .34); q.userData.tri = 1; sink(q, CUT, CUTB); const o = m.material; m.material = q; (this.massRevert = () => { m.material = o; }); }));
  }
  /** v29: duvar dibi toprak kabartması (zemine harmanlanan toprağın aynı dokusu) */
  toprak(t2, me) { if (World.triFail) return; const mk = new THREE.MeshStandardMaterial({ color: new THREE.Color(...this.th.tint).lerp(new THREE.Color(.8, .72, .62), .6).multiplyScalar({ 2: .4, 5: .3 }[this.z.theme] || .62), roughness: 1, envMapIntensity: .25 }); mk.userData.vc = 1; triplanar(mk, t2, .3); mk.userData.tri = 1; for (const m of mounds(this.solid, this.w, this.h, mk)) me.add(m); }
  /** v25 zindan döşemesi: duvar dibi gölgesi, moloz, kemik/kafatası yığınları, kan-is-çatlak lekeleri */
  dressing(z, segPos, floors) {
    const root = this.root, d = new THREE.Object3D(), rn = Math.random, fl = floors.flat(), v = new THREE.Vector3(), inst = (geo, mat, n, fn, sh) => { if (n < 1) return null; const im = new THREE.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); fn(i); d.updateMatrix(); im.setMatrixAt(i, d.matrix); } im.receiveShadow = true; im.castShadow = !!sh; root.add(im); return im; };
    const tiles = this.tiles, W = this.w, solid = this.solid = (x, y) => x < 0 || y < 0 || x >= W || y >= this.h || tiles[y * W + x] === 0, open = (x, y) => WALK(tiles[y * W + x]) || tiles[y * W + x] === 6, edge = []; for (let y = 1; y < this.h - 1; y++) for (let x = 1; x < W - 1; x++) if (open(x, y)) for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (tiles[(y + dy) * W + x + dx] === 0) edge.push([x * TILE + 1 + dx, y * TILE + 1 + dy, Math.atan2(-dx, -dy)]);
    const ao = new THREE.PlaneGeometry(2, 1.5).rotateX(-Math.PI / 2).translate(0, .02, .75), flat = (map, o = 1, c = 0xffffff) => new THREE.MeshBasicMaterial({ map, fog: false, transparent: true, depthWrite: false, opacity: o, color: c, polygonOffset: true, polygonOffsetFactor: -2 }); const am = inst(ao, flat(aoTex(), .8), edge.length, i => { d.position.set(edge[i][0], 0, edge[i][1]); d.rotation.y = edge[i][2]; }); if (am) am.renderOrder = 1;
    if (!fl.length || !edge.length) return; const K = wallSet(), rubMat = new THREE.MeshStandardMaterial({ color: 0x7a736a, roughness: .95, vertexColors: true }); rubMat.userData.vc = 1; this.rubM = [];
    const nR = Math.min(1800, edge.length * 3.2 | 0); K.rubble.forEach(g => { const im = inst(g, rubMat, nR / 3 | 0, () => { const e = edge[rn() * edge.length | 0], a = (rn() - .5) * 1.8, b = .15 + rn() ** 2 * 1.1, c = Math.cos(e[2]), s = Math.sin(e[2]), k = .35 + rn() ** 2 * 1.5; const X = e[0] + a * c + b * s, Z = e[1] - a * s + b * c; d.position.set(X, Math.max(.02, moundH(solid, X, Z)), Z); d.rotation.set(0, rn() * 6.28, 0); d.scale.setScalar(k); }, true); if (im) this.rubM.push(im); });
    if (z.theme < 3) { const heap = []; for (let i = 0; i < Math.min(46, edge.length / 7); i++) { const e = edge[rn() * edge.length | 0], c = Math.cos(e[2]), s = Math.sin(e[2]); heap.push([e[0] + s * .7, e[1] + c * .7]); } const put = (nm, per, h) => { const ms = []; for (const p of heap) for (let i = 0; i < per; i++) { const a = rn() * 6.28, r = rn() * .7; if (!A.props[nm]) return; const f = propFit(nm, h) * (.8 + rn() * .5); ms.push(new THREE.Matrix4().compose(v.set(p[0] + Math.cos(a) * r, 0, p[1] + Math.sin(a) * r).clone(), new THREE.Quaternion().setFromEuler(new THREE.Euler((rn() - .5) * .5, rn() * 6.28, (rn() - .5) * .5)), new THREE.Vector3(f, f, f))); } const g = propInstances(nm, ms, { tint: 0x6a5e4c, rough: 1 }); if (g) root.add(g); }; put('hb_skull', 2, .15); put('hb_bone_A', 3, .1); put('hb_ribcage', z.theme === 2 ? 1 : .4, .42); }
    const st = (k, n, s0, s1, o) => { const im = inst(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), flat(stainTex(k), o), n, () => { v.setFromMatrixPosition(fl[rn() * fl.length | 0]); d.position.set(v.x + rn() * 2 - 1, .012 + k * .004, v.z + rn() * 2 - 1); d.rotation.y = rn() * 6.28; d.scale.setScalar(s0 + rn() * (s1 - s0)); }); if (im) im.renderOrder = 1; }; const n = Math.min(90, fl.length / 9 | 0); st(1, n * .45 | 0, 3.5, 8, .34); st(2, n * .35 | 0, 1.6, 3, .55); if (z.theme < 3) st(0, n * .4 | 0, 1.2, 3, .85);
  }
  /** v25 geçit: gotik taş kemer + girdap perdesi */
  gate(g, c, sc = 1) {
    const mt = new THREE.MeshStandardMaterial({ color: 0x8a8278, roughness: .95, vertexColors: true }), me = this.root, f = new THREE.Mesh(gateFrame(), mt); mt.userData.vc = 1; f.castShadow = true; f.scale.setScalar(sc * .72); f.userData.keepGeo = 1; g.add(f);
    if (this.pbr) (this.texP ||= []).push(pbrSet('rough_block_wall').then(t => { if (t && this.root === me && !World.triFail) { triplanar(mt, t, .6); mt.userData.cut = 0; addCut(mt, 1); } }));
    const gm = gateMat(c); gm.uniforms.uCut = CUT; gm.vertexShader = gm.vertexShader.replace('void main(){', 'varying vec3 cW; void main(){ cW = (modelMatrix * vec4(position, 1.)).xyz;'); gm.fragmentShader = gm.fragmentShader.replace('void main(){', 'varying vec3 cW; uniform vec3 uCut; void main(){ float cz = cW.z - uCut.z; if (cz > .8 && cz < 6. && abs(cW.x - uCut.x) < 1.5 + cz * .22 && cW.y > 1.1) discard;'); const d = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 3.4), gm); d.position.y = 1.62 * sc * .72 + .1; d.scale.setScalar(sc * .72); g.add(d); g.userData.gm = gm; const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: sigilTex(), color: c, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.y = .03; s.scale.setScalar(3.4 * sc); g.add(s);
  }
  /** v18: açık dünya zeminini 6 bölge + merkez olarak gruplara böler; her bölge kendi Poly Haven doku çiftini (ana + yama) kullanır */
  regionGround(g, gm, W, H, me) {
    const RG = [['burned_ground_01', 'brown_mud_02'], ['dry_mud_field_001', 'mud_forest'], ['brown_mud_02', 'mud_forest'], ['forest_leaves_02', 'leaves_forest_ground'], ['mossy_cobblestone', 'grassy_cobblestone'], ['cracked_red_ground', 'dark_rock']];
    const cx = W / 2, cy = H / 2, N = RG.length, src = g.index.array, buckets = Array.from({ length: N + 1 }, () => []), bol = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = x + .5 - cx, dy = y + .5 - cy, nz = Math.sin(x * .13 + y * .05) * .5 + Math.sin(y * .17 - x * .07) * .35 + Math.sin((x + y) * .41) * .15, r = Math.hypot(dx, dy) < 14 + nz * 4 ? 0 : 1 + Math.floor(((Math.atan2(dy, dx) + nz * .3 + 6.2832) % 6.2832) / (6.2832 / N)) % N, /* v19.1: bölge sınırı düz çizgi/merdiven değil, kıvrımlı */ o = (y * W + x) * 6; bol[y * W + x] = r; }
    const P = g.attributes.position, kat = sinirAgirlik(bol, W, H, N), fr = Array.from({ length: N + 1 }, () => []);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = [y * (W + 1) + x, y * (W + 1) + x + 1, (y + 1) * (W + 1) + x, (y + 1) * (W + 1) + x + 1], o = (y * W + x) * 6; let r = 0; for (let j = N; j > 0 && !r; j--) if (c.every(i => kat[j][i] >= 1)) r = j; /* taban: çevredeki en alt bölge */ for (let k = 0; k < 6; k++) buckets[r].push(src[o + k]); for (let j = r + 1; j <= N; j++) if (c.some(i => kat[j][i] > 0)) for (let k = 0; k < 6; k++) fr[j].push(src[o + k]); }
    const idx = new Uint32Array(src.length); let off = 0; g.clearGroups();
    buckets.forEach((b, i) => { idx.set(b, off); g.addGroup(off, b.length, i); off += b.length; }); g.setIndex(new THREE.BufferAttribute(idx, 1));
    const mats = [gm]; this.ground.material = mats; this.sinir = [];
    RG.forEach(([a, b], i) => { const m = gm.clone(); mats.push(m); (this.texP ||= []).push(pbrSet(a).then(t => { if (!t || this.root !== me || !t.map) return; m.map = t.map; m.normalMap = t.normalMap; m.roughnessMap = t.roughnessMap; m.roughness = 1; m.normalScale.set(1, 1); m.color.setScalar(.34);
      for (const k of ['map', 'normalMap', 'roughnessMap']) { const tx = t[k]; if (tx) tx.repeat.set(2, 2); } m.needsUpdate = true; return pbrSet(b).then(t2 => { if (t2 && t2.map && this.root === me) { splat(m, t2, .5, [.92, .97, 1.06], this.ed, 1); if (!fr[i + 1].length) return;
          const f = m.clone(), q = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv', 'color']) q.setAttribute(n, g.attributes[n]); q.setAttribute('aSn', new THREE.BufferAttribute(kat[i + 1], 1)); q.setIndex(fr[i + 1]);
          f.userData = {}; f.color.setScalar(.34); splat(f, t2, .5, [.92, .97, 1.06], this.ed, 1); sinirMat(f); f.polygonOffset = true; f.polygonOffsetFactor = 0; f.polygonOffsetUnits = -4 * (i + 1); this.sinir.push(f); const e = new THREE.Mesh(q, f); e.receiveShadow = true; this.ground.add(e); } }); })); });
  }
  kitFence(tiles, W, H) {
    const mats = [], Q = a => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (tiles[y * W + x] !== 0) continue; const horiz = y === 0 || y === H - 1;
      mats.push(new THREE.Matrix4().compose(new THREE.Vector3(x * TILE + 1, 0, y * TILE + 1), Q(horiz ? 0 : Math.PI / 2), new THREE.Vector3(.52, .8, .6)));
    }
    const g = propInstances(Math.random() < .5 ? 'hb_fence' : 'hb_fence', mats); if (g) this.root.add(g);
    const deco = [['keg', -3, 2], ['barrel_large', -3.6, 3.2], ['table_long_decorated_A', 3, 3], ['stool', 2, 4.2], ['crates_stacked', -9, -6], ['box_stacked', 9, -7], ['barrel_large', 10, 6], ['shelves', -10, 7], ['candle_triple', 3.2, 2.9], ['coin_stack_large', 0, -9.5]];
    const c = (W >> 1) * TILE + 1;
    if (this.pbr) { const cs = ['cs_pottery_updraft_kiln', 'cs_dairy_lever_cheese_press', 'cs_laundry_wash_tub', 'cs_courtyard_post_dovecote', 'cs_pantry_rotary_quern', 'cs_spinning_great_wheel', 'cs_apiary_straw_skep', 'cs_bakery_kneading_trough', 'ph_Lantern_01'];
      const H2 = { cs_pottery_updraft_kiln: 2.2, cs_courtyard_post_dovecote: 3.2, cs_spinning_great_wheel: 1.6, cs_dairy_lever_cheese_press: 1.8, ph_Lantern_01: .5 }, rad = 12.4, busy = Object.values(this.z.props || {});
      cs.forEach((k, i) => { const o = propClone(k, 1); if (!o) return; const a = i / cs.length * 6.28 + .4, sc = propFit(k, H2[k] || 1.1); if (busy.some(p => p.k !== 'vil' && Math.hypot(p.x - c - Math.cos(a) * rad, p.y - c - Math.sin(a) * rad) < 2.4)) return; o.scale.setScalar(sc); o.position.set(c + Math.cos(a) * rad, -A.propBox[k].min.y * sc, c + Math.sin(a) * rad); o.rotation.y = -a + Math.PI / 2; o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); this.root.add(o); }); }
    for (const [k, dx, dz] of deco) { const o = propClone(k, .5); if (o) { o.position.set(c + dx, k === 'candle_triple' || k === 'coin_stack_large' ? 1 : 0, c + dz); o.rotation.y = Math.random() * 6.28; this.root.add(o); } }
  }
  /** Poly Haven modellerini tohuma göre seçilmiş türlerle örnekli (instanced) dağıtır. kinds: bu bölgede kullanılacak tür sayısı */
  // çimen öbekleri (Grim Dawn yer detayı): çapraz iki yarı saydam düzlem, tek çizim çağrısı
  grass(tiles, W, H, seed, cols, every) {
    // v25: doku kartı yerine gerçek ot sapları (sivrilen, kıvrık, kökü karanlık ucu kuru)
    const P = [], C = [], N = [], c0 = new THREE.Color(0x2a2418), cc = cols.map(c => new THREE.Color(c).multiplyScalar(1.5)); for (let i = 0; i < 13; i++) { const a = Math.random() * 6.28, r = Math.random() * .22, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .3 + Math.random() * .5, b = .08 + Math.random() * .3, dx = Math.cos(a) * b, dz = Math.sin(a) * b, w = .016 + Math.random() * .014, px = -Math.sin(a) * w, pz = Math.cos(a) * w, tip = cc[i % cc.length], mid = c0.clone().lerp(tip, .55), V = (f, t) => [x + dx * t * t + px * f, h * t * (1 - .12 * t), z + dz * t * t + pz * f];
      const q = [[V(-1, 0), c0], [V(1, 0), c0], [V(-.75, .55), mid], [V(.75, .55), mid], [V(0, 1), tip]]; for (const j of [0, 1, 2, 1, 3, 2, 2, 3, 4]) { P.push(...q[j][0]); C.push(q[j][1].r, q[j][1].g, q[j][1].b); N.push(Math.cos(a) * .35, .93, Math.sin(a) * .35); } }
    const geo = new THREE.BufferGeometry(); for (const [k, v] of [['position', P], ['color', C], ['normal', N]]) geo.setAttribute(k, new THREE.Float32BufferAttribute(v, 3));
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1 }), path = this.ed ? this.ed.path : []; izAl(mat, true); ruzgar(mat, 1);
    const pts = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (tiles[y * W + x] === 1 && ((x * 2654435761 ^ y * 40503 ^ seed) >>> 0) % every === 0 && !(this.z.type === 'town' && Math.hypot(x - W / 2, y - H / 2) < 5.2 && (x * 7 + y) % 5) && !path[y * W + x]) for (let k = 0, kn = 3 + 3 * (Math.sin(x * .31 + y * .17) + Math.sin(y * .27 - x * .11) > .5); k < kn; k++) pts.push([x * TILE + Math.random() * TILE - TILE / 2, y * TILE + Math.random() * TILE - TILE / 2]);
    if (!pts.length) return; const n = Math.min(pts.length, 6000), im = new THREE.InstancedMesh(geo, mat, n), d = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const [x, z] = pts[i]; d.position.set(x, 0, z); d.rotation.y = Math.random() * 3.14; const sc = .5 + Math.random() * .55; d.scale.set(sc * 1.3, sc, sc * 1.3); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
    im.receiveShadow = true; im.computeBoundingSphere(); this.root.add(im);
  }
  phScatter(list, all, kinds, [h0, h1], jitter = 0, shadow = true) {
    if (!list.length) return; const avail = all.filter(k => A.props[k]); if (!avail.length) return;
    const sel = []; for (let i = 0; i < Math.min(kinds, avail.length); i++) sel.push(avail[(this.seed + i * 7) % avail.length]);
    /* v29.2: katalog dizilişi tek tek bitkiye/ağaca bölünür; bir yere 2-3 farklı boyda serpilir */
    const V = sel.map(k => { const B = propVar(k), n = Math.min(B.length, 2), o = this.seed % B.length; return Array.from({ length: n }, (_, i) => ({ b: B[(o + i) % B.length], i: (o + i) % B.length, m: [] })); }), up = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(), rn = Math.random;
    list.forEach(p => { const k = (rn() * sel.length) | 0, kaya = /rock|stone|boulder|cliff/.test(sel[k]), agac = /tree|sapling/.test(sel[k]), n = V[k].length < 2 || kaya ? 1 : 2 + (rn() < .4), yay = n < 2 ? 0 : agac ? 1.1 : .55, f0 = rn() * 6.283;
      for (let q = 0; q < n; q++) { const v = V[k][(rn() * V[k].length) | 0], b = v.b, h = (h0 + rn() * (h1 - h0)) * (q ? .6 + rn() * .3 : 1), wd = Math.max(b.max.x - b.min.x, b.max.z - b.min.z), sc = Math.min(V[k].length > 1 ? 4 : 1e9, h / Math.max(.05, b.max.y - b.min.y), (h * 2.2 + 1.5) / Math.max(.05, wd)), fi = f0 + q * 2.4, x = p[0] + (rn() - .5) * jitter + Math.cos(fi) * yay * (q ? 1 : .4), z = p[1] + (rn() - .5) * jitter + Math.sin(fi) * yay * (q ? 1 : .4);
        v.m.push(new THREE.Matrix4().compose(new THREE.Vector3(x, (this.hAt ? this.hAt(p[0], p[1]) * .85 : 0), z), new THREE.Quaternion().setFromAxisAngle(up, rn() * 6.28), S.set(sc * (.85 + rn() * .3), sc, sc * (.85 + rn() * .3))).multiply(new THREE.Matrix4().makeTranslation(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2))); } });
    sel.forEach((k, i) => { for (const v of V[i]) { const g = v.m.length && propInstances(k, v.m, { shadow, matte: /rock|stone|boulder|cliff/.test(k), ...(V[i].length > 1 && { box: v.b, vi: v.i }) }); if (!g) continue; izAlHepsi(g); if (/grass|weed|shrub|bush|nettle|fern|tree|sapling|searsia/.test(k) && !/dead|stump|trunk/.test(k)) g.traverse(c => { if (c.isMesh) for (const m of [].concat(c.material)) ruzgar(m, /tree|sapling/.test(k) ? .3 : .7); }); this.root.add(g); } });
  }
  kitProp(p, g) {
    const put = (k, s = .5, y = 0, sy) => { const o = propClone(k, s); if (!o) return null; if (sy) o.scale.y = sy; o.position.y = y; g.add(o); return o; };
    const t = this.z.type, rnd = a => a[(Math.random() * a.length) | 0];
    switch (p.k) {
      case 'pillar': return !!put(t === 'dungeon' ? rnd(['pillar', 'pillar_decorated']) : 'hb_pillar', t === 'dungeon' ? .5 : .55, 0, t === 'dungeon' ? .65 : 0);
      case 'statue': return !!put('hb_shrine_candles', .6);
      case 'grave': return !!put(rnd(['hb_grave_A', 'hb_grave_B', 'hb_gravestone']), .65);
      case 'brazier': if (!put(t === 'dungeon' ? 'column' : 'hb_lantern_standing', t === 'dungeon' ? .9 : 1.6)) return false; if (t === 'dungeon') { const o = new THREE.Mesh(wallSet().iron[1], this.ironM ||= ironMat()); o.position.y = 1.5; o.castShadow = true; g.add(o); }
        this.fires.push({ lan: t !== 'dungeon', x: p.x, z: p.y, s: .7, c: (this.z.theme === 1 || this.z.theme === 3) && t === 'dungeon' && this.z.zid !== 'bc' ? 0x55aaff : (this.z.theme === 0 || this.z.theme === 4) && t === 'dungeon' ? 0xff8a3a : 0xff7722, y: t === 'dungeon' ? 1.95 : 1.25 }); return true;
      case 'torch': if (!put('hb_post_lantern', .9)) return false; this.fires.push({ lan: 1, x: p.x, z: p.y, s: .45, c: 0xff8833, y: 1.9 }); return true;
      case 'crate': { if (this.pbr && Math.random() < .55) { const k = rnd(t === 'dungeon' ? ['ph_wooden_crate_01', 'ph_wooden_crate_02', 'ph_e_jug2', 'ph_e_jug3', 'ph_e_amph', 'ph_brass_pot_01', 'ph_planter_pot_clay'] : ['ph_wooden_crate_01', 'ph_wooden_crate_02', 'ph_wooden_bucket_01', 'ph_wicker_basket_01', 'ph_e_jug1']); const o = propClone(k, 1); if (o) { o.scale.setScalar(propFit(k, /crate/.test(k) ? .75 : .6)); o.rotation.y = Math.random() * 6.28; g.add(o); return true; } }
        return !!put(rnd(['crates_stacked', 'box_stacked', 'barrel_large', 'keg', 'barrel_small']), .5); }
      case 'bones': return !!put(rnd(['hb_ribcage', 'hb_bone_A']), .7);
      case 'skull': return !!put('hb_skull', .32);
      case 'chest': { const o = put(p.ev ? 'chest_gold' : 'chest', .6); if (!o) return false; g.userData.lid = null; g.userData.kchest = o; return true; }
    }
    return false;
  }
  // duvar kesme (Grim Dawn gibi): sadece kamerayla oyuncu arasında kalan duvarlar yumuşakça alçalır, diğerleri hiç kıpırdamaz
  // duvar kesme (Grim Dawn gibi): sadece kamerayla oyuncu arasında kalan duvarlar yumuşakça alçalır
  update(dt, px, pz, fx) {
    this.t += dt; const t = this.t;
    CUT.value.set(px, 0, pz); if (this.hall) this.hall.tick(dt);
    { const st = 52 / (this.sun.shadow.mapSize.x || 2048) * 2, sx = Math.round(px / st) * st, sz = Math.round(pz / st) * st; this.sun.position.set(sx - 18, 40, sz + 22); this.sun.target.position.set(sx, 0, sz); } // v18.7: gölge kamerası doku pikseline hizalı → hareket ederken gölge kenarı titremez
    this.torch.position.set(px, 3.2, pz); this.torch.intensity = (this.th?.tor ? this.th.tor[1] : this.ztype === 'wilds' ? 15 : 20) + Math.sin(t * 9) * 1.6 + Math.sin(t * 23) * 1.2; if (this.fener?.visible) { const F = this.fener, I = this.torch.intensity; F.intensity = I * 2.8; this.torch.intensity = I * .3; F.position.set(px - 2.6, 5.6, pz - 1.3); F.target.position.set(px + .5, 0, pz + .3); }
    this.well?.userData.tick(t - (this._wt || t)); this._wt = t; LAVA_T.value = t;
    // en yakın ateşlere ışık ata
    if (!this._fT || t - this._fT > .5) { this._fT = t; this.near = this.fires.filter(f => !f.nl && !(f.vl && (f.vl.stage < 2 || f.vl.burn))).map(f => [f, ((f.x - px) ** 2 + (f.z - pz) ** 2) / (f.big ? 5 : 1)]).sort((a, b) => a[1] - b[1]).slice(0, this.nFire).map(a => a[0]); }
    if (this._fT === t && this.root) { const F = this.flm ||= flameMesh(); if (F.parent !== this.root) this.root.add(F); const P = F.geometry.attributes.iP, C = F.geometry.attributes.iC, L = this.fires.filter(f => !f.magic && !(f.vl && (f.vl.stage < 2 || f.vl.burn)) && (!f.cnd || f.tb !== undefined) && (f.x - px) ** 2 + (f.z - pz) ** 2 < 1200).slice(0, FLN), c = new THREE.Color(); L.forEach((f, i) => { P.setXYZW(i, f.x, (f.y || .6) - (f.lan ? .1 : .16), f.z, f.lan ? f.s * .45 : f.s * 1.15); c.setHex(f.c).toArray(C.array, i * 3); }); P.needsUpdate = C.needsUpdate = true; F.geometry.instanceCount = L.length; }
    (this.near || []).forEach((f, i) => { const l = this.fireLights[i]; l.color.setHex(f.c); l.position.set(f.x, (f.y || 0) + (f.vl ? .05 : .6), f.z); l.userData.hy = -.5; l.intensity = (f.magic ? 12 : 18) * (this.th?.fr || .8) * (this.ztype === 'dungeon' ? 1.45 : 1) * f.s * (.85 + Math.sin(t * 11 + i) * .1 + Math.sin(t * 27 + i * 2) * .06); });
    for (let i = (this.near ? this.near.length : 0); i < this.fireLights.length; i++) this.fireLights[i].intensity = 0;
    // alevler
    for (const f of this.fires) {
      const d2 = (f.x - px) ** 2 + (f.z - pz) ** 2; if (d2 > 900 || f.cnd || f.vl) continue;
      if (f.magic) { if (Math.random() < .3) fx.emit(f.x + (Math.random() - .5) * 2, f.y, f.z + (Math.random() - .5) * 2, { n: 1, c: f.c, sp: .1, up: 1.2, life: 1.2, s: .25, drag: .5 }); continue; }
      if (Math.random() < .12) fx.emit(f.x, f.y, f.z, { n: 1, c: Math.random() < .5 ? 0xff6611 : 0xffaa33, sp: .25 * f.s, up: 1.6 * f.s, life: .55, s: .55 * f.s, drag: 1, spread: .25 * f.s });
      if (Math.random() < .08) fx.emit(f.x, f.y + .4, f.z, { n: 1, c: 0xffcc66, sp: .5, up: 3, life: 1.5, s: .1, drag: .3, shrink: 0 });
      if (Math.random() < .05) fx.emit(f.x, f.y + 1, f.z, { n: 1, c: 0x222222, sp: .2, up: 1.2, life: 2.5, s: 1.3 * f.s, drag: .4, a: .25 });
    }
    if (this.ashOn && Math.random() < .9) fx.emit(px + (Math.random() - .5) * 40, 10, pz + (Math.random() - .5) * 30, { n: 1, c: Math.random() < .25 ? 0xff5511 : 0x777068, vy: -1.2, vx: .6, sp: .3, up: 0, life: 7, s: .12, drag: 0, shrink: 0, a: .8 });
    // hava durumu: ovalarda ara sıra fırtına (yağmur + şimşek), zindanlarda toz zerreleri ve yer sisi
    if (this.ztype !== 'wilds') updateAtmo(this, dt, px, pz, fx, this._W, this._H);
    if (this.ztype === 'wilds') { this.rainT -= dt; if (this.rainT <= 0) { this.raining = !this.raining; this.rainT = this.raining ? 70 + Math.random() * 70 : 150 + Math.random() * 150; this.onWeather && this.onWeather(this.raining); }
      this.rain += ((this.raining ? 1 : 0) - this.rain) * Math.min(1, dt * .25);
      if (this.rain > .02) { const n = Math.round(this.rain * 7); for (let i = 0; i < n; i++) fx.emit(px + (Math.random() - .5) * 34, 12, pz + (Math.random() - .5) * 26, { n: 1, f: 3, c: 0x6c7a86, vy: -26, vx: -3, sp: 0, up: 0, life: .5, s: .06, drag: 0, shrink: 0, a: .3 });
        if (Math.random() < this.rain * .3) fx.emit(px + (Math.random() - .5) * 24, .05, pz + (Math.random() - .5) * 18, { n: 2, f: 3, c: 0xc0d0e0, sp: 1.2, up: 1.2, life: .2, s: .05, grav: -10 });
        this.flash = Math.max(0, (this.flash || 0) - dt * 3); if (Math.random() < dt * .09 * this.rain) { this.flash = 1; this.onThunder && this.onThunder(); } }
      if (this.scene.fog) this.scene.fog.density = this.fogBase * (1 + this.rain * .7);
      updateAtmo(this, dt, px, pz, fx, this._W, this._H);
      this.sun.intensity = this.sunBase * (1 - this.rain * .45) + (this.flash || 0) * this.sunBase * 2.5; this.hemi.intensity = this.hemiBase * (1 - this.rain * .3) + (this.flash || 0) * 1.5; }
    else if (this.ztype === 'dungeon' && Math.random() < dt * 6) { fx.emit(px + (Math.random() - .5) * 18, .5 + Math.random() * 2.5, pz + (Math.random() - .5) * 14, { n: 1, c: 0xd8c8a8, sp: .08, up: .1, vy: .02, life: 6, s: .05, drag: 0, a: .35 });
      if (Math.random() < .25) fx.emit(px + (Math.random() - .5) * 26, .25, pz + (Math.random() - .5) * 20, { n: 1, f: 2, blend: 'alpha', c: 0x9a948c, sp: .15, up: 0, life: 9, s: 2.2, grow: .6, drag: 0, a: .09 }); }
    for (const o of Object.values(this.props)) { if (o.g.userData.gm) o.g.userData.gm.uniforms.uT.value = t; if (o.g.userData.spin) o.g.userData.spin.rotation.z = t; if (o.g.userData.spin2) { o.g.userData.spin2.rotation.z = t * 2; o.g.userData.spin2.material.opacity = .45 + Math.sin(t * 3) * .15; } }
    for (const n of this.npcs) { const W = n.walk; if (!W) continue; // köylüler kampta dolaşır
      if (W.wait > 0) { W.wait -= dt; n.s.mv = 0; if (W.wait <= 0) { const a = Math.random() * 6.28, r = 6 + Math.random() * 9; W.tx = W.c + Math.cos(a) * r; W.tz = W.c + Math.sin(a) * r; } continue; }
      const dx = W.tx - n.x, dz = W.tz - n.z, d = Math.hypot(dx, dz); if (d < .3) { W.wait = 3 + Math.random() * 6; continue; }
      const sp = 1.3 * dt; n.x += dx / d * sp; n.z += dz / d * sp; n.m.position.set(n.x, 0, n.z); n.m.rotation.y = Math.atan2(dx, dz); n.s.mv = .45; }
    for (const n of this.npcs) { if (n.m.userData.gltf) animateGltf(n.m, n.s, dt); else animate(n.m, n.s, dt); }
  }
  blocked(x, y, r = .35) {
    const B = (x, y) => { const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE); if (tx < 0 || ty < 0 || tx >= this.w || ty >= this.h) return true; return !WALK(this.tiles[ty * this.w + tx]); };
    return B(x - r, y - r) || B(x + r, y - r) || B(x - r, y + r) || B(x + r, y + r);
  }
  dispose() {
    if (!this.root) return; this.scene.remove(this.root);
    this.root.traverse(o => { if (o.isLight) o.dispose(); /* gölge haritası: 32 MB */ if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()); });
    this.root = null; this.flm = this.ironM = null; this.walls = null; this.fires = []; this.fireLights = []; this.labels = []; this.vils = null, this._vs = 0, this.npcs = []; this.lava = null;
  }
}
