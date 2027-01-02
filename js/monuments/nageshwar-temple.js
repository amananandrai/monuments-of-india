import * as THREE from 'three';
import { tag } from '../anatomy.js';
import { flag, M } from '../helpers.js';
import { detail } from '../detail.js';
import { loadBin } from '../real/load.js';
import { stoneMaterials } from '../real/stone.js';
import { rathaPlan } from '../real/masonry.js';
import { cusped } from '../real/mughal.js';
import { House } from '../real/house.js';
import { paintedMaterials } from '../real/stucco.js';
import { statuePaint } from '../real/statue.js';
import { addDetails, SITE } from '../details/nageshwar-temple.js';

// The Nageshwar temple near Dwarka, rebuilt in the 1990s at the charge of Gulshan Kumar, and the seated Shiva
// in its garden, 25 m high (sculpted in tools/bake/shiva.js). Both follow photographs: maroon walls, cream
// fluted pillars and cusped arches, sloping eaves with a band of key pattern, roofs set with rows of little
// pots, a smooth spire with cream niches. The temple's size, its plan at the back and its distance from the
// statue are judged from the photographs, not surveyed. Here the front is south (+z) and east is +x. Metres.
const PI = Math.PI, E = PI / 2, TX = -20, TZ = -13, ST = [17, 0, 4], SCALE = 25 / 25.2, V = (x, y, z) => new THREE.Vector3(x, y, z);
const RED = '#5f1c1a', DEEP = '#481413', CREAM = '#dccb8c', EAVE = '#954a40', DARK = '#140d0b', WOOD = '#6b3d22', WHITE = '#cfc8b8';
const Y = 0.9, CAP = 4.7, WALL = 6.9, SHAFT = CAP - Y; // the floor, the pillars' heads, the wall under the eaves
// The plan: the hall, a porch across the front and one at each side of the sanctum.
const PLAN = [[-6.3, 18], [6.3, 18], [6.3, 11], [8.8, 11], [8.8, -2.6], [13.8, -2.6], [13.8, -9.4], [8.8, -9.4], [8.8, -13.6], [-8.8, -13.6], [-8.8, -9.4], [-13.8, -9.4], [-13.8, -2.6], [-8.8, -2.6], [-8.8, 11], [-6.3, 11]];

// A cream pillar 1 high over a unit of `k` metres: moulded foot, fluted shaft, leafy head; r its radius.
function pillar(r, H, low) {
  const b = new House().c(CREAM), seg = low ? 20 : 80, n = 20; b.block(r * 2.9, 0.16, r * 2.9);
  b.turned([[r * 1.36, 0.16], [r * 1.42, 0.24], [r * 1.36, 0.34], [r * 1.2, 0.37]], { seg, ribs: n, amp: 0.05 }).turned([[r * 1.2, 0.37], [r * 1.26, 0.44], [r * 1.16, 0.52], [r * 1.02, 0.55]], { seg: low ? 12 : 28 });
  b.turned([[r, 0.55], [r * 1.0, 0.7, 1], [r * 0.97, H * 0.5, 1], [r * 0.9, H - 0.62, 1], [r * 0.9, H - 0.56, 0]], { seg, ribs: n, amp: 0.09 });
  b.turned([[r * 1.0, H - 0.56], [r * 1.05, H - 0.51], [r * 0.95, H - 0.46]], { seg: low ? 12 : 28 }).turned([[r * 0.95, H - 0.46], [r * 1.02, H - 0.32], [r * 1.22, H - 0.18], [r * 1.26, H - 0.13]], { seg, ribs: n, amp: 0.07 }); b.block(r * 2.75, 0.13, r * 2.75, 0, H - 0.13, 0); return b.geometry();
}
const pot = (low, body = RED) => { const b = new House().c(body); b.block(0.34, 0.2, 0.34).turned([[0.09, 0.2], [0.2, 0.26], [0.22, 0.34], [0.12, 0.43], [0.15, 0.47], [0.05, 0.53], [0.0, 0.7]], { seg: low ? 5 : 9 }); return b.geometry(); };
const vase = (low) => { const b = new House().c('#74241f'); b.turned([[0.13, 0], [0.09, 0.05], [0.24, 0.18], [0.27, 0.3], [0.17, 0.41], [0.23, 0.46], [0.1, 0.48], [0.13, 0.6], [0.0, 0.76]], { seg: low ? 6 : 12 }); return b.geometry(); };

export async function buildNageshwar() {
  const low = detail.low, [S, P, shiva] = await Promise.all([stoneMaterials({ parallax: !low }), paintedMaterials(), loadBin('shiva')]);
  const g = new THREE.Group(), f = new THREE.Group(), t = new THREE.Group(); t.position.set(TX, 0, TZ); f.add(t); g.add(f);
  const part = (o, key, to = t) => { if (key) tag(o, key, { keep: true }); to.add(o); return o; }, B = {}, b = (key) => (B[key] = B[key] || new House()), I = {};
  const inst = (geo, key, x, y, z, s = 1, ry = 0) => { const k = geo + '|' + key; (I[k] = I[k] || { geo, key, L: [] }).L.push(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), Array.isArray(s) ? V(...s) : V(s, s, s))); };
  const edges = PLAN.map((a, i) => { const c = PLAN[(i + 1) % PLAN.length], len = Math.hypot(c[0] - a[0], c[1] - a[1]); return { x: (a[0] + c[0]) / 2, z: (a[1] + c[1]) / 2, len, ry: Math.atan2(-(c[1] - a[1]), c[0] - a[0]) }; });

  /* ---------- plinth and steps ---------- */
  b('plinth').c(DEEP).loft(PLAN, [{ y: 0, o: 0.42 }, { y: 0.26, o: 0.42 }, { y: 0.28, o: 0.3 }, { y: 0.62, o: 0.3 }, { y: 0.64, o: 0.46 }, { y: Y, o: 0.46 }]); b('plinth').c(WHITE);
  for (const [x, z, w, d, ry] of [[0, 14.6, 12.4, 7.6, 0], [11.4, -6, 6.6, 5.6, E], [-11.4, -6, 6.6, 5.6, -E]]) { b('plinth').at(x, 0, z, ry); for (let i = 0; i < 5; i++) b('plinth').block(w + 0.9 + (4 - i) * 0.72, 0.182, d / 2 + 0.6 + (4 - i) * 0.36, 0, i * 0.182, d / 4 + 0.3 + (4 - i) * 0.18); }

  /* ---------- the walls: bays between half-pillars ---------- */
  const lune = (a, y) => cusped(a, y, y + a * 0.86, 7, 4), jali = (w, a, y) => { w.c(DARK).face([[-a * 1.02, y], [a * 1.02, y], [a * 0.9, y + a * 0.7], [0, y + a], [-a * 0.9, y + a * 0.7]], -0.2); const n = low ? 7 : 11, D = a * 2 / n; w.c(CREAM); for (let i = -n; i <= n; i++) for (const q of [-1, 1]) { const x0 = i * D, pts = []; for (let k = 0; k <= 14; k++) { const u = x0 + q * k / 14 * a * 0.95, v = y + k / 14 * a * 0.95; if (Math.abs(u) < a && v - y < a * 0.86 * Math.sqrt(Math.max(0, 1 - Math.abs(u / a) ** 2.2))) pts.push([u, v]); } if (pts.length > 1) w.stroke([pts[0], pts[pts.length - 1]], 0.045, -0.1 + q * 0.004); } };
  const bay = (x, z, ry, W, kind) => { // W wide, its face at (x, z)
    const w = b('walls'), a = Math.min(0.78, W * 0.2), ys = CAP + 0.18, A = W / 2 - 0.62, hw = kind === 'door' ? 0.95 : 0.72, y0 = kind === 'door' ? Y : Y + 1.0, y1 = kind === 'door' ? Y + 2.9 : Y + 2.95; w.at(x, 0, z, ry);
    const L = lune(a, ys), O = kind ? [[-hw, y0], [hw, y0], [hw, y1], [-hw, y1]] : null; if (kind === 'door') w.c(RED).rect(-W / 2, -hw, Y, y1).rect(hw, W / 2, Y, y1).face([[-W / 2, y1], [W / 2, y1], [W / 2, WALL], [-W / 2, WALL]], 0, null, null, [L]); else w.c(RED).face([[-W / 2, Y], [W / 2, Y], [W / 2, WALL], [-W / 2, WALL]], 0, null, null, O ? [O, L] : [L]);
    for (let i = 0; i + 1 < L.length; i++) w.c(CREAM).quad(V(L[i + 1][0], L[i + 1][1], 0), V(L[i][0], L[i][1], 0), V(L[i][0], L[i][1], -0.2), V(L[i + 1][0], L[i + 1][1], -0.2), null, 0, 1); jali(w, a, ys);
    w.c(CREAM).archivolt(L, ys, 0.1, 0, 0.05); w.archivolt(cusped(A, ys, WALL - 0.42, 9, 5), ys, 0.13, 0, 0.13); w.stroke([[-0.16, WALL - 0.44], [0, WALL - 0.14]], 0.12, 0.13).stroke([[0, WALL - 0.14], [0.16, WALL - 0.44]], 0.12, 0.13); w.slab(-W / 2, W / 2, CAP, CAP + 0.13, 0, 0.1);
    w.c(DEEP); for (let y = Y + 0.56; y < WALL - 0.2; y += 0.56) { if (Math.abs(y - CAP) < 0.2) continue; const m = y > y0 - 0.3 && y < y1 + 0.55 && kind ? hw + 0.32 : y > ys && y < ys + a ? a + 0.12 : 0; m ? w.rect(-W / 2, -m, y, y + 0.03, 0.006).rect(m, W / 2, y, y + 0.03, 0.006) : w.rect(-W / 2, W / 2, y, y + 0.03, 0.006); }
    if (!O) return; w.c(DARK); for (const s of [-1, 1]) w.quad(V(s * hw, y0, s > 0 ? -0.6 : 0), V(s * hw, y0, s > 0 ? 0 : -0.6), V(s * hw, y1, s > 0 ? 0 : -0.6), V(s * hw, y1, s > 0 ? -0.6 : 0)); w.quad(V(-hw, y0, 0), V(hw, y0, 0), V(hw, y0, -0.6), V(-hw, y0, -0.6)); w.quad(V(-hw, y1, -0.6), V(hw, y1, -0.6), V(hw, y1, 0), V(-hw, y1, 0)); w.rect(-hw, hw, y0, y1, -0.6);
    w.c(CREAM).slab(-hw - 0.16, -hw, y0, y1, 0, 0.1).slab(hw, hw + 0.16, y0, y1, 0, 0.1).slab(-hw - 0.3, hw + 0.3, y1, y1 + 0.14, 0, 0.16).slab(-hw - 0.24, hw + 0.24, y1 + 0.14, y1 + 0.36, 0, 0.1).slab(-hw - 0.36, hw + 0.36, y1 + 0.36, y1 + 0.46, 0, 0.24); if (kind !== 'door') w.slab(-hw - 0.36, hw + 0.36, y0 - 0.12, y0, 0, 0.26).slab(-hw - 0.24, hw + 0.24, y0 - 0.38, y0 - 0.12, 0, 0.14);
    // Shutters folded back into the opening, and an iron grille.
    for (const s of [-1, 1]) { const x0 = Math.min(s * hw, s * hw * 0.46), x1 = Math.max(s * hw, s * hw * 0.46); w.c(WOOD).slab(x0, x1, y0, y1, -0.22, 0.05); for (const [u, v] of kind === 'door' ? [[0.06, 0.3], [0.34, 0.62], [0.66, 0.94]] : [[0.07, 0.47], [0.53, 0.93]]) w.c('#82502e').slab(x0 + 0.07, x1 - 0.07, y0 + (y1 - y0) * u, y0 + (y1 - y0) * v, -0.17, 0.03); } if (kind !== 'door' && !low) { w.c('#3a3532'); for (let i = -2; i <= 2; i++) w.slab(i * 0.13 - 0.012, i * 0.13 + 0.012, y0, y1, -0.4, 0.02); for (const q of [0.25, 0.5, 0.75]) w.slab(-hw * 0.46, hw * 0.46, y0 + (y1 - y0) * q, y0 + (y1 - y0) * q + 0.025, -0.4, 0.02); }
  };
  const run = (x0, z0, x1, z1, kinds) => { const n = kinds.length, ry = Math.atan2(-(z1 - z0), x1 - x0), W = Math.hypot(x1 - x0, z1 - z0) / n, sn = Math.sin(ry), cs = Math.cos(ry); kinds.forEach((k, i) => { const u = (i + 0.5) / n; bay(x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, ry, W, k); if (i) inst('slim', 'pillars', x0 + (x1 - x0) * i / n + sn * 0.12, Y, z0 + (z1 - z0) * i / n + cs * 0.12, 1, ry); }); };
  for (const s of [1, -1]) { const go = (a, c, d, e, k) => (s > 0 ? run(a, c, d, e, k) : run(-d, e, -a, c, k)); go(8.8, 11, 8.8, -2.6, ['w', 'w', 'w']); go(8.8, -2.6, 8.8, -9.4, ['door']); go(8.8, -9.4, 8.8, -13.6, ['w']); go(6.3, 11, 8.8, 11, [null]); }
  run(8.8, -13.6, -8.8, -13.6, ['w', 'w', 'w', 'w']); run(-6.3, 11, 6.3, 11, ['w', 'door', 'w']);
  for (const [x, z] of [[8.8, 11], [-8.8, 11], [8.8, -13.6], [-8.8, -13.6]]) inst('great', 'pillars', x, Y, z);
  for (const x of [-6.3, 6.3]) inst('slim', 'pillars', x, Y, 11.1); for (const s of [-1, 1]) for (const z of [-2.6, -9.4]) inst('slim', 'pillars', s * 8.9, Y, z);

  /* ---------- the porches: open cusped arches on pillars ---------- */
  const span = (x, z, ry, W) => { const w = b('porch'), A = W / 2 - 0.42, ys = CAP, th = 0.62, Q = cusped(A, ys, WALL - 0.75, 9, 5); for (const q of [0, PI]) { w.at(x, 0, z, ry + q); const m = w.m.clone(); w.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, th / 2)); w.c(RED).pierced(-W / 2, W / 2, ys, WALL, Q); w.c(CREAM).archivolt(Q, ys, 0.16, 0, 0.07); w.stroke([[-0.2, WALL - 0.72], [0, WALL - 0.34]], 0.15, 0.07).stroke([[0, WALL - 0.34], [0.2, WALL - 0.72]], 0.15, 0.07); w.m = m; } w.at(x, 0, z, ry).c(CREAM); for (let i = 0; i + 1 < Q.length; i++) w.quad(V(Q[i + 1][0], Q[i + 1][1], th / 2), V(Q[i][0], Q[i][1], th / 2), V(Q[i][0], Q[i][1], -th / 2), V(Q[i + 1][0], Q[i + 1][1], -th / 2), null, 0, 1); };
  for (const x of [-4.2, 0, 4.2]) span(x, 18, 0, 4.2); for (const s of [-1, 1]) for (const z of [16.25, 12.75]) span(s * 6.3, z, E, 3.5); for (const x of [-6.3, -2.1, 2.1, 6.3]) inst('stout', 'pillars', x, Y, 18); for (const s of [-1, 1]) inst('stout', 'pillars', s * 6.3, Y, 14.5);
  for (const s of [-1, 1]) { span(s * 13.8, -6, E, 6.8); for (const z of [-2.6, -9.4]) { span(s * 11.3, z, 0, 5); inst('stout', 'pillars', s * 13.8, Y, z); } }
  for (const [x, z] of [[-6.3, 18], [-2.1, 18], [2.1, 18], [6.3, 18], [-6.3, 14.5], [6.3, 14.5], ...[-13.8, 13.8].flatMap((x) => [[x, -2.6], [x, -9.4]])]) b('porch').at(x, CAP, z).c(RED).block(0.66, WALL - CAP, 0.66);
  b('porch').at().c('#c9b88a').under(12.6, 7, 0, WALL - 0.02, 14.5); for (const s of [-1, 1]) b('porch').under(5, 6.8, s * 11.3, WALL - 0.02, -6);

  /* ---------- eaves, frieze and cornice ---------- */
  const out = 1.75; b('eaves').at().c(DEEP).loft(PLAN, [{ y: WALL, o: 0 }, { y: WALL - 0.12, o: out }], { cap: false }); b('eaves').c(CREAM).loft(PLAN, [{ y: WALL - 0.12, o: out }, { y: WALL + 0.42, o: out }, { y: WALL + 0.42, o: out - 0.08 }], { cap: false }); b('eaves').c(EAVE).loft(PLAN, [{ y: WALL + 0.42, o: out - 0.08 }, { y: WALL + 1.0, o: 0.12 }], { cap: false });
  b('frieze').at().c(RED).loft(PLAN, [{ y: WALL + 1.0, o: 0.12 }, { y: WALL + 1.0, o: 0.06 }, { y: WALL + 2.1, o: 0.06 }], { cap: false }); b('frieze').c(CREAM).loft(PLAN, [{ y: WALL + 2.1, o: 0.06 }, { y: WALL + 2.12, o: 0.2 }, { y: WALL + 2.3, o: 0.34 }, { y: WALL + 2.48, o: 0.34 }, { y: WALL + 2.5, o: -0.2 }], { cap: false }); b('frieze').c('#8f4a40').loft(PLAN, [{ y: WALL + 2.5, o: -0.2 }, { y: WALL + 2.3, o: -0.22 }]);
  for (const e of edges) { const cv = (i) => { const q = PLAN[i], a = PLAN[(i + PLAN.length - 1) % PLAN.length], c = PLAN[(i + 1) % PLAN.length]; return (q[0] - a[0]) * (c[1] - q[1]) - (q[1] - a[1]) * (c[0] - q[0]) < 0 ? 1 : -1; }, i = edges.indexOf(e), L = cv(i), R = cv((i + 1) % PLAN.length), h = e.len / 2, w = b('eaves').at(e.x, 0, e.z, e.ry);
    // The key pattern along the eave's lip, and the ribs of its slope.
    const x0 = -h - L * out, x1 = h + R * out, n = Math.max(1, Math.round((x1 - x0) / 0.62)), s = (x1 - x0) / n, y = WALL - 0.04, d = 0.035; w.c('#ece0ae'); if (!low) for (let k = 0; k < n; k++) { const c = x0 + (k + 0.5) * s, q = s / 0.62; for (const [u0, u1, v0, v1] of [[-0.28, 0.28, 0, 0.05], [-0.28, 0.28, 0.33, 0.38], [-0.03, 0.03, 0.05, 0.33], [-0.24, 0.24, 0.165, 0.215], [-0.24, -0.18, 0.05, 0.165], [0.18, 0.24, 0.215, 0.33]]) w.slab(c + u0 * q, c + u1 * q, y + v0, y + v1, out, d); }
    w.c('#8a4238'); const m = Math.round(e.len / 0.42); for (let k = 0; k <= m; k++) { const u = k / m, a = -h - L * (out - 0.08) + u * (x1 - x0 - (L + R) * 0.08), c = -h - L * 0.12 + u * (e.len + (L + R) * 0.12); w.quad(V(a - 0.03, WALL + 0.43, out - 0.075), V(a + 0.03, WALL + 0.43, out - 0.075), V(c + 0.03, WALL + 1.008, 0.125), V(c - 0.03, WALL + 1.008, 0.125), null, 0, 1); }
    const fz = b('frieze').at(e.x, 0, e.z, e.ry), np = Math.max(1, Math.round(e.len / 1.15)), sp = e.len / np; for (let k = 0; k < np; k++) { const c = -h + (k + 0.5) * sp; if (!low) fz.c('#702520').frame(c - sp * 0.46, c + sp * 0.46, WALL + 1.1, WALL + 2.02, 0.06, 0.05, 0.06); inst('vase', 'frieze', e.x + Math.cos(e.ry) * c + Math.sin(e.ry) * 0.1, WALL + 1.17, e.z - Math.sin(e.ry) * c + Math.cos(e.ry) * 0.1, [1.1, 1.05, 0.5], e.ry); } }

  /* ---------- the roofs of little pots ---------- */
  const TOP = WALL + 2.32, roof = (key, x, z, hx, hz, n, rise = 0.36) => { const w = b(key).at(x, 0, z), sx = (hx - 0.5) / n, sz = (hz - 0.5) / n; w.c(RED); for (let i = 0; i < n; i++) { const X = hx - i * sx, Z = hz - i * sz; w.block(X * 2, rise, Z * 2, 0, TOP + i * rise, 0); const kx = Math.max(1, Math.round(X * 2 / 0.62)), kz = Math.max(1, Math.round(Z * 2 / 0.62)), y = TOP + (i + 1) * rise; for (let k = 0; k <= kx; k++) for (const s of [-1, 1]) inst('pot', key, x - X + 0.17 + (X * 2 - 0.34) * k / kx, y, z + s * (Z - 0.17)); for (let k = 1; k < kz; k++) for (const s of [-1, 1]) inst('pot', key, x + s * (X - 0.17), y, z - Z + 0.17 + (Z * 2 - 0.34) * k / kz); }
    // A stepped gable stands flat on each side, a sign on it, pots up its steps.
    for (let q = 0; q < 4; q++) { const H = q % 2 ? hz : hx, D = q % 2 ? hx : hz, W = H * 0.78, m = n - 2, ry = q * E, sn = Math.sin(ry), cs = Math.cos(ry); w.at(x, 0, z, ry).c(RED); for (let i = 0; i < m; i++) { const u = W * (1 - i / m); w.block(u * 2, rise, 0.7, 0, TOP + i * rise, D - 0.3); w.c(DEEP).rect(-u, u, TOP + i * rise, TOP + i * rise + 0.03, D + 0.056).c(RED); for (const s of [-1, 1]) { const a = s * (u - 0.17); inst('pot', key, x + cs * a + sn * (D - 0.1), TOP + (i + 1) * rise, z - sn * a + cs * (D - 0.1), 0.95); } } const o = Math.min(1.05, m * rise * 0.42); w.c(CREAM).slab(-o / 2, o / 2, TOP + 0.35, TOP + 0.35 + o, D + 0.05, 0.05); w.om(0, TOP + 0.35 + o * 0.12, o * 0.72, D + 0.108); }
    const y = TOP + n * rise; inst('knob', key, x, y, z, 1.25); };
  roof('dome', 0, 3.6, 6.6, 6.2, 9); roof('porchroof', 0, 14.8, 5.6, 3.1, 6); for (const s of [-1, 1]) roof('porchroof', s * 11.5, -6, 2.2, 3.1, 6);

  /* ---------- the spires ---------- */
  const spire = (key, x, z, r, h, y0, small) => { const w = b(key).at(x, 0, z), pl = rathaPlan([[r * 0.86, r * 0.86], [r * 0.66, r * 0.93], [r * 0.4, r]]), N = low ? 14 : 30, sc = (u) => 1 - 0.17 * u - 0.45 * Math.pow(u, 2.5), rings = []; for (let i = 0; i <= N; i++) { const u = i / N, y = y0 + h * u; rings.push({ y, s: sc(u) }); if (i < N) { rings.push({ y: y + h / N - 0.05, s: sc((i + 0.93) / N) }); rings.push({ y: y + h / N - 0.05, s: sc((i + 0.93) / N) * 0.988 }); rings.push({ y: y + h / N - 0.005, s: sc((i + 1) / N) * 0.988 }); } } w.c(RED).loft(pl, rings);
    // Cream niches up the middle of each face, a ribbed cushion on each sill.
    for (let q = 0; q < 4; q++) { const ry = q * E, list = small ? [[0.02, 0.3], [0.38, 0.22], [0.64, 0.3]] : [[0.05, 0.12], [0.21, 0.1], [0.35, 0.115], [0.5, 0.155], [0.7, 0.24]]; list.forEach(([u, k], j) => { const H = h * k, u1 = Math.min(1, u + k), zb = r * sc(u) + 0.03, zt = r * sc(u1) + 0.03, W = r * 0.36 * sc(u) * (small ? 1 : 0.62 + j * 0.095), m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z), tilt = Math.atan2(zt - zb, H), F = m.multiply(new THREE.Matrix4().makeTranslation(0, y0 + h * u, zb)).multiply(new THREE.Matrix4().makeRotationX(tilt)), l = H / Math.cos(tilt); w.m = F; const P0 = [[-W, 0], [W, 0], [W * 0.62, l * 0.8], [W * 0.45, l * 0.95], [0, l], [-W * 0.45, l * 0.95], [-W * 0.62, l * 0.8]]; w.c(CREAM).face(P0, 0.09); for (let i = 0; i < 7; i++) { const a = P0[i], c = P0[(i + 1) % 7]; w.quad(V(a[0], a[1], -0.25), V(c[0], c[1], -0.25), V(c[0], c[1], 0.09), V(a[0], a[1], 0.09), null, 0, 1); } if (j === list.length - 1 || small && j === 0) w.om(0, l * (small ? 0.25 : 0.42), Math.min(W * 1.0, l * 0.3), 0.1); w.at(); const a = r * 0.17 * (small ? 1.5 : 1) * (0.6 + 0.1 * j); if (!(small && j === 0)) inst('cushion', key, x + Math.sin(ry) * (zb + 0.02), y0 + h * u + 0.02, z + Math.cos(ry) * (zb + 0.02), [a * 1.5, a * 1.3, a], ry); }); }
    const R = r * 0.36, y = y0 + h, c = b(small ? key : 'amalaka').at(x, 0, z).c(RED); c.turned([[R * 0.9, y - 0.1], [R * 0.8, y + R * 0.2]], { seg: 24 }); c.c(CREAM).turned([[R * 0.7, y + R * 0.15], [R * 1.2, y + R * 0.3], [R * 1.42, y + R * 0.55], [R * 1.2, y + R * 0.82], [R * 0.6, y + R * 0.95]], { seg: low ? 40 : 120, ribs: 28, amp: 0.07 }); const k = b(small ? key : 'kalasha').at(x, 0, z).c(small ? CREAM : '#c69a3a'); k.turned([[R * 0.62, y + R * 0.92], [R * 0.7, y + R * 1.02], [R * 0.42, y + R * 1.12], [R * 0.5, y + R * 1.3], [R * 0.36, y + R * 1.5], [R * 0.14, y + R * 1.6], [R * 0.2, y + R * 1.68], [R * 0.05, y + R * 1.82], [0, y + R * 2.1]], { seg: 24 }); return y + R * 2.1; };
  const tip = spire('shikhara', 0, -6, 4.7, 13.2, TOP); b('shikhara').at(0, 0, -6).c(RED).block(10.4, 0.5, 9.4, 0, TOP, 0);
  for (const s of [-1, 1]) { spire('little', s * 7.0, 9.1, 1.45, 4.3, TOP + 0.55, true); b('little').at(s * 7.0, 0, 9.1).c(RED).block(3.2, 0.55, 3.2, 0, TOP, 0); for (let q = 0; q < 4; q++) for (let k = 0; k < 6; k++) { const a = -1.4 + k * 0.56, ry = q * E; inst('pot', 'little', s * 7 + Math.cos(ry) * a + Math.sin(ry) * 1.4, TOP + 0.55, 9.1 - Math.sin(ry) * a + Math.cos(ry) * 1.4, 1.1); } }
  { const o = flag(3.8, M.saffron); o.position.set(1.5, tip - 3.2, -6.6); part(o, 'flag'); }

  const GEO = { slim: pillar(0.36, SHAFT, low), stout: pillar(0.44, SHAFT, low), great: pillar(0.74, SHAFT, low), pot: pot(low), vase: vase(low), knob: new House().c(CREAM).turned([[0.5, 0], [0.62, 0.18], [0.5, 0.36], [0.2, 0.44], [0.3, 0.56], [0.12, 0.7], [0, 0.95]], { seg: low ? 24 : 60, ribs: 14, amp: 0.08 }).geometry(), cushion: new House().c(CREAM).turned([[0.5, 0], [0.95, 0.12], [1, 0.32], [0.86, 0.5], [0.4, 0.6], [0.5, 0.68], [0.14, 0.86], [0, 1.1]], { seg: low ? 20 : 56, ribs: 14, amp: 0.08 }).geometry() };
  for (const [key, w] of Object.entries(B)) part(w.mesh(P.paint), key);
  for (const { geo, key, L } of Object.values(I)) { const o = new THREE.InstancedMesh(GEO[geo], P.paint, L.length); L.forEach((m, i) => o.setMatrixAt(i, m)); o.castShadow = o.receiveShadow = true; part(o, key); }

  /* ---------- the great Shiva ---------- */
  const s = new THREE.Group(), mat = statuePaint(); s.position.set(...ST); s.scale.setScalar(SCALE); [['head', 0], ['shiva', 1], ['seat', 2]].forEach(([key, i]) => { const o = new THREE.Mesh(shiva[i + (low ? 3 : 0)], mat); o.position.y = 0.4; o.castShadow = o.receiveShadow = true; part(o, key, s); }); f.add(s);
  { const c = new House().c('#b8ab95'), R = 14.2, n = 28, ring = Array.from({ length: n }, (_, i) => { const a = -PI / n + i * 2 * PI / n; return [Math.sin(a) * R, Math.cos(a) * R]; }); c.at(ST[0], 0, ST[2]).loft(ring, [{ y: 0, o: 0.2 }, { y: 0.42, o: 0.2 }]); // a low round floor with a pipe railing, open to the front
    for (let i = 0; i < n; i++) { const a = i * 2 * PI / n; if (Math.cos(a) > 0.96) continue; const L = 2 * R * Math.sin(PI / n); c.c('#cfc6ae').at(ST[0] + Math.sin(a - PI / n) * R, 0.42, ST[2] + Math.cos(a - PI / n) * R, a - PI / n).block(0.3, 1.0, 0.3).block(0.38, 0.1, 0.38, 0, 1.0, 0); c.c('#a9a49a').at(ST[0] + Math.sin(a) * R * 0.994, 0.42, ST[2] + Math.cos(a) * R * 0.994, a); for (const y of [0.3, 0.6, 0.88]) c.block(L, 0.045, 0.045, 0, y, 0); } part(c.mesh(P.paint), 'terrace', f); }
  await addDetails(g, { low, ST, TX, TZ });
  return { lifelike: true, site: SITE, north: [0, -1], hour: 9.2, views: VIEWS, parts: NAMES, group: g, focus: f, frame: [-34, 0, -27, 31, 26, 16], view: [0.3, 0.13, 1], zoom: 0.68, target: [1, 10, -3], fog: 6, minElevation: 0.02 };
}

const A = (x, y, z, s) => [x + TX, y, z + TZ, s], C = (x, y, z, s) => [x + ST[0], y, z + ST[2], s];
const NAMES = [
  { key: 'shiva', kind: 'statue', name: 'The great Shiva', count: 1, at: [C(0, 12, 0, 27)], note: 'Seated cross-legged, 25 m high with his seat. His right hands bless and hold the trident; his left hands raise the drum and rest on the knee with a rosary. Cobras lie round his neck and arms.' },
  { key: 'head', kind: 'statue', name: 'Face and matted hair', count: 1, at: [C(0, 21.4, 0.6, 9)], note: 'Bands of ash cross the brow. The hair is combed back to a tall knot with the crescent moon before it.' },
  { key: 'seat', kind: 'plinth', name: 'Tiger-skin seat', count: 1, at: [C(0, 2.8, 8, 13)], note: 'A mound of rose-coloured concrete hung with a tiger’s skin, its face looking out at the front.' },
  { key: 'terrace', kind: 'terrace', name: 'Railed floor', count: 1, at: [C(9.8, 0.9, 9.8, 10)], note: 'Visitors walk round the statue here.' },
  { key: 'shikhara', kind: 'shikhara', name: 'Spire', count: 1, at: [A(0, 15, -6, 18)], note: 'Over the sanctum: smooth, painted maroon, with cream niches one above another on each face.' },
  { key: 'amalaka', kind: 'amalaka', name: 'Amalaka', count: 1, at: [A(0, 23.2, -6, 6)], note: 'The ribbed cushion under the pot.' },
  { key: 'kalasha', kind: 'kalasha', name: 'Kalasha', count: 1, at: [A(0, 24.6, -6, 4)], note: 'The pot at the very top.' },
  { key: 'flag', kind: 'flag', name: 'Flag', count: 1, at: [A(2.4, 25, -6.6, 6)], note: 'Saffron, for Shiva.' },
  { key: 'little', kind: 'urushringa', name: 'Little spires', count: 1, at: [A(7, 12, 9.1, 7)], note: 'Two small spires stand on the roof over the front of the hall.' },
  { key: 'walls', kind: 'mandapa', name: 'Hall', count: 1, at: [A(9.2, 4, 4, 13)], note: 'One long hall leads to the sanctum, whose linga lies below the level of the floor.' },
  { key: 'pillars', kind: 'column', name: 'Fluted pillars', count: 1, at: [A(9.4, 3, 11, 7)], note: 'Cream pillars mark every bay, the stoutest at the corners.' },
  { key: 'porch', kind: 'ardhamandapa', name: 'Porches', count: 3, at: [A(0, 4.6, 18.4, 11), A(14, 4.6, -6, 10)], note: 'Open cusped arches at the front and on each side of the sanctum.' },
  { key: 'dome', kind: 'pidaroof', name: 'Roof of little pots', count: 1, at: [A(0, 11.6, 3.6, 13)], note: 'It climbs in steps, each edged with a row of small pots, behind stepped gables that carry the sign Om.' },
  { key: 'porchroof', kind: 'pidaroof', name: 'Porch roofs', count: 3, at: [A(0, 10.6, 14.8, 10), A(11.5, 10.6, -6, 8)], note: 'The same, smaller.' },
  { key: 'eaves', kind: 'chhajja', name: 'Eaves', count: 1, at: [A(10.4, 7.1, 6, 8)], note: 'A sloping shade all round, its lip worked in a key pattern.' },
  { key: 'frieze', kind: 'frieze', name: 'Frieze of vases', count: 1, at: [A(9, 8.5, 1, 7)], note: 'Full vases in panels, a sign of plenty.' },
  { key: 'plinth', kind: 'plinth', name: 'Plinth and steps', count: 1, at: [A(3, 0.6, 19, 8)], note: 'Marble steps lead up to each porch.' },
];
const VIEWS = [
  { id: 'shiva', name: 'The great Shiva', pos: [9, 3, 43], target: [ST[0] - 0.4, 12.6, ST[2]], fov: 44 },
  { id: 'face', name: 'Face of Shiva', pos: [12.5, 20.4, 25], target: [ST[0], 21.4, ST[2] + 0.6], fov: 38 },
  { id: 'feet', name: 'From his feet', pos: [10.5, 2.0, 25.5], target: [ST[0] - 0.2, 12.4, ST[2]], fov: 60 },
  { id: 'side', name: 'Trident and cobra', pos: [-3, 15.5, 18], target: [ST[0] - 1.5, 17.4, ST[2]], fov: 44 },
  { id: 'temple', name: 'Temple', pos: [4, 4.4, 17], target: [TX + 1.5, 10, TZ - 0.5], fov: 58 },
  { id: 'hall', name: 'Pillars and arches', pos: [TX + 20.5, 2.6, TZ + 11.5], target: [TX + 8.8, 5.6, TZ + 0.8], fov: 60 },
  { id: 'porch', name: 'Front porch', pos: [TX + 6.5, 2.4, 18], target: [TX - 0.6, 6.6, 1], fov: 58 },
  { id: 'spire', name: 'Spire', pos: [TX + 24, 17, TZ + 12], target: [TX, 16, TZ - 4], fov: 44 },
];
