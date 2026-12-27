// Ev: gezilen daire. Akşam gelir, yer içer, dinlenir, uyursun; eşyaları kademe kademe yenilenir.
import * as T from 'three';
import * as D from './data.js';
import * as A from './audio.js';
import { UI } from './ui.js';
import { M, Kit, canvasTex } from './props.js';
import { ESYA, GUV } from './data10.js';
import { icon, yeniSimge } from './simge.js';
import { Mekan, tasi, bekle } from './mekan.js';
import { YAP, evMat } from './evesya.js';
import { CIZ } from './cizim.js';
const $ = i => document.getElementById(i), U = UI.prototype, PI = Math.PI, tl = n => Math.round(n).toLocaleString('tr-TR') + ' ₺', esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), wrap = (k, f) => { const o = U[k]; U[k] = function (...a) { return f.call(this, o.bind(this), ...a); }; };
const W = '#fff', S1 = (a, b, s) => ap => ap(a, b, s);
yeniSimge({
  yatak:S1('#6d8bff', '#3b46c9', `<path d="M10 44V20M10 38h44v6M54 38v-6c0-4-3-6-6-6H26v12" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="29" r="4.500" fill="${W}"/>`),
  kanepe:S1('#ff9a6b', '#d9512c', `<path d="M14 30v-6a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v6" fill="none" stroke="${W}" stroke-width="4"/><path d="M9 32a5 5 0 0 1 10 0v5h26v-5a5 5 0 0 1 10 0v13H9z" fill="${W}"/><path d="M15 45v5M49 45v5" stroke="${W}" stroke-width="4"/>`),
  tencere:S1('#ffc04d', '#e07a12', `<path d="M13 28h38v14a7 7 0 0 1-7 7H20a7 7 0 0 1-7-7z" fill="${W}"/><path d="M7 32h6M51 32h6M12 23h40M32 23v-5" stroke="${W}" stroke-width="4" stroke-linecap="round"/>`),
  dus:S1('#4fd0e8', '#1b86b8', `<path d="M18 52V20a9 9 0 0 1 18 0v3" fill="none" stroke="${W}" stroke-width="4"/><path d="M27 24h18a9 9 0 0 0-18 0z" fill="${W}"/><path d="M29 31v5M36 31v9M43 31v5M29 43v4M36 47v4M43 43v4" stroke="${W}" stroke-width="3" stroke-linecap="round"/>`),
  ekran:S1('#8a7bff', '#4a2fc0', `<rect x="10" y="15" width="44" height="28" rx="4" fill="${W}"/><rect x="15" y="20" width="34" height="18" rx="2" fill="#5b44d6"/><path d="M26 50h12M32 43v7" stroke="${W}" stroke-width="4" stroke-linecap="round"/>`),
  saksi:S1('#66cf86', '#24864b', `<path d="M21 38h22l-3 14H24z" fill="${W}"/><path d="M32 38V24M32 30c-9 0-12-5-12-12 8 0 12 4 12 12zM32 26c0-7 4-11 12-11 0 7-4 11-12 11z" fill="${W}" stroke="${W}" stroke-width="2"/>`),
  kilit:S1('#8f98ad', '#4a5266', `<rect x="15" y="28" width="34" height="24" rx="5" fill="${W}"/><path d="M22 28v-6a10 10 0 0 1 20 0v6" fill="none" stroke="${W}" stroke-width="5"/><circle cx="32" cy="39" r="4" fill="#4a5266"/>`),
  kepenk:S1('#7f8ea8', '#39465e', `<path d="M10 14h44v6H10z" fill="${W}"/><path d="M13 26h38M13 33h38M13 40h38M13 47h38" stroke="${W}" stroke-width="4"/>`),
  alarm:S1('#ff7a6b', '#c22a25', `<path d="M18 44V32a14 14 0 0 1 28 0v12z" fill="${W}"/><path d="M13 50h38" stroke="${W}" stroke-width="5" stroke-linecap="round"/><path d="M32 8v5M12 17l4 4M52 17l-4 4" stroke="${W}" stroke-width="4" stroke-linecap="round"/>`),
  belge:S1('#5fb8ff', '#246bc0', `<path d="M32 9l19 7v14c0 13-8 20-19 25-11-5-19-12-19-25V16z" fill="${W}"/><path d="M23 31l7 7 12-13" fill="none" stroke="#246bc0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
});
const SAAT = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}.${String(Math.floor(m % 60)).padStart(2, '0')}`;

export class Ev extends Mekan {
  constructor(g) {
    super(g, { yer:'ev', dosya:'E', T:tasi(42.8, 7.2, 27, PI), orta:new T.Vector3(-.6, 1.5, -2.6), isikD:[0, -3, 7.4, 6.2], renk:0xffc48a, tavan:0xf2efe8, bas:[.6, -.62, 0], sokakta:[10.1, 1.35, PI], alan:[[-3.6, -3.95, 3.6, 0], [-3.6, -6, 1.55, 0], [1.67, -6, 3.6, -4.07]], gecit:[[1.2, -5.3, 2.02, -4.8]] }); this.gr = {}; this.tv = 0;
  }
  doku() { const E = this.S.evd; return [E.z, E.d]; }
  async kur() {
    evMat(); const w = this.w; this.parts.bath && (this.parts.bath.material = w.patch(new T.MeshStandardMaterial({ map:M.mermerB.map.clone(), roughness:.18, color:0xf4f2ee }))); this.parts.bath && this.parts.bath.material.map.repeat.set(.7, .7);
    const k = new Kit(); // pencere ve balkon doğramaları, kapı, süpürgelik üstü ayrıntılar
    this.cam(2.8, 1.5, -1.6, 1.6, -6.13); this.cam(1.8, 2.24, -3.73, 1.18, -1.6, PI / 2);
    k.box('white', 2.88, .07, .2, -1.6, .87, -6.08).box('white', 2.88, .07, .2, -1.6, 2.33, -6.08).box('white', 2.98, .035, .26, -1.6, .835, -5.96, .008); for (const x of [-2.98, -.22]) k.box('white', .07, 1.52, .2, x, 1.6, -6.08); k.box('white', .055, 1.5, .07, -1.6, 1.6, -6.09);
    k.box('white', .2, .07, 1.88, -3.68, 2.28, -1.6).box('white', .2, .09, 1.88, -3.68, .1, -1.6); for (const z of [-2.48, -.72]) k.box('white', .2, 2.26, .07, -3.68, 1.18, z); k.box('white', .07, 2.24, .06, -3.69, 1.18, -1.6); k.box('chrome', .05, .16, .03, -3.63, 1.05, -1.52, .01);
    k.box('white', 1.06, 2.16, .04, .6, 1.08, -.02, .006).box('oakdark', .9, 2.06, .05, .6, 1.03, -.045, .008).box('oak', .62, .8, .012, .6, 1.5, -.074, .01).box('oak', .62, .72, .012, .6, .56, -.074, .01).box('chrome', .13, .02, .02, .28, 1.02, -.1, .008).cyl('chrome', .025, .025, .02, .24, 1.02, -.08, 16, PI / 2).cyl('chrome', .012, .012, .012, .6, 1.52, -.082, 14, PI / 2); k.box('jut', .8, .014, .5, .6, .008, -.4, .004);
    k.box('white', .1, .1, .02, 1.2, 1.18, -.01, .006).box('white', .3, .42, .05, 1.2, 1.62, -.03, .008); for (const [x, z] of [[-1.7, -4.4], [-.6, -1.9], [2.2, -2.3], [2.6, -5]]) k.cyl('white', .2, .2, .045, x, 2.675, z, 36).cyl('panel', .175, .175, .01, x, 2.648, z, 36); k.box('led', 4.6, .012, .03, -1, 2.54, -5.93, 0).box('white', 4.8, .13, .02, -1, 2.62, -5.86, .003).box('led', .012, .012, 2.5, -3.57, .5, -1.65, 0);
    for (const z of [-5.47, -4.63]) k.box('white', .16, 2.14, .04, 1.61, 1.07, z, .004); k.box('white', .16, .05, .88, 1.61, 2.14, -5.05, .004); this.sab = k.group(); this.root.add(this.sab); for (const c of Object.keys(ESYA)) this.grup(c);
    this.lampa();
  }
  lampa() { const D9 = this.S.evd.lv.dekor; this.lamba = [[-1.7, 2.3, -4.2, 0xffd2a0, 0, .8, 5], [2.5, 2.3, -4.9, 0xfff0dc, 0, 1.0, 3.2], D9 ? [-3.2, 1.65, -2.9, 0xffb878, 0, 1.6, 3.6] : [-.6, 2.3, -1.9, 0xffd2a0, 0, 1.2, 4]]; }
  grup(c) {
    const o = this.gr[c]; if (o) { o.g.removeFromParent(); o.g.traverse(m => m.isMesh && m.geometry.dispose()); } const l = this.S.evd.lv[c], k = new Kit(), R = new T.Group(); const K = YAP[c](k, R, l) || []; R.add(k.group()); this.root.add(R); this.gr[c] = { g:R, K, l }; this.kat = Object.values(this.gr).flatMap(q => q.K).filter(q => q[2] > q[0]);
    if (c === 'salon') this.tvKur(R); if (c === 'calisma') for (const s of R.ek) s.material = this.masaM ||= new T.MeshBasicMaterial({ map:canvasTex(512, 288, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#2a1650'); q.addColorStop(.55, '#a8321f'); q.addColorStop(1, '#ff9a3c'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 58px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.fillText('VoltOS', w / 2, h / 2 + 10); g.fillStyle = '#0009'; g.fillRect(0, h - 26, w, 26); g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { g.globalAlpha = .85; g.fillRect(w / 2 - 90 + i * 27, h - 20, 14, 14); } }), color:0xb8b8b8 });
    if (c === 'dekor') this.lampa(); this.w.envKey = null; this.w.r.shadowMap.needsUpdate = true;
  }
  tvKur(R) { const q = R.tv; this.tvC ||= canvasTex(640, 360, () => {}); this.tvM ||= new T.MeshBasicMaterial({ map:this.tvC, color:0x0a0a0c }); const m = new T.Mesh(new T.PlaneGeometry(q.w, q.h), this.tvM); m.position.set(q.x, q.y, q.z - .002); m.rotation.y = PI; R.add(m); }
  tvCiz(dt, t) { // kanallar: gerçek fotoğraflı haber, belgesel, maç
    this.tt = (this.tt || 0) + dt; if (this.tt < .08) return; this.tt = 0; const g = this.tvC.image.getContext('2d'), w = 640, h = 360, F = ['istanbul', 'gaming', 'food', 'game1', 'snow', 'music'], n = Math.floor(t / 4) % F.length, im = (this.fo ||= {})[F[n]] ||= Object.assign(new Image(), { src:`assets/foto/${F[n]}.webp` }), z = 1.05 + (t % 4) * .03; g.fillStyle = '#101218'; g.fillRect(0, 0, w, h); if (im.complete && im.naturalWidth) { const s = Math.max(w / im.naturalWidth, h / im.naturalHeight) * z; g.drawImage(im, (w - im.naturalWidth * s) / 2, (h - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s); }
    g.fillStyle = '#b91f1cee'; g.fillRect(0, 300, w, 60); g.fillStyle = '#fff'; g.font = '700 30px "Barlow Condensed",sans-serif'; g.fillText('VOLT TV', 14, 340); g.save(); g.beginPath(); g.rect(150, 300, w - 150, 60); g.clip(); g.fillStyle = '#ffffff'; g.font = '600 26px "Barlow Condensed",sans-serif'; g.fillText('Semtte internet kafelere ilgi artıyor   ·   Yeni nesil ekran kartları yolda   ·   Yarın hava parçalı bulutlu', 640 - (t * 90) % 1700, 339); g.restore(); this.tvC.needsUpdate = true;
  }
  isik(w, day, night) { const L = w.lw.value, a = .2 + .72 * Math.min(1, night * 1.25); w.top.intensity *= this.kar ? .05 : .3; w.hemi.intensity = this.kar ? .05 : .1 + a * .34 + day * .3; L.set(this.kar ? .05 : a * 1.3, day * 1.25, this.kar ? .02 : .1 + .34 * night); M.led.color.copy(this.lcC).multiplyScalar(this.kar ? .25 : 1.9); M.panel.color.setScalar(this.kar ? .1 : .5 + 1.7 * Math.min(1, night * 1.2)); M.warm.emissiveIntensity = this.kar ? .1 : 2.2; for (const q of this.lamba) q[5] = this.kar ? .02 : (.15 + night) * (q[6] > 4 ? .5 : .42); }
  gece() { return this.S.phase === 'summary'; }
  // ---------- hedefler ----------
  targets(add) {
    const g = this.g, s = this.s, S = this.S, u = g.ui, E = S.evd, l = E.lv, gc = this.gece(), z1 = l.mutfak ? -3.98 + [0, 1.7, 2.35, 2.6, 2.7][l.mutfak] : -2.0;
    add(-1.62, .62, -4.6, gc ? 'Yatağa gir ve uyu' : S.phase === 'open' ? 'Biraz kestir' : 'Yatak', () => gc ? this.uyu() : S.phase === 'open' ? this.kestir() : u.toast('Günün daha yeni başladı'), { r:2.6, pr:1.6, id:'yat' });
    add(-1.75, 1.15, -.15, this.tv ? 'Televizyonu kapat' : 'Televizyon', () => this.tv ? (this.tv = 0, A.sfx('switch')) : this.izle(), { r:3.4, pr:.8, id:'tv' }); add(-1.75, .6, -2.65, 'Otur, bir şeyler izle', () => this.izle(), { r:2.1, pr:.9, id:'kan' });
    add(3.2, 1.0, l.mutfak ? z1 - .55 : -2.3, gc ? 'Yemek pişir' : 'Kahvaltı hazırla', () => this.is('yemek', [2.35, 1.6, (l.mutfak ? z1 - .55 : -2.3)], [3.3, .95, l.mutfak ? z1 - .55 : -2.3], 3.2, () => { A.sfx('cizir'); setTimeout(() => A.sfx('kasik'), 1700); }), { r:2.2, pr:1.2, id:'mut' });
    if (l.mutfak) { const kz = l.mutfak > 3 ? -3.98 + 1.15 : -3.98 + 1.0; add(3.2, 1.05, kz, l.mutfak > 3 ? 'Kahve makinesi' : 'Kahve demle', () => this.is('kahve', [2.4, 1.6, kz], [3.3, 1.0, kz], 2.4, () => A.sfx('su')), { r:2.0, pr:1.1, id:'kah' }); }
    add(3.0, 1.2, -5.45, 'Duş al', () => this.dus(), { r:2.3, pr:1.3, id:'dus' }); add(2.62, 1.0, -.35, 'Bilgisayarın başına geç', () => this.masa(), { r:2.1, pr:1.2, id:'mas' });
    add(1.2, 1.62, -.04, 'Ev kataloğu', () => u.evk(), { r:2.2, pr:1, id:'kat' }); add(.6, 1.15, -.05, gc ? 'Dükkâna geri dön' : 'Evden çık', () => this.kapi(), { r:2.2, pr:1.1, id:'kap' }); g.hik?.evHedef?.(add);
  }
  kapi() { const S = this.S, g = this.g; if (S.phase === 'cards') return; if (this.gece()) S.gece = null; this.cik(); }
  is(k, yer, bak, sn, ses) { const r = this.s.evIsle(k); if (r.e) { this.g.ui.toast(r.e, 'bad'); A.sfx('bad'); return; } this.sahne(yer, bak, sn, ses, () => { this.g.ui.toast(r.t, 'good'); this.g.ui.hud(true); }); }
  izle() { const s = this.s, r = s.evIsle('tv'); this.tv = 1; A.sfx('switch'); if (r.e) { this.g.ui.toast(r.e); return; } this.sahne([-1.75, 1.12, -2.5], [-1.75, 1.15, -.1], 7, null, () => this.g.ui.toast(r.t, 'good')); }
  dus() { const r = this.s.evIsle('dus'), b = $('bugu'); if (r.e) { this.g.ui.toast(r.e); return; } this.sahne([2.95, 1.62, -5.0], [3.2, 1.75, -5.7], 4.2, () => { b.className = 'on'; A.sfx('su'); setTimeout(() => A.sfx('su'), 1500); setTimeout(() => { b.className = ''; }, 4200); }, () => this.g.ui.toast(r.t, 'good')); }
  masa() {
    const g = this.g, u = g.ui, s = this.s, S = this.S, gc = this.gece(); u.show('evm', `<h2>Çalışma köşesi</h2><p class="dim">${ESYA.calisma.l[S.evd.lv.calisma][2]}</p><div class="opts"><button class="k ${gc ? 'go' : ''}" data-v="ders" ${gc ? '' : 'disabled'}>İşletme dersi izle<small>${gc ? 'tecrübe kazandırır, 7 dinçlik götürür' : 'akşamları'}</small></button><button class="k" data-v="os">Dükkân bilgisayarına uzaktan bağlan<small>sipariş, fatura, mağaza, posta</small></button><button class="k" data-v="kat">Ev kataloğu<small>eşya, zemin, duvar</small></button></div><div class="row"><button id="e-x">Vazgeç</button></div>`); $('e-x').onclick = () => u.close();
    u.on('.k', v => { u.close(true); if (v === 'os') return g.pc.open(); if (v === 'kat') return u.evk(); g.relock(); this.is('ders', [2.62, 1.18, -1.05], [2.62, 1.02, -.2], 4.5, () => A.sfx('key')); });
  }
  // ---------- uyku ----------
  async uyu() {
    const g = this.g, s = this.s, S = this.S, b = $('goz'); if (g.busy || !this.gece()) return; this.tv = 0; this.kar = 1; this.sahne([-1.62, .92, -5.3], [-1.62, 2.4, -3.2], 99, null, null); this.kam.kal = 1; await bekle(900); b.className = 'kap uzun'; A.sfx('gurul', .2); await bekle(2300); const r = s.uyu('ev');
    if (r === 'alarm') { A.sfx('alarm'); b.className = 'kis'; this.kar = 0; this.birak(); g.hir.alarm(); return; } await this.uyan();
  }
  birak() { this.kam = null; this.g.busy = false; const p = this.g.pl; Object.assign(p, { x:-.35, z:-3.7, yaw:PI, pitch:-.04 }); }
  async uyan() { const g = this.g, S = this.S, b = $('goz'); this.kar = 0; g.save(); await bekle(700); b.className = 'kis'; A.sfx('hov'); await bekle(900); b.className = ''; this.birak(); g.ui.toast(`${S.evd.ruya || ''} Dinçlik %${Math.round(S.uy)}`, 'good'); }
  async kestir() { const g = this.g, s = this.s, e = s.sekerle(), b = $('goz'); if (e) { g.ui.toast(e, 'bad'); return; } this.sahne([-1.62, .92, -5.3], [-1.62, 2.4, -3.2], 2.4, () => { b.className = 'kap uzun'; }, () => { b.className = ''; g.ui.toast('Bir saat kadar kestirdin: +22 dinçlik', 'good'); }); }
  girdi(o) { const g = this.g, S = this.S; this.tv = 0; g.ui.hud(true); if (this.gece() && S.gece === 'ev' && !o.yuk) setTimeout(() => g.yer === 'ev' && this.gece() && g.hik?.gece(), 2600); if (S.evd.n === 0 && !S.evd.ilk) { S.evd.ilk = 1; g.ui.toast('Burası senin evin. Kapının yanındaki katalogdan eşyalarını yenileyebilirsin.'); } }
  tik(dt, t) { if (!this.tvM) return; this.tvM.color.setScalar(this.tv ? 1.5 : .03); if (this.tv) this.tvCiz(dt, t); }
  olay(e) { if (!this.parts) return; if (e.t === 'ev') this.grup(e.k); else if (e.t === 'evdoku') this.kapla(); }
}
// ---------- katalog ----------
const EVK = [...Object.entries(ESYA).map(([k, q]) => [k, q.ad]), ['z', 'Zemin'], ['d', 'Duvar']];
const kart = (q, k, l, para) => { const n = q.l[l + 1]; return `<div class="ekb">${icon(q.ic, 74)}<div><h3>${q.ad}</h3><p>${q.d}</p></div></div><ol class="ekl">${q.l.map((x, i) => `<li class="${i < l ? 'gec' : i === l ? 'var' : i === l + 1 ? 'sira' : ''}"><i>${i + 1}</i><div><b>${x[0]}</b><small>${x[2]}</small></div>${i === l ? '<em>Sende</em>' : i === l + 1 ? `<button class="go al" data-v="${k}" ${para < x[1] ? 'disabled' : ''}>${tl(x[1])}</button>` : i > l ? `<span>${tl(x[1])}</span>` : ''}</li>`).join('')}</ol>${n ? '' : '<p class="ok">En iyisi zaten sende.</p>'}`; };
const doku = (id, on) => D.FLOORS[id]?.t && on === 'z' ? `background-image:url(assets/tex/${D.FLOORS[id].t}.webp)` : on === 'z' ? `background-image:url(assets/tex/${id === 'dark' ? 'concrete' : id}.webp)${id === 'dark' ? ';filter:brightness(.25)' : ''}` : D.WALLS[id].t ? `background-image:url(assets/tex/${D.WALLS[id].t}.webp)` : `background-color:#${(D.WALLS[id].col || 0xdddddd).toString(16).padStart(6, '0')}`;
Object.assign(U, {
  evk(k = this.ek || 'yatak') {
    const S = this.S, s = this.s, E = S.evd; this.ek = k; const ic = ESYA[k] ? kart(ESYA[k], k, E.lv[k], S.money) : `<p>${k === 'z' ? 'Evin zemini' : 'Evin duvarları'}: gerçek malzeme dokuları. Aldığın kaplama hep senin kalır.</p><div class="ekd">${Object.entries(k === 'z' ? D.FLOORS : D.WALLS).map(([id, q]) => { const v = E.ac[k].includes(id), c = Math.round((q.cost || 0) * .6), on = E[k] === id; return `<button class="dk1 ${on ? 'on' : ''}" data-v="${id}" ${!v && S.money < c ? 'disabled' : ''}><i style="${doku(id, k)}"></i><b>${q.ad}</b><small>${on ? 'Döşeli' : v ? 'Döşe' : c ? tl(c) : 'Bedava'}</small></button>`; }).join('')}</div>`;
    const c = this.show('evk', `<div class="head"><h2>Ev kataloğu</h2><b class="gold">${tl(S.money)}</b></div><div class="eks">${EVK.map(([a, b]) => `<button class="t ${a === k ? 'on' : ''}" data-v="${a}">${b}</button>`).join('')}</div><div class="eki">${ic}</div><div class="row"><button id="e-x">Kapat</button><span class="dim sm">Ev konforu ${s.konfor()} / 24</span></div>`, { cls:'evkc' }); $('e-x').onclick = () => this.close();
    this.on('.eks .t', v => this.evk(v)); this.on('.al', v => { const e = s.evAl(v); e ? this.toast(e, 'bad') : this.toast(`${ESYA[v].l[E.lv[v]][0]} eve geldi`, 'good'); this.evk(v); }); this.on('.dk1', v => { const e = s.evDoku(k, v); if (e) this.toast(e, 'bad'); this.evk(k); }); return c;
  },
  // güvenlik: panelden ve bilgisayardan açılır
  guvK() { const S = this.S, s = this.s, H = S.hr, r = s.geceRisk('ev'), R = r < .02 ? ['Çok düşük', 'ok'] : r < .06 ? ['Düşük', 'ok'] : r < .11 ? ['Orta', 'gold'] : ['Yüksek', 'hot']; return `<p>Evinde uyuduğun gece dükkân boş kalır. Şu anki gece riski: <b class="${R[1]}">${R[0]}</b>. Kamera, güvenlik görevlisi ve gelişim ağacındaki yetenekler de riski düşürür.</p><div class="grid guv">${Object.entries(GUV).map(([k, q]) => { const l = H.lv[k], n = q.l[l + 1]; return `<div class="it"><div class="head">${icon(q.ic, 58)}<div style="flex:1"><h3>${q.ad}</h3><p class="dim sm">${q.d}</p></div></div><div class="st">${q.l.slice(1).map((_, i) => `<i class="${i < l ? 'f' : ''}"></i>`).join('')}</div><p><b>${q.l[l][0]}</b> <span class="dim">${q.l[l][2]}</span></p>${n ? `<p class="sm">Sıradaki: <b>${n[0]}</b>. ${n[2].replace(/−%/g, "−\u2060%")}</p><div class="row"><b>${tl(n[1])}</b><button class="a go guvb" data-v="${k}" ${S.money < n[1] ? 'disabled' : ''}>Taktır</button></div>` : '<p class="ok">En iyisi takılı</p>'}</div>`; }).join('')}</div><h3>Olay defteri</h3>${H.vaka ? `<p class="hot">Açık dosya: ${H.vaka.L.map(esc).join(', ')} çalındı.${H.vaka.st === 'bulundu' ? ' Hırsız bulundu, mallar yolda.' : ''}</p>` : ''}${H.ars.length ? `<div class="kls">${H.ars.map(a => `<div><img src="${CIZ('k_' + a.look)}" alt=""><b>${esc(a.ad)}</b><span>${a.yak ? 'yakalandı' : ''}</span><small>${a.g}. gün</small></div>`).join('')}</div>` : '<p class="dim">Dükkâna kimse girmedi, böyle devam.</p>'}`; },
});
const AY = '<svg viewBox="0 0 24 24"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z" fill="currentColor"/></svg>';
wrap('ihtiyac', function (o, big) { const v = this.S.uy ?? 80, h = `<div class="iht uyk ${v < 30 ? v < 12 ? 'krz' : 'az' : ''}" title="Dinçlik" aria-label="Dinçlik yüzde ${Math.round(v)}">${AY}<i><u style="width:${Math.round(v)}%"></u></i>${big ? `<b>Dinçlik %${Math.round(v)}, ${this.s.uykuAd()[1]}</b>` : ''}</div>`; const q = o(big), i = q.lastIndexOf('</div>'); return q.slice(0, i) + h + q.slice(i); });
wrap('hud', function (o, f) { const u = Math.round(this.S.uy ?? 80); if (u !== this.uy0) { this.uy0 = u; this.ihk = null; } o(f); });
wrap('flow', function (o) { const S = this.S; if (S.phase === 'summary' && S.gece) return; o(); });
wrap('summary', function (o) {
  o(); const S = this.S, g = this.g, b = $('s-n'); if (!b || S.tutor >= 0 && S.tutor < 100) return; const ev = g.yer === 'ev', e = document.createElement('button'); e.id = 's-e'; e.className = 'go'; e.innerHTML = `${ev ? 'Akşamı evde geçir' : 'Eve git'}<small>yemek, duş, yatak: dinç uyanırsın</small>`; b.classList.remove('go'); b.innerHTML = 'Dükkânda uyu<small>kanepede yarım uyku, ama kapıda sen varsın</small>'; b.before(e); b.parentElement.classList.add('gec'); const d = document.createElement('p'); d.className = 'uygun'; d.innerHTML = `${AY}<span>Dinçliğin %${Math.round(S.uy)}, <b class="${this.s.uykuAd()[2]}">${this.s.uykuAd()[1].toLocaleLowerCase('tr')}</b>. Evde uyursan yarına yaklaşık %${Math.min(100, Math.round(S.uy + this.s.uykuKaz('ev')))}, burada uyursan %${Math.min(100, Math.round(S.uy + this.s.uykuKaz('dk')))}.</span>`; b.parentElement.before(d);
  e.onclick = () => { S.gece = 'ev'; this.close(true); if (!ev) g.ev.gir(); else { g.relock(); g.ev.girdi({}); } }; b.onclick = async () => { this.close(true); const z = $('goz'); g.busy = true; z.className = 'kap uzun'; if (g.inWs) await bekle(900), g.mekan ? (g.yer === 'ws' ? g.atolye.leave(true) : g.mekan().cik(true)) : 0; else await bekle(1700); this.s.uyu('dk'); g.busy = false; g.save(); await bekle(500); z.className = ''; this.flow(); };
});
wrap('event', function (o, e) { if (e.t === 'ev' || e.t === 'evdoku') { this.g.ev.olay(e); return; } if (e.t === 'esne') { const z = $('goz'); if (!z.className) { z.className = 'esne'; setTimeout(() => { if (z.className === 'esne') z.className = ''; }, 2600); } return; } return o(e); });
export { SAAT, doku as dokuK };
