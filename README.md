# AuraCraft Discord Botu

**auracraft.net.tr** Minecraft sunucusunun Discord botu. Tek komutla tüm Discord sunucusunu kurar; resimli kartlar, butonlar ve menülerle çalışır. AuraCraft survival paketiyle (Paper) konsol bağlantısı (RCON) üzerinden konuşur.

![logo](assets/logo.png)

## Kurulum (Windows)

1. **Node.js kur:** [nodejs.org](https://nodejs.org) → LTS sürümü (22.13 veya üstü).
2. **Botu oluştur:** [discord.com/developers/applications](https://discord.com/developers/applications) → New Application → **Bot** sekmesi:
   - **Reset Token** ile token'ı kopyala.
   - **Server Members Intent** ve **Message Content Intent**'i aç. Açmazsan bot giriş yapamaz.
3. **Sunucuna ekle:** OAuth2 → URL Generator → `bot` ve `applications.commands` kutuları, yetkilerden **Administrator**. Çıkan linki aç.
4. **`baslat.bat` dosyasına çift tıkla.** İlk açılışta `.env` dosyasını oluşturup Not Defteri'nde açar:
   - `DISCORD_TOKEN=` sonuna token'ı yapıştır.
   - `GUILD_ID=` sonuna Discord sunucu ID'ni yaz (Ayarlar → Gelişmiş → Geliştirici Modu; sunucuya sağ tık → Sunucu ID'sini Kopyala).
   - AuraKöprü bilgilerini de gir (aşağıda). Kaydet, `baslat.bat`'ı tekrar aç.
5. **Discord'da `/kurulum` yaz.** Roller, kategoriler, kanallar ve paneller kurulur.
6. **Sunucu Ayarları → Roller'den botun rolünü en üste taşı.** Yoksa rol veremez.

Linux/VDS: `bash baslat.sh` (ilk çalıştırmada `.env` oluşturur; doldurup tekrar çalıştır). Bot 7/24 açık kalsın istiyorsan VDS'te çalıştır.

## Sunucuyla bağlantı: AuraKöprü eklentisi (önerilen)

Bot ile **auracraft.net.tr** sunucusunu birbirine bağlayan küçük bir Paper eklentisi. ZIP içinde hazır: **`eklenti/AuraKopru.jar`**.

1. `AuraKopru.jar` dosyasını Minecraft sunucusunun `plugins` klasörüne at, sunucuyu yeniden başlat.
2. Sunucu konsolunda şu satırı göreceksin:
   ```
   Botun .env dosyasina yaz:  KOPRU_URL=http://<sunucu-ip>:8765   KOPRU_ANAHTAR=3f9a...
   ```
3. Botun `.env` dosyasına yaz (`<sunucu-ip>` yerine sunucunun IP'si; bot ile sunucu aynı makinedeyse `127.0.0.1`):
   ```
   KOPRU_URL=http://SUNUCU-IP:8765
   KOPRU_ANAHTAR=3f9a...
   ```
4. Sunucu sağlayıcında/güvenlik duvarında **8765** portunu aç (bot başka makinedeyse). Sağlayıcın yalnızca belirli portlara izin veriyorsa `plugins/AuraKopru/config.yml` içinden `port`u değiştir. Güvenlik için `izinli-ipler` listesine botun IP'sini yazabilirsin.
5. Botu yeniden başlat, Discord'da `/köprü` yaz: "AuraKöprü bağlı" görmelisin.

**Köprüyle gelenler:**
- **Hesap eşleme:** Discord'da **Hesabımı bağla** → 6 haneli kod → oyunda `/bagla KOD`. Hesap UUID ile doğrulanır; rol, coin ve oyun içi ödül verilir. Oyunda olman gerekmeden kod alınır.
- **🎮・oyun-sohbeti kanalı:** oyundaki sohbet Discord'a oyuncunun adı ve kafasıyla düşer; kanala yazılanlar oyunda `[Discord]` olarak görünür.
- Giriş/çıkış (ilk kez katılanlara özel), ölüm ve **sunucu açıldı/kapandı** bildirimleri anında.
- **Oyun süresi:** bağlı hesaplar oynadıkça süre sayılır, dakika başına 1 coin (oturum başına en fazla 180); `/sıralama tür:Oyun süresi`.
- Oyunda `/discord` komutu davet bağlantısını gösterir (bot kendisi oluşturur).
- Ödüller, market teslimatı, whitelist ve oyun içi yönetim komutları RCON olmadan da çalışır.

Eklentinin ayarları `plugins/AuraKopru/config.yml` dosyasında: sohbet köprüsünü, ölüm bildirimlerini açıp kapatabilir, Discord mesajlarının oyundaki biçimini değiştirebilirsin. Kaynak kodu `eklenti/AuraKopru/` klasöründe; yeniden derlemek için `bash eklenti/AuraKopru/derle.sh` (Java 17+).

### Hesap bağlama "doğrulanmadı" diyorsa

Bu, botun Minecraft sunucusuna henüz bağlanamadığı anlamına gelir. Discord'da **`/teşhis`** yaz; AuraKöprü ve RCON satırları neyin eksik olduğunu söyler.

| `/teşhis` ne diyor | Çözüm |
|---|---|
| AuraKöprü bağlı değil, RCON ayarlı değil | `.env`'e `KOPRU_URL` + `KOPRU_ANAHTAR` (önerilen) ya da RCON bilgilerini yaz, **botu kapatıp yeniden aç** (.env yalnızca açılışta okunur) |
| AuraKöprü anahtarı yanlış | Sunucudaki `plugins/AuraKopru/config.yml` → `anahtar` ile `.env` → `KOPRU_ANAHTAR` birebir aynı olmalı (boşluk olmadan) |
| AuraKöprü'ye ulaşılamadı | Eklenti kurulu ve sunucu açık mı? Bot başka makinedeyse 8765 portu açık mı? Bot ile sunucu aynı makinedeyse `KOPRU_URL=http://127.0.0.1:8765` yaz |
| RCON şifresi yanlış | `server.properties` → `rcon.password` ile `.env` → `MC_RCON_PASSWORD` aynı olmalı |
| RCON bağlantısı kurulamadı (ECONNREFUSED / zaman aşımı) | `enable-rcon=true` yapıp **sunucuyu yeniden başlat**; `MC_RCON_HOST` doğru mu (aynı makinedeyse `127.0.0.1`); port güvenlik duvarında açık mı. Birçok hazır hosting RCON'a izin vermez: o zaman AuraKöprü kullan |

## RCON (isteğe bağlı)

AuraKöprü kuruluysa RCON gerekmez. Köprü kuramıyorsan ya da konsol komutlarının çıktısını görmek istiyorsan RCON'u da açabilirsin. Minecraft sunucusunun `server.properties` dosyasında:
```
enable-rcon=true
rcon.port=25575
rcon.password=GucluBirSifre
```
Sunucuyu yeniden başlat, sonra botun `.env` dosyasına yaz:
```
MC_RCON_HOST=sunucu-ip
MC_RCON_PORT=25575
MC_RCON_PASSWORD=GucluBirSifre
```
Bot ile Minecraft aynı makinedeyse `MC_RCON_HOST=127.0.0.1` yaz ve RCON portunu güvenlik duvarında dışarıya **açma**.

## Hesap bağlama ve ödül

**AuraKöprü kuruluysa:** **🔗・hesap-bağla** kanalında **Hesabımı bağla** → kod al → oyunda `/bagla KOD`.

**Yalnızca RCON varsa:**
1. Oyuncu `auracraft.net.tr`'ye girer.
2. Discord'da **Hesabımı bağla** butonuna basıp Minecraft adını yazar.
3. Bot oyunda yalnızca o oyuncuya görünen 6 haneli kod gönderir; oyuncu kodu **Kodu gir** butonuna yazar.

Her iki yolda da:
- Hesap doğrulanır: **🔗 Hesap Bağlı** rolü, **1.000 coin** ve **oyun içi ödül** (3 elmas, 2 altın elma, 16 tecrübe şişesi) verilir.

Ödül her Minecraft hesabı ve her Discord üyesi için **bir kez** verilir; ayırıp tekrar bağlamak ödül kazandırmaz. Ödülleri `/hesap-ayar` ile değiştir:
- `/hesap-ayar para miktar:2000`
- `/hesap-ayar komut-ekle komut:give {oyuncu} minecraft:diamond 5`
- AuraCraft eklentisinin para ya da sandık anahtarı veren bir konsol komutu varsa onu da ekleyebilirsin (`{oyuncu}` yerine oyuncunun adı yazılır).
- `/hesap-ayar isim-eşitle açık:True` → Discord takma adı Minecraft adı olur.

RCON ayarlı değilse hesap "doğrulanmamış" bağlanır ve ödül verilmez.

## Yetkili ekibi

| Rütbe | Neler yapabilir |
|---|---|
| 🌱 **Deneme Rehber** | Uyarı, 30 dakikaya kadar susturma, sicil ve not, şikayetlerle ilgilenme, mesai |
| 🧭 **Rehber** | + 2 saate kadar susturma, atma, toplu mesaj silme, oyundan atma |
| 💬 **Discord Yetkilisi** | + 1 güne kadar susturma, jail, kanal kilidi/yavaş mod, whitelist |
| ⚔️ **Moderatör** | + 7 güne kadar susturma, **7 güne kadar süreli ban**, yasak kaldırma, oyun banı, oyuna duyuru |
| 🛡️ **Yönetici** | + kalıcı ban, 28 güne kadar susturma, rütbe ve VIP verme, yetkili başvurusu onayı |
| 👑 **Kurucu** | Her şey. Kurucu rütbesini yalnızca sunucu sahibi verebilir |

- `/yetkili ver üye rütbe` — rütbeyi verir; hesabı doğrulanmışsa **oyunda da** AuraCraft eklentisine `yetki ver <oyuncu> <rütbe>` gönderir. Terfiler resimli kartla **📣・yetkili-duyuru** kanalına düşer
- `/yetkili al`, `/yetkili liste` (resimli kadro), `/yetkili profil` (işlem sayıları, mesai süresi, rütbe geçmişi), `/yetkili istatistik` (haftalık/aylık performans), `/yetkili rütbeler`
- `/mesai` — göreve başla/bitir; **🟢 Görevde** rolü verilir, süre sayılır
- **👮・yetkili-kadrosu** kanalında kadro panosu kendiliğinden güncellenir
- **Yetkili başvurusu:** **📝・yetkili-başvurusu** kanalındaki form; kabul edilince Deneme Rehber olunur
- `/sicil` (tüm ceza geçmişi ve risk durumu), `/not` (yalnızca yetkililerin gördüğü notlar)
- Herkes `/şikayet` ile ya da bir mesaja **sağ tık → Uygulamalar → Mesajı şikayet et** ile şikayette bulunabilir; şikayetler **🚨・şikayetler** kanalına düşer

Oyun içi rütbe komutları tahmine dayalıdır (`kurucu`, `admin`, `moderator`, `rehber`, `deneme-rehber`). Eklentideki rütbe adları farklıysa `/yetkili-ayar oyun-komutu` ile düzelt; sunucunun yanıtı mod-log kanalına yazılır.

## VIP

**✨ VIP · ⭐ VIP+ · 💠 MVP · 💎 MVP+** → 1.25x / 1.5x / 1.75x / 2x XP ve günlük ödül, özel renkli rol.
- `/vip ver üye paket süre` (Yönetici) — süreli ya da `kalıcı`; aynı paket verilirse süre uzar. Bitmesine 3 gün kala hatırlatılır, bitince otomatik düşer
- `/vip ayarla` — paket verilince/bitince oyunda çalışacak konsol komutu (örn. `lp user {oyuncu} parent add vip`)
- `/vip bilgi`, `/vip durum`, `/vip liste`
- **Sunucu takviyecileri (boost)** 1.25x XP ve 30 günde bir 2.500 coin alır; teşekkür kartı paylaşılır

## `/kurulum` ne kurar?

- **Yetkili rolleri:** 👑 Kurucu, 🛡️ Yönetici, ⚔️ Moderatör, 💬 Discord Yetkilisi, 🧭 Rehber, 🌱 Deneme Rehber, 🛡️ Yetkili Ekibi, 🟢 Görevde
- **VIP rolleri:** 💎 MVP+, 💠 MVP, ⭐ VIP+, ✨ VIP
- **Diğer roller:** 🔗 Hesap Bağlı, Üye, Oyuncu, Cezalı ve seviye rütbeleri (Odun → Taş → Demir → Altın → Elmas → Netherite)
- **📢 Bilgi:** kurallar (kabul butonlu), duyurular, sunucu-durumu (canlı panel), hoş-geldin, başvuru, hesap-bağla, yetkili-kadrosu, vip-avantajları, yetkili-başvurusu
- **💬 Topluluk:** sohbet, oyun-sohbeti (köprü), ekran-görüntüleri, bot-komut, seviye, öneriler, yıldızlar, sayı-sayma, kelime-oyunu
- **🔊 Ses:** ➕ Oda Oluştur, Genel Sohbet, Müzik
- **🎫 Destek:** konu seçmeli talep paneli
- **🛡️ Yetkili:** mod-log, başvurular, yetkili-sohbet, yetkili-duyuru, şikayetler, yetkili-başvuruları, cezalı, 🎙️ Yetkili Toplantı
- **Market:** oyun içine teslim edilen hazır ürünler (elmas, altın elma, tecrübe şişesi, demir, yemek, roket)

`/kurulum` istediğin kadar çalıştırılabilir:
- Var olan kanal ve rolleri (adından da) tanır, **yalnızca eksikleri** ekler; panelleri tekrar göndermez.
- Önceki kurulumlardan kalan **kopyaları temizler**: boş kopya kanalları ve kopya rolleri siler (kopya roldeki üyeler asıl role aktarılır). İçinde üye mesajı olan kopya kanallara dokunmaz, sana listeler.
- `/kurulum sıfırla:True` → onay sorar; kurulumun bütün kanallarını (kopyalarıyla) silip baştan kurar. Roller, rütbeler, seviye/para ve hesap bağlantıları korunur.

Veritabanı `C:\Users\<kullanıcı>\AuraCraftBot\bot.sqlite` dosyasındadır; botu yeni bir klasöre çıkarsan da ayarlar ve veriler kaybolmaz. (Eski sürümden kalan `data` klasörü varsa o kullanılmaya devam eder.)

## Özellikler

### ⛏️ Minecraft
- `/sunucu` — canlı durum kartı: oyuncu sayısı, sürüm, gecikme, rekor. Canlı panel her dakika güncellenir; sunucu kapanınca/açılınca bildirim düşer; botun durum yazısında oyuncu sayısı görünür
- `/oyuncular` — şu an oyunda olanlar, hesabı bağlıysa Discord etiketiyle
- `/ip`, `/oy`, `/skin`, `/hesap`
- **Başvuru sistemi:** form → yetkili kanalı → Onayla/Reddet; onayda Oyuncu rolü, whitelist ve özel mesaj

### 🎮 Discord'dan oyun yönetimi (AuraKöprü ya da RCON)
- `/oyun at | ban | ban-kaldır | whitelist-ekle | whitelist-sil | duyur`
- `/ban oyundan-da:True` → Discord'dan banlanan üyenin bağlı Minecraft hesabı oyundan da banlanır
- `/duyuru oyuna-da:True` → duyuru oyundaki herkese de gider
- `/mc rcon` → konsol komutu (yalnızca Yönetici). Her işlem mod-log kanalına yazılır

### 🔊 Özel odalar
**➕ Oda Oluştur** kanalına giren üyeye kendi odası açılır ve oraya taşınır. Odanın sohbetine resimli kontrol paneli düşer: kilitle, gizle, limit, isim, üyeye izin ver, at, devret. Sahip çıkınca oda sıradaki kişiye geçer; boşalınca silinir. Açılamazsa sebebi mod-log kanalına yazılır.

### 📈 Seviye ve ekonomi
- Mesaj ve ses XP'si, resimli `/profil` (Minecraft kafasıyla) ve `/sıralama`, seviye atlama kartları, otomatik rütbe rolleri
- Günlük görevler, 18 başarım, haftalık karne
- `/günlük`, `/çalış`, `/gönder`, `/market` (Discord rolü ya da oyun içi eşya), `/kumar`, klanlar

### 🛡️ Moderasyon ve topluluk
- Ban (süreli/kalıcı), kick, sustur, uyarı (3/5/7'de otomatik ceza), jail, toplu silme, kilit, yavaş mod, yasak kaldırma; her ceza sicile işlenir
- Otomod: spam, davet/link, yasaklı kelime, büyük harf, toplu etiket, baskın koruması
- Destek talepleri (dökümlü), çekiliş, anket, öneri, yıldız panosu, rol paneli, `/duyuru`
- Müzik (`/müzik çal`, `/müzik radyo`), Minecraft bilgi yarışması, düello, nişan antrenmanı, sayı sayma, kelime zinciri

Tüm komutlar için `/yardım`.

## Sorun giderme

| Belirti | Çözüm |
|---|---|
| `/köprü` bağlantı hatası veriyor | Hata mesajı sebebi söyler: anahtar yanlışsa `config.yml` → `anahtar` ile `.env` → `KOPRU_ANAHTAR` aynı olmalı; ulaşılamıyorsa port kapalı ya da IP yanlış |
| "Node.js is only supported on Windows 10, Windows Server 2016, or higher" | Eski Windows (8.1 / Server 2012 R2). Yeni `baslat.bat` bu kontrolü kendisi atlar. Yine açılmazsa: **Node.js 22 LTS** kur (24 değil), `node_modules` klasörünü silip `baslat.bat`'ı tekrar aç. O da olmazsa botu Minecraft sunucusunun makinesinde `bash baslat.sh` ile çalıştır ya da Windows Server 2019/2022 kullan |
| "Resim kütüphanesi yüklenemedi" | [Visual C++ 2015-2022 Redistributable (x64)](https://aka.ms/vs/17/release/vc_redist.x64.exe) kur, `node_modules`'ü silip tekrar aç |
| Bir şey çalışmıyor | Discord'da **`/teşhis`** yaz: komutları, yetkileri, Minecraft bağlantısını ve RCON'u tek tek kontrol eder |
| Sunucu kapalı görünüyor ama açık | Bot ile Minecraft aynı bilgisayardaysa `.env`'e `MC_SORGU_ADRES=127.0.0.1:25565` yaz (modemler kendi dış adresine bağlanmaya çoğu zaman izin vermez). RCON ayarlıysa bot sunucuyu oradan da görür |
| Komut tıklayınca "uygulama yanıt vermedi" | Eski sürümün komutları kalmış olabilir: bot açılışta onları siler; Discord'da **Ctrl+R** ile listeyi yenile |
| "Used disallowed intents" / giriş yapamadı | Developer Portal → Bot → iki intent'i aç |
| Komutlar görünmüyor | `.env` içinde `GUILD_ID` doğru mu? Botu `applications.commands` kapsamıyla ekledin mi? |
| Hesap bağlarken "doğrulanmadı" diyor | RCON ayarlı değil; `.env`'e RCON bilgilerini gir, botu yeniden başlat |
| "Önce oyuna gir" diyor | Kod oyunda gönderilir; o adla sunucuda çevrimiçi ol |
| Özel oda açılmıyor | Mod-log kanalına sebep yazılır. Botta **Kanalları Yönet**, **Üyeleri Taşı**, **Rolleri Yönet** olmalı |
| Rol verilmiyor | Bot rolünü rol listesinde en üste taşı (yetkili ve VIP rollerinin de üstünde olmalı) |
| Yetkili komutu "rütbe gerekir" diyor | `/yetkili ver` ile rütbe ver. Moderasyon artık Discord izinlerine değil yetkili rütbesine bakar |

## Geliştirme
```
npm test                     # sahte Discord, Minecraft ve RCON sunucularıyla testler
node test/kart-onizleme.js   # resim kartlarını data/onizleme klasörüne çizer
```
