// Eldeki eşya, poşet ve koli: tut, iç, koy, fırlat. Bırakılan her şey fizik motorunda gerçek bir cisimdir.
import * as T from 'three';
import * as D from './data.js';
import { Kit, M, itemKit, canvasTex } from './props.js';
import { bosKit, etiketler } from './etiket.js';
import { ITEMG } from './gorsel.js';
import * as A from './audio.js';
const $ = i => document.getElementById(i), V = (x, y, z) => new T.Vector3(x, y, z);
const poset = () => { M.Et_poset ||= new T.MeshPhysicalMaterial({ side:2, transparent:true, opacity:.93, roughness:.42, sheen:.4, map:canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#f6f5f1'; g.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(120,124,134,${.05 + Math.random() * .12})`; g.lineWidth = 1 + Math.random() * 5; g.beginPath(); const x = Math.random() * W; g.moveTo(x, 0); g.quadraticCurveTo(x + Math.random() * 60 - 30, H / 2, x + Math.random() * 50 - 25, H); g.stroke(); } for (const x of [128, 384]) { g.fillStyle = '#d2261b'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 20 : 46; g.lineTo(x + Math.cos(a) * r, 230 + Math.sin(a) * r); } g.fill(); g.font = '800 50px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.fillText('YILDIZ', x, 326); g.font = '700 34px "Barlow Condensed",sans-serif'; g.fillText('MARKET', x, 360); } }) }); const k = new Kit(), pr = [[.02, 0], [.1, .004], [.125, .03], [.135, .12], [.125, .21], [.098, .27], [.09, .285]].map(p => new T.Vector2(...p)), G = new T.LatheGeometry(pr, 28), P = G.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), q = 1 + Math.sin(a * 7 + P.getY(i) * 22) * .035 + Math.sin(a * 3 - P.getY(i) * 13) * .03; P.setX(i, P.getX(i) * q); P.setZ(i, P.getZ(i) * q * .62); } G.computeVertexNormals(); k.add('Et_poset', G, 0, 0, 0); for (const s of [-1, 1]) k.tube('Et_poset', [[-.05, .275, s * .045], [-.035, .37, s * .03], [0, .4, s * .012], [.035, .37, s * .03], [.05, .275, s * .045]], .009, 16); return k; };
const icinde = (g, it, w, y) => { let i = 0; for (const k in it) for (let n = 0; n < Math.min(3, it[k]) && i < 6; n++, i++) { const o = itemKit(k).group(false); o.position.set((i % 3 - 1) * w, y, i > 2 ? .03 : -.03); o.rotation.set((i % 2 - .5) * .3, i, .12 * (i % 3 - 1)); o.scale.setScalar(.9); g.add(o); } };
const koli = () => new Kit().box('card', .54, .39, .45, 0, .2, 0, .008).box('tape', .542, .005, .06, 0, .396, 0, 0).box('tape', .004, .1, .06, .272, .345, 0, 0).box('tape', .004, .1, .06, -.272, .345, 0, 0).box('white', .16, .09, .003, .12, .2, .2265, 0).box('black', .11, .006, .003, .115, .22, .2285, 0).box('black', .08, .006, .003, .1, .2, .2285, 0).box('black', .1, .006, .003, .11, .18, .2285, 0);
export class El {
  constructor(g) { this.g = g; this.v = new T.Group(); g.w.cam.add(this.v); this.yer = new T.Group(); this.m = new Map(); this.an = 0; this.t = 0; const e = this.el = document.createElement('div'); e.id = 'elde'; e.hidden = true; $('hud').append(e); }
  get S() { return this.g.sim.S; }
  kit(q) { return q.v > 0 ? itemKit(q.k) : bosKit(q.k); }
  ciz() { // elde görünen
    const S = this.S, v = this.v; v.clear(); this.o = null; if (S.elde) { const o = this.o = this.kit(S.elde).group(false), I = D.ITEMS[S.elde.k]; if (I.tip === 'ye' && S.elde.v < 1 && S.elde.v > 0) o.scale.setScalar(.55 + S.elde.v * .45); o.rotation.y = .4; v.add(o); this.an = -1; }
    else if (S.yuk?.t === 'poset') { const n = this.g.sim.yukN(), L = n > 14 ? [-1, 1] : [1]; for (const s of L) { const b = poset().group(false); icinde(b, S.yuk.it, .055, .16); b.position.set(s * .3, -.56, -.5); b.rotation.set(.1, s * -.35, s * .05); b.scale.setScalar(.72 + Math.min(1, n / 24) * .34); v.add(b); } }
    else if (S.yuk) { const b = koli().group(false); b.position.set(0, -.62, -.62); b.rotation.x = .16; v.add(b); }
    this.bilgi();
  }
  bilgi() {
    const S = this.S, e = this.el, t = this.g.touch; if (S.elde) { const q = S.elde, I = D.ITEMS[q.k], ye = I.tip === 'ye'; e.hidden = false; e.innerHTML = `<img src="${ITEMG[q.k] || ''}" alt=""><div><b>${I.ad}${q.v ? '' : ' (bitti)'}</b><i><u style="width:${q.v * 100}%"></u></i><p>${q.v && I.tip !== 'ham' ? `<button data-e="ic">${ye ? 'Isır' : 'Yudumla'} <kbd>R</kbd></button>` : ''}<button data-e="koy">Bırak <kbd>Q</kbd></button><button data-e="at">Fırlat <kbd>G</kbd></button></p></div>`; }
    else if (S.yuk) { const y = S.yuk; e.hidden = false; e.innerHTML = `<div><b>${y.t === 'koli' ? 'Koli' : 'Poşet'}: ${this.g.sim.yukN()} ürün</b><span class="ykl">${Object.entries(y.it).map(([k, n]) => `<em title="${D.ITEMS[k].ad}"><img src="${ITEMG[k] || ''}" alt="${D.ITEMS[k].ad}">${n}</em>`).join('')}</span><p><small>Dolaba ya da rafa bak, ${t ? 'Kullan' : 'E'} ile diz</small><button data-e="koy">Yere bırak <kbd>Q</kbd></button></p></div>`; }
    else { e.hidden = true; e.innerHTML = ''; } e.querySelectorAll('button').forEach(b => b.onpointerdown = q => { q.preventDefault(); q.stopPropagation(); ({ ic:() => this.ic(), koy:() => this.birak(), at:() => this.at() })[b.dataset.e](); });
  }
  ic() { const e = this.g.sim.yudum(); if (e) this.g.ui.toast(e, 'bad'); }
  nokta() { // bakılan yatay yüzey: masa, tezgâh ya da zemin
    const c = this.g.w.cam, d = V(); c.getWorldDirection(d); return this.g.salon.isin(c.position, d, 2.3);
  }
  birak() {
    const g = this.g, S = this.S; if (g.alet) return g.kir.birak(); const p = g.pl, fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw); let x = p.x + fx * .62, z = p.z + fz * .62; if (S.yuk) return this.yukAt(null);
    if (S.elde) { const n = this.nokta(); if (n) this.koy(n); else this.koy({ x, y:.02, z }); return; }
    if (S.hands.length) { const n = this.nokta() || { x, y:.02, z }; for (const q of g.sim.tepsiBirak(n.x, n.y, n.z)) this.cisim(q, V(q.x, q.y, q.z), null, true); A.sfx('shelf'); }
  }
  // poşet ve koli: elinden düşer, yere çarpar, devrilir. Bakılan tezgâha da konur
  yukAt(hiz) {
    const g = this.g, p = g.pl; const n = !hiz && this.nokta(), fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw), sx = g.out ? 99 : 0, x = Math.max(-5.6 - sx, Math.min(5.2 + sx, n && n.y > .3 ? n.x : p.x + fx * .6)), z = Math.max(-g.sim.depth + .35 - sx, Math.min(-.4 + sx, n && n.y > .3 ? n.z : p.z + fz * .6)); g.sim.yukBirak(x, z); const y = g.sim.sonYuk; if (!y) return; y.y = n && n.y > .3 ? n.y + .18 : hiz ? 1.05 : .62; this.yukCisim(y, hiz || V(fx * .7, .2, fz * .7), hiz ? null : [Math.random() * 1.6 - .8, 0, Math.random() * 1.6 - .8]);
  }
  yukCisim(q, v, w) { const g = this.g, m = (q.t === 'koli' ? koli() : poset()).group(); if (q.t !== 'koli') icinde(m, q.it, .055, .16); m.scale.setScalar(q.t === 'koli' ? .85 : 1.12); m.traverse(o => { if (o.isMesh) o.castShadow = true; }); const o = q.q || [0, Math.sin(g.pl.yaw / 2), 0, Math.cos(g.pl.yaw / 2)]; g.w.room.add(g.salon.add('yk' + q.id, 'y:' + (q.t === 'koli' ? 'koli' : 'poset'), m, q.x, q.y ?? .2, q.z, { q:o, v:v || { x:0, y:0, z:0 }, w:w || (v ? undefined : [0, 0, 0]) })); }
  koy(n) { const q = this.g.sim.eldeBirak(n.x, n.y, n.z); if (!q) return; this.cisim(q, V(n.x, n.y, n.z), null, true); A.sfx(D.ITEMS[q.k].tip === 'soguk' ? 'sise' : 'shelf'); }
  at() { const g = this.g; if (g.inWs) return; if (g.alet || this.S.yuk) { const d = V(); g.w.cam.getWorldDirection(d); const k = g.alet ? 5 : 3.4, h = V(d.x * k, d.y * k + 1.4, d.z * k); A.sfx('whoosh', .7); return g.alet ? g.kir.birak(null, h) : this.yukAt(h); } if (!this.S.elde) return; const c = g.w.cam, d = V(); c.getWorldDirection(d); const p = c.position.clone().addScaledVector(d, .38); p.y -= .12; const q = g.sim.eldeBirak(p.x, p.y, p.z); if (!q) return; this.cisim(q, p, V(d.x * 6.2, d.y * 6.2 + 1.5, d.z * 6.2)); A.sfx('whoosh', .6); g.sim.emit('tutor', { k:'toss' }); }
  cisim(q, p, hiz, dik) { const g = this.g, m = this.kit(q).group(); m.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.w.room.add(g.salon.add(q.id, 'e:' + (q.v ? q.k : 'bos_' + q.k), m, p.x, p.y, p.z, { v:hiz, dik })); this.m.set(q.id, q.v > 0); }
  es() { const g = this.g, S = this.S, b = new Map(S.esya.map(q => [q.id, q])); for (const [id, v] of [...this.m]) { const q = b.get(id); if (!q || (q.v > 0) !== v) { const o = g.salon.it.get(id), h = q && o ? o.b.position.clone() : null; g.salon.del(id); this.m.delete(id); if (h) { this.cisim(q, V(h.x, h.y, h.z)); } } } for (const q of S.esya) if (!this.m.has(q.id)) this.cisim(q, V(q.x, q.y + .01, q.z), null, true); this.yerde(); }
  yerde() { const g = this.g, I = g.salon.it; for (const id of [...I.keys()]) if (typeof id === 'string' && id.startsWith('yk') && !this.S.yerde.some(q => 'yk' + q.id === id)) g.salon.del(id); if (this.bek) return; this.bek = 1; queueMicrotask(() => { this.bek = 0; for (const q of this.S.yerde) if (!I.has('yk' + q.id)) this.yukCisim(q); }); }
  targets(add) {
    const g = this.g, s = g.sim, S = this.S; if (g.alet) return; const say = e => e && g.ui.toast(e, 'bad'); for (const q of S.yerde) add(q.x, Math.max(.15, q.y ?? .25), q.z, `${q.t === 'koli' ? 'Koliyi' : 'Poşeti'} al (${Object.values(q.it).reduce((a, b) => a + b, 0)} ürün)`, () => say(s.yukAl(q.id)), { pr:2, r:2.3, id:'yk' + q.id });
    if (!S.elde) { if (!S.yuk && !S.hands.length) for (const q of S.esya) { const o = g.salon.it.get(q.id); if (o) add(o.b.position.x, o.b.position.y, o.b.position.z, `${D.ITEMS[q.k].ad}${q.v ? '' : ' çöpü'}: eline al`, () => say(s.esyaAl(q.id)), { pr:1.4, r:2.3, id:'es' + q.id }); } return; }
    for (const p of S.places) if (p.k === 'bin') add(p.x, .55, p.z, S.elde.v ? `${D.ITEMS[S.elde.k].ad}: çöpe at` : 'Çöpü kovaya at', () => s.eldeCop(), { pr:S.elde.v ? .6 : 2.6, r:2.2, id:'kv' + p.id });
    const n = this.nokta(); if (n) add(n.x, n.y, n.z, 'Buraya koy', () => this.koy(n), { pr:-3, r:2.4, id:'koy' });
  }
  yudum(e) { this.an = 0; if (e.v <= 0 || D.ITEMS[e.k].tip === 'ye') setTimeout(() => this.ciz(), 380); else this.bilgi(); }
  update(dt) {
    const g = this.g, S = this.S, v = this.v; if (g.mode === 'title') { v.visible = false; this.yer.visible = false; this.el.hidden = true; return; } this.yer.visible = true; v.visible = g.mode === 'play' && !g.inWs && !g.cctv; if (this.el.hidden === !!(S.elde || S.yuk) && !g.ui.open) this.bilgi(); this.t += dt; const b = Math.sin(g.pl.bob * Math.PI * 2) * .006, o = this.o; v.position.set(Math.sin(g.pl.bob * Math.PI) * .005, b, 0); v.rotation.z = Math.sin(g.pl.bob * Math.PI) * (S.yuk ? .02 : .004); if (!o) return;
    let e = 0; if (this.an >= 0) { this.an += dt / .85; e = Math.sin(Math.min(1, this.an) * Math.PI); if (this.an >= 1) this.an = -1; } const ye = D.ITEMS[S.elde?.k]?.tip === 'ye'; o.position.set(.15 - e * .13, -.2 + e * .12, -.42 + e * .13); o.rotation.set(ye ? .25 * e : -1.05 * e, .4, -.06);
  }
}
