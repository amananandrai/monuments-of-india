import * as THREE from 'three';
import { patchPart, groundShade, SHADE_SPAN } from '../surface.js';
import { loadLayers, loadTex, GLSL_NOISE } from './load.js';

// Old stone, as a photograph shows it: blocks each of their own colour, their edges worn back from
// the joints; the pitted skin of stone the sea wind has eaten; black crust where rain runs and on
// every ledge; pale lichen; warmer, cleaner stone under the eaves. Carved bands take their relief
// from the maps in assets/real/reliefs.webp (tools/bake), looked into at an angle (parallax), with
// the hollows dark. Everything is placed by world position, in metres.
//
// Attributes, all optional: uv and rl, for a carved band (uv: tiles along and up; rl: the layer + 1,
// the band's height in metres, the depth of its carving in metres); cav, a baked cavity shade for
// sculpture; part (js/anatomy.js).
export const RELIEF = { elephants: 1, dancers: 2, scroll: 3, march: 4, petals: 5, shrines: 6, couples: 7, medallions: 8 };

const PARS = /* glsl */ `
varying vec3 vP; varying vec3 vNw; varying vec2 vRuv; varying vec3 vRl; varying float vCav; varying float vVar;
uniform highp sampler2DArray tRel; uniform sampler2D tWheel;
uniform sampler2D tSkin; uniform sampler2D tSkinN;
uniform vec3 cA, cB, cC, cPale, cCrust;
uniform vec4 uAge; // crust, lichen, pitting, how far the blocks differ
uniform sampler2D sShadeMap; uniform vec4 sShadeBox; uniform float sShadeOn;
${GLSL_NOISE}
vec3 gN; float gCav, gRough;
vec3 rel(vec2 uv, float layer, vec2 dx, vec2 dy) { return layer > 90.0 ? textureGrad(tWheel, uv, dx, dy).rgb : textureGrad(tRel, vec3(uv, layer), dx, dy).rgb; }
`;
const BODY = /* glsl */ `
{
  vec3 p = vP, N = normalize(vNw) * (gl_FrontFacing ? 1.0 : -1.0), V = normalize(cameraPosition - vP);
  vec3 T = abs(N.y) > 0.95 ? vec3(1, 0, 0) : normalize(cross(vec3(0, 1, 0), N)), B = cross(N, T);
  float px = length(fwidth(p)), near = 1.0 - smoothstep(0.012, 0.05, px), mid = 1.0 - smoothstep(0.06, 0.25, px);
  float cav = vCav > 0.0 ? min(1.0, vCav * 1.16) : 1.0, h = 0.5; vec3 n = N; float carved = vCav > 0.0 ? 1.0 : 0.0;
  // The carving.
  float L = floor(vRl.x + 0.5) - 1.0;
  if (L >= 0.0) {
    vec2 uv = vRuv, sc = L > 90.0 ? vec2(0.5 / vRl.y) : vec2(0.5 / vRl.y, 1.0 / vRl.y);
    vec2 dx = dFdx(uv), dy = dFdy(uv);
    vec3 vt = vec3(dot(V, T), dot(V, B), dot(V, N));
    #ifdef PARALLAX
    if (mid > 0.01 && L < 90.0) {
      const int S = 14; float d = 0.0, st = 1.0 / float(S), last = 0.0;
      vec2 dv = -vt.xy / max(vt.z, 0.28) * vRl.z * sc * st * mid;
      float hh = 1.0 - rel(uv, L, dx, dy).b, ph = hh, pd = 0.0;
      for (int i = 0; i < S; i++) { if (d >= hh) break; pd = d; ph = hh; d += st; uv += dv; hh = 1.0 - rel(uv, L, dx, dy).b; }
      float a = (hh - d), b = ph - pd; uv -= dv * clamp(a / min(a - b, -1e-4), 0.0, 1.0);
      uv.y = clamp(uv.y, 0.002, 0.998);
    }
    #endif
    vec3 r = rel(uv, L, dx, dy); h = r.b;
    vec3 rn = vec3(r.xy * 2.0 - 1.0, 0.0); rn.xy *= L > 90.0 ? 1.5 : vRl.z / vRl.y * 9.0; rn.z = 1.0;
    n = normalize(T * rn.x + B * rn.y + N);
    float lo = L > 90.0 ? textureLod(tWheel, uv, 5.0).b : textureLod(tRel, vec3(uv, L), 4.0).b;
    float l2 = L > 90.0 ? textureLod(tWheel, uv, 2.6).b : textureLod(tRel, vec3(uv, L), 2.2).b;
    cav = clamp(0.55 + 0.5 * h + 1.0 * (h - lo) + (L > 90.0 ? 7.0 : 2.4) * (h - l2) * (0.15 + 0.85 * mid), 0.2, 1.25); carved = 1.0;
  }
  // Blocks: courses about 45 cm deep, the stones of each course cut to their own lengths.
  vec2 fc = abs(N.y) > 0.7 ? p.xz : vec2(dot(p, T), p.y);
  #ifdef RUBBLE
  // Undressed stones, small and uneven, laid in rough courses.
  const float CO = 0.23; fc += vec2(rN(p * 1.7) - 0.5, rN(p * 1.3 + 7.0) - 0.5) * vec2(0.3, 0.2) + (rN(p * 6.0 + 2.0) - 0.5) * 0.05;
  float row = floor(fc.y / CO), rj = rH(vec3(row, 3.0, floor(dot(p, N) * 0.3))), wid = 0.27 + 0.42 * rH(vec3(row, 9.0, 1.0));
  #else
  const float CO = 0.46;
  float row = floor(fc.y / CO), rj = rH(vec3(row, 3.0, floor(dot(p, N) * 0.3))), wid = 0.85 + 0.5 * rH(vec3(row, 9.0, 1.0));
  #endif
  float along = fc.x / wid + rj * 7.0, cellx = floor(along);
  float wob = (rN(p * 3.1) - 0.5) * 0.05;
  vec2 f = vec2(fract(along) * wid, fract(fc.y / CO) * CO);
  float ed = min(min(f.x, wid - f.x), min(f.y, CO - f.y)) + wob * 0.35;
  vec3 cell = vec3(cellx, row, floor(dot(p, N) * 0.5) + 11.0);
  float k1 = rH(cell), k2 = rH(cell + 5.3), k3 = rH(cell + 9.7);
  float blocky = vCav > 0.0 || L > 90.0 ? 0.0 : 1.0;
  float jw = 0.012 + 0.03 * smoothstep(0.5, 0.8, rN(p * 0.9)) ;
  float joint = (1.0 - smoothstep(jw * 0.35, jw, ed)) * mid * blocky * mix(1.0, 0.55, carved);
  float arris = (1.0 - smoothstep(0.0, 0.07, ed)) * mid * blocky;
  // The skin of the stone: a pitted photograph at two sizes, so its repeat does not show.
  vec3 w = pow(abs(N), vec3(5.0)); w /= w.x + w.y + w.z;
  float big = rF(p * 0.13), med = rF(p * 0.7 + 3.0), fine = rN(p * 9.0);
  vec3 s1 = texture2D(tSkin, p.zy * 0.42).rgb * w.x + texture2D(tSkin, p.xz * 0.42).rgb * w.y + texture2D(tSkin, p.xy * 0.42).rgb * w.z;
  vec3 q = p.zxy * 0.117 + 0.37;
  vec3 s2 = texture2D(tSkin, q.zy).rgb * w.x + texture2D(tSkin, q.xz).rgb * w.y + texture2D(tSkin, q.xy).rgb * w.z;
  float skin = dot(s1, vec3(0.45)) / 0.18 * 0.6 + dot(s2, vec3(0.45)) / 0.18 * 0.4;
  vec3 na = texture2D(tSkinN, p.zy * 0.42).rgb * 2.0 - 1.0, nb = texture2D(tSkinN, p.xz * 0.42).rgb * 2.0 - 1.0, nc = texture2D(tSkinN, p.xy * 0.42).rgb * 2.0 - 1.0;
  float pit = uAge.z * mix(1.0, 0.45, carved) * (0.25 + 0.75 * mid);
  n = normalize(n + pit * (vec3(0.0, na.y, na.x) * w.x + vec3(nb.x, 0.0, nb.y) * w.y + vec3(nc.x, nc.y, 0.0) * w.z));
  // Its colour.
  vec3 c = mix(cA, cB, smoothstep(0.3, 0.7, med * 0.55 + mix(0.5, k1, blocky * uAge.w) * 0.45));
  c = mix(c, cC, smoothstep(0.55, 0.85, big * 0.5 + mix(0.45, k2, blocky * uAge.w) * 0.5) * 0.85);
  c *= 0.8 + 0.4 * mix(0.5, k3, blocky * uAge.w);
  c = mix(c, cPale, step(0.965, k2) * blocky * 0.75 * uAge.w);
  if (L > 90.0) c = mix(c, cPale, 0.35);
  c *= mix(1.0, clamp(skin, 0.45, 1.6), 0.55);
  // Black crust: on ledges, in streaks down from them, and in broad stains.
  float up = smoothstep(0.35, 0.85, N.y), wall = 1.0 - abs(N.y);
  float run = smoothstep(0.42, 0.72, rN(vec3(p.x * 1.9, p.y * 0.09, p.z * 1.9)) * 0.7 + med * 0.4);
  float crust = clamp(up * (0.45 + 0.6 * med) + wall * run * (0.35 + 0.75 * big) + smoothstep(0.55, 0.75, big) * 0.45, 0.0, 1.0) * uAge.x;
  crust *= 1.0 - 0.8 * smoothstep(0.25, 0.8, -N.y);
  crust *= 0.65 + 0.5 * clamp(skin, 0.0, 1.4);
  c = mix(c, cCrust * (0.7 + 0.5 * fine), clamp(crust, 0.0, 0.86));
  // Lichen: pale grey-green rounds, mostly on what faces the sky.
  float li = smoothstep(0.66, 0.8, rN(p * 2.3 + 11.0) * 0.6 + rN(p * 7.0) * 0.4) * (0.3 + 0.7 * up) * smoothstep(0.35, 0.6, med);
  c = mix(c, vec3(0.42, 0.42, 0.36) * (0.8 + 0.4 * fine), li * uAge.y);
  // Damp and splashed soil at the foot.
  float foot = (1.0 - smoothstep(0.0, 1.3, p.y + (med - 0.5) * 1.2)) * smoothstep(-2.4, -0.8, p.y);
  c = mix(c, c * vec3(0.62, 0.66, 0.52), foot * 0.6);
  float hollow = mix(1.0, cav, 0.92);
  c *= mix(vec3(0.42, 0.36, 0.31), vec3(1.0), clamp(hollow, 0.0, 1.0)) * (1.0 + 0.22 * max(0.0, hollow - 0.9));
  c *= (1.0 - 0.72 * joint) * (0.94 + 0.12 * vVar);
  #ifdef IS_GROUND
  #endif
  if (sShadeOn > 0.5 && N.y > 0.6) {
    vec2 su = vec2((p.x - sShadeBox.x) / sShadeBox.z, 1.0 - (p.z - sShadeBox.y) / sShadeBox.w);
    if (su.x > 0.0 && su.x < 1.0 && su.y > 0.0 && su.y < 1.0) {
      float at = max(p.y, 0.0) / ${SHADE_SPAN.toFixed(1)}, ov = max(textureLod(sShadeMap, su, 3.0).r - at, 0.7 * (textureLod(sShadeMap, su, 5.0).r - at));
      c *= 1.0 - 0.35 * smoothstep(0.03, 0.38, ov);
    }
  }
  diffuseColor.rgb = c;
  // Joints and worn edges, as bumps.
  float H = -joint * 0.03 - arris * arris * 0.018 + (fine - 0.5) * 0.004 * near;
  vec3 sx = dFdx(vP), sy = dFdy(vP), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1);
  vec3 gr = sign(det) * (dFdx(H) * r1 + dFdy(H) * r2);
  n = normalize(abs(det) * n - gr * near);
  if (dot(n, V) < 0.02) n = normalize(n + V * (0.02 - dot(n, V)));
  gN = n; gCav = clamp(hollow, 0.0, 1.0) * mix(1.0, 0.45, smoothstep(0.35, 0.95, -N.y)); gRough = clamp(0.96 - 0.1 * crust - 0.12 * (1.0 - clamp(skin, 0.0, 1.0)), 0.6, 1.0);
}`;

const lin = (h) => new THREE.Color(h);
const PALETTES = {
  // Konark's khondalite: greys and browns with rust and rose in them.
  khondalite: { cA: '#8a7764', cB: '#a08873', cC: '#ab856b', cPale: '#bfae97', cCrust: '#37322d', age: [0.62, 0.55, 0.75, 1] },
  // The green-black chlorite of its doorways and images.
  chlorite: { cA: '#3b3e39', cB: '#4a4c44', cC: '#53513f', cPale: '#6b6c60', cCrust: '#22231f', age: [0.35, 0.15, 0.4, 0.25] },
  // Granite of the Tamil country: grey, speckled, rubbed dark where hands and oil have been.
  granite: { cA: '#8b857b', cB: '#a09a8e', cC: '#978773', cPale: '#b8b2a5', cCrust: '#3d3934', age: [0.42, 0.18, 0.5, 0.8] },
  // Hampi's granite: tawny and rose, gone brown on the ledges.
  hampi: { cA: '#84725f', cB: '#9d8971', cC: '#99785f', cPale: '#b8a78e', cCrust: '#3a322b', age: [0.52, 0.25, 0.55, 0.75] },
  // Lepakshi's: browner, much rubbed.
  brown: { cA: '#766a5b', cB: '#8c7e6c', cC: '#846f5a', cPale: '#a59782', cCrust: '#352f29', age: [0.52, 0.24, 0.55, 0.8] },
  // The red-gold sandstone of the Malaprabha valley.
  sandstone: { cA: '#84634e', cB: '#9d7b62', cC: '#91624c', cPale: '#b3967a', cCrust: '#392d26', age: [0.5, 0.22, 0.6, 0.8] },
  // Bhubaneswar's: a red-brown sandstone gone dark with ten monsoon centuries.
  bhubaneswar: { cA: '#6b594c', cB: '#816a5b', cC: '#865f4c', cPale: '#a08c78', cCrust: '#2d2622', age: [0.62, 0.42, 0.65, 0.9] },
  // The black basalt of the Deccan.
  basalt: { cA: '#45403d', cB: '#554e4a', cC: '#51463f', cPale: '#736960', cCrust: '#252120', age: [0.4, 0.14, 0.5, 0.75] },
  // The Deccan trap of Bhimashankar, washed grey-brown by the monsoon.
  trap: { cA: '#59514a', cB: '#6b6259', cC: '#60574c', cPale: '#857b6d', cCrust: '#342f2a', age: [0.3, 0.06, 0.25, 0.4] },
  // The buff sandstone of Chunar, near Varanasi, and the red of its older temples.
  chunar: { cA: '#a07d66', cB: '#b48e75', cC: '#aa7f69', cPale: '#c4a48b', cCrust: '#5a473a', age: [0.25, 0.08, 0.25, 0.3] },
  redstone: { cA: '#704538', cB: '#805244', cC: '#6b3f34', cPale: '#96705e', cCrust: '#2f211c', age: [0.4, 0.1, 0.45, 0.6] },
  // The grey-buff limestone of the Dwarka coast, pitted by salt wind.
  dwarka: { cA: '#7f7566', cB: '#968a78', cC: '#8c7a63', cPale: '#aca08b', cCrust: '#3a352e', age: [0.55, 0.2, 0.55, 0.85] },
  // White marble, handled and garlanded.
  marble: { cA: '#c4bfb4', cB: '#d3cec4', cC: '#bfb6a5', cPale: '#e0dcd3', cCrust: '#7d756a', age: [0.2, 0.04, 0.12, 0.1] },
  // The laterite of its core and its court.
  // Mewar: the rubble of Chittor's walls and palaces, the red-buff sandstone of its Tower of Victory and the
  // yellower stone of the older tower; the dark schist of Kumbhalgarh and the grey stone of its temples.
  chittor: { cA: '#6f5a49', cB: '#8b7460', cC: '#83583f', cPale: '#a8947b', cCrust: '#302a25', age: [0.55, 0.2, 0.55, 1], rubble: true },
  vijay: { cA: '#93694c', cB: '#ab825f', cC: '#92593f', cPale: '#c2a483', cCrust: '#40332a', age: [0.42, 0.06, 0.3, 0.6] },
  kirti: { cA: '#a3835a', cB: '#b99a6d', cC: '#9c7146', cPale: '#cdb48c', cCrust: '#4b3c2b', age: [0.38, 0.05, 0.3, 0.45] },
  kumbhal: { cA: '#5a4e44', cB: '#74675a', cC: '#79523f', cPale: '#948878', cCrust: '#28241f', age: [0.55, 0.22, 0.6, 1], rubble: true },
  // Their plaster: brown and half gone at Chittor, limewash streaked black, the yellow of the Cloud Palace, and pink.
  plaster: { cA: '#75594a', cB: '#8a7263', cC: '#65574c', cPale: '#a98d73', cCrust: '#2d2722', age: [0.85, 0.1, 0.4, 0] },
  limewash: { cA: '#b8a184', cB: '#cbb798', cC: '#b5976c', cPale: '#ddd2b5', cCrust: '#2c2723', age: [0.95, 0.05, 0.15, 0] },
  badal: { cA: '#bf9f6b', cB: '#cfb486', cC: '#b48f58', cPale: '#dcc9a2', cCrust: '#3f372d', age: [0.5, 0.02, 0.12, 0] },
  rose: { cA: '#a5765f', cB: '#b58a72', cC: '#9a7459', cPale: '#c9a88f', cCrust: '#40332b', age: [0.55, 0.03, 0.2, 0] },
  cream: { cA: '#a99a7c', cB: '#bdaf92', cC: '#a48e69', cPale: '#d0c5aa', cCrust: '#37322b', age: [0.6, 0.06, 0.2, 0] },
  // The lime stucco of La Martinière: ochre and cream, black where the rains have run.
  stucco: { cA: '#b18f6d', cB: '#c8aa86', cC: '#b5895c', cPale: '#d8c8a6', cCrust: '#322b24', age: [0.72, 0.05, 0.16, 0] },
  stuccopale: { cA: '#b9a68c', cB: '#cbb9a0', cC: '#b89c7c', cPale: '#ddd2b8', cCrust: '#2f2a25', age: [0.9, 0.08, 0.2, 0] },
  vedi: { cA: '#8e877a', cB: '#a69e8e', cC: '#9a8b75', cPale: '#bdb5a4', cCrust: '#3a3833', age: [0.6, 0.2, 0.4, 0.5] },
  // The yellow Kharodi basalt of the Gateway of India, sooty on its ledges; the buff Bharatpur sandstone of India Gate.
  kharodi: { cA: '#77634a', cB: '#8a7355', cC: '#806347', cPale: '#9f8967', cCrust: '#3b342c', age: [0.34, 0.03, 0.22, 0.55] },
  bharatpur: { cA: '#9b6c4b', cB: '#a87753', cC: '#9d6748', cPale: '#b68a68', cCrust: '#55402f', age: [0.2, 0.02, 0.16, 0.5] },
  // Sanchi's sandstones: pale gold on the gates, brown and rose in the older rail and dome.
  sanchi: { cA: '#988163', cB: '#aa9373', cC: '#9e7f60', cPale: '#bda786', cCrust: '#55483a', age: [0.3, 0.08, 0.35, 0.5] },
  sanchidome: { cA: '#7e6752', cB: '#94795f', cC: '#876650', cPale: '#ab9076', cCrust: '#3f352c', age: [0.45, 0.15, 0.5, 1] },
  // New pink sandstone from Bansi Paharpur.
  bansi: { cA: '#bf9684', cB: '#cba493', cC: '#bd907e', cPale: '#d8b9a8', cCrust: '#8c7468', age: [0.06, 0.0, 0.1, 0.3] },
  laterite: { cA: '#7a4a35', cB: '#8c5a40', cC: '#6d4433', cPale: '#9a7355', cCrust: '#2c2320', age: [0.75, 0.4, 1.1, 1] },
};
let shared = null;
export async function stoneMaterials({ parallax = true } = {}) {
  if (!shared) {
    const wheelTex = await loadTex('wheel.webp', { repeat: false });
    wheelTex.flipY = false; // row 0 of the baked maps is their foot
    const t = new THREE.TextureLoader(), pic = (f, srgb) => new Promise((ok, no) => t.load(`assets/textures/${f}.jpg`, (x) => { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 8; x.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; ok(x); }, undefined, no));
    const [rel, skin, skinN] = await Promise.all([loadLayers('reliefs.webp', 1024, 512, 8), pic('coral_fort_wall_03', true), pic('coral_fort_wall_03_nr', false)]);
    shared = { rel, skin, skinN, wheelTex };
  }
  const out = {};
  for (const [name, P] of Object.entries(PALETTES)) {
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, envMapIntensity: 1.35 });
    m.userData.surface = 'real';
    m.defines = { ...(parallax ? { PARALLAX: 1 } : {}), ...(P.rubble ? { RUBBLE: 1 } : {}) };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { tRel: { value: shared.rel }, tWheel: { value: shared.wheelTex }, tSkin: { value: shared.skin }, tSkinN: { value: shared.skinN }, cA: { value: lin(P.cA) }, cB: { value: lin(P.cB) }, cC: { value: lin(P.cC) }, cPale: { value: lin(P.cPale) }, cCrust: { value: lin(P.cCrust) }, uAge: { value: new THREE.Vector4(...P.age) }, sShadeMap: groundShade.map, sShadeBox: groundShade.box, sShadeOn: groundShade.on });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 rl; attribute float cav;
#ifndef USE_UV
attribute vec2 ruv;
#endif
varying vec3 vP; varying vec3 vNw; varying vec2 vRuv; varying vec3 vRl; varying float vCav; varying float vVar;`)
        .replace('#include <project_vertex>', `#include <project_vertex>
  vec4 wq = vec4(transformed, 1.0); vec3 wn = objectNormal; vec3 oo = modelMatrix[3].xyz;
  #ifdef USE_INSTANCING
  wq = instanceMatrix * wq; wn = mat3(instanceMatrix) * (wn / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz))); oo += instanceMatrix[3].xyz;
  #endif
  vP = (modelMatrix * wq).xyz; vNw = normalize(mat3(modelMatrix) * wn); vRuv = ruv; vRl = rl; vCav = cav;
  vVar = fract(sin(dot(oo, vec3(12.9898, 78.233, 37.719))) * 43758.5453);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + PARS)
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + BODY)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = gRough;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);')
        // The sky's light reaches less far into the hollows of the carving.
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n  reflectedLight.indirectDiffuse *= gCav; reflectedLight.indirectSpecular *= gCav * gCav; reflectedLight.directDiffuse *= mix(0.55, 1.0, gCav);');
      patchPart(s);
    };
    m.customProgramCacheKey = () => 'real-stone' + (parallax ? 'p' : '');
    out[name] = m;
  }
  return out;
}
