package com.kuldiyari.sunucu;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.*;

/** Küçük HTTP + WebSocket sunucusu (bağımlılıksız). */
public class HttpWsServer {
    public interface Listener { void onOpen(int id); void onText(int id, String s); void onClose(int id); }
    public interface Router { Resp route(String path); }
    public static class Resp {
        public int code = 200; public String type = "application/octet-stream"; public byte[] body; public InputStream stream; public long len = -1; public boolean cors;
        public static Resp text(int code, String type, String s) { Resp r = new Resp(); r.code = code; r.type = type; r.body = s.getBytes(StandardCharsets.UTF_8); return r; }
    }
    static class Conn { int id; Socket s; OutputStream out; volatile boolean open = true; final LinkedBlockingQueue<byte[]> q = new LinkedBlockingQueue<>(); }

    private final int port; private final Listener lis; private final Router router;
    private ServerSocket ss; private final ExecutorService pool = Executors.newCachedThreadPool();
    private final Map<Integer, Conn> conns = new ConcurrentHashMap<>(); private int nextId = 1; private volatile boolean running;

    public HttpWsServer(int port, Listener lis, Router router) { this.port = port; this.lis = lis; this.router = router; }

    public void start() throws IOException {
        ss = new ServerSocket(); ss.setReuseAddress(true); ss.bind(new InetSocketAddress(port)); running = true;
        pool.execute(() -> { while (running) { try { Socket s = ss.accept(); s.setTcpNoDelay(true); pool.execute(() -> handle(s)); } catch (IOException e) { if (!running) break; } } });
    }
    public void stop() {
        running = false; try { ss.close(); } catch (Exception ignored) { }
        for (Conn c : conns.values()) close(c.id);
        pool.shutdownNow();
    }
    public int count() { return conns.size(); }
    public void closeAll() { for (Integer id : new ArrayList<>(conns.keySet())) close(id); }

    private static String readLine(InputStream in) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream(); int c;
        while ((c = in.read()) != -1) { if (c == '\n') break; if (c != '\r') b.write(c); if (b.size() > 8192) throw new IOException("satır çok uzun"); }
        if (c == -1 && b.size() == 0) return null; return b.toString("UTF-8");
    }

    private void handle(Socket s) {
        try {
            s.setSoTimeout(30000);
            InputStream in = new BufferedInputStream(s.getInputStream()); OutputStream out = new BufferedOutputStream(s.getOutputStream());
            String req = readLine(in); if (req == null) { s.close(); return; }
            Map<String, String> h = new HashMap<>(); String l;
            while ((l = readLine(in)) != null && !l.isEmpty()) { int i = l.indexOf(':'); if (i > 0) h.put(l.substring(0, i).trim().toLowerCase(Locale.ROOT), l.substring(i + 1).trim()); }
            String[] parts = req.split(" "); String path = parts.length > 1 ? parts[1] : "/";
            if ("websocket".equalsIgnoreCase(h.get("upgrade")) && h.containsKey("sec-websocket-key")) { websocket(s, in, out, h.get("sec-websocket-key")); return; }
            int q = path.indexOf('?'); if (q >= 0) path = path.substring(0, q);
            path = URLDecoder.decode(path, "UTF-8");
            Resp r = path.contains("..") ? Resp.text(403, "text/plain", "403") : router.route(path);
            if (r == null) r = Resp.text(404, "text/plain", "404");
            long len = r.body != null ? r.body.length : r.len;
            StringBuilder sb = new StringBuilder("HTTP/1.1 ").append(r.code).append(r.code == 200 ? " OK" : " ERR").append("\r\nContent-Type: ").append(r.type)
                .append("\r\nCache-Control: no-cache\r\nConnection: close\r\n");
            if (r.cors) sb.append("Access-Control-Allow-Origin: *\r\n");
            if (len >= 0) sb.append("Content-Length: ").append(len).append("\r\n");
            sb.append("\r\n"); out.write(sb.toString().getBytes(StandardCharsets.UTF_8));
            if (!"HEAD".equals(parts[0])) {
                if (r.body != null) out.write(r.body);
                else if (r.stream != null) { byte[] buf = new byte[32768]; int n; while ((n = r.stream.read(buf)) > 0) out.write(buf, 0, n); r.stream.close(); }
            }
            out.flush(); s.close();
        } catch (Exception e) { try { s.close(); } catch (Exception ignored) { } }
    }

    private void websocket(Socket s, InputStream in, OutputStream out, String key) throws Exception {
        String acc = b64(MessageDigest.getInstance("SHA-1").digest((key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").getBytes(StandardCharsets.UTF_8)));
        out.write(("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + acc + "\r\n\r\n").getBytes(StandardCharsets.UTF_8)); out.flush();
        s.setSoTimeout(0);
        Conn c = new Conn(); synchronized (this) { c.id = nextId++; } c.s = s; c.out = out; conns.put(c.id, c);
        pool.execute(() -> { // yazıcı: yavaş/kopuk istemci tüm oyunu kilitlemesin
            try { while (c.open) { byte[] f = c.q.take(); if (f.length == 0) break; out.write(f); if (c.q.isEmpty()) out.flush(); } } catch (Exception e) { drop(c); }
        });
        lis.onOpen(c.id);
        ByteArrayOutputStream msg = new ByteArrayOutputStream(); int msgOp = 0;
        try {
            while (c.open) {
                int b0 = in.read(); if (b0 < 0) break; int b1 = in.read(); if (b1 < 0) break;
                boolean fin = (b0 & 0x80) != 0; int op = b0 & 0x0f; boolean masked = (b1 & 0x80) != 0; long len = b1 & 0x7f;
                if (len == 126) len = (in.read() << 8) | in.read();
                else if (len == 127) { len = 0; for (int i = 0; i < 8; i++) len = (len << 8) | in.read(); }
                if (len > 4_000_000) break;
                byte[] mask = new byte[4]; if (masked) readFully(in, mask);
                byte[] data = new byte[(int) len]; readFully(in, data);
                if (masked) for (int i = 0; i < data.length; i++) data[i] ^= mask[i & 3];
                if (op == 8) break;
                if (op == 9) { sendFrame(c, 10, data); continue; }
                if (op == 10) continue;
                if (op != 0) { msg.reset(); msgOp = op; }
                msg.write(data); if (msg.size() > 4_000_000) break; // parçalı mesajla bellek şişirilmesin
                if (fin) { if (msgOp == 1 || msgOp == 2) lis.onText(c.id, new String(msg.toByteArray(), StandardCharsets.UTF_8)); msg.reset(); }
            }
        } catch (Exception ignored) { }
        drop(c);
    }
    static String b64(byte[] d) {
        String T = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"; StringBuilder sb = new StringBuilder();
        for (int i = 0; i < d.length; i += 3) { int b = (d[i] & 255) << 16 | (i + 1 < d.length ? (d[i + 1] & 255) << 8 : 0) | (i + 2 < d.length ? d[i + 2] & 255 : 0);
            sb.append(T.charAt(b >> 18 & 63)).append(T.charAt(b >> 12 & 63)).append(i + 1 < d.length ? T.charAt(b >> 6 & 63) : '=').append(i + 2 < d.length ? T.charAt(b & 63) : '='); }
        return sb.toString();
    }
    private static void readFully(InputStream in, byte[] b) throws IOException { int o = 0; while (o < b.length) { int n = in.read(b, o, b.length - o); if (n < 0) throw new EOFException(); o += n; } }

    private void drop(Conn c) {
        if (conns.remove(c.id) == null) return; c.open = false; c.q.offer(new byte[0]);
        try { c.s.close(); } catch (Exception ignored) { }
        lis.onClose(c.id);
    }
    private void sendFrame(Conn c, int op, byte[] d) throws IOException {
        if (c.q.size() > 600) { drop(c); return; } // ~30 sn'lik birikmiş veri: istemci yanıt vermiyor
        // istemci yavaşsa (yükleme/takılma) eski konum anlık görüntülerini at, bağlantıyı koparma
        if (c.q.size() > 40 && d.length > 8 && d[0] == '{' && d[1] == '"' && d[2] == 't' && d[5] == '"' && d[6] == 's' && d[7] == '"') return;
        ByteArrayOutputStream o = new ByteArrayOutputStream(d.length + 10); o.write(0x80 | op);
        if (d.length < 126) o.write(d.length);
        else if (d.length < 65536) { o.write(126); o.write(d.length >> 8); o.write(d.length & 255); }
        else { o.write(127); for (int i = 7; i >= 0; i--) o.write((int) (((long) d.length >> (8 * i)) & 255)); }
        o.write(d); c.q.offer(o.toByteArray());
    }
    public void send(int id, String text) {
        Conn c = conns.get(id); if (c == null || !c.open) return;
        try { sendFrame(c, 1, text.getBytes(StandardCharsets.UTF_8)); } catch (IOException e) { drop(c); }
    }
    public void close(int id) {
        Conn c = conns.get(id); if (c == null) return;
        try { sendFrame(c, 8, new byte[0]); } catch (Exception ignored) { }
        c.q.offer(new byte[0]); conns.remove(c.id); c.open = false;
        pool.execute(() -> { try { Thread.sleep(300); c.s.close(); } catch (Exception ignored) { } lis.onClose(c.id); });
    }
}
