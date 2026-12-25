# 11 sınıfın yüzü: [hedef, güç] ('*' = iki yan). Masal dünyamızdan tipler; kimse gerçek bir kişiye benzetilmez.
Y='macrodetails/'
def yas(g,w): c={'m':'male','f':'female'}[g]; return [(Y+f'caucasian-{c}-old',w),(Y+f'caucasian-{c}-young',-w)]
def kilo(g,w): c={'m':'male','f':'female'}[g]; a='maxweight' if w>0 else 'minweight'; return [(Y+f'universal-{c}-young-averagemuscle-{a}',abs(w)),(Y+f'universal-{c}-young-averagemuscle-averageweight',-abs(w))]
KIM={
 'sorc':{'m':yas('m',.75)+kilo('m',-.45)+[('head/head-rectangular',.3),('head/head-oval',.3),('head/head-scale-horiz-decr',.35),('cheek/*-cheek-bones-incr',.8),('cheek/*-cheek-volume-decr',.7),('nose/nose-hump-incr',.75),('nose/nose-scale-vert-incr',.45),('nose/nose-point-down',.55),('nose/nose-scale-horiz-decr',.3),('eyebrows/eyebrows-angle-down',.75),('eyebrows/eyebrows-trans-down',.25),('eyes/*-eye-corner1-up',.2),('eyebrows/eyebrows-trans-forward',.35),('eyes/*-eye-push1-in',.45),('eyes/*-eye-bag-incr',.5),('mouth/mouth-scale-horiz-decr',.2),('mouth/mouth-upperlip-volume-decr',.5),('mouth/mouth-angles-down',.35),('chin/chin-triangle',.45),('chin/chin-height-incr',.35),('forehead/forehead-scale-vert-incr',.35),('forehead/forehead-temple-decr',.4),('ears/*-ear-scale-incr',.35)],
   'f':yas('f',.35)+kilo('f',-.3)+[('head/head-diamond',.5),('cheek/*-cheek-bones-incr',.8),('cheek/*-cheek-volume-decr',.6),('nose/nose-hump-incr',.35),('nose/nose-scale-horiz-decr',.4),('nose/nose-point-down',.2),('eyebrows/eyebrows-angle-down',.5),('eyes/*-eye-corner1-up',.45),('eyes/*-eye-scale-incr',.2),('mouth/mouth-scale-horiz-decr',.12),('mouth/mouth-angles-down',.15),('chin/chin-triangle',.6),('chin/chin-prominent-incr',.25)]},
 'barb':{'m':yas('m',.32)+[('head/head-square',.25),('head/head-scale-horiz-incr',.25),('head/head-round',.25),('chin/chin-width-incr',.75),('chin/chin-bones-incr',.7),('chin/chin-prominent-incr',.35),('chin/chin-cleft-incr',.5),('forehead/forehead-nubian-decr',.3),('eyebrows/eyebrows-trans-forward',.85),('eyebrows/eyebrows-trans-down',.5),('eyebrows/eyebrows-angle-down',.6),('nose/nose-scale-horiz-incr',.55),('nose/nose-flaring-incr',.4),('nose/nose-hump-incr',.45),('asym/asym-nose-1-l',.6),('eyes/*-eye-push1-in',.35),('eyes/*-eye-height2-decr',.3),('cheek/*-cheek-bones-incr',.45),('mouth/mouth-scale-horiz-incr',.3),('mouth/mouth-upperlip-volume-decr',.25),('neck/neck-scale-horiz-incr',.3)],
   'f':yas('f',.18)+[('head/head-square',.15),('chin/chin-width-incr',.4),('chin/chin-bones-incr',.4),('chin/chin-prominent-incr',.2),('eyebrows/eyebrows-trans-forward',.35),('eyebrows/eyebrows-trans-down',.25),('eyebrows/eyebrows-angle-down',.4),('nose/nose-scale-horiz-incr',.3),('nose/nose-hump-incr',.3),('cheek/*-cheek-bones-incr',.6),('cheek/*-cheek-volume-decr',.25),('mouth/mouth-scale-horiz-incr',.25),('eyes/*-eye-corner1-up',.2)]},
}
# mimikler: ad → ifade hedefleri. Göz kapağı ve çene ayrı kanal (kırpma ve konuşma öteki mimiklerin üstüne biner)
IFADE={
 'kapakL':[('eye-left-closure',1)],'kapakR':[('eye-right-closure',1)],
 'cene':[('mouth-open',.75)],
 'catma':[('eyebrows-left-down',1),('eyebrows-right-down',1),('nose-compression',.35)],
 'kaldir':[('eyebrows-left-up',1),('eyebrows-right-up',1),('eye-left-opened-up',.5),('eye-right-opened-up',.5)],
 'dis':[('mouth-retraction',.45),('mouth-depression-retraction',.75),('mouth-parling',.9),('mouth-part-later',.45),('nose-left-elevation',1),('nose-right-elevation',1),('nose-compression',.6),('eye-left-slit',.35),('eye-right-slit',.35),('neck-platysma',.8)],
 'bagir':[('mouth-open',1),('mouth-upward-retraction',.6),('mouth-depression-retraction',.5),('nose-left-dilatation',.8),('nose-right-dilatation',.8),('neck-platysma',.8)],
 'aci':[('eyebrows-left-inner-up',.9),('eyebrows-right-inner-up',.9),('eye-left-slit',.7),('eye-right-slit',.7),('mouth-retraction',.7),('mouth-depression',.5),('mouth-parling',.5)],
 'gulum':[('mouth-corner-puller',.8),('eye-left-slit',.3),('eye-right-slit',.3)],
 'korku':[('eyebrows-left-inner-up',1),('eyebrows-right-inner-up',1),('eye-left-opened-up',1),('eye-right-opened-up',1),('mouth-part-later',.7),('mouth-open',.2)],
 'yorgun':[('eye-left-closure',.45),('eye-right-closure',.45),('eyebrows-left-inner-up',.6),('eyebrows-right-inner-up',.6),('mouth-part-later',.7),('mouth-open',.18),('mouth-depression',.65)],
}
import numpy as np
def rune(x,y,z,ax,k): # Büyücü: şakaktan elmacığa inen solgun mürekkep rünleri (tek yan, kendi işaretimiz)
    t=(1.690-y)/.062; xo=.043+.008*np.sin(t*3.2); u=(x-xo)/.0052; v=np.mod(t*5,1); s=np.floor(t*5); d=np.minimum.reduce([np.abs(u),np.abs(v-.5-.42*np.abs(u)*np.where(s%2>0,1,-1))*1.4+np.where(np.abs(u)>1,9,0),np.abs(np.hypot(u,(v-.5)*2)-.62)*np.where(s%3==1,1,9)]); return (1-k['ss'](.10,.24,d))*k['ss'](0,.02,t)*(1-k['ss'](.98,1,t))*(z>.02)*(.55+.35*k['n2']),(30,34,66)
def savas(x,y,z,ax,k): # Barbar: gözlerin üstünden geçen elle sürülmüş is bandı + çeneye inen iki parmak izi
    n=k['n1']-.5; b=k['ss'](1.6245+.006*n,1.6275+.006*n,y)*(1-k['ss'](1.6465+.008*n,1.650+.008*n,y))*(z>.01)*(1-k['ss'](.050,.064,ax+.006*n)); p=np.maximum(np.exp(-((x-.030)/.0032)**4),np.exp(-((x-.0395)/.0030)**4))*k['ss'](1.580+.01*n,1.590,y)*(1-k['ss'](1.626,1.629,y)); f=.40+.60*k['ss'](.36,.60,k['n2'])*k['ss'](.25,.6,k['n3']); return np.maximum(b*.86,p*.8*(z>.02))*f,(34,26,24)
DOKU={
 'sorc':{'m':dict(yas=.95,sakal=.35,kil=(150,146,142),kas=dict(sik=1.1,kal=.0046,boy=.0092,kalk=.0085,dus=.006),kizil=.45,sacK=.8,boya=rune,dis=(188,170,134),goz=(112,134,168)),
   'f':dict(yas=.35,kil=(44,30,34),kas=dict(sik=1,kal=.0027,boy=.0058,kalk=.0070,dus=.010,y=-.0015),dudak=(.86,.62,.66),kizil=.6,sacK=.95,far=(.55,.42,.58),farG=.75,boya=rune,goz=(118,112,160))},
 'barb':{'m':dict(yas=.55,sakal=1,kil=(66,36,22),kas=dict(sik=1.35,kal=.0056,boy=.0080,kalk=.0045,dus=.008),kizil=.95,boya=savas,yara=[([(.012,1.678),(.0195,1.655),(.026,1.628),(.036,1.600)],.0011,.0007),([(-.008,1.600),(-.013,1.575)],.0008,.0005)],goz=(130,116,82)),
   'f':dict(yas=.22,kil=(110,56,28),kas=dict(sik=1.1,kal=.0034,boy=.0064,kalk=.005,dus=.010,y=-.002),kizil=.9,cil=.8,dudak=(.98,.62,.58),boya=savas,yara=[([(-.034,1.652),(-.040,1.628),(-.043,1.603)],.0009,.0006)],goz=(104,122,92))},
}
