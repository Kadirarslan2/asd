// Çay demleme, raflara dizme, poşet ve koli, eldeki eşya, zemin kiri, süpürme, robot süpürge.
import * as D from './data.js';
import { Sim, POS } from './sim.js';
import { DEPO, AGAC } from './data5.js';
import { DEM, POSET, ARABA, YUVA, CAM, SIVI, ALET } from './data5.js';
import { CELL, NX } from './sim.js';
import { UPG_ND, ROL_ND, MUZIK } from './data7.js';
import './sim5.js';
const P = Sim.prototype, wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { return f.call(this, o.bind(this), ...a); }; }, cl = (v, a, b) => Math.max(a, Math.min(b, v));
const say = o => Object.values(o || {}).reduce((a, n) => a + n, 0), acikMi = S => S && (S.phase === 'open' || S.phase === 'closing' || S.phase === 'prep');

Object.assign(P, {
  // ---------- çay ----------
  demN() { return DEM.n + 6 * this.kd('semaver'); },
  suKoy(i) { const q = this.S.dem[i]; if (q.s) return 'Bu demlik dolu'; Object.assign(q, { s:1, t:0, n:0, a:0 }); this.emit('sfx', { s:'su' }); this.emit('dem'); return null; },
  cayAt(i) { const S = this.S, q = S.dem[i]; if (q.s !== 2) return 'Önce su kaynasın'; if (!(S.stock.cayp > 0)) return 'Çay paketi kalmadı. Yıldız Market’te var'; S.stock.cayp--; q.s = 3; q.t = 0; this.addXp(3); this.emit('sfx', { s:'kasik' }); this.emit('dem'); return null; },
  demDok(i) { const S = this.S, q = S.dem[i]; S.stock.cay = Math.max(0, (S.stock.cay || 0) - (q.s === 4 ? q.n : 0)); Object.assign(q, { s:0, t:0, n:0, a:0 }); this.emit('sfx', { s:'su' }); this.emit('dem'); return null; },
  demYeni() { return this.S.dem.findIndex(q => !q.s); },
  demTick(dt, dm) {
    const S = this.S, hz = 1 + .3 * this.kd('semaver'); for (const q of S.dem) {
      if (q.s === 1) { q.t += dt * hz / DEM.su; if (q.t >= 1) { q.s = 2; q.t = 0; this.emit('sfx', { s:'kaynadi' }); this.emit('dem'); } }
      else if (q.s === 3) { q.t += dt * hz / DEM.dem; if (q.t >= 1) { q.s = 4; q.t = 0; q.a = 0; q.n = this.demN(); S.stock.cay = (S.stock.cay || 0) + q.n; this.emit('sfx', { s:'hazir' }); this.emit('dem'); this.note(`Çay demlendi: ${q.n} bardak.`, 'good'); } }
      else if (q.s === 4) q.a += dm;
    }
    let f = Math.round(S.stock.cay || 0) - S.dem.reduce((a, q) => a + (q.s === 4 ? q.n : 0), 0); // bardaklar demlikten eksilir
    if (f < 0) { for (const q of [...S.dem].sort((a, b) => b.a - a.a)) { if (q.s !== 4 || f >= 0) continue; const n = Math.min(q.n, -f); q.n -= n; f += n; if (q.n <= 0) Object.assign(q, { s:0, t:0, n:0, a:0 }); } this.emit('dem'); }
    else if (f > 0) { let q = S.dem.find(q => q.s === 4) || S.dem.find(q => !q.s); if (q) { if (!q.s) Object.assign(q, { s:4, t:0, n:0, a:0 }); q.n += f; this.emit('dem'); } else S.stock.cay -= f; }
  },
  cayBayat() { return this.S.dem.some(q => q.s === 4 && q.a > DEM.bayat); },
  // ---------- raflar: her ürünün bir gözü var ----------
  rafla(d) {
    const S = this.S, R = (S.raf ||= {})[d] ||= [], K = this.kap(d); while (R.length < K) R.push(0); R.length = K; const v = {}; for (let i = K - 1; i >= 0; i--) { const k = R[i]; if (!k) continue; v[k] = (v[k] || 0) + 1; if (v[k] > (S.stock[k] || 0)) { R[i] = 0; v[k]--; } }
    const sira = d === 'soguk' ? 14 : 16; for (const k in D.ITEMS) if (D.ITEMS[k].dep === d) for (let n = (S.stock[k] || 0) - (v[k] || 0); n > 0; n--) { const i = this.gozBul(R, k, sira); if (i < 0) break; R[i] = k; } return R;
  },
  gozBul(R, k, w) { let j = R.lastIndexOf(k); if (j < 0) { const sr = [2, 3, 1, 4, 0], nr = Math.ceil(R.length / w); for (let q = 0; q < nr; q++) { const r = q < 5 && nr > 4 && w === 14 ? sr[q] : q; if (R.slice(r * w, r * w + w).every(x => !x)) return r * w; } j = 0; } let b = -1, bd = 1e9; for (let i = 0; i < R.length; i++) if (!R[i]) { const q = Math.abs(i - j) + (i < j ? .5 : 0); if (q < bd) { bd = q; b = i; } } return b; },
  // ---------- poşet ve koli ----------
  posetKap() { return POSET + 12 * this.kd('araba'); },
  yukN() { return say(this.S.yuk?.it); },
  yukVar(d) { const y = this.S.yuk; return y ? Object.keys(y.it).find(k => y.it[k] > 0 && D.ITEMS[k].dep === d) : null; },
  yukKoy(d, i) { const S = this.S, k = this.yukVar(d); if (!k) return 'Elindekiler buraya ait değil'; const R = this.rafla(d); if (i === undefined || i < 0 || R[i]) i = R.indexOf(0); if (i < 0) return `${DEPO[d].ad} dolu`; R[i] = k; S.stock[k] = (S.stock[k] || 0) + 1; if (!--S.yuk.it[k]) delete S.yuk.it[k]; this.addXp(.12); this.emit('sfx', { s:d === 'soguk' ? 'sise' : 'shelf' }); if (!say(S.yuk.it)) { S.yuk = null; this.elle('depo'); this.addXp(4); this.note('Hepsi yerine dizildi.', 'good'); } this.emit('yuk'); return null; },
  koliAl(b) { const S = this.S, e = this.elBos(); if (e) return e; const it = {}; for (const [k, n] of b.list) it[k] = (it[k] || 0) + n; S.boxes = S.boxes.filter(x => x !== b); S.yuk = { t:'koli', it }; this.emit('boxes'); this.emit('yuk'); this.emit('sfx', { s:'shelf' }); return null; },
  yukBirak(x, z) { const S = this.S; if (!S.yuk) return; const y = { id:this.id(), x, z, ...S.yuk }; S.yerde.push(y); this.sonYuk = y; S.yuk = null; this.emit('yuk'); this.emit('sfx', { s:'thud' }); },
  yukAl(id) { const S = this.S, e = this.elBos(), q = S.yerde.find(q => q.id === id); if (e) return e; if (!q) return; S.yerde = S.yerde.filter(x => x !== q); { const { id:_i, x:_x, y:_y, z:_z, q:_q, ...y } = q; S.yuk = y; } this.emit('yuk'); this.emit('sfx', { s:'shelf' }); return null; },
  elBos() { const S = this.S; return S.yuk ? 'Önce elindeki yükü bırak (Q)' : S.elde ? 'Önce elindekini bitir ya da bırak' : S.hands.length ? 'Önce tepsiyi boşalt (Q)' : null; },
  // ---------- eldeki eşya ----------
  al(k, i) { const S = this.S, e = this.elBos(), d = D.ITEMS[k].dep; if (e) return e; if (!((S.hazir?.[k] || 0) + (S.stock[k] || 0))) return 'Kalmamış'; if (i !== undefined && S.raf?.[d]?.[i] === k) S.raf[d][i] = 0; this.alHazir(k); S.elde = { k, v:1 }; this.emit('elde'); this.emit('sfx', { s:D.ITEMS[k].src === 'tea' ? 'tea' : D.ITEMS[k].tip === 'soguk' ? 'sise' : 'shelf' }); return null; },
  yudum() {
    const S = this.S, q = S.elde; if (!q) return; const i = D.ITEMS[q.k]; if (q.v <= 0) return 'Bitti. Çöp kovasına at'; if (i.tip === 'ham') return 'Bunu demlemen gerek'; if (i.tok > i.sivi && S.tok > 97) return 'Karnın tok'; if (i.sivi > i.tok && S.sivi > 97) return 'Susamadın'; const ilk = q.v === 1; q.v = Math.max(0, +(q.v - .25).toFixed(2)); this.doy(i.tok / 4, i.sivi / 4); if (!q.v && i.hiz) this.C().kahve = { d:S.tday, t:S.min + 90 };
    this.emit('sfx', { s:ilk && i.tip === 'soguk' ? 'ac' : i.tip === 'ye' ? 'isir' : 'yudum' }); this.emit('yudum', { k:q.k, v:q.v }); return null;
  },
  geriKoy(d, i) { const S = this.S, q = S.elde; if (!q || q.v < 1 || D.ITEMS[q.k].dep !== d) return 'Buraya konmaz'; const R = this.rafla(d); if (i === undefined || i < 0 || R[i]) i = R.indexOf(0); if (i < 0) return 'Yer yok'; R[i] = q.k; S.stock[q.k] = (S.stock[q.k] || 0) + 1; S.elde = null; this.emit('elde'); this.emit('sfx', { s:'sise' }); return null; },
  tepsiBirak(x, y, z) { const S = this.S, L = S.hands.map((k, i, A) => { const a = i / A.length * 6.28, r = A.length > 1 ? .1 : 0, o = { id:this.id(), k, v:1, x:x + Math.cos(a) * r, y, z:z + Math.sin(a) * r }; S.esya.push(o); return o; }); S.hands = []; this.emit('hands'); return L; },
  eldeBirak(x, y, z) { const S = this.S, q = S.elde; if (!q) return null; const o = { id:this.id(), k:q.k, v:q.v, x, y, z }; S.elde = null; S.esya.push(o); this.emit('elde'); return o; },
  esyaAl(id) { const S = this.S, e = this.elBos(), q = S.esya.find(q => q.id === id); if (e) return e; if (!q) return; S.esya = S.esya.filter(x => x !== q); S.elde = { k:q.k, v:q.v }; this.emit('elde'); this.emit('sfx', { s:'shelf' }); return null; },
  esyaCop(id) { const S = this.S, q = S.esya.find(q => q.id === id); if (!q) return; S.esya = S.esya.filter(x => x !== q); if (!q.v) { S.stats.cleaned++; this.track('clean', 1); this.addXp(2); } this.emit('esya'); this.emit('sfx', { s:'sweep' }); },
  eldeCop() { const S = this.S; if (!S.elde) return; const b = !S.elde.v; S.elde = null; if (b) this.addXp(2); this.emit('elde'); this.emit('sfx', { s:'sweep' }); },
  carpti(id, hiz) { // yere sert çarpan eşya: cam kırılır, açık içecek dökülür
    const S = this.S, q = S.esya.find(q => q.id === id); if (!q || hiz < 2.6) return; const c = CAM.includes(q.k), s = SIVI[q.k] && q.v > 0 && (q.v < 1 || c); if (s) { this.lekele(q.x, q.z, .42, 95, SIVI[q.k]); if (!c) q.v = 0; } if (c && hiz > 3.2) { S.esya = S.esya.filter(x => x !== q); this.lekele(q.x, q.z, .34, 90); if (q.z < -.4) S.litter.push({ id:this.id(), x:q.x, z:q.z, k:'cam', r:0 }); this.emit('sfx', { s:'cam' }); this.emit('esya'); this.emit('litter'); this.note('Bardak kırıldı. Süpürmen gerekecek.', 'bad'); } else if (s) { this.emit('sfx', { s:'splash' }); this.emit('esya'); }
  },
  eldenVer(cid) { const S = this.S, q = S.elde; if (!q || q.v < 1) return false; S.elde = null; S.hands.push(q.k); this.emit('elde'); return this.deliver(cid); },
  // ---------- zemin kiri ----------
  kg() { const S = this.S, n = NX * this.nav.nz; if (!S.kg || S.kg.length !== n) S.kg = new Array(n).fill(0); return S.kg; },
  ulas() { if (!this._ul || this._ul.length !== this.nav.g.length) { const v = this.nav.flood(0, -1); let n = 0; for (let k = 0; k < v.length; k++) { if (v[k] && this.nav.cz(k) > -.2) v[k] = 0; n += v[k]; } this._ul = v; this._un = n; } return this._ul; },
  temiz() { const g = this.kg(), u = this.ulas(); let a = 0; for (let k = 0; k < g.length; k++) if (u[k]) a += g[k]; return cl(100 - a / (Math.max(1, this._un) * 46) * 100, 0, 100); },
  lekele(x, z, r, v, c) { const g = this.kg(), n = this.nav, q = Math.ceil(r / CELL); for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const X = x + i * CELL, Z = z + j * CELL, d = Math.hypot(i, j) * CELL; if (d > r + .1 || Z > -.2 || Math.abs(X) > 5.9 || Z < -this.depth) continue; const k = n.iz(Z) * NX + n.ix(X); g[k] = Math.round(cl(g[k] + v * (1 - d / (r + .15)), 0, 99)); } if (c) { this.S.leke.push([+x.toFixed(2), +z.toFixed(2), c, 1]); if (this.S.leke.length > 14) this.S.leke.shift(); } this.kirD = 1; },
  sabahKiri(ilk) { // gece tozu, ayak izleri, kırıntılar
    this._ul = null; const g = this.kg(), u = this.ulas(), n = this.nav, B = []; for (let i = 0; i < (ilk ? 26 : 19) + this.S.size * 5; i++) B.push([this.R(-5.5, 5.5), this.R(-this.depth + .4, -.4), this.R(.35, 1.3), this.R(25, 80)]); for (let i = 0; i < 6; i++) B.push([this.R(-.8, .8), -.5 - i * .5, .6, 50]);
    for (let k = 0; k < g.length; k++) { if (!u[k]) { g[k] = 0; continue; } const x = n.cx(k), z = n.cz(k); let v = g[k] * .3 + this.R(3, 13); for (const [a, b, r, w] of B) { const d = Math.hypot(x - a, z - b) / r; if (d < 1.6) v += w * Math.exp(-d * d * 1.8); } g[k] = Math.round(cl(v, 0, 99)); } this.kirD = 1;
  },
  supur(x, z, r, guc) { // guc: bu adımda silinecek miktar
    const S = this.S, g = this.kg(), n = this.nav, t0 = this.temiz(); let a = 0; const q = Math.ceil(r / CELL); for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const X = x + i * CELL, Z = z + j * CELL; if (Z > -.12 || Z < -this.depth || Math.abs(X) > 6) continue; const k = n.iz(Z) * NX + n.ix(X), d = Math.hypot(n.cx(k) - x, n.cz(k) - z); if (d > r || !g[k]) continue; const c = Math.min(g[k], guc * (1.25 - d / r * .6)); g[k] = c > g[k] - .8 ? 0 : Math.round((g[k] - c) * 10) / 10; a += c; } for (const l of S.leke) if (Math.hypot(l[0] - x, l[1] - z) < r) l[3] -= guc / 70; S.leke = S.leke.filter(l => l[3] > 0); if (a) { this.kirD = 1; if (t0 < 97 && this.temiz() >= 97) this.piril(); } return a;
  },
  piril() { const S = this.S; for (let k = 0, g = this.kg(); k < g.length; k++) g[k] = 0; S.leke = []; if (S.pirilD === S.tday) return; S.pirilD = S.tday; this.addRep(.8); this.addXp(22); this.C().eff.push({ m:{ mood:3 }, day:S.tday }); this.note('Dükkân pırıl pırıl! Müşteriler bugün daha keyifli.', 'good'); this.emit('sfx', { s:'goal' }); this.emit('piril'); },
  kirli(x, z) { const g = this.kg(), u = this.ulas(), n = this.nav; let b = null, bs = 0; for (let k = 0; k < g.length; k++) { if (!u[k] || g[k] < 6) continue; const X = n.cx(k), Z = n.cz(k), s = (g[k] + (g[k - 1] || 0) + (g[k + 1] || 0) + (g[k - NX] || 0) + (g[k + NX] || 0)) / (Math.hypot(X - x, Z - z) + 1.2); if (s > bs) { bs = s; b = [X, Z]; } } return b; },
  // ---------- robot ----------
  robotlar() { const S = this.S, n = this.acik('robot2') ? 2 : this.acik('robot') ? 1 : 0; S.rob ||= []; while (S.rob.length < n) { const y = YUVA[S.rob.length]; S.rob.push({ x:y[0], z:y[1], h:0, st:'sarj', b:100 }); } S.rob.length = n; return S.rob; },
  robotTick(r, i, dt) {
    const S = this.S, y = YUVA[i], g2 = this.acik('robot2'), sur = v => { if (!r.path?.length) return true; const a = this.walk(r, dt, v); return a; }; r.mv = 0; if (r.st === 'sik') return;
    if (r.st === 'sarj') { r.b = Math.min(100, r.b + dt * 3.2); r.x = y[0]; r.z = y[1]; r.h = 0; if (!r.dur && r.b > 60 && this.temiz() < 93) { r.st = 'gez'; r.path = null; this.emit('sfx', { s:'robot' }); } return; }
    r.b = Math.max(0, r.b - dt * .7); this.supur(r.x, r.z, .36, dt * (g2 ? 190 : 120));
    if (r.st === 'gez' && (r.b < 14 || r.dur)) { r.st = 'don'; r.path = null; }
    if (r.st === 'don') { if (Math.hypot(r.x - y[0], r.z - y[1]) < .45) { r.st = 'sarj'; r.path = null; return; } if (!r.path) r.path = this.nav.path(r.x, r.z, ...y); if (sur(.5)) r.path = null; return; }
    if (!r.path) { const h = this.kirli(r.x, r.z); if (!h) { r.st = 'don'; return; } r.path = this.nav.path(r.x, r.z, ...h); if (!r.path?.length) { this.supur(h[0], h[1], .3, 99); r.path = null; return; } } if (sur(.42)) r.path = null;
    if (!g2) { const l = S.litter.find(l => Math.hypot(l.x - r.x, l.z - r.z) < .3); if (l && r.son !== l.id) { r.son = l.id; if (this.chance(.3)) { r.st = 'sik'; this.note('Robot süpürge çöpe takıldı. Kurtarman gerek.', 'bad'); this.emit('sfx', { s:'bad' }); } } }
  },
  robotKur(i) { const r = this.S.rob[i]; if (!r) return; if (r.st === 'sik') { r.st = 'gez'; r.path = null; this.addXp(3); } else r.dur = r.dur ? 0 : 1; this.emit('sfx', { s:'robot' }); },
});

const demBos = () => [{ s:0, t:0, n:0, a:0 }, { s:0, t:0, n:0, a:0 }];
wrap('ensure', function (o) {
  o(); const S = this.S; S.dem ||= demBos(); S.esya ||= []; S.yerde ||= []; S.leke ||= []; S.yuk ??= null; S.elde ??= null; S.rob ||= [];
  if (!S.v6) { S.v6 = 1; if (S.tday > 1) { S.stock.cayp = Math.max(2, Math.ceil((S.stock.cay || 0) / DEM.n)); S.ag.toptan = 1; } S.stock.cay = 0; }
});
wrap('newGame', function (o, ...a) { o(...a); const S = this.S; S.stock = { cayp:2, su:6, cips:6 }; S.dem = demBos(); S.v6 = 1; S.esya = []; S.yerde = []; S.leke = []; S.yuk = S.elde = null; S.raf = {}; S.kg = null; S.rob = []; this.sabahKiri(true); });
wrap('rebuild', function (o) { o(); this._ul = null; });
wrap('kap', function (o, d) { return DEPO[d] ? o(d) : 1e6; });
wrap('dolu2', function (o, d) { const S = this.S; let n = o(d); for (const y of [S.yuk, ...(S.yerde || [])]) if (y) for (const k in y.it) if (D.ITEMS[k].dep === d) n += y.it[k]; return n; });
wrap('eksik', function (o) { const S = this.S, L = o().filter(x => x[0] !== 'cay'), w = S.boxes.reduce((a, b) => a + b.list.reduce((c, [k, n]) => c + (k === 'cayp' ? n : 0), 0), 0) + (S.yuk?.it.cayp || 0), q = Math.min(this.bos('kuru'), Math.ceil(2 + this.seats.length / 9) - (S.stock.cayp || 0) - w); if (q > 0 && !S.kapali?.cay) L.unshift(['cayp', q]); return L; });
wrap('orderStock', function (o, L) { return this.acik('toptan') || this.has('depocu') ? o(L) : 'Önce ağaçtan “Toptancı anlaşması” açılmalı. Şimdilik Yıldız Market’ten al'; });
P.marketBuy = function (k, n) { const S = this.S; if (S.yuk?.t === 'koli') return 'Elinde koli var, önce onu bırak'; if (S.elde || S.hands.length) return 'Ellerin dolu, poşet taşıyamazsın'; const b = this.posetKap() - this.yukN(); if (n > b) return b ? `Poşetlerde ${b} ürünlük yer kaldı` : 'Poşetler doldu. Götürüp yerleştir'; const e = this.sigar([[k, n]]); if (e) return e; if (!this.pay(Math.round(this.itemCost(k) * n * .85), 'Stok')) return 'Para yetmiyor'; S.yuk ||= { t:'poset', it:{} }; S.yuk.it[k] = (S.yuk.it[k] || 0) + n; this.tut('stock'); this.emit('sfx', { s:'cash' }); this.emit('yuk'); return null; };
wrap('grab', function (o, src) { const S = this.S; if (S.elde || S.yuk) return this.elBos(); const e = o(src); return e === 'Stok bitti' && src === 'tea' && !S.stock.cay ? 'Demli çay yok. Ocakta demle' : e; });
wrap('dropHands', function (o) { const c = this.S.hands.filter(k => k === 'cay').length; o(); if (c && !this.S.dem.some(q => q.s === 4)) this.S.stock.cay = 0; });
wrap('deliver', function (o, id, st) { const c = this.cust(id), it = c?.order?.item, r = o(id, st); if (r && it === 'cay' && this.cayBayat()) { c.mood -= 7; this.emit('float', { id:c.id, txt:'Çay bayatlamış…' }); } return r; });
wrap('dirtiness', function (o) { const S = this.S; return Math.min(100, o() + Math.max(0, 85 - this.temiz()) * .4 + S.esya.filter(q => q.y < .3).length * 2); });
wrap('dawn', function (o, ilk) { const S = this.S; o(ilk); S.stock.cay = 0; S.dem = demBos(); if (S.esya?.length && !ilk) { S.esya = []; } if (!ilk) { S.elde = null; this.sabahKiri(false); } this.emit('dem'); this.emit('esya'); this.emit('elde'); });
wrap('step', function (o, dt) {
  const S = this.S; if (!acikMi(S)) return o(dt); const m0 = S.min; o(dt); if (!acikMi(this.S)) return; this.demTick(dt, Math.max(0, Math.min(5, S.min - m0))); this.robotlar().forEach((r, i) => this.robotTick(r, i, dt)); if (S.phase === 'prep') { for (const s of S.staff) if (s.role === 'cleaner') this.staffTick(s, dt); return; }
  this._iz = (this._iz || 0) + dt; if (this._iz > .5) { const w = S.weather === 'yagmur' || S.weather === 'kar' || S.weather === 'saganak' ? 2.4 : 1, t = this._iz; this._iz = 0; for (const c of S.custs) if (c.mv > .1 && c.z < -.3) this.lekele(c.x, c.z, .3, 3.2 * t * w); }
});
// ---------- çalışanlar: garson çay demler, temizlikçi yeri süpürür ----------
wrap('staffTick', function (o, s, dt) {
  const S = this.S;
  if (s.role === 'waiter') { if (!s.task && (S.stock.cay || 0) < 5 && S.stock.cayp > 0 && this.demYeni() >= 0 && !S.dem.some(q => q.s && q.s < 4) && !S.kapali?.cay) { s.task = { k:'dem' }; s.path = null; s.t = 0; } if (s.task?.k === 'dem') { s.mv = 0; s.act = null; const i = this.demYeni(); if (i < 0 || !(S.stock.cayp > 0)) { s.task = null; return; } if (this.git(s, dt, ...POS.tea)) { s.h = Math.PI / 2; s.act = 'work'; if (this.ugras(s, dt, 3)) { S.stock.cayp--; Object.assign(S.dem[i], { s:3, t:0, n:0, a:0 }); s.task = null; this.emit('dem'); this.emit('sfx', { s:'su' }); } } return; } }
  if (s.role === 'cleaner') { if (!s.task && !S.litter.length && !this.seats.some(p => p.dirt > 30 && !p.cust) && this.temiz() < 84) { const h = this.kirli(s.x, s.z); if (h) { s.task = { k:'sup', x:h[0], z:h[1] }; s.path = null; s.t = 0; } } if (s.task?.k === 'sup') { s.mv = 0; s.act = null; this.supur(s.x, s.z, .6, dt * 110 * this.staffSpeed(s)); if (this.git(s, dt, s.task.x, s.task.z)) { s.act = 'work'; if (this.ugras(s, dt, .5)) { this.supur(s.task.x, s.task.z, .5, 60); s.task = null; s.n = (s.n || 0) + .1; } } return; } }
  return o(s, dt);
});

// ===== Sepet, müzik, görev şartı ve ağaca bağlı kurallar =====
Object.assign(P, {
  gorev(k) { const q = AGAC[k].is; if (!q) return null; const v = Math.min(q[1], Math.floor(this.S.stats[q[0]] || 0)); return { v, n:q[1], t:q[2], ok:v >= q[1] }; },
  atalar(k, S = new Set()) { for (const q of AGAC[k].on || []) if (!S.has(q)) { S.add(q); this.atalar(q, S); } return S; },
  // ---------- sepet ----------
  marketTop(L) { return L.reduce((a, [k, n]) => a + Math.round(this.itemCost(k) * n * .85), 0); },
  marketSepet(L) {
    const S = this.S, t = L.reduce((a, x) => a + x[1], 0); if (!t) return 'Sepet boş'; if (S.yuk?.t === 'koli') return 'Elinde koli var, önce onu bırak'; if (S.elde || S.hands.length) return 'Ellerin dolu, poşet taşıyamazsın'; const b = this.posetKap() - this.yukN(); if (t > b) return `Poşetlere ${b} ürün daha sığar, sepette ${t} var`; const e = this.sigar(L); if (e) return e;
    if (!this.pay(this.marketTop(L), 'Stok')) return 'Para yetmiyor'; S.yuk ||= { t:'poset', it:{} }; for (const [k, n] of L) S.yuk.it[k] = (S.yuk.it[k] || 0) + n; this.tut('stock'); this.emit('sfx', { s:'cash' }); this.emit('yuk'); return null;
  },
  // ---------- müzik ----------
  muzikGuc() { return 1 + .25 * this.kd('hoparlor'); },
  muzikSec(k) { const M = this.S.muz; if (k === 'kapat') M.on = 0; else { M.on = 1; M.k = k; } this.emit('muzik'); },
  muzikMod() { const M = this.S.muz; if (!M?.on || M.k === 'kendi') return null; const m = MUZIK[M.k]?.m, g = this.muzikGuc(), o = {}; for (const k in m) o[k] = 1 + (m[k] - 1) * g; return o; },
});
wrap('neden', function (o, k) { const d = this.dugum(k), g = d.bitti || d.l ? null : this.gorev(k), n = AGAC[k]; if (g && !g.ok && d.lvl && d.bag) return `Görev: ${g.t} (${g.v}/${g.n})`; return o(k); });
wrap('mods2', function (o) { const a = o(), S = this.S; a.push(this.agMod()); const m = this.muzikMod(); if (m) a.push(m); return a; });
wrap('ensure', function (o) {
  const S0 = this.S, eski = S0.ag && !S0.v7 && S0.tday > 1; o(); const S = this.S; S.muz ||= { on:1, k:'lofi', ses:.6 };
  if (!S.v7) { S.v7 = 1; if (eski || S.tday > 1) { for (const k of Object.keys(S.ag)) if (S.ag[k] && AGAC[k]) for (const q of this.atalar(k)) if (!AGAC[q].p) S.ag[q] = 1; for (const k of [...Object.values(UPG_ND), ...Object.values(ROL_ND), 'turnuva']) if (AGAC[k].lvl <= S.lvl + 2 || Object.keys(UPG_ND).some(u => UPG_ND[u] === k && S.upg[u]) || S.staff.some(s => ROL_ND[s.role] === k)) S.ag[k] = 1; delete S.ag.kok; } }
});
wrap('newGame', function (o, ...a) { o(...a); this.S.v7 = 1; this.S.muz = { on:1, k:'lofi', ses:.6 }; });
wrap('acikKol', function (o, r) { return this.acik(ROL_ND[r]) && o(r); });
wrap('acDugum', function (o, k) { const e = o(k); if (!e && Object.values(ROL_ND).includes(k)) this.fillCands(); return e; });
wrap('buyUpg', function (o, k) { const n = UPG_ND[k]; return n && !this.acik(n) ? `Önce ağaçtan “${AGAC[n].ad}” açılmalı` : o(k); });
wrap('planTour', function (o, g) { return this.acik('turnuva') ? o(g) : 'Önce ağaçtan “Turnuva sahnesi” açılmalı'; });
wrap('buyGame', function (o, id) { const g = this.S.games.find(x => x.id === id); if (!g) return o(id); const c = g.cost; g.cost = this.oyunFiyat(g); const e = o(id); g.cost = c; return e; });
P.oyunFiyat = function (g) { return Math.round(g.cost * (1 - .06 * this.kd('lisans')) / 10) * 10; };
wrap('makeJob', function (o, q) { const j = o(q); if (j.pay) { let k = 1; k *= 1 + .04 * this.kd('garanti'); if (j.k === 'topla') k *= 1 + .06 * this.kd('seri'); j.pay = Math.round(j.pay * k / 10) * 10; } return j; });
wrap('jobCap', function (o) { const n = o(); return n && n + this.kd('kurumsal'); });
wrap('handCap', function (o) { return o() + this.kd('cift'); });
wrap('addXp', function (o, n) { const l = this.S.lvl; o(n); for (let i = l + 1; i <= this.S.lvl; i++) this.S.sp += Math.floor(i / 6); });
wrap('legs', function (o) { return o() * this.mod('yuru'); });
wrap('dayEnd', function (o) { if (this.kd('sponsor')) this.earn(180 * this.kd('sponsor'), 'Sponsor', true); o(); });
wrap('robotTick', function (o, r, i, dt) { { const l = this.kd('istasyon'); if (l) r.b = Math.min(100, r.b + dt * l * (r.st === 'sarj' ? 1.06 : .09)); } o(r, i, dt); });
wrap('step', function (o, dt) {
  const S = this.S, t = S.tok, v = S.sivi, T = S.tava?.map(q => [q, q.t]); o(dt); { const l = this.kd('uykusuz') * .05; if (l && this.S === S) { if (S.tok < t) S.tok += (t - S.tok) * l; if (S.sivi < v) S.sivi += (v - S.sivi) * l; } }
  if (T && this.acik('sef')) for (const [q, a] of T) if (a >= 1 && q.t > a && q.t < 1.88) q.t = a + (q.t - a) / (1 + .3 * this.kd('sef'));
});
wrap('lekele', function (o, x, z, r, v, c) { return o(x, z, r, !c && v < 12 ? v * (1 - .13 * this.kd('paspas')) : v, c); });
wrap('supur', function (o, x, z, r, g) { return o(x, z, r === ALET.supurge.r ? r * this.mod('genis') : r, r >= ALET.supurge.r ? g * this.mod('supur') : g); });
wrap('spawn', function (o, ...a) { // kapıdan giren müziği duyar
  const c = o(...a), M = this.S.muz; if (!c || !M?.on || c.kind === 'fix') return c; const g = this.muzikGuc(), q = MUZIK[M.k], v = !q ? 1 : q.sev.includes(c.type) ? 4 : q.sevmez.includes(c.type) ? -3 : 1; c.mood = Math.max(15, Math.min(98, c.mood + (v > 0 ? v * g : v))); if (q && v === 4 && this.chance(.12)) c.mzk = 1; return c;
});
