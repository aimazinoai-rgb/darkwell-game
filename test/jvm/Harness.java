import com.kuldiyari.sunucu.HttpWsServer;
import java.io.*; import java.nio.file.*; import java.nio.charset.StandardCharsets;
public class Harness {
  public static void main(String[] a) throws Exception {
    Process p = new ProcessBuilder("node", "simproc.mjs").redirectError(ProcessBuilder.Redirect.INHERIT).start();
    PrintWriter w = new PrintWriter(new OutputStreamWriter(p.getOutputStream(), StandardCharsets.UTF_8), true);
    final HttpWsServer[] srv = new HttpWsServer[1];
    srv[0] = new HttpWsServer(7777, new HttpWsServer.Listener() {
      public void onOpen(int id) { synchronized (w) { w.println("[0," + id + "]"); } }
      public void onText(int id, String s) { synchronized (w) { w.println("[1," + id + "," + q(s) + "]"); } }
      public void onClose(int id) { synchronized (w) { w.println("[2," + id + "]"); } }
    }, path -> {
      if (path.equals("/info")) { HttpWsServer.Resp r = HttpWsServer.Resp.text(200, "application/json", "{\"g\":\"kul\",\"ver\":\"1.2.0\",\"ips\":[],\"port\":7777}"); r.cors = true; return r; }
      if (path.equals("/sounds/manifest.json")) return HttpWsServer.Resp.text(200, "application/json", "[]");
      if (path.equals("/")) path = "/index.html";
      Path f = Paths.get("../../dist/public" + path); if (!Files.exists(f)) return null;
      try { HttpWsServer.Resp r = new HttpWsServer.Resp(); r.body = Files.readAllBytes(f); r.type = path.endsWith(".js") ? "text/javascript" : path.endsWith(".css") ? "text/css" : path.endsWith(".html") ? "text/html; charset=utf-8" : "application/octet-stream"; return r; } catch (IOException e) { return null; }
    });
    srv[0].start();
    BufferedReader r = new BufferedReader(new InputStreamReader(p.getInputStream(), StandardCharsets.UTF_8)); String l;
    while ((l = r.readLine()) != null) {
      if (l.startsWith("{\"s\":")) { int i = l.indexOf(','); int id = Integer.parseInt(l.substring(5, i)); String d = l.substring(i + 5, l.length() - 1); srv[0].send(id, unq(d)); }
      else if (l.startsWith("{\"c\":")) srv[0].close(Integer.parseInt(l.substring(5, l.length() - 1)));
    }
  }
  static String q(String s) { StringBuilder b = new StringBuilder("\""); for (char c : s.toCharArray()) { if (c == '"' || c == '\\') b.append('\\').append(c); else if (c < 32) b.append(String.format("\\u%04x", (int) c)); else b.append(c); } return b.append('"').toString(); }
  static String unq(String j) { // JSON string literal -> String
    StringBuilder b = new StringBuilder(); for (int i = 1; i < j.length() - 1; i++) { char c = j.charAt(i); if (c == '\\') { char n = j.charAt(++i); if (n == 'u') { b.append((char) Integer.parseInt(j.substring(i + 1, i + 5), 16)); i += 4; } else b.append(n == 'n' ? '\n' : n == 't' ? '\t' : n == 'r' ? '\r' : n == 'b' ? '\b' : n == 'f' ? '\f' : n); } else b.append(c); } return b.toString(); }
}
