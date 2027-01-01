import * as THREE from 'three';
import { part } from '../anatomy.js';
import { mat, mesh, box, at, lathe } from '../helpers.js';
import { dravidaVimana, dravidaDress, gopuram, wallWithGaps, trabeateGate } from '../parts/temples.js';
import { templeDoorway, steps } from '../parts/doorways.js';
import { mergeByMaterial } from '../parts/components.js';
import { clusterPillar } from '../parts/sculpture.js';
import { nandi } from '../parts/animals.js';
import { detail } from '../detail.js';
import { loadBaked, bakedNow } from '../baked.js';
import { statueMaterial } from '../sdf.js';
import { addDetails, GRANITE as S, SHADE as Sd, STUCCO, DIMS } from '../details/lepakshi-temple.js';

// A pillared hall w × d on a plinth P high, its pillars h tall and about `step` apart, under a flat
// roof with a deep eave. roof: false leaves the beams bare, as in the unfinished Kalyana Mandapa.
function hall(w, d, P, h, step, { roof = true, figures = false } = {}) {
  const g = new THREE.Group(), cols = new THREE.Group();
  g.add(box(w + 0.8, P, d + 0.8, Sd), box(w + 1, 0.25, d + 1, S, 0, P - 0.25, 0));
  const nx = Math.round((w - 1.6) / step), nz = Math.round((d - 1.6) / step);
  const pil = clusterPillar(h, S, { figures: figures && !detail.low, low: detail.low });
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
    const o = pil.clone();
    o.position.set(-w / 2 + 0.8 + (i / nx) * (w - 1.6), P, -d / 2 + 0.8 + (j / nz) * (d - 1.6));
    cols.add(o);
  }
  g.add(cols);
  // Beams over every row of pillars.
  for (let i = 0; i <= nx; i++) g.add(box(0.7, 0.6, d - 1, Sd, -w / 2 + 0.8 + (i / nx) * (w - 1.6), P + h, 0));
  for (let j = 0; j <= nz; j++) g.add(box(w - 1, 0.6, 0.7, Sd, 0, P + h, -d / 2 + 0.8 + (j / nz) * (d - 1.6)));
  if (roof) g.add(box(w + 0.6, 0.5, d + 0.6, S, 0, P + h + 0.6), box(w + 0.2, 0.5, d + 0.2, Sd, 0, P + h + 1.1));
  return g;
}

// The Nagalinga: a linga sheltered by a great serpent, its body coiled three times under the linga
// and its seven hoods spread over it, carved from one granite boulder (about 6 m high). The serpent
// is baked (tools/bake/hampi.js), fetched before the builder runs; the linga, of black stone, is set
// in the top coil.
const naga = () => (detail.low ? 'naga-low' : 'naga');
export const preload = () => loadBaked(naga());
const LINGA = mat('#26231f', 0.4);
function nagalinga(m) {
  const g = new THREE.Group(), k = 1.3, s = mesh(bakedNow(naga()).naga, statueMaterial(m), 0, 0.6, 0);
  s.scale.setScalar(k);
  g.add(box(5.0, 0.6, 5.0, Sd), s);
  g.add(at(lathe([[0.62, 1.8], [0.66, 2.05], [0.6, 2.2], [0.4, 2.22], [0.4, 2.75], [0.36, 2.92], [0.24, 3.05], [0, 3.1]].map(([r, y]) => [r * k, y * k]), LINGA, 28), 0, 0.6, 0));
  return mergeByMaterial(g);
}

// The Veerabhadra temple at Lepakshi, built in the 1530s by the brothers Virupanna and Viranna on a
// low granite hill shaped like a tortoise (Kurmasaila). It faces north, here +z. Two walled courts:
// in the inner, the dance hall (natya mandapa), open on pillars carved with dancers and musicians
// (one of them the "hanging pillar"), then the closed hall and the sanctum of Veerabhadra under a
// modest stucco tower. To the east (+x) of the shrine, the Nagalinga; to the south-west, the
// unfinished wedding hall (Kalyana Mandapa), its pillars and beams never roofed. A gopuram leads
// into the outer court, and on the road some 200 m before it lies the great monolithic Nandi.
export function buildLepakshi() {
  const g = new THREE.Group(), f = new THREE.Group();
  g.add(f);
  const { R, nz, sz, kx, kz, lx, lz } = DIMS;
  // The rock the temple stands on: its top levelled into the courts.
  f.add(part('jagati', box(74, R, 86, Sd, 0, 0, 4)));
  // The dance hall: 20 m square, its pillars 4.6 m high, with a raised middle bay.
  f.add(at(hall(20, 18, 1.2, 4.6, 2.6, { figures: true }), 0, R, nz));
  f.add(at(steps(4, 1.2, 5, Sd), 0, R, nz + 9.4));
  // The closed hall and the sanctum, with its stucco tower.
  f.add(part('mandapa', box(12, 6.4, 10, S, 0, R, sz + 8.5), at(dravidaDress(12, 10, 6.4, S, { eaveM: Sd }), 0, R, sz + 8.5)));
  f.add(at(templeDoorway(1.6, 3, { m: S, guardianH: 1.5 }), 0, R + 1.2, sz + 13.5));
  f.add(part('garbhagriha', box(9, 7, 9, S, 0, R, sz), at(dravidaDress(9, 9, 7, S, { eaveM: Sd }), 0, R, sz)));
  const tower = dravidaVimana(7.6, 3, 1.9, STUCCO, STUCCO, { taper: 0.45, capScale: 0.3, kalashScale: 0.5, kalashM: S });
  f.add(at(tower, 0, R + 7.3, sz));
  // The Nagalinga beside the shrine, and the unfinished wedding hall behind it.
  f.add(at(nagalinga(S), lx, R, lz));
  f.add(at(hall(15, 15, 1.4, 4.2, 2.4, { roof: false }), kx, R, kz));
  // The inner court's wall and its gate on the axis.
  const W = 56, D = 64, wz = 6;
  f.add(part('prakara', at(wallWithGaps('x', W, 4.2, 1.4, Sd, [[0, 6]]), 0, R, wz + D / 2), at(box(W, 4.2, 1.4, Sd), 0, R, wz - D / 2)));
  for (const s of [-1, 1]) f.add(part('prakara', at(box(1.4, 4.2, D, Sd), s * W / 2, R, wz)));
  f.add(at(trabeateGate(9, 6.5, 4, 2.6, 4.2, { m: S, trim: Sd, guardians: true }), 0, R, wz + D / 2));
  // The outer gopuram and the flight up the rock to it.
  const gz = 47;
  f.add(at(gopuram(13, 8, 16, 3, 17, ['#9d9483', '#8e8574', '#aba291', '#958c7b']), 0, R, gz));
  f.add(at(steps(5, R, 7, Sd), 0, 0, gz + 4.5));
  // The monolithic Nandi on the road, facing the temple, on its plinth.
  g.add(box(10, 0.8, 12, Sd, 0, 0, 120), at(nandi(S, 1.4), 0, 0.8, 120).rotateY(Math.PI));
  addDetails(f, g);
  // From the north-east, over the gopuram into the courts, the Nagalinga beside the shrine.
  return { views: VIEWS, group: g, focus: f, view: [0.8, 0.42, 1], zoom: 0.7 };
}

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'gate', name: 'Entrance gopuram', box: [-8, 2, 40, 8, 22, 54], az: -25, el: 12 },
  { id: 'shrine', name: 'Shrine', box: [-8, 2, -13, 8, 21, 10], az: 40, el: 12 },
  { id: 'court', name: 'Walled court', box: [-29, 0, -27, 29, 19, 52], az: -35, el: 36 },
  { id: 'frieze', name: 'Kalyana mandapa', pos: [26, 5, 34], target: [10, 3, 16], fov: 46 },
];
