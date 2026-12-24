// V30 sıra ve öncelik.
// 1) Savuruş düşmanları sırayla biçer: tek mesajda gelen çoklu isabet, silahın geçiş açısına (dönüş/patlamada uzaklığa) göre en çok 0,12 sn'ye yayılır. Hasar sunucuda aynı anda; yalnız görüntü ve ses.
// 2) Boss uyarısı önce gelir: hazırlık sürerken başkalarının ve yoldaşların efekti kısılır. Ayar: "Başkalarının efektleri".
import { SKILLS } from '../shared/data.js';
const sar = a => Math.atan2(Math.sin(a), Math.cos(a));
/** olayları ayırır: hemen işlenecekleri döndürür, geri kalanı g._sir kuyruğuna koyar */
export function sirala(g, L) {
  const me = g.myId, yeni = L.find(f => f.k === 'cast' && f.id === me); if (yeni) sonHamle(g, yeni); const c = g._sonHamle; if (!c || performance.now() - c.t > 700) return L;
  let n = 0; for (const f of L) if (f.k === 'hit' && f.o === me) n++; if (!n || n < 2 && !yeni) return L; const TEMAS = yeni && !c.halka ? .1 : 0; // silah hedefe varmadan kimse dağılmaz
  const X = g.pos.x, Y = g.pos.y, gec = (x, y) => { const d = Math.hypot(x - X, y - Y); return TEMAS + (n < 2 ? 0 : c.halka ? Math.min(.12, d * .018) : Math.min(.12, Math.max(0, (sar(Math.atan2(y - Y, x - X) - c.a) + 1.3) / 2.6 * .12))); };
  const bek = new Map(), Q = g._sir ||= [], hemen = []; for (const f of L) if (f.k === 'hit' && f.o === me) { const E = g.ents.get(f.id); if (E) bek.set(f.id, gec(E.x, E.y)); }
  for (const f of L) { let t = 0; if (f.k === 'hit' || f.k === 'die') t = bek.get(f.id) || 0; else if (f.k === 'dmg' && f.o === me && !f.p) t = gec(f.x, f.y);
    if (t < .02) { hemen.push(f); continue; } if (f.k === 'die') { const E = g.ents.get(f.id); if (E) E._sir = 1; } Q.push({ t, f }); }
  return hemen;
}
export function siraTik(g, dt) { const Q = g._sir; if (Q) for (let i = 0; i < Q.length;) { if ((Q[i].t -= dt) > 0) { i++; continue; } const f = Q.splice(i, 1)[0].f, E = g.ents.get(f.id); if (E && f.k === 'die') E._sir = 0; g.event(f); } if (g._uyT > 0) g._uyT -= dt; }
export function sonHamle(g, f) { const k = SKILLS[f.s]; if (k && (k.type === 'melee' || k.type === 'cone' || k.type === 'nova')) g._sonHamle = { t: performance.now(), a: f.a ?? 0, halka: k.type === 'nova' || (k.arc || 0) > 5 }; else g._sonHamle = null; }
/** başkasının becerisi ne kadar görünsün: 1 tam */
export function pay(g, f) { if (f.k !== 'cast' && f.k !== 'meteor' && f.k !== 'boom' || f.k === 'cast' && f.id === g.myId || f.k !== 'cast' && !g._yabT) return 1; const a = [.25, .55, 1][g.settings.ey ?? 2]; return g._uyT > 0 ? Math.min(a, .35) : a; }
/** boss hazırlığı oyuncuyu ilgilendiriyorsa öncelik penceresi aç */
export function uyari(g, x, y, r, t) { if (Math.hypot(x - g.pos.x, y - g.pos.y) < (r || 3) + 6) g._uyT = Math.max(g._uyT || 0, Math.min(3, t || 1)); }
