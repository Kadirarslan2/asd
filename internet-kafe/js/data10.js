// Ev, uyku ve gece hırsızlığı verileri. Burada kural yok.
export const ESYA = {
  yatak:{ ad:'Yatak', ic:'yatak', d:'Uykunun getirdiği dinçlik', l:[['Yer yatağı', 0, 'Belin ağrır ama uyunur'], ['Tek kişilik yatak', 2600, '+8 dinçlik'], ['Yaylı çift kişilik', 7800, '+16 dinçlik'], ['Ortopedik, kumaş başlıklı', 19000, '+24 dinçlik'], ['Akıllı yatak', 46000, '+32 dinçlik, alarmla dinç uyanırsın']] },
  salon:{ ad:'Salon', ic:'kanepe', d:'Televizyon başında dinlenme', l:[['Eski kanepe, tüplü televizyon', 0, 'Kanal beş kere vurunca açılıyor'], ['Kumaş kanepe, 43 inç', 5200, 'Film +2 dinçlik daha verir'], ['Köşe koltuk, 55 inç', 14500, 'Film +4, sinema sesi'], ['Deri köşe, 65 inç', 34000, 'Film +6'], ['Sinema duvarı, 85 inç', 78000, 'Film +8, tavana kadar ses']] },
  mutfak:{ ad:'Mutfak', ic:'tencere', d:'Evde yemek ve kahvaltı', l:[['Tüp ve küçük dolap', 0, 'Makarna günleri'], ['Set üstü ocak', 4200, 'Yemek daha çok doyurur'], ['Ankastre mutfak', 12500, 'Kahvaltı sabaha dinç başlatır'], ['Mermer tezgâh', 29000, 'Şef gibi pişirirsin'], ['Ada mutfak, kahve makinesi', 64000, 'Sabah kahvesi +12 dinçlik']] },
  banyo:{ ad:'Banyo', ic:'dus', d:'Duşun getirdiği ferahlık', l:[['Kova ve tas', 0, 'Su bir soğuk bir sıcak'], ['Duş teknesi', 3100, 'Duş +2 dinçlik daha'], ['Cam duşakabin', 9200, 'Duş +4'], ['Yağmur duşu', 21000, 'Duş +7'], ['Küvetli banyo', 52000, 'Duş +10, ertesi gün müşteriler yüzüne bakar']] },
  calisma:{ ad:'Çalışma köşesi', ic:'ekran', d:'Evden iş yönetme', l:[['Sandık üstünde eski dizüstü', 0, 'Fanı uçak gibi'], ['Masa ve monitör', 3600, 'Akşam dersleri +%10'], ['Oyuncu masası', 11500, 'Akşam dersleri +%25'], ['Çift monitör', 27000, 'Akşam dersleri +%45'], ['Yayıncı odası', 60000, 'Akşam dersleri +%70']] },
  dekor:{ ad:'Ev dekoru', ic:'saksi', d:'Halı, bitki, tablo, ışık', l:[['Çıplak duvarlar', 0, 'Ses yankı yapıyor'], ['Halı ve abajur', 1800, 'Ev biraz ev oldu'], ['Bitkiler, tablolar', 5600, 'Tecrübe +%2'], ['Kitaplık, raf ışıkları', 14000, 'Tecrübe +%4'], ['İç mimar elinden', 38000, 'Tecrübe +%7']] },
};
export const UYKU = [[85, 'Dinç', 'ok'], [55, 'İyi', 'ok'], [30, 'Yorgun', 'gold'], [12, 'Uykusuz', 'hot'], [0, 'Ayakta uyuyor', 'hot']];
export const ESNE = ['Esnemekten gözünden yaş geldi. Bir kahve iyi gider.', 'Gözlerin kapanıyor. Akşam evine git, düzgün bir uyku çek.', 'Kasanın rakamları birbirine karışıyor. Uykun var.'];
export const RUYA = ['Rüyanda bütün masalar aynı anda “bir çay daha” dedi.', 'Rüyanda kedi kasaya geçmiş, herkese indirim yapıyordu.', 'Rüyanda klavyelerin arasından deniz çıktı. Tuz kokusu hâlâ burnunda.', 'Rüyanda eski dükkânın önündeydin, tabelası yanıyordu.', 'Rüyanda dev bir ekran kartının üstünde kayak yapıyordun.', 'Deliksiz uyudun, rüya görmedin.', 'Rüyanda amcan “bu daha başlangıç” deyip göz kırptı.', 'Rüyanda bir oyuncu saat ücretini zeytinle ödüyordu.'];
export const TV = ['Haberler: mahallede gece hırsızlığı arttı, esnaf kepenk taktırıyor.', 'Belgesel: penguenler de sıra beklerken sinirleniyormuş.', 'Eski bir Yeşilçam filmi. Sonunda yine ağladın.', 'Teknoloji kuşağı: “Yeni nesil ekran kartları geliyor, eskiler ucuzlayacak.”', 'Yemek yarışması. Canın iki katı çekti.', 'Espor finali. Spiker senin kafeyi andı mı, sana mı öyle geldi?', 'Ekonomi: internet kafelere ilgi yeniden artıyor.', 'Komedi dizisi. Karnına ağrı girene kadar güldün.'];

// ---------- güvenlik ----------
export const GUV = {
  kilit:{ ad:'Kapı kilidi', ic:'kilit', d:'Hırsızın kapıda harcadığı zamanı uzatır', l:[['Eski asma kilit', 0, 'Tokayla açılır'], ['Çelik silindir', 1900, 'Gece riski −%28'], ['Üç noktadan kilit', 6200, 'Gece riski −%50'], ['Parmak izli çelik kapı', 21000, 'Gece riski −%66']] },
  kepenk:{ ad:'Kepenk', ic:'kepenk', d:'Vitrini gece kapatır', l:[['Yok', 0, 'Cam ortada'], ['Elle çekilen kepenk', 4400, 'Gece riski −%35'], ['Motorlu çelik kepenk', 16500, 'Gece riski −%58']] },
  alarm:{ ad:'Alarm', ic:'alarm', d:'Biri girince siren çalar ve seni arar', l:[['Yok', 0, 'Sabah öğrenirsin'], ['Sirenli alarm', 3600, 'Hırsız girince telefonun çalar'], ['Merkeze bağlı alarm', 13500, 'Polis daha çabuk gelir']] },
  sigorta:{ ad:'Sigorta', ic:'belge', d:'Çalınanın bir kısmını öder', l:[['Yok', 0, 'Zarar senin'], ['Esnaf paketi', 1500, 'Zararın %50’si ödenir, günlük 60 ₺'], ['Tam paket', 7500, 'Zararın %85’i ödenir, günlük 190 ₺']] },
};
export const SIG = [0, .5, .85], SIGU = [0, 60, 190];
// hırsız yüzleri: seçmede benzer görünenler yan yana gelir
export const HYUZ = ['Male_Adult_02', 'Male_Adult_04', 'Male_Adult_05', 'Male_Adult_07', 'Male_Adult_09', 'Male_Adult_11', 'Male_Adult_12', 'Male_Adult_16', 'Male_Adult_17', 'Male_Adult_18', 'Male_Adult_20', 'Male_Adult_10'];
export const LAKAP = ['Tilki Vedat', 'Sessiz Kenan', 'Anahtar Suat', 'Baykuş Remzi', 'Maymuncuk Erol', 'Gölge Sinan', 'Hızlı Bülent', 'Çorap Nuri', 'Teneke Fikret', 'Ayaz Metin', 'Kedi Orhan', 'Zürafa Tamer'];
export const HLAF = { gor:['Eyvah, biri var!', 'Işık! Kaç!', 'Yakalandık!'], ara:['Şunu da alalım…', 'Acele et, acele et…', 'Bunlar iyi para eder.', 'Çanta doldu sayılır.'] };
