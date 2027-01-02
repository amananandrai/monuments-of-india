import * as THREE from 'three';
import { trees, shrubs } from '../parts/realism.js';

// The rebuilt monuments (js/real) ask for trees by these names; this site plants its own in their
// place (js/parts/realism.js, then js/parts/foliage.js), and its own woods or city out to the
// horizon, so the far woods they draw are left out.
const KIND = { neem: 'neem', neem2: 'neem', cashew: 'mango', casuarina: 'casuarina', cypress: 'cypress', palm: 'palm' };
export const plantKit = async () => null;
// Plant a kind at [x, z, height, ground] places.
export const plant = (kit, kind, places, { seed = 1 } = {}) => (kind === 'shrub' ? shrubs(places.map(([x, z, h]) => [x, z, h]), { seed }) : trees(places, { kind: KIND[kind] || 'neem', seed }));
export const farWoods = () => new THREE.Group();
