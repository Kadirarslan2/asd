// Hikâye motoru: sahneleri gününe dizer, seçimleri uygular, sonuçlarını haftalar sonraya bırakır.
import * as D from './data.js';
import { Sim } from './sim.js';
import { KISI, BOLUM, SAHNE, OLAY, SON } from './data12.js';
import './sim11.js';
const P = Sim.prototype, wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { return f.call(this, o.bind(this), ...a); }; }, cl = (v, a, b) => Math.max(a, Math.min(b, v)), r50 = n => Math.round(n / 50) * 50, tl = n => Math.round(n).toLocaleString('tr-TR') + ' ₺', ders = S => S.tutor >= 0 && S.tutor < 100;
const YENI = () => ({ f:{}, q:[], gor:[], m:[], iz:[], rt:{}, bol:0, son:null, bug:[], np:null, tel:null, od:0 }), YERI = [1.85, -1.25];
const REG = id => D.REGULARS.find(r => r.id === id);

Object.assign(P, {
  hkF() { const S = this.S; return { ...S.hk.f, kamera:this.up('cam') > 0 }; },
  hkBayrak(k) { const H = this.S.hk; H.f[k] = 1; if (k === 'hirsizAf') this.hkEkle('af1', 8); if (k === 'hirsizIs') this.hkEkle('is1', 6); },
  hkEkle(k, gun, ek) { const H = this.S.hk; if (!ek && (H.gor.includes(k) || H.q.some(q => q.k === k))) return; H.q.push({ k, d:this.S.tday + gun, ...ek }); },
  hkKisi(k) { if (k?.[0] === '@') { const r = REG(k.slice(1)); return { ad:r.ad, u:'Müdavim', look:r.look, fem:r.look.startsWith('Female'), c:'#8fe0a4', reg:r.id }; } return KISI[k]; },
  // sahnenin bugünkü hâli
  hkSahne(q) {
    const F = this.hkF(), v = x => typeof x === 'function' ? x(F, this) : x; if (q.k === 'olay') { const O = OLAY[q.i], y = t => v(t)?.replaceAll('{ad}', q.ad).replaceAll('{n}', tl(q.n)); return { q, ad:O.ad, kisi:{ ad:q.ad, u:'Mahalleden', look:q.look, fem:q.look.startsWith('Female'), c:'#ffd76b' }, s:[['a', y(O.d)]], c:O.c.map((c, i) => ({ i, t:y(c.t) + (c.p < 0 ? ` (${tl(-c.p * q.n)})` : ''), need:c.p < 0 ? -c.p * q.n : 0 })) }; }
    const N = SAHNE[q.k]; return { q, ad:N.ad, bol:N.bol, kisi:this.hkKisi(N.kim), yer:N.yer, s:v(N.s), c:N.c.map((c, i) => ({ i, t:v(c.t), need:c.need || 0, var:c.var })).filter(c => !c.var || (typeof c.var === 'function' ? c.var(F) : F[c.var])) };
  },
  hkSec(q, i) { // seçimi uygula; dönen: sonuç metni
    const S = this.S, H = S.hk, F0 = H.f, ol = q.k === 'olay', N = ol ? OLAY[q.i] : SAHNE[q.k], c = N.c[i], para = ol && c.p ? Math.round(c.p * q.n) : 0; if (Math.max(c.need || 0, -para) > S.money) return null;
    if (para) para > 0 ? this.earn(para, 'Olaylar', true) : this.pay(-para, 'Olaylar', true); if (c.fx) this.fx(c.fx); for (const b of [].concat(c.b || [])) F0[b] = 1; F0[q.k + '_s'] = i; if (c.m) H.m.push({ m:c.m, son:c.mg ? S.tday + c.mg : 0, ad:ol ? N.ad : N.ad }); for (const [g, k] of c.n || []) this.hkEkle(k, g); if (c.gel) H.q.push({ k:'para', n:Math.round(q.n * c.gel[1]), d:S.tday + c.gel[0], ad:q.ad }); if (c.oz) this.hkOzel(...c.oz);
    if (!ol) H.gor.push(q.k); if (N.bol) H.bol = Math.max(H.bol, N.bol); const r0 = typeof c.r === 'function' ? c.r(this.hkF()) : c.r, r = ol ? r0.replaceAll('{ad}', q.ad) : r0; H.iz.unshift({ g:S.tday, ad:N.ad, kim:ol ? q.ad : this.hkKisi(N.kim).ad, look:ol ? q.look : this.hkKisi(N.kim).look, t:(typeof c.t === 'function' ? c.t(this.hkF()) : c.t).replaceAll('{n}', tl(q.n || 0)), r, bol:N.bol || 0 }); H.iz.length = Math.min(40, H.iz.length); this.addXp(ol ? 12 : 30); this.track('story', 1); if (H.np?.q === q || H.np?.q.k === q.k && !ol) { H.np.st = 'git'; H.np.gl = 1; this.go(H.np, H.np.x > 0 ? 6 : -6, 2); } H.tel = null; H.bug = H.bug.filter(b => b !== q && !(b.k === q.k && b.i === q.i)); this.emit('hk'); return r;
  },
  // ---------- özel sonuçlar ----------
  hkOzel(k, v) {
    const S = this.S, F = S.hk.f, W = S.ws; ({
      borc:() => { S.loan += v; }, haciz:() => { const L = this.pcs.filter(p => p.par?.kasa && !p.cust).slice(0, v); for (const p of L) { delete p.par.kasa; this.parHesap(p); } this.emit('layout'); },
      zar:() => { if (!this.chance(v)) { S.hk.m.push({ m:{ rent:1.08 }, son:0, ad:'Sözleşme' }); } }, zar2:() => { F.zar2 = this.chance(v) ? 1 : 0; if (!F.zar2) { const s = [...S.staff].sort((a, b) => b.skill - a.skill)[0]; if (s) this.fire(s.id); } }, zam:() => { const s = [...S.staff].sort((a, b) => b.skill - a.skill)[0]; if (s) { s.wage = Math.round(s.wage * v); s.xp += 4; } },
      parca:() => { const t = cl(Math.round(1 + S.lvl / 3), 2, 6); F.kacakP = []; for (const s of ['gpu', 'gpu', 'cpu', 'ram', 'ssd', 'psu'].slice(0, v)) { const p = this.mkPart(s, t + (s === 'gpu' ? 1 : 0), 1); W.inv.push(p); F.kacakP.push(p.id); } this.emit('ws'); }, parcasil:() => { const L = F.kacakP || []; W.inv = W.inv.filter(p => !L.includes(p.id)); this.emit('ws'); },
      yalan:() => { F.yalanOk = this.chance(v) ? 1 : 0; if (!F.yalanOk) { this.pay(6000, 'Cezalar', true); this.addRep(-7); this.hkOzel('parcasil'); } else S.hk.m.push({ m:{ polis:.85 }, son:0, ad:'Karakolun defteri' }); }, yayin:() => { const iyi = S.rep > 45 && this.dirtiness() < 45; F.yayinIyi = iyi ? 1 : 0; this.addRep(iyi ? 9 : 2); S.hk.m.push({ m:{ spawn:iyi ? 1.18 : 1.05 }, son:S.tday + 14, ad:'Selin’in videosu' }); },
      kupa:() => { F.kupaT = v; }, kupason:() => { if (F.kupaWin) { this.addRep(12); this.earn(15000, 'Mahalle Kupası', true); S.hk.m.push({ m:{ spawn:1.08 }, son:0, ad:'Mahalle Kupası' }); } else { this.addRep(5); this.addXp(150); } },
      son:() => { S.hk.son = v; S.hk.bol = 10; this.emit('hkson', { k:v }); }, isci:() => { const k = { id:this.id(), name:'Kaan', look:'Male_Adult_11', role:v, trait:Object.keys(D.TRAITS)[0], skill:3, xp:0, wage:180 }; S.cands.push(k); if (S.staff.length < this.staffCap()) this.hire(k.id); },
      ikincison:() => { if (F.sansIyi) S.hk.m.push({ m:{ gece:.35, thief:.8 }, son:0, ad:'Gece bekçisi' }); else { const n = Math.round(Math.min(3000, Math.max(0, S.money) * .12)); if (n) this.pay(n, 'Hırsızlık', true); this.hkEkle('zarf', 40); } }, yorul:() => this.dinc(-v), kirlet:() => { for (let i = 0; i < 9; i++) this.lekele?.(this.R(-4, 4), this.R(-5, -1), .8, 45); this.emit('kir'); }, yipran:() => { for (const p of this.pcs) p.cond = Math.max(35, p.cond - v); },
      melispay:() => { if (F.melisortak) this.earn(48000, 'Oyun payı', true); else this.earn(5000, 'Olaylar', true); this.addRep(3); },
      sabotaj:() => {}, final:() => { const g = .3 + S.rep / 260 + (F.kupaT === 'para' ? .28 : 0) + (F.denizhami ? .12 : 0) + (F.madalya ? .08 : 0) + (F.ecekoc || (S.regs.ece || 0) >= 3 ? .12 : 0) + ((S.regs.koray || 0) >= 3 ? .06 : 0) + ((S.regs.cem || 0) >= 3 ? .05 : 0); F.kupaWin = this.chance(cl(g, .25, .93)) ? 1 : 0; }, ikincisans:() => { F.sansIyi = this.chance(.62) ? 1 : 0; },
    })[k]?.();
  },
  // ---------- sabah: bugünün sahneleri ----------
  hkGun() {
    const S = this.S, H = S.hk; H.np = H.tel = null; H.m = H.m.filter(m => !m.son || m.son >= S.tday); if (ders(S)) return; if (S.tday >= 4 && !H.gor.includes('k1')) this.hkEkle('k1', 0); for (const r of D.REGULARS) if ((S.regs[r.id] || 0) >= r.steps.length) { if (H.rt[r.id] === undefined) H.rt[r.id] = S.tday + 6 + Math.floor(this.rnd() * 7); if (S.tday >= H.rt[r.id]) this.hkEkle('r_' + r.id, 0); }
    for (const q of H.q.filter(q => q.k === 'para' && q.d <= S.tday)) { this.earn(q.n, 'Olaylar', true); this.note(`${q.ad} parayı geri getirdi: ${tl(q.n)}`, 'good'); } H.q = H.q.filter(q => q.k !== 'para' || q.d > S.tday); for (const b of H.bug) if (!H.q.includes(b)) H.q.push({ ...b, d:S.tday }); H.bug = [];
    const L = H.q.filter(q => q.d <= S.tday && SAHNE[q.k]?.yer !== 'e').sort((a, b) => (SAHNE[b.k]?.bol ? 1 : 0) - (SAHNE[a.k]?.bol ? 1 : 0) || a.d - b.d), d = L.find(q => q.k === 'olay' || SAHNE[q.k].yer === 'd'), t = L.find(q => SAHNE[q.k]?.yer === 't'); for (const q of [d, t]) if (q) { q.at = this.R(620, 1020); H.bug.push(q); H.q = H.q.filter(x => x !== q); }
    if (!d && S.tday > 4 && S.tday - H.od > 1 && this.chance(.55)) { H.od = S.tday; const U = OLAY.map((o, i) => i).filter(i => !(H.on || []).includes(i) && (!OLAY[i].kos || OLAY[i].kos(this))), i = this.pick(U.length ? U : [0]), fem = this.chance(.5); (H.on ||= []).push(i); if (H.on.length > 9) H.on.shift(); H.bug.push({ k:'olay', i, ad:`${this.pick(fem ? D.F_NAMES : D.M_NAMES)} ${this.pick(D.SURNAMES)}`, look:this.pick(fem ? D.F_LOOKS : D.M_LOOKS), n:r50((350 + S.lvl * 130) * this.R(.7, 1.4)), at:this.R(640, 1080) }); }
    if (H.bug.some(q => q.k === 'k7')) { S.net = false; S.litter.push(...[0, 1].map(i => ({ id:this.id(), x:-.4 + i * .6, z:-.8, k:1, r:i }))); this.note('Sabah kapıda cam kırıkları var, internet de gelmiyor…', 'bad'); }
  },
  hkGece() { const S = this.S, H = S.hk; return H.q.find(q => q.d <= S.tday && SAHNE[q.k]?.yer === 'e'); },
  hkGeceAl(q) { this.S.hk.q = this.S.hk.q.filter(x => x !== q); this.S.hk.bug.push(q); },
  hkTick(dt) {
    const S = this.S, H = S.hk; if (!H) return; const n = H.np; if (n) { n.mv = 0; if (n.st === 'gel') { if (this.walk(n, dt, 1.25)) { n.st = 'bekle'; n.h = Math.PI / 2; } } else if (n.st === 'git' && (this.walk(n, dt, 1.3) || n.z > 1.9)) H.np = null; if (n.st === 'bekle' && S.phase === 'closing') { n.st = 'git'; this.go(n, 6, 2); } }
    if (S.phase !== 'open' || S.event) return; for (const q of H.bug) { if (q.bas || S.min < q.at) continue; const yer = q.k === 'olay' ? 'd' : SAHNE[q.k].yer; if (yer === 'd') { if (H.np) continue; q.bas = 1; const K = q.k === 'olay' ? { ad:q.ad, look:q.look } : this.hkKisi(SAHNE[q.k].kim); if (SAHNE[q.k]?.oz0) this.hkOzel(SAHNE[q.k].oz0[0]); H.np = { id:'np', q, look:K.look, ad:K.ad, x:0, z:1.9, h:Math.PI, mv:0, sp:1.2, st:'gel', side:1 }; this.go(H.np, ...YERI); this.emit('hknp', { ad:K.ad }); this.note(`${K.ad} seninle konuşmak istiyor.`, 'good'); this.emit('sfx', { s:'bell' }); } else if (yer === 't' && !H.tel) { q.bas = 1; H.tel = { q, t:40 }; this.emit('telefon'); } }
    if (H.tel && !H.tel.ac) { H.tel.t -= dt; if (H.tel.t <= 0) { const q = H.tel.q; H.tel = null; q.bas = 0; q.at = S.min + 160; this.emit('telefonbit'); } }
  },
});
wrap('ensure', function (o) { o(); const S = this.S; if (!S.hk) { S.hk = YENI(); for (const r of D.REGULARS) if ((S.regs[r.id] || 0) >= r.steps.length) S.hk.rt[r.id] = S.tday + 3 + Math.floor(this.rnd() * 14); } S.hk.np = S.hk.tel = null; for (const q of S.hk.bug) q.bas = 0; });
wrap('newGame', function (o, ...a) { o(...a); this.S.hk = YENI(); });
wrap('dawn', function (o, f) { o(f); if (this.S.hk) this.hkGun(); });
wrap('step', function (o, dt) { o(dt); const S = this.S; if (S?.hk && (S.phase === 'open' || S.phase === 'closing')) this.hkTick(dt); });
wrap('mods2', function (o) { const a = o(); for (const m of this.S.hk?.m || []) a.push(m.m); return a; });
wrap('choose', function (o, src, i, cid) { const r = o(src, i, cid); if (r && src.reg) this.S.hk.f[`r_${src.reg.id}_${src.step}`] = i; return r; });
export { BOLUM, SAHNE, SON, KISI };
