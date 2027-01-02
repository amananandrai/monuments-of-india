import * as THREE from 'three';
import { tag } from '../anatomy.js';
import { sheet, surface, mat } from '../helpers.js';
import { detail } from '../detail.js';
import { stoneMaterials, RELIEF as C } from '../real/stone.js';
import { paintedMaterials } from '../real/stucco.js';
import { Mughal, arch } from '../real/mughal.js';
import { box4 } from '../real/southern.js';
import { House, soffit, shifted, lattice, under, letters } from '../real/house.js';
import { addDetails, SITE } from '../details/gateway-of-india.js';

// The Gateway of India, by George Wittet, 1913-24: 26 m to the tops of its turrets, in yellow Kharodi basalt, on
// the forms of 16th-century Gujarat. Drawn after photographs, from which the smaller measures and the depth are
// taken. +z faces the city (west), -z the harbour. Metres.
const PI = Math.PI, E = PI / 2, V = (x, y, z) => new THREE.Vector3(x, y, z), CX = 6.95, CZ = 7.6, WX = 18.2, WZ = 6.7, Y0 = 0.5, MID = 12.05, WT = 16.1;

export async function buildGateway() {
  const low = detail.low, [S, P] = await Promise.all([stoneMaterials({ parallax: !low }), paintedMaterials()]), G = S.kharodi, g = new THREE.Group(), f = new THREE.Group(); g.add(f);
  const part = (o, key, to = f) => { tag(o, key, { keep: true }); to.add(o); return o; }, B = {}, b = (k) => (B[k] = B[k] || new Mughal()), ink = new House(), dark = new House().c('#17120d');
  b('plinth').loft(box4(WX * 2, WZ * 2), [{ y: 0, o: 1.0 }, { y: 0.2, o: 1.0 }, { y: 0.22, o: 0.6 }, { y: Y0, o: 0.6 }]); b('plinth').loft(box4(CX * 2, CZ * 2), [{ y: 0, o: 1.2 }, { y: Y0, o: 1.2 }]);
  const bracket = (k, x, z, ry, y0, y1, d, w = 0.34) => { const h = y1 - y0, n = b(k); n.at(x, y0, z, ry); for (const [u, v, q] of [[0, 0.24, 0.16], [0.2, 0.46, 0.34], [0.42, 0.72, 0.62], [0.7, 1, 1]]) n.block(w, h * (v - u), d * q, 0, h * u, d * q / 2); n.block(w * 0.7, h * 0.16, w * 0.7, 0, -h * 0.12, d * 0.12); };
  const bands = (n, x0, x1, ys, z) => ys.forEach((y) => n.slab(x0, x1, y, y + 0.2, z, 0.05, C.scroll, { tile: 0.2 }));

  /* ---------- the wings ---------- */
  const NA = 2.35, big = arch(NA, 5.9, 9.15, low ? 8 : 14), dr = arch(0.95, 2.9, 4.05, low ? 6 : 10), lun = arch(1.95, 6.15, 8.55, low ? 8 : 14);
  const niche = (n, z) => { // an arch sunk in the wall: a lattice in its head, a screen with a door below
    n.pierced(-3.0, 3.0, Y0, 10.2, big, z); soffit(n, big, z, z - 0.6, Y0); n.archivolt(big, Y0, 0.24, z, 0.08, 0); n.frame(-2.95, 2.95, Y0, 10.1, 0.18, 0.08, z); const q = z - 0.6;
    n.face([[-NA, Y0], [NA, Y0], ...big.slice().reverse()], q, null, null, [[[-0.95, Y0 + 0.02], ...dr, [0.95, Y0 + 0.02]], lun, ...[-1, 1].map((s) => [[s * 1.35, 1.1], [s * 1.95, 1.1], [s * 1.95, 5.3], [s * 1.35, 5.3]])]); soffit(n, dr, q, q - 0.4, Y0); n.archivolt(dr, Y0, 0.14, q, 0.06); n.frame(-1.22, 1.22, Y0, 4.95, 0.12, 0.07, q); n.slab(-NA, NA, 5.55, 5.85, q, 0.1, C.scroll, { tile: 0.3 });
    lattice(n, under(lun), -1.95, 1.95, 6.15, 8.55, low ? 0.39 : 0.28, 0.075, q - 0.06); lattice(n, under(lun), -1.95, 1.95, 6.15, 8.55, 0.98, 0.15, q - 0.03); for (const s of [-1, 1]) lattice(n, () => true, s > 0 ? 1.35 : -1.95, s > 0 ? 1.95 : -1.35, 1.1, 5.3, 0.2, 0.05, q - 0.06, true);
    dark.m.copy(n.m); dark.rect(-2.2, 2.2, Y0, 9, q - 0.9); for (const s of [-1, 1]) shifted(n, s * 2.3, 9.35, z, () => { n.m.multiply(new THREE.Matrix4().makeRotationX(E)); n.turned([[0.24, 0], [0.24, 0.08], [0.12, 0.12], [0.1, 0.18], [0, 0.18]], { seg: 20, ribs: 8, amp: 0.15 }); }); };
  for (const s of [-1, 1]) {
    const n = b('wings'), Q = box4(WX - CX + 0.6, WZ * 2), cx = s * (WX + CX - 0.6) / 2;
    for (const ry of [0, PI]) { const q = ry ? -s : s, x0 = q > 0 ? CX - 0.6 : -WX, x1 = q > 0 ? WX : -CX + 0.6, m = q * 12.0; n.at(0, 0, 0, ry).rect(x0, m - 3.0, Y0, MID, WZ).rect(m + 3.0, x1, Y0, MID, WZ).rect(m - 3.0, m + 3.0, 10.2, MID, WZ); bands(n, m + (q > 0 ? 3 : -3 - (WX - 15)), m + (q > 0 ? 3 + (WX - 15) : -3), [2.4, 4.1, 5.8, 7.5, 9.2], WZ); shifted(n, m, 0, 0, () => niche(n, WZ)); }
    n.at(0, 0, 0, s * E); n.rect(-WZ, -3.0, Y0, MID, WX).rect(3.0, WZ, Y0, MID, WX).rect(-3.0, 3.0, 10.2, MID, WX); niche(n, WX); for (const t of [-1, 1]) bands(n, t > 0 ? 3.0 : -WZ, t > 0 ? WZ : -3.0, [2.4, 4.1, 5.8, 7.5, 9.2], WX);
    const e = b('eaves'); e.at(cx, 0, 0).loft(Q, [{ y: MID - 0.1, o: 0 }, { y: MID, o: 0.1 }, { y: MID + 0.02, o: 1.25 }, { y: MID + 0.2, o: 1.35 }, { y: MID + 0.42, o: 0.5 }, { y: MID + 0.5, o: 0 }]); for (let i = 0; i < 11; i++) for (const t of [-1, 1]) bracket('eaves', s * (8.6 + i * 0.92), t * WZ, t > 0 ? 0 : PI, 10.5, MID + 0.02, 1.15); for (let i = 0; i < 14; i++) bracket('eaves', s * WX, (i - 6.5) * 0.95, s * E, 10.5, MID + 0.02, 1.15);
    const p = b('parapet'); p.at(cx, 0, 0).loft(Q, [{ y: MID + 0.45, o: -0.15 }, { y: MID + 0.7, o: -0.15 }, { y: MID + 0.72, o: -0.3 }, { y: MID + 2.3, o: -0.3 }, { y: MID + 2.32, o: -0.1 }, { y: MID + 2.6, o: 0.05 }, { y: MID + 2.8, o: 0.05 }, { y: MID + 2.82, o: -0.3 }, { y: WT - 0.5, o: -0.3, }, { y: WT - 0.48, o: -0.2, r: { l: C.petals } }, { y: WT, o: -0.2 }]); for (const ry of [0, PI]) { const q = ry ? -s : s; p.at(0, 0, 0, ry).slab(q * 12 - 2.8, q * 12 + 2.8, MID + 1.0, MID + 2.1, WZ - 0.3, 0.1, C.medallions, { tile: 1.1 }); } p.at(0, 0, 0, s * E).slab(-3, 3, MID + 1.0, MID + 2.1, WX - 0.3, 0.1, C.medallions, { tile: 1.1 });
  }
  /* ---------- the middle: the great arch, a hall right through, and the inscription over it ---------- */
  const a = 4.05, gr = arch(a, 5.9, 11.0, low ? 12 : 24), inner = arch(3.45, 5.7, 10.2, low ? 12 : 24), n = b('arch');
  for (const ry of [0, PI]) { n.at(0, 0, 0, ry).pierced(-CX, CX, Y0, MID + 0.6, gr, CZ); soffit(n, gr, CZ, CZ - 1.2, Y0); shifted(n, 0, 0, 0, () => { n.face([[-a, Y0], [-3.45, Y0], ...inner, [3.45, Y0], [a, Y0], ...gr.slice().reverse()], CZ - 1.2); }); soffit(n, inner, CZ - 1.2, 0, Y0); n.archivolt(gr, Y0, 0.42, CZ, 0.1, C.scroll); n.archivolt(gr.map(([x, y]) => [x * 1.105, 5.9 + (y - 5.9) * 1.09]), Y0, 0.12, CZ, 0.17); for (const s of [-1, 1]) { n.slab(s > 0 ? a : -CX, s > 0 ? CX : -a, 5.65, 5.9, CZ, 0.16); n.slab(s * 4.95 - 0.12, s * 4.95 + 0.12, Y0, MID, CZ, 0.1, C.scroll, { vert: true }); shifted(n, s * 3.6, 11.3, CZ, () => { n.m.multiply(new THREE.Matrix4().makeRotationX(E)); n.turned([[0.36, 0], [0.36, 0.12], [0.2, 0.18], [0.14, 0.26], [0, 0.26]], { seg: 24, ribs: 10, amp: 0.15 }); }); }
    n.slab(-CX, CX, MID + 0.2, MID + 0.6, CZ, 0.12, C.scroll, { tile: 0.4 }); }
  { const c = b('balcony'), Q = box4(CX * 2, CZ * 2); c.at().loft(Q, [{ y: MID + 0.6, o: 0 }, { y: 15.3, o: 0 }, { y: 15.32, o: 0.15 }, { y: 15.5, o: 0.2 }, { y: 15.52, o: 1.2 }, { y: 15.72, o: 1.3 }, { y: 15.95, o: 0.6 }, { y: 16.1, o: 0.05 }]); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const x = (i - 3.5) * 1.28; bracket('balcony', x, s * CZ, s > 0 ? 0 : PI, 13.0, 15.52, 1.15, 0.38); if (i < 7) c.at(x + 0.64, 13.3, s * CZ, s > 0 ? 0 : PI).slab(-0.36, 0.36, 0, 1.7, 0, 0.05, C.medallions, { tile: 0.85 }); }
    const u = b('attic'); u.at().loft(Q, [{ y: 16.05, o: -0.25 }, { y: 16.35, o: -0.25 }, { y: 16.37, o: -0.4 }, { y: 19.2, o: -0.4 }, { y: 19.22, o: -0.2 }, { y: 19.5, o: -0.05 }, { y: 19.72, o: -0.05 }, { y: 19.74, o: -0.35 }, { y: 20.0, o: -0.35, r: { l: C.petals } }, { y: 20.7, o: -0.3 }]); for (const s of [0, PI]) { u.at(0, 0, 0, s).frame(-4.9, 4.9, 16.5, 19.1, 0.14, 0.08, CZ - 0.4); ink.at(0, 0, 0, s).c('#4a3823'); ['ERECTED TO COMMEMORATE THE LANDING', 'IN INDIA OF THEIR IMPERIAL MAJESTIES', 'KING GEORGE V AND QUEEN MARY', 'ON THE SECOND OF DECEMBER MCMXI'].forEach((t, i) => letters(ink, t, 0, 18.35 - i * 0.54, 0.34, CZ - 0.394, { fit: 9.1, w: 0.14 })); }
    if (!low) for (const s of [-1, 1]) u.at(0, 0, s * (CZ - 0.4)).kanguras(-CX + 1.8, CX - 1.8, 20.7, 0.5, 0.45, 0.25); }
  // The turrets at its corners.
  for (const x of [-CX, CX]) for (const z of [-CZ, CZ]) { const t = b('turrets'), L = (p) => t.lathe(p, { sides: 8 }); t.at(x, 0, z);
    L([[2.3, Y0], [2.3, 1.0], [2.15, 1.05], [2.15, 1.5, C.petals], [2.1, 1.9], [2.0, 1.95], [2.0, 2.6, C.scroll], [1.95, 2.95], [1.72, 3.0], [1.68, 4.4], [1.76, 4.45], [1.76, 4.65], [1.68, 4.7], [1.66, 7.2], [1.74, 7.25], [1.74, 7.45], [1.66, 7.5], [1.64, 9.8], [1.72, 9.85], [1.72, 10.05], [1.64, 10.1], [1.62, 10.9]]); L([[1.62, 10.9], [1.8, 11.0, C.petals], [1.85, 11.5], [1.75, 11.55, C.medallions], [1.8, 12.1], [2.3, 12.2], [2.36, 12.42], [1.95, 12.6], [1.68, 12.7], [1.66, 13.1, C.dancers], [1.66, 14.3], [1.8, 14.35, C.petals], [2.0, 14.9], [1.9, 15.0], [2.0, 15.4], [2.35, 15.5], [2.42, 15.72], [2.0, 15.95], [1.62, 16.1], [1.55, 16.2], [1.5, 18.6], [1.58, 18.65], [1.58, 18.85], [1.5, 18.9], [1.5, 19.5]]);
    L([[1.5, 19.5], [1.65, 19.6, C.petals], [1.85, 20.0], [1.95, 20.05], [1.95, 20.25], [1.55, 20.5], [1.42, 20.55], [1.38, 23.0]]); for (let k = 0; k < 8; k++) { const q = k * PI / 4, r = 1.38 * Math.cos(PI / 8); t.at(x + Math.sin(q) * r, 0, z + Math.cos(q) * r, q); const W = arch(0.26, 21.9, 22.4, 5); t.archivolt(W, 21.0, 0.09, 0, 0.1); dark.m.copy(t.m); dark.face([[-0.26, 21.0], [0.26, 21.0], ...W.slice().reverse()], 0.035); if (!low) lattice(t, (u, v) => v < 21.9 || under(W)(u, v), -0.26, 0.26, 21.0, 22.4, 0.13, 0.035, 0.05); t.slab(-0.5, 0.5, 20.62, 20.8, 0, 0.07); }
    t.at(x, 0, z); L([[1.38, 23.0], [1.5, 23.05, C.petals], [1.55, 23.35], [1.9, 23.4], [1.95, 23.55], [1.5, 23.75]]); const R = []; for (let i = 0; i < 6; i++) { const y = 23.75 + i * 0.3, r = 1.5 * Math.sqrt(1 - ((i / 6.6) ** 1.8)); R.push([r + 0.06, y], [r + 0.08, y + 0.1], [r - 0.06, y + 0.16]); } t.turned([...R, [0.5, 25.4], [0.34, 25.5]], { seg: low ? 40 : 96, ribs: 16, amp: 0.05 }); t.turned([[0.34, 25.5], [0.42, 25.62], [0.2, 25.72], [0.26, 25.85], [0.08, 25.95], [0, 26.3]], { seg: 16 }); }
  { const d = b('dome'); d.at().turned([[6.2, 20.4], [6.0, 21.0], [5.2, 21.9], [3.6, 22.8], [1.6, 23.3], [0.4, 23.4], [0.5, 23.6], [0, 24.1]], { seg: low ? 48 : 110 }); const m = new House().c('#b9b6ac'); m.at(0, 0, 3.4).turned([[0.07, 20], [0.05, 28.2], [0, 28.3]], { seg: 8 }); part(m.mesh(P.paint), 'dome'); }
  // The side walls and floor of the hall, with a blind arch on each.
  for (const s of [-1, 1]) { const h = b('arch'); h.at(s * 3.45, 0, 0, -s * E); const q = arch(2.4, 4.9, 7.4, 12); h.archivolt(q, Y0, 0.24, 0, 0.12); h.frame(-3.1, 3.1, Y0, 5.6, 0.12, 0.05, 0); dark.m.copy(h.m); dark.face([[-2.4, Y0], [2.4, Y0], [2.4, 4.9], [-2.4, 4.9]], 0.02); lattice(h, () => true, -2.4, 2.4, Y0, 4.9, low ? 0.4 : 0.24, 0.06, 0.05, true); }
  for (const [k, o] of Object.entries(B)) part(o.mesh(G), k); part(ink.mesh(P.paint), 'inscription'); { const bk = new THREE.MeshStandardMaterial({ color: '#0e0b08', roughness: 1 }); bk.userData.surface = 'real'; const o = dark.mesh(bk); o.castShadow = false; part(o, 'wings'); }

  /* ---------- the bund: a paved square, the sea wall and the harbour ---------- */
  const sea = surface(mat('#3f5c5c', 0.12, 0, { envMapIntensity: 0.9 }), 'water'); sea.userData.wave = [6, 0.6, 0.05]; g.add(sheet(2600, 1300, sea, 0, 0.12, -678));
  { const q = new Mughal(); q.at(0, 0, -26.5).block(190, 0.9, 1.0); for (let i = 0; i < 6; i++) q.at(0, 0, -27.3 - i * 0.45).block(26, 0.8 - i * 0.12, 0.46); const o = q.mesh(S.trap); part(o, 'quay'); }
  await addDetails(g, { low });
  return { lifelike: true, site: SITE, north: [-1, 0], hour: 16.3, views: VIEWS, parts: NAMES, group: g, focus: f, frame: [-20, 0, -9, 20, 27, 9], view: [0.42, 0.08, 1], zoom: 0.9, target: [0, 11.6, 0], fog: 9, minElevation: 0.02 };
}
const NAMES = [
  { key: 'arch', kind: 'arch', name: 'Great arch', count: 1, at: [[0, 8, CZ, 14]], note: 'A pointed arch in the manner of 16th-century Gujarat, opening on the harbour. The last British troops left India through it in 1948.' },
  { key: 'inscription', kind: 'inscription', name: 'Inscription', count: 1, at: [[0, 17.9, CZ, 8]], note: 'It records the landing of George V and Queen Mary on 2 December 1911.' },
  { key: 'turrets', kind: 'turret', name: 'Turrets', count: 4, at: [[CX, 20, CZ, 9], [-CX, 20, CZ, 9]], note: 'Eight-sided, banded with carving, each under a ribbed cap.' },
  { key: 'balcony', kind: 'balcony', name: 'Bracketed ledge', count: 1, at: [[0, 14.6, CZ + 0.8, 8]], note: 'Heavy brackets carry a ledge over the arch.' },
  { key: 'attic', kind: 'parapet', name: 'Attic', count: 1, at: [[4.6, 20.4, CZ, 6]], note: 'The upper storey, with the inscription on both faces.' },
  { key: 'wings', kind: 'jali', name: 'Side arches and screens', count: 1, at: [[12, 5.6, WZ, 9]], note: 'Pierced stone screens fill the smaller arches.' },
  { key: 'eaves', kind: 'chhajja', name: 'Eaves', count: 1, at: [[15, 12, WZ + 1, 7]], note: 'Broad stone eaves on brackets run round both wings.' },
  { key: 'parapet', kind: 'parapet', name: 'Parapet', count: 1, at: [[14, 14.6, WZ, 7]], note: 'With a carved panel on each side.' },
  { key: 'dome', kind: 'dome', name: 'Dome', count: 1, at: [[0, 22.8, 0, 12]], note: 'A low dome over the hall. From the square the parapet hides it.' },
  { key: 'plinth', kind: 'plinth', name: 'Base', count: 1, at: [[16, 0.4, WZ, 6]], note: 'Two low steps.' },
  { key: 'shivaji', kind: 'statue', name: 'Shivaji statue', count: 1, at: [[0, 6, 52, 14]], note: 'Chhatrapati Shivaji on a prancing horse, in bronze; unveiled in 1961 in the garden facing the arch.' },
  { key: 'quay', kind: 'steps', name: 'Sea wall and steps', count: 1, at: [[0, 0.6, -27, 9]], note: 'Boats for Elephanta leave from here.' },
];
const VIEWS = [
  { id: 'square', name: 'From the square', pos: [2, 1.9, 46], target: [0, 11.6, 0], fov: 50 },
  { id: 'through', name: 'Through the arch', pos: [1.6, 1.9, 19], target: [-0.3, 6.4, 0], fov: 66 },
  { id: 'screens', name: 'Pierced screens', pos: [15.4, 3.2, 18.5], target: [11.6, 6.0, WZ], fov: 54 },
  { id: 'turret', name: 'Turret', pos: [15.5, 20.5, 19.5], target: [CX, 20.4, CZ], fov: 40 },
  { id: 'inscribed', name: 'Inscription', pos: [2.4, 15.8, 22], target: [0, 17, CZ], fov: 42 },
  { id: 'harbour', name: 'From the harbour', pos: [-22, 6, -48], target: [0, 10.6, 0], fov: 46 },
];
