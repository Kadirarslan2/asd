# NEON VARDİYA

Marka ve yapımcı adı: VOLTKAN.

Birinci şahıs, 3B, Türkçe internet kafe simülatörü. Klavye ve fareyle oynanır.

Çalıştırmak için Windows'ta `baslat.bat` dosyasına çift tıkla, ek program gerekmez. Başka sistemlerde `node sunucu.mjs` ve ardından http://localhost:8123.

Klasörler: `js/sim*.js` oyun kuralları, `js/world.js` salon, `js/mahalle.js` sokak ve hava, `js/dukkanic.js` sokaktaki dükkânların içi, `js/sokak.js` dükkân ziyaretleri, `js/para.js` kasa, banknot ve bozuk paralar, `js/atolye.js` tamir atölyesi, `js/pc*.js` ofis bilgisayarı uygulamaları, `js/mutfak.js` mutfak ve yiyecek modelleri, `js/ui*.js` paneller. Menü, depo, gelişim ağacı ve doku paketleri `js/data5.js` içinde tanımlı, kuralları `js/sim5.js` içinde. Kendi oturan müşteri, otomatik ödeme, bilgisayar sınıfları, tarife ve yüzdelik yetenekler `js/data8.js` ile `js/sim8.js` içinde. `assets/tex/*_n.webp` dosyalarının alfa kanalında kabartma yüksekliği durur.

Grafik ağır gelirse Panel, Ayarlar bölümünden kalite düşürülebilir. Kumar uygulamaları yalnız oyun parası kullanır.
