Araştırma ve ölçüm araçları (oyuna girmez).
- `hls.py <appdetails.json> <appid> <film id> <önek>`: Steam resmî videosunu indirir (appdetails: store.steampowered.com/api/appdetails?appids=ID&cc=us&l=english).
- Kare tablosu: `ffmpeg -ss T -t 3 -i f -vf "fps=8,scale=384:-1,tile=6x4" -frames:v 1 x.jpg`.
- `golge_olc.py <klasör>…`: golge31 filminde her gölgenin koyuluğu. `token_dokum.py`: token harcaması.
- `iskelet.py`, `dudak.py`, `yenidoku.py`: karakter araştırmasının denemeleri (iskelet kıyası, ağız çizelgesi, ince saç dokusu); yolları kendi klasörüne göre düzelt.
- YouTube (30.12 denemesi): `www.youtube.com` araması ve izleme sayfası Playwright ile açılır; video bilgisi `ytInitialPlayerResponse` içinde. Video akışı `*.googlevideo.com`: Emre Bey 30.12'de açtı, ağ engeli yok; ama YouTube bulut makinesine çoğu kez "robot değilim" girişi soruyor ve video oynamıyor (3 videonun 2'si; aynı video dakikalar içinde değişebiliyor). Bazı videolar "bot değilim" duvarı gösterir: aşılmaz, başka video ya da archive.org kopyası seçilir. Steam film/resim: `video.fastly` ve `shared.fastly.steamstatic.com` açık.
- Kapalı/engelli:  GameSpot, IGN, mobalytics, X videosu. Açık: Steam, archive.org (listedeki sunucular), Blizzard, Hugging Face, ambientCG, Poly Haven API.
