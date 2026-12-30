Araştırma ve ölçüm araçları (oyuna girmez).
- `hls.py <appdetails.json> <appid> <film id> <önek>`: Steam resmî videosunu indirir (appdetails: store.steampowered.com/api/appdetails?appids=ID&cc=us&l=english).
- Kare tablosu: `ffmpeg -ss T -t 3 -i f -vf "fps=8,scale=384:-1,tile=6x4" -frames:v 1 x.jpg`.
- `golge_olc.py <klasör>…`: golge31 filminde her gölgenin koyuluğu. `token_dokum.py`: token harcaması.
- `iskelet.py`, `dudak.py`, `yenidoku.py`: karakter araştırmasının denemeleri (iskelet kıyası, ağız çizelgesi, ince saç dokusu); yolları kendi klasörüne göre düzelt.
- **Gerçek oynanış izleme (30.12, çalışıyor):** `arsiv_kare.sh <ad> <archive.org/download/... adresi> <sn...>` indirmeden seçilen saniyelerden kare alır, bulunulan klasörde `k/` içine yazar (önce `mkdir k`). Kayıt ara: `archive.org/advancedsearch.php?q=(title:"Oyun") AND mediatype:movies&output=json`; sunucusu `archive.org/metadata/<ad>` içindeki d1/d2. ffmpeg vekil ağı yalnız `http_proxy` ile görür.
- YouTube (30.12): arama ve izleme sayfası Playwright ile açılır, ağ izni tam. Ama video ya "robot değilim" girişi ister ya da sunucu görüntü vermez ("Video unavailable"). Duvar aşılmaz; aynı videonun archive.org kopyası (`youtube-<ID>`) aranır.
- Dailymotion açık ama 2026 oyunlarının oynanışı yok. Twitch yarım açık (assets/gql.twitch.tv kapalı); Twitch kayıtlarının çoğu archive.org'da `twitch-vod-v...` adıyla bulunur.
- Kapalı/engelli:  GameSpot, IGN, mobalytics, X videosu. Açık: Steam, archive.org (listedeki sunucular), Blizzard, Hugging Face, ambientCG, Poly Haven API.

## Yaş duvarı (kural)
Steam'e ya da başka siteye uydurma doğum tarihi / yaş onayı çerezi (`birthtime`, `lastagecheckage`, `mature_content`) GÖNDERİLMEZ; bu yaş duvarını aşmaktır. Sayfa yaş sorarsa "yaş duvarı, bakılmadı" yazılır, başka açık kaynağa geçilir. (2026-12-30: önceki iki geçici betikte vardı; bir daha kullanılmaz.)
