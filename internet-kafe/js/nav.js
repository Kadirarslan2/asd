// 25 cm hücreli ızgarada yol bulma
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
