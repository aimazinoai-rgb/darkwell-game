import WebSocket from 'ws'; import fs from 'fs';
fs.writeFileSync('dist/saves/bossbot.json', JSON.stringify({ name: 'bossbot', cls: 'barb', race: 'orc', lvl: 20, xp: 0, gold: 99999, inv: [], eq: { weapon: { id: 1, slot: 'weapon', base: 'Balta', name: 'X', ilvl: 30, rarity: 3, up: 5, aff: [{ k: 'dmgPct', v: 80 }], leg: 'corpseboom', dmg: [200, 300] } }, skills: { cleave: 5, leap: 5, whirl: 5, warcry: 3, quake: 3 }, pts: 0, mpot: 6, tiers: {} }));
if (process.argv[2]) {
  const ws = new WebSocket('ws://localhost:7777'); let x = 0, y = 0, mons = [], log = [], zone, T, W, H;
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', name: 'bossbot' })));
  ws.on('message', r => {
    const m = JSON.parse(r);
    if (m.t === 'zone') { T = Buffer.from(m.tiles, 'base64'); W = m.w; H = m.h; zone = m.zid; x = m.x; y = m.y; if (m.zid === 'town') setTimeout(() => ws.send(JSON.stringify({ t: 'portal', zone: 'd1', tier: 0 })), 200); }
    if (m.t === 's') { mons = m.e.filter(e => e[1] === 'm'); for (const f of m.fx) if (f.k === 'prop') log.push('PORTAL'); if (m.me.dead) log.push('dead'); }
    if (m.t === 'msg') log.push(m.text); if (m.t === 'tele') { x = m.x; y = m.y; }
  });
  setInterval(() => {
    if (zone !== 'd1') return; let t = null, bd = 1e9; for (const e of mons) { const d = Math.hypot(e[2] - x, e[3] - y); if (d < bd) { bd = d; t = e; } }
    if (!t) return;
    if (bd > 2.5) {
      const st = (Math.floor(y / 2)) * W + Math.floor(x / 2), go = Math.floor(t[3] / 2) * W + Math.floor(t[2] / 2), prev = new Int32Array(W * H).fill(-1), q = [st]; prev[st] = st;
      for (let h = 0; h < q.length && prev[go] < 0; h++) { const i = q[h]; for (const d of [1, -1, W, -W]) { const n = i + d; if (n >= 0 && n < W * H && prev[n] < 0 && (T[n] === 1 || T[n] === 2)) { prev[n] = i; q.push(n); } } }
      let n = go; if (prev[go] >= 0) { while (prev[n] !== st && prev[n] !== n) n = prev[n]; }
      const tx = (n % W) * 2 + 1, ty = Math.floor(n / W) * 2 + 1, a = Math.atan2(ty - y, tx - x); x += Math.cos(a) * .35; y += Math.sin(a) * .35; ws.send(JSON.stringify({ t: 'pos', x, y }));
    }
    for (const s of [0, 2, 4]) ws.send(JSON.stringify({ t: 'cast', s, x: t[2], y: t[3] })); ws.send(JSON.stringify({ t: 'pot' }));
  }, 50);
  setTimeout(() => { console.log([...new Set(log)].join('\n'), '\nmons left', mons.length); process.exit(); }, 90000);
}
