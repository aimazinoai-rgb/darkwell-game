// Prosedürel düşük-poligon karakter ve canavar modelleri + animasyon
import * as THREE from 'three';
const G = {
  box: new THREE.BoxGeometry(1, 1, 1), sph: new THREE.SphereGeometry(1, 14, 10), sphLo: new THREE.SphereGeometry(1, 8, 6),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 10), cone: new THREE.ConeGeometry(1, 1, 10), cap: new THREE.CapsuleGeometry(1, 1, 4, 8),
  halfSph: new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), tor: new THREE.TorusGeometry(1, .15, 6, 14),
};
function mat(color, o = {}) { return new THREE.MeshStandardMaterial({ color, roughness: o.r ?? .75, metalness: o.m ?? .1, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 1, transparent: !!o.t, opacity: o.op ?? 1, side: o.ds ? THREE.DoubleSide : THREE.FrontSide }); }
function part(geo, m, sx, sy, sz, x = 0, y = 0, z = 0, parent) { const me = new THREE.Mesh(geo, m); me.scale.set(sx, sy, sz); me.position.set(x, y, z); me.castShadow = true; if (parent) parent.add(me); return me; }
function pivot(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }

function weaponMesh(kind, rarityColor) {
  const g = new THREE.Group(), steel = mat(0xb8bcc4, { m: .85, r: .3 }), wood = mat(0x4a2e1a), glow = rarityColor ? mat(rarityColor, { e: rarityColor, ei: .6 }) : null;
  if (kind === 'axe' || kind === 'cleaver') {
    part(G.cyl, wood, .04, kind === 'cleaver' ? .7 : 1.1, .04, 0, -.4, 0, g);
    part(G.box, steel, .05, kind === 'cleaver' ? .55 : .38, kind === 'cleaver' ? .5 : .34, 0, kind === 'cleaver' ? -.75 : -.85, .15, g);
  } else if (kind === 'sword') { part(G.box, steel, .05, 1.1, .1, 0, -.75, 0, g); part(G.box, mat(0x8a6a2a, { m: .7 }), .06, .05, .32, 0, -.18, 0, g); }
  else if (kind === 'staff') { part(G.cyl, wood, .035, 1.7, .035, 0, -.45, 0, g); const orb = part(G.sph, mat(0x66aaff, { e: 0x3377ff, ei: 1.5 }), .12, .12, .12, 0, -1.35, 0, g); orb.name = 'orb'; }
  else if (kind === 'bow') { const b = part(G.tor, wood, .5, .5, .4, 0, -.3, 0, g); b.scale.set(.5, .6, .5); b.rotation.y = Math.PI / 2; part(G.cyl, mat(0xdddddd), .005, .6, .005, 0, -.3, -.02, g); }
  else if (kind === 'mace') { part(G.cyl, wood, .04, .8, .04, 0, -.3, 0, g); part(G.sphLo, steel, .16, .16, .16, 0, -.75, 0, g); }
  else if (kind === 'scythe') { part(G.cyl, wood, .035, 1.8, .035, 0, -.5, 0, g); part(G.box, steel, .04, .08, .8, 0, -1.35, .35, g); }
  if (glow) g.children.forEach(c => { if (c.material === steel) { c.material = steel.clone(); c.material.emissive.setHex(rarityColor); c.material.emissiveIntensity = .35; } });
  return g;
}

// humanoid
export function humanoid(o) {
  const root = new THREE.Group(), body = pivot(root, 0, 0, 0); root.userData.body = body;
  const skin = mat(o.skin ?? 0xc8a07a), cloth = mat(o.cloth ?? 0x553322), armor = mat(o.armor ?? 0x777777, { m: o.armorMetal ?? .6, r: .45 }), dark = mat(0x1a1410);
  const [sx, sy, sz] = o.scale || [1, 1, 1];
  body.scale.set(sx, sy, sz);
  const hips = pivot(body, 0, .9, 0);
  const legL = pivot(hips, -.14, 0, 0), legR = pivot(hips, .14, 0, 0);
  for (const l of [legL, legR]) { part(G.box, o.bony ? skin : cloth, o.bony ? .09 : .2, .55, o.bony ? .09 : .22, 0, -.28, 0, l); part(G.box, o.bony ? skin : dark, o.bony ? .1 : .22, .38, o.bony ? .1 : .26, 0, -.68, .02, l); }
  const torso = pivot(hips, 0, 0, 0); torso.rotation.x = o.hunch || 0;
  if (o.robe) { const r = part(G.cone, cloth, .42, 1.25, .42, 0, -.1, 0, torso); r.rotation.x = Math.PI; r.position.y = .1; }
  if (o.bony) { part(G.box, skin, .1, .55, .1, 0, .35, 0, torso); for (let i = 0; i < 4; i++) part(G.tor, skin, .2 - i * .015, .2, .25, 0, .25 + i * .1, 0, torso).rotation.x = Math.PI / 2; }
  else part(G.box, o.robe ? cloth : armor, .56, .62, .32, 0, .35, 0, torso);
  if (o.belt !== false && !o.bony) part(G.box, dark, .58, .08, .34, 0, .06, 0, torso);
  if (o.pads) for (const s of [-1, 1]) part(G.sph, armor, .17, .12, .17, s * .34, .66, 0, torso);
  if (o.cape) { const c = part(G.box, mat(o.cape, { ds: 1 }), .55, .9, .03, 0, .2, -.2, torso); c.rotation.x = .12; root.userData.cape = c; }
  const neck = pivot(torso, 0, .72, 0);
  const head = part(o.bony ? G.sph : G.sph, skin, .19, .21, .2, 0, .17, 0, neck);
  if (o.helm) part(G.halfSph, armor, .22, .22, .22, 0, .2, 0, neck);
  if (o.hood) { const h = part(G.cone, cloth, .27, .5, .27, 0, .3, -.02, neck); }
  if (o.crown) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; part(G.cone, mat(0xd4af37, { m: .9, r: .3, e: 0x442200 }), .04, .16, .04, Math.cos(a) * .17, .38, Math.sin(a) * .17, neck); }
  if (o.horns) for (const s of [-1, 1]) { const h = part(G.cone, mat(0x2a2018, { r: .5 }), .06, .4 * (o.hornScale || 1), .06, s * .16, .38, 0, neck); h.rotation.z = -s * .6; }
  if (o.beard) part(G.cone, mat(o.beard), .14, .3, .1, 0, -.02, .12, neck).rotation.x = Math.PI;
  if (o.eyes) { const em = mat(o.eyes, { e: o.eyes, ei: 3 }); for (const s of [-1, 1]) part(G.sphLo, em, .035, .03, .03, s * .07, .2, .18, neck); }
  const armL = pivot(torso, -.36, .6, 0), armR = pivot(torso, .36, .6, 0);
  for (const a of [armL, armR]) { part(G.box, o.bony ? skin : (o.robe ? cloth : armor), o.bony ? .08 : .16, .4, o.bony ? .08 : .16, 0, -.2, 0, a); part(G.box, o.bony ? skin : (o.gloves ? armor : skin), o.bony ? .07 : .14, .36, o.bony ? .07 : .14, 0, -.55, 0, a); }
  if (o.weapon) { const w = weaponMesh(o.weapon, o.wglow); w.position.set(0, -.68, .05); w.rotation.x = Math.PI / 2 * (o.weapon === 'bow' ? 0 : 1); armR.add(w); root.userData.weapon = w; if (o.weapon === 'bow') { w.rotation.set(0, 0, 0); armL.add(w); w.position.set(0, -.6, .1); } }
  if (o.shield) { const s = part(G.cyl, armor, .32, .06, .32, -.06, -.45, .12, armL); s.rotation.x = Math.PI / 2; s.rotation.z = Math.PI / 2; }
  if (o.wings) for (const s of [-1, 1]) { const w = part(G.box, mat(o.wings, { ds: 1, r: .9 }), .9, .6, .02, s * .5, .5, -.25, torso); w.rotation.y = s * .5; w.rotation.z = s * .3; (root.userData.wings ||= []).push(w); }
  Object.assign(root.userData, { legL, legR, armL, armR, torso, head, neck, kind: 'h', baseY: 0, cast: o.cast, bow: o.weapon === 'bow', float: o.float });
  collectMats(root);
  return root;
}
function quadruped(o) {
  const root = new THREE.Group(), body = pivot(root, 0, 0, 0); root.userData.body = body; body.scale.setScalar(o.s || 1);
  const m = mat(o.color, { r: .9 }), em = mat(0xff3300, { e: 0xff3300, ei: 3 });
  const torso = pivot(body, 0, .62, 0); part(G.box, m, .42, .38, 1.0, 0, 0, 0, torso); part(G.box, m, .36, .3, .3, 0, .1, .45, torso);
  for (let i = 0; i < 5; i++) part(G.cone, mat(0x1a0d08), .05, .2, .05, 0, .25, .3 - i * .17, torso);
  const neck = pivot(torso, 0, .15, .55); part(G.box, m, .28, .26, .42, 0, 0, .2, neck); part(G.box, mat(0x2a1a14), .2, .1, .25, 0, -.1, .38, neck);
  for (const s of [-1, 1]) part(G.sphLo, em, .04, .04, .04, s * .09, .05, .4, neck);
  const legs = []; for (const [x, z] of [[-.16, .38], [.16, .38], [-.16, -.38], [.16, -.38]]) { const l = pivot(torso, x, -.1, z); part(G.box, m, .1, .55, .12, 0, -.28, 0, l); legs.push(l); }
  const tail = pivot(torso, 0, .1, -.5); part(G.box, m, .06, .06, .45, 0, 0, -.22, tail); tail.rotation.x = .5;
  Object.assign(root.userData, { legs, torso, neck, tail, kind: 'q' }); collectMats(root); return root;
}
function collectMats(root) { const ms = new Set(); root.traverse(o => { if (o.isMesh) ms.add(o.material); }); root.userData.mats = [...ms]; root.userData.emis = [...ms].map(m => [m.emissive.getHex(), m.emissiveIntensity]); }

const RCOL = [0, 0x4466ff, 0xffdd33, 0xff8811, 0xd8b77a];
export function playerModel(cls, race, races, classes, wr = 0) {
  const R = races[race], C = classes[cls], skin = R.skin;
  const base = { skin, scale: R.scale, beard: race === 'dwarf' ? 0x6a3a1a : race === 'human' && cls === 'barb' ? 0x3a2414 : null, wglow: RCOL[wr] || 0 };
  if (cls === 'barb') return humanoid({ ...base, cloth: 0x4a3020, armor: 0x5a4a3a, armorMetal: .3, pads: true, weapon: 'axe', helm: race !== 'orc', horns: true, hornScale: .6, gloves: true });
  if (cls === 'sorc') return humanoid({ ...base, cloth: 0x2a2450, armor: 0x2a2450, robe: true, hood: true, weapon: 'staff', cape: 0x1a1640, cast: true, belt: true });
  if (cls === 'hunter') return humanoid({ ...base, cloth: 0x222222, armor: 0x3a2a2a, armorMetal: .2, weapon: 'bow', cape: 0x5a1010, hood: true, gloves: true });
  return humanoid({ ...base, cloth: 0x2a3420, armor: 0x4a5a3a, armorMetal: .7, pads: true, helm: true, weapon: 'mace', shield: true, gloves: true, cape: 0x2a4a1a, eyes: 0x88ff44 });
}
export function monsterModel(type, def, elite) {
  const c = def.color; let m;
  switch (def.model) {
    case 'zombie': m = humanoid({ skin: c, cloth: 0x3a3428, armor: 0x3a3428, armorMetal: 0, hunch: .45, eyes: 0xccff66, belt: false }); m.userData.zombie = 1; break;
    case 'hound': m = quadruped({ color: c, s: 1.1 }); break;
    case 'skeleton': m = humanoid({ skin: c, bony: true, eyes: 0x66ccff, weapon: def.proj ? 'bow' : 'sword', shield: def.armed }); m.userData.rattle = 1; break;
    case 'cultist': m = humanoid({ skin: 0x8a6a5a, cloth: c, robe: true, hood: true, eyes: def.proj?.color || 0xff4400, cast: true }); break;
    case 'demon': m = humanoid({ skin: c, cloth: 0x2a0a08, armor: 0x3a1a14, armorMetal: .4, horns: true, eyes: 0xffaa00, weapon: 'axe', pads: true, scale: [1.15, 1, 1.1] }); break;
    case 'imp': m = humanoid({ skin: c, cloth: c, armor: c, horns: true, eyes: 0xffff00, wings: 0x5a1a0a, cast: true, scale: [.8, .8, .8], float: 1 }); break;
    case 'brute': m = humanoid({ skin: c, cloth: 0x3a2018, armor: 0x5a2a20, armorMetal: .1, hunch: .3, scale: [1.5, 1, 1.4], weapon: 'cleaver', eyes: 0xff2200, belt: true }); break;
    case 'queen': m = humanoid({ skin: c, bony: true, robe: true, cloth: 0x2a2a40, crown: true, eyes: 0x66ccff, weapon: 'scythe', cast: true, float: 1 }); break;
    case 'lord': m = humanoid({ skin: c, cloth: 0x1a0505, armor: 0x2a0a08, armorMetal: .6, horns: true, hornScale: 1.8, eyes: 0xffcc00, wings: 0x2a0505, weapon: 'sword', pads: true, scale: [1.2, 1, 1.1] }); break;
    default: m = humanoid({ skin: c });
  }
  if (elite) { const col = elite === 1 ? 0x3366ff : elite === 2 ? 0xffcc00 : 0xff3300; const ring = new THREE.Mesh(new THREE.RingGeometry(.55, .7, 24), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .7, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .03; m.add(ring); m.userData.ring = ring; }
  return m;
}

export function npcModel(kind) {
  const o = { npc_vendor: { cloth: 0x6a4a2a, armor: 0x6a4a2a, robe: true, hood: false, skin: 0xd0a080 }, npc_smith: { cloth: 0x3a2a1a, armor: 0x4a3a2a, skin: 0xb07a58, beard: 0x5a3a1a, scale: [1.2, .9, 1.2], weapon: 'mace' }, npc_gamble: { cloth: 0x4a1a4a, armor: 0x4a1a4a, robe: true, hood: true, skin: 0xc8a07a, eyes: 0xffaa00 }, npc_healer: { cloth: 0xc8c0a0, armor: 0xc8c0a0, robe: true, hood: true, skin: 0xead6b8 } }[kind];
  return humanoid(o || {});
}

// animasyon durumu: { mv (0..1), atk (0..1 ilerleme veya -1), dead, t, flash, stun }
export function animate(m, s, dt) {
  const u = m.userData; s.t += dt * (2 + s.mv * 7);
  if (s.flash > 0) { s.flash -= dt; const f = Math.max(0, s.flash) / .15; u.mats.forEach((mt, i) => { mt.emissive.setHex(f > 0 ? 0xffffff : u.emis[i][0]); mt.emissiveIntensity = f > 0 ? f * .6 : u.emis[i][1]; }); }
  if (s.dead) { s.dt = (s.dt || 0) + dt; u.body.rotation.x = Math.max(-Math.PI / 2, -s.dt * 5); u.body.position.y = s.dt > 2.5 ? -(s.dt - 2.5) * .5 : 0; return; }
  const sw = Math.sin(s.t) * s.mv;
  if (u.kind === 'q') {
    u.legs.forEach((l, i) => l.rotation.x = Math.sin(s.t * 1.3 + (i % 2 ^ (i >> 1)) * Math.PI) * .8 * s.mv);
    u.tail.rotation.y = Math.sin(s.t * 2) * .4; u.torso.position.y = .62 + Math.abs(sw) * .05;
    if (s.atk >= 0) { u.neck.rotation.x = -Math.sin(s.atk * Math.PI) * .7; u.torso.position.z = Math.sin(s.atk * Math.PI) * .3; } else { u.neck.rotation.x = 0; u.torso.position.z = 0; }
    return;
  }
  const breath = Math.sin(performance.now() * .002) * .02;
  u.legL.rotation.x = sw * .8; u.legR.rotation.x = -sw * .8;
  u.armL.rotation.x = -sw * .6; u.armR.rotation.x = sw * .6; u.armL.rotation.z = 0; u.armR.rotation.z = 0;
  u.body.position.y = (u.float ? .35 + Math.sin(performance.now() * .003) * .1 : Math.abs(sw) * .06);
  u.torso.rotation.y = 0; u.neck.rotation.x = breath;
  if (u.zombie) { u.armL.rotation.x = -1.4 + sw * .2; u.armR.rotation.x = -1.3 - sw * .2; }
  if (u.cape) u.cape.rotation.x = .12 + s.mv * .35 + Math.sin(s.t * 1.7) * .05;
  if (u.wings) u.wings.forEach((w, i) => w.rotation.y = (i ? -1 : 1) * (.5 + Math.sin(performance.now() * .012) * .4));
  if (s.atk >= 0) {
    const a = s.atk;
    if (u.bow) { u.armL.rotation.x = -1.5; u.armR.rotation.x = -1.5 + (a < .5 ? 0 : (a - .5) * 1.2); u.armR.position.z = a < .6 ? -a * .3 : 0; }
    else if (u.cast && s.kind !== 'melee') { const r = Math.sin(a * Math.PI); u.armL.rotation.x = -r * 2.2; u.armR.rotation.x = -r * 2.4; }
    else if (s.kind === 'spin') { u.torso.rotation.y = a * Math.PI * 4; u.armR.rotation.x = -1.6; u.armR.rotation.z = -1.2; }
    else { const raise = a < .35 ? a / .35 : 1 - (a - .35) / .65; u.armR.rotation.x = a < .35 ? -2.6 * raise : -2.6 + (a - .35) / .65 * 3.4; u.torso.rotation.y = (a < .35 ? -.4 * raise : -.4 + (a - .35) * 1.6); }
  } else u.armR.position.z = 0;
  if (s.stun) { u.neck.rotation.z = Math.sin(performance.now() * .01) * .3; } else u.neck.rotation.z = 0;
  const orb = u.weapon && u.weapon.getObjectByName('orb'); if (orb) orb.material.emissiveIntensity = 1.2 + Math.sin(performance.now() * .005) * .5;
}
