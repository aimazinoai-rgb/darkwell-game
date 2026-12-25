// v29 Zemin hafızası: büyü ve dövüş zemini, otu, kayayı ve duvar dibini gerçekten değiştirir (çıkartma değil; zeminin kendi rengi, pürüzü ve ışıması).
//   Oyuncunun çevresinde kayan 64 birimlik iz haritası (tek 1024x512 doku; adresler başa sarar, girilen yeni şerit temizlenir).
//   sol yarı: kömür, kor, kırağı, kan · sağ yarı: zehir, çatlak, su, ayak izi. Zamanla kendiliğinden solar: kor soğur → kömür kalır, kırağı erir → ıslak kalır.
import * as THREE from 'three';
const S = 64, N = 512, HC = 4, OM = [1 / 50, 1 / 4, 1 / 14, 1 / 70, 1 / 18, 1 / 60, 1 / 26, 1 / 24]; // kanal ömrü (1/sn)
export const IZ = { uIz: { value: null }, uIzC: { value: new THREE.Vector4(0, 0, 0, 0) }, uIzD: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0)) } };
/** şok dalgası: ön cephe geçerken otlar dışa yatar, sonra doğrulur */
const DL = []; let dn = 0; export function itme(x, z, r, d = .5) { DL[dn] = { x, z, r: r * 1.5, d: Math.max(.35, d) * 1.3, t: 0 }; dn = (dn + 1) % 3; }
/** tür → [kömür, kor, kırağı, kan, zehir, çatlak, su, ayak] */
const TUR = { kor: [.75, 1, 0, 0, 0, 0, 0, 0], is: [.6, .3, 0, 0, 0, 0, 0, 0], buz: [0, 0, .9, 0, 0, 0, .7, 0], kan: [0, 0, 0, .8, 0, 0, 0, 0], zehir: [0, 0, 0, 0, .85, 0, .25, 0], toprak: [0, 0, 0, 0, 0, .9, 0, 0], su: [0, 0, 0, 0, 0, 0, .9, 0], ayak: [0, 0, 0, 0, 0, 0, 0, 1] };
export const ELIZ = { fire: 'kor', cold: 'buz', lightning: 'is', poison: 'zehir', blood: 'kan', earth: 'toprak' };
/** efekt renginden iz türü (beceriler rengini zaten taşıyor); nötr renk iz bırakmaz */
const Q = new THREE.Color(), HS = {}; export function renkIz(c) { Q.set(c).getHSL(HS); if (HS.s < .25) return null; const h = HS.h; return h < .12 || h > .97 ? 'kor' : h > .18 && h < .42 ? 'zehir' : h > .46 && h < .62 ? 'buz' : null; }
const MAX = 96, kuyruk = [], top = new Float64Array(8);
let R = null, sil = null, dam = null, cam = null, orta = null, sonra = 0, T = 0, temizle = true;
export function damga(tur, x, z, r, k = 1, a = 0, en = 1) { if (tur && kuyruk.length < MAX * 2 && r > 0 && isFinite(x + z + r)) kuyruk.push([TUR[tur], x, z, Math.min(r, 14), k, a, en]); }
export function izSifirla() { temizle = true; kuyruk.length = 0; orta = null; }
function kur(vn) {
  R = new THREE.WebGLRenderTarget(N * 2, N, { depthBuffer: false, generateMipmaps: false }); R.texture.colorSpace = THREE.NoColorSpace; IZ.uIz.value = R.texture; cam = new THREE.Camera();
  const kare = new THREE.PlaneGeometry(2, 2), V = 'gl_Position = vec4(';
  sil = new THREE.Mesh(kare, new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.ReverseSubtractEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { a: { value: new THREE.Vector4() }, b: { value: new THREE.Vector4() } },
    vertexShader: `varying float v; void main(){ v = position.x; ${V}position.xy, 0., 1.); }`, fragmentShader: 'varying float v; uniform vec4 a, b; void main(){ gl_FragColor = v < 0. ? a : b; }' })); sil.frustumCulled = false;
  const g = new THREE.InstancedBufferGeometry(); g.index = kare.index; g.setAttribute('position', kare.attributes.position); for (const [n, s] of [['p', 4], ['q', 4], ['w', 4]]) g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4 * s), s).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0;
  // p: haritada merkez (0-1), yarıçap, katman · q: açı, en/boy, tohum, güç
  dam = new THREE.Mesh(g, new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { vn: { value: vn } },
    vertexShader: `attribute vec4 p, q, w; varying vec2 u, l; varying vec4 c; varying vec2 sd; void main(){ u = position.xy; vec2 o = vec2(u.x * q.y, u.y); float s = sin(q.x), k = cos(q.x); l = p.xy + vec2(o.x * k - o.y * s, o.x * s + o.y * k) * p.z; c = w * q.w; sd = vec2(q.z, p.z * 9.); ${V}(l.x + p.w) - 1., l.y * 2. - 1., 0., 1.); }`,
    fragmentShader: `varying vec2 u, l; varying vec4 c; varying vec2 sd; uniform sampler2D vn; void main(){ if (min(l.x, l.y) < 0. || max(l.x, l.y) > 1.) discard; vec4 n = texture2D(vn, u * sd.y * .12 + sd.x); float a = atan(u.y, u.x), d = length(u) + (n.r - .5) * .55 + (n.g - .5) * .3 + .06 * sin(a * 7. + sd.x * 40.); gl_FragColor = c * smoothstep(1., .25, d) * step(length(u), 1.); }` })); dam.frustumCulled = false;
}
const mod = v => v - Math.floor(v);
function yaz() { const g = dam.geometry, [P, W, C] = ['p', 'q', 'w'].map(k => g.attributes[k]); let n = 0;
  for (const [t, x, z, r, k, a, en] of kuyruk.splice(0, MAX)) { if (Math.abs(x - orta[0]) > S / 2 || Math.abs(z - orta[1]) > S / 2) continue; const u = mod(x / S), v = mod(z / S), rr = r / S, sd = Math.random(); for (const L of [0, 1]) { const c = t.slice(L * 4, L * 4 + 4); if (!c.some(Boolean)) continue;
      for (const ox of u < rr ? [0, 1] : u > 1 - rr ? [0, -1] : [0]) for (const oz of v < rr ? [0, 1] : v > 1 - rr ? [0, -1] : [0]) { if (n >= MAX * 4) break; P.setXYZW(n, u + ox, v + oz, rr, L); W.setXYZW(n, a, en, sd, k); C.setXYZW(n, ...c); n++; } } }
  P.needsUpdate = W.needsUpdate = C.needsUpdate = true; g.instanceCount = n; return n; }
/** her karede: oyuncu konumu; iz yoksa bedeli sıfır */
export function izGuncelle(renderer, vn, dt, x, z) {
  T += dt; for (let i = 0; i < 3; i++) { const w = DL[i], u = IZ.uIzD.value[i]; if (!w || (w.t += dt) > w.d) { u.w = 0; continue; } const k = w.t / w.d; u.set(w.x, w.z, w.r * (1 - (1 - k) * (1 - k)), .55 * (1 - k)); }
  if (!R) kur(vn); const hx = Math.round(x / HC) * HC, hz = Math.round(z / HC) * HC, eski = renderer.getRenderTarget(), ac = renderer.autoClear; let is = temizle || kuyruk.length || (orta && (orta[0] !== hx || orta[1] !== hz)); sonra += dt; if (T < IZ.son && sonra > .12) is = 1; IZ.uIzC.value.set(hx, hz, T % 1000, T < IZ.son ? 1 : 0); if (!is) return;
  const sc = renderer.getClearColor(Q).getHex(), sa = renderer.getClearAlpha(); renderer.setClearColor(0, 0); renderer.autoClear = false; renderer.setRenderTarget(R);
  if (temizle || !orta || Math.abs(orta[0] - hx) >= S || Math.abs(orta[1] - hz) >= S) { R.scissorTest = false; renderer.setRenderTarget(R); renderer.clear(true, false, false); temizle = false; IZ.son = 0; }
  else for (const e of [0, 1]) { const d = (e ? hz : hx) - orta[e]; if (!d) continue; const b = d > 0 ? orta[e] + S / 2 : orta[e] - S / 2 + d; for (let q = 0; q < Math.abs(d); q += HC) { const o = mod((b + q) / S) * N, w = HC / S * N; for (const L of e ? [0] : [0, N]) { R.scissorTest = true; e ? R.scissor.set(0, o, N * 2, w) : R.scissor.set(L + o, 0, w, N); renderer.setRenderTarget(R); renderer.clear(true, false, false); } } }
  R.scissorTest = false; renderer.setRenderTarget(R); orta = [hx, hz];
  if (sonra > .12 && T < IZ.son) { const v = OM.map((o, i) => { top[i] += o * sonra * 255; const n = Math.floor(top[i]); top[i] -= n; return n / 255; }), u = sil.material.uniforms; u.a.value.fromArray(v); u.b.value.fromArray(v, 4); renderer.render(sil, cam); sonra = 0; }
  while (kuyruk.length) { if (yaz()) { renderer.render(dam, cam); IZ.son = T + 75; } } IZ.uIzC.value.w = T < IZ.son ? 1 : 0;
  renderer.setRenderTarget(eski); renderer.setClearColor(sc, sa); renderer.autoClear = ac;
}
IZ.son = 0;
export const IZ_GLSL = `uniform sampler2D uIz; uniform vec4 uIzC; vec4 izT(vec2 p, float L) { vec2 f = clamp(fract(p / ${S}.), ${(.5 / N).toFixed(6)}, ${(1 - .5 / N).toFixed(6)}), d = abs(p - uIzC.xy); return textureLod(uIz, vec2((f.x + L) * .5, f.y), 0.) * smoothstep(${S / 2 - 3}., ${S / 2 - 7}., max(d.x, d.y)); }
`;
/** zemin gölgelendiricisi parçaları (world.splat içinde): e = kenarı kıran gürültü, h = dokunun kabartısı */
export const IZ_ZEMIN = { on: `float izK = 0., izH = 0., izF = 0., izB = 0., izP = 0., izW = 0.; vec3 izE = vec3(0.);
float izV(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(float(x), float(y)); float d = length(g + vec2(h2(i + g), h2(i + g + 7.7)) - f); if (d < a) { b = a; a = d; } else b = min(b, d); } return b - a; } // hücre kenarı: kabuk çatlağı
`,
  renk: `if (uIzC.w > .5) { vec4 a = izT(vSW, 0.), b = izT(vSW, 1.); float px = max(length(dFdx(vSW)), length(dFdy(vSW))); if (max(max(a.r, a.g), max(max(a.b, a.a), max(max(b.r, b.g), max(b.b, b.a)))) > .02) { /* ızgaraya oturan gürültü kenarı basamaklı gösteriyordu: gürültü döndürülür, iz bükülmüş yerden okunur, pikselden ince gürültü söner */ vec2 dw = mat2(.8, .6, -.6, .8) * vSW; vec4 n5 = VN4(dw * 7.), n6 = mix(vec4(.5), VN4(dw.yx * 17. + 3.), smoothstep(.055, .02, px)), nw = VN4(dw * 2.6 + 11.); vec2 bkm = (nw.rg - .5) * .55 + (n5.rb - .5) * .16; a = izT(vSW + bkm, 0.); b = izT(vSW + bkm, 1.); float e = (n3.r - .5) * .3 + (nw.b - .5) * .34 + (n5.g - .5) * .26 + (n6.r - .5) * .2, h = gO.b - .5; vec3 dc = diffuseColor.rgb; float lm = dot(dc, vec3(.3, .59, .11));
    izH = a.g * a.g; izK = smoothstep(.1, .85, a.r + e * .95); izF = smoothstep(.1, .5, a.b + e * .7 + h * .2) * (1. - min(1., a.g * 1.6)); izB = smoothstep(.26, .44, a.a + e * .8 - h * .5); izP = smoothstep(.24, .46, b.r + e * .8 - h * .5); izW = smoothstep(.15, .6, b.b - h * .6 + e * .3) * (1. - izF);
    float ck = smoothstep(.1, .55, b.g + e * .5); vec2 bk = vSW + (n5.rb - .5) * .13; float kv = a.g > .02 || ck > .02 ? izV(bk * 1.7) : 1., ki = a.g > .02 || ck > .02 ? izV(bk * 4.6 + 9.) : 1.;
    float ln = max(smoothstep(.10 * ck, .015, kv), smoothstep(.09, .01, ki) * .6 * smoothstep(.5, .9, ck)) * ck;
    dc = mix(dc, dc * (.7 + .9 * n5.r) + .006, ck * .45); dc *= 1. - .93 * ln; dc *= 1. - .5 * izW;
    dc = mix(dc, dc * vec3(.30, .04, .032) + vec3(.0075, .0004, .0004), izB * .95); dc = mix(dc, dc * vec3(.34, .36, .13) * (.5 + n5.b) + vec3(.002, .0032, .0), izP * .94);
    dc = mix(dc, dc * vec3(.34, .25, .18) * (.45 + .9 * n6.g) + vec3(.0022, .0014, .0008), izK * .95); /* is: kahverengi-siyah, derz ve taş alttan görünür */ dc += vec3(.040, .037, .034) * smoothstep(.45, .8, n6.g) * izK * (1. - izK) * 3.; // kömür, kenarında uçuk kül
    float bz = pow(1. - abs(n5.r * .6 + n6.b * .4 - .5) * 2., 6.); dc = mix(dc, vec3(.17, .205, .24) * (.35 + 3. * min(lm, .15) + .5 * n6.g + .9 * bz), izF * (.62 + .3 * bz)); dc *= 1. - .45 * smoothstep(.15, .7, b.a); diffuseColor.rgb = dc;
    float kz = smoothstep(.13, .0, kv) + .7 * smoothstep(.1, .0, ki) * smoothstep(.35, .9, a.g) + .5 * smoothstep(.72, .85, n6.b); izE = mix(vec3(.9, .07, .008), vec3(1., .34, .07), izH) * izH * (kz * .8 + .05) * (.75 + .25 * sin(uIzC.z * 4. + n3.r * 25.)); } }`,
  puruz: ' roughnessFactor = mix(mix(mix(mix(mix(roughnessFactor, .28, izW * .8), .95, izK), .34, izF), .2, izB * .85), .2, izP * .85);' };
/** ot, çalı, kaya, duvar, eşya: aynı haritadan etkilenir (yere yakın kısmı çok, yukarısı az). ot = true: yanan ot kavrulup çöker, donan ot kaskatı kesilir */
export function izAl(mat, ot = false) {
  if (!mat || mat.userData.iz || !mat.isMeshStandardMaterial) return mat; mat.userData.iz = 1; const prev = mat.onBeforeCompile, pk = mat.customProgramCacheKey.bind(mat);
  mat.onBeforeCompile = (sh, r) => { prev.call(mat, sh, r); Object.assign(sh.uniforms, { uIz: IZ.uIz, uIzC: IZ.uIzC });
    if (ot) sh.uniforms.uIzD = IZ.uIzD; if (ot) { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vIz; uniform vec4 uIzD[3];\n' + IZ_GLSL).replace('#include <begin_vertex>', `#include <begin_vertex>
      vIz = vec3(0.); 
      #ifdef USE_INSTANCING
      { vec2 k = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xz; vec2 d = abs(k - uIzC.xy); if (uIzC.w > .5 && max(d.x, d.y) < 28.) { vec4 a = izT(k, 0.); float ez = izT(k, 1.).a; vIz = vec3(smoothstep(.1, .4, a.r), a.g, smoothstep(.1, .45, a.b) * (1. - a.g)); transformed.y *= 1. - .62 * vIz.x - .5 * min(1., ez * 1.5); transformed.xz *= 1. + .5 * min(1., ez) + .25 * vIz.x; }
        vec2 it = vec2(0.); for (int i = 0; i < 3; i++) if (uIzD[i].w > 0.) { vec2 g = k - uIzD[i].xy; float l = length(g) + .01, e = (l - uIzD[i].z) / 1.3; it += g / l * uIzD[i].w * exp(-e * e); } if (dot(it, it) > 1e-5) { mat3 im = mat3(instanceMatrix); vec3 yl = (vec3(it.x, 0., it.y) * im) / dot(im[0], im[0]); float yk = max(0., position.y); transformed.xz += yl.xz * yk * yk * 2.2; transformed.y -= length(it) * yk * .35; } }
      #endif`); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vIz;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(mix(diffuseColor.rgb, diffuseColor.rgb * .1 + .002, vIz.x), vec3(.2, .25, .3), vIz.z * .75);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .22, .03) * vIz.y * vIz.y * .5;'); return; }
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vIzW;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 iw = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        iw = instanceMatrix * iw;
      #endif
      vIzW = (modelMatrix * iw).xyz; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vIzW; vec3 izE = vec3(0.);\n' + IZ_GLSL).replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
      if (uIzC.w > .5 && vIzW.y < 2.4) { vec4 a = izT(vIzW.xz, 0.); float y = smoothstep(2.4, .2, vIzW.y), n = fract(sin(dot(floor(vIzW * 9.), vec3(12.9, 78.2, 37.7))) * 43758.5) * .12; vec3 dc = diffuseColor.rgb;
        float k = smoothstep(.2, .7, a.r * y + n), f = smoothstep(.15, .6, a.b * y + n) * (1. - a.g), b = smoothstep(.3, .7, a.a * smoothstep(1., .1, vIzW.y) + n);
        dc = mix(dc, dc * vec3(.38, .07, .06), b * .9); dc = mix(dc, dc * .16, k * .9); dc = mix(dc, vec3(.13, .16, .19) + dc * .5, f * .7); diffuseColor.rgb = dc; roughnessFactor = mix(mix(roughnessFactor, .4, f), .3, b * .8); izE = vec3(1., .2, .03) * a.g * a.g * smoothstep(.9, .0, vIzW.y) * .35; }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += izE;'); };
  mat.customProgramCacheKey = () => pk() + (ot ? 'izo' : 'iz'); mat.needsUpdate = true; return mat;
}
export const izAlHepsi = o => { o.traverse(c => { if (c.isMesh) for (const m of [].concat(c.material)) izAl(m); }); return o; };
/** yumuşak zeminde (kar, çamur, kül) ayak izi: her varlık kat ettiği yola göre sağ-sol basar */
export function ayakIzi(E, x, z, boy, yumusak) { const d = Math.hypot(x - (E._ix ?? x), z - (E._iz ?? z)); if (E._ix == null || d > 4) { E._ix = x; E._iz = z; return; } const ad = .42 * boy + .1; if (d < ad) return; const a = Math.atan2(x - E._ix, z - E._iz), s = E._is = -(E._is || 1), g = .11 * boy; damga('ayak', x + Math.cos(a) * g * s, z - Math.sin(a) * g * s, .15 + .13 * boy, yumusak, -a, .55); E._ix = x; E._iz = z; }
