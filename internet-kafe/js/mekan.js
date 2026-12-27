// Salondan ayrı kapalı mekânların ortak gövdesi (ev, mağaza): pişmiş ışık, kaplama, pencere, yürüme sınırı, giriş çıkış.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as A from './audio.js';
import { M } from './props.js';
export const bekle = ms => new Promise(r => setTimeout(r, ms));
export class Mekan {
  // o: { yer, dosya, hafif:[tavan rengi], T:oda→sokak dönüşümü, kes:sokakta kesme düzlemi, orta, isikD:[x,z,w,d], renk }
  constructor(g, o) { this.g = g; this.w = g.w; Object.assign(this, o); this.root = new T.Group(); this.root.visible = false; this.w.scene.add(this.root); this.lamba = []; this.kat = []; this.pen = { cam:new T.PerspectiveCamera(), c:new T.Vector3(), M:{ value:new T.Matrix4() }, tex:{ value:null }, T:this.T, kes:this.kes, kok:this.root, gor:c => this.camGor(c) }; this.pen.cam.updateMatrixWorld = () => {}; }
  get s() { return this.g.sim; } get S() { return this.g.sim.S; }
  load() {
    return this.hazir ||= (async () => {
      const [g, lt] = await Promise.all([new Promise((a, b) => new GLTFLoader().load(`assets/room/room${this.dosya}.glb`, a, undefined, b)), new T.TextureLoader().loadAsync(`assets/room/lm${this.dosya}.png`)]); lt.flipY = false; lt.colorSpace = T.NoColorSpace; lt.generateMipmaps = false; lt.minFilter = T.LinearFilter; this.lm = lt; this.parts = {}; this.ada = {};
      g.scene.traverse(o => { if (!o.isMesh) return; const G = o.geometry, p = G.attributes.position, n = G.attributes.normal, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = Math.abs(n.getX(i)) > .7 ? p.getZ(i) : p.getX(i); uv[i * 2 + 1] = Math.abs(n.getY(i)) > .7 ? p.getZ(i) : p.getY(i); } G.setAttribute('lmuv', G.attributes.uv1); G.setAttribute('uv', new T.BufferAttribute(uv, 2)); const k = o.material.name.split('.')[0], m = new T.Mesh(G); m.receiveShadow = true; this.parts[k] = m; this.root.add(m); });
      const w = this.w; this.parts.ceil && (this.parts.ceil.material = w.yuzey('renk', this.tavan || 0xe8e6e0)); if (this.parts.trim) this.parts.trim.material = w.patch(new T.MeshStandardMaterial({ color:this.supur || 0xd9d6ce, roughness:.5 })); await this.kur?.(); this.kapla();
    })();
  }
  kapla() { const w = this.w, q = this.doku(); if (!this.parts || this.dk === q.join()) return; this.dk = q.join(); for (const [k, t, id] of [['floor', 'floor', q[0]], ['wall', 'wall', q[1]], ['back', 'wall', q[2] || q[1]]]) if (this.parts[k]) { const e = this.parts[k].material; this.parts[k].material = w.yuzey(t, id); e?.dispose?.(); } w.envKey = null; }
  // camın kendisi: sokağın görüntüsünü ekran konumundan okur, üstüne ince bir yansıma katmanı gelir
  cam(w, h, x, y, z, ry = 0) {
    const m = this.cm ||= new T.ShaderMaterial({ uniforms:{ t:this.pen.tex, M:this.pen.M }, vertexShader:'uniform mat4 M; varying vec4 p; void main(){ vec4 q=modelMatrix*vec4(position,1.); p=M*q; gl_Position=projectionMatrix*viewMatrix*q; }', fragmentShader:'uniform sampler2D t; varying vec4 p; void main(){ gl_FragColor=vec4(min(texture2D(t,p.xy/p.w).rgb,vec3(9.)),1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' }), o = new T.Mesh(new T.PlaneGeometry(w, h), m), c = new T.Mesh(o.geometry, this.cy ||= Object.assign(M.clear.clone(), { opacity:.05, envMapIntensity:.5 })); o.position.set(x, y, z); o.rotation.y = ry; c.position.set(0, 0, .012); o.add(c); this.root.add(o); (this.camL ||= []).push(o); return o;
  }
  camGor(cam) { const f = this.fr ||= new T.Frustum(); f.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); return (this.camL || []).some(o => o.visible && f.intersectsObject(o)); }
  goster(on) {
    const w = this.w; if (!!w.ws === on) return; w.ws = on; if (on) { this.keep = { lm:w.lm.value, parts:w.parts }; w.lm.value = this.lm; w.parts = this.parts; w.lcC.value.set(this.renk || 0xffc98a); this.lcC = w.lcC.value.clone(); const [x, z, a, d] = this.isikD, c = w.top.shadow.camera; w.top.position.set(x + 1.2, 9, z + 1.6); w.top.target.position.set(x, 0, z); Object.assign(c, { left:-a / 2 - .6, right:a / 2 + .6, top:d / 2 + 1.2, bottom:-d / 2 - 1.2, near:5.92, far:9.6 }); c.updateProjectionMatrix(); w.top.target.updateMatrixWorld(); w.mek = this; w.pen = this.pen; } else { w.lm.value = this.keep.lm; w.parts = this.keep.parts; w.topFor(w.D); w.mek = w.pen = null; if (w.ledC) w.lcC.value.copy(w.ledC); }
    w.shell.visible = w.room.visible = w.ext.visible = !on; if (w.fix) w.fix.visible = !on; this.root.visible = on; w.envKey = null; w.envT = -9e9; w.r.shadowMap.needsUpdate = true;
  }
  isik(w, day, night, l) { M.led.color.copy(this.lcC).multiplyScalar(1.9); }
  async gir(o = {}) { const g = this.g; if (g.busy) return; g.busy = true; g.ui.prompt(null); g.fade(1); await Promise.all([this.load(), bekle(320)]); if (g.mode === 'bench') g.atolye.stop(); if (g.inWs) { const y = g.yer === 'ws' ? g.atolye : g.mekan(); y.cikti?.(); y.goster ? y.goster(false) : y.view(false); } g.inWs = true; g.yer = this.yer; this.goster(true); this.kapla(); const [x, z, yaw] = o.at || this.bas; Object.assign(g.pl, { x, z, yaw, pitch:-.06 }); g.py = 0; g.out = g.w.out = false; document.getElementById('mini').hidden = true; this.girdi?.(o); g.busy = false; g.fade(0); A.sfx('door'); }
  async cik(now) { const g = this.g; if (g.busy && !now) return; if (g.mode === 'bench') g.atolye.stop(); if (!now) { g.busy = true; g.fade(1); await bekle(320); g.busy = false; } this.cikti?.(); this.goster(false); g.inWs = false; g.yer = null; this.kam = null; const [x, z, yaw] = this.sokakta; if (now) Object.assign(g.pl, { x:0, z:-1.2, yaw:0 }); else { Object.assign(g.pl, { x, z, yaw, pitch:-.05 }); g.out = g.w.out = true; const m = document.getElementById('mini'); if (m) m.hidden = false; } g.fade(0); A.sfx('door'); }
  bos(x, z) { const r = .2; if (!this.alan.some(q => x > q[0] + r && x < q[2] - r && z > q[1] + r && z < q[3] - r) && !this.gecit?.some(q => x > q[0] && x < q[2] && z > q[1] && z < q[3])) return false; for (const q of this.kat) if (x > q[0] - r && x < q[2] + r && z > q[1] - r && z < q[3] + r) return false; return true; }
  yuru(dx, dz) { const p = this.g.pl, st = !this.bos(p.x, p.z); if (this.kam) return; if (st) { const b = this.bas; p.x += Math.max(-.05, Math.min(.05, b[0] - p.x)); p.z += Math.max(-.05, Math.min(.05, b[1] - p.z)); } if (this.bos(p.x + dx, p.z)) p.x += dx; if (this.bos(p.x, p.z + dz)) p.z += dz; }
  // kısa sahne: göz bir yere süzülür, orada kalır, sonra geri döner
  sahne(yer, bak, sn, ara, son) { const c = this.w.cam; this.g.keys = {}; this.kam = { p0:c.position.clone(), q0:c.quaternion.clone(), p1:new T.Vector3(...yer), q1:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(new T.Vector3(...yer), new T.Vector3(...bak), new T.Vector3(0, 1, 0))), t:0, sn, ara, son }; this.g.busy = true; }
  kamU(dt) { const k = this.kam; if (!k) return; k.t += dt; const c = this.w.cam, G = 1.1, e = v => v * v * (3 - 2 * v), a = e(Math.min(1, k.t / G)), b = k.kal ? 0 : e(Math.max(0, Math.min(1, (k.t - G - k.sn) / G))), v = a * (1 - b); c.position.lerpVectors(k.p0, k.p1, v); c.quaternion.slerpQuaternions(k.q0, k.q1, v); if (k.ara && k.t > G) { const f = k.ara; k.ara = null; f(); } if (!k.kal && k.t > G * 2 + k.sn) { this.kam = null; this.g.busy = false; k.son?.(); } }
  update(dt, t) { if (!this.root.visible) return; this.kamU(dt); this.tik?.(dt, t); }
}
// oda konumunu sokaktaki konuma taşıyan dönüşüm
export const tasi = (x, y, z, ry = 0) => new T.Matrix4().makeRotationY(ry).setPosition(x, y, z);
