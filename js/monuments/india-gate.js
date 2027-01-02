import * as THREE from 'three';
import { tag } from '../anatomy.js';
import { detail } from '../detail.js';
import { stoneMaterials, RELIEF as C } from '../real/stone.js';
import { paintedMaterials } from '../real/stucco.js';
import { Mughal } from '../real/mughal.js';
import { box4 } from '../real/southern.js';
import { House, round, soffit, shifted, letters } from '../real/house.js';
import { addDetails, SITE } from '../details/india-gate.js';

// India Gate, the All-India War Memorial by Edwin Lutyens, 1921-31: 42 m high, its great arch 9.1 m wide. Drawn
// after photographs, from which the other measures are taken. +z is west, towards Kartavya Path; the canopy of
// 1936 stands to the east, brought nearer here than its true 150 m. Metres.
const PI = Math.PI, E = PI / 2, V = (x, y, z) => new THREE.Vector3(x, y, z), W = 14, D = 6.6, A1 = 4.55, YS = 17.6, A2 = 2.7, Y2 = 9.6, TOP = 25.5, CZ = -84;

export async function buildIndiaGate() {
  const low = detail.low, [S, P] = await Promise.all([stoneMaterials({ parallax: !low }), paintedMaterials()]), G = S.bharatpur, g = new THREE.Group(), f = new THREE.Group(); g.add(f);
  const part = (o, key, to = f) => { tag(o, key, { keep: true }); to.add(o); return o; }, B = {}, b = (k) => (B[k] = B[k] || new Mughal()), ink = new House();
  b('plinth').loft(box4(W * 2 + 1.6, D * 2 + 1.6), [{ y: 0, o: 0.5 }, { y: 0.35, o: 0.5 }, { y: 0.37, o: 0 }, { y: 0.9, o: 0 }]);
  const Y0 = 0.9, arch1 = round(A1, YS, low ? 20 : 40), arch2 = round(A2, Y2, low ? 16 : 28), w = b('piers'), band = (x0, x1, y, h, z, d) => { w.slab(x0, x1, y, y + h, z, d).slab(x0, x1, y + h, y + h * 1.35, z, d * 1.5); };
  for (const ry of [0, PI]) { // the two great faces
    w.at(0, 0, 0, ry); const z = D; w.pierced(-W + 0.5, W - 0.5, Y0, TOP, arch1, z); soffit(w, arch1, z, 0, Y0);
    for (const s of [-1, 1]) { const x0 = s > 0 ? 6.6 : -W, x1 = s > 0 ? W : -6.6, m = (x0 + x1) / 2; w.slab(x0, x1, Y0, TOP, z, 0.5); // the piers stand forward of the arch
      w.slab(x0 - 0.12, x1 + 0.12, Y0, 2.6, z + 0.5, 0.2); w.slab(m - 2.7, m + 2.7, 2.6, 11.6, z + 0.5, 0.22); w.slab(m - 2.5, m + 2.5, 12.9, 16.6, z + 0.5, 0.2).slab(m - 2.2, m + 2.2, 13.3, 16.2, z + 0.7, 0.06).slab(m - 2.6, m + 2.6, 16.6, 16.9, z + 0.5, 0.34).slab(m - 2.4, m + 2.4, 17.6, 19.7, z + 0.5, 0.18).slab(m - 2.6, m + 2.6, 19.7, 20.0, z + 0.5, 0.32); band(x0 - 0.15, x1 + 0.15, 11.8, 0.42, z + 0.5, 0.3); band(x0 - 0.1, x1 + 0.1, 17.0, 0.34, z + 0.5, 0.22);
      shifted(w, m, 22.2, z + 0.5, () => { w.m.multiply(new THREE.Matrix4().makeRotationX(E)); w.turned([[0, 0.26], [1.12, 0.26], [1.18, 0.2], [1.18, 0.1], [1.42, 0.1], [1.5, 0.14], [1.56, 0.06], [1.56, 0]].reverse(), { seg: low ? 32 : 72 }); }); }
    for (const s of [-1, 1]) { const x0 = s > 0 ? A1 : -6.6, x1 = s > 0 ? 6.6 : -A1; w.slab(x0, x1, YS - 0.55, YS - 0.15, z, 0.3).slab(x0, x1, YS - 0.15, YS, z, 0.42); } w.archivolt(arch1, YS, 0.7, z, 0.12); w.archivolt(round(A1 + 0.7, YS, low ? 20 : 40), YS, 0.16, z, 0.24); w.slab(-6.6, 6.6, TOP - 0.5, TOP, z, 0.54); w.block(0.95, 2.2, 0.5, 0, YS + A1 - 0.15, z + 0.2, { taper: -0.12 });
  }
  for (const ry of [E, -E]) { // the ends, with their smaller arches, closed at the foot by a wall that carries a great pine cone
    w.at(0, 0, 0, ry); const z = W; w.pierced(-D, D, Y0, TOP, arch2, z); soffit(w, arch2, z, A1, Y0); w.archivolt(arch2, Y2, 0.5, z, 0.12); w.block(0.7, 1.4, 0.4, 0, Y2 + A2 - 0.1, z + 0.15, { taper: -0.08 }); for (const s of [-1, 1]) { const x0 = s > 0 ? A2 : -D, x1 = s > 0 ? D : -A2; w.slab(x0, x1, Y2 - 0.45, Y2, z, 0.26).slab(x0 + 0.5 * (s > 0), x1 - 0.5 * (s < 0), Y0, 2.6, z, 0.2); } band(-D - 0.2, D + 0.2, 17.0, 0.34, z, 0.22); w.slab(-3.6, 3.6, 19.0, 23.4, z, 0.16).slab(-3.2, 3.2, 19.4, 23.0, z + 0.16, 0.06);
    w.slab(-A2, A2, Y0, 5.2, z - 1.6, 0.5).slab(-A2, A2, 5.2, 5.5, z - 1.7, 0.7); shifted(w, 0, 5.5, z - 1.4, () => { w.block(1.6, 0.35, 0.9); w.turned([[0.3, 0.35], [0.36, 0.55], [0.2, 0.7], [0.5, 0.95], [0.72, 1.4], [0.7, 1.9], [0.5, 2.5], [0.22, 2.95], [0, 3.1]], { seg: 48, ribs: 14, amp: 0.12 }); }); }
  // The coffers of the vault.
  if (!low) { const v = b('vault'); for (let i = 0; i < 9; i++) for (let k = 0; k < 7; k++) { const t = PI * (i + 1) / 10, z = -D + (k + 0.5) * (D * 2 / 7), r = A1 - 0.002; v.at(Math.cos(t) * r, YS + Math.sin(t) * r, z); v.m.multiply(new THREE.Matrix4().makeRotationZ(t + PI / 2)); v.block(1.12, 0.05, 1.5, 0, 0, 0).block(0.8, 0.09, 1.16, 0, 0, 0).block(0.3, 0.16, 0.42, 0, 0, 0); } }
  // Frieze of suns, the great cornice, and the attic in steps up to the bowl.
  { const q = box4(W * 2, D * 2 + 1.0), z = b('frieze'), c = b('cornice'); z.at().loft(q, [{ y: TOP, o: 0 }, { y: TOP + 0.02, o: 0.12 }, { y: TOP + 0.3, o: 0.12 }, { y: TOP + 0.32, o: 0.02 }, { y: TOP + 2.0, o: 0.02 }], { cap: false });
    const sun = (x, zz, ry) => { z.at(x, TOP + 0.45, zz, ry); const n = 9; for (let i = 0; i < n; i++) { const t = PI * (i + 0.5) / n, u = Math.cos(t), v = Math.sin(t); z.quad(V(u * 0.3 - v * 0.03, v * 0.3 - u * -0.03, 0.05), V(u * 0.3 + v * 0.03, v * 0.3 - u * 0.03, 0.05), V(u * 0.92 + v * 0.1, v * 1.25 - u * 0.1, 0.1), V(u * 0.92 - v * 0.1, v * 1.25 + u * 0.1, 0.1), null, 0, 1); } z.face([[-0.24, 0], [0.24, 0], [0.17, 0.17], [0, 0.24], [-0.17, 0.17]], 0.12); };
    for (const s of [0, 1]) { const ry = s * PI; for (let i = 0; i < 14; i++) sun((i - 6.5) * 2.0, (s ? -1 : 1) * (D + 0.54), ry); for (let i = 0; i < 7; i++) sun((s ? -1 : 1) * (W + 0.04), (i - 3) * 2.0, s ? -E : E); }
    c.loft(q, [{ y: TOP + 2.0, o: 0.02 }, { y: TOP + 2.02, o: 0.3 }, { y: TOP + 2.35, o: 0.34 }, { y: TOP + 2.37, o: 1.4 }, { y: TOP + 2.75, o: 1.5 }, { y: TOP + 2.95, o: 1.75 }, { y: TOP + 3.1, o: 1.75 }, { y: TOP + 3.25, o: 0.1 }]); const n = 34; for (const s of [-1, 1]) { for (let i = 0; i < n; i++) c.at((i - (n - 1) / 2) * 0.86, TOP + 2.03, s * (D + 0.5), s > 0 ? 0 : PI).block(0.44, 0.33, 1.1, 0, 0, 0.55); for (let i = 0; i < 16; i++) c.at(s * W, TOP + 2.03, (i - 7.5) * 0.86, s * E).block(0.44, 0.33, 1.1, 0, 0, 0.55); }
    const a = b('attic'), y = TOP + 3.2; a.at().loft(q, [{ y, o: -0.05 }, { y: y + 2.7, o: -0.05 }, { y: y + 2.72, o: -0.35 }]); a.loft(box4(26.6, D * 2 + 0.2), [{ y: y + 2.7, o: 0.12 }, { y: y + 3.0, o: 0.12 }, { y: y + 3.02, o: 0 }, { y: y + 4.9, o: 0 }]); a.loft(box4(21.8, D * 2 - 1.2), [{ y: y + 4.9, o: 0.1 }, { y: y + 5.15, o: 0.1 }, { y: y + 5.17, o: 0 }, { y: y + 9.9, o: 0 }]); a.loft(box4(11.6, 9.4), [{ y: y + 9.9, o: 0 }, { y: y + 10.6, o: 0 }]);
    const z1 = D - 0.6; for (const ry of [0, PI]) { a.at(0, 0, 0, ry).slab(-5.1, 5.1, y + 5.7, y + 7.9, z1, 0.16); for (const s of [-1, 1]) shifted(a, s * 6.4, y + 7.0, z1, () => { a.m.multiply(new THREE.Matrix4().makeRotationX(E)); a.turned([[1.2, 0], [1.2, 0.1], [1.08, 0.13], [0, 0.13]], { seg: low ? 28 : 60 }); });
      ink.at(0, 0, 0, ry).c('#6b452b'); letters(ink, 'INDIA', 0, y + 6.25, 1.15, z1 + 0.166, { gap: 0.62, w: 0.12 }); for (const [s, t] of [[-1, ['MCM', 'XIV']], [1, ['MCM', 'XIX']]]) t.forEach((q, i) => letters(ink, q, s * 6.4, y + 7.12 - i * 0.66, 0.46, z1 + 0.137, { w: 0.13 })); const L = ['TO THE DEAD OF THE INDIAN ARMIES WHO FELL AND ARE HONOURED', 'IN FRANCE AND FLANDERS MESOPOTAMIA AND PERSIA EAST AFRICA GALLIPOLI AND ELSEWHERE', 'IN THE NEAR AND THE FAR EAST AND IN SACRED MEMORY ALSO OF THOSE WHOSE NAMES ARE HERE', 'RECORDED AND WHO FELL IN INDIA OR THE NORTH WEST FRONTIER AND DURING THE THIRD AFGHAN WAR']; L.forEach((q, i) => letters(ink, q, 0, y + 4.32 - i * 0.42, 0.25, D + 0.106, { w: 0.12 })); }
    const bw = b('bowl'); bw.at(0, y + 10.6, 0).turned([[4.6, 0], [4.2, 0.25], [2.6, 0.9], [2.1, 1.25], [2.1, 1.55], [2.5, 1.7], [2.5, 1.95], [2.2, 1.95], [1.6, 1.6], [0, 1.4]], { seg: low ? 48 : 110 }); }
  for (const [k, o] of Object.entries(B)) part(o.mesh(G), k); part(ink.mesh(P.paint), 'letters');

  /* ---------- the canopy ---------- */
  { const c = new Mughal(), r = new Mughal(); r.at(0, 0, CZ).loft(box4(9.6, 9.6), [{ y: 0, o: 1.6 }, { y: 0.4, o: 1.6 }, { y: 0.42, o: 1.0 }, { y: 0.8, o: 1.0 }, { y: 0.82, o: 0.4 }, { y: 1.2, o: 0.4 }, { y: 1.22, o: 0 }, { y: 2.8, o: 0 }, { y: 2.82, o: 0.2 }, { y: 3.1, o: 0.2 }]);
    for (const x of [-1, 1]) for (const z of [-1, 1]) { c.at(x * 3.0, 0, CZ + z * 3.0).block(1.5, 0.7, 1.5, 0, 3.1, 0).lathe([[0.7, 3.8], [0.74, 4.0], [0.62, 4.15], [0.58, 4.25], [0.52, 11.2], [0.6, 11.3], [0.52, 11.4], [0.7, 11.75], [0.82, 11.95]], { seg: 32 }).block(1.8, 0.3, 1.8, 0, 11.95, 0).block(1.5, 0.6, 1.5, 0, 12.25, 0); }
    const Q = round(1.95, 12.85, 20); for (let k = 0; k < 4; k++) { const s = Math.sin(k * E), q = Math.cos(k * E); c.at(s * 3.0, 0, CZ + q * 3.0, k * E); shifted(c, 0, 0, 0.7, () => { c.pierced(-3.7, 3.7, 12.85, 15.6, Q); c.archivolt(Q, 12.85, 0.3, 0, 0.08); }); shifted(c, 0, 0, -0.7, () => { c.m.multiply(new THREE.Matrix4().makeRotationY(PI)); c.pierced(-2.3, 2.3, 12.85, 15.6, Q); }); soffit(c, Q, 0.7, -0.7); }
    c.at(0, 0, CZ).loft(box4(7.4, 7.4), [{ y: 15.6, o: 0 }, { y: 15.62, o: 0.2 }, { y: 15.9, o: 0.25 }, { y: 15.8, o: 1.3 }, { y: 15.95, o: 1.35 }, { y: 16.4, o: 0.2 }, { y: 16.42, o: 0 }, { y: 17.3, o: 0 }, { y: 17.32, o: 0.15 }, { y: 17.5, o: 0.15 }]); c.under(7.4, 7.4, 0, 15.62, 0); c.turned([[3.1, 17.5], [3.1, 18.3], [3.3, 18.4], [3.3, 18.6], [2.95, 18.7], [2.9, 19.4], [2.55, 20.4], [1.8, 21.3], [0.8, 21.8], [0.35, 21.9], [0.4, 22.1], [0.12, 22.4], [0, 22.9]], { seg: low ? 40 : 90 }); part(c.mesh(G), 'canopy'); part(r.mesh(S.redstone), 'canopy'); }
  await addDetails(g, { low, CZ });
  return { lifelike: true, site: SITE, north: [-1, 0], hour: 16.4, views: VIEWS, parts: NAMES, group: g, focus: f, frame: [-17, 0, -9, 17, 43, 9], view: [0.5, 0.05, 1], zoom: 1.0, target: [0, 20, 0], fog: 9, minElevation: 0.02 };
}
const NAMES = [
  { key: 'piers', kind: 'pier', name: 'Piers and arches', count: 1, at: [[10.3, 9, D, 16]], note: 'The great arch is 9.1 m wide. More than 13,000 names of soldiers are cut in the walls.' },
  { key: 'vault', kind: 'vault', name: 'Coffered vault', count: 1, at: [[0, 21, 0, 9]], note: 'The ceiling of the great arch, in sunk panels.' },
  { key: 'frieze', kind: 'frieze', name: 'Frieze of suns', count: 1, at: [[0, TOP + 1.2, D, 10]], note: 'Rising suns, for the British Empire of the day.' },
  { key: 'cornice', kind: 'cornice', name: 'Great cornice', count: 1, at: [[W, TOP + 2.8, D, 8]], note: 'It throws a deep shadow round the whole arch.' },
  { key: 'attic', kind: 'parapet', name: 'Stepped attic', count: 1, at: [[8, 33, D, 12]], note: 'The top draws in by steps.' },
  { key: 'letters', kind: 'inscription', name: 'Inscription', count: 1, at: [[0, 35.6, D, 9]], note: 'INDIA, with the years 1914 and 1919 in Roman numerals, over a dedication to the dead of the Indian armies.' },
  { key: 'bowl', kind: 'lamp', name: 'Bowl', count: 1, at: [[0, 41.4, 0, 7]], note: 'A shallow bowl, meant to burn oil on anniversaries.' },
  { key: 'plinth', kind: 'plinth', name: 'Base', count: 1, at: [[12, 0.5, D + 1, 6]], note: 'A low base of Bharatpur stone.' },
  { key: 'canopy', kind: 'canopy', name: 'Canopy', count: 1, at: [[0, 12, CZ, 20]], note: 'Raised in 1936 for a statue of George V, since removed. A statue of Subhas Chandra Bose has stood here since 2022.' },
  { key: 'netaji', kind: 'statue', name: 'Netaji Subhas Chandra Bose', count: 1, at: [[0, 8, CZ, 12]], note: 'Carved from one block of black granite, 8.5 m tall, saluting; unveiled in 2022.' },
];
const VIEWS = [
  { id: 'path', name: 'From Kartavya Path', pos: [3, 2, 62], target: [0, 19.4, 0], fov: 50 },
  { id: 'under', name: 'Under the arch', pos: [2.6, 2, 13], target: [-0.6, 17.5, -2], fov: 74 },
  { id: 'inscription', name: 'Inscription', pos: [5, 29, 30], target: [0, 33.4, 5], fov: 46 },
  { id: 'side', name: 'The end arch', pos: [38, 4, 14], target: [10, 13.5, 0], fov: 52 },
  { id: 'canopyview', name: 'Canopy', pos: [13, 3, CZ + 27], target: [0, 11, CZ], fov: 50 },
];
