import * as THREE from 'three';
import { patchPart, groundShade, SHADE_SPAN } from '../surface.js';
import { loadLayers, loadTex, GLSL_NOISE } from './load.js';

// Dressed stone: the white marble and red sandstone of the Mughals. Slabs laid with fine joints, each
// a little unlike its neighbour; grey veins and a waxy polish on the marble; freckles, pale bedding and rain
// streaks on the sandstone. A face may carry low relief (R) or stone inlaid in it (I), from the maps
// tools/bake/bake-mughal.mjs makes: rl.x is the layer, rl.y the band's height in metres, rl.z the
// depth of its relief; ruv runs in tiles along and 0 to 1 up.
export const R = { flowers: 1, arcade: 2, petals: 3, net: 4, rope: 5, panels: 6, brackets: 7, muqarnas: 8 };
export const I = { chevron: 21, vine: 22, courses: 23, stars: 24, jali: 25, cartouche: 26, door: 27, lines: 28, spandrel: 40, spandrelWhite: 41, inscription: 45 };

const PARS = /* glsl */ `
varying vec3 vP; varying vec3 vNw; varying vec2 vRuv; varying vec3 vRl; varying float vVar;
uniform highp sampler2DArray tRel, tInl; uniform sampler2D tSpa, tSpw, tIns, tSkin;
uniform vec3 cA, cB, cC, cStain; uniform vec4 uK; // slab width, course height, stain, roughness
uniform sampler2D sShadeMap; uniform vec4 sShadeBox; uniform float sShadeOn;
${GLSL_NOISE}
vec3 gN; float gCav, gRough, gWax;
vec3 lin3(vec3 c) { return pow(c, vec3(2.2)); }
`;
const BODY = /* glsl */ `
{
  vec3 p = vP, N = normalize(vNw) * (gl_FrontFacing ? 1.0 : -1.0), V = normalize(cameraPosition - vP), n = N;
  vec3 T = abs(N.y) > 0.95 ? vec3(1, 0, 0) : normalize(cross(vec3(0, 1, 0), N)), B = cross(N, T);
  float px = length(fwidth(p)), near = 1.0 - smoothstep(0.006, 0.04, px), mid = 1.0 - smoothstep(0.05, 0.3, px);
  float L = floor(vRl.x + 0.5), cav = 1.0; vec4 inl = vec4(0.0); vec2 uvq = (abs(L - 4.0) < 0.5 || abs(L - 25.0) < 0.5) ? vRuv : vec2(vRuv.x, clamp(vRuv.y, 0.004, 0.996)); float art = L > 0.5 ? 1.0 : 0.0;
  if (L > 0.5 && L < 20.0) {
    vec3 r = texture(tRel, vec3(uvq, L - 1.0)).rgb; float lo = textureLod(tRel, vec3(uvq, L - 1.0), 4.0).b, l2 = textureLod(tRel, vec3(uvq, L - 1.0), 2.0).b;
    vec2 q = (r.xy * 2.0 - 1.0) * vRl.z / vRl.y * 9.0; n = normalize(T * q.x + B * q.y + N);
    cav = clamp(0.72 + 0.3 * r.b + 0.8 * (r.b - lo) + 1.6 * mid * (r.b - l2), 0.3, 1.08);
  } else if (L > 20.0) {
    if (L < 39.0) inl = texture(tInl, vec3(uvq, L - 21.0)); else if (L < 40.5) inl = texture2D(tSpa, vRuv); else if (L < 41.5) inl = texture2D(tSpw, vRuv); else inl = texture2D(tIns, vRuv);
    if (abs(L - 24.0) < 0.5) inl.rgb = mix(inl.rgb, vec3(0.62, 0.43, 0.35), smoothstep(0.1, 0.4, px));
    #ifdef MARBLE
    if (L < 24.0 || abs(L - 40.0) < 0.5) inl.a *= 0.82;
    #endif
  }
  // Slabs.
  #ifndef MARBLE
  inl.a *= 0.86;
  #endif
  vec2 fc = abs(N.y) > 0.7 ? p.xz : vec2(dot(p, T), p.y);
  #ifdef CURVED
  fc.x = atan(p.x - floor(p.x / 400.0 + 0.5) * 400.0, p.z) * 14.0;
  #endif
  float row = floor(fc.y / uK.y), al = fc.x / uK.x + 0.5 * mod(row, 2.0) + 0.23 * rH(vec3(row, 3.0, 1.0)), wob = 0.0;
  vec2 f = vec2(fract(al) * uK.x, fract(fc.y / uK.y) * uK.y);
  float ed = min(min(f.x, uK.x - f.x), min(f.y, uK.y - f.y)), jt = (1.0 - smoothstep(0.002, 0.009 + px * 0.8, ed)) * (1.0 - smoothstep(0.03, 0.14, px)) * (1.0 - 0.7 * art);
  vec3 cell = vec3(floor(al), row, floor(dot(p, N) * 0.4) + 7.0); float k1 = rH(cell), k2 = rH(cell + 4.1);
  float slab = 1.0 - smoothstep(0.15, 0.7, px) * 0.7;
  float big = rF(p * 0.07 + 2.0), med = rF(p * 0.5 + 5.0), fine = rN(p * 11.0);
  vec3 c; float up = smoothstep(0.4, 0.9, N.y), wall = 1.0 - abs(N.y);
  #ifdef MARBLE
  c = mix(cA, cB, smoothstep(0.25, 0.75, mix(0.5, k1, slab) * 0.75 + big * 0.25)); c = mix(c, cC, smoothstep(0.62, 1.0, k2) * 0.5 * slab);
  // Veins: thin grey seams that wander through each slab in its own direction.
  vec3 vp = p + (rH(cell + 2.0) - 0.5) * 9.0; float vn = rF(vp * 1.3) * 1.6 + rN(vp * 4.0) * 0.18;
  float vein = (1.0 - smoothstep(0.0, 0.07, abs(fract(vn * 2.0 + dot(vp, vec3(0.31, 0.5, 0.23)) * 0.5) - 0.5))) * smoothstep(0.42, 0.7, rN(vp * 0.8 + 3.0)) * near;
  c *= 1.0 - 0.2 * vein; c *= 0.965 + 0.05 * fine * near;
  float drip = smoothstep(0.5, 0.85, rN(vec3(p.x * 1.3, p.y * 0.06, p.z * 1.3))) * smoothstep(0.4, 0.75, big + 0.2) * wall;
  c = mix(c, cStain, clamp(drip * 0.4 + up * smoothstep(0.5, 0.8, med) * 0.35 + smoothstep(0.55, 0.85, big) * 0.14, 0.0, 0.6) * uK.z);
  gRough = uK.w + 0.12 * med + 0.2 * up; gWax = 1.0;
  #else
  float bed = rN(vec3(dot(p, vec3(0.05, 1.0, 0.04)) * 3.3 + rF(p * 0.4) * 1.6, k1 * 9.0, 0.0));
  c = mix(cA, cB, smoothstep(0.2, 0.8, mix(0.5, k1, slab) * 0.6 + med * 0.4)); c = mix(c, cC, smoothstep(0.45, 0.95, k2) * 0.75 * slab);
  c = mix(c, c * vec3(1.28, 1.34, 1.36), smoothstep(0.62, 0.85, bed) * 0.4 * mid);
  c = mix(c, c * vec3(1.35, 1.5, 1.55), smoothstep(0.72, 0.78, rN(p * 17.0)) * 0.35 * near);
  vec3 w = pow(abs(N), vec3(4.0)); w /= w.x + w.y + w.z; float sk = dot(texture2D(tSkin, p.zy * 0.35).rgb * w.x + texture2D(tSkin, p.xz * 0.35).rgb * w.y + texture2D(tSkin, p.xy * 0.35).rgb * w.z, vec3(0.45)) / 0.18;
  c *= mix(1.0, clamp(sk, 0.5, 1.5), 0.3) * (0.86 + 0.28 * big);
  float run = smoothstep(0.46, 0.8, rN(vec3(p.x * 1.6, p.y * 0.07, p.z * 1.6)) * 0.75 + med * 0.3);
  float foot = 1.0 - smoothstep(0.2, 3.4, p.y + (med - 0.5) * 3.0);
  c = mix(c, cStain, clamp(wall * run * (0.2 + 0.7 * big) + up * (0.25 + 0.5 * med) + foot * 0.4, 0.0, 0.75) * uK.z);
  gRough = uK.w + 0.1 * med; gWax = 0.0;
  #endif
  #ifdef MARBLE
  c *= 1.0 - 0.24 * jt;
  #else
  c *= 1.0 - 0.45 * jt;
  #endif
  c = mix(c, lin3(inl.rgb), inl.a); if (inl.a > 0.5) gRough = min(gRough, 0.45);
  c *= mix(vec3(0.55, 0.47, 0.4), vec3(1.0), clamp(cav, 0.0, 1.0)) * (0.97 + 0.06 * vVar);
  if (sShadeOn > 0.5 && N.y > 0.6) { vec2 su = vec2((p.x - sShadeBox.x) / sShadeBox.z, 1.0 - (p.z - sShadeBox.y) / sShadeBox.w); if (su.x > 0.0 && su.x < 1.0 && su.y > 0.0 && su.y < 1.0) { float at = p.y / ${SHADE_SPAN.toFixed(1)}; c *= 1.0 - 0.22 * smoothstep(0.03, 0.38, max(textureLod(sShadeMap, su, 3.0).r - at, 0.7 * (textureLod(sShadeMap, su, 5.0).r - at))); } }
  diffuseColor.rgb = c;
  // Each slab lies a hair out of true, which is what makes a polished wall alive.
  n = normalize(n + (vec3(rH(cell + 1.0), rH(cell + 2.5), rH(cell + 3.5)) - 0.5) * 0.028 * slab * (1.0 - art));
  if (dot(n, V) < 0.02) n = normalize(n + V * (0.02 - dot(n, V)));
  gN = n; gCav = clamp(cav, 0.0, 1.0) * mix(1.0, 0.6, smoothstep(0.35, 0.95, -N.y)); gRough = clamp(gRough, 0.2, 1.0);
}`;
const PAL = {
  marble: { m: 1, cA: '#e6dfd2', cB: '#eee8de', cC: '#d9d2c7', cStain: '#a8997f', k: [1.25, 0.72, 0.75, 0.38] },
  dome: { m: 1, curved: 1, cA: '#ece5d8', cB: '#f2ede4', cC: '#e0d9ce', cStain: '#a8997f', k: [1.3, 0.8, 0.7, 0.4] },
  red: { cA: '#783a2d', cB: '#874637', cC: '#653026', cStain: '#3c2a24', k: [1.05, 0.46, 0.7, 0.86] },
  redPale: { cA: '#8a4a3a', cB: '#985948', cC: '#7c4033', cStain: '#4a352c', k: [1.05, 0.46, 0.5, 0.86] },
  buff: { cA: '#b79468', cB: '#c5a47a', cC: '#a98458', cStain: '#4a3c2e', k: [1.05, 0.46, 0.6, 0.88] },
};
let shared = null;
export async function dressedMaterials() {
  if (!shared) {
    const load = (f) => loadTex(f, { colour: false, repeat: false });
    const tall = async (p) => { const x = await p; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.needsUpdate = true; return x; };
    const skin = new Promise((ok, no) => new THREE.TextureLoader().load('assets/textures/coral_fort_wall_03.jpg', (x) => { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.colorSpace = THREE.SRGBColorSpace; ok(x); }, undefined, no));
    const [rel, inl, spa, spw, ins, sk] = await Promise.all([tall(loadLayers('mughal-reliefs.webp', 1024, 512, 8)), tall(loadLayers('mughal-inlay.webp', 1024, 512, 8)), load('spandrel.webp'), load('spandrel-white.webp'), load('inscription.webp'), skin]);
    shared = { rel, inl, spa, spw, ins, sk };
  }
  const out = {}, v = (x) => ({ value: x });
  for (const [name, P] of Object.entries(PAL)) {
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, envMapIntensity: P.m ? 1.1 : 1.3, shadowSide: THREE.DoubleSide });
    m.userData.surface = 'real'; m.defines = { ...(P.m ? { MARBLE: 1 } : {}), ...(P.curved ? { CURVED: 1 } : {}) };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { tRel: v(shared.rel), tInl: v(shared.inl), tSpa: v(shared.spa), tSpw: v(shared.spw), tIns: v(shared.ins), tSkin: v(shared.sk), cA: v(new THREE.Color(P.cA)), cB: v(new THREE.Color(P.cB)), cC: v(new THREE.Color(P.cC)), cStain: v(new THREE.Color(P.cStain)), uK: v(new THREE.Vector4(...P.k)), sShadeMap: groundShade.map, sShadeBox: groundShade.box, sShadeOn: groundShade.on });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 rl; attribute vec2 ruv; varying vec3 vP; varying vec3 vNw; varying vec2 vRuv; varying vec3 vRl; varying float vVar;')
        .replace('#include <project_vertex>', `#include <project_vertex>
  vec4 wq = vec4(transformed, 1.0); vec3 wn = objectNormal, oo = modelMatrix[3].xyz;
  #ifdef USE_INSTANCING
  wq = instanceMatrix * wq; wn = mat3(instanceMatrix) * (wn / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz))); oo += instanceMatrix[3].xyz;
  #endif
  vP = (modelMatrix * wq).xyz; vNw = normalize(mat3(modelMatrix) * wn); vRuv = ruv; vRl = rl; vVar = fract(sin(dot(oo, vec3(12.9898, 78.233, 37.719))) * 43758.5453);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + PARS)
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + BODY)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = gRough;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);')
        // Light goes a little way into marble and comes out warm: the edge of its shadows glows.
        .replace('#include <aomap_fragment>', `#include <aomap_fragment>
  reflectedLight.indirectDiffuse *= gCav; reflectedLight.indirectSpecular *= gCav * gCav * (gWax > 0.5 ? 0.8 : 0.25); reflectedLight.directDiffuse *= mix(0.6, 1.0, gCav); if (gWax < 0.5) reflectedLight.directSpecular *= 0.25;
  reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3(1.1, 1.04, 0.95), gWax);`);
      patchPart(s);
    };
    m.customProgramCacheKey = () => `dressed${P.m || 0}${P.curved || 0}`;
    out[name] = m;
  }
  return out;
}
// Give a model built from the older kit these stones instead: by [old material, new] pairs.
export function reskin(root, pairs) {
  const by = new Map(pairs), near = (m) => { if (by.has(m)) return by.get(m); if (m.userData.surface === 'lattice' || m.metalness > 0.3) return null; for (const [a, b] of pairs) if (m.isMeshStandardMaterial && a.color.equals(m.color)) return b; return null; };
  root.traverse((o) => { if (o.isMesh && !Array.isArray(o.material)) { const n = near(o.material); if (n) o.material = n; } });
  return root;
}
