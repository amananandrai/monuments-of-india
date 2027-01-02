import * as THREE from 'three';
import { tag } from '../anatomy.js';
import { detail } from '../detail.js';
import { loadBin } from '../real/load.js';
import { stoneMaterials, RELIEF as C } from '../real/stone.js';
import { Mughal } from '../real/mughal.js';
import { Masonry } from '../real/masonry.js';
import { shifted, dressSmooth } from '../real/house.js';
import { addDetails, SITE } from '../details/sanchi-stupa.js';

// The Great Stupa at Sanchi: Ashoka's brick mound of the 3rd century BCE, doubled in size and cased in stone in the
// 2nd, its four carved gateways of the 1st. 36.6 m across and 16.46 m high to the top of the dome. Drawn after
// photographs; the gates' carving is suggested by the kit's reliefs, not copied scene by scene. +z is south, where
// the twin stair climbs. Metres.
const PI = Math.PI, E = PI / 2, V = (x, y, z) => new THREE.Vector3(x, y, z), R0 = 18.3, RD = 16.1, MH = 4.6, TOP = 16.46, RR = 22.4, RH = 3.15;

// A square railing post 1 wide with its foot at y = 0, h high; and a lens-shaped rail, 1 long.
const post = (h, l) => { const b = new Masonry(0.02); b.block(1, h, 1, 0, 0, 0, l ? { r: { l: C.medallions, tile: 1 }, all: true } : {}); return b.geometry(); };
const lens = (low) => { const n = low ? 6 : 12, P = Array.from({ length: n }, (_, i) => { const t = i / n * PI * 2; return [Math.cos(t) * 0.34, Math.sin(t) * 0.5]; }), g = new THREE.BufferGeometry(), p = [], q = [], id = []; for (const x of [-0.5, 0.5]) for (const [z, y] of P) { p.push(x, y, z); const l = Math.hypot(z / 0.34 / 0.34, y / 0.25) || 1; q.push(0, y / 0.25 / l, z / 0.1156 / l); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; id.push(i, n + j, j, i, n + i, n + j); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(id); return dressSmooth(g, 0.86); };

export async function buildSanchi() {
  const low = detail.low, [S, figs] = await Promise.all([stoneMaterials({ parallax: !low }), loadBin('figures-low')]), G = S.sanchi, D = S.sanchidome, g = new THREE.Group(), f = new THREE.Group(); g.add(f);
  const part = (o, key, to = f) => { tag(o, key, { keep: true }); to.add(o); return o; }, B = {}, b = (k) => (B[k] = B[k] || new Mughal()), I = {}, inst = (geo, key, m, x, y, z, s, ry = 0, rx = 0) => { const k = geo + '|' + key; (I[k] = I[k] || { geo, key, m, L: [] }).L.push(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')), V(...s))); };
  const N = low ? 48 : 96, gon = (r) => Array.from({ length: N }, (_, i) => { const a = (i - 0.5) * 2 * PI / N; return [Math.sin(a) * r, Math.cos(a) * r]; });

  /* ---------- the drum and the dome, in courses of rough stone ---------- */
  { const m = new Masonry(0.07), R = [{ y: 0, s: (R0 + 0.35) / R0 }, { y: 0.4, s: (R0 + 0.3) / R0 }, { y: 0.42, s: 1.004 }]; for (let i = 1; i < 10; i++) R.push({ y: 0.42 + (MH - 0.42) * i / 10, s: 1.004 - 0.012 * i / 10 }); R.push({ y: MH, s: 0.99 }); m.loft(gon(R0), R); part(m.mesh(D), 'drum');
    const d = new Masonry(0.1), L = [], n = low ? 12 : 26, H = TOP - MH, t1 = 1.32; for (let i = 0; i <= n; i++) { const t = t1 * i / n, r = Math.cos(t), y = Math.sin(t) / Math.sin(t1); L.push({ y: MH - 0.05 + H * y, s: 0.045 + 0.955 * r }); } d.loft(gon(RD), L); part(d.mesh(D), 'dome');
    // What is left of the lime plaster that once covered it, on the west side.
    const p = new Masonry(0.12), at = (a, i, o) => { const t = t1 * i / 26, r = (0.045 + 0.955 * Math.cos(t)) * RD + o * Math.cos(t), y = MH - 0.05 + H * Math.sin(t) / Math.sin(t1) + o * Math.sin(t); return V(Math.sin(a) * r, y, Math.cos(a) * r); }; for (let i = 3; i < 19; i++) for (let k = 0; k < 26; k++) { const a = -2.35 + k * 0.066, e = Math.sin(k * 0.7 + i) * 0.7 + Math.sin(k * 0.31 + i * 0.9) * 0.9; if (k + e < 2 + Math.abs(i - 9) * 0.45 || k - e > 24 - Math.abs(i - 8) * 0.6 || (i % 5 === 4 && Math.sin(k * 1.7 + i) > -0.2)) continue; p.quad(at(a, i, 0.13), at(a + 0.066, i, 0.13), at(a + 0.066, i + 1, 0.13), at(a, i + 1, 0.13), null, 0, 1); } const o = p.mesh(G); dressSmooth(o.geometry); part(o, 'plaster'); }

  /* ---------- railings: posts, three lens-shaped rails between each pair, a rounded coping ---------- */
  const fence = (key, pts, h, w, mat, rails, carved) => { const c = b(key), ph = h * 0.86; pts.forEach(([x, z], i) => { const q = pts[i + 1]; const n = q || pts[i - 1], ry = Math.atan2(-(n[1] - z), n[0] - x) + (q ? 0 : PI); inst(carved ? 'postC' : 'post', key, mat, x, pts.y || 0, z, [w, ph, w], ry); if (!q || q.gap) return; const L = Math.hypot(q[0] - x, q[1] - z), mx = (x + q[0]) / 2, mz = (z + q[1]) / 2, y = pts.y || 0; for (let k = 0; k < rails; k++) inst('lens', key, mat, mx, y + ph * ((k + 0.62) / (rails + 0.22)), mz, [L - w * 0.9, ph / (rails + 0.45), w * 1.15], ry); c.at(mx, y + ph, mz, ry); const cw = w * 0.62, ch = h * 0.14, P = [[-cw, 0], [-cw, ch * 0.62], [-cw * 0.55, ch * 0.95], [cw * 0.55, ch * 0.95], [cw, ch * 0.62], [cw, 0]]; const e = L / 2 + 0.06; for (let j = 0; j + 1 < P.length; j++) c.quad(V(e, P[j][1], P[j][0]), V(-e, P[j][1], P[j][0]), V(-e, P[j + 1][1], P[j + 1][0]), V(e, P[j + 1][1], P[j + 1][0])); for (const s of [-1, 1]) c.quad(V(s * e, 0, s * cw), V(s * e, 0, -s * cw), V(s * e, ch * 0.9, -s * cw * 0.6), V(s * e, ch * 0.9, s * cw * 0.6)); c.under(L, cw * 2, 0, 0, 0); }); };
  const half = 0.115, arcs = low ? 14 : 24; for (let q = 0; q < 4; q++) { const pts = []; for (let i = 0; i <= arcs; i++) { const a = q * E + half + (E - half * 2) * i / arcs; pts.push([Math.sin(a) * RR, Math.cos(a) * RR]); } fence('rail', pts, RH, 0.56, D, 3); }
  { const n = low ? 60 : 118; for (let q = 0; q < 1; q++) { const pts = []; pts.y = MH; for (let i = 0; i <= n; i++) { const a = 0.1 + (2 * PI - 0.2) * i / n; pts.push([Math.sin(a) * (R0 - 0.35), Math.cos(a) * (R0 - 0.35)]); } fence('berm', pts, 1.35, 0.26, G, 2); } }
  // The harmika: a square rail round a pedestal, with the triple umbrella.
  { const k = 3.1, y = TOP - 0.35; for (let s = 0; s < 4; s++) { const c = Math.cos(s * E), q = Math.sin(s * E), pts = []; pts.y = y; for (let i = 0; i <= 7; i++) { const u = -k + 2 * k * i / 7; pts.push([u * c + k * q, -u * q + k * c]); } fence('harmika', pts, 2.1, 0.32, G, 2); } const h = b('harmika'); h.at(0, 0, 0).block(k * 2 + 0.6, 0.5, k * 2 + 0.6, 0, y - 0.45, 0).block(2.0, 0.9, 2.0, 0, y, 0).block(2.4, 0.2, 2.4, 0, y + 0.9, 0); const u = b('umbrella'); u.turned([[0.2, y + 1.1], [0.17, y + 4.4], [0, y + 4.6]], { seg: 16 }); for (const [r, v] of [[1.25, 1.95], [0.98, 3.0], [0.66, 3.95]]) u.turned([[0.2, y + v - 0.08], [r * 0.9, y + v - 0.1], [r, y + v], [r, y + v + 0.13], [r * 0.7, y + v + 0.24], [0.17, y + v + 0.3]], { seg: low ? 32 : 60 }); }

  /* ---------- the twin stair on the south ---------- */
  { const m = b('stair'), n = 25, len = 9.4, r = R0 + 0.95; for (const s of [-1, 1]) { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = s * (0.56 - 0.5 * t), q = Math.sin(a) * r, z = Math.cos(a) * r; m.at(q, 0, z, a).block(len / n + 0.16, MH * (i + 1) / n, 1.9); } const pts = []; for (let i = 0; i <= 9; i++) { const t = i / 9, a = s * (0.56 - 0.5 * t); const o = [Math.sin(a) * (r + 0.85), Math.cos(a) * (r + 0.85)]; o.y = MH * t; pts.push(o); } for (let i = 0; i < 9; i++) { const pair = [pts[i], pts[i + 1]]; pair.y = (pts[i].y + pts[i + 1].y) / 2; fence('stair', s > 0 ? [pts[i + 1], pts[i]].map((v) => [...v]).reduce((a, v) => (a.push(v), a.y = pair.y, a), []) : pair.map((v) => [...v]).reduce((a, v) => (a.push(v), a.y = pair.y, a), []), 1.15, 0.24, G, 2); } } m.at(0, 0, r).block(2.6, MH, 2.2, 0, 0, 0); }

  /* ---------- the four gateways ---------- */
  const spiral = (n, x, y, z, s, r, d) => { // the rolled end of a beam, its scroll on both faces
    n.at(...x); shifted(n, y, z, 0, () => { const seg = low ? 20 : 40; for (const q of [0, PI]) shifted(n, 0, 0, 0, () => { n.m.multiply(new THREE.Matrix4().makeRotationY(q)); n.face(Array.from({ length: seg }, (_, i) => { const t = i / seg * PI * 2; return [Math.cos(t) * r, Math.sin(t) * r]; }), d / 2); const P = [], turns = 3.2; for (let i = 0; i <= (low ? 26 : 64); i++) { const t = i / (low ? 26 : 64), a = t * turns * PI * 2; P.push([Math.cos(a) * r * (0.94 - 0.86 * t) * (q ? -s : s), Math.sin(a) * r * (0.94 - 0.86 * t)]); } const w = r * 0.2; for (let i = 0; i + 1 < P.length; i++) { const [a, c] = [P[i], P[i + 1]], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, u = -(c[1] - a[1]) / l * w / 2, v = (c[0] - a[0]) / l * w / 2; n.quad(V(a[0] - u, a[1] - v, d / 2), V(c[0] - u, c[1] - v, d / 2), V(c[0], c[1], d / 2 + 0.07), V(a[0], a[1], d / 2 + 0.07), null, 0, 1); n.quad(V(a[0], a[1], d / 2 + 0.07), V(c[0], c[1], d / 2 + 0.07), V(c[0] + u, c[1] + v, d / 2), V(a[0] + u, a[1] + v, d / 2), null, 0, 1); } }); for (let i = 0; i < seg; i++) { const a = i / seg * PI * 2, c = (i + 1) / seg * PI * 2; n.quad(V(Math.cos(a) * r, Math.sin(a) * r, d / 2), V(Math.cos(a) * r, Math.sin(a) * r, -d / 2), V(Math.cos(c) * r, Math.sin(c) * r, -d / 2), V(Math.cos(c) * r, Math.sin(c) * r, d / 2), null, 0, 1); } }); };
  const LAYERS = [C.march, C.elephants, C.march, C.couples], gate = (ry, i) => { const key = 'torana', n = b(key), r = RR + 3.0, X = Math.sin(ry) * r, Z = Math.cos(ry) * r, w = 0.74, c = 1.62, F = [X, 0, Z, ry]; n.at(...F);
    for (const s of [-1, 1]) { n.block(w * 2 * 0.72, 4.15, w * 2 * 0.72, s * c, 0, 0, { r: { l: [C.couples, C.shrines, C.couples, C.dancers][i], tile: 1.05, d: 0.09 }, all: true }); n.block(w * 1.66, 0.16, w * 1.66, s * c, 4.15, 0);
      // The capital: beasts or dwarfs standing back to back.
      n.block(0.62, 1.14, 0.62, s * c, 4.31, 0); n.block(1.32, 0.14, 1.32, s * c, 5.42, 0); for (let k = 0; k < 4; k++) { const a = ry + k * E, lx = s * c * Math.cos(ry), lz = -s * c * Math.sin(ry); inst(i % 2 ? 'elephant' : 'fig' + (k + i) % 6, 'capitals', G, X + lx + Math.sin(a) * 0.3, 4.3, Z + lz + Math.cos(a) * 0.3, i % 2 ? [0.5, 0.54, 0.5] : [0.56, 0.56, 0.56], a); }
      // Dies between the beams, and the short pillars.
      for (const y of [5.56, 7.06, 8.56]) n.at(...F).block(1.02, 0.98, 0.98, s * c, y, 0, { r: { l: C.medallions, tile: 0.98 }, all: true }); for (const y of [6.54, 8.04]) n.block(0.92, 0.54, 0.86, s * c, y, 0, { r: { l: C.shrines, tile: 0.54 }, all: true });
      // A tree-spirit leaning out under the lowest beam.
      inst('fig' + (s > 0 ? 1 : 4), 'brackets', G, X + s * 2.5 * Math.cos(ry), 4.42, Z - s * 2.5 * Math.sin(ry), [0.62, 0.62, 0.62], ry); }
    // Three beams, a little bowed, ending in scrolls.
    for (const [j, y] of [5.62, 7.12, 8.62].entries()) { const h = 0.8, d = 0.7, m = low ? 6 : 12, xe = 3.65, up = (x) => 0.13 * (1 - (x / xe) ** 2); n.at(...F); for (const q of [1, -1]) for (let k = 0; k < m; k++) { const x0 = -xe + 2 * xe * k / m, x1 = -xe + 2 * xe * (k + 1) / m, a = q > 0 ? x0 : x1, e = q > 0 ? x1 : x0; const P = [V(a, y + up(a), q * d / 2), V(e, y + up(e), q * d / 2), V(e, y + h + up(e), q * d / 2), V(a, y + h + up(a), q * d / 2)], uv = [a, e].map((x) => (x / h + 9) / 2), nn = V(0, 0, q), rl = { l: LAYERS[(i + j) % 4], h, d: 0.09 }, id = [[P[0], uv[0], 0], [P[1], uv[1], 0], [P[2], uv[1], 1], [P[3], uv[0], 1]].map(([p, u, v]) => n.vert(p, nn, [q > 0 ? u : -u, v], rl)); n.i.push(id[0], id[1], id[2], id[0], id[2], id[3]); if (q > 0) { n.quad(V(x0, y + h + up(x0), d / 2), V(x1, y + h + up(x1), d / 2), V(x1, y + h + up(x1), -d / 2), V(x0, y + h + up(x0), -d / 2), null, 0, 1); n.quad(V(x0, y + up(x0), -d / 2), V(x1, y + up(x1), -d / 2), V(x1, y + up(x1), d / 2), V(x0, y + up(x0), d / 2), null, 0, 1); } } for (const s of [-1, 1]) spiral(n, F, s * (xe + 0.16), y + h / 2, s, 0.5, 0.76); n.at(...F); if (j < 2) for (const x of [-0.72, 0, 0.72]) n.block(0.2, 0.72, 0.26, x, y + h + 0.05, 0, { r: { l: C.scroll, tile: 0.2 }, all: true }); }
    // On the top beam: the wheel, a fly-whisk bearer, the three-jewel signs.
    const t = b('crest'); t.at(...F); t.block(1.1, 0.3, 0.6, 0, 9.55, 0); shifted(t, 0, 10.3, 0, () => { for (const q of [0, PI]) shifted(t, 0, 0, 0, () => { t.m.multiply(new THREE.Matrix4().makeRotationY(q)); const ringP = (r) => Array.from({ length: 33 }, (_, k) => { const a = PI - k / 32 * PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; }); const A = ringP(0.44); for (let k = 0; k < 32; k++) t.quad(V(A[k + 1][0], A[k + 1][1], 0.12), V(A[k][0], A[k][1], 0.12), V(A[k][0] * 1.32, A[k][1] * 1.32, 0.12), V(A[k + 1][0] * 1.32, A[k + 1][1] * 1.32, 0.12), null, 0, 1); for (let k = 0; k < 12; k++) { const a = k * PI / 6, u = Math.cos(a), v = Math.sin(a); t.quad(V(-v * 0.035, u * 0.035, 0.09), V(v * 0.035, -u * 0.035, 0.09), V(u * 0.46 + v * 0.035, v * 0.46 - u * 0.035, 0.09), V(u * 0.46 - v * 0.035, v * 0.46 + u * 0.035, 0.09), null, 0, 1); } }); for (let k = 0; k < 32; k++) { const a = k / 32 * PI * 2, c2 = (k + 1) / 32 * PI * 2, r1 = 0.58; t.quad(V(Math.cos(a) * r1, Math.sin(a) * r1, 0.12), V(Math.cos(a) * r1, Math.sin(a) * r1, -0.12), V(Math.cos(c2) * r1, Math.sin(c2) * r1, -0.12), V(Math.cos(c2) * r1, Math.sin(c2) * r1, 0.12), null, 0, 1); } });
    for (const s of [-1, 1]) { t.at(...F); t.block(0.5, 0.22, 0.44, s * c, 9.55, 0); shifted(t, s * c, 9.77, 0, () => { t.turned([[0.18, 0], [0.3, 0.16], [0.18, 0.32], [0.1, 0.38]], { seg: 14 }); for (const q of [-1, 0, 1]) t.at(...F).block(0.11, 0.5, 0.2, s * c + q * 0.22, 10.12, 0, { taper: 0.03 }); }); inst('fig3', 'crest', G, X + s * 0.86 * Math.cos(ry), 9.52, Z - s * 0.86 * Math.sin(ry), [0.42, 0.42, 0.42], ry); }
    // The rail turns out to the gate, so that one walks in sideways.
    const A = ry + half, a0 = [Math.sin(A) * RR, Math.cos(A) * RR], q1 = [X + 2.35 * Math.cos(ry) + 0, Z - 2.35 * Math.sin(ry)]; fence('rail', [a0, q1], RH, 0.5, D, 3); const A2 = ry - half, b0 = [Math.sin(A2) * RR, Math.cos(A2) * RR], q2 = [X - 2.35 * Math.cos(ry), Z + 2.35 * Math.sin(ry)]; fence('rail', [q2, b0], RH, 0.5, D, 3); };
  [0, E, PI, -E].forEach((a, i) => gate(a, i));

  const GEO = { post: post(1, false), postC: post(1, true), lens: lens(low) }; figs.forEach((q, i) => { GEO['fig' + i] = q; });
  // A half elephant, head and forelegs, for the capitals.
  { const m = new Masonry(0); m.block(0.9, 0.9, 0.9, 0, 0.75, 0.1); for (const s of [-1, 1]) m.block(0.34, 0.85, 0.36, s * 0.27, 0, 0.42); m.turned([[0, 1.25], [0.36, 1.3], [0.52, 1.6], [0.46, 1.95], [0.2, 2.1], [0, 2.12]], { z: 0.62, seg: 12 }); let y = 1.62, z = 1.02; for (let i = 0; i < 6; i++) { const r = 0.21 - i * 0.022; m.block(r * 2, 0.32, r * 1.8, 0, y - 0.3, z + 0.02 * i); y -= 0.27; } for (const s of [-1, 1]) { m.block(0.1, 0.62, 0.5, s * 0.54, 1.3, 0.5); m.at(0, 0, 0).block(0.09, 0.1, 0.5, s * 0.25, 1.28, 1.1); } GEO.elephant = dressSmooth(m.geometry(), 0.8); }
  for (const [k, o] of Object.entries(B)) { const q = o.mesh(k === 'rail' || k === 'stair' ? D : G); if (k === 'torana' || k === 'crest') dressSmooth(q.geometry); part(q, k); } for (const { geo, key, m, L } of Object.values(I)) { const o = new THREE.InstancedMesh(GEO[geo], m, L.length); L.forEach((q, i) => o.setMatrixAt(i, q)); o.castShadow = o.receiveShadow = true; part(o, key); }

  await addDetails(g, { low });
  return { lifelike: true, site: SITE, north: [0, -1], hour: 8.6, views: VIEWS, parts: NAMES, group: g, focus: f, frame: [-23, 0, -23, 23, 20, 26], view: [0.42, 0.2, 1], zoom: 0.72, target: [0, 6.4, 0], fog: 8, minElevation: 0.02 };
}
const GZ = RR + 3;
const NAMES = [
  { key: 'dome', kind: 'stupa', name: 'Dome', count: 1, at: [[9, 12, 9, 16]], note: 'The solid mound, or anda, 16.46 m high, over an older stupa of brick half its size.' },
  { key: 'drum', kind: 'jagati', name: 'Drum', count: 1, at: [[-13, 2.8, 13, 9]], note: 'Pilgrims walk round it on a raised path, always with the stupa on their right.' },
  { key: 'plaster', kind: 'dome', name: 'Lime plaster', count: 1, at: [[-13, 11, 0, 12]], note: 'What remains of the white coat that once covered the dome.' },
  { key: 'harmika', kind: 'enclosure', name: 'Harmika', count: 1, at: [[2, 17.2, 3, 7]], note: 'A square railing at the top, marking a sacred place.' },
  { key: 'umbrella', kind: 'finial', name: 'Triple umbrella', count: 1, at: [[0, 19.8, 0, 5]], note: 'A mark of honour, read as the Buddha, his teaching and his community.' },
  { key: 'torana', kind: 'torana', name: 'Gateways', count: 4, at: [[0, 7, GZ, 11], [GZ, 7, 0, 11]], note: 'Four stone gates built like timber ones, of the 1st century BCE. Their carvings never show the Buddha as a man, only by signs such as a wheel, a tree or an empty throne.' },
  { key: 'capitals', kind: 'capital', name: 'Gate capitals', count: 1, at: [[GZ, 4.9, -1.6, 4], [1.6, 4.9, GZ, 4]], note: 'Elephants on the east and west gates here, standing figures on the others.' },
  { key: 'brackets', kind: 'sculpture', name: 'Bracket figures', count: 1, at: [[2.5, 5, GZ, 4]], note: 'Tree-spirits, or yakshis, lean out under the lowest beam.' },
  { key: 'crest', kind: 'dharmachakra', name: 'Wheel of the Law', count: 1, at: [[0, 10.3, GZ, 4]], note: 'It stood on the top beam between the signs of the Three Jewels. Most are broken now; they are shown whole here.' },
  { key: 'rail', kind: 'enclosure', name: 'Great railing', count: 1, at: [[15, 2, 17, 9]], note: 'Plain posts and lens-shaped rails, joined as carpenters would join timber.' },
  { key: 'berm', kind: 'balustrade', name: 'Upper railing', count: 1, at: [[12.4, 5.3, 12.4, 7]], note: 'Round the raised path on the drum.' },
  { key: 'stair', kind: 'steps', name: 'Twin stair', count: 1, at: [[6, 2.4, 18.6, 8]], note: 'Two flights climb the drum from the south.' },
];
const VIEWS = [
  { id: 'gate', name: 'South gateway', pos: [3.5, 1.9, 42], target: [0, 6.6, 20], fov: 50 },
  { id: 'carving', name: 'Gateway carving', pos: [5.5, 6.8, 35], target: [0, 7.2, GZ], fov: 44 },
  { id: 'path', name: 'Inside the railing', pos: [20.4, 1.8, 6.4], target: [13.5, 2.6, 17], fov: 66 },
  { id: 'crown', name: 'Harmika and umbrella', pos: [13, 21.5, 17], target: [0, 17.6, 0], fov: 40 },
  { id: 'eastgate', name: 'East gateway', pos: [44, 3, 14], target: [22, 6.4, 0], fov: 46 },
];
