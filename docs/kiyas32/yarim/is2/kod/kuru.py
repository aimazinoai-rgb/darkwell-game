
import shutil,os
R='/tmp/claude-0/s/287340615725/scratchpad/is2/kuru/'; K='/tmp/claude-0/s/287340615725/scratchpad/is2/kod/'
def ed(f,L):
    s=open(R+f).read()
    for a,b in L: assert s.count(a)==1,(f,s.count(a),a[:100]); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('client/main.js',[
("import { Sound, AMB_THEME } from './audio.js';","import { Sound } from './audio.js'; import { yerAd, yuzey, gerek, IRI, malzeme, vurusAd } from './yer33.js';"),
("this.sound.ambKey = z.hall ? 'amb_hall' : /^d1:\\d+:[01]/.test(z.key) ? 'amb_cellar' + (+z.key.split(':')[2] + 1) : z.type === 'dungeon' ? AMB_THEME[z.theme] : null; this.sound.startMusic(z.music); this.sound.setReverb(z.type === 'dungeon' ? .18 : z.type === 'town' ? .05 : .08);","this.sound.yer(yerAd(z, this.world.bol ? this.world.bol[Math.floor(z.y / 2) * this.world.w + Math.floor(z.x / 2)] : 0), z.music, gerek(z)); /* İş 2: yatak, tekiller, yankı ve müzik mekânın kendisinindir */"),
("this.sound.startMusic(bm ? 'boss' : this.zone.music);","this.sound.startMusic(bm ? 'boss' : this.zone.music, 0, b?.info.type);"),
("S.play({ bone: 'hitbone', metal: 'metal' }[this.sesTur(E)] || 'hit', E.x, E.y, .5);","S.play(vurusAd(this.sesTur(E), .3), E.x, E.y, .5);"),
("S.play(sk ? 'hitbone' : 'hit', E.x, E.y, .3);","S.play(vurusAd(this.sesTur(E), .3), E.x, E.y, .3);"),
("S.play('i_' + se, E.x, E.y, f.o === this.myId ? .7 : .35);","S.play('i_' + se, E.x, E.y, f.o === this.myId ? .5 : .28); /* büyünün tınısı vurulan malzemeyi örtmesin */"),
("  /** vurulan yüzeyin sesi: zırhlılar çelik, iskelet kemik, kalanı et */\n  sesTur(E) { return /^(warlord|muhur|sancak|c_melek|c_kurt|orc|azgarath|frostking|ashking|minotaur|heykel)$/.test(E.info.type) ? 'metal' : this.matKind(E); }","  /** vurulan yüzeyin sesi: düşmanın malzemesi (yer33.js MALZEME tablosu) */\n  sesTur(E) { return malzeme(E.info.type); }\n  /** ayak basışı: yüzey karodan, ağırlık gövdeden. Ayak kilidinden (hareket29) ya da iskeleti uymayanlarda alınan yoldan gelir */\n  adimSes(e) {\n    const S = this.sound, x = e.id === this.myId ? this.pos.x : e.x, y = e.id === this.myId ? this.pos.y : e.y, b = (e.info.def?.size || 1) * (e.info.elite === 3 ? 1.15 : 1); if (e.k === 'm' && b < 1.25) return; if (Math.hypot(x - this.pos.x, y - this.pos.y) > 26) return;\n    const z = yuzey(this.world, x, y); if (e.k === 'm') { S.adim(IRI[z], x, y, 'iri', Math.min(1, .3 + .3 * b)); if (e.info.type === 'butcher') S.play('gv_step', x, y, .6); } else S.adim(z, x, y, e.id === this.myId ? 'ben' : 'dost', 1, this.world.ztype === 'wilds' ? this.world.rain : 0);\n  }"),
("this.face = Math.atan2(vy, vx); this.sound.step(this.pos.x, this.pos.y);","this.face = Math.atan2(vy, vx);"),
("if (e.wk > 2) { e.wk = 0; this.sound.play('gv_step', x, y, .7); this.fx.dust","if (e.wk > 2) { e.wk = 0; this.fx.dust"),
])
s=open(R+'client/main.js').read(); a="if (e.mesh.userData.gltf) animateGltf(e.mesh, e.s, dt, e.id === this.myId ? (this.me?.ms || 5) : e.k === 'm' ? (e.info.def?.speed || 3) * 1.3 : 5.5);"; assert s.count(a)==1
s=s.replace(a,a+" if (e.s.bas) { e.s.bas = 0; e.s.basT = performance.now(); if (!e.dying) this.adimSes(e); }"); open(R+'client/main.js','w').write(s)
ed('client/hareket29.js',[("const basik = yk < L.y0 + (kos ? .045 : .09) * sc;","const basik = yk < L.y0 + (kos ? .045 : .09) * sc; if (serbest) L.yer = 0; else if (basik) { if (!L.yer && s.mv > .3) s.bas = 1; L.yer = 1; } else if (yk > L.y0 + .1 * sc) L.yer = 0; /* s.bas: taban yere değdi (adım sesi) */")])
ed('client/world.js',[("const ftk = pick(PBR_FLOOR[tkey]), lvP","const ftk = this.zemAd = pick(PBR_FLOOR[tkey]), lvP"),("o = (y * W + x) * 6; bol[y * W + x] = r; }","o = (y * W + x) * 6; bol[y * W + x] = r; } this.bol = bol; /* adım ve ortam sesi aynı sınırdan */")])
ed('server/ugultu30.js',[("k: u.k, sus: 3 }","k: u.k, sus: 7 }"),("istemci 3 sn susar","istemci 7 sn susar")])
s=open(R+'client/ortam30.js').read(); i=s.index("const UZ = {"); j=s.index("const YAZI = "); s=s[:i]+s[j:]
def d(a,b):
    global s
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)
d("const L = z.type === 'town' ? null : UZ[z.type === 'wilds' ? 'wilds' : z.theme ?? W.theme] || UZ[0]; u.s = (5 + Math.random() * 11) * (1 - .45 * u.g);","const Y = YER[S.yerK], L = Y?.tek; u.s = Y ? (Y.ara[0] + Math.random() * (Y.ara[1] - Y.ara[0])) * (1 - .45 * u.g) : 3;")
i=s.index("  // iri canavarın adımı"); j=s.index("\n",i); j=s.index("\n",j+1)
s=s[:i]+"""  // ovada yöre değişince (2 sn kalınca) ses dünyası da değişir
  if (z.type === 'wilds' && W.bol && (u.yt = (u.yt || 0) - dt) <= 0) { u.yt = 1; const k = yerAd(z, W.bol[Math.floor(g.pos.y / TILE) * W.w + Math.floor(g.pos.x / TILE)]); if (k === u.yk && k !== S.yerK) S.yer(k); u.yk = k; }
  // ayak kilidi olmayan gövdeler (dört ayaklı, uzaktaki, biçim değiştirmiş): adım alınan yoldan
  const simdi = performance.now(); for (const E of g.ents.values()) { if (E.dying || E.k !== 'm' && E.k !== 'p') continue; const b = (E.info?.def?.size || 1) * (E.info?.elite === 3 ? 1.15 : 1); if (E.k === 'm' && b < 1.25) continue; const X = E.id === g.myId ? g.pos.x : E.x, Z = E.id === g.myId ? g.pos.y : E.y, y = Math.hypot(X - (E._ax ?? X), Z - (E._ay ?? Z)); E._ax = X; E._ay = Z; if (y > 2 || y < .002) continue; E._yol = (E._yol || 0) + y; if (E._yol < 1.15 * b) continue; E._yol = 0; const d = Math.hypot(X - g.pos.x, Z - g.pos.y); if (E.k === 'm' && E.info.type !== 'butcher' && d < 9 && b > 1.8) g.fx.shake = Math.max(g.fx.shake, .035 * b * (1 - d / 9)); if (simdi - (E.s.basT || 0) > 700) g.adimSes(E); }"""+s[j:]
s=s.replace("// Ortam: bölgenin kendi uzak sesleri düzensiz aralıklarla; iri canavarın ayak sesi kendinden önce gelir.","// Ortam: mekânın kendi uzak sesleri düzensiz aralıklarla (tablo yer33.js YER); iri canavarın ayak sesi kendinden önce gelir.\nimport { TILE } from '../shared/data.js';\nimport { YER, yerAd } from './yer33.js';")
open(R+'client/ortam30.js','w').write(s)
shutil.copy(K+'audio.js',R+'client/audio.js'); shutil.copy(K+'yer33.js',R+'client/yer33.js')
os.makedirs(R+'tools/ses',exist_ok=True)
for f in ('ses_kayit.cjs','ses_olc.py'): shutil.copy(K+'../arac/'+f,R+'tools/ses/'+f)
shutil.copy(K+'yer33.test.mjs',R+'test/yer33.test.mjs')
for f in ('ses33_al.py','ses33.py'): shutil.copy(K+f,R+'tools/gt/'+f)
