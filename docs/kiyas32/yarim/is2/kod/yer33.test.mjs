// İş 2 sesleri: karo → yüzey, her düşmanın malzemesi, tekrar kuralı, saniye sınırı, mekân tablosu ve dosyaların varlığı
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as D from '../shared/data.js';
import { yuzey, YUZEY, IRI, MALZEME, vurusAd, sinir, Tekrar, YER, yerAd, BOSS_MUZ, BOSS_YAT, GUR, gerek } from '../client/yer33.js';
const W = (z, t = 1, ek = {}) => ({ z: { w: 9, h: 9, props: [], ...z }, w: 9, h: 9, tiles: new Uint8Array(81).fill(t), ...ek });
const ad = f => f.replace(/_\d+\.ogg$/, ''), man = d => JSON.parse(fs.readFileSync(`public/assets/${d}/manifest.json`)), say = {}; for (const d of ['snd', 'snd3', 'snd4']) for (const f of man(d)) say[ad(f)] = (say[ad(f)] || 0) + 1;

test('zemin karodan okunur: her zindanın kendi yüzeyi, su kıyısı, kemik yığını, köy döşemesi', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(theme => yuzey(W({ type: 'dungeon', theme }), 9, 9)), ['tas', 'tas', 'kul', 'kar', 'camur', 'cakil']);
  const b = W({ type: 'dungeon', theme: 4 }); b.tiles[4 * 9 + 5] = 3; assert.equal(yuzey(b, 9, 9), 'su'); assert.equal(yuzey(b, 5, 9), 'camur');
  assert.equal(yuzey(W({ type: 'dungeon', theme: 0, props: [{ k: 'bones', x: 9, y: 9 }] }), 9.3, 9), 'kemik');
  assert.equal(yuzey(W({ type: 'town' }, 1, { zemAd: 'old_wood_floor' }), 9, 9), 'ahsap'); assert.equal(yuzey(W({ type: 'town' }, 1, { zemAd: 'dirt_floor' }), 9, 9), 'toprak');
  const o = [0, 1, 2, 3, 4, 5, 6].map(n => yuzey(W({ type: 'wilds' }, 1, { bol: new Uint8Array(81).fill(n) }), 9, 9)); assert.ok(new Set(o).size >= 5, o.join());
  for (const y of YUZEY) { assert.ok(say['ad_' + y] >= 10, 'ad_' + y); assert.ok(say['ir_' + IRI[y]] >= 8, 'ir_' + y); }
});
test('her düşmanın malzemesi tek tabloda ve sesi var', () => {
  for (const t in D.MONSTERS) { assert.ok(MALZEME[t], 'malzemesiz düşman: ' + t); for (const w of [.1, .3, .9]) assert.ok(say[vurusAd(MALZEME[t], w)] >= 8, vurusAd(MALZEME[t], w)); }
  assert.ok(new Set(Object.values(MALZEME)).size >= 8);
});
test('aynı kayıt arka arkaya gelmez, çeşitlerin hepsi sıra bulur', () => {
  for (const n of [2, 3, 10]) { const T = new Tekrar(), G = new Set(); let s = -1; for (let i = 0; i < 400; i++) { const k = T.sec('x', n); assert.notEqual(k, s); assert.ok(k >= 0 && k < n); s = k; G.add(k); } assert.equal(G.size, n); }
  assert.equal(new Tekrar().sec('y', 1), 0);
});
test('saniye sınırı: fazlası çalmaz, pencere kayınca yeniden açılır', () => {
  const T = new Tekrar(); let n = 0; for (let t = 0; t < 1; t += .02) if (T.izin('i_fire', t)) n++; assert.equal(n, sinir('i_fire')); assert.ok(T.izin('i_fire', 1.5)); assert.ok(T.izin('m_tas', .5), 'sınır ada özeldir');
  for (const k of ['k_stick', 'i_fire', 'bash', 'k_shatter']) assert.ok(sinir(k) <= 6, k);
});
test('her bölgenin kendi yatağı, tekilleri ve müziği var; dosyalar yerinde', () => {
  const yat = new Set(); for (const k in YER) { const Y = YER[k]; assert.ok(fs.existsSync(`public/assets/music/${Y.yat}.ogg`), Y.yat); yat.add(Y.yat); assert.ok(Y.tek.length >= 3, k); for (const [n] of Y.tek) assert.ok(say[n] >= 1, k + ' ' + n); for (const m of Y.muz) assert.ok(fs.existsSync(`public/assets/music/${m}.ogg`) && GUR[m], m); }
  assert.equal(yat.size, Object.keys(YER).length);
  const L = [0, 1, 2, 3, 4, 5, 6].map(b => yerAd({ type: 'wilds' }, b)).concat(Object.entries(D.ZONES).filter(([, z]) => z.type !== 'wilds').map(([zid, z]) => yerAd({ ...z, zid, key: zid + ':0:0' })), [1, 2].map(f => yerAd({ type: 'dungeon', zid: 'd1', key: 'd1:0:' + f, theme: 0 })));
  for (const k of L) assert.ok(YER[k], k); assert.equal(new Set(L).size, Object.keys(YER).length);
  for (const z of Object.values(D.ZONES)) if (z.boss) assert.ok(BOSS_MUZ[z.boss], z.boss); assert.equal(Object.values(BOSS_MUZ).filter(m => m === BOSS_MUZ.butcher).length, 1, 'Gorvan parçası yalnız onun'); for (const y of Object.values(BOSS_YAT)) assert.ok(fs.existsSync(`public/assets/music/${y}.ogg`));
});
test('bölgeyle yüklenen sesler o bölgede basılan her yüzeyi ve vurulan her malzemeyi içerir', () => {
  for (const [zid, q] of Object.entries(D.ZONES)) { const z = { ...q, zid }, L = new Set(gerek(z)); for (const n of L) assert.ok(say[n] >= 8, zid + ' ' + n); for (const hall of zid === 'd1' ? [0, 1] : [0]) for (const t of [1, 2]) for (const siv of [0, 1]) for (let b = 0; b < 7; b++) { const w = W({ ...z, hall, w: 60, h: 60 }, t, { bol: new Uint8Array(81).fill(b), zemAd: ['old_wood_floor', 'cobblestone_01', 'dirt'][b % 3] }); if (siv) { if (z.type === 'town') continue; w.tiles[4 * 9 + 5] = 3; } const G = new Set(gerek({ ...z, hall })); for (const [x, y] of [[9, 9], [44, 11], [45, 6]]) { const s = yuzey(w, x, y); assert.ok(G.has('ad_' + s), zid + ' ' + s); } }
    for (const m of [...(q.pool || []), q.boss]) if (m) { const n = vurusAd(MALZEME[m], .9); assert.ok(L.has(n) || !/^ma?_/.test(n), zid + ' ' + n); } }
});
test('atıf listesi: kullanılan her kaynağın kaydedeni ve lisansı yazılı, izinsiz lisans yok', () => { const c = fs.readFileSync('public/assets/snd4/CREDITS.md', 'utf8').split('\n').filter(l => l.startsWith('| [')); assert.ok(c.length > 300); for (const l of c) assert.match(l, /\| (CC0|CC BY \d\.\d) \|/); });
