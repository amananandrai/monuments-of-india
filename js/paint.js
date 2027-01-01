// How baked sculpture (js/baked.js) is painted. A material asks for one of these with
// userData.paint; js/surface.js applies it when the shader is compiled, so a clone of the material
// keeps it. Each reads the cavity shade in the vertex colour's red, and some the weights in `pw`.
const NOISE = /* glsl */ `
float rH(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float rN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(rH(i), rH(i + vec3(1, 0, 0)), f.x), mix(rH(i + vec3(0, 1, 0)), rH(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(rH(i + vec3(0, 0, 1)), rH(i + vec3(1, 0, 1)), f.x), mix(rH(i + vec3(0, 1, 1)), rH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float rF(vec3 p) { return 0.5 * rN(p) + 0.27 * rN(p * 2.03 + 7.1) + 0.15 * rN(p * 4.1 + 3.7) + 0.08 * rN(p * 8.3); }
`;
// A colossus: its world position, normal, cavity and paint handed to the fragment shader.
const colossus = (s, painted, body) => {
  s.vertexShader = s.vertexShader
    .replace('#include <common>', `#include <common>\nattribute vec3 color; varying float vCav; varying vec3 vP, vNw;${painted ? ' attribute vec4 pw; varying vec4 vPw;' : ''}`)
    .replace('#include <project_vertex>', `#include <project_vertex>\n  vCav = color.r; vP = (modelMatrix * vec4(transformed, 1.0)).xyz; vNw = normalize(mat3(modelMatrix) * objectNormal);${painted ? ' vPw = pw;' : ''}`);
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', `#include <common>\nvarying float vCav; varying vec3 vP, vNw;${painted ? ' varying vec4 vPw;' : ''}\nfloat gCav, gRough;\n${NOISE}`)
    .replace('#include <color_fragment>', `#include <color_fragment>\n  {\n    vec3 p = vP, N = normalize(vNw); float px = length(fwidth(p)); gCav = clamp(vCav, 0.0, 1.0);${body}\n  }`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = clamp(gRough, 0.05, 1.0);')
    // The sky's light reaches less far into the hollows.
    .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n  reflectedLight.indirectDiffuse *= gCav; reflectedLight.indirectSpecular *= gCav;');
};

export const PAINTS = {
  // Blackened steel out of doors: plates welded edge to edge, the seams ground flat; a dull sheen,
  // dust on the ledges and pale runs where the rain has carried it down.
  steel: (s) => colossus(s, false, `
    float a = atan(p.x, p.z + 1.0) * 9.0, row = floor(p.y / 3.4), al = a / 5.2 + 0.5 * mod(row, 2.0);
    vec2 f = vec2(0.5 - abs(fract(al) - 0.5), 0.5 - abs(fract(p.y / 3.4) - 0.5)) * vec2(5.2, 3.4);
    float seam = (1.0 - smoothstep(0.012, 0.03 + px, min(f.x, f.y))) * (1.0 - smoothstep(0.05, 0.35, px)), k = rH(vec3(floor(al), row, 3.0));
    float big = rF(p * 0.13), med = rF(p * 0.8), up = smoothstep(0.35, 0.95, N.y), run = smoothstep(0.55, 0.85, rN(vec3(p.x * 1.5, p.y * 0.1, p.z * 1.5)) * 0.75 + big * 0.25) * (1.0 - abs(N.y));
    diffuseColor.rgb *= (0.92 + 0.1 * k * (1.0 - smoothstep(0.1, 0.6, px)) + 0.2 * (med - 0.5)) * (1.0 - 0.08 * seam);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.1, 0.098, 0.095), up * (0.1 + 0.25 * med) + run * 0.09) * mix(0.5, 1.0, gCav);
    gRough = 0.46 + 0.18 * med + 0.22 * up + 0.08 * k;`),
  // Painted concrete, its colour and gloss at every vertex (pw): a little faded, dust on its
  // ledges, dark runs where the rain drains.
  concrete: (s) => colossus(s, true, `
    vec3 c = pow(vPw.rgb, vec3(2.2)); float near = 1.0 - smoothstep(0.004, 0.03, px);
    float big = rF(p * 0.16), med = rF(p * 0.9 + 4.0), fine = rN(p * 16.0), up = smoothstep(0.45, 0.95, N.y), lum = dot(c, vec3(0.3, 0.59, 0.11));
    c = mix(c, vec3(lum) * vec3(1.08, 1.0, 0.9), 0.06 + 0.14 * big) * (0.86 + 0.2 * med) * mix(1.0, 0.9 + 0.2 * fine, near);
    float run = smoothstep(0.55, 0.8, rN(vec3(p.x * 2.2, p.y * 0.12, p.z * 2.2)) * 0.7 + med * 0.3) * (1.0 - abs(N.y));
    c = mix(c, c * vec3(0.55, 0.5, 0.46), clamp(run * 0.4 + up * 0.3 * med, 0.0, 0.6)); c = mix(c, vec3(0.42, 0.36, 0.28), up * 0.16);
    diffuseColor.rgb = c * mix(vec3(0.42, 0.36, 0.34), vec3(1.0), gCav);
    gRough = mix(0.85, 0.42, vPw.a) + 0.1 * med + 0.15 * up;`),
  // The stucco people of a gopuram (InstancedMesh, vertexColors): each in its own cloth, the
  // instance's colour, with its skin, gold and dark painted apart (pw: skin, cloth, gold, dark; what
  // is left over is the sash and garland). One in five has a god's blue or green skin.
  stucco: (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 pw;').replace('#include <color_vertex>', `#include <color_vertex>
  #if defined(USE_COLOR) && defined(USE_INSTANCING_COLOR)
  {
    vec3 cl = instanceColor.rgb; float h = fract(sin(dot(instanceMatrix[3].xyz, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
    vec3 skin = h < 0.1 ? vec3(0.1, 0.27, 0.5) : h < 0.2 ? vec3(0.12, 0.36, 0.2) : mix(vec3(0.62, 0.34, 0.2), vec3(0.78, 0.5, 0.33), fract(h * 7.0));
    float rest = clamp(1.0 - pw.x - pw.y - pw.z - pw.w, 0.0, 1.0);
    vColor = color * (skin * pw.x + cl * pw.y + vec3(0.72, 0.46, 0.1) * pw.z + vec3(0.05, 0.035, 0.03) * pw.w + mix(cl.gbr, vec3(0.75, 0.16, 0.12), 0.4) * rest);
  }
  #endif`);
  },
};
