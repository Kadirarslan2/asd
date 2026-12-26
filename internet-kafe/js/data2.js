// Atölye, ofis bilgisayarı, zorluk ve rakip içeriği.
export const SLOTS = {
  psu:  { ad:'Güç kaynağı', base:520, scr:2 },
  mb:   { ad:'Anakart', base:680, scr:4 },
  cpu:  { ad:'İşlemci', base:760, scr:0 },
  cool: { ad:'İşlemci soğutucusu', base:240, scr:2 },
  ram1: { ad:'Bellek 1', kind:'ram', base:260, scr:0 }, ram2: { ad:'Bellek 2', kind:'ram', base:260, scr:0 },
  ram:  { ad:'Bellek', base:260, shop:true },
  gpu:  { ad:'Ekran kartı', base:1150, scr:1 },
  ssd:  { ad:'Disk', base:380, scr:1 },
  fan:  { ad:'Kasa fanı', base:110, scr:2 },
  bat:  { ad:'BIOS pili', base:28, scr:0, flat:true },
};
export const REAL = ['psu', 'mb', 'cpu', 'cool', 'ram1', 'ram2', 'gpu', 'ssd', 'fan', 'bat'];
export const kindOf = s => SLOTS[s].kind || s;
// Parodi markalar. m: fiyat çarpanı, w: güç tüketimi çarpanı, c: soğutma katkısı
const say = (...a) => a;
export const BRANDS = {
  gpu:[{ ad:'HVIDIA', m:1.1, w:.92, c:'#76b900', names:say('GeForza GT 730', 'GeForza GTX 1050', 'GeForza GTX 1660', 'GeForza RTX 3060', 'GeForza RTX 4060 Ti', 'GeForza RTX 4070', 'GeForza RTX 4080', 'GeForza RTX 5090') }, { ad:'AMB', m:.96, w:1.06, c:'#e2231a', names:say('Radyon R7 240', 'Radyon RX 560', 'Radyon RX 5500', 'Radyon RX 6600', 'Radyon RX 7600 XT', 'Radyon RX 7700 XT', 'Radyon RX 7900', 'Radyon RX 9070 XT') }, { ad:'INTAL', m:.86, w:1.12, c:'#0a7bd4', names:say('Ark A310', 'Ark A380', 'Ark A550', 'Ark A580', 'Ark A750', 'Ark A770', 'Ark B580', 'Ark B770') }],
  cpu:[{ ad:'INTAL', m:1.06, w:1.08, c:'#0a7bd4', names:say('Kor i3-4130', 'Kor i3-8100', 'Kor i5-9400', 'Kor i5-12400', 'Kor i7-12700', 'Kor i7-14700', 'Kor i9-13900', 'Kor i9-14900') }, { ad:'AMB', m:.97, w:.93, c:'#f26522', names:say('Rayzen 3 1200', 'Rayzen 3 3100', 'Rayzen 5 3600', 'Rayzen 5 5600', 'Rayzen 7 5800', 'Rayzen 7 7800', 'Rayzen 9 7900', 'Rayzen 9 9950') }],
  mb:[{ ad:'ASUZ', m:1.08, c:'#c8102e', names:say('Pryme H110 (K1)', 'Pryme B150 (K1)', 'Pryme B360 (K2)', 'TUV B460 (K2)', 'TUV B660 (K3)', 'ROC Z690 (K3)', 'ROC Z790 (K4)', 'ROC Maksimus (K4)') }, { ad:'MSY', m:1, c:'#d6001c', names:say('A320 Pro (K1)', 'B350 Pro (K1)', 'B450 Mortar (K2)', 'B460 Mortar (K2)', 'B650 Tomahavk (K3)', 'Z690 Karbon (K3)', 'X670 Ace (K4)', 'Z790 Godlayk (K4)') }, { ad:'GIGABAYT', m:.92, c:'#f58220', names:say('H61M (K1)', 'H81M (K1)', 'B365M (K2)', 'B450 Aoruz (K2)', 'B650 Aoruz (K3)', 'Z690 Aoruz (K3)', 'X670 Aoruz (K4)', 'Z790 Master (K4)') }],
  ram:[{ ad:'KINGSTAN', m:1, c:'#c8102e', names:say('Valyu 4 GB (K1)', 'Valyu 8 GB (K1)', 'Füri 8 GB (K2)', 'Füri 16 GB (K2)', 'Füri 16 GB DDR5 (K3)', 'Füri 32 GB DDR5 (K3)', 'Renegat 48 GB (K4)', 'Renegat 64 GB (K4)') }, { ad:'KORSAIR', m:1.09, c:'#f7e017', names:say('Venjans 4 GB (K1)', 'Venjans 8 GB (K1)', 'Venjans LPX 8 GB (K2)', 'Venjans LPX 16 GB (K2)', 'Venjans RGB 16 GB (K3)', 'Dominatör 32 GB (K3)', 'Dominatör 48 GB (K4)', 'Dominatör 64 GB (K4)') }, { ad:'G.SKYLL', m:.94, c:'#e2231a', names:say('Aegis 4 GB (K1)', 'Aegis 8 GB (K1)', 'Ripcavs 8 GB (K2)', 'Ripcavs 16 GB (K2)', 'Traydent 16 GB (K3)', 'Traydent 32 GB (K3)', 'Traydent Z5 48 GB (K4)', 'Traydent Z5 64 GB (K4)') }],
  ssd:[{ ad:'SAMZUNG', m:1.12, c:'#1b4fd8', names:say('850 Evo 240 GB', '860 Evo 480 GB', '870 Evo 1 TB', '970 Evo 1 TB', '980 Pro 2 TB', '990 Pro 2 TB', '990 Pro 4 TB', '9100 Pro 8 TB') }, { ad:'KINGSTAN', m:.94, c:'#c8102e', names:say('A400 240 GB', 'A400 480 GB', 'NV2 1 TB', 'NV3 1 TB', 'KC3000 2 TB', 'Füri 2 TB', 'Füri 4 TB', 'Füri 8 TB') }, { ad:'WESTERM', m:1, c:'#0a7bd4', names:say('Yeşil 240 GB', 'Yeşil 480 GB', 'Blu 1 TB', 'Blu 1 TB Hızlı', 'Blek 2 TB', 'Blek 2 TB Hızlı', 'Blek 4 TB', 'Blek 8 TB') }],
  psu:[{ ad:'KORSAIR', m:1.08, c:'#f7e017', names:say('VS 420', 'CX 540', 'CX 660', 'RM 780', 'RM 900', 'RM 1020', 'HX 1140', 'AX 1260') }, { ad:'COOLER MASTAR', m:1, c:'#7a3fb5', names:say('Elit 420', 'MVE 540', 'MVE 660', 'MVE 780', 'V 900', 'V 1020', 'V 1140', 'V 1260') }, { ad:'EVGO', m:.92, c:'#9aa3ad', names:say('W1 420', 'BR 540', 'BQ 660', 'GD 780', 'G6 900', 'G6 1020', 'P6 1140', 'T2 1260') }],
  cool:[{ ad:'NOKTUA', m:1.14, k:4, c:'#8a5a3a', names:say('NH-L9', 'NH-L12', 'NH-U9', 'NH-U12', 'NH-U14', 'NH-D12', 'NH-D15', 'NH-D15 G2') }, { ad:'COOLER MASTAR', m:1, k:2, c:'#7a3fb5', names:say('T20', 'Hayper H410', 'Hayper 212', 'Hayper 212 Evo', 'Hayper 620', 'MA612', 'MA624', 'V8 GTS') }, { ad:'DEEPCOLD', m:.9, k:0, c:'#17a39a', names:say('Gama 20', 'Gamax 200', 'Gamax 400', 'AK400', 'AK500', 'AK620', 'Asasin 3', 'Asasin 4') }],
  fan:[{ ad:'NOKTUA', m:1.12, c:'#8a5a3a', names:say('NF-R8', 'NF-S12', 'NF-P12', 'NF-F12', 'NF-A12', 'NF-A12x25', 'NF-A14', 'NF-A14 G2') }, { ad:'KORSAIR', m:1.04, c:'#f7e017', names:say('AF120', 'AF120 Slim', 'SP120', 'SP120 RGB', 'ML120', 'LL120 RGB', 'QL120 RGB', 'QX120 RGB') }, { ad:'DEEPCOLD', m:.9, c:'#17a39a', names:say('XF120', 'RF120', 'CF120', 'TF120', 'FC120', 'FD12', 'FK120', 'FT14') }],
  bat:[{ ad:'DURAZEL', m:1, c:'#c56f3c', names:['Pil CR2032'] }],
};
export const brandOf = p => { const L = BRANDS[kindOf(p.s)]; return L[(p.b || 0) % L.length]; };
export const partName = (p, only) => { const B = brandOf(p), n = p.s === 'bat' ? 'CR2032' : B.names[Math.min(p.t, 8) - 1] + (p.t > 8 ? ` Mk${p.t - 7}` : ''); return only ? n : `${B.ad} ${n}`; };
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
  kose: { ad:'VoltCoin', k:'KOS', p:120, vol:.09, dr:.001 }, simit: { ad:'Simit Gıda', k:'SMT', p:48, vol:.022, dr:.0016 }, volta: { ad:'Volta Enerji', k:'VLT', p:210, vol:.03, dr:.0012 },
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
  { k:'order', t:'Bugün {n} sipariş yetiştir', f:L => 10 + Math.floor(L * 1.6) }, { k:'job', nd:'atolye', t:'Bugün atölyeden {n} iş teslim et', f:L => 2 + Math.floor(L / 7) }, { k:'nolost', t:'Bugün en fazla {n} müşteri kaçır', f:() => 2, inv:true },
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
