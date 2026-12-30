import json,sys
S=sys.argv[1]
G="Acele etme. Et bekledikçe yumuşar. Kazan kaynıyor... Bu gece kimse aç yatmayacak."
L="Dokuz kışı burada geçirdim. Kasabı tanırım. Aşağıda görüşürüz."
T={'gorvan':[
"Old giant ogre-like man, extremely deep sub-bass male voice, very low pitch, hoarse gravelly throat, speaks very slowly with long pauses, quiet hungry menace",
"Middle-aged obese man, deep bass male voice, low pitch, raspy and thick, slow heavy speech, sinister, breathing between sentences",
"低沉沙哑的中年壮汉，超低音，喉音粗重，语速很慢，贪婪而危险，句间有沉重呼吸",
"Male, deep bass, rough and gravelly, slow pace, dark fantasy villain, realistic film acting, menacing whisper-growl"],
'elif':[
"Teenage girl, fifteen, natural mid-high clear voice, tired but determined, moderate slow pace, realistic film acting",
"Young girl about thirteen, natural soft voice, slightly breathy, cautious and sincere, speaks calmly with pauses",
"十四岁的少女，声音自然清澈，略带疲惫但倔强，语速适中，真实电影对白"]}
json.dump([dict(f=f'2_{k}_{i+1}_{s}',v=k,text=G if k=='gorvan' else L,tarif=t,tohum=s,cfg=2.4,adim=14) for s in (7,31,58,77) for k in T for i,t in enumerate(T[k])],open(S+'/tur2.json','w'),ensure_ascii=False,indent=1)
