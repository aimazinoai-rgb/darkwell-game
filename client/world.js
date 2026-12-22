// Bölge (harita) inşası: zemin, duvarlar, objeler, ışık ve atmosfer
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { npcModel, animate } from './models.js';
import { TILE } from '../shared/data.js';
import { buildAtmo, updateAtmo, zoneEnv } from './atmo.js';
import { A, gltfNpc, animateGltf, propClone, propInstances, pbrSet, propFit, texEvict, glowTex } from './assets.js';
// Poly Haven PBR doku seçenekleri (bölge türüne göre; her bölge kendi tohumuna göre birini seçer)
const PBR_FLOOR = { town: ['rocky_trail_02', 'dirt_floor', 'cobblestone_floor_08', 'old_wood_floor', 'patterned_cobblestone', 'cobblestone_01', 'cobblestone_color', 'cobblestone_floor_04', 'grass_path_2', 'weathered_planks'], wilds: ['withered_grass', 'rocky_trail_02', 'forest_ground_04', 'dirt_floor', 'rocks_ground_05', 'forrest_ground_01', 'rocky_terrain_02', 'aerial_grass_rock', 'rocks_ground_02', 'gravelly_sand', 'forest_leaves_04'],
  d0: ['cobblestone_floor_08', 'stone_tiles_02', 'monastery_stone_floor', 'mossy_brick_floor', 'old_mosaic_floor', 'worn_brick_floor', 'stone_floor', 'floor_tiles_02', 'slab_tiles', 'large_floor_tiles_02', 'wood_floor'], d1: ['stone_tiles_02', 'marble_01', 'cobblestone_floor_08', 'granite_tile', 'mixed_stone_tiles', 'cobblestone_floor_05', 'pebble_cemented_floor', 'cobblestone_floor_04', 'floor_tiles_06', 'wood_floor_deck'], d2: ['red_laterite_soil_stones', 'aerial_rocks_04', 'rock_boulder_dry', 'volcanic_rock_tiles', 'red_mud_stones', 'dark_rock_02', 'red_dirt_mud_01', 'rock_05', 'sandstone_cracks', 'aerial_rocks_01'], d3: ['snow_02', 'aerial_rocks_02', 'coast_sand_rocks_02', 'snow_03', 'lichen_rock', 'snow_01', 'snow_04', 'snow_05', 'snow_floor', 'snow_field_aerial'], d4: ['forest_ground_04', 'rocks_ground_05', 'dirt_floor', 'mossy_rock', 'dry_riverbed_rock', 'embedded_rock_floor', 'brown_mud_leaves_01', 'brown_mud', 'brown_mud_rocks_01', 'brown_mud_dry', 'rock_pitted_mossy', 'brown_mud_03'], d5: ['aerial_rocks_04', 'rock_face_03', 'rock_boulder_dry', 'gravel_floor', 'rock_tile_floor', 'dark_rock_02', 'sand_01', 'coast_sand_01', 'aerial_beach_01', 'gray_rocks', 'rocky_trail', 'dirt_aerial_02', 'ganges_river_pebbles'] };
const PBR_WALL = { d0: ['dark_brick_wall', 'broken_brick_wall', 'castle_brick_07', 'japanese_stone_wall', 'medieval_wall_01', 'castle_brick_broken_06', 'worn_brick_wall', 'red_brick', 'red_brick_03', 'medieval_red_brick', 'broken_wall', 'brick_4'], d1: ['castle_wall_slates', 'brick_wall_10', 'rough_block_wall', 'white_sandstone_bricks', 'medieval_wall_02', 'castle_brick_01', 'defense_wall', 'granite_wall', 'castle_wall_varriation', 'defense_wall_02', 'stone_brick_wall_001', 'medieval_blocks_03', 'castle_brick_02_red'], d2: ['rock_wall_08', 'rock_face_03', 'rock_boulder_dry', 'quarry_wall', 'rock_wall_13', 'rock_01', 'rock_04', 'rock_08', 'rusty_metal_02'], d3: ['rock_wall_10', 'aerial_rocks_02', 'rock_boulder_dry', 'stacked_stone_wall', 'old_stone_wall', 'rustic_stone_wall_02', 'coral_fort_wall_03'], d4: ['rock_face_03', 'rocks_ground_05', 'japanese_stone_wall', 'mossy_stone_wall', 'rustic_stone_wall', 'moss_wood', 'weathered_brown_planks'], d5: ['rock_wall_08', 'rock_face_03', 'large_sandstone_blocks', 'rabdentse_ruins_wall', 'stone_wall_04', 'sandstone_blocks_05', 'brick_wall_001', 'red_bricks_04'] };
/** v10 kesit (Diablo IV / Grim Dawn tarzı): duvarlar hiç hareket etmez; oyuncuyla kamera arasındaki kısım piksel düzeyinde noktalı şeffaflaşır */
const CUT = { value: new THREE.Vector3(0, -999, 0) };
function addCut(mat, rock) {
  if (!mat || mat.userData.cut) return; mat.userData.cut = 1; const prev = mat.onBeforeCompile, pk = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => '';
  mat.onBeforeCompile = (sh, r) => { if (prev) prev.call(mat, sh, r); sh.uniforms.uCut = CUT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCutW;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 cw = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        cw = instanceMatrix * cw;
      #endif
      vCutW = (modelMatrix * cw).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCutW; uniform vec3 uCut;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      { float dz = vCutW.z - uCut.z, dx = abs(vCutW.x - uCut.x);
        float a = ${rock ? 'smoothstep(.4, 1.2, dz) * (1. - smoothstep(5., 6.5, dz)) * (1. - smoothstep(1.1 + dz * .22, 1.8 + dz * .22, dx)) * smoothstep(.9, 1.6, vCutW.y)' : 'smoothstep(.2, .9, dz) * (1. - smoothstep(6., 7.5, dz)) * (1. - smoothstep(1.5 + dz * .28, 2.4 + dz * .28, dx)) * smoothstep(.25, .7, vCutW.y)'} * .8; // v17.4: kayalarda yalnız oyuncunun tam önü ve üst kısım (doku sürekli kaybolmasın, yol kenarı görünsün)
        float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
        if (n < a) discard; }`); };
  mat.customProgramCacheKey = () => pk() + '|cut' + (rock ? 'r' : 'w'); mat.needsUpdate = true;
}
/** Zemin harmanı: ikinci PBR setini büyük ölçekli gürültüyle karıştırır (renk + normal) */
function splat(mat, t2, sat = .8, tint = [1, 1, 1]) {
  for (const k of ['map', 'normalMap']) if (t2[k]) t2[k].repeat.set(2, 2);
  const u = { map2: { value: t2.map }, nmap2: { value: t2.normalMap || mat.normalMap } };
  mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSW = (modelMatrix * vec4(transformed, 1.)).xz;');
    const nz = 'float h2(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vSW; uniform sampler2D map2; uniform sampler2D nmap2; float sF; ' + nz)
      // v25: rastgele kaydırmalı doku (karo tekrarı görünmez); her noktada yalnız gereken katman okunur → ortalama okuma sayısı eskisinden az
      .replace('#include <map_fragment>', `
#ifdef USE_MAP
        float kI = vn(vSW * .21) * 7.; vec2 oA = sin(vec2(3., 7.) * floor(kI)), oB = sin(vec2(3., 7.) * (floor(kI) + 1.)); float kF = smoothstep(.25, .75, fract(kI)); vec2 gX = dFdx(vMapUv), gY = dFdy(vMapUv);
        #define ST(t) mix(textureGrad(t, vMapUv + oA, gX, gY), textureGrad(t, vMapUv + oB, gX, gY), kF)
        sF = vn(vSW * .045) * .6 + vn(vSW * .19) * .28 + vn(vSW * 1.3) * .12; sF = smoothstep(.46, .56, sF);
        vec3 gc = sF < .01 ? ST(map).rgb : sF > .99 ? ST(map2).rgb : mix(ST(map).rgb, ST(map2).rgb, sF);
        gc = mix(vec3(dot(gc, vec3(.3, .59, .11))), gc, ${sat.toFixed(2)}) * vec3(${tint.map(v => v.toFixed(3))}); gc *= .62 + .7 * vn(vSW * .06 + 9.) * (.7 + .6 * vn(vSW * .33)); diffuseColor.rgb *= gc;
#endif`)
      .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;', 'vec3 mapN = (sF < .5 ? ST(normalMap).xyz : ST(nmap2).xyz) * 2.0 - 1.0;')); };
  mat.customProgramCacheKey = () => 'splat' + sat + tint; mat.needsUpdate = true;
}
/** Dünya koordinatından üç yönlü (triplanar) doku: UV'si olmayan/atlas UV'li kit duvarlarına gerçek taş dokusu giydirir */
function triplanar(mat, set, scale = .35) {
  mat.map = set.map; mat.normalMap = set.normalMap; mat.roughnessMap = set.roughnessMap; mat.roughness = 1; mat.metalness = 0; mat.vertexColors = false;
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
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness;\n #ifdef USE_ROUGHNESSMAP\n roughnessFactor *= tpT(roughnessMap).g;\n #endif')
      .replace('#include <normal_fragment_maps>', `#ifdef USE_NORMALMAP
      { vec3 wn = normalize(vTN), w = tpW(), p = vTP * tpS;
        vec3 tx = texture2D(normalMap, p.zy).xyz * 2.0 - 1.0, ty = texture2D(normalMap, p.xz).xyz * 2.0 - 1.0, tz = texture2D(normalMap, p.xy).xyz * 2.0 - 1.0;
        tx = vec3(tx.xy + wn.zy, abs(tx.z) * wn.x); ty = vec3(ty.xy + wn.xz, abs(ty.z) * wn.y); tz = vec3(tz.xy + wn.xy, abs(tz.z) * wn.z);
        vec3 nw = normalize(tx.zyx * w.x + ty.xzy * w.y + tz.xyz * w.z); normal = normalize((viewMatrix * vec4(nw, 0.0)).xyz); }
      #endif`);
  };
  mat.customProgramCacheKey = () => 'tp' + scale + (mat.map ? 'm' : '') + (mat.normalMap ? 'n' : '') + (mat.roughnessMap ? 'r' : ''); mat.needsUpdate = true;
}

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
  for (let c = 0; c < 2; c++) { const g = []; for (let i = 0; i < G * G; i++) g.push(Math.random()); rnd.push(g); }
  const vn = (g, x, y, per) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), at = (a, b) => g[(((yi + b) % per + per) % per) * G + (((xi + a) % per + per) % per)];
    return (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) for (let c = 0; c < 2; c++) { let s = 0, a = .5, per = 4; for (let o = 0; o < 4; o++) { s += a * vn(rnd[c], x / S * per, y / S * per, per); a *= .5; per *= 2; } d[(y * S + x) * 4 + c] = Math.min(255, s * 270); }
  for (let c = 0; c < 2; c++) { let lo = 255, hi = 0; for (let i = c; i < d.length; i += 4) { lo = Math.min(lo, d[i]); hi = Math.max(hi, d[i]); } for (let i = c; i < d.length; i += 4) d[i] = (d[i] - lo) * 255 / Math.max(1, hi - lo); } // tam aralık (kontrast)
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
      float lf(vec2 p){return texture2D(uLN,p*.125).r;} float lg(vec2 p){return texture2D(uLN,p*.125+vec2(.37,.61)).g;}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec2 p = vLW.xz * .22; vec2 w = vec2(lf(p + vec2(uT * .04, 0.)), lg(p + vec2(5.2, 1.3) - vec2(0., uT * .03)));
        float mk = texture2D(uLM, vLW.xz / uLS + (vec2(lf(p * 2.3), lg(p * 2.3)) - .5) * (2.6 / uLS)).r; if (mk < .5) discard; float rim = smoothstep(.5, .78, mk); /* v22.1: tek yüzey + maske: yuvarlak düzensiz göl kenarı, ızgara yok */
        float n = lf(p * 1.6 + w * 1.8 + vec2(uT * .02)), crust = max(smoothstep(.22, .38, n), 1. - rim), molten = 1. - crust;
        float vein = 1. - smoothstep(0., .05, abs(n - .48)); float pulse = .85 + .15 * sin(uT * 1.7 + n * 12.);
        diffuseColor.rgb = mix(vec3(.3, .06, .01), vec3(.045, .028, .022), crust);
        vec3 hot = mix(vec3(.75, .12, .01), vec3(1., .46, .08), pow(clamp(molten, 0., 1.), 2.));
        totalEmissiveRadiance = max(hot * (molten * .45 + vein * .5 * rim) * pulse, vec3(0.)); }`);
  };
  m.customProgramCacheKey = () => 'lava5'; return m;
}

const THEMES = {
  town:   { fog: 0x2a2620, fogD: .016, amb: 0x7a7266, ambI: .85, sun: 0xd8c0a0, sunI: 1.15, floor: 'dirt', tint: [.95, .92, .86], bg: 0x1c1915 },
  wilds:  { fog: 0x191b1e, fogD: .023, amb: 0x545a64, ambI: .8, sun: 0xcfc4b8, sunI: 1.15, floor: 'ash', tint: [.95, .9, .88], bg: 0x140c08, ash: 1 },
  d0:     { fog: 0x0a0d08, fogD: .022, amb: 0x607060, ambI: .95, sun: 0xaaccaa, sunI: .55, floor: 'flag', tint: [.85, .95, .8], bg: 0x050605 },
  d1:     { fog: 0x0a0c12, fogD: .022, amb: 0x607090, ambI: .95, sun: 0x99aadd, sunI: .55, floor: 'flag', tint: [.85, .9, 1.05], bg: 0x05060a },
  d3:     { fog: 0x0c1418, fogD: .02, amb: 0x7090b0, ambI: 1, sun: 0xbfe0ff, sunI: .7, floor: 'flag', tint: [.85, .95, 1.15], bg: 0x060a0e },
  d4:     { fog: 0x0e140a, fogD: .024, amb: 0x6a8050, ambI: .9, sun: 0xb0d080, sunI: .5, floor: 'flag', tint: [.9, 1.05, .8], bg: 0x070a05 },
  d5:     { fog: 0x160806, fogD: .02, amb: 0x905040, ambI: .9, sun: 0xff8050, sunI: .7, floor: 'flag', tint: [1.1, .85, .7], bg: 0x0c0403, ash: 1 },
  d2:     { fog: 0x1a0604, fogD: .02, amb: 0x804030, ambI: .9, sun: 0xff6040, sunI: .6, floor: 'flag', tint: [1.1, .75, .65], bg: 0x0d0302, ash: 1 },
};

export class World {
  static triFail = false;
  constructor(scene) { this.scene = scene; this.root = null; this.walls = null; this.fires = []; this.fireLights = []; this.labels = []; this.npcs = []; this.anim = []; this.t = 0; this.q = 1; }
  applyCut() { for (const W of this.walls || []) for (const im of W.ims) if (!im.userData.shadowProxy) [].concat(im.material).forEach(m => addCut(m, W.rock)); }
  build(z, q, renderer) {
    this.texP = [];
    this.dispose(); texEvict(); this.q = q; this.z = z;
    const root = this.root = new THREE.Group(); this.scene.add(root);
    const th = this.th = z.type === 'dungeon' ? THEMES['d' + z.theme] : THEMES[z.type];
    const tkey = z.type === 'dungeon' ? 'd' + z.theme : z.type; let seed = 7; for (const ch of String(z.name) + z.w + z.h) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const pick = (arr, k = 0) => arr ? arr[(seed >>> k) % arr.length] : null; this.seed = seed; this.pbr = A.ok; /* görünüm her kalitede aynı: düşük kalitede yalnız 1K doku */
    const tiles = this.tiles = Uint8Array.from(atob(z.tiles), c => c.charCodeAt(0)); const W = z.w, H = z.h; this.w = W; this.h = H;
    this.scene.fog = new THREE.FogExp2(th.fog, th.fogD); this.scene.background = new THREE.Color(th.bg);
    // ışıklar
    this.hemi = new THREE.HemisphereLight(th.amb, 0x0a0806, th.ambI * 2.2); root.add(this.hemi);
    this.sun = new THREE.DirectionalLight(th.sun, th.sunI * 2.2); this.sun.shadow.camera.layers.enable(1); this.sun.position.set(-20, 40, 20); root.add(this.sun); root.add(this.sun.target);
    this.torch = new THREE.PointLight(0xffb070, 32, 22, 1.5); this.torch.position.y = 3; root.add(this.torch);
    for (let i = 0; i < 8; i++) { const l = new THREE.PointLight(0xff8833, 0, 14, 1.6); root.add(l); this.fireLights.push(l); }
    // zemin (vertex renkli ızgara)
    const g = new THREE.PlaneGeometry(W * TILE, H * TILE, W, H); g.rotateX(-Math.PI / 2); g.translate(W * TILE / 2, 0, H * TILE / 2);
    const col = new Float32Array(g.attributes.position.count * 3), uv = g.attributes.uv;
    const nearT = (x, y, f) => { for (let dy = -1; dy <= 0; dy++) for (let dx = -1; dx <= 0; dx++) { const tx = x + dx, ty = y + dy; if (tx >= 0 && ty >= 0 && tx < W && ty < H && f(tiles[ty * W + tx])) return true; } return false; };
    for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) {
      const i = y * (W + 1) + x; let v = .75 + Math.random() * .3;
      if (nearT(x, y, t => t === 0)) v *= .22; if (nearT(x, y, t => t === 2)) v *= .85; // v17.4: yürünemeyen alan belirgin koyu → yol seçilsin
      let r = v * th.tint[0], gg = v * th.tint[1], b = v * th.tint[2];
      if (nearT(x, y, t => t === 3)) { r = 1.4; gg = .5; b = .2; }
      col[i * 3] = r; col[i * 3 + 1] = gg; col[i * 3 + 2] = b;
      uv.setXY(i, x * TILE / 8, y * TILE / 8);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const ft = floorTex(th.floor), nt = TEX[th.floor + '_n'] ||= normalOf(ft); const ground = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: ft, normalMap: nt, normalScale: new THREE.Vector2(1.4, 1.4), vertexColors: true, roughness: .92, metalness: 0 })); ground.receiveShadow = true; root.add(ground); this.ground = ground;
    if (this.pbr && PBR_FLOOR[tkey]) { const gm = ground.material, me = root; (this.texP ||= []).push(pbrSet(pick(PBR_FLOOR[tkey])).then(t => { if (!t || this.root !== me) return; gm.map = t.map; gm.normalMap = t.normalMap; gm.roughnessMap = t.roughnessMap; gm.roughness = 1; gm.normalScale.set(1, 1); gm.color.setScalar(z.type === 'dungeon' ? .6 : z.type === 'wilds' ? .4 : .5); gm.needsUpdate = true;
      for (const k of ['map', 'normalMap', 'roughnessMap']) { const tx = t[k]; if (tx) tx.repeat.set(2, 2); } }));
      // açık dünya/kasaba: ikinci doku, dünya koordinatlı gürültüyle harmanlanır (tek düze zemin yerine toprak+çimen+taş yamaları)
      if (z.type === 'wilds') this.regionGround(g, gm, W, H, me); // v18: her bölgenin kendi zemini (Grim Dawn/D4 bölge kimliği)
      const B2 = { wilds: ['forest_ground_04', 'withered_grass', 'rocks_ground_05', 'aerial_rocks_02'], town: ['forest_ground_04', 'sparse_grass'] }[z.type];
      if (B2) (this.texP ||= []).push(pbrSet(B2[(seed >>> 2) % B2.length]).then(t2 => { if (!t2 || this.root !== me || !t2.map) return; z.type === 'wilds' ? splat(gm, t2, .5, [.92, .97, 1.06]) : splat(gm, t2); })); }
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
    if (this.pbr && rockPos.length) { this.phScatter(rockPos, ['ph_namaqualand_boulder_02', 'ph_namaqualand_boulder_03', 'ph_stone_01', 'ph_rock_07', 'ph_rock_09', 'ph_boulder_01', 'ph_rock_moss_set_01', 'ph_rock_moss_set_02', 'ph_namaqualand_boulder_04', 'ph_namaqualand_boulder_06', 'ph_moon_rock_02', 'ph_moon_rock_03', 'ph_moon_rock_05', 'ph_moon_rock_06', 'ph_moon_rock_07'], 5, [.9, 1.6], .5, true); rockPos.length = 0; }
    if (this.pbr && treePos.length && z.type !== 'town') { const half = treePos.filter((_, i) => (i + seed) % 2 === 0); this.phScatter(half, ['ph_fir_tree_01', 'ph_pine_tree_01', 'ph_jacaranda_tree', 'ph_fir_sapling', 'ph_dead_quiver_trunk', 'ph_tree_stump_02', 'ph_dead_tree_trunk', 'ph_dead_tree_trunk_02', 'ph_quiver_tree_01', 'ph_quiver_tree_02', 'ph_root_cluster_02', 'ph_dry_branches_medium_01', 'ph_tree_stump_01', 'ph_tree_small_02', 'ph_island_tree_02', 'ph_dead_quiver_branch_02'], 5, [1.2, 4.5], .4, true); for (let i = treePos.length - 1; i >= 0; i--) if ((i + seed) % 2 === 0) treePos.splice(i, 1); }
    if (z.type === 'wilds' || z.type === 'town') this.grass(tiles, W, H, seed, z.type === 'town' ? ['#5a6a34', '#6e7a40', '#7a7448'] : ['#5c5844', '#6a6048', '#48463a'], (z.type === 'town' ? 3 : 4) * (q === 0 ? 3 : q === 1 ? 2 : 1)); /* düşük kalitede daha seyrek ama yine var */
    if (this.pbr && z.type === 'wilds') { const deco = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (tiles[y * W + x] === 1 && ((x * 73856093 ^ y * 19349663 ^ seed) >>> 0) % 14 === 0) deco.push([x * TILE + .3 + Math.random() * 1.4, y * TILE + .3 + Math.random() * 1.4]);
      this.phScatter(deco, ['ph_grass_bermuda_01', 'ph_weed_plant_02', 'ph_flower_heliophila', 'ph_flower_empodium', 'ph_periwinkle_plant', 'ph_flower_gazania', 'ph_flower_ursinia', 'ph_didelta_spinosa', 'ph_othonna_cerarioides', 'ph_leipoldtia_schultzei', 'ph_cheiridopsis_succulent', 'ph_shrub_02', 'ph_shrub_04', 'ph_wild_rooibos_bush', 'ph_nettle_plant', 'ph_dry_branches_medium_01', 'ph_rock_09', 'ph_fern_02', 'ph_moss_01', 'ph_shrub_01', 'ph_shrub_03', 'ph_single_root', 'ph_pine_roots', 'ph_grass_medium_02', 'ph_celandine_01', 'ph_dandelion_01', 'ph_dead_quiver_branch_01', 'ph_root_cluster_01', 'ph_searsia_burchellii', 'ph_searsia_lucida', 'ph_namaqualand_stones_01'], 6, [.35, .9], 0, false); }
    const rm = new THREE.MeshStandardMaterial({ color: 0x3e3530, roughness: 1, flatShading: true });
    inst(new THREE.DodecahedronGeometry(1.1, 0), rm, rockPos, d => { d.position.y = .4; d.scale.set(1 + Math.random() * .3, .7 + Math.random() * .6, 1 + Math.random() * .3); d.rotation.set(Math.random(), Math.random() * 6, Math.random()); });
    if (A.ok && treePos.length) {
      const kinds = ['hb_tree_dead_large', 'hb_tree_dead_medium', 'hb_tree_dead_large_decorated', 'hb_tree_dead_small'], buckets = kinds.map(() => []);
      treePos.forEach(p => { const k = (Math.random() * kinds.length) | 0; buckets[k].push(new THREE.Matrix4().compose(new THREE.Vector3(p[0], 0, p[1]), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.random() * 6.28), new THREE.Vector3().setScalar(.7 + Math.random() * .35))); });
      kinds.forEach((k, i) => { const g = propInstances(k, buckets[i], { tint: 0x9a8a80, chunk: 20 }); if (g) root.add(g); });
      treePos.length = 0;
    }
    const branches = [new THREE.CylinderGeometry(.1, .22, 3.5, 5).translate(0, 1.75, 0)];
    for (let i = 0; i < 4; i++) { const b = new THREE.CylinderGeometry(.03, .08, 1.6, 4).translate(0, .8, 0); b.rotateZ(.7 + Math.random() * .4); b.rotateY(i * 1.6); b.translate(0, 1.8 + i * .4, 0); branches.push(b); }
    inst(mergeGeometries(branches), new THREE.MeshStandardMaterial({ color: 0x221a14, roughness: 1 }), treePos, d => { d.rotation.y = Math.random() * 6; d.rotation.z = (Math.random() - .5) * .2; d.scale.setScalar(.8 + Math.random() * .5); });
    if (lavaPos.length) { this.lava = 1; const md = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) md[i * 4] = tiles[i] === 3 ? 255 : 0; const mt = new THREE.DataTexture(md, W, H); mt.magFilter = mt.minFilter = THREE.LinearFilter; mt.needsUpdate = true;
      const lm = new THREE.Mesh(new THREE.PlaneGeometry(W * TILE, H * TILE).rotateX(-Math.PI / 2), lavaMat(mt, W, H)); lm.position.set(W * TILE / 2, .03, H * TILE / 2); lm.receiveShadow = true; root.add(lm); }
    // objeler
    this.props = {}; this.fires = [];
    const op = new Set(z.op || []); this.urns = []; for (const p of z.props) { if (p.k === 'urn' && op.has(p.i)) continue; this.addProp(p); if (p.k === 'urn') this.urns.push(p); }
    // kül parçacıkları
    if (z.type === 'town' && A.ok) { const c = z.w / 2; for (let i = 0; i < 7; i++) { const kind = 'npc_villager' + (i % 4), m = gltfNpc(kind); if (!m) continue; const a = Math.random() * 6.28, r = 7 + Math.random() * 6, x = c + Math.cos(a) * r, zz = c + Math.sin(a) * r; m.position.set(x, 0, zz); root.add(m); this.npcs.push({ m, s: { mv: 0, atk: -1, t: Math.random() * 6, flash: 0 }, x, z: zz, k: 'villager', walk: { c, tx: x, tz: zz, wait: Math.random() * 4 }, base: 0, gT: 99 }); } }
    // v13 yer sisi: dünya koordinatlı, ağır akan iki katman gürültü (her kalitede aynı)
    if (z.type !== 'town') { const fc = new THREE.Color(th.fog).lerp(new THREE.Color(z.type === 'wilds' ? 0x8a7a68 : 0x6a7a8a), .55);
      const fm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { uT: LAVA_T, uC: { value: fc }, uA: { value: z.type === 'wilds' ? .22 : .38 } },
        vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `uniform float uT; uniform vec3 uC; uniform float uA; varying vec3 vW;
          float h(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
          void main(){ vec2 p = vW.xz * .08; float a = n(p + vec2(uT * .03, uT * .01)) * .6 + n(p * 2.3 - vec2(uT * .02, uT * .04)) * .4; a = clamp(smoothstep(.35, .85, a) * uA, 0., 1.); gl_FragColor = vec4(uC, a); }` });
      const fp = new THREE.Mesh(new THREE.PlaneGeometry(W * TILE, H * TILE).rotateX(-Math.PI / 2), fm); fp.position.set(W * TILE / 2, .45, H * TILE / 2); fp.renderOrder = 2; root.add(fp); this.fogLayer = fp; }
    this._W = W; this._H = H; try { buildAtmo(this, z, tiles, W, H, root, q, renderer, WALK); } catch (e) { console.warn('atmo', e); }
    try { zoneEnv(this.scene, z, renderer, q); } catch (e) { console.warn('env', e); }
    this.ashOn = !!th.ash || z.type === 'wilds'; this.ztype = z.type; this.fogBase = th.fogD; this.sunBase = this.sun.intensity; this.hemiBase = this.hemi.intensity; this.rain = 0; this.rainT = 60 + Math.random() * 120; this.raining = false;
    // mini harita
    const mc = this.mini = document.createElement('canvas'); mc.width = W * 3; mc.height = H * 3; const mg = mc.getContext('2d');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = tiles[y * W + x]; mg.fillStyle = WALK(t) ? (t === 2 ? '#4a4038' : '#554a40') : t === 3 ? '#a03010' : t === 0 ? '#111' : '#2a2420'; mg.fillRect(x * 3, y * 3, 3, 3); }
    this.setQuality(q, renderer);
  }
  addProp(p) {
    const g = new THREE.Group(); g.position.set(p.x, 0, p.y); if (p.r) g.rotation.y = p.r;
    const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? .85, metalness: o.m ?? 0, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 1 });
    const add = (geo, m, x = 0, y = 0, z = 0, s) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); if (s) me.scale.set(...s); me.castShadow = me.receiveShadow = true; g.add(me); return me; };
    const wood = M(0x4a3020), stone = M(0x6a6560), dark = M(0x2a2420);
    if (A.ok && this.kitProp(p, g)) { this.root.add(g); this.props[p.i] = { g, p }; return; }
    switch (p.k) {
      case 'campfire': for (let i = 0; i < 6; i++) { const l = add(new THREE.CylinderGeometry(.1, .12, 1.2, 5), wood, 0, .15, 0); l.rotation.z = Math.PI / 2; l.rotation.y = i; } for (let i = 0; i < 10; i++) add(new THREE.DodecahedronGeometry(.18), stone, Math.cos(i / 10 * 6.28) * .8, .1, Math.sin(i / 10 * 6.28) * .8); this.fires.push({ x: p.x, z: p.y, s: 1.4, c: 0xff7722, y: .3 }); break;
      case 'torch': add(new THREE.CylinderGeometry(.06, .08, 2.2, 5), wood, 0, 1.1, 0); add(new THREE.CylinderGeometry(.14, .08, .3, 6), dark, 0, 2.25, 0); this.fires.push({ x: p.x, z: p.y, s: .5, c: 0xff8833, y: 2.45 }); break;
      case 'brazier': add(new THREE.CylinderGeometry(.08, .12, 1, 6), M(0x3a3a3a, { m: .8, r: .4 }), 0, .5, 0); add(new THREE.CylinderGeometry(.45, .25, .35, 10), M(0x3a3a3a, { m: .8, r: .4 }), 0, 1.15, 0); this.fires.push({ x: p.x, z: p.y, s: .8, c: this.z.theme === 1 ? 0x55aaff : this.z.theme === 0 && this.z.type === 'dungeon' ? 0x88ff55 : 0xff7722, y: 1.35 }); break;
      case 'deco': { const k = 'ph_' + p.m, o = A.ok && propClone(k, 1); if (!o) break; g.add(o); const sc = propFit(k, p.h || 1); o.scale.setScalar(sc); o.position.y = -((A.propBox[k] && A.propBox[k].min.y) || 0) * sc; o.rotation.y = p.r || 0; break; }
      case 'urn': { if (p.keg) { const o = A.ok && propClone('ph_wine_barrel_01', 1); if (o) { o.scale.setScalar(propFit('ph_wine_barrel_01', 1)); g.add(o); } else add(new THREE.CylinderGeometry(.32, .32, .9, 12), wood, 0, .45, 0); { const f = add(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff7a28 }), .12, .98, 0); f.userData.fuse = 1; } break; } const k = ['ph_ceramic_vase_01', 'ph_ceramic_vase_03', 'ph_antique_ceramic_vase_01', 'ph_wooden_bucket_01', 'ph_jug_01'][(p.i * 7) % 5], o = A.ok && propClone(k, 1);
        if (o) { o.scale.setScalar(propFit(k, .7)); g.add(o); } else { add(new THREE.CylinderGeometry(.22, .3, .7, 10), M(0x8a5a3a), 0, .35, 0); add(new THREE.SphereGeometry(.28, 10, 8), M(0x8a5a3a), 0, .55, 0); } break; }
      case 'tent': { const t = add(new THREE.ConeGeometry(1.7, 2.4, 4), M(0x7a6448), 0, 1.2, 0); t.rotation.y = Math.PI / 4; add(new THREE.CylinderGeometry(.05, .05, 2.8, 4), wood, 0, 1.4, 0); break; }
      case 'wagon': add(new THREE.BoxGeometry(2.6, .7, 1.4), wood, 0, .9, 0); for (const [x, z] of [[-.9, .75], [.9, .75], [-.9, -.75], [.9, -.75]]) { const w = add(new THREE.CylinderGeometry(.45, .45, .1, 12), dark, x, .45, z); w.rotation.x = Math.PI / 2; } { const c = add(new THREE.CylinderGeometry(.75, .75, 2.4, 10, 1, true, 0, Math.PI), M(0xb0a080), 0, 1.25, 0); c.rotation.z = Math.PI / 2; c.material.side = THREE.DoubleSide; } break;
      case 'cave': { const r1 = add(new THREE.DodecahedronGeometry(1.6, 0), stone, 0, .6, 0); r1.scale.set(1.6, .8, 1.2); add(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), M(0x020101), 0, .05, .9); for (let i = 0; i < 4; i++) { const r = add(new THREE.DodecahedronGeometry(.5 + Math.random() * .4, 0), stone, Math.cos(i * 1.6) * 1.8, .3, Math.sin(i * 1.6) * 1.4 + .6); r.rotation.set(Math.random(), Math.random(), 0); } this.fires.push({ x: p.x, z: p.y + 1, s: .4, c: 0xffa040 }); break; }
      case 'stairs': { add(new THREE.CylinderGeometry(1.7, 1.9, .2, 20), stone, 0, .1, 0); add(new THREE.CylinderGeometry(1.35, 1.35, .22, 20), M(0x050302), 0, .12, 0); for (let i = 0; i < 5; i++) { const st = add(new THREE.BoxGeometry(1.3 - i * .18, .1, .32), stone, 0, .05 - i * .12, -.55 + i * .3); st.castShadow = false; } add(new THREE.TorusGeometry(1.5, .05, 6, 40), M(0xffaa40, { e: 0xff8020, ei: 2 }), 0, .25, 0).rotation.x = Math.PI / 2; this.fires.push({ x: p.x, z: p.y, s: .6, c: 0xff8a30 }); break; }
      case 'shrine': { add(new THREE.CylinderGeometry(1, 1.2, .35, 10), stone, 0, .17, 0); add(new THREE.CylinderGeometry(.22, .3, 1.6, 6), stone, 0, 1.1, 0); const c = { fury: 0xff5030, swift: 0x60e0ff, iron: 0xc0c8d0, blood: 0xc01040, maiden: 0xff1030 }[p.s] || 0xffffff; g.userData.orb = add(new THREE.OctahedronGeometry(.32, 0), M(c, { e: c, ei: 2.5 }), 0, 2.2, 0); break; }
      case 'crate': add(new THREE.BoxGeometry(.8, .8, .8), wood, 0, .4, 0); break;
      case 'note': { // v14 lore notu: taş kürsü üstünde parlayan parşömen
        add(new THREE.CylinderGeometry(.35, .45, .9, 6), stone, 0, .45, 0); const sc = add(new THREE.CylinderGeometry(.09, .09, .6, 8), new THREE.MeshStandardMaterial({ color: 0xe8d8a8, emissive: 0xffc860, emissiveIntensity: .6, roughness: .8 }), 0, 1.0, 0); sc.rotation.z = Math.PI / 2;
        const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffd080, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.setScalar(1.4); gl.position.y = 1.05; g.add(gl); break; }
      case 'pillar': add(new THREE.CylinderGeometry(.5, .6, 3 - Math.random() * 1.5, 8), stone, 0, 1.2, 0); add(new THREE.BoxGeometry(1.4, .3, 1.4), stone, 0, .15, 0); break;
      case 'grave': add(new THREE.BoxGeometry(.8, 1.1, .2), stone, 0, .55, 0); add(new THREE.BoxGeometry(.8, .12, 1.6), M(0x3a3028), 0, .06, .8); break;
      case 'statue': add(new THREE.BoxGeometry(1.2, .6, 1.2), stone, 0, .3, 0); add(new THREE.CapsuleGeometry(.35, 1.2, 4, 8), stone, 0, 1.5, 0); add(new THREE.SphereGeometry(.28, 8, 6), stone, 0, 2.5, 0); break;
      case 'bones': for (let i = 0; i < 4; i++) { const b = add(new THREE.CylinderGeometry(.04, .04, .6, 4), M(0xc8c0a8), (Math.random() - .5) * .8, .05, (Math.random() - .5) * .8); b.rotation.z = Math.PI / 2; b.rotation.y = Math.random() * 6; b.castShadow = false; } break;
      case 'skull': add(new THREE.SphereGeometry(.18, 8, 6), M(0xd0c8b0), 0, .15, 0).castShadow = false; break;
      case 'chest': { add(new THREE.BoxGeometry(1.1, .6, .7), M(0x5a3a1a), 0, .3, 0); const lid = add(new THREE.BoxGeometry(1.15, .25, .75), M(0x6a4a2a), 0, .72, 0); add(new THREE.BoxGeometry(1.16, .08, .76), M(0xb08a30, { m: .9, r: .3 }), 0, .45, 0); g.userData.lid = lid; if (p.ev) add(new THREE.BoxGeometry(1.2, .1, .8), M(0xff2200, { e: 0xff2200 }), 0, .02, 0); break; }
      case 'waypoint': { add(new THREE.CylinderGeometry(1.6, 1.8, .3, 16), stone, 0, .15, 0); const rune = add(new THREE.TorusGeometry(1.2, .06, 6, 32), M(0x3388ff, { e: 0x3388ff, ei: 2 }), 0, .32, 0); rune.rotation.x = Math.PI / 2; g.userData.spin = rune; for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(.3, 1.6, .3), stone, Math.cos(i * 1.57) * 1.5, .8, Math.sin(i * 1.57) * 1.5); this.fires.push({ x: p.x, z: p.y, s: .6, c: 0x3388ff, y: .5, magic: 1 }); break; }
      case 'chaosmachine': { add(new THREE.CylinderGeometry(1.1, 1.3, .5, 12), stone, 0, .25, 0); const pot = add(new THREE.SphereGeometry(.75, 16, 12, 0, 6.29, 0, 1.9), M(0x3a2a1a, { m: .8, r: .35 }), 0, 1.05, 0); pot.rotation.x = Math.PI;
        const core = add(new THREE.SphereGeometry(.42, 16, 12), M(0xff7a20, { e: 0xff5a10, ei: 3 }), 0, 1.25, 0); const ring = add(new THREE.TorusGeometry(1, .05, 6, 40), M(0xffaa40, { e: 0xff8020, ei: 2.5 }), 0, 1.4, 0); ring.rotation.x = 1.2; g.userData.spin = ring;
        for (let i = 0; i < 3; i++) { const t = add(new THREE.CylinderGeometry(.06, .08, 1.8, 6), M(0x6a5030, { m: .9, r: .3 }), Math.cos(i * 2.1) * .9, .9, Math.sin(i * 2.1) * .9); t.rotation.z = Math.cos(i * 2.1) * .2; }
        this.fires.push({ x: p.x, z: p.y, s: .5, c: 0xff6a20, y: 1.4, magic: 1 }); break; }
      case 'bcportal': { const r = add(new THREE.TorusGeometry(1.4, .18, 8, 32), M(0xffc040, { e: 0xff9010, ei: 3 }), 0, 1.6, 0); const d = add(new THREE.CircleGeometry(1.3, 24), new THREE.MeshBasicMaterial({ color: 0x601010, transparent: true, opacity: .65, side: THREE.DoubleSide }), 0, 1.6, 0); g.userData.spin2 = d; g.userData.spin = r; this.fires.push({ x: p.x, z: p.y, s: .6, c: 0xffa020, y: 1.6, magic: 1 }); break; }
      case 'bcstatue': { const gold = M(0xd8b040, { e: 0x604010, ei: .6, m: .9, r: .3 }); add(new THREE.CylinderGeometry(.9, 1.1, .5, 8), stone, 0, .25, 0); add(new THREE.CylinderGeometry(.28, .38, 1.6, 8), gold, 0, 1.3, 0); add(new THREE.SphereGeometry(.26, 12, 10), gold, 0, 2.3, 0); for (const sx of [-1, 1]) { const wg = add(new THREE.BoxGeometry(.9, .5, .06), gold, sx * .6, 1.9, -.1); wg.rotation.z = sx * .5; } this.fires.push({ x: p.x, z: p.y, s: .5, c: 0xffe080, y: 2.4, magic: 1 }); break; }
      case 'evportal': { const r = add(new THREE.TorusGeometry(1.4, .16, 8, 32), M(0xff2010, { e: 0xff1000, ei: 3 }), 0, 1.6, 0); const d = add(new THREE.CircleGeometry(1.3, 24), new THREE.MeshBasicMaterial({ color: 0x880808, transparent: true, opacity: .6, side: THREE.DoubleSide }), 0, 1.6, 0); g.userData.spin2 = d; g.userData.spin = r; this.fires.push({ x: p.x, z: p.y, s: .6, c: 0xff2010, y: 1.6, magic: 1 }); break; }
      case 'portal': case 'exitportal': { const r = add(new THREE.TorusGeometry(1.1, .12, 8, 32), M(p.k === 'portal' ? 0x3388ff : 0xff5522, { e: p.k === 'portal' ? 0x3388ff : 0xff5522, ei: 2 }), 0, 1.3, 0); const d = add(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: p.k === 'portal' ? 0x2266ff : 0xaa3311, transparent: true, opacity: .55, side: THREE.DoubleSide }), 0, 1.3, 0); g.userData.spin2 = d; this.fires.push({ x: p.x, z: p.y, s: .4, c: p.k === 'portal' ? 0x3388ff : 0xff5522, y: 1.3, magic: 1 }); break; }
      default:
        if (p.k.startsWith('npc_')) { const m = (A.ok && gltfNpc(p.k)) || npcModel(p.k); if (m.userData.gltf) m.rotation.y = Math.PI; g.add(m); this.npcs.push({ m, s: { mv: 0, atk: -1, t: Math.random() * 6, flash: 0 }, x: p.x, z: p.y, k: p.k, name: p.name, base: m.rotation.y, gT: 0 }); this.labels.push({ x: p.x, z: p.y, y: 2.6, text: p.name, color: '#ffd27a', npc: p.k, i: p.i }); }
    }
    this.root.add(g); this.props[p.i] = { g, p };
  }
  breakUrn(i) { this.urns = (this.urns || []).filter(u => u.i !== i); this.removeProp(i); }
  removeProp(i) { const o = this.props[i]; if (!o) return; this.root.remove(o.g); delete this.props[i]; }
  openChest(i) { const o = this.props[i]; if (o && !o.g.userData.lid) { o.p.open = 1; if (o.g.userData.kchest) o.g.userData.kchest.rotation.z = .15; return; } if (o && o.g.userData.lid) { o.g.userData.lid.rotation.x = -1.2; o.g.userData.lid.position.z = -.35; o.g.userData.lid.position.y = .9; o.p.open = 1; } }
  setQuality(q, renderer) {
    this.q = q; const sh = q > 0;
    if (renderer) { renderer.shadowMap.enabled = sh; renderer.shadowMap.type = THREE.PCFShadowMap; }
    this.sun.castShadow = sh; const ms = (matchMedia('(pointer: coarse)').matches ? [0, 1024, 2048, 2048] : [0, 1024, 2048, 4096])[q]; if (sh) { this.sun.shadow.mapSize.set(ms, ms); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; const c = this.sun.shadow.camera; c.left = c.bottom = -26; c.right = c.top = 26; c.near = 1; c.far = 90; c.updateProjectionMatrix(); this.sun.shadow.bias = -.0008; this.sun.shadow.normalBias = .04; }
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
        if (!walk(x + dx, y + dy)) continue; any = true;
        const px = cx + dx * .75, pz = cz + dy * .75;
        segs.push(new THREE.Matrix4().compose(S(px, 0, pz), Q(rot), S(.5, .65, .5))); segPos.push([px, pz]);
        const r = Math.random();
        if (r < .07) torches.push(new THREE.Matrix4().compose(S(cx + dx * .98, 1.4, cz + dy * .98), Q(rot), S(.7, .7, .7)));
        else if (r < .12) banners.push(new THREE.Matrix4().compose(S(cx + dx * 1.02, 0, cz + dy * 1.02), Q(rot), S(.5, .6, .5)));
      }
      if (!any) for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) if (walk(x + dx, y + dy) && !walk(x + dx, y) && !walk(x, y + dy)) { const px = cx + dx * .75, pz = cz + dy * .75; segs.push(new THREE.Matrix4().compose(S(px, 0, pz), Q(dx * dy > 0 ? 0 : Math.PI / 2), S(.5, .65, .5))); segPos.push([px, pz]); }
    }
    // mağara (buz, bataklık), cehennem ve ejder temalarında tuğla değil doğal kaya duvar (her zindan farklı görünsün)
    const ROCK = { 2: 0x6a3a30, 3: 0xa8c0d8, 4: 0x5a5a40, 5: 0x4a3a34 }, rocks = ['rock_09', 'rock_07', 'rock_face_01', 'namaqualand_boulder_02', 'rock_face_02'].map(n => A.props['phvl_' + n] ? 'phvl_' + n : A.props['phlo_' + n] ? 'phlo_' + n : 'ph_' + n).filter(k => A.props[k]); /* düşük poligonlu kopya: 500 parça duvar telefonda hafif kalsın */
    if (ROCK[z.theme] && rocks.length) { const sets = []; rocks.forEach(() => sets.push({ m: [], p: [] }));
      segs.forEach((m, i) => { const v = new THREE.Vector3().setFromMatrixPosition(m), k = (i * 7 + (this.seed & 7)) % rocks.length, h = 1.25 + Math.random() * .6, fs = propFit(rocks[k], h);
        sets[k].m.push(new THREE.Matrix4().compose(v, Q(Math.random() * 6.28), S(fs * (1 + Math.random() * .25), fs, fs * (1 + Math.random() * .25)))); sets[k].p.push([v.x, v.z]); });
      this.walls = []; sets.forEach((st, k) => { if (!st.m.length) return; const g = propInstances(rocks[k], st.m, { tint: ROCK[z.theme], rough: 1 }); if (!g) return; this.root.add(g); this.walls.push({ ims: g.children, pos: st.p, base: st.m, st: new Uint8Array(st.m.length), rock: 1 }); });
      segs.length = 0; }
    const wg = segs.length ? propInstances('wall', segs, { tint: null }) : null;
    if (wg) { const me = this.root, wset = PBR_WALL['d' + z.theme]; (this.texP ||= []).push(pbrSet(wset[(this.seed >>> 3) % wset.length]).then(t => { if (!t || this.root !== me) return; const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(...this.th.tint).multiplyScalar(.9) }); triplanar(m, t, .45); m.userData.tri = 1; const orig = wg.children.map(im => im.material); this.triRevert = () => wg.children.forEach((im, i) => im.material = orig[i]); if (!World.triFail) wg.children.forEach(im => im.material = m); })); }
    if (wg) { this.root.add(wg); this.walls = [{ ims: wg.children, pos: segPos, base: segs, st: new Uint8Array(segs.length) }]; }
    const cg = propInstances('column', cols.map(p => new THREE.Matrix4().compose(S(p[0], 0, p[1]), Q(0), S(.8, 1.9, .8))), { tint }); if (cg) this.root.add(cg);
    const tg = propInstances('torch_mounted', torches); if (tg) this.root.add(tg);
    torches.forEach(m => { const v = new THREE.Vector3().setFromMatrixPosition(m); this.fires.push({ x: v.x, z: v.z, s: .45, c: z.theme === 1 || z.theme === 3 ? 0x66aaff : z.theme === 0 || z.theme === 4 ? 0x99ff66 : 0xff7722, y: 2.0 }); });
    const bg = [3, 4, 5].includes(z.theme) ? null : propInstances(z.theme === 2 ? 'banner_triple_red' : 'banner_patternA_red', banners, { tint: 0xb0a8a0 }); if (bg) this.root.add(bg); /* mağarada sancak olmaz; diğerlerinde soluk (çizgi film kırmızı-beyaz değil) */
    this.ground.visible = !!this.pbr;
  }
  /** v18: açık dünya zeminini 6 bölge + merkez olarak gruplara böler; her bölge kendi Poly Haven doku çiftini (ana + yama) kullanır */
  regionGround(g, gm, W, H, me) {
    const RG = [['burned_ground_01', 'mud_cracked_dry_03'], ['dry_mud_field_001', 'mud_cracked_dry_03'], ['brown_mud_02', 'mud_forest'], ['forest_leaves_02', 'leaves_forest_ground'], ['mossy_cobblestone', 'grassy_cobblestone'], ['cracked_red_ground', 'dark_rock']];
    const cx = W / 2, cy = H / 2, N = RG.length, src = g.index.array, buckets = Array.from({ length: N + 1 }, () => []);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = x + .5 - cx, dy = y + .5 - cy, nz = Math.sin(x * .13 + y * .05) * .5 + Math.sin(y * .17 - x * .07) * .35 + Math.sin((x + y) * .41) * .15, r = Math.hypot(dx, dy) < 14 + nz * 4 ? 0 : 1 + Math.floor(((Math.atan2(dy, dx) + nz * .3 + 6.2832) % 6.2832) / (6.2832 / N)) % N, /* v19.1: bölge sınırı düz çizgi/merdiven değil, kıvrımlı */ o = (y * W + x) * 6; for (let k = 0; k < 6; k++) buckets[r].push(src[o + k]); }
    const idx = new Uint32Array(src.length); let off = 0; g.clearGroups();
    buckets.forEach((b, i) => { idx.set(b, off); g.addGroup(off, b.length, i); off += b.length; }); g.setIndex(new THREE.BufferAttribute(idx, 1));
    const mats = [gm]; this.ground.material = mats;
    RG.forEach(([a, b], i) => { const m = gm.clone(); mats.push(m); (this.texP ||= []).push(pbrSet(a).then(t => { if (!t || this.root !== me || !t.map) return; m.map = t.map; m.normalMap = t.normalMap; m.roughnessMap = t.roughnessMap; m.roughness = 1; m.normalScale.set(1, 1); m.color.setScalar(.34);
      for (const k of ['map', 'normalMap', 'roughnessMap']) { const tx = t[k]; if (tx) tx.repeat.set(2, 2); } m.needsUpdate = true; return pbrSet(b).then(t2 => { if (t2 && t2.map && this.root === me) splat(m, t2, .5, [.92, .97, 1.06]); }); })); });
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
    if (this.pbr) { const cs = ['cs_pottery_updraft_kiln', 'cs_dairy_lever_cheese_press', 'cs_laundry_wash_tub', 'cs_courtyard_post_dovecote', 'cs_pantry_rotary_quern', 'cs_spinning_great_wheel', 'cs_apiary_straw_skep', 'cs_bakery_kneading_trough', 'ph_stone_fire_pit', 'ph_wooden_stool_01', 'ph_Lantern_01'];
      const H2 = { cs_pottery_updraft_kiln: 2.2, cs_courtyard_post_dovecote: 3.2, cs_spinning_great_wheel: 1.6, cs_dairy_lever_cheese_press: 1.8, ph_Lantern_01: .5 }, rad = (Math.min(W, H) >> 1) * TILE * .85;
      cs.forEach((k, i) => { const o = propClone(k, 1); if (!o) return; const a = i / cs.length * 6.28 + .4, sc = propFit(k, H2[k] || 1.1); o.scale.setScalar(sc); o.position.set(c + Math.cos(a) * rad, -A.propBox[k].min.y * sc, c + Math.sin(a) * rad); o.rotation.y = -a + Math.PI / 2; o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); this.root.add(o); }); }
    for (const [k, dx, dz] of deco) { const o = propClone(k, .5); if (o) { o.position.set(c + dx, k === 'candle_triple' || k === 'coin_stack_large' ? 1 : 0, c + dz); o.rotation.y = Math.random() * 6.28; this.root.add(o); } }
  }
  /** Poly Haven modellerini tohuma göre seçilmiş türlerle örnekli (instanced) dağıtır. kinds: bu bölgede kullanılacak tür sayısı */
  // çimen öbekleri (Grim Dawn yer detayı): çapraz iki yarı saydam düzlem, tek çizim çağrısı
  grass(tiles, W, H, seed, cols, every) {
    const tex = canvasTex(128, (g, s) => { g.clearRect(0, 0, s, s); for (let i = 0; i < 46; i++) { const x = 8 + Math.random() * (s - 16), h = s * (.35 + Math.random() * .6), b = (Math.random() - .5) * 26; g.strokeStyle = cols[(Math.random() * cols.length) | 0]; g.lineWidth = 1.5 + Math.random() * 2; g.beginPath(); g.moveTo(x, s); g.quadraticCurveTo(x + b * .3, s - h * .6, x + b, s - h); g.stroke(); } });
    tex.repeat.set(1, 1); tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    const q1 = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), q2 = q1.clone().rotateY(Math.PI / 2), geo = mergeGeometries([q1, q2]);
    const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: .45, side: THREE.DoubleSide, roughness: 1, color: 0xd8d0c0 });
    const pts = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (tiles[y * W + x] === 1 && ((x * 2654435761 ^ y * 40503 ^ seed) >>> 0) % every === 0) for (let k = 0; k < 3; k++) pts.push([x * TILE + Math.random() * TILE - TILE / 2, y * TILE + Math.random() * TILE - TILE / 2]);
    if (!pts.length) return; const n = Math.min(pts.length, 6000), im = new THREE.InstancedMesh(geo, mat, n), d = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const [x, z] = pts[i]; d.position.set(x, 0, z); d.rotation.y = Math.random() * 3.14; const sc = .5 + Math.random() * .55; d.scale.set(sc * 1.3, sc, sc * 1.3); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
    im.receiveShadow = true; im.computeBoundingSphere(); this.root.add(im);
  }
  phScatter(list, all, kinds, [h0, h1], jitter = 0, shadow = true) {
    if (!list.length) return; const avail = all.filter(k => A.props[k]); if (!avail.length) return;
    const sel = []; for (let i = 0; i < Math.min(kinds, avail.length); i++) sel.push(avail[(this.seed + i * 7) % avail.length]);
    const buckets = sel.map(() => []), up = new THREE.Vector3(0, 1, 0);
    list.forEach(p => { const k = (Math.random() * sel.length) | 0, h = h0 + Math.random() * (h1 - h0), sc = propFit(sel[k], h);
      buckets[k].push(new THREE.Matrix4().compose(new THREE.Vector3(p[0] + (Math.random() - .5) * jitter, -A.propBox[sel[k]].min.y * sc, p[1] + (Math.random() - .5) * jitter), new THREE.Quaternion().setFromAxisAngle(up, Math.random() * 6.28), new THREE.Vector3(sc * (.85 + Math.random() * .3), sc, sc * (.85 + Math.random() * .3)))); });
    sel.forEach((k, i) => { const g = propInstances(k, buckets[i], { shadow, chunk: 20 }); if (g) this.root.add(g); });
  }
  kitProp(p, g) {
    const put = (k, s = .5, y = 0, sy) => { const o = propClone(k, s); if (!o) return null; if (sy) o.scale.y = sy; o.position.y = y; g.add(o); return o; };
    const t = this.z.type, rnd = a => a[(Math.random() * a.length) | 0];
    switch (p.k) {
      case 'pillar': return !!put(t === 'dungeon' ? rnd(['pillar', 'pillar_decorated']) : 'hb_pillar', t === 'dungeon' ? .5 : .55, 0, t === 'dungeon' ? .65 : 0);
      case 'statue': return !!put('hb_shrine_candles', .6);
      case 'grave': return !!put(rnd(['hb_grave_A', 'hb_grave_B', 'hb_gravestone']), .65);
      case 'brazier': if (!put(t === 'dungeon' ? 'column' : 'hb_lantern_standing', t === 'dungeon' ? .9 : 1.6)) return false; if (t === 'dungeon') put('torch_lit', 1.1, 1.3);
        this.fires.push({ x: p.x, z: p.y, s: .7, c: (this.z.theme === 1 || this.z.theme === 3) && t === 'dungeon' ? 0x55aaff : (this.z.theme === 0 || this.z.theme === 4) && t === 'dungeon' ? 0x88ff55 : 0xff7722, y: t === 'dungeon' ? 1.95 : 1.25 }); return true;
      case 'torch': if (!put('hb_post_lantern', .9)) return false; this.fires.push({ x: p.x, z: p.y, s: .45, c: 0xff8833, y: 1.9 }); return true;
      case 'crate': { if (this.pbr && Math.random() < .55) { const k = rnd(t === 'dungeon' ? ['ph_wooden_crate_01', 'ph_wooden_crate_02', 'ph_ceramic_vase_01', 'ph_ceramic_vase_03', 'ph_antique_ceramic_vase_01', 'ph_brass_pot_01', 'ph_planter_pot_clay'] : ['ph_wooden_crate_01', 'ph_wooden_crate_02', 'ph_wooden_bucket_01', 'ph_wicker_basket_01', 'ph_jug_01']); const o = propClone(k, 1); if (o) { o.scale.setScalar(propFit(k, /crate/.test(k) ? .75 : .6)); o.rotation.y = Math.random() * 6.28; g.add(o); return true; } }
        return !!put(rnd(['crates_stacked', 'box_stacked', 'barrel_large', 'keg', 'barrel_small']), .5); }
      case 'bones': return !!put(rnd(['hb_ribcage', 'hb_bone_A']), .7);
      case 'skull': return !!put('hb_skull', .7);
      case 'chest': { const o = put(p.ev ? 'chest_gold' : 'chest', .6); if (!o) return false; g.userData.lid = null; g.userData.kchest = o; return true; }
    }
    return false;
  }
  // duvar kesme (Grim Dawn gibi): sadece kamerayla oyuncu arasında kalan duvarlar yumuşakça alçalır, diğerleri hiç kıpırdamaz
  // duvar kesme (Grim Dawn gibi): sadece kamerayla oyuncu arasında kalan duvarlar yumuşakça alçalır
  update(dt, px, pz, fx) {
    this.t += dt; const t = this.t;
    CUT.value.set(px, 0, pz);
    { const st = 52 / (this.sun.shadow.mapSize.x || 2048) * 2, sx = Math.round(px / st) * st, sz = Math.round(pz / st) * st; this.sun.position.set(sx - 18, 40, sz + 22); this.sun.target.position.set(sx, 0, sz); } // v18.7: gölge kamerası doku pikseline hizalı → hareket ederken gölge kenarı titremez
    this.torch.position.set(px, 3.2, pz); this.torch.intensity = (this.ztype === 'wilds' ? 15 : 24) + Math.sin(t * 9) * 1.6 + Math.sin(t * 23) * 1.2;
    if (this.lava || this.fogLayer) LAVA_T.value = t;
    // en yakın ateşlere ışık ata
    if (!this._fT || t - this._fT > .5) { this._fT = t; this.near = this.fires.map(f => [f, (f.x - px) ** 2 + (f.z - pz) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, this.nFire).map(a => a[0]); }
    (this.near || []).forEach((f, i) => { const l = this.fireLights[i]; l.color.setHex(f.c); l.position.set(f.x, f.y + .6, f.z); l.intensity = (f.magic ? 12 : 18) * f.s * (.85 + Math.sin(t * 11 + i) * .1 + Math.sin(t * 27 + i * 2) * .06); });
    for (let i = (this.near ? this.near.length : 0); i < this.fireLights.length; i++) this.fireLights[i].intensity = 0;
    // alevler
    for (const f of this.fires) {
      const d2 = (f.x - px) ** 2 + (f.z - pz) ** 2; if (d2 > 900) continue;
      if (f.magic) { if (Math.random() < .3) fx.emit(f.x + (Math.random() - .5) * 2, f.y, f.z + (Math.random() - .5) * 2, { n: 1, c: f.c, sp: .1, up: 1.2, life: 1.2, s: .25, drag: .5 }); continue; }
      fx.emit(f.x, f.y, f.z, { n: Math.ceil(f.s * 2), c: Math.random() < .5 ? 0xff6611 : 0xffaa33, sp: .25 * f.s, up: 1.6 * f.s, life: .55, s: .55 * f.s, drag: 1, spread: .25 * f.s });
      if (Math.random() < .08) fx.emit(f.x, f.y + .4, f.z, { n: 1, c: 0xffcc66, sp: .5, up: 3, life: 1.5, s: .1, drag: .3, shrink: 0 });
      if (Math.random() < .05) fx.emit(f.x, f.y + 1, f.z, { n: 1, c: 0x222222, sp: .2, up: 1.2, life: 2.5, s: 1.3 * f.s, drag: .4, a: .25 });
    }
    if (this.ashOn && Math.random() < .9) fx.emit(px + (Math.random() - .5) * 40, 10, pz + (Math.random() - .5) * 30, { n: 1, c: Math.random() < .25 ? 0xff5511 : 0x777068, vy: -1.2, vx: .6, sp: .3, up: 0, life: 7, s: .12, drag: 0, shrink: 0, a: .8 });
    // hava durumu: ovalarda ara sıra fırtına (yağmur + şimşek), zindanlarda toz zerreleri ve yer sisi
    if (this.ztype !== 'wilds') updateAtmo(this, dt, px, pz, fx, this._W, this._H);
    if (this.ztype === 'wilds') { this.rainT -= dt; if (this.rainT <= 0) { this.raining = !this.raining; this.rainT = this.raining ? 70 + Math.random() * 70 : 150 + Math.random() * 150; this.onWeather && this.onWeather(this.raining); }
      this.rain += ((this.raining ? 1 : 0) - this.rain) * Math.min(1, dt * .25);
      if (this.rain > .02) { const n = Math.round(this.rain * 7); for (let i = 0; i < n; i++) fx.emit(px + (Math.random() - .5) * 34, 12, pz + (Math.random() - .5) * 26, { n: 1, f: 3, c: 0xa8b8c8, vy: -26, vx: -3, sp: 0, up: 0, life: .5, s: .07, drag: 0, shrink: 0, a: .55 });
        if (Math.random() < this.rain * .3) fx.emit(px + (Math.random() - .5) * 24, .05, pz + (Math.random() - .5) * 18, { n: 2, f: 3, c: 0xc0d0e0, sp: 1.2, up: 1.2, life: .2, s: .05, grav: -10 });
        this.flash = Math.max(0, (this.flash || 0) - dt * 3); if (Math.random() < dt * .09 * this.rain) { this.flash = 1; this.onThunder && this.onThunder(); } }
      if (this.scene.fog) this.scene.fog.density = this.fogBase * (1 + this.rain * .7);
      updateAtmo(this, dt, px, pz, fx, this._W, this._H);
      this.sun.intensity = this.sunBase * (1 - this.rain * .45) + (this.flash || 0) * this.sunBase * 2.5; this.hemi.intensity = this.hemiBase * (1 - this.rain * .3) + (this.flash || 0) * 1.5; }
    else if (this.ztype === 'dungeon' && Math.random() < dt * 6) { fx.emit(px + (Math.random() - .5) * 18, .5 + Math.random() * 2.5, pz + (Math.random() - .5) * 14, { n: 1, c: 0xd8c8a8, sp: .08, up: .1, vy: .02, life: 6, s: .05, drag: 0, a: .35 });
      if (Math.random() < .25) fx.emit(px + (Math.random() - .5) * 26, .25, pz + (Math.random() - .5) * 20, { n: 1, f: 2, blend: 'alpha', c: 0x9a948c, sp: .15, up: 0, life: 9, s: 2.2, grow: .6, drag: 0, a: .09 }); }
    for (const o of Object.values(this.props)) { if (o.g.userData.spin) o.g.userData.spin.rotation.z = t; if (o.g.userData.spin2) { o.g.userData.spin2.rotation.z = t * 2; o.g.userData.spin2.material.opacity = .45 + Math.sin(t * 3) * .15; } }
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
    this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()); });
    this.root = null; this.walls = null; this.fires = []; this.fireLights = []; this.labels = []; this.npcs = []; this.lava = null;
  }
}
