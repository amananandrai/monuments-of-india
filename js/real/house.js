import * as THREE from 'three';
import { Masonry } from './masonry.js';
import { Mughal } from './mughal.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// Mughal's arches and panels, painted as they are laid.
export class House extends Mughal {
  constructor() { super(); this.t = []; this.ink = new THREE.Color('#ffffff'); }
  c(v) { this.ink = new THREE.Color(v); return this; }
  vert(...a) { this.t.push(this.ink.r, this.ink.g, this.ink.b); return super.vert(...a); }
  geometry() { const g = super.geometry(); g.setAttribute('tint', new THREE.Float32BufferAttribute(this.t, 3)); return g; }
  // A flat ribbon along points [x, y], w wide, d proud.
  stroke(pts, w, z) { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = -(b[1] - a[1]) / l * w / 2, v = (b[0] - a[0]) / l * w / 2, e = (b[0] - a[0]) / l * w * 0.2, f = (b[1] - a[1]) / l * w * 0.2; this.quad(V(a[0] - u - e, a[1] - v - f, z), V(b[0] - u + e, b[1] - v + f, z), V(b[0] + u + e, b[1] + v + f, z), V(a[0] + u - e, a[1] + v - f, z), null, 0, 1); } return this; }
  // The sign Om, h high, standing on (x, y).
  om(x, y, h, z, ink = '#481413') { const arc = (cx, cy, r, a, b, n = 9, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + (cx + Math.cos(t) * r) * h, y + (cy + Math.sin(t) * r * k) * h]; }), w = h * 0.09; this.c(ink).stroke(arc(-0.18, 0.62, 0.15, 2.6, -1.4), w, z).stroke(arc(-0.16, 0.25, 0.22, 1.5, -2.7, 11), w, z).stroke([...arc(0.12, 0.44, 0.12, 3.6, 5.2, 5), ...arc(0.32, 0.4, 0.15, 2.4, -2.3, 9, 1.1)], w, z).stroke(arc(0.2, 0.86, 0.17, 3.4, 6.0, 7), w * 0.8, z).stroke([[x + 0.17 * h, y + 0.9 * h], [x + 0.24 * h, y + 0.9 * h]], w, z); return this; }
}

/* ---------- things any wall may need: b is a builder whose frame stands on a face ---------- */
// Move a builder's frame by (x, y, z) for the length of f.
export function shifted(b, x, y, z, f) { const m = b.m.clone(); b.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)); f(); b.m = m; }
// The underside of an arch whose points are P, from depth z back to z1; foot: how low its jambs go.
export function soffit(b, P, z, z1, foot = P[0][1]) { const Q = [[P[0][0], foot], ...P, [P[P.length - 1][0], foot]]; for (let i = 0; i + 1 < Q.length; i++) b.quad(V(Q[i + 1][0], Q[i + 1][1], z), V(Q[i][0], Q[i][1], z), V(Q[i][0], Q[i][1], z1), V(Q[i + 1][0], Q[i + 1][1], z1), null, 0, Math.max(1, Math.round((z - z1) / 3))); return b; }
export const round = (a, ys, n = 32) => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (1 - i / n); return [Math.cos(t) * a, ys + Math.sin(t) * a]; });
// A pierced screen: bars w wide every `step`, square or slanting, wherever inside(x, y).
export function lattice(b, inside, x0, x1, y0, y1, step, w, z, slant = false) {
  const n = Math.round((x1 - x0) / step), m = Math.round((y1 - y0) / step), dx = (x1 - x0) / n, dy = (y1 - y0) / m, q = (x, y, u, v) => { const l = Math.hypot(u, v), p = -v / l * w / 2, r = u / l * w / 2; b.quad(V(x - p, y - r, z), V(x + u - p, y + v - r, z), V(x + u + p, y + v + r, z), V(x + p, y + r, z), null, 0, 1); };
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const x = x0 + i * dx, y = y0 + j * dy; if (slant) { if (i < n && j < m && inside(x + dx / 2, y + dy / 2)) { q(x, y, dx, dy); q(x + dx, y, -dx, dy); } } else { if (i < n && inside(x + dx / 2, y)) q(x, y, dx, 0); if (j < m && inside(x, y + dy / 2)) q(x, y, 0, dy); } }
  return b;
}
// A point under an arch of points P (left to right).
export const under = (P) => (x, y) => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]]; if (x >= Math.min(a[0], b[0]) && x <= Math.max(a[0], b[0]) && Math.abs(b[0] - a[0]) > 1e-6) return y > P[0][1] - 0.01 && y < a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return false; };
// Roman capitals cut in stone, each a few strokes on a box one high; the line is centred on x.
const O = Array.from({ length: 15 }, (_, i) => { const t = Math.PI / 2 + i / 14 * Math.PI * 2; return [0.36 + Math.cos(t) * 0.36, 0.5 + Math.sin(t) * 0.5]; }), hook = (y, r) => Array.from({ length: 7 }, (_, i) => { const t = Math.PI / 2 - i / 6 * Math.PI; return [0.24 + Math.cos(t) * r * 0.9, y + Math.sin(t) * r]; });
const F = { A: [0.72, [[0, 0], [0.36, 1], [0.72, 0]], [[0.14, 0.36], [0.58, 0.36]]], B: [0.52, [[0, 0], [0, 1], [0.24, 1]], hook(0.76, 0.24), [[0.24, 0.52], [0, 0.52]], hook(0.26, 0.26), [[0.24, 0], [0, 0]]], C: [0.66, O.slice(2, 13).map(([x, y]) => [x, y])], D: [0.68, [[0, 0], [0, 1], [0.26, 1], [0.54, 0.84], [0.66, 0.5], [0.54, 0.16], [0.26, 0], [0, 0]]], E: [0.5, [[0.5, 1], [0, 1], [0, 0], [0.5, 0]], [[0, 0.52], [0.4, 0.52]]], F: [0.48, [[0.48, 1], [0, 1], [0, 0]], [[0, 0.52], [0.38, 0.52]]], G: [0.7, [...O.slice(2, 12), [0.66, 0.2], [0.66, 0.46], [0.42, 0.46]]], H: [0.68, [[0, 0], [0, 1]], [[0.68, 0], [0.68, 1]], [[0, 0.52], [0.68, 0.52]]], I: [0.02, [[0, 0], [0, 1]]], J: [0.3, [[0.26, 1], [0.26, 0.14], [0.12, 0], [0, 0.04]]], K: [0.6, [[0, 0], [0, 1]], [[0.56, 1], [0, 0.42]], [[0.2, 0.6], [0.6, 0]]], L: [0.48, [[0, 1], [0, 0], [0.48, 0]]], M: [0.84, [[0, 0], [0.08, 1], [0.42, 0.1], [0.76, 1], [0.84, 0]]], N: [0.7, [[0, 0], [0, 1], [0.7, 0], [0.7, 1]]], O: [0.72, O], P: [0.5, [[0, 0], [0, 1], [0.24, 1]], hook(0.74, 0.26), [[0.24, 0.48], [0, 0.48]]], Q: [0.76, O, [[0.44, 0.24], [0.76, -0.08]]], R: [0.58, [[0, 0], [0, 1], [0.24, 1]], hook(0.74, 0.26), [[0.24, 0.48], [0, 0.48]], [[0.26, 0.48], [0.58, 0]]], S: [0.5, [[0.48, 0.88], [0.26, 1], [0.05, 0.88], [0.05, 0.66], [0.25, 0.53], [0.46, 0.38], [0.47, 0.14], [0.24, 0], [0, 0.12]]], T: [0.6, [[0, 1], [0.6, 1]], [[0.3, 1], [0.3, 0]]], U: [0.66, [[0, 1], [0, 0.26], [0.14, 0.03], [0.33, 0], [0.52, 0.03], [0.66, 0.26], [0.66, 1]]], V: [0.7, [[0, 1], [0.35, 0], [0.7, 1]]], X: [0.66, [[0, 1], [0.66, 0]], [[0, 0], [0.66, 1]]], Y: [0.64, [[0, 1], [0.32, 0.48], [0.64, 1]], [[0.32, 0.48], [0.32, 0]]] };
export function letters(b, text, x, y, h, z, { w = 0.13, gap = 0.26, fit = 0 } = {}) {
  const L = [...text], len = L.reduce((s, c) => s + (F[c] ? F[c][0] : 0.34) + gap, -gap) * h, k = fit ? fit / len : 1; let u = x - len * k / 2;
  for (const c of L) { const g = F[c]; if (g) for (const p of g.slice(1)) b.stroke(p.map(([a, q]) => [u + a * h * k, y + q * h]), h * w, z); u += ((g ? g[0] : 0.34) + gap) * h * k; }
  return b;
}
export const dressSmooth = (g, v = 0.86) => { g.setAttribute('cav', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count).fill(v), 1)); return g; };
export { Masonry };
