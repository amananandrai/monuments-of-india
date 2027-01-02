import * as THREE from 'three';
import { tag } from '../anatomy.js';
import { rng } from '../helpers.js';
import { detail } from '../detail.js';
import { loadBin } from '../real/load.js';
import { stoneMaterials, RELIEF as C } from '../real/stone.js';
import { Masonry, rubbleGeometry } from '../real/masonry.js';
import { paintedMaterials, Painted, Towers, loadDeities, BRICK, CREAM } from '../real/stucco.js';
import { box4, many, plainPillar, compositePillar, hallBuilder, closedHall, gateBase, wall, plinth } from '../real/southern.js';
import { dwajasthambha } from '../parts/temples.js';
import { addDetails, SITE } from '../details/lepakshi-temple.js';

// The Veerabhadra temple at Lepakshi, of the 1530s, on a low hill of granite. It faces north, here +z, so
// east is -x. Within the inner wall the painted dance hall leads to the closed hall and the sanctum; in the
// outer court stand the Nagalinga (east) and the unfinished marriage hall (south-west); the great
// Nandi lies by the road to the north. Metres. The plan follows the temple's published layout, not a survey.
const IX = 21, IZ0 = -36, IZ1 = 27, OX = 50, OZ0 = -52, OZ1 = 48, HZ = 6, PH = 1.3, HH = 4.7;
export const NAGA = [-31.5, -20], NANDI = [16, 128];

export async function buildLepakshi() {
  const low = detail.low, [S, P, geos, B] = await Promise.all([stoneMaterials({ parallax: !low }), paintedMaterials(), loadDeities(), loadBin('hampi')]);
  const G = S.brown, g = new THREE.Group(), f = new THREE.Group(), T = new Towers(P, geos), Rn = rng(5), PI = Math.PI, H = hallBuilder({ T, low, seed: 3, tones: CREAM }), { hall } = H; g.add(f);
  const part = (o, key, to = f) => { if (key) tag(o, key, { keep: true }); to.add(o); return o; }, fig = (n) => geos[(low ? 8 : 0) + n];

  /* ---------- the dance hall, its carved pillars, and the one that hangs ---------- */
  const m = new Masonry(0.025), step = 2.75, cols = 8, rows = 10, hang = [1, 8];
  const [W, D] = hall(m, 0, HZ, { cols, rows, step, h: HH, ph: PH, clear: [1, 2], every: 0, deep: 1.9, key: 'natya', sides: [0], w: 4, skip: (i, j) => i === hang[0] && j === hang[1] });
  const hx = (hang[0] - (cols - 1) / 2) * step, hz = HZ + (hang[1] - (rows - 1) / 2) * step;
  part(many(compositePillar(low), G, [[hx, PH + 0.035, hz, [HH * 0.92, HH - 0.035, HH * 0.92]]]), 'hanging');
  // Dancers, drummers and gods, nearly life-size, carved on the pillars round the open middle, facing into it.
  { const l = new Map(), put = (n, x, z, a, s) => { l.has(n) || l.set(n, []); l.get(n).push([x + Math.sin(a) * 0.62, PH + 0.42, z + Math.cos(a) * 0.62, s, a]); }; let k = 0;
    for (const j of [2, 3, 4, 5, 6, 7]) for (const i of [2, 5]) put([4, 6, 1, 6, 4, 5][k++ % 6], (i - 3.5) * step, HZ + (j - 4.5) * step, i === 2 ? PI / 2 : -PI / 2, 0.98);
    for (const i of [3, 4]) { put(4, (i - 3.5) * step, HZ + (2 - 4.5) * step, 0, 0.98); put(6, (i - 3.5) * step, HZ + (7 - 4.5) * step, PI, 0.98); }
    for (const [n, list] of l) part(many(fig(n), G, list), 'dancers'); }
  // The ceilings: murals of processions, gods and hunting scenes between the beams, on red earth.
  { const b = new Painted(0.0), y = PH + HH - 0.025, bg = ['#6d2a1a', '#7a3520', '#5e2416', '#74401f'], L = [C.dancers, C.march, C.couples, C.scroll, C.elephants, C.medallions]; b.at(0, 0, HZ);
    for (let i = 0; i < cols - 1; i++) { const x0 = (i - (cols - 1) / 2) * step + 0.24, x1 = x0 + step - 0.48; for (let j = 0; j < rows - 1; j++) { const z0 = (j - (rows - 1) / 2) * step + 0.24, z1 = z0 + step - 0.48, n = i === 3 ? 2 : 3; for (let q = 0; q < n; q++) { const a = z0 + (z1 - z0) * q / n, c = z0 + (z1 - z0) * (q + 1) / n, h = c - a; b.colour(bg[(i * 3 + q + (i === 3 ? 0 : j)) % 4]); const V = (x, z) => new THREE.Vector3(x, y, z); b.quad(V(x0, a), V(x1, a), V(x1, c), V(x0, c), { l: L[(i * 2 + q + (i === 3 ? j >> 1 : j)) % 6], h, d: 0 }, Math.max(1, Math.round((x1 - x0) / h)) / 2); } } }
    part(b.mesh(P.mural), 'murals'); }

  /* ---------- the closed hall, the sanctum and its tower ---------- */
  const zb = HZ - D / 2; closedHall(m, 0, zb - 6.6, 17, 13, 5.6, { faces: [PI / 2, -PI / 2], ph: PH, deep: 1.3 }); closedHall(m, 0, zb - 18.4, 11, 11, 5.6, { ph: PH, deep: 1.3 });
  for (const s of [-1, 1]) m.at(s * 1.35, PH, zb + 0.15).block(0.5, 3.0, 0.5, 0, 0, 0, { r: { l: C.scroll, tile: 0.5 }, all: true }); m.at(0, PH, zb + 0.15).block(3.9, 0.6, 0.6, 0, 3.0, 0, { r: { l: C.petals }, all: true });
  part(m.mesh(G), 'natya');
  T.tower({ x: 0, y: 6.5, z: zb - 18.4, w: 8.6, d: 8.6, h: 8.6, tiers: 2, seed: 6, square: true, taper: 0.42, fine: false, pitch: 1.4, key: 'garbhagriha', tones: CREAM });

  /* ---------- the marriage hall that was never roofed ---------- */
  const k = new Masonry(0.03), KX = 35.5, KZ = -33; hall(k, KX, KZ, { cols: 6, step: 2.7, h: 4.5, ph: 1.1, clear: [1, 1], every: 0, key: 'kalyana', roof: false, sides: [0], w: 2.6 });
  { const l = new Map(); for (let q = 0; q < 12; q++) { const t = [[-1, 1], [0, 1], [1, 1]], s = [[1.5, 0.5], [1.5, -0.5], [0.5, 1.5], [-0.5, 1.5], [-1.5, 0.5], [-1.5, -0.5], [0.5, -1.5], [-0.5, -1.5], [1.5, 1.5], [-1.5, 1.5], [1.5, -1.5], [-1.5, -1.5]][q], a = Math.atan2(-s[0], -s[1]), n = [0, 1, 2, 3, 0, 1, 5, 4, 3, 5, 0, 1][q]; void t; l.has(n) || l.set(n, []); l.get(n).push([KX + s[0] * 2.7 + Math.sin(a) * 0.66, 1.52, KZ + s[1] * 2.7 + Math.cos(a) * 0.66, 0.92, a]); } for (const [n, list] of l) part(many(fig(n), G, list), 'kalyana'); }
  part(k.mesh(G), 'kalyana');

  /* ---------- the two walls, the pillared walk, and the gateways ---------- */
  const w = new Masonry(0.04), gb = new Masonry(0.04), col = [], rub = [], WH = 4.6;
  const encl = (x, z0, z1, h, gap) => { for (const s of [-1, 1]) wall(w, s * (x + gap) / 2, z1, 0, x - gap, h, 1.5); wall(w, 0, z0, 0, 2 * x, h, 1.5); for (const s of [-1, 1]) wall(w, s * x, (z0 + z1) / 2, PI / 2, z1 - z0, h, 1.5); };
  encl(IX, IZ0, IZ1, 4.2, 5.2); encl(OX, OZ0, OZ1, WH, 7);
  const run = (x0, z0, x1, z1, nx, nz) => { const len = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(nx, nz), cx = (x0 + x1) / 2 + nx * 2.5, cz = (z0 + z1) / 2 + nz * 2.5, n = Math.round(len / (low ? 5 : 3)); w.at(cx, 0, cz, a).block(len, 0.7, 4.2, 0, 0, 0); w.loft(box4(len, 4.0), [{ y: 4.0, o: 0 }, { y: 4.01, o: 0.05, r: { l: C.petals } }, { y: 4.25, o: 0.05 }, { y: 4.27, o: 0.5 }, { y: 4.5, o: 0.46 }, { y: 4.65, o: 0.1 }]); w.under(len, 4.0, 0, 4.0, 0); for (let i = 0; i <= n; i++) { const l = (i / n - 0.5) * (len - 0.8), q = 1.8; col.push([cx + Math.cos(a) * l + Math.sin(a) * q, 0.7, cz - Math.sin(a) * l + Math.cos(a) * q, [3.3, 3.32, 3.3], a]); } };
  run(-OX, OZ0 + 1, -OX, OZ1 - 1, 1, 0); run(OX, OZ0 + 1, OX, OZ1 - 1, -1, 0); run(-OX + 5, OZ0, OX - 5, OZ0, 0, 1); for (const s of [-1, 1]) run(s * 8.5, OZ1, s * (OX - 5), OZ1, 0, -1);
  for (const [x, z, W2, D2, bh, h, tiers] of [[0, OZ1, 15, 9.5, 6.6, 5.4, 2], [0, IZ1, 11, 7, 5.6, 3.6, 1]]) { gateBase(gb, x, z, 0, W2, D2, bh, { pw: 3.2, ph: bh * 0.76 }); T.tower({ x, y: bh, z, w: W2 * 0.94, d: D2 * 0.9, h, tiers, seed: 4 + tiers, taper: 0.3, fine: false, pitch: 1.6, tones: BRICK, crowned: false }); for (let i = 0; i < (low ? 24 : 90); i++) { const u = (Rn() - 0.5) * 2, v = (Rn() - 0.5) * 2; rub.push([x + u * W2 * 0.36, bh + h + Rn() * 1.1 * (1 - u * u) * (1 - v * v), z + v * D2 * 0.32, 0.45 + Rn() * 0.5, Rn() * 6.28, (Rn() - 0.5) * 0.5, (Rn() - 0.5) * 0.5]); } }
  part(w.mesh(G), 'prakara'); part(many(plainPillar(low), G, col), 'cloister'); part(gb.mesh(G), 'gopuram'); part(many(rubbleGeometry(4, low), S.laterite, rub), 'gopuram');
  { const b = new Masonry(0.02).at(0, 0, 36); b.loft(box4(1.7, 1.7), [{ y: 0, o: 0.3 }, { y: 0.3, o: 0.3 }, { y: 0.35, o: 0, r: { l: C.petals } }, { y: 0.8, o: 0 }, { y: 0.85, o: 0.18 }, { y: 1.05, o: 0.18 }]); part(b.mesh(G), null); part(dwajasthambha(0, 39.5, 9), null); }

  /* ---------- the Nagalinga ---------- */
  { const [x, z] = NAGA, b = new Masonry(0.03).at(x, 0, z); b.loft(box4(5.0, 5.0), [{ y: 0, o: 0.35 }, { y: 0.35, o: 0.35 }, { y: 0.4, o: 0.05, r: { l: C.petals } }, { y: 0.75, o: 0.05 }, { y: 0.8, o: 0.2 }, { y: 1.0, o: 0.2 }]); part(b.mesh(G), 'naga');
    part(many(B[low ? 8 : 7], G, [[x, 1.0, z, 1.12, -PI / 2]]), 'naga'); const l = new Masonry(0).at(x - 0.12, 1.0, z); l.turned([[0.62, 1.95], [0.66, 2.05], [0.6, 2.2], [0.4, 2.22], [0.4, 2.75], [0.36, 2.92], [0.24, 3.05], [0, 3.1]], { seg: 40 }); const ge = l.geometry(); ge.setAttribute('cav', new THREE.BufferAttribute(new Float32Array(ge.attributes.position.count).fill(0.86), 1)); const o = new THREE.Mesh(ge, S.chlorite); o.castShadow = o.receiveShadow = true; part(o, 'naga'); }

  /* ---------- the great Nandi, cut from one boulder ---------- */
  { const [x, z] = NANDI, b = new Masonry(0.03).at(x, 0, z); plinth(b, box4(6.6, 10.0), 1.0, { rich: false }); part(b.mesh(G), 'nandi', g); part(many(B[low ? 5 : 9], G, [[x, 1.0, z, [1.62, 1.34, 1.64], PI]]), 'nandi', g); }

  T.flush((o, key) => part(o, key)); H.flush(G, B, low ? 2 : 0, part, { natya: 'pillar' });
  await addDetails(g, { S, low });
  return { lifelike: true, site: SITE, north: [0, 1], declination: 18, hour: 8.8, views: VIEWS, parts: NAMES, group: g, focus: f, frame: [-34.5, 0, -23, -28.5, 5.8, -17], view: [-1, -0.16, 0.8], zoom: 0.62, target: [-30.8, 3.2, -20], fog: 40, minElevation: 0.01 };
}

const NAMES = [
  { key: 'naga', kind: 'sculpture', name: 'Nagalinga', count: 1, at: [[NAGA[0], 3.4, NAGA[1], 7]], note: 'A serpent in three coils, cut from a single boulder, spreads seven hoods over a black stone linga.' },
  { key: 'nandi', kind: 'nandibull', name: 'Great Nandi', count: 1, at: [[NANDI[0], 3.4, NANDI[1], 13]], note: 'Shiva’s bull, 8.23 m long and 4.5 m high, carved from one block of granite. It really lies about 200 m from the temple; here it is nearer.' },
  { key: 'natya', kind: 'mandapa', name: 'Dance hall', count: 1, at: [[0, 4, HZ, 30]], note: 'The natya mandapa, an open hall of some seventy carved pillars before the shrine.' },
  { key: 'hanging', kind: 'column', name: 'Hanging pillar', count: 1, at: [[-2.5 * 2.75, 3.6, HZ + 3.5 * 2.75, 6.5]], note: 'It does not rest fully on the floor: visitors pass a cloth through the gap beneath it.' },
  { key: 'dancers', kind: 'sculpture', name: 'Dancers and musicians', count: 1, at: [[0, 3, HZ, 13]], note: 'Large figures on the pillars round the open middle of the hall play and dance for the wedding of Shiva and Parvati.' },
  { key: 'murals', kind: 'mural', name: 'Painted ceilings', count: 1, at: [[0, 6, HZ, 22]], note: 'Long murals of the Vijayanagara age cover the ceilings. The patterns here stand in for them; they are not copies.' },
  { key: 'kalyana', kind: 'mandapa', name: 'Unfinished marriage hall', count: 1, at: [[35.5, 3.4, -33, 20]], note: 'The kalyana mandapa: carved pillars and beams, never roofed.' },
  { key: 'garbhagriha', kind: 'garbhagriha', name: 'Sanctum tower', count: 1, at: [[0, 10.5, HZ - 13.5 - 18.4, 14]], note: 'Over the shrine of Veerabhadra, a fierce form of Shiva.' },
  { key: 'pillar', kind: 'column', name: 'Carved pillars', count: 1, note: 'Colonnettes and carved blocks cut from single stones hold up the dance hall.' },
  { key: 'hara', kind: 'hara', name: 'Parapet shrines', count: 1, note: 'Miniature shrines of plaster along the edge of the roof.' },
  { key: 'gopuram', kind: 'gopuram', name: 'North gateways', count: 2, at: [[0, 7, 48, 18], [0, 5.6, 27, 13]], note: 'Granite below; the brick and plaster above is mostly lost.' },
  { key: 'cloister', kind: 'cloister', name: 'Pillared walk', count: 1, at: [[-46, 3, 14, 20]], note: 'It runs round the inside of the outer wall.' },
  { key: 'prakara', kind: 'prakara', name: 'Enclosures', count: 2, at: [[50, 3, 10, 24], [21, 3, 0, 18]], note: 'Two walls, one inside the other.' },
];
const VIEWS = [
  { id: 'naga', name: 'Seven hoods', pos: [-38.6, 4.0, -17.2], target: [-31.4, 3.9, -20], fov: 40 },
  { id: 'nandi', name: 'Great Nandi', pos: [6.5, 3.4, 115], target: [15.8, 2.9, 127], fov: 48 },
  { id: 'hanging', name: 'Hanging pillar', pos: [-8.9, 1.42, 17.2], target: [-6.9, 1.72, 15.62], fov: 46 },
  { id: 'dance', name: 'Dance hall', pos: [0.3, 2.9, 11.6], target: [-0.6, 3.7, -4], fov: 68 },
  { id: 'murals', name: 'Painted ceilings', pos: [2.4, 2.6, 9.5], target: [-2.6, 6.0, 1.5], fov: 66 },
  { id: 'kalyana', name: 'Unfinished marriage hall', pos: [24.5, 4.2, -18], target: [36, 3.2, -33.5], fov: 50 },
  { id: 'gate', name: 'North gateway', pos: [-11, 3.2, 72], target: [0, 5.6, 47], fov: 48 },
  { id: 'court', name: 'The whole temple', pos: [-74, 48, 84], target: [2, 0, -4], fov: 46 },
];
