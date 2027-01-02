import * as THREE from 'three';
import { tag } from '../anatomy.js';
import { rng } from '../helpers.js';
import { detail } from '../detail.js';
import { loadBin } from '../real/load.js';
import { stoneMaterials, RELIEF as C } from '../real/stone.js';
import { Masonry, rubbleGeometry } from '../real/masonry.js';
import { paintedMaterials, Towers, loadDeities, BRICK } from '../real/stucco.js';
import { box4, many, plainPillar, hallBuilder, closedHall, monolith, eave, gateBase, wall } from '../real/southern.js';
import { addDetails, SITE } from '../details/vittala-temple-hampi.js';

// The Vittala temple at Hampi, 15th and 16th centuries. It faces east, here +z; north is +x. Metres: a
// court 164 by 94.5 inside its wall, the stone chariot before the great open hall, closed halls and
// the sanctum behind that, and other halls round about.
const EX = 47.25, EZ = 82, CH = 33;

export async function buildVittala() {
  const low = detail.low, [S, P, geos, B] = await Promise.all([stoneMaterials({ parallax: !low }), paintedMaterials(), loadDeities(), loadBin('hampi')]);
  const G = S.hampi, g = new THREE.Group(), f = new THREE.Group(), T = new Towers(P, geos), Rn = rng(8); g.add(f);
  const part = (o, key, to = f) => { if (key) tag(o, key, { keep: true }); to.add(o); return o; }, Y = low ? 1 : 0;

  /* ---------- open halls ---------- */
  const PI = Math.PI, H = hallBuilder({ T, low, seed: 8, tones: BRICK }), { hall } = H;
  const m1 = new Masonry(0.03), m2 = new Masonry(0.03);
  const [HW, HD] = hall(m1, 0, -4, { cols: 8, step: 3.5, h: 4.3, ph: 1.6, clear: [1, 2], deep: 2.5, key: 'mandapa', every: 1, w: 4 });
  hall(m2, -28, 27, { cols: 6, step: 3.1, h: 3.9, ph: 1.4, clear: [1, 1], key: 'kalyana', sides: [0, PI / 2], w: 2.6 });
  hall(m2, 29, 24, { cols: 5, step: 3.1, h: 3.7, ph: 1.3, key: 'kalyana', every: 2, clear: [0.5, 0.5], sides: [0, -PI / 2], w: 2.6 });
  hall(m2, -29, -26, { cols: 10, rows: 10, step: 2.35, h: 3.5, ph: 0.9, key: 'kalyana', every: 0, kind: 'plain', deep: 1.4, sides: [0, PI / 2], w: 2.6, rich: false });
  part(m2.mesh(G), 'kalyana');
  // The dais at the middle of the marriage hall.
  { const b = new Masonry(0.02).at(-28, 1.4, 27); b.loft(box4(3.4, 3.4), [{ y: 0, o: 0.2 }, { y: 0.15, o: 0.2 }, { y: 0.2, o: 0, r: { l: C.elephants } }, { y: 0.55, o: 0 }, { y: 0.6, o: 0.15 }, { y: 0.75, o: 0.15 }]); part(b.mesh(G), 'kalyana'); }

  /* ---------- the closed halls and the sanctum behind ---------- */
  const zb = -4 - HD / 2;
  closedHall(m1, 0, zb - 10.2, 21, 20, 5.7); closedHall(m1, 0, zb - 26.6, 14, 13.5, 5.7);
  // The door from the open hall.
  m1.at(0, 1.6, zb + 0.15); m1.block(0.5, 3.1, 0.5, -1.35, 0, 0, { r: { l: C.scroll, tile: 0.5 }, all: true }).block(0.5, 3.1, 0.5, 1.35, 0, 0, { r: { l: C.scroll, tile: 0.5 }, all: true }).block(3.9, 0.6, 0.6, 0, 3.1, 0, { r: { l: C.petals }, all: true });
  { const d = new Masonry(0).at(0, 1.6, zb + 0.02); d.block(2.3, 3.1, 0.1); const o = d.mesh(new THREE.MeshStandardMaterial({ color: '#0c0a08', roughness: 1 })); o.material.userData.surface = 'real'; f.add(o); }
  part(m1.mesh(G), 'mandapa');
  T.tower({ x: 0, y: 6.6, z: zb - 26.6, w: 10.4, d: 10.4, h: 8.8, tiers: 3, seed: 5, square: true, taper: 0.42, fine: false, pitch: 1.5, key: 'garbhagriha', tones: BRICK });

  /* ---------- the stone chariot ---------- */
  part(chariot(S, B, low, CH), 'ratha');

  /* ---------- the wall, its colonnade, and three gateways under broken brick towers ---------- */
  const w = new Masonry(0.04), col = [], rub = [], WH = 5.2, gates = [[0, EZ, 0, 17, 11], [EX, 10, PI / 2, 15, 9.5], [-EX, 10, -PI / 2, 15, 9.5]], gb = new Masonry(0.04);
  for (const s of [-1, 1]) wall(w, s * (EX + 8) / 2 + s * 0.2, EZ, 0, EX - 8, WH); wall(w, 0, -EZ, 0, EX * 2, WH);
  for (const s of [-1, 1]) { wall(w, s * EX, (EZ + 17) / 2, PI / 2, EZ - 17, WH); wall(w, s * EX, (3 - EZ) / 2, PI / 2, EZ + 3, WH); }
  const run = (x0, z0, x1, z1, nx, nz) => { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(nx, nz), cx = (x0 + x1) / 2 + nx * 2.7, cz = (z0 + z1) / 2 + nz * 2.7, n = Math.round(L / (low ? 5 : 3.3)); w.at(cx, 0, cz, a).block(L, 0.7, 4.6, 0, 0, 0); w.loft(box4(L, 4.4), [{ y: 4.35, o: 0 }, { y: 4.36, o: 0.05, r: { l: C.petals } }, { y: 4.6, o: 0.05 }, { y: 4.62, o: 0.45 }, { y: 4.85, o: 0.42 }, { y: 4.95, o: 0.1 }]); w.under(L, 4.4, 0, 4.35, 0); for (let i = 0; i <= n; i++) for (const q of low ? [2] : [2, -0.4]) { const l = (i / n - 0.5) * (L - 0.8); col.push([cx + Math.cos(a) * l + Math.sin(a) * q, 0.7, cz - Math.sin(a) * l + Math.cos(a) * q, [3.6 * 0.95, 3.66, 3.6 * 0.95], a]); } };
  run(-EX + 6, -EZ, EX - 6, -EZ, 0, 1); for (const s of [-1, 1]) { run(s * EX, -EZ + 1, s * EX, 1.5, -s, 0); run(s * EX, 19, s * EX, EZ - 1, -s, 0); run(s * 10, EZ, s * (EX - 6), EZ, 0, -1); }
  for (const [x, z, a, W, D] of gates) { gateBase(gb, x, z, a, W, D, 7.6, { pw: 3.6, ph: 5.8 }); T.tower({ x, y: 7.6, z, ry: a, w: W * 0.94, d: D * 0.9, h: a ? 5.6 : 7.4, tiers: a ? 2 : 3, seed: a ? (x > 0 ? 4 : 8) : 3, taper: 0.3, fine: false, pitch: 1.7, tones: BRICK, crowned: false });
    // The broken top: brick in heaps.
    const n = low ? 40 : 170, y0 = 7.6 + (a ? 5.6 : 7.4), c = Math.cos(a), s = Math.sin(a), hw = W * 0.36, hd = D * 0.34; for (let i = 0; i < n; i++) { const u = (Rn() - 0.5) * 2, v = (Rn() - 0.5) * 2, hh = Math.max(0, 1.9 * (1 - u * u * 0.8) * (0.55 + 0.6 * Math.sin(u * 4 + x)) * (1 - v * v * 0.6)), l = u * hw, q = v * hd; rub.push([x + c * l + s * q, y0 + Rn() * hh, z - s * l + c * q, 0.5 + Rn() * 0.6, Rn() * 6.28, (Rn() - 0.5) * 0.6, (Rn() - 0.5) * 0.6]); } }
  part(w.mesh(G), 'prakara'); part(gb.mesh(G), 'gopuram'); part(many(plainPillar(low), G, col), 'prakara'); part(many(rubbleGeometry(4, low), S.laterite, rub), 'gopuram');
  T.flush((o, key) => part(o, key === 'hara' ? 'hara' : key));

  /* ---------- pillars ---------- */
  H.flush(G, B, Y, part, { mandapa: 'pillar' }, ([x]) => Math.abs(x) < 15);
  // A lamp pillar and an altar on the axis.
  { const b = new Masonry(0.02).at(0, 0, 60); b.loft(box4(2.2, 2.2), [{ y: 0, o: 0.3 }, { y: 0.35, o: 0.3 }, { y: 0.4, o: 0, r: { l: C.petals } }, { y: 0.8, o: 0 }, { y: 0.85, o: 0.2 }, { y: 1.1, o: 0.2 }]); b.turned([[0.36, 1.1], [0.32, 1.6], [0.42, 1.7], [0.3, 1.8], [0.26, 7.6], [0.5, 7.8], [0.5, 8.0], [0.2, 8.05], [0.2, 8.5], [0, 8.6]], { seg: 16 }); part(b.mesh(G), null); }

  await addDetails(g, { S, low });
  return { lifelike: true, site: SITE, north: [1, 0], hour: 8.2, views: VIEWS, parts: NAMES, group: g, focus: f, frame: [-7, 0, 22, 7, 8.5, 41], view: [-0.72, -0.12, 1], zoom: 0.5, target: [0.6, 3.7, 32], fog: 6, minElevation: 0.01 };
}

// A wheel of the chariot: rings of petals and scrolls round a hub, 1 in radius, facing +z.
function flowerWheel(low) {
  const b = new Masonry(0), n = low ? 24 : 72, ring = (r0, r1, z0, z1, l = 0, tiles = 0) => { for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, c = (k + 1) / n * Math.PI * 2, v = (r, t, z) => new THREE.Vector3(Math.cos(t) * r, Math.sin(t) * r, z), h = Math.abs(r1 - r0), rl = l ? { l, h, d: h * 0.14 } : null, N = v(r0, a, 0), nn = new THREE.Vector3(0, 0, 1), u = (t) => t / n * tiles; if (h < 0.03) nn.copy(v(1, (a + c) / 2, 0)).multiplyScalar(z0 > z1 ? 1 : -1); void N; const id = [b.vert(v(r0, a, z0), nn, [u(k), 0], rl), b.vert(v(r0, c, z0), nn, [u(k + 1), 0], rl), b.vert(v(r1, c, z1), nn, [u(k + 1), 1], rl), b.vert(v(r1, a, z1), nn, [u(k), 1], rl)]; r1 > r0 ? b.i.push(id[0], id[2], id[1], id[0], id[3], id[2]) : b.i.push(id[0], id[1], id[2], id[0], id[2], id[3]); } };
  ring(1, 1.001, 0.17, 0); ring(1, 0.88, 0.17, 0.19); ring(0.88, 0.87, 0.19, 0.12); ring(0.87, 0.64, 0.12, 0.13, C.petals, 12); ring(0.64, 0.63, 0.13, 0.19); ring(0.63, 0.57, 0.19, 0.19); ring(0.57, 0.56, 0.19, 0.12); ring(0.56, 0.36, 0.12, 0.14, C.scroll, 7); ring(0.36, 0.35, 0.14, 0.22); ring(0.35, 0.2, 0.22, 0.24, C.petals, 6); ring(0.2, 0.19, 0.24, 0.36); ring(0.19, 0.0001, 0.36, 0.42);
  return monolith(b.geometry());
}
// Garuda's shrine in the likeness of a temple car: a carved chassis on four wheels, a pillared cell
// under a curved eave, two elephants before it. (Its brick tower was taken down in the 19th century.)
function chariot(S, B, low, z0) {
  const g = new THREE.Group(), G = S.hampi, b = new Masonry(0.02), sq = (w, d, e = 0.22) => { const X = w / 2, Z = d / 2, a = X * 0.5, c = Z * 0.5; return [[-X, Z], [-a, Z], [-a, Z + e], [a, Z + e], [a, Z], [X, Z], [X, c], [X + e, c], [X + e, -c], [X, -c], [X, -Z], [a, -Z], [a, -Z - e], [-a, -Z - e], [-a, -Z], [-X, -Z], [-X, -c], [-X - e, -c], [-X - e, c], [-X, c]]; };
  // The low platform, with its frieze of battles.
  b.at(0, 0, z0 + 1.2).loft(box4(7.0, 11.4), [{ y: 0, o: 0.15 }, { y: 0.12, o: 0.15 }, { y: 0.14, o: 0, r: { l: C.march, d: 0.05 } }, { y: 0.56, o: 0 }, { y: 0.58, o: 0.1 }, { y: 0.72, o: 0.1 }]);
  // The chassis.
  b.at(0, 0, z0).loft(sq(3.7, 5.6), [{ y: 0.72, o: 0.1 }, { y: 1.0, o: 0.1 }, { y: 1.02, o: 0.0, r: { l: C.elephants, d: 0.05 } }, { y: 1.42, o: 0 }, { y: 1.44, o: 0.16, r: { l: C.petals } }, { y: 1.62, o: 0.2 }, { y: 1.64, o: -0.02, r: { l: C.dancers, d: 0.06 } }, { y: 2.16, o: -0.02 }, { y: 2.18, o: 0.2, r: { l: C.scroll } }, { y: 2.38, o: 0.24 }, { y: 2.4, o: 0.42 }, { y: 2.56, o: 0.42 }, { y: 2.58, o: 0.3, r: { l: C.petals } }, { y: 2.76, o: 0.34 }]);
  // The cell: images between pilasters, a door to the front.
  const y0 = 2.76, h = 2.35; b.loft(sq(2.7, 3.7, 0.12), [{ y: y0, o: 0.12 }, { y: y0 + 0.14, o: 0.12 }, { y: y0 + 0.16, o: 0, r: { l: C.shrines, d: 0.1 } }, { y: y0 + h - 0.32, o: 0 }, { y: y0 + h - 0.3, o: 0.1, r: { l: C.scroll } }, { y: y0 + h, o: 0.12 }], { cap: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { b.at(sx * 1.52, y0, z0 + sz * 2.02).block(0.34, 0.45, 0.34, 0, 0, 0, { r: { l: C.couples, tile: 0.45 }, all: true }).block(0.22, h - 0.45, 0.22, 0, 0.45, 0, { r: { l: C.scroll, tile: 0.22 }, all: true }).block(0.36, 0.3, 0.36, 0, h * 0.52, 0, { r: { l: C.medallions, tile: 0.3 }, all: true }).block(0.5, 0.2, 0.5, 0, h - 0.24, 0, { r: { l: C.petals }, all: true }); b.under(0.5, 0.5, 0, h - 0.24, 0); }
  for (const s of [-1, 1]) b.at(s * 0.56, y0, z0 + 2.02).block(0.26, 1.62, 0.2, 0, 0, 0, { r: { l: C.scroll, tile: 0.26 }, all: true }); b.at(0, y0, z0 + 2.02).block(1.5, 0.3, 0.26, 0, 1.62, 0, { r: { l: C.petals }, all: true });
  b.at(0, 0, z0); eave(b, sq(2.9, 3.9, 0.12), y0 + h, { deep: 0.6, h: 0.5 }); b.loft(sq(2.7, 3.7, 0.1), [{ y: y0 + h + 0.48, o: 0.1, r: { l: C.petals } }, { y: y0 + h + 0.72, o: 0.14 }, { y: y0 + h + 0.74, o: -0.1 }, { y: y0 + h + 0.95, o: -0.16 }]);
  // A ladder of stone up to the door, between the elephants.
  for (let k = 0; k < 6; k++) b.at(0, 0, z0 + 3.2 + k * 0.17).block(0.72, 0.72 + (5 - k) * 0.34 + 0.2, 0.18);
  // Axles, and the wedges that hold the wheels.
  for (const s of [-1, 1]) for (const z of [-1.75, 1.75]) { b.at(s * 2.0, 1.56, z0 + z, Math.PI / 2).block(0.2, 0.2, 0.8, 0, 0, 0); for (const q of [-1, 1]) b.at(s * 2.25, 0.72, z0 + z + q * 0.95).block(0.36, 0.26, 0.3, 0, 0, 0, { taper: 0.05 }); }
  g.add(b.mesh(G)); const dk = new Masonry(0).at(0, y0 + 0.02, z0 + 1.98).block(0.86, 1.6, 0.06), dm = new THREE.MeshStandardMaterial({ color: '#0c0a08', roughness: 1 }); dm.userData.surface = 'real'; g.add(dk.mesh(dm));
  const wl = []; for (const s of [-1, 1]) for (const z of [-1.75, 1.75]) wl.push([s * 2.13, 1.66, z0 + z, 0.95, s * Math.PI / 2]); const wo = many(flowerWheel(low), G, wl); g.add(tag(wo, 'wheel', { keep: true }));
  g.add(many(B[low ? 4 : 3], G, [[-1.05, 0.72, z0 + 5.0, 0.42, 0], [1.05, 0.72, z0 + 5.0, 0.42, 0]])); return g;
}

const NAMES = [
  { key: 'hara', kind: 'hara', name: 'Parapet shrines', count: 1, note: 'Miniature shrines of brick and plaster along the roofs, some of them fallen.' },
  { key: 'ratha', kind: 'ratha', name: 'Stone chariot', count: 1, at: [[0, 3.6, CH, 9]], note: 'A shrine to Garuda, the mount of Vishnu, built of granite blocks in the likeness of a temple car. It is drawn on the fifty-rupee note. A brick tower that once stood on it is gone.' },
  { key: 'wheel', kind: 'wheel', name: 'Chariot wheels', count: 4, at: [[2.2, 1.7, CH + 1.75, 3.4], [-2.2, 1.7, CH + 1.75, 3.4]], note: 'Rings of petals and scrolls round a hub. They stand on the platform with stone wedges beside them; the chariot does not rest on them.' },
  { key: 'mandapa', kind: 'mandapa', name: 'Great open hall', count: 1, at: [[0, 4.5, -4, 32]], note: 'The maha-mandapa: a carved plinth, open on three sides, under granite eaves that curve like cloth.' },
  { key: 'pillar', kind: 'column', name: 'Musical pillars', count: 56, at: [[8.7, 3.8, 8.2, 7], [-8.7, 3.8, 8.2, 7]], note: 'Slender colonnettes are cut free round a shaft from one block. Some ring when tapped, which is now forbidden, to save them.' },
  { key: 'yali', kind: 'column', name: 'Yali pillars', count: 1, at: [[12.2, 3.6, 8.4, 6], [-12.2, 3.6, 8.4, 6]], note: 'Rearing beasts, part lion and part elephant, with riders on their backs, spring from the outer pillars.' },
  { key: 'kalyana', kind: 'mandapa', name: 'Side halls', count: 3, at: [[-28, 4, 27, 21], [29, 4, 24, 18], [-29, 3.4, -26, 26]], note: 'The kalyana mandapa, for the yearly marriage of the gods, stands in the south-east of the court, with a dais at its middle. The hundred-pillared hall is in the south-west.' },
  { key: 'gopuram', kind: 'gopuram', name: 'Gateways', count: 3, at: [[0, 9, 82, 20], [47, 8, 10, 17], [-47, 8, 10, 17]], note: 'On the east, north and south. Their granite bases are whole; the brick and plaster above is broken.' },
  { key: 'garbhagriha', kind: 'garbhagriha', name: 'Sanctum', count: 1, at: [[0, 9, -4 - 13.35 - 26.6, 16]], note: 'The innermost shrine, behind the closed halls, under a small brick tower.' },
  { key: 'prakara', kind: 'prakara', name: 'Enclosure', count: 1, at: [[46, 3.5, 50, 22], [-46, 3.5, -40, 22]], note: 'The wall round the court, about 164 by 94.5 m, with a pillared walk along its inner side.' },
];
const VIEWS = [
  { id: 'chariot', name: 'Stone chariot', pos: [-9.5, 2.6, 44], target: [0, 3.1, 34], fov: 42 },
  { id: 'wheel', name: 'Chariot wheel', pos: [-6.4, 2.0, 36.4], target: [-1.5, 1.8, 33.4], fov: 40 },
  { id: 'hall', name: 'Great open hall', pos: [-13.6, 3.0, 24.5], target: [-1.5, 4.0, 4], fov: 54 },
  { id: 'pillars', name: 'Yali and musical pillars', pos: [-7.4, 3.5, 16.2], target: [-10.6, 3.9, 8.4], fov: 46 },
  { id: 'inside', name: 'Inside the hall', pos: [0, 3.2, 9.4], target: [0, 3.6, -16], fov: 62 },
  { id: 'gopuram', name: 'East gateway', pos: [-15, 3.2, 107], target: [0, 8.2, 84], fov: 52 },
  { id: 'court', name: 'The whole court', pos: [-72, 46, 96], target: [2, 0, 6], fov: 48 },
];
