// Menü ve talep, depo, mutfak, açlık ve susuzluk, gelişim ağacı kuralları.
import * as D from './data.js';
import { Sim, POS } from './sim.js';
import { DEPO, DUYAR, AGAC, PAKET, ONERI } from './data5.js';
import { KOL } from './data4.js';
import { HIZMET } from './data3.js';
import './sim4.js';
const P = Sim.prototype, wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { return f.call(this, o.bind(this), ...a); }; }, cl = (v, a, b) => Math.max(a, Math.min(b, v)), rot = (r, x, z) => { const a = r * Math.PI / 2; return [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)]; };
Object.assign(HIZMET, { market:[{ id:'su', ad:'Buz gibi su', d:'Susuzluğunu giderir', c:15, y:[0, 45] }, { id:'sand', ad:'Kaşarlı sandviç', d:'Ayaküstü doyurur', c:60, y:[40, -4] }] });
HIZMET.firin.unshift({ id:'tek', ad:'Bir simit, bir çay', d:'Karnın biraz doyar, için ısınır', c:35, y:[30, 18] }); HIZMET.kahve.push({ id:'kek', ad:'Dilim pasta ve su', d:'Tatlı bir mola', c:95, y:[34, 26] });
const YEDI = { porsiyon:[75, 24], esp:[0, 12], bilet:[22, 14], vita:[4, 10] };

Object.assign(P, {
  // ---------- gelişim ağacı ----------
  acik(k) { return !k || k === 'kok' || !!this.S.ag?.[k]; },
  dugum(k) { const n = AGAC[k], S = this.S, l = n.p ? this.perk(n.p) : 0, mx = n.p ? D.PERKS[n.p].max : 1, bag = !n.on.length || n.on.some(q => this.dolu(q)); return { l, mx, bag, var:n.p ? l > 0 : this.acik(k), bitti:n.p ? l >= mx : this.acik(k), lvl:S.lvl >= n.lvl, sp:S.sp >= n.sp, para:S.money >= n.para }; },
  dolu(k) { const n = AGAC[k]; return n.p ? this.perk(n.p) > 0 : this.acik(k); },
  neden(k) { const d = this.dugum(k), n = AGAC[k]; if (d.bitti) return n.p ? 'Son kademede' : 'Açık'; if (!d.lvl) return `${n.lvl}. seviye gerekiyor`; if (!d.bag) return `Önce ${n.on.map(q => AGAC[q].ad).join(' ya da ')}`; if (!d.sp) return `${n.sp} puan gerekiyor`; if (!d.para) return 'Para yetmiyor'; return null; },
  acDugum(k) {
    const n = AGAC[k], e = this.neden(k), S = this.S; if (e) return e; if (n.p) { this.perkUp(n.p); return null; } if (n.para && !this.pay(n.para, 'Yatırım')) return 'Para yetmiyor'; S.sp -= n.sp; S.ag[k] = 1; this.emit('sfx', { s:'goal' }); this.emit('agac', { k });
    if (k === 'atolye') { if (!S.ws.ders) { S.ws.ders = 1; if (!S.ws.jobs.some(j => j.tutor)) this.addJob(this.tutorJob()); this.emit('ders'); } S.ws.next = S.min + 60; } if (k === 'ekip') this.fillCands(); this.emit('menu'); return null;
  },
  oneri() { return ONERI.find(k => !this.acik(k) && AGAC[k].on.some(q => this.dolu(q)) && this.S.lvl >= AGAC[k].lvl) || null; },
  kilit(x) { return !this.acik(x.nd) ? `Ağaçta: ${AGAC[x.nd].ad}` : this.S.lvl < (x.lvl || 1) ? `${x.lvl}. seviye` : null; },
  // ---------- menü ve talep ----------
  urunAcik(k) { const i = D.ITEMS[k]; return i.nd === 'kok' || this.kd(i.nd) >= (i.nk || 1); },
  menude() { const S = this.S, m = S.places.some(p => p.k === 'mutfak'); return Object.keys(D.ITEMS).filter(k => this.urunAcik(k) && !S.kapali?.[k] && D.ITEMS[k].src !== 'ham' && (D.ITEMS[k].src !== 'mutfak' || m)); },
  fiyat(k) { return Math.max(1, Math.round(D.ITEMS[k].price * this.foodMul(k))); },
  talep(r, tip) { r *= DUYAR[tip] || 1; return r <= 1 ? 1 + (1 - r) * 1.6 : Math.exp(-2.1 * (r - 1) - 1.4 * (r - 1) ** 2); },
  ilgi(k) { const S = this.S, i = D.ITEMS[k], W = D.WEATHER[S.weather], sic = W.t >= 26 ? 1 : W.t <= 12 ? -1 : 0, m = S.min; let w = i.ilgi; if (i.tip === 'soguk') w *= 1 + sic * .45; if (i.tip === 'sicak') w *= 1 - sic * .5; if (i.tip === 'ye' && i.tok > 30) w *= m > 720 && m < 870 || m > 1080 && m < 1230 ? 1.7 : .8; if (k === 'enerji' && m > 1200) w *= 1.8; return w; },
  siparis(c) { // müşteri menüye bakar: fiyat ucuzsa sık, pahalıysa nadir ister
    const S = this.S, L = this.menude().filter(k => !c.menu || D.ITEMS[k].tip === c.menu); if (!L.length) return null; let a = 0, b = 0; const w = {}; for (const k of L) { const g = this.ilgi(k); w[k] = g * this.talep(S.food[k] || 1, c.type); a += g; b += w[k]; } const t = b / a; c.menu = null; c.nextOrd /= cl(t, .6, 1.5) * (1 + Math.min(12, L.length) * .025) * 1;
    if (this.rnd() > cl(t * 1.15, .05, 1)) return null; return this.weighted(L, k => w[k]);
  },
  menuAyar(k) { const S = this.S; S.kapali ||= {}; if (S.kapali[k]) delete S.kapali[k]; else S.kapali[k] = 1; this.emit('menu'); },
  // ---------- depo ----------
  kap(d) { const q = DEPO[d]; return q.b + q.ek * this.S.places.filter(p => p.k === q.k).length; },
  dolu2(d) { const S = this.S, t = k => D.ITEMS[k]?.dep === d; let n = 0; for (const k in S.stock) if (t(k)) n += S.stock[k]; for (const b of S.boxes) for (const [k, q] of b.list) if (t(k)) n += q; return n; },
  bos(d) { return Math.max(0, this.kap(d) - this.dolu2(d)); },
  sigar(L) { const n = {}; for (const [k, q] of L) n[D.ITEMS[k].dep] = (n[D.ITEMS[k].dep] || 0) + q; for (const d in n) if (n[d] > this.bos(d)) return `${DEPO[d].ad} dolu: ${this.bos(d)} porsiyonluk yer var`; return null; },
  eksik() { // önerilen alışveriş: satışa göre, yere sığacak kadar
    const S = this.S, n = this.seats.length, out = {}; for (const k of this.menude()) { if (k === 'cay') continue; const i = D.ITEMS[k], h = Math.ceil((5 + n * 1.1) * Math.min(2, .5 + i.ilgi * .4) * cl(this.talep(S.food[k] || 1), .15, 1.6)), q = h - (S.stock[k] || 0); if (q > 0) (out[i.dep] ||= []).push([k, q]); } const L = [];
    for (const d in out) { const t = out[d].reduce((a, x) => a + x[1], 0), f = Math.min(1, this.bos(d) / t); for (const [k, q] of out[d]) if (Math.floor(q * f) > 0) L.push([k, Math.floor(q * f)]); } return L;
  },
  // ---------- mutfak ----------
  pos(src) { if (src !== 'mutfak') return [...POS[src], Math.PI / 2]; const p = this.S.places.find(p => p.k === 'mutfak'); if (!p) return [...POS.grill, Math.PI / 2]; const o = rot(p.r, 0, .78); return [p.x + o[0], p.z + o[1], Math.atan2(-o[0], -o[1])]; },
  alHazir(k) { const H = this.S.hazir ||= {}; if (H[k] > 0) { H[k]--; return true; } if ((this.S.stock[k] || 0) < 1) return false; this.S.stock[k]--; return true; },
  tavaya(k) { const S = this.S; S.tava ||= []; if (S.tava.length >= 4) return 'Izgarada yer kalmadı'; if ((S.stock[k] || 0) < 1) return `${D.ITEMS[k].ad} malzemesi bitti`; S.stock[k]--; S.tava.push({ id:this.id(), it:k, t:0 }); this.emit('sfx', { s:'cizir' }); this.emit('tava'); return null; },
  tavadan(id, ye) { const S = this.S, q = S.tava.find(x => x.id === id); if (!q) return; if (q.t >= 1.9) { S.tava = S.tava.filter(x => x !== q); this.emit('tava'); this.emit('sfx', { s:'sweep' }); return 'Yanan yemek çöpe gitti'; } if (ye) { if (q.t < 1) return 'Daha çiğ, biraz bekle'; if (S.tok > 96) return 'Karnın tok'; S.tava = S.tava.filter(x => x !== q); this.doy(D.ITEMS[q.it].tok, D.ITEMS[q.it].sivi); this.emit('tava'); this.emit('sfx', { s:'ye' }); this.emit('yedi', { k:q.it }); return null; } if (q.t < 1) return 'Daha çiğ, biraz bekle'; if (S.hands.length >= this.handCap()) return 'Ellerin dolu'; S.tava = S.tava.filter(x => x !== q); S.hands.push(q.it); S.usta = q.t < 1.35 ? (S.usta || 0) + 1 : S.usta || 0; this.elle('mutfak'); this.addXp(5); this.emit('tava'); this.emit('hands'); this.emit('sfx', { s:'serve' }); return null; },
  bekleyen() { const S = this.S, n = {}; for (const q of S.tava || []) if (q.t < 1.9) n[q.it] = (n[q.it] || 0) + 1; for (const k in S.hazir || {}) n[k] = (n[k] || 0) + S.hazir[k]; return this.pending('mutfak').filter(c => { const k = c.order.item; if (n[k] > 0) { n[k]--; return false; } return true; }); },
  // ---------- açlık ve susuzluk ----------
  doy(a, b) { const S = this.S; S.tok = cl((S.tok ?? 80) + a, 0, 100); S.sivi = cl((S.sivi ?? 80) + b, 0, 100); S.bay = 0; },
  ye(k) { const S = this.S, i = D.ITEMS[k]; if (!((S.hazir?.[k] || 0) + (S.stock[k] || 0))) return 'Kalmamış'; if (i.tok > i.sivi && S.tok > 96) return 'Karnın tok'; if (i.sivi > i.tok && S.sivi > 96) return 'Susamadın'; this.alHazir(k); this.doy(i.tok, i.sivi); if (i.hiz) this.C().kahve = { d:S.tday, t:S.min + 90 }; this.emit('sfx', { s:i.tip === 'ye' ? 'ye' : 'ic' }); this.emit('yedi', { k }); return null; },
  halim() { const S = this.S, m = Math.min(S.tok ?? 80, S.sivi ?? 80); return m > 28 ? 0 : m > 10 ? 1 : 2; },
  paketAl(k) { const S = this.S, p = PAKET[k]; let c = 0; for (const [t, T] of [['floor', D.FLOORS], ['wall', D.WALLS]]) if (!S[t + 's'].includes(p[t])) c += T[p[t]].cost; if (!S.leds.includes(p.led)) c += 1200; c = Math.round(c * .8 / 10) * 10; if (c && !this.pay(c, 'Dekor')) return 'Para yetmiyor'; for (const t of ['floor', 'wall', 'led']) { if (!S[t + 's'].includes(p[t])) S[t + 's'].push(p[t]); S[t] = p[t]; } this.emit('style'); this.emit('sfx', { s:'upgrade' }); return null; },
  paketFiyat(k) { const S = this.S, p = PAKET[k]; return Math.round(((S.floors.includes(p.floor) ? 0 : D.FLOORS[p.floor].cost) + (S.walls.includes(p.wall) ? 0 : D.WALLS[p.wall].cost) + (S.leds.includes(p.led) ? 0 : 1200)) * .8 / 10) * 10; },
});

wrap('ensure', function (o) {
  o(); const S = this.S; S.tok ??= 85; S.sivi ??= 85; S.tava ||= []; S.hazir ||= {}; S.kapali ||= {}; if (S.stock.su === undefined) S.stock.su = 12;
  if (!S.ag) { S.ag = {}; if (S.tday > 1 || S.lvl > 1) { for (const k in AGAC) if (!AGAC[k].p && (AGAC[k].lvl <= S.lvl || k === 'atolye')) S.ag[k] = 1; if (S.staff.length) S.ag.ekip = 1; if (S.places.some(p => p.k === 'ps')) S.ag.konsol = 1; if (S.places.some(p => p.k === 'rig')) S.ag.konsol = S.ag.pist = 1; S.ws.ders = 1; if (S.tutor >= 0) S.tutor = -1; } }
});
wrap('newGame', function (o, n, d, t) { o(n, d, t); const S = this.S; S.stock = { cay:30, su:16, cips:12 }; S.ws.jobs = S.ws.jobs.filter(j => !j.tutor); S.sp = 1; S.tok = 74; S.sivi = 52; });
wrap('addXp', function (o, n) { const l = this.S.lvl; o(n * (this.S.tok > 70 && this.S.sivi > 70 ? 1.05 : 1)); this.S.sp += this.S.lvl - l; });
wrap('legs', function (o) { return o() * [1, .86, .66][this.halim()]; });
wrap('handSpeed', function (o) { return o() * [1, 1.15, 1.45][this.halim()]; });
wrap('handCap', function (o) { return o() + this.kd('tasima'); });
wrap('staffCap', function (o) { return o() + this.kd('kadro'); });
wrap('acikKol', function (o, r) { return this.acik('ekip') && (r !== 'asci' || this.S.places.some(p => p.k === 'mutfak')) && o(r); });
wrap('egit', function (o, id) { return this.acik('egitim') ? o(id) : 'Önce ağaçtan “Eğitim” açılmalı'; });
wrap('jobCap', function (o) { return this.acik('atolye') ? o() : 0; });
wrap('makeJob', function (o, q = {}) { let j = o(q), n = 0; while (!q.k && (j.k === 'topla' && !this.acik('toplama') || j.k === 'yukselt' && !this.acik('donanim')) && n++ < 30) j = o(q); return j; });
wrap('buyListing', function (o, id) { return this.acik('ikinciel') ? o(id) : 'Önce ağaçtan “İkinci el pazarı” açılmalı'; });
wrap('arizaSec', function (o, p) { let a = o(p); while (a === 'hw' && !this.acik('atolye')) a = o(p); return a; });
wrap('orderStock', function (o, L) { return this.sigar(L) || o(L); });
wrap('marketBuy', function (o, k, n) { return this.sigar([[k, n]]) || o(k, n); });
wrap('hizmet', function (o, k, id) { const e = o(k, id); if (e) return e; const h = HIZMET[k].find(x => x.id === id), y = h.y || YEDI[id]; if (y) { this.doy(...y); this.emit('sfx', { s:y[0] > y[1] ? 'ye' : 'ic' }); if (h.y) this.last = 'Afiyet olsun, kendine geldin.'; } return null; });
wrap('grab', function (o, src) { const S = this.S; if (src !== 'mutfak') return o(src); const c = this.pending('mutfak').find(c => S.hazir?.[c.order.item] > 0); if (!c) return 'Tabakta hazır yemek yok'; if (S.hands.length >= this.handCap()) return 'Ellerin dolu'; S.hazir[c.order.item]--; S.hands.push(c.order.item); this.emit('hands'); this.emit('tava'); this.emit('sfx', { s:'serve' }); return null; });
wrap('deliver', function (o, id, st) {
  const S = this.S, c = this.cust(id), it = c?.order?.item, r = o(id, st); if (!r || !it) return r; const q = (S.food[it] || 1) * (DUYAR[c.type] || 1), i = D.ITEMS[it]; if (q > 1.35) { c.mood -= 5; if (this.chance(.5)) this.emit('float', { id:c.id, txt:'Biraz pahalıymış…' }); } else if (q < .85) c.mood += 3; if (i.src === 'mutfak') c.mood += 4; S.satis ||= {}; const s = S.satis[it] ||= [0, 0]; s[0]++; s[1] += this.fiyat(it);
  if (this.acik('kombo') && i.tip === 'ye' && i.tok > 30 && this.chance(.2 + .15 * this.kd('kombo'))) { c.menu = 'soguk'; c.nextOrd = this.R(1, 5); } if (i.src === 'mutfak' && !st && S.usta > 0) { S.usta--; c.mood += 5; this.emit('float', { id:c.id, txt:'Tam kıvamında!' }); } return r;
});
wrap('dawn', function (o, first) {
  const S = this.S; o(first); S.tava = []; S.satis1 = S.satis || {}; S.satis = {}; for (const k in S.hazir) { S.stock[k] = (S.stock[k] || 0) + S.hazir[k]; } S.hazir = {}; if (first) return; const t = 62 + 6 * this.kd('kahvalti'); S.tok = Math.max(S.tok, t); S.sivi = Math.max(S.sivi, t); const L = [], f = .13 * (1 - .2 * this.kd('sogukz')); for (const k in S.stock) if (D.ITEMS[k]?.taze && S.stock[k] > 3) { const n = Math.round(S.stock[k] * f); if (n) { S.stock[k] -= n; L.push(`${n} ${D.ITEMS[k].ad.toLocaleLowerCase('tr')}`); } } if (L.length) this.note(`Bayatladığı için atıldı: ${L.slice(0, 3).join(', ')}${L.length > 3 ? '…' : ''}`, 'bad');
});
wrap('step', function (o, dt) {
  const S = this.S; if (!S || (S.phase !== 'open' && S.phase !== 'closing')) return o(dt); const m0 = S.min; o(dt); const dm = Math.max(0, Math.min(5, S.min - m0)), sic = D.WEATHER[S.weather].t >= 28 ? 1.35 : 1;
  const a = this.halim(); S.tok = Math.max(0, S.tok - dm * .098 * (1 - .1 * this.kd('kahvalti'))); S.sivi = Math.max(0, S.sivi - dm * .135 * sic * (1 - .1 * this.kd('termos'))); const b = this.halim(); if (b > a) { this.emit('sfx', { s:'gurul' }); const y = S.tok < S.sivi; this.note(b === 1 ? (y ? 'Karnın acıktı. Bir şeyler ye.' : 'Susadın. Bir bardak su iç.') : (y ? 'Açlıktan elin ayağın titriyor!' : 'Susuzluktan başın dönüyor!'), 'bad'); }
  if (Math.min(S.tok, S.sivi) <= 0) { S.bay = (S.bay || 0) + dm; if (S.bay > 45) { this.pay(180, 'Sağlık', true); this.addRep(-1); S.tok = Math.max(S.tok, 45); S.sivi = Math.max(S.sivi, 45); S.bay = 0; this.emit('bayil'); this.note('Bayıldın. Eczacı serum taktı: 180 ₺.', 'bad'); } }
  for (const q of S.tava) { const t = q.t; q.t += dt / D.ITEMS[q.it].make / this.handSpeed() / this.mod('pisir'); if (t < 1 && q.t >= 1) this.emit('sfx', { s:'hazir' }); if (t < 1.9 && q.t >= 1.9) { this.emit('sfx', { s:'bad' }); this.note(`${D.ITEMS[q.it].ad} yandı!`, 'bad'); this.emit('tava'); } }
});
wrap('buyDecor', function (o, k, ...a) { const l = this.kilit(D.PLACE[k]); return l && !D.PLACE[k].dk ? l : o(k, ...a); });
// ---------- aşçı ----------
P.asciTick = function (s, dt) {
  const S = this.S, q = this.pos('mutfak'); if (!S.places.some(p => p.k === 'mutfak')) return; if (!this.git(s, dt, q[0], q[1])) return; s.h = q[2]; const c = this.bekleyen().find(c => S.stock[c.order.item] > 0); s.act = c ? 'work' : null; if (!c) { s.t = 0; return; } const k = c.order.item; if (this.ugras(s, dt, D.ITEMS[k].make * 1.15)) { S.stock[k]--; S.hazir[k] = (S.hazir[k] || 0) + 1; s.n = (s.n || 0) + 1; this.emit('tava'); this.emit('sfx', { s:'hazir' }); }
};
