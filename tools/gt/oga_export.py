# v23 OpenGameArt gerçekçi canavarları → glb (animasyon adları oyuna göre). Kullanım: python3 -I tools/gt/oga_export.py <kaynak_klasör> <çıktı_klasör>
# Kaynaklar (lisanslar public/assets/mon/CREDITS_OGA.md): forest-monster (CC0), cethiels-dragon-3d (CC0), male-city-zombie (CC0), thin-zombie (CC-BY 3.0)
import bpy, sys, os
SRC, OUT = sys.argv[-2], sys.argv[-1]
os.makedirs(OUT, exist_ok=True)

def clean_and_export(name, ren, keep=None):
    arms = [o for o in bpy.data.objects if o.type == 'ARMATURE']
    if keep: [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects) if o.type not in ('ARMATURE', 'MESH') or (o.type == 'ARMATURE' and o is not keep)]
    else: [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects) if o.type not in ('ARMATURE', 'MESH')]
    arm = keep or [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
    for a in list(bpy.data.actions):
        if a.name in ren: a.name = ren[a.name]
        else: bpy.data.actions.remove(a)
    arm.animation_data_create(); arm.animation_data.action = None
    for a in bpy.data.actions:  # her eylem ayrı NLA izi → glTF her birini ayrı klip olarak yazar
        t = arm.animation_data.nla_tracks.new(); t.name = a.name; t.strips.new(a.name, int(a.frame_range[0]), a)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', export_animation_mode='NLA_TRACKS', export_apply=False, export_yup=True, export_image_format='AUTO', export_force_sampling=True)
    print('YAZILDI', name, [a.name for a in bpy.data.actions])

def blend(rel, name, ren):
    bpy.ops.wm.open_mainfile(filepath=os.path.join(SRC, rel)); clean_and_export(name, ren)

blend('forest-monster/x/forest-monster-final.blend', 'forest', {'Idle': 'Idle', 'Walk': 'Walk', 'Attack': 'Attack', 'Dying': 'Death'})
blend('cethiels-dragon-3d/x/dragon-2_80.blend', 'dragon', {'Idle': 'Idle', 'Walk': 'Walk', 'Attack': 'Attack', 'Die': 'Death'})
blend('thin-zombie-awake-zombie-asset/x/new_thin_zombie.blend', 'thinzombie', {'idle': 'Idle', 'walk': 'Walk', 'attack2': 'Attack', 'dead1': 'Death', 'run': 'Run'})

# şehir zombisi: gövde FBX + ayrı animasyon FBX'leri (aynı Mixamo iskeleti) → tek iskelet
bpy.ops.wm.read_factory_settings(use_empty=True)
Z = os.path.join(SRC, 'male-city-zombie-ready-for-use-in-game-engines/x')
bpy.ops.import_scene.fbx(filepath=os.path.join(Z, 'InfectedCityMan.fbx'))
main = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
for f, n in [('Zombie Idle.fbx', 'Idle'), ('Zombie Walk.fbx', 'Walk'), ('Zombie Running.fbx', 'Run'), ('Zombie Attack.fbx', 'Attack'), ('Zombie Dying.fbx', 'Death'), ('Zombie Reaction Hit.fbx', 'Hit')]:
    before = set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=os.path.join(Z, f))
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        if o.type == 'ARMATURE' and o.animation_data and o.animation_data.action: o.animation_data.action.name = n
        bpy.data.objects.remove(o, do_unlink=True)
clean_and_export('cityzombie', {n: n for n in ['Idle', 'Walk', 'Run', 'Attack', 'Death', 'Hit']}, keep=main)
