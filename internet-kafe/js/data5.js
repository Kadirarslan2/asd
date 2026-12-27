// Menü, soğuk zincir, mutfak ve gelişim ağacı. Veri dosyası: burada kural yok, yalnız tanım var.
import * as D from './data.js';
import { KOL } from './data4.js';

// ---------- menü ----------
// nd: ağaçta açan dal, dep: deposu, ilgi: ne kadar istenir, tok / sivi: sen yersen ne kazanırsın, taze: gece bayatlar
const I = (ad, src, cost, price, make, nd, dep, tip, ilgi, tok, sivi, o) => ({ ad, src, cost, price, make, nd, dep, tip, ilgi, tok, sivi, lvl:1, ...o });
Object.assign(D.ITEMS, {
  cay:I('Çay', 'tea', 4, 15, .9, 'kok', 'kuru', 'sicak', 3, 0, 16), su:I('Su', 'fridge', 3, 12, .3, 'kok', 'soguk', 'soguk', 1.5, 0, 38, { mk:'PINAR+' }), cips:I('Cips', 'shelf', 14, 35, .35, 'kok', 'kuru', 'ye', 1.5, 14, -6, { mk:'ÇITIR' }),
  kola:I('Kola', 'fridge', 16, 40, .35, 'mesrubat', 'soguk', 'soguk', 2.4, 4, 24, { mk:'KOLO' }), ayran:I('Ayran', 'fridge', 10, 28, .35, 'mesrubat', 'soguk', 'soguk', 1.4, 8, 24),
  kek:I('Kek', 'shelf', 12, 32, .35, 'atistir', 'kuru', 'ye', 1.2, 18, -4), cikol:I('Çikolata', 'shelf', 15, 38, .35, 'atistir', 'kuru', 'ye', 1.4, 15, -4, { mk:'SNİKO' }), kuruy:I('Karışık kuruyemiş', 'shelf', 22, 55, .4, 'atistir', 'kuru', 'ye', 1, 20, -8),
  tost:I('Kaşarlı tost', 'grill', 26, 75, 2.4, 'tost', 'soguk', 'ye', 1.7, 38, -2, { taze:1 }), sosisli:I('Sosisli sandviç', 'grill', 24, 70, 2, 'tost', 'soguk', 'ye', 1.6, 36, -4, { taze:1 }),
  kahve:I('Kahve', 'tea', 15, 55, 1.4, 'kahve', 'kuru', 'sicak', 1.7, 0, 12), sahlep:I('Sahlep', 'tea', 14, 50, 1.5, 'kahve', 'kuru', 'sicak', 1, 8, 12),
  soda:I('Limonlu soda', 'fridge', 9, 30, .35, 'serin', 'soguk', 'soguk', 1.1, 0, 26), limonata:I('Ev limonatası', 'fridge', 13, 48, .6, 'serin', 'soguk', 'soguk', 1.4, 2, 32, { taze:1 }), buzlu:I('Buzlu çay', 'fridge', 14, 42, .4, 'serin', 'soguk', 'soguk', 1.3, 2, 28), meyve:I('Portakal suyu', 'fridge', 18, 58, .6, 'serin', 'soguk', 'soguk', 1, 5, 30, { taze:1 }),
  burger:I('Hamburger', 'mutfak', 48, 145, 7, 'mutfak', 'soguk', 'ye', 2.6, 58, -6, { taze:1 }), patates:I('Patates kızartması', 'mutfak', 20, 70, 5, 'mutfak', 'soguk', 'ye', 2.4, 34, -10, { taze:1 }),
  enerji:I('Enerji içeceği', 'fridge', 26, 72, .35, 'enerji', 'soguk', 'soguk', 1.9, 0, 18, { mk:'VOLTKAN', hiz:1 }),
  cburger:I('Çift katlı çizburger', 'mutfak', 74, 215, 9, 'izgara', 'soguk', 'ye', 1.8, 80, -10, { taze:1 }), nugget:I('Çıtır tavuk', 'mutfak', 34, 105, 6, 'izgara', 'soguk', 'ye', 1.8, 42, -8, { taze:1 }),
  pizza:I('Karışık pizza', 'mutfak', 82, 240, 11, 'firin', 'soguk', 'ye', 2, 78, -10, { taze:1 }), durum:I('Tavuk dürüm', 'mutfak', 44, 130, 6, 'firin', 'soguk', 'ye', 1.8, 55, -6, { taze:1 }),
  waffle:I('Çilekli waffle', 'grill', 38, 130, 3, 'tatli', 'soguk', 'ye', 1.3, 40, -6, { taze:1 }), milkshake:I('Çilekli milkshake', 'fridge', 28, 95, 1.2, 'tatli', 'soguk', 'soguk', 1.4, 16, 22, { taze:1 }),
});
D.SRC_NAMES.mutfak = 'Mutfak tezgâhı'; D.SRC_NAMES.fridge = 'Buzdolabı';
export const DEPO = { soguk:{ ad:'Soğuk dolap', b:70, ek:80, k:'dolap' }, kuru:{ ad:'Kuru depo', b:110, ek:110, k:'kiler' } };
// müşteri tipine göre fiyat duyarlılığı: küçük olan daha az umursar
export const DUYAR = { ogrenci:1.14, emekli:1.1, beyaz:.84, espor:.92, gececi:.95 };
const R = p => p.map(r => ({ x0:r[0], x1:r[1], z0:r[2], z1:r[3] }));
Object.assign(D.PLACE, {
  mutfak:{ ad:'Mutfak tezgâhı', w:2, d0:-.42, d1:.95, cost:4600, lvl:1, nd:'mutfak', yk:1, comfort:1, desc:'Izgara, fritöz ve davlumbaz. Hamburger, patates ve pizzayı burada pişirirsin' },
  dolap:{ ad:'Vitrin buzdolabı', w:1.3, d0:-.38, d1:.38, cost:3400, lvl:1, nd:'sogukz', yk:1, desc:'Soğuk depoya 80 porsiyonluk yer açar. Doldukça rafları görünür' },
  kiler:{ ad:'Kiler rafı', w:1.3, d0:-.25, d1:.25, cost:1600, lvl:1, nd:'atistir', yk:1, desc:'Kuru depoya 110 porsiyonluk yer açar' },
});
D.PLACE.ps.nd = 'konsol'; D.PLACE.rig.nd = 'pist'; D.PLACE.ps.lvl = D.PLACE.rig.lvl = 1;

// ---------- aşçı ----------
D.ROLES.asci = { ad:'Aşçı', wage:360, lvl:4, desc:'Mutfak siparişlerini pişirip tabağa koyar. Garson ya da sen alıp götürürsünüz' };
D.STAFF_LOOKS.asci = ['Male_Adult_14', 'Female_Adult_12', 'Male_Adult_02'];
KOL.asci = { k:'mutfak', n:8, t:'mutfakta yemek pişir', ic:'ocak' };

// ---------- gelişim ağacı ----------
export const DAL = { mutfak:{ ad:'Mutfak ve büfe', c:'#e8622c' }, atolye:{ ad:'Atölye', c:'#2c6fd8' }, salon:{ ad:'Salon', c:'#8a4be0' }, ekip:{ ad:'Ekip', c:'#1f9a63' }, ben:{ ad:'Kendin', c:'#d32f6a' } };
const N = (dal, ad, x, y, on, lvl, sp, para, d, o) => ({ dal, ad, x, y, on, lvl, sp, para, d, ...o }), Q = (dal, k, x, y, on, lvl) => ({ dal, p:k, ad:D.PERKS[k].ad, x, y, on, lvl, sp:1, para:0, d:D.PERKS[k].desc });
export const AGAC = {
  kok:{ dal:null, ad:'Dükkân', x:0, y:0, on:[], lvl:1, sp:0, para:0, d:'Her şey üç masa, bir demlik ve bir dolap suyla başladı.', im:'u_cay' },
  // mutfak ve büfe: yukarı
  mesrubat:N('mutfak', 'Soğuk içecekler', -1, -1.1, ['kok'], 1, 1, 0, 'Buzdolabına kola ve ayran girer', { im:'r_kola' }),
  atistir:N('mutfak', 'Atıştırmalık rafı', 0, -1.45, ['kok'], 2, 1, 0, 'Kek, çikolata ve kuruyemiş satarsın. Kiler rafı kurulabilir', { im:'r_cikol' }),
  tost:N('mutfak', 'Tost makinesi', 1, -1.1, ['kok'], 2, 1, 400, 'Kaşarlı tost ve sosisli sandviç', { im:'u_tost' }),
  serin:N('mutfak', 'Ev yapımı serinler', -2.2, -1.75, ['mesrubat'], 4, 1, 300, 'Limonata, soda, buzlu çay, portakal suyu', { im:'u_limonata' }),
  sogukz:N('mutfak', 'Soğuk zincir', -1.05, -2.3, ['mesrubat'], 3, 1, 0, 'Vitrin buzdolabı kurulabilir, taze ürünler yarı yarıya az bayatlar', { im:'r_ayran' }),
  enerji:N('mutfak', 'Enerji içeceği', -2.25, -2.95, ['serin'], 5, 1, 600, 'VOLTKAN Enerji. Gece oyuncuları buna bayılır', { im:'r_enerji' }),
  kahve:N('mutfak', 'Kahve köşesi', .05, -2.75, ['atistir'], 3, 1, 500, 'Kahve ve sahlep. Soğuk günlerde çok satar', { im:'u_kahve' }),
  tatli:N('mutfak', 'Tatlı tezgâhı', -.55, -3.85, ['kahve'], 6, 2, 1800, 'Çilekli waffle ve milkshake', { im:'u_waffle' }),
  mutfak:N('mutfak', 'Mutfak', 1.7, -2.15, ['tost'], 4, 2, 1500, 'Mutfak tezgâhı kurulabilir. Hamburger ve patates kızartması', { im:'u_burger' }),
  izgara:N('mutfak', 'Izgara ustalığı', .8, -3.35, ['mutfak'], 6, 2, 2200, 'Çift katlı çizburger ve çıtır tavuk', { im:'u_cburger' }),
  firin:N('mutfak', 'Taş fırın', 1.9, -3.4, ['mutfak'], 7, 2, 4000, 'Karışık pizza ve tavuk dürüm', { im:'u_pizza' }),
  kombo:N('mutfak', 'Menü yap', 2.85, -2.7, ['mutfak'], 5, 1, 0, 'Yemek alan müşteri çoğu zaman yanına içecek de ister', { im:'u_patates' }),
  qr:N('mutfak', 'Masada karekod menü', 2.95, -3.9, ['kombo'], 8, 2, 3000, 'Müşteriler %25 daha sık sipariş verir', { ic:'qr' }), pazar:Q('mutfak', 'pazar', .95, -4.5, ['izgara'], 5),
  // atölye: sağ
  atolye:N('atolye', 'Atölye', 2.2, -.35, ['kok'], 2, 1, 750, 'Arka odanın kilidi açılır. Bozuk bilgisayarlar gelmeye başlar, Hasan Usta ilk dersi verir', { ic:'tor' }),
  donanim:N('atolye', 'Yükseltme işleri', 3.5, -1.1, ['atolye'], 3, 1, 0, 'Müşteriler kasasını yükseltmen için de bırakır', { ic:'cip' }),
  toplama:N('atolye', 'Sıfırdan toplama', 4.75, -1.4, ['donanim'], 5, 2, 0, 'Boş kasaya parça parça bilgisayar toplama siparişleri', { ic:'kasa' }),
  ikinciel:N('atolye', 'İkinci el pazarı', 3.55, .1, ['atolye'], 4, 1, 0, 'Ucuza arızalı bilgisayar alır, onarıp satarsın', { ic:'el2' }),
  usta:Q('atolye', 'usta', 4.8, -.25, ['donanim', 'ikinciel'], 3), hurda:Q('atolye', 'hurda', 4.7, .85, ['ikinciel'], 4),
  // salon: sağ alt
  konsol:N('salon', 'Konsol köşesi', 1.6, 1.05, ['kok'], 3, 1, 0, 'Konsol, televizyon ve koltuk seçip kendi köşeni kurarsın', { ic:'kol' }),
  pist:N('salon', 'Yarış simülatörü', 2.95, 1.6, ['konsol'], 5, 2, 0, 'Şasi, direksiyon, pedal ve geniş ekran: pist açılır', { ic:'dir' }),
  sabir:Q('salon', 'sabir', 1.55, 2.3, ['konsol'], 2), reklam:Q('salon', 'reklam', 2.75, 2.8, ['sabir'], 3), enerjit:Q('salon', 'enerji', 4.1, 2.35, ['pist'], 4),
  // ekip: sol alt
  ekip:N('ekip', 'İşveren', -1.55, 1.05, ['kok'], 2, 1, 0, 'İşçi alabilirsin. Bir işi önce kendin yapınca o kolun adayları gelir', { ic:'ekip' }),
  egitim:N('ekip', 'Eğitim', -2.95, 1.5, ['ekip'], 4, 1, 0, 'İşçilerini eğitime gönderip yıldızlarını artırırsın', { ic:'egit' }),
  kadro:N('ekip', 'Geniş kadro', -2.75, 2.75, ['lider'], 8, 2, 2500, 'Kadroya iki kişilik yer daha', { ic:'ekip' }), lider:Q('ekip', 'lider', -1.5, 2.3, ['ekip'], 3),
  // kendin: sol
  termos:N('ben', 'Termos', -2.2, -.35, ['kok'], 1, 1, 0, 'Yarı yavaş susarsın', { ic:'damla' }),
  kahvalti:N('ben', 'Sağlam kahvaltı', -3.55, -.95, ['termos'], 2, 1, 0, 'Yarı yavaş acıkırsın, güne tok başlarsın', { ic:'catal' }),
  tasima:N('ben', 'Garson bileği', -3.5, .25, ['termos'], 3, 1, 0, 'Bir sipariş daha taşırsın', { ic:'tepsi' }),
  hizli:Q('ben', 'hizli', -4.75, -.45, ['kahvalti', 'tasima'], 2), esnaf:Q('ben', 'esnaf', -4.7, .75, ['tasima'], 2),
  usta2:Q('ben', 'usta2', 0, 1.75, ['kok'], 5),
};
// ağaçta sıradaki öneri: yeni başlayan hangi sırayla açsın
export const ONERI = ['mesrubat', 'atolye', 'tost', 'ekip', 'termos', 'atistir', 'konsol', 'kahve', 'sogukz', 'mutfak', 'donanim', 'serin', 'kombo', 'pist', 'enerji'];

// ---------- doku paketleri ----------
Object.assign(D.FLOORS, { balik:{ ad:'Balıksırtı meşe', cost:5200, c:6, t:'balik', m:2.1 }, cini:{ ad:'Altıgen çini', cost:6400, c:7, t:'cini', m:1.7 }, dama:{ ad:'Mermer dama', cost:9800, c:9, t:'dama', m:2 }, hali:{ ad:'Arena halısı', cost:8600, c:10, t:'hali', m:2.4 } });
Object.assign(D.WALLS, { ahsap:{ ad:'Ceviz lambri', cost:6800, c:7, col:0x8a7a6a, back:'ahsap', t:'ahsap', m:1.5 }, metro:{ ad:'Metro fayansı', cost:5600, c:6, col:0xe4e4df, back:'metro', t:'metro', m:1.35 }, ham:{ ad:'Brüt beton', cost:7400, c:8, col:0x8e8d8b, back:'ham', t:'ham', m:2.4 }, akustik:{ ad:'Akustik petek', cost:11200, c:11, col:0x2a2d36, back:'akustik', t:'akustik', m:2.2 } });
Object.assign(D.FLOORS, { acikmese:{ ad:'Açık meşe parke', cost:6200, c:7, t:'acikmese', m:2 }, ceviz:{ ad:'Ceviz parke', cost:8200, c:8, t:'ceviz', m:2 }, karosiman:{ ad:'Desenli karosiman', cost:9200, c:9, t:'karosiman', m:1 }, traverten:{ ad:'Traverten', cost:10800, c:10, t:'traverten', m:1.6 }, epoksi:{ ad:'Dökme epoksi', cost:12400, c:10, t:'epoksi', m:4 }, mermer:{ ad:'Damarlı mermer', cost:16800, c:12, t:'mermer', m:2 } });
Object.assign(D.WALLS, { keten:{ ad:'Keten duvar kâğıdı', cost:6000, c:7, col:0xcfc6b4, back:'keten', t:'keten', m:.9 }, tas:{ ad:'Doğal taş', cost:9000, c:9, col:0x9a9184, back:'tas', t:'tas', m:2.4 }, dalga:{ ad:'Dalga panel', cost:10400, c:10, col:0xd9d6cf, back:'dalga', t:'dalga', m:1.2 }, lambri:{ ad:'Klasik çıtalı pano', cost:12200, c:11, col:0xd8d7ce, back:'lambri', t:'lambri', m:2.7 }, korten:{ ad:'Paslı korten çelik', cost:13600, c:11, col:0x7a4a30, back:'korten', t:'korten', m:2 }, deri:{ ad:'Kapitone deri', cost:17500, c:13, col:0x4a2f26, back:'deri', t:'deri', m:1.4 } });
export const PAKET = {
  loft:{ ad:'Loft', d:'Brüt beton duvar, balıksırtı meşe zemin, sıcak ışık', floor:'balik', wall:'ham', led:'white' }, arena:{ ad:'Arena', d:'Akustik petek duvar, neon desenli halı, turuncu ışık', floor:'hali', wall:'akustik', led:'orange' },
  diner:{ ad:'Amerikan büfe', d:'Metro fayansı, mermer dama zemin, fuşya ışık', floor:'dama', wall:'metro', led:'pink' }, kulup:{ ad:'Gece kulübü', d:'Ceviz lambri, siyah epoksi zemin, mor ışık', floor:'dark', wall:'ahsap', led:'violet' }, bahce:{ ad:'Avlu', d:'Metro fayansı, altıgen çini, yeşil ışık', floor:'cini', wall:'metro', led:'green' },
  iskandinav:{ ad:'İskandinav', d:'Keten duvar, açık meşe parke, beyaz ışık', floor:'acikmese', wall:'keten', led:'white' }, studyo:{ ad:'Stüdyo', d:'Klasik çıtalı pano, dökme epoksi zemin, turuncu ışık', floor:'epoksi', wall:'lambri', led:'orange' }, otel:{ ad:'Butik otel', d:'Kapitone deri duvar, damarlı mermer, sıcak ışık', floor:'mermer', wall:'deri', led:'white' }, fabrika:{ ad:'Eski fabrika', d:'Korten çelik, desenli karosiman, turuncu ışık', floor:'karosiman', wall:'korten', led:'orange' }, tasev:{ ad:'Taş ev', d:'Doğal taş duvar, ceviz parke, sıcak ışık', floor:'ceviz', wall:'tas', led:'white' }, spa:{ ad:'Dalga', d:'Dalga panel, traverten zemin, mor ışık', floor:'traverten', wall:'dalga', led:'violet' },
};

// ===== Markalar, paket çay, raf düzeni, temizlik ve robot =====
// ---------- markalar (hepsi uydurma) ----------
export const MARKA = { cayp:'ÇAYIRLI', su:'PINAR+', kola:'KOLO', ayran:'YAYLAM', soda:'BEYPINAR', limonata:'LİMONDA', buzlu:'LİPTO', meyve:'KAPPİ', enerji:'VOLTKAN', milkshake:'MUUF', cips:'ÇITIR', kek:'TOPİ', cikol:'SNİKO', kuruy:'TADIMCA', kahve:'NESKA', sahlep:'MARAŞLI', tost:'SÜTLÜCE', sosisli:'PINARİ', burger:'KÖFTEM', cburger:'KÖFTEM', patates:'FİNGO', nugget:'GAGALI', pizza:'PİZZARO', durum:'LAVAŞÇI', waffle:'VAFİLO' };
D.ITEMS.cayp = { ad:'Çay paketi', src:'ham', cost:84, price:0, make:0, nd:'kok', dep:'kuru', tip:'ham', ilgi:0, tok:0, sivi:0, lvl:1 };
for (const k in MARKA) D.ITEMS[k].mk = MARKA[k];
D.ITEMS.cay.dep = 'ocak'; D.ITEMS.cay.cost = 3.5;
export const CAM = ['cay', 'kahve', 'sahlep', 'milkshake']; // yere düşünce kırılanlar
export const SIVI = { cay:'#8a3a10', kola:'#2a120a', kahve:'#3a2012', ayran:'#e9e6dc', su:'#7c98a4', soda:'#a9b8a0', limonata:'#d8c75a', buzlu:'#9a5a1c', meyve:'#d9821c', enerji:'#c9a21a', milkshake:'#e0a0b0', sahlep:'#e6dcc8' };

// ---------- çay ocağı ----------
export const DEM = { n:24, su:9, dem:12, bayat:150 }; // bardak, kaynama sn, demlenme sn, kaç oyun dakikasında bayatlar

// ---------- raf düzeni: her porsiyonun gerçek bir yeri var ----------
Object.assign(DEPO.soguk, { b:70, ek:80 }); Object.assign(DEPO.kuru, { b:64, ek:120 });
D.PLACE.dolap.desc = 'Soğuk depoya 80 ürünlük yer açar. İçinde ne varsa tek tek görünür'; D.PLACE.kiler.desc = 'Kuru depoya 120 ürünlük yer açar. Paketleri kendin dizersin';
export const POSET = 24, ARABA = 60;

// ---------- temizlik ----------
DAL.temiz = { ad:'Temizlik', c:'#0f9fb0' };
const N6 = (dal, ad, x, y, on, lvl, sp, para, d, o) => ({ dal, ad, x, y, on, lvl, sp, para, d, ...o });
Object.assign(AGAC, {
  toptan:N6('mutfak', 'Toptancı anlaşması', -3.4, -2.35, ['serin', 'mesrubat'], 3, 1, 0, 'Panelden sipariş verirsin, koli kapına gelir. Açılana kadar alışveriş Yıldız Market’ten', { ic:'koli' }),
  semaver:N6('mutfak', 'Bakır semaver', .62, -2.18, ['atistir'], 4, 1, 900, 'Bir demlikten 40 bardak çıkar ve iki kat hızlı demlenir', { ic:'semaver' }),
  araba:N6('ben', 'Pazar arabası', -4.05, 1.3, ['tasima'], 3, 1, 250, 'Marketten tek seferde 24 yerine 60 ürün taşırsın', { ic:'pazar' }),
  supurge:N6('temiz', 'Elektrikli süpürge', 0, 1.05, ['kok'], 2, 1, 900, 'Daha geniş alanı üç kat hızlı temizlersin', { ic:'supurge' }),
  robot:N6('temiz', 'Robot süpürge', 0, 2.05, ['supurge'], 4, 2, 3500, 'Kendi dolaşır, tozu alır, pili bitince yuvasına döner. Bazen çöpe takılır', { ic:'robot' }),
  robot2:N6('temiz', 'Paspaslı ikinci robot', 0, 3.02, ['robot'], 7, 2, 6500, 'İki robot birden çalışır, takılmaz, lekeleri de siler', { ic:'robot' }),
});
Object.assign(AGAC.usta2, { x:-4.75, y:-1.5, on:['kahvalti'] });
ONERI.splice(4, 0, 'supurge'); ONERI.splice(8, 0, 'toptan'); ONERI.push('robot', 'semaver', 'araba', 'robot2');
export const YUVA = [[-5.45, -.75], [-4.85, -.75]]; // robotların şarj yuvası
export const ALET = { supurge:{ r:.5, g:150 }, elektrik:{ r:.8, g:420 } };
