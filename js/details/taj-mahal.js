import * as THREE from 'three';
import { M, box, cyl, at, onFace, onionDome, finial, inst, unitCyl, unitHemi, sheet, rng, surface, mat } from '../helpers.js';
import { iwan, arcadeSkin, cellRow } from '../parts/mughal.js';
import { niche, merlons, mughalChhatri, mergeByMaterial } from '../parts/components.js';
import { asiBoard } from '../parts/realism.js';
import { detail } from '../detail.js';
import { tag } from '../anatomy.js';
import { reskin, I, R as Rel } from '../real/dressed.js';
import { Mughal } from '../real/mughal.js';
import { plantKit, plant, farWoods } from '../real/plants.js';
import { siteGround, grass } from '../real/ground.js';

// The Taj Mahal's surroundings: the red terrace with the mosque and its twin, the garden of four
// quarters with its marble channels and pool, the great gate, and the river behind.
export const SITE = { land: '#77705a' };
const G0 = 62, GL = 300, GW = 300, G1 = G0 + GL, GC = G0 + GL / 2, TW = 150;

// The mosque (west) and its twin the jawab (east), which face the tomb across the terrace: a red
// sandstone hall 56 × 20 with a great iwan between two arched bays on each side, outlined in white
// marble, octagonal towers at its corners under kiosks, and three white marble domes, the middle
// one largest. Its front faces +z.
function mosque() {
  const g = new THREE.Group(), R = M.red, W = M.marble, L = 56, D = 20, H = 15, dp = 1.4;
  g.add(box(L, H, D - dp, R, 0, 0, -dp / 2), box(L + 0.6, 0.6, D + 0.6, W, 0, H));
  g.add(onFace(arcadeSkin(L - 16, H, cellRow(4, 9, 0, 5, 9.5, [[-6, 6]]).flatMap(([x, s0, w, h]) => [[x, s0, w, h], [x, 10.3, w * 0.6, 3.6, 'jali']]), dp, R, { trim: W, fill: 'room' }), 0, D / 2 - dp, 0));
  g.add(onFace(at(iwan(9, 13, { m: R, trim: W, shade: M.redLight, depth: 2.4, frame: 1.4, top: 1.6, fill: 'room' }), 0, 0, 0), 0, D / 2));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(cyl(2.2, 2.4, H + 3, R, sx * (L / 2 - 1.5), 0, sz * (D / 2 - 1.5), 8), at(mughalChhatri(2, 6, R, { domeM: W, arches: !detail.low, crescent: !detail.low }), sx * (L / 2 - 1.5), H + 3, sz * (D / 2 - 1.5)));
  g.add(onFace(at(merlons(L - 8, 0.8, 1, 0.3, R, 0.35), 0, H + 0.6, 0), 0, D / 2 - 0.3));
  for (const [x, r] of [[-16, 4.6], [0, 6.4], [16, 4.6]]) {
    g.add(cyl(r * 0.92, r * 0.92, r * 0.5, W, x, H + 0.6, -1, 32), at(onionDome(r, W), x, H + 0.6 + r * 0.5, -1), at(finial(r * 0.75), x, H + 0.6 + r * 0.5 + r * 1.8, -1));
  }
  return mergeByMaterial(g);
}

// The great gate (Darwaza-i-Rauza) at the south end of the garden, facing the tomb across it: red
// sandstone outlined in white marble, a deep iwan through its middle, smaller iwans either side on
// two storeys, octagonal towers at its corners under kiosks, and a row of eleven small domed kiosks
// along the top of each front. Its north face (+z towards the tomb is -z here) looks up the garden.
function greatGate() {
  const g = new THREE.Group(), R = M.red, W = M.marble, w = 41, h = 23, d = 30, kp = [], kd = [];
  g.add(box(w, h, d - 2.4, R, 0, 0, 0));
  for (const a of [0, Math.PI]) {
    g.add(onFace(iwan(10, 17, { m: R, trim: W, shade: M.redLight, depth: 2.4, frame: 1.6, top: 2.2, fill: 'room' }), a, (d - 2.4) / 2));
    for (const lat of [-12.5, 12.5]) for (const y of [0.8, 10.2]) g.add(onFace(at(niche(4.4, 7.2, true, 0.9, R, { frame: 0.6, top: 0.6, back: M.redLight }), 0, y, 0), a, (d - 2.4) / 2, lat));
    for (let k = 0; k < 11; k++) { const z = Math.cos(a) * ((d - 2.4) / 2 - 1), x = -15 + k * 3; kp.push([x, h + 0.8, z, 1.6, 1.6, 1.6]); kd.push([x, h + 2.4, z, 1.9, 1.5, 1.9]); }
  }
  g.add(inst(unitCyl(8), kp, W), inst(unitHemi(10), kd, W));
  g.add(box(w + 0.6, 0.8, d - 1.8, W, 0, h));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(cyl(2.4, 2.6, h + 3, R, sx * (w / 2), 0, sz * (d / 2 - 2.4), 8), at(mughalChhatri(2.4, 6.5, R, { domeM: W, arches: !detail.low, crescent: !detail.low }), sx * (w / 2), h + 3, sz * (d / 2 - 2.4)));
  return mergeByMaterial(g);
}

function plan(x) { // about the middle of the garden
  const r = (c, a, b, w, d) => { x.fillStyle = c; x.fillRect(a, b, w, d); };
  // The river's bank, bare, and the court of the great gate.
  r('#00ff00', -300, -300, 600, 90); r('#0000ff', -75, GL / 2 + 1, 150, 60);
  // The walks: flags beside the channels, along the walls and between the beds.
  for (const s of [-1, 1]) { r('#0000ff', s * 8.6 - 3.4, -GL / 2, 6.8, GL); r('#0000ff', -GW / 2, s * 8.6 - 3.4, GW, 6.8); r('#0000ff', -GW / 2, s * (GL / 2 - 4) - 4, GW, 8); r('#0000ff', s * (GW / 2 - 4) - 4, -GL / 2, 8, GL); r('#ff0000', s * GW / 4 - 2.4, -GL / 2, 4.8, GL); r('#ff0000', -GW / 2, s * GL / 4 - 2.4, GW, 4.8); }
}

export async function addDetails(g, { D, low }) {
  const skin = [[M.marble, D.marble], [M.marbleShade, D.marble], [M.red, D.red], [M.redLight, D.redPale]], Rn = rng(17);
  const [kit, gr] = await Promise.all([plantKit({ low, lift: 1.75 }), siteGround({ half: 230, centre: [0, GC], plan, res: 2048, lush: 1, stone: '#ffd9c4', soilTint: '#fff2dc' })]);
  g.add(gr.mesh); if (!low) g.add(grass(gr, { h: 0.06 }));
  const add = (o, key) => { if (key) tag(o, key, { keep: true }); g.add(o); return o; };
  // The terrace, its pavement a field of white stars in red.
  const t = new Mughal(), TY = 1.2, tile = 6;
  const pave = (x0, x1, z0, z1) => { const rl = { l: I.stars, h: tile / 2, d: 0 }, V = (x, z) => t.vert(new THREE.Vector3(x, TY, z), new THREE.Vector3(0, 1, 0), [x / tile, z / (tile / 2)], rl); for (let x = x0; x < x1 - 0.1; x += 30) for (let z = z0; z < z1 - 0.1; z += 30) { const a = V(x, z), b = V(Math.min(x1, x + 30), z), c = V(Math.min(x1, x + 30), Math.min(z1, z + 30)), d = V(x, Math.min(z1, z + 30)); t.i.push(a, d, c, a, c, b); } };
  pave(-TW, TW, -58, 58);
  t.loft([[-TW, 58], [TW, 58], [TW, -58], [-TW, -58]], [{ y: -0.2, o: 0.02 }, { y: TY, o: 0.02 }], { cap: false });
  add(t.mesh(D.red));
  // The river front: the terrace's wall falls to the bank, carved with arches.
  const rv = new Mughal().at(0, 0, -58.05, Math.PI); rv.slab(-TW, TW, 0, 1.2, 0, 0.1, Rel.arcade); add(rv.mesh(D.red));
  for (const s of [-1, 1]) { const o = reskin(mosque(), skin); o.position.set(s * 128, TY, 0); o.rotation.y = -s * Math.PI / 2; add(o, s < 0 ? 'mosque' : 'jawab'); }
  { const o = reskin(greatGate(), skin); o.position.set(0, 0, G1 + 15); add(o, 'gate'); }
  // The garden's walls, and the pavilions in the middle of its sides.
  const w = new Mughal(), wall = (x, z, len, ry) => { w.at(x, 0, z, ry); w.block(len, 5.6, 1.4); w.at(x, 0, z, ry); for (const f of [0, Math.PI]) { w.at(x + Math.sin(ry + f) * 0.7, 0, z + Math.cos(ry + f) * 0.7, ry + f); w.slab(-len / 2, len / 2, 0.4, 5.0, 0, 0.12, Rel.panels, { d: 0.18 }); w.slab(-len / 2, len / 2, 5.0, 5.6, 0, 0.2, I.cartouche); } w.at(x, 5.6, z, ry).kanguras(-len / 2, len / 2, 0, 1.0, 1.2, 0.35); };
  for (const s of [-1, 1]) { wall(s * (GW / 2 + 1), GC - GL / 4 - 6, GL / 2 - 12, Math.PI / 2); wall(s * (GW / 2 + 1), GC + GL / 4 + 6, GL / 2 - 12, Math.PI / 2); wall(s * (GW / 4 + 10.5), G1 + 1, GW / 2 - 21, 0);
    const pv = new THREE.Group(); pv.add(box(24, 10, 14, M.red), box(24.6, 0.6, 14.6, M.marble, 0, 10, 0), at(iwan(7, 8, { m: M.red, trim: M.marble, shade: M.redLight, depth: 1.4, frame: 1, top: 1 }), 0, 0, 5.6)); for (const x of [-9, 9]) pv.add(at(mughalChhatri(1.8, 5, M.red, { domeM: M.marble }), x, 10.6, 0));
    reskin(pv, skin); pv.position.set(s * (GW / 2 + 7), 0, GC); pv.rotation.y = -s * Math.PI / 2; g.add(pv); }
  add(w.mesh(D.red));
  // The channels, edged in marble, still enough to hold the tomb upside down; and the raised pool.
  const ch = new Mughal(), kerb = (x, z, len, ry) => { ch.at(x, 0, z, ry).block(len, 0.42, 0.7); }, CW = 4.2, water = surface(mat('#1f3230', 0.05, 0, { envMapIntensity: 0.12 }), 'water'); water.userData.wave = [0.9, 0.12, 0.004]; water.userData.reflect = true;
  for (const [a, b] of [[G0 + 2, GC - 13], [GC + 13, G1 - 3]]) for (const s of [-1, 1]) kerb(s * (CW + 0.35), (a + b) / 2, b - a, Math.PI / 2);
  for (const q of [-1, 1]) for (const s of [-1, 1]) kerb(q * (GW / 4 + 4), GC + s * (CW + 0.35), GW / 2 - 18, 0);
  const pool = (a, b, z0, z1) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(b - a, z1 - z0, 1, 1).rotateX(-Math.PI / 2), water); o.position.set((a + b) / 2, 0.24, (z0 + z1) / 2); o.receiveShadow = true; g.add(o); };
  pool(-CW, CW, G0 + 2, GC - 13); pool(-CW, CW, GC + 13, G1 - 3); pool(-GW / 2 + 9, -13, GC - CW, GC + CW); pool(13, GW / 2 - 9, GC - CW, GC + CW);
  const river = surface(mat('#5c6455', 0.12, 0, { envMapIntensity: 0.9 }), 'water'); river.userData.wave = [5, 0.5, 0.03];
  const pd = new Mughal().at(0, 0, GC); pd.loft([[-13, 13], [13, 13], [13, -13], [-13, -13]], [{ y: 0, o: 0.3 }, { y: 0.3, o: 0.3 }, { y: 0.35, o: 0, r: { l: Rel.petals } }, { y: 1.1, o: 0 }, { y: 1.15, o: 0.15 }, { y: 1.35, o: 0.15 }], { cap: true, holes: [[[-10, 10], [10, 10], [10, -10], [-10, -10]].map(([x, z]) => new THREE.Vector3(x, 1.35, z))] }); add(pd.mesh(D.marble), 'pool');
  { const o = new THREE.Mesh(new THREE.PlaneGeometry(20, 20).rotateX(-Math.PI / 2), river); o.position.set(0, 1.2, GC); g.add(o); }
  add(ch.mesh(D.marble));
  // The Yamuna, low between its banks.
  g.add(sheet(3000, 210, river, 0, 0.12, -205));
  // Cypresses in line along the channel; shade trees in the quarters.
  const cy = []; for (const s of [-1, 1]) for (let k = 0; k < (low ? 20 : 40); k++) { const z = G0 + 8 + k * (low ? 14.4 : 7.2); if (Math.abs(z - GC) > 18 && z < G1 - 8) cy.push([s * 14.2, z, 3.6 + Rn() * 0.9]); } g.add(plant(kit, 'cypress', cy, { seed: 3 }));
  const beds = [[], [], []], n = low ? 22 : 130; let k = 0;
  for (let i = 0; i < 900 && k < n; i++) { const x = (Rn() - 0.5) * (GW - 22), z = G0 + 12 + Rn() * (GL - 24); if (Math.abs(x) < 27 || Math.abs(z - GC) < 20 || Math.abs(Math.abs(x) - GW / 4) < 6 || Math.abs(Math.abs(z - GC) - GL / 4) < 6) continue; if (beds.flat().some(([a, b]) => Math.hypot(a - x, b - z) < 11)) continue; beds[k++ % 3].push([x, z, (Math.abs(x) < 60 ? 6 : 8.5) + Rn() * 4]); }
  beds.forEach((l, i) => l.length && g.add(plant(kit, ['neem', 'cashew', 'neem2'][i], l, { seed: 5 + i })));
  g.add(asiBoard('Taj Mahal', 14, G1 - 8, 0, { line2: 'WORLD HERITAGE SITE' }));
  g.userData.late = (renderer) => { const far = []; for (let i = 0; i < (low ? 1100 : 3600); i++) { const a = Rn() * 6.28, d = 210 + 1100 * Math.pow(Rn(), 1.5), x = Math.sin(a) * d, z = GC + Math.cos(a) * d; if (z < -90 && z > -325) continue; if (Math.abs(x) < 190 && z > -95 && z < G1 + 70) continue; far.push([x, z, 8 + Rn() * 7, Rn() < 0.6 ? 'neem' : 'cashew']); } g.add(farWoods(renderer, kit, far)); };
}
