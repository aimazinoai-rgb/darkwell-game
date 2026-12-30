// Prosedürel ses motoru + kullanıcı ses paketi (sounds/ klasörü) desteği
// v13: 0 A.D. orkestra parçaları eklendi (CC-BY-SA 3.0, Omri Lahav vd.)
// v17.4: zindan/ova/cehennemde ilahi-Kelt (0 A.D.) parçalar çıkarıldı; karanlık ortam + Flare karanlık temaları
import { voKey } from '../shared/vo.js';
import { YER, BOSS_MUZ, BOSS_YAT, KARISIM, muzKaz, vurusAd, sinir, Tekrar } from './yer33.js'; // İş 2: her mekânın yatağı, tekilleri, yankısı ve parçaları tek tabloda
const YAK = ['yatK', 'davK'], ADIM = 1, BOLGE = /^(t_|ad_|ir_|m_|ma_)/, TEL = matchMedia('(pointer:coarse)').matches;
const DRY = /^(ad_|ir_|m_|ma_|i_|c_|k_|ceset|hit|swing|step|v_|crit|metal|bash|pickup|drop|gold|ui|potpick)/; // sık sesler yankısız (yankı kuyrukları üst üste binip uğultu yapıyordu)
/** veride adı geçip kendi kaydı olmayan beceri sesleri → en yakın gerçek kayıt */
const ES = { teleport: 'shroud', shadowstep: 'shroud', bats: 'shroud', rend: 'k_rend', frostnova: 'frost', vault: 'dash', dashingstrike: 'dash', corpse: 'summon', deathnova: 'i_death', shieldbash: 's_kalkan', fallingsword: 'slam', punish: 'i_holy', consecrate: 's_tas', waveoflight: 'c_holy', fists: 'bash', bloodslash: 'c_blood', bloodlance: 'c_blood', bloodbath: 'i_blood', monsoon: 'bolt', wavecut: 'whirl', tempestrush: 'whirl', whirlpool: 'poison', cloud: 'poison', wolves: 'k_wolf', entangle: 'k_roots' };
export class Sound {
  /** v29 ses önceliği. 3: kaçırılırsa oyuncunun canı yanar (uyarı, boss, kendi yaran, efsane); 1: kalabalık; 2: geri kalan (beceriler, ganimet) */
  onem(n) { return /^(roar|gv_(?!step)|hurt$|death$|legend|essiz|levelup|horn)/.test(n) ? 3 : /^(v_|hit|m_|ma_|mdie|mgrowl|rattle|bonedie|ad_|bash|urnbreak|k_wet$|k_meat|k_bone$|ceset|metal$)/.test(n) ? 1 : 2; }
  /** önemli ses çalarken kalabalık kanalı kısılır, sonra geri gelir */
  acYol(sn = .5) { const t = this.ctx.currentTime, g = this.dol.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.34, t, .03); g.setTargetAtTime(1, t + sn, .22); if (!(this._sus30 > t)) for (const k of YAK) { const y = this[k].gain; y.cancelScheduledValues(t); y.setTargetAtTime(.4, t, .04); y.setTargetAtTime(1, t + sn, .3); } }
  constructor() { this.ctx = null; this.samples = {}; this.vol = { master: .8, music: .5, sfx: .9 }; this.lx = 0; this.ly = 0; this.combat = 0; this.music = null; this.tekrar = new Tekrar(); this.yerK = null; this.kar = [0, 0, 1]; }
  init() {
    if (this.ctx) { this.ctx.resume(); return; }
    const C = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = C.createGain(); this.master.gain.value = this.vol.master;
    const comp = C.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 3; comp.attack.value = .004; comp.release.value = .2;
    // İş 2: son bekçi. Tarayıcının sıkıştırıcısı kendi kazancını eklediği için ardından geri alınır: sakin ses ve konuşma aynı düzeyde kalır, yalnız tepe tutulur
    const bek = C.createDynamicsCompressor(), son = C.createGain(); bek.threshold.value = -5; bek.knee.value = 0; bek.ratio.value = 20; bek.attack.value = .001; bek.release.value = .09; son.gain.value = .72; this.master.connect(comp).connect(bek).connect(son).connect(C.destination);
    // v17 efekt kanalı eşitleme: 80 Hz altı kesilir, 300 Hz çamuru -4 dB, netlik (3,5 kHz) +2 dB
    const hp = C.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = matchMedia('(pointer:coarse)').matches ? 62 : 34; const mud = C.createBiquadFilter(); mud.type = 'peaking'; mud.frequency.value = 300; mud.Q.value = 1; mud.gain.value = -2;
    const pres = C.createBiquadFilter(); pres.type = 'peaking'; pres.frequency.value = 3500; pres.Q.value = .8; pres.gain.value = 2;
    this.sfx = C.createGain(); this.sfx.gain.value = this.vol.sfx; this.sfx.connect(hp).connect(mud).connect(pres).connect(this.master); this.efk = C.createGain(); this.efk.connect(this.sfx);
    this.dol = C.createGain(); this.dol.connect(this.efk); this.dol.gain.value = 1; this._ca = []; // v29 kalabalık kanalı
    this.ambK = C.createGain(); this.ambK.connect(this.sfx); this.yatK = C.createGain(); this.yatK.connect(this.sfx); // mekân yatağı ve savaş yatağı ayrı kısılır
    this.mus = C.createGain(); this.mus.gain.value = this.vol.music; this.mus.connect(this.master); this.musK = C.createGain(); this.musK.connect(this.mus); this.davK = C.createGain(); this.davK.connect(this.musK); this.musK.gain.value = this.ambK.gain.value = 0;
    this.rev = C.createConvolver(); this.rev.buffer = this.ir(1.3, 2.8); this.revG = C.createGain(); this.revG.gain.value = .12;
    this.rev.connect(this.revG).connect(this.master);
    this.musRev = C.createConvolver(); this.musRev.buffer = this.ir(5, 1.6); const mr = C.createGain(); mr.gain.value = .18; this.musRev.connect(mr).connect(this.mus);
    this.loadSamples();
    this.heat = 0; this.heatT = 0;
    setInterval(() => this.war(), 100); { const k = this.yerK; this.yerK = null; if (k) this.yer(k); }
  }
  setVol(k, v) { this.vol[k] = v; if (!this.ctx || k === 'vo') return; ({ master: this.master, music: this.mus, sfx: this.sfx })[k].gain.value = v; }
  ir(sec, decay) {
    const C = this.ctx, len = C.sampleRate * sec, b = C.createBuffer(2, len, C.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay) * (i < 300 ? i / 300 : 1); }
    return b;
  }
  /** önce savaş çekirdeği (snd3), sonra kalanı; kayıt indiği an çalınabilir. Bellek: telefonda ad başına 6 kayıt, kalanı çaldıkça değişir (renew) */
  async loadSamples() {
    fetch('assets/vo/index.json').then(r => r.ok ? r.json() : null).then(j => { this.voL = j && new Set(j); }).catch(() => { });
    const ad = f => f.replace(/\.(ogg|mp3|wav|m4a)$/i, '').replace(/_\d+$/, '').toLowerCase(), al = async u => { for (let i = 0; i < 3; i++) { try { const r = await fetch(u); if (r.ok) return await r.json(); } catch { } { await new Promise(r => setTimeout(r, 900 * (i + 1))); } } return null; };
    const [dort, yeni, eski, havuz] = await Promise.all([al('assets/snd4/manifest.json'), al('assets/snd3/manifest.json'), al('assets/snd/manifest.json'), al('assets/snd2/pool30.json')]), P = this.pool = {}, D = {}, N = matchMedia('(pointer:coarse)').matches ? 6 : 10, V = this.v30 = new Set();
    for (const f of yeni || []) { const k = ad(f); if (k === 'yatak' || k === 'davul') continue; V.add(k); (P[k] ||= []).push('assets/snd3/' + f); }
    for (const f of eski || []) { const k = ad(f); if (!V.has(k) && k !== 'step') (P[k] ||= []).push('assets/snd/' + f); }
    const T = this.tekP = {}; for (const f of dort || []) { const k = ad(f); (BOLGE.test(k) ? T[k] ||= [] : P[k] ||= []).push('assets/snd4/' + f); } /* bölge sesleri yalnız o bölgedeyken bellekte durur */ this.tekYukle();
    for (const k in P) { D[k] = P[k].slice(0, N); if (havuz?.[k] && !V.has(k)) P[k].push(...havuz[k].map(n => `assets/snd2/${k}_${n}.ogg`)); if (P[k].length <= D[k].length) delete P[k]; }
    const on = k => /^(hit|hitbone|metal|k_wet|k_meat|swing|hurt|ui|bash|uy_yer|drop|gold)$/.test(k) ? 0 : V.has(k) ? 1 : 2, S = this.samples, Q = Object.entries(D).flatMap(([k, L]) => L.map((u, i) => [on(k) * 100 + i, k, u])).sort((a, b) => a[0] - b[0]);
    const isci = async () => { for (let q; (q = Q.shift());) for (let i = 0; i < 2; i++) { try { const b = await this.ctx.decodeAudioData(await (await fetch(q[2])).arrayBuffer()); (S[q[1]] ||= []).push(b); break; } catch { } } };
    await Promise.all(Array.from({ length: 8 }, isci));
    // kullanıcının kendi paketi (/sounds) aynı adı ezer
    try { const L = await (await fetch('/sounds/manifest.json')).json(), mine = {}; await Promise.all(L.map(async f => { try { (mine[ad(f)] ||= []).push(await this.ctx.decodeAudioData(await (await fetch('/sounds/' + encodeURIComponent(f))).arrayBuffer())); } catch { } })); for (const k in mine) delete P[k]; Object.assign(S, mine); } catch { }
  }
  // ---------- düşük seviye yardımcılar ----------
  /** V30 uzaktan gelen ses: duvarların ardından boğuk ve uzun yankılı; yönü var, yeri yok */
  uzak(name, vol = .3, pan = Math.random() * 1.6 - .8, hz = 900, hiz = 1) {
    const C = this.ctx, A = this.samples[name]; if (!C || C.state !== 'running' || !A || !A.length || this._sus30 > C.currentTime) return false;
    if (!this._uzR) { this._uzR = C.createConvolver(); const Y = YER[this.yerK]?.yan || [2, 2]; this._uzR.buffer = this.ir(Y[0] * 1.5, Y[1] * .8); /* uzak ses o yerin boşluğunda çınlar */ this._uzR.connect(this.sfx); }
    const s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(), p = C.createStereoPanner(), k = C.createGain(); s.buffer = A[this.tekrar.sec(name, A.length)]; s.playbackRate.value = hiz * (.9 + Math.random() * .16); f.type = 'lowpass'; f.frequency.value = hz; g.gain.value = vol; p.pan.value = pan; k.gain.value = .3;
    s.connect(f).connect(g).connect(p); p.connect(this._uzR); p.connect(k).connect(this.sfx); s.start(); s.onended = () => { p.disconnect(); k.disconnect(); }; return true;
  }
  /** sessizlik: müzik, ortam ve savaş yatağı sn boyunca susar (boss kapısı, Avcı'nın ardından); kendi adımın ve yankın kalır */
  sus(sn) { const C = this.ctx; if (!C) return; const t = C.currentTime; this._sus30 = t + sn; this.heatT = 0; for (const k of ['musK', 'ambK', ...YAK]) { const g = this[k].gain; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, .28); } this.kar = [0, 0, 1]; this._susB = 1; }
  /** kanal dengesi: sakin gezinti kısık ve mekân önde, sürü yüksek, boss en yüksek; geçişler yumuşak */
  karis() {
    const t = this.ctx.currentTime; if (this._sus30 > t) return; if (this._susB) { this._susB = 0; for (const k of YAK) this[k].gain.setTargetAtTime(1, t, .3); this.susBitti?.(); }
    const h = Math.max(0, Math.min(1, (this.heat - .08) / .4)), S = KARISIM.sakin, B = this.musicKind === 'boss' ? KARISIM.boss : KARISIM.suru, k = this.musicKind === 'boss' ? 1 : h;
    [['musK', 0], ['ambK', 1], ['efk', 2]].forEach(([n, i]) => { const v = S[i] + (B[i] - S[i]) * k; if (Math.abs(v - this.kar[i]) < .02) return; this.kar[i] = v; this[n].gain.setTargetAtTime(v, t, v > this[n].gain.value ? .5 : 1.4); });
  }
  /** mekân değişimi: yatak, tekiller, yankı ve (boss yoksa) müzik o yerin olur; eskisi yumuşak geçişle bırakılır */
  yer(k, kind, gerek) {
    if (!YER[k]) return; if (gerek) { this.gerekL = gerek; if (this.yerK === k) this.tekYukle(); } const bos = kind && this.musicKind === 'boss'; if (kind) this.musicKind = kind; if (this.yerK === k && !bos && (this.music || !this.ctx)) return; this.yerK = k; if (!this.ctx) return; const Y = YER[k]; this.tekYukle(); this.yatak(BOSS_YAT[this.bossTur] && this.musicKind === 'boss' ? BOSS_YAT[this.bossTur] : Y.yat);
    if (this._uzR) { const u = this._uzR; this._uzR = null; setTimeout(() => u.disconnect(), 6000); } const C = this.ctx, r = C.createConvolver(), g = C.createGain(), e = [this.rev, this.revG], t = C.currentTime; r.buffer = this.ir(Y.yan[0], Y.yan[1]); g.gain.value = 0; r.connect(g).connect(this.master); g.gain.setTargetAtTime(Y.yan[2], t, .4); this.rev = r; this.revG = g; e[1].gain.setTargetAtTime(0, t, .4); setTimeout(() => { e[0].disconnect(); e[1].disconnect(); }, 5000);
    if (this.musicKind && this.musicKind !== 'boss') this.streamMusic(this.musicKind);
  }
  /** bölge sesleri (tekiller, o zeminin adımları, oradaki düşmanların malzemesi) bölgeyle çözülür, gerekmeyen bellekten atılır */
  async tekYukle() {
    const T = this.tekP, no = this._ty = (this._ty || 0) + 1; if (!T || !this.yerK || !this.ctx) return; const L = [...(this.gerekL || []), ...YER[this.yerK].tek.map(q => q[0]).filter(n => T[n])], G = new Set(L), M = TEL ? 5 : 8; for (const n in this.samples) if (T[n] && !G.has(n)) delete this.samples[n];
    for (let i = 0; i < M; i++) for (const n of G) { const u = T[n]?.[i]; if (!u || (this.samples[n]?.length || 0) > i) continue; try { const b = await this.ctx.decodeAudioData(await (await fetch(u)).arrayBuffer()); if (this._ty !== no) return; (this.samples[n] ||= []).push(b); } catch { } }
  }
  yatak(ad) { if (this.amb?.k === ad) return; const e = this.amb?.o; if (e) this.birak(e); const o = this.akis('assets/music/' + ad + '.ogg', 1, true); o.g.connect(this.ambK); this.amb = { k: ad, o }; }
  duck(c) { if (!this.ctx || this._vo?.s || this._sus30 > this.ctx.currentTime) return; this.mus.gain.setTargetAtTime(this.vol.music * (1 - .45 * Math.min(1, c)), this.ctx.currentTime, .6); } // savaşta müzik kısılır
  out(x, y, vol = 1, dry = false, yol = this.efk) {
    const C = this.ctx, g = C.createGain(); let v = vol;
    if (x !== undefined) { const d = Math.hypot(x - this.lx, y - this.ly); v *= Math.max(0, 1 - d / 34) ** 1.5; if (v < .01) return null; const p = C.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, (x - this.lx) / 18)); g.connect(p).connect(yol); if (!dry) p.connect(this.rev); }
    else { g.connect(yol); if (!dry) g.connect(this.rev); }
    g.gain.value = v; return g;
  }
  /** v25: çalınan kayıt, geniş havuzdan (assets/snd2) yeni bir kayıtla değişir: aynı sesi iki kez duymazsın, bellekteki kayıt sayısı sabit kalır */
  renew(name, arr, i) { const L = this.pool && this.pool[name], t = performance.now(); if (!L || this._rn || t - (this._rt || 0) < 450) return; this._rn = 1; this._rt = t;
    fetch(L[Math.random() * L.length | 0]).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => this.ctx.decodeAudioData(b)).then(b => { arr[i] = b; }).catch(() => { }).finally(() => { this._rn = 0; }); }
  /** v27 seslendirme: metnin kaydı varsa çalar. ch 'baba' anlatıcı (sıraya girer), 'boss' öncekini keser, 'sahne' her şeyi keser */
  vo(text, ch = 'baba', x, y) {
    if (!this.ctx || !this.voL || !text) return false; const k = voKey(String(text).trim()); if (!this.voL.has(k)) return false; const N = this._vo ||= { q: [] }, t = this.ctx.currentTime; if (this._voT?.[k] > t - (ch === 'baba' ? 25 : 6) && ch !== 'sahne') return true; (this._voT ||= {})[k] = t;
    if (ch === 'baba' && N.s) { if (N.q.length < 2) N.q.push([k, ch, x, y]); return true; } if (ch !== 'baba') { N.q = []; this.voStop(); } this.voPlay(k, ch, x, y); return true;
  }
  voStop() { const N = this._vo; if (!N) return; N.id = (N.id || 0) + 1; if (N.s) { const { s, g } = N; N.s = null; g.gain.setTargetAtTime(0, this.ctx.currentTime, .06); setTimeout(() => { try { s.stop(); } catch { } }, 260); } this.voDuck(0); }
  voDuck(on) { const t = this.ctx.currentTime; this.mus.gain.setTargetAtTime(this.vol.music * (on ? .38 : 1), t, on ? .12 : .7); this.sfx.gain.setTargetAtTime(this.vol.sfx * (on ? .72 : 1), t, on ? .12 : .5); }
  async voPlay(k, ch, x, y) {
    const N = this._vo, id = N.id = (N.id || 0) + 1, C = this._voC ||= new Map(); N.s = N.s || null; let b = C.get(k); if (!b) { try { b = await this.ctx.decodeAudioData(await (await fetch('assets/vo/' + k + '.ogg')).arrayBuffer()); } catch { return; } C.set(k, b); if (C.size > 10) C.delete(C.keys().next().value); } if (N.id !== id) return;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; let v = this.vol.vo ?? 1; if (ch === 'boss' && x != null) v *= Math.max(.35, 1.1 - Math.hypot(x - this.lx, y - this.ly) / 40); g.gain.value = v * 1.15; s.connect(g); g.connect(this.master); if (ch === 'boss') { const r = this.ctx.createGain(); r.gain.value = .5; g.connect(r); r.connect(this.musRev); }
    N.s = s; N.g = g; this.voDuck(1); s.onended = () => { g.disconnect(); if (N.s !== s) return; N.s = null; const n = N.q.shift(); if (n) this.voPlay(...n); else this.voDuck(0); }; s.start();
  }
  sample(name, x, y, vol = 1, benim = 0) {
    const arr = this.samples[name]; if (!arr || !arr.length) return false; if (this.v30?.has(name)) vol *= .46; /* pişmiş kayıtlar tam seviyede: dövüşte tepe payı kalsın */ const pr = benim ? 2 : this.onem(name), kal = this._ca; if (pr < 3 && !this.tekrar.izin(benim ? 'ben:' + name : name, this.ctx.currentTime, benim ? 9 : sinir(name))) return true; /* İş 2: ses başına saniye sınırı */ vol *= .86 + Math.random() * .24; /* v29: aynı anda en çok 20 efekt; doluysa kalabalık sesi hiç girmez, daha önemlisi en eski kalabalık sesinin yerini alır */ if ((this._sN || 0) >= 20) { if (pr === 1) return true; const e = kal.shift(); if (e) { const t = this.ctx.currentTime; e.g.gain.setTargetAtTime(0, t, .02); try { e.s.stop(t + .09); } catch { } } else if (pr === 2 && vol < .7) return true; } if (pr === 1) vol /= Math.sqrt(1 + kal.length / 7); const g = this.out(x, y, vol, DRY.test(name), pr === 1 ? this.dol : this.efk); if (!g) return true;
    // aynı anda en çok 9 canavar sesi / aynı ses 60 ms içinde tekrar etmez (kalabalıkta kulak tırmalamasın)
    const now = this.ctx.currentTime, voice = name[0] === 'v' && name[1] === '_'; this._last ||= {}; if (now - (this._last[name] || 0) < .06) { g.disconnect(); return true; } this._last[name] = now;
    if (voice && (this._vN || 0) >= 9) { g.disconnect(); return true; }
    const si = this.tekrar.sec(name, arr.length); /* aynı kayıt arka arkaya gelmez; son yarısı torbada bekler */ const s = this.ctx.createBufferSource(); s.buffer = arr[si]; this.renew(name, arr, si); s.playbackRate.value = .92 + Math.random() * .16; s.connect(g); this._sN = (this._sN || 0) + 1; const kay = pr === 1 ? { s, g } : null; if (kay) kal.push(kay); if (pr === 3 && g.gain.value > .12) this.acYol(Math.min(1.1, s.buffer.duration * .6)); s.addEventListener('ended', () => { this._sN--; g.disconnect(); if (kay) { const i = kal.indexOf(kay); if (i >= 0) kal.splice(i, 1); } }); if (voice) { this._vN = (this._vN || 0) + 1; s.onended = () => this._vN--; } s.start(); return true;
  }
  /** v29 tehlike işareti: yerdeki halka dolarken yükselen boğuk uğultu, düşmeden hemen önce kesilir. t: süre, w: 0-1 ağırlık */
  /** tehlike sesi: saldırının malzemesinden (taş, ateş, buz, şimşek, irin) gerçek kayıt; tam vuruş anında doruğa çıkıp kesilir. sn: kalan süre, w: 0-1 ağırlık, c: renk */
  uyari(x, y, sn, w, c = 0) {
    if (!this.ctx || this.ctx.state !== 'running') return; const C = this.ctx, t = C.currentTime + .005; if (t - (this._uy || -1) < .16) return;
    const r = c >> 16 & 255, gr = c >> 8 & 255, b = c & 255, tur = b > r + 30 && gr > r ? 'soguk' : b > gr + 30 && r > 60 ? 'simsek' : gr > r + 20 && gr > b + 20 ? 'zehir' : r > 200 && gr > 60 && gr < 190 && b < 90 ? 'ates' : 'yer';
    const arr = this.samples['uy_' + tur]; if (!arr) return; this._uy = t; const g = this.out(x, y, .24 + .3 * w, true); if (!g) return;
    const s = C.createBufferSource(); s.buffer = arr[Math.random() * arr.length | 0]; const T = s.buffer.duration, k = Math.max(.6, Math.min(1.5, T / Math.max(.2, sn))), at = Math.max(0, T - sn * k); s.playbackRate.value = k; s.connect(g); s.start(t + Math.max(0, sn - T / k), at); s.onended = () => g.disconnect();
    if (w > .3) this.acYol(Math.min(1.6, sn * .9));
  }
  /** kendi vuruşumuz: kalabalık kanalından geçmez, tehlike sesi onu kısmaz. w: 0-1 ağırlık, tur: yer33 MALZEME (et, kemik, zirh, tas, ahsap, buz, kabuk, ruh, kor) */
  et(x, y, w, tur) {
    if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime; if (t - (this._et || -1) < .07) return; this._et = t;
    this.sample(vurusAd(tur, w), x, y, .5 + .5 * w, 1);
  }
  /** savaş yatağı ve davul: yüzlerce gerçek çelik, darbe, haykırış ve hırlamadan pişmiş uzun kayıtlar. heatT (0-1) oyundan gelir; seyrek katman önce, yoğun katman kalabalıkta girer. Her dövüşte başka kayıt seçilir */
  async kat(k, no) { const K = this._kat ||= {}; if (K[k]) return; const C = this.ctx, o = K[k] = { g: C.createGain(), t0: C.currentTime }; o.g.gain.value = 0; o.g.connect(k[0] === 'y' ? this.yatK : this.davK);
    try { const b = await C.decodeAudioData(await (await fetch(`assets/snd3/${k[0] === 'y' ? 'yatak' : 'davul'}_${no}.ogg`)).arrayBuffer()); if (K[k] !== o) return; o.s = C.createBufferSource(); o.s.buffer = b; o.s.loop = true; o.s.connect(o.g); o.s.start(0, Math.random() * b.duration * (k[0] === 'y' ? 1 : 0)); } catch { setTimeout(() => { if (K[k] === o) K[k] = null; }, 8000); } }
  war() {
    const C = this.ctx; if (!C || C.state !== 'running') return; this.karis(); if (this._sus30 > C.currentTime) this.heatT = 0; const d = this.heatT - this.heat; this.heat += d * (d > 0 ? .09 : .018); const h = this.heat, K = this._kat ||= {}, r = n => Math.random() * n | 0, cl = v => Math.max(0, Math.min(1, v));
    if (h > .1) { this._sus = C.currentTime; this.kat('y1', 1 + 2 * r(3)); if (h > .32) { this.kat('y2', 2 + 2 * r(3)); this.kat('d1', 1 + 2 * r(4)); } if (h > .6) this.kat('d2', 2 + 2 * r(4)); }
    const G = { y1: cl((h - .1) / .25) * .2, y2: cl((h - .38) / .4) * .27, d1: cl((h - .34) / .2) * (1 - cl((h - .66) / .2)) * .5, d2: cl((h - .64) / .2) * .62 };
    for (const k in K) if (K[k]) K[k].g.gain.setTargetAtTime(G[k], C.currentTime, G[k] ? .35 : .9);
    if (C.currentTime - (this._sus || 0) > 25) for (const k in K) if (K[k]) { try { K[k].s?.stop(); } catch { } K[k].g.disconnect(); K[k] = null; }
  }
  /** toplu kırım: peş peşe ölümler tek ağır darbede birleşir, ardından gövdeler ve zırh yere iner */
  slay(n, x, y) { if (!this.ctx || n < 2) return; const b = Math.min(1, n / 9); if (n >= 3) { this.sample('slam', x, y, .5 + b * .4, 1); this.play('i_death', x, y, .7); } if (n >= 6) this.play('boom', x, y, .55); for (let i = 0; i < Math.min(4, n); i++) setTimeout(() => this.sample('ceset', x + Math.random() * 6 - 3, y, .55), 260 + i * 95 + Math.random() * 60); }
  // ---------- efektler ----------
  /** kayıt henüz inmediyse sessiz kalır: üretilmiş (osilatör) ses hiçbir yerde yok */
  play(name, x, y, vol = 1) { if (!this.ctx || this.ctx.state !== 'running') return; this.sample(ES[name] || name, x, y, vol); }
  /** ayak basışı. yuz: yer33 YUZEY; kim 'ben' | 'dost' | 'iri' (iri gövde ağır takımdan çalar); islak: yağmurda su payı */
  adim(yuz, x, y, kim = 'ben', vol = 1, islak = 0) {
    if (!this.ctx || this.ctx.state !== 'running') return; if (kim === 'iri') return this.sample('ir_' + yuz, x, y, vol); const v = vol * (kim === 'ben' ? ADIM : ADIM * .55);
    this.sample('ad_' + yuz, x, y, v, kim === 'ben' ? 1 : 0); if (islak > .4 && yuz !== 'su') this.sample('ad_su', x, y, v * .5 * islak);
  }
  // ---------- müzik ----------
  // gerçek müzik: <audio> ile akış (telefonda bellek şişmesin), parçalar arası geçiş + ortam sesi katmanı
  akis(src, vol, loop) { const C = this.ctx, a = new Audio(); a.src = src; a.loop = loop; a.preload = 'auto'; a.crossOrigin = 'anonymous'; const n = C.createMediaElementSource(a), g = C.createGain(); g.gain.value = 0; n.connect(g); a.play().catch(() => { }); g.gain.setTargetAtTime(vol, C.currentTime, 1.2); return { a, g }; }
  birak(o) { if (!o) return; o.g.gain.setTargetAtTime(0, this.ctx.currentTime, .9); setTimeout(() => { o.a.pause(); o.a.src = ''; o.g.disconnect(); }, 4500); }
  /** kind: 'boss' ise bossun kendi parçası ve (varsa) kendi dövüş yatağı; değilse bulunulan yerin parçaları */
  streamMusic(kind) {
    const C = this.ctx, Y = YER[this.yerK], boss = kind === 'boss', list = boss ? [BOSS_MUZ[this.bossTur] || 'boss_8'] : Y?.muz; if (!list) return false; const eskiB = this.music?.kind === 'boss' && !boss; if (this.music) this.birak(this.music.tr);
    const M = this.music = { kind, sample: 1 };
    const play = () => { if (this.music !== M) return; const L = list.filter(q => q !== this._sonM || list.length === 1), pick = this._sonM = L[(Math.random() * L.length) | 0]; const tr = M.tr = this.akis('assets/music/' + pick + '.ogg', muzKaz(pick), false); tr.g.connect(this.musK);
      tr.a.onended = () => { setTimeout(() => tr.g.disconnect(), 100); setTimeout(play, boss ? 200 : 6000 + Math.random() * 14000); }; /* arada yalnız mekân duyulur */
      tr.a.onerror = () => { if (this.music !== M) return; tr.g.disconnect(); setTimeout(play, 4000); }; /* dosya gecikirse yeniden dener */ };
    const bek = Math.max(0, (this._sus30 || 0) - C.currentTime), basla = () => { if (this.music !== M) return; play(); this.yatak(boss && BOSS_YAT[this.bossTur] || YER[this.yerK]?.yat || 'yer_d1_0'); }; if (bek) setTimeout(basla, bek * 1000); else if (eskiB) { this.yatak(Y.yat); setTimeout(play, 3500); } else basla(); /* sessizlikte beklenir: dövüşün sesi baştan girer; boss ölünce birkaç saniye yalnız yer duyulur */
    return true;
  }
  weather(on) { if (!this.ctx) return; const C = this.ctx;
    if (on && !this.rainA) { const a = new Audio('assets/music/amb_rain.ogg'); a.loop = true; a.crossOrigin = 'anonymous'; const g = C.createGain(); g.gain.value = 0; C.createMediaElementSource(a).connect(g).connect(this.ambK); a.play().catch(() => { }); g.gain.setTargetAtTime(.7, C.currentTime, 4); this.rainA = { a, g }; }
    else if (!on && this.rainA) { const r = this.rainA; this.rainA = null; r.g.gain.setTargetAtTime(0, C.currentTime, 4); setTimeout(() => { r.a.pause(); r.a.src = ''; }, 15000); } }
  startMusic(kind, force, boss) {
    if (boss) this.bossTur = boss; if (!this.ctx) { this.musicKind = kind; return; }
    if (this.musicKind === kind && this.music && !force) return; this.musicKind = kind; this.streamMusic(kind);
  }
}
