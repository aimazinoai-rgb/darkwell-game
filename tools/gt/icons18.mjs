// v18 beceri ikonları: game-icons.net (CC BY 3.0, @iconify-json/game-icons) → Diablo tarzı çerçeveli PNG
// Kullanım: node tools/gt/icons18.mjs <iconify icons.json>
import sharp from 'sharp'; import fs from 'fs';
const { SK18 } = await import('../../shared/skills18.js'); const { SK19 } = await import('../../shared/alch19.js'); const ALL = { ...SK18, ...SK19 }; // v19: Simyacı ikonları
const J = JSON.parse(fs.readFileSync(process.argv[2])), I = J.icons, names = Object.keys(I);
const hex = n => '#' + (n >>> 0).toString(16).padStart(6, '0');
const mixc = (a, b, t) => { const A = [a >> 16 & 255, a >> 8 & 255, a & 255], B = [b >> 16 & 255, b >> 8 & 255, b & 255]; return A.map((v, i) => Math.round(v + (B[i] - v) * t)).reduce((s, v) => s * 256 + v, 0); };
const CLSC = { b_: 0xd04020, s_: 0x4070e0, h_: 0x50b040, pl_: 0x80c030, n_: 0x3aa060, c_: 0xe0c050, m_: 0xffd070, bk_: 0xa01020, t_: 0x3090e0, d_: 0x50a030, al_: 0xa0d030, p_: 0xa08060, k_: 0xc09040 };
const used = new Set(), miss = [];
const pick = (gi) => { if (I[gi] && !used.has(gi)) return gi; const w = gi.split('-'); for (const n of names) if (!used.has(n) && w.every(x => n.includes(x))) return n; for (const n of names) if (!used.has(n) && n.includes(w[0])) return n; return names.find(n => !used.has(n)); };
for (const [k, sk] of Object.entries(ALL)) {
  const n = pick(sk.gi || k); if (n !== sk.gi) miss.push(k + ':' + sk.gi + '→' + n); used.add(n);
  const g = I[n].body.replace(/fill="[^"]*"/g, '').replace(/<path d="M0 0h512v512H0z"\s*\/>/g, '');
  const pas = sk.type === 'passive', col = sk.color ?? CLSC[Object.keys(CLSC).find(p => k.startsWith(p))] ?? 0xc08040, dark = mixc(col, 0, .82), mid = mixc(col, 0, .45), hi = mixc(col, 0xffffff, .55);
  const out = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 512 512"><defs>
 <radialGradient id="bg" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="${hex(mid)}"/><stop offset=".55" stop-color="${hex(dark)}"/><stop offset="1" stop-color="#050302"/></radialGradient>
 <linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".45" stop-color="${hex(hi)}"/><stop offset="1" stop-color="${hex(mixc(col, 0, .15))}"/></linearGradient>
 <linearGradient id="fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${pas ? '#8a8a8a' : sk.ult ? '#ff9060' : '#e8c070'}"/><stop offset=".5" stop-color="${pas ? '#3a3a3a' : '#6a4a18'}"/><stop offset="1" stop-color="${pas ? '#9a9a9a' : '#f0d090'}"/></linearGradient>
 <filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14" result="b"/><feFlood flood-color="${hex(col)}" flood-opacity=".95"/><feComposite in2="b" operator="in" result="c"/><feMerge><feMergeNode in="c"/><feMergeNode in="c"/></feMerge></filter>
 <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="8" stdDeviation="6" flood-color="#000" flood-opacity=".85"/></filter>
 <radialGradient id="vig" cx="50%" cy="50%" r="60%"><stop offset=".65" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient></defs>
<rect width="512" height="512" rx="${pas ? 256 : 56}" fill="url(#bg)"/>
<g transform="translate(76 76) scale(.703)" filter="url(#glow)" fill="${hex(col)}" opacity=".85">${g}</g>
<g transform="translate(76 76) scale(.703)" filter="url(#sh)" fill="url(#gl)">${g}</g>
<rect width="512" height="512" rx="${pas ? 256 : 56}" fill="url(#vig)"/>
<rect x="12" y="12" width="488" height="488" rx="${pas ? 244 : 46}" fill="none" stroke="url(#fr)" stroke-width="22"/>
<rect x="26" y="26" width="460" height="460" rx="${pas ? 230 : 36}" fill="none" stroke="#000" stroke-opacity=".6" stroke-width="6"/></svg>`;
  await sharp(Buffer.from(out)).png({ compressionLevel: 9 }).toFile(`public/assets/skillicons/${k}.png`);
}
console.log('ok', Object.keys(ALL).length, 'yedek:', miss.length); console.log(miss.join('\n'));
