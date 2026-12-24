// Geliştirme sonrası hata kontrolü (tarayıcı): yerel sunucu açıkken çalışır → `./tools/qa.sh` çağırır.
// Bakılan: sayfa/konsol hataları, kopma, bölge yükleme süresi, telefon bütçesi (çizim/üçgen), GPU bellek sızıntısı (doğ-öl döngüsü).
const { chromium } = require('playwright');
const BUDGET = { calls: 1100, tris: 2.0e6, loadMs: 60000 }; // Poco F8 Ultra 60 FPS sınırı (günlük 15: 823 çizim / 1,29M üçgen ≈ 53 FPS)
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1280, height: 640 } }), errs = [], out = []; await pg.addInitScript(() => { if (!localStorage.getItem('kul_set')) localStorage.setItem('kul_set', JSON.stringify({ q: 2 })); }); /* V30: yazılımla çizimde kalite kendiliğinden Düşük açılır; denetim Yüksek'te yapılır */
  let bad = 0; const fail = s => { bad++; out.push('HATA  ' + s); }, warn = s => out.push('UYARI ' + s), ok = s => out.push('TAMAM ' + s);
  pg.on('pageerror', e => errs.push(String(e).slice(0, 220))); pg.on('console', m => { if (m.type() === 'error') errs.push('konsol: ' + m.text().slice(0, 220)); });
  await pg.goto('http://localhost:7777'); await pg.waitForSelector('#lgo', { state: 'visible', timeout: 120000 });
  await pg.fill('#cname', 'QA' + Date.now() % 1e5); await pg.fill('#cpass', '1234'); await pg.click('#newtog'); await pg.click('#classes .card[data-k="' + (process.argv[2] || 'sorc') + '"]'); await pg.click('#go');
  await pg.waitForFunction(() => game.zone && game.me && game._shown, null, { timeout: 240000 });
  await pg.waitForTimeout(6000); // kasaba varlıkları yüklendikten sonra ölç (arka plan yüklemesi sayacı oynatmasın)
  // sızıntı: aynı canavar modeli 40 kez oluştur → çiz → sil; GPU doku/geometri sayısı artmamalı (iskelet dokusu vb.)
  const lk = await pg.evaluate(async () => { const I = game.renderer.info.memory, R = () => game.renderer.render(game.scene, game.camera), types = Object.keys(game.D.MONSTERS).slice(0, 8);
    const one = t => { const m = game.mkMonster(t, game.D.MONSTERS[t], 1, true); m.position.set(game.pos.x, 0, game.pos.y); game.scene.add(m); R(); game.freeEnt(m); };
    for (const t of types) one(t); R(); await new Promise(r => setTimeout(r, 1500)); R(); const a = I.textures + I.geometries; for (let i = 0; i < 5; i++) for (const t of types) one(t); R(); return { a, b: I.textures + I.geometries }; });
  (lk.b - lk.a > 4 ? fail : ok)(`sızıntı: 40 canavar oluştur/sil → GPU nesnesi ${lk.a} → ${lk.b}`);
  for (const zk of ['town', 'wilds', 'd1']) {
    const t0 = Date.now();
    if (zk !== 'town') { await pg.evaluate(k => game.send({ t: 'portal', zone: k }), zk); await pg.waitForFunction(k => game.zone && game.zone.zid === k && game._shown && game.zoneReady, zk, { timeout: 300000 }); }
    await pg.waitForTimeout(4000); const ms = Date.now() - t0;
    const r = await pg.evaluate(async () => { const I = game.renderer.info, f = I.reset.bind(I), o = []; I.reset = () => { o.push([I.render.calls, I.render.triangles]); f(); }; const t = Date.now(); while (Date.now() - t < 12000 || (o.length < 5 && Date.now() - t < 40000)) await new Promise(r => setTimeout(r, 200)); I.reset = f; o.sort((a, b) => a[1] - b[1]); const m = o[o.length >> 1] || [I.render.calls, I.render.triangles]; return { calls: m[0], tris: m[1] }; }); // ortanca kare (ısıtma karesi yanıltmasın)
    const s = `${zk}: yükleme ${(ms / 1000).toFixed(1)} sn, çizim ${r.calls}, üçgen ${(r.tris / 1e6).toFixed(2)}M`;
    if (zk !== 'town' && ms > BUDGET.loadMs) fail(s + ' (yükleme çok uzun)'); else if (r.calls > BUDGET.calls || r.tris > BUDGET.tris) warn(s + ' (telefon bütçesi aşıldı)'); else ok(s);
  }
  // v25: ölüm gerçekten görünüyor mu (ceset + kopan parça); eskiden ölen canavar anında siliniyordu
  const dd = await pg.evaluate(async () => { const w = t => new Promise(r => setTimeout(r, t)); game.send({ t: 'dbg_god' }); for (let i = 0; i < 6; i++) game.send({ t: 'dbg_spawn', type: 'skeleton', dx: i - 3, dy: 2 }); await w(6000); game.send({ t: 'dbg_kill', n: 6 }); let c = 0, p = 0; for (let i = 0; i < 12; i++) { await w(500); c = Math.max(c, [...game.ents.values()].filter(e => e.dying).length); p = Math.max(p, game.physN || 0); } return { c, p }; });
  (dd.c > 0 && dd.p > 0 ? ok : fail)(`ölüm: ${dd.c} ceset, ${dd.p} fizik parçası`);
  const logs = await pg.evaluate(() => (game.logs || []).filter(l => /BAĞLANTI|HATA/.test(l)).slice(-5));
  (logs.some(l => /koptu|HATA/.test(l)) ? fail : ok)('bağlantı ve istemci günlüğü: ' + (logs.length ? logs.join(' | ').slice(0, 300) : 'kopma yok'));
  (errs.length ? fail : ok)('sayfa hataları: ' + (errs.length ? errs.slice(0, 4).join(' | ') : 'yok'));
  console.log(out.join('\n')); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('HATA  qa betiği: ' + String(e).slice(0, 300)); process.exit(1); });
