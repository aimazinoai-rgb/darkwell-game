// Denetçi: sunucunun içinden oyunu izler (ölüm nedeni, boss sonucu, kullanılmayan beceri, tick süresi, istemci FPS'i, hata).
//   Her 10 dakikada günlüğe tek satır "DENETİM {json}" yazar → telefondan gelen günlük kendi raporunu taşır. Oyuncu adı YAZILMAZ.
//   PC sunucusunda /denetim adresinden okunur; `node tools/denetle.mjs` ve .claude/agents/denetle.md bunu kullanır.
const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
export function createDenetci(env, version) {
  let T = 0, son = 0, n = 0, topMs = 0, enUzun = 0, uz = 0; const K = new Uint32Array(200), Z = {}, B = {}, S = {}, H = {}, C = {};
  const zo = z => Z[z.key.split(':')[0]] ||= { sn: 0, av: 0, olum: 0, neden: {}, fps: 0, fpsN: 0, takilma: 0 };
  const log0 = env.log; env.log = s => { if (/hata|Error/.test(s) && !/^İSTEMCİ|^DENETİM/.test(s)) { const k = String(s).slice(0, 90); if (H[k] || Object.keys(H).length < 20) H[k] = (H[k] || 0) + 1; } log0(s); };
  const A = {
    tick(dt, ms, players) { T += dt; n++; topMs += ms; if (ms > enUzun) enUzun = ms; if (ms > 100 && uz++ < 40) log0(`UZUN ADIM ${Math.round(ms)} ms · ${Math.round(T)}. sn · ${[...new Set([...players.values()].map(p => p.zone && p.zone.key + ' ' + p.zone.mons.size + ' canavar'))].join(', ')}`); /* v29: donmanın nerede olduğu telefon günlüğünde kalsın */ K[Math.min(199, ms | 0)]++;
      for (const p of players.values()) { if (!p.zone) continue; zo(p.zone).sn += dt; (C[p.cls] ||= { sn: 0, k: {} }).sn += p.zone.def.safe ? 0 : dt; }
      if (T - son > 600) { son = T; if (players.size) log0('DENETİM ' + JSON.stringify(A.rapor())); } },
    kill(z, m) { zo(z).av++; if (m.def.boss && m.dnT) { const b = B[m.type] ||= { dovus: 0, yenildi: 0, sure: 0, olum: 0 }; b.yenildi++; b.sure += T - m.dnT; m.dnT = 0; } },
    boss(m) { if (m.dnT) return; m.dnT = T || .01; (B[m.type] ||= { dovus: 0, yenildi: 0, sure: 0, olum: 0 }).dovus++; },
    olum(z, p, src) { const q = zo(z), k = src?.type || 'zemin'; q.olum++; q.neden[k] = (q.neden[k] || 0) + 1; if (src?.def?.boss) { A.boss(src); B[src.type].olum++; } },
    beceri(p, k) { const c = C[p.cls] ||= { sn: 0, k: {} }; c.k[k] = (c.k[k] || 0) + 1; },
    istemci(z, s) { if (!z) return; const q = zo(z), f = /\[FPS\][^\d]*(\d+)/.exec(s); if (f) { q.fps += +f[1]; q.fpsN++; } if (/\[TAKILMA\]/.test(s)) q.takilma++; },
    rapor() { const yuz = p => { let k = 0; for (let i = 0; i < 200; i++) if ((k += K[i]) >= n * p) return i + 1; return 200; }, R = { v: version, dk: +(T / 60).toFixed(1), tick: { ort: +(topMs / (n || 1)).toFixed(2), y95: yuz(.95), enUzun: Math.round(enUzun) }, bolge: {}, boss: {}, sinif: {}, hata: H, bulgu: [] };
      const F = (tur, s, konu) => R.bulgu.push(konu ? { tur, s, arastir: konu } : { tur, s });
      for (const [k, q] of Object.entries(Z)) { R.bolge[k] = { dk: +(q.sn / 60).toFixed(1), av: q.av, olum: q.olum, neden: Object.fromEntries(top(q.neden, 3)), fps: q.fpsN ? Math.round(q.fps / q.fpsN) : null, takilma: q.takilma };
        if (q.fpsN && q.fps / q.fpsN < 45) F('KASMA', `${k}: ortalama ${Math.round(q.fps / q.fpsN)} FPS`, 'telefonda kalabalık sahne optimizasyonu'); const [a] = top(q.neden, 1); if (q.olum >= 4 && a[1] > q.olum * .6) F('DENGE', `${k}: ölümlerin ${a[1]}/${q.olum} tanesi ${a[0]} yüzünden`, 'tek düşmana yığılan ölümlerde okunurluk ve uyarı'); }
      for (const [k, b] of Object.entries(B)) { const g = b.yenildi / (b.dovus || 1), s = b.sure / (b.yenildi || 1); R.boss[k] = { dovus: b.dovus, yenildi: b.yenildi, sn: Math.round(s), olum: b.olum }; if (b.olum >= 4 && !b.yenildi) F('DENGE', `${k}: ${b.olum} ölüm, hiç yenilmedi`); if (b.yenildi >= 2 && s < 12) F('OYNANIŞ', `${k}: ortalama ${Math.round(s)} saniyede bitiyor, dövüş yaşanmıyor`); }
      for (const [k, c] of Object.entries(C)) { R.sinif[k] = { dk: +(c.sn / 60).toFixed(1), beceri: Object.fromEntries(top(c.k, 8)) }; const t = Object.values(c.k).reduce((a, b) => a + b, 0), [e] = top(c.k, 1); if (t > 80 && e[1] > t * .85) F('OYNANIŞ', `${k}: basışların %${Math.round(e[1] / t * 100)} kadarı tek beceri (${e[0]})`, 'tek tuşa düşen kurulumda çeşitlilik'); }
      if (R.tick.y95 > 25) F('KASMA', `sunucu adımı %95'te ${R.tick.y95} ms (sınır 25)`); for (const [k, v] of Object.entries(H)) F('HATA', `${v} kez: ${k}`); return R; } };
  return A;
}
