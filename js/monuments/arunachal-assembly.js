import * as THREE from 'three';
import { part } from '../anatomy.js';
import { mat, surface, mesh, box, cyl, at, inst, unitBox } from '../helpers.js';
import { mergeByMaterial } from '../parts/components.js';
import { steps } from '../parts/doorways.js';
import { domeShell } from '../parts/colonial.js';
import { roofedBlock, storeyBlock, taperBlock, hippedRoof, rendered } from '../parts/civic.js';
import { addDetails } from '../details/arunachal-assembly.js';

// The Arunachal Pradesh Legislative Assembly, Itanagar (first sitting May 2017; dedicated by
// President Ram Nath Kovind on 19 November 2017). After photographs from the approach and from
// the air: long ranges of five storeys, cream walls divided by upright maroon bands, under red
// pitched roofs; a pair of stair towers stands forward of the middle, each under a dome of blue
// glass, with tall ochre frames between them, and before them a low entrance pavilion spreads two
// broad red roofs side by side over a porch. A wing comes forward at each end and the chamber stands behind under a broad hipped
// roof. No measured drawings were found: the front is taken as 150 m and heights follow the storeys.
// The front faces +z. Shared with the detail file through AP.
export const AP = { W: 150, D: 18, F: 3.7, T: 18.5, EW: 18, EL: 34, TX: 24, TW: 10 };
export const CREAM = rendered('#efe2c6'), TRIM = mat('#f8f3e6', 0.8), MAROON = mat('#7a2b26', 0.8), OCHRE = mat('#b5743c', 0.85), BLUEGLASS = surface(mat('#3f6ea6', 0.18, 0.3), 'none'), RED = surface(mat('#74241f', 0.6, 0.1), 'sheet');
const ROWS = [0, 1, 2, 3, 4].map((k) => [1.1 + k * AP.F, 2]);

// Upright maroon bands on the front of a block len long and h high, one every `step` metres.
function bands(len, h, step = 9) {
  const list = [];
  for (let x = -len / 2 + step / 2; x < len / 2; x += step) list.push([x, 0.6, 0, 1, h - 0.6, 0.12]);
  return inst(unitBox(), list, MAROON);
}

export function buildArunachalAssembly() {
  const g = new THREE.Group(), f = new THREE.Group(), { W, D, F, T, EW, EL, TX, TW } = AP;
  g.add(f);
  const lw = W - 2 * EW;

  /* The long range and the wing that comes forward at each end. */
  const r = roofedBlock(lw + 0.4, D, T, CREAM, { trim: TRIM, rows: ROWS, pitch: 3, ww: 1.5, courses: [F, 3 * F], faces: ['front', 'back'], skip: [[-TX - TW / 2, TX + TW / 2]], roofM: RED, roofH: 5 });
  r.add(at(bands(lw, T), 0, 0, D / 2 + 0.07));
  f.add(part('wing', mergeByMaterial(r)));
  for (const s of [-1, 1]) {
    const e = roofedBlock(EW, EL, T, CREAM, { trim: TRIM, rows: ROWS, pitch: 3, ww: 1.5, courses: [F, 3 * F], roofM: RED, roofH: 5.2 });
    e.add(at(bands(EW, T, 6), 0, 0, EL / 2 + 0.07));
    f.add(part('wing', at(mergeByMaterial(e), s * (W / 2 - EW / 2), 0, (EL - D) / 2)));
    // A stair tower: a storey higher than the ranges, under a small roof in two tiers.
    const t = new THREE.Group(), th = T + 4.4;
    t.add(storeyBlock(TW, TW, th, CREAM, { trim: TRIM, rows: [...ROWS, [1.1 + 5 * F, 2]], pitch: 3, ww: 1.3, faces: ['front', s > 0 ? 'right' : 'left'], parapet: 0, cornice: 0.3, margin: 2.6 }));
    t.add(box(1, th - 0.6, 0.14, MAROON, -TW / 2 + 0.9, 0.6, TW / 2 + 0.07), box(1, th - 0.6, 0.14, MAROON, TW / 2 - 0.9, 0.6, TW / 2 + 0.07));
    t.add(box(TW + 1.4, 0.4, TW + 1.4, TRIM, 0, th + 0.3, 0), cyl(3.9, 4, 1, CREAM, 0, th + 0.7, 0, 24), at(domeShell(3.7, BLUEGLASS, { profile: 'round', seg: 24 }), 0, th + 1.7, 0), cyl(3.8, 3.8, 0.2, TRIM, 0, th + 1.6, 0, 24));
    for (let k = 0; k < 6; k++) { const q = mesh(new THREE.TorusGeometry(3.74, 0.07, 5, 24, Math.PI), TRIM, 0, th + 1.7, 0); q.rotation.y = k * Math.PI / 6; t.add(q); }
    f.add(part('tower', at(mergeByMaterial(t), s * TX, 0, D / 2 + 2)));
  }

  /* The entrance pavilion between the towers: a low hall under three tiers of red roof, a porch
     on square posts before it. */
  const c = new THREE.Group(), cz = D / 2 + 13, cw = 2 * TX - TW - 4;
  c.add(storeyBlock(cw, 18, 7.6, CREAM, { trim: TRIM, rows: [[1.2, 2.4], [4.6, 1.8]], pitch: 3.2, ww: 1.5, faces: ['front', 'left', 'right'], skip: [[-4, 4]], parapet: 0, cornice: 0.3 }));
  // Two broad hipped roofs side by side, a lower one at each end, as from the air.
  for (const s of [-1, 1]) c.add(at(hippedRoof(cw * 0.37, 21, 5.4, RED), s * cw * 0.185, 7.9, 0), at(hippedRoof(cw * 0.17, 17, 3, RED), s * cw * 0.455, 7.6, 0));
  // The tall frames on the range behind, each a pair of posts under a steep gable.
  for (const [x, w, y] of [[0, 9, T + 3.4], [-14.5, 4.4, T + 2.4], [14.5, 4.4, T + 2.4]]) { const z = D / 2 + 1.4 - cz; for (const e of [-1, 1]) { c.add(box(0.9, y - 2.6, 1.6, OCHRE, x + e * w / 2, 0, z)); const r = box(w * 0.72, 0.8, 1.6, OCHRE, 0, -0.4, 0); r.position.set(x + e * w * 0.26, y - 2.6 + w * 0.26, z); r.rotation.z = -e * Math.PI / 4; c.add(r); } }
  c.add(box(16, 0.4, 7, TRIM, 0, 4.6, 12.4), at(taperBlock(17, 8, 13, 4, 1.5, RED), 0, 5, 12.4), box(4.4, 3.4, 0.1, mat('#33383c', 0.3, 0.3), 0, 0.5, 9.06), at(steps(12, 0.5, 3, TRIM, 0.4), 0, 0, 9.4));
  for (const x of [-7, 7]) for (const z of [9.8, 15.2]) c.add(box(0.8, 4.6, 0.8, MAROON, x, 0, z));
  f.add(part('portico', at(mergeByMaterial(c), 0, 0, cz)));

  /* The chamber behind: a broad block under a large hipped roof. */
  f.add(part('chamber', at(mergeByMaterial(roofedBlock(52, 38, T - 2, CREAM, { trim: TRIM, rows: ROWS.slice(0, 4), pitch: 3.2, ww: 1.5, faces: ['left', 'right', 'back'], roofM: RED, roofH: 8 })), 0, 0, -D / 2 - 19 + 0.4)));

  addDetails(f, g);
  // The home view: the tiered entrance between the two towers, the red roofs against the hills.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.36, 0.14, 1.2], zoom: 0.56 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'portico', kind: 'portico', name: 'Entrance pavilion', note: 'Low, between the stair towers, two broad red roofs side by side over a porch.', view: { pad: 1.15 } },
  { key: 'tower', kind: 'tower', name: 'Stair towers', note: 'A pair, standing forward of the middle, each under a dome of blue glass.' },
  { key: 'wing', kind: 'wing', name: 'Ranges', note: 'Five storeys: cream walls divided by upright maroon bands, under red pitched roofs. A wing comes forward at each end.', view: { pad: 1.15 } },
  { key: 'chamber', kind: 'hall', name: 'Chamber', note: 'Behind the ranges, under a broad hipped roof.', view: { az: 180, el: 28, pad: 1.2 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the gate', pos: [12, 2.4, 82], target: [0, 12, 18], fov: 52 },
  { id: 'entrance', name: 'Entrance pavilion', box: [-22, 0, 12, 22, 22, 40], az: 22, el: 12 },
  { id: 'tower', name: 'Stair tower', box: [18, 0, 6, 30, 32, 18], az: 35, el: 8 },
  { id: 'roofs', name: 'Red roofs', box: [-78, 12, -50, 78, 30, 30], az: 20, el: 42 },
];
