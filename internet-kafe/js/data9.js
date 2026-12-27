// Parça parça bilgisayar: masa, kasa, monitör, klavye, fare, kulaklık, koltuk. Pazar, kargo, internet paketi ve faturalar. Veri dosyası: burada kural yok.
import * as D from './data.js';

// ---------- parça türleri ----------
// pay: fiyattaki payı, ag: masanın sınıfındaki ağırlığı, kb: takılınca sokulacak kablo sayısı, sart: olmadan masa açılmaz, kt: koli ölçüsü (yarım boy)
export const PSL = {
  masa:{ ad:'Masa', ne:'masayı', pay:.09, ag:.07, kb:0, sart:1, kt:[.62, .09, .36], kg:22 },
  kasa:{ ad:'Kasa', ne:'kasayı', pay:.48, ag:.44, kb:2, sart:1, kt:[.17, .27, .27], kg:11 },
  mon:{ ad:'Monitör', ne:'monitörü', pay:.2, ag:.19, kb:1, sart:1, kt:[.36, .24, .11], kg:6 },
  klav:{ ad:'Klavye', ne:'klavyeyi', pay:.05, ag:.06, kb:0, sart:1, kt:[.25, .04, .1], kg:1.4 },
  fare:{ ad:'Mouse', ne:'mouse’u', pay:.04, ag:.07, kb:0, sart:1, kt:[.09, .05, .12], kg:.5 },
  kul:{ ad:'Kulaklık', ne:'kulaklığı', pay:.05, ag:.06, kb:0, kt:[.12, .12, .07], kg:.8 },
  kolt:{ ad:'Koltuk', ne:'koltuğu', pay:.09, ag:.11, kb:0, sart:1, kt:[.33, .33, .2], kg:14 },
};
export const SIRA9 = ['masa', 'kasa', 'mon', 'klav', 'fare', 'kul', 'kolt'];
// ---------- modeller ----------
// [marka, model, sınıf kademesi, özellik]. Markaların hepsi uydurma, harfleriyle oynandı
export const MODEL = {
  masa:[
    ['OKUL', 'Memur masası', 1, 'Devlet dairesinden çıkma, çekmeceli meşe'], ['İKEYA', 'Lakka beyaz', 1, 'İnce ayaklı, hafif ve ucuz'], ['BELONA', 'Ceviz çalışma', 2, 'Koyu ceviz tabla, metal ayak'],
    ['SEKRETLAP', 'Z-Bacak', 3, 'Karbon desenli ilk oyuncu masası, bardaklık dahil'], ['ERGOTRON+', 'Beyaz arena', 4, 'Beyaz tabla, pembe ve mavi ışık şeridi'], ['VOLTKAN', 'K-Bacak RGB', 5, 'Geniş mat, kenarı baştan başa ışıklı'],
    ['YÜKSEL', 'Motorlu ayaklı', 6, 'Tuşla yükselir, bambu tabla'], ['ASOS ROK', 'Cam kokpit', 7, 'Dumanlı cam tabla, içi ışıklı'], ['VOLTKAN', 'Arena kabini', 8, 'Yan panelli turnuva kabini, isimlik ekranlı'],
  ],
  kasa:[
    ['VESTELO', 'Bej kule 2003', 1, 'Disket sürücüsü hâlâ üstünde. Uçak gibi ses çıkarır'], ['HAPE', 'Ofis kasası', 1, 'Dört çekirdek, tümleşik görüntü'], ['KASPER', 'Nirvana', 2, 'GeForse GT 1030, 8 GB'],
    ['ZALMANN', 'Meş 3', 3, 'HVIDIA GTX 1660, 16 GB, önden üfler'], ['KULER MASTER', 'Kırmızı köşe', 4, 'HVIDIA RTX 3060, camlı yan kapak'], ['KORSAYR', 'Üç halka', 5, 'AMT RX 6800, üç ışıklı fan'],
    ['ENZEXT', 'Beyaz H', 6, 'HVIDIA RTX 4070, sıvı soğutma'], ['LİYAN Lİ', 'Akvaryum', 7, 'HVIDIA RTX 4080, iki yanı cam'], ['VOLTKAN', 'Titan', 8, 'HVIDIA RTX 4090, açık iskelet'], ['VOLTKAN', 'Reaktör', 9, 'HVIDIA RTX 5090, çekirdeği dışarıdan görünen silindir'],
  ],
  mon:[
    ['LİDERTEK', '17" tüplü', 1, '60 Hz, 14 kilo. Üstünde kedi uyur'], ['AKÇER', '19" kare', 1, '60 Hz, eski ofis paneli'], ['SAMSUNK', '22" ofis', 2, '75 Hz, Full HD'], ['FİLİPS', '24" ince çerçeve', 3, '100 Hz, IPS panel'],
    ['ASOS TUFF', '24" 144', 4, '144 Hz, kırmızı ayak'], ['MZI', '27" 165', 5, '165 Hz, hafif kavis'], ['BENKO ZOVİ', '25" 240 siperlik', 6, '240 Hz, yan siperlikli turnuva ekranı'], ['ELCİ', '34" ultra geniş', 7, '160 Hz, 21:9 kavisli'],
    ['AOZ', '27" OLED 360', 8, '360 Hz, simsiyah siyahlar'], ['SAMSUNK ODİSE', '49" dev kavis', 9, '240 Hz, iki ekran genişliğinde'],
  ],
  klav:[
    ['VESTELO', 'Bej klavye', 1, 'Harfleri yarı silik'], ['HAPE', 'Ofis klavyesi', 1, 'Sessiz, dümdüz'], ['LOJİTEK', 'İnce tuş', 2, 'Kablosuz görünümlü, makas tuş'], ['RAMPAJ', 'Gökkuşağı', 3, 'Yedi renk ışık, yarı mekanik'],
    ['HAYPERİKS', 'Kırmızı svic', 4, 'Mekanik, kırmızı ışık, kısa gövde'], ['REYZIR', 'Kara dul', 5, 'Mekanik, dalga ışık, bilek desteği'], ['DAKY', 'Beyaz altmış', 6, 'Küçük gövde, spiral kablo'], ['VOLTKAN', 'Köz', 8, 'Manyetik tuş, turnuva sınıfı, alüminyum'],
  ],
  fare:[
    ['VESTELO', 'Bilyeli mouse', 1, 'Altındaki bilye toz toplar'], ['HAPE', 'Ofis mouse’u', 1, '800 DPI, üç tuş'], ['LOJİTEK', 'Sessiz', 2, '1600 DPI'], ['RAMPAJ', 'Canavar', 3, '6 tuş, renkli ışık'],
    ['ESTİLSİRİS', 'Rakip', 4, '12.000 DPI, hafif'], ['REYZIR', 'Ölümkatır', 5, '20.000 DPI, ergonomik'], ['GILORYIS', 'Petek', 6, 'Delikli gövde, 58 gram'], ['VOLTKAN', 'Kıvılcım', 8, 'Kablosuz, 30.000 DPI, şarj yuvası'],
  ],
  kul:[
    ['PİRANYA', 'Dikişli kulaklık', 1, 'Süngeri dökülmüş ama çalışıyor'], ['SONİ', 'Ofis kulaklığı', 2, 'Hafif, mikrofonlu'], ['RAMPAJ', 'Sirius', 3, 'Işıklı, büyük pedli'], ['HAYPERİKS', 'Bulut', 4, 'Kırmızı metal kol, yumuşak ped'],
    ['ESTİLSİRİS', 'Arktis', 6, 'Beyaz, askı bantlı'], ['VOLTKAN', 'Yankı', 8, '7.1 ses, ışıklı stand'],
  ],
  kolt:[
    ['KAHVE', 'Plastik sandalye', 1, 'Yazlık çay bahçesinden'], ['OKUL', 'Ahşap sandalye', 1, 'Sağlam, sert'], ['BÜROSİT', 'Kumaş ofis koltuğu', 2, 'Kolçaklı, tekerlekli'], ['ERGOHÜMAN', 'File sırtlı', 3, 'Beli destekler, terletmez'],
    ['HAWK+', 'Kırmızı yarışçı', 4, 'Boyun ve bel yastıklı'], ['XDRAYF', 'Mavi yarışçı', 5, 'Yatar sırtlık, 4D kolçak'], ['SEKRETLAP', 'Siyah titan', 6, 'Suni deri, mıknatıslı yastık'], ['ENDA', 'Beyaz prenses', 7, 'Beyaz ve pembe, kedi kulaklı'], ['VOLTKAN', 'Taht', 8, 'Isıtmalı, sırtı ışıklı'],
  ],
};
// aynı kademede birden çok model olabilir; en iyi modelden sonrası "Mk" ile sürer
export const mdl = q => { const L = MODEL[q.s], m = L[Math.min(q.m, L.length - 1)]; return { marka:m[0], ad:m[1] + (q.t > m[2] ? ` Mk ${q.t - m[2] + 1}` : ''), t:m[2], d:m[3] }; };
export const modelBul = (s, t, r = 0) => { const L = MODEL[s]; let b = 0; const e = []; L.forEach((m, i) => { if (m[2] === t) e.push(i); if (m[2] <= t) b = i; }); return e.length ? e[Math.floor(r * e.length) % e.length] : b; };
export const YORUM = { // parçası kötü olunca müşterinin söylediği
  masa:['Masa sallanıyor.', 'Kolumu koyacak yer yok.'], kasa:['Kasa uçak gibi ses çıkarıyor.', 'Oyun takıla takıla açılıyor.'], mon:['Ekran çok küçük.', 'Bu ekran gözümü yordu.', 'Kare atlıyor, 60 hertz mi bu?'], klav:['Klavyede W basmıyor.', 'Tuşlar takılıyor.'],
  fare:['Mouse kayıyor, nişan alamıyorum.', 'Bu mouse kaç yıllık?'], kul:['Kulaklığın tek tarafı çalışmıyor.'], kolt:['Belim tutuldu.', 'Bu sandalyede iki saat oturulmaz.'],
};
export const OVGU = { masa:'Masa kocaman, süper.', kasa:'Kasaya bak, uzay gemisi gibi!', mon:'Şu ekranın akıcılığına bak!', klav:'Klavyenin sesi çok güzel.', fare:'Mouse yağ gibi.', kul:'Adım seslerini bile duyuyorum.', kolt:'Koltuk evdekinden rahat.' };

// ---------- haftanın günleri ve pazar ----------
export const GUN = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
export const gun = d => (d - 1) % 7, pazarMi = d => [2, 5].includes(gun(d)); // çarşamba ve cumartesi
export const pazarKac = d => { let n = 0; while (!pazarMi(d + n)) n++; return n; };
export const TEZGAH = [
  { ad:'Eskici Cemal', look:'Male_Adult_03', s:['kasa', 'mon', 'klav', 'fare'], t:-2, f:[.42, .62], kon:[45, 78], soz:'Ne varsa dök getir, ne istersen seç götür.', c:0xc4471b },
  { ad:'Monitörcü Sevim', look:'Female_Adult_09', s:['mon'], t:0, f:[.58, .8], kon:[70, 97], soz:'Ölü piksel yok, istersen tak dene.', c:0x1f55d6 },
  { ad:'Koltukçu Bayram', look:'Male_Adult_13', s:['kolt', 'masa'], t:0, f:[.55, .78], kon:[62, 95], soz:'Otur bir dene, kalkmak istemezsin.', c:0x23813f },
  { ad:'Çevreci Tuna', look:'Male_Adult_06', s:['klav', 'fare', 'kul'], t:0, f:[.5, .76], kon:[65, 98], soz:'Mouse, klavye, kulaklık. Üç al iki öde demem ama anlaşırız.', c:0x7a3cf0 },
  { ad:'Kasacı Derya', look:'Female_Adult_12', s:['kasa'], t:0, f:[.6, .84], kon:[72, 98], soz:'Hepsi temizlendi, macunu yenilendi.', c:0xe0a81c },
];

// ---------- kargo ----------
export const KARGO = ['ARAZ KARGO', 'YURTİÇİN KARGO', 'MİNGİ KARGO', 'HEPSİCET'];
// ---------- internet ----------
export const NETP = [
  { ad:'ADSL Ekonomik', f:'TÜRK TELEKOP', mb:16, ay:260, lvl:1, d:'Telefon hattından gelir. Üç beş eski kasaya yeter' }, { ad:'VDSL Mahalle', f:'TÜRK TELEKOP', mb:35, ay:480, lvl:1, d:'Dolaptan bakır hat, yağmurda biraz nazlı' },
  { ad:'Fiber 75', f:'SUPERONLAYN', mb:75, ay:860, lvl:2, d:'İlk gerçek fiber. Orta boy salon için' }, { ad:'Fiber 150', f:'SUPERONLAYN', mb:150, ay:1500, lvl:4, d:'Yayın açılsa da kasmaz' },
  { ad:'Kırmızı 300', f:'VODAFOAN', mb:300, ay:2600, lvl:7, d:'Düşük gecikme, oyuncu hattı' }, { ad:'Turuncu 600', f:'TÜRKNETT', mb:600, ay:4600, lvl:10, d:'Simetrik hız, güncellemeler anında iner' },
  { ad:'Metro 1500', f:'SUPERONLAYN İŞ', mb:1500, ay:8800, lvl:14, d:'Binaya özel hat, gecikme 2 ms' }, { ad:'Metro 5000', f:'VOLTKAN AĞ', mb:5000, ay:19000, lvl:20, d:'Turnuva salonları için, sınırsız' },
];
export const NETSOZ = ['Ping 300 oldu ya!', 'İnternet mi bu, kaplumbağa mı?', 'Yine koptuk, takım bana sövüyor.', 'Video bile açılmıyor.', 'Lag yüzünden öldüm!'], NETIYI = ['Ping 5, efsane!', 'Bir saat daha uzatıyorum.', 'Burada net uçuyor.'];
// ---------- faturalar ----------
export const AY = 7, SURE = 3; // kaç oyun günü bir dönem, kaç gün ödeme süresi
export const FAT = { el:{ ad:'Elektrik', f:'BOĞAZİÇE ELEKTRİK', c:'#d98a00', b:'kWh' }, su:{ ad:'Su', f:'İSKİP SU İDARESİ', c:'#0f86c9', b:'m³' }, net:{ ad:'İnternet', f:'', c:'#c01d5e', b:'Mb/sn' } };

// ---------- atari ----------
export const ATARI = [ // [ad, renk, vurgu, oyun, jeton]
  ['PAK ADAM', '#16203f', '#ffd21f', 'yilan', 5], ['UZAY İSTİLASI', '#0b1226', '#4dff7c', 'uzay', 5], ['BLOKTRİS', '#2a0f4a', '#29d3ff', 'blok', 6], ['SOKAK KAVGASI', '#5a0f10', '#ffb21f', 'dovus', 8], ['METAL SÜMÜK', '#28401c', '#ffcf5a', 'uzay', 8], ['TURBO RALLİ', '#0d2f55', '#ff4a2a', 'ralli', 10],
];
Object.assign(D.PLACE.arcade, { w:.8, d0:-.5, d1:1.0, lvl:3, cost:4800, income:0, comfort:4, seat:[.66], solid:[[-.4, -.47, .4, .38]], desc:'Ayakta oynanır. Bekleyenler ve oyunu bitenler jeton atar. Altı farklı makine var' });
// ---------- çöpler ----------
export const COP = ['Kola kutusunu', 'Buruşuk kâğıdı', 'Cips paketini', 'Karton bardağı', 'Kola şişesini', 'Plastik bardağı', 'Pizza kutusunu', 'Peçeteyi', 'Su şişesini', 'Boş koliyi'];

// ---------- masaüstü ----------
export const DUVAR = [['volt', 'VOLTKAN'], ['neon', 'Neon ızgara'], ['cam', 'Buzlu cam'], ['foto:istanbul', 'Boğaz'], ['foto:istanbul2', 'Akşam İstanbul'], ['foto:gaming', 'Oyuncu odası'], ['foto:circuit', 'Devre'], ['foto:storm', 'Fırtına'], ['foto:snow', 'Kar'], ['foto:retro', 'Retro'], ['foto:dog', 'Bizim oğlan'], ['foto:wall3', 'Duvar']];
export const MAGAZA = { // uygulama mağazası: k -> [MB, puan, açıklama]
  ikinci:[84, 4.4, 'Bozuk al, onar, sat. İki günde bir yeni ilan'], borsa:[62, 3.9, 'Donanım ve coin fiyatları, al sat'], reklam:[48, 4.6, 'Mahalleye reklam ver, müşteri çek'], sans:[130, 2.1, 'Şans oyunları. Kasa her zaman kazanır'], oyun:[210, 4.8, 'Boş anlar için mini oyunlar'], maden:[96, 3.3, 'Makineler gece çalışsın, coin çıkarsın'], kamera:[74, 4.5, 'Üç köşeden dükkânı izle'], rakip:[41, 4.0, 'Semtteki rakibi takip et'], rehber:[33, 4.9, 'Arıza teşhis kitabı'], yazilim:[57, 4.2, 'Masalara program kur, gelir ve keyif artsın'], parca:[120, 4.7, 'Atölye için tamir parçası siparişi'],
};
