import * as THREE from 'three';
import { Masonry } from './masonry.js';
import { R, I } from './dressed.js';
import { detail } from '../detail.js';

// The parts of Mughal building. A builder is a Masonry whose frame (at()) stands on a face: x along
// it, y up, z out of it.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// The four-centred arch, half-width a, from its springing ys to its crown yt, left to right.
export function arch(a, ys, yt, n = 20) {
  const out = [];
  for (let i = -n; i <= n; i++) { const t = Math.sin((i / n) * Math.PI / 2), u = Math.abs(t); out.push([t * a, ys + (yt - ys) * (1 - 0.46 * u) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (u - 0.42) / 0.58), 2.2)))]); }
  return out;
}
// The same with its edge cut into cusps.
export function cusped(a, ys, yt, cusps = 9, n = 10) {
  if (detail.low) n = Math.min(n, 3);
  const P = arch(a, ys, yt, 60), at = (t) => { const x = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)); return [P[i][0] + (P[i + 1][0] - P[i][0]) * (x - i), P[i][1] + (P[i + 1][1] - P[i][1]) * (x - i)]; }, out = [];
  for (let c = 0; c < cusps; c++) for (let k = 0; k < n; k++) { const t = (c + k / n) / cusps, [x, y] = at(t), b = Math.sin(k / n * Math.PI) * a * 0.085, dx = -x, dy = ys - y * 1 + (yt - ys) * 0, l = Math.hypot(dx, dy) || 1; out.push([x - dx / l * b * 0.2 + dx / l * (a * 0.085 - b), y + dy / l * (a * 0.085 - b)]); }
  out.push(at(1)); return out;
}
export class Mughal extends Masonry {
  constructor() { super(0.002); }
  // A flat polygon at depth z facing out: rl and uv (x, y) → [u, v] for what is drawn on it.
  face(pts, z = 0, rl = null, uv = null, holes = []) {
    const c = pts.map(([x, y]) => new THREE.Vector2(x, y)), H = holes.map((h) => h.map(([x, y]) => new THREE.Vector2(x, y))), n = V(0, 0, 1);
    if (THREE.ShapeUtils.isClockWise(c)) c.reverse(); H.forEach((h) => { if (!THREE.ShapeUtils.isClockWise(h)) h.reverse(); });
    const all = [...c, ...H.flat()], id = all.map((q) => this.vert(V(q.x, q.y, z), n, uv ? uv(q.x, q.y) : null, rl));
    for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(c, H)) this.i.push(id[a], id[b], id[d]);
    return this;
  }
  rect(x0, x1, y0, y1, z = 0, l = 0, { d = 0.05, tile = y1 - y0, vert = false } = {}) {
    if (!l) return this.quad(V(x0, y0, z), V(x1, y0, z), V(x1, y1, z), V(x0, y1, z)), this;
    const w = x1 - x0, h = y1 - y0, rl = { l, h: vert ? w : tile, d }, t = vert ? Math.max(0.5, Math.round(h / w)) / 2 : Math.max(0.5, Math.round(w / tile)) / 2;
    return this.face([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z, rl, vert ? (x, y) => [(y - y0) / h * t, (x1 - x) / w] : (x, y) => [(x - x0) / w * t, (y - y0) / tile]);
  }
  // A slab standing d proud of z, carved or inlaid on its front.
  slab(x0, x1, y0, y1, z, d, l = 0, o = {}) {
    this.rect(x0, x1, y0, y1, z + d, l, o);
    this.quad(V(x0, y1, z + d), V(x1, y1, z + d), V(x1, y1, z), V(x0, y1, z)); this.quad(V(x0, y0, z), V(x1, y0, z), V(x1, y0, z + d), V(x0, y0, z + d));
    this.quad(V(x1, y0, z + d), V(x1, y0, z), V(x1, y1, z), V(x1, y1, z + d)); this.quad(V(x0, y0, z), V(x0, y0, z + d), V(x0, y1, z + d), V(x0, y1, z));
    return this;
  }
  // A wall x0..x1 by y0..y1 with an arched opening (points P, its foot on y0).
  pierced(x0, x1, y0, y1, P, z = 0, spand = 0) {
    const a = P[P.length - 1][0], ys = P[0][1], cx = 0, top = Math.max(...P.map((q) => q[1]));
    this.rect(x0, -a + cx, y0, y1, z).rect(a, x1, y0, y1, z);
    const cap = Math.min(y1, spand ? top + a * 0.12 : y1);
    if (cap < y1) this.rect(-a, a, cap, y1, z);
    // The two halves over the arch, each with its arabesque mirrored about the crown.
    const h = cap - ys, m = P.reduce((b, q, i) => (q[1] > P[b][1] ? i : b), 0);
    const right = P.slice(m).map((q) => [...q]), left = P.slice(0, m + 1).map((q) => [...q]);
    const s = Math.max(a, h), uv = (x, y) => [Math.min(1, Math.abs(x) / s), 1 - (cap - y) / s];
    const rl = spand ? { l: spand, h: s, d: 0 } : null;
    this.face([[a, cap], [0, cap], ...right], z, rl, spand ? uv : null); this.face([[0, cap], [-a, cap], ...left], z, rl, spand ? uv : null);
    return this;
  }
  // A raised or inlaid band following an arch, w wide, d proud.
  archivolt(P, foot, w, z, d, l = 0) {
    const Q = [[P[0][0], foot], ...P, [P[P.length - 1][0], foot]], n = Q.length, off = Q.map((q, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], k = Math.hypot(dx, dy) || 1; return [q[0] - dy / k * w, q[1] + dx / k * w]; });
    let s = 0; const N = V(0, 0, 1), rl = l ? { l, h: w, d: 0.02 } : null;
    for (let i = 0; i + 1 < n; i++) {
      const e = Math.hypot(Q[i + 1][0] - Q[i][0], Q[i + 1][1] - Q[i][1]), u0 = s / (2 * w), u1 = (s + e) / (2 * w); s += e;
      const id = [[Q[i], u0, 0], [Q[i + 1], u1, 0], [off[i + 1], u1, 1], [off[i], u0, 1]].map(([q, u, v]) => this.vert(V(q[0], q[1], z + d), N, [u, v], rl));
      this.i.push(id[0], id[1], id[2], id[0], id[2], id[3]);
      this.quad(V(off[i + 1][0], off[i + 1][1], z), V(off[i][0], off[i][1], z), V(off[i][0], off[i][1], z + d), V(off[i + 1][0], off[i + 1][1], z + d)); this.quad(V(Q[i][0], Q[i][1], z), V(Q[i + 1][0], Q[i + 1][1], z), V(Q[i + 1][0], Q[i + 1][1], z + d), V(Q[i][0], Q[i][1], z + d));
    }
    return this;
  }
  // The hollow behind an arch: half an octagon in plan, `deep` deep, its walls rising to a half-dome
  // that meets the arch all round; `net` lays the ribbed net over the vault.
  recess(P, foot, deep, z = 0, { net = true, facets = 5, reveal = 0.5 } = {}) {
    const a = P[P.length - 1][0], ys = P[0][1], half = P.slice(Math.floor(P.length / 2)), top = P[Math.floor(P.length / 2)][1];
    const Q = [[P[0][0], foot], ...P, [a, foot]];
    for (let i = 0; i + 1 < Q.length; i++) this.quad(V(Q[i + 1][0], Q[i + 1][1], z), V(Q[i][0], Q[i][1], z), V(Q[i][0], Q[i][1], z - reveal), V(Q[i + 1][0], Q[i + 1][1], z - reveal));
    const rows = [[1, foot], [1, ys]]; for (const [x, y] of half.slice(0, -1).reverse()) rows.push([x / a, y]); // course by course with the arch, so that no gap opens between them
    const D = deep - reveal, plan = (th) => { const c = Math.PI / facets, m = (Math.floor(th / c) + 0.5) * c, r = Math.cos(c / 2) / Math.cos(th - m); return [-Math.cos(th) * r, Math.sin(th) * r]; }, S = facets * (detail.low ? 3 : 6);
    const pt = (k, j, soft) => { const th = Math.min(Math.PI - 1e-5, k / S * Math.PI), [cx, cz] = plan(th), rx = -Math.cos(th), rz = Math.sin(th), q = soft; return V(a * rows[j][0] * (cx * (1 - q) + rx * q) / 1, rows[j][1], z - reveal - D * rows[j][0] * (cz * (1 - q) + rz * q)); };
    const soft = (j) => (j < 2 ? 0 : Math.min(1, (j - 1) / 5));
    for (let j = 0; j + 1 < rows.length; j++) for (let k = 0; k < S; k++) {
      const A = pt(k, j, soft(j)), B = pt(k + 1, j, soft(j)), C = pt(k + 1, j + 1, soft(j + 1)), E = pt(k, j + 1, soft(j + 1));
      const n = j < 1 ? null : true, vault = j >= 1;
      const nor = (kk, jj) => { const u = pt(Math.min(S, kk + 1), jj, soft(jj)).sub(pt(Math.max(0, kk - 1), jj, soft(jj))), w = pt(kk, Math.min(rows.length - 1, jj + 1), soft(Math.min(rows.length - 1, jj + 1))).sub(pt(kk, Math.max(1, jj - 1), soft(Math.max(1, jj - 1)))); const c = u.cross(w); return c.lengthSq() < 1e-9 ? V(0, -1, 0) : c.normalize(); };
      if (!vault) { const c = B.clone().sub(A).cross(E.clone().sub(A)).normalize(), id = [A, B, C, E].map((q) => this.vert(q, c)); this.i.push(id[0], id[1], id[2], id[0], id[2], id[3]); continue; }
      const h = (top - ys), rl = net ? { l: R.net, h: h / 2, d: h / 2 * 0.05 } : null, uv = (kk, jj) => [kk / S * 4, (rows[jj][1] - ys) / h * 2];
      const id = [[A, k, j], [B, k + 1, j], [C, k + 1, j + 1], [E, k, j + 1]].map(([q, kk, jj]) => this.vert(q, nor(kk, jj), net ? uv(kk, jj) : null, rl)); this.i.push(id[0], id[1], id[2], id[0], id[2], id[3]);
    }
    return this;
  }
  // Turned stone whose band j carries relief or inlay: profile [[r, y, layer?, tiles?], ...], smooth.
  lathe(prof, { x = 0, z = 0, seg = 64, sides = 0 } = {}) {
    const S = sides || (detail.low ? Math.max(8, seg >> 1) : seg);
    for (let i = 0; i + 1 < prof.length; i++) {
      const [r0, y0, l, t] = prof[i], [r1, y1] = prof[i + 1], h = Math.hypot(r1 - r0, y1 - y0); if (h < 1e-6) continue;
      const rl = l ? { l, h, d: h * 0.08 } : null, T = t || Math.max(1, Math.round(Math.PI * (r0 + r1) / h) / 2);
      for (let k = 0; k < S; k++) {
        const P = (kk, r, y) => { const a = (kk + (sides ? 0.5 : 0)) / S * Math.PI * 2; return V(x + Math.sin(a) * r, y, z + Math.cos(a) * r); }, N = (kk) => { const a = (kk + (sides ? 0.5 : 0)) / S * Math.PI * 2; return V(Math.sin(a) * (y1 - y0), -(r1 - r0), Math.cos(a) * (y1 - y0)).normalize(); };
        const nk = sides ? [k + 0.5, k + 0.5] : [k, k + 1], id = [[k, r0, y0, 0, 0], [k + 1, r0, y0, 1, 0], [k + 1, r1, y1, 1, 1], [k, r1, y1, 0, 1]].map(([kk, r, y, e, v]) => this.vert(P(kk, r, y), N(nk[e]), [(k + e) / S * T, v], rl));
        this.i.push(id[0], id[1], id[2], id[0], id[2], id[3]);
      }
    }
    return this;
  }
  // The onion dome: bulging from its neck to `R` wide and drawing up to a point; h high from y.
  onion(rad, h, y, { x = 0, z = 0, seg = 96, lotus = true } = {}) {
    const C = [[0.9, 0], [0.955, 0.08], [0.995, 0.19], [1.0, 0.29], [0.975, 0.41], [0.905, 0.54], [0.785, 0.665], [0.62, 0.775], [0.435, 0.865], [0.26, 0.93], [0.12, 0.975], [0.05, 1]];
    const curve = new THREE.CatmullRomCurve3(C.map(([r, v]) => V(r * rad, y + v * h, 0)), false, 'centripetal'), pts = curve.getPoints(detail.low ? 24 : seg < 40 ? 32 : 64).map((q) => [q.x, q.y]);
    this.turned(pts, { x, z, seg });
    if (lotus) { // the petals that fold down over its crown
      const i0 = pts.findIndex(([r]) => r < rad * 0.4 && r > 0), top = pts.slice(i0); const n = 16, S = n * (detail.low || seg < 40 ? 4 : 8);
      const P = (i, k) => { const [r, yy] = top[i], a = k / S * Math.PI * 2, f = i / (top.length - 1), pet = Math.abs(Math.sin(a * n / 2)), edge = f < 0.4 ? Math.max(0, 1 - (1 - pet) * (1 - f / 0.4) * 2.6) : 1, o = rad * (0.006 + 0.018 * pet * (1 - f)) * edge; return V(x + Math.sin(a) * (r + o), yy + o * 0.4, z + Math.cos(a) * (r + o)); };
      const id = []; for (let i = 0; i < top.length; i++) for (let k = 0; k <= S; k++) { const u = P(i, k + 0.5).sub(P(i, k - 0.5)), w = P(Math.min(top.length - 1, i + 1), k).sub(P(Math.max(0, i - 1), k)); id.push(this.vert(P(i, k), u.cross(w).normalize())); }
      for (let i = 0; i + 1 < top.length; i++) for (let k = 0; k < S; k++) { const a = i * (S + 1) + k, b = a + S + 1; this.i.push(id[a], id[a + 1], id[b + 1], id[a], id[b + 1], id[b]); }
    }
    return this;
  }
  // A kiosk: `n` columns under cusped arches, a sloping eave, a drum and (in `dome`, another builder
  // or this one) its onion dome. r is the radius to the columns, H the height to the eave.
  chhatri(r, H, y, { n = 8, x = 0, z = 0, dome = this, solid = 0, spand = 0, seg = 40 } = {}) {
    const m0 = this.m.clone(), base = this.m.clone(), ap = r * Math.cos(Math.PI / n), w = 2 * r * Math.sin(Math.PI / n), cw = w * 0.1, ys = H * 0.5;
    this.lathe([[r * 1.1, y - 0.02], [r * 1.1, y + H * 0.05], [r * 1.03, y + H * 0.05]], { x, z, sides: n });
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2, F = new THREE.Matrix4().makeRotationY(a).setPosition(x + Math.sin(a) * ap, y, z + Math.cos(a) * ap); this.m = base.clone().multiply(F);
      const P = cusped(w / 2 - cw, ys, H * 0.86, 7, 6);
      this.pierced(-w / 2, w / 2, ys, H, P, 0, spand); this.pierced(-w / 2, w / 2, ys, H, P, 0.0);
      for (let i = 0; i + 1 < P.length; i++) this.quad(V(P[i + 1][0], P[i + 1][1], 0), V(P[i][0], P[i][1], 0), V(P[i][0], P[i][1], -cw * 1.3), V(P[i + 1][0], P[i + 1][1], -cw * 1.3));
      // the back of the screen
      const Pb = P.map(([u, v]) => [u, v]); this.m = base.clone().multiply(F).multiply(new THREE.Matrix4().makeRotationY(Math.PI).setPosition(0, 0, -cw * 1.3)); this.pierced(-w / 2, w / 2, ys, H, Pb, 0);
      // the column at this side's corner
      this.m = base.clone(); const b = a + Math.PI / n, X = x + Math.sin(b) * r * 0.985, Z = z + Math.cos(b) * r * 0.985, c = cw * 1.25;
      this.lathe([[c * 1.5, y], [c * 1.5, y + H * 0.05], [c * 1.15, y + H * 0.08], [c, y + H * 0.14], [c * 0.82, y + ys * 0.86], [c * 1.15, y + ys * 0.92], [c * 1.5, y + ys], [c * 1.5, y + ys + 0.02]], { x: X, z: Z, sides: 8 });
    }
    this.m = m0;
    const e = r * 1.36; this.lathe([[r * 1.0, y + H], [e, y + H * 0.95], [e, y + H * 0.975], [r * 1.04, y + H * 1.07], [r * 1.04, y + H * 1.17, R.petals], [r * 1.07, y + H * 1.27], [r * 0.9, y + H * 1.28], [r * 0.5, y + H * 1.29]], { x, z, sides: n });
    const dm = dome.m; dome.m = this.m; dome.lathe([[r * 0.86, y + H * 1.27], [r * 0.86, y + H * 1.36]], { x, z, seg }); dome.onion(r * 0.98, r * 1.52, y + H * 1.36, { x, z, seg }); dome.m = dm;
    return y + H * 1.36 + r * 1.52;
  }
  // A row of kanguras (leaf-shaped merlons) along the top of a wall, x0 to x1, standing on y.
  kanguras(x0, x1, y, w, h, t, z = 0) {
    const n = Math.max(1, Math.round((x1 - x0) / (w * 1.12))), s = (x1 - x0) / n, sh = detail.low ? [[-0.5, 0], [-0.5, 0.36], [-0.24, 0.74], [0, 1], [0.24, 0.74], [0.5, 0.36], [0.5, 0]] : [[-0.5, 0], [-0.5, 0.32], [-0.44, 0.52], [-0.24, 0.74], [-0.09, 0.88], [0, 1], [0.09, 0.88], [0.24, 0.74], [0.44, 0.52], [0.5, 0.32], [0.5, 0]];
    for (let k = 0; k < n; k++) { const c = x0 + (k + 0.5) * s, P = sh.map(([a, b]) => [c + a * w, y + b * h]); this.face(P, z + t / 2); const m = this.m.clone(); this.m = m.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI)); this.face(P.map(([a, b]) => [-a, b]), -z + t / 2); this.m = m; for (let i = 0; i + 1 < P.length; i++) this.quad(V(P[i][0], P[i][1], z + t / 2), V(P[i + 1][0], P[i + 1][1], z + t / 2), V(P[i + 1][0], P[i + 1][1], z - t / 2), V(P[i][0], P[i][1], z - t / 2)); }
    return this;
  }
  // One panel of a wall, x0..x1 by y0..y1: an arch of half-width a sunk d into it, its sill `sill` up,
  // springing at ys and crowned at yt (all from y0). `cusps` cuts its edge; `back` is what fills it (a layer).
  cell(x0, x1, y0, y1, { a, sill = 0, ys, yt, d = 0.4, cusps = 0, back = 0, spand = 0, open = false, trim = null, tw = 0.16, round = false }) {
    const m = this.m.clone(), cx = (x0 + x1) / 2, h = (x1 - x0) / 2, H = y1 - y0, F = m.clone().multiply(new THREE.Matrix4().makeTranslation(cx, y0 + sill, 0));
    if (sill) this.rect(x0, x1, y0, y0 + sill, 0);
    this.m = F; const P = round ? Array.from({ length: 25 }, (_, i) => { const t = Math.PI * (1 - i / 24); return [Math.cos(t) * a, ys - sill + Math.sin(t) * a]; }) : cusps ? cusped(a, ys - sill, yt - sill, cusps, 5) : arch(a, ys - sill, yt - sill, 9), Q = [[P[0][0], 0], ...P, [P[P.length - 1][0], 0]];
    this.pierced(-h, h, 0, H - sill, P, 0, spand);
    for (let i = 0; i + 1 < Q.length; i++) this.quad(V(Q[i + 1][0], Q[i + 1][1], 0), V(Q[i][0], Q[i][1], 0), V(Q[i][0], Q[i][1], -d), V(Q[i + 1][0], Q[i + 1][1], -d));
    this.quad(V(-a, 0, 0), V(a, 0, 0), V(a, 0, -d), V(-a, 0, -d));
    if (!open) { const s = 1.4; this.face([[-a, 0], [a, 0], ...P.slice().reverse()], -d, back ? { l: back, h: s, d: 0 } : null, back ? (x, y) => [x / (2 * s) + 0.5, y / s] : null); }
    if (trim) { const k = trim.m.clone(); trim.m = F.clone(); trim.archivolt(P, 0, tw, 0, 0.05); trim.m = k; }
    this.m = m; return this;
  }
  // Four thin raised strips: a frame round x0..x1 by y0..y1.
  frame(x0, x1, y0, y1, w, d, z = 0) {
    this.slab(x0, x1, y1 - w, y1, z, d); this.slab(x0, x1, y0, y0 + w, z, d); this.slab(x0, x0 + w, y0 + w, y1 - w, z, d); this.slab(x1 - w, x1, y0 + w, y1 - w, z, d); return this;
  }
}
