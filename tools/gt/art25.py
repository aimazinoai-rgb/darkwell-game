# Boyalı tablolar: sınıf portreleri (c_), yükleme ekranları (z_), hikâye sahneleri (s_), menü. LCM_Dreamshaper_v7 (MIT), yerelde. python art25.py <model> <çıktı> [ad=tohum ...]
import sys, os
PORT = ', dark fantasy character concept art, full armor, standing, facing viewer, dramatic side light, black smoky background, highly detailed digital painting, grim, muted colors'
LAND = ', dark fantasy matte painting, wide landscape, volumetric fog, moody light, highly detailed, grim, desaturated, epic scale'
IN = ', dark fantasy digital painting, eye level, cinematic, warm candle light, deep shadows, highly detailed, grim'
A = {
 'c_barb': 'massive bearded barbarian warrior with horned helmet, fur cloak, greataxe' + PORT,
 'c_sorc': 'old robed sorcerer with long beard, glowing blue staff, fire in the other hand' + PORT,
 'c_hunter': 'hooded demon hunter, leather coat, crossbow in hands, red scarf' + PORT,
 'c_plague': 'plague knight in rusted heavy plate armor, plague doctor mask, spiked flail, green fumes' + PORT,
 'c_necro': 'pale necromancer in black robes with bone scythe, skull pauldrons, green ghost light' + PORT,
 'c_crusader': 'crusader knight in heavy steel plate, great helm, tower shield and flail, golden light' + PORT,
 'c_monk': 'bald warrior monk in heavy robes with prayer beads, glowing fists, tattoos' + PORT,
 'c_bloodknight': 'vampire knight in dark red gothic plate armor, crimson cloak, blood spear' + PORT,
 'c_tempest': 'sea warrior with two curved swords, storm wind and water swirling, blue armor' + PORT,
 'c_druid': 'wild druid with deer antlers headdress, fur and bark armor, wooden staff, wolves behind' + PORT,
 'c_alch': 'old alchemist with goggles, leather apron, belt full of potion bottles, green flask glowing' + PORT,
 'menu': 'burning medieval caravan wagons at night on a plain of ash, lonely warrior silhouette, black ruined castle on the horizon' + LAND,
 'z_town': 'medieval refugee camp with wagons around a bonfire at night, wooden palisade, snow of ash' + LAND,
 'z_wilds': 'field of grey ash with burned dead trees and a broken wooden windmill, wooden fence, crows, no castle' + IN,
 'z_d1': 'rotten stone wine cellar with huge barrels, hanging meat hooks, dim torch light' + LAND,
 'z_d2': 'narrow underground tunnel, walls built from thousands of human skulls and bones, candles on the floor' + IN,
 'z_d3': 'gate of hell in a red mountain, rivers of lava, giant demon statues' + LAND,
 'z_d4': 'frozen ice cave with a throne hall buried in ice, blue light, icicles' + LAND,
 'z_d5': 'rotting swamp with giant mushrooms, green fog, twisted roots, sunken ruins' + LAND,
 'z_d6': 'dragon lair cavern with giant dragon bones, burning gold and embers' + LAND,
 'z_d7': 'stone throne covered with ash in a dark hall, a burning iron crown floating above it, embers' + IN,
 'z_rift': 'shattered world with floating rocks and broken towers, red violet sky rift' + LAND,
 'z_cave': 'hidden cave with glowing crystals and an old treasure chest' + LAND,
 'z_raid': 'looking down into a deep round stone well filled with red blood, rusty chains, spiral stone stairs' + IN,
 'z_arena': 'ancient blood stained gladiator arena at night, torches, iron gates' + LAND,
 'z_bc': 'gothic castle with a bridge over a red moat under a blood moon' + LAND,
 's_Kervanı Koru': 'old scarred captain talking to a hooded stranger by a campfire, wagons behind' + LAND,
 's_Kasabın Sonu': 'bloody meat cleaver stuck in a wooden butcher table, meat hooks hanging, a loaf of bread, close view' + IN,
 's_Kahramanın İzi': 'broken armor and swords of dead soldiers on an ash plain, torn banner' + LAND,
 's_Mantar Kral': 'small grave with dried herbs beside a hut in a swamp, glowing mushrooms, fog' + IN,
 's_Kemik Kraliçe': 'mother with two children before a closed great wooden gate at night, seen from behind' + LAND,
 's_Şeytan Meydanı': 'torn army banner in a mountain pass, demon army silhouettes, fire' + LAND,
 's_Buz Kralı': 'frozen feast hall with frozen guests sitting at a long table, ice' + LAND,
 's_Kırık Diyar': 'ancient stone portal guardian in the void, glowing runes, broken road' + LAND,
 's_Dehşet Lordu': 'old captain kneeling before a planted sword in battlefield ash' + LAND,
 's_Usta Demirci': 'blacksmith forge at night, glowing sword on the anvil, sparks' + LAND,
 's_Kül Ejderi': 'huge dead dragon lying over a burned village, sad, ash falling' + LAND,
 's_Kül Kralı': 'empty throne of ash with a crown lying on it, a lone warrior before it' + LAND,
 's_Efsanelerin Efsanesi': 'storyteller bard with children around a campfire under stars, wagons' + LAND,
}
if __name__ == '__main__':
    import openvino_genai as g
    from PIL import Image
    model, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); J = [a.rsplit('=', 1) for a in sys.argv[3:]] or [(k, 7) for k in A]
    p = g.Text2ImagePipeline(model, 'CPU')
    for k, seed in J:
        f = f'{out}/{k}.jpg'
        if os.path.exists(f): continue
        w, h = (512, 704) if k[:2] == 'c_' else (896, 512)
        Image.fromarray(p.generate(A[k], width=w, height=h, num_inference_steps=6, guidance_scale=8.0, rng_seed=int(seed)).data[0]).save(f, quality=94)
