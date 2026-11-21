package net.auracraft.kopru;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import org.bukkit.Bukkit;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.command.PluginCommand;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.entity.PlayerDeathEvent;
import org.bukkit.event.player.AsyncPlayerChatEvent;
import org.bukkit.event.player.PlayerJoinEvent;
import org.bukkit.event.player.PlayerQuitEvent;
import org.bukkit.plugin.java.JavaPlugin;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

/**
 * AuraKöprü: AuraCraft Discord botu ile Minecraft sunucusu arasındaki köprü.
 * Küçük bir HTTP sunucusu açar; bot gizli anahtarla bağlanıp oyun olaylarını çeker,
 * oyuna mesaj ve konsol komutu gönderir. Oyunculara /bagla ve /discord komutlarını ekler.
 */
public final class AuraKopru extends JavaPlugin implements Listener, CommandExecutor {
    static final String SURUM = "1.0.0";

    private final OlayKuyrugu kuyruk = new OlayKuyrugu(1000);
    private final String oturum = Araclar.rastgeleAnahtar().substring(0, 12);
    private final Map<UUID, Long> baglaBekleme = new ConcurrentHashMap<>();
    private HttpServer http;
    private ExecutorService havuz;
    private String anahtar;
    private volatile String davet = "";
    private volatile long sonBotIstegi = 0;
    private volatile long sonCekilen = 0;

    @Override
    public void onEnable() {
        saveDefaultConfig();
        anahtar = getConfig().getString("anahtar", "");
        if (anahtar == null || anahtar.length() < 16) {
            anahtar = Araclar.rastgeleAnahtar();
            getConfig().set("anahtar", anahtar);
            saveConfig();
        }
        davet = getConfig().getString("discord-davet", "");
        Bukkit.getPluginManager().registerEvents(this, this);
        for (String ad : new String[]{"bagla", "discord"}) {
            PluginCommand k = getCommand(ad);
            if (k != null) k.setExecutor(this);
        }
        String adres = getConfig().getString("dinle-adres", "0.0.0.0");
        int port = getConfig().getInt("port", 8765);
        try {
            http = HttpServer.create(new InetSocketAddress(adres, port), 0);
            http.createContext("/durum", this::durumIstegi);
            http.createContext("/olaylar", this::olaylarIstegi);
            http.createContext("/islem", this::islemIstegi);
            havuz = Executors.newFixedThreadPool(3);
            http.setExecutor(havuz);
            http.start();
            getLogger().info("AuraKopru " + SURUM + " " + port + " portunda dinliyor.");
            getLogger().info("Botun .env dosyasina yaz:  KOPRU_URL=http://<sunucu-ip>:" + port + "   KOPRU_ANAHTAR=" + anahtar);
        } catch (IOException e) {
            getLogger().severe("Kopru portu acilamadi (" + port + "): " + e.getMessage() + " - config.yml icinden baska bir port sec.");
        }
        kuyruk.ekle("sunucu", "durum", "acildi");
    }

    @Override
    public void onDisable() {
        long id = kuyruk.ekle("sunucu", "durum", "kapandi");
        // Botun "kapandı" olayını alabilmesi için kısa bir süre bekle (bot bağlıysa)
        long bitis = System.currentTimeMillis() + 2500;
        while (System.currentTimeMillis() - sonBotIstegi < 10_000 && sonCekilen < id && System.currentTimeMillis() < bitis) {
            try { Thread.sleep(100); } catch (InterruptedException e) { break; }
        }
        if (http != null) http.stop(0);
        if (havuz != null) havuz.shutdownNow();
    }

    // ---------------- HTTP ----------------

    private boolean izinli(HttpExchange ex) throws IOException {
        List<String> ipler = getConfig().getStringList("izinli-ipler");
        String ip = ex.getRemoteAddress().getAddress().getHostAddress();
        if (ipler != null && !ipler.isEmpty() && !ipler.contains(ip)) { yanit(ex, 403, "{\"hata\":\"ip\"}"); return false; }
        if (!Araclar.esit(ex.getRequestHeaders().getFirst("X-Anahtar"), anahtar)) { yanit(ex, 401, "{\"hata\":\"anahtar\"}"); return false; }
        sonBotIstegi = System.currentTimeMillis();
        return true;
    }

    private static void yanit(HttpExchange ex, int kod, String json) throws IOException {
        byte[] b = json.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        ex.sendResponseHeaders(kod, b.length);
        try (OutputStream o = ex.getResponseBody()) { o.write(b); }
    }

    private void durumIstegi(HttpExchange ex) throws IOException {
        try {
            if (!izinli(ex)) return;
            String json;
            try {
                json = Bukkit.getScheduler().callSyncMethod(this, () -> {
                    StringBuilder s = new StringBuilder("{\"eklenti\":\"" + SURUM + "\",\"oturum\":\"" + oturum + "\",\"surum\":\"" + Araclar.kacis(Bukkit.getVersion()) + "\"");
                    s.append(",\"max\":").append(Bukkit.getMaxPlayers());
                    double tps = -1;
                    try { tps = Bukkit.getTPS()[0]; } catch (Throwable ignored) { /* Spigot: TPS yok */ }
                    s.append(",\"tps\":").append(String.format(java.util.Locale.ROOT, "%.2f", tps));
                    s.append(",\"oyuncular\":[");
                    boolean ilk = true;
                    for (Player p : Bukkit.getOnlinePlayers()) {
                        if (!ilk) s.append(',');
                        s.append("{\"ad\":\"").append(Araclar.kacis(p.getName())).append("\",\"uuid\":\"").append(p.getUniqueId()).append("\"}");
                        ilk = false;
                    }
                    return s.append("]}").toString();
                }).get(5, TimeUnit.SECONDS);
            } catch (Exception e) {
                yanit(ex, 503, "{\"hata\":\"sunucu mesgul\"}");
                return;
            }
            yanit(ex, 200, json);
        } finally {
            ex.close();
        }
    }

    private void olaylarIstegi(HttpExchange ex) throws IOException {
        try {
            if (!izinli(ex)) return;
            long son = 0;
            String q = ex.getRequestURI().getRawQuery();
            if (q != null) {
                String s = Araclar.form(q).get("son");
                try { son = s == null ? 0 : Long.parseLong(s); } catch (NumberFormatException ignored) { son = 0; }
            }
            sonCekilen = Math.max(sonCekilen, kuyruk.son());
            yanit(ex, 200, kuyruk.json(son, oturum));
        } finally {
            ex.close();
        }
    }

    private void islemIstegi(HttpExchange ex) throws IOException {
        try {
            if (!izinli(ex)) return;
            if (!"POST".equals(ex.getRequestMethod())) { yanit(ex, 405, "{\"hata\":\"POST\"}"); return; }
            String govde;
            try (InputStream in = ex.getRequestBody()) { govde = new String(in.readNBytes(16_384), StandardCharsets.UTF_8); }
            Map<String, String> f = Araclar.form(govde);
            String tur = f.getOrDefault("tur", "");
            switch (tur) {
                case "komut" -> {
                    String komut = f.getOrDefault("komut", "").replaceFirst("^/", "");
                    if (komut.isBlank()) { yanit(ex, 400, "{\"hata\":\"komut bos\"}"); return; }
                    boolean sonuc;
                    try {
                        sonuc = Bukkit.getScheduler().callSyncMethod(this, () -> Bukkit.dispatchCommand(Bukkit.getConsoleSender(), komut)).get(10, TimeUnit.SECONDS);
                    } catch (Exception e) {
                        yanit(ex, 500, "{\"hata\":\"" + Araclar.kacis(String.valueOf(e.getMessage())) + "\"}");
                        return;
                    }
                    getLogger().info("[Discord] konsol komutu: " + komut);
                    yanit(ex, 200, "{\"ok\":" + sonuc + "}");
                }
                case "mesaj" -> {
                    if (!getConfig().getBoolean("discord-sohbeti-oyuna", true)) { yanit(ex, 200, "{\"ok\":false}"); return; }
                    String metin = getConfig().getString("discord-bicim", "&9[Discord] &b{yazar}&7: &f{mesaj}")
                            .replace('&', '§').replace("{yazar}", Araclar.temiz(f.get("yazar"), 32)).replace("{mesaj}", Araclar.temiz(f.get("mesaj"), 256));
                    Bukkit.getScheduler().runTask(this, () -> {
                        for (Player p : Bukkit.getOnlinePlayers()) p.sendMessage(metin);
                        Bukkit.getConsoleSender().sendMessage(metin);
                    });
                    yanit(ex, 200, "{\"ok\":true}");
                }
                case "ozel" -> {
                    String hedef = f.getOrDefault("oyuncu", ""), metin = Araclar.temiz(f.get("mesaj"), 300);
                    Bukkit.getScheduler().runTask(this, () -> {
                        Player p = Bukkit.getPlayerExact(hedef);
                        if (p != null) p.sendMessage("§a[AuraCraft] §f" + metin);
                    });
                    yanit(ex, 200, "{\"ok\":true}");
                }
                case "davet" -> {
                    String d = Araclar.temiz(f.get("davet"), 100);
                    if (d.startsWith("https://discord.gg/") || d.startsWith("https://discord.com/invite/")) davet = d;
                    yanit(ex, 200, "{\"ok\":true}");
                }
                default -> yanit(ex, 400, "{\"hata\":\"bilinmeyen islem\"}");
            }
        } finally {
            ex.close();
        }
    }

    // ---------------- Oyun olayları ----------------

    @EventHandler(priority = EventPriority.MONITOR, ignoreCancelled = true)
    public void sohbet(AsyncPlayerChatEvent e) {
        if (!getConfig().getBoolean("oyun-sohbeti-discorda", true)) return;
        Player p = e.getPlayer();
        kuyruk.ekle("sohbet", "oyuncu", p.getName(), "uuid", p.getUniqueId().toString(), "mesaj", e.getMessage());
    }

    @EventHandler(priority = EventPriority.MONITOR)
    public void giris(PlayerJoinEvent e) {
        Player p = e.getPlayer();
        kuyruk.ekle("giris", "oyuncu", p.getName(), "uuid", p.getUniqueId().toString(), "ilk", p.hasPlayedBefore() ? "0" : "1", "sayi", String.valueOf(Bukkit.getOnlinePlayers().size()), "max", String.valueOf(Bukkit.getMaxPlayers()));
    }

    @EventHandler(priority = EventPriority.MONITOR)
    public void cikis(PlayerQuitEvent e) {
        Player p = e.getPlayer();
        kuyruk.ekle("cikis", "oyuncu", p.getName(), "uuid", p.getUniqueId().toString(), "sayi", String.valueOf(Math.max(0, Bukkit.getOnlinePlayers().size() - 1)), "max", String.valueOf(Bukkit.getMaxPlayers()));
    }

    @EventHandler(priority = EventPriority.MONITOR)
    public void olum(PlayerDeathEvent e) {
        if (!getConfig().getBoolean("olumleri-discorda", true)) return;
        Player p = e.getEntity();
        String mesaj = e.getDeathMessage();
        kuyruk.ekle("olum", "oyuncu", p.getName(), "uuid", p.getUniqueId().toString(), "mesaj", mesaj == null ? p.getName() + " öldü" : mesaj.replaceAll("§.", ""));
    }

    // ---------------- Komutlar ----------------

    @Override
    public boolean onCommand(CommandSender gonderen, Command komut, String etiket, String[] arg) {
        if (komut.getName().equalsIgnoreCase("discord")) {
            gonderen.sendMessage(davet == null || davet.isEmpty() ? "§a[AuraCraft] §fDiscord adresimiz yakında burada olacak." : "§a[AuraCraft] §fDiscord sunucumuz: §b" + davet);
            return true;
        }
        if (!(gonderen instanceof Player p)) { gonderen.sendMessage("Bu komut yalnizca oyunda kullanilabilir."); return true; }
        if (arg.length != 1) {
            p.sendMessage("§a[AuraCraft] §fKullanım: §e/bagla <kod>");
            p.sendMessage("§7Kodu Discord'da §f#hesap-bağla §7kanalından ya da §f/hesap bağla §7komutundan al.");
            return true;
        }
        String kod = arg[0].toUpperCase(java.util.Locale.ROOT);
        if (!Araclar.kodGecerli(kod)) { p.sendMessage("§c[AuraCraft] Kod 6 karakterli olmalı (harf ve rakam). Discord'daki kodu aynen yaz."); return true; }
        long simdi = System.currentTimeMillis(), son = baglaBekleme.getOrDefault(p.getUniqueId(), 0L);
        if (simdi - son < 10_000) { p.sendMessage("§c[AuraCraft] Biraz bekle, sonra tekrar dene."); return true; }
        baglaBekleme.put(p.getUniqueId(), simdi);
        kuyruk.ekle("bagla", "oyuncu", p.getName(), "uuid", p.getUniqueId().toString(), "kod", kod);
        if (simdi - sonBotIstegi > 30_000) p.sendMessage("§e[AuraCraft] Discord botu şu an bağlı görünmüyor; kodun bot bağlanınca işlenecek.");
        else p.sendMessage("§a[AuraCraft] §fKodun Discord'a iletildi, birkaç saniye içinde sonuç burada görünecek.");
        return true;
    }
}
