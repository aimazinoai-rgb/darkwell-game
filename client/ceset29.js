// v29 eklemli ceset: insan iskeletli canavar ölünce hazır ölüm klibi yerine gövdesi eklemlerinden çöker (yalnız görünüş).
// 15 nokta + çubuklar (Verlet). Yere, duvara ve yamaca değer; ilk yarım saniye kas direnci vardır, sonra boşalır.
import * as THREE from 'three';
const V = () => new THREE.Vector3(), Qn = () => new THREE.Quaternion(), a = V(), b = V(), c = V(), d = V(), e = V(), M = new THREE.Matrix4(), q = Qn(), q1 = Qn(), q2 = Qn(), Qk = Qn(), Qg = Qn();
const AD = ['pelvis', 'spine_02', 'neck_01', 'Head', 'upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r', 'hand_l', 'hand_r', 'thigh_l', 'thigh_r', 'calf_l', 'calf_r', 'foot_l', 'foot_r'];
const [KAL, BEL, BOY, BAS, OL, OR, DL, DR, EL, ER, HL, HR, ZL, ZR, AL, AR] = AD.map((_, i) => i);
// yerden en az yükseklik (boy oranı) ve ağırlık
const YAR = [.085, .085, .075, .085, .075, .075, .04, .04, .03, .03, .07, .07, .05, .05, .045, .045], AG = [5, 5, 4, 2, 3, 3, 1.4, 1.4, .8, .8, 3, 3, 1.8, 1.8, 1.2, 1.2];
// sert çubuklar (kemik) ve gövdeyi katı tutan çaprazlar
const KEMIK = [[KAL, HL], [KAL, HR], [HL, HR], [KAL, BEL], [BEL, HL], [BEL, HR], [BEL, BOY], [BOY, OL], [BOY, OR], [OL, OR], [BEL, OL], [BEL, OR], [BOY, BAS], [OL, DL], [OR, DR], [DL, EL], [DR, ER], [HL, ZL], [HR, ZR], [ZL, AL], [ZR, AR]];
// yalnız kısalamaz: [i, j, en az oran] — katlanma sınırı
const SINIR = [[KAL, BOY, .72], [KAL, BAS, .7], [BEL, BAS, .82], [OL, BAS, .7], [OR, BAS, .7], [HL, AL, .42], [HR, AR, .42], [OL, EL, .4], [OR, ER, .4], [OL, HL, .74], [OR, HR, .74], [OL, HR, .74], [OR, HL, .74]];
const AYRI = [[ZL, ZR, .13], [AL, AR, .1], [EL, BEL, .13], [ER, BEL, .13], [DL, BEL, .14], [DR, BEL, .14], [EL, ER, .08], [ZL, BEL, .2], [ZR, BEL, .2]];
const DUV = [1, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1]; // duvara bakılan noktalar
let canli = 0; export const sayi = () => canli;
/* v31 yığın: yerdeki bedenler; sonra düşen öncekinin üstüne oturur (yalnız kendinden eskiye bakar → karşılıklı tırmanma olmaz) */
const YIGIN = new Set(), IRI = [[KAL, .1], [BEL, .1], [BOY, .085], [BAS, .075], [HL, .075], [HR, .075], [ZL, .055], [ZR, .055]]; let sira = 0;
const uyandir = (x, z, r, ben) => { for (const q of YIGIN) if (q !== ben && q.uy && Math.hypot(q.p[BEL].x - x, q.p[BEL].z - z) < r) { q.uy = false; canli++; q.dur = 0; q.t = Math.min(q.t, 4); } };

export class Ceset {
  /** kök: canavar ağı (konumu ve yönü ayarlanmış, iskeleti o anki pozda). it: { x, z } vuruş hızı (m/sn), guc: 0–1 */
  static kur(kok, it, guc, hiz) {
    const B = {}; kok.updateMatrixWorld(true); kok.traverse(o => { if (o.isBone) B[o.name === 'head' ? 'Head' : o.name] ||= o; }); if (AD.some(n => !B[n]) || !B.spine_01 || !B.spine_03) return null;
    const R = new Ceset(); R.kok = kok; R.B = B; R.p = AD.map(n => B[n].getWorldPosition(V())); { const H = R.p[BAS]; a.subVectors(H, R.p[BOY]); H.addScaledVector(a, .9); } /* baş noktası kafatasının ortası */
    const y0 = kok.position.y; R.boy = 0; for (const p of R.p) R.boy = Math.max(R.boy, p.y - y0); { a.subVectors(R.p[KAL], R.p[BEL]); const bc = R.p[HL].distanceTo(R.p[ZL]) + R.p[ZL].distanceTo(R.p[AL]); R.boy = Math.max(R.boy, bc * 2.1); } if (!(R.boy > .4 && R.boy < 9)) return null;
    R.t = 0; R.dur = 0; R.uy = false; R.C = KEMIK.map(([i, j]) => [i, j, R.p[i].distanceTo(R.p[j])]); const L = (i, j) => R.p[i].distanceTo(R.p[j]);
    const bac = L(HL, ZL) + L(ZL, AL), kol = L(OL, DL) + L(DL, EL), gov = L(KAL, BEL) + L(BEL, BOY), bas = L(BOY, BAS); const tam = { [HL + ',' + AL]: bac, [HR + ',' + AR]: bac, [OL + ',' + EL]: kol, [OR + ',' + ER]: kol, [KAL + ',' + BOY]: gov, [KAL + ',' + BAS]: gov + bas, [BEL + ',' + BAS]: L(BEL, BOY) + bas };
    R.S = SINIR.map(([i, j, k]) => [i, j, (tam[i + ',' + j] ?? L(i, j)) * k]); R.Y = AYRI.map(([i, j, k]) => [i, j, k * R.boy]);
    // kas: ölüm anındaki poz kısa süre korunur, dizler önce boşalır
    R.K = [[HL, AL, .5], [HR, AR, .5], [OL, EL, .8], [OR, ER, .8], [DL, HL, .5], [DR, HR, .5], [KAL, BOY, 1], [ZL, ZR, .6], [BAS, KAL, 1]].map(([i, j, k]) => [i, j, L(i, j), k * (.75 + Math.random() * .5)]);
    // ilk hız: vuruş gövdenin üstünden vurur, biraz rastgelelik iki ölümü birbirinden ayırır
    const g = 9.8 * (R.boy > 2.4 ? 1.35 : 1.7); R.g = g; const dz = Math.random() < .5 ? 1 : -1, yan = (Math.random() - .5) * 1.6; R.o = R.p.map((p, i) => { const h = (p.y - y0) / R.boy, k = .35 + h * (1 + guc), r = .5 + .5 * guc; const vx = (hiz?.x || 0) + it.x * k - it.z * yan * .18 * h + (Math.random() - .5) * r, vz = (hiz?.z || 0) + it.z * k + it.x * yan * .18 * h + (Math.random() - .5) * r, vy = (it.y || 0) * (.6 + h * .5); return V().set(vx, vy, vz); });
    if (Math.hypot(it.x, it.z) < 1.2) { R.cok = 1; const s = dz > 0 ? ZL : ZR; a.set(Math.sin(kok.rotation.y), 0, Math.cos(kok.rotation.y)); for (const i of [ZL, ZR]) R.o[i].addScaledVector(a, i === s ? 1.6 : .8); const on = Math.random() < .55 ? .9 : -.7; for (const i of [BAS, BOY, OL, OR]) R.o[i].addScaledVector(a, on); } // ucu ucuna ölen dizlerinin üstüne çöker, sonra öne ya da geriye devrilir
    // kemik yönleri
    R.q0 = {}; for (const n of [...AD, 'spine_01', 'spine_03']) R.q0[n] = B[n].getWorldQuaternion(Qn()); R.fk = R.cer(HL, HR, KAL, BEL, Qn()); R.fg = R.cer(OL, OR, BEL, BOY, Qn()); R.d0 = {}; for (const [n, i, j] of UZUV) R.d0[n] = V().subVectors(R.p[j], R.p[i]).normalize(); for (const n in R.q0) B[n].userData.ck = 1; R.kp = V().copy(R.p[KAL]).sub(kok.position); R.yk = 0; canli++; return R;
  }
  /** iki yan nokta + omurga yönünden tam eksen takımı */
  cer(l, r, alt, ust, out) { a.subVectors(this.p[ust], this.p[alt]).normalize(); b.subVectors(this.p[l], this.p[r]); b.addScaledVector(a, -b.dot(a)).normalize(); c.crossVectors(b, a); return out.setFromRotationMatrix(M.makeBasis(b, a, c)); }
  it(x, z, r, pw) { let v = 0; this.p.forEach((p, i) => { const dx = p.x - x, dz = p.z - z, m = Math.hypot(dx, dz); if (m < r) { const f = pw * (1 - m / r); this.o[i].x += dx / (m || 1) * f; this.o[i].z += dz / (m || 1) * f; this.o[i].y += f * .55; v = 1; } }); if (v && this.uy) { this.uy = false; canli++; this.t = Math.min(this.t, 3); uyandir(this.p[BEL].x, this.p[BEL].z, this.boy * .7, this); } if (v) this.dur = 0; return v; }
  /** engel(x, z, r) duvar mı, zem(x, z) yer yüksekliği. Dönüş: yere ilk çarpma hızı (ses/toz için) */
  adim(dt, engel, zem) {
    if (this.uy) return 0; const N = dt > .03 ? 3 : 2, h = Math.min(dt, .05) / N, P = this.p, O = this.o, y0 = this.y0 ??= this.kok.position.y; let carp = 0; this.t += dt; if (!this.no) { this.no = ++sira; YIGIN.add(this); }
    const T = this.T ||= []; T.length = 0; for (const q of YIGIN) if (q.no < this.no && Math.hypot(q.p[BEL].x - P[BEL].x, q.p[BEL].z - P[BEL].z) < (q.boy + this.boy) * .62) for (const [i, k] of IRI) T.push(q.p[i], k * q.boy);
    const taban = i => { const p = P[i]; let y = 0; for (let j = 0; j < T.length; j += 2) { const u = T[j], R = T[j + 1] + YAR[i] * this.boy * .6, m = (u.x - p.x) ** 2 + (u.z - p.z) ** 2; if (m < R * R) { const q = u.y - y0 + Math.sqrt(R * R - m); if (q > y && q < this.boy * .3) { y = q; O[i].x += (p.x - u.x) * .5; O[i].z += (p.z - u.z) * .5; } } } /* sırtından yana kayar, kule olmaz */ return y > 0 ? Math.min(y, p.y - y0 - YAR[i] * this.boy + .02) : 0; }, Y0 = this.Y0 ||= [];
    for (let s = 0; s < N; s++) {
      for (let i = 0; i < P.length; i++) { const v = O[i]; v.y -= this.g * h; const k = 1 - .35 * h; v.multiplyScalar(k); const L = v.length(); if (L > 22) v.multiplyScalar(22 / L); (this.e ||= P.map(V))[i].copy(P[i]); P[i].addScaledVector(v, h); }
      for (let i = 0; i < P.length; i++) Y0[i] = y0 + Math.max(zem ? Math.max(0, zem(P[i].x, P[i].z)) : 0, T.length ? taban(i) : 0) + YAR[i] * this.boy;
      const kas = Math.max(0, 1 - this.t / (this.cok ? .55 : .38)) * .22;
      for (let n = 0; n < 5; n++) {
        if (kas > 0 && n < 3) for (const [i, j, L, k] of this.K) this.cek(i, j, L, kas * k, 0);
        for (const [i, j, L] of this.S) this.cek(i, j, L, .6, 1); for (const [i, j, L] of this.Y) this.cek(i, j, L, .5, 1);
        this.mente(ZL, HL, AL, 1); this.mente(ZR, HR, AR, 1); this.mente(DL, OL, EL, -1); this.mente(DR, OR, ER, -1);
        for (const [i, j, L] of this.C) this.cek(i, j, L, 1, 0);
        for (let i = 0; i < P.length; i++) { const p = P[i]; if (p.y < Y0[i]) p.y = Y0[i]; }
      }
      for (let i = 0; i < P.length; i++) { const p = P[i], E = this.e[i], v = O[i]; if (engel && DUV[i]) { if (engel(p.x, E.z, .12)) { p.x = E.x; v.x *= -.2; } if (engel(E.x, p.z, .12)) { p.z = E.z; v.z *= -.2; } }
        const vy = v.y; v.subVectors(p, E).divideScalar(h); if (T.length && v.y > vy && v.y > .5) v.y = Math.max(vy, .5); /* altındaki beden mancınık olmaz */ const y = Y0[i]; if (p.y <= y + .004) { if (vy < -2) carp = Math.max(carp, -vy * AG[i] / 5); if (v.y > 0 && vy < 0) v.y *= .12; const f = Math.exp(-(i === AL || i === AR ? 5 : 9) * h); v.x *= f; v.z *= f; } }
    }
    // iç sönüm: kaslı et sarkaç gibi salınmaz; yere değdikten sonra yukarı sıçrama yok
    a.set(0, 0, 0); let w = 0, yer = 0; for (let i = 0; i < P.length; i++) { a.addScaledVector(O[i], AG[i]); w += AG[i]; if (P[i].y < y0 + YAR[i] * this.boy + .03) yer++; } a.divideScalar(w); if (yer) this.dey = 1; const s1 = Math.exp(-(this.dey ? 7 : 2.2) * dt); for (const v of O) { v.sub(a).multiplyScalar(s1).add(a); if (this.dey && v.y > .9) v.y = .9; } if (yer > 5) { const f = Math.exp(-4 * dt); for (const v of O) { v.x *= f; v.z *= f; } }
    let e2 = 0; for (const v of O) e2 = Math.max(e2, v.lengthSq()); this.dur = e2 < .1 || this.t > 5 ? this.dur + dt : 0; if (this.t > .8 && this.dur > .25) { this.uy = true; canli--; } return carp;
  }
  /** i–j uzaklığını L'ye getir; tek: yalnız kısaysa it */
  cek(i, j, L, k, tek) { const P = this.p, A = P[i], B = P[j]; d.subVectors(B, A); const m = d.length(); if (tek && m >= L) return; const w = AG[i] / (AG[i] + AG[j]); d.multiplyScalar((m - L) / (m || 1) * k); A.addScaledVector(d, 1 - w); B.addScaledVector(d, -w); }
  /** diz yalnız öne, dirsek yalnız arkaya kırılır */
  mente(o, u, a_, yon) { const P = this.p; b.subVectors(P[OL], P[OR]); const G = yon > 0 ? [HL, HR, KAL, BEL] : [OL, OR, BEL, BOY]; b.subVectors(P[G[0]], P[G[1]]); a.subVectors(P[G[3]], P[G[2]]); c.crossVectors(b, a).normalize(); e.addVectors(P[u], P[a_]).multiplyScalar(.5); const s = d.subVectors(P[o], e).dot(c) * yon; if (s < 0) { const f = -s * yon * .35, k = -f * AG[o] / (AG[u] + AG[a_]); P[o].addScaledVector(c, f); P[u].addScaledVector(c, k); P[a_].addScaledVector(c, k); /* itme toplamı sıfır: gövde kendiliğinden hızlanmaz */ } }
  /** noktalardan kemiklere */
  yaz() {
    const { B, p, kok } = this; kok.position.x = p[KAL].x - this.kp.x; kok.position.z = p[KAL].z - this.kp.z; kok.updateWorldMatrix(true, false); for (let o = B.pelvis.parent, L = []; ; o = o.parent) { if (o === kok) { for (const u of L.reverse()) { u.updateMatrix(); u.matrixWorld.multiplyMatrices(u.parent.matrixWorld, u.matrix); } break; } L.push(o); }
    this.cer(HL, HR, KAL, BEL, Qk).multiply(q.copy(this.fk).invert()); this.cer(OL, OR, BEL, BOY, Qg).multiply(q.copy(this.fg).invert());
    this.koy('pelvis', Qk, p[KAL]); this.koy('spine_01', q1.copy(Qk).slerp(Qg, .35)); this.koy('spine_02', q1.copy(Qk).slerp(Qg, .7)); this.koy('spine_03', Qg);
    for (const [n, i, j, k] of UZUV) { const T = k === 1 ? Qk : k === 2 ? Qg : this.son[k]; d.subVectors(p[j], p[i]).normalize(); e.copy(this.d0[n]).applyQuaternion(T); q2.setFromUnitVectors(e, d).multiply(T); (this.son ||= {})[n] = (this.son[n] || Qn()).copy(q2); this.koy(n, q2); }
  }
  koy(n, D, yer) { const o = this.B[n], u = o.parent; if (!u.userData.ck) { u.updateMatrix(); u.matrixWorld.multiplyMatrices(u.parent.matrixWorld, u.matrix); } u.matrixWorld.decompose(a, q, b); q.normalize().invert(); o.quaternion.copy(q.multiply(D).multiply(this.q0[n])); if (yer) { o.position.copy(yer).applyMatrix4(M.copy(u.matrixWorld).invert()); } o.updateMatrix(); o.matrixWorld.multiplyMatrices(u.matrixWorld, o.matrix); }
  sil() { YIGIN.delete(this); if (!this.uy) { this.uy = true; canli--; } }
}
// kemik, başlangıç noktası, bitiş noktası, üst dönüş (1 kalça, 2 göğüs, ya da üst kemik)
const UZUV = [['neck_01', BOY, BAS, 2], ['Head', BOY, BAS, 'neck_01'], ['upperarm_l', OL, DL, 2], ['upperarm_r', OR, DR, 2], ['lowerarm_l', DL, EL, 'upperarm_l'], ['lowerarm_r', DR, ER, 'upperarm_r'], ['thigh_l', HL, ZL, 1], ['thigh_r', HR, ZR, 1], ['calf_l', ZL, AL, 'thigh_l'], ['calf_r', ZR, AR, 'thigh_r']];
