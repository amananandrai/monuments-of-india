// The carved people of the temples: dancers, musicians and attendants after Konark's, a seated
// Buddha or Jina, and the standing leader of a modern statue. Each is sculpted as one skin from a signed distance
// field (js/sdf.js): about 2 units tall, on y = 0, facing +z, the body thrown into the three bends
// of the tribhanga, with the heavy earrings, girdle, bangles and coiled hair of Odishan carving.
import { ellipsoid as E, cone, chain, blend, mirrorX, sculpt, torus, sphere, lathe, roundBox } from '/js/sdf.js';
import { setHead } from '/js/parts/heads.js';

const loop = (c, rx, rz, r, tilt = 0, n = 22) => chain(Array.from({ length: n + 1 }, (_, k) => { const a = k / n * Math.PI * 2; return [c[0] + Math.cos(a) * rx, c[1] + Math.cos(a) * tilt - Math.max(0, Math.sin(a)) * 0.02, c[2] + Math.sin(a) * rz, r]; }), 0.01);
// Each pose: how far the hips swing, the elbows and hands (left is -x), what is held, the legs.
const POSES = {
  dancer: { sway: 0.11, L: [[-0.44, 1.72, 0.02], [-0.16, 2.0, 0.06]], R: [[0.4, 1.2, 0.08], [0.16, 1.08, 0.2]], leg: 'bent' },
  drummer: { sway: 0.05, L: [[-0.42, 1.22, 0.06], [-0.35, 1.08, 0.24]], R: [[0.42, 1.22, 0.06], [0.35, 1.08, 0.24]], drum: true },
  cymbals: { sway: -0.08, L: [[-0.4, 1.28, 0.1], [-0.08, 1.42, 0.27]], R: [[0.4, 1.28, 0.1], [0.08, 1.42, 0.27]], discs: true },
  flute: { sway: 0.1, L: [[-0.38, 1.36, 0.14], [-0.1, 1.68, 0.2]], R: [[0.36, 1.42, 0.16], [0.2, 1.68, 0.2]], flute: true, leg: 'cross' },
  mirror: { sway: -0.11, L: [[-0.4, 1.24, 0.04], [-0.22, 1.02, 0.12]], R: [[0.42, 1.36, 0.12], [0.3, 1.7, 0.22]], mirror: true, leg: 'cross' },
  branch: { sway: 0.12, L: [[-0.36, 1.85, 0], [-0.3, 2.12, 0.04]], R: [[0.4, 1.24, 0.02], [0.24, 1.0, 0.1]], leg: 'cross' },
  lover: { sway: 0.06, man: true, L: [[-0.4, 1.26, 0.06], [-0.3, 1.0, 0.16]], R: [[0.42, 1.32, 0.1], [0.52, 1.5, 0.16]] },
  thorn: { sway: 0.1, L: [[-0.48, 1.74, 0.02], [-0.36, 2.02, 0.1]], R: [[0.4, 1.26, -0.06], [0.3, 0.98, -0.2]], leg: 'lift' },
  chauri: { sway: 0.07, man: true, L: [[-0.4, 1.24, 0.04], [-0.24, 1.02, 0.14]], R: [[0.42, 1.3, 0.14], [0.34, 1.6, 0.22]], whisk: true },
  guard: { sway: 0.0, man: true, L: [[-0.4, 1.24, 0.04], [-0.24, 1.02, 0.14]], R: [[0.42, 1.24, 0.1], [0.44, 1.42, 0.26]], staff: true },
};
function field(pose) {
  const P = POSES[pose], s = P.sway, m = P.man, hx = s, cx = -s * 0.45, hd = [s * 0.35, 1.8, 0.04], W = m ? 0.9 : 1;
  const hip = (k) => [hx + k * 0.1, 0.98 + k * s * 0.35, 0];
  const legs = [], leg = (k, knee, foot, turn) => {
    const h = hip(k);
    legs.push([cone(h, knee, 0.125 * (m ? 0.9 : 1), 0.082), 0.08], [cone(knee, [foot[0], foot[1] + 0.07, foot[2]], 0.08, 0.045), 0.035], [E([foot[0] + turn * 0.05, foot[1] + 0.035, foot[2] + 0.06], [0.052, 0.04, 0.11]), 0.035], [torus([foot[0], foot[1] + 0.13, foot[2]], 0.056, 0.014), 0.008]);
  };
  const main = s >= 0 ? 1 : -1;
  leg(main, [hx * 0.7 + main * 0.09, 0.52, 0.03], [hx * 0.3 + main * 0.07, 0, 0], main);
  if (P.leg === 'bent') leg(-main, [hx - main * 0.27, 0.6, 0.12], [-main * 0.13, 0.03, 0.02], -main * 1.6);
  else if (P.leg === 'lift') leg(-main, [hx - main * 0.16, 0.56, 0.12], [hx - main * 0.3, 0.7, -0.24], -main);
  else if (P.leg === 'cross') leg(-main, [hx - main * 0.02, 0.55, 0.13], [hx * 0.3 + main * 0.17, 0, 0.1], main * 0.5);
  else leg(-main, [hx * 0.6 - main * 0.12, 0.52, 0.07], [-main * 0.13, 0, 0.05], -main);
  const sh = (k) => [cx + k * 0.215 * (m ? 1.12 : 1), 1.53 - k * s * 0.25, 0];
  const arm = ([el, ha], k) => [
    [E(sh(k), [0.075, 0.075, 0.07]), 0.05], [cone(sh(k), el, 0.057, 0.044), 0.03], [cone(el, ha, 0.045, 0.03), 0.025], [E(ha, [0.036, 0.045, 0.034]), 0.02],
    [torus([ha[0] * 0.8 + el[0] * 0.2, ha[1] * 0.8 + el[1] * 0.2, ha[2] * 0.8 + el[2] * 0.2], 0.036, 0.012), 0.008],
    [E([sh(k)[0] * 0.55 + el[0] * 0.45, sh(k)[1] * 0.55 + el[1] * 0.45, el[2] * 0.45 + 0.03], [0.045, 0.03, 0.045]), 0.012]];
  const parts = [
    [E([hx, 0.98, 0], [0.205 * W, 0.15, 0.15]), 0], ...legs,
    [cone([hx * 0.8, 1.06, 0], [cx, 1.36, 0], 0.12 * (m ? 1.05 : 0.93), 0.125), 0.08],
    [E([cx, 1.45, 0.005], [0.165 * (m ? 1.12 : 1), 0.14, 0.11]), 0.07],
    ...(m ? [[E([cx, 1.48, 0.06], [0.15, 0.09, 0.07]), 0.05]] : [[sphere([cx - 0.082, 1.46, 0.105], 0.078), 0.02], [sphere([cx + 0.082, 1.46, 0.105], 0.078), 0.02]]),
    ...arm(P.L, -1), ...arm(P.R, 1),
    [cone([cx, 1.55, 0], [hd[0], 1.7, 0.02], 0.06, 0.052), 0.03],
    // The head: a full oval face, brow, nose, lips; the hair drawn back into a great coil.
    [E(hd, [0.098, 0.125, 0.105]), 0.03], [E([hd[0], hd[1] - 0.045, hd[2] + 0.045], [0.07, 0.06, 0.06]), 0.04],
    [cone([hd[0], hd[1] + 0.02, hd[2] + 0.1], [hd[0], hd[1] - 0.025, hd[2] + 0.118], 0.012, 0.018), 0.012],
    [E([hd[0], hd[1] - 0.062, hd[2] + 0.1], [0.032, 0.013, 0.014]), 0.008],
    ...[-1, 1].flatMap((k) => [[E([hd[0] + k * 0.04, hd[1] + 0.018, hd[2] + 0.088], [0.024, 0.014, 0.014]), 0.006], [E([hd[0] + k * 0.042, hd[1] + 0.045, hd[2] + 0.088], [0.036, 0.008, 0.014]), 0.008], [torus([hd[0] + k * 0.115, hd[1] - 0.03, hd[2] - 0.0], 0.042, 0.02), 0.01], [E([hd[0] + k * 0.115, hd[1] - 0.03, hd[2] + 0.01], [0.03, 0.045, 0.045]), 0.01]]),
    ...(m ? [[E([hd[0], hd[1] + 0.1, hd[2] - 0.01], [0.105, 0.07, 0.11]), 0.02], [cone([hd[0], hd[1] + 0.12, hd[2] - 0.01], [hd[0], hd[1] + 0.27, hd[2] - 0.02], 0.085, 0.03), 0.02]]
      : [[E([hd[0], hd[1] + 0.06, hd[2] - 0.03], [0.112, 0.1, 0.11]), 0.015], [E([hd[0] - 0.09 * main, hd[1] + 0.09, hd[2] - 0.07], [0.1, 0.09, 0.09]), 0.02], [E([hd[0], hd[1] + 0.15, hd[2] + 0.03], [0.035, 0.035, 0.03]), 0.01]]),
    [loop([hd[0], hd[1] + 0.062, hd[2] - 0.005], 0.104, 0.112, 0.011, 0), 0.008],
    // Necklaces, the breast band's end, the girdle in three strands with its swags, the sash.
    [loop([cx, 1.575, 0.01], 0.085, 0.09, 0.012, 0), 0.006], [chain([[cx - 0.1, 1.57, 0.06, 0.012], [cx - 0.05, 1.44, 0.175, 0.012], [cx, 1.38, 0.15, 0.022], [cx + 0.05, 1.44, 0.175, 0.012], [cx + 0.1, 1.57, 0.06, 0.012]], 0.01), 0.008],
    [loop([hx, 1.06, 0], 0.185 * W, 0.148, 0.017, s * 0.35), 0.006], [loop([hx, 1.02, 0], 0.205 * W, 0.16, 0.013, s * 0.35), 0.006],
    ...[-2, -1, 0, 1, 2].map((k) => [chain([[hx + k * 0.062, 1.0, 0.155 - Math.abs(k) * 0.02, 0.012], [hx + k * 0.066, 0.9, 0.165 - Math.abs(k) * 0.02, 0.018]], 0.01), 0.008]),
    [chain([[hx + 0.02, 1.0, 0.16, 0.03], [hx * 0.8 + 0.01, 0.75, 0.15, 0.036], [hx * 0.5, 0.5, 0.12, 0.02]], 0.03), 0.02],
  ];
  if (P.drum) parts.push([cone([-0.34, 1.06, 0.27], [0, 1.06, 0.29], 0.1, 0.145), 0.01], [cone([0, 1.06, 0.29], [0.34, 1.06, 0.27], 0.145, 0.1), 0.01], [chain([[-0.2, 1.1, 0.3, 0.015], [-0.14, 1.5, 0.12, 0.015], [0, 1.6, 0.02, 0.015]], 0.02), 0.01], ...[-0.26, -0.13, 0, 0.13, 0.26].map((x) => [(a, b, c) => Math.max(Math.abs(a - x) - 0.012, Math.hypot(b - 1.06, c - 0.28) - 0.16 + Math.abs(x) * 0.14), 0.006]));
  if (P.discs) parts.push([E([-0.04, 1.44, 0.3], [0.025, 0.1, 0.1]), 0.006], [E([0.04, 1.44, 0.3], [0.025, 0.1, 0.1]), 0.006]);
  if (P.flute) parts.push([cone([-0.14, 1.735, 0.2], [0.46, 1.66, 0.2], 0.018, 0.016), 0.006]);
  if (P.mirror) parts.push([cone([0.3, 1.7, 0.23], [0.27, 1.82, 0.23], 0.014, 0.014), 0.006], [E([0.25, 1.9, 0.23], [0.085, 0.095, 0.022]), 0.006]);
  if (P.staff) parts.push([cone([0.45, 0.02, 0.28], [0.45, 1.95, 0.24], 0.022, 0.022), 0.01], [E([0.45, 2.0, 0.24], [0.055, 0.09, 0.05]), 0.02]);
  // The fly-whisk, its handle in the hand and its yak's tail falling behind the shoulder.
  if (P.whisk) parts.push([cone([0.32, 1.5, 0.25], [0.4, 1.95, 0.16], 0.018, 0.022), 0.006], [chain([[0.4, 1.95, 0.16, 0.035], [0.47, 2.06, 0.05, 0.06], [0.53, 1.92, -0.06, 0.07], [0.54, 1.66, -0.1, 0.03]], 0.03), 0.02]);
  if (P.leg === 'cross' && pose === 'branch') parts.push([chain([[-0.55, 1.95, -0.02, 0.03], [-0.3, 2.16, 0, 0.035], [0.05, 2.2, -0.02, 0.03]], 0.03), 0.02]);
  return { f: blend(parts), lo: [-0.68, -0.03, -0.3], hi: [0.68, 2.32, 0.5] };
}

// A Buddha or a Jina in meditation, about 2 high: the legs crossed in the lotus seat, soles up, the
// hands one on the other in the lap, the back straight, the lobes long, the curls rising to the
// ushnisha; on a low cushion of lotus petals.
function seated() {
  const petals = Array.from({ length: 18 }, (_, k) => { const a = (k + 0.5) / 18 * Math.PI * 2; return [E([Math.cos(a) * 0.7, 0.1, 0.06 + Math.sin(a) * 0.46], [0.13, 0.11, 0.12]), 0.01]; });
  const hd = [0, 1.62, 0.04], curls = (x, y, z) => 0.007 * Math.sin(x * 70) * Math.sin(y * 70) * Math.sin(z * 70);
  const hair = blend([[E([0, 1.68, 0.01], [0.168, 0.158, 0.175]), 0], [E([0, 1.845, -0.01], [0.085, 0.08, 0.085]), 0.03]]);
  const cap = (x, y, z) => Math.max(hair(x, y, z) + curls(x, y, z), 1.69 - y + Math.max(0, 0.06 - z) * -1.4);
  // The head is laid out at its own size, then set a quarter larger on a short neck.
  const small = blend([
    // The face: brows, lowered lids, nose and lips.
    [E(hd, [0.145, 0.18, 0.155]), 0], [E([0, 1.54, 0.1], [0.095, 0.08, 0.08]), 0.05], [cone([0, 1.655, 0.185], [0, 1.585, 0.215], 0.016, 0.027), 0.014],
    [mirrorX(E([0.062, 1.643, 0.166], [0.038, 0.018, 0.022])), 0.008], [mirrorX(chain([[0.02, 1.685, 0.19, 0.01], [0.07, 1.702, 0.178, 0.011], [0.115, 1.68, 0.145, 0.008]], 0.01)), 0.012], [E([0, 1.532, 0.188], [0.045, 0.011, 0.018]), 0.006], [E([0, 1.508, 0.182], [0.036, 0.013, 0.018]), 0.006],
    [mirrorX(E([0.152, 1.6, 0.01], [0.024, 0.07, 0.042])), 0.012], [mirrorX(E([0.15, 1.5, 0.015], [0.02, 0.06, 0.028])), 0.012], [cap, 0.006],
  ]), K = 1.27, head = (x, y, z) => small(x / K, 1.45 + (y - 1.4) / K, 0.03 + (z - 0.03) / K) * K;
  return { f: blend([
    [E([0, 0.07, 0.06], [0.74, 0.09, 0.5]), 0], ...petals,
    // The thighs out to the knees, the shins crossed before them, the soles turned up.
    [mirrorX(cone([0.13, 0.33, -0.02], [0.57, 0.27, 0.2], 0.17, 0.125)), 0.05], [mirrorX(cone([0.57, 0.26, 0.22], [-0.06, 0.28, 0.42], 0.12, 0.075)), 0.04], [mirrorX(E([0.21, 0.37, 0.36], [0.14, 0.045, 0.07])), 0.02],
    [E([0, 0.35, -0.04], [0.29, 0.2, 0.22]), 0.06], [cone([0, 0.5, -0.05], [0, 1.0, -0.03], 0.2, 0.235), 0.08], [E([0, 1.1, 0], [0.315, 0.2, 0.18]), 0.08], [mirrorX(E([0.33, 1.24, -0.01], [0.125, 0.115, 0.115])), 0.08],
    [mirrorX(cone([0.36, 1.21, -0.01], [0.47, 0.78, 0.0], 0.108, 0.09)), 0.03], [mirrorX(cone([0.47, 0.78, 0.0], [0.14, 0.5, 0.3], 0.09, 0.062)), 0.03],
    [E([0, 0.47, 0.34], [0.17, 0.038, 0.085]), 0.025], [E([0, 0.515, 0.33], [0.14, 0.032, 0.075]), 0.01], [cone([0, 1.24, 0], [0, 1.44, 0.02], 0.115, 0.108), 0.05],
    // The robe's edge, from the left shoulder across the chest.
    [chain([[0.27, 1.3, 0.06, 0.02], [0.12, 1.15, 0.165, 0.022], [-0.1, 0.94, 0.175, 0.022], [-0.24, 0.78, 0.1, 0.02]], 0.01), 0.02],
    [head, 0.03],
  ]), lo: [-0.92, -0.03, -0.55], hi: [0.92, 2.1, 0.66] };
}

// A leader as modern statues show one, no one in particular: 2 high, in a knee-length buttoned coat
// with a stand-up collar, narrow trousers and a folded cap, one arm at the side and a book held in
// the other.
function leader() {
  const coat = lathe([[0.235, 0.56], [0.228, 0.72], [0.2, 0.98], [0.172, 1.14], [0.2, 1.34], [0.215, 1.46], [0.16, 1.56], [0, 1.6]], { sz: 0.66, folds: 9, amp: 0.035, from: 0.56, to: 1.05 });
  const head = setHead({ open: 0.85, age: 0.35, iris: true, brows: 0.9, ears: 1.05 }, [0, 1.8, 0.035], 0.0112, {});
  return { f: blend([
    [coat, 0], [mirrorX(E([0.19, 1.49, 0], [0.085, 0.075, 0.08])), 0.05],
    [mirrorX(cone([0.095, 0.62, 0], [0.1, 0.06, 0], 0.095, 0.068)), 0.02], [mirrorX(E([0.11, 0.04, 0.06], [0.062, 0.045, 0.135])), 0.02],
    [cone([-0.235, 1.47, 0], [-0.3, 1.14, 0.02], 0.072, 0.058), 0.03], [cone([-0.3, 1.14, 0.02], [-0.285, 0.86, 0.09], 0.058, 0.046), 0.02], [E([-0.28, 0.77, 0.105], [0.03, 0.068, 0.045]), 0.015],
    [cone([0.235, 1.47, 0], [0.31, 1.15, -0.01], 0.072, 0.058), 0.03], [cone([0.31, 1.15, -0.01], [0.2, 1.08, 0.24], 0.058, 0.045), 0.02], [E([0.16, 1.08, 0.27], [0.055, 0.045, 0.035]), 0.015],
    [roundBox([0.14, 1.13, 0.225], [0.085, 0.11, 0.022], 0.006), 0.004],
    [cone([0, 1.56, 0.0], [0, 1.7, 0.02], 0.082, 0.066), 0.03], [torus([0, 1.585, 0.008], 0.083, 0.018), 0.01],
    // The opening of the coat and its buttons.
    [chain([[0, 1.54, 0.105, 0.007], [0, 1.34, 0.14, 0.007], [0, 1.12, 0.122, 0.007], [0, 0.6, 0.16, 0.007]], 0.005), 0.008], ...[1.47, 1.37, 1.27, 1.17, 1.07].map((y) => [sphere([0.022, y, 0.137 - Math.abs(y - 1.34) * 0.1], 0.012), 0.003]),
    [head, 0.012], [E([0, 1.845, 0.0], [0.094, 0.1, 0.112]), 0.02],
    // The cap, folded flat and pointed before and behind.
    [(x, y, z) => Math.max(E([0, 1.9, 0.01], [0.1, 0.12, 0.145])(x, y, z), 1.885 - y - z * 0.12), 0.004],
  ]), lo: [-0.42, -0.02, -0.24], hi: [0.44, 2.06, 0.36] };
}
export const FIGURES = Object.keys(POSES);
export const dancerGeo = (pose, h = 0.02) => sculpt(`carved-${pose}-${h}`, () => (pose === 'seated' ? seated() : pose === 'leader' ? leader() : field(pose)), { h, reach: 0.09, wear: 0.3 });
