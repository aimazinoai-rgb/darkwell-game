package com.kuldiyari.sunucu;

import android.app.*;
import android.content.*;
import android.net.wifi.WifiManager;
import android.os.*;
import android.webkit.*;
import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.ConcurrentLinkedQueue;

public class ServerService extends Service {
    public static final int PORT = 7777, BEACON = 7778;
    public static ServerService inst;
    public static final LinkedList<String> LOG = new LinkedList<>();
    public static volatile int online = 0;
    public static volatile boolean running = false;

    private HttpWsServer http; private WebView web; private Handler h;
    private final ConcurrentLinkedQueue<String> evq = new ConcurrentLinkedQueue<>();
    private volatile boolean ready = false, busy = false; private long last, busySince;
    private PowerManager.WakeLock wl; private WifiManager.WifiLock wfl; private Thread beacon;

    public static final LinkedList<String> ALL = new LinkedList<>(); static File logFile;
    public static void log(String s) {
        String l = new java.text.SimpleDateFormat("dd.MM HH:mm:ss", Locale.ROOT).format(new Date()) + "  " + s;
        synchronized (LOG) { LOG.add(l); while (LOG.size() > 40) LOG.removeFirst(); ALL.add(l); while (ALL.size() > 3000) ALL.removeFirst(); }
        if (logFile != null) try (FileWriter w = new FileWriter(logFile, true)) { w.write(l + "\n"); } catch (IOException ignored) { }
    }
    public static String logText(int n) { StringBuilder b = new StringBuilder(); synchronized (LOG) { int st = Math.max(0, ALL.size() - n); for (int i = st; i < ALL.size(); i++) b.append(ALL.get(i)).append('\n'); } return b.toString(); }

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        if (inst == null) startAll();
        return START_STICKY;
    }

    private void startAll() {
        inst = this; h = new Handler(Looper.getMainLooper());
        File ld = new File(getFilesDir(), "logs"); ld.mkdirs(); logFile = new File(ld, "sunucu.log"); if (logFile.length() > 5_000_000) logFile.delete();
        // v14.1 çökme teşhisi: Java hatası günlüğe, Android'in önceki kapanma nedeni günlüğe
        final Thread.UncaughtExceptionHandler prev = Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler((t, e) -> { StringWriter sw = new StringWriter(); e.printStackTrace(new PrintWriter(sw)); log("ÇÖKME (Java) " + t.getName() + ": " + sw.toString().replace('\n', ' ').substring(0, Math.min(900, sw.toString().length()))); if (prev != null) prev.uncaughtException(t, e); });
        if (Build.VERSION.SDK_INT >= 30) try {
            SharedPreferences sp = getSharedPreferences("kul", 0); long seen = sp.getLong("exit_seen", 0), mx = seen;
            for (ApplicationExitInfo x : ((ActivityManager) getSystemService(ACTIVITY_SERVICE)).getHistoricalProcessExitReasons(getPackageName(), 0, 5)) { if (x.getTimestamp() <= seen) continue; mx = Math.max(mx, x.getTimestamp());
                String[] RN = { "bilinmiyor", "kendi çıktı", "sinyal", "DÜŞÜK BELLEK", "ÇÖKME (Java)", "ÇÖKME (yerel)", "yanıt vermiyor (ANR)", "başlatma hatası", "izin değişti", "aşırı kaynak", "kullanıcı kapattı", "kullanıcı durdurdu", "bağımlılık öldü", "diğer", "dondu", "paket değişti" };
                int rc = x.getReason(); log("ÖNCEKİ KAPANMA: " + (rc >= 0 && rc < RN.length ? RN[rc] : "kod " + rc) + " • " + new java.text.SimpleDateFormat("dd.MM HH:mm:ss", Locale.ROOT).format(new Date(x.getTimestamp())) + " • bellek " + (x.getPss() / 1024) + " MB • " + (x.getDescription() == null ? "" : x.getDescription())); }
            sp.edit().putLong("exit_seen", mx).apply();
        } catch (Exception e) { log("Kapanma nedeni okunamadı " + e); }
        String ch = "kul";
        if (Build.VERSION.SDK_INT >= 26) ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(new NotificationChannel(ch, "Baba Masalları Sunucu", NotificationManager.IMPORTANCE_LOW));
        Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, ch) : new Notification.Builder(this);
        PendingIntent pi = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        Notification n = nb.setContentTitle("Baba Masalları sunucusu çalışıyor").setContentText("Oyuncular aynı ağdan bağlanabilir").setSmallIcon(android.R.drawable.star_on).setContentIntent(pi).setOngoing(true).build();
        if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC); else startForeground(1, n);
        wl = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "kul:srv"); wl.acquire();
        wfl = ((WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE)).createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "kul:wifi"); wfl.acquire();
        try { // APK içindeki sürüm, yüklenmiş güncellemeden yeniyse eski güncellemeyi kaldır
            File lv = new File(getFilesDir(), "live/version.json");
            if (lv.exists()) { String a = new JSONObject(readStream(getAssets().open("version.json"))).optString("ver"), b = new JSONObject(readFile(lv)).optString("ver");
                if (cmpVer(a, b) >= 0) { File live = new File(getFilesDir(), "live"), snd = new File(live, "sounds"), keep = new File(getFilesDir(), "sounds_keep"); if (snd.exists()) snd.renameTo(keep); MainActivity.deleteRec(live); if (keep.exists()) { live.mkdirs(); keep.renameTo(new File(live, "sounds")); } log("Eski güncelleme kaldırıldı (" + b + " → " + a + ")"); } }
        } catch (Exception e) { log("Sürüm kontrol hatası " + e); }
        setupWeb();
        http = new HttpWsServer(PORT, new HttpWsServer.Listener() {
            public void onOpen(int id) { evq.add("[0," + id + "]"); }
            public void onText(int id, String s) { evq.add("[1," + id + "," + JSONObject.quote(s) + "]"); }
            public void onClose(int id) { evq.add("[2," + id + "]"); }
        }, this::route);
        openPort(0);
        beacon = new Thread(this::beaconLoop); beacon.start();
        last = SystemClock.elapsedRealtime(); h.post(tick);
    }

    // v42: port meşgulse saniyede bir yeniden dener (önceden "kapalı" görünür, Başlat düğmesi de işe yaramazdı)
    private void openPort(int n) {
        if (inst != this) return;
        try { http.start(); running = true; log("Sunucu başladı, port " + PORT); }
        catch (IOException e) { if (n % 30 == 0) log("Port açılamadı, yeniden denenecek: " + e.getMessage()); h.postDelayed(() -> openPort(n + 1), 1000); }
    }

    // ---------- simülasyon (gizli WebView) ----------
    private void setupWeb() {
        ready = false;
        if (web == null) {
            web = new WebView(getApplicationContext());
            WebSettings ws = web.getSettings(); ws.setJavaScriptEnabled(true); ws.setAllowFileAccess(true); ws.setDomStorageEnabled(true);
            web.addJavascriptInterface(new Bridge(), "KS");
            if (Build.VERSION.SDK_INT >= 26) web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
            // v14.1: oyun motoru (WebView) çökerse Android tüm uygulamayı kapatıyordu → bağlantılar kopuyordu. Artık motor yeniden kurulur, sunucu ayakta kalır.
            if (Build.VERSION.SDK_INT >= 26) web.setWebViewClient(new WebViewClient() { @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                log("OYUN MOTORU ÇÖKTÜ (" + (d.didCrash() ? "hata" : "bellek yetersiz, sistem kapattı") + ") — yeniden başlatılıyor"); ready = false; busy = false;
                try { web.destroy(); } catch (Exception ignored) { } web = null; evq.clear(); if (http != null) http.closeAll(); online = 0; h.postDelayed(ServerService.this::setupWeb, 1000); return true; } });
            web.setWebChromeClient(new WebChromeClient() { @Override public boolean onConsoleMessage(ConsoleMessage m) { if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR) log("JS: " + m.message()); return true; } });
        }
        File live = new File(getFilesDir(), "live/sim.html");
        web.loadUrl(live.exists() ? "file://" + live.getAbsolutePath() : "file:///android_asset/sim.html");
    }
    private final Runnable tick = new Runnable() {
        public void run() {
            if (inst == null) return;
            h.postDelayed(this, 50);
            if (busy && SystemClock.elapsedRealtime() - busySince > 15000) { log("Oyun motoru 15 sn yanıt vermedi — yeniden başlatılıyor"); busy = false; ready = false; evq.clear(); if (http != null) http.closeAll(); setupWeb(); return; }
            if (!ready || busy) return;
            long now = SystemClock.elapsedRealtime(); double dt = (now - last) / 1000.0; last = now;
            StringBuilder sb = new StringBuilder("SIM.batch(["); String e; boolean first = true;
            while ((e = evq.poll()) != null) { if (!first) sb.append(','); sb.append(e); first = false; }
            sb.append("],").append(dt).append(")");
            busy = true; busySince = now;
            web.evaluateJavascript(sb.toString(), v -> { busy = false; try { online = Integer.parseInt(v); } catch (Exception ignored) { } });
        }
    };
    public class Bridge {
        @JavascriptInterface public void send(int id, String s) { if (http != null) http.send(id, s); }
        @JavascriptInterface public void closeConn(int id) { if (http != null) http.close(id); }
        @JavascriptInterface public void save(String k, String s) { try { File d = new File(getFilesDir(), "saves"); d.mkdirs(); File t = new File(d, k + ".tmp"); writeFile(t, s); t.renameTo(new File(d, k + ".json")); } catch (Exception e) { log("Kayıt hatası " + e); } }
        @JavascriptInterface public String load(String k) { File f = new File(getFilesDir(), "saves/" + k + ".json"); return f.exists() ? readFile(f) : null; }
        @JavascriptInterface public String list() { JSONArray a = new JSONArray(); File[] fs = new File(getFilesDir(), "saves").listFiles(); if (fs != null) for (File f : fs) if (f.getName().endsWith(".json")) a.put(readFile(f)); return a.toString(); }
        @JavascriptInterface public void remove(String k) { new File(getFilesDir(), "saves/" + k + ".json").delete(); }
        @JavascriptInterface public void log(String s) { ServerService.log(s); }
        @JavascriptInterface public String logs() { return logText(800); }
        @JavascriptInterface public String admin() { SharedPreferences p = getSharedPreferences("kul", 0); String n = p.getString("admin_name", null); if (n == null) return null; try { return new JSONObject().put("name", n).put("hash", p.getString("admin_hash", "")).toString(); } catch (JSONException e) { return null; } }
        @JavascriptInterface public String version() { return versionInfo().optString("ver", "?"); }
        @JavascriptInterface public void ready() { ready = true; last = SystemClock.elapsedRealtime(); ServerService.log("Oyun motoru hazır (sürüm " + version() + ")"); }
    }

    // ---------- güncelleme ----------
    public JSONObject versionInfo() {
        try { File f = new File(getFilesDir(), "live/version.json"); return new JSONObject(f.exists() ? readFile(f) : readStream(getAssets().open("version.json"))); } catch (Exception e) { return new JSONObject(); }
    }
    /** Yeni dosyalar live/ klasörüne çıkarıldıktan sonra çağrılır. */
    public void applyUpdate() {
        JSONObject v = versionInfo();
        if (ready) web.evaluateJavascript("SIM.notify(" + JSONObject.quote(v.optString("ver")) + "," + JSONObject.quote(v.optString("notes")) + ")", null);
        h.postDelayed(() -> { evq.clear(); if (http != null) http.closeAll(); online = 0; setupWeb(); log("Güncelleme uygulandı: " + v.optString("ver")); }, 1500);
    }
    public void online(ValueCallback<String> cb) { if (ready && web != null) web.evaluateJavascript("SIM.online()", cb); else cb.onReceiveValue(null); }
    public void acct(String o, String nn, String np, ValueCallback<String> cb) { if (ready && web != null) web.evaluateJavascript("SIM.acct(" + JSONObject.quote(o) + "," + JSONObject.quote(nn) + "," + JSONObject.quote(np) + ")", cb); else cb.onReceiveValue(null); }
    public void saveAll() { if (ready && web != null) web.evaluateJavascript("SIM.saveAll()", null); }

    // ---------- HTTP yönlendirme ----------
    private HttpWsServer.Resp route(String path) {
        try {
            if (path.equals("/info")) {
                JSONObject v = versionInfo(), o = new JSONObject();
                JSONArray ips = new JSONArray(); for (String ip : ips()) ips.put(ip);
                o.put("g", "kul").put("ver", v.optString("ver")).put("notes", v.optString("notes")).put("apk", v.optInt("apk", 0)).put("ips", ips).put("port", PORT).put("online", online).put("name", Build.MODEL);
                HttpWsServer.Resp r = HttpWsServer.Resp.text(200, "application/json", o.toString()); r.cors = true; return r;
            }
            if (path.equals("/sounds/manifest.json")) { JSONArray a = new JSONArray(); File[] fs = new File(getFilesDir(), "live/sounds").listFiles(); if (fs != null) for (File f : fs) if (f.getName().matches("(?i).*\\.(ogg|mp3|wav|m4a)")) a.put(f.getName()); HttpWsServer.Resp r = HttpWsServer.Resp.text(200, "application/json", a.toString()); return r; }
            if (path.equals("/apk") || path.equals("/KulDiyari.apk")) return file("apk/KulDiyari.apk", "application/vnd.android.package-archive");
            if (path.startsWith("/sounds/")) return file("sounds/" + path.substring(8), null);
            if (path.equals("/")) path = "/index.html";
            return file("public" + path, null);
        } catch (Exception e) { return null; }
    }
    private HttpWsServer.Resp file(String rel, String type) {
        HttpWsServer.Resp r = new HttpWsServer.Resp(); r.type = type != null ? type : mime(rel);
        try { File f = new File(getFilesDir(), "live/" + rel); if (f.exists() && f.isFile()) { r.stream = new FileInputStream(f); r.len = f.length(); return r; } } catch (IOException ignored) { }
        if (rel.startsWith("sounds/")) return null;
        try { r.body = readBytes(getAssets().open(rel)); return r; } catch (IOException e) { return null; }
    }
    static String mime(String p) {
        p = p.toLowerCase(Locale.ROOT);
        if (p.endsWith(".html")) return "text/html; charset=utf-8"; if (p.endsWith(".js")) return "text/javascript"; if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".json")) return "application/json"; if (p.endsWith(".svg")) return "image/svg+xml"; if (p.endsWith(".png")) return "image/png"; if (p.endsWith(".webmanifest")) return "application/manifest+json";
        if (p.endsWith(".ogg")) return "audio/ogg"; if (p.endsWith(".mp3")) return "audio/mpeg"; if (p.endsWith(".wav")) return "audio/wav"; if (p.endsWith(".m4a")) return "audio/mp4";
        return "application/octet-stream";
    }

    // ---------- ağ yayını ----------
    public static List<String> ips() {
        List<String> r = new ArrayList<>();
        // mobil veri (rmnet/ccmni, 10.x CGNAT) LAN'dan erişilemez: listeye koyma; Wi-Fi önce, sonra hotspot, sonra Tailscale
        List<String> w = new ArrayList<>(), o = new ArrayList<>();
        try { for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) { if (!ni.isUp() || ni.isLoopback()) continue; String n = ni.getName().toLowerCase(Locale.ROOT);
            if (n.startsWith("rmnet") || n.startsWith("ccmni") || n.startsWith("v4-") || n.startsWith("dummy") || n.startsWith("r_rmnet") || n.startsWith("ims")) continue;
            for (InterfaceAddress a : ni.getInterfaceAddresses()) if (a.getAddress() instanceof Inet4Address) (n.equals("wlan0") ? w : o).add(a.getAddress().getHostAddress()); } } catch (Exception ignored) { }
        r.addAll(w); r.addAll(o); return r;
    }
    private void beaconLoop() {
        try (DatagramSocket s = new DatagramSocket()) {
            s.setBroadcast(true);
            while (inst != null) {
                byte[] d = new JSONObject().put("g", "kul").put("port", PORT).put("name", Build.MODEL).put("n", online).put("ver", versionInfo().optString("ver")).toString().getBytes(StandardCharsets.UTF_8);
                Set<InetAddress> tg = new HashSet<>(); tg.add(InetAddress.getByName("255.255.255.255"));
                for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) { if (!ni.isUp() || ni.isLoopback()) continue; for (InterfaceAddress a : ni.getInterfaceAddresses()) if (a.getBroadcast() != null) tg.add(a.getBroadcast()); }
                for (InetAddress a : tg) try { s.send(new DatagramPacket(d, d.length, a, BEACON)); } catch (Exception ignored) { }
                Thread.sleep(1500);
            }
        } catch (Exception e) { if (inst != null) log("Yayın hatası " + e.getMessage()); }
    }

    @Override public void onDestroy() {
        saveAll(); running = false;
        final HttpWsServer hs = http; final WebView w = web; inst = null;
        new Handler(Looper.getMainLooper()).postDelayed(() -> { if (w != null) w.destroy(); }, 600); if (hs != null) hs.stop(); // port hemen bırakılır; 600 ms yalnız kayıt için
        if (wl != null && wl.isHeld()) wl.release(); if (wfl != null && wfl.isHeld()) wfl.release();
        log("Sunucu durduruldu"); super.onDestroy();
    }

    // ---------- yardımcılar ----------
    static byte[] readBytes(InputStream in) throws IOException { ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] buf = new byte[16384]; int n; while ((n = in.read(buf)) > 0) b.write(buf, 0, n); in.close(); return b.toByteArray(); }
    static String readStream(InputStream in) throws IOException { return new String(readBytes(in), StandardCharsets.UTF_8); }
    static String readFile(File f) { try { return readStream(new FileInputStream(f)); } catch (IOException e) { return null; } }
    static void writeFile(File f, String s) throws IOException { try (FileOutputStream o = new FileOutputStream(f)) { o.write(s.getBytes(StandardCharsets.UTF_8)); } }
    static int cmpVer(String a, String b) { String[] x = a.split("\\."), y = b.split("\\."); for (int i = 0; i < Math.max(x.length, y.length); i++) { int p = i < x.length ? parse(x[i]) : 0, q = i < y.length ? parse(y[i]) : 0; if (p != q) return p - q; } return 0; }
    static int parse(String s) { try { return Integer.parseInt(s.replaceAll("[^0-9]", "")); } catch (Exception e) { return 0; } }
    public static String sha256(String s) { try { byte[] d = MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8)); StringBuilder b = new StringBuilder(); for (byte x : d) b.append(String.format(Locale.ROOT, "%02x", x)); return b.toString(); } catch (Exception e) { return ""; } }
}
