// V31: beceri ağacı düğmeleri mutlak yerleşir; sonraki bir kural bunu ezerse düğmeler panelin altında kalır (V30'da oldu)
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
test('beceri ağacı düğmelerinin yerleşimi ezilmiyor', () => { const css = fs.readFileSync(new URL('../public/style.css', import.meta.url), 'utf8'); for (const [, s, b] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) if (s.split(',').some(q => /(^|\s)\.nd$/.test(q.trim()))) { const p = b.match(/position:(\w+)/); assert.ok(!p || p[1] === 'absolute', s.trim()); } });
