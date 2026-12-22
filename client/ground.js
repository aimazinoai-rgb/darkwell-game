// v25 arazi: patika (haritada gerçekten yürünen yol), engel dibi kiri ve yürünmeyen alanda yükselti. Tek küçük doku (karo başına 4 bayt), ek çizim yok.
import * as THREE from 'three';
const BLK = t => t === 0 || t === 4 || t === 5 || t === 6;
/** R: engele yakınlık, G: patika, B: açıklık (uzaklık) */
export function edgeMap(tiles, W, H, from, goals) {
  const N = W * H, d = new Float32Array(N).fill(9), px = new Float32Array(N), q = [];
  for (let i = 0; i < N; i++) if (BLK(tiles[i])) { d[i] = 0; q.push(i); }
  for (let k = 0; k < q.length; k++) { const i = q[k], x = i % W, y = (i / W) | 0; if (d[i] > 6) break; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, j = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && d[j] > d[i] + 1) { d[j] = d[i] + 1; q.push(j); } } }
  if (from && goals.length) { // başlangıçtan her hedefe en ucuz yol (engelden uzak durur, eski yolu yeniden kullanır → dallanan patika)
    const S = from[1] * W + from[0];
    for (const [gx, gy] of goals) { const G = gy * W + gx, C = new Float32Array(N).fill(1e9), P = new Int32Array(N).fill(-1), B = Array.from({ length: 64 }, () => []); C[S] = 0; B[0].push(S); let c = 0, empty = 0;
      while (empty < 64) { const b = B[c & 63]; if (!b.length) { c++; empty++; continue; } empty = 0; const i = b.pop(); if (C[i] < c) continue; if (i === G) break; const x = i % W, y = (i / W) | 0;
        for (let a = -1; a < 2; a++) for (let e = -1; e < 2; e++) { const X = x + a, Y = y + e, j = Y * W + X; if (!a && !e || X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1 || (BLK(tiles[j]) || tiles[j] === 3) && j !== G) continue; const n = c + (px[j] ? 2 : 5 + ((X * 7919 ^ Y * 104729) >>> 3) % 6) * (a && e ? 1.4 : 1) + (d[j] < 2 ? 4 : 0) | 0; if (n < C[j]) { C[j] = n; P[j] = i; B[n & 63].push(j); } } }
      for (let i = P[G], k = 0; i >= 0 && k < 999; i = P[i], k++) px[i] = 1; } }
  const D = new Uint8Array(N * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; D[i * 4] = 255 * Math.max(0, 1 - d[i] / 2.2); D[i * 4 + 1] = px[i] * 255; D[i * 4 + 2] = Math.min(255, d[i] * 28); D[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(D, W, H); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return { tex: t, d, path: px };
}
/** yalnız dört yanı da yürünmeyen köşeler yükselir: yürünen yer tam düz kalır (ayak gömülmez) */
export function raise(geo, tiles, W, H, d, amp) {
  const P = geo.attributes.position, h = new Float32Array((W + 1) * (H + 1)), at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : tiles[y * W + x];
  for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) { let ok = true, lo = 9; for (const [a, b] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const t = at(x + a, y + b); if (t !== 0 && t !== 4) ok = false; } if (!ok) continue; const e = Math.min(x, y, W - x, H - y); lo = e < 4 ? 1.7 : 1; h[y * (W + 1) + x] = amp * lo * (.55 + .45 * Math.sin(x * 1.7 + y * .9) * Math.cos(y * 1.3 - x * .6) + .25 * Math.random()); }
  for (let i = 0; i < h.length; i++) P.setY(i, h[i]); geo.computeVertexNormals();
  return (x, z) => { const u = Math.max(0, Math.min(W - .001, x / 2)), v = Math.max(0, Math.min(H - .001, z / 2)), a = u | 0, b = v | 0, s = u - a, t = v - b, k = b * (W + 1) + a; return (h[k] * (1 - s) + h[k + 1] * s) * (1 - t) + (h[k + W + 1] * (1 - s) + h[k + W + 2] * s) * t; };
}

/** v26: yürünen karo maskesi — tehlike işaretleri duvarın ötesindeki boşluğa taşmasın (fx.dangerMat kullanır) */
export const WALKU = { wk: { value: null }, ws: { value: new THREE.Vector2(1, 1) } };
export function setWalk(tiles, W, H, tile, walk) {
  const d = new Uint8Array(W * H); for (let i = 0; i < d.length; i++) d[i] = walk(tiles[i]) ? 255 : 0;
  WALKU.wk.value?.dispose(); const t = WALKU.wk.value = new THREE.DataTexture(d, W, H, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; WALKU.ws.value.set(1 / (W * tile), 1 / (H * tile));
}
