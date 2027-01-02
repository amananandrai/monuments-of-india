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
  const done = new Set(), v = new THREE.Vector3();
  for (const w of waters) {
    const { o, b } = w, type = o.geometry.type, x = b.max.x - b.min.x, z = b.max.z - b.min.z, e = o.matrixWorld.elements;
    const round = type === 'CylinderGeometry' && Math.abs(x - z) < 0.02 * x, straight = (type === 'BoxGeometry' || type === 'PlaneGeometry') && [0, 1, 2, 4, 5, 6, 8, 9, 10].filter((i) => Math.abs(e[i]) > 1e-3).length === 3;
    if (!(round || straight) || Math.min(x, z) < 0.5 || Math.max(x, z) > 700) continue;
    const top = b.max.y;
    // The kerb: the smallest thing that holds the water and ends about level with it.
    let kerb = null, area = Infinity;
    for (const k of others) {
      const a = (k.b.max.x - k.b.min.x) * (k.b.max.z - k.b.min.z);
      if (a < area && k.b.max.y > top - 0.8 && k.b.max.y < top + 1.2 && k.b.min.x < b.min.x + 0.05 && k.b.max.x > b.max.x - 0.05 && k.b.min.z < b.min.z + 0.05 && k.b.max.z > b.max.z - 0.05) { kerb = k; area = a; }
    }
    const c = kerb && !Array.isArray(kerb.o.material) ? kerb.o.material.color.clone() : STONE.clone(), drop = THREE.MathUtils.clamp(Math.min(x, z) * 0.06, 0.1, 0.45);
    // A lawn or a road is no kerb: a basin in a garden is lined with stone.
    const hsl = c.getHSL({}); if (hsl.h > 0.17 && hsl.h < 0.45 && hsl.s > 0.12 || hsl.l < 0.12) c.copy(STONE);
    const open = [[b.min.x - 0.4, null], [b.max.x + 0.4, null], [null, b.min.z - 0.4], [null, b.max.z + 0.4]].map(([px, pz]) => {
      let n = 0;
      for (let i = 1; i <= 5; i++) { const qx = px ?? b.min.x + (x * i) / 6, qz = pz ?? b.min.z + (z * i) / 6; if (waters.some((u) => u !== w && Math.abs(u.b.max.y - top) < 0.3 && qx > u.b.min.x && qx < u.b.max.x && qz > u.b.min.z && qz < u.b.max.z)) n++; }
      return n > 2;
    });
    if (done.has(o.geometry)) o.geometry = o.geometry.clone();
    done.add(o.geometry);
    const p = o.geometry.attributes.position, edge = new Float32Array(p.count * 4), rim = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
      if (round) edge.set([v.x - (b.min.x + b.max.x) / 2, v.z - (b.min.z + b.max.z) / 2, x / 2, ROUND], i * 4);
      else edge.set([v.x - b.min.x, b.max.x - v.x, v.z - b.min.z, b.max.z - v.z].map((d, k) => d + (open[k] ? OPEN : 0)), i * 4);
      rim.set([c.r, c.g, c.b, drop], i * 4);
    }
    o.geometry.setAttribute('edge', new THREE.BufferAttribute(edge, 4));
    o.geometry.setAttribute('rim', new THREE.BufferAttribute(rim, 4));
  }
}
