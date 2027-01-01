import * as THREE from 'three';

// The day sky: sunlight scattered by air and haze, with cumulus clouds, worked out ray by ray and
// drawn once into a panorama (a tile a frame, so nothing stalls). The panorama is then the
// background, the light from the sky, and what water and gilding reflect. It is drawn again for each
// monument, whose sun and land differ: small at once, then in full.
const NOISE3 = /* glsl */ `uniform highp sampler3D tN;`;
const FRAG = /* glsl */ `
precision highp float; precision highp sampler3D;
uniform vec3 sun; uniform vec3 landC; uniform float cover, haze; uniform int steps; uniform vec2 seed; ${NOISE3}
varying vec2 vUv;
const float PI = 3.14159265, Re = 6360e3, Ra = 6420e3;
const vec3 bR = vec3(5.8e-6, 13.5e-6, 33.1e-6);
vec2 hit(vec3 o, vec3 d, float r) { float b = dot(o, d), c = dot(o, o) - r * r, q = b * b - c; if (q < 0.0) return vec2(1e9, -1e9); q = sqrt(q); return vec2(-b - q, -b + q); }
vec3 through(vec3 o, vec3 d) { // what is left of the sunlight along d
  float t = hit(o, d, Ra).y, s = t / 6.0; vec2 od = vec2(0.0);
  for (int i = 0; i < 6; i++) { float h = length(o + d * s * (float(i) + 0.5)) - Re; od += vec2(exp(-h / 8000.0), exp(-h / 1200.0)) * s; }
  return exp(-(bR * od.x + vec3(21e-6 * haze) * 1.1 * od.y));
}
vec3 air(vec3 d, out vec3 T) {
  vec3 o = vec3(0.0, Re + 20.0, 0.0); float t = hit(o, d, Ra).y, s = t / 24.0, mu = dot(d, sun);
  float pR = 3.0 / (16.0 * PI) * (1.0 + mu * mu), g = 0.76, pM = 3.0 / (8.0 * PI) * ((1.0 - g * g) * (1.0 + mu * mu)) / ((2.0 + g * g) * pow(1.0 + g * g - 2.0 * g * mu, 1.5));
  vec3 R = vec3(0.0), Mi = vec3(0.0); vec2 od = vec2(0.0);
  for (int i = 0; i < 24; i++) {
    float u0 = float(i) / 24.0, u1 = float(i + 1) / 24.0; float a = u0 * u0 * t, b = u1 * u1 * t; vec3 p = o + d * (a + b) * 0.5; float ds = b - a, h = length(p) - Re;
    vec2 de = vec2(exp(-h / 8000.0), exp(-h / 1200.0)) * ds; od += de;
    vec3 at = exp(-(bR * od.x + vec3(21e-6 * haze) * 1.1 * od.y)) * through(p, sun);
    R += de.x * at; Mi += de.y * at;
  }
  T = exp(-(bR * od.x + vec3(21e-6 * haze) * 1.1 * od.y));
  // A share of light scattered more than once, which whitens the haze.
  vec3 ms = (R * bR + Mi * 21e-6 * haze) * 0.09;
  return 22.0 * (R * bR * pR + Mi * 21e-6 * haze * pM + ms);
}
float fb(vec3 p) { vec4 a = texture(tN, p), b = texture(tN, p * 3.7 + 0.31); return a.r * 0.62 + a.g * 0.23 + b.r * 0.1 + b.g * 0.05; }
const float C0 = 1100.0, C1 = 2700.0;
float dens(vec3 p, bool fine) {
  float h = (length(p) - Re - C0) / (C1 - C0); if (h < 0.0 || h > 1.0) return 0.0;
  vec3 q = vec3(p.x + seed.x * 9000.0, (h) * 1500.0, p.z + seed.y * 9000.0);
  float w = texture(tN, vec3(q.xz / 26000.0, 0.13)).r, base = texture(tN, vec3(q.x / 6200.0, q.y / 6200.0, q.z / 6200.0)).r;
  float shape = smoothstep(0.0, 0.09, h) * (1.0 - smoothstep(0.25 + 0.75 * w, 1.05, h));
  float d = (base * 0.62 + w * 0.55) * shape - (1.0 - cover);
  if (d <= 0.0) return 0.0;
  if (fine) { float e = texture(tN, q / 1250.0).g * 0.6 + texture(tN, q / 420.0).g * 0.4; d -= (1.0 - e) * 0.2 * (1.0 - 0.4 * h); }
  return clamp(d * 3.4, 0.0, 1.0);
}
void main() {
  float az = (vUv.x - 0.5) * 2.0 * PI, el = (vUv.y - 0.5) * PI;
  vec3 d = vec3(cos(el) * cos(az), sin(el), cos(el) * sin(az)); // three's equirectangular layout
  vec3 T, sunC = 22.0 * through(vec3(0.0, Re + 1500.0, 0.0), sun);
  if (d.y < -0.004) { // the land, lit, under a veil of haze
    vec3 hz = air(normalize(vec3(d.x, 0.004, d.z)), T); float up = max(sun.y, 0.0);
    vec3 g = landC * (sunC * up / PI * 0.72 + hz * 0.45);
    gl_FragColor = vec4(mix(g, hz, exp(d.y * 14.0)), 1.0); return;
  }
  d = normalize(vec3(d.x, max(d.y, 0.004), d.z));
  vec3 col = air(d, T);
  // Clouds.
  vec3 o = vec3(0.0, Re + 20.0, 0.0); float t0 = hit(o, d, Re + C0).y, t1 = hit(o, d, Re + C1).y;
  if (t0 < 60000.0) {
    t1 = min(t1, t0 + 14000.0); float dt = (t1 - t0) / float(steps), tr = 1.0, dist = 0.0; vec3 L = vec3(0.0);
    float mu = dot(d, sun), jit = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    float ph = mix((1.0 - 0.6 * 0.6) / pow(1.0 + 0.36 - 1.2 * mu, 1.5), (1.0 - 0.09) / pow(1.0 + 0.09 + 0.6 * mu, 1.5), 0.45) / (4.0 * PI);
    vec3 dT; vec3 skyUp = air(normalize(vec3(0.2, 0.8, 0.1)), dT);
    for (int i = 0; i < steps; i++) {
      float t = t0 + dt * (float(i) + jit); vec3 p = o + d * t; float ro = dens(p, true);
      if (ro > 0.002) {
        float od = 0.0, s = 60.0; vec3 lp = p; for (int k = 0; k < 6; k++) { lp += sun * s; od += dens(lp, k < 2) * s; s *= 1.6; }
        float h = clamp((length(p) - Re - C0) / (C1 - C0), 0.0, 1.0), ex = ro * 0.022;
        float be = exp(-od * 0.022), be2 = exp(-od * 0.0055) * 0.55, be3 = exp(-od * 0.0016) * 0.22;
        vec3 li = sunC * (be * ph + be2 * 0.085 + be3 * 0.07) * (1.0 - 0.7 * exp(-ro * 14.0)) * 1.7 + skyUp * (0.22 + 0.6 * h) + landC * sunC * max(sun.y, 0.0) * 0.05 * (1.0 - h);
        float a = exp(-ex * dt); L += tr * li * (1.0 - a); dist += tr * (1.0 - a) * t; tr *= a; if (tr < 0.01) break;
      }
    }
    float al = 1.0 - tr; if (al > 0.0) { dist /= al; float hzc = 1.0 - exp(-dist / (30000.0 / haze)); L = mix(L, col * al, hzc); col = col * tr + L; }
  }
  gl_FragColor = vec4(min(col, vec3(60.0)), 1.0);
}`;

// Tiling 3D noise: billowing (inverted cells over soft noise) in red, fine cells in green.
function noiseTexture(n = 64) {
  const d = new Uint8Array(n * n * n * 2), hash = (x, y, z, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const cells = (F, s) => { const px = new Float32Array(F * F * F * 3); for (let z = 0; z < F; z++) for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) for (let k = 0; k < 3; k++) px[(x + F * (y + F * z)) * 3 + k] = hash(x, y, z, s + k); 
    return (u, v, w) => { u *= F; v *= F; w *= F; const i = Math.floor(u), j = Math.floor(v), k = Math.floor(w); let m = 9; for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const q = (((i + a + F) % F) + F * (((j + b + F) % F) + F * ((k + c + F) % F))) * 3, X = i + a + px[q] - u, Y = j + b + px[q + 1] - v, Z = k + c + px[q + 2] - w, D = X * X + Y * Y + Z * Z; if (D < m) m = D; } return 1 - Math.min(1, Math.sqrt(m)); }; };
  const val = (F, s) => (u, v, w) => { u *= F; v *= F; w *= F; const i = Math.floor(u), j = Math.floor(v), k = Math.floor(w); let x = u - i, y = v - j, z = w - k; x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); z = z * z * (3 - 2 * z); const h = (a, b, c) => hash((i + a) % F, (j + b) % F, (k + c) % F, s), l = (a, b, t) => a + (b - a) * t; return l(l(l(h(0, 0, 0), h(1, 0, 0), x), l(h(0, 1, 0), h(1, 1, 0), x), y), l(l(h(0, 0, 1), h(1, 0, 1), x), l(h(0, 1, 1), h(1, 1, 1), x), y), z); };
  const a = val(4, 1), b = val(8, 2), c1 = cells(5, 10), c2 = cells(10, 20), c3 = cells(9, 30), c4 = cells(18, 40);
  for (let z = 0, o = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n, w = z / n; d[o++] = 255 * Math.min(1, Math.max(0, (a(u, v, w) * 0.34 + b(u, v, w) * 0.16 + c1(u, v, w) * 0.34 + c2(u, v, w) * 0.16))); d[o++] = 255 * (c3(u, v, w) * 0.65 + c4(u, v, w) * 0.35); }
  const t = new THREE.Data3DTexture(d, n, n, n);
  t.format = THREE.RGFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}

// What the air leaves of the sun's light at the ground (the same sums as the shader's), as a colour.
export function sunlight(dir, haze = 1) {
  const Re = 6360e3, Ra = 6420e3, y = Re + 20, b = y * dir.y, t = -b + Math.sqrt(Math.max(0, b * b - (y * y - Ra * Ra))), n = 24;
  let r = 0, m = 0;
  for (let i = 0; i < n; i++) { const s = (t / n) * (i + 0.5), h = Math.hypot(dir.x * s, y + dir.y * s, dir.z * s) - Re; r += Math.exp(-h / 8000) * t / n; m += Math.exp(-h / 1200) * t / n; }
  return new THREE.Color(...[5.8e-6, 13.5e-6, 33.1e-6].map((k) => Math.exp(-(k * r + 21e-6 * haze * 1.1 * m))));
}

export function createSky(renderer, { low = false } = {}) {
  const full = low ? [1536, 768] : [3072, 1536], quick = [512, 256];
  const make = ([w, h]) => { const t = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, wrapS: THREE.RepeatWrapping }); t.texture.mapping = THREE.EquirectangularReflectionMapping; return t; };
  const fast = make(quick); let front = make(full), back = null;
  const mat = new THREE.ShaderMaterial({ fragmentShader: FRAG, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { sun: { value: new THREE.Vector3(0, 1, 0) }, landC: { value: new THREE.Color() }, cover: { value: 0.5 }, haze: { value: 1 }, steps: { value: 24 }, seed: { value: new THREE.Vector2(0.2, 0.6) }, tN: { value: null } } });
  const scene = new THREE.Scene(), cam = new THREE.Camera(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false; scene.add(quad);
  const draw = (rt, rect) => { const was = renderer.getRenderTarget(), ac = renderer.autoClear, sm = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false; renderer.autoClear = false; rt.scissorTest = !!rect; if (rect) rt.scissor.set(...rect); renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(was); renderer.autoClear = ac; renderer.shadowMap.needsUpdate = sm; };
  let job = null;
  return {
    get texture() { return front.texture; },
    set({ sun, land, cover = 0.5, haze = 1, seed = [0.2, 0.6] }) {
      if (!mat.uniforms.tN.value) mat.uniforms.tN.value = noiseTexture();
      mat.uniforms.sun.value.copy(sun); mat.uniforms.landC.value.copy(land); mat.uniforms.cover.value = cover; mat.uniforms.haze.value = haze; mat.uniforms.seed.value.set(...seed);
    },
    // The small one, at once.
    quick() { job = null; mat.uniforms.steps.value = 20; draw(fast); return fast; },
    // The full one, a tile each time step() is called; true when it is done.
    begin() { const [w, h] = full, nx = 8, ny = 4; job = []; for (let j = ny - 1; j >= 0; j--) for (let i = 0; i < nx; i++) job.push([i * w / nx, j * h / ny, w / nx, h / ny]); },
    step(n = 1) {
      if (!job) return null;
      if (!back) back = make(full);
      mat.uniforms.steps.value = low ? 36 : 64;
      while (n-- > 0 && job.length) draw(back, job.shift());
      if (job.length) return null;
      job = null; [front, back] = [back, front];
      return front;
    },
    get busy() { return !!job; },
  };
}
