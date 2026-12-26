// Windows taklidi: paralel derleme uzantısı varmış gibi yapar, her gölgelendirici sırayla GEC ms sonra hazır olur (varsayılan 60); hazır olmadan kullanılan, kalan süre kadar ana iş parçacığını kilitler.
// Girişte bekletmeden kullanılan (= ana iş parçacığını kilitleyen) gölgelendirici sayısı. Sunucu 7777'de açık olmalı. node tools/derle_olc.cjs [kalite 0-3] [eski game.js]
const { chromium } = require('playwright'), Q = +(process.argv[2] || 3), ESKI = process.argv[3];
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 800, height: 450 } }), T0 = Date.now(); pg.setDefaultTimeout(400000);
  pg.on('pageerror', e => console.log('HATA', String(e).slice(0, 200)));
  if (ESKI) await pg.route(/\/game\.js/, r => r.fulfill({ path: ESKI, contentType: 'text/javascript' }));
  await pg.addInitScript(([q, gec]) => {
    localStorage.setItem('kul_set', JSON.stringify({ q })); const G = WebGL2RenderingContext.prototype, M = window.__olc = { prog: 0, sync: 0, evre: {}, uzun: [], ms: 0, yer: {} }, st = new Map(), DONE = 0x91B1, P = G.getProgramParameter, L = G.linkProgram, X = G.getExtension, S = G.getSupportedExtensions, K = 'KHR_parallel_shader_compile', hz = new Map(); let son = 0;
    G.getExtension = function (n) { return n === K ? { COMPLETION_STATUS_KHR: DONE } : X.call(this, n); }; G.getSupportedExtensions = function () { return [...S.call(this), K]; };
    const this_src = (g, p) => { try { return g.getShaderSource(g.getAttachedShaders(p)[0]); } catch { return ''; } }; const an = () => window.game ? game._shown ? 'oyunda' : game._isin ? 'ısıtma:' + game._isin : 'yükleme' : 'açılış';
    G.linkProgram = function (p) { M.prog++; st.set(p, 0); son = Math.max(son, performance.now()) + gec; hz.set(p, son); return L.call(this, p); };
    const bak = (g, p) => { if (st.get(p) !== 0) return; st.set(p, 1); const d = hz.get(p) - performance.now(); if (d <= 0) return; while (performance.now() < hz.get(p)); /* sürücü beklemesi */ M.sync++; const src = this_src(g, p), yg = an() + '|' + ((src.match(/SHADER_TYPE (\w+)/) || [])[1] || '?') + ':' + ((src.match(/SHADER_NAME (\w+)/) || [])[1] || '') + (/#define USE_SKINNING/.test(src) ? '+iskelet' : '') + (/#define USE_INSTANCING\b/.test(src) ? '+kopya' : ''); M.yer[yg] = (M.yer[yg] || 0) + 1; M.ms += d; const e = M.evre[an()] ||= [0, 0]; e[0]++; e[1] += Math.round(d); };
    G.getProgramParameter = function (p, n) { if (n === DONE) return !(hz.get(p) > performance.now()); bak(this, p); return P.call(this, p, n); };
    for (const n of ['getActiveUniform', 'getActiveAttrib', 'useProgram', 'getUniformLocation', 'getProgramInfoLog', 'getAttribLocation']) { const f = G[n]; G[n] = function (p, ...a) { if (p) bak(this, p); return f.call(this, p, ...a); }; }
    new PerformanceObserver(l => { for (const e of l.getEntries()) M.uzun.push([Math.round(e.startTime / 1000), Math.round(e.duration), an()]); }).observe({ type: 'longtask', buffered: true });
  }, [Q, +(process.env.GEC || 60)]);
  await pg.goto('http://localhost:7777'); await pg.waitForSelector('#lgo', { state: 'visible' });
  await pg.fill('#cname', 'OL' + Date.now() % 1e5); await pg.fill('#cpass', '1234'); await pg.click('#newtog'); await pg.click('#classes .card[data-k="sorc"]'); await pg.click('#go');
  await pg.waitForFunction(() => game.zone && game.me && game._shown); const g = Date.now(); await pg.waitForTimeout(6000);
  const r = await pg.evaluate(() => { const M = __olc; return { program: M.prog, bekletmeden: M.sync, ms: Math.round(M.ms), evre: M.evre, yer: Object.entries(M.yer).sort((a, b) => b[1] - a[1]).slice(0, 40).map(q => q.join(' ')), enUzun: M.uzun.sort((a, b) => b[1] - a[1]).slice(0, 6), paralel: game.renderer.extensions.has('KHR_parallel_shader_compile') }; });
  console.log(`giriş ${((g - T0) / 1000).toFixed(0)} sn`, JSON.stringify(r)); await b.close();
})().catch(e => { console.log('OLMADI', e.message.slice(0, 300)); process.exit(1); });
