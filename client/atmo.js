// v18.7 atmosfer (D4 "eski ustalar + karanlığa dönüş"): bölgesel hava, ıslak zemin, su birikintileri, gökyüzü yansıtan gölcükler, ışık huzmeleri.
// Telefon maliyeti düşük: tek çizimlik örneklenmiş birikintiler, gölcükler ve huzmeler; ekstra render geçişi yok. Kalite 0'da huzme/gölcük kapalı.
import * as THREE from 'three';
import { TILE } from '../shared/data.js';
import { YZ, halka, islak } from './yuzey29.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';

// v19 ortam ışığı (Poly Haven HDRI, CC0): PBR yüzeyler gerçek gök/ateş ışığını yansıtır. Bölge türüne göre bir tane yüklenir, öncekisi bırakılır.
const HDRI = { town: 'kloppenheim_02', wilds: 'overcast_soil_puresky', d0: 'fireplace', d1: 'dikhololo_night', d2: 'the_sky_is_on_fire', d3: 'snowy_park_01', d4: 'mud_road_puresky', d5: 'the_sky_is_on_fire' };
let ENVZ = null, ENVK = '';
export function zoneEnv(scene, z, renderer, q) {
  if (!renderer || q < 1) { scene.environment = null; return; }
  const k = HDRI[z.type === 'dungeon' ? 'd' + (z.theme || 0) : z.type] || HDRI.wilds; if (k === ENVK && ENVZ) { scene.environment = ENVZ.texture; return; }
  new HDRLoader().load(`assets/hdri/${k}.hdr`, t => { const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromEquirectangular(t), e = rt.texture; pm.dispose(); t.dispose(); ENVZ?.dispose(); ENVZ = rt; /* hedefin dokusunu değil HEDEFİ bırak: texture.dispose() burada işlemsizdir */ ENVK = k; scene.environment = e; scene.environmentIntensity = z.type === 'dungeon' ? .22 : .32; }, undefined, () => { scene.environment = null; });
}

// bölge sırası world.regionGround ile aynı (merkez=0, sonra açıya göre 1..6)
// 1 Yanık Değirmen: kül, 2 Kemik Tarlası: toz fırtınası, 3 Leş Çukuru: bataklık sisi + gölcük, 4 Kurt Sırtı: kar, 5 Kırık Kale: sık yağmur, 6 Kül Tapınağı: yükselen kor
const REG_W = [null, 'ash', 'dust', 'swamp', 'snow', 'rain', 'ember'];
const REG_FOG = [null, 0x2a2420, 0x4a3c28, 0x1e2a1a, 0x8a96a4, 0x2a3038, 0x3a1410];
export function regionAt(x, z, W, H) { const tx = Math.floor(x / TILE), ty = Math.floor(z / TILE), dx = tx + .5 - W / 2, dy = ty + .5 - H / 2, nz = Math.sin(tx * .13 + ty * .05) * .5 + Math.sin(ty * .17 - tx * .07) * .35 + Math.sin((tx + ty) * .41) * .15; return Math.hypot(dx, dy) < 14 + nz * 4 ? 0 : 1 + Math.floor(((Math.atan2(dy, dx) + nz * .3 + 6.2832) % 6.2832) / (6.2832 / 6)) % 6; } // world.regionGround ile aynı kıvrımlı sınır

let ENV = null; // gökyüzü ortam haritası: gölcük ve birikintiler gerçek yansıma geçişi olmadan göğü yansıtır
export function skyEnv(renderer) { if (ENV || !renderer) return ENV; const sc = new THREE.Scene(), g = new THREE.SphereGeometry(10, 24, 12);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 v; void main(){ float h=v.y; vec3 c=mix(vec3(.05,.045,.05),mix(vec3(.32,.26,.22),vec3(.12,.16,.24),smoothstep(0.,.6,h)),smoothstep(-.2,.15,h)); gl_FragColor=vec4(c,1.); }' });
  sc.add(new THREE.Mesh(g, m)); const pm = new THREE.PMREMGenerator(renderer); ENV = pm.fromScene(sc, .02).texture; pm.dispose(); return ENV; }

let SOFT = null; function softTex() { if (SOFT) return SOFT; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 4, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.55, '#ddd'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); SOFT = new THREE.CanvasTexture(c); return SOFT; }
let RIP = null; function rippleTex() { if (RIP) return RIP; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const a = Math.sin(x / 128 * 6.283 * 3) * .5 + Math.sin((x + y) / 128 * 6.283 * 5) * .3 + Math.sin(y / 128 * 6.283 * 4) * .4, b = Math.cos(y / 128 * 6.283 * 3) * .5 + Math.cos((x - y) / 128 * 6.283 * 4) * .3, o = (y * 128 + x) * 4;
    d.data[o] = 128 + a * 40; d.data[o + 1] = 128 + b * 40; d.data[o + 2] = 255; d.data[o + 3] = 255; }
  g.putImageData(d, 0, 0); RIP = new THREE.CanvasTexture(c); RIP.wrapS = RIP.wrapT = THREE.RepeatWrapping; return RIP; }

function shaftMat() { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(0xffd9a0) }, uA: { value: .07 } },
  vertexShader: 'varying vec2 vU; varying float vF; void main(){ vU=uv; vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.); vec3 n=normalize((modelViewMatrix*instanceMatrix*vec4(normal,0.)).xyz); vF=smoothstep(.12,.6,abs(dot(n,normalize(m.xyz)))); gl_Position=projectionMatrix*m; }',
  fragmentShader: 'uniform float uT; uniform vec3 uC; uniform float uA; varying vec2 vU; varying float vF; void main(){ float e=vF*smoothstep(0.,.35,vU.x)*smoothstep(1.,.65,vU.x); float v=smoothstep(0.,.25,vU.y)*smoothstep(1.,.45,vU.y); float f=.75+.25*sin(uT*.7+vU.x*6.); gl_FragColor=vec4(uC,e*v*uA*f); }' }); }

export function buildAtmo(W, z, tiles, Wd, Hd, root, q, renderer, walk) {
  const A = W.atmo = { reg: -1, wet: 0, puddles: null, ponds: [], shafts: null, wx: null, fogC: new THREE.Color(), t: 0 };
  const env = skyEnv(renderer), floor = []; for (let y = 2; y < Hd - 2; y++) for (let x = 2; x < Wd - 2; x++) if (walk(tiles[y * Wd + x])) floor.push([x * TILE + 1, y * TILE + 1]);
  if (!floor.length) return A;
  const rnd = (() => { let s = (Wd * 7349 + Hd * 13) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })(); // her bölgede aynı yerler (oyuncular aynı şeyi görür)
  const bog = z.type === 'dungeon' && z.theme === 4; if (z.type === 'wilds' || bog) {
    // su birikintileri: yağmurda belirir; bataklıkta hep var
    const n = Math.min(bog ? 110 : 70, floor.length), geo = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
    const pm = new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: .04, metalness: .85, envMap: env, envMapIntensity: 2.2, alphaMap: softTex(), transparent: true, opacity: bog ? .62 : 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, normalMap: rippleTex(), normalScale: new THREE.Vector2(.25, .25) });
    const im = new THREE.InstancedMesh(geo, pm, n), d = new THREE.Object3D(), swamp = []; im.renderOrder = 1; im.receiveShadow = false;
    for (let i = 0; i < n; i++) { const [x, zz] = floor[(rnd() * floor.length) | 0], r = .6 + rnd() * 1.6; d.position.set(x + rnd() - .5, .025, zz + rnd() - .5); d.scale.set(r, 1, r * (.5 + rnd() * .5)); d.rotation.set(0, rnd() * 6.28, 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); if (regionAt(x, zz, Wd, Hd) === 3) swamp.push(i); }
    root.add(im); A.puddles = im; A.puddleMat = pm; halka(pm);
    // Leş Çukuru gölcükleri: gökyüzünü yansıtan sığ su (dalgacıklı)
    if (q >= 1 && !bog) { const wm = new THREE.MeshStandardMaterial({ color: 0x2a3a30, roughness: .03, metalness: .7, envMap: env, envMapIntensity: 2.4, alphaMap: softTex(), transparent: true, opacity: .9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, normalMap: rippleTex(), normalScale: new THREE.Vector2(.35, .35) });
      const sw = floor.filter(([x, zz]) => regionAt(x, zz, Wd, Hd) === 3); for (let i = 0; i < 5 && sw.length; i++) { const [x, zz] = sw[(rnd() * sw.length) | 0], r = 2.2 + rnd() * 2.2;
        const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28).rotateX(-Math.PI / 2), wm); m.position.set(x, .03, zz); m.scale.z = .6 + rnd() * .4; m.renderOrder = 1; root.add(m); A.ponds.push(m); }
      A.pondMat = wm; halka(wm); } }
  if (z.type === 'dungeon' && q >= 1) { // ışık huzmeleri: tavan çatlaklarından süzülen ışık (D4 zindan girişleri)
    const n = Math.min(q >= 3 ? 10 : 6, floor.length), geo = new THREE.PlaneGeometry(2.2, 9).translate(0, 4.5, 0), geo2 = geo.clone().rotateY(Math.PI / 2), merged = mergeGeometries([geo, geo2]); const mat = shaftMat(), im = new THREE.InstancedMesh(merged, mat, n), d = new THREE.Object3D(); im.frustumCulled = false; im.renderOrder = 3;
    for (let i = 0; i < n; i++) { const [x, zz] = floor[(rnd() * floor.length) | 0]; d.position.set(x, 0, zz); d.rotation.set(.18 * (rnd() - .5), rnd() * 3.14, .22); d.scale.set(.8 + rnd() * .6, 1, .8 + rnd() * .6); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
    root.add(im); A.shafts = im; A.shaftMat = mat; if (z.theme === 2) mat.uniforms.uC.value.set(0xff7040); else if (z.theme === 3) mat.uniforms.uC.value.set(0xa8d0ff); }
  return A;
}

// ıslak zemin: yağmurda pürüzlülük düşer ve renk koyulaşır (malzemeler bir kez kaydedilir)
/** V30 zindan ıslaklığı: mahzen sızar, kemik çukuru rutubetli, bataklık ıslak; kül ve lav katı kuru */
const ZIS = { 0: .42, 1: .26, 3: .36, 4: .5 };
function wetMats(W, k) { const ms = [].concat(W.ground ? W.ground.material : [], W.sinir || []); for (const m of ms) { if (!m || !m.isMeshStandardMaterial) continue; if (!m.userData.isl) { islak(m, .12); m.needsUpdate = true; } m.userData.wb ||= { r: m.roughness, c: m.color.clone() }; const b = m.userData.wb; m.roughness = b.r * (1 - k * .6); m.color.copy(b.c).multiplyScalar(1 - k * .28); } }

export function updateAtmo(W, dt, px, pz, fx, Wd, Hd) {
  const A = W.atmo; if (!A) return; A.t += dt; YZ.uYt.value = A.t; YZ.uYa.value = W.ztype === 'wilds' ? W.rain || 0 : 0; const zl = W.ztype === 'dungeon' ? ZIS[W.theme ?? W.zone?.theme] || 0 : 0; YZ.uWet.value = W.ztype === 'wilds' ? A.wet : zl; if (W.ztype === 'dungeon' && !A.zis) { A.zis = 1; wetMats(W, zl); }
  if (A.shaftMat) A.shaftMat.uniforms.uT.value = A.t;
  if (A.pondMat && A.pondMat.normalMap) A.pondMat.normalMap.offset.set(A.t * .02, A.t * .013);
  if (W.ztype !== 'wilds') return;
  const r = regionAt(px, pz, Wd, Hd), kind = REG_W[r];
  // bölge havası: yağmur dışında bölgenin kendi parçacığı (oyuncu çevresinde, az sayıda)
  if (kind && fx && Math.random() < dt * 22) { const x = px + (Math.random() - .5) * 30, z = pz + (Math.random() - .5) * 22;
    if (kind === 'snow') fx.emit(x, 9, z, { n: 1, f: 2, c: 0xf0f4ff, sp: .4, up: -1.2, life: 5, s: .09, grav: -.6 });
    else if (kind === 'dust') fx.emit(x, .4 + Math.random(), z, { n: 1, f: 1, c: 0xa08a60, sp: 3.5, up: .3, life: 2.5, s: .35, grav: 0 });
    else if (kind === 'ember') fx.emit(x, .2, z, { n: 1, f: 3, c: 0xff6020, sp: .3, up: 1.6, life: 3, s: .07, grav: .3 });
    else if (kind === 'swamp') fx.emit(x, .3, z, { n: 1, f: 1, c: 0x6a8a5a, sp: .2, up: .15, life: 4, s: .7, grav: 0 }); }
  // bölge sisi rengi ve yoğunluğu yumuşak geçişle
  if (W.scene.fog && REG_FOG[r] != null) { A.fogC.set(REG_FOG[r]); W.scene.fog.color.lerp(A.fogC, Math.min(1, dt * .4)); W.scene.fog.density = (W.fogBase || .02) * (1 + (W.rain || 0) * .7) * (kind === 'swamp' ? 1.5 : kind === 'dust' ? 1.25 : kind === 'snow' ? 1.2 : 1); }
  // Kırık Kale: yağmur daha sık
  if (kind === 'rain' && !W.raining && W.rainT > 40) W.rainT = 40;
  const wet = Math.max(W.rain || 0, kind === 'swamp' ? .45 : 0); if (!A.wet0) A.wet += (wet - A.wet) * Math.min(1, dt * .3); wetMats(W, A.wet);
  if (A.puddleMat) A.puddleMat.opacity = Math.min(.7, A.wet * 1.1);
}
