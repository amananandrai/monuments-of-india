import * as THREE from 'three';
import { patchPart } from '../surface.js';
import { loadLayers, loadBin, GLSL_NOISE } from './load.js';
import { Masonry } from './masonry.js';
import { RELIEF as C } from './stone.js';
import { rng } from '../helpers.js';
import { detail } from '../detail.js';

// The painted towers of the Tamil country: storeys of brick and plaster, each with its mouldings,
// pilasters, curved eaves and ledges, peopled with coloured stucco figures (tools/bake/deities.js),
// under a barrel-vaulted crown. In another finish, the gilded vimanas over the shrines.
//
// Paint: a surface (Painted) carries its colour in `tint`; an instanced piece names five paints per
// vertex in `pw` (first, second, gold, dark; what is left over is the third) and brings its own first,
// second and third colour with each copy.
const PARS = /* glsl */ `
varying vec3 vP; varying vec3 vNw; varying vec2 vRuv; varying vec3 vRl; varying float vCav; varying vec3 vA, vB, vC; varying vec4 vPw;
uniform highp sampler2DArray tRel;
${GLSL_NOISE}
vec3 gN; float gCav, gRough;
`;
const BODY = /* glsl */ `
{
  vec3 p = vP, N = normalize(vNw) * (gl_FrontFacing ? 1.0 : -1.0), V = normalize(cameraPosition - p), n = N;
  vec3 T = abs(N.y) > 0.95 ? vec3(1, 0, 0) : normalize(cross(vec3(0, 1, 0), N)), B = cross(N, T);
  float px = length(fwidth(p)), near = 1.0 - smoothstep(0.008, 0.04, px), mid = 1.0 - smoothstep(0.05, 0.3, px);
  float cav = 1.0, L = floor(vRl.x + 0.5) - 1.0; vec3 c;
  #ifdef PIECE
  float rest = clamp(1.0 - vPw.x - vPw.y - vPw.z - vPw.w, 0.0, 1.0);
  #ifdef PLAIN
  c = vA * vPw.x + vB * vPw.y + mix(vA, vC, 0.5) * vPw.z + vA * 0.42 * vPw.w + vC * rest;
  #else
  c = vA * vPw.x + vB * vPw.y + vec3(0.66, 0.4, 0.07) * vPw.z + vec3(0.022, 0.017, 0.02) * vPw.w + vC * rest;
  #endif
  cav = min(1.0, vCav * 1.16);
  #else
  c = vA;
  #endif
  #ifdef MURAL
  { // Murals on lime plaster: figures in cream, green and ochre on red earth, outlined in black, long faded.
    vec3 r = texture(tRel, vec3(vRuv, L)).rgb; float lo = textureLod(tRel, vec3(vRuv, L), 3.5).b, k = floor(vRuv.x * 12.0), q = rH(vec3(k, floor(vRl.y * 91.0), 4.0)), f = smoothstep(0.36, 0.44, r.b), e = smoothstep(0.1, 0.3, length(r.xy * 2.0 - 1.0)) * f;
    vec3 fig = q < 0.4 ? vec3(0.62, 0.5, 0.31) : q < 0.6 ? vec3(0.2, 0.29, 0.17) : q < 0.8 ? vec3(0.55, 0.3, 0.09) : vec3(0.55, 0.42, 0.33);
    c = mix(vA, fig * (0.75 + 0.5 * r.b), f); c = mix(c, vec3(0.045, 0.03, 0.025), e * 0.75);
    float bd = max(smoothstep(0.93, 0.95, vRuv.y), smoothstep(0.07, 0.05, vRuv.y)); c = mix(c, vec3(0.6, 0.47, 0.26), bd);
    float lost = smoothstep(0.62, 0.74, rF(p * 1.7 + 5.0) * 0.7 + rN(p * 6.0) * 0.3); c = mix(c, vec3(0.42, 0.37, 0.3), lost * 0.85); L = -1.0;
  }
  #endif
  if (L >= 0.0) {
    vec3 r = texture(tRel, vec3(vRuv, L)).rgb; float lo = textureLod(tRel, vec3(vRuv, L), 4.0).b;
    n = normalize(T * (r.x * 2.0 - 1.0) * vRl.z / vRl.y * 7.0 + B * (r.y * 2.0 - 1.0) * vRl.z / vRl.y * 7.0 + N);
    cav = clamp(0.62 + 0.45 * r.b + 1.0 * (r.b - lo), 0.25, 1.1);
    c = mix(c * vec3(0.5, 0.42, 0.42), c * 1.12, smoothstep(0.25, 0.62, r.b)); // hollows picked out darker
  }
  float big = rF(p * 0.12), med = rF(p * 0.8 + 3.0), fine = rN(p * 13.0), up = smoothstep(0.35, 0.9, N.y), wall = 1.0 - abs(N.y);
  #ifdef GOLD
  c = vec3(0.86, 0.56, 0.17) * (0.86 + 0.2 * med) * mix(0.55, 1.0, cav); c = mix(c, c * vec3(0.55, 0.42, 0.3), smoothstep(0.6, 0.8, med) * 0.4);
  gRough = 0.3 + 0.2 * fine * near + 0.15 * med;
  #else
  // Years of sun, dust and monsoon since the last repainting.
  float lum = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(c, vec3(lum) * vec3(1.05, 1.0, 0.9) + 0.03, 0.05 + 0.14 * big);
  c *= 0.84 + 0.2 * med;
  #ifdef PLAIN
  c = mix(c, c * vec3(0.5, 0.45, 0.4), smoothstep(0.5, 0.72, big * 0.6 + med * 0.45) * 0.6); c *= 0.8 + 0.2 * fine;
  #endif
  float run = smoothstep(0.5, 0.78, rN(vec3(p.x * 2.6, p.y * 0.14, p.z * 2.6)) * 0.7 + med * 0.35) * wall;
  c = mix(c, c * vec3(0.42, 0.38, 0.34), clamp(run * 0.55 + up * (0.35 + 0.45 * med), 0.0, 0.75));
  c = mix(c, vec3(0.42, 0.37, 0.3), smoothstep(0.7, 0.78, rN(p * 5.0) * 0.6 + fine * 0.35) * 0.4 * near);
  c *= mix(vec3(0.32, 0.27, 0.27), vec3(1.0), clamp(cav, 0.0, 1.0));
  gRough = 0.62 + 0.2 * med + 0.15 * up;
  #endif
  if (dot(n, V) < 0.02) n = normalize(n + V * (0.02 - dot(n, V)));
  diffuseColor.rgb = c; gN = n; gCav = clamp(cav, 0.0, 1.0) * mix(1.0, 0.5, smoothstep(0.3, 0.95, -N.y));
}`;
export async function paintedMaterials() {
  const variants = [[0, 0, 0], [0, 0, 1], [1, 0, 0], [1, 0, 1], [0, 1, 0], [0, 1, 1], [0, 2, 0]]; // (plain 2: murals)
  const rel = await loadLayers('reliefs.webp', 1024, 512, 8), out = {};
  for (const [gold, plain, piece] of variants) { // painted, gilt, and plain: limewash or bare brick, long weathered
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: gold ? 0.95 : 0, envMapIntensity: gold ? 1.5 : 1.15, shadowSide: THREE.DoubleSide });
    m.userData.surface = 'real'; m.defines = { ...(piece ? { PIECE: 1 } : {}), ...(gold ? { GOLD: 1 } : {}), ...(plain === 1 ? { PLAIN: 1 } : plain ? { MURAL: 1 } : {}) };
    m.onBeforeCompile = (s) => {
      s.uniforms.tRel = { value: rel };
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 rl, tint, iA, iB, iC; attribute vec2 ruv; attribute vec4 pw; attribute float cav;
varying vec3 vP; varying vec3 vNw; varying vec2 vRuv; varying vec3 vRl; varying float vCav; varying vec3 vA, vB, vC; varying vec4 vPw;`)
        .replace('#include <project_vertex>', `#include <project_vertex>
  vec4 wq = vec4(transformed, 1.0); vec3 wn = objectNormal;
  #ifdef USE_INSTANCING
  wq = instanceMatrix * wq; wn = mat3(instanceMatrix) * (wn / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)));
  #endif
  vP = (modelMatrix * wq).xyz; vNw = normalize(mat3(modelMatrix) * wn); vRuv = ruv; vCav = cav; vPw = pw;
  #ifdef PIECE
  vA = iA; vB = iB; vC = iC; vRl = vec3(0.0, 1.0, 0.0);
  #else
  vA = tint; vB = vC = vec3(0.0); vRl = rl;
  #endif`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + PARS).replace('#include <color_fragment>', '#include <color_fragment>\n' + BODY)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = gRough;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);')
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.indirectDiffuse *= gCav; reflectedLight.indirectSpecular *= gCav; reflectedLight.directDiffuse *= mix(0.6, 1.0, gCav);');
      patchPart(s);
    };
    m.customProgramCacheKey = () => `stucco${gold}${piece}${plain}`;
    out[(gold ? 'gold' : plain === 2 ? 'mural' : plain ? 'plain' : 'paint') + (piece ? 'Piece' : '')] = m;
  }
  return out;
}
// Masonry that is painted as it is laid: set `ink` before each part.
export class Painted extends Masonry {
  constructor(worn = 0.03) { super(worn); this.t = []; this.ink = new THREE.Color('#fff'); }
  colour(c) { this.ink = new THREE.Color(c); return this; }
  vert(...a) { this.t.push(this.ink.r, this.ink.g, this.ink.b); return super.vert(...a); }
  geometry() { const g = super.geometry(); g.setAttribute('tint', new THREE.Float32BufferAttribute(this.t, 3)); return g; }
}

/* ---------- the small pieces ---------- */
const CLASS = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [0, 0, 0, 0]];
function piece(list) { // [[geometry, paint], ...] as one
  const p = [], n = [], w = [], idx = [];
  for (const [g0, k] of list) { const g = g0, b = p.length / 3, P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { p.push(P.getX(i), P.getY(i), P.getZ(i)); n.push(N.getX(i), N.getY(i), N.getZ(i)); w.push(...CLASS[k]); } for (const i of g.index.array) idx.push(b + i); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); o.setAttribute('pw', new THREE.Float32BufferAttribute(w, 4)); o.setAttribute('cav', new THREE.Float32BufferAttribute(new Array(p.length / 3).fill(0.86), 1)); o.setIndex(idx); return o;
}
const B = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
const T = (pts, seg = 8, ph = 0) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-3), y)), seg, ph); return g; };
function pieces(low) {
  const s = low ? 6 : 10, th = Math.PI * 1.36, ring = (R, r, z, seg = low ? 8 : 12) => new THREE.TorusGeometry(R, r, low ? 3 : 4, seg, th).rotateZ(Math.PI / 2 - th / 2).translate(0, R * 0.72, z);
  return {
    // A colonnette, 1 high: base, shaft, cushion and capital.
    pilaster: piece([[B(0.2, 0.09, 0.16), 1], [T([[0.075, 0.09], [0.066, 0.7], [0.1, 0.73], [0.066, 0.77], [0.05, 0.8], [0.115, 0.86], [0.115, 0.89]], 8), 0], [B(0.26, 0.05, 0.2, 0, 0.89), 1], [B(0.34, 0.06, 0.18, 0, 0.94), 2]]),
    // A kudu: the horseshoe window that rides on an eave, a face looking out; 1 to its shoulder.
    kudu: piece([[ring(0.5, 0.13, 0.02), 0], ...(low ? [] : [[ring(0.36, 0.05, 0.1), 2]]), [new THREE.CircleGeometry(0.42, low ? 8 : 12).translate(0, 0.36, 0.0), 3], [new THREE.SphereGeometry(0.2, low ? 5 : 7, low ? 3 : 5).scale(1, 1.15, 0.7).translate(0, 0.34, 0.06), 1], [new THREE.ConeGeometry(0.16, 0.34, 5).translate(0, 1.08, 0.02), 2]]),
    // A kuta: the little square pavilion under a dome that marks a corner; 1 high to the dome.
    kuta: piece([[B(0.8, 0.1, 0.8), 1], [B(0.6, 0.4, 0.6, 0, 0.1), 0], [B(0.86, 0.09, 0.86, 0, 0.5), 1], [T([[0.32, 0.59], [0.32, 0.64], [0.5, 0.72], [0.52, 0.8], [0.44, 0.95], [0.26, 1.08], [0.08, 1.15]], low ? 8 : 12), 4], [T([[0.1, 1.13], [0.12, 1.2], [0.04, 1.26], [0.08, 1.32], [0.0, 1.46]], 6), 2], ...(low ? [] : [0, 1, 2, 3].map((k) => [new THREE.TorusGeometry(0.17, 0.045, 4, 10, Math.PI * 1.3).rotateZ(-0.47).translate(0, 0.78, 0.47).rotateY(k * Math.PI / 2), 2]))]),
    // A shala: the same drawn out, under a barrel roof; 2 long.
    shala: piece([[B(2, 0.1, 0.72), 1], [B(1.8, 0.4, 0.5, 0, 0.1), 0], [B(2.04, 0.09, 0.78, 0, 0.5), 1], [new THREE.CylinderGeometry(0.4, 0.4, 1.8, low ? 8 : 12, 1).rotateZ(Math.PI / 2).translate(0, 0.78, 0), 4], ...[-0.6, 0, 0.6].map((x) => [T([[0.06, 1.15], [0.09, 1.2], [0.03, 1.26], [0.0, 1.42]], 5).translate(x, 0, 0), 2]), [new THREE.TorusGeometry(0.26, 0.07, 4, 12, Math.PI * 1.3).rotateZ(-0.47).translate(0, 0.78, 0.4), 2]]),
    // The finial over the crown, 1 high.
    kalasha: piece([[T([[0.13, 0], [0.24, 0.05], [0.1, 0.12], [0.12, 0.16], [0.27, 0.27], [0.27, 0.36], [0.1, 0.48], [0.15, 0.53], [0.06, 0.6], [0.09, 0.67], [0.035, 0.76], [0.0, 1]], s), 2]]),
  };
}

/* ---------- the tower ---------- */
const WALLS = ['#c9d6c0', '#dccfae', '#a9c4c4', '#d9b8a4', '#c6c0a0', '#b3bfd0'], EAVES = ['#3f8f8a', '#b8683c', '#4a7f9c', '#a5862f', '#5b8a55', '#9c4f4a'], TRIMS = ['#e3c069', '#d98d7c', '#e6dcc0', '#86b3a2', '#d07f8d', '#d9a24d'];
const SKINS = ['#d9a07c', '#d9a07c', '#e0b792', '#4c86b0', '#33659a', '#4f9565', '#7eae80', '#e6ddcc', '#b9765a', '#dd9aa0', '#5f9fb0'], CLOTHS = ['#b93a32', '#d08c25', '#d9b63a', '#2f7f74', '#a8386a', '#e0d5bd', '#3d6ea0', '#6b4c8c', '#c85a2c', '#4c8a4a'];
export const PAINTED = { walls: WALLS, eaves: EAVES, trims: TRIMS, skins: SKINS, cloths: CLOTHS, masks: ['#4f9565', '#4c86b0', '#c8693f'], tongue: '#b93a32', eye: '#efe8d6', dark: '#6d2a24' };
// Hampi's towers are limewashed one pale cream, their figures only a shade off it.
export const CREAM = { plain: true, walls: ['#d9c79c', '#dccba2', '#d5c293', '#dfd0aa', '#d8c598', '#d2bf90'], eaves: ['#e2d3ab', '#dac898', '#e5d8b4', '#d6c391', '#dfcfa4', '#dccb9e'], trims: ['#e6dab8', '#dfd0a8', '#d8c799', '#e3d5af', '#dccc9f', '#e8ddbf'], skins: ['#e0cfa2', '#d8c492', '#e4d6b0', '#cfba86', '#dcc99a'], cloths: ['#d3bd88', '#e2d2a8', '#cbb47e', '#dccb9d', '#d9c08c'], masks: ['#d8c492', '#d2bd88'], tongue: '#c9a878', eye: '#e8dfc4', dark: '#8d7a55' };
// Bare brick with rags of plaster on it: the ruined gateways.
export const BRICK = { plain: true, gap: 0.28, kalasha: 'plain', walls: ['#8f5a41', '#96634a', '#85533d', '#9c6c50', '#8b5840', '#a07458'], eaves: ['#a07a5c', '#94674c', '#a98566', '#8c5c44', '#9b7053', '#a37d5e'], trims: ['#ac8c6c', '#98694d', '#a58062', '#90614a', '#b09474', '#9a7053'], skins: ['#a98a6b', '#9d7758', '#b39878', '#946a4f'], cloths: ['#9a7053', '#a88666', '#8f6048'], masks: ['#a07a5c'], tongue: '#8f6048', eye: '#b39878', dark: '#4a3226' };
// Collects every tower of a temple, so that all their figures draw together. key: the part's name.
export class Towers {
  constructor(mats, geos, { low = detail.low } = {}) { this.M = mats; this.low = low; this.K = pieces(low); this.G = geos; this.sets = new Map(); }
  put(gold, key, kind, m, a, b, c) { const id = `${gold === true ? 'g' : gold ? 'c' : 'p'}|${key}|${kind}`; if (!this.sets.has(id)) this.sets.set(id, []); this.sets.get(id).push([m, a, b, c]); }
  // w × d at its foot (y), h to the top of its finials; `square` ends in a domed cap instead of a vault.
  // near: figures of the finest kind on its front (+z) up to that height.
  tower({ x = 0, y = 0, z = 0, ry = 0, w, d, h, tiers, seed = 1, taper = 0.56, pitch = 1.2, key = 'gopuram', gold = false, square = false, near = 0, finials = 5, fine = true, tones = PAINTED, crowned = true, crowd = 1 }) {
    if (!gold && tones.plain) gold = 'plain'; seed = Math.abs(Math.round(seed));
    const low = this.low, b = new Painted(0.02), Rn = rng(seed * 31 + 7), F = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z), pick = (l) => l[Math.floor(Rn() * l.length)];
    b.m.copy(F); const crown = crowned ? h * (square ? 0.3 : 0.17) : 0, fin = crowned ? Math.min(2.2, h * 0.05) : 0, body = h - crown - fin, rat = 0.955, q = (1 - rat) / (1 - Math.pow(rat, tiers));
    const M = (a, lat, dist, yy, s) => F.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(a) * dist + Math.cos(a) * lat, yy, Math.cos(a) * dist - Math.sin(a) * lat), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s)));
    const lod = (a, yy) => (near && a === 0 && yy < near ? (low ? 8 : 0) : low ? 16 : 8), who = (i, a, lat, dist, yy, s, inks = null, lite = false) => { const [A, C, E] = inks || [pick(tones.skins), pick(tones.cloths), pick(tones.cloths)]; this.put(gold, key, i + (lite && lod(a, yy) ? 16 : lod(a, yy)), M(a, lat, dist, yy, [s * 1.1, s, s * 1.1]), A, C, E); };
    const size = (u) => 1 - taper * (1 - Math.pow(1 - u, 1.22));
    let yy = 0;
    for (let i = 0; i < tiers; i++) {
      const H = body * q * Math.pow(rat, i), u = yy / body, s = size(u), X = w / 2 * s, Z = d / 2 * s, wall = tones.walls[(i + seed) % 6], eave = tones.eaves[(i * 5 + seed) % 6], trim = tones.trims[(i * 3 + seed) % 6], back = (w / 2) * (s - size(Math.min(1, u + H / body)));
      const cb = X * 0.17, e = Math.min(0.5, H * 0.12), cw = Math.min(X * 0.2, Z * 0.34), k = Math.min(0.28, H * 0.07);
      const zb = Z * 0.24, side = (X0, Z0, m) => [[-(X0 + k), Z0 + k], [-(X0 - cw), Z0 + k], [-(X0 - cw), Z0], [-m, Z0], [-m, Z0 + e], [m, Z0 + e], [m, Z0], [X0 - cw, Z0], [X0 - cw, Z0 + k]], plan = [];
      for (const [a, X0, Z0, m] of [[0, X, Z, cb], [Math.PI / 2, Z, X, zb], [Math.PI, X, Z, cb], [-Math.PI / 2, Z, X, zb]]) for (const [px, pz] of side(X0, Z0, m)) plan.push([Math.sin(a) * pz + Math.cos(a) * px, Math.cos(a) * pz - Math.sin(a) * px]);
      const Y = (t) => yy + t * H, loft = (c, rings, cap = false) => b.colour(c).loft(plan, rings.map(([t, o, l]) => ({ y: Y(t), o, ...(l ? { r: { l, d: 0.05 } } : {}) })), { cap }), o = Math.min(0.62, H * 0.17);
      loft(trim, [[0, o * 0.55], [0.035, o * 0.55], [0.04, o * 0.4, C.petals], [0.1, o * 0.45], [0.105, o * 0.2]]);
      loft(wall, [[0.105, 0], [0.64, 0]]);
      loft(trim, [[0.64, o * 0.12, C.scroll], [0.71, o * 0.12], [0.715, 0.02]]);
      loft(eave, [[0.72, 0.02], [0.735, o * 1.05], [0.765, o * 1.12], [0.82, o * 0.98], [0.87, o * 0.7], [0.9, o * 0.42]]);
      loft(tones.trims[(i * 3 + seed + 2) % 6], [[0.9, o * 0.5, C.petals], [0.97, o * 0.56], [1, o * 0.5]], true);
      const wi = pick(tones.eaves), pi = pick(tones.trims), pc = pick(tones.cloths);
      for (const [a, X0, Z0, m] of [[0, X, Z, cb], [Math.PI / 2, Z, X, zb], [Math.PI, X, Z, cb], [-Math.PI / 2, Z, X, zb]]) {
        const front = a === 0 || a === Math.PI;
        // The opening at the middle of the storey, its keepers either side.
        const ow = Math.min(m * 1.1, H * 0.34), oh = H * 0.46, bm = b.m.clone(); b.m.copy(F).multiply(new THREE.Matrix4().makeRotationY(a).setPosition(Math.sin(a) * (Z0 + e), 0, Math.cos(a) * (Z0 + e)));
        b.colour(pi).block(ow + 0.24 * (H / 3), oh + 0.12, 0.1, 0, Y(0.105), 0.05); b.colour('#0d0a09').block(ow, oh, 0.12, 0, Y(0.105), 0.05); b.colour(eave).block(ow * 1.5, 0.12, 0.22, 0, Y(0.105) + oh + 0.12, 0.08); b.m.copy(bm);
        const fh = H * 0.27, big = H * 0.33;
        if (m > ow * 0.5 + 0.2) for (const s2 of [-1, 1]) who(front ? 3 : 6, a, s2 * (ow / 2 + H * 0.17), Z0 + e + 0.24, Y(0.1), big * (front ? 0.82 : 0.75));
        // Pilasters and people along the bays.
        const L0 = m + 0.3, L1 = X0 + k - 0.25, n = Math.max(1, Math.round((L1 - L0) / (pitch * (!low ? 1 : near && a === 0 ? 1.12 : near ? 1.6 : 2.3)))), st = (L1 - L0) / n;
        for (const s2 of [-1, 1]) for (let j = 0; j < n; j++) {
          const lat = s2 * (L0 + (j + 0.5) * st), corner = Math.abs(lat) > X0 - cw, z0 = Z0 + (corner ? k : 0);
          if (!low || (near && a === 0) || j % 2 === 0) this.put(gold, key, 'pilaster', M(a, s2 * (L0 + j * st + 0.04), Z0 + (L0 + j * st > X0 - cw ? k : 0) + 0.06, Y(0.105), [H * 0.6, H * 0.535, H * 0.45]), pi, wi, trim);
          const r = Rn(), i0 = r < 0.24 ? 0 : r < 0.47 ? 1 : r < 0.62 ? 2 : r < 0.7 ? 4 : r < 0.86 ? 5 : 6, sz = fh * (0.86 + Rn() * 0.2) * (i0 === 4 ? 0.92 : 1);
          if (crowd >= 1 || Rn() < crowd) who(i0, a, lat, z0 + 0.32, Y(0.1), sz);
          if (fine && !low && back > 0.35 && i) who(Rn() < 0.6 ? 2 : 5, a, lat + st * 0.5 * s2 * (j < n - 1 ? 1 : 0), Z0 + Math.min(1.15, back + 0.42), Y(0.0) - 0.02, fh * 0.52, null, true);
        }
        // Horseshoe windows riding on the eave.
        const nk = Math.max(3, Math.round(2 * X0 / (H * (low ? 0.62 : 0.4)))), ks = H * 0.15; for (let j = 0; j < nk; j++) { const lat = (j + 0.5 - nk / 2) * 2 * X0 / nk; this.put(gold, key, 'kudu', M(a, lat, Z0 + (Math.abs(lat) < m ? e : Math.abs(lat) > X0 - cw ? k : 0) + o * 0.96, Y(0.755), [ks, ks, ks]), trim, pc, pi); }
        // A little barrel-roofed shrine over the middle, domed ones at the corners.
        if (i < tiers - 1) { const ss = H * 0.3; this.put(gold, key, 'shala', M(a, 0, Z0 + e * 0.6 - ss * 0.1, Y(1), [Math.min(ss * 1.2, m), ss, ss * 0.9]), pick(tones.walls), eave, pick(tones.eaves)); }
      }
      if (i < tiers - 1) for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const ks = H * 0.34; this.put(gold, key, 'kuta', F.clone().multiply(new THREE.Matrix4().makeScale(ks, ks, ks).setPosition(sx * (X + k - ks * 0.3), Y(1), sz * (Z + k - ks * 0.3))), pick(tones.walls), eave, pick(tones.eaves)); }
      yy += H;
    }
    const s = size(1), X = w / 2 * s * 0.94, Z = d / 2 * s;
    if (!crowned) { /* lost: it ends at the storey */ } else if (square) { // neck, bell and cap
      const r = X * 0.92, o8 = (R) => Array.from({ length: 8 }, (_, i) => { const a = -(i + 0.5) / 8 * Math.PI * 2 - Math.PI; return [Math.sin(a) * R, Math.cos(a) * R]; }), H = crown;
      const P8 = o8(r); if (((P8[1][0] - P8[0][0]) * (P8[2][1] - P8[1][1]) - (P8[1][1] - P8[0][1]) * (P8[2][0] - P8[1][0])) > 0) P8.reverse();
      b.loft(P8, [{ y: yy, o: 0 }, { y: yy + H * 0.2, o: 0 }], { cap: false });
      b.turned([[r * 0.9, yy + H * 0.2], [r * 1.18, yy + H * 0.23], [r * 1.24, yy + H * 0.32], [r * 1.12, yy + H * 0.5], [r * 0.84, yy + H * 0.68], [r * 0.5, yy + H * 0.8], [r * 0.34, yy + H * 0.86], [r * 0.4, yy + H * 0.9], [0.05, yy + H * 0.94]], { seg: low ? 24 : 64, ribs: 16, amp: 0.05 });
      for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2; this.put(gold, key, 'kudu', M(a, 0, r * 1.1, yy + H * 0.25, [r * 0.5, r * 0.5, r * 0.5]), tones.trims[0], tones.eaves[0], tones.trims[1]); who(5, a, 0, r * 0.98, yy, H * 0.09); }
      this.put(tones.kalasha ?? true, key, 'kalasha', F.clone().multiply(new THREE.Matrix4().makeScale(fin * 1.6, fin * 1.6, fin * 1.6).setPosition(0, yy + H * 0.92, 0)), tones.trims[0], tones.trims[1], tones.trims[2]);
    } else {
      const gH = crown * 0.24, vH = crown * 0.76, y1 = yy + gH, r = Z * 0.98, xx = X * 0.95;
      b.colour(tones.walls[(tiers + seed) % 6]).loft([[-xx * 0.94, r * 0.86], [xx * 0.94, r * 0.86], [xx * 0.94, -r * 0.86], [-xx * 0.94, -r * 0.86]], [{ y: yy, o: 0 }, { y: y1, o: 0 }], { cap: false });
      { const n = Math.max(3, Math.round(xx * 2 / (pitch * 1.1))); for (const a of [0, Math.PI]) for (let j = 0; j < n; j++) who(Rn() < 0.5 ? 5 : 2, a, (j + 0.5 - n / 2) * 2 * xx * 0.92 / n, r * 0.86 + 0.25, yy + 0.02, gH * 0.44); }
      // The vault: a horseshoe in section, laid in painted scales, with ribs across it.
      const prof = new THREE.CatmullRomCurve3([[0.86, 0], [1.05, 0.1], [1.12, 0.24], [1.08, 0.4], [0.94, 0.56], [0.7, 0.72], [0.42, 0.85], [0.16, 0.95], [0, 1]].map(([a, c]) => new THREE.Vector3(a * r, y1 + c * vH, 0))).getPoints(low ? 8 : 15).map((v) => [v.x, v.y]);
      const V = (px, [zz, vy], sg) => new THREE.Vector3(px, vy, zz * sg), strip = (x0, x1, j, sg, out, rl, t) => { const f = (p) => [p[0] + out, p[1] + out * 0.4], A = f(prof[j]), Bb = f(prof[j + 1]); sg > 0 ? b.quad(V(x0, A, 1), V(x1, A, 1), V(x1, Bb, 1), V(x0, Bb, 1), rl, t) : b.quad(V(x1, A, -1), V(x0, A, -1), V(x0, Bb, -1), V(x1, Bb, -1), rl, t); };
      const ribs = Math.max(2, Math.round(xx * 2 / 3.2)), rw = 0.34;
      for (const sg of [1, -1]) for (let j = 0; j + 1 < prof.length; j++) { const hh = Math.hypot(prof[j + 1][0] - prof[j][0], prof[j + 1][1] - prof[j][1]); b.colour(j % 2 ? tones.eaves[seed % 6] : tones.trims[(seed + 1) % 6]); strip(-xx, xx, j, sg, 0, { l: C.petals, h: hh, d: 0.05 }, Math.max(1, Math.round(xx / hh))); b.colour(tones.trims[(seed + 3) % 6]); for (let q2 = 0; q2 <= ribs; q2++) { const cx = -xx + rw / 2 + (2 * xx - rw) * q2 / ribs; strip(cx - rw / 2, cx + rw / 2, j, sg, 0.09, null, 0); } }
      // Its ends, each a great horseshoe with the face of glory; a pair of them on its front and back.
      for (const a of [Math.PI / 2, -Math.PI / 2]) {
        b.colour(tones.eaves[(seed + 2) % 6]); const c = [...prof.map(([zz, vy]) => [zz, vy]), ...prof.slice(0, -1).reverse().map(([zz, vy]) => [-zz, vy])], n = new THREE.Vector3(Math.sin(a), 0, 0), id = c.map(([zz, vy]) => b.vert(new THREE.Vector3(Math.sin(a) * xx, vy, zz), n)), o0 = b.vert(new THREE.Vector3(Math.sin(a) * xx, y1 + vH * 0.4, 0), n);
        for (let j = 0; j < id.length; j++) { const j1 = (j + 1) % id.length; a > 0 ? b.i.push(o0, id[j1], id[j]) : b.i.push(o0, id[j], id[j1]); }
        this.put(gold, key, 'kudu', M(a, 0, xx + 0.02, y1 + vH * 0.02, [r * 1.9, vH * 0.84, r * 1.1]), tones.trims[(seed + 4) % 6], tones.dark, tones.eye); this.put(gold, key, 7 + (low ? 16 : 0), M(a, 0, xx + r * 0.2, y1 + vH * 0.42, [r * 0.82, vH * 0.36, r * 0.8]), pick(tones.masks), tones.tongue, tones.eye);
        for (const s2 of [-1, 1]) who(3, a, s2 * r * 0.95, xx + 0.35, yy + 0.02, gH * 0.7);
      }
      for (const a of [0, Math.PI]) { this.put(gold, key, 'kudu', M(a, 0, r * 0.98, y1 + vH * 0.05, [vH * 0.55, vH * 0.55, vH * 0.7]), tones.trims[(seed + 4) % 6], tones.dark, tones.eye); this.put(gold, key, 7 + (low ? 16 : 0), M(a, 0, r * 1.08, y1 + vH * 0.27, vH * 0.21), pick(tones.masks), tones.tongue, tones.eye); }
      for (let j = 0; j < finials; j++) this.put(tones.kalasha ?? true, key, 'kalasha', F.clone().multiply(new THREE.Matrix4().makeScale(fin, fin * 1.06, fin).setPosition((j - (finials - 1) / 2) * (2 * xx * 0.84 / Math.max(1, finials - 1)), y1 + vH - fin * 0.04, 0)), tones.trims[0], tones.trims[1], tones.trims[2]);
    }
    const id = `${gold === true ? 'g' : gold ? 'c' : 'p'}|${key}|body`; if (!this.sets.has(id)) this.sets.set(id, []); this.sets.get(id).push(b);
    return this;
  }
  flush(add) {
    for (const [id, list] of this.sets) {
      const [fin, key, kind] = id.split('|'), gold = fin === 'g';
      if (kind === 'body') { const all = new Painted(0); for (const b of list) { const o = all.p.length / 3; for (const k of ['p', 'n', 'u', 'r', 't']) for (const v of b[k]) all[k].push(v); for (const v of b.i) all.i.push(v + o); } add(all.mesh(gold ? this.M.gold : fin === 'c' ? this.M.plain : this.M.paint), key); continue; }
      const src = this.K[kind] || this.G[+kind], g = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(src.attributes)) g.setAttribute(k, v); g.setIndex(src.index);
      const ink = [0, 1, 2].map((c) => { const A = new Float32Array(list.length * 3), q = new THREE.Color(); list.forEach((e, i) => q.set(e[c + 1]).toArray(A, i * 3)); return A; });
      ['iA', 'iB', 'iC'].forEach((n, c) => g.setAttribute(n, new THREE.InstancedBufferAttribute(ink[c], 3)));
      const o = new THREE.InstancedMesh(g, gold ? this.M.goldPiece : fin === 'c' ? this.M.plainPiece : this.M.paintPiece, list.length); list.forEach((e, i) => o.setMatrixAt(i, e[0])); o.castShadow = o.receiveShadow = true; add(o, key);
    }
  }
}
export const loadDeities = () => loadBin('deities');
