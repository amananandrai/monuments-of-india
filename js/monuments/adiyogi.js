import * as THREE from 'three';
import { mat, mesh, at } from '../helpers.js';
import { detail } from '../detail.js';
import { attachSurface } from '../surface.js';
import { loadBaked, bakedNow } from '../baked.js';
import { tag } from '../anatomy.js';
import { addDetails } from '../details/adiyogi.js';

// Adiyogi at the Isha Yoga Centre near Coimbatore (2017): a bust of Shiva as the first yogi, 112 ft
// (34.24 m) high and about 45 m across, of black steel, at the foot of the Velliangiri hills. The
// bust and the cobra on his right shoulder are sculpted from photographs (front, both sides and
// behind) and baked beforehand (tools/bake/adiyogi.js): a long oval face with the chin a little
// raised and the eyes closed; hair in fat separate locks that sweep back from the brow and fall to
// the ground behind; low square shoulders. What is laid on them is made here: the mala of
// rudraksha beads, hung in one long curve from under the hair; a copper hoop in each ear, bound
// with gold wire; the thin crescent on his left, its horns up and out; and the third eye, a white
// flame on the brow. The bust faces +z; it stands on a terrace BASE high.
export const BASE = 1.6, H = 34.24;
const file = () => (detail.low ? 'adiyogi-low' : 'adiyogi');
// The sculpture is fetched before the builder runs (js/main.js awaits this).
export const preload = () => loadBaked(file());
const plain = (...a) => { const m = mat(...a).clone(); m.userData = { surface: 'none' }; return attachSurface(m); };
const HORN = plain('#dcd6c4', 0.42, 0.15), COPPER = plain('#5f3d2e', 0.42, 0.6), GOLD = plain('#a88440', 0.36, 0.7), BEAD = plain('#33251e', 0.7, 0), CORD = plain('#21150f', 0.9, 0);
const V = (...a) => new THREE.Vector3(...a);

// The mala: thousands of small beads, strung and gathered in a rope that hangs round the neck. path: points on the skin.
function mala(path, low) {
  const p = path.attributes.position, n = path.attributes.normal, g = new THREE.Group(), R = 0.17, strands = low ? 3 : 5, r = low ? 0.13 : 0.105;
  const at3 = (a, i) => V(a.getX(i), a.getY(i), a.getZ(i)), mid = new THREE.CatmullRomCurve3(Array.from({ length: p.count }, (_, i) => at3(p, i).addScaledVector(at3(n, i), R + 0.03)));
  g.add(mesh(new THREE.TubeGeometry(mid, low ? 90 : 200, R * 0.8, 7), CORD));
  const N = Math.round(mid.getLength() / (r * 1.75)), pts = mid.getSpacedPoints(N), inst = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(r, low ? 0 : 1), BEAD, (N + 1) * strands), m = new THREE.Matrix4(), tint = new THREE.Color();
  for (let i = 0, k = 0; i <= N; i++) {
    const d = pts[Math.min(N, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(), out = at3(n, Math.min(p.count - 1, Math.round(i / N * (p.count - 1)))), side = d.clone().cross(out).normalize();
    for (let s = 0; s < strands; s++, k++) { const a = s / strands * Math.PI * 2 + i * 0.16, q = pts[i].clone().addScaledVector(side, Math.cos(a) * R).addScaledVector(out, Math.sin(a) * R); m.makeRotationFromEuler(new THREE.Euler(i, s, i * 2)).setPosition(q); inst.setMatrixAt(k, m); inst.setColorAt(k, tint.setScalar(0.75 + 0.45 * Math.abs(Math.sin(i * 12.9 + s * 78.2)))); }
  }
  inst.castShadow = inst.receiveShadow = true; g.add(inst); return g;
}
// A hoop hung in the lobe: a ring that swells from a wire at the top to a thick crescent at the foot.
function hoop(low) {
  const g = new THREE.Group(), n = low ? 32 : 64, m = low ? 8 : 14, R = 0.68, pos = [], idx = [];
  const fat = (a) => 0.07 + 0.2 * Math.pow(0.5 - 0.5 * Math.cos(a), 1.4); // a: round from the top
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, f = fat(a); for (let j = 0; j <= m; j++) { const b = j / m * Math.PI * 2, q = R + 0.04 * Math.cos(a) + f * Math.cos(b); pos.push(q * Math.sin(a), q * Math.cos(a), f * 0.85 * Math.sin(b)); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const ring = new THREE.BufferGeometry(); ring.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ring.setIndex(idx); ring.computeVertexNormals(); g.add(mesh(ring, COPPER));
  // Gold wire wound round the foot, and the stud in the lobe.
  for (const c of [2.2, 2.75, 3.53, 4.08]) for (let w = -1; w <= 1; w++) { const a = c + w * 0.085, o = mesh(new THREE.TorusGeometry(fat(a) + 0.012, 0.03, 6, low ? 10 : 20), GOLD, (R + 0.04 * Math.cos(a)) * Math.sin(a), (R + 0.04 * Math.cos(a)) * Math.cos(a), 0); o.lookAt(o.position.clone().add(V(Math.cos(a), -Math.sin(a), 0))); g.add(o); }
  g.add(mesh(new THREE.SphereGeometry(0.19, 16, 12), GOLD, 0, R + 0.28, 0.02));
  return g;
}
function ornaments(malaPath, eyePath, low) {
  const g = new THREE.Group(); g.add(mala(malaPath, low));
  for (const s of [-1, 1]) { const o = hoop(low); o.position.set(s * 6.15, 21.45, 0.75); o.rotation.y = s * 0.12; g.add(o); }
  // The crescent: a thin plate standing in the hair, open to the upper left (his left), its horns fine points.
  const R = 3.05, moon = new THREE.Shape(), N = 48, arc = 1.72;
  for (let i = 0; i <= N; i++) { const a = (i / N * 2 - 1) * arc; moon[i ? 'lineTo' : 'moveTo'](R * Math.cos(a), R * Math.sin(a)); }
  for (let i = N - 1; i > 0; i--) { const t = i / N * 2 - 1, a = t * arc, r = R - 0.86 * (1 - t * t) ** 0.85; moon.lineTo(r * Math.cos(a), r * Math.sin(a)); }
  const c = mesh(new THREE.ExtrudeGeometry(moon, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 }).translate(0, 0, -0.1), HORN);
  c.position.set(8.2, 31.7, 1.5); c.rotation.set(0, 0, Math.PI * 1.25); g.add(c);
  // The third eye: a flame, round below and drawn to a point above, bent to the brow it lies on.
  const p = eyePath.attributes.position, n = eyePath.attributes.normal, K = p.count, W = 12, pos = [], idx = [];
  const half = (t) => 0.5 * (t < 0.22 ? Math.sqrt(1 - ((0.22 - t) / 0.22) ** 2) : Math.pow(Math.cos((t - 0.22) / 0.78 * Math.PI / 2), 1.15));
  for (let i = 0; i < K; i++) for (let j = 0; j <= W; j++) { const u = j / W * 2 - 1, w = half(i / (K - 1)), x = u * w, e = 0.13 * Math.sqrt(Math.max(0, 1 - u ** 4)) - 0.02 - x * x * 0.09; pos.push(x, p.getY(i) + n.getY(i) * e, p.getZ(i) + n.getZ(i) * e); }
  for (let i = 0; i < K - 1; i++) for (let j = 0; j < W; j++) { const a = i * (W + 1) + j, b = a + W + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const fl = new THREE.BufferGeometry(); fl.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fl.setIndex(idx); fl.computeVertexNormals(); g.add(mesh(fl, HORN));
  return g;
}

// The bust with the cobra and what is laid on its skin, its foot at y = 0.
let steel = null;
export function adiyogi() {
  const baked = bakedNow(file()), g = new THREE.Group();
  if (!steel) { steel = attachSurface(new THREE.MeshStandardMaterial({ color: '#4b525d', roughness: 0.55, metalness: 0.3, envMapIntensity: 1.0 })); steel.userData = { surface: 'none', paint: 'steel' }; }
  g.add(mesh(baked.bust, steel), mesh(baked.cobra, steel), ornaments(baked.mala, baked.eye, detail.low));
  return tag(g, 'statue', { keep: true });
}

export function buildAdiyogi() {
  const g = new THREE.Group(), f = new THREE.Group();
  g.add(f);
  f.add(at(adiyogi(), 0, BASE, 0));
  addDetails(f, g, { BASE });
  // From the forecourt, a little to his right, looking up at the face.
  return { views: VIEWS, group: g, focus: f, view: [-0.28, 0.04, 1], zoom: 0.9 };
}

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the ground', pos: [6, 1.7, 52], target: [0, 20, 0], fov: 52 },
  { id: 'face', name: 'Face', box: [-9, 10, 0, 9, 30, 11], az: 10, el: 0 },
  { id: 'profile', name: 'Profile', box: [-22, 2, -16, 22, 37, 11], az: 80, el: 4 },
  { id: 'mala', name: 'Cobra, earring and mala', pos: [-15, 12, 33], target: [-2.5, 15.2, 2], fov: 38 },
  { id: 'hair', name: 'The hair behind', pos: [-30, 12, -66], target: [0, 17, 0], fov: 42 },
  { id: 'trishul', name: 'Trident', part: 'trishul', az: -20, el: 4 },
];
