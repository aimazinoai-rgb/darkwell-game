// KÜL DİYARI — PC başlatıcı + Node sunucu
import http from 'http';
import fs from 'fs';
import path from 'path';
import os from 'os';
import dgram from 'dgram';
import readline from 'readline';
import { exec, spawn } from 'child_process';
import { WebSocketServer } from 'ws';
import * as D from '../shared/data.js';
import { createSim } from './sim.js';
import { passHash } from '../shared/sha256.js';

const ROOT = process.pkg ? path.dirname(process.execPath) : path.dirname(path.resolve(process.argv[1] || '.'));
const PUB = process.pkg && fs.existsSync(path.join(__dirname, 'public', 'index.html')) ? path.join(__dirname, 'public') : path.join(ROOT, 'public'), SND = path.join(ROOT, 'sounds'), SAVES = path.join(ROOT, 'saves');
const PORT = +process.env.PORT || D.PORT, BEACON = D.PORT + 1;
const ARGS = process.argv.slice(2), HOST_ONLY = ARGS.includes('--sunucu'), NO_OPEN = ARGS.includes('--acma');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

function lanIfaces() {
  const r = []; try {
    for (const l of Object.values(os.networkInterfaces())) for (const a of l || []) if (a.family === 'IPv4' && !a.internal) {
      const ip = a.address.split('.').map(Number), nm = (a.netmask || '255.255.255.0').split('.').map(Number);
      r.push({ ip: a.address, bc: ip.map((v, i) => (v & nm[i]) | (~nm[i] & 255)).join('.') });
    }
  } catch { } return r;
}
const lanIPs = () => lanIfaces().map(i => i.ip);

function openGame(url) {
  if (NO_OPEN) return;
  console.log(`\n  Oyun açılıyor: ${url}\n  (Açılmazsa bu adresi tarayıcınıza yazın.)\n`);
  if (process.platform !== 'win32') return exec(`${process.platform === 'darwin' ? 'open' : 'xdg-open'} "${url}"`);
  const pf = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
  const cands = []; for (const b of pf) cands.push(path.join(b, 'Microsoft', 'Edge', 'Application', 'msedge.exe'), path.join(b, 'Google', 'Chrome', 'Application', 'chrome.exe'));
  const br = cands.find(f => { try { return fs.existsSync(f); } catch { return false; } });
  if (br) { try { spawn(br, [`--app=${url}`, '--start-maximized', '--force_high_performance_gpu', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', `--user-data-dir=${path.join(ROOT, 'tarayici')}`], { detached: true, stdio: 'ignore' }).unref(); return; } catch { } }
  exec(`start "" "${url}"`);
}

// ---------- ağdaki oyunları bul ----------
function discover(ms = 2200) {
  return new Promise(res => {
    const found = new Map(), s = dgram.createSocket({ type: 'udp4', reuseAddr: true }), mine = new Set(lanIPs());
    s.on('message', (buf, rinfo) => { try { const o = JSON.parse(buf); if (o.g === 'kul' && !mine.has(rinfo.address)) found.set(rinfo.address, { ...o, ip: rinfo.address }); } catch { } });
    s.on('error', () => { try { s.close(); } catch { } res([]); });
    s.bind(BEACON, () => setTimeout(() => { try { s.close(); } catch { } res([...found.values()]); }, ms));
  });
}
const ask = q => new Promise(r => { const rl = readline.createInterface({ input: process.stdin, output: process.stdout }); rl.question(q, a => { rl.close(); r(a.trim()); }); });

function banner() {
  console.log('\n  ╔══════════════════════════════════════╗');
  console.log('  ║         BABA MASALLARI  v' + D.VERSION.padEnd(8) + '    ║');
  console.log('  ╚══════════════════════════════════════╝\n');
}

// ---------- sunucu ----------
const LOGBUF = [];
async function host() {
  try { fs.mkdirSync(path.join(ROOT, 'logs'), { recursive: true }); } catch { }
  for (const d of [SAVES, SND]) try { fs.mkdirSync(d, { recursive: true }); } catch { }
  const AF = path.join(ROOT, 'admin.json'); let admin = null; try { admin = JSON.parse(fs.readFileSync(AF, 'utf8')); } catch { }
  if (!admin && process.stdin.isTTY) {
    console.log('  İlk kurulum: yönetici hesabı (bu ad+şifre ile giren her cihaz yönetici olur)');
    const n = await ask('  Yönetici kullanıcı adı: '); let pw = ''; while (pw.length < 4) pw = await ask('  Şifre (en az 4): ');
    admin = { name: n, hash: passHash(n, pw) }; fs.writeFileSync(AF, JSON.stringify(admin)); console.log('  Kaydedildi (admin.json).\n');
  }
  const sim = createSim({
    send: (ws, s) => { if (ws.readyState !== 1) return; if (ws.bufferedAmount > 16e6) { ws.terminate(); return; } if (ws.bufferedAmount > 6e5 && s.startsWith('{"t":"s"')) return; ws.send(s); },
    close: ws => { try { ws.close(); } catch { } },
    save: (k, s) => { const f = path.join(SAVES, k + '.json'); fs.writeFileSync(f + '.tmp', s); fs.renameSync(f + '.tmp', f); },
    load: k => { try { return fs.readFileSync(path.join(SAVES, k + '.json'), 'utf8'); } catch { return null; } },
    list: () => { try { return fs.readdirSync(SAVES).filter(f => f.endsWith('.json')).map(f => fs.readFileSync(path.join(SAVES, f), 'utf8')); } catch { return []; } },
    log: s => { const l = new Date().toLocaleString('tr-TR') + '  ' + s; console.log('  ' + l); LOGBUF.push(l); if (LOGBUF.length > 3000) LOGBUF.shift(); try { fs.appendFileSync(path.join(ROOT, 'logs', 'sunucu.log'), l + '\n'); } catch { } },
    logs: () => LOGBUF.slice(-800).join('\n'),
    admin: () => admin, version: () => D.VERSION, debug: !!process.env.KUL_DEBUG,
    remove: k => { try { fs.unlinkSync(path.join(SAVES, k + '.json')); } catch { } },
  });
  const server = http.createServer((req, res) => {
    let u; try { u = decodeURIComponent(req.url.split('?')[0]); } catch { res.writeHead(400); return res.end(); } // bozuk %xx sunucuyu düşürmesin
    if (u === '/info') { res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); return res.end(JSON.stringify({ g: 'kul', ips: lanIPs(), port: PORT, online: sim.count(), name: os.hostname(), ver: D.VERSION })); }
    if (u === '/denetim') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify(sim.denetim())); } // v29 denetçi raporu (ad içermez)
    if (u === '/sounds/manifest.json') { let files = []; try { files = fs.readdirSync(SND).filter(f => /\.(ogg|mp3|wav|m4a)$/i.test(f)); } catch { } res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify(files)); }
    let base = PUB; if (u.startsWith('/sounds/')) { base = SND; u = u.slice(7); }
    if (u === '/' || u === '') u = '/index.html';
    const fp = path.join(base, path.normalize(u).replace(/^(\.\.[\/\\])+/, ''));
    if (!fp.startsWith(base)) { res.writeHead(403); return res.end(); }
    fs.readFile(fp, (err, data) => { if (err) { res.writeHead(404); return res.end('404'); } res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(data); });
  });
  const wss = new WebSocketServer({ server, perMessageDeflate: false, maxPayload: 1 << 20 }); wss.on('error', () => { });
  wss.on('connection', ws => { sim.open(ws); ws.on('message', raw => { try { sim.message(ws, String(raw)); } catch (e) { console.log('  Mesaj hatası', e); } }); ws.on('close', () => sim.close(ws)); });
  let last = Date.now();
  setInterval(() => { const now = Date.now(); try { sim.tick((now - last) / 1000); } catch (e) { console.log('  Tick hatası', e); } last = now; }, 1000 / D.TICK);
  // yayın (diğer cihazlar oyunu otomatik bulsun)
  const bs = dgram.createSocket('udp4'); bs.bind(() => { bs.setBroadcast(true); setInterval(() => {
    const msg = Buffer.from(JSON.stringify({ g: 'kul', port: PORT, name: os.hostname(), n: sim.count() }));
    const targets = new Set(['255.255.255.255', ...lanIfaces().map(i => i.bc)]); for (const t of targets) bs.send(msg, BEACON, t, () => { });
  }, 1500); });
  server.on('error', e => {
    if (e.code === 'EADDRINUSE') { console.log(`  Oyun zaten bu bilgisayarda açık görünüyor. Tarayıcı açılıyor…`); openGame(`http://localhost:${PORT}`); setTimeout(() => process.exit(0), 3000); }
    else console.log('  Sunucu hatası:', e.message);
  });
  server.listen(PORT, '0.0.0.0', () => { global.oyunAcik = 1;
    console.log(`  Oyun bu bilgisayarda kuruldu.\n\n  Bu bilgisayardan:  http://localhost:${PORT}`);
    const ips = lanIPs(); for (const ip of ips) console.log(`  Diğer cihazlar:    http://${ip}:${PORT}`);
    console.log('\n  Telefonlar "Baba Masalları" uygulamasında oyunu otomatik görür.');
    console.log('  Oyun sürdükçe bu pencereyi AÇIK tutun. Kayıtlar "saves" klasöründe.\n');
    openGame(`http://localhost:${PORT}`);
  });
  const bye = () => { sim.saveAll(); process.exit(0); };
  process.on('SIGINT', bye); process.on('SIGTERM', bye); process.on('SIGHUP', bye);
}

// ---------- HTTP ile ağ taraması (UDP engelliyse) ----------
function probe(ip, ms = 700) {
  return new Promise(res => {
    const req = http.get({ host: ip, port: PORT, path: '/info', timeout: ms }, r => { let d = ''; r.on('data', c => d += c); r.on('end', () => { try { const o = JSON.parse(d); res(o.g === 'kul' ? { ip, port: o.port || PORT, name: o.name || ip, n: o.online || 0 } : null); } catch { res(null); } }); });
    req.on('timeout', () => { req.destroy(); res(null); }); req.on('error', () => res(null));
  });
}
async function scan() {
  const mine = new Set(lanIPs()), found = [];
  for (const ip of mine) {
    const p = ip.split('.').slice(0, 3).join('.'), all = []; for (let i = 1; i < 255; i++) if (`${p}.${i}` !== ip) all.push(`${p}.${i}`);
    for (let k = 0; k < all.length; k += 64) { const r = (await Promise.all(all.slice(k, k + 64).map(a => probe(a)))).filter(Boolean); found.push(...r); if (found.length) return found; }
  }
  return found;
}
const LAST = path.join(ROOT, 'son_sunucu.txt');
function pause() { if (!process.stdin.isTTY) return Promise.resolve(); return ask('\n  Kapatmak için Enter tuşuna basın…'); }
let hataN = 0, hataT = 0;
process.on('uncaughtException', async e => {
  const t = `${new Date().toLocaleString('tr-TR')}  HATA: ${e && e.stack || e}\n`;
  try { fs.appendFileSync(path.join(ROOT, 'hata_kaydi.txt'), t); } catch { }
  if (global.oyunAcik && e?.code !== 'EADDRINUSE') { const n = Date.now(); if (n - hataT > 60000) { hataT = n; hataN = 0; } if (++hataN < 30) return; } // V30: tek hata bütün oyunu kapatmasın; dakikada 30'u aşarsa kapan
  console.log('\n  Bir hata oluştu:\n  ' + (e && e.message || e) + '\n  Ayrıntı: hata_kaydi.txt'); await pause(); process.exit(1);
});

(async () => {
  if (process.platform === 'win32') try { await new Promise(r => exec('chcp 65001', r)); } catch { }
  banner();
  if (HOST_ONLY) return host();
  console.log('  Ağda açık oyun aranıyor…');
  let list = [];
  try { const last = fs.readFileSync(LAST, 'utf8').trim(); if (last) { const r = await probe(last, 1500); if (r) list = [r]; } } catch { }
  if (!list.length) list = await discover();
  if (!list.length) { console.log('  Ağ taranıyor (biraz sürebilir)…'); list = await scan(); }
  if (!list.length) { console.log('  Ağda açık oyun bulunamadı. Bu bilgisayar sunucu olarak açılıyor.\n  (Telefon sunucunuz açıksa ve aynı ağdaysanız pencereyi kapatıp tekrar deneyin.)\n'); return host(); }
  let s = list[0];
  if (list.length > 1) {
    console.log('\n  Ağda bulunan oyunlar:'); list.forEach((x, i) => console.log(`   ${i + 1}) ${x.name} (${x.ip}) — ${x.n} oyuncu`)); console.log('   0) Bu bilgisayarı sunucu yap\n');
    const a = await ask('  Seçiminiz [1]: '), i = a === '' ? 1 : +a; if (!(i >= 1 && i <= list.length)) return host(); s = list[i - 1];
  }
  try { fs.writeFileSync(LAST, s.ip); } catch { }
  console.log(`  Bulundu: ${s.name} (${s.ip}) — ${s.n} oyuncu`);
  openGame(`http://${s.ip}:${s.port}`);
  console.log('  Bu pencere 15 sn sonra kendiliğinden kapanır.'); setTimeout(() => process.exit(0), 15000);
})();
