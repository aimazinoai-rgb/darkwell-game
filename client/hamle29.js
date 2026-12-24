// v29 boss hamlesi: klibin vuruş karesi, sunucunun hasar anına denk gelecek hızda oynar (gerilme uzunsa ağır, kısaysa çevik)
const DEG = { Attack: .58, Slam: .55, Roar: .4, Kanca: .56, Hucum: .47, Bakis: .8, Cagir: .62, Agit: .35, Ninni: .82, Kafes: .6, Agla: 1 };
/** klip: Attack | Slam | Roar ; t: hasara kalan süre (sn). t yoksa kısa vuruş; önceki gerilme sürüyorsa yeniden başlatılmaz. Klibi olmayan model kendi saldırı klibini oynar */
export function hamle(E, klip = null, t = 0) { if (!E) return; const n = performance.now(); if (!klip && n < (E._hz || 0)) return; E.s.atkNew = true; E.s.atk = 0; E.s.anim = klip && E.mesh.userData.clips?.[klip] ? klip : null; const d = t ? t / DEG[klip] : klip === 'Roar' ? 1.7 : .9; E.s.animDur = d; if (t) E._hz = n + d * 900; }
