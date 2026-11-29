import * as THREE from 'three';
import { mat, box, cyl, at, rng, inst, unitBox, ellipseWall } from '../helpers.js';
import { heightField, fbm, ridged, smooth } from '../parts/terrain.js';
import { detail } from '../detail.js';
import { nagaraTemple, trabeateGate } from '../parts/temples.js';
import { miniSpireGeo } from '../parts/sculpture.js';
import { addDetails } from '../details/palitana-temples.js';

const MARBLE = mat('#f1ede4', 0.6);
const SHADE = mat('#d6cebd', 0.8);

// Shatrunjaya hill: two summits crowded with more than 800 shrines inside fortified enclosures (tuks),
// joined by a saddle. Each summit is level at H only as far as its tuk's wall; from the wall the
// ground breaks away in a rocky scarp and then runs down in long hollow slopes, further along the
// spurs and shorter in the gullies between them, to a foot that sinks under the plain, so there is
// no seam. The walls' foundations go down into the scarp (buildPalitana), so nothing stands on a
// shelf. shatrunjaya(x, z) is the ground's height, read by the stair here and the trees in
// js/details/palitana-temples.js.
const H = 44, HILLS = [[-40, 1], [45, 0.85]];
export function shatrunjaya(x, z) {
  let y = 0;
  for (const [hx, s] of HILLS) {
    const dx = x - hx, dz = z / 0.7, d = Math.hypot(dx, dz), rt = 41 * s;
    // The foot's distance changes with the bearing from the summit: spurs and re-entrants.
    const a = Math.atan2(dz, dx), spur = fbm(hx + 90 * Math.cos(a), 90 * Math.sin(a), { scale: 0.016, octaves: 3 });
    const rb = (150 + 55 * spur) * s, t = d <= rt ? 1 : d >= rb ? 0 : (rb - d) / (rb - rt), u = 1 - t;
    // A scarp of about 6 m under the wall, then a slope that eases towards the foot.
    y = Math.max(y, H * Math.pow(t, 1.55) * (1 - 0.14 * smooth(0, 0.07, u)));
  }
  // The saddle between the summits, about 30 m up.
  y = Math.max(y, 30 * smooth(-40, -18, x) * (1 - smooth(18, 45, x)) * Math.exp(-((z / 0.7 / 34) ** 2)));
  // Rough on the flanks only, the summits level for the tuks: gullies cut between rounded spurs,
  // deepest half way down, and smaller knobs and hollows over them.
  const flank = smooth(0.5, 6, y) * (1 - smooth(H - 5, H - 0.3, y));
  y -= flank * 7 * (1 - ridged(x, z, { scale: 0.011, octaves: 3 })) * smooth(2, 14, y);
  y += flank * 2.6 * fbm(x, z, { scale: 0.035, octaves: 4 });
  return y - 0.4 * (1 - smooth(0, 3, y));
}

export function buildPalitana() {
  const g = new THREE.Group(), f = new THREE.Group(), R = rng(71);
  g.add(f);
  g.add(box(700, 0.2, 560, mat('#9aa166', 0.95)));
  g.add(heightField(560, 380, detail.low ? 130 : 230, shatrunjaya, { cx: -5, rock: ['#7d7552', '#8a8160', '#6f6a4f'], cover: '#8b8a5c', steep: 0.84, band: 5 }));
  // The pilgrim stair: about 3,800 steps in life, here a switchback of some 250 treads in seven legs
  // across the face of the higher summit, with a landing at every turn, up to the gate of the
  // Adinath tuk. Each tread is set into the slope under it, from below its lowest corner to above its
  // highest, so the hillside never crosses a step's top, and no tread is lower than the one before.
  const ground = (x, z) => Math.max(0, shatrunjaya(x, z));
  const CX = -40, TOP = H + 0.4, TW = 3.2, TD = 0.6, treads = [];
  const nodes = [[CX + 14, 96], ...[0, 1, 2, 3, 4, 5, 6].map((i) => [CX + (i % 2 ? -9 : 9), 84 - i * 7.4]), [CX, 30.6]];
  let top = 0;
  const put = (x, z, w, d, ry) => {
    const c = Math.cos(ry), sn = Math.sin(ry), corners = [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].map(([u, v]) => [x + u * c + v * sn, z - u * sn + v * c]);
    const lo = Math.min(...corners.map(([px, pz]) => ground(px, pz))) - 0.4;
    top = Math.min(TOP, Math.max(top, 0.26, ...corners.map(([px, pz]) => ground(px, pz) + 0.3)));
    treads.push([x, lo, z, w, top - lo, d, ry]);
  };
  for (let k = 1; k < nodes.length; k++) {
    const [x0, z0] = nodes[k - 1], [x1, z1] = nodes[k], len = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0), n = Math.floor(len / TD);
    for (let i = 1; i < n; i++) put(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, TW, TD + 0.02, ry);
    put(x1, z1, TW + 0.6, TW + 0.6, ry);
  }
  g.add(inst(unitBox(), treads, SHADE));
  const bodies = [], spires = [];
  for (const [cx, s] of [[-40, 1], [45, 0.85]]) {
    const r0 = 40 * s;
    for (let i = 0; i < 150; i++) {
      const a = R() * Math.PI * 2, d = Math.sqrt(R()) * r0 * 0.9, x = cx + Math.cos(a) * d, z = Math.sin(a) * d * 0.7, w = 2 + R() * 3;
      bodies.push([x, H, z, w, w * 0.8, w, R() * 0.4]);
      // Spires of every height, a few of them standing well above the rest.
      const tall = R() < 0.12 ? 2 + R() : 1;
      spires.push([x, H + w * 0.8, z, w * 0.8, w * (0.7 + R() * 1.1) * tall, w * 0.8, R() * 0.4]);
    }
    // The tuk's fortified wall; on the higher summit it opens on the south where the stair arrives.
    if (cx === CX) f.add(ellipseWall(r0, r0 * 0.7, Math.PI / 2 + 0.1, Math.PI * 2.5 - 0.1, 1.4, H - 7, H + 3.2, SHADE, cx, 0), at(trabeateGate(10, 4.6, 2.2, 3.2, 3.4, { m: MARBLE, trim: SHADE }), cx, H + 0.4, r0 * 0.7));
    else f.add(ellipseWall(r0, r0 * 0.7, 0, Math.PI * 2, 1.4, H - 7, H + 3.2, SHADE, cx, 0));
    // The paved floor of the tuk, 0.4 m above the hilltop and wholly within the wall, whose
    // foundations run 7 m down into the scarp: nothing of it shows outside.
    const slab = cyl(r0 * 0.99, r0 * 0.99, 0.6, SHADE, cx, H - 0.2, 0, 48);
    slab.scale.z = 0.7;
    f.add(slab);
  }
  f.add(inst(unitBox(), bodies, MARBLE), inst(miniSpireGeo(), spires, MARBLE));
  // The shrines' bodies, for their plinths, cornices and doors (js/details/palitana-temples.js).
  f.userData.shrines = bodies;
  // The principal temple of Adinath on the higher summit
  f.add(at(nagaraTemple({ w: 9, h: 15, m: MARBLE, shade: SHADE, plinth: 1.2, urus: 8, halls: [[11, 6, 4]] }), -40, H, -6));
  addDetails(f, g);
  return { group: g, focus: f, view: [0.55, 0.45, 1.2] };
}
