package com.kuldiyari.sunucu;

import android.Manifest;
import android.app.*;
import android.content.*;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.text.InputType;
import android.view.*;
import android.widget.*;
import java.io.*;
import java.util.*;
import java.util.zip.*;
import org.json.JSONObject;
import org.json.JSONArray;

public class MainActivity extends Activity {
    static final int REQ_UPDATE = 1, REQ_BACKUP = 2, REQ_RESTORE = 3, REQ_LOG = 4;
    private TextView status, addr, logv, link; private Button toggle; private final Handler h = new Handler(Looper.getMainLooper());

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(0xff0a0604);
        ScrollView sv = new ScrollView(this); sv.setBackgroundColor(0xff0e0805);
        LinearLayout L = new LinearLayout(this); L.setOrientation(LinearLayout.VERTICAL); int pad = dp(16); L.setPadding(pad, pad, pad, pad); sv.addView(L);
        TextView t = text("BABA MASALLARI", 26, 0xffe8c070); t.setTypeface(Typeface.SERIF, Typeface.BOLD); t.setGravity(Gravity.CENTER); L.addView(t);
        TextView st = text("Sunucu", 15, 0xffa08868); st.setGravity(Gravity.CENTER); L.addView(st);
        status = text("", 18, 0xffffffff); status.setPadding(0, dp(14), 0, dp(4)); L.addView(status);
        TextView lb = text("PC ve tarayıcıdan oyun adresi:", 14, 0xffa08868); lb.setPadding(0, dp(10), 0, 0); L.addView(lb);
        link = text("…", 24, 0xffffe070); link.setTypeface(Typeface.MONOSPACE, Typeface.BOLD); link.setTextIsSelectable(true); link.setBackgroundColor(0xff2a1608); link.setPadding(dp(12), dp(10), dp(12), dp(10)); L.addView(link);
        LinearLayout row = new LinearLayout(this); L.addView(row);
        Button cp = new Button(this); cp.setText("📋 Kopyala"); cp.setAllCaps(false); cp.setOnClickListener(v -> { ((android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(android.content.ClipData.newPlainText("adres", link.getText())); toast("Adres kopyalandı"); }); row.addView(cp);
        Button sh = new Button(this); sh.setText("📤 Paylaş (WhatsApp vb.)"); sh.setAllCaps(false); sh.setOnClickListener(v -> { Intent i = new Intent(Intent.ACTION_SEND); i.setType("text/plain"); i.putExtra(Intent.EXTRA_TEXT, "Baba Masalları — PC'de Chrome/Edge ile aç: " + link.getText() + "\nTelefona oyun APK'sı: " + link.getText() + "/apk"); startActivity(Intent.createChooser(i, "Adresi paylaş")); }); row.addView(sh);
        addr = text("", 14, 0xffd8c8a8); addr.setTextIsSelectable(true); L.addView(addr);
        toggle = btn(L, "", v -> { // v42: uygulama açılınca sunucu kendi başlıyor; o sırada basılan "Başlat" onu 1 sn sonra durduruyordu → durdurma onay ister
            if (!ServerService.running) startSrv();
            else new AlertDialog.Builder(this).setMessage("Sunucu çalışıyor. Durdurulsun mu? Bağlı oyuncular düşer.").setPositiveButton("Durdur", (x, y) -> { stopService(new Intent(this, ServerService.class)); h.postDelayed(this::refresh, 800); }).setNegativeButton("Çalışmaya devam etsin", null).show();
            h.postDelayed(this::refresh, 800); });
        btn(L, "🎮  Oyuna Gir (bu telefonda)", v -> play());
        btn(L, "👥  Kayıtlı Oyuncular", v -> players());
        btn(L, "📦  Güncelleme Yükle (.zip)", v -> { Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("*/*"); startActivityForResult(i, REQ_UPDATE); });
        btn(L, "👑  Yönetici Hesabı", v -> adminDialog(false));
        btn(L, "💾  Kayıtları Yedekle", v -> { Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("application/zip"); i.putExtra(Intent.EXTRA_TITLE, "BabaMasallari_kayitlar.zip"); startActivityForResult(i, REQ_BACKUP); });
        btn(L, "♻️  Kayıtları Geri Yükle", v -> { Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("*/*"); startActivityForResult(i, REQ_RESTORE); });
        btn(L, "🔋  Arka planda kapanmasın (pil ayarı)", v -> battery());
        btn(L, "📜  Günlüğü Kaydet (.txt)", v -> { Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("text/plain"); i.putExtra(Intent.EXTRA_TITLE, "BabaMasallari_sunucu_gunluk.txt"); startActivityForResult(i, REQ_LOG); });
        btn(L, "📤  Günlüğü Paylaş", v -> { Intent i = new Intent(Intent.ACTION_SEND); i.setType("text/plain"); i.putExtra(Intent.EXTRA_SUBJECT, "Baba Masalları sunucu günlüğü"); i.putExtra(Intent.EXTRA_TEXT, ServerService.logText(800)); startActivity(Intent.createChooser(i, "Günlüğü paylaş")); });
        TextView lt = text("Günlük", 14, 0xffe0b060); lt.setPadding(0, dp(14), 0, dp(4)); L.addView(lt);
        logv = text("", 12, 0xffa89878); logv.setTypeface(Typeface.MONOSPACE); L.addView(logv);
        setContentView(sv);
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != 0) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 9);
        if (getSharedPreferences("kul", 0).getString("admin_name", null) == null) adminDialog(true); else startSrv();
        h.post(new Runnable() { public void run() { refresh(); h.postDelayed(this, 1000); } });
    }
    private void startSrv() { Intent i = new Intent(this, ServerService.class); if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i); }
    private void refresh() {
        boolean on = ServerService.running; JSONObject v = ServerService.inst != null ? ServerService.inst.versionInfo() : new JSONObject();
        status.setText(on ? "● Çalışıyor — " + ServerService.online + " oyuncu bağlı" : "○ Sunucu kapalı"); status.setTextColor(on ? 0xff7fff7f : 0xffff7f7f);
        toggle.setText(on ? "⏹  Sunucuyu Durdur" : "▶  Sunucuyu Başlat");
        StringBuilder a = new StringBuilder();
        if (on) { a.append("Oyun sürümü: ").append(v.optString("ver", "?")).append("\n\nDiğer cihazlar şu adreslerden bağlanır:\n"); for (String ip : ServerService.ips()) { String k = ip.startsWith("100.") ? "Tailscale (uzaktan)" : ip.startsWith("192.168.43.") || ip.startsWith("192.168.49.") || ip.startsWith("172.20.10.") ? "hotspot" : "Wi-Fi"; a.append("• ").append(k).append(": http://").append(ip).append(":7777\n"); } a.append("Oyun APK: …:7777/apk ya da GitHub linki\n"); a.append("\n\"Baba Masalları\" uygulaması bu sunucuyu otomatik bulur. PC'de BabaMasallari.exe açın."); }
        String adm = getSharedPreferences("kul", 0).getString("admin_name", null); if (adm != null) a.append("\n\nYönetici: ").append(adm);
        List<String> ips = ServerService.ips(); String best = null;
        for (String ip : ips) if (ip.startsWith("192.168.") || ip.startsWith("10.") || ip.startsWith("172.")) { best = ip; break; }
        if (best == null && !ips.isEmpty()) best = ips.get(0);
        if (best == null) try { int w = ((android.net.wifi.WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE)).getConnectionInfo().getIpAddress(); if (w != 0) best = (w & 255) + "." + (w >> 8 & 255) + "." + (w >> 16 & 255) + "." + (w >> 24 & 255); } catch (Exception ignored) { }
        link.setText(!on ? "Sunucu kapalı — Başlat'a basın" : best != null ? "http://" + best + ":7777" : "Ağ bağlantısı yok (Wi-Fi, hotspot ya da Tailscale açın)");
        addr.setText(a);
        StringBuilder lg = new StringBuilder(); synchronized (ServerService.LOG) { for (int i = ServerService.LOG.size() - 1; i >= 0; i--) lg.append(ServerService.LOG.get(i)).append('\n'); } logv.setText(lg);
    }
    static final Map<String, String> CLS = new HashMap<>(), RACE = new HashMap<>();
    static { CLS.put("barb", "Barbar"); CLS.put("sorc", "Büyücü"); CLS.put("hunter", "İblis Avcısı"); CLS.put("plague", "Veba Şövalyesi"); RACE.put("human", "İnsan"); RACE.put("elf", "Elf"); RACE.put("dwarf", "Cüce"); RACE.put("orc", "Ork"); }
    static final String[] RAR = {"Sıradan", "Büyülü", "Nadir", "Efsanevi", "Eşsiz"}; static final int[] RCOL = {0xffc8c8c8, 0xff6b8cff, 0xffffe14a, 0xffff8a1a, 0xffd8b77a};
    static String dur(long s) { long h = s / 3600, m = s % 3600 / 60; return h > 0 ? h + " sa " + m + " dk" : m + " dk"; }
    static String ago(long t) { if (t <= 0) return "-"; long m = (System.currentTimeMillis() - t) / 60000; return m < 1 ? "az önce" : m < 60 ? m + " dk önce" : m < 1440 ? (m / 60) + " sa önce" : (m / 1440) + " gün önce"; }
    private void players() {
        if (ServerService.inst != null) ServerService.inst.online(v -> runOnUiThread(() -> showPlayers(v))); else showPlayers(null);
    }
    private void showPlayers(String onlineJson) {
        Map<String, JSONObject> on = new HashMap<>();
        try { if (onlineJson != null && !onlineJson.equals("null")) { JSONArray a = new JSONArray(new JSONArray("[" + onlineJson + "]").getString(0)); for (int i = 0; i < a.length(); i++) { JSONObject o = a.getJSONObject(i); on.put(o.getString("name").toLowerCase(Locale.ROOT), o); } } } catch (Exception ignored) { }
        List<JSONObject> list = new ArrayList<>(); File[] fs = new File(getFilesDir(), "saves").listFiles();
        if (fs != null) for (File f : fs) if (f.getName().endsWith(".json")) try { list.add(new JSONObject(ServerService.readFile(f))); } catch (Exception ignored) { }
        Collections.sort(list, (a, b) -> { boolean x = on.containsKey(a.optString("name").toLowerCase(Locale.ROOT)), y = on.containsKey(b.optString("name").toLowerCase(Locale.ROOT)); if (x != y) return x ? -1 : 1; return b.optInt("lvl") * 1000 + b.optInt("para") - (a.optInt("lvl") * 1000 + a.optInt("para")); });
        ScrollView sv = new ScrollView(this); LinearLayout L = new LinearLayout(this); L.setOrientation(LinearLayout.VERTICAL); L.setPadding(dp(14), dp(8), dp(14), dp(8)); sv.addView(L);
        long total = 0; for (JSONObject o : list) total += o.optLong("playSec");
        L.addView(text(list.size() + " kayıtlı kahraman • " + on.size() + " çevrimiçi • toplam oynama " + dur(total), 13, 0xffa08868));
        for (JSONObject o : list) {
            String nm = o.optString("name"); JSONObject live = on.get(nm.toLowerCase(Locale.ROOT)); long ps = live != null ? live.optLong("playSec") : o.optLong("playSec");
            LinearLayout card = new LinearLayout(this); card.setOrientation(LinearLayout.VERTICAL); card.setPadding(dp(12), dp(10), dp(12), dp(10)); card.setBackgroundColor(live != null ? 0xff1a2a14 : 0xff22140c);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2); lp.topMargin = dp(8);
            card.addView(text((live != null ? "● " : "") + nm + "   Sv " + (live != null ? live.optInt("lvl") : o.optInt("lvl")) + (o.optInt("para") > 0 ? " (P" + o.optInt("para") + ")" : ""), 18, live != null ? 0xff7fff7f : 0xfff0c878));
            card.addView(text(RACE.getOrDefault(o.optString("race"), "") + " " + CLS.getOrDefault(o.optString("cls"), "") + " • " + (live != null ? "Oyunda: " + live.optString("zone") + " (can " + live.optString("hp") + ")" : "Son görülme: " + ago(o.optLong("seen"))), 14, 0xffd8c8a8));
            card.addView(text("Oynama: " + dur(ps) + " • Giriş: " + o.optInt("logins") + " • Altın: " + String.format(Locale.ROOT, "%,d", o.optLong("gold")).replace(',', '.'), 14, 0xffd8c8a8));
            card.addView(text("Öldürme: " + o.optInt("kills") + " • Boss: " + o.optInt("bossKills") + " • Ölüm: " + o.optInt("deaths") + " • Kayıt: " + (o.optLong("created") > 0 ? new java.text.SimpleDateFormat("dd.MM.yyyy", Locale.ROOT).format(new Date(o.optLong("created"))) : "-"), 14, 0xffd8c8a8));
            card.setOnClickListener(v -> playerDetail(o));
            L.addView(card, lp);
        }
        if (list.isEmpty()) L.addView(text("Henüz kayıtlı kahraman yok.", 15, 0xffa08868));
        new AlertDialog.Builder(this).setTitle("👥 Kayıtlı Oyuncular").setView(sv).setPositiveButton("Kapat", null).setNeutralButton("Yenile", (d, w) -> players()).show();
    }
    private void playerDetail(JSONObject o) {
        ScrollView sv = new ScrollView(this); LinearLayout L = new LinearLayout(this); L.setOrientation(LinearLayout.VERTICAL); L.setPadding(dp(16), dp(8), dp(16), dp(8)); sv.addView(L);
        String pw = o.optString("pw", ""); TextView pwv = text("🔑 Şifre: •••••• (göstermek için dokunun)", 15, 0xffffd060);
        pwv.setOnClickListener(v -> pwv.setText(pwv.getText().toString().contains("••") ? "🔑 Şifre: " + (pw.isEmpty() ? "(bilinmiyor — oyuncu bu sürümle bir kez girince görünür; aşağıdan yeni şifre verebilirsiniz)" : pw) : "🔑 Şifre: •••••• (göstermek için dokunun)"));
        L.addView(pwv);
        StringBuilder t = new StringBuilder();
        JSONObject tiers = o.optJSONObject("tiers"); if (tiers != null) for (Iterator<String> it = tiers.keys(); it.hasNext(); ) { String k = it.next(); t.append(k.equals("d1") ? "Çürük Mahzen" : k.equals("d2") ? "Kemik Katakombu" : "Cehennem Kapısı").append(" K").append(tiers.optInt(k) + 1).append("  "); }
        L.addView(text("Kabus seviyeleri: " + (t.length() > 0 ? t : "yok"), 14, 0xffd8c8a8));
        JSONObject sk = o.optJSONObject("skills"); StringBuilder sb = new StringBuilder(); if (sk != null) for (Iterator<String> it = sk.keys(); it.hasNext(); ) { String k = it.next(); if (sk.optInt(k) > 0) sb.append(k).append(" ").append(sk.optInt(k)).append("  "); }
        L.addView(text("Beceri sıraları: " + sb + "• Boş puan: " + o.optInt("pts"), 14, 0xffd8c8a8));
        L.addView(text("\nKuşanılan", 16, 0xffe0b060));
        JSONObject eq = o.optJSONObject("eq"); if (eq != null) for (String s : new String[]{"weapon", "helm", "chest", "gloves", "boots", "amulet", "ring1", "ring2"}) { JSONObject it = eq.optJSONObject(s); if (it == null) continue; int r = Math.max(0, Math.min(4, it.optInt("rarity"))); L.addView(text("• " + it.optString("name") + (it.optInt("up") > 0 ? " +" + it.optInt("up") : "") + "  (" + RAR[r] + ", Sv" + it.optInt("ilvl") + ")", 14, RCOL[r])); }
        JSONArray inv = o.optJSONArray("inv"); L.addView(text("\nÇanta (" + (inv != null ? inv.length() : 0) + "/64)", 16, 0xffe0b060));
        if (inv != null) for (int i = 0; i < inv.length(); i++) { JSONObject it = inv.optJSONObject(i); if (it == null) continue; int r = Math.max(0, Math.min(4, it.optInt("rarity"))); L.addView(text("• " + it.optString("name") + "  (" + RAR[r] + ")", 13, RCOL[r])); }
        new AlertDialog.Builder(this).setTitle(o.optString("name") + " — Sv " + o.optInt("lvl")).setView(sv).setPositiveButton("Geri", (d, w) -> players()).setNeutralButton("✏️ Ad / Şifre", (d, w) -> acctDialog(o)).show();
    }
    private void acctDialog(JSONObject o) {
        String old = o.optString("name");
        LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); l.setPadding(dp(20), dp(8), dp(20), 0);
        EditText n = new EditText(this); n.setHint("Kullanıcı adı"); n.setText(old);
        EditText p = new EditText(this); p.setHint("Yeni şifre (boş = değişmez)"); p.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD);
        l.addView(n); l.addView(p);
        new AlertDialog.Builder(this).setTitle("✏️ " + old + " — hesap").setView(l).setNegativeButton("İptal", (d, w) -> playerDetail(o)).setPositiveButton("Kaydet", (d, w) -> {
            String nn = n.getText().toString().trim(), np = p.getText().toString();
            if (nn.isEmpty()) nn = old; if (!np.isEmpty() && np.length() < 4) { toast("Şifre en az 4 karakter"); acctDialog(o); return; }
            if (nn.equals(old) && np.isEmpty()) { playerDetail(o); return; }
            if (ServerService.inst == null) { toast("Önce sunucuyu başlatın"); return; }
            final String fn = nn; ServerService.inst.acct(old, nn, np, v -> runOnUiThread(() -> {
                String err; try { err = v == null || v.equals("null") ? "Sunucu çalışmıyor — önce başlatın" : new JSONArray("[" + v + "]").getString(0); } catch (Exception e) { err = "Hata: " + e; }
                if (!err.isEmpty()) { toast(err); acctDialog(o); return; }
                toast("✅ Hesap güncellendi"); File f = new File(getFilesDir(), "saves/" + fn.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9ğüşıöç_-]", "_") + ".json");
                try { playerDetail(new JSONObject(ServerService.readFile(f))); } catch (Exception e) { players(); }
            }));
        }).show();
    }
    private void play() {
        Intent i = getPackageManager().getLaunchIntentForPackage("com.kuldiyari.oyun");
        if (i != null) { i.putExtra("url", "http://127.0.0.1:7777/"); startActivity(i); }
        else { toast("Önce oyun uygulaması kuruluyor…"); startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("http://127.0.0.1:7777/apk"))); }
    }
    private void adminDialog(boolean first) {
        LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); l.setPadding(dp(20), dp(8), dp(20), 0);
        EditText n = new EditText(this); n.setHint("Kullanıcı (kahraman) adı"); n.setText(getSharedPreferences("kul", 0).getString("admin_name", ""));
        EditText p = new EditText(this); p.setHint("Şifre (en az 4)"); p.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        l.addView(n); l.addView(p);
        new AlertDialog.Builder(this).setTitle("Yönetici hesabı").setMessage("Bu ad ve şifreyle oyuna giren HER cihaz yönetici olur. Oyunda aynı adla kahramanınızı oluşturun.")
            .setView(l).setCancelable(!first).setPositiveButton("Kaydet", (d, w) -> {
                String name = n.getText().toString().trim().replaceAll("[^\\p{L}\\p{N} _-]", ""); String pw = p.getText().toString();
                if (name.isEmpty() || pw.length() < 4) { toast("Ad ve en az 4 karakterli şifre gerekli"); adminDialog(first); return; }
                if (name.length() > 16) name = name.substring(0, 16);
                getSharedPreferences("kul", 0).edit().putString("admin_name", name).putString("admin_hash", ServerService.sha256("kul|" + name.toLowerCase(Locale.ROOT) + "|" + pw)).apply();
                toast("Yönetici kaydedildi"); if (!ServerService.running) startSrv();
            }).show();
    }
    private void battery() {
        try { if (Build.VERSION.SDK_INT >= 23) { Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS); i.setData(Uri.parse("package:" + getPackageName())); startActivity(i); } } catch (Exception e) { startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); }
        toast("Xiaomi/Poco: Ayarlar > Uygulamalar > Baba Masalları Sunucu > Pil tasarrufu > Kısıtlama yok");
    }

    @Override protected void onActivityResult(int req, int res, Intent data) {
        if (res != RESULT_OK || data == null || data.getData() == null) return; Uri u = data.getData();
        new Thread(() -> {
            try {
                if (req == REQ_UPDATE) { String v = installZip(u); runOnUiThread(() -> { toast("Güncelleme yüklendi: " + v); if (ServerService.inst != null) ServerService.inst.applyUpdate(); }); }
                else if (req == REQ_BACKUP) { if (ServerService.inst != null) ServerService.inst.saveAll(); Thread.sleep(500); backup(u); runOnUiThread(() -> toast("Kayıtlar yedeklendi")); }
                else if (req == REQ_LOG) { File lf = new File(getFilesDir(), "logs/sunucu.log"); try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(lf.exists() ? ServerService.readBytes(new FileInputStream(lf)) : ServerService.logText(3000).getBytes("UTF-8")); } runOnUiThread(() -> toast("Günlük kaydedildi")); }
                else if (req == REQ_RESTORE) { int n = restore(u); runOnUiThread(() -> toast(n + " kahraman geri yüklendi (sunucuyu yeniden başlatın)")); }
            } catch (Exception e) { runOnUiThread(() -> toast("Hata: " + e.getMessage())); ServerService.log("Hata: " + e); }
        }).start();
    }
    private static void mergeInto(File src, File dst) { dst.mkdirs(); File[] fs = src.listFiles(); if (fs == null) return; for (File f : fs) { File d = new File(dst, f.getName()); if (f.isDirectory()) mergeInto(f, d); else { d.delete(); if (!f.renameTo(d)) { try (InputStream i = new FileInputStream(f); OutputStream o = new FileOutputStream(d)) { byte[] b = new byte[65536]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n); } catch (IOException ignored) { } } } } }
    private String installZip(Uri u) throws Exception {
        File tmp = new File(getFilesDir(), "live_new"); deleteRec(tmp); tmp.mkdirs(); String canon = tmp.getCanonicalPath();
        try (ZipInputStream z = new ZipInputStream(getContentResolver().openInputStream(u))) {
            ZipEntry e; byte[] buf = new byte[32768];
            while ((e = z.getNextEntry()) != null) {
                String name = e.getName().replace('\\', '/'); int i = name.indexOf("guncelleme/"); if (i >= 0) name = name.substring(i + 11);
                File f = new File(tmp, name); if (!f.getCanonicalPath().startsWith(canon)) continue;
                if (e.isDirectory()) { f.mkdirs(); continue; } f.getParentFile().mkdirs();
                try (FileOutputStream o = new FileOutputStream(f)) { int n; while ((n = z.read(buf)) > 0) o.write(buf, 0, n); }
            }
        }
        File vf = new File(tmp, "version.json"); if (!vf.exists()) { deleteRec(tmp); throw new IOException("Geçerli bir Baba Masalları güncellemesi değil"); }
        File live = new File(getFilesDir(), "live"), oldSounds = new File(live, "sounds");
        if (oldSounds.exists() && !new File(tmp, "sounds").exists()) oldSounds.renameTo(new File(tmp, "sounds"));
        // v14.1: güncelleme mevcut içeriğin ÜSTÜNE yazılır (parça parça tam içerik + küçük APK için); eski dosyalar korunur
        if (!live.exists()) tmp.renameTo(live); else { mergeInto(tmp, live); deleteRec(tmp); }
        return new JSONObject(ServerService.readFile(new File(live, "version.json"))).optString("ver");
    }
    private void backup(Uri u) throws Exception {
        try (ZipOutputStream z = new ZipOutputStream(getContentResolver().openOutputStream(u))) {
            File[] fs = new File(getFilesDir(), "saves").listFiles(); if (fs != null) for (File f : fs) { z.putNextEntry(new ZipEntry("saves/" + f.getName())); z.write(ServerService.readBytes(new FileInputStream(f))); z.closeEntry(); }
        }
    }
    private int restore(Uri u) throws Exception {
        int n = 0; File d = new File(getFilesDir(), "saves"); d.mkdirs();
        try (ZipInputStream z = new ZipInputStream(getContentResolver().openInputStream(u))) {
            ZipEntry e; while ((e = z.getNextEntry()) != null) { String nm = new File(e.getName()).getName(); if (!nm.endsWith(".json") || e.isDirectory()) continue; try (FileOutputStream o = new FileOutputStream(new File(d, nm))) { byte[] buf = new byte[16384]; int k; while ((k = z.read(buf)) > 0) o.write(buf, 0, k); } n++; }
        }
        return n;
    }
    static void deleteRec(File f) { File[] c = f.listFiles(); if (c != null) for (File x : c) deleteRec(x); f.delete(); }

    private int dp(int v) { return (int) (v * getResources().getDisplayMetrics().density); }
    private TextView text(String s, int sp, int col) { TextView t = new TextView(this); t.setText(s); t.setTextSize(sp); t.setTextColor(col); return t; }
    private Button btn(LinearLayout L, String s, View.OnClickListener c) {
        Button b = new Button(this); b.setText(s); b.setAllCaps(false); b.setTextColor(0xffffe0a0); b.setTextSize(16); b.setBackgroundColor(0xff3a2014); b.setOnClickListener(c);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2); lp.topMargin = dp(8); L.addView(b, lp); return b;
    }
    private void toast(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }
}
