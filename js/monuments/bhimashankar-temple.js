import * as THREE from 'three';
import { tag } from '../anatomy.js';
import { flag, M, at } from '../helpers.js';
import { detail } from '../detail.js';
import { loadBin } from '../real/load.js';
import { stoneMaterials, RELIEF as C } from '../real/stone.js';
import { Masonry, rathaPlan } from '../real/masonry.js';
import { paintedMaterials, Towers, loadDeities } from '../real/stucco.js';
import { box4, wall, gateBase } from '../real/southern.js';
import { Kalinga, mundi, FACES4, courses } from '../real/kalinga.js';
import { Mughal } from '../real/mughal.js';
import { addDetails, SITE } from '../details/bhimashankar-temple.js';

// Bhimashankar, in a wooded hollow of the Sahyadri: a many-cornered sanctum of dark basalt, of about the 13th
// century, whose spire of clustered spirelets and flat-roofed arcaded hall were given their form in the 18th by
// Nana Phadnavis. About 26 m long and 14 m wide. Before it the Nandi and two lamp towers, and to one side a
// small shrine of Shani with, between two pillars, the church bell that Chimaji Appa took from the Portuguese
// at Vasai in 1739. Drawn after photographs; heights, the layout of the court and which way it faces (here
// east, +z; north +x) are judged from them, not surveyed. Metres.
const PI = Math.PI, E = PI / 2, V = (x, y, z) => new THREE.Vector3(x, y, z), X = 17, Z0 = -18, Z1 = 33;
const SZ = -7, WT = 6.5, SH = 9.6; // the sanctum's middle, its walls' top, the spire's trunk
const STEPS = [[3.45, 3.45], [3.05, 3.85], [2.6, 4.2], [2.1, 4.5], [1.6, 4.75]];
const Y = 0.9, HX = 7, H0 = -1.6, H1 = 13.4, CAP = 2.95, BEAM = 5.15; // the hall: floor, half width, back, front, pillar heads, beam

// Turned stone, dressed smooth: without the joints of coursed walls.
const smooth = (g) => { g.setAttribute('cav', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count).fill(0.84), 1)); return g; };
// A ribbed spirelet, 1 high and 1 in radius, on its moulded foot, under a cushion and a pointed pot.
function spirelet(low, slim) {
  const n = new Masonry(0.0), seg = low ? 14 : 48, B = slim ? [[0.93, 0.13], [0.97, 0.28], [0.93, 0.45], [0.8, 0.61], [0.62, 0.73], [0.5, 0.79]] : [[0.92, 0.2], [0.98, 0.34], [0.95, 0.5], [0.82, 0.65], [0.62, 0.75], [0.5, 0.79]], y = B[0][1];
  n.turned([[0.84, 0], [1.0, y * 0.12], [1.0, y * 0.25], [0.86, y * 0.34], [0.86, y * 0.5], [1.02, y * 0.66], [1.02, y * 0.78], [0.88, y * 0.98]], { seg: low ? 10 : 22 }); n.turned(B, { seg, ribs: slim ? 16 : 12, amp: 0.09 });
  n.turned([[0.62, 0.785], [0.64, 0.81], [0.46, 0.82], [0.46, 0.862]], { seg: low ? 8 : 18 }).turned([[0.4, 0.835], [0.6, 0.85], [0.62, 0.868], [0.4, 0.885]], { seg, ribs: 14, amp: 0.12 }).turned([[0.34, 0.885], [0.4, 0.9], [0.24, 0.92], [0.28, 0.94], [0.12, 0.96], [0, 1]], { seg: low ? 6 : 14 }); return smooth(n.geometry());
}
// The lamp tower: a stout cone of stone blocks, a moulding round it, curved brackets with a cup on each.
function brackets(low, rows, r0, r1, h) {
  const n = new Mughal(), P = [[0, -0.02, 0.17], [0.26, -0.14, 0.14], [0.5, -0.08, 0.11], [0.62, 0.12, 0.09], [0.6, 0.26, 0.085]], w = r0 - r1, L = [[r0 + 0.3, 0], [r0 + 0.3, 0.3], [r0 + 0.05, 0.36], [r0 - w * 0.28, h * 0.28], [r0 - w * 0.28 + 0.16, h * 0.29], [r0 - w * 0.28 + 0.16, h * 0.315], [r0 - w * 0.33, h * 0.33]];
  for (let i = 0; i < 7; i++) { const t = 0.33 + 0.62 * i / 7, u = 0.33 + 0.62 * (i + 1) / 7, r = r0 - w * t, q = r0 - w * u; L.push([r, h * t], [q, h * u - 0.03], [q - 0.03, h * u - 0.025], [q - 0.03, h * u]); } L.push([r1 + 0.13, h * 0.96], [r1 + 0.13, h * 0.985], [r1 * 0.7, h], [0, h]); n.lathe(L, { sides: 14 }); n.worn = 0.03;
  for (let i = 0; i < rows; i++) for (let k = 0; k < 9; k++) { const t = (i + 0.7) / rows * 0.93, a = (k + (i % 2) / 2) * PI * 2 / 9, r = r0 - (r0 - r1) * t, y = h * t, u = 0.9 - 0.25 * t; n.at(Math.sin(a) * (r - 0.08), y, Math.cos(a) * (r - 0.08), a); const pt = (j, x, e) => { const [z, q, w] = P[j], A = P[Math.max(0, j - 1)], B = P[Math.min(4, j + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]); return V(x * w * u, (q + e * (B[0] - A[0]) / l * w) * u, (z - e * (B[1] - A[1]) / l * w) * u); };
    for (let j = 0; j < 4; j++) for (const [p, q] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) n.quad(pt(j, ...q), pt(j, ...p), pt(j + 1, ...p), pt(j + 1, ...q), null, 0, 1); n.turned([[0.07, 0.24], [0.16, 0.34], [0.16, 0.4], [0.1, 0.4]].map(([a, b]) => [a * u, b * u]), { x: 0, z: 0.6 * u, seg: 7 }); }
  return n.geometry();
}
// The other: eight-sided, tapering, in plain courses, with a dish on top.
function obelisk(low) { const n = new Mughal(), q = 0.41, pl = rathaPlan([[1, 1]]).flatMap(([x, z]) => (x * z > 0 ? [[x, z * q], [x * q, z]] : [[x * q, z], [x, z * q]])), o = (r, y) => ({ y, s: r }); void pl; const R = []; R.push([1.55, 0], [1.55, 0.35], [1.3, 0.4], [1.3, 0.75]); for (let i = 0; i < 9; i++) { const y = 0.8 + i * 0.6, r = 1.12 - i * 0.07; R.push([r, y], [r - 0.05, y + 0.55], [r - 0.09, y + 0.56], [r - 0.09, y + 0.6]); } R.push([0.62, 6.2], [0.62, 6.35], [0.36, 6.42], [0.36, 6.6], [0.56, 6.75], [0.56, 6.95], [0.4, 6.95], [0.4, 6.88], [0, 6.88]); n.lathe(R, { sides: 8 }); return n.geometry(); }

export async function buildBhimashankar() {
  const low = detail.low, [S, P, geos, hampi] = await Promise.all([stoneMaterials({ parallax: !low }), paintedMaterials(), loadDeities(), loadBin('hampi')]);
  const G = S.trap, g = new THREE.Group(), f = new THREE.Group(); g.add(f);
  const T = new Towers({ ...P, plain: G, plainPiece: G }, geos), K = new Kalinga({ T, low }), part = (o, key, to = f) => { if (key) tag(o, key, { keep: true }); to.add(o); return o; };

  /* ---------- the sanctum: plain coursed walls, one band of figures ---------- */
  const pl = rathaPlan(STEPS), sc = (k) => STEPS.map(([a, b]) => [a * k, b * k]);
  { const b = new Masonry(0.02); b.at(0, 0, SZ).loft(pl, [{ y: 0, o: 0.62 }, { y: 0.14, o: 0.62 }, { y: 0.3, o: 0.46 }, { y: 0.95, o: 0.44 }, { y: 1.08, o: 0.54 }, { y: 1.2, o: 0.54 }, { y: 1.22, o: 0.22 }, { y: 1.42, o: 0.2 }, { y: 1.56, o: 0.02 }, { y: 4.35, o: 0 }]); part(b.mesh(G), 'garbhagriha');
    const z = new Masonry(0.015); z.at(0, 0, SZ).loft(pl, [{ y: 4.35, o: 0 }, { y: 4.36, o: 0.05, r: { l: C.medallions } }, { y: 4.58, o: 0.05 }, { y: 4.59, o: 0.16 }, { y: 4.66, o: 0.16 }, { y: 4.67, o: 0.06, r: { l: C.couples, d: 0.12 } }, { y: 5.2, o: 0.06 }, { y: 5.21, o: 0.12 }, { y: 5.27, o: 0 }]); part(z.mesh(G), 'sculpture');
    b.i.length = 0; const c = new Masonry(0.02); c.at(0, 0, SZ).loft(pl, [{ y: 5.27, o: 0 }, { y: WT - 0.35, o: 0 }, { y: WT - 0.34, o: 0.16, r: { l: C.petals } }, { y: WT - 0.14, o: 0.2 }, { y: WT - 0.2, o: 0.62 }, { y: WT - 0.1, o: 0.68 }, { y: WT + 0.12, o: 0.3 }, { y: WT + 0.14, o: 0.1 }]);
    c.at(0, 0, (SZ + 4.7 + H0) / 2).block(7.4, WT + 0.05, H0 - SZ - 4.7 + 1.6, 0, 0, 0); c.block(7.9, 0.2, H0 - SZ - 4.7 + 2.0, 0, WT - 0.2, 0); for (const s of [-1, 1]) c.block(0.5, 1.7, H0 - SZ - 4.7 + 1.7, s * 3.45, WT, 0, { r: { l: C.shrines, tile: 1.7 }, all: true }).block(0.7, 0.2, H0 - SZ - 4.7 + 1.9, s * 3.45, WT + 1.7, 0); c.block(7.2, 1.7, 0.5, 0, WT, 1.0, { r: { l: C.shrines, tile: 1.7 } }).block(7.4, 0.2, 0.7, 0, WT + 1.7, 1.0); part(c.mesh(G), 'antarala');
    for (const a of [E, PI, -E]) { const u = Math.sin(a), v = Math.cos(a), d = 4.77; K.put('niche', 'sculpture', u * d, 1.62, SZ + v * d, [1.9, 2.6, 1.5], a); K.god('sculpture', a === PI ? 0 : a > 0 ? 1 : 3, u * (d + 0.12), 1.9, SZ + v * (d + 0.12), a, 1.05, true); } }

  /* ---------- the spire: a swelling trunk, tall spirelets up its faces, three tiers of small ones ---------- */
  { const n = new Masonry(0.02), y = WT + 0.1, seg = low ? 48 : 144; n.at(0, 0, SZ).turned([[3.25, y], [3.3, y + SH * 0.2], [3.18, y + SH * 0.4], [2.82, y + SH * 0.58], [2.25, y + SH * 0.74], [1.6, y + SH * 0.88], [1.12, y + SH * 0.97]].map((q) => [...q, 1]), { seg, ribs: 24, amp: 0.045 }); for (const [t, r] of [[0.5, 3.02], [0.965, 1.18]]) n.turned([[r - 0.05, y + SH * t], [r + 0.13, y + SH * t + 0.05], [r + 0.13, y + SH * t + 0.13], [r - 0.08, y + SH * t + 0.2]], { seg: low ? 24 : 64 }); { const o = n.mesh(G); smooth(o.geometry); part(o, 'shikhara'); }
    const c = new Masonry(0.01), q = y + SH * 0.97; c.at(0, 0, SZ).turned([[1.0, q], [0.92, q + 0.3], [1.0, q + 0.35]], { seg: 32 }).turned([[0.9, q + 0.3], [1.42, q + 0.42], [1.5, q + 0.56], [1.34, q + 0.72], [0.8, q + 0.8]], { seg: low ? 60 : 130, ribs: 30, amp: 0.1 }); { const o = c.mesh(G); smooth(o.geometry); part(o, 'amalaka'); }
    const k = new Masonry(0.01); k.at(0, 0, SZ).turned([[0.8, q + 0.78], [0.86, q + 0.9], [0.6, q + 1.02], [0.72, q + 1.12], [0.7, q + 1.24], [0.42, q + 1.36], [0.5, q + 1.5], [0.46, q + 1.72], [0.24, q + 1.86], [0.3, q + 1.96], [0.15, q + 2.12], [0.17, q + 2.24], [0.05, q + 2.45], [0, q + 2.9]], { seg: low ? 20 : 44 }); { const o = k.mesh(G); smooth(o.geometry); part(o, 'kalasha'); }
    [[1, 0, 2.55, 0.5], [0.875, 1.85, 2.4, 0.46], [0.755, 3.6, 2.2, 0.42]].forEach(([s, dy, h, r], t) => { const L = sc(s); for (const a of FACES4) { const u = Math.cos(a), w = Math.sin(a), at0 = (x, z, rr = r) => K.put('small', 'urus', x * u + z * w, y + dy, SZ - x * w + z * u, [rr, h, rr], a); L.forEach(([p, d], i) => { if (i === 4 && t === 0) return; const e = r * 0.92; if (i === 0) { at0(p - e, d - e, r * 1.12); return; } at0(p - e * 0.7, d - e); at0(-(p - e * 0.7), d - e); }); } });
    // Up each face: a balconied dormer with a god in it, and four tall spirelets, each higher and farther in.
    const m = new Masonry(0.015); for (const a of FACES4) { const u = Math.sin(a), v = Math.cos(a); if (a !== 0) { m.at(u * 4.0, 0, SZ + v * 4.0, a).block(2.9, 0.3, 1.7, 0, y, 0, { r: { l: C.petals }, all: true }).block(2.5, 1.35, 1.4, 0, y + 0.3, 0, { r: { l: C.shrines, tile: 1.35 }, all: true }).block(3.0, 0.22, 1.8, 0, y + 1.65, 0); K.put('niche', 'urus', u * 4.7, y + 0.35, SZ + v * 4.7, [1.5, 2.1, 0.9], a); K.god('urus', a === PI ? 2 : 4, u * 4.78, y + 0.55, SZ + v * 4.78, a, 0.85, false); }
      for (const [d, dy, h, r] of [[3.75, 1.85, 3.0, 0.68], [3.2, 0.3, 6.1, 0.92], [2.55, 0.3, 7.6, 1.05], [1.95, 0.3, 9.1, 1.12]]) K.put('tall', 'urus', u * d, y + dy, SZ + v * d, [r, h, r], a); } part(m.mesh(G), 'urus'); }
  const TIP = WT + 0.1 + SH * 0.97 + 2.9; { const p = new Masonry(0); p.at(1.2, 0, SZ - 0.5).turned([[0.05, TIP - 3.2], [0.045, TIP + 2.4], [0, TIP + 2.5]], { seg: 8 }); part(p.mesh(new THREE.MeshStandardMaterial({ color: '#57483a', roughness: 0.8 })), 'flag'); part(at(flag(2.4, M.saffron), 1.24, TIP, SZ - 0.5), 'flag'); }

  /* ---------- the hall: a flat roof on cusped arches between squat pillars ---------- */
  const A = new Mughal(), TH = 0.72, horse = (a, y, R, n = low ? 3 : 7) => { const cy = y + R * 0.52, L = 11, out = [], t0 = PI + Math.asin(0.52), t1 = -Math.asin(0.52); for (let c = 0; c < L; c++) for (let k = 0; k <= n; k++) { if (k === n && c < L - 1) continue; const t = t0 + (t1 - t0) * (c + k / n) / L, e = 1 - 0.085 * (1 - Math.sin(k / n * PI)); out.push([Math.cos(t) * a * 1.0 * e, cy + Math.sin(t) * R * e]); } return out; };
  const bay = (x, z, ry, W) => { const a = W / 2 - 0.52, R = Math.min(a, 1.5), Q = horse(a, CAP - 0.05, Math.min(R * 1.0, (BEAM - CAP - 0.16) / 1.52)), ft = Q[0]; for (const q of [0, PI]) { A.at(x, 0, z, ry + q); const m = A.m.clone(); A.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, TH / 2)); A.face([[-W / 2, CAP], [ft[0], CAP], ...Q.map(([u, v]) => [u, Math.max(v, CAP)]), [-ft[0], CAP], [W / 2, CAP], [W / 2, BEAM], [-W / 2, BEAM]]); A.archivolt(Q.map(([u, v]) => [u * 1.05, CAP + (v - CAP) * 1.04]), CAP, 0.12, 0, 0.05); if (W > 2.6) for (const s of [-1, 1]) A.slab(s * (W / 2 - 0.62) - 0.17, s * (W / 2 - 0.62) + 0.17, BEAM - 0.52, BEAM - 0.18, 0, 0.05, C.medallions); A.m = m; }
    A.at(x, 0, z, ry); for (let i = 0; i + 1 < Q.length; i++) A.quad(V(Q[i + 1][0], Q[i + 1][1], TH / 2), V(Q[i][0], Q[i][1], TH / 2), V(Q[i][0], Q[i][1], -TH / 2), V(Q[i + 1][0], Q[i + 1][1], -TH / 2), null, 0, 1); for (const s of [-1, 1]) A.under((W / 2 + ft[0]) , TH, s * (W / 2 - (W / 2 + ft[0]) / 2), CAP, 0);
    // An iron railing, painted red.
    I.at(x, 0, z, ry); if (Math.abs(x) < 0.1) return; for (const y of [0.12, 0.62, 1.12]) I.block(W - 0.8, 0.045, 0.045, 0, Y + y, 0); const n = Math.round((W - 0.8) / (low ? 0.34 : 0.17)); for (let i = 0; i <= n; i++) I.block(0.028, 1.12, 0.028, -(W - 0.8) / 2 + (W - 0.8) * i / n, Y, 0); };
  const I = new Masonry(0), xs = [-HX, -3.7, -1.95, 1.95, 3.7, HX], zs = [H0, 2.15, 5.9, 9.65, H1], pin = (x, z) => K.put('pier', 'pillars', x, Y, z, 1, 0);
  for (let i = 0; i < 5; i++) { bay((xs[i] + xs[i + 1]) / 2, H1, 0, xs[i + 1] - xs[i]); if (i < 4) for (const s of [-1, 1]) bay(s * HX, (zs[i] + zs[i + 1]) / 2, E, 3.75); } for (const x of xs) pin(x, H1); for (const z of zs) for (const s of [-1, 1]) if (z !== H1) pin(s * HX, z); for (const z of [2.15, 5.9, 9.65]) for (const s of [-1, 1]) pin(s * 2.4, z);
  part(A.mesh(G), 'mandapa'); I.mesh && part(I.mesh(new THREE.MeshStandardMaterial({ color: '#7a2c20', roughness: 0.55, metalness: 0.3 })), 'railing');
  { const L = H1 - H0, zc = (H0 + H1) / 2, b = new Masonry(0.02), q = box4(HX * 2, L); b.at(0, 0, zc).loft(q, [{ y: 0, o: 1.0 }, { y: 0.3, o: 1.0 }, { y: 0.32, o: 0.8 }, { y: 0.7, o: 0.8 }, { y: 0.72, o: 0.92 }, { y: Y, o: 0.9 }]); K.steps(b, 0, H1 + 0.85, 0, 3.6, Y); for (const s of [-1, 1]) K.steps(b, s * (HX + 0.85), 4.02, s * E, 2.6, Y); part(b.mesh(G), 'plinth');
    const r = new Masonry(0.02); r.at(0, 0, zc).loft(q, [{ y: BEAM - 0.05, o: TH / 2 + 0.02 }, { y: BEAM + 0.3, o: TH / 2 + 0.02 }, { y: BEAM + 0.31, o: TH / 2 + 0.1, r: { l: C.petals } }, { y: BEAM + 0.5, o: TH / 2 + 0.14 }, { y: BEAM + 0.46, o: 1.25 }, { y: BEAM + 0.64, o: 1.28 }, { y: BEAM + 0.78, o: 1.05 }, { y: BEAM + 0.86, o: -0.1 }]); r.under(HX * 2 - TH, L - TH, 0, BEAM, 0);
    for (const x of [-2.4, 2.4]) { r.block(0.7, 0.35, L - TH, x, BEAM - 0.35, 0); r.under(0.7, L - TH, x, BEAM - 0.35, 0); } for (const z of [2.15, 5.9, 9.65]) { r.block(HX * 2 - TH, 0.3, 0.6, 0, BEAM - 0.3, z - zc); r.under(HX * 2 - TH, 0.6, 0, BEAM - 0.3, z - zc); }
    r.at(0, 0, H0 + 0.35).block(HX * 2 - 0.4, BEAM - Y, 0.5, 0, Y, -0.6); part(r.mesh(G), 'roof'); K.door(r, 0, Y, H0 + 0.05, 0, 1.4, 2.5, 3, 0.18, 0.3);
    // A low parapet pierced with little balusters, a pot on each post.
    const t = new Masonry(0.015), py = BEAM + 0.84, run = (x0, z0, x1, z1, ry) => { const D = Math.hypot(x1 - x0, z1 - z0), n = Math.round(D / 2.4); t.at((x0 + x1) / 2, 0, (z0 + z1) / 2, ry).block(D, 0.16, 0.4, 0, py, 0).block(D, 0.14, 0.4, 0, py + 0.56, 0); const k = Math.round(D / (low ? 0.8 : 0.4)); for (let i = 0; i < k; i++) t.block(0.17, 0.4, 0.2, -D / 2 + (i + 0.5) * D / k, py + 0.16, 0); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; t.at(x, 0, z).block(0.5, 0.86, 0.5, 0, py, 0).block(0.62, 0.1, 0.62, 0, py + 0.86, 0).turned([[0.1, py + 0.96], [0.24, py + 1.04], [0.27, py + 1.16], [0.14, py + 1.3], [0.17, py + 1.35], [0, py + 1.56]], { seg: low ? 8 : 16 }); t.at((x0 + x1) / 2, 0, (z0 + z1) / 2, ry); } };
    run(-HX, H1 - 0.2, HX, H1 - 0.2, 0); for (const s of [-1, 1]) run(s * (HX - 0.1), H0 + 0.6, s * (HX - 0.1), H1 - 0.2, E); part(t.mesh(G), 'parapet'); part(at(flag(1.5, M.saffron), 3.4, py + 3.6, H1 - 0.4), 'flag'); const fp = new Masonry(0); fp.at(3.38, 0, H1 - 0.4).turned([[0.035, py], [0.03, py + 5.2], [0, py + 5.25]], { seg: 6 }); part(fp.mesh(new THREE.MeshStandardMaterial({ color: '#8b8a84', roughness: 0.6 })), 'flag'); }
  // The pillar: square and carved below, eight-sided bands, a spreading cushion, moulded shafts up to the beam.
  const pier = () => { const n = new Mughal(), h = CAP - Y; n.block(0.98, 0.24, 0.98); n.block(0.82, 0.72, 0.82, 0, 0.24, 0, { r: { l: C.medallions, tile: 0.72 }, all: true }); n.lathe([[0.44, 0.96], [0.5, 1.0], [0.42, 1.06], [0.42, 1.4], [0.5, 1.46], [0.5, 1.54], [0.42, 1.6]], { sides: 8 }).lathe([[0.42, 1.6], [0.6, h - 0.32], [0.62, h - 0.22], [0.56, h - 0.18]], { seg: 36 }); n.block(1.06, 0.18, 1.06, 0, h - 0.18, 0); n.under(1.06, 1.06, 0, h - 0.18, 0);
    const u = BEAM - CAP; for (const q of FACES4) { n.at(0, 0, 0, q); n.block(0.5, u - 0.3, 0.2, 0, h, 0.4).block(0.16, u - 0.3, 0.12, 0, h, 0.52); for (const s of [-1, 1]) n.block(0.12, u - 0.3, 0.12, s * 0.2, h, 0.48); n.block(0.9, 0.3, 0.32, 0, BEAM - Y - 0.3, 0.4, { r: { l: C.petals } }); n.under(0.9, 0.32, 0, BEAM - Y - 0.3, 0.4); } n.at().block(0.84, u, 0.84, 0, h, 0); return n.geometry(); };

  /* ---------- before the hall: the Nandi and the lamp towers ---------- */
  { const n = new Masonry(0.02); n.at(0, 0, 17.6).loft(rathaPlan([[1.0, 1.5], [0.7, 1.62]].map(([a, b]) => [a, b])), [{ y: 0, o: 0.3 }, { y: 0.22, o: 0.3 }, { y: 0.25, o: 0.1, r: { l: C.petals } }, { y: 0.6, o: 0.1 }, { y: 0.62, o: 0.22 }, { y: 0.8, o: 0.2 }]); part(n.mesh(G), 'nandi'); K.put('bull', 'nandi', 0, 0.8, 17.6, 0.36, PI); }
  K.put('lamps', 'deepmala', 9.6, 0, 18.6, 1, 0); K.put('obelisk', 'deepmala', -4.6, 0, 18.4, 1, PI / 8);

  /* ---------- the shrine of Shani, and the bell between two pillars before it ---------- */
  { const m = new Masonry(0.02), x = -10.6, z = 26.6, q = rathaPlan([[1.6, 1.6], [0.95, 1.78]]); m.at(x, 0, z).loft(q, [{ y: 0, o: 0.35 }, { y: 0.3, o: 0.35 }, { y: 0.33, o: 0.15 }, { y: 0.6, o: 0.17 }, { y: 0.62, o: 0 }, { y: 2.6, o: 0 }, ...courses(2.62, 3.1, 2, 0.05, 0.14), { y: 3.12, o: 0.45 }, { y: 3.22, o: 0.48 }, { y: 3.45, o: 0.1 }, { y: 3.55, o: 0 }]);
    for (const i of [-1, 1]) for (const j of [-1, 1]) K.put('small', 'shani', x + i * 1.2, 3.5, z + j * 1.2, [0.42, 1.7, 0.42], 0); for (const [d, r, h] of [[0.75, 0.62, 2.6]]) for (const a of FACES4) K.put('tall', 'shani', x + Math.sin(a) * d, 3.5, z + Math.cos(a) * d, [r, h, r], a); K.put('tall', 'shani', x, 3.5, z, [1.1, 4.4, 1.1], 0);
    for (const s of [-1, 1]) m.at(x + s * 0.62, 0.3, z - 1.85, PI).block(0.24, 2.1, 0.24, 0, 0, 0, { r: { l: C.scroll, tile: 0.24 }, all: true }); m.at(x, 2.4, z - 1.85, PI).block(1.8, 0.3, 0.4, 0, 0, 0, { r: { l: C.petals }, all: true }); part(m.mesh(G), 'shani'); K.opening(x, 0.35, z - 1.82, 1.0, 2.05, PI);
    const b = new Masonry(0.01), bz = 22.4; for (const s of [-1, 1]) { b.at(x + s * 1.3, 0, bz).block(1.05, 0.3, 1.05); for (let i = 0; i < 7; i++) b.block(0.74, 0.29, 0.74, 0, 0.3 + i * 0.31, 0).block(0.7, 0.03, 0.7, 0, 0.58 + i * 0.31, 0); b.block(0.72, 0.92, 0.72, 0, 2.46, 0, { r: { l: C.medallions, tile: 0.92 }, all: true }).block(0.86, 0.12, 0.86, 0, 3.38, 0).block(0.98, 0.1, 0.98, 0, 3.5, 0).block(0.8, 0.26, 0.8, 0, 3.6, 0, { taper: 0.26 }); b.under(0.98, 0.98, 0, 3.5, 0); } part(b.mesh(G), 'bell');
    // The bell itself: bronze, with a church bell's shoulder and flared lip, and a small cross on its side.
    const br = new THREE.MeshStandardMaterial({ color: '#6f6248', roughness: 0.48, metalness: 0.8, side: THREE.DoubleSide }), bl = new THREE.Group(), L = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), low ? 32 : 72), am = (geo, a, y, c) => { const o = new THREE.Mesh(geo, br); o.position.set(a, y, c); o.castShadow = o.receiveShadow = true; bl.add(o); };
    am(L([[0.62, 0], [0.66, 0.02], [0.65, 0.09], [0.6, 0.14], [0.6, 0.17], [0.55, 0.24], [0.49, 0.42], [0.45, 0.62], [0.46, 0.64], [0.46, 0.68], [0.43, 0.7], [0.42, 0.86], [0.43, 0.88], [0.43, 0.92], [0.4, 0.94], [0.33, 1.03], [0.2, 1.08], [0, 1.1]]), 0, 0, 0); am(L([[0, 0], [0.09, 0.03], [0.12, 0.12], [0.07, 0.2], [0.03, 0.24], [0.03, 0.9]]), 0, -0.05, 0); for (const a of [0, 1.05, 2.1]) am(new THREE.TorusGeometry(0.15, 0.035, 8, 20).rotateY(a), 0, 1.18, 0); am(new THREE.BoxGeometry(0.05, 0.24, 0.04), 0, 0.5, -0.485); am(new THREE.BoxGeometry(0.16, 0.05, 0.04), 0, 0.54, -0.48); am(new THREE.BoxGeometry(2.1, 0.09, 0.09), 0, 1.34, 0); bl.position.set(x, 1.85, bz); part(bl, 'bell'); }

  /* ---------- the court ---------- */
  const w = new Masonry(0.05), WH = 2.6; wall(w, 0, Z0, 0, X * 2 + 1, WH, 1.0); for (const s of [-1, 1]) { wall(w, s * X, (Z0 + Z1) / 2, E, Z1 - Z0, WH, 1.0); wall(w, s * (X + 3) / 2, Z1, 0, X - 3, WH, 1.0); } part(w.mesh(G), 'prakara');
  { const m = new Masonry(0.03); gateBase(m, 0, Z1, 0, 6.6, 3.0, 4.7, { pw: 2.3, ph: 3.3 }); const t = K.stepDome(m, 'gateway', 0, 4.7, Z1, box4(5.6, 2.6), 1.4, 5, { pots: false }); K.bell(m, 0, t - 0.03, Z1, 0.15); part(m.mesh(G), 'gateway'); const st = new Masonry(0.03), N = 36, rs = 0.17, tr = 0.36; for (let i = 0; i < N; i++) st.at(0, 0, Z1 + 4.5 + (i + 0.5) * tr).block(4.6, (i + 1) * rs, tr + 0.02); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const L = N * tr / 6; st.at(s * 2.6, 0, Z1 + 4.5 + (i + 0.5) * L).block(0.7, (i + 1) * N * rs / 6 + 0.55, L + 0.02).block(0.9, 0.14, L + 0.06, 0, (i + 1) * N * rs / 6 + 0.55, 0); } part(st.mesh(G), 'steps'); }

  const dark = new THREE.MeshStandardMaterial({ color: '#070606', roughness: 1 }); dark.userData.surface = 'real';
  const kinds = { small: [spirelet(low, false), G], tall: [spirelet(low, true), G], niche: [mundi('pidha', low), G], pier: [pier(), G], bull: [hampi[low ? 6 : 5], G], lamps: [brackets(low, 8, 1.95, 0.72, 7.4), G], obelisk: [obelisk(low), G] };
  T.flush((o, key) => part(o, key)); K.flush(kinds, part, dark); await addDetails(g, { low, X, Z0, Z1 });
  return { lifelike: true, site: SITE, north: [1, 0], hour: 8.4, declination: 23, views: VIEWS, parts: NAMES, group: g, focus: f, frame: [-9, 0, -12, 9, 20, 15], view: [1.15, 0.26, 1], zoom: 0.68, target: [0, 6.8, 1.5], fog: 12, minElevation: 0.02 };
}

const NAMES = [
  { key: 'shikhara', kind: 'shikhara', name: 'Spire', count: 1, at: [[0, 12, SZ, 15]], note: 'A swelling trunk over the sanctum, credited to Nana Phadnavis, minister of the Peshwas, in the 18th century.' },
  { key: 'urus', kind: 'urushringa', name: 'Clustered spirelets', count: 1, at: [[4, 9.4, SZ, 8], [0, 9.4, SZ - 4.4, 8]], note: 'Three tiers of small ribbed spires at the corners, and taller ones climbing each face.' },
  { key: 'amalaka', kind: 'amalaka', name: 'Amalaka', count: 1, at: [[0, 16.6, SZ, 5]], note: 'A ribbed cushion of stone under the pot.' },
  { key: 'kalasha', kind: 'kalasha', name: 'Kalasha', count: 1, at: [[0, 17.9, SZ, 4]], note: 'The stone pot at the very top.' },
  { key: 'flag', kind: 'flag', name: 'Flag', count: 1, at: [[2, 19.6, SZ, 5]], note: 'Saffron, for Shiva.' },
  { key: 'garbhagriha', kind: 'garbhagriha', name: 'Sanctum', count: 1, at: [[4.9, 3, SZ, 10]], note: 'The oldest part, of about the 13th century. Its many-cornered walls are plain; the linga stands below the level of the hall.' },
  { key: 'sculpture', kind: 'sculpture', name: 'Band of figures', count: 1, at: [[4.9, 4.9, SZ, 5], [0, 4.9, SZ - 4.9, 5]], note: 'One carved band runs round the walls, over a niche with a god on each side.' },
  { key: 'mandapa', kind: 'mandapa', name: 'Hall', count: 1, at: [[7.4, 4.2, 6, 12]], note: 'An 18th-century hall, open on three sides through cusped arches.' },
  { key: 'pillars', kind: 'column', name: 'Pillars', count: 1, at: [[HX, 2.4, H1, 5]], note: 'Short and stout, carved at the foot, with moulded shafts carried on up to the beam.' },
  { key: 'parapet', kind: 'parapet', name: 'Parapet', count: 1, at: [[3.7, 6.6, H1, 6]], note: 'Little balusters between posts, each with a stone pot.' },
  { key: 'nandi', kind: 'nandi', name: 'Nandi', count: 1, at: [[0, 1.6, 17.6, 5]], note: 'Shiva’s bull faces the sanctum.' },
  { key: 'bell', kind: 'bell', name: 'The Portuguese bell', count: 1, at: [[-10.6, 2.6, 22.4, 5]], note: 'A church bell. Chimaji Appa took it from the Portuguese at Vasai in 1739 and gave it to the temple.' },
  { key: 'shani', kind: 'shikhara', name: 'Shani shrine', count: 1, at: [[-10.6, 4.4, 26.6, 8]], note: 'A small shrine of Shani, the planet Saturn, behind the bell.' },
  { key: 'deepmala', kind: 'deepmala', name: 'Lamp towers', count: 2, at: [[9.6, 4, 18.6, 8], [-4.6, 4, 18.4, 7]], note: 'On festival nights a lamp burns in the cup of every bracket.' },
  { key: 'steps', kind: 'steps', name: 'Steps down to the temple', count: 1, at: [[0, 4, Z1 + 11, 12]], note: 'The temple lies in a hollow, and pilgrims come down to it by more than two hundred steps. The model shows the last thirty-six.' },
  { key: 'gateway', kind: 'gateway', name: 'Gate', count: 1, at: [[0, 3.6, Z1, 8]], note: 'The way into the court.' },
  { key: 'prakara', kind: 'prakara', name: 'Court wall', count: 1, at: [[X, 1.5, 6, 8]], note: 'A low wall round the paved court.' },
  { key: 'plinth', kind: 'plinth', name: 'Plinth', count: 1, at: [[HX, 0.6, 9, 5]], note: 'The hall’s floor stands about a metre above the court.' },
];
const VIEWS = [
  { id: 'spire', name: 'Spire', pos: [17, 9.5, -3.4], target: [0, 11, SZ], fov: 52 },
  { id: 'crown', name: 'Crown', pos: [10, 18, -3], target: [0, 15.4, SZ], fov: 46 },
  { id: 'walls', name: 'Sanctum walls', pos: [13, 2.8, -4.6], target: [2.4, 5, SZ - 0.6], fov: 56 },
  { id: 'arcade', name: 'The arcade', pos: [13.5, 2.3, 17], target: [3.4, 4.2, 5], fov: 58 },
  { id: 'lamps', name: 'Lamp tower', pos: [15.6, 2.2, 26.4], target: [8.6, 4.3, 17], fov: 52 },
  { id: 'bell', name: 'Portuguese bell', pos: [-6.6, 1.9, 18.4], target: [-11, 2.8, 23.4], fov: 54 },
  { id: 'court', name: 'The court', pos: [23, 15, 28], target: [0, 5, 4], fov: 50 },
  { id: 'steps', name: 'From the steps', pos: [0.6, 8.6, 54], target: [0, 6, 0], fov: 48 },
];
