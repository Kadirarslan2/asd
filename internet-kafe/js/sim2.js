// Simülasyonun ikinci yarısı: atölye, parça deposu, ofis bilgisayarı, rakip, haftalık sınav.
import * as D from './data.js';
import * as E from './data2.js';
import { Sim } from './sim.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r10 = v => Math.round(v / 10) * 10;
Object.assign(Sim.prototype, {
  ensure() { // eski kayıtlar ve yeni oyun için eksikleri doldur
    const S = this.S; S.diff ||= 'normal'; S.ws ||= { jobs:[], inv:[], ord:[], bench:null, tools:{}, done:0, next:0, stars:0, list:[] };
    S.os ||= { mails:[], sav:0, port:{}, mk:{}, news:[], apps:{}, on:{}, ads:[], mine:false, gam:{ in:0, out:0, day:0, lim:1000 }, hi:{}, dayPrize:{} };
    for (const k in E.MARKET) S.os.mk[k] ||= { p:E.MARKET[k].p, h:[] }; for (const k in E.MARKET) { const q = S.os.mk[k]; if (q.h.length) continue; let v = q.p; for (let i = 0; i < 28; i++) { q.h.unshift(v); v *= 1 + (this.rnd() + this.rnd() - 1.02) * E.MARKET[k].vol * .8; } }
    S.rival ||= { ad:this.pick(E.RIVALS), pow:20, today:null }; S.stats.jobs ||= 0; S.stats.hoops ||= 0; if (S.tutor === undefined) S.tutor = -1;
  },
  mods2() { const S = this.S, a = [E.DIFF[S.diff].m]; for (const k in S.os.on) if (S.os.on[k] && E.CAFE_APPS[k].m) a.push(E.CAFE_APPS[k].m); for (const x of S.os.ads) a.push({ spawn:E.ADS[x.k].v }); if (S.rival.today?.m) a.push(S.rival.today.m); return a; },

  // ---------- parça ----------
  partCost(s, t, g = 1) { const q = E.SLOTS[s]; return Math.max(10, r10(q.base * (q.flat ? 1 : Math.pow(1.42, t - 1)) * E.GRADE[g].m * (s === 'bat' ? 1 : this.hw()))); },
  mkPart(s, t, g = 1, bad) { return { id:this.id(), s:E.kindOf(s), t:s === 'bat' ? 1 : t, g, bad:bad || null, seen:false }; },
  stockTier() { return Math.max(2, Math.min(this.maxTier() + 1, 30)); },
  order(list, fast) {
    const S = this.S, c = Math.round(list.reduce((a, x) => a + this.partCost(x.s, x.t, x.g), 0) * (fast ? 1.25 : 1)); if (!list.length) return 'Sepet boş'; if (!this.pay(c, 'Yedek parça')) return 'Para yetmiyor';
    const it = list.map(x => { const p = this.mkPart(x.s, x.t, x.g); if (x.g === 0 && this.chance(.16)) p.bad = 'd'; return p; }); S.ws.ord.push({ id:this.id(), it, fast, at:fast ? (S.phase === 'open' || S.phase === 'closing' ? S.min + 35 : 0) : null, day:fast ? S.tday : S.tday + 1 });
    if (fast && S.phase === 'prep') { this.arrive(); this.note('Kurye kapıdaydı: parçalar atölye rafında.', 'good'); } else this.note(fast ? 'Kurye yola çıktı, yarım saate atölyede.' : 'Sipariş alındı, yarın sabah atölyede.'); this.emit('sfx', { s:'cash' }); return null;
  },
  arrive() { const S = this.S; let n = 0; S.ws.ord = S.ws.ord.filter(o => { const ok = o.fast ? (o.at === 0 || S.min >= o.at || S.tday > o.day) : S.tday >= o.day; if (ok) { S.ws.inv.push(...o.it); n += o.it.length; } return !ok; }); if (n) this.emit('ws'); return n; },
  sellPart(id) { const W = this.S.ws, p = W.inv.find(x => x.id === id); if (!p) return; W.inv = W.inv.filter(x => x !== p); this.earn(p.bad ? this.partCost(p.s, p.t, 0) * .15 : this.partCost(p.s, p.t, p.g) * .5, 'Parça satışı', true); this.emit('sfx', { s:'cash' }); },
  mkPC(t, o = {}) { const parts = {}; for (const s of E.REAL) if (!o.empty) parts[s] = this.mkPart(s, s === 'gpu' || s === 'cpu' || s === 'psu' ? t : Math.max(1, t - (E.soc(t) === E.soc(Math.max(1, t - 1)) && this.chance(.3) ? 1 : 0)), 1); if (parts.ram1) parts.ram2.t = parts.ram1.t; if (parts.mb) parts.mb.t = t; return { parts, scr:Object.fromEntries(E.REAL.map(s => [s, o.empty ? 0 : E.SLOTS[s].scr])), pscr:2, panel:true, cab:Object.fromEntries(Object.keys(E.CABLES).map(k => [k, !o.empty])), paste:o.empty ? 0 : .8, old:!o.empty, dirt:this.R(.1, .35), os:o.empty ? 'yok' : 'ok', tray:[], col:Math.floor(this.rnd() * 4) }; },

  // ---------- iş üretimi ----------
  jobCap() { return 3 + (this.S.ws.tools.raf ? 2 : 0); },
  makeJob(o = {}) {
    const S = this.S, L = S.lvl, fem = this.chance(.45), T = clamp(Math.round(1 + this.rnd() * Math.min(6, L / 2.6)), 1, 9); const j = { id:this.id(), who:o.who || `${this.pick(fem ? D.F_NAMES : D.M_NAMES)} ${this.pick(D.SURNAMES)}`, t:T, due:S.tday + 2, k:o.k || this.weighted(['ariza', 'bakim', 'yukselt', 'topla'], k => ({ ariza:6, bakim:1.2, yukselt:L >= 2 ? 2 : 0, topla:L >= 4 ? 1.4 : 0 })[k]), need:[], ok:false, own:o.own || null, tries:0 };
    if (j.k === 'topla') { j.pc = this.mkPC(T, { empty:true }); j.goal = Math.max(1, T); j.d = `Bana sıfırdan bir bilgisayar topla. En az ${D.tierName(j.goal)} sınıfı olsun, gerisi sana kalmış.`; j.pay = r10(this.buildCost(j.goal) * 1.32 + 350 + L * 40); return j; }
    j.pc = this.mkPC(o.tier || T);
    if (j.k === 'bakim') { j.pc.dirt = this.R(.75, 1); j.pc.paste = .2; j.d = 'Bir şeyi yok ama iki yıldır hiç açılmadı. Tozunu al, macununu yenile.'; j.need = ['toz', 'macun']; }
    else if (j.k === 'yukselt') { const s = this.pick(['gpu', 'cpu', 'ssd', 'ram1']); const same = E.soc(j.t) * 2, to = s === 'gpu' || s === 'ssd' ? j.t + 1 : same; if (to <= j.pc.parts[s].t) j.pc.parts[s].t = Math.max(1, to - 1), s === 'ram1' && (j.pc.parts.ram2.t = j.pc.parts[s].t); j.up = { s, t:Math.max(to, j.pc.parts[s].t + 1) }; if (s === 'cpu' || s === 'ram1') { if (E.soc(j.up.t) !== E.soc(j.pc.parts.mb.t)) j.up = { s:'gpu', t:j.pc.parts.gpu.t + 1 }; } j.d = `Biraz yetmiyor artık. ${E.SLOTS[j.up.s].kind ? 'Belleğin bir tanesini' : E.SLOTS[j.up.s].ad + ' parçasını'} en az ${E.partName({ s:E.kindOf(j.up.s), t:j.up.t })} yapar mısın?`; j.need = [j.up.s]; }
    else { const F = o.f || this.weighted(E.FAULTS.filter(f => f.lvl <= L), () => 1), v = o.v || this.pick(F.v); j.d = F.d; j.sym = F.id; this.applyFaults(j, v); }
    j.pay = r10(160 + L * 34 + j.t * 40 + j.need.length * 60) * 1; return j;
  },
  applyFaults(j, v) {
    const P = j.pc; for (const [k, s] of v) { if (k === 'd') { P.parts[s].bad = 'd'; j.need.push(s); } else if (k === 'a') { P.parts[s].bad = 'a'; j.need.push(s); } else if (k === 'l') { P.parts[s].loose = true; j.need.push('gevşek'); } else if (k === 'c') { P.cab[s] = false; j.need.push('kablo'); } else if (k === 'p') { P.paste = .06; j.need.push('macun'); } else if (k === 'k') { P.dirt = 1; j.need.push('toz'); } else if (k === 'o') { P.os = 'virus'; j.need.push('yazılım'); } else if (k === 'w') { P.parts.psu.t = 1; P.parts.gpu.t = Math.max(4, P.parts.gpu.t); j.need.push('psu'); } }
  },
  buildCost(t) { const same = E.soc(t) * 2; return E.REAL.reduce((a, s) => a + this.partCost(E.kindOf(s), s === 'cpu' || s === 'gpu' || s === 'psu' ? t : same - 1, 1), 0); },
  tutorJob() { const j = this.makeJob({ k:'ariza', who:'Hasan Usta', f:E.FAULTS[1], v:[['d', 'ram1'], ['d', 'ram2']], tier:1 }); j.pay = 400; j.due = 99999; j.tutor = true; for (const s of ['ram1', 'ram2']) j.pc.parts[s].t = 1; j.pc.dirt = .2; this.S.ws.inv.push(this.mkPart('ram', 1, 1), this.mkPart('ram', 1, 1), this.mkPart('bat', 1, 1)); return j; },
  addJob(j) { this.S.ws.jobs.push(j); this.emit('ws'); return j; },
  toShop(pid) { // kafenin kendi bilgisayarı atölyeye iner
    const p = this.place(pid), W = this.S.ws; if (!p || p.broken !== 'hw' || W.jobs.some(j => j.own === pid)) return 'Zaten atölyede'; if (W.jobs.length >= this.jobCap() + 2) return 'Atölyede yer kalmadı'; const L = this.S.lvl, F = this.pick(E.FAULTS.filter(f => f.lvl <= Math.max(2, L) && f.id !== 'power')); const j = this.makeJob({ k:'ariza', who:`${this.pcs.indexOf(p) + 1} numaralı masa`, own:pid, tier:p.tier, f:F }); j.t = p.tier; j.pay = 0; j.due = 99999; this.addJob(j); p.broken = 'shop'; this.emit('layout'); this.emit('sfx', { s:'place' }); return null;
  },
  serviceCost(p) { return r10(260 + this.tierValue(p.tier) * .14); },
  service(pid) { const p = this.place(pid); if (!p) return; const c = this.serviceCost(p); if (!this.pay(c, 'Dış servis')) return 'Para yetmiyor'; this.S.ws.jobs = this.S.ws.jobs.filter(j => j.own !== pid); this.repair(pid); return null; },

  // ---------- montaj kuralları ----------
  job(id = this.S.ws.bench) { return this.S.ws.jobs.find(j => j.id === id); },
  bench(id) { const W = this.S.ws; W.bench = id; this.emit('ws'); },
  dirty(j) { j.ok = false; j.res = null; },
  canRemove(P, s) {
    if (P.panel) return 'Önce yan kapağı aç'; const p = P.parts, c = P.cab; if (!p[s]) return 'Burada parça yok'; if (P.scr[s] > 0) return `Önce vidaları sök (${P.scr[s]} tane)`;
    if (s === 'cool' && c.fan) return 'Fan kablosu hâlâ takılı'; if (s === 'cpu' && p.cool) return 'Önce soğutucuyu sök'; if (s === 'gpu' && c.gpu) return 'Ekran kartının güç kablosu takılı'; if (s === 'ssd' && c.sata) return 'Disk kablosu takılı'; if (s === 'psu' && (c.atx || c.cpu || c.gpu)) return 'Önce güç kablolarını çek'; if (s === 'bat' && p.gpu) return 'Ekran kartı pilin üstünü kapatıyor';
    if (s === 'mb') { if (c.atx || c.cpu || c.btn) return 'Anakarta bağlı kablolar var'; const l = ['gpu', 'cool', 'cpu', 'ram1', 'ram2', 'bat'].find(k => p[k]); if (l) return `Önce üstündeki parçayı çıkar: ${E.SLOTS[l].ad.toLocaleLowerCase('tr')}`; } return null;
  },
  remove(j, s) { const P = j.pc, e = this.canRemove(P, s); if (e) return e; const p = P.parts[s]; delete P.parts[s]; p.loose = false; P.tray.push(p); if (s === 'cool' || s === 'cpu') { P.old = P.paste > 0; } this.dirty(j); this.emit('sfx', { s:'plug' }); return null; },
  canInstall(P, s, q) {
    const p = P.parts; if (P.panel) return 'Önce yan kapağı aç'; if (p[s]) return 'Yuva dolu'; if (E.kindOf(s) !== q.s) return 'Bu parça bu yuvaya girmez'; if (!['psu', 'mb', 'ssd', 'fan'].includes(s) && !p.mb) return 'Önce anakart takılmalı';
    if (s === 'mb') { return null; } if ((s === 'cpu' || s === 'ram1' || s === 'ram2') && E.soc(q.t) !== E.soc(p.mb.t)) return `Soket uymuyor: anakart K${E.soc(p.mb.t)}, parça K${E.soc(q.t)}`; if (s === 'cool' && !p.cpu) return 'Altında işlemci yok'; if (s === 'cpu' && p.cool) return 'Soğutucu yolu kapatıyor'; if (s === 'bat' && p.gpu) return 'Ekran kartı pilin üstünü kapatıyor'; return null;
  },
  install(j, s, id) { const P = j.pc, W = this.S.ws; let q = P.tray.find(x => x.id === id), own = !!q; q ||= W.inv.find(x => x.id === id); if (!q) return 'Parça bulunamadı'; const e = this.canInstall(P, s, q); if (e) { this.emit('sfx', { s:'bad' }); return e; } if (own) P.tray = P.tray.filter(x => x !== q); else { W.inv = W.inv.filter(x => x !== q); q.new = true; } q.loose = false; P.parts[s] = q; P.scr[s] = 0; if (s === 'cpu') { P.paste = 0; P.old = false; } if (s === 'ssd' && q.new) P.os = 'yok'; this.dirty(j); this.emit('sfx', { s:'plug' }); return null; },
  cable(j, c) { const P = j.pc; if (P.panel) return 'Önce yan kapağı aç'; const need = { atx:['psu', 'mb'], cpu:['psu', 'mb'], gpu:['psu', 'gpu'], sata:['ssd', 'mb'], fan:['cool', 'mb'], btn:['mb'] }[c]; if (!P.cab[c]) { const m = need.find(s => !P.parts[s]); if (m) return `Takacak yer yok: ${E.SLOTS[m].ad.toLocaleLowerCase('tr')} eksik`; } P.cab[c] = !P.cab[c]; this.dirty(j); this.emit('sfx', { s:P.cab[c] ? 'plug' : 'unplug' }); return null; },
  screw(j, s, all) { // vida sök ya da tak
    const P = j.pc; if (s === 'panel') { if (!P.panel) return 'Kapak yerinde değil'; const d = P.pscr > 0 && !P.pin; P.pscr = all ? (d ? 0 : 2) : clamp(P.pscr + (d ? -1 : 1), 0, 2); if (P.pscr === 0) P.pin = true; if (P.pscr === 2) P.pin = false; this.emit('sfx', { s:'screw' }); return null; }
    if (P.panel) return 'Önce yan kapağı aç'; if (!P.parts[s]) return 'Parça yok'; const n = E.SLOTS[s].scr; if (!n) return null; P.sm ||= {}; if (P.scr[s] === n) P.sm[s] = -1; if (P.scr[s] === 0) P.sm[s] = 1; const d = P.sm[s] || -1; P.scr[s] = all ? (d < 0 ? 0 : n) : clamp(P.scr[s] + d, 0, n); this.emit('sfx', { s:'screw' }); return null;
  },
  panel(j) { const P = j.pc; if (P.panel) { if (P.pscr > 0) return `Önce kapak vidalarını sök (${P.pscr} tane)`; P.panel = false; } else { P.panel = true; P.pin = true; } this.emit('sfx', { s:'panel' }); return null; },
  wipePaste(j) { const P = j.pc; if (P.parts.cool) return 'Önce soğutucuyu sök'; if (!P.parts.cpu) return 'İşlemci yok'; P.paste = 0; P.old = false; this.dirty(j); return null; },
  putPaste(j, q) { const P = j.pc; if (P.parts.cool) return 'Önce soğutucuyu sök'; if (!P.parts.cpu) return 'İşlemci yok'; if (P.old && P.paste > 0) return 'Önce eski macunu sil'; P.paste = clamp(q, .05, 1); P.old = false; this.dirty(j); return null; },
  blow(j, d) { const P = j.pc; if (P.panel) return; P.dirt = Math.max(0, P.dirt - d * (this.S.ws.tools.kompres ? 3 : 1)); },
  watts(P) { const p = P.parts; return { have:p.psu ? 300 + 120 * p.psu.t : 0, need:110 + (p.cpu ? 35 * p.cpu.t : 0) + (p.gpu ? 75 * p.gpu.t : 0) }; },
  score(P) { const p = P.parts; if (E.REAL.some(s => !p[s])) return 0; return +(p.gpu.t * .5 + p.cpu.t * .3 + (p.ram1.t + p.ram2.t) * .05 + p.ssd.t * .1).toFixed(1); },
  test(j) { // güç testi: ilk takıldığı yeri söyler
    const P = j.pc, p = P.parts, c = P.cab, X = this.S.ws.tools.post, R = (code, t, h, on = 0) => { j.res = { code, t, h:X ? h : null, on }; j.ok = false; j.tries++; return j.res; }, dead = s => !p[s] || p[s].bad === 'd', off = s => dead(s) || p[s].loose;
    if (dead('psu') || !c.atx) return R('—', 'Hiç tepki yok. Fan bile kıpırdamadı.', dead('psu') ? 'Güç kaynağından çıkış yok' : '24 pin hattı açık devre'); if (!c.btn) return R('—', 'Güç var ama düğme cevap vermiyor.', 'Düğme hattı bağlı değil'); if (dead('mb')) return R('00', 'Fan bir tur atıp durdu. Işıklar yanıp sönüyor.', 'Anakart yanıt vermiyor', .3);
    if (dead('cpu') || !c.cpu) return R('0C', 'Fanlar dönüyor, görüntü yok. Uyarı ışığı: CPU.', c.cpu ? 'İşlemci arızalı ya da yok' : 'İşlemci güç kablosu takılı değil', 1); if (off('ram1') && off('ram2')) return R('55', 'Üç kısa bip. Görüntü yok.', p.ram1?.loose || p.ram2?.loose ? 'Bellek yuvaya tam oturmamış' : 'Belleklerin ikisi de okunmuyor', 1);
    if (dead('gpu') || !c.gpu) return R('62', 'Bir uzun, iki kısa bip. Görüntü yok.', dead('gpu') ? 'Ekran kartı yanıt vermiyor' : 'Ekran kartına güç gitmiyor', 1); if (p.gpu.bad === 'a') return R('62', 'Görüntü geldi ama ekran renkli çizgilerle dolu.', 'Ekran kartı belleği bozuk', 1); if (dead('cool') || !c.fan || P.paste < .04) return R('CC', 'Açıldı, 20 saniye sonra 105 dereceyle kapandı.', dead('cool') ? 'Soğutucu fanı dönmüyor' : !c.fan ? 'Fan kablosu takılı değil' : 'İşlemcide macun yok', 1);
    if (dead('ssd') || !c.sata) return R('A2', '“Önyükleme diski bulunamadı.”', dead('ssd') ? 'Disk okunmuyor' : 'Disk kablosu takılı değil', 1); if (off('ram1') || off('ram2')) return R('55', 'Mavi ekran: BELLEK_YÖNETİMİ.', `${off('ram1') ? '1.' : '2.'} bellek hatalı`, 1); if (P.os !== 'ok') return R('AA', P.os === 'yok' ? 'Disk boş, işletim sistemi yok.' : 'Masaüstü açılmıyor, reklam pencereleri fışkırıyor.', 'Yazılım kurulumu gerekiyor', 1);
    if (dead('bat')) return R('AA', 'Açıldı. Saat 1 Ocak 2009 gösteriyor.', 'BIOS pili bitmiş', 1); const w = this.watts(P); if (w.have < w.need) return R('AA', 'Yük testinde bir anda söndü.', `Güç yetmiyor: ${w.need} W gerek, ${w.have} W var`, 1); const temp = Math.round(48 + (1 - Math.min(1, P.paste * 1.25)) * 50 + P.dirt * 16 + (P.paste > .85 ? 6 : 0) - p.cool.t); if (temp > 84) return R('AA', `Çalışıyor ama işlemci ${temp} derece.`, P.dirt > .6 ? 'İçerisi toz dolu' : 'Macun iş görmüyor', 1); if (dead('fan')) return R('AA', 'Çalışıyor ama kasa fanı takırdıyor.', 'Kasa fanının rulmanı dağılmış', 1);
    if (j.up && p[j.up.s].t < j.up.t) return R('AA', 'Sorunsuz açıldı ama istenen parça henüz takılmadı.', `${E.SLOTS[j.up.s].ad} yükseltilecek`, 1); if (j.k === 'bakim' && (P.dirt > .25 || temp > 72)) return R('AA', `Çalışıyor, ${temp} derece. Bakım yarım kalmış.`, P.dirt > .25 ? 'Hâlâ toz var' : 'Macun yenilenmeli', 1); if (j.goal && this.score(P) < j.goal) return R('AA', `Çalışıyor ama puanı ${this.score(P)}. En az ${j.goal} isteniyor.`, 'Ekran kartı puanın yarısı', 1);
    j.res = { code:'AA', t:`Tertemiz açıldı. ${temp} derece, performans puanı ${String(this.score(P)).replace('.', ',')}.`, h:null, on:1, ok:true, temp }; j.ok = true; if (this.S.tutor >= 0) this.emit('tutor', { k:'test' }); return j.res;
  },
  installOS(j) { if (j.pc.parts.ssd && !j.pc.parts.ssd.bad && j.pc.cab.sata) { j.pc.os = 'ok'; this.dirty(j); return null; } return 'Önce çalışan bir disk tak'; },
  bill2(j) { // faturayı çıkar: yalnız gereken parçalar yazılır
    const P = j.pc; let parts = 0, waste = 0; if (j.k !== 'topla') for (const s of E.REAL) { const q = P.parts[s]; if (q?.new) { const c = this.partCost(q.s, q.t, q.g); if (j.need.includes(s) || (j.k !== 'yukselt' && j.need.includes(E.kindOf(s)))) parts += c * 1.28; else waste += c; } }
    const miss = E.REAL.reduce((a, s) => a + (P.parts[s] ? E.SLOTS[s].scr - P.scr[s] : 0), 0) + (2 - P.pscr); const late = Math.max(0, this.S.tday - j.due); let q = 5 - Math.min(2, miss * .4) - late - (P.dirt > .55 ? .6 : 0) - (j.tries > 9 ? .5 : 0); const used = E.REAL.some(s => P.parts[s]?.new && P.parts[s].g === 0) ? .7 : 0; q = clamp(Math.round(q - used), 1, 5); return { labor:j.pay, parts:r10(parts), waste:Math.round(waste), miss, late, stars:q, tip:q === 5 ? r10(j.pay * .15) : 0, total:j.own || j.mal ? 0 : r10(Math.max(0, j.pay * (1 - late * .25)) + parts + (q === 5 ? j.pay * .15 : 0)) };
  },
  deliver2(id, staff) {
    const S = this.S, W = S.ws, j = this.job(id); if (!j) return 'İş yok'; if (!staff && !j.ok) return 'Önce güç testinden geçmeli'; if (!staff && !j.pc.panel) return 'Yan kapak açık kalmış'; const b = this.bill2(j); W.jobs = W.jobs.filter(x => x !== j); if (W.bench === j.id) W.bench = null; for (const p of j.pc.tray) if (j.own || j.mal || !p.bad) { if (j.own || j.mal || j.k === 'topla') W.inv.push(p); } else this.earn(this.partCost(p.s, p.t, 0) * .1, 'Hurda', true);
    if (j.own) { const p = this.place(j.own); if (p) { const sc = Math.floor(this.score(j.pc) + .05); if (sc > p.tier && sc <= this.maxTier()) { p.tier = sc; this.note(`Masa ${D.tierName(sc)} sınıfına yükseldi!`, 'good'); } p.broken = 'hw'; this.repair(p.id); p.cond = 100; } } else if (j.mal) { const v = this.malValue(j); this.earn(v, 'İkinci el', true); b.total = v; this.note(`İlan satıldı: ${v.toLocaleString('tr-TR')} ₺`, 'good'); }
    else { if (staff) b.total = r10(b.total || j.pay); this.earn(staff ? b.total * .8 : b.total, 'Atölye', true); this.addRep((b.stars - 2.6) * 1.1); this.track('earn', b.total); S.reviews.unshift({ n:j.who, s:b.stars, t:b.stars >= 5 ? 'Bilgisayarım ilk günkü gibi, eline sağlık usta.' : b.stars >= 3 ? 'Çalışıyor, idare eder.' : 'İçinden vida sesi geliyor, bir daha gelmem.', d:S.tday }); S.reviews.length = Math.min(14, S.reviews.length); }
    W.done++; S.stats.jobs++; W.stars += b.stars; this.track('job', 1); this.trial('job'); this.addXp(staff ? 10 : 26 + j.need.length * 8 + (j.k === 'topla' ? 40 : 0)); this.emit('sfx', { s:'cash' }); this.emit('ws'); if (!staff) this.emit('deliver', { j, b }); return null;
  },
  dropJob(id) { const S = this.S, j = this.job(id); if (!j) return; for (const s in j.pc.parts) if (j.pc.parts[s].new) { S.ws.inv.push(j.pc.parts[s]); } S.ws.jobs = S.ws.jobs.filter(x => x !== j); if (S.ws.bench === id) S.ws.bench = null; if (j.own) { const p = this.place(j.own); if (p) p.broken = 'hw'; } else if (!j.mal) this.addRep(-2); this.emit('ws'); },
  malValue(j) { return r10(this.buildCost(Math.max(1, Math.round(this.score(j.pc)))) * .74); },
  listings() { const S = this.S; S.ws.list = Array.from({ length:4 }, () => { const j = this.makeJob({ k:'ariza', tier:clamp(Math.round(this.R(1, 1 + S.lvl / 2.2)), 1, 10) }); j.t = j.pc.parts.gpu.t; j.mal = true; j.due = 99999; j.price = r10(this.buildCost(j.t) * this.R(.26, .46)); return j; }); },
  buyListing(id) { const S = this.S, j = S.ws.list.find(x => x.id === id); if (!j) return 'İlan kalktı'; if (S.ws.jobs.length >= this.jobCap() + 2) return 'Atölyede yer kalmadı'; if (!this.pay(j.price, 'İkinci el')) return 'Para yetmiyor'; S.ws.list = S.ws.list.filter(x => x !== j); this.addJob(j); this.emit('sfx', { s:'cash' }); return null; },
  buyTool(k) { const W = this.S.ws, t = E.TOOLS[k]; if (W.tools[k] || this.S.lvl < t.lvl) return 'Kilitli'; if (!this.pay(t.cost, 'Yatırım')) return 'Para yetmiyor'; W.tools[k] = 1; this.emit('sfx', { s:'upgrade' }); this.emit('ws'); return null; },
  acceptJob(cid) { const c = this.cust(cid); if (!c?.job) return; this.leaveQueue(c); const j = c.job; j.who = c.name; this.addJob(j); c.job = null; c.kind = 'done'; this.exit(c, null); this.addXp(3); this.note(`${c.name} bilgisayarını bıraktı. İki gün içinde bekliyor.`, 'good'); this.emit('sfx', { s:'ok' }); },
  refuseJob(cid) { const c = this.cust(cid); if (!c) return; this.leaveQueue(c); c.kind = 'done'; this.exit(c, null); },

  // ---------- zaman ----------
  open2() { const S = this.S; S.ws.next = S.min + this.R(50, 120); S.raid = null; if (S.os.on.bahis && this.chance(E.CAFE_APPS.bahis.risk)) S.raid = this.R(720, 1250); },
  sweep() { const W = this.S.ws; W.jobs = W.jobs.filter(j => !j.own || this.place(j.own)?.broken === 'shop'); if (W.bench && !this.job()) W.bench = null; for (const p of this.pcs) if (p.broken === 'shop' && !W.jobs.some(j => j.own === p.id)) p.broken = 'hw'; },
  tick2(dt, dm) {
    this.sweep(); const S = this.S, W = S.ws; if (W.ord.length && this.arrive()) this.note('Kurye geldi, parçalar atölye rafında.', 'good');
    if (S.phase === 'open' && S.min > W.next) { W.next = S.min + this.R(110, 230) / (1 + S.lvl * .02); if (W.jobs.filter(j => !j.own && !j.mal).length < this.jobCap() && S.queue.length < 5 && S.stats.served > 2) { const c = this.spawn({ type:this.pick(['ogrenci', 'beyaz', 'emekli']) }); if (c) { c.kind = 'fix'; c.thief = c.willLoud = false; c.enc = undefined; c.job = this.makeJob(); } } }
    if (S.raid && S.min > S.raid) { S.raid = null; const f = r10(1500 + S.lvl * 420); this.pay(f, 'Cezalar', true); this.addRep(-9); S.os.on.bahis = false; S.os.apps.bahis = false; for (const c of S.custs) c.mood -= 12; this.emit('raid', { f }); this.emit('sfx', { s:'alarm' }); }
    this.mkT = (this.mkT || 0) + dm; if (this.mkT > 12) { this.mkT = 0; this.market(.35); }
    if (S.trial?.live && S.trial.k === 'nolost') S.trial.p = S.today.lost;
    for (const s of S.staff) if (s.role === 'usta') { const j = W.jobs.find(x => x.id === s.job) || W.jobs.find(x => x.id !== W.bench && !x.tutor && !(x.mal)); s.act = null; if (!j) { s.job = null; s.t = 0; continue; } if (s.job !== j.id) { s.job = j.id; s.t = 0; } s.act = 'work'; s.t += dt * this.staffSpeed(s); if (s.t > 48 + j.t * 5) { s.t = 0; s.job = null; const c = r10(j.k === 'topla' ? this.buildCost(j.goal) : j.need.filter(n => E.SLOTS[n]).reduce((a, n) => a + this.partCost(E.kindOf(n), j.up?.t || j.pc.parts[n]?.t || j.t, 1), 0)); if (!this.pay(c, 'Yedek parça')) { this.note(`${s.name}: parça alacak para yok patron.`, 'bad'); continue; } if (j.up) j.pay += c * 1.28; else if (j.k !== 'topla') j.pay += c * 1.28; this.deliver2(j.id, true); this.note(`${s.name} bir işi bitirdi: ${j.who}`, 'good'); } }
  },
  market(k = 1) { const O = this.S.os; for (const m in E.MARKET) { const M = E.MARKET[m], q = O.mk[m]; let g = (this.rnd() + this.rnd() + this.rnd() - 1.5) * 1.15 * M.vol * Math.sqrt(k) + M.dr * k + Math.log(M.p / q.p) * .012 * k; if (q.push) { g += q.push * .35; q.push *= .6; if (Math.abs(q.push) < .01) q.push = 0; } q.p = Math.max(.2, q.p * Math.exp(g)); q.h.push(q.p); if (q.h.length > 60) q.h.shift(); } this.emit('market'); },
  trade(k, n) { const O = this.S.os, q = O.mk[k]; const h = O.port[k] ||= { n:0, c:0 }; if (n > 0) { const c = q.p * n * 1.004; if (!this.pay(c, 'Borsa')) return 'Para yetmiyor'; h.c = (h.c * h.n + c) / (h.n + n); h.n += n; } else { n = Math.min(h.n, -n); if (!n) return 'Elinde yok'; this.earn(q.p * n * .996, 'Borsa', true); h.n -= n; if (!h.n) h.c = 0; } this.emit('sfx', { s:'cash' }); return null; },
  bank(n) { const S = this.S; if (n > 0) { n = Math.min(n, Math.floor(S.money)); if (n <= 0) return 'Yatıracak para yok'; S.money -= n; S.os.sav += n; } else { n = Math.min(-n, S.os.sav); if (n <= 0) return 'Birikim yok'; S.os.sav -= n; S.money += n; } return null; },
  bet(n) { const S = this.S, G = S.os.gam; if (n <= 0 || S.money < n) return 'Para yetmiyor'; if (G.day + n > G.lim) return 'Günlük sınırına ulaştın. Sınırı yarın sıfırlanır'; S.money -= n; S.ledger['Şans oyunu'] = (S.ledger['Şans oyunu'] || 0) - n; G.in += n; G.day += n; return null; },
  win(n) { const S = this.S; n = Math.round(n); if (n <= 0) return; S.money += n; S.ledger['Şans oyunu'] = (S.ledger['Şans oyunu'] || 0) + n; S.os.gam.out += n; },
  buyApp(k) { const O = this.S.os, a = E.CAFE_APPS[k]; if (this.S.lvl < a.lvl) return `${a.lvl}. seviyede açılır`; if (!O.apps[k]) { if (a.cost && !this.pay(a.cost, 'Yazılım')) return 'Para yetmiyor'; O.apps[k] = true; } O.on[k] = !O.on[k]; if (O.on[k] && a.x) O.on[a.x] = false; this.emit('sfx', { s:'ok' }); return null; },
  buyAd(k) { const O = this.S.os, a = E.ADS[k]; if (O.ads.some(x => x.k === k)) return 'Zaten yayında'; if (O.ads.length >= 2) return 'Aynı anda en fazla iki kampanya'; if (!this.pay(a.cost, 'Reklam')) return 'Para yetmiyor'; O.ads.push({ k, until:this.S.tday + a.d }); this.emit('sfx', { s:'goal' }); return null; },
  mineGain() { return this.pcs.filter(p => !p.broken).reduce((a, p) => a + 9 * Math.pow(1.3, p.tier - 1), 0) * this.S.os.mk.kose.p / 120; },
  mineCost() { return this.pcs.filter(p => !p.broken).reduce((a, p) => a + 6 + p.tier * 3.2, 0) * this.mod('power'); },
  mail(m) { const O = this.S.os; O.mails.unshift({ id:this.id(), d:this.S.tday, ...m }); O.mails.length = Math.min(O.mails.length, 18); },
  mailAct(id, i) {
    const S = this.S, m = S.os.mails.find(x => x.id === id); if (!m || m.done) return ''; const src = E.MAILS.find(x => x.id === m.k), f = src.a[i][1]; if (f.money < 0 && S.money < -f.money) return 'Para yetmiyor'; m.done = true; let r = f.r; if (f.bad) { const l = r10(Math.max(150, Math.min(3000, S.money * .08))); this.pay(l, 'Dolandırıldın', true); const p = this.pcs.find(p => !p.broken && !p.cust); if (p) { p.broken = 'virus'; this.emit('layout'); } r = `Dosya virüslüydü. ${l.toLocaleString('tr-TR')} ₺ gitti, bir masa da çöktü.`; }
    if (f.money || f.rep || f.xp || f.group) this.fx({ money:f.money, rep:f.rep, xp:f.xp, group:f.group }); if (f.jobs) for (let k = 0; k < f.jobs; k++) this.addJob(this.makeJob({ k:'ariza', who:'Şirin Muhasebe' })); if (f.bundle) { const t = Math.max(1, Math.min(4, Math.round(S.lvl / 3))), c = r10((this.partCost('ram', t) * 2 + this.partCost('ssd', t)) * .5); if (!this.pay(c, 'Yedek parça')) { m.done = false; return 'Para yetmiyor'; } S.ws.inv.push(this.mkPart('ram', t), this.mkPart('ram', t), this.mkPart('ssd', t)); r = `${c.toLocaleString('tr-TR')} ₺ ödendi, koli atölye rafında.`; } m.r = r; return r;
  },
  dayEnd2() {
    const S = this.S, O = S.os; for (const k in O.on) if (O.on[k]) { const a = E.CAFE_APPS[k]; if (a.per && S.today.served) this.earn(a.per * S.today.served, 'Yazılım geliri', true); if (a.day) this.pay(a.day, 'Yazılım', true); if (k === 'bahis') this.earn(this.R(260, 420) + S.today.served * 14, 'Bahis köşesi', true); }
    if (O.sav > 0) { const f = Math.max(1, Math.round(O.sav * .008)); O.sav += f; O.lastInt = f; } if (O.mine) { this.earn(this.mineGain(), 'Gece madeni', true); this.pay(this.mineCost(), 'Elektrik', true); for (const p of this.pcs) p.cond = Math.max(20, p.cond - 3); }
    if (S.trial?.live) { const T = S.trial, ok = T.k === 'nolost' ? S.today.lost <= T.n : T.p >= T.n; T.live = false; T.win = ok; if (ok) { this.earn(T.money, 'Haftanın sınavı', true); this.addXp(T.xp); S.rival.pow = Math.max(0, S.rival.pow - 14); S.ws.inv.push(this.mkPart('gpu', Math.max(1, Math.min(this.maxTier(), 8)), 2)); } }
    const good = S.today.served - S.today.lost * 2; S.rival.pow = clamp(S.rival.pow + (good > 8 ? -2.5 : 3) + (S.diff === 'zor' ? 1.2 : 0), 0, 100);
  },
  trial(k, n = 1) { const T = this.S.trial; if (T?.live && T.k === k) { T.p += n; if (T.p === T.n) { this.emit('sfx', { s:'goal' }); this.note('Haftanın sınavı tamam! Ödül akşam kasada.', 'good'); } } },
  dawn2(first) {
    this.sweep(); const S = this.S, O = S.os, W = S.ws; O.gam.day = 0; O.ads = O.ads.filter(a => a.until > S.tday); O.dayPrize = {}; for (let i = 0; i < 6; i++) this.market(.8); const nw = this.pick(Object.keys(E.MARKET)), h = this.pick(E.HEADLINES); O.news.unshift({ t:`${E.MARKET[nw].ad} ${h[0]}`, up:h[1] > 0, d:S.tday }); O.news.length = Math.min(6, O.news.length); O.mk[nw].push = h[1];
    if (this.arrive()) this.note('Kargo geldi: parçalar atölye rafında.', 'good'); if (S.tday % 2 === 0 || !W.list.length) this.listings();
    for (const j of [...W.jobs]) if (S.tday > j.due + 2) { this.note(`${j.who} beklemekten vazgeçti, bilgisayarını geri aldı.`, 'bad'); this.dropJob(j.id); }
    if (!first && this.chance(.62)) { const l = E.MAILS.filter(m => !O.mails.slice(0, 5).some(x => x.k === m.id)), m = this.pick(l); this.mail({ k:m.id, from:m.from, s:m.s, b:m.b }); }
    S.rival.today = null; if (!first && S.tday > 4 && this.chance(.08 + S.rival.pow / 260)) { const m = this.pick(E.RIVAL_MOVES); S.rival.today = m; if (m.rep) this.addRep(m.rep); }
    S.trial = null; if (!first && S.day % 5 === 0) { const T = this.pick(E.TRIALS), n = T.f(S.lvl); S.trial = { k:T.k, n, p:0, t:T.t.replace('{n}', n), live:true, money:r10(900 + S.lvl * 420), xp:60 + S.lvl * 22 }; }
    for (const s of S.staff) if (s.role === 'usta') { s.x = 1.35; s.z = -3.85; s.h = Math.PI; }
  },
});
