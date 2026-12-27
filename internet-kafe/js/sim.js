// VOLTKAN simülasyonu. DOM ve grafik bilmez; S düz JSON'dur, olduğu gibi kaydedilir.
import * as D from './data.js';
import * as E from './data2.js';
export const MIN_PER_SEC = 1.6, OPEN = 540, CLOSE = 1440;
export const COUNTER = [2.3, -3.6, 3.0, -.3], BAR = [5.35, -3.7, 6, -.3];
export const POS = { tea:[4.95,-1.0], grill:[4.95,-1.75], shelf:[4.95,-2.5], fridge:[4.95,-3.25], fuse:[5.45,-4.05], router:[5.45,-4.7], post:[3.5,-2.0], boxes:[-1.75,-.75], guard:[-1.1,-1.3] };
const QUEUE = [[1.8,-2],[1.8,-2.85],[1.7,-3.65],[.95,-4.05],[.15,-4.05],[-.55,-3.7]];
const ADD = new Set(['mood','tier','late','need','heat','servisK']);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rot = (r, x, z) => [[x, z], [z, -x], [-x, -z], [-z, x]][r & 3];

// ---------- 25 cm hücreli ızgarada yol bulma ----------
export const CELL = .25, X0 = -6, NX = 48;
export class Nav {
  constructor(d) { this.resize(d); }
  resize(d) { this.d = d; this.nz = Math.round((d + 2) / CELL); this.g = new Uint8Array(NX * this.nz); }
  ix(x) { return Math.max(0, Math.min(NX - 1, Math.floor((x - X0) / CELL))); }
  iz(z) { return Math.max(0, Math.min(this.nz - 1, Math.floor((z + this.d) / CELL))); }
  cx(i) { return X0 + (i % NX + .5) * CELL; }
  cz(i) { return -this.d + (Math.floor(i / NX) + .5) * CELL; }
  clear() {
    this.g.fill(0);
    for (let j = 0; j < this.nz; j++) for (let i = 0; i < NX; i++) {
      const x = X0 + (i + .5) * CELL, z = -this.d + (j + .5) * CELL;
      if (x < -5.75 || x > 5.75 || z < -this.d + .2) this.g[j * NX + i] = 1;
      if (z > -.2 && z < .45 && Math.abs(x) > .5) this.g[j * NX + i] = 1;
    }
  }
  block(x0, z0, x1, z1, pad = .1) {
    for (let j = this.iz(z0 - pad + .01); j <= this.iz(z1 + pad - .01); j++) for (let i = this.ix(x0 - pad + .01); i <= this.ix(x1 + pad - .01); i++) this.g[j * NX + i] = 1;
  }
  free(x, z) { return !this.g[this.iz(z) * NX + this.ix(x)]; }
  near(x, z, ok) { // en yakın boş (ve ok'a uyan) hücre
    let b = -1, bd = 1e9; const I = this.ix(x), J = this.iz(z);
    for (let j = Math.max(0, J - 6); j <= Math.min(this.nz - 1, J + 6); j++) for (let i = Math.max(0, I - 6); i <= Math.min(NX - 1, I + 6); i++) {
      const k = j * NX + i; if (this.g[k] || (ok && !ok[k])) continue;
      const d = (this.cx(k) - x) ** 2 + (this.cz(k) - z) ** 2; if (d < bd) { bd = d; b = k; }
    }
    return [b, Math.sqrt(bd)];
  }
  flood(x, z) {
    const s = this.near(x, z)[0], v = new Uint8Array(this.g.length); if (s < 0) return v;
    const q = [s]; v[s] = 1;
    while (q.length) { const k = q.pop(), i = k % NX; for (const [n, c] of [[k - 1, i > 0], [k + 1, i < NX - 1], [k - NX, k >= NX], [k + NX, k + NX < v.length]]) if (c && !v[n] && !this.g[n]) { v[n] = 1; q.push(n); } }
    return v;
  }
  path(x0, z0, x1, z1) {
    const s = this.near(x0, z0)[0], t = this.near(x1, z1)[0]; if (s < 0 || t < 0) return [[x1, z1]];
    const N = this.g.length, G = new Float32Array(N).fill(1e9), P = new Int32Array(N).fill(-1), done = new Uint8Array(N);
    const h = k => Math.hypot(k % NX - t % NX, Math.floor(k / NX) - Math.floor(t / NX));
    const heap = [[h(s), s]]; G[s] = 0;
    const push = e => { let i = heap.push(e) - 1; while (i && heap[i >> 1][0] > heap[i][0]) { [heap[i >> 1], heap[i]] = [heap[i], heap[i >> 1]]; i >>= 1; } };
    const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i, a = 2 * i + 1, b = a + 1; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; if (b < heap.length && heap[b][0] < heap[m][0]) m = b; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return r; };
    while (heap.length) {
      const k = pop()[1]; if (done[k]) continue; done[k] = 1; if (k === t) break;
      const i = k % NX, j = Math.floor(k / NX);
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= NX || b >= this.nz) continue;
        const n = b * NX + a; if (this.g[n] || done[n]) continue; if (di && dj && (this.g[j * NX + a] || this.g[b * NX + i])) continue;
        const c = G[k] + (di && dj ? 1.414 : 1); if (c < G[n]) { G[n] = c; P[n] = k; push([c + h(n), n]); }
      }
    }
    if (t !== s && P[t] < 0) return null;
    const r = []; for (let k = t; k !== -1; k = P[k]) r.push([this.cx(k), this.cz(k)]); r.reverse();
    const o = [r[0]]; let a = 0; // düz görüşle sadeleştir
    while (a < r.length - 1) { let b = r.length - 1; while (b > a + 1 && !this.los(r[a], r[b])) b--; o.push(r[b]); a = b; }
    return o;
  }
  los(a, b) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .1); for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; if (!this.free(x, z) || !this.free(x + .09, z) || !this.free(x - .09, z) || !this.free(x, z + .09) || !this.free(x, z - .09)) return false; } return true; }
}

export class Sim {
  constructor(rnd = Math.random) { this.rnd = rnd; this.ev = []; this.nav = new Nav(8); this.S = null; }
  emit(t, d = {}) { this.ev.push({ t, ...d }); }
  note(msg, kind = 'info') { this.emit('note', { msg, kind }); }
  R(a, b) { return a + this.rnd() * (b - a); }
  pick(a) { return a[Math.floor(this.rnd() * a.length)]; }
  chance(p) { return this.rnd() < p; }
  weighted(arr, w) { let s = 0; for (const x of arr) s += w(x); let r = this.rnd() * s; for (const x of arr) if ((r -= w(x)) <= 0) return x; return arr[arr.length - 1]; }
  id() { return ++this.S.nid; }

  // ---------- kurulum ----------
  newGame(name, diff = 'normal', tutor) {
    this.S = { v:1, diff, tutor:tutor ? 0 : -1, name: name || 'VOLTKAN Arena', nid:1, day:1, tday:1, min:OPEN, phase:'cards', money:6500, rep:22, lvl:1, xp:0, sp:0, perks:{}, upg:{}, size:0, floor:'concrete', floors:['concrete'], wall:'slate', walls:['slate'], led:'cyan', leds:['cyan','white'],
      price:1, places:[], custs:[], queue:[], litter:[], boxes:[], stock:{ cay:30, kola:10, cips:10 }, food:{}, hands:[], staff:[], cands:[], games:D.START_GAMES.map(g => ({ ...g, own:true, hype:1, day:0 })), buffs:[], card:null, cards:[], weather:'acik',
      contracts:[], regs:{}, seen:{}, reviews:[], hist:[], ledger:{}, today:null, event:null, nextEv:0, power:true, net:true, inspect:null, tour:null, league:0, trophies:0, hood:{ ...D.HOODS[0], i:0 }, branches:[], fp:0, fran:{}, tut:0, neg:0, loan:0, spawnAcc:0, stats:{ served:0, orders:0, repairs:0, catches:0, five:0, days:0, cleaned:0 }, lastEv:[], reroll:1 };
    this.S.money = E.DIFF[diff].money; this.ensure(); this.setupBranch(); this.dawn(true); this.addJob(this.tutorJob());
  }
  setupBranch() {
    const S = this.S; S.places = []; S.size = 0;
    for (const [x, r] of [[-4.6, 0], [-3.1, 0], [-1.6, 0]]) S.places.push(this.mkPlace('pc', x, -7.45, r));
    S.places.push(this.mkPlace('bin', 1.2, -7.6, 0));
    this.rebuild();
  }
  mkPlace(k, x, z, r) { const p = { id:this.id(), k, x, z, r }; if (k === 'pc') Object.assign(p, { tier:1, cond:88, dirt:5, broken:null, cust:null }); return p; }
  load(s) { this.S = s; this.ensure(); this.rebuild(); }
  get depth() { return D.SIZES[this.S.size].d; }
  get pcs() { return this.S.places.filter(p => p.k === 'pc'); }
  place(id) { return this.S.places.find(p => p.id === id); }
  cust(id) { return this.S.custs.find(c => c.id === id); }

  // ---------- yerleşim ----------
  rects(p) {
    const q = D.PLACE[p.k], R = (x0, z0, x1, z1) => { const a = rot(p.r, x0, z0), b = rot(p.r, x1, z1); return [p.x + Math.min(a[0], b[0]), p.z + Math.min(a[1], b[1]), p.x + Math.max(a[0], b[0]), p.z + Math.max(a[1], b[1])]; };
    const full = R(-q.w / 2, q.d0, q.w / 2, q.d1);
    return { full, solid: p.k === 'pc' ? [R(-.65, -.4, .65, .36), R(-.22, .5, .22, .92)] : q.wall || q.flat ? [] : q.solid ? q.solid.map(a => R(...a)) : [full] };
  }
  seat(p) { const a = rot(p.r, 0, D.PLACE[p.k].seat?.[0] ?? .7); return { x:p.x + a[0], z:p.z + a[1], r:p.r * Math.PI / 2 }; }
  grid(nav, places) {
    nav.resize(this.depth); nav.clear(); nav.block(...COUNTER, .05); nav.block(...BAR, .05);
    for (const z of [-4, -8, -12]) if (z > -this.depth + .5) { nav.block(-6, z - .2, -5.8, z + .2); nav.block(5.8, z - .2, 6, z + .2); }
    for (const p of places) for (const s of this.rects(p).solid) nav.block(...s, .04);
  }
  rebuild() { this.grid(this.nav, this.S.places); for (const c of this.S.custs) if (c.path) this.repath(c); for (const s of this.S.staff) s.path = null; }
  canPlace(k, x, z, r, ignore) {
    const p = { k, x, z, r }, q = D.PLACE[k], f = this.rects(p).full, e = .01; if (q.wall) return this.canHang(p, ignore); if (q.flat) { if (f[0] < -5.95 || f[2] > 5.95 || f[1] < -this.depth + .02 || f[3] > -.3) return 'Duvara sığmıyor'; for (const o of this.S.places) if (o.id !== ignore && D.PLACE[o.k].flat) { const g = this.rects(o).full; if (f[0] < g[2] - e && f[2] > g[0] + e && f[1] < g[3] - e && f[3] > g[1] + e) return 'Başka bir halının üstüne biniyor'; } return null; }
    if (f[0] < -5.95 || f[2] > 5.95 || f[1] < -this.depth + .02 || f[3] > -.75) return 'Duvara sığmıyor';
    if (f[2] > -1 && f[3] > -4.45) return 'Giriş ve sıra yolu boş kalmalı';
    if (f[2] > 2.3 && f[3] > -5.15) return 'Kasa arkası boş kalmalı';
    for (const zc of [-4, -8, -12]) if (zc > -this.depth + .5 && f[1] < zc + .18 && f[3] > zc - .18 && (f[0] < -5.82 || f[2] > 5.82)) return 'Kolona çarpıyor';
    if (f[2] > 4.7 && f[3] > -7.15 && f[1] < -5.75) return 'Atölye kapısının önü boş kalmalı';
    const others = this.S.places.filter(o => o.id !== ignore && !D.PLACE[o.k].wall && !D.PLACE[o.k].flat);
    for (const o of others) { const g = this.rects(o).full; if (f[0] < g[2] - e && f[2] > g[0] + e && f[1] < g[3] - e && f[3] > g[1] + e) return 'Başka bir eşyayla çakışıyor'; }
    const nav = new Nav(this.depth); this.grid(nav, [...others, p]); const ok = nav.flood(0, -.6);
    for (const o of [...others, p]) if (o.k === 'pc' || D.PLACE[o.k].seat) { const s = this.seat(o); if (nav.near(s.x, s.z, ok)[1] > .75) return 'Koltuklara ulaşım kapanıyor'; }
    for (const q of ['post', 'fuse', 'router']) if (nav.near(...POS[q], ok)[1] > .5) return 'Kasa yolu kapanıyor';
    return null;
  }
  canHang(p, ignore) { // duvara asılanlar: duvar boyunca çakışmasın, kapı ve panolara binmesin
    const w = D.PLACE[p.k].w / 2, back = p.r === 0, a = back ? p.x : p.z, d = this.depth; if (back ? Math.abs(p.z + d - .03) > .3 : Math.abs(Math.abs(p.x) - 5.985) > .3) return 'Duvara yaklaştır'; if (back) { if (a - w < -5.9 || a + w > 5.9) return 'Duvara sığmıyor'; } else { if (a - w < -d + .05 || a + w > -.35) return 'Duvara sığmıyor'; if (p.r === 3 && a + w > -7.08) return 'Bu duvar kasa ve atölyenin'; for (const zc of [-4, -8, -12]) if (zc > -d + .5 && a - w < zc + .2 && a + w > zc - .2) return 'Kolona denk geliyor'; }
    for (const o of this.S.places) if (o.id !== ignore && D.PLACE[o.k].wall && o.r === p.r) { const b = back ? o.x : o.z, v = D.PLACE[o.k].w / 2; if (a - w < b + v - .01 && a + w > b - v + .01) return 'Başka bir şey asılı'; } return null;
  }
  placeCost(k) { const n = this.S.places.filter(p => p.k === k).length; if (D.PLACE[k].dk) return Math.round(D.PLACE[k].cost * (1 + n * .06) / 10) * 10; return Math.round(D.PLACE[k].cost * (k === 'pc' ? this.hw() : 1) * (k === 'plant' || k === 'lamp' ? 1 + n * .25 : k === 'arcade' || k === 'vending' ? 1 + n * .6 : 1) / 10) * 10; }
  buyPlace(k, x, z, r) {
    const e = this.canPlace(k, x, z, r); if (e) return e; const c = this.placeCost(k); if (!this.pay(c, 'Demirbaş')) return 'Para yetmiyor';
    this.S.places.push(this.mkPlace(k, x, z, r)); if (k === 'pc') this.track('buypc', 1); this.rebuild(); this.emit('layout'); this.emit('sfx', { s:'place' }); this.tut('buy'); return null;
  }
  movePlace(id, x, z, r) { const e = this.canPlace(this.place(id).k, x, z, r, id); if (e) return e; Object.assign(this.place(id), { x, z, r }); this.rebuild(); this.emit('layout'); this.emit('sfx', { s:'place' }); return null; }
  sellValue(p) { return Math.round((p.k === 'pc' ? this.tierValue(p.tier) * .5 * (.5 + p.cond / 200) : D.PLACE[p.k].cost * .5) / 10) * 10; }
  sellPlace(id) { const p = this.place(id); if (!p || p.cust) return 'Şu an kullanılıyor'; if (p.k === 'pc' && this.pcs.length <= 1) return 'Son bilgisayarını satamazsın'; this.earn(this.sellValue(p), 'Satış', true); this.S.places = this.S.places.filter(o => o !== p); this.rebuild(); this.emit('layout'); return null; }

  // ---------- çarpanlar ----------
  mods() { const S = this.S, a = [S.hood.mods, D.WEATHER[S.weather].m]; if (S.card) a.push(D.CARDS.find(c => c.id === S.card).m); for (const b of S.buffs) a.push({ [b.k]:b.v }); for (const r of D.REGULARS) if (S.regs[r.id] >= r.steps.length) a.push(r.bonus); return a.concat(this.mods2()); }
  mod(k) { const add = ADD.has(k); let v = add ? 0 : 1; for (const m of this.mods()) if (m[k] !== undefined) v = add ? v + m[k] : v * m[k]; return v; }
  perk(k) { return this.S.perks[k] || 0; }
  fr(k) { return this.S.fran[k] || 0; }
  up(k) { return this.S.upg[k] || 0; }
  hw() { return this.mod('hw') * (1 - .05 * this.perk('hurda')) * (1 - .06 * this.fr('arge')); }
  income() { return this.mod('income') * (1 + .01 * this.perk('usta2')); }
  tierValue(t) { return 3800 * Math.pow(1.5, t - 1); }
  upgradeCost(p) { return Math.round((this.tierValue(p.tier + 1) - this.tierValue(p.tier)) * .95 * this.hw() / 10) * 10; }
  upgradePC(id) { const p = this.place(id); if (p.tier >= this.maxTier()) return 'Sıradaki nesil için seviye atla'; if (!this.pay(this.upgradeCost(p), 'Donanım')) return 'Para yetmiyor'; p.tier++; p.cond = Math.max(p.cond, 90); if (p.broken) { p.broken = null; } this.emit('layout'); this.emit('sfx', { s:'upgrade' }); this.track('up', 1); return null; }
  maxTier() { return 2 + Math.floor(this.S.lvl / 2.5); }
  rate(tier) { return 42 * Math.pow(1.28, tier - 1) * this.S.price * this.mod('price'); }
  fairMul() { return (1 + this.S.rep / 220) * Math.min(1.5, this.mod('spend')); }
  comfort() { const S = this.S; let c = D.FLOORS[S.floor].c + D.WALLS[S.wall].c + this.up('ac') * 3; for (const p of S.places) c += D.PLACE[p.k].comfort || 0; return Math.min(60, c); }
  dirtiness() { const S = this.S, n = Math.max(3, this.seats.length); return clamp((S.litter.length * 9 + this.seats.reduce((a, p) => a + p.dirt, 0) / n * .5) / (this.depth / 8), 0, 100); }

  // ---------- para ve ilerleme ----------
  pay(n, why, force) { if (!force && this.S.money < n) return false; this.S.money -= n; this.S.ledger[why] = (this.S.ledger[why] || 0) - n; this.emit('money', { n:-n }); return true; }
  earn(n, why, raw) { n = Math.round(raw ? n : n * this.income()); this.S.money += n; this.S.ledger[why] = (this.S.ledger[why] || 0) + n; if (!raw) { this.S.today.earn += n; this.track('earn', n); } this.emit('money', { n }); return n; }
  xpNeed(l = this.S.lvl) { return Math.round(70 * Math.pow(l, 1.72)); }
  addXp(n) { const S = this.S; S.xp += n * this.mod('xp'); while (S.xp >= this.xpNeed()) { S.xp -= this.xpNeed(); S.lvl++; S.sp++; this.emit('level', { lvl:S.lvl }); if (S.contracts.length < 3) this.fillContracts(); } }
  addRep(d) { const S = this.S; if (d > 0) d *= this.mod('rep') * (1.04 - S.rep / 100); S.rep = clamp(S.rep + d, 0, 100); }
  perkUp(k) { const S = this.S, p = D.PERKS[k]; if (S.sp < 1 || this.perk(k) >= p.max) return false; S.sp--; S.perks[k] = this.perk(k) + 1; this.emit('sfx', { s:'upgrade' }); return true; }
  buyUpg(k) { const u = D.UPG[k], l = this.up(k); if (l >= u.max || this.S.lvl < u.lvl) return 'Kilitli'; if (!this.pay(u.cost[l], 'Yatırım')) return 'Para yetmiyor'; this.S.upg[k] = l + 1; this.emit('layout'); this.emit('sfx', { s:'upgrade' }); return null; }
  buyStyle(kind, k) { const S = this.S, T = { floor:D.FLOORS, wall:D.WALLS, led:D.LEDS }[kind], own = S[kind + 's']; if (!own.includes(k)) { const c = kind === 'led' ? 1200 : T[k].cost; if (!this.pay(c, 'Dekor')) return 'Para yetmiyor'; own.push(k); } S[kind] = k; this.emit('style'); return null; }
  expand() { const S = this.S, n = D.SIZES[S.size + 1]; if (!n || S.lvl < n.lvl) return 'Kilitli'; if (S.phase === 'open' || S.phase === 'closing') return 'Tadilat için dükkân kapalı olmalı'; if (!this.pay(n.cost, 'Tadilat')) return 'Para yetmiyor'; S.size++; this.rebuild(); this.emit('room'); return null; }
  takeLoan() { const S = this.S; if (S.loan > 0) return 'Önce eski krediyi kapat'; const n = 4000 + S.lvl * 1500; S.loan = Math.round(n * 1.2); S.money += n; return null; }
  payLoan() { const S = this.S; if (S.money < S.loan) return 'Para yetmiyor'; S.money -= S.loan; S.loan = 0; return null; }

  // ---------- gün döngüsü ----------
  dawn(first) {
    const S = this.S; S.min = OPEN; S.phase = 'cards'; S.custs = []; S.queue = []; S.hands = []; S.event = null; S.inspect = null; S.power = S.net = true; S.buffs = []; S.card = null; S.nextEv = OPEN + this.R(90, 200); S.spawnAcc = .6; S.food = {}; S.ledger = {}; S.reroll = 1;
    for (const p of S.places) if (p.cust) p.cust = null;
    S.today = { earn:0, served:0, lost:0, stars:[0,0,0,0,0], orders:0, start:S.money, rep:S.rep };
    S.weather = first ? 'acik' : this.weighted(['acik','bulut','yagmur','sicak','soguk'], k => ({ acik:5, bulut:3, yagmur:2.2, sicak:Math.floor(S.tday / 14) % 2 ? .4 : 2, soguk:Math.floor(S.tday / 14) % 2 ? 2 : .4 })[k]);
    if (!first) S.rep *= .985; this.dealCards(); this.fillContracts(); this.fillCands();
    if (!first && S.tday % 3 === 0) this.releaseGame();
    for (const g of S.games) g.hype = clamp(g.hype * this.R(.86, 1.1), .35, 3);
    for (const s of S.staff) { s.x = 4; s.z = -4.4; s.task = null; s.path = null; }
    this.dawn2(first); this.emit('dawn');
  }
  dealCards() { const S = this.S, pool = D.CARDS.filter(c => !S.lastCards || !S.lastCards.includes(c.id)), out = []; while (out.length < 3) { const c = this.weighted(pool, c => out.includes(c.id) ? 0 : [0, 10, 5, 1.3 + S.lvl * .05][c.r || 1]); if (!out.includes(c.id)) out.push(c.id); } S.cards = out; }
  rerollCards() { if (this.S.reroll < 1) return; this.S.reroll--; this.S.lastCards = this.S.cards; this.dealCards(); }
  pickCard(id) { const S = this.S; S.card = id; S.lastCards = S.cards; S.phase = 'prep'; this.emit('phase'); }
  openShop() { const S = this.S; if (S.phase !== 'prep') return; S.phase = 'open'; this.open2(); this.tut('open'); this.emit('phase'); this.emit('sfx', { s:'bell' }); }
  closeAt() { return CLOSE + this.mod('late'); }
  dayEnd() {
    const S = this.S; S.phase = 'summary'; const c = { rent:this.rentCost(), wages:S.staff.reduce((a, s) => a + s.wage, 0) };
    this.pay(c.rent, 'Kira', true); this.sayac(); if (c.wages) this.pay(c.wages, 'Maaşlar', true);
    for (const b of S.branches) this.earn(b.inc, 'Şubeler', true);
    if (S.loan) { const k = Math.min(S.loan, Math.ceil(S.loan * .1 + 100)); this.pay(k, 'Kredi', true); S.loan -= k; }
    let mach = 0; for (const p of S.places) if (D.PLACE[p.k].income) mach += D.PLACE[p.k].income * this.R(.7, 1.3) * (.6 + S.rep / 120); if (mach) this.earn(mach, 'Makineler');
    for (const s of S.staff) { s.xp += 1 * (D.TRAITS[s.trait].learn || 1); if (s.xp >= s.skill * 4 && s.skill < 10) { s.xp = 0; s.skill++; s.wage = Math.round(s.wage * 1.1); this.note(`${s.name} tecrübe kazandı, artık ${s.skill} yıldız.`, 'good'); } }
    this.dayEnd2(); S.today.profit = S.money - S.today.start; S.today.repD = S.rep - S.today.rep; S.hist.push({ d:S.tday, e:S.today.earn, p:S.today.profit, r:Math.round(S.rep) }); if (S.hist.length > 60) S.hist.shift(); S.stats.days++;
    if (S.today.lost === 0 && S.today.served > 5) { S.today.perfect = true; this.addXp(40); }
    S.custs = []; S.queue = []; S.boxes.forEach(b => b.here = true);
    S.neg = S.money < 0 ? S.neg + 1 : 0; this.emit('phase');
  }
  nextDay() { const S = this.S; if (S.neg >= 3) { S.money = 2500; S.loan = Math.max(S.loan, 5000); S.neg = 0; S.staff = []; this.note('Kasa üç gündür ekside. Amcan devreye girdi: borçlar kapandı, personel ayrıldı, ona 5.000 ₺ borçlusun.', 'bad'); } S.day++; S.tday++; this.dawn(); }
  rentCost() { return Math.round(D.SIZES[this.S.size].rent * this.mod('rent') * (1 + .3 * this.S.hood.i)); }
  powerCost() { return Math.round(this.pcs.reduce((a, p) => a + 12 + p.tier * 9, 0) * this.mod('power') * (1 - .08 * this.perk('enerji')) + this.up('ac') * 25); }

  // ---------- oyun piyasası ----------
  tech() { return 1 + .13 * Math.pow(this.S.day + this.S.hood.i * 4, .85); }
  releaseGame() {
    const S = this.S, genre = this.pick(Object.keys(D.GENRES)), [a, b] = D.GAME_WORDS[genre]; let ad = `${this.pick(a)} ${this.pick(b)}`; const n = S.games.filter(g => g.ad.startsWith(ad)).length; if (n) ad += ` ${n + 1}`;
    const g = { id:'g' + this.id(), ad, genre, req:+(this.tech() * this.R(.75, 1.2)).toFixed(1), own:false, hype:this.R(1.6, 2.8), day:S.tday, cost:Math.round((500 + this.tech() * 420 + S.lvl * 60) / 50) * 50 };
    S.games.push(g); if (S.games.length > 14) { const o = S.games.filter(x => x !== g && x.id !== 'g8').sort((x, y) => x.hype - y.hype)[0]; S.games.splice(S.games.indexOf(o), 1); }
    this.note(`Yeni oyun çıktı: ${ad} (${D.GENRES[genre]}). Lisansını Oyunlar sekmesinden alabilirsin.`, 'good');
  }
  buyGame(id) { const g = this.S.games.find(x => x.id === id); if (!g || g.own) return 'Zaten var'; if (!this.pay(g.cost, 'Lisans')) return 'Para yetmiyor'; g.own = true; this.emit('sfx', { s:'upgrade' }); return null; }

  // ---------- müşteri ----------
  curve(h) { const m = this.mod('morning'), e = this.mod('evening'); return h < 12 ? .55 * m : h < 16 ? .95 : h < 19 ? 1.2 * e : h < 23 ? 1.55 * e : 1 * e; }
  lambda() {
    const S = this.S, n = this.pcs.filter(p => !p.broken).length; const pr = S.price * this.mod('price') / this.fairMul(), pf = clamp(1.75 - .85 * pr, .12, 1.35); let v = Math.max(1.3, n * .52) * this.curve(S.min / 60) * (.5 + S.rep / 110) * pf * this.mod('spawn') * (1 + .06 * this.perk('reklam')) * (1 + .08 * this.fr('marka')) * (1 + .05 * this.up('sign')) * (.9 + this.comfort() / 200);
    if (this.mod('heat') && !this.up('ac')) v *= .7; if (S.tour?.live) v *= 1.6; return v;
  }
  spawn(opt = {}) {
    const S = this.S, reg = opt.reg && D.REGULARS.find(r => r.id === opt.reg); const type = reg ? reg.type : opt.type || this.weighted(Object.keys(D.TYPES), k => D.TYPES[k].w * (S.hood.bias === k ? 3 : 1) * (k === 'gececi' && S.min < 1080 ? .3 : 1) * (S.tour?.live && k === 'espor' ? 6 : 1)), T = D.TYPES[type];
    const fem = reg ? reg.look[0] === 'F' : this.chance(type === 'emekli' ? .2 : .42), used = new Set(S.custs.map(c => c.look));
    let looks = fem ? D.F_LOOKS : type === 'emekli' ? ['Male_Adult_03','Male_Adult_14','Male_Adult_02','Male_Adult_13'] : type === 'beyaz' ? ['Male_Adult_08','Male_Adult_02','Male_Adult_13','Male_Adult_14','Male_Adult_20'] : D.M_LOOKS.slice(2); const fr = looks.filter(l => !used.has(l)); if (fr.length) looks = fr;
    const gs = S.games.filter(g => T.genres.includes(g.genre)), game = this.weighted(gs.length ? gs : S.games, g => g.hype * (g.own ? 1 : .55)); const side = this.chance(.5) ? -1 : 1;
    const c = { id:this.id(), look:reg ? reg.look : this.pick(looks), fem, name:reg ? reg.ad : `${this.pick(fem ? D.F_NAMES : D.M_NAMES)} ${this.pick(D.SURNAMES)}`, type, game:game.id, need:Math.max(.5, +(game.req + T.need * .5 + this.mod('need') + S.rep / 160).toFixed(1)), mins:Math.round(this.R(...T.mins) * this.mod('mins')), mood:clamp(66 + this.mod('mood') + this.comfort() * .25 + this.R(-6, 6), 20, 96), pat:T.pat * this.mod('patience') * (1 + .1 * this.perk('sabir')) * (1 + .12 * S.places.filter(p => p.k === 'sofa').length), wait:0, state:'walk', x:side * 13, z:this.R(1.7, 2.3), h:0, sp:this.R(1.15, 1.45), st:null, tab:0, order:null, orders:0, kind:'in', reg:opt.reg || null, side };
    if (!reg) { if (S.tday > 1 && this.chance(.045 * this.mod('loud') * (1 - .2 * this.up('sound')))) c.willLoud = true; if (S.tday > 1 && this.chance(.06)) c.enc = Math.floor(this.rnd() * D.ENCOUNTERS.length); }
    if (opt.fix ? S.queue.length >= QUEUE.length : this.bakan().length >= 7) return null;
    S.custs.push(c); if (opt.fix) { c.kind = 'fix'; S.queue.push(c.id); this.goQueue(c); } else this.girer(c); return c;
  }
  goQueue(c) { const q = QUEUE[Math.min(this.S.queue.indexOf(c.id), QUEUE.length - 1)]; c.state = 'queue'; c.qi = this.S.queue.indexOf(c.id); this.go(c, q[0], q[1]); }
  go(c, x, z) { c.goal = [x, z]; this.repath(c); }
  repath(c) { if (!c.goal) return; const out = c.z > .3, [x, z] = c.goal, a = out ? [0, -.45] : [c.x, c.z]; if (z > .3) { const p = this.nav.path(a[0], a[1], 0, -.45) || []; c.path = [...(out ? [] : p), [0, .7], [0, 1.6], [x, z]]; } else { const p = this.nav.path(a[0], a[1], x, z) || [[x, z]]; c.path = out ? [...(Math.abs(c.x) > .6 ? [[0, 1.5]] : []), [0, .7], ...p] : p; if (c.exact) c.path.push([x, z]); } }
  walk(c, dt, sp) { if (!c.path || !c.path.length) return true; let d = sp * dt; c.mv = sp; while (d > 0 && c.path.length) { const [x, z] = c.path[0], dx = x - c.x, dz = z - c.z, l = Math.hypot(dx, dz); if (l > .001) c.h = Math.atan2(dx, dz); if (l <= d) { c.x = x; c.z = z; d -= l; c.path.shift(); } else { c.x += dx / l * d; c.z += dz / l * d; d = 0; } } if (!c.path.length) { c.path = null; return true; } return false; }
  freePCs() { return this.pcs.filter(p => !p.cust && !p.broken); }
  fit(c, p) { return p.tier + this.mod('tier') - c.need; }
  bestPC(c) { return this.freePCs(c).sort((a, b) => { const s = p => { const f = this.fit(c, p); return (f >= 0 ? 100 - f * 6 : f * 40) - p.dirt * .2 - (100 - p.cond) * .1; }; return s(b) - s(a); })[0]; }
  front() { const c = this.cust(this.S.queue[0]); return c && !c.path && c.state === 'queue' ? c : null; }
  leaveQueue(c) { const S = this.S; S.queue = S.queue.filter(i => i !== c.id); for (const i of S.queue) { const o = this.cust(i); if (o && o.qi !== S.queue.indexOf(i)) this.goQueue(o); } }
  checkin(cid, pid, byPlayer) {
    const c = this.cust(cid), p = this.place(pid); if (!c || !p || p.cust || p.broken || c.kind !== 'in') return false; this.leaveQueue(c); p.cust = c.id; c.st = p.id; c.state = 'toSeat'; c.left = c.mins; c.t0 = this.S.min; const f = this.fit(c, p); c.fit = f; if (f >= -.05) { this.track('fit', 1); c.mood += 4; } else c.mood += Math.max(-26, f * 13); const g = this.S.games.find(g => g.id === c.game); if (g && !g.own) c.mood -= 9;
    const s = this.seat(p); c.exact = true; this.go(c, s.x, s.z); this.emit('sfx', { s:'ok' }); if (byPlayer) { this.addXp(2); this.tut('checkin'); } return true;
  }
  reject(cid) { const c = this.cust(cid); if (!c) return; this.leaveQueue(c); this.addRep(-.4); this.exit(c, 0); }
  exit(c, stars) { const S = this.S; c.exact = false; c.state = 'leave'; c.order = null; const p = this.place(c.st); if (p) { if (p.cust === c.id) p.cust = null; c.st = null; } if (stars) this.rate5(c, stars); else if (stars === 0) S.today.lost++; this.go(c, c.side * 13, 2); }
  rate5(c, stars) {
    const S = this.S; S.today.stars[stars - 1]++; this.addRep((stars - 3) * .55); const g = S.games.find(g => g.id === c.game); if (stars === 5) { this.track('five', 1); this.trial('five'); S.stats.five++; }
    if (this.chance(stars < 3 || stars === 5 ? .6 : .25)) { S.reviews.unshift({ n:c.name, s:stars, t:this.pick(D.REVIEWS[stars]).replace('{oyun}', g ? g.ad : 'Oyunum'), d:S.tday }); S.reviews.length = Math.min(S.reviews.length, 14); }
    this.emit('stars', { id:c.id, stars });
  }
  bill(c) { const p = this.place(c.st) || { tier:c.tier || 1, k:c.pk || 'pc' }; const T = D.TYPES[c.type]; const hrs = c.played / 60; return Math.max(10, Math.round((hrs * this.rateOf(c.pk || p.k, c.tier || p.tier) * (.85 + T.spend * .15) + c.tab) / 5) * 5); }
  startPay(cid) {
    const c = this.cust(cid); if (!c || c.kind !== 'out') return null; if (c.payinfo) return c.payinfo; const total = this.bill(c); if (this.chance(.45)) return c.payinfo = { card:true, total };
    const notes = [50, 100, 200, 500, 1000, 2000, 5000, 10000]; let given = notes.find(n => n > total) || Math.ceil(total / 5000 + .01) * 5000; if (total > 200 && this.chance(.6)) given = Math.ceil((total + 1) / 100) * 100; const ch = given - total, o = new Set([ch]); let g = 0; while (o.size < 4 && g++ < 60) { const v = ch + this.pick([-10, 10, -5, 5, 50, -50, 20, -20, 15]); if (v > 0 && v < given) o.add(v); } let f = 5; while (o.size < 4) { o.add(ch + f * 7); f += 5; }
    return c.payinfo = { total, given, change:ch, options:[...o].sort((a, b) => a - b) };
  }
  finishPay(cid, ok, byPlayer, over = 0) {
    const c = this.cust(cid), S = this.S; if (!c || c.kind !== 'out') return; this.leaveQueue(c); const total = c.payinfo?.total || this.bill(c), food = Math.min(total, Math.round(c.tab)); if (food) { const f = this.earn(food, 'Yiyecek içecek'); this.track('food', f); } this.earn(total - food, 'Masa ücreti');
    if (ok) c.mood += byPlayer ? 3 : 0; else { c.mood -= 12; if (over) this.pay(over, 'Kasa açığı', true); }
    const T = D.TYPES[c.type]; if (c.mood > 72 && this.chance(.45)) { const t = Math.max(5, Math.round(total * this.R(.05, .16) * T.tip * (1 + .2 * this.perk('esnaf')) * this.mod('tip') / 5) * 5); this.earn(t, 'Bahşiş'); this.emit('float', { id:c.id, txt:`+${t} ₺ bahşiş` }); }
    S.today.served++; S.stats.served++; this.track('serve', 1); this.trial('serve'); this.track('type', 1, c.type); const g = S.games.find(g => g.id === c.game); if (g) this.track('genre', 1, g.genre); this.addXp(6); this.emit('sfx', { s:'cash' }); if (byPlayer) this.tut('pay'); if (c.payinfo && !c.payinfo.card && ok && byPlayer) this.track('exact', 1);
    this.exit(c, this.starsOf(c.mood - S.rep * .13));
  }
  starsOf(m) { return m >= 78 ? 5 : m >= 62 ? 4 : m >= 45 ? 3 : m >= 28 ? 2 : 1; }

  // ---------- oyuncunun eylemleri ----------
  handCap() { return 2 + this.up('tray') * 2; }
  handSpeed() { return 1 / (1 + .12 * this.perk('hizli')); }
  pending(src) { const held = [...this.S.hands]; return this.S.custs.filter(c => c.order && !c.order.by).filter(c => { const i = held.indexOf(c.order.item); if (i >= 0) { held.splice(i, 1); return false; } return !src || D.ITEMS[c.order.item].src === src; }).sort((a, b) => b.order.t - a.order.t); }
  grab(src) { const S = this.S; if (S.hands.length >= this.handCap()) return 'Ellerin dolu'; const o = this.pending(src).find(c => (S.stock[c.order.item] || 0) > 0); if (!o) return this.pending(src).length ? 'Stok bitti' : 'Buradan bekleyen sipariş yok'; const it = o.order.item; S.stock[it]--; S.hands.push(it); this.emit('sfx', { s:D.ITEMS[it].src }); this.emit('hands'); return null; }
  dropHands() { const S = this.S; for (const i of S.hands) S.stock[i] = (S.stock[i] || 0) + 1; S.hands = []; this.emit('hands'); }
  deliver(cid, staff) {
    const S = this.S, c = this.cust(cid); if (!c?.order) return false; const it = c.order.item; if (!staff) { const i = S.hands.indexOf(it); if (i < 0) return false; S.hands.splice(i, 1); this.emit('hands'); }
    c.tab += D.ITEMS[it].price * this.foodMul(it); c.mood += (c.order.t < 25 ? 9 : 4) + this.mod('servisK'); c.order = null; c.eat = 14; c.item = it; c.orders++; S.stats.orders++; S.today.orders++; this.track('order', 1); this.trial('order'); this.addXp(4); this.emit('sfx', { s:'serve' }); if (!staff) this.tut('order'); return true;
  }
  foodMul(it) { return (this.S.food[it] || 1) * this.mod('food') * (1 + .04 * (this.S.lvl - 1)) * (1 + .25 * (this.mod('spend') - 1)); }
  clean(id) { const S = this.S, l = S.litter.find(x => x.id === id); if (!l) return; S.litter = S.litter.filter(x => x !== l); S.stats.cleaned++; this.track('clean', 1); this.addXp(2); this.emit('sfx', { s:'sweep' }); if (S.inspect) S.inspect.n--; }
  wipe(id) { const p = this.place(id); if (!p) return; p.dirt = 0; this.S.stats.cleaned++; this.track('clean', 1); this.addXp(2); this.emit('sfx', { s:'sweep' }); }
  repair(id, q = 1) { const p = this.place(id); if (!p) return; const c = this.cust(p.cust); if (c) c.mood += 8; if (p.broken) { this.S.stats.repairs++; this.track('repair', 1); this.addXp(12); } p.broken = null; p.cond = clamp(p.cond + 35 * q, 60, 100); this.emit('layout'); this.emit('sfx', { s:'fixed' }); }
  warn(cid) { const c = this.cust(cid); if (!c) return ''; c.warned = (c.warned || 0) + 1; this.addXp(3); if (this.chance(.7) || c.warned > 1) { c.loud = false; c.willLoud = false; return 'Tamam patron, kusura bakma.'; } c.mood -= 5; return 'Sana ne be!'; }
  kick(cid) { const c = this.cust(cid); if (!c) return; for (const o of this.S.custs) if (o !== c && o.state === 'play') o.mood += 3; this.addRep(-.3); this.exit(c, null); this.emit('sfx', { s:'bad' }); }
  fixPower() { this.S.power = true; this.addXp(10); this.note('Elektrik geri geldi.', 'good'); this.emit('sfx', { s:'fixed' }); this.emit('light'); }
  fixNet() { this.S.net = true; this.addXp(10); this.note('Bağlantı geri geldi.', 'good'); this.emit('sfx', { s:'fixed' }); }
  itemCost(k) { return D.ITEMS[k].cost * this.mod('stock') * (1 - .07 * this.perk('pazar')) * (1 - .08 * this.fr('depo')); }
  orderStock(list) { let t = 0; for (const [k, n] of list) t += Math.round(this.itemCost(k) * n); if (!t) return 'Boş liste'; if (!this.pay(t, 'Stok')) return 'Para yetmiyor'; const S = this.S; if (S.phase === 'open' || S.phase === 'closing') { S.boxes.push({ id:this.id(), list, at:S.min + 25, here:false }); this.note('Toptancı yola çıktı, yarım saate kapıda.'); } else { S.boxes.push({ id:this.id(), list, at:0, here:true }); this.note('Koli kapıda. Al, dolaba ve rafa diz.'); this.emit('boxes'); } this.tut('stock'); this.emit('sfx', { s:'ok' }); return null; }
  unbox(b) { for (const [k, n] of b.list) this.S.stock[k] = (this.S.stock[k] || 0) + n; this.S.boxes = this.S.boxes.filter(x => x !== b); this.addXp(4); this.emit('sfx', { s:'place' }); this.emit('boxes'); }

  // ---------- hikâye, olay ----------
  talk(cid) { const c = this.cust(cid); if (!c) return null; if (c.reg && !c.told) { const r = D.REGULARS.find(r => r.id === c.reg), i = this.S.regs[c.reg] || 0; if (r.steps[i]) return { title:r.ad, step:i, total:r.steps.length, reg:r, ...r.steps[i] }; } if (c.enc !== undefined && !c.told) { const e = D.ENCOUNTERS[c.enc]; return { title:c.name, d:e.d.replace('{ad}', c.name.split(' ')[0]), c:e.c }; } return null; }
  choose(src, i, cid) {
    const S = this.S, c = this.cust(cid), ch = src.c[i]; if (ch.need && S.money < ch.need) return null; const ok = ch.chance === undefined || this.chance(ch.chance); this.fx(ok ? ch.fx : ch.bad || {});
    if (c) { c.told = true; c.mood += 6; this.track('story', 1); this.addXp(10); if (c.reg) { S.regs[c.reg] = (S.regs[c.reg] || 0) + 1; S.seen[c.reg] = S.tday; if (S.regs[c.reg] >= src.total) this.note(`${src.title} artık kafenin ailesinden. Kalıcı bonus: ${src.reg.bonusT}`, 'good'); } }
    this.emit('sfx', { s:ok ? 'ok' : 'bad' }); return ok ? ch.r : ch.rb || ch.r;
  }
  fx(f) {
    const S = this.S; if (f.money) f.money > 0 ? this.earn(f.money, 'Olaylar', true) : this.pay(-f.money, 'Olaylar', true); if (f.moneyPct) this.pay(Math.max(100, Math.round(Math.max(0, S.money) * -f.moneyPct)), 'Olaylar', true); if (f.rep) this.addRep(f.rep); if (f.xp) this.addXp(f.xp); if (f.mood) for (const c of S.custs) c.mood = clamp(c.mood + f.mood, 5, 100);
    if (f.buff) { const [k, v, dk, k2, v2] = f.buff; S.buffs.push({ k, v, until:S.min + dk }); if (k2) S.buffs.push({ k:k2, v:v2, until:S.min + dk }); } if (f.group) S.group = (S.group || 0) + f.group; if (f.byMood) { const m = this.avgMood(); this.addRep(m > 60 ? f.byMood : -f.byMood / 2); }
    if (f.repair) for (const p of this.pcs) { p.broken = null; p.cond = 100; } if (f.upg) { const l = this.pcs.sort((a, b) => a.tier - b.tier).slice(0, f.upg); for (const p of l) { p.tier++; p.cond = 95; } } if (f.repair || f.upg) this.emit('layout');
  }
  avgMood() { const a = this.S.custs.filter(c => c.state === 'play'); return a.length ? a.reduce((s, c) => s + c.mood, 0) / a.length : 65; }
  trigger() {
    const S = this.S, l = D.EVENTS.filter(e => S.tday >= e.min && !S.lastEv.includes(e.id)); if (!l.length) return; const e = this.pick(l); S.lastEv.push(e.id); if (S.lastEv.length > 6) S.lastEv.shift();
    if (e.act === 'power') { S.power = false; this.emit('light'); this.emit('sfx', { s:'power' }); this.note(`${e.ad}! ${e.d}`, 'bad'); } else if (e.act === 'net') { if (this.chance(.17 * this.up('net'))) return; S.net = false; this.note(`${e.ad}! ${e.d}`, 'bad'); this.emit('sfx', { s:'bad' }); }
    else if (e.act === 'inspect') { S.inspect = { until:S.min + 75, n:0 }; this.note(`${e.ad}! ${e.d} Bir saatin var.`, 'bad'); } else { S.event = e.id; this.emit('event', { id:e.id }); }
  }
  eventChoose(i) { const e = D.EVENTS.find(x => x.id === this.S.event); if (!e) return ''; const r = this.choose(e, i); if (r) this.S.event = null; return r; }

  // ---------- hedefler ----------
  fillContracts() { const S = this.S; while (S.contracts.length < 3) { const pool = D.CONTRACTS.filter(c => S.lvl >= (c.lvl || 1) && this.acik(c.nd) && !S.contracts.some(x => x.k === c.k) && S.lastC !== c.k), c = this.pick(pool), L = S.lvl; let n = Math.round((c.n[0] + c.n[1] * (L - 1)) * this.R(.8, 1.25)); if (c.money) n = Math.round(n / 50) * 50; n = Math.max(1, n); const o = { id:this.id(), k:c.k, n, p:0 }; if (c.k === 'genre') o.x = this.pick(Object.keys(D.GENRES)); if (c.k === 'type') o.x = this.pick(Object.keys(D.TYPES)); o.t = c.t.replace('{n}', n.toLocaleString('tr-TR')).replace('{genre}', (D.GENRES[o.x] || '').toLocaleLowerCase('tr')).replace('{type}', (D.TYPES[o.x]?.ad || '').toLocaleLowerCase('tr')); o.money = Math.round((280 + 170 * L) * this.R(.8, 1.3) / 10) * 10; o.xp = Math.round(28 + 13 * L); S.contracts.push(o); } }
  track(k, n, x) { const S = this.S; for (const c of S.contracts) if (c.k === k && (!c.x || c.x === x) && c.p < c.n) { c.p = Math.min(c.n, c.p + n); if (c.p >= c.n) { this.emit('contract', { c }); this.emit('sfx', { s:'goal' }); } } }
  claim(id) { const S = this.S, c = S.contracts.find(c => c.id === id); if (!c || c.p < c.n) return; S.contracts = S.contracts.filter(x => x !== c); S.lastC = c.k; this.earn(c.money, 'Hedefler', true); this.addXp(c.xp); this.fillContracts(); this.emit('sfx', { s:'cash' }); }
  tut(k) { const S = this.S, T = ['open','checkin','order','pay','buy']; if (T[S.tut] === k) { S.tut++; this.emit('tut'); } else if (S.tut < 5 && k === 'pay' && S.tut === 2) S.tut = 4; }

  // ---------- turnuva ----------
  leagueName(i = this.S.league) { return D.LEAGUES[i] || `Efsaneler Serisi ${i - D.LEAGUES.length + 1}`; }
  tourInfo() { const S = this.S, L = S.league; return { cost:900 + 900 * L * (1 + L * .25), prize:Math.round(2600 + 2700 * L * (1 + L * .3)), req:+(1.4 + L * .75).toFixed(1), pcs:Math.min(4 + L, 14), target:55 + Math.min(25, L * 4) }; }
  planTour(gid) { const S = this.S, t = this.tourInfo(); if (S.lvl < 3) return '3. seviyede açılır'; if (S.tour) return 'Zaten planlı bir turnuva var'; if (S.phase === 'open' || S.phase === 'closing') return 'Turnuva kapalıyken planlanır'; if (S.lastTour && S.tday - S.lastTour < 3) return `${3 - (S.tday - S.lastTour)} gün sonra yeniden düzenleyebilirsin`; if (!this.pay(t.cost, 'Turnuva')) return 'Para yetmiyor'; S.tour = { game:gid, live:false, score:0, n:0 }; S.lastTour = S.tday; this.note('Turnuva afişleri asıldı. Bugün 18.00’de başlıyor.', 'good'); return null; }
  endTour() {
    const S = this.S, t = this.tourInfo(), ok = this.pcs.filter(p => !p.broken && p.tier + this.mod('tier') >= t.req).length, hw = clamp(ok / t.pcs, 0, 1), mood = this.avgMood(), score = Math.round(hw * 50 + mood * .5 + (S.net && S.power ? 5 : -10) + (this.kocP || 0)), win = score >= t.target; const r = { win, score, target:t.target, name:this.leagueName(), prize:win ? t.prize : Math.round(t.prize * .25), ok, need:t.pcs };
    this.earn(r.prize, 'Turnuva', true); if (win) { S.league++; S.trophies++; this.addRep(6); this.addXp(80 + 40 * S.league); } else this.addXp(30); S.tour = null; this.emit('tour', r); this.emit('sfx', { s:win ? 'goal' : 'bad' });
  }

  // ---------- şube ----------
  canBranch() { return this.S.lvl >= 8 && this.S.size >= 1; }
  fpGain() { return 2 + Math.floor(this.S.lvl / 4) + Math.floor(this.S.trophies / 2); }
  hoodOptions() { const S = this.S; if (S.hoodOpts?.i === S.hood.i) return S.hoodOpts.l; const l = []; const i = S.hood.i + 1; if (D.HOODS[i]) l.push({ ...D.HOODS[i], i }); while (l.length < 3) { const a = this.pick(D.HOOD_MODS), b = this.pick(D.HOOD_MODS.filter(x => x !== a)), m = { ...a.m }; for (const k in b.m) m[k] = m[k] ? m[k] * b.m[k] : b.m[k]; l.push({ ad:D.HOOD_NAMES.map(x => this.pick(x)).join(' '), desc:`${a.t}. ${b.t}.`, mods:m, tint:Math.floor(this.rnd() * 5), i }); } S.hoodOpts = { i:S.hood.i, l }; return l; }
  openBranch(k) {
    const S = this.S, h = this.hoodOptions()[k], last = S.hist.slice(-5), avg = last.reduce((a, x) => a + Math.max(0, x.p), 0) / Math.max(1, last.length); S.fp += this.fpGain(); S.branches.push({ ad:S.hood.ad, inc:Math.round(clamp(avg * .2, 200, 900 + 400 * S.hood.i)), d:S.day });
    Object.assign(S, { hood:h, day:1, tday:S.tday + 1, rival:null, money:7500 + 4000 * this.fr('kasa'), rep:25 + 3 * this.fr('marka'), lvl:1 + this.fr('hafiza'), xp:0, sp:this.fr('hafiza') + this.perk('usta2'), perks:{}, upg:{}, staff:[], stock:{ cayp:2, kola:15, cips:15 }, contracts:[], league:Math.max(0, S.league - 2), floor:'concrete', wall:'slate', hist:[], loan:0, neg:0, litter:[], boxes:[], tour:null, hoodOpts:null, reviews:[] });
    for (const g of S.games) g.req = Math.min(g.req, +(this.tech() + .8).toFixed(1)); S.ws.jobs = S.ws.jobs.filter(j => !j.own); this.ensure(); this.setupBranch(); this.dawn(); this.emit('room');
  }
  buyFran(k) { const S = this.S, f = D.FRAN[k]; if (S.fp < f.cost || this.fr(k) >= f.max) return false; S.fp -= f.cost; S.fran[k] = this.fr(k) + 1; return true; }

  // ---------- personel ----------
  fillCands() { const S = this.S; S.cands = []; for (const r of Object.keys(D.ROLES)) if (S.lvl >= D.ROLES[r].lvl) for (let i = 0; i < 2; i++) { const Lk = D.STAFF_LOOKS[r], look = Lk[(S.tday + i) % Lk.length], fem = look[0] === 'F', tr = Math.floor(this.rnd() * D.TRAITS.length), sk = clamp(1 + Math.floor(this.rnd() * (1.4 + S.lvl / 5)) + this.fr('okul'), 1, 6); S.cands.push({ id:this.id(), role:r, name:`${this.pick(fem ? D.F_NAMES : D.M_NAMES)} ${this.pick(D.SURNAMES)}`, look, skill:sk, trait:tr, wage:Math.round(D.ROLES[r].wage * (1 + .2 * (sk - 1)) * (1 + .06 * S.lvl) * (D.TRAITS[tr].wage || 1) / 5) * 5, xp:0 }); } }
  staffCap() { return 1 + Math.floor(this.S.lvl / 2) + this.S.size; }
  hire(id) { const S = this.S, c = S.cands.find(x => x.id === id); if (!c) return 'Aday gitti'; if (S.staff.length >= this.staffCap()) return 'Kadro dolu. Seviye atla ya da dükkânı büyüt'; if (c.role === 'cashier' && S.staff.some(s => s.role === 'cashier')) return 'Kasada tek kişilik yer var'; S.cands = S.cands.filter(x => x !== c); S.staff.push({ ...c, x:0, z:-.5, h:0, task:null, path:null, t:0 }); if (c.role === 'usta') Object.assign(S.staff.at(-1), { x:1.35, z:-3.85, h:Math.PI }); this.emit('sfx', { s:'ok' }); return null; }
  fire(id) { const S = this.S, s = S.staff.find(x => x.id === id); this.freeTask(s); S.staff = S.staff.filter(x => x !== s); }
  freeTask(s) { const t = s?.task; if (t?.k === 'order') { const c = this.cust(t.c); if (c?.order) c.order.by = null; if (t.got) this.S.stock[t.item]++; } if (s) s.task = null; }
  staffSpeed(s) { const T = D.TRAITS[s.trait], n = this.S.min > 1200 && T.night ? T.night : 1; return (.8 + .09 * s.skill) * (T.sp || 1) * n * (1 + .08 * this.perk('lider')) * this.mod('staff'); }
  claimed(k, id) { return this.S.staff.some(s => s.task?.k === k && s.task.id === id); }
  staffTick(s, dt) {
    const S = this.S, v = this.staffSpeed(s), sp = 1.25 * Math.min(1.7, v); s.mv = 0; const goto = (x, z) => { if (Math.hypot(s.x - x, s.z - z) < .35) return true; if (!s.path) { s.path = this.nav.path(s.x, s.z, x, z); if (!s.path) { this.freeTask(s); return false; } } if (this.walk(s, dt, sp)) { s.path = null; return true; } return false; }; const work = n => { s.t += dt * v; if (s.t >= n) { s.t = 0; return true; } return false; };
    s.act = null;
    if (s.role === 'cashier') { if (!goto(...POS.post)) return; s.h = -Math.PI / 2; const c = this.front(); if (!c) { s.t = 0; return; } if (c.kind === 'fix') { s.act = 'talk'; if (work(3)) S.ws.jobs.length < this.jobCap() + 1 ? this.acceptJob(c.id) : this.refuseJob(c.id); return; } if (c.kind === 'in') { const p = this.bestPC(c); if (!p) return; s.act = 'talk'; if (work(2.6)) this.checkin(c.id, p.id); } else { s.act = 'talk'; if (work(2.8)) { this.startPay(c.id); this.finishPay(c.id, true); } } return; }
    if (s.role === 'waiter') {
      let t = s.task; if (!t) { const c = this.pending().find(c => S.stock[c.order.item] > 0 && !(D.ITEMS[c.order.item].src === 'mutfak' && this.has('asci')) || S.hazir?.[c.order.item] > 0); const b = !this.has('depocu') && S.boxes.find(b => b.here && !this.claimed('box', b.id)); if (c) { c.order.by = s.id; t = s.task = { k:'order', c:c.id, item:c.order.item }; } else if (b) t = s.task = { k:'box', id:b.id }; s.path = null; s.t = 0; if (!t) { goto(4.4, -4.5); return; } }
      if (t.k === 'box') { const b = S.boxes.find(b => b.id === t.id); if (!b) return this.freeTask(s); if (goto(...POS.boxes) && work(2.5)) { this.unbox(b, true); s.task = null; } return; }
      const c = this.cust(t.c); if (!c || !c.order || c.state !== 'play') return this.freeTask(s); const it = D.ITEMS[t.item]; if (!t.got) { const q = this.pos(it.src); if (goto(q[0], q[1])) { s.h = q[2]; s.act = 'work'; if (work(S.hazir?.[t.item] > 0 ? .5 : (it.make * 1.6 + .5) * this.hizMake())) { if (!this.alHazir(t.item)) return this.freeTask(s); this.emit('tava'); t.got = true; s.path = null; } } return; } const p = this.place(c.st), a = this.seat(p); if (goto(a.x, a.z) || Math.hypot(s.x - a.x, s.z - a.z) < .8) { this.deliver(c.id, true); s.task = null; s.path = null; } return;
    }
    if (s.role === 'cleaner') {
      let t = s.task; if (!t) { const l = S.litter.filter(l => !this.claimed('lit', l.id)).sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z))[0], p = this.seats.filter(p => p.dirt > 30 && !p.cust && !this.claimed('wipe', p.id)).sort((a, b) => b.dirt - a.dirt)[0]; if (l) t = s.task = { k:'lit', id:l.id, x:l.x, z:l.z }; else if (p) { const a = this.seat(p); t = s.task = { k:'wipe', id:p.id, x:a.x, z:a.z }; } s.path = null; s.t = 0; if (!t) { goto(-4.9, -1.2); return; } }
      if (goto(t.x, t.z)) { s.act = 'work'; if (work(2.4)) { t.k === 'lit' ? this.clean(t.id, true) : this.wipe(t.id, true); s.task = null; } } return;
    }
    if (s.role === 'tech') {
      let t = s.task; if (!t) { const p = this.pcs.filter(p => p.broken !== 'shop' && (p.broken || (p.cond < 55 && !p.cust)) && !this.claimed('fix', p.id)).sort((a, b) => (b.broken ? 1 : 0) - (a.broken ? 1 : 0))[0]; if (!S.power && !this.claimed('pw', 1)) t = s.task = { k:'pw', id:1, x:POS.fuse[0], z:POS.fuse[1] }; else if (!S.net && !this.claimed('nt', 1)) t = s.task = { k:'nt', id:1, x:POS.router[0], z:POS.router[1] }; else if (p) { const a = this.seat(p); t = s.task = { k:'fix', id:p.id, x:a.x, z:a.z }; } s.path = null; s.t = 0; if (!t) { goto(4.6, -4.9); return; } }
      if (goto(t.x, t.z)) { s.act = 'work'; const hw = t.k === 'fix' && this.place(t.id)?.broken === 'hw'; if (work(hw ? 18 : t.k === 'fix' ? 7 : 4)) { if (hw) this.pay(this.serviceCost(this.place(t.id)) * .7, 'Yedek parça', true); if (t.k === 'fix') this.repair(t.id, D.TRAITS[s.trait].q || 1); else if (t.k === 'pw' && !S.power) this.fixPower(); else if (t.k === 'nt' && !S.net) this.fixNet(); s.task = null; } } return;
    }
    if (s.role === 'security') { const l = S.custs.find(c => c.loud && c.state === 'play'); if (l) { const a = this.seat(this.place(l.st)); if (s.tl !== l.id) { s.tl = l.id; s.path = null; } if (goto(a.x, a.z) || Math.hypot(s.x - a.x, s.z - a.z) < 1) { s.act = 'talk'; if (work(1.5)) { l.loud = l.willLoud = false; } } return; } if (s.tl) { s.tl = null; s.path = null; } if (goto(...POS.guard)) s.h = 0; }
  }

  // ---------- ana adım ----------
  step(dt) {
    const S = this.S; if (!S || (S.phase !== 'open' && S.phase !== 'closing')) return; const dm = dt * MIN_PER_SEC; S.min += dm; S.buffs = S.buffs.filter(b => b.until > S.min);
    const end = this.closeAt(); if (S.phase === 'open' && S.min >= end) { S.phase = 'closing'; S.min = end; for (const c of [...S.custs]) if (c.state === 'play') c.left = Math.min(c.left, this.R(1, 14)); else if (c.kind !== 'out' && (c.state === 'queue' || c.state === 'bak')) { this.leaveQueue(c); this.exit(c, null); } this.note('Kapanış saati. Son hesaplar kapanıyor.'); this.emit('phase'); }
    if (S.phase === 'open') {
      S.spawnAcc += this.lambda() * dm / 60; const lim = S.min < end - 60; while (S.spawnAcc >= 1) { S.spawnAcc -= this.R(.7, 1.3); if (lim) { const r = this.dueReg(); if (r) this.spawn({ reg:r }); else if (this.bakan().length < (this.freePCs().length ? 6 : 3)) this.spawn(); } } if (S.group > 0 && this.chance(dt * .8)) { S.group--; this.spawn(); }
      if (S.min > S.nextEv && !S.event && S.min < end - 90) { S.nextEv = S.min + this.R(170, 330) / this.mod('events'); this.trigger(); }
      if (S.tour && !S.tour.live && S.min >= 1080) { S.tour.live = true; S.group = (S.group || 0) + 4; this.note('Turnuva başladı! Salonu 21.00’e kadar ayakta tut.', 'good'); this.emit('sfx', { s:'goal' }); } if (S.tour?.live && S.min >= 1260) this.endTour();
      if (S.inspect && S.min > S.inspect.until) { const d = this.dirtiness(); S.inspect = null; if (d < 22) { this.addRep(4); this.addXp(30); this.note('Denetim tertemiz geçti. Kapıya onay etiketi yapıştırıldı.', 'good'); } else { const f = Math.round(200 + d * 12); this.pay(f, 'Cezalar', true); this.addRep(-3); this.note(`Denetimden kaldın: ${f} ₺ ceza.`, 'bad'); this.emit('sfx', { s:'bad' }); } }
    }
    for (const b of S.boxes) if (!b.here && S.min > b.at) { b.here = true; this.note('Koliler kapıda, yerleştirilmeyi bekliyor.'); this.emit('boxes'); }
    const dirt = this.dirtiness(), heat = this.mod('heat') ? Math.max(0, 1 - this.up('ac') * .4) : 0, up = S.power || this.up('ups'); const louds = S.custs.filter(c => c.loud && c.state === 'play');
    for (const c of [...S.custs]) this.custTick(c, dt, dm, dirt, heat, up, louds);
    for (const s of S.staff) this.staffTick(s, dt); this.tick2(dt, dm);
    const go = S.custs.length; S.custs = S.custs.filter(c => !c.gone); if (S.phase === 'closing' && (!S.custs.length || !S.custs.some(c => c.state !== 'leave'))) this.dayEnd();
  }
  dueReg() { const S = this.S; if (!this.chance(.3)) return null; const l = D.REGULARS.filter(r => S.tday >= r.day && S.seen[r.id] !== S.tday && !S.custs.some(c => c.reg === r.id) && ((S.regs[r.id] || 0) >= r.steps.length ? this.chance(.25) : S.tday >= (S.seen[r.id] || 0) + 2)); if (!l.length) return null; const r = this.pick(l); if ((S.regs[r.id] || 0) >= r.steps.length) S.seen[r.id] = S.tday; return r.id; }
  custTick(c, dt, dm, dirt, heat, up, louds) {
    const S = this.S; c.mv = 0; if (c.state === 'bak') return this.bakTick(c, dt); if (c.state === 'kasa') return this.kasaTick(c, dt);
    if (c.state === 'queue') { this.walk(c, dt, c.sp); if (!c.path) c.h = c.qi === 0 ? Math.PI / 2 : 0; c.wait += c.z < 0 ? dt : 0; const lim = 48 * c.pat; if (c.wait > lim * .5) c.mood -= dt * .5; if (c.kind === 'fix' && c.wait > lim * 1.3) this.refuseJob(c.id); else if (c.kind === 'in' && c.wait > lim) { this.leaveQueue(c); this.note(`${c.name} beklemekten sıkıldı ve gitti.`, 'bad'); S.today.lost++; this.exit(c, 1); } else if (c.kind === 'out' && c.wait > lim * 1.6) { this.leaveQueue(c); this.note(`${c.name} parayı bırakıp söylenerek çıktı.`, 'bad'); this.earn(this.bill(c) * .6, 'Masa ücreti'); this.exit(c, 1); } return; }
    if (c.state === 'toSeat') { if (this.walk(c, dt, c.sp)) { const s = this.seat(this.place(c.st)); c.x = s.x; c.z = s.z; c.h = s.r + Math.PI; c.state = 'play'; c.played = 0; c.nextOrd = this.R(8, 40); this.emit('sit', { id:c.id }); } return; }
    if (c.state === 'play') {
      const p = this.place(c.st); if (!p) { this.exit(c, 2); return; } const on = up && S.net && !p.broken; if (c.eat > 0) c.eat -= dt;
      if (on) { c.played += dm; c.left -= dm; } else c.mood -= dt * (p.broken ? .75 : .45); p.dirt = clamp(p.dirt + dm * .16 * this.mod('litter'), 0, 100); p.cond = clamp(p.cond - dm * .055 * this.mod('fault') * this.mod('asin'), 5, 100);
      let dm2 = (dirt > 30 ? (30 - dirt) * .008 : .03) * this.mod('dirtHate') - heat * .22 + (p.dirt > 60 ? -.12 : 0) + (c.fit >= 0 ? .1 : c.fit * .12) + this.comfort() * .002 + this.up('net') * .02; for (const l of louds) if (l !== c) dm2 -= .28 * (1 - .25 * this.up('sound')) / Math.max(1, Math.hypot(l.x - c.x, l.z - c.z) / 2.5); c.mood = clamp(c.mood + dm2 * dt, 0, 100);
      if (on && !p.broken && this.chance(dm / 60 * .05 * (1 + (100 - p.cond) / 22) * this.mod('fault') * (1 - .1 * this.perk('usta')))) { p.broken = this.arizaSec(p); this.emit('layout'); this.emit('sfx', { s:'bad' }); this.note(this.arizaSoz(c, p), 'bad'); this.emit('broken', { id:p.id }); }
      if (c.willLoud && c.played > c.mins * .3 && !c.loud) { c.loud = true; this.emit('loud', { id:c.id }); this.note(`${c.name} bağırıp çağırıyor, çevresi rahatsız.`, 'bad'); }
      if (!c.order && c.left > 12) { c.nextOrd -= dm * this.mod('order'); if (c.nextOrd <= 0) { c.nextOrd = this.R(45, 110); const it = this.siparis(c); if (!it) ; else if (S.stock[it] > 0 || S.hazir?.[it] > 0) { if (S.places.some(p => p.k === 'vending') && D.ITEMS[it].src !== 'tea' && D.ITEMS[it].src !== 'grill' && D.ITEMS[it].src !== 'mutfak' && this.chance(.4)) { S.stock[it]--; this.earn(D.ITEMS[it].price * this.foodMul(it), 'Yiyecek içecek'); } else { c.order = { item:it, t:0 }; this.emit('order', { id:c.id }); } } else { c.mood -= 4; this.emit('float', { id:c.id, txt:`${D.ITEMS[it].ad} kalmamış…` }); S.missed = it; } } }
      if (c.order) { c.order.t += dt; if (c.order.t > 30 * c.pat) c.mood -= dt * .35; if (c.order.t > 80 * c.pat) { c.order = null; c.mood -= 8; for (const s of S.staff) if (s.task?.c === c.id) this.freeTask(s); } }
      if (c.mood <= 4 || (p.broken && c.mood < 22)) { c.played *= .4; this.note(`${c.name} sinirle kalktı.`, 'bad'); this.exit(c, 1); return; }
      if (c.left <= 0) { c.tier = p.tier; c.pk = p.k; p.cust = null; c.st = null; p.dirt = clamp(p.dirt + this.R(4, 14), 0, 100); const bins = S.places.filter(p => p.k === 'bin').length; if (this.chance((.3 + c.orders * .15) * this.mod('litter') * Math.pow(.88, bins))) this.drop(c.x, c.z); c.order = null; c.exact = false; if (c.thief) { c.state = 'play'; this.kacBasla(c); } else this.kalk(c); }
      return;
    }
    if (c.state === 'leave') { if (this.walk(c, dt, c.sp)) c.gone = true; else if (Math.abs(c.x) > 12.5) c.gone = true; }
  }
  drop(x, z) { const S = this.S; for (let i = 0; i < 12; i++) { const a = this.R(0, 6.28), r = this.R(.5, 1.5), X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (Z < -.6 && Z > -this.depth + .3 && this.nav.free(X, Z)) { S.litter.push({ id:this.id(), x:X, z:Z, k:Math.floor(this.rnd() * 9), r:this.R(0, 6) }); this.emit('litter'); return; } } }
}
