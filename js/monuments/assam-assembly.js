import * as THREE from 'three';
import { part } from '../anatomy.js';
import { mat, photo, surface, box, at, inst, unitBox } from '../helpers.js';
import { mergeByMaterial } from '../parts/components.js';
import { steps } from '../parts/doorways.js';
import { storeyBlock, framedWindows, faceSpots, taperBlock, rendered } from '../parts/civic.js';
import { addDetails } from '../details/assam-assembly.js';

// The new Assam Legislative Assembly, Dispur, Guwahati (begun 2009; opened 30 July 2023), on a
// site of 10 acres. After photographs taken at its opening: a broad flight of steps climbs to a
// long front under a deep, dark roof whose edge leans outward; the walls are pale, divided by
// upright fins the colour of timber, and a glazed canopy on steel posts covers the doors. Over
// the chamber a taller block rises through the roof, its faces screened with the same fins, and
// carries a second dark crown that flares towards the top, a form the builders drew from Assam's
// own roofs. No measured drawings were found: plan and heights are estimated from the photographs.
// The front faces +z. Shared with the detail file through AS.
export const AS = { P: 4.2, W: 98, D: 68, F: 4.3, T: 13, CW: 34, CD: 28, CT: 12 };
export const WALL = rendered('#ebe3d2'), TRIM = mat('#f6f2e8', 0.8), DARK = surface(mat('#3d4146', 0.55, 0.3), 'none'), FIN = photo(mat('#9a6a45', 0.8), 'timber'), GLASS = surface(mat('#5f8894', 0.15, 0.5), 'none'), STONE = mat('#c9c0af', 0.9), RED = mat('#a5372c', 0.9);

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
  b.add(inst(unitBox(), fins, FIN), box(22, T - 1, 0.3, GLASS, 0, 0.5, fz + 0.1));
  for (const x of [-11.4, -5.7, 0, 5.7, 11.4]) b.add(box(0.3, T - 0.5, 0.5, FIN, x, 0.5, fz + 0.4));
  b.add(at(taperBlock(W + 5, D + 5, W + 13, D + 13, 2.8, DARK), 0, T, 0), box(W + 13.4, 0.3, D + 13.4, DARK, 0, T + 2.8, 0));
  // The glazed canopy over the doors.
  b.add(box(24, 0.25, 8, GLASS, 0, 5.6, fz + 4.2), box(24.4, 0.3, 0.3, DARK, 0, 5.4, fz + 8.1));
  for (const x of [-11, -3.7, 3.7, 11]) b.add(box(0.3, 5.4, 0.3, DARK, x, 0, fz + 7.8));
  f.add(part('facade', at(mergeByMaterial(b), 0, P, 0)));

  /* The block over the chamber, screened in fins, and its flaring crown. */
  const c = new THREE.Group(), y0 = P + T + 3.1, cf = [];
  c.add(box(CW, CT, CD, WALL));
  for (let x = -CW / 2 + 0.9; x <= CW / 2 - 0.8; x += 1.8) cf.push([x, 0.4, CD / 2 + 0.3, 0.4, CT - 0.8, 0.6], [x, 0.4, -CD / 2 - 0.3, 0.4, CT - 0.8, 0.6]);
  for (let z = -CD / 2 + 0.9; z <= CD / 2 - 0.8; z += 1.8) cf.push([CW / 2 + 0.3, 0.4, z, 0.6, CT - 0.8, 0.4], [-CW / 2 - 0.3, 0.4, z, 0.6, CT - 0.8, 0.4]);
  c.add(inst(unitBox(), cf, FIN), at(taperBlock(CW + 2, CD + 2, CW + 12, CD + 10, 4.2, DARK), 0, CT, 0), box(CW + 12.4, 0.35, CD + 10.4, DARK, 0, CT + 4.2, 0), box(CW - 6, 1.6, CD - 6, DARK, 0, CT + 4.55, 0));
  f.add(part('chamber', at(mergeByMaterial(c), 0, y0, -6)));

  addDetails(f, g);
  // The home view: up the steps to the dark eaves and the crown over the chamber.
  return { views: VIEWS, group: g, focus: f, view: [0.36, 0.13, 1.2], zoom: 0.64 };
}

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the steps', pos: [14, 2.4, 82], target: [0, 16, 20], fov: 54 },
  { id: 'door', name: 'Canopy and fins', box: [-18, 4, 30, 18, 20, 44], az: 18, el: 6 },
  { id: 'crown', name: 'Crown', box: [-24, 20, -26, 24, 38, 14], az: 28, el: 14 },
  { id: 'above', name: 'From above', box: [-58, 0, -42, 58, 38, 50], az: 25, el: 50 },
];
