// Ev, uyku, dinçlik ve gece hırsızlığı kuralları. Ekrandan bağımsızdır.
import * as D from './data.js';
import { Sim } from './sim.js';
import { PSL, SIRA9 } from './data9.js';
import { ESYA, UYKU, ESNE, RUYA, TV, GUV, SIG, SIGU, HYUZ, LAKAP, HLAF } from './data10.js';
import './sim9.js';
import './kacak.js';
const P = Sim.prototype, wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { return f.call(this, o.bind(this), ...a); }; }, cl = (v, a, b) => Math.max(a, Math.min(b, v)), r10 = n => Math.round(n / 10) * 10, ders = S => S.tutor >= 0 && S.tutor < 100, tl = n => Math.round(n).toLocaleString('tr-TR') + ' ₺', uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const YENI = () => ({ lv:{ yatak:0, salon:0, mutfak:0, banyo:0, calisma:0, dekor:0 }, z:'acikmese', d:'keten', ac:{ z:['acikmese'], d:['keten'] }, y:{}, n:0 }), HR = () => ({ lv:{ kilit:0, kepenk:0, alarm:0, sigorta:0 }, son:0, n:0, vaka:null, canli:null, yak:0, cal:0, geri:0, ars:[] });

Object.assign(P, {
  // ---------- dinçlik ----------
  uykuHal() { const u = this.S.uy ?? 80; return u >= 30 ? 0 : u >= 12 ? 1 : 2; },
  uykuAd() { const u = this.S.uy ?? 80; return UYKU.find(q => u >= q[0]); },
  dinc(n) { const S = this.S, a = this.uykuHal(); S.uy = cl((S.uy ?? 80) + n, 0, 100); return this.uykuHal() - a; },
  konfor() { const l = this.S.evd.lv; return Object.values(l).reduce((a, b) => a + b, 0); },
  uykuKaz(yer) { const l = this.S.evd.lv; return yer === 'dk' ? 40 : 64 + l.yatak * 8 + l.dekor; },
  // ---------- ev işleri: her biri gece ya da sabah bir kez ----------
  evYap(k) { const y = this.S.evd.y; return y[k] === this.S.tday * 2 + (this.S.phase === 'summary' ? 1 : 0); },
  evIsle(k) {
    const S = this.S, E = S.evd, l = E.lv, gec = S.phase === 'summary'; if (this.evYap(k)) return { e:{ dus:'Daha yeni duş aldın', tv:'Bu akşamlık yeter, gözün yoruldu', yemek:'Karnın tok', kahve:'Bir fincan yeter', ders:'Bu akşam çalıştın, dinlen' }[k] }; const D2 = () => { E.y[k] = S.tday * 2 + (gec ? 1 : 0); };
    if (k === 'dus') { D2(); const n = 5 + [0, 2, 4, 7, 10][l.banyo]; this.dinc(n); if (!gec || l.banyo > 2) S.buffs.push({ k:'mood', v:1 + l.banyo, until:1e6 }); this.emit('sfx', { s:'su' }); return { t:`Duş iyi geldi: +${n} dinçlik` }; }
    if (k === 'tv') { D2(); const n = 3 + l.salon * 2; this.dinc(n); this.addXp(4 + l.salon * 3); return { t:`${this.pick(TV)} +${n} dinçlik` }; }
    if (k === 'yemek') { const c = 30 + l.mutfak * 15; if (S.tok > 96) return { e:'Karnın tok' }; if (!this.pay(c, 'Ev gideri')) return { e:'Dolap boş, para da yok' }; D2(); this.doy(45 + l.mutfak * 12, 30 + l.mutfak * 8); if (!gec && l.mutfak > 1) this.dinc(4 + l.mutfak * 2); this.emit('sfx', { s:'ye' }); return { t:gec ? 'Sıcak bir akşam yemeği yedin' : 'Kahvaltı tamam, güne tok başlıyorsun' }; }
    if (k === 'kahve') { if (l.mutfak < 4 && this.has2 !== 1 && l.mutfak < 1) return { e:'Evde kahve yapacak ocağın yok' }; D2(); const n = l.mutfak > 3 ? 12 : 6; this.dinc(n); this.doy(0, 12); this.emit('sfx', { s:'ic' }); return { t:`Kahve hazır: +${n} dinçlik` }; }
    if (k === 'ders') { if (!gec) return { e:'Sabah telaşında ders olmaz, akşama bırak' }; if (S.uy < 14) return { e:'Gözlerin kapanıyor, önce uyu' }; D2(); const n = Math.round((24 + S.lvl * 4) * [1, 1.1, 1.25, 1.45, 1.7][l.calisma]); this.dinc(-7); this.addXp(n); this.emit('sfx', { s:'ok' }); return { t:`İşletme dersi izledin: +${n} tecrübe, −7 dinçlik` }; }
    return {};
  },
  evAl(k) { const E = this.S.evd, l = E.lv[k], q = ESYA[k].l[l + 1]; if (!q) return 'En iyisi zaten sende'; if (!this.pay(q[1], 'Ev')) return 'Para yetmiyor'; E.lv[k]++; this.addXp(20 + l * 15); this.emit('ev', { k }); this.emit('sfx', { s:'upgrade' }); return null; },
  evDoku(t, id) { const E = this.S.evd, L = t === 'z' ? D.FLOORS : D.WALLS, q = L[id]; if (!q) return 'Yok'; if (!E.ac[t].includes(id)) { const c = Math.round(q.cost * .6); if (!this.pay(c, 'Ev')) return 'Para yetmiyor'; E.ac[t].push(id); } E[t] = id; this.emit('evdoku'); this.emit('sfx', { s:'place' }); return null; },
  guvAl(k) { const H = this.S.hr, l = H.lv[k], q = GUV[k].l[l + 1]; if (!q) return 'En iyisi takılı'; if (!this.pay(q[1], 'Güvenlik')) return 'Para yetmiyor'; H.lv[k]++; this.addXp(15 + l * 20); this.emit('guv', { k }); this.emit('sfx', { s:'upgrade' }); return null; },
  sekerle() { const S = this.S; if (S.phase === 'open') { if (S.evd.ses === S.tday) return 'Bugün bir kez kestirdin'; S.evd.ses = S.tday; this.C().skip = 55; this.dinc(22); return null; } return 'Şimdi kestirecek vakit değil'; },
  // ---------- gece: nerede uyudun ----------
  uyu(yer) { // dönen: null (sabah oldu) ya da 'alarm' (hırsız içeride, karar ver)
    const S = this.S; if (S.phase !== 'summary') return null; S.gece = null; const r = this.hirsizZari(yer); if (r === 'alarm') return r; this.sabah(yer); return null;
  },
  sabah(yer, kes = 0) { const S = this.S, n = this.uykuKaz(yer) - kes; S.evd.n += yer === 'ev' ? 1 : 0; S.evd.son = yer; const once = S.uy; this.nextDay(); S.uy = cl(once + n, 0, 100); S.evd.ruya = this.pick(RUYA); if (yer === 'ev' && S.evd.lv.yatak > 3) S.uy = cl(S.uy + 6, 0, 100); this.emit('sabah', { yer }); },
  // ---------- gece hırsızlığı ----------
  servet() { const S = this.S; return Math.max(0, S.money) + this.pcs.reduce((a, p) => a + SIRA9.reduce((b, s) => b + (p.par?.[s] ? this.parDeger({ ...p.par[s], s }) : 0), 0), 0); },
  geceRisk(yer) {
    const S = this.S, H = S.hr, L = H.lv; if (ders(S) || S.tday < 6 || yer === 'dk') return 0; const ara = S.tday - H.son; if (H.son && ara < 5) return 0;
    return cl(.05 + this.servet() / 1.4e6 + Math.min(.05, ara * .004), .05, .24) * [1, .72, .5, .34][L.kilit] * [1, .65, .42][L.kepenk] * [1, .85, .72][L.alarm] * (1 - .1 * this.up('cam')) * (this.has('security') ? .6 : 1) * this.mod('gece') * (S.diff === 'zor' ? 1.25 : S.diff === 'rahat' ? .6 : 1);
  },
  hirsizZari(yer) { const S = this.S; if (!S.hr || !this.chance(this.geceRisk(yer))) return null; this.hirsizKur(); if (S.hr.lv.alarm > 0) { S.gece = 'alarm'; return 'alarm'; } this.hirsizBitir('sessiz'); return null; },
  hirsizKur() { // ne çalacağını önceden planlar: yol boyunca sırayla toplar
    const S = this.S, H = S.hr, look = this.pick(HYUZ), ad = this.pick(LAKAP.filter(a => !H.ars.some(q => q.ad === a && q.yak))) || 'Tilki Vedat', L = [], n = 2 + Math.min(3, Math.floor(S.tday / 12)) + (this.chance(.4) ? 1 : 0);
    const pc = this.pcs.filter(p => p.par?.kasa && p.par?.mon).sort((a, b) => b.tier - a.tier); for (const p of pc.slice(0, n)) { const s = this.pick(['mon', 'kasa', 'mon', 'kul', 'klav']); if (p.par[s]) { const a = this.seat(p); L.push({ k:'par', id:p.id, s, x:a.x, z:a.z }); } }
    L.splice(1, 0, { k:'kasa', x:3.35, z:-2.4, n:r10(cl(S.money * this.R(.06, .13), 0, 1500 + S.lvl * 900)) }); if (Object.values(S.stock).some(v => v > 3)) L.push({ k:'stok', x:5, z:-3.3 });
    H.son = S.tday; H.n++; H.canli = { id:this.id(), ad, look, L, i:0, x:0, z:-.6, h:0, mv:0, st:'ara', t:1.2, al:[], bk:0 }; return H.canli;
  },
  hirsizAl(c) { // sıradaki hedefi çantaya atar
    const S = this.S, q = c.L[c.i++]; if (!q) return; if (q.k === 'par') { const p = this.place(q.id), m = p?.par?.[q.s]; if (m) { delete p.par[q.s]; this.parHesap(p); c.al.push({ k:'par', id:q.id, m:{ ...m, s:q.s }, d:this.parDeger({ ...m, s:q.s }) }); this.emit('layout'); } }
    else if (q.k === 'kasa') { const n = Math.min(q.n, Math.max(0, S.money)); if (n > 0) { S.money -= n; S.ledger.Hırsızlık = (S.ledger.Hırsızlık || 0) - n; c.al.push({ k:'para', n, d:n }); this.emit('money', { n:-n }); } }
    else { const l = [], K = Object.entries(S.stock).filter(x => x[1] > 3 && x[0] !== 'cay').slice(0, 3); let d = 0; for (const [k, v] of K) { const n = Math.floor(v * .5); S.stock[k] -= n; l.push([k, n]); d += n * this.itemCost(k); } if (l.length) c.al.push({ k:'stok', l, d:Math.round(d) }); this.emit('stok'); }
  },
  zarar(c) { return c.al.reduce((a, q) => a + q.d, 0); },
  zararL(c) { return c.al.map(q => q.k === 'par' ? `${PSL[q.m.s].ad} (${this.pcs.findIndex(p => p.id === q.id) + 1}. masa)` : q.k === 'para' ? `kasadan ${tl(q.n)}` : `${q.l.reduce((a, x) => a + x[1], 0)} parça yiyecek içecek`); },
  hirsizGeri(c, yol) { // mallar sahibine döner
    const S = this.S; for (const q of c.al) { if (q.k === 'par') { const p = this.place(q.id), { s, ...m } = q.m; if (p && !p.par[s] && yol !== 'kargo') { p.par[s] = m; this.parHesap(p); } else this.kargola([{ ...q.m, ik:1 }], 30); } else if (q.k === 'para') this.earn(q.n, 'Geri gelen', true); else for (const [k, n] of q.l) S.stock[k] = (S.stock[k] || 0) + n; } S.hr.geri += this.zarar(c); c.al = []; this.emit('layout'); this.emit('stok');
  },
  // nasıl: 'sessiz' sabah öğrendin | 'uyu' alarma aldırmadın | 'polis' | 'kacti' canlı kovalamadan kaçtı | 'yakala' elinle yakaladın | 'birak' | 'is'
  hirsizBitir(how) {
    const S = this.S, H = S.hr, c = H.canli; if (!c) return null; const kamera = this.up('cam') > 0; if (how === 'sessiz') while (c.i < c.L.length) this.hirsizAl(c); if (how === 'uyu') { const n = Math.ceil(c.L.length * .5); while (c.i < n) this.hirsizAl(c); }
    H.canli = null; const d = this.zarar(c); if (['yakala', 'birak', 'is'].includes(how)) { this.hirsizGeri(c); H.yak++; S.stats.hirsiz = (S.stats.hirsiz || 0) + 1; H.ars.unshift({ ad:c.ad, look:c.look, g:S.tday, yak:1 }); H.ars.length = Math.min(8, H.ars.length); if (how === 'yakala') { this.addRep(3); this.addXp(80); this.earn(1200 + S.lvl * 90, 'Yakalama ödülü', true); } else if (how === 'birak') { this.addRep(1); this.addXp(45); this.hkBayrak?.('hirsizAf'); } else { this.addXp(45); this.hkBayrak?.('hirsizIs'); } return { d, ok:1 }; }
    if (how === 'polis') { const p = [0, .45, .75][H.lv.alarm] + (this.mod('polis') - 1); const n = Math.min(c.L.length, 1 + (this.chance(.5) ? 1 : 0)); while (c.i < n) this.hirsizAl(c); if (this.chance(p)) { const z = this.zarar(c); this.hirsizGeri(c); H.yak++; H.ars.unshift({ ad:c.ad, look:c.look, g:S.tday, yak:1 }); this.addRep(1.5); this.addXp(40); return { ok:1, d:z }; } }
    const top = this.zarar(c); if (!top) return { d:0, ok:0 }; H.cal += top; const sg = Math.round(top * SIG[H.lv.sigorta]); if (sg) this.earn(sg, 'Sigorta', true); const mumk = HYUZ.filter(l => l !== c.look), yz = [c.look]; while (yz.length < 4) { const l = this.pick(mumk); if (!yz.includes(l)) yz.push(l); } yz.sort(() => this.rnd() - .5);
    H.vaka = { ad:c.ad, look:c.look, al:c.al, L:this.zararL(c), d:top, sg, g:S.tday + 1, yz, kam:kamera ? this.up('cam') : 0, yol:c.L.map(q => [q.x, q.z]), st:'acik' }; if (how !== 'kacti') S.litter.push(...[0, 1, 2].map(i => ({ id:this.id(), x:-.5 + i * .45, z:-.75 - (i % 2) * .3, k:6, r:i }))); this.addRep(-.5); return { d:top, sg, ok:0 };
  },
  teshis(look) { // kamera kaydından yüzü seç
    const S = this.S, v = S.hr.vaka; if (!v || v.st !== 'acik') return null; if (look === v.look) { v.st = 'bulundu'; v.gel = S.tday + 1; this.addXp(60); this.addRep(1.5); S.hr.yak++; S.hr.ars.unshift({ ad:v.ad, look:v.look, g:S.tday, yak:1 }); S.hr.ars.length = Math.min(8, S.hr.ars.length); this.note('Doğru kişi! Karakol bu gece kapısını çalacak, malların yarın gelir.', 'good'); return true; } v.st = 'kacti'; v.yan = look; this.addRep(-1); this.note('Yanlış kişi. Komiser: “Adamın o gece nöbetteymiş.” Hırsız kaçtı.', 'bad'); return false;
  },
  ihbar() { const v = this.S.hr.vaka; if (!v || v.st !== 'acik') return null; const ok = this.chance(.16 + (this.mod('polis') - 1)); v.st = ok ? 'bulundu' : 'kacti'; if (ok) v.gel = this.S.tday + 2; return ok; },
  // ---------- canlı kovalamada hırsızın hareketi ----------
  hirsizTick(dt, oy, isik) { // oy: oyuncu konumu; dönen: 'kac' fark etti, 'cikti' işini bitirip çıktı
    const c = this.S.hr?.canli; if (!c || c.st !== 'ara') return null; c.mv = 0; c.t -= dt; if (oy) { const d = uz(c, oy), g = isik ? Math.cos(Math.atan2(c.x - oy.x, c.z - oy.z) - (oy.yaw + Math.PI)) : 0; c.bk += (d < 1.6 ? 1.6 : d < 7 && g > .9 ? .9 : d < 3.6 && oy.spd > 3 ? .8 : -.2) * dt; c.bk = Math.max(0, c.bk); if (c.bk > 1) { c.st = 'kac'; return 'kac'; } }
    const q = c.L[c.i], h = q || { x:0, z:-.3 }; if (!c.path) c.path = this.nav.path?.(c.x, c.z, h.x, h.z) || [[h.x, h.z]]; const w = c.path[0]; if (w) { const x = w[0] ?? w.x, z = w[1] ?? w.z, dx = x - c.x, dz = z - c.z, l = Math.hypot(dx, dz); if (l < .06) c.path.shift(); else { const v = 1.25; c.h = Math.atan2(dx, dz); const s = Math.min(l, v * dt); c.x += dx / l * s; c.z += dz / l * s; c.mv = v; c.t = 2.6; } return null; }
    if (!q) return 'cikti'; c.is = 1; if (c.t <= 0) { this.hirsizAl(c); c.path = null; c.is = 0; c.t = 2.6; this.emit('sfx', { s:'tak' }); } return null;
  },
  hirsizKos() { // fark etti: artık bir kaçak gibi davranır, yakalanabilir
    const S = this.S, c = S.hr.canli, id = this.id(); c.st = 'kos'; c.cid = id; S.custs.push({ id, hr:1, look:c.look, fem:false, name:c.ad, type:'gececi', x:c.x, z:c.z, h:c.h, sp:1.6, mood:10, side:this.chance(.5) ? 1 : -1, state:'play', st:null, mins:0, left:0, mv:0 }); const k = this.cust(id); Object.assign(k, { state:'flee', fz:'kac', kt:0, dis:0, ur:0, gu:0, hz:.9, thief:true, yon:k.side, zor:cl(.95 + this.rnd() * .3 + S.lvl * .01, .95, 1.4), borc:this.zarar(c) || 500, bos:false }); this.go(k, k.yon * 2.2, 2); this.soz(k, 'urk'); this.emit('sfx', { s:'alarm' }); return k;
  },
});

// ---------- bağlantılar ----------
wrap('ensure', function (o) { o(); const S = this.S; S.uy ??= 82; S.evd ||= YENI(); for (const k in ESYA) S.evd.lv[k] ??= 0; S.hr ||= HR(); for (const k in GUV) S.hr.lv[k] ??= 0; if (S.hr.canli) { S.hr.canli = null; S.gece = S.phase === 'summary' ? 'ev' : null; S.custs = S.custs.filter(c => !c.hr); } });
wrap('newGame', function (o, ...a) { o(...a); const S = this.S; S.uy = 88; S.evd = YENI(); S.hr = HR(); S.gece = null; });
wrap('openBranch', function (o, k) { o(k); const H = this.S.hr, sg = H.lv.sigorta; H.lv = { kilit:0, kepenk:0, alarm:0, sigorta:sg }; H.vaka = H.canli = null; H.son = this.S.tday; });
wrap('legs', function (o) { const u = this.S.uy ?? 80; return o() * [1, .9, .72][this.uykuHal()] * (u > 85 ? 1.05 : 1); });
wrap('handSpeed', function (o) { return o() * [1, 1.14, 1.4][this.uykuHal()]; });
wrap('mods2', function (o) { const a = o(), E = this.S.evd; if (E) a.push({ xp:1 + [0, 0, .02, .04, .07][E.lv.dekor] }); return a; });
wrap('step', function (o, dt) {
  const S = this.S, m0 = S?.min; o(dt); if (!S || S.phase !== 'open' && S.phase !== 'closing' || ders(S)) return; const dm = S.min - m0; if (!(dm > 0)) return; const f = this.dinc(-dm * .084); this._es = (this._es || 0) - dm; if (f > 0) { this.note(this.uykuHal() > 1 ? 'Uykusuzluktan ayakta duramıyorsun. Kahve iç ya da evinde biraz kestir.' : 'Uykun geldi: yavaşlıyorsun. Kahve, enerji içeceği ya da kısa bir uyku iyi gelir.', 'bad'); this.emit('esne'); this._es = 90; } else if (this.uykuHal() && this._es < 0) { this._es = this.uykuHal() > 1 ? 55 : 110; this.emit('esne'); this.note(this.pick(ESNE)); }
});
wrap('ye', function (o, k) { const e = o(k); if (!e) this.uyar10(k); return e; });
wrap('yudum', function (o, ...a) { const q = this.S.elde, k = q?.k, v = q?.v, r = o(...a); if (k && !r && v === 1) this.uyar10(k); return r; });
P.uyar10 = function (k) { const n = { kahve:15, enerji:17, cay:4, kola:5, buzlu:9 }[k]; if (n) { const h = this.uykuHal(); this.dinc(n); if (h) this.note(`Gözün açıldı: +${n} dinçlik`, 'good'); } };
wrap('dayEnd2', function (o) { o(); const H = this.S.hr; if (H?.lv.sigorta) this.pay(SIGU[H.lv.sigorta], 'Sigorta', true); });
wrap('dawn', function (o, f) {
  o(f); const S = this.S, v = S.hr?.vaka; if (!v) return; if (v.st === 'bulundu' && S.tday >= v.gel) { const c = { al:v.al }; if (v.sg) this.pay(v.sg, 'Sigorta', true); this.hirsizGeri(c, 'kargo'); this.note(`${v.ad} yakalandı. Çalınanlar geri geldi${v.sg ? ', sigortanın ödediği iade edildi' : ''}.`, 'good'); S.hr.vaka = null; } else if (v.st === 'kacti' || S.tday > v.g + 4) { if (v.st === 'acik') this.note('Hırsızlık dosyası kapandı: vaktinde teşhis edilmedi.', 'bad'); S.hr.vaka = null; }
});
// çalınan parça pazara düşebilir: yarı fiyatına geri alırsın
wrap('pazarKur', function (o, ...a) { const r = o(...a), S = this.S, v = S.hr?.vaka, L = S.pz?.L; if (!L || !v) return r; const q = v.al.find(q => q.k === 'par' && !q.pz); if (q && L.length) { q.pz = 1; const y = this.pick(L), f = r10(q.d * .45); y.q = { ...q.m, ik:1, cal:1 }; y.f = f; y.n = this.parFiyat(q.m); y.nd = 0; this.note('Pazarda dolaşan biri aradı: “Tezgâhlardan birinde senin parçana benzeyen bir şey gördüm.”'); } return r; });
// hırsızı yakalayınca çıkan seçenekler
wrap('kacSec', function (o, c) { return c.hr ? [['polis', 'Polise teslim et', `Mallar yerine döner, ${tl(1200 + this.S.lvl * 90)} ödül ve itibar`], ['birak', 'Malları al, bırak gitsin', 'Bir daha buraya girmez. Belki bir gün işine yarar'], ['is', '“Elin iş tutuyor, gel yanımda çalış”', 'Riskli. Sonunu zaman gösterir']] : o(c); });
wrap('kacKarar', function (o, id, k) { const c = this.cust(id); if (!c?.hr) return o(id, k); this.S.custs = this.S.custs.filter(x => x !== c); const r = this.hirsizBitir(k === 'polis' ? 'yakala' : k); this.emit('hirsizson', { how:k, r, ad:c.name }); return 0; });
wrap('kacti', function (o, c) { if (!c.hr) return o(c); c.gone = true; this.S.custs = this.S.custs.filter(x => x !== c); const r = this.hirsizBitir('kacti'); this.emit('hirsizson', { how:'kacti', r, ad:c.name }); });
export { ders };
