// v25 görünürlük ayıklama: kopyalı nesnelerin yalnız kameranın gördüğü bölgedekileri GPU'ya gider (eskiden bütün haritanın kopyaları her karede, gölgede ikinci kez çiziliyordu). Görüntü aynıdır: alan, görüş + gölge payından geniştir.
import * as THREE from 'three';
const PAD = 7, STEP = 2.5;
export class Cull {
  constructor() { this.clear(); this.v = new THREE.Vector3(); this.r = { x0: 0, x1: 0, z0: 0, z1: 0 }; }
  clear() { this.I = []; this.O = []; this.seen = new WeakSet(); this.lx = 1e9; this.lz = 1e9; this.k = 0; }
  /** kökteki yeni nesneleri kaydeder; tekrar çağrılabilir */
  scan(root) {
    const m = new THREE.Matrix4(), s = new THREE.Vector3(), c = new THREE.Vector3(), box = new THREE.Box3(); root.updateMatrixWorld(true);
    for (const top of root.children) {
      if (this.seen.has(top)) continue; let inst = false, lit = false, dyn = false; top.traverse(o => { if (o.isInstancedMesh) inst = true; if (o.isLight) lit = true; if (o.isSkinnedMesh || o.isPoints || o.userData.nocull) dyn = true; });
      this.seen.add(top);
      if (inst) top.traverse(o => { if (!o.isInstancedMesh || o.count < 2 || o.userData.nocull || o.frustumCulled === false) return; const g = o.geometry, n = o.count; if (!g.boundingSphere) g.computeBoundingSphere(); const b = g.boundingSphere, src = o.instanceMatrix.array.slice(0, n * 16), P = new Float32Array(n * 3), ex = [];
        for (let i = 0; i < n; i++) { m.fromArray(src, i * 16).premultiply(o.matrixWorld); c.copy(b.center).applyMatrix4(m); s.setFromMatrixScale(m); P[i * 3] = c.x; P[i * 3 + 1] = c.z; P[i * 3 + 2] = b.radius * Math.max(s.x, s.y, s.z); }
        if (o.instanceColor) ex.push([o.instanceColor, o.instanceColor.array.slice(0)]); for (const k in g.attributes) if (g.attributes[k].isInstancedBufferAttribute) ex.push([g.attributes[k], g.attributes[k].array.slice(0)]);
        o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; this.I.push({ o, n, src, P, ex, last: null }); });
      else if (!lit && !dyn && !top.isLight && !top.isSprite && top.frustumCulled !== false && (top.isMesh || top.isGroup)) { box.setFromObject(top); if (box.isEmpty()) continue; const x = (box.min.x + box.max.x) / 2, z = (box.min.z + box.max.z) / 2, r = Math.hypot(box.max.x - box.min.x, box.max.z - box.min.z) / 2; if (r < 14) this.O.push({ o: top, x, z, r, off: false }); }
    }
    this.lx = 1e9;
  }
  /** kameranın zemine düşen görüş dikdörtgeni */
  view(cam) {
    const R = this.r, v = this.v; R.x0 = R.z0 = 1e9; R.x1 = R.z1 = -1e9; cam.updateMatrixWorld();
    for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { v.set(x, y, .5).unproject(cam).sub(cam.position); const t = v.y < -.02 ? Math.min(90, -cam.position.y / v.y) : 90, X = cam.position.x + v.x * t, Z = cam.position.z + v.z * t; R.x0 = Math.min(R.x0, X); R.x1 = Math.max(R.x1, X); R.z0 = Math.min(R.z0, Z); R.z1 = Math.max(R.z1, Z); }
    R.x0 -= PAD; R.x1 += PAD; R.z0 -= PAD; R.z1 += PAD + 4;
  }
  fill(e) {
    const { o, n, src, P, ex } = e, R = this.r, d = o.instanceMatrix.array; let k = 0, h = 0;
    const idx = this._ix && this._ix.length >= n ? this._ix : (this._ix = new Uint16Array(Math.max(n, 8192))); for (let i = 0; i < n; i++) { const x = P[i * 3], z = P[i * 3 + 1], r = P[i * 3 + 2]; if (x + r > R.x0 && x - r < R.x1 && z + r > R.z0 && z - r < R.z1) { idx[k++] = i; h = (h * 31 + i) | 0; } }
    if (e.last === h && o.count === k) return; e.last = h; for (let j = 0; j < k; j++) { const a = idx[j] * 16, b = j * 16; for (let q = 0; q < 16; q++) d[b + q] = src[a + q]; }
    o.count = k; o.visible = k > 0; if (!k) return; const up = (A, w) => { A.clearUpdateRanges(); A.addUpdateRange(0, k * w); A.needsUpdate = true; }; up(o.instanceMatrix, 16);
    for (const [A, s] of ex) { const w = A.itemSize, D = A.array; for (let j = 0; j < k; j++) for (let q = 0; q < w; q++) D[j * w + q] = s[idx[j] * w + q]; up(A, w); }
  }
  update(cam) {
    const dx = cam.position.x - this.lx, dz = cam.position.z - this.lz, all = Math.hypot(dx, dz, (cam.position.y - (this.ly || 0)) * 2) > 6;
    if (!all && this.k >= this.I.length && Math.hypot(dx, dz) < STEP) return;
    if (all || this.k >= this.I.length) { this.view(cam); this.lx = cam.position.x; this.ly = cam.position.y; this.lz = cam.position.z; this.k = 0; const R = this.r; for (const e of this.O) { const on = e.x + e.r > R.x0 && e.x - e.r < R.x1 && e.z + e.r > R.z0 && e.z - e.r < R.z1; if (!on && !e.off) { e.off = true; e.was = e.o.visible; e.o.visible = false; } else if (on && e.off) { e.off = false; e.o.visible = e.was; } } }
    const to = all ? this.I.length : Math.min(this.I.length, this.k + Math.ceil(this.I.length / 3)); while (this.k < to) this.fill(this.I[this.k++]); // yürürken iş 3 kareye bölünür (pay bunu karşılar)
  }
}
