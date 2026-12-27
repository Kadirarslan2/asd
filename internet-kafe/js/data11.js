// VOLTKAN Donanım mağazası verileri: yerleşim, müşteri türleri, sohbet, ilan, onarım talepleri.
export const YER = { kapi:[2.65, 3.35], dis:[2.65, 4.9], kasa:[2.9, -1.75], satici:[3.0, -3.15], paket:[-3.55, -4.45], sol:-3.75, sag:3.75, on:2.85, arka:-1.35 };
// raf gözleri: x, y, z, bakış yönü
export const GOZ = [[-4.68, 1.02, -2.4], [-4.68, 1.02, -.8], [-4.68, 1.02, .8], [-4.68, 1.02, 2.4], [-4.68, 1.86, -2.4], [-4.68, 1.86, -.8], [-4.68, 1.86, .8], [-4.68, 1.86, 2.4], [4.68, 1.02, .1], [4.68, 1.02, 1.7], [4.68, 1.86, .1], [4.68, 1.86, 1.7]];
export const MGL = {
  raf:{ ad:'Sergi rafı', l:[['Dört göz', 0], ['Sekiz göz', 6500], ['On iki göz, spot ışıklı', 15000]] },
  tabela:{ ad:'Tabela ve vitrin', l:[['Bez afiş', 0], ['Işıklı tabela', 5200], ['Dev ekranlı vitrin', 18000]] },
  tezgah:{ ad:'Test istasyonu', l:[['Temel', 0], ['Termal kamera', 7800], ['Sıvı azot kiti', 24000]] },
};
export const RAFN = [4, 8, 12];
export const RGB = [['yok', 'Sade', '#3a3f4a', 0], ['turkuaz', 'Turkuaz', '#18d5e6', 1], ['kirmizi', 'Kızıl', '#ff2a2a', 1], ['mor', 'Mor', '#a43cff', 1], ['yesil', 'Zümrüt', '#23e07a', 1], ['gok', 'Gökkuşağı', 'gok', 1]];
export const IST = {
  oyun:{ ad:'Oyuncu', d:['Akşama turnuva var, takılmasın yeter.', 'Yeni çıkan oyunu en yüksekte açacak bir şey lazım.', 'Eskisi hamam gibi ısınıyordu, bundan emin misin?'], rgb:1.05, sc:[2.2, 1] },
  yayin:{ ad:'Yayıncı', d:['Hem oynayıp hem yayın yapacağım, kaldırır mı?', 'Arkada ışıkları görünsün, yayında havalı dursun.'], rgb:1.1, sc:[3, 1.1] },
  ofis:{ ad:'Ofis', d:['Muhasebe programı açılsın, ses yapmasın.', 'Işıklı falan olmasın, müşteri geliyor bize.'], rgb:.94, sc:[1, .55] },
  cizim:{ ad:'Mimar', d:['Render alacağım, işlemcisi sağlam olsun.', 'Teslimim var, bugün götürmem lazım.'], rgb:1, sc:[3, 1.05] },
  veli:{ ad:'Veli', d:['Oğlan ders için diyor ama ben biliyorum.', 'Karne hediyesi. Üstüme gelmeyin, bütçe belli.'], rgb:1, sc:[1.4, .7] },
};
export const TUR = {
  tam:{ w:2.2, m:['Fiyat uygun, alıyorum. Kargo bugün çıkar mı?', 'Tamamdır, ödemeyi yaptım sayılır.'], ilk:1, mx:1.06, sab:3 },
  indirim:{ w:4, m:['Son ne olur?', 'Nakit alırsam kaç olur abi?', 'Biraz kırarsan hemen alacağım.', 'Aynısı başka yerde daha ucuz ama puanın iyi.'], ilk:.86, mx:.99, sab:4 },
  ogrenci:{ w:2, m:['Merhaba, öğrenciyim. Bursum yattı, bir güzellik yapar mısınız?', 'Yurtta kalıyorum, bu bütçeyle bunu bulamam. Lütfen.'], ilk:.8, mx:.93, sab:3 },
  olu:{ w:1.6, m:['Yarısına bırakır mısın? Hemen gelirim.', 'Abi bu para etmez, bana ver kurtul.'], ilk:.52, mx:.74, sab:3 },
  takas:{ w:1.3, m:['Üstüne bir ekran kartı versem?', 'Bende sağlam bir işlemci var, artı para. Takas düşünür müsün?'], ilk:.72, mx:.86, sab:3 },
  sahte:{ w:1, m:['Parayı gönderdim, dekont ekte. Kargoyu hemen çıkar, acelem var!', 'Uygulama dışından ödedim, komisyon ödemeyelim. Kargola hemen.'], ilk:1.05, mx:1.05, sab:2 },
};
export const CVP = {
  kabul:['Anlaştık, hayırlı olsun!', 'Tamam, aldım gitti.', 'İyi pazarlıkçısın. Kabul.'], art:['{n} diyelim, el sıkışalım.', 'Benden {n} çıkar.', 'Orta yolu bulalım: {n}.', 'Son teklifim {n} olsun.'],
  git:['Yok, o fiyata olmaz. Kolay gelsin.', 'Bir düşüneyim ben. (Düşünmeyecek.)', 'Çok istiyorsun. İyi günler.'], pahali:['Oha! O fiyata iki tane alırım.', 'Şaka mı bu?'], hediye:['Hediye fare mi? Bak bu olur.', 'Aa, eli açık esnaf. Biraz daha çıkabilirim.'], goster:['Vay, sıcaklık bu kadar mı? Güzelmiş.', 'Tamam, akıcı çalışıyor. Etkilendim.'],
};
export const YRM = { 5:['Kutudan jilet gibi çıktı, ilk açılışta çalıştı.', 'Paketleme efsane, köşesi bile çizilmemiş.', 'Kablo düzenini görünce duygulandım.'], 4:['Güzel sistem, kargo biraz sallanmış.', 'Dediği gibi çıktı.'], 3:['Geç kargoladı ama ürün sağlam.', 'İdare eder, fiyatı biraz yüksekti.'], 1:['Günlerce bekledim, kargo hâlâ yok!', 'Paketsiz göndermiş, içinden vida sesi geliyor.'] };
export const SEHIR = ['İzmir', 'Ankara', 'Bursa', 'Trabzon', 'Antalya', 'Eskişehir', 'Van', 'Gaziantep', 'Samsun', 'Kayseri', 'Muğla', 'Edirne', 'Diyarbakır', 'Konya'];
export const TALEP = ['Bizim buralarda bakacak kimse yok, sana güveniyorum.', 'Yorumlarını okudum, bir de sen bak.', 'Üç yere götürdüm, üçü de başka şey söyledi.', 'Kargoda sallanmasın diye battaniyeye sardım.', 'İçinde bitirme ödevim var, nazik davran lütfen.', 'Babamın eski bilgisayarı, manevi değeri var.'];
export const SATICI = [{ ad:'Pınar', look:'Female_Adult_14', sk:1, u:320 }, { ad:'Okan', look:'Male_Adult_08', sk:2, u:520 }, { ad:'Seda', look:'Female_Adult_12', sk:3, u:820 }];
export const SADI = ['Volt', 'Kartal', 'Şimşek', 'Bozkurt', 'Zümrüt', 'Meteor', 'Karayel', 'Anka', 'Yıldırım', 'Poyraz', 'Tufan', 'Nebula', 'Demir', 'Hilal', 'Kasırga'];
