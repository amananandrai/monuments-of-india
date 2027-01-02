import { rng } from '../helpers.js';
import { heightField, rough, smooth } from '../parts/terrain.js';
import { plantKit, plant, farWoods } from '../real/plants.js';
import { siteGround, grass } from '../real/ground.js';

// Bhimashankar's setting, kept plain: the paved court in a clearing, forest close round it, and the green
// ridges of the Sahyadri beyond. The bazaar along the steps is left out.
export const SITE = { land: '#5f6b41' };
const C0 = [0, 8];
export async function addDetails(g, { low, X, Z0, Z1 }) {
  const r = (x, c, a, b, w, d) => { x.fillStyle = c; x.fillRect(a - C0[0], b - C0[1], w, d); };
  const plan = (x) => { r(x, '#0000ff', -X, Z0, X * 2, Z1 - Z0); r(x, '#0000ff', -3, Z1, 6, 5); r(x, '#00ff00', -X - 6, Z0 - 6, X * 2 + 12, 6); r(x, '#ff0000', -4, Z1 + 17, 8, 40); };
  const Rn = rng(21), [kit, gr] = await Promise.all([plantKit({ low, lift: 1.35 }), siteGround({ half: 85, centre: C0, plan, res: 1024, lush: 1, stone: '#869499', soilTint: '#c4a98c' })]); g.add(gr.mesh); if (!low) g.add(grass(gr, { h: 0.12 }));
  g.add(heightField(3000, 3000, low ? 90 : 200, (x, z) => { const d = Math.hypot(x, z), a = Math.atan2(x, z), k = smooth(250, 760, d); return k * (120 + 75 * Math.sin(a * 3 + 1) + 40 * Math.sin(a * 7)) * (0.75 + 0.25 * smooth(1500, 800, d)) + k * rough(x * 0.4, z * 0.4, 22, 0.5) - 5; }, { cx: 0, cz: 0, rock: ['#4f4b41', '#5b5649'], cover: '#4c6136', steep: 1.0, band: 30 }));
  const T = [[], [], []], L = []; let n = 0; for (let i = 0; i < 1600 && n < (low ? 14 : 70); i++) { const x = C0[0] + (Rn() - 0.5) * 164, z = C0[1] + (Rn() - 0.5) * 164; if (Math.abs(x) < X + 5 && z > Z0 - 6 && z < Z1 + 6 || Math.abs(x) < 8 && z > 0 || x > 6 && z > 6 && x < 62 && Math.abs(x - z) < 26 && low === false && Rn() < 0.93 || L.some(([a, b]) => Math.hypot(a - x, b - z) < 8.5)) continue; L.push([x, z]); T[n++ % 3].push([x, z, 9 + Rn() * 6]); }
  T.forEach((l, i) => l.length && g.add(plant(kit, ['neem', 'cashew', 'neem2'][i], l, { seed: 3 + i })));
  g.userData.late = (renderer) => { const far = []; for (let i = 0; i < (low ? 700 : 2600); i++) { const a = Rn() * 6.28, d = 66 + 232 * Math.pow(Rn(), 0.8); far.push([C0[0] + Math.sin(a) * d, C0[1] + Math.cos(a) * d, 10 + Rn() * 8, Rn() < 0.5 ? 'neem' : 'cashew']); } g.add(farWoods(renderer, kit, far)); };
}
