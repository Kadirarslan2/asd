// Kaçakların ekrandaki yüzü: ünlem, yön oku, boğuşma, tahsilat kartı, kara liste.
import { CIZ } from './cizim.js';
import * as T from 'three';
import * as D from './data.js';
import { UI } from './ui.js';
import './ui5.js';
import { paraResim, boz } from './para.js';
import * as A from './audio.js';
const $ = i => document.getElementById(i), U = UI.prototype, esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), tl = n => Math.round(n).toLocaleString('tr-TR') + ' ₺', por = l => CIZ(`k_${l}`), wrap = (k, f) => { const o = U[k]; U[k] = function (...a) { return f.call(this, o.bind(this), ...a); }; };
const SOZ = { ceza:'“Vallahi unuttum abi, dalgınlık işte…”', bos:'“Abi cebimde bu kadar var, gerisi yok. Yemin ederim.”' };
export class Kovala {
  constructor(g) {
    this.g = g; this.m = new Map(); this.tut = null; const y = (c, e) => new T.MeshStandardMaterial({ color:c, emissive:c, emissiveIntensity:e, roughness:.35, transparent:true, depthTest:false }); this.mat = { kac:y(0xff2a14, 1.5), sin:y(0xffb200, 1.2), halka:new T.MeshBasicMaterial({ color:0xff3a1e, transparent:true, opacity:.6, depthWrite:false, side:2 }) };
    this.geo = [new T.LatheGeometry([[0, 0], [.028, .004], [.036, .02], [.062, .2], [.066, .235], [.05, .262], [0, .272]].map(p => new T.Vector2(...p)), 20), new T.SphereGeometry(.043, 18, 14), new T.RingGeometry(.34, .43, 40).rotateX(-Math.PI / 2)];
    const e = this.ok = document.createElement('div'); e.id = 'kacok'; e.hidden = true; e.innerHTML = '<i></i><p><b></b><span></span></p>'; $('hud').append(e);
    const q = this.gr = document.createElement('div'); q.id = 'gures'; q.hidden = true; document.body.append(q); q.addEventListener('pointerdown', k => { k.preventDefault(); k.stopPropagation(); this.vur(); });
  }
  get S() { return this.g.sim.S; }
  kacak() { return this.S.custs.filter(c => c.state === 'flee'); }
  var() { return !this.g.sim.has('security') && this.kacak().length > 0; }
  yazi(c) { return { sin:'Ödemeden çıkıyor', kac:'Kaçıyor', dus:'Yere düştü', tut:'Elinde', gtut:'Güvenliğin elinde', yakala:'Yakalandı' }[c.fz] + `: ${c.borc} ₺`; }
  // ---------- hedefler ----------
  targets(add) {
    const s = this.g.sim; for (const c of this.S.custs) { const id = 'kc' + c.id; if (c.state === 'flee') { if (['sin', 'kac', 'dus'].includes(c.fz)) add(c.x, c.fz === 'dus' ? .5 : 1.25, c.z, `${c.name}: yakala`, () => this.basla(c), { r:2.15, pr:12, id }); } else if (c.borclu > 0 && ['bak', 'play'].includes(c.state)) add(c.x, 1.2, c.z, `${c.name}: eski borcunu iste (${c.borclu} ₺)`, () => s.borcIste(c.id), { r:2.6, pr:4.5, id }); else if (s.supheli(c)) add(c.x, 1.2, c.z, `${c.name}: hesabı peşin iste`, () => s.pesin(c.id), { r:2.6, pr:4.2, id }); }
  }
  // ---------- boğuşma ----------
  basla(c) {
    const g = this.g; if (this.tut || !g.sim.kacTut(c.id)) return; this.tut = c.id; this.n = 0; g.keys = {}; g.mouseE = false; this.sar = 1; const q = this.gr; q.innerHTML = `<img src="${por(c.look)}" alt=""><div><p><b>${esc(c.name)}</b><span>Hesabı ${tl(c.borc)}</span></p><i class="gb"><u></u></i><small>${g.touch ? 'Hızlı hızlı dokun, elinden kaçırma!' : 'Hızlı hızlı bas, elinden kaçırma!'}</small></div><kbd>${g.touch ? '☝' : 'E'}</kbd>`; q.hidden = false; q.classList.remove('bit'); A.sfx('whoosh', .5);
  }
  tus(e) { if (!this.tut) return false; if (['KeyE', 'Space'].includes(e.code)) { e.preventDefault(); if (!e.repeat) this.vur(); } return e.code !== 'Escape'; }
  vur() { if (!this.tut || this.g.ui.open) return false; this.n++; const k = this.gr.querySelector('kbd'); if (k) { k.classList.remove('v'); void k.offsetWidth; k.classList.add('v'); } if (this.n % 2) A.sfx('key'); return true; }
  silk() { this.sar = 1; A.sfx('whoosh', .35); }
  bitti() { this.tut = null; this.gr.hidden = true; }
  // ---------- yakaladın: ne yapacaksın ----------
  kart(c) {
    const u = this.g.ui, s = this.g.sim, L = s.kacSec(c), t = c.borc * s.income(); let ok = 0; const sec = k => { if (ok) return; ok = 1; s.kacKarar(c.id, k); u.close(); u.hud(true); this.g.relock(); };
    u.show('kacak', `<div class="kck"><img class="kfoto" src="${por(c.look)}" alt=""><div><small>Yakalandı</small><h2>${esc(c.name)}</h2><p>${c.bos ? SOZ.bos : SOZ.ceza}</p><div class="kprl">${boz(Math.max(5, t * (c.bos ? .35 : 1))).slice(0, 5).map((v, i) => `<img src="${paraResim(v)}" alt="" style="--i:${i}">`).join('')}<b>Hesap ${tl(t)}</b></div></div></div><div class="opts">${L.map(([k, a, d], i) => `<button class="k ${i ? '' : 'go'}" data-v="${k}"><kbd>${i + 1}</kbd><span><b>${a}</b><small>${d}</small></span></button>`).join('')}</div>`, { dismiss:false, cls:'kckc' });
    u.on('.k', sec); u.onkey = e => { const i = +e.key - 1; if (L[i]) sec(L[i][0]); }; A.sfx('goal');
  }
  // ---------- kare ----------
  update(dt, t) {
    const g = this.g, S = this.S, cam = g.w.cam, on = g.mode === 'play' && !g.cctv && !g.inWs, K = g.mode === 'title' ? [] : this.kacak(), var1 = new Set(); const ps = g.ui.paused();
    if (this.tut) { const c = g.sim.cust(this.tut); if (!c || c.state !== 'flee' || !on || c.fz !== 'tut' && c.fz !== 'yakala') { if (c?.fz === 'tut') c.fz = 'kac'; this.bitti(); } else if (!ps && c.fz === 'tut') this.gures(c, dt, t); }
    for (const c of K) {
      var1.add(c.id); let o = this.m.get(c.id); if (!o) { o = new T.Group(); const b = new T.Mesh(this.geo[0], this.mat.sin), n = new T.Mesh(this.geo[1], this.mat.sin), h = new T.Mesh(this.geo[2], this.mat.halka); b.position.y = .1; b.renderOrder = n.renderOrder = 30; h.renderOrder = 3; o.u = new T.Group(); o.u.add(b, n); o.add(o.u, h); o.h = h; g.w.scene.add(o); this.m.set(c.id, o); }
      const el = ['tut', 'yakala', 'gtut'].includes(c.fz), mt = c.fz === 'sin' ? this.mat.sin : this.mat.kac; o.u.children.forEach(x => x.material = mt); const d = Math.hypot(cam.position.x - c.x, cam.position.z - c.z), k = Math.min(2.6, Math.max(.62, d / 5.5)), y0 = g.out && c.z > 3.2 && c.z < 9.7 ? -.14 : 0; o.visible = on; o.position.set(c.x, y0, c.z); o.u.position.y = (c.fz === 'dus' ? .95 : 2.16) + Math.abs(Math.sin(t * (c.fz === 'sin' ? 4 : 7))) * .09 * k; o.u.scale.setScalar(k * (1 + Math.sin(t * 9) * .05)); o.u.rotation.y = t * 2.4; const q = (t * 1.3) % 1; o.h.visible = !el; o.h.position.y = .03; o.h.scale.setScalar(.8 + q * 1.1); this.mat.halka.opacity = .65 * (1 - q);
      const p = g.people.get(c.id); if (p) { p.g.rotation.order = 'YXZ'; p.dsm = (p.dsm || 0) + ((c.fz === 'dus' ? 1 : 0) - (p.dsm || 0)) * Math.min(1, dt * (c.fz === 'dus' ? 7 : 4)); p.g.rotation.x = p.dsm * 1.42; p.g.position.y = y0 + p.dsm * .13; if (c.fz === 'tut') p.g.rotation.z = Math.sin(t * 17) * .035 * (1.2 - c.gu / 130); else p.g.rotation.z = 0; if (c.fz === 'sin' && p.B?.Bip01_Head) p.B.Bip01_Head.rotation.y += Math.sin(t * 2.6) * .5; }
      if (!ps && ['sin', 'kac'].includes(c.fz)) for (const [, it] of g.salon.it) { const b = it.b, v = b.velocity; if (it.k === 1 || it.k === 'cam' || Math.hypot(v.x, v.y, v.z) < 2.1) continue; const e = b.position; if (Math.hypot(e.x - c.x, e.z - c.z) < .52 && e.y < 1.95 && Math.hypot(e.x - g.pl.x, e.z - g.pl.z) > .5) { v.x *= -.25; v.z *= -.25; g.sim.kacDus(c, true); break; } }
    }
    for (const [id, o] of this.m) if (!var1.has(id)) { o.removeFromParent(); this.m.delete(id); const p = g.people.get(id); if (p) p.g.rotation.x = p.g.rotation.z = p.dsm = 0; }
    this.yon(on && !g.ui.open ? K : []);
  }
  gures(c, dt, t) {
    const g = this.g, p = g.pl, r = g.sim.kacGures(c, dt, this.n); this.n = 0; const dx = c.x - p.x, dz = c.z - p.z, l = Math.hypot(dx, dz) || 1; c.x += (p.x + dx / l * .92 - c.x) * Math.min(1, dt * 8); c.z += (p.z + dz / l * .92 - c.z) * Math.min(1, dt * 8);
    let a = Math.atan2(-dx, -dz) - p.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); this.sar = Math.max(0, (this.sar || 0) - dt * 2.4); const z = .25 + this.sar; p.yaw += a * Math.min(1, dt * 9) + Math.sin(t * 31) * .009 * z; p.pitch += (-.12 - p.pitch) * Math.min(1, dt * 7) + Math.cos(t * 27) * .007 * z;
    const u = this.gr.querySelector('u'); u.style.width = c.gu + '%'; u.style.background = c.gu > 66 ? '#25b566' : c.gu > 33 ? '#ffb200' : '#ff4a2e'; this.gr.style.setProperty('--s', z.toFixed(2)); if (r > 0) { this.bitti(); this.kart(c); } else if (r < 0) { this.bitti(); g.ui.toast(`${c.name} elinden kurtuldu! Koş, yetişirsin.`, 'bad'); }
  }
  yon(K) { // ekran dışındaki kaçağı kenardaki ok gösterir
    const g = this.g, p = g.pl, e = this.ok, c = K.filter(c => ['sin', 'kac', 'dus'].includes(c.fz)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; if (!c) { if (!e.hidden) e.hidden = true; return; }
    const v = this.v ||= new T.Vector3(); v.set(c.x, 1.5, c.z).project(g.w.cam); const dis = v.z > 1 || Math.abs(v.x) > .92 || Math.abs(v.y) > .9; e.hidden = !dis; if (!dis) return; const a = Math.atan2(-(c.x - p.x), -(c.z - p.z)) - p.yaw, s = -Math.sin(a), w = innerWidth, h = innerHeight, y = -Math.cos(a), x = w / 2 + s * Math.min(w / 2 - 110, 520), Y = h / 2 + y * Math.min(h / 2 - 150, 250); e.style.transform = `translate(${x}px,${Y}px) translate(-50%,-50%)`; e.firstChild.style.transform = `rotate(${Math.atan2(y, s)}rad)`; const tx = `${Math.round(Math.hypot(c.x - p.x, c.z - p.z))} m, ${c.borc} ₺`; if (e._t !== tx) { e._t = tx; e.querySelector('b').textContent = c.name.split(' ')[0]; e.querySelector('span').textContent = tx; }
  }
}
// ---------- gün sonu ve kara liste ----------
wrap('summary', function (o) {
  o(); const d = this.S.today, h = $('card').querySelector('.head'); if (!h || !d.kac && !d.yak) return; const e = document.createElement('p'); e.className = 'kcgun'; e.innerHTML = `<b>Kaçak</b><span>${d.yak || 0} yakalandı</span><span class="${d.kacN ? 'hot' : ''}">${d.kacN ? `${d.kacN} kişi ${tl(d.kacP)} ödemeden kaçtı` : 'kimse kaçamadı'}</span>`; h.after(e);
});
wrap('t_regs', function (o) {
  const K = this.S.kc, g = this.s.has('security'); return o() + `<h3>Kara liste</h3><p>Ödemeden kaçanlar burada durur. Aynı yüz bir gün yine gelir: başında “Eski borçlu” yazar, yanına gidip borcunu iste.</p><div class="kls">${K.l.length ? K.l.map(q => `<div><img src="${por(q.look)}" alt=""><b>${esc(q.ad)}</b><span>${tl(q.borc)}</span><small>${q.gun}. gün</small></div>`).join('') : '<p class="dim">Liste boş, kimseye borç takan yok.</p>'}</div><div class="kv"><span>Yakalanan kaçak</span><b>${this.S.stats.catches || 0}</b><span>Kaçaktan tahsil edilen</span><b class="ok">${tl(K.alinan)}</b><span>Ödemeden kaçan</span><b>${K.kacan}</b><span>Toplam zarar</span><b class="hot">${tl(K.zarar)}</b><span>Güvenlik görevlisi</span><b>${g ? esc(g.name) : 'yok'}</b></div>`;
});
