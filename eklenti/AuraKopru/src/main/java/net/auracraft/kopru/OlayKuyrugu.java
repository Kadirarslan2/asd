package net.auracraft.kopru;

import java.util.ArrayDeque;

/** Oyun olaylarını sıra numarasıyla tutar; bot "son aldığım numara"yı vererek yenileri çeker. */
final class OlayKuyrugu {
    private record Kayit(long id, String json) {}

    private final int kapasite;
    private final ArrayDeque<Kayit> kayitlar = new ArrayDeque<>();
    private long son = 0;

    OlayKuyrugu(int kapasite) { this.kapasite = kapasite; }

    synchronized long ekle(String tur, String... kv) {
        long id = ++son;
        String json = "{\"id\":" + id + ",\"zaman\":" + System.currentTimeMillis() + ",\"tur\":\"" + Araclar.kacis(tur) + "\"" + Araclar.alanlar(kv) + "}";
        kayitlar.addLast(new Kayit(id, json));
        while (kayitlar.size() > kapasite) kayitlar.removeFirst();
        return id;
    }

    synchronized long son() { return son; }

    /** {@code beri} numarasından sonraki olaylar. Oturum, sunucu yeniden başlayınca değişir (numaralar sıfırlanır). */
    synchronized String json(long beri, String oturum) {
        StringBuilder s = new StringBuilder("{\"oturum\":\"").append(Araclar.kacis(oturum)).append("\",\"son\":").append(son).append(",\"olaylar\":[");
        boolean ilk = true;
        for (Kayit k : kayitlar) {
            if (k.id() <= beri) continue;
            if (!ilk) s.append(',');
            s.append(k.json());
            ilk = false;
        }
        return s.append("]}").toString();
    }
}
