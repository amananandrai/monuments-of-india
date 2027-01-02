import * as THREE from 'three';

// Files baked by tools/bake into assets/real: geometry (.bin, see bake-models.mjs) and pictures.
const base = new URL('../../assets/real/', import.meta.url);
const files = new Map();
const once = (key, make) => { if (!files.has(key)) files.set(key, make().catch((e) => { files.delete(key); throw e; })); return files.get(key); };

export const loadBin = (name) => once(name, async () => {
  const res = await fetch(new URL(`${name}.bin`, base));
  if (!res.ok) throw new Error(`${name}.bin: ${res.status}`);
  const buf = await res.arrayBuffer(), J = new DataView(buf).getUint32(0, true), at = 4 + J;
  return JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, J))).map((h) => {
    const g = new THREE.BufferGeometry(), P = new Uint16Array(buf, at + h.p, h.n * 3), pos = new Float32Array(h.n * 3);
    for (let i = 0; i < pos.length; i++) pos[i] = h.lo[i % 3] + (P[i] / 65535) * h.sz[i % 3];
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(h.qw === 2 ? new Int16Array(buf, at + h.q, h.n * 3) : new Int8Array(buf, at + h.q, h.n * 3), 3, true));
    if (h.c !== undefined) g.setAttribute('cav', new THREE.BufferAttribute(new Uint8Array(buf, at + h.c, h.n), 1, true));
    if (h.k !== undefined) g.setAttribute('pw', new THREE.BufferAttribute(new Uint8Array(buf, at + h.k, h.n * 4), 4, true));
    if (h.u !== undefined) { const U = new Int16Array(buf, at + h.u, h.n * 2), uv = new Float32Array(h.n * 2); for (let i = 0; i < uv.length; i++) uv[i] = (U[i] / 32767) * h.um; g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
    g.setIndex(new THREE.BufferAttribute(h.w === 2 ? new Uint16Array(buf, at + h.i, h.ni) : new Uint32Array(buf, at + h.i, h.ni), 1));
    return g;
  });
});

const image = (url) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(`could not load ${url}`)); i.src = url; });
export const loadImage = (file) => once(file, () => image(new URL(file, base)));
export const loadTex = (file, { colour = false, repeat = true, aniso = 8 } = {}) => once(`t:${file}:${colour}`, async () => {
  const t = new THREE.Texture(await loadImage(file));
  t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
});
// A tall strip of n pictures as an array texture, so each repeats without bleeding into the next.
export const loadLayers = (file, w, h, n) => once(`a:${file}:${w}`, async () => {
  const img = await loadImage(file), c = document.createElement('canvas');
  c.width = w; c.height = h * n;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, w, h * n);
  const t = new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0, 0, w, h * n).data.buffer), w, h, n);
  t.wrapS = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
});
// The pixels of a picture, as bytes.
export async function pixels(file) {
  const img = await loadImage(file), c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  return { w: img.width, h: img.height, d: x.getImageData(0, 0, img.width, img.height).data };
}
export const GLSL_NOISE = /* glsl */ `
float rH(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float rN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(rH(i), rH(i + vec3(1, 0, 0)), f.x), mix(rH(i + vec3(0, 1, 0)), rH(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(rH(i + vec3(0, 0, 1)), rH(i + vec3(1, 0, 1)), f.x), mix(rH(i + vec3(0, 1, 1)), rH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float rF(vec3 p) { return 0.5 * rN(p) + 0.27 * rN(p * 2.03 + 7.1) + 0.15 * rN(p * 4.1 + 3.7) + 0.08 * rN(p * 8.3); }
`;
