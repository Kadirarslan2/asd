// Büyük gelişim ağacı (8 dal, halka halka), görev şartları ve müzik türleri. Veri dosyası: burada kural yok.
import * as D from './data.js';
import { DAL, AGAC, ONERI } from './data5.js';

// ---------- dallar ----------
Object.assign(DAL.mutfak, { ad:'Mutfak ve büfe' }); DAL.tek = { ad:'Teknoloji', c:'#0a7ea8' }; DAL.is = { ad:'İşletme', c:'#b07a00' };
const SIRA = ['mutfak', 'salon', 'tek', 'atolye', 'is', 'ekip', 'temiz', 'ben'];
{ const q = { ...DAL }; for (const k in DAL) delete DAL[k]; for (const k of SIRA) DAL[k] = q[k]; }
// görev: [sayaç, kaç, yazısı]
const G = { serv:n => ['served', n, `${n} müşteri uğurla`], sip:n => ['orders', n, `${n} sipariş yetiştir`], tam:n => ['repairs', n, `${n} arıza gider`], cop:n => ['cleaned', n, `${n} çöp topla`], is:n => ['jobs', n, `Atölyeden ${n} iş teslim et`], yil:n => ['five', n, `${n} beş yıldızlı yorum al`], gun:n => ['days', n, `${n} gün çalış`] };
const N = (dal, ad, h, on, lvl, sp, para, ic, d, m, is) => ({ dal, ad, h, on, lvl, sp, para, ic, d, m, is });
// var olan düğümün yeri ve bedeli değişir, adı ve resmi kalır
const E = (k, h, on, lvl, sp, para, is, o) => { Object.assign(AGAC[k], { h, on, lvl, sp, para, is, ...o }); return AGAC[k]; };
const Y = {
  // ----- mutfak ve büfe -----
  mesrubat:E('mesrubat', 1, ['kok'], 1, 1, 0),
  atistir:E('atistir', 2, ['mesrubat'], 2, 1, 250, G.sip(6)), tost:E('tost', 2, ['mesrubat'], 3, 2, 900, G.sip(15)),
  sogukz:E('sogukz', 3, ['atistir'], 3, 1, 600), kahve:E('kahve', 3, ['atistir', 'tost'], 4, 2, 1200, G.sip(30)), mutfak:E('mutfak', 3, ['tost'], 5, 3, 4000, G.sip(50)),
  serin:E('serin', 4, ['sogukz'], 5, 2, 900), semaver:E('semaver', 4, ['kahve'], 5, 2, 1400), kombo:E('kombo', 4, ['mutfak', 'kahve'], 6, 2, 1500, G.sip(90)), izgara:E('izgara', 4, ['mutfak'], 7, 3, 5200, G.sip(130)),
  enerji:E('enerji', 5, ['serin'], 6, 2, 1800), tatli:E('tatli', 5, ['semaver', 'kahve'], 8, 3, 5000, G.sip(170)), qr:E('qr', 5, ['kombo'], 9, 3, 7000), firin:E('firin', 5, ['izgara'], 9, 3, 9000, G.sip(220)),
  sunum:N('mutfak', 'Şık sunum', 6, ['enerji', 'tatli'], 9, 2, 2600, 'tepsi', 'Bardak altlığı, peçete, limon dilimi', { tip:1.25 }), pazar:E('pazar', 6, ['tatli', 'qr'], 8, 1, 0), sef:N('mutfak', 'Şef bıçağı', 6, ['firin'], 11, 3, 6500, 'catal', 'Izgaradaki yemek çok daha geç yanar, tam kıvam süresi uzar', null, G.sip(300)), gecebufe:N('mutfak', 'Gece büfesi', 6, ['firin', 'qr'], 13, 3, 9500, 'ay', 'Gece acıkanlar için özel menü', { food:1.08, order:1.06 }),
  // ----- salon -----
  konsol:E('konsol', 1, ['kok'], 4, 2, 1500, G.serv(40)),
  zevk:N('salon', 'Dekor zevki', 2, ['konsol'], 5, 1, 700, 'firca', 'Renkleri konuşturmayı öğrendin', { rep:1.05 }), sabir:E('sabir', 2, ['konsol'], 4, 1, 0),
  oturus:N('salon', 'Rahat oturuş', 3, ['zevk'], 6, 2, 2200, 'koltuk', 'Bel destekli minderler, kol dayama', { mins:1.06, mood:2 }), hoparlor:N('salon', 'Ses sistemi', 3, ['zevk', 'sabir'], 5, 2, 1800, 'nota', 'İki kolon ve bir bas. Çaldığın müziğin müşteriye etkisi iki katına çıkar'), pist:E('pist', 3, ['sabir', 'konsol'], 7, 3, 6000, G.serv(140)),
  akustik:N('salon', 'Ses yalıtımı', 4, ['oturus', 'hoparlor'], 7, 1, 900, 'ses', 'Dükkân sekmesinden akustik panel alınabilir', { loud:.9 }), isikshow:N('salon', 'Işık şovu', 4, ['hoparlor'], 8, 2, 3200, 'isik', 'Akşamları tavan ışıkları dans eder', { evening:1.1 }), turnuva:N('salon', 'Turnuva sahnesi', 4, ['pist', 'hoparlor'], 8, 3, 4000, 'kupa', 'Kendi salonunda turnuva düzenleyebilirsin', null, G.serv(200)),
  vip:N('salon', 'VIP köşe', 5, ['oturus', 'akustik'], 10, 3, 8000, 'tac', 'Kadife şerit, özel servis', { spend:1.08 }, G.yil(40)), aile:N('salon', 'Aile saatleri', 5, ['isikshow', 'akustik'], 9, 2, 2400, 'ev', 'Sabahları veliler çocuklarını gönül rahatlığıyla getirir', { morning:1.18 }), enerjit:E('enerjit', 5, ['turnuva', 'isikshow'], 7, 1, 0),
  gecekusu:N('salon', 'Gece kuşu', 6, ['aile', 'vip'], 12, 3, 7000, 'ay', 'Kapanış bir saat uzar', { late:60 }), arena:N('salon', 'Büyük arena', 6, ['vip', 'enerjit'], 15, 4, 24000, 'yildiz', 'Şehrin her yerinden oyuncu gelir', { rep:1.1, spawn:1.08 }, G.serv(900)),
  // ----- teknoloji -----
  bakim:N('tek', 'Haftalık bakım', 1, ['kok'], 2, 1, 300, 'usta', 'Kasaların içi üflenir, sürücüler güncellenir', { fault:.92 }),
  fiber:N('tek', 'Fiber altyapı', 2, ['bakim'], 3, 1, 700, 'ag', 'Dükkân sekmesinden fiber hat alınabilir'), kablo:N('tek', 'Kablo düzeni', 2, ['bakim'], 3, 1, 400, 'fis', 'Masaların altındaki yılan yuvası bitti', { fault:.93, mood:1 }),
  lisans:N('tek', 'Oyun anlaşması', 3, ['fiber'], 5, 2, 2000, 'kol', 'Oyun lisansları dörtte bir ucuz', null, G.serv(80)), toz:N('tek', 'Toz filtresi', 3, ['kablo'], 5, 1, 1100, 'kasa', 'Fanların önünde mıknatıslı filtre', { fault:.9 }), guc:N('tek', 'Güç yedeği', 3, ['fiber', 'kablo'], 6, 2, 2400, 'enerji', 'Dükkân sekmesinden kesintisiz güç alınabilir'),
  sogutma:N('tek', 'Sıvı soğutma', 4, ['toz'], 8, 2, 4200, 'damla', 'Kasalar fısıldar gibi çalışır', { fault:.88, mood:1 }), monitor:N('tek', 'Yüksek tazeleme', 4, ['lisans', 'guc'], 8, 2, 5200, 'ekran', 'Görüntü tereyağı gibi akar', { mood:3 }), asirtma:N('tek', 'Hız aşırtma', 4, ['toz', 'guc'], 9, 3, 6000, 'hizli', 'Her bilgisayar sınıfının üstünde çalışır', { tier:.25 }, G.tam(40)),
  sunucu:N('tek', 'Yerel sunucu', 5, ['monitor'], 11, 3, 9000, 'sunucu', 'Oyunlar bir saniyede açılır, kimse kalkmak istemez', { mins:1.08 }), bayi:N('tek', 'Donanım bayiliği', 5, ['monitor', 'asirtma'], 10, 3, 7500, 'koli', 'Masa ve parçaları bayi fiyatına alırsın', { hw:.9 }), nesil:N('tek', 'Yeni nesil kartlar', 5, ['asirtma'], 13, 4, 16000, 'cip', 'Bilgisayarlar yarım sınıf daha güçlü', { tier:.4 }),
  akilli:N('tek', 'Akıllı salon', 6, ['sunucu'], 15, 4, 20000, 'cip', 'Boş masalar uyur, arıza çıkmadan haber gelir', { power:.85, fault:.8 }), promasa:N('tek', 'VOLTKAN Pro masa', 6, ['nesil', 'bayi'], 17, 5, 34000, 'yildiz', 'Kendi markanla kurulan masalar', { income:1.07 }, G.gun(25)),
  // ----- atölye: uzun ve pahalı yol -----
  takim:N('atolye', 'Tornavida takımı', 1, ['kok'], 3, 1, 1500, 'tor', 'Kendi takım çantan. Elin tornavidaya alışır', { fault:.96 }, G.tam(5)),
  ruhsat:N('atolye', 'Arka oda ruhsatı', 2, ['takim'], 6, 3, 6000, 'belge', 'Belediyeden tamirhane izni. Mahalle seni ciddiye almaya başlar', { rep:1.04 }, G.serv(110)),
  atolye:E('atolye', 3, ['ruhsat'], 7, 4, 15000, G.tam(12), { d:'Arka odanın kilidi açılır. Bozuk bilgisayarlar gelmeye başlar, Hasan Usta ilk dersi verir. Büyük yatırım, büyük kazanç' }),
  donanim:E('donanim', 4, ['atolye'], 9, 2, 3500, G.is(3)), teshis:N('atolye', 'Teşhis cihazı', 4, ['atolye'], 9, 2, 4000, 'ekran', 'Müşteriler ilk seferde doğru teşhise fazladan öder', { xp:1.05 }, G.is(5)), ikinciel:E('ikinciel', 4, ['atolye'], 9, 2, 3000, G.is(4)),
  toplama:E('toplama', 5, ['donanim'], 11, 3, 8000, G.is(12)), usta:E('usta', 5, ['donanim', 'teshis'], 8, 1, 0), garanti:N('atolye', 'Garantili işçilik', 5, ['teshis'], 11, 3, 6000, 'belge', 'Atölye işçiliği %15 daha çok kazandırır', null, G.is(10)), hurda:E('hurda', 5, ['ikinciel'], 9, 1, 0),
  seri:N('atolye', 'Seri toplama', 6, ['toplama'], 14, 4, 15000, 'kasa', 'Sıfırdan toplama işleri %25 daha çok kazandırır', null, G.is(25)), magaza:N('atolye', 'İkinci dükkân: VOLTKAN Donanım', 6, ['toplama'], 12, 4, 25000, 'kasa', 'Aynı sokakta, sağ tarafta ikinci bir dükkân. Bilgisayar toplar, vitrine dizer, internetten satar, kargoyla gelen bozukları onarırsın', null, G.is(20)), kurumsal:N('atolye', 'Kurumsal müşteri', 6, ['garanti', 'hurda'], 15, 4, 18000, 'canta', 'Atölyeye aynı anda iki iş daha alırsın', { rep:1.05 }, G.is(35)),
  // ----- işletme -----
  defter:N('is', 'Defter tutmak', 1, ['kok'], 2, 1, 0, 'belge', 'Her kuruşu yazarsın, kaçak kalmaz', { income:1.02 }),
  toptan:E('toptan', 2, ['defter'], 5, 2, 2000, G.sip(45), { dal:'is' }), esnaf:E('esnaf', 2, ['defter'], 2, 1, 0, undefined, { dal:'is' }),
  pazarlik:N('is', 'Sıkı pazarlık', 3, ['toptan'], 6, 2, 1200, 'pazar', 'Malı daha ucuza kaparsın', { stock:.94 }), tabela:N('is', 'Tabela izni', 3, ['toptan', 'esnaf'], 4, 1, 800, 'isik', 'Dükkân sekmesinden neon tabela alınabilir', { spawn:1.02 }), reklam:E('reklam', 3, ['esnaf'], 5, 1, 0, undefined, { dal:'is' }),
  gozcu:N('is', 'Güvenlik ağı', 4, ['pazarlik', 'tabela'], 6, 1, 1000, 'kamera', 'Dükkân sekmesinden güvenlik kamerası alınabilir', { thief:.9 }), sosyal:N('is', 'Sosyal medya', 4, ['tabela', 'reklam'], 7, 2, 2500, 'reklam', 'Her gün bir paylaşım, her gün yeni yüz', { spawn:1.07 }, G.yil(12)), sadakat:N('is', 'Sadakat kartı', 4, ['reklam'], 8, 2, 3000, 'kart', 'Onuncu saat bizden', { rep:1.07, mood:1 }),
  kira:N('is', 'Uzun kira anlaşması', 5, ['gozcu'], 10, 3, 6000, 'ev', 'Ev sahibiyle beş yıllık imza', { rent:.88 }, G.gun(12)), gunes:N('is', 'Güneş paneli', 5, ['gozcu', 'sosyal'], 11, 3, 11000, 'isik', 'Elektriğin bir kısmı çatıdan', { power:.8 }), sponsor:N('is', 'Oyun sponsoru', 5, ['sosyal', 'sadakat'], 12, 3, 9000, 'canta', 'Sponsor her akşam 650 ₺ yatırır', null, G.yil(60)),
  zincir:N('is', 'Zincir hazırlığı', 6, ['kira', 'gunes'], 14, 4, 18000, 'ag', 'Muhasebe, marka kitabı, işletme düzeni', { income:1.05 }), haber:N('is', 'Televizyon haberi', 6, ['sponsor'], 16, 4, 22000, 'ekran', '“Mahallenin efsane kafesi” akşam bülteninde', { spawn:1.12 }, G.serv(800)),
  // ----- ekip -----
  ekip:E('ekip', 1, ['kok'], 4, 2, 1000, G.serv(30), { d:'Kasiyer ve temizlikçi alabilirsin. Bir işi önce kendin yapınca o kolun adayları gelir' }),
  servis:N('ekip', 'Servis ekibi', 2, ['ekip'], 5, 1, 800, 'tepsi', 'Garson ve ocakçı alabilirsin'), lider:E('lider', 2, ['ekip'], 5, 1, 0),
  teknik:N('ekip', 'Teknik ekip', 3, ['servis'], 7, 2, 2200, 'tor', 'Teknisyen, montajcı, konsolcu, pistçi ve atölye ustası alabilirsin'), egitim:E('egitim', 3, ['servis', 'lider'], 6, 2, 1500), sigorta:N('ekip', 'Sigortalı iş', 3, ['lider'], 7, 2, 1800, 'belge', 'Kimsenin aklı dışarıda kalmaz', { staff:1.05 }),
  destek:N('ekip', 'Destek kadrosu', 4, ['teknik'], 9, 2, 3000, 'ekip', 'Aşçı, depocu, tanıtımcı, dekorcu ve koç alabilirsin'), prim:N('ekip', 'Prim sistemi', 4, ['egitim', 'sigorta'], 9, 3, 4500, 'kart', 'İyi iş, iyi para', { staff:1.08 }), kadro:E('kadro', 4, ['sigorta'], 10, 3, 7000),
  vardiya:N('ekip', 'Çift vardiya', 5, ['destek', 'prim'], 12, 3, 9000, 'ay', 'Kapanış kırk beş dakika uzar', { late:45 }), okul:N('ekip', 'Kafe okulu', 5, ['prim', 'kadro'], 13, 4, 12000, 'egit', 'Ekip kendi kendini yetiştirir', { staff:1.1 }),
  mudur:N('ekip', 'Dükkân müdürü', 6, ['okul', 'vardiya'], 17, 5, 30000, 'lider', 'Sen yokken de dükkân tıkır tıkır', { staff:1.1, patience:1.1 }, G.gun(28)),
  // ----- temizlik -----
  faras:N('temiz', 'Geniş süpürge', 1, ['kok'], 2, 1, 200, 'supurge', 'Süpürgenin süpürdüğü alan dörtte bir genişler'),
  supurge:E('supurge', 2, ['faras'], 4, 2, 2200, G.cop(25)), kutu:N('temiz', 'Düzenli çöp', 2, ['faras'], 3, 1, 350, 'hurda', 'Her masaya küçük bir çöp kutusu', { litter:.9 }),
  robot:E('robot', 3, ['supurge'], 8, 3, 8500, G.cop(90)), paspas:N('temiz', 'Girişe paspas', 3, ['supurge', 'kutu'], 5, 1, 700, 'kapi', 'Müşterilerin ayağıyla taşıdığı kir yarıya iner'), kolonya:N('temiz', 'Kapıda kolonya', 3, ['kutu'], 5, 1, 500, 'damla', '“Buyurun, limon kolonyası”', { mood:2 }),
  robot2:E('robot2', 4, ['robot'], 12, 4, 16000), bez:N('temiz', 'Mikrofiber bez', 4, ['paspas'], 7, 2, 1400, 'bez', 'Masalar daha geç kirlenir', { litter:.85 }), koku:N('temiz', 'Ferah koku', 4, ['kolonya', 'paspas'], 9, 2, 2600, 'yaprak', 'Ortama hafif bir temizlik kokusu', { dirtHate:.85, mood:1 }),
  istasyon:N('temiz', 'Boşaltma istasyonu', 5, ['robot2'], 14, 3, 9000, 'robot', 'Robotlar iki kat hızlı şarj olur, daha uzun gezer'), hijyen:N('temiz', 'Hijyen belgesi', 5, ['bez', 'koku'], 11, 3, 5500, 'belge', 'Kapıda mavi etiket', { rep:1.07 }, G.cop(260)),
  ornek:N('temiz', 'Örnek işletme', 6, ['hijyen', 'istasyon'], 15, 4, 14000, 'yildiz', 'Zabıta denetime değil, çay içmeye gelir', { mood:4 }),
  // ----- kendin -----
  termos:E('termos', 1, ['kok'], 1, 1, 0),
  kahvalti:E('kahvalti', 2, ['termos'], 3, 1, 0), tasima:E('tasima', 2, ['termos'], 3, 1, 300),
  hizli:E('hizli', 3, ['kahvalti'], 3, 1, 0), kondisyon:N('ben', 'Kondisyon', 3, ['kahvalti', 'tasima'], 5, 1, 600, 'kosu', 'Her yerde %12 daha hızlı yürürsün'), araba:E('araba', 3, ['tasima'], 5, 2, 1400),
  hesap:N('ben', 'Kafa hesabı', 4, ['hizli'], 6, 2, 900, 'kart', 'Hesabı ezbere bilen esnafa bahşiş bol olur', { tip:1.18 }), uykusuz:N('ben', 'Gece insanı', 4, ['kondisyon', 'hizli'], 8, 2, 1600, 'ay', 'Dörtte bir daha yavaş acıkır ve susarsın'), cift:N('ben', 'Çift tepsi', 4, ['araba', 'kondisyon'], 9, 2, 2800, 'tepsi', 'İki sipariş daha taşırsın', null, G.sip(150)),
  usta2:E('usta2', 5, ['hesap', 'uykusuz'], 7, 1, 0), abi:N('ben', 'Mahallenin büyüğü', 5, ['uykusuz', 'cift'], 11, 3, 4500, 'usta2', 'Seni tanımayan kalmadı', { rep:1.06, mood:2 }, G.serv(400)),
  efsane:N('ben', 'Efsane esnaf', 6, ['abi'], 16, 5, 20000, 'yildiz', 'Adın sokağa verilecek neredeyse', { xp:1.1, income:1.04 }, G.serv(1000)),
};
for (const k in Y) { AGAC[k] = Y[k]; if (AGAC[k].m === null) delete AGAC[k].m; }
Object.assign(AGAC.kok, { x:0, y:0, h:0, d:'Her şey üç masa, bir demlik ve bir dolap suyla başladı. Dallar içten dışa açılır; yanındaki sayı gereken seviyedir.' });
// halka düzeni: her dal kendi diliminde
export const HALKA = h => 1.62 + (h - 1) * 1.4;
SIRA.forEach((d, i) => { const c = -Math.PI / 2 + i * Math.PI / 4; for (let h = 1; h < 7; h++) { const L = Object.values(AGAC).filter(n => n.dal === d && n.h === h); L.forEach((n, j) => { const a = c + (j - (L.length - 1) / 2) * (Math.PI / 4) / Math.max(L.length, 1) * (L.length > 1 ? 1 : 0); n.x = Math.cos(a) * HALKA(h); n.y = Math.sin(a) * HALKA(h); }); } });
// kilitler: panelden alınanlar ve işçiler de ağaca bağlı
export const UPG_ND = { net:'fiber', ups:'guc', cam:'gozcu', sign:'tabela', sound:'akustik' };
export const ROL_ND = { cashier:'ekip', cleaner:'ekip', waiter:'servis', ocakci:'servis', tech:'teknik', montajci:'teknik', konsolcu:'teknik', pistci:'teknik', usta:'teknik', asci:'destek', depocu:'destek', security:'koruma', tanitimci:'destek', dekorcu:'destek', koc:'destek' };
ONERI.splice(0, ONERI.length, 'mesrubat', 'defter', 'atistir', 'bakim', 'faras', 'tost', 'ekip', 'termos', 'takim', 'servis', 'konsol', 'sogukz', 'supurge', 'kahve', 'toptan', 'mutfak', 'ruhsat', 'teknik', 'kombo', 'tabela', 'atolye', 'pist', 'robot', 'donanim');

// ---------- müzik ----------
// sev / sevmez: müşteri tipleri. Yanlış türü çalmak zarar değil, küçük bir sıkıntıdır
export const MUZIK = {
  lofi:{ ad:'Lo-fi', d:'Tozlu plak, tembel davul', c:'#7a5cc8', bpm:78, sev:['ogrenci', 'beyaz'], sevmez:['espor'], m:{ mins:1.05 } },
  synth:{ ad:'Synthwave', d:'Gece yolu, neon ışıklar', c:'#e0489a', bpm:104, sev:['espor', 'gececi'], sevmez:['emekli'], m:{ evening:1.05 } },
  elektro:{ ad:'Elektronik', d:'Dört vuruş, hiç durmaz', c:'#1c8ee0', bpm:126, sev:['espor'], sevmez:['emekli', 'beyaz'], m:{ order:1.07 } },
  rap:{ ad:'Rap altyapı', d:'Ağır bas, keskin hi-hat', c:'#d2541b', bpm:88, sev:['ogrenci', 'gececi'], sevmez:['emekli'], m:{ spawn:1.03 } },
  arabesk:{ ad:'Damar', d:'Keman ağlar, darbuka yürür', c:'#9a2436', bpm:84, sev:['emekli', 'gececi'], sevmez:['espor'], m:{ order:1.09 } },
  oyun:{ ad:'8 bit', d:'Atari salonu yılları', c:'#1f9a55', bpm:140, sev:['ogrenci', 'espor'], sevmez:['beyaz'], m:{ mins:1.03 } },
  caz:{ ad:'Caz kahvesi', d:'Yürüyen kontrbas, fırça davul', c:'#a8701a', bpm:112, sev:['beyaz', 'emekli'], sevmez:[], m:{ tip:1.12 } },
  rock:{ ad:'Rock', d:'Distorsiyon ve davul', c:'#4a4f5e', bpm:132, sev:['espor', 'gececi'], sevmez:['emekli'], m:{ spawn:1.02, order:1.04 } },
};
