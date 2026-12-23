// v27 çevreyi kullanan canavarların ekrandaki karşılığı (server/wits.js): kaldır-fırlat, cesetle beslenme, kemikten toplanma, panik
import * as THREE from 'three'; import { propClone, propFit } from './assets.js';
const FLY = []; const LIVE = new Map(); // havadaki nesneler; trolün elindeki yük (id → nesne)
const barrel = keg => { const n = keg === 1 ? 'ph_wine_barrel_01' : 'ph_e_jug2', o = propClone(n, 1), g = new THREE.Group(); if (o) { o.scale.setScalar(propFit(n, 1)); o.position.y = -.4; g.add(o); } return g; };
const drop = (G, o) => { if (o) G.scene.remove(o); }, seen = new Set(), hint = (G, k, s) => { if (seen.has(k)) return; seen.add(k); G.ui.tip && G.ui.tip(s); };
const swing = (E, d) => { E.s.atkNew = true; E.s.anim = null; E.s.atk = 0; E.s.atkDur = d; E.s.kind = 'melee'; };
export function witsFx(G, f, E) { const { fx, sound: S, phys } = G;
  switch (f.k) {
    case 'lift': { if (!E) return; const h = 2.1 * (E.info.size || 1.4); if (f.q) { const Q = G.ents.get(f.q); if (Q) FLY.push({ e: Q, hold: E, h, t: 0, d: f.t }); } else { const o = barrel(f.keg); G.scene.add(o); LIVE.set(f.id, o); FLY.push({ o, id: f.id, hold: E, h, t: 0, d: f.t + .3 }); } swing(E, f.t); S.play('mgrowl', E.x, E.y, 1); hint(G, 'lift', 'Trol bir şey kaldırdı: sersemletirsen elinde patlar!'); return; }
    case 'lob': { const o = LIVE.get(f.id), Q = f.q && G.ents.get(f.q); LIVE.delete(f.id); for (const q of FLY) if (q.id === f.id || (Q && q.e === Q)) q.dead = 1; if (o || Q) FLY.push({ o, e: Q, x: f.x, y: f.y, tx: f.tx, ty: f.ty, t: 0, d: f.t, keg: f.keg }); S.play('slam', f.x, f.y, .5); return; }
    case 'gnaw': if (E) { E.gnaw = f.t; FLY.push({ gn: E, x: f.x, y: f.y, t: 0, d: f.t, n: 0 }); } return;
    case 'fat': if (E) { const k = f.s / (E.info.size || 1); E.info.size = f.s; E.mesh.scale.multiplyScalar(k); fx.emit(E.x, 1, E.y, { n: 18, f: 13, blend: 'alpha', c: 0x5a0a08, c2: 0x1a0303, sp: 4, up: 4, life: .8, s: .4, grav: -12 }); S.play('roar', E.x, E.y, .7); G.say(E, 'Daha… fazla…'); hint(G, 'fat', 'Leş Yiyici cesedi bitirdi ve semirdi. Yerken vurursan lokmasını düşürür.'); } return;
    case 'panic': S.play('rattle', f.x, f.y, .8); hint(G, 'panic', 'Liderleri öldü: sürü dağılıyor!'); return;
    case 'bones': { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const o = propClone('hb_skull', 1); if (!o) break; const a = i * 1.26 + f.x; o.scale.setScalar(.12 + (i % 3) * .03); o.position.set(Math.cos(a) * .42, .08, Math.sin(a) * .42); o.rotation.set(a, a * 2, 0); g.add(o); } g.position.set(f.x, 0, f.y); G.scene.add(g); FLY.push({ o: g, bone: 1, x: f.x, y: f.y, t: 0, d: f.t + .3 }); hint(G, 'bones', 'Kemikler toplanıyor: üstüne basıp dağıt!'); return; }
    case 'bonesx': for (const q of FLY) if (q.bone && Math.hypot(q.x - f.x, q.y - f.y) < .3) q.dead = 1; phys.burst('bone', f.x, f.y, 12, { sp: 5, up: 5 }); S.play('bonedie', f.x, f.y, .9); return;
    case 'rise': if (E) E.lift = null; fx.dust(f.x, f.y, .9, 6); phys.burst('bone', f.x, f.y, 5, { sp: 2, up: 4 }); S.play('rattle', f.x, f.y, .9); return;
  } }
/** ent konumları yazıldıktan sonra her karede */
export function witsTick(G, dt) { for (let i = FLY.length - 1; i >= 0; i--) { const q = FLY[i], k = Math.min(1, (q.t += dt) / q.d), o = q.o || (q.e && q.e.mesh);
    if (q.dead || k >= 1 || (q.hold && q.hold.dying)) { FLY.splice(i, 1); const keep = q.dead && q.id && !q.hold?.dying; if (q.o && !keep) { drop(G, q.o); LIVE.delete(q.id); } if (q.e) { q.e.mesh.rotation.x = 0; q.e.mesh.position.y = 0; }
      if (!q.dead && q.tx != null && q.o) G.phys.burst(q.keg === 1 ? 'wood' : 'clay', q.tx, q.ty, 12, { sp: 6, up: 6 }); if (q.gn) q.gn.gnaw = 0; continue; }
    if (q.hold) { const E = q.hold.mesh.position, u = Math.min(1, q.t / .45); o.position.set(E.x, q.h * u * u * (3 - 2 * u), E.z); if (q.e) o.rotation.x = -1.4 * u; }
    else if (q.tx != null) { o.position.set(q.x + (q.tx - q.x) * k, 2.6 * (1 - k) + Math.sin(k * 3.14) * 2.2, q.y + (q.ty - q.y) * k); o.rotation.x += dt * 9; }
    else if (q.gn) { q.n -= dt; if (q.gn.dying) q.dead = 1; else if (q.n <= 0) { q.n = .42; swing(q.gn, .4); G.fx.emit(q.x, .35, q.y, { n: 7, f: 13, blend: 'alpha', c: 0x6a0c08, c2: 0x200303, sp: 2.4, up: 3, life: .6, s: .28, grav: -12 }); G.sound.play('k_meat', q.x, q.y, .5); } }
    else if (q.bone) for (let j = 0; j < o.children.length; j++) { const c = o.children[j], a = q.t * (1 + k * 5) + j * 1.26; c.position.set(Math.cos(a) * .42 * (1 - k * .5), .08 + Math.max(0, k - .35) * (1 + j * .32), Math.sin(a) * .42 * (1 - k * .5)); } } }
export function witsClear(G) { for (const q of FLY) drop(G, q.o); FLY.length = 0; LIVE.clear(); }
