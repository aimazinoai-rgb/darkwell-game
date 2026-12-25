// v29 hareket motoru (yalnız görünüş; oyun konumu, hızı ve nişan aynı kalır):
//  yon()     — beden yöne yayla döner: ağır sınıf/iri canavar geç, çevik olan çabuk; vuruşta gecikmez
//  harPost() — dönüşte içe yatma, kalkışta öne, frende geriye binme; baş ve göğüs kalçadan önce yeni yöne bakar;
//              basan ayak yere kilitlenir (iki kemikli ters kinematik), durunca bacak kaymaz, adım atıp toplanır
import * as THREE from 'three';
import { durus } from './beden31.js';
const V = () => new THREE.Vector3(), Qn = () => new THREE.Quaternion(), a = V(), b = V(), c = V(), t = V(), n = V(), u1 = V(), u2 = V(), P = Qn(), I = Qn(), R = Qn(), F = Qn(), UP = new THREE.Vector3(0, 1, 0);
const wrap = d => { while (d > Math.PI) d -= 6.28319; while (d < -Math.PI) d += 6.28319; return d; }, kis = (v, m) => Math.max(-m, Math.min(m, v));
// w dönüş çabukluğu, y yatma, s omuz salınımı, d çökme
const AGIR = { w: 17, y: .8, s: .07, d: 1.25 }, ORTA = { w: 21, y: 1, s: .035, d: 1 }, CEVIK = { w: 26, y: 1.3, s: .02, d: .8 }, HUY = { barb: AGIR, crusader: AGIR, bloodknight: AGIR, hunter: CEVIK, monk: CEVIK, tempest: CEVIK };
/** görünen yön; e.s.dn = dönüş hızı, e.s.kal = kalan açı */
export function yon(e, want, dt, w) {
  const s = e.s; if (s.yy == null || dt > .25) { s.yy = want; s.dn = s.kal = 0; return want; }
  let d = wrap(want - s.yy); if (s.atk >= 0 || s.aimT > 0) w = Math.max(w, 34); const N = Math.max(1, Math.ceil(dt / .012)), h = dt / N;
  for (let i = 0; i < N; i++) { s.dn = kis(s.dn + (w * w * d - 2 * w * s.dn) * h, 17); s.yy += s.dn * h; d = wrap(want - s.yy); } s.yy = wrap(s.yy); s.kal = d; return s.yy;
}
export const huyOf = cls => HUY[cls] || ORTA;
const sakla = (H, o, pos) => { let k = H.K.get(o); if (!k) H.K.set(o, k = { q: Qn(), p: V(), on: 0 }); if (!k.on) { k.q.copy(o.quaternion); k.p.copy(o.position); k.on = 1; } };
/** karıştırıcıdan önce: eklenen dönüşleri geri al (sabit kalan izler yeniden yazılmaz, yoksa birikir) */
export function harPre(u) { const H = u.har; if (H) for (const [o, k] of H.K) if (k.on) { o.quaternion.copy(k.q); o.position.copy(k.p); k.on = 0; } }
/** kemiği dünya ekseninde döndür */
function don(H, o, r) { sakla(H, o); o.parent.getWorldQuaternion(P); I.copy(P).invert(); o.quaternion.premultiply(I.multiply(r).multiply(P)); }
function kur(u, w) { const B = {}; w.traverse(o => { if (o.isBone) B[o.name] ||= o; }); if (!B.pelvis || !B.thigh_l || !B.ball_l || !B.spine_02) return u.har = null;
  return u.har = { K: new Map(), B, L: ['l', 'r'].map(s => ({ t: B['thigh_' + s], c: B['calf_' + s], f: B['foot_' + s], b: B['ball_' + s], k: V(), o: V(), on: 0, ad: 1, y0: 0 })), rl: 0, rv: 0, pt: 0, pv: 0, dp: 0, dv: 0, mv: 0, w: 0, kt: 0, kn: '' }; }
function bacak(H, L) { // ayak bileğini L.o kadar taşı, tabanın yönü değişmesin
  L.t.getWorldPosition(a); L.c.getWorldPosition(b); L.f.getWorldPosition(c); L.f.getWorldQuaternion(F); t.copy(c).add(L.o);
  const l1 = a.distanceTo(b), l2 = b.distanceTo(c), D = Math.min(a.distanceTo(t), (l1 + l2) * .995), d0 = a.distanceTo(c), ac = (x) => Math.acos(kis((l1 * l1 + l2 * l2 - x * x) / (2 * l1 * l2), 1));
  u1.subVectors(b, a); u2.subVectors(c, b); n.crossVectors(u1, u2); if (n.lengthSq() < 1e-8) return; n.normalize();
  don(H, L.c, R.setFromAxisAngle(n, ac(d0) - ac(D))); L.c.updateWorldMatrix(false, true); L.f.getWorldPosition(c); u1.subVectors(c, a).normalize(); u2.subVectors(t, a).normalize(); don(H, L.t, R.setFromUnitVectors(u1, u2)); L.t.updateWorldMatrix(false, true);
  sakla(H, L.f); L.f.parent.getWorldQuaternion(P); L.f.quaternion.copy(P.invert().multiply(F)); L.f.updateWorldMatrix(false, true);
}
/** V30 savuruşta gövde ikiye katlanmasın: 26° üstü eğimin çoğu omurgadan geri alınır, çok çöken kalça kalkar (ayak yerinde kalır) */
const EG = .45, D0 = V(), SO = V();
function dik(H, yer, sc) {
  const B = H.B, bas = B.neck_01 || B.Head; if (!bas) return; B.pelvis.getWorldPosition(a); const al = (.8 * sc - (a.y - yer)) * .62;
  if (al > .01) { sakla(H, B.pelvis); B.pelvis.parent.getWorldQuaternion(P).invert(); D0.set(0, al, 0).applyQuaternion(P).divideScalar(Math.max(.001, B.pelvis.parent.getWorldScale(b).y)); B.pelvis.position.add(D0); B.pelvis.updateWorldMatrix(false, true); for (const L of H.L) { SO.copy(L.o); L.o.set(0, -al, 0); bacak(H, L); L.o.copy(SO); } }
  for (const [o, pay] of [[B.spine_01, .5], [B.spine_02, 1]]) { if (!o) continue; B.pelvis.getWorldPosition(a); bas.getWorldPosition(b); b.sub(a).normalize(); const e = Math.acos(kis(b.y, 1)); if (e <= EG) continue; n.crossVectors(b, UP); if (n.lengthSq() < 1e-8) continue; don(H, o, R.setFromAxisAngle(n.normalize(), (e - EG) * .95 * pay)); o.updateWorldMatrix(false, true); }
}
/** canavar: gövde salınımı agirlik29'da; burada yalnız dönüşte yatma ve ayaklar. Kare başına en çok 12 canavar (yakından uzağa değil, sabit sıra: seçim titremez) */
let say = 0; export const kareBas = () => { say = 0; };
export function harCan(w, u, s, dt, serbest) { if (u.har === null || ++say > 12) return; const H = u.har || kur(u, w); if (!H) return; if (!H.sc) { w.updateMatrixWorld(true); const L = H.L[0]; L.t.getWorldPosition(a); L.c.getWorldPosition(b); L.f.getWorldPosition(c); H.sc = (a.distanceTo(b) + b.distanceTo(c)) / .86; H.can = 1; } harPost(w, u, s, dt, serbest); }
export function harPost(w, u, s, dt, serbest) {
  const H = u.har === undefined ? kur(u, w) : u.har; if (!H || dt <= 0) return; dt = Math.min(dt, .05); const B = H.B, h = huyOf(u.cls), sc = H.sc || w.scale.y * (u.root?.scale.y || 1), kos = s.mv > .3 && !serbest;
  // yatma: merkezkaç (hız × dönüş hızı); öne/geriye: ivme. Az sönümlü yay → taşar, oturur
  const iv = (s.mv - H.mv) / dt; H.mv = s.mv; const vel = s.vel || 0, hr = serbest ? 0 : kis(-(s.dn || 0) * vel * .0075 * h.y, .24) * (H.can ? .6 : 1), hp = serbest ? 0 : (iv > 0 ? Math.min(.11, iv * .013) : Math.max(-.17, iv * .024)) * h.y + s.mv * .03;
  H.rv += ((hr - H.rl) * 170 - H.rv * 17) * dt; H.rl += H.rv * dt; H.pv += ((hp - H.pt) * 150 - H.pv * 14) * dt; H.pt += H.pv * dt;
  const hd = serbest ? 0 : (Math.min(1, Math.abs(iv) / 9) * (iv < 0 ? .1 : .05) + Math.min(.07, Math.abs(s.kal || 0) * .035 * s.mv)) * h.d; H.dv += ((hd - H.dp) * 190 - H.dv * 19) * dt; H.dp += H.dv * dt;
  const kok = B.pelvis.parent?.isBone ? B.pelvis.parent : B.pelvis, y = s.yy ?? w.rotation.y, sx = Math.cos(y), sz = -Math.sin(y); // sağ ekseni
  if (H.can) { H.pt = H.pv = H.dp = H.dv = 0; kok.updateWorldMatrix(true, false); } else w.updateMatrixWorld(true);
  if (Math.abs(H.rl) + Math.abs(H.pt) > .004) { n.set(sx, 0, sz); R.setFromAxisAngle(n, H.pt); n.set(-sz, 0, sx); I.setFromAxisAngle(n, H.rl); don(H, kok, F.multiplyQuaternions(I.clone(), R)); }
  if (H.dp > .003) { sakla(H, B.pelvis); B.pelvis.parent.getWorldQuaternion(P).invert(); a.set(0, -H.dp * sc, 0).applyQuaternion(P).divideScalar(Math.max(.001, B.pelvis.parent.getWorldScale(b).y)); B.pelvis.position.add(a); }
  if (H.can) { kok.updateWorldMatrix(false, false); B.pelvis.updateWorldMatrix(false, false); for (const L of H.L) L.t.updateWorldMatrix(false, true); } else kok.updateWorldMatrix(false, true);
  const k = H.can || serbest || s.aimT > 0 ? 0 : s.kal || 0; if (Math.abs(k) > .03) { don(H, B.spine_02, R.setFromAxisAngle(UP, kis(k * .3, .45))); B.spine_02.updateWorldMatrix(false, true); const bas = B.neck_01 || B.Head; if (bas) don(H, bas, R.setFromAxisAngle(UP, kis(k * .35, .5))); }
  if (!H.can && kos && u.cur && h.s) { const f = u.cur.time / u.cur.getClip().duration * 6.283; n.set(-sz, 0, sx); don(H, B.spine_02, R.setFromAxisAngle(n, Math.sin(f) * h.s * s.mv)); }
  if (!H.can) { H.ds = (H.ds ?? 1) + ((u.one || serbest ? .3 : 1) - (H.ds ?? 1)) * Math.min(1, dt * 9); durus(u, y, H.ds, o => sakla(H, o)); } // V31 sınıf duruşu; hamle sırasında klibe yer açar
  if (!H.can && /^#?(Kilic|Firlat)/.test(u.curName || '')) dik(H, w.position.y, sc);
  // ayaklar
  H.w += ((serbest ? 0 : 1) - H.w) * Math.min(1, dt * 14); if (H.kn !== u.curName) { H.kn = u.curName; H.kt = .2; } H.kt -= dt; const adim = H.L.some(L => L.ad < 1), yer = w.position.y;
  for (const L of H.L) { L.b.getWorldPosition(a); const yk = a.y - yer; L.y0 = Math.min(L.y0 + dt * (H.kt > 0 ? .5 : .05), yk); const basik = yk < L.y0 + (kos ? .045 : .09) * sc;
    if (serbest) { L.on = 0; L.o.multiplyScalar(Math.exp(-dt * 16)); }
    else if (kos) { L.ad = 1; if (basik && !L.on) { L.on = 1; L.k.copy(a).add(L.o); L.k.y = a.y; } b.subVectors(L.k, a).setY(0); if (L.on && (!basik || b.length() > .5 * sc)) L.on = 0; if (L.on) L.o.copy(b); else L.o.multiplyScalar(Math.exp(-dt * 13)); }
    else { if (!L.on && L.ad >= 1) { L.on = 1; L.k.copy(a).add(L.o); } b.subVectors(L.k, a).setY(0); const m = b.length();
      if (L.ad < 1) { L.ad = Math.min(1, L.ad + dt / .2); const q = L.ad * L.ad * (3 - 2 * L.ad); L.o.copy(L.k0).multiplyScalar(1 - q); L.o.y = Math.sin(L.ad * 3.1416) * .11 * sc; if (L.ad >= 1) { L.on = 1; L.k.copy(a); L.o.set(0, 0, 0); } }
      else if (m > .13 * sc && (!adim || m > .5 * sc)) { L.ad = .001; L.on = 0; (L.k0 ||= V()).copy(b); L.o.copy(b); } else L.o.copy(b); }
    if (L.o.lengthSq() > 1e-5) bacak(H, L); }
}
