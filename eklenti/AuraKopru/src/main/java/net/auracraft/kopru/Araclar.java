package net.auracraft.kopru;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.HashMap;
import java.util.Map;

/** Bukkit'e bağımlı olmayan yardımcılar: JSON kaçışlama, form çözme, anahtar üretme/karşılaştırma. */
final class Araclar {
    private Araclar() {}

    private static final SecureRandom RASTGELE = new SecureRandom();

    static String rastgeleAnahtar() {
        byte[] b = new byte[24];
        RASTGELE.nextBytes(b);
        StringBuilder s = new StringBuilder();
        for (byte x : b) s.append(String.format("%02x", x));
        return s.toString();
    }

    /** Zamanlamaya dayalı saldırılara karşı sabit süreli karşılaştırma. */
    static boolean esit(String a, String b) {
        if (a == null || b == null) return false;
        return MessageDigest.isEqual(a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8));
    }

    static String kacis(String s) {
        if (s == null) return "";
        StringBuilder o = new StringBuilder(s.length() + 8);
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '"': o.append("\\\""); break;
                case '\\': o.append("\\\\"); break;
                case '\n': o.append("\\n"); break;
                case '\r': o.append("\\r"); break;
                case '\t': o.append("\\t"); break;
                default:
                    if (c < 0x20) o.append(String.format("\\u%04x", (int) c));
                    else o.append(c);
            }
        }
        return o.toString();
    }

    /** "anahtar","değer",... çiftlerinden JSON nesne gövdesi (başında virgül ile) üretir. */
    static String alanlar(String... kv) {
        StringBuilder s = new StringBuilder();
        for (int i = 0; i + 1 < kv.length; i += 2) s.append(",\"").append(kacis(kv[i])).append("\":\"").append(kacis(kv[i + 1])).append('"');
        return s.toString();
    }

    /** application/x-www-form-urlencoded gövdesini çözer. */
    static Map<String, String> form(String govde) {
        Map<String, String> m = new HashMap<>();
        if (govde == null || govde.isEmpty()) return m;
        for (String parca : govde.split("&")) {
            int e = parca.indexOf('=');
            String k = e < 0 ? parca : parca.substring(0, e), v = e < 0 ? "" : parca.substring(e + 1);
            m.put(URLDecoder.decode(k, StandardCharsets.UTF_8), URLDecoder.decode(v, StandardCharsets.UTF_8));
        }
        return m;
    }

    /** Discord'dan gelen metinde renk kodlarını ve satır sonlarını temizler, uzunluğu sınırlar. */
    static String temiz(String s, int max) {
        if (s == null) return "";
        String t = s.replace('§', ' ').replace('\n', ' ').replace('\r', ' ').trim();
        return t.length() > max ? t.substring(0, max) : t;
    }

    static boolean kodGecerli(String kod) {
        return kod != null && kod.matches("[A-Z0-9]{6}");
    }
}
