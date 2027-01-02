import { rng } from '../helpers.js';
import { plantKit, plant, farWoods } from './plants.js';
import { siteGround, grass } from './ground.js';

// A plain setting: ground painted by `paint(rect, ctx)` ('p' paving, 'e' bare earth, 'g' turf), a few trees where
// `clear(x, z)` allows, and distant woods. Everything else round the monument is left out.
export async function plainSetting(g, { low, half = 100, centre = [0, 0], paint, lush = 0.7, stone = '#d3dde2', soilTint = '#dcc7a4', clear, n = 26, kinds = ['neem', 'neem2'], size = [7, 5], far = 105, farOk = () => true, seed = 4, blades = 0.08, gap = 12 }) {
  const C = { p: '#0000ff', e: '#ff0000', g: '#000000' }, plan = (x) => paint((k, a, b, w, d) => { x.fillStyle = C[k]; x.fillRect(a - centre[0], b - centre[1], w, d); }, (k, a, b, r) => { x.fillStyle = C[k]; x.beginPath(); x.arc(a - centre[0], b - centre[1], r, 0, 7); x.fill(); });
  const Rn = rng(seed), [kit, gr] = await Promise.all([plantKit({ low, lift: 1.45 }), siteGround({ half, centre, plan, res: 1024, lush, stone, soilTint })]); g.add(gr.mesh); if (!low) g.add(grass(gr, { h: blades }));
  const T = kinds.map(() => []), L = []; let m = 0; for (let i = 0; i < 1400 && m < (low ? Math.ceil(n * 0.35) : n); i++) { const x = centre[0] + (Rn() - 0.5) * half * 1.94, z = centre[1] + (Rn() - 0.5) * half * 1.94; if (!clear(x, z) || L.some(([a, b]) => Math.hypot(a - x, b - z) < gap)) continue; L.push([x, z]); T[m++ % T.length].push([x, z, size[0] + Rn() * size[1]]); }
  T.forEach((l, i) => l.length && g.add(plant(kit, kinds[i], l, { seed: 3 + i })));
  g.userData.late = (renderer) => { const F = []; for (let i = 0; i < (low ? 320 : 900); i++) { const a = Rn() * 6.28, d = far + 800 * Math.pow(Rn(), 1.3), x = centre[0] + Math.sin(a) * d, z = centre[1] + Math.cos(a) * d; if (farOk(x, z)) F.push([x, z, 6 + Rn() * 7, Rn() < 0.15 ? 'palm' : 'neem']); } g.add(farWoods(renderer, kit, F)); };
  return gr;
}
