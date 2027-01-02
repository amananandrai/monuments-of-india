import * as THREE from 'three';
import { part } from '../anatomy.js';
import { M, mat, surface, mesh, box, cyl, at, inst, unitBox, finial } from '../helpers.js';
import { mergeByMaterial, lettering } from '../parts/components.js';
import { steps, tibetanDoor } from '../parts/doorways.js';
import { framedWindows, sweptRoof, rendered } from '../parts/civic.js';
import { addDetails } from '../details/sikkim-assembly.js';

// The Sikkim Legislative Assembly, Nam Nang, Gangtok (foundation stone 30 November 1985, opened
// 3 March 1993), by C. P. Kukreja Associates. After photographs from the gate, from the garden and
// from the hill above (Wikimedia Commons): a white building of two storeys on an irregular plan
// whose faces turn with the slope, under a flat roof with a low parapet. From the middle of that
// roof rises the hall's own: a low band of windows, a broad hipped roof that sweeps up in a curve, a
// lantern with windows all round it, and a smaller roof of the same kind under a gilded pinnacle, in
// the manner of Sikkim's monasteries. The windows are small-paned, in maroon frames within white
// stepped surrounds, between flat pilasters; a row of little blocks and a band of gold run under the
// parapet, and the name stands in gold on a dark board across the front. To the left of it the cars
// draw up under a porch with a swept roof of its own, on four tapering maroon columns. The building
// has about 100,000 sq ft of floor; its plan is estimated from the photographs, 68 m across.
// The front faces +z. Shared with the detail file through SK. porch: the porch's middle, and its turn.
export const SK = { D: 36, F: 4.1, T: 8.6, turn: 0.42, porch: [-27.5, 24.5, -0.42] };
export const WHITE = rendered('#f3f1ea'), TRIM = mat('#fbfaf5', 0.8), MAROON = surface(mat('#4a1f24', 0.7), 'none'), NAVY = surface(mat('#1b2431', 0.6), 'none'), GOLD = surface(mat('#9a7434', 0.55, 0.3), 'none'), GREEN = surface(mat('#2f6b56', 0.6, 0.1), 'none');
const SLATE = surface(mat('#5a6158', 0.8), 'sheet'), PORCH = surface(mat('#4c7f6b', 0.65, 0.1), 'sheet'), DECK = surface(mat('#a8a297', 0.95), 'deck'), PANE = surface(mat('#1a2024', 0.2, 0.2), 'none');

// The plan, from the left end of the front round to the right and back: [x, z].
const PLAN = [[-31, 7.5], [-12, 16], [12, 16], [31, 7.5], [34, -8], [22, -18], [-22, -18], [-34, -8]];
// A rectangle w by d with its corners cut off by c, as a plan.
const cut = (w, d, c) => [[-w / 2, d / 2 - c], [-w / 2 + c, d / 2], [w / 2 - c, d / 2], [w / 2, d / 2 - c], [w / 2, -d / 2 + c], [w / 2 - c, -d / 2], [-w / 2 + c, -d / 2], [-w / 2, -d / 2 + c]];
// The edges of a plan: the middle, the length and the turn of each face.
const edges = (P) => P.map(([x, z], k) => { const [u, w] = P[(k + 1) % P.length]; return { x: (x + u) / 2, z: (z + w) / 2, len: Math.hypot(u - x, w - z), a: Math.atan2(-(w - z), u - x) }; });
// A wall of that plan, h high.
function prism(P, h, m) {
  const s = new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z)));
  return mesh(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2), m);
}
const grown = (P, by) => { const r = P.map(([x, z]) => Math.hypot(x, z)); return P.map(([x, z], k) => [x * (1 + by / r[k]), z * (1 + by / r[k])]); };

// Windows w by h at [x, y, z, turn]: a white stepped surround, a maroon frame, and two rows of
// small panes in it.
function latticed(spots, w, h) {
  const g = new THREE.Group(), pane = [], step = [], n = Math.max(2, Math.round(w / 0.62));
  g.add(framedWindows(spots, w, h, TRIM, { pane: MAROON, hood: true }));
  for (const [x, y, z, a] of spots) {
    const px = (w - 0.16) / n, py = (h - 0.16) / 2, put = (list, u, v, sx, sy, sz, out) => list.push([x + Math.cos(a) * u + Math.sin(a) * out, y + v, z - Math.sin(a) * u + Math.cos(a) * out, sx, sy, sz, a]);
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) put(pane, -w / 2 + 0.08 + (i + 0.5) * px, 0.08 + j * py + 0.05, px - 0.1, py - 0.1, 0.06, 0.025);
    // The surround steps out at the head and the foot.
    for (const e of [-1, 1]) { put(step, e * (w / 2 + 0.34), h - 0.35, 0.24, 0.6, 0.12, 0.04); put(step, e * (w / 2 + 0.34), -0.1, 0.24, 0.5, 0.12, 0.04); }
  }
  g.add(inst(unitBox(), pane, PANE), inst(unitBox(), step, TRIM));
  return g;
}

// A row of small blocks, the ends of rafters, along a face.
const blocks = (list, { x, z, len, a }, y, out, p = 0.55, s = 0.26) => { for (let u = -len / 2 + 0.3; u <= len / 2 - 0.2; u += p) list.push([x + Math.cos(a) * u + Math.sin(a) * out, y, z - Math.sin(a) * u + Math.cos(a) * out, s, s, 0.24, a]); };

export function buildSikkimAssembly() {
  const g = new THREE.Group(), f = new THREE.Group(), { F, T, porch } = SK, E = edges(PLAN);
  g.add(f);

  /* The two storeys: walls, pilasters, windows, the bands under the parapet, and the flat roof. */
  const b = new THREE.Group(), pil = [], small = [], wide = [], rafters = [];
  b.add(prism(PLAN, T + 1, WHITE), at(prism(grown(PLAN, 0.14), 0.7, TRIM), 0, 0, 0), at(prism(grown(PLAN, 0.3), 0.28, TRIM), 0, T - 0.1, 0), at(prism(grown(PLAN, 0.24), 0.2, TRIM), 0, T + 1, 0));
  b.add(at(prism(grown(PLAN, -1.1), 0.3, DECK), 0, T + 0.95, 0));
  E.forEach((e, k) => {
    const n = Math.max(2, Math.round(e.len / 5.2)), p = (e.len - 1.6) / n, put = (list, u, y, out, ...s) => list.push([e.x + Math.cos(e.a) * u + Math.sin(e.a) * out, y, e.z - Math.sin(e.a) * u + Math.cos(e.a) * out, ...s, e.a]);
    for (let i = 0; i <= n; i++) put(pil, -e.len / 2 + 0.8 + i * p, 0.7, 0.1, 0.62, T - 0.8, 0.24);
    for (let i = 0; i < n; i++) for (const y of [1.5, F + 1.5]) {
      // The left face has its door in the middle bays, and one long window over the porch.
      const u = -e.len / 2 + 0.8 + (i + 0.5) * p; if (k === 0 && Math.abs(u) < p) continue;
      small.push([e.x + Math.cos(e.a) * u + Math.sin(e.a) * 0.02, y, e.z - Math.sin(e.a) * u + Math.cos(e.a) * 0.02, e.a]);
    }
    if (k === 0) wide.push([e.x + Math.sin(e.a) * 0.02, F + 1.5, e.z + Math.cos(e.a) * 0.02, e.a]);
    blocks(rafters, e, T - 0.46, 0.14);
    // The band of gold on the parapet.
    b.add(at(box(e.len, 0.16, 0.1, GOLD), e.x + Math.sin(e.a) * 0.05, T + 0.52, e.z + Math.cos(e.a) * 0.05)); b.children[b.children.length - 1].rotation.y = e.a;
  });
  b.add(inst(unitBox(), pil, TRIM), inst(unitBox(), rafters, TRIM), latticed(small, 1.9, 1.9), latticed(wide, 5.2, 2));
  // Stair heads, tanks and a duct on the roof.
  b.add(at(box(4.4, 2.5, 3.6, WHITE), 25, T + 1.2, -6), at(box(4.9, 0.2, 4.1, TRIM), 25, T + 3.7, -6), at(box(3.4, 1.9, 3, WHITE), -24, T + 1.2, -10), at(box(3.9, 0.2, 3.5, TRIM), -24, T + 3.1, -10));
  for (const [x, z] of [[19, -12], [21, -12], [-18, -13]]) b.add(cyl(0.75, 0.8, 1.5, NAVY, x, T + 1.25, z, 14));
  f.add(part('facade', mergeByMaterial(b)));

  /* The name across the middle face. */
  const nb = new THREE.Group();
  nb.add(box(20, 1.5, 0.3, NAVY, 0, T - 0.25, 16.3), at(lettering('SIKKIM LEGISLATIVE ASSEMBLY', 0.74, 0.06, GOLD), 0, T + 0.12, 16.46));
  f.add(part('name-board', mergeByMaterial(nb)));

  /* The hall's roof: a band of windows, the great swept roof, the lantern, and its own roof. */
  const h = new THREE.Group(), y0 = T + 1.2, W0 = cut(33, 23, 5.5), W1 = cut(11.4, 8.6, 1.6), list = [], ends = [];
  h.add(at(prism(W0, 2, WHITE), 0, y0, 0));
  for (const e of edges(W0)) { const n = Math.max(2, Math.round(e.len / 2.7)); for (let i = 0; i < n; i++) { const u = -e.len / 2 + (i + 0.5) * e.len / n; list.push([e.x + Math.cos(e.a) * u + Math.sin(e.a) * 0.02, y0 + 0.55, e.z - Math.sin(e.a) * u + Math.cos(e.a) * 0.02, e.a]); } }
  h.add(framedWindows(list, 1.7, 1.1, TRIM, { pane: PANE, sill: false }));
  h.add(part('great-roof', at(sweptRoof(grown(W0, 2.6), grown(W1, 0.5), 5.4, SLATE, { trim: GREEN, cap: 0.34 }), 0, y0 + 2, 0)));
  const y1 = y0 + 7.1, l2 = [], L = new THREE.Group();
  L.add(at(prism(W1, 2.3, WHITE), 0, y1, 0), at(prism(grown(W1, 0.25), 0.22, TRIM), 0, y1 + 0.3, 0));
  for (const e of edges(W1)) { const n = Math.max(1, Math.round(e.len / 1.75)); for (let i = 0; i < n; i++) { const u = -e.len / 2 + (i + 0.5) * e.len / n; l2.push([e.x + Math.cos(e.a) * u + Math.sin(e.a) * 0.02, y1 + 0.75, e.z - Math.sin(e.a) * u + Math.cos(e.a) * 0.02, e.a]); } blocks(ends, e, y1 + 2.04, 0.12, 0.5, 0.22); }
  L.add(framedWindows(l2, 1.25, 1.2, TRIM, { pane: PANE, sill: false }), inst(unitBox(), ends, TRIM));
  L.add(at(sweptRoof(grown(W1, 1.9), cut(0.9, 0.9, 0.2), 2.4, SLATE, { trim: GREEN, cap: 0.24 }), 0, y1 + 2.35, 0), at(pinnacle(2.3), 0, y1 + 4.6, 0));
  h.add(part('lantern', L));
  f.add(part('chamber', mergeByMaterial(h)));

  /* The porch: four tapering columns on white feet, brackets, and its swept roof; the covered way
     and the steps behind it to the painted door. */
  const c = new THREE.Group(), w2 = 4.6, d2 = 4, dist = 11.2;
  for (const x of [-w2, w2]) for (const z of [-d2, d2]) {
    c.add(box(1.1, 0.7, 1.1, TRIM, x, 0, z), at(cyl(0.26, 0.42, 3.9, MAROON, 0, 0, 0, 8), x, 0.7, z), box(0.8, 0.24, 0.8, MAROON, x, 4.6, z), box(2.2, 0.26, 0.36, MAROON, x, 4.84, z), box(0.36, 0.26, 2.2, MAROON, x, 4.84, z));
  }
  c.add(box(11.4, 0.5, 10.2, TRIM, 0, 5.1, 0), at(sweptRoof(cut(13.6, 12.2, 0.6), cut(0.8, 0.8, 0.2), 3.1, PORCH, { trim: GREEN, cap: 0.24, curve: 1.7 }), 0, 5.6, 0), at(pinnacle(1.5), 0, 8.6, 0));
  c.add(box(7, 0.4, dist - d2 - 1.1, TRIM, 0, 5.15, -(dist + d2) / 2 - 0.5), box(7, 0.7, 4, TRIM, 0, 0, -dist + 2), at(steps(6.4, 0.7, 4, TRIM, 0.36), 0, 0, -dist + 4));
  for (const x of [-3, 3]) c.add(box(0.5, 4.5, 0.5, TRIM, x, 0.65, -dist + 3.4));
  c.add(part('doorway', at(tibetanDoor(2.6, 3.3), 0, 0.7, -dist + 0.35)));
  c.position.set(porch[0], 0, porch[1]); c.rotation.y = porch[2];
  f.add(part('portico', c));

  addDetails(f, g);
  // The home view: from above the gate, as from the hill, over the porch to the hall's roof.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [-0.3, 0.3, 1.2], zoom: 0.72 };
}

// The gilded pinnacle of a Himalayan roof (sertog): a lotus foot, a bell, rings and a jewel, h high.
function pinnacle(h) {
  const g = new THREE.Group(), k = h / 2.3;
  g.add(cyl(0.3, 0.55, 0.3, M.gild, 0, 0, 0, 16), cyl(0.34, 0.2, 0.2, M.gild, 0, 0.3, 0, 16), at(mesh(new THREE.SphereGeometry(0.34, 16, 10), M.gild), 0, 0.75, 0), cyl(0.3, 0.14, 0.14, M.gild, 0, 1.06, 0, 16), at(finial(1.1, M.gild), 0, 1.18, 0));
  g.scale.setScalar(k);
  return g;
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'great-roof', kind: 'roof', name: 'Swept roof', note: 'The hall’s own roof, standing on a band of windows: a broad hipped roof whose slopes climb in a curve, as on the monasteries of Sikkim.', view: { el: 24, pad: 1.2 } },
  { key: 'lantern', kind: 'lantern', name: 'Lantern', note: 'A small storey of windows that lights the hall, under a smaller roof of the same kind and a gilded pinnacle.', view: { el: 16, pad: 1.3 } },
  { key: 'facade', kind: 'facade', name: 'Two storeys', note: 'White walls whose faces turn with the slope, under a flat roof. The windows are small-paned, in maroon frames within white stepped surrounds.', view: { pad: 1.15 } },
  { key: 'name-board', kind: 'inscription', name: 'Name board', note: 'The name of the Assembly in gold on a dark board across the front.' },
  { key: 'portico', kind: 'portico', name: 'Porch', note: 'For cars: a swept roof and pinnacle on four tapering maroon columns with brackets.', view: { pad: 1.2 } },
  { key: 'doorway', kind: 'doorway', name: 'Painted door', note: 'At the head of the steps, behind the porch.' },
  { key: 'chamber', kind: 'hall', name: 'Hall', note: 'Where the 32 members sit, under the tiered roof.', view: { el: 24, pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the gate', pos: [12, 1.8, 56], target: [-4, 8, 8], fov: 52 },
  { id: 'porch', name: 'Porch', pos: [-20, 3.4, 46], target: [-24, 4.6, 20], fov: 46 },
  { id: 'windows', name: 'Windows and name', box: [-10, 0, 12, 10, 10, 17], az: 10, el: 6 },
  { id: 'roofs', name: 'The tiered roof', box: [-20, 8, -14, 20, 24, 14], az: -24, el: 26 },
];
