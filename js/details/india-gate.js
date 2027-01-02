import { plainSetting } from '../real/setting.js';
import { at } from '../helpers.js';
import { tag } from '../anatomy.js';
import { netaji } from '../parts/memorials.js';

// India Gate's setting, kept plain: lawns, the paved round, and the trees that line Kartavya Path.
export const SITE = { land: '#6f7547' };
export async function addDetails(g, { low, CZ }) {
  // Netaji Subhas Chandra Bose in black granite, saluting under the canopy, facing the arch.
  g.add(tag(at(netaji(), 0, 3.1, CZ), 'netaji', { keep: true }));
  await plainSetting(g, { low, half: 125, centre: [0, -20], lush: 1, stone: '#dcd2c8', soilTint: '#cdb497', paint: (r, c) => { r('g', -125, -145, 250, 250); c('e', 0, 0, 40); c('p', 0, 0, 30); r('p', -12, 28, 24, 80); r('p', -7, CZ - 14, 14, -CZ); c('p', 0, CZ, 16); r('e', -20, 38, 7, 80); r('e', 13, 38, 7, 80); }, clear: (x, z) => Math.abs(x) > 34 && Math.hypot(x, z) > 48, n: 34, kinds: ['neem', 'neem2'], size: [9, 5], far: 135, farOk: (x, z) => Math.abs(x) > 60 || z < -120, seed: 12 });
}
