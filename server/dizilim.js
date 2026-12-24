// v29 kayıtlı dizilim: beceriler, çubuk, dönüşüm, güçlendirme, mühür, Kader, Paragon ve kuşanılan eşya tek dokunuşla değişir.
// Puan toplamı hiçbir zaman artmaz; dizilim yalnız sunucuda yazılır, istemci sadece yuva numarası yollar.
import * as D from '../shared/data.js';
export const YUVA = 4;
const kop = o => o == null ? o : structuredClone(o), top = (T, s) => T.reduce((n, k) => n + (s[k] || 0), 0);
/** oyuncunun bugünkü hâli */
export const cek = p => ({ skills: kop(p.skills), bar: D.barOf(p, p.cls), forms: kop(p.forms || {}), mods: kop(p.mods || {}), seal: p.seal || null, fate: kop(p.fate || {}), pb: kop(p.pb || []), gs: kop(p.gs || {}), eq: Object.fromEntries(Object.entries(p.eq || {}).filter(q => q[1] && q[1].id != null).map(([s, it]) => [s, it.id])), lvl: p.lvl });
/** beceri düşünce ona bağlı seçimler de kalkar */
function ayikla(p) { const T = D.CLASSES[p.cls].tree, r = k => p.skills[k] || 0; for (const k of T) { if (p.forms && r(k) < D.FORM_RANK) delete p.forms[k]; if (p.mods && r(k) < D.MOD_RANK) delete p.mods[k]; } if (p.seal && !r(p.seal)) { p.seal = null; p._sq = null; } } // çubuktaki öğrenilmemiş yuvayı D.barOf kendisi doldurur
/** tek sıra geri al. Başlangıçtaki iki beceri 1'in altına inmez */
export function geri(p, k) { const C = D.CLASSES[p.cls]; if (!C.tree.includes(k)) return false; const en = C.skills.slice(0, 2).includes(k) ? 1 : 0; if ((p.skills[k] || 0) <= en) return false; p.skills[k]--; p.pts++; ayikla(p); return true; }
export function kaydet(p, i) { if (!(i >= 0 && i < YUVA)) return false; p.diz ||= []; p.diz[i] = cek(p); for (let j = 0; j < i; j++) p.diz[j] ||= null; return true; }
export const sil = (p, i) => { if (p.diz && p.diz[i]) { p.diz[i] = null; return true; } return false; };
/** dizilimi giy. Döner: bulunamayan eşya sayısı, ya da −1 (yuva boş). reqOk karşılanmayan eşya giyilmez */
export function yukle(p, i) {
  const S = p.diz && p.diz[i]; if (!S) return -1; const T = D.CLASSES[p.cls].tree, tot = top(T, p.skills) + p.pts, yeni = {}; let kal = tot;
  for (const k of T) { const sk = D.SKILLS[k], n = Math.min(S.skills[k] || 0, sk.key ? 1 : D.SKILL_MAX, kal); yeni[k] = n; kal -= n; } // seviye sıfırlandıysa puan yettiği kadar
  p.skills = yeni; p.pts = kal; p.bar = [...S.bar]; p.forms = kop(S.forms); p.mods = kop(S.mods); p.seal = S.seal; p._sq = null; p.fate = { ...p.fate, ...Object.fromEntries(Object.entries(S.fate).filter(([j]) => D.FATE[j] && p.lvl >= D.FATE[j].lv)) };
  if (S.pb.length <= D.pbPts(p)) { p.pb = kop(S.pb); p.gs = kop(S.gs); } ayikla(p);
  let yok = 0; for (const [s, id] of Object.entries(S.eq)) { if (p.eq[s] && p.eq[s].id === id) continue;
    let kap = null, j = -1; for (const L of [p.inv, p.stash || []]) { j = L.findIndex(q => q && q.id === id); if (j >= 0) { kap = L; break; } } const es = Object.keys(p.eq).find(q => q !== s && p.eq[q] && p.eq[q].id === id); // yüzükler yer değiştirmiş olabilir
    const it = kap ? kap[j] : es ? p.eq[es] : null; if (!it || !D.reqOk(it, p.st)) { yok++; continue; } const eski = p.eq[s];
    if (kap) { if (eski) kap[j] = eski; else kap.splice(j, 1); } else if (eski) p.eq[es] = eski; else delete p.eq[es]; p.eq[s] = it; }
  return yok;
}
/** çantaya giden özet */
export const ozet = p => Array.from({ length: YUVA }, (_, i) => { const S = p.diz && p.diz[i]; return S ? { b: S.bar.filter(Boolean).slice(0, 6), n: Object.keys(S.eq).length, f: Object.values(S.fate).filter(q => q >= 0).length, pb: S.pb.length, lvl: S.lvl } : null; });
