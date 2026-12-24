// V30 yaşayan ortam + Uğultu (gerilim eğrisi). Sunucu karşılığı: server/ugultu30.js
// Ortam: bölgenin kendi uzak sesleri düzensiz aralıklarla; iri canavarın ayak sesi kendinden önce gelir.
const UZ = { // [ses, seviye, alçak geçiren Hz, hız]
  0: [['k_chain', .3, 1100], ['k_crumble', .3, 800], ['hitbone', .22, 1300], ['gv_growl', .2, 500, .8], ['v_undead_atk', .16, 700, .85], ['k_wind', .28, 700], ['metal', .16, 900, .8], ['urnbreak', .2, 900]],
  1: [['hitbone', .26, 1200], ['bonedie', .22, 900], ['v_ghost_atk', .2, 900, .8], ['k_crumble', .3, 700], ['k_chain', .22, 900], ['k_wind', .3, 600], ['v_undead_atk', .18, 650, .8]],
  2: [['k_rockfall', .3, 600], ['v_demon_atk', .2, 600, .75], ['k_steam', .22, 1200], ['k_chain', .28, 900], ['warcry', .16, 600, .7], ['k_blast', .2, 350], ['k_howl', .18, 600, .7]],
  3: [['k_wind', .34, 1100], ['k_howl', .26, 900], ['k_shatter', .18, 1200, .7], ['k_crumble', .26, 700], ['v_ghost_atk', .16, 800, .7], ['k_gust', .3, 900]],
  4: [['k_flies', .2, 1600], ['k_tree', .24, 700], ['v_bug_atk', .16, 900, .8], ['k_foam', .2, 900], ['v_slime_atk', .2, 700, .75], ['k_wolf', .16, 600]],
  5: [['k_rockfall', .32, 550], ['roar', .16, 420, .65], ['k_blast', .22, 320], ['k_gust', .28, 700], ['k_ember', .2, 1300]],
  wilds: [['k_wind', .28, 1000], ['k_howl', .22, 900], ['k_wolf', .18, 800], ['k_tree', .22, 900], ['k_gust', .24, 900], ['warcry', .1, 450, .8], ['k_thunder', .2, 400]]
};
const YAZI = { 1: ['Uğultu', 'Karanlık seni duydu'], 2: ['Kuşatma', 'İki yandan geliyorlar'], 3: ['Avcı', 'Uğultu bir beden buldu'], 0: ['Sessizlik', 'Şimdilik'] };
/** kısa ve yukarıda: dövüşün üstünü kapatmaz */
const yaz = (g, k) => { g.ui.place(...YAZI[k], ''); const e = document.getElementById('place'); if (e) { e.classList.add('ug'); setTimeout(() => e.remove(), 2700); } };
export function ugMesaj(g, m) {
  const u = g.ug ||= { v: 0, k: 0, g: 0 }, S = g.sound, once = u.k; u.v = m.v; u.k = m.k; u.t = 0;
  if (m.sus) { S.sus(m.sus); u.nef = m.sus; setTimeout(() => { S.uzak('gv_growl', .55, 0, 420, .6); g.fx.shake = Math.max(g.fx.shake, .12); }, m.sus * 1000); return; }
  if (m.nefes) { u.nef = m.nefes; S.sus(5); yaz(g, 0); }
  else if (m.yeni && m.k > once) { yaz(g, m.k); S.uzak(m.k === 3 ? 'roar' : 'horn', m.k === 3 ? .7 : .4, 0, 500 + m.k * 150, .62); if (m.k > 1) setTimeout(() => S.uzak(m.k === 3 ? 'warcry' : 'k_howl', .45, Math.random() < .5 ? -.8 : .8, 800, .75), 700); g.fx.shake = Math.max(g.fx.shake, .06 * m.k); g.buzz?.(20 * m.k); }
}
export function ortamTik(g, dt) {
  const S = g.sound, W = g.world, z = W?.z, u = g.ug ||= { v: 0, k: 0, g: 0 }; if (!z) return;
  // Uğultu: sis yaklaşır, ekran kenarı kararır, kalp vuruşu gibi boğuk bir gümleme sıklaşır
  if (u.nef > 0) u.nef -= dt; const hed = u.nef > 0 ? 0 : [0, .3, .62, 1][u.k] || 0; u.g += (hed - u.g) * Math.min(1, dt * (hed < u.g ? 1.4 : .5));
  if (z.type === 'dungeon' && W.scene.fog && W.fogBase) W.scene.fog.density = W.fogBase * (1 + u.g * .55);
  const q = Math.round(u.g * 20) / 20; if (q !== u.q) { u.q = q; const e = u.e ||= (() => { const d = document.createElement('div'); d.id = 'ugk'; document.body.appendChild(d); return d; })(); e.style.opacity = q * .8; }
  u.t = (u.t || 0) + dt; if (u.g > .15) { u.b = (u.b || 0) - dt; if (u.b <= 0) { u.b = [3, 2.4, 1.5, 1.05][u.k] || 3; S.uzak('k_thud', .16 + u.g * .22, 0, 170, .7); setTimeout(() => S.uzak('k_thud', .1 + u.g * .14, 0, 150, .62), 260); } }
  // uzak sesler: sakinken sık, dövüşte sus
  u.s = (u.s ?? 4) - dt; if (u.s <= 0) { const L = z.type === 'town' ? null : UZ[z.type === 'wilds' ? 'wilds' : z.theme ?? W.theme] || UZ[0]; u.s = (5 + Math.random() * 11) * (1 - .45 * u.g); if (L && g.combat < .45) { let i = Math.random() * L.length | 0; if (i === u.i) i = (i + 1) % L.length; u.i = i; const [n, v, h, r = 1] = L[i]; S.uzak(n, v, undefined, h, r); } }
  // iri canavarın adımı: boyuna göre ağır, görüş dışından da duyulur
  for (const E of g.ents.values()) { if (E.k !== 'm' || E.dying) continue; const b = (E.info.def?.size || 1) * (E.info.elite === 3 ? 1.15 : 1); if (b < 1.35 || E.info.type === 'butcher') continue; const dx = E.x - (E._ax ?? E.x), dy = E.y - (E._ay ?? E.y), y = Math.hypot(dx, dy); E._ax = E.x; E._ay = E.y; if (y > 2 || y < .002) continue; E._ay30 = (E._ay30 || 0) + y; if (E._ay30 < 1.15 * b) continue; E._ay30 = 0; const d = Math.hypot(E.x - g.pos.x, E.y - g.pos.y); if (d > 26) continue; S.play('gv_step', E.x, E.y, Math.min(.7, .2 * b)); if (d < 9 && b > 1.8) g.fx.shake = Math.max(g.fx.shake, .035 * b * (1 - d / 9)); }
}
