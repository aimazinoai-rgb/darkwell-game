// Android Sunucu APK içinde (gizli WebView) çalışan simülasyon köprüsü
import { createSim } from './sim.js';
const B = window.KS;
const sim = createSim({
  send: (id, s) => B.send(id, s),
  close: id => B.closeConn(id),
  save: (k, s) => B.save(k, s),
  load: k => { const r = B.load(k); return r === null || r === undefined || r === '' ? null : r; },
  list: () => JSON.parse(B.list()),
  log: s => B.log(String(s)),
  admin: () => { const a = B.admin(); return a ? JSON.parse(a) : null; },
  version: () => B.version(),
  remove: k => B.remove(k),
  logs: () => B.logs(),
});
window.SIM = {
  batch(ev, dt) {
    for (const e of ev) { try { if (e[0] === 0) sim.open(e[1]); else if (e[0] === 1) sim.message(e[1], e[2]); else sim.close(e[1]); } catch (x) { B.log('olay hatası ' + x); } }
    try { sim.tick(dt); } catch (x) { B.log('tick hatası ' + (x && x.stack || x)); }
    return sim.count();
  },
  saveAll: () => sim.saveAll(),
  notify: (v, n) => sim.notifyUpdate(v, n),
  online: () => JSON.stringify(sim.online()),
  acct: (o, nn, np) => { try { return sim.acct(o, nn, np); } catch (x) { return 'Hata: ' + x; } },
};
B.ready();
