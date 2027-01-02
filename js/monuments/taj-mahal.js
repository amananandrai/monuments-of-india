import * as THREE from 'three';
import { tag } from '../anatomy.js';
import { M, inst } from '../helpers.js';
import { crescentFinial } from '../parts/components.js';
import { detail } from '../detail.js';
import { dressedMaterials, R, I } from '../real/dressed.js';
import { Mughal, arch } from '../real/mughal.js';
import { addDetails, SITE } from '../details/taj-mahal.js';

// The Taj Mahal, 1632–1653. The tomb faces south down its garden (+z); the Yamuna is behind. Metres:
// a plinth 95.5 square and 6 high on the red terrace, the tomb 57 across with its corners cut, 73 to
// the tip of the finial.
const T0 = 1.2, P = 7.2, S = 28.5, C = 9.6, WALL = 25.4, PISH = 29.4, HALF = 47.75;

export async function buildTaj() {
  const low = detail.low, D = await dressedMaterials(), W = D.marble, g = new THREE.Group(), f = new THREE.Group();
  g.add(f);
  const part = (b, key, m = W) => { const o = b.mesh(m); if (key) tag(o, key, { keep: true }); f.add(o); return o; };
  const Q = [0, Math.PI / 2, Math.PI, -Math.PI / 2], cd = (2 * S - C) / Math.SQRT2, cw = C * Math.SQRT2;
  const on = (b, a, d, y = P) => b.at(Math.sin(a) * d, y, Math.cos(a) * d, a);

  /* ---------- the plinth ---------- */
  const pl = new Mughal(), sq = (h) => [[-h, h], [h, h], [h, -h], [-h, -h]];
  pl.loft(sq(HALF), [{ y: T0, o: 0.35 }, { y: T0 + 0.35, o: 0.35 }, { y: T0 + 0.5, o: 0.05, r: { l: R.arcade, d: 0.35 } }, { y: P - 0.75, o: 0.05 }, { y: P - 0.7, o: 0.22, r: { l: R.petals, d: 0.05 } }, { y: P - 0.2, o: 0.3 }, { y: P, o: 0.3 }], { cap: false });
  // Its floor, in squares of marble with a border of stars.
  pl.at(0, 0, 0).cap([[-HALF, HALF], [HALF, HALF], [HALF, -HALF], [-HALF, -HALF]].map(([x, z]) => new THREE.Vector3(x * 1.006, P, z * 1.006)));
  for (const a of Q) { on(pl, a, HALF + 0.25, P); pl.slab(-HALF, HALF, 0, 0.72, -0.35, 0.22, I.jali, { tile: 0.72 }); }
  part(pl, 'plinth');

  /* ---------- the pishtaqs ---------- */
  const ps = new Mughal(), cal = new Mughal(), out = 2.4, hw = 10.6, A = arch(7.3, 12.2, 22.8, low ? 12 : 22);
  for (const a of Q) {
    on(ps, a, S + out); on(cal, a, S + out);
    // The face: arch and spandrels, then round it a band of flowers, the inscription and a border.
    ps.pierced(-7.9, 7.9, 0, 24.2, A, 0, I.spandrel);
    ps.archivolt(A, 0, 0.34, 0, 0.16, R.rope);
    for (const s of [-1, 1]) { const o = [7.9, 8.18, 9.6, 9.88, hw]; const band = (k, l, b = ps) => b.rect(Math.min(s * o[k], s * o[k + 1]), Math.max(s * o[k], s * o[k + 1]), 0, 26.2, 0, l, { vert: true }); band(0, I.chevron); band(2, I.chevron); ps.rect(Math.min(s * 9.88, s * hw), Math.max(s * 9.88, s * hw), 0, PISH, 0); band(1, 0); }
    ps.rect(-7.9, 7.9, 24.2, 24.48, 0, I.chevron).rect(-9.6, 9.6, 24.48, 25.9, 0).rect(-9.88, 9.88, 25.9, 26.2, 0, I.chevron).rect(-9.88, 9.88, 26.2, 28.3, 0, I.vine).rect(-9.88, 9.88, 28.3, PISH, 0);
    // The inscription, reading up the right, across the top from right to left, and down the left.
    const w = 1.12, x = 8.88, rl = { l: I.inscription, h: w, d: 0 }, y0 = 1.9, y1 = 24.5, row = (r, u) => (v) => [u, 1 - (r + 1 - v) / 4];
    const run = (pts, uvs) => cal.face(pts, 0.012, rl, (X, Y) => uvs(X, Y));
    run([[x - w / 2, y0], [x + w / 2, y0], [x + w / 2, y1], [x - w / 2, y1]], (X, Y) => [1 - (Y - y0) / (y1 - y0), 0.75 + 0.25 * (X - x + w / 2) / w]);
    run([[-8.1, 24.62], [8.1, 24.62], [8.1, 24.62 + w], [-8.1, 24.62 + w]], (X, Y) => [(X + 8.1) / 16.2, 0.5 + 0.25 * (Y - 24.62) / w]);
    run([[-x - w / 2, y0], [-x + w / 2, y0], [-x + w / 2, y1], [-x - w / 2, y1]], (X, Y) => [(Y - y0) / (y1 - y0), 0.25 + 0.25 * (-X - x + w / 2) / w]);
    // The great recess under its half-dome, and at its back the door, a screen over it.
    ps.recess(A, 0, 6.2, 0, { reveal: 0.7 });
    const zb = -5.9, fw = 7.3 * Math.tan(Math.PI / 10) * 0.98;
    const dA = arch(1.35, 3.6, 5.2, 10), wA = arch(1.35, 9.6, 11.1, 10);
    ps.slab(-fw * 0.86, fw * 0.86, 0, 6.3, zb, 0.12); ps.face([[-1.35, 0], [1.35, 0], ...dA.slice().reverse()], zb + 0.13, { l: I.door, h: 5.2, d: 0 }, (X, Y) => [X / 10.4 + 0.5, Y / 5.2]); ps.archivolt(dA, 0, 0.22, zb + 0.12, 0.08, I.vine);
    ps.slab(-fw * 0.86, fw * 0.86, 6.9, 12.0, zb, 0.12); ps.face([[-1.35, 7.4], [1.35, 7.4], ...wA.slice().reverse()], zb + 0.13, { l: I.jali, h: 1.5, d: 0 }, (X, Y) => [X / 3, Y / 1.5]); ps.archivolt(wA, 7.4, 0.2, zb + 0.12, 0.08, I.vine);
    // The dado of flowering plants, along the recess's five sides and the jambs.
    for (let k = 0; k < 5; k++) { const th = (k + 0.5) * Math.PI / 5; if (k === 2) continue; const ap = 0.951, px = -Math.cos(th) * 7.3 * ap, pz = -0.7 - Math.sin(th) * 5.5 * ap, ry = Math.atan2(Math.cos(th) / 7.3, Math.sin(th) / 5.5), len = 1.92 + 0.45 * Math.abs(Math.cos(th)) * -1 + 0.2, m = ps.m.clone(); ps.m = m.clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(px, 0, pz)); ps.slab(-len, len, 0.1, 1.75, 0, 0.07, R.flowers, { d: 0.09 }); ps.slab(-len, len, 1.75, 2.0, 0, 0.06, I.vine); ps.m = m; }
    for (const s of [-1, 1]) ps.slab(Math.min(s * 7.95, s * 10.55), Math.max(s * 7.95, s * 10.55), 0.1, 1.75, 0, 0.08, R.flowers, { d: 0.09 });
    // Sides and top, and the merlons.
    for (const s of [-1, 1]) { const m = ps.m.clone(); ps.m = m.clone().multiply(new THREE.Matrix4().makeRotationY(s * Math.PI / 2).setPosition(s * hw, 0, -out - 1.5)); const d2 = out + 1.5; ps.rect(s > 0 ? -d2 : 0, s > 0 ? 0 : d2, 0, PISH, 0); ps.m = m; }
    ps.slab(-hw - 0.2, hw + 0.2, PISH, PISH + 0.35, -4.2, 4.4);
    ps.kanguras(-hw + 0.5, hw - 0.5, PISH + 0.35, 0.8, 1.15, 0.28, -0.1);
    { const m = ps.m.clone(); ps.m = m.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI).setPosition(0, 0, -4.2)); ps.rect(-hw, hw, WALL - 1, PISH + 0.35, 0); ps.m = m; }
  }
  part(ps, 'pishtaq'); part(cal, 'calligraphy');

  /* ---------- the body: bays of two alcoves, one above the other ---------- */
  const bd = new Mughal(), al = new Mughal(), lo = arch(2.75, 6.0, 9.1, low ? 8 : 14), hi = arch(2.75, 6.6, 9.7, low ? 8 : 14);
  const bay = (a, dist, cx, w) => {
    for (const b of [bd, al]) { on(b, a, dist); const m = b.m.clone(); b.m = m.multiply(new THREE.Matrix4().makeTranslation(cx, 0, 0)); }
    const h = w / 2;
    for (const [y, A2, y1] of [[0, lo, 12.4], [12.9, hi, WALL - 0.5]]) {
      const m = bd.m.clone(), up = new THREE.Matrix4().makeTranslation(0, y, 0); bd.m = m.clone().multiply(up); al.m = bd.m.clone(); const H = y1 - y;
      bd.pierced(-h, h, 0, H, A2, 0, I.spandrel); al.recess(A2, 0, 2.7, 0, { reveal: 0.35, facets: 3 }); al.archivolt(A2, 0, 0.2, 0, 0.1, I.vine);
      // The frame: a raised border with a line of inlay.
      for (const [x0, x1, q0, q1, v] of [[-3.55, -3.22, 0.0, A2[14 > A2.length / 2 ? Math.floor(A2.length / 2) : 14][1] + 1.3, true], [3.22, 3.55, 0.0, A2[Math.floor(A2.length / 2)][1] + 1.3, true]]) bd.slab(x0, x1, y ? 0.2 : 2.0, q1, 0, 0.1, I.chevron, { vert: v });
      const tp = A2[Math.floor(A2.length / 2)][1] + 1.3; bd.slab(-3.55, 3.55, tp, tp + 0.33, 0, 0.1, I.chevron);
      // A pierced screen closes the back of each.
      const zb = -2.35, wx = 0.98, sA = arch(wx, 3.9, 5.2, 8); al.slab(-1.28, 1.28, 0, 6.0, zb, 0.1); al.face([[-wx, 0.5], [wx, 0.5], ...sA.slice().reverse()], zb + 0.11, { l: I.jali, h: 1.3, d: 0 }, (X, Y) => [X / 2.6, Y / 1.3]);
      if (y) al.slab(-2.7, 2.7, 0, 0.95, -0.3, 0.1, I.jali, { tile: 0.95 });
      bd.m = m; al.m = m.clone();
    }
    bd.slab(-h, h, 12.4, 12.9, 0, 0.16, R.petals); bd.rect(-h, h, WALL - 0.5, WALL, 0);
    if (h > 3) for (const s of [-1, 1]) bd.slab(Math.min(s * 2.95, s * h), Math.max(s * 2.95, s * h), 0.1, 1.75, 0, 0.08, R.flowers, { d: 0.09 });
  };
  const span = S - C - hw, mid = hw + span / 2;
  for (const a of Q) { bay(a, S, -mid, span); bay(a, S, mid, span); bay(a + Math.PI / 4, cd, 0, cw); }
  part(bd, 'chamber'); part(al, 'alcove');
  // The parapet, the roof, and the slender guldastas that mark every angle.
  const oct = [[-S + C, S], [S - C, S], [S, S - C], [S, -S + C], [S - C, -S], [-S + C, -S], [-S, -S + C], [-S, S - C]], pp = new Mughal();
  pp.loft(oct, [{ y: P + WALL, o: 0 }, { y: P + WALL + 0.12, o: 0.42, r: { l: I.lines } }, { y: P + WALL + 0.62, o: 0.42 }, { y: P + WALL + 0.8, o: 0.2 }], { cap: true });
  for (const a of Q) { for (const s of [-1, 1]) { on(pp, a, S + 0.15, P + WALL + 0.8); pp.kanguras(s > 0 ? hw + 0.3 : -hw - span, s > 0 ? hw + span : -hw - 0.3, 0, 0.75, 1.05, 0.26); } on(pp, a + Math.PI / 4, cd + 0.15, P + WALL + 0.8); pp.kanguras(-cw / 2 + 0.3, cw / 2 - 0.3, 0, 0.75, 1.05, 0.26); }
  part(pp, 'parapet');
  const gd = new Mughal(), spire = (x, z, h, r) => { gd.at(x, P, z); gd.lathe([[r * 1.25, 0], [r * 1.25, 0.8], [r, 1.0]], { sides: 8 }); const n = 6; for (let k = 0; k < n; k++) { const y = 1 + (h - 1) * k / n, y1 = 1 + (h - 1) * (k + 1) / n, m = 4; for (let q = 0; q < m; q++) gd.lathe([[r, y + (y1 - 0.25 - y) * q / m, I.chevron, 1.5], [r, y + (y1 - 0.25 - y) * (q + 1) / m]], { sides: 8 }); gd.lathe([[r, y1 - 0.25], [r * 1.18, y1 - 0.2], [r * 1.18, y1 - 0.08], [r, y1]], { seg: 16 }); } gd.lathe([[r, h], [r * 1.6, h + 0.5, R.petals, 2], [r * 1.75, h + 0.9], [r * 1.1, h + 1.0], [r * 0.9, h + 1.3]], { seg: 16 }); gd.onion(r * 1.35, r * 2.6, h + 1.3, { seg: 16, lotus: false }); gd.lathe([[r * 0.12, h + 1.3 + r * 2.5], [r * 0.3, h + 1.4 + r * 2.8], [r * 0.08, h + 1.5 + r * 3.2], [0.01, h + 1.6 + r * 4.2]], { seg: 8 }); };
  for (const a of Q) for (const s of [-1, 1]) { const c = Math.cos(a), n = Math.sin(a), at = (x, z) => [c * x + n * z, -n * x + c * z]; spire(...at(s * hw, S + out), PISH + 3.6, 0.42); spire(...at(s * (S - C), S), WALL + 3.4, 0.36); }
  part(gd, 'guldasta');

  /* ---------- the drum, the dome, the kiosks ---------- */
  const y2 = P + WALL + 0.8, dr = new Mughal(), dm = new Mughal(), seg = low ? 72 : 160, DY = 38.2;
  dr.lathe([[14.6, y2], [14.6, y2 + 0.5], [14.05, y2 + 0.7], [13.95, y2 + 1.0, I.chevron, 60], [13.95, y2 + 1.5], [13.9, y2 + 1.5, R.arcade, 5], [13.75, DY - 1.5], [13.75, DY - 1.5, I.vine, 21], [13.75, DY - 0.6], [14.15, DY - 0.45, R.rope], [14.15, DY + 0.05], [13.5, DY + 0.15]], { seg });
  part(dr, 'drum');
  dm.onion(15.0, 24.4, DY + 0.1, { seg, lotus: true }); part(dm, 'dome', D.dome);
  const lt = new Mughal(); lt.lathe([[1.5, DY + 23.7], [1.9, DY + 24.1, R.petals, 3], [1.5, DY + 24.8], [0.8, DY + 25.0]], { seg: 32 }); part(lt, 'lotus');
  const fn = crescentFinial(73 - (DY + 24.8)); fn.position.y = DY + 24.8; f.add(tag(fn, 'finial'));
  const ch = new Mughal(), chd = new Mughal();
  for (const x of [-1, 1]) for (const z of [-1, 1]) { ch.at(x * 15.4, 0, z * 15.4); chd.m.copy(ch.m); ch.lathe([[5.0, y2], [5.0, y2 + 0.6]], { sides: 8 }); ch.chhatri(4.1, 7.2, y2 + 0.6, { dome: chd, seg: low ? 32 : 64 }); }
  part(ch, 'chhatri'); part(chd, 'chhatri', D.dome);
  const cf = []; for (const x of [-1, 1]) for (const z of [-1, 1]) cf.push([x * 15.4, y2 + 0.6 + 7.2 * 1.36 + 4.1 * 1.5, z * 15.4]);

  /* ---------- the minarets ---------- */
  const mn = new Mughal(), bl = new Mughal(), md = new Mughal();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const X = sx * 43.2, Z = sz * 43.2, lean = THREE.MathUtils.degToRad(0.55);
    const frame = new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(sz * Math.SQRT1_2, 0, -sx * Math.SQRT1_2), lean).premultiply(new THREE.Matrix4().makeTranslation(X, P, Z)); for (const b of [mn, bl, md]) b.m.copy(frame);
    mn.lathe([[4.1, 0], [4.1, 0.9], [3.7, 1.1, R.flowers, 2], [3.7, 2.9], [3.5, 3.1]], { sides: 8 });
    const rad = (y) => 2.85 - 0.62 * y / 33, rings = [[3.1, 12.4], [14.2, 22.9], [24.7, 31.6]];
    for (const [a, b] of rings) { const n = Math.round((b - a) / 3.4); for (let k = 0; k < n; k++) { const q0 = a + (b - a) * k / n, q1 = a + (b - a) * (k + 1) / n; mn.lathe([[rad(q0), q0, I.courses, 1.5], [rad(q1), q1 - 0.02]], { seg: low ? 28 : 48 }); } }
    for (const y of [12.4, 22.9, 31.6]) { const r = rad(y), o = r + 1.25; bl.lathe([[r, y - 0.02], [r + 0.12, y + 0.05, R.muqarnas, 5], [o, y + 1.25], [o + 0.12, y + 1.3], [o + 0.12, y + 1.5], [o - 0.15, y + 1.52]], { seg: 48 }); bl.lathe([[o, y + 1.5, I.jali, 7], [o, y + 2.45], [o + 0.05, y + 2.45], [o + 0.05, y + 2.58], [o - 0.12, y + 2.58], [o - 0.12, y + 1.5]], { seg: 48 }); bl.lathe([[o - 0.1, y + 1.52], [r - 0.1, y + 1.53]], { seg: 48 }); mn.lathe([[rad(y + 1.5), y + 1.5], [rad(y + 1.8), y + 1.8]], { seg: 48 }); }
    mn.chhatri(2.15, 4.6, 33.1, { dome: md, seg: 40 }); cf.push([X + sx * 0.3, P + 33.1 + 4.6 * 1.36 + 2.15 * 1.5, Z + sz * 0.3, 0.6]);
  }
  part(mn, 'minaret'); part(md, 'minaret', D.dome); part(bl, 'balcony');
  for (const [x, y, z, s = 1] of cf) { const o = crescentFinial(3.2 * s); o.position.set(x, y, z); f.add(o); }

  await addDetails(g, { D, low });
  return { lifelike: true, site: SITE, north: [0, -1], hour: 8, views: VIEWS, parts: PARTS, group: g, focus: f, subject: [-48, 0, -48, 48, 73, 48], view: [0.09, 0.012, 1], zoom: 0.8, target: [0, 25, 0], fog: 9, minElevation: 0.01 };
}
const VIEWS = [
  { id: 'mirror', name: 'Mirrored in the channel', pos: [0, 2.1, 132], target: [0, 27, 0], fov: 46 },
  { id: 'portal', name: 'The great arch', pos: [9, 10.5, 78], target: [0, 21.5, 26], fov: 34 },
  { id: 'inlay', name: 'Inscription and inlay', pos: [14.5, 20, 48], target: [5.2, 24, 30.9], fov: 40 },
  { id: 'plinth', name: 'On the plinth', pos: [40, 9.2, 40], target: [2, 25, 8], fov: 62 },
  { id: 'dome', name: 'Dome', pos: [34, 47, 62], target: [0, 47, 0], fov: 38 },
  { id: 'minaret', name: 'Minaret', pos: [70, 24, 96], target: [37, 29, 43], fov: 46 },
  { id: 'river', name: 'From the river', pos: [-95, 14, -150], target: [0, 29, 0], fov: 40 },
  { id: 'complex', name: 'The whole garden', pos: [120, 120, 420], target: [0, 5, 130], fov: 46 },
];
const PARTS = [
  { key: 'finial', kind: 'finial', name: 'Finial', count: 1, at: [[0, 67.5, 0, 9]], note: 'Once of gold; since the early 19th century a gilded bronze copy. It ends in a crescent moon with its horns turned up.' },
  { key: 'lotus', kind: 'lotus', name: 'Lotus crown', note: 'Carved petals fold down over the top of the dome and soften its meeting with the finial.' },
  { key: 'dome', kind: 'dome', name: 'Main dome', count: 1, at: [[0, 50, 0, 34]], note: 'White marble, on a drum. It is a double dome; a second, lower shell roofs the chamber inside.' },
  { key: 'drum', kind: 'drum', name: 'Drum', note: 'It lifts the dome clear of the roof so that it shows above the great arches.' },
  { key: 'chhatri', kind: 'chhatri', name: 'Chhatris', count: 4, at: [[15.4, 40, 15.4, 11], [-15.4, 40, 15.4, 11], [15.4, 40, -15.4, 11], [-15.4, 40, -15.4, 11]], note: 'Four domed kiosks stand at the corners of the roof and repeat the shape of the main dome at a smaller size.' },
  { key: 'parapet', kind: 'parapet', name: 'Parapet', count: 1, at: [[20, 33.5, 28.6, 14]], note: 'A line of leaf-shaped merlons runs round the top of the walls.' },
  { key: 'pishtaq', kind: 'pishtaq', name: 'Pishtaqs', count: 4, at: [[0, 21, 30, 24], [30, 21, 0, 24], [-30, 21, 0, 24], [0, 21, -30, 24]], note: 'One on each of the four faces, all alike: a great pointed arch cut deep into the wall under a half-dome, with the door at its back.' },
  { key: 'calligraphy', kind: 'calligraphy', name: 'Calligraphy', count: 4, at: [[8.9, 24, 31, 8], [30.9, 24, -8.9, 8], [-30.9, 24, 8.9, 8], [-8.9, 24, -31, 8]], note: 'Passages of the Quran in black marble set into the white, designed by the calligrapher Amanat Khan. The words shown here are the opening of Surah Ya-Sin, set in a modern type rather than his hand.' },
  { key: 'guldasta', kind: 'guldasta', name: 'Guldastas', count: 16, at: [[10.6, 30, 30.9, 7], [-10.6, 30, 30.9, 7], [30.9, 30, 10.6, 7], [-30.9, 30, 10.6, 7]], note: 'Slim pinnacles at the edges of each great arch and at the corners of the tomb, rising clear of the parapet.' },
  { key: 'alcove', kind: 'alcove', name: 'Alcoves', count: 24, at: [[14.7, 13, 28, 9], [-14.7, 13, 28, 9], [28, 13, 14.7, 9], [-28, 13, 14.7, 9]], note: 'Two storeys of arched alcoves stand either side of each great arch and on the cut-off corners, each closed by a pierced marble screen (jali).' },
  { key: 'chamber', kind: 'chamber', name: 'Tomb chamber', anchor: { lift: 0.45, side: -0.72 }, note: 'A square about 57 m across with its corners cut off. The cenotaphs of Mumtaz Mahal and Shah Jahan lie in the eight-sided hall at its centre.' },
  { key: 'minaret', kind: 'minaret', name: 'Minarets', count: 4, at: [[43.2, 26, 43.2, 30], [-43.2, 26, 43.2, 30], [43.2, 26, -43.2, 30], [-43.2, 26, -43.2, 30]], note: 'Four, each about 43 m tall, at the corners of the plinth. They lean slightly outwards, so that in an earthquake they would fall away from the tomb.' },
  { key: 'balcony', kind: 'balcony', name: 'Balconies', count: 12, at: [[43.2, 31, 43.2, 8], [-43.2, 31, 43.2, 8]], note: 'Each minaret has three, carried on honeycomb corbels and ringed by a pierced railing.' },
  { key: 'plinth', kind: 'plinth', name: 'Plinth', anchor: { side: -0.6 }, note: 'A marble platform about 95.5 m square and 6 m high, faced with a blind arcade, which carries the tomb and its four minarets.' },
  { key: 'mosque', kind: 'mosque', name: 'Mosque', note: 'Red sandstone under three marble domes, on the west side of the terrace. It is still used for Friday prayers.' },
  { key: 'jawab', kind: 'jawab', name: 'Jawab', note: 'The mosque’s mirror image on the east side. It faces away from Mecca, so it could not be a mosque; it is thought to have been a guest house.' },
  { key: 'gate', kind: 'gateway', name: 'Great gate', note: 'The Darwaza-i-Rauza: red sandstone trimmed with marble, with a row of eleven small domed kiosks along the top of each front. The tomb is first seen framed in its arch.' },
  { key: 'pool', kind: 'pool', name: 'Reflecting pool', note: 'The raised marble tank where the channels cross, named al-Hawd al-Kawthar after the pool of abundance promised in paradise.' },
];
