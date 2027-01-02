import * as THREE from 'three';
import { patchPart } from '../surface.js';
import { GLSL_NOISE } from './load.js';
import { nightState } from '../helpers.js';
import { House } from './house.js';

// Materials of a building of our own time: painted panels, concrete, asphalt and curtain walls of glass. Colours
// come with the geometry (House's tint, or tintOf below); wear, joints and the bars of a glass wall are placed by
// position, in metres.
// The exposure opens at night, so the same lamps are drawn weaker then.
export const lampPower = { get value() { return nightState.on ? 0.34 : 1; } };
const lit = { box: { value: new THREE.Vector4(-1, 0, 0, 0) }, top: { value: 0 } };
export const lampsUnder = (half, z0, z1, floor, top) => { lit.box.value.set(half, z0, z1, floor); lit.top.value = top; };
const VERT = (s, more = '', body = '') => {
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 tint; varying vec3 vP, vNw, vT;\n${more}`)
    .replace('#include <project_vertex>', `#include <project_vertex>
  vec4 wq = vec4(transformed, 1.0); vec3 wn = objectNormal;
  #ifdef USE_INSTANCING
  wq = instanceMatrix * wq; wn = mat3(instanceMatrix) * (wn / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)));
  #endif
  vP = (modelMatrix * wq).xyz; vNw = normalize(mat3(modelMatrix) * wn); vT = tint;${body}`);
};
const make = (key, opt, pars, colour, { more = '', body = '', after = '', defines = {} } = {}) => {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.6, shadowSide: THREE.DoubleSide, ...opt }); m.userData.surface = 'real'; m.defines = { ...(m.defines || {}), ...defines };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uLit: lit.box, uLitH: lit.top, uLamp: lampPower, uNight: { get value() { return nightState.on ? 1 : 0; } } }); VERT(s, more, body);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP, vNw, vT; float gRough; uniform vec4 uLit; uniform float uLitH, uLamp, uNight; float gLit = 0.0;\n${GLSL_NOISE}\n${pars}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 p = vP, N = normalize(vNw); float px = length(fwidth(p)); gRough = roughness;\n${colour}\n}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = gRough;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ // Under a lit roof the lamps make up for the sky that cannot be seen: lit is its box, [half width, z from, z to, floor], and its height.
  vec2 e = smoothstep(vec2(0.0), vec2(26.0, 14.0), vec2(uLit.x - abs(vP.x), min(vP.z - uLit.y, uLit.z - vP.z))); float in1 = e.x * e.y * step(uLit.w - 0.2, vP.y) * step(vP.y, uLitH);
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.88, 0.72) * (0.75 + 0.55 * normalize(vNw).y) * in1 * 1.5 * uLamp; }
${after}`);
    patchPart(s);
  };
  m.customProgramCacheKey = () => `modern-${key}`; return m;
};
export function modernMaterials() {
  return {
    // Painted metal and moulded panels: clean, with a little dust and the streaks of the rains.
    panel: make('panel', { roughness: 0.5, envMapIntensity: 1.1 }, '', `
  float big = rF(p * 0.05), run = smoothstep(0.55, 0.85, rN(vec3(p.x * 0.9, p.y * 0.12, p.z * 0.9))) * (1.0 - abs(N.y));
  diffuseColor.rgb = vT * (0.95 + 0.08 * big) * (1.0 - 0.1 * run) * mix(vec3(1.0), vec3(0.95, 0.93, 0.88), smoothstep(0.5, 0.9, N.y) * big);`),
    // Fair-faced concrete: cast in lifts, stained below its ledges.
    concrete: make('concrete', { roughness: 0.92, envMapIntensity: 0.9 }, '', `
  float big = rF(p * 0.11), med = rF(p * 0.9), run = smoothstep(0.5, 0.8, rN(vec3(p.x * 1.1, p.y * 0.08, p.z * 1.1)) * 0.75 + big * 0.3) * (1.0 - abs(N.y));
  float lift = abs(fract(p.y / 1.2) - 0.5) * 1.2, jt = (1.0 - smoothstep(0.0, 0.02 + px, 0.6 - lift)) * (1.0 - abs(N.y)) * (1.0 - smoothstep(0.1, 0.4, px));
  diffuseColor.rgb = vT * (0.8 + 0.22 * big + 0.16 * med) * (1.0 - 0.32 * run) * (1.0 - 0.25 * jt);`),
    // An airfield's pavement: slabs six metres square, each its own grey, oil and rubber where aircraft stand.
    apron: make('apron', { roughness: 0.95, envMapIntensity: 0.7, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -8 }, '', `
  vec2 q = p.xz / 6.0, f = abs(fract(q) - 0.5) * 6.0; float jt = 1.0 - smoothstep(0.02, 0.05 + px, 3.0 - max(f.x, f.y)); float k = rH(vec3(floor(q), 3.0)), big = rF(vec3(p.xz * 0.013, 1.0)), med = rF(vec3(p.xz * 0.12, 5.0));
  float oil = smoothstep(0.62, 0.82, rF(vec3(p.xz * 0.05, 9.0)) * 0.7 + med * 0.35);
  diffuseColor.rgb = vT * (0.86 + 0.1 * k + 0.16 * (big - 0.5) + 0.12 * (med - 0.5)) * (1.0 - 0.28 * oil) * (1.0 - 0.35 * jt * (1.0 - smoothstep(0.4, 1.6, px)));`),
    asphalt: make('asphalt', { roughness: 0.93, envMapIntensity: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -16 }, '', `
  float big = rF(p * 0.06), g = rN(p * 14.0), med = rF(p * 0.5); g = mix(0.5, g, 1.0 - smoothstep(0.02, 0.12, px));
  diffuseColor.rgb = vT * (0.82 + 0.3 * big + 0.16 * (med - 0.5) + 0.3 * (g - 0.5));`),
    // Paving of sawn granite, 1.8 m by 0.9 m, scuffed and dusty.
    flags: make('flags', { roughness: 0.86, envMapIntensity: 0.8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -8 }, '', `
  vec2 s = vec2(1.8, 0.9), q = p.xz / s; q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = (0.5 - abs(fract(q) - 0.5)) * s; float e = min(f.x, f.y), jt = (1.0 - smoothstep(0.006, 0.018 + px, e)) * (1.0 - smoothstep(0.08, 0.5, px)), k = mix(0.5, rH(vec3(floor(q), 6.0)), 1.0 - smoothstep(0.4, 1.8, px)), sp = mix(0.5, rN(p * 40.0), 1.0 - smoothstep(0.006, 0.04, px)), dust = smoothstep(0.4, 0.75, rF(vec3(p.xz * 0.09, 2.0)));
  diffuseColor.rgb = mix(vT * (0.82 + 0.24 * k) * (0.92 + 0.16 * sp), vec3(0.4, 0.3, 0.21), dust * 0.3) * (1.0 - 0.45 * jt);`),
    // A polished floor of large tiles.
    floor: make('floor', { roughness: 0.3, envMapIntensity: 0.55 }, '', `
  vec2 q = p.xz / vec2(1.2, 1.2), f = abs(fract(q) - 0.5) * 1.2; float jt = (1.0 - smoothstep(0.004, 0.012 + px, 0.6 - max(f.x, f.y))) * (1.0 - smoothstep(0.05, 0.3, px)), k = mix(0.5, rH(vec3(floor(q), 2.0)), 1.0 - smoothstep(0.2, 1.0, px)), sp = mix(0.5, rN(p * 60.0), 1.0 - smoothstep(0.004, 0.03, px)); float band = step(0.86, fract(p.x / 17.0 + 0.43));
  diffuseColor.rgb = vT * (0.9 + 0.1 * k + 0.16 * (sp - 0.5)) * (1.0 - 0.3 * band) * (1.0 - 0.35 * jt); gRough = 0.22 + 0.12 * k;`),
    // Road paint, over either.
    paint: make('paint', { roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40 }, '', `
  diffuseColor.rgb = vT * (0.78 + 0.3 * rF(p * 0.8));`),
  };
}
// Plain dark glass over a lit room: it glows a little after dark.
export function darkGlass(color, opt = {}) { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.16, envMapIntensity: 0.9, emissive: '#ffcf94', ...opt }); m.userData.surface = 'real'; Object.defineProperty(m, 'emissiveIntensity', { get: () => (nightState.on ? 0.55 : 0), set() {} }); return m; }
// A wall of glass whose bars are drawn in the shader, so that they neither shimmer near nor vanish far off.
// uv runs in metres; bars every w by h, each `line` wide; clear: how much of what lies behind is seen (1: a solid
// dark wall with floors drawn in it at the heights `floors`, for blocks whose insides are not built).
export function glassWall({ key, w = 2.83, h = 2.5, line = 0.09, bar = '#cfd6d2', tone = '#5f8f86', clear = 0.75, jali = false }) {
  const c = (x) => { const k = new THREE.Color(x); return `vec3(${k.r.toFixed(4)}, ${k.g.toFixed(4)}, ${k.b.toFixed(4)})`; }, n = (x) => x.toFixed(3);
  return make(`glass-${key}`, { roughness: 0.08, metalness: 0, envMapIntensity: 1.15, side: THREE.DoubleSide, ...(clear < 1 ? { transparent: true, depthWrite: false } : {}) }, 'varying vec2 vG;', `
  vec2 fw = fwidth(vG) + 1e-5, d = abs(fract(vG / vec2(${n(w)}, ${n(h)}) + 0.5) - 0.5) * vec2(${n(w)}, ${n(h)}), hw = max(vec2(${n(line / 2)}), fw * 0.5);
  vec2 b2 = (1.0 - smoothstep(hw - fw * 0.5, hw + fw * 0.5, d)) * min(vec2(1.0), vec2(${n(line / 2)}) / hw); float bars = max(b2.x, b2.y);
  float k = rH(vec3(floor(vG / vec2(${n(w)}, ${n(h)}) + 0.5), 4.0));
  vec3 g = ${c(tone)} * (0.8 + 0.4 * k); float solid = ${clear < 1 ? n(1 - clear) : '1.0'};
  ${jali ? `{ // Pierced metal panels behind the panes: a net of small diamonds, in some bays only.
    vec2 cell = floor(vG / vec2(${n(w * 6)}, ${n(h)})); float on = 0.35 + 0.65 * step(0.4, rH(vec3(cell, 8.0))); vec2 q = vG * 2.2; q = vec2(q.x + q.y, q.x - q.y); vec2 e = abs(fract(q) - 0.5); float net = mix(smoothstep(0.22, 0.34, max(e.x, e.y)), 0.55, smoothstep(0.08, 0.3, fw.x)); g = mix(g, vec3(0.27, 0.245, 0.2), net * on * 0.7); }` : ''}
  diffuseColor = vec4(mix(g, ${c(bar)}, bars), max(solid, bars)); gRough = mix(0.07, 0.5, bars); gLit = (1.0 - bars) * step(0.35, k) * (0.4 + 0.6 * k);`, { after: `${clear < 1 ? '' : ' totalEmissiveRadiance += vec3(1.0, 0.76, 0.46) * 0.42 * gLit * uNight;'}`, more: 'attribute vec2 guv; varying vec2 vG;', body: ' vG = guv;' });
}
// An upright sheet of glass along a line of points [x, z] from y0 to y1.
export function glassSheet(line, y0, y1, m) {
  const p = [], n = [], g = [], t = [], ix = []; let s = 0;
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, k = p.length / 3; for (const [q, u] of [[a, s], [b, s + L]]) for (const y of [y0, y1]) { p.push(q[0], y, q[1]); n.push(nx, 0, nz); g.push(u, y - y0); t.push(1, 1, 1); } ix.push(k, k + 2, k + 3, k, k + 3, k + 1); s += L; }
  const q = new THREE.BufferGeometry(); for (const [k, v, c] of [['position', p, 3], ['normal', n, 3], ['guv', g, 2], ['tint', t, 3]]) q.setAttribute(k, new THREE.Float32BufferAttribute(v, c)); q.setIndex(ix);
  const o = new THREE.Mesh(q, m); o.receiveShadow = true; return o;
}
// A builder that lays true, unworn faces.
export class Modern extends House {
  constructor(tone = '#ffffff') { super(); this.worn = 0; this.c(tone); }
  // A flat sheet over a plan of [x, z] points at height y, facing up or down.
  sheet(pts, y, down = false) {
    const id = pts.map(([x, z]) => this.vert(new THREE.Vector3(x, y, z), new THREE.Vector3(0, down ? -1 : 1, 0))), f = THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), []);
    for (const [a, b, c] of f) { const [p, q, r] = [pts[a], pts[b], pts[c]], up = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) < 0; up === !down ? this.i.push(id[a], id[b], id[c]) : this.i.push(id[a], id[c], id[b]); } return this;
  }
  // A band running along a line of points, out: metres to its right as it goes, between two profiles [[out, y], ...].
  run(line, prof, closed = false) {
    const N = normals(line, closed), at = (i, [o, y]) => new THREE.Vector3(line[i][0] + N[i][0] * o, y, line[i][1] + N[i][1] * o), n = line.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) for (let j = 0; j + 1 < prof.length; j++) { const k = (i + 1) % n; this.quad(at(i, prof[j]), at(k, prof[j]), at(k, prof[j + 1]), at(i, prof[j + 1]), null, 0, 1); } return this;
  }
}
// Unit normals at the points of a line, to the right of its direction seen from above (x right, z down: outward for a
// plan that goes round from -x to +x along its +z side), lengthened at corners so that parallels stay parallel.
export function normals(line, closed = false) {
  const n = line.length; return line.map((q, i) => { const a = line[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = line[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], e = (u, v) => { const x = v[0] - u[0], z = v[1] - u[1], l = Math.hypot(x, z); return l < 1e-6 ? null : [-z / l, x / l]; }; const p = e(a, q) || e(q, b), r = e(q, b) || p, k = 1 + p[0] * r[0] + p[1] * r[1]; return [(p[0] + r[0]) / Math.max(k, 0.4), (p[1] + r[1]) / Math.max(k, 0.4)]; });
}
// Points along a smooth curve through pts, about `step` metres apart.
export function smooth(pts, step = 6, closed = false) { const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), closed, 'centripetal'), n = Math.max(2, Math.round(c.getLength() / step)), P = c.getSpacedPoints(n).map((v) => [v.x, v.z]); if (closed) P.pop(); return P; }
export const tintOf = (g, c) => { const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('tint', new THREE.BufferAttribute(a, 3)); return g; };
