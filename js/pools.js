import * as THREE from 'three';
import { surfaceOf } from './surface.js';

// Pools, tanks and fountain basins. Builders lay their water as a plain box or disc, a little proud of
// its kerb. This pass measures each, so that js/surface.js can draw the water standing below the
// rim: the inner side of the basin seen past the near edge, the rim's shadow on the water, and the wall
// going down into it. Attributes only: `edge`, metres from each of a rectangle's four sides (a side that
// runs on into more water is put far off), or for a round one x and z from its middle, its radius and
// a mark; `rim`, the kerb's colour and how far below it the water lies.
const ROUND = -1e3, OPEN = 1e4, STONE = new THREE.Color('#a89f90');

export function layPools(root) {
  root.updateMatrixWorld(true);
  const waters = [], others = [];
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || !o.visible || !o.material.isMeshStandardMaterial) return;
    const b = new THREE.Box3().setFromObject(o);
    (surfaceOf(o.material) === 'water' ? waters : others).push({ o, b });
  });
  const done = new Set();
  // Every sheet of water, whether a mesh of its own or one of many merged into one: [{ w, tris' vertices, box, round }].
  const sheets = [];
  for (const w of waters) for (const f of sheetsOf(w.o)) sheets.push({ w, ...f });
  const tops = sheets.filter((f) => f.up);
  for (const f of sheets) {
    const { o } = f.w, b = f.box, x = b.max.x - b.min.x, z = b.max.z - b.min.z, top = b.max.y;
    if (!f.up) { lay(o, f.verts, () => [1, 1, 1, 1], [...lining(others, b, top), 0.1], done); continue; }
    if (!f.shape || Math.min(x, z) < 0.5 || Math.max(x, z) > 700) continue;
    // A side that runs on into more water has no wall.
    const open = [[b.min.x - 0.4, null], [b.max.x + 0.4, null], [null, b.min.z - 0.4], [null, b.max.z + 0.4]].map(([px, pz]) => {
      let n = 0;
      for (let i = 1; i <= 5; i++) { const qx = px ?? b.min.x + (x * i) / 6, qz = pz ?? b.min.z + (z * i) / 6; if (tops.some((u) => u !== f && Math.abs(u.box.max.y - top) < 0.3 && qx > u.box.min.x && qx < u.box.max.x && qz > u.box.min.z && qz < u.box.max.z)) n++; }
      return n > 2;
    });
    o.userData.waterArea = Math.max(o.userData.waterArea || 0, x * z);
    const cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2;
    lay(o, f.verts, f.shape === 'round' ? (v) => [v.x - cx, v.z - cz, x / 2, ROUND]
      : (v) => [v.x - b.min.x, b.max.x - v.x, v.z - b.min.z, b.max.z - v.z].map((d, k) => d + (open[k] ? OPEN : 0)),
    [...lining(others, b, top), THREE.MathUtils.clamp(Math.min(x, z) * 0.06, 0.1, 0.45)], done);
  }
}

// The kerb's colour: that of the smallest thing that holds the water and ends about level with it.
function lining(others, b, top) {
  let kerb = null, area = Infinity;
  for (const k of others) {
    const a = (k.b.max.x - k.b.min.x) * (k.b.max.z - k.b.min.z);
    if (a < area && k.b.max.y > top - 0.8 && k.b.max.y < top + 1.2 && k.b.min.x < b.min.x + 0.05 && k.b.max.x > b.max.x - 0.05 && k.b.min.z < b.min.z + 0.05 && k.b.max.z > b.max.z - 0.05) { kerb = k; area = a; }
  }
  const c = kerb && !Array.isArray(kerb.o.material) ? kerb.o.material.color : STONE, hsl = c.getHSL({});
  // A lawn or a road is no kerb: a basin in a garden is lined with stone.
  return ((hsl.h > 0.17 && hsl.h < 0.45 && hsl.s > 0.12) || hsl.l < 0.12 ? STONE : c).toArray();
}

const v = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
function lay(o, verts, edgeAt, rim, done) {
  if (!done.has(o)) {
    // A shape shared by several meshes is measured for each.
    if (done.has(o.geometry)) o.geometry = o.geometry.clone();
    done.add(o).add(o.geometry);
    const n = o.geometry.attributes.position.count;
    o.geometry.setAttribute('edge', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
    o.geometry.setAttribute('rim', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
  }
  const { position, edge, rim: r } = o.geometry.attributes;
  for (const i of verts) { edge.array.set(edgeAt(v.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld)), i * 4); r.array.set(rim, i * 4); }
}

// The separate faces of a mesh of water, by which corners they share: level ones told as round,
// square to the axes, or neither, and the upright sides.
function sheetsOf(o) {
  const g = o.geometry, pos = g.attributes.position, n = pos.count, ix = g.index ? g.index.array : null, nt = (ix ? ix.length : n) / 3;
  if (nt > 20000) return [];
  const own = new Uint32Array(n), seen = new Map(), same = new Uint32Array(n), P = [];
  for (let i = 0; i < n; i++) {
    own[i] = i; same[i] = i; P.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld));
    const q = g.attributes.normal, k = `${Math.round(P[i].x * 200)},${Math.round(P[i].y * 200)},${Math.round(P[i].z * 200)},${q ? Math.round(q.getY(i) * 4) : 0}`;
    if (seen.has(k)) same[i] = seen.get(k); else seen.set(k, i);
  }
  const find = (i) => { while (own[i] !== i) { own[i] = own[own[i]]; i = own[i]; } return i; }, at = (t, k) => (ix ? ix[t * 3 + k] : t * 3 + k);
  for (let t = 0; t < nt; t++) { const a = find(same[at(t, 0)]); own[find(same[at(t, 1)])] = a; own[find(same[at(t, 2)])] = a; }
  const isles = new Map();
  for (let t = 0; t < nt; t++) {
    const r = find(same[at(t, 0)]); let f = isles.get(r);
    if (!f) isles.set(r, f = { verts: new Set(), box: new THREE.Box3(), area: 0, flat: 0 });
    const [a, b, c] = [0, 1, 2].map((k) => at(t, k));
    for (const i of [a, b, c]) { f.verts.add(i); f.box.expandByPoint(P[i]); }
    C.crossVectors(A.subVectors(P[b], P[a]), B.subVectors(P[c], P[a])); f.area += C.length() / 2; f.flat += C.y / 2;
  }
  return [...isles.values()].map((f) => {
    const x = f.box.max.x - f.box.min.x, z = f.box.max.z - f.box.min.z, full = f.flat / (x * z || 1);
    return { verts: f.verts, box: f.box, up: f.flat > 0.9 * f.area, shape: full > 0.985 ? 'square' : Math.abs(x - z) < 0.02 * x && full > 0.69 && full < 0.8 ? 'round' : null };
  }).filter((f) => f.up || Math.abs(f.box.max.y - f.box.min.y) > 0.01);
}
