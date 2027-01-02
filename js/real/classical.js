import * as THREE from 'three';
import { Mughal } from './mughal.js';
import { R } from './dressed.js';

// The parts of a classical building in dressed stone: arched and square-headed bays with their
// windows, columns, entablatures, balustrades and ribbed domes. Frames as in js/real/mughal.js.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export class Classical extends Mughal {
  // A plain dome with a little bulge, in place of the onion the kiosks would have.
  onion(rad, h, y, { x = 0, z = 0, seg = 48 } = {}) {
    const C = new THREE.CatmullRomCurve3([[0.84, 0], [0.98, 0.012], [1.02, 0.12], [1.01, 0.28], [0.92, 0.47], [0.76, 0.64], [0.52, 0.79], [0.26, 0.88], [0.12, 0.91]].map(([a, b]) => V(a * rad, y + b * h, 0))).getPoints(20).map((q) => [q.x, q.y]);
    this.turned(C, { x, z, seg }); this.turned([[0.14 * rad, y + h * 0.9], [0.2 * rad, y + h * 0.93], [0.07 * rad, y + h * 0.97], [0.13 * rad, y + h * 1.03], [0.04 * rad, y + h * 1.12], [0, y + h * 1.28]], { x, z, seg: 12 }); return this;
  }
  // A window's glass and bars at depth z, in the opening pts (x, y); glass and bars are builders in the same frame.
  glazing(glass, pts, z, bars) { glass.m.copy(this.m); glass.face(pts, z); for (const [x0, x1, y0, y1] of bars) this.slab(x0, x1, y0, y1, z, 0.1); }
  // A bay x0..x1 by y0..y1 with a round-arched window of half-width a, springing at ys.
  archBay(glass, x0, x1, y0, y1, { a, sill = 0.9, ys, d = 0.8, door = false, keystone = true }) {
    const m = this.m.clone(), cx = (x0 + x1) / 2; this.cell(x0, x1, y0, y1, { a, sill, ys, yt: ys + a, d, round: true, open: true });
    this.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(cx, y0, 0));
    const P = Array.from({ length: 25 }, (_, i) => { const t = Math.PI * i / 24; return [Math.cos(t) * a, ys + Math.sin(t) * a]; });
    this.glazing(glass, [[-a, sill], [a, sill], ...P], -d + 0.02, door ? [] : [[-0.07, 0.07, sill, ys + a], [-a, a, ys - 0.09, ys + 0.09], [-a, a, (sill + ys) / 2 - 0.05, (sill + ys) / 2 + 0.05], [-a * 0.55, -a * 0.55 + 0.08, sill, ys + a * 0.8], [a * 0.55 - 0.08, a * 0.55, sill, ys + a * 0.8]]);
    const Q = P.slice().reverse(); this.archivolt(Q, sill, 0.34, 0, 0.14); this.archivolt(Q.map(([x, y]) => [x * (1 + 0.36 / a), ys + (y - ys) * (1 + 0.36 / a)]), ys, 0.14, 0, 0.22);
    if (keystone) this.block(0.5, 1.0, 0.36, 0, ys + a - 0.1, 0.12, { taper: -0.08 });
    for (const s of [-1, 1]) this.block(0.62, 0.3, 0.3, s * (a + 0.18), ys - 0.3, 0.1);
    if (sill) this.slab(-a - 0.5, a + 0.5, sill - 0.28, sill, 0, 0.3);
    this.m = m; return this;
  }
  // The same with a square head, w by h, under a cornice or a pediment.
  squareBay(glass, x0, x1, y0, y1, { w, h, sill = 0.9, d = 0.6, pediment = false }) {
    const m = this.m.clone(), cx = (x0 + x1) / 2, H = y1 - y0, X = (x1 - x0) / 2, a = w / 2, t = sill + h; this.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(cx, y0, 0));
    this.rect(-X, -a, 0, H, 0).rect(a, X, 0, H, 0).rect(-a, a, 0, sill, 0).rect(-a, a, t, H, 0);
    this.quad(V(-a, sill, 0), V(-a, sill, -d), V(-a, t, -d), V(-a, t, 0)); this.quad(V(a, sill, -d), V(a, sill, 0), V(a, t, 0), V(a, t, -d)); this.quad(V(-a, sill, 0), V(a, sill, 0), V(a, sill, -d), V(-a, sill, -d)); this.quad(V(-a, t, -d), V(a, t, -d), V(a, t, 0), V(-a, t, 0));
    this.glazing(glass, [[-a, sill], [a, sill], [a, t], [-a, t]], -d + 0.02, [[-0.06, 0.06, sill, t], [-a, a, sill + h * 0.62, sill + h * 0.62 + 0.1]]);
    for (const s of [-1, 1]) this.slab(Math.min(s * a, s * (a + 0.3)), Math.max(s * a, s * (a + 0.3)), sill, t + 0.3, 0, 0.14); this.slab(-a, a, t, t + 0.3, 0, 0.14); this.slab(-a - 0.45, a + 0.45, sill - 0.25, sill, 0, 0.28);
    this.slab(-a - 0.55, a + 0.55, t + 0.42, t + 0.62, 0, 0.42);
    if (pediment) { const b = a + 0.62, y = t + 0.62, p = 0.75; this.face([[-b, y], [b, y], [0, y + p]], 0.2); for (const s of [-1, 1]) { const A = V(s * b, y, 0.45), B = V(0, y + p, 0.45), C = V(0, y + p, 0), E = V(s * b, y, 0), A2 = V(s * b * 0.86, y, 0.45), B2 = V(0, y + p * 0.76, 0.45); s > 0 ? (this.quad(A, B, C, E), this.quad(A2, A, B, B2)) : (this.quad(B, A, E, C), this.quad(A, A2, B2, B)); } }
    this.m = m; return this;
  }
  // An entablature run round a plan: architrave in two faces, a carved frieze, and a deep cornice; h high.
  entablature(plan, y, h, { cap = true, deep = 1 } = {}) {
    const k = h / 2.6 * deep; return this.loft(plan, [{ y, o: 0.1 }, { y: y + h * 0.12, o: 0.1 }, { y: y + h * 0.12, o: 0.18 }, { y: y + h * 0.26, o: 0.18 }, { y: y + h * 0.28, o: 0.32 }, { y: y + h * 0.33, o: 0.32 }, { y: y + h * 0.34, o: 0.1, r: { l: R.petals, d: 0.03 } }, { y: y + h * 0.58, o: 0.1 }, { y: y + h * 0.6, o: 0.3 * k }, { y: y + h * 0.72, o: 0.36 * k }, { y: y + h * 0.74, o: 1.0 * k }, { y: y + h * 0.86, o: 1.05 * k }, { y: y + h, o: 1.3 * k }, { y: y + h, o: 0.2 }], { cap });
  }
}
// A column 1 high (radius r at its foot) on a square plinth, with a leafy capital.
export function columnGeometry(r = 0.055, low = false) {
  const b = new Classical(), seg = low ? 10 : 24; b.block(r * 2.7, 0.022, r * 2.7);
  b.lathe([[r * 1.3, 0.022], [r * 1.34, 0.033], [r * 1.22, 0.044], [r * 1.08, 0.048], [r * 1.18, 0.058], [r, 0.068]], { seg });
  b.lathe([[r, 0.068], [r * 0.99, 0.35], [r * 0.93, 0.65], [r * 0.85, 0.88], [r * 0.96, 0.885], [r * 0.96, 0.893]], { seg });
  b.lathe([[r * 0.88, 0.893], [r * 1.0, 0.925, R.petals, 4], [r * 1.12, 0.948], [r * 0.98, 0.945], [r * 1.12, 0.965, R.petals, 4], [r * 1.36, 0.978]], { seg });
  for (let k = 0; k < 4; k++) { const a = (k + 0.5) * Math.PI / 2; b.at(Math.sin(a) * r * 1.3, 0, Math.cos(a) * r * 1.3, a).block(r * 0.5, 0.034, r * 0.5, 0, 0.946, 0); }
  b.at().block(r * 2.7, 0.022, r * 2.7, 0, 0.978, 0); b.under(r * 2.7, r * 2.7, 0, 0.978, 0); return b.geometry();
}
export function balusterGeometry(low = false) { const b = new Classical(); if (low) b.block(0.16, 0.8, 0.16); else { b.block(0.2, 0.07, 0.2); b.lathe([[0.075, 0.07], [0.1, 0.14], [0.115, 0.24], [0.09, 0.4], [0.055, 0.56], [0.05, 0.62], [0.085, 0.66], [0.06, 0.7]], { seg: 14 }); b.block(0.2, 0.1, 0.2, 0, 0.7, 0); } return b.geometry(); }
