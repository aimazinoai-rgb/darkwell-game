import { createSim } from '../../server/sim.js'; import fs from 'fs'; import readline from 'readline'; import { passHash } from '../../shared/sha256.js';
const out = o => process.stdout.write(JSON.stringify(o) + '\n'); const saves = {};
const sim = createSim({ send: (id, s) => out({ s: id, d: s }), close: id => out({ c: id }), save: (k, s) => saves[k] = s, load: k => saves[k] || null, list: () => Object.values(saves), log: s => process.stderr.write(s + '\n'), admin: () => ({ name: 'Emre', hash: passHash('Emre', '1234') }), logs: () => '', version: () => '1.2.0', remove: k => delete saves[k] });
readline.createInterface({ input: process.stdin }).on('line', l => { const e = JSON.parse(l); if (e[0] === 0) sim.open(e[1]); else if (e[0] === 1) sim.message(e[1], e[2]); else sim.close(e[1]); });
let last = Date.now(); setInterval(() => { const n = Date.now(); sim.tick((n - last) / 1000); last = n; }, 50);
