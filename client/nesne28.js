// v28 etkileşim nesneleri: kat inişi, lütuf türbesi, yol taşı, masal sayfası, kaos kazanı — taş, demir, kemik (düz geometrik taslakların yerine)
import * as THREE from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'; import { ensurePH, propClone, propFit, pbrSet, glowTex } from './assets.js';
const C = {}, hs = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + 1.7) * 43758.5453; return v - Math.floor(v); };
/** köşeleri kırık taş blok; doku ölçüsü dünyaya göre */
function block(w, h, d, x, y, z, ry = 0, s = 1) { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) { const X = P.getX(i), Y = P.getY(i), Z = P.getZ(i), k = (X > 0) * 4 + (Y > 0) * 2 + (Z > 0) + s * 9, a = Math.abs(N.getX(i)), b = Math.abs(N.getY(i)), o = hs(s, 7) * 3; U.setXY(i, (a > .5 ? Z : X) * .42 + o, (b > .5 ? Z : Y) * .42 + o); P.setXYZ(i, X + (hs(k, 1) - .5) * .1 * Math.min(1, w), Y + (hs(k, 2) - .5) * .09 * Math.min(1, h * 2), Z + (hs(k, 3) - .5) * .1 * Math.min(1, d)); }
  g.computeVertexNormals(); return g.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)); }
/* malzeme oyun boyunca durur, dokusu durmaz: her bölgede yeniden istenir (yoksa texEvict sonrası simsiyah) */
const stone = () => { const m = C.st ||= new THREE.MeshStandardMaterial({ color: 0xd2cabd, roughness: 1 }); pbrSet('rock_wall_08').then(t => { if (t && m.map !== t.map) { const first = !m.map; Object.assign(m, t); if (first) m.needsUpdate = true; } if (t && C.well) C.well.uniforms.uM.value = t.map; }); return m; };
const iron = () => C.ir ||= new THREE.MeshStandardMaterial({ color: 0x24201d, roughness: .62, metalness: .75 });
const mesh = (g, geo, mat, sh = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = sh; m.receiveShadow = true; g.add(m); return m; };
/** tarama model: yüklenince yerine oturur */
function put(g, n, h, x, y, z, ry = 0, rx = 0, fn) { ensurePH([n], true).then(() => { const c = propClone('ph_' + n, propFit('ph_' + n, h)); if (!c) return; const w = new THREE.Group(); w.position.set(x, y, z); w.rotation.set(rx, ry, 0); w.add(c); g.add(w); fn?.(w); }); }
const glow = (g, c, s, x, y, z, o = .8) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false })); q.scale.setScalar(s); q.position.set(x, y, z); g.add(q); return q; };
/** yuvarlak kırık döşeme: dilim dilim, her biri ayrı yükseklikte */
function dais(r, n, h, s) { const L = []; for (let ring = 0; ring < 2; ring++) { const r0 = ring ? r * .56 : 0, r1 = ring ? r : r * .54, m = ring ? n : 1; for (let i = 0; i < m; i++) { if (ring && hs(i, s) < .09) continue; const a0 = i / m * 6.283 + .012, a1 = (i + 1) / m * 6.283 - .012, y = h * (ring ? .55 + hs(i, s + 1) * .3 : 1), out = r1 * (ring ? .93 + hs(i, s + 2) * .12 : 1), sh = new THREE.Shape(); if (ring) { sh.absarc(0, 0, out, a0, a1, false); sh.absarc(0, 0, r0, a1, a0, true); } else sh.absarc(0, 0, out, 0, 6.283, false);
  const g = new THREE.ExtrudeGeometry(sh, { depth: y, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 1, curveSegments: ring ? 3 : 20 }).rotateX(-Math.PI / 2), U = g.attributes.uv; for (let j = 0; j < U.count; j++) U.setXY(j, U.getX(j) * .42 + i * .37, U.getY(j) * .42 + i * .21); if (ring) g.translate(0, 0, 0).rotateX((hs(i, s + 3) - .5) * .02); L.push(g.index ? g.toNonIndexed() : g); } } return mergeGeometries(L); }

/** kat inişi: taş çerçeve, karanlığa inen gerçek basamaklar (ışın izlemeli kuyu), iki bekçi heykel */
const HX = .92, HZ = 1.28;
export function stairwell(fires, p) { const g = new THREE.Group();
  C.rim ||= mergeGeometries([[-1], [1]].flatMap(([s]) => [0, 1, 2].map(i => block(.44, .42 + hs(i, s) * .1, .9, s * (HX + .2), .2, -.92 + i * .92, 0, 3 + i + s))).concat([-1, 0, 1].map(i => block(.8, .3, .4, i * .78, .13, HZ + .18, 0, 20 + i)), [-1, 1].map(s => block(.62, .95, .62, s * (HX + .26), .46, -HZ - .2, .05 * s, 30 + s)), [-1, 1].map(s => block(.56, .6, .56, s * (HX + .24), .29, HZ + .2, -.06 * s, 34 + s)), [block(1.5, .12, .5, 0, .04, -HZ - .3, 0, 41)]));

  if (!C.well) { const t = new THREE.DataTexture(new Uint8Array([110, 104, 96, 255]), 1, 1); t.needsUpdate = true; C.well = new THREE.ShaderMaterial({ uniforms: { uM: { value: t }, uL: { value: new THREE.Vector3() }, uT: { value: 0 } }, vertexShader: 'varying vec3 vP, vC; void main(){ vP = position; vC = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 vP, vC; uniform sampler2D uM; uniform float uT;
        void main(){ vec3 d = normalize(vP - vC), o = vP; float best = 1e3; vec3 n = vec3(0.); vec2 uv = vec2(0.); const float S = .29, H = .24;
          float tx = (d.x > 0. ? ${HX} - o.x : -${HX} - o.x) / d.x; if (tx > 0.) { best = tx; n = vec3(-sign(d.x), 0., 0.); vec3 q = o + d * tx; uv = q.zy; }
          float tz = (d.z > 0. ? ${HZ} - o.z : -${HZ} - o.z) / d.z; if (tz > 0. && tz < best) { best = tz; n = vec3(0., 0., -sign(d.z)); vec3 q = o + d * tz; uv = q.xy; }
          for (int i = 0; i < 10; i++) { float f = float(i), z0 = -${HZ} + f * S, y = -(f + .35) * H;
            float t = (y - o.y) / d.y; vec3 q = o + d * t; if (t > 0. && t < best && q.z >= z0 && q.z <= z0 + S + .035) { best = t; n = vec3(0., 1., 0.); uv = q.xz + f * .37; if (q.z > z0 + S - .02) n = vec3(0., .75, .66); }
            t = (z0 - o.z) / d.z; q = o + d * t; if (i > 0 && t > 0. && t < best && q.y <= y + H && q.y >= y) { best = t; n = vec3(0., 0., 1.); uv = q.xy + f * .23; } }
          vec3 h = o + d * best, al = texture2D(uM, uv * .55).rgb * vec3(.56, .54, .5); float lip = n.y > .7 && n.y < .8 ? 1.5 : 1., dep = -h.y, wear = 1. - .22 * smoothstep(.55, .0, abs(h.x)) * n.y;
          vec3 lp = vec3(.7, -1.1, .55) - h; float fl = .85 + .15 * sin(uT * 9. + sin(uT * 23.)), k = max(dot(n, normalize(lp)), 0.) * .75 + .25; /* aşağıda bir yerde yanan meşale */
          vec3 L = vec3(2.5, 2.35, 2.2) * exp(-dep * 2.7) * (.1 + .9 * n.y + .12 * n.z) + vec3(1., .42, .13) * fl * 11. * k * (1. - .55 * step(.9, n.z)) / (.5 + dot(lp, lp) * 1.7) * smoothstep(-.15, .7, dep);
          float ao = smoothstep(0., .16, ${HX} - abs(h.x)) * .5 + .5; gl_FragColor = vec4(al * lip * wear * L * ao * exp(-max(0., dep - 1.35) * 1.6), 1.); }` }); C.wellG = new THREE.PlaneGeometry(HX * 2, HZ * 2).rotateX(-Math.PI / 2); }
  mesh(g, C.rim, stone());
  const w = new THREE.Mesh(C.wellG, C.well); w.position.y = .035; w.onBeforeRender = () => { C.well.uniforms.uT.value = performance.now() / 1000; }; g.add(w);
  for (const s of [-1, 1]) put(g, 'e_garg', .95, s * (HX + .26), .9, -HZ - .2, -s * .35);
  C.bowl ||= new THREE.LatheGeometry([[.02, 0], [.13, .02], [.22, .1], [.24, .17], [.2, .16], [.02, .08]].map(q => new THREE.Vector2(...q)), 14);
  for (const s of [-1, 1]) { const b = mesh(g, C.bowl, iron()); b.position.set(s * (HX + .24), .58, HZ + .2); fires.push({ x: p.x + s * (HX + .24), z: p.y + HZ + .2, s: .26, c: 0xff8a30, y: .78 }); }
  return g; }

/** bölge girişinde yüklenecek modeller (yoksa giriş temizliği bunları da atar) */
export const phOf = P => { const S = new Set(); for (const p of P || []) { if (p.k === 'stairs') S.add('e_garg'); else if (p.k === 'waypoint') S.add('e_obel'); else if (p.k === 'chaosmachine') S.add('e_demon'); else if (p.k === 'shrine') S.add((IDOL[p.s] || IDOL.blood)[0]); } return [...S]; };
/** lütuf türbesi: her türün kendi putu; alınınca gözleri ve mührü söner */
const IDOL = { fury: ['e_demon', .95, 0], swift: ['e_beast', .9, 0], iron: ['e_garg2', 1.15, 0], blood: ['e_skull', .72, 0], maiden: ['e_garg', 1.15, 0] };
export function shrine(p, c, sigil) { const g = new THREE.Group(), [n, h, ry] = IDOL[p.s] || IDOL.blood;
  C.ped ||= mergeGeometries([block(1.7, .2, 1.7, 0, .1, 0, .04, 50), block(1.24, .22, 1.24, 0, .3, 0, -.05, 51), block(.82, .74, .82, 0, .77, 0, .03, 52), block(1.02, .16, 1.02, 0, 1.2, 0, -.02, 53)]);
  mesh(g, C.ped, stone()); put(g, n, h, 0, 1.27, 0, ry);
  const o = new THREE.Group(); g.add(o); const e = new THREE.Color(c).lerp(new THREE.Color(1, .75, .5), .25); glow(o, c, 2.2, 0, 1.75, -.35, .3); for (const x of n === 'e_garg' || n === 'e_garg2' ? [] : [-h * .13, h * .13]) glow(o, e, h * .3, x, 1.27 + h * (n === 'e_beast' ? .62 : n === 'e_skull' ? .5 : .34), h * .42, .95); const sg = new THREE.Mesh(C.sg ||= new THREE.PlaneGeometry(3.6, 3.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: sigil, color: c, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending })); sg.position.y = .04; o.add(sg);
  C.wax ||= new THREE.MeshStandardMaterial({ color: 0x9c8a6a, roughness: .7, emissive: 0x3a1c08 }); C.cndl ||= mergeGeometries([[-.7, .62, .3], [-.56, .7, .2], [.68, .6, .34], [.6, .72, .16], [.73, -.1, .22]].map(([x, z, l]) => new THREE.CylinderGeometry(.04, .052, l, 7).translate(x, .2 + l / 2, z))); mesh(g, C.cndl, C.wax);
  g.userData.orb = o; return g; }

/** yol taşı: kırık yuvarlak döşeme üstünde eğri dikilitaşlar */
export function waystone(sigil, spin) { const g = new THREE.Group(); C.way ||= dais(1.75, 11, .22, 3); mesh(g, C.way, stone());
  [[.62, 2.3], [2.3, 1.55], [3.95, 1.75], [5.6, 2.05]].forEach(([a, h], i) => put(g, 'e_obel', h, Math.sin(a) * -1.72, -.05, Math.cos(a) * -1.72, a, 0, w => { w.rotation.z = (hs(i, 9) - .5) * .2; w.rotation.x = (hs(i, 11) - .5) * .14; }));
  const r = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.7), new THREE.MeshBasicMaterial({ map: sigil, color: 0x5a90d8, transparent: true, opacity: .85, depthWrite: false, blending: THREE.AdditiveBlending })); r.rotation.x = -Math.PI / 2; r.position.y = .28; g.add(r); spin(r); return g; }

/** masal sayfası: rünlü dikme üstünde açık eski kitap ve tek mum */
function book() { const L = [], page = (s, y) => { const q = new THREE.PlaneGeometry(.34, .46, 8, 1).rotateX(-Math.PI / 2), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const u = (P.getX(i) + .17) / .34; P.setXYZ(i, s * (u * .34 + .004), y + Math.sin(Math.min(1, u * 1.25) * 2.6) * .05 * (1 - u * .4), P.getZ(i)); } if (s < 0) { const I = q.index.array; for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; } q.computeVertexNormals(); return q; }; L.push(page(-1, .045), page(1, .045)); return mergeGeometries(L); }
function pageTex() { const c = document.createElement('canvas'); c.width = 128; c.height = 176; const x = c.getContext('2d'); x.fillStyle = '#b9a57c'; x.fillRect(0, 0, 128, 176); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(${70 + hs(i) * 50},${48 + hs(i, 1) * 30},20,${hs(i, 2) * .13})`; const r = hs(i, 3) * 9; x.fillRect(hs(i, 4) * 128, hs(i, 5) * 176, r, r); } x.fillStyle = '#2a1a10'; for (let l = 0; l < 15; l++) for (let u = 14; u < 112;) { const w = 3 + hs(l, u) * 11; if (l > 2 || u > 36) x.fillRect(u, 18 + l * 9.6, w, 2.4); u += w + 3; } x.fillStyle = '#5c1410'; x.fillRect(15, 17, 17, 23); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function talePage(fires, p) { const g = new THREE.Group(); C.lec ||= mergeGeometries([block(.62, .16, .62, 0, .08, 0, .1, 60), block(.36, .8, .36, 0, .52, 0, -.06, 61), block(.56, .12, .5, 0, .95, 0, .04, 62)]); mesh(g, C.lec, stone());
  const b = new THREE.Group(); b.position.set(0, 1.04, .02); b.rotation.x = .3; g.add(b); C.cover ||= mergeGeometries([-1, 1].map(s => new THREE.BoxGeometry(.37, .035, .5).translate(s * .185, .02, 0))); mesh(b, C.cover, C.lea ||= new THREE.MeshStandardMaterial({ color: 0x2c160c, roughness: .8 })); mesh(b, C.bk ||= book(), C.pg ||= new THREE.MeshStandardMaterial({ map: pageTex(), color: 0xd8ccb0, roughness: .95, side: THREE.DoubleSide }), false);
  const w = mesh(g, C.cn1 ||= new THREE.CylinderGeometry(.035, .045, .2, 7).translate(0, .1, 0), C.wax ||= new THREE.MeshStandardMaterial({ color: 0x9c8a6a, roughness: .7, emissive: 0x3a1c08 })); w.position.set(.36, .16, .22); w.scale.y = 1.7; glow(g, 0xffb060, 1.1, .36, .55, .22, .4); fires.push({ x: p.x + .36, z: p.y + .22, s: .1, c: 0xffa050, y: .56 }); return g; }

/** kaos kazanı: iblis kafataslarının taşıdığı dövme demir kazan, içinde erimiş ruh */
export function chaosPot(sigil, spin) { const g = new THREE.Group(); C.cd ||= dais(1.55, 10, .26, 8); mesh(g, C.cd, stone());
  C.pot ||= new THREE.LatheGeometry([[.02, 0], [.42, .05], [.78, .3], [.95, .7], [.9, 1.05], [.78, 1.2], [.92, 1.3], [.88, 1.36], [.72, 1.24], [.82, 1.04], [.86, .7], [.7, .36], [.02, .14]].map(q => new THREE.Vector2(...q)), 28); const pot = mesh(g, C.pot, iron()); pot.position.y = .5;
  C.legs ||= mergeGeometries([0, 1, 2].map(i => new THREE.CylinderGeometry(.09, .06, .95, 6).rotateZ(.32).translate(.86, .62, 0).rotateY(i * 2.094 + .5)).concat([new THREE.TorusGeometry(.95, .05, 6, 30).rotateX(Math.PI / 2).translate(0, 1.2, 0)], [0, 1, 2, 3, 4, 5].map(i => new THREE.SphereGeometry(.075, 7, 5).translate(.97, 1.2, 0).rotateY(i * 1.047)))); mesh(g, C.legs, iron());
  if (!C.melt) C.melt = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 v; uniform float uT; float w(vec2 p){ return sin(p.x * 5. + uT) * sin(p.y * 6. - uT * .8); }
    void main(){ float r = length(v), a = atan(v.y, v.x) + (1. - r) * 3.4 + uT * .7; vec2 q = vec2(cos(a), sin(a)) * r * 1.6; float n = w(q) + .6 * w(q * 2.1 + 3.) + .35 * w(q * 4.3 - 1.7), vein = smoothstep(.34, .0, abs(n - .1)); vec3 c = mix(vec3(.05, .006, .012), vec3(1.5, .28, .04), vein * (.55 + .45 * (1. - r))); c += vec3(1.6, .6, .15) * smoothstep(.22, 0., r) * .8; gl_FragColor = vec4(c * smoothstep(.86, .74, r), 1.); }` });
  const m = new THREE.Mesh(C.mlG ||= new THREE.CircleGeometry(.84, 28).rotateX(-Math.PI / 2), C.melt); m.position.y = 1.64; m.onBeforeRender = () => { C.melt.uniforms.uT.value = performance.now() / 1000; }; g.add(m); glow(g, 0xff5a18, 2.1, 0, 1.75, 0, .32);
  for (let i = 0; i < 3; i++) { const a = i * 2.094; put(g, 'e_demon', .82, Math.sin(a) * 1.12, .3, Math.cos(a) * 1.12, a); }
  const r = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: sigil, color: 0xc84a18, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending })); r.rotation.x = -Math.PI / 2; r.position.y = .035; g.add(r); spin(r); return g; }
