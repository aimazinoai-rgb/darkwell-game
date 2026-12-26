// Masaüstü başlatıcı (Windows): ağdaki oyunu bulur, güçlü ekran kartını zorlayan ayrı bir pencerede açar, çökmeyi günlüğe yazar.
// Oyun içeriği taşımaz: sunucu (telefon ya da PC) neyse onu açar, sürüm farkı olmaz. Derleme: tools/win/yap.sh
const http = require('http'), os = require('os'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process'), readline = require('readline');
const KOK = path.join(process.env.LOCALAPPDATA || os.tmpdir(), 'BabaMasallari'), ADRES = path.join(KOK, 'adres.txt'), GUNLUK = path.join(KOK, 'gunluk.txt'), PORT = 7777;
const yaz = s => { console.log('  ' + s); try { fs.appendFileSync(GUNLUK, new Date().toLocaleString('tr-TR') + ' ' + s + '\n'); } catch { } };
const oku = f => { try { return fs.readFileSync(f, 'utf8').trim(); } catch { return ''; } };
/** adreste bizim oyun var mı? */
const dene = (ip, ms) => new Promise(r => { const q = http.get({ host: ip, port: PORT, path: '/', timeout: ms }, a => { let b = ''; a.setEncoding('utf8'); a.on('data', d => { b += d; if (b.length > 4000) q.destroy(); }); a.on('close', () => r(/Baba Masallar/.test(b) ? ip : null)); }); q.on('timeout', () => q.destroy()); q.on('error', () => r(null)); q.on('close', () => setTimeout(r, 50, null)); });
async function bul() {
  const son = oku(ADRES); for (const ip of [son, '127.0.0.1']) if (/^[\w.-]+$/.test(ip) && await dene(ip, 1500)) return ip;
  const ag = Object.values(os.networkInterfaces()).flat().filter(a => a && a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')).map(a => a.address.replace(/\d+$/, ''));
  for (const p of new Set(ag)) { console.log(`  ${p}x ağına bakılıyor...`); const c = Array.from({ length: 254 }, (_, i) => p + (i + 1)); for (let i = 0; i < c.length; i += 64) { const b = (await Promise.all(c.slice(i, i + 64).map(ip => dene(ip, 900)))).find(Boolean); if (b) return b; } }
  return null;
}
const sor = q => new Promise(r => { const rl = readline.createInterface({ input: process.stdin, output: process.stdout }); rl.question(q, a => { r(a.trim()); rl.close(); }); rl.on('close', () => r('')); });
/** Edge/Chrome'un kendi günlüğünden ekran kartı süreci ve çökme satırları */
const cokme = f => { try { return fs.readFileSync(f, 'latin1').split(/\r?\n/).filter(s => /GPU process|exit_code|context lost|CONTEXT_LOST|out of memory|OOM|crash|FATAL/i.test(s)).slice(-12); } catch { return []; } };
function ac(ip) {
  const pf = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean), yer = pf.flatMap(b => [path.join(b, 'Google', 'Chrome', 'Application', 'chrome.exe'), path.join(b, 'Microsoft', 'Edge', 'Application', 'msedge.exe')]);
  const br = process.env.BM_TARAYICI || yer.find(f => fs.existsSync(f)); if (!br) return Promise.resolve(null);
  const log = path.join(KOK, 'tarayici.log'); try { fs.rmSync(log, { force: true }); } catch { }
  yaz(`Açılıyor: ${path.basename(br)} → http://${ip}:${PORT}`); const t = Date.now();
  const k = spawn(br, [`--app=http://${ip}:${PORT}/`, '--start-maximized', `--user-data-dir=${path.join(KOK, 'pencere')}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disk-cache-size=2000000000', '--gpu-disk-cache-size-kb=524288', '--gpu-program-cache-size-kb=262144', /* derlenmiş gölgelendiriciler: varsayılan 6 MB'a sığmıyor, her girişte baştan derleniyordu */ '--force_high_performance_gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--autoplay-policy=no-user-gesture-required', '--enable-logging', '--log-level=1', `--log-file=${log}`], { stdio: 'ignore' });
  return new Promise(r => { k.on('error', e => { yaz('HATA tarayıcı açılmadı: ' + e.message); r(null); }); k.on('exit', kod => { const sn = Math.round((Date.now() - t) / 1000), c = cokme(log); yaz(`Kapandı: çıkış ${kod}, ${sn} sn açık kaldı`); for (const s of c) yaz('  ' + s.slice(0, 260)); r({ kod, sn, c }); }); });
}
(async () => {
  fs.mkdirSync(KOK, { recursive: true }); try { if (fs.statSync(GUNLUK).size > 3e5) fs.renameSync(GUNLUK, GUNLUK + '.eski'); } catch { }
  console.log('\n  BABA MASALLARI\n'); if (process.platform === 'win32') try { const g = execFileSync('powershell', ['-NoProfile', '-Command', "(Get-CimInstance Win32_VideoController | ForEach-Object { $_.Name + ' surucu ' + $_.DriverVersion }) -join '; '"], { timeout: 8000, windowsHide: true }).toString().trim(); yaz(`Ekran kartı: ${g} · RAM ${Math.round(os.totalmem() / 2 ** 30)} GB (${Math.round(os.freemem() / 2 ** 30)} boş)`); } catch { }
  let ip = await bul(); while (!ip) { const a = (await sor('  Oyun bulunamadı. Telefonda oyun sunucusu açık ve bilgisayar aynı ağda olmalı.\n  Telefonda yazan adres (boş bırakıp Enter: yeniden ara): ')).replace(/^https?:\/\//, '').replace(/[:/].*$/, ''); if (!process.stdin.readable) return; ip = a && /^[\w.-]+$/.test(a) ? await dene(a, 4000) : await bul(); }
  fs.writeFileSync(ADRES, ip); const s = await ac(ip);
  if (!s) { yaz('Chrome ya da Edge bulunamadı; varsayılan tarayıcı deneniyor.'); spawn('cmd', ['/c', 'start', '', `http://${ip}:${PORT}/`], { stdio: 'ignore' }); return; }
  if (s.kod || s.c.some(q => /context lost|CONTEXT_LOST|out of memory|FATAL/i.test(q))) await sor(`\n  Oyun beklenmedik biçimde kapandı. Nedeni burada:\n  ${GUNLUK}\n  Bu dosyayı gönderirsen sorun doğrudan bulunur. Kapatmak için Enter. `);
})();
