import * as THREE from 'three';
import { loadTex, GLSL_NOISE } from './load.js';
import { waterTime, groundShade, SHADE_SPAN } from '../surface.js';

import { Group } from 'three';

// No blades of grass are drawn on this site: they cost more triangles than a whole monument.
export const grass = () => new Group();

// The ground of a site: turf, bare sandy soil and trodden paths, mixed by a plan drawn in metres on a
// canvas (red: path, green: bare soil, blue: stone paving), and the blades of grass near the viewer.
// centre: where the plan's middle lies; lush: how green the turf is kept (0 to 1).
// For a hill: geometry (slopes, below), rock (three colours of its beds, bare where it is steep), dry (how far
// the turf has gone to straw), wood (a colour: forest that closes over the slopes above some 12 m), bald (draws, like plan, where no blades of grass may stand) and scrub (how much of it lies under bushes, seen from far off).
export async function siteGround({ half, plan, res = 2048, centre = [0, 0], lush = 0, soilTint = '#ffffff', stone = '#ffffff', geometry = null, rock = null, dry = 0, scrub = 0, bald = null, wood = null }) {
  const c = document.createElement('canvas'); c.width = c.height = res;
  const x = c.getContext('2d'), k = res / (2 * half);
  x.fillStyle = '#000'; x.fillRect(0, 0, res, res);
  x.setTransform(k, 0, 0, k, res / 2, res / 2);
  x.globalCompositeOperation = 'lighter';
  plan(x);
  const mask = new THREE.CanvasTexture(c); mask.flipY = false; mask.colorSpace = THREE.NoColorSpace; mask.anisotropy = 8;
  const [turf, soil, soilN] = await Promise.all([loadTex('turf.webp', { colour: true }), loadTex('soil.webp', { colour: true }), loadTex('soil-n.webp')]);
  const U = { uWood: { value: new THREE.Vector4(...(wood ? new THREE.Color(wood).toArray() : [0, 0, 0]), wood ? 1 : 0) }, tMask: { value: mask }, tTurf: { value: turf }, tSoil: { value: soil }, tSoilN: { value: soilN }, uHalf: { value: half }, uMid: { value: new THREE.Vector2(...centre) }, uLush: { value: lush }, uSoil: { value: new THREE.Color(soilTint) }, uStone: { value: new THREE.Color(stone) }, sShadeMap: groundShade.map, sShadeBox: groundShade.box, sShadeOn: groundShade.on, uDry: { value: new THREE.Vector2(dry, scrub) }, uRock: { value: (rock || ['#000', '#000', '#000']).map((h) => new THREE.Color(h)) } };
  const m = new THREE.MeshStandardMaterial({ roughness: 1 }); if (geometry) m.defines = { HILL: 1 }; m.userData.surface = 'real';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec3 vNw;').replace('#include <project_vertex>', '#include <project_vertex>\n vP = (modelMatrix * vec4(transformed, 1.0)).xyz; vNw = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vP; uniform sampler2D tMask, tTurf, tSoil, tSoilN, sShadeMap; uniform vec4 sShadeBox; uniform float sShadeOn, uHalf, uLush; uniform vec2 uMid; uniform vec3 uSoil, uStone, uRock[3]; uniform vec2 uDry; uniform vec4 uWood; varying vec3 vNw; vec3 gN;
${GLSL_NOISE}`)
      .replace('#include <color_fragment>', `
  vec2 p = vP.xz; float px = length(fwidth(p)), near = 1.0 - smoothstep(0.02, 0.14, px);
  float e = (rN(vec3(p * 1.3, 1.0)) - 0.5) * 0.9 + (rN(vec3(p * 5.0, 2.0)) - 0.5) * 0.45, big = rF(vec3(p * 0.021, 4.0)), med = rF(vec3(p * 0.16, 8.0));
  vec2 pm = p - uMid; vec3 mk = texture2D(tMask, (pm + vec2(e, e * 0.7) * mix(0.8, 0.12, step(0.01, uLush))) / (2.0 * uHalf) + 0.5).rgb; float ins = step(max(abs(pm.x), abs(pm.y)), uHalf - 1.0); mk *= ins;
  float path = smoothstep(0.35, 0.65, mk.r + e * 0.25), bare = smoothstep(0.42, 0.72, mk.g + (med - 0.5) * 0.9 + e * 0.12), pave = smoothstep(0.4, 0.6, mk.b);
  bare = max(bare, smoothstep(0.66, 0.8, med * 0.7 + big * 0.4) * 0.8 * (1.0 - uLush));
  mat2 ro = mat2(0.8, 0.6, -0.6, 0.8);
  vec3 t1 = texture2D(tTurf, p * 0.31).rgb, t2 = texture2D(tTurf, ro * p * 0.083).rgb, s1 = texture2D(tSoil, p * 0.36).rgb, s2 = texture2D(tSoil, ro * p * 0.09).rgb;
  float tl = dot(t1 * 0.6 + t2 * 0.4, vec3(0.333)) / 0.058, sl = dot(s1 * 0.6 + s2 * 0.4, vec3(0.333)) / 0.05;
  vec3 green = mix(vec3(0.105, 0.128, 0.032), vec3(0.2, 0.19, 0.068), smoothstep(0.3, 0.72, big * 0.6 + med * 0.4)); 
  green *= mix(1.0, clamp(tl, 0.3, 2.0), 0.75);
  vec3 sand = mix(vec3(0.36, 0.265, 0.17), vec3(0.45, 0.35, 0.235), med) * mix(1.0, clamp(sl, 0.4, 1.7), 0.42);
  // Beyond the park, fields and scrub in broad patches.
  green = mix(green, vec3(0.085, 0.125, 0.03) * mix(1.0, clamp(tl, 0.5, 1.6), 0.6) * (0.85 + 0.3 * med), uLush * ins); sand *= uSoil;
  #ifdef HILL
  { float tuft = rN(vec3(p * 0.9, 5.0)) * 0.55 + rN(vec3(p * 2.7, 7.0)) * 0.45, st = rF(vec3(p * 0.05, 9.0)); vec3 straw = mix(vec3(0.2, 0.135, 0.062), vec3(0.34, 0.245, 0.115), clamp(st * 0.7 + tuft * 0.6 - 0.15, 0.0, 1.0)) * mix(1.0, clamp(tl, 0.3, 2.0), 0.95) * (0.42 + 0.72 * tuft); straw = mix(straw, sand * 0.6, smoothstep(0.58, 0.75, st + tuft * 0.2) * 0.5);
    green = mix(green, straw, uDry.x * mix(1.0, smoothstep(0.62, 0.42, med * 0.6 + tuft * 0.35), 0.45)); }
  { float sc = rN(vec3(p * 0.21, 3.0)) * 0.55 + rN(vec3(p * 0.63, 6.0)) * 0.45, far = smoothstep(0.05, 0.5, px), hi = rN(vec3(p * 0.021, 2.0)); green = mix(green, vec3(0.05, 0.055, 0.02) * (0.6 + sc), uDry.y * far * smoothstep(0.52, 0.66, sc + (hi - 0.5) * 0.45) * 0.85); }
  #endif
  float dist = length(pm); vec3 field = mix(green * 0.9, mix(sand * 0.75, vec3(0.2, 0.2, 0.07), 0.5), smoothstep(0.35, 0.7, rF(vec3(p * 0.006, 2.0))));
  green = mix(green, field, smoothstep(uHalf * 0.8, uHalf * 1.3, dist));
  vec3 c = mix(green, sand * 0.86, bare); c = mix(c, sand * 1.04, path);
  // Laterite and sandstone flags.
  vec2 fl = p / vec2(0.9, 0.6); fl.x += 0.5 * mod(floor(fl.y), 2.0); vec2 ff = fract(fl); float jt = 1.0 - smoothstep(0.02, 0.06, min(min(ff.x, 1.0 - ff.x) * 0.9, min(ff.y, 1.0 - ff.y) * 0.6) + e * 0.02), th = rH(vec3(floor(fl), 2.0));
  vec3 flag = mix(vec3(0.27, 0.2, 0.15), vec3(0.36, 0.29, 0.22), th) * (0.75 + 0.5 * med) * mix(1.0, clamp(sl, 0.5, 1.5), 0.35) * uStone; flag = mix(flag, mix(green, sand, 0.6) * 0.7 * uStone, jt * near);
  c = mix(c, flag, pave);
  #ifdef HILL
  // Bare rock where the ground is steep: beds of it one over another, broken and stained.
  vec3 Ng = normalize(vNw); float cy = p.y, wv = rF(vec3(p * 0.03, 1.0)) * 5.0, bed = rN(vec3(p.x * 0.05, vP.y * 0.8 + wv, p.y * 0.05)), be2 = rN(vec3(p.x * 0.16, vP.y * 3.1 + wv * 3.0, p.y * 0.16)), lump = rF(vP * vec3(0.35, 0.8, 0.35)), grit = rN(vP * 7.0);
  float steep = smoothstep(0.2, 0.36, 1.0 - Ng.y + (lump - 0.5) * 0.24) * (1.0 - pave) * (1.0 - path);
  vec3 rk = mix(mix(uRock[0], uRock[1], smoothstep(0.3, 0.7, bed * 0.6 + lump * 0.4)), uRock[2], smoothstep(0.55, 0.8, rF(vP * 0.09 + 5.0) * 0.7 + be2 * 0.35)); rk *= (0.62 + 0.6 * be2) * (0.72 + 0.5 * lump) * (0.86 + 0.28 * grit);
  rk *= 0.45 + 0.75 * smoothstep(0.3, 0.62, rF(vP * vec3(0.22, 0.12, 0.22) + 9.0)); rk *= 1.0 - 0.6 * smoothstep(0.52, 0.8, rN(vec3(p.x * 0.7, vP.y * 0.06, p.y * 0.7)) * 0.7 + lump * 0.35) * smoothstep(0.35, 0.8, 1.0 - Ng.y); rk = mix(rk, green * 0.8, smoothstep(0.6, 0.72, lump + Ng.y * 0.25 - 0.12) * 0.6);
  c = mix(c, rk, steep); { float crown = rN(vec3(p * 0.16, vP.y * 0.16)) * 0.6 + rN(vec3(p * 0.42, vP.y * 0.42 + 4.0)) * 0.4, gap = smoothstep(0.62, 0.78, rF(vP * 0.011 + 3.0) + (crown - 0.5) * 0.3); c = mix(c, uWood.rgb * (0.35 + 1.25 * crown) * (0.8 + 0.4 * rF(vP * 0.02)), uWood.a * smoothstep(5.0, 34.0, vP.y + (crown - 0.5) * 22.0) * (1.0 - 0.7 * gap)); } c = mix(c, uStone * vec3(0.3, 0.25, 0.2) * (0.6 + 0.7 * grit), 0.0);
  #else
  float steep = 0.0;
  #endif
  if (sShadeOn > 0.5 && vP.y > -0.5) { vec2 su = vec2((p.x - sShadeBox.x) / sShadeBox.z, 1.0 - (p.y - sShadeBox.y) / sShadeBox.w); if (su.x > 0.0 && su.x < 1.0 && su.y > 0.0 && su.y < 1.0) c *= 1.0 - 0.45 * smoothstep(0.03, 0.4, max(textureLod(sShadeMap, su, 3.0).r, 0.7 * textureLod(sShadeMap, su, 5.0).r)); }
  diffuseColor.rgb = c;
  vec3 sn = texture2D(tSoilN, p * 0.36).rgb * 2.0 - 1.0; float g = (1.0 - max(path, max(bare, pave)));
  gN = normalize(vec3(sn.x * 0.9, 1.0, -sn.y * 0.9) + vec3(e * 0.25, 0.0, -e * 0.2) * g);
  gN = normalize(mix(vec3(0, 1, 0), gN, near * 0.85 + 0.1));
  #ifdef HILL
  { float H = (be2 * 0.35 + bed * 0.6 + lump * 1.1 + rF(vP * vec3(0.16, 0.05, 0.16)) * 2.2) * steep, k = 1.0 - smoothstep(0.1, 1.2, px); vec3 sx = dFdx(vP), sy = dFdy(vP), r1 = cross(sy, Ng), r2 = cross(Ng, sx); float det = dot(sx, r1); vec3 gr = sign(det) * (dFdx(H) * r1 + dFdy(H) * r2);
    vec3 nb = normalize(abs(det) * Ng - gr * k + Ng * 1e-7); gN = normalize(mix(normalize(Ng + (gN - vec3(0, 1, 0)) * 0.8), nb, steep)); }
  #endif`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directSpecular *= 0.2; reflectedLight.indirectSpecular *= 0.4;');
  };
  let blades = mask; if (bald) { const c2 = document.createElement('canvas'); c2.width = c2.height = res; const q = c2.getContext('2d'); q.drawImage(c, 0, 0); q.setTransform(k, 0, 0, k, res / 2, res / 2); q.fillStyle = q.strokeStyle = '#0000ff'; bald(q); blades = new THREE.CanvasTexture(c2); blades.flipY = false; blades.colorSpace = THREE.NoColorSpace; }
  if (geometry) { const o = new THREE.Mesh(geometry, m); o.receiveShadow = o.castShadow = true; o.userData.dressing = true; return { mesh: o, mask: blades, half, centre, lush }; }
  const rings = [0, half * 0.5, half, half * 2, half * 5, half * 14, half * 45], N = 96, pos = [0, 0, 0], idx = [];
  for (let r = 1; r < rings.length; r++) for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; pos.push(Math.cos(a) * rings[r], 0, Math.sin(a) * rings[r]); }
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; idx.push(0, 1 + j, 1 + i); for (let r = 1; r + 1 < rings.length; r++) { const a = 1 + (r - 1) * N, b = a + N; idx.push(a + i, a + j, b + i, a + j, b + j, b + i); } }
  for (let i = 0; i < pos.length; i += 3) { pos[i] += centre[0]; pos[i + 2] += centre[1]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.userData.dressing = true; o.userData.openLand = { half, centre };
  Object.assign(m, { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 8 });
  return { mesh: o, mask, half, centre, lush };
}

// A sheet of ground for a hill: nu by nv cells laid out by at(u, v) → [x, z] (u, v from 0 to 1), raised to fn(x, z).
export function slopes(nu, nv, at, fn, e = 0.6) {
  const pos = new Float32Array((nu + 1) * (nv + 1) * 3), nor = new Float32Array(pos.length), idx = []; let k = 0;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k += 3) { const [x, z] = at(i / nu, j / nv), w = Math.max(e, Math.hypot(x, z) * 0.004), a = fn(x + w, z) - fn(x - w, z), b = fn(x, z + w) - fn(x, z - w), l = Math.hypot(a, b, 2 * w); pos.set([x, fn(x, z), z], k); nor.set([-a / l, 2 * w / l, -b / l], k); }
  const P = (q) => [pos[q * 3], pos[q * 3 + 2]], m = (nv >> 1) * (nu + 1), a = P(m), b = P(m + 1), c = P(m + nu + 1), flip = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i, r = q + nu + 1; flip ? idx.push(q, r, q + 1, q + 1, r, r + 1) : idx.push(q, q + 1, r, q + 1, r + 1, r); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}

