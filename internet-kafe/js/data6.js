// Markalar, paket çay, raf düzeni, temizlik ve robot. Veri dosyası: burada kural yok.
import * as D from './data.js';
import { DEPO, DAL, AGAC, ONERI } from './data5.js';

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
const N = (dal, ad, x, y, on, lvl, sp, para, d, o) => ({ dal, ad, x, y, on, lvl, sp, para, d, ...o });
Object.assign(AGAC, {
  toptan:N('mutfak', 'Toptancı anlaşması', -3.4, -2.35, ['serin', 'mesrubat'], 3, 1, 0, 'Panelden sipariş verirsin, koli kapına gelir. Açılana kadar alışveriş Yıldız Market’ten', { ic:'koli' }),
  semaver:N('mutfak', 'Bakır semaver', .62, -2.18, ['atistir'], 4, 1, 900, 'Bir demlikten 40 bardak çıkar ve iki kat hızlı demlenir', { ic:'semaver' }),
  araba:N('ben', 'Pazar arabası', -4.05, 1.3, ['tasima'], 3, 1, 250, 'Marketten tek seferde 24 yerine 60 ürün taşırsın', { ic:'pazar' }),
  supurge:N('temiz', 'Elektrikli süpürge', 0, 1.05, ['kok'], 2, 1, 900, 'Daha geniş alanı üç kat hızlı temizlersin', { ic:'supurge' }),
  robot:N('temiz', 'Robot süpürge', 0, 2.05, ['supurge'], 4, 2, 3500, 'Kendi dolaşır, tozu alır, pili bitince yuvasına döner. Bazen çöpe takılır', { ic:'robot' }),
  robot2:N('temiz', 'Paspaslı ikinci robot', 0, 3.02, ['robot'], 7, 2, 6500, 'İki robot birden çalışır, takılmaz, lekeleri de siler', { ic:'robot' }),
});
Object.assign(AGAC.usta2, { x:-4.75, y:-1.5, on:['kahvalti'] });
ONERI.splice(4, 0, 'supurge'); ONERI.splice(8, 0, 'toptan'); ONERI.push('robot', 'semaver', 'araba', 'robot2');
export const YUVA = [[-5.45, -.75], [-4.85, -.75]]; // robotların şarj yuvası
export const ALET = { supurge:{ r:.5, g:150 }, elektrik:{ r:.8, g:420 } };
