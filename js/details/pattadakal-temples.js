import { mat, rng, sheet, surface } from '../helpers.js';
import { plantKit, plant, farWoods } from '../real/plants.js';
import { siteGround, grass } from '../real/ground.js';

// Pattadakal's setting, kept plain: the lawns and paths between the temples, the Malaprabha to the east, trees.
export const SITE = { land: '#7a7152' };
const C0 = [28, 10];
function plan(x) { const r = (c, a, b, w, d) => { x.fillStyle = c; x.fillRect(a - C0[0], b - C0[1], w, d); }; r('#0000ff', -16, -12, 32, 62); r('#ff0000', -70, 56, 200, 5); r('#ff0000', -2.5, 52, 5, 8); for (const [a, z0] of [[31, 32], [51, 6], [74, 10], [72, 30], [92, 18], [104, 34], [-46, 24]]) r('#ff0000', a - 1.6, z0, 3.2, 58 - z0); r('#00b000', -120, 74, 300, 60); }

export async function addDetails(g, { low }) {
  const Rn = rng(14), [kit, gr] = await Promise.all([plantKit({ low, lift: 1.6 }), siteGround({ half: 130, centre: C0, plan, res: 1024, lush: 0.85, stone: '#e2cdb4', soilTint: '#f0ddc4' })]); g.add(gr.mesh); if (!low) g.add(grass(gr, { h: 0.06 }));
  const river = surface(mat('#5d6a58', 0.1, 0, { envMapIntensity: 0.9 }), 'water'); river.userData.wave = [4, 0.5, 0.025]; g.add(sheet(2400, 120, river, 28, 0.1, 205));
  const T = [[], [], []]; let n = 0; for (let i = 0; i < 700 && n < (low ? 10 : 26); i++) { const x = C0[0] + (Rn() - 0.5) * 250, z = -118 + Rn() * 190; if (z > -34 && x > -66 && x < 122) continue; if (T.flat().some(([a, b]) => Math.hypot(a - x, b - z) < 14)) continue; T[n++ % 3].push([x, z, 8 + Rn() * 5]); }
  T.forEach((l, i) => l.length && g.add(plant(kit, ['neem', 'cashew', 'neem2'][i], l, { seed: 3 + i }))); g.add(plant(kit, 'palm', Array.from({ length: low ? 4 : 11 }, (_, i) => [-90 + i * 23 + Rn() * 8, 112 + Rn() * 16, 11 + Rn() * 5]), { seed: 5 }));
  g.userData.late = (renderer) => { const far = []; for (let i = 0; i < (low ? 450 : 1200); i++) { const a = Rn() * 6.28, d = 150 + 900 * Math.pow(Rn(), 1.4), x = C0[0] + Math.sin(a) * d, z = C0[1] + Math.cos(a) * d; if (z > 138 && z < 272) continue; far.push([x, z, 7 + Rn() * 7, Rn() < 0.15 ? 'palm' : Rn() < 0.6 ? 'neem' : 'cashew']); } g.add(farWoods(renderer, kit, far)); };
}
