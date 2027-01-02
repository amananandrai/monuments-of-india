import * as THREE from 'three';
import { tag } from '../anatomy.js';
import { rng } from '../helpers.js';
import { detail } from '../detail.js';
import { loadBin } from '../real/load.js';
import { stoneMaterials, RELIEF as C } from '../real/stone.js';
import { Masonry } from '../real/masonry.js';
import { paintedMaterials, Towers, loadDeities, BRICK } from '../real/stucco.js';
import { box4, many, wall, plinth, eave, gateBase } from '../real/southern.js';
import { Chalukya } from '../real/chalukya.js';
import { addDetails, SITE } from '../details/pattadakal-temples.js';

// Pattadakal, on the Malaprabha, where the Chalukyas of Badami were crowned; its temples are of the 7th and
// 8th centuries. They face east, here +z, so north is +x. The Virupaksha stands at the middle with its
// near twin, the Mallikarjuna, on its north; beyond are the Kashi Vishwanatha, the Sangameshwara and the
// northern-style shrines. The Papanatha, really some way to the south, is drawn nearer. Sizes and
// distances are estimates from photographs and maps, not a survey. Metres.
const AT = { virupaksha: [0, 0], mallikarjuna: [31, -4], kashi: [51, -10], sangameshwara: [74, -16], galaganatha: [72, 16], jambulinga: [92, 8], kadasiddheshwara: [104, 24], papanatha: [-46, -4] };

export async function buildPattadakal() {
  const low = detail.low, [S, P, geos, B] = await Promise.all([stoneMaterials({ parallax: !low }), paintedMaterials(), loadDeities(), loadBin('hampi')]);
  const G = S.sandstone, g = new THREE.Group(), f = new THREE.Group(), PI = Math.PI, E = PI / 2; g.add(f);
  // The towers and all their pieces are of the same sandstone as the walls.
  const T = new Towers({ ...P, plain: G, plainPiece: G }, geos), K = new Chalukya({ T, low, G, rnd: rng(4) }), tones = BRICK;
  const part = (o, key, to = f) => { if (key) tag(o, key, { keep: true }); to.add(o); return o; };

  // A temple of the southern kind: sanctum s square under a tower of storeys, vestibule, hall W × D, porches.
  const south = (key, s, h, tiers, th, W, D, { side = true, front = true, open = false } = {}) => {
    const [x, z] = AT[key], b = new Masonry(0.025), vz = s / 2 + 1.7, hz = s / 2 + 3.2 + D / 2;
    const top = K.hall(b, key, x, z, s, s, h, { shut: { 0: s * 0.4 }, fine: key === 'virupaksha' });
    b.at(x, 0, z + vz).block(s * 0.56, h + 0.55, 4.2, 0, 0, 0);
    T.tower({ x, y: top, z, w: s - 1.7, d: s - 1.7, h: th, tiers, seed: 3 + tiers, square: true, taper: 0.4, fine: false, pitch: 1.5, crowd: 0.45, key, tones });
    K.gable(b, key, x, top, z + s / 2 - 0.2, s * 0.46, th * 0.5, 2.6);
    if (W) { const hh = h - 0.5; K.hall(b, key, x, z + hz, W, D, hh, { shut: { [PI]: s * 0.45, 0: front ? 2.9 : 0, [E]: side ? 2.6 : 0, [-E]: side ? 2.6 : 0 }, fine: key === 'virupaksha' });
      if (front) K.porch(b, key, x, z + hz + D / 2 - 0.1, 0, 5.6, 4.6, hh - 0.35); if (side) for (const q of [-1, 1]) K.porch(b, key, x + q * (W / 2 - 0.1), z + hz, q * E, 5.0, 3.6, hh - 0.35); }
    else K.porch(b, key, x, z + vz + 2.0, 0, s * 0.56, 2.6, h - 0.5, { steps: true });
    part(b.mesh(G), key); void open; return hz + D / 2;
  };
  // A shrine of the northern kind: a square cell under a curved tower, a hall in front.
  const north = (key, s, h, th, W, D) => {
    const [x, z] = AT[key], b = new Masonry(0.025), ph = 1.1; const top = K.hall(b, key, x, z, s, s, h, { ph, shut: { 0: s * 0.4 }, hara: false }); K.rekha(b, key, x, top - 0.05, z, s * 0.86, th);
    if (W) { const hz = s / 2 + D / 2 - 0.2; K.hall(b, key, x, z + hz, W, D, h - 0.4, { ph, shut: { 0: 2.0, [PI]: s * 0.5 }, hara: false }); K.porch(b, key, x, z + hz + D / 2 - 0.1, 0, Math.min(4.2, W * 0.6), 2.6, h - 0.7, { ph }); } else K.porch(b, key, x, z + s / 2 - 0.1, 0, s * 0.62, 2.0, h - 0.5, { ph });
    part(b.mesh(G), key);
  };
  const vf = south('virupaksha', 11.6, 7.0, 3, 10.6, 18.5, 17), mf = south('mallikarjuna', 10.2, 6.4, 3, 9.6, 16, 14.5);
  south('sangameshwara', 9.6, 6.6, 2, 8.4, 14.5, 10, { side: false, front: true });
  north('kashi', 6.2, 4.6, 7.0, 6.8, 6.4); north('galaganatha', 7.2, 4.8, 8.0, 7.6, 5.6); north('jambulinga', 5.0, 4.0, 5.4, 5.2, 4.4); north('kadasiddheshwara', 4.8, 3.9, 5.2, 4.8, 3.8); north('papanatha', 7.0, 5.0, 6.6, 9.0, 15);

  /* ---------- before the Virupaksha: the Nandi, the walls and the gates ---------- */
  const nandi = (x, z, w, h, key) => { const b = new Masonry(0.02), pl = box4(w, w); b.at(x, 0, z); plinth(b, pl, 1.3); b.at(x, 0, z); eave(b, box4(w - 0.3, w - 0.3), h, { deep: 1.0, h: 0.62, w: w - 1.1, d: w - 1.1 }); b.loft(box4(w - 1.6, w - 1.6), [{ y: h + 0.6, o: 0 }, { y: h + 0.95, o: 0 }, { y: h + 1.0, o: 0.15, r: { l: C.petals } }, { y: h + 1.25, o: 0.15 }]);
    // Four stout pillars and lengths of wall with couples on them.
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { b.at(x + sx * (w / 2 - 0.75), 1.3, z + sz * (w / 2 - 0.75)).block(1.1, h - 1.35, 1.1, 0, 0, 0, { r: { l: C.shrines, d: 0.1 }, all: true }); K.image(key, (sx + sz + 2) / 2 % 2 ? 1 : 0, x + sx * (w / 2 - 0.75), 1.75, z + sz * (w / 2 - 0.12), sz > 0 ? 0 : PI, 0.78, true); }
    part(b.mesh(G), key); part(many(B[low ? 6 : 5], S.chlorite, [[x, 1.3, z, w * 0.092, PI]]), key); };
  nandi(0, vf + 14, 7.2, 5.4, 'nandi'); nandi(31, -4 + mf + 11, 5.6, 4.6, 'nandi');
  const w = new Masonry(0.03), X = 16.5, z0 = -13, z1 = vf + 24; for (const s of [-1, 1]) { wall(w, s * X, (z0 + z1) / 2, E, z1 - z0, 3.0, 1.1); wall(w, s * (X + 4.4) / 2, z1, 0, X - 4.4, 3.0, 1.1); wall(w, s * (X + 3) / 2, z0, 0, X - 3, 3.0, 1.1); } part(w.mesh(G), 'prakara');
  const gb = new Masonry(0.03); gateBase(gb, 0, z1, 0, 9.4, 5.4, 4.8, { pw: 2.6, ph: 3.7 }); part(gb.mesh(G), 'gateway'); for (const l of [-3.2, 0, 3.2]) for (const s of [-1, 1]) K.piece('gateway', l ? 'kuta' : 'shala', l, 4.78, z1 + s * 1.5, s > 0 ? 0 : PI, l ? 1.3 : [1.5, 1.3, 1.2]);
  // The pillar of victory, between the Mallikarjuna and the Sangameshwara.
  { const b = new Masonry(0.02).at(51, 0, 14); b.loft(box4(1.5, 1.5), [{ y: 0, o: 0.3 }, { y: 0.4, o: 0.3 }, { y: 0.45, o: 0, r: { l: C.petals } }, { y: 0.8, o: 0 }]); b.turned([[0.34, 0.8], [0.3, 1.0], [0.28, 4.4], [0.42, 4.55], [0.42, 4.75], [0.2, 4.85], [0, 5.0]], { seg: 24, ribs: 8, amp: 0.06 }); part(b.mesh(G), null); }

  const dark = new THREE.MeshStandardMaterial({ color: '#0c0908', roughness: 1 }); dark.userData.surface = 'real';
  T.flush((o, key) => part(o, key)); K.flush(part, dark);
  await addDetails(g, { S, low });
  return { lifelike: true, site: SITE, north: [1, 0], hour: 8.6, views: VIEWS, parts: NAMES, group: g, focus: f, frame: [-14, 0, -8, 34, 19, 34], view: [0.85, 0.06, 1], zoom: 0.62, target: [12, 7, 10], fog: 6, minElevation: 0.01 };
}

const NAMES = [
  { key: 'virupaksha', kind: 'vimana', name: 'Virupaksha temple', count: 1, at: [[0, 10, 0, 21]], note: 'The largest, built between 740 and 745 for Queen Lokamahadevi. A southern temple: its tower climbs in storeys to a cap.' },
  { key: 'nandi', kind: 'nandi', name: 'Nandi pavilions', count: 2, at: [[0, 4, 40, 11], [31, 3.4, 27, 9]], note: 'Shiva’s bull, in dark stone, looks into each of the twin temples from a pavilion of its own.' },
  { key: 'mallikarjuna', kind: 'vimana', name: 'Mallikarjuna temple', count: 1, at: [[31, 9, -4, 18]], note: 'The Virupaksha’s near twin, a little smaller, built at the same time for Queen Trailokyamahadevi.' },
  { key: 'sangameshwara', kind: 'vimana', name: 'Sangameshwara temple', count: 1, at: [[74, 9, -16, 17]], note: 'The oldest here, of the reign of Vijayaditya (697 to 733), in the southern manner.' },
  { key: 'galaganatha', kind: 'shikhara', name: 'Galaganatha temple', count: 1, at: [[72, 8, 16, 15]], note: 'A northern tower, curving in to a ribbed cushion (amalaka) and a pot; one of the best kept of the group.' },
  { key: 'kashi', kind: 'shikhara', name: 'Kashi Vishwanatha temple', count: 1, at: [[51, 7, -10, 13]], note: 'A northern tower covered with a net of horseshoe arches.' },
  { key: 'jambulinga', kind: 'shikhara', name: 'Jambulinga temple', count: 1, at: [[92, 6, 8, 11]], note: 'A small early shrine in the northern manner.' },
  { key: 'kadasiddheshwara', kind: 'shikhara', name: 'Kadasiddheshwara temple', count: 1, at: [[104, 5.6, 24, 11]], note: 'Another small northern shrine, much like the Jambulinga.' },
  { key: 'papanatha', kind: 'shikhara', name: 'Papanatha temple', count: 1, at: [[-46, 6, 2, 22]], note: 'A long hall with a short northern tower: the two styles mixed. It really stands some way south of the others.' },
  { key: 'gateway', kind: 'gateway', name: 'East gateway', count: 1, at: [[0, 4, 50, 11]], note: 'The pratoli, on the river side of the Virupaksha’s walled court.' },
  { key: 'prakara', kind: 'prakara', name: 'Enclosure', count: 1, at: [[-16.5, 2, 22, 18]], note: 'The wall round the Virupaksha’s court.' },
];
const VIEWS = [
  { id: 'virupaksha', name: 'Virupaksha temple', pos: [-13.5, 5, 32], target: [0, 7.4, 6], fov: 56 },
  { id: 'wall', name: 'Gods in their niches', pos: [10.6, 3.2, 34], target: [6.0, 3.6, 26], fov: 48 },
  { id: 'tower', name: 'Storeyed tower', pos: [-14, 17, 17], target: [0, 13.4, 1], fov: 46 },
  { id: 'nandi', name: 'Nandi pavilion', pos: [-9.5, 3.4, 49], target: [0, 3.2, 40], fov: 46 },
  { id: 'north', name: 'Curved northern tower', pos: [60, 4.6, 36], target: [72, 6.6, 16], fov: 46 },
  { id: 'styles', name: 'Two styles side by side', pos: [47, 6, 42], target: [68, 6.5, -6], fov: 50 },
  { id: 'papanatha', name: 'Papanatha temple', pos: [-64, 6.5, 32], target: [-46, 4.6, 4], fov: 48 },
  { id: 'group', name: 'The whole group', pos: [92, 46, 100], target: [26, 0, 0], fov: 46 },
];
