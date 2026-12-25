// HUD, paneller, envanter, satıcılar, beceriler, ayarlar
import * as D from '../shared/data.js';
import { itemIconURL, portraitURL } from './icons.js';
import { ISLEV, islev, ozet } from './aura30.js';
const $ = s => document.querySelector(s);
const ICON = { 'Kılıç': '🗡', 'Savaş Baltası': '🪓', 'Asa': '🪄', 'Yay': '🏹', 'Topuz': '🔨', 'Hançer': '🔪', 'Tırpan': '⚔', helm: '⛑', chest: '🥋', gloves: '🧤', boots: '🥾', amulet: '📿', ring: '💍', ring1: '💍', ring2: '💍' };
const emoji = it => it.slot === 'weapon' ? (ICON[it.base] || '⚔') : ICON[it.slot];
export const itemIcon = it => { const u = itemIconURL(it); return u ? `<img src="${u}" class="iic" data-w="${it.id}">` : emoji(it); };
const rc = r => D.RARITY[r].color, nok = it => `<span class="nk">${NOK(it.set || it.exc ? 5 : it.rarity)}</span>`;
/** v29 renk körü yardımı: nadirlik noktaları (set/mükemmel ◆) */
export const NOK = n => n > 4 ? '◆ ' : n > 0 ? '•'.repeat(n) + ' ' : '';

const SC_N = { hpPct: 'Can %', hpRegen: 'Can yenilenme', dmgPct: 'Hasar %', critDmg: 'Kritik hasarı %', crit: 'Kritik %', cdr: 'Bekleme azaltma %', resRegen: 'Kaynak yenilenme', armorPct: 'Zırh %', eliteDmg: 'Elit hasarı %', asPct: 'Saldırı hızı %' };
export class UI {
  constructor(game) {
    this.g = game; this.inv = null; this.panel = null; this.sel = null; this.msgN = 0;
    $('#pclose').onclick = () => this.close();
    document.querySelectorAll('#btns [data-p]').forEach(b => b.onclick = () => this.toggle(b.dataset.p));
    $('#tpbtn').onclick = () => game.send({ t: 'tp' }); $('#retbtn').onclick = () => game.send({ t: 'return' });
    $('#pot').onclick = () => game.send({ t: 'pot' });
    document.addEventListener('mousemove', e => { if (!$('#tip').classList.contains('hidden')) this.placeTip(e.clientX, e.clientY); });
  }
  // ---------- HUD ----------
  buildSkillbar() {
    const C = D.CLASSES[this.g.cls], keys = ['SOL', '1', '2', '3', '4', '5', '6', '7'];
    this._bar = D.barOf(this.inv, this.g.cls).join(); $('#skillbar').innerHTML = D.barOf(this.inv, this.g.cls).map((k, i) => `<div class="sk" data-i="${i}" title="${D.SKILLS[k].name}"><span>${D.skIcon(k)}</span><div class="cd"></div><div class="cdt"></div><span class="key">${keys[i]}</span><span class="rk"></span></div>`).join('');
    document.querySelectorAll('#skillbar .sk').forEach(el => { el.onmouseenter = e => this.skillTip(+el.dataset.i, e); el.onmouseleave = () => this.hideTip(); el.onclick = () => this.toggle('skills'); });
    $('.globe.res .fill').style.background = `radial-gradient(circle at 42% 30%, #0000 0 20%, #000b 85%), radial-gradient(circle at 60% 80%, #fff3, #0000 40%), linear-gradient(#0006, #0006), ${C.resColor}`;
  }
  /** V30: etkin güçlendirmeler — simge, işlev rengi, kalan süre, ilk saniyelerde ne verdiği. Son 1,5 sn yanıp söner */
  gucler(me) {
    let box = $('#gucler'); if (!box) { box = document.createElement('div'); box.id = 'gucler'; $('#xpbar').before(box); } const M = this._gc ||= new Map(), var_ = new Set();
    for (const [id, t] of me.buffs || []) { const k = D.SKILLS[id] ? id : id.replace(/_b$/, ''), sk = D.SKILLS[k], b = sk?.buff; if (!b || t <= 0 || var_.has(k)) continue; var_.add(k); let q = M.get(k);
      if (!q) { const L = islev(b), e = document.createElement('div'); e.className = 'gc'; e.style.setProperty('--ic', ISLEV[L[0]]?.[1] || '#caa'); e.innerHTML = `<div class="gi">${D.skIcon(k)}<i></i><b></b></div><small>${sk.name}<br><em>${ozet(b).join(' · ')}</em></small>`; box.append(e); M.set(k, q = { e, T: t, t0: performance.now(), i: e.querySelector('i'), b: e.querySelector('b') }); }
      q.T = Math.max(q.T, t); const n = t < 9.95 ? t.toFixed(t < 3 ? 1 : 0) : Math.round(t) + ''; if (q.n !== n) { q.n = n; q.b.textContent = n; } q.i.style.setProperty('--k', (100 - t / q.T * 100).toFixed(0) + '%'); q.e.classList.toggle('son', t < 1.5); q.e.classList.toggle('yeni', performance.now() - q.t0 < 2600); }
    for (const [k, q] of M) if (!var_.has(k)) { q.e.remove(); M.delete(k); }
  }
  hud(me) {
    if (!me) return; this.gucler(me);
    { let u = document.getElementById('ultbtn'); if (!u) { u = document.createElement('div'); u.id = 'ultbtn'; u.title = 'Ultimate Saldırı (R)'; u.innerHTML = '<div class="uf"></div><span></span>'; document.getElementById('hud').appendChild(u); const go = e => { e.preventDefault(); e.stopPropagation(); this.g.send({ t: 'ult' }); }; u.addEventListener('click', go); u.addEventListener('touchstart', go, { passive: false }); }
      const U = D.ULT[this.g.cls], full = me.ug >= 100; u.querySelector('.uf').style.height = (me.ut ? me.ut / D.ULT_TIME * 100 : me.ug) + '%'; u.classList.toggle('full', full && !me.ut); u.classList.toggle('on', !!me.ut);
      u.querySelector('span').textContent = me.ut ? Math.ceil(me.ut) : full ? (document.body.classList.contains('touch') ? 'GAZAP' : 'R') : ''; u.style.setProperty('--ug', me.ut ? me.ut / D.ULT_TIME : me.ug / 100); u.title = U ? `${U.n} — ${U.d} (R)` : ''; }
    this.streak(me.ks); this.sealBar(me.sq);
    const hp = $('.globe.hp'), rs = $('.globe.res');
    hp.querySelector('.fill').style.setProperty('--f', (me.hp / me.mhp * 100) + '%'); hp.querySelector('span').textContent = `${me.hp}/${me.mhp}`;
    rs.querySelector('.fill').style.setProperty('--f', (me.res / me.mres * 100) + '%'); rs.querySelector('span').textContent = `${me.res}`;
    $('#xpbar .xf').style.width = (me.xp / me.xpn * 100) + '%';
    $('#xpbar span').textContent = `Sv ${me.lvl}${this.inv && this.inv.para ? ' • P' + this.inv.para : ''} — ${Math.floor(me.xp / me.xpn * 100)}%`;
    if (this._gl !== me.lvl || this._gi !== this.inv) { this._gl = me.lvl; this._gi = this.inv; let e = $('#goal'); if (!e) { e = document.createElement('button'); e.id = 'goal'; $('#xpbar').before(e); e.onclick = () => { this.skTab = 'fate'; this.open('skills'); }; } const o = this.inv ? D.fateOpen(this.inv) : -1, g = this.nextGoal(me.lvl); e.className = o >= 0 ? 'rdy' : ''; e.textContent = o >= 0 ? `Kader seçimi hazır: ${D.FATE[o].n}` : g ? `Sv ${g[0]}: ${g[1]}` : ''; }
    $('#pot span').textContent = `${me.pot}/${me.mpot}`; $('#gold').textContent = me.gold.toLocaleString('tr-TR') + ' 💰';
    const els = document.querySelectorAll('#skillbar .sk');
    D.barOf(this.inv, this.g.cls).forEach((k, i) => {
      const sk = D.SKILLS[k], el = els[i], rank = this.inv ? this.inv.skills[k] || 0 : 0; if (!el) return;
      el.classList.toggle('lock', !rank); el.classList.toggle('nores', !!sk.cost && me.res < sk.cost);
      const cd = me.cds[k] || 0, max = sk.cd ? sk.cd * (1 - (this.inv?.stats.cdr || 0) / 100) : 1;
      el.querySelector('.cd').style.height = cd ? (cd / max * 100) + '%' : '0'; el.querySelector('.cdt').textContent = cd ? cd.toFixed(cd < 1 ? 1 : 0) : '';
      el.querySelector('.rk').textContent = rank ? (sk.ch ? '×' + ((me.chg || {})[k] ?? sk.ch) : rank) : '';
    });
    this.ustaMark(els); this.hud27(me, els); this.g.mobileHud?.(me);
  }
  /** v28: usta eşyası takılı becerinin yuvasında altın köşe; yeni takılınca ne değiştiğini söyler */
  ustaMark(els) { const mb = document.querySelectorAll('#mbtns .mb'); if (this._us === this.inv && this._ue === els[0] && this._um === mb[0]) return; this._us = this.inv; this._ue = els[0]; this._um = mb[0]; const L = this.inv?.stats?.legs || {}, on = Object.keys(L).filter(k => D.LEGENDS[k]?.usta); D.barOf(this.inv, this.g.cls).forEach((k, i) => { for (const e of [els[i], mb[i]]) e?.classList.toggle('usta', !!L['u_' + k]); });
    if (this._usL) for (const k of on) if (!this._usL.includes(k)) this.msg(`${D.SKILLS[D.LEGENDS[k].sk].name} değişti: ${D.LEGENDS[k].d}`, '#ffb060'); this._usL = on; }
  /** v27: ikinci basış bekleyen yuva parlar; doldurma çubuğu kahramanın altında (altın bölge = KUSURSUZ) */
  hud27(me, els) {
    const V = me.v || [], bar = D.barOf(this.inv, this.g.cls), mb = document.querySelectorAll('#mbtns .mb'), H = V.find(q => q[1] === 'hold');
    if (V.length || this._v27) bar.forEach((k, i) => { const q = V.find(o => o[0] === k), txt = !q ? '' : q[1] === 'hold' ? 'BIRAK' : q[1] === 'brand' ? q[3] + '✦' : q[1] === 'steps' ? ['', 'I', 'II', 'III'][q[3]] : q[1] === 'store' ? '%' + q[3] : q[1] === 'kill' || q[1] === 'combo' ? q[3] || '' : ['counter', 'tether', 'amb', 'thorn', 'pulse', 'run'].includes(q[1]) ? '' : q[1] === 'suret' ? 'DÖN' : q[1] === 'boulder' ? 'İT' : q[1] === 'grab' ? 'AT' : '2'; for (const el of [els[i], mb[i]]) { if (!el) continue; el.classList.toggle('v27', !!q); el.style.setProperty('--v', q ? Math.min(1, q[2]) : 0); if ((el.dataset.v || '') !== txt) el.dataset.v = txt; } });
    this._v27 = V.length; let c = $('#chg27'); if (!H) { if (c) c.classList.remove('on'); return; }
    if (!c) { c = document.createElement('div'); c.id = 'chg27'; c.innerHTML = '<i></i><b></b>'; document.body.appendChild(c); } c.classList.add('on'); c.classList.toggle('pf', H[2] >= .93 && H[2] <= 1.25); c.firstChild.style.width = Math.min(100, H[2] / 1.25 * 100) + '%';
  }
  msg(text, c = '#e8d8b0', big) {
    if (big) { const b = $('#bigmsg'); b.textContent = text; b.style.opacity = 1; clearTimeout(this._bt); this._bt = setTimeout(() => b.style.opacity = 0, 2200); return; }
    const B = $('#msgs'), L = B.lastElementChild; if (L && L._t === text) { L._n++; L.textContent = `${text} ×${L._n}`; L.animate([{ scale: 1.12 }, { scale: 1 }], { duration: 160 }); return; } /* v29: aynı satır alt alta yığılmaz */
    const d = document.createElement('div'); d._t = text; d._n = 1; d.textContent = text; d.style.color = c; B.appendChild(d); setTimeout(() => d.remove(), 4000);
    while (B.children.length > (document.body.classList.contains('touch') ? 3 : 5)) $('#msgs').firstChild.remove();
  }
  // v20 Masal Kitabı: k = 'p' giriş | 'z:<bölge>' | 'r:<ova bölgesi>' | 'b:<boss>'. İlk görülüşte kart, sonra 📖 sekmesinde.
  loreSeen() { try { return JSON.parse(localStorage.getItem('kul_lore_' + this.g.name) || '{}'); } catch { return {}; } }
  loreOf(k) { const [t, id] = k.split(':'); if (t === 'p') return { h: D.PROLOGUE.t, s: D.PROLOGUE.s }; if (t === 'z') { const L = D.ZONE_LORE[id]; return L && { h: L.t, s: L.s }; }
    if (t === 'r') { const L = D.REGION_LORE[+id]; return L && { h: L.t, s: L.s }; } const L = D.BOSS_LORE[id], M = D.MONSTERS[id]; return L && M && { h: M.name, sub: `${L.ep} • Günahı: ${L.sin}`, s: L.s, tip: L.tip }; }
  /** v25 sahne: karşılıklı konuşma + kalıcı seçim. Dokununca yazı tamamlanır / ilerler; oyun arkada sürer */
  /** canlı katliam sayacı: her basamakta büyür ve ses verir; çubuk serinin sönmesine kalan süre */
  /** v27 Mühür Yuvası: dolan halka + tetiklenince parlar */
  sealBar(v) { const k = this.inv?.seal; let e = this._se; if (!k || v == null) { if (e) e.hidden = true; return; }
    if (!e) { e = this._se = document.createElement('div'); e.id = 'sealb'; e.onclick = () => { this.skSel = this.inv.seal; this.toggle('skills'); }; $('#hud').appendChild(e); }
    e.hidden = false; if (e._k !== k) { e._k = k; e.innerHTML = `<span>${D.skIcon(k)}</span>`; e.title = `Mühür: ${D.SKILLS[k].name} — ${D.SEALS[k].d}`; } if (e._v !== v) { e._v = v; e.style.setProperty('--p', v + '%'); e.classList.toggle('rdy', v >= 100); } }
  sealFire() { const e = this._se; if (!e) return; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }
  streak(k) {
    let e = this._ks; if (!k) { if (e && e.className) { e.className = ''; this._kn = this._kl = 0; } return; }
    if (!e) { e = this._ks = document.createElement('div'); e.id = 'streak'; e.innerHTML = '<b></b><span></span><i><u></u></i><small></small>'; $('#hud').appendChild(e); }
    const [n, f, best] = k; let l = 0; while (l < D.STREAK.length && n >= D.STREAK[l][0]) l++;
    e.lastElementChild.previousElementSibling.firstElementChild.style.transform = `scaleX(${f})`;
    if (n === this._kn) return; if (!this._kn && document.body.classList.contains('touch')) e.style.top = Math.round($('#tl').getBoundingClientRect().bottom + 6) + 'px'; /* v29: sayaç görev kutusunun altından başlar */ this._kn = n; e.firstElementChild.textContent = n; e.lastElementChild.textContent = best > 20 && n > best ? 'Yeni rekorun!' : D.STREAK[l] ? `${D.STREAK[l][0] - n} sonra ${D.STREAK[l][1]}` : '';
    e.className = 'on'; e.style.setProperty('--c', l ? D.STREAK[l - 1][2] : '#c9b08a'); e.style.setProperty('--s', 1 + Math.min(l, 5) * .14); e.children[1].textContent = l ? D.STREAK[l - 1][1] : 'SERİ';
    if (l > (this._kl || 0)) { e.animate([{ scale: 1.7, filter: 'brightness(2.2)' }, { scale: 1, filter: 'none' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' }); this.g.sound.play(l >= 3 ? 'legend' : 'rare'); } else e.firstElementChild.animate([{ scale: 1.22 }, { scale: 1 }], { duration: 130 });
    this._kl = l;
  }
  /** yükleme ekranı: bölgenin tablosu, adı ve masaldan bir cümle */
  loadArt(z) {
    const A = { ds: 'd3', pvp: 'arena', equal: 'arena' }, k = z.zid || 'town', L = D.ZONE_LORE[k], s = L && L.s ? L.s.split(/(?<=[.!?…])\s/).slice(0, 2).join(' ') : '', g = this.g.me && this.nextGoal(this.g.me.lvl);
    $('#loading').style.setProperty('--art', `url(assets/art/z_${A[k] || k}.webp)`); $('#loading').innerHTML = `<div class="ld"><h2>${esc(z.name || '')}</h2><p>${s}</p>${g ? `<small>${g[0]}. seviyede: ${g[1]}</small>` : ''}<div class="lp"><i></i></div></div>`;
  }
  scene(q, end) {
    const S = D.SCENES[q]; if (!S) return; let d = $('#scene'); if (d) d.remove(); d = document.createElement('div'); d.id = 'scene'; d.style.setProperty('--art', `url(assets/art/s_${Object.keys(D.SCENES).indexOf(q)}.webp)`); document.body.appendChild(d); document.body.classList.add('inscene');
    const L = [...(end && end.text ? [['', end.text.replace(/\\?"/g, '”')]] : []), ...S.l], st = this.inv && this.inv.sc && this.inv.sc[q]; let i = -1, tm = 0, full = 0;
    const close = () => { clearInterval(tm); this.g.sound._vo && this.g.sound.voStop(); d.remove(); document.body.classList.remove('inscene'); };
    const line = (who, t) => { clearInterval(tm); this.g.sound._vo && this.g.sound.voStop(); this.g.sound.vo(t, 'sahne'); full = 0; let n = 0; d.innerHTML = `<div class="sb"><div class="sw">${esc(who)}</div><div class="sl ${who ? '' : 'na'}"></div><div class="sn"><span>Devam</span><button class="sx">Geç</button></div></div>`; const T = d.querySelector('.sl'); tm = setInterval(() => { n += 2; T.textContent = t.slice(0, n); if (n >= t.length) { clearInterval(tm); full = 1; } }, 28); d.querySelector('.sx').onclick = e => { e.stopPropagation(); S.ch ? choose() : close(); }; d._fill = () => { clearInterval(tm); T.textContent = t; full = 1; }; };
    const choose = () => { clearInterval(tm); if (!S.ch) return close(); d.onclick = null; const nm = b => Object.entries(b).map(([a, v]) => (n => n.endsWith(' %') ? `+%${v} ${n.slice(0, -2)}` : `+${v} ${n}`)(SC_N[a] || a)).join(', ');
      if (st != null) { d.innerHTML = `<div class="sb"><div class="sl na">${esc(S.ch[st].r)}</div><div class="sn"><button class="sx">Kapat</button></div></div>`; d.querySelector('.sx').onclick = close; return; }
      d.innerHTML = `<div class="sb"><div class="sl na">${esc(S.q)}</div>${S.ch.map((c, j) => `<button class="sc" data-c="${j}">${esc(c.t)}<small>${D.OATH[c.o]} • ${nm(c.b)}</small></button>`).join('')}</div>`;
      d.querySelectorAll('.sc').forEach(b => b.onclick = () => { this.g.send({ t: 'scene', q, c: +b.dataset.c }); this.g.sound.play('ui'); const c = S.ch[+b.dataset.c]; line('', c.r); d.querySelector('.sx').textContent = 'Kapat'; d.querySelector('.sx').onclick = close; d.onclick = () => full ? close() : d._fill(); }); };
    const next = () => { if (i >= 0 && !full) return d._fill(); if (++i >= L.length) return S.ch ? choose() : close(); line(...L[i]); };
    d.onclick = next; next();
  }
  /** yer adı: ortada büyük, sessizce belirip söner */
  place(n, s, d) { let e = $('#place'); if (e) e.remove(); e = document.createElement('div'); e.id = 'place'; e.innerHTML = `<b>${esc(n)}</b><span>${esc(s)}</span><small>${esc(d)}</small>`; document.body.appendChild(e); setTimeout(() => e.remove(), 5200); }
  lore(k) { const seen = this.loreSeen(); if (seen[k] || !this.loreOf(k)) return; seen[k] = 1; try { localStorage.setItem('kul_lore_' + this.g.name, JSON.stringify(seen)); } catch { } (this.loreQ ||= []).push(k); if (!this._loreOn) this.loreNext(); }
  loreNext() { const G = this.g, sh = innerHeight < 520; // v25: telefonda masal kartı dövüşün ortasını kapatıyordu → yakında düşman varken bekler, kısa ekranda iki satırlık şerit olur
    if (this.loreQ?.[0]?.[0] !== 'b' && G.pos && [...G.ents.values()].some(e => e.k === 'm' && !e.dying && Math.hypot(e.x - G.pos.x, e.y - G.pos.y) < 9)) { $('#lorecard')?.remove(); if (this.loreQ?.length) { this._loreOn = 1; clearTimeout(this._loreT); this._loreT = setTimeout(() => this.loreNext(), 2500); } else this._loreOn = 0; return; }
    const k = (this.loreQ || []).shift(); let d = $('#lorecard'); if (!k) { this._loreOn = 0; if (d) d.remove(); return; } this._loreOn = 1; const L = this.loreOf(k);
    if (!d) { d = document.createElement('div'); d.id = 'lorecard'; d.style.cssText = 'position:fixed;left:50%;top:58px;transform:translateX(-50%);width:min(500px,88vw);z-index:60;background:linear-gradient(#24170dE8,#140c07E8);border:1px solid #8a6020;border-radius:8px;padding:10px 14px;color:#e8d8b8;font:13.5px/1.5 BMSimge,Alegreya,serif;box-shadow:0 6px 24px #000a;cursor:pointer;pointer-events:auto'; /* v20: üstte, küçük — dövüşü örtmez */ d.onclick = () => { clearTimeout(this._loreT); this.loreNext(); }; document.body.appendChild(d); }
    if (sh) { d.style.width = 'min(380px,42vw)'; d.style.top = '6px'; d.style.padding = '5px 10px'; }
    const boss = k[0] === 'b'; /* boss: dövüş başlıyor — yalnız ad, lakap, ipucu (hikâye Masal Kitabı'nda) */
    d.classList.toggle('side', !!(boss && sh)); if (boss && sh) { /* v28: telefonda boss kartı bossun kendisini ve can çubuğunu örtüyordu → yalnız ipucu, görev kutusunun altındaki boş alanda */ d.innerHTML = `<b>${esc(L.h)}</b><span>${esc(L.tip)}</span>`; const q = $('#qbox')?.getBoundingClientRect(); d.style.setProperty('--ty', Math.round(q && q.height ? q.bottom + 6 : 96) + 'px'); clearTimeout(this._loreT); this._loreT = setTimeout(() => this.loreNext(), 9000); return; }
    if (boss) { d.innerHTML = `<div style="font-size:calc(18px*var(--ys,1));color:#ffd27a">${esc(L.h)} <small style="color:#ff8060">— ${esc(L.sub)}</small></div><div style="margin-top:4px;color:#9fd0ff;font-size:calc(13px*var(--ys,1))">⚔ ${esc(L.tip)}</div><div style="color:#8a7a60;font-size:calc(11px*var(--ys,1))">📖 Hikâyesi Masal Kitabı'na eklendi (H)</div>`; clearTimeout(this._loreT); this._loreT = setTimeout(() => this.loreNext(), 7000); return; }
    this.g.sound.vo(L.s);
    d.innerHTML = `<div style="color:#c9a060;font-size:calc(12px*var(--ys,1));letter-spacing:2px">📖 BABA ANLATIR</div><div style="font-size:calc(21px*var(--ys,1));color:#ffd27a;margin:2px 0 ${L.sub ? 0 : 8}px">${esc(L.h)}</div>${L.sub ? `<div style="color:#ff8060;font-size:calc(13px*var(--ys,1));margin-bottom:8px">${esc(L.sub)}</div>` : ''}<div style="font-style:italic">${esc(L.s)}</div>${L.tip ? `<div style="margin-top:8px;color:#9fd0ff;font-size:calc(13px*var(--ys,1))">⚔ ${esc(L.tip)}</div>` : ''}<div style="text-align:right;color:#8a7a60;font-size:calc(11px*var(--ys,1));margin-top:6px">dokun: kapat</div>`;
    const strip = () => { d.style.width = 'min(380px,42vw)'; d.style.top = '6px'; d.style.padding = '5px 10px'; d.innerHTML = `<b style="color:#ffd27a;font-size:calc(13px*var(--ys,1))">📖 ${esc(L.h)}</b><div style="font:italic 11.5px/1.35 Alegreya,serif;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(L.s)}</div>`; }; clearInterval(this._loreI);
    if (sh) strip(); else this._loreI = setInterval(() => { if (!d.isConnected) return clearInterval(this._loreI); if ([...G.ents.values()].some(e => e.k === 'm' && !e.dying && Math.hypot(e.x - G.pos.x, e.y - G.pos.y) < 9)) { clearInterval(this._loreI); strip(); } }, 400); // v26: dövüş başlayınca kart şeride iner
    clearTimeout(this._loreT); this._loreT = setTimeout(() => this.loreNext(), sh ? 7000 : 9000 + L.s.length * 45); }
  /** v28: eski kahramana bir kez — yeni takım tek ekranda: simge, tuş, ne yapar */
  kit28Card() { const g = this.g, K = D.KIT28[g.cls]; if (!K || $('#k28card')) return; const d = document.createElement('div'); d.id = 'k28card'; const no = () => { g.send({ t: 'k28ok' }); this.inv.k28new = 0; d.remove(); };
    d.innerHTML = `<div class="k28b"><h2>${D.CLASSES[g.cls].name}: yeni beceri takımı</h2><p>Çubuğun yenilendi, bütün beceri puanların geri verildi. Eski dizilişin duruyor.</p><p><b>Kural:</b> bir beceri iz bırakır, öteki o izi kullanır. Yalnız kalan düşmanda ve bossta izler iki kat ağır işler.</p>${K.map((k, i) => { const s = D.SKILLS[k]; return `<div class="k28r"><img src="assets/skillicons/${k}.webp" alt=""><div><b>${esc(s.name)}</b> <small>${this.inv.lvl < s.unlock ? `${s.unlock}. seviyede` : `${i + 1}. yuva`}</small><span>${esc(s.desc)}</span></div></div>`; }).join('')}<div class="k28f"><button data-x="old">Eski dizilişim</button><button data-x="ok" class="ok">Yeni takımla oyna</button></div></div>`;
    d.onclick = e => { const x = e.target.dataset.x; if (!x) return; if (x === 'old') g.send({ t: 'old28' }); no(); }; document.body.append(d); }
  chat(from, text, ch) { const d = document.createElement('div'); if (ch && ch !== 'g') d.className = ch; d.innerHTML = `<b></b> `; d.querySelector('b').textContent = from + ':'; d.append(text); $('#chatlog').appendChild(d); while ($('#chatlog').children.length > 7) $('#chatlog').firstChild.remove(); setTimeout(() => d.style.opacity = .35, 15000); }
  partyHud(list, myId) {
    $('#party').innerHTML = list.filter(p => p.id !== myId).map(p => `<div class="pm ${p.leader ? 'lead' : ''}" data-pn="${esc(p.name)}"><b>${p.leader ? '👑' : ''}${esc(p.name)}</b> <small>Sv${p.lvl} ${D.CLASSES[p.cls].name} • ${esc(p.zone)}</small><div class="b"><i style="width:${p.hp / 10}%"></i></div></div>`).join('');
    $('#party').querySelectorAll('[data-pn]').forEach(el => el.onclick = () => this.open('party'));
  }
  boss(b) { const el = $('#boss'), q = c => el.querySelector(c); if (!b) { el.classList.add('hidden'); return; } el.classList.remove('hidden'); q('.bn').textContent = b.name; q('.bf').style.width = (b.hp / 10) + '%';
    if (!q('.bl')) { q('.bf').insertAdjacentHTML('beforebegin', '<div class="bl"></div>'); q('.bb').insertAdjacentHTML('beforeend', '<i style="left:66%"></i><i style="left:40%"></i>'); q('.bt').insertAdjacentHTML('afterend', '<div class="bo"></div>'); } // v27: gecikmeli can izi, evre çentikleri, durum yazısı
    q('.bl').style.width = (b.hp / 10) + '%'; el.classList.toggle('hand', !!b.hand); const br = b.stag >= 100; q('.bs').style.width = b.eat ? b.eat * 100 + '%' : Math.min(100, b.stag || 0) + '%'; el.classList.toggle('brk', br); el.classList.toggle('open', !!b.open && !br); el.classList.toggle('eat', !!b.eat);
    const t = b.eat ? 'Yemeğini böl!' : br ? 'Sendeledi' : b.open ? 'Savunmasız' : ''; if (q('.bo').textContent !== t) q('.bo').textContent = t; }
  /** v27 evre geçişi: çubuk sarsılır, evre adı görünür */
  /** defterden öğrenilen açık: hamle başlarken boss çubuğunun altında */
  tip(s) { let b = $('#btip'); if (!b) { b = document.createElement('div'); b.id = 'btip'; $('#hud').appendChild(b); } b.textContent = '📖 ' + s; b.className = ''; void b.offsetWidth; b.className = 'on'; }
  bossDown(n) { let b = $('#bdn'); if (!b) { b = document.createElement('div'); b.id = 'bdn'; $('#hud').appendChild(b); } b.innerHTML = `<b>${n}</b><i></i><small>DEVRİLDİ</small>`; b.className = ''; void b.offsetWidth; b.className = 'on'; this.g.sound.play('horn'); }
  bossPhase(n) { const el = $('#boss'); el.classList.remove('evre'); void el.offsetWidth; el.classList.add('evre'); /* 'ph' panel başlığının sınıfıydı: çubuğu kutuya çevirip canı gizliyordu */ this.phT = performance.now(); let b = $('#phb'); if (!b) { b = document.createElement('div'); b.id = 'phb'; $('#hud').appendChild(b); } b.innerHTML = `<small>${n}. perde</small>${['', '', 'Sofra Kalktı', 'Ocak Devrildi'][n] || ''}`; b.className = ''; void b.offsetWidth; b.className = 'on'; b.onanimationend = () => { b.className = ''; }; }
  // ---------- paneller ----------
  toggle(p, arg) { if (this.panel === p) this.close(); else this.open(p, arg); }
  popup(title, html) { this.popT = title; this.popH = html; this.open('pop'); }
  open(p, arg) {
    this.panel = p; this.parg = arg; this.sel = null; $('#panel').classList.remove('hidden'); this.g.sound.play('ui');
    if (p === 'vendor') this.g.send({ t: 'vendor' });
    if (p === 'admin') { this.admSel = null; this.admLog = null; this.g.send({ t: 'adm_list' }); }
    if (p === 'party') this.g.send({ t: 'plist' });
    if (p === 'ach') { this.achTab ||= 'ach'; this.g.send({ t: 'rank' }); }
    this.render();
  }
  close(silent) { if (this.panel === 'trade' && this.g.trade && !silent) { if (!confirm('Takas iptal edilsin mi?')) return; this.g.send({ t: 'tr_cancel' }); } this.panel = null; $('#panel').classList.add('hidden'); this.hideTip(); }
  setInv(d) { const old = this.inv; this.inv = d; if (d.k28new && this.g.zone?.type === 'town') this.kit28Card(); if (this.panel) this.render(); this.questHud(); $('#ptsdot').classList.toggle('hidden', !d.pts); if (old && d.lvl > old.lvl || D.barOf(d, this.g.cls).join() !== this._bar) { this.buildSkillbar(); if (this.g.buildMobile && D.barOf(d, this.g.cls).join() !== this.g._mbBar) this.g.buildMobile(); } }
  render() {
    const p = this.panel, inv = this.inv; if (!p || !inv) return;
    const T = { ach: '🏆 Başarım ve Sıralama', paragon: '✦ Paragon Tahtası', quest: '📜 ' + D.QUEST_GIVER + ' — Görevler', lore: '🎻 Ozan Kerem', inv: 'Çanta', char: 'Karakter', skills: 'Beceriler', settings: 'Ayarlar', vendor: 'Tüccar Mirela', smith: 'Demirci Hagan', gamble: 'Kumarbaz Zeyd', healer: 'Şifacı Elora', waypoint: 'Yol Taşı', look: '✏ Görünüm', trade: '🤝 Takas', party: '👥 Parti', chaos: '⚙ Kaos Makinesi — Goblin Zırgo', admin: '👑 Yönetici Paneli' };
    if (p === 'pop') T.pop = this.popT; if (p === 'side') T.side = '📜 ' + (D.SIDEQ[this.parg]?.wn || 'Yan görev');
    $('#ptitle').textContent = T[p] || ''; const B = $('#pbody');
    if (p === 'inv' || p === 'vendor' || p === 'smith' || p === 'chaos') B.innerHTML = this.htmlInv(p);
    else if (p === 'char') B.innerHTML = this.htmlChar();
    else if (p === 'paragon') B.innerHTML = this.htmlParagon();
    else if (p === 'skills') B.innerHTML = this.htmlSkills();
    else if (p === 'settings') B.innerHTML = this.htmlSettings();
    else if (p === 'gamble') B.innerHTML = this.htmlGamble();
    else if (p === 'healer') B.innerHTML = this.htmlHealer();
    else if (p === 'waypoint') B.innerHTML = this.htmlWaypoint();
    else if (p === 'side') B.innerHTML = this.htmlSide(); else if (p === 'bty') B.innerHTML = this.htmlBty();
    else if (p === 'pop') B.innerHTML = this.popH;
    else if (p === 'quest') B.innerHTML = this.htmlQuest();
    else if (p === 'lore') B.innerHTML = this.htmlLore();
    else if (p === 'admin') B.innerHTML = this.htmlAdmin();
    else if (p === 'party') B.innerHTML = this.htmlParty();
    else if (p === 'ach') B.innerHTML = this.htmlAch();
    else if (p === 'trade') B.innerHTML = this.htmlTrade();
    else if (p === 'look') { this.editLook ||= { ...D.LOOK_DEF, ...(this.inv.look || {}) }; const L = this.editLook, pu = portraitURL(this.g.cls, this.g.race, D.RACES[this.g.race], D.lookStr(this.inv.eq, L));
      B.innerHTML = `<div class="cols"><div style="flex:0 0 220px;text-align:center">${pu ? `<img src="${pu}" style="width:200px;border:1px solid #4a3020;border-radius:6px;background:#0a0604">` : '<p>Önizleme yükleniyor…</p>'}</div><div><div id="lkb">${this.lookEditorHTML(L)}</div><div class="acts" style="margin-top:12px"><button data-lk="save" class="big" style="font-size:calc(16px*var(--ys,1));padding:8px 20px">Kaydet</button><button data-lk="reset">Sıfırla</button></div></div></div>`;
      this.bindLook(B.querySelector('#lkb'), L, () => this.render());
      B.querySelectorAll('[data-lk]').forEach(el => el.onclick = () => { if (el.dataset.lk === 'save') { this.g.send({ t: 'setlook', look: L }); this.editLook = null; this.close(); } else { Object.assign(L, D.LOOK_DEF); this.render(); } });
      return; }
    this.bind(B);
  }
  htmlEq(sel) {
    const g = this.g, look = D.lookStr(this.inv.eq, this.inv.look), key = g.cls + g.race + look; if (this._dk !== key) { try { const u = portraitURL(g.cls, g.race, D.RACES[g.race], look); if (u) { this._du = u; this._dk = key; } } catch {} } // kahraman üstündekilerle ortada durur; görünüm değişmedikçe yeniden çizilmez
    const cell = s => { const it = this.inv.eq[s]; return `<div><div class="it ${it ? '' : 'empty'} ${sel === 'e' + s ? 'sel' : ''}" data-eq="${s}" style="${it ? 'border-color:' + (it.set ? D.SET_COLOR : rc(it.rarity)) : ''}">${it ? itemIcon(it) + (it.up ? `<span class="up">+${it.up}</span>` : '') + nok(it) : D.SLOT_NAME[s]}</div></div>`; };
    return `<div class="doll"><div>${['helm', 'chest', 'gloves', 'boots', 'wings'].map(cell).join('')}</div><div class="dolp">${this._du ? `<img src="${this._du}">` : ''}<b>${esc(g.name || '')}</b><small>${D.CLASSES[g.cls].name} • Sv ${this.inv.lvl}</small></div><div>${['weapon', 'amulet', 'ring1', 'ring2', 'pet'].map(cell).join('')}</div></div>`;
  }
  htmlGrid(items, prefix, sel) {
    let h = '<div class="grid">'; for (let i = 0; i < (prefix === 'i' ? D.BAG : Math.max(30, items.length)); i++) { const it = items[i]; h += it ? `<div class="it ${sel === prefix + i ? 'sel' : ''}" data-${prefix}="${i}" style="border-color:${it.set ? D.SET_COLOR : rc(it.rarity)};background:${it.rarity >= 3 ? 'radial-gradient(#3a1a05,#120a06)' : ''}">${itemIcon(it)}${it.up ? `<span class="up">+${it.up}</span>` : ''}${nok(it)}</div>` : (prefix === 'i' ? '<div class="it empty"></div>' : ''); } return h + '</div>';
  }
  htmlInv(mode) {
    const inv = this.inv, s = this.sel; let left = '', acts = '';
    if (mode === 'vendor') left = `<h3>Satılık</h3>${inv.vendor ? this.htmlGrid(inv.vendor, 'v', s) : '…'}<div class="acts"><button data-act="sellall" data-r="0">Sıradanları sat</button><button data-act="sellall" data-r="1">Sıradan+Büyülü sat</button><button data-act="sellall" data-r="2">Nadire kadar sat</button><button data-act="sellall" data-r="9" style="border-color:#a22">Tümünü sat (${inv.inv.filter(it => it.slot !== 'pet' && it.slot !== 'wings').reduce((a, it) => a + D.itemValue(it), 0).toLocaleString('tr-TR')} 💰)</button></div>`;
    else left = `<h3>Kuşanılan</h3>${this.htmlEq(s)}`;
    if (s) {
      const it = this.selItem();
      if (it) {
        if (s[0] === 'i') { acts += `<button data-act="equip">Kuşan</button>`; if (mode === 'vendor') acts += `<button data-act="sell">Sat (${D.itemValue(it)} 💰)</button>`; }
        if (s[0] === 'e') acts += `<button data-act="unequip">Çıkar</button>`;
        if (mode === 'smith' && s[0] === 'i') { const tr = this.trans ||= []; acts += tr.includes(+s.slice(1)) ? `<button data-act="trout">⚗ Kazandan çıkar</button>` : tr.length < 3 ? `<button data-act="trin">⚗ Kazana koy</button>` : ''; }
        const town = this.g.zone && this.g.zone.type === 'town';
        if (town && mode === 'inv' && s[0] === 'i') acts += `<button data-act="stash_put">🗄 Kasaya koy</button>`;
        if (s[0] === 'k') acts += `<button data-act="stash_take">🎒 Çantaya al</button>`;
        if (s[0] === 'v') acts += `<button data-act="buy" ${inv.gold < D.itemValue(it) * 4 ? 'disabled' : ''}>Satın al (${D.itemValue(it) * 4} 💰)</button>`;
        if (s[0] !== 'v' && s[0] !== 'k' && it.slot !== 'pet') { const r = D.upRule(it), jw = inv.jw || {};
          if (mode === 'smith' && it.aff && it.aff.length && it.rarity >= 1 && it.rarity <= 3 && it.slot !== 'wings') { // v18.4 zanaat
            const cr = D.craftCost(it, 'reroll'), cf = D.craftCost(it, 'refine'), cy = D.craftCost(it, 'yon'), canY = inv.gold >= cy.gold && ((inv.jw || {}).chaos || 0) >= 2, jw0 = inv.jw || {}, canR = inv.gold >= cr.gold && (jw0.chaos || 0) >= 1, canF = inv.gold >= cf.gold && (jw0.bless || 0) >= 2;
            acts += `<div class="smithbox"><b>Özellik dökümü</b><div class="dkb"><span><b>Rastgele</b> 1 Kaos, ${cr.gold.toLocaleString('tr-TR')} altın</span><span><b>Yönlü</b> 2 Kaos, ${cy.gold.toLocaleString('tr-TR')} altın</span><span><b>Güçlendir</b> 2 Kutsama, ${cf.gold.toLocaleString('tr-TR')} altın, %${D.CRAFT.refCh} şans (${it.ref || 0}/${D.CRAFT.refMax})</span></div><small>Eşyada yalnız ilk seçtiğin özellik yeniden dökülür.</small>` +
              it.aff.map((x, ai) => `<div class="dk ${it.rr === ai ? 'on' : ''}"><span>${D.AFFIXES[x.k] ? D.affixText(x, this.g.cls) : x.k}</span><button data-act="craft" data-op="reroll" data-a="${ai}" ${canR && D.craftOk(it, 'reroll', ai) ? '' : 'disabled'}>Rastgele</button>${Object.entries(D.YON).map(([f, F]) => `<button class="yon ${f}" data-act="craft" data-op="yon" data-f="${f}" data-a="${ai}" ${canY && D.craftOk(it, 'yon', ai) && D.dokHavuz(it, ai, f).length ? '' : 'disabled'}>${F.n}</button>`).join('')}<button data-act="craft" data-op="refine" data-a="${ai}" ${canF && D.craftOk(it, 'refine', ai) ? '' : 'disabled'}>Güçlendir</button></div>`).join('') + '</div>'; }
          const sr = mode === 'smith' && it.slot !== 'wings' ? D.smithRule(it) : null;
          if (sr) { const can = inv.gold >= sr.gold; acts += `<div class="smithbox"><b>🔨 Altınla geliştir → +${(it.up || 0) + 1}</b> <span style="color:${sr.ch >= 70 ? '#8f8' : sr.ch >= 45 ? '#fd6' : '#f86'}">Şans %${sr.ch}</span>${sr.bonus ? ` <small style="color:#8cf">(başarısızlık bonusu +%${sr.bonus})</small>` : ''}<br><small>${sr.drop ? `Başarısızlıkta +${sr.fail}'e düşer` : 'Başarısızlıkta seviye korunur, şans +%5 artar'}</small><br><button data-act="smithup" ${can ? '' : 'disabled'}>🔨 ${sr.gold.toLocaleString('tr-TR')} 💰</button>${sr.drop ? `<button data-act="smithup" data-prot="1" ${can && (jw.bless || 0) > 0 ? '' : 'disabled'} style="border-color:${D.JEWELS.bless.c}">🛡 Korumalı (+1 Kutsama)</button>` : ''}</div>`; }
          if (r && r.where === 'jewel') acts += `<button data-act="upgrade" ${(jw[r.j] || 0) < r.n ? 'disabled' : ''} style="border-color:${D.JEWELS[r.j].c}">💎 ${D.JEWELS[r.j].n} → +${(it.up || 0) + 1} (%${r.ch})</button>`;
          else if (r && mode === 'chaos') { const need = { chaos: r.n, ...r.extra }; const ok = Object.entries(need).every(([k, n]) => (jw[k] || 0) >= n) && inv.gold >= r.gold;
            acts += `<button data-act="chaosup" ${ok ? '' : 'disabled'} style="border-color:#ff7a3a">⚙ Kaos: +${(it.up || 0) + 1} (%${r.ch}) — ${Object.entries(need).map(([k, n]) => n + ' ' + D.JEWELS[k].n.split(' ')[0]).join(', ')}, ${r.gold.toLocaleString('tr-TR')} 💰</button><small style="color:#f88">Başarısız olursa +7'ye düşer</small>`; }
          else if (r) acts += `<small style="color:#ffb070">+10 ve üstü için kasabadaki Kaos Makinesi'ni (Goblin Zırgo) kullan.</small>`;
          if (!['amulet', 'ring'].includes(it.slot) && (it.opt || 0) < D.LIFE_MAX) acts += `<button data-act="life" ${(jw.life || 0) < 1 ? 'disabled' : ''} style="border-color:${D.JEWELS.life.c}">💗 Yaşam → Ek seçenek +${((it.opt || 0) + 1) * 4} (%50)</button>`;
          for (const [ck, C] of Object.entries(D.COMPS)) if ((inv.cp || {})[ck] > 0 && D.compOk(ck, it)) acts += `<button data-act="comp" data-c="${ck}" style="border-color:${C.c}">🧩 ${C.n} (${inv.cp[ck]}) → ${D.bonusText(C.b)}${it.comp ? ' (eskisinin yerine)' : ''}</button>`;
          if (mode === 'chaos' && s[0] === 'i') for (const t of [1, 2, 3]) { const rc2 = D.WING_RECIPE[t], okSrc = t === 1 ? (it.up || 0) >= 4 && ['weapon', 'helm', 'chest', 'gloves', 'boots'].includes(it.slot) : it.slot === 'wings' && it.tier === t - 1 && (t < 3 || (it.up || 0) >= 9);
            if (okSrc) acts += `<button data-act="wing" data-t="${t}" style="border-color:#ffd040">🪽 ${t}. seviye kanat yap (%${rc2.ch}+) — ${rc2.chaos} Kaos, ${rc2.bless} Kutsama, ${rc2.soul} Ruh${rc2.creation ? ', ' + rc2.creation + ' Yaratılış' : ''}${rc2.life ? ', ' + rc2.life + ' Yaşam' : ''}, ${rc2.gold.toLocaleString('tr-TR')} 💰</button>`; } }
        acts = `<div class="acts">${acts}</div><div class="tt">${this.itemHTML(it, s[0] !== 'e')}</div>`;
      }
    }
    if (mode === 'smith') { const tr = (this.trans ||= []).filter(i => inv.inv[i]); this.trans = tr; left = `<h3>⚗ Dönüştürme Kazanı (${tr.length}/3)</h3><small style="color:#998">Aynı nadirlikte 3 eşya → bir üst nadirlik. 3 efsanevi → yeni efsanevi (%20 eşsiz). Set ve mükemmel girmez.</small><div class="grid" style="min-height:58px">${tr.map(i => `<div class="it" style="border-color:${D.RARITY[inv.inv[i].rarity].color}">${inv.inv[i].name ? '' : ''}${D.itemTitle(inv.inv[i])}</div>`).join('')}</div>${tr.length === 3 ? '<button data-act="transmute">⚗ Dönüştür</button>' : ''}` + left; }
    if (!s && mode === 'smith') acts = '<p style="color:#998;margin:8px 0">Bir eşya seç. 🔨 Altınla +1~+9 (her başarısızlık sonraki şansı +%5 artırır; +7 ve üstünde 🛡 Kutsama ile düşüş önlenir). 💎 Mücevherle: Kutsama +1~+6 %100, Ruh +7~+9. Yaşam Mücevheri ek seçenek ekler. +10~+15 için Kaos Makinesi.</p>';
    else if (!s && mode === 'chaos') acts = '<p style="color:#998;margin:8px 0">Kaos Makinesi: +9 bir eşyayı +10~+15 yap ya da kanat birleştir.<br>1. kanat: +4 veya üstü silah/zırh • 2. kanat: 1. seviye kanat • 3. kanat: +9 2. seviye kanat. Başarısız birleşimde malzemeler yanar.</p>';
    const jw = inv.jw || {}, cp = inv.cp || {}, wallet = `<div class="jw">${Object.entries(D.JEWELS).map(([k, J]) => `<span title="${J.n}: ${J.d}" style="color:${J.c}">💎<b>${jw[k] || 0}</b> ${J.n.split(' ')[0]}</span>`).join('')}${Object.entries(D.COMPS).filter(([k]) => cp[k] > 0).map(([k, C]) => `<span title="${C.n}: ${D.bonusText(C.b)} — ${C.s.join('/')}" style="color:${C.c}">🧩<b>${cp[k]}</b> ${C.n.split(' ')[0]}</span>`).join('')}</div>`;
    if (mode === 'inv' && this.g.zone && this.g.zone.type === 'town') left += `<h3>🗄 Kasa (${(inv.stash || []).length}/${D.STASH})</h3><small style="color:#998">Profiline özel, kalıcı. Çift tık: çantaya al.</small>${this.htmlGrid(inv.stash || [], 'k', s)}`;
    if (mode === 'vendor') left += `<h3>Yoldaşlar</h3>${Object.entries(D.PETS).filter(([, P]) => P.price).map(([n, P]) => `<div class="zl"><div><b>${P.kind === 'angel' ? '😇' : '😈'} ${n}</b><br><small>${P.d}</small></div><button data-act="buypet" data-n="${n}" ${inv.gold < P.price ? 'disabled' : ''}>${P.price.toLocaleString('tr-TR')} 💰</button></div>`).join('')}`;
    const side = mode !== 'inv'; // pazar/demirci/kaos: işlem düğmeleri solda üstte (aşağı kaydırmadan)
    return `<div class="cols"><div>${side ? acts : ''}${left}</div><div><h3>Çanta (${inv.inv.length}/${D.BAG}) — ${inv.gold.toLocaleString('tr-TR')} 💰 <button data-act="sortinv" style="font-size:calc(12px*var(--ys,1));padding:2px 8px">⇅ Nadirliğe göre sırala</button></h3>${wallet}${this.htmlGrid(inv.inv, 'i', s)}${side ? '' : acts}</div></div>`;
  }
  htmlParagon() { // v18 Diablo 4 Paragon tahtası + glifler
    const inv = this.inv, pb = new Set(inv.pb || []), pts = inv.pbPts || 0, left = pts - pb.size, gl = inv.gl || {}, gs = inv.gs || {}, W = D.PB_W;
    const can = i => !pb.has(i) && left > 0 && (i === D.PB_START || pb.has(D.PB_START) && D.pbAdj(i).some(j => pb.has(j)));
    const L = D.PB_LEGB[this.g.cls], col = { n: '#5a4a38', m: '#3a6ab0', r: '#d0a020', g: '#b040ff', L: '#ff6020', s: '#40a040' };
    const tip = (N, i) => N.t === 'L' ? `Efsanevi: ${L.n} — ${D.bonusText(L.b)}` : N.t === 'g' ? `Glif yuvası ${D.PB_SOCK.indexOf(i) + 1}` + (gs[D.PB_SOCK.indexOf(i)] ? ': ' + D.GLYPHS[gs[D.PB_SOCK.indexOf(i)]].n : '') : N.t === 's' ? 'Başlangıç' : D.bonusText(N.b);
    let g = `<div class="pbg" style="display:grid;grid-template-columns:repeat(${W},1fr);gap:2px;max-width:min(92vw,460px);margin:6px auto">`;
    D.PBOARD.forEach((N, i) => { if (!N) { g += '<div></div>'; return; } const on = pb.has(i), c = col[N.t], ok = can(i);
      g += `<div data-pb="${i}" title="${esc(tip(N, i))}" style="aspect-ratio:1;border-radius:${N.t === 'g' || N.t === 'L' ? '50%' : '3px'};border:2px solid ${on ? c : ok ? '#ece4d6' : '#2a2018'};background:${on ? c : '#120c08'};opacity:${on || ok ? 1 : .55};cursor:${ok ? 'pointer' : 'default'};display:flex;align-items:center;justify-content:center;font-size:calc(10px*var(--ys,1));color:#fff">${N.t === 'L' ? '★' : N.t === 'g' ? (gs[D.PB_SOCK.indexOf(i)] ? '✦' : '◇') : N.t === 'r' ? '◆' : ''}</div>`; });
    g += '</div>';
    const glist = Object.entries(gl).map(([k, G]) => `<span style="display:inline-block;margin:2px 6px 2px 0;color:#d8b0ff">✦ ${D.GLYPHS[k].n} ${G.l} <small style="color:#998">(${G.x}/${D.glyphNeed(G.l)}, yarıçap ${D.glyphRad(G.l)})</small></span>`).join('') || '<small style="color:#998">50. seviyede ilk glif verilir; yenileri Kabus Mührü bosslarından düşer.</small>';
    const socks = D.PB_SOCK.map((si, k) => `<div class="set"><span>Yuva ${k + 1}${pb.has(si) ? '' : ' <small style="color:#887">(önce düğümü al)</small>'}</span><select data-gs="${k}" ${pb.has(si) ? '' : 'disabled'}><option value="">— boş —</option>${Object.keys(gl).map(gk => `<option value="${gk}" ${gs[k] === gk ? 'selected' : ''}>${D.GLYPHS[gk].n} ${gl[gk].l} (+${D.GLYPHS[gk].v} ${gk})</option>`).join('')}</select></div>`).join('');
    return `<div>Paragon puanı: <b style="color:#ffb040">${left}</b> / ${pts} <small style="color:#998">— 50. seviyeden sonra her seviye 1, 150 sonrası her seviye 1, her sıfırlama 5 puan. Alttaki yeşil başlangıçtan komşu düğümlere ilerle. ◆ nadir, mavi büyülü, ★ ${esc(L.n)} (${D.bonusText(L.b)}), ◇ glif yuvası: glif, yarıçapındaki alınmış düğüm başına güç verir.</small></div>${g}<h3>Glifler</h3>${glist}${socks}<button data-act="pbreset" style="margin-top:8px">Tahtayı sıfırla (${(10000 + inv.lvl * 1000).toLocaleString('tr-TR')} 💰, kasabada)</button>`;
  }
  htmlChar() {
    const inv = this.inv, st = inv.stats, g = this.g;
    const row = (n, v) => `<div>${n}<b>${v}</b></div>`;
    const pu = portraitURL(g.cls, g.race, D.RACES[g.race], D.lookStr(inv.eq, inv.look));
    return `<div class="cols"><div>${pu ? `<img src="${pu}" style="float:right;width:120px;margin-left:8px;border:1px solid #4a3020;border-radius:6px;background:#0a0604">` : ''}<h3>${esc(g.name)} — ${D.RACES[g.race].name} ${D.CLASSES[g.cls].name}</h3><div class="acts"><button data-act="look">✏ Görünümü Düzenle</button></div><div style="color:#ffcc66">Seviye ${inv.lvl}${inv.resets ? ' • Sıfırlama ' + inv.resets : ''}${inv.para ? ' • Paragon ' + inv.para : ''} • Güç ${st.power}</div>
    <div class="statbox"><div class="sth">İstatistik puanı: <b style="color:#ffcc33">${inv.spts || 0}</b></div>${Object.entries(D.STAT_NAME).map(([k, n]) => `<div class="strow"><span><b style="${k === D.CLASSES[this.g.cls]?.prim ? 'color:#ffcc33' : ''}">${n}</b> <small>${D.statDesc(this.g.cls, k)}</small></span><b class="stv">${(inv.st || {})[k] ?? '-'}</b><button data-act="stat" data-k="${k}" data-n="1" ${inv.spts ? '' : 'disabled'}>+1</button><button data-act="stat" data-k="${k}" data-n="10" ${inv.spts >= 10 ? '' : 'disabled'}>+10</button></div>`).join('')}
    <div class="acts"><button data-act="statreset">İstatistikleri sıfırla (${(2000 + inv.lvl * 400).toLocaleString('tr-TR')} 💰)</button>${inv.lvl >= D.MAX_LVL ? `<button data-act="reset" style="border-color:#ffd040">🔁 Sıfırlama (Reset) — ${(1000000 * (1 + (inv.resets || 0))).toLocaleString('tr-TR')} 💰</button>` : `<small style="color:#998">${D.MAX_LVL}. seviyede Sıfırlama açılır</small>`}</div></div><br>${this.htmlEq(this.sel)}<div class="acts" id="ca"></div><div id="cinfo"></div></div>
    <div class="stats">${row('Can', st.maxHp)}${st.absorb ? row('Hasar Emme', '%' + st.absorb) : ''}${st.excRate ? row('Mükemmel Vuruş', '%' + st.excRate) : ''}${st.dodge ? row('Savunma Başarısı', '%' + st.dodge) : ''}${row('Hasar', st.dmg[0] + '–' + st.dmg[1])}${row('Hasar Bonusu', '%' + Math.round(st.dmgPct))}${row('Kritik Şansı', '%' + st.crit.toFixed(1))}${row('Kritik Hasarı', '%' + Math.round(st.critDmg))}${row('Saldırı Hızı', st.atkSpd.toFixed(2))}${row('Zırh', st.armor)}${row('Hareket', st.moveSpeed.toFixed(1))}${row('Kaynak Yenilenme', st.resRegen.toFixed(1))}${row('Can Yenilenme', st.hpRegen.toFixed(1))}${row('Vuruşta Can', Math.round(st.lifeOnHit))}${row('Can Çalma', '%' + st.lifeSteal.toFixed(1))}${row('Bekleme Azaltma', '%' + Math.round(st.cdr))}${row('Elit Hasarı', '%' + Math.round(st.eliteDmg))}${row('Altın Bulma', '%' + Math.round(st.goldFind))}${row('Büyülü Bulma', '%' + Math.round(st.magicFind))}${row('Tüm Beceriler', '+' + st.allSkills)}
    ${D.barOf(this.inv, this.g.cls).map(k => D.SKILLS[k] ? this.uyumYaz(k) : '').join('')}
    ${Object.keys(st.legs).map(k => `<div style="color:#ff9a3a;font-style:italic">✦ ${D.LEGENDS[k].n}: ${D.LEGENDS[k].d}</div>`).join('')}
    <br><h3>💠 Efsanevi Mücevherler — ${(inv.lgs || []).length}/${D.LG_SLOTS} takılı</h3><small style="color:#998">Bosslardan, Diyar bekçilerinden ve altın canavarlardan düşer. Aynı mücevherin kopyaları kademeyi yükseltir (★1-★5: 1/3/5/8/12 kopya).</small>
    <div class="dev">${Object.entries(D.LGEMS).filter(([k]) => (inv.lg || {})[k] > 0).map(([k, G]) => { const n = inv.lg[k], r = D.lgRank(n), on = (inv.lgs || []).includes(k);
      return `<div class="zl"><div><b style="color:${G.c}">${on ? '◆' : '◇'} ${G.n} ${'★'.repeat(r)}</b> <small>(${n}${r < 5 ? '/' + D.LG_RANK[r + 1] : ''})</small><br><small>${G.d(r)}</small></div><button data-act="lgsock" data-k="${k}">${on ? 'Çıkar' : 'Tak'}</button></div>`; }).join('') || '<small style="color:#776">Henüz mücevherin yok.</small>'}</div>
    <br><button data-act="paragon" style="border-color:#ffb040">✦ Paragon Tahtası (${(inv.pbPts || 0) - (inv.pb || []).length} puan) — G</button>
    <br><h3>✶ Adanmışlık — ${D.devSpent(inv.dev)}/${inv.devPts || 0} puan</h3><small style="color:#998">Puan: her 5 seviye, her 3 boss zaferi, her sıfırlama 2. Üst takımyıldızlar için önce belirtilen kadar puan harca. Kasabada sıfırla.</small>
    <div class="dev">${Object.entries(D.DEVOTION).map(([k, C]) => { const on = (inv.dev || {})[k], sp = D.devSpent(inv.dev), ok = !on && sp >= C.need && sp + C.cost <= (inv.devPts || 0);
      return `<div class="zl"><div><b style="color:${on ? '#ffd040' : ok ? '#ece4d6' : '#776'}">${on ? '★' : '☆'} ${C.n}</b> <small>(${C.cost} puan${C.need ? ', şart ' + C.need : ''})</small><br><small>${D.bonusText(C.b)}</small>${C.p ? `<br><small style="color:#c9a0ff">✶ ${C.p}</small>` : ''}</div>${on ? '' : `<button data-act="devote" data-k="${k}" ${ok ? '' : 'disabled'}>Adan</button>`}</div>`; }).join('')}
    ${D.devSpent(inv.dev) ? `<button data-act="devreset">Adanmışlığı sıfırla (${(5000 + inv.lvl * 500).toLocaleString('tr-TR')} 💰, kasabada)</button>` : ''}</div>
    <br><div style="color:#998">Kabus seviyeleri: ${Object.entries(inv.tiers).map(([z, t]) => D.ZONES[z].name + ' ' + (t + 1)).join(', ') || 'henüz yok'}</div></div></div>`;
  }
  htmlSkills() {
    const inv = this.inv, C = D.CLASSES[this.g.cls], bar = D.barOf(inv, this.g.cls), keys = ['SOL', '1', '2', '3', '4', '5', '6', '7'];
    const mods = inv.mods || {}, modsHTML = (k, r) => { const ms = D.skillMods(k); if (!ms.length || D.SKILLS[k].type === 'passive') return ''; if (r < D.MOD_RANK) return `<div class="mods off"><small>◆ ${D.MOD_RANK}. sırada güçlendirme seçimi açılır</small></div>`;
      return `<div class="mods">${ms.map((o, i) => `<button data-act="skmod" data-k="${k}" data-i="${i}" class="${mods[k] === i ? 'on' : ''}" title="${o.d}">◆ ${o.n}<small>${o.d}</small></button>`).join('')}</div>`; };
    const card = k => { const sk = D.SKILLS[k], r = inv.skills[k] || 0, lockLvl = inv.lvl < sk.unlock && !inv.resets, can = inv.pts > 0 && !lockLvl && r < (sk.key ? 1 : D.SKILL_MAX) && !(sk.key && C.tree.some(q => q !== k && D.SKILLS[q].key && inv.skills[q] > 0)), pas = sk.type === 'passive', on = bar.indexOf(k);
      const info = pas ? Object.entries(sk.pas).map(([a, v]) => `${({ crit: 'Kritik %', critDmg: 'Kritik hasarı %', armorPct: 'Zırh %', hpPct: 'Can %', lifeSteal: 'Can çalma %', dmgPct: 'Hasar %', msPct: 'Hız %', asPct: 'Saldırı hızı %', resRegen: 'Kaynak yenilenme', cdr: 'Bekleme azaltma %', eliteDmg: 'Elit hasarı %', hpRegen: 'Can yenilenme' })[a] || a} +${+(v * Math.max(1, r)).toFixed(1)}`).join(' • ') : [sk.dmg ? `Hasar %${Math.round(sk.dmg * 100 * D.skillRankBonus(Math.max(1, r) + inv.stats.allSkills))}` : '', sk.cost ? `Bedel ${sk.cost}` : '', sk.gen ? `+${sk.gen} ${C.res}` : '', sk.cd ? `Bekleme ${sk.cd}sn` : ''].filter(Boolean).join(' • ');
      const assign = !pas && r ? `<div class="bind">${keys.map((kk, si) => (si === 0) === !!(sk.basic && !sk.cd && !sk.cost) ? `<button data-act="bar" data-k="${k}" data-s="${si}" class="${on === si ? 'on' : ''}">${kk}</button>` : '').join('')}</div>` : '';
      return `<div class="skc ${r ? '' : 'off'} ${on >= 0 ? 'eq' : ''}"><div class="ic">${D.skIcon(k)}</div><div class="d"><b>${sk.name}</b> <small>${r}/${D.SKILLS[k].key ? 1 : D.SKILL_MAX}${lockLvl ? ` • ${sk.unlock}. sv` : ''}</small><br><small>${D.T27[sk.type] ? `<b class="t27">${D.T27[sk.type]}</b> ` : ''}${sk.desc}</small><br><small style="color:#c9a">${info}</small>${assign}${modsHTML(k, r)}</div><span class="pm"><button data-act="skillup" data-k="${k}" ${can ? '' : 'disabled'}>+</button><button data-act="skilldown" data-k="${k}" title="Puanı geri al" ${r > (D.CLASSES[this.g.cls].skills.slice(0, 2).includes(k) ? 1 : 0) ? '' : 'disabled'}>−</button></span></div>`; };
    // v25: gerçek beceri ağacı — kademe sıraları, aynı kökten beceriler arasında bağ çizgileri, ustalık halkası; ayrıntı yandaki panelde
    const pos = {}, rows = D.SKILL_TIERS.map((t, ti) => C.tree.filter(k => D.TIER_OF[k] === ti)), H = 78; let y = 0; const ys = rows.map(r => { const n = Math.max(1, Math.ceil(r.length / 6)), y0 = y; r.forEach((k, i) => { const li = i / 6 | 0, c = Math.min(6, r.length - li * 6); pos[k] = [((i % 6) + .5) / c * 100, y0 + 24 + li * H + H / 2 - 6]; }); y += 24 + n * H; return y0; });
    const sel = this.skSel && pos[this.skSel] ? this.skSel : (this.skSel = C.tree.find(k => inv.skills[k]) || C.tree[0]), mst = inv.mst || {}, seen = new Set(), lines = C.tree.flatMap(k => D.linksOf(k, C.tree, D.SKILLS).map(q => { const id = [k, q].sort().join(); if (seen.has(id)) return ''; seen.add(id); const a = pos[k], b = pos[q], act = inv.skills[k] && inv.skills[q], hi = k === sel || q === sel; return `<path d="M${a[0]} ${a[1]} C${a[0]} ${(a[1] + b[1]) / 2} ${b[0]} ${(a[1] + b[1]) / 2} ${b[0]} ${b[1]}" class="${act ? 'act' : ''} ${hi ? 'hi' : ''}" vector-effect="non-scaling-stroke"/>`; })).join('');
    const nodes = C.tree.map(k => { const sk = D.SKILLS[k], r = inv.skills[k] || 0, lk = inv.lvl < sk.unlock && !inv.resets, n = mst[k] || 0, ml = D.mastLv(n), a = D.MASTERY[ml], b = D.MASTERY[ml + 1] || a + 1, f = ml >= 5 ? 1 : (n - a) / (b - a); return `<button class="nd ${r ? 'on' : ''} ${lk ? 'lk' : ''} ${sk.type === 'passive' ? 'ps' : ''} ${sk.key ? 'ky' : ''} ${k === sel ? 'sel' : ''} m${ml}" data-act="sknode" data-k="${k}" style="left:${pos[k][0]}%;top:${pos[k][1]}px;--m:${Math.round(f * 360)}deg">${D.skIcon(k)}<i>${r}</i></button>`; }).join('');
    const heads = D.SKILL_TIERS.map((t, i) => rows[i].length ? `<div class="th ${inv.lvl < t.lv && !inv.resets ? 'lock' : ''}" style="top:${ys[i]}px">${t.n}<small>${inv.lvl < t.lv && !inv.resets ? `${t.lv}. seviyede açılır` : ''}</small></div>` : '').join('');
    const lnk = D.linksOf(sel, C.tree, D.SKILLS), n = mst[sel] || 0, ml = D.mastLv(n), sks = D.SKILLS[sel];
    // v27: dönüşümler + mühür — beceri nasıl oynanacak?
    const FL = D.FORMS[sel], rk = inv.skills[sel] || 0, cf = inv.forms?.[sel] ?? -1, role = r => `<em class="rl ${({ 'Sürü': 'a', 'Bölge': 'a', 'Tek hedef': 'b', 'Saldırı': 'b', 'Yakın dövüş': 'b', 'Kontrol': 'c', 'Kaçış': 'd', 'Savunma': 'd', 'Güçlenme': 'e' })[r] || ''}">${r}</em>`;
    const yl = !!(FL && FL[0].set?.ustaYol), kilit = i => yl && i === 0 && !inv.yol?.[sel], fbtn = (i, n, d, r) => `<button data-act="skform" data-k="${sel}" data-i="${i}" class="${cf === i ? 'on' : ''}" ${rk < D.FORM_RANK || kilit(i) ? 'disabled' : ''}><b>${n}</b>${r ? role(r) : ''}${FL[i]?.o ? `<em class="oy">${FL[i].o}</em>` : ''}<small>${d}${kilit(i) ? `<br>Açmak için yen: ${D.ustaBoss(D.KIT28, this.g.cls, sel).map(b => D.MONSTERS[b].name).join(' ya da ')}` : yl && i === 0 ? '<br>Usta eşyası takılıyken %25 daha güçlü.' : ''}</small></button>`;
    const oynayis = FL => { const K = D.KIT28[this.g.cls].filter(k => D.FORMS[k]?.[1]?.o && (inv.skills[k] || 0) >= D.FORM_RANK); if (!FL[1]?.o || K.length < 2) return ''; return `<div class="oyk">${[1, 2].map(i => `<button data-act="oynayis" data-i="${i}" class="${K.every(k => inv.forms?.[k] === i) ? 'on' : ''}"><b>${FL[i].o}</b><small>${K.length} becerinin hepsini bu oynayışa geçir</small></button>`).join('')}</div>`; }; // V31 adlı oynayış
    const forms = FL ? `<div class="fm"><h4>${yl ? 'Yollar' : 'Dönüşüm'} <small>${rk < D.FORM_RANK ? `${D.FORM_RANK}. sırada açılır` : 'becerinin oynanışını seç'}</small></h4>${fbtn(-1, 'Asıl hâli', D.SKILLS[sel].act ? D.SKILLS[sel].desc : sks.desc, D.ROLE27[sel])}${FL.map((f, i) => fbtn(i, f.n, f.d, f.r)).join('')}${oynayis(FL)}</div>` : '';
    const SL = D.SEALS[sel], seal = SL ? `<div class="fm sl"><h4>Mühür Yuvası <small>${inv.lvl < D.SEAL_LV ? `${D.SEAL_LV}. seviyede açılır` : inv.seal && inv.seal !== sel ? `şu an: ${D.SKILLS[inv.seal].name}` : 'çubukta yer kaplamadan kendiliğinden çalışır'}</small></h4><button data-act="seal" data-k="${sel}" class="${inv.seal === sel ? 'on' : ''}" ${rk && inv.lvl >= D.SEAL_LV ? '' : 'disabled'}><b>${inv.seal === sel ? 'Yuvada' : 'Yuvaya yerleştir'}</b><small>${SL.d}</small></button></div>` : '';
    const ug = D.LEGENDS['u_' + sel], uk = 'u_' + sel, uw = ug && (inv.stats.legs[uk] ? 'Takılı' : [...inv.inv || [], ...inv.stash || []].some(q => q && q.leg === uk) ? 'Çantanda' : ''), usta = ug ? `<div class="fm ug ${uw === 'Takılı' ? 'on' : ''}"><h4>Usta eşyası <small>${uw || 'henüz bulmadın'}</small></h4><b>${ug.n}</b><p>${ug.d}</p>${uw ? '' : `<small>En çok ${D.ustaBoss(D.KIT28, ug.cls, sel).map(b => D.MONSTERS[b].name).join(' ve ')} taşır.</small>`}</div>` : '';
    const det = `<div class="skd">${card(sel)}${sks.type === 'passive' ? '' : this.uyumYaz(sel)}${forms}${usta}${seal}${sks.type === 'passive' ? '' : `<div class="ms"><b>Ustalık: ${D.MASTERY_N[ml]}</b> <small>${ml < 5 ? `${n} / ${D.MASTERY[ml + 1]} öldürme` : `${n} öldürme`}</small><div class="mb"><i style="width:${ml < 5 ? Math.round((n - D.MASTERY[ml]) / (D.MASTERY[ml + 1] - D.MASTERY[ml]) * 100) : 100}%"></i></div>${D.MASTERY_D.map((d, i) => i ? `<div class="${i <= ml ? 'ok' : ''}">${D.MASTERY_N[i]}: ${d}</div>` : '').join('')}</div>${lnk.length ? `<div class="ms"><b>Kök bağları</b> <small>bağlı becerinin her sırası +%${D.LINK_PCT} hasar • şu an +%${Math.round((D.linkMul(sel, C.tree, D.SKILLS, inv.skills) - 1) * 100)}</small><div class="lk">${lnk.map(q => `<button data-act="sknode" data-k="${q}">${D.skIcon(q)}<span>${D.SKILLS[q].name} <small>${inv.skills[q] || 0}</small></span></button>`).join('')}</div></div>` : ''}`}<div class="ms"><small><b>Akış:</b> farklı becerileri art arda kullan; her biri +%${D.FLOW.pct} hasar, beşincide sonraki beceri bedelsiz ve yankılı çıkar. <b>Kusursuz kaçış:</b> uyarı alanından son yarım saniyede atıl; 3 sn +%${D.PERFECT.dmg} hasar.</small></div></div>`;
    if (this.skTab === 'fate') return this.skTabs() + this.htmlFate(); if (this.skTab === 'diz') return this.skTabs() + this.htmlDiz();
    return `${this.skTabs()}<div class="skh">Beceri puanı: <b>${inv.pts}</b><button data-act="respec">Puanları sıfırla</button>${inv.old28 ? `<button data-act="old28">↔ ${D.barOf(inv, this.g.cls).includes(D.KIT28[this.g.cls][0]) ? 'Eski dizilişim' : 'Yeni takım'}</button>` : ''}</div><div class="skw"><div class="skt" style="height:${y}px;--art:url(assets/art/c_${this.g.cls}.webp)"><svg viewBox="0 0 100 ${y}" preserveAspectRatio="none">${lines}</svg>${heads}${nodes}</div>${det}</div>`;
  }
  skTabs() { const o = D.fateOpen(this.inv) >= 0; return `<div class="ftabs"><button data-act="sktab" data-k="tree" class="${this.skTab === 'fate' || this.skTab === 'diz' ? '' : 'on'}">Beceri Ağacı</button><button data-act="sktab" data-k="fate" class="${this.skTab === 'fate' ? 'on' : ''} ${o ? 'new' : ''}">Kader Yolu</button><button data-act="sktab" data-k="diz" class="${this.skTab === 'diz' ? 'on' : ''}">Dizilimler</button></div>`; }
  /** v29 kayıtlı dizilimler: beceri + dönüşüm + Kader + Paragon + kuşanılan eşya, tek dokunuşla */
  htmlDiz() {
    const inv = this.inv, L = inv.diz || [], town = this.g.zone?.type === 'town' || this.g.zone?.safe, bar = D.barOf(inv, this.g.cls).filter(Boolean).slice(0, 6);
    return `<div class="dzl">${L.map((S, i) => { const on = S && S.b.join() === bar.join(); return `<section class="${on ? 'on' : ''} ${S ? '' : 'bos'}"><h4>Dizilim ${i + 1}${on ? '<small>üstünde</small>' : ''}</h4>${S ? `<div class="dzi">${S.b.map(k => `<span title="${D.SKILLS[k]?.name || ''}">${D.skIcon(k)}</span>`).join('')}</div><p>${S.b.slice(1, 4).map(k => D.SKILLS[k]?.name).filter(Boolean).join(', ')}</p><small>${S.n} eşya, ${S.f} Kader seçimi${S.pb ? `, ${S.pb} Paragon düğümü` : ''}</small><div class="dzb"><button class="ana" data-act="diz" data-w="yukle" data-i="${i}" ${town ? '' : 'disabled'}>Giy</button><button data-act="diz" data-w="kaydet" data-i="${i}">Üzerine kaydet</button><button data-act="diz" data-w="sil" data-i="${i}">Sil</button></div>` : `<p>Boş yuva</p><div class="dzb"><button class="ana" data-act="diz" data-w="kaydet" data-i="${i}">Şimdiki hâlini kaydet</button></div>`}</section>`; }).join('')}</div><p class="fnote">${town ? 'Giyince becerilerin, çubuğun, Kader seçimlerin, Paragon tahtan ve eşyaların birlikte değişir. Eşyalar çantandan ya da deponda durduğu yerden alınır.' : 'Dizilim yalnız kasabada giyilir. Kaydetmek her yerde serbest.'}</p>`;
  }
  /** Kader Yolu: dönüm seviyelerinde üç yoldan biri. Seçilen parlak, sıradaki açık, ilerisi karanlıkta ama okunur (hedef). */
  htmlFate() {
    const inv = this.inv, F = inv.fate || {}, town = this.g.zone?.type === 'town' || this.g.zone?.safe;
    return `<div class="fway">${D.FATE.map((T, i) => { const open = inv.lvl >= T.lv, c = F[i];
      return `<section class="${open ? '' : 'far'} ${open && !(c >= 0) ? 'now' : ''}"><header><b>${T.n}</b><small>${T.lv}. seviye</small><p>${T.t}</p></header><div class="fcs">${T.o.map((o, j) => `<button data-act="fate" data-i="${i}" data-c="${j}" class="fc ${c === j ? 'on' : c >= 0 ? 'no' : ''}" ${!open || c === j || (c >= 0 && !town) ? 'disabled' : ''}>${D.skIcon(o[3])}<b>${o[1]}</b><span>${o[2]}</span></button>`).join('')}</div></section>`; }).join('')}</div><p class="fnote">${town ? 'Kasabada seçimini istediğin zaman ücretsiz değiştirebilirsin.' : 'Seçimini değiştirmek için kasabaya dön.'}</p>`;
  }
  /** sıradaki büyük ödül: XP çubuğunun üstünde hep görünür */
  nextGoal(lvl) { const f = D.FATE.find(T => T.lv > lvl), k = D.CLASSES[this.g.cls].tree.filter(q => D.SKILLS[q].unlock > lvl).sort((a, b) => D.SKILLS[a].unlock - D.SKILLS[b].unlock)[0], u = k && D.SKILLS[k].unlock;
    return k && (!f || u < f.lv) ? [u, D.SKILLS[k].key ? 'Anahtar Pasif seçimi' : D.SKILLS[k].name] : f ? [f.lv, 'Kader: ' + f.n] : null; }
  /** seviye atlama anı: yeni seviye, açılan beceriler, bekleyen kader seçimi */
  levelUp(m) {
    let b = $('#lvup'); if (!b) { b = document.createElement('div'); b.id = 'lvup'; $('#hud').appendChild(b); }
    const T = D.CLASSES[this.g.cls].tree.filter(k => D.SKILLS[k].unlock > m.from && D.SKILLS[k].unlock <= m.lvl), F = D.FATE.find(f => f.lv > m.from && f.lv <= m.lvl), g = this.nextGoal(m.lvl);
    b.innerHTML = `<i>SEVİYE</i><b>${m.lvl}</b><span>+${(m.lvl - m.from) * D.STAT_PER_LVL} istatistik, +${m.lvl - m.from} beceri puanı</span>${T.length ? `<div class="nw">${T.slice(0, 6).map(k => D.skIcon(k)).join('')}<em>${T.length > 2 ? `${T.length} yeni beceri açıldı` : 'Yeni beceri: ' + T.map(k => D.SKILLS[k].name).join(', ')}</em></div>` : ''}${F ? `<div class="ft">Kader seçimi: ${F.n}</div>` : g ? `<small>${g[0]}. seviyede ${g[1]}</small>` : ''}`;
    b.className = ''; void b.offsetWidth; b.className = 'on' + (F ? ' big' : ''); clearTimeout(this._lt); this._lt = setTimeout(() => b.className = '', F ? 5200 : 3000);
  }
  htmlSettings() {
    const s = this.g.settings, Q = ['Düşük', 'Optimum', 'Yüksek', 'Ultra'];
    const seg = (k, opts) => `<span class="seg">${opts.map((o, i) => `<button data-set="${k}" data-val="${i}" class="${s[k] === i ? 'on' : ''}">${o}</button>`).join('')}</span>`;
    const rng = (k, n) => `<div class="set"><span>${n}</span><input type="range" min="0" max="1" step=".05" value="${s[k]}" data-rng="${k}"></div>`;
    return `<div class="set"><span>Ganimet filtresi <small style="color:#887">(altındakilerin etiketi gizlenir)</small></span>${seg('lf', ['Hepsi', 'Büyülü+', 'Nadir+', 'Efsanevi+'])}</div><div class="set"><span>Otomatik toplama <small style="color:#887">(filtreyi geçenler)</small></span>${seg('ap', ['Kapalı', 'Açık'])}</div><div class="set"><span>Kare sınırı <small style="color:#887">(120 Hz ekranlarda 60 = serin, pil dostu)</small></span>${seg('cap', ['Sınırsız', '60 FPS'])}</div><div class="set"><span>Titreşim <small style="color:#887">(telefon)</small></span>${seg('vib', ['Kapalı', 'Açık'])}</div><div class="set"><span>Grafik kalitesi <small style="color:#887">(Düşük: basit modeller, en hızlı)</small></span>${seg('q', Q)}</div><div class="set"><span>FPS göstergesi</span>${seg('fps', ['Kapalı', 'Açık'])}</div><div class="set"><span>Oto Sat <small style="color:#887">(yerden alınca altına çevir; Mükemmel ve kanat hariç)</small></span><span class="seg">${['Kapalı', 'Sıradan', '+Büyülü', '+Nadir'].map((o, i) => `<button data-autosell="${i - 1}" class="${(this.inv?.autoSell ?? -1) === i - 1 ? 'on' : ''}">${o}</button>`).join('')}</span></div><div class="set"><span>Hasar sayıları</span>${seg('nums', ['Kapalı', 'Açık'])}</div><div class="set"><span>Ekran sarsıntısı</span>${seg('shake', ['Kapalı', 'Açık'])}</div><div class="set"><span>Başkalarının efektleri <small style="color:#887">(boss uyarısında hep kısılır)</small></span>${seg('ey', ['Az', 'Orta', 'Tam'])}</div>
    <div class="set"><span>Yazı boyu</span>${seg('ys', ['Normal', 'Büyük', 'Çok büyük'])}</div><div class="set"><span>Renk körü yardımı <small style="color:#887">(tehlike işareti beyaz kenarlı ve çizgili, eşyada nadirlik noktaları)</small></span>${seg('rk', ['Kapalı', 'Açık'])}</div><div class="set"><span>Miğfer <small style="color:#887">(gizlense de özellikleri çalışır)</small></span>${seg('mg', ['Yüzü kapatan gizli', 'Hep göster', 'Hep gizle'])}</div>
    ${rng('master', 'Ana ses')}${rng('music', 'Müzik')}${rng('sfx', 'Efektler')}${rng('vo', 'Konuşma')}${rng('zoom', 'Kamera uzaklığı')}
    <p style="color:#998;font-size:calc(12px*var(--ys,1));margin-top:12px">Kısayollar: Sol tık hareket/saldırı • 1-4 beceri • Boşluk yerinde saldırı • Q iksir • T kasaba • E etkileşim • I çanta • C karakter • K beceri • Enter sohbet • WASD hareket<br>Gerçek ses paketi: sunucu klasöründeki <b>sounds</b> içine dosya koyun (README'ye bakın).</p>
    ${this.g.isAdmin ? '' : `<h3 style="margin-top:14px">👤 Hesap</h3><div class="set"><span>Kullanıcı adı: <b>${esc(this.g.name || '')}</b> • Şifre: <b id="pwshow" data-pw="${esc(this.g.pw || '')}">••••••</b> <button data-acc="show">👁 Göster</button></span></div>
    <div class="acts"><input id="accname" placeholder="Yeni ad (boş = aynı)" maxlength="16" style="width:150px"><input id="accpass" type="password" placeholder="Yeni şifre (boş = aynı)" style="width:150px"><input id="accold" type="password" placeholder="Mevcut şifre" style="width:130px"><button data-acc="save">Kaydet</button></div>${this.acctErr ? `<div style="color:#f66;font-size:calc(13px*var(--ys,1))">${esc(this.acctErr)}</div>` : ''}`}
    <p style="margin:10px 0;font-size:calc(14px*var(--ys,1))">Bağlanmak için tarayıcıya yazın:</p>${(this.g.srvIps && this.g.srvIps.length ? this.g.srvIps : [{ url: location.origin, kind: 'bu adres' }]).map(a => `<div style="margin:3px 0"><b style="color:#ffd060;font-size:calc(16px*var(--ys,1));user-select:text;-webkit-user-select:text">${esc(a.url)}</b> <small style="color:#998">${esc(a.kind)}</small></div>`).join('')}
    <details style="margin:8px 0"><summary style="color:#e0b060;cursor:pointer">📶 Mobil veri açıkken / farklı yerlerden oynamak</summary><div style="font-size:calc(13px*var(--ys,1));line-height:1.5;color:#cbb">
      <b>Aynı ortamdaysanız (en kolay):</b> sunucu telefonda <i>Ayarlar → Kişisel erişim noktası (hotspot)</i>'u açın. Diğer cihazlar bu Wi-Fi'ye bağlanır ve yukarıdaki "Telefon hotspot" adresini yazar. Mobil veri açık kalabilir; oyun trafiği internete çıkmaz, kota harcamaz.<br>
      <b>Farklı yerlerdeyseniz:</b> sunucu telefona ve oyuncuların cihazlarına ücretsiz <b>Tailscale</b> uygulamasını kurun, hepsi aynı hesapla (ör. aile Google hesabı) giriş yapsın. Sonra "Tailscale (uzaktan)" adresini (100.x.x.x) yazın. Sunucu internete açılmaz, yalnız sizin cihazlarınız görür.<br>
      Hesap güvenliği: her kahraman ilk girdiği cihaza bağlıdır; başka cihaz giremez.</div></details>
    <details style="margin:8px 0"><summary style="color:#e0b060;cursor:pointer">🍎 iPhone / iPad ile oynamak</summary><div style="font-size:calc(13px*var(--ys,1));line-height:1.5;color:#cbb">
      1) iPhone'da <b>Safari</b>'yi açın, yukarıdaki adresi yazın (ör. http://192.168.x.x:7777).<br>
      2) Alttaki <b>Paylaş</b> (kare + ok) düğmesine dokunup <b>Ana Ekrana Ekle</b>'yi seçin. Oyun artık tam ekran bir uygulama gibi açılır.<br>
      3) Uzaktan oynamak için App Store'dan <b>Tailscale</b>'i kurun, aynı hesapla girin, 100.x.x.x adresini yazın.<br>
      Ses gelmezse ekrana bir kez dokunun. Eski iPhone'larda Ayarlar → Grafik kalitesi "Optimum" önerilir. Not: Ana ekrandaki uygulama, Safari'den ayrı bir cihaz kimliği kullanır; ilk girişi hangisinden yaptıysanız ondan devam edin.</div></details><div class="acts"><button data-act="dllog">📜 Oyun günlüğünü indir</button><button data-act="logout">Ana menüye dön</button></div><p style="color:#776;font-size:calc(11px*var(--ys,1))">Baba Masalları • Sürüm ${esc(this.g.ver || D.VERSION)}<br>Krediler: Quaternius, KayKit, Poly Haven, Kenney, Ogrebane, rubberduck, HaelDB (CC0) • Büyü sesleri: leohpaz (CC BY 4.0) • Boss müziği: CC0 • Beceri ikonları: game-icons.net — Lorc, Delapouite ve diğerleri (CC BY 3.0) • Efekt dokuları: Kenney (CC0)</p>`;
  }
  htmlGamble() {
    const cost = D.gambleCost(this.inv.lvl), sl = ['weapon', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring'];
    return `<p>Şansını dene! Her deneme <b style="color:#ffd060">${cost} 💰</b>. Efsanevi şansı %9, Eşsiz şansı %2.</p><div class="grid" style="margin:12px 0">${sl.map(s => `<div class="it" data-gamble="${s}" title="${D.SLOT_NAME[s]}">${s === 'weapon' ? '⚔' : ICON[s]}</div>`).join('')}</div><div id="gres">${this._gres ? this.itemHTML(this._gres, true) : ''}</div>`;
  }
  htmlHealer() {
    const m = this.inv.mpot, cost = 400 * (m - 3) ** 2;
    return `<p>İksir kapasiten: <b>${m}</b> / 8. Kasabaya her gelişte iksirlerin dolar.</p><div class="acts"><button data-act="buypot" ${m >= 8 || this.inv.gold < cost ? 'disabled' : ''}>Kapasite +1 (${cost} 💰)</button></div>`;
  }
  questText(q, st) { const n = st ? st.p : 0; return `${q.t} — ${q.k === 'rift' || q.k === 'up' ? (st && st.ready ? 'tamam' : 'hedef ' + q.n) : n + '/' + q.n}`; }
  rewardText(r) { return `+${r.xp.toLocaleString('tr-TR')} XP • ${r.gold.toLocaleString('tr-TR')} 💰 • ${Object.entries(r.jw).map(([j, n]) => n + ' ' + D.JEWELS[j].n).join(', ')}${r.set ? ' • ◆ Antik set parçası' : ''}`; }
  htmlQuest() {
    const inv = this.inv, st = inv.q || { i: 0, p: 0 }, q = D.QUESTS[st.i], town = this.g.zone && this.g.zone.type === 'town'; let h = '';
    const S = q && D.STORY[q.t];
    h += S ? `<div class="story"><div style="color:#e0b060;letter-spacing:2px">${S.act}. PERDE — ${D.ACTS[S.act].toUpperCase()}</div><p style="color:#c8b890;font-size:calc(14px*var(--ys,1));font-style:italic;margin:6px 0">“${esc(S.st)}”</p><small style="color:#998">— ${esc(S.who)}</small></div>` : '';
    h += `<p style="color:#887;font-size:calc(12px*var(--ys,1))">Hikâyeyi izlemek isteğe bağlı: istersen doğrudan zindanlara ya da ovaya git. Görevler ödül verir ve masalın devamını açar.</p>`;
    if (q) { const lock = false; h += `<div class="qcard ${st.ready ? 'ready' : ''}"><h4>📜 ${st.i + 1}. ${esc(q.t)}</h4><div>${esc(q.d)}</div>
      <div style="margin-top:6px">${lock ? `<span style="color:#f88">Seviye ${q.lvl} gerekli</span>` : st.ready ? '<b style="color:#8f8">✔ Tamamlandı</b>' : `İlerleme: <b>${q.k === 'rift' || q.k === 'up' ? 'hedef ' + q.n : st.p + ' / ' + q.n}</b>`}</div>
      <div class="rw">Ödül: ${this.rewardText(D.questReward(q, inv.lvl))}</div>${st.ready ? `<button data-act="qclaim" ${town ? '' : 'disabled'}>Ödülü al</button>` : ''}</div>`; }
    else h += '<div class="qcard ready"><h4>🏆 Tüm hikâye görevleri bitti!</h4><div>Kervan seni efsane olarak anıyor. Günlük av görevleri her gün yenilenir.</div></div>';
    const oa = D.oathOf(inv.sc), nw = D.QUESTS.slice(0, st.i).filter(x => D.SCENES[x.t] && D.SCENES[x.t].ch && !(inv.sc || {})[x.t] && (inv.sc || {})[x.t] !== 0); if (oa) h += `<p style="color:#c8b890">Yemin: <b style="color:#e0b060">${D.OATH[oa]}</b>. Bekçiler seni buna göre tanıyor.</p>`; if (nw.length) h += `<div class="qcard ready"><h4>Verilmemiş kararlar</h4>${nw.map(x => `<button data-act="scene" data-q="${esc(x.t)}">${esc(x.t)}</button>`).join(' ')}</div>`;
    const done = D.QUESTS.slice(0, st.i).filter(x => D.STORY[x.t]); if (done.length) h += `<details style="margin-top:10px"><summary style="color:#e0b060;cursor:pointer">📖 Masal Kitabı (${done.length} bölüm)</summary>${done.map(x => `<p style="font-size:calc(13px*var(--ys,1));color:#b8a888"><b>${esc(x.t)}</b> — ${esc(D.STORY[x.t].en)}${D.SCENES[x.t] ? ` <button data-act="scene" data-q="${esc(x.t)}">Sahneyi izle</button>` : ''}</p>`).join('')}</details>`;
    h += this.htmlWorld();
    h += `<h3 style="margin-top:14px">🎯 Günlük av görevleri <small style="color:#998">(her gün yenilenir)</small></h3>`;
    (inv.qb || []).forEach((b, i) => { h += `<div class="qcard ${b.done && !b.got ? 'ready' : ''}" style="padding:7px"><b>${esc(D.ZONES[b.zone].name)}</b>: ${b.n} canavar — ${b.got ? '<span style="color:#888">ödül alındı</span>' : b.done ? '<b style="color:#8f8">✔ Tamam</b>' : b.p + '/' + b.n}
      <div class="rw">Ödül: ${this.rewardText(D.bountyReward(b, inv.lvl))}</div>${b.done && !b.got ? `<button data-act="qclaim" data-b="${i}" ${town ? '' : 'disabled'}>Ödülü al</button>` : ''}</div>`; });
    return h;
  }
  htmlLore() {
    const L = ['Bir zamanlar bu ovalar yeşildi. Kül Kralı göklerden düştüğünde her şey yandı ve ölüler kalktı.', 'Kasap Gorvan, kralın aşçısıydı. Açlık onu bir canavara çevirdi; mahzende hâlâ et arıyor.', 'Kemik Kraliçe Ysolde ölümü sevdi; ölüm de onu. Katakomblar onun düğün salonu.', 'Buz Kralı Hrimvald, külü dondurarak durdurmak istedi. Kendi kalbini dondurdu.', 'Kırık Diyar… zamanın paramparça olduğu yer. Derinlere indikçe kendi gölgenle savaşırsın.', 'Antik eşyalar eski kahramanlardan kalma. Bir seti tamamlayan, onların gücünü uyandırır.'];
    return `<div class="qcard"><h4>🎻 Ozan Kerem anlatıyor…</h4>${L.map(t => `<p style="margin:6px 0">“${t}”</p>`).join('')}</div><p style="color:#998;font-size:calc(12px*var(--ys,1))">Görevler için Komutan Darius'la konuş.</p>`;
  }
  questHud() {
    const el = $('#qbox'), inv = this.inv; if (!el || !inv || !inv.q) return; const st = inv.q, q = D.QUESTS[st.i], b = (inv.qb || []).find(x => !x.got);
    if (!q && !b) { el.classList.add('hidden'); return; } el.classList.remove('hidden'); let h = '';
    if (q) { const pct = st.ready ? 100 : q.k === 'rift' || q.k === 'up' ? 0 : Math.round(st.p / q.n * 100); h += `📜 <b>${esc(q.t)}</b> ${inv.lvl < q.lvl ? `<small>(Sv ${q.lvl})</small>` : st.ready ? '<small style="color:#8f8">✔ Darius\'a dön</small>' : `<small>${q.k === 'rift' || q.k === 'up' ? 'hedef ' + q.n : st.p + '/' + q.n}</small>`}<div class="qb"><i style="width:${pct}%"></i></div>`; }
    if (b) h += `<div style="margin-top:4px">🎯 ${esc(D.ZONES[b.zone].name)} <small>${b.done ? '<span style="color:#8f8">✔</span>' : b.p + '/' + b.n}</small></div>`;
    el.innerHTML = h; el.onclick = () => this.open('quest');
  }
  // v14 Grim Dawn tarzı yan görev: kabul → hedef → iki seçenekten biri (fraksiyon itibarı + ödül türü)
  /** v25 ilan tahtası */
  htmlBty() { const r = this.parg | 0, b = (this.inv.wx || {}).bt || {}, day = b.d ?? D.btyDay(), V = D.VILLAGES[r], tr = (b.tr || {})[r] || 0; let h = `<h2>İlan Tahtası</h2><p style="color:#a89878"><i>${esc(V.n)}. Kâğıtlar her gün değişir. Güven: ${tr} sözleşme${tr ? ` (+%${Math.min(10, tr) * 5} altın)` : ''}</i></p>`;
    if (b.a) h += `<div class="qcard"><b>${esc(b.a.t)}</b> <small>${D.BTY_K[b.a.k]}, ${esc(D.REGIONS[b.a.r].n)}</small><br>İlerleme: ${b.p}/${b.a.n} <button data-act="btx">Bırak</button></div>`;
    for (let i = 0; i < 5; i++) { const q = D.btyOf(r, i, day, D.REGIONS[r], t => D.MONSTERS[t].name), ok = (b.ok || []).includes(q.id), on = b.a && b.a.id === q.id; h += `<div class="vr"><b>${esc(q.t)}</b><span>${D.BTY_K[q.k]}</span><br><i style="color:#bba88c">“${esc(q.st)}”</i><br><small>Ödül: ${q.rw === 'gold' ? 'iki kat altın' : D.BTY_RW[q.rw] + ', altın'}, deneyim</small> ${ok ? '<small style="color:#8a9a6a">Tamamlandı</small>' : on ? '<small style="color:#c98a4a">Üstünde</small>' : b.a ? '' : `<button data-act="bta" data-i="${i}">Al</button>`}</div>`; } return h; }
  htmlSide() {
    const q = D.SIDEQ[this.parg], w = this.inv.wx || {}, st = q && (w.side || {})[q.id]; if (!q) return '';
    const rp = r => Object.entries(r).map(([f, v]) => `<span style="color:${D.FACTIONS[f].c}">${D.FACTIONS[f].n} ${v > 0 ? '+' : ''}${v}</span>`).join(' • '), rw = { gold: '💰 altın', item: '◆ efsanevi eşya', lgem: '💠 efsanevi mücevher', comp: '🔩 bileşen' };
    let h = `<div class="story"><b style="color:#e0b060">${esc(q.wn)}</b><p style="color:#c8b890;font-style:italic;line-height:1.5">“${esc(q.st)}”</p></div><div class="qcard ${st && st.s === 2 ? 'ready' : ''}"><h4>📜 ${esc(q.t)}</h4>`;
    h += `<div>Hedef: ${q.obj.k === 'hunt' ? `${esc(q.obj.nm)} adlı canavarı bul ve öldür` : q.obj.k === 'defend' ? `${esc(D.VILLAGES[q.r].n)} baskınını püskürt (3 dalga)` : q.obj.k === 'talk' ? `${esc(D.VILLAGES[q.obj.to].n)} köyüne götür` : q.obj.it ? `${esc(q.obj.it)}: ${q.obj.n} adet (${esc(D.REGIONS[q.r].n)}) — <b>${st ? st.p || 0 : 0}/${q.obj.n}</b>` : q.obj.k === 'camp' ? `${esc(D.REGIONS[q.r].n)} kampını dağıt (⚑ ${esc(D.REGIONS[q.r].cn)})` : q.obj.k === 'type' ? `${esc(D.REGIONS[q.r].n)}: ${q.obj.n} ${esc(q.obj.tn)} — <b>${st ? st.p || 0 : 0}/${q.obj.n}</b>` : q.obj.k === 'elite' ? `${esc(D.REGIONS[q.r].n)}: ${q.obj.n} seçkin canavar — <b>${st ? st.p || 0 : 0}/${q.obj.n}</b>` : q.obj.k === 'boss' ? `Zindanında ${esc(q.obj.bn)} ölsün` : q.obj.k === 'ks' ? `${esc(D.REGIONS[q.r].n)}: ara vermeden ${q.obj.n} öldürme serisi` : `${esc(D.REGIONS[q.r].n)} bölgesinde ${q.obj.n} canavar`}${st && st.s === 1 && q.obj.k === 'kill' ? ` — <b>${st.p || 0}/${q.obj.n}</b>` : ''}</div>`;
    const pre = q.after && D.SIDEQ.find(x => x.id === q.after); if (!st && pre && !((w.side || {})[q.after] || {}).c) h += `<p style="color:#a89878">Önce ${esc(pre.wn)} ile işini bitir: ${esc(pre.t)}</p>`;
    else if (!st) h += `<button data-act="sacc" style="margin-top:8px">Kabul et</button>`;
    else if (st.s === 2) for (const c of ['a', 'b']) h += `<div style="margin-top:8px;padding:6px;border:1px solid #5a4630;border-radius:6px"><button data-act="schoose" data-c="${c}">${esc(q[c].t)}</button><br><small>${rp(q[c].rep)} • ödül: ${rw[q[c].rw]}</small></div>`;
    else if (st.s === 3) h += `<p style="color:#8f8">✔ Seçimin: ${esc(q[st.c].t)}</p><p style="font-style:italic;color:#bba">${esc(q[st.c].en)}</p>`;
    else h += `<p style="color:#cdb">Devam ediyor…</p>`;
    return h + '</div>';
  }
  htmlWorld() { // günlük: fraksiyonlar, bölgeler, lore notları
    const w = this.inv.wx || { disc: [], notes: [], rep: {}, side: {} }; let h = `<h3 style="margin-top:14px">⚖ Fraksiyonlar</h3>`;
    for (const [f, F] of Object.entries(D.FACTIONS)) { const v = (w.rep || {})[f] || 0, r = D.repRank(v); h += `<div class="qcard" style="padding:6px"><b style="color:${F.c}">${F.n}</b> — ${D.REP_RANKS[r][1]} <small>(${v})</small><br><small style="color:#998">${F.d}</small></div>`; }
    h += `<h3>🗺 Küllü Ovalar bölgeleri</h3><div>${D.REGIONS.map((R, i) => `<span style="display:inline-block;margin:2px 6px;color:${(w.disc || [])[i] ? '#e0c080' : '#555'}">${(w.disc || [])[i] ? '✔' : '?'} ${(w.disc || [])[i] ? esc(R.n) : 'Keşfedilmedi'}${(w.camps || [])[i] ? ' ⚑' : ''}</span>`).join('')}</div>`;
    h += `<h3>Yerleşimler</h3>${D.VILLAGES.map((V, r) => { const s = D.vilStage(w, r, D.SIDEQ), n = D.SIDEQ.filter(q => q.r === r), k = n.filter(q => ((w.side || {})[q.id] || {}).s === 3).length; return `<div class="vr"><b>${(w.disc || [])[r] ? esc(V.n) : 'Bilinmeyen köy'}</b> <small>${esc(D.REGIONS[r].n)}</small><span>${D.VIL_STAGE[s]}</span><div class="awb">${n.map((_, i) => `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</div><small>${(w.disc || [])[r] ? esc(V.d) : ''} ${s === 3 ? `Kalıcı: +${Object.values(V.b)[0]} ${SC_N[Object.keys(V.b)[0]]}` : ''}</small></div>`; }).join('')}`;
    const sd = D.SIDEQ.filter(q => (w.side || {})[q.id]); if (sd.length) h += `<h3>📜 Yan görevler</h3>` + sd.map(q => { const st = w.side[q.id]; return `<div style="font-size:calc(13px*var(--ys,1))">${st.s === 3 ? '✔' : st.s === 2 ? '❗' : '…'} ${esc(q.t)} <small style="color:#998">(${esc(q.wn)}, ${esc(D.REGIONS[q.r].n)})</small></div>`; }).join('');
    h += `<details style="margin-top:8px"><summary style="color:#e0b060;cursor:pointer">📜 Lore notları (${(w.notes || []).length}/${D.LORE.length})</summary>${(w.notes || []).map(n => `<p style="font-size:calc(13px*var(--ys,1))"><b>${esc(D.LORE[n].t)}</b><br><i style="color:#bba">“${esc(D.LORE[n].x)}”</i></p>`).join('')}</details>`;
    return h;
  }
  htmlWaypoint() {
    const inv = this.inv, here = this.g.zone?.zid;
    let h = '';
    { const Q = D.QUESTS[inv.q?.i], z = D.questZone(Q); if (z && z !== here && !inv.q.ready) h += `<div class="zl" style="border-color:#c08a3a;background:linear-gradient(90deg,#33210c,#140e08)"><div><b style="color:#ffcf80">${esc(Q.t)}</b><br><small>${esc(Q.d)}</small></div><button data-wp="${z}">${esc(D.ZONES[z].name)}</button></div>`; } /* v28: görevin yeri en üstte */
    if (here === 'wilds') { const w = inv.wx || {}; h += `<h3>🌀 Bölge kapıları</h3>` + D.REGIONS.map((R, i) => `<div class="zl"><div><b>${(w.disc || [])[i] ? esc(R.n) : '???'}</b><br><small>${(w.disc || [])[i] ? (w.camps || [])[i] ? 'Kamp dağıtıldı ⚑' : 'Kamp: ' + esc(R.cn) : 'Keşfedince açılır'}</small></div><button data-rg="${i}" ${(w.disc || [])[i] ? '' : 'disabled'}>Git</button></div>`).join(''); }
    if (here !== 'town') h += `<div class="zl"><div><b>Son Kervan</b><br><small>Güvenli kamp</small></div><button data-wp="town">Git</button></div>`;
    if (here !== 'wilds') h += `<div class="zl"><div><b>Küllü Ovalar</b><br><small>Açık dünya • Canavarlar seviyene göre • Lanet Olayları</small></div><button data-wp="wilds">Git</button></div>`;
    if ((inv.jw || {}).sigil) h += `<div class="zl" style="border-color:#a02030"><div><b style="color:#ff5060">🩸 Kabus Mührü: ${inv.jw.sigil}</b><br><small>Kabus kademesindeki zindana girerken kullan: 1 olumlu + 2 olumsuz rastgele ek, boss glif deneyimi ve yeni glif verir</small></div><label style="white-space:nowrap"><input type="checkbox" id="usesig" ${this.useSig ? 'checked' : ''}> Kullan</label></div>`;
    for (const z of Object.keys(D.ZONES).filter(k => D.ZONES[k].type === 'dungeon' && !D.ZONES[k].hidden)) {
      const d = D.ZONES[z], max = (inv.tiers[z] ?? -1) + 1, lock = false; /* v14: Normal herkese açık; kabus kademesi seviye ister */
      h += `<div class="zl"><div><b>${d.name}</b><br><small>Önerilen Sv ${d.req}${inv.lvl < d.req ? ' (canavarlar sana göre ayarlanır)' : ''} • Boss: ${D.MONSTERS[d.boss].name}</small><br><small>Kabus: <select data-tier="${z}" ${lock ? 'disabled' : ''}>${Array.from({ length: max + 1 }, (_, i) => `<option value="${i}" ${i === max ? 'selected' : ''}>${i ? 'Kabus ' + i : 'Normal'} (canavar Sv ${(i ? Math.max(d.minLvl, inv.lvl) : Math.max(inv.lvl, Math.min(d.minLvl, inv.lvl + 2))) + i * 2})</option>`).join('')}</select></small></div><button data-wp="${z}" ${lock ? 'disabled' : ''}>Gir</button></div>`;
    }
    if (here === 'town') { const wk = Math.floor((Date.now() / 86400000 + 3) / 7), got = inv.wkRaid === wk, lk = inv.lvl < D.ZONES.raid.req;
      h += `<div class="zl" style="border-color:#c02050;background:linear-gradient(90deg,#3a0a18,#140a10)"><div><b style="color:#ff6080">🩸 Kanlı Kuyu — Haftalık Boss</b><br><small>Ruh Yiyici Malgor • 4 kişiye kadar parti • Sv ${D.ZONES.raid.req}+ • ${got ? 'Bu haftanın ödülü alındı (pazartesi yenilenir)' : 'Haftalık ödül: efsanevi mücevher + antik set + mükemmel eşya'}</small></div><button data-wp="raid" ${lk ? 'disabled' : ''}>Gir</button></div>`; }
    if (here === 'town') { const rm = inv.riftMax || 0, st = (inv.jw || {}).rift || 0, cost = D.riftStoneCost(inv.lvl), lock = inv.lvl < 10;
      h += `<div class="zl" style="border-color:#a040e0;background:linear-gradient(90deg,#2a0f38,#140a10)"><div><b style="color:#e080ff">🌀 Kırık Diyar</b> <small>(sonsuz seviye • 10 dk • Diyar Bekçisi)</small><br><small>Diyar Taşı: <b style="color:#d040ff">${st}</b> • En yüksek: ${rm} • Canavar gücü seviyeyle sınırsız artar, ganimet ve XP de</small><br><small>Seviye: <select data-rift ${lock ? 'disabled' : ''}>${Array.from({ length: rm + 1 }, (_, i) => `<option value="${i + 1}" ${i === rm ? 'selected' : ''}>${i + 1}</option>`).join('')}</select> <button data-act="buyrift" ${inv.gold < cost ? 'disabled' : ''} style="font-size:calc(12px*var(--ys,1))">Taş al (${cost.toLocaleString('tr-TR')} 💰)</button>${inv.prift ? ' <button data-act="riftjoin" style="font-size:calc(12px*var(--ys,1));border-color:#a040e0">Partinin diyarına katıl</button>' : ''}</small></div><button data-act="rift" ${lock || st < 1 ? 'disabled' : ''}>${lock ? 'Sv 10' : 'Aç'}</button></div>`; }
    return h + '<p style="color:#998;font-size:calc(12px*var(--ys,1))">Bir zindanın bossunu yendiğinde bir üst Kabus seviyesi açılır: daha güçlü canavarlar, daha iyi ganimet.</p>';
  }
  htmlAdmin() {
    const d = this.admData; if (!d) return 'Yükleniyor…';
    const ago = t => { if (!t) return '-'; const m = (Date.now() - t) / 60000; return m < 1 ? 'şimdi' : m < 60 ? Math.round(m) + ' dk' : m < 1440 ? Math.round(m / 60) + ' sa' : Math.round(m / 1440) + ' gün'; };
    const dur = s => { s = s || 0; const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} sa ${m} dk` : `${m} dk`; };
    const list = [...d.list].sort((a, b) => b.online - a.online || b.lvl - a.lvl);
    let h = `<div style="margin-bottom:8px;color:#998">Sunucu sürümü ${esc(d.ver)} • Çevrimiçi ${list.filter(x => x.online).length} / Kayıtlı ${list.length} • Bölgeler: ${d.zones.map(z => `${esc(z.name)} (${z.players} oy., ${z.mons} can.)`).join(', ')}</div>
    <div class="acts"><input id="admsay" placeholder="Herkese duyuru" style="flex:1"><button data-adm="say">Duyur</button><button data-adm="refresh">Yenile</button><button data-adm="log">📜 Sunucu günlüğü</button></div>${this.admLog != null ? `<div class="acts"><button data-adm="logdl">Günlüğü indir</button><button data-adm="logclose">Kapat</button></div><div id="logbox">${esc(this.admLog || '(boş)')}</div>` : ''}
    <table class="adm" style="width:100%;border-collapse:collapse"><tr><th>Ad</th><th>Sınıf</th><th>Sv</th><th>Güç</th><th>Altın</th><th>Bölge</th><th>Süre</th><th>Son</th><th></th></tr>`;
    for (const c of list) h += `<tr class="${c.online ? 'on' : ''}"><td>${c.online ? '● ' : ''}${esc(c.name)}${c.admin ? ' 👑' : ''}${c.nopass ? ' <small style="color:#f80">(şifresiz)</small>' : ''}</td><td>${D.RACES[c.race]?.name || ''} ${D.CLASSES[c.cls]?.name || ''}</td><td>${c.lvl}${c.para ? '+P' + c.para : ''}</td><td>${c.power}</td><td>${(c.gold || 0).toLocaleString('tr-TR')}</td><td>${esc(c.zone || '-')}</td><td>${dur(c.playSec)}</td><td>${c.online ? 'oyunda' : ago(c.seen)}</td><td><button data-adm="view" data-n="${esc(c.name)}">Detay</button></td></tr>`;
    h += '</table>';
    const c = this.admSel && list.find(x => x.name === this.admSel);
    if (c) {
      h += `<h3 style="margin-top:14px">${esc(c.name)} — Sv ${c.lvl} ${D.CLASSES[c.cls]?.name || ''} ${c.hp ? '• Can ' + c.hp : ''}</h3>
      <div style="font-size:calc(13px*var(--ys,1));color:#b8a888">Oynama süresi: ${dur(c.playSec)} • Giriş: ${c.logins} • Öldürme: ${c.kills} • Boss: ${c.bossKills} • Ölüm: ${c.deaths}<br>Oluşturma: ${c.created ? new Date(c.created).toLocaleDateString('tr-TR') : '-'} • Kabus: ${Object.entries(c.tiers).map(([z, t]) => D.ZONES[z].name + ' ' + (t + 1)).join(', ') || 'yok'} • Beceriler: ${Object.entries(c.skills || {}).filter(([, r]) => r).map(([k, r]) => D.SKILLS[k].name + ' ' + r).join(', ')}</div>
      <div style="margin:8px 0"><b>Kuşanılan:</b> ${D.SLOTS.map(s => c.eq[s] ? `<span style="color:${rc(c.eq[s].rarity)}">${esc(c.eq[s].name)}${c.eq[s].up ? ' +' + c.eq[s].up : ''}</span>` : '').filter(Boolean).join(', ') || '-'}</div>
      <div style="margin:8px 0"><b>Çanta (${c.inv.length}):</b> ${c.inv.map(it => `<span style="color:${rc(it.rarity)}">${esc(it.name)}</span>`).join(', ') || '-'}</div>
      <div class="acts"><input id="admamt" type="number" value="1000" style="width:110px"><button data-adm="gold">Altın ver</button><button data-adm="ungold">Altın al</button><input id="admlvl" type="number" value="${c.lvl}" style="width:70px"><button data-adm="lvl">Seviye ayarla</button>
      ${c.online ? '<button data-adm="tp">Yanına ışınlan</button><button data-adm="kick">Oyundan at</button>' : ''}<button data-adm="resetpw">Şifre sıfırla</button>${c.bound && !c.admin ? '<button data-adm="unbind">📱 Cihaz bağını kaldır</button>' : ''}${c.admin ? '' : `</div><div class="acts"><span>Şifre: <b id="admpw" data-pw="${esc(c.pw || '')}">••••••</b></span><button data-adm="showpw">👁</button><input id="admnn" value="${esc(c.name)}" maxlength="16" style="width:140px"><input id="admnp" placeholder="Yeni şifre (boş = aynı)" style="width:150px"><button data-adm="acct">Hesabı güncelle</button>`}<button data-adm="del" style="border-color:#a22">Sil</button></div>`;
    }
    return h;
  }
  lookEditorHTML(L, race = this.g.race) {
    const hex = n => '#' + n.toString(16).padStart(6, '0'), sw = (k, arr, nm) => `<div class="lkrow">${arr.map((c, i) => `<span class="sw ${L[k] === i ? 'on' : ''}" data-lkk="${k}" data-lki="${i}" title="${nm ? nm[i] : ''}" style="background:${hex(c)}"></span>`).join('')}</div>${nm && nm[L[k]] ? `<small style="opacity:.8">${nm[L[k]]}</small>` : ''}`;
    const st = (k, n, names) => `<div class="lkrow seg">${names.map((t, i) => `<button data-lkk="${k}" data-lki="${i}" class="${L[k] === i ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    const hn = L.g ? ['Uzun', 'Topuz', 'Kısa', 'Uzun 2'] : ['Ayrık', 'Kazınmış', 'Sakallı', 'Kel+Sakal'];
    return `<div class="lbl2">Cinsiyet</div>${st('g', 2, ['Erkek', 'Kadın'])}<div class="lbl2">Saç</div>${st('y', 4, hn)}<div class="lbl2">Saç rengi</div>${sw('hc', D.LOOK.hair)}<div class="lbl2">Ten rengi</div>${sw('s', D.RACE_SKIN[race] || D.LOOK.skin, D.RACE_SKIN_NAME[race])}<div class="lbl2">Kıyafet rengi</div>${sw('c', D.LOOK.cloth)}<div class="lbl2">Başlık / omuzluk rengi</div>${sw('k', D.LOOK.cape)}<div class="lbl2">Boy</div>${st('h', 5, ['Kısa', 'Ufak', 'Orta', 'Uzun', 'Dev'])}<div class="lbl2">Yapı</div>${st('w', 5, ['İnce', 'Zayıf', 'Orta', 'Geniş', 'İri'])}`;
  }
  bindLook(B, L, onChange) { B.querySelectorAll('[data-lkk]').forEach(el => el.onclick = () => { L[el.dataset.lkk] = +el.dataset.lki; this.g.sound.play('ui'); onChange(); }); }
  htmlTrade() {
    const T = this.g.trade, inv = this.inv; if (!T || !inv) return 'Takas yok.';
    const mine = new Set(T.mine.items.map(i => i.id)), cell = (it, attr) => `<div class="it" ${attr} style="border-color:${it.set ? D.SET_COLOR : rc(it.rarity)}">${itemIcon(it)}${it.up ? `<span class="up">+${it.up}</span>` : ''}${nok(it)}</div>`;
    const side = (o, me) => `<div class="grid" style="min-height:58px">${o.items.map((it, i) => cell(it, `data-to="${me ? 'm' : 't'}${i}"`)).join('') || '<small style="color:#776">Eşya yok</small>'}</div><div style="margin-top:6px">💰 ${o.gold.toLocaleString('tr-TR')} altın ${Object.entries(o.jw || {}).map(([k, n]) => `<span style="color:${D.JEWELS[k].c}">💎${n} ${D.JEWELS[k].n.split(' ')[0]}</span>`).join(' ')}</div>`;
    return `<div class="trc"><div><h3>Senin teklifin ${T.lockMe ? '<span class="ok">✔ hazır</span>' : ''}</h3>${side(T.mine, 1)}
      <div class="acts"><input id="trgold" type="number" min="0" max="${inv.gold}" value="${T.mine.gold}" style="width:120px"><button data-tr="gold">Altını ayarla</button></div>
      <div class="jw">${Object.entries(D.JEWELS).map(([k, J]) => `<label style="color:${J.c}">💎<input type="number" min="0" max="${(inv.jw || {})[k] || 0}" value="${(T.mine.jw || {})[k] || 0}" data-trj="${k}" style="width:52px"></label>`).join('')}<button data-tr="gold">Mücevherleri ayarla</button></div></div>
      <div><h3>Karşı teklif (${esc(T.with)}) ${T.lockThem ? '<span class="ok">✔ hazır</span>' : '<span class="no">düşünüyor…</span>'}</h3>${side(T.theirs, 0)}</div></div>
      <p style="color:#998;font-size:calc(13px*var(--ys,1));margin:8px 0">Çantandan eşyaya dokun → teklife eklenir. Teklifteki eşyaya dokun → çıkar. Bir şey değişince iki tarafın "hazır" onayı sıfırlanır.</p>
      ${this.htmlGrid(inv.inv.filter(it => !mine.has(it.id)), 'ti', null)}
      <div class="acts" style="margin-top:10px"><button data-tr="lock">${T.lockMe ? 'Kilidi aç' : '✔ Hazırım'}</button>
      ${T.lockMe && T.lockThem ? `<button data-tr="conf" ${T.confMe ? 'disabled' : ''} style="border-color:#7f7">${T.confMe ? 'Karşı taraf bekleniyor…' : '🤝 Takası Onayla'}</button>` : ''}<button data-tr="cancel">İptal</button></div>`;
  }
  // v18.3 başarımlar + unvanlar, sıralama, giriş serisi
  htmlAch() {
    const inv = this.inv, own = inv.ach || {}, tab = this.achTab || 'ach', tb = (k, n) => `<button data-acht="${k}" style="${tab === k ? 'background:#6a3a14;color:#ffd070' : ''}">${n}</button>`;
    let h = `<div class="acts" style="margin-bottom:8px">${tb('ach', '🏆 Başarımlar')}${tb('rank', '📊 Sıralama')}${tb('login', '🎁 Giriş serisi')}${tb('lore', '📖 Masal Kitabı')}</div>`;
    if (tab === 'ach') { const n = D.ACH.filter(a => own[a.id]).length, cur = inv.title ? D.ACH.find(a => a.id === inv.title) : null;
      h += `<p style="color:#cdb">Açılan: <b style="color:#ffcc33">${n}/${D.ACH.length}</b> • Unvanın: <b style="color:#ffcc33">${cur ? '«' + cur.title + '»' : 'yok'}</b> ${cur ? '<button data-ttl="">Kaldır</button>' : ''}</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px">`;
      for (const a of D.ACH) { const ok = !!own[a.id], r = D.achReward(a); h += `<div style="border:1px solid ${ok ? '#a07820' : '#3a2a1a'};background:${ok ? 'rgba(90,60,10,.35)' : 'rgba(20,12,8,.6)'};padding:6px 8px;border-radius:5px;opacity:${ok ? 1 : .65}"><b style="color:${ok ? '#ffd060' : '#bba'}">${ok ? '🏆' : '🔒'} ${a.name}</b><br><small>${a.d} • Unvan: «${a.title}» • Ödül: ${r.bless} Kutsama${r.soul ? ' +Ruh' : ''}${r.chaos ? ' +Kaos' : ''}${r.creation ? ' +Yaratılış' : ''}</small>${ok && inv.title !== a.id ? `<br><button data-ttl="${a.id}" style="margin-top:4px">Unvanı tak</button>` : ''}</div>`; }
      h += '</div>'; }
    else if (tab === 'rank') { const R = this.rank; if (!R) h += '<p>Yükleniyor…</p>'; else { const fmt = (k, v) => k === 'playSec' ? `${Math.floor(v / 3600)} sa ${Math.floor(v % 3600 / 60)} dk` : k === 'lvl' ? Math.floor(v) : v.toLocaleString('tr-TR');
      h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px">' + D.RANK_CATS.map(c => `<div style="border:1px solid #4a3020;padding:6px 8px;border-radius:5px"><b style="color:#ffcc33">${c.n}</b>${(R[c.k] || []).map((r, i) => `<div style="display:flex;justify-content:space-between;font-size:calc(13px*var(--ys,1));${r.name === this.g.name ? 'color:#8f8' : ''}"><span>${['🥇', '🥈', '🥉'][i] || (i + 1) + '.'} ${esc(r.name)}${r.title ? ` <small style="color:#cb8">«${esc(r.title)}»</small>` : ''}</span><b>${fmt(c.k, r.v)}${c.k === 'lvl' && r.para ? ' P' + r.para : ''}</b></div>`).join('') || '<small>—</small>'}</div>`).join('') + '</div>'; } }
    else if (tab === 'lore') { const seen = this.loreSeen(), ks = ['p', ...Object.keys(D.ZONE_LORE).map(k => 'z:' + k), ...D.REGION_LORE.map((_, i) => 'r:' + i), ...Object.keys(D.BOSS_LORE).map(k => 'b:' + k)];
      h += `<p style="color:#cdb">Açılan masallar: <b style="color:#ffcc33">${ks.filter(k => seen[k]).length}/${ks.length}</b> — yeni yerler ve bekçiler gördükçe kitap dolar.</p>` + ks.map(k => { const L = this.loreOf(k); if (!L) return ''; return seen[k] ? `<div style="border:1px solid #5a4020;background:rgba(40,25,12,.5);padding:8px 10px;border-radius:6px;margin-bottom:6px"><b style="color:#ffd27a">${esc(L.h)}</b>${L.sub ? ` <small style="color:#ff8060">${esc(L.sub)}</small>` : ''}<div style="font-style:italic;font-size:calc(13px*var(--ys,1))">${esc(L.s)}</div>${L.tip ? `<small style="color:#9fd0ff">⚔ ${esc(L.tip)}</small>` : ''}</div>` : `<div style="opacity:.45;padding:4px 10px">🔒 ${k[0] === 'b' ? 'Bilinmeyen bir bekçi' : 'Henüz görülmemiş bir yer'}</div>`; }).join(''); }
    else { const L = inv.lr || { s: 0 }; h += `<p>Her gün giriş yap, ödül büyüsün. Bir gün kaçırırsan seri 1'e döner. Bugünkü seri: <b style="color:#ffcc33">${L.s}/${D.LOGIN_MAX}</b> ${L.s && !L.got ? '<button data-lrc="1" style="background:#7a4a10;color:#ffe080">🎁 Ödülü al</button>' : L.s ? '<small style="color:#8f8">✔ bugün alındı</small>' : ''}</p><div style="display:flex;gap:6px;flex-wrap:wrap">`;
      for (let s = 1; s <= D.LOGIN_MAX; s++) { const r = D.loginReward(s, inv.lvl), on = s <= L.s; h += `<div style="flex:1;min-width:90px;text-align:center;border:1px solid ${on ? '#a07820' : '#3a2a1a'};background:${on ? 'rgba(90,60,10,.4)' : 'rgba(20,12,8,.6)'};padding:6px;border-radius:5px"><b>${s}. gün</b><br><small>${r.gold.toLocaleString('tr-TR')} altın<br>${r.jw.bless} Kutsama${r.jw.soul ? '<br>+Ruh' : ''}${r.jw.chaos ? '<br>+Kaos' : ''}${r.jw.creation ? '<br>+Yaratılış' : ''}</small></div>`; }
      h += '</div>'; }
    return h;
  }
  htmlClan() { // v18.5 klan bölümü (parti panelinin altında)
    const c = this.inv.clan; if (!c) return `<h3 style="margin-top:14px">🏰 Klan</h3><p style="color:#998;font-size:calc(13px*var(--ys,1))">Klan üyeleri seviye başına +%${D.CLAN.xpPct} XP kazanır (en çok Sv${D.CLAN_LV.length}), klan sohbeti: /k mesaj. Kurmak: Sv${D.CLAN.minLvl}+ ve ${D.CLAN.cost.toLocaleString('tr-TR')} altın.</p><div class="acts"><input id="clname" maxlength="16" placeholder="Klan adı" style="width:160px"><button data-cl="create">Klan kur</button></div>`;
    const me = this.g.name, isLead = c.lead === me;
    return `<h3 style="margin-top:14px">🏰 ${esc(c.name)} <small style="color:#ffcc33">Sv${c.lvl}</small></h3><p style="font-size:calc(13px*var(--ys,1))">Lider: <b>${esc(c.lead)}</b> • Üye: ${c.members.length}/${D.CLAN.max} • XP bonusu: <b style="color:#8f8">+%${c.bonus}</b> • Klan XP: ${c.xp.toLocaleString('tr-TR')}${c.next ? ' / ' + c.next.toLocaleString('tr-TR') : ' (en yüksek)'} • Sohbet: /k mesaj</p>` +
      c.members.map(m => `<div style="display:flex;justify-content:space-between;font-size:calc(13px*var(--ys,1))"><span>${m.on ? '🟢' : '⚫'} ${esc(m.name)}${m.name === c.lead ? ' 👑' : ''}</span>${isLead && m.name !== me ? `<button data-cl="kick" data-n="${esc(m.name)}">Çıkar</button>` : ''}</div>`).join('') +
      `<div class="acts" style="margin-top:6px">${isLead ? '<input id="clinv" maxlength="16" placeholder="Davet edilecek oyuncu" style="width:170px"><button data-cl="invite">Davet et</button>' : ''}<button data-cl="leave">Klandan ayrıl</button></div>`;
  }
  htmlParty() {
    const g = this.g, pt = g.party || [], me = pt.find(p => p.id === g.myId), lead = me && me.leader, list = this.plist || [];
    let h = '<p style="color:#998;font-size:calc(13px*var(--ys,1))">Partide en fazla 4 kişi. Parti üyeleri birlikte savaşınca +%20 XP (kişi başı) kazanır, haritada yeşil görünür ve birbirinin yanına ışınlanabilir. Parti sohbeti: /p mesaj</p>';
    if (pt.length) {
      h += '<h3>Partin</h3>' + pt.map(p => `<div class="zl"><div><b>${p.leader ? '👑 ' : ''}${esc(p.name)}</b> <small>Sv${p.lvl} ${D.CLASSES[p.cls].name} • ${esc(p.zone)} • Can %${Math.round(p.hp / 10)}</small></div><div>${p.id !== g.myId && !p.safe ? `<button data-pa="ptp" data-n="${esc(p.name)}">Yanına git</button>` : ''}${lead && p.id !== g.myId ? `<button data-pa="pkick" data-n="${esc(p.name)}">Çıkar</button>` : ''}</div></div>`).join('');
      h += '<div class="acts"><button data-pa="pleave">Partiden ayrıl</button><button data-pa="pchat">Parti sohbeti</button></div>';
    }
    const others = list.filter(p => !p.me && !pt.some(q => q.name === p.name));
    h += '<h3>Çevrimiçi oyuncular</h3>' + (others.length ? others.map(p => `<div class="zl"><div><b>${esc(p.name)}</b> <small>Sv${p.lvl} ${D.CLASSES[p.cls].name} • ${esc(p.zone)}${p.party ? ' • partide' : ''}</small></div><div>${!p.party && (!pt.length || lead) ? `<button data-pa="pinv" data-n="${esc(p.name)}">Davet et</button>` : ''}<button data-pa="duel" data-n="${esc(p.name)}">⚔ Düello</button><button data-pa="tr_req" data-n="${esc(p.name)}">🤝 Takas</button><button data-pa="whisper" data-n="${esc(p.name)}">Fısılda</button></div></div>`).join('') : '<p style="color:#998">Başka oyuncu yok.</p>');
    return h + '<div class="acts"><button data-pa="refresh">Yenile</button><button data-pa="arena">⚔ Kan Arenası (herkes herkese)</button><button data-pa="arenaeq">⚖ Eşitler Meydanı (ekipmansız eşit PvP)</button></div>' + this.htmlClan();
  }
  selItem() { const s = this.sel; if (!s) return null; const t = s[0], k = s.slice(1); return t === 'i' ? this.inv.inv[k] : t === 'e' ? this.inv.eq[k] : t === 'v' ? this.inv.vendor?.[k] : t === 'k' ? this.inv.stash?.[k] : null; }
  bind(B) {
    const g = this.g;
    B.querySelectorAll('[data-cl]').forEach(el => el.onclick = () => { const a = el.dataset.cl; if (a === 'create') g.send({ t: 'cl_create', name: B.querySelector('#clname').value }); else if (a === 'invite') g.send({ t: 'cl_invite', to: B.querySelector('#clinv').value }); else if (a === 'kick') { if (confirm(el.dataset.n + ' klandan çıkarılsın mı?')) g.send({ t: 'cl_kick', name: el.dataset.n }); } else if (a === 'leave') { if (confirm('Klandan ayrılmak istiyor musun?')) g.send({ t: 'cl_leave' }); } });
    B.querySelectorAll('[data-acht]').forEach(el => el.onclick = () => { this.achTab = el.dataset.acht; if (this.achTab === 'rank') g.send({ t: 'rank' }); this.render(); });
    B.querySelectorAll('[data-lrc]').forEach(el => el.onclick = () => g.send({ t: 'lrclaim' }));
    B.querySelectorAll('[data-ttl]').forEach(el => el.onclick = () => g.send({ t: 'settitle', id: el.dataset.ttl || null }));
    B.querySelectorAll('[data-pb]').forEach(el => el.onclick = () => g.send({ t: 'pb', i: +el.dataset.pb }));
    B.querySelectorAll('[data-gs]').forEach(el => el.onchange = () => g.send({ t: 'gsock', s: +el.dataset.gs, g: el.value || null }));
    B.querySelectorAll('[data-i],[data-eq],[data-v],[data-k]').forEach(el => {
      const key = el.dataset.i !== undefined ? 'i' + el.dataset.i : el.dataset.eq !== undefined ? 'e' + el.dataset.eq : el.dataset.k !== undefined ? 'k' + el.dataset.k : 'v' + el.dataset.v;
      el.onclick = () => { if (el.classList.contains('empty')) return; this.sel = this.sel === key ? null : key; g.sound.play('ui'); this.render(); };
      el.ondblclick = () => { if (key[0] === 'k') g.send({ t: 'stash_take', i: +key.slice(1) }); else if (key[0] === 'i') g.send({ t: 'equip', i: +key.slice(1) }); else if (key[0] === 'e') g.send({ t: 'unequip', s: key.slice(1) }); this.sel = null; };
      el.oncontextmenu = e => { e.preventDefault(); el.ondblclick(); };
      el.onmouseenter = e => { const prev = this.sel; this.sel = key; const it = this.selItem(); this.sel = prev; if (it) this.showTip(this.itemHTML(it, key[0] !== 'e'), e); };
      el.onmouseleave = () => this.hideTip();
    });
    B.querySelectorAll('[data-act]').forEach(el => el.onclick = () => {
      const a = el.dataset.act, s = this.sel, k = s && s.slice(1);
      if (a === 'equip') g.send({ t: 'equip', i: +k }); else if (a === 'unequip') g.send({ t: 'unequip', s: k }); else if (a === 'sell') g.send({ t: 'sell', i: +k });
      else if (a === 'craft') g.send({ t: 'craft', op: el.dataset.op, f: el.dataset.f, a: +el.dataset.a, ...(s[0] === 'e' ? { eq: k } : { i: +k }) });
      else if (a === 'buy') g.send({ t: 'buy', i: +k }); else if (a === 'upgrade') g.send(s[0] === 'e' ? { t: 'upgrade', eq: k } : { t: 'upgrade', i: +k }); else if (a === 'smithup') g.send({ t: 'smithup', prot: !!el.dataset.prot, ...(s[0] === 'e' ? { eq: k } : { i: +k }) });
      else if (a === 'bta') g.send({ t: 'bty', r: this.parg, i: +el.dataset.i }); else if (a === 'btx') g.send({ t: 'bty', r: this.parg, i: 0, x: 1 }); else if (a === 'sacc') g.send({ t: 'sacc', q: this.parg }); else if (a === 'schoose') g.send({ t: 'schoose', q: this.parg, c: el.dataset.c });
      else if (a === 'scene') { const q = el.dataset.q; this.close && this.close(); this.scene(q); }
      else if (a === 'sknode') { this.skSel = el.dataset.k; const y = B.scrollTop; this.render(); B.scrollTop = y; }
      else if (a === 'sellall') { const r = +el.dataset.r; if (r === 9 && !confirm(`Çantadaki ${this.inv.inv.filter(it => it.slot !== 'pet' && it.slot !== 'wings').length} eşyanın HEPSİ (Mükemmel/Eşsiz/Antik dahil) satılsın mı? Kanat ve yoldaşlar satılmaz.`)) return; g.send({ t: 'sellall', r }); } else if (a === 'sortinv') g.send({ t: 'sortinv' }); else if (a === 'qclaim') g.send({ t: 'qclaim', b: el.dataset.b != null ? +el.dataset.b : null }); else if (a === 'rift') { g.send({ t: 'rift', L: +(B.querySelector('[data-rift]')?.value || 1) }); this.close(); } else if (a === 'buyrift') g.send({ t: 'buyrift' }); else if (a === 'riftjoin') { g.send({ t: 'riftjoin' }); this.close(); } else if (a === 'skillup') g.send({ t: 'skillup', k: el.dataset.k }); else if (a === 'skilldown') g.send({ t: 'skilldown', k: el.dataset.k }); else if (a === 'diz') { const i = +el.dataset.i, w = el.dataset.w; if (w === 'sil' && !confirm(`Dizilim ${i + 1} silinsin mi?`) || w === 'kaydet' && this.inv.diz?.[i] && !confirm(`Dizilim ${i + 1} şimdiki hâlinle değiştirilsin mi?`)) return; g.send({ t: 'diz', a: w, i }); } else if (a === 'respec') g.send({ t: 'respec' }); else if (a === 'old28') g.send({ t: 'old28' });
      else if (a === 'comp') g.send(s[0] === 'e' ? { t: 'comp', c: el.dataset.c, eq: k } : { t: 'comp', c: el.dataset.c, i: +k });
      else if (a === 'life') g.send(s[0] === 'e' ? { t: 'life', eq: k } : { t: 'life', i: +k });
      else if (a === 'chaosup') g.send(s[0] === 'e' ? { t: 'chaos', op: 'up', eq: k } : { t: 'chaos', op: 'up', i: +k });
      else if (a === 'wing') { if (!confirm('Birleşim başarısız olursa malzemeler ve eşya yanar. Devam?')) return; g.send({ t: 'chaos', op: 'wing', i: +k, tier: +el.dataset.t }); this.sel = null; }
      else if (a === 'stat') g.send({ t: 'stat', k: el.dataset.k, n: +el.dataset.n });
      else if (a === 'stash_put' || a === 'stash_take') { g.send({ t: a, i: +k }); this.sel = null; }
      else if (a === 'trin') { (this.trans ||= []).push(+k); this.render(); }
      else if (a === 'trout') { this.trans = (this.trans || []).filter(i => i !== +k); this.render(); }
      else if (a === 'transmute') { g.send({ t: 'transmute', i: this.trans }); this.trans = []; this.sel = null; }
      else if (a === 'lgsock') g.send({ t: 'lgsock', k: el.dataset.k });
      else if (a === 'sktab') { this.skTab = el.dataset.k; this.render(); B.scrollTop = 0; }
      else if (a === 'fate') { const y = B.scrollTop; g.send({ t: 'fate', i: +el.dataset.i, c: +el.dataset.c }); setTimeout(() => B.scrollTop = y, 150); }
      else if (a === 'devote') g.send({ t: 'devote', k: el.dataset.k });
      else if (a === 'paragon') this.open('paragon');
      else if (a === 'pbreset') { if (confirm('Paragon tahtası sıfırlansın mı?')) g.send({ t: 'pbreset' }); }
      else if (a === 'devreset') { if (confirm('Adanmışlık sıfırlansın mı?')) g.send({ t: 'devreset' }); }
      else if (a === 'statreset') { if (confirm('İstatistik puanları geri alınsın mı?')) g.send({ t: 'statreset' }); }
      else if (a === 'reset') { if (confirm('Seviyen 1 olacak, eşyaların ve istatistiklerin kalacak. Sıfırlama yapılsın mı?')) g.send({ t: 'reset' }); }
      else if (a === 'bar') g.send({ t: 'setbar', s: +el.dataset.s, k: el.dataset.k });
      else if (a === 'oynayis') { for (const k of D.KIT28[g.cls]) if (D.FORMS[k]?.[1]?.o && (this.inv.skills[k] || 0) >= D.FORM_RANK) g.send({ t: 'skform', k, i: +el.dataset.i }); }
      else if (a === 'skform') g.send({ t: 'skform', k: el.dataset.k, i: +el.dataset.i });
      else if (a === 'seal') g.send({ t: 'seal', k: this.inv.seal === el.dataset.k ? null : el.dataset.k });
      else if (a === 'skmod') g.send({ t: 'skmod', k: el.dataset.k, i: +el.dataset.i });
      else if (a === 'buypet') g.send({ t: 'buypet', n: el.dataset.n });
      else if (a === 'buypot') g.send({ t: 'buypot' }); else if (a === 'logout') location.reload(); else if (a === 'look') { this.editLook = null; this.open('look'); return; } else if (a === 'dllog') g.downloadLog();
      if (['equip', 'unequip', 'sell', 'buy'].includes(a)) this.sel = null; this.hideTip();
    });
    const T = g.trade, jwOf = () => { const o = {}; B.querySelectorAll('[data-trj]').forEach(el => o[el.dataset.trj] = +el.value || 0); return o; }, setOffer = (ids, gold) => g.send({ t: 'tr_set', items: ids, gold, jw: B.querySelector('[data-trj]') ? jwOf() : T && T.mine.jw });
    B.querySelectorAll('[data-ti]').forEach(el => { const it = this.inv.inv.filter(x => !T || !T.mine.items.some(y => y.id === x.id))[+el.dataset.ti];
      el.onclick = () => { if (T && it) setOffer([...T.mine.items.map(i => i.id), it.id], T.mine.gold); };
      el.onmouseenter = e => it && this.showTip(this.itemHTML(it, false), e); el.onmouseleave = () => this.hideTip(); });
    B.querySelectorAll('[data-to]').forEach(el => { const me = el.dataset.to[0] === 'm', i = +el.dataset.to.slice(1), it = T && (me ? T.mine : T.theirs).items[i];
      el.onclick = () => { if (me && T) setOffer(T.mine.items.filter((_, k) => k !== i).map(x => x.id), T.mine.gold); };
      el.onmouseenter = e => it && this.showTip(this.itemHTML(it, !me), e); el.onmouseleave = () => this.hideTip(); });
    B.querySelectorAll('[data-tr]').forEach(el => el.onclick = () => {
      const a = el.dataset.tr; if (!T) return;
      if (a === 'gold') setOffer(T.mine.items.map(i => i.id), +B.querySelector('#trgold').value || 0);
      else if (a === 'lock') g.send({ t: 'tr_lock' }); else if (a === 'conf') g.send({ t: 'tr_conf' }); else if (a === 'cancel') this.close();
      this.hideTip();
    });
    B.querySelectorAll('[data-pa]').forEach(el => el.onclick = () => {
      const a = el.dataset.pa, n = el.dataset.n;
      if (a === 'refresh') return g.send({ t: 'plist' });
      if (a === 'pchat') { this.close(); return g.openChat('p'); }
      if (a === 'duel') return g.send({ t: 'duel', to: n });
      if (a === 'arena') { this.close(); return g.send({ t: 'arena' }); }
      if (a === 'arenaeq') { this.close(); return g.send({ t: 'arena', eq: 1 }); }
      if (a === 'whisper') { this.close(); g.openChat('w'); $('#chatto').value = n; return; }
      g.send({ t: a, name: n }); if (a === 'ptp') this.close(); setTimeout(() => g.send({ t: 'plist' }), 300);
    });
    B.querySelectorAll('[data-adm]').forEach(el => el.onclick = () => {
      const a = el.dataset.adm, n = this.admSel, v = id => B.querySelector(id)?.value;
      if (a === 'view') { this.admSel = el.dataset.n; this.render(); return; }
      if (a === 'refresh') return g.send({ t: 'adm_list' });
      if (a === 'log') return g.send({ t: 'adm_log' });
      if (a === 'logclose') { this.admLog = null; return this.render(); }
      if (a === 'logdl') return g.saveText(`BabaMasallari_sunucu_gunluk_${new Date().toISOString().slice(0, 16).replace(/[T:]/g, '-')}.txt`, this.admLog || '');
      if (a === 'say') return g.send({ t: 'adm_say', text: v('#admsay'), big: 1 });
      if (a === 'gold' || a === 'ungold') return g.send({ t: 'adm_gold', name: n, amt: (a === 'gold' ? 1 : -1) * +v('#admamt') });
      if (a === 'lvl') return g.send({ t: 'adm_lvl', name: n, lvl: +v('#admlvl') });
      if (a === 'showpw') { const b = B.querySelector('#admpw'); b.textContent = b.textContent === '••••••' ? (b.dataset.pw || '(bilinmiyor — oyuncu bir kez girince görünür)') : '••••••'; return; }
      if (a === 'acct') { const nn = v('#admnn').trim(), np = v('#admnp'); if (np && np.length < 4) return alert('Şifre en az 4 karakter'); if (nn && nn !== n) this.admSel = nn; return g.send({ t: 'adm_acct', name: n, nn, np }); }
      if (a === 'del' && !confirm(n + ' kalıcı olarak silinsin mi?')) return;
      if (a === 'resetpw' && !confirm(n + ' şifresi sıfırlansın mı?')) return;
      if (a === 'unbind' && !confirm(n + ' başka bir cihazdan girebilsin mi? (ilk girdiği cihaza yeniden bağlanır)')) return;
      g.send({ t: 'adm_' + a, name: n }); if (a === 'tp') this.close();
    });
    B.querySelectorAll('[data-gamble]').forEach(el => el.onclick = () => g.send({ t: 'gamble', slot: el.dataset.gamble }));
    B.querySelectorAll('[data-rg]').forEach(el => el.onclick = () => { g.send({ t: 'rgate', r: +el.dataset.rg }); this.close(); });
    B.querySelectorAll('[data-wp]').forEach(el => el.onclick = () => { const z = el.dataset.wp, sel = B.querySelector(`[data-tier="${z}"]`); const us = B.querySelector('#usesig'); this.useSig = us && us.checked; g.send({ t: 'portal', zone: z, tier: sel ? +sel.value : 0, sigil: this.useSig ? 1 : 0 }); this.close(); });
    B.querySelectorAll('[data-acc]').forEach(el => el.onclick = () => {
      if (el.dataset.acc === 'show') { const b = B.querySelector('#pwshow'); b.textContent = b.textContent === '••••••' ? (b.dataset.pw || '-') : '••••••'; return; }
      const nn = B.querySelector('#accname').value.trim(), np = B.querySelector('#accpass').value, old = B.querySelector('#accold').value;
      if (!nn && !np) { this.acctErr = 'Yeni ad ya da yeni şifre girin'; return this.render(); }
      if (np && np.length < 4) { this.acctErr = 'Şifre en az 4 karakter olmalı'; return this.render(); }
      if (!old) { this.acctErr = 'Mevcut şifreyi girin'; return this.render(); }
      g.send({ t: 'acct', name: nn, pass: np, old });
    });
    B.querySelectorAll('[data-autosell]').forEach(el => el.onclick = () => g.send({ t: 'autosell', r: +el.dataset.autosell }));
    B.querySelectorAll('[data-set]').forEach(el => el.onclick = () => { g.setSetting(el.dataset.set, +el.dataset.val); this.render(); });
    B.querySelectorAll('[data-rng]').forEach(el => el.oninput = () => g.setSetting(el.dataset.rng, +el.value));
  }
  // ---------- tooltip ----------
  itemHTML(it, compare) {
    const rcol = it.set ? D.SET_COLOR : it.exc ? D.EXC_COLOR : rc(it.rarity);
    let h = `<div class="th" style="--rc:${rcol}">${itemIcon(it)}<div><div class="n" style="color:${it.set ? D.SET_COLOR : it.exc ? D.EXC_COLOR : rc(it.rarity)}">${esc(it.name)}${it.up ? ' +' + it.up : ''}</div><div class="ty">${it.anc && it.ow != null ? 'Kadim ' : ''}${it.set ? 'Antik Set' : it.exc ? 'Mükemmel' : D.RARITY[it.rarity].name} ${it.base && it.slot !== 'wings' && it.slot !== 'pet' ? it.base : D.SLOT_NAME[it.slot]} • Eşya Sv ${it.ilvl}</div></div></div>`;
    { const rq = D.itemReq(it), st = this.inv?.st; if (rq) h += Object.entries(rq).map(([k, v]) => `<div style="color:${(st?.[k] || 0) >= v ? '#9a9' : '#f55'};font-size:calc(12px*var(--ys,1))">Gereken ${D.STAT_NAME[k]}: ${v}</div>`).join(''); if (it.luck) h += '<div style="color:#8cf">+Şans (Kritik +%5, yükseltme şansı +%25)</div>'; if (it.skill) h += '<div style="color:#8cf">+Beceri (Hasar +%10)</div>'; }
    if (it.slot === 'wings') { const W = D.WING_STAT[it.tier || 1]; h += `<div class="bs">${it.tier}. seviye kanat</div><div class="af">+%${W.dmg + (it.up || 0) * 2} Hasar</div><div class="af">%${W.abs + (it.up || 0)} Hasar emme</div><div class="af">+${W.hp + (it.opt || 0) * 25} Can</div>`; }
    if (it.slot === 'pet' && D.PETS[it.base]) { const P = D.PETS[it.base], L = D.bondLv(it), x = it.px || 0, n0 = 12 * L * L, n1 = 12 * (L + 1) ** 2, [t0, ...tr] = P.d.split(/ (?=Bağ \d+:)/); h += `<div class="af">${t0}</div><div class="bnd"><b>Bağ ${L}</b><i><u style="width:${L >= 20 ? 100 : Math.round((x - n0) / (n1 - n0) * 100)}%"></u></i><small>${L >= 20 ? 'en yüksek' : `${n1 - x} öldürme`}</small></div>` + tr.map(t => { const k = +t.match(/\d+/)[0]; return `<div class="af" style="opacity:${L >= k ? 1 : .5}">${L >= k ? '✔' : '🔒'} ${t}</div>`; }).join(''); }
    const um = D.upMul(it);
    if (it.dmg) h += `<div class="bs"><b>${Math.round(it.dmg[0] * um)}–${Math.round(it.dmg[1] * um)}</b> Hasar</div>`;
    if (it.armor) h += `<div class="bs"><b>${Math.round(it.armor * um)}</b> Zırh</div>`;
    for (const a of it.aff) h += `<div class="af${D.IZ_AFF[a.k] ? ' iz' : ''}">${D.affixText({ k: a.k, v: D.IZ_AFF[a.k]?.flat ? a.v : Math.round(a.v * um * 10) / 10 }, this.g.cls)}</div>`;
    if (it.opt) h += `<div class="af" style="color:#7fd4ff">Ek seçenek: +${it.opt * 4} ${it.slot === 'weapon' ? 'Hasar' : it.slot === 'wings' ? '(Can)' : 'Zırh'}</div>`;
    if (it.exc) h += it.exc.map(k => `<div class="af" style="color:${D.EXC_COLOR}">${D.EXC_INFO[k].n}</div>`).join('');
    if (it.leg) { const G = D.LEGENDS[it.leg], b = G.usta && this.inv ? D.barOf(this.inv, this.g.cls).includes(G.sk) : 0; h += G.usta ? `<div class="lg us">${D.skIcon(G.sk)}<b>${D.SKILLS[G.sk].name}</b><span>${G.d}</span><small>${G.cls !== this.g.cls ? D.CLASSES[G.cls].name + ' becerisi' : b ? 'Bu beceri çubuğunda' : 'Bu beceri çubuğunda değil'}</small></div>` : `<div class="lg">✦ ${G.d}</div>`; if (G.sk && G.cls === this.g.cls && this.inv) h += D.barOf(this.inv, this.g.cls).includes(G.sk) ? this.uyumYaz(G.sk, it.leg, it.slot) : G.usta ? '' : `<div class="uy yok">${D.SKILLS[G.sk].name} çubuğunda değil: uyum vermez</div>`; }
    if (it.slot === 'weapon' && it.rarity >= 3) { const a = D.awakeLv(it), k = it.k || 0, n = D.AWAKE[a + 1]; h += `<div class="aw"><b>${D.AWAKE_N[a]}</b> <small>${n ? `${k} / ${n} can` : `${k} can`}</small><div class="awb">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= a ? 'on' : ''}" style="--p:${i === a + 1 ? Math.round((k - D.AWAKE[a]) / (n - D.AWAKE[a]) * 100) : 0}%"></i>`).join('')}</div>${a ? `<div class="ok">${D.AWAKE_D[a]}</div>` : ''}${n ? `<div>Sıradaki: ${D.AWAKE_D[a + 1]}</div>` : ''}</div>`; }
    if (it.comp && D.COMPS[it.comp]) h += `<div style="color:${D.COMPS[it.comp].c}">🧩 ${D.COMPS[it.comp].n}: ${D.bonusText(D.COMPS[it.comp].b)}</div>`;
    if (it.set && D.SETS[it.set]) { const S = D.SETS[it.set], n = D.setCounts(this.inv?.eq)[it.set] || 0; h += `<div style="color:${D.SET_COLOR};margin-top:4px">◆ ${S.n} (${n}/5 kuşanılı)</div>` + [2, 3, 5].map(k => `<div style="color:${n >= k ? D.SET_COLOR : '#667'};font-size:calc(12px*var(--ys,1))">(${k}) ${D.setBonusText(S.b[k])}</div>`).join(''); }
    if (it.ow != null && D.OWNERS[it.ow]) h += `<div class="fl">${D.OWNERS[it.ow][1]}</div>`;
    h += `<div class="v">Değer: ${D.itemValue(it)} 💰</div>`;
    if (compare && this.inv) {
      const g = this.g, base = { cls: g.cls, race: g.race, lvl: this.inv.lvl, para: this.inv.para, eq: this.inv.eq, st: this.inv.st, skills: this.inv.skills }, s0 = D.computeStats(base);
      // V30: özellik özellik fark; iki yüzük yuvası ayrı ayrı; efsanevi güç en üstte
      const E = this.inv.eq, YS = it.slot !== 'ring' ? [it.slot] : !E.ring1 ? ['ring1'] : !E.ring2 ? ['ring2'] : ['ring1', 'ring2'], hz = o => o && o.leg && D.LEGENDS[o.leg] ? D.LEGENDS[o.leg].n : '';
      for (const sl of YS) {
        const s1 = D.computeStats({ ...base, eq: { ...E, [sl]: it } }), L = [], df = (n, a, b, y) => { const d = y ? Math.round((b - a) * 10) / 10 : Math.round(b - a); if (d) L.push([Math.abs(d) / Math.max(1, Math.abs(a)), `<span class="${d > 0 ? 'up1' : 'dn1'}">${d > 0 ? '▲ +' : '▼ '}${String(d).replace('.', ',')} ${n}</span>`, d > 0]); };
        df('Güç', s0.power, s1.power); df('Can', s0.maxHp, s1.maxHp); df('Zırh', s0.armor, s1.armor); const T = L.splice(0);
        for (const k in D.AFFIXES) { if (k === 'hp' || k === 'armor' || typeof s0[k] !== 'number' || typeof s1[k] !== 'number') continue; df(D.AFFIXES[k].n.replace(/^[+%\-]*\{v\}%?\s*/, '').replace(/\{v\}/g, '').trim(), s0[k], s1[k], !D.AFFIXES[k].int); }
        const g0 = hz(E[sl]), g1 = hz(it); L.sort((x, y) => y[2] - x[2] || y[0] - x[0]);
        h += `<div class="cmp"><b>${YS.length > 1 ? (sl === 'ring1' ? '1. yüzüğün' : '2. yüzüğün') + ' yerine' : 'Kuşanılırsa'}:</b> ${g0 !== g1 ? (g1 ? `<span class="up1">▲ Güç: ${g1}</span> ` : '') + (g0 ? `<span class="dn1">▼ Güç gider: ${g0}</span> ` : '') : ''}${T.concat(L.slice(0, 8)).map(q => q[1]).join(' ') || 'değişiklik yok'}</div>`;
      }
    }
    return h;
  }
  /** v29.1 uyum satırı: k becerisine bağlı takılı farklı efsanevi eşya sayısı ve verdiği güç; yeni = üstünde olmayan efsanenin katacağı */
  uyumYaz(k, yeni, yer) { const st = this.inv?.stats, n = st?.uy?.[k] || 0, c = this.g.cls, y = m => Math.round(D.uyum(m, c, k) * 100), M = Math.min(4, Object.values(D.LEGENDS).filter(q => q.sk === k).length), ek = yeni && !st?.legs?.[yeni] && n < M && !(yer && [].concat(yer === 'ring' ? (this.inv.eq.ring1 && this.inv.eq.ring2 ? 'ring1' : []) : yer).some(q => D.LEGENDS[this.inv.eq[q]?.leg]?.sk === k)) ? 1 : 0; /* çıkacak eşya aynı beceriye bağlıysa sayı artmaz */ if (!n && !ek) return ''; return `<div class="uy">${'◆'.repeat(Math.min(M, n))}${ek ? '<i>◆</i>' : ''}${'◇'.repeat(M - Math.min(M, n) - ek)} Uyum: <b>${D.SKILLS[k].name}${n ? ` +%${y(n)}` : ''}</b>${ek ? ` <i>takarsan +%${y(n + 1)}</i>` : ''}</div>`; }
  skillTip(i, e) { const k = D.barOf(this.inv, this.g.cls)[i], sk = D.SKILLS[k]; if (!sk) return; const ul = this.inv?.stats?.legs?.["u_" + k] && D.LEGENDS["u_" + k]; this.showTip(`<div class="n" style="color:#f0c878">${sk.name}</div><div>${D.T27[sk.type] ? `<b class="t27">${D.T27[sk.type]}</b> ` : ''}${sk.desc}</div>${sk.cost ? `<div class="ty">Bedel: ${sk.cost}</div>` : ''}${sk.cd ? `<div class="ty">Bekleme: ${sk.cd} sn</div>` : ''}${ul ? `<div class="lg">✦ ${ul.d}</div>` : ''}${this.uyumYaz(k)}`, e); }
  showTip(html, e) { const t = $('#tip'); t.innerHTML = html; t.classList.remove('hidden'); t.style.zoom = 1; const mh = innerHeight - 24, th = t.offsetHeight; if (th > mh) t.style.zoom = mh / th; /* v29: büyük yazıda kart ekrandan taşmaz */ if (e) this.placeTip(e.clientX, e.clientY); }
  placeTip(x, y) { const t = $('#tip'), r = t.getBoundingClientRect(); t.style.left = Math.min(innerWidth - r.width - 8, x + 16) + 'px'; t.style.top = Math.min(innerHeight - r.height - 8, y + 12) + 'px'; }
  hideTip() { $('#tip').classList.add('hidden'); }
}
export function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
