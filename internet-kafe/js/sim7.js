// Büyük ağacın kuralları: görev şartları, kalıcı güçler, kilitler. Sepetle alışveriş ve müziğin müşteriye etkisi.
import * as D from './data.js';
import { Sim } from './sim.js';
import { AGAC } from './data5.js';
import { ALET, YUVA } from './data6.js';
import { UPG_ND, ROL_ND, MUZIK } from './data7.js';
import './sim6.js';
const P = Sim.prototype, wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { return f.call(this, o.bind(this), ...a); }; };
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
  muzikGuc() { return this.acik('hoparlor') ? 2 : 1; },
  muzikSec(k) { const M = this.S.muz; if (k === 'kapat') M.on = 0; else { M.on = 1; M.k = k; } this.emit('muzik'); },
  muzikMod() { const M = this.S.muz; if (!M?.on || M.k === 'kendi') return null; const m = MUZIK[M.k]?.m, g = this.muzikGuc(), o = {}; for (const k in m) o[k] = 1 + (m[k] - 1) * g; return o; },
});
wrap('neden', function (o, k) { const d = this.dugum(k), g = d.bitti || d.l ? null : this.gorev(k), n = AGAC[k]; if (g && !g.ok && d.lvl && d.bag) return `Görev: ${g.t} (${g.v}/${g.n})`; return o(k); });
wrap('mods2', function (o) { const a = o(), S = this.S; for (const k in S.ag) if (S.ag[k] && AGAC[k]?.m) a.push(AGAC[k].m); const m = this.muzikMod(); if (m) a.push(m); return a; });
wrap('ensure', function (o) {
  const S0 = this.S, eski = S0.ag && !S0.v7 && S0.tday > 1; o(); const S = this.S; S.muz ||= { on:1, k:'lofi', ses:.6 };
  if (!S.v7) { S.v7 = 1; if (eski || S.tday > 1) { for (const k of Object.keys(S.ag)) if (S.ag[k] && AGAC[k]) for (const q of this.atalar(k)) if (!AGAC[q].p) S.ag[q] = 1; for (const k of [...Object.values(UPG_ND), ...Object.values(ROL_ND), 'turnuva']) if (AGAC[k].lvl <= S.lvl + 2 || Object.keys(UPG_ND).some(u => UPG_ND[u] === k && S.upg[u]) || S.staff.some(s => ROL_ND[s.role] === k)) S.ag[k] = 1; delete S.ag.kok; } }
});
wrap('newGame', function (o, ...a) { o(...a); this.S.v7 = 1; this.S.muz = { on:1, k:'lofi', ses:.6 }; });
wrap('acikKol', function (o, r) { return this.acik(ROL_ND[r]) && o(r); });
wrap('acDugum', function (o, k) { const e = o(k); if (!e && Object.values(ROL_ND).includes(k)) this.fillCands(); return e; });
wrap('buyUpg', function (o, k) { const n = UPG_ND[k]; return n && !this.acik(n) ? `Önce ağaçtan “${AGAC[n].ad}” açılmalı` : o(k); });
wrap('planTour', function (o, g) { return this.acik('turnuva') ? o(g) : 'Önce ağaçtan “Turnuva sahnesi” açılmalı'; });
wrap('buyGame', function (o, id) { const g = this.S.games.find(x => x.id === id); if (!g || !this.acik('lisans')) return o(id); const c = g.cost; g.cost = this.oyunFiyat(g); const e = o(id); g.cost = c; return e; });
P.oyunFiyat = function (g) { return this.acik('lisans') ? Math.round(g.cost * .075) * 10 : g.cost; };
wrap('makeJob', function (o, q) { const j = o(q); if (j.pay) { let k = 1; if (this.acik('garanti')) k *= 1.15; if (this.acik('seri') && j.k === 'topla') k *= 1.25; j.pay = Math.round(j.pay * k / 10) * 10; } return j; });
wrap('jobCap', function (o) { const n = o(); return n && this.acik('kurumsal') ? n + 2 : n; });
wrap('handCap', function (o) { return o() + (this.acik('cift') ? 2 : 0); });
wrap('addXp', function (o, n) { const l = this.S.lvl; o(n); for (let i = l + 1; i <= this.S.lvl; i++) this.S.sp += Math.floor(i / 6); });
wrap('legs', function (o) { return o() * (this.acik('kondisyon') ? 1.12 : 1); });
wrap('dayEnd', function (o) { if (this.acik('sponsor')) this.earn(650, 'Sponsor', true); o(); });
wrap('robotTick', function (o, r, i, dt) { if (this.acik('istasyon')) { if (r.st === 'sarj') r.b = Math.min(100, r.b + dt * 3.2); else r.b = Math.min(100, r.b + dt * .25); } o(r, i, dt); });
wrap('step', function (o, dt) {
  const S = this.S, t = S.tok, v = S.sivi, T = S.tava?.map(q => [q, q.t]); o(dt); if (this.acik('uykusuz') && this.S === S) { if (S.tok < t) S.tok += (t - S.tok) * .25; if (S.sivi < v) S.sivi += (v - S.sivi) * .25; }
  if (T && this.acik('sef')) for (const [q, a] of T) if (a >= 1 && q.t > a && q.t < 1.88) q.t = a + (q.t - a) * .5;
});
wrap('lekele', function (o, x, z, r, v, c) { return o(x, z, r, !c && v < 12 && this.acik('paspas') ? v * .5 : v, c); });
wrap('supur', function (o, x, z, r, g) { return o(x, z, r === ALET.supurge.r && this.acik('faras') ? r * 1.25 : r, g); });
wrap('spawn', function (o, ...a) { // kapıdan giren müziği duyar
  const c = o(...a), M = this.S.muz; if (!c || !M?.on || c.kind === 'fix') return c; const g = this.muzikGuc(), q = MUZIK[M.k], v = !q ? 1 : q.sev.includes(c.type) ? 4 : q.sevmez.includes(c.type) ? -3 : 1; c.mood = Math.max(15, Math.min(98, c.mood + (v > 0 ? v * g : v))); if (q && v === 4 && this.chance(.12)) c.mzk = 1; return c;
});
