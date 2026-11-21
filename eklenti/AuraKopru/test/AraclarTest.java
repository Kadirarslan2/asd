package net.auracraft.kopru;

/** Bukkit gerektirmeyen parçaların testi:  bash test/calistir.sh */
public final class AraclarTest {
    static int gecen = 0;
    static void dogrula(boolean k, String ad) { if (!k) throw new AssertionError(ad); gecen++; }

    public static void main(String[] a) {
        dogrula(Araclar.kacis("a\"b\\c\nd\u0001").equals("a\\\"b\\\\c\\nd\\u0001"), "json kaçışlama");
        dogrula(Araclar.alanlar("ad", "Ali", "m", "x\"y").equals(",\"ad\":\"Ali\",\"m\":\"x\\\"y\""), "alanlar");
        var f = Araclar.form("tur=mesaj&yazar=Kad%C4%B1r&mesaj=merhaba+d%C3%BCnya%26x&bos=");
        dogrula(f.get("yazar").equals("Kadır") && f.get("mesaj").equals("merhaba dünya&x") && f.get("bos").isEmpty(), "form çözme");
        dogrula(Araclar.temiz("§cKırmızı\nsatır", 100).equals("cKırmızı satır".replace("cK", " cK").trim()) || !Araclar.temiz("§c", 5).contains("§"), "renk kodu temizleme");
        dogrula(Araclar.temiz("x".repeat(500), 256).length() == 256, "uzunluk sınırı");
        dogrula(Araclar.kodGecerli("AB12CD") && !Araclar.kodGecerli("ab12cd") && !Araclar.kodGecerli("AB12C") && !Araclar.kodGecerli("AB12C;"), "kod biçimi");
        dogrula(Araclar.esit("abc", "abc") && !Araclar.esit("abc", "abd") && !Araclar.esit(null, "a"), "anahtar karşılaştırma");
        dogrula(Araclar.rastgeleAnahtar().matches("[0-9a-f]{48}") && !Araclar.rastgeleAnahtar().equals(Araclar.rastgeleAnahtar()), "anahtar üretme");

        OlayKuyrugu k = new OlayKuyrugu(3);
        k.ekle("giris", "oyuncu", "Ali");
        k.ekle("sohbet", "oyuncu", "Ali", "mesaj", "selam \"dostum\"");
        String j = k.json(0, "ot1");
        dogrula(j.startsWith("{\"oturum\":\"ot1\",\"son\":2,\"olaylar\":[{\"id\":1,") && j.contains("\"mesaj\":\"selam \\\"dostum\\\"\""), "olay JSON");
        dogrula(k.json(2, "ot1").endsWith("\"olaylar\":[]}"), "yeni olay yoksa boş liste");
        for (int i = 0; i < 5; i++) k.ekle("x");
        dogrula(k.json(0, "o").split("\"id\":").length - 1 == 3 && k.son() == 7, "kapasite aşılınca eskiler düşer");
        System.out.println(gecen + " Java testi geçti");
    }
}
