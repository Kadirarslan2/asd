// Arayüz: duraklatma menüsü, sınıf mağazası, sınıf tarifesi, kademeli yetenek kartı.
import * as D from './data.js';
import { UI } from './ui.js';
import './ui4.js';
import { AGAC } from './data5.js';
import { SINIF, sinif, TARIFE } from './data8.js';
import { bolum } from './data4.js';
import { logo } from './simge.js';
import { paraResim, boz } from './para.js';
import * as A from './audio.js';
const $ = i => document.getElementById(i), U = UI.prototype, tl = n => Math.round(n).toLocaleString('tr-TR') + ' ₺', esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), wrap = (k, f) => { const o = U[k]; U[k] = function (...a) { return f.call(this, o.bind(this), ...a); }; };
const saat = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}.${String(Math.floor(m % 60)).padStart(2, '0')}`;
const YARGI = r => r < .8 ? ['Kapış kapış', 'iyi'] : r < 1.12 ? ['Makul', 'iyi'] : r < 1.4 ? ['Bazılarına pahalı', 'orta'] : ['Çoğu vazgeçer', 'kotu'];
const MENU = [['dev', 'Devam et', 'Salona dön'], ['kay', 'Kaydet', 'Son kayıt noktasını yenile'], ['ayr', 'Ayarlar', 'Görüntü, ses, bakış hızı, tema'], ['pan', 'İşletme paneli', 'Fiyat, stok, kadro, gelişim ağacı'], ['nas', 'Nasıl oynanır', 'Tuşlar ve ipuçları'], ['ogr', 'Öğretici', 'Hasan Usta baştan anlatsın'], ['ana', 'Ana menü', 'Kaydedip giriş ekranına dön']];

Object.assign(U, {
  // ---------- duraklatma menüsü ----------
  dur() {
    const g = this.g, S = this.S, s = this.s; if (this.open || g.mode === 'title' || g.cctv) return; let e = $('dur'); if (!e) { e = document.createElement('section'); e.id = 'dur'; document.body.append(e); }
    const B = bolum(S.kar || 0), dolu = s.seats.filter(p => p.cust).length, xp = S.xp / s.xpNeed() * 100, d = S.today || {}, der = g.tutor.adim?.(), L = MENU.filter(m => !der || !['pan', 'ogr'].includes(m[0])), W = D.WEATHER[S.weather], tz = Math.round(s.temiz()); this.open = 'dur'; this.dismiss = true; g.keys = {}; g.mouseE = false; if (document.pointerLockElement) document.exitPointerLock();
    e.innerHTML = `<canvas id="m-koz"></canvas><i class="bnt u"></i><i class="bnt a"></i><div class="dsol"><header>${logo(46)}<div><small>${esc(S.name)}</small><h1><b>MOLA</b></h1></div></header><nav>${L.map(([k, a, t], i) => `<button data-v="${k}" style="--n:${i}"><b>${a}</b><span>${t}</span></button>`).join('')}</nav></div>
      <aside class="dkart"><div class="dgun"><div><small>${esc(S.hood?.ad || '')}</small><b>${S.tday}. gün</b></div><time>${saat(S.min)}</time><span>${W.ad}, ${W.t}°</span></div>
      <div class="dkasa"><div class="dprl">${boz(Math.min(S.money, 1890)).slice(0, 5).map((v, i) => `<img src="${paraResim(v)}" alt="" style="--i:${i}">`).join('')}</div><p><small>Kasada</small><b>${tl(S.money)}</b></p></div>
      <div class="dsv"><i>${S.lvl}</i><div><p><b>${S.lvl}. seviye</b>${S.sp ? `<em>${S.sp} puan harcanmadı</em>` : ''}</p><u><s style="width:${xp}%"></s></u></div></div>
      <div class="dis"><p><small>Bugünkü kazanç</small><b>${tl(d.earn || 0)}</b></p><p><small>Uğurlanan</small><b>${d.served || 0}</b></p><p><small>Dolu masa</small><b>${dolu} / ${s.seats.length}</b></p><p><small>Temizlik</small><b>%${tz}</b></p><p><small>İtibar</small><b>★ ${(S.rep / 20).toFixed(1).replace('.', ',')}</b></p><p><small>Kadro</small><b>${S.staff.length}</b></p></div>
      ${B ? `<footer><small>Kariyer</small>${esc(B.ad || '')}</footer>` : ''}</aside><p class="dalt"><span><kbd>↑</kbd><kbd>↓</kbd> Seç</span><span><kbd>Enter</kbd> Onayla</span><span><kbd>Esc</kbd> Devam et</span><i>NEON VARDİYA</i></p>`;
    e.hidden = false; e.classList.remove('kap'); document.body.classList.add('durdu'); A.sfx('cekmece'); const b = [...e.querySelectorAll('nav button')]; let n = 0; const sec = i => { n = (i + b.length) % b.length; b.forEach((x, j) => x.classList.toggle('sec', j === n)); }; sec(0); b.forEach((x, i) => { x.onpointerenter = () => { if (n !== i) A.sfx('hov'); sec(i); }; x.onclick = () => this.durSec(x.dataset.v, x); });
    this.onkey = k => { if (k.code === 'ArrowDown' || k.code === 'KeyS') { sec(n + 1); A.sfx('hov'); } else if (k.code === 'ArrowUp' || k.code === 'KeyW') { sec(n - 1); A.sfx('hov'); } else if (k.code === 'Enter' || k.code === 'Space') { k.preventDefault(); b[n].click(); } };
    e.onpointermove = k => { e.style.setProperty('--mx', (k.clientX / innerWidth - .5).toFixed(3)); e.style.setProperty('--my', (k.clientY / innerHeight - .5).toFixed(3)); }; g.menu.P = []; let t0 = performance.now(); const kz = t => { if (this.open !== 'dur') return; g.menu.koz(Math.min(.05, (t - t0) / 1000)); t0 = t; requestAnimationFrame(kz); }; requestAnimationFrame(kz);
  },
  durSec(k, b) {
    const g = this.g; A.sfx('click'); if (k === 'dev') return this.close(); if (k === 'kay') { g.save(); b.classList.add('oldu'); b.querySelector('span').textContent = `Kaydedildi, ${new Date().toLocaleTimeString('tr-TR', { hour:'2-digit', minute:'2-digit' })}`; A.sfx('goal'); return; }
    if (k === 'ana') { if (!b.classList.contains('emin')) { b.classList.add('emin'); b.querySelector('span').textContent = 'Emin misin? Bir kez daha bas, oyun kaydedilir.'; return; } g.save(); $('fade').style.cssText = 'opacity:1;transition:opacity .4s;background:#05060a;z-index:60'; setTimeout(() => location.reload(), 420); return; }
    this.open = null; this.durKapat(); if (k === 'ogr') { this.S.tutor = 0; g.tutor.i = -1; this.close(); this.g.relock(); return; } this.geri = k !== 'pan'; if (k === 'ayr') g.menu.ui = this, g.menu.ayar(); if (k === 'nas') this.help(); if (k === 'pan') this.tablet();
  },
  durKapat() { const e = $('dur'); if (!e || e.hidden) return; document.body.classList.remove('durdu'); this.onkey = null; e.classList.add('kap'); clearTimeout(this.dt0); this.dt0 = setTimeout(() => { if (this.open !== 'dur') { e.hidden = true; e.innerHTML = ''; } }, 240); },
  // ---------- tarife ----------
  tarSatir(k) { const s = this.s, L = s.seats.filter(p => s.tarKey(p) === k), kd = k === 'ps' || k === 'rig' ? k : 'pc', t = L.length ? L.reduce((a, p) => a + p.tier, 0) / L.length : kd === 'pc' ? SINIF[+k].t : 3; return { n:L.length, saat:s.rateOf(kd, t), y:YARGI(s.tar(k) * s.mod('price') / s.fairMul()) }; },
  tarifeHtml() { const s = this.s; return `<h3>Saat tarifesi</h3><p class="dim sm">Her sınıfın ücreti ayrıdır: donanım ne kadar iyiyse saati o kadar değerli. Müşteri masasını seçerken fiyata da bakar.</p><div class="trf">${TARIFE.map(([k, ad]) => { const q = this.tarSatir(k), c = SINIF[+k]?.c || (k === 'ps' ? '#2456c8' : '#d2261b'); return `<div class="tr1 ${q.n ? '' : 'yok'}" style="--c:${c}"><b>${ad}</b><small>${q.n ? `${q.n} tane` : 'henüz yok'}</small><strong id="tv-${k}">${tl(q.saat)}</strong><input type="range" id="tr-${k}" min="50" max="220" step="5" value="${s.tar(k) * 100}" ${q.n ? '' : 'disabled'} aria-label="${ad} saat ücreti"><em id="ty-${k}" class="${q.y[1]}">${q.y[0]}</em></div>`; }).join('')}</div>`; },
  // ---------- sınıf mağazası ----------
  sinifHtml() {
    const s = this.s, S = this.S; return `<div class="head"><h3 style="flex:1">Bilgisayarlar</h3><button class="a" data-a="don" data-v="kasa">Parça parça sipariş ver</button></div><p class="dim sm">Buradan alırsan nakliyeci kurulu getirir. Donanım Mağazası’ndan parça parça alırsan %10 ucuza gelir, kendin kurarsın. Pazarda daha da ucuzunu bulursun.</p><div class="snf">${SINIF.map((x, i) => { const c = s.pcFiyat(i), kl = s.sinifNeden(i), r = s.rateOf('pc', x.t), n = s.pcs.filter(p => sinif(p.tier) === i).length, yt = S.money < c, g = Math.max(1, Math.round(c / (r * 6.5))); return `<div class="sf ${kl ? 'kapk' : ''}" style="--c:${x.c}"><div class="sfr"><img data-dk="pc:${i}:0" alt=""><u>${x.ad}</u>${n ? `<em>Sende ${n}</em>` : ''}</div><h3>${x.uz}</h3><p>${x.d}</p><div class="kv"><span>Saat ücreti</span><b class="gold">${tl(r)}</b><span>Güç</span><b class="gc4">${[0, 1, 2, 3].map(q => `<i class="${q <= i ? 'f' : ''}"></i>`).join('')}</b><span>Kendini çıkarır</span><b>${g} günde</b></div><div class="row"><b class="${yt && !kl ? 'hot' : ''}">${tl(c)}</b>${kl ? `<button class="a" data-a="pcag" data-v="${x.nd}">Ağaçta aç</button>` : `<button class="a ${yt ? '' : 'go'}" data-a="pcal" data-v="${i}" ${yt ? 'disabled' : ''}>${yt ? 'Para yetmiyor' : 'Yerleştir'}</button>`}</div></div>`; }).join('')}</div>`;
  },
  kasaKilit(p) { const s = this.s, e = s.sinifNeden(sinif(p.tier + 1)); return e || (p.tier >= s.maxTier() ? 'seviye atlayınca açılır' : ''); },
  // ---------- yetenek kartı: şimdi ve sonraki kademe ----------
  kademe(k, d) {
    const n = AGAC[k], guc = l => l < 1 ? [] : [...(n.f ? [].concat(n.f(l)) : []), ...(n.m ? this.gucTxt(Object.fromEntries(Object.entries(n.m).map(([q, v]) => [q, ['mood', 'tier', 'late', 'servisK'].includes(q) ? v * l : 1 + (v - 1) * l]))) : [])]; if (!guc(1).length && d.mx < 2) return ''; const a = guc(d.l), b = d.bitti ? [] : guc(d.l + 1), y = (t, L, c) => L.length ? `<div class="kdm ${c}"><small>${t}</small>${L.map(x => `<b>${x}</b>`).join('')}</div>` : '';
    return `${d.mx > 1 && d.mx < 99 ? `<div class="kdc">${Array.from({ length:d.mx }, (_, i) => `<i class="${i < d.l ? 'f' : i === d.l ? 'sn' : ''}"></i>`).join('')}<span>${d.l} / ${d.mx} kademe</span></div>` : d.mx >= 99 ? `<p><b>${d.l}. kademe</b>, sonu yok</p>` : ''}${y('Şu an', a, 'sm1')}${y(d.l ? 'Sonraki kademe' : d.mx > 1 ? 'İlk kademe' : 'Kazandırır', b, 'sm2')}`;
  },
});
wrap('close', function (o, q) {
  const dr = this.open === 'dur', gr = this.geri && this.open && !dr; if (dr) this.durKapat(); if (gr) { this.geri = false; o(true); if (!this.open) this.dur(); return; } o(q);
});
wrap('show', function (o, ...a) { this.kz = performance.now(); if (this.open === 'dur') this.durKapat(); return o(...a); });
wrap('lock', function (o, on) { // Esc fareyi bırakınca oyun durur
  const g = this.g; if (on || g.touch || g.noLock || g.cctv || this.open || !$('os').hidden || performance.now() - (this.kz || 0) < 300) return; if (g.mode === 'build') { g.endBuild(); g.relock(); return; } if (g.mode === 'play' && !g.busy) this.dur();
});
wrap('slide', function (o, i) { if (!i.id.startsWith('tr-')) return o(i); const k = i.id.slice(3); this.s.tarifeKur(k, i.value / 100); const q = this.tarSatir(k), e = $('ty-' + k); $('tv-' + k).textContent = tl(q.saat); e.textContent = q.y[0]; e.className = q.y[1]; });
wrap('act', function (o, a, v) { if (a === 'pcal') { this.g.startBuild('pc', null, { v:+v }); return; } if (a === 'pcag') { this.agac(v); return; } return o(a, v); });
wrap('start', function (o) { o(); $('b-pause').onclick = () => { if (this.open === 'dur') this.close(); else this.dur(); }; });
