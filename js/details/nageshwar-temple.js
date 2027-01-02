import { rng } from '../helpers.js';
import { plantKit, plant, farWoods } from '../real/plants.js';
import { siteGround, grass } from '../real/ground.js';

// Nageshwar's setting, kept plain: a paved court between the temple and the statue, a lawn, and the dry open
// country of the Okha coast with a few trees and palms.
export const SITE = { land: '#8a7f5a' };
const C0 = [0, 0];
export async function addDetails(g, { low, ST, TX, TZ }) {
  const r = (x, c, a, b, w, d) => { x.fillStyle = c; x.fillRect(a - C0[0], b - C0[1], w, d); };
  const plan = (x) => { r(x, '#0000ff', TX - 18, TZ - 18, 36, 48); r(x, '#0000ff', TX - 17, 8, 75, 14); x.fillStyle = '#0000ff'; x.beginPath(); x.arc(ST[0], ST[2], 17, 0, 7); x.fill(); r(x, '#0000ff', ST[0] - 4, 20, 8, 30); r(x, '#ff0000', -100, 50, 200, 9); r(x, '#00ff00', -100, -100, 200, 58); r(x, '#00ff00', -100, 62, 200, 40); };
  const Rn = rng(14), [kit, gr] = await Promise.all([plantKit({ low, lift: 1.45 }), siteGround({ half: 95, centre: C0, plan, res: 1024, lush: 0.6, stone: '#a9b4b8', soilTint: '#e6d3b4' })]); g.add(gr.mesh); if (!low) g.add(grass(gr, { h: 0.07 }));
  const T = [[], []], L = []; let n = 0; for (let i = 0; i < 900 && n < (low ? 9 : 24); i++) { const x = (Rn() - 0.5) * 184, z = (Rn() - 0.5) * 184; if (Math.abs(x) < 44 && z > -42 || Math.abs(x) < 26 && z > 20 || x > 0 && z > 20 && x < 74 || Math.abs(z - 54) < 9 || L.some(([a, b]) => Math.hypot(a - x, b - z) < 13)) continue; L.push([x, z]); T[n++ % 2].push([x, z, 7 + Rn() * 4]); }
  T.forEach((l, i) => l.length && g.add(plant(kit, ['neem', 'neem2'][i], l, { seed: 3 + i }))); g.add(plant(kit, 'palm', Array.from({ length: low ? 5 : 12 }, (_, i) => [-62 + i * 11 + Rn() * 5, -46 - Rn() * 8, 9 + Rn() * 5]), { seed: 5 }));
  g.userData.late = (renderer) => { const far = []; for (let i = 0; i < (low ? 300 : 800); i++) { const a = Rn() * 6.28, d = 105 + 800 * Math.pow(Rn(), 1.3); far.push([Math.sin(a) * d, Math.cos(a) * d, 5 + Rn() * 6, Rn() < 0.3 ? 'palm' : 'neem']); } g.add(farWoods(renderer, kit, far)); };
}
