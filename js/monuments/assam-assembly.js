import * as THREE from 'three';
import { part } from '../anatomy.js';
import { mat, photo, surface, mesh, box, at, hipRoof, inst, unitBox } from '../helpers.js';
import { mergeByMaterial } from '../parts/components.js';
import { steps } from '../parts/doorways.js';
import { storeyBlock, framedWindows, faceSpots, taperBlock, hippedRoof, rendered } from '../parts/civic.js';
import { addDetails } from '../details/assam-assembly.js';

// The new Assam Legislative Assembly, Dispur, Guwahati (begun 2009; opened 30 July 2023), on a
// site of 10 acres. After photographs taken at its opening: a broad flight of steps climbs to a
// long front under a deep, dark roof whose edge leans outward; the walls are pale, divided by
// upright fins the colour of timber, and a glazed canopy on steel posts covers the doors. Over
// the chamber a taller block rises through the roof, its faces screened with the same fins, and
// carries a crown that flares wide towards the top: timber boarding with a band of glass through it,
// dark ribs across it, and over its roof a glazed lantern with a glass spire, a form the builders
// drew from Assam's own roofs. No measured drawings were found: plan and heights are estimated from the photographs.
// The front faces +z. Shared with the detail file through AS.
export const AS = { P: 4.2, W: 98, D: 68, F: 4.3, T: 13, CW: 34, CD: 28, CT: 12 };
export const WALL = rendered('#ebe3d2'), TRIM = mat('#f6f2e8', 0.8), DARK = surface(mat('#3d4146', 0.55, 0.3), 'none'), FIN = photo(mat('#9a6a45', 0.8), 'timber'), GLASS = surface(mat('#5f8894', 0.15, 0.5), 'none'), PALE = surface(mat('#a9c4bd', 0.2, 0.2), 'none'), DECK = surface(mat('#6b6c6a', 0.95), 'deck'), SHEET = surface(mat('#4a4f54', 0.6, 0.2), 'sheet'), STONE = mat('#c9c0af', 0.9), RED = mat('#a5372c', 0.9);

export function buildAssamAssembly() {
  const g = new THREE.Group(), f = new THREE.Group(), { P, W, D, F, T, CW, CD, CT } = AS;
  g.add(f);
  const fz = D / 2;

  /* The podium and the grand steps, a red runner down the middle. */
  f.add(part('plinth', box(W + 12, P, D + 12, STONE)), part('steps', at(steps(56, P, 24, STONE, 0.44), 0, 0, fz + 6), box(7, 0.06, 10.6, RED, 0, P + 0.02, fz + 0.7), at(steps(7, P + 0.06, 24, RED, 0.44), 0, 0, fz + 6.02)));

  /* The main block: three floors of windows between timber-coloured fins, under the dark roof
     whose fascia leans out. */
  const b = new THREE.Group(), fins = [];
  b.add(storeyBlock(W, D, T, WALL, { trim: TRIM, rows: [[1.3, 2.4], [F + 1.2, 2.4], [2 * F + 1.2, 2.4]], pitch: 3.2, ww: 1.5, faces: ['back', 'left', 'right'], plinth: 0.5, parapet: 0, cornice: 0 }));
  b.add(framedWindows(faceSpots(W, D, [1.3, F + 1.2, 2 * F + 1.2], { pitch: 3.2, faces: ['front'], skip: [[-12, 12]] }), 1.5, 2.4, TRIM));
  for (let x = -W / 2 + 1.6; x <= W / 2 - 1.5; x += 3.2) if (Math.abs(x) > 12) fins.push([x, 0.5, fz + 0.35, 0.36, T - 0.5, 0.7]);
  const fg = new THREE.Group();
  fg.add(inst(unitBox(), fins, FIN));
  for (const x of [-11.4, -5.7, 0, 5.7, 11.4]) fg.add(box(0.3, T - 0.5, 0.5, FIN, x, 0.5, fz + 0.4));
  b.add(part('fins', fg), box(22, T - 1, 0.3, GLASS, 0, 0.5, fz + 0.1));
  b.add(at(taperBlock(W + 5, D + 5, W + 13, D + 13, 2.8, DARK), 0, T, 0), box(W + 13.4, 0.3, D + 13.4, DARK, 0, T + 2.8, 0), box(W + 12.4, 0.1, D + 12.4, DECK, 0, T + 3.1, 0));
  // The glazed canopy over the doors.
  const cn = new THREE.Group();
  cn.add(box(24, 0.25, 8, GLASS, 0, 5.6, fz + 4.2), box(24.4, 0.3, 0.3, DARK, 0, 5.4, fz + 8.1));
  for (const x of [-11, -3.7, 3.7, 11]) cn.add(box(0.3, 5.4, 0.3, DARK, x, 0, fz + 7.8));
  b.add(part('canopy', cn));
  f.add(part('facade', at(mergeByMaterial(b), 0, P, 0)));

  /* The block over the chamber, screened in fins, and its flaring crown. */
  const c = new THREE.Group(), y0 = P + T + 3.1, cf = [];
  c.add(box(CW, CT, CD, WALL));
  for (let x = -CW / 2 + 0.9; x <= CW / 2 - 0.8; x += 1.8) cf.push([x, 0.4, CD / 2 + 0.3, 0.4, CT - 0.8, 0.6], [x, 0.4, -CD / 2 - 0.3, 0.4, CT - 0.8, 0.6]);
  for (let z = -CD / 2 + 0.9; z <= CD / 2 - 0.8; z += 1.8) cf.push([CW / 2 + 0.3, 0.4, z, 0.6, CT - 0.8, 0.4], [-CW / 2 - 0.3, 0.4, z, 0.6, CT - 0.8, 0.4]);
  c.add(inst(unitBox(), cf, FIN));
  // The crown flares in three bands: timber boarding, a band of glass, and boarding again under the
  // dark edge; dark ribs climb across all three.
  const o = (t) => [CW + 1 + 21 * t, CD + 1 + 19 * t], K = 8.6, band = (t0, t1, m) => { const a = o(t0), b = o(t1); return at(taperBlock(a[0], a[1], b[0], b[1], K * (t1 - t0), m), 0, CT + K * t0, 0); };
  c.add(band(0, 0.56, FIN), band(0.56, 0.78, PALE), band(0.78, 1, FIN));
  for (const [dx, n] of [[1, 5], [0, 6]]) for (const s of [-1, 1]) for (let k = 0; k <= n; k++) {
    const u = k / n - 0.5, a = o(0), b = o(1), A = dx ? [s * a[0] / 2, CT, u * a[1]] : [u * a[0], CT, s * a[1] / 2], B = dx ? [s * b[0] / 2, CT + K, u * b[1]] : [u * b[0], CT + K, s * b[1] / 2];
    const r = mesh(new THREE.BoxGeometry(0.4, 0.4, Math.hypot(B[0] - A[0], K, B[2] - A[2])), DARK);
    r.position.set((A[0] + B[0]) / 2, CT + K / 2, (A[2] + B[2]) / 2); r.lookAt(...B); c.add(r);
  }
  const top = o(1), ty = CT + K;
  c.add(box(top[0] + 0.8, 0.7, top[1] + 0.8, DARK, 0, ty - 0.05, 0), at(hippedRoof(top[0] + 0.4, top[1] + 0.4, 3.4, SHEET), 0, ty + 0.65, 0));
  // The lantern over it: a glazed storey under a small flaring roof, and a glass spire in a frame.
  c.add(box(13, 2.6, 11, PALE, 0, ty + 2.6, 0), at(taperBlock(13.4, 11.4, 21, 18, 1.5, DARK), 0, ty + 5, 0), box(21.4, 0.3, 18.4, DARK, 0, ty + 6.5, 0), at(taperBlock(6, 6, 2.8, 2.8, 4, PALE), 0, ty + 6.8, 0), box(3.3, 0.25, 3.3, DARK, 0, ty + 10.8, 0), at(hipRoof(2.8, 2.8, 3.4, DARK), 0, ty + 11.05, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const r = mesh(new THREE.BoxGeometry(0.16, 0.16, Math.hypot(1.6, 4, 1.6)), DARK); r.position.set(sx * 2.25, ty + 8.8, sz * 2.25); r.lookAt(sx * 1.4, ty + 10.8, sz * 1.4); c.add(r); }
  f.add(part('chamber', at(mergeByMaterial(c), 0, y0, -6)));

  addDetails(f, g);
  // The home view: up the steps to the dark eaves and the crown over the chamber.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.36, 0.13, 1.2], zoom: 0.64 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'facade', kind: 'facade', name: 'Front', note: 'Three floors of windows under a deep, dark roof whose edge leans outward.', view: { pad: 1.15 } },
  { key: 'chamber', kind: 'hall', name: 'Crown', note: 'A taller block over the chamber rises through the roof, screened with the same fins, and carries a crown that flares wide towards the top: timber boarding with a band of glass through it, under a glazed lantern and spire.', view: { pad: 1.15 } },
  { key: 'canopy', kind: 'canopy', name: 'Glazed canopy', note: 'On steel posts, over the doors.' },
  { key: 'fins', kind: 'brisesoleil', name: 'Fins', note: 'Upright fins the colour of timber divide the pale walls of the front.', view: { pad: 1.15 } },
  { key: 'steps', kind: 'steps', name: 'Steps', note: 'A broad flight up to the front.', view: { pad: 1.15 } },
  { key: 'plinth', kind: 'plinth', name: 'Podium', note: 'The platform the building stands on.', view: { pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the steps', pos: [14, 2.4, 82], target: [0, 16, 20], fov: 54 },
  { id: 'door', name: 'Canopy and fins', pos: [9, 8, 66], target: [0, 9.5, 36], fov: 42 },
  { id: 'crown', name: 'Crown', box: [-28, 18, -30, 28, 48, 18], az: 28, el: 14 },
  { id: 'above', name: 'From above', box: [-58, 0, -42, 58, 38, 50], az: 25, el: 50 },
];
