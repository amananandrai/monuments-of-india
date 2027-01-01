import * as THREE from 'three';
import { mesh } from '../helpers.js';
import { attachSurface } from '../surface.js';
import { loadBaked, bakedNow } from '../baked.js';
import { tag } from '../anatomy.js';
import { detail } from '../detail.js';

// The great seated Shiva in the Nageshwar temple garden, about 25 m from the ground to his topknot,
// after photographs of the statue: concrete painted ivory, cross-legged on a mound hung with a
// tiger's skin, another over his left shoulder. His right hands bless and hold the gilded trident;
// his left hands rest on the knee with a rosary and raise the drum. Cobras lie round his neck and
// arms, rudraksha malas hang to his lap, and his hair is bound in a tall knot with the crescent
// before it. He is sculpted as a distance field and baked with his paint at every vertex
// (tools/bake/shiva.js), head, body and seat apart; js/paint.js weathers the concrete.
const file = () => (detail.low ? 'shiva-low' : 'shiva');
// The sculpture is fetched before the builder runs (js/main.js awaits this).
export const preload = () => loadBaked(file());

let painted = null;
export function mahayogiShiva() {
  const g = new THREE.Group(), baked = bakedNow(file());
  if (!painted) { painted = attachSurface(new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: 1.0, shadowSide: THREE.DoubleSide })); painted.userData = { surface: 'none', paint: 'concrete' }; }
  for (const part of ['head', 'shiva', 'seat']) g.add(mesh(baked[part], painted));
  return tag(g, 'statue', { keep: true });
}
