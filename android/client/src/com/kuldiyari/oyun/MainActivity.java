package com.kuldiyari.oyun;

import android.app.*;
import android.content.*;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.net.wifi.WifiManager;
import android.os.*;
import android.view.*;
import android.webkit.*;
import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public class MainActivity extends Activity {
    static final String LAUNCHER = "file:///android_asset/launcher.html";
    private WebView web; private final Map<String, JSONObject> found = new ConcurrentHashMap<>(); private volatile boolean listening = true;
    private WifiManager.MulticastLock mlock;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW); s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        if (Build.VERSION.SDK_INT >= 16) s.setAllowUniversalAccessFromFileURLs(true);
        web.setBackgroundColor(0xff000000);
        web.addJavascriptInterface(new Bridge(), "KD");
        web.setWebViewClient(new WebViewClient() {
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { if (r.isForMainFrame() && !v.getUrl().startsWith("file:")) v.loadUrl(LAUNCHER + "#hata"); }
        });
        web.setWebChromeClient(new WebChromeClient());
        setContentView(web); immersive();
        mlock = ((WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE)).createMulticastLock("kul"); mlock.setReferenceCounted(false); mlock.acquire();
        new Thread(this::listen).start();
        String url = getIntent().getStringExtra("url");
        web.loadUrl(url != null ? url : LAUNCHER);
    }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); String url = i.getStringExtra("url"); if (url != null) web.loadUrl(url); }
    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) immersive(); }
    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        if (Build.VERSION.SDK_INT >= 28) getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
    }
    @Override public void onBackPressed() {
        if (web.getUrl() != null && web.getUrl().startsWith("file:")) { super.onBackPressed(); return; }
        new AlertDialog.Builder(this).setMessage("Ana menüye (sunucu seçimi) dönülsün mü?").setPositiveButton("Evet", (d, w) -> web.loadUrl(LAUNCHER)).setNegativeButton("Hayır", null).show();
    }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); immersive(); }
    @Override protected void onDestroy() { listening = false; if (mlock != null) mlock.release(); web.destroy(); super.onDestroy(); }

    private void listen() {
        try (DatagramSocket s = new DatagramSocket(null)) {
            s.setReuseAddress(true); s.setBroadcast(true); s.bind(new InetSocketAddress(7778)); s.setSoTimeout(1000);
            byte[] buf = new byte[2048];
            while (listening) {
                try {
                    DatagramPacket p = new DatagramPacket(buf, buf.length); s.receive(p);
                    JSONObject o = new JSONObject(new String(p.getData(), 0, p.getLength(), StandardCharsets.UTF_8));
                    if ("kul".equals(o.optString("g"))) { o.put("ip", p.getAddress().getHostAddress()).put("t", System.currentTimeMillis()); found.put(o.getString("ip"), o); }
                } catch (SocketTimeoutException ignored) { } catch (Exception ignored) { }
            }
        } catch (Exception ignored) { }
    }

    public class Bridge {
        @JavascriptInterface public String servers() { JSONArray a = new JSONArray(); long now = System.currentTimeMillis(); for (JSONObject o : found.values()) if (now - o.optLong("t") < 6000) a.put(o); return a.toString(); }
        @JavascriptInterface public String ips() { JSONArray a = new JSONArray(); try { for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) { if (!ni.isUp() || ni.isLoopback()) continue; for (InterfaceAddress x : ni.getInterfaceAddresses()) if (x.getAddress() instanceof Inet4Address) a.put(x.getAddress().getHostAddress()); } } catch (Exception ignored) { } return a.toString(); }
        // v17.2 kalıcı cihaz kimliği: sunucu adresi (Wi-Fi / Tailscale) değişse de hesap aynı cihazda kalır
        @JavascriptInterface public String deviceId() { SharedPreferences sp = getSharedPreferences("kd", 0); String d = sp.getString("dvc", null);
            if (d == null || !d.matches("[0-9a-f]{32}")) { byte[] b = new byte[16]; new java.security.SecureRandom().nextBytes(b); StringBuilder sb = new StringBuilder(); for (byte x : b) sb.append(String.format("%02x", x)); d = sb.toString(); sp.edit().putString("dvc", d).apply(); }
            return d; }
        @JavascriptInterface public int appVersion() { try { PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0); return pi.versionCode; } catch (Exception e) { return 0; } }
        @JavascriptInterface public void go(String url) { runOnUiThread(() -> web.loadUrl(url)); }
        @JavascriptInterface public boolean hasServerApp() { return getPackageManager().getLaunchIntentForPackage("com.kuldiyari.sunucu") != null; }
        @JavascriptInterface public void openServerApp() { Intent i = getPackageManager().getLaunchIntentForPackage("com.kuldiyari.sunucu"); if (i != null) startActivity(i); }
        @JavascriptInterface public void installUpdate(String url) { new Thread(() -> download(url)).start(); }
        @JavascriptInterface public String saveText(String name, String content) {
            try {
                byte[] d = content.getBytes(StandardCharsets.UTF_8);
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues(); v.put(android.provider.MediaStore.Downloads.DISPLAY_NAME, name); v.put(android.provider.MediaStore.Downloads.MIME_TYPE, "text/plain");
                    Uri u = getContentResolver().insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, v); try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(d); }
                    return "İndirilenler/" + name;
                }
                File f = new File(getExternalFilesDir(null), name); try (FileOutputStream o = new FileOutputStream(f)) { o.write(d); } return f.getAbsolutePath();
            } catch (Exception e) { return ""; }
        }
    }

    private void js(String code) { runOnUiThread(() -> web.evaluateJavascript(code, null)); }
    private void download(String url) {
        try {
            File f = new File(getCacheDir(), "update.apk");
            HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection(); c.setConnectTimeout(5000);
            long total = c.getContentLengthLong(), got = 0;
            try (InputStream in = c.getInputStream(); FileOutputStream o = new FileOutputStream(f)) { byte[] b = new byte[32768]; int n; while ((n = in.read(b)) > 0) { o.write(b, 0, n); got += n; if (total > 0) js("setProg(" + (got * 100 / total) + ")"); } }
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
                    new AlertDialog.Builder(this).setMessage("Güncellemeyi kurmak için bu uygulamaya \"bilinmeyen uygulamaları yükleme\" izni verin, sonra tekrar Güncelle'ye basın.")
                        .setPositiveButton("Ayarlar", (d, w) -> startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())))).show();
                    return;
                }
                Intent i = new Intent(Intent.ACTION_VIEW); i.setDataAndType(Uri.parse("content://com.kuldiyari.oyun.apk/update.apk"), "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK); startActivity(i);
            });
        } catch (Exception e) { js("setProg(-1)"); }
    }
}
