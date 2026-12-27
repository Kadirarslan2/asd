// Mahalledeki dükkânlar, görevleri ve hava türlerinin sokak etkisi.
import { CIZ } from './cizim.js';
export const DUKKAN = {
  market:{ k:'market', ad:'YILDIZ MARKET', c:'#1c6b3a', c2:'#ffd23f', sim:'yildiz', img:'foto/super', aw:1, vt:'market', kim:'Nazmi Abi', look:'Male_Adult_13', soz:'Toptancı bekleyene kadar gel buradan al, yoldan ucuz veririm.' },
  parca:{ k:'parca', ad:'PARÇA DÜNYASI', c:'#152a52', c2:'#39b6ff', sim:'cip', img:'foto/build', vt:'parca', neon:1, kim:'Teknik Cengiz', look:'Male_Adult_08', soz:'Kargo bekleme, tezgâhta ne varsa bugün elinde.' },
  banka:{ k:'banka', ad:'KÖŞE BANK', c:'#7a1626', sim:'banka', img:'foto/office', vt:'atm', kim:'Gişe görevlisi Pelin', look:'Female_Adult_14', soz:'Hoş geldiniz. Birikim, kredi, ne lazımsa.' },
  is:{ k:'is', ad:'İŞ BULMA OFİSİ', c:'#0f5a72', sim:'kisi', img:'foto/office', kim:'Danışman Serap', look:'Female_Adult_06', soz:'Adaylarla burada yüz yüze konuşabilirsin. İki soru, gerisi senin gözün.' },
  berber:{ k:'berber', ad:'BERBER HASAN', c:'#26201c', c2:'#c5202c', sim:'makas', img:'foto/barber2', vt:'berber', kim:'Berber Hasan', look:'Male_Adult_14', soz:'Otur evlat. Patron dediğin bakımlı olur, müşteri güvenir.' },
  eczane:{ k:'eczane', ad:'ÇINAR ECZANESİ', c:'#b3202a', sim:'arti', img:'foto/pharm', neon:1, kim:'Eczacı Leyla', look:'Female_Adult_12', soz:'Sabahtan beri ayaktasın, belli. Kendine de bak.' },
  kahve:{ k:'kahve', ad:'KİTAP & KAHVE', c:'#4a2f22', c2:'#e6b872', sim:'kitap', img:'foto/cafe', vt:'kahve', kim:'Barista Can', look:'Male_Adult_05', soz:'Sert mi olsun? Raftaki işletme kitabına da bir bak derim.' },
  doner:{ k:'doner', ad:'LEZZET DÖNER', c:'#c4471b', c2:'#ffe08a', sim:'doner', img:'foto/rest', aw:1, vt:'doner', it:1, kim:'Usta Ramazan', look:'Male_Adult_03', soz:'Aç adam dükkân işletemez. Bir porsiyon?' },
  terzi:{ k:'terzi', ad:'TERZİ NURAN', c:'#6d2a55', sim:'igne', img:'foto/clothes', kim:'Nuran Hanım', look:'Female_Adult_08', soz:'Personelin üstü başı dükkânın vitrinidir.' },
  firin:{ k:'firin', ad:'SİMİT FIRINI', c:'#a8641c', c2:'#ffe9c2', sim:'simit', img:'foto/bakery', aw:1, vt:'firin', kim:'Fırıncı Şükrü', look:'Male_Adult_02', soz:'Tepsi yeni çıktı, elin yanar.' },
  cicek:{ k:'cicek', ad:'ÇİÇEKÇİ GÜL', c:'#8c2f5b', sim:'cicek', img:'foto/flower', aw:1, vt:'cicek', it:1, kim:'Gül Abla', look:'Female_Adult_09', soz:'İki dal çiçek, bütün salonun havasını değiştirir.' },
  dekor:{ k:'dekor', ad:'DEKOR DÜNYASI', c:'#5a2d86', c2:'#ffd0f2', sim:'dekor', img:'foto/gaming', aw:1, vt:'dekor', neon:1, it:1, kim:'Tasarımcı Ece', look:'Female_Adult_13', soz:'Bir dükkân önce gözle gezilir. Tarzını seç, gerisini birlikte kurarız.' },
  gazete:{ k:'gazete', ad:'KÖŞE GAZETE BASIM', c:'#22314d', sim:'gazete', img:'foto/newsp', vt:'gazete', kim:'Matbaacı Orhan', look:'Male_Adult_16', soz:'Gazete de var, el ilanı da basarız.' },
  turbo:{ k:'turbo', ad:'TURBO NET', c:'#c01d5e', c2:'#37e0ff', sim:'simsek', img:'foto/game3', neon:1, it:1, kim:'Kasadaki çocuk', look:'Male_Adult_10', soz:'Abi masa mı? Sen… karşıdaki kafenin sahibi değil misin?' },
  emlak:{ k:'emlak', ad:'ANAHTAR EMLAK', c:'#1f6d8c', sim:'anahtar', img:'foto/off2', vt:'emlak', kim:'Emlakçı Tarık', look:'Business_Male_06', soz:'Arkandaki depo boşalıyor. Duvarı yıkar, salonu büyütürüz.' },
  hurda:{ k:'hurda', ad:'HURDACI KEMAL', c:'#55483a', sim:'disli', img:'foto/hdd', vt:'hurda', kim:'Hurdacı Kemal', look:'Construction_Male_05', soz:'Kimi çöp der, kimi hazine. Bir kutu seç, şansın ne çıkarsa.' },
  sinema:{ ad:'YILDIZ SİNEMASI', c:'#1a1230', c2:'#f7c948', tc:'#f7c948', sim:'yildiz', img:'foto/film', neon:1, k:'sinema', kim:'Gişeci Sevda', look:'Female_Adult_17', soz:'Film arası reklam almak ister misin? Salon tıklım tıklım.' },
};
// tek tıklık hizmetler. e: Sim üzerinde çalışır, hata metni dönebilir
export const HIZMET = {
  berber:[{ id:'tras', ad:'Saç sakal tıraşı', d:'Bugün gelen herkes seni daha sıcak karşılar. Müşteri mutluluğu +6', c:140, day:1, b:[['mood', 6]] }, { id:'masaj', ad:'Kolonya ve omuz masajı', d:'Sıradakiler sana daha uzun sabreder', c:80, day:1, b:[['patience', 1.2]] }],
  eczane:[{ id:'vita', ad:'Vitamin takviyesi', d:'Akşama kadar yürüyüşün ve elin hızlanır', c:160, day:1, f:'vita' }, { id:'mask', ad:'Temizlik seti', d:'Salondaki kirlenme bugün %30 azalır', c:120, day:1, b:[['litter', .7]] }],
  kahve:[{ id:'esp', ad:'Çift espresso', d:'Üç saat boyunca işleri çok daha hızlı yaparsın', c:60, f:'kahve' }, { id:'kitap', ad:'Kitap: “Kira Günü Gelmeden”', d:'Günde bir bölüm. +45 tecrübe', c:190, day:1, f:'kitap' }],
  doner:[{ id:'porsiyon', ad:'Porsiyon döner, ayran', d:'İki saat daha hızlı yürür ve servis yaparsın', c:110, f:'doner' }, { id:'ekip', ad:'Ekibe dürüm söyle', d:'Personelin bugün %15 daha hızlı çalışır', c:260, day:1, b:[['staff', 1.15]] }],
  terzi:[{ id:'uni', ad:'Personel üniforması', d:'Kalıcı: çalışanlar %8 hızlanır, itibar +4', c:2200, once:1, f:'uni' }, { id:'afis', ad:'Vitrin brandası', d:'İki gün boyunca kapıdan geçen daha çok girer (+%12)', c:420, f:'branda' }],
  firin:[{ id:'simit', ad:'Bir tepsi sıcak simit', d:'Salondaki herkese ikram et. Mutluluk +9', c:150, f:'simit' }, { id:'cayo', ad:'Demlik çay, 25 bardaklık', d:'Çay stokuna hemen eklenir', c:80, f:'cay' }],
  cicek:[{ id:'demet', ad:'Tezgâha taze demet', d:'Üç gün boyunca giren herkes +4 mutlu', c:210, f:'cicek' }, { id:'komsu', ad:'Komşulara çiçek gönder', d:'Mahalle seni konuşur. İtibar +3', c:340, day:1, f:'komsu' }],
  gazete:[{ id:'ilan', ad:'El ilanı bastır, 20 adet', d:'Sokakta yürüyenlere dağıt. Alanların bir kısmı müşterin olur', c:110, f:'ilan' }, { id:'gaz', ad:'Günün gazetesi', d:'Üç günlük hava tahmini ve bir borsa haberi', c:20, f:'gaz' }],
  turbo:[{ id:'casus', ad:'Etrafa göz at', d:'Rakibin gücünü ve fiyatını öğren', c:0, day:1, f:'casus' }, { id:'afis2', ad:'Tuvalete ilan bırak', d:'5 el ilanı ister. Rakip zayıflar, yakalanırsan itibarın düşer', c:0, day:1, f:'sabotaj' }],
  hurda:[{ id:'kutu', ad:'Sürpriz parça kutusu', d:'2 ila 4 kullanılmış parça. Bazıları ölü, bazıları hazine', c:420, f:'kutu' }, { id:'sat', ad:'Arızalı parçaları kiloyla sat', d:'Rafındaki ölçülmüş arızalıların hepsi gider', c:0, f:'hsat' }],
  sinema:[{ id:'rek', ad:'Film arası reklamı', d:'İki gün boyunca akşam kalabalığı artar (+%18)', c:650, f:'sinema' }, { id:'bilet', ad:'Kendine bir film', d:'İki saat geçer, +60 tecrübe, kafan dağılır', c:90, day:1, f:'film' }],
};
export const MULAKAT = [
  ['Kasada açık çıktı, ne yaparsın?', ['“Hemen söylerim, saklanmaz.”', '“Cebimden tamamlarım, laf olmasın.”', '“Sayarız, bulunur…”']],
  ['Gece ikide sarhoş müşteri geldi?', ['“Güler yüzle yolcu ederim.”', '“Ben hallederim, sen karışma.”', '“Ben o saatte uyurum abi.”']],
  ['Neden önceki işinden ayrıldın?', ['“Patron maaşı unuttu, üç kere.”', '“Daha iyisini hak ediyordum.”', '“Biraz geç kalıyordum…”']],
];

// Ürün ve uygulama görselleri
export const ITEMG = Object.fromEntries(['cay', 'kola', 'cips', 'ayran', 'tost', 'kahve', 'kek', 'soda', 'burger', 'cburger', 'patates', 'pizza', 'sosisli', 'durum', 'nugget', 'waffle', 'limonata', 'buzlu', 'meyve', 'milkshake', 'sahlep', 'cikol', 'kuruy', 'su', 'enerji', 'cayp'].map(k => [k, CIZ(`u_${k}`)]));
// ambalajlı ürünlerin fotoğrafı raftaki modelden çekildi, etiketi birebir aynı
for (const k of ['kola', 'ayran', 'cips', 'su', 'cayp', 'soda', 'enerji', 'cikol', 'kuruy', 'kek', 'buzlu']) ITEMG[k] = CIZ(`r_${k}`);
