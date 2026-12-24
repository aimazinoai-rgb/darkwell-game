// Prosedürel ses motoru + kullanıcı ses paketi (sounds/ klasörü) desteği
// v13: 0 A.D. orkestra parçaları eklendi (CC-BY-SA 3.0, Omri Lahav vd.)
// v17.4: zindan/ova/cehennemde ilahi-Kelt (0 A.D.) parçalar çıkarıldı; karanlık ortam + Flare karanlık temaları
import { voKey } from '../shared/vo.js';
const MUSIC = { town: ['town_7', 'town_11', 'town_12', 'town_13', 'town_14'], wild: ['wild_8', 'wild_9', 'wild_10', 'wild_11', 'wild_12', 'wild_14', 'wild_15', 'wild_16', 'wild_17'], dungeon: ['dungeon_1', 'dungeon_2', 'dungeon_6', 'dungeon_7', 'dungeon_8', 'dungeon_9', 'dungeon_11', 'dungeon_13', 'dungeon_15', 'dungeon_16', 'dungeon_17', 'dungeon_18'], hell: ['hell_1', 'hell_2', 'hell_7', 'hell_8', 'hell_9', 'hell_10', 'dungeon_8'], boss: ['boss_8', 'boss_9', 'boss_12', 'boss_13'] }; // v25: neşeli/alakasız parçalar çıkarıldı (ton ve tempo ölçümü: tools/gt/mus.py), karanlık parçalar eklendi (CREDITS.md)
const AMB = { town: 'amb_town2', wild: 'amb_ash', dungeon: 'amb_crypt', hell: 'amb_lava' };
// v17: bölge temasına göre ortam sesi (atmosfer): 0 mahzen, 1 katakomb, 2 cehennem, 3 buz, 4 bataklık, 5 ejder yuvası
export const AMB_THEME = { 0: 'amb_crypt', 1: 'amb_crypt', 2: 'amb_lava', 3: 'amb_ice', 4: 'amb_swamp', 5: 'amb_lava' };
const DRY = /^(i_|c_|hit|swing|step|v_|crit|metal|bash|pickup|drop|gold|ui|potpick)/; // sık sesler yankısız (yankı kuyrukları üst üste binip uğultu yapıyordu)
const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
export class Sound {
  /** v29 ses önceliği. 3: kaçırılırsa oyuncunun canı yanar (uyarı, boss, kendi yaran, efsane); 1: kalabalık; 2: geri kalan (beceriler, ganimet) */
  onem(n) { return /^(uyari|roar|gv_|hurt$|death$|legend|levelup|horn)/.test(n) ? 3 : /^(v_|hit|mdie|mgrowl|rattle|bonedie|step|bash|urnbreak|k_wet$|k_meat|k_bone$)/.test(n) ? 1 : 2; }
  /** önemli ses çalarken kalabalık kanalı kısılır, sonra geri gelir */
  acYol(sn = .5) { const t = this.ctx.currentTime, g = this.dol.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.34, t, .03); g.setTargetAtTime(1, t + sn, .22); }
  constructor() { this.ctx = null; this.samples = {}; this.vol = { master: .8, music: .5, sfx: .9 }; this.lx = 0; this.ly = 0; this.combat = 0; this.music = null; this.stepT = 0; }
  init() {
    if (this.ctx) { this.ctx.resume(); return; }
    const C = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = C.createGain(); this.master.gain.value = this.vol.master;
    const comp = C.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 3; comp.attack.value = .004; comp.release.value = .2;
    this.master.connect(comp).connect(C.destination);
    // v17 efekt kanalı eşitleme: 80 Hz altı kesilir, 300 Hz çamuru -4 dB, netlik (3,5 kHz) +2 dB
    const hp = C.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 80; const mud = C.createBiquadFilter(); mud.type = 'peaking'; mud.frequency.value = 300; mud.Q.value = 1; mud.gain.value = -4;
    const pres = C.createBiquadFilter(); pres.type = 'peaking'; pres.frequency.value = 3500; pres.Q.value = .8; pres.gain.value = 2;
    this.sfx = C.createGain(); this.sfx.gain.value = this.vol.sfx; this.sfx.connect(hp).connect(mud).connect(pres).connect(this.master);
    this.dol = C.createGain(); this.dol.connect(this.sfx); this.dol.gain.value = 1; this._ca = []; // v29 kalabalık kanalı
    this.mus = C.createGain(); this.mus.gain.value = this.vol.music; this.mus.connect(this.master);
    this.rev = C.createConvolver(); this.rev.buffer = this.ir(1.3, 2.8); this.revG = C.createGain(); this.revG.gain.value = .12;
    this.rev.connect(this.revG).connect(this.master);
    this.musRev = C.createConvolver(); this.musRev.buffer = this.ir(5, 1.6); const mr = C.createGain(); mr.gain.value = .18; this.musRev.connect(mr).connect(this.mus);
    this.noise = this.noiseBuf(false); this.brown = this.noiseBuf(true);
    this.loadSamples();
    this.warLP = C.createBiquadFilter(); this.warLP.type = 'lowpass'; this.warLP.frequency.value = 900; this.warG = C.createGain(); this.warG.gain.value = 0; this.warLP.connect(this.warG); this.warG.connect(this.master); this.warG.connect(this.rev); this.heat = 0; this.heatT = 0;
    setInterval(() => { this.schedule(); this.war(); }, 100);
  }
  setVol(k, v) { this.vol[k] = v; if (!this.ctx || k === 'vo') return; ({ master: this.master, music: this.mus, sfx: this.sfx })[k].gain.value = v; }
  ir(sec, decay) {
    const C = this.ctx, len = C.sampleRate * sec, b = C.createBuffer(2, len, C.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay) * (i < 300 ? i / 300 : 1); }
    return b;
  }
  noiseBuf(brown) {
    const C = this.ctx, len = C.sampleRate * 2, b = C.createBuffer(1, len, C.sampleRate), d = b.getChannelData(0); let l = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; if (brown) { l = (l + .02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w; }
    return b;
  }
  async loadSamples() {
    try {
      fetch('assets/vo/index.json').then(r => r.ok ? r.json() : null).then(j => { this.voL = j && new Set(j); }).catch(() => { });
      fetch('assets/snd2/pool.json').then(r => r.ok ? r.json() : null).then(j => { this.pool = j; }).catch(() => { });
      // önce oyunla gelen CC0 ses paketi (assets/snd), sonra kullanıcının kendi paketi (/sounds) — kullanıcınınki aynı adı ezer
      for (const base of ['assets/snd/', '/sounds/']) {
        let list = []; try { list = await (await fetch(base + 'manifest.json')).json(); } catch { continue; }
        const mine = {};
        await Promise.all(list.map(async f => {
          const key = f.replace(/\.(ogg|mp3|wav|m4a)$/i, '').replace(/_\d+$/, '').toLowerCase();
          try { const buf = await this.ctx.decodeAudioData(await (await fetch(base + encodeURIComponent(f))).arrayBuffer()); (mine[key] ||= []).push(buf); } catch { }
        }));
        Object.assign(this.samples, mine);
      }
      if (this.musicKind && this.samples['music_' + this.musicKind]) this.startMusic(this.musicKind, true);
    } catch { }
  }
  setReverb(v) { if (this.revG) this.revG.gain.setTargetAtTime(v, this.ctx.currentTime, .5); }
  // ---------- düşük seviye yardımcılar ----------
  duck(c) { if (!this.ctx) return; this.mus.gain.setTargetAtTime(this.vol.music * (1 - .45 * Math.min(1, c)), this.ctx.currentTime, .6); } // savaşta müzik kısılır
  out(x, y, vol = 1, dry = false, yol = this.sfx) {
    const C = this.ctx, g = C.createGain(); let v = vol;
    if (x !== undefined) { const d = Math.hypot(x - this.lx, y - this.ly); v *= Math.max(0, 1 - d / 34) ** 1.5; if (v < .01) return null; const p = C.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, (x - this.lx) / 18)); g.connect(p).connect(yol); if (!dry) p.connect(this.rev); }
    else { g.connect(yol); if (!dry) g.connect(this.rev); }
    g.gain.value = v; return g;
  }
  ns(dest, t, dur, type = 'bandpass', f0 = 1000, f1 = f0, q = 1, peak = 1, a = .005, brown = false) {
    const C = this.ctx, s = C.createBufferSource(); s.buffer = brown ? this.brown : this.noise; s.loop = true; s.playbackRate.value = .8 + Math.random() * .4;
    const f = C.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = C.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f).connect(g).connect(dest); s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  os(dest, t, dur, type, f0, f1 = f0, peak = .5, a = .005) {
    const C = this.ctx, o = C.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(10, f1), t + dur);
    const g = C.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(dest); o.start(t); o.stop(t + dur + .05); return o;
  }
  ring(dest, t, f, dur, peak = .2, parts = [1, 2.76, 5.4, 8.93]) { parts.forEach((r, i) => this.os(dest, t, dur / (1 + i * .6), 'sine', f * r, f * r * .998, peak / (1 + i), .002)); }
  growl(dest, t, dur, f0, f1, peak = .4) {
    const C = this.ctx, o = C.createOscillator(), o2 = C.createOscillator(); o.type = o2.type = 'sawtooth';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); o2.frequency.setValueAtTime(f0 * 1.03, t); o2.frequency.exponentialRampToValueAtTime(f1 * 1.02, t + dur);
    const lfo = C.createOscillator(), lg = C.createGain(); lfo.frequency.value = 18 + Math.random() * 10; lg.gain.value = f0 * .08; lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    const g = C.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    for (const ff of [500 + Math.random() * 300, 1100 + Math.random() * 300]) { const f = C.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = ff; f.Q.value = 5; o.connect(f); o2.connect(f); f.connect(g); }
    g.connect(dest); [o, o2, lfo].forEach(x => { x.start(t); x.stop(t + dur + .1); });
    this.ns(dest, t, dur * .8, 'bandpass', 900, 500, 2, peak * .3);
  }
  pluckBuf(freq) {
    this._pl ||= {}; const k = freq | 0; if (this._pl[k]) return this._pl[k];
    const C = this.ctx, sr = C.sampleRate, len = sr * 2.2, b = C.createBuffer(1, len, sr), d = b.getChannelData(0), N = Math.round(sr / freq), ring = new Float32Array(N).map(() => Math.random() * 2 - 1);
    let p = 0; for (let i = 0; i < len; i++) { const n = (p + 1) % N; ring[p] = (ring[p] + ring[n]) * .4985; d[i] = ring[p]; p = n; }
    return this._pl[k] = b;
  }
  pluck(dest, t, freq, vol = .3) { const s = this.ctx.createBufferSource(); s.buffer = this.pluckBuf(freq); const g = this.ctx.createGain(); g.gain.value = vol; const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2500; s.connect(f).connect(g).connect(dest); s.start(t); }
  /** v25: çalınan kayıt, geniş havuzdan (assets/snd2) yeni bir kayıtla değişir: aynı sesi iki kez duymazsın, bellekteki kayıt sayısı sabit kalır */
  renew(name, arr, i) { const n = this.pool && this.pool[name], t = performance.now(); if (!n || this._rn || t - (this._rt || 0) < 450) return; this._rn = 1; this._rt = t;
    const k = 1 + ((Math.random() * n) | 0); fetch(`assets/snd2/${name}_${k}.ogg`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => this.ctx.decodeAudioData(b)).then(b => { arr[i] = b; }).catch(() => { }).finally(() => { this._rn = 0; }); }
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
  sample(name, x, y, vol = 1) {
    const arr = this.samples[name]; if (!arr) return false; const pr = this.onem(name), kal = this._ca; /* v29: aynı anda en çok 20 efekt; doluysa kalabalık sesi hiç girmez, daha önemlisi en eski kalabalık sesinin yerini alır */ if ((this._sN || 0) >= 20) { if (pr === 1) return true; const e = kal.shift(); if (e) { const t = this.ctx.currentTime; e.g.gain.setTargetAtTime(0, t, .02); try { e.s.stop(t + .09); } catch { } } else if (pr === 2 && vol < .7) return true; } if (pr === 1) vol /= Math.sqrt(1 + kal.length / 7); const g = this.out(x, y, vol, DRY.test(name), pr === 1 ? this.dol : this.sfx); if (!g) return true;
    // aynı anda en çok 9 canavar sesi / aynı ses 60 ms içinde tekrar etmez (kalabalıkta kulak tırmalamasın)
    const now = this.ctx.currentTime, voice = name[0] === 'v' && name[1] === '_'; this._last ||= {}; if (now - (this._last[name] || 0) < .06) { g.disconnect(); return true; } this._last[name] = now;
    if (voice && (this._vN || 0) >= 9) { g.disconnect(); return true; }
    const si = (Math.random() * arr.length) | 0, s = this.ctx.createBufferSource(); s.buffer = arr[si]; this.renew(name, arr, si); s.playbackRate.value = .94 + Math.random() * .12; s.connect(g); this._sN = (this._sN || 0) + 1; const kay = pr === 1 ? { s, g } : null; if (kay) kal.push(kay); if (pr === 3 && g.gain.value > .12) this.acYol(Math.min(1.1, s.buffer.duration * .6)); s.addEventListener('ended', () => { this._sN--; g.disconnect(); if (kay) { const i = kal.indexOf(kay); if (i >= 0) kal.splice(i, 1); } }); if (voice) { this._vN = (this._vN || 0) + 1; s.onended = () => this._vN--; } s.start(); return true;
  }
  /** v29 tehlike işareti: yerdeki halka dolarken yükselen boğuk uğultu, düşmeden hemen önce kesilir. t: süre, w: 0-1 ağırlık */
  uyari(x, y, sn, w) {
    if (!this.ctx || this.ctx.state !== 'running') return; const C = this.ctx, t = C.currentTime + .005; if (t - (this._uy || -1) < .16) return; this._uy = t; const d = Math.max(.35, Math.min(2.6, sn)), g = this.out(x, y, .56 + .6 * w, true); if (!g) return;
    const e = C.createGain(); e.gain.setValueAtTime(.001, t); e.gain.linearRampToValueAtTime(.35, t + d * .3); e.gain.exponentialRampToValueAtTime(1, t + d * .93); e.gain.linearRampToValueAtTime(0, t + d); e.connect(g);
    const s = C.createBufferSource(), f = C.createBiquadFilter(); s.buffer = this.brown; s.loop = true; f.type = 'bandpass'; f.Q.value = 1.6; f.frequency.setValueAtTime(130, t); f.frequency.exponentialRampToValueAtTime(420 + 160 * (1 - w), t + d); const sg = C.createGain(); sg.gain.value = 2.4; s.connect(f).connect(sg).connect(e); s.start(t); s.stop(t + d + .02);
    for (const [k, v] of [[1, .3], [1.06, .22], [2.02, .09]]) { const o = C.createOscillator(), a = C.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime((92 - 30 * w) * k, t); o.frequency.exponentialRampToValueAtTime((138 - 40 * w) * k, t + d); const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(240, t); lp.frequency.exponentialRampToValueAtTime(1100, t + d); a.gain.value = v; o.connect(lp).connect(a).connect(e); o.start(t); o.stop(t + d + .02); }
    if (w > .3) this.acYol(d * .9); setTimeout(() => g.disconnect(), (d + .3) * 1000);
  }
  /** v29 vuruşun eti: ağırlıkla büyüyen gövde darbesi + ıslak katman (kemikte kuru çatırtı). w: 0-1 */
  et(x, y, w, tur) {
    if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime + .004; if (t - (this._et || -1) < .07) return; this._et = t;
    const g = this.out(x, y, .3 + .55 * w, true, this.dol); if (g) { this.os(g, t, .1 + .1 * w, 'sine', 150 - 40 * w, 52, .85); this.ns(g, t, .025, 'lowpass', 2600, 700, .8, .35); setTimeout(() => g.disconnect(), 420); }
    if (tur === 'bone') this.sample('k_bone', x, y, .22 + .35 * w); else if (tur !== 'stone') this.sample(w > .55 ? 'k_meat' : 'k_wet', x, y, .2 + .45 * w);
  }
  /** v25 savaş nabzı: heatT (0-1) hedefi oyundan gelir (yakındaki düşman + kırım hızı + boss); davullar ona göre girer, hızlanır, susar. Vuruşlar gerçek kayıtların (yer darbesi, sarsıntı, zırh) pesleştirilmişi */
  drum(name, t, rate, vol) { const arr = this.samples[name]; if (!arr) return; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = arr[(Math.random() * arr.length) | 0]; s.playbackRate.value = rate * (.97 + Math.random() * .06); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.1); s.connect(g).connect(this.warLP); s.start(t); s.stop(t + 1.2); s.onended = () => g.disconnect(); }
  war() {
    const C = this.ctx; if (!C || C.state !== 'running') return; const d = this.heatT - this.heat; this.heat += d * (d > 0 ? .09 : .018); const h = this.heat; this.warG.gain.setTargetAtTime(h < .22 ? 0 : Math.min(1, (h - .15) * 1.25) * (this.vol.music * .9 + .15), C.currentTime, .3); this.warLP.frequency.setTargetAtTime(500 + h * 2600, C.currentTime, .4);
    if (h < .2) { this.wt = 0; return; } const st = 60 / (84 + h * 46) / 2; if (!this.wt || this.wt < C.currentTime) { this.wt = C.currentTime + .05; this.wi = 0; }
    while (this.wt < C.currentTime + .22) { const i = this.wi++ & 15, t = this.wt; this.wt += st; if (i === 0 || i === 6 || i === 10) this.drum('slam', t, .55, i ? .7 : 1); if (i === 0) this.drum('quake', t, .7, .5); if (h > .45 && (i === 3 || i === 12 || i === 14)) this.drum('bash', t, .6, .55); if (h > .68 && (i & 1)) this.drum('metal', t, .5, .16 + (i === 15 ? .2 : 0)); if (h > .8 && (i === 4 || i === 8)) this.drum('slam', t, .42, .8); }
  }
  /** toplu kırım: peş peşe ölümler tek ağır darbede birleşir */
  slay(n, x, y) { if (!this.ctx || n < 3) return; const b = Math.min(1, n / 9), g = this.out(x, y, .5 + b * .5); if (g) { this.os(g, this.ctx.currentTime, .5 + b * .4, 'sine', 74, 28, .8); setTimeout(() => g.disconnect(), 1400); } this.play('slam', x, y, .5 + b * .4); this.play('i_death', x, y, .7); if (n >= 6) this.play('boom', x, y, .55); }
  // ---------- efektler ----------
  play(name, x, y, vol = 1) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (this.sample(name, x, y, vol)) return;
    const g = this.out(x, y, vol, false, this.onem(name) === 1 ? this.dol : this.sfx); if (!g) return; const t = this.ctx.currentTime + .005, R = Math.random;
    switch (name) {
      case 'swing': this.ns(g, t, .2, 'bandpass', 500 + R() * 200, 2600, 1.5, .7, .02); this.ns(g, t, .12, 'lowpass', 300, 120, 1, .2); break;
      case 'whirl': for (let i = 0; i < 3; i++) this.ns(g, t + i * .1, .18, 'bandpass', 600, 2400, 1.5, .6, .02); break;
      case 'hit': this.os(g, t, .14, 'sine', 120 + R() * 30, 40, .9); this.ns(g, t, .09, 'lowpass', 1600, 300, 1, .8); this.ns(g, t, .04, 'highpass', 3000, 2000, 1, .3); break;
      case 'hitbone': this.ns(g, t, .06, 'bandpass', 2200, 1800, 3, .8); this.ring(g, t, 900 + R() * 400, .15, .1); this.os(g, t, .1, 'sine', 140, 60, .5); break;
      case 'metal': this.ring(g, t, 520 + R() * 200, .6, .25); this.ns(g, t, .05, 'highpass', 4000, 3000, 1, .5); break;
      case 'bash': this.ring(g, t, 380, .5, .3); this.os(g, t, .25, 'sine', 90, 35, 1); this.ns(g, t, .15, 'lowpass', 1200, 200, 1, .8); break;
      case 'slam': case 'quake':
        this.os(g, t, name === 'quake' ? 1.6 : .9, 'sine', 70, 25, 1.1); this.ns(g, t, name === 'quake' ? 1.8 : 1, 'lowpass', 900, 80, 1, 1, .01, true);
        for (let i = 0; i < 8; i++) this.ns(g, t + .05 + R() * .5, .06, 'bandpass', 1500 + R() * 2000, 800, 3, .25); break;
      case 'boom': this.os(g, t, .8, 'sine', 90, 28, 1.1); this.ns(g, t, 1.1, 'lowpass', 3000, 120, 1, 1.1, .005); this.ns(g, t, .4, 'bandpass', 1200, 300, 1, .5); for (let i = 0; i < 6; i++) this.ns(g, t + .1 + R() * .5, .04, 'highpass', 3000, 2000, 1, .2); break;
      case 'smallboom': this.os(g, t, .35, 'sine', 120, 40, .7); this.ns(g, t, .45, 'lowpass', 2500, 200, 1, .7); break;
      case 'firebolt': this.ns(g, t, .3, 'bandpass', 600, 1800, 1.2, .5, .02); this.ns(g, t, .25, 'lowpass', 400, 200, 1, .3, .01, true); break;
      case 'fireball': this.ns(g, t, .6, 'bandpass', 300, 900, 1, .7, .05, true); this.ns(g, t, .5, 'lowpass', 600, 200, 1, .5, .02); for (let i = 0; i < 6; i++) this.ns(g, t + R() * .4, .02, 'highpass', 2500, 2500, 1, .3); break;
      case 'meteor': this.ns(g, t, 1, 'bandpass', 200, 1400, 1, .6, .8); this.os(g, t, 1, 'sawtooth', 60, 120, .15, .9); break;
      case 'frost': for (let i = 0; i < 9; i++) this.os(g, t + R() * .2, .4 + R() * .4, 'sine', 1800 + R() * 3500, 1700, .08); this.ns(g, t, .7, 'highpass', 6000, 3000, 1, .4, .02); this.ns(g, t, .3, 'lowpass', 400, 100, 1, .5); break;
      case 'blink': this.os(g, t, .35, 'sine', 300, 1800, .3); this.ns(g, t, .4, 'highpass', 2000, 8000, 1, .3, .05); break;
      case 'arrow': this.pluck(g, t, 98 + R() * 20, .5); this.ns(g, t + .02, .15, 'highpass', 1500, 4000, 1, .4, .01); break;
      case 'multishot': for (let i = 0; i < 3; i++) { this.pluck(g, t + i * .04, 100 + R() * 20, .35); this.ns(g, t + i * .04, .15, 'highpass', 1500, 4000, 1, .3); } break;
      case 'dash': this.ns(g, t, .3, 'bandpass', 400, 1600, 1, .5, .03); this.ns(g, t + .15, .1, 'lowpass', 600, 200, 1, .4); break;
      case 'trap': this.ring(g, t, 1400, .15, .2); this.ns(g, t + .05, .7, 'highpass', 5000, 7000, 2, .15, .05); break;
      case 'rain': for (let i = 0; i < 16; i++) this.ns(g, t + R() * 1.6, .12, 'highpass', 2000, 5000, 1, .25, .01); break;
      case 'poison': case 'pestilence':
        for (let i = 0; i < (name === 'poison' ? 10 : 22); i++) this.os(g, t + R() * .7, .06, 'sine', 250 + R() * 600, 600 + R() * 600, .15);
        this.ns(g, t, name === 'poison' ? .7 : 1.4, 'lowpass', 700, 200, 1, .4, .05, true); if (name === 'pestilence') this.os(g, t, 1.2, 'sine', 60, 30, .8); break;
      case 'warcry': this.growl(g, t, 1.1, 150, 110, .7); this.growl(g, t + .02, 1.1, 100, 80, .5); break;
      case 'shroud': this.os(g, t, 1.4, 'sawtooth', 55, 50, .15, .5); this.ns(g, t, 1.4, 'bandpass', 2000, 800, 4, .3, .4); break;
      case 'roar': this.growl(g, t, 1.8, 90, 50, .9); this.growl(g, t, 1.8, 62, 38, .7); this.ns(g, t, 1.6, 'lowpass', 500, 100, 1, .8, .1, true); break;
      case 'summon': this.ns(g, t, 1.2, 'bandpass', 200, 2000, 2, .5, 1); this.os(g, t, 1.4, 'sawtooth', 40, 80, .2, 1); break;
      case 'bolt': this.ns(g, t, .15, 'highpass', 3000, 1000, 1, 1, .001); this.ns(g, t + .05, 1.2, 'lowpass', 500, 60, 1, .8, .02, true); break;
      case 'mgrowl': this.growl(g, t, .4 + R() * .2, 80 + R() * 60, 60 + R() * 30, .35); break;
      case 'bark': this.growl(g, t, .18, 300, 200, .4); break;
      case 'rattle': for (let i = 0; i < 7; i++) this.ns(g, t + i * .03 + R() * .02, .03, 'bandpass', 2500 + R() * 1500, 2000, 4, .4); break;
      case 'mdie': this.growl(g, t, .7, 120, 40, .45); this.os(g, t + .3, .25, 'sine', 90, 35, .6); this.ns(g, t + .3, .2, 'lowpass', 600, 150, 1, .5); break;
      case 'bonedie': for (let i = 0; i < 14; i++) this.ns(g, t + R() * .5, .04, 'bandpass', 1800 + R() * 2500, 1500, 5, .4); break;
      case 'hurt': this.growl(g, t, .22, 190, 150, .35); this.os(g, t, .1, 'sine', 100, 50, .5); break;
      case 'gold': for (let i = 0; i < 5; i++) this.ring(g, t + R() * .18, 2200 + R() * 1800, .25, .06, [1, 2.4, 3.9]); break;
      case 'drop': this.os(g, t, .12, 'sine', 160, 80, .4); this.ns(g, t, .08, 'lowpass', 800, 300, 1, .3); break;
      case 'legend': this.os(g, t, 1.4, 'sine', 70, 40, .6); [0, 4, 7, 12, 16].forEach((n, i) => this.ring(g, t + .08 * i, NOTE(74 + n), 1.6, .12, [1, 2, 3.01])); this.ns(g, t, 1.6, 'highpass', 6000, 9000, 1, .15, .3); break;
      case 'rare': [0, 7].forEach((n, i) => this.ring(g, t + .07 * i, NOTE(79 + n), .7, .08, [1, 2])); break;
      case 'pickup': this.ns(g, t, .12, 'bandpass', 700, 400, 1, .4); this.os(g, t, .08, 'sine', 300, 500, .15); break;
      case 'equip': this.ring(g, t, 700, .25, .1); this.ns(g, t, .15, 'bandpass', 1200, 600, 1, .4); break;
      case 'levelup': [62, 66, 69, 74, 78].forEach((n, i) => { this.os(g, t + i * .07, 1.8, 'sawtooth', NOTE(n), NOTE(n), .08, .1); this.ring(g, t + i * .07, NOTE(n + 12), 1.5, .07, [1, 2]); }); this.os(g, t, 1.5, 'sine', 73, 73, .5, .2); break;
      case 'potion': for (let i = 0; i < 3; i++) this.os(g, t + i * .13, .1, 'sine', 300, 140, .4); this.ns(g, t, .4, 'lowpass', 500, 300, 1, .2); this.ring(g, t + .4, 1200, .5, .06); break;
      case 'orb': this.ring(g, t, 900, .6, .1, [1, 1.5, 2]); break;
      case 'potpick': this.ring(g, t, 1300, .3, .08, [1, 2]); break;
      case 'ui': this.os(g, t, .05, 'square', 900, 700, .05); break;
      case 'nores': this.os(g, t, .15, 'triangle', 200, 140, .2); break;
      case 'chest': this.os(g, t, .5, 'sawtooth', 90, 140, .08, .1); this.ns(g, t, .5, 'bandpass', 500, 300, 6, .3); setTimeout(() => this.play('gold', x, y), 350); break;
      case 'anvil': this.ring(g, t, 620, 1.2, .35); this.ring(g, t + .25, 640, 1, .25); this.ns(g, t, .06, 'highpass', 4000, 3000, 1, .6); break;
      case 'step': this.ns(g, t, .07, 'lowpass', 500 + R() * 400, 200, 1, .25, .005); this.ns(g, t, .04, 'bandpass', 2500, 2000, 2, .05); break;
      case 'portal': this.os(g, t, 1, 'sine', 200, 800, .2, .3); this.ns(g, t, 1, 'bandpass', 400, 3000, 3, .3, .3); break;
      case 'death': this.os(g, t, 2.5, 'sawtooth', 110, 55, .15, .2); this.os(g, t, 2.5, 'sawtooth', 116, 52, .15, .2); this.ring(g, t, 98, 3, .3); break;
    }
  }
  step(x, y) { const now = performance.now(); if (now - this.stepT < 330) return; this.stepT = now; this.play('step', x, y, .28); }
  // ---------- müzik ----------
  // gerçek müzik: <audio> ile akış (telefonda bellek şişmesin), parçalar arası geçiş + ortam sesi katmanı
  streamMusic(kind) {
    const C = this.ctx, list = MUSIC[kind]; if (!list || this.noStream) return false; const t = C.currentTime;
    const mk = (src, vol, loop) => { const a = new Audio(); a.src = src; a.loop = loop; a.preload = 'auto'; a.crossOrigin = 'anonymous'; const n = C.createMediaElementSource(a), g = C.createGain(); g.gain.value = 0; n.connect(g); a.play().catch(() => { }); g.gain.setTargetAtTime(vol, C.currentTime, 1.2); return { a, g }; };
    const fade = o => { if (!o) return; o.g.gain.setTargetAtTime(0, C.currentTime, .9); setTimeout(() => { o.a.pause(); o.a.src = ''; o.g.disconnect(); }, 4500); };
    if (this.music) { const old = this.music; if (old.g) old.g.gain.setTargetAtTime(0, t, .8); if (old.nodes) setTimeout(() => old.nodes.forEach(n => { try { n.stop(); } catch { } }), 4000); fade(old.tr); }
    const M = this.music = { kind, sample: 1, nodes: [] };
    const play = () => { if (this.music !== M) return; const pick = list[(Math.random() * list.length) | 0]; M.tr = mk('assets/music/' + pick + '.ogg', 1, false); M.tr.g.connect(this.mus);
      M.tr.a.onended = () => { const o = M.tr; setTimeout(() => o.g.disconnect(), 100); setTimeout(play, 2500 + Math.random() * 6000); };
      M.tr.a.onerror = () => { if (this.music === M) { this.noStream = true; this.music = null; this.startMusic(kind, true); } }; };
    play();
    const ak = kind === 'boss' ? this.amb?.k : (this.ambKey || AMB[kind]); if (this.amb?.k !== ak) { fade(this.amb?.o); this.amb = ak ? { k: ak, o: mk('assets/music/' + ak + '.ogg', .9, true) } : null; if (this.amb) this.amb.o.g.connect(this.sfx); }
    return true;
  }
  weather(on) { if (!this.ctx) return; const C = this.ctx;
    if (on && !this.rainA) { const a = new Audio('assets/music/amb_rain.ogg'); a.loop = true; a.crossOrigin = 'anonymous'; const g = C.createGain(); g.gain.value = 0; C.createMediaElementSource(a).connect(g).connect(this.sfx); a.play().catch(() => { }); g.gain.setTargetAtTime(.7, C.currentTime, 4); this.rainA = { a, g }; }
    else if (!on && this.rainA) { const r = this.rainA; this.rainA = null; r.g.gain.setTargetAtTime(0, C.currentTime, 4); setTimeout(() => { r.a.pause(); r.a.src = ''; }, 15000); } }
  startMusic(kind, force) {
    if (!this.ctx) { this.musicKind = kind; return; }
    if (this.musicKind === kind && this.music && !force) return; this.musicKind = kind;
    if (this.streamMusic(kind)) return;
    const C = this.ctx, t = C.currentTime;
    if (this.music) { const old = this.music; old.g.gain.setTargetAtTime(0, t, .8); setTimeout(() => old.nodes.forEach(n => { try { n.stop(); } catch { } }), 4000); }
    const g = C.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 3); g.connect(this.mus); g.connect(this.musRev);
    const M = this.music = { g, nodes: [], kind, next: t + .5, step: 0, chord: 0, sample: null };
    const smp = this.samples['music_' + kind];
    if (smp) { const s = C.createBufferSource(); s.buffer = smp[0]; s.loop = true; s.connect(g); s.start(); M.nodes.push(s); M.sample = 1; return; }
    // drone
    const root = kind === 'hell' ? 34.6 : 36.7;
    for (const [f, det] of [[root, 0], [root, 7], [root * 1.5, -5]]) {
      const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det;
      const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = kind === 'town' ? 140 : 220; lp.Q.value = 2;
      const l = C.createOscillator(), lg = C.createGain(); l.frequency.value = .05 + Math.random() * .05; lg.gain.value = 80; l.connect(lg).connect(lp.frequency);
      const og = C.createGain(); og.gain.value = kind === 'town' ? .05 : .09; o.connect(lp).connect(og).connect(g); o.start(); l.start(); M.nodes.push(o, l);
    }
    // rüzgar
    const w = C.createBufferSource(); w.buffer = this.brown; w.loop = true; const wf = C.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 400; wf.Q.value = .8;
    const wl = C.createOscillator(), wlg = C.createGain(); wl.frequency.value = .07; wlg.gain.value = 250; wl.connect(wlg).connect(wf.frequency);
    const wg = C.createGain(); wg.gain.value = kind === 'dungeon' ? .05 : .12; w.connect(wf).connect(wg).connect(g); w.start(); wl.start(); M.nodes.push(w, wl);
    // savaş katmanı
    M.cg = C.createGain(); M.cg.gain.value = 0; M.cg.connect(g);
  }
  schedule() {
    const M = this.music; if (!M || M.sample || !this.ctx) return; const C = this.ctx;
    M.cg.gain.setTargetAtTime(this.combat * .9, C.currentTime, .6);
    const chords = M.kind === 'hell' ? [[50, 53, 56], [49, 52, 56], [47, 50, 53], [49, 53, 56]] : [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]];
    const bpm = 84, s16 = 60 / bpm / 4;
    while (M.next < C.currentTime + .3) {
      const t = M.next, st = M.step;
      if (st % 64 === 0) { // koro akoru
        const ch = chords[M.chord++ % 4];
        for (const n of ch) for (const det of [-8, 0, 9]) {
          const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = NOTE(n); o.detune.value = det;
          const g2 = C.createGain(); g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(M.kind === 'town' ? .012 : .02, t + 3); g2.gain.linearRampToValueAtTime(0, t + s16 * 64 + 1);
          const f1 = C.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 750; f1.Q.value = 6; const f2 = C.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1150; f2.Q.value = 7;
          o.connect(f1).connect(g2); o.connect(f2).connect(g2); g2.connect(M.g); o.start(t); o.stop(t + s16 * 64 + 1.2);
        }
      }
      if (st % 128 === 0 && M.kind !== 'town') this.ring(M.g, t, M.kind === 'hell' ? 49 : 73.4, 6, .12, [1, 2.01, 2.9, 4.2, 5.4]);
      if (M.kind === 'town' && st % 4 === 0 && Math.random() < .45) { const sc = [62, 64, 65, 67, 69, 70, 73, 74, 76, 77]; this.pluck(M.g, t, NOTE(sc[(Math.random() * sc.length) | 0] - 12), .22); }
      if (M.kind === 'town' && Math.random() < .3) this.ns(M.g, t, .02, 'highpass', 3000, 3000, 1, .08);
      // savaş: davul + ostinato
      const drum = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 1][st % 16];
      if (drum) { this.os(M.cg, t, .5, 'sine', st % 8 === 0 ? 75 : 95, 38, st % 8 === 0 ? .9 : .5); this.ns(M.cg, t, .2, 'lowpass', 800, 150, 1, .25); }
      if (st % 2 === 0) { const n = chords[(M.chord + 3) % 4][0] - 12 + ([0, 0, 12, 0, 7, 0, 10, 0][(st / 2) % 8]); this.os(M.cg, t, s16 * 1.8, 'sawtooth', NOTE(n), NOTE(n), .05, .01); }
      M.step++; M.next += s16;
    }
  }
}
