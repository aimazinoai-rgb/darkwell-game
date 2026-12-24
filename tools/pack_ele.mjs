// Paketten yalnız kodda adı hiç geçmeyen yüzey dokularını çıkarır (tex, tex2k): oyun bunları asla istemez, telefon boşuna indirmesin.
// Doku adları kodda her zaman açık yazılıdır (assets.pbrSet); ad birleştirerek doku isteyen kod eklenirse burası da değişmeli.
import fs from 'node:fs';
const kod = fs.readFileSync('public/game.js', 'utf8') + fs.readFileSync('dist/sim.bundle.js', 'utf8'), L = fs.readFileSync(0, 'utf8').split('\n').filter(Boolean); let n = 0, b = 0;
for (const f of L) { const m = /^public\/assets\/tex(?:2k)?\/(.+)_(?:diff|nor|rough)\.ktx2$/.exec(f); if (m && !kod.includes(m[1])) { n++; b += fs.statSync(f).size; } else console.log(f); }
console.error(`elenen kullanılmayan doku: ${n} dosya, ${(b / 2 ** 20).toFixed(1)} MiB`);
