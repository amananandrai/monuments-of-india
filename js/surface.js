import * as THREE from 'three';
import { detail } from './detail.js';
import './safe.js';
import { PAINTS } from './paint.js';

// Procedural surfaces for the stone, brick and earth materials. Everything is computed in the
// shader from world-space position, so no texture files are needed and a 1 m block is the same
// size on every model regardless of how its geometry was built. Each kind also adds a bump
// from the same pattern, weathering (grime and damp at the foot of walls, rain streaks, broad
// patches of soot and age; strongest on brick, about half on marble, none on gilt) and a small
// per-object tint so that repeated pieces don't look cloned. Water is its own kind: moving ripples
// that tilt the normal, so the sky reflects in a broken, shifting band instead of a flat sheen.
export const KINDS = { none: 0, masonry: 1, marble: 2, brick: 3, rock: 4, ground: 5, lattice: 6, tiles: 7, foliage: 8, water: 9, script: 10, frieze: 11, carved: 12, facade: 13, calligraphy: 14, pietra: 15, reliefs: 16, banded: 17, paving: 18, plates: 19, reeds: 20, copper: 21, giltsheet: 22, terracotta: 23, plaques: 24, scallop: 25, cladding: 26, blocks: 27, terrain: 28, sheet: 29, deck: 30 };

// Seconds since the page opened, shared by every water material; main.js advances it each frame.
export const waterTime = { value: 0 };
// The colour of the open land (--ground), which the open edges of lawns and water fade into.
export const landColor = { value: new THREE.Color() };
// The monument mirrored in its sea, river or lake: main.js renders it each frame into map, and
// matrix takes a point on the water to where it lands in that image.
export const reflection = { map: { value: null }, matrix: { value: new THREE.Matrix4() }, on: { value: 0 }, y: { value: 0 } };
// The way to the sun (js/main.js), for the shadow of a pool's rim on its water.
export const sunWay = { value: new THREE.Vector3(0, 1, 0) };

// Photo textures (CC0, Poly Haven) are registered by key and blended in by triplanar projection.
// The shade a building casts on the ground at its foot, so a wall does not meet a lawn or a
// pavement along a hard line. main.js draws the shown monument once from straight above into `map`
// (each texel the height of the highest thing there, 0 to 1 over SHADE_SPAN metres); a surface that
// faces up is then darkened where the blurred map stands well above it: at the foot of a wall,
// under an eave, in the corner of a court, on a terrace beside a tower. box is the map's footprint
// in the world (min x, min z, width, depth).
export const SHADE_SPAN = 8;
// Photographs of turf and bare soil (js/textures.js loads them; until then, their average greys).
// Lawns, earth and the open land take their grain from these and their colour from themselves.
const grey = (v) => { const t = new THREE.DataTexture(new Uint8Array([v, v, v, 255]), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
export const groundPhotos = { turf: { value: grey(69) }, soil: { value: grey(65) } };
// How weathered the monument shown is, 0 (new or freshly kept) to 1 (js/weather.js).
export const stoneAge = { value: 0.5 };
export const groundShade = { map: { value: null }, box: { value: new THREE.Vector4(0, 0, 1, 1) }, on: { value: 0 } };

// The Anatomy view (js/anatomy.js): every vertex of a tagged component carries its number, and
// the shader tints by it. mode 0 draws the monument as it is; mode 1 tints each component with its
// colour from `pal` (a strip of 64 colours, one per number). With `sel` set, that component alone
// is tinted and everything else is greyed and dimmed, so it stands out.
const PART_SLOTS = 64;
const partPal = new THREE.DataTexture(new Uint8Array(PART_SLOTS * 4), PART_SLOTS, 1);
partPal.colorSpace = THREE.SRGBColorSpace;
export const partView = { mode: { value: 0 }, sel: { value: 0 }, pal: { value: partPal } };
// colours[n] is the colour (any CSS colour three.js reads) of component number n.
export function setPartColours(colours) {
  const c = new THREE.Color(), d = partPal.image.data;
  d.fill(0);
  colours.forEach((hex, n) => {
    if (!hex || n >= PART_SLOTS) return;
    // The strip is read as sRGB, so it holds the colour as written (getHex gives it back so).
    const h = c.set(hex).getHex();
    d.set([(h >> 16) & 255, (h >> 8) & 255, h & 255, 255], n * 4);
  });
  partPal.needsUpdate = true;
}
const PART_TINT = /* glsl */ `
  if (sPartMode > 0.5) {
    float pN = floor(vPart + 0.5);
    float pL = dot(outgoingLight, vec3(0.299, 0.587, 0.114));
    vec4 pT = texture2D(sPartPal, vec2((min(pN, ${PART_SLOTS - 1}.0) + 0.5) / ${PART_SLOTS}.0, 0.5));
    // A number with no colour set is a component the view does not list: drawn as untagged.
    if (pT.a < 0.5) pN = 0.0;
    vec3 pC = pT.rgb * (0.3 + 0.9 * pL);
    if (sPartSel > 0.5) {
      outgoingLight = abs(pN - sPartSel) < 0.5 ? mix(outgoingLight, pC, 0.6) : mix(vec3(pL), outgoingLight, 0.3) * 0.55;
    } else if (pN > 0.5) {
      outgoingLight = mix(outgoingLight, pC, 0.42);
    } else {
      outgoingLight = mix(vec3(pL), outgoingLight, 0.55) * 0.9;
    }
  }`;
export function patchPart(shader) {
  shader.uniforms.sPartMode = partView.mode;
  shader.uniforms.sPartSel = partView.sel;
  shader.uniforms.sPartPal = partView.pal;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float part;\nvarying float vPart;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vPart = part;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying float vPart;\nuniform float sPartMode;\nuniform float sPartSel;\nuniform sampler2D sPartPal;')
    .replace('#include <opaque_fragment>', PART_TINT + '\n#include <opaque_fragment>');
}

export const PHOTOS = {};
// Sets are fetched when a material that wants one is first drawn: js/textures.js puts its loader here.
export const photoRequest = { load: null };
const surfaced = new Set();
// The carvings of the monument on show (js/carving.js), and the materials drawn with them.
export const reliefMap = { value: null }, inlayMap = { value: null };
export const reliefOn = (m) => { if (!m.userData.relief) { m.userData.relief = true; m.needsUpdate = true; } };
export const surfaceOf = (m) => guess(m), isRendered = (m) => rendered(m);
export function photoLoaded(key) { surfaced.forEach((m) => { if (m.userData.photoUsed === key) m.needsUpdate = true; }); }

const COMMON = /* glsl */ `
varying vec3 vSurfPos;
varying vec3 vSurfNormal;
varying float vSurfVar;
#ifdef SURF_RELIEF
varying vec4 vRel;
uniform highp sampler2DArray sRel; // normal x and y in red and green; height in blue
uniform highp sampler2DArray sInl; // coloured stones let into the face, and where
vec4 sStone = vec4(0.0);
#endif
#ifdef SURF_PHOTO
uniform sampler2D sPhoto;
uniform vec3 sPhotoAvg;
uniform float sPhotoScale;
uniform float sPhotoMix;
#ifdef SURF_NR
uniform sampler2D sNR; // normal x, y in red and green; roughness in blue
uniform float sNRRough; // the roughness map's average
#endif
#endif
float sHash(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float sNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(sHash(i), sHash(i + vec3(1, 0, 0)), f.x), mix(sHash(i + vec3(0, 1, 0)), sHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(sHash(i + vec3(0, 0, 1)), sHash(i + vec3(1, 0, 1)), f.x), mix(sHash(i + vec3(0, 1, 1)), sHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float sFbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * sNoise(p); p *= 2.03; a *= 0.5; } return s; }
#ifdef SURF_PATCH
uniform vec4 sPatchB, sPatchF; // footprint (min x, min z, max x, max z); fade margins (min x, max x, min z, max z)
uniform vec3 sLand;
#endif
#if SURF_KIND == 28
uniform vec3 tRockA, tRockB, tRockC, tCover, tSnowCol;
uniform vec4 tWet; // a straight water's edge: its inland normal (x, z), its offset, and the width (m) of wet ground beside it (0 for none)
uniform vec4 tPar; // the slope (normal's y) below which rock shows; the depth of a bed of rock (m); the snow line (m); how far the cover is forest canopy (0 to 1)
#endif
#if SURF_KIND != 9
uniform sampler2D sShadeMap;
uniform vec4 sShadeBox;
uniform float sShadeOn;
#endif
#if SURF_KIND == 5 || SURF_KIND == 18 || SURF_KIND == 28 || defined(SURF_PATCH)
uniform sampler2D sTurf, sSoil;
// Turf or earth of colour b at p (x and z, metres; px: metres a pixel), and its height in h. Green is turf: its colour
// drawn towards real grass, greener and drier in patches, worn to the soil here and there. Sandy
// colours are earth: lighter and darker beds of it, with dry grass in drifts. Each photograph is
// laid at two sizes and turns, so its repeat does not show; far off, the patches are left. Colours that are neither
// (asphalt, timber) are mottled and no more. worn: how far the turf is trodden away.
vec3 sEarth(vec3 b, vec2 p, float px, float worn, out float h) {
  mat2 ro = mat2(0.8, 0.6, -0.6, 0.8);
  float lum = dot(b, vec3(0.3, 0.59, 0.11)), green = smoothstep(0.0, 0.16, (b.g - b.r) / max(b.g, 0.01)), sandy = (1.0 - green) * smoothstep(0.08, 0.2, (b.r - b.b) / max(b.r, 0.01)) * smoothstep(0.07, 0.13, lum);
  float big = sFbm(vec3(p * 0.021, 4.0)) * 1.07, med = sFbm(vec3(p * 0.16, 8.0)) * 1.07, e = sNoise(vec3(p * 1.3, 1.0)) - 0.5, e2 = sNoise(vec3(p * 5.0, 2.0)) - 0.5;
  float tl = dot(texture2D(sTurf, p * 0.31).rgb * 0.6 + texture2D(sTurf, ro * p * 0.083).rgb * 0.4, vec3(0.333)) / 0.0588;
  float sl = dot(texture2D(sSoil, p * 0.36).rgb * 0.6 + texture2D(sSoil, ro * p * 0.09).rgb * 0.4, vec3(0.333)) / 0.0523;
  float dry = smoothstep(0.34, 0.74, big * 0.6 + med * 0.4), field = smoothstep(0.38, 0.68, sFbm(vec3(p * 0.006, 2.0)) * 1.07) * smoothstep(0.1, 0.8, px);
  vec3 turf = mix(b * 0.72, mix(vec3(0.098, 0.13, 0.034), vec3(0.19, 0.185, 0.066), dry) * clamp(lum / 0.19, 0.6, 1.25), 0.72);
  turf = mix(turf, vec3(0.2, 0.185, 0.075), 0.45 * field) * mix(1.0, clamp(tl, 0.3, 2.0), 0.75);
  vec3 soil = mix(vec3(0.3, 0.215, 0.13), vec3(0.4, 0.3, 0.195), med) * mix(1.0, clamp(sl, 0.4, 1.7), 0.5);
  float bare = max(smoothstep(0.64, 0.78, med * 0.72 + big * 0.36 + e * 0.1) * mix(0.75, 0.3, smoothstep(0.15, 1.2, px)), smoothstep(0.35, 0.65, worn + e * 0.55 + e2 * 0.3) * step(0.01, worn));
  vec3 lawn = mix(turf, soil, bare);
  vec3 earth = b * 0.9 * mix(0.82, 1.12, med) * mix(1.0, clamp(sl, 0.4, 1.7), 0.5) * mix(vec3(1.0), vec3(0.94, 0.9, 0.8), dry * 0.6);
  float drift = smoothstep(0.5, 0.68, big * 0.5 + med * 0.5 + e * 0.12 + (tl - 1.0) * 0.06);
  earth = mix(earth, mix(vec3(0.2, 0.18, 0.075), b * 0.55, 0.4) * mix(1.0, clamp(tl, 0.3, 2.0), 0.7), drift * 0.6);
  h = mix(sl, tl, green * (1.0 - bare)) * 0.55 * (1.0 - smoothstep(0.02, 0.1, px)) * max(green, sandy);
  return mix(mix(b * (0.84 + 0.32 * med + 0.1 * e2), earth, sandy), lawn, green);
}
#endif
#ifdef SURF_WORN
uniform vec4 sWornB; // the edges of a lawn or pavement (min x, min z, max x, max z)
float sEdge(vec2 p) { return min(min(p.x - sWornB.x, sWornB.z - p.x), min(p.y - sWornB.y, sWornB.w - p.y)); }
#endif
uniform float sAge;
#if SURF_KIND == 9
varying vec4 vEdge, vRim; // a pool's measures (js/pools.js)
uniform vec3 sSun;
float sWall = 0.0; vec3 sWallN = vec3(0.0, 1.0, 0.0);
// How far inside the pool the point "by" metres from here lies; negative outside.
float sInside(vec2 by) {
  if (vEdge.w < -500.0) return vEdge.z - length(vEdge.xy + by);
  vec4 d = vEdge + vec4(by.x, -by.x, by.y, -by.y); return min(min(d.x, d.y), min(d.z, d.w));
}
uniform float sTime;
#ifdef SURF_REFLECT
uniform sampler2D sReflMap;
uniform mat4 sReflMatrix;
uniform float sReflOn;
uniform float sReflY;
#endif
uniform vec3 sWave; // wavelength in metres, speed, steepness
// Wave height in metres: four octaves of drifting noise, each turning in a new direction. An octave
// fades out once its wavelength nears a few pixels (fw is metres per pixel), so distant water stays calm.
float sWaterH(vec2 p, float fw) {
  float t = sTime * sWave.y, h = 0.0, a = 1.0, f = 1.0 / sWave.x;
  vec2 dir = vec2(0.8, 0.6);
  for (int i = 0; i < 4; i++) {
    float fade = 1.0 - smoothstep(0.12, 0.35, fw * f);
    h += a * fade * sNoise(vec3(p * f + dir * t * f * sWave.x * 0.25, t * 0.35 + float(i) * 7.1));
    f *= 2.13; a *= 0.48; dir = vec2(-dir.y * 0.9 + dir.x * 0.44, dir.x * 0.9 + dir.y * 0.44);
  }
  return h * sWave.x * sWave.z;
}
#endif
// The openings of a pierced stone screen (jali): octagons on a 22 cm grid with a small diamond
// between each four, the pattern of Mughal and Rajput screens. 1 in an opening, 0 on the stone.
float sJaliHole(vec2 uv) {
  vec2 p = abs(fract(uv / 0.22) - 0.5);
  float oct = step(max(p.x, p.y), 0.34) * step(p.x + p.y, 0.47);
  float dia = step(1.0 - p.x - p.y, 0.13);
  return max(oct, dia);
}
// Face coordinates: horizontal faces use (x, z); walls use their horizontal axis and height.
vec2 sFaceUV(vec3 p, vec3 n) { vec3 a = abs(n); return a.y > 0.7 ? p.xz : vec2(a.x > a.z ? p.z : p.x, p.y); }
// Running-bond joints for blocks of size s: returns 1 on a joint, 0 on the face of a block.
float sJoints(vec3 p, vec3 n, vec2 s, out vec2 cell) {
  vec2 uv = sFaceUV(p, n) / s;
  float row = floor(uv.y);
  uv.x += 0.5 * mod(row, 2.0);
  cell = floor(uv);
  vec2 f = fract(uv), d = min(f, 1.0 - f) * s;
  return 1.0 - smoothstep(0.012, 0.035, min(d.x, d.y));
}
// Dressed stone, as the rebuilt monuments (js/real) have it: courses of one depth, the stones of
// each course cut to their own length and never in line with the course below. ed: metres to the
// nearest joint; id: the stone's own number, from which its colour and tilt come.
#if SURF_KIND == 2
  #define S_COURSE 0.72
#elif defined(SURF_RUBBLE)
  #define S_COURSE 0.26
#else
  #define S_COURSE 0.46
#endif
float sStones(vec3 p, vec3 n, out vec3 id) {
  vec3 a = abs(n);
  float side = a.y > 0.7 ? 2.0 : a.x > a.z ? 1.0 : 0.0;
  vec2 uv = sFaceUV(p, n);
  #ifdef SURF_RUBBLE
  uv += (vec2(sNoise(p * 1.7), sNoise(p * 1.3 + 7.0)) - 0.5) * vec2(0.3, 0.18);
  #endif
  // Floors are laid in broad flags, not in courses.
  float deep = side > 1.5 ? max(S_COURSE, 0.8) : S_COURSE;
  float row = floor(uv.y / deep), h = sHash(vec3(row, 9.0, side + 1.0));
  #if SURF_KIND == 2
  float wid = 1.1 + 0.35 * h;
  #elif defined(SURF_RUBBLE)
  float wid = side > 1.5 ? 0.8 + 0.4 * h : 0.3 + 0.4 * h;
  #else
  float wid = side > 1.5 ? 0.75 + 0.5 * h : 0.85 + 0.5 * h;
  #endif
  float al = uv.x / wid + 7.0 * sHash(vec3(row, 3.0, side + 1.0));
  vec2 f = vec2(fract(al) * wid, fract(uv.y / deep) * deep);
  id = vec3(floor(al), row, side + 11.0);
  return min(min(f.x, wid - f.x), min(f.y, deep - f.y));
}
vec3 sPerturb(vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection) {
  vec3 vSigmaX = safeDir(dFdx(surf_pos), vec3(0.0)), vSigmaY = safeDir(dFdy(surf_pos), vec3(0.0));
  vec3 R1 = cross(vSigmaY, surf_norm), R2 = cross(surf_norm, vSigmaX);
  float fDet = dot(vSigmaX, R1) * faceDirection;
  vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
  return safeDir(abs(fDet) * surf_norm - vGrad, surf_norm);
}
`;

// Cuts the lattice holes out, while they are big enough on screen not to shimmer. It runs at the
// clipping stage, before any colour or lighting work. Shadows come from the stone around the
// screen, since the shadow pass draws with its own material.
const JALI_CUT = /* glsl */ `
#if SURF_KIND == 6
  {
    if (length(fwidth(vSurfPos)) < 0.075 && sJaliHole(sFaceUV(vSurfPos, normalize(vSurfNormal))) > 0.5) discard;
  }
#endif`;

const PATTERN = /* glsl */ `
  vec3 sp = vSurfPos, sn = safeDir(vSurfNormal, vec3(0.0, 1.0, 0.0));
  float sFw = length(fwidth(sp));
  float sNear = 1.0 - smoothstep(0.04, 0.16, sFw);
  // A carved band (js/carving.js): looked into at an angle on desktops, so that its figures stand
  // out from the ground behind them; the hollows are shaded by how far they lie below their surroundings.
  float sArt = 0.0, sCav = 1.0; vec3 sCut = vec3(0.0);
#ifdef SURF_RELIEF
  {
    vec2 rdx = dFdx(vRel.xy), rdy = dFdy(vRel.xy);
    if (vRel.w > 20.0) {
      // Inlay: flat, polished, its pieces a hair apart.
      sStone = textureGrad(sInl, vec3(vRel.x, fract(vRel.y), floor(vRel.w + 0.5) - 21.0), rdx, rdy);
      sArt = 0.6;
    } else if (abs(vRel.z) > 0.01) {
      float rl = floor(vRel.w + 0.5) - 1.0, rh = abs(vRel.z), rd = clamp(rh * 0.1, 0.015, 0.14), rmid = 1.0 - smoothstep(0.06, 0.25, sFw / max(rh, 0.25) * 0.8);
      vec2 ru = vec2(vRel.x, fract(vRel.y)); vec3 rT = normalize(vec3(sn.z, 0.0, -sn.x) + vec3(1e-5)), rB = cross(sn, rT);
      // A negative height: the band stands upright, up the side of a door.
      if (vRel.z < 0.0) { vec3 was = rT; rT = rB; rB = -was; }
      #ifdef SURF_PARALLAX
      if (rmid > 0.01) {
        vec3 rV = normalize(cameraPosition - sp), vt = vec3(dot(rV, rT), dot(rV, rB), abs(dot(rV, sn)));
        float d = 0.0, st = 1.0 / 12.0, hh = 1.0 - textureGrad(sRel, vec3(ru, rl), rdx, rdy).b, ph = hh, pd = 0.0;
        vec2 dv = -vt.xy / max(vt.z, 0.3) * rd * vec2(0.5, 1.0) / rh * st * rmid;
        for (int i = 0; i < 12; i++) { if (d >= hh) break; pd = d; ph = hh; d += st; ru += dv; hh = 1.0 - textureGrad(sRel, vec3(ru, rl), rdx, rdy).b; }
        float a = hh - d, b = ph - pd; ru -= dv * clamp(a / min(a - b, -1e-4), 0.0, 1.0);
      }
      #endif
      ru.y = clamp(ru.y, 0.002, 0.998);
      vec3 rc = textureGrad(sRel, vec3(ru, rl), rdx, rdy).rgb;
      // (Never finer than the pixel, or far bands would glitter.)
      vec2 rs = vec2(textureSize(sRel, 0).xy); float rq = 0.5 * log2(max(max(dot(rdx * rs, rdx * rs), dot(rdy * rs, rdy * rs)), 1.0)), rb = log2(rs.x / 1024.0);
      float lo = textureLod(sRel, vec3(ru, rl), max(4.0 + rb, rq + 1.5)).b, l2 = textureLod(sRel, vec3(ru, rl), max(2.2 + rb, rq + 0.7)).b;
      vec2 rn = (rc.xy * 2.0 - 1.0) * rd / rh * 9.0;
      sCut = (rT * rn.x + rB * rn.y) * (1.0 - 0.6 * smoothstep(3.0, 6.0, rq)); sArt = 1.0;
      sCav = clamp(0.55 + 0.5 * rc.b + (rc.b - lo) + 2.4 * (rc.b - l2) * (0.15 + 0.85 * rmid), 0.2, 1.2);
    }
  }
#endif
  vec3 sTilt = vec3(0.0);
  float sTint = 1.0, sH = 0.0, sRough = 0.0, sPhotoK = 1.0;
  vec3 sCol = vec3(1.0);
  vec2 sCell;
#if SURF_KIND == 1
  // (The stones themselves are drawn with the weathering, below.)
  sTint = 0.98;
#elif SURF_KIND == 2
  sTint = 0.995;
  sRough = -0.12;
#elif SURF_KIND == 3
  float j = sJoints(sp, sn, vec2(0.42, 0.12), sCell) * (1.0 - smoothstep(0.015, 0.06, sFw));
  float b = sHash(vec3(sCell, 7.0));
  sTint = mix(0.84 + 0.26 * b + 0.1 * (sFbm(sp * 0.5) - 0.5), 1.3, j);
  sH = -j * 0.8 + sNoise(sp * 10.0) * 0.2;
#elif SURF_KIND == 4
  float big = sFbm(sp * 0.12), fine = sFbm(sp * 1.1);
  sTint = 0.72 + 0.42 * big + 0.16 * (fine - 0.5);
  sH = big * 2.0 + fine;
#elif SURF_KIND == 5
  // (The cut side of a lawn or a bank, seen from the ground, is soil.)
  if (sn.y < 0.12) diffuseColor.rgb = sEarth(diffuseColor.rgb, vec2(sp.x + sp.z, sp.y), sFw, 1.6, sH);
  else {
    float sWorn = 0.0;
    #ifdef SURF_WORN
    sWorn = 1.0 - smoothstep(0.1, 1.5, sEdge(sp.xz));
    #endif
    diffuseColor.rgb = sEarth(diffuseColor.rgb, sp.xz, sFw, sWorn, sH);
  }
#elif SURF_KIND == 28
  // Terrain (js/parts/terrain.js): rock and cover decided at every pixel, not at the vertices of a
  // coarse grid. Rock shows where the ground is steep, the line between the two ragged, and breaks
  // through gentler slopes as outcrops; it lies in beds that dip a little and waver, each bed one
  // of the site's three rock colours, with a dark joint under it and upright cracks across it. The
  // cover (grass, forest floor, sand) has broad patches of greener and drier ground; where rock
  // and cover meet there is scree; above the snow line, snow on all but the steepest faces. The
  // fine detail fades out with distance (tFar), so far ranges do not shimmer.
  float tFar = 1.0 - smoothstep(1.5, 6.0, sFw);
  float tBig = sFbm(sp * 0.012 + 3.0), tMid = sFbm(sp * 0.07), tFine = mix(0.5, sFbm(sp * 0.6), tFar);
  float tUp = sn.y + 0.16 * (tMid - 0.5) + 0.1 * (tFine - 0.5);
  float tRock = 1.0 - smoothstep(tPar.x - 0.05, tPar.x + 0.05, tUp);
  tRock = max(tRock, 0.85 * smoothstep(0.6, 0.68, tMid * 0.7 + tFine * 0.3) * (1.0 - smoothstep(0.9, 0.995, sn.y)));
  // Open sand (no slope given for rock): no rock at all, and wind ripples across it instead.
  float tSand = step(tPar.x, 0.0);
  tRock *= 1.0 - tSand;
  float tBed = (sp.y + 0.22 * sp.x + 0.09 * sp.z) / tPar.y + 0.9 * (tMid - 0.5) + 2.2 * (tBig - 0.5);
  float tPick = sHash(vec3(floor(tBed), 3.0, 7.0));
  vec3 tR = tPick < 0.34 ? tRockA : (tPick < 0.67 ? tRockB : tRockC);
  float tJoint = (1.0 - smoothstep(0.0, 0.12, fract(tBed))) * (1.0 - smoothstep(0.1, 0.4, sFw / tPar.y));
  float tCrack = smoothstep(0.62, 0.8, sNoise(vec3(sp.x * 0.35, sp.y * 0.03, sp.z * 0.35))) * tFar;
  tR *= (0.8 + 0.34 * tMid + 0.2 * (tFine - 0.5)) * (1.0 - 0.14 * tJoint) * (1.0 - 0.2 * tCrack);
  vec3 tC = tCover * (0.82 + 0.32 * tBig + 0.16 * (tMid - 0.5) + 0.12 * (tFine - 0.5));
  tC = mix(tC, tC * vec3(1.18, 1.04, 0.78), 0.6 * (1.0 - tPar.w) * smoothstep(0.5, 0.75, sFbm(sp * 0.02 + 11.0)));
  // Forest seen from above: the crowns of the trees as close-set clumps, lit on top and dark
  // between, merging into an even green with distance. A hillside reads as wooded without a tree
  // being planted on every metre of it.
  float tCrown = mix(0.5, sNoise(sp * vec3(0.3, 0.12, 0.3)) * 0.65 + sNoise(sp * vec3(0.75, 0.3, 0.75)) * 0.35, 1.0 - smoothstep(0.6, 3.0, sFw));
  tC *= mix(1.0, 0.55 + 0.9 * tCrown, tPar.w);
  // Wet ground beside the water: the cover darkens and shines for a few metres inland of the
  // water's edge, the line wavering as the last wave left it.
  float tWetK = tWet.w > 0.0 ? 1.0 - smoothstep(0.0, tWet.w, dot(sp.xz, tWet.xy) + tWet.z + 4.0 * (tMid - 0.5)) : 0.0;
  tC *= mix(1.0, 0.58, tWetK);
  { float th; tC = mix(sEarth(tCover, sp.xz, sFw, 0.0, th) * mix(1.0, 0.58, tWetK), tC, max(tPar.w, tSand)); tFine += 0.5 * th * (1.0 - tPar.w); }
  vec3 tCol = mix(tC, tR, tRock);
  tCol = mix(tCol, mix(tRockB, tCover, 0.35) * (0.85 + 0.3 * tFine), 2.0 * tRock * (1.0 - tRock));
  float tSnow = smoothstep(0.0, 14.0, sp.y - tPar.z - 30.0 * (tBig - 0.5) - 10.0 * (tMid - 0.5)) * smoothstep(0.35, 0.6, tUp);
  sCol = mix(tCol, tSnowCol, tSnow);
  float tRipple = tSand * (1.0 - smoothstep(0.12, 0.45, sFw)) * sin((sp.x * 0.9 + sp.z * 0.35) * 5.0 + 5.0 * tMid + 2.0 * tFine);
  sH = mix(tFine * 0.4 + tPar.w * tCrown * 2.5 + 0.5 * tRipple, tMid * 2.0 + tFine * 1.2 - tJoint * 1.5 - tCrack, tRock) * (1.0 - tSnow);
  sRough = -0.25 * tSnow - 0.4 * tWetK * (1.0 - tRock);
  sPhotoK = tRock * (1.0 - tSnow);
#elif SURF_KIND == 6
  // Up close the holes are cut out (see JALI_CUT); further away, where they would shimmer, the
  // screen darkens by the share of it that is open.
  float hole = sJaliHole(sFaceUV(sp, sn));
  float sFar = smoothstep(0.075, 0.13, sFw);
  // (Two fifths of it is open, onto the dark.)
  sTint = mix(mix(1.0, 0.16, hole), 0.55, sFar);
  sH = -hole * (1.0 - sFar);
#elif SURF_KIND == 7
  vec2 q = sFaceUV(sp, sn) / 0.34;
  float d = abs(fract(q.x + q.y) - 0.5) + abs(fract(q.x - q.y) - 0.5);
  float line = (1.0 - smoothstep(0.03, 0.08, abs(d - 0.5))) * (1.0 - smoothstep(0.02, 0.06, sFw));
  sTint = 0.9 + 0.2 * sHash(vec3(floor(q.x + q.y), floor(q.x - q.y), 1.0)) + 0.6 * line;
  sH = line * 0.5;
  sRough = -0.25;
#elif SURF_KIND == 29
  // Roofing sheets: ribs running down the slope, each sheet about a metre wide and two and a half
  // long with its own weathering, a shadow where one laps the next, and rust and dirt washed down.
  if (sn.y > 0.04 && sn.y < 0.985) {
    vec2 dn = normalize(sn.xz); float u = dot(sp.xz, vec2(-dn.y, dn.x)), v = sp.y / max(0.12, sqrt(1.0 - sn.y * sn.y));
    float rib = abs(fract(u / 0.3) - 0.5) * 2.0, rk = 1.0 - smoothstep(0.05, 0.16, sFw), lap = fract(v / 2.5);
    vec2 sh = vec2(floor(u / 1.05), floor(v / 2.5));
    sTint = 0.84 + 0.14 * sHash(vec3(sh, 5.0)) + 0.16 * sFbm(sp * 0.22);
    sTint *= 1.0 - 0.3 * (1.0 - smoothstep(0.0, 0.05, lap)) * (1.0 - smoothstep(0.08, 0.3, sFw));
    sTint *= 1.0 - 0.2 * smoothstep(0.74, 0.97, rib) * rk;
    float run = sNoise(vec3(u * 1.7, v * 0.16, 2.0)) * sNoise(vec3(u * 5.0, v * 0.3, 6.0));
    sCol = mix(vec3(1.0), vec3(0.62, 0.48, 0.4), smoothstep(0.28, 0.62, run) * 0.75);
    sH = smoothstep(0.62, 0.95, rib) * 0.5 * rk;
    sRough = 0.12 * run;
  }
#elif SURF_KIND == 30
  // A flat roof: screed in bays of some four metres between tarred joints, patched and stained where
  // the rain stands.
  if (sn.y > 0.9) {
    vec2 q = sp.xz / 4.2, f = abs(fract(q) - 0.5) * 4.2; float e = 2.1 - max(f.x, f.y);
    float wet = smoothstep(0.42, 0.66, sFbm(sp * 0.13 + 4.0)), fine = sFbm(sp * 1.4);
    sTint = (0.84 + 0.14 * sHash(vec3(floor(q), 9.0)) + 0.16 * (fine - 0.5)) * mix(1.0, 0.66, wet);
    sTint *= 1.0 - 0.5 * (1.0 - smoothstep(0.03, 0.09 + sFw, e));
    sCol = mix(vec3(1.0), vec3(0.94, 0.97, 0.9), wet);
  }
#elif SURF_KIND == 8
  float clump = sNoise(sp * 1.6), leaf = sNoise(sp * 7.0);
  sTint = 0.68 + 0.5 * clump + 0.18 * (leaf - 0.5);
  sH = clump * 1.2 + leaf * 0.6;
  sRough = 0.1;
#elif SURF_KIND == 10
  // Incised names: lines of short strokes, 9 cm characters on 14 cm lines. From further off the
  // strokes merge into faint lines of text, then into an even tone.
  vec2 uv = sFaceUV(sp, sn);
  vec2 g = vec2(uv.x / 0.09, uv.y / 0.14), gf = fract(g);
  float word = step(0.18, sHash(vec3(floor(g.x / 6.0), floor(g.y), 5.0)));
  float ink = word * step(0.45, sHash(vec3(floor(g), 3.0))) * step(0.25, gf.x) * step(gf.x, 0.6) * step(0.2, gf.y) * step(gf.y, 0.8);
  float line = word * step(0.2, gf.y) * step(gf.y, 0.8) * 0.45;
  float sMid = smoothstep(0.006, 0.02, sFw), sFar = smoothstep(0.03, 0.08, sFw);
  sTint = mix(mix(mix(1.0, 0.45, ink), mix(1.0, 0.7, line), sMid), 0.9, sFar);
  sH = -ink * 0.4 * (1.0 - sMid);
#elif SURF_KIND == 11
  // A carved band: a row of rosettes on a 42 cm repeat, some left plain so the run is not mechanical.
  vec2 uv = sFaceUV(sp, sn);
  float along = uv.x / 0.42, cell = floor(along);
  float flower = 1.0 - smoothstep(0.05, 0.16, abs(length(vec2(fract(along) - 0.5, fract(uv.y / 0.42) - 0.5)) - 0.22));
  float petal = step(0.28, sHash(vec3(cell, floor(uv.y / 0.42), 4.0)));
  sTint = mix(1.0, 0.68, flower * petal * sNear) * mix(1.0, 0.9, 1.0 - sNear);
  sH = flower * petal;
#elif SURF_KIND == 12
  // Carved stone, for sculpture: a fine chisel grain over a broad mottle, and no joints.
  float big = sFbm(sp * 0.35), fine = sNoise(sp * 9.0);
  sTint = 0.9 + 0.18 * big + 0.08 * (fine - 0.5);
  sH = fine * 0.35 + big * 0.25;
#elif SURF_KIND == 19 || SURF_KIND == 27
  // Cast bronze in plates, as the cladding of the Statue of Unity: plates about 3.2 m wide and 2.4 m
  // high in staggered courses, their joints fine dark lines, each plate's patina a shade different.
  // Or (27) a statue built of granite blocks, as Thiruvalluvar's: blocks about 2.2 by 1.5 m, their
  // joints darker and each block's stone a shade different.
  // The joints are worked out in space, not on a flat projection, so they run true over a curved
  // body: a joint plane x = c crosses the surface in a line whose width on the surface grows as the
  // surface turns towards it, so each axis's distance is divided by how far it lies along the skin.
  #if SURF_KIND == 27
  vec3 sPlSz = vec3(2.2, 1.5, 2.2), sPlQ = sp / sPlSz;
  #else
  vec3 sPlSz = vec3(3.2, 2.4, 3.2), sPlQ = sp / sPlSz;
  #endif
  float sPlRow = floor(sPlQ.y);
  sPlQ.xz += 0.5 * mod(sPlRow, 2.0);
  vec3 sPlCell = floor(sPlQ), sPlF = fract(sPlQ), sPlD = min(sPlF, 1.0 - sPlF) * sPlSz;
  vec3 sPlAl = sqrt(max(vec3(1e-3), 1.0 - sn * sn));
  float sPlJ = min(min(sPlD.x / sPlAl.x, sPlD.y / sPlAl.y), sPlD.z / sPlAl.z);
  float sPlSeam = (1.0 - smoothstep(0.015, 0.05, sPlJ)) * sNear;
  float sPlPat = sHash(sPlCell + 7.0);
  #if SURF_KIND == 27
  sTint = (0.92 + 0.14 * sPlPat) * mix(1.0, 0.62, sPlSeam);
  sH = -0.8 * sPlSeam;
  #else
  sTint = (0.96 + 0.06 * sPlPat) * mix(1.0, 0.86, sPlSeam);
  sH = -0.35 * sPlSeam;
  #endif
  sRough = 0.06 * (sPlPat - 0.5);
#elif SURF_KIND == 20
  // A penbey parapet: bundles of tamarisk twigs laid with their cut ends outwards and painted
  // maroon, so the band reads as a dense stubble of dark-edged ends in courses about 22 cm deep,
  // each bundle a shade different. Its top and underside are plain. From further off, an even,
  // slightly mottled tone.
  vec2 uv = sFaceUV(sp, sn);
  float sRdC = floor(uv.y / 0.22), sRdB = floor(uv.x / 0.5 + 0.5 * mod(sRdC, 2.0));
  float sRdEnd = sNoise(vec3(uv * 34.0, 1.0)), sRdFine = sNoise(vec3(uv * 80.0, 2.0));
  float sRdCourse = 1.0 - smoothstep(0.0, 0.025, min(fract(uv.y / 0.22), 1.0 - fract(uv.y / 0.22)) * 0.22);
  float sRdSide = 1.0 - step(0.7, abs(sn.y));
  sTint = mix(1.0, (0.78 + 0.34 * sRdEnd + 0.1 * (sRdFine - 0.5)) * (0.92 + 0.14 * sHash(vec3(sRdB, sRdC, 9.0))) * mix(1.0, 0.7, sRdCourse), sRdSide * sNear);
  sTint *= mix(1.0, 0.97, sRdSide * (1.0 - sNear));
  sH = sRdSide * (sRdEnd * 0.8 + sRdFine * 0.3 - sRdCourse * 0.6);
  sRough = 0.1;
#elif SURF_KIND == 21 || SURF_KIND == 22
  // Roofs sheathed in sheet copper (21), or in copper gilded (22): sheets 0.6 m wide and 2 m long
  // in staggered courses, their standing seams fine dark lines worked out in space as on the bronze
  // plates (19) so they run true over a curved roof, each sheet a shade different and dimpled by
  // the hammer. On copper, verdigris: green along the seams, in streaks washed down the slope and
  // in broad weathered patches; never on gilding.
  vec3 sCuSz = vec3(0.6, 2.0, 0.6), sCuQ = sp / sCuSz;
  float sCuRow = floor(sCuQ.y);
  sCuQ.xz += 0.5 * mod(sCuRow, 2.0);
  vec3 sCuCell = floor(sCuQ), sCuF = fract(sCuQ), sCuD = min(sCuF, 1.0 - sCuF) * sCuSz;
  vec3 sCuAl = sqrt(max(vec3(1e-3), 1.0 - sn * sn));
  float sCuJ = min(min(sCuD.x / sCuAl.x, sCuD.y / sCuAl.y), sCuD.z / sCuAl.z);
  float sCuSeam = (1.0 - smoothstep(0.01, 0.035, sCuJ)) * sNear;
  float sCuSheet = sHash(sCuCell + 3.0), sCuDent = sNoise(sp * 9.0);
  sTint = (0.94 + 0.1 * sCuSheet + 0.05 * (sCuDent - 0.5)) * mix(1.0, 0.72, sCuSeam);
  sH = sCuDent * 0.35 - sCuSeam * 0.8;
  sRough = 0.08 * (sCuSheet - 0.5);
  #if SURF_KIND == 21
  float sCuWash = sNoise(vec3(sp.x * 1.6, sp.y * 0.12, sp.z * 1.6)), sCuBig = sFbm(sp * 0.25);
  float sCuPat = clamp(smoothstep(0.55, 0.85, sCuBig + 0.25 * sCuWash) * 0.8 + (1.0 - smoothstep(0.0, 0.12, sCuJ)) * 0.45, 0.0, 0.85);
  sCol = mix(vec3(1.0), vec3(0.62, 1.32, 1.12), sCuPat);
  sRough += 0.25 * sCuPat;
  #endif
#elif SURF_KIND == 23
  // Terracotta brickwork, as the old brick temples and monasteries of the east were built: thin
  // fired-clay bricks about 32 × 6.5 cm in stretcher courses, laid close with fine joints; each brick
  // fired a shade of its own, from pale orange to deep red-brown, the odd one over-burnt nearly
  // black; their arrises worn round; and the wall stained by soot and lichen in streaks washed down
  // from the ledges and in broad patches near the ground.
  vec2 uv = sFaceUV(sp, sn);
  float sTcRow = floor(uv.y / 0.065), sTcX = uv.x / 0.32 + 0.5 * mod(sTcRow, 2.0);
  vec2 sTcCell = vec2(floor(sTcX), sTcRow), sTcF = vec2(fract(sTcX), fract(uv.y / 0.065));
  float sTcD = min(min(sTcF.x, 1.0 - sTcF.x) * 0.32, min(sTcF.y, 1.0 - sTcF.y) * 0.065);
  float sTcJ = (1.0 - smoothstep(0.003, 0.012, sTcD)) * (1.0 - smoothstep(0.004, 0.012, sFw)) * (1.0 - step(0.7, abs(sn.y)));
  // Each brick's own shade only where a brick is several pixels tall, else it shimmers in bands.
  float sTcFar = 1.0 - smoothstep(0.006, 0.02, sFw);
  float sTcB = 0.5 + (sHash(vec3(sTcCell, 11.0)) - 0.5) * sTcFar, sTcBurnt = step(0.93, sHash(vec3(sTcCell, 5.0))) * sTcFar;
  float sTcStain = smoothstep(0.45, 0.8, sNoise(vec3(sp.x * 0.9, sp.y * 0.08, sp.z * 0.9)) * 0.7 + 0.3 * sFbm(sp * 0.2)) * 0.6;
  sTint = (0.82 + 0.3 * sTcB - 0.45 * sTcBurnt + 0.06 * (sNoise(sp * 14.0) - 0.5)) * mix(1.0, 0.62, sTcJ) * (1.0 - 0.35 * sTcStain);
  sCol = mix(vec3(1.0), vec3(1.06, 0.94, 0.86), sTcB) * mix(vec3(1.0), vec3(0.8, 0.9, 0.85), sTcStain);
  sH = -sTcJ * 0.8 + sNoise(sp * 18.0) * 0.25 * sTcFar;
  sRough = 0.05;
#elif SURF_KIND == 24
  // Moulded terracotta plaques set in a band: tiles about 36 cm square with fine joints, each
  // framed by a raised rim, and in it, by turns, an open lotus (a ring of petals round a boss) or
  // a figure standing in a niche; the reliefs worn soft, their hollows darker. From further off,
  // an even band of warm clay.
  vec2 uv = sFaceUV(sp, sn);
  vec2 sPqQ = uv / 0.36, sPqC = floor(sPqQ), sPqF = fract(sPqQ) - 0.5;
  float sPqEdge = max(abs(sPqF.x), abs(sPqF.y));
  float sPqJoint = 1.0 - smoothstep(0.46, 0.49, sPqEdge);
  float sPqRim = smoothstep(0.36, 0.4, sPqEdge) * sPqJoint;
  float sPqKind = mod(sPqC.x + sPqC.y, 2.0), sPqR = length(sPqF), sPqA = atan(sPqF.y, sPqF.x);
  float sPqLotus = (1.0 - smoothstep(0.26, 0.3, sPqR)) * (0.5 + 0.5 * cos(sPqA * 8.0)) * smoothstep(0.06, 0.1, sPqR) + (1.0 - smoothstep(0.05, 0.08, sPqR));
  float sPqBody = (1.0 - smoothstep(0.05, 0.08, abs(sPqF.x) - 0.06 * (0.5 - sPqF.y))) * step(-0.3, sPqF.y) * step(sPqF.y, 0.12);
  float sPqHead = 1.0 - smoothstep(0.05, 0.07, length(sPqF - vec2(0.0, 0.2)));
  float sPqNiche = (1.0 - smoothstep(0.24, 0.27, abs(sPqF.x))) * step(sPqF.y, 0.3) * step(-0.34, sPqF.y);
  float sPqRelief = mix(sPqLotus, max(sPqBody, sPqHead), sPqKind) * sPqJoint;
  float sPqNear = 1.0 - smoothstep(0.02, 0.08, sFw), sPqSide = 1.0 - step(0.7, abs(sn.y));
  sTint = mix(1.0, (0.86 + 0.12 * sHash(vec3(sPqC, 2.0))) * mix(0.62, 1.0, sPqJoint) * (1.0 + 0.18 * sPqRelief + 0.1 * sPqRim - 0.14 * sPqKind * sPqNiche * (1.0 - sPqRelief)), sPqSide * sPqNear);
  sH = sPqSide * sPqNear * (sPqRelief * 1.0 + sPqRim * 0.6 - (1.0 - sPqJoint) * 0.8);
  sRough = 0.04;
#elif SURF_KIND == 25
  // A chadar's carved bed: rows of fish scales 28 cm across, each row half a scale over from the
  // last, cut so the water breaking over them glitters; the scales' lips light, their hollows dark.
  vec2 uv = sFaceUV(sp, sn);
  vec2 sScQ = vec2(uv.x / 0.28 + 0.5 * mod(floor(uv.y / 0.16), 2.0), uv.y / 0.16);
  vec2 sScF = vec2(fract(sScQ.x) - 0.5, fract(sScQ.y));
  float sScR = length(vec2(sScF.x, sScF.y * 0.56)), sScLip = smoothstep(0.38, 0.48, sScR) * (1.0 - smoothstep(0.48, 0.52, sScR));
  float sScNear = 1.0 - smoothstep(0.03, 0.1, sFw);
  sTint = mix(0.9, (0.62 + 0.5 * sScLip) * (0.8 + 0.25 * sScF.y), sScNear);
  sH = sScNear * (sScLip - sScR * 0.6);
#elif SURF_KIND == 26
  // A shell clad in marble panels, as the Lotus Temple's petals: panels about 1.4 m by 0.9 m in
  // staggered courses, their joints fine grey lines worked out in space (as the plates, 19) so they
  // follow the curve, each panel a shade different.
  vec3 sClSz = vec3(1.4, 0.9, 1.4), sClQ = sp / sClSz;
  float sClRow = floor(sClQ.y);
  sClQ.xz += 0.5 * mod(sClRow, 2.0);
  vec3 sClCell = floor(sClQ), sClF = fract(sClQ), sClD = min(sClF, 1.0 - sClF) * sClSz;
  vec3 sClAl = sqrt(max(vec3(1e-3), 1.0 - sn * sn));
  float sClJ = min(min(sClD.x / sClAl.x, sClD.y / sClAl.y), sClD.z / sClAl.z);
  float sClSeam = (1.0 - smoothstep(0.008, 0.03, sClJ)) * sNear;
  sTint = (0.97 + 0.05 * sHash(sClCell + 1.0)) * mix(1.0, 0.8, sClSeam);
  sH = -0.6 * sClSeam;
#elif SURF_KIND == 13
  // A tower's walls: a band of glazing on every floor (3.4 m), box-filtered over the pixel, so a
  // floor smaller than a pixel blends into an even tone instead of shimmering in bands. Roofs plain.
  #define S_FLOOR(t) (floor(t) * 0.38 + clamp(fract(t) - 0.3, 0.0, 0.38))
  float fy = sp.y / 3.4, fw = max(fwidth(fy), 1e-3);
  float glaze = (S_FLOOR(fy + fw * 0.5) - S_FLOOR(fy - fw * 0.5)) / fw;
  glaze *= step(1.2, sp.y) * (1.0 - step(0.5, abs(sn.y)));
  sTint = mix(1.0, 0.5, glaze);
  sRough = -0.4 * glaze;
#elif SURF_KIND == 14
  // Calligraphy inlaid in black marble on white: one line of tall upright strokes (alifs), bowls
  // and a running baseline with dots, on a 24 cm letter pitch. From afar it settles to a grey band.
  vec2 uv = sFaceUV(sp, sn);
  vec2 g = vec2(uv.x / 0.24, uv.y / 0.75), gi = floor(g), gf = fract(g);
  float h = sHash(vec3(gi, 7.0));
  float alif = step(0.55, h) * (1.0 - smoothstep(0.1, 0.17, abs(gf.x - 0.5))) * step(0.16, gf.y) * step(gf.y, 0.9);
  float bowl = step(0.08, h) * step(h, 0.55) * (1.0 - smoothstep(0.08, 0.15, abs(length(vec2(gf.x - 0.5, (gf.y - 0.38) * 1.4)) - 0.3))) * step(gf.y, 0.5);
  float base = (1.0 - smoothstep(0.04, 0.09, abs(gf.y - 0.2))) * step(0.2, h);
  float dot_ = step(0.8, sHash(vec3(gi, 9.0))) * (1.0 - smoothstep(0.08, 0.12, length(vec2(gf.x - 0.3, gf.y - 0.66))));
  float ink = max(max(alif, bowl), max(base, dot_));
  float sFar = smoothstep(0.03, 0.08, sFw);
  sTint = mix(mix(1.0, 0.1, ink), 0.6, sFar);
  sH = -ink * 0.3 * (1.0 - sFar);
  sRough = -0.2;
#elif SURF_KIND == 15
  // Pietra dura: coloured stone inlaid in white marble, an eight-pointed star in every 90 cm square
  // (brown or ochre) round a green rosette, outlined and framed in black. From afar, a warm tone.
  vec2 uv = sFaceUV(sp, sn) / 0.9;
  vec2 ci = floor(uv), cf = fract(uv) - 0.5;
  float q1 = max(abs(cf.x), abs(cf.y)), q2 = max(abs(cf.x + cf.y), abs(cf.x - cf.y)) * 0.7071;
  float ds = min(q1, q2), hv = sHash(vec3(ci, 11.0));
  float star = 1.0 - smoothstep(0.27, 0.29, ds), core = 1.0 - smoothstep(0.1, 0.12, ds);
  float line = max(1.0 - smoothstep(0.012, 0.03, abs(ds - 0.28)), smoothstep(0.465, 0.48, q1));
  vec3 c = mix(vec3(1.0), hv < 0.5 ? vec3(0.62, 0.42, 0.28) : vec3(0.84, 0.67, 0.34), star);
  c = mix(c, vec3(0.36, 0.48, 0.33), core);
  // The thin black lines go first as the pattern shrinks on screen; the 55 cm stars hold on longer.
  c = mix(c, vec3(0.2, 0.18, 0.17), line * (1.0 - smoothstep(0.02, 0.06, sFw)));
  float sFar = smoothstep(0.1, 0.25, sFw);
  sCol = mix(c, vec3(0.84, 0.75, 0.62), sFar);
  sH = star * 0.2 - line * 0.2;
  sRough = -0.15;
#elif SURF_KIND == 16
  // Sculpture panels: a figure in high relief in every panel, 1.1 m wide and 2.4 m high, each
  // standing a little differently, some with an arm raised, between plain pilasters and ledges.
  vec2 uv = sFaceUV(sp, sn);
  vec2 g = vec2(uv.x / 1.1, uv.y / 2.4), gi = floor(g), gf = fract(g);
  float u = gf.x - 0.5, v = gf.y, hv = sHash(vec3(gi, 13.0));
  float uu = u - (hv - 0.5) * 0.3 * (v - 0.1);
  float w = mix(0.1, 0.19, smoothstep(0.08, 0.4, v)) - 0.05 * smoothstep(0.42, 0.56, v) + 0.05 * smoothstep(0.58, 0.68, v);
  float body = step(0.07, v) * step(v, 0.73) * (1.0 - smoothstep(w - 0.01, w + 0.01, abs(uu)));
  float head = 1.0 - smoothstep(0.07, 0.085, length(vec2(uu, (v - 0.81) * 0.85)));
  float arm = step(0.5, hv) * (1.0 - smoothstep(0.015, 0.03, abs(uu - 0.13 - (v - 0.62) * 0.7))) * step(0.62, v) * step(v, 0.88);
  float fig = max(max(body, head), arm);
  float frame = clamp(smoothstep(0.42, 0.45, abs(u)) + smoothstep(0.93, 0.96, v) + 1.0 - smoothstep(0.02, 0.05, v), 0.0, 1.0);
  float sFar = smoothstep(0.03, 0.09, sFw);
  sTint = mix(mix(mix(0.5, 1.12, fig), 0.78, frame), 0.84, sFar);
  sH = (fig + frame * 0.7) * (1.0 - sFar);
#elif SURF_KIND == 17
  // Polychrome Gothic masonry: buff stone in courses, with a band of blue-grey basalt every 3.6 m
  // up the walls (roofs and sills stay buff).
  float j = sJoints(sp, sn, vec2(1.2, 0.6), sCell) * sNear;
  float big = sFbm(sp * 0.3);
  float band = step(0.8, fract(sp.y / 3.6)) * (1.0 - step(0.7, abs(sn.y)));
  sTint = 0.9 + 0.16 * big + 0.05 * (sHash(vec3(sCell, 3.0)) - 0.5) - 0.18 * j;
  sCol = mix(vec3(1.0), vec3(0.58, 0.66, 0.78), band);
  sH = big * 0.3 - j * 0.8;
#elif SURF_KIND == 18
  // Paving: flagstones in courses 70 cm deep, 1.1 m long with every third course of half-length
  // stones, the courses shifted so no joint runs on; each stone its own tone. Further off the
  // joints go, then the stones' tones, leaving an even, slightly mottled floor.
  vec2 uv = sFaceUV(sp, sn);
  float row = floor(uv.y / 0.7), wdt = mod(row, 3.0) < 0.5 ? 0.55 : 1.1, xo = uv.x + row * 0.37;
  vec2 fp = vec2(fract(xo / wdt) * wdt, fract(uv.y / 0.7) * 0.7);
  float j = (1.0 - smoothstep(0.012, 0.04, min(min(fp.x, wdt - fp.x), min(fp.y, 0.7 - fp.y)))) * sNear;
  float tone = (sHash(vec3(floor(xo / wdt), row, 5.0)) - 0.5) * (1.0 - smoothstep(0.08, 0.3, sFw));
  sTint = 0.95 + 0.18 * tone + 0.12 * (sFbm(sp * 0.25) - 0.5) + 0.05 * (sNoise(sp * 5.0) - 0.5) - 0.24 * j;
  sH = sNoise(sp * 6.0) * 0.3 + tone * 0.5 - j;
  #ifdef SURF_WORN
  // Soil and tufts creep in over the stones along the pavement's edges, and into its joints there.
  if (sn.y > 0.5) {
    float eh, sIn = sEdge(sp.xz), cr = smoothstep(0.42, 0.7, 1.0 - smoothstep(0.0, 1.1, sIn) + 0.9 * (sNoise(vec3(sp.xz * 1.1, 6.0)) - 0.5) + 0.25 * j);
    vec3 sTurfy = sEarth(mix(vec3(0.4, 0.3, 0.19), vec3(0.147, 0.254, 0.072), smoothstep(0.45, 0.6, sNoise(vec3(sp.xz * 0.5, 9.0)))), sp.xz, sFw, 0.0, eh);
    diffuseColor.rgb = mix(diffuseColor.rgb, sTurfy / max(sTint, 0.3), cr * 0.85);
  }
  #endif
#elif SURF_KIND == 9
  // Broad patches of slightly darker and lighter water, as wind and depth vary, and wind slicks:
  // rough and glassy streaks a few hundred metres long that break up the sky's reflection.
  float slick = sFbm(vec3(sp.x / 260.0, sp.z / 110.0, sTime * 0.004));
  sTint = (0.9 + 0.2 * sNoise(vec3(sp.xz / (sWave.x * 12.0), sTime * 0.02))) * (0.92 + 0.16 * slick);
  sRough = 0.22 * smoothstep(0.35, 0.7, slick);
  // A pool: its water lies below the rim. The sight line goes on down past the edge: it meets either the
  // far side of the basin, or the water, part of it in the rim's shadow.
  if (abs(vEdge.x) + abs(vEdge.y) + abs(vEdge.z) > 1e-4) {
    vec3 lining = vRim.rgb * (0.8 + 0.3 * sNoise(sp * 4.0));
    if (sn.y < 0.5) { sWall = 1.0; sWallN = sn; diffuseColor.rgb = lining; }
    else {
      vec3 V = normalize(cameraPosition - sp); float drop = vRim.w; vec2 slip = -V.xz / max(V.y, 0.1) * drop; float d = sInside(slip);
      if (d < 0.0) {
        // Halve the way to where the sight line meets the side.
        float a = 0.0, b = 1.0; for (int i = 0; i < 7; i++) { float m = 0.5 * (a + b); if (sInside(slip * m) < 0.0) b = m; else a = m; }
        vec2 q = slip * b; vec4 e = vEdge + vec4(q.x, -q.x, q.y, -q.y);
        sWall = 1.0;
        sWallN = vEdge.w < -500.0 ? normalize(vec3(-(vEdge.x + q.x), 0.0, -(vEdge.y + q.y))) : e.x < 0.003 ? vec3(1, 0, 0) : e.y < 0.003 ? vec3(-1, 0, 0) : e.z < 0.003 ? vec3(0, 0, 1) : vec3(0, 0, -1);
        // Stained dark and green towards the water.
        diffuseColor.rgb = lining * mix(vec3(0.85), vec3(0.3, 0.34, 0.27), smoothstep(0.25, 0.95, b));
      } else {
        float lit = smoothstep(-0.04, 0.04, sInside(slip + sSun.xz / max(sSun.y, 0.15) * drop));
        vec3 body = mix(lining * vec3(0.3, 0.4, 0.34), diffuseColor.rgb, smoothstep(0.0, 0.7, d));
        diffuseColor.rgb = body * mix(0.35, 1.0, lit);
      }
    }
    if (sWall > 0.5) { sRough = 0.85; sTint = 1.0; }
  }
#endif
#ifdef SURF_RELIEF
  sTint = mix(sTint, 0.95, sArt); sH *= 1.0 - sArt; sCol = mix(sCol, vec3(1.0), sArt);
#endif
#ifdef SURF_STONES
  // Near-white walls are limed or finely dressed: smoother, with fainter joints.
  float sSmooth = 1.0 - 0.6 * smoothstep(0.4, 0.62, dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)));
#endif
#ifdef SURF_PHOTO
  // Photo detail, projected along each world axis and blended by the surface normal, then
  // divided by the photo's average colour so the model keeps its own colour.
  vec3 sPw = pow(abs(sn), vec3(4.0));
  sPw /= (sPw.x + sPw.y + sPw.z);
  vec3 sPc = texture2D(sPhoto, sp.zy * sPhotoScale).rgb * sPw.x + texture2D(sPhoto, sp.xz * sPhotoScale).rgb * sPw.y + texture2D(sPhoto, sp.xy * sPhotoScale).rgb * sPw.z;
#ifdef SURF_SKIN
  // The pitted skin of old stone: only the photo's light and dark, laid at two sizes, so its
  // repeat does not show; deeper the older the monument.
  sPhotoK = (0.35 + 0.65 * sAge) * sSmooth;
  float sSkin = dot(sPc, vec3(0.333)) / 0.137;
  #ifdef SURF_NR
  vec3 sQ = sp.zxy * 0.117 + 0.37;
  sSkin = sSkin * 0.6 + 0.4 / 0.137 * dot(texture2D(sPhoto, sQ.zy).rgb * sPw.x + texture2D(sPhoto, sQ.xz).rgb * sPw.y + texture2D(sPhoto, sQ.xy).rgb * sPw.z, vec3(0.333));
  #endif
  diffuseColor.rgb *= mix(1.0, clamp(sSkin, 0.45, 1.6), sPhotoMix * sPhotoK);
#else
  diffuseColor.rgb *= mix(vec3(1.0), sPc / max(sPhotoAvg, vec3(0.02)), sPhotoMix * sPhotoK);
#endif
#ifdef SURF_NR
  // The photo's own normal and roughness maps, projected the same way: the tangent normals are
  // swung onto the surface's normal along each axis and blended, and the roughness varies about
  // the material's own by the map's departure from its average.
  vec3 sNa = texture2D(sNR, sp.zy * sPhotoScale).rgb, sNb = texture2D(sNR, sp.xz * sPhotoScale).rgb, sNc = texture2D(sNR, sp.xy * sPhotoScale).rgb;
  vec2 sTa = sNa.xy * 2.0 - 1.0, sTb = sNb.xy * 2.0 - 1.0, sTc = sNc.xy * 2.0 - 1.0;
  vec3 sNw = normalize(vec3(sn.x, sTa.y + sn.y, sTa.x + sn.z) * sPw.x + vec3(sTb.x + sn.x, sn.y, sTb.y + sn.z) * sPw.y + vec3(sTc.x + sn.x, sTc.y + sn.y, sn.z) * sPw.z);
  sRough += (dot(vec3(sNa.b, sNb.b, sNc.b), sPw) - sNRRough) * 0.6 * sPhotoMix * sPhotoK;
  sH *= 0.3;
#else
#ifdef SURF_SKIN
  sH = sSkin * 0.02;
#else
  sH = dot(sPc, vec3(0.333)) * 2.5 + sH * 0.3;
#endif
#endif
  sTint = mix(sTint, 1.0, 0.7);
#endif
#if SURF_KIND == 1 || SURF_KIND == 2 || SURF_KIND == 3 || SURF_KIND == 11 || SURF_KIND == 12 || SURF_KIND == 13 || SURF_KIND == 16 || SURF_KIND == 17 || SURF_KIND == 23 || SURF_KIND == 24
  // Weathering, from world position alone (no geometry), as a photograph shows old stone: blocks
  // each of their own colour with worn edges, black crust where rain runs and lies, pale lichen on
  // what faces the sky, damp at the foot. sAge (js/weather.js) is how old and how kept the monument
  // is, 0 to 1; sWx how readily the surface takes it: most on brick, little on polished marble.
  #if SURF_KIND == 2
  float sWx = 0.36;
  #elif SURF_KIND == 3 || SURF_KIND == 23
  float sWx = 0.85;
  #elif SURF_KIND == 13 || SURF_KIND == 24
  float sWx = 0.4;
  #else
  float sWx = 1.0;
  #endif
  {
    vec3 c = diffuseColor.rgb;
    // Paint in blues and greens is renewed, and stains less.
    sWx *= 1.0 - 0.6 * smoothstep(0.0, 0.15, (max(c.b, c.g) - c.r) / max(max(c.r, max(c.g, c.b)), 0.02));
    float age = sAge * sWx, wall = 1.0 - abs(sn.y), up = smoothstep(0.35, 0.85, sn.y), under = smoothstep(0.25, 0.8, -sn.y);
    float wide = sFbm(sp * 0.13 + 5.0) * 1.07, med = sFbm(sp * 0.7 + 3.0) * 1.07, grit = sNoise(sp * 9.0);
    #if SURF_KIND == 1
    c *= 0.9 + 0.2 * wide;
    #endif
    #if SURF_KIND == 1 || SURF_KIND == 2
    // Flat roofs and terraces in pale stone or lime: grey-buff with dust, feet and standing rain, never the white of the wall.
    float flatTop = smoothstep(0.985, 0.998, sn.y) * smoothstep(0.35, 0.6, dot(c, vec3(0.3, 0.59, 0.11)));
    c *= mix(vec3(1.0), mix(vec3(0.66, 0.61, 0.52), vec3(0.5, 0.46, 0.39), smoothstep(0.4, 0.7, med * 0.6 + wide * 0.4)), flatTop * (0.35 + 0.65 * sAge));
    #endif
    #ifdef SURF_STONES
    // The stones: each of its own colour and a hair out of true, with worn edges and uneven joints.
    vec3 id; float seen = 1.0 - smoothstep(0.15, 0.7, sFw), ed = sStones(sp, sn, id) + (sNoise(sp * 3.1) - 0.5) * 0.018;
    float k1 = sHash(id), k2 = sHash(id + 5.3), k3 = sHash(id + 9.7);
    sTilt = (vec3(k1, k2, k3) - 0.5) * seen;
    #if SURF_KIND == 2
    // Marble: slabs hardly unlike, thin grey veins that wander through each in its own direction,
    // and fine joints.
    c *= 1.0 + (0.05 + 0.05 * sAge) * seen * (k1 - 0.5);
    c = mix(c, c * vec3(0.9, 0.88, 0.85), 0.45 * seen * smoothstep(0.62, 1.0, k2));
    if (sNear > 0.0) {
    vec3 vp = sp + (k3 - 0.5) * 9.0;
    float vn = sFbm(vp * 1.3) * 1.6 + sNoise(vp * 4.0) * 0.18;
    float vein = (1.0 - smoothstep(0.0, 0.07, abs(fract(vn * 2.0 + dot(vp, vec3(0.31, 0.5, 0.23)) * 0.5) - 0.5))) * smoothstep(0.42, 0.7, sNoise(vp * 0.8 + 3.0));
    c *= 1.0 - 0.18 * vein * sNear;
    }
    float drip = smoothstep(0.5, 0.85, sNoise(vec3(sp.x * 1.3, sp.y * 0.06, sp.z * 1.3))) * smoothstep(0.4, 0.75, wide + 0.2) * wall;
    c = mix(c, c * vec3(0.72, 0.64, 0.52), drip * 0.45 * sAge);
    float joint = (1.0 - smoothstep(0.002, 0.01 + sFw * 0.5, ed)) * (1.0 - smoothstep(0.03, 0.14, sFw));
    joint *= 1.0 - 0.6 * sArt;
    c *= 1.0 - 0.24 * joint;
    sH -= joint * 0.006;
    #else
    // Red sandstone as it weathers: browner and deeper than when it was cut.
    float red = smoothstep(0.5, 0.8, 1.0 - c.g / max(c.r, 0.02)) * sWx;
    c *= mix(vec3(1.0), vec3(0.76, 0.86, 1.0), red * (0.45 + 0.55 * sAge));
    float own = (0.3 + 0.7 * sAge) * sWx * seen * sSmooth, warm = smoothstep(0.12, 0.5, 1.0 - c.b / max(c.r, 0.02));
    c *= 1.0 + 0.36 * own * (k3 - 0.5);
    c = mix(c, c * vec3(1.08, 0.9, 0.78), 0.6 * own * smoothstep(0.4, 0.95, k2 * 0.6 + wide * 0.4));
    c = mix(c, c * vec3(0.86, 0.89, 0.94), 0.6 * own * smoothstep(0.35, 0.8, k1 * 0.5 + med * 0.5));
    c = mix(c, vec3(dot(c, vec3(0.33))) * vec3(1.4, 1.3, 1.15), 0.32 * own * step(0.968, k2));
    // Pale beds and freckles in sandstone.
    float bed = sNoise(vec3(dot(sp, vec3(0.05, 1.0, 0.04)) * 3.3 + med * 1.6, k1 * 9.0, 0.0));
    c *= mix(vec3(1.0), vec3(1.18, 1.22, 1.24), warm * smoothstep(0.62, 0.85, bed) * 0.4 * seen);
    if (sNear * warm > 0.01) c *= mix(vec3(1.0), vec3(1.3, 1.42, 1.46), warm * smoothstep(0.72, 0.78, sNoise(sp * 17.0)) * 0.3 * sNear);
    float jw = 0.01 + 0.006 * sAge + 0.02 * sAge * smoothstep(0.5, 0.8, sNoise(sp * 0.9));
    float joint = (1.0 - smoothstep(jw * 0.35, jw + sFw * 0.5, ed)) * sNear, arris = (1.0 - smoothstep(0.0, 0.07, ed)) * sNear;
    joint *= 1.0 - 0.6 * sArt; arris *= 1.0 - sArt;
    c *= 1.0 - (0.3 + 0.38 * sAge) * sWx * sSmooth * joint;
    sH -= (joint * 0.025 + arris * arris * 0.015 * sAge) * sSmooth;
    #endif
    #elif defined(SURF_RENDERED)
    // Plaster and limewash: yellowed in broad patches, renewed in others, and on old walls
    // flaked to the coat beneath.
    c = mix(c, c * vec3(0.95, 0.87, 0.74), 0.55 * age * smoothstep(0.45, 0.75, wide * 0.5 + med * 0.5));
    c = mix(c, c * 1.1, 0.5 * age * smoothstep(0.55, 0.75, sFbm(sp * 0.45 + 17.0) * 1.07));
    float flake = smoothstep(0.66, 0.69, med * 0.7 + sNoise(sp * 4.0) * 0.3) * smoothstep(0.45, 0.9, age);
    c = mix(c, c * vec3(0.7, 0.58, 0.48), flake * 0.7);
    sH -= flake * 0.012;
    #endif
    c *= 1.0 + 0.3 * age * (med - 0.5);
    // Black crust: on ledges, in runs down the walls from them, and in broad stains, heavier high
    // up, where the rain strikes; not under the eaves.
    float run = smoothstep(0.42, 0.72, sNoise(vec3(sp.x * 1.9, sp.y * 0.09, sp.z * 1.9)) * 0.7 + med * 0.4);
    // Streaks gather where water is thrown off and leave other stretches of the wall clean.
    run *= mix(0.25, 1.15, smoothstep(0.35, 0.65, sNoise(vec3(sp.x * 0.19, sp.y * 0.045, sp.z * 0.19) + 23.0)));
    float fine = smoothstep(0.5, 0.88, sNoise(vec3(sp.x * 5.3, sp.y * 0.16, sp.z * 5.3))) * smoothstep(0.3, 0.7, sNoise(vec3(sp.x * 0.4, sp.y * 0.3, sp.z * 0.4)));
    float crust = (up * (0.3 + 0.55 * med) + wall * (run * (0.3 + 0.75 * wide) + 0.25 * fine) + smoothstep(0.55, 0.78, wide) * 0.4) * age * mix(0.55, 1.0, smoothstep(0.0, 14.0, sp.y)) * (1.0 - 0.85 * under) * (0.75 + 0.5 * grit);
    c = mix(c, mix(vec3(0.045, 0.037, 0.031), c * 0.45, 0.35) * (0.75 + 0.5 * grit), clamp(crust * 0.85, 0.0, 0.8) * mix(0.5, 1.0, smoothstep(0.06, 0.3, dot(c, vec3(0.3, 0.59, 0.11)))));
    // Lichen: pale grey-green rounds, mostly on what faces the sky.
    float li = smoothstep(0.64, 0.8, sNoise(sp * 2.3 + 11.0) * 0.6 + sNoise(sp * 7.0) * 0.4) * (0.12 + 0.88 * up) * smoothstep(0.35, 0.6, med);
    c = mix(c, mix(vec3(0.2, 0.2, 0.145), c, 0.35) * (0.8 + 0.4 * grit), li * 0.32 * age * smoothstep(0.3, 0.8, sAge));
    // Damp and splashed soil at the foot, its top edge ragged.
    float foot = (1.0 - smoothstep(0.2, 1.7, sp.y + (med - 0.5) * 1.4)) * wall;
    c *= mix(vec3(1.0), vec3(0.66, 0.67, 0.55), foot * (0.25 + 0.45 * sAge) * min(1.0, sWx * 1.3));
    diffuseColor.rgb = c;
    sRough += 0.25 * clamp(crust, 0.0, 1.0);
    #ifdef SURF_STONES
    sH += (grit - 0.5) * 0.004 * sNear;
    #else
    sH += (grit - 0.5) * 0.25 * age;
    #endif
  }
#endif
#if SURF_KIND != 5 && SURF_KIND != 9
  sTint *= 0.95 + 0.1 * vSurfVar;
#endif
  diffuseColor.rgb *= sTint * sCol;
#ifdef SURF_RELIEF
  if (sStone.a > 0.0) { diffuseColor.rgb = mix(diffuseColor.rgb, pow(sStone.rgb, vec3(2.2)) * (0.9 + 0.2 * sNoise(sp * 5.0)) * mix(1.0, 0.82, sAge), sStone.a * 0.9); sRough -= 0.25 * sStone.a; }
  diffuseColor.rgb *= mix(vec3(0.42, 0.36, 0.31), vec3(1.0), min(sCav, 1.0)) * (1.0 + 0.22 * max(0.0, sCav - 0.9));
#endif
#if SURF_KIND != 9
  // The building's shade on the ground at its foot (groundShade, above).
  if (sShadeOn > 0.5 && sn.y > 0.6) {
    vec2 sSuv = vec2((sp.x - sShadeBox.x) / sShadeBox.z, 1.0 - (sp.z - sShadeBox.y) / sShadeBox.w);
    if (sSuv.x > 0.0 && sSuv.x < 1.0 && sSuv.y > 0.0 && sSuv.y < 1.0) {
      float sAt = sp.y / ${SHADE_SPAN.toFixed(1)};
      // Two fixed levels of the map's mipmaps are the blur: a tight one and a wide one. (A level is
      // asked for outright: a bias would be swallowed, the map being drawn far larger than itself.)
      float sOver = max(texture2DLodEXT(sShadeMap, sSuv, 3.0).r - sAt, 0.7 * (texture2DLodEXT(sShadeMap, sSuv, 5.0).r - sAt));
      diffuseColor.rgb *= 1.0 - 0.3 * smoothstep(0.03, 0.38, sOver);
    }
  }
#endif
  float sKeep = 1.0;
#ifdef SURF_PATCH
  // Fade into the open land over the margin of each open edge. Noise moves the edge in and out, so
  // it never reads as a straight line, and the land takes the ground disc's own pattern.
  vec4 pe = vec4(sp.x - sPatchB.x, sPatchB.z - sp.x, sp.z - sPatchB.y, sPatchB.w - sp.z);
  vec4 pk = clamp((pe + (sNoise(vec3(sp.xz * 0.04, 3.0)) - 0.5) * sPatchF * 0.9) / max(sPatchF, vec4(1e-3)), 0.0, 1.0);
  pk = mix(vec4(1.0), pk, step(vec4(1e-3), sPatchF));
  sKeep = smoothstep(0.0, 1.0, pk.x * pk.y * pk.z * pk.w);
  // The cut side of a lawn that has faded into the land is not drawn: its own shade made a dotted line.
  if (abs(sn.y) < 0.12 && sp.y < 0.6 && sKeep < 0.5) discard;
  { float lh; diffuseColor.rgb = mix(sEarth(sLand, sp.xz, sFw, 0.0, lh), diffuseColor.rgb, sKeep); }
  sH *= sKeep;
  sRough += (1.0 - sKeep) * 0.9;
#endif
`;

// The water normal comes from the wave height's slope in world x and z, so it is right at any
// distance; only upward faces ripple, and a pool's stone sides keep their own normal.
const WATER_NORMAL = /* glsl */ `
  if (sWall > 0.5) normal = normalize((viewMatrix * vec4(sWallN, 0.0)).xyz);
  else if (sn.y > 0.5) {
    float wFw = max(length(fwidth(sp)), 1e-4), we = sWave.x * 0.04;
    float w0 = sWaterH(sp.xz, wFw);
    vec3 wN = normalize(vec3(-(sWaterH(sp.xz + vec2(we, 0.0), wFw) - w0) / we, 1.0, -(sWaterH(sp.xz + vec2(0.0, we), wFw) - w0) / we));
    wN = normalize(mix(vec3(0.0, 1.0, 0.0), wN, sKeep));
    normal = normalize((viewMatrix * vec4(wN, 0.0)).xyz);
  }`;

// Seas, rivers and lakes mirror the monument: the reflected image, shaken by the ripples, replaces
// part of the lit water, more of it the lower the angle, as on real water.
const WATER_REFLECT = /* glsl */ `
#ifdef SURF_REFLECT
  if (sReflOn > 0.5 && sWall < 0.5 && abs(vSurfPos.y - sReflY) < 1.5) {
    vec4 rc = sReflMatrix * vec4(vSurfPos, 1.0);
    vec3 rN = (vec4(normal, 0.0) * viewMatrix).xyz;
    vec3 refl = texture2D(sReflMap, rc.xy / max(rc.w, 1e-4) + rN.xz * 0.06).rgb;
    float rF = 0.02 + 0.98 * pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 5.0);
    // A reflection pixel that comes out as not-a-number shows as a black square (one did on the
    // sea at the Bandra-Worli Sea Link); the water keeps its own colour there instead.
    if (!any(isnan(refl)) && !any(isinf(refl))) outgoingLight = mix(outgoingLight, refl, rF * sKeep * 0.85);
  }
#endif`;

function patch(shader, kind, bump, photo, wave, edge, reflect, terrain, worn) {
  shader.defines = { ...(shader.defines || {}), SURF_KIND: kind };
  if (kind === KINDS.terrain) {
    const c = (h) => ({ value: new THREE.Color(h) });
    Object.assign(shader.uniforms, { tRockA: c(terrain.rock[0]), tRockB: c(terrain.rock[1]), tRockC: c(terrain.rock[2]), tCover: c(terrain.cover), tSnowCol: c(terrain.snowColor), tPar: { value: new THREE.Vector4(...terrain.par) }, tWet: { value: new THREE.Vector4(...(terrain.wet || [0, 0, 0, 0])) } });
  }
  if (edge) {
    shader.defines.SURF_PATCH = 1;
    shader.uniforms.sPatchB = { value: new THREE.Vector4(...edge.bounds) };
    shader.uniforms.sPatchF = { value: new THREE.Vector4(...edge.fade) };
    shader.uniforms.sLand = landColor;
  }
  if (worn) { shader.defines.SURF_WORN = 1; shader.uniforms.sWornB = { value: new THREE.Vector4(...worn) }; }
  shader.uniforms.sAge = stoneAge;
  shader.uniforms.sTurf = groundPhotos.turf;
  shader.uniforms.sSoil = groundPhotos.soil;
  if (kind !== KINDS.water) {
    shader.uniforms.sShadeMap = groundShade.map;
    shader.uniforms.sShadeBox = groundShade.box;
    shader.uniforms.sShadeOn = groundShade.on;
  }
  if (kind === KINDS.water) {
    if (reflect) {
      shader.defines.SURF_REFLECT = 1;
      shader.uniforms.sReflMap = reflection.map;
      shader.uniforms.sReflMatrix = reflection.matrix;
      shader.uniforms.sReflOn = reflection.on;
      shader.uniforms.sReflY = reflection.y;
    }
    shader.uniforms.sTime = waterTime;
    shader.uniforms.sSun = sunWay;
    shader.uniforms.sWave = { value: new THREE.Vector3(...wave) };
  }
  if (photo && photo.nr) {
    shader.defines.SURF_NR = 1;
    shader.uniforms.sNR = { value: photo.nr };
    shader.uniforms.sNRRough = { value: photo.rough };
  }
  if (photo) {
    shader.defines.SURF_PHOTO = 1;
    shader.uniforms.sPhoto = { value: photo.texture };
    shader.uniforms.sPhotoAvg = { value: photo.avg };
    shader.uniforms.sPhotoScale = { value: photo.scale };
    shader.uniforms.sPhotoMix = { value: photo.mix };
  }
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vSurfPos;\nvarying vec3 vSurfNormal;\nvarying float vSurfVar;\n#ifdef SURF_RELIEF\nattribute vec4 rel; varying vec4 vRel;\n#endif\n#if SURF_KIND == 9\nattribute vec4 edge, rim; varying vec4 vEdge, vRim;\n#endif')
    .replace('#include <project_vertex>', `#include <project_vertex>
  vec4 sWp = vec4(transformed, 1.0);
  vec3 sWn = objectNormal;
  vec3 sOrigin = modelMatrix[3].xyz;
  #ifdef USE_INSTANCING
    sWp = instanceMatrix * sWp;
    sWn = mat3(instanceMatrix) * sWn;
    sOrigin += instanceMatrix[3].xyz;
  #endif
  sWp = modelMatrix * sWp;
  vSurfPos = sWp.xyz;
  vSurfNormal = safeDir(mat3(modelMatrix) * sWn, vec3(0.0, 1.0, 0.0));
  #ifdef SURF_RELIEF
  vRel = rel;
  #endif
  #if SURF_KIND == 9
  vEdge = edge; vRim = rim;
  #endif
  vSurfVar = fract(sin(dot(sOrigin, vec3(12.9898, 78.233, 37.719))) * 43758.5453);`);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\n' + COMMON)
    .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + JALI_CUT)
    .replace('#include <color_fragment>', '#include <color_fragment>\n' + PATTERN)
    .replace('#include <opaque_fragment>', WATER_REFLECT + '\n#include <opaque_fragment>')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + sRough, 0.05, 1.0);')
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (kind === KINDS.water ? WATER_NORMAL
      : `#ifdef SURF_NR
  normal = normalize(mix(normal, normalize((viewMatrix * vec4(sNw, 0.0)).xyz) * faceDirection, sPhotoMix * sPhotoK * (0.3 + 0.7 * sNear)));
#endif
#ifdef SURF_RELIEF
  normal = normalize(normal + (viewMatrix * vec4(sCut, 0.0)).xyz * faceDirection);
#endif
#ifdef SURF_STONES
  normal = normalize(normal + (viewMatrix * vec4(sTilt * 0.03, 0.0)).xyz);
#endif
  normal = sPerturb(-vViewPosition, normal, vec2(dFdx(sH), dFdy(sH)) * ${bump.toFixed(2)} * (0.35 + 0.65 * sNear), faceDirection);${kind === KINDS.ground ? '\n  // The low cut side of a lawn is lit as the turf beside it, not as a wall: no dark line round it.\n  if (abs(sn.y) < 0.12 && sp.y < 0.6) normal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);' : ''}`));
}

const BUMP = { masonry: 1.2, marble: 0.6, brick: 1.4, rock: 2.2, ground: 0.6, lattice: 0.4, tiles: 0.6, foliage: 1.6, water: 0, script: 0.3, frieze: 0.8, carved: 0.5, facade: 0, calligraphy: 0.2, pietra: 0.3, reliefs: 1.4, banded: 1.0, paving: 0.9, plates: 0.5, reeds: 1.6, copper: 0.6, giltsheet: 0.5, terracotta: 1.3, plaques: 1.6, scallop: 1.5, cladding: 0.4, blocks: 0.6, terrain: 2.0, sheet: 0.7, deck: 0.5 };

// Choose a surface for a material from its look, unless one was set with surface().
function guess(m) {
  // ('real': the rebuilt monuments' materials, js/real, draw themselves.)
  if (m.userData.surface) return m.userData.surface in KINDS ? m.userData.surface : 'none';
  if (m.metalness >= 0.35 || m.roughness < 0.3 || m.transparent) return 'none';
  if (m.flatShading) return 'rock';
  const hsl = m.color.getHSL({});
  if (hsl.h > 0.17 && hsl.h < 0.45 && hsl.s > 0.12) return 'ground';
  if (hsl.l > 0.8 && hsl.s < 0.4) return 'marble';
  return 'masonry';
}

// The photographs of stone walls show their own joints, which would cross the ones drawn here: dressed
// stone takes the jointless, pitted 'skin' instead. So does old stone that names no photograph.
const WALLS = new Set(['redSandstone', 'sandstone', 'granite', 'blocks', 'rubble', 'laterite']);
function photoOf(m, kind) {
  const key = m.userData.photoKey;
  if (kind !== 'masonry') return key;
  if (key) return WALLS.has(key) ? 'skin' : key;
  const c = m.color.getHSL({});
  return (c.h < 0.14 || c.h > 0.95 || c.s < 0.15) && c.l > 0.12 ? 'skin' : undefined;
}
const rendered = (m) => /^(plaster|concrete|timber)/.test(m.userData.photoKey || '');
// Hook the procedural surface into a MeshStandardMaterial (done for every material made with mat()).
export function attachSurface(m) {
  if (!m.isMeshStandardMaterial) return m;
  surfaced.add(m);
  const photo = () => PHOTOS[photoOf(m, guess(m))] || null;
  const stones = (kind) => (kind === 'masonry' || kind === 'marble') && !rendered(m), rubble = (kind) => kind === 'masonry' && m.userData.photoKey === 'rubble';
  m.onBeforeCompile = (shader) => {
    const kind = guess(m), key = photoOf(m, kind);
    m.userData.photoUsed = key;
    if (kind !== 'none' && key && !PHOTOS[key] && photoRequest.load) photoRequest.load(key);
    // Plaster, concrete and planks show no blocks of stone.
    if (rendered(m)) shader.defines = { ...(shader.defines || {}), SURF_RENDERED: 1 };
    if (stones(kind)) shader.defines = { ...(shader.defines || {}), SURF_STONES: 1, ...(key === 'skin' ? { SURF_SKIN: 1 } : {}), ...(rubble(kind) ? { SURF_RUBBLE: 1 } : {}) };
    if (m.userData.relief) { shader.defines = { ...(shader.defines || {}), SURF_RELIEF: 1, ...(detail.low ? {} : { SURF_PARALLAX: 1 }) }; shader.uniforms.sRel = reliefMap; shader.uniforms.sInl = inlayMap; }
    if (kind !== 'none') patch(shader, KINDS[kind], BUMP[kind], photo(), m.userData.wave, m.userData.patch, m.userData.reflect, m.userData.terrain, m.userData.worn);
    if (m.userData.paint) PAINTS[m.userData.paint](shader);
    patchPart(shader);
  };
  m.customProgramCacheKey = () => 'surf:' + guess(m) + (m.userData.relief ? ':relief' : '') + (rubble(guess(m)) ? ':rubble' : '') + (photo() ? ':' + photoOf(m, guess(m)) + (photo().nr ? ':nr' : '') : '') + (m.userData.patch ? ':patch' : '') + (m.userData.worn ? ':worn' : '') + (rendered(m) ? ':rendered' : '') + (m.userData.reflect ? ':reflect' : '') + (m.userData.paint ? ':' + m.userData.paint : '');
  return m;
}

// Force a particular surface: 'brick', 'lattice', 'tiles', 'none', etc.
export function surface(m, kind) {
  m.userData.surface = kind;
  return m;
}
