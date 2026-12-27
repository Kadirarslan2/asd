// Bilgisayar sınıfları, saat tarifesi ve kademeli yetenekler. Veri dosyası: burada kural yok.
import * as D from './data.js';
import { AGAC, ONERI } from './data5.js';
import { KOL } from './data4.js';
import { HALKA } from './data7.js';

// ---------- bilgisayar sınıfları ----------
// t: ilk kademe, mx: son kademe, kat: sınıf farkı bedeli, carp: saat ücreti farkı
export const SINIF = [
  { ad:'Kötü', uz:'Eski kasa', t:1, mx:2, kat:1, carp:1, c:'#7d8791', d:'Ofisten çıkma kasa, küçük ekran. Hafif oyunları açar, ucuz oynatır.' },
  { ad:'Orta halli', uz:'Oyun kasası', t:3, mx:4, kat:1.25, carp:1.06, nd:'sinif2', c:'#1f7fc0', d:'Ekran kartlı ilk ciddi kasa. Çoğu oyunu rahat açar.' },
  { ad:'İyi', uz:'Yarış ayarı', t:5, mx:7, kat:1.8, carp:1.18, nd:'sinif3', c:'#8a4fd0', d:'Geniş ekran, sıvı soğutma. E-sporcular bunu arar.' },
  { ad:'En iyi', uz:'VOLTKAN Titan', t:8, mx:999, kat:2.6, carp:1.35, nd:'sinif4', c:'#d08a00', d:'Kavisli dev ekran, en üst donanım. Dükkânın gözbebeği.' },
];
export const sinif = t => t >= 8 ? 3 : t >= 5 ? 2 : t >= 3 ? 1 : 0;
export const TARIFE = [['0', 'Kötü PC'], ['1', 'Orta halli PC'], ['2', 'İyi PC'], ['3', 'En iyi PC'], ['ps', 'PlayStop konsol'], ['rig', 'Yarış simülatörü']];
export const CARP = { ps:1.85, rig:2.8 }; // konsol ve pistin saat ücreti aynı güçteki bilgisayara göre

// ---------- menü paketleri: bir dal, birkaç kademe ----------
export const MENU = { mesrubat:[['kola', 'ayran'], ['soda', 'limonata', 'buzlu', 'meyve'], ['enerji']], atistir:[['kek', 'cikol', 'kuruy'], ['tost', 'sosisli']], kahve:[['kahve', 'sahlep'], ['waffle', 'milkshake']], mutfak:[['burger', 'patates'], ['cburger', 'nugget'], ['pizza', 'durum']] };
for (const k in MENU) MENU[k].forEach((L, i) => { for (const q of L) Object.assign(D.ITEMS[q], { nd:k, nk:i + 1 }); });

// ---------- kademeli yetenekler ----------
// m: her kademenin eklediği güç, mx: kademe sayısı, f: özel gücün yazısı
const K = (k, mx, m, o) => Object.assign(AGAC[k], { mx, m, ...o });
const Y = (k, dal, ad, h, on, lvl, sp, para, ic, d, o) => AGAC[k] = { dal, ad, h, on, lvl, sp, para, ic, d, ...o };
const yz = v => String(Math.round(v * 10) / 10).replace('.', ',');
// menü
K('mesrubat', 3, null, { ad:'İçecek dolabı', d:'Her kademede dolaba yeni içecekler girer: önce gazoz ve ayran, sonra ev yapımı serinler, en son enerji içeceği', kl:[1, 5, 8] });
K('atistir', 2, null, { ad:'Büfe rafı', d:'Önce kek, çikolata ve kuruyemiş; ikinci kademede tost makinesi çalışmaya başlar. Kiler rafı kurulabilir', kl:[2, 4] });
K('kahve', 2, null, { ad:'Kahve ve tatlı', d:'Kahve ile sahlep, ardından waffle ve milkshake', kl:[4, 8] });
K('mutfak', 3, null, { d:'Mutfak tezgâhı kurulabilir. Kademe arttıkça hamburgerden pizzaya uzanan bir menü', kl:[5, 8, 11] });
K('tost', 5, { hazir:.95 }, { ad:'Pratik hazırlık', d:'Tezgâhta her şey elinin altında: içecek, tost ve atıştırmalık daha çabuk hazır olur', ic:'hizli' }); AGAC.tost.im = undefined; AGAC.tost.is = undefined;
K('serin', 4, { order:1.03 }, { ad:'Göz alıcı vitrin', d:'Dolabın ışığı, dizilişi, buğusu… Bakan sipariş verir', ic:'pazar' }); AGAC.serin.im = undefined;
K('enerji', 4, { evening:1.025 }, { ad:'Akşam kampanyası', d:'Akşam gelenlere küçük ikramlar', ic:'ay' }); AGAC.enerji.im = undefined;
K('tatli', 5, { servisK:1 }, { ad:'Damak tadı', d:'Siparişi eline alan müşteri daha çok sevinir', ic:'yildiz' }); AGAC.tatli.im = undefined; AGAC.tatli.is = undefined;
K('izgara', 5, { pisir:.95 }, { ad:'Ateş ayarı', d:'Izgaranın dilinden anlarsın, yemek daha çabuk pişer', ic:'catal' }); AGAC.izgara.im = undefined;
K('firin', 5, { food:1.02 }, { ad:'Porsiyon ustası', d:'Doyurucu tabak, dolgun fiyat', ic:'kart' }); AGAC.firin.im = undefined;
K('sogukz', 3, null, { d:'Vitrin buzdolabı kurulabilir. Taze ürünler geceye daha iyi dayanır', f:l => `Bayatlama −%${l * 20}` });
K('semaver', 3, null, { d:'Demlikten çıkan bardak artar, çay daha çabuk demlenir', f:l => `Demlik +${l * 6} bardak, demleme +%${l * 30} hızlı` });
K('kombo', 3, null, { f:l => `Yemek alanın içecek isteme ihtimali %${20 + l * 15}` }); K('qr', 4, { order:1.05 }, { d:'Müşteri masadan kalkmadan menüye bakar' });
K('sunum', 5, { tip:1.05 }); K('sef', 3, null, { f:l => `Yemeğin tam kıvamda kalması +%${l * 30}` }); K('gecebufe', 4, { food:1.015, order:1.02 });
// salon
K('zevk', 4, { rep:1.015 }); K('oturus', 5, { mins:1.02 }); K('hoparlor', 4, null, { d:'Kolonlar, bas, doğru yerleşim. Müziğin müşteriye etkisi büyür', f:l => `Müzik etkisi +%${l * 25}` }); K('akustik', 4, { loud:.94 }); K('isikshow', 4, { evening:1.03 }); K('vip', 4, { spend:1.02 }); K('aile', 4, { morning:1.05 }); K('gecekusu', 4, { late:15 }, { d:'Her kademede kapanış biraz daha uzar' }); K('arena', 4, { rep:1.025, spawn:1.02 });
Y('konsolu', 'salon', 'Konsol ustası', 3, ['konsol'], 6, 1, 900, 'kol', 'Doğru oyun, dolu kol, temiz ekran: konsolun saati daha çok eder', { mx:5, m:{ konsol:1.03 } });
Y('pistu', 'salon', 'Pist ustası', 5, ['pist'], 9, 2, 2600, 'dir', 'Yol tutuş, koltuk ayarı, kask… Pist saati değerlenir', { mx:5, m:{ pist:1.03 } });
// teknoloji
K('bakim', 5, { asin:.94 }, { d:'Kasaların içi üflenir, donanım daha yavaş yıpranır' }); K('kablo', 5, { fault:.97 }); K('lisans', 5, null, { f:l => `Oyun lisansları −%${l * 6}` }); K('toz', 5, { fault:.96 }); K('sogutma', 4, { fault:.96, asin:.96 }); K('monitor', 4, { mood:1 }); K('asirtma', 5, { tier:.05 }); K('sunucu', 4, { mins:1.02 }); K('bayi', 5, { hw:.975 }); K('nesil', 5, { tier:.08 }); K('akilli', 4, { power:.95, fault:.95 }); K('promasa', 5, { pcu:1.015 });
Y('sinif2', 'tek', 'Orta sınıf kasalar', 2, ['bakim'], 4, 2, 1200, 'kasa', 'Orta halli bilgisayarları satın alabilir, eski kasaları 3. ve 4. kademeye yükseltebilirsin', { is:['served', 35, '35 müşteri uğurla'] });
Y('sinif3', 'tek', 'İyi sınıf kasalar', 4, ['lisans', 'toz'], 10, 4, 9000, 'cip', 'E-spor donanımının kapısı açılır: 5, 6 ve 7. kademe. Pahalı ama saati çok daha değerli', { is:['served', 280, '280 müşteri uğurla'] });
Y('sinif4', 'tek', 'En iyi sınıf: Titan', 6, ['nesil', 'bayi'], 18, 6, 45000, 'yildiz', 'Şehirde sayılı dükkânda bulunan donanım. 8. kademe ve sonrası', { is:['served', 900, '900 müşteri uğurla'] });
// atölye
K('takim', 5, { el:.97 }, { d:'Elin tornavidaya alıştıkça bütün el işlerin hızlanır' }); K('teshis', 5, { xp:1.015 }); K('garanti', 5, null, { f:l => `Atölye işçiliği +%${l * 4}`, d:'İmzalı fiş veren tamirci daha çok kazanır' }); K('seri', 5, null, { f:l => `Toplama işleri +%${l * 6}`, d:'Sıfırdan toplama işleri daha çok kazandırır' }); K('kurumsal', 3, null, { f:l => `Aynı anda +${l} atölye işi`, d:'Şirketler bilgisayarlarını sana emanet eder' });
// işletme
K('defter', 5, { income:1.01 }); K('pazarlik', 5, { stock:.98 }); K('tabela', 3, { spawn:1.01 }); K('gozcu', 4, { thief:.93 }); K('sosyal', 5, { spawn:1.015 }); K('sadakat', 4, { rep:1.02 }); K('kira', 4, { rent:.96 }); K('gunes', 4, { power:.95 }); K('sponsor', 4, null, { f:l => `Her akşam +${l * 180} ₺`, d:'Sponsor her akşam kasana para yatırır' }); K('zincir', 5, { income:1.01 }); K('haber', 4, { spawn:1.03 });
// ekip
K('sigorta', 5, { staff:1.02 }); K('prim', 5, { staff:1.02 }); K('kadro', 3, null, { f:l => `Kadroya +${l} kişi`, d:'Kadroda yeni bir yer daha' }); K('vardiya', 3, { late:15 }, { d:'Her kademede kapanış biraz daha uzar' }); K('okul', 4, { staff:1.025 }); K('mudur', 5, { staff:1.02, patience:1.02 });
Y('koruma', 'ekip', 'Güvenlik ekibi', 2, ['ekip'], 5, 2, 1800, 'kalkan', 'Güvenlik görevlisi alabilirsin: ödemeden kaçanı kovalar, yakalar, parayı alır. Gürültücüyü de susturur');
Y('telsiz', 'ekip', 'Telsiz ve kulaklık', 3, ['koruma'], 7, 1, 1400, 'kulak', 'Güvenlik daha hızlı koşar, tuttuğunu kaçırmaz', { mx:4, m:{ guv:1.06 } });
// temizlik
K('faras', 5, { genis:1.05 }, { d:'Süpürgenin süpürdüğü alan genişler' }); K('kutu', 5, { litter:.96 }); K('paspas', 4, null, { f:l => `Ayakla taşınan kir −%${l * 13}`, d:'Müşterilerin ayağıyla taşıdığı kir azalır' }); K('kolonya', 3, { mood:1 }); K('bez', 5, { litter:.97 }); K('koku', 4, { dirtHate:.95 }); K('istasyon', 3, null, { f:l => `Robot şarjı +%${l * 33} hızlı, gezisi daha uzun` }); K('hijyen', 4, { rep:1.02 }); K('ornek', 4, { mood:1 });
Y('bilek', 'temiz', 'Seri süpürme', 2, ['faras'], 3, 1, 250, 'hizli', 'Süpürge bir geçişte daha çok toz alır', { mx:5, m:{ supur:1.05 } });
// kendin
Y('tutus', 'ben', 'Demir pençe', 2, ['termos'], 3, 1, 350, 'yumruk', 'Yakaladığın kaçak elinden zor kurtulur', { mx:5, m:{ tutus:1.08 } });
K('termos', 5, null, { f:l => `Susama −%${l * 10}`, d:'Yanında hep soğuk su var, daha yavaş susarsın' }); K('kahvalti', 5, null, { f:l => `Acıkma −%${l * 10}`, d:'Güne sağlam başlarsın, daha yavaş acıkırsın' }); K('tasima', 2, null, { f:l => `+${l} sipariş taşıma` }); K('kondisyon', 5, { yuru:1.03 }, { d:'Daha hızlı yürürsün' }); K('araba', 3, null, { f:l => `Marketten ${24 + l * 12} ürün taşırsın`, d:'Tek seferde daha çok alışveriş' }); K('hesap', 5, { tip:1.03 }); K('uykusuz', 5, null, { f:l => `Acıkma ve susama −%${l * 5}`, d:'Uzun günlere dayanırsın' }); K('cift', 2, null, { f:l => `+${l} sipariş taşıma` }); K('abi', 4, { rep:1.015 }); K('efsane', 5, { xp:1.02, income:1.008 });
for (const k in AGAC) if (AGAC[k].m === null) delete AGAC[k].m;
// yetenek dallarının tek kademede ne verdiği
const PT = { esnaf:l => `Bahşiş +%${l * 20}`, usta:l => `Arıza ihtimali −%${l * 10}`, hizli:l => `El işi hızı +%${l * 12}`, pazar:l => `Mal alışı −%${l * 7}`, sabir:l => `Müşteri sabrı +%${l * 10}`, reklam:l => `Gelen müşteri +%${l * 6}`, enerji:l => `Elektrik −%${l * 8}`, lider:l => `Personel hızı +%${l * 8}`, hurda:l => `Donanım fiyatı −%${l * 5}`, usta2:l => `Bütün gelirler +%${l}` };
for (const k in AGAC) if (AGAC[k].p) AGAC[k].f = PT[AGAC[k].p];
// yeni düğümler de halkaya otursun
{ const D8 = [...new Set(Object.values(AGAC).map(n => n.dal).filter(Boolean))], SIRA = ['mutfak', 'salon', 'tek', 'atolye', 'is', 'ekip', 'temiz', 'ben'].filter(d => D8.includes(d)); SIRA.forEach((d, i) => { const c = -Math.PI / 2 + i * Math.PI / 4; for (let h = 1; h < 7; h++) { const L = Object.values(AGAC).filter(n => n.dal === d && n.h === h); L.forEach((n, j) => { const a = c + (j - (L.length - 1) / 2) * (Math.PI / 4) / Math.max(L.length, 1); n.x = Math.cos(a) * HALKA(h); n.y = Math.sin(a) * HALKA(h); }); } }); }
ONERI.splice(0, ONERI.length, 'mesrubat', 'termos', 'faras', 'defter', 'bakim', 'atistir', 'takim', 'tost', 'sinif2', 'ekip', 'bilek', 'konsol', 'kablo', 'servis', 'supurge', 'kahve', 'toptan', 'konsolu', 'mutfak', 'kondisyon', 'ruhsat', 'teknik', 'tabela', 'atolye', 'pist', 'sinif3', 'robot', 'donanim', 'sinif4');

// ---------- elle iş ve hedef yazıları ----------
Object.assign(KOL.cashier, { n:25, t:'müşteri uğurla' });
{ const i = D.CONTRACTS.findIndex(c => c.k === 'exact'); if (i >= 0) D.CONTRACTS.splice(i, 1); const f = D.CONTRACTS.find(c => c.k === 'fit'); if (f) f.t = '{n} müşteri donanımı yeten masada oynasın'; }
D.ROLES.cashier.desc = 'Kasada durur: hesaplar biraz daha dolgun, bahşiş daha bol olur, tamir işlerini kabul eder';
// kendi kendine oturan müşterinin sözleri
export const SOZ = { dolu:['Boş yer yok mu?', 'Biraz bekleyeyim…', 'Hepsi dolu ya'], pahali:['Bu fiyat ne böyle?', 'Saatine bak, vazgeçtim', 'Cebimi yakar bu'], zayif:['Bu kasalar açmaz oyunu', 'Daha iyisi yok mu?', 'Takılır burada'], otur:['Şurası iyi', 'Burası benim', 'Güzel yer', 'Ekran güzelmiş'] };
