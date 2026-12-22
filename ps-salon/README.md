# 🎮 PS Salon Yönetim

PlayStation salonları için masaüstü uygulaması: masa/oda açma-kapama, saatlik ücret, adisyon (cips, içecek, çikolata, yiyecek… görselleriyle), hesap kapatma, fiş yazdırma, stok ve raporlar. İnternet gerektirmez; veriler bilgisayarınızda saklanır.

## Kurulum ve Çalıştırma (Windows)

1. [Node.js LTS](https://nodejs.org) kurun.
2. Bu klasördeki **`baslat.bat`** dosyasına çift tıklayın. (İlk açılışta gerekli paketleri kendisi indirir.)

Veya komut satırından:

```bash
npm install
npm start
```

### Hazır .exe ile (Node.js gerekmez)

**Kurulum sihirbazı (önerilen):** `PS-Salon-Yonetim-Kurulum-1.0.0.exe` dosyasına çift tıklayın → İleri → (Masaüstü kısayolu / otomatik başlatma seçenekleri) → Kur.
Yönetici izni istemez. Program, Başlat menüsüne ve "Program Ekle/Kaldır" listesine eklenir. Kaldırırken verileriniz **varsayılan olarak korunur**.
Yeni sürüm çıktığında yeni kurulum dosyasını aynı şekilde çalıştırmanız yeterli; masalar ve kayıtlar yerinde kalır.

**Taşınabilir:** `PS-Salon-Yonetim-Tasinabilir-1.0.0.exe` dosyasını istediğiniz klasöre (ör. Masaüstü) koyup çift tıklayın. Kurulum gerekmez.
Veriler exe'nin yanında değil, `%APPDATA%\PS Salon Yönetim` klasöründe saklanır; exe'yi taşımak veya yeni sürümle değiştirmek verileri etkilemez.

> İlk açılışta Windows "Windows kişisel bilgisayarınızı korudu" uyarısı verebilir (exe dijital imzalı olmadığı için). **Ek bilgi → Yine de çalıştır** deyin.

### .exe'yi kendiniz oluşturmak

```bash
npm install
npm run dist          # dist/ klasörüne taşınabilir (kurulumsuz) .exe
npm run dist:setup    # kurulum sihirbazlı .exe (Windows/Linux/macOS, wine gerekmez)
npm run dist:all      # ikisi birden
```

## Kolay kullanım

- Büyük yazılar ve büyük düğmeler. **Ayarlar → Yazı ve Düğme Boyutu** bölümünden *Normal / Büyük / Çok Büyük* seçilebilir (klavyede `Ctrl +` / `Ctrl −`).
- Masa açmak 3 adımda yapılır: **1. Hangi oyun? → 2. Kaç kişi? → 3. Ne kadar süre?** → **MASAYI AÇ**
- Açık masada ekranda yalnızca gerekenler görünür: süre, tutar, **Durdur**, **Süre Ekle**, ürün resimleri ve **HESABI KAPAT**. Seyrek kullanılan işlemler "Diğer işlemler" altında durur.

## Özellikler

### Oyunlar
- Her masada **hangi oyunun oynandığı** kapak resmiyle birlikte görünür (PES 2021, eFootball, FIFA 23, EA FC 25, NBA 2K25, Tekken 8, Mortal Kombat 11, UFC 5, GTA V, Call of Duty, Gran Turismo 7, F1 24, Minecraft…)
- Oyun sırasında **oyun değiştirilebilir**; oynanan tüm oyunlar fişe ve geçmişe yazılır
- **Gerçek oyun kapakları**: uygulama ilk açılışta (internet varsa) oyunların kapaklarını Steam mağazasından otomatik indirir ve kaydeder; sonra internetsiz de görünür
- **Oyunlar → 🌐 Kapakları İnternetten İndir**: kapağı olmayan tüm oyunlar için tekrar dener
- Oyuna tıklayıp **🌐 İnternetten Bul**: oyunu adıyla arar, çıkan kapaklardan doğrusunu seçersiniz
- Steam'de olmayan oyunlar (Fortnite, Gran Turismo 7, UFC 5, Minecraft) için **📷 Kapak Resmi Yükle** ile kendi resminizi seçin. Kapak bulunamazsa oyunun türüne göre çizilmiş hazır kapak gösterilir
- Raporlarda **en çok oynanan oyunlar**

### Sıra (bekleyen müşteriler)
- **Masaya sıra:** dolu bir masayı bekleyen müşteriyi o masanın sırasına ekleyin (ad, telefon, kişi sayısı, istediği oyun, not)
- **Genel sıra:** "Farketmez" diyen müşteri ilk boşalan masaya alınır
- Masalar ekranının üstünde sırada bekleyenler ve ne kadar süredir beklediği görünür; masa kartında "Sırada: Ahmet" yazar
- Masa boşalınca (hesap kapatma, iptal, taşıma) **sesli uyarı**: "Masa 1 boşaldı — sırada Ahmet" → tek tıkla masa onun kişi sayısı ve oyunuyla açılır, kişi sıradan düşer
- Sıra sayfasında öne alma, düzenleme, sıradan çıkarma, başka boş masaya oturtma

### Masalar / Odalar
- Masa/oda **ekleme, düzenleme, silme** (PS5, PS4, VIP Oda, Xbox, Simülatör…)
- Her masa için **saatlik ücret**: 1-2 kol ve 3-4 kol ayrı fiyat
- **Süresiz (açık masa)** veya **süreli** açma (30 dk, 1 saat, 2 saat, özel). Süre bitimine X dk kala uyarı, bitince **sesli alarm** ve yanıp sönen kart
- Canlı sayaç, anlık süre ücreti ve toplam tutar
- **Duraklat / devam et** (duraklatılan süre ücrete yansımaz)
- Oyun sırasında **kol sayısı değiştirme** — geçen süre eski fiyattan, kalan süre yeni fiyattan hesaplanır
- **Masa taşıma** (süre ve adisyon yeni masaya geçer)
- **Süre ekleme**, **başlangıç saatini düzeltme**, müşteri notu
- Ücret almadan **iptal** (ürünler stoğa geri döner)

### Adisyon / Ürünler
- Görselli ürün seçimi: kategoriler (İçecekler, Sıcak İçecekler, Atıştırmalık, Çikolata & Tatlı, Yiyecek)
- 26 hazır ürün + 26 hazır görsel; isterseniz **kendi ürün fotoğrafınızı yükleyin**
- Adet artır/azalt, kaldır
- **Stok takibi** (çay/tost gibi ürünlerde kapatılabilir), kritik stok uyarısı, hızlı stok girişi
- Kategori ekleme / yeniden adlandırma / sıralama

### Hesap Kapatma
- Süre ücreti + ürünler özeti
- **İndirim** (₺ veya %), tek tıkla **ikram**
- Ödeme: **Nakit, Kredi Kartı, Havale/EFT, Nakit+Kart (bölünmüş)**
- Alınan nakit → **para üstü** hesabı, hızlı tutar butonları
- **Fiş yazdırma** (58/80 mm termal yazıcıya uygun)

### Tezgah Satışı (F2)
Masa açmadan doğrudan ürün satışı.

### Raporlar
- Bugün / Dün / Bu hafta / Bu ay / Geçen ay / Tümü / Özel tarih aralığı
- Toplam ciro, oyun geliri, ürün geliri, indirimler, nakit/kart/havale dağılımı
- Masa bazında gelir, saatlere göre ciro grafiği, kategori satışları, en çok satan ürünler, günlük döküm
- **Gün sonu raporu yazdırma**, Excel'e (CSV) aktarma

### Hesap Geçmişi
Tüm kapanmış hesaplar, arama, detay, fişi tekrar yazdırma, kayıt silme, CSV.

### Ayarlar
- Salon adı, adres, telefon, fiş alt yazısı, para birimi
- **Süre yuvarlama** (başlanan her 5/10/15/30/60 dk tam sayılır), **minimum ücret süresi**, **tutar yuvarlama**
- Alarm, kritik stok seviyesi, otomatik fiş yazdırma
- Yedeği dışa aktar / geri yükle, geçmişi temizle, tümünü sıfırla

## ⚡ Elektrik kesintisine karşı koruma

- **Masalar kaybolmaz:** Her işlem anında diske yazılır (diske zorla işlenir). Elektrik gidip gelince program açıldığında açık masalar, süreleri, adisyonları ve sıra kaldığı yerden devam eder.
- **Kesinti süresi ücrete yazılmaz:** Program açılınca kaç dakika kapalı kalındığını hesaplar ve sorar: *"Program 16:27–17:07 arası 40 dk kapalı kaldı. Bu süre ücretlendirilmesin mi?"* Her masanın eski ve yeni ücreti gösterilir; masa masa seçilebilir. Düşülen süre fişte ve hesap geçmişinde *"Elektrik kesintisi (ücretsiz)"* olarak yazar. (Ayarlar'dan "sormadan düş" veya "hiç düşme" seçilebilir.)
- **Dosya bozulmasına karşı:** Kayıt yazılırken elektrik giderse bir önceki sağlam kopyadan (`veri.json.bak`) otomatik kurtarılır. Ayrıca her 10 dakikada bir anlık yedek (son 2 saat) ve her gün bir günlük yedek (son 30 gün) alınır.
- **Otomatik başlama:** Bilgisayar açılınca program kendiliğinden açılır (Ayarlar'dan kapatılabilir). BIOS'ta *"Restore on AC Power Loss / AC Power Recovery = Power On"* ayarı açılırsa elektrik gelince bilgisayar da kendiliğinden açılır.
- Program yanlışlıkla iki kez açılamaz (iki pencere aynı dosyayı bozmasın diye).
- **Öneri:** Kasa bilgisayarına küçük bir **UPS (kesintisiz güç kaynağı)** takılırsa kesinti anında bile program çalışmaya devam eder.

## Veriler nerede?

`%APPDATA%\PS Salon Yönetim\veri.json` — her gün `yedekler` klasörüne otomatik yedek alınır (son 30 gün). Uygulama kapansa bile açık masaların süresi kaldığı yerden devam eder.

## Kısayollar

| Tuş | İşlev |
|-----|-------|
| `F2` | Tezgah satışı |
| `Esc` | Pencere / masa panelini kapat |
