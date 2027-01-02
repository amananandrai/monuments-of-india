import * as THREE from 'three';
import { GLSL_NOISE } from './load.js';
import { patchPart } from '../surface.js';

// Painted concrete, for a colossal figure baked with its paint at every vertex (pw: red, green, blue, gloss)
// and the depth of its hollows (cav): a little faded, dust on its ledges, dark runs where the rain drains.
export function statuePaint() {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: 1.0, shadowSide: THREE.DoubleSide }); m.userData.surface = 'real';
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 pw; attribute float cav; varying vec4 vPw; varying float vCav; varying vec3 vP, vNw;').replace('#include <project_vertex>', '#include <project_vertex>\n vP = (modelMatrix * vec4(transformed, 1.0)).xyz; vNw = normalize(mat3(modelMatrix) * objectNormal); vPw = pw; vCav = cav;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vPw; varying float vCav; varying vec3 vP, vNw;\n${GLSL_NOISE}\nvec3 gN; float gCav, gRough;`)
      .replace('#include <color_fragment>', `
  vec3 p = vP, N = normalize(vNw), c = pow(vPw.rgb, vec3(2.2)); float px = length(fwidth(p)), near = 1.0 - smoothstep(0.004, 0.03, px), mid = 1.0 - smoothstep(0.03, 0.2, px);
  float big = rF(p * 0.16), med = rF(p * 0.9 + 4.0), fine = rN(p * 16.0), up = smoothstep(0.45, 0.95, N.y);
  float lum = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(c, vec3(lum) * vec3(1.08, 1.0, 0.9), 0.06 + 0.14 * big); c *= 0.86 + 0.2 * med; c *= mix(1.0, 0.9 + 0.2 * fine, near);
  float run = smoothstep(0.55, 0.8, rN(vec3(p.x * 2.2, p.y * 0.12, p.z * 2.2)) * 0.7 + med * 0.3) * (1.0 - abs(N.y));
  c = mix(c, c * vec3(0.55, 0.5, 0.46), clamp(run * 0.4 + up * 0.3 * med, 0.0, 0.6)); c = mix(c, vec3(0.42, 0.36, 0.28), up * 0.16);
  gCav = clamp(vCav * 1.16, 0.0, 1.0); c *= mix(vec3(0.42, 0.36, 0.34), vec3(1.0), gCav);
  vec3 b = vec3(rN(p * 9.0), rN(p * 9.0 + 7.0), rN(p * 9.0 + 13.0)) - 0.5; gN = normalize(N + b * 0.05 * mid); gRough = mix(0.85, 0.42, vPw.a) + 0.1 * med + 0.15 * up;
  diffuseColor.rgb = c;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(gRough, 0.05, 1.0);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.indirectDiffuse *= gCav; reflectedLight.indirectSpecular *= gCav;');
    patchPart(s);
  };
  m.customProgramCacheKey = () => 'statue-paint'; return m;
}
