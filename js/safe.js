// Keeps a bad number from blacking out the picture. Where a surface has no direction (the tip of a
// turned dome, a triangle without area, a shape built without normals) normalize(0) gives "not a
// number" on some graphics cards and nought on others. One such pixel is enough: the glow pass blurs
// it over the whole screen, which goes black. So every built-in material gets a direction that is
// always valid and a colour that is always finite, and the glow takes in nothing else.
// Import this before any material compiles.
import * as THREE from 'three';

// A test of the bits: a compiler may assume that isnan() is never true, and drop it. Endless counts too.
const TEST = `bool safeBad(float x) { return (floatBitsToUint(x) & 0x7f800000u) == 0x7f800000u; }
vec3 safeDir(vec3 v, vec3 other) { float l = dot(v, v); return safeBad(l) || l < 1e-20 ? other : v / sqrt(l); }
`;
// The brightest a pixel may be: far above the sun on gilt, far below where the half-float picture ends.
const CAP = '400.0';
const C = THREE.ShaderChunk;
function swap(chunk, from, to) {
  if (!C[chunk].includes(from)) { console.warn(`safe.js: ${chunk} has changed in three.js; not guarded.`); return; }
  C[chunk] = C[chunk].replace(from, to);
}
const ONCE = '\n#ifndef SAFE_TEST\n#define SAFE_TEST\n' + TEST + '#endif\n';
C.common += ONCE;
// The occlusion pass draws with MeshNormalMaterial, which goes without the common chunk.
C.normal_pars_fragment = ONCE + C.normal_pars_fragment;
C.normal_pars_vertex = ONCE + C.normal_pars_vertex;
swap('normal_vertex', 'vNormal = normalize( transformedNormal );', 'vNormal = safeDir( transformedNormal, vec3( 0.0, 0.0, 1.0 ) );');
swap('normal_fragment_begin', 'vec3 normal = normalize( vNormal );', 'vec3 normal = safeDir( vNormal, vec3( 0.0, 0.0, 1.0 ) );');
C.opaque_fragment += `
if ( safeBad( gl_FragColor.r ) || safeBad( gl_FragColor.g ) || safeBad( gl_FragColor.b ) || safeBad( gl_FragColor.a ) ) gl_FragColor = vec4( diffuseColor.rgb * 0.3, 1.0 );
if ( safeBad( dot( gl_FragColor, vec4( 1.0 ) ) ) ) gl_FragColor = vec4( 0.2, 0.2, 0.2, 1.0 );
gl_FragColor.rgb = min( gl_FragColor.rgb, vec3( ${CAP} ) );
`;

// The glow: what is not a number does not shine.
export function guardBloom(bloom) {
  const m = bloom.materialHighPassFilter, from = 'vec4 texel = texture2D( tDiffuse, vUv );';
  if (!m || !m.fragmentShader.includes(from)) { console.warn('safe.js: the glow pass has changed in three.js; not guarded.'); return; }
  m.fragmentShader = TEST + m.fragmentShader.replace(from, `${from}
    if (safeBad(texel.r) || safeBad(texel.g) || safeBad(texel.b) || safeBad(texel.a)) texel = vec4(0.0, 0.0, 0.0, 1.0);
    texel.rgb = min(texel.rgb, vec3(${CAP}));`);
  m.needsUpdate = true;
}
