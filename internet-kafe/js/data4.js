// VOLTKAN büyüme paketi: konsol ve yarış istasyonları, dekor kataloğu, iş kolları, kariyer yolu.
import * as D from './data.js';

// ---------- istasyonlar ----------
// Her istasyon parça parça alınır, elle vidalanır, kablosu takılır. t: sınıf (bilgisayar sınıflarıyla aynı ölçek)
// v: vida noktaları, c: kablolar {n:ad, a:fişin çıktığı yer, b:gireceği yuva}
export const RENK = [['Lav', 0xff4a1c], ['Kırmızı', 0xc4121f], ['Turkuaz', 0x12b8c9], ['Mavi', 0x1f55d6], ['Mor', 0x7a3cf0], ['Fuşya', 0xe5207f], ['Sarı', 0xf2b01e], ['Beyaz', 0xe9e8e4], ['Grafit', 0x3a3e45], ['Zeytin', 0x6c7a34]];
export const IST = {
  ps: { ad:'Konsol köşesi', kisa:'Konsol', carp:1.35, need:['tv', 'con', 'pad', 'seat'], genres:['foot', 'race', 'fps', 'br'], mins:[40, 110], S:{
    tv:{ ad:'Televizyon', y:1.05, z:-.3, d:'Ayaklarını üniteye sabitle, sonra elektriğini ver.', v:[[-.34, .53, -.22], [.34, .53, -.22], [-.34, .53, -.36], [.34, .53, -.36]], c:[{ n:'GÜÇ', k:'#d8d8d8', a:[-.3, .72, -.36], b:[-.78, .2, -.44] }], o:[
      { ad:'VESTLE 43"', t:1, cost:1500, m:43 }, { ad:'ELCİ 50" 4K', t:2, cost:3200, m:50, lvl:3 }, { ad:'SAMSUNK 55" QLED', t:4, cost:7400, m:55, lvl:6 }, { ad:'SONİ 65" OLED', t:6, cost:16500, m:65, lvl:10 }] },
    con:{ ad:'Konsol', y:.62, z:-.2, d:'Fişini tak, görüntü kablosunu televizyona götür.', v:[], c:[{ n:'GÜÇ', k:'#d8d8d8', a:[.72, .56, -.4], b:[-.62, .2, -.44] }, { n:'GÖRÜNTÜ', k:'#ffb03a', a:[.66, .56, -.4], b:[.2, .84, -.36] }], o:[
      { ad:'NİNTENDA KLASİK', t:1, cost:900, m:'nes' }, { ad:'PLAYSTETİON 4', t:2, cost:2300, m:'ps4' }, { ad:'XBOKS SERİ S', t:3, cost:4300, m:'xb', lvl:4 }, { ad:'PLAYSTETİON 5', t:5, cost:9200, m:'ps5', lvl:7 }, { ad:'PLAYSTETİON 5 PRO', t:7, cost:19500, m:'ps5p', lvl:12 }] },
    pad:{ ad:'Oyun kolu', y:.5, z:.2, d:'Şarj kablosunu istasyona tak, kol hazır.', v:[], c:[{ n:'USB', k:'#6ad1ff', a:[.36, .56, -.1], b:[.56, .55, -.12] }], o:[
      { ad:'JOYTEK kablolu', t:1, cost:260 }, { ad:'DUALŞOK 4', t:2, cost:620 }, { ad:'DUALSENZ', t:4, cost:1350, lvl:5 }, { ad:'DUALSENZ EDGE', t:6, cost:3400, lvl:10 }] },
    seat:{ ad:'Koltuk', y:.5, z:1, d:'Dört ayağını sıkıca vidala, sallanmasın.', v:[[-.24, .07, .8], [.24, .07, .8], [-.24, .07, 1.24], [.24, .07, 1.24]], c:[], o:[
      { ad:'Armut puf', t:1, cost:420, m:'puf', v0:1 }, { ad:'Tekli oyun koltuğu', t:2, cost:1300, m:'tekli' }, { ad:'DEKSREYSIR rocker', t:4, cost:3900, m:'rock', lvl:5 }, { ad:'SİKRETLAB sinema koltuğu', t:6, cost:8800, m:'sinema', lvl:9 }] },
    ses:{ ad:'Ses sistemi', op:1, y:.6, z:-.1, d:'Soundbar televizyonun önüne oturur.', v:[], c:[{ n:'OPTİK', k:'#ff5a5a', a:[-.2, .56, -.12], b:[.05, .84, -.36] }], o:[{ ad:'CEYBİEL Bar 2.1', t:3, cost:1800 }, { ad:'BOZE 5.1 set', t:6, cost:6200, lvl:8 }] },
    isik:{ ad:'Ortam ışığı', op:1, y:1, z:-.4, d:'Televizyonun arkasına LED şerit çek.', v:[], c:[{ n:'USB', k:'#6ad1ff', a:[-.4, .9, -.37], b:[-.1, .84, -.36] }], o:[{ ad:'LED şerit', t:2, cost:450 }, { ad:'FİLİPS Ambilayt', t:5, cost:2900, lvl:7 }] } } },
  rig: { ad:'Yarış simülatörü', kisa:'Pist', carp:2.1, need:['kasa', 'koltuk', 'dir', 'pedal', 'ekran', 'bey'], genres:['race'], mins:[25, 70], S:{
    kasa:{ ad:'Şasi', y:.3, z:.2, d:'Her şey buna bağlanacak: altı cıvatayı da sonuna kadar sık.', v:[[-.27, .1, -.42], [.27, .1, -.42], [-.27, .1, .2], [.27, .1, .2], [-.27, .1, .72], [.27, .1, .72]], c:[], o:[
      { ad:'PLEYSİT Çelenc', t:1, cost:1900, m:'boru' }, { ad:'NEKST LEVIL GT', t:3, cost:5200, m:'celik', lvl:6 }, { ad:'SİMLEB Alüminyum P1', t:6, cost:14500, m:'profil', lvl:11 }] },
    koltuk:{ ad:'Kova koltuk', y:.7, z:.5, d:'Rayın üstüne oturt, dört cıvatayla bağla.', v:[[-.2, .27, .3], [.2, .27, .3], [-.2, .27, .62], [.2, .27, .62]], c:[], o:[
      { ad:'Standart kova', t:1, cost:900 }, { ad:'SPARKO R100', t:3, cost:2700, lvl:5 }, { ad:'REKARO Pole', t:6, cost:7600, lvl:10 }] },
    dir:{ ad:'Direksiyon', y:.84, z:-.1, d:'Motor gövdesini üç cıvatayla kilitle. Gevşek kalırsa titrer.', v:[[-.08, .72, -.2], [.08, .72, -.2], [0, .72, -.3]], c:[{ n:'USB', k:'#6ad1ff', a:[.06, .76, -.34], b:[.42, .3, -.54] }], o:[
      { ad:'TRASTMASTIR T150', t:1, cost:1600, m:1 }, { ad:'LOGİTEK G29', t:2, cost:2900, m:2 }, { ad:'LOGİTEK G PRO', t:4, cost:8200, m:4, lvl:8 }, { ad:'FANATEK DD Formula', t:7, cost:21000, m:7, lvl:13 }] },
    pedal:{ ad:'Pedal seti', y:.16, z:-.3, d:'Ayak altında kaymaması için iki cıvata.', v:[[-.2, .12, -.36], [.2, .12, -.36]], c:[{ n:'PEDAL', k:'#8be36a', a:[0, .12, -.42], b:[.06, .78, -.32] }], o:[
      { ad:'İki pedallı', t:1, cost:450, m:2 }, { ad:'LOGİTEK üç pedal', t:2, cost:1100, m:3 }, { ad:'HÖSINKVELD hidrolik', t:6, cost:7200, m:4, lvl:10 }] },
    ekran:{ ad:'Ekran', y:1.1, z:-.62, d:'Standını dört cıvatayla şasiye bağla.', v:[[-.12, .74, -.69], [.12, .74, -.69], [-.12, .9, -.69], [.12, .9, -.69]], c:[{ n:'GÖRÜNTÜ', k:'#ffb03a', a:[0, .95, -.72], b:[.5, .3, -.54] }], o:[
      { ad:'AOÇ 32" kavisli', t:2, cost:2600, m:1 }, { ad:'SAMSUNK 49" ultra geniş', t:4, cost:9800, m:2, lvl:7 }, { ad:'Üçlü ASSUS 32"', t:6, cost:17500, m:3, lvl:11 }] },
    bey:{ ad:'Oyun ünitesi', y:.3, z:-.55, d:'Bütün sistemin beyni. Gücünü ver.', v:[], c:[{ n:'GÜÇ', k:'#d8d8d8', a:[.46, .16, -.76], b:[-.5, .08, -.72] }], o:[
      { ad:'PLAYSTETİON 4', t:2, cost:2300, m:'ps4' }, { ad:'VOLTKAN Mini PC', t:4, cost:7800, m:'pc', lvl:6 }, { ad:'VOLTKAN Reaktör', t:7, cost:20500, m:'pc2', lvl:12 }] },
    vites:{ ad:'Vites', op:1, y:.62, z:.1, d:'Sağ kola sabitle.', v:[[.34, .5, .04], [.34, .5, .16]], c:[{ n:'VİTES', k:'#d9a2ff', a:[.36, .46, .02], b:[-.06, .78, -.32] }], o:[{ ad:'LOGİTEK H vites', t:3, cost:1300 }, { ad:'Sekansiyel vites', t:6, cost:4600, lvl:9 }] },
    motor:{ ad:'Hareket platformu', op:1, y:.08, z:.2, d:'Şasiyi dört pistona bindir. Koltuk virajda yatar.', v:[[-.32, .05, -.4], [.32, .05, -.4], [-.32, .05, .7], [.32, .05, .7]], c:[{ n:'GÜÇ', k:'#d8d8d8', a:[-.36, .08, -.5], b:[-.6, .08, -.72] }], o:[{ ad:'NEKST LEVIL Moşın', t:8, cost:38000, lvl:14 }] } } },
};
export const ARIZA = { ps:['stick', 'hdmi', 'fan'], rig:['bolt', 'ffb', 'stick'] };
export const ARZ = { stick:'kol kayıyor', hdmi:'görüntü gitti', fan:'fan uğulduyor', bolt:'cıvatalar gevşedi', ffb:'direksiyon motoru ısındı' };
Object.assign(D.PLACE, {
  ps:{ ad:'Konsol köşesi', w:1.9, d0:-.5, d1:1.45, cost:1100, lvl:2, st:1, seat:[1, .0], solid:[[-.92, -.5, .92, -.04], [-.36, .68, .36, 1.36]], desc:'Üniteyi koyarsın; televizyonu, konsolu, kolu ve koltuğu kendin seçip kurarsın' },
  rig:{ ad:'Yarış simülatörü', w:1.5, d0:-.95, d1:.95, cost:800, lvl:4, st:1, seat:[.42, -.03], solid:[[-.5, -.95, .5, .9]], desc:'Şasiden pedala her parçayı sen seçer, vidalar, kablolarsın. Saat ücreti en yüksek yer' },
});

// ---------- dekor ----------
// w genişlik, wall duvara asılır, flat yere serilir, renk renk seçilir, var çeşit sayısı, bak bakım işi
export const TARZ = {
  neon:{ ad:'Neon gece', c:'#e5207f', b:['Akşam kalabalığı +%8', 'Akşam kalabalığı +%18'], m:[{ evening:1.08 }, { evening:1.18 }] },
  sicak:{ ad:'Sıcak mahalle', c:'#c9762b', b:['Mutluluk +3', 'Mutluluk +7'], m:[{ mood:3 }, { mood:7 }] },
  doga:{ ad:'Yeşil mola', c:'#3c8f4a', b:['Sabır +%8', 'Sabır +%18'], m:[{ patience:1.08 }, { patience:1.18 }] },
  retro:{ ad:'Retro salon', c:'#7a3cf0', b:['Bahşiş +%15', 'Bahşiş +%35'], m:[{ tip:1.15 }, { tip:1.35 }] },
  yaris:{ ad:'Pist garajı', c:'#c4121f', b:['Pist geliri +%12', 'Pist geliri +%25'], m:[{ pist:1.12 }, { pist:1.25 }] },
  espor:{ ad:'E-spor sahnesi', c:'#1f55d6', b:['Tecrübe +%6', 'Tecrübe +%14'], m:[{ xp:1.06 }, { xp:1.14 }] },
};
const W = (ad, set, w, cost, comfort, desc, o = {}) => ({ ad, set, w, d0:-.02, d1:.2, cost, comfort, desc, dk:1, wall:1, lvl:1, ...o }), F = (ad, set, w, d, cost, comfort, desc, o = {}) => ({ ad, set, w, d0:-d / 2, d1:d / 2, cost, comfort, desc, dk:1, lvl:1, ...o });
export const NEON = ['GG', 'OYUNDA KAL', 'ÇAY VAR', 'TAM GAZ', 'GECE KUŞU', 'VOLT'];
export const DEKOR = {
  neon:W('Neon yazı', 'neon', 1.3, 900, 3, 'Duvarda gerçek neon tüp. Yazısını ve rengini seç', { var:6, renk:2 }), altigen:W('Altıgen ışık paneli', 'neon', 1.5, 1700, 4, 'Birbirine geçen ışıklı petekler', { renk:4, lvl:3 }), tup:F('Neon tüp lamba', 'neon', .3, .3, 650, 2, 'Köşeye dikilen renkli ışık çubuğu', { renk:5 }), kure:F('Plazma küre', 'neon', .5, .5, 1400, 3, 'Dokununca şimşek çakar', { renk:4, lvl:4, bak:'toz' }),
  poster:W('Çerçeveli afiş', 'retro', .82, 180, 1, 'Dört oyundan birinin afişi', { var:4 }), plak:W('Plak duvarı', 'retro', 1.2, 620, 2, 'Altı plak, altı ayrı hatıra'), langirt:F('Langırt', 'retro', 1.5, .8, 3600, 5, 'Sıra bekleyenleri oyalar. Günde yaklaşık 110 ₺', { income:110, lvl:3, bak:'toz' }), jukebox:F('Müzik kutusu', 'retro', .9, .7, 4800, 6, 'Jetonla çalar. Günde yaklaşık 150 ₺', { income:150, lvl:5, bak:'toz' }), tuplu:F('Tüplü televizyon yığını', 'retro', 1.1, .6, 1500, 3, 'Üç eski ekran, üçü de karlı', { lvl:2, bak:'toz' }),
  kilim:F('Dokuma kilim', 'sicak', 2.2, 1.4, 700, 2, 'Yere serilir, üstüne eşya konabilir', { flat:1, renk:1 }), hali:F('Yuvarlak halı', 'sicak', 1.9, 1.9, 950, 3, 'Kalın tüylü. Yere serilir', { flat:1, renk:6 }), puf:F('Puf', 'sicak', .6, .6, 480, 2, 'Ayak uzatmalık', { renk:6 }), sehpa:F('Ahşap sehpa', 'sicak', 1, .6, 650, 2, 'Üstünde dergi ve çay bardağı', { bak:'toz' }), kitaplik:F('Kitaplık', 'sicak', 1.1, .4, 1900, 4, 'Çizgi roman, strateji kitabı, birkaç roman', { lvl:2, bak:'toz' }), tablo:W('Tablo', 'sicak', 1.1, 520, 2, 'İstanbul, dağ ya da soyut', { var:3 }), saat:W('Duvar saati', 'sicak', .6, 300, 1, 'Gerçek oyun saatini gösterir'),
  palmiye:F('Salon palmiyesi', 'doga', .7, .7, 900, 3, 'Sulanmayı sever', { bak:'su' }), kaktus:F('Kaktüs', 'doga', .4, .4, 250, 1, 'Unutursan da küsmez'), sarmasik:W('Yeşil duvar', 'doga', 1.8, 2400, 5, 'Canlı sarmaşık paneli', { lvl:3, bak:'su' }), akvaryum:F('Akvaryum', 'doga', 1.3, .5, 5200, 8, 'Altı balık, bir hazine sandığı', { lvl:5, bak:'su' }),
  lastik:F('Lastik yığını', 'yaris', .7, .7, 500, 2, 'Pist kenarından gelme, üstünde cam', { renk:1 }), bayrak:W('Damalı bayrak', 'yaris', 1.2, 380, 1, 'Bitiş çizgisinden'), pist:F('Pist halısı', 'yaris', 3, 1.9, 850, 2, 'Simülatörün altına serilir', { flat:1 }), kask:F('Kask vitrini', 'yaris', .6, .6, 2600, 5, 'Işıklı camın içinde imzalı kask', { renk:1, lvl:4, bak:'toz' }), motorb:F('Motor bloğu sehpa', 'yaris', 1.1, .7, 3400, 6, 'V8 blok, üstü kalın cam', { lvl:6, bak:'toz' }),
  kupalik:F('Kupa dolabı', 'espor', 1.1, .45, 2900, 5, 'Kazandığın kupalar burada durur', { lvl:3, bak:'toz' }), figur:F('Figür vitrini', 'espor', .9, .45, 2200, 4, 'Işıklı raflarda oyun kahramanları', { lvl:2, bak:'toz' }), bolme:F('Akustik bölme', 'espor', 1.5, .2, 800, 2, 'Masaların arasına girer, sesi keser', { renk:3 }), sahne:W('Dev lig panosu', 'espor', 2.2, 4200, 6, 'Puan durumu canlı akar', { lvl:7 }),
};
Object.assign(D.PLACE, DEKOR); D.PLACE.plant.set = 'doga'; D.PLACE.lamp.set = D.PLACE.sofa.set = 'sicak'; D.PLACE.arcade.set = 'retro'; D.PLACE.plant.bak = 'su';

// ---------- iş kolları ----------
// Önce işi kendin yaparsın (n kez), öğrenince o kolun işçisi başvurmaya başlar.
Object.assign(D.STAFF_LOOKS, { konsolcu:['Male_Adult_05', 'Female_Adult_08'], pistci:['Construction_Male_05', 'Male_Adult_11'], montajci:['Male_Adult_18', 'Male_Adult_07'], ocakci:['Female_Adult_09', 'Male_Adult_13'], depocu:['Male_Adult_17', 'Male_Adult_09'], dekorcu:['Female_Adult_17', 'Female_Adult_02'], tanitimci:['Female_Adult_01', 'Male_Adult_10'], koc:['Male_Adult_06', 'Female_Adult_07'] }); D.STAFF_LOOKS.tech = ['Male_Adult_16', 'Male_Adult_12'];
Object.assign(D.ROLES, {
  konsolcu:{ ad:'Konsol teknisyeni', wage:310, lvl:3, desc:'Kol kaymasını, görüntü ve fan arızasını giderir, konsolların bakımını yapar' }, pistci:{ ad:'Yarış mekaniği', wage:360, lvl:5, desc:'Gevşeyen cıvatayı sıkar, direksiyon motorunu soğutur, pedalı ayarlar' }, montajci:{ ad:'Montajcı', wage:330, lvl:4, desc:'Yarım kalan istasyonu bütçene göre parça seçip kendisi kurar' },
  ocakci:{ ad:'Ocakçı', wage:240, lvl:3, desc:'Çayı ve tostu hazır tutar, herkesin servisi üç kat hızlanır' }, depocu:{ ad:'Depocu', wage:250, lvl:4, desc:'Biten malı sipariş eder, gelen koliyi rafa dizer' }, dekorcu:{ ad:'Dekoratör', wage:260, lvl:4, desc:'Bitkileri sular, vitrinlerin tozunu alır, konfor düşmez' }, tanitimci:{ ad:'Tanıtımcı', wage:220, lvl:3, desc:'Kapının önünde durur, geçenleri içeri çağırır' }, koc:{ ad:'E-spor koçu', wage:380, lvl:6, desc:'Oyuncuların başında durur, tecrübeyi ve turnuva puanını yükseltir' },
});
export const KOL = { // iş kolu -> elle yapılması gereken iş
  cashier:{ k:'kasa', n:20, t:'müşteriye masa ver ya da hesap al', ic:'kasa' }, waiter:{ k:'servis', n:18, t:'siparişi masaya götür', ic:'servis' }, cleaner:{ k:'temizlik', n:18, t:'çöp topla, masa sil', ic:'temizlik' }, ocakci:{ k:'ocak', n:20, t:'çay demle, tost bas', ic:'ocak' }, depocu:{ k:'depo', n:3, t:'gelen koliyi yerleştir', ic:'depo' }, tanitimci:{ k:'tanitim', n:8, t:'sokakta el ilanı dağıt', ic:'tanitim' },
  tech:{ k:'tamir', n:6, t:'arızalı bilgisayarı onar', ic:'tamir' }, konsolcu:{ k:'konsol', n:3, t:'konsol arızası gider ya da bakım yap', ic:'konsol' }, pistci:{ k:'pist', n:3, t:'simülatör arızası gider ya da bakım yap', ic:'pist' }, montajci:{ k:'montaj', n:2, t:'istasyon kur', ic:'montaj' }, usta:{ k:'atolye', n:3, t:'atölyede tamir işi teslim et', ic:'atolye' }, dekorcu:{ k:'dekor', n:6, t:'dekor yerleştir ya da bakımını yap', ic:'dekor' },
  security:{ k:'guvenlik', n:3, t:'kaçanı durdur ya da gürültücüyü uyar', ic:'guvenlik' }, koc:{ k:'turnuva', n:1, t:'turnuva düzenle', ic:'turnuva' },
};

// ---------- kariyer yolu ----------
const P = (t, n, f) => ({ t, n, f }), el = k => s => s.S.el[k] || 0, ist = k => s => s.S.places.filter(p => p.k === k && p.on).length;
export const KARIYER = [
  { ad:'Çırak', d:'Tek başınasın. Kasayı da çayı da süpürgeyi de sen tutuyorsun.', para:600, g:[P('Kasada işlem yap', 8, el('kasa')), P('Sipariş götür', 5, el('servis')), P('Gelişim ağacında dal aç', 1, s => Object.keys(s.S.ag || {}).length)] },
  { ad:'Eli tornavidalı', d:'Bozulanı atma, onar.', para:900, g:[P('Bilgisayar onar', 3, el('tamir')), P('Atölye işi teslim et', 2, el('atolye')), P('Masa sayısı', 5, s => s.pcs.length)] },
  { ad:'İlk konsol', d:'Salonun ikinci sesi: kol tıkırtısı.', para:1600, g:[P('Konsol köşesi kur', 1, ist('ps')), P('Dekor parçası yerleştir', 4, s => s.S.places.filter(p => D.PLACE[p.k].dk).length)] },
  { ad:'Patron', d:'Artık her işe sen koşmayacaksın.', para:1500, g:[P('Farklı iş kolunda işçi', 2, s => new Set(s.S.staff.map(x => x.role)).size), P('Uğurlanan müşteri', 60, s => s.S.stats.served)] },
  { ad:'Pist açılıyor', d:'Direksiyonu tak, kemeri bağla.', para:3500, g:[P('Yarış simülatörü kur', 1, ist('rig')), P('Mutfakta yemek pişir', 8, el('mutfak')), P('İstasyon arızası gider', 3, s => el('konsol')(s) + el('pist')(s))] },
  { ad:'Tarz sahibi', d:'İnsanlar fotoğraf çekmeye geliyor.', para:4000, g:[P('Bir tarzda dekor parçası', 6, s => Math.max(0, ...Object.values(s.tarz()))), P('Konfor', 40, s => s.comfort())] },
  { ad:'Kadro', d:'Her işin bir ustası var.', para:6000, g:[P('Farklı iş kolunda işçi', 6, s => new Set(s.S.staff.map(x => x.role)).size), P('Dükkân genişliği (m²)', 144, s => s.depth * 12)] },
  { ad:'Yarış gecesi', d:'Tam sınıf bir pist: iyi direksiyon, geniş ekran.', para:9000, g:[P('En iyi simülatörün sınıfı', 5, s => Math.max(0, ...s.S.places.filter(p => p.k === 'rig' && p.on).map(p => p.tier))), P('Turnuva kazan', 2, s => s.S.trophies)] },
  { ad:'Mahallenin markası', d:'VOLTKAN tabelası artık semtin buluşma noktası.', para:15000, g:[P('İtibar', 75, s => Math.round(s.S.rep)), P('Çalışan istasyon', 6, s => s.S.places.filter(p => p.on).length), P('Farklı iş kolunda işçi', 10, s => new Set(s.S.staff.map(x => x.role)).size)] },
  { ad:'Zincir', d:'Bir dükkân yetmedi.', para:30000, g:[P('Şube aç', 1, s => s.S.branches.length)] },
];
// 10. bölümden sonrası üretilir, sonu yoktur
export function bolum(i) { if (KARIYER[i]) return KARIYER[i]; const n = i - KARIYER.length + 1, T = [P('Uğurlanan müşteri', 400 + n * 350, s => s.S.stats.served), P('Yetişen sipariş', 300 + n * 260, s => s.S.stats.orders), P('Beş yıldızlı yorum', 120 + n * 110, s => s.S.stats.five), P('Kupa', 2 + n * 2, s => s.S.trophies), P('Çalışan istasyon', Math.min(14, 6 + n), s => s.S.places.filter(p => p.on).length), P('Atölyede biten iş', 20 + n * 15, s => s.S.stats.jobs)]; return { ad:`Volt Ligi ${n}`, d:'Marka büyüdükçe çıta yükselir.', para:30000 + n * 12000, g:[T[n % 6], T[(n + 2) % 6], T[(n + 3) % 6]] }; }
