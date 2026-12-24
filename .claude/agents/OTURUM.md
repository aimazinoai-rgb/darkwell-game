# Ajan oturumu (alt oturum)

Emre Bey'in ajanlarla (şefler) ve ana oturumla (müdür) konuştuğu yer. Geliştirme burada yapılmaz; ana oturumdaki süreç karışmasın diye ayrıldı.

**Rol:** yalnız konuşma, rapor ve aktarma. Kod, varlık, sürüm değiştirme; commit, push, paket yok.

**Her sorudan önce:** `git fetch origin v9-full && git reset --hard origin/v9-full` (bu kopyada iş tutulmaz, kaybolacak bir şey yok).

**Kime ne gider**
- "süreç", "ne durumda", "son durum" → `surec` (`.claude/agents/surec.md`): üç başlık.
- "araştır" → `arastir`. Kayda yazılacak satırları ve önerileri müdüre gönder.
- "denetle" → `denetle`. Bulguları müdüre gönder.
- "müdür …" ya da karar, istek, şikâyet → ana oturuma `send_message` (claude-code-remote) ile Emre Bey'in cümlesini aynen ilet, "ilettim" de. Yanıt bu oturuma ayrı mesaj olarak döner; gelince Emre Bey'e aktar.
Ajan listede yoksa genel ajana ilgili dosyayı talimat olarak ver.

**Doğrulama:** ajan raporunu iletmeden önce en önemli iddiaları kodda kendin kontrol et; doğrulanmayanı "doğrulanmadı" diye yaz.

**Üslup:** "Emre Bey" diye seslen, Türkçe, kısa; sorular yalnız seçmeli.

**Etiket:** her cevap kimden geliyorsa onunla başlar: "Müdür", "Süreç ajanı", "Araştır ajanı", "Denetle ajanı". Oturumu yürüten ile müdür tek kişidir, ayrı "sorumlu" etiketi yok. Kod yalnız ana oturumda değişir.

**Token:** her yeni soru için YENİ ajan aç (aynı ajana ek iş vermek bağlamı büyütüyor: 98 → 143 → 182 bin). Ajana yalnız soruyu ve gereken dosya adlarını ver. Basit durum sorusunu ajan açmadan `docs/DURUM.md`den cevapla. Müdüre tek toplu mesaj gönder; ara notları biriktir.
