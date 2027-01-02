import * as THREE from 'three';
import { tag } from '../anatomy.js';
import { M, at, tricolour } from '../helpers.js';
import { detail } from '../detail.js';
import { dressedMaterials, R, I } from '../real/dressed.js';
import { Mughal, arch, cusped } from '../real/mughal.js';
import { addDetails, SITE } from '../details/red-fort.js';

// The Red Fort, 1639–1648. Its west front, with the Lahori Gate, faces +z; the palaces stand along the
// old bank of the Yamuna at z = RIVER. The outline, [x, z] round from the walls by the gate:
export const RIVER = -540;
export const OUTLINE = [[60, 0], [150, 0], [290, -30], [440, -175], [450, -400], [320, RIVER], [-320, RIVER], [-450, -400], [-440, -175], [-290, -30], [-150, 0], [-60, 0]];
// The barbican Aurangzeb built before the gate: side walls at x = ±BX, front at z = BZ, BH high; the way
// in is through its north side (-x).
export const BX = 45, BZ = 58, BH = 10.5;
const WH = 18, FZ = 11, GH = 23.4;

export async function buildRedFort() {
  const low = detail.low, D = await dressedMaterials(), g = new THREE.Group(), f = new THREE.Group(); g.add(f);
  const part = (b, key, m = D.red, to = f) => { const o = b.mesh(m); if (key) tag(o, key, { keep: true }); to.add(o); return o; };
  const dark = [], slit = (b, x, y, w = 0.32, h = 1.25) => dark.push([b.m.clone(), x, y, w, h]);

  // A length of wall between two points, its outer face to the left of the way from a to b.
  const curtain = (b, tr, [x0, z0], [x1, z1], h, t, { crest = true, slits = true } = {}) => {
    const len = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(z0 - z1, x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, L = len / 2, nx = Math.sin(ry), nz = Math.cos(ry);
    b.at(cx, 0, cz, ry); b.quad(...[[-L, h, t / 2], [L, h, t / 2], [L, h, -t / 2], [-L, h, -t / 2]].map((p) => new THREE.Vector3(...p)));
    for (const s of [1, -1]) {
      b.at(cx + nx * s * t / 2, 0, cz + nz * s * t / 2, s > 0 ? ry : ry + Math.PI); tr.m.copy(b.m);
      b.rect(-L, L, 0, h, 0);
      if (s > 0) { b.slab(-L, L, 0, 0.9, 0, 0.35).slab(-L, L, 0.9, 1.2, 0, 0.2); tr.slab(-L, L, h * 0.5, h * 0.5 + 0.35, 0, 0.18, R.rope); tr.slab(-L, L, h * 0.5 + 0.35, h * 0.5 + 0.55, 0, 0.1); if (h > 14) tr.slab(-L, L, h * 0.72, h * 0.72 + 0.22, 0, 0.12); if (slits) { const n = Math.max(1, Math.round(len / 3.2)); for (let k = 0; k < n; k++) slit(b, -L + (k + 0.5) * len / n, h - 3.4); } }
      tr.slab(-L, L, h - 0.55, h - 0.1, 0, 0.22, R.petals);
    }
    if (crest) { b.at(cx + nx * (t / 2 - 0.35), h, cz + nz * (t / 2 - 0.35), ry).kanguras(-L, L, 0, 1.5, 1.9, 0.6); if (!low) b.at(cx - nx * (t / 2 - 0.35), h, cz - nz * (t / 2 - 0.35), ry).kanguras(-L, L, 0, 1.5, 1.4, 0.5); }
  };
  // Merlons round a tower of n sides.
  const crown = (b, x, z, r, y, n, w = 1.2, h = 1.5) => { const ap = r * Math.cos(Math.PI / n), hw = r * Math.sin(Math.PI / n); for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; b.at(x + Math.sin(a) * ap, y, z + Math.cos(a) * ap, a).kanguras(-hw, hw, 0, w, h, 0.4); } };
  const round = (b, tr, dm, x, z, h) => { // a round bastion under its kiosk
    b.at(x, 0, z).lathe([[9.3, 0], [9.2, 1], [8.9, 1.1], [8.4, h - 1.1]], { seg: 48 }); b.lathe([[8.5, h], [0.5, h + 0.02]], { seg: 48 });
    tr.at(x, 0, z).lathe([[8.68, h * 0.46], [8.95, h * 0.46 + 0.05, R.rope], [8.92, h * 0.46 + 0.5], [8.6, h * 0.46 + 0.55]], { seg: 48 }); tr.lathe([[8.35, h - 1.15], [8.75, h - 1.0, R.petals], [8.75, h - 0.35], [8.9, h - 0.3], [8.9, h], [8.4, h]], { seg: 48 });
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.2832; b.at(x + Math.sin(a) * 8.52, 0, z + Math.cos(a) * 8.52, a); slit(b, 0, h - 3.4); }
    crown(b, x, z, 8.8, h, 18); b.at(x, 0, z); dm.at(x, 0, z); b.chhatri(4.2, 6.4, h, { dome: dm, seg: low ? 24 : 36 });
  };
  // An eight-sided tower, its faces panelled in storeys: rows of [y0, y1, kind].
  const octagon = (b, tr, wh, x, z, r, rows) => { const n = 8, ap = r * Math.cos(Math.PI / n), hw = r * Math.sin(Math.PI / n); for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; for (const q of [b, tr, wh]) q.at(x + Math.sin(a) * ap, 0, z + Math.cos(a) * ap, a); for (const [y0, y1, kind] of rows) panel(b, tr, wh, -hw, hw, y0, y1, kind); } };
  // A storey's panel: a cusped or plain arch sunk in a frame, or a flat rectangle, or a window.
  const panel = (b, tr, wh, x0, x1, y0, y1, kind) => {
    const w = x1 - x0, H = y1 - y0, hw = w / 2, cx = (x0 + x1) / 2, a = Math.min(hw * 0.62, H * 0.36), e = Math.min(0.5, w * 0.09);
    if (kind === 'flat') { b.rect(x0, x1, y0, y1, 0); tr.slab(x0 + e, x1 - e, y0 + e, y1 - e, 0, 0.06, R.panels, { d: 0.12 }); return; }
    const yt = H - e * 2.6, ys = yt - a * 1.05, win = kind === 'window';
    b.cell(x0, x1, y0, y1, { a, sill: e * 2, ys, yt, d: win ? 0.7 : 0.42, cusps: kind === 'arch' ? 0 : 9, back: win ? I.jali : 0, trim: wh, tw: Math.max(0.09, a * 0.07) });
    wh.frame(x0 + e, x1 - e, y0 + e, y1 - e, 0.09, 0.05);
    if (win) tr.slab(cx - a * 1.15, cx + a * 1.15, y0 + e * 2 - 0.25, y0 + e * 2, 0, 0.35);
  };

  /* ---------- the walls either side of the gate, and the whole circuit ---------- */
  const w1 = new Mughal(), t1 = new Mughal(), d1 = new Mughal();
  curtain(w1, t1, [-51, 0], [-20.5, 0], WH, 10); curtain(w1, t1, [20.5, 0], [51, 0], WH, 10);
  for (const s of [-1, 1]) round(w1, t1, d1, s * 60, 2, 20);
  part(w1, 'rampart'); part(t1, 'rampart', D.redPale); part(d1, null, D.dome);
  const w2 = new Mughal(), t2 = new Mughal(), d2 = new Mughal();
  for (let k = 1; k < OUTLINE.length; k++) {
    const b = OUTLINE[k - 1], a = OUTLINE[k], len = Math.hypot(b[0] - a[0], b[1] - a[1]), river = b[1] === RIVER && a[1] === RIVER, h = river ? 12 : WH;
    curtain(w2, t2, a, b, h, 10);
    const n = Math.max(1, Math.round(len / 120)); for (let j = 0; j < n; j++) if (j > 0 || k > 1) round(w2, t2, d2, b[0] + (a[0] - b[0]) * j / n, b[1] + (a[1] - b[1]) * j / n, h + 2);
  }
  part(w2, null, D.red, g); part(t2, null, D.redPale, g); part(d2, null, D.dome, g);

  /* ---------- the Lahori Gate ---------- */
  const G = new Mughal(), T = new Mughal(), W = new Mughal(), Q = new Mughal();
  // Its body, set back from the face, with the passage through it behind.
  G.at(0, 0, 0).block(33, GH, 11.4, 0, 0, 0.2); G.at(0, 0, -5.5, Math.PI).cell(-16.5, 16.5, 0, GH, { a: 4.4, ys: 8, yt: 12.4, d: 2, back: I.door, spand: I.spandrelWhite });
  for (const b of [G, T, W]) b.at(0, 0, FZ);
  // The great arch: half-domed, its frame of flowers and marble lines.
  const A = arch(5.6, 10.6, 18.2, low ? 12 : 20), hw = 7.6;
  G.pierced(-6.4, 6.4, 0, 19.4, A, 0, I.spandrelWhite); W.archivolt(A, 0, 0.24, 0, 0.08);
  G.recess(A, 0, 4.6, 0, { facets: 3, reveal: 0.7 });
  for (const s of [-1, 1]) { T.rect(Math.min(s * 6.4, s * hw), Math.max(s * 6.4, s * hw), 0, 20.6, 0, I.cartouche, { vert: true }); W.slab(Math.min(s * 6.34, s * 6.46), Math.max(s * 6.34, s * 6.46), 0, 19.4, 0, 0.05); W.slab(Math.min(s * (hw - 0.1), s * (hw + 0.1)), Math.max(s * (hw - 0.1), s * (hw + 0.1)), 0, 20.7, 0, 0.06); }
  T.rect(-6.4, 6.4, 19.4, 20.6, 0, I.cartouche); W.slab(-hw, hw, 20.6, 20.72, 0, 0.06); W.slab(-6.4, 6.4, 19.34, 19.46, 0, 0.05); G.rect(-hw, hw, 20.6, GH, 0); T.slab(-hw + 0.3, hw - 0.3, 21.2, 22.6, 0, 0.12, R.panels, { d: 0.14 });
  // The gate itself at its back, 12.5 m to the crown, and two windows over it.
  { const zb = -4.12, dA = arch(2.75, 6.2, 9.4, 10); T.slab(-3.1, 3.1, 0, 10.4, zb, 0.14); T.face([[-2.75, 0], [2.75, 0], ...dA.slice().reverse()], zb + 0.15, { l: I.door, h: 9.4, d: 0 }, (x, y) => [x / 18.8 + 0.5, y / 9.4]); W.archivolt(dA, 0, 0.2, zb + 0.14, 0.08); }
  // Three storeys of panels either side.
  const rows = [[0.8, 7.9, 'arch'], [8.4, 15.3, 'cusped'], [15.8, 22.4, 'window']];
  for (const s of [-1, 1]) { const x0 = s > 0 ? hw : -14.2, x1 = s > 0 ? 14.2 : -hw; G.rect(x0, x1, 0, 0.8, 0).rect(x0, x1, 7.9, 8.4, 0).rect(x0, x1, 15.3, 15.8, 0).rect(x0, x1, 22.4, GH, 0); for (const [y0, y1, k] of rows) panel(G, T, W, x0, x1, y0, y1, k); T.slab(x0, x1, 7.95, 8.35, 0, 0.18, R.petals).slab(x0, x1, 15.35, 15.75, 0, 0.18, R.petals); }
  // Cornice and roof; merlons at its shoulders.
  T.slab(-14.2, 14.2, GH - 0.7, GH - 0.1, 0, 0.3, R.petals); T.at(0, GH, 2.3).block(33.4, 0.5, 18);
  G.at(0, GH + 0.5, FZ - 0.3).kanguras(9.9, 13.8, 0, 1.0, 1.5, 0.4).kanguras(-13.8, -9.9, 0, 1.0, 1.5, 0.4); G.at(0, GH + 0.5, -6.3, Math.PI).kanguras(-16, 16, 0, 1.2, 1.5, 0.4);
  // Half-octagonal towers under open pavilions roofed in white.
  for (const s of [-1, 1]) { const x = s * 17.6, z = 9.2, r = 4.35; octagon(G, T, W, x, z, r, [[0.8, 7.9, 'arch'], [8.4, 15.3, 'cusped'], [15.8, 22.4, 'window']]);
    T.at(x, 0, z).lathe([[r + 0.25, 0], [r + 0.25, 0.6], [r, 0.8]], { sides: 8 }); for (const y of [7.9, 15.3]) T.lathe([[r, y], [r + 0.25, y + 0.05, R.petals], [r + 0.25, y + 0.42], [r, y + 0.5]], { sides: 8 }); T.lathe([[r, 22.4], [r, 23.2], [r + 0.55, 23.9, R.brackets, 8], [r + 0.55, 24.7], [r + 0.7, 24.75], [r + 0.7, 25.1], [0.3, 25.12]], { sides: 8 }); crown(G, x, z, r + 0.5, 25.1, 8, 0.85, 1.2);
    G.at(x, 0, z); Q.at(x, 0, z); G.chhatri(3.35, 6.0, 25.1, { dome: Q, seg: low ? 28 : 56, spand: I.spandrelWhite }); }
  part(G, 'gateway'); part(T, 'gateway', D.redPale); part(W, 'gateway', D.marble); part(Q, 'chhatri', D.dome);
  // Over the parapet, between two slender minarets, seven open arches under seven little marble domes.
  const S = new Mughal(), K = new Mughal(), bw = 2.42, y0 = GH + 0.5;
  for (const [z, a] of [[FZ - 0.4, 0], [FZ - 1.3, Math.PI]]) { S.at(0, y0, z, a); for (let k = -3; k <= 3; k++) S.cell((k - 0.5) * bw, (k + 0.5) * bw, 0, 3.1, { a: 0.86, ys: 1.5, yt: 2.55, d: 0.45, cusps: 7, open: true, spand: a ? 0 : I.spandrelWhite }); }
  S.at(0, y0 + 3.1, FZ - 0.85).block(7 * bw + 0.7, 0.28, 1.7); for (let k = -3; k <= 3; k++) { S.at(k * bw, 0, FZ - 0.85); K.at(k * bw, 0, FZ - 0.85); S.chhatri(0.92, 1.7, y0 + 3.38, { dome: K, seg: low ? 16 : 28 }); }
  for (const s of [-1, 1]) { const x = s * 9.2, z = FZ - 0.85; S.at(x, 0, z); K.at(x, 0, z); S.lathe([[0.85, y0], [0.85, y0 + 0.9], [0.6, y0 + 1.1], [0.52, y0 + 4.2], [0.8, y0 + 4.4, R.petals], [0.8, y0 + 4.7], [0.5, y0 + 4.9], [0.44, y0 + 8.2], [0.95, y0 + 8.7, R.petals], [0.95, y0 + 9.0], [0.3, y0 + 9.02]], { sides: 8 }); S.chhatri(0.72, 1.7, y0 + 9.0, { dome: K, seg: low ? 16 : 24 }); }
  part(S, 'chhatri'); part(K, 'chhatri', D.dome);
  f.add(at(tricolour(14), 0, GH, 4));

  /* ---------- the barbican ---------- */
  const b = new Mughal(), bt = new Mughal(), bw2 = new Mughal(), bd = new Mughal();
  curtain(b, bt, [-BX, BZ - 4], [BX, BZ - 4], BH, 8); curtain(b, bt, [BX, BZ], [BX, 5], BH, 5);
  curtain(b, bt, [-BX, 5], [-BX, 23.5], BH, 5); curtain(b, bt, [-BX, 40.5], [-BX, BZ], BH, 5);
  // The panelled face of its front.
  b.at(0, 0, BZ); bt.at(0, 0, BZ); for (let k = -8; k <= 8; k++) bt.slab(k * 4.4 - 1.9, k * 4.4 + 1.9, 1.5, BH * 0.5 - 0.3, 0, 0.08, R.panels, { d: 0.14 });
  part(b, 'barbican'); part(bt, 'barbican', D.redPale);
  const o = new Mughal(), ot = new Mughal();
  for (const s of [-1, 1]) { const x = s * BX, z = BZ - 1, r = 7.2, h = BH + 2.6; octagon(o, ot, bw2, x, z, r, [[0.9, 6.2, 'arch'], [6.6, h - 0.6, 'cusped']]); ot.at(x, 0, z).lathe([[r + 0.35, 0], [r + 0.35, 0.7], [r, 0.9]], { sides: 8 }); ot.lathe([[r, 6.2], [r + 0.25, 6.25, R.petals], [r + 0.25, 6.55], [r, 6.6]], { sides: 8 }); ot.lathe([[r, h - 0.6], [r + 0.5, h - 0.4, R.petals], [r + 0.5, h], [0.3, h + 0.02]], { sides: 8 }); crown(o, x, z, r + 0.35, h, 8, 1.1, 1.5); o.at(x, 0, z); bd.at(x, 0, z); o.chhatri(4.3, 6.6, h, { dome: bd, seg: low ? 28 : 56, spand: I.spandrelWhite }); }
  part(o, 'bastion'); part(ot, 'bastion', D.redPale); part(bd, 'bastion', D.dome);
  // The barbican's own gate, on the north.
  const n = new Mughal(), nt = new Mughal(), N = arch(3.3, 6.6, 9.6, 14), nh = BH + 3.6;
  for (const [x, a] of [[-BX - 3.6, -Math.PI / 2], [-BX + 3.4, Math.PI / 2]]) { for (const q of [n, nt, bw2]) q.at(x, 0, 32, a); n.pierced(-4.2, 4.2, 0, 10.6, N, 0, I.spandrelWhite); bw2.archivolt(N, 0, 0.16, 0, 0.06); n.recess(N, 0, 2.6, 0, { facets: 3, net: false }); nt.face([[-1.8, 0], [1.8, 0], [1.8, 6], [-1.8, 6]], -2.26, { l: I.door, h: 6, d: 0 }, (X, Y) => [X / 12 + 0.5, Y / 6]); n.rect(-4.2, 4.2, 10.6, nh, 0); for (const s of [-1, 1]) { const a0 = s > 0 ? 4.2 : -8.5, a1 = a0 + 4.3; n.rect(a0, a1, 0, 0.6, 0).rect(a0, a1, 13, nh, 0); panel(n, nt, bw2, a0, a1, 0.6, 6.6, 'arch'); panel(n, nt, bw2, a0, a1, 6.6, 13, 'cusped'); } nt.slab(-4, 4, 11, 13, 0, 0.1, R.panels, { d: 0.14 }); nt.slab(-8.5, 8.5, nh - 0.6, nh, 0, 0.3, R.petals); n.at(x + (a < 0 ? 0.3 : -0.3), nh, 32, a).kanguras(-8.4, 8.4, 0, 1.2, 1.6, 0.4); }
  n.at(-BX - 0.1, 0, 23.52, Math.PI).rect(-3.5, 3.5, 0, nh, 0); n.at(-BX - 0.1, 0, 40.48, 0).rect(-3.5, 3.5, 0, nh, 0); n.at(-BX - 0.1, nh - 0.05, 32).block(7, 0.05, 17);
  part(n, 'barbican'); part(nt, 'barbican', D.redPale); part(bw2, 'barbican', D.marble);

  // The loopholes, all in one.
  { const G0 = new THREE.PlaneGeometry(1, 1), o = new THREE.InstancedMesh(G0, M.recess, dark.length); dark.forEach(([m, x, y, w, h], i) => o.setMatrixAt(i, m.multiply(new THREE.Matrix4().makeScale(w, h, 1).setPosition(x, y, 0.03)))); o.frustumCulled = false; g.add(o); }

  await addDetails(g, { D, low });
  return { lifelike: true, site: SITE, north: [-1, 0], hour: 16, views: VIEWS, parts: NAMES, group: g, focus: f, subject: [-46, 0, 0, 46, 40, 62], view: [0.16, 0.07, 1], zoom: 0.62, target: [0, 15, 30], fog: 8, minElevation: 0.01 };
}

const NAMES = [
  { key: 'gateway', kind: 'gateway', name: 'Lahori Gate', count: 1, at: [[0, 13, 11, 34]], note: 'The main gate, on the west, three storeys of sandstone panels between two half-octagonal towers. The Prime Minister raises the national flag here each Independence Day.' },
  { key: 'chhatri', kind: 'chhatri', name: 'Screen and pavilions', at: [[0, 29, 10, 22], [17.6, 31, 9, 12], [-17.6, 31, 9, 12]], count: 9, note: 'Seven small arches under seven little marble domes stand between two slender minarets, with an open pavilion roofed in white stone on the tower at each side.' },
  { key: 'barbican', kind: 'barbican', name: 'Barbican', count: 1, at: [[0, 6, 58, 40]], note: 'The walled court before the Lahori Gate, 10.5 m high, added by Aurangzeb. Its entrance is on the north, so the gate is reached round a corner.' },
  { key: 'bastion', kind: 'bastion', name: 'Barbican towers', count: 2, at: [[45, 13, 57, 22], [-45, 13, 57, 22]], note: 'Eight-sided towers under domed pavilions hold the two front corners of the barbican.' },
  { key: 'rampart', kind: 'rampart', name: 'Ramparts', at: [[35, 12, 5, 26], [-35, 12, 5, 26]], note: 'Red sandstone walls run for about 2.4 km round the fort, with round bastions under kiosks. The merlons along the top are shaped like flames.' },
];
const VIEWS = [
  { id: 'gate', name: 'Lahori Gate', pos: [13, 15, 50], target: [0, 17, 8], fov: 50 },
  { id: 'screen', name: 'Seven marble domes', pos: [14, 31, 36], target: [1, 28.5, 9], fov: 42 },
  { id: 'barbican', name: 'Barbican', pos: [86, 15, 118], target: [14, 11, 44], fov: 42 },
  { id: 'court', name: 'Barbican gate', pos: [-98, 7, 72], target: [-42, 9, 30], fov: 44 },
  { id: 'walls', name: 'Along the walls', pos: [168, 7, 46], target: [62, 11, 2], fov: 44 },
  { id: 'palaces', name: 'Marble palaces', pos: [-150, 26, -440], target: [-40, 12, -528], fov: 44 },
  { id: 'whole', name: 'Whole fort', pos: [190, 210, 260], target: [0, 0, -190], fov: 50 },
];
