import * as THREE from 'three';
import { M, box, at, mat, surface, rng } from '../helpers.js';
import { figure } from '../parts/sculpture.js';
import { allegory, hold } from '../parts/figures.js';
import { detail } from '../detail.js';
import { dress } from '../monuments/victoria-memorial.js';
import { tag } from '../anatomy.js';
import { R } from '../real/dressed.js';
import { Classical } from '../real/classical.js';
import { plantKit, plant, farWoods } from '../real/plants.js';
import { siteGround, grass } from '../real/ground.js';

// The Victoria Memorial's statues, and a plain setting: lawn, two sheets of water and a few trees.
export const SITE = { land: '#78715f' };
const QZ = 84;
// An allegorical statue in marble on its pedestal, h tall overall, facing +z: a woman in classical
// drapery (js/parts/figures.js), standing or seated, holding her attributes ([side, kind, opts]
// for hold()). On phones, a robed figure from the light kit.
export function allegoryStatue(h, key, opts, held = [], { seat = false } = {}) {
  const g = new THREE.Group(), Mb = M.marble, Sh = M.marbleShade, ph = h * 0.16;
  g.add(box(h * 0.36, ph * 0.18, h * 0.36, Mb), box(h * 0.3, ph * 0.66, h * 0.3, Mb, 0, ph * 0.18), box(h * 0.36, ph * 0.16, h * 0.36, Mb, 0, ph * 0.84));
  const fh = h - ph;
  if (detail.low) return g.add(at(figure(fh, Sh, 'robed'), 0, ph, 0));
  const fig = allegory(key, opts, Sh, opts.seated ? 0.022 : 0.026), s = new THREE.Group();
  s.add(fig.mesh);
  for (const [side, kind, o] of held) hold(s, fig, side, kind, Sh, o);
  s.scale.setScalar(fh / (opts.seated ? 1.62 : 1.76));
  s.position.y = ph;
  return g.add(s);
}


function plan(x) { const r = (c, a, b, w, d) => { x.fillStyle = c; x.fillRect(a, b, w, d); }; r('#ff0000', -7, 47, 14, 153); r('#ff0000', -62, 47, 124, 8); for (const s of [-1, 1]) r('#ff0000', s * 66 - 4, -60, 8, 115); r('#ff0000', -70, -60, 140, 8); }

export async function addDetails(f, g, { D, low, queen, B, PZ, EY, EH }) {
  const Rn = rng(5), [kit, gr] = await Promise.all([plantKit({ low, lift: 1.6 }), siteGround({ half: 200, plan, res: 1024, lush: 0.9 })]);
  g.add(gr.mesh); if (!low) g.add(grass(gr, { h: 0.05 }));
  // Round the dome, on its diagonals, each facing out: Art with palette and brush, Architecture with a column and
  // a square, Justice with sword and scales, Charity with a child at her knee. Over the north porch, Motherhood
  // between Prudence (her mirror) and Learning (an open book).
  const st = new THREE.Group(), put = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; st.add(o); };
  put(allegoryStatue(4.2, 'art', { right: 'forward', left: 'chest', hand: { l: 'grip' } }, [['r', 'brush', { axis: 'arm' }], ['l', 'palette', { axis: [0, 0, 1] }]]), -12.4, B, 20.4, -0.4);
  put(allegoryStatue(4.2, 'architecture', { right: 'down', left: 'chest', hand: { r: 'grip', l: 'rest' } }, [['r', 'square', { axis: [0, -1, 0.3] }], ['l', 'column', { offset: [0, 0.02, 0.02] }]]), 12.4, B, 20.4, 0.4);
  put(allegoryStatue(4.2, 'justice', { right: 'down', left: 'raised', hand: { r: 'grip' } }, [['r', 'sword', { axis: [0, 1, 0.15] }], ['l', 'scales', {}]]), -12.4, B, -20.4, Math.PI + 0.4);
  put(allegoryStatue(4.0, 'charity', { seated: true, child: true, right: 'out', left: 'lap' }), 12.4, B, -20.4, Math.PI - 0.4);
  const ay = EY + EH + 4.45, az = PZ - 1.6;
  put(allegoryStatue(4.6, 'motherhood', { seated: true, child: true, baby: true, right: 'lap', left: 'cradle' }), 0, ay, az); put(allegoryStatue(3.8, 'prudence', { right: 'forward', left: 'down' }, [['r', 'mirror', { axis: [0, 0.6, 1] }]]), -5.2, ay, az); put(allegoryStatue(3.8, 'learning', { right: 'chest', left: 'chest', free: -1, hand: { r: 'cup' } }, [['r', 'book', { axis: [0, 1, 0.5], offset: [0.08, 0.02, 0.03] }]]), 5.2, ay, az);
  dress(st, '#ded6c8', true); f.add(tag(st, 'statues', { keep: true }));
  // The queen, on a stepped marble pedestal.
  const p = new Classical().at(0, 0, QZ), sq = (h) => [[-h, h], [h, h], [h, -h], [-h, -h]]; p.loft(sq(4.2), [{ y: 0 }, { y: 0.4 }, { y: 0.4, o: -0.5 }, { y: 0.8, o: -0.5 }, { y: 0.8, o: -1.0 }, { y: 1.2, o: -1.0 }]); p.loft(sq(2.5), [{ y: 1.2, o: 0.3 }, { y: 1.7, o: 0.3 }, { y: 1.85, o: 0 }, { y: 2.0, o: 0, r: { l: R.panels, d: 0.1 } }, { y: 4.3, o: 0 }, { y: 4.4, o: 0.15, r: { l: R.petals } }, { y: 4.8, o: 0.3 }, { y: 5.1, o: 0.4 }, { y: 5.4, o: 0.1 }]);
  const q = p.mesh(D.marble); tag(q, 'pedestal', { keep: true }); g.add(q); queen.position.set(0, 5.4, QZ); tag(queen, 'pedestal', { keep: true }); g.add(queen);
  // Two sheets of still water either side of the walk.
  const w = surface(mat('#2a3a34', 0.05, 0, { envMapIntensity: 0.15 }), 'water'); w.userData.wave = [1.0, 0.14, 0.004]; w.userData.reflect = true;
  const k = new Classical(); for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(56, 62).rotateX(-Math.PI / 2), w); o.position.set(s * 43, 0.14, 96); o.receiveShadow = true; g.add(o); for (const [x, z, l, ry] of [[43, 64.7, 57.4, 0], [43, 127.3, 57.4, 0], [14.7, 96, 63.4, Math.PI / 2], [71.3, 96, 63.4, Math.PI / 2]]) k.at(s * x, 0, z, ry).block(l, 0.34, 0.7); } g.add(k.mesh(D.marble));
  const T = [[], [], []]; let n = 0; for (let i = 0; i < 600 && n < (low ? 12 : 34); i++) { const x = (Rn() - 0.5) * 380, z = (Rn() - 0.5) * 380; if (Math.abs(x) < 82 && z > -72) continue; if (T.flat().some(([a, b]) => Math.hypot(a - x, b - z) < 17)) continue; T[n++ % 3].push([x, z, 10 + Rn() * 6]); }
  T.forEach((l, i) => g.add(plant(kit, ['neem', 'cashew', 'neem2'][i], l, { seed: 3 + i })));
  g.userData.late = (renderer) => { const far = []; for (let i = 0; i < (low ? 700 : 1700); i++) { const a = Rn() * 6.28, d = 215 + 1100 * Math.pow(Rn(), 1.5); far.push([Math.sin(a) * d, Math.cos(a) * d, 10 + Rn() * 8, Rn() < 0.1 ? 'palm' : Rn() < 0.6 ? 'neem' : 'cashew']); } g.add(farWoods(renderer, kit, far)); };
}
