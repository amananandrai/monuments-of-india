// A clear line of sight. The long-lens views (Front, Right, Back, Left) stand several times as far
// off as the home view, outside the woods and the town that ring a site (js/parts/foliage.js,
// js/parts/skyline.js). What stands in front of the monument, tall enough to hide it, draws
// down into the ground as the camera goes out past the home view's distance, and comes back with it.
import * as THREE from 'three';

const at = { value: new THREE.Vector4(0, 0, 1e9, 1) }; // the monument's middle (x, z), how far in front of it things may stand, half the width kept clear
const way = { value: new THREE.Vector4(0, 1, 0, 0) }; // the level direction to the camera (x, z), the rise of the sight line, how much of all this is wanted (0 to 1)

const size = new THREE.Vector3(), mid = new THREE.Vector3();
export function clearSight(camera, box, homeDist) {
  box.getCenter(mid); box.getSize(size);
  const dx = camera.position.x - mid.x, dz = camera.position.z - mid.z, d = Math.hypot(dx, dz) || 1, r = Math.hypot(size.x, size.z) / 2;
  const want = THREE.MathUtils.smoothstep(camera.position.distanceTo(mid) / homeDist, 1.12, 1.3);
  at.value.set(mid.x, mid.z, r * 1.05, Math.max(r * 1.5, size.y));
  way.value.set(dx / d, dz / d, Math.max(0, camera.position.y - Math.max(0, box.min.y)) / d, want);
}

// Gives the shader of a tree or a house the number it is drawn at: origin is where it stands in the
// world (a vec3 in GLSL), tall its height in metres.
export function standAside(s, origin, tall) {
  s.uniforms.sgAt = at; s.uniforms.sgWay = way;
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
uniform vec4 sgAt, sgWay;
float sgShow(vec3 p, float tall) {
  vec2 q = p.xz - sgAt.xy; float a = dot(q, sgWay.xy), l = abs(q.x * sgWay.y - q.y * sgWay.x);
  float front = smoothstep(sgAt.z, sgAt.z * 1.1 + 4.0, a) * (1.0 - smoothstep(sgAt.w, sgAt.w * 1.15 + 6.0, l));
  // Low enough to be seen over, it stays.
  float show = 1.0 - sgWay.w * front * smoothstep(0.35, 0.5, (p.y + tall) / max((a - sgAt.z) * sgWay.z, 0.1));
  // Nearly all or nothing: a house half gone would lie on the grass as a slab.
  return smoothstep(0.8, 1.0, show);
}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed *= sgShow(${origin}, ${tall});`);
}
