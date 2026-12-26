// Atölye, ofis bilgisayarı, zorluk ve rakip içeriği.
export const SLOTS = {
  psu:  { ad:'Güç kaynağı', base:520, scr:2, names:['Volta 420', 'Volta 540', 'Akım 660', 'Akım 780', 'Santral 900', 'Santral 1020', 'Reaktör 1140', 'Reaktör 1260'] },
  mb:   { ad:'Anakart', base:680, scr:4, names:['Temel K1', 'Temel K1 Plus', 'Zemin K2', 'Zemin K2 Pro', 'Kale K3', 'Kale K3 Pro', 'Taht K4', 'Taht K4 Pro'] },
  cpu:  { ad:'İşlemci', base:760, scr:0, names:['Kıvılcım 2', 'Kıvılcım 4', 'Kartal 6', 'Kartal 8', 'Şahin 10', 'Şahin 12', 'Anka 16', 'Anka 24'] },
  cool: { ad:'İşlemci soğutucusu', base:240, scr:2, names:['Meltem', 'Meltem 2', 'Poyraz', 'Poyraz 2', 'Karayel', 'Karayel 2', 'Kutup', 'Kutup 2'] },
  ram1: { ad:'Bellek 1', kind:'ram', base:260, scr:0 }, ram2: { ad:'Bellek 2', kind:'ram', base:260, scr:0 },
  ram:  { ad:'Bellek', base:260, shop:true, names:['Anı 4 GB K1', 'Anı 8 GB K1', 'Anı 8 GB K2', 'Anı 16 GB K2', 'Hafıza 16 GB K3', 'Hafıza 32 GB K3', 'Hafıza 48 GB K4', 'Hafıza 64 GB K4'] },
  gpu:  { ad:'Ekran kartı', base:1150, scr:1, names:['Piksel 100', 'Piksel 200', 'Ufuk 300', 'Ufuk 400', 'Zirve 500', 'Zirve 600', 'Galaksi 700', 'Galaksi 800'] },
  ssd:  { ad:'Disk', base:380, scr:1, names:['Kum 240 GB', 'Kum 480 GB', 'Taş 1 TB', 'Taş 1 TB Hızlı', 'Kaya 2 TB', 'Kaya 2 TB Hızlı', 'Dağ 4 TB', 'Dağ 8 TB'] },
  fan:  { ad:'Kasa fanı', base:110, scr:2, names:['Esinti', 'Esinti 2', 'Rüzgâr', 'Rüzgâr 2', 'Fırtına', 'Fırtına 2', 'Kasırga', 'Kasırga 2'] },
  bat:  { ad:'BIOS pili', base:28, scr:0, flat:true, names:['Pil CR2032'] },
};
export const REAL = ['psu', 'mb', 'cpu', 'cool', 'ram1', 'ram2', 'gpu', 'ssd', 'fan', 'bat'];
export const kindOf = s => SLOTS[s].kind || s;
export const partName = p => p.s === 'bat' ? 'Pil CR2032' : SLOTS[p.s].names[Math.min(p.t, 8) - 1] + (p.t > 8 ? ` Mk${p.t - 7}` : '');
export const soc = t => Math.ceil(t / 2);
export const GRADE = [{ ad:'Kullanılmış', m:.52 }, { ad:'Sıfır', m:1 }, { ad:'Premium', m:1.55 }];
export const CABLES = { atx:'24 pin ana kablo', cpu:'İşlemci güç kablosu', gpu:'Ekran kartı güç kablosu', sata:'Disk kablosu', fan:'Fan kablosu', btn:'Güç düğmesi kablosu' };

// f: gizli arızalar. d: parça ölü, l: parça gevşek, c: kablo çıkmış, p: macun kurumuş, k: toz, o: yazılım, a: görüntü bozuk
export const FAULTS = [
  { id:'nopower', lvl:1, d:'Düğmeye basıyorum, hiçbir şey olmuyor. Işık bile yanmıyor.', v:[[['d', 'psu']], [['c', 'btn']], [['c', 'atx']], [['d', 'psu'], ['c', 'btn']]] },
  { id:'beep', lvl:1, d:'Açılınca bip bip ötüyor, ekran simsiyah.', v:[[['d', 'ram1'], ['d', 'ram2']], [['l', 'ram1'], ['l', 'ram2']], [['d', 'gpu']], [['c', 'gpu']]] },
  { id:'blue', lvl:1, d:'Tam işin ortasında mavi ekran verip kapanıyor.', v:[[['d', 'ram1']], [['d', 'ram2']], [['d', 'ram2'], ['o', 'os']]] },
  { id:'hot', lvl:1, d:'Fırın gibi ısınıyor, oyuna girince pat diye kapanıyor.', v:[[['p', 0]], [['k', 0], ['p', 0]], [['d', 'cool']], [['c', 'fan']]] },
  { id:'disk', lvl:1, d:'“Diski bulamadım” diye bir yazı çıkıyor, öylece kalıyor.', v:[[['d', 'ssd']], [['c', 'sata']], [['d', 'ssd'], ['o', 'os']]] },
  { id:'lines', lvl:2, d:'Ekranda renkli çizgiler var, yazılar okunmuyor.', v:[[['a', 'gpu']], [['a', 'gpu'], ['k', 0]]] },
  { id:'clock', lvl:1, d:'Saat her açılışta 2009 oluyor, ayarlarım siliniyor.', v:[[['d', 'bat']]] },
  { id:'noise', lvl:1, d:'İçinden kamyon sesi geliyor, uyuyamıyoruz.', v:[[['d', 'fan']], [['d', 'fan'], ['k', 0]]] },
  { id:'cpu', lvl:3, d:'Fanlar dönüyor ama görüntü hiç gelmiyor.', v:[[['d', 'cpu']], [['d', 'mb']], [['c', 'cpu']]] },
  { id:'tea', lvl:4, d:'Şey… kasanın içine çay döküldü. Lütfen kızma.', v:[[['d', 'gpu'], ['d', 'psu']], [['d', 'mb'], ['d', 'ram1']], [['d', 'psu'], ['d', 'ssd'], ['o', 'os']]] },
  { id:'power', lvl:5, d:'Ağır oyunlarda bir anda sönüyor, sonra kendi kendine açılıyor.', v:[[['w', 'psu']]] },
];
export const TOOLS = {
  matkap:  { ad:'Akülü tornavida', cost:1400, lvl:2, desc:'Bir vidaya basınca o parçanın bütün vidaları çözülür ya da sıkılır' },
  post:    { ad:'POST kartı', cost:900, lvl:1, desc:'Güç testinde arızalı bölgeyi tam adıyla söyler' },
  termal:  { ad:'Termal kamera', cost:2600, lvl:4, desc:'Ölçü aleti beklemeden sonuç verir' },
  kompres: { ad:'Kompresör', cost:1900, lvl:3, desc:'Tozu üç kat hızlı temizler' },
  raf:     { ad:'Ek iş rafı', cost:2200, lvl:3, desc:'Atölye iki iş daha alır' },
};
export const CAFE_APPS = {
  muzik:  { ad:'Ritim', cost:600, lvl:1, desc:'Müşteriler kendi müziğini açar. Mutluluk +3', m:{ mood:3 } },
  sohbet: { ad:'Telsiz', cost:900, lvl:1, desc:'Sesli sohbet. Oyuncular %10 fazla harcar, gürültü %25 artar', m:{ spend:1.1, loud:1.25 } },
  film:   { ad:'Perde', cost:1500, lvl:2, desc:'Film arşivi. Oturumlar %18 uzar', m:{ mins:1.18 } },
  yazici: { ad:'Çıktı Noktası', cost:1400, lvl:2, desc:'Ödev ve dilekçe çıktısı. Uğurlanan her müşteri için ortalama 5 ₺', per:5 },
  kalkan: { ad:'Kalkan', cost:1200, lvl:1, day:45, desc:'Virüs koruması. Arıza %22 azalır, günlük 45 ₺', m:{ fault:.78 } },
  filtre: { ad:'Aile Filtresi', cost:500, lvl:1, desc:'Zararlı siteleri keser. İtibar kazancı +%10. Bahis köşesiyle birlikte çalışmaz', m:{ rep:1.1 }, x:'bahis' },
  arac:   { ad:'Bedava Çubuk', cost:0, lvl:1, desc:'Reklam gösterir, müşteri başına 7 ₺ getirir. Mutluluk −4, arıza +%20', per:7, m:{ mood:-4, fault:1.2 } },
  espor:  { ad:'Arena İstemcisi', cost:3800, lvl:5, desc:'Rekabetçi oyuncuları çeker. Müşteri +%10', m:{ spawn:1.1 } },
  bahis:  { ad:'Bahis Köşesi', cost:2500, lvl:3, desc:'Kaçak. Her akşam gizli kazanç getirir, itibar kazancı −%35. Her gün %14 baskın ihtimali: ağır ceza', m:{ rep:.65 }, x:'filtre', risk:.14 },
};
export const ADS = {
  brosur: { ad:'El ilanı', cost:350, d:2, v:1.12, lvl:1, desc:'İki gün, müşteri +%12' }, sosyal: { ad:'Sosyal medya', cost:900, d:3, v:1.2, lvl:2, desc:'Üç gün, müşteri +%20' },
  radyo:  { ad:'Yerel radyo', cost:2400, d:4, v:1.32, lvl:4, desc:'Dört gün, müşteri +%32' }, yayinci:{ ad:'Ünlü yayıncı', cost:7000, d:5, v:1.55, lvl:7, desc:'Beş gün, müşteri +%55' },
};
export const MARKET = {
  kose: { ad:'KöşeCoin', k:'KOS', p:120, vol:.09, dr:.001 }, simit: { ad:'Simit Gıda', k:'SMT', p:48, vol:.022, dr:.0016 }, volta: { ad:'Volta Enerji', k:'VLT', p:210, vol:.03, dr:.0012 },
  piksel: { ad:'Piksel Grafik', k:'PKS', p:340, vol:.045, dr:.002 }, ruzgar: { ad:'Rüzgâr Hava', k:'RZG', p:75, vol:.035, dr:.0008 }, dogan: { ad:'DoganCoin', k:'DGN', p:3, vol:.17, dr:-.002 },
};
export const HEADLINES = [['yeni nesil ürününü duyurdu', .16], ['beklenenden çok kâr açıkladı', .12], ['büyük bir ihale kazandı', .1], ['hakkında soruşturma söylentisi', -.14], ['deposunda yangın çıktı', -.12], ['yöneticisi istifa etti', -.1], ['sosyal medyada alay konusu oldu', -.07], ['ünlü bir yatırımcı hisse topladı', .13]];
export const DIFF = {
  rahat:  { ad:'Rahat', d:'Sabırlı müşteriler, ucuz kira. Tadını çıkar.', m:{ rent:.75, patience:1.35, fault:.8, income:1.1 }, money:9000 },
  normal: { ad:'Esnaf', d:'Dengeli. İlk oyun için önerilir.', m:{}, money:6500 },
  zor:    { ad:'Kurt', d:'Yüksek kira, sabırsız müşteri, hırslı rakip. Tecrübe +%30.', m:{ rent:1.4, patience:.78, fault:1.3, thief:1.5, xp:1.3 }, money:5000 },
};
export const RIVALS = ['Matrix İnternet', 'Yıldız Cafe', 'Turbo Net', 'Mega Bilişim', 'Orbit Oyun Evi', 'Pizza Net'];
export const RIVAL_MOVES = [
  { t:'fiyatları kırdı', d:'Bugün müşteri −%18', m:{ spawn:.82 } }, { t:'kapına dedikodu yaydı', d:'İtibar −3', rep:-3 }, { t:'yeni bilgisayarlar aldı', d:'Müşterilerin beklentisi yükseldi', m:{ need:.5 } }, { t:'önünde bedava çay dağıtıyor', d:'Müşteri −%12, sabır −%10', m:{ spawn:.88, patience:.9 } },
];
export const TRIALS = [
  { k:'serve', t:'Kapanışa kadar {n} müşteri uğurla', f:L => 14 + L * 2 }, { k:'five', t:'Bugün {n} beş yıldız topla', f:L => 5 + Math.floor(L * .8) },
  { k:'order', t:'Bugün {n} sipariş yetiştir', f:L => 10 + Math.floor(L * 1.6) }, { k:'job', t:'Bugün atölyeden {n} iş teslim et', f:L => 2 + Math.floor(L / 7) }, { k:'nolost', t:'Bugün en fazla {n} müşteri kaçır', f:() => 2, inv:true },
];
export const MAILS = [
  { id:'odul', from:'Büyük Çekiliş', s:'TEBRİKLER!!! 50.000 ₺ KAZANDINIZ', b:'Sayın talihli, ödülünüzü almak için hemen aşağıdaki bağlantıya tıklayıp dosyayı çalıştırın. Süreniz dolmak üzere!!!', a:[['Ödülü al', { bad:1 }], ['Sahte bu, sil', { xp:12, r:'İyi gözlem. Böyle postaların tek amacı kandırmak.' }]] },
  { id:'fatura', from:'fatura-odeme@elektirik.biz', s:'Son uyarı: Faturanız ödenmedi', b:'Borcunuz 640 ₺. Bugün ödemezseniz elektriğiniz kesilecektir. Ödemek için tıklayın.', a:[['640 ₺ öde', { money:-640, r:'Adresin yazımı yanlıştı. Para dolandırıcılara gitti.' }], ['Adres yanlış yazılmış, sil', { xp:12, r:'Doğru. Gerçek kurum adını yanlış yazmaz.' }]] },
  { id:'toplu', from:'Şirin Muhasebe', s:'Ofis bilgisayarlarımız', b:'Merhaba, ofisteki bilgisayarlar için güvenilir bir usta arıyoruz. İki tanesini size yollasak bakar mısınız?', a:[['İki iş kabul et', { jobs:2, r:'Kasalar atölyeye bırakıldı.' }], ['Şu an yoğunuz', { r:'Anlayışla karşıladılar.' }]] },
  { id:'toptan', from:'Anadolu Parça', s:'Bugüne özel: disk ve bellek kolisi', b:'Fazla stok eritiyoruz. İki bellek ve bir disk, hepsi sıfır, yarı fiyatına.', a:[['Koliyi al', { bundle:1 }], ['Lazım değil', { r:'Fırsat başka dükkâna gitti.' }]] },
  { id:'okul', from:'Mahalle Okulu', s:'Bilgisayar sınıfımız için', b:'Çocuklar için bağış topluyoruz. 500 ₺ katkınız adınızla duvara yazılacak.', a:[['500 ₺ bağışla', { money:-500, rep:5, r:'Okulun duvarında artık kafenin adı var.' }], ['Bu ay zor', { r:'Belki başka zaman.' }]] },
  { id:'influ', from:'@tekno.melisa', s:'İş birliği?', b:'Selam! Kafenizde bir video çeksem ne dersiniz? Salon doluyken gelirim, güzel görünürse herkes görür.', a:[['Gelsin', { rep:3, group:4, r:'Video bugün çekiliyor, hazırlan!' }], ['Kalsın', { r:'Başka bir kafeye gitti.' }]] },
  { id:'gizli', from:'(gizli gönderen)', s:'Kolay para', b:'Dükkânına bizim siteyi kur, her gece payını al. Kimse duymaz.', a:[['Merak ettim, bakarım', { r:'Masa Yazılımı uygulamasında “Bahis Köşesi” seni bekliyor. Riski orada yazıyor.' }], ['Polise bildir', { rep:4, xp:20, r:'Mahalle karakolu teşekkür etti.' }]] },
];
