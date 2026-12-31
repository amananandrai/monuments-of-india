import { ellipsoid as E, cone, smin, smax } from '../sdf.js';

// A human head as a signed distance field, for the statues' faces (js/parts/figures.js and the
// statues' own builders), laid out on the proportions of a real one, in centimetres: 23 from the
// chin to the crown, 15.5 across, 20 deep, the eyes half way down, the pupils 6.4 apart, the
// mouth a third of the way from the nose to the chin. x is across, y up, z forward; the origin is
// between the ears at the height of the eyes. The chin comes to about y = -11, the crown to 11.6.
//
// The skull, cheekbones, jaw and chin are one blended mass; the eye sockets, the temples and the
// folds of the skin are pressed into it, and the nose, lips and ears grow out of it. Each eye is an
// eyeball under two lids with an almond opening cut between them. What a portrait changes:
//   open     how far the eyes are open: 1 wide, 0.5 lowered in meditation, 0 closed
//   smile    the corners of the mouth, up (1) or down (-1)
//   lips     the fullness of the lips
//   nose     [width, length, how far it stands out], each 1 as drawn
//   jaw, chin, cheek, brow   the breadth of the jaw, the chin's size, the cheekbones, the brow
//            ridge over the eyes, each 1 as drawn
//   brows    how far the eyebrows stand out (0 for none), arch: how high they curve
//   age      0 to 1: lines on the forehead and from nose to mouth, pouches, jowls, hollow temples
//   iris     true to cut the iris and pupil into the eyeball, as bronze and carved stone show a gaze
//   shape    [crown, cheeks, jaw]: the breadth of the face at each, against its breadth at the eyes
//   long     the length of the face below the eyes, 1 as drawn
//   full     the flesh of the cheeks: 1 plump, -1 gaunt; double: a double chin, 0 to 1
//   chinOut  how far the chin stands forward (cm); square: a broad, squared chin, 0 to 1
//   bridge   the breadth of the nose's bridge; hook: its profile, arched out (1, aquiline) or
//            hollowed (-1, snub); root: how far it stands out between the eyes (1.2 runs straight
//            down from the forehead); drop: the tip hanging (+) or turned up (-), in cm; flare: the
//            breadth of the wings; bulb: the size of the tip
//   eyes     [apart, size, slant (cm up at the outer corner)]; deep: how deep they are set
//   browUp, browTilt, browThick   the eyebrows raised (cm), rising outwards (cm), their thickness
//   mouth    [breadth, height (cm up)]; lower: the fullness of the lower lip against the upper
// No two statues share a face: each one's set of these is read off its photographs.
//   ears     1 as drawn; lobe: how far the lobes hang below the ear (0 none; 4 for long ones), with
//            the slit of a pierced lobe
const G = (v, s) => Math.exp(-(v * v) / (s * s));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function headField({ open = 1, smile = 0, lips = 1, nose = [1, 1, 1], jaw = 1, chin = 1, cheek = 1, brow = 1, brows = 1, arch = 1, age = 0, iris = false, ears = 1, lobe = 0,
  shape = [1, 1, 1], long = 1, full = 0, double = 0, chinOut = 0, square = 0, bridge: bw = 1, hook = 0, root = 0, drop = 0, flare = 1, bulb = 1,
  eyes = [1, 1, 0], deep = 1, browUp = 0, browTilt = 0, browThick = 1, mouth = [1, 0], lower = 1 } = {}) {
  const [nw, nl, np] = nose;
  // The mass of the head. Everything is worked out on one side (x >= 0) and mirrored.
  const mass = [
    [E([0, 2.7, -1.2], [7.7, 8.9, 9.2]), 0],
    [E([0, -3.0, 1.0], [6.1 * (0.6 + 0.4 * jaw), 7.4, 7.2]), 3],
    [cone([5.0 * jaw, -4.6, 0.2], [1.6 * jaw, -8.8, 5.6], 1.6, 1.7), 3.4],
    [E([0, -9.2, 6.4 + chinOut], [2.1 * chin, 1.7 * chin, 1.9]), 2.6],
    [E([4.3, -1.9, 4.0], [2.6, 2.1, 2.75 * (0.85 + 0.15 * cheek)]), 3.2],
    [E([3.6, -4.4, 4.0], [2.6, 2.8, 2.9]), 3],
    [E([2.5, 2.7, 6.2], [2.9, 0.9, 1.7 + 0.35 * (brow - 1)]), 1.6],
    [E([0, -6.1, 6.2], [2.9, 2.3, 2.35]), 1.8],
  ];
  if (square) mass.push([E([1.9 * chin, -9.3, 5.6 + chinOut], [0.6 + 1.0 * square, 1.5, 1.7]), 1.4]);
  if (full > 0) mass.push([E([3.1, -5.6, 2.9], [2.3 + 0.6 * full, 3.4, 2.5 + 0.75 * full]), 2.6]);
  if (double) mass.push([E([0, -10.6, 3.2], [4.0, 1.1 + 0.7 * double, 3.2 + 0.5 * double]), 2.4]);
  if (age) {
    mass.push([E([4.5 * jaw - 1.3 * (1 - age), -7.3, 2.8], [1.1 + 0.6 * age, 2.1, 2.6]), 2.4]);
    mass.push([E([0, -10.2, 2.6], [4.4, 1.7, 3.8]), 2]);
  }
  // Pressed into the front of it: the sockets on either side of the nose's root, the temples, the
  // hollow under the cheekbone, the groove under the lower lip.
  const yEye = 0.35, xEye = 3.25 * eyes[0], es0 = eyes[1];
  const pressed = (x, y, z) => {
    let d = Infinity;
    for (const [f, k] of mass) { const v = f(x, y, z); d = d === Infinity ? v : smin(d, v, k); }
    if (z < 0 || d > 3) return d;
    const w = clamp(z / 4);
    d += w * (1.25 * deep * G(x - xEye + 0.55, 2.0) * G(y - 0.7, 1.25) + 0.45 * deep * G(x - 1.5, 0.8) * G(y - 1.0, 0.9)
      + (0.25 + 0.35 * age) * G(x - 6.6, 1.6) * G(y - 3.0, 2.2)
      + (0.3 + 0.25 * age - 0.3 * Math.max(0, full) + 0.7 * Math.max(0, -full)) * G(x - 4.6, 1.5) * G(y + 5.2, 1.6)
      + 0.5 * G(x, 1.7) * G(y + 8.05, 0.55)
      + 0.16 * G(x, 0.32) * G(y + 4.75, 0.7));
    return d;
  };
  // The depth of that surface in front of (x, y), to lay the features on.
  const zAt = (f, x, y) => { let z = 13; for (let i = 0; i < 40; i++) { const d = f(x, y, z); if (d < 1e-3) break; z -= d * 0.8; } return z; };
  const on = (x, y, out = 0) => [x, y, zAt(pressed, x, y) + out];

  // The nose: the bridge from between the brows to the tip, the wings and the nostrils.
  const yTip = -3.0 * nl, zr = zAt(pressed, 0, 1.6), zt = zAt(pressed, 0, yTip) + 1.55 * np;
  // The bridge runs root, middle, tip; hook bends its middle out or in.
  const nr = [0, 1.9, zr - 0.72 + 0.75 * root], nt = [0, yTip + 0.35, zt - 0.5], nm = [0, (nr[1] + nt[1]) / 2 + 0.25, (nr[2] + nt[2]) / 2 + 0.8 * hook], wx = 1.12 * nw * (0.45 + 0.55 * flare);
  const upperB = cone(nr, nm, 0.72 * bw * nw, 0.76 * bw * nw), lowerB = cone(nm, nt, 0.76 * bw * nw, 0.84 * nw * (0.5 + 0.5 * bw));
  const bridge = (x, y, z) => smin(upperB(x, y, z), lowerB(x, y, z), 1.1), flank = cone([0, 0.8, zr - 0.8 + 0.4 * root], [0, yTip - 0.1, zt - 1.7], 1.05 * nw * bw, 1.5 * nw * (0.6 + 0.4 * flare));
  const tip = E([0, yTip - drop, zt - 0.05], [0.95 * nw * bulb, 0.9 * bulb, 0.95 * bulb]), wing = E([wx, yTip - 0.45, zt - 1.4], [0.72 * nw * flare, 0.72 * (0.6 + 0.4 * flare), 1.1]);
  const nostril = E([wx * 0.62, yTip - 1.12 - 0.5 * drop, zt - 0.85], [0.36 * nw * flare, 0.42, 0.62]), wingLine = (x, y) => 0.1 * G(Math.hypot((x - wx - 0.13 * nw) / 1.0, (y - yTip + 0.35) / 0.95) - 1.12 * nw, 0.24) * clamp((x - wx - 0.08) * 2);

  // The mouth. The line between the lips dips at the middle, rises to either side of it and runs out
  // to the corners; the upper lip has its bow, the lower is fuller.
  const yM = -6.05 + mouth[1], mw = 2.55 * mouth[0], lift = 0.42 * smile, f = lips;
  const lineY = (x) => yM - 0.1 * G(x, 0.45) + 0.05 * G(x - 1.0, 0.6) + lift * Math.pow(clamp(x / mw, 0, 1.2), 2);
  // Each lip swells from the line to the edge of its red, the upper with its bow.
  const topH = (x) => f * (0.66 + 0.2 * G(x - 0.62, 0.45)) * Math.sqrt(Math.max(0, 1 - Math.pow(x / mw, 2.2))), lowH = (x) => f * lower * 1.02 * Math.sqrt(Math.max(0, 1 - Math.pow(x / (mw - 0.1), 2)));
  const swell = (t) => (t <= 0 || t >= 1 ? 0 : Math.pow(4 * t * (1 - t), 0.6));
  const lipsAt = (x, y) => {
    if (x >= mw) return 0;
    const v = y - lineY(x), side = 1 - 0.55 * (x / mw) ** 2;
    return v > 0 ? 0.3 * f * side * swell(0.12 + (0.88 * v) / (topH(x) + 0.02)) : 0.4 * f * (0.5 + 0.5 * lower) * side * swell(0.08 + (0.92 * -v) / (lowH(x) + 0.02));
  };

  // The eyes: the ball, the lids a shell over it, the opening an almond between two arcs, its
  // outer corner a little the higher.
  const R = 1.75 * es0, eye = [xEye, yEye, zAt(pressed, xEye, yEye) + 0.42 - R], aw = 1.8 * es0;
  const hu = open > 0 ? (0.12 + 0.78 * open) * es0 : -0.32, hl = open > 0 ? 0.42 * es0 : 0.4;
  const slant = (x) => yEye - 0.05 + (0.1 + eyes[2]) * ((x - xEye) / aw);
  const browAt = (x, y) => { const t = clamp((x - 0.9) / 4.7), yb = 2.2 + browUp + browTilt * (t - 0.4) + 0.95 * arch * Math.sin(Math.PI * Math.pow(t, 0.8) * 0.86); return 0.34 * brows * G(y - yb, (0.36 - 0.12 * t) * browThick) * clamp((x - 0.7) * 1.6) * clamp((5.9 - x) * 0.8); };

  // The ear, set behind the jaw and leaning back: its bowl, the rim rolled round it, the inner fold,
  // the small flap in front and the lobe.
  const ec = [7.35, -0.7, -1.3], es = ears;
  const Q = (u, v, w) => [ec[0] + w * es + 0.18 * -u * es, ec[1] + v * es, ec[2] + (u - 0.18 * v) * es];
  const rim = [[0.7, 0.3, 0.35], [1.25, 1.2, 0.4], [1.1, 2.3, 0.55], [0.2, 3.0, 0.65], [-0.9, 2.95, 0.75], [-1.75, 2.2, 0.8], [-2.0, 1.0, 0.8], [-1.75, -0.3, 0.7], [-1.15, -1.5, 0.6], [-0.3, -2.4, 0.5]].map(([u, v, w]) => [...Q(u, v, w), 0.33 * es]);
  const fold = [[-0.1, 1.9, 0.75], [-0.95, 1.1, 0.85], [-0.95, -0.2, 0.8], [-0.2, -1.25, 0.65]].map((p) => [...Q(...p), 0.27 * es]);
  const rimF = strand(rim, 0.01), foldF = strand(fold, 0.01), plate = E(Q(-0.35, 0.5, 0.2), [0.75 * es, 2.95 * es, 1.95 * es]), back = E(Q(-1.0, 1.1, 0.35), [0.62 * es, 2.1 * es, 1.15 * es]), lobeF = E(Q(0.15, -2.55 - lobe * 0.5, 0.35), [0.42 * es, (0.95 + lobe * 0.55) * es, 0.85 * es]);
  const tragus = E(Q(1.0, -0.35, 0.35), [0.4 * es, 0.6 * es, 0.35 * es]), bowl = E(Q(0.1, -0.1, 0.95), [0.75 * es, 1.15 * es, 0.85 * es]), slit = lobe > 1 ? E(Q(0.15, -2.7 - lobe * 0.55, 0.4), [2, (0.35 + lobe * 0.3) * es, 0.26 * es]) : null;

  // The lines of age, from the nose's wings past the corners of the mouth, and under the eyes.
  const seg = (x, y, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)); return [Math.hypot(x - ax - dx * t, y - ay - dy * t), t]; };
  const creases = (x, y) => {
    let d = 0;
    const [n, nt] = seg(x, y, 2.0 * nw, yTip + 0.1, 3.5, -6.6), dep = 0.05 + 0.42 * age;
    d += dep * G(n, 0.45 - 0.1 * age) * Math.sin(Math.PI * clamp(0.16 + nt * 0.8)) - 0.3 * age * G(seg(x, y, 3.2, yTip + 0.2, 4.6, -6.4)[0], 0.8);
    if (!age) return d;
    // Drooping corners, pouches, crow's feet, the forehead and the furrow between the brows.
    d += 0.24 * age * G(seg(x, y, 2.75, -6.4, 3.3, -8.3)[0], 0.26);
    const px = (x - xEye) / 2.0, bag = yEye - 1.9 + 0.8 * px * px;
    if (Math.abs(px) < 1.2) d += age * (0.2 * G(y - bag, 0.16) - 0.2 * G(y - bag - 0.45, 0.36)) * (1 - clamp(Math.abs(px) - 0.6) * 1.6);
    for (const [y1, y2] of [[0.9, 1.5], [0.4, 0.4], [-0.1, -0.7]]) d += 0.09 * age * G(seg(x, y, 5.5, y1 * 0.6 + 0.2, 6.6, y2)[0], 0.16);
    for (const [ly, a] of [[4.4, 1], [5.5, 1], [6.6, 0.7]]) d += 0.15 * a * age * G(y - ly - 0.25 * Math.sin(x * 0.9), 0.24) * clamp((5.2 - x) / 1.5);
    d += 0.2 * age * G(seg(x, y, 0.62, 1.7, 0.75, 3.0)[0], 0.22);
    return d;
  };

  // The face's outline: x is narrowed or widened by height (not at the eyes, which stay round), and
  // the part below the eyes drawn out or shortened.
  const step = (t) => { const u = clamp(t); return u * u * (3 - 2 * u); }, warped = long !== 1 || shape.some((v) => v !== 1), slack = Math.min(1, long, ...shape);
  const breadth = (y) => (y > 0.5 ? 1 + (shape[0] - 1) * step((y - 0.5) / 7) : y > -4 ? 1 + (shape[1] - 1) * step((0.5 - y) / 4.5) : shape[1] + (shape[2] - shape[1]) * step((-4 - y) / 4.5));
  const field = (sx, y0, z) => {
    if (!warped) return face(Math.abs(sx), y0, z);
    const t = -1.5 - y0, y = y0 + 0.5 * (t + Math.sqrt(t * t + 1)) * (1 - 1 / long);
    return face(Math.abs(sx) / breadth(y), y, z) * slack;
  };
  const face = (x, y, z) => {
    let d = pressed(x, y, z);
    if (d > 4.5) return d - 1.5;
    if (z > 0) {
      d += creases(x, y) * clamp(z / 3);
      if (y > -5.5 && y < 3.5 && x < 4) {
        let n = smin(bridge(x, y, z), flank(x, y, z), 0.9);
        n = smin(smin(n, tip(x, y, z), 0.9), wing(x, y, z), 0.6);
        d = smin(d, n, 0.7) + wingLine(x, y);
        d = smax(d, -nostril(x, y, z), 0.18);
      }
      if (y > -8.5 && y < -4) {
        d -= lipsAt(x, y);
        // The parting of the lips, and the small hollow at each corner.
        d += 0.22 * G(y - lineY(x), 0.15) * clamp((mw + 0.12 - x) * 4) + 0.2 * G(Math.hypot(x - mw - 0.05, y - lineY(mw)), 0.3);
      }
      if (brows) d -= browAt(x, y);
      const dx = x - eye[0], dy = y - eye[1], dz = z - eye[2], q = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (q < 4 && dz > -0.5) {
        const u = dx / aw, c = 1 - u * u, y0 = slant(x), up = y0 + hu * c, lo = y0 - hl * c;
        // The edge of each lid stands thick; a crease follows the upper one.
        const shell = q - R - 0.2 - 0.07 * G(y - up - 0.1, 0.13) + 0.13 * G(y - up - 0.52 - 0.12 * open, 0.12) * clamp((1.25 - Math.abs(u)) * 3);
        const cut = open > 0 ? Math.max(y - up, lo - y) * 0.85 : Math.max(Math.abs(y - lo) - 0.08, Math.abs(u) - 1) * 0.9;
        const lids = smax(shell, -cut, 0.05);
        d = smax(smin(d, lids, 0.4), -Math.max(cut, R - q + 0.02 - 0.2), 0.05);
        let ball = q - R;
        if (iris && open > 0) { const g = Math.hypot(dx + 0.05, dy - 0.12) / es0; ball += 0.1 * G(g - 0.68, 0.09) + 0.3 * G(g, 0.3); }
        d = smin(d, ball, 0.02);
      }
    }
    if (x > 5 && z < 3 && z > -6) {
      let e = smin(smin(smin(smin(plate(x, y, z), back(x, y, z), 0.3), rimF(x, y, z), 0.18), foldF(x, y, z), 0.14), lobeF(x, y, z), 0.4);
      e = smax(e, -bowl(x, y, z), 0.25);
      e = smin(e, tragus(x, y, z), 0.25);
      if (slit) e = smax(e, -slit(x, y, z), 0.12);
      d = smin(d, e, 0.45);
    }
    return d;
  };
  // The left eyeball's middle and radius, for eyes painted on it (the right is its mirror).
  field.eye = { c: eye, r: R };
  return field;
}
// A chain of capsules through points [x, y, z, r].
function strand(p, k = 0.12) {
  const s = []; for (let i = 0; i + 1 < p.length; i++) s.push(cone(p[i], p[i + 1], p[i][3], p[i + 1][3]));
  return (x, y, z) => { let d = Infinity; for (const c of s) d = smin(d, c(x, y, z), k); return d; };
}
// A head set in a figure: its origin (between the ears, at the eyes) at c, s units to its
// centimetre, bowed by `bow` and turned to its left by `yaw` (radians) about that point; tall and
// wide stretch it.
export function setHead(opts, c, s, { bow = 0, yaw = 0, tall = 1, wide = 1 } = {}) {
  const f = typeof opts === 'function' ? opts : headField(opts), cb = Math.cos(bow), sb = Math.sin(bow), cy = Math.cos(yaw), sy = Math.sin(yaw), m = Math.min(1, tall, wide) * s;
  return (x, y, z) => {
    const px = (x - c[0]) / s, py = (y - c[1]) / s, pz = (z - c[2]) / s, r = Math.sqrt(px * px + py * py + pz * pz);
    // Far from the head, its bounding sphere stands in for it (as bounded() in js/sdf.js).
    if (r > 20) return (r - 15) * m;
    const ax = px * cy - pz * sy, az = px * sy + pz * cy;
    return f(ax / wide, (py * cb + az * sb) / tall, az * cb - py * sb) * m;
  };
}
