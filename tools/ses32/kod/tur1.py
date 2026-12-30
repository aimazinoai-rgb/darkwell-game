import json,sys
S=sys.argv[1]
M={'baba':"Basma o kabarcıklara evlat; her biri birinin son nefesidir.",
'gorvan':"Kazan kaynıyor. Bu gece kimse aç yatmayacak.",
'elif':"Dokuz kışı burada geçirdim. Kasabı tanırım. Aşağıda görüşürüz."}
T={'baba':[
"An elderly man in his seventies, warm low raspy voice, weary village storyteller by a dying campfire, slow unhurried pace, long natural pauses, intimate close microphone",
"Old Turkish grandfather, deep gentle weathered voice, soft breathy tiredness, speaking slowly and kindly as if telling a sad tale at night, natural breaths",
"Aged male narrator, grave and tender, slightly hoarse and gravelly, calm and patient, realistic conversational delivery, not theatrical"],
'gorvan':[
"A huge heavyset butcher, very deep bass chesty voice, thick and guttural, slow hungry menace, speaking low with a cruel smile, clear words",
"Giant brutish man in his forties, extremely low rough growling voice, heavy breathing, gluttonous and threatening, realistic film villain, clearly articulated",
"Massive middle-aged man, dark booming baritone with gravel, wet throaty rasp, savoring every word like food, dangerous and calm"],
'elif':[
"A fourteen-year-old girl, natural light clear voice, brave but shaken, realistic everyday speech, quiet, not cartoonish",
"Teenage girl, young slightly husky voice, tired yet stubborn and alive, honest natural acting, film drama",
"A thirteen-year-old village girl, soft bright voice, a little breathless, sincere and direct, natural conversational tone"]}
json.dump([dict(f=f'1_{k}_{i+1}_{s}',v=k,text=M[k],tarif=t,tohum=s) for s in (11,23,42) for k in T for i,t in enumerate(T[k])],open(S+'/tur1.json','w'),ensure_ascii=False,indent=1)
