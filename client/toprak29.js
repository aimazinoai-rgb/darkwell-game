// v29 duvar dibi toprağı: her duvarın önünde gerçek kabartma (toprak + çakıl yığını). Zemini kesen kenar gürültüyle belirlenir → cetvel çizgisi yok. Tek malzeme, bölge bölge kırpılır.
import * as THREE from 'three';
import { TILE } from '../shared/data.js';
const h2 = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const ns = (x, y) => { const a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h2(a, b) * (1 - u) + h2(a + 1, b) * u) * (1 - v) + (h2(a, b + 1) * (1 - u) + h2(a + 1, b + 1) * u) * v; };
const fb = (x, y) => ns(x, y) * .55 + ns(x * 2.3 + 7, y * 2.3) * .3 + ns(x * 5.1, y * 5.1 + 3) * .15;
/** duvar uzaklığı (dünya birimi, en çok 2): komşu 3×3 karodaki dolu karoların kutusuna uzaklık */
function wallD(solid, x, z) { const cx = Math.floor(x / TILE), cz = Math.floor(z / TILE); let d = TILE; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (solid(cx + a, cz + b)) { const dx = Math.max((cx + a) * TILE - x, x - (cx + a + 1) * TILE, 0), dz = Math.max((cz + b) * TILE - z, z - (cz + b + 1) * TILE, 0); d = Math.min(d, Math.hypot(dx, dz)); } return d; }
/** yığın yüksekliği: duvara doğru yükselir, yer yer yok olur; yürünen yerde (≥ .45) ayak bileğini geçmez */
export function moundH(solid, x, z, amp = 1) { const d = wallD(solid, x, z), n = fb(x * .42, z * .42), w = .35 + n * 1.5, t = Math.max(0, 1 - d / w); return -.05 + amp * (t * t * (.16 + .62 * Math.max(0, n - .3)) + t * (fb(x * 2.6, z * 2.6) - .4) * .2); }
/** solid(x,y): dolu karo; dönen: bölge parçaları (Mesh[]) */
export function mounds(solid, W, H, mat, amp = 1) {
  const B = 10, S = 6, st = TILE / S, out = [];
  for (let by = 0; by < H; by += B) for (let bx = 0; bx < W; bx += B) { const V = [], C = [], I = [], id = new Map();
    const at = (i, j) => { const k = j * 8192 + i; let q = id.get(k); if (q !== undefined) return q; const x = i * st + (h2(i, j) - .5) * st * .5, z = j * st + (h2(j, i) - .5) * st * .5, d = wallD(solid, x, z), y = moundH(solid, x, z, amp); V.push(x, y, z); const c = (.42 + .58 * Math.min(1, d / .8)) * (.72 + .5 * fb(x * 1.3 + 9, z * 1.3)); C.push(c, c, c); id.set(k, q = V.length / 3 - 1); return q; };
    for (let y = by; y < Math.min(H, by + B); y++) for (let x = bx; x < Math.min(W, bx + B); x++) { if (solid(x, y)) continue; let near = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (solid(x + a, y + b)) near = 1; if (!near) continue;
      for (let j = y * S; j < (y + 1) * S; j++) for (let i = x * S; i < (x + 1) * S; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); if (Math.max(V[a * 3 + 1], V[b * 3 + 1], V[c * 3 + 1], V[d * 3 + 1]) < .002) continue; (i + j) % 2 ? I.push(a, c, b, b, c, d) : I.push(a, c, d, a, d, b); } }
    if (!I.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.name = 'toprak'; out.push(m); }
  return out; }
