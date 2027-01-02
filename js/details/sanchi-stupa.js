import { plainSetting } from '../real/setting.js';

// Sanchi's setting, kept plain: the lawns and paths of the hilltop, with its trees. The other stupas and monasteries are
// left out.
export const SITE = { land: '#7c7650' };
export async function addDetails(g, { low }) {
  await plainSetting(g, { low, half: 95, lush: 0.75, stone: '#e2dcd0', soilTint: '#d3bb98', paint: (r, c) => { r('g', -95, -95, 190, 190); c('e', 0, 0, 31); c('p', 0, 0, 23); for (const q of [0, 1]) { r('p', q ? -95 : -3, q ? -3 : -95, q ? 190 : 6, q ? 6 : 190); } }, clear: (x, z) => Math.hypot(x, z) > 44 && Math.abs(x) > 8 && Math.abs(z) > 8, n: 30, size: [7, 5], far: 105, seed: 17 });
}
