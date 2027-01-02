import * as THREE from 'three';
import { part } from '../anatomy.js';
import { M, mat, photo, surface, tricolour, box, cyl, at, onFace, inst, unitBox, unitCyl } from '../helpers.js';
import { mergeByMaterial, pilasters, gableRoof } from '../parts/components.js';
import { arcadeSkin, cellRow } from '../parts/mughal.js';
import { classicalDoor, porch, pediment, balustrade, domeShell } from '../parts/colonial.js';
import { hippedRoof } from '../parts/civic.js';
import { addDetails } from '../details/patna-high-court.js';
import { detail } from '../detail.js';

// Patna High Court (foundation stone 1 December 1913, opened 3 February 1916), after photographs
// of its north front on Bailey Road and the postage stamp of its centenary (2015): a long two-storey building on a U-shaped plan in the
// Palladian manner, of brick plastered and washed cream. The front is a verandah on both floors,
// round arches below and a colonnade of plain Doric columns above, between a central block and
// two end pavilions that stand forward under pediments. The roofs are of red tile, with white
// ventilators on their slopes. The central block stands forward under a broad gable edged in red, a
// low porch before its door; behind it, over the central (Marble) hall, rises a half-round dome, as
// red as the roofs, on two round white storeys, small round windows in it and the flag at its top.
// Red lines follow the cornices. Two ranges run back from the ends of the front.
// No survey is published: the front is taken as 140 m long with storeys of about 6 m, from the
// count of its bays in photographs. The front faces +z, the verandah's face at z = 0. Shared with
// the detail file through PH.
export const PH = { W: 140, D: 17, PL: 0.9, G: 6.2, H: 12.6, PAR: 0.45, vd: 2.8, CW: 34, CZ: 5, CH: 15, PW: 22, PD: 7.5, EW: 16, EP: 3.5, RW: 17, BACK: 54, DZ: -6 };
export const CREAM = photo(mat('#eee4c6', 0.86), 'plaster'), WHITE = mat('#f6f2e8', 0.8), TILE = surface(mat('#70271d', 0.85), 'tiles'), RED = surface(mat('#9c4433', 0.8), 'none'), ROOF = mat('#b3ab99', 0.9);

// One stretch of the verandahs, len long, facing +z with its face at z = 0 and running vd back:
// an arcade of round arches on the ground floor; on the first floor Doric columns over the piers
// with a balustrade between them and the doors of the court rooms in the wall behind; an
// entablature, a cornice and a parapet.
export function verandah(len, fine = true) {
  const { G, H, PAR, vd } = PH, g = new THREE.Group(), n = Math.round(len / 3.9), p = len / n, sh = [], caps = [], doors = [], trim = [];
  g.add(at(arcadeSkin(len, G, cellRow(n, p, 0, 2.5, 4.7), vd, CREAM, { trim: WHITE, pointed: false, fill: 'room', ring: fine }), 0, 0, -vd));
  g.add(box(len, 0.35, vd - 0.04, WHITE, 0, G, -vd / 2), box(len + 0.02, 0.3, 0.3, WHITE, 0, G - 0.32, 0.1));
  const y0 = G + 0.35, ch = H - 1.1 - y0;
  for (let k = 0; k <= n; k++) {
    const x = -len / 2 + k * p, xx = k === 0 ? x + 0.4 : k === n ? x - 0.4 : x;
    sh.push([xx, y0 + 0.3, -0.55, 0.62, ch - 0.6, 0.62]);
    caps.push([xx, y0, -0.55, 0.95, 0.3, 0.95], [xx, y0 + ch - 0.3, -0.55, 0.95, 0.3, 0.95]);
    if (fine) trim.push([x, 0, 0.07, 0.75, G - 0.32, 0.14]);
  }
  for (let k = 0; k < n; k++) {
    const x = -len / 2 + (k + 0.5) * p;
    doors.push([x, y0, -vd + 0.03, 1.5, 3.3, 0.06]);
    trim.push([x, y0 + 3.3, -vd + 0.08, 2.0, 0.22, 0.16], [x - 0.84, y0, -vd + 0.06, 0.18, 3.3, 0.12], [x + 0.84, y0, -vd + 0.06, 0.18, 3.3, 0.12]);
  }
  g.add(inst(unitCyl(14), sh, WHITE), inst(unitBox(), caps, WHITE), inst(unitBox(), doors, M.recess), inst(unitBox(), trim, WHITE));
  if (fine) g.add(at(balustrade(len - 1.2, 0.95, WHITE), 0, y0, -0.2));
  else g.add(box(len - 1.2, 0.95, 0.16, WHITE, 0, y0, -0.2));
  g.add(box(len, 1.1, 1.0, WHITE, 0, H - 1.1, -0.55), box(len + 0.02, 0.25, vd, ROOF, 0, H - 0.26, -vd / 2), box(len + 0.3, 0.35, 1.7, WHITE, 0, H, -0.3));
  g.add(box(len, PAR, 0.45, CREAM, 0, H + 0.35, -0.5), box(len + 0.04, 0.2, 0.7, WHITE, 0, H + 0.35 + PAR, -0.5));
  return g;
}

// An end pavilion EW wide, standing forward of the verandahs: three bays between four pilasters
// through both floors, arched windows below and pedimented ones above, under a pediment.
function pavilion() {
  const { EW, G, H, PAR } = PH, g = new THREE.Group();
  for (const x of [-4.6, 0, 4.6]) {
    g.add(at(classicalDoor(1.9, 4.2, { m: CREAM, trim: WHITE, fill: x ? 'glass' : 'door', top: null, depth: 0.3 }), x, x ? 1.0 : 0, 0.02));
    g.add(at(classicalDoor(1.8, 3.6, { m: CREAM, trim: WHITE, shape: 'flat', fill: 'glass', top: 'pediment', depth: 0.3 }), x, G + 1.1, 0.02));
  }
  g.add(at(pilasters(EW - 1.5, 4, 0.95, H - 1.1, 0.28, WHITE), 0, 0, 0), box(EW + 0.1, 0.3, 0.3, WHITE, 0, G - 0.32, 0.1));
  g.add(box(EW + 0.2, 1.1, 0.5, WHITE, 0, H - 1.1, 0.1), box(EW + 0.9, 0.35, 1.3, WHITE, 0, H, 0.2));
  g.add(at(pediment(EW + 0.9, 3.3, 2.2, CREAM, WHITE), 0, H + 0.85, -1.35));
  g.add(box(EW, PAR, 0.5, CREAM, 0, H + 0.35, -1.6));
  return g;
}

export function buildPatnaHighCourt() {
  const g = new THREE.Group(), f = new THREE.Group(), b = at(new THREE.Group(), 0, PH.PL, 0);
  g.add(f); f.add(b);
  const { W, D, PL, G, H, PAR, vd, CW, CZ, CH, PW, PD, EW, EP, RW, BACK, DZ } = PH, hx = W / 2, s = new THREE.Group(), wins = [], wtrim = [];
  // The plinth the whole building stands on.
  f.add(part('plinth', box(W + 1.2, PL, D + EP + 1.2, CREAM, 0, 0, (EP - D) / 2), box(CW + 1.2, PL, 12, CREAM, 0, 0, 6)));
  for (const sx of [-1, 1]) f.add(part('plinth', box(RW + 1.2, PL, BACK + 0.6, CREAM, sx * (hx - RW / 2), 0, -D - BACK / 2)));

  /* The front range behind its verandahs, the end pavilions, and the two ranges running back. */
  const x0 = CW / 2, x1 = hx - EW, top = H + 0.2;
  s.add(box(W - 2 * vd - 0.04, top, D - vd, CREAM, 0, 0, -(D + vd) / 2), box(W - 2 * vd - 1, 0.3, D - vd - 1, ROOF, 0, top, -(D + vd) / 2));
  for (const sx of [-1, 1]) {
    s.add(at(verandah(x1 - x0), sx * (x0 + x1) / 2, 0, 0));
    s.add(box(EW - vd, H + 0.35 + PAR, D + EP - 0.02, CREAM, sx * (hx - vd - (EW - vd) / 2), 0, (EP - D) / 2), at(pavilion(), sx * (hx - EW / 2), 0, EP));
    // The pavilion's outer side, and the range behind it with its own verandah towards the road
    // on each side.
    const side = verandah(BACK + D - 4, !detail.low);
    s.add(onFace(side, sx * Math.PI / 2, hx, sx * (4 + D + BACK - (BACK + D - 4) / 2 - 4)));
    s.add(box(RW - vd, top, BACK, CREAM, sx * (hx - vd - (RW - vd) / 2), 0, -D - BACK / 2), box(RW - vd - 1, 0.3, BACK - 1, ROOF, sx * (hx - vd - (RW - vd) / 2), top, -D - BACK / 2));
    s.add(box(vd, H + 0.35 + PAR, 4.02 + EP, CREAM, sx * (hx - vd / 2), 0, (EP - 4) / 2));
    // Windows on the faces towards the court and on the back.
    for (const y of [1.2, G + 1.3]) {
      for (let k = 0; k < 13; k++) wins.push([sx * (hx - RW - 0.02), y, -D - 2.6 - k * 4, 0.06, 2.8, 1.5]);
      for (let k = 0; k < 9; k++) wins.push([sx * (19.5 + k * 3.7), y, -D - 0.02, 1.5, 2.8, 0.06]);
      for (let k = 0; k < 4; k++) wins.push([sx * (hx - 2.4 - k * 3.8), y, -D - BACK - 0.02, 1.5, 2.8, 0.06]);
    }
  }
  for (const [x, y, z, sx, sy, sz] of wins) wtrim.push(sx < 1 ? [x - Math.sign(x) * 0.05, y - 0.15, z, 0.2, 0.15, sz + 0.4] : [x, y - 0.15, z - 0.05, sx + 0.4, 0.15, 0.2]);
  s.add(inst(unitBox(), wins, M.recess), inst(unitBox(), wtrim, WHITE));

  /* The roofs: red tiles over the front range and the two that run back, with little white
     ventilators along the slopes. */
  const ry = H + 0.5 + PAR, rf = new THREE.Group(), vents = [];
  rf.add(at(hippedRoof(W - 1.4, D + 0.6, 4.4, TILE), 0, ry, -D / 2 - 0.3));
  for (const sx of [-1, 1]) rf.add(at(hippedRoof(RW + 0.2, BACK + D - 1, 4.4, TILE), sx * (hx - RW / 2 - 0.3), ry - 0.02, -(D + BACK) / 2 - 0.3));
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) vents.push(sx * (20.5 + k * 9.4));
  for (const x of vents) rf.add(at(box(2, 1.3, 2, WHITE), x, ry + 1.7, -4.7), at(box(1.5, 0.6, 0.06, M.recess), x, ry + 2.2, -3.68), at(box(2.5, 0.16, 2.5, WHITE), x, ry + 3, -4.7), box(0.5, 1.5, 0.5, WHITE, x + 4.7, ry + 3.9, -D / 2 - 0.3));
  f.add(part('roof', at(mergeByMaterial(rf), 0, PL, 0)));

  /* The central block: it stands forward of the ranges under a broad gable edged in red, two
     windows and a three-light window on its first floor, and a low flat-roofed porch of three
     openings before the door. */
  const gz = CZ + PD, c = new THREE.Group();
  c.add(box(CW, H + 0.5, D + CZ + 2, CREAM, 0, 0, (CZ - D - 2) / 2), box(CW + 0.7, 0.4, D + CZ + 2.7, WHITE, 0, H + 0.5, (CZ - D - 2) / 2), box(PW, H + 0.5, PD + 1, CREAM, 0, 0, CZ + PD / 2 - 0.5));
  c.add(box(CW + 0.3, 0.3, 0.3, WHITE, 0, G - 0.32, CZ + 0.02), box(PW + 0.3, 0.3, 0.3, WHITE, 0, G - 0.32, gz + 0.02), box(PW + 0.4, 0.9, 0.4, WHITE, 0, H - 0.5, gz + 0.02), box(PW + 1.2, 0.35, 1.3, WHITE, 0, H + 0.5, gz + 0.1), box(PW + 1.25, 0.16, 1.35, RED, 0, H + 0.85, gz + 0.1));
  c.add(at(gableRoof(PW + 1.6, 16, 6, TILE), 0, H + 0.95, gz - 8.3), at(pediment(PW + 1.2, 5.6, 1, CREAM, WHITE), 0, H + 1, gz - 0.5));
  for (const e of [-1, 1]) { const len = Math.hypot(PW / 2 + 0.6, 5.6), o = box(len + 0.3, 0.2, 1.3, RED, 0, 0.1, 0); o.position.set(e * (PW / 4 + 0.3), H + 1 + 2.95, gz + 0.1); o.rotation.z = -e * Math.atan2(5.6, PW / 2 + 0.6); c.add(o); }
  for (const x of [-14, 14]) { c.add(at(classicalDoor(1.9, 4.2, { m: CREAM, trim: WHITE, fill: 'glass', top: null, depth: 0.3 }), x, 1, CZ + 0.02), at(classicalDoor(1.8, 3, { m: CREAM, trim: WHITE, shape: 'flat', fill: 'glass', top: 'cornice', depth: 0.3 }), x, G + 1.2, CZ + 0.02)); }
  c.add(at(classicalDoor(2, 4.4, { m: CREAM, trim: WHITE, fill: 'glass', top: null, depth: 0.35 }), 0, G + 0.7, gz + 0.02));
  for (const x of [-2.5, 2.5]) c.add(at(classicalDoor(1.4, 3.1, { m: CREAM, trim: WHITE, shape: 'flat', fill: 'glass', top: 'cornice', depth: 0.3 }), x, G + 0.7, gz + 0.02));
  for (const x of [-8.4, 8.4]) c.add(at(classicalDoor(1.4, 3.1, { m: CREAM, trim: WHITE, shape: 'flat', fill: 'glass', top: 'cornice', depth: 0.3 }), x, G + 0.7, gz + 0.02), at(classicalDoor(1.4, 3.1, { m: CREAM, trim: WHITE, shape: 'flat', fill: 'glass', top: null, depth: 0.3 }), x, 1, gz + 0.02));
  f.add(part('facade', at(mergeByMaterial(c), 0, PL, 0)));
  const pr = porch(12.4, 5, 4.3, { m: CREAM, trim: WHITE, cols: 4, r: 0.4, top: 'cornice', door: classicalDoor(3, 3.7, { m: CREAM, trim: WHITE, depth: 0.45, top: null }), stepsDown: PL });
  pr.add(box(13.1, 0.14, 5.5, RED, 0, 5.12, 2.75), box(12, 0.6, 4.8, CREAM, 0, 5.1, 2.4));
  f.add(at(mergeByMaterial(pr), 0, PL, gz));

  /* The red lines that follow every cornice. */
  const ln = new THREE.Group();
  for (const sx of [-1, 1]) ln.add(box(x1 - x0, 0.14, 0.16, RED, sx * (x0 + x1) / 2, H + 0.1, 0.58), box(x1 - x0, 0.14, 0.16, RED, sx * (x0 + x1) / 2, G + 0.06, 0.28));
  b.add(mergeByMaterial(ln));

  /* The dome over the central hall: two round white storeys, the lower the wider, and a half-round
     shell in red with small round windows in it, the national flag at the top. */
  const d = new THREE.Group(), by = H + 0.9, R = 8.2;
  d.add(box(20, 2.4, 20, CREAM, 0, by, 0), cyl(R + 1.5, R + 1.5, 3.4, CREAM, 0, by + 2.4, 0, 48), cyl(R + 1.8, R + 1.8, 0.35, WHITE, 0, by + 5.8, 0, 48), cyl(R + 1.84, R + 1.84, 0.12, RED, 0, by + 6.15, 0, 48));
  d.add(cyl(R + 0.5, R + 0.5, 2, WHITE, 0, by + 6.2, 0, 48), cyl(R + 0.8, R + 0.8, 0.3, WHITE, 0, by + 8.2, 0, 48), cyl(R + 0.84, R + 0.84, 0.12, RED, 0, by + 8.5, 0, 48));
  d.add(at(domeShell(R, TILE, { profile: 'round' }), 0, by + 8.6, 0));
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2, e = new THREE.Group();
    e.add(at(cyl(1.05, 1.05, 2, WHITE, 0, 0, 0, 20).rotateX(Math.PI / 2), 0, 0, 0), at(cyl(0.66, 0.66, 0.1, M.recess, 0, 0, 0, 20).rotateX(Math.PI / 2), 0, 0, 1.98));
    e.position.set(Math.sin(a) * (R * 0.72), by + 8.6 + R * 0.5, Math.cos(a) * (R * 0.72)); e.rotation.y = a; d.add(e);
  }
  d.add(cyl(1, 1.3, 0.5, WHITE, 0, by + 8.5 + R * 1.02, 0, 20));
  b.add(at(part('dome', mergeByMaterial(d), at(tricolour(6, 2.6), 0, by + 8.9 + R * 1.02, 0)), 0, 0, DZ));
  b.add(mergeByMaterial(s));

  addDetails(f, g);
  // From the lawn across Bailey Road, a little to the east of the axis.
  return { views: VIEWS, group: g, focus: f, view: [0.36, 0.15, 1.1], zoom: 0.62 };
}

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the forecourt', pos: [16, 2.7, 85], target: [0.0, 16, -28], fov: 52 },
  { id: 'portico', name: 'Portico and dome', box: [-14, 0, -16, 14, 38, 16], az: 20, el: 8 },
  { id: 'along', name: 'Along the front', pos: [-88, 7.6, 57], target: [-7.1, 15, 5.5], fov: 38 },
  { id: 'wings', name: 'Rear wings', box: [-71, 0, -71, 71, 24, 14], az: 150, el: 34 },
];
