import * as THREE from 'three';
import { M, mat, mesh, box, cyl, at, hemi, finial, inst, unitBox } from '../helpers.js';
import { mergeByMaterial } from './components.js';
import { horse } from './animals.js';
import { shivajiBody, netajiBody, netajiSpectacles } from './figures.js';

// What stands beside a famous arch: Netaji under the canopy behind India Gate, Shivaji on horseback and
// the Taj Mahal Palace hotel by the Gateway of India.
const DARK_BRONZE = mat('#5c564c', 0.46, 0.6);

// Netaji Subhas Chandra Bose (2022): carved from one block of black granite, 8.5 m tall, saluting
// (js/parts/figures.js), with his spectacles, on a low pedestal of the same polished stone.
const BLACK_GRANITE = mat('#26262a', 0.3);
export function netaji() {
  const g = new THREE.Group(), fig = new THREE.Group();
  g.add(box(3.8, 0.3, 3.4, BLACK_GRANITE), box(3.3, 0.55, 2.9, BLACK_GRANITE, 0, 0.3), box(3.5, 0.15, 3.1, BLACK_GRANITE, 0, 0.85));
  fig.add(netajiBody(BLACK_GRANITE), netajiSpectacles(BLACK_GRANITE));
  fig.scale.setScalar(8.5 / 1.84);
  fig.position.y = 1.0;
  g.add(fig);
  return g;
}

// The Taj Mahal Palace hotel (1903) beside the Gateway, facing the harbour: a long range of grey
// basalt and cream stone, six storeys of arched windows banded in white, wings ending in turrets,
// and at its middle the great red-tiled dome on its drum, with smaller domes at the corners.
export function tajHotel() {
  const g = new THREE.Group(), STONE = mat('#9a948a', 0.85), TRIM = mat('#ece6d8', 0.8), RED = mat('#b4452f', 0.6), L = 120, D = 26, H = 30;
  g.add(box(L, H, D, STONE));
  const win = [], bands = [];
  for (let fl = 0; fl < 6; fl++) {
    bands.push([0, fl * 5 + 0.2, D / 2 + 0.15, L + 0.4, 0.5, 0.3]);
    for (let x = -L / 2 + 2.5; x < L / 2 - 2; x += 3.6) win.push([x, fl * 5 + 1.4, D / 2 + 0.05, 1.6, 2.8, 0.15]);
  }
  g.add(inst(unitBox(), win, M.recess), inst(unitBox(), bands, TRIM), box(L + 1, 1, D + 1, TRIM, 0, H));
  for (const sx of [-1, 1]) {
    g.add(box(16, H + 6, D + 4, STONE, sx * (L / 2 - 6), 0, 0), box(17, 1, D + 5, TRIM, sx * (L / 2 - 6), H + 6));
    for (const sz of [-1, 1]) g.add(cyl(2.4, 2.4, 6, TRIM, sx * (L / 2 - 6) + sz * 6, H + 7, D / 2, 12), at(hemi(2.6, RED, 14), sx * (L / 2 - 6) + sz * 6, H + 13, D / 2));
  }
  g.add(box(26, 8, 26, STONE, 0, H, -2), cyl(9, 9, 6, TRIM, 0, H + 8, -2, 24));
  g.add(at(mesh(new THREE.LatheGeometry([[9.2, 0], [9.6, 3], [8.6, 7], [6, 10.6], [2.6, 12.6], [0, 13.2]].map(([r, y]) => new THREE.Vector2(r, y)), 24), RED), 0, H + 14, -2), at(finial(3), 0, H + 27, -2));
  return mergeByMaterial(g);
}

// The equestrian statue of Chhatrapati Shivaji (unveiled 1961) in its railed garden, facing the
// Gateway, after photographs. The bronze horse prances, its left foreleg raised high (animals.js);
// the rider (js/parts/figures.js) sits upright, the reins in his left hand and the curved sword
// held low in his right, its blade pointing forward along the horse's flank; a tasselled cord
// hangs at the horse's throat. The pedestal is of yellow stone: a shaft tapering a little on a
// broad plinth, capped in dark stone, with the bronze round shield and crossed swords on each long
// side and a plaque on the front of the plinth.
function taperBox(wb, db, wt, dt, h, m) {
  const geo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const top = p.getY(i) > 0.5; p.setX(i, p.getX(i) * (top ? wt : wb)); p.setZ(i, p.getZ(i) * (top ? dt : db)); p.setY(i, p.getY(i) * h); }
  geo.computeVertexNormals();
  return mesh(geo, m);
}
// A curved sword (talwar) lying along +z from its hilt at the origin: grip, guard, pommel and a
// blade curving up a little to its point, flat across x.
function talwar(L, m) {
  const g = new THREE.Group(), sh = new THREE.Shape();
  sh.moveTo(0, -0.035); sh.quadraticCurveTo(L * 0.6, -0.03, L, 0.09); sh.quadraticCurveTo(L * 0.6, 0.02, 0, 0.035); sh.closePath();
  const blade = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }).translate(0, 0, -0.01).rotateY(-Math.PI / 2);
  g.add(mesh(blade, m).translateZ(0.12), box(0.05, 0.03, 0.16, m, 0, -0.015, 0.06), cyl(0.025, 0.025, 0.2, m, 0, 0, -0.08, 8).rotateX(Math.PI / 2));
  g.add(mesh(new THREE.SphereGeometry(0.045, 10, 8), m, 0, 0, -0.2));
  return g;
}
export function shivajiStatue() {
  const g = new THREE.Group(), STONE = mat('#b39a74', 0.85), CAP = mat('#4c4844', 0.55), B = DARK_BRONZE, Hp = 5.8;
  g.add(box(5.4, 0.3, 7.8, STONE), box(4.8, 1.4, 7.2, STONE, 0, 0.3), taperBox(3.4, 5.8, 3.0, 5.4, 3.8, STONE).translateY(1.7), box(3.4, 0.3, 5.8, CAP, 0, 5.5));
  g.add(box(1.6, 0.8, 0.06, mat('#1d1d1f', 0.4), 0, 0.6, 3.61));
  // The emblem on each long side of the shaft: a round shield with its bosses, two curved swords
  // crossed behind it with their blades rising like horns.
  for (const sx of [-1, 1]) {
    const e = at(new THREE.Group(), sx * 1.66, 3.6, 0);
    e.rotation.y = sx * Math.PI / 2;
    const shield = mesh(new THREE.SphereGeometry(0.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), B);
    shield.rotation.x = Math.PI / 2;
    shield.scale.set(1, 0.35, 1);
    e.add(shield);
    for (const [x, y] of [[0.16, 0.16], [-0.16, 0.16], [0.16, -0.16], [-0.16, -0.16]]) e.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), B, x, y, 0.17));
    for (const s of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([[s * 0.75, -0.75, 0.05], [s * 0.2, -0.15, 0.08], [-s * 0.45, 0.45, 0.08], [-s * 0.55, 0.95, 0.05]].map((q) => new THREE.Vector3(...q)));
      e.add(mesh(new THREE.TubeGeometry(curve, 16, 0.045, 5, false), B));
    }
    g.add(e);
  }
  // The horse and its rider, at 0.85 of the horse's own units (js/parts/animals.js), so the horse
  // stands about 2.4 m at the withers.
  const eq = new THREE.Group();
  eq.add(horse(B, { prance: true }));
  const rider = shivajiBody(B);
  rider.position.set(0, 2.84, -0.15);
  rider.scale.setScalar(2.1);
  eq.add(rider);
  const sword = talwar(1.3, B);
  sword.position.set(-0.72, 3.21, -0.43);
  sword.rotation.y = -0.06;
  eq.add(sword);
  // The reins from each side of the bit to his left hand; the cord and tassel at the horse's
  // throat; the stirrups and their straps.
  for (const sx of [-1, 1]) {
    const reins = new THREE.CatmullRomCurve3([[sx * 0.16, 3.25, 2.45], [sx * 0.24, 3.1, 1.9], [sx * 0.2, 3.25, 1.2], [0.19, 3.72, 0.62]].map((q) => new THREE.Vector3(...q)));
    eq.add(mesh(new THREE.TubeGeometry(reins, 24, 0.025, 5, false), B));
    const strap = new THREE.CatmullRomCurve3([[sx * 0.5, 2.72, -0.1], [sx * 0.68, 2.05, 0.18], [sx * 0.72, 1.42, 0.38]].map((q) => new THREE.Vector3(...q)));
    eq.add(mesh(new THREE.TubeGeometry(strap, 10, 0.022, 4, false), B));
    const stirrup = mesh(new THREE.TorusGeometry(0.1, 0.02, 5, 12), B, sx * 0.72, 1.32, 0.38);
    stirrup.rotation.y = Math.PI / 2;
    eq.add(stirrup);
  }
  eq.add(cyl(0.025, 0.025, 0.5, B, 0, 2.6, 2.02, 5), mesh(new THREE.ConeGeometry(0.12, 0.5, 10).translate(0, -0.25, 0), B, 0, 2.62, 2.02));
  eq.scale.setScalar(0.85);
  eq.position.y = Hp;
  g.add(eq);
  // The garden: a lawn behind railings with spear-headed bars, open on the side towards the Gateway.
  const lawn = box(18, 0.12, 22, M.grass, 0, 0, 0), bars = [], tips = [];
  for (const [x0, z0, x1, z1] of [[-9, -11, 9, -11], [-9, -11, -9, 11], [9, -11, 9, 11], [-9, 11, -2.5, 11], [2.5, 11, 9, 11]]) {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.3);
    for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n; bars.push([x, 0, z, 0.035, 1.6, 0.035]); tips.push([x, 1.6, z, 0.09, 0.22, 0.09]); }
  }
  const rails = [[0, 0.3, -11, 18, 0.05, 0.05], [0, 1.4, -11, 18, 0.05, 0.05], [-9, 0.3, 0, 0.05, 0.05, 22], [-9, 1.4, 0, 0.05, 0.05, 22], [9, 0.3, 0, 0.05, 0.05, 22], [9, 1.4, 0, 0.05, 0.05, 22], [-5.75, 0.3, 11, 6.5, 0.05, 0.05], [-5.75, 1.4, 11, 6.5, 0.05, 0.05], [5.75, 0.3, 11, 6.5, 0.05, 0.05], [5.75, 1.4, 11, 6.5, 0.05, 0.05]];
  const IRON = mat('#2a2826', 0.6, 0.4);
  g.add(lawn, inst(unitBox(), [...bars, ...rails], IRON), inst(new THREE.ConeGeometry(0.5, 1, 4), tips.map(([x, y, z, sx, sy, sz]) => [x, y + sy / 2, z, sx, sy, sz]), IRON));
  return g;
}
