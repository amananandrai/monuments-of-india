import * as THREE from 'three';
import { detail } from '../detail.js';
import { trees, shrubs } from '../parts/realism.js';

// The rebuilt monuments (js/real) ask for trees by these names; this site plants its own in their
// place (js/parts/realism.js, then js/parts/foliage.js), and its own woods or city out to the
// horizon, so the far woods they draw are left out.
const KIND = { neem: 'neem', neem2: 'neem', cashew: 'mango', casuarina: 'casuarina', cypress: 'cypress', palm: 'palm' };
export const plantKit = async () => null;
// Plant a kind at [x, z, height, ground] places: at most sixty at a time (sixteen on phones), evenly thinned.
const thin = (places) => { const most = detail.low ? 16 : 60, n = places.length; return n <= most ? places : Array.from({ length: most }, (_, i) => places[Math.floor(i * n / most)]); };
export const plant = (kit, kind, all, { seed = 1 } = {}, places = thin(all)) => (kind === 'shrub' ? shrubs(places.map(([x, z, h]) => [x, z, h]), { seed }) : trees(places, { kind: KIND[kind] || 'neem', seed }));
export const farWoods = () => new THREE.Group();
