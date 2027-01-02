// The city round a monument, out to the haze: houses wall to wall in lanes, or thinned out among
// trees, by the kind of place (js/places.js). Each is a box without a floor, ten triangles; its
// windows, plasters, floor lines and flat roof are drawn in the shader, and past the first streets one
// box is a whole terrace, its houses told apart by their plaster.
import * as THREE from 'three';
import { nightState, rng } from '../helpers.js';
import { detail } from '../detail.js';
import { patchPart } from '../surface.js';
import { standAside } from './sight.js';

// built: the share of the land under houses; floors: least and most; tower: the share of plots with a
// tower, and its floors; trees: the share of the open country's trees that stand between them;
// pitched: sheet-iron roofs, drawn in their colour, for the hills.
export const TOWNS = {
  old: { built: 0.97, floors: [2, 5], tower: 0.004, high: [6, 9], trees: 0.1 },
  metro: { built: 0.93, floors: [3, 8], tower: 0.05, high: [11, 24], trees: 0.14 },
  leafy: { built: 0.44, floors: [2, 6], tower: 0.012, high: [9, 16], trees: 0.95 },
  town: { built: 0.42, floors: [1, 3], tower: 0, high: [4, 5], trees: 0.75 },
  hill: { built: 0.52, floors: [1, 4], tower: 0, high: [4, 5], trees: 0.75, pitched: true },
};

// One plot is about a tenth of its distance across (a sixth on phones), so as many stand in each
// ring, and the count hardly depends on how far the haze lies.
export function skyline(T, { center, near, far, at, noise, rand, green, paint }) {
  const k = detail.low ? 0.17 : 0.1, first = Math.max(13, near * k), R = rng(Math.floor(rand() * 1e6)), list = [], taken = new Set();
  const ring = (d) => Math.max(0, Math.floor(Math.log2(Math.max(d, near) / near) + 1e-9)), bands = ring(far * 0.9999) + 1;
  for (let b = 0; b < bands; b++) {
    const p = first * 2 ** b, d0 = near * 2 ** b, d1 = Math.min(far, d0 * 2), n = Math.ceil(d1 / p);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
      const x = center.x + (i + 0.5) * p, z = center.z + (j + 0.5) * p, d = Math.hypot(x - center.x, z - center.z);
      if (d < d0 || d >= d1 || (green && green(x - center.x, z - center.z))) continue;
      // Neighbourhoods: the thinner the town, the fewer the patches of the plain it covers.
      const q = noise(x / (near * 0.9), z / (near * 0.9), 3) * 0.6 + noise(x / (near * 0.35), z / (near * 0.35), 4) * 0.4;
      if (q > 0.24 + 0.52 * T.built && R() > (T.built - 0.5) * 1.9) continue;
      // A green place has its trees first, and its houses behind them.
      if (T.built < 0.6 && !T.pitched && R() < 1.1 - (d / near - 1) * 1.1) continue;
      // An open square or a broken plot now and then, and a wide road every so often.
      if (R() < 0.05 || (i * (2 ** b)) % 9 === 0 && b < 2 && T.built > 0.6) continue;
      const turn = R() < 0.5, w = p * (0.84 + R() * 0.12), e = p * (0.6 + R() * 0.28), h = p * 0.42;
      const c = at(x, z); if (!c) continue;
      const corners = [[h, h], [-h, h], [h, -h], [-h, -h]].map(([a, f]) => at(x + a, z + f));
      if (corners.some((g) => !g)) continue;
      const low = Math.min(c.y, ...corners.map((g) => g.y)), top = Math.max(c.y, ...corners.map((g) => g.y));
      if (top - low > (T.pitched ? 14 : 9)) continue;
      // Near the monument nothing overtops it: no towers, and five floors at most.
      const tower = d > Math.max(420, near * 1.8) && R() < T.tower, [f0, f1] = tower ? T.high : [T.floors[0], d < 300 ? Math.min(5, T.floors[1]) : T.floors[1]], floors = Math.round(f0 + (f1 - f0) * Math.pow(R(), 1.5));
      const side = tower ? Math.min(w, 24) : w;
      list.push([x, low - 0.3, z, turn ? side : Math.min(e, side), top - low + floors * 3.2 + 0.9, turn ? Math.min(e, side) : side, (R() - 0.5) * 0.09]);
      taken.add(`${b},${i},${j}`);
    }
  }
  const taker = (x, z) => {
    const b = ring(Math.hypot(x - center.x, z - center.z));
    // The plot itself, and those a crown would reach into where the rings meet.
    for (const c of [b - 1, b, b + 1]) { const p = first * 2 ** c; if (c >= 0 && taken.has(`${c},${Math.floor((x - center.x) / p)},${Math.floor((z - center.z) / p)}`)) return true; }
    return false;
  };
  return { mesh: list.length ? houses(list, T, paint) : null, taken: taker, count: list.length };
}

let box = null;
const mats = {};
function houses(list, T, paint) {
  if (!box) {
    box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    // Without its floor: the fourth of the box's six faces.
    const ix = [...box.index.array]; ix.splice(18, 6); box.setIndex(ix); box.clearGroups();
  }
  const key = T.pitched ? 'hill' : 'flat', m = mats[key] || (mats[key] = material(T.pitched));
  const o = new THREE.InstancedMesh(box, m, list.length), q = new THREE.Object3D();
  list.forEach(([x, y, z, w, h, d, ry], i) => { q.position.set(x, y, z); q.scale.set(w, h, d); q.rotation.set(0, ry, 0); q.updateMatrix(); o.setMatrixAt(i, q.matrix); });
  o.frustumCulled = false; o.userData.dressing = o.userData.noAO = true;
  o.onBeforeRender = () => { m.userData.night.value = nightState.on ? 1 : 0; m.userData.paint.value.set(...(paint || [0, 0, 0]), paint ? 0.8 : 0); };
  return o;
}

function material(pitched) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92, envMapIntensity: 0.8 });
  m.userData.surface = 'none'; m.userData.night = { value: 0 }; m.userData.paint = { value: new THREE.Vector4() };
  m.customProgramCacheKey = () => `skyline${pitched ? 1 : 0}`;
  m.onBeforeCompile = (s) => {
    s.uniforms.uNight = m.userData.night; s.uniforms.uPaint = m.userData.paint;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL, vN, vZ; varying float vId;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  vZ = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  vL = position * vZ; vN = normal; vId = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);`);
    standAside(s, '(modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz', 'length(instanceMatrix[1].xyz)');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vL, vN, vZ; varying float vId; uniform float uNight; uniform vec4 uPaint; float lit = 0.0;
float h1(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1)) + vId * 57.0) * 4758.5453); }
// Indian town plasters: limewash, cream, ochre, and now and then blue, pink or green; much of it grey with rain.
vec3 plaster(float h) { return h < 0.34 ? vec3(0.58, 0.52, 0.43) : h < 0.58 ? vec3(0.55, 0.43, 0.28) : h < 0.78 ? vec3(0.42, 0.39, 0.35) : h < 0.87 ? vec3(0.46, 0.27, 0.17) : h < 0.92 ? vec3(0.34, 0.42, 0.44) : h < 0.96 ? vec3(0.52, 0.37, 0.32) : vec3(0.42, 0.45, 0.32); }`)
      .replace('#include <map_fragment>', `
  // The box cut into houses some nine metres wide.
  vec2 n = max(vec2(1.0), floor(vZ.xz / 9.5 + 0.5)), cell = clamp(floor((vL.xz / vZ.xz + 0.5) * n), vec2(0.0), n - 1.0), sz = vZ.xz / n;
  vec2 c = (vL.xz + vZ.xz * 0.5) - cell * sz;
  float id = h1(cell), aa = length(fwidth(vL));
  vec3 wall = mix(plaster(id), uPaint.rgb, step(h1(cell + 29.0), uPaint.a)) * (0.62 + 0.3 * h1(cell + 7.0));
  if (vN.y > 0.5) {
    // The flat roof: screed gone dark with rain, a parapet round it, a stair cabin and a tank.
    vec2 e = min(c, sz - c); float par = 1.0 - smoothstep(0.35, 0.35 + aa, min(e.x, e.y));
    ${pitched ? 'vec3 iron = id < 0.45 ? vec3(0.3, 0.09, 0.06) : id < 0.7 ? vec3(0.1, 0.2, 0.3) : id < 0.85 ? vec3(0.12, 0.24, 0.15) : vec3(0.32); float ridge = abs(c.y / sz.y - 0.5); vec3 roof = iron * (c.y > sz.y * 0.5 ? 1.12 : 0.72) * (0.92 + 0.08 * step(0.5, fract(c.x * 1.2))) * mix(1.0, 1.25, step(ridge, 0.03)); par = 0.0;' : `vec3 roof = mix(vec3(0.3, 0.28, 0.25), vec3(0.5, 0.45, 0.38), h1(cell + 3.0));
    vec2 cab = c - sz * (0.25 + 0.5 * vec2(h1(cell + 11.0), h1(cell + 13.0)));
    roof = mix(roof, roof * 0.45, step(abs(cab.x - 0.7), 1.7) * step(abs(cab.y + 0.6), 1.9) * step(0.45, id)); roof = mix(roof, wall * 1.05, step(abs(cab.x), 1.4) * step(abs(cab.y), 1.6) * step(0.45, id));
    vec2 tk = c - sz * (0.2 + 0.6 * vec2(h1(cell + 17.0), h1(cell + 19.0))); roof = mix(roof, vec3(0.03), step(length(tk), 0.75) * step(0.35, h1(cell + 23.0)));`}
    diffuseColor.rgb = mix(roof, wall, par);
  } else {
    float u = abs(vN.x) > 0.5 ? c.y : c.x, wd = abs(vN.x) > 0.5 ? sz.y : sz.x, top = vZ.y - 0.9, y = top - vL.y, fl = floor(y / 3.2), v = 3.2 - (y - fl * 3.2);
    float bays = max(1.0, floor(wd / 2.7)), bw = wd / bays, bay = floor(u / bw), bu = abs(u - (bay + 0.5) * bw);
    float hid = smoothstep(0.7, 2.2, aa), r = h1(cell + vec2(bay + vN.x * 3.0, fl) * 1.7 + vN.z * 5.0);
    float win = step(bu, 0.58) * step(0.9, v) * step(v, 2.35) * step(0.0, y) * step(r, 0.86);
    float shade = step(bu, 0.85) * step(2.35, v) * step(v, 2.75) * step(0.0, y);
    wall *= 1.0 - 0.28 * smoothstep(0.35, 0.0, abs(v - 0.1)) * step(0.0, y);
    // Streaks under the parapet, and dirt at the foot.
    wall *= 1.0 - 0.3 * smoothstep(2.5, 0.0, vZ.y - vL.y) * h1(vec2(floor(u * 1.6), 2.0)); wall *= mix(0.72, 1.0, smoothstep(0.0, 5.0, vL.y));
    wall = mix(wall, wall * 0.5, shade * (1.0 - hid));
    diffuseColor.rgb = mix(wall, vec3(0.05, 0.055, 0.06), mix(win, 0.2, hid) * 0.9);
    lit = mix(win * step(r, 0.3), 0.06, hid) * uNight;
  }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vec3(1.0, 0.62, 0.28) * lit * 0.85;');
    patchPart(s);
  };
  return m;
}
