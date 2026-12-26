// Kare sınırı ekran tazelemesinin tam böleni olmalı: her kare aynı aralıkla basılır (144 Hz'te 13,9/20,8 ms titremesi vardı).
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('../client/main.js', import.meta.url), 'utf8'), m = src.match(/const n = (hz > 100[^;]+); this\._rr = ([^;]+);/);
test('kare sınırı düzenli aralık verir', () => { assert.ok(m);
  for (const hz of [60, 75, 120, 144, 165, 180, 240]) { const p = 1000 / hz, a = { 20: p }, n = new Function('hz', m[1].includes('?') ? 'return ' + m[1] : '').call({ settings: {} }, hz), rr = new Function('n', 'a', 'return ' + m[2])(n, a);
    let last = 0, s = 7; const ara = []; for (let i = 1; i < 2000; i++) { const t = i * p + ((s = s * 16807 % 2147483647) / 2147483647 - .5) * 1.2; if (rr && t - last < rr) continue; ara.push(t - last); last = t; }
    ara.shift(); assert.ok(Math.max(...ara) - Math.min(...ara) < p * .6 + 2.4 && Math.max(...ara) < n * p + 1.3 && Math.min(...ara) > n * p - 1.3, hz + ' Hz ' + Math.min(...ara) + '-' + Math.max(...ara)); assert.ok(1000 / (n * p) >= 57, hz + ' → ' + 1000 / (n * p)); } });
