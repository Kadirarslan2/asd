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
