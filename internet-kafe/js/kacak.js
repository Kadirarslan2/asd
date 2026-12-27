// Ödemeden kaçanlar: sıvışma, kovalama, boğuşma, tahsilat, kara liste ve güvenlik görevlisi. Ekrandan bağımsızdır.
import * as D from './data.js';
import { Sim, POS } from './sim.js';
import './sim8.js';
const P = Sim.prototype, wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { return f.call(this, o.bind(this), ...a); }; }, cl = (v, a, b) => Math.max(a, Math.min(b, v)), r5 = v => Math.max(5, Math.round(v / 5) * 5), uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const EGIL = { gececi:1.5, ogrenci:1.35, espor:1.1, beyaz:.5, emekli:.25 }, SON = 44; // kaldırımın ucu
const LAF = {
  urk:['Eyvah, gördü!', 'Tabana kuvvet!', 'Yakalayamazsın!', 'Koş koş koş!'], dus:['Ahh!', 'Dizim!', 'Bu neydi ya!'], kurtul:['Bırak ya!', 'Hadi bana eyvallah!', 'Yavaşsın abi!'], ode:['Tamam abi, veriyorum!', 'Şaka yapıyordum ya…', 'Al, helal et.'], cay:['Güvenlik bakıyor… ödeyeyim bari.', 'Bu adam beni gördü, öde çık.'], pesin:['Tamam, peşin vereyim.', 'Ne var yani, al paranı.'], borc:['Haklısın abi, unutmuşum.', 'Al borcumu, kapansın.'], is:['Tamam, temizlerim abi…', 'Süpürge nerede?'],
};

Object.assign(P, {
  // ---------- kim kaçar ----------
  kacOlas(c) {
    const S = this.S, m = this.mod('thief'); if (S.tday < 2 || !m) return 0; const r = S.price * this.mod('price') / this.fairMul(), g = this.has('security'); // pahalı dükkândan, puanı düşük dükkândan daha çok kaçılır
    let p = .075 * (EGIL[c.type] ?? 1) * m * (1 - .25 * this.up('cam')) * (g ? .7 : 1) * cl(.55 + r * .45, .7, 1.9) * cl(1.25 - S.rep / 200, .75, 1.25); if (S.kc.ara > (g ? 22 : 14)) p = Math.max(p, .5 * Math.min(1, m)); return Math.min(.45, p);
  },
  // ---------- masadan kalkıp sıvışma ----------
  kacBasla(c, kos) {
    const S = this.S, p = this.place(c.st), oynadi = c.state === 'play'; if (p) { c.tier = p.tier; c.pk = p.k; if (p.cust === c.id) p.cust = null; } c.borc = (c.borclu || 0) + (oynadi ? this.bill(c) : 0); c.borclu = 0; c.st = null; c.order = null; c.exact = false; c.bk = null; for (const s of S.staff) if (s.task?.c === c.id) this.freeTask(s);
    Object.assign(c, { state:'flee', fz:kos ? 'kac' : 'sin', kt:0, dis:0, ur:0, gu:0, hz:0, h:0, thief:true, yon:c.side, zor:cl(.84 + this.rnd() * .3 + S.lvl * .012, .84, 1.35), bos:this.chance(.26) }); this.go(c, c.yon * 2.2, 2); S.today.kac = (S.today.kac || 0) + 1;
    this.emit('thief', { id:c.id }); this.emit('sfx', { s:'alarm' }); this.note(kos ? `${c.name} kaçıyor! Hesabı ${c.borc} ₺.` : `${c.name} hesabı ödemeden kapıya yürüyor! Hesabı ${c.borc} ₺, yakala!`, 'bad');
  },
  kacIleri(c) { const x = c.x + c.yon * 9; c.path = Math.abs(x) >= SON ? [[c.yon * (SON + 1), c.z]] : [[x, 1.75 + this.rnd() * .6]]; },
  kacHiz(c) { const yor = Math.max(3.25, 4.45 - c.dis * .16); return (c.z > .4 ? yor : 2.55) + (c.hz > 0 ? .7 : 0); },
  kacTick(c, dt) {
    const S = this.S, o = this.oyn, d = o ? uz(o, c) : 99, kv = S.staff.some(s => s.kv === c.id); c.mv = 0; c.kt += dt; c.act = null; if (c.hz > 0) c.hz -= dt;
    if (c.fz === 'tut' || c.fz === 'yakala') { if (o) c.h = Math.atan2(o.x - c.x, o.z - c.z); else if (c.fz === 'tut') c.fz = 'kac'; return; } if (c.fz === 'gtut') { if (!kv) c.fz = 'kac'; return; }
    if (c.fz === 'dus') { if ((c.yer -= dt) <= 0) { c.fz = 'kac'; this.emit('kalkti', { id:c.id }); } return; }
    if (c.fz === 'sin') { if (d < 2.6) c.ur += dt * (d < 1.4 ? 1.7 : 1); if (c.ur > .75 || c.z > .5 || S.staff.some(s => s.kv === c.id && uz(s, c) < 2.4)) { c.fz = 'kac'; c.hz = .5; this.soz(c, 'urk'); this.emit('sfx', { s:'whoosh' }); } }
    if (c.z > .5) c.dis += dt; if (c.fz === 'kac' && c.z > .5 && (S.weather === 'yagmur' || S.weather === 'kar') && !c.kay && this.chance(dt * .05)) { c.kay = 1; this.kacDus(c); return; }
    if (this.walk(c, dt, c.fz === 'sin' ? c.sp * .8 : this.kacHiz(c))) { if (Math.abs(c.x) < SON) this.kacIleri(c); else return this.kacti(c); }
    if ((c.z > .5 && !kv && d > 26 && Math.abs(c.x) > 12) || c.kt > 75) this.kacti(c);
  },
  soz(c, k) { this.emit('float', { id:c.id, txt:this.pick(LAF[k]) }); },
  kacti(c) {
    const S = this.S, K = S.kc; c.gone = true; S.today.lost++; S.today.kacN = (S.today.kacN || 0) + 1; S.today.kacP = (S.today.kacP || 0) + c.borc; K.kacan++; K.zarar += c.borc; this.karaListe(c, c.borc); this.addRep(-.25); this.emit('sfx', { s:'bad' }); this.emit('kacti', { id:c.id }); this.note(`${c.name} ${c.borc} ₺ hesabı ödemeden kaçtı. Kara listeye yazıldı; bir daha gelirse tanırsın.`, 'bad');
  },
  karaListe(c, borc) { const K = this.S.kc; if (borc < 5) return; K.l = K.l.filter(q => q.ad !== c.name); K.l.unshift({ ad:c.name, look:c.look, fem:c.fem, type:c.type, borc:r5(borc), gun:this.S.tday }); K.l.length = Math.min(K.l.length, 8); },
  // ---------- fırlatılan eşya çarparsa, yağmurda kayarsa düşer ----------
  kacDus(c, vur) { if (c.state !== 'flee' || !['sin', 'kac'].includes(c.fz)) return false; c.fz = 'dus'; c.yer = vur ? 2.6 : 2; this.soz(c, 'dus'); this.emit('sfx', { s:'shelf' }); if (vur) { this.addXp(4); this.note(`Tam isabet! ${c.name} yere kapaklandı, koş yakala!`, 'good'); } return true; },
  // ---------- boğuşma: tuşa bastıkça tutuş güçlenir, zamanla gevşer ----------
  kacTut(id) { const c = this.cust(id); if (!c || c.state !== 'flee' || !['sin', 'kac', 'dus'].includes(c.fz)) return false; c.gu = c.fz === 'dus' ? 62 : c.fz === 'sin' ? 50 : 40; c.fz = 'tut'; c.sil = 1; this.emit('sfx', { s:'place' }); return true; },
  tutus() { return this.mod('tutus') * (this.S.tok < 15 || this.S.sivi < 15 ? .82 : 1); },
  kacGures(c, dt, vur) { // 1: teslim oldu, -1: kurtuldu
    c.gu += vur * 9.5 * this.tutus() / c.zor - 16.5 * c.zor * dt; if ((c.sil -= dt) <= 0) { c.sil = .9 + this.rnd() * .9; c.gu -= 7 * c.zor; this.emit('silk', { id:c.id }); }
    if (c.gu >= 100) { c.gu = 100; c.fz = 'yakala'; this.soz(c, 'ode'); return 1; } if (c.gu <= 0) { c.fz = 'kac'; c.hz = 1.6; c.den = (c.den || 0) + 1; c.zor = Math.max(.8, c.zor * .93); this.soz(c, 'kurtul'); this.emit('sfx', { s:'whoosh' }); return -1; } return 0;
  },
  kacSec(c) { const t = c.borc, i = this.income(); return c.bos ? [['cep', `Cebindekini al: ${r5(t * .35 * i)} ₺`, 'Kalanı kara listede borç olarak durur'], ['calis', 'Borcuna karşılık çalıştır', 'Çöpleri toplar, masaları siler, yerleri temizler'], ['bagis', 'Bu seferlik affet', 'Para gelmez, mahallede adın güzel anılır']] : [['ceza', `Cezasıyla al: ${r5(t * 1.5 * i)} ₺`, 'Hesap artı yarısı kadar kaçma cezası. İtibar az düşer'], ['hesap', `Yalnız hesabı al: ${r5(t * i)} ₺`, 'Hakkın neyse o. İtibar kazandırır'], ['bagis', 'Bu seferlik affet', 'Para gelmez, mahallede adın güzel anılır']]; },
  kacKarar(id, k) {
    const c = this.cust(id), S = this.S; if (!c || c.state !== 'flee' || c.fz === 'gtut') return 0; const al = (n, w) => { const g = this.earn(r5(n), 'Kaçaktan tahsilat'); S.kc.alinan += g; if (c.z < .2) this.emit('para', { id:c.id, x:c.x, z:c.z, n:g, card:false }); else this.emit('sfx', { s:'cash' }); this.note(`${c.name}: ${g} ₺ ${w}`, 'good'); return g; }; let g = 0; this.yakalandi(c);
    if (k === 'ceza') { g = al(c.borc * 1.5, 'cezasıyla alındı.'); this.addRep(-.15); } else if (k === 'hesap') { g = al(c.borc, 'hesap alındı.'); this.addRep(.35); } else if (k === 'cep') { g = al(c.borc * .35, 'alındı, kalanı borç yazıldı.'); this.karaListe(c, c.borc * .65); } else if (k === 'bagis') { this.addRep(.7); for (const o of S.custs) if (o.state === 'play') o.mood = Math.min(100, o.mood + 2); this.note(`${c.name} utandı: “Sağ ol abi, unutmam.”`, 'good'); }
    c.thief = false; if (k === 'calis') { this.soz(c, 'is'); c.state = 'ceza'; c.is = 0; c.bt = 0; c.path = null; c.hd = null; this.note(`${c.name} borcunu çalışarak ödüyor.`, 'good'); return 0; } this.kacGit(c); return g;
  },
  yakalandi(c, s) { const S = this.S; S.stats.catches++; S.today.yak = (S.today.yak || 0) + 1; this.track('catch', 1); if (s) { s.n = (s.n || 0) + 1; this.addXp(8); } else { this.addXp(18); this.elle('guvenlik'); } },
  kacGit(c) { c.fz = null; if (c.z > .5) { c.state = 'leave'; c.uzak = 1; c.order = null; c.path = [[(c.x >= 0 ? 1 : -1) * (SON + 1), 2]]; } else this.exit(c, null); c.angry = true; },
  // borcunu çalışarak ödeyen kaçak
  cezaTick(c, dt) {
    const S = this.S; c.act = null; c.mv = 0; if (c.is >= 6 || S.phase !== 'open') { this.note(`${c.name} işini bitirdi, borç kapandı.`, 'good'); this.kacGit(c); return; }
    if (!c.hd) { const al = id => S.custs.some(o => o !== c && o.hd?.id === id), l = S.litter.find(l => !al(l.id)), p = this.seats.find(p => p.dirt > 25 && !p.cust && !al(p.id)), a = p && this.seat(p), k = !l && !p && this.kirli(this.R(-4, 4), this.R(-this.depth + 1, -1.5)); c.hd = l ? { k:'l', id:l.id, x:l.x, z:l.z } : p ? { k:'p', id:p.id, x:a.x, z:a.z } : k ? { k:'k', x:k[0], z:k[1] } : null; if (!c.hd) { c.is = 9; return; } this.go(c, c.hd.x, c.hd.z); c.bt = 0; }
    if (!this.walk(c, dt, 1.35)) return; c.act = 'work'; c.bt += dt; if (c.hd.k === 'k') this.supur(c.x, c.z, .7, 38 * dt); if (c.bt < 1.9) return; if (c.hd.k === 'l') this.clean(c.hd.id, true); if (c.hd.k === 'p') this.wipe(c.hd.id); c.hd = null; c.is++;
  },
  // ---------- önceden davranma: kamera şüpheliyi, kara liste borçluyu gösterir ----------
  supheli(c) { return !!c.thief && c.state === 'play' && c.left < 16 && !c.sord && this.up('cam') > 0; },
  pesin(id) { const c = this.cust(id); if (!c || !this.supheli(c)) return; c.sord = 1; if (this.chance(.62 + .12 * this.up('cam'))) { c.thief = false; c.mood -= 4; this.soz(c, 'pesin'); this.addXp(8); this.elle('guvenlik'); this.emit('sfx', { s:'ok' }); this.note(`${c.name} kaçamayacağını anladı, hesabını ödeyecek.`, 'good'); } else this.kacBasla(c, true); },
  borcIste(id) { const c = this.cust(id); if (!c?.borclu || !['bak', 'play', 'toSeat'].includes(c.state)) return; if (this.chance(.58)) { const g = this.earn(c.borclu, 'Kaçaktan tahsilat'); this.S.kc.alinan += g; c.borclu = 0; c.thief = false; this.soz(c, 'borc'); this.addXp(12); this.addRep(.3); this.elle('guvenlik'); if (c.z < .2) this.emit('para', { id:c.id, x:c.x, z:c.z, n:g, card:false }); this.note(`${c.name} eski borcunu ödedi: ${g} ₺`, 'good'); } else this.kacBasla(c, true); },
  // ---------- güvenlik görevlisi ----------
  guvGuc(s) { return cl((.5 + .07 * s.skill) * this.mod('guv'), .3, .96); },
  kovTick(s, dt) {
    const S = this.S, uy = c => c.state === 'flee' && c.brk !== s.id && ['sin', 'kac', 'dus', 'gtut'].includes(c.fz); let c = s.kv ? S.custs.find(q => q.id === s.kv && uy(q)) : null;
    if (!c) { if (s.kv) { s.kv = null; s.don = 1; s.path = null; } c = S.custs.filter(q => uy(q) && !S.staff.some(o => o !== s && o.kv === q.id)).sort((a, b) => uz(a, s) - uz(b, s))[0]; if (c) { s.kv = c.id; s.don = 0; s.path = null; s.tl = null; s.rt = Math.max(.2, 1 - .08 * s.skill); s.yn = 0; } }
    s.mv = 0;
    if (!c) { if (!s.don) return false; s.act = null; if (!s.path) this.go(s, ...POS.guard); if (this.walk(s, dt, 1.9)) { s.don = 0; s.goal = null; s.t = 0; } return true; }
    s.act = null; if (s.rt > 0) { s.rt -= dt; s.h = Math.atan2(c.x - s.x, c.z - s.z); return true; } const d = uz(c, s);
    if (c.fz === 'gtut') { s.act = 'talk'; s.h = Math.atan2(c.x - s.x, c.z - s.z); c.h = s.h + Math.PI; if ((c.gt -= dt) > 0) return true; if (this.chance(this.guvGuc(s))) { this.yakalandi(c, s); const g = this.earn(c.borc * 1.2, 'Kaçaktan tahsilat'); S.kc.alinan += g; if (c.z < .2) this.emit('para', { id:c.id, x:c.x, z:c.z, n:g, card:false }); this.emit('sfx', { s:'cash' }); this.note(`${s.name} (güvenlik) ${c.name} adlı kaçağı yakaladı: ${g} ₺`, 'good'); c.thief = false; this.kacGit(c); } else { c.fz = 'kac'; c.hz = 1.1; this.soz(c, 'kurtul'); s.rt = 1; s.dn = (s.dn || 0) + 1; if (s.dn > 1 + s.skill / 3) { c.brk = s.id; s.dn = 0; } } return true; }
    if (d < .8) { c.fz = 'gtut'; c.gt = 1.8; c.path = null; s.path = null; s.dn ||= 0; return true; } if (s.z > .5 && Math.abs(s.x) > 40) { c.brk = s.id; return true; }
    const ic = s.z < .2, cic = c.z < .2; s.yn -= dt; if (!s.path || s.yn <= 0) { s.yn = .3; if (ic && cic) s.path = this.nav.los([s.x, s.z], [c.x, c.z]) ? [[c.x, c.z]] : this.nav.path(s.x, s.z, c.x, c.z) || [[c.x, c.z]]; else if (s.z > 1.1 && c.z > 1.1) s.path = [[c.x, c.z]]; else this.go(s, c.x, Math.max(c.z, cic ? -9 : 1.6)); }
    this.walk(s, dt, (ic ? 2.75 : 4.15) + .1 * s.skill + (this.mod('guv') - 1) * 1.5); return true;
  },
});
wrap('ensure', function (o) {
  o(); const S = this.S; S.kc ||= { ara:0, l:[], kacan:0, zarar:0, alinan:0 }; if (!S.v9) { S.v9 = 1; if (S.ag?.destek || S.staff?.some(s => s.role === 'security')) S.ag.koruma ||= 1; }
  for (const c of S.custs || []) if (c.state === 'flee') { if (c.borc === undefined) Object.assign(c, { borc:this.bill(c), fz:'kac', kt:0, dis:0, ur:0, hz:0, yon:c.side, zor:1 }); else if (['tut', 'yakala', 'gtut'].includes(c.fz)) c.fz = 'kac'; }
});
wrap('newGame', function (o, ...a) { o(...a); this.S.kc = { ara:0, l:[], kacan:0, zarar:0, alinan:0 }; this.S.v9 = 1; });
wrap('spawn', function (o, opt = {}) {
  const c = o(opt); if (!c || opt.fix || c.reg) return c; const S = this.S, K = S.kc; c.thief = false; if (!this.mod('thief') || S.tday < 2) return c;
  const e = K.l.find(q => q.gun < S.tday && !S.custs.some(x => x !== c && x.look === q.look)); if (e && this.chance(.12)) { K.l = K.l.filter(q => q !== e); Object.assign(c, { name:e.ad, look:e.look, fem:e.fem, borclu:e.borc, thief:this.chance(.55), enc:undefined }); this.note(`Kara listeden biri içeri giriyor: ${c.name}, eski borcu ${c.borclu} ₺.`, 'bad'); return c; }
  K.ara++; if (this.chance(this.kacOlas(c))) { c.thief = true; K.ara = 0; } return c;
});
wrap('custTick', function (o, c, dt, ...a) {
  if (c.state === 'flee') return this.kacTick(c, dt); if (c.state === 'ceza') return this.cezaTick(c, dt); if (c.state === 'leave' && c.uzak) { const k = this.oyn; if (this.walk(c, dt, 1.45) || !k || uz(k, c) > 24) c.gone = true; return; }
  if (c.state === 'play' && c.thief && !c.cay && c.left < 3) { c.cay = 1; const g = this.has('security'); if (g && g.z < .2 && this.chance((.14 + .04 * g.skill) * this.mod('guv'))) { c.thief = false; this.soz(c, 'cay'); } } return o(c, dt, ...a);
});
wrap('staffTick', function (o, s, dt) { if (s.role === 'security' && this.kovTick(s, dt)) return; return o(s, dt); });
wrap('exit', function (o, c, s) { if (c.borclu > 0) { this.karaListe(c, c.borclu); c.borclu = 0; } return o(c, s); });
wrap('dayEnd2', function (o) { o(); for (const s of this.S.staff) { s.kv = null; s.don = 0; } for (const c of this.S.custs) if (c.borclu > 0) this.karaListe(c, c.borclu); });
wrap('dawn', function (o, f) { o(f); for (const s of this.S.staff) { s.kv = null; s.don = 0; s.goal = null; } });
P.catchThief = function (id, st) { const c = this.cust(id); if (!c || c.state !== 'flee') return; this.kacKarar(id, 'ceza'); };
