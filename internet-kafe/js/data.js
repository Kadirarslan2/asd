// Oyunun bütün içeriği burada: isimler, ürünler, oyunlar, kartlar, olaylar, müdavim hikâyeleri.
export const M_LOOKS = ['Male_Adult_02','Male_Adult_03','Male_Adult_04','Male_Adult_05','Male_Adult_06','Male_Adult_07','Male_Adult_08','Male_Adult_09','Male_Adult_10','Male_Adult_11','Male_Adult_12','Male_Adult_13','Male_Adult_14','Male_Adult_16','Male_Adult_17','Male_Adult_18','Male_Adult_20'];
export const F_LOOKS = ['Female_Adult_01','Female_Adult_02','Female_Adult_05','Female_Adult_06','Female_Adult_07','Female_Adult_08','Female_Adult_09','Female_Adult_12','Female_Adult_13','Female_Adult_17'];
export const STAFF_LOOKS = { cashier:['Female_Adult_14', 'Male_Adult_08', 'Female_Adult_05'], waiter:['Business_Male_06', 'Female_Adult_12', 'Male_Adult_13'], cleaner:['Gardener_Male_01', 'Female_Adult_09'], tech:['Construction_Male_05', 'Male_Adult_16', 'Male_Adult_12'], security:['Security_Male_01'], usta:['Male_Adult_20', 'Male_Adult_03'] };
export const M_NAMES = ['Emre','Mert','Kaan','Burak','Oğuz','Serkan','Tolga','Volkan','Hakan','Cem','Barış','Yusuf','Umut','Onur','Selim','Taylan','Ferhat','Koray','Deniz','Alp','Tuna','Erdem','Sinan','Rıza','Bora','Çağlar','Ilgaz','Doruk'];
export const F_NAMES = ['Elif','Zeynep','Derya','Ece','Selin','Melis','Gizem','Burcu','Pınar','Aslı','Ceren','Nazlı','İrem','Sude','Beste','Yaren','Sibel','Hande','Duygu','Defne','Nehir','Meryem'];
export const SURNAMES = ['Y.','K.','A.','Ö.','T.','Ç.','D.','Ş.','B.','G.','E.','S.'];

export const TYPES = {
  ogrenci:  { ad: 'Üniversiteli', w: 30, genres: ['fps','moba','br','sandbox'], pat: 1.1, spend: .8, need: 0, mins: [70,170], tip: .3 },
  beyaz:    { ad: 'Beyaz yaka',   w: 16, genres: ['strat','race','social','foot'], pat: .8, spend: 1.35, need: .3, mins: [50,110], tip: 1.2 },
  emekli:   { ad: 'Emekli',       w: 10, genres: ['social','strat'], pat: 1.6, spend: 1, need: -.7, mins: [60,140], tip: 1 },
  espor:    { ad: 'E-sporcu',     w: 14, genres: ['fps','moba','br'], pat: .75, spend: 1.1, need: 1, mins: [110,220], tip: .6 },
  yayinci:  { ad: 'Yayıncı',      w: 6,  genres: ['br','sandbox','fps'], pat: .7, spend: 1.6, need: 1.4, mins: [100,190], tip: 1.5 },
  taraftar: { ad: 'Taraftar',     w: 14, genres: ['foot','race'], pat: 1, spend: 1.1, need: 0, mins: [60,130], tip: .8 },
  gececi:   { ad: 'Gece kuşu',    w: 10, genres: ['moba','strat','br'], pat: 1.2, spend: 1.2, need: .4, mins: [120,240], tip: .6 },
};
export const GENRES = { fps:'Nişancı', moba:'Arena', race:'Yarış', foot:'Futbol', br:'Hayatta kalma', sandbox:'Yapı', strat:'Strateji', social:'İnternet' };
export const START_GAMES = [
  { id:'g1', ad:'Kör Nokta', genre:'fps', req:1.3 }, { id:'g2', ad:'Kadim Vadi', genre:'moba', req:1 }, { id:'g3', ad:'Asfalt Fatihleri', genre:'race', req:1.1 },
  { id:'g4', ad:'Saha Yıldızı', genre:'foot', req:1 }, { id:'g5', ad:'Son Ada', genre:'br', req:1.6 }, { id:'g6', ad:'Küp Diyarı', genre:'sandbox', req:1 },
  { id:'g7', ad:'Kale Kuşatması', genre:'strat', req:1 }, { id:'g8', ad:'İnternette gezinti', genre:'social', req:.5 },
];
export const GAME_WORDS = {
  fps: [['Sessiz','Kızıl','Son','Gölge','Çelik','Soğuk'],['Namlu','Tim','Cephe','Menzil','Sektör','Kod']], moba: [['Ejder','Kadim','Yıldız','Fırtına','Rün'],['Arenası','Efsanesi','Muhafızları','Geçidi','Meydanı']],
  race: [['Gece','Turbo','Sahil','Çöl','Viraj'],['Sürüşü','Ligi','Kralı','Ateşi','Hattı']], foot: [['Altın','Sokak','Derbi','Şampiyon','Doksan'],['Kramponu','Kupası','Gecesi','Dakika','Topu']],
  br: [['Kayıp','Zehirli','Donmuş','Son','Batık'],['Ada','Bölge','Vadi','Kıta','Şehir']], sandbox: [['Küçük','Uçan','Yeraltı','Uzay','Orman'],['Koloni','Atölye','Çiftliği','İstasyonu','Kasabası']],
  strat: [['Demir','Bozkır','İpek','Osmanoğlu','Tunç'],['Taht','Yolu','Seferi','Çağı','Sancağı']], social: [['Yeni','Hızlı','Sonsuz'],['Akış','Sohbet','Video']],
};
export const tierName = t => t >= 8 ? 'En iyi' : t >= 5 ? 'İyi' : t >= 3 ? 'Orta halli' : 'Kötü'; // dört sınıf, içinde kademeler

export const ITEMS = {
  cay:    { ad:'Çay', src:'tea', cost:4, price:15, lvl:1, make:.9 }, kola: { ad:'Kola', src:'fridge', cost:16, price:40, lvl:1, make:.35 },
  cips:   { ad:'Cips', src:'shelf', cost:14, price:35, lvl:1, make:.35 }, ayran: { ad:'Ayran', src:'fridge', cost:10, price:28, lvl:2, make:.35 },
  tost:   { ad:'Kaşarlı tost', src:'grill', cost:26, price:75, lvl:3, make:2.4 }, kahve: { ad:'Kahve', src:'tea', cost:15, price:55, lvl:4, make:1.4 },
  kek:    { ad:'Kek', src:'shelf', cost:12, price:32, lvl:5, make:.35 }, soda: { ad:'Limonlu soda', src:'fridge', cost:9, price:30, lvl:6, make:.35 },
};
export const SRC_NAMES = { tea:'Çay ocağı', fridge:'Dolap', shelf:'Atıştırmalık rafı', grill:'Tost makinesi' };

// Yerleştirilebilir eşyalar. w: genişlik, d: derinlik (m)
export const PLACE = {
  pc:     { ad:'Bilgisayar masası', w:1.3, d0:-.4, d1:1.12, cost:3800, lvl:1, desc:'Yeni bir gelir kapısı. Masa, kasa, ekran ve koltuk birlikte gelir.' },
  plant:  { ad:'Salon bitkisi', w:.5, d0:-.25, d1:.25, cost:450, lvl:1, comfort:2, desc:'Ortamı yumuşatır. Konfor +2' },
  bin:    { ad:'Çöp kutusu', w:.4, d0:-.2, d1:.2, cost:300, lvl:1, comfort:0, desc:'Yere atılan çöpü %12 azaltır' },
  lamp:   { ad:'Köşe lambası', w:.45, d0:-.22, d1:.22, cost:700, lvl:2, comfort:3, desc:'Sıcak ışık. Konfor +3' },
  arcade: { ad:'Atari makinesi', w:.8, d0:-.45, d1:.45, cost:5200, lvl:4, comfort:4, income:220, desc:'Günde yaklaşık 220 ₺ kendi kendine kazanır' },
  vending:{ ad:'Otomat', w:.95, d0:-.45, d1:.45, cost:7800, lvl:6, comfort:1, income:380, desc:'Günde yaklaşık 380 ₺, siparişlerin bir kısmını da üstlenir' },
  sofa:   { ad:'Bekleme koltuğu', w:1.9, d0:-.45, d1:.45, cost:2400, lvl:3, comfort:5, desc:'Sıradakiler daha sabırlı olur. Konfor +5' },
};
export const UPG = {
  ac:     { ad:'Klima', max:4, cost:[1800,4500,11000,26000], lvl:1, desc:'Sıcak günlerde müşteriyi kaçırmaz, konforu artırır' },
  net:    { ad:'Yedek hat', max:5, cost:[2200,5200,12500,30000,70000], lvl:2, desc:'Ana hat koparsa devreye girer. Kopma ihtimali düşer, oyuncular daha mutlu olur' },
  tray:   { ad:'Servis tepsisi', max:2, cost:[900,3200], lvl:1, desc:'Aynı anda daha çok sipariş taşırsın' },
  shoes:  { ad:'Rahat ayakkabı', max:3, cost:[800,2400,6500], lvl:1, desc:'Daha hızlı yürürsün' },
  ups:    { ad:'Kesintisiz güç', max:2, cost:[6000,18000], lvl:5, desc:'Elektrik kesintisinde bilgisayarlar açık kalır' },
  cam:    { ad:'Güvenlik kamerası', max:2, cost:[2600,8000], lvl:3, desc:'Kaçmaya niyetli müşteriyi daha masadayken gösterir, kaçma ihtimalini azaltır' },
  sign:   { ad:'Neon tabela', max:4, cost:[1500,4200,10500,28000], lvl:2, desc:'Sokaktan geçenleri içeri çeker' },
  sound:  { ad:'Akustik panel', max:3, cost:[2000,6000,16000], lvl:4, desc:'Gürültü yapanların etkisini azaltır' },
};
export const SIZES = [{ d:8, rent:260, cost:0 }, { d:12, rent:620, cost:24000, lvl:4 }, { d:16, rent:1250, cost:85000, lvl:8 }];
export const FLOORS = { concrete:{ad:'Cilalı beton',cost:0,c:0}, wood:{ad:'Ahşap parke',cost:3200,c:4}, terrazzo:{ad:'Terrazzo',cost:7500,c:8}, dark:{ad:'Siyah epoksi',cost:14000,c:12} };
export const WALLS = { slate:{ad:'Arduvaz gri',cost:0,c:0,col:0x5b636b,back:'slat'}, brick:{ad:'Tuğla duvar',cost:2800,c:4,col:0x8d8a84,back:'brick'}, petrol:{ad:'Petrol mavisi',cost:4200,c:5,col:0x1f5560,back:'slat'}, clay:{ad:'Kil pembesi',cost:4200,c:5,col:0xa8685a,back:'plaster'}, night:{ad:'Gece siyahı',cost:9500,c:9,col:0x24262b,back:'slat'} };
export const LEDS = { cyan:{ad:'Turkuaz',col:0x18d5e6}, pink:{ad:'Fuşya',col:0xff2f8e}, green:{ad:'Asit yeşili',col:0x6dff3a}, orange:{ad:'Turuncu',col:0xff7a1a}, white:{ad:'Sıcak beyaz',col:0xffd9a8}, violet:{ad:'Mor',col:0x8a4dff} };

export const ROLES = {
  cashier:{ ad:'Kasiyer', wage:260, lvl:2, desc:'Müşteriyi masaya alır, hesabı kapatır' }, waiter:{ ad:'Garson', wage:230, lvl:3, desc:'Siparişleri taşır, gelen koliyi yerleştirir' },
  cleaner:{ ad:'Temizlikçi', wage:190, lvl:2, desc:'Çöpleri toplar, masaları siler' }, tech:{ ad:'Teknisyen', wage:340, lvl:4, desc:'Arızalı bilgisayarları onarır, bakım yapar' },
  usta:{ ad:'Atölye ustası', wage:420, lvl:5, desc:'Atölyedeki işleri tek başına bitirir, parçayı kasadan alır' },
  security:{ ad:'Güvenlik', wage:300, lvl:4, desc:'Hesabı ödemeden kaçanı sokağa kadar kovalar, yakalayıp parayı alır; varlığı kaçmaya niyetleneni caydırır, gürültüyü keser' },
};
export const TRAITS = [
  { ad:'Çevik', sp:1.25 }, { ad:'Sakin', sp:.95, mood:3 }, { ad:'Titiz', sp:.9, q:1.3 }, { ad:'Güler yüzlü', mood:5 }, { ad:'Uykucu', sp:.75, wage:.7 }, { ad:'Hırslı', learn:2, wage:1.1 }, { ad:'Pazarlıkçı', wage:.8 }, { ad:'Gece kuşu', night:1.4 },
];
export const PERKS = {
  esnaf:   { ad:'Esnaf ağzı', max:5, desc:'Bahşişler +%20' }, usta:   { ad:'Eli tornavidalı', max:5, desc:'Arıza ihtimali −%10' }, hizli: { ad:'Seri eller', max:5, desc:'Elle yapılan işler %12 hızlı' },
  pazar:   { ad:'Toptancı dostu', max:5, desc:'Stok maliyeti −%7' }, sabir: { ad:'Tatlı dil', max:5, desc:'Müşteri sabrı +%10' }, reklam:{ ad:'Mahallenin gözdesi', max:5, desc:'Gelen müşteri +%6' },
  enerji:  { ad:'Tasarruf', max:5, desc:'Elektrik faturası −%8' }, lider: { ad:'İyi patron', max:5, desc:'Personel %8 hızlı' }, hurda: { ad:'Donanım tüccarı', max:5, desc:'Bilgisayar yükseltmeleri −%5' },
  usta2:   { ad:'Ustalık', max:9999, desc:'Bütün gelirler +%1. Sınırı yok' },
};
export const FRAN = {
  kasa: { ad:'Dolu kasa', desc:'Yeni şubeye +4.000 ₺ ile başla', max:20, cost:1 }, marka: { ad:'Marka bilinirliği', desc:'Her şubede müşteri +%8', max:10, cost:1 },
  okul: { ad:'Kafe akademisi', desc:'Personel bir yıldız daha tecrübeli gelir', max:3, cost:2 }, depo: { ad:'Merkez depo', desc:'Stok maliyeti −%8', max:5, cost:1 },
  arge: { ad:'Toplu alım', desc:'Donanım −%6', max:6, cost:2 }, hafiza: { ad:'Tecrübe', desc:'Yeni şubeye +1 seviye ile başla', max:5, cost:2 },
};
export const HOODS = [
  { ad:'Yeldeğirmeni', desc:'Sessiz bir ara sokak. Komşular seni tanımak istiyor.', mods:{}, tint:0 },
  { ad:'Kampüs Yolu', desc:'Üniversite kapısının önü. Kalabalık, ama cüzdanlar ince.', mods:{ spawn:1.4, spend:.82 }, bias:'ogrenci', tint:1 },
  { ad:'Plaza Bölgesi', desc:'Öğle arası dolar, akşam boşalır. Kira can yakar.', mods:{ spend:1.45, rent:1.8, patience:.8 }, bias:'beyaz', tint:2 },
  { ad:'Stadyum Mahallesi', desc:'Maç günleri kıyamet. Gürültü eksik olmaz.', mods:{ loud:2, order:1.4, spawn:1.15 }, bias:'taraftar', tint:3 },
  { ad:'Eski Sanayi', desc:'Geniş ve ucuz, ama elektrik nazlı.', mods:{ rent:.6, fault:1.4, spend:1.12 }, bias:'gececi', tint:4 },
];
export const HOOD_NAMES = [['Yukarı','Aşağı','Yeni','Eski','Orta'],['Çınarlı','Fenerli','Bostan','Taşköprü','Değirmen','İskele','Pazar','Kestane','Rıhtım','Saatli']];
export const HOOD_MODS = [
  { t:'Kalabalık sokak', m:{ spawn:1.3 } }, { t:'Yüksek kira', m:{ rent:1.7 } }, { t:'Bonkör halk', m:{ spend:1.25 } }, { t:'Sabırsız insanlar', m:{ patience:.75 } }, { t:'Eski tesisat', m:{ fault:1.4 } },
  { t:'Boğazına düşkün', m:{ order:1.5 } }, { t:'E-spor yuvası', m:{ need:.6, spend:1.15 } }, { t:'Hırsızlık yaygın', m:{ thief:2 } }, { t:'Titiz mahalle', m:{ dirtHate:1.6 } }, { t:'Ucuz elektrik', m:{ power:.5 } }, { t:'Gürültülü', m:{ loud:2 } },
];

// Sabah kartları: her gün üçü çıkar, birini seçersin. rarity 1 sıradan, 2 nadir, 3 efsane
export const CARDS = [
  { id:'ogrgun', ad:'Öğrenci günü', d:'Müşteri +%40, harcama −%15', m:{ spawn:1.4, spend:.85 } }, { id:'vip', ad:'Seçkin misafirler', d:'Harcama +%35, sabır −%20', m:{ spend:1.35, patience:.8 } },
  { id:'cay', ad:'Çaylar bizden', d:'Mutluluk +8, siparişler %40 daha sık ama ürün fiyatı −%20', m:{ mood:8, order:1.4, food:.8 } }, { id:'bakim', ad:'Bakım günü', d:'Arıza −%70, müşteri −%10', m:{ fault:.3, spawn:.9 } },
  { id:'happy', ad:'İndirim saati', d:'Saat ücreti −%20, itibar kazancı iki kat', m:{ price:.8, rep:2 } }, { id:'maraton', ad:'Oyun maratonu', d:'Oturumlar %50 uzun, sipariş +%20', m:{ mins:1.5, order:1.2 } },
  { id:'zam', ad:'Fiyat denemesi', d:'Saat ücreti +%30, sabır −%15', m:{ price:1.3, patience:.85 } }, { id:'tost', ad:'Tost festivali', d:'Yiyecek geliri +%50', m:{ food:1.5 } },
  { id:'temiz', ad:'Bal dök yala', d:'Çöp −%60, mutluluk +4', m:{ litter:.4, mood:4 } }, { id:'gece', ad:'Gece mesaisi', d:'Kapanış 02.00', m:{ late:120 } },
  { id:'guven', ad:'Sıkı denetim', d:'Kimse kaçamaz, sabır −%10', m:{ thief:0, patience:.9 } }, { id:'xp', ad:'Çıraklık', d:'Tecrübe +%60, gelir −%10', m:{ xp:1.6, income:.9 } },
  { id:'risk', ad:'Aşırı hız aşırtma', d:'Bilgisayarlar +1 nesil çalışır, arıza iki kat', r:2, m:{ tier:1, fault:2 } }, { id:'yayin', ad:'Canlı yayın akşamı', d:'Akşam saatleri iki kat kalabalık', r:2, m:{ evening:2 } },
  { id:'bahsis', ad:'Bahşiş kavanozu', d:'Bahşişler üç kat', r:2, m:{ tip:3 } }, { id:'sessiz', ad:'Sessiz sabah, çılgın akşam', d:'Sabah −%50, akşam +%80, harcama +%15', r:2, m:{ morning:.5, evening:1.8, spend:1.15 } },
  { id:'altin', ad:'Altın gün', d:'Bütün gelirler +%50', r:3, m:{ income:1.5 } }, { id:'akin', ad:'Akın var', d:'Müşteri iki kat, itibar ve tecrübe +%50', r:3, m:{ spawn:2, rep:1.5, xp:1.5 } },
  { id:'kumar', ad:'Her şey olur', d:'Gün içinde üç kat fazla olay, tecrübe +%40', r:2, m:{ events:3, xp:1.4 } }, { id:'dayan', ad:'Yıpranmaz donanım', d:'Bugün hiçbir şey bozulmaz', r:3, m:{ fault:0 } },
];
export const WEATHER = {
  acik:{ ad:'Açık', t:22, foto:'istanbul2', m:{}, not:'Güneş açtı, sokak hareketlendi.' }, bulut:{ ad:'Bulutlu', t:17, foto:'cloudy', m:{ spawn:1.05 } }, yagmur:{ ad:'Yağmurlu', t:13, foto:'rain', rain:.55, d:'Sokak seyrek, ama giren uzun oturur ve yerler çamurlanır', m:{ spawn:.93, litter:1.4, mins:1.22, order:1.1 }, not:'Yağmur başladı. Gelen azalır ama giren uzun oturur.' }, saganak:{ ad:'Sağanak', t:11, foto:'storm', rain:1, d:'Kimse kolay kolay çıkmaz; içeridekiler de gitmek istemez', m:{ spawn:.74, litter:1.7, mins:1.4, order:1.25 }, not:'Sağanak bastırdı, gök gürlüyor. İçeridekiler kolay kalkmaz.' }, sis:{ ad:'Sisli', t:9, foto:'fog', fog:1, d:'Tabelan zor seçiliyor', m:{ spawn:.92, order:1.08 }, not:'Sokağa sis çöktü.' }, sicak:{ ad:'Bunaltıcı sıcak', t:36, foto:'sun', m:{ heat:1, order:1.25 }, d:'Klima yoksa gelen azalır, soğuk içecek çok gider' }, soguk:{ ad:'Ayaz', t:1, foto:'wind', m:{ spawn:.9, mins:1.2, order:1.15 }, d:'Sıcak içecek isteyen artar' }, kar:{ ad:'Karlı', t:-2, foto:'snow', snow:1, d:'Yollar yavaş, çay çok satar', m:{ spawn:.82, mins:1.3, order:1.35, litter:1.25 }, not:'Kar başladı! Sokak beyaza bürünüyor.' },
};

// Gün içi olaylar. fx: money, rep, xp, mood, buff:{k,v,dk}, power, net, group, sum
export const EVENTS = [
  { id:'elk', ad:'Elektrik gitti', d:'Sokağın sigortası attı. Kasanın arkasındaki panodan jeneratörü devreye al.', act:'power', min:3 },
  { id:'net', ad:'İnternet koptu', d:'Modem kırmızı yanıyor. Kasanın arkasındaki modemi yeniden başlat.', act:'net', min:2 },
  { id:'grup', ad:'Kalabalık grup kapıda', d:'Altı arkadaş aynı anda oynamak istiyor.', c:[{ t:'Buyur et', fx:{ group:6 }, r:'Grup içeri doluştu.' },{ t:'Grup indirimi yap', fx:{ group:8, buff:['price',.85,120] }, r:'Haber yayıldı, sekiz kişi geldiler.' },{ t:'Yer yok de', fx:{ rep:-1 }, r:'Biraz bozuldular.' }], min:3 },
  { id:'denet', ad:'Belediye denetimi', d:'Zabıta temizliğe bakıyor.', act:'inspect', min:4 },
  { id:'yayin', ad:'Yayıncı aradı', d:'Akşam kafenden canlı yayın açmak istiyor, 600 ₺ ekipman desteği rica ediyor.', c:[{ t:'Destek ver (600 ₺)', need:600, fx:{ money:-600, rep:4, buff:['spawn',1.6,240] }, r:'Yayın başladı, sohbet kafenin adresini soruyor.' },{ t:'Bedava gelsin', chance:.45, fx:{ rep:3, buff:['spawn',1.4,200] }, bad:{ rep:-1 }, r:'Kabul etti!', rb:'Başka kafeye gitti.' },{ t:'Teşekkür et', fx:{}, r:'Sakin bir akşam olsun.' }], min:3 },
  { id:'cuzdan', ad:'Unutulan cüzdan', d:'Bir masanın altında içi dolu bir cüzdan var.', c:[{ t:'Sahibini bul', fx:{ rep:4, xp:30 }, r:'Sahibi gözyaşlarıyla teşekkür etti, herkese anlatıyor.' },{ t:'Kayıp kutusuna koy', fx:{ rep:1 }, r:'Akşama doğru biri sordu ve aldı.' },{ t:'İçindeki parayı al', fx:{ money:700, rep:-7 }, r:'Kamera kaydı mahalle grubunda dolaşıyor.' }], min:2 },
  { id:'rakip', ad:'Rakip kampanya yaptı', d:'Karşı sokaktaki Turbo Net bugün yarı fiyat.', c:[{ t:'Fiyat kır', fx:{ buff:['price',.75,240,'spawn',1.35] }, r:'Savaş başladı. Kasa ince, salon dolu.' },{ t:'Kaliteye güven', fx:{ buff:['spawn',.75,180], rep:2 }, r:'Gelen az ama memnun.' },{ t:'Çay ikramı başlat (300 ₺)', need:300, fx:{ money:-300, mood:12, rep:2 }, r:'Kimse yerinden kalkmadı.' }], min:4 },
  { id:'dogum', ad:'Doğum günü', d:'Müşterilerden birinin doğum günü. Arkadaşları göz kırpıyor.', c:[{ t:'Pasta al (250 ₺)', need:250, fx:{ money:-250, mood:15, rep:3 }, r:'Bütün salon alkışladı.' },{ t:'Anons yap', fx:{ mood:6, rep:1 }, r:'Utandı ama güldü.' },{ t:'Karışma', fx:{}, r:'Kendi aralarında kutladılar.' }], min:2 },
  { id:'hurda', ad:'Spot donanım', d:'Kapıya kamyonet yanaştı: “Kapanan kafeden çıktı abi, 1.500 ₺ hepsi.”', c:[{ t:'Al (1.500 ₺)', need:1500, chance:.6, fx:{ money:-1500, upg:2 }, bad:{ money:-1500 }, r:'Sağlam çıktı! İki bilgisayar bir nesil atladı.', rb:'Kutuların yarısı tuğla doluydu.' },{ t:'Kalsın', fx:{ xp:10 }, r:'Kamyonet uzaklaştı.' }], min:5 },
  { id:'mac', ad:'Derbi akşamı', d:'Mahalle derbiyi izleyecek yer arıyor.', c:[{ t:'Büyük ekranı kur', fx:{ group:5, buff:['order',2.2,200,'loud',2] }, r:'Gol sesleri sokağa taştı.' },{ t:'Sessiz bölge ilan et', fx:{ rep:2, buff:['patience',1.3,200] }, r:'Oyuncular minnettar.' }], min:4 },
  { id:'komsu', ad:'Komşu şikâyeti', d:'Üst kattaki teyze gürültüden uyuyamıyor.', c:[{ t:'Çay götür, özür dile', fx:{ rep:2, xp:15 }, r:'Teyze sana kurabiye verdi.' },{ t:'Yalıtım yaptır (900 ₺)', need:900, fx:{ money:-900, rep:4, buff:['loud',.3,600] }, r:'Kalıcı barış.' },{ t:'Duymazdan gel', fx:{ rep:-3 }, r:'Mahalle grubuna yazmış.' }], min:3 },
  { id:'haber', ad:'Yerel gazete', d:'Muhabir “mahalle kafeleri” dosyası hazırlıyor.', c:[{ t:'Röportaj ver', fx:{ rep:4 }, r:'Güzel bir yarım sayfa çıktı.' },{ t:'Müşteriler konuşsun', fx:{ byMood:6 }, r:'Söylediklerini aynen yazdılar.' }], min:5 },
  { id:'gunc', ad:'Dev güncelleme', d:'En sevilen oyuna 90 GB güncelleme geldi.', c:[{ t:'Hemen indir', fx:{ buff:['spawn',.8,60], mood:8 }, r:'Bir saat yavaşladık ama herkes yeni haritada.' },{ t:'Gece indir', fx:{ mood:-5 }, r:'Biraz homurdandılar.' }], min:2 },
  { id:'staj', ad:'Stajyer kapıda', d:'Bilgisayar programcılığı öğrencisi bir gün yanında çalışmak istiyor.', c:[{ t:'Kabul et', fx:{ repair:1, xp:25 }, r:'Bütün bilgisayarları elden geçirdi.' },{ t:'Şimdi olmaz', fx:{}, r:'Numarasını bıraktı.' }], min:3 },
  { id:'fatura', ad:'Sürpriz fatura', d:'Geçen dönemden kalan bir fark faturası geldi.', c:[{ t:'Öde', fx:{ moneyPct:-.06 }, r:'Kapandı gitti.' },{ t:'İtiraz et', chance:.5, fx:{ xp:20 }, bad:{ moneyPct:-.1 }, r:'Haklı çıktın, silindi.', rb:'İtiraz reddedildi, faiziyle ödedin.' }], min:4 },
];

// Müdavimler. Her biri seninle birlikte ilerleyen bir hikâye. need: gereken para, fx yukarıdakiyle aynı.
export const REGULARS = [
  { id:'nihat', ad:'Nihat Amca', look:'Male_Adult_03', type:'emekli', day:1, bonus:{ order:1.08 }, bonusT:'Siparişler +%8', steps:[
    { d:'“Evladım, şu fareyi tutmayı bir türlü beceremiyorum. Torunum Kanada’da, görüntülü konuşacakmışız.”', c:[{ t:'Yanına otur, sabırla öğret', fx:{ rep:2, xp:20 }, r:'Yirmi dakika sonra ilk e-postasını attı: “ALO”.' },{ t:'Kâğıda adım adım yaz', fx:{ xp:15 }, r:'Kâğıdı katlayıp gömlek cebine koydu.' }] },
    { d:'“Torun aradı! Ama sesi kesik kesik geliyor. Bu alet beni duyuyor mu?”', c:[{ t:'İyi bir kulaklık hediye et (350 ₺)', need:350, fx:{ money:-350, rep:4 }, r:'“Yanımda gibi konuştu,” dedi, gözleri doldu.' },{ t:'Mikrofon ayarını düzelt', fx:{ rep:1 }, r:'Artık bütün salon Kanada’daki havayı biliyor.' }] },
    { d:'“Torun yazın geliyor. Ona burayı göstereceğim. Emekli kahvesindekileri de getireyim mi?”', c:[{ t:'Hepsinin yeri hazır', fx:{ group:4, rep:4 }, r:'Emekliler köşesi kuruldu. Çay ocağı hiç soğumuyor.' },{ t:'Sabahları sakin, sabah gelin', fx:{ rep:3, money:500 }, r:'Sabah saatleri artık dolu.' }] } ] },
  { id:'ece', ad:'Ece', look:'Female_Adult_12', type:'espor', day:2, bonus:{ rep:1.12 }, bonusT:'İtibar kazancı +%12', steps:[
    { d:'“Takımdan attılar, ‘refleksin yok’ dediler. Burada her gece çalışacağım, saat ücretini biraz kırsan?”', c:[{ t:'Yarı fiyat, senden iyi oyuncu çıkar', fx:{ money:-200, rep:2 }, r:'Klavyenin sesi o gece hiç kesilmedi.' },{ t:'Herkese aynı fiyat', fx:{ money:100 }, r:'Başını salladı, yine de geldi.' }] },
    { d:'“Elemelere çağrıldım! Ama bu fareyle olmaz. Bir de… kafenin adını formaya yazsam?”', c:[{ t:'Sponsor ol (1.200 ₺)', need:1200, fx:{ money:-1200, rep:5 }, r:'Formanın sırtında artık senin tabelan var.' },{ t:'Dükkânın en iyi masasını ayır', fx:{ rep:3 }, r:'O masaya kimse oturmuyor.' }] },
    { d:'“Finaldeyiz. Yayında ‘nerede yetiştin?’ diye soracaklar.”', c:[{ t:'Kafede izleme gecesi yap (800 ₺)', need:800, fx:{ money:-800, rep:7, buff:['spawn',1.8,300] }, r:'Kupa kalktığında sokak inledi. Kupanın kopyası rafında duruyor.' },{ t:'Sen oyununu oyna', fx:{ rep:4 }, r:'“VOLTKAN’te yetiştim,” dedi, canlı yayında.' }] } ] },
  { id:'koray', ad:'Koray', look:'Male_Adult_18', type:'gececi', day:3, bonus:{ fault:.88 }, bonusT:'Arızalar −%12', steps:[
    { d:'Kapüşonlu genç üç saattir oyun açmadı. Ekranda sadece yeşil yazılar var. “Zararlı bir şey değil,” diyor.', c:[{ t:'Ne yaptığını sor', fx:{ xp:20 }, r:'Açık bulup firmalara bildiriyormuş. Belgelerini gösterdi.' },{ t:'Uzaktan izle', fx:{}, r:'Kapanışta “iyi geceler patron” deyip çıktı.' }] },
    { d:'“Patron, ağında yabancı biri var. Turbo Net’ten bağlanıyor, fiyat listeni okuyor.”', c:[{ t:'Kapatmasını iste', fx:{ rep:2, xp:25 }, r:'On dakikada kapı kapandı.' },{ t:'Sahte liste bırakalım', fx:{ money:900 }, r:'Turbo Net ertesi gün komik bir fiyat açıkladı.' }] },
    { d:'“Bir güvenlik firması iş teklif etti. İlk ofisim burası sayılır. Sistemini baştan kurayım mı, hediyem olsun.”', c:[{ t:'Buyur, kasa senin', fx:{ repair:1, rep:4 }, r:'Bilgisayarlar yağ gibi. Köşeye küçük bir imza bırakmış.' }] } ] },
  { id:'selma', ad:'Selma Hoca', look:'Female_Adult_09', type:'beyaz', day:4, bonus:{ mood:3 }, bonusT:'Mutluluk +3', steps:[
    { d:'“Ben karşı lisenin edebiyat öğretmeniyim. Buraya önyargıyla geldim, açık söyleyeyim.”', c:[{ t:'Bir çay ısmarla, anlat', fx:{ money:-15, rep:3 }, r:'“Kütüphanemizden sessiz,” dedi, şaşırarak.' },{ t:'Etrafı gezdir', fx:{ rep:2 }, r:'Her masayı tek tek inceledi.' }] },
    { d:'“Velilerle konuştum. Hafta sonu sabahları burada yazı atölyesi yapsak?”', c:[{ t:'Sabahlar sizin, ücretsiz', fx:{ rep:5, money:-300 }, r:'İlk öykünün adı: “VOLTKAN’in Kedisi”. Kedin yok.' },{ t:'Küçük bir ücretle olur', fx:{ money:600, rep:2 }, r:'Makul buldu.' }] },
    { d:'“Öğrencilerin kitabı basıldı. İmza gününü burada yapmak istiyorlar.”', c:[{ t:'Afiş bastır (500 ₺)', need:500, fx:{ money:-500, rep:7, group:5 }, r:'Kitabın ilk sayfası sana ithaf edilmiş.' },{ t:'Kapımız açık', fx:{ rep:4, group:3 }, r:'Masaların üstü imzalı kitaplarla doldu.' }] } ] },
  { id:'tolga', ad:'Kurye Tolga', look:'Male_Adult_06', type:'taraftar', day:5, bonus:{ stock:.9 }, bonusT:'Stok −%10', steps:[
    { d:'“Abi sırılsıklam oldum, sipariş gelene kadar şurada iki dakika ısınsam?”', c:[{ t:'Sıcak çay ver', fx:{ money:-15, rep:2 }, r:'Kaskını kurutucuya koydu, yüzü güldü.' },{ t:'Masa açarsan otur', fx:{ money:40 }, r:'Yarım saat futbol oynadı.' }] },
    { d:'“Motor bozuldu, bu ay kirayı çıkaramam. Bana 1.000 borç?”', c:[{ t:'Ver (1.000 ₺)', need:1000, fx:{ money:-1000, rep:2, flag:'tolga' }, r:'“Unutmam,” dedi.' },{ t:'Yarı zamanlı iş teklif et', fx:{ rep:3, buff:['staff',1.3,400] }, r:'Boş saatlerinde tepsi taşıyor.' },{ t:'Veremem', fx:{}, r:'Anladı ama sesi düştü.' }] },
    { d:'“Kendi kurye şirketimi kurdum abi! İlk müşterim sen ol, toptancıdan malı ben taşırım.”', c:[{ t:'El sıkış', fx:{ money:1800, rep:4 }, r:'Zarfın içinde bir de borç faizi var: iki derbi bileti.' }] } ] },
  { id:'derya', ad:'Derya', look:'Female_Adult_08', type:'yayinci', day:6, bonus:{ spawn:1.08 }, bonusT:'Müşteri +%8', steps:[
    { d:'“Yayına yeni başladım, üç izleyicim var. Biri annem. Arka planda konuşsan garip olur mu?”', c:[{ t:'Yayına gir, selam ver', fx:{ rep:2, xp:15 }, r:'“Patron” diye bir emoji yapmışlar.' },{ t:'Işığı ayarla, sen konuş', fx:{ rep:1 }, r:'Görüntü bir anda profesyonelleşti.' }] },
    { d:'“Bir marka bana gelip burayı kötülememi istedi. Para iyi.”', c:[{ t:'Doğru bildiğini yap', fx:{ rep:4 }, r:'Teklifi canlı yayında okudu. Turbo Net sessizliğe büründü.' },{ t:'Fazlasını ben vereyim (1.500 ₺)', need:1500, fx:{ money:-1500, rep:3 }, r:'Aldı ama biraz kırıldı.' }] },
    { d:'“Yüz bin kişi olduk! Kutlama yayını nerede olacak, tahmin et.”', c:[{ t:'Salonu süsle (1.000 ₺)', need:1000, fx:{ money:-1000, rep:8, buff:['spawn',2,300] }, r:'Kapıda kuyruk var. Bazıları ilk kez masaüstü bilgisayar görüyor.' },{ t:'Olduğu gibi, doğal', fx:{ rep:5, buff:['spawn',1.5,300] }, r:'“En sevdiğim yer değişmesin,” dedi.' }] } ] },
  { id:'rasim', ad:'Usta Rasim', look:'Male_Adult_14', type:'emekli', day:8, bonus:{ hw:.93 }, bonusT:'Donanım −%7', steps:[
    { d:'“Kırk yıl televizyon tamir ettim. Şu kasanın fanı ağlıyor, duymuyor musun?”', c:[{ t:'Tornavidayı uzat', fx:{ repair:1, xp:20 }, r:'Üç dakikada susturdu.' },{ t:'Hallederiz usta', fx:{}, r:'“Ağlatma,” dedi giderken.' }] },
    { d:'“Dükkânı kapatıyorum. Raflarda kırk yıllık parça var. Hurdacı kiloyla istiyor.”', c:[{ t:'Hepsini al (2.000 ₺)', need:2000, fx:{ money:-2000, upg:3, rep:2 }, r:'Üç bilgisayara can verdi. Kalanı vitrinde.' },{ t:'Satmasına yardım et', fx:{ money:400, rep:3 }, r:'Koleksiyoncular kapıda sıra oldu.' }] },
    { d:'“Evde duramıyorum evlat. Haftada iki gün gelip çocuklara lehim öğretsem?”', c:[{ t:'Arka köşe senin atölyen', fx:{ rep:6, xp:60 }, r:'Kapıya “Rasim Usta Lehim Akademisi” yazdı.' }] } ] },
  { id:'melis', ad:'Melis', look:'Female_Adult_05', type:'beyaz', day:10, bonus:{ spend:1.07 }, bonusT:'Harcama +%7', steps:[
    { d:'“Oyun stüdyosu kuruyorum ama param sadece bilgisayar kiralamaya yetiyor. Gündüzleri burada çalışsam?”', c:[{ t:'Aylık paket yapalım', fx:{ money:900 }, r:'Köşedeki masa bir ofise dönüştü.' },{ t:'Başarırsan ödersin', fx:{ rep:3 }, r:'Bir kâğıda “borç: bir kafe” yazıp duvara astı.' }] },
    { d:'“Oyunun demosu hazır. İçinde bir internet kafe var. Müşterilere denetebilir miyim?”', c:[{ t:'Bütün masalara kur', fx:{ mood:10, rep:3 }, r:'Herkes patronun karikatürünü tanıdı.' },{ t:'İki masa yeter', fx:{ xp:25 }, r:'On sayfa not aldı.' }] },
    { d:'“Oyun çıktı ve satıyor! Sana bir pay teklif edeyim: ya şimdi para ya da adın jenerikte.”', c:[{ t:'Para', fx:{ money:6000 }, r:'Hesaba geçti. Yine de jeneriğe yazmış.' },{ t:'Jenerik', fx:{ rep:10 }, r:'“Özel teşekkür: VOLTKAN” yazısı dünyayı dolaşıyor.' }] } ] },
  { id:'cem', ad:'Cem', look:'Male_Adult_10', type:'espor', day:12, bonus:{ tip:1.3 }, bonusT:'Bahşiş +%30', steps:[
    { d:'Klavyeye vurdu. “Hile var bu oyunda!” Bütün salon ona bakıyor.', c:[{ t:'Dışarı çıkar, hava alın', fx:{ rep:2, xp:20 }, r:'İşten çıkarılmış. Uzun uzun konuştunuz.' },{ t:'Uyar', fx:{ mood:3 }, r:'Sustu, ama yumruğu sıkılı.' }] },
    { d:'“Geçen gün için kusura bakma. Turnuva düzenlemeyi bilir misin? Ben eskiden hakemdim.”', c:[{ t:'Bize düzen kur', fx:{ rep:4 }, r:'Duvara jilet gibi bir eşleşme tablosu çizdi.' },{ t:'Önce klavyeyi öde', fx:{ money:400 }, r:'Ödedi. Gülerek.' }] },
    { d:'“Federasyon beni baş hakem yaptı. Bir teklifim var: resmî eleme salonu siz olun.”', c:[{ t:'Kabul', fx:{ rep:8, money:2500 }, r:'Kapıya resmî levha çakıldı.' }] } ] },
  { id:'zehra', ad:'Zehra', look:'Female_Adult_06', type:'ogrenci', day:14, bonus:{ xp:1.12 }, bonusT:'Tecrübe +%12', steps:[
    { d:'“Mimarlık bitirme projem var, evdeki bilgisayar çizimi açmıyor. Teslim yarın sabah.”', c:[{ t:'Kapanıştan sonra kal', fx:{ rep:4 }, r:'Sabaha karşı “bitti!” diye bağırdı.' },{ t:'En hızlı masayı ver', fx:{ rep:2, money:120 }, r:'Çizim bir dakikada açıldı.' }] },
    { d:'“Projem derece aldı. Hocam gerçek bir mekân için uygulamamı istiyor. Burası olur mu?”', c:[{ t:'Olur, çiz (1.000 ₺)', need:1000, fx:{ money:-1000, rep:3, mood:8 }, r:'Masaların yerini üç kez değiştirdi. Haklıymış.' },{ t:'Sadece fikir ver', fx:{ xp:40 }, r:'Defterine bir plan bıraktı.' }] },
    { d:'“İlk ofisimi açtım. İkinci şuben olursa çizimi benden.”', c:[{ t:'Söz verdin', fx:{ rep:5, money:2000 }, r:'Çerçeveli çizim artık kasanın arkasında.' }] } ] },
];
// Tek seferlik küçük karşılaşmalar, {ad} oyunda doldurulur.
export const ENCOUNTERS = [
  { d:'{ad} fısıldıyor: “Param çıkışmadı. Kimliğimi bıraksam, yarın getirsem?”', c:[{ t:'Güven', chance:.75, fx:{ rep:2, money:150 }, bad:{ rep:0 }, r:'Ertesi gün fazlasıyla getirdi.', rb:'Bir daha görünmedi.' },{ t:'Bulaşığa geçir', fx:{ mood:2 }, r:'Bardaklar pırıl pırıl.' }] },
  { d:'{ad}: “Yan masadaki hesabımı çaldı galiba, eşyalarım gitmiş!”', c:[{ t:'İkisini konuştur', fx:{ rep:2, xp:15 }, r:'Yanlış anlaşılma çıktı, birlikte oynuyorlar.' },{ t:'Kayıtlara bak', fx:{ xp:25 }, r:'Hesabı evdeki kardeşi kullanmış.' }] },
  { d:'{ad} iddiaya giriyor: “Beni yenersen hesabı iki kat öderim.”', c:[{ t:'Otur, oyna', chance:.5, fx:{ money:320, xp:20 }, bad:{ money:-120, xp:20 }, r:'Son raundda aldın!', rb:'Rezil oldun, çay senden.' },{ t:'İşim var', fx:{}, r:'“Korktu,” dedi arkadaşına.' }] },
  { d:'{ad} çekiniyor: “Şu kızla tanışmak istiyorum. Aynı oyunu açar mısın bize?”', c:[{ t:'Yan yana oturt', fx:{ rep:2, mood:4 }, r:'İkisi de saati unuttu.' },{ t:'Kendin konuş', fx:{ xp:15 }, r:'Cesaretini topladı. Çay istediler, iki tane.' }] },
  { d:'{ad}: “Evden kaçan kedim buraya girmiş olabilir mi?”', c:[{ t:'Birlikte ara', fx:{ rep:3 }, r:'Kasanın sıcak fanının yanında uyuyormuş.' },{ t:'İlan as', fx:{ rep:1 }, r:'Akşam biri buldu.' }] },
  { d:'{ad}: “Oyun fuarı için kafenizde çekim yapsak? Bir saat sürer.”', c:[{ t:'Kira karşılığı olur', fx:{ money:500 }, r:'Çekim iki saat sürdü ama ödediler.' },{ t:'Adımızı yazın yeter', fx:{ rep:3 }, r:'Jenerikte beş saniye kaldınız.' }] },
  { d:'{ad}: “Bu fiyat fazla değil mi? Turbo Net daha ucuz.”', c:[{ t:'Saygıyla açıkla', fx:{ rep:1, xp:10 }, r:'Koltukları deneyince ikna oldu.' },{ t:'Bu seferlik indirim', fx:{ money:-40, rep:2 }, r:'Yarın arkadaşlarını getirecekmiş.' },{ t:'Kapı orada', fx:{ rep:-2 }, r:'Gitti ve yorum yazdı.' }] },
  { d:'{ad} seslendi: “Bilgisayar programı yazmayı öğrenmek istiyorum, nereden başlasam?”', c:[{ t:'İlk satırı birlikte yaz', fx:{ xp:35, rep:1 }, r:'Ekranda “Merhaba dünya”. Yüzünde güneş.' },{ t:'Bir kurs öner', fx:{ xp:15 }, r:'Not aldı.' }] },
  { d:'{ad} üç gündür aynı oyunda. Gözleri kıpkırmızı.', c:[{ t:'Zorla mola verdir', fx:{ rep:3 }, r:'Bir tost yiyip eve, uyumaya gitti.' },{ t:'Annesini ara', fx:{ rep:2, xp:10 }, r:'Annesi iki poşet dolmayla geldi.' }] },
  { d:'{ad}: “Eski sevgilim az sonra buraya gelecek. Beni sakla!”', c:[{ t:'Arka masaya al', fx:{ mood:3, xp:15 }, r:'Klavyenin arkasından operasyon yönetti.' },{ t:'Yüzleş', chance:.5, fx:{ rep:2 }, bad:{ mood:-4 }, r:'Barıştılar!', rb:'Bütün salon kavgayı dinledi.' }] },
];
export const REVIEWS = {
  5:['Evim gibi, hatta evimden hızlı.','Çay sıcak, internet hızlı, patron ilgili.','{oyun} burada akıyor!','Koltuktan kalkmak istemedim.','Mahallenin en iyisi, tartışmam.'],
  4:['Güzel yer, bir tık daha sessiz olabilir.','{oyun} için ideal, yine gelirim.','Fiyat fena değil, ortam iyi.'],
  3:['Eh işte. Beklettiler biraz.','Bilgisayar idare eder.','Ne iyi ne kötü.'],
  2:['{oyun} takıldı durdu.','Masa kirliydi, kimse bakmadı.','Siparişim gelmedi sayılır.'],
  1:['Bir daha gelmem.','Sırada beklemekten ağaç oldum.','Turbo Net bundan iyidir.'],
};
export const CONTRACTS = [
  { k:'serve', t:'{n} müşteriyi uğurla', n:[8,3] }, { k:'food', t:'Yiyecek içecekten {n} ₺ kazan', n:[250,180], money:1 }, { k:'five', t:'{n} tane beş yıldız al', n:[4,2] }, { k:'clean', t:'{n} çöp topla ya da masa sil', n:[8,3] },
  { k:'repair', t:'{n} bilgisayar onar', n:[2,.6] }, { k:'earn', t:'Toplam {n} ₺ gelir yap', n:[1500,900], money:1 }, { k:'order', t:'{n} sipariş yetiştir', n:[6,2.5] }, { k:'catch', t:'{n} kaçağı yakala', n:[1,.3], lvl:3 },
  { k:'genre', t:'{n} {genre} oyuncusu ağırla', n:[4,1.6] }, { k:'type', t:'{n} {type} ağırla', n:[3,1] }, { k:'story', t:'{n} müşteriyle dertleş', n:[1,.2] }, { k:'job', nd:'atolye', t:'Atölyeden {n} iş teslim et', n:[1,.35] }, { k:'fit', t:'{n} kişiyi donanımı yeten masaya oturt', n:[8,3] }, { k:'exact', t:'Para üstünü {n} kez doğru ver', n:[4,1] },
];
export const LEAGUES = ['Mahalle Kupası','İlçe Kupası','Şehir Ligi','Bölge Ligi','Ulusal Lig','Avrupa Serisi','Dünya Finali'];
