// The seated Shiva of Nageshwar, 25 m from the ground to his topknot, sculpted as a distance field
// (js/sdf.js) in metres on y = 0, facing +z, after photographs of the statue: ivory-painted concrete, its
// joints lined in ochre. He sits cross-legged on a mound hung with a tiger's skin, another over his left
// shoulder. Right hands: blessing, and holding the gilded trident; left hands: on the knee with a rosary, and
// raising the drum. Head and body are meshed apart, the head finer. Each vertex carries its paint (pw: red,
// green, blue, gloss).
import { ellipsoid as E, cone, chain, blend, torus, sphere, turn, mirrorX, slab, snap, smin, smax, bounded, surfaceNets, bakeCavities } from '/js/sdf.js';
import * as THREE from 'three';
const { sin, cos, abs, max, min, PI, hypot, atan2 } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const hash = (x, y, z) => { const v = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
const noise = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = (t) => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j), w = s(z - k), l = (a, b, t) => a + (b - a) * t, h = (a, b, c) => hash(i + a, j + b, k + c); return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w); };
const V = (a) => new THREE.Vector3(...a), A = (v) => v.toArray();
const around = (parts, c, r, m = 1.2) => bounded(blend(parts), c, r, m);

const comb = (X, Y, Z) => { const u = atan2(abs(X) + 0.2, Y + 0.9); return 0.085 * abs(sin(u * 11 + 0.45 * sin(Z * 2.2 + u * 3))) - 0.03; };
/* ---------- the head: H is its middle, the face about 4.6 high ---------- */
const H = [0, 18.95, 0.55], h = (x, y, z) => [x + H[0], y + H[1], z + H[2]];
const mir = (c, r) => mirrorX(E(h(...c), r)), mch = (pts, k = 0.03) => mirrorX(chain(pts.map(([x, y, z, r]) => [...h(x, y, z), r]), k));
const carveOut = (f, list) => (x, y, z) => { let d = f(x, y, z); for (const [g, k] of list) d = smax(d, -g(x, y, z), k); return d; };
function headParts() {
  let face = blend([
    [E(h(0, 0.75, -0.3), [2.0, 1.95, 2.2]), 0], [E(h(0, -0.55, 0.45), [1.62, 1.95, 1.72]), 0.9], [E(h(0, -1.5, 0.75), [1.08, 0.82, 1.2]), 0.7], [E(h(0, -1.98, 1.52), [0.46, 0.36, 0.42]), 0.5],
    [mir([0.98, -0.5, 1.4], [0.58, 0.5, 0.58]), 0.6], [E(h(0, 0.95, 1.35), [1.35, 0.75, 0.85]), 0.6],
    [mch([[0.2, 0.38, 2.12, 0.15], [0.62, 0.53, 2.1, 0.17], [1.08, 0.46, 1.82, 0.15], [1.42, 0.2, 1.32, 0.1]]), 0.3],
  ]);
  face = carveOut(face, [[mir([0.7, 0.05, 2.28], [0.56, 0.3, 0.36]), 0.32]]);
  face = blend([[face, 0],
    // The nose: a high straight bridge, a rounded tip and its wings.
    [cone(h(0, 0.36, 2.05), h(0, -0.5, 2.62), 0.15, 0.2), 0.22], [E(h(0, -0.62, 2.66), [0.25, 0.22, 0.24]), 0.16], [mir([0.25, -0.68, 2.42], [0.17, 0.16, 0.22]), 0.12],
    // The lips, full, their corners drawn a little up.
    [chain([[-0.66, -1.09, 1.84, 0.03], [-0.34, -1.12, 2.08, 0.06], [-0.1, -1.09, 2.2, 0.075], [0, -1.115, 2.2, 0.065], [0.1, -1.09, 2.2, 0.075], [0.34, -1.12, 2.08, 0.06], [0.66, -1.09, 1.84, 0.03]].map(([x, y, z, r]) => [...h(x, y, z), r]), 0.04), 0.09],
    [chain([[-0.54, -1.18, 1.9, 0.03], [-0.25, -1.285, 2.08, 0.08], [0, -1.31, 2.13, 0.095], [0.25, -1.285, 2.08, 0.08], [0.54, -1.18, 1.9, 0.03]].map(([x, y, z, r]) => [...h(x, y, z), r]), 0.05), 0.09]]);
  face = carveOut(face, [
    [chain([[-0.7, -1.06, 1.9, 0.018], [-0.3, -1.185, 2.18, 0.022], [0, -1.19, 2.28, 0.022], [0.3, -1.185, 2.18, 0.022], [0.7, -1.06, 1.9, 0.018]].map(([x, y, z, r]) => [...h(x, y, z), r]), 0.01), 0.05],
    [mirrorX(E(h(0.13, -0.86, 2.58), [0.075, 0.08, 0.1])), 0.04], [cone(h(0, -0.86, 2.42), h(0, -1.0, 2.44), 0.045, 0.06), 0.08], [E(h(0, -1.62, 2.06), [0.36, 0.07, 0.14]), 0.22], [mch([[0.4, -0.7, 2.32, 0.02], [0.62, -0.95, 2.12, 0.015]]), 0.14]]);
  // The eyes, half closed: a ball in the socket, the upper lid drawn far down over it, the lower lid under it.
  const ec = h(0.7, 0.03, 1.68), er = 0.46, ball = sphere([abs(ec[0]), ec[1], ec[2]], er), up = (x, y, z) => smax(sphere(ec, er + 0.065)(abs(x), y, z), -(y - (ec[1] + 0.16 - 0.2 * ((abs(x) - ec[0]) / 0.4) ** 2)), 0.03), lo = (x, y, z) => smax(sphere(ec, er + 0.05)(abs(x), y, z), y - (ec[1] - 0.17 + 0.14 * ((abs(x) - ec[0]) / 0.4) ** 2), 0.03);
  const eye = mirrorX(ball), P = [[face, 0, 'skin'], [eye, 0.0, 'eye'], [up, 0.05, 'lid'], [lo, 0.05, 'skin'],
    [mirrorX(chain([[0.2, 0.42, 2.6, 0.05], [0.42, 0.56, 2.6, 0.07], [0.7, 0.64, 2.5, 0.075], [1.0, 0.6, 2.3, 0.065], [1.24, 0.48, 2.0, 0.05], [1.44, 0.3, 1.7, 0.025]].map(([x, y, z, q]) => [...snap(face, h(x, y, z), 0.01), q]), 0.03)), 0.03, 'dark'],
    // Ears with long lobes, and rings in them.
    [mirrorX(carveOut(blend([[E(h(1.98, -0.05, -0.05), [0.2, 0.62, 0.42]), 0], [E(h(1.95, -0.72, 0.08), [0.13, 0.3, 0.2]), 0.12]]), [[E(h(2.16, 0.02, 0.06), [0.13, 0.4, 0.24]), 0.08]])), 0.12, 'skin'],
    [mirrorX(turn(torus(h(1.97, -1.3, 0.12), 0.46, 0.12), 'x', PI / 2, h(1.97, -1.3, 0.12))), 0.02, 'cream']];
  // The hair, combed back from the brow in long waves, falling behind the ears over the back of the neck; on the
  // crown one tall knot, bound at its foot, and the crescent standing before it.
  const cap = (x, y, z) => { const X = x, Y = y - H[1], Z = z - H[2], line = Y - (1.36 - 0.12 * X * X - (Z < 1.35 ? (1.35 - Z) * 1.25 : 0)); return smax(E(h(0, 0.76, -0.45), [2.24, 2.1, 2.42])(x, y, z) + comb(X, Y, Z), -line, 0.07); };
  const fall = (x, y, z) => { const Y = y - H[1]; const d = blend([[cone(h(0, 0.2, -1.6), h(0, -2.4, -1.35), 1.85, 1.75), 0], [mirrorX(cone(h(1.5, -0.4, -1.1), h(2.7, -3.6, -0.75), 0.85, 0.62)), 0.6], [cone(h(0, -2.2, -1.6), h(0, -5.2, -2.1), 1.9, 1.1), 0.6]])(x, y, z); return d > 0.7 ? d : d + 0.075 * abs(sin(x * 4.2 + 0.5 * sin(Y * 2.1))) - 0.03; };
  P.push([cap, 0.03, 'hair'], [fall, 0.25, 'hair']);
  const kc = h(0, 3.05, -0.55), knot = (x, y, z) => { const X = x - kc[0], Y = y - kc[1], Z = z - kc[2], a = atan2(X, Z); return blend([[E(kc, [0.92, 0.92, 0.92]), 0], [E([kc[0], kc[1] + 0.95, kc[2] + 0.02], [0.55, 0.62, 0.55]), 0.35]])(x, y, z) + 0.05 * abs(sin(a * 5 + Y * 2.6)); };
  P.push([knot, 0.05, 'hair'], [torus([kc[0], kc[1] - 0.78, kc[2]], 0.82, 0.2), 0.05, 'cream']);
  const mc = h(-0.25, 3.05, 0.78), crescent = (x, y, z) => { const X = x - mc[0], Y = y - mc[1], Z = z - mc[2]; return max(hypot(X, Y) - 0.8, 0.7 - hypot(X, Y - 0.34), abs(Z) - 0.12); }; P.push([turn(crescent, 'y', 0.35, mc), 0.01, 'cream']);
  return P;
}

/* ---------- hands ---------- */
// A hand: wrist w, its length along d, the palm turned to n; side: which way the thumb lies; curl 0..1.
function hand(w, d, n, side, { curl = [0.1, 0.06, 0.06, 0.12], spread = 0.06, s = 1, thumb = 0.5 } = {}) {
  const D = V(d).normalize(), N = V(n).addScaledVector(D, -V(n).dot(D)).normalize(), S = D.clone().cross(N).multiplyScalar(side), W = V(w), at = (l, a, o) => W.clone().addScaledVector(S, l * s).addScaledVector(D, a * s).addScaledVector(N, o * s), L = [];
  L.push([slab(A(at(0, 0.2, 0)), A(at(0, 1.95, 0)), 0.8 * s, 0.3 * s, A(N), 0.28 * s), 0.35 * s, 'skin'], [E(A(at(0.52, 0.75, 0.2)), [0.42 * s, 0.6 * s, 0.4 * s]), 0.3 * s, 'skin'], [E(A(at(-0.45, 0.8, 0.14)), [0.36 * s, 0.6 * s, 0.34 * s]), 0.3 * s, 'skin']);
  [[0.6, 1.65], [0.2, 1.85], [-0.2, 1.72], [-0.58, 1.38]].forEach(([l, len], i) => { const c = curl[i], P = []; let p = at(l, 1.8, 0), a = 0; const r = [0.235, 0.215, 0.19, 0.155]; for (let j = 0; j < 4; j++) { P.push([...A(p), r[j] * s * (i === 3 ? 0.85 : 1)]); if (j < 3) { a += c * 1.5; const q = [0.44, 0.31, 0.25][j] * len * s; p = p.clone().addScaledVector(D, cos(a) * q).addScaledVector(N, sin(a) * q).addScaledVector(S, l * spread * q * 2); } } L.push([chain(P, 0.05), 0.12 * s, 'skin']); });
  L.push([chain([[...A(at(0.62, 0.6, 0.1)), 0.33 * s], [...A(at(0.62 + 0.62 * thumb, 1.2, 0.3)), 0.27 * s], [...A(at(0.62 + 0.72 * thumb, 1.85, 0.42)), 0.2 * s]], 0.06), 0.2 * s, 'skin']); return L;
}
// A fist closed round a rod along `ax` through c.
function fist(c, ax, back, s = 1) { const X = V(ax).normalize(), B = V(back).addScaledVector(X, -V(back).dot(X)).normalize(), S = X.clone().cross(B), C = V(c), L = [[E(A(C.clone().addScaledVector(B, 0.42 * s)), [0.72 * s, 0.85 * s, 0.72 * s]), 0.3, 'skin']]; for (let i = 0; i < 4; i++) { const o = C.clone().addScaledVector(X, (i - 1.5) * 0.4 * s), P = []; for (let j = 0; j <= 6; j++) { const a = -0.7 + j * 0.72; P.push([...A(o.clone().addScaledVector(B, cos(a) * 0.52 * s).addScaledVector(S, sin(a) * 0.52 * s)), (0.24 - 0.012 * j) * s]); } L.push([chain(P, 0.05), 0.06, 'skin']); } L.push([chain([[...A(C.clone().addScaledVector(B, 0.5 * s).addScaledVector(X, 0.7 * s).addScaledVector(S, -0.2 * s)), 0.28 * s], [...A(C.clone().addScaledVector(B, -0.1 * s).addScaledVector(X, 0.95 * s).addScaledVector(S, -0.6 * s)), 0.24 * s], [...A(C.clone().addScaledVector(B, -0.55 * s).addScaledVector(X, 0.7 * s).addScaledVector(S, -0.2 * s)), 0.18 * s]], 0.06), 0.1, 'skin']); return L; }

/* ---------- the body ---------- */
const TOP = 5.4, TR = [-6.7, -0.5]; // the mound's top; the trident's foot (x, z)
const HR = [-8.2, 13.7, 6.3], HL = [6.75, 10.35, 4.9], GR = [TR[0], 16.4, TR[1]], GL = [8.0, 18.1, -0.75], SH = 16.55;
const DRUM = [GL[0], GL[1] + 0.55, GL[2] + 0.55];
function bodyParts() {
  const m = mirrorX, P = [];
  let torso = blend([[E([0, 7.9, -0.2], [3.7, 2.2, 2.9]), 0], [E([0, 10.6, -0.05], [2.95, 2.5, 2.15]), 1.2], [E([0, 14.2, -0.15], [3.65, 3.3, 2.35]), 1.6], [m(E([1.7, 15.0, 1.25], [1.8, 1.3, 0.98])), 0.6], [m(E([3.55, SH, -0.2], [1.65, 1.35, 1.5])), 1.1], [m(cone([0.8, 17.6, -0.4], [3.9, 17.0, -0.3], 0.95, 0.85)), 0.9], [cone([0, 17.0, -0.2], [0, 20.2, 0.45], 1.42, 1.28), 0.8], [m(chain([[0.35, 16.9, 1.5, 0.12], [1.7, 17.2, 1.3, 0.15], [3.4, 17.35, 0.5, 0.14]], 0.05)), 0.35], [m(E([3.0, 13.4, 0.25], [0.85, 2.1, 1.25])), 0.8]]);
  torso = carveOut(torso, [[E([0, 9.9, 2.45], [0.2, 0.26, 0.3]), 0.2], [cone([0, 11.4, 2.55], [0, 16.4, 2.2], 0.07, 0.07), 0.5], [m(chain([[0.2, 13.8, 2.3, 0.06], [1.6, 13.65, 2.35, 0.07], [3.0, 14.2, 1.55, 0.05]], 0.02)), 0.3]]);
  P.push([torso, 0, 'skin'], [m(E([1.8, 14.65, 2.24], [0.2, 0.2, 0.1])), 0.05, 'lip']);
  const limb = (a, b, c, r) => [[cone(a, b, r[0], r[1]), 0.6, 'skin'], [E(V(a).lerp(V(b), 0.42).toArray(), [r[0] * 1.02, r[0] * 1.25, r[0] * 1.02]), 0.5, 'skin'], [cone(b, c, r[1], r[2]), 0.4, 'skin'], [E(V(b).lerp(V(c), 0.28).toArray(), [r[1] * 1.03, r[1] * 1.03, r[1] * 1.03]), 0.4, 'skin']];
  const AR = [[-4.2, SH, 0.1], [-5.5, 11.8, 1.7]], AL = [[4.2, SH, 0.1], [6.5, 12.1, 0.9]], BR = [[-3.9, SH, -0.95], [-7.0, 13.0, -2.0]], BL = [[3.9, SH, -0.95], [8.3, 13.3, -1.9]], WR = [GR[0] + 0.25, GR[1] - 0.95, GR[2] - 0.62], WL = [GL[0] + 0.25, GL[1] - 1.1, GL[2] - 0.55];
  P.push(...limb(...AR, HR, [1.22, 0.98, 0.7]), ...limb(...AL, HL, [1.22, 0.98, 0.7]), ...limb(...BR, WR, [1.1, 0.92, 0.66]), ...limb(...BL, WL, [1.1, 0.92, 0.66]));
  P.push(...hand(HR, [-0.12, 1, 0.1], [0.08, -0.1, 1], -1, { s: 1.12, thumb: 0.7 }), ...hand(HL, [0.16, -0.36, 1], [0, -1, -0.36], 1, { s: 1.08, curl: [0.26, 0.3, 0.32, 0.34], thumb: 0.35 }), ...fist(GR, [0, 1, 0], [0.3, 0, -0.95], 1.05), ...fist([GL[0], GL[1] + 0.45, GL[2] + 0.25], [1, 0, 0], [0.0, -0.35, -0.9], 1.0));
  // Legs: the left folded under, its foot showing before the right knee; the right laid over it, sole turned up.
  const thigh = (q) => cone([q * 1.9, 7.5, 0.1], [q * 8.1, 7.2, 3.5], 2.0, 1.72);
  P.push([thigh(1), 0.8, 'skin'], [thigh(-1), 0.8, 'skin'], [cone([8.1, 7.05, 3.8], [-3.5, 6.35, 6.1], 1.6, 0.86), 0.45, 'skin'], [cone([-8.1, 7.1, 3.7], [3.0, 8.35, 5.4], 1.55, 0.84), 0.45, 'skin'], [E([4.6, 6.85, 4.7], [2.8, 1.35, 1.3]), 0.5, 'skin'], [E([-4.6, 7.4, 4.5], [2.7, 1.35, 1.3]), 0.5, 'skin'], [m(E([8.35, 7.7, 4.4], [1.2, 1.1, 1.2])), 0.5, 'skin']);
  const foot = (c, d, n) => { const D = V(d).normalize(), N = V(n).addScaledVector(D, -V(n).dot(D)).normalize(), S = D.clone().cross(N), C = V(c), at = (a, l, o) => A(C.clone().addScaledVector(D, a).addScaledVector(S, l).addScaledVector(N, o)), L = [[slab(at(-0.4, 0, 0), at(2.6, 0, 0), 0.76, 0.44, A(N), 0.42), 0.5, 'skin'], [E(at(-0.35, 0, 0), [0.78, 0.78, 0.78]), 0.4, 'skin'], [E(at(2.2, 0.1, 0.08), [0.85, 0.6, 0.8]), 0.3, 'skin']]; [[0.6, 0.38, 0.95], [0.18, 0.26, 1.0], [-0.13, 0.24, 0.92], [-0.42, 0.22, 0.8], [-0.7, 0.2, 0.64]].forEach(([l, q0, q]) => L.push([cone(at(2.7, l, 0.05), at(2.75 + q * 0.75, l * 1.08, 0.16), q0, q0 * 0.92), 0.06, 'skin'])); return L; };
  P.push(...foot([3.7, 8.6, 5.55], [0.9, 0.42, -0.2], [-0.2, 0.5, 0.85]), ...foot([-4.1, 6.25, 6.15], [-1, 0.02, -0.1], [0, 0.25, 1]));
  // The tiger's skin: over the left shoulder and half the chest, a fringed fold round the waist, and a piece
  // across the right thigh.
  const rag = (t) => 0.12 * sin(t * 5.1) + 0.1 * sin(t * 11.3 + 1), hide = (x, y, z) => 0.035 * sin(y * 9 + 1.4 * sin(x * 3 + z * 3));
  const chest = (x, y, z) => { const d = torso(x, y, z); if (d > 0.8) return d; const e = y > 15.6 ? 1.5 + (y - 15.6) * 0.45 : y > 12 ? 1.5 - (15.6 - y) * 0.52 : -0.37 - (12 - y) * 0.5; return max(d - 0.17 - hide(x, y, z), (e + rag(y) - x) * 0.8, y - 17.95 - 0.2 * sin(z * 3), y > 13.5 ? (x - 4.35 + rag(y * 1.3)) * 0.8 : -9); };
  P.push([chest, 0.03, 'fur']);
  const skirt = (x, y, z) => { const a = atan2(x, z), r0 = E([0, 9.2, -0.15], [3.65, 6, 2.85])(x, y, z); return max(r0 - 0.35 - 0.12 * abs(sin(a * 14 + 0.4 * sin(y * 3))) - 0.1 * clamp(10.9 - y), y - 10.75 - 0.08 * sin(a * 9), 8.95 + 0.28 * abs(sin(a * 9 + 1)) + 0.15 * sin(a * 23) - y); };
  P.push([skirt, 0.03, 'pelt']);
  const wrap = (x, y, z) => { const d = thigh(-1)(x, y, z); return max(d - 0.16 - hide(x, y, z), -0.75 - (y - 7.9) + rag(x) * 1.5, (-6.4 - x) + rag(z * 2)); }; P.push([wrap, 0.03, 'fur']);
  const T = P.map(([f, k]) => [f, k]), skin = blend(T), front = (x, y, o) => { let z = 5; for (let k = 0; k < 120; k++) { const e = min(torso(x, y, z), chest(x, y, z)) - o; if (e < 0.004 || z < -1) break; z -= max(e * 0.7, 0.006); } return [x, y, z]; };
  // One great rosary, doubled, of rough brown beads.
  const beads = (pts, r, tag = 'bead', gap = 1.8) => { let run = 1e9; const out = [], L = []; for (let i = 0; i < pts.length; i++) { if (i) run += hypot(...pts[i].map((v, k) => v - pts[i - 1][k])); if (run >= r * gap) { out.push(pts[i]); run = 0; } } const lump = (q) => { const f = sphere(q, r); return (x, y, z) => { const d = f(x, y, z); return d > 0.2 ? d : d + 0.035 * sin(x * 22) * sin(y * 22) * sin(z * 22); }; }; for (let i = 0; i < out.length; i += 6) { const g = out.slice(i, i + 6), c = g.reduce((a, q) => a.map((v, k) => v + q[k] / g.length), [0, 0, 0]), R = max(...g.map((q) => hypot(...q.map((v, k) => v - c[k])))) + r; L.push([around(g.map((q) => [lump(q), 0]), c, R, 0.5), 0.015, tag]); } return L; };
  const loop = (w, d, r) => Array.from({ length: 500 }, (_, i) => { const x = (i / 499 - 0.5) * 2 * w, y = 17.6 - d * (1 - (abs(x) / w) ** 2.6); return front(x, y, r * 0.8); });
  P.push(...beads(loop(2.35, 6.0, 0.36), 0.36), ...beads(loop(1.7, 4.95, 0.33), 0.33));
  const ring = (a, b, t, r, R, tag) => { const D = V(b).sub(V(a)), c = V(a).addScaledVector(D, t), d = D.normalize(), u = V([0.3, 0.2, 1]).cross(d).normalize(), w = d.clone().cross(u); return [chain(Array.from({ length: 25 }, (_, i) => { const g = i / 24 * PI * 2; return [...A(c.clone().addScaledVector(u, cos(g) * R).addScaledVector(w, sin(g) * R)), r]; }), 0.02), 0.015, tag]; };
  P.push(ring(AR[1], HR, 0.92, 0.2, 0.96, 'cream'), ring(AL[1], HL, 0.9, 0.2, 0.96, 'cream'), ring(BR[1], WR, 0.82, 0.2, 0.93, 'cream'), ring(BL[1], WL, 0.84, 0.2, 0.93, 'cream'), ring([8.1, 7.05, 3.8], [-3.5, 6.35, 6.1], 0.93, 0.19, 1.1, 'cream'), ring([-8.1, 7.1, 3.7], [3.0, 8.35, 5.4], 0.92, 0.19, 1.08, 'cream'));
  P.push(...beads(Array.from({ length: 150 }, (_, i) => { const t = i / 149 * PI * 2; return [7.55 + sin(t) * 1.15, 9.35 + cos(t) * 0.35 - 0.3 * max(0, -cos(t)), 6.55 + 0.75 * cos(t) + 0.45 * sin(t)]; }), 0.17));
  // Cobras for armlets, their heads raised at the front.
  for (const [a, b, q] of [[...AR, -1], [...AL, 1]]) { P.push(ring(a, b, 0.42, 0.2, 1.3, 'snake')); const c = V(a).lerp(V(b), 0.42), o = [c.x - q * 0.35, c.y, c.z + 1.32]; P.push([chain([[...o, 0.2], [o[0], o[1] + 0.35, o[2] + 0.18, 0.2], [o[0], o[1] + 0.8, o[2] + 0.12, 0.17]], 0.05), 0.05, 'snake'], [E([o[0], o[1] + 0.72, o[2] + 0.16], [0.34, 0.45, 0.13]), 0.08, 'hood'], [E([o[0], o[1] + 1.12, o[2] + 0.3], [0.17, 0.14, 0.27]), 0.08, 'snake'], [chain([[o[0], o[1], o[2], 0.18], [o[0] - q * 0.1, o[1] - 0.5, o[2] + 0.1, 0.13], [o[0] - q * 0.35, o[1] - 0.85, o[2], 0.05]], 0.05), 0.05, 'snake']); }
  // The trident, gilded, its prongs like flames; the drum, one skin to the front, its strikers hanging.
  const [tx, tz] = TR; P.push([cone([tx, TOP, tz], [tx, 18.4, tz], 0.24, 0.24), 0.02, 'gold'], [E([tx, 18.35, tz], [0.5, 0.2, 0.5]), 0.05, 'gold'], [E([tx, 18.7, tz], [0.42, 0.26, 0.42]), 0.05, 'gold'], [(x, y, z) => { const t = clamp((y - 18.8) / 3.3), w = 0.12 + 0.36 * sin(PI * min(1, t * 0.95 + 0.1)) * (1 - t); return max(abs(x - tx) - w, abs(z - tz) - 0.12 * (1 - 0.6 * t), 18.7 - y, y - 22.1) * 0.8; }, 0.04, 'gold'], ...[-1, 1].map((q) => [chain([[tx, 18.95, tz, 0.2], [tx + q * 0.7, 19.0, tz, 0.24], [tx + q * 1.12, 19.55, tz, 0.24], [tx + q * 1.02, 20.3, tz, 0.19], [tx + q * 0.8, 20.9, tz, 0.12], [tx + q * 0.98, 21.5, tz, 0.03]], 0.08), 0.05, 'gold']));
  { const c = DRUM, dr = blend([[cone([c[0], c[1], c[2] - 1.0], c, 1.12, 0.42), 0], [cone(c, [c[0], c[1], c[2] + 1.0], 0.42, 1.12), 0.05]]); P.push([(x, y, z) => smax(dr(x, y, z), abs(z - c[2]) - 1.0, 0.05), 0.02, 'drum']); for (const q of [-1, 1]) P.push([chain([[c[0] - 0.1, c[1] - 0.4, c[2] + 0.4, 0.07], [c[0] + q * 0.3 - 0.1, c[1] - 1.5, c[2] + 0.75, 0.07], [c[0] + q * 0.38 - 0.1, c[1] - 2.5, c[2] + 0.7, 0.07]], 0.02), 0.02, 'cream'], [sphere([c[0] + q * 0.38 - 0.1, c[1] - 2.65, c[2] + 0.7], 0.2), 0.02, 'cream']); }
  return { P, skin, front };
}
// The cobras: a great one across the collar, rearing over his right shoulder; its tail down over the left
// shoulder, curling on the chest; and a third rearing from the right thigh.
function cobra(c, up, face, s) { // c: the hood's foot; up: how high the head stands; face: the way it looks
  const R = (f) => turn(f, 'y', face, c), hc = [c[0], c[1] + up * 0.62, c[2] + 0.12];
  return [[R(chain([[c[0], c[1] - 0.3, c[2] - 0.1, 0.42 * s], [c[0], c[1] + up * 0.35, c[2] - 0.05, 0.4 * s], [c[0], c[1] + up * 0.72, c[2] + 0.02, 0.34 * s], [c[0], c[1] + up * 0.95, c[2] + 0.2, 0.3 * s]], 0.08)), 0.06, 'snake'], [R((x, y, z) => { const X = x - hc[0], Y = (y - hc[1]) / 1.75, Z = z - hc[2], q = hypot(X / (0.88 * s), Y / s); return max((q - 1) * 0.75, abs(Z + 0.25 * X * X / s - 0.04) - 0.2 * s * (1.2 - q * 0.7)); }), 0.15, 'hood', face, hc], [R(E([c[0], c[1] + up, c[2] + 0.5 * s], [0.44 * s, 0.32 * s, 0.78 * s])), 0.22, 'snake'], [R(mirrorAt(c[0], sphere([c[0] + 0.24 * s, c[1] + up + 0.12, c[2] + 0.72 * s], 0.09 * s))), 0.01, 'dark']];
}
const mirrorAt = (x0, f) => (x, y, z) => f(x0 + abs(x - x0), y, z);
// A chain's points [x, y, z, radius], drawn through a smooth curve.
const curve = (L, n = 5) => { const at = (i) => L[max(0, min(L.length - 1, i))], out = []; for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1, 2, 3].map((j) => { const a = at(i - 1)[j], b = at(i)[j], c = at(i + 1)[j], d = at(i + 2)[j]; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); })); } out.push(L[L.length - 1]); return out; };
function snakeParts(front) {
  const P = [], f = (x, y, o) => front(x, y, o);
  P.push([chain(curve([[-3.15, 18.0, 0.55, 0.42], ...[[-2.5, 17.55], [-1.5, 17.5], [-0.4, 17.62], [0.8, 17.8]].map(([x, y]) => [...f(x, y, 0.36), 0.42]), [2.0, 18.15, 1.05, 0.43], [2.75, 18.35, 0.0, 0.43], [2.2, 18.5, -1.3, 0.4]]), 0.05), 0.04, 'snake']);
  P.push([chain(curve([[1.6, 18.5, -1.5, 0.4], [2.7, 18.35, -0.35, 0.42], ...[[2.65, 17.6], [2.2, 16.5], [1.5, 15.5], [0.75, 14.6], [0.1, 13.75], [-0.45, 13.3], [-0.95, 13.4], [-1.05, 13.95]].map(([x, y], i) => [...f(x, y, 0.5 - i * 0.03), 0.42 - i * 0.042])]), 0.05), 0.04, 'snake']);
  P.push(...cobra([-3.35, 18.1, 0.75], 2.75, -0.7, 1), ...cobra([-6.1, 9.0, 3.1], 3.4, -0.35, 0.92));
  P.push([chain([[-6.1, 8.9, 3.1, 0.4], [-5.4, 9.05, 2.2, 0.4], [-4.4, 9.2, 1.7, 0.36], [-3.6, 9.4, 1.9, 0.25]], 0.05), 0.05, 'snake']); return P;
}
// The seat: a tall mound of rose-coloured concrete, the tiger's skin hung over it in scallops, the tiger's
// face looking out at the front.
const GAP = [[-0.78, 0.4, 3.5], [0.42, 0.36, 3.7], [1.25, 0.34, 3.4], [2.05, 0.36, 3.6], [2.9, 0.36, 3.5], [-2.3, 0.38, 3.6], [-1.6, 0.32, 3.4]];
const hang = (a) => { let y = -1; for (const [c, w, q] of GAP) { let d = abs(a - c); d = min(d, PI * 2 - d) / w; if (d < 1) y = max(y, q * sqrt(1 - d * d)); } return y; }, sqrt = Math.sqrt;
function seatParts() {
  const body = (x, y, z) => { const q = hypot(x / 1.16, z), R = 9.55 - 0.36 * y + 0.9 * max(0, 1 - y / 1.6) ** 2 * 0.6; return max((q - R) * 0.86, y - TOP, -y); };
  const rock = (x, y, z) => body(x, y, z) + (y < TOP - 0.3 ? (noise(x * 0.9, y * 1.1, z * 0.9) - 0.5) * 0.4 : 0);
  const skin = (x, y, z) => { const d = body(x, y, z); if (d > 1) return d; const a = atan2(x, z), e = hang(a) + 0.08 * sin(a * 31); return max(d - 0.3 - 0.045 * sin(y * 8 + 1.6 * sin(a * 26)) - 0.09 * abs(sin(a * 24 + 0.8 * sin(y * 1.4))), (e - y) * 0.75, -y); };
  const m = (f) => mirrorAt(c[0], f), c = [-2.4, 2.75, 8.2], q = 1.75, t = (x, y, z) => [c[0] + x * q, c[1] + y * q, c[2] + z * q], e = (p, r) => E(t(...p), r.map((v) => v * q));
  return [[rock, 0, 'rose'], [skin, 0.05, 'drape'], [e([0, 0.05, -0.35], [1.5, 1.4, 0.95]), 0.5, 'face'], [m(e([1.0, -0.6, -0.1], [0.6, 0.75, 0.5])), 0.4, 'face'], [m(e([0.85, -0.35, 0.3], [0.6, 0.6, 0.55])), 0.3, 'face'], [m(e([0.36, -0.55, 0.8], [0.46, 0.36, 0.42])), 0.2, 'muzzle'], [cone(t(0, 0.35, 0.6), t(0, -0.3, 1.05), 0.36, 0.3), 0.2, 'face'], [e([0, -0.3, 1.24], [0.27, 0.15, 0.16]), 0.05, 'dark'], [m(e([0.62, 0.2, 0.5], [0.24, 0.15, 0.14])), 0.03, 'amber'], [m(sphere(t(0.6, 0.2, 0.585), 0.13)), 0.01, 'dark'], [m(cone(t(0.25, 0.46, 0.75), t(0.9, 0.52, 0.5), 0.14, 0.12)), 0.1, 'face'], [m(e([1.05, 1.0, 0.0], [0.42, 0.42, 0.18])), 0.12, 'face'], [e([0, -1.0, 0.6], [0.5, 0.24, 0.4]), 0.15, 'muzzle']];
}

/* ---------- paint ---------- */
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), INK = { skin: ['#d8cbac', 0.5], lid: ['#d4c6a6', 0.5], hair: ['#d2b983', 0.4], cream: ['#d8caa8', 0.5], bead: ['#54312a', 0.3], brown: ['#8a4a34', 0.5], eye: ['#efeae0', 0.8], dark: ['#3a2118', 0.5], white: ['#e9e7e1', 0.4], lip: ['#c98f85', 0.5], fur: ['#d9b27c', 0.15], pelt: ['#d2a66c', 0.15], drape: ['#d6b484', 0.15], face: ['#c98d4e', 0.2], muzzle: ['#dccaa4', 0.15], amber: ['#d79a2a', 0.8], snake: ['#4f4340', 0.45], hood: ['#574944', 0.45], belly: ['#a98078', 0.4], gold: ['#b98a3c', 0.85], drum: ['#d9ceb8', 0.4], rose: ['#a85f5a', 0.15], stripe: ['#7c3a22', 0.2], ochre: ['#a0602c', 0.2] };
for (const k of Object.keys(INK)) INK[k] = [...hex(INK[k][0]), Math.round(INK[k][1] * 255)];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), soft = (d, w = 0.022) => clamp(0.5 - d / (2 * w));
// The tiger's stripes: wavering, broken lines running along w, u across them.
const stripes = (u, w, n) => clamp((sin(u + 1.5 * sin(w * 0.8) + n * 4) - 0.55 + 0.5 * (n - 0.5)) * 5);
function ink(tag, x, y, z, cav, X, Y, Z, own) { // X, Y, Z: in the head's own frame
  let c = INK[tag];
  if ((tag === 'skin' || tag === 'lid') && own) {
    if (Z > 1.0 && Y > 0.7) { // the ash: broad pale bands from temple to temple, each edged with a fine line; a red mark on the brow
      const v = (Y - 0.78 + 0.1 * X * X) / 0.2, i = Math.floor(v), f = v - i; if (i >= 0 && i < 4) c = mix(INK.white, INK.stripe, 0.7 * soft(min(f, 1 - f) * 0.2 - 0.012, 0.02)); c = mix(c, INK.lip, soft(hypot(X / 0.07, (Y - 0.78) / 0.2) - 1, 0.3) * 0.9); c = mix(c, INK.stripe, soft(hypot(X / 0.05, (Y - 0.78) / 0.16) - 1, 0.3)); }
    if (Z > 1.75) c = mix(c, INK.lip, 0.8 * soft((hypot(X / 0.64, (Y + 1.195) / 0.2) - 1) * 0.2, 0.03));
    if (tag === 'lid') { const e = (abs(X) - 0.7) / 0.4, l = 0.03 + 0.16 - 0.2 * e * e; c = mix(c, INK.dark, soft(Y - l - 0.05, 0.03)); if (Y > l + 0.12) c = mix(c, INK.ochre, 0.35 * soft(abs(Y - l - 0.2) - 0.03, 0.03)); }
  }
  if (tag === 'eye') { const d = hypot(abs(X) - 0.69 , Y - 0.02); c = mix(c, INK.brown, soft(d - 0.19)); c = mix(c, INK.dark, soft(d - 0.095)); }
  if (tag === 'hair') { const g = own && Y > -0.5 && Y < 2.6 ? comb(X, Y, Z) + 0.03 : 0.045 * abs(sin(x * 5)) + 0.03; c = mix(c, INK.ochre, clamp((g - 0.045) * 14) * 0.6); }
  const n = noise(x * 0.9, y * 0.9, z * 0.9);
  if (tag === 'fur') c = mix(c, INK.stripe, stripes(y * 5.2 + x * 1.6, x * 2.2 + z * 2, n)); if (tag === 'pelt') c = mix(c, INK.ochre, clamp(sin(atan2(x, z) * 34 + 1.2 * sin(y * 3)) * 1.5 - 0.3) * 0.7);
  if (tag === 'drape') { const a = atan2(x, z), e = hang(a); c = mix(c, INK.stripe, stripes(a * 24, y * 1.7, n) * clamp((hypot(x, z) - 4) / 2)); if (y - e < 0.22 && e > 0) c = INK.stripe; }
  if (tag === 'face') c = mix(c, INK.dark, max(stripes(hypot(x + 2.4, (y - 1.6) * 0.8) * 7.5, atan2(abs(x + 2.4), y - 1.6) * 3, n), 0) * clamp((hypot(x + 2.4, y - 2.3) - 0.7) * 2) * 0.9 * clamp((hypot(abs(x + 2.4) - 1.08, (y - 3.1) * 1.2) - 0.55) * 3)); if (tag === 'face') c = mix(c, INK.muzzle, 0.55 * clamp((abs(x + 2.4) - 1.6) * 2) * (y < 2.6 ? 1 : 0));
  if (tag === 'snake') c = mix(c, INK.dark, 0.35 * clamp(sin(x * 9 + z * 7) * sin(y * 9 + x * 3) * 3 + 0.4));
  if (tag === 'gold' || tag === 'dark') return c;
  if (tag === 'rose') return mix(c, INK.muzzle, 0.25 * n);
  if (tag === 'bead') return c;
  // Ochre in every crease and joint, as the statue is painted.
  if (['skin', 'lid', 'cream', 'hair', 'drum'].includes(tag)) c = mix(c, INK.ochre, clamp((0.66 - cav) / 0.2) * (own && Z > 1 ? 0.35 : 0.8));
  return c;
}
const HS = 0.84, HX = 0.95, HC = [0, 21.05, 0.8]; // the head's size, its width beside that, its middle on the body
const own = (x, y, z) => [(x - HC[0]) / HS / HX + H[0], (y - HC[1]) / HS + H[1], (z - HC[2]) / HS + H[2]];
function mesh(parts, lo, hi, step, reach) {
  const f = blend(parts.map(([a, k]) => [a, k])), g = bakeCavities(surfaceNets(f, lo, hi, step), f, reach, undefined, { wear: 0.05 }), p = g.attributes.position, cv = g.attributes.color, w = new Uint8Array(p.count * 4);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let b = Infinity, t = null; for (const q of parts) { const d = q[0](x, y, z); if (d < b) { b = d; t = q; } } const h0 = own(x, y, z); let c = ink(t[2], x, y, z, cv.getX(i), h0[0] - H[0], h0[1] - H[1], h0[2] - H[2], !!t.head);
    if (t[2] === 'hood' && t[4]) { const a = t[3], n = g.attributes.normal, k = n.getX(i) * sin(-a) * -1 + 0, v = (n.getX(i) * -sin(-a) + n.getZ(i) * cos(a)); void k; const s = ((x - t[4][0]) * cos(a) - (z - t[4][2]) * -sin(-a)); if (v > 0.35) c = mix(INK.belly, INK.dark, abs(((y * 2.9) % 1 + 1) % 1 - 0.5) < 0.12 ? 0.55 : abs(s) > 0.6 ? 0.6 : 0); }
    if (t[2] === 'skin' && x < HR[0] + 1.1 && x > HR[0] - 1.1 && y > HR[1] + 0.5 && y < HR[1] + 1.95 && z > HR[2] + 0.1) { const d = hypot(x - HR[0] + 0.12, y - HR[1] - 1.2); c = mix(c, INK.lip, 0.75 * soft(abs(d - 0.42) - 0.05, 0.05)); }
    w.set(c.map((q) => max(0, min(255, Math.round(q)))), i * 4); }
  g.setAttribute('pw', new THREE.BufferAttribute(w, 4, true)); return g;
}
export function shiva(q = 1) {
  const { P, front } = bodyParts(), S = snakeParts(front), NECK = 17.1, head = headParts().map(([f, k, t]) => { const o = [(x, y, z) => { const d = HS * 0.97 * f(...own(x, y, z)); return t === 'hair' ? d : max(d, NECK - y); }, k * HS, t]; o.head = true; return o; });
  head.push([(x, y, z) => max(cone([0, 17.0, -0.2], [0, 20.2, 0.45], 1.41, 1.27)(x, y, z), NECK - y), 0.4, 'skin']);
  return [mesh(head, [-3.4, 15.2, -3.6], [3.4, 25.6, 3.6], 0.037 * q, 0.24), mesh([...P, ...S], [-10.4, 4.6, -4.6], [11, 23, 9.6], 0.092 * q, 0.42), mesh(seatParts(), [-13.2, -0.05, -11.6], [13.2, 6.0, 12], 0.12 * q, 0.5)];
}
