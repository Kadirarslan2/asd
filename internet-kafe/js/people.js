// Gerçekçi karakterler: Microsoft Rocketbox modelleri (MIT) + hareket yakalama animasyonları + el için ters kinematik.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
const P = 'assets/people/', gl = new GLTFLoader(), tl = new T.TextureLoader();
const cache = {}; let anims = null;
export async function loadAnims() {
  const [j, b] = await Promise.all([fetch(P + 'anims.json').then(r => r.json()), fetch(P + 'anims.bin').then(r => r.arrayBuffer())]); anims = {};
  const san = s => s.replace(/ /g, '_');
  for (const n in j.clips) {
    const c = j.clips[n], nb = c.bones.length, times = Float32Array.from({ length:c.n }, (_, i) => i / c.fps), pos = new Float32Array(b, c.off, c.n * 3), q = new Int16Array(b, c.off + c.n * 12, c.n * nb * 4), tr = [new T.VectorKeyframeTrack('Bip01.position', times, pos)];
    c.bones.forEach((bi, k) => { const v = new Float32Array(c.n * 4); let mv = 0; for (let f = 0; f < c.n; f++) for (let a = 0; a < 4; a++) { v[f * 4 + a] = q[(f * nb + k) * 4 + a] / 32767; mv = Math.max(mv, Math.abs(v[f * 4 + a] - v[a])); } tr.push(mv < 2e-4 ? new T.QuaternionKeyframeTrack(san(j.bones[bi]) + '.quaternion', [0], v.slice(0, 4)) : new T.QuaternionKeyframeTrack(san(j.bones[bi]) + '.quaternion', times, v)); });
    anims[n] = new T.AnimationClip(n, (c.n - 1) / c.fps, tr); anims[n].spd = c.speed;
  }
}
const img = (f, srgb, w) => { const t = tl.load(P + f, w && w(), undefined, w && w.miss); t.flipY = false; t.anisotropy = 4; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
export function loadLook(look) {
  return cache[look] ||= new Promise((res, rej) => gl.load(P + look + '.glb', g => {
    const root = g.scene; let n = 1; const ok = () => --n === 0 && res(root), wt = () => { n++; return ok; }; wt.miss = ok; root.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; const mn = o.material.name.split('.')[0], k = ['body', 'head', 'opacity'].includes(mn) ? mn : 'extra';
      const m = new T.MeshStandardMaterial({ map:img(`${look}_${k}.webp`, true, wt), roughness:k === 'head' ? .56 : k === 'opacity' ? .6 : .82, metalness:0, envMapIntensity:1 }); if (k === 'body' || k === 'head') { m.normalMap = img(`${look}_${k}_n.webp`); m.normalScale.set(1, 1); } if (k === 'opacity') { m.alphaTest = .35; m.side = T.DoubleSide; } m.name = k; o.material = m; });
    ok();
  }, undefined, rej));
}
const v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), v5 = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion();
const worldRot = (b, dq) => { b.getWorldQuaternion(q1); b.parent.getWorldQuaternion(q2).invert(); b.quaternion.copy(q2.multiply(q3.copy(dq).multiply(q1))); b.updateWorldMatrix(false, true); };
const dq = new T.Quaternion();
function ik(up, fo, ha, target, hint) {
  up.getWorldPosition(v1); fo.getWorldPosition(v2); ha.getWorldPosition(v3); const a = v1.distanceTo(v2), b = v2.distanceTo(v3), c = Math.min(a + b - .005, v1.distanceTo(target));
  const n = v5.copy(v2).sub(v1).cross(new T.Vector3().copy(v3).sub(v2)); if (n.lengthSq() < 1e-6) n.copy(hint); n.normalize(); const cur = new T.Vector3().copy(v1).sub(v2).angleTo(new T.Vector3().copy(v3).sub(v2)), want = Math.acos(T.MathUtils.clamp((a * a + b * b - c * c) / (2 * a * b), -1, 1)); worldRot(fo, dq.setFromAxisAngle(n, cur - want));
  ha.getWorldPosition(v3); up.getWorldPosition(v1); worldRot(up, dq.setFromUnitVectors(new T.Vector3().copy(v3).sub(v1).normalize(), new T.Vector3().copy(target).sub(v1).normalize()));
  // dirseği aşağı çevir
  up.getWorldPosition(v1); fo.getWorldPosition(v2); const ax = new T.Vector3().copy(target).sub(v1).normalize(), el = new T.Vector3().copy(v2).sub(v1); el.addScaledVector(ax, -el.dot(ax)); const w = hint.clone().addScaledVector(ax, -hint.dot(ax)); if (el.lengthSq() > 1e-5 && w.lengthSq() > 1e-5) worldRot(up, dq.setFromUnitVectors(el.normalize(), w.normalize()));
}
export class Person {
  constructor(look, fem, scene) { this.look = look; this.g = new T.Group(); this.fem = fem; this.ready = false; this.a = {}; this.cur = null; this.seed = Math.random(); this.typ = Math.random() * 9; scene.add(this.g); this.g.visible = false; loadLook(look).then(r => { if (this.dead) return; this.m = clone(r); this.g.add(this.m); this.mix = new T.AnimationMixer(this.m); this.B = {}; this.m.traverse(o => { if (o.isBone || o.name === 'Bip01') this.B[o.name] = o; }); this.ready = true; const s = this.seed * .06 - .03; this.m.scale.setScalar(1 + s); if (this.want) this.play(this.want); }).catch(() => {}); }
  play(n, fade = .35) { this.want = n; if (!this.ready) return; let c = anims[`${this.fem ? 'f' : 'm'}_${n}`] || anims[`m_${n}`]; if (this.cur === c) return; this.cur = c; const a = this.a[c.name] ||= this.mix.clipAction(c); a.reset(); a.enabled = true; if (!/walk|run/.test(n)) a.time = Math.random() * c.duration; a.setEffectiveWeight(1).setEffectiveTimeScale(1); if (this.act) { a.play(); this.act.crossFadeTo(a, fade, false); } else a.play(); this.act = a; }
  update(dt, opt) {
    if (!this.ready) return; this.g.visible = true; if (opt.speed && this.act && this.cur.spd) this.act.timeScale = opt.speed / this.cur.spd; this.mix.update(dt); this.typ += dt;
    if (opt.sit || opt.atari) { this.w = Math.min(1, (this.w || 0) + dt * 2); this.g.updateWorldMatrix(true, true); const B = this.B, t = this.typ, busy = opt.busy ? 1 : 0; const R = new T.Vector3(.265 + Math.sin(t * 2.3) * .018 * busy, .815, .215 + Math.cos(t * 1.7) * .016 * busy), L = new T.Vector3(-.2 + Math.sin(t * 1.3) * .012 * busy, .82 + Math.abs(Math.sin(t * 9)) * .006 * busy, .255); if (opt.el === 'kol') { R.set(.075, .685 + Math.sin(t * 6) * .003 * busy, .635); L.set(-.075, .685, .635); } else if (opt.atari === 2) { R.set(.17, 1.0, -.4); L.set(-.17, 1.0, -.4); } else if (opt.atari) { R.set(.09 + Math.sin(t * 3.1) * .02 * busy, 1.05 + Math.abs(Math.sin(t * 8)) * .008 * busy, .25); L.set(-.17 + Math.sin(t * 2.7) * .012 * busy, 1.1, .25 + Math.cos(t * 2.1) * .012 * busy); } else if (opt.el === 'dir') { const a = opt.aci, c = Math.cos(a) * .152, s = Math.sin(a) * .152; R.set(c, .86 + s * .91 + .012, -.03 - s * .4); L.set(-c, .86 - s * .91 + .012, -.03 + s * .4); } opt.mat && (R.applyMatrix4(opt.mat), L.applyMatrix4(opt.mat)); const down = new T.Vector3(0, -1, 0);
      if (B.Bip01_R_UpperArm && this.w >= .5) { ik(B.Bip01_R_UpperArm, B.Bip01_R_Forearm, B.Bip01_R_Hand, R, down); if (!opt.leftFree) ik(B.Bip01_L_UpperArm, B.Bip01_L_Forearm, B.Bip01_L_Hand, L, down); for (const s of ['R', 'L']) { if (s === 'L' && opt.leftFree) continue; const h = B[`Bip01_${s}_Hand`], f = B[`Bip01_${s}_Finger2`]; if (!f) continue; h.getWorldPosition(v1); f.getWorldPosition(v2); const fw = new T.Vector3(0, -.12, -1).transformDirection(opt.mat); worldRot(h, dq.setFromUnitVectors(v2.sub(v1).normalize(), fw)); const f1 = B[`Bip01_${s}_Finger1`], f4 = B[`Bip01_${s}_Finger4`]; f1.getWorldPosition(v1); f4.getWorldPosition(v2); const side = v2.sub(v1).normalize(), want = new T.Vector3(s === 'R' ? 1 : -1, -.1, 0).transformDirection(opt.mat); want.addScaledVector(fw, -want.dot(fw)).normalize(); side.addScaledVector(fw, -side.dot(fw)).normalize(); const an = Math.atan2(fw.dot(new T.Vector3().crossVectors(side, want)), side.dot(want)); worldRot(h, dq.setFromAxisAngle(fw, an)); } } } else { this.w = 0; if (opt.umb && this.B.Bip01_R_UpperArm) { this.g.updateWorldMatrix(true, true); const B = this.B, h = new T.Vector3(-.17, 1.17, .2).applyMatrix4(this.g.matrixWorld); ik(B.Bip01_R_UpperArm, B.Bip01_R_Forearm, B.Bip01_R_Hand, h, new T.Vector3(0, -1, 0)); } }
    if (opt.look && this.B.Bip01_Head) { const h = this.B.Bip01_Head; this.lw = Math.min(1, (this.lw || 0) + dt * 3); h.getWorldPosition(v1); const d = opt.look.clone().sub(v1), yaw = T.MathUtils.clamp(((Math.atan2(d.x, d.z) - this.g.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI, -1.1, 1.1); worldRot(h, dq.setFromAxisAngle(new T.Vector3(0, 1, 0), yaw * .8 * this.lw)); } else this.lw = 0;
  }
  dispose() { this.dead = true; this.g.removeFromParent(); if (this.mix) { this.mix.stopAllAction(); this.m.traverse(o => o.isSkinnedMesh && o.skeleton.dispose()); } }
}
