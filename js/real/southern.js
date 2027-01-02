import * as THREE from 'three';
import { Masonry, noise } from './masonry.js';
import { RELIEF as C } from './stone.js';
import { rng } from '../helpers.js';

// The granite halls of the south: pillars, plinths with their friezes, the great curved eaves, stairs,
// gateway bases, and the boulders of the country round Hampi. Frames as in js/real/masonry.js.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const box4 = (w, d) => [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]];
const ngon = (r, n, x = 0, z = 0) => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * Math.PI * 2; return [x + Math.sin(a) * r, z + Math.cos(a) * r]; });
// Joins an instanced list [[x, y, z, scale or [x, y, z], ry], ...] of one geometry.
export function many(geo, mat, list) {
  const o = new THREE.InstancedMesh(geo, mat, list.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  list.forEach(([x, y, z, s = 1, ry = 0, rx = 0, rz = 0], i) => o.setMatrixAt(i, m.compose(V(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), Array.isArray(s) ? V(...s) : V(s, s, s))));
  o.castShadow = o.receiveShadow = true; return o;
}
// The flower-bud brackets under a beam: four arms, each ending in a hanging bud.
function brackets(b, y, h, reach, low) {
  b.block(0.17, h * 0.4, 0.17, 0, y, 0); b.under(0.17, 0.17, 0, y, 0);
  for (const [w, d] of [[reach * 2, 0.1], [0.1, reach * 2]]) { b.block(w, h * 0.6, d, 0, y + h * 0.4, 0); b.under(w, d, 0, y + h * 0.4, 0); }
  if (!low) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, x = Math.sin(a) * reach * 0.86, z = Math.cos(a) * reach * 0.86; b.turned([[0, y - h * 0.5], [0.022, y - h * 0.36], [0.034, y - h * 0.12], [0.02, y + h * 0.05], [0.036, y + h * 0.2], [0.03, y + h * 0.42]], { x, z, seg: 7 }); }
}
// A plain pillar 1 high: carved square blocks with eight-sided lengths between them.
export function plainPillar(low) {
  const b = new Masonry(0); b.block(0.14, 0.25, 0.14, 0, 0, 0, { r: { l: C.couples, tile: 0.25 }, all: true });
  if (!low) for (const y of [0.25, 0.5]) b.loft(ngon(0.062, 8), [{ y }, { y: y + 0.13 }], { cap: false }); else b.block(0.1, 0.6, 0.1, 0, 0.2, 0);
  for (const y of [0.38, 0.63]) { b.block(0.135, 0.13, 0.135, 0, y, 0, { r: { l: C.medallions, tile: 0.13 }, all: true }); b.under(0.135, 0.135, 0, y, 0); }
  b.block(0.1, 0.1, 0.1, 0, 0.76, 0); brackets(b, 0.86, 0.14, 0.24, true); return monolith(b.geometry());
}
// The composite pillar of Vijayanagara, 1 high: a square shaft with slender colonnettes standing free
// round it (the ones that ring when struck), all cut from one block between a carved foot and head.
export function compositePillar(low) {
  const b = new Masonry(0), s = low ? 5 : 9, r = 0.0155;
  b.block(0.25, 0.05, 0.25, 0, 0, 0, { r: { l: C.petals }, all: true }).block(0.225, 0.17, 0.225, 0, 0.05, 0, { r: { l: C.dancers, tile: 0.17, d: 0.012 }, all: true }).block(0.24, 0.025, 0.24, 0, 0.22, 0);
  b.block(0.1, 0.42, 0.1, 0, 0.24, 0, { r: { l: C.scroll, tile: 0.1 }, all: true });
  for (const x of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || z) b.turned(low ? [[r, 0.245], [r, 0.63]] : [[r * 1.7, 0.245], [r * 1.7, 0.262], [r, 0.275], [r, 0.4], [r * 1.5, 0.415], [r * 1.5, 0.43], [r, 0.445], [r, 0.575], [r * 1.6, 0.592], [r * 0.9, 0.606], [r * 1.9, 0.632]], { x: x * 0.09, z: z * 0.09, seg: s });
  b.block(0.24, 0.025, 0.24, 0, 0.63, 0); b.under(0.24, 0.24, 0, 0.63, 0); b.block(0.215, 0.12, 0.215, 0, 0.655, 0, { r: { l: C.couples, tile: 0.12, d: 0.01 }, all: true }).block(0.25, 0.035, 0.25, 0, 0.775, 0, { r: { l: C.petals }, all: true }); b.under(0.25, 0.25, 0, 0.775, 0);
  b.block(0.15, 0.05, 0.15, 0, 0.81, 0); brackets(b, 0.86, 0.14, 0.27, low); return monolith(b.geometry());
}
// A hall's plinth round a plan, h high: mouldings, a march of horses and men, petals.
export function plinth(b, plan, h, { rich = true } = {}) {
  const t = (k) => k * h; b.loft(plan, [{ y: 0, o: 0.55 }, { y: t(0.14), o: 0.55 }, { y: t(0.15), o: 0.36, r: { l: C.petals } }, { y: t(0.26), o: 0.4 }, { y: t(0.27), o: 0.18, r: { l: rich ? C.march : C.scroll, d: 0.06 } }, { y: t(0.55), o: 0.18 }, { y: t(0.56), o: 0.42 }, { y: t(0.62), o: 0.42 }, { y: t(0.63), o: 0.2, r: { l: rich ? C.elephants : C.petals, d: 0.05 } }, { y: t(0.82), o: 0.2 }, { y: t(0.83), o: 0.36, r: { l: C.petals } }, { y: t(0.93), o: 0.46 }, { y: h, o: 0.46 }]);
}
// The roof slab and its great curved eave, dropping like cloth from the edge of the roof at y.
export function eave(b, plan, y, { deep = 2.2, h = 1.1, beams = 0, w = 0, d = 0 } = {}) {
  const o = (k) => k * deep;
  b.loft(plan, [{ y: y - 0.02, o: -0.35 }, { y: y + 0.0, o: 0.02, r: { l: C.scroll, d: 0.03 } }, { y: y + 0.4, o: 0.04 }, { y: y + 0.32, o: o(0.42) }, { y: y + 0.06, o: o(0.78) }, { y: y - 0.12, o: o(0.97) }, { y: y - 0.06, o: o(1.02) }, { y: y + 0.04, o: o(1.0) }, { y: y + 0.24, o: o(0.8) }, { y: y + 0.56, o: o(0.5) }, { y: y + h - 0.12, o: o(0.22) }, { y: y + h, o: 0.12 }]);
  if (w) { const m = b.m.clone(); b.under(w, d, 0, y, 0); if (beams) for (let k = 0; k <= beams; k++) { const x = (-0.5 + k / beams) * (w - 0.7), z = (-0.5 + k / beams) * (d - 0.7); b.block(0.42, 0.36, d - 0.2, x, y - 0.36, 0); b.under(0.42, d - 0.2, x, y - 0.36, 0); b.block(w - 0.2, 0.3, 0.42, 0, y - 0.3, z); b.under(w - 0.2, 0.42, 0, y - 0.3, z); } b.m.copy(m); }
}
// A flight of steps up to a floor h high, w wide, its foot out along +z of the frame, between low cheeks.
export function stair(b, x, z, ry, w, h, { tread = 0.34 } = {}) {
  const n = Math.max(2, Math.round(h / 0.2)); b.at(x, 0, z, ry);
  for (let k = 0; k < n; k++) b.block(w, h * (n - k) / n, tread + 0.02, 0, 0, (k + 0.5) * tread, { r: null });
  for (const s of [-1, 1]) { b.block(0.45, h * 0.55, n * tread + 0.3, s * (w / 2 + 0.22), 0, n * tread / 2 + 0.1, { r: { l: C.scroll, tile: h * 0.55 }, all: true }); b.block(0.52, h * 0.45, n * tread * 0.45, s * (w / 2 + 0.22), h * 0.55, n * tread * 0.23, { r: { l: C.scroll, tile: h * 0.45 }, all: true }); }
  return n * tread;
}
// A gateway's carved granite base, w × d and bh high, in two halves with the passage pw wide between.
export function gateBase(base, x, z, ry, w, d, bh, { pw = w * 0.2, ph = bh * 0.8 } = {}) {
  const hw = (w - pw) / 2, c = Math.cos(ry), n = Math.sin(ry);
  for (const s of [-1, 1]) {
    const lx = s * (pw / 2 + hw / 2); base.at(x + c * lx, 0, z - n * lx, ry);
    const X = hw / 2, Z = d / 2, b = X * 0.36, e = 0.35, pl = [[-X, Z], [-b, Z], [-b, Z + e], [b, Z + e], [b, Z], [X, Z], [X, -Z], [b, -Z], [b, -Z - e], [-b, -Z - e], [-b, -Z], [-X, -Z]], q = bh / 10, tier = bh > 8.5;
    const rows = tier ? [[2.0, 4.6], [5.95, 8.5]] : [[2.4, 8.3]];
    const rings = [{ y: 0, o: 0.5 }, { y: 0.55 * q, o: 0.5 }, { y: 0.6 * q, o: 0.3, r: { l: C.petals } }, { y: 1.0 * q, o: 0.34 }, { y: 1.05 * q, o: 0.12, r: { l: C.march } }, { y: 1.55 * q, o: 0.12 }, { y: 1.6 * q, o: 0.34, r: { l: C.petals } }, { y: 1.95 * q, o: 0.3 }];
    if (tier) rings.push({ y: 2.0 * q, o: 0, r: { l: C.shrines, d: 0.2 } }, { y: 4.6 * q, o: 0 }, { y: 4.65 * q, o: 0.3, r: { l: C.scroll } }, { y: 5.05 * q, o: 0.36 }, { y: 5.1 * q, o: 0.6 }, { y: 5.4 * q, o: 0.45 }, { y: 5.45 * q, o: 0.1, r: { l: C.march } }, { y: 5.9 * q, o: 0.1 }, { y: 5.95 * q, o: -0.05, r: { l: C.shrines, d: 0.2 } }, { y: 8.5 * q, o: -0.05 });
    else rings.push({ y: 2.0 * q, o: 0.12, r: { l: C.elephants } }, { y: 2.4 * q, o: 0.12 }, { y: 2.45 * q, o: 0, r: { l: C.shrines, d: 0.2 } }, { y: 8.4 * q, o: 0 });
    rings.push({ y: 8.55 * q, o: 0.2, r: { l: C.petals } }, { y: 8.95 * q, o: 0.26 }, { y: 9.0 * q, o: 0.85 }, { y: 9.35 * q, o: 0.8 }, { y: bh, o: 0.3 }); base.loft(pl, rings);
    for (const [y0, y1] of rows) for (const sz of [-1, 1]) for (const cx of [-X + 0.35, X - 0.35]) base.block(0.52, (y1 - y0) * q, 0.34, cx, y0 * q, sz * (Z + 0.1), { r: { l: C.scroll, tile: 0.52 }, all: true });
  }
  base.at(x, 0, z, ry).block(pw + 0.4, bh - ph - 0.02, d - 0.1, 0, ph, 0); base.under(pw + 0.4, d - 0.1, 0, ph, 0); base.block(pw - 0.02, 0.25, d + 1.4, 0, 0, 0);
  for (const s of [-1, 1]) { for (const k of [0.42, 0.14, -0.14, -0.42]) base.block(0.4, ph, 0.7, s * (pw / 2 - 0.2), 0, k * d, { r: { l: C.scroll, tile: 0.7 }, all: true }); base.block(pw + 0.2, 0.7, 0.3, 0, ph - 0.7, s * (d / 2 + 0.02), { r: { l: C.petals, d: 0.05 }, all: true }); }
}
// A granite enclosure wall len long, H high and t thick, on moulded footings under a coping.
export function wall(b, x, z, ry, len, H, t = 1.6) { b.at(x, 0, z, ry).loft(box4(len, t), [{ y: 0, o: 0.25 }, { y: 0.6, o: 0.25 }, { y: 0.65, o: 0.08, r: { l: C.petals } }, { y: 0.9, o: 0.1 }, { y: 0.95, o: 0 }, { y: H - 0.6, o: 0 }, { y: H - 0.55, o: 0.3 }, { y: H - 0.3, o: 0.22 }, { y: H, o: 0.02 }]); }

/* ---------- the boulders ---------- */
function rockGeometry(seed, low) {
  const g = new THREE.IcosahedronGeometry(0.5, low ? 3 : 7), p = g.attributes.position, v = V(0, 0, 0), s = seed * 17.3;
  for (let i = 0; i < p.count; i++) { // a block split along its joints, its corners weathered round
    v.fromBufferAttribute(p, i).normalize(); const e = 5, k = Math.pow(Math.pow(Math.abs(v.x), e) + Math.pow(Math.abs(v.y) * 1.06, e) + Math.pow(Math.abs(v.z), e), -1 / e) * 0.5 * 0.82 + 0.09;
    const q = k * (0.8 + 0.42 * noise(v.x * 1.4 + s, v.y * 1.4, v.z * 1.4 + 3) + 0.05 * noise(v.x * 6 + s, v.y * 6, v.z * 6)); p.setXYZ(i, v.x * q, v.y * q, v.z * q); }
  g.deleteAttribute('uv'); const n = new Float32Array(p.count * 3), a = V(0, 0, 0), b = V(0, 0, 0), acc = new Map(), key = (i) => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
  for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i + 1).sub(v.fromBufferAttribute(p, i)); b.fromBufferAttribute(p, i + 2).sub(v); a.cross(b); for (let j = 0; j < 3; j++) { const K = key(i + j); acc.has(K) || acc.set(K, V(0, 0, 0)); acc.get(K).add(a); } }
  for (let i = 0; i < p.count; i++) { a.copy(acc.get(key(i))).normalize(); n.set([a.x, a.y, a.z], i * 3); }
  g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('cav', new THREE.BufferAttribute(new Float32Array(p.count).fill(0.88), 1)); return g;
}
// Heaps of boulders: [[x, z, radius, height], ...]; and loose ones [[x, z, size, y], ...].
export function boulderCountry(mat, heaps, loose, { low = false, seed = 1, each = 1 } = {}) {
  const Rn = rng(seed * 7 + 3), L = [[], [], []], put = (x, y, z, s) => L[Math.floor(Rn() * 3)].push([x, y, z, [s * (0.85 + Rn() * 0.6), s * (0.7 + Rn() * 0.4), s * (0.85 + Rn() * 0.5)], Rn() * 6.28, (Rn() - 0.5) * 0.5, (Rn() - 0.5) * 0.5]);
  for (const [x, z, r, h] of heaps) { L[0].push([x, h * 0.02, z, [r * 2.2, h * 0.95, r * 2.0], Rn() * 6.28]); const n = Math.round((low ? 6 : 18) * each); for (let i = 0; i < n; i++) { const t = Math.sqrt((i + 0.5) / n), a = i * 2.39996 + Rn(); put(x + Math.sin(a) * r * t * 1.1, h * (1 - t * t) * 0.72, z + Math.cos(a) * r * t * 1.05, r * (0.52 - 0.26 * t) * (0.6 + Rn() * 0.6)); } }
  for (const [x, z, s, y = 0] of loose) put(x, y + s * 0.18, z, s);
  const g = new THREE.Group(); L.forEach((l, i) => l.length && g.add(many(rockGeometry(seed + i, true), mat, l))); return g;
}

/* ---------- whole halls ---------- */
// A pillar or a wheel is one stone: a hollow of 1 tells the shader to draw no joints across it.
export function monolith(g) { g.setAttribute('cav', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(0.85), 1)); return g; }
// Open pillared halls that share their pillars. T: the Towers that hold the brick shrines of their parapets.
export function hallBuilder({ T, low, seed = 1, tones }) {
  const PI = Math.PI, Rn = rng(seed), lists = { composite: [], plain: [] }, yalis = [];
  // cols × rows of pillars at `step`, h high on a plinth ph; the middle left clear; the outer ones carry yalis.
  const hall = (b, x, z, { cols, rows = cols, step, h, ph, clear = [0, 0], every = 1, deep = 2.0, kind = 'composite', key, sides = [0, PI / 2, -PI / 2], w = 3, rich = true, parapet = true, roof = true, skip = null }) => {
    const W = (cols - 1) * step + 2.2, D = (rows - 1) * step + 2.2;
    b.at(x, 0, z); plinth(b, box4(W, D), ph, { rich });
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const u = i - (cols - 1) / 2, v = j - (rows - 1) / 2; if (Math.abs(u) < clear[0] && Math.abs(v) < clear[1] || skip && skip(i, j)) continue;
      const px = x + u * step, pz = z + v * step; lists[kind].push([px, ph, pz, [h * 0.92, h, h * 0.92], 0, key]);
      if (!every) continue; const e = []; if (i === 0) e.push(-PI / 2); if (i === cols - 1) e.push(PI / 2); if (j === 0) e.push(PI); if (j === rows - 1) e.push(0);
      const onEdge = (i === 0 || i === cols - 1) ? j : i; if (e.length && (e.length > 1 || onEdge % every === 0)) for (const a of e) yalis.push([px + Math.sin(a) * h * 0.1, ph + 0.02, pz + Math.cos(a) * h * 0.1, h * 0.86 / 3.95, a]);
    }
    b.at(x, 0, z); if (roof) eave(b, box4(W - 0.4, D - 0.4), ph + h, { deep, w: W - 1.1, d: D - 1.1, beams: low ? 0 : cols - 1 });
    else { const y = ph + h; for (let i = 0; i < cols; i++) { const l = (i - (cols - 1) / 2) * step; b.block(0.55, 0.5, D - 0.8, l, y, 0, { r: { l: C.scroll, tile: 0.5 }, all: true }); b.under(0.55, D - 0.8, l, y, 0); } for (let j = 0; j < rows; j++) { const l = (j - (rows - 1) / 2) * step; b.block(W - 0.8, 0.46, 0.55, 0, y + 0.02, l, { r: { l: C.scroll, tile: 0.46 }, all: true }); b.under(W - 0.8, 0.55, 0, y + 0.02, l); } parapet = false; }
    for (const a of sides) stair(b, x + Math.sin(a) * ((Math.abs(Math.sin(a)) > 0.5 ? W : D) / 2 + 0.5), z + Math.cos(a) * ((Math.abs(Math.sin(a)) > 0.5 ? W : D) / 2 + 0.5), a, w, ph);
    // What is left of the brick parapet: little shrines along the roof, some fallen.
    const top = ph + h + 1.1, pick = (l) => l[Math.floor(Rn() * l.length)]; for (const [a, len, dist] of [[0, W, D], [PI, W, D], [PI / 2, D, W], [-PI / 2, D, W]]) { const n = Math.round(len / 2.1); for (let i = 0; i < n; i++) { if (!parapet || Rn() < (tones.gap ?? 0)) continue; const l = (i + 0.5 - n / 2) * len / n, s = 0.95 + Rn() * 0.2, q = dist / 2 - 0.85, m = new THREE.Matrix4().compose(new THREE.Vector3(x + Math.sin(a) * q + Math.cos(a) * l, top - 0.04, z + Math.cos(a) * q - Math.sin(a) * l), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a), new THREE.Vector3(s * (i % 2 ? 0.95 : 1.15), s, s)); T.put(tones.plain ? 'plain' : false, 'hara', i % 2 ? 'shala' : 'kuta', m, pick(tones.walls), pick(tones.eaves), pick(tones.trims)); } }
    return [W, D, top];
  };

  // Sets the pillars out, each part under its own name, and the yalis: the finest where `near` says.
  const flush = (G, B, Y, part, names = {}, near = () => true) => {
    for (const [kind, geo] of [['composite', compositePillar(low)], ['plain', plainPillar(low)]]) for (const key of new Set(lists[kind].map((e) => e[5]))) part(many(geo, G, lists[kind].filter((e) => e[5] === key).map((e) => e.slice(0, 5))), names[key] || key);
    const a = yalis.filter(near), b = yalis.filter((y) => !near(y)); if (a.length) part(many(B[Y], G, a), 'yali'); if (b.length) part(many(B[Y + 1], G, b), 'yali');
  };
  return { hall, flush, lists, yalis };
}
// A closed hall or shrine, w × d and h to its eave, with images between pilasters on its outer faces.
export function closedHall(b, x, z, w, d, h, { faces = [Math.PI / 2, -Math.PI / 2, Math.PI], ph = 1.5, deep = 1.5 } = {}) {
  b.at(x, 0, z); plinth(b, box4(w, d), ph); b.loft(box4(w - 0.6, d - 0.6), [{ y: ph, o: 0 }, { y: ph + 0.25, o: 0 }, { y: ph + 0.3, o: 0.12, r: { l: C.petals } }, { y: ph + 0.6, o: 0.12 }, { y: ph + 0.65, o: 0, r: { l: C.shrines, d: 0.16 } }, { y: h - 0.7, o: 0 }, { y: h - 0.65, o: 0.14, r: { l: C.scroll } }, { y: h - 0.3, o: 0.16 }, { y: h, o: 0.1 }], { cap: false });
  for (const a of faces) { const side = Math.abs(Math.sin(a)) > 0.5, len = side ? d : w, dist = side ? w : d, n = Math.max(1, Math.round(len / 2.6)); for (let i = 0; i <= n; i++) { const l = (i / n - 0.5) * (len - 1.1); b.at(x + Math.sin(a) * (dist / 2 - 0.22) + Math.cos(a) * l, ph + 0.25, z + Math.cos(a) * (dist / 2 - 0.22) - Math.sin(a) * l, a).block(0.5, h - ph - 0.25, 0.34, 0, 0, 0, { r: { l: C.scroll, tile: 0.5 }, all: true }).block(0.72, 0.22, 0.5, 0, h - ph - 0.75, 0.04, { r: { l: C.petals }, all: true }); } }
  b.at(x, 0, z); eave(b, box4(w - 0.4, d - 0.4), h, { deep, h: 0.9 });
}
