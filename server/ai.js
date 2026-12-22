// v25 öğrenen düşman aklı (saf mantık, dış servis yok; test/ai.test.mjs)
// 1) BossMind: hangi hamlenin hangi durumda (mesafe × sınıf türü) işe yaradığını savaşta öğrenir (UCB bandit) ve bölümler arası hatırlar
// 2) Habit: oyuncunun uyarı alanından hep hangi yöne kaçtığını öğrenir → konum tahmini ve aldatma vuruşu
// 3) packOrders: sürüye rol dağıtır (öncü, kanat, arkadan kuşatma, geri hat)
export const ARCH = { barb: 'y', crusader: 'y', monk: 'y', bloodknight: 'y', druid: 'y', hunter: 'u', sorc: 'u', necro: 'u', plague: 'u', alch: 'u', tempest: 'u' };
export const ctxOf = (d, cls, many) => (d < 4 ? 'k' : d < 9 ? 'o' : 'u') + (ARCH[cls] || 'y') + (many ? 'g' : 't');
export class BossMind {
  /** mem: {m: {ctx: {hamle: [deneme, ortalamaÖdül]}}, w: üst üste oyuncu öldürme, f: savaş sayısı} — kaydedilir */
  constructor(mem, rnd = Math.random) { this.mem = mem && typeof mem === 'object' && mem.m ? mem : { m: {}, w: 0, f: 0 }; this.now = {}; this.r = rnd; this.dealt = 0; this.cur = null; this.said = 0; }
  st(src, c, k) { return (src[c] ||= {})[k] || [0, 0]; }
  /** ödül: son hamleden beri oyunculara verilen hasar (toplam can oranı) */
  settle() { const c = this.cur; if (!c) return; const v = Math.min(1, this.dealt), up = (o, cap) => { const s = (o[c.ctx] ||= {})[c.k] ||= [0, 0]; s[0] = Math.min(cap, s[0] + 1); s[1] += (v - s[1]) / s[0]; }; up(this.now, 40); up(this.mem.m, 60); this.cur = null; this.dealt = 0; }
  /** sıralı aday listesi (en umutlu önce); last: son hamle ya da son hamleler (yeniden eskiye) — dinlenmeden tekrar gelmez, yoksa boss en iyi iki hamleye kilitlenir */
  order(keys, ctx, last, zeal = 1) {
    this.settle(); const rc = [].concat(last ?? []); let N = 1; for (const k of keys) N += this.st(this.now, ctx, k)[0]; const sc = {};
    for (const k of keys) { const a = this.st(this.now, ctx, k), b = this.st(this.mem.m, ctx, k), w = Math.min(4, b[0]) * .5, n = a[0] + w, mean = n ? (a[1] * a[0] + b[1] * w) / n : .12; sc[k] = mean * zeal + .22 * Math.sqrt(Math.log(N + 1) / (n + .6)) + this.r() * .05 - (rc.includes(k) ? 9 + rc.length - rc.indexOf(k) : 0); }
    return [...keys].sort((a, b) => sc[b] - sc[a]);
  }
  begin(k, ctx) { this.cur = { k, ctx }; this.dealt = 0; }
  hurt(frac) { this.dealt += frac; }
  /** en iyi bilinen hamle (söz için) */
  best(ctx) { let b = null; const o = this.now[ctx] || {}; for (const k in o) if (o[k][0] >= 2 && o[k][1] > .12 && (!b || o[k][1] > o[b][1])) b = k; return b; }
  /** oyuncu öldükçe hafifler, yenildikçe keskinleşir: orta zorluk korunur */
  zeal() { return this.mem.w >= 4 ? .25 : this.mem.w >= 2 ? .6 : 1; }
}
/** oyuncu hareketi + kaçış alışkanlığı */
export class Habit {
  constructor() { this.vx = this.vy = 0; this.h = [0, 0, 0, 0]; this.n = 0; }
  tick(x, y, dt) { if (this.x !== undefined && dt > 0) { const vx = (x - this.x) / dt, vy = (y - this.y) / dt; if (Math.hypot(vx, vy) < 30) { const a = Math.min(1, dt * 7); this.vx += (vx - this.vx) * a; this.vy += (vy - this.vy) * a; } } this.x = x; this.y = y; }
  /** 0 geri, 1 sol, 2 sağ, 3 ileri — boss→oyuncu eksenine göre */
  learn(ox, oy, dx, dy) { const l = Math.hypot(dx, dy); if (l < .8) return; const a = Math.atan2(dy, dx) - Math.atan2(oy, ox), c = Math.cos(a), s = Math.sin(a), i = c > .7 ? 0 : c < -.7 ? 3 : s > 0 ? 2 : 1; for (let k = 0; k < 4; k++) this.h[k] += ((k === i ? 1 : 0) - this.h[k]) * .22; this.n++; }
  bias() { let i = 0; for (let k = 1; k < 4; k++) if (this.h[k] > this.h[i]) i = k; return this.n >= 4 && this.h[i] > .5 ? i : -1; }
  lead(t, k = .65) { const L = Math.hypot(this.vx, this.vy), m = L * t * k, c = m > 5 ? 5 / m : 1; return L < .6 ? [0, 0] : [this.vx * t * k * c, this.vy * t * k * c]; }
  dodgeTo(ox, oy, d) { const i = this.bias(); if (i < 0) return null; const a = Math.atan2(oy, ox) + [0, -Math.PI / 2, Math.PI / 2, Math.PI][i]; return [Math.cos(a) * d, Math.sin(a) * d, i]; }
}
/** hedefin çevresinde rol dağıtımı: en yakın üçte biri öncü, kalanlar iki kanattan arkaya dolanır; menzilliler geri hatta yelpaze olur */
export function packOrders(T, ms) {
  const me = ms.filter(m => !m.def.proj).sort((a, b) => a._d - b._d), rg = ms.filter(m => m.def.proj); if (me.length + rg.length < 3) { for (const m of ms) m.ord = null; return; }
  let cx = 0, cy = 0; for (const m of ms) { cx += m.x; cy += m.y; } const base = Math.atan2(cy / ms.length - T.y, cx / ms.length - T.x), front = Math.max(2, Math.ceil(me.length / 3));
  me.forEach((m, i) => { if (i < front) { m.ord = { k: 'on', a: base + (i - (front - 1) / 2) * .55 }; return; } const j = i - front, side = j & 1 ? 1 : -1, n = Math.max(1, Math.ceil((me.length - front) / 2)); m.ord = { k: 'kanat', a: base + side * (1.15 + (j >> 1) / n * 1.9) }; });
  rg.forEach((m, i) => { m.ord = { k: 'geri', a: base + (i - (rg.length - 1) / 2) * Math.min(.6, 2.4 / rg.length) }; });
}
