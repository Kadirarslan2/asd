// Simülasyonun büyüme bölümü: konsol ve yarış istasyonları, dekor, iş kolları ve yeni işçiler, kariyer yolu.
import * as D from './data.js';
import * as E from './data2.js';
import { IST, ARIZA, ARZ, TARZ, DEKOR, KOL, bolum } from './data4.js';
import { Sim, POS } from './sim.js';
const P = Sim.prototype, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r10 = v => Math.round(v / 10) * 10, wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { return f.call(this, o.bind(this), ...a); }; };
const get = (k, f) => Object.defineProperty(P, k, { get:f, configurable:true });
get('sts', function () { return this.S.places.filter(p => IST[p.k]); });
get('seats', function () { return this.S.places.filter(p => p.k === 'pc' || (IST[p.k] && p.on)); });
const POSTER = [[-5.985, -5.2, 1], [-5.985, -6.35, 1], [-5.985, -7.5, 1], [5.985, -7.5, 3]];
Object.assign(P, {
  afis() { POSTER.forEach(([x, z, r], v) => this.S.places.push({ id:this.id(), k:'poster', x, z, r, v })); },
  // ---------- elle yapılan iş sayacı ----------
  elle(k, n = 1) { const S = this.S, E = S.el ||= {}, o = E[k] || 0; E[k] = o + n; for (const r in KOL) if (KOL[r].k === k && o < KOL[r].n && E[k] >= KOL[r].n) { this.note(`${D.ROLES[r].ad} işini öğrendin. Artık bu kol için işçi alabilirsin.`, 'good'); this.emit('sfx', { s:'goal' }); this.emit('kol', { r }); if (!S.cands.some(c => c.role === r)) this.aday(r, 2); } },
  acikKol(r) { return (this.S.el?.[KOL[r].k] || 0) >= KOL[r].n; },
  aday(r, n) { const S = this.S; for (let i = 0; i < n; i++) { const Lk = D.STAFF_LOOKS[r], look = Lk[(S.tday + i) % Lk.length], fem = look[0] === 'F', tr = Math.floor(this.rnd() * D.TRAITS.length), sk = clamp(1 + Math.floor(this.rnd() * (1.4 + S.lvl / 5)) + this.fr('okul'), 1, 6); S.cands.push({ id:this.id(), role:r, name:`${this.pick(fem ? D.F_NAMES : D.M_NAMES)} ${this.pick(D.SURNAMES)}`, look, skill:sk, trait:tr, wage:Math.round(D.ROLES[r].wage * (1 + .2 * (sk - 1)) * (1 + .06 * S.lvl) * (D.TRAITS[tr].wage || 1) / 5) * 5, xp:0 }); } },
  has(r) { return this.S.staff.find(s => s.role === r); },
  egit(id) { const S = this.S, s = S.staff.find(x => x.id === id); if (!s) return 'Yok'; const c = this.egitUcret(s); if (s.skill >= 9) return 'Öğreneceği bir şey kalmadı'; if (s.eg === S.tday) return 'Bugün kursa gitti, yarın yine'; if (!this.pay(c, 'Eğitim')) return 'Para yetmiyor'; s.eg = S.tday; s.skill++; s.wage = Math.round(s.wage * 1.07); this.note(`${s.name} kursu bitirdi: ${s.skill} yıldız.`, 'good'); this.emit('sfx', { s:'upgrade' }); return null; },
  egitUcret(s) { return r10(s.wage * (1.5 + s.skill * .8)); },

  // ---------- istasyon ----------
  opt(p, k) { const q = p.par?.[k]; return q ? IST[p.k].S[k].o[q.i] : null; },
  nv(p, k) { const o = this.opt(p, k); return o?.v0 ? 0 : IST[p.k].S[k].v.length; }, // bazı ürünlerin vidası yok
  slotOk(p, k) { const q = p.par?.[k]; return !!q && q.b >= this.nv(p, k) && q.c >= IST[p.k].S[k].c.length; },
  istOk(p) { return IST[p.k].need.every(k => this.slotOk(p, k)) && Object.keys(p.par || {}).every(k => this.slotOk(p, k)); },
  istTier(p) { const I = IST[p.k], n = I.need, t = n.reduce((a, k) => a + (this.opt(p, k)?.t || 0), 0) / n.length, ex = Object.keys(I.S).filter(k => I.S[k].op && p.par[k]).reduce((a, k) => a + this.opt(p, k).t * .09, 0); return Math.max(1, Math.round((t + ex) * 10) / 10); },
  istAl(id, k, i) { // parça satın al ve yerine koy; vidası ve kablosu sonra
    const S = this.S, p = this.place(id), I = IST[p.k], o = I.S[k].o[i], q = p.par[k]; if (p.cust) return 'Şu an kullanılıyor'; if ((o.lvl || 1) > S.lvl) return `${o.lvl}. seviyede açılır`; if (q && q.i === i) return 'Bu parça zaten takılı'; const c = this.istFiyat(p, k, i); if (c > 0 && !this.pay(c, 'İstasyon')) return 'Para yetmiyor'; if (c < 0) this.earn(-c, 'Parça satışı', true); p.par[k] = { i, b:0, c:0 }; p.on = false; this.emit('ist', { id }); this.emit('sfx', { s:'place' }); return null;
  },
  istFiyat(p, k, i) { const o = IST[p.k].S[k].o, q = p.par[k]; return r10((o[i].cost - (q ? o[q.i].cost * .55 : 0)) * this.hw()); },
  istSok(id, k) { const p = this.place(id), I = IST[p.k]; if (p.cust || !p.par[k]) return; this.earn(r10(this.opt(p, k).cost * .55), 'Parça satışı', true); delete p.par[k]; if (!I.S[k].op) p.on = false; this.emit('ist', { id }); },
  vida(id, k) { const p = this.place(id), q = p.par[k]; if (q && q.b < this.nv(p, k)) { q.b++; return true; } },
  kablo(id, k) { const p = this.place(id), q = p.par[k]; if (q && q.c < IST[p.k].S[k].c.length) { q.c++; return true; } },
  istBitir(id, staff) { // sistemi çalıştır
    const p = this.place(id); if (!this.istOk(p)) return 'Sıkılmamış vida ya da takılmamış kablo var'; const yeni = !p.done; p.on = p.done = true; p.tier = this.istTier(p); p.cond = Math.max(p.cond || 0, 96); p.dirt ||= 0; if (p.broken === 'bolt') this.repair(id, staff ? 1 : undefined); p.broken = null; if (yeni) { if (!staff) this.elle('montaj'); this.addXp(60); this.addRep(1); this.track('ist', 1); this.note(`${D.PLACE[p.k].ad} hazır: ${D.tierName(Math.round(p.tier))} sınıfı, saati ${Math.round(this.rateOf(p.k, p.tier))} ₺.`, 'good'); } this.emit('layout'); this.emit('sfx', { s:'goal' }); return null;
  },
  rateOf(k, t) { return this.rate(t) * (IST[k]?.carp || 1) * (k === 'rig' ? this.mod('pist') : 1); },
  no(p) { if (!p) return ''; return p.k === 'pc' ? `${this.pcs.indexOf(p) + 1} numara` : `${IST[p.k].kisa} ${this.S.places.filter(x => x.k === p.k).indexOf(p) + 1}`; },
  arizaSec(p) { if (p.k === 'pc') return this.S.tday > 2 && this.chance(.28) ? 'hw' : this.pick(['virus', 'cable', 'heat', 'driver']); const a = this.pick(ARIZA[p.k]); if (a === 'bolt') { const k = this.pick(IST.rig.need.filter(k => this.nv(p, k))); p.par[k].b = Math.max(0, p.par[k].b - 3); } return a; },
  arizaSoz(c, p) { return p.k === 'pc' ? `${c.name}: “Bilgisayar gitti!”` : `${c.name}: “${this.no(p)}: ${ARZ[p.broken]}!”`; },
  bakim(id) { const p = this.place(id); if (!this.pay(p.k === 'pc' ? 150 : 90, 'Bakım')) return 'Para yetmiyor'; p.cond = 100; if (p.k !== 'pc') this.elle(p.k === 'ps' ? 'konsol' : 'pist'); this.emit('sfx', { s:'fixed' }); return null; },

  // ---------- dekor ----------
  tarz() { const n = Object.fromEntries(Object.keys(TARZ).map(k => [k, 0])); for (const p of this.S.places) { const s = D.PLACE[p.k].set; if (s) n[s]++; } return n; },
  bakimli(p) { return D.PLACE[p.k].bak ? .4 + .6 * (p.fr ?? 100) / 100 : 1; },
  dekorBak(id, staff) { const p = this.place(id); if (!p) return; p.fr = 100; this.addXp(3); if (!staff) this.elle('dekor'); this.emit('sfx', { s:D.PLACE[p.k].bak === 'su' ? 'tea' : 'sweep' }); },
  buyDecor(k, x, z, r, v, c) { const e = this.buyPlace(k, x, z, r); if (e) return e; const p = this.S.places.at(-1); if (v !== undefined) p.v = v; if (c !== undefined) p.c = c; if (D.PLACE[k].dk) { this.elle('dekor'); this.track('dekor', 1); } this.emit('layout'); return null; },

  // ---------- kariyer ----------
  kariyer() { const S = this.S, B = bolum(S.kar || 0); return { i:S.kar || 0, ...B, g:B.g.map(q => ({ t:q.t, n:q.n, p:Math.min(q.n, q.f(this)) })) }; },
  kariyerAl() { const S = this.S, K = this.kariyer(); if (K.g.some(q => q.p < q.n)) return 'Henüz tamam değil'; this.earn(K.para, 'Kariyer', true); this.addXp(40 + K.i * 30); S.sp++; S.kar = K.i + 1; this.emit('sfx', { s:'goal' }); this.note(`“${K.ad}” bölümü bitti: ${K.para.toLocaleString('tr-TR')} ₺ ve 1 yetenek puanı.`, 'good'); return null; },
});
wrap('ensure', function (o) {
  o(); const S = this.S; if (S.name === 'Köşe Net') S.name = 'VOLTKAN Arena'; if (!S.el) { S.el = {}; if (S.tday > 1 || S.lvl > 1) for (const r in KOL) if (S.lvl >= D.ROLES[r].lvl && !['konsolcu', 'pistci', 'montajci', 'dekorcu', 'tanitimci', 'koc'].includes(r)) S.el[KOL[r].k] = KOL[r].n; for (const x of S.staff) S.el[KOL[x.role].k] = KOL[x.role].n; }
  S.kar ||= 0; if (!S.dv) { S.dv = 1; if (S.places.length) this.afis(); } for (const s of S.staff) s.n ||= 0;
});
wrap('setupBranch', function (o) { o(); this.afis(); this.S.dv = 1; });
wrap('mkPlace', function (o, k, x, z, r) { const p = o(k, x, z, r); if (IST[k]) Object.assign(p, { par:{}, on:false, tier:1, cond:100, dirt:0, broken:null, cust:null, col:0, led:2, no:Math.floor(this.rnd() * 88) + 7 }); if (D.PLACE[k].bak) p.fr = 100; return p; });
wrap('sellValue', function (o, p) { return IST[p.k] ? r10(Object.keys(p.par).reduce((a, k) => a + this.opt(p, k).cost, D.PLACE[p.k].cost) * .5) : o(p); });
wrap('comfort', function (o) { let c = o(); for (const p of this.S.places) if (D.PLACE[p.k].bak) c -= (D.PLACE[p.k].comfort || 0) * (1 - this.bakimli(p)); return Math.max(0, Math.min(80, Math.round(c * 10) / 10)); });
wrap('mods2', function (o) { const a = o(), n = this.tarz(); for (const k in n) if (n[k] >= 3) a.push(TARZ[k].m[n[k] >= 6 ? 1 : 0]); const t = this.has('tanitimci'), k = this.has('koc'); if (t) a.push({ spawn:1.08 + .015 * t.skill }); if (k) a.push({ xp:1.06 + .01 * k.skill }); return a; });
wrap('powerCost', function (o) { return o() + Math.round(this.seats.filter(p => p.k !== 'pc').reduce((a, p) => a + 10 + p.tier * 6, 0) * this.mod('power')); });

// ---------- müşteri: konsol ve pist isteyenler ----------
wrap('spawn', function (o, q = {}) {
  const c = o(q); if (!c || c.reg) return c; const S = this.S, wait = S.queue.map(i => this.cust(i)).filter(x => x && x !== c && x.kind === 'in'), W = [['pc', this.pcs.length]]; for (const k in IST) { const f = S.places.filter(p => p.k === k && p.on && !p.broken), n = f.filter(p => !p.cust).length - wait.filter(x => x.plat === k).length; if (n > 0) W.push([k, n * 2.4]); } const k = this.weighted(W, w => w[1])[0]; if (k === 'pc') return c;
  const I = IST[k], T = D.TYPES[c.type], G = S.games.filter(g => I.genres.includes(g.genre)); if (!G.length) return c; c.plat = k; c.game = this.weighted(G, g => g.hype * (g.own ? 1 : .4)).id; c.mins = Math.round(this.R(...I.mins) * this.mod('mins')); c.need = Math.max(.5, +(.6 + T.need * .4 + S.rep / 110 + S.lvl * .05).toFixed(1)); c.willLoud = c.willLoud && this.chance(.5); return c;
});
P.freePCs = function (c) { const k = c?.plat || 'pc'; return this.S.places.filter(p => p.k === k && (k === 'pc' || p.on) && !p.cust && !p.broken); };
wrap('front', function (o) { const c = o(); if (c && c.kind === 'in' && c.plat && c.plat !== 'pc' && !this.freePCs(c).length) c.plat = 'pc'; return c; });
wrap('lambda', function (o) { const n = this.pcs.filter(p => !p.broken).length, m = this.seats.filter(p => p.k !== 'pc' && !p.broken).length; return o() * (m ? 1 + m * 1.1 / Math.max(3, n) : 1); });
P.fillCands = function () { const S = this.S; S.el ||= {}; S.cands = []; const L = Object.keys(D.ROLES).filter(r => this.acikKol(r)); for (const r of L) this.aday(r, S.staff.some(s => s.role === r) ? 1 : 2); };
P.staffCap = function () { return 2 + Math.floor(this.S.lvl / 2) + this.S.size * 2; };
wrap('hire', function (o, id) { const c = this.S.cands.find(x => x.id === id); if (c && ['usta', 'ocakci', 'tanitimci', 'depocu', 'koc'].includes(c.role) && this.has(c.role)) return `${D.ROLES[c.role].ad} kadrosu tek kişilik`; const e = o(id); if (!e) { const s = this.S.staff.at(-1); s.n = 0; if (s.role === 'tanitimci') Object.assign(s, { x:2.3, z:1.35, h:0 }); } return e; });
wrap('dawn2', function (o, first) { o(first); const S = this.S; for (const p of S.places) if (D.PLACE[p.k].bak) p.fr = Math.max(0, (p.fr ?? 100) - (D.PLACE[p.k].bak === 'su' ? 22 : 13)); for (const s of S.staff) if (s.role === 'tanitimci') Object.assign(s, { x:2.3, z:1.35, h:0 }); });

// ---------- elle yapılanları say ----------
wrap('checkin', function (o, c, p, by) { const r = o(c, p, by); if (r && by) this.elle('kasa'); return r; });
wrap('finishPay', function (o, c, ok, by, ov) { const n = this.S.today.served; o(c, ok, by, ov); if (by && this.S.today.served > n) this.elle('kasa'); });
wrap('deliver', function (o, c, st) { const w = st && this.S.staff.find(s => s.id === this.cust(c)?.order?.by), r = o(c, st); if (r && !st) this.elle('servis'); if (r && w) w.n = (w.n || 0) + 1; return r; });
wrap('grab', function (o, src) { const r = o(src); if (!r && (src === 'tea' || src === 'grill')) this.elle('ocak'); return r; });
wrap('clean', function (o, id, st) { const n = this.S.stats.cleaned; o(id); if (!st && this.S.stats.cleaned > n) this.elle('temizlik'); });
wrap('wipe', function (o, id, st) { o(id); if (!st) this.elle('temizlik'); });
wrap('unbox', function (o, b, st) { o(b); if (!st && this.S.phase !== 'summary') this.elle('depo'); });
wrap('repair', function (o, id, q) { const p = this.place(id), b = p?.broken; o(id, q); if (b && q === undefined) this.elle(p.k === 'pc' ? 'tamir' : p.k === 'ps' ? 'konsol' : 'pist'); });
wrap('warn', function (o, c) { this.elle('guvenlik'); return o(c); });
wrap('catchThief', function (o, c, st) { const n = this.S.stats.catches; o(c, st); if (!st && this.S.stats.catches > n) this.elle('guvenlik'); });
wrap('flyer', function (o, n) { const r = o(n); if (typeof r !== 'string') this.elle('tanitim'); return r; });
wrap('endTour', function (o) { const k = this.has('koc'); this.kocP = k ? 5 + k.skill : 0; o(); this.kocP = 0; this.elle('turnuva'); });

// ---------- yeni işçiler ----------
P.git = function (s, dt, x, z) { if (Math.hypot(s.x - x, s.z - z) < .4) { s.path = null; return true; } const v = 1.25 * Math.min(1.7, this.staffSpeed(s)); if (!s.path) { s.path = this.nav.path(s.x, s.z, x, z); if (!s.path?.length) { s.path = null; return true; } } if (this.walk(s, dt, v)) { s.path = null; return true; } return false; };
P.ugras = function (s, dt, n) { s.t = (s.t || 0) + dt * this.staffSpeed(s); if (s.t < n) return false; s.t = 0; return true; };
const ISCI = {
  konsolcu(s, dt) { this.teknik(s, dt, 'ps', [-4.9, -2.2]); }, pistci(s, dt) { this.teknik(s, dt, 'rig', [-4.9, -3]); },
  montajci(s, dt) {
    const S = this.S; let t = s.task, p = t && this.place(t.id); if (!p || p.on) { p = this.sts.find(p => !p.on && !p.cust && p.broken !== 'bolt' && p.id !== this.elde); s.task = p ? { k:'kur', id:p.id } : null; s.path = null; s.t = 0; } if (!p) { this.git(s, dt, 3.9, -5); return; } if (p.id === this.elde) { s.task = null; return; }
    const a = this.seat(p); if (!this.git(s, dt, a.x, a.z)) return; s.act = 'work'; if (!this.ugras(s, dt, 1.6)) return; const I = IST[p.k], k = [...I.need, ...Object.keys(p.par)].find(k => !this.slotOk(p, k)); if (!k) { this.istBitir(p.id, true); s.task = null; return; }
    if (!p.par[k]) { const o = I.S[k].o, bud = S.money * .3; let i = 0; o.forEach((q, j) => { if ((q.lvl || 1) <= S.lvl && this.istFiyat(p, k, j) < bud) i = j; }); const e = this.istAl(p.id, k, i); if (e && !s.dar) { s.dar = 1; this.note(`${s.name}: “Parça için para lazım patron.”`, 'bad'); } if (!e) s.dar = 0; return; } if (!this.vida(p.id, k)) this.kablo(p.id, k); this.emit('ist', { id:p.id });
  },
  ocakci(s, dt) { if (!this.git(s, dt, ...POS.tea)) return; s.h = Math.PI / 2; const n = this.pending('tea').length + this.pending('grill').length; s.act = n ? 'work' : null; if (n && this.ugras(s, dt, 6)) s.n++; },
  depocu(s, dt) {
    const S = this.S, b = S.boxes.find(b => b.here); if (b) { s.task = { k:'box', id:b.id }; if (this.git(s, dt, ...POS.boxes)) { s.act = 'work'; if (this.ugras(s, dt, 2)) { this.unbox(b, true); s.task = null; } } return; } s.task = null; if (this.git(s, dt, 4.4, -4.4)) s.h = Math.PI / 2;
    if (S.boxes.length || (s.ord || 0) > S.min) return; const n = this.pcs.length + this.sts.length, L = Object.keys(D.ITEMS).filter(k => D.ITEMS[k].lvl <= S.lvl && (S.stock[k] || 0) < 5 + n * .5).map(k => [k, Math.ceil(8 + n * (k === 'cay' ? 2.4 : 1.2))]); if (L.length && !this.orderStock(L)) { s.n++; } s.ord = S.min + 45;
  },
  dekorcu(s, dt) { let p = s.task && this.place(s.task.id); if (!p) { p = this.S.places.filter(p => D.PLACE[p.k].bak && (p.fr ?? 100) < 80).sort((a, b) => a.fr - b.fr)[0]; s.task = p ? { k:'dek', id:p.id } : null; s.path = null; s.t = 0; } if (!p) { this.git(s, dt, -4.9, -1.9); return; } if (this.git(s, dt, clamp(p.x, -5.2, 5.2), p.z + (p.z < -this.depth + 1 ? .7 : 0))) { s.act = 'work'; if (this.ugras(s, dt, 2.6)) { this.dekorBak(p.id, true); s.task = null; } } },
  tanitimci(s, dt) { s.act = Math.sin(this.S.min * .6) > -.2 ? 'talk' : null; s.h = Math.sin(this.S.min * .13) * .9; if (this.ugras(s, dt, 14)) s.n++; },
  koc(s, dt) { const L = this.S.custs.filter(c => c.state === 'play'); let c = this.cust(s.kc); if (!c || c.state !== 'play') { c = L.length ? this.pick(L) : null; s.kc = c?.id; s.path = null; s.t = 0; } if (!c) { this.git(s, dt, -1.4, -2.2); return; } const a = this.seat(this.place(c.st)); if (this.git(s, dt, a.x, a.z) || Math.hypot(s.x - a.x, s.z - a.z) < 1) { s.act = 'talk'; s.h = Math.atan2(c.x - s.x, c.z - s.z); if (this.ugras(s, dt, 5)) { c.mood = Math.min(100, c.mood + 2.5 + s.skill * .4); s.kc = null; s.n++; } } },
};
P.teknik = function (s, dt, k, idle) { let p = s.task && this.place(s.task.id); if (!p || !(p.broken || p.cond < 60)) { p = this.S.places.filter(p => p.k === k && (p.broken || (p.on && p.cond < 60 && !p.cust)) && !this.claimed('tek', p.id) && p.id !== this.elde).sort((a, b) => (b.broken ? 1 : 0) - (a.broken ? 1 : 0))[0]; s.task = p ? { k:'tek', id:p.id } : null; s.path = null; s.t = 0; } if (!p) { this.git(s, dt, ...idle); return; } const a = this.seat(p); if (this.git(s, dt, a.x, a.z) || Math.hypot(s.x - a.x, s.z - a.z) < .9) { s.act = 'work'; if (this.ugras(s, dt, p.broken ? 7 : 4)) { if (p.broken === 'bolt') for (const q in p.par) p.par[q].b = this.nv(p, q); this.repair(p.id, D.TRAITS[s.trait].q || 1); s.task = null; } } };
wrap('staffTick', function (o, s, dt) { const f = ISCI[s.role], had = s.task, q = this.S.queue[0]; if (f) { s.mv = 0; s.act = null; f.call(this, s, dt); } else o(s, dt); if (had && !s.task && s.role !== 'waiter' || s.role === 'cashier' && q && q !== this.S.queue[0] && s.act) s.n = (s.n || 0) + 1; });
P.hizMake = function () { return this.has('ocakci') && (this.S.phase === 'open' || this.S.phase === 'closing') ? .33 : 1; };
wrap('deliver2', function (o, id, st) { const n = this.S.stats.jobs, r = o(id, st); if (!st && this.S.stats.jobs > n) this.elle('atolye'); return r; });
wrap('newCands', function (o) { if (!Object.keys(KOL).some(r => this.acikKol(r))) return 'Önce bir işi kendin öğrenmelisin'; return o(); });
D.CONTRACTS.push({ k:'dekor', t:'{n} dekor parçası yerleştir', n:[2, .3] }, { k:'pcst', t:'Konsol ya da pistte {n} müşteri ağırla', n:[4, 1], lvl:3 });
wrap('checkin', function (o, c, p, by) { const r = o(c, p, by); if (r && this.place(p).k !== 'pc') this.track('pcst', 1); return r; });
