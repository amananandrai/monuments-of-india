import * as THREE from 'three';
import { mat, mesh, at } from '../helpers.js';
import { detail } from '../detail.js';
import { patchPart } from '../surface.js';
import { GLSL_NOISE, loadBin } from '../real/load.js';
import { tag } from '../anatomy.js';
import { addDetails, SITE } from '../details/adiyogi.js';

// Adiyogi at the Isha Yoga Centre near Coimbatore (2017): a bust of Shiva as the first yogi, 112 ft (34.24 m) high,
// about 45 m across, of dark steel plate, at the foot of the Velliangiri hills. The bust and the cobra are sculpted
// from photographs and baked beforehand (tools/bake/adiyogi.js); what is laid on them is made here: the mala of
// rudraksha beads, hung in one long curve from under the hair; a copper hoop in each ear, thick at the foot, bound
// with gold wire and hung from a gold stud; the thin crescent on his left, its horns up and out; and the third eye,
// a white flame on the brow. He faces +z on a terrace BASE high.
export const BASE = 1.6, H = 34.24;
const plain = (...a) => { const m = mat(...a).clone(); m.userData = { surface: 'none' }; return m; };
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

// Blackened steel out of doors: plates welded edge to edge, the seams ground flat and barely showing; a dull sheen; dust on the ledges and pale runs where the rain has carried it down.
function weatherSteel() {
  const m = new THREE.MeshStandardMaterial({ color: '#3a4049', roughness: 0.55, metalness: 0.3, envMapIntensity: 1.0 }); m.userData.surface = 'real';
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float cav; varying float vCav; varying vec3 vP, vNw;').replace('#include <project_vertex>', '#include <project_vertex>\n vCav = cav; vP = (modelMatrix * vec4(transformed, 1.0)).xyz; vNw = normalize(mat3(modelMatrix) * objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP, vNw; varying float vCav; float gR, gCav;\n${GLSL_NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  { vec3 p = vP, N = normalize(vNw); float px = length(fwidth(p)), a = atan(p.x, p.z + 1.0) * 9.0, row = floor(p.y / 3.4), al = a / 5.2 + 0.5 * mod(row, 2.0); vec2 f = vec2(0.5 - abs(fract(al) - 0.5), 0.5 - abs(fract(p.y / 3.4) - 0.5)) * vec2(5.2, 3.4); float seam = (1.0 - smoothstep(0.012, 0.03 + px, min(f.x, f.y))) * (1.0 - smoothstep(0.05, 0.35, px)), k = rH(vec3(floor(al), row, 3.0));
    float big = rF(p * 0.13), med = rF(p * 0.8), up = smoothstep(0.35, 0.95, N.y), run = smoothstep(0.55, 0.85, rN(vec3(p.x * 1.5, p.y * 0.1, p.z * 1.5)) * 0.75 + big * 0.25) * (1.0 - abs(N.y));
    diffuseColor.rgb *= (0.92 + 0.1 * k * (1.0 - smoothstep(0.1, 0.6, px)) + 0.2 * (med - 0.5)) * (1.0 - 0.08 * seam); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.1, 0.098, 0.095), up * (0.1 + 0.25 * med) + run * 0.09); gCav = clamp(vCav * 1.16, 0.0, 1.0); diffuseColor.rgb *= mix(0.5, 1.0, gCav); gR = 0.46 + 0.18 * med + 0.22 * up + 0.08 * k; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = gR;')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.indirectDiffuse *= gCav; reflectedLight.indirectSpecular *= gCav;');
    patchPart(s);
  };
  m.customProgramCacheKey = () => 'weather-steel'; return m;
}
export async function buildAdiyogi() {
  const g = new THREE.Group(), f = new THREE.Group(), low = detail.low, [bust, snake, malaPath, eyePath] = await loadBin(low ? 'adiyogi-low' : 'adiyogi'), steel = weatherSteel(), o = new THREE.Group(); g.add(f);
  for (const q of [bust, snake]) { const m = new THREE.Mesh(q, steel); m.castShadow = m.receiveShadow = true; o.add(m); }
  o.add(ornaments(malaPath, eyePath, low)); o.position.y = BASE;
  f.add(tag(o, 'statue', { keep: true })); await addDetails(f, g, { low, BASE });
  return { lifelike: true, site: SITE, north: [1, 0], hour: 8.4, views: VIEWS, parts: NAMES, group: g, focus: f, front: 0, frame: [-24, 0, -16, 24, 38, 13], view: [-0.42, -0.07, 1], zoom: 0.9, target: [0, 14.5, 4], fog: 17, minElevation: -0.07 };
}
const NAMES = [
  { key: 'statue', kind: 'statue', name: 'Adiyogi', count: 1, at: [[0, 24, 8, 34]], note: 'Shiva as the first yogi: 112 feet of steel plate, for the 112 ways to liberation of the yogic tradition.' },
  { key: 'shrine', kind: 'pavilion', name: 'Yogeshwara shrine', count: 1, at: [[0, 4, 39, 18]], note: 'A low hall of stone posts under a terracotta roof, before the statue.' },
  { key: 'linga', kind: 'murti', name: 'Yogeshwara linga', count: 1, at: [[0, 2, 39, 8]], note: 'Consecrated for the statue; visitors pour water over it and offer neem leaves.' },
  { key: 'steps', kind: 'steps', name: 'Steps', count: 1, at: [[-24, 1, 28, 18]], note: 'Long shallow steps across the whole front, where visitors sit.' },
  { key: 'platform', kind: 'plinth', name: 'Platform', count: 1, at: [[33, 2, 0, 26]], note: 'Pale stone laid round the statue, wide enough to walk about it.' },
  { key: 'tridents', kind: 'trishul', name: 'Tridents', count: 1, at: [[-40, 3, 0, 10]], note: 'Visitors tie a black cloth to one of them with a wish.' },
  { key: 'forecourt', kind: 'court', name: 'Forecourt', count: 1, at: [[30, 0.2, 80, 40]], note: 'Open paving where crowds gather, most of all on the night of Mahashivratri.' },
];
const VIEWS = [
  { id: 'eye', name: 'From the ground', pos: [13, 1.7, 84], target: [0, 14, 0], fov: 50 },
  { id: 'face', name: 'Face', pos: [5, 24, 36], target: [0, 25, 0], fov: 38 },
  { id: 'mala', name: 'Cobra, earring and mala', pos: [-15, 12, 33], target: [-2.5, 15.2, 2], fov: 38 },
  { id: 'profile', name: 'Profile', pos: [78, 9, 20], target: [0, 17, -2], fov: 40 },
  { id: 'shrine', name: 'The shrine', pos: [-12, 1.8, 57], target: [2, 6, 32], fov: 55 },
  { id: 'hair', name: 'The hair behind', pos: [-30, 12, -66], target: [0, 17, 0], fov: 42 },
  { id: 'air', name: 'From the air', pos: [92, 62, 112], target: [0, 8, -14], fov: 48 },
];
