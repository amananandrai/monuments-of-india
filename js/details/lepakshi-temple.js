import { rng } from '../helpers.js';
import { plantKit, plant, farWoods } from '../real/plants.js';
import { siteGround } from '../real/ground.js';
import { boulderCountry } from '../real/southern.js';

// Lepakshi's setting, kept plain: the bare granite of the low hill the temple stands on, dry ground, a few trees.
export const SITE = { land: '#7f7359' };
const CZ = 40;
function plan(x) { const r = (c, a, b, w, d) => { x.fillStyle = c; x.fillRect(a, b - CZ, w, d); }; r('#00a000', -170, -130, 340, 340); r('#0000ff', -49, -51, 98, 98); r('#ff0000', -4, 49, 8, 74); r('#ff0000', -4, 116, 26, 22); }

export async function addDetails(g, { S, low }) {
  const Rn = rng(23), [kit, gr] = await Promise.all([plantKit({ low, lift: 1.5 }), siteGround({ half: 170, centre: [0, CZ], plan, res: 1024, stone: '#cfccc6', soilTint: '#e6dccb' })]); g.add(gr.mesh);
  // Broad backs of rock round the walls, one behind the serpent, and low hills beyond.
  const heaps = [[-78, 0, 24, 3.4], [80, -20, 26, 4], [10, -82, 34, 4.4], [-64, -64, 22, 4], [70, 50, 20, 2.6], [-62, 66, 18, 2.4]], loose = [];
  for (let i = 0; i < (low ? 7 : 15); i++) { const a = i * 2.39996 + 2, d = 330 + 260 * Math.sqrt(i / 15), r = 34 + Rn() * 40; heaps.push([Math.sin(a) * d, CZ + Math.cos(a) * d, r, r * (0.3 + Rn() * 0.35)]); }
  for (let i = 0; i < (low ? 30 : 100); i++) { const a = Rn() * 6.28, d = 72 + Rn() * 120, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x) < 26 && z > 40) continue; loose.push([x, z, 0.8 + Math.pow(Rn(), 3) * 5]); }
  g.add(boulderCountry(S.brown, heaps, loose, { low, seed: 12, each: 0.8 }));
  const T = [], Q = []; for (const [x, z] of [[-30, 30], [30, 26], [33, 4], [-12, 96], [34, 112], [-22, 140], [32, 146]].slice(0, low ? 4 : 7)) T.push([x, z, 7 + Rn() * 4]); for (let i = 0; i < (low ? 4 : 12); i++) { const a = Rn() * 6.28; Q.push([Math.sin(a) * 130, CZ + Math.cos(a) * 130, 10 + Rn() * 6]); }
  g.add(plant(kit, 'neem', T, { seed: 3 }), plant(kit, 'palm', Q, { seed: 5 }));
  g.userData.late = (renderer) => { const far = []; for (let i = 0; i < (low ? 350 : 900); i++) { const a = Rn() * 6.28, d = 150 + 800 * Math.pow(Rn(), 1.3); far.push([Math.sin(a) * d, CZ + Math.cos(a) * d, 6 + Rn() * 7, Rn() < 0.25 ? 'palm' : 'neem']); } g.add(farWoods(renderer, kit, far)); };
}
