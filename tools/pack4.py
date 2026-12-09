# v18 tam içerik: public + sunucu motoru 4 dengeli parçaya (her biri ayrı yüklenebilir; telefonda birleştirilir). Kullanım: python3 tools/pack4.py 18.0.0 "notlar"
import os, sys, json, zipfile, shutil
ver, notes = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else ''
files = []
for root, _, fs in os.walk('public'):
    for f in fs: p = os.path.join(root, f); files.append((os.path.getsize(p), p))
files.sort(reverse=True); bins = [[0, []] for _ in range(4)]
for sz, p in files: b = min(bins, key=lambda x: x[0]); b[0] += sz; b[1].append(p)
extra = [('dist/sim.bundle.js', 'sim.bundle.js'), ('android/server/assets/sim.html', 'sim.html'), ('apk/BabaMasallari_Oyun.apk', 'apk/KulDiyari.apk')]
vj = json.dumps({'ver': ver, 'notes': notes, 'apk': 101}, ensure_ascii=False)
os.makedirs('out', exist_ok=True)
for i, (tot, ps) in enumerate(bins, 1):
    out = f'out/BabaMasallari_icerik_{ver}_parca{i}.zip'
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        z.writestr('guncelleme/version.json', vj)
        for a, b in extra: z.write(a, 'guncelleme/' + b)
        for p in ps: z.write(p, 'guncelleme/' + p)
    print(out, round(os.path.getsize(out) / 2**20), 'MiB', len(ps), 'dosya')
