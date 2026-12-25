// V31 2.0: sınıfın kendi yüzü. Kemik yapısı + 12 mimik kanalı + gözenekli ten + ıslak göz + kirpik. Üretim: tools/gt/yuz31
import * as THREE from 'three';
const YUZ = new Set(['sorc', 'barb']), Y = 'assets/yuz31/', F = new Map(), TY = { f4: Float32Array, u2: Uint16Array, i2: Int16Array, u1: Uint8Array, i1: Int8Array }; let KTXL = null, ORT = null;
export const yuzKur = k => { KTXL = k; };
const bin = async ad => { const r = await fetch(Y + ad + '.bin'); if (!r.ok) throw new Error(ad + ' ' + r.status); const b = await r.arrayBuffer(), n = new Uint32Array(b, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = { ...h }; for (const k in h.d) { const [t, of, c] = h.d[k]; o[k] = new TY[t](b, 4 + n + of, c); } return o; };
const cins = {}; const ortak = () => ORT ||= bin('ortak'), cinsi = g => cins[g] ||= bin(g);
function normaller(pos, vi, tri, nv) { const n = new Float32Array(nv * 3); for (let i = 0; i < tri.length; i += 3) { const a = tri[i] * 3, b = tri[i + 1] * 3, c = tri[i + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; for (const v of [a, b, c]) { const k = vi[v / 3] * 3; n[k] += x; n[k + 1] += y; n[k + 2] += z; } }
  const o = new Float32Array(vi.length * 3); for (let i = 0; i < vi.length; i++) { const k = vi[i] * 3, l = Math.hypot(n[k], n[k + 1], n[k + 2]) || 1; o[i * 3] = n[k] / l; o[i * 3 + 1] = n[k + 1] / l; o[i * 3 + 2] = n[k + 2] / l; } return o; }
const ac = (a, s) => { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[i] / 32767 * s + (s > .1 && i % 3 === 1 ? 1.6 : 0); return o; };
const doku = (ad, srgb) => KTXL.loadAsync(Y + ad + '.ktx2').then(t => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; return t; });
let KIR = null; const kirpik = () => KIR ||= new THREE.TextureLoader().loadAsync(Y + 'kirpik.webp').then(t => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; });
/** hazırsa yüzü verir; değilse yükletip null döner (hazır olunca `ol` çağrılır) */
export function yuzAl(cls, g, ol) {
  if (!YUZ.has(cls) || !KTXL) return null; g = g === 'f' ? 'f' : 'm'; const k = cls + '_' + g, v = F.get(k); if (v && v.h) return v;
  if (!v) { const o = { h: 0, bek: [] }; F.set(k, o); o.soz = Promise.all([ortak(), cinsi(g), bin(k), doku(k + '_c', 1), doku(k + '_n'), doku(k + '_o'), doku(k + '_g', 1), kirpik()]).then(([O, C, S, c, n, r, gz, kt]) => { Object.assign(o, kur(O, C, S), { O, C, tex: { c, n, r, gz, kt }, h: 1 }); for (const f of o.bek.splice(0)) f(); }).catch(e => { console.warn('yüz yüklenemedi', k, e); o.bek.length = 0; }); }
  ol && !F.get(k).hata && F.get(k).bek.push(ol); return null;
}
function kur(O, C, S) {
  const N = O.n, nv = O.vi.reduce((a, b) => Math.max(a, b), 0) + 1, pos = ac(S.pos, .3), nor = normaller(pos, O.vi, O.tri, nv), M = C.ad.length, mp = [], mn = [], km = [];
  for (let m = 0; m < M; m++) { const d = ac(C.mor.subarray(m * N * 3, (m + 1) * N * 3), C.ms), q = new Float32Array(N * 3); for (let i = 0; i < q.length; i++) q[i] = pos[i] + d[i]; const n = normaller(q, O.vi, O.tri, nv); for (let i = 0; i < n.length; i++) n[i] -= nor[i]; mp.push(new THREE.BufferAttribute(d, 3)); mn.push(new THREE.BufferAttribute(n, 3)); const kn = S.kir.length; km.push(new THREE.BufferAttribute(ac(C.kmor.subarray(m * kn, (m + 1) * kn), C.ms), 3)); }
  return { pos, nor, mp, mn, km, goz: ac(S.goz, .3), kir: ac(S.kir, .3), taban: ac(C.taban, .3), ad: C.ad, geo: {} };
}
/** geometri: kask = kafatası miğferin içine çekilmiş */
function geo(y, src, kask) {
  const K = kask ? 'k' : 'a'; if (y.geo[K]) return y.geo[K]; const O = y.O, C = y.C, N = O.n, es = C.names.map(n => Math.max(0, src.names.indexOf(n))), si = C.si.map(i => es[i]), A = (a, n, k) => new THREE.BufferAttribute(a, n, k); let pos = y.pos;
  if (kask) { pos = pos.slice(); let top = 0, cx = 0, cz = 0, c = 0; for (let i = 1; i < pos.length; i += 3) top = Math.max(top, pos[i]); for (let i = 0; i < pos.length; i += 3) if (pos[i + 1] > top - .1) { cx += pos[i]; cz += pos[i + 2]; c++; } cx /= c; cz /= c; const y0 = top - .125; for (let i = 0; i < pos.length; i += 3) { const k = Math.min(1, Math.max(0, (pos[i + 1] - y0) / .03)); if (k) { pos[i] += (cx - pos[i]) * .2 * k; pos[i + 2] += (cz - pos[i + 2]) * .2 * k; pos[i + 1] -= (pos[i + 1] - y0) * .25 * k; } } }
  const yap = idx => { const g = new THREE.BufferGeometry(); g.setAttribute('position', P); g.setAttribute('normal', Nr); g.setAttribute('uv', U); g.setAttribute('skinIndex', SI); g.setAttribute('skinWeight', SW); g.setIndex(A(idx, 1)); g.morphAttributes.position = y.mp; g.morphAttributes.normal = y.mn; g.morphTargetsRelative = true; g.userData.ortak = 1; return g; }, P = A(pos, 3), Nr = A(y.nor, 3), U = A(O.uv, 2), SI = A(si, 4), SW = A(C.sw, 4, true);
  const tek = (p, uv, idx, n, col) => { const c = p.length / 3, g = new THREE.BufferGeometry(), b = new Uint8Array(c * 4), w = new Uint8Array(c * 4); for (let i = 0; i < c; i++) { b[i * 4] = src.names.indexOf('Head'); w[i * 4] = 255; } g.setAttribute('position', A(p, 3)); g.setAttribute('uv', A(uv, 2)); if (n) g.setAttribute('normal', A(n, 3, true)); if (col) g.setAttribute('color', A(col, 3)); g.setAttribute('skinIndex', A(b, 4)); g.setAttribute('skinWeight', A(w, 4, true)); g.setIndex(A(idx, 1)); if (!n) g.computeVertexNormals(); return g; };
  const nc = O.gn.length / 3, gol = new Float32Array(nc * 3); for (let i = 0; i < nc; i++) { const v = 1 - .62 * THREE.MathUtils.smoothstep(O.gn[i * 3 + 1] / 127, .05, .46) - .22 * THREE.MathUtils.smoothstep(Math.abs(O.gn[i * 3]) / 127, .45, .8); gol[i * 3] = v; gol[i * 3 + 1] = v * .97; gol[i * 3 + 2] = v * .96; } // göz kapağının göze düşen gölgesi
  const goz = tek(y.goz, O.guv, O.gtri, O.gn, gol), kir = tek(y.kir, O.kuv, O.ktri); kir.morphAttributes.position = y.km; kir.morphTargetsRelative = true;
  return y.geo[K] = { hi: yap(O.tri), lo: yap(O.lo), goz, kir };
}
/** saç, sakal, başlık ve kulak bu kafanın ölçüsüne oturur: en yakın yüz köşelerinin kayması kadar yer değiştirir */
const yakin = (y, P, ref) => { const L = y.duk ||= [...new Set(y.O.lo)], n = P.length / 3, o = new Uint32Array(n), m = new Float32Array(n); for (let i = 0; i < n; i++) { const a = P[i * 3], b = P[i * 3 + 1], c = P[i * 3 + 2]; let e = 9, k = 0; for (const j of L) { const x = ref[j * 3] - a, q = ref[j * 3 + 1] - b, z = ref[j * 3 + 2] - c, d = x * x + q * q + z * z; if (d < e) { e = d; k = j; } } o[i] = k; m[i] = Math.sqrt(e); } return [o, m]; };
export function yuzParca(y, parts) {
  if (y.parca) return y.parca; const o = Object.create(parts), kay = r => { const [k, m] = yakin(y, r.pos, y.taban), p = r.pos.slice(); for (let i = 0; i < k.length; i++) { const f = Math.max(0, 1 - Math.max(0, m[i] - .05) / .12), j = k[i] * 3; for (let q = 0; q < 3; q++) p[i * 3 + q] += (y.pos[j + q] - y.taban[j + q]) * f; } return { ...r, pos: p }; };
  for (const n in parts) if (/^(Hair_|Head_|Ear_|Horn_|Wing_crus|Antler_|Beak_|Tusk_)/.test(n)) { let v = null; Object.defineProperty(o, n, { get: () => v ||= parts[n].map(kay) }); } return y.parca = o;
}
/** sakal çeneyle birlikte iner */
export function yuzSac(y, g) { const [k, m] = yakin(y, g.attributes.position.array, y.pos), n = k.length; g.morphAttributes.position = y.mp.map(a => { const d = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const f = Math.max(0, 1 - m[i] / .11); for (let q = 0; q < 3; q++) d[i * 3 + q] = a.array[k[i] * 3 + q] * f; } return new THREE.BufferAttribute(d, 3); }); g.morphTargetsRelative = true; }
/** ince ten: ışık kenarda kırmızıya sızar (dağılan ışık), gözde küçük sabit parıltı */
function tenYama(m) { const p = m.onBeforeCompile, k = m.customProgramCacheKey.bind(m); m.onBeforeCompile = (s, r) => { p.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', 'vec3 irradiance = saturate((dot(geometryNormal, directLight.direction) + vec3(.34, .12, .06)) / vec3(1.34, 1.12, 1.06)) * directLight.color;')); }; m.customProgramCacheKey = () => k() + 'ten'; return m; }
function gozYama(m) { const p = m.onBeforeCompile, k = m.customProgramCacheKey.bind(m); m.onBeforeCompile = (s, r) => { p.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '{ vec3 V = normalize(vViewPosition), H = normalize(V + normalize(vec3(-.45, .75, .6))); float q = max(dot(normal, H), 0.); outgoingLight += vec3(1., .95, .88) * (pow(q, 420.) * 1.5 + pow(q, 40.) * .05) + diffuseColor.rgb * .10; }\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => k() + 'goz'; return m; }
export function yuzTak(u, root, y, src, skin, kask, shade) {
  const G = geo(y, src, kask), T = y.tex, tk = (g, m, ad) => { const o = new THREE.SkinnedMesh(g, m); o.name = 'H_' + ad; o.frustumCulled = false; o.castShadow = ad === 'Yuz'; o.receiveShadow = false; root.add(o); o.bind(u.skel, new THREE.Matrix4()); u.skins.push(o); return o; };
  const my = tenYama(shade(new THREE.MeshStandardMaterial({ map: T.c, normalMap: T.n, roughnessMap: T.r, roughness: 1, metalness: 0, color: skin.clone() }), { bump: .05, scale: 9, rim: .8 })), gm = T.gz.clone(); gm.needsUpdate = true;
  const yz = tk(G.lo, my, 'Yuz'), gz = tk(G.goz, gozYama(new THREE.MeshStandardMaterial({ map: gm, roughness: .07, metalness: 0, vertexColors: true })), 'Goz'), kr = tk(G.kir, new THREE.MeshStandardMaterial({ map: T.kt, color: 0x1a1210, alphaTest: .32, roughness: .7, side: THREE.DoubleSide }), 'Kirpik');
  u.yuz = { y, G, yz, gz, kr, gm, w: u.yuz?.w || new Float32Array(y.ad.length), h: new Float32Array(y.ad.length), kir: 1 + Math.random() * 2, bak: [0, 0], bakH: [0, 0], bakT: 0, t: Math.random() * 9 }; for (const o of [yz, kr, ...u.skins.filter(o => /^H_Hair/.test(o.name) && o.morphTargetInfluences)]) { o.morphTargetInfluences = u.yuz.w; }
}
/** her karede: d = { can 0-1, aci, zafer, konus, vur, agir, oldu } → mimik hedefleri */
export function yuzTik(u, d, dt) {
  const f = u.yuz; if (!f) return; const h = f.h, ad = f.y.ad, H = (k, v) => { const i = ad.indexOf(k); h[i] = Math.max(h[i], v); }; h.fill(0); f.t += dt; const nef = .5 + .5 * Math.sin(f.t * (d.can < .35 ? 5.2 : 1.7));
  if (d.zorla) for (const k in d.zorla) H(k, d.zorla[k]);
  else if (d.oldu) { H('kapakL', .62); H('kapakR', .55); H('cene', .42); }
  else { const yr = Math.max(0, Math.min(1, (.45 - d.can) / .25)); H('catma', d.vur || d.dovus ? .75 : .16); if (yr) { H('yorgun', yr * .9); H('cene', yr * (.12 + .28 * nef)); } if (d.agir > 0) { H('bagir', Math.min(1, d.agir * 3)); H('catma', 1); } else if (d.vur > 0) H('dis', Math.min(1, d.vur * 3)); if (d.aci > 0) { H('aci', Math.min(1, d.aci * 2.4)); } if (d.zafer > 0) { H('gulum', Math.min(.85, d.zafer)); h[ad.indexOf('catma')] = 0; } if (d.konus) H('cene', d.konus); H('cene', nef * .03);
    f.kir -= dt; if (f.kir < 0) f.kir = d.dovus ? 3 + Math.random() * 4 : 1.8 + Math.random() * 3.4; if (f.kir < .16) { const k = 1 - Math.abs(f.kir - .08) / .08; H('kapakL', k); H('kapakR', k); }
    f.bakT -= dt; if (f.bakT < 0) { f.bakT = .7 + Math.random() * 2.2; f.bakH = d.dovus || Math.random() < .45 ? [0, 0] : [(Math.random() - .5) * .15, (Math.random() - .5) * .06]; } }
  const kp = [ad.indexOf('kapakL'), ad.indexOf('kapakR')]; for (let i = 0; i < h.length; i++) { const k = d.an ? 1 : kp.includes(i) && !d.oldu ? 1 - Math.exp(-dt * 60) : 1 - Math.exp(-dt * (h[i] > f.w[i] ? 16 : 6)); f.w[i] += (h[i] - f.w[i]) * k; if (f.w[i] < .001) f.w[i] = 0; }
  const b = 1 - Math.exp(-dt * 24); for (let i = 0; i < 2; i++) f.bak[i] += (f.bakH[i] - f.bak[i]) * b; f.gm.offset.set(-f.bak[0], f.bak[1]);
}
/** yakın kadrajda ince ağ, oyun kamerasında seyrek ağ (aynı köşeler, aynı mimik) */
export const yuzKat = (u, yakinMi) => { const f = u.yuz; if (!f) return; const g = yakinMi ? f.G.hi : f.G.lo; if (f.yz.geometry !== g) f.yz.geometry = g; f.kr.visible = !!yakinMi; };
