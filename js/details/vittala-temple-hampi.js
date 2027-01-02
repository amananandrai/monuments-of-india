import { rng } from '../helpers.js';
import { plantKit, plant, farWoods } from '../real/plants.js';
import { siteGround } from '../real/ground.js';
import { boulderCountry } from '../real/southern.js';

// The Vittala temple's setting, kept plain: a paved court, dry ground, a few trees, and the boulder hills
// that stand round Hampi on every side.
export const SITE = { land: '#837458' };
function plan(x) { const r = (c, a, b, w, d) => { x.fillStyle = c; x.fillRect(a, b, w, d); }; r('#00b000', -150, -150, 300, 300); r('#0000ff', -46, -81, 92, 162); r('#ff0000', -7, 88, 14, 62); }

export async function addDetails(g, { S, low }) {
  const Rn = rng(31), [kit, gr] = await Promise.all([plantKit({ low, lift: 1.5 }), siteGround({ half: 150, plan, res: 1024, stone: '#d8d3c8', soilTint: '#ece4d6' })]); g.add(gr.mesh);
  const heaps = [], loose = []; for (let i = 0; i < (low ? 14 : 30); i++) { const a = i * 2.39996 + 0.4, d = 165 + 250 * Math.sqrt(i / 30) + Rn() * 40, r = 20 + Rn() * 26 + d * 0.03; if (Math.cos(a) > 0.93) continue; heaps.push([Math.sin(a) * d, Math.cos(a) * d * 1.05, r, r * (0.5 + Rn() * 0.45)]); }
  for (let i = 0; i < (low ? 40 : 150); i++) { const a = Rn() * 6.28, d = 105 + Rn() * 190, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x) < 56 && Math.abs(z) < 95 || Math.abs(x) < 14 && z > 0) continue; loose.push([x, z, 1 + Math.pow(Rn(), 3) * 7]); }
  g.add(boulderCountry(S.hampi, heaps, loose, { low, seed: 4 }));
  const T = []; for (const [x, z] of [[24, 56], [38, 62], [62, 40], [-66, 52], [70, -36], [-64, -60], [34, 104], [-30, 108]].slice(0, low ? 4 : 8)) T.push([x, z, 7 + Rn() * 3]); g.add(plant(kit, 'neem', T, { seed: 3 }));
  g.userData.late = (renderer) => { const far = []; for (let i = 0; i < (low ? 350 : 900); i++) { const a = Rn() * 6.28, d = 130 + 700 * Math.pow(Rn(), 1.3); far.push([Math.sin(a) * d, Math.cos(a) * d, 5 + Rn() * 6, Rn() < 0.12 ? 'palm' : 'neem']); } g.add(farWoods(renderer, kit, far)); };
}
