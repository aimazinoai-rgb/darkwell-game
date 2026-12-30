import pickle,re,sys,json
M='/tmp/claude-0/s/287340615725/scratchpad/is2/meta/'
I=pickle.load(open(M+'I.pkl','rb'))
F={'Walk_and_footsteps','Run'}
BF=r'heel|squeak|carpet|child|kid|scream|dog|horse|cow|chicken|bird|music|loop|synth|breath|zip|traffic|car |keys|voice|talk|people|crowd|toy|game|robot|metal|ladder|elevator|squirrel|flip|slipper|barefoot|bare.?feet|socks|lino|corrida|jogger|thunder|door|glitch|mask'
BA=r'synth|cartoon|8.?bit|beep|music|melod|chord|snare|kick|drum|bass|laser|sci.?fi|robot|toy|comic|funny|guitar|piano|retro|phone|\bcar\b|cars|traffic|toilet|baby|laugh|electronic|processed|radio|train|engine|motor|plane|speech|talk|voice|people|kids|child|city|urban|street|tv\b|computer|fan\b|air.?condition|fridge|kitchen|shower|sink|faucet|tap\b|bath|game|glitch|loop.?beat|modem|ship|boat|bus\b|metro|market|school|remix|effect|fx\b|noise.?gen'
# ad: (etiketler, başlık, yasak, en çok)
R={
'ad_tas':(F,r'tile|concret|beton|stone|pav(ing|ement)|asphalt|marble|cement|cobble|basement|corridor|castle|church|cave',BF+r'|snow|gravel|grass|wood|leaves|stony|beach',45),
'ad_su':(F,r'puddle|water|splash|shallow|creek|agua|river|\bwet\b|wade|wading',BF+r'|grass|snow',40),
'ad_ahsap':(F,r'wood|mader|parquet|plank|\bdeck|wharf|bois|holz|cabin',BF+r'|woods|snow',45),
'ad_toprak':(F,r'dirt|soil|earth|ground|grass|\bpath|trail|sand|field',BF+r'|snow|wood|gravel|wet|play',45),
'ad_kar':(F,r'snow|nieve|neve|neige|schnee|\bice\b|icy|sneeuw',BF,45),
'ad_camur':(F|{'Splash_and_splatter','Squeak','Crushing','Gurgling','Liquid'},r'\bmud|swamp|marsh|barro|squelch|\bbog\b|slush|squish|sludge',BF.replace('squeak','x')+'|synth',45),
'ad_cakil':(F,r'gravel|pebble|stony|rubble|grava|shingle|debris|rock',BF+r'|snow',45),
'ad_dal':(F|{'Crushing','Crack','Wood'},r'leaves|leaf|hojas|twig|stick|branch|brush|forest',BF,40),
'kemik':(None,r'\bbones?\b|celery|bone.?(break|crack|crunch|snap)|neck.?(break|snap|crack)|skull|vertebra|nut ?shell|walnut',BA,60),
'tas':(None,r'rock|stone|rubble|debris|boulder|brick|concrete|pebble|slate|marble',BA+r'|walk|step|foot|run|rock.?(band|n)|beach|metal|grind',110),
'ahsap':(None,r'wood|crate|barrel|plank|timber|\blog\b|axe',BA+r'|walk|step|foot|run|woods|wind|door|bird|block|squeak|creak|saw|flute|chime|stick|claves|pecker|instrument',110),
'zirh':(None,r'sword|blade|armou?r|shield|clang|clank|anvil|steel|chain ?mail|\biron\b|metal.?(hit|impact|clash|bang|plate)',BA+r'|door|walk|step|gate|bell|scrape|sharp|draw|sheath|unsheath',110),
'et':(None,r'flesh|gore|splat|stab|meat|butcher|squelch|wet.?(hit|impact|smack|slap)|watermelon|cabbage|melon|punch',BA+r'|walk|step|foot|eat|chew|fry|cook',90),
'govde':(None,r'body.?(fall|hit|impact|slam)|thud|thump|heavy.?(impact|hit|drop)|(impact|hit).?heavy|sandbag|punching|drop.*(bag|sack)',BA+r'|step|foot|heart|door',90),
'buz':(None,r'\bice\b|icicle|frozen|glaci|glass.*(break|smash|shatter)|(break|smash|shatter).*(glass|ice)|icy',BA+r'|cream|cube|drink|walk|step|foot|skat|water|whisky|pour|drop',80),
'kabuk':(None,r'crab|shell|crunch|carapace|egg.?shell|peanut|crack|nut\b|cracker|walnut|lobster|snail|crispy',BA+r'|walk|step|foot|eat|chew|whip|thunder|fire|gun|bacon|snack|chips|apple|back|neck|shotgun|ice',70),
'kumas':(None,r'cloth|cape|fabric|\bflag|cloak|sail|canvas|tent|tarp|curtain',BA+r'|zip|walk|step',60),
'zincir':(None,r'\bchains?\b|shackle|chain ?mail',BA+r'|saw|walk|door|bike|bicyc|dog|pull',60),
'gicirti':({'Squeak','Wood','Door','Crackle','Screech'},r'creak|groan|crick|squeak.*(wood|gate|old|door)|wood.*(squeak|stress|bend|strain)|old.*(gate|hinge|door)|rope|mast|mill|windmill',BA+r'|shoe|chair|bed\b|mouse|rubber|balloon|duck|swing',80),
'damla':({'Drip','Raindrop','Water','Trickle_and_dribble'},r'drip|drop|cave|dungeon|leak|well\b|seep|grotto|cistern|tunnel',BA+r'|rain|roof|egg|coin|bomb|plastic|coffee|gutter|window|umbrella',80),
'dere':({'Stream','Trickle_and_dribble','Water','Gurgling'},r'stream|creek|brook|river|spring|trickl|underground|rivulet|gurgl',BA+r'|rain|bird|bridge|fountain|pour|bottle|stomach|bong|drain',50),
'ruzgar':({'Wind'},r'wind|gust|breeze|storm|draft|howl|bora|mistral|vent|viento|blizzard',BA+r'|chime|rain|thunder|window|mic|bird|sail|flute|wave|sea|ocean|beach|leaves|tree|instrument|up\b|tunnel',90),
'agac':({'Wind'}|{'Rustling_leaves'},r'tree|leaves|forest|pine|reed|bush|branch|bamboo|corn|grass',BA+r'|bird|rain|thunder|walk|step',40),
'ates':({'Fire','Crackle'},r'fire|flame|burn|camp|hearth|ember|torch|crackl|bonfire|wood|stove|fuego|feu',BA+r'|work|ignit|match|light|crack.?er|gun|alarm|truck|cigar|vinyl|leaves|cook|fry|sparkler|candy|gas|arrow',70),
'kaynar':({'Boiling','Gurgling','Liquid','Water'},r'boil|bubbl|lava|gurgl|simmer|stew|cauldron|mud|geyser|magma',BA+r'|bong|bottle|straw|mouth|drink|gum|kettle|stomach|wash|coffee|aquarium|blow|throat|gargl',70),
'cekirge':({'Cricket','Insect'},r'cricket|cicada|insect|night|grasshopper|katydid|grillo|summer|locust',BA+r'|bird|dog|frog|bat\b|rain|loop',50),
'kurbaga':({'Frog'},r'.',BA+r'|toy|synth|guiro|horny',60),
'karga':({'Crow'},r'crow|raven|rook|jackdaw|corvid|magpie|jay|cuervo',BA+r'|cock',70),
'baykus':(None,r'\bowls?\b|night ?jar|nightbird|buho',BA,40),
'kurt':(None,r'wolf|wolves|coyote|howl',BA+r'|wind|human|me\b|dog|monkey|fan',40),
'sinek':(None,r'\bfly\b|flies|mosquito|wasp|hornet|\bbees?\b|bumble|buzz.*(insect|fly|bee)|swarm',BA+r'|flying|fly.?by|electric|buzzer|over',50),
'can':({'Church_bell','Bell','Gong'},r'church.?bell|bell.?toll|toll|temple|big.?bell|cathedral|monast|gong|campana',BA+r'|bike|door|small|hand|sheep|ring',50),
'at':(None,r'horse|donkey|ox\b|cattle|goat|mule',BA+r'|gallop|race|carriage|cartoon',30),
'cekic':({'Hammer','Tools','Chink_and_clink'},r'anvil|blacksmith|forge|hammer|smith',BA+r'|jack|drill|nail',40),
'fare':(None,r'\brats?\b|mouse squeak|mice|\bbats?\b|rodent',BA+r'|click|baseball|cricket bat|wing.?bat|swing',30),
'gurle':({'Thunder','Thunderstorm','Boom','Explosion'},r'thunder|rumble|earthquake|avalanche|landslide|volcan|distant',BA+r'|rain|gun|firework|cannon',60),
'fisilti':({'Whispering','Breathing','Sigh'},r'whisper|breath|ghost|sigh|exhale|haunt',BA+r'|dog|cat|snor|sleep|run|yoga|secret',50),
'su_vur':({'Splash_and_splatter','Water','Liquid'},r'splash|plop|slosh|drop.?in.?water|wade|puddle',BA+r'|dive|pool|swim|bucket|fountain|wave|glass|cup',60),
'kukre':({'Growling','Roar','Animal','Wild_animals'},r'growl|roar|snarl|bear|lion|tiger|beast|monster|grunt|hog|boar|jaguar|camel|walrus|seal',BA+r'|cat\b|kitten|stomach',60),
'davul':(None,r'taiko|frame.?drum|war.?drum|floor.?tom|timpani|big.?drum|daf\b|bodhran|surdo|low.?tom|davul|tombak|dohol',r'synth|808|909|loop|beat|electronic|kit|rim|roll|snare|short.?loop',60),
'biçak':(None,r'cleaver|chop|butcher|knife|machete|\baxe\b|meat',BA+r'|helicopter|block|chopstick|chopin|sharpen|drawer|scrap|cutlery|egg|onion|carrot',40),
'tencere':({'Dishes_and_pots_and_pans','Rattle','Chink_and_clink'},r'\bpot\b|\bpan\b|cauldron|iron|cast|kettle|pots|pans|lid|metal',BA+r'|coin|glass',40),
}
C={}
for n,(lb,rx,bn,mx) in R.items():
    r=re.compile(rx,re.I);b=re.compile(bn,re.I);L=[]
    for k,v in I.items():
        if not('/by/' in v['l'] or '/zero/' in v['l']): continue
        if lb and not set(v['lab'])&lb: continue
        if n not in('fisilti','kukre','davul','can') and set(v['lab'])&{'Music','Musical_instrument','Speech','Human_voice','Vehicle','Laughter'}: continue
        t=v['t'].replace('_',' ')
        if r.search(t) and not b.search(t): L.append(k)
    C[n]=L
if __name__=='__main__':
    a=sys.argv[1:]
    if not a: print({k:len(v) for k,v in C.items()})
    for n in a: print('##',n,len(C[n]),' | '.join(k+' '+I[k]['t'][:44] for k in C[n]))
