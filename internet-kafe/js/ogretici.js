// Öğretici: Hasan Usta ilk günü adım adım anlatır. Ok işareti dünyada ya da ekranda gidilecek yeri gösterir.
import * as T from 'three';
import * as A from './audio.js';
import { ITEMS } from './data.js';
import { AT } from './parcalar.js';
const $ = i => document.getElementById(i), P = (x, y, z, ws) => ({ x, y, z, ws });
const bench = s => ({ x:-.12 + AT[s][0], y:.945 + AT[s][1] + .05, z:-4.6 + AT[s][2] + .05, ws:true });
const STEPS = [
  { t:'Hoş geldin evlat, ben Hasan. Amcan bu dükkânı sana bıraktı. Önce şöyle bir etrafına bak ve biraz yürü.', d:'Fareyle bak, W A S D ile yürü', ok:(g, m) => m.look > .9 && m.dist > 2 },
  { t:'Gece boyu toz inmiş, her yer kırıntı. Esnafın ilk işi süpürmektir. Soldaki duvarda süpürge duruyor, kap gel.', d:'Sol duvardaki süpürgeyi al (E)', at:() => P(-5.5, 1.75, -1.75), ok:g => !!g.alet },
  { t:'Sol tuşu basılı tut, kirin üstünde gezdir. Yüzde yukarıda yazar. Yüzde yüze yaklaştırırsan müşterinin keyfi bütün gün yerinde olur.', d:'Sol tık basılı: süpür. Temizlik %80 olsun', ok:g => g.sim.temiz() >= 80 },
  { t:'Mis gibi oldu. Süpürgeyi yerine bırak, çay ocağına geç. Demliğe su koy, ocağı yak.', d:'Q: süpürgeyi bırak. Ocakta E basılı: su koy', at:() => P(5.5, 1.85, -.8), ok:g => g.sim.S.dem.some(q => q.s) },
  { t:'Su kaynayınca paketten çayı at, bir süre demlensin. Çaysız kahve olmaz evlat.', d:'Kaynayınca E basılı: çayı at', at:() => P(5.5, 1.85, -.8), ok:g => g.sim.S.dem.some(q => q.s > 2) },
  { t:'Demlenirken kendine de bak: boğazın kurumuş. Dolaptan bir su al, elindeyken yudumla. İstersen bir yere koy, bitince kovaya at.', d:'Dolaptaki suya bak, E ile al, R ile iç', at:() => P(5.35, 1.95, -3.28), ok:(g, m) => m.yedi },
  { t:'Şimdi büyümenin yolunu göstereyim. Bu dükkânda her şey bu ağaçtan açılır: içecekler, mutfak, atölye, konsollar, işçiler. İlk puanınla “Soğuk içecekler” dalını aç.', d:'Panel, Gelişim ağacı, Aç', el:'#b-tab, #card .tabs [data-v="perks"], #card .agn[data-v="mesrubat"], #card .agac:not([disabled])', ok:g => Object.keys(g.sim.S.ag).length > 0 },
  { t:'Aferin. Şimdi karşı kaldırımdaki Yıldız Market’e git. Sepete kola, ayran, bir de çay paketi koy, kasada öde. Yola bakmadan geçme!', d:'Yıldız Market’te sepetini doldur ve öde', at:g => { if (!g.out) return P(0, 1.7, .5); const d = g.w.city.doors.find(x => x.k === 'market'); return P(d.x, 2, d.z); }, ok:g => !!g.sim.S.yuk || g.sim.S.money < 150 || g.sim.S.phase !== 'prep' },
  { t:'Poşetler elinde. Dükkâna dön, içecekleri dolaba, paketleri rafa tek tek diz. Kaç tane koyarsan rafta o kadar görürsün.', d:'Dolaba ya da rafa bak, E basılı tut: diz', at:g => g.out ? P(0, 1.7, .3) : g.sim.yukVar('soguk') ? P(5.35, 1.95, -3.28) : P(5.6, 2.45, -2.35), ok:g => !g.sim.S.yuk && !g.sim.S.yerde.length },
  { t:'Eline sağlık. Mahalle uyanıyor, kapıdan dükkânı aç.', d:'Ön kapıya bak ve E’ye bas', at:() => P(0, 1.7, -.15), ok:g => g.sim.S.phase === 'open' },
  { t:'İlk müşteri geliyor. Kasaya geç, ne istediğini dinle ve donanımı yeten bir masa ver.', d:'Müşteriye bak, E ile masa ver', at:g => { const f = g.sim.front(); return f ? P(f.x, 2.05, f.z) : P(3.6, 1.6, -2); }, ok:g => g.sim.S.custs.some(c => c.state === 'toSeat' || c.state === 'play') || g.sim.S.stats.served > 0 },
  { t:'Oturanlar birazdan bir şeyler ister. Başının üstünde yazar. Çay ocağından ya da dolaptan hazırla, eline al, götür.', d:'Siparişi hazırla ve müşteriye ver', at:g => { const c = g.sim.S.custs.find(c => c.order); if (!c) return null; const h = g.sim.S.hands.includes(c.order.item); return h ? P(c.x, 1.7, c.z) : { mutfak:null, tea:P(5.4, 1.75, -.95), fridge:P(5.4, 1.7, -3.28), shelf:P(5.6, 2.1, -2.35), grill:P(5.5, 1.5, -1.75) }[ITEMS[c.order.item].src]; }, ok:g => g.sim.S.stats.orders > 0 },
  { t:'Oyunu biten kasaya gelir. Nakit verirse para üstünü doğru hesapla, yanlışını unutmazlar.', d:'Bir müşterinin hesabını al', at:g => { const f = g.sim.front(); return f?.kind === 'out' ? P(f.x, 2.05, f.z) : null; }, ok:g => g.sim.S.stats.served > 0 },
  { t:'Son bir numara: yerdeki çöpü G ile kavra, kovaya nişan al, yine G ile fırlat. Uzaktan sokarsan bonusu büyük. Topum da köşede, onunla dene.', d:'G ile topu ya da çöpü kavra ve fırlat', at:g => { const o = g.salon?.it.get('top'); return o ? P(o.b.position.x, o.b.position.y + .4, o.b.position.z) : null; }, ok:(g, m) => m.toss },
  { t:'Bu dükkân sırf bilgisayarla kalmaz. Konsol köşesi, yarış simülatörü… hepsini kendi elinle kuracaksın. Dekor market sekmesine bir bak. İşleri önce kendin yap ki işçin gelince iyisini seçesin.', d:'Panel, Dekor market', el:'#b-tab, #card [data-v="market"]', ok:g => g.ui.open === 'tab' && g.ui.tab === 'market' || g.sokak.vk === 'dekor' },
  { t:'Bundan sonrası sende evlat. Seviye atladıkça ağaçtan atölyeyi, mutfağı, konsolları aç. Rakip boş durmayacak. Kirayı akşama hazır et. Cebine harçlık koydum, hadi rastgele!', d:'', end:true, ok:(g, m) => m.t > 9 },
];
// atölye dersi: ağaçta atölye açılınca başlar (S.tutor 100 ve sonrası)
const DERS = [
  { t:'Atölyenin anahtarı artık sende. Paneli kapat, sağ duvardaki mavi kapıya yürü, ilk dersi vereyim.', d:'Atölyeye gir', at:() => P(5.7, 1.5, -6.45), ok:g => g.inWs },
  { t:'Burası senin krallığın. Raftaki kasalar müşterilerin. Benim emektarı tezgâha koy.', d:'Rafa bak, E ile kasayı seç', at:() => P(-2.75, 1.45, -3.6, true), ok:g => g.mode === 'bench' },
  { t:'Usta önce dinler, sonra söker. Güç ver, sesine kulak kabart, ekrana bak.', d:'Güç ver düğmesine bas (6)', el:'#b-pow', ok:g => !!g.atolye.j?.res },
  { t:'Üç kısa bip! Bu bellek demek. İçeri girmek için kapağın iki vidasını sök.', d:'Tornavidayı seç (2), soldaki iki vidaya tıkla', el:'#b-tools [data-t="tor"]', at:() => P(-.33, 1.44, -4.45, true), ok:g => g.atolye.j?.pc.pscr === 0 },
  { t:'Vidalar mıknatıslı kaba düştü, gördün mü? Şimdi elinle kapağı al.', d:'El aletini seç (1), kapağa tıkla', el:'#b-tools [data-t="el"]', at:() => P(-.12, 1.3, -4.42, true), ok:g => g.atolye.j && !g.atolye.j.pc.panel },
  { t:'İşlemcinin sağındaki iki ince çubuk bellek. İkisi de ölmüş, sök onları.', d:'Belleklere tek tek tıkla', at:() => bench('ram2'), ok:g => { const p = g.atolye.j?.pc.parts; return p && !p.ram1 && !p.ram2; } },
  { t:'Boş yuvalar altın rengi yanıyor. Birine tıkla, raftan sıfır belleği seç. İkisini de doldur.', d:'Boş yuvaya tıkla, listeden “Sıfır” belleği tak', at:() => bench('ram1'), el:'#b-side .pt:not(.no)', ok:g => { const p = g.atolye.j?.pc.parts; return p && p.ram1 && p.ram2 && !p.ram1.bad && !p.ram2.bad; } },
  { t:'Tamamdır. Kapatmadan önce mutlaka dene. Tekrar güç ver.', d:'Güç ver', el:'#b-pow', ok:g => g.atolye.j?.ok },
  { t:'İşte bu ses! Kapağı yerine koy, iki vidasını sık. Eksik vida ustaya yakışmaz.', d:'El ile kapağa tıkla, sonra tornavidayla vidala', at:() => P(-.12, 1.3, -4.42, true), ok:g => g.atolye.j?.pc.panel && g.atolye.j.pc.pscr === 2 },
  { t:'Teslim et de paramı… yani paranı al.', d:'Teslim et', el:'#b-del', ok:g => g.sim.S.stats.jobs > 0 },
  { t:'Şu masadaki bilgisayarı görüyor musun? Parça siparişi, borsa, ikinci el, reklam, hepsi onda. Bir göz at.', d:'Ofis bilgisayarında ParçaPazar’ı aç', at:() => P(2.8, 1.5, -1.9, true), el:'#os [data-k="parca"]', ok:(g, m) => m.app === 'parca' },
  { t:'Parça lazım oldukça ParçaPazar’dan alırsın. Atölyede iş seçerken süreye bak, geç kalana kızarlar. Eline sağlık evlat.', d:'', end:true, ok:(g, m) => m.t > 7 },
];
export class Ogretici {
  constructor(g) { this.g = g; this.m = { look:0, dist:0, t:0 }; const a = this.ar = new T.Group(), M = new T.MeshBasicMaterial({ color:0xffc34d, toneMapped:false }), c = new T.Mesh(new T.ConeGeometry(.055, .13, 4), M), b = new T.Mesh(new T.BoxGeometry(.03, .09, .03), M); c.rotation.x = Math.PI; b.position.y = .1; a.add(c, b); a.visible = false; g.w.scene.add(a); }
  get S() { return this.g.sim.S; }
  event(e) { if (e.k === 'app') this.m.app = e.a; if (e.k === 'toss') this.m.toss = true; }
  ders() { if (this.S.tutor >= 0 && this.S.tutor < 100) this.S.ws.dersB = 1; else this.S.tutor = 100; }
  skip() { this.S.tutor = -1; if (this.S.ws.dersB) { delete this.S.ws.dersB; if (this.S.stats.jobs < 1) this.S.tutor = 100; } $('tut').hidden = true; this.ar.visible = false; document.querySelectorAll('.pulse').forEach(e => e.classList.remove('pulse')); if (this.S.ws.jobs[0]?.tutor) this.g.ui.toast('Öğreticiyi Ayarlar’dan yeniden açabilirsin.'); }
  update(dt, t) {
    const S = this.S, i = S.tutor, el = $('tut'); if (i === undefined || i < 0 || this.g.mode === 'title') { if (!el.hidden) el.hidden = true; this.ar.visible = false; return; } const q = i >= 100 ? DERS[i - 100] : STEPS[i], p = this.g.pl, m = this.m; if (!q) return this.skip();
    if (m.px !== undefined) { m.look += Math.min(.2, Math.abs(p.yaw - m.py)); const d = Math.hypot(p.x - m.px, p.z - m.pz); if (d < .5) m.dist += d; } m.px = p.x; m.pz = p.z; m.py = p.yaw; m.t += dt;
    if (S.phase === 'cards' || S.phase === 'summary') { el.hidden = true; this.ar.visible = false; return; }
    if (this.i !== i) { this.i = i; m.t = 0; el.innerHTML = `<div class="fc"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="31" fill="#f7cf6b"/><path d="M12 62c0-16 8-22 20-22s20 6 20 22z" fill="#2f5e8c"/><path d="M22 40h20l-3 9H25z" fill="#e7b48d"/><ellipse cx="32" cy="28" rx="13" ry="16" fill="#f0c39c"/><path d="M17 24c-2-16 32-17 30 0-3-6-27-6-30 0z" fill="#d9dde0"/><path d="M22 34c4-5 16-5 20 0-4 5-16 5-20 0z" fill="#d9dde0"/><path class="mth" d="M28 37h8" stroke="#8d3d2a" stroke-width="2" stroke-linecap="round"/><circle cx="26" cy="26" r="4.500" fill="none" stroke="#333" stroke-width="1.500"/><circle cx="38" cy="26" r="4.500" fill="none" stroke="#333" stroke-width="1.500"/><circle cx="26" cy="26" r="1.500"/><circle cx="38" cy="26" r="1.500"/></svg></div><div><b>Hasan Usta</b><p id="tut-t"></p>${q.d ? `<div class="do">${q.d}</div>` : ''}<div class="pg2">${(i >= 100 ? DERS : STEPS).map((_, k) => `<i class="${k < i % 100 ? 'f' : k === i % 100 ? 'c' : ''}"></i>`).join('')}<button id="tut-s">Öğreticiyi atla</button></div></div>`; el.hidden = false; el.classList.remove('in'); el.offsetWidth; el.classList.add('in'); $('tut-s').onclick = () => this.skip(); this.ch = 0; A.sfx('ok'); }
    el.hidden = false; if (this.ch < q.t.length) { this.ch += dt * 55; $('tut-t').textContent = q.t.slice(0, Math.ceil(this.ch)); el.classList.toggle('talk', this.ch < q.t.length); }
    let a = q.at?.(this.g) || null; if (a && !!a.ws !== !!this.g.inWs) a = a.ws ? P(5.7, 1.5, -6.45) : P(0, 1.6, -.2); const v = this.ar; v.visible = !!a && !this.g.ui.open; if (a) { const s = this.g.mode === 'bench' ? .35 : 1.5; v.scale.setScalar(s); v.position.set(a.x, a.y + .1 * s + Math.abs(Math.sin(t * 4)) * .1 * s, a.z); v.rotation.y = t * 2.4; if (!this.g.ui.open) this.g.ui.edge(a, v.visible); } else this.g.ui.edge(null);
    const sel = q.el ? [...document.querySelectorAll(q.el)].at(-1) : null; if (sel !== this.pl2) { this.pl2?.classList.remove('pulse'); this.pl2 = sel; sel?.classList.add('pulse'); }
    if (q.ok(this.g, m)) { A.sfx('goal'); if (q.end) { const d = S.tutor >= 100; S.money += d ? 200 : 500; this.g.sim.addXp(40); this.g.ui.toast(d ? 'Atölye dersi tamam: 200 ₺ ve 40 tecrübe' : 'Öğretici tamam: 500 ₺ ve 40 tecrübe', 'good'); this.skip(); } else { S.tutor++; } this.g.ui.edge(null); }
  }
}
