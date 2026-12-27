// Kendi yerini seçen müşteri, çıkarken kendiliğinden gelen para, bilgisayar sınıfları, sınıf tarifesi ve kademeli yetenekler.
import * as D from './data.js';
import { Sim, POS } from './sim.js';
import { AGAC } from './data5.js';
import { IST } from './data4.js';
import { SINIF, sinif, CARP, SOZ, MENU } from './data8.js';
import './sim6.js';
const P = Sim.prototype, wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { return f.call(this, o.bind(this), ...a); }; }, cl = (v, a, b) => Math.max(a, Math.min(b, v)), r10 = v => Math.round(v / 10) * 10;
const BAK = [[-.75, -1.7], [.65, -1.75], [-1.5, -2.35], [.1, -2.45], [1.05, -2.75], [-.75, -3], [.55, -3.3]], KASA = [[1.8, -2.05], [1.75, -2.75], [1.55, -1.45], [1.35, -3.3]];

Object.assign(P, {
  // ---------- kademeli yetenekler ----------
  kd(k) { const v = this.S.ag?.[k]; return v === true ? 1 : v || 0; },
  bedel(k) { // sıradaki kademenin istediği: seviye, puan, para
    const n = AGAC[k], l = n.p ? this.perk(n.p) : this.kd(k); if (!l || !(n.mx || n.p)) return { lvl:n.lvl, sp:n.sp, para:n.para };
    if (n.p) return { lvl:n.lvl + Math.min(l, 60), sp:n.p === 'usta2' ? 1 + Math.floor(l / 10) : 1, para:n.p === 'usta2' ? 0 : r10(250 * l * l) };
    return { lvl:n.kl ? n.kl[l] : n.lvl + l * 2, sp:n.kl ? n.sp + l : Math.max(1, Math.round(n.sp * (1 + l * .34) - .3)), para:r10((n.para || 200) * (1 + l * .75) * (n.kl ? 1.6 : 1)) };
  },
  agMod() { // açık bütün kademelerin birleşik gücü
    const S = this.S, A = S.ag, h = (S.agv || 0) + Object.keys(A).length * 1e4; if (this._am && this._ah === h && this._aa === A) return this._am; const o = {};
    for (const k in A) { const n = AGAC[k]; if (!A[k] || !n?.m) continue; const l = this.kd(k); for (const q in n.m) { const v = n.m[q], add = q === 'mood' || q === 'tier' || q === 'late' || q === 'servisK'; o[q] = add ? (o[q] || 0) + v * l : (o[q] ?? 1) * (1 + (v - 1) * l); } } this._am = o; this._ah = h; this._aa = A; return o;
  },
  dugum(k) { const n = AGAC[k], S = this.S, l = n.p ? this.perk(n.p) : this.kd(k), mx = n.p ? D.PERKS[n.p].max : n.mx || 1, bag = !n.on.length || n.on.some(q => this.dolu(q)), b = this.bedel(k); return { l, mx, bag, b, var:k === 'kok' || l > 0, bitti:k === 'kok' || l >= mx, lvl:S.lvl >= b.lvl, sp:S.sp >= b.sp, para:S.money >= (b.para || 0) }; },
  neden(k) { const d = this.dugum(k), n = AGAC[k]; if (d.bitti) return d.mx > 1 ? 'Son kademede' : 'Açık'; if (!d.lvl) return `${d.b.lvl}. seviye gerekiyor`; if (!d.bag) return `Önce ${n.on.map(q => AGAC[q].ad).join(' ya da ')}`; const g = d.l ? null : this.gorev(k); if (g && !g.ok) return `Görev: ${g.t} (${g.v}/${g.n})`; if (!d.sp) return `${d.b.sp} puan gerekiyor`; if (!d.para) return 'Para yetmiyor'; return null; },
  // ---------- bilgisayar sınıfları ----------
  sinifNeden(i) { const s = SINIF[i]; return s.nd && !this.acik(s.nd) ? `Ağaçta: ${AGAC[s.nd].ad}` : null; },
  pcFiyat(i) { const s = SINIF[i]; return r10(this.tierValue(s.t) * s.kat * this.hw() * 1.12); },
  // ---------- tarife ----------
  tar(k) { return this.S.tarife?.[k] ?? 1; },
  tarKey(p) { return p.k === 'pc' ? String(sinif(p.tier)) : p.k; },
  taban(k, t) { return 42 * Math.pow(1.28, t - 1) * (k === 'pc' ? SINIF[sinif(t)].carp * this.mod('pcu') : CARP[k] || 1); },
  rate(t) { return this.rateOf('pc', t); },
  rateOf(k, t) { return this.taban(k, t) * this.tar(k === 'pc' ? String(sinif(t)) : k) * this.mod('price') * (k === 'rig' ? this.mod('pist') : k === 'ps' ? this.mod('konsol') : 1); },
  tarifeKur(k, v) { this.S.tarife[k] = cl(v, .5, 2.2); this.ortFiyat(); },
  ortFiyat() { const S = this.S; let a = 0, n = 0; for (const p of this.seats) { const w = this.taban(p.k, p.tier); a += w * this.tar(this.tarKey(p)); n += w; } S.price = n ? a / n : 1; }, // sokaktan bakanın gördüğü ortalama
  // ---------- kendi yerini seçen müşteri ----------
  bakan() { return this.S.custs.filter(c => c.state === 'bak'); },
  girer(c) { const n = this.bakan().length, used = new Set(this.S.custs.map(x => x.bk)); let i = BAK.findIndex((q, j) => !used.has(j) && this.nav.free(...q)); if (i < 0) i = n % BAK.length; c.bk = i; c.state = 'bak'; c.bt = 0; c.kind = 'in'; this.go(c, ...BAK[i]); },
  limit(c) { return .92 + D.TYPES[c.type].spend * .42; }, // bu müşteri adil fiyatın kaç katına razı
  yerSec(c) { // boş yerlere bakar: donanım, temizlik, fiyat
    const L = this.freePCs(c); if (!L.length) { if (c.plat && c.plat !== 'pc' && c.bt > 5) { c.plat = 'pc'; c.mood -= 5; } return { n:'dolu' }; }
    const f = this.fairMul(), lim = this.limit(c), oy = p => { const u = this.fit(c, p), r = this.tar(this.tarKey(p)) * this.mod('price') / f; return { p, u, r, s:(u >= 0 ? 100 - Math.min(u, 4) * 5 : 100 + u * 38) - p.dirt * .35 - (100 - p.cond) * .1 - r * 26 / D.TYPES[c.type].spend + ((c.id * 7 + p.id * 13) % 11) * .8 }; };
    const A = L.map(oy), ok = A.filter(a => a.r <= lim); if (!ok.length) return { n:'pahali' }; ok.sort((a, b) => b.s - a.s); return ok[0].u < -2.1 ? { n:'zayif', p:ok[0].p } : { p:ok[0].p };
  },
  bakTick(c, dt) {
    const S = this.S; if (!this.walk(c, dt, c.sp)) return; c.bt += dt; c.h += Math.sin(c.bt * 1.7 + c.id) * dt * 1.1; if (c.bt < 1.5 || c.bt - (c.bs || 0) < .8) return; c.bs = c.bt; const q = this.yerSec(c);
    if (q.p && (q.n !== 'zayif' || c.zy || this.chance(.45))) { c.wait = 0; if (this.checkin(c.id, q.p.id)) { if (this.chance(.3)) this.emit('float', { id:c.id, txt:this.pick(SOZ.otur) }); this.tut('checkin'); this.emit('oturdu', { id:c.id, p:q.p.id }); } return; }
    if (q.n === 'zayif' || q.n === 'pahali') { this.emit('float', { id:c.id, txt:this.pick(SOZ[q.n]) }); S.today.lost++; S.gid ||= {}; S.gid[q.n] = (S.gid[q.n] || 0) + 1; if (S.gid[q.n] % 3 === 1) this.note(q.n === 'pahali' ? `${c.name} fiyatları yüksek bulup gitti. Tarifeyi gözden geçir.` : `${c.name} oyununu açacak kasa bulamadı. Daha iyi sınıf bir bilgisayar lazım.`, 'bad'); this.exit(c, null); return; }
    if (!c.bek) { c.bek = 1; this.emit('float', { id:c.id, txt:this.pick(SOZ.dolu) }); } const lim = 38 * c.pat; c.wait = c.bt - 1.5; if (c.wait > lim * .5) c.mood -= .5; if (c.wait > lim) { this.note(`${c.name} boş yer bulamadı ve gitti.`, 'bad'); S.today.lost++; this.addRep(-.25); this.exit(c, null); }
  },
  // ---------- kalkarken para kendiliğinden kasaya ----------
  kalk(c) { c.state = 'kasa'; c.kind = 'out'; c.bt = 0; const n = this.S.custs.filter(x => x !== c && x.state === 'kasa').length; this.go(c, ...KASA[n % KASA.length]); },
  kasaTick(c, dt) {
    if (!this.walk(c, dt, c.sp)) return; c.h = Math.PI / 2; c.bt += dt; const k = this.has('cashier'), hz = k && Math.hypot(k.x - POS.post[0], k.z - POS.post[1]) < .6; if (hz) k.act = 'talk'; if (c.bt < .75) return; if (hz) { k.n = (k.n || 0) + 1; c.bon = 1.04 + .01 * k.skill; } this.tahsil(c);
  },
  tahsil(c) { const t = this.bill(c); c.payinfo = { card:this.chance(.35), total:t }; this.emit('para', { id:c.id, x:c.x, z:c.z, n:Math.round(t * this.income()), card:c.payinfo.card }); this.finishPay(c.id, true, false); this.tut('pay'); this.elle('kasa'); },
});
const RANK = { hepsi:k => Math.max(1, Math.ceil((AGAC[k].mx || 1) * .6)) };
wrap('ensure', function (o) {
  const S0 = this.S, eski = !S0.v8 && S0.tday > 1; if (eski) { const A = S0.ag ||= {}; S0.ag0 = { ...A }; } o(); const S = this.S; S.tarife ||= Object.fromEntries(['0', '1', '2', '3', 'ps', 'rig'].map(k => [k, S.price || 1]));
  if (!S.v8) {
    S.v8 = 1; if (eski) { const A = S.ag, z = { ...S.ag }; for (const k in z) if (z[k] && AGAC[k]?.mx) A[k] = RANK.hepsi(k); const yem = { mesrubat:[['mesrubat'], ['serin'], ['enerji']], atistir:[['atistir'], ['tost']], kahve:[['kahve'], ['tatli']], mutfak:[['mutfak'], ['izgara'], ['firin']] }; for (const k in yem) { let n = 0; yem[k].forEach((L, i) => { if (L.some(q => z[q])) n = i + 1; }); if (n) A[k] = Math.min(n, MENU[k].length); else delete A[k]; } for (const k of ['tost', 'serin', 'enerji', 'tatli', 'izgara', 'firin']) if (z[k]) A[k] = 1;
      const b = Math.max(1, ...this.pcs.map(p => p.tier)); if (b >= 3 || S.lvl >= 5) A.sinif2 = 1; if (b >= 5) A.sinif3 = 1; if (b >= 8) A.sinif4 = 1; }
    S.agv = (S.agv || 0) + 1; delete S.ag0; S.contracts = S.contracts.filter(c => c.k !== 'exact');
    for (const c of S.custs || []) if (c.state === 'queue' && c.kind !== 'fix') { S.queue = S.queue.filter(i => i !== c.id); if (c.kind === 'out') this.kalk(c); else this.girer(c); }
  } this.ortFiyat();
});
wrap('newGame', function (o, ...a) { o(...a); const S = this.S; S.v8 = 1; S.agv = 1; S.tarife = { 0:1, 1:1, 2:1, 3:1, ps:1, rig:1 }; this.ortFiyat(); });
wrap('openBranch', function (o, k) { o(k); this.S.tarife = { 0:1, 1:1, 2:1, 3:1, ps:1, rig:1 }; this.ortFiyat(); });
P.acDugum = (o => function (k) { // ağaçta bir kademe al
  const n = AGAC[k], e = this.neden(k), S = this.S; if (e) return e; const b = this.bedel(k), l = this.dugum(k).l; if (l || n.p) { if (b.para && !this.pay(b.para, 'Yatırım')) return 'Para yetmiyor'; S.sp -= b.sp; if (n.p) S.perks[n.p] = l + 1; else S.ag[k] = l + 1; S.agv = (S.agv || 0) + 1; this.emit('sfx', { s:'upgrade' }); this.emit('agac', { k }); if (n.kl) this.emit('menu'); return null; }
  const r = o.call(this, k); S.agv = (S.agv || 0) + 1; return r;
})(P.acDugum);
wrap('maxTier', function (o) { const m = o(); for (let i = 1; i < 4; i++) if (this.sinifNeden(i)) return Math.min(m, SINIF[i].t - 1); return m; });
wrap('upgradeCost', function (o, p) { return r10(o(p) * SINIF[sinif(p.tier + 1)].kat); });
wrap('upgradePC', function (o, id) { const p = this.place(id), i = sinif(p.tier + 1), e = this.sinifNeden(i); if (e) return e; const r = o(id); if (!r) this.ortFiyat(); return r; });
wrap('placeCost', function (o, k, v) { return k === 'pc' ? this.pcFiyat(v ?? this._sn ?? 0) : o(k); });
wrap('buyDecor', function (o, k, x, z, r, v, c) { if (k !== 'pc') return o(k, x, z, r, v, c); const i = v || 0, e = this.sinifNeden(i); if (e) return e; this._sn = i; const h = o(k, x, z, r); this._sn = 0; if (!h) { const p = this.S.places.at(-1); p.tier = SINIF[i].t; this.ortFiyat(); this.emit('layout'); } return h; });
wrap('sellValue', function (o, p) { return p.k === 'pc' ? r10(o(p) * (1 + (SINIF[sinif(p.tier)].kat - 1) * .55)) : o(p); });
wrap('bill', function (o, c) { return Math.round(o(c) * (c.bon || 1) / 5) * 5; });
wrap('handSpeed', function (o) { return o() * this.mod('el'); });
wrap('hizMake', function (o) { return o() * this.mod('hazir'); });
wrap('step', function (o, dt) { o(dt); this._of = (this._of || 0) + dt; if (this._of > 5) { this._of = 0; this.ortFiyat(); } });
wrap('dawn', function (o, f) { o(f); this.S.gid = {}; for (const c of this.S.custs) c.bk = null; });
wrap('exit', function (o, c, s) { c.bk = null; return o(c, s); });
wrap('checkin', function (o, c, p, by) { const r = o(c, p, by), q = this.cust(c); if (r && q) q.bk = null; return r; });
wrap('finishPay', function (o, id, ok, by, ov) { const c = this.cust(id); if (this.has('cashier') && c) c.mood += 2; return o(id, ok, by, ov); });

// öğretici sürerken arıza, kaçak, gürültü ve tamir işi araya girmez; ders bölünmesin
const ders = S => S.tutor >= 0 && S.tutor < 100, SUS = { fault:1, thief:1, loud:1 };
wrap('mod', function (o, k) { return SUS[k] && ders(this.S) ? 0 : o(k); });
wrap('trigger', function (o) { if (!ders(this.S)) return o(); });
P.yardim = function (i, dt) { // dersin beklediği anı çabuklaştırır
  const S = this.S; if (S.phase !== 'open') return; this._yd = (this._yd || 0) + dt; const O = S.custs.filter(c => c.state === 'play');
  if (S.custs.filter(c => c.state !== 'leave').length < (i > 10 ? 2 : 1) && this._yd > 2.5) { this._yd = 0; const c = this.spawn(); if (c) { c.pat = 3; c.mins = Math.max(c.mins, 45); } }
  if (i === 11) { for (const c of O) if (c.order) c.order.t = Math.min(c.order.t, 20); if (!O.some(c => c.order) && (this._ys = (this._ys || 0) + dt) > 4 && O.length) { const it = S.dem.some(q => q.s > 2) ? 'cay' : ['kola', 'ayran', 'su'].find(k => S.stock[k] > 0) || 'su'; if (it !== 'cay' && !(S.stock[it] > 0)) S.stock.su = (S.stock.su || 0) + 2; O[0].order = { item:it, t:0 }; O[0].left = Math.max(O[0].left, 25); this._ys = 0; this.emit('sfx', { s:'order' }); } }
  if (i === 12 && O.length) { const c = O.find(c => c.orders) || O[0]; c.left = Math.min(c.left, 4); }
};
