// v29.2 yaşanmış yüzey: aşınmış kenar, yerden yükselen kir, saçak akıntısı, yosun ve yağmurda ıslanma. Doku eklemez; dünya konumundan hesaplanır, bu yüzden hiçbir duvar ötekinin aynısı olmaz.
import * as THREE from 'three';
/** ortak girdiler: uWet ıslaklık 0-1, uYa yağmur 0-1, uYt saniye, uVn değer gürültüsü (world.js vnTex) */
export const YZ = { uWet: { value: 0 }, uYa: { value: 0 }, uYt: { value: 0 }, uVn: { value: null } };

/** kutunun aşınma verisi: aB kutu içi konum, aH yarı boyutlar. Kenara uzaklık pikselde bunlardan bulunur (fazladan üçgen yok) */
export function kenarVer(g, w, h, d) {
  const p = g.attributes.position, n = p.count, H = new Float32Array(n * 3); g.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(p.array), 3));
  for (let i = 0; i < n; i++) { H[i * 3] = w / 2; H[i * 3 + 1] = h / 2; H[i * 3 + 2] = d / 2; } g.setAttribute('aH', new THREE.BufferAttribute(H, 3)); return g;
}
/** kutu olmayan parça: kenar aşınması yok (birleştirme aynı öznitelikleri ister) */
export function kenarBos(g) { const n = g.attributes.position.count; for (const k of ['aB', 'aH']) if (!g.attributes[k]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3)); return g; }

const HLK = `vec2 hlk(vec2 p, float t) { vec2 c = floor(p), f = fract(p) - .5; vec3 h = fract(sin(vec3(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)), dot(c, vec2(419.2, 371.9)))) * 43758.5453); float tt = t + h.x, k = fract(tt); vec2 o = (fract(h.yz + floor(tt) * vec2(.37, .71)) - .5) * .4, v = f - o; float d = length(v) + 1e-4, e = d - k * .3; return v / d * sin(e * 75.) * exp(-abs(e) * 28.) * (1. - k) * smoothstep(0., .08, k); }`;
function zincir(mat, ad, f) { const prev = mat.onBeforeCompile, pk = mat.customProgramCacheKey.bind(mat); mat.onBeforeCompile = (sh, r) => { prev.call(mat, sh, r); f(sh); }; mat.customProgramCacheKey = () => pk() + ad; return mat; }

/** yosun, kir, kenar: 0-1 miktar */
export function yipran(mat, { yosun = .5, kir = .7, kenar = .7 } = {}) {
  if (!mat || mat.userData.yz) return mat; mat.userData.yz = 1; const K = [yosun, kir, kenar].map(v => v.toFixed(2));
  return zincir(mat, '|yz' + K, sh => { Object.assign(sh.uniforms, YZ);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aB, aH; varying vec3 vYp, vYn, vB, vH;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec4 yw = vec4(transformed, 1.); vec3 yn = normal;
      #ifdef USE_INSTANCING
        yw = instanceMatrix * yw; yn = mat3(instanceMatrix) * yn;
      #endif
      vYp = (modelMatrix * yw).xyz; vYn = mat3(modelMatrix) * yn; vB = aB; vH = aH; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D uVn; uniform float uWet; varying vec3 vYp, vYn, vB, vH; float yBump = 0.;
      vec3 yKabart(vec3 P, vec3 N, float h, float fd) { vec3 dx = dFdx(P), dy = dFdy(P), a = cross(dy, N), b = cross(N, dx); float det = dot(dx, a) * fd; return normalize(abs(det) * N - sign(det) * (dFdx(h) * a + dFdy(h) * b)); }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      { vec3 yN = normalize(vYn), c = diffuseColor.rgb; float ust = smoothstep(.25, .85, yN.y), dik = 1. - abs(yN.y), tx = vYp.x * yN.z - vYp.z * yN.x, y = vYp.y;
        vec2 u = abs(yN.y) > .6 ? vYp.xz : vec2(tx, y); vec4 a = texture2D(uVn, u * .045), b = texture2D(uVn, u * .21 + .37), g = texture2D(uVn, u * .9 + .11);
        /* kir: yerden sıçrayan çamur + düzensiz is */
        float km = ${K[1]} * smoothstep(1.35, .05, y + (a.r - .5) * 1.5 + (b.g - .5) * .5); c *= 1. - .38 * ${K[1]} * smoothstep(.45, .8, a.g); c = mix(c, vec3(.05, .039, .026) * (.6 + b.g), km * .78);
        /* saçaktan süzülen koyu akıntı */
        float ak = smoothstep(.5, .78, texture2D(uVn, vec2(tx * .17, y * .012 + .5)).b) * dik * smoothstep(.25, .7, a.b); c *= 1. - .42 * ${K[1]} * ak;
        /* kenar: boya/kabuk dökülür, altındaki açık malzeme çıkar */
        float ke = 0.; if (vH.x > 0.) { vec3 q = vH - abs(vB); float mn = min(q.x, min(q.y, q.z)), d = q.x + q.y + q.z - mn - max(q.x, max(q.y, q.z)); ke = (1. - smoothstep(.004, .02 + .05 * b.r, d + (g.r - .5) * .03)) * ${K[2]}; c = mix(c, c * 1.75 + vec3(.026, .021, .015), ke * (.35 + .5 * b.b) * (1. - km)); }
        /* yosun: üst yüz, dip ve nemli gölge yanı */
        float m = smoothstep(-.02, .3, a.a * .5 + b.r * .38 + ust * .16 + .2 * smoothstep(1.1, 0., y) + .08 * max(0., -yN.z) + (g.b - .5) * .12 - (.9 - .4 * ${K[0]})) * smoothstep(.12, .5, g.r * .6 + b.g * .55) * step(.001, ${K[0]});
        c = mix(c, mix(vec3(.018, .021, .01), vec3(.062, .062, .026), g.g * .65 + b.b * .35), m * .85);
        float w = uWet * mix(.5 + .5 * ak, 1., ust) * (1. - .55 * m); c *= 1. - .4 * w;
        roughnessFactor = mix(mix(mix(roughnessFactor, .97, max(km * .7, m)), roughnessFactor * .85, ke * .3), mix(.5, .34, ust) + .16 * b.a + .25 * smoothstep(.004, .03, fwidth(tx) + fwidth(y)), w * .85);
        yBump = (m * (.35 + .65 * g.r) * .035 - ke * .02) * (1. - smoothstep(.02, .09, fwidth(tx) + fwidth(y))); diffuseColor.rgb = c; }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = yKabart(-vViewPosition, normal, yBump, faceDirection);'); });
}

/** su yüzünde yağmur halkaları: her damla kendi yerinde açılıp söner */
export function halka(mat) {
  if (!mat || mat.userData.hlk) return mat; mat.userData.hlk = 1;
  return zincir(mat, '|hlk', sh => { Object.assign(sh.uniforms, YZ);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vHk;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec4 hw = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        hw = instanceMatrix * hw;
      #endif
      vHk = (modelMatrix * hw).xz; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uYt, uYa; varying vec2 vHk;
      ${HLK}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if (uYa > .02) { vec2 r = hlk(vHk * 1.5, uYt * 1.1) + hlk(vHk * 2.3 + 7.7, uYt * 1.4) + hlk(vHk.yx * 1.9 + 3.1, uYt * 1.25); normal = normalize(normal + (viewMatrix * vec4(r.x, 0., r.y, 0.)).xyz * .55 * min(1., uYa * 1.5)); }`); });
}

/** rüzgâr: arazide yürüyen esinti dalgası otu ve dalı eğer; yağmurda sertleşir. k: esneklik (ot 1, çalı .7, ağaç .3) */
export function ruzgar(mat, k = 1) {
  if (!mat || mat.userData.rzg) return mat; mat.userData.rzg = 1;
  return zincir(mat, '|rzg' + k, sh => { Object.assign(sh.uniforms, YZ);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uYt, uYa;').replace('#include <project_vertex>', `
      #ifdef USE_INSTANCING
      { mat3 rm = mat3(instanceMatrix); vec2 rk = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xz; float yk = min(3., max(0., position.y) * length(rm[1])), f = dot(rk, vec2(.21, .13)) - uYt * (1.1 + .5 * uYa);
        float es = .35 + .65 * pow(.5 + .5 * sin(f), 2.) * (.6 + .4 * sin(f * .37 + rk.y * .08)), ti = sin(uYt * 5.3 + rk.x * 3.1 + rk.y * 2.3 + position.x * 4.) * .22; vec3 d = vec3(.85, 0., .42) * (es + ti * es) * (.44 + .36 * uYa) * ${k.toFixed(2)} * yk * (yk < 1. ? yk + .25 : 1.25);
        d.y = -length(d.xz) * .3 * min(1., yk); transformed += (d * rm) / dot(rm[0], rm[0]); }
      #endif
      #include <project_vertex>`); });
}

/** zemin yağmurda: önce ıslak film, sonra çukurlarda biriken ve göğü/alevi yansıtan su; üstünde damla halkaları. film 0-1: koyulma payı */
export function islak(mat, film = .3) {
  if (!mat || mat.userData.isl) return mat; mat.userData.isl = 1;
  return zincir(mat, '|isl' + film, sh => { Object.assign(sh.uniforms, YZ);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vIs;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvIs = (modelMatrix * vec4(transformed, 1.)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uVn; uniform float uWet, uYt, uYa; varying vec2 vIs;\n' + HLK).replace('#include <lights_physical_fragment>', `
      if (uWet > .02) { vec4 a = texture2D(uVn, vIs * .021), b = texture2D(uVn, vIs * .083 + .4), e = texture2D(uVn, vIs * .37); float su = smoothstep(0., .055, a.g * .55 + b.r * .33 + e.b * .12 - mix(.86, .565, uWet)), ky = smoothstep(-.09, .02, a.g * .55 + b.r * .33 + e.b * .12 - mix(.86, .565, uWet));
        diffuseColor.rgb *= 1. - uWet * ${film.toFixed(2)} * (.6 + .4 * e.r) - .25 * ky * uWet; roughnessFactor = mix(roughnessFactor, .6 + .18 * e.g, uWet * .8); roughnessFactor = mix(roughnessFactor, .36, ky * .8); normal = normalize(mix(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz, uWet * .35));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .38 + vec3(.012, .015, .019), su); roughnessFactor = mix(roughnessFactor, .13, su); /* V31: .05'te meşale suda altın benek oluyordu */
        vec2 r = vec2(0.); if (uYa > .02 && su > .05) r = (hlk(vIs * 1.5, uYt * 1.1) + hlk(vIs * 2.3 + 7.7, uYt * 1.4) + hlk(vIs.yx * 1.9 + 3.1, uYt * 1.25)) * min(1., uYa * 1.5) * .3;
        r += (texture2D(uVn, vIs * .5 + uYt * vec2(.05, .03)).rg - texture2D(uVn, vIs * .5 - uYt * vec2(.03, .05)).ba) * .03; normal = normalize(mix(normal, (viewMatrix * vec4(normalize(vec3(r.x, 1., r.y)), 0.)).xyz, su * .97)); }
      #include <lights_physical_fragment>`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 ds = reflectedLight.directSpecular; reflectedLight.directSpecular = ds / (1. + max(ds.r, max(ds.g, ds.b)) * mix(2.2, 9., smoothstep(.14, .32, roughnessFactor))); } /* V30: meşale pürüzlü ıslak zeminde "parlak kum lekesi" yapıyordu; parıltı yumuşakça sınırlı, düz su birikintisi parlak kalır */`); });
}
