import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loadBaked } from '../baked.js';
import { patchPart, waterTime } from '../surface.js';
import { TOWNS, skyline } from './skyline.js';
import { standAside } from './sight.js';
import { CITY_PAINT, GREEN_SIDE, surroundingsOf } from '../places.js';
import { detail } from '../detail.js';
import { rng } from '../helpers.js';

// Trees with real leaves and bark. The builders plant plain trees (trees() in realism.js), each
// group remembering what stands where; growTrees(), called once a monument is built, puts these in
// their place. Three grown trees (EZ-Tree, baked by tools/bake) are shaped to each broadleaf kind:
// its crown's breadth, the height its crown starts at, its colour. Palms and conifers are made here.
//
// Each kind comes at three weights: near (about 10,000 triangles), middling (about 1,500) and far, a
// picture of the tree turned to the viewer. The trees nearest the monument get the finest, as many
// as the budget allows. Phones have no near ones.

/* ---------- the kinds ---------- */

// from: the grown tree it is shaped from, or how it is made; r: the crown's radius, base: where the
// crown starts, both as fractions of its height; tint; thick: the trunk's girth; few: the share of
// the leaves it keeps; droop; roots (a banyan's, from the branches to the ground).
const KINDS = {
  neem: { from: 'ash', r: 0.44, base: 0.4, tint: '#a9bd78' },
  banyan: { from: 'oak', r: 0.66, base: 0.34, tint: '#8ba866', thick: 1.7, roots: true },
  ashoka: { from: 'conifer', r: 0.11, base: 0.1, tint: '#86a45c', droop: 0.9, flame: true, leaf: 'leaf-ash' },
  mango: { from: 'oak', r: 0.42, base: 0.36, tint: '#7d9659' },
  jamun: { from: 'oak', r: 0.33, base: 0.38, tint: '#789158' },
  tamarind: { from: 'ash2', r: 0.46, base: 0.44, tint: '#8ba463', thick: 1.3 },
  peepal: { from: 'oak', r: 0.62, base: 0.3, tint: '#a0b96f', thick: 1.5 },
  chinar: { from: 'oak', r: 0.6, base: 0.34, tint: '#b3bf6c', thick: 1.5 },
  autumn: { from: 'oak', r: 0.5, base: 0.32, tint: '#e0662a', thick: 1.5 },
  teak: { from: 'ash2', r: 0.34, base: 0.56, tint: '#a3b670' },
  sal: { from: 'oak', r: 0.3, base: 0.54, tint: '#87a161' },
  willow: { from: 'ash', r: 0.46, base: 0.4, tint: '#b9c883', droop: 0.34 },
  poplar: { from: 'conifer', r: 0.1, base: 0.12, tint: '#b0c078', droop: -1.1, flame: true, leaf: 'leaf-ash' },
  ber: { from: 'ash', r: 0.56, base: 0.4, tint: '#aeb07a', few: 0.6 },
  babul: { from: 'ash2', r: 0.6, base: 0.5, tint: '#acae76', few: 0.55 },
  khejri: { from: 'ash', r: 0.5, base: 0.5, tint: '#a6ac76', few: 0.55 },
  dhok: { from: 'ash2', r: 0.44, base: 0.36, tint: '#a5a670', few: 0.7 },
  palm: { from: 'palm', tint: '#6c8138' },
  deodar: { from: 'conifer', r: 0.3, base: 0.1, tint: '#78906e', droop: 0.3 },
  fir: { from: 'conifer', r: 0.2, base: 0.07, tint: '#6f8a62', droop: 0.38 },
  casuarina: { from: 'conifer', r: 0.17, base: 0.2, tint: '#98a680', droop: -0.35, few: 0.6 },
  cypress: { from: 'conifer', r: 0.085, base: 0.04, tint: '#6f8653', droop: -1.1, flame: true },
};
const LEAF = { ash: 'leaf-ash', ash2: 'leaf-ash', oak: 'leaf-oak', conifer: 'leaf-pine' };
const BARK = { palm: '#b5a690', conifer: '#8d7c6b', chinar: '#b8b0a0', autumn: '#b8b0a0' };

/* ---------- leaves, bark ---------- */

const base = new URL('../../assets/trees/', import.meta.url);
const tex = (file, colour) => new THREE.TextureLoader().loadAsync(new URL(file, base).href).then((t) => { t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; });
const NOISE = /* glsl */ `
float lH(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float lN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(lH(i), lH(i + vec3(1, 0, 0)), f.x), mix(lH(i + vec3(0, 1, 0)), lH(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(lH(i + vec3(0, 0, 1)), lH(i + vec3(1, 0, 1)), f.x), mix(lH(i + vec3(0, 1, 1)), lH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;

// Where an instanced plant stands in the world.
const IN_PLACE = '(modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz';
// Leaves: lit as a crown and not as loose cards (the normals lean out from its middle, at height
// mid), sunlight showing through them from behind, dark within the crown, stirred by the wind.
function leafMaterial(map, tint, { mid = 0.45, round = 0.65, wind = 0.05, r = 0.42, inner = 0.72, lift = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ map, color: tint, roughness: 0.92, side: THREE.DoubleSide, alphaTest: map ? 0.42 : 0, envMapIntensity: 0.85 });
  // The leaves' pictures are dark, as leaves are under a brighter exposure than this page's.
  m.color.multiplyScalar(map ? 2.9 * lift : 1.1);
  if (map) m.alphaToCoverage = true;
  m.userData.surface = 'none';
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = waterTime;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; varying vec3 vO; varying float vV;')
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
  objectNormal = normalize(mix(objectNormal * sign(dot(objectNormal, position - vec3(0.0, ${(mid + 0.05).toFixed(2)}, 0.0)) + 1e-4), normalize(position - vec3(0.0, ${mid.toFixed(2)}, 0.0)), ${round.toFixed(2)}));`)
      .replace('#include <project_vertex>', `
  vec4 mvPosition = vec4(transformed, 1.0); vO = position; vec3 oo = vec3(0.0);
  #ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition; oo = instanceMatrix[3].xyz;
  #endif
  vV = fract(sin(dot(oo, vec3(12.98, 78.2, 37.7))) * 43758.5);
  { float a = uT * 1.1 + (oo.x + position.x * 3.0) * 0.13 + (oo.z + position.z * 3.0) * 0.17; mvPosition.xz += ${wind.toFixed(3)} * max(position.y, 0.0) * vec2(sin(a) + 0.4 * sin(a * 2.7 + mvPosition.y), cos(a * 0.8) * 0.6); }
  mvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${NOISE}\nvarying vec3 vO; varying float vV;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
  #ifdef USE_MAP
  // As full far off as close by: coverage thins as the picture is shrunk.
  { vec2 tz = vec2(textureSize(map, 0)), ddx = dFdx(vMapUv * tz), ddy = dFdy(vMapUv * tz); diffuseColor.a *= 1.0 + 0.28 * max(0.0, 0.5 * log2(max(dot(ddx, ddx), dot(ddy, ddy)))); }
  #endif
  diffuseColor.rgb *= mix(vec3(0.72, 0.78, 0.62), vec3(1.2, 1.12, 0.85), lN(vO * 9.0 + vV * 40.0) * 0.6 + vV * 0.4);
  diffuseColor.rgb *= ${inner.toFixed(2)} + ${(1 - inner).toFixed(2)} * smoothstep(0.1, 1.0, (length(vO.xz) + max(0.0, vO.y - ${(mid + 0.17).toFixed(2)}) * 0.9) / ${r.toFixed(3)});`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  reflectedLight.directSpecular *= 0.08; reflectedLight.indirectSpecular *= 0.25;
  #if NUM_DIR_LIGHTS > 0
  { vec3 Ld = directionalLights[0].direction; float bk = pow(max(0.0, dot(normalize(vViewPosition), -Ld)), 2.0) * 0.8 + 0.25 * max(0.0, dot(-normal, Ld));
    float shd = clamp(dot(reflectedLight.directDiffuse, vec3(1.0)) * 4.0 + 0.35, 0.0, 1.0);
    reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.05, 1.15, 0.45) * directionalLights[0].color * bk * 0.1 * shd; }
  #endif`);
    standAside(s, IN_PLACE, '9.0');
    patchPart(s);
  };
  m.customProgramCacheKey = () => ['leaf', !!map, mid, round, wind, r, inner].join();
  return m;
}
function barkMaterial(map, normalMap, color) {
  const m = new THREE.MeshStandardMaterial({ map, normalMap, color, roughness: 0.95 });
  m.userData.surface = 'none'; m.onBeforeCompile = (s) => { standAside(s, IN_PLACE, '9.0'); patchPart(s); }; m.customProgramCacheKey = () => 'bark';
  return m;
}

/* ---------- shapes ---------- */

const quantile = (a, q) => a.sort((x, y) => x - y)[Math.floor(a.length * q)];
// A grown tree's geometry drawn out to a kind's proportions: the height its crown starts at moved,
// the crown widened or narrowed. Leaf cards are moved whole, so the leaves keep their shape.
function shaped(bark, leaf, K) {
  const L = leaf.attributes.position, ys = [], rs = [];
  for (let i = 0; i < L.count; i += 4) { ys.push(L.getY(i)); rs.push(Math.hypot(L.getX(i), L.getZ(i))); }
  const c0 = quantile(ys, 0.1), r0 = quantile(rs, 0.88), k = K.r / r0, thick = K.thick || 1;
  const move = (x, y, z) => {
    const t = Math.min(1, Math.max(0, (y - c0 * 0.5) / (c0 * 0.9))), w = thick + (k - thick) * t * t * (3 - 2 * t), q = Math.hypot(x, z) / r0;
    const h = y <= c0 ? (y / c0) * K.base : K.base + ((y - c0) / (1 - c0)) * (1 - K.base);
    return [x * w, h - (K.droop || 0) * Math.max(0, q - 0.35) ** 2 * (y > c0 * 0.5 ? 1 : 0), z * w];
  };
  const b = bark.clone(), B = b.attributes.position;
  for (let i = 0; i < B.count; i++) B.setXYZ(i, ...move(B.getX(i), B.getY(i), B.getZ(i)));
  b.computeVertexNormals();
  const few = K.few || 1, size = Math.min(1.25, Math.max(0.62, k)), P = [], N = [], U = [], I = [], A = leaf.attributes;
  for (let q = 0; q < L.count / 4; q++) {
    if ((q * 0.7548777) % 1 >= few) continue;
    const c = [0, 0, 0], at = P.length / 3;
    for (let j = 0; j < 4; j++) { c[0] += L.getX(q * 4 + j) / 4; c[1] += L.getY(q * 4 + j) / 4; c[2] += L.getZ(q * 4 + j) / 4; }
    const m = move(...c);
    for (let j = 0; j < 4; j++) { const v = q * 4 + j; P.push(m[0] + (L.getX(v) - c[0]) * size, Math.max(0.03, m[1] + (L.getY(v) - c[1]) * size), m[2] + (L.getZ(v) - c[2]) * size); N.push(A.normal.getX(v), A.normal.getY(v), A.normal.getZ(v)); U.push(A.uv.getX(v), A.uv.getY(v)); }
    I.push(at, at + 1, at + 2, at, at + 2, at + 3);
  }
  return [K.roots ? withRoots(b, K) : b, cards(P, N, U, I)];
}
function cards(P, N, U, I) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  if (!N) g.computeVertexNormals();
  return g;
}
const slim = (g) => { const o = g.clone(); for (const k of Object.keys(o.attributes)) if (!['position', 'normal', 'uv'].includes(k)) o.deleteAttribute(k); return o; };
// The banyan's aerial roots, hanging from the outer branches, and those by the trunk grown into props.
function withRoots(b, K) {
  const R = rng(6), list = [slim(b)];
  for (let k = 0; k < 18; k++) { const prop = k < 4, a = k * 2.4, d = prop ? 0.09 + 0.04 * R() : K.r * (0.3 + 0.5 * R()), r = prop ? 0.009 : 0.0022, foot = prop ? 0 : 0.16 + 0.14 * R(), top = K.base + 0.16; list.push(new THREE.CylinderGeometry(r * 0.8, r, top - foot, 5, 1, true).translate(Math.cos(a) * d, (top + foot) / 2, Math.sin(a) * d)); }
  return mergeGeometries(list);
}
// A conifer: sprays set round a mast, close at its top and wide at its foot, drooping or rising.
function conifer(K, n) {
  const R = rng(9), P = [], U = [], I = [], big = Math.sqrt(1100 / n) ** 0.8;
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n, h = K.base + (0.985 - K.base) * u ** (K.flame ? 0.92 : 1.25), full = K.flame ? K.r * Math.sin(Math.PI * Math.min(1, 0.1 + h * 0.93)) ** 0.75 : K.r * (1.02 - h) ** 0.85 * (0.8 + 0.2 * Math.sin(h * 60));
    const q = K.flame ? 0.55 + 0.5 * R() : Math.sqrt(0.08 + 0.92 * R()), r = full * q, a = k * 2.39996 + R() * 0.3, s = (K.flame ? 0.075 * (1.12 - h * 0.6) : 0.05 + 0.1 * (1 - h)) * (0.8 + 0.5 * R()) * big, dr = K.droop;
    // The spray runs outward (ox, oy, oz), its breadth across it.
    const c = Math.cos(a), sn = Math.sin(a), e = -Math.atan(dr * (0.6 + 0.8 * q)), ox = c * Math.cos(e), oy = Math.sin(e), oz = sn * Math.cos(e), tw = (R() - 0.5) * 1.3, w = s * 0.6;
    const bx = -sn * Math.cos(tw), by = Math.sin(tw), bz = c * Math.cos(tw), y = h - dr * r * 0.7, b = P.length / 3;
    for (const [i, j] of [[-1, -0.5], [1, -0.5], [1, 1], [-1, 1]]) { P.push(c * r + ox * s * j + bx * w * i, Math.max(0.01, y + oy * s * j + by * w * i), sn * r + oz * s * j + bz * w * i); U.push(i * 0.5 + 0.5, (j + 0.5) / 1.5); }
    I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const top = P.reduce((m, v, i) => (i % 3 === 1 ? Math.max(m, v) : m), 0);
  return [new THREE.CylinderGeometry(0.003, K.flame ? 0.014 : 0.02, 0.96, 7, 3, true).translate(0, 0.48, 0), cards(P.map((v, i) => (i % 3 === 1 ? v / top : v)), null, U, I)];
}
// A coconut palm: a leaning, ringed trunk; fronds, the young upright and the old hanging, each of
// leaflets that fold and droop; the nuts.
function palm(F, J) {
  const R = rng(4), V = (x, y, z) => new THREE.Vector3(x, y, z), curve = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.035, 0.3, 0.01), V(0.075, 0.62, 0.015), V(0.085, 0.93, 0)]), fine = J > 30, S = fine ? 48 : 12, N = fine ? 9 : 6, pos = [], uv = [], idx = [];
  for (let i = 0; i <= S; i++) { const t = i / S, c = curve.getPoint(t), r = (0.0165 - 0.006 * t + 0.012 * Math.exp(-t * 22)) * (1 + 0.07 * ((i % 2) - 0.5)); for (let k = 0; k <= N; k++) { const a = (k / N) * Math.PI * 2; pos.push(c.x + Math.cos(a) * r, c.y, c.z + Math.sin(a) * r); uv.push(k / N, t * 9); } }
  for (let i = 0; i < S; i++) for (let k = 0; k < N; k++) { const a = i * (N + 1) + k, b = a + N + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const trunk = cards(pos, null, uv, idx), P = [], I = [], top = curve.getPoint(1), up = V(0, 1, 0), n = 16, wide = fine ? 1 : 46 / J * 0.62;
  const strip = (pts, w, side) => { const b = P.length / 3, W = pts.length === 3 ? [0.6, 1, 0.06] : [0.5, 1, 0.8, 0.06]; pts.forEach((p, i) => { const q = w * W[i]; P.push(p.x - side.x * q, p.y - side.y * q, p.z - side.z * q, p.x + side.x * q, p.y + side.y * q, p.z + side.z * q); }); for (let i = 0; i + 1 < pts.length; i++) { const a = b + i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } };
  for (let f = 0; f < F; f++) {
    const age = f / F, a = f * 2.39996 + R() * 0.2, out = V(Math.cos(a), 0, Math.sin(a)), across = V(-out.z, 0, out.x), len = 0.33 + 0.07 * R() - 0.08 * Math.max(0, 0.25 - age), e0 = 1.35 - age * 1.55, bend = 1.1 + age * 0.75, line = [top.clone()];
    for (let i = 1; i <= n; i++) { const t = i / n, e = e0 - bend * t * t * 0.95 - 0.12 * t; line.push(line[i - 1].clone().addScaledVector(out, Math.cos(e) * len / n).addScaledVector(up, Math.sin(e) * len / n)); }
    for (let i = 0; i + 4 <= n; i += 4) strip([0, 2, 4].map((j) => line[i + j]), 0.0024 * (1 - i / n) + 0.0009, across);
    for (let j = 0; j < J; j++) {
      const t = 0.14 + 0.86 * (j / J), x = t * n, i = Math.min(n - 1, Math.floor(x)), c = line[i].clone().lerp(line[i + 1], x - i), dir = line[i + 1].clone().sub(line[i]).normalize(), L = len * (0.27 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.16)) + 0.045) * (0.9 + 0.2 * R());
      for (const s of [-1, 1]) { const d0 = across.clone().multiplyScalar(s).addScaledVector(dir, 0.75 + 0.5 * t).normalize(), hang = 0.35 + age + R() * 0.25; strip((fine ? [0, 0.5, 1] : [0, 0.5, 1]).map((u) => c.clone().addScaledVector(d0, L * u * (1 - 0.18 * hang * u)).addScaledVector(up, L * (0.14 * u - hang * 0.62 * u * u))), 0.0034 * wide * (1.1 - 0.4 * t), dir); }
    }
  }
  const leaf = new THREE.BufferGeometry(); leaf.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); leaf.setIndex(I); leaf.computeVertexNormals();
  const nuts = [], nut = new THREE.IcosahedronGeometry(0.0125, fine ? 1 : 0); nut.deleteAttribute('uv');
  for (let k = 0; k < (fine ? 8 : 4); k++) nuts.push(nut.clone().translate(top.x + Math.cos(k * 2.4) * 0.02, top.y - 0.02 - (k % 3) * 0.008, top.z + Math.sin(k * 2.4) * 0.02));
  return [trunk, mergeGeometries([leaf.toNonIndexed(), ...nuts])];
}
// A bush's leaves: cards standing out all over a dome of unit radius, on the plain shrub, which
// stays beneath as its dark heart.
function bushLeaves(n, seed, [lo, hi], size) {
  const R = rng(seed), P = [], U = [], I = [];
  for (let k = 0; k < n; k++) {
    const y = lo + (hi - lo) * ((k + 0.5) / n), r = Math.sqrt(Math.max(0, 1 - y * y)), a = k * 2.39996, d = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), u = new THREE.Vector3(R() - 0.5, R() * 0.8 + 0.2, R() - 0.5).addScaledVector(d, 0.5).normalize(), v = d.clone().cross(u).normalize(), q = size * (0.8 + 0.5 * R()), c = d.multiplyScalar(0.86 + 0.14 * R()), b = P.length / 3;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(c.x + (v.x * i + u.x * j) * q, c.y + (v.y * i + u.y * j) * q, c.z + (v.z * i + u.z * j) * q); U.push(i * 0.5 + 0.5, j * 0.5 + 0.5); }
    I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  return cards(P, null, U, I);
}

/* ---------- the kit, and its pictures ---------- */

let kit = null;
export const loadFoliage = () => (kit ||= load().catch((e) => { kit = null; throw e; }));
async function load() {
  const names = detail.low ? ['trees-low'] : ['trees-low', 'trees'];
  const [ash, oak, pine, bark, barkN, ...files] = await Promise.all([tex('leaf-ash.webp', true), tex('leaf-oak.webp', true), tex('leaf-pine.webp', true), tex('bark.webp', true), tex('bark-n.webp'), ...names.map(loadBaked)]);
  const maps = { 'leaf-ash': ash, 'leaf-oak': oak, 'leaf-pine': pine }, made = new Map(), barks = new Map();
  const barkOf = (c) => { if (!barks.has(c)) barks.set(c, barkMaterial(bark, barkN, c)); return barks.get(c); };
  const depth = new Map(Object.values(maps).map((map) => [map, new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.35, side: THREE.DoubleSide })]));
  return {
    // A kind's materials, and its geometry at a weight: 0 middling, 1 near.
    of(kind) {
      if (made.has(kind)) return made.get(kind);
      const K = KINDS[kind], map = K.from === 'palm' ? null : maps[K.leaf || LEAF[K.from]], geo = [null, null];
      const e = {
        map, bark: barkOf(BARK[kind] || BARK[K.from] || '#a99a86'), depth: map ? depth.get(map) : null,
        leaf: K.from === 'palm' ? leafMaterial(null, K.tint, { round: 0.3, r: 0.4, inner: 0.8 }) : leafMaterial(map, K.tint, { lift: K.from === 'conifer' ? 0.72 : 1, r: Math.max(0.12, K.r), wind: K.r < 0.2 ? 0.02 : 0.05 }),
        geo: (w) => (geo[w] ||= K.from === 'palm' ? (w ? palm(24, 40) : palm(15, 15)) : K.from === 'conifer' ? conifer(K, (w ? 1700 : 420) * (K.few || 1)) : shaped(files[w][`${K.from}:bark`], files[w][`${K.from}:leaf`], K)),
      };
      made.set(kind, e);
      return e;
    },
    bush: leafMaterial(ash, '#b4c97c', { mid: -0.1, round: 0.8, r: 1, wind: 0.01, inner: 0.7 }),
    dry: leafMaterial(ash, '#aeb07a', { mid: -0.1, round: 0.8, r: 1, wind: 0.01, inner: 0.7 }),
    bloom: (c) => { const k = 'bloom' + c; if (!made.has(k)) made.set(k, leafMaterial(ash, c, { mid: -0.1, round: 0.8, r: 1, wind: 0.01, inner: 0.85 })); return made.get(k); },
  };
}

// Every kind's picture, a cell each, drawn once: lit from above and dark within, so it has a
// crown's depth. A cell spans CW × CH of the tree's height.
const NAMES = Object.keys(KINDS), COLS = 6, ROWS = 4, CW = 1.5, CH = 1.15, FOOT = 0.03;
let atlas = null;
function pictures(renderer, K) {
  if (atlas) return atlas;
  const w = detail.low ? 192 : 384, h = Math.round(w * CH / CW), rt = new THREE.WebGLRenderTarget(w * COLS, h * ROWS, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: 4 });
  const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-CW / 2, CW / 2, CH - FOOT, -FOOT, 0.1, 10); cam.position.z = 5;
  const was = renderer.getRenderTarget(), cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), tm = renderer.toneMapping, sh = renderer.shadowMap.needsUpdate, ac = renderer.autoClear;
  renderer.shadowMap.needsUpdate = false; renderer.setClearColor('#4b5a35', 0); renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(rt); renderer.clear(); renderer.autoClear = false;
  const pic = (map, c, leaf, r) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { m: { value: map }, c: { value: c } }, vertexShader: 'varying vec2 u; varying vec3 o, n; void main() { u = uv; o = position; n = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D m; uniform vec3 c; varying vec2 u; varying vec3 o, n; ${NOISE}
      void main() { vec4 t = ${map ? 'texture2D(m, u)' : 'vec4(1.0)'}; if (t.a < 0.45) discard; float k = ${leaf ? `(0.45 + 0.55 * smoothstep(0.1, 1.0, (length(o.xz) + max(0.0, o.y - 0.6)) / ${r.toFixed(3)})) * mix(0.5, 1.35, smoothstep(0.32, 0.68, lN(o * 13.0) * 0.6 + lN(o * 31.0) * 0.4)) * mix(0.7, 1.1, smoothstep(0.25, 0.95, o.y))` : '0.8 + 0.3 * n.x'}; gl_FragColor = vec4(t.rgb * c * k, 1.0); }` });
  NAMES.forEach((n, i) => {
    const e = K.of(n), [b, l] = e.geo(detail.low ? 0 : 1);
    sc.clear(); sc.add(new THREE.Mesh(b, pic(e.bark.map, e.bark.color, false)), new THREE.Mesh(l, pic(e.map, e.leaf.color, true, KINDS[n].r || 0.4)));
    rt.viewport.set((i % COLS) * w, Math.floor(i / COLS) * h, w, h); renderer.setRenderTarget(rt); renderer.render(sc, cam);
  });
  renderer.autoClear = ac; renderer.setRenderTarget(was); renderer.setClearColor(cc, ca); renderer.toneMapping = tm; renderer.shadowMap.needsUpdate = sh;
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, alphaTest: 0.4, envMapIntensity: 0.8, side: THREE.DoubleSide });
  m.alphaToCoverage = true; m.userData.surface = 'none';
  m.onBeforeCompile = (s) => {
    s.uniforms.tT = { value: rt.texture };
    // Turned to the viewer, and leaning back as the view comes from higher, so a crown seen from
    // above is not a thin line.
    standAside(s, 'at4.xyz', 'at4.w');
    s.vertexShader = s.vertexShader.replace(/\n  transformed \*= sgShow[^\n]*/, '').replace('#include <common>', '#include <common>\nattribute vec4 at4; attribute vec2 kd; varying vec2 vU; varying float vK, vS;')
      .replace('#include <beginnormal_vertex>', `vec3 rt = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])), cu = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), fw = normalize(cross(rt, vec3(0, 1, 0)));
  vec3 upv = normalize(mix(vec3(0, 1, 0), cu, 0.6 * smoothstep(0.35, 0.95, 1.0 - abs(cu.y))));
  vec3 objectNormal = normalize(rt * position.x * 1.6 + vec3(0, 1, 0) * (position.y - 0.3) * 1.1 + fw * 0.55);`)
      .replace('#include <begin_vertex>', `vec3 transformed = at4.xyz + (rt * position.x * (kd.y > 0.5 ? 1.0 : -1.0) + upv * position.y) * at4.w * sgShow(at4.xyz, at4.w); vU = vec2(position.x / ${CW} + 0.5, (position.y + ${FOOT}) / ${CH}); vK = kd.x; vS = kd.y;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tT; varying vec2 vU; varying float vK, vS;')
      .replace('#include <map_fragment>', `vec4 tc = texture2D(tT, (vec2(mod(vK + 0.5, ${COLS}.0) - 0.5, floor((vK + 0.5) / ${COLS}.0)) + clamp(vU, 0.008, 0.992)) / vec2(${COLS}.0, ${ROWS}.0));
  diffuseColor = vec4(tc.rgb / max(tc.a, 0.3) * (0.44 + 0.24 * vS) * mix(0.55, 1.05, smoothstep(0.05, 0.65, vU.y)), tc.a);`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal = normalize(vNormal);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n  reflectedLight.directSpecular *= 0.0; reflectedLight.indirectSpecular *= 0.2;');
    patchPart(s);
  };
  m.customProgramCacheKey = () => 'far-trees';
  return (atlas = m);
}
function farTrees(m, list) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(CW, CH).translate(0, CH / 2 - FOOT, 0), R = rng(12), a = new Float32Array(list.length * 4), k = new Float32Array(list.length * 2);
  g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('normal', q.attributes.normal); g.setAttribute('uv', q.attributes.uv);
  list.forEach((t, i) => { a.set([t.at.x, t.at.y, t.at.z, t.s], i * 4); k.set([NAMES.indexOf(t.kind), R()], i * 2); });
  g.setAttribute('at4', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('kd', new THREE.InstancedBufferAttribute(k, 2)); g.instanceCount = list.length;
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.userData.dressing = o.userData.noAO = true;
  return o;
}

/* ---------- planting ---------- */

const trisOf = (o) => { let t = 0; o.traverse((m) => { if (m.isMesh) { const g = m.geometry; t += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (m.isInstancedMesh ? m.count : 1); } }); return t; };
function instanced(geo, m, matrices, depth) {
  const im = new THREE.InstancedMesh(geo, m, matrices.length);
  matrices.forEach((M, i) => im.setMatrixAt(i, M));
  im.castShadow = im.receiveShadow = true; im.userData.dressing = true;
  if (depth !== undefined) { im.userData.noAO = true; if (depth) im.customDepthMaterial = depth; }
  return im;
}
// Put real trees and leafy shrubs in place of the plain ones of a built monument r ({ group, focus }).
// `spare` is the triangles they may take in all. Returns how many stand at each weight.
export async function growTrees(r, renderer, spare) {
  const K = await loadFoliage(), groups = [], bushes = [], all = [], f = new THREE.Box3(), c = new THREE.Vector3();
  r.group.updateMatrixWorld(true);
  r.group.traverse((o) => { if (o.userData.trees) groups.push(o); else if (o.userData.shrubs) bushes.push(o); });
  if (!groups.length && !bushes.length) return [0, 0, 0];
  r.focus.traverse((o) => { if (o.isMesh && !o.userData.dressing) { o.geometry.computeBoundingBox(); f.union(new THREE.Box3().copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
  const o = new THREE.Object3D(), scale = new THREE.Vector3(), R = rng(17);
  for (const g of groups) for (const t of g.userData.trees.items) {
    const at = new THREE.Vector3(t.x, t.gy, t.z).applyMatrix4(g.matrixWorld), w = 0.92 + R() * 0.18;
    o.position.set(t.x, t.gy - 0.05, t.z); o.rotation.set((R() - 0.5) * 0.05, t.ry, (R() - 0.5) * 0.05); o.scale.set(t.s * w, t.s, t.s * w); o.updateMatrix();
    all.push({ g, at, kind: g.userData.trees.kind, s: t.s * scale.setFromMatrixScale(g.matrixWorld).y, M: o.matrix.clone(), d: f.isEmpty() ? 0 : f.distanceToPoint(c.copy(at)) });
  }
  // The shrubs' leaves first: they are light and stand where people walk.
  let left = spare;
  const leaves = bushLeaves(detail.low ? 36 : 110, 3, [-0.35, 1], detail.low ? 0.34 : 0.22), blooms = bushLeaves(detail.low ? 14 : 46, 8, [0.15, 1], detail.low ? 0.2 : 0.13);
  for (const b of bushes) {
    const { places, dry, flowers } = b.userData.shrubs, cost = places.length * (leaves.index.count + (flowers ? blooms.index.count : 0)) / 3;
    if (cost > left * 0.35) continue;
    const ms = places.map(([x, y, z, s, ry]) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.set(...s); o.updateMatrix(); return o.matrix.clone(); });
    b.updateMatrix();
    const add = new THREE.Group(); add.applyMatrix4(b.matrix); add.add(instanced(leaves, dry ? K.dry : K.bush, ms, null));
    if (flowers) add.add(instanced(blooms, K.bloom(flowers), ms, null));
    // The plain shrub beneath casts their shadow; cast by the cards too, it would blacken them.
    add.children.forEach((q) => { q.castShadow = false; });
    b.parent.add(add); left -= cost;
  }
  // Nearest first: the finest while a little over half of what is left lasts, then the middling.
  all.sort((a, b) => a.d - b.d);
  const cost = (kind, w) => K.of(kind).geo(w).reduce((s, g) => s + (g.index ? g.index.count : g.attributes.position.count) / 3, 0), lists = new Map(), far = [], count = [0, 0, 0];
  const midAll = all.reduce((s, t) => s + cost(t.kind, 0), 0);
  let fine = detail.low ? 0 : Math.max(left * 0.35, left - midAll);
  for (const t of all) {
    let w = 0, n = detail.low ? Infinity : cost(t.kind, 1);
    if (n <= fine && n <= left) { w = 1; fine -= n; } else { fine = Math.min(fine, 0); n = cost(t.kind, 0); }
    if (n > left) { far.push(t); count[2]++; continue; }
    left -= n; count[w ? 0 : 1]++;
    const key = t.g.uuid + w;
    if (!lists.has(key)) lists.set(key, { t, w, ms: [] });
    lists.get(key).ms.push(t.M);
  }
  for (const g of groups) g.clear();
  for (const { t, w, ms } of lists.values()) { const e = K.of(t.kind), [b, l] = e.geo(w); t.g.add(instanced(b, e.bark, ms), instanced(l, e.leaf, ms, e.depth)); }
  if (far.length) { const w = new THREE.Group(); w.userData.trees = { items: [], kind: 'neem', seed: 1 }; w.add(farTrees(pictures(renderer, K), far)); r.group.add(w); }
  return count;
}
// The triangles trees may take at a monument that already has `used`.
export const treeBudget = (r) => { const used = trisOf(r.group); return detail.low ? Math.max(45000, 300000 - used) : Math.max(220000, 1000000 - used); };

/* ---------- the woods round a site, out to the horizon ---------- */

// Whether a mesh is the floor of a whole city quarter (a wide flat slab of earth or asphalt, filled
// out, so not a net of roads; pale concrete is an apron or a plaza, and kept clear by the caller):
// houses may stand on it, where no tree would grow.
function cityFloor(o) {
  const b = new THREE.Box3().setFromObject(o), x = b.max.x - b.min.x, z = b.max.z - b.min.z, g = o.geometry, p = g.attributes.position, n = g.index ? g.index.count : p.count;
  if (Math.min(x, z) < 120 || b.max.y - b.min.y > 6 || n > 30000) return false;
  const a = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3(), at = (v, i) => v.fromBufferAttribute(p, g.index ? g.index.getX(i) : i).applyMatrix4(o.matrixWorld);
  let s = 0;
  for (let i = 0; i < n; i += 3) { at(a, i); at(c, i + 1); at(d, i + 2); s += Math.max(0, (c.z - a.z) * (d.x - a.x) - (c.x - a.x) * (d.z - a.z)) / 2; }
  return s > 0.6 * x * z;
}

// What stands where, seen from straight above: the height of the topmost thing and whether trees may
// grow there (open ground, not water, paving, buildings, bare rock or snow), drawn by the graphics card
// over the square `half` either side of (cx, cz). at(x, z) gives the ground's height and its rise over
// a cell, or null. Where the site has no land of its own lies the page's plain, at height nought.
function openGround(renderer, root, cx, cz, half, town) {
  const N = detail.low ? 512 : 1024, rt = new THREE.WebGLRenderTarget(N, N, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const cam = new THREE.OrthographicCamera(-half, half, half, -half, 1, 20000); cam.position.set(cx, 10000, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, 0, cz); cam.updateMatrixWorld();
  const top = (shut, vertexColors = false) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexColors, uniforms: { shut: { value: shut } }, vertexShader: `varying float vY; varying vec3 vC;
    void main() { vC = vec3(0.0, 1.0, 0.0);
      #ifdef USE_COLOR
      vC = color.rgb;
      #endif
      vec4 p = vec4(position, 1.0);
      #ifdef USE_INSTANCING
      p = instanceMatrix * p;
      #endif
      p = modelMatrix * p; vY = p.y; gl_Position = projectionMatrix * viewMatrix * p; }`, fragmentShader: `uniform float shut; varying float vY; varying vec3 vC;
    void main() { float a = max(vC.r, max(vC.g, vC.b)), b = min(vC.r, min(vC.g, vC.b));
      // Painted land: rock and snow are grey or white, and a river is blue.
      gl_FragColor = vec4(vY, max(shut, max(step(a - b, 0.3 * a), step(a, vC.b))), 0.0, 1.0); }` });
  const open = top(0), land = top(0, true), shut = top(1), was = [], hsl = {};
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh) return;
    was.push([o, o.material, o.visible]);
    const m = o.material, kind = m.userData && m.userData.surface, c = m.color && m.color.getHSL(hsl);
    // Trees and lamps do not count; the far trees have a geometry only their own shader can place.
    if (o.userData.openLand) { o.material = open; return; }
    if (o.userData.dressing || Array.isArray(m)) { o.visible = false; return; }
    // Lawns, earth and sand: what js/surface.js draws as ground, in a colour of turf or soil.
    const natural = !o.isInstancedMesh && !m.vertexColors && kind !== 'water' && kind !== 'terrain' && kind !== 'paving' && c && c.s > 0.12 && c.l > 0.06 && ((c.h > 0.17 && c.h < 0.45) || kind === 'ground');
    o.material = natural || (town && kind !== 'water' && kind !== 'paving' && !o.isInstancedMesh && !(c && c.s < 0.15 && c.l > 0.2) && cityFloor(o)) ? open : kind === 'terrain' && o.geometry.attributes.color ? land : shut;
  });
  const sc = new THREE.Scene(), parent = root.parent, seen = root.visible, t0 = renderer.getRenderTarget(), cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), sh = renderer.shadowMap.needsUpdate, tm = renderer.toneMapping;
  renderer.shadowMap.needsUpdate = false; renderer.toneMapping = THREE.NoToneMapping; renderer.setClearColor(0x000000, 0);
  root.visible = true; sc.add(root);
  renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam);
  const px = new Float32Array(N * N * 4); renderer.readRenderTargetPixels(rt, 0, 0, N, N, px);
  renderer.setRenderTarget(t0); renderer.setClearColor(cc, ca); renderer.toneMapping = tm; renderer.shadowMap.needsUpdate = sh;
  sc.remove(root); if (parent) parent.add(root); root.visible = seen;
  was.forEach(([o, m, v]) => { o.material = m; o.visible = v; });
  rt.dispose(); open.dispose(); land.dispose(); shut.dispose();
  const cell = (2 * half) / N;
  return (x, z) => {
    const i = Math.floor((x - cx + half) / cell), j = Math.floor((cz + half - z) / cell);
    if (i < 1 || j < 1 || i >= N - 1 || j >= N - 1) return null;
    // Nothing shut in the cell or beside it, no edge of the land, and no steep slope.
    const y = px[(j * N + i) * 4]; let rise = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = ((j + b) * N + i + a) * 4; rise = Math.max(rise, Math.abs(px[q] - y)); if (px[q + 1] > 0.5 || rise > 0.3 + cell * 0.55) return null; }
    // Land that dips under the page's plain is not seen: the plain is the ground there.
    return { y: Math.max(0, y), slope: y < 0 ? 0 : rise / cell };
  };
}

// The trees of a region, for a site whose builder planted none: [kind, share].
const REGIONS = {
  Rajasthan: [['babul', 3], ['khejri', 3], ['neem', 1]], Gujarat: [['babul', 3], ['neem', 2], ['ber', 1]], Kerala: [['palm', 4], ['mango', 2], ['jamun', 1]], Goa: [['palm', 3], ['mango', 2], ['casuarina', 1]],
  'Himachal Pradesh': [['deodar', 1]], Uttarakhand: [['deodar', 1]], Sikkim: [['fir', 1]], 'Arunachal Pradesh': [['fir', 1]], 'Jammu and Kashmir': [['chinar', 1], ['poplar', 1]], Ladakh: [],
};
// Too high for trees, as all Ladakh is.
const BARE = new Set(['kedarnath-temple', 'badrinath-temple', 'hemkund-sahib']);
const PLAIN = [['neem', 3], ['mango', 2], ['tamarind', 1], ['jamun', 1]];
const SCRUB = new Set(['khejri', 'babul', 'ber', 'dhok']), FORMAL = new Set(['cypress', 'ashoka', 'autumn']);

// The country round a site, as pictures of its own trees (two triangles each), from a little beyond
// the camera's usual distance (`dist`) to where the haze closes in (`fog` such distances): groves and
// scattered trees close to, thickening into a line of woods along the horizon. They keep to open
// ground. In a city (js/places.js) houses take their place, all or in part: see js/parts/skyline.js.
// Returns how many trees were planted.
export async function plantHorizon(r, renderer, { dist, fog, center, state, id }) {
  const tally = new Map(), town = TOWNS[surroundingsOf(id)];
  r.group.traverse((o) => { const t = o.userData.trees; if (t && !FORMAL.has(t.kind)) tally.set(t.kind, (tally.get(t.kind) || 0) + t.items.length); });
  // What the site grows, no one kind past three-fifths of the whole, and the region's own beside them.
  const region = REGIONS[state] || PLAIN, own = [...tally].filter(([, n]) => n), sum = own.reduce((s, [, n]) => s + n, 0), mix = own.map(([k, n]) => [k, 0.65 * Math.min(0.6, n / sum)]);
  if (state === 'Ladakh' || BARE.has(id)) return 0;
  const all = region.reduce((s, [, n]) => s + n, 0) || 1;
  region.forEach(([k, n]) => mix.push([k, (own.length ? 0.35 : 1) * n / all]));
  const total = mix.reduce((s, [, n]) => s + n, 0);
  if (!total) return 0;
  const dry = mix.reduce((s, [k, n]) => s + (SCRUB.has(k) ? n : 0), 0) / total;
  const K = await loadFoliage(), R = rng(Math.round(Math.abs(center.x * 3 + center.z * 7)) + 29);
  const near = Math.max(60, dist * 1.25), far = Math.min(4000, Math.max(near * 2.2, dist * Math.min(fog, 9) * 1.05)), wide = openGround(renderer, r.group, center.x, center.z, far, town), mid = Math.min(far, near * 3), fine = openGround(renderer, r.group, center.x, center.z, mid, town),
    at = (x, z) => (Math.max(Math.abs(x - center.x), Math.abs(z - center.z)) < mid * 0.98 ? fine : wide)(x, z);
  // A rebuilt monument's own park (js/real/ground.js) is planted already, and has its paths.
  const parks = []; let free = null;
  r.group.traverse((o) => { if (o.userData.townFree) free = o.userData.townFree; if (o.userData.openLand) parks.push(o.userData.openLand); });
  const inPark = (x, z) => parks.some(({ half: h, centre: [u, w] }) => Math.abs(x - u) < h && Math.abs(z - w) < h);
  // Groves: smooth noise over the plain, two sizes of it.
  const hash = (i, j, s) => { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7 + center.x) * 43758.5453; return v - Math.floor(v); };
  const noise = (x, z, s) => { const i = Math.floor(x), j = Math.floor(z), e = (t) => t * t * (3 - 2 * t), u = e(x - i), v = e(z - j), l = (a, b, t) => a + (b - a) * t; return l(l(hash(i, j, s), hash(i + 1, j, s), u), l(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v); };
  const want = Math.round((detail.low ? 1100 : 4200) * (1 - 0.72 * dry)), list = [], pick = () => { let q = R() * total; for (const [k, n] of mix) { q -= n; if (q <= 0) return k; } return mix[0][0]; };
  const g1 = Math.max(70, dist * 0.45), cover = 0.52 + 0.1 * dry;
  // The houses first: trees then stand where no house does.
  const houses = town ? skyline(town, { center, near: free ? dist * 0.9 : near, far, at: free ? (x, z) => (free(x, z) ? at(x, z) : null) : parks.length ? (x, z) => (inPark(x, z) ? null : at(x, z)) : at, noise, rand: R, green: GREEN_SIDE[id], paint: CITY_PAINT[id] }) : null, trees = town ? want * town.trees : want;
  let grove = pick();
  // So many tries and no more: a site half in the sea has half the trees, not a jungle on the shore.
  for (let i = 0; i < trees * 1.8 && list.length < trees; i++) {
    // Evenly by distance, so the ring is as full far off as close to, seen edge on.
    const t = Math.pow(R(), 0.8), d = near + (far - near) * t, a = R() * Math.PI * 2, x = center.x + Math.cos(a) * d, z = center.z + Math.sin(a) * d;
    const n = noise(x / g1, z / g1, 1) * 0.68 + noise(x / g1 * 3.1, z / g1 * 3.1, 2) * 0.32;
    // Out of the groves a tree here and there; towards the haze the groves close up.
    if (n < cover - 0.3 * t * t && R() > (town ? 0.5 : 0.05)) continue;
    if (houses && houses.taken(x, z)) continue;
    const g = at(x, z);
    if (!g || inPark(x, z)) continue;
    // A grove is mostly of one kind.
    if (i % 23 === 0) grove = pick();
    const kind = R() < 0.55 ? grove : pick();
    list.push({ at: new THREE.Vector3(x, g.y - 0.1 - g.slope * 0.8, z), kind, level: g.slope < 0.03, s: HEIGHT[kind] * (0.75 + 0.5 * R()) });
  }
  if (houses && houses.mesh) r.group.add(houses.mesh);
  if (!list.length) return 0;
  const w = new THREE.Group(); w.userData.trees = { items: [], kind: 'neem', seed: 1 };
  w.add(shades(list.filter((t) => t.level)), farTrees(pictures(renderer, K), list));
  r.group.add(w);
  return list.length;
}
const HEIGHT = { neem: 9, banyan: 11, mango: 8, jamun: 10, tamarind: 11, peepal: 13, chinar: 14, teak: 13, sal: 14, willow: 9, poplar: 15, ber: 4.5, babul: 5.5, khejri: 5.5, dhok: 5, palm: 12, deodar: 18, fir: 13, casuarina: 12 };

// The shade under each far tree: a soft dark round on the ground, so none seems to float.
let shadeMat = null;
function shades(list) {
  if (!shadeMat) {
    shadeMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetUnits: -32, fog: true, uniforms: THREE.UniformsUtils.clone(THREE.UniformsLib.fog), onBeforeCompile: (s) => standAside(s, 'at4.xyz', 'at4.w'),
      vertexShader: '#include <common>\n#include <fog_pars_vertex>\nattribute vec4 at4; varying vec2 u; void main() { u = position.xz * 2.0; vec3 transformed = at4.xyz + vec3(position.x, 0.0, position.z) * at4.w * sgShow(at4.xyz, at4.w * 3.0) + vec3(0.0, 0.16, 0.0); vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'uniform float fogDensity; varying float vFogDepth; varying vec2 u; void main() { float f = exp(-fogDensity * fogDensity * vFogDepth * vFogDepth); gl_FragColor = vec4(0.02, 0.025, 0.012, 0.55 * smoothstep(1.0, 0.15, length(u)) * f); }' });
  }
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), a = new Float32Array(list.length * 4);
  g.index = q.index; g.setAttribute('position', q.attributes.position);
  list.forEach((t, i) => a.set([t.at.x + t.s * 0.14, t.at.y, t.at.z - t.s * 0.12, t.s * Math.max(0.5, 2.3 * (KINDS[t.kind].r || 0.36))], i * 4));
  g.setAttribute('at4', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = list.length;
  const o = new THREE.Mesh(g, shadeMat); o.frustumCulled = false; o.userData.dressing = o.userData.noAO = true;
  return o;
}
