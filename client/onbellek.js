// Oyun dosyaları PC'de bir kez iner: telefon sunucusu "no-cache" dediği için tarayıcı her bölge geçişinde aynı modelleri Wi-Fi'dan yeniden indiriyordu.
// force-cache diskteki kopyayı kullanır; sürüm adrese yazılır, güncellemeden sonra yenisi iner. Hatalı yanıt saklanmaz sayılır: yeniden istenir.
import { VERSION } from '../shared/data.js';
const F = window.fetch.bind(window);
window.fetch = (q, o) => {
  const u = new URL(q.url || q, location.href);
  if (u.origin !== location.origin || !u.pathname.startsWith('/assets/') || (o?.method || q.method || 'GET') !== 'GET') return F(q, o);
  u.searchParams.set('v', VERSION); const s = { ...o, signal: o?.signal || q.signal };
  return F(u.href, { ...s, cache: 'force-cache' }).then(r => r.ok ? r : F(u.href, { ...s, cache: 'reload' }));
};
