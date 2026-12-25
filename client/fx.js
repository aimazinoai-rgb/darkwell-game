// Görsel efektler: doku atlaslı parçacıklar (alev, duman, kıvılcım, buz…), kılıç izleri, şok dalgaları,
// yer izleri (yanık, çatlak, kan), yıldırım, buz dikenleri, ışık sütunları, mermiler ve ışık patlamaları.
// Mobil için: tek çizim çağrılı iki parçacık sistemi (toplamalı + saydam), dokular bir kez kanvasta üretilir.
import { ZN31 } from '../shared/zincir31.js'; import { WALKU } from './ground.js';
/** v29 renk körü yardımı: 1 iken tehlike işaretleri beyaz kenarlı, siyah-sarı çizgili (renge değil biçime ve parlaklığa dayanır) */
export const AYIRT = { value: 0 };
import { damga, renkIz, ELIZ } from './izler29.js';
import * as THREE from 'three';
import { CLASSES } from '../shared/data.js';
import { skillArt } from './skillfx.js';
// beceri → sınıf (v13 sınıf imza efektleri için)
const SK_CLS = {}; for (const [c, C] of Object.entries(CLASSES)) for (const k of C.tree || []) SK_CLS[k] = c;

// ---------- doku atlası (4x4, kanvasta üretilir) ----------
const T = { glow: 0, flame: 1, smoke: 2, spark: 3, star: 4, ember: 5, shard: 6, ring: 7, rune: 8, slash: 9, scorch: 10, beam: 11, blood: 12, rock: 13, wave: 14, crack: 15 };
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, y, o = 4) { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, y * f); f *= 2; a *= .5; } return s; }
function makeAtlas() {
  const N = 128, cv = document.createElement('canvas'); cv.width = cv.height = N * 4; const g = cv.getContext('2d'); const img = g.createImageData(N * 4, N * 4), D = img.data;
  const put = (tile, fn) => { const ox = (tile % 4) * N, oy = ((tile / 4) | 0) * N; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x + .5) / N * 2 - 1, v = (y + .5) / N * 2 - 1; const [r, gg, b, a] = fn(u, v, x, y); const i = ((oy + y) * N * 4 + ox + x) * 4; D[i] = r * 255; D[i + 1] = gg * 255; D[i + 2] = b * 255; D[i + 3] = Math.max(0, Math.min(1, a)) * 255; } };
  const W = (a) => [1, 1, 1, a];
  put(T.glow, (u, v) => { const d = Math.hypot(u, v); return W(Math.exp(-d * d * 5) * (1 - d)); });
  put(T.flame, (u, v) => { const n = fbm(u * 2.5 + 3, v * 2.5 - 1.7, 5), d = Math.hypot(u * 1.25, (v + .15) * .9 + (v < 0 ? v * .35 : 0)); const a = Math.max(0, 1 - d * (1.15 - n * .7)); return W(Math.pow(a, 1.4) * 1.3); });
  put(T.smoke, (u, v) => { const n = fbm(u * 2 + 9, v * 2 + 4, 5), d = Math.hypot(u, v); const a = Math.max(0, (1 - d) * (n * 1.4 - .15)); return [.85 + n * .15, .85 + n * .15, .85 + n * .15, a * 1.25]; });
  put(T.spark, (u, v) => { const a = Math.exp(-v * v * 160) * Math.max(0, 1 - Math.abs(u)) ; return W(a * 1.4); });
  put(T.star, (u, v) => { const d = Math.hypot(u, v), a = Math.exp(-u * u * 90) * (1 - Math.abs(v)) + Math.exp(-v * v * 90) * (1 - Math.abs(u)) + Math.exp(-d * d * 14); return W(Math.min(1, a)); });
  put(T.ember, (u, v) => { const d = Math.hypot(u, v); return W(Math.exp(-d * d * 30) + Math.exp(-d * d * 4) * .35); });
  put(T.shard, (u, v) => { const a = Math.abs(u) * 2.2 + Math.abs(v) * .9 < 1 ? 1 : 0, e = Math.abs(u) < .05 ? .4 : 0; return [.85 + e, .95, 1, a * (.7 + (1 - Math.abs(v)) * .3)]; });
  put(T.ring, (u, v) => { const d = Math.hypot(u, v); return W(Math.exp(-Math.pow((d - .82) * 14, 2))); });
  put(T.rune, (u, v) => { const d = Math.hypot(u, v), an = Math.atan2(v, u); let a = Math.exp(-Math.pow((d - .9) * 40, 2)) + Math.exp(-Math.pow((d - .74) * 50, 2)) * .8 + Math.exp(-Math.pow((d - .42) * 50, 2)) * .7;
    const s = Math.floor((an + Math.PI) / (Math.PI * 2) * 12), sa = (an + Math.PI) / (Math.PI * 2) * 12 - s; if (d > .76 && d < .88 && hash(s, 3) > .3 && Math.abs(sa - .5) < .3 && ((hash(s, Math.floor(d * 30)) > .5) || Math.abs(sa - .5) < .06)) a += .9;
    { const tk = (an + Math.PI) / (Math.PI * 2) * 24; if (d > .47 && d < .6 && Math.abs(tk - Math.round(tk)) < .07) a += .75; const t8 = (an + Math.PI) / (Math.PI * 2) * 8; if (d > .2 && d < .42 && Math.abs(t8 - Math.round(t8)) < .03) a += .5; } // v22: pentagram/heksagram yerine kadim rün çemberi (çentikler + ışınsal çizgiler)
    return W(Math.min(1, a) * (d < 1 ? 1 : 0)); });
  put(T.slash, (u, v) => { const d = Math.hypot(u, v), an = Math.atan2(v, u); const band = Math.exp(-Math.pow((d - .78) * 9, 2)), along = Math.max(0, Math.sin(Math.min(Math.PI, Math.max(0, an + Math.PI * .9)))); return W(band * along); });
  put(T.scorch, (u, v) => { const n = fbm(u * 3 + 20, v * 3 + 7, 5), d = Math.hypot(u, v); const a = Math.max(0, 1 - d * (1.3 - n * .8)); return [.05, .035, .025, Math.min(1, a * 1.6) * .9]; });
  put(T.beam, (u, v) => { const a = Math.exp(-u * u * 18) * (1 - Math.pow(Math.abs(v), 6)); return W(a); });
  put(T.blood, (u, v) => { const n = fbm(u * 4 + 40, v * 4 + 2, 4), d = Math.hypot(u, v); let a = Math.max(0, 1 - d * (1.6 - n)) * 2; for (let k = 0; k < 7; k++) { const cx = (hash(k, 9) - .5) * 1.5, cy = (hash(k, 4) - .5) * 1.5; a += Math.max(0, 1 - Math.hypot(u - cx, v - cy) * 9); } return [.42, .02, .02, Math.min(1, a) * .92]; });
  put(T.rock, (u, v) => { const n = fbm(u * 5 + 2, v * 5 + 8, 4), a = Math.abs(u) + Math.abs(v) * 1.2 < .75 + n * .3 ? 1 : 0; return [.35 + n * .3, .3 + n * .25, .26 + n * .2, a]; });
  put(T.wave, (u, v) => { const d = Math.hypot(u, v); return W(Math.max(0, Math.exp(-Math.pow((d - .8) * 6, 2)) * (d < .8 ? .6 + d * .5 : 1) * (1 - Math.max(0, d - .95) * 20))); });
  put(T.crack, (u, v) => { const d = Math.hypot(u, v), an = Math.atan2(v, u); let a = 0; for (let k = 0; k < 9; k++) { const t = hash(k, 1) * Math.PI * 2, w = an - t - Math.sin(d * 9 + k) * .12; const dd = Math.abs(Math.atan2(Math.sin(w), Math.cos(w))); a += Math.exp(-dd * dd * 900 * (1 + d * 2)) * (d < .25 + hash(k, 5) * .75 ? 1 : 0); } a += Math.max(0, 1 - d * 4) * .8; return [.06, .04, .03, Math.min(1, a)]; });
  g.putImageData(img, 0, 0);
  // 2x büyüt (256 px kare); Kenney Particle Pack (CC0) dokuları gelince ilgili kareleri değiştirir
  const big = document.createElement('canvas'); big.width = big.height = 1024; const bg = big.getContext('2d'); bg.imageSmoothingQuality = 'high'; bg.drawImage(cv, 0, 0, 1024, 1024);
  const tex = new THREE.CanvasTexture(big); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const KP = { [T.glow]: 'star_05', [T.flame]: 'fire_01', [T.smoke]: 'smoke_04', [T.spark]: 'trace_01', [T.star]: 'star_09', [T.ember]: 'circle_05', [T.ring]: 'circle_02', [T.scorch]: 'scorch_02', [T.wave]: 'circle_03' };
  for (const [ti, n] of Object.entries(KP)) { const im = new Image(); im.onload = () => { const ox = (ti % 4) * 256, oy = ((ti / 4) | 0) * 256; bg.clearRect(ox, oy, 256, 256);
      if (+ti === T.scorch) { const c2 = document.createElement('canvas'); c2.width = c2.height = 256; const g2 = c2.getContext('2d'); g2.drawImage(im, 0, 0, 256, 256); g2.globalCompositeOperation = 'source-in'; g2.fillStyle = '#0d0906'; g2.fillRect(0, 0, 256, 256); bg.drawImage(c2, ox, oy); }
      else bg.drawImage(im, ox + 4, oy + 4, 248, 248); tex.needsUpdate = true; }; im.src = 'assets/vfx/' + n + '.png'; }
  return tex;
}
/** kılıç izi için enerji dokusu (Kenney duman) */
let STREAK = null; function streakTex() { if (STREAK) return STREAK; STREAK = new THREE.TextureLoader().load('assets/vfx/smoke_08.png'); STREAK.wrapS = STREAK.wrapT = THREE.RepeatWrapping; return STREAK; }

const VS = `attribute float size; attribute vec4 col; attribute vec2 fr; varying vec4 vC; varying vec2 vF; uniform float uScale;
void main(){ vC=col; vF=fr; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=size*uScale/-mv.z; gl_Position=projectionMatrix*mv; }`;
const FS = `uniform sampler2D map; varying vec4 vC; varying vec2 vF;
void main(){ vec2 p=gl_PointCoord-.5; float c=cos(vF.y), s=sin(vF.y); p=vec2(c*p.x-s*p.y, s*p.x+c*p.y)+.5; if(p.x<0.||p.y<0.||p.x>1.||p.y>1.) discard;
  float f=floor(vF.x+.5); vec2 uv=(vec2(mod(f,4.), 3.-floor(f/4.))+p*vec2(1.,-1.)+vec2(0.,1.))/4.; vec4 t=texture2D(map,uv); float a=t.a*vC.a; if(a<.004) discard;
  gl_FragColor=vec4(vC.rgb*t.rgb*(1.+a*.5), a); }`;

class Particles {
  constructor(scene, max, blending, atlas) {
    this.max = max; this.p = [];
    const g = this.geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 4); this.size = new Float32Array(max); this.fr = new Float32Array(max * 2);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.col, 4)); g.setAttribute('size', new THREE.BufferAttribute(this.size, 1)); g.setAttribute('fr', new THREE.BufferAttribute(this.fr, 2));
    this.mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { uScale: { value: 500 }, map: { value: atlas } }, transparent: true, depthWrite: false, blending });
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false; this.points.renderOrder = blending === THREE.AdditiveBlending ? 3 : 2; scene.add(this.points);
  }
  update(dt) {
    const P = this.p;
    for (let i = P.length - 1; i >= 0; i--) {
      const q = P[i]; q.t += dt; if (q.t >= q.life) { P[i] = P[P.length - 1]; P.pop(); continue; }
      const dr = Math.exp(-q.drag * dt); q.vx *= dr; q.vz *= dr; q.vy = q.vy * dr + q.grav * dt; q.rot += q.spin * dt;
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < .05 && q.grav < 0) { q.y = .05; q.vy *= -.3; q.vx *= .6; q.vz *= .6; }
    }
    const n = P.length;
    for (let i = 0; i < n; i++) {
      const q = P[i], k = q.t / q.life, fade = q.fin ? Math.min(1, k / q.fin) : 1, a = (1 - Math.pow(k, q.fo)) * q.a * fade;
      this.pos[i * 3] = q.x; this.pos[i * 3 + 1] = q.y; this.pos[i * 3 + 2] = q.z;
      this.col[i * 4] = q.r + (q.r2 - q.r) * k; this.col[i * 4 + 1] = q.g + (q.g2 - q.g) * k; this.col[i * 4 + 2] = q.b + (q.b2 - q.b) * k; this.col[i * 4 + 3] = a;
      this.size[i] = q.s * (1 + (q.grow - 1) * k); this.fr[i * 2] = q.f; this.fr[i * 2 + 1] = q.rot;
    }
    const g = this.geo; g.setDrawRange(0, n);
    g.attributes.position.needsUpdate = g.attributes.col.needsUpdate = g.attributes.size.needsUpdate = g.attributes.fr.needsUpdate = true;
  }
}

// kılıç izi: yay boyunca şerit, ön kenar parlak, arka kenar sönen
const SLASH_VS = `attribute vec2 ar; varying vec2 vA; void main(){ vA=ar; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const SLASH_FS = `uniform vec3 uC; uniform float uP; uniform float uO; uniform sampler2D uN; varying vec2 vA;
void main(){ float head=uP, tail=uP-.9; float a=sqrt(smoothstep(tail,head,vA.x))*step(vA.x,head);
  float n=texture2D(uN, vec2(vA.x*1.6-uP*.8, vA.y*.7)).a, st=texture2D(uN, vec2(vA.x*.35, vA.y*3.)).a;
  float r=smoothstep(0.,.35,vA.y)*smoothstep(1.,.82,vA.y); float edge=smoothstep(.62,.9,vA.y)*smoothstep(1.,.9,vA.y);
  float al=min(.75, a*uO*(r*(.12+.55*n)*(.5+.5*st)+edge*.9)); vec3 c=mix(uC, vec3(1.,.96,.88), edge*pow(max(a,0.),3.)*.8); gl_FragColor=vec4(c*1.35, al); }`;
function slashGeo(r0, r1, arc, seg = 28) {
  const pos = [], ar = [], idx = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg, a = -arc / 2 + arc * t; for (const [r, j] of [[r0, 0], [r1, 1]]) { pos.push(Math.cos(a) * r, Math.sin(t * Math.PI) * .25 * j, Math.sin(a) * r); ar.push(t, j); } if (i < seg) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('ar', new THREE.Float32BufferAttribute(ar, 2)); g.setIndex(idx); return g;
}
// ışık sütunu: dikey yumuşak silindir
const PIL_FS = `uniform vec3 uC; uniform float uO; varying vec2 vU; void main(){ float x = abs(vU.x), y = vU.y; /* kameraya dönük huzme: çekirdek + geniş hale + ince ışın telleri, düz kenar ya da taban halkası yok */ float w = mix(.62, 1., y), q = x / w; float core = exp(-q * q * 26.), halo = exp(-q * q * 5.) * smoothstep(1., .55, q); float st = .72 + .28 * sin(vU.x * 17. + uO * 7. + y * 1.5) * sin(vU.x * 41. - uO * 11.); float a = (core * .75 + halo * .3 * st) * pow(1. - y, 1.5) * smoothstep(0., .07, y); gl_FragColor = vec4(mix(uC, vec3(1.), core * .35), a * uO); }`;
const PIL_VS = `varying vec2 vU; void main(){ vU = position.xy; vec3 o = vec3(modelMatrix[3]), up = vec3(0., length(modelMatrix[1]), 0.), sd = normalize(cross(vec3(0., 1., 0.), cameraPosition - o)) * length(modelMatrix[0]); gl_Position = projectionMatrix * viewMatrix * vec4(o + up * position.y + sd * position.x * 1.9, 1.); }`;

let NTX = null; /** tekrarlı fbm gürültüsü (iki bağımsız kanal), tüm hacimli efektler paylaşır */
export function noiseTex() { if (NTX) return NTX; const S = 256, d = new Uint8Array(S * S * 4), F = c => { const o = new Float32Array(S * S); let amp = .5; for (const f of [4, 8, 16, 32, 64]) { const g = Float32Array.from({ length: f * f }, Math.random); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x * f / S, Y = y * f / S, i = X | 0, j = Y | 0, a = X - i, b = Y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), G = (p, q) => g[((q + f) % f) * f + (p + f) % f]; o[y * S + x] += amp * ((G(i, j) * (1 - u) + G(i + 1, j) * u) * (1 - v) + (G(i, j + 1) * (1 - u) + G(i + 1, j + 1) * u) * v); } amp *= .55; } let mn = 9, mx = -9; for (const v of o) { mn = Math.min(mn, v); mx = Math.max(mx, v); } for (let i = 0; i < o.length; i++) d[i * 4 + c] = (o[i] - mn) / (mx - mn) * 255; };
  F(0); F(1); for (let i = 3; i < d.length; i += 4) d[i] = 255; NTX = new THREE.DataTexture(d, S, S); NTX.wrapS = NTX.wrapT = THREE.RepeatWrapping; NTX.magFilter = THREE.LinearFilter; NTX.minFilter = THREE.LinearMipmapLinearFilter; NTX.generateMipmaps = true; NTX.needsUpdate = true; return NTX; }
let GM; export const gelisMat = () => GM ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { k: { value: 0 }, sd: { value: 0 }, r: { value: 1 }, gr: { value: new THREE.Color(1.25, .26, .03) }, op: { value: 1 }, gl: { value: 1 } },
      vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 v; uniform float k, sd, r, op, gl; uniform vec3 gr; vec2 h(vec2 p){ return fract(sin(vec2(dot(p, vec2(12.9, 78.2)), dot(p, vec2(39.3, 11.1)))) * 4375.5); } float nz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i).x, h(i + vec2(1., 0.)).x, f.x), mix(h(i + vec2(0., 1.)).x, h(i + vec2(1., 1.)).x, f.x), f.y); }
        void main(){ float d = length(v); vec2 p = v * r * 1.25 + sd; float w1 = nz(p * 1.9), w2 = nz(p * 5.3 + 9.); p += (vec2(w1, nz(p * 1.9 + 31.)) - .5) * .85 + (vec2(w2, nz(p * 5.3 + 47.)) - .5) * .22; vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(float(x), float(y)); float q = length(g + h(i + g) - f); if (q < a) { b = a; a = q; } else b = min(b, q); }
          float yay = smoothstep(1.05 * k + .12, .7 * k - .1, d + (a - .4) * .35), kir = smoothstep(.30, .52, nz(p * .9 + 70.) * .6 + w2 * .4 + k * .12), ln = smoothstep(.012 + .05 * k * w1, 0., b - a) * yay * kir, ic = smoothstep(.16, 0., b - a) * yay * kir; float s = smoothstep(.98, .25 + .35 * k, d) * (.3 + .5 * k);
          gl_FragColor = vec4((gr * ln + gr * gr * ic * .13) * (.35 + 1.3 * k * k) * op, s * (1. - ln * .8) * gl); }` });
export class FX {
  constructor(scene, camera) {
    this.scene = scene; this.camera = camera; this.mul = 1; this.lightsOn = true; this.q = 2;
    this.atlas = makeAtlas();
    this.add = new Particles(scene, 5000, THREE.AdditiveBlending, this.atlas);
    this.alpha = new Particles(scene, 2500, THREE.NormalBlending, this.atlas);
    this.p = this.add.p; // eski uyumluluk
    this.objs = []; this.projs = new Map(); this.lights = []; this.shake = 0; this.decals = []; this.tileTex = {};
    for (let i = 0; i < 8; i++) { const l = new THREE.PointLight(0xffffff, 0, 10, 2); l.position.y = 1.5; scene.add(l); this.lights.push({ l, t: 0, d: 1, follow: null }); }
    this.ringGeo = new THREE.RingGeometry(.92, 1, 48); this.discGeo = new THREE.CircleGeometry(1, 40); this.plane = new THREE.PlaneGeometry(2, 2);
    this.sph = new THREE.SphereGeometry(1, 12, 10); this.cone = new THREE.OctahedronGeometry(.3, 0); this.cone.scale(.75, 2.8, .75); this.cone.translate(0, .55, 0); this.cone.computeVertexNormals(); /* buz kristali (koni değil) */
    this.pil = new THREE.PlaneGeometry(2, 1).translate(0, .5, 0);
    this.iceMat = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, emissive: 0x3a8ae0, emissiveIntensity: .9, /* v20: karanlıkta gri değil, buz parıltısı */ roughness: .05, metalness: .2, transparent: true, opacity: .72, flatShading: true, depthWrite: false });
    this.rockMat = new THREE.MeshStandardMaterial({ color: 0x4a3c30, roughness: 1, flatShading: true });
    this.rockGeo = new THREE.DodecahedronGeometry(.25, 0);
  }
  setQuality(q) { this.q = q; this.mul = [.35, .7, 1, 1.35][q]; this.lightsOn = q >= 1; this.lights.forEach((o, i) => o.l.visible = this.lightsOn && i < [0, 4, 6, 8][q]); const s = innerHeight * .6; this.add.mat.uniforms.uScale.value = s; this.alpha.mat.uniforms.uScale.value = s; }
  tile(i) { if (this.tileTex[i]) return this.tileTex[i]; const t = this.atlas.clone(); t.needsUpdate = true; t.repeat.set(.25, .25); t.offset.set((i % 4) * .25, (3 - ((i / 4) | 0)) * .25); return this.tileTex[i] = t; }
  /** parçacık: o = { n, c, c2 (bitiş rengi), f (atlas karesi), blend:'alpha', sp, up, life, s, grow, grav, drag, a, spin, spread, spreadY, vx/vy/vz, fo (sönme üssü), fin } */
  emit(x, y, z, o) {
    const S = o.blend === 'alpha' ? this.alpha : this.add; const n = Math.max(1, Math.round((o.n || 1) * this.mul)); const c = new THREE.Color(o.c ?? 0xffffff), c2 = o.c2 != null ? new THREE.Color(o.c2) : c;
    for (let i = 0; i < n && S.p.length < S.max; i++) {
      const a = Math.random() * 6.283, sp = (o.sp ?? 2) * (.3 + Math.random() * .7), up = o.up ?? 1;
      S.p.push({ x: x + (Math.random() - .5) * (o.spread || 0), y: y + (Math.random() - .5) * (o.spreadY || 0), z: z + (Math.random() - .5) * (o.spread || 0),
        vx: Math.cos(a) * sp + (o.vx || 0), vy: (Math.random() * up) + (o.vy || 0), vz: Math.sin(a) * sp + (o.vz || 0),
        life: (o.life || .6) * (.6 + Math.random() * .6), t: 0, s: (o.s || .3) * (.6 + Math.random() * .8) * (o.f === T.smoke || o.f === T.flame ? 2.2 : o.f === T.spark ? 1.6 : 1.5), r: c.r, g: c.g, b: c.b, r2: c2.r, g2: c2.g, b2: c2.b,
        grav: o.grav ?? (o.g ? -o.g : 0), /* V30: g, 22 yerde yazılıp hiç okunmuyordu: parçalar düşmüyordu */ drag: o.drag ?? 1.5, a: (o.a ?? 1) * (this.soluk ?? 1), f: o.f ?? T.glow, rot: o.rot ?? Math.random() * 6.28, spin: o.spin ?? (Math.random() - .5) * 2, grow: o.grow ?? (o.f === T.smoke ? 2.2 : .5), fo: o.fo ?? 1, fin: o.fin || 0 });
    }
  }
  // hazır karışımlar
  fire(x, y, z, k = 1, o = {}) { this.emit(x, y, z, { n: 6 * k, f: T.flame, c: 0xfff0b0, c2: 0xff2200, sp: .8 * k, up: 2.2 * k, life: .55, s: .5 * k, grow: .3, spin: 1, spread: .3 * k, ...o }); this.emit(x, y + .4, z, { n: 2 * k, f: T.smoke, blend: 'alpha', c: 0x3a3028, c2: 0x111111, sp: .5, up: 2 * k, life: 1.2, s: .6 * k, a: .5, fin: .2 }); if (Math.random() < .6) this.emit(x, y, z, { n: 2, f: T.ember, c: 0xffcc66, c2: 0xff3300, sp: 2 * k, up: 4 * k, life: .9, s: .1, grav: 2, drag: .6 }); }
  sparks(x, y, z, c = 0xffd080, n = 10, sp = 6) { this.emit(x, y, z, { n, f: T.spark, c: 0xffffff, c2: c, sp, up: sp * .6, life: .3, s: .35, grav: -14, drag: 3 }); this.emit(x, y, z, { n: 1, f: T.star, c, sp: 0, up: 0, life: .12, s: 1.6, grow: 1.6, spin: 0 }); }
  dust(x, z, r = 1, n = 8) { this.emit(x, .3, z, { n, f: T.smoke, blend: 'alpha', c: 0x8a7a68, c2: 0x5a4c40, sp: 2.2 * r, up: 1, life: 1, s: .7 * r, a: .45, drag: 2.5, spread: r * .5 }); }
  light(x, z, color, intensity = 3, dist = 9, dur = .3, y = 1.5, follow = null) {
    if (!this.lightsOn) return null; const act = this.lights.filter(o => o.l.visible); if (!act.length) return null; const o = act.reduce((a, b) => a.t < b.t ? a : b);
    o.l.color.setHex(color); o.l.position.set(x, y, z); o.l.distance = dist; o.base = intensity; o.t = dur; o.d = dur; o.follow = follow; return o;
  }
  // yere yatay doku (yanık, çatlak, kan, rün) — kalıcı izler yavaşça kaybolur
  decal(x, z, r, tile, { dur = 6, color = 0xffffff, add = false, opacity = 1, spin = 0, grow = 0, y = .03 } = {}) {
    if (add && tile === T.crack) return this.korCatlak(x, z, r, color, dur, opacity); /* çatlak karesi siyahtır: toplamalı çizimde hiç görünmüyordu */
    if (!add) { const gr = renkIz(color); if (tile === T.scorch) { damga(gr === 'zehir' || gr === 'buz' ? gr : 'kor', x, z, r * .95, .5 + .4 * opacity); return new THREE.Object3D(); } /* v29: çıkartma değil, zemin yanar */ if (tile === T.blood) damga(gr === 'zehir' ? gr : 'kan', x, z, r * .8, .6 * opacity); if (tile === T.crack) damga(gr === 'buz' ? gr : 'toprak', x, z, r * .85, .7 * opacity); }
    if (tile === T.rune && add) { const q = new THREE.Color(color), h = q.getHSL({}); color = q.setHSL(h.s < .12 ? .6 : h.h, Math.max(.72, h.s), Math.min(.3, h.l)); opacity *= .6; } // mühür: beyaz damga değil, elementin koyu közü
    const bl = tile === T.blood && !add; if (bl) { color = new THREE.Color(color).multiply(new THREE.Color(.34, .2, .16)); opacity *= .86; } // v27: ışıksız kırmızı pembe boya gibi duruyordu → kurumuş koyu kan
    const m = new THREE.Mesh(this.plane, new THREE.MeshBasicMaterial({ map: this.tile(tile), color, fog: !bl, transparent: true, opacity, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = Math.random() * 6.28; m.position.set(x, y + this.decals.length * .0005, z); m.scale.setScalar(r); m.renderOrder = 1; this.scene.add(m);
    const o = { m, t: 0, d: dur, upd: (o, k, dt) => { m.material.opacity = opacity * (k < .7 ? 1 : 1 - (k - .7) / .3); if (spin) m.rotation.z += spin * dt; if (grow) m.scale.setScalar(r * (1 + grow * k)); } };
    this.objs.push(o); if (!add) { this.decals.push(o); if (this.decals.length > [12, 18, 30, 40][this.q ?? 2]) { const old = this.decals.shift(); old.t = Math.max(old.t, old.d * .9); } } return m;
  }
  /** v31 gökten gelen kendi vuruşumuz: yerde büyüyüp koyulaşan gölge + içten kızaran çatlak (saydam küre değil) */
  /** parlayan çatlak: gelis ile aynı kırık çizgi, gölgesiz; açılır, kor gibi söner */
  korCatlak(x, z, r, color, dur, op) { const m = this.gelis(x, z, r, dur), u = m.material.uniforms, c = new THREE.Color(color), t = 1.05 / Math.max(c.r, c.g, c.b, .05); u.gr.value.copy(c).multiplyScalar(t); u.gl.value = 0; const o = this.objs[this.objs.length - 1]; o.upd = (o, k) => { u.k.value = Math.min(1, .45 + o.t * 4); u.op.value = op * .75 * (1 - k) * (1 - k); }; return m; }
  gelis(x, z, r, dur) {
    const P = this.gelisP ||= [], m = P.pop() || new THREE.Mesh(this.plane, gelisMat().clone()), mt = m.material; mt.uniforms.k.value = 0; mt.uniforms.gr.value.setRGB(1.25, .26, .03); mt.uniforms.op.value = mt.uniforms.gl.value = 1; mt.uniforms.sd.value = Math.random() * 40; mt.uniforms.r.value = r; m.rotation.x = -Math.PI / 2; m.position.set(x, .05, z); m.scale.setScalar(r); m.renderOrder = 1; this.scene.add(m);
    this.objs.push({ m, t: 0, d: dur, keepMat: 1, dispose: () => P.push(m), upd: (o, k) => { mt.uniforms.k.value = k; } }); return m; }
  /** v11 hacimli şok dalgası: yerden yükselen, dışa genişleyen ışık duvarı (nova/deprem/patlama) */
  shockwave(x, z, r, color, dur = .5, h = 1.6) {
    if (this.dup('sw', x, z, r * .25, 120)) return; damga(renkIz(color), x, z, r * .8, .5); if (r >= 4) this.onDalga?.(x, z, r, dur); // v29: hava bükülmesi (goruntu29)
    if (this.objs.reduce((a, o) => a + !!o.sw, 0) >= [4, 6, 8, 10][this.q ?? 2]) return; // sürü patlamasında ekran halka dolmasın
    this.swGeo ||= new THREE.CylinderGeometry(1.16, .96, 1, 56, 1, true).translate(0, .5, 0);
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, uniforms: { c: { value: (q => { const h = q.getHSL({}); return q.setHSL(h.s < .12 ? .075 : h.h, Math.max(.7, h.s), Math.min(.3, h.l)); })(new THREE.Color(color)) }, o: { value: 1 }, k: { value: 0 }, nt: { value: noiseTex() }, sd: { value: Math.random() * 9 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      // v25: camsı parlak silindir yerine yerden kopan toz + kor perdesi (gürültüyle aşınır)
      fragmentShader: 'uniform vec3 c; uniform float o, k, sd; uniform sampler2D nt; varying vec2 vUv; void main(){ float y = clamp(vUv.y, 0., 1.); float n = texture2D(nt, vec2(vUv.x * 4., y * .22 - k * .3 + sd)).r * .55 + texture2D(nt, vec2(vUv.x * 13., y * .6 - k * .8 + sd)).g * .45; float d = smoothstep(.0, .6, (1. - y) * smoothstep(0., .12, y + .03) * 1.15 - n * (.95 + k * .8) + .12); float e = smoothstep(.35, .95, d) * (1. - k); float a = d * .42 * o; gl_FragColor = vec4((c * e * 1.1 + mix(vec3(.10, .085, .07), c * .25, .3) * d * .42) * clamp(o, 0., 1.), clamp(a, 0., 1.)); }' });
    const m = new THREE.Mesh(this.swGeo, mat); m.position.set(x, .02, z); this.scene.add(m);
    this.objs.push({ m, sw: 1, t: 0, d: dur, upd: (o, k) => { const e = 1 - Math.pow(1 - k, 3), rr = .3 + r * e; m.scale.set(rr, h * (1 - k * .6), rr); mat.uniforms.o.value = Math.pow(1 - k, 1.1); mat.uniforms.k.value = k; } });
  }
  ring(x, z, r, color, dur = .45, filled = false, y = .08) { if (!filled) return this.sweep(x, z, 0, r, 6.29, color, dur * 1.25, y);
    const m = new THREE.Mesh(this.plane, new THREE.MeshBasicMaterial({ map: this.tile(T.glow), color, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.scale.setScalar(.2); this.scene.add(m);
    this.objs.push({ m, t: 0, d: dur, upd: (o, k) => { m.scale.setScalar(Math.max(.05, r * (.4 + .6 * k))); m.material.opacity = (1 - k) * .45; } });
  }
  /** v27 yayılan güç: ince parlak çember yerine yırtık kenarlı şok dalgası (arc ≥ 6.28) ya da öne akan nefes yelpazesi */
  sweep(x, z, a, r, arc, color, dur = .5, y = .08) {
    const P = this._sw ||= [], m = P.pop() || new THREE.Mesh(this.plane, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, col: { value: new THREE.Color() }, arc: { value: 0 }, sd: { value: 0 } },
      vertexShader: 'varying vec2 v; void main(){ v = (uv * 2. - 1.) * 1.15; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 v; uniform float k, arc, sd; uniform vec3 col;
        float h(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
        void main(){ float d = length(v); if (d > 1.14) discard; vec2 q = v / max(d, 1e-4); bool fan = arc < 3.1; float an = atan(v.y, v.x), e = 1. - pow(1. - k, 2.6), ed = n(q * 3.2 + sd) * .6 + n(q * 9. + sd) * .4, fr = e * (fan ? .84 + ed * .3 : .93 + ed * .11);
          float st = n(vec2(d * 3.2 - k * (fan ? 7. : 3.), 0.) + q * (fan ? 7. : 5.) + sd), fi = n(vec2(d * 9. - k * 12., 3.) + q * 16. + sd);
          float back = fan ? .95 : .34, u = (fr - d) / back, body = step(0., u) * pow(max(0., 1. - u), fan ? .8 : 2.2) * smoothstep(.3, .85, st * .62 + fi * .45), rim = smoothstep(.085, 0., abs(d - fr)) * (.35 + ed);
          float s = fan ? smoothstep(arc, arc * .72, abs(an) + (st - .5) * .28) * smoothstep(.04, .2, d) : 1.; float al = (body * (fan ? 1.25 : .95) + rim * (fan ? .5 : .85)) * s * pow(1. - k, fan ? .75 : 1.1);
          gl_FragColor = vec4(min(col * al * 1.35 + vec3(1., .96, .9) * rim * s * ed * (fan ? .1 : .3) * (1. - k), vec3(1.)), 1.); }` }));
    const U = m.material.uniforms; U.k.value = 0; U.col.value.set(color); U.arc.value = arc / 2; U.sd.value = Math.random() * 40;
    m.rotation.set(-Math.PI / 2, 0, -a); m.position.set(x, y, z); m.scale.setScalar(r * 1.15); m.renderOrder = 2; this.scene.add(m); this.objs.push({ m, t: 0, d: dur, keepMat: 1, dispose: () => P.push(m), upd: (o, k) => { U.k.value = Math.min(1, k); } }); } // havuz: gölgelendirici her büyüde yeniden derlenmesin
  /** v25 tehlike alanı: düz renkli daire yerine kor çatlaklı, kenarı yanan koyu mühür (tek gölgelendirici; daire, halka ve şerit) */
  dangerMat(color, r0 = 0, len = 0, wid = 0, h = 4, ho = []) {
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, col: { value: color === 0x30ff60 ? new THREE.Color(0xbfe4ff) : new THREE.Color(color).lerp(new THREE.Color(0xb01808), .6) }, sf: { value: color === 0x30ff60 ? 1 : 0 } /* V30: kural: kor kenar = zarar, soğuk beyaz + içe akan halka = sığınak */, r0: { value: r0 }, box: { value: new THREE.Vector2(len, wid) }, wh: { value: h }, ho: { value: [0, 1, 2].map(i => new THREE.Vector3(...(ho[i] || [0, 0, 0]))) }, sd: { value: Math.random() * 50 }, rk: AYIRT, ...WALKU },
      vertexShader: 'varying vec2 v; varying vec2 w; void main(){ v = uv * 2. - 1.; vec4 p = modelMatrix * vec4(position, 1.); w = p.xz; gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: `varying vec2 v; varying vec2 w; uniform float k, r0, sd, wh, rk, sf; uniform vec3 ho[3]; uniform vec2 box; uniform vec3 col; uniform sampler2D wk; uniform vec2 ws;
        vec2 h(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.xx + p.yx) * p.xy + vec2(0., .37)); }
        float cr(vec2 p){ vec2 n = floor(p), f = fract(p); float a = 8., b = 8.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j), d = g + h(n + g) - f; float q = length(d); if (q < a) { b = a; a = q; } else b = min(b, q); } return b - a; }
        void main(){ if (texture2D(wk, w * ws).r < .4) discard; float d, e, g; if (box.x > 0.) { d = max(abs(v.x) * box.x, 0.) ; e = min(box.x * (1. - abs(v.x)), box.y * (1. - abs(v.y))); g = step((v.x + 1.) * .5, k); }
          else { d = length(v); if (d > 1. || d < r0) discard; e = min(1. - d, r0 > 0. ? d - r0 : 9.) * box.y; g = step(r0 + (1. - r0) * k, d) < .5 ? 1. : 0.;
            if (wh < 3.2) { float q = wh - abs(atan(v.y, v.x)); if (q < 0.) discard; e = min(e, q < 1.57 ? d * sin(q) * box.y : 9.); }
            for (int i = 0; i < 3; i++) if (ho[i].z > 0.) { float q = distance(v, ho[i].xy) - ho[i].z; if (q < 0.) discard; e = min(e, q * box.y); } }
          vec2 cw = w * 1.15 + .26 * sin(w.yx * 2.7 + sd) + .12 * sin(w.yx * 6.1 + sd * 1.7) + .05 * sin(w.yx * 14.3); float c = 1. - smoothstep(.0, .05 + .07 * (.5 + .5 * sin(w.x * 1.9 + w.y * 2.3 + sd)), cr(cw + sd)), /* v27: petek köşeleri yerine kıvrımlı, kalınlığı değişen çatlak */ rim = exp(-e * 9.), in2 = exp(-e * 1.4);
          float a = rim * .95 + in2 * .2 + c * (.18 + .75 * g * (.4 + k)) + .16 + g * .1; vec3 q = col * (rim * .5 + c * g * 1.8 + .22 + in2 * .35); q += vec3(1.25, .30, .07) * rim + vec3(1., .55, .2) * c * g * k * .5; if (sf > .5) { float ak = smoothstep(.72, 1., sin(d * box.y * 5. + k * 46.)); a = rim * .95 + ak * .30 + .07; q = col * (rim * 1.5 + ak * .9 + .25); }
          if (sf > 1.5) { float ks = smoothstep(.35, .5, sin(atan(v.y, v.x) * 14. + sd)); a = exp(-e * 16.) * (.25 + .45 * ks) + in2 * .1 * g + .03; q = mix(col, vec3(1.), .15) * .9; }
          if (rk > .5) { float cz = step(.5, fract((w.x + w.y) * 1.1)), bk = step(e, .13), sk = step(e, .24) * (1. - bk); q = mix(mix(vec3(.02), vec3(1., .78, .05), cz), vec3(1.6), bk); q = mix(q, vec3(0.), sk); a = max(max(bk, sk) * .95, g * .62 + .16); } gl_FragColor = vec4(q, min(a, .95) * smoothstep(0., .08, k)); }` });
  }
  warn(x, z, r, dur, color = 0xff2200) { this.ringWarn(x, z, 0, r, dur, color); }
  /** V30 oyuncunun kendi yer becerisi: düşman tehlikesiyle karışmasın diye ince, kesik, becerinin renginde halka (kor kenar yalnız düşmanın) */
  dost(x, z, r, dur, color) { this.ringWarn(x, z, 0, r, dur, color, 1); }
  ringWarn(x, z, r0, r, dur, color = 0xff2200, dost = 0) {
    const mt = this.dangerMat(color, r0 / r, 0, r); if (!dost) this.onUyari?.(x, z, r, dur); if (dost) { mt.uniforms.sf.value = 2; mt.uniforms.col.value.set(color); } const m = new THREE.Mesh(this.plane, mt); m.rotation.x = -Math.PI / 2; m.position.set(x, .06, z); m.scale.setScalar(r * 2 / this.plane.parameters.width); this.scene.add(m);
    this.objs.push({ m, t: 0, d: dur, upd: (o, k) => { mt.uniforms.k.value = k; } });
  }
  /** v25 boss hamlesi: daire/halka/dilim/şerit, güvenli delikli daire; stay: vuruştan sonra yanan zemin */
  shape(q, dur, c, stay) {
    if (q.s === 'l') return this.line(q.x, q.y, q.a, q.l, dur, q.w, c);
    this.onUyari?.(q.x, q.y, q.r, dur); const mt = this.dangerMat(c, (q.r0 || 0) / q.r, 0, q.r, q.s === 'w' ? q.h : 4, (q.ho || []).map(([x, y, r]) => [(x - q.x) / q.r, -(y - q.y) / q.r, r / q.r])), m = new THREE.Mesh(this.plane, mt);
    m.rotation.x = -Math.PI / 2; if (q.s === 'w') m.rotation.z = -q.a; m.position.set(q.x, .065, q.y); m.scale.setScalar(q.r * 2 / this.plane.parameters.width); this.scene.add(m);
    this.objs.push({ m, t: 0, d: dur, upd: (o, k) => { mt.uniforms.k.value = stay ? 1 - k * .6 : k; } });
  }
  /** v27 dönen iki ateş kolu (Gorvan'ın köz çarkı): sunucuyla aynı açı formülü */
  wheel(x, z, a0, v, L, w, dur, rev) {
    const g = new THREE.Group(), mt = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, o: { value: 0 }, nt: { value: streakTex() } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec2 v; uniform float t, o; uniform sampler2D nt; void main(){ float n = texture2D(nt, vec2(v.x * 1.4 - t * .5, v.y * .6 + t * .13)).r, n2 = texture2D(nt, vec2(v.x * 3.1 + t * .3, v.y * 1.3)).r; float e = 1. - abs(v.y * 2. - 1.); float f = smoothstep(.12, .95, e * (.75 + n * .9)) * (.55 + n2 * .8) * smoothstep(1., .9, v.x) * smoothstep(.06, .14, v.x); gl_FragColor = vec4(mix(vec3(.75, .08, .01), vec3(1., .62, .2), f * f) * f * 1.5 * o, 1.); }' });
    for (const s of [0, Math.PI]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(L, w * 1.5), mt), q = new THREE.Group(); m.userData.ownGeo = 1; m.rotation.x = -Math.PI / 2; m.position.set(L / 2, .09, 0); q.rotation.y = -s; q.add(m); g.add(q); }
    g.position.set(x, 0, z); this.scene.add(g); let acc = 0; const h = (rev || 6.3) - 1.6;
    this.objs.push({ m: g, t: 0, d: dur, upd: (o, k, dt) => { const u = Math.max(0, o.t - 1.6), a = a0 + v * (u < h ? u : h - (u - h)), on = o.t > 1.6; g.rotation.y = -a; mt.uniforms.t.value = o.t; mt.uniforms.o.value = on ? Math.min(1, (dur - o.t) * 2) : .22 + .18 * Math.sin(o.t * 12); if (!on) return; acc += dt; if (acc < .045) return; acc = 0;
      for (const s of [0, Math.PI]) for (let i = 0; i < (this.q > 1 ? 4 : 2); i++) { const r = 1.5 + Math.random() * (L - 1.8), c = a + s; this.fire(x + Math.cos(c) * r, .25, z + Math.sin(c) * r, .8 + Math.random() * .6, { sp: .4 }); } } });
  }
  stuck(x, z) { this.debris(x, z, 10, 1.6); this.decal(x, z, 2.2, T.crack, { dur: 9, opacity: .95 }); this.emit(x, .4, z, { n: 16, f: T.spark, c: 0xffe0b0, c2: 0xc05010, sp: 6, up: 5, life: .45, s: .35, grav: -16 }); }
  gore(x, z) { this.emit(x, 1.4, z, { n: 26, f: T.glow, blend: 'alpha', c: 0x7a0a0c, c2: 0x2a0204, sp: 3, up: 3, life: .8, s: .28, grav: -12 }); }
  /** v27 boss açık: ayağının çevresinde daralan altın halka — vurma vakti */
  openMark(get, dur) { const m = new THREE.Mesh(this.plane, new THREE.MeshBasicMaterial({ map: this.tile(T.wave), color: 0xe08a30, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.rotation.x = -Math.PI / 2; this.scene.add(m);
    this.objs.push({ m, t: 0, d: dur, upd: (o, k) => { const e = get(); if (!e) { m.visible = false; return; } m.position.set(e.x, .1, e.y); m.scale.setScalar(4.2 - 1.6 * k + Math.sin(o.t * 9) * .08); m.material.opacity = Math.min(1, o.t * 6) * (1 - k * .5) * .5; } }); }
  /** v27 kanca: zincir uçar, geri döner */
  hook(x, z, a, l) { const n = Math.max(6, l * 2.2 | 0), im = new THREE.InstancedMesh(new THREE.TorusGeometry(.17, .05, 6, 10), new THREE.MeshStandardMaterial({ color: 0x4a4440, metalness: .85, roughness: .5 }), n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S1 = new THREE.Vector3(1.5, 1, 1); im.frustumCulled = false; im.userData.ownGeo = 1; this.scene.add(im);
    this.objs.push({ m: im, t: 0, d: .55, upd: (o, k) => { const R = l * (k < .3 ? k / .3 : 1 - (k - .3) / .7); for (let i = 0; i < n; i++) { const r = Math.min(R, i / n * l); P.set(x + Math.cos(a) * r, 1.2 + Math.sin(i * .7 + k * 9) * .06, z + Math.sin(a) * r); Q.setFromEuler(E.set(i % 2 ? 1.57 : 0, -a, 0)); M.compose(P, Q, S1); im.setMatrixAt(i, M); } im.instanceMatrix.needsUpdate = true; } }); this.emit(x + Math.cos(a) * l, 1, z + Math.sin(a) * l, { n: 14, f: T.spark, c: 0xffd8a0, c2: 0xaa3010, sp: 5, up: 3, life: .35, s: .3, grav: -12 }); }
  line(x, z, a, l, dur, w = 1.1, c = 0xff2200) {
    this.onUyari?.(x, z, l, dur); const mt = this.dangerMat(c, 0, l / 2, w), m = new THREE.Mesh(new THREE.PlaneGeometry(l, w * 2), mt); m.userData.ownGeo = 1;
    m.rotation.x = -Math.PI / 2; m.rotation.z = -a; m.position.set(x + Math.cos(a) * l / 2, .07, z + Math.sin(a) * l / 2); this.scene.add(m);
    this.objs.push({ m, t: 0, d: dur, upd: (o, k) => { mt.uniforms.k.value = k; } });
  }
  /** kılıç/balta izi: a = bakış açısı (dünya, x-z), arc = yay genişliği */
  slash(x, z, a, r, arc, color, { y = 1.05, dur = .22, tilt = 0, reverse = false } = {}) {
    const g = slashGeo(r * .35, r, arc), mat = new THREE.ShaderMaterial({ vertexShader: SLASH_VS, fragmentShader: SLASH_FS, uniforms: { uC: { value: new THREE.Color(color) }, uP: { value: 0 }, uO: { value: 1 }, uN: { value: streakTex() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.rotation.order = 'YXZ'; m.rotation.y = -a + (reverse ? Math.PI : 0); m.rotation.x = tilt; if (reverse) m.scale.x = -1; this.scene.add(m);
    this.objs.push({ m, t: 0, d: dur + .12, upd: (o, k) => { const p = Math.min(1.9, o.t / dur * 1.9); mat.uniforms.uP.value = p; mat.uniforms.uO.value = o.t > dur ? Math.max(0, 1 - (o.t - dur) / .12) : 1; }, dispose: () => g.dispose() });
  }
  pillar(x, z, r, h, color, dur = .7) {
    const nP = this.objs.reduce((a, o) => a + !!o.pil, 0); if (nP > 6) return; const dim = 1 / (1 + nP * .22); // çok huzme üst üste binip ekranı beyazlatmasın
    this.decal(x, z, r * 2.6, T.glow, { dur, color, add: true, opacity: .45 * dim });
    const mat = new THREE.ShaderMaterial({ vertexShader: PIL_VS, fragmentShader: PIL_FS, uniforms: { uC: { value: new THREE.Color(color) }, uO: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const m = new THREE.Mesh(this.pil, mat); m.frustumCulled = false; m.position.set(x, 0, z); m.scale.set(r, h, r); this.scene.add(m);
    this.objs.push({ m, pil: 1, t: 0, d: dur, upd: (o, k) => { mat.uniforms.uO.value = (1 - k) * Math.min(1, k * 8) * dim; m.scale.set(r * (1 - k * .5), h * (.6 + k * .4), r * (1 - k * .5)); } });
  }
  iceSpikes(x, z, r, n = 12) {
    damga('buz', x, z, r * .9, .85);
    for (let i = 0; i < n * Math.max(.6, this.mul); i++) {
      const a = i / n * 6.28 + Math.random() * .3, rr = r * (.55 + Math.random() * .45), m = new THREE.Mesh(this.cone, this.iceMat);
      m.position.set(x + Math.cos(a) * rr, 0, z + Math.sin(a) * rr); m.rotation.set(Math.sin(a) * (.25 + Math.random() * .35), Math.random() * 6.28, -Math.cos(a) * (.25 + Math.random() * .35)); const h = .5 + Math.random() * 1.1; m.scale.set(1, .01, 1); this.scene.add(m);
      const d = .9 + Math.random() * .3, dl = i / n * .12;
      this.objs.push({ m, t: -dl, d, upd: (o, k) => { const t = o.t; m.scale.set(1, t < .08 ? Math.max(.01, h * t / .08) : t > d - .2 ? Math.max(.01, h * (d - t) / .2) : h, 1);
        if (t > d - .2 && !o.br) { o.br = 1; this.emit(m.position.x, .5, m.position.z, { n: 4, f: T.shard, c: 0xe0f4ff, sp: 3, up: 3, life: .5, s: .25, grav: -14 }); } }, keepMat: true });
    }
  }
  debris(x, z, n = 8, sp = 6) {
    this.phys.burst('rock', x, z, Math.ceil(n * this.mul), { sp, up: 6, y: .2, r: .5, size: 1.15 });
  }
  cloud(x, z, r, dur, color, kind) {
    const disc = this.decal(x, z, r * 1.05, kind === 'rain' ? T.ring : kind === 'fire' ? T.rune : T.glow, { dur, color, add: true, opacity: kind === 'fire' ? .5 : .35, spin: kind === 'fire' ? .4 : 0 });
    let acc = 0;
    this.objs.push({ m: new THREE.Object3D(), t: 0, d: dur, upd: (o, k, dt) => {
      acc += dt;
      if (acc > .05) { acc = 0; const a = Math.random() * 6.28, rr = Math.sqrt(Math.random()) * r;
        if (kind === 'fire' && Math.random() < .18) this.flip('fire', x + Math.cos(a) * rr, .9, z + Math.sin(a) * rr, 1.6 + Math.random(), 1.2, { tall: 1.3 });
        if (kind === 'fire') { this.emit(x + Math.cos(a) * rr, 9, z + Math.sin(a) * rr, { n: 1, f: T.flame, c: 0xffd080, c2: 0xff3300, vy: -22, sp: 0, up: 0, life: .4, s: .8, drag: 0 }); if (Math.random() < .5) { this.fire(x + Math.cos(a) * rr, .2, z + Math.sin(a) * rr, .6); this.decal(x + Math.cos(a) * rr, z + Math.sin(a) * rr, .6, T.scorch, { dur: 3, opacity: .6 }); } }
        else if (kind === 'rain') { this.emit(x + Math.cos(a) * rr, 7, z + Math.sin(a) * rr, { n: 2, f: T.spark, rot: Math.PI / 2, spin: 0, c: 0xffffff, c2: color, vy: -30, sp: 0, up: 0, life: .24, s: .5, drag: 0 }); if (Math.random() < .4) this.sparks(x + Math.cos(a) * rr, .2, z + Math.sin(a) * rr, color, 3, 3); }
        else { this.emit(x + Math.cos(a) * rr, .4, z + Math.sin(a) * rr, { n: 2, f: T.smoke, blend: 'alpha', c: color, c2: 0x203010, sp: .3, up: .6, life: 1.6, s: .9, drag: .5, a: .55, fin: .25 }); if (Math.random() < .3) this.emit(x + Math.cos(a) * rr, .3, z + Math.sin(a) * rr, { n: 1, f: T.ember, c: color, sp: .2, up: 1.5, life: 1, s: .12 }); }
      } } });
  }
  bolt(x, z, color = 0xaaccff) {
    const X = x + (Math.random() - .5) * 3, pts = this.arcLine(X, z, x, z, color, 14, .9, .11, .34, .05); this.arcLine(X, z, x, z, color, 14, 1.3, .05, .2, .05); for (let b = 0; b < 3; b++) { const a = Math.random() * 6.283, r = 1.2 + Math.random() * 1.2; this.arcLine(x, z, x + Math.cos(a) * r, z + Math.sin(a) * r, color, .12, .5, .04, .26); }
    for (let i = 0; i < pts.length; i += 6) { const p = pts[i]; this.emit(p.x, p.y, p.z, { n: 1, f: T.glow, c: color, sp: 0, up: 0, life: .22, s: 1.1, grow: 1, a: .5 }); }
    this.light(x, z, 0xaaccff, 10, 18, .3, 4); this.sparks(x, .3, z, color, 18, 6); this.decal(x, z, 1.6, T.scorch, { dur: 5, opacity: .8 }); this.ring(x, z, 2.5, color, .3);
  }
  /** tas: kor kabuklu kaya ağı (kit28 rockG/rockM) — eskisi düz sarı küreydi */
  meteor(x, z, delay, r, tas) {
    const m = tas; m.scale.setScalar(Math.min(.95, .3 + r * .2)); m.rotation.set(Math.random() * 6, Math.random() * 6, 0); this.scene.add(m);
    const L = this.light(x, z, 0xff6622, 6, 14, delay + .1, 6);
    this.objs.push({ m, t: 0, d: delay, keepMat: 1, upd: (o, k, dt) => { m.rotation.x += dt * 7; m.rotation.y += dt * 4; m.position.set(x - 8 * (1 - k), 22 * (1 - k) + .5, z - 4 * (1 - k)); if (L) L.l.position.copy(m.position);
      if (m.position.y < 9) this.fire(m.position.x, m.position.y, m.position.z, .8, { up: .5, sp: .5, life: .3 }); this.emit(m.position.x, m.position.y, m.position.z, { n: 1, f: T.ember, c: 0xffa050, sp: 1.6, up: 1, life: .6, s: .16 }); } });
  }
  proj(id, x, z, vx, vz, color, size, life, kind, el) {
    let mesh; const arrow = kind === 'arrow' || kind === 'multishot' || size <= .25;
    if (arrow) { if (!this.arrG) { const sh = new THREE.CylinderGeometry(.013, .013, .86, 5), hd = new THREE.ConeGeometry(.034, .13, 4).translate(0, .48, 0), P = []; for (const a of [0, 2.09, 4.19]) { const c = Math.cos(a) * .06, z = Math.sin(a) * .06; P.push(0, -.42, 0, c, -.44, z, c * .9, -.28, z * .9, 0, -.42, 0, c * .9, -.28, z * .9, 0, -.22, 0); } const ft = new THREE.BufferGeometry(); ft.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const col = (g, c) => { g = g.index ? g.toNonIndexed() : g; for (const k in g.attributes) if (k !== 'position') g.deleteAttribute(k); const n = g.attributes.position.count, A = new Float32Array(n * 3), q = new THREE.Color(c); for (let i = 0; i < n; i++) q.toArray(A, i * 3); g.setAttribute('color', new THREE.BufferAttribute(A, 3)); return g; }; const L = [col(sh, 0x5a4128), col(hd, 0x8a8a90), col(ft, 0x9a8c78)], n = L.reduce((s, g) => s + g.attributes.position.count, 0), G = new THREE.BufferGeometry(); for (const k of ['position', 'color']) { const A = new Float32Array(n * 3); let o = 0; for (const g of L) { A.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } G.setAttribute(k, new THREE.BufferAttribute(A, 3)); } this.arrG = G; this.arrM = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }); } mesh = new THREE.Mesh(this.arrG, this.arrM); mesh.rotation.order = 'YXZ'; mesh.rotation.y = -Math.atan2(vz, vx) + Math.PI / 2; mesh.rotation.x = Math.PI / 2; }
    else { mesh = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tile(T.glow), color, blending: THREE.AdditiveBlending, depthWrite: false })); mesh.scale.setScalar(size * 3.2); mesh.material.opacity = .85; const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tile(T.star), color: new THREE.Color(color).lerp(new THREE.Color(0xffffff), .28), /* v20: beyaz leke değil, renkli çekirdek */ blending: THREE.AdditiveBlending, depthWrite: false })); core.scale.setScalar(.45); mesh.add(core); }
    if (el === 'earth' && !arrow) { this.scene.remove(mesh); mesh = new THREE.Mesh(this.rockG ||= new THREE.DodecahedronGeometry(1, 0), this.rockM ||= new THREE.MeshStandardMaterial({ color: 0x7a6248, roughness: .95, flatShading: true })); mesh.scale.setScalar(size * 1.1); mesh.userData.spin = 1; } // v20.1 toprak mermisi = dönen kaya
    if (!arrow && mesh.isSprite && (kind === 'fireball' || kind === 'firebolt' || ((color >> 16) & 255) > 0xc0 && (color & 255) < 0x60)) { const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tile(T.flame), color: 0xff7a30, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .8 })); fl.scale.setScalar(.75); mesh.add(fl); mesh.userData.fl = fl; } // v11 dönen alev çekirdeği
    mesh.position.set(x, 1.2, z); this.scene.add(mesh);
    const fire = el ? el === 'fire' && !arrow : kind === 'firebolt' || kind === 'fireball' || (!arrow && (color & 0xff0000) >> 16 > 0xc0 && (color & 0xff) < 0x60), frost = el ? el === 'cold' && !arrow : !arrow && (color & 0xff) > 0xd0 && (color >> 16) < 0xb0;
    const L = !arrow && this.q >= 2 ? this.light(x, z, color, size > .45 ? 4 : 2.5, 7, life + .2, 1.2) : null;
    this.projs.set(id, { mesh, vx, vz, life, color, size, arrow, fire, frost, L, kind, el });
  }
  projEnd(id, x, z) {
    const p = this.projs.get(id); if (!p) return; this.scene.remove(p.mesh); if (p.L) { p.L.t = Math.min(p.L.t, .12); p.L.d = .12; } this.projs.delete(id);
    if (p.arrow) { this.sparks(x, 1.1, z, p.color, 4, 3); return; }
    if (p.fire) { this.fire(x, 1, z, 2); this.emit(x, 1, z, { n: 1, f: T.star, c: p.color, sp: 0, up: 0, life: .15, s: 3, grow: 1.5 }); this.decal(x, z, .9 + p.size, T.scorch, { dur: 4, opacity: .7 }); }
    else if (p.frost) { this.emit(x, 1.1, z, { n: 10, f: T.shard, c: 0xffffff, c2: p.color, sp: 4, up: 3, life: .5, s: .3, grav: -12 }); this.emit(x, 1, z, { n: 4, f: T.smoke, blend: 'alpha', c: 0xd8f0ff, sp: 1, up: .5, life: .8, s: .6, a: .5 }); }
    else if (p.el && p.el !== 'phys') this.elemFx(x, 1.1, z, p.el, 1.5); else this.sparks(x, 1.1, z, p.color, 10, 4);
    this.emit(x, 1.1, z, { n: 1, f: T.glow, c: p.color, sp: 0, up: 0, life: .2, s: 2.5, grow: 1.4 }); this.light(x, z, p.color, 5, 7, .2, 1.2); this.emit(x, .9, z, { n: 6, f: T.ember, c: p.color, sp: 3, up: 3.5, life: .7, s: .14, grav: -9, drag: .8 });
  }
  // v22 kendi flipbook dokularımız (tools/gt/flipbook.py; 8x8 kare): 'fire' döngülü alev, 'boom' patlama, 'smoke' duman
  /** v25 hacimli ateş/duman: gürültüyle aşınan yoğunluk alanı, sıcaklık rengine göre kor → alev → kara duman (tek geçişte hem parlar hem arkasını örter). 'boom' patlama, 'smoke' duman, 'fire' sürekli alev */
  /** v25: aynı anda aynı yerde doğan eş süs efekti gözle ayırt edilmez ama GPU'da tam maliyetlidir → teke iner; toplam süs efekti kaliteye göre sınırlı. Uyarı işaretleri buradan geçmez */
  dup(key, x, z, R, ms) { const now = performance.now(), L = this._dup ||= []; while (L.length && now - L[0].t > 250) L.shift(); if (this.objs.length > [30, 60, 110, 160][this.q ?? 2]) return true; for (const e of L) if (e.key === key && now - e.t < ms && Math.hypot(e.x - x, e.z - z) < R) return true; L.push({ key, x, z, t: now }); return false; }
  flip(name, x, y, z, size, dur, o = {}) {
    if (name === 'boom' && y < 2.2) damga('kor', x, z, size * .5, .6);
    if (this.dup(name, x, z, size * .22, 110)) return;
    if (name === 'boom' && o.color != null) { const q = new THREE.Color(o.color), h = q.getHSL({}); if (h.l > .6 || h.s < .35) o = { ...o, color: q.setHSL(h.s < .12 ? .07 : h.h, Math.min(.75, h.s + .15), Math.min(h.l, .46)).getHex() }; } // soluk renkler krem bulut değil kor/toz olur
    const ov = this.vols = (this.vols || []).filter(v => v.e > performance.now()), near = ov.filter(v => Math.hypot(v.x - x, v.z - z) < (v.s + size) * .4).length; if (near >= 4) return; ov.push({ x, z, s: size, e: performance.now() + dur * 700 }); o = { ...o, opacity: (o.opacity ?? 1) * Math.min(1, Math.max(.5, 4.2 / size)) * [1, .8, .62, .5][near] }; // okunurluk: üst üste binen alev/duman canavarı ve uyarı işaretini örtemez
    if (this.q < 1 && name !== 'boom') return; const kind = name === 'boom' ? 0 : name === 'smoke' ? 1 : 2, c = new THREE.Color(o.color ?? (kind === 1 ? 0x2a2420 : 0xff5a14)).lerp(new THREE.Color(0x5a5048), kind === 0 ? .22 : 0), hot = c.clone().lerp(new THREE.Color(0xffb066), kind === 1 ? 0 : .5);
    this.volGeo ||= new THREE.PlaneGeometry(1, 1); this.volBase ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: {},
      vertexShader: 'uniform vec2 sz; varying vec2 p; void main(){ p = uv * 2. - 1.; vec4 m = modelViewMatrix * vec4(0., 0., 0., 1.); m.xy += position.xy * sz; m.z += min(sz.x * .22, 1.2); gl_Position = projectionMatrix * m; }',
      fragmentShader: `varying vec2 p; uniform sampler2D nt; uniform float k, t, sd, op; uniform int kind; uniform vec3 c, hot;
        void main(){ vec2 q = p; float ang = kind == 2 ? 0. : sd; q = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * q; vec2 fl = kind == 2 ? vec2(0., -t * .75) : -q * k * .16;
          vec2 w = texture2D(nt, q * .22 + sd + fl * .6).rg - .5; vec2 u = q * .42 + sd * 1.7 + w * .34 + fl; vec2 n2 = texture2D(nt, u).rg; float n = n2.r * .62 + texture2D(nt, u * 2.6 + w * .4 + fl).g * .38, sh = n - texture2D(nt, u + vec2(-.03, .045)).r * .62 - n2.g * .3;
          float d, dn, yh = kind == 2 ? (p.y + 1.) * .22 : 0.; if (kind == 2) { float yy = (p.y + 1.) * .5; float wd = mix(.78, .34, yy); d = abs(p.x + w.x * 1.3 * yy) / wd; dn = smoothstep(.04, .5, (1. - d * d) * (1.02 - yy) * smoothstep(0., .1, yy) * 1.25 - n * (.42 + yy * .95) + .1); }
          else { float R = kind == 0 ? .30 + .62 * (1. - pow(1. - k, 5.)) : .55 + .38 * sqrt(k); d = length(p); dn = smoothstep(.0, .34, R - d + (n - .55) * .95) * smoothstep(1., .82, d); }
          float T = kind == 0 ? dn * (1.32 - k * 2.5) + (n - .5) * 1.5 : kind == 2 ? dn * .95 + (.45 - n) * .8 - yh : 0.; float life = kind == 2 ? op : pow(1. - k, .8) * op;
          float q2 = smoothstep(.5, 1.05, T), q1 = smoothstep(.16, .85, T); /* v31: ince yer kendi renginin koyusuna iner (turuncu perde değil), yalnız çekirdek parlar */ vec3 cs = c * mix(c / max(max(c.r, c.g), max(c.b, .01)), vec3(1.), q2); vec3 fire = (kind == 0 ? cs * (q1 * q1 * 1.15) : c * smoothstep(.02, .55, T) * 1.25) + hot * smoothstep(.6, 1.2, T) * 1.05; float a = kind == 2 ? dn * .25 : dn * smoothstep(0., .12, k + (kind == 0 ? .05 : 0.)) * (kind == 0 ? .9 : .62);
          vec3 smoke = (kind == 1 ? c : mix(vec3(.022, .018, .016), c * .10, .35)) * clamp(.55 + sh * 2.6, .15, 1.7);
          gl_FragColor = vec4((fire * dn * (kind == 0 ? pow(1. - k, .6) : 1.) + smoke * a) * life, a * life); }` });
    const mat = this.volBase.clone(); if (!this.volKeep) { const U = this.volBase.uniforms = { nt: { value: noiseTex() }, k: { value: 0 }, t: { value: 0 }, sd: { value: 0 }, op: { value: 0 }, kind: { value: 0 }, c: { value: c }, hot: { value: hot }, sz: { value: new THREE.Vector2(0, 0) } }; this.volKeep = new THREE.Mesh(this.volGeo, this.volBase); this.volKeep.frustumCulled = false; this.volKeep.castShadow = false; this.scene.add(this.volKeep); } /* program canlı kalsın: her patlamada yeniden derlenmesin */ mat.uniforms = { nt: { value: noiseTex() }, k: { value: 0 }, t: { value: 0 }, sd: { value: Math.random() * 9 }, op: { value: o.opacity ?? 1 }, kind: { value: kind }, c: { value: c }, hot: { value: hot }, sz: { value: new THREE.Vector2(size, size * (o.tall || 1)) } };
    const m = new THREE.Mesh(this.volGeo, mat); m.position.set(x, y, z); m.frustumCulled = false; m.renderOrder = 3; m.userData.keepGeo = 1; this.scene.add(m);
    this.objs.push({ m, t: 0, d: dur, upd: (ob, k) => { mat.uniforms.k.value = k; mat.uniforms.t.value = ob.t; if (kind === 2) mat.uniforms.op.value = (o.opacity ?? 1) * Math.min(1, ob.t * 6, (dur - ob.t) * 3); if (o.rise) m.position.y = y + ob.t * o.rise; } });
  }
  boom(x, z, r, color, big) { this.onBlast && this.onBlast(x, z, r);
    const lc = new THREE.Color(color).lerp(new THREE.Color(0xffffff), .4).getHex(); this.emit(x, .8, z, { n: 1, f: T.star, c: lc, sp: 0, up: 0, life: .1, s: r * 1.1, grow: 1.3, spin: 0, a: .55 });
    const hot = ((color >> 16) & 255) > 180 && (color & 255) < 120;
    this.flip('boom', x, r * .42 + .35, z, r * 2.5, hot ? .95 : .7, { color: hot ? new THREE.Color(color).lerp(new THREE.Color(0xff4a08), .6).getHex() : color }); if (r >= 1.8) this.flip('smoke', x, r * .7 + .6, z, r * 2.5, 1.9, { opacity: hot ? .62 : .4, rise: .9 });
    if (hot) { for (let i = 0; i < 1 + r * .4; i++) { const a = Math.random() * 6.28, rr = Math.random() * r * .6; this.fire(x + Math.cos(a) * rr, .4, z + Math.sin(a) * rr, 1 + r * .15, { sp: r * 1.2 }); } this.decal(x, z, r * 1.1, T.scorch, { dur: 7, opacity: .85 }); }
    else { this.emit(x, .5, z, { n: 8 + r * 4, f: T.glow, c: lc, c2: color, sp: r * 2.6, up: 2.5, life: .5, s: .16, drag: 3, spread: r * .3, a: .7 }); this.decal(x, z, r * .9, T.scorch, { dur: 5, opacity: .45 }); }
    this.emit(x, .4, z, { n: 8 + r * 2, f: T.smoke, blend: 'alpha', c: 0x4a4038, c2: 0x161210, sp: r * 1.1, up: 1.5, life: 1.4, s: .6 + r * .12, a: .55, drag: 2, fin: .15 });
    this.emit(x, .3, z, { n: 6 + r * 2, f: T.spark, c: 0xffffff, c2: color, sp: r * 3, up: 6, life: .45, s: .45, grav: -16, drag: 1.5 });
    this.shockwave(x, z, r * 1.3, lc, big ? .55 : .4, big ? 2.6 : 1.4);
    if (big) { this.debris(x, z, 6 + r, r * 1.6); this.decal(x, z, r * 1.2, T.crack, { dur: 8, opacity: .9 }); this.ring(x, z, r * 1.15, new THREE.Color(color).multiplyScalar(.4).getHex(), .5); } // v29: beyaz halka ekranın yarısını örtüyordu; şimdi kendi renginde ve gerçek alan kadar
    this.light(x, z, color, big ? 10 : 6, r * 3 + 5, big ? .55 : .35);
  }
  /** vuruş: et (kan), kemik, iblis (alev) ya da büyü rengi */
  hitFx(x, y, z, kind, c, el) {
    if (el && el !== 'phys') this.elemFx(x, y, z, el, .8);
    if (kind === 'bone') { this.emit(x, y, z, { n: 6, f: T.rock, c: 0xf0e8d8, sp: 4, up: 3, life: .6, s: .18, grav: -16, spin: 8 }); this.sparks(x, y, z, 0xffffff, 3, 3); }
    else if (kind === 'fire') { this.fire(x, y, z, .8); }
    else if (kind === 'ghost') { this.emit(x, y, z, { n: 6, f: T.smoke, blend: 'alpha', c: 0xc8e0ff, sp: 2, up: 1, life: .6, s: .4, a: .5 }); }
    else { this.emit(x, y, z, { n: 7, f: T.blood, blend: 'alpha', c: 0x8a0808, c2: 0x3a0202, sp: 4, up: 3.5, life: .55, s: .22, grav: -16, spin: 3 }); if (Math.random() < .25) this.decal(x + (Math.random() - .5), z + (Math.random() - .5), .5 + Math.random() * .5, T.blood, { dur: 6, opacity: .85 }); }
    this.emit(x, y, z, { n: 1, f: T.star, c: c || 0xffe8c0, sp: 0, up: 0, life: .09, s: el && el !== 'phys' ? .8 : 1.2, grow: 1.4, spin: 0, a: .8 });
  }
  /** v16 element imzası (League VFX rehberi: element bir bakışta tanınsın; en parlak an yalnız darbe anı, sönüş düşük kontrast) */
  // ---- v18 yeni beceri görselleri ----
  /** V30 gerçek şimşek: orta noktadan bölünerek kırılan ince beyaz çekirdek + yumuşak renkli hale + yan dallar; ömrü boyunca iki kez yeniden çakar (eskisi katlanmış kâğıt şerit gibiydi) */
  arcLine(x0, z0, x1, z1, c, y = 1.2, jag = .5, w = .07, dur = .28, y1 = y) {
    const kir = (a, b, j, n) => { let L = [a, b]; for (let k = 0; k < n; k++, j *= .52) { const M = [L[0]]; for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i]; M.push([(p[0] + q[0]) / 2 + (Math.random() - .5) * j, (p[1] + q[1]) / 2 + (Math.random() - .5) * j * .8, (p[2] + q[2]) / 2 + (Math.random() - .5) * j], q); } L = M; } return L; };
    const len = Math.hypot(x1 - x0, y1 - y, z1 - z0), J = Math.min(len * .42, .35 + jag * 1.1), N = len > 6 ? 6 : len > 3 ? 5 : 4, cam = this.cam, W = Math.min(.055, Math.max(.014, w * .5)), P = [], CC = lt(c, .12), G = new THREE.BufferGeometry();
    const kur = () => { P.length = 0; const A = kir([x0, y, z0], [x1, y1, z1], J, N); P.push([A, 1]); for (let i = 0; i < 1 + (len > 2 ? 2 : 0); i++) { const k = 2 + (Math.random() * (A.length - 4) | 0), a = A[k], u = Math.random() * 6.283, l = Math.min(1.3, len * .3) * (.5 + Math.random() * .6); P.push([kir(a, [a[0] + Math.cos(u) * l, Math.max(.05, a[1] + (Math.random() - .6) * l), a[2] + Math.sin(u) * l], l * .5, 3), .5]); }
      const v = [], uv = [], ix = [], C = cam ? cam.position : { x: x0, y: 14, z: z0 + 10 }; for (const [L, m] of P) for (let i = 0; i < L.length; i++) { const p = L[Math.max(0, i - 1)], q = L[Math.min(L.length - 1, i + 1)], a = L[i], dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], ex = C.x - a[0], ey = C.y - a[1], ez = C.z - a[2]; let nx = dy * ez - dz * ey, ny = dz * ex - dx * ez, nz = dx * ey - dy * ex; const h = Math.hypot(nx, ny, nz) || 1, r = W * 7 * m * (m < 1 ? 1 - i / L.length * .8 : 1); nx *= r / h; ny *= r / h; nz *= r / h; const b = v.length / 3; v.push(a[0] + nx, a[1] + ny, a[2] + nz, a[0] - nx, a[1] - ny, a[2] - nz); uv.push(0, m, 1, m); if (i) ix.push(b - 2, b - 1, b, b - 1, b + 1, b); }
      G.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setIndex(ix); }; kur();
    const mt = (this._smk ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color() }, o: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform vec3 c; uniform float o; void main(){ float d = abs(u.x - .5) * 2.; float e = exp(-d * d * 90.), h = exp(-d * d * 7.) * (1. - d); gl_FragColor = vec4(mix(vec3(1.), c, .3) * 2.1 * e * u.y + c * (e * 1.2 + h * .7) * (.5 + .5 * u.y), o); }' })).clone(); mt.uniforms.c.value.set(CC);
    const m = new THREE.Mesh(G, mt); m.frustumCulled = false; m.renderOrder = 5; this.scene.add(m); let ck = 0;
    this.objs.push({ m, t: 0, d: dur, keepMat: 1, upd: (o, k) => { const q = k > .6 ? 2 : k > .3 ? 1 : 0; if (q !== ck) { ck = q; kur(); } mt.uniforms.o.value = (1 - k * k) * (Math.random() < .2 ? .45 : 1); }, dispose: () => { G.dispose(); mt.dispose(); } });
    return P[0][0].map(p => new THREE.Vector3(p[0], p[1], p[2]));
  }
  chain(pts, c, el) { for (let i = 1; i < pts.length; i++) { const [x0, z0] = pts[i - 1], [x1, z1] = pts[i]; const ps = this.arcLine(x0, z0, x1, z1, c, 1.2, el === 'lightning' ? .9 : .4, .06); this.arcLine(x0, z0, x1, z1, c, 1.2, .3, .03, .2); this.elemFx(x1, 1, z1, el, .8); this.emit(x1, 1.1, z1, { n: 1, f: T.glow, c, sp: 0, up: 0, life: .2, s: 1.8, grow: 1.3 }); if (i === 1) this.light(x0, z0, c, 4, 8, .2); } }
  /** v27 ışın gövdesi: düz boru yerine akan, kenarı titreyen, uçta sönen güç hattı (çapraz iki düzlem, havuzlu) */
  lance(x, z, a, l, w, c, dur) { const P = this._ln ||= []; let g = P.pop(); if (!g) { g = new THREE.Group(); const M = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, t: { value: 0 }, l: { value: 1 }, col: { value: new THREE.Color() }, sd: { value: 0 } },
        vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `varying vec2 v; uniform float k, t, l, sd; uniform vec3 col;
          float h(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
          float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
          void main(){ float x = v.x * l, y = v.y * 2. - 1., a = n(vec2(x * 1.3 - t * 15., sd)), b = n(vec2(x * 3.4 - t * 26., y * 3. + sd)); y += (a - .5) * .5 * smoothstep(0., .2, v.x);
            float open = smoothstep(0., .16, k) * pow(1. - k, .7), wd = open * (.55 + .45 * a) * smoothstep(0., .06, v.x), d = abs(y) / max(wd, .02), core = exp(-d * d * 26.), sheath = pow(max(0., 1. - d), 1.6) * (.25 + b * .9), end = smoothstep(1., .9 - b * .1, v.x);
            vec3 q = col * (sheath * .85 + core * .9) + mix(col, vec3(1.), .55) * core * core * .55; gl_FragColor = vec4(min(q * end * open * 1.25, vec3(.96)), 1.); }` });
      for (const rx of [-Math.PI / 2, 0]) { const m = new THREE.Mesh(this.plane, M); m.rotation.x = rx; m.position.x = .5; m.scale.set(.5, .5, 1); m.renderOrder = 3; m.frustumCulled = false; g.add(m); } g.userData.M = M; }
    const U = g.userData.M.uniforms; U.k.value = U.t.value = 0; U.l.value = l; U.col.value.set(c); U.sd.value = Math.random() * 40; g.position.set(x, 1.15, z); g.rotation.y = -a; g.scale.set(l, w * 2.6, w * 2.6); this.scene.add(g);
    this.objs.push({ m: g, t: 0, d: dur, keepMat: 1, dispose: () => P.push(g), upd: (o, k, dt) => { U.k.value = Math.min(1, k); U.t.value += dt; } }); }
  beam(x, z, a, l, w, c, el, dur = .25) { const ex = x + Math.cos(a) * l, ez = z + Math.sin(a) * l;
    this.lance(x + Math.cos(a) * .5, z + Math.sin(a) * .5, a, l - .5, Math.max(.55, w * .9), c, dur + .12);
    for (let i = 0; i < 10 * this.mul; i++) { const t = Math.random(); this.emit(x + (ex - x) * t, 1.15, z + (ez - z) * t, { n: 1, f: T.glow, c: lt(c, .3), c2: c, sp: .8, up: .5, life: .3, s: w * .7, a: .8 }); }
    this.elemFx(ex, 1, ez, el, .6); this.light((x + ex) / 2, (z + ez) / 2, c, 4, l * .8, dur); }
  coneFx(x, z, a, r, arc, c, el) { let hot; { const n = performance.now(); hot = n - (this._cfT || 0) < 450; this._cfT = n; /* art arda nefeste üst üste binip beyaza patlamasın */ this.sweep(x, z, a, r * 1.05, Math.min(3, arc), new THREE.Color(c).multiplyScalar(hot ? .4 : .8), .6, .12); if (!hot) this.sweep(x, z, a, r * .9, Math.min(3, arc * .75), new THREE.Color(c).multiplyScalar(.6), .5, .7); } this.slash(x, z, a, r, arc, c, { tilt: 0, dur: .3 });
    for (let i = 0; i < (hot ? 12 : 30) * this.mul; i++) { const aa = a + (Math.random() - .5) * arc, sp = r * (2 + Math.random() * 1.5); this.emit(x + Math.cos(a) * .7, 1.1, z + Math.sin(a) * .7, { n: 1, f: el === 'fire' ? T.flame : el === 'cold' ? T.shard : el === 'poison' || el === 'death' ? T.smoke : T.glow, blend: el === 'poison' || el === 'death' ? 'alpha' : undefined, c: lt(c, .3), c2: c, vx: Math.cos(aa) * sp, vz: Math.sin(aa) * sp, sp: .3, up: .4, life: .45, s: .45, drag: 1.5, a: .7 }); }
    if (!hot) this.light(x + Math.cos(a) * r * .5, z + Math.sin(a) * r * .5, c, 5, r * 1.5, .3); }
  orbit(get, r, dur, c, n, el) { let t = 0, acc = 0;
    this.objs.push({ m: new THREE.Object3D(), t: 0, d: dur, upd: (o, k, dt) => { const E = get(); if (!E) return; t += dt; acc += dt; if (acc < .035) return; acc = 0; if (el === 'fire') { for (let i = 0; i < n; i++) { const aa = t * 3.2 + i / n * 6.283, x = E.x + Math.cos(aa) * r, z = E.y + Math.sin(aa) * r; this.fire(x, 1, z, .75, { sp: .3 }); this.emit(x, 1.1, z, { n: 1, f: T.glow, c: 0xffb060, c2: c, sp: 0, up: 0, life: .16, s: .55, a: .8 }); } return; }
      for (let i = 0; i < n; i++) { const aa = t * 3.2 + i / n * 6.283, x = E.x + Math.cos(aa) * r, z = E.y + Math.sin(aa) * r; this.emit(x, 1.1, z, { n: 1, f: T.glow, c: lt(c, .35), c2: c, sp: 0, up: 0, life: .22, s: .7, a: .9 }); if (Math.random() < .25) this.elemFx(x, 1.1, z, el, .25); } } }); }
  mark(x, z, r, c, el) { this.decal(x, z, r * .95, T.rune, { dur: 2.2, color: c, add: true, spin: -.8, opacity: .8 }); this.ring(x, z, r, c, .6); this.pillar(x, z, r * .35, 3, c, .7); this.emit(x, .3, z, { n: 24, f: T.smoke, blend: 'alpha', c: lt(c, .1), c2: 0x0a0408, sp: r * .6, up: 1.2, life: 1.2, s: .7, a: .45 }); this.elemFx(x, .8, z, el, 1); }
  impact(x, z, r, c, el) { if (r >= 1.4 && (el === 'fire' || el === 'cold')) { this.boom(x, z, r * .85, c); return; } this.emit(x, 6, z, { n: 1, f: T.glow, c: lt(c, .4), vy: -40, sp: 0, up: 0, life: .14, s: .9 }); this.ring(x, z, r, c, .3); this.elemFx(x, .4, z, el, .8); this.emit(x, .3, z, { n: 8, f: T.spark, c: lt(c, .5), c2: c, sp: 4, up: 3, life: .3, s: .25 }); }
  vortex(x, z, vx, vz, r, dur, c, el) { let acc = 0;
    this.objs.push({ m: new THREE.Object3D(), t: 0, d: dur, upd: (o, k, dt) => { x += vx * dt; z += vz * dt; acc += dt; if (acc < .04) return; acc = 0;
      for (let i = 0; i < 3; i++) { const aa = o.t * 7 + i * 2.1, rr = r * (.3 + Math.random() * .7); this.emit(x + Math.cos(aa) * rr, .3 + Math.random() * 2.2, z + Math.sin(aa) * rr, { n: 1, f: el === 'fire' ? T.flame : T.smoke, blend: el === 'fire' ? undefined : 'alpha', c: lt(c, .2), c2: c, sp: .5, up: 2, life: .6, s: .6, a: .55 }); }
      if (Math.random() < .3) this.elemFx(x, .8, z, el, .4); } }); }
  elemFx(x, y, z, el, k = 1) {
    damga(ELIZ[el], x, z, .7 + .5 * k, .42);
    const EC = { earth: 0xc09060, fire: 0xff6a20, cold: 0x8ad0ff, lightning: 0xa8c8ff, poison: 0x8adf3a, blood: 0xc01020, death: 0x4aff8a, holy: 0xffd870 }[el];
    if (EC) this.emit(x, y, z, { n: 1, f: T.glow, c: EC, sp: 0, up: 0, life: .2, s: 1.6 * Math.min(2, k + .4), grow: 1.5, spin: 0, a: .85 }); // kısa element parlaması (en parlak an)
    k *= 1.5;
    switch (el) {
      case 'earth': this.emit(x, y, z, { n: 5 * k, f: T.rock, blend: 'alpha', c: 0x9a7a5a, c2: 0x4a3a2a, sp: 4, up: 4, life: .7, s: .3, grav: -16 }); this.emit(x, .3, z, { n: 3 * k, f: T.smoke, blend: 'alpha', c: 0xa08a6a, c2: 0x5a4a38, sp: 1.6, up: .6, life: 1, s: .9, a: .5 }); if (k > 1.2) this.decal(x, z, .9 + k * .3, T.crack, { dur: 3, color: 0x3a2a1a, opacity: .7 }); break; // v20.1 toprak: kaya parçası + toz + çatlak
      case 'fire': this.fire(x, y, z, .5 * k); this.emit(x, y, z, { n: 5 * k, f: T.ember, c: 0xffd080, c2: 0xff3000, sp: 3, up: 3, life: .6, s: 0.14, grav: -6 }); break;
      case 'cold': this.emit(x, y, z, { n: 6 * k, f: T.shard, c: 0xffffff, c2: 0x7ac8ff, sp: 4, up: 2.5, life: .5, s: 0.28, grav: -12 }); this.emit(x, y, z, { n: 2, f: T.smoke, blend: 'alpha', c: 0x93a9b6, c2: 0x5f7482, sp: 1, up: .4, life: .8, s: 0.84, a: .24 }); break;
      case 'lightning': this.emit(x, y, z, { n: 7 * k, f: T.spark, c: 0xffffff, c2: 0x80b8ff, sp: 7, up: 2, life: .22, s: 0.49 }); if (Math.random() < .35) this.light(x, z, 0x9ac8ff, 3, 6, .12); break;
      case 'poison': this.emit(x, y, z, { n: 5 * k, f: T.blood, blend: 'alpha', c: 0x7acf2a, c2: 0x2a4a08, sp: 3, up: 2.5, life: .55, s: 0.28, grav: -12 }); this.emit(x, y, z, { n: 2, f: T.smoke, blend: 'alpha', c: 0x6a9a22, c2: 0x1a2a08, sp: .8, up: .6, life: .9, s: 0.84, a: .45 }); break;
      case 'blood': this.emit(x, y, z, { n: 8 * k, f: T.blood, blend: 'alpha', c: 0xa01010, c2: 0x300202, sp: 4.5, up: 3, life: .6, s: 0.36, grav: -16 }); break;
      case 'death': this.emit(x, y, z, { n: 4 * k, f: T.smoke, blend: 'alpha', c: 0x1a3a22, c2: 0x020604, sp: 1.2, up: 1.2, life: .9, s: 0.77, a: .6 }); this.emit(x, y, z, { n: 4 * k, f: T.ember, c: 0x9affb0, c2: 0x20a040, sp: 2, up: 2, life: .6, s: 0.14 }); break;
      case 'holy': this.emit(x, y, z, { n: 1, f: T.star, c: 0xfff0b0, sp: 0, up: 0, life: .14, s: 1.4, grow: 1.6, spin: 0, a: .9 }); this.emit(x, y, z, { n: 5 * k, f: T.spark, c: 0xffffff, c2: 0xffd060, sp: 2, up: 4, life: .5, s: 0.28 }); break;
    }
  }
  deathFx(x, z, kind, elite) {
    if (kind === 'bone') { this.phys.burst('bone', x, z, Math.ceil(5 * this.mul), { sp: 3.2, up: 4, y: .5, dy: .8 }); this.emit(x, 1, z, { n: 5, f: T.rock, c: 0xe8e0d0, sp: 4, up: 4, life: 1, s: .22, grav: -16, spin: 6 }); this.dust(x, z, 1, 6); }
    else if (kind === 'fire') { this.fire(x, .6, z, 2.2); this.decal(x, z, 1.2, T.scorch, { dur: 6 }); }
    else if (kind === 'ghost') { this.emit(x, 1, z, { n: 18, f: T.smoke, blend: 'alpha', c: 0xd0e4ff, c2: 0x405060, sp: 2, up: 3, life: 1.2, s: .5, a: .6 }); }
    else { this.emit(x, 1, z, { n: 14, f: T.blood, blend: 'alpha', c: 0x7a0606, c2: 0x2a0202, sp: 4.5, up: 4, life: .8, s: .26, grav: -16 }); this.decal(x, z, 1.1 + Math.random() * .5, T.blood, { dur: 9, opacity: .9 }); }
    if (elite) { const c = elite === 3 ? 0xff5511 : elite === 2 ? 0xffcc33 : 0x4466ff; this.pillar(x, z, .9, 8, c, 1.2); this.emit(x, .5, z, { n: 40, f: T.ember, c: 0xffffff, c2: c, sp: 3, up: 7, life: 1.5, s: .16, grav: -3, drag: .8 }); this.ring(x, z, 4, c, .7); this.light(x, z, c, 9, 14, .8); }
  }
  /** parçalanarak ölüm (Grim Dawn tarzı): et/kemik parçaları vuruş yönüne savrulur */
  gibs(x, z, kind, a, size = 1) {
    const col = kind === 'bone' ? 0xb8a88a : kind === 'ghost' ? 0x8098b0 : kind === 'fire' ? 0x3a1a10 : 0x5a0c0c, n = Math.ceil(11 * Math.max(.6, this.mul) * Math.min(2, size)), o = { a, sp: 7, up: 6, y: .7, dy: .9 * size, size: Math.min(2.2, size), life: 11 };
    if (kind === 'bone') { this.phys.burst('bone', x, z, n, o); this.phys.burst('metal', x, z, 2, o); } else if (kind === 'fire') this.phys.burst('rock', x, z, n, o); else if (kind === 'flesh') { this.phys.burst('flesh', x, z, n, o); this.phys.burst('bone', x, z, 3, o); }
    this.emit(x, 1, z, { n: 24, f: kind === 'flesh' ? T.blood : T.smoke, blend: 'alpha', c: col, c2: 0x200202, sp: 6, up: 5, life: .8, s: .35, grav: -14, vx: Math.cos(a) * 3, vz: Math.sin(a) * 3 });
    if (kind === 'flesh') this.decal(x + Math.cos(a), z + Math.sin(a), 1.8, T.blood, { dur: 9, opacity: .95 });
  }
  /** v13 sınıf imzası: aynı türdeki beceriler sınıfına göre farklı malzemeyle görünür; anahtar özeti her beceriye ayrı ritim/yoğunluk verir */
  motif(cls, key, sk, x, z, tx, tz, a, c) {
    if (sk.basic) { const t = performance.now(); if (t - (this._mbT || 0) < 450) return; this._mbT = t; } // v24 temel saldırıda imza seyrek
    let h = 0; for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const v = (h % 5) / 4, r = sk.radius || sk.range || 3, far = sk.type === 'ground' || sk.type === 'cloud' || sk.type === 'leap', px = far ? tx : x, pz = far ? tz : z;
    const fx = x + Math.cos(a) * 1.6, fz = z + Math.sin(a) * 1.6;
    switch (cls) {
      case 'barb': // v24 öfke: toz + taş kıymığı + kızıl kıvılcım
        this.dust(px, pz, r * .35, 10); this.emit(fx, 1, fz, { n: 10 + v * 8, f: T.rock, blend: 'alpha', c: 0x8a7a68, c2: 0x4a3a2a, sp: 5, up: 4, life: .7, s: .22, grav: -14 });
        this.emit(fx, 1.1, fz, { n: 12, f: T.ember, c: 0xffa040, c2: 0xc02000, sp: 5, up: 2, life: .35, s: .14 }); if (v > .5) this.decal(px, pz, r * .5, T.crack, { dur: 3, color: 0x2a1a10, opacity: .7 }); break;
      case 'sorc': // v24 kadim: dönen rün halkası + uçuşan ark kıvılcımı
        { const g = { fire: [T.crack, 0xff5a10, true], cold: [T.crack, 0x4a90c0, true], lightning: [T.scorch, 0x0c0e16, false] }[sk.el]; this.decal(px, pz, g ? 2.1 : 1.8, g ? g[0] : T.rune, { dur: g ? 1.6 : .7, color: g ? g[1] : c, add: g ? g[2] : true, spin: g ? 0 : 3, opacity: .85 }); } this.emit(x, 1.4, z, { n: 14 + v * 10, f: T.star, c: 0xffffff, c2: c, sp: 2.5, up: 2.5, life: .6, s: .2, drag: 2 });
        this.emit(px, 1, pz, { n: 1, f: T.glow, c: lt(c, .4), sp: 0, up: 0, life: .25, s: 2.6, grow: 1.5, spin: 0, a: .8 }); break;
      case 'hunter': // v24 isabet: rüzgâr çizgisi + yaprak/toz
        for (let i = 0; i < 3; i++) this.emit(x + Math.cos(a) * (1 + i), 1.1, z + Math.sin(a) * (1 + i), { n: 1, f: T.smoke, blend: 'alpha', c: 0xc8ccc0, c2: 0x6a6c62, sp: .8, up: .2, life: .3 + i * .08, s: .6 - i * .1, grow: 2, a: .3 });
        this.emit(x, .3, z, { n: 8, f: T.shard, c: 0xa0b070, c2: 0x5a6a30, sp: 2.5, up: 2, life: .8, s: .14, grav: -4, drag: 1.5 }); break;
      case 'plague': // v24 çürüme: yeşil sinek bulutu + zehir damlası
        this.emit(px, .5, pz, { n: 16 + v * 10, f: T.smoke, blend: 'alpha', c: 0x4a6a18, c2: 0x101a04, sp: 1.6, up: 1.2, life: 1.4, s: 1, a: .5, spread: r * .45 });
        this.emit(px, 1.3, pz, { n: 18, f: T.spark, c: 0x202010, c2: 0x6a8a20, sp: 3, up: .6, life: 1.1, s: .09, drag: .4, spread: r * .3 }); this.decal(px, pz, r * .55, T.scorch, { dur: 4, color: 0x2a3a0a, opacity: .75 }); break;
      case 'alch': // v24 simya: şişe parçası + köpüren damla
        this.emit(px, 1, pz, { n: 10 + v * 6, f: T.shard, c: 0xd8f0ff, c2: c, sp: 4, up: 3, life: .6, s: .16, grav: -12 });
        this.emit(px, .3, pz, { n: 14, f: T.glow, c: lt(c, .3), c2: c, sp: 1.2, up: 2.5, life: .9, s: .26, grav: 1, spread: r * .35 }); break;
      case 'necro': // kemik kıymıkları + ruh dumanı
        this.emit(px, 1, pz, { n: 10 + v * 14, f: T.shard, c: 0xf0ead8, c2: 0x9adf9a, sp: 4 + r, up: 3, life: .7, s: .22, grav: -9 });
        this.emit(px, .4, pz, { n: 14, f: T.smoke, blend: 'alpha', c: 0x203a24, c2: 0x050a06, sp: 1.5, up: 1.5, life: 1.3, s: .9, a: .55, spread: r * .5 });
        if (v > .4) this.decal(px, pz, r * .7, T.crack, { dur: 3, color: 0x2a4a2a, opacity: .8 }); break;
      case 'crusader': // kutsal ışık huzmeleri
        for (let i = 0; i < 1 + v * 3; i++) { const q = i * 2.1 + h, d = i ? r * .55 : 0; this.pillar(px + Math.cos(q) * d, pz + Math.sin(q) * d, .45, 7, 0xfff0b0, .45 + i * .08); }
        this.emit(px, 1.2, pz, { n: 1, f: T.star, c: 0xffffff, sp: 0, up: 0, life: .2, s: 3, grow: 1.6, spin: 0, a: .9 }); this.emit(px, 3, pz, { n: 18, f: T.spark, c: 0xffffff, c2: 0xffd060, sp: 2, up: -3, life: .7, s: .25, spread: r * .4 }); this.light(px, pz, 0xffe0a0, 6, 10, .4); break;
      case 'monk': // ardışık chi dalgaları + avuç izi
        for (let i = 0; i < 2 + v * 2; i++) setTimeout(() => this.ring(px, pz, r * (.5 + i * .3), i % 2 ? 0xffffff : 0xffc040, .3), i * 70);
        this.emit(fx, 1.1, fz, { n: 5, f: T.smoke, blend: 'alpha', c: 0xd8c8a0, c2: 0x6a5c44, sp: 3, up: .4, life: .35, s: .7, grow: 2, a: .4, drag: 3 }); this.emit(px, .2, pz, { n: 16, f: T.ember, c: 0xffe8a0, c2: 0xff9020, sp: 3, up: 4, life: .6, s: .12 }); break;
      case 'bloodknight': // kan sıçraması + cana dönen kırmızı damlalar
        this.emit(fx, 1, fz, { n: 16 + v * 10, f: T.blood, blend: 'alpha', c: 0x9a0a0a, c2: 0x300202, sp: 5, up: 3, life: .6, s: .3, grav: -14 }); this.decal(px, pz, r * .5, T.blood, { dur: 5, opacity: .85 });
        for (let i = 0; i < 6; i++) { const q = i * 1.05; this.emit(px + Math.cos(q) * r * .6, 1, pz + Math.sin(q) * r * .6, { n: 1, f: T.ember, c: 0xff2020, sp: 0, up: 1, life: .5, s: .18, vx: (x - px - Math.cos(q) * r * .6) * 2, vz: (z - pz - Math.sin(q) * r * .6) * 2 }); } break;
      case 'tempest': // su spreyi + şimşek
        this.emit(px, .5, pz, { n: 7, f: T.smoke, blend: 'alpha', c: 0xb4cad6, c2: 0x5a7484, sp: 2.4 + r * .4, up: .9, life: .7, s: .7, grow: 1.6, a: .3, drag: 2 }); this.emit(px, .7, pz, { n: 18, f: T.glow, c: 0xd4ecf8, c2: 0x5a90b8, sp: 4.5 + r * .5, up: 3.4, life: .6, s: .1, a: .8, grav: -13 }); /* V30: su = damla + ince sis (eskiden sabun köpüğü gibi halkalar) */ this.emit(px, 1, pz, { n: 14, f: T.spark, c: 0xffffff, c2: 0x80c0ff, sp: 6, up: 3, life: .4, s: .2, grav: -8 });
        if (v > .3) this.bolt(px + (v - .5) * 2, pz, 0xa8d8ff); break;
      case 'druid': // yaprak girdabı + toprak çatlağı
        this.emit(px, .5, pz, { n: 18 + v * 10, f: T.shard, c: 0x9ad860, c2: 0x3a6a1a, sp: 3, up: 3, life: 1.1, s: .2, grav: -3, drag: 1.5, spread: r * .4 });
        this.decal(px, pz, r * .65, T.crack, { dur: 4, color: 0x3a2a14, opacity: .8 }); if (v > .5) this.debris(px, pz, 6, 4); this.dust(px, pz, r * .4, 8); break;
    }
  }
  /** oyuncu skill görselleri (sunucunun 'cast' olayı) */
  skillCast(key, sk, f) {
    const x = f.x, z = f.y, a = f.a ?? 0, c = sk.color || 0xffffff;
    if (sk.k28) { if (sk.basic) { const hx = x + Math.cos(a) * .7, hz = z + Math.sin(a) * .7; this.emit(hx, 1.25, hz, { n: 5, f: T.ember, c, sp: 2.5, up: 1, life: .4, s: .16 }); this.light(hx, hz, c, 4, 6, .18); if (f.zn === 1 || f.zn === 2) { const q = ZN31[f.zk || SK_CLS[key]]?.[f.zn - 1]; if (q?.arc) setTimeout(() => { for (let i = 0; i < (f.zk ? 3 : 1); i++) /* pençe: üç koşut yırtık */ this.slash(x, z, a, f.zk ? 3.7 - i * .75 : sk.range * 1.02, q.arc * (f.zk ? .8 : 1), f.zk ? 0x6a4a22 : 0x5a1c12, { tilt: q.yon * (f.zk ? -.34 : -.16), dur: .17, reverse: q.yon < 0, y: 1.15 + i * .22 }); this.emit(x + Math.cos(a + q.yon) * 1.7, .2, z + Math.sin(a + q.yon) * 1.7, { n: 3, f: T.smoke, blend: 'alpha', c: 0x5a4c42, c2: 0x1c1613, sp: 2, up: .5, life: .7, s: .8, a: .4 }); }, 60); /* klipte silah öne bu anda gelir */ } } return; } // v28 takımı: görüntü kit28.js olaylarından gelir
    if (sk.buff && (sk.type === 'buff' || sk.taunt)) { this.light(x, z, c, 5, 6, .35); this.emit(x, .3, z, { n: 14, f: T.ember, c: lt(c, .4), c2: c, sp: 1.2, up: 4, life: .7, s: .14, spread: 1 }); return; } // V30: güçlendirme bedende gösterilir (aura30.js); yer halkası ve sütun düşman uyarısıyla karışıyordu
    this.motif(SK_CLS[key], key, sk, x, z, f.tx ?? x, f.ty ?? z, a, c); // v25: her beceride (eskiden yalnız genel daldakilerde çıkıyordu)
    const art = skillArt(this, key, sk, f); // v25 beceriye özel 3B görsel (skillfx.js)
    switch (key) {
      case 'cleave': this.slash(x, z, a, sk.range * 1.05, sk.arc || 2.4, c, { tilt: -.25 }); this.slash(x, z, a, sk.range * .8, (sk.arc || 2.4) * .8, new THREE.Color(c).lerp(new THREE.Color(0xffffff), .35).getHex(), { tilt: -.25, dur: .18 }); break;
      case 'rotblade': this.slash(x, z, a, sk.range, sk.arc || 2, c, { tilt: .3, reverse: true }); this.emit(x + Math.cos(a) * 1.5, 1, z + Math.sin(a) * 1.5, { n: 6, f: T.smoke, blend: 'alpha', c: 0x5a8a22, sp: 2, up: 1, life: .8, s: .5, a: .5 }); break;
      case 'shieldbash': this.emit(x + Math.cos(a) * 1.4, 1.1, z + Math.sin(a) * 1.4, { n: 1, f: T.star, c: 0xffffff, sp: 0, up: 0, life: .15, s: 3, grow: 1.4, spin: 0 }); this.sparks(x + Math.cos(a) * 1.4, 1.1, z + Math.sin(a) * 1.4, c, 14, 7); this.ring(x + Math.cos(a) * 1.4, z + Math.sin(a) * 1.4, 2, c, .3); break;
      case 'whirl': this.shockwave(x, z, sk.radius || 4.2, 0xe8e8e8, .35, 1.2); for (let i = 0; i < 4; i++) setTimeout(() => this.slash(x, z, a + i * 1.7, 2.6, 3.4, i % 2 ? new THREE.Color(c).lerp(new THREE.Color(0xffffff), .3).getHex() : c, { tilt: (i % 2 ? .15 : -.15), dur: .2 }), i * 90); this.dust(x, z, 1.2, 10); break;
      case 'quake': this.shockwave(x, z, sk.r || sk.radius || 8, 0xff8a30, .7, 2.4); this.decal(x, z, (sk.r || 6) * .8, T.crack, { dur: 8 }); this.ring(x, z, sk.r || 6, 0xffaa55, .5); this.debris(x, z, 14, 7); this.dust(x, z, 2.2, 16); this.emit(x, .3, z, { n: 20, f: T.ember, c: 0xffcc66, c2: 0xff3300, sp: 6, up: 5, life: .8, s: .14, grav: -10 }); break;
      case 'warcry': this.shockwave(x, z, 6, c, .6, 2.2); this.decal(x, z, 3.2, T.rune, { dur: 1.2, color: c, add: true, opacity: 1, spin: 1.2 }); this.ring(x, z, 6, c, .55); this.ring(x, z, 4, 0xffffff, .35); this.emit(x, .2, z, { n: 30, f: T.ember, c: 0xffaa66, c2: c, sp: 2, up: 6, life: 1, s: .15, spread: 2 }); this.light(x, z, c, 6, 10, .5); break;
      case 'leap': this.dust(x, z, 1.2, 10); this.emit(x, .3, z, { n: 10, f: T.spark, c: 0xffffff, c2: c, sp: 5, up: 3, life: .3, s: .3 }); break;
      case 'frostnova': this.shockwave(x, z, sk.r || sk.radius || 5.5, 0x9ad8ff, .5, 1.8); this.iceSpikes(x, z, sk.r || 6, 16); this.decal(x, z, (sk.r || 6) * .9, T.glow, { dur: 2.5, color: 0x4a88cc, add: true, opacity: .22 }); this.ring(x, z, sk.r || 6, 0x9ad0ff, .45);
        this.emit(x, .4, z, { n: 14, f: T.smoke, blend: 'alpha', c: 0xd0ecff, c2: 0x6a90aa, sp: 6, up: .6, life: .9, s: .6, a: .35, drag: 2.5 }); this.emit(x, 1, z, { n: 20, f: T.shard, c: 0xffffff, c2: 0x88ccff, sp: 7, up: 3, life: .6, s: .25, grav: -10 }); break;
      case 'teleport': this.pillar(x, z, .8, 5, c, .6); this.emit(x, 1, z, { n: 30, f: T.spark, c: 0xffffff, c2: c, sp: 5, up: 4, life: .4, s: .3, spreadY: 2 }); if (f.tx != null) { this.pillar(f.tx, f.ty, .8, 5, c, .7); this.decal(f.tx, f.ty, 1.6, T.rune, { dur: .9, color: c, add: true, spin: 3 }); this.emit(f.tx, 1, f.ty, { n: 30, f: T.ember, c: 0xffffff, c2: c, sp: 3, up: 3, life: .6, s: .15, spreadY: 2 }); } break;
      case 'firebolt': case 'fireball': case 'arrow': case 'multishot': { const hx = x + Math.cos(a) * .7, hz = z + Math.sin(a) * .7; this.emit(hx, 1.2, hz, { n: 1, f: T.star, c, sp: 0, up: 0, life: .1, s: 1.4, grow: 1.4, spin: 0 }); if (key[0] === 'f') this.fire(hx, 1.2, hz, .7); else this.sparks(hx, 1.2, hz, c, 4, 3); break; }
      case 'meteor': this.decal(f.tx ?? x, f.ty ?? z, 2.6, T.rune, { dur: 1, color: 0xff5511, add: true, spin: 2 }); break;
      case 'trap': this.decal(f.tx ?? x, f.ty ?? z, 1.6, T.rune, { dur: 4, color: c, add: true, spin: .6, opacity: .8 }); break;
      case 'vault': this.dust(x, z, 1, 8); for (let i = 0; i < 6; i++) this.emit(x - Math.cos(a) * i * .4, 1, z - Math.sin(a) * i * .4, { n: 1, f: T.smoke, blend: 'alpha', c: 0x9a9080, sp: .3, up: .3, life: .5, s: .5, a: .4 }); break;
      case 'shroud': this.emit(x, .5, z, { n: 26, f: T.smoke, blend: 'alpha', c: 0x2a4a1a, c2: 0x0a1205, sp: 2, up: 2, life: 1.4, s: .8, a: .6, spread: 1.5 }); this.decal(x, z, 2.6, T.rune, { dur: 1.2, color: c, add: true, spin: -1.5 }); break;
      case 'pestilence': this.shockwave(x, z, sk.r || sk.radius || 8, 0x8aff30, .8, 2); this.ring(x, z, sk.r || 6, c, .5); this.emit(x, .4, z, { n: 26, f: T.smoke, blend: 'alpha', c: 0x6a9a22, c2: 0x1a2a08, sp: 5, up: 1, life: 1.2, s: .7, a: .55, drag: 2 }); this.decal(x, z, (sk.r || 6) * .8, T.scorch, { dur: 5, color: 0x334411, opacity: .7 }); break;
      // --- önceden efektsiz kalan beceriler (v9.2) ---
      case 'bash': case 'plaguestrike': { const hx = x + Math.cos(a) * 1.6, hz = z + Math.sin(a) * 1.6; this.slash(x, z, a, sk.range || 2.6, 1.4, c, { tilt: .9, dur: .16 }); this.emit(hx, 1, hz, { n: 1, f: T.star, c: lt(c, .4), sp: 0, up: 0, life: .14, s: 2.2, grow: 1.5, spin: 0, a: .85 }); this.sparks(hx, 1, hz, c, 12, 6); this.decal(hx, hz, 1.1, T.crack, { dur: 3, opacity: .7 }); if (key === 'plaguestrike') this.emit(hx, .8, hz, { n: 8, f: T.smoke, blend: 'alpha', c: 0x5a8a22, c2: 0x1a2a08, sp: 1.5, up: 1, life: 1, s: .6, a: .5 }); break; }
      case 'axethrow': case 'seismic': this.dust(x + Math.cos(a), z + Math.sin(a), 1, 8); this.sparks(x + Math.cos(a) * .8, 1, z + Math.sin(a) * .8, c, 8, 5); if (key === 'seismic') for (let i = 1; i <= 5; i++) setTimeout(() => this.decal(x + Math.cos(a) * i * 1.8, z + Math.sin(a) * i * 1.8, 1.2, T.crack, { dur: 4, opacity: .8 }), i * 60); break;
      case 'rend': for (let i = 0; i < 3; i++) setTimeout(() => this.slash(x, z, a + i * 2.09, 3, 2.4, i === 1 ? 0xff2a10 : c, { tilt: (i - 1) * .3, dur: .18 }), i * 70); this.emit(x, 1, z, { n: 18, f: T.ember, c: 0xff4020, c2: 0x600000, sp: 6, up: 2, life: .6, s: .12, grav: -8 }); break;
      case 'battlerage': this.decal(x, z, 2.8, T.rune, { dur: 1.4, color: 0xff3010, add: true, spin: -2 }); this.pillar(x, z, 1, 3.5, 0xff4020, .5); this.emit(x, .3, z, { n: 26, f: T.flame, c: 0xffaa44, c2: 0xff2200, sp: 1.5, up: 5, life: .7, s: .5, spread: 1 }); this.light(x, z, 0xff4020, 5, 8, .5); this.shake = Math.max(this.shake, .2); break;
      case 'iceshard': case 'arcorb': case 'bonespear': case 'quickshot': case 'explarrow': case 'strafe': { const hx = x + Math.cos(a) * .7, hz = z + Math.sin(a) * .7; this.emit(hx, 1.2, hz, { n: 1, f: T.star, c: lt(c, .3), sp: 0, up: 0, life: .12, s: key === 'arcorb' ? 2.4 : 1.4, grow: 1.4, spin: 0, a: .9 }); this.sparks(hx, 1.2, hz, c, key === 'strafe' ? 10 : 5, 4); if (key === 'arcorb') this.decal(x, z, 1.8, T.rune, { dur: .8, color: c, add: true, spin: 3 }); break; }
      case 'lightning': this.decal(f.tx ?? x, f.ty ?? z, 2, T.rune, { dur: .7, color: 0x9ad0ff, add: true, spin: 4 }); this.emit(x, 1.5, z, { n: 12, f: T.spark, c: 0xffffff, c2: 0x6aa8ff, sp: 4, up: 3, life: .25, s: .3 }); break;
      case 'blizzard': case 'cloud': case 'graspgrave': this.decal(f.tx ?? x, f.ty ?? z, (sk.radius || 3) * .9, T.rune, { dur: 1.2, color: c, add: true, spin: key === 'graspgrave' ? -1 : 1.5, opacity: .8 }); this.emit(x, 1.2, z, { n: 10, f: T.glow, c: lt(c, .3), c2: c, sp: 2, up: 2, life: .4, s: .3 }); break;
      case 'manashield': this.decal(x, z, 2.4, T.rune, { dur: 1.2, color: 0x6aa8ff, add: true, spin: 2 }); this.ring(x, z, 2.2, 0x9ad0ff, .5); this.pillar(x, z, 1.1, 3, 0x5a90ff, .5); break;
      case 'fanknives': for (let i = 0; i < 16; i++) { const aa = i / 16 * 6.283; this.emit(x + Math.cos(aa) * .6, 1, z + Math.sin(aa) * .6, { n: 1, f: T.spark, c: 0xffffff, c2: c, sp: 0, up: 0, life: .2, s: .7, rot: -aa }); } this.ring(x, z, sk.radius || 5, c, .3); break;
      case 'smokescreen': this.emit(x, .6, z, { n: 30, f: T.smoke, blend: 'alpha', c: 0x8a8a84, c2: 0x3a3a38, sp: 4, up: 1.2, life: 1.6, s: 1, a: .55, drag: 2, spread: 1 }); break;
      case 'miasma': case 'rotaura': this.ring(x, z, sk.radius || 5, c, .45); this.decal(x, z, (sk.radius || 5) * .7, T.rune, { dur: 1.2, color: c, add: true, spin: -1.2, opacity: .8 }); this.emit(x, .4, z, { n: 18, f: T.smoke, blend: 'alpha', c: 0x6a9a22, c2: 0x1a2a08, sp: 3, up: 1, life: 1.1, s: .7, a: .5, drag: 2 }); break;
      case 'hota': { const hx = x + Math.cos(a) * 1.8, hz = z + Math.sin(a) * 1.8; this.slash(x, z, a, 3, 1.2, c, { tilt: 1.2, dur: .2 }); setTimeout(() => { this.emit(hx, .6, hz, { n: 1, f: T.star, c: 0xffe0a0, sp: 0, up: 0, life: .16, s: 3, grow: 1.6, spin: 0, a: .9 }); this.decal(hx, hz, 1.8, T.crack, { dur: 5, opacity: .9 }); this.debris(hx, hz, 8, 3); this.dust(hx, hz, 1.2, 10); this.shake = Math.max(this.shake, .3); }, 120); break; }
      case 'bloodnova': this.ring(x, z, sk.radius || 4.5, 0xcc1010, .45); for (let i = 0; i < 3; i++) setTimeout(() => this.slash(x, z, a + i * 2.1, 3.2, 2.6, 0xdd1a10, { tilt: (i - 1) * .3, dur: .18 }), i * 60); this.emit(x, 1, z, { n: 26, f: T.ember, c: 0xff3020, c2: 0x500000, sp: 6, up: 2, life: .7, s: .14, grav: -8 }); this.emit(x, 1, z, { n: 10, f: T.glow, c: 0xff4040, c2: 0x600000, sp: -3, up: 1, life: .5, s: .4, spread: 4 }); break;
      case 'chainlight': this.emit(x + Math.cos(a) * .7, 1.2, z + Math.sin(a) * .7, { n: 14, f: T.spark, c: 0xffffff, c2: 0x6aa8ff, sp: 5, up: 2, life: .2, s: .35 }); this.light(x, z, 0x9ad0ff, 4, 8, .25); break;
      case 'icearmor': this.decal(x, z, 2.4, T.rune, { dur: 1.2, color: 0x9ad8ff, add: true, spin: -2 }); this.iceSpikes(x, z, 2.2, 8); this.emit(x, 1, z, { n: 20, f: T.shard, c: 0xffffff, c2: 0x88ccff, sp: 3, up: 2, life: .7, s: .2 }); break;
      case 'shadowstep': this.emit(x, 1, z, { n: 24, f: T.smoke, blend: 'alpha', c: 0x2a1a4a, c2: 0x05020a, sp: 2.5, up: 1, life: 1, s: .8, a: .6, spread: .6 }); if (f.tx != null) this.emit(f.tx, 1, f.ty, { n: 20, f: T.smoke, blend: 'alpha', c: 0x3a2a6a, c2: 0x05020a, sp: 2, up: 1, life: .9, s: .7, a: .55 }); break;
      case 'poisonarrow': this.emit(x + Math.cos(a) * .7, 1.2, z + Math.sin(a) * .7, { n: 1, f: T.star, c: 0xb8ff70, sp: 0, up: 0, life: .12, s: 1.4, grow: 1.4, spin: 0 }); this.emit(x + Math.cos(a) * .7, 1.2, z + Math.sin(a) * .7, { n: 6, f: T.smoke, blend: 'alpha', c: 0x6a9a22, sp: 1, up: .5, life: .6, s: .4, a: .5 }); break;
      case 'souldrain': for (let i = 0; i < 16; i++) { const aa = i / 16 * 6.283, rr = sk.radius || 4; this.emit(x + Math.cos(aa) * rr, 1, z + Math.sin(aa) * rr, { n: 1, f: T.glow, c: 0xb8ff90, c2: 0x2a5a10, vx: -Math.cos(aa) * rr * 2, vz: -Math.sin(aa) * rr * 2, sp: 0, up: .5, life: .5, s: .45, drag: 0 }); } this.ring(x, z, sk.radius || 4, c, .4); break;
      default: { const tx = f.tx ?? x, tz = f.ty ?? z; // v13 yeni sınıflar: türe göre renkli genel efekt
        if (sk.type === 'melee') { this.slash(x, z, a, sk.range || 2, sk.arc || 2, c); if (sk.burn) this.fire(x + Math.cos(a) * 1.6, 1, z + Math.sin(a) * 1.6, 1); }
        else if (sk.el === 'earth' && ['nova', 'ground', 'cloud'].includes(sk.type)) { const ex = sk.type === 'nova' ? x : tx, ez = sk.type === 'nova' ? z : tz, r = sk.radius || 4; this.shockwave(ex, ez, r, 0xc09060, .5, 1.8); this.decal(ex, ez, r * .85, T.crack, { dur: Math.max(3, sk.dur || 3), color: 0x2a1a0a, opacity: .85 }); this.dust(ex, ez, r * .5, 16); this.elemFx(ex, .4, ez, 'earth', 2.2); this.shake = Math.max(this.shake, .25); } // v20.1 toprak: deprem görseli (rün/ışık değil)
        else if (sk.type === 'nova') { this.shockwave(x, z, sk.radius || 4, c, .45, 1.6); this.ring(x, z, sk.radius || 4, c, .45); this.emit(x, .8, z, { n: 22, f: T.glow, c: lt(c, .3), c2: c, sp: (sk.radius || 4) * 1.6, up: 1.5, life: .5, s: .35, drag: 2.5 }); if (sk.heal) this.pillar(x, z, 1, 3, 0x80ff80, .5); }
        else if (sk.type === 'ground' || sk.type === 'cloud') { const el = f.el || sk.el, GT = { fire: [T.scorch, 0x2a1408, 0], cold: [T.glow, 0x4a88cc, 1], poison: [T.scorch, 0x2a4a10, 0], lightning: [T.crack, 0x6aa0ff, 1], blood: [T.blood, 0xffffff, 0], death: [T.crack, 0x1a4a2a, 0], holy: [T.ring, 0xffd060, 1] }[el] || [T.crack, 0x3a3028, 0];
          this.decal(tx, tz, (sk.radius || 3) * .9, GT[0], { dur: Math.max(1.5, sk.dur || 2), color: GT[1], add: !!GT[2], opacity: GT[2] ? .45 : .8 }); this.elemFx(tx, .6, tz, el, 2); /* v16: elemente özgü yer izi (beyaz rün yerine) */ this.emit(tx, .5, tz, { n: 16, f: sk.type === 'cloud' ? T.smoke : T.glow, blend: sk.type === 'cloud' ? 'alpha' : undefined, c: lt(c, .2), c2: c, sp: 2.5, up: 2, life: 1, s: .6, a: .5 }); if (sk.ult) this.shockwave(tx, tz, sk.radius || 6, c, .8, 3); }
        else if (sk.type === 'buff') { this.pillar(x, z, 1.1, 4, c, .6); this.ring(x, z, 2.6, c, .5); this.emit(x, .3, z, { n: 26, f: T.ember, c: lt(c, .4), c2: c, sp: 1.5, up: 5, life: .9, s: .16, spread: 1 }); }
        else if (sk.type === 'leap') { this.dust(x, z, 1.2, 10); this.shockwave(tx, tz, sk.radius || 3, c, .4, 1.4); }
        else if (sk.type === 'blink' || sk.type === 'dash') { this.pillar(x, z, .8, 4, c, .5); this.emit(x, 1, z, { n: 20, f: T.smoke, blend: 'alpha', c: lt(c, .2), c2: 0x05020a, sp: 2, up: 1, life: .8, s: .6, a: .5 }); if (f.tx != null) this.pillar(f.tx, f.ty, .8, 4, c, .6); }
        else if (sk.type === 'summon') { this.decal(x, z, 2.4, T.rune, { dur: 1.4, color: new THREE.Color(c).multiplyScalar(.45).getHex(), add: true, spin: -1.5 }); this.pillar(x, z, 1.4, 5, c, .7); this.light(x, z, c, 6, 10, .6); }
        else if (['chain', 'beam', 'cone', 'rush', 'mark', 'barrage', 'wall'].includes(sk.type)) { const hx = x + Math.cos(a) * .7, hz = z + Math.sin(a) * .7; this.emit(hx, 1.2, hz, { n: 1, f: T.star, c: lt(c, .3), sp: 0, up: 0, life: .14, s: 1.8, grow: 1.4, spin: 0, a: .9 }); this.elemFx(hx, 1.2, hz, f.el || sk.el, .5); }
        else if (sk.type === 'orbit' || sk.type === 'turret' || sk.type === 'totem') { this.ring(x, z, sk.radius || 2.5, c, .5); this.pillar(f.tx ?? x, f.ty ?? z, .9, 3.5, c, .6); }
        else if (sk.type === 'proj') { const hx = x + Math.cos(a) * .7, hz = z + Math.sin(a) * .7; this.emit(hx, 1.2, hz, { n: 1, f: T.star, c: lt(c, .3), sp: 0, up: 0, life: .12, s: 1.6, grow: 1.4, spin: 0, a: .9 }); this.sparks(hx, 1.2, hz, c, 5, 4); } }
    }
    if (sk.ult && sk.el !== 'earth') { this.decal(x, z, 4, T.rune, { dur: 1.8, color: c, add: true, spin: 1.5, opacity: 1 }); this.pillar(x, z, 1.4, 6, c, .8); this.light(x, z, c, 8, 14, .8); this.shake = Math.max(this.shake, .35); }
    // kombo bitirici (her 3. temel vuruş): büyük ikinci iz, parlama, sarsıntı
    if (f.fin) { this.slash(x, z, a, (sk.range || 2.6) * 1.25, (sk.arc || 2.2) * 1.15, lt(c, .45), { tilt: .5, dur: .22 }); this.emit(x + Math.cos(a) * 1.8, 1.1, z + Math.sin(a) * 1.8, { n: 1, f: T.star, c: lt(c, .5), sp: 0, up: 0, life: .16, s: 2.6, grow: 1.6, spin: 0, a: .9 }); this.sparks(x + Math.cos(a) * 1.8, 1.1, z + Math.sin(a) * 1.8, c, 16, 7); this.shake = Math.max(this.shake, .18); }
    // her aktif becerinin ayağının altında kısa süre parlayan büyü mührü (Diablo Immortal hissi)
    // v16: her becerinin altındaki rün mührü kaldırıldı (ekranı beyaza boğuyordu); mühür yalnız NİHAİ'de
  }
  update(dt) {
    this.add.update(dt); this.alpha.update(dt);
    for (let i = this.objs.length - 1; i >= 0; i--) {
      const o = this.objs[i]; o.t += dt; if (o.t < 0) continue; const k = Math.min(1, o.t / o.d); if (o.t < 1e8) try { o.upd(o, k, dt); } catch (err) { console.error('efekt', err); o.t = 1e9; } /* v29: tek bozuk efekt oyunu durduramaz; hata günlüğe yazılır, efekt silinir */ /* kill() süreyi 1e9 yapar: "süre kadar parça üret" döngüleri sonsuza dönerdi */
      if (o.t >= o.d) { this.scene.remove(o.m); if (o.tex) o.tex.dispose(); if (!o.keepMat) o.m.traverse?.(c => { if (c.material && c.material.dispose) c.material.dispose(); if (c.geometry && c.geometry.dispose && ![this.ringGeo, this.discGeo, this.sph, this.plane, this.cone, this.pil, this.rockGeo, this.volGeo, this.swGeo].includes(c.geometry)) c.geometry.dispose(); }); if (o.dispose) o.dispose(); this.objs.splice(i, 1); const di = this.decals.indexOf(o); if (di >= 0) this.decals.splice(di, 1); }
    }
    for (const [id, p] of this.projs) {
      p.mesh.position.x += p.vx * dt; p.mesh.position.z += p.vz * dt; p.life -= dt; const P = p.mesh.position; if (p.mesh.userData.spin) { p.mesh.rotation.x += dt * 9; p.mesh.rotation.z += dt * 5; }
      if (p.L) p.L.l.position.copy(P);
      if (p.arrow) { if (Math.random() < .5) this.emit(P.x, P.y, P.z, { n: 1, f: T.spark, c: p.color, sp: 0, up: 0, life: .15, s: .4, rot: -Math.atan2(p.vz, p.vx) }); }
      else if (p.fire) { this.fire(P.x, P.y, P.z, .7 + p.size, { sp: .5, up: .8, life: .45 }); this.emit(P.x, P.y, P.z, { n: 1, f: T.smoke, blend: 'alpha', c: 0x3a2a20, c2: 0x0a0605, sp: .3, up: .6, life: .9, s: .5 + p.size, a: .45 }); if (Math.random() < .6) this.emit(P.x, P.y, P.z, { n: 2, f: T.ember, c: 0xffd080, c2: 0xff3000, sp: 1.5, up: 1.5, life: .7, s: .1, grav: -4 }); const fl = p.mesh.userData.fl; if (fl) fl.material.rotation += dt * 9; }
      else if (p.frost) { this.emit(P.x, P.y, P.z, { n: 2, f: T.shard, c: 0xffffff, c2: p.color, sp: .5, up: .3, life: .35, s: .2 }); this.emit(P.x, P.y, P.z, { n: 1, f: T.smoke, blend: 'alpha', c: 0xd8f0ff, sp: .2, up: .2, life: .6, s: .4, a: .4 }); }
      else { this.emit(P.x, P.y, P.z, { n: 2, f: T.glow, c: p.color, sp: .4, up: .3, life: .35, s: p.size * 1.2 }); if (p.el && p.el !== 'phys' && Math.random() < .5) this.elemFx(P.x, P.y, P.z, p.el, .25); } // v16 element izi
      if (p.life < -.3) { this.scene.remove(p.mesh); this.projs.delete(id); }
    }
    for (const o of this.lights) { if (o.t > 0) { o.t -= dt; o.l.intensity = Math.max(0, o.t / o.d) * o.base * 4; } else o.l.intensity = 0; }
    this.shake = Math.max(0, this.shake - dt * 3.2);
  }
  clear() { for (const o of this.objs) { this.scene.remove(o.m); if (o.dispose) o.dispose(); } this.objs = []; this.decals = []; for (const p of this.projs.values()) this.scene.remove(p.mesh); this.projs.clear(); this.add.p.length = 0; this.alpha.p.length = 0; }
}
export const FX_T = T;
function lt(c, k) { return new THREE.Color(c).lerp(new THREE.Color(0xffffff), k).getHex(); }
