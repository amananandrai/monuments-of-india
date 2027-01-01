import * as THREE from 'three';

// Sculpture baked beforehand by tools/bake/bake-sculpture.mjs into assets/sculpture/<name>.bin: what
// is too fine to mesh in a visitor's browser. loadBaked(name) fetches a file once and gives its
// geometries by name; bakedNow(name) gives them without waiting, or null before they have come.
//
// A geometry has position and normal, and by its kind: color (a cavity shade, as js/sdf.js bakes it,
// for statueMaterial), uv, for the trees of assets/trees, and pw (four weights of paint, or a painted colour and its gloss).
const base = new URL('../assets/sculpture/', import.meta.url), groves = new URL('../assets/trees/', import.meta.url);
const files = new Map(), ready = new Map();

export function loadBaked(name) {
  if (!files.has(name)) files.set(name, read(name).then((r) => { ready.set(name, r); return r; }, (e) => { files.delete(name); throw e; }));
  return files.get(name);
}
export const bakedNow = (name) => ready.get(name) || null;

async function read(name) {
  const res = await fetch(new URL(`${name}.bin`, name.startsWith('trees') ? groves : base));
  if (!res.ok) throw new Error(`${name}.bin: ${res.status}`);
  const buf = await res.arrayBuffer(), J = new DataView(buf).getUint32(0, true), at = 4 + J, out = {};
  for (const h of JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, J)))) {
    const g = new THREE.BufferGeometry(), N = h.n, P = new Uint16Array(buf, at + h.p, N * 3), Q = h.qw === 2 ? new Int16Array(buf, at + h.q, N * 3) : new Int8Array(buf, at + h.q, N * 3), qm = h.qw === 2 ? 32767 : 127;
    const pos = new Float32Array(N * 3), nrm = new Float32Array(N * 3);
    for (let i = 0; i < N * 3; i++) { pos[i] = h.lo[i % 3] + (P[i] / 65535) * h.sz[i % 3]; nrm[i] = Q[i] / qm; }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    if (h.c !== undefined) { const C = new Uint8Array(buf, at + h.c, N), col = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) col[i] = C[(i / 3) | 0] / 220; g.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
    if (h.k !== undefined) g.setAttribute('pw', new THREE.BufferAttribute(new Uint8Array(buf, at + h.k, N * 4).slice(), 4, true));
    if (h.u !== undefined) { const U = new Int16Array(buf, at + h.u, N * 2), uv = new Float32Array(N * 2); for (let i = 0; i < N * 2; i++) uv[i] = (U[i] / 32767) * h.um; g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
    g.setIndex(new THREE.BufferAttribute(h.w === 2 ? new Uint16Array(buf, at + h.i, h.ni).slice() : new Uint32Array(buf, at + h.i, h.ni).slice(), 1));
    out[h.name] = g;
  }
  return out;
}
