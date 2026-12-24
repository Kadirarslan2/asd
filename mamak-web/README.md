# Mamak web sitesi satış aracı

Mamak'ta web sitesi görünmeyen işletmeleri bulur, her birine sektörüne göre taslak site üretir ve WhatsApp mesajlarını tek tek göndermek için panel oluşturur.

```
pip install pyarrow shapely && mkdir -p veri
python3 1_veri_cek.py   # Overture Maps açık verisi -> veri/mamak.json
python3 2_ele.py        # eleme, sektör, öncelik -> veri/adaylar.json
node 3_uret.js          # cikti/panel.html, cikti/siteler/, cikti/isletmeler.csv
```

`veri/` ve `cikti/` kişisel telefon numaraları içerir; `.gitignore` ile depoya girmez.
Taslak siteler `noindex` işaretlidir ve resmî site olmadıklarını yazar. İşletme onay vermeden yayınlamayın.

Veri: Overture Maps Foundation (CDLA-Permissive-2.0 ve kaynak lisansları).
Fotoğraflar: Unsplash, örnek amaçlı ve internetten yüklenir; satışta işletmenin kendi fotoğraflarıyla değiştirin.

## Çalışan örnekler
- `dugun.js`: düğün salonlarına özel site (ışıklar, tarih takvimi, masa planı, teklif hesabı, davetiye). Fiyatlar `VERI` içinde, doluluk `hal()` içinde örnektir.
- `islev.js`: diğer sektörlerin araçları (randevu, masa ayırma, sepet, fiyat hesabı, ilan ve kredi, ders programı, alyans, beden).
- `node video.js <işletme-id>`: `cikti/video/` içine 25 saniyelik tanıtım videosu yazar. `3_uret.js` `cikti/` klasörünü baştan kurar; videoları ondan sonra üretin.
- `cikti/ornek-dugun/`: müşteriye link olarak gönderilecek bağımsız örnek.
- Siteler sunucusuzdur: istekler WhatsApp mesajı olarak gelir, takvimdeki doluluk elle güncellenir.
