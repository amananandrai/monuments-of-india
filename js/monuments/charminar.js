import * as THREE from 'three';
import { tag } from '../anatomy.js';
import { detail } from '../detail.js';
import { paintedMaterials } from '../real/stucco.js';
import { arch, cusped } from '../real/mughal.js';
import { box4 } from '../real/southern.js';
import { House, soffit, shifted, lattice, under } from '../real/house.js';
import { addDetails, SITE } from '../details/charminar.js';

// Charminar, built in 1591 by Muhammad Quli Qutb Shah: four great arches, 11 m wide, between four minarets, all in
// lime plaster over granite. Drawn after photographs, scaled to the minarets' 48.7 m (56 m is often quoted, but
// the photographs do not bear it out). +z is south; the mosque on the roof is on the west (-x). Metres.
const PI = Math.PI, E = PI / 2, V = (x, y, z) => new THREE.Vector3(x, y, z), N = 13.2, F = 12.2, HW = 11.2, Y0 = 0.5;
const LIME = '#b89b6c', PALE = '#c7ae82', DARK = '#1c1610', SHADE = '#977d54';

export async function buildCharminar() {
  const low = detail.low, P = await paintedMaterials(), g = new THREE.Group(), f = new THREE.Group(); g.add(f);
  const part = (o, key, to = f) => { tag(o, key, { keep: true }); to.add(o); return o; }, B = {}, b = (k) => (B[k] = B[k] || new House().c(LIME)), I = {}, inst = (geo, key, x, y, z, s = 1, ry = 0) => { const k = geo + '|' + key; (I[k] = I[k] || { geo, key, L: [] }).L.push(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(s, s, s))); };
  const SEG = low ? 24 : 48;
  // A gallery round a tower: n arches on radius r between y0 and y1, a dark passage behind.
  const ring = (key, x, z, r, y0, y1, n, ys, yt, wa) => { const t = b(key), w = 2 * r * Math.tan(PI / n); for (let k = 0; k < n; k++) { const q = (k + 0.5) * 2 * PI / n; t.c(LIME).at(x + Math.sin(q) * r, 0, z + Math.cos(q) * r, q); const A = arch(w * wa, ys, yt, low ? 5 : 9); t.pierced(-w / 2, w / 2, y0, y1, A); t.c(SHADE); soffit(t, A, 0, -0.4, y0 + 0.02); if (!low) { t.c(PALE).archivolt(A, ys, 0.09, 0, 0.05); t.slab(-w / 2, -w / 2 + 0.12, y0, y1, 0, 0.07); } } t.c(DARK).at(x, 0, z).turned([[r - 0.75, y0], [r - 0.75, y1]], { seg: 24 }); };
  // Merlons and petals run round a tower as instanced pieces.
  const crown = (geo, key, x, y, z, r, n, s) => { for (let k = 0; k < n; k++) { const q = k * 2 * PI / n; inst(geo, key, x + Math.sin(q) * r, y, z + Math.cos(q) * r, s, q); } };

  /* ---------- the four minarets ---------- */
  for (const x of [-N, N]) for (const z of [-N, N]) { const t = b('minarets'), L = (p, sides = 12) => t.at(x, 0, z).lathe(p, { sides }), T = (p, o) => t.at(x, 0, z).turned(p, { seg: SEG, ...o });
    t.c(LIME); L([[2.62, Y0], [2.62, 1.3], [2.48, 1.4], [2.42, 12.0], [2.5, 12.05], [2.5, 12.25], [2.42, 12.3], [2.42, 12.7]]); if (!low) for (let k = 0; k < 12; k++) { const q = k * PI / 6; t.c(PALE).at(x + Math.sin(q) * 2.42, 0, z + Math.cos(q) * 2.42, q).block(0.14, 11.2, 0.12, 0, 1.4, 0); }
    const flare = (y, r0, r1, h, key) => { t.c(PALE); T([[r0, y], [r0 + 0.12, y + h * 0.1], [r0 + 0.12, y + h * 0.22], [r0 + 0.04, y + h * 0.28], [r0 + 0.3 * (r1 - r0), y + h * 0.42], [r0 + 0.34 * (r1 - r0), y + h * 0.55], [r0 + 0.68 * (r1 - r0), y + h * 0.7], [r0 + 0.74 * (r1 - r0), y + h * 0.8], [r1, y + h * 0.92], [r1, y + h]], { ribs: 24, amp: 0.045 }); t.c(LIME); crown('petal', key, x, y + h - 0.02, z, r1 - 0.02, low ? 24 : 36, 1); };
    flare(12.7, 2.42, 3.5, 2.1, 'minarets');
    // The double gallery, level with the storeys of the square.
    t.c(PALE); T([[3.5, 14.8], [3.55, 14.85], [3.55, 15.6], [3.4, 15.65]]); ring('minarets', x, z, 3.3, 15.6, 18.0, 12, 16.7, 17.45, 0.3); t.c(PALE); T([[3.3, 18.0], [3.52, 18.05], [3.52, 18.3], [3.34, 18.4]]); ring('minarets', x, z, 3.3, 18.35, 20.7, 12, 19.4, 20.1, 0.3); t.c(PALE); T([[3.3, 20.7], [3.42, 20.75], [3.42, 21.5], [3.58, 21.6], [3.58, 21.85], [3.4, 21.9], [2.1, 21.95]]); if (!low) crown('diamond', 'minarets', x, 21.12, z, 3.44, 36, 1);
    t.c(LIME); L([[2.15, 21.9], [2.08, 22.0], [2.02, 27.2]]); flare(27.2, 2.02, 3.0, 1.9, 'minarets'); t.c(PALE); T([[3.0, 29.1], [3.04, 29.15], [3.04, 29.7], [2.9, 29.75]]); ring('minarets', x, z, 2.84, 29.7, 31.6, 12, 30.5, 31.2, 0.31); t.c(PALE); T([[2.84, 31.6], [3.02, 31.65], [3.02, 31.95], [1.95, 32.0]]); crown('merlon', 'minarets', x, 31.95, z, 2.92, low ? 24 : 40, 0.8);
    t.c(LIME); L([[1.92, 31.9], [1.84, 36.0]]); flare(36.0, 1.84, 2.55, 1.7, 'minarets'); t.c(PALE); T([[2.55, 37.7], [2.6, 37.75], [2.6, 38.2], [2.46, 38.25]]); ring('minarets', x, z, 2.42, 38.2, 39.7, 12, 38.85, 39.4, 0.31); t.c(PALE); T([[2.42, 39.7], [2.58, 39.75], [2.58, 40.0], [1.75, 40.05]]); crown('merlon', 'minarets', x, 40.0, z, 2.5, low ? 20 : 34, 0.75);
    ring('minarets', x, z, 1.78, 40.0, 42.3, 8, 41.3, 42.0, 0.24); t.c(PALE); T([[1.78, 42.3], [1.95, 42.4], [1.95, 42.6], [1.85, 42.7], [1.95, 43.0], [2.1, 43.3]], { ribs: 20, amp: 0.05 }); crown('petal', 'minarets', x, 43.25, z, 2.05, low ? 18 : 26, 0.9); const d = b('caps').c('#b9a57f').at(x, 0, z); d.turned([[1.9, 43.1], [2.08, 43.6], [2.1, 44.2], [1.95, 44.9], [1.6, 45.5], [1.05, 45.95], [0.45, 46.15], [0.25, 46.25]], { seg: low ? 40 : 90, ribs: 24, amp: 0.03 }); d.c('#b58a3a').turned([[0.25, 46.2], [0.34, 46.4], [0.12, 46.6], [0.28, 46.85], [0.3, 47.0], [0.1, 47.2], [0.2, 47.4], [0.07, 47.6], [0.13, 47.8], [0.03, 48.1], [0, 48.7]], { seg: 16 }); }

  /* ---------- the four fronts ---------- */
  const G = arch(6.0, 6.4, 12.4, low ? 14 : 28).map(([x, y]) => [x, y + (Math.abs(x) < 0.9 ? 0.5 * (1 - Math.abs(x) / 0.9) ** 1.5 : 0)]), In = arch(4.6, 5.6, 10.6, low ? 10 : 20);
  for (let k = 0; k < 4; k++) { const ry = k * E, w = b('fronts'), at = (h) => { w.at(0, 0, 0, ry); h(); }; at(() => {
    w.c(LIME).pierced(-HW, HW, Y0, 14.6, G, F); w.c(SHADE); soffit(w, G, F, F - 1.7, Y0); w.c(PALE).archivolt(G, Y0, 0.34, F, 0.1); w.archivolt(G.map(([x, y]) => [x * 1.075, 6.4 + (y - 6.4) * 1.07]), Y0, 0.1, F, 0.2); w.frame(-7.1, 7.1, Y0, 14.2, 0.16, 0.1, F); w.stroke([[-0.3, 13.0], [0, 13.5], [0.3, 13.0]], 0.2, F + 0.12); 
    // The inner arch, across the square within.
    w.c(LIME).pierced(-HW, HW, Y0, 14.6, In, F - 4.2); w.c(SHADE); soffit(w, In, F - 4.2, F - 5.4, Y0); w.c(PALE).archivolt(In, Y0, 0.24, F - 4.2, 0.08);
    // Their backs, seen from the square.
    shifted(w, 0, 0, 0, () => { w.m.multiply(new THREE.Matrix4().makeRotationY(PI)); w.c(LIME).pierced(-HW, HW, Y0, 14.6, In, -(F - 5.4)).pierced(-HW, HW, Y0, 14.6, G, -(F - 1.7)); });
    for (const s of [-1, 1]) shifted(w, s * 4.75, 12.1, F, () => { w.m.multiply(new THREE.Matrix4().makeRotationX(E)); w.c(PALE).turned([[0.82, 0], [0.82, 0.1], [0.66, 0.12], [0.6, 0.06], [0.5, 0.16], [0.2, 0.2], [0.14, 0.28], [0, 0.28]], { seg: low ? 24 : 60, ribs: 12, amp: 0.12 }); });
    // Beside the arch, one small window over another.
    for (const s of [-1, 1]) for (const [y, h, jali] of [[0.9, 2.0, 1], [4.4, 2.1, 1], [8.0, 1.9, 0], [11.4, 1.8, 0]]) shifted(w, s * 8.85, y, F, () => { const A = cusped(0.62, h * 0.62, h * 0.95, 5, 3); w.c(DARK).face([[-0.62, 0], [0.62, 0], ...A.slice().reverse()], 0.01); w.c(PALE).archivolt(A, 0, 0.13, 0, 0.12).frame(-0.98, 0.98, -0.2, h + 0.45, 0.1, 0.08); w.slab(-0.98, 0.98, h + 0.6, h + 0.72, 0, 0.12); if (jali) lattice(w.c(PALE), (u, v) => v < h * 0.62 || under(A)(u, v), -0.62, 0.62, 0, h * 0.95, low ? 0.31 : 0.2, 0.05, 0.05, true); }); for (const s of [-1, 1]) w.c(PALE).slab(s * 10.4 - 0.1, s * 10.4 + 0.1, Y0, 14.2, F, 0.09);
    // First gallery: a parapet on brackets, seven bays with a clock in the middle one.
    const u = b('gallery').at(0, 0, 0, ry); u.c(PALE).slab(-10.2, 10.2, 14.6, 14.85, F - 0.2, 0.9).slab(-10.2, 10.2, 14.85, 15.75, F + 0.45, 0.14).slab(-10.2, 10.2, 15.75, 15.95, F + 0.4, 0.3); u.c(SHADE).quad(V(-10.2, 14.85, F + 0.45), V(-10.2, 15.75, F + 0.45), V(10.2, 15.75, F + 0.45), V(10.2, 14.85, F + 0.45)); if (!low) for (let i = 0; i < 40; i++) inst('drop', 'gallery', Math.sin(ry) * (F + 0.6) + Math.cos(ry) * ((i - 19.5) * 0.5), 14.62, Math.cos(ry) * (F + 0.6) - Math.sin(ry) * ((i - 19.5) * 0.5), 1, ry);
    const bw = 20.0 / 7; for (let i = 0; i < 7; i++) shifted(u, (i - 3) * bw, 0, 0, () => { const A = arch(1.0, 17.3, 18.7, low ? 7 : 12); u.c(LIME).pierced(-bw / 2, bw / 2, 14.85, 20.0, A, F - 0.35); u.c(SHADE); soffit(u, A, F - 0.35, F - 1.2, 14.85); u.c(PALE).archivolt(A, 17.3, 0.13, F - 0.35, 0.08); for (const s of [-1, 1]) { u.slab(s > 0 ? 1.0 : -bw / 2, s > 0 ? bw / 2 : -1.0, 17.05, 17.25, F - 0.35, 0.14); u.slab(s * bw / 2 - 0.16, s * bw / 2 + 0.16, 14.85, 20.0, F - 0.35, 0.12); }
      if (i === 3) { shifted(u, 0, 17.7, F - 0.2, () => { u.m.multiply(new THREE.Matrix4().makeRotationX(E)); u.c('#2a2520').turned([[0.98, 0], [0.98, 0.16], [0.84, 0.2], [0.82, 0.12]], { seg: 40 }); u.c('#e8e2d2').turned([[0.84, 0.12], [0, 0.12]], { seg: 40 }); }); shifted(u, 0, 17.7, F - 0.06, () => { u.c('#1b1714'); for (let q = 0; q < 12; q++) { const t = q * PI / 6; u.stroke([[Math.sin(t) * 0.6, Math.cos(t) * 0.6], [Math.sin(t) * 0.76, Math.cos(t) * 0.76]], 0.06, 0); } u.stroke([[0, 0], [-0.3, 0.26]], 0.07, 0.01).stroke([[0, 0], [0.06, 0.62]], 0.05, 0.012); }); } });
    // The bracketed eave, a band of lozenges, the second gallery with its screens, and the pierced parapet.
    const e = b('eave').at(0, 0, 0, ry); for (let i = 0; i < (low ? 20 : 29); i++) { const x = (i / (low ? 19 : 28) - 0.5) * 19.4; e.c(PALE).block(0.2, 0.22, 0.45, x, 19.35, F - 0.12).block(0.2, 0.26, 0.8, x, 19.57, F + 0.05).block(0.26, 0.2, 1.05, x, 19.83, F + 0.18); } e.c(PALE).slab(-10.4, 10.4, 20.0, 20.2, F - 0.5, 1.4).slab(-10.2, 10.2, 20.2, 20.95, F - 0.4, 0.75).slab(-10.4, 10.4, 20.95, 21.2, F - 0.5, 1.2); e.c('#6d5a3c'); for (let i = 0; i < 34; i++) { const x = (i - 16.5) * 0.6; e.face([[x - 0.16, 20.58], [x, 20.36], [x + 0.16, 20.58], [x, 20.8]], F + 0.355); }
    const v = b('screens').at(0, 0, 0, ry), nb = 15, vw = 20.6 / nb; for (let i = 0; i < nb; i++) shifted(v, (i - 7) * vw, 0, 0, () => { const A = arch(0.42, 22.2, 22.75, low ? 4 : 7); v.c(LIME).pierced(-vw / 2, vw / 2, 21.2, 23.1, A, F - 0.8); v.c(SHADE); soffit(v, A, F - 0.8, F - 1.2, 21.3); v.c(PALE).archivolt(A, 21.3, 0.09, F - 0.8, 0.07); if (i % 3 !== 1) lattice(v, (a, y) => y < 22.2 || under(A)(a, y), -0.42, 0.42, 21.3, 22.75, low ? 0.28 : 0.17, 0.05, F - 0.86, true); });
    v.c(PALE).slab(-10.6, 10.6, 23.1, 23.3, F - 0.9, 0.6).slab(-10.4, 10.4, 23.3, 23.9, F - 1.0, 0.35).slab(-10.6, 10.6, 23.9, 24.1, F - 1.0, 0.6); const np = 14, pw = 20.8 / np; for (let i = 0; i < np; i++) shifted(v, (i - (np - 1) / 2) * pw, 0, 0, () => { for (const z of [F - 0.75]) { v.c(LIME).frame(-pw / 2, pw / 2, 24.1, 25.9, 0.24, 0.14, z - 0.14); lattice(v.c(PALE), () => true, -pw / 2 + 0.24, pw / 2 - 0.24, 24.34, 25.66, low ? 0.33 : 0.22, 0.07, z - 0.06, i % 2 === 0); } }); v.c(PALE).slab(-10.5, 10.5, 25.9, 26.15, F - 1.0, 0.4); shifted(v, 0, 0, 0, () => { v.m.multiply(new THREE.Matrix4().makeRotationY(PI)); for (let i = 0; i < np; i++) shifted(v, (i - (np - 1) / 2) * pw, 0, 0, () => { v.c(LIME).frame(-pw / 2, pw / 2, 24.1, 25.9, 0.24, 0.12, -(F - 0.75) + 0.02); }); });
  }); }
  // Walls behind the galleries, the floors, and the ceiling over the open square.
  { const m = b('fronts'); m.c(LIME).at(); for (const s of [0, 1, 2, 3]) { m.at(0, 0, 0, s * E).c('#4a3d2a').rect(-10, 10, 14.85, 20, F - 2.6); } m.at().c(SHADE); m.under(16, 16, 0, 14.0, 0); m.c(LIME).loft(box4(F * 2 - 1.8, F * 2 - 1.8), [{ y: 20.6, o: 0 }, { y: 23.2, o: 0 }]); m.c(PALE); for (let k = 0; k < 6; k++) m.at(0, 0, 0).turned([[6.4 - k * 1.05, 13.98 - (k % 2) * 0.03], [6.1 - k * 1.05, 13.9], [5.8 - k * 1.05, 13.98]].reverse(), { seg: 48 }); }

  /* ---------- the mosque on the roof ---------- */
  { const m = b('mosque'), X = -7.4, RY = 23.2; m.at(X, 0, 0, E); const L = 17; for (let i = 0; i < 5; i++) shifted(m, (i - 2) * L / 5, 0, 0, () => { const A = cusped(1.15, RY + 2.1, RY + 3.4, 7, 4); m.c(LIME).pierced(-L / 10, L / 10, RY, RY + 4.4, A, 2.4); m.c(SHADE); soffit(m, A, 2.4, 1.6, RY); m.c(PALE).archivolt(A, RY, 0.14, 2.4, 0.08); }); m.c('#3a2f20').rect(-L / 2, L / 2, RY, RY + 4.4, 0.6); m.at(X, 0, 0).c(LIME); m.block(4.6, 4.4, L, -0.2, RY, 0); m.c(PALE).block(5.6, 0.25, L + 1, 0.1, RY + 4.4, 0); m.c(LIME).block(5.0, 0.7, L + 0.4, 0, RY + 4.65, 0); for (let i = 0; i < 26; i++) inst('merlon', 'mosque', X + 2.45, RY + 5.35, (i - 12.5) * 0.66, 0.9, E);
    for (const z of [-1, 0, 1]) { m.at(X - 0.2, 0, z * 5.4).c('#b9a57f').turned([[1.8, RY + 5.3], [1.8, RY + 5.7], [2.0, RY + 6.0], [2.05, RY + 6.5], [1.85, RY + 7.1], [1.35, RY + 7.6], [0.6, RY + 7.95], [0.2, RY + 8.05], [0.26, RY + 8.3], [0.08, RY + 8.6], [0, RY + 9.1]], { seg: low ? 40 : 90, ribs: 18, amp: 0.09 }); } for (const z of [-1, 1]) { m.at(X + 2.4, 0, z * 8.4).c(PALE).turned([[0.42, RY], [0.4, RY + 5.5], [0.56, RY + 5.7], [0.56, RY + 5.9], [0.36, RY + 6.0], [0.34, RY + 7.2], [0.5, RY + 7.35], [0.52, RY + 7.7], [0.3, RY + 8.2], [0.05, RY + 8.5], [0, RY + 8.9]], { seg: 20 }); } }

  /* ---------- the floor: a low granite platform and a fountain under the arches ---------- */
  { const p = new House().c('#8f887c'); p.loft(box4(33, 33), [{ y: 0, o: 0.8 }, { y: 0.25, o: 0.8 }, { y: 0.26, o: 0.3 }, { y: Y0, o: 0.3 }]); p.c('#a59d90').lathe([[2.6, Y0], [2.6, 1.05], [2.3, 1.05], [2.3, 0.8], [0, 0.8]], { sides: 8 }).turned([[0.3, 0.8], [0.22, 1.5], [0.7, 1.7], [0.72, 1.8], [0, 1.78]], { seg: 24 }); part(p.mesh(P.paint), 'platform'); }

  const geo = { merlon: () => { const q = new House().c(PALE); q.face([[-0.24, 0], [0.24, 0], [0.24, 0.3], [0.1, 0.52], [0, 0.7], [-0.1, 0.52], [-0.24, 0.3]], 0.07); shifted(q, 0, 0, 0, () => { q.m.multiply(new THREE.Matrix4().makeRotationY(PI)); q.face([[-0.24, 0], [0.24, 0], [0.24, 0.3], [0.1, 0.52], [0, 0.7], [-0.1, 0.52], [-0.24, 0.3]], 0.07); }); return q.geometry(); }, petal: () => { const q = new House().c(PALE); q.face([[-0.24, 0], [0.24, 0], [0.22, -0.24], [0, -0.5], [-0.22, -0.24]], 0.06); return q.geometry(); }, diamond: () => { const q = new House().c('#6d5a3c'); q.face([[-0.17, 0], [0, -0.2], [0.17, 0], [0, 0.2]], 0.03); return q.geometry(); }, drop: () => { const q = new House().c(PALE); q.face([[-0.22, 0.24], [0.22, 0.24], [0.2, -0.05], [0, -0.42], [-0.2, -0.05]], 0.02); return q.geometry(); } };
  for (const [k, o] of Object.entries(B)) part(o.mesh(P.paint), k); for (const { geo: q, key, L } of Object.values(I)) { const o = new THREE.InstancedMesh(geo[q](), P.paint, L.length); L.forEach((m, i) => o.setMatrixAt(i, m)); o.castShadow = o.receiveShadow = true; part(o, key); }
  await addDetails(g, { low });
  return { lifelike: true, site: SITE, north: [0, -1], hour: 9, views: VIEWS, parts: NAMES, group: g, focus: f, frame: [-17, 0, -17, 17, 49, 17], view: [0.55, 0.1, 1], zoom: 0.95, target: [0, 24, 0], fog: 9, minElevation: 0.02 };
}
const NAMES = [
  { key: 'minarets', kind: 'minaret', name: 'Minarets', count: 4, at: [[N, 26, N, 15], [-N, 26, N, 15]], note: 'Each is ringed by four storeys of galleries. A stair of 149 steps winds up inside.' },
  { key: 'caps', kind: 'dome', name: 'Minaret domes', count: 4, at: [[N, 45, N, 8], [-N, 45, N, 8]], note: 'Small bulbous domes, held in a ring of petals.' },
  { key: 'fronts', kind: 'arch', name: 'Great arches', count: 4, at: [[0, 9, F, 16], [F, 9, 0, 16]], note: 'One to each point of the compass, about 11 m wide, over the crossing of the old city’s two main streets.' },
  { key: 'gallery', kind: 'arcade', name: 'First gallery', count: 1, at: [[0, 17.6, F, 12]], note: 'Seven bays on each side. The clocks were added in 1889.' },
  { key: 'eave', kind: 'chhajja', name: 'Bracketed eave', count: 1, at: [[6, 20.2, F, 7]], note: 'Close-set brackets under a band of lozenges.' },
  { key: 'screens', kind: 'jali', name: 'Second gallery and parapet', count: 1, at: [[-5, 23.8, F, 9]], note: 'Small arches filled with pierced screens, under a pierced parapet.' },
  { key: 'mosque', kind: 'mosque', name: 'Mosque', count: 1, at: [[-7.4, 28, 0, 13]], note: 'On the west side of the roof; the oldest mosque in the city.' },
  { key: 'platform', kind: 'plinth', name: 'Platform and fountain', count: 1, at: [[6, 0.6, 6, 10]], note: 'A low granite floor with a small fountain at the middle.' },
];
const VIEWS = [
  { id: 'street', name: 'From the street', pos: [2.5, 2, 62], target: [0, 22, 0], fov: 52 },
  { id: 'archway', name: 'Under the arch', pos: [3.4, 2, 24], target: [-0.6, 9.4, 4], fov: 68 },
  { id: 'galleries', name: 'Galleries', pos: [8, 19.5, 33], target: [1, 19.4, F], fov: 48 },
  { id: 'minaretview', name: 'Minaret', pos: [27, 35, 33], target: [N, 34, N], fov: 46 },
  { id: 'mosqueview', name: 'Roof and mosque', pos: [17, 37, 6], target: [-6, 26, 0], fov: 52 },
];
