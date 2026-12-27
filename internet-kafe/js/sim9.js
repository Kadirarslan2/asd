// Parça parça masalar, kargo, ikinci el pazarı, internet paketi, faturalar ve ayakta atari.
import * as D from './data.js';
import { Sim } from './sim.js';
import { SINIF, sinif } from './data8.js';
import { PSL, SIRA9, MODEL, mdl, modelBul, YORUM, OVGU, pazarMi, TEZGAH, KARGO, NETP, NETSOZ, NETIYI, AY, SURE, FAT, ATARI, gun } from './data9.js';
import './kacak.js';
const P = Sim.prototype, wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { return f.call(this, o.bind(this), ...a); }; }, cl = (v, a, b) => Math.max(a, Math.min(b, v)), r10 = n => Math.round(n / 10) * 10, y1 = v => Math.round(v * 10) / 10;
const KURYE = { x:3.4, z:4.55 }, ders = S => S.tutor >= 0 && S.tutor < 100;

Object.assign(P, {
  // ---------- parça: { s: tür, m: model, t: kademe, kon: kondisyon, ik: ikinci el } ----------
  parYap(s, t, o = {}) { t = Math.max(1, Math.round(t)); return { s, m:o.m ?? modelBul(s, t, this.rnd()), t, kon:o.kon ?? 100, ...(o.ik ? { ik:1 } : {}) }; },
  parFiyat(q) { return Math.max(40, r10(this.tierValue(q.t) * PSL[q.s].pay * SINIF[sinif(q.t)].kat * this.hw())); },
  parDeger(q) { return r10(this.parFiyat(q) * (q.ik ? .52 : .85) * (.35 + .65 * q.kon / 100)); },
  setFiyat(t) { return SIRA9.reduce((a, s) => a + this.parFiyat({ s, t }), 0); },
  parEsit(p, t, kon) { p.par = {}; for (const s of SIRA9) { const q = this.parYap(s, t, { kon:kon ?? 100 }); delete q.s; p.par[s] = q; } p.on = true; p.kb = 0; this.parHesap(p); return p; },
  etki(q) { return q ? q.t * (q.kon < 60 ? .88 : 1) : 0; }, // yıpranmış parça sınıfının altında çalışır
  parHesap(p) { // masanın sınıfı parçalarının ağırlıklı ortalaması; eksik varsa kapalı
    let a = 0, w = 0; for (const s of SIRA9) { const q = p.par[s], g = PSL[s].ag; if (!q) { if (s === 'kul') { a += .5 * g; w += g; } continue; } a += this.etki(q) * g; w += g; } p.tier = Math.max(1, y1(w ? a / w : 1)); const e = this.parEksik(p); p.on = !e.length && !(p.kb > 0); const k = p.par, n = s => this.etki(k[s]) || .5; p.kf = y1(cl((n('kolt') * 2 + n('fare') + n('klav') + n('kul')) / 5 - (n('kasa') + n('mon')) / 2, -4, 4)); return p.tier;
  },
  parEksik(p) { return SIRA9.filter(s => PSL[s].sart && !p.par?.[s]); },
  zayif(p) { let b = null; for (const s of SIRA9) { const q = p.par[s]; if (q && (!b || this.etki(q) < this.etki({ ...p.par[b] }))) b = s; } return b; },
  kasaSinif(p, t) { p.par.kasa = { ...this.parYap('kasa', t), s:undefined }; delete p.par.kasa.s; this.parHesap(p); },
  // elindeki parçayı masaya tak, eskisi eline gelsin
  parTak(id) {
    const S = this.S, p = this.place(id), q = S.yuk?.m; if (!q || p?.k !== 'pc') return 'Elinde takılacak parça yok'; if (p.cust) return 'Masada müşteri var'; if (p.broken === 'shop') return 'Kasası atölyede'; this.kutuAc(); const e = this.parKoy(p, q); S.yuk = e ? { t:'parca', it:{}, m:e } : null; this.addXp(5); this.elle('montaj'); this.emit('yuk'); this.emit('sfx', { s:'tak' }); this.emit('takildi', { id:p.id, s:q.s }); if (e) this.note(`${PSL[q.s].ad} değişti. Eski ${PSL[q.s].ad.toLocaleLowerCase('tr')} elinde: bırak, sat ya da başka masaya tak.`); return null;
  },
  kutuAc() { const S = this.S, m = S.yuk?.m, o = this.oyn; if (!m || m.ik || m.a) return; m.a = 1; if (o) S.litter.push({ id:this.id(), x:cl(o.x + this.R(-.4, .4), -5.4, 5), z:Math.min(-.7, o.z + this.R(-.4, .4)), k:9, r:this.R(0, 6) }); this.emit('yuk'); this.emit('litter'); this.emit('sfx', { s:'koli' }); this.emit('acildi', { m }); return true; },
  parKoy(p, q) {
    const s = q.s, e = p.par[s]; if (e && s === 'kasa') e.kon = Math.round(p.cond); if (s === 'kasa') { p.cond = q.kon; if (p.broken && p.broken !== 'shop') p.broken = null; } const { s:_, a:_a, ...y } = q; p.par[s] = y; p.kb = Math.min(3, (p.kb || 0) + PSL[s].kb); this.parHesap(p); if (!e || q.t > e.t) this.track('up', PSL[s].ag > .15 ? 1 : 0); this.ortFiyat(); this.emit('layout'); return e ? { ...e, s, ik:1 } : null;
  },
  parSok(id, s) { const S = this.S, p = this.place(id), e = this.elBos(); if (e) return e; if (!p?.par?.[s] || p.cust) return 'Şu an sökülemez'; if (s === 'masa') return 'Masanın üstü dolu'; const q = p.par[s]; if (s === 'kasa') q.kon = Math.round(p.cond); delete p.par[s]; S.yuk = { t:'parca', it:{}, m:{ ...q, s, ik:1 } }; this.parHesap(p); this.emit('layout'); this.emit('yuk'); this.emit('sfx', { s:'tak' }); return null; },
  kabloTak(id) { const p = this.place(id); if (!p || !(p.kb > 0)) return; p.kb--; this.emit('sfx', { s:'click' }); this.emit('takildi', { id, s:'kablo' }); if (!p.kb) { this.parHesap(p); if (p.on) { p.dirt = Math.min(p.dirt, 10); this.addXp(12); this.emit('sfx', { s:'boot2' }); this.note(`${this.pcs.indexOf(p) + 1} numara açıldı: ${D.tierName(p.tier).toLocaleLowerCase('tr')} sınıf, saati ${Math.round(this.rate(p.tier))} ₺.`, 'good'); } this.emit('layout'); } },
  masaKur(x, z, r) { const S = this.S, q = S.yuk?.m; if (q?.s !== 'masa') return 'Elinde masa yok'; const e = this.canPlace('pc', x, z, r); if (e) return e; const p = this.mkPlace('pc', x, z, r), { s:_, a:_a, ...m } = q; this.kutuAc(); p.par = { masa:m }; p.cond = 100; p.dirt = 0; p.kb = 0; this.parHesap(p); S.places.push(p); S.yuk = null; this.track('buypc', 1); this.elle('montaj'); this.rebuild(); this.emit('layout'); this.emit('yuk'); this.emit('sfx', { s:'place' }); this.tut('buy'); return null; },
  // elindeki ya da yerdeki parçayı sat
  parcalar() { const S = this.S, L = S.yerde.filter(y => y.t === 'parca').map(y => ({ id:y.id, q:y.m })); if (S.yuk?.t === 'parca') L.unshift({ id:'el', q:S.yuk.m }); return L; },
  parSat(id, kat = 1) { const S = this.S, y = id === 'el' ? S.yuk : S.yerde.find(q => q.id === id); if (!y?.m) return 'Parça bulunamadı'; const n = r10(this.parDeger(y.m) * kat); if (id === 'el') { S.yuk = null; this.emit('yuk'); } else { S.yerde = S.yerde.filter(q => q !== y); this.emit('yuk'); } this.earn(n, 'Parça satışı', true); this.emit('sfx', { s:'cash' }); this.satN = n; return null; },

  // ---------- kargo ----------
  parSiparis(L) {
    const S = this.S; if (!L.length) return 'Sepet boş'; const t = L.reduce((a, q) => a + this.parFiyat(q), 0), k = this.kargoUcret(t); if (!this.pay(t + k, 'Donanım')) return 'Para yetmiyor'; this.kargola(L.map(q => this.parYap(q.s, q.t, { m:q.m }))); this.emit('sfx', { s:'cash' }); return null;
  },
  kargoUcret(t) { return t >= 1500 ? 0 : 60; },
  kargola(L, sn) { const S = this.S; S.kargo.push({ id:this.id(), L, sn:sn ?? this.R(14, 24), f:this.pick(KARGO), no:String(1e9 + Math.floor(this.rnd() * 8.9e9)).slice(0, 10), d:S.tday }); },
  kapiYer(i) { return [1.35 + (i % 4) * .72, 1.05 + Math.floor(i / 4) % 2 * .72, .3 + Math.floor(i / 8) * .5]; },
  kargoKoy(L) { const S = this.S; for (const m of L) { const n = S.yerde.filter(y => y.t === 'parca' && y.z > .3 && y.z < 2.4 && Math.abs(y.x) < 5).length, [x, z, y] = this.kapiYer(n); S.yerde.push({ id:this.id(), t:'parca', it:{}, m, x, z, y }); } this.emit('yuk'); this.emit('sfx', { s:'thud' }); },
  kuryeTick(dt) {
    const S = this.S, K = S.kr; if (!K) { const k = S.kargo[0]; if (!k || S.min > 1380) return; k.sn -= dt; if (k.sn <= 0) { S.kargo.shift(); S.kr = { st:'gel', vx:-62, v:12, L:k.L, f:k.f, x:0, z:0, h:0, mv:0, no:k.no }; } return; }
    K.mv = 0; const git = (x, z, v) => { const dx = x - K.x, dz = z - K.z, l = Math.hypot(dx, dz); K.h = Math.atan2(dx, dz); if (l < v * dt) { K.x = x; K.z = z; return true; } K.x += dx / l * v * dt; K.z += dz / l * v * dt; K.mv = v; return false; };
    if (K.st === 'gel') { const d = KURYE.x - K.vx; K.v = Math.min(12, Math.max(.6, d * .95)); K.vx += K.v * dt; if (d < .05) { K.vx = KURYE.x; K.v = 0; K.st = 'in'; K.t = 0; this.emit('sfx', { s:'korna' }); } return; }
    if (K.st === 'in') { K.t += dt; if (K.t > .9) { K.st = 'al'; K.x = KURYE.x - 2.7; K.z = 3.05; K.t = 0; K.el = 1; } return; }
    if (K.st === 'al') { const q = this.kapiYer(0); if (git(q[0] + .5, 2.05, 1.5)) { K.st = 'koy'; K.t = 0; } return; }
    if (K.st === 'koy') { K.t += dt; K.h = Math.PI; if (K.t > .55 && K.el) { K.el = 0; this.kargoKoy(K.L.splice(0, 3)); } if (K.t > .95) { K.st = 'don'; if (!K.L.length) { this.note(`${K.f}: “Kargonuz kapıda, kolay gelsin!”`, 'good'); this.emit('sfx', { s:'bell' }); } } return; }
    if (K.st === 'don') { if (git(KURYE.x - 2.7, 3.05, 1.7)) { if (K.L.length) { K.st = 'al'; K.el = 1; } else { K.st = 'git'; K.t = 0; } } return; }
    if (K.st === 'git') { K.t += dt; if (K.t > .6) { K.v = Math.min(13, K.v + dt * 4); K.vx += K.v * dt; } if (K.vx > 66) S.kr = null; }
  },
  kargoBitir() { const S = this.S; if (S.kr) { if (S.kr.L.length) this.kargoKoy(S.kr.L); S.kr = null; } if (S.kargo.length) { for (const k of S.kargo) this.kargoKoy(k.L); S.kargo = []; this.note('Gece gelen kargolar kapının önünde.'); } },

  // ---------- ikinci el pazarı ----------
  pazarMal(i) { const T = TEZGAH[i], mx = this.maxTier(), s = this.pick(T.s), nd = this.chance(.09), t = nd ? mx + 1 : cl(Math.round(mx + T.t - this.R(0, 2.2)), 1, mx), kon = nd ? Math.round(this.R(86, 99)) : Math.round(this.R(...T.kon)), q = this.parYap(s, t, { kon, ik:1 }); return { id:this.id(), i, q, f:Math.max(30, r10(this.parFiyat(q) * this.R(...T.f) * (.62 + .38 * kon / 100))), n:this.parFiyat(q), nd:nd ? 1 : 0, ...(this.chance(.14) ? { ac:1 } : {}) }; },
  pazarKur() { const S = this.S; if (!pazarMi(S.tday)) { S.pz = null; return; } S.pz = { d:S.tday, L:TEZGAH.flatMap((T, i) => Array.from({ length:5 }, (_, j) => ({ ...this.pazarMal(i), j }))), y:640 }; for (const m of S.pz.L) if (m.ac) m.f = r10(m.f * .72); },
  pazarTick() {
    const S = this.S, Z = S.pz; if (!Z || S.phase === 'cards') return; if (S.min > 1170) { if (!Z.k) { Z.k = 1; this.emit('pazar'); if (S.phase === 'open') this.note('Pazar toplandı. Bir sonraki kurulana kadar tezgâh yok.'); } return; }
    if (S.min > Z.y) { Z.y = S.min + this.R(55, 95); for (let n = 0; n < 5; n++) { const i = Math.floor(this.rnd() * Z.L.length), e = Z.L[i], m = { ...this.pazarMal(e.i), j:e.j }; if (m.ac) m.f = r10(m.f * .72); Z.L[i] = m; } this.emit('pazar'); }
  },
  pazarlik(id) { const m = this.S.pz?.L.find(m => m.id === id); if (!m || m.x || m.pz) return null; m.pz = 1; const o = .42 + .06 * this.perk('pazar') + (m.ac ? .2 : 0); if (this.chance(o)) { const y = this.R(.07, .2); m.f = r10(m.f * (1 - y)); this.addXp(4); return [1, this.pick([`Senin hatırın için ${m.f} ₺ olsun.`, `Al hadi, siftah senden: ${m.f} ₺.`, `Zararına veriyorum ama ${m.f} ₺ de anlaşalım.`])]; } if (this.chance(.3)) { m.f = r10(m.f * 1.06); return [0, `Ayıp ettin, şimdi ${m.f} ₺ oldu.`]; } return [0, this.pick(['Son fiyat bu abicim.', 'Kurtarmaz, sıfırı kaça biliyor musun?', 'Az önce daha fazlasını verdiler.'])]; },
  pazarAl(id, yol) { const S = this.S, m = S.pz?.L.find(m => m.id === id); if (!m || m.x) return 'Az önce satıldı'; if (!yol) { const e = this.elBos(); if (e) return e; } const c = m.f + (yol ? 60 : 0); if (!this.pay(c, 'Pazar')) return 'Para yetmiyor'; m.x = 1; S.stats.pazar = (S.stats.pazar || 0) + 1; this.addXp(8); if (yol) this.kargola([m.q], 22); else { S.yuk = { t:'parca', it:{}, m:m.q }; this.emit('yuk'); } this.emit('pazar'); this.emit('sfx', { s:'cash' }); return null; },

  // ---------- internet ----------
  netIht(hep) { let a = 0; for (const p of this.S.places) { const k = p.k === 'pc' ? 2.6 + p.tier * 1.7 : p.k === 'ps' && p.on ? 5 + p.tier : p.k === 'rig' && p.on ? 7 + p.tier : 0; if (k && (hep || this.cust(p.cust)?.state === 'play')) a += k; } if (this.S.ind) a += 6; return y1(a); },
  netPk() { return NETP[this.S.nt.p]; },
  netOran() { const i = this.netIht(); return this.S.net ? i ? this.netPk().mb / i : 9 : 0; },
  netSec(i) { const S = this.S, n = NETP[i]; if (!n || i === S.nt.p) return; if (S.lvl < n.lvl) return `${n.lvl}. seviyede açılır`; const c = i > S.nt.p ? r10(n.ay * .3) : 0; if (c && !this.pay(c, 'İnternet kurulumu')) return 'Kurulum ücreti için para yetmiyor'; S.ft.net += this.netPk().ay * S.ft.ng / AY; S.ft.ng = 0; S.nt.p = i; this.note(`${n.f} ${n.ad} bağlandı: ${n.mb} Mb/sn.`, 'good'); this.emit('sfx', { s:'boot2' }); return null; },
  netEtki(c, dt) { // hız yetmiyorsa söylenir, erken kalkar; akıyorsa uzatır
    const S = this.S, o = this._no ?? 9; if (c.state !== 'play' || !S.net || ders(S)) return; if (o < .97) { const e = 1 - o; c.mood = Math.max(0, c.mood - e * .32 * dt); if (this.chance(dt * e * .055)) { c.nk = (c.nk || 0) + 1; c.left *= .62; c.mood -= 5; this.emit('float', { id:c.id, txt:this.pick(NETSOZ) }); S.gid ||= {}; S.gid.net = (S.gid.net || 0) + 1; if (c.nk > 1) { c.left = 0; c.mood = Math.min(c.mood, 40); } if (S.gid.net % 4 === 1) this.note(`İnternet yetmiyor: ${this.netIht()} Mb gerekiyor, hattın ${this.netPk().mb} Mb. Müşteriler erken kalkıyor.`, 'bad'); } }
    else if (!c.uz && c.left < 4 && c.mood > 72 && S.phase === 'open' && S.min < this.closeAt() - 70) { c.uz = 1; if (this.chance(o > 1.35 ? .34 : .16)) { c.left += this.R(18, 42); c.mood += 3; this.emit('float', { id:c.id, txt:this.pick(NETIYI) }); S.stats.uzat = (S.stats.uzat || 0) + 1; } }
  },

  // ---------- faturalar ----------
  elDok() { const S = this.S, m = this.mod('power') * (1 - .08 * this.perk('enerji')), n = k => S.places.filter(p => p.k === k), a = [['Bilgisayarlar', this.pcs.filter(p => p.on !== false).reduce((a, p) => a + 12 + p.tier * 9, 0) * m, this.pcs.length], ['Konsol ve pist', this.seats.filter(p => p.k !== 'pc').reduce((a, p) => a + 10 + p.tier * 6, 0) * m, this.seats.length - this.pcs.length], ['Klima', this.up('ac') * 25, this.up('ac')], ['Atari makineleri', n('arcade').length * 9 * m, n('arcade').length], ['Otomat ve dolaplar', (n('vending').length * 14 + n('dolap').length * 12) * m, n('vending').length + n('dolap').length], ['Tabela ve ışıklar', 6 + this.up('sign') * 5 + S.size * 6, 1]]; return a.filter(x => x[1] > 0 && x[2] > 0).map(x => [x[0], Math.round(x[1]), x[2]]); },
  sayac() { // gün sonu: sayaçlar döner, dönem dolunca fatura kesilir
    const S = this.S, F = S.ft, e = this.powerCost(), w = Math.round(6 + S.today.served * .9 + this.S.size * 5); F.el += e; F.su += w; F.ng++; F.gun++; F.h.push([S.tday, e, w]); if (F.h.length > 14) F.h.shift(); S.today.fat = e + w + Math.round(this.netPk().ay / AY); if (F.gun >= AY) this.faturaKes();
  },
  faturaKes() { const S = this.S, F = S.ft, ek = (k, n, m) => n > 0 && F.L.push({ id:this.id(), k, n:Math.round(n), m, g:S.tday, son:S.tday + SURE }); ek('el', F.el, Math.round(F.el / 2.6)); ek('su', F.su, Math.max(1, Math.round(F.su / 14))); ek('net', F.net + this.netPk().ay * F.ng / AY, this.netPk().mb); Object.assign(F, { el:0, su:0, net:0, ng:0, gun:0 }); this.note(`Bu dönemin faturaları geldi: ${F.L.length} fatura. Bilgisayarda Faturalar’dan öde.`, 'bad'); this.emit('fatura'); if (F.oto) for (const f of [...F.L]) this.faturaOde(f.id); },
  faturaOde(id) { const S = this.S, F = S.ft, f = F.L.find(x => x.id === id); if (!f) return; if (!this.pay(f.n, `${FAT[f.k].ad} faturası`)) return 'Para yetmiyor'; F.L = F.L.filter(x => x !== f); F.od = (F.od || 0) + 1; if (F.kes[f.k] && !F.L.some(x => x.k === f.k && x.gec > 1)) { delete F.kes[f.k]; if (f.k === 'el') { S.power = true; this.emit('light'); } if (f.k === 'net') S.net = true; this.note(`${FAT[f.k].ad} yeniden açıldı.`, 'good'); } this.addXp(5); this.emit('sfx', { s:'cash' }); return null; },
  faturaBorc() { return this.S.ft.L.reduce((a, f) => a + f.n, 0); },
  faturaSabah() {
    const S = this.S, F = S.ft; for (const f of F.L) { if (S.tday > f.son && !f.gec) { f.gec = 1; f.n = Math.round(f.n * 1.1); this.note(`${FAT[f.k].ad} faturası gecikti: %10 zam bindi. Yarın kesilir.`, 'bad'); } else if (S.tday > f.son + 1 && f.gec < 2) { f.gec = 2; F.kes[f.k] = 1; this.note(`${FAT[f.k].ad} ödenmediği için kesildi.`, 'bad'); } }
    if (F.oto) for (const f of [...F.L]) this.faturaOde(f.id); if (F.kes.el) S.power = false; if (F.kes.net) S.net = false;
  },

  // ---------- ayakta atari ----------
  atariBos() { return this.S.places.filter(p => p.k === 'arcade' && !p.cust); },
  atariGit(c, geri) { const L = this.atariBos(); if (!L.length || !this.S.power) return false; const p = this.pick(L), s = this.seat(p); p.cust = c.id; c.at = 1; c.ap = p.id; c.ag = geri ? 1 : 0; c.as = 0; c.aj = 0; c.an = this.R(15, 34); c.state = 'atari'; c.bk = null; c.exact = true; this.go(c, s.x, s.z); return true; },
  atariTick(c, dt) {
    const S = this.S, p = this.place(c.ap); if (!p) { c.exact = false; c.ag ? this.girer(c) : this.kalk(c); return; } if (!this.walk(c, dt, c.sp)) return; const s = this.seat(p); c.x = s.x; c.z = s.z; c.h = s.r + Math.PI; c.oy = 1; c.as += dt; if (S.power && c.as > c.aj * 9) { c.aj++; this.earn(ATARI[(p.v || 0) % ATARI.length][4] * 1.5, 'Atari'); p.jt = (p.jt || 0) + 1; this.emit('sfx', { s:'coin' }); }
    if (c.as > c.an || !S.power || S.phase === 'closing') { p.cust = null; c.oy = 0; c.exact = false; c.mood = Math.min(100, c.mood + 6); c.wait = 0; if (c.ag && S.phase === 'open') this.girer(c); else if (c.ag) this.exit(c, null); else this.kalk(c); }
  },
});

// ---------- bağlantılar ----------
wrap('mkPlace', function (o, k, x, z, r) { const p = o(k, x, z, r); if (k === 'pc') this.parEsit(p, 1, 80); return p; });
wrap('setupBranch', function (o, ...a) { const r = o(...a); this.pcs.forEach((p, i) => { if (p.tier !== p.par?.kasa.t) this.parEsit(p, Math.max(1, Math.round(p.tier)), 82); if (p.tier <= 1) { const M = [[0, 0, 0, 0, 0, 0, 0], [1, 1, 1, 1, 1, 0, 1], [0, 1, 0, 1, 0, 0, 1]][i % 3]; SIRA9.forEach((s, j) => { p.par[s].m = M[j]; p.par[s].kon = 66 + (i * 7 + j * 5) % 24; }); if (i === 1) delete p.par.kul; this.parHesap(p); } }); return r; });
wrap('ensure', function (o) {
  o(); const S = this.S; for (const p of this.pcs) if (!p.par) this.parEsit(p, Math.max(1, Math.round(p.tier)), Math.round(cl(p.cond, 60, 100))); S.kargo ||= []; S.kr ??= null; S.pz ??= null; S.ft ||= { el:0, su:0, net:0, ng:0, gun:0, L:[], h:[], kes:{}, oto:0 };
  if (!S.nt) { const n = this.netIht(true) * 1.05; let i = NETP.findIndex(q => q.mb >= n); S.nt = { p:S.tday > 1 ? i < 0 ? NETP.length - 1 : i : 0 }; } for (const y of [S.yuk, ...S.yerde]) if (y?.t === 'parca' && !MODEL[y.m?.s]) y.m = this.parYap('fare', 1);
});
wrap('newGame', function (o, ...a) { o(...a); const S = this.S; S.kargo = []; S.kr = S.pz = null; S.nt = { p:0 }; S.ft = { el:0, su:0, net:0, ng:0, gun:0, L:[], h:[], kes:{}, oto:0 }; });
wrap('openBranch', function (o, k) { o(k); const S = this.S; S.kargo = []; S.kr = null; S.yerde = S.yerde.filter(y => y.t !== 'parca'); S.ft = { el:0, su:0, net:0, ng:0, gun:0, L:[], h:[], kes:{}, oto:S.ft.oto }; S.nt = { p:Math.max(0, NETP.findIndex(q => q.mb >= this.netIht(true) * 1.05)) }; });
wrap('upgradePC', function (o, id) { const p = this.place(id), e = o(id); if (!e) { this.parEsit(p, Math.floor(p.tier + .001)); this.emit('layout'); } return e; });
wrap('buyDecor', function (o, k, x, z, r, v, c) { const e = o(k, x, z, r, v, c); if (!e && k === 'pc') { const p = this.S.places.at(-1); this.parEsit(p, Math.round(p.tier)); p.cond = 100; } return e; });
wrap('sellValue', function (o, p) { return p.k === 'pc' && p.par ? r10(SIRA9.reduce((a, s) => a + (p.par[s] ? this.parDeger({ ...p.par[s], s, ik:1 }) : 0), 0)) : o(p); });
wrap('powerCost', function (o) { return Math.round(this.elDok().reduce((a, x) => a + x[1], 0)); });
wrap('legs', function (o) { const m = this.S.yuk?.m; return o() * (m ? cl(1.05 - PSL[m.s].kg / 75, .72, 1) : 1); });
wrap('yukN', function (o) { return this.S.yuk?.t === 'parca' ? 1 : o(); });
wrap('step', function (o, dt) { this._no = this.netOran(); o(dt); const S = this.S; if (!S || S.phase === 'cards' || S.phase === 'summary') return; this.kuryeTick(dt); this.pazarTick(); if (S.ind) { S.ind.p += dt * Math.max(4, this.netPk().mb * .25) * (S.net ? 1 : 0); if (S.ind.p >= S.ind.mb) { const k = S.ind.k; S.ind = null; S.os.kur.push(k); this.emit('indi', { k }); this.emit('sfx', { s:'goal' }); } } });
wrap('custTick', function (o, c, dt, ...a) { if (c.state === 'atari') { c.mv = 0; return this.atariTick(c, dt); } if (c.state === 'bak' && c.bek && !c.at && c.bt > 7 && this.chance(dt * .25) && this.atariGit(c, true)) return; o(c, dt, ...a); this.netEtki(c, dt); });
wrap('kalk', function (o, c) { if (!c.at && c.mood > 48 && this.S.phase === 'open' && this.chance(.42) && !ders(this.S) && this.atariGit(c)) return; return o(c); });
wrap('exit', function (o, c, s) { const p = c.ap && this.place(c.ap); if (p && p.cust === c.id) p.cust = null; c.ap = null; return o(c, s); });
wrap('checkin', function (o, c, p, by) { const r = o(c, p, by); if (r) { const q = this.cust(c), P0 = this.place(p); if (P0?.par) { q.mood += cl(P0.kf * 1.6, -6, 6); const z = this.zayif(P0), t = z && this.etki(P0.par[z]); if (z && t < Math.max(1.5, P0.tier - 1.4) && P0.tier > 1.2 && this.chance(.4)) { q.mood -= 3; this.emit('float', { id:c, txt:this.pick(YORUM[z]) }); (P0.yr ||= {})[z] = (P0.yr[z] || 0) + 1; } else { const i = SIRA9.filter(s => P0.par[s]?.t >= 5); if (i.length && this.chance(.16)) { q.mood += 3; this.emit('float', { id:c, txt:OVGU[this.pick(i)] }); } } } } return r; });
wrap('dawn', function (o, f) { o(f); const S = this.S; for (const p of S.places) if (p.k === 'arcade') p.cust = null; if (!S.kargo) return; this.kargoBitir(); this.pazarKur(); this.faturaSabah(); if (S.pz) this.emit('pazar'); });
wrap('clean', function (o, id) { const l = this.S.litter.find(x => x.id === id); o(id); if (l?.k === 9) this.earn(4, 'Geri dönüşüm', true); });
wrap('fixPower', function (o) { return this.S.ft?.kes.el ? this.note('Elektrik borçtan kesik. Bilgisayar çalışmadığı için faturayı Köşe Bank’tan öde.', 'bad') : o(); });
wrap('fixNet', function (o) { return this.S.ft?.kes.net ? this.note('İnternet borçtan kesik. Faturayı öde, hat açılsın.', 'bad') : o(); });
wrap('suKoy', function (o, i) { return this.S.ft?.kes.su ? 'Sular borçtan kesik. Faturayı öde.' : o(i); });
// montajcı kapıdaki kargoyu alır, işe yaradığı masaya takar
wrap('staffTick', function (o, s, dt) {
  if (s.role !== 'montajci') return o(s, dt); const S = this.S; if (!s.pq) { const y = S.yerde.find(y => y.t === 'parca' && y.m.s !== 'masa' && !y.al && this.parHedef(y.m)); if (!y) return o(s, dt); s.act = null; if (!this.git(s, dt, .5, -.9)) return; s.act = 'work'; if (this.ugras(s, dt, 1.2)) { S.yerde = S.yerde.filter(q => q !== y); s.pq = y.m; s.path = null; this.emit('yuk'); } return; }
  const p = this.parHedef(s.pq); if (!p) { S.yerde.push({ id:this.id(), t:'parca', it:{}, m:s.pq, x:-.9, z:-.9 }); s.pq = null; this.emit('yuk'); return; } const a = this.seat(p); s.act = null; if (!this.git(s, dt, a.x, a.z) && Math.hypot(s.x - a.x, s.z - a.z) > .9) return; s.act = 'work'; if (this.ugras(s, dt, 3)) { const e = this.parKoy(p, s.pq); s.pq = null; s.n = (s.n || 0) + 1; while (p.kb > 0) this.kabloTak(p.id); if (e) { this.earn(this.parDeger(e), 'Parça satışı', true); } this.emit('takildi', { id:p.id, s:'kasa' }); }
});
P.parHedef = function (q) { const L = this.pcs.filter(p => !p.cust && p.broken !== 'shop'), b = L.find(p => !p.par[q.s]); return b || L.filter(p => p.par[q.s].t < q.t).sort((a, b) => a.par[q.s].t - b.par[q.s].t)[0]; };
