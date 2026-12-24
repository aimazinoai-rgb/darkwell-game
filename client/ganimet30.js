// V30 ganimet anı: cesetten fırlar, seker, yatar; en değerlisi en son ve tek başına düşer. Her kademenin ışığı, sesi ve yerdeki izi ayrıdır.
import * as THREE from 'three';
import * as D from '../shared/data.js';
import { esyaAd, dropAd, esyaKur } from './esya30.js';
/** kademe: 5 eşsiz · 4 antik set · 3 efsanevi · 2 nadir · 1 diğer; a = Kadim */
export const kademe = d => { const it = d.item; if (!it) return d.kind === 'lgem' ? 3 : d.kind === 'jewel' ? 2 : 1; return it.set ? 4 : it.rarity >= 4 ? 5 : it.rarity === 3 || it.exc ? 3 : it.rarity === 2 ? 2 : 1; };
const HEX = d => d.kind === 'jewel' ? D.JEWELS[d.j].hex : parseInt((d.kind === 'lgem' ? D.LGEMS[d.g] : D.COMPS[d.c]).c.slice(1), 16);
/** yerdeki gerçek model; bu yolda modeli yoksa null (çağıran eski yolu kullanır) */
export function yerModel(d, son) {
  const it = d.item, ad = it ? esyaAd(it) : dropAd(d); if (!ad) return null; const kutu = new THREE.Group(), sl = it?.slot;
  const koy = () => { const r = esyaKur(ad, it ? { v: D.itemVar(it), cift: sl === 'gloves' || sl === 'boots' } : { hex: HEX(d) }); if (!r) return 0; if (r.wait) { r.wait.then(() => { if (!kutu.userData.yok) koy(); }); return 1; }
    const m = r.g, s = sl === 'chest' ? 1.1 : sl === 'helm' ? 1.5 : sl ? 1.75 : d.kind === 'comp' ? 4.6 : 4.8; m.scale.setScalar(s); if (sl === 'chest') m.rotation.x = -1.25; else if (sl === 'gloves') m.rotation.x = -1.35; else if (sl === 'boots') { m.children[1].rotation.set(0, .5, 1.45); m.children[1].position.y -= .1; } else if (sl === 'helm') m.rotation.x = -.18; else m.rotation.set(.12, 0, d.kind === 'jewel' && !['sigil', 'creation'].includes(d.j) ? .30 : 0);
    if (d.j === 'sigil') m.rotation.x = -1.1; m.traverse(o => { const q = o.isMesh && o.material; if (q && q.map && !q.emissiveMap) { q.emissiveMap = q.map; q.emissive.setHex(0xffffff); q.emissiveIntensity = sl ? .6 : .3; q.needsUpdate = true; } }); /* yerde duran eşya karanlıkta seçilsin: kendi dokusuyla hafif ışır */ const b = new THREE.Box3().setFromObject(m); m.position.y -= b.min.y - .02; m.position.x -= (b.min.x + b.max.x) / 2; m.position.z -= (b.min.z + b.max.z) / 2; kutu.add(m); kutu.userData.esya = m; son && son(); return 1; };
  if (!koy()) return null; kutu.rotation.y = d.id * 1.7 % 6.28; return kutu;
}
const UC = .62; // uçuş süresi (sn)
/** her karede: fırlama yayı, iki sekme, yerleşme. Döner: true = yerde */
export function ucus(o, dt, inis) {
  const u = o.mesh.userData, d = o.d, m = o.mesh; u.t += dt; const t = u.t - (d.w || 0); if (u.in) return true;
  if (t < 0) { m.visible = false; return false; } m.visible = true; const f = d.f || [d.x, d.y], k = Math.min(1, t / UC);
  m.position.x = f[0] + (d.x - f[0]) * k; m.position.z = f[1] + (d.y - f[1]) * k; const H = d.f ? 2.6 : 1.2;
  if (k < 1) { m.position.y = 4 * H * k * (1 - k) + (d.f ? .9 * (1 - k) : 0); if (u.gem) { u.don ??= u.gem.rotation.clone(); u.gem.rotation.x = u.don.x + (1 - k) * 9; u.gem.rotation.z = u.don.z + (1 - k) * 5; } if (u.isin) u.isin.visible = false; return false; }
  if (!u.vur) { u.vur = 1; if (u.gem && u.don) u.gem.rotation.copy(u.don); if (u.isin) u.isin.visible = true; inis(o); }
  const s = t - UC; if (s < .22) m.position.y = .30 * Math.sin(s / .22 * Math.PI); else if (s < .34) m.position.y = .08 * Math.sin((s - .22) / .12 * Math.PI); else { m.position.y = 0; u.in = 1; }
  if (u.isin && s < .3) u.isin.scale.y = u.isin.userData.h0 * (.1 + .9 * Math.min(1, s / .3)); return false;
}
/** yere değdiği an: tür sesi + kademe işareti */
export function inisSes(g, o) {
  const d = o.d, it = d.item, K = kademe(d), S = g.sound, fx = g.fx, x = d.x, y = d.y, hex = o.mesh.userData.hex || 0xffa040; if (d.kind === 'gold' || d.kind === 'pot' || d.kind === 'orb') return;
  const sl = it?.slot, k = !it || ['amulet', 'ring'].includes(sl) ? 'drop_jewel' : sl === 'weapon' ? 'drop_weapon' : ['helm', 'chest', 'gloves', 'boots'].includes(sl) ? 'drop_armor' : 'drop'; S.play(S.samples?.[k] ? k : 'drop', x, y, .8);
  if (K === 2 || d.kind === 'comp') { S.play('rare', x, y, .6); fx.light(x, y, hex, 3, 6, .6); return; } if (K < 3) return;
  fx.dust?.(x, y, .8, 6); fx.light(x, y, hex, K === 5 ? 11 : 7, K === 5 ? 15 : 10, K === 5 ? 2.2 : 1.3); S.play(K === 5 ? 'essiz' : 'legend', x, y);
  fx.emit(x, .25, y, { n: K === 5 ? 46 : 22, f: 5, c: 0xffe0b0, c2: hex, sp: K === 5 ? 5 : 3.4, up: 4.5, life: K === 5 ? 1.5 : 1, s: .15, grav: -7 });
  if (K === 5) { fx.shake = Math.max(fx.shake || 0, .35); fx.decal(x, y, 1.9, 15, { dur: 14, color: 0x3a1206, opacity: .95 }); fx.decal(x, y, 1.6, 15, { dur: 5, color: 0xff6a18, add: true, opacity: .8 }); } // eşsiz: düştüğü taş çatlar, içinden kor sızar
  if (K === 4) fx.decal(x, y, 1.5, 8, { dur: 9, color: hex, add: true, spin: .25, opacity: .7 }); // antik: dönen eski mühür
  if (it?.anc) fx.decal(x, y, 1.15, 7, { dur: 12, color: 0xffd9a0, add: true, spin: -.3, opacity: .8 }); // Kadim: altın halka
}
