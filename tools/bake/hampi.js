// The beasts of Vijayanagara's halls, as distance fields (js/sdf.js): the rearing yali of the pillars with
// its rider, standing on a little elephant (4 units high, its back against z = 0, facing +z); and one of
// the elephants before the stone chariot, harnessed, about 3.6 high.
import { ellipsoid as E, cone, chain, blend, torus, sphere, roundBox, mirrorX, surfaceNets, bakeCavities, carve } from '/js/sdf.js';
import { elephantSurface, nandiGeometry } from '/js/parts/animals.js';
const m = mirrorX, loopXY = (c, rx, ry, rz, r, n = 16) => chain(Array.from({ length: n + 1 }, (_, k) => { const a = k / n * Math.PI * 2; return [c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry, c[2] + Math.sin(a) * rz, r]; }), 0.01);
const YALI = () => {
  const curls = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { const a = -2.2 + j * 0.88; curls.push([sphere([Math.sin(a) * (0.33 - i * 0.012), 2.95 - i * 0.19, 0.44 + Math.cos(a) * 0.12 - i * 0.02], 0.075), 0.02]); }
  let f = blend([
    // The little elephant it stands on, its trunk curled round a tuft.
    [E([0, 0.44, 0.42], [0.36, 0.34, 0.5]), 0], [E([0, 0.56, 0.92], [0.27, 0.29, 0.25]), 0.12], [m(E([0.1, 0.78, 0.92], [0.13, 0.11, 0.13])), 0.06], [m(E([0.29, 0.54, 0.84], [0.055, 0.22, 0.17])), 0.03],
    [chain([[0, 0.52, 1.1, 0.12], [0, 0.32, 1.22, 0.09], [0, 0.12, 1.24, 0.07], [0.02, 0.09, 1.38, 0.05]], 0.04), 0.06], [m(cone([0.12, 0.42, 1.08], [0.15, 0.36, 1.32], 0.04, 0.02)), 0.02],
    ...[0.12, 0.7].map((z) => [m(cone([0.22, 0.36, z], [0.23, 0.06, z], 0.14, 0.12)), 0.08]), [m(sphere([0.2, 0.6, 1.1], 0.035)), 0.01], [loopXY([0, 0.46, 0.42], 0.375, 0.355, 0, 0.035), 0.01],
    // The yali: haunches, a long body rearing up the shaft, the deep chest.
    [m(E([0.2, 1.22, 0.36], [0.22, 0.32, 0.32])), 0.08], [cone([0, 1.25, 0.34], [0, 2.1, 0.48], 0.27, 0.33), 0.14], [E([0, 2.15, 0.58], [0.34, 0.36, 0.3]), 0.12],
    [m(cone([0.27, 1.16, 0.52], [0.33, 1.02, 0.92], 0.18, 0.12)), 0.06], [m(cone([0.33, 1.02, 0.92], [0.3, 0.8, 0.62], 0.11, 0.075)), 0.04], [m(E([0.3, 0.8, 0.72], [0.1, 0.075, 0.19])), 0.04],
    [m(cone([0.27, 2.2, 0.66], [0.36, 2.02, 1.08], 0.15, 0.1)), 0.06], [m(cone([0.36, 2.02, 1.08], [0.3, 2.34, 1.28], 0.095, 0.07)), 0.03], [m(E([0.29, 2.4, 1.34], [0.095, 0.1, 0.12])), 0.03], ...[-0.05, 0, 0.05].map((d) => [m(cone([0.29 + d, 2.4, 1.42], [0.29 + d, 2.32, 1.48], 0.028, 0.014)), 0.01]),
    [cone([0, 2.3, 0.6], [0, 2.75, 0.74], 0.28, 0.24), 0.1],
    // Its head: brows, bulging eyes, the open jaws, and the trunk that hangs from its snout.
    [E([0, 2.92, 0.86], [0.27, 0.25, 0.3]), 0.08], [E([0, 2.93, 1.14], [0.2, 0.13, 0.22]), 0.07], [E([0, 2.68, 1.04], [0.15, 0.07, 0.22]), 0.05], [m(sphere([0.15, 3.05, 1.06], 0.075)), 0.015], [m(chain([[0.05, 3.1, 1.16, 0.035], [0.17, 3.17, 1.08, 0.045], [0.28, 3.08, 0.96, 0.03]], 0.02)), 0.02],
    [m(cone([0.13, 2.86, 1.24], [0.13, 2.74, 1.28], 0.03, 0.012)), 0.01], [chain([[0, 2.98, 1.3, 0.1], [0, 2.86, 1.46, 0.085], [0, 2.55, 1.5, 0.07], [0, 2.2, 1.44, 0.06], [0, 1.9, 1.5, 0.05], [0, 1.82, 1.62, 0.045]], 0.04), 0.04],
    [m(chain([[0.18, 3.12, 0.8, 0.07], [0.3, 3.34, 0.72, 0.055], [0.28, 3.52, 0.82, 0.03]], 0.03)), 0.03], [m(E([0.3, 3.0, 0.78], [0.06, 0.13, 0.08])), 0.03], ...curls,
    [loopXY([0, 2.4, 0.62], 0.31, 0.06, 0.29, 0.045), 0.012], [loopXY([0, 1.75, 0.42], 0.34, 0.02, 0.33, 0.04), 0.012], [chain([[-0.3, 1.2, 0.12, 0.06], [-0.44, 1.5, 0.12, 0.055], [-0.4, 1.85, 0.14, 0.05], [-0.5, 2.05, 0.2, 0.075]], 0.03), 0.04],
    // The rider: astride its shoulders, a sword up, his hair in a bun to one side.
    [cone([0, 2.42, 0.12], [0, 2.9, 0.12], 0.17, 0.19), 0.04], [sphere([0, 3.24, 0.2], 0.135), 0.03], [cone([0, 3.0, 0.14], [0, 3.14, 0.17], 0.075, 0.07), 0.03], [E([0.06, 3.38, 0.13], [0.12, 0.09, 0.12]), 0.02], [sphere([0.17, 3.42, 0.1], 0.075), 0.02],
    [m(cone([0.14, 2.42, 0.2], [0.42, 2.22, 0.5], 0.12, 0.09)), 0.04], [m(cone([0.42, 2.22, 0.5], [0.42, 1.82, 0.42], 0.085, 0.055)), 0.03], [m(E([0.42, 1.76, 0.5], [0.05, 0.045, 0.11])), 0.02],
    [cone([0.2, 2.9, 0.14], [0.46, 3.0, 0.2], 0.07, 0.055), 0.03], [cone([0.46, 3.0, 0.2], [0.44, 3.3, 0.3], 0.055, 0.045), 0.02], [cone([0.44, 3.3, 0.3], [0.3, 3.85, 0.34], 0.035, 0.03), 0.01], [cone([-0.2, 2.9, 0.14], [-0.38, 2.66, 0.34], 0.07, 0.055), 0.03], [cone([-0.38, 2.66, 0.34], [-0.16, 2.62, 0.6], 0.055, 0.045), 0.02],
    [loopXY([0, 2.62, 0.12], 0.185, 0.0, 0.18, 0.035), 0.01], [loopXY([0, 3.0, 0.16], 0.13, 0.03, 0.12, 0.028), 0.01],
  ]);
  return carve(f, E([0, 2.8, 1.18], [0.14, 0.06, 0.2]), 0.03);
};
const ELEPHANT = () => { const e = elephantSurface(); return blend([[e, 0],
  [roundBox([0, 3.42, 0.05], [0.62, 0.1, 0.8], 0.06), 0.06], [loopXY([0, 2.35, 0.4], 1.12, 1.16, 0, 0.07), 0.02], [loopXY([0, 2.35, -0.35], 1.16, 1.17, 0, 0.07), 0.02], [m(chain([[1.0, 2.5, 1.0, 0.06], [1.15, 2.2, 0.2, 0.06], [1.02, 2.3, -1.4, 0.06], [0.3, 2.35, -2.1, 0.06]], 0.03)), 0.02],
  [m(chain([[0.1, 3.9, 1.95, 0.05], [0.35, 3.5, 2.42, 0.05], [0.4, 2.9, 2.62, 0.05]], 0.03)), 0.02], ...[0, 1, 2, 3, 4].map((k) => [sphere([0, 3.75 - k * 0.2, 2.35 + k * 0.09], 0.075), 0.01]), ...[-0.8, -0.4, 0, 0.4, 0.8].map((z) => [m(sphere([1.13, 1.55 + Math.abs(z) * 0.1, z], 0.075)), 0.01]), [loopXY([0, 0.42, 1.12], 0, 0, 0, 0.001), 0]]); };
export const yali = (h) => { const f = YALI(); return bakeCavities(surfaceNets(f, [-0.62, 0, -0.05], [0.62, 4, 1.72], h), f, 0.18, undefined, { wear: 0.25 }); };
export const elephant = (h) => { const f = ELEPHANT(); return bakeCavities(surfaceNets(f, [-1.65, -0.02, -2.4], [1.65, 4.05, 3.4], h), f, 0.5, undefined, { wear: 0.3 }); };
export const nandi = () => nandiGeometry();
// Lepakshi's Nagalinga: three coils of a serpent, about 4 high, its seven hoods spread over the place of
// the linga (which is set in separately, of black stone); it faces +z.
import { turn } from '/js/sdf.js';
export const naga = (h) => {
  const hoods = [], heads = [];
  for (let k = 0; k < 7; k++) {
    const a = (k - 3) * 0.37, big = 1 - Math.abs(k - 3) * 0.05, R = 1.02, cx = Math.sin(a) * R, cy = 2.72 + Math.cos(a) * 0.98, cz = -0.62 + 0.1 * Math.cos(a), tilt = (f) => turn(f, 'z', -a, [cx, cy, cz]);
    hoods.push([tilt(E([cx, cy - 0.12, cz], [0.3 * big, 0.52 * big, 0.1])), 0.05], [tilt(chain([[cx - 0.24, cy - 0.42, cz + 0.02, 0.045], [cx - 0.3, cy - 0.08, cz + 0.05, 0.05], [cx - 0.17, cy + 0.26, cz + 0.1, 0.05], [cx, cy + 0.36, cz + 0.14, 0.05], [cx + 0.17, cy + 0.26, cz + 0.1, 0.05], [cx + 0.3, cy - 0.08, cz + 0.05, 0.05], [cx + 0.24, cy - 0.42, cz + 0.02, 0.045]], 0.02)), 0.02]);
    heads.push([tilt(E([cx, cy + 0.2, cz + 0.17], [0.13, 0.15, 0.15])), 0.04], [tilt(E([cx, cy + 0.13, cz + 0.29], [0.085, 0.07, 0.1])), 0.03], ...[-1, 1].map((s) => [tilt(sphere([cx + s * 0.075, cy + 0.24, cz + 0.28], 0.032)), 0.006]), [tilt(E([cx, cy + 0.42, cz + 0.15], [0.05, 0.09, 0.05])), 0.02]);
    for (const d of [0.05, 0.19, 0.33, 0.47]) heads.push([tilt(E([cx, cy - d, cz + 0.095], [0.13, 0.032, 0.03])), 0.02]); // the plates of its throat
  }
  const coil = (y, R, r) => (x, yy, z) => { const q = Math.hypot(x, z) - R, a = Math.atan2(x, z); void a; return Math.hypot(q, yy - y) - r; };
  let f = blend([[coil(0.42, 1.2, 0.4), 0], [coil(1.02, 1.06, 0.36), 0.03], [coil(1.56, 0.92, 0.32), 0.03], [E([0, 0.8, 0], [0.95, 1.0, 0.95]), 0.04],
    [chain([[0.72, 1.6, -0.55, 0.3], [0.25, 1.85, -0.86, 0.32], [0, 2.3, -0.88, 0.34], [0, 2.7, -0.76, 0.34]], 0.08), 0.12], [E([0, 2.62, -0.74], [0.95, 0.62, 0.14]), 0.12], [E([0, 3.05, -0.64], [0.98, 0.72, 0.1]), 0.1], ...hoods, ...heads]);
  return bakeCavities(surfaceNets(f, [-1.75, 0, -1.7], [1.75, 4.35, 1.75], h), f, 0.22, undefined, { wear: 0.25 });
};
