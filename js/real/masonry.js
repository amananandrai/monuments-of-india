import * as THREE from 'three';
import { pixels } from './load.js';

// Masonry gathered into one mesh for each named part: walls and mouldings run round a plan, carved
// bands with their relief (js/real/stone.js), slabs, turned stone. Faces are flat, their corners a
// little out of true, as old stone is.
const fr = (v) => v - Math.floor(v);
const hash = (x, y, z) => fr(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453);
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = (t) => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j), w = s(z - k), l = (a, b, t) => a + (b - a) * t, h = (a, b, c) => hash(i + a, j + b, k + c);
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w);
}
export { noise };
const A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3();

export class Masonry {
  constructor(worn = 0.05) { this.p = []; this.n = []; this.u = []; this.r = []; this.i = []; this.worn = worn; this.m = new THREE.Matrix4(); }
  at(x = 0, y = 0, z = 0, ry = 0) { this.m.makeRotationY(ry).setPosition(x, y, z); return this; }
  vert(p, n, uv, rl) {
    const q = A.copy(p).applyMatrix4(this.m), k = this.worn, w = B.copy(n).transformDirection(this.m);
    this.p.push(q.x + (noise(q.x * 0.7, q.y * 1.9, q.z * 0.7) - 0.5) * k * 1.6, q.y + (noise(q.x * 0.5 + 9, q.y, q.z * 0.5) - 0.5) * k, q.z + (noise(q.x * 0.7 + 31, q.y * 1.9, q.z * 0.7) - 0.5) * k * 1.6);
    this.n.push(w.x, w.y, w.z); this.u.push(uv ? uv[0] : 0, uv ? uv[1] : 0); this.r.push(rl ? rl.l : 0, rl ? rl.h : 1, rl ? rl.d : 0);
    return this.p.length / 3 - 1;
  }
  // a, b along the foot, c over b, d over a, seen from outside; cut into lengths of about 1.5 m.
  quad(a, b, c, d, rl = null, tiles = 0, cuts = 0) {
    N.copy(b).sub(a).cross(B.copy(d).sub(a)).normalize(); if (!isFinite(N.x) || N.lengthSq() < 0.5) return;
    const n = N.clone(), k = cuts || Math.max(1, Math.min(12, Math.round(a.distanceTo(b) / 1.5))), v = [];
    for (let i = 0; i <= k; i++) { const t = i / k; v.push([this.vert(a.clone().lerp(b, t), n, rl && [t * tiles, 0], rl), this.vert(d.clone().lerp(c, t), n, rl && [t * tiles, 1], rl)]); }
    for (let i = 0; i < k; i++) this.i.push(v[i][0], v[i + 1][0], v[i + 1][1], v[i][0], v[i + 1][1], v[i][1]);
  }
  // Round a plan ([[x, z], ...], going from -x to +x along the +z side) through rings
  // [{ y, o: outward, s: scale, r: { l, h, d } }]: a ring's r is the carving of the band above it.
  loft(plan, rings, { cap = true, holes = null, inward = false } = {}) {
    const ring = ({ y, o = 0, s = 1 }) => plan.map((q, i) => {
      const a = plan[(i + plan.length - 1) % plan.length], c = plan[(i + 1) % plan.length];
      const e = (u, v) => { const x = v[0] - u[0], z = v[1] - u[1], l = Math.hypot(x, z) || 1; return [-z / l, x / l]; }, n1 = e(a, q), n2 = e(q, c), k = o / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
      return new THREE.Vector3(q[0] * s + (n1[0] + n2[0]) * k, y, q[1] * s + (n1[1] + n2[1]) * k);
    });
    // (the outward side of an edge going a → b is its right hand seen from above, z down the page)
    // Each side is cut alike on every ring, so that no cracks open between the courses.
    const R = rings.map(ring), cuts = plan.map((_, i) => { let m = 0; for (const r of R) m = Math.max(m, r[i].distanceTo(r[(i + 1) % plan.length])); return Math.max(1, Math.min(12, Math.round(m / 1.5))); });
    for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < plan.length; i++) {
      const k = (i + 1) % plan.length, a = R[j][i], b = R[j][k], c = R[j + 1][k], d = R[j + 1][i], r = rings[j].r;
      let rl = null, t = 0;
      if (r) { const len = a.distanceTo(b), h = d.distanceTo(a); if (len > h * 0.45) { t = Math.max(0.5, Math.round(len / h) / 2); rl = { l: r.l, h, d: r.d ?? h * 0.12 }; } }
      inward ? this.quad(b, a, d, c, rl, t, cuts[i]) : this.quad(a, b, c, d, rl, t, cuts[i]);
    }
    if (cap) this.cap(R[R.length - 1], holes);
    return R;
  }
  cap(pts, holes = null) {
    const f = (l) => l.map((p) => new THREE.Vector2(p.x, -p.z)), H = holes ? holes.map((h) => h.map((p) => p.clone())) : [], up = new THREE.Vector3(0, 1, 0);
    const all = [...pts, ...H.flat()], tri = THREE.ShapeUtils.triangulateShape(f(pts), H.map(f)), id = all.map((p) => this.vert(p, up));
    for (const [a, b, c] of tri) { const q = all[a], r = all[b], s = all[c]; ((r.x - q.x) * (s.z - q.z) - (r.z - q.z) * (s.x - q.x)) < 0 ? this.i.push(id[a], id[b], id[c]) : this.i.push(id[a], id[c], id[b]); }
  }
  // A block w wide, h high, d deep standing on y at (x, z); r: the carving of its front (or of all four sides).
  block(w, h, d, x = 0, y = 0, z = 0, { r = null, all = false, taper = 0 } = {}) {
    const X = w / 2, Z = d / 2, V = (a, b, c) => new THREE.Vector3(x + a, y + b, z + c), t = taper;
    const f = [[V(-X, 0, Z), V(X, 0, Z), V(X - t, h, Z - t), V(-X + t, h, Z - t), w], [V(X, 0, Z), V(X, 0, -Z), V(X - t, h, -Z + t), V(X - t, h, Z - t), d], [V(X, 0, -Z), V(-X, 0, -Z), V(-X + t, h, -Z + t), V(X - t, h, -Z + t), w], [V(-X, 0, -Z), V(-X, 0, Z), V(-X + t, h, Z - t), V(-X + t, h, -Z + t), d]];
    f.forEach(([a, b, c, e, len], i) => { const on = r && (all || i === 0), H = r && r.tile ? r.tile : h; this.quad(a, b, c, e, on ? { l: r.l, h: H, d: r.d ?? H * 0.12 } : null, on ? Math.max(0.5, Math.round(len / H) / 2) : 0); });
    this.quad(V(-X + t, h, Z - t), V(X - t, h, Z - t), V(X - t, h, -Z + t), V(-X + t, h, -Z + t));
    return this;
  }
  // The underside of a slab w by d at height y, seen from below.
  under(w, d, x, y, z) { const V = (a, c) => new THREE.Vector3(x + a * w / 2, y, z + c * d / 2); this.quad(V(-1, -1), V(1, -1), V(1, 1), V(-1, 1)); return this; }
  // Turned stone: a profile [[r, y], ...] round the vertical axis, with `ribs` rounded lobes standing out by amp.
  turned(prof, { x = 0, z = 0, seg = 96, ribs = 0, amp = 0 } = {}) {
    const P = (i, k) => { const [r, y] = prof[i], a = k / seg * Math.PI * 2, q = ribs ? 1 - amp * (1 - Math.abs(Math.sin(a * ribs / 2))) * (prof[i][2] ?? 1) : 1; return new THREE.Vector3(x + Math.sin(a) * r * q, y, z + Math.cos(a) * r * q); };
    const id = [];
    for (let i = 0; i < prof.length; i++) for (let k = 0; k <= seg; k++) {
      const i0 = Math.max(0, i - 1), i1 = Math.min(prof.length - 1, i + 1), T = P(i, k + 0.5).sub(P(i, k - 0.5)), U = P(i1, k).sub(P(i0, k)), n = T.cross(U); if (n.lengthSq() < 1e-12) n.set(0, 1, 0); id.push(this.vert(P(i, k), n.normalize()));
    }
    for (let i = 0; i + 1 < prof.length; i++) for (let k = 0; k < seg; k++) { const a = i * (seg + 1) + k, b = a + seg + 1; this.i.push(id[a], id[a + 1], id[b + 1], id[a], id[b + 1], id[b]); }
    return this;
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('ruv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('rl', new THREE.Float32BufferAttribute(this.r, 3));
    g.setIndex(this.i); return g;
  }
  mesh(m) { const o = new THREE.Mesh(this.geometry(), m); o.castShadow = o.receiveShadow = true; return o; }
}

// A plan square on its axes with its sides stepped out towards the middle (the rathas of a temple):
// steps [[half-length along the side, how far out], ...] from the corner inwards.
export function rathaPlan(steps) {
  const side = [], n = steps.length;
  for (let i = 0; i < n; i++) { const [x, z] = steps[i]; if (i) side.push([-x, steps[i - 1][1]]); side.push([-x, z]); }
  for (let i = n - 1; i >= 0; i--) { const [x, z] = steps[i]; side.push([x, z]); if (i) side.push([x, steps[i - 1][1]]); }
  const c = steps[0]; side[0] = [-c[0], c[1]]; side[side.length - 1] = [c[0], c[1]];
  const out = [];
  for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) for (const [x, z] of side) { // +z, +x, -z, -x
    const q = dx === 1 ? [x, z] : dz === 1 ? [z, -x] : dx === -1 ? [-x, -z] : [-z, x];
    const l = out[out.length - 1]; if (!l || Math.hypot(l[0] - q[0], l[1] - q[1]) > 1e-4) out.push(q);
  }
  const a = out[0], b = out[out.length - 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-4) out.pop();
  return out;
}

// The great wheel, its carving raised from the baked heights (tools/bake/reliefs.js, wheel): radius
// 1, facing +z, its back on z = 0.
export async function wheelGeometry({ rings = 44, seg = 176 } = {}) {
  const H = await pixels('wheel-height.png'), p = [], n = [], u = [], r = [], idx = [];
  const at = (x, y) => { const a = Math.min(254.99, Math.max(0, (x * 0.5 + 0.5) * 255)), b = Math.min(254.99, Math.max(0, (y * 0.5 + 0.5) * 255)), i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, q = (X, Y) => H.d[(X + Y * H.w) * 4]; return ((q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g) / 255 * 0.36; };
  for (let i = 0; i <= rings; i++) for (let k = 0; k <= seg; k++) { const R = i >= rings - 1 ? 0.992 : i / (rings - 2) * 0.972, a = k / seg * Math.PI * 2, x = Math.cos(a) * R, y = Math.sin(a) * R; p.push(x, y, i === rings ? -0.3 : at(x * (i === rings - 1 ? 0.97 : 1), y * (i === rings - 1 ? 0.97 : 1))); n.push(0, 0, 1); u.push(x * 0.5 + 0.5, y * 0.5 + 0.5); r.push(100, 1, 0.1); }
  // The rim's side, facing outward, plain stone.
  const o = p.length / 3;
  for (let k = 0; k <= seg; k++) { const a = k / seg * Math.PI * 2, x = Math.cos(a), y = Math.sin(a); for (const z of [at(x * 0.962, y * 0.962), -0.4]) { p.push(x * 0.992, y * 0.992, z); n.push(x, y, 0); u.push(0, 0); r.push(0, 1, 0); } }
  for (let k = 0; k < seg; k++) { const a = o + k * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  for (let i = 0; i < rings - 1; i++) for (let k = 0; k < seg; k++) { const a = i * (seg + 1) + k, b = a + seg + 1; idx.push(a, b, b + 1, a, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('ruv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('rl', new THREE.Float32BufferAttribute(r, 3)); g.setIndex(idx);
  return g;
}
// A block of fallen or weathered masonry, a metre long, its corners rounded off.
export function rubbleGeometry(seed = 1, low = false) {
  const g = low ? new THREE.BoxGeometry(1, 0.5, 0.62, 3, 1, 2) : new THREE.BoxGeometry(1, 0.5, 0.62, 5, 3, 4), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const q = new THREE.Vector3(Math.abs(v.x) / 0.5, Math.abs(v.y) / 0.25, Math.abs(v.z) / 0.31), e = [q.x, q.y, q.z].sort((a, b) => b - a)[1];
    v.multiplyScalar(1 - 0.07 * Math.pow(e, 5) - 0.12 * Math.max(0, noise(v.x * 3 + seed * 9, v.y * 3, v.z * 3 + 5) - 0.6) / 0.4 + 0.05 * (noise(v.x * 6 + seed, v.y * 6, v.z * 6) - 0.5)); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); g.deleteAttribute('uv'); return g;
}
