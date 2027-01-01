// The Adiyogi bust, 34.24 m high, sculpted as a distance field (js/sdf.js) in metres on y = 0, facing +z. Its
// proportions are measured off photographs from the front, his right side and behind (Wikimedia Commons): a long
// oval face with the chin a little raised, heavy closed lids, a straight nose of flat planes, a flat square chin and full lips; hair in fat separate
// locks that start as blunt curls along the brow, sweep back and fall to the ground behind, the outer ones turning
// out over the shoulders; low square shoulders cut off at the ground; a cobra on his right shoulder like a flared leaf.
import { ellipsoid as E, cone, blend, carve, mirrorX, roundBox, smin, smax, bounded, surfaceNets, bakeCavities, sculpt, snap, normalAt } from '/js/sdf.js';
import * as THREE from 'three';
const { sin, cos, abs, max, min, PI, hypot, sign } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));

// A smooth curve through [[y, value, value, ...], ...], read at y.
function table(rows) {
  const n = rows[0].length - 1, m = [];
  for (let k = 1; k <= n; k++) { const d = rows.slice(1).map((r, i) => (r[k] - rows[i][k]) / (r[0] - rows[i][0])); m.push(rows.map((_, i) => (i === 0 ? d[0] : i === rows.length - 1 ? d[i - 1] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])))); }
  return (y) => {
    y = clamp(y, rows[0][0], rows[rows.length - 1][0]); let i = 0; while (i < rows.length - 2 && y > rows[i + 1][0]) i++;
    const a = rows[i], b = rows[i + 1], h = b[0] - a[0], t = (y - a[0]) / h, t2 = t * t, t3 = t2 * t, out = [];
    for (let k = 0; k < n; k++) out.push((2 * t3 - 3 * t2 + 1) * a[k + 1] + (t3 - 2 * t2 + t) * h * m[k][i] + (3 * t2 - 2 * t3) * b[k + 1] + (t3 - t2) * h * m[k][i + 1]);
    return out;
  };
}
// A solid whose level sections are rounded ovals: rows [y, half width, middle z, half depth]; e squares them.
function loft(rows, e = 2) {
  const T = table(rows), y0 = rows[0][0], y1 = rows[rows.length - 1][0];
  return (x, y, z) => { const [w, c, d] = T(y), q = (abs(x / w) ** e + abs((z - c) / d) ** e) ** (1 / e), s = (q - 1) * min(w, d) * (q > 1 ? 1 : 0.9), o = max(y0 - y, y - y1); return o > 0 ? hypot(max(s, 0), o) : max(s, o); };
}
// A run of tapered cones joined with fillet k. (Not js/sdf.js's chain: its cut-off shows where the fillet round it is wide.)
const chain = (pts, k = 0.05) => { const S = pts.slice(1).map((b, i) => cone(pts[i], b, pts[i][3], b[3])); return (x, y, z) => { let d = Infinity; for (const f of S) d = smin(d, f(x, y, z), k); return d; }; };
// Both sides of x = 0 at once, meeting in a soft valley w wide and not a crease.
const softMirror = (f, w) => (x, y, z) => f(hypot(x, w) - w * 0.35, y, z);
// Where the front of field f is at (x, y): step in along z.
const front = (f, x, y) => { let z = 16; while (z > -4 && f(x, y, z) > 0) z -= 0.02; return z; };
const laid = (f, pts, k = 0.03) => chain(pts.map(([x, y, o, r]) => [x, y, front(f, x, y) + o, r]), k);

/* ---------- the face ---------- */
function headField() {
  const skull = loft([[16.6, 1.0, 4.6, 0.9], [17.2, 2.1, 4.6, 2.3], [17.9, 2.95, 4.4, 3.5], [18.9, 3.55, 3.7, 4.7], [20.2, 4.1, 2.5, 5.75], [21.8, 4.62, 1.1, 7.0], [23.4, 5.0, 0.2, 7.75], [25, 5.28, -0.3, 8.0], [26.8, 5.38, -0.5, 7.9], [28.4, 5.25, -0.7, 7.65], [30, 4.95, -0.9, 6.9], [31.4, 4.4, -1.0, 5.8], [32.6, 3.1, -1.2, 4.0], [33.2, 1.4, -1.3, 1.8]], 2.25);
  let f = blend([[skull, 0],
    [roundBox([0, 18.6, 5.75], [1.95, 1.6, 2.32], 0.75), 1.7], [mirrorX(E([3.35, 24.4, 4.5], [1.6, 1.5, 1.8])), 1.8],
    // The brow: one clean arc from the bridge of the nose out to the temple.
    [mirrorX(chain([[0.55, 27.9, 6.75, 0.3], [1.1, 28.55, 6.55, 0.34], [2.2, 28.95, 6.05, 0.36], [3.45, 28.7, 5.1, 0.34], [4.55, 27.8, 3.7, 0.28]], 0.2)), 1.3]]);
  f = carve(f, mirrorX(E([2.6, 27.25, 7.45], [1.8, 1.15, 1.3])), 0.75);
  // Under the jaw the face is cut off by one plane, rising from the chin to the ear, so its edge is crisp.
  { const g = f; f = (x, y, z) => smax(g(x, y, z), (17.7 + clamp(8.2 - z, 0, 6.5) * 0.2 - y) * 0.98, 0.42); }
  // The nose, of flat planes: the ridge a narrow flat, the sides straight, the base cut level; and its wings.
  const base0 = (x, y, z) => (23.62 + (z - 8) * 0.22 - y) * 0.97;
  const wedge = (x, y, z) => { const t = clamp((28.3 - y) / 4.2), zr = 6.75 + 2.7 * t, hw = 0.32 + 0.24 * t * t, sl = 0.34 + 0.2 * t; return smax(smax(smax((z - zr) * 0.84, z - 9.02, 0.3), (abs(x) - hw - (zr - z) * sl) / hypot(1, sl), 0.18), max(base0(x, y, z), max(y - 28.5, 4.5 - z)), 0.2); };
  const wing = (x, y, z) => smax(E([0.92, 24.2, 7.6], [0.62, 0.66, 1.2])(x, y, z), base0(x, y, z), 0.15);
  f = blend([[f, 0], [wedge, 0.3], [mirrorX(wing), 0.4]]);
  f = carve(f, mirrorX(E([0.52, 23.7, 8.35], [0.3, 0.26, 0.55])), 0.16);
  f = carve(f, mirrorX(chain([[1.75, 24.75, 8.0, 0.1], [1.9, 24.1, 7.7, 0.1], [1.55, 23.6, 7.9, 0.08]], 0.05)), 0.3);
  // The lids, shut: a smooth dome over each eye, a dark slit along its foot, and the rim of the lower lid.
  const base = f, lid = E([2.52, 26.55, 5.35], [2.0, 1.15, 1.5]), lids = blend([[base, 0], [mirrorX(lid), 0.24]]);
  const slit = [[1.0, 26.05], [1.55, 25.96], [2.3, 25.92], [3.1, 26.0], [3.85, 26.22], [4.0, 26.25]].map(([x, y], i) => [x, y, -0.02, [0.05, 0.12, 0.17, 0.16, 0.09, 0.04][i]]);
  const slitF = laid(lids, slit), under = laid(lids, slit.map(([x, y, , r]) => [x, y - 0.3, -0.12, 0.02 + r]));
  f = carve(blend([[lids, 0], [mirrorX(under), 0.4]]), mirrorX(slitF), 0.05);
  // The lips: a bow above, a full curve below, the corners tucked in and turned a little up.
  const g = f; f = carve(f, laid(g, [[0, 23.35, 0.2, 0.16], [0, 22.95, 0.2, 0.2]]), 0.35);
  const half = (p) => mirrorX(laid(g, p, 0.12));
  f = blend([[f, 0], [half([[0, 22.48, 0.02, 0.34], [0.5, 22.62, 0.0, 0.36], [1.2, 22.36, -0.02, 0.3], [2.1, 21.95, -0.08, 0.12]]), 0.22], [half([[0, 21.45, -0.05, 0.55], [0.75, 21.48, -0.07, 0.5], [1.4, 21.65, -0.04, 0.32], [2.05, 21.9, -0.08, 0.1]]), 0.2]]);
  const h = f; f = carve(f, mirrorX(laid(g, [[0, 22.06, 0.4, 0.1], [0.55, 22.12, 0.38, 0.11], [1.3, 21.98, 0.24, 0.1], [2.1, 21.9, 0.03, 0.1], [2.32, 21.95, 0.0, 0.07]])), 0.1);
  f = carve(f, E([0, 20.45, 9.05], [1.6, 0.3, 0.75]), 0.7);
  // The ears: a plate set out from the head, hollowed, with a rolled rim, an inner fold, a notch and a long lobe.
  const ep = (u, v, o) => [5.35 + 0.5 * (u + 1.2) + o, v, 0.35 - u * 0.93]; // u: back from the cheek, v: height, o: outward
  const rim = [[-0.75, 25.1, 0.15, 0.2], [-0.55, 26.1, 0.3, 0.27], [0.15, 26.75, 0.35, 0.33], [1.05, 26.7, 0.38, 0.35], [1.75, 26.0, 0.36, 0.35], [1.85, 25.0, 0.32, 0.32], [1.5, 24.0, 0.28, 0.3], [0.85, 23.2, 0.22, 0.32], [0.2, 22.7, 0.16, 0.4]].map(([u, v, o, r]) => [...ep(u, v, o), r]);
  const fold = [[0.55, 25.95, 0.0, 0.2], [0.98, 25.3, 0.08, 0.27], [0.95, 24.5, 0.1, 0.28], [0.5, 23.85, 0.08, 0.26]].map(([u, v, o, r]) => [...ep(u, v, o), r]);
  let ear = blend([[E(ep(0.5, 24.8, -0.35), [0.5, 2.0, 1.45]), 0], [E(ep(0.05, 22.85, -0.02), [0.34, 0.75, 0.55]), 0.3], [chain(rim, 0.25), 0.2], [chain(fold, 0.2), 0.3]]);
  ear = blend([[carve(ear, E(ep(0.25, 24.7, 0.3), [0.6, 0.8, 0.6]), 0.3), 0], [E(ep(-0.6, 24.45, 0.05), [0.28, 0.48, 0.3]), 0.2]]);
  return blend([[f, 0], [mirrorX(bounded(ear, ep(0.5, 24.7, 0), 3.4, 1)), 0.22]]);
}

/* ---------- the body ---------- */
function bodyField() {
  const neck = loft([[2, 9.0, -1.0, 7.0], [6, 8.6, -1.0, 7.2], [8.4, 7.4, -1.0, 6.9], [10, 6.2, -1.1, 6.6], [13, 5.3, -1.3, 6.5], [16, 5.0, -1.5, 6.2], [18.5, 4.7, -2.0, 5.2], [21, 4.2, -2.8, 3.8], [23, 3.2, -3.2, 2.6]], 2.1);
  let f = blend([
    [E([0, 0, -0.6], [18.5, 9.2, 11.4]), 0],
    [mirrorX(E([14.3, 0.9, -1.0], [8.6, 7.4, 8.8])), 3],
    [softMirror(E([5.4, 1.6, 5.4], [8.4, 7.2, 7.2]), 2.6), 4.4],
    [mirrorX(cone([4.2, 12.6, -2.4], [14, 7.0, -2.0], 2.4, 1.4)), 3],
    [neck, 2.6],
    // The cords of the neck and the collar bones, soft under the skin.
    [mirrorX(chain([[4.9, 18.5, -0.6, 0.7], [3.4, 13.5, 3.4, 0.75], [1.5, 9.8, 5.4, 0.6]], 0.6)), 1.4],
    [mirrorX(chain([[1.5, 9.4, 6.1, 0.5], [6, 8.9, 6.6, 0.55], [12.5, 8.1, 3.2, 0.5]], 0.6)), 1.6]]);
  f = carve(f, E([0, 9.9, 7.0], [1.0, 1.0, 1.3]), 1.4);
  f = carve(f, chain([[0, 7.8, 9.6, 0.1], [0, 4, 12.2, 0.12], [0, 0, 13.0, 0.12]], 0.3), 1.6);
  return carve(f, mirrorX(chain([[12.6, 8.4, 5.4, 0.1], [13.6, 4.5, 8.4, 0.15], [13.6, 0, 9.6, 0.15]], 0.3)), 1.6);
}

/* ---------- the hair ---------- */
// The surface the locks lie along: [y, half width at the middle of the locks, how far behind z = -2].
const LIE = table([[-1, 13.0, 11.3], [4, 12.6, 11.0], [10, 11.0, 9.9], [16, 9.5, 8.4], [22, 8.7, 8.0], [26, 7.9, 7.5], [29.5, 6.6, 6.0], [32, 4.6, 3.4]]);
const on = (phi, y, out = 0) => { const [w, d] = LIE(y); return [(w + out) * sin(phi), y, -2 - (d + out) * cos(phi)]; };
const curve = (pts, n) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'), m = pts.length - 1, r = (t) => { const a = t * m, i = min(m - 1, Math.floor(a)), s = a - i, e = s * s * (3 - 2 * s); return pts[i][3] + (pts[i + 1][3] - pts[i][3]) * e; }; return Array.from({ length: n + 1 }, (_, i) => { const p = c.getPoint(i / n); return [p.x, p.y, p.z, r(i / n)]; }); };
// A cone of hair: like sdf.js's, but its section is nearer square than round, its flats along n and across it.
function block(a, b, r1, r2, n) {
  const T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = hypot(...T) || 1e-6, t = T.map((v) => v / L), m = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]];
  return (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], q = px * t[0] + py * t[1] + pz * t[2], h = clamp(q / L), e = q - h * L, u = px * n[0] + py * n[1] + pz * n[2], v = px * m[0] + py * m[1] + pz * m[2]; return hypot((u ** 4 + v ** 4) ** 0.25, e) * 1.04 - (r1 + (r2 - r1) * h); };
}
// One lock: a string of balls run together, a little flattened where it lies, faceted by the plates it is made of.
let turn = 0;
function lock(pts, n = 34) {
  const P = curve(pts, n), segs = [], groups = [], t = 0.35 + 1.9 * (turn += 0.618);
  // The flats' direction is carried along the curve, so that they run on from cone to cone, with a slow twist.
  let N = new THREE.Vector3(sin(t), cos(t), sin(t * 1.7));
  for (let i = 0; i < n; i++) { const d = new THREE.Vector3(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1], P[i + 1][2] - P[i][2]).normalize(); N.addScaledVector(d, -N.dot(d)).normalize().applyAxisAngle(d, 0.035); segs.push([block(P[i], P[i + 1], P[i][3], P[i + 1][3], N.toArray()), P[i]]); }
  for (let i = 0; i < n; i += 6) { const s = segs.slice(i, i + 6), c = s[s.length >> 1][1], r = max(...s.map(([, p]) => hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) + 3.0)); groups.push([s.map((q) => q[0]), c, r]); }
  return (x, y, z) => { let d = Infinity; for (const [s, c, r] of groups) { const b = hypot(x - c[0], y - c[1], z - c[2]) - r; if (b > 1.6) d = min(d, b); else for (const q of s) d = min(d, q(x, y, z)); } return d; };
}
export function locks() {
  const L = [], wave = (k, a) => (y) => a * sin(y * 0.52 + k * 2.1) + a * 0.5 * sin(y * 0.93 + k);
  // Those that start along the brow, pass over the head and fall down the back: [start, over the crown, phi].
  const fall = (start, over, phi, k, end = -1) => {
    const w = wave(k, 0.085), fat = 1 + 0.13 * sin(k * 2.9 + 1), p = [[start[0] * 0.95, start[1] - 0.55, start[2] + 0.35, 0.82 * fat], [start[0], start[1] - 0.05, start[2] - 0.35, 1.3 * fat], ...over];
    // A second strand beside it, lower, so that a curl's end is a ridged block and not a ball.
    const e = k % 2 ? 1 : -1, len = hypot(start[0], start[1] - 26), tx = (start[1] - 26) / len * e, ty = -start[0] / len * e;
    L.push(lock([[start[0] + tx * 0.7, start[1] + ty * 0.7 - 0.25, start[2] - 0.35, 0.8], [start[0] + tx * 1.0, start[1] + ty * 1.0, start[2] - 1.2, 1.05], [over[0][0] + tx * 1.05, over[0][1] + ty * 1.05, over[0][2] - 0.6, 1.15], [over[1][0] + tx * 0.5, over[1][1] + ty * 0.5 - 0.3, over[1][2], 1.1]], 16));
    [27.2, 23.4, 19.4, 15.2, 10.8, 6.2, 2, -1].forEach((y, i) => { if (y >= end) p.push([...on(phi * (1 + 0.012 * (27 - y)) + w(y), y, 0.35 * sin(k * 1.7 + i * 2.2)), 1.72 + 0.34 * sin(k * 2.3 + i * 1.9)]); });
    L.push(lock(p, 48));
  };
  fall([0.25, 32.2, 3.1], [[0.35, 32.75, 0.9, 1.45], [0.1, 32.7, -2.4, 1.55], [0.1, 30.9, -6.4, 1.6]], 0.02, 0);
  for (const s of [-1, 1]) {
    const k = s > 0 ? 3.3 : 0;
    fall([s * 2.85, 31.75, 2.8], [[s * 3.2, 32.3, 0.6, 1.5], [s * 3.3, 32.0, -2.6, 1.55], [s * 3.1, 30.4, -6.0, 1.6]], s * 0.37, 1 + k);
    fall([s * 5.0, 30.35, 2.0], [[s * 5.6, 30.8, -0.2, 1.55], [s * 5.8, 30.3, -3.0, 1.6], [s * 5.4, 29.2, -5.4, 1.6]], s * 0.74, 2 + k);
    fall([s * 6.0, 28.5, 1.05], [[s * 6.9, 28.6, -1.0, 1.6], [s * 7.2, 28.0, -3.4, 1.6]], s * 1.1, 4 + k);
    // Over the ear, down beside the neck, and out along the shoulder to a blunt end.
    const j = s > 0 ? 0.5 : 0;
    L.push(lock([[s * 5.7, 26.9, 0.35, 0.7], [s * 6.9, 27.0, -1.6, 1.25], [s * 8.1, 25.4, -3.4, 1.55], [s * 8.6, 22.4, -3.6, 1.65], [s * 9.0 + j, 19, -2.9, 1.55], [s * 9.4, 15.4, -3.2, 1.75], [s * 10, 12, -3.6, 1.55], [s * 12.6, 9.7, -4.2, 1.6], [s * 15, 8.0, -4.6, 1.45]], 44));
    L.push(lock([[s * 7.0, 25.4, -2.5, 0.8], [s * 7.0, 23, -2.4, 1.2], [s * 7.2, 20, -1.2, 1.5], [s * 7.7, 16.8, -1.2, 1.5], [s * 7.5, 13.6, -0.3, 1.65], [s * 9.0, 11.0, -0.2, 1.55], [s * 11.6, 9.4, -0.6, 1.4], [s * 14.0, 8.5, -0.9, 1.25]], 40));
    L.push(lock([on(s * 1.42, 24, -1.2), on(s * 1.42, 19, -0.3), on(s * 1.3, 14, 0.2), on(s * 1.2, 10, 1.2), on(s * 1.18, 6, 2.6), on(s * 1.12, 1, 3.6), on(s * 1.1, -1, 3.8)].map((p, i) => [...p, [1.1, 1.5, 1.7, 1.55, 1.75, 1.5, 1.4][i]]), 36));
  }
  return L;
}
function hairField() {
  const L = locks(), core = loft([[-1, 9.6, -5.5, 6.0], [6, 9.4, -5.5, 5.2], [12, 8.6, -5.2, 4.8], [18, 7.6, -5.0, 4.4], [24, 6.4, -4.2, 4.8], [28, 5.7, -3.4, 4.6], [31, 4.2, -2.4, 3.8], [32.3, 2.0, -1.6, 2.4]], 2.2);
  // The plates give every lock slow flats and hollows.
  const beat = (x, y, z) => 0.06 * sin(x * 1.5 + 1.3 * sin(z * 0.8)) * sin(y * 1.15 + z * 0.7 + 1.1 * sin(x * 0.6)) + 0.035 * sin(z * 2.1 + y * 1.7 + x);
  return (x, y, z) => { let d = core(x, y, z); for (const l of L) d = smin(d, l(x, y, z), 0.28); return d > 2 ? d : d + beat(x, y, z); };
}

/* ---------- the cobra ---------- */
// [y, half width, middle z, half thickness, how far its edges curl forward]
const HOOD = table([[6.5, 1.3, 1.6, 1.1, 0], [9.2, 1.15, 2.3, 1.0, 0], [11, 1.0, 2.75, 0.95, 0], [12.8, 0.98, 2.5, 0.82, 0.05], [14.6, 1.25, 1.75, 0.62, 0.2], [16.4, 1.8, 1.3, 0.46, 0.45], [18, 2.32, 1.5, 0.38, 0.6], [19.1, 2.68, 2.0, 0.38, 0.5], [19.8, 2.72, 2.75, 0.42, 0.3], [20.25, 2.45, 3.3, 0.42, 0.12], [20.5, 1.75, 3.6, 0.32, 0.05], [20.62, 0.7, 3.7, 0.12, 0]]);
const cobra = (x, y, z) => {
  const X = x + 8.7 - 0.05 * (y - 10), [w, c, t, e] = HOOD(y), u = X / w, q = (abs(u) ** 2.6 + abs((z - c - e * u * u + 0.10 * Math.exp(-u * u * 40)) / t) ** 2) ** (1 / 2.3), o = max(6.5 - y, y - 20.62), s = (q - 1) * t * 0.8;
  return o > 0 ? hypot(max(s, 0), o) - 0.02 : max(s, o);
};

/* ---------- all of it ---------- */
export function adiyogi(q = 1) {
  const head = headField(), body = bodyField(), hair = hairField();
  const skin = (x, y, z) => { const b = y < 25 ? body(x, y, z) : 9, h = y > 13 ? head(x, y, z) : 9; return smin(b, h, 0.8); };
  const all = (x, y, z) => smax(smin(skin(x, y, z), hair(x, y, z), 0.2), -y, 0.05);
  const face = E([0, 25.0, 4.2], [7.6, 9.6, 6.6]);
  const bust = sculpt(`adiyogi-${q}`, () => ({ f: all, lo: [-24, -0.3, -17], hi: [24, 35.2, 14] }), { h: 0.15 / q, reach: 0, split: [{ region: face, h: 0.066 / q, lo: [-8, 15.2, -2.9], hi: [8, 34.9, 11.2] }] });
  // sculpt() draws each part a little in where the two overlap; put every point back on the skin, so no join shows.
  { const p = bust.attributes.position, m = bust.attributes.normal; for (let i = 0; i < p.count; i++) { const q = snap(all, [p.getX(i), p.getY(i), p.getZ(i)], 0, 3), v = normalAt(all, q); if (hypot(q[0] - p.getX(i), q[1] - p.getY(i), q[2] - p.getZ(i)) < 0.2) p.setXYZ(i, ...q); m.setXYZ(i, ...v); } }
  bakeCavities(bust, all, 1.1, [0.4, 0.4, 0.4]);
  const snake = surfaceNets(cobra, [-12.2, 6.3, 0], [-5, 20.7, 5.4], 0.075 / q); bakeCavities(snake, (x, y, z) => min(cobra(x, y, z), all(x, y, z)), 1.2, [0.4, 0.4, 0.4]);
  // Paths laid on the skin, each a strip of points with the skin's normal: the mala, and the third eye's axis.
  const path = (pts) => { const g = new THREE.BufferGeometry(), P = [], N = []; for (const p of pts) { P.push(...p); N.push(...normalAt(skin, p)); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex([0, 1, 2]); return g; };
  const hang = new THREE.CatmullRomCurve3([[-8.6, 11.2], [-7.4, 9.9], [-5.6, 7.8], [-3.0, 5.2], [-0.6, 3.7], [1.4, 3.5], [3.6, 4.9], [5.7, 7.3], [7.2, 9.6], [8.4, 11.2]].map(([x, y]) => new THREE.Vector3(x, y, 0))).getSpacedPoints(120).map((p) => [p.x, p.y, front(skin, p.x, p.y)]);
  const eye = Array.from({ length: 24 }, (_, i) => { const y = 29.15 + i * 0.1; return [0, y, max(front(skin, 0, y), front(skin, 0.4, y) + 0.05)]; });
  return { bust, snake, mala: path(hang), eye: path(eye) };
}
