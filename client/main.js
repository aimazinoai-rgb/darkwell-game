// KÜL DİYARI — istemci ana dosyası
import './onbellek.js';
import { yon, huyOf, kareBas } from './hareket29.js';
import { izGuncelle, izSifirla, ayakIzi, damga, itme } from './izler29.js'; import { vnTex } from './world.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as D from '../shared/data.js';
import { World, CUTB } from './world.js';
import { setWingDefs } from './assets.js';
import { setIconEnv } from './icons.js';
setWingDefs(D.WINGS);
import { FX, AYIRT, FX_T } from './fx.js';
import { aura30, auraGeri } from './aura30.js';
import { Sound, AMB_THEME } from './audio.js';
import { UI, esc, NOK } from './ui.js';
import { playerModel, monsterModel, animate } from './models.js';
import { Phys, limbKick } from './phys.js'; import { Ceset, sayi as cesetN } from './ceset29.js'; import { shatter, tickShards, blastShards, clearShards } from './kirik28.js';
import { Cull } from './cull.js';
import { hamle } from './hamle29.js';
import { warmArt, artAt, SKILL_ART } from './skillfx.js';
import { witsFx, witsTick, witsClear } from './wits.js';
import { Boru, kur } from './goruntu29.js'; import { gv31, carcassMon, sahneTick } from './gorvan31.js'; import { sakla, isit, liste, kaydet } from './golge29.js'; import { play27, preload27, dropForm, liftY, warm27 } from './fx27.js'; import { hv } from './king28.js'; import { mk, shroomMon, infect } from './mantar28.js'; import { bq, kidMon } from './ysolde28.js'; import { az } from './azgarath28.js'; import { gl, golTick } from './gol28.js'; import { vx, statueMon } from './vorthax28.js'; import { mg, sealMon, ashMon } from './moragh28.js'; import { wl, guardMon, flagMon } from './warlord28.js'; import { ml } from './malgor28.js'; import { ember28, play28, drop28, warm28 } from './kit28.js'; import { proj28, sise28, ghost28, KMON } from './kit28x.js';
import { siluet, bossIsik } from './siluet28.js'; import { SRENK } from './beden31.js'; import { ugMesaj, ortamTik } from './ortam30.js';
import { olum30 } from './olum30.js';
import { komurSil, gokTasi } from './kit28.js';
import { sirala, siraTik, pay, uyari } from './sira30.js';
import { kademe30 } from './kademe30.js';
import { phOf } from './nesne28.js';
import { portreCiz } from './portre31.js';
import { MIGFER, yuzKat, yuzTik, yuzDurum, warmGear, propClone, propFit, atkDurOf, MON_DEF, RIM, FILL, VT, A, loadAssets, gltfPlayer, gltfMonster, animateGltf, hasGltfMonster, applyLook, heroPart, ensurePH, ensureUM, umWait, PH19_WILD, texFlush, buildWings, buildPet } from './assets.js';
import { initIcons, itemIconURL, portraitURL } from './icons.js';
import { esyaBirak, dropAd } from './esya30.js';
import { yerModel, kademe, ucus, inisSes } from './ganimet30.js';
import { fuse, forgeWeapon, forgeJewel, wepReady } from './forge.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
// Grim Dawn tarzı renk: hafif soluk, sıcak orta tonlar, soğuk-yeşilimsi gölgeler, film eğrisi, ince gren, belirgin vinyet
const $ = s => document.querySelector(s);
const YC = [[1, 1], [.87, 1], [.76, 1], [.66, 1], [.58, 1]], MERD = [YC, YC, [[1, 1], [1, .7], [.87, .7], [.87, .5], [.76, .5], [.66, .5]], [[1, 1], [1, .7], [.9, .7], [.9, .5], [.8, .5]]];
const TOUCH = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1; // v18 iOS: bellek baskısı (WebKit 300782) → piksel oranı tavanı daha düşük
const MELEE = { barb: 1, plague: 1, crusader: 1, monk: 1, bloodknight: 1, tempest: 1 };
// v15 ganimet önbelleği: her düşüşte yeni geometri/malzeme/silah üretmek takılma yapıyordu → paylaşılır (freeDrop dokunmaz)
const DC = new Map(), dc = (k, make) => { let v = DC.get(k); if (!v) { v = make(); DC.set(k, v); } return v; };
const keep = o => { o.traverse(c => { c.userData.forged = 1; c.userData.shared = 1; }); return o; };
const RCOL = [0xcccccc, 0x6b8cff, 0xffe14a, 0xff8a1a, 0xd8b77a];
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };

/** Ganimet ışığı: kameraya dönen, kenarları yumuşak ince ışık sütunu (eskiden düz renkli plastik boru gibiydi) */
const lootBeam = (hex, h, op) => { const b = keep(new THREE.Mesh(dc('lbg', () => new THREE.PlaneGeometry(1, 1, 1, 6).translate(0, .5, 0)), dc('lbm' + hex + op + h, () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(hex).multiplyScalar(.9) }, t: VT, op: { value: op }, h: { value: h } },
  vertexShader: 'uniform float h; varying vec2 u; void main(){ u = vec2(uv.x * 2. - 1., uv.y); vec4 w = modelMatrix * vec4(0., 0., 0., 1.); vec3 d = cameraPosition - w.xyz; vec2 s = normalize(vec2(d.z, -d.x) + 1e-5); w.xyz += vec3(s.x * position.x * .9, position.y * h, s.y * position.x * .9); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 c; uniform float t, op; varying vec2 u; void main(){ float w = mix(.34, .12, u.y), x = u.x / w, f = pow(1. - u.y, 1.6) * smoothstep(0., .03, u.y); float core = exp(-x * x * 9.), halo = exp(-x * x * 1.1) * .32; float p = .86 + .14 * sin(t * 1.3 + u.y * 9.); gl_FragColor = vec4((c * (core * .8 + halo) + vec3(core * core * .22)) * f * p * op, 1.); }' })))); b.frustumCulled = false; return b; };


/** v27: dönüşüm dizisinin her darbesinin kendi görüntüsü */
const seqArt = (fx, f) => { const A = f.sq && SKILL_ART[f.sq + '>']; if (A) artAt(fx, A, { id: null, x: f.x, z: f.y, a: Math.random() * 6.28, c: f.c, r: f.r, len: f.r, arc: 1.2 }); };
const OWN28 = { mantar: shroomMon, cocuk: kidMon, heykel: statueMon, muhur: sealMon, nobetci: guardMon, sancak: flagMon, kulruh: ashMon, karkas: carcassMon };
/** güçlendirme sesi işlevinden gelir: savunma çelik/taş, güç nara, can kan, hız kumaş */
const buffSes = (k, s) => { const b = s.buff; return /bark|bear|stone|ward|icearmor|bonearmor/.test(k) ? 's_tas' : b.dmgPct >= 25 || b.undying || (b.atkSpd && !b.moveSpeed) ? 's_guc' : b.armorPct >= 40 ? 's_kalkan' : b.lifeSteal ? 'c_blood' : 'shroud'; };
const nefes = (ms = 0) => new Promise(r => setTimeout(r, ms));
class Game {
  constructor() {
    this.settings = Object.assign({ q: TOUCH ? 1 : 2, fps: 1, nums: 1, shake: 1, lf: 1, ap: 1, vib: 1, master: .8, music: .45, sfx: .9, vo: 1, zoom: TOUCH ? .03 : .3, cap: 1, ys: 0, rk: 0, ey: 2, mg: 0 }, lsGet('kul_set', {})); MIGFER.v = this.settings.mg; if (TOUCH && !this.settings.z28) { this.settings.z28 = 1; if (this.settings.zoom === .35) this.settings.zoom = .03; } if (TOUCH && !this.settings.z29) { this.settings.z29 = 1; if (this.settings.zoom === .16) this.settings.zoom = .03; } /* v28: telefonda kahraman ve düşman daha yakın; elle ayarlanmış mesafeye dokunulmaz */
    const R = this.renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' }); if (!localStorage.getItem('kul_set')) { const g = this.gpuName(); /* V30: ilk açılışta kademe ekran kartına göre; yetmezse uyarlanır çözünürlük indirir */ if (/RTX|GTX 1(07|08|66)|RX [5-9]\d{3}|Apple M\d|Adreno.* 8[3-9]\d|Immortalis-G9|Xclipse 9[4-9]/.test(g)) this.settings.q = 3; else if (/Adreno.* (7[3-9]|8[0-2])\d|Immortalis|Mali-G7[1-9]\d|Apple GPU/.test(g)) this.settings.q = 2; } sakla(R); kur(R.getContext());
    this.gpuSec(); // V30: ilk açılışta karta göre kalite, yazılımla çizimde uyarı
    // v18 iOS/Android: WebGL bağlamı kaybolursa (bellek baskısı, arka plan) otomatik yeniden yükle; kopma sonrası otomatik giriş (kul_auto) kaldığı yerden sürdürür
    $('#gl').addEventListener('webglcontextlost', e => { e.preventDefault(); this.log('GRAFİK', 'WebGL bağlamı kayboldu → yeniden yükleme • ' + this.gpuName() + ' • doku ' + this.renderer.info.memory.textures); if (this.settings.q > 0 && !document.hidden) { this.settings.q--; lsSet('kul_set', this.settings); sessionStorage.setItem('kul_ctx', '1'); } /* V30: aynı kaliteyle açılınca aynı yerde yine kapanıyordu */ this.ui?.msg?.('Grafik bağlamı kayboldu, yeniden yükleniyor…'); if (this.me) sessionStorage.setItem('kul_auto', '1'); setTimeout(() => location.reload(), 1500); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && this.sound?.ctx) this.sound.ctx.resume(); }); // iOS PWA: geri dönünce ses
    addEventListener('pageshow', () => this.sound?.ctx?.resume());
    // gölgelendirici derleme hatası: günlüğe yaz, özel duvar dokusunu kapatıp standart malzemeye dön (duvarlar görünmez kalmasın)
    R.debug.onShaderError = (gl, prog, vs, fs) => { const info = (gl.getShaderInfoLog(fs) || '') + (gl.getShaderInfoLog(vs) || '') + (gl.getProgramInfoLog(prog) || ''); this.log && this.log('HATA', 'Gölgelendirici: ' + info.slice(0, 300)); console.error('GÖLGELENDİRİCİ', info.slice(0, 200)); if (/\btpS\b/.test(gl.getShaderSource(fs) || '')) { World.triFail = true; this.world && this.world.triRevert && this.world.triRevert(); } /* V30: ilgisiz bir efektin hatası duvar dokularını söndürmesin */ };
    R.info.autoReset = false; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.1; R.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(38, 1, .5, 220);
    const pm = new THREE.PMREMGenerator(R); this.scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; this.scene.environmentIntensity = .3; initIcons(R); setIconEnv(this.scene.environment);
    this.fx = new FX(this.scene, this.camera); this.world = new World(this.scene); this.phys = this.fx.phys = new Phys(this.scene, k => A.H.m && A.H.m.mats[k]); this.fx.wallAt = (x, z, r) => this.world.blocked(x, z, r); this.phys.onHit = (K, b) => { if (K.mu > .9) this.fx.decal(b.p.x, b.p.z, .3 + Math.random() * .35, 12, { dur: 7, opacity: .85 }); };
    this.fx.fol = id => { const e = this.ents.get(id); return e ? { x: e.mesh.position.x, z: e.mesh.position.z } : null; };
    this.fx.onDalga = (x, z, r, d) => { itme(x, z, r, d); if (this.settings.shake) this.composer?.dalga?.(x, z, r, d); };
    this.fx.cam = this.camera; this.fx.onUyari = (x, y, r, t) => uyari(this, x, y, r, t); this.fx.onBlast = (x, z, r) => { this.phys.blast(x, z, r * 1.5, 4 + r * 1.4); blastShards(x, z, r * 1.5, 4 + r * 1.4); this.cesetIt(x, z, r, 1); }; this.world.onWeather = on => { this.sound.weather(on); if (on) this.ui.msg('⛈ Fırtına yaklaşıyor…', '#9ab8d8'); }; this.world.onThunder = () => { setTimeout(() => this.sound.play('quake', undefined, undefined, .3), 300 + Math.random() * 900); if (this.settings.shake) this.fx.shake = Math.max(this.fx.shake, .12); }; this.sound = new Sound(); this.ui = new UI(this); this.logs = []; this.party = [];
    addEventListener('error', e => { const k = (e.message || '') + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno + ':' + e.colno, E = (this._errs ||= {}); E[k] = (E[k] || 0) + 1; if (E[k] <= 2 || E[k] % 500 === 0) this.log('HATA', k + (E[k] > 1 ? ' (x' + E[k] + ')' : '')); });
    this.ov = $('#ov'); this.ctx = this.ov.getContext('2d');
    this.ents = new Map(); this.drops = new Map(); this.nums = []; this.me = null; this.pos = { x: 0, y: 0 }; this.face = 0; this.keys = {}; this.mouse = { x: 0, y: 0, gp: new THREE.Vector3(), down: false };
    this.camPos = new THREE.Vector3(); this._pm = new THREE.Matrix4(); this.perf = { n: 0, sum: 0, min: 999, t: 0, scale: 1, low: 0, high: 0 }; this.frames = 0; this.fpsT = 0; this.combat = 0; this.lastSend = 0; this.joy = { x: 0, y: 0, id: null }; this.held = {};
    this.iq = +localStorage.getItem('kul_iq') || 1; this.cull = new Cull(); this.ray = new THREE.Raycaster(); this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    if (TOUCH) document.body.classList.add('touch');
    addEventListener('resize', () => { this._rsz = 1; }); this.resize();
    this.applySettings(); this.initInput(); this.connect(); setTimeout(() => this.assetP && this.assetP.then(() => { if (this.ui.panel) this.ui.render(); }), 0);
    A.lowq = this.settings.q <= 1; // zayıf cihaz (Mali vb.): sade kayalar ve sade kahraman modeli
    this.assetP = loadAssets((p => { const v = $('#ver'); if (v) v.dataset.p = Math.round(p * 100); const l = $('#loading'); const li = l.querySelector('.lp i'); if (li && !l.classList.contains('hidden')) li.style.width = Math.round(p * 30) + '%'; }), R, this.settings.q === 3, TOUCH); // v18: telefonda kalite aynı; gölge için ikinci (1K) kopyalar yüklenmez (bellek)
    this.assetP.then(ok => { this.assetsReady = !!ok; if (ok && this._drawLook && !this.zone) this._drawLook(); });
    this.last = performance.now(); requestAnimationFrame(t => this.loop(t));
  }
  // ---------- ayarlar ----------
  setSetting(k, v) { this.settings[k] = v; if (k === 'mg') { MIGFER.v = v; for (const e of this.ents.values()) if (e.k === 'p' && e.wr) { const w = e.wr; e.wr = null; this.setLook(e, w); } } lsSet('kul_set', this.settings); this.applySettings(k); }
  applySettings(k) {
    const s = this.settings, q = s.q; if (k === 'cap') { this._rr = null; this._rrS = null; this._rrT = 0; }
    this.ys = [1, 1.18, 1.36][s.ys] || 1; document.documentElement.style.setProperty('--ys', this.ys); document.body.classList.toggle('rk', !!s.rk); AYIRT.value = s.rk ? 1 : 0; // v29 yazı boyu + renk körü yardımı
    A.heroMon = true; // görünüm kaliteyle değişmez
    if (k === 'q' && A.loading && (q === 3) !== !!A.hd) this.ui.msg(q === 3 ? 'Ultra paketleri (2K doku, HD model) oyunu yeniden açınca yüklenir.' : 'Hafif paketlere dönmek için oyunu yeniden açın.', '#ffd27a');
    this.applyRes();
    this.fx.setQuality(q); if (this.world.root) this.world.setQuality(q, this.renderer); else this.renderer.shadowMap.enabled = q > 0;
    if (this.composerQ !== q) {
      if (this.composer) { this.composer.dispose(); this.composer = null; } this.composerQ = q;
      this.composer = new Boru(this.renderer, this.scene, this.camera, q, TOUCH); this.grade = this.composer; this.resize(); // v29: client/goruntu29.js — son geçiş tam çözünürlükte, iç görüntüyü keskinleştirerek büyütür (v25 uyarlanır iç çözünürlük)
    }
    $('#fps').classList.toggle('hidden', !s.fps);
    this.sound.setVol('master', s.master); this.sound.setVol('music', s.music); this.sound.setVol('sfx', s.sfx); this.sound.setVol('vo', s.vo ?? 1);
  }
  resize() {
    const w = innerWidth, h = innerHeight; { const cv = this.renderer.domElement, p = this.renderer.getPixelRatio(); if (cv.width !== Math.floor(w * p) || cv.height !== Math.floor(h * p)) this.renderer.setSize(w, h, false); } this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    const d = Math.min(devicePixelRatio, TOUCH ? 1.5 : 2); this.ov.width = w * d; this.ov.height = h * d; this.ctx.setTransform(d, 0, 0, d, 0, 0);
    if (this.composer) { const pr = this.renderer.getPixelRatio() * (this.iq || 1); this.composer._pixelRatio = 1; this.composer.kis = this.settings.q >= 2 ? this.hk || 1 : 1; this.composer.setSize(Math.round(w * pr), Math.round(h * pr)); }
    this.fx?.mat && (this.fx.mat.uniforms.uScale.value = h * .6 * this.renderer.getPixelRatio() * (this.iq || 1));
  }
  // ---------- ağ ----------
  connect() {
    this.openWs(true);
    fetch('/info').then(r => r.json()).then(i => { this.srvVer = i.ver; this.srvAddr = i.ips && i.ips.length ? i.ips.map(ip => `http://${ip}:${i.port}`).join('  veya  ') : location.origin; this.srvIps = (i.ips || []).map(ip => ({ ip, url: `http://${ip}:${i.port}`, kind: /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(ip) ? 'Tailscale (uzaktan)' : /^192\.168\.(43|49|137)\.|^10\.\d+\.\d+\.1$|^172\.20\.10\.1$/.test(ip) ? 'Telefon hotspot' : 'Wi-Fi / yerel ağ' })); $('#ver').textContent = 'Sürüm ' + (i.ver || D.VERSION); if (i.ips?.length) $('#hostinfo').innerHTML = `Sunucu: ${i.name || ''} • ${i.ips.map(ip => `<b>${ip}:${i.port}</b>`).join(' / ')}`; }).catch(() => { });
  }
  // v18 bağlantı: kopunca sayfayı yenilemeden (varlıkları yeniden indirmeden) arka planda yeniden bağlan ve aynı hesapla gir.
  // Canlılık: sunucudan 6 sn hiç veri gelmezse (yarı açık TCP: Wi-Fi↔mobil geçişi, uyku) bağlantıyı kendimiz kapatıp yeniden kurarız.
  openWs(first) {
    const ws = this.ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host); this._rx = performance.now();
    ws.onopen = () => { if (first || !this.me || !this.name || !this.pw) { ws.send(JSON.stringify({ t: 'list', dvc: this.dvcId().dvc })); return; }
      const { dvc, dvc0 } = this.dvcId(), host = ['127.0.0.1', 'localhost', '::1', '[::1]'].includes(location.hostname) ? 1 : 0; this._reconn = 1;
      ws.send(JSON.stringify({ t: 'join', name: this.name, pass: this.pw, dvc, dvc0, host })); this.log('BAĞLANTI', 'Yeniden bağlandı'); };
    ws.onmessage = e => { this._rx = performance.now(); if (this._rcN) { this._rcN = 0; $('#conn').classList.add('hidden'); } this.onMsg(JSON.parse(e.data)); };
    ws.onclose = () => { if (this.ws !== ws) return; this.log('BAĞLANTI', 'Sunucu bağlantısı koptu'); if (this.kicked) return;
      if (this.me && this.pw && (this._rcN = (this._rcN || 0) + 1) <= 300) { const b = $('#conn'); b.classList.remove('hidden'); b.querySelector('b').textContent = 'Bağlantı koptu — yeniden bağlanılıyor…'; b.querySelector('p').textContent = `Deneme ${this._rcN} — sunucu telefonu yeniden başlıyorsa bekleyin`; b.querySelector('button').classList.add('hidden'); setTimeout(() => this.openWs(false), Math.min(3000, 500 * this._rcN)); return; }
      this.connBox('Sunucu bağlantısı koptu', true); };
    clearInterval(this._wd); let wl = performance.now(); this._wd = setInterval(() => { const nw = performance.now(), blocked = nw - wl > 4000; wl = nw; /* sekme/yükleme donması ise sayma */ if (blocked) { this._rx = Math.max(this._rx, nw - 2000); return; } if (this.ws === ws && ws.readyState === 1 && this.me && !document.hidden && nw - this._rx > 8000) { this.log('BAĞLANTI', 'Sunucu 8 sn sessiz: yeniden kuruluyor'); try { ws.close(); } catch { } ws.onclose(); } }, 2000);
  }
  // v17.2 cihaz kimliği: oyun uygulamasında (APK) uygulamanın kalıcı kimliği — adres (Wi-Fi/Tailscale) değişse de aynı kalır; tarayıcıda yerel bellek
  dvcId() { const ls = () => { let d = lsGet('kul_dvc', ''); if (!/^[0-9a-f]{32}$/.test(d)) { d = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); lsSet('kul_dvc', d); } return d; };
    let k = null; try { k = window.KD && KD.deviceId && KD.deviceId(); } catch { } if (k && /^[0-9a-f]{32}$/.test(k)) { const old = lsGet('kul_dvc', ''); return { dvc: k, dvc0: /^[0-9a-f]{32}$/.test(old) && old !== k ? old : undefined }; } return { dvc: ls() }; }
  connBox(text, wait) {
    const b = $('#conn'); b.classList.remove('hidden'); b.querySelector('b').textContent = text; const p = b.querySelector('p'), btn = b.querySelector('button');
    btn.onclick = () => location.reload();
    if (!wait) { p.textContent = ''; btn.textContent = 'Yeniden Giriş'; btn.classList.remove('hidden'); return; }
    p.textContent = 'Sunucu bekleniyor…'; btn.classList.add('hidden');
    const poll = () => fetch('/info', { cache: 'no-store' }).then(r => r.json()).then(i => {
      if (this.updVer || (i.ver && this.ver && i.ver !== this.ver)) { p.textContent = `Sunucu güncellendi: sürüm ${i.ver}. Devam etmek için güncelleyin.`; btn.textContent = 'Güncelle'; btn.classList.remove('hidden'); }
      else { if (this.me) sessionStorage.setItem('kul_auto', '1'); location.reload(); } // v17.2: koptuktan sonra kendiliğinden yeniden gir
    }).catch(() => { if (++this._pollN === 5) p.textContent = 'Sunucuya ulaşılamıyor. Wi-Fi ↔ mobil veri değiştiyse bu adres artık çalışmıyor olabilir: oyun uygulamasında sunucunun Tailscale (100.x) adresiyle bağlanın.'; setTimeout(poll, 2000); });
    this._pollN = 0;
    setTimeout(poll, 1500);
  }
  log(type, text) { if (['BAĞLANTI', 'GRAFİK', 'EKRAN', 'YÜKLEME'].includes(type)) { const q = this._clq ||= []; if (q.length < 12) q.push(`[${type}] ${text}`.slice(0, 300)); if (this.ws?.readyState === 1 && this.me && performance.now() - (this._clT || 0) > 10500) { this._clT = performance.now(); this.send({ t: 'clog', s: q.splice(0).join(' | ').slice(0, 400) }); } }
    if ((type === 'TAKILMA' || type === 'FPS') && this.ws?.readyState === 1) { const n = performance.now(); if (type === 'FPS' || n - (this._clT || 0) > 15000) { this._clT = n; this.send({ t: 'clog', s: `[${type}] ${text}`.slice(0, 400) }); } } const d = new Date(); this.logs.push(`${d.toLocaleDateString('tr-TR')} ${d.toLocaleTimeString('tr-TR')}  [${type}] ${text}`); if (this.logs.length > 4000) this.logs.shift(); }
  saveText(name, text) {
    if (window.KD && KD.saveText) { const r = KD.saveText(name, text); this.ui.msg(r ? 'Kaydedildi: ' + r : 'Kaydedilemedi', r ? '#8f8' : '#f88'); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  downloadLog() { const st = new Date().toISOString().slice(0, 16).replace(/[T:]/g, '-'); this.saveText(`BabaMasallari_oyun_gunluk_${st}.txt`, `Baba Masalları oyun günlüğü\nOyuncu: ${this.name || '-'} • Sürüm ${this.ver || D.VERSION} • ${navigator.userAgent}\n\n` + this.logs.join('\n')); }
  send(o) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(o)); }
  onMsg(m) {
    if (this._evN && m.t !== 's') this._evN[m.t] = (this._evN[m.t] || 0) + 1;
    switch (m.t) {
      case 's': this.snapshot(m); break;
      case 'list': this.menu(m); break;
      case 'upres': if (m.up != null) { this.addNum(this.pos.x, this.pos.y, m.ok ? `+${m.up}!` : m.kept ? '🛡 Korundu' : `+${m.up}`, m.ok ? '#ffd34a' : '#ff6060', 30); if (!m.ok) this.fx.sparks?.(this.pos.x, 1.2, this.pos.y, 0xff5030, 14); } this.ui.msg((m.ok ? '✔ Başarılı: ' : '✘ Başarısız: ') + m.name + (m.life ? ` (ek seçenek +${(m.opt || 0) * 4})` : ''), m.ok ? '#7fff7f' : '#ff6060', m.chaos || m.wing); if (m.ok) this.fx.pillar(this.pos.x, this.pos.y, 1, 5, m.chaos || m.wing ? 0xffd040 : 0x7fd4ff, 1); break;
      case 'welcome': this.log('GİRİŞ', `${m.name} olarak girildi (sürüm ${m.ver}) • GPU: ${this.gpuName()} • ekran ${innerWidth}x${innerHeight}@${devicePixelRatio}`); this.isAdmin = !!m.admin; $('#admbtn').classList.toggle('hidden', !m.admin); this.ver = m.ver; this.myId = m.id; this.name = m.name; this.cls = m.cls; this.race = m.race; $('#menu').classList.add('hidden'); $('#hud').classList.remove('hidden'); if (!this._reconn) { this.ui.buildSkillbar(); this.buildMobile(); } this._reconn = 0; break;
      case 'zone': if (this.auto) this.toggleAuto(false); this.enterZone(m); break;
      case 'lvlup': { const e = this.ents.get(this.myId); if (e?.yd) e.yd.zafer = 2.6; this.yuzGoster(2.6); } this.ui.levelUp(m); this.sound.play('levelup'); break;
      case 'inv': this.inv = m; this.ui.setInv(m); this.updateMyModel(); this.zTitle(); this.vilSync(); break;
      case 'vil': { const V = D.VILLAGES[m.v]; this.vilSync(); this.ui.place(V.n, m.burn ? 'Yanıyor' : D.VIL_STAGE[m.s], m.s === 0 ? V.d : m.s >= 1 ? V.svc : ''); break; }
      case 'ug': ugMesaj(this, m); break;
      case 'tide': { const b = $('#tidebox') || (() => { const d = document.createElement('div'); d.id = 'tidebox'; d.style.cssText = 'margin-top:6px;background:rgba(70,8,0,.75);border:1px solid #c03010;padding:5px 8px;border-radius:4px;font-size:13px;color:#ffc0a0'; $('#tl').appendChild(d); return d; })();
        clearTimeout(this._tdT); this._tdT = setTimeout(() => b.remove(), 2500); b.innerHTML = `🔥 <b>Kanlı Gelgit</b> — ${esc(m.r)} ${Math.floor(m.sec / 60)}:${String(m.sec % 60).padStart(2, '0')}<br>Kor: <b style="color:#ffb040">${m.kor}</b> • Tehdit <span style="display:inline-block;width:60px;height:6px;background:#300;vertical-align:middle"><span style="display:block;height:100%;width:${Math.min(100, m.thr)}%;background:#f30"></span></span> • Kin Kalbi ${m.h}`; break; }
      case 'story': if (m.q) { this.sound.play('k_bell'); this.ui.scene(m.q, m); break; } this.ui.msg(`📖 ${m.who}: “${m.text}”`, '#e0c080', 1); this.sound.play('k_bell'); break;
      case 'oldu': { const e = x => String(x).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), IP = { 'alan saldırısı': 'Yerdeki kızıl işareti görünce kaçın; işaret dolunca vurur.', mermi: 'Mermi düz gider: yana adım atmak ya da kaçınma yeter.', hamle: 'Hamleden önce gerilir; o an yana kaçının.', 'yakın vuruş': 'Etrafınız sarılınca kaçınmayla halkadan çıkın.', 'tehlikeli alan': 'Yanan, zehirli ya da donmuş zeminde beklemeyin.' };
        if (m.son) $('#death p').innerHTML = `<b>${e(m.son.a)}</b> · ${e(m.son.y)} · ${m.son.d} hasar` + (m.L.length > 1 || m.L[0]?.n > 1 ? `<small>Son 5 saniye: ${m.L.map(q => `${e(q.a)} (${e(q.y)}${q.n > 1 ? ' ×' + q.n : ''}) ${Math.round(q.d / m.hp * 100)}%`).join(' · ')}</small>` : '') + `<i>${IP[(m.L[0] || m.son).y] || ''}</i>`; break; }
      case 'msg': this.log('MESAJ', m.text); if (/^\S+ (Şeytan Meydanı|ŞEYTAN MEYDANI|Kan Kalesi|KAN KALESİ)/.test(m.text) && $('#boss')?.classList.contains('hidden') === false) break; /* boss dövüşünde etkinlik duyurusu sahneyi bölmesin */ this.ui.msg(m.text, m.c, m.big); this.sound.vo(m.text); if (m.big) this.sound.play('levelup'); break;
      case 'duelinv': if (confirm(`${m.from} seni düelloya çağırıyor. Kabul ediyor musun?`)) this.send({ t: 'duel_ok' }); break;
      case 'clinv': if (confirm(`${m.from} seni «${m.clan}» klanına davet ediyor. Katılmak ister misin?`)) this.send({ t: 'cl_accept' }); break;
      case 'chat': this.log('SOHBET', `[${{ p: 'parti', w: 'fısıltı', c: 'klan' }[m.ch] || 'genel'}] ${m.from}: ${m.text}`); this.ui.chat(m.from, m.text, m.ch); this.sound.play('ui'); break;
      case 'party': this.party = m.list; this.ui.partyHud(m.list, this.myId); if (this.ui.panel === 'party') this.ui.render(); break;
      case 'rank': this.ui.rank = m.cats; if (this.ui.panel === 'ach') this.ui.render(); break;
      case 'plist': this.ui.plist = m.list; if (this.ui.panel === 'party') this.ui.render(); break;
      case 'pinvite': { const b = $('#pinv'); b.classList.remove('hidden'); b.querySelector('span').textContent = `👥 ${m.from} seni partiye davet ediyor`; b.querySelectorAll('button').forEach(x => x.onclick = () => { this.send({ t: x.dataset.a === '1' ? 'pacc' : 'pdec' }); b.classList.add('hidden'); }); this.sound.play('rare'); this.log('PARTİ', m.from + ' davet etti'); break; }
      case 'tr_invite': { const b = $('#trinv'); b.classList.remove('hidden'); b.querySelector('span').textContent = `🤝 ${m.from} seninle takas yapmak istiyor`; b.querySelectorAll('button').forEach(x => x.onclick = () => { this.send({ t: x.dataset.a === '1' ? 'tr_acc' : 'tr_dec' }); b.classList.add('hidden'); }); this.sound.play('rare'); break; }
      case 'tr': if (m.closed) { this.trade = null; if (this.ui.panel === 'trade') this.ui.close(true); } else { const first = !this.trade; this.trade = m; if (first) this.log('TAKAS', m.with + ' ile başladı'); if (this.ui.panel !== 'trade') this.ui.open('trade'); else this.ui.render(); } break;
      case 'adm_log': this.ui.admLog = m.text; if (this.ui.panel === 'admin') this.ui.render(); break;
      case 'drop': this.addDrop(m.d); break;
      case 'undrop': this.removeDrop(m.id); break;
      case 'tip': this.ui.tip(m.s); break;
      case 'lore': { if (m.k) { this.ui.lore(m.k); break; } const L = D.LORE[m.n]; if (L) this.sound.vo(L.x, 'sahne'); if (L) this.ui.popup(`📜 ${L.t}`, `<p style="font-style:italic;color:#d8c8a0;line-height:1.5">“${L.x}”</p>${L.b ? `<p style="color:#ffb060;margin:6px 0">⚔ Öğrendin: ${L.b}</p>` : ''}<small style="color:#998">Toplanan notlar: ${m.have} / ${D.LORE.length}</small>`); this.sound.play('pickup', this.pos.x, this.pos.y, .6); break; }
      case 'sdone': { const q = D.SIDEQ[m.q]; if (q) this.ui.popup(`📜 ${q.t}`, `<p style="font-style:italic;color:#d8c8a0;line-height:1.5">${m.en}</p>`); break; }
      case 'tele': {
        if (m.leap || m.dash) this.jump = { fx: this.pos.x, fy: this.pos.y, tx: m.x, ty: m.y, t: 0, d: m.leap || m.dash, h: m.leap ? 3 : 0 };
        else { this.pos.x = m.x; this.pos.y = m.y; this.fx.emit(m.x, 1, m.y, { n: 20, c: 0xaa88ff, sp: 2, up: 3, life: .5, s: .3 }); }
        this.moveTarget = null; break;
      }
      case 'flow': { const F = $('#flow'); [...F.children].forEach((c, i) => c.classList.toggle('on', i < m.n)); F.classList.toggle('full', m.n >= 5); F.style.opacity = m.n ? 1 : .0; clearTimeout(this._flT); this._flT = setTimeout(() => { F.style.opacity = 0; }, 6000); break; }
      case 'gold': this.sound.play('gold', this.pos.x, this.pos.y, .7); this.addNum(this.pos.x, this.pos.y, '+' + m.v + ' 💰', '#ffd34a', 14); break;
      case 'sfx': this.sound.play(m.n === 'pickup' && m.r >= 3 ? 'legend' : m.n); break;
      case 'nores': if (performance.now() - (this._nr || 0) > 1500) { this._nr = performance.now(); this.sound.play('nores'); this.ui.msg('Yetersiz ' + D.CLASSES[this.cls].res, '#8af'); } break;
      case 'gambled': this.ui._gres = m.item; this.sound.play(m.item.rarity >= 3 ? 'legend' : m.item.rarity === 2 ? 'rare' : 'pickup'); break;
      case 'kick': this.kicked = true; this.connBox(m.text, false); break;
      case 'loginfail': $('#lerr').textContent = m.text; if (m.nochar) $('#create').classList.remove('hidden'); break;
      case 'update': this.updVer = m.ver; $('#upd').classList.remove('hidden'); $('#upd span').textContent = `🔔 Yeni sürüm ${m.ver} yayınlandı${m.notes ? ': ' + m.notes : ''}`; $('#upd button').onclick = () => location.reload(); this.sound.play('ui'); break;
      case 'acct': { const old = lsGet('kul_login', null); this.name = m.name; this.pw = m.pw; if (old) lsSet('kul_login', old.p ? { n: m.name, p: m.pw } : { n: m.name }); this.ui.acctErr = ''; if (this.ui.panel === 'settings') this.ui.render(); break; }
      case 'quest': if (this.ui.inv) { this.ui.inv.q = m.q; this.ui.inv.qb = m.qb; this.ui.questHud(); if (this.ui.panel === 'quest') this.ui.render(); } break;
      case 'acctfail': this.ui.acctErr = m.text; if (this.ui.panel === 'settings') this.ui.render(); break;
      case 'adm_list': this.ui.admData = m; if (this.ui.panel === 'admin') this.ui.render(); break;
    }
  }
  // ---------- menü ----------
  menu(m) {
    const ch = $('#chars');
    ch.innerHTML = m.chars.length ? '<div class="lbl" style="width:100%">Kayıtlı Kahramanlar</div>' + m.chars.map(c => `<div class="card" data-n="${esc(c.name)}" style="--art:url(assets/art/c_${esc(c.cls)}.webp)"><b>${esc(c.name)}</b><small>${D.RACES[c.race]?.name || ''} ${D.CLASSES[c.cls]?.name || ''} — Seviye ${c.lvl}${c.para ? ' • P' + c.para : ''}${m.online.includes(c.name) ? ' <span style="color:#7f7">(oyunda)</span>' : ''}</small></div>`).join('') : '';
    ch.querySelectorAll('.card').forEach(el => el.onclick = () => { $('#cname').value = el.dataset.n; $('#cpass').focus(); });
    let race = 'human', cls = 'barb';
    const rc = $('#races'), cc = $('#classes');
    rc.innerHTML = Object.entries(D.RACES).map(([k, r]) => `<div class="card ${k === race ? 'sel' : ''}" data-k="${k}"><b>${r.name}</b><small>${r.desc}</small></div>`).join('');
    cc.innerHTML = Object.entries(D.CLASSES).map(([k, c]) => `<div class="card ${k === cls ? 'sel' : ''}" data-k="${k}"><img src="assets/art/c_${k}.webp" alt="" loading="lazy"><b>${c.name}</b></div>`).join('');
    // seçilen sınıf: boyalı tablo + kimliği + ilk becerileri (adlarıyla)
    const showCls = () => { const c = D.CLASSES[cls]; $('#cdet').style.setProperty('--art', `url(assets/art/c_${cls}.webp)`); $('#cdet').innerHTML = `<div class="cd"><h2>${c.name}</h2><p>${c.desc}</p><p class="st"><b>${D.STAT_NAME[c.prim]}</b> ${c.res}${D.RES_TIP[cls] ? ', ' + D.RES_TIP[cls] : ''}</p><div class="cs">${c.skills.slice(0, 5).map(q => `<span>${D.skIcon(q)}<small>${D.SKILLS[q].name}</small></span>`).join('')}</div></div>`; }; showCls();
    const pickc = (box, cb) => box.querySelectorAll('.card').forEach(el => el.onclick = () => { box.querySelectorAll('.card').forEach(x => x.classList.remove('sel')); el.classList.add('sel'); cb(el.dataset.k); });
    pickc(rc, k => { race = k; nl.s = 0; this._drawLook && this._drawLook(); }); pickc(cc, k => { cls = k; showCls(); this._drawLook && this._drawLook(); });
    const saved = lsGet('kul_login', null); if (saved) { $('#cname').value = saved.n; $('#cpass').value = saved.p || ''; }
    $('#newtog').onclick = () => $('#create').classList.toggle('hidden');
    if (sessionStorage.getItem('kul_auto') && saved && saved.p) { sessionStorage.removeItem('kul_auto'); setTimeout(() => join(false), 300); } // bağlantı kopup geri gelince otomatik giriş
    const join = create => {
      const n = $('#cname').value.trim(), pw = $('#cpass').value; $('#lerr').textContent = '';
      if (!n) { $('#cname').focus(); return; } if (pw.length < 4) { $('#lerr').textContent = 'Şifre en az 4 karakter olmalı'; $('#cpass').focus(); return; }
      if (create && m.chars.some(c => c.name.toLowerCase() === n.toLowerCase())) { $('#lerr').textContent = 'Bu isim alınmış. Kendi kahramanınsa "Giriş Yap" de.'; return; }
      lsSet('kul_login', $('#crem').checked ? { n, p: pw } : { n }); this.pw = pw; this.sound.init();
      // v18 cihaz kimliği: hesap ilk girdiği cihaza bağlanır; yalnız sunucu cihazı başka hesaplara girebilir
      const { dvc, dvc0 } = this.dvcId(), host = ['127.0.0.1', 'localhost', '::1', '[::1]'].includes(location.hostname) ? 1 : 0;
      this.send(create ? { t: 'join', name: n, pass: pw, cls, race, look: this.newLook, dvc, dvc0, host } : { t: 'join', name: n, pass: pw, dvc, dvc0, host });
      if (TOUCH && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().then(() => screen.orientation?.lock?.('landscape')).catch(() => { });
    };
    const nl = this.newLook = { ...D.LOOK_DEF };
    // canlı önizleme: ırk, sınıf, ten ve beden seçimi anında görünür
    const GEAR0 = {}, drawLook = () => { const pu = this.assetsReady ? portraitURL(cls, race, D.RACES[race], D.lookStr(GEAR0[cls] ||= Object.fromEntries(['weapon', 'chest', 'gloves', 'boots'].map(q => [q, D.genItem(40, 2, q, cls)])), nl)) : null; // önizleme zırhlı; miğfer yok ki yüz ve saç seçimi görünsün
      $('#lookbox').innerHTML = (pu ? `<img src="${pu}" style="float:right;width:min(240px,40%);margin:0 0 6px 12px;border:1px solid #4a3020;border-radius:6px;background:#0a0604">` : '<small style="float:right;opacity:.7">Önizleme modeller yüklenince görünür</small>') + this.ui.lookEditorHTML(nl, race); this.ui.bindLook($('#lookbox'), nl, drawLook); }; drawLook();
    this._drawLook = drawLook;
    $('#lgo').onclick = () => join(false); $('#go').onclick = () => join(true);
    $('#cpass').onkeydown = e => { if (e.key === 'Enter') join(false); };
  }
  // ---------- bölge ----------
  async enterZone(z) { izSifirla(); this._sir = []; if (this.ug) this.ug.v = this.ug.k = this.ug.nef = 0;
    // eski bölgenin nesnelerini HEMEN temizle (yükleme beklenirken gelen yeni ganimet sonradan silinmesin)
    witsClear(this); for (const e of this.ents.values()) { dropForm(this, e); drop28(e); this.freeEnt(e.mesh); } this.ents.clear();
    for (const d of this.drops.values()) this.freeDrop(d.mesh); this.drops.clear();
    this.ui.loadArt(z); const prog = v => { const l = $('#loading .lp i'); if (l) l.style.width = v + '%'; }; $('#loading').classList.remove('hidden'); this._shown = 0; this.zoneReady = false; const yk = [performance.now()]; await this.assetP; try { const Z = D.ZONES[z.id || z.zone] || {}, P = z.pool || Z.pool || [], W = D.REGIONS.flatMap(r => [...r.pool, r.chief]), town = z.type === 'town', mt = z.type === 'wilds' ? W : P.length > 16 ? [] : [...P, Z.boss]; /* v25: kasabada ova canavarları arkada yüklenir; bölgeye girerken en çok 5 sn beklenir, yetişmeyen model gelince belirir */ const um = ensureUM([...new Set([...(town ? W : mt), ...(KMON[this.cls] || [])])], !town); if (!town) preload27(this.cls); await Promise.all([town ? 0 : Promise.race([um, new Promise(r => setTimeout(r, 5000))]), ensurePH([...phOf(z.props), ...(z.props || []).filter(p => p.k === 'deco').map(p => p.m), ...(z.type === 'wilds' ? PH19_WILD : []), ...((z.props || []).some(p => p.k === 'urn' || p.k === 'crate') ? ['e_jug1', 'e_jug2', 'e_jug3', 'e_amph'] : [])])]); } catch { } yk.push(performance.now()); this.zoneReady = true; this.fx.clear(); for (const e of this.ents.values()) e.au30 = null; this.nums = [];
    this.log('BÖLGE', z.name); this.zone = z; this.world.build(z, this.settings.q, this.renderer); this.phys.clear(); clearShards(); FILL.value.setHex({ d2: 0x8fa0b8, d5: 0x8fa0b8, town: 0x3c3c40 }[z.type === 'dungeon' ? 'd' + z.theme : z.type] ?? 0x707a8a); RIM.value.setHex({ d2: 0x9ab0d0, d5: 0x9ab0d0, d0: 0x8a8478, d1: 0x6c7ea8, d3: 0x7c9cc4, d4: 0x80886a }[z.type === 'dungeon' ? 'd' + z.theme : ''] ?? 0x8088a0); if (z.type === 'dungeon') { FILL.value.multiplyScalar(1.7); RIM.value.multiplyScalar(2.1); } /* v29: karanlık zeminde karakter kenarı okunur */ this.world.applyCut(); this.pos = { x: z.x, y: z.y }; this.moveTarget = null; this.target = null; this.jump = null;
    this.ui.lore('p'); this.ui.lore('z:' + z.zid); // v20 masal kartları (ilk kez görülünce, sırayla)
    this.zTitle(); $('#retbtn').classList.toggle('hidden', !z.ret); $('#tpbtn').classList.toggle('hidden', z.type === 'town');
    this.sound.weather(false); this.sound.ambKey = z.hall ? 'amb_hall' : /^d1:\d+:[01]/.test(z.key) ? 'amb_cellar' + (+z.key.split(':')[2] + 1) : z.type === 'dungeon' ? AMB_THEME[z.theme] : null; this.sound.startMusic(z.music); this.sound.setReverb(z.type === 'dungeon' ? .18 : z.type === 'town' ? .05 : .08);
    this.sound.play('portal');
    this.ui.close(); this.ui.hideTip(); this.snapCam = true;
    prog(35); await Promise.race([Promise.all([...(this.world.texP || []), texFlush()]), new Promise(r => setTimeout(r, 25000))]);
    prog(65); yk.push(performance.now()); this.cull.clear(); await this.prewarm(z, prog); prog(92); yk.push(performance.now()); this.cull.scan(this.world.root);
    // eşya ikonları (her biri ayrı gölgelendirici + GPU okuması) oyun açılınca takılma yapıyordu: yükleme ekranındayken çiz
    if (this.inv) { const its = [...Object.values(this.inv.eq || {}), ...(this.inv.inv || [])].filter(it => it && it.slot); const t0 = performance.now(); for (const it of its) { try { if ((it.slot === 'weapon' || it.slot === 'helm') && performance.now() - t0 < 4000) await wepReady(it.base, D.itemVar(it)); itemIconURL(it); } catch {} await nefes(); /* her simge ekran kartından geri okunur: 60 eşya tek nefeste sayfayı kilitliyordu */ } }
    if (!this._portraitWarm && this.inv) { this._portraitWarm = 1; try { portraitURL(this.cls, this.race, D.RACES[this.race], D.lookStr(this.inv.eq, this.inv.look)); } catch {} } // karakter paneli ilk açılışta takılmasın
    this._prgSeen = new Set(this.renderer.info.programs || []);
    this.log('YÜKLEME', `${z.name}: indirme ${((yk[1] - yk[0]) / 1e3).toFixed(1)} kurma ${((yk[2] - yk[1]) / 1e3).toFixed(1)} hazırlık ${((yk[3] - yk[2]) / 1e3).toFixed(1)} (${this._cizS}) simge ${((performance.now() - yk[3]) / 1e3).toFixed(1)} sn`); prog(100); this._shown = 1; requestAnimationFrame(() => requestAnimationFrame(() => $('#loading').classList.add('hidden'))); // perde, ilk gerçek kare çizildikten sonra kalkar
  }
  myLook() { return D.lookStr(this.inv.eq, this.inv.look); }
  yuzGoster(sn) { const el = document.getElementById('portre'); if (!el) return; el.classList.add('buyuk'); clearTimeout(this._ygT); this._ygT = setTimeout(() => el.classList.remove('buyuk'), sn * 1e3); } // V31: seviye, zafer ve ölümde canlı yüz büyür
  updateMyModel() { const e = this.ents.get(this.myId); if (e) this.setLook(e, this.myLook()); }
  /** V31: ayı bedeni kahramanın çemberinden uzundur; burnu, sağrısı ya da yanı duvara girecekse model duvardan içeri kayar (çarpışma ve menzil değişmez) */
  postPay(e, dt) { const B = (x, y) => this.world.blocked(x, y, .25), s = Math.sin(e.mesh.rotation.y), c = Math.cos(e.mesh.rotation.y), X = this.pos.x, Y = this.pos.y; let ox = 0, oy = 0; for (const [u, v, w] of [[s, c, 1.5], [-s, -c, 1.5], [c, -s, .8], [-c, s, .8]]) for (let q = .4; q <= w; q += .22) if (B(X + u * q, Y + v * q)) { ox -= u * (w - q + .1); oy -= v * (w - q + .1); break; } for (let i = 0; i < 4 && (ox || oy) && B(X + ox, Y + oy); i++) { ox *= .6; oy *= .6; } const P = e.pay ||= [0, 0], k = 1 - Math.exp(-(dt || .016) * 9); P[0] += (ox - P[0]) * k; P[1] += (oy - P[1]) * k; e.mesh.position.x += P[0]; e.mesh.position.z += P[1]; }
  setLook(e, str) { if (e.wr === str || e.fm) return; e.wr = str; if (e.mesh.userData.gltf) applyLook(e.mesh, D.parseLook(str)); else if (e.id === this.myId) { this.freeEnt(e.mesh); this.ents.delete(e.id); } }
  // yeni gelen oyuncu/canavar: gölgelendiricisi arka planda (paralel) derlenene kadar gizli kalsın → oyun donmasın
  warmMesh(mesh) {
    const R = this.renderer; if (!R.compileAsync || !R.extensions.has('KHR_parallel_shader_compile')) return;
    mesh.visible = false;
    R.compileAsync(mesh, this.camera, this.scene).then(() => { mesh.visible = true; }, () => { mesh.visible = true; });
    setTimeout(() => { mesh.visible = true; }, 4000); // en geç 4 sn (1,5 sn Windows'a yetmiyordu: yarım derlenmiş model dövüşü 1 sn donduruyordu)
  }
  mkPlayer(cls, race, look) { return (A.ok && gltfPlayer(cls, race, D.RACES[race], look)) || playerModel(cls, race, D.RACES, D.CLASSES, Math.max(0, D.parseLook(look).wr)); }
  // çizim hatası: tüm malzemeleri yeniden derlet (bozuk program/uniform eşleşmesini onarır), bir kez kaydet
  renderHeal(err) {
    const now = performance.now(); if (now - (this._rHeal || 0) < 3000) return; this._rHeal = now; this._rErr = (this._rErr || 0) + 1;
    let bad = ''; this.scene.traverse(o => { const ms = o.material ? [].concat(o.material) : []; for (const m of ms) { m.needsUpdate = true; if (m.emissive && !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)) { delete m.emissive; delete m.emissiveIntensity; bad = bad || 'ışıma:' + (o.name || m.type); } if (!bad && m.isShaderMaterial && (m.fog || m.lights)) bad = o.name || m.type; } }); /* ışıma alanı olmayan (MeshBasic) malzemeye ışıma verilince her karede çöküyordu */
    this.log('HATA', 'çizim: ' + (err && err.message) + ' → malzemeler yenilendi' + (bad ? ' (şüpheli ' + bad + ')' : '') + ' ' + String(err && err.stack || '').split('\n')[1]);
  }
  goldify(mesh) { mesh.traverse(o => { if (o.isMesh && o.material && o.material.color) { o.material = o.material.clone(); o.material.color.setHex(0xffcc44); o.material.metalness = 1; o.material.roughness = .25; o.material.emissive = new THREE.Color(0x885500); o.material.emissiveIntensity = .9; } }); } // ışık eklenmez: ışık sayısı değişince tüm gölgelendiriciler yeniden derlenir (takılma/hata)
  mkMonster(type, def, elite, force) {
    if (OWN28[type]) return OWN28[type](); // boss sahalarının kendi varlıkları: model tablosunda yoklar
    if (umWait(type)) { ensureUM([type]); const ph = new THREE.Group(); ph.userData.pending = { type, def, elite }; return ph; } // v25: bölge listesinde olmayan tür (olay, çağrı) görününce yüklenir
    if (!hasGltfMonster(type)) return monsterModel(type, def, elite);
    // kare başına en fazla 3 ağır model kopyası: kalanlar sonraki karelerde (ani FPS düşüşü olmasın)
    // v18 akıcılık: kare başına model kopyalama bütçesi 6 ms (3 ağır kopya tek karede ~100 ms takılma yapıyordu — günlük 11); ilk kopya her zaman
    if (!force && ((this._mkN = (this._mkN || 0) + 1) > 3 || this._mkN > 1 && (this._mkMs || 0) > 6)) { const ph = new THREE.Group(); ph.userData.pending = { type, def, elite }; return ph; }
    const t0 = performance.now(); const m = gltfMonster(type); this._mkMs = (this._mkMs || 0) + performance.now() - t0;
    if (elite) { const col = elite === 1 ? 0x3366ff : elite === 2 ? 0xffcc00 : elite === 'a' ? 0x6fae58 : 0xff3300; /* 'a': senin için savaşan ölü */ const rg = new THREE.RingGeometry(.4, .76, 40, 4), ra = new Float32Array(rg.attributes.position.count * 4); /* v26: düz halka yerine kenarı eriyen kor iz */ for (let i = 0; i < ra.length / 4; i++) { const an = i % 41 / 40 * 6.283, w = [0, .22, .5, 1, 0][i / 41 | 0]; ra.set([1, 1, 1, w * (.72 + .28 * Math.sin(an * 5) * Math.sin(an * 3 + 1))], i * 4); } rg.setAttribute('color', new THREE.BufferAttribute(ra, 4)); const ring = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: col, vertexColors: true, transparent: true, opacity: elite === 3 ? .16 : elite === 'a' ? .3 : .5, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .03; ring.userData.own = 1; m.add(ring); m.userData.ring = ring; }
    return m;
  }
  // ---------- snapshot ----------
  snapshot(m) {
    if (!this.zoneReady) return;
    const now = performance.now(), seen = new Set();
    for (const a of m.e) {
      const id = a[0]; seen.add(id); let e = this.ents.get(id);
      if (!e) {
        let mesh, info;
        if (a[1] === 'p') { info = { name: a[9], cls: a[7], race: a[8], lvl: a[10] }; mesh = this.mkPlayer(a[7], a[8], a[11]); }
        else { const def = D.MONSTERS[a[7]]; if (def && def.boss) this.ui.lore('b:' + a[7]); info = { type: a[7], def, lvl: a[8], elite: a[9], name: a[10] || def.name, size: a[11] }; mesh = this.mkMonster(a[7], def, a[1] === 'a' && !/^c_/.test(a[7]) ? 'a' : a[9]); mesh.scale.setScalar(a[11]); if (/^Altın /.test(info.name)) this.goldify(mesh); if (a[1] === 'a' && !/^c_/.test(a[7])) mesh.traverse(o => { if (o.material && o.material.emissive) { o.material = o.material.clone(); o.material.emissive.setHex(0x3f6a34); o.material.emissiveIntensity = .3; } }); if (a[1] === 'a' && info.name.startsWith('Hayalet Kurt')) ghost28(mesh); } // v12 dost iskelet: yeşil parıltı
        mesh.position.set(a[2], 0, a[3]); this.scene.add(mesh); this.warmMesh(mesh);
        e = { id, k: a[1], mesh, info, s: { mv: 0, atk: -1, t: Math.random() * 6, flash: 0 }, buf: [], x: a[2], y: a[3], f: a[4], hp: a[5], wr: a[11] };
        this.ents.set(id, e);
        if (a[1] === 'm' && a[9] === 3) this.sound.play('roar', a[2], a[3]);
      }
      if (e.dying) continue;
      e.buf.push({ t: now, x: a[2], y: a[3], f: a[4] }); if (e.buf.length > 6) e.buf.shift();
      e.hp = a[5]; e.flags = a[6]; if (a[1] === 'p') { e.info.lvl = a[10]; if (e.id !== this.myId) this.setLook(e, a[11]); if (a[6] & 1 && !e.s.dead) { e.s.dead = true; if (e.id === this.myId) this.yuzGoster(5); } if (!(a[6] & 1) && e.s.dead) { e.s.dead = false; e.s.dt = 0; if (e.mesh.userData.body) { e.mesh.userData.body.rotation.x = 0; e.mesh.userData.body.position.y = 0; } } }
    }
    for (const f of m.fx) if (f.k === 'die') seen.add(f.id); // v25: ölen, ölüm olayı işlenmeden silinmesin (eskiden siliniyordu: ceset, savrulma, parçalanma ve ölüm sesi hiç çıkmıyordu)
    for (const [id, e] of this.ents) if (!seen.has(id) && !e.dying && !e._sir) { dropForm(this, e); drop28(e); this.freeEnt(e.mesh); this.ents.delete(id); }
    for (const f of sirala(this, m.fx)) { if (this._evN) this._evN[f.k] = (this._evN[f.k] || 0) + 1; this.event(f); }
    this.me = m.me; this.ui.hud(m.me); this.ev = m.ev;
    // parti, boss, olay
        if (now - (this._pt || 0) > 500) { this._pt = now; const b = [...this.ents.values()].find(e => e.k === 'm' && e.info.elite === 3 && !e.dying && Math.hypot(e.x - this.pos.x, e.y - this.pos.y) < 26); this.ui.boss(b ? { name: b.mvN && now < b.mvN[1] ? b.info.name + ' — ' + b.mvN[0] : b.info.name, hp: b.hp, stag: b.stag, hand: this.zone.hand || b.info.type === 'butcher', open: b.openT > now, eat: b.eatT > now ? (b.eatT - now) / b.eatD : 0 } : null); const bm = !!b; if (bm !== !!this.bossMus) { this.bossMus = bm; this.sound.startMusic(bm ? 'boss' : this.zone.music); }
      const eb = $('#evbox'); if (m.rf) { const r = m.rf; eb.classList.remove('hidden'); eb.innerHTML = `🌀 Kırık Diyar ${r.L} — ${r.s === 'run' ? `İlerleme %${r.p}` : r.s === 'boss' ? '<b style="color:#e6f">BEKÇİYİ ÖLDÜR!</b>' : r.s === 'fail' ? 'Süre doldu' : 'Tamamlandı ✔'} • ⌛ ${Math.floor(r.t / 60)}:${String(r.t % 60).padStart(2, '0')}<div style="height:5px;background:#301838;margin-top:3px;border-radius:3px"><div style="height:100%;width:${r.p}%;background:linear-gradient(90deg,#8030c0,#f070ff);border-radius:3px"></div></div>`; } else if (m.ev) { eb.classList.remove('hidden'); const E2 = m.ev, dm = Math.round(Math.hypot(E2.x - this.pos.x, E2.y - this.pos.y)), NM = { curse: '☠ Lanet Olayı', goblin: '💰 Hazine Goblini', hero: '👑 ' + (E2.n || 'Kahraman'), ritual: '🕯 Ritüel', wboss: E2.n || '☠ Dünya Bossu' }[E2.ty] || '☠ Olay'; eb.textContent = E2.s === 'wait' ? `${NM} — haritadaki kırmızı işarete git (${dm} m)` : E2.ty === 'goblin' ? `${NM} kaçıyor! ⌛ ${E2.t} sn (${dm} m)` : E2.ty === 'ritual' ? `${NM} — totemler ${E2.w}/3 • ⌛ ${E2.t} sn` : E2.ty === 'hero' || E2.ty === 'wboss' ? `${NM} — onu yen! ⌛ ${E2.t} sn (${dm} m)` : `${NM} — Dalga ${E2.w}/4: dayan!`; } else eb.classList.add('hidden'); }
    $('#death').classList.toggle('hidden', !m.me.dead); if (!!m.me.dead !== document.body.classList.contains('olu')) { document.body.classList.toggle('olu', !!m.me.dead); if (m.me.dead) $('#tip').classList.add('hidden'); } if (m.me.dead) $('#death span').textContent = `${Math.ceil(m.me.dead)} sn içinde dirileceksin…`;
    if (m.me.dead && !this.wasDead) { this.sound.play('death'); this.log('ÖLÜM', 'Kahraman düştü'); } this.wasDead = !!m.me.dead;
  }
  event(f) { if (f.k === 'cast') { if (f.id === this.myId) { this._yabT = 0; } else this._yabT = 1; } const p = pay(this, f); if (p === 1) return this.event0(f); const F = this.fx, m = F.mul; F.mul = m * p; F.soluk = p; try { this.event0(f); } finally { F.mul = m; F.soluk = 1; } }
  event0(f) {
    const S = this.sound, E = this.ents.get(f.id), fx = this.fx;
    switch (f.k) {
      case 'cast': {
        const sk = D.SKILLS[f.s]; if (f.sh) { /* v27: gölgenin hamlesi — sahibi oynamaz */ if (E?.shade) { const q = E.shade; q.s.atkNew = true; q.s.sk = f.s; q.s.animDur = .45; q.w.rotation.y = Math.PI / 2 - f.a; } fx.skillCast(f.s, sk, { ...f, id: 0 }); break; } if (E) { E.s.atkNew = true; E.s.sk = f.zk || f.s; E.s.zn = f.zn; E.s.anim = null; E.s.animDur = f.s === 'whirl' || f.s === 'quake' || f.s === 'meteor' ? .7 : sk.type === 'leap' ? .5 : .45; E.s.atk = 0; E.s.atkDur = sk.type === 'nova' && f.s === 'whirl' ? .45 : sk.type === 'melee' ? .32 : .3; E.s.kind = f.s === 'whirl' ? 'spin' : sk.type === 'melee' ? 'melee' : 'cast'; if (f.id !== this.myId) E.f = f.a; }
        { // v16 ses: atış (c_<element>) katmanlı; yakın dövüşte savurma + element tatlandırıcı (Diablo: atış + isabet iki vuruş)
          const mine = f.id === this.myId, se = this.sndEl(f.el, E?.info?.cls), cs = S.samples && S.samples['c_' + se];
          if (sk.type === 'buff' && sk.buff) S.play(buffSes(f.s, sk), f.x, f.y, mine ? .95 : .5); else if (sk.k28) { if (sk.snd) S.play(sk.snd, f.x, f.y, mine ? .8 : .5); } else if (sk.basic && mine && performance.now() - (this._bcT || 0) < 140) { } /* temel saldırı seri: her atışta ses yok */ else if (sk.type === 'melee' || sk.basic && !cs) { if (sk.basic) this._bcT = performance.now(); if (sk.snd) S.play(sk.snd, f.x, f.y, mine ? 1 : .6); if (cs && se !== 'phys') S.play('c_' + se, f.x, f.y, mine ? .45 : .25); }
          else if (cs) { if (sk.basic) this._bcT = performance.now(); S.play('c_' + se, f.x, f.y, (mine ? 1 : .55) * (sk.basic ? .5 : 1)); if (['nova', 'ground', 'leap', 'summon', 'buff', 'orbit', 'totem', 'turret', 'wall', 'barrage', 'mark', 'cone', 'rush'].includes(sk.type) && sk.snd) S.play(sk.snd, f.x, f.y, mine ? .55 : .3); }
          else if (sk.snd) S.play(sk.snd, f.x, f.y, mine ? 1 : .6); }
        fx.skillCast(f.s, sk, f); if (f.kd) kademe30(this, sk, f); if (sk.type === 'dash' || sk.type === 'leap') fx.dust(f.x, f.y, 1, 8);
        break;
      }
      case 'proj': fx.proj(f.id, f.x, f.y, f.vx, f.vy, f.c, f.s, f.l, f.sk, f.el); if (f.sk === 'k_s_ember') ember28(this, f.id); else proj28(this, f.id, f.sk, f.b); break;
      case 'px': fx.projEnd(f.id, f.x, f.y); break;
      case 'hit': if (E) { if ((f.w ?? 3) >= 7 && performance.now() - (this._ctT || 0) > 180) { this._ctT = performance.now(); const a = f.a ?? 0; this.cesetIt(E.x - Math.cos(a) * .7, E.y - Math.sin(a) * .7, 1.7, .7); } if (f.el) { E.hEl = f.el; E.hElT = performance.now(); } else if (f.o) E.hEl = null; E.s.flash = .15; if (f.o === this.myId) S.et(E.x, E.y, Math.min(1, (f.w ?? 3) / 9), this.sesTur(E)); const nw = performance.now(); if (!E.info.def?.boss && nw - (E.flT || 0) > 500) { E.flT = nw; E.s.hitNew = true; } { const a = f.a ?? Math.atan2(E.y - this.pos.y, E.x - this.pos.x), wt = (f.w ?? 3) / 9, kk = (.16 + .62 * wt) / Math.sqrt(E.info.size || 1); E.kb = { x: Math.cos(a) * kk, z: Math.sin(a) * kk, t: .14 }; this.don(E, f, nw); if (!E.info.def?.boss) E.pop = .13; limbKick(E.mesh.userData, Math.cos(a), Math.sin(a), (3.5 + 9 * wt + (f.cr ? 2 : 0)) / Math.sqrt(E.info.size || 1)); } if (nw - (E.vocT || 0) > 1400 && Math.random() < .4) { E.vocT = nw; const mk = this.matKind(E); if (mk === 'bone') S.play('rattle', E.x, E.y, .5); else this.voice(E, 'hurt', .55, 'mgrowl'); } const sk = E.info.def?.model === 'skeleton' || E.info.def?.model === 'queen'; fx.hitFx(E.x, 1.1 * (E.info.size || 1), E.y, this.matKind(E), f.c, f.el);
        if (performance.now() - (E.hitS || 0) > 90) { E.hitS = performance.now(); const se = this.sndEl(f.el); if (se !== 'phys' && S.samples && S.samples['i_' + se]) { S.play('i_' + se, E.x, E.y, f.o === this.myId ? .7 : .35); if (Math.random() < .5 && f.o !== this.myId) S.play(sk ? 'hitbone' : 'hit', E.x, E.y, .3); } else if (f.o !== this.myId) S.play({ bone: 'hitbone', metal: 'metal' }[this.sesTur(E)] || 'hit', E.x, E.y, .5); } } break;
      case 'dmg': {
        if (!this.settings.nums && !f.p) break;
        if (f.p) { if (f.p === this.myId) { this.addNum(f.x, f.y, f.v, '#ff4040', 16); if (performance.now() - (this._hu || 0) > 400) { this._hu = performance.now(); S.play('hurt', f.x, f.y, .7); if (TOUCH && this.settings.vib && navigator.vibrate) navigator.vibrate(40); } const me = this.ents.get(this.myId); if (me) me.s.flash = .1; } break; }
        const mine = f.o === this.myId; if (mine && f.c) { const nw = performance.now(); if (nw - (this._hsT || 0) > 450) { this._hsT = nw; if (this.settings.shake) this.fx.shake = Math.max(this.fx.shake, .07); } /* v15: her kritikte durma+sarsıntı sürekli titreme/takılma yapıyordu */ if (performance.now() - (this._crS || 0) > 120) { this._crS = performance.now(); S.play('crit', f.x, f.y, .55); if (TOUCH && this.settings.vib && navigator.vibrate) navigator.vibrate(12); } } if (!mine && Math.random() < .5) break;
        this.addNum(f.x, f.y, f.bl ? 'BLOK' : f.im ? 'BAĞIŞIK' : f.v, f.bl ? '#cfd8e0' : f.im ? '#8af' : f.d ? '#7f5' : f.c ? '#ffcc22' : mine ? '#fff' : '#999', f.c ? 24 : mine ? 16 : 12, f.c);
        break;
      }
      case 'cx': fx.emit(f.x, .6, f.y, { n: 14, f: 6, c: 0xf0ead8, c2: 0x6aff9a, sp: 5, up: 4, life: .6, s: .22, grav: -10 }); fx.emit(f.x, .4, f.y, { n: 8, f: 2, blend: 'alpha', c: 0x203a24, sp: 1.5, up: 1.5, life: 1, s: .7, a: .5 }); break;
      case 'combo': { fx.boom(f.x, f.y, f.r, f.c, false); fx.shockwave(f.x, f.y, f.r * 1.2, f.c, .45, 2); fx.light(f.x, f.y, f.c, 8, 12, .4); S.play('boom', f.x, f.y, .75);
        if (f.o === this.myId) { this.addNum(f.x, f.y + .5, '⚡ ' + f.n + '!', '#' + f.c.toString(16).padStart(6, '0'), 20, true); { const nw = performance.now(); if (nw - (this._hsT || 0) > 450) { this._hsT = nw; this.hitStop(.05); } } if (this.settings.shake) this.fx.shake = Math.max(this.fx.shake, .14); } break; }
      case 'boom': if (f.sk === 'k_a_oil') { sise28(this, f); break; } fx.boom(f.x, f.y, f.r, f.c, f.meteor || f.r >= 5); S.play(f.r >= 4 || f.meteor ? 'boom' : 'smallboom', f.x, f.y, .8); if (f.shake && this.settings.shake && Math.hypot(f.x - this.pos.x, f.y - this.pos.y) < 16) fx.shake = Math.max(fx.shake, f.r >= 5 ? .6 : .35); break;
      case 'nova': fx.ring(f.x, f.y, f.r, new THREE.Color(f.c).multiplyScalar(Math.max(.35, Math.min(1, 2.6 / f.r))).getHex() /* v31: geniş halka ekranı soluk ışıkla kaplamasın */, .45); fx.ring(f.x, f.y, f.r * .8, f.c, .3, true); for (let i = 0; i < 28 * fx.mul; i++) { const a = Math.random() * 6.28; fx.emit(f.x + Math.cos(a) * .5, .6, f.y + Math.sin(a) * .5, { n: 1, f: 0, c: 0xffffff, c2: f.c, vx: Math.cos(a) * f.r * 2.4, vz: Math.sin(a) * f.r * 2.4, sp: 0, up: 1, life: .45, s: .45, drag: 2 }); } fx.light(f.x, f.y, f.c, 6, f.r * 2.5, .35); if (f.r >= 7 && this.settings.shake) fx.shake = .7; break;
      case 'warn': fx.warn(f.x, f.y, f.r, f.t, f.c); { const d = Math.hypot(f.x - this.pos.x, f.y - this.pos.y); if (d < f.r + 3) S.uyari(f.x, f.y, f.t, Math.min(1, Math.max(d < f.r ? .5 : .15, f.r / 7)), f.c); } break; // v29 tehlikenin sesi
      // v27 Gorvan
      case 'pounce': if (E) { E.x = f.x; E.y = f.y; E.s.atkNew = true; E.s.anim = null; E.s.atk = 0; E.s.atkDur = .4; E.s.kind = 'melee'; } fx.slash(f.x, f.y, 0, 1.6, 4, 0xc03018, { y: .8, dur: .18 }); fx.dust(f.x, f.y, .9, 6); S.play('v_beast_atk', f.x, f.y, .9); break;
      case 'guard': fx.shockwave(f.x, f.y, f.r, 0xffd890, .5); fx.pillar(f.x, f.y, 1.2, 7, 0xffd890, .9); fx.light(f.x, f.y, 0xffd890, 14, 12, .8); S.play('levelup', f.x, f.y, .5); break;
      case 'swipe': if (f.fire) { fx.coneFx ? fx.coneFx(f.x, f.y, f.a, f.r, f.h * 2, 0xff6a20, 'fire') : fx.slash(f.x, f.y, f.a, f.r, f.h * 2, 0xff6a20, { y: .8, dur: .3 }); S.play('c_fire', f.x, f.y, .8); break; } fx.slash(f.x, f.y, f.a, f.r, f.h * 2, 0xffb890, { y: 1.3, dur: .2 }); fx.dust(f.x + Math.cos(f.a) * f.r * .7, f.y + Math.sin(f.a) * f.r * .7, 1.4, 10); fx.debris(f.x + Math.cos(f.a) * f.r * .75, f.y + Math.sin(f.a) * f.r * .75, 5, 1.4); if (this.settings.shake) fx.shake = Math.max(fx.shake, .22); S.play('slam', f.x, f.y, .7); break;
      case 'hook': fx.hook(f.x, f.y, f.a, f.l); S.play('gv_hook', f.x, f.y, 1); break;
      case 'wheel': fx.wheel(f.x, f.y, f.a, f.v, f.l, f.w, f.t, f.r); S.play('boom', f.x, f.y, .8); S.play('gv_wheel', f.x, f.y, .9); break;
      case 'gvgir': case 'savur': case 'kemik': case 'ocak': case 'asma': case 'tavan': case 'halka': case 'bir': case 'yanki': gv31(this, f); break;
      case 'stuck': fx.stuck(f.x, f.y); S.play('metal', f.x, f.y, 1); if (this.settings.shake) fx.shake = Math.max(fx.shake, .4); break;
      case 'dust': fx.dust(f.x, f.y, 1.3, 7); if (this.settings.shake && Math.hypot(f.x - this.pos.x, f.y - this.pos.y) < 14) fx.shake = Math.max(fx.shake, .16); break;
      case 'open': if (E) { E.openT = performance.now() + f.t * 1000; E.openD = f.t * 1000; fx.openMark(() => this.ents.get(f.id), f.t); } break;
      case 'eat': if (E) { E.eatT = performance.now() + f.t * 1000; E.eatD = f.t * 1000; if (E.mesh.userData.clips?.Ye) { E.s.atkNew = true; E.s.atk = 0; E.s.anim = 'Ye'; E.s.animDur = f.t; } } fx.gore(f.x, f.y); S.play('gv_eat', f.x, f.y, 1); setTimeout(() => performance.now() < (E?.eatT || 0) && S.play('gv_eat', f.x, f.y, .9), 1900); break;
      case 'eatx': if (E) { E.eatT = 0; hamle(E, 'Roar'); } break;
      case 'hz': hamle(E, f.c, f.t); break;
      case 'phase': this.ui.bossPhase(f.n); if (E) { const x = E.mesh.position.x, y = E.mesh.position.z; fx.shockwave(x, y, 9, 0xc05030, .7, 2); if (this.settings.shake) fx.shake = Math.max(fx.shake, .7); this.hitStop(.1); } break;
      case 'shp': fx.shape(f.q, f.t, f.c, f.st); break; // v25 boss hamle şekilleri
      case 'mvn': if (E) E.mvN = [f.n, performance.now() + 2600]; break;
      case 'ring': fx.ringWarn(f.x, f.y, f.r0, f.r, f.t, f.c); break;
      case 'vil': (this.vilB ||= {})[f.v] = f.b; this.vilSync(); break;
      case 'flowb': { if (E) { const x = E.mesh.position.x, y = E.mesh.position.z; fx.shockwave(x, y, 3, f.c || 0xffa040, .5, 1.3); fx.light(x, y, f.c || 0xffa040, 10, 12, .4); S.play('slam', x, y, .5); } break; }
      case 'heal': { const y = 1 * (E?.info?.size || 1); fx.emit(f.x, .3, f.y, { n: 26, f: 5, c: 0xff3a20, c2: 0x5a0408, sp: 2.6, up: 3.4, life: 1, s: .22, drag: 1.4, spread: 1.6 }); fx.emit(f.x, y, f.y, { n: 6, f: 12, blend: 'alpha', c: 0x7a0a08, sp: 1, up: 1.6, life: .8, s: .6, a: .7 }); fx.ring(f.x, f.y, 2.2, 0x8a1410, .5); S.play('c_blood', f.x, f.y, .6); break; } // v25: bossun can emdiği görünür
      case 'perfect': { if (f.id === this.myId) { this.hitStop(.16, .35); this.ui.msg('KUSURSUZ KAÇIŞ', '#ffe0a0', 1); fx.shake = Math.max(fx.shake, this.settings.shake ? .15 : 0); } fx.shockwave(f.x, f.y, 2.2, 0xd0c0a0, .45, 1.1); S.play('blink', f.x, f.y, .9); S.play('crit', f.x, f.y, .7); break; }
      case 'dig': { this.phys.burst('rock', f.x, f.y, 4, { sp: 3, up: 5, y: .1, size: .7 }); fx.dust(f.x, f.y, .9, 7); S.play('smallboom', f.x, f.y, .35); break; }
      case 'horde': { this.ui.msg('Toprak kabarıyor… sürü geliyor!', '#ff6a3a', 1); S.play('roar', f.x, f.y, 1); setTimeout(() => S.play('mgrowl', f.x + 8, f.y, .9), 260); setTimeout(() => S.play('roar', f.x - 8, f.y, .8), 620); this._hordeT = performance.now(); fx.shake = Math.max(fx.shake, this.settings.shake ? .35 : 0); break; }
      case 'stag': { const e = this.ents.get(f.id); if (e) { e.stag = f.v; if (f.v >= 100) { this.hitStop(.12); fx.shake = Math.max(fx.shake, this.settings.shake ? .5 : 0); setTimeout(() => { e.stag = 0; }, 3000); } } break; }
      case 'line': fx.line(f.x, f.y, f.a, f.l, f.t, f.w, f.c); break;
      case 'tether': (this.tethers ||= []).push({ a: f.a, b: f.b, t: f.t, c: f.c }); break;
      case 'meteor': seqArt(fx, f); if (f.vis === 'bolt') { setTimeout(() => { fx.bolt(f.x, f.y, f.c); fx.shake = Math.max(fx.shake, .25); S.play('bolt', f.x, f.y); }, f.t * 1000); }
        else if (f.vis === 'burst') { fx.dost(f.x, f.y, f.r, f.t, f.c); setTimeout(() => { fx.boom(f.x, f.y, f.r, f.c, false); fx.emit(f.x, .5, f.y, { n: 22, f: 13, c: 0x6a7a30, c2: 0x2a1a08, sp: 6, up: 5, life: .7, s: .2, grav: -12 }); fx.emit(f.x, .5, f.y, { n: 14, f: 2, blend: 'alpha', c: 0x7a9a2a, c2: 0x1a2a08, sp: 3, up: 1.5, life: 1.2, s: .8, a: .5 }); S.play('smallboom', f.x, f.y, .8); }, f.t * 1000); }
        else if (f.vis === 'grasp') { fx.dost(f.x, f.y, f.r, f.t, 0x88aa44); setTimeout(() => { fx.decal(f.x, f.y, f.r * .9, 15, { dur: 5 }); fx.debris(f.x, f.y, 10, 3); fx.dust(f.x, f.y, f.r * .5, 12); fx.emit(f.x, .2, f.y, { n: 20, f: 13, c: 0x6a5a40, sp: 2, up: 6, life: .8, s: .25, grav: -14, spread: f.r }); S.play('quake', f.x, f.y, .7); }, f.t * 1000); }
        else { fx.meteor(f.x, f.y, f.t, f.r, gokTasi()); fx.gelis(f.x, f.y, f.r, f.t); } break;
      case 'trap': fx.dost(f.x, f.y, f.r, f.t, 0xffaa00); fx.emit(f.x, .3, f.y, { n: 10, c: 0xffaa00, sp: 1, up: 1, life: .5, s: .2 }); break;
      case 'cloud': fx.cloud(f.x, f.y, f.r, f.t, f.c, f.s === 'rain' || f.s === 'arrowstorm' ? 'rain' : f.s === 'firestorm' ? 'fire' : 'poison'); break;
      case 'die': if (E) { drop28(E); this._kq = (this._kq || 0) + 1; this._kr = (this._kr || 0) + 1; if (this._kq === 1) setTimeout(() => { const n = this._kq; this._kq = 0; S.slay(n, f.x, f.y); if (n >= 5) { this.fx.shake = Math.max(this.fx.shake, this.settings.shake ? Math.min(.6, .12 + n * .04) : 0); this.hitStop(.05); } }, 170); if (f.b === 3) { const e = this.ents.get(this.myId); if (e?.yd) e.yd.zafer = 4.5; this.yuzGoster(4.5); this.hitStop(.9, .22); this.fx.shake = Math.max(this.fx.shake, .9); this.fx.light(f.x, f.y, 0xffaa55, 14, 24, 1.2); } else if (f.b && Math.hypot(f.x - this.pos.x, f.y - this.pos.y) < 14) this.hitStop(.08); else if (Math.hypot(f.x - this.pos.x, f.y - this.pos.y) < 14) { const nw = performance.now(); if (nw - (this._ksT || 0) > 220) { this._ksT = nw; this.hitStop(.035, .12); } } /* v19.1 öldürme anı hissi (toplu öldürmede ağır çekime dönmesin) */ if (this.cls === 'necro' && !f.g && !f.b) fx.decal(f.x, f.y, .9, 8, { dur: 25, color: 0x3aaa5a, add: true, opacity: .45 }); /* v14 ceset işareti */ E.dying = true; E.s.dead = true; E.s.boss = !!E.info.def?.boss; E.dieT = 0; E.x = f.x; E.y = f.y; const mk = this.matKind(E), bone = mk === 'bone'; if (bone) S.play('bonedie', f.x, f.y, .8); else { this.voice(E, 'die', .85, 'mdie'); if (f.b === 3) S.play('roar', f.x, f.y, .8); } fx.deathFx(f.x, f.y, mk, f.b); E.slideA = f.a; if (!f.b && !f.g && f.a != null && ((f.ok || 0) > .12 || f.cr)) { /* v29 artan hasar kadar savrulur; ucu ucuna ölen olduğu yere yığılır */ const sp = 3 + 10 * Math.min(1, (f.ok || 0) + (f.cr ? .25 : 0)) ** .7 + Math.random(); const sp_ = sp / Math.sqrt(E.info.size || 1); E.fl = { vx: Math.cos(f.a) * sp_, vz: Math.sin(f.a) * sp_, vy: 1.8 + sp * .36, sp: (Math.random() - .5) * 9, tilt: 0 }; limbKick(E.mesh.userData, Math.cos(f.a), Math.sin(f.a), 9 + sp * .8); E.slideA = null; } if (!f.g && f.b !== 3) this.cesetKur(E, f); olum30(this, E, f); /* Grim Dawn: ceset savrulur */ if (f.g) { E.gib = true; fx.gibs(f.x, f.y, mk, f.a, E.info.size || 1); S.play('bash', f.x, f.y, .7); } } break;
      case 'pdie': if (E) E.s.dead = true; break;
      case 'lvl': if (E) { fx.pillar(E.mesh.position.x, E.mesh.position.z, 1, 5.5, 0x7a4014, 1.2); for (let i = 0; i < 3; i++) setTimeout(() => this.fx.emit(E.mesh.position.x, .2, E.mesh.position.z, { n: 30, f: 5, c: 0xffc070, c2: 0x8a3008, sp: 1.2, up: 7, life: 1.2, s: .16, drag: .8, spread: 1 }), i * 150); fx.ring(E.mesh.position.x, E.mesh.position.z, 3, 0x9a5420, .8); fx.light(E.mesh.position.x, E.mesh.position.z, 0xffdd66, 8, 12, 1); if (f.id !== this.myId) S.play('levelup', E.x, E.y, .5); } break;
      case 'spawnfx': fx.emit(f.x, .3, f.y, { n: 10, f: 2, blend: 'alpha', c: 0x2a1a20, c2: 0x0a0505, sp: 1.2, up: 2, life: 1, s: .7, a: .6 }); fx.ring(f.x, f.y, 1.4, 0xaa2020, .5); break;
      case 'say': this.say(E ? E : null, f.s, f.b); break;
      case 'atk': if (E) { if (!(performance.now() < E._hz)) { E.s.atkNew = true; E.s.anim = null; E.s.animDur = (atkDurOf(E.info.type) || (E.info.def?.boss ? .8 : .55)) * (f.q || 1); E.s.atk = 0; } E.s.atkDur = .45 * (f.q || 1); E.s.kind = E.info.def?.proj ? 'cast' : 'melee'; if (E.info.type === 'butcher') S.play('gv_chop', E.x, E.y, 1); else if (Math.random() < .35) { if (E.info.def?.model === 'skeleton') S.play('rattle', E.x, E.y, .6); else this.voice(E, 'atk', .6, 'mgrowl'); } } break;
      case 'buff': if (E && f.s && D.SKILLS[f.s]?.buff) { aura30(this, f, E); break; } if (E) { fx.emit(E.x, .2, E.y, { n: 50, c: f.c, sp: 1.5, up: 4, life: .9, s: .35, spread: 1.2 }); fx.ring(E.x, E.y, 2.5, f.c, .6); } break;
      case 'bolt': fx.bolt(f.x, f.y); S.play('bolt', f.x, f.y); break;
      case 'chain': fx.chain(f.pts, f.c, f.el); { const q = f.pts[f.pts.length - 1]; S.play(S.samples && S.samples['i_' + this.sndEl(f.el)] ? 'i_' + this.sndEl(f.el) : 'bolt', q[0], q[1], .6); } break;
      case 'beam': fx.beam(f.x, f.y, f.a, f.l, f.w, f.c, f.el, f.t); break;
      case 'cone': fx.coneFx(f.x, f.y, f.a, f.r, f.arc, f.c, f.el); break;
      case 'v27': play27(this, f); break;
      case 'k28': play28(this, f); break;
      case 'hv': hv(this, f); break; case 'mk': mk(this, f); break; case 'bq': bq(this, f); break; case 'az': az(this, f); break; case 'vx': vx(this, f); break; case 'mg': mg(this, f); break; case 'wl': wl(this, f); break; case 'gl': gl(this, f); break; case 'ml': ml(this, f); break;
      case 'orbit': fx.orbit(() => this.ents.get(f.id), f.r, f.t, f.c, f.n, f.el); break;
      case 'mark': fx.mark(f.x, f.y, f.r, (f.c >> 16 & 255) > 170 && (f.c >> 8 & 255) < 110 ? 0xd8b88a : f.c, f.el); /* V30: kızıl yer işareti yalnız düşman uyarısıdır */ S.play('shroud', f.x, f.y, .6); break;
      case 'seal': if (E) { const x = E.mesh.position.x, y = E.mesh.position.z, c = D.SKILLS[f.s].color; fx.ring(x, y, 1.6, c, .45); fx.light(x, y, c, 6, 8, .35); if (f.id === this.myId) this.ui.sealFire(f.s); } break;
      case 'impact': seqArt(fx, f); fx.impact(f.x, f.y, f.r, f.c, f.el); if (Math.random() < .5) S.play('smallboom', f.x, f.y, .35); break;
      case 'vortex': fx.vortex(f.x, f.y, f.vx, f.vy, f.r, f.t, f.c, f.el); break;
      case 'slam': { const a = f.a; const dx = f.x + Math.cos(a) * .75, dy = f.y + Math.sin(a) * .75; /* v31: darbe duvarda görünür: gövde boyunda toz patlar, taş kopar, yer titrer */ this.phys.burst('rock', dx, dy, 9, { a: a + Math.PI, sp: 5, y: 1.2 }); fx.dust(f.x, f.y, 1.2, 10); fx.emit(dx, 1.1, dy, { n: 12, f: FX_T.smoke, blend: 'alpha', c: 0x8a7a66, c2: 0x2a241e, sp: 2.6, up: .8, life: .9, s: .75, a: .7, drag: 3, spread: .5 }); fx.emit(dx, 1.2, dy, { n: 10, f: FX_T.spark, c: 0xffd9a0, c2: 0x8a5a30, sp: 6, up: 2, life: .3, s: .3, grav: -14, drag: 2 }); if (this.settings.shake) fx.shake = Math.max(fx.shake, .3 * Math.max(0, 1 - Math.hypot(f.x - this.pos.x, f.y - this.pos.y) / 12)); if (E) { E.pop = .2; limbKick(E.mesh.userData, Math.cos(a), Math.sin(a), 16); } S.play('bash', f.x, f.y, .8); break; }
      case 'smash': { { const o = this.world.props[f.i]; if (o) shatter(this.scene, o.g, { n: 12, stave: 1, sp: 6, up: 5 }); } this.world.removeProp(f.i); this.world.hall?.drop(f.i); for (const i of f.t) this.world.tiles[i] = 1; this.phys.burst('wood', f.x, f.y, 26, { sp: 9, up: 8, y: .6, dy: .6, size: 1.7 }); fx.emit(f.x, .6, f.y, { n: 26, f: 13, blend: 'alpha', c: 0x6a4a30, sp: 5, up: 2, life: 1.1, s: 1.1, a: .55 }); fx.shake = Math.max(fx.shake, .35); S.play('urnbreak', f.x, f.y, 1); break; }
      case 'kazan': { const o = this.world.props[f.i]; if (o) { o.p.open = 1; const b = o.g.userData.body, ax = new THREE.Vector3(Math.sin(f.a), 0, -Math.cos(f.a)); if (o.g.userData.oil) o.g.userData.oil.visible = false; let k = 0; const step = () => { k = Math.min(1, k + .07); b.quaternion.setFromAxisAngle(ax, 1.75 * (1 - Math.pow(1 - k, 3))); b.position.set(Math.cos(f.a) * k * .7, .42 + Math.sin(k * 3.14) * .3, Math.sin(f.a) * k * .7); if (k < 1) requestAnimationFrame(step); }; step(); } S.play('hitbone', f.x, f.y, 1); fx.shake = Math.max(fx.shake, .4); this.hitStop(.05); for (let i = 1; i < 8; i++) setTimeout(() => fx.emit(f.x + Math.cos(f.a) * i * 1.2, .4, f.y + Math.sin(f.a) * i * 1.2, { n: 8, f: 13, blend: 'alpha', c: 0xcabba8, sp: 1.6, up: 3.2, life: 1.4, s: 1.2, a: .3 }), 200 + i * 70); break; }
      case 'dark': { this._dark = performance.now() + f.t * 1e3; S.play('hitbone', this.pos.x, this.pos.y, .5); break; }
      case 'break': { if (f.wine) fx.emit(f.x, .8, f.y, { n: 30, f: 13, blend: 'alpha', c: 0x3a0610, c2: 0x120204, sp: 6, up: 5, life: .9, s: .6, a: .85 }); { const wd = f.keg || (f.i * 7) % 5 === 3, o = this.world.props[f.i], dx = f.x - this.pos.x, dz = f.y - this.pos.y, d = Math.hypot(dx, dz), pw = !f.keg && d < 9 && d > .1 ? .8 / d : 0; /* parçalar vurulan yöne gider */ const nk = o ? shatter(this.scene, o.g, { n: f.keg ? 11 : 8, stave: wd ? 1 : 0, sp: f.keg ? 8 : 3, up: f.keg ? 8 : 3.4, push: [dx * pw, dz * pw] }) : 0; this.world.breakUrn(f.i); this.phys.burst(wd ? 'wood' : 'clay', f.x, f.y, nk ? (f.keg ? 6 : 3) : f.keg ? 14 : 9, { sp: f.keg ? 8 : 3.2, up: f.keg ? 7 : 3.5, y: .3, dy: .4, size: f.keg ? 1.3 : 1 }); if (f.keg) this.phys.burst('metal', f.x, f.y, 4, { sp: 8, up: 8 }); } S.play('urnbreak', f.x, f.y, .8); fx.emit(f.x, .5, f.y, { n: 14, f: 13, blend: 'alpha', c: 0x8a6040, sp: 4, up: 5, life: .9, s: .3, grav: -16, drag: .5 }); fx.emit(f.x, .3, f.y, { n: 8, f: 2, blend: 'alpha', c: 0x9a8a70, sp: 1.6, up: 1, life: 1.2, s: .7, a: .45 }); break; }
      case 'shrine': { const o = this.world.props[f.i]; if (o) { o.p.open = 1; if (o.g.userData.orb) o.g.userData.orb.visible = false; } S.play('k_holy', f.x, f.y); fx.emit(f.x, 2, f.y, { n: 40, c: parseInt(f.c.slice(1), 16), sp: 3, up: 6, life: 1.2, s: .3, grav: -4 }); break; }
      case 'chest': this.world.openChest(f.i); S.play('chest', f.x, f.y); fx.emit(f.x, 1, f.y, { n: 30, c: 0xffcc44, sp: 2, up: 5, life: 1, s: .25, grav: -6 }); break;
      case 'hound': { const q = this.world.hall?.free(); if (q) { S.play('metal', q.x, q.z, 1); S.play('v_beast_atk', q.x, q.z, 1); fx.dust(q.x, q.z, 1.2, 12); fx.emit(q.x, .8, q.z, { n: 22, f: 0, c: 0xffd0a0, c2: 0xc05010, sp: 7, up: 4, life: .5, s: .2, grav: -16 }); } break; }
      case 'bossdown': setTimeout(() => this.ui.bossDown(f.n), 900); this.fx.goldRain?.(f.x, f.y); break;
      case 'lift': case 'lob': case 'gnaw': case 'fat': case 'panic': case 'bones': case 'bonesx': case 'rise': witsFx(this, f, E); break;
      case 'delprop': this.world.removeProp(f.i); break;
      case 'prop': this.world.addProp(f.p); f.p.k !== 'buzsutun' && S.play('portal', f.p.x, f.p.y); break;
      case 'propgone': this.world.removeProp(f.i); break;
      case 'gone': if (E) { drop28(E); this.freeEnt(E.mesh); this.ents.delete(f.id); } break;
      case 'snd': S.play(f.n, f.x, f.y); break;
    }
  }
  /** Takılma önleme: bölgenin canavar modelleri, efektleri ve dokuları yükleme ekranındayken bir kez derlenip GPU'ya yüklenir */
  async prewarm(z, prog) {
    try {
      const R = this.renderer, warm = new THREE.Group(), def = D.ZONES[z.zid] || {}, types = new Set([...(z.pool || def.pool || []), def.boss, this.cls === 'necro' && 'skeleton'].filter(Boolean));
      if (z.type === 'town') ['zombie', 'skeleton'].forEach(t => types.add(t));
      this.warmed ||= new Set();
      for (const t of types) { if (!D.MONSTERS[t]) continue; for (const el of [0, 1]) { const k = t + el; if (this.warmed.has(k)) continue; if (hasGltfMonster(t)) this.warmed.add(k); /* modeli henüz inmemişse sonraki bölgede yine dene */ const m = this.mkMonster(t, D.MONSTERS[t], el, true); m.position.set(this.pos.x, 0, this.pos.y); warm.add(m); } }
      if (this.inv && !this.ents.get(this.myId)) { const pm = this.mkPlayer(this.cls, this.race, this.myLook()); pm.position.set(this.pos.x, 0, this.pos.y); warm.add(pm); }
      // diğer oyuncular (kadın/erkek kahraman, farklı saç) girince derleme takılmasın: her iki cinsiyeti de önceden hazırla
      if (!this.warmed.has('heroes') && A.ok) { this.warmed.add('heroes'); for (const g of [0, 1]) { const L = { ...D.LOOK_DEF, g, y: 2 }; const pm = this.mkPlayer(['barb', 'sorc', 'hunter', 'plague'][g * 2], g ? 'elf' : 'orc', D.lookStr({}, L)); pm.position.set(this.pos.x + 1 + g, 0, this.pos.y); warm.add(pm); } for (const c of ['necro', 'crusader']) { const pm = this.mkPlayer(c, 'human', ''); pm.position.set(this.pos.x - 1, 0, this.pos.y); warm.add(pm); } /* v14.1 sınıf imzası malzemeleri (dönen nesne, hale) */ }
      if (!this.warmed.has('forge')) { this.warmed.add('forge'); D.BASES.weapon.forEach((b, i) => { for (const v of [3, 35]) { const fw = forgeWeapon(b, v, v > 8 ? 3 : 0); fw.position.set(this.pos.x + i * .3, 0, this.pos.y); warm.add(fw); } }); }
      // efekt malzemeleri (parçacık, iz, sütun, buz, yıldırım)
      const F = this.fx, x = this.pos.x, y = this.pos.y; F.slash(x, y, 0, 2, 2, 0xffffff, { dur: .01 }); F.pillar(x, y, .5, 1, 0xffffff, .01); F.iceSpikes(x, y, 1, 2); F.ring(x, y, 1, 0xffffff, .01); F.decal(x, y, .5, 10, { dur: .01 }); F.emit(x, 1, y, { n: 2, f: 2, blend: 'alpha', life: .01 }); F.emit(x, 1, y, { n: 2, life: .01 });
      if (!this.warmed.has('art')) { this.warmed.add('art'); warmArt(warm); warm27(warm); await warm28(warm); warm.add(warmGear()); }
      await liste(); isit(warm, ['*', this.cls, z.zid], this.scene);
      warm.traverse(o => { if (o.isMesh && o.material && !o.material.transparent) o.castShadow = true; }); /* gölge geçişinin kendi gölgelendiricisi de derlensin */ this.scene.add(warm); this.camera.updateMatrixWorld();
      // gölgelendiriciler ekrana değil efekt zincirinin ara hedefine çizilecek: aynı varyantı derle (yoksa her obje görüş alanına girince yeniden derleniyordu)
      const rt = this.composer ? this.composer.readBuffer : null, prevRT = R.getRenderTarget(); R.setRenderTarget(rt);
      R.compile(this.scene, this.camera); this.composer?.derle?.(); R.setRenderTarget(prevRT); prog?.(70); await this.derlendi(prog);
      const dk = new Set(); this.scene.traverse(o => { if (o.material) for (const mm of [].concat(o.material)) for (const k of ['map', 'normalMap', 'roughnessMap', 'emissiveMap']) if (mm[k] && mm[k].image && mm[k].image.width && !(mm[k].isCompressedTexture && !(mm[k].mipmaps || []).some(q => q.data))) dk.add(mm[k]); }); { let t0 = performance.now(); for (const d of dk) { R.initTexture(d); if (performance.now() - t0 > 30) { await nefes(); t0 = performance.now(); } } } // v25: görüntüsü henüz gelmemiş doku ısıtmayı yarıda kesiyordu
      // görüş alanı dışındakiler (kasaba fenerleri, fırın, su…) dahil her şeyi bir kez, gölge geçişiyle birlikte çiz → oyunda hiç yeni derleme kalmasın
      const cull = []; this.scene.traverse(o => { if ((o.isMesh || o.isPoints || o.isSprite) && o.frustumCulled) { o.frustumCulled = false; cull.push(o); } }); const sh = R.shadowMap.needsUpdate; await this.parcaCiz(prog); R.shadowMap.needsUpdate = true;
      if (this.composer) this.composer.render(); else this.renderer.render(this.scene, this.camera); cull.forEach(o => o.frustumCulled = true); R.shadowMap.needsUpdate = sh;
      this.scene.remove(warm); warm.clear(); this.fx.clear(); for (const e of this.ents.values()) e.au30 = null;
    } catch (e) { this.log('HATA', 'ön ısıtma: ' + e.message); }
  }
  /** Windows (D3D) derlemesi yavaştır: hazır olmayan gölgelendiriciyi kullanmak sayfayı kilitler ("Sayfa Yanıt Vermiyor") → hepsi arkada bitene kadar nefes alarak bekle */
  async derlendi(prog) {
    const R = this.renderer, gl = R.getContext(), son = performance.now() + 12e4, n0 = (R.info.programs || []).filter(p => !p.isReady()).length;
    while (performance.now() < son && !gl.isContextLost()) { const n = (R.info.programs || []).filter(p => !p.isReady()).length; if (!n) break; prog?.(70 + 12 * (1 - n / n0)); await nefes(30); }
  }
  /** ilk kez görülen her gölgelendirici çeşidini parça parça bir kez çizer (gölge geçişi derlemesi tek kareye yığılmasın; tekrar girilen bölgede iş kalmaz); ışıklar yerinde kalır, yalnız nesneler katmanla gizlenir */
  async parcaCiz(prog) {
    const R = this.renderer, gl = R.getContext(), L = [], tek = [], g = this._cizK ||= new Set(), son = performance.now() + 9e4, rt = this.composer?.readBuffer || null;
    this.scene.traverse(o => { if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.material) return; L.push([o, o.layers.mask]); const k = [].concat(o.material).map(m => [R.properties.get(m).currentProgram?.id, m.side, m.alphaTest > 0, m.transparent]) + '|' + [!!o.isSkinnedMesh, !!o.isInstancedMesh, !!o.castShadow, o.customDepthMaterial?.uuid]; if (!g.has(k)) { g.add(k); tek.push(o); } });
    const M = new Map(L), G = [], yv = [];  for (let i = 0; i < tek.length; i += 4) G.push(tek.slice(i, i + 4));
    try {
      for (const [o] of L) o.layers.mask = 0; let t0 = performance.now(); const T0 = t0; if (rt) rt.viewport.set(0, 0, 8, 8); /* amaç derletmek: piksel doldurmaya gerek yok */
      for (let i = 0; i < G.length && performance.now() < son && !gl.isContextLost(); i++) {
        for (const o of G[i]) o.layers.mask = M.get(o); const e = R.getRenderTarget(); R.setRenderTarget(rt); R.shadowMap.needsUpdate = G[i].some(o => o.castShadow); R.render(this.scene, this.camera); R.setRenderTarget(e); for (const o of G[i]) o.layers.mask = 0;
        if (performance.now() - t0 > 30) { prog?.(82 + 9 * i / G.length); const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); do await nefes(4); while (f && gl.getSyncParameter(f, gl.SYNC_STATUS) === gl.UNSIGNALED && performance.now() < son); gl.deleteSync(f); yv.push([Math.round(performance.now() - t0), [].concat(G[i][0].material)[0].name || G[i][0].name || G[i][0].material.type]); t0 = performance.now(); }
      }
      this._cizS = `${tek.length} çeşit ${((performance.now() - T0) / 1e3).toFixed(1)}, en ağır ${yv.sort((a, b) => b[0] - a[0]).slice(0, 3).map(q => q[1] + ' ' + q[0]).join(' ')}`;
    } finally { if (rt) rt.viewport.set(0, 0, rt.width, rt.height); for (const [o, m] of L) o.layers.mask = m; }
  }
  /** V30 masaüstü: kart adı → başlangıç kalitesi (oyuncu elle seçtiyse dokunulmaz); ekran kartı kullanılmıyorsa nedenini ve çözümünü yaz */
  gpuSec() {
    const g = this.gpuName(), saf = /swiftshader|llvmpipe|basic render|software/i.test(g), S = lsGet('kul_set', {}); this.zayifGpu = saf;
    if (!TOUCH && !IOS && S.q == null) this.settings.q = saf ? 0 : /RTX|GTX (10[678]|16|9[78]0)|RX (5[6-9]|6|7|9)\d|Arc|Apple M/i.test(g) ? 3 : /Intel|UHD|Iris|Vega \d\b|Radeon\(TM\) Graphics/i.test(g) ? 1 : 2;
    if (sessionStorage.getItem('kul_ctx')) { sessionStorage.removeItem('kul_ctx'); setTimeout(() => this.ui?.msg?.(`Ekran kartının belleği yetmediği için kalite "${['Düşük', 'Optimum', 'Yüksek', 'Ultra'][this.settings.q]}" yapıldı. Ayarlar'dan geri açabilirsiniz.`, '#ffcc66', 1), 4000); }
    if (saf) setTimeout(() => this.ui?.msg?.('Tarayıcı ekran kartını kullanmıyor, oyun bu yüzden takılır. Tarayıcı ayarları → Sistem → "Donanım hızlandırmayı kullan" seçeneğini açın.', '#ff8060', 1), 5000);
  }
  gpuName() { try { const gl = this.renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); } catch { return '?'; } }
  /** MU tarzı Oto Av: bulunduğun noktayı merkez alır, yakındaki canavarlara saldırır, beceri/iksir kullanır, ganimet toplar */
  toggleAuto(force) {
    this.auto = force ?? !this.auto; $('#autobtn').classList.toggle('on', this.auto); let t = $('#autotag'); if (!t) { t = document.createElement('div'); t.id = 'autotag'; document.body.appendChild(t); }
    t.textContent = this.auto ? 'Oto av açık' : ''; if (this.auto) { this.anchor = { x: this.pos.x, y: this.pos.y }; this.ui.msg('Oto Av açık: bu noktada kasılıyor', '#c9a86a'); } else { this.target = null; this.moveTarget = null; }
  }
  autoHunt(dt) {
    if (!this.auto || !this.me || this.me.dead || this.zone?.type === 'town') return;
    const me = this.me, now = performance.now(), A0 = this.anchor || (this.anchor = { x: this.pos.x, y: this.pos.y }), R = this.autoR || 16;
    if (me.hp < me.mhp * .45 && me.pot > 0 && now - (this._apot || 0) > 1500) { this._apot = now; this.send({ t: 'pot' }); }
    // ganimet: eşya ve mücevher (altın/mücevher zaten otomatik toplanır)
    if (!this.target || this.target.kind !== 'mon') { let bd = R, best = null; for (const o of this.drops.values()) { if (o.d.kind !== 'item') continue; const it = o.d.item, sold = !it.exc && it.slot !== 'wings' && (it.rarity || 0) <= (this.inv?.autoSell ?? -1); if ((it.rarity || 0) < 2 && !it.exc && !sold) continue; if (!sold && !(this.inv && this.inv.inv.length < D.BAG)) continue; const d = Math.hypot(o.d.x - A0.x, o.d.y - A0.y); if (d < bd) { bd = d; best = o; } } if (best) { this.target = { kind: 'drop', id: best.d.id }; return; } }
    // hedef seç
    let tg = this.target?.kind === 'mon' && this.ents.get(this.target.id); if (tg && (tg.dying || Math.hypot(tg.x - A0.x, tg.y - A0.y) > R + 3)) tg = null;
    if (!tg) { let bd = 1e9; for (const e of this.ents.values()) { if (e.k !== 'm' || e.dying || Math.hypot(e.x - A0.x, e.y - A0.y) > R) continue; const d = Math.hypot(e.x - this.pos.x, e.y - this.pos.y); if (d < bd) { bd = d; tg = e; } } }
    if (!tg) { this.target = null; if (Math.hypot(A0.x - this.pos.x, A0.y - this.pos.y) > 1.5) this.moveTarget = { x: A0.x, y: A0.y }; return; }
    this.target = { kind: 'mon', id: tg.id };
    // beceriler: bekleme ve kaynak uygunsa
    if (now - (this._askill || 0) < 350) return; this._askill = now;
    const bar = D.barOf(this.inv, this.cls), d = Math.hypot(tg.x - this.pos.x, tg.y - this.pos.y); let near = 0; for (const e of this.ents.values()) if (e.k === 'm' && !e.dying && Math.hypot(e.x - this.pos.x, e.y - this.pos.y) < 5) near++;
    // v18.1 okçu otomatik avda mesafe korur (dibinde %20 zayıf, 7 m ötesinde %15 güçlü): düşman 3,5 m'den yakınsa geri çekilir
    if (this.cls === 'hunter' && d < 3.5 && now - (this._kite || 0) > 900) { this._kite = now; const ax = this.pos.x - tg.x, ay = this.pos.y - tg.y, L = Math.hypot(ax, ay) || 1; this.moveTarget = { x: this.pos.x + ax / L * 4.5, y: this.pos.y + ay / L * 4.5 }; this.target = null; return; }
    for (let i = 1; i < D.BAR_N; i++) { const k = bar[i], sk = D.SKILLS[k]; if (!sk || !(this.inv?.skills[k] > 0) || (me.cds[k] || 0) > 0 || (sk.cost && me.res < sk.cost)) continue; if (!D.spare(this.cls, bar, i, me.res, this.inv?.skills)) continue;
      if (['leap', 'blink', 'dash'].includes(sk.type)) continue;
      if (sk.type === 'buff' ? near >= 2 : sk.type === 'nova' ? near >= 2 || d < sk.radius : d < (sk.range || 14)) { this.cast(i, { x: tg.x, y: tg.y }, true); break; } }
  }
  // ses ailesi (Grim Dawn gibi her canavar türünün kendi sesi)
  voiceFam(E) { const t = E.info.type, m = E.info.def?.model; if (m === 'skeleton' || m === 'queen') return 'bone'; if (['ghost', 'ghostskull', 'whirl', 'bonequeen'].includes(t)) return 'ghost'; if (t === 'squidle') return 'slime'; const N25 = { spider: 'bug', brainspider: 'bug', plaguerat: 'imp', worm: 'slime', werewolf: 'beast', horror: 'undead', goblin: 'imp', drakee: 'unv2', lavaman: 'demon', hellhound: 'demon', cyclops: 'brute', clawzombie: 'undead' }[t]; if (N25) return N25; const UV = { spikyblob: 'unv0', bee: 'unv1', dino: 'unv2', dragonling: 'unv3', monkroose: 'unv4', ashdragon: 'unv4', raidboss: 'unv4' }[t]; if (UV) return UV; /* v17: modelin kendi sesi (Unvanquished) */ if (t === 'imp') return 'imp'; if (['dino', 'dragonling', 'monkroose'].includes(t)) return 'demon'; if (['demon', 'bluedemon', 'orcskull', 'golem', 'warlord', 'azgarath', 'ashking', 'ashdragon', 'butcher', 'frostking', 'raidboss', 'dino', 'dragonling', 'monkroose'].includes(t)) return 'demon'; /* v13: iblis/boss sesleri (eskiden 'brute') */ if (['zombie', 'ghoul'].includes(t)) return 'undead'; if (['hound', 'yeti'].includes(t)) return 'beast'; if (m === 'cultist' || t === 'ninja') return 'human'; return 'brute'; }
  voice(E, kind, vol, fb) { const k = 'v_' + this.voiceFam(E) + '_' + kind; this.sound.play(this.sound.samples && this.sound.samples[k] ? k : fb, E.x, E.y, vol * (E.info.def?.boss ? 1.4 : 1)); }
  sndEl(el, cls) { cls ||= this.cls; return !el ? 'phys' : el === 'phys' && (cls === 'crusader' || cls === 'monk') ? 'holy' : el; } // haçlı/keşiş fiziksel = kutsal tını
  /** vurulan yüzeyin sesi: zırhlılar çelik, iskelet kemik, kalanı et */
  sesTur(E) { return /^(warlord|muhur|sancak|c_melek|c_kurt|orc|azgarath|frostking|ashking|minotaur|heykel)$/.test(E.info.type) ? 'metal' : this.matKind(E); }
  matKind(E) { const t = E.info.type, m = E.info.def?.model; if (['ghost', 'ghostskull', 'whirl', 'bonequeen'].includes(t)) return 'ghost'; if (m === 'skeleton' || m === 'queen' || t === 'golem') return 'bone'; if (['imp', 'dragonling', 'ashdragon'].includes(t)) return 'fire'; return 'flesh'; }
  /** Konuşma balonu: ent (canavar) ya da {x,z} konumlu NPC üzerinde */
  say(ref, text, boss) { if (!ref || !text) return; if (boss || ref.info?.elite === 3) this.sound.vo(text, 'boss', ref.x, ref.y); this.bubbles ||= []; for (let i = this.bubbles.length - 1; i >= 0; i--) if (this.bubbles[i].ref === ref) this.bubbles.splice(i, 1); this.bubbles.push({ ref, text, boss, t: 0 }); if (this.bubbles.length > 8) this.bubbles.shift(); if (ref.k === 'm' && !boss) { const L = this.bubbles.filter(b => b.ref.k === 'm' && !b.boss); if (L.length > 2) this.bubbles.splice(this.bubbles.indexOf(L[0]), 1); } /* kalabalıkta en çok iki söz */ }
  npcBrain(dt) { // NPC'ler oyuncuya döner, yaklaşınca adıyla selamlar, olaylara tepki verir
    const me = this.me; if (!me || !this.world.npcs) return;
    const G = { npc_quest: ['{n}! Kervanın sana ihtiyacı var.', 'Görev tahtasına bir bak, {n}.', 'Ovalardaki ölüler her gece artıyor…', 'İyi iş çıkardın {n}, ödülün hazır.'],
      npc_guard: ['Dur! … Ah, sensin {n}. Geç.', 'Kapıdan uzaklaşma, {n}.', 'Gece nöbeti uzun sürer…', 'Kül yağmuru yine başladı.'],
      npc_bard: ['Gel {n}, sana Kül Kralı\'nın hikâyesini anlatayım.', 'Bir şarkı dinler misin {n}?', 'Kahramanların adları şarkılarımda yaşar.'],
      npc_vendor: ['Hoş geldin {n}! Tezgâhım dolu.', '{n}, bugün sana özel fiyat!', 'Altının varsa malım var.'], npc_smith: ['{n}! Silahın körelmiş, ver bileyeyim.', 'Örsüm seni bekliyordu, {n}.', 'Sağlam zırh, uzun ömür.'],
      npc_gamble: ['Şansına güveniyor musun, {n}?', 'Zar atalım mı {n}?', 'Kader bir kumardır…'], npc_goblin: ['Hehe {n}! Makinem seni bekliyor!', 'Kaos her şeyi güzelleştirir… bazen.', '+15 mi? Cesursun {n}!'], npc_healer: ['Yaraların var mı {n}? Gel.', 'Işık seninle olsun, {n}.', 'Dikkatli ol, dışarısı tehlikeli.'] };
    for (const n of this.world.npcs) {
      if (n.walk) continue;
      const dx = this.pos.x - n.x, dz = this.pos.y - n.z, d = Math.hypot(dx, dz); n.gT -= dt;
      if (n.m.userData.hero) { const want = d < 7 ? Math.atan2(dx, dz) : n.base; let diff = ((want - n.m.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI; n.m.rotation.y += diff * Math.min(1, dt * 4); }
      if (d < 4.5 && n.gT <= 0 && (n.v != null || G[n.k])) { n.gT = 25 + Math.random() * 20; const w = this.inv && this.inv.wx, L = n.v != null ? (this.vilB?.[n.v] ? ['Su getirin!', 'Çatıyı bırak, çocukları çıkar!'] : [...D.VILLAGES[n.v].say[D.vilStage(w, n.v, D.SIDEQ)], D.gossipOf(this.inv?.q?.i || 0)]) : n.k === 'npc_guard' || n.k === 'npc_bard' ? [...G[n.k], D.gossipOf(this.inv?.q?.i || 0)] : G[n.k]; this.say(n, D.pick(L).replace('{n}', me.name || '')); }
      else if (d > 9) n.gT = Math.min(n.gT, 2);
    }
  }
  /** v31: patlama ve yakına inen ağır vuruş yerdeki bedenleri (uyuyanı da) savurur */
  cesetIt(x, z, r, g) { for (const e of this.ents.values()) if (e.dying && !e.gib && e.dieT < 58 && !e.info.def?.boss) { const dx = e.mesh.position.x - x, dz = e.mesh.position.z - z, d = Math.hypot(dx, dz); if (d < r * 1.3) { const f = g * (3 + r) * (1 - d / (r * 1.5)) / Math.sqrt(e.info.size || 1); if (e.rag) { if (e.rag.it(x, z, r * 1.4, f * 1.3) && e.dieT > 2) e.dieT = 2; continue; } e.fl = { vx: dx / (d || 1) * f, vz: dz / (d || 1) * f, vy: 2.5 + f * .5, sp: (Math.random() - .5) * 8, tilt: e.fl ? e.fl.tilt : 0 }; if (e.dieT > 2) e.dieT = 2; } } }
  /** v29: yakındaki insan iskeletli canavar eklemlerinden çöker; kalabalıkta üst sınırdan sonrası hazır ölüm klibini oynar */
  cesetKur(E, f) {
    const u = E.mesh.userData; if (!u.um || u.pending || E.info.def?.boss || Math.hypot(E.x - this.pos.x, E.y - this.pos.y) > 20 || cesetN() >= [4, 7, 10, 12][this.settings.q]) return;
    const F = E.fl, g = Math.min(1, (f.ok || 0) + (f.cr ? .25 : 0)), s = .8 + Math.random() * .3; E.rag = Ceset.kur(E.mesh, F ? { x: F.vx * .62 * s, z: F.vz * .62 * s, y: F.vy * .3 } : { x: Math.cos(f.a ?? 0) * .8, z: Math.sin(f.a ?? 0) * .8, y: 0 }, F ? g : 0); if (E.rag) { u.rag = E.rag; E.fl = null; E.slideA = null; E.mesh.rotation.x = 0; }
  }
  corpses() { const now = performance.now(); if (now - (this._cT || 0) > 250) { this._cT = now; let n = 0; for (const e of this.ents.values()) if (e.dying && e.dieT < 58) n++; this._cN = n; } return this._cN || 0; }
  /** köylerin görünüşü bu oyuncunun hikâyesine göre */
  vilSync() { const w = this.inv && this.inv.wx; for (const v of this.world?.vils || []) { if (v.tw) continue; const s = D.vilStage(w, v.v, D.SIDEQ), b = this.vilB?.[v.v] === 1; if (v._s !== s || v._b !== b) { v._s = s; v._b = b; v.set(s, b); } } }
  zTitle() { const z = this.zone; if (!z) return; const a = this.inv && this.inv.adapt || 1; $('#zname').textContent = z.name + (a > 1.05 && z.type !== 'town' ? ` • Güç ×${a.toFixed(1)}` : ''); $('#zname').title = 'Güç: öldürme hızına göre canavar canı/hasarı ve ödül (XP, altın) birlikte artar'; } // v19.1
  /** v29 vuruş ağırlığı: sahne değil, yalnız vurulan (ve yakındaysa vuran) donar; ağır vuruş uzun, sürüde ilk 3 hedef, aynı hedef .35 sn'de bir → akış kesilmez */
  don(E, f, nw) {
    if (nw - (E.dnT || 0) < 350) return; if (nw - (this._dnT || 0) > 120) { this._dnT = nw; this._dnN = 0; } if (this._dnN++ > 2) return; E.dnT = nw;
    const wt = (f.w ?? 3) / 9, d = E.info.def?.boss ? (f.cr ? .07 : 0) : Math.min(.13, (.03 + .07 * wt) * (f.cr ? 1.5 : 1)); /* v29 donma darbenin ağırlığı kadar */ if (!d) return; E.dn = E.dn0 = d; E.dnA = f.cr ? .09 : .045;
    const me = this.ents.get(this.myId); if (me && !me.s.dead && nw - (me.dnT || 0) > 350 && Math.hypot(E.x - this.pos.x, E.y - this.pos.y) < 3.6 && me.s.atk >= 0) { me.dnT = nw; me.dn = me.dn0 = d * .75; }
  }
  hitStop(sec, k = .08) { if (sec > (this.hs || 0)) { this.hs = sec; this.hsK = k; } }
  addNum(x, y, v, c, size, crit) {
    if (typeof v === 'number') { size = Math.min(size, crit ? 19 : 13) * (TOUCH ? .92 : 1); if (c !== '#ff4040') c = crit ? '#f3e2b4' : '#c9c4b8'; } // v27: hasar yazısı savaşı örtmez; büyük olan yalnız kritik
    // v14: aynı hedefe kısa sürede gelen vuruşlar tek sayıda toplanır (56K); ekran sayı yığınına dönmesin
    const fm = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : String(Math.round(n));
    if (typeof v === 'string' && this.nums.some(n => n.v === v && n.t < .45 && Math.abs(n.x - x) < 2.5 && Math.abs(n.y - y) < 2.5)) return; // v15: BLOK/BAĞIŞIK yığılmasın
    if (typeof v === 'number') { const o = this.nums.find(n => n.raw != null && n.c === c && n.t < .3 && Math.abs(n.x - x) < 1.4 && Math.abs(n.y - y) < 1.4); if (o) { o.raw += v; o.v = fm(o.raw); o.t = Math.min(o.t, .08); o.crit ||= crit; o.size = Math.max(o.size, size); return; } }
    const ys = typeof v !== 'number', sz = this.bubbles?.some(b => Math.hypot(b.ref.x - x, b.ref.y - y) < 2.5) || this.nums.some(n => (n.raw == null) !== ys && n.t < .7 && Math.abs(n.x - x) < 1.4 && Math.abs(n.y - y) < 1.4); /* V31: sayı sözün ve 'ÇATLADI' gibi yazıların üstüne binmesin */
    this.nums.push({ x: x + (sz ? (Math.random() < .5 ? -1.7 : 1.7) : (Math.random() - .5) * .8), y, z: sz ? .7 : 2.2, raw: typeof v === 'number' ? v : null, v: typeof v === 'number' ? fm(v) : String(v), c, size, t: 0, crit }); if (this.nums.length > (TOUCH ? 30 : 60)) this.nums.shift(); }
  // ---------- ganimet ----------
  addDrop(d) {
    const g = new THREE.Group(); g.position.set(d.x, 0, d.y);
    if (d.kind === 'item') {
      const c = d.item.set ? 0x3cdc8c : d.item.exc ? 0x3cff6a : RCOL[d.item.rarity], sl0 = d.item.slot; g.userData.hex = c; let yk = null;
      if (A.ok && d.item.slot === 'weapon') { const m = new THREE.Group(), wk = 'fw' + d.item.base + ':' + D.itemVar(d.item) + ':' + d.item.rarity, w = keep(dc(wk, () => { const f = keep(forgeWeapon(d.item.base, D.itemVar(d.item), d.item.rarity, d.item.rarity >= 2)); f.userData.wait?.then(() => DC.delete(wk)); return f; })).clone(true); if (w.userData.real) DC.delete(wk); /* gerçek model kendi önbelleğinde */ w.rotation.z = Math.PI / 2; w.position.x = -(w.userData.len || 1) * .35; m.add(w); m.position.y = .12; g.add(m); g.userData.gem = m; }
      else if (A.ok && (yk = yerModel(d))) { g.add(yk); g.userData.gem = yk; }
      else if (A.ok && ['helm', 'chest', 'gloves', 'boots'].includes(sl0)) { const m = keep(dc('ar' + d.item.base + d.item.rarity, () => { const o = heroPart(sl0, d.item.rarity, 0, d.item.base), bx = new THREE.Box3().setFromObject(o), c0 = bx.getCenter(new THREE.Vector3()), h = new THREE.Group(); for (const q of o.children) { q.position.copy(c0).negate(); q.castShadow = true; } h.add(o); o.rotation.x = sl0 === 'chest' ? -1.25 : sl0 === 'helm' ? -.35 : -.1; h.scale.setScalar(sl0 === 'chest' ? .85 : 1.25); return keep(h); }).clone(true)); m.position.y = sl0 === 'chest' ? .16 : .17; m.rotation.y = d.id * 1.7 % 6.28; g.add(m); g.userData.gem = m; } // v25: yerde duran gerçek zırh parçası
      else if (['ring', 'amulet'].includes(sl0)) { const m = keep(dc('jw' + d.item.base + D.itemVar(d.item) + d.item.rarity, () => { const o = forgeJewel(sl0, d.item.base, D.itemVar(d.item), d.item.rarity); o.scale.multiplyScalar(.32); const h = new THREE.Group(); h.add(o); fuse(h); /* zincir halkaları tek tek çiziliyordu: kolye başına ~15 çizim */ return keep(h); }).clone(true)); m.position.y = .2; g.add(m); g.userData.gem = m; }
      else { const m = new THREE.Group(), o = A.ok ? sl0 === 'wings' ? buildWings(d.item.base, d.item.up || 0) : sl0 === 'pet' ? buildPet(d.item.base) : null : null; /* V30: kanat ve yoldaş yerde de kendi modeliyle */
        if (o) { o.traverse(q => { if (q.isSprite) q.visible = false; else if (q.isMesh) q.castShadow = true; }); const bx = new THREE.Box3().setFromObject(o), sz = bx.getSize(new THREE.Vector3()), k = (sl0 === 'wings' ? 1.15 : .6) / Math.max(sz.x, sz.y, sz.z, .01); o.position.sub(bx.getCenter(new THREE.Vector3())); m.add(o); m.scale.setScalar(k); if (sl0 === 'wings') m.rotation.x = -1.2; m.position.y = sl0 === 'wings' ? .16 : sz.y * k / 2; }
        g.add(m); g.userData.gem = m; }
      if (d.item.rarity >= 2 || d.item.exc) { const h = d.item.rarity >= 3 || d.item.exc ? 8 : 3; const hi = d.item.rarity >= 3 || d.item.exc, K30 = kademe(d), beam = lootBeam(c, K30 === 5 ? 13 : K30 === 4 ? 10 : h, hi ? 1 : .6); beam.userData.h0 = beam.scale.y; g.userData.isin = beam; g.add(beam); }
      g.userData.soz = () => {
      if (d.item.rarity >= 2) this.log('GANİMET', `${D.RARITY[d.item.rarity].name}: ${d.item.name}`);
      if (d.item.set) { this.ui.msg(`◆ Antik set eşyası düştü: ${d.item.name}`, D.SET_COLOR); this.log('GANİMET', 'Antik: ' + d.item.name); }
      if (d.item.exc) { this.ui.msg(`Mükemmel eşya düştü: ${D.itemTitle(d.item)}`, D.EXC_COLOR); }
      else if (d.item.rarity >= 3) { this.ui.msg(`${D.RARITY[d.item.rarity].name} eşya düştü!`, D.RARITY[d.item.rarity].color); }
      };
    } else if (d.kind === 'gold') { const n = d.amt > 120 ? 26 : 14; g.add(dc('gold' + n, () => { // v25: dağılmış eski sikkeler, tek çizim (eskiden 3-7 iri parlak sarı pul, her biri ayrı çizim)
      const L = []; for (let i = 0; i < n; i++) { const c = new THREE.CylinderGeometry(.062, .062, .014, 9), h = Math.random() < .55 ? 0 : 1, r = (h ? .12 : .3) * Math.sqrt(Math.random()), a = Math.random() * 6.28; c.rotateX((Math.random() - .5) * (h ? 1.1 : .3)); c.rotateZ((Math.random() - .5) * (h ? 1.1 : .3)); c.translate(Math.cos(a) * r, .012 + h * (.03 + Math.random() * .05), Math.sin(a) * r); L.push(c); }
      return keep(new THREE.Mesh(mergeGeometries(L), new THREE.MeshStandardMaterial({ color: 0xa67c34, metalness: .8, roughness: .42, emissive: 0x2c1a04 }))); }).clone()); }
    else if (dropAd(d)) { const hx = d.kind === 'jewel' ? D.JEWELS[d.j].hex : parseInt((d.kind === 'lgem' ? D.LGEMS[d.g] : D.COMPS[d.c]).c.slice(1), 16), m = yerModel(d) || new THREE.Group(); g.add(m); g.userData.gem = m; g.userData.hex = hx;
      if (d.kind !== 'comp') { const b = lootBeam(hx, d.kind === 'lgem' ? 7 : 3, d.kind === 'lgem' ? 1 : .5); b.userData.h0 = b.scale.y; g.userData.isin = b; g.add(b); } if (d.kind === 'lgem') g.userData.soz = () => this.ui.msg('💠 Efsanevi Mücevher düştü!', D.LGEMS[d.g].c); }
    else if (d.kind === 'orb') { /* Diablo can küresi: koyu kırmızı cam, içte parlayan çekirdek (düz turuncu top değil) */ const o = new THREE.Mesh(new THREE.SphereGeometry(.17, 18, 14), new THREE.MeshStandardMaterial({ color: 0x5a0606, emissive: 0x8a0a0a, emissiveIntensity: .6, roughness: .08, metalness: .2, transparent: true, opacity: .85 })); const core = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff3020, toneMapped: true })); o.add(core); o.position.y = .5; g.add(o); g.userData.gem = o; }
    else { g.add(dc('pot', () => { const p = new THREE.Group(), V = L => L.map(q => new THREE.Vector2(...q)); // mantar tıpalı cam şişe
      p.add(new THREE.Mesh(new THREE.LatheGeometry(V([[0, 0], [.085, 0], [.115, .03], [.12, .09], [.1, .15], [.045, .2], [.036, .26], [.05, .27], [.05, .285], [.03, .285]]), 14), new THREE.MeshStandardMaterial({ color: 0x4a0808, emissive: 0x5a0404, emissiveIntensity: .7, roughness: .08, metalness: .15 })), new THREE.Mesh(new THREE.CylinderGeometry(.03, .026, .06, 8).translate(0, .3, 0), new THREE.MeshStandardMaterial({ color: 0x4a3420, roughness: .95 })));
      p.rotation.z = .16; p.position.y = .02; p.traverse(o => o.castShadow = true); return keep(p); }).clone(true)); }
    g.userData.t = 0; if (d.w || d.f) g.visible = false; this.scene.add(g); this.drops.set(d.id, { d, mesh: g });
  }
  removeDrop(id) { const o = this.drops.get(id); if (o) { this.freeDrop(o.mesh); this.drops.delete(id); } }
  // ganimet modelinin kendi geometri/malzemesini GPU'dan sil (silah kopyalarının geometrisi paylaşımlı: dokunma)
  // varlık modelini sahneden çıkar: iskelet doku (her kopyada ayrı GPU dokusu) ve varlığa özel halka bellekten silinir; paylaşılan model geometrisi/malzemesi kalır
  freeEnt(g) { if (g) { komurSil(g); g.userData.gone = 1; g.userData.rag?.sil(); } this.scene.remove(g); g.traverse(o => { if (o.skeleton) o.skeleton.dispose(); if (o.userData.own) { o.geometry.dispose(); o.material.dispose(); } }); }
  freeDrop(g) { g.traverse(c => { if (c.userData.esya && c.userData.boy) esyaBirak(c); }); if (g.userData.gem) g.userData.gem.userData.yok = 1; this.scene.remove(g); g.traverse(c => { if (c.material && !c.userData.forged) for (const m of [].concat(c.material)) m.dispose(); if (c.geometry && !c.userData.shared) c.geometry.dispose(); }); }
  // ---------- girdi ----------
  initInput() {
    const cv = $('#gl');
    addEventListener('keydown', e => {
      if (document.activeElement === $('#chatin') || document.activeElement === $('#chatto')) { if (e.key === 'Enter') this.sendChat(); else if (e.key === 'Escape') this.closeChat(); return; }
      if (document.activeElement?.tagName === 'INPUT' || !this.myId) return;
      const k = e.key.toLowerCase(); this.keys[k] = true; this.sound.init();
      if (k >= '1' && k <= '7') this.cast(+k, null, e.repeat);
      else if (k === 'q') this.send({ t: 'pot' });
      else if (k === 'r') this.send({ t: 'ult' });
      else if (k === 't') this.send({ t: 'tp' });
      else if (k === 'z') this.toggleAuto();
      else if (k === 'i' || k === 'b') this.ui.toggle('inv');
      else if (k === 'c') this.ui.toggle('char');
      else if (k === 'h') this.ui.toggle('ach');
      else if (k === 'k' || k === 's' && e.shiftKey) this.ui.toggle('skills');
      else if (k === 'escape') { if (this.ui.panel) this.ui.close(); else this.ui.open('settings'); }
      else if (k === 'e') this.interactNearest();
      else if (k === 'enter') { this.openChat(); e.preventDefault(); }
      else if (k === 'p') this.ui.toggle('party');
    else if (k === 'g') this.ui.toggle('paragon');
      if (k === ' ') e.preventDefault();
    });
    addEventListener('keyup', e => { this.keys[e.key.toLowerCase()] = false; if (e.key >= '1' && e.key <= '7') this.letGo(+e.key); });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('mousemove', e => { this.mouse.x = e.clientX; this.mouse.y = e.clientY; if (!this._tipD) this.ui.hideTip(); });
    cv.addEventListener('mousedown', e => {
      this.sound.init(); this.ui.hideTip(); if (!this.myId) return; this.mouse.x = e.clientX; this.mouse.y = e.clientY; this.updateGround();
      if (e.button === 2) { this.cast(1); this.rmb = true; return; }
      this.mouse.down = true; this.clickAction(e.clientX, e.clientY, e.shiftKey);
    });
    addEventListener('mouseup', e => { if (e.button === 2) { this.rmb = false; this.letGo(1); } else { this.mouse.down = false; this.holdMove = false; } });
    cv.addEventListener('wheel', e => { this.setSetting('zoom', Math.max(0, Math.min(1, this.settings.zoom + Math.sign(e.deltaY) * .08))); }, { passive: true });
    if (TOUCH) this.initTouch();
    $('#chatbtn').onclick = () => $('#chatbar').classList.contains('hidden') ? this.openChat() : this.closeChat();
    $('#chatx').onclick = () => this.closeChat();
    $('#autobtn').onclick = () => this.toggleAuto();
    $('#mbtn').onclick = e => { e.stopPropagation(); document.body.classList.toggle('mopen'); }; document.addEventListener('pointerdown', e => { if (!e.target.closest('#btns,#mbtn')) document.body.classList.remove('mopen'); }); $('#btns').addEventListener('click', () => document.body.classList.remove('mopen'));
    // boş sohbet kutusu: odak dışına çıkınca (oyun alanına dokununca, klavye kapanınca) kendiliğinden kapanır
    $('#chatin').addEventListener('blur', () => setTimeout(() => { const a = document.activeElement; if (!$('#chatin').value.trim() && !(a && a.closest && a.closest('#chatbar'))) this.closeChat(); }, 200));
    $('#gl').addEventListener('pointerdown', () => { if (!$('#chatbar').classList.contains('hidden') && !$('#chatin').value.trim()) this.closeChat(); });
    $('#chatsend').onclick = () => this.sendChat(); $('#chatch').onchange = () => { $('#chatto').classList.toggle('hidden', $('#chatch').value !== 'w'); $('#chatin').focus(); };
  }
  openChat(ch) { const b = $('#chatbar'); b.classList.remove('hidden'); if (ch) $('#chatch').value = ch; $('#chatto').classList.toggle('hidden', $('#chatch').value !== 'w'); $('#chatin').focus(); }
  closeChat() { $('#chatbar').classList.add('hidden'); $('#chatin').blur(); }
  sendChat() {
    let v = $('#chatin').value.trim(), ch = $('#chatch').value, to = $('#chatto').value.trim();
    if (v.startsWith('/p ')) { ch = 'p'; v = v.slice(3); } else if (v.startsWith('/k ')) { ch = 'c'; v = v.slice(3); } else if (v.startsWith('/w ')) { const sp = v.slice(3).split(' '); ch = 'w'; to = sp.shift(); v = sp.join(' '); } else if (v.startsWith('/g ')) { ch = 'g'; v = v.slice(3); }
    if (v) this.send({ t: 'chat', text: v, ch, to }); $('#chatin').value = ''; this.closeChat();
  }
  clickAction(sx, sy, force) {
    const lab = this.labelAt(sx, sy);
    if (lab) { this.target = lab; this.moveTarget = null; return; }
    if (force) { this.forceAtk = true; return; }
    const mon = this.hoverMon; if (mon) { this.target = { kind: 'mon', id: mon.id }; this.moveTarget = null; return; }
    const pr = this.propNear(this.mouse.gp.x, this.mouse.gp.z, 1.6); if (pr) { this.target = { kind: 'prop', p: pr }; this.moveTarget = null; return; }
    this.target = null; this.moveTarget = { x: this.mouse.gp.x, y: this.mouse.gp.z }; this.holdMove = true;
    this.fx.ring(this.mouse.gp.x, this.mouse.gp.z, .5, 0xffcc66, .3);
  }
  /** yakında saldıran düşman var mı (yarım saniyede bir bakılır) */
  inFight() { const t = performance.now(); if (t - (this._ifT || 0) > 500) { this._ifT = t; let n = 0; for (const e of this.ents.values()) if (e.k === 'm' && !e.dying && !e.ally && Math.hypot(e.x - this.pos.x, e.y - this.pos.y) < 13) n++; if (n) this._ifL = t; const f = t - (this._ifL || -9e9) < 2500; if (f !== this._if) { this._if = f; document.body.classList.toggle('fight', f); } } return this._if; }
  labelAt(x, y) { for (const r of this.labelRects || []) if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.tg; return null; }
  propNear(x, y, r) {
    let best = null, bd = r;
    for (const o of Object.values(this.world.props || {})) { const p = o.p; if (!/^(npc_|waypoint|chest|portal|exitportal|chaosmachine|evportal|bcportal|bcstatue|shrine|stairs|cave|kazan)/.test(p.k) || ((p.k === "chest" || p.k === "shrine" || p.k === "kazan") && p.open)) continue; const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } }
    return best;
  }
  interact(p) {
    if (!p) return;
    if (p.k === 'evportal' || p.k === 'bcportal' || p.k === 'bcstatue') { this.send({ t: 'use', i: p.i }); return; }
    const map = { npc_quest: 'quest', npc_bard: 'lore', npc_vendor: 'vendor', npc_smith: 'smith', npc_gamble: 'gamble', npc_healer: 'healer', npc_goblin: 'chaos', chaosmachine: 'chaos', waypoint: 'waypoint' };
    if (p.k.startsWith('npc_side') && p.sq != null) { this.ui.open('side', D.sideAt(this.inv && this.inv.wx, p.sq)); return; } if (p.k === 'board') { this.ui.open('bty', p.v); return; }
    if (map[p.k]) { this.ui._gres = null; this.ui.open(map[p.k]); } else this.send({ t: 'use', i: p.i });
  }
  interactNearest() {
    const it = this.nearestDrop(3); if (it) { this.send({ t: 'pick', id: it.d.id }); return; }
    const p = this.propNear(this.pos.x, this.pos.y, 3.5); if (p) this.interact(p);
  }
  nearestDrop(r) { let b = null, bd = r; for (const o of this.drops.values()) { if (o.d.kind !== 'item') continue; const d = Math.hypot(o.d.x - this.pos.x, o.d.y - this.pos.y); if (d < bd) { bd = d; b = o; } } return b; }
  updateGround() {
    const v = new THREE.Vector2(this.mouse.x / innerWidth * 2 - 1, -(this.mouse.y / innerHeight) * 2 + 1);
    this.ray.setFromCamera(v, this.camera); this.ray.ray.intersectPlane(this.plane, this.mouse.gp);
    // üzerinde gezinilen canavar (ekran uzayı)
    let best = null, bd = 45; const tmp = new THREE.Vector3();
    for (const e of this.ents.values()) { if (e.k !== 'm' || e.dying) continue; tmp.set(e.mesh.position.x, 1 * (e.info.size || 1), e.mesh.position.z).project(this.camera); const sx = (tmp.x + 1) / 2 * innerWidth, sy = (1 - tmp.y) / 2 * innerHeight, d = Math.hypot(sx - this.mouse.x, sy - this.mouse.y) / (e.info.size || 1); if (d < bd) { bd = d; best = e; } }
    this.hoverMon = best;
    $('#gl').style.cursor = best ? 'crosshair' : this.labelAt(this.mouse.x, this.mouse.y) || this.propNear(this.mouse.gp.x, this.mouse.gp.z, 1.6) ? 'pointer' : 'default';
  }
  autoTarget(range = 16) {
    let best = null, bd = range;
    const pvp = this.zone && D.ZONES[this.zone.zid]?.pvp, pt = new Set((this.party || []).map(q => q.id)); // v18.6 PvP alanında rakip oyuncular da hedeflenir
    for (const e of this.ents.values()) { if (e.dying || !(e.k === 'm' || pvp && e.k === 'p' && e.id !== this.myId && !pt.has(e.id))) continue; const d = Math.hypot(e.x - this.pos.x, e.y - this.pos.y); const ang = Math.abs(((Math.atan2(e.y - this.pos.y, e.x - this.pos.x) - this.face + 9.42) % 6.283) - 3.14); const score = d + ang * 2.5; if (score < bd + 3 && d < range) { bd = score - 3; best = e; } }
    return best;
  }
  aimPoint(slot) {
    if (!TOUCH) return { x: this.mouse.gp.x, y: this.mouse.gp.z };
    const key = D.barOf(this.inv, this.cls)[slot], sk = D.SKILLS[key];
    if (sk.type === 'dash' || sk.type === 'blink' && !this.autoTarget(12)) { const a = this.joy.x || this.joy.y ? Math.atan2(this.joy.y, this.joy.x) : this.face; return { x: this.pos.x + Math.cos(a) * (sk.range || 6), y: this.pos.y + Math.sin(a) * (sk.range || 6) }; }
    const t = this.autoTarget(sk.range ? sk.range + 2 : 16); if (t) return { x: t.x, y: t.y };
    return { x: this.pos.x + Math.cos(this.face) * 5, y: this.pos.y + Math.sin(this.face) * 5 };
  }
  /** v27 bas-tut-bırak: tuş bırakılınca nişan alınan yere salınır */
  letGo(slot) { if (!this.inv) return; const k = D.barOf(this.inv, this.cls)[slot]; if (D.SKILLS[k]?.type !== 'charge' || !this.me || this.me.dead) return; const p = this.aimPoint(slot); this.face = Math.atan2(p.y - this.pos.y, p.x - this.pos.x); { const E = this.ents.get(this.myId); if (E) { E.s.aimA = this.face; E.s.aimT = .55; } } this.send({ t: 'rel', x: p.x, y: p.y }); }
  cast(slot, at, rep) {
    if (!this.me || this.me.dead || this.zone?.type === 'town') return;
    const p = at || this.aimPoint(slot); this.face = Math.atan2(p.y - this.pos.y, p.x - this.pos.x);
    this.send({ t: 'cast', s: slot, x: p.x, y: p.y, ...(rep ? { r: 1 } : {}) });
  }
  // ---------- dokunmatik ----------
  buildMobile() {
    if (!TOUCH) return; const C = D.CLASSES[this.cls];
    $('#joy').classList.remove('hidden'); const mb = $('#mbtns'); mb.classList.remove('hidden');
    const BAR = D.barOf(this.inv, this.cls); this._mbBar = BAR.join(); mb.innerHTML = BAR.map((k, i) => `<div class="mb ${i ? '' : 'atk'}" data-i="${i}">${k ? D.skIcon(k) : ''}${i ? '<div class="cd hidden"></div>' : ''}</div>`).join('');
    mb.querySelectorAll('.mb').forEach(el => {
      const i = +el.dataset.i;
      el.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); this.sound.init(); if (i && !(this.inv?.skills[D.barOf(this.inv, this.cls)[i]] > 0)) return; /* v18.2: öğrenilmemiş/boş yuva basınca hiçbir şey yapmaz */ this.held[i] = true; if (i) this.cast(i); }, { passive: false });
      el.addEventListener('touchend', e => { e.preventDefault(); this.held[i] = false; if (i) this.letGo(i); }, { passive: false });
      el.addEventListener('touchcancel', () => { this.held[i] = false; if (i) this.letGo(i); });
    });
    this.mobileHud = me => { D.barOf(this.inv, this.cls).forEach((k, i) => { if (!i) return; const el = mb.querySelector(`[data-i="${i}"]`), cd = el.querySelector('.cd'), r = this.inv?.skills[k] || 0, c = me.cds[k] || 0; el.style.visibility = r ? '' : 'hidden'; cd.classList.toggle('hidden', !c); cd.textContent = c ? Math.ceil(c) : ''; }); };
    if (!this._mbInit) { this._mbInit = 1; $('#usebtn').addEventListener('touchstart', e => { e.preventDefault(); this.interactNearest(); }, { passive: false }); addEventListener('resize', () => this.layoutMobile()); }
    this.layoutMobile();
  }
  layoutMobile() {
    if (!TOUCH) return; const H = innerHeight, W = innerWidth, s = Math.max(.7, Math.min(1.15, H / 420));
    const A = Math.round(80 * s), B = Math.round(52 * s), R = Math.round(Math.max(A / 2 + B / 2 + 19 * s, (B + 3 * s) * 1.743)), mbw = Math.round(A / 2 + R + B + 6 * s + B / 2 + 4);
    const st = document.body.style, set = (k, v) => st.setProperty(k, v + 'px');
    set('--joy', Math.round(128 * s)); set('--mbw', mbw); set('--globe', Math.round(62 * s)); set('--mini', Math.round(Math.min(110 * s, H * .28))); set('--xpw', Math.max(90, Math.min(190, W - 2 * Math.round(128 * s) - mbw - 2 * Math.round(62 * s) - 60)));
    set('--useb', Math.round(62 * s) + 24);
    const mb = $('#mbtns'); mb.querySelectorAll('.mb').forEach(el => {
      const i = +el.dataset.i; if (!i) { Object.assign(el.style, { width: A + 'px', height: A + 'px', right: '0px', bottom: '0px', fontSize: Math.round(A * .45) + 'px' }); return; }
      const o = i > 4, RR = o ? R + B + 6 * s : R, th = (o ? 100 + (i - 5) * 40 : 80 + (i - 1) * 33.4) * Math.PI / 180, dx = RR * Math.cos(th), dy = RR * Math.sin(th);
      Object.assign(el.style, { width: B + 'px', height: B + 'px', fontSize: Math.round(B * .5) + 'px', right: Math.max(0, A / 2 - dx - B / 2) + 'px', bottom: Math.max(0, A / 2 + dy - B / 2) + 'px' });
    });
  }
  initTouch() {
    const joy = $('#joy'), knob = joy.querySelector('.knob');
    const upd = t => { const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = t.clientX - cx, dy = t.clientY - cy; const l = Math.hypot(dx, dy), mx = 55; if (l > mx) { dx *= mx / l; dy *= mx / l; } knob.style.transform = `translate(${dx}px,${dy}px)`; this.joy.x = dx / mx; this.joy.y = dy / mx; };
    joy.addEventListener('touchstart', e => { e.preventDefault(); const t = e.changedTouches[0]; this.joy.id = t.identifier; upd(t); this.target = null; this.moveTarget = null; }, { passive: false });
    joy.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === this.joy.id) upd(t); }, { passive: false });
    const end = e => { for (const t of e.changedTouches) if (t.identifier === this.joy.id) { this.joy.id = null; this.joy.x = this.joy.y = 0; knob.style.transform = ''; } };
    joy.addEventListener('touchend', end); joy.addEventListener('touchcancel', end);
    // 31.0.3: dokunma asla yürütmez, yalnız joystick yürütür. Yanındaki eşya/kişi/sandığa dokunmak çalışır. preventDefault: tarayıcının dokunuştan ürettiği sahte fare tıklaması da yürütüyordu
    $('#gl').addEventListener('touchstart', e => {
      e.preventDefault(); document.activeElement?.blur?.(); this.sound.init(); this.ui.hideTip(); if (!this.myId) return;
      const t = e.changedTouches[0]; this.mouse.x = t.clientX; this.mouse.y = t.clientY; this.updateGround();
      const yakin = (q, r) => Math.hypot(q.x - this.pos.x, q.y - this.pos.y) < r, lab = this.labelAt(t.clientX, t.clientY);
      if (lab?.kind === 'drop') { const o = this.drops.get(lab.id); if (o && yakin(o.d, 3)) this.send({ t: 'pick', id: lab.id }); return; }
      const p = lab?.p || this.propNear(this.mouse.gp.x, this.mouse.gp.z, 1.6); if (p && yakin(p, 3.5)) this.interact(p);
    }, { passive: false });
    $('#gl').addEventListener('touchend', () => this.sound.init(), { passive: true }); // iOS sesi yalnız dokunuş bitince açar
  }
  /** Dinamik çözünürlük: FPS hedefin altına düşünce çizim çözünürlüğünü kısar, toparlanınca geri açar. Her dakika günlüğe FPS özeti yazar. */
  perfTick(f) {
    const P = this.perf, target = 45; P.n++; P.sum += f; P.min = Math.min(P.min, f); P.t += .5;
    // v14 dinamik çözünürlük: FPS düşünce yalnız çizim çözünürlüğü kısılır (görünüm aynı kalır), toparlanınca geri açılır
    // v14.1: her değişim çizim hedeflerini yeniden kurar (kendisi takılma yapar) → yalnız uzun süreli düşüşte kıs (en az 10 sn arayla), 30 sn akıcıysa geri aç
    P.dt = (P.dt || 0) + .5; P.lo = f < target - 7 ? (P.lo || 0) + .5 : 0; P.hi = f > 58 ? (P.hi || 0) + .5 : 0;
    // v18.0.4: dinamik çözünürlük kapatıldı — her değişim tuvali yeniden boyutluyordu (ekran yanıp sönüyor, görüntü bulanıklaşıp netleşiyordu); çözünürlüğü yalnız kalite ayarı belirler
    // v18.1.1 zayıf cihaz: 1 dk ortalaması 30 FPS altındaysa oturumda bir kez kaliteyi bir kademe düşürmeyi öner (otomatik kısma yok: ekran yanıp sönmesin)
    if (P.t >= 60 && !this._qHint && this.settings.q > 0 && (this.iq || 1) < .6 && P.sum / P.n < 30) { this._qHint = 1; this.ui.msg(`FPS düşük (ortalama ${Math.round(P.sum / P.n)}). Ayarlar → Kalite: "${['Düşük', 'Optimum', 'Yüksek'][this.settings.q - 1]}" seçin, oyun daha akıcı olur.`, '#ffcc66', 1); this.log('GRAFİK', 'düşük FPS: kalite önerisi gösterildi'); }
    if (P.t >= 60) { const ri = this.renderer.info.render; this.log('FPS', `ort ${Math.round(P.sum / P.n)} • en düşük ${P.min} • çözünürlük x${(this.renderer.getPixelRatio() * (this.iq || 1)).toFixed(2)} • kare ${(1000 / Math.max(1, P.sum / P.n)).toFixed(1)}ms • kalite ${['Düşük', 'Optimum', 'Yüksek', 'Ultra'][this.settings.q]} • çizim ${ri.calls} • üçgen ${Math.round(ri.triangles / 1000)}k • varlık ${this.ents.size} • CPU güncelle ${(P.cu / P.cn).toFixed(1)}ms çizim ${(P.cr / P.cn).toFixed(1)}ms arayüz ${(P.co / P.cn).toFixed(1)}ms • ${(d => d.length ? `aralık orta ${d[d.length >> 1].toFixed(1)} en yavaş %5 ${d[d.length * .95 | 0].toFixed(1)}ms` : '')((this._ara || []).sort((a, b) => a - b))} • ${this.zone.name}`); this._ara = []; P.n = P.sum = P.t = 0; P.min = 999; P.cu = P.cr = P.co = P.cn = 0; }
  }
  /** v25 boss kadrajı: yakındaki boss ile oyuncu birlikte görünsün (kamera yumuşakça geri çekilir ve arasına kayar) */
  bossFrame(dt) { const F = this._bf ||= { k: 0, x: 0, y: 0 }; let b = null, bd = 17; for (const e of this.ents.values()) if (e.k === 'm' && e.info.elite === 3 && !e.dying) { const d = Math.hypot(e.x - this.pos.x, e.y - this.pos.y); if (d < bd) { bd = d; b = e; } }
    CUTB.value.set(b ? b.x : 0, b ? Math.min(2.6, .8 * (b.info.size || 1)) : 0, b ? b.y : 0); const f = 1 - Math.exp(-dt * 1.8), w = b ? Math.min(1, (17 - bd) / 4) : 0; let tx = 0, ty = 0, m = 1;
    if (b) { /* v28 kadraj: boss tepesi üst çubukların altında, kahraman alt çubukların üstünde kalır; sığmıyorsa kamera boyu kadar geri çekilir */
      const S = innerHeight < 520, zz = .54 + this.settings.zoom * .72, H = 1.75 * (b.info.size || 1), by = b.y - this.pos.y, c = v => Math.max(-5, Math.min(5, v)), T = Math.tan(19 * Math.PI / 180), top = S ? .74 : .84, bot = S ? -.52 : -.66;
      const nd = (v, h, z) => { let fy = 1 - 13 * z, fz = .3 - 13.5 * z; const L = Math.hypot(fy, fz), y = h - 13 * z, q = v - 13.5 * z; fy /= L; fz /= L; return (-y * fz + q * fy) / ((y * fy + q * fz) * T); };
      tx = c((b.x - this.pos.x) * (S ? .5 : .38)); const s0 = c(by * .38); ty = s0; m = 1 + (S ? .14 : .1); for (; m < 1.75; m += .05) { const z = zz * m; let best = 9; for (let s = -7; s <= 5; s += .25) if (nd(-s, 0, z) > bot && nd(by - s, H, z) < top && Math.abs(s - s0) < Math.abs(best - s0)) best = s; if (best < 9) { ty = best; break; } } }
    F.k += ((m - 1) * w - F.k) * f; F.x += (tx * w - F.x) * f; F.y += (ty * w - F.y) * f; return F; }
  applyRes(now) { if (!now && this.zone) { this._resQ = 1; return; } this._resQ = 0; const q = this.settings.q, pr = Math.min(devicePixelRatio * [.5, .75, 1, 1.25][q], (IOS ? [.7, 1, 1.25, 1.5] : TOUCH ? [.75, 1.25, 1.5, 1.75] : [.75, 1.25, 1.75, 2.25])[q]); const mp = TOUCH ? 9 : [1, 1.7, 2.7, 4.2][q] * 1e6, px = innerWidth * innerHeight * pr * pr, lim = TOUCH ? 1 : Math.min(1, Math.sqrt(mp / px)); /* V30: 4K ekranda ara tamponlar 300 MB'ı geçip kartı boğuyordu; piksel sayısı sınırlı */ this.renderer.setPixelRatio(pr * lim * (this.dyn || 1)); this.resize(); }
  /** v25 uyarlanır iç çözünürlük: tuval sabit kalır (yanıp sönme yok), 3B görüntü GPU'nun yetiştiği ölçekte çizilip keskinleştirilerek büyütülür. Yazı ve arayüz hep tam çözünürlük */
  autoRes(ms) {
    if (!this.composer || !this.zoneReady || !this._shown || document.hidden) { this._arN = this._arS = 0; return; } /* V30: yüksek ayarlarda önce temas gölgesi/yansıma tamponu küçülür, çözünürlük en son ve az düşer: [iç çözünürlük, yansıma ölçeği] */ const q = this.settings.q, L = MERD[q]; this._arS = (this._arS || 0) + ms; this._arN = (this._arN || 0) + 1; if (this._arS < 1500) return;
    const f = this._arS / this._arN, now = performance.now(); this._arS = this._arN = 0; if (this._arZ !== this.zone) { this._arZ = this.zone; this._arT = now + 3000; } if (now < (this._arT || 0)) return;
    let i = L.findIndex(([a, b]) => a === (this.iq || 1) && b === (this.hk || 1)); if (i < 0) i = Math.max(0, L.findIndex(([a]) => a <= (this.iq || 1))); const i0 = i; if (f > 19.5 && i < L.length - 1) { i += f > 30 && i < L.length - 2 ? 2 : 1; this._arUp = now + (this._arR && now - this._arR < 9000 ? 90000 : 12000); } else if (f < 17.2 && i > 0 && now > (this._arUp || 0)) { i--; this._arR = now; }
    if (i > 2 && i > i0 && this._cpuE > f * .7) i = Math.max(i0, 2); /* v25: darboğaz işlemciyse çözünürlük düşürmek hız kazandırmaz, yalnız bulanıklaştırır */ if (i === L.length - 1 && i === i0 && f > (q === 3 ? 22 : 30) && !(this._cpuE > f * .7) && this.settings.q > 0) { if ((this._dusN = (this._dusN || 0) + 1) >= 6) { this._dusN = 0; this.setSetting('q', this.settings.q - 1); this.ui.msg(`Akıcı kalması için kalite "${['Düşük', 'Optimum', 'Yüksek'][this.settings.q]}" yapıldı (Ayarlar'dan değiştirilebilir).`, '#ffcc66', 1); this.log('GRAFİK', 'kalite kendiliğinden düştü: ' + this.settings.q); } } else this._dusN = 0; if (L[i][0] === (this.iq || 1) && L[i][1] === (this.hk || 1)) return; [this.iq, this.hk] = L[i]; this._arT = now + 2500; this._rsz = 1; try { localStorage.setItem('kul_iq', this.iq); } catch { } this.log('GRAFİK', `iç çözünürlük %${Math.round(this.iq * 100)} yansıma %${this.hk * 100} (kare ${f.toFixed(1)}ms)`);
  }
  // ---------- döngü ----------
  loop(t) {
    requestAnimationFrame(t2 => this.loop(t2));
    // v18 ısınma: 120 Hz ekranlarda oyun 120 kare çizip GPU'yu 2 kat yoruyordu → ekran tazeleme hızı ölçülür; 100 Hz üstündeyse 60 FPS'e kilitlenir (Diablo Immortal da 60'ta kilitli). Görüntü aynı.
    if (this._rr == null) { const a = this._rrS ||= []; if (this._rrT) a.push(t - this._rrT); this._rrT = t; if (a.length >= 40) { a.sort((x, y) => x - y); const hz = 1000 / a[20]; const n = hz > 100 && this.settings.cap !== 0 ? Math.floor(hz / 58) : 1; this._rr = n > 1 ? (n - .5) * a[20] : 0; /* sınır tazelemenin tam böleni olmalı: 144 Hz'te 13,9 ile 20,8 ms arasında gidip geliyor, 60 yazarken titriyordu */ this.log('EKRAN', `${this.gpuName()} • tazeleme ${Math.round(hz)} Hz • kare sınırı ${n > 1 ? Math.round(hz / n) : 'yok'}`); } }
    else if (this._rr && t - this.last < this._rr && !this._rsz && !this._resQ) return;
    if (this._resQ) { this._rsz = 0; this.applyRes(true); } else if (this._rsz) { this._rsz = 0; this.resize(); } // v18.0.4: boyut değişimi çizimle aynı karede (yoksa tuval bir kare siyah kalıyordu = kararma)
    const rdt = (t - this.last) / 1000, dt = Math.min(.05, rdt); this.last = t; if (rdt < .4) this.autoRes(rdt * 1000);
    // takılma kaydı: 90 ms üstü kare olursa nedenini (yeni gölgelendirici, yeni canavar modeli, son olaylar) günlüğe yaz
    if (this.zone && this._shown && rdt > .09 && rdt < 5 && !document.hidden) { const P = this.renderer.info.programs?.length || 0, k = `${Math.round(rdt * 1000)}ms gölgelendirici+${P - (this._prgN ?? P)} model+${this._mkLast || 0} olaylar:${Object.entries(this._evN || {}).map(([a, b]) => a + b).join(',')}`; this._hitch = (this._hitch || 0) + 1; if (this._hitch <= 30) { const pr = this.renderer.info.programs || [], nw = pr.filter(q => !(this._prgSeen ||= new Set()).has(q)); pr.forEach(q => this._prgSeen.add(q)); this.log('TAKILMA', k + (nw.length ? ' yeni:' + nw.slice(0, 6).map(q => (q.name || '?') + (q.cacheKey ? '#' + String(q.cacheKey).length : '')).join(',') : '')); } }
    this._prgN = this.renderer.info.programs?.length || 0; this._mkLast = this._mkN || 0; this._evN = {};
    if (this._shown) (this._ara ||= []).push(rdt * 1e3); this.frames++; this.fpsT += Math.min(1, rdt); if (this.fpsT >= .5) { const f = Math.round(this.frames / this.fpsT); $('#fps').textContent = `FPS ${f} • ${['Düşük', 'Optimum', 'Yüksek', 'Ultra'][this.settings.q]}`; this.frames = 0; this.fpsT = 0; if (this.zone) this.perfTick(f); }
    if (!this.zone || !this.me) { if (this._shown !== 0) this.renderer.render(this.scene, this.camera); return; } /* yükleme sürerken yarım sahneyi çizmek hepsini bekletmeden derletiyordu */
    { const d = this._dark ? (this._dark - performance.now()) / 1e3 : 0, w = d > 0 ? Math.min(1, d / .6) : 0; if (w || this._dk) { this._dk = w; this.renderer.toneMappingExposure = 1.1 * (1 - .62 * w * (.85 + Math.random() * .15)); } if (d <= 0) this._dark = 0; }
    this._mkN = 0; this._mkMs = 0; const c0 = performance.now(); if (!TOUCH) this.updateGround();
    this.autoHunt(dt); this.updateSelf(dt);
    if (this.world.urns && this.world.urns.length) { const now = performance.now(); for (const u of this.world.urns) if (Math.hypot(u.x - this.pos.x, u.y - this.pos.y) < 1.15 && now - (u._s || 0) > 800) { u._s = now; this.send({ t: 'use', i: u.i }); } }
    // vuruş donması (hit-stop): kritik/öldürmede an kısa durur — Grim Dawn hissi
    let vdt = dt; if (this.hs > 0) { this.hs -= rdt; vdt = dt * (this.hsK || .08); }
    this.updateEnts(vdt);
    // v14.1 otomatik toplama (Diablo Immortal): filtreyi geçen eşyalar yakındaysa kendiliğinden alınır
    if (this.settings.ap && this.inv && this.inv.inv.length < D.BAG && performance.now() - (this._apT || 0) > 300) { this._apT = performance.now(); const lf = this.settings.lf || 0;
      for (const o of this.drops.values()) { if (!o.mesh.userData.in) continue; const d = o.d; if (d.kind !== 'item' && d.kind !== 'lgem' && d.kind !== 'comp' && d.kind !== 'jewel') continue; const r = d.kind === 'item' ? (d.item.set || d.item.exc ? 5 : d.item.rarity || 0) : 3;
        if (r >= Math.max(1, lf) && Math.hypot(d.x - this.pos.x, d.y - this.pos.y) < 3.5) { this.send({ t: 'pick', id: d.id }); break; } } }
    for (const o of this.drops.values()) ucus(o, dt, q => { inisSes(this, q); q.mesh.userData.soz?.(); });
    this.world.update(dt, this.pos.x, this.pos.y, this.fx); golTick(this, dt); this.npcBrain(dt); if (this.world.vils) { if (this.world._vs !== this.world.vils.length) { this.world._vs = this.world.vils.length; this.vilB = {}; this.vilSync(); } for (const v of this.world.vils) if (Math.hypot(v.x - this.pos.x, v.y - this.pos.y) < 34) v.tick(dt, this.fx); }
    this.fx.update(vdt * Math.min(.3, rdt) / Math.max(dt, .001)); /* efektler gerçek zamanda söner: kare düşünce birikip kareyi daha da düşürüyordu */ VT.value = (performance.now() * .0024) % 6.2832; this.physN = this.phys.update(vdt, this.fx.wallAt); tickShards(this.phys, vdt, this.fx.wallAt);
    // cehennem zinciri: iki oyuncu arasında titreşen kırmızı bağ (uzaklaşırlarsa ikisi de yanar)
    if (this.tethers && this.tethers.length) { for (const T of this.tethers) { T.t -= vdt; const A = this.ents.get(T.a), B = this.ents.get(T.b); // uçlardan biri oyuncu da olabilir
        if (!T.mesh) { T.mesh = new THREE.InstancedMesh(new THREE.TorusGeometry(.13, .036, 6, 12).scale(1, .72, 1), new THREE.MeshStandardMaterial({ color: 0x4a3a32, roughness: .5, metalness: .8, emissive: 0xb02408, emissiveIntensity: .2 }), 48); T.mesh.frustumCulled = false; T.mesh.castShadow = true; this.scene.add(T.mesh); } // V30: düz ışık çubuğu yerine sarkan, gerildikçe kızaran gerçek zincir
        if (!A || !B || A.dying || B.dying || T.t <= 0) { T.mesh.visible = false; if (A?.dying || B?.dying) T.t = 0; continue; }
        const a = A.mesh.position, b = B.mesh.position, d = a.distanceTo(b), n = Math.min(48, Math.max(4, Math.ceil(d / .2))), sk = Math.max(0, .9 - d * .09), O = this._zo ||= new THREE.Object3D(), t0 = performance.now() / 90, y = i => 1.15 - Math.sin(i * Math.PI) * sk + Math.sin(i * 19 + t0) * .025; T.mesh.visible = true; T.mesh.count = n;
        for (let i = 0; i < n; i++) { const k = (i + .5) / n, e = .01; O.position.set(a.x + (b.x - a.x) * k, y(k), a.z + (b.z - a.z) * k); O.lookAt(a.x + (b.x - a.x) * (k + e), y(k + e), a.z + (b.z - a.z) * (k + e)); O.rotateY(Math.PI / 2); O.rotateX(i & 1 ? .78 : -.78); O.updateMatrix(); T.mesh.setMatrixAt(i, O.matrix); }
        T.mesh.instanceMatrix.needsUpdate = true; T.mesh.material.emissiveIntensity = .12 + Math.min(.55, Math.max(0, d - 4) * .4); }
      this.tethers = this.tethers.filter(T => { if (T.t > 0) return true; if (T.mesh) { this.scene.remove(T.mesh); T.mesh.geometry.dispose(); T.mesh.material.dispose(); T.mesh.dispose(); } return false; }); }
    // kamera
    { const dx = this.pos.x - (this._yx ?? this.pos.x), dy = this.pos.y - (this._yy ?? this.pos.y), kos = Math.hypot(dx, dy) > dt * .6; this._yx = this.pos.x; this._yy = this.pos.y; this._dur = kos || this.inFight() ? 0 : (this._dur || 0) + dt; const h = this.inFight() ? 0 : this._dur > 2.5 ? .30 : this.zone.type === 'town' ? .16 : 0; this._yak = (this._yak || 0) + (h - (this._yak || 0)) * (1 - Math.exp(-dt * (h ? .9 : 3))); } // V31: dururken ve kasabada kamera yüze yaklaşır, dövüşte hemen açılır
    const bz = this.bossFrame(dt), z = (.54 + this.settings.zoom * .72) * (1 + bz.k) * (1 - this._yak), target = new THREE.Vector3(this.pos.x + bz.x, 0, this.pos.y + bz.y);
    const z0 = sahneTick(this, dt, target), want = target.clone().add(new THREE.Vector3(0, 13 * z * z0, 13.5 * z * z0));
    if (this.snapCam) { this.camPos.copy(want); this.snapCam = false; } else this.camPos.lerp(want, 1 - Math.exp(-dt * 8));
    this.camera.position.copy(this.camPos);
    if (this.fx.shake > 0) { const t = performance.now() / 1000, k = Math.min(.5, this.fx.shake) * .55; this.camera.position.x += Math.sin(t * 47) * k; this.camera.position.y += Math.sin(t * 39 + 1.3) * k * .5; this.camera.position.z += Math.cos(t * 43) * k; } // v15: düzgün (rastgele değil) sarsıntı — dokular titreşip kaymasın
    this.camera.lookAt(this.camPos.x, 1, this.camPos.z - 13.5 * z * z0 + .3); this.cull.update(this.camera);
    this.sound.lx = this.pos.x; this.sound.ly = this.pos.y;
    ortamTik(this, dt); siraTik(this, dt); auraGeri(this);
    // savaş yoğunluğu (müzik)
    let n = 0, boss = false; for (const e of this.ents.values()) if (e.k === 'm' && !e.dying && Math.hypot(e.x - this.pos.x, e.y - this.pos.y) < 14) { n++; if (e.info.elite === 3) boss = true; }
    this.combat += ((boss ? 1 : Math.min(1, n / 6)) - this.combat) * Math.min(1, dt * .8); this.sound.combat = this.combat; if ((this._dkT = (this._dkT || 0) + dt) > .5) { this._dkT = 0; this.sound.duck(this.combat); this._kr = (this._kr || 0) * .86; this.sound.heatT = Math.min(1, n / 20 + this._kr * .045 + (boss ? .5 : 0)); if (n >= 5 && Math.random() < n / 22) { const L = []; for (const e of this.ents.values()) if (e.k === 'm' && !e.dying && Math.hypot(e.x - this.pos.x, e.y - this.pos.y) < 14) L.push(e); const e = L[Math.random() * L.length | 0]; if (e) this.voice(e, 'atk', .32, 'mgrowl'); } } /* v25: savaş davulu ve sürü uğultusu kalabalığa göre yükselir */
    // v18 kasaba performansı: NPC'ler tam kahraman modeli (40-60k üçgen, deri kafesli → frustumCulled kapalı). Görüş dışındakileri gizle (gölge payı için 3,5 birim yarıçap)
    if (this.world.npcs.length) { const F = this._frs ||= new THREE.Frustum(), M4 = this._frm ||= new THREE.Matrix4(), S = this._frsS ||= new THREE.Sphere(new THREE.Vector3(), 3.5); M4.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse); F.setFromProjectionMatrix(M4);
      for (const n of this.world.npcs) { const o = n.m; if (!o) continue; o.getWorldPosition(S.center); S.center.y += 1; o.visible = F.intersectsSphere(S);
        const sh = o.visible && Math.hypot(S.center.x - this.pos.x, S.center.z - this.pos.y) < 13; if (n._sh !== sh) { n._sh = sh; o.traverse(q => { if (q.isMesh) q.castShadow = sh; }); } } } // uzak NPC gölge çizmez (gölge geçişi = ikinci çizim)
    if (TOUCH && this.renderer.shadowMap.enabled) { const R = this.renderer; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = ((this._shF = (this._shF || 0) + 1) & 1) === 0; } // v18 ısınma: telefonda gölge haritası 30 Hz (fark edilmez)
    else if (this.renderer.shadowMap.enabled) { this.renderer.shadowMap.autoUpdate = false; this.renderer.shadowMap.needsUpdate = true; } // v25: ortam gölgesi geçişi gölge haritasını aynı karede ikinci kez çiziyordu
    /* v25: yükleme perdesi (siyah) açıkken çizim atlanır; yarım sahneyi çizmek yüklemeyi uzatıyor ve gölgelendiricileri eşzamanlı derletiyordu */ const c1 = performance.now(); if (this._shown !== 0) this.renderer.info.reset(); if (this.grade) { const cv = this.renderer.domElement, iq = this.iq || 1; this.grade.uniforms.px.value.set(1 / (cv.width * iq), 1 / (cv.height * iq)); this.grade.uniforms.shp.value = .1 + (1 - iq) * .3; this.grade.uniforms.t.value = (performance.now() % 1e4) * .001; this.grade.uniforms.shd.value.fromArray(this.world.th && this.world.th.shd || [.8, .92, 1.1]); this.grade.uniforms.lf.value.fromArray(this.world.th && this.world.th.lf || [.026, .028, .032]).multiplyScalar(.2); } if (this.composer) { const B = this.composer, L = B._L ||= []; L.length = 0; B.sun = this.world.sun; if (this._LLw !== this.world.fireLights) { this._LLw = this.world.fireLights; this._LL = [...this._LLw, ...this.fx.lights.map(q => q.l)]; } B.isik(this._LL, this.world.ztype === 'dungeon' ? .0009 : .0006); B.mMX.uniforms.mist.value = (this.world.th?.mist ?? .2) * .35; if (B._z !== this.zone) { B.rs = 1; B._z = this.zone; } /* hareket eden varlıkların hızı: kenar yumuşatma ve hareket bulanıklığı için */
      for (const e of this.ents.values()) { const m = e.mesh; if (!m || !m.visible) continue; const q = m.position, o = e._pp; if (o) { const dx = q.x - o.x, dz = q.z - o.z, d = dx * dx + dz * dz; if (d < 4) { const s = e.info?.size || 1, u = d > 1e-5, ux = q.x - this.pos.x, uz = q.z - this.pos.y, g = ux * ux + uz * uz; if (g < 400) L.push([q.x, q.z, u ? dx : 0, u ? dz : 0, .75 * s, 2.5 * s, e.id === this.myId ? 1e4 : (u ? 60 : 0) - g]); } o.x = q.x; o.z = q.z; } else e._pp = { x: q.x, z: q.z }; } if (L.length > 12) L.sort((a, b) => b[6] - a[6]); B.hareket(L); }
    if (this._shown !== 0 && this.pos) { const Y = this.zone.type === 'dungeon' ? [0, 0, 0, 1, .7, .35][this.zone.theme] || 0 : this.zone.type === 'wilds' ? .35 : 0; if (Y) for (const e of this.ents.values()) { const m = e.mesh; if (m && m.visible && !(e.s && e.s.dead)) ayakIzi(e, m.position.x, m.position.z, e.info?.size || 1, Y); } kareBas(); izGuncelle(this.renderer, vnTex(), rdt, this.pos.x, this.pos.y); }
    if (this._shown !== 0) try { if (this.composer) this.composer.render(); else this.renderer.render(this.scene, this.camera); { const e = this.ents.get(this.myId); portreCiz(this.renderer, e && e.mesh, e && e.yd || { can: 1 }, rdt, this.scene.environment); } this._rErr = 0; } catch (err) { this.renderHeal(err); }
    const c2 = performance.now(); this.drawOverlay(dt); const c3 = performance.now(); this._cpuE = (this._cpuE || 8) * .96 + (c3 - c0) * .04; const P = this.perf; P.cu = (P.cu || 0) + c1 - c0; P.cr = (P.cr || 0) + c2 - c1; P.co = (P.co || 0) + c3 - c2; P.cn = (P.cn || 0) + 1;
    if (t - (this._mmT || 0) > 120) { this._mmT = t; this.drawMini(); }
  }
  updateSelf(dt) {
    const me = this.me; let e = this.ents.get(this.myId);
    if (!e && this.inv) { const mesh = this.mkPlayer(this.cls, this.race, this.myLook()); this.scene.add(mesh); e = { id: this.myId, k: 'p', mesh, info: { name: this.name, cls: this.cls }, s: { mv: 0, atk: -1, t: 0, flash: 0 }, buf: [], x: this.pos.x, y: this.pos.y, wr: this.myLook() }; this.ents.set(this.myId, e); }
    if (!e) return;
    { let on = false, on5 = 0; for (const q of this.ents.values()) if (q.k === 'm' && !q.dying && q.y > this.pos.y - .3 && q.y < this.pos.y + 3 && Math.abs(q.x - this.pos.x) < 1.3 && ++on5 > 2) { on = true; break; } /* V30: önünde 3+ düşman varsa kalabalıkta kaybolmasın */ if (!on) for (const q of this.ents.values()) if (q.k === 'm' && q.info.elite === 3 && !q.dying && q.info.size > 1.9 && q.y > this.pos.y - 2 && Math.hypot(q.x - this.pos.x, q.y - this.pos.y) < q.info.size * 2.6) { on = true; break; } if (on || e.mesh.userData.sil) siluet(e.mesh, on); let bd = 0, kn = 0; for (const q of this.ents.values()) if (q.k === 'm' && !q.dying && !q.ally) { const d = Math.hypot(q.x - this.pos.x, q.y - this.pos.y); if (q.info.elite === 3 && d < 18) bd = 1; if (d < 4.5) kn++; } /* V31: kalabalıkta da seçilsin */ const hd = Math.max(bd, Math.min(1, kn / 3)); this._ki = (this._ki || 0) + (hd - (this._ki || 0)) * Math.min(1, dt * 5); const iy = this._ki > .03 && !e.s.dead; if (iy || e.mesh.userData.hlk) bossIsik(e.mesh, iy, this._ki * (e.fm ? .35 : 1) /* koca ayı postu insandan geniş alan kaplar: aynı ışık onu düz turuncu yapıyordu */, SRENK[this.cls], this.pos); }
    let vx = 0, vy = 0; const spd = me.ms || 5;
    if (this.jump) {
      const j = this.jump; j.t += dt; const k = Math.min(1, j.t / j.d);
      this.pos.x = j.fx + (j.tx - j.fx) * k; this.pos.y = j.fy + (j.ty - j.fy) * k; e.mesh.position.y = Math.sin(k * Math.PI) * j.h;
      if (k >= 1) { this.jump = null; e.mesh.position.y = 0; }
    } else if (!me.dead) {
      const K = this.keys; let kx = (K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0), ky = (K.s && !K.shift || K.arrowdown ? 1 : 0) - (K.w || K.arrowup ? 1 : 0);
      if (this.joy.x || this.joy.y) { kx = this.joy.x; ky = this.joy.y; }
      if (kx || ky) { const l = Math.hypot(kx, ky); vx = kx / Math.max(1, l); vy = ky / Math.max(1, l); this.moveTarget = null; if (this.auto) { this.anchor = { x: this.pos.x, y: this.pos.y }; if (this.target?.kind === 'mon') this.target = null; } if (!TOUCH || this.joy.id !== null) this.target = this.target?.kind === 'mon' && this.mouse.down ? this.target : null; }
      else {
        if (this.holdMove && this.mouse.down) this.moveTarget = { x: this.mouse.gp.x, y: this.mouse.gp.z };
        // hedef takibi
        const tg = this.target; let goal = null, range = 0;
        if (tg?.kind === 'mon') {
          const te = this.ents.get(tg.id); if (!te || te.dying) { this.target = this.mouse.down && this.hoverMon ? { kind: 'mon', id: this.hoverMon.id } : null; }
          else { range = MELEE[this.cls] ? 2.2 + (te.info.size || 1) * .3 : 13; const d = Math.hypot(te.x - this.pos.x, te.y - this.pos.y); if (d > range) goal = { x: te.x, y: te.y }; else { this.basic({ x: te.x, y: te.y }); if (!this.mouse.down && !TOUCH) this.target = null; } }
        } else if (tg?.kind === 'drop') { const o = this.drops.get(tg.id); if (!o) this.target = null; else if (Math.hypot(o.d.x - this.pos.x, o.d.y - this.pos.y) < 2.2) { this.send({ t: 'pick', id: tg.id }); this.target = null; } else goal = { x: o.d.x, y: o.d.y }; }
        else if (tg?.kind === 'prop') { const p = tg.p; if (Math.hypot(p.x - this.pos.x, p.y - this.pos.y) < 2.8) { this.interact(p); this.target = null; } else goal = { x: p.x, y: p.y }; }
        if (!goal && this.moveTarget) goal = this.moveTarget;
        if (goal) { const dx = goal.x - this.pos.x, dy = goal.y - this.pos.y, d = Math.hypot(dx, dy); if (d > .25) { vx = dx / d; vy = dy / d; } else if (goal === this.moveTarget) this.moveTarget = null; }
      }
      if ((this.keys[' '] || this.forceAtk || (this.mouse.down && this.keys.shift)) && !TOUCH) { vx = vy = 0; this.basic({ x: this.mouse.gp.x, y: this.mouse.gp.z }); if (!this.mouse.down) this.forceAtk = false; }
      if (this.held[0]) { const te = this.autoTarget(MELEE[this.cls] ? 9 : 15); if (te) { const d = Math.hypot(te.x - this.pos.x, te.y - this.pos.y); if (MELEE[this.cls] && d > 2.4 && !(this.joy.x || this.joy.y)) { vx = (te.x - this.pos.x) / d; vy = (te.y - this.pos.y) / d; } else this.basic({ x: te.x, y: te.y }); } else this.basic({ x: this.pos.x + Math.cos(this.face) * 4, y: this.pos.y + Math.sin(this.face) * 4 }); }
      if (this.rmb && performance.now() - (this._rmb || 0) > 150) { this._rmb = performance.now(); this.cast(1, null, true); }
      if (vx || vy) {
        const step = spd * dt, nx = this.pos.x + vx * step, ny = this.pos.y + vy * step;
        if (!this.world.blocked(nx, this.pos.y)) this.pos.x = nx; if (!this.world.blocked(this.pos.x, ny)) this.pos.y = ny;
        this.face = Math.atan2(vy, vx); this.sound.step(this.pos.x, this.pos.y);
      }
    }
    e.x = this.pos.x; e.y = this.pos.y; e.f = this.face; e.s.dur = !(vx || vy); e.s.mv += ((vx || vy ? 1 : 0) - e.s.mv) * Math.min(1, dt * 12); e.s.vel = (this.me?.ms || 5) * e.s.mv; if (e.s.aimT > 0) e.s.aim = -(((e.s.aimA - this.face + 9.4248) % 6.2832) - 3.1416);
    e.mesh.position.x = this.pos.x; e.mesh.position.z = this.pos.y; if (e.fm) this.postPay(e, dt); e.mesh.rotation.y = yon(e, Math.PI / 2 - this.face, dt, huyOf(this.cls).w);
    if (performance.now() - this.lastSend > 50) { this.lastSend = performance.now(); this.send({ t: 'pos', x: +this.pos.x.toFixed(2), y: +this.pos.y.toFixed(2), f: +this.face.toFixed(2), mv: !!(vx || vy) }); }
    // dokunmatik etkileşim butonu
    if (TOUCH) { const it = this.nearestDrop(3), p = !it && this.propNear(this.pos.x, this.pos.y, 3.5), ub = $('#usebtn'); const txt = it ? 'Al: ' + it.d.item.name : p ? ({ waypoint: 'Yol Taşı', chaosmachine: 'Kaos Makinesi', evportal: 'Şeytan Meydanı', bcportal: 'Kan Kalesi', bcstatue: 'Başmelek Heykeli', chest: 'Sandığı Aç', portal: 'Portala Gir', exitportal: 'Kasabaya Dön', stairs: 'Aşağı İn', kazan: 'Kazanı Devir', shrine: 'Dokun', urn: 'Kır', lore: 'Oku', board: 'İlan Tahtası' }[p.k] || (p.name ? 'Konuş: ' + p.name : '')) : ''; ub.classList.toggle('hidden', !txt); ub.classList.toggle('act', !!(p && p.k === 'kazan')); if (txt && ub.textContent !== txt) ub.textContent = txt; }
  }
  basic(p) { if (!this.me || this.me.at > 0 || performance.now() - (this._bt || 0) < 90) return; this._bt = performance.now(); this.cast(0, p); }
  updateEnts(dt) {
    this._frus ||= new THREE.Frustum(); this._sph ||= new THREE.Sphere(); this.camera.updateMatrixWorld(); this._frus.setFromProjectionMatrix(this._pm.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse));
    const rt = performance.now() - 100;
    for (const [id, e] of this.ents) {
      if (id === this.myId) { this.anim(e, dt); continue; }
      if (e.mesh.userData.pending && e.dying) { this.freeEnt(e.mesh); this.ents.delete(id); continue; } // modeli hiç yüklenmeden öldü: ayakta ceset kalmasın
      if (e.mesh.userData.pending && !umWait(e.mesh.userData.pending.type) && (this._mkN = (this._mkN || 0) + 1) <= 3 && (this._mkN === 1 || (this._mkMs || 0) < 6)) { const P = e.mesh.userData.pending, old = e.mesh, nm = this.mkMonster(P.type, P.def, P.elite, true); nm.scale.copy(old.scale); nm.position.copy(old.position); nm.rotation.copy(old.rotation); if (/^Altın /.test(e.info.name)) this.goldify(nm); this.scene.remove(old); this.scene.add(nm); e.mesh = nm; }
      if (e.dying) { e.dieT += dt; if (e.dieT < 58 && e.dieT > 2 && this.corpses() > [10, 16, 30, 40][this.settings.q]) { e.dieT = 58; this._cN--; } /* v31: ceset bir dakika kalır; sınır aşılınca en eskisi toprağa gömülür (eskiden göz önünde yok oluyordu) */
        if (e.dieT > 60 || (e.gib && e.dieT > .05)) { this.freeEnt(e.mesh); this.ents.delete(id); continue; }
        if (e.dieT > 58) { e.mesh.position.y = -(e.dieT - 58) * .6 * (e.info.size || 1); continue; } // ceset yavaşça toprağa gömülür
        if (e.rag) { if (!e.rag.uy) { const v = e.rag.adim(dt, (x, z, r) => this.world.blocked(x, z, r), this.world.hAt); e.rag.yaz(); e.x = e.mesh.position.x; e.y = e.mesh.position.z; if (v > 4 && !e.rag.ses) { e.rag.ses = 1; this.fx.emit(e.x, .1, e.y, { n: 5, f: 2, blend: 'alpha', c: 0x6a5a48, sp: 1.4, up: .7, life: .8, s: .5, a: .45 }); } } continue; } // v29 eklemli ceset
        { const ud = e.mesh.userData, F = e.fl; if (F && ud.limb) { const h = Math.max(dt, .008); ud.fax = F.px == null ? 0 : (F.vx - F.px) / h * .35; ud.faz = F.pz == null ? 0 : (F.vz - F.pz) / h * .35; F.px = F.vx; F.pz = F.vz; ud.limbE = 1; } else ud.fax = ud.faz = 0; }
        if (e.fl) { const F = e.fl, P = e.mesh.position; F.vy -= 22 * dt; /* v10.2 duvardan sekme */ if (this.world.blocked(P.x + F.vx * dt, P.z, .3)) { F.vx *= -.45; F.sp *= -.6; if (Math.abs(F.vx) > 1.5) this.fx.emit(P.x, .6, P.z, { n: 5, f: 2, blend: 'alpha', c: 0x6a5a48, sp: 1.2, up: .5, life: .6, s: .4, a: .5 }); } if (this.world.blocked(P.x, P.z + F.vz * dt, .3)) { F.vz *= -.45; F.sp *= -.6; } P.x += F.vx * dt; P.z += F.vz * dt; P.y += F.vy * dt; e.mesh.rotation.y += F.sp * dt; F.tilt = Math.min(.5, F.tilt + dt * 2.4); e.mesh.rotation.x = -F.tilt;
          if (P.y <= 0) { P.y = 0; if (F.vy < -4) { F.vy *= -.28; F.vx *= .5; F.vz *= .5; F.sp *= .4; if (e.dieT < 1.5) this.fx.emit(P.x, .1, P.z, { n: 6, f: 2, blend: 'alpha', c: 0x6a5a48, sp: 1.5, up: .8, life: .8, s: .5, a: .5 }); } else { e.fl = null; e.x = P.x; e.y = P.z; } } }
        if (!e.fl && e.mesh.rotation.x) { const rx = e.mesh.rotation.x * Math.max(0, 1 - dt * 12); e.mesh.rotation.x = Math.abs(rx) < .01 ? 0 : rx; } // v25: ölüm animasyonu bedeni zaten yatırıyor; uçuş eğimi yere değince sıfırlanır
        if (e.dieT > 2.5 && !e.fl) continue; /* ölüm animasyonu bitti: ceset donar */ if (e.slideA != null && e.dieT < .4) { const k = (1 - e.dieT / .4) * 4.5 * dt; e.mesh.position.x += Math.cos(e.slideA) * k; e.mesh.position.z += Math.sin(e.slideA) * k; } this.anim(e, dt); continue; }
      const b = e.buf; let x = e.x, y = e.y, f = e.f;
      if (b.length) {
        let i = b.length - 1; while (i > 0 && b[i - 1].t > rt) i--;
        const B = b[i], A = b[i - 1];
        if (A && rt >= A.t) { const k = Math.min(1, (rt - A.t) / (B.t - A.t || 1)); x = A.x + (B.x - A.x) * k; y = A.y + (B.y - A.y) * k; let da = B.f - A.f; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; f = A.f + da * k; }
        else { x = B.x; y = B.y; f = B.f; }
      }
      const dd = Math.hypot(x - this.pos.x, y - this.pos.y), far = dd > 38;
      // FPS: ekran dışı (kamera görüş alanı) olanları çizme ve canlandırma
      const sz = (e.info.size || 1) * 1.6; this._sph.center.set(x, sz * .6, y); this._sph.radius = sz + .6; const vis = !far && this._frus.intersectsSphere(this._sph);
      e.mesh.visible = vis;
      if (!vis) { e.x = x; e.y = y; e.mesh.position.x = x; e.mesh.position.z = y; continue; }
      e.s.lod = e.id === this.myId || dd < 14 ? 1 : dd < 24 ? 2 : 3; // uzaktakilerin iskelet animasyonu seyrek güncellenir
      const sh = dd < (this.settings.q >= 3 ? 22 : 13); if (e.shOn !== sh && e.mesh.userData.gltf) { e.shOn = sh; e.mesh.traverse(o => { if (o.name === 'H_Eyes') { o.visible = this.settings.q > 1 || o.material.emissiveIntensity > 1; return; } /* kuş bakışında 1 pikselden küçük; insan başına bir çizim */ if (o.isMesh) o.castShadow = sh; }); }
      const mv = Math.hypot(x - e.x, y - e.y) / Math.max(dt, .001);
      e.s.mv += (Math.min(1, mv / 4) - e.s.mv) * Math.min(1, dt * 10); e.s.vel = (e.s.vel || 0) + (Math.min(mv, 14) - (e.s.vel || 0)) * Math.min(1, dt * 8);
      e.x = x; e.y = y; if (e.s.atk < 0) e.f = f;
      if (e.info.type === 'butcher') { e.wk = (e.wk || 0) + Math.min(.5, Math.hypot(x - (e.wx ?? x), y - (e.wy ?? y))); e.wx = x; e.wy = y; if (e.wk > 2) { e.wk = 0; this.sound.play('gv_step', x, y, .7); this.fx.dust(x, y, .7, 3); const q = Math.hypot(x - this.pos.x, y - this.pos.y); if (this.settings.shake && q < 12) this.fx.shake = Math.max(this.fx.shake, .1 * (1 - q / 14)); } } e.mesh.position.x = x; e.mesh.position.z = y; if (e.lift) e.mesh.position.y = liftY(e, dt); if (e.dev) { /* v31 kayıp düşme: ayak ucundan devrilir, yatar, doğrulur */ const V = e.dev, k = (V.t += dt) < .2 ? (V.t / .2) ** 2 : V.t < V.d - .35 ? 1 : Math.max(0, (V.d - V.t) / .35), R = e.mesh.rotation; R.order = 'YXZ'; R.x = -1.42 * k; R.z = V.y * .35 * k; e.mesh.position.y = .16 * k * (e.info.size || 1); if (V.t >= V.d) { e.dev = null; R.x = R.z = 0; e.mesh.position.y = 0; } } if (e.dn > 0 && e.dnA) { const k = e.dnA * e.dn / e.dn0; e.mesh.position.x += Math.sin(performance.now() * .11) * k; e.mesh.position.z += Math.cos(performance.now() * .13) * k * .6; } /* donarken sönen titreme */ if (e.kb && e.kb.t > 0) { e.kb.t -= dt; const k = Math.max(0, e.kb.t / .14); e.mesh.position.x += e.kb.x * k; e.mesh.position.z += e.kb.z * k; } if (e.pop != null && !e.dying) { e.pop -= dt; const k = Math.max(0, e.pop / .13), sz = e.info.size || 1; e.mesh.scale.set(sz * (1 + .1 * k), sz * (1 - .16 * k), sz * (1 + .1 * k)); if (e.pop <= 0) e.pop = null; } /* v19.1 isabette ezilip açılma */ e.mesh.rotation.y = yon(e, Math.PI / 2 - e.f, dt, e.info.cls ? huyOf(e.info.cls).w : Math.max(8, 19 / Math.sqrt(e.info.size || 1)));
      e.s.stun = !!(e.flags & 2);
      if (e.flags & 16 && Math.random() < .15) this.fx.emit(x, 1, y, { n: 1, c: 0x66ff22, sp: .3, up: 1, life: .6, s: .25 });
      if (e.flags & 4 && Math.random() < .1) this.fx.emit(x, 1, y, { n: 1, c: 0x88ccff, sp: .3, up: .5, life: .6, s: .2 });
      if (e.mesh.userData.ring) { e.mesh.userData.ring.material.opacity = e.flags & 8 ? .2 + Math.sin(performance.now() * .02) * .6 : e.info.elite === 3 ? .13 : .55; }
      this.anim(e, dt);
    }
    witsTick(this, dt);
  }
  anim(e, dt) {
    if (e.mesh.userData.pending || e.frz) return; // v28 buz heykeli kıpırdamaz
    if (e.dn > 0) { e.dn -= dt; dt *= .04; } if (e.s.atk >= 0) { e.s.atk += dt / (e.s.atkDur || .35); if (e.s.atk >= 1) e.s.atk = -1; }
    if (e.mesh.userData.tick) { e.mesh.userData.tick(e, dt, this); return; } if (this._mk && this._mk.o) infect(e, this);
    if (e.mesh.userData.gltf) animateGltf(e.mesh, e.s, dt, e.id === this.myId ? (this.me?.ms || 5) : e.k === 'm' ? (e.info.def?.speed || 3) * 1.3 : 5.5);
    else animate(e.mesh, e.s, dt);
    if (e.mesh.userData.yuz) { const ben = e.id === this.myId, sk = D.SKILLS[e.s.sk]; yuzTik(e.mesh.userData, yuzDurum(e, ben && this.me ? this.me.hp / this.me.mhp : (e.hp ?? 1000) / 1000, sk && sk.cd >= 7, dt), dt); if (ben) yuzKat(e.mesh.userData, this.camera.position.distanceTo(e.mesh.position) < 7.5); } // V31: mimik
  }
  // ---------- 2D katman ----------
  /** yazı köşe panellerinin (görev, küçük harita) altına düşüyor mu */
  underHud(x, y, hw) { const n = performance.now(); if (n > (this._hrT || 0)) { this._hrT = n + 700; this._hr = ['#zname', '#qbox', '#mini', '#mbtn'].map(q => $(q)?.getBoundingClientRect()).filter(r => r && r.width); } return this._hr.some(r => x + hw > r.left && x - hw < r.right && y > r.top - 2 && y - 14 < r.bottom); }
  /** v28: kasabada görevin yol taşı, zindanda (ortalık 6 sn sakinse) kat inişi */
  goal28() { const T = this.zone?.type, P = Object.values(this.world.props || {}); if (T === 'town' && this.inv.q?.ready) { const n = P.find(o => o.p.k === 'npc_quest'); return n ? { x: n.p.x, y: n.p.y, t: 'Komutan Darius: ödülün hazır' } : null; } if (T === 'town') { const z = D.questZone(D.QUESTS[this.inv.q?.i]), w = z && P.find(o => o.p.k === 'waypoint'); return w ? { x: w.p.x, y: w.p.y, t: 'Yol Taşı: ' + D.ZONES[z].name } : null; }
    if (T !== 'dungeon') return null; const n = performance.now(); if (n - (this._sknT || 0) > 500) { this._sknT = n; for (const e of this.ents.values()) if (e.k === 'm' && !e.dying && Math.hypot(e.x - this.pos.x, e.y - this.pos.y) < 13) { this._svs = n; break; } } if (n - (this._svs || 0) < 6000) return null;
    const s = P.find(o => o.p.k === 'stairs'); return s ? { x: s.p.x, y: s.p.y, t: 'Aşağı iniş' } : null; }
  goal() { // aktif yan görev hedefi > hazır görev NPC'si > en yakın keşfedilmemiş bölge
    const w = this.inv.wx, P = Object.values(this.world.props || {}).map(o => o.p), cx = this.world.w * D.TILE / 2, cy = this.world.h * D.TILE / 2;
    const reg = (x, y) => Math.hypot(x - cx, y - cy) < 14 * D.TILE ? -1 : Math.floor(((Math.atan2(y - cy, x - cx) + 6.2832) % 6.2832) / (6.2832 / D.REGIONS.length));
    { const a = w.bt && w.bt.a; if (a) { if (a.x != null) return { x: a.x, y: a.y, t: '☠ ' + a.nm }; const V = P.find(p => p.k === (a.k === 'camp' ? 'campfire' : 'vil') && (a.k === 'camp' ? reg(p.x, p.y) === a.r : p.v === a.r)); if (V && reg(this.pos.x, this.pos.y) !== a.r) return { x: V.x, y: V.y, t: a.t }; if (V && a.k === 'camp') return { x: V.x, y: V.y, t: a.t }; } }
    for (const q of D.SIDEQ) { const st = (w.side || {})[q.id]; if (!st || st.s === 3) continue; const npc = P.find(p => p.sq === D.sideRoot(D.SIDE_ID[q.id]));
      if (st.s === 2 && npc) return { x: npc.x, y: npc.y, t: '❗ ' + q.wn }; if (q.obj.k === 'camp') { const cf = P.find(p => p.k === 'campfire' && reg(p.x, p.y) === q.r); if (cf) return { x: cf.x, y: cf.y, t: '⚑ ' + q.t }; }
      const vl = v => P.find(p => p.k === 'vil' && p.v === v); if (q.obj.k === 'hunt' && st.x != null) return { x: st.x, y: st.y, t: '☠ ' + q.obj.nm }; if (q.obj.k === 'defend' || q.obj.k === 'talk') { const v = vl(q.obj.k === 'talk' ? q.obj.to : q.r); if (v) return { x: v.x, y: v.y, t: q.t }; }
      if (q.obj.k === 'use') { let b = null, d = 1e9; for (const p of P) if (p.k === 'qobj' && p.qi === D.SIDEQ.indexOf(q) && !(st.u || []).includes(p.i)) { const e = Math.hypot(p.x - this.pos.x, p.y - this.pos.y); if (e < d) { d = e; b = p; } } if (b) return { x: b.x, y: b.y, t: q.obj.it }; } }
    if (this.inv.q?.ready) { let b = null, d = 1e9; for (const p of P) if (p.k === 'waypoint') { const e = Math.hypot(p.x - this.pos.x, p.y - this.pos.y); if (e < d) { d = e; b = p; } } if (b) return { x: b.x, y: b.y, t: 'Kervana dön: Darius bekliyor' }; }
    let best = null, bd = 1e9; for (const p of P) { if (p.k !== 'waypoint' || p.rg == null || (w.disc || [])[p.rg]) continue; const d = Math.hypot(p.x - this.pos.x, p.y - this.pos.y); if (d < bd) { bd = d; best = { x: p.x, y: p.y, t: '🗺 ' + D.REGIONS[p.rg].n }; } }
    return best;
  }
  proj(x, y, z) { const v = new THREE.Vector3(x, y, z).project(this.camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, ok: v.z < 1 }; }
  drawOverlay(dt) {
    const c = this.ctx, W = innerWidth, H = innerHeight; c.clearRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
    // canavar can barları
    for (const e of this.ents.values()) {
      if (e.dying) continue; const sz = e.info.size || 1;
      if (e.k === 'm') {
        if (e.info.elite === 3) continue;
        const hov = this.hoverMon === e || this.target?.id === e.id;
        if (e.hp >= 1000 && !e.info.elite && !hov) continue;
        const p = this.proj(e.x, 2.1 * sz + .3, e.y); if (!p.ok || p.x < -50 || p.x > W + 50 || p.y < -20 || p.y > H + 20) continue;
        const w = e.info.elite ? 64 : 42; c.fillStyle = 'rgba(0,0,0,.75)'; c.fillRect(p.x - w / 2 - 1, p.y - 1, w + 2, 6); c.fillStyle = e.info.elite === 2 ? '#e8b020' : e.info.elite === 1 ? '#4a70ff' : '#c01818'; c.fillRect(p.x - w / 2, p.y, w * e.hp / 1000, 4);
        if (e.info.elite || hov) { c.font = `${e.info.elite ? 'bold ' : ''}${12 * this.ys}px BMSimge,Alegreya,Georgia`; c.fillStyle = e.info.elite === 2 ? '#ffd040' : e.info.elite === 1 ? '#7a9aff' : '#e8d8c0'; c.strokeStyle = '#000'; c.lineWidth = 3; const txt = e.info.name + (hov ? ` (${e.info.lvl})` : ''); c.strokeText(txt, p.x, p.y - 9); c.fillText(txt, p.x, p.y - 9); }
      } else if (e.k === 'a') { continue; /* v18: çağrılan yardımcıların ad/can etiketi kalabalık yapıyordu */
      } else if (e.id !== this.myId) {
        const p = this.proj(e.x, 2.5, e.y); if (!p.ok) continue; c.font = `${12 * this.ys}px BMSimge,Alegreya,Georgia`; c.fillStyle = '#9fd0ff'; c.strokeStyle = '#000'; c.lineWidth = 3; c.strokeText(e.info.name, p.x, p.y - 8); c.fillText(e.info.name, p.x, p.y - 8);
        c.fillStyle = '#000'; c.fillRect(p.x - 21, p.y - 1, 42, 5); c.fillStyle = '#3c3'; c.fillRect(p.x - 20, p.y, 40 * e.hp / 1000, 3);
      }
    }
    // NPC etiketleri
    c.font = `${13 * this.ys}px BMSimge,Alegreya,Georgia`;
    for (const l of this.world.labels) { const p = this.proj(l.x, l.y, l.z); if (!p.ok || Math.hypot(l.x - this.pos.x, l.z - this.pos.y) > 22 || this.underHud(p.x, p.y, c.measureText(l.text).width / 2)) continue; c.strokeStyle = '#000'; c.lineWidth = 3; c.fillStyle = l.color; c.strokeText(l.text, p.x, p.y); c.fillText(l.text, p.x, p.y); }
    // eşya etiketleri
    this.labelRects = []; c.font = `${12 * this.ys}px BMSimge,Alegreya,Georgia`;
    const placed = [], rk = o => o.d.kind === 'item' ? (o.d.item.set || o.d.item.exc ? 5 : o.d.item.rarity || 0) : 3, lf = this.settings.lf || 0; // v14.1 ganimet filtresi (Last Epoch)
    // v14: kalabalıkta ekranı kaplamasın — en değerli/en yakın 14 etiket; sıradan/büyülü eşya yalnız yakındaysa
    const LBL = [...this.drops.values()].filter(o => o.mesh.userData.in && (o.d.kind === 'item' || o.d.kind === 'jewel' || o.d.kind === 'comp' || o.d.kind === 'lgem') && (rk(o) >= 2 || Math.hypot(o.d.x - this.pos.x, o.d.y - this.pos.y) < 7))
      .filter(o => rk(o) >= lf && (o.d.kind === 'item' || !this.inFight() && Math.hypot(o.d.x - this.pos.x, o.d.y - this.pos.y) < 6)).sort((a, b) => rk(b) - rk(a) || Math.hypot(a.d.x - this.pos.x, a.d.y - this.pos.y) - Math.hypot(b.d.x - this.pos.x, b.d.y - this.pos.y)).slice(0, this.inFight() ? 4 : TOUCH ? 8 : 14);
    for (const o of LBL) {
      const p = this.proj(o.d.x, .8, o.d.y); if (!p.ok || p.x < 0 || p.x > W || p.y < 0 || p.y > H) continue;
      const isG = o.d.kind === 'lgem', isC = o.d.kind === 'comp', isJ = o.d.kind === 'jewel' || isC || isG, col = isG ? D.LGEMS[o.d.g].c : isC ? D.COMPS[o.d.c].c : isJ ? D.JEWELS[o.d.j].c : o.d.item.set ? D.SET_COLOR : o.d.item.exc ? D.EXC_COLOR : D.RARITY[o.d.item.rarity].color, rar = isJ ? 3 : o.d.item.exc ? 3 : o.d.item.rarity;
      const txt = isG ? '💠 ' + D.LGEMS[o.d.g].n : isC ? D.COMPS[o.d.c].n : isJ ? D.JEWELS[o.d.j].n : (this.settings.rk ? NOK(rk(o)) : '') + D.itemTitle(o.d.item), w = c.measureText(txt).width + 12, h = 18 * this.ys; let y = p.y - 12;
      for (let k = 0; k < 8; k++) { if (placed.some(r => Math.abs(r.x - p.x) < (r.w + w) / 2 && Math.abs(r.y - y) < h)) y -= h + 1; else break; }
      placed.push({ x: p.x, y, w }); const r = { x: p.x - w / 2, y: y - h / 2, w, h, tg: { kind: 'drop', id: o.d.id } };
      const hov = this.mouse.x >= r.x && this.mouse.x <= r.x + r.w && this.mouse.y >= r.y && this.mouse.y <= r.y + r.h;
      c.fillStyle = hov ? 'rgba(60,40,20,.95)' : 'rgba(0,0,0,.78)'; c.fillRect(r.x, r.y, w, h); c.strokeStyle = col; c.lineWidth = rar >= 3 ? 2 : 1; if (rar >= 2) c.strokeRect(r.x, r.y, w, h);
      c.fillStyle = col; c.fillText(txt, p.x, y + 1); if (!isJ) this.labelRects.push(r);
      if (hov && !TOUCH && !isJ) { if (this._tipD !== o.d.id) { this._tipD = o.d.id; this.ui.showTip(this.ui.itemHTML(o.d.item, true), { clientX: this.mouse.x, clientY: this.mouse.y }); } }
    }
    if (this._tipD && !this.labelRects.some(r => r.tg.id === this._tipD && this.mouse.x >= r.x && this.mouse.x <= r.x + r.w && this.mouse.y >= r.y && this.mouse.y <= r.y + r.h)) { this._tipD = null; this.ui.hideTip(); }
    // konuşma balonları
    const hp = this.proj(this.pos.x, 2.3, this.pos.y), hh = this.proj(this.pos.x, 0, this.pos.y).y - hp.y; /* sıradan düşman sözü kahramanın üstüne yazılmaz, başının üstüne kayar */
    if (this.bubbles?.length && (this._mrT = (this._mrT || 0) - dt) <= 0) { this._mrT = .25; this._mR = $('#mini').getBoundingClientRect(); const q = $('#msgs'); this._sR = q.children.length ? q.getBoundingClientRect() : null; this._pR = $('#phb.on')?.getBoundingClientRect(); } // V30: söz haritanın ve ortadaki yazıların üstüne binmesin
    if (this.bubbles) for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i]; b.t += dt; const r = b.ref, alive = r.k === 'm' ? this.ents.get(r.id) === r && !r.dying : true;
      if (b.t > (b.boss ? 4.5 : 3.2) || !alive) { this.bubbles.splice(i, 1); continue; }
      const x = r.x, z = r.k === 'm' ? r.y : r.z, hgt = r.k === 'm' ? 2.3 * (r.info.size || 1) + .9 : 3.1, p = this.proj(x, hgt, z); if (!p.ok) continue;
      // v25: kutu yok — gölgeli sözler, uzunsa iki satır (sahneyi kapatmaz)
      const a = Math.min(1, (b.boss ? 4.5 : 3.2) - b.t) * Math.min(1, b.t * 6); c.font = `${b.boss ? '600 ' + 19 * this.ys : 'italic ' + (innerHeight < 500 ? 12 : 15) * this.ys}px Alegreya,BMSimge,Georgia`; c.globalAlpha = a; c.fillStyle = b.boss ? '#ffb37a' : '#e9dcc2'; c.strokeStyle = 'rgba(0,0,0,.85)'; c.lineWidth = 3.5; c.lineJoin = 'round';
      if (!b.ln) { b.ln = [b.text]; if (b.text.length > 34) { const m = b.text.length / 2; let k = -1; for (let j = 0; j < b.text.length; j++) if (b.text[j] === ' ' && (k < 0 || Math.abs(j - m) < Math.abs(k - m))) k = j; if (k > 0) b.ln = [b.text.slice(0, k), b.text.slice(k + 1)]; } }
      const hw = Math.max(...b.ln.map(t => c.measureText(t).width)) / 2 + 8, bx = Math.max(hw, Math.min(innerWidth - hw - (p.y < (this._mR?.bottom ?? 150) + 24 ? innerWidth - (this._mR?.left ?? innerWidth - 155) + 6 : 0), p.x)), by0 = Math.max(Math.min(p.y - 10 - (hp.ok && !b.boss && r.k === 'm' && Math.abs(p.x - hp.x) < hw + 26 && p.y > hp.y - 6 && p.y < hp.y + hh + 14 ? p.y - hp.y + 16 : 0), innerHeight - 96), ($('#boss')?.classList.contains('hidden') === false ? Math.max(88, this._pR ? this._pR.bottom + 24 : 0) : 30) + (b.ln.length - 1) * 21), sR = this._sR, by = sR && (document.body.classList.contains('touch') ? bx + hw > sR.left && bx - hw < sR.right : Math.abs(bx - innerWidth / 2) < hw + 170) && by0 > sR.top - 6 && by0 - b.ln.length * 21 < sR.bottom ? sR.bottom + b.ln.length * 21 + 2 : by0; /* söz ekrandan taşmasın, can çubuğuna binmesin */ b.ln.forEach((t, j) => { const y = by - (b.ln.length - 1 - j) * (b.boss ? 21 : 17); c.strokeText(t, bx, y); c.fillText(t, bx, y); }); c.globalAlpha = 1;
    }
    // v14.1 hedef oku (Diablo IV: özgürlük + "nereye gideyim" yönlendirmesi): aktif yan görev / keşfedilmemiş bölge
    if (this.inv) { const G = this.zone?.type === 'wilds' ? this.inv.wx && this.goal() : this.goal28(); if (G) { const p = this.proj(G.x, 1.5, G.y), W = innerWidth, H = innerHeight, m = 46, on = p.ok && p.x > m && p.x < W - m && p.y > m && p.y < H - 150, d = Math.round(Math.hypot(G.x - this.pos.x, G.y - this.pos.y));
      if (d > 6) { c.save(); let x = p.x, y = p.y, a; if (!on) { const cx = W / 2, cy = H / 2; let dx = p.ok ? p.x - cx : cx - p.x, dy = p.ok ? p.y - cy : cy - p.y; a = Math.atan2(dy, dx); const k = Math.min((W / 2 - m) / Math.abs(Math.cos(a) || 1e-3), (H / 2 - m - 60) / Math.abs(Math.sin(a) || 1e-3)); x = cx + Math.cos(a) * k; y = cy + Math.sin(a) * k; }
        c.globalAlpha = .9; c.fillStyle = '#ffd060'; c.strokeStyle = '#000'; c.lineWidth = 3; c.translate(x, y); if (!on) { c.rotate(a); c.beginPath(); c.moveTo(16, 0); c.lineTo(-8, -10); c.lineTo(-3, 0); c.lineTo(-8, 10); c.closePath(); c.stroke(); c.fill(); c.rotate(-a); } else { c.beginPath(); c.moveTo(0, 0); c.lineTo(-9, -14); c.lineTo(9, -14); c.closePath(); c.stroke(); c.fill(); }
        c.font = `bold ${12 * this.ys}px BMSimge,Alegreya,Georgia`; c.textAlign = 'center'; c.strokeText(`${G.t} • ${d}m`, 0, on ? -20 : 26); c.fillText(`${G.t} • ${d}m`, 0, on ? -20 : 26); c.restore(); } } }
    // hasar sayıları
    for (let i = this.nums.length - 1; i >= 0; i--) {
      const n = this.nums[i]; n.t += dt; if (n.t > 1) { this.nums.splice(i, 1); continue; }
      const p = this.proj(n.x, n.z + n.t * 1.8, n.y); if (!p.ok) continue; const s = n.size * (n.crit && n.t < .15 ? 1.6 - n.t * 4 : 1);
      c.globalAlpha = n.t > .7 ? (1 - n.t) / .3 : 1; c.font = `bold ${s * this.ys}px BMSimge,Alegreya,Georgia`; c.lineWidth = 3; c.strokeStyle = '#000'; c.strokeText(n.v, p.x, p.y); c.fillStyle = n.c; c.fillText(n.v, p.x, p.y); c.globalAlpha = 1;
    }
  }
  drawMini() {
    const cv = $('#mini'), c = cv.getContext('2d'), S = cv.width, w = this.world; if (!w.mini) return;
    const scale = 3 / D.TILE, cx = this.pos.x * scale, cy = this.pos.y * scale, zoom = 1.6;
    c.save(); c.clearRect(0, 0, S, S); c.beginPath(); c.arc(S / 2, S / 2, S / 2, 0, 7); c.clip(); c.fillStyle = '#000'; c.fillRect(0, 0, S, S);
    c.translate(S / 2, S / 2); c.scale(zoom, zoom); c.translate(-cx, -cy); c.globalAlpha = .9; c.drawImage(w.mini, 0, 0); c.globalAlpha = 1;
    for (const o of Object.values(w.props || {})) { const p = o.p, col = { waypoint: '#4af', portal: '#4af', exitportal: '#f62', chest: p.open ? null : '#fc4', note: '#ffe0a0', campfire: '#f64' }[p.k] || (p.k.startsWith('npc_') ? '#fd8' : null); if (!col) continue; c.fillStyle = col; c.fillRect(p.x * scale - 2, p.y * scale - 2, 4, 4); }
    for (const e of this.ents.values()) { if (e.dying) continue; c.fillStyle = e.k === 'p' ? (e.id === this.myId ? '#fff' : this.party.some(q => q.id === e.id) ? '#4f8' : '#4cf') : e.info.elite === 3 ? '#f20' : e.info.elite ? '#fc2' : '#c33'; const r = e.k === 'p' ? 2.5 : e.info.elite === 3 ? 4 : 1.6; c.beginPath(); c.arc(e.x * scale, e.y * scale, r, 0, 7); c.fill(); }
    for (const o of this.drops.values()) { if (!o.mesh.userData.in && (o.d.w || o.d.f)) continue; const n = kademe(o.d); if (n < 3) continue; const x = o.d.x * scale, y = o.d.y * scale, r = 3.4 + Math.sin(performance.now() * .005) * .7; c.fillStyle = n === 5 ? '#ff5a28' : n === 4 ? '#3fdc7a' : '#ffa032'; c.strokeStyle = '#140a04'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); c.fill(); c.stroke(); } // V30: efsanevi ve üstü ganimet haritada baklava işareti
    if (this.ev) { c.strokeStyle = '#f33'; c.lineWidth = 1.5; c.beginPath(); c.arc(this.ev.x * scale, this.ev.y * scale, 4 + Math.sin(performance.now() * .006) * 1.5, 0, 7); c.stroke(); }
    c.restore();
    if (this.ev) { const dx = this.ev.x * scale - cx, dy = this.ev.y * scale - cy, d = Math.hypot(dx, dy) * zoom; if (d > S / 2 - 6) { const a = Math.atan2(dy, dx); c.fillStyle = '#f33'; c.beginPath(); c.arc(S / 2 + Math.cos(a) * (S / 2 - 7), S / 2 + Math.sin(a) * (S / 2 - 7), 4, 0, 7); c.fill(); } }
  }
}
window.game = new Game(); window.game.D = D; window.game.THREE = THREE; window.game.A = A;
window.KA = A; A.kaydet = kaydet; A.test = { damga, kareBas, MON_DEF, itemIconURL, gltfMonster, animateGltf, ensureUM, ensurePH, propClone, propFit, gltfPlayer, MIGFER, yuzKat, yuzTik, V3: THREE.Vector3, T: [THREE.Scene, THREE.PerspectiveCamera, THREE.HemisphereLight, THREE.DirectionalLight, THREE.MeshBasicMaterial, THREE.Color] };
