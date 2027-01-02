import * as THREE from 'three';
import { Masonry, rathaPlan } from './masonry.js';
import { RELIEF as C } from './stone.js';
import { box4, many } from './southern.js';

// Temples of the north and east in carved stone: the Odishan curved tower (rekha deul) and stepped hall
// (pidha deul) with all their members, the miniature towers and niches that cover them, and the stepped
// domes of the Deccan. Frames as in js/real/masonry.js; sizes in metres.
const PI = Math.PI;
export const FACES4 = [0, PI / 2, PI, -PI / 2];
// The five mouldings at the foot of a wall (pabhaga), h high in all.
export const pabhaga = (y, h = 2.6, o = 0) => { const t = (k) => y + k * h / 2.6; return [{ y, o: o + 0.62 }, { y: t(0.5), o: o + 0.62 }, { y: t(0.56), o: o + 0.34, r: { l: C.scroll } }, { y: t(0.98), o: o + 0.36 }, { y: t(1.04), o: o + 0.54, r: { l: C.petals } }, { y: t(1.42), o: o + 0.56 }, { y: t(1.48), o: o + 0.24, r: { l: C.medallions } }, { y: t(1.92), o: o + 0.24 }, { y: t(1.96), o: o + 0.46 }, { y: t(2.3), o: o + 0.4, r: { l: C.petals } }, { y: t(2.55), o: o + 0.3 }]; };
// n thin mouldings one over another between y0 and y1, each standing out a little more: the baranda.
export const courses = (y0, y1, n, o0 = 0.1, o1 = 0.6, L = [C.scroll, C.petals, C.march]) => { const u = (y1 - y0) / n, R = []; for (let i = 0; i < n; i++) { const o = o0 + (o1 - o0) * i / Math.max(1, n - 1), y = y0 + i * u; R.push({ y: y + 0.01, o, r: { l: L[i % L.length], d: u * 0.1 } }, { y: y + u * 0.68, o: o + 0.03 }, { y: y + u * 0.7, o: o - 0.12 }, { y: y + u * 0.99, o: o - 0.12 }); } return R; };

// A miniature rekha tower, 1 high and 1 wide at its foot, for the faces of the great one.
export function miniRekha(low, bands = 12) {
  const b = new Masonry(0), pl = rathaPlan([[0.44, 0.44], [0.33, 0.47], [0.17, 0.5]]), n = low ? Math.round(bands * 0.45) : bands, s = (t) => 1 - 0.1 * t - 0.36 * Math.pow(t, 2.8), R = [{ y: 0, o: 0.04 }, { y: 0.035, o: 0.04, r: { l: C.petals, d: 0.008 } }, { y: 0.07, o: 0.02 }, { y: 0.075, o: -0.03, r: { l: C.dancers, d: 0.012 } }, { y: 0.2, o: -0.03 }, { y: 0.205, o: 0.05 }, { y: 0.23, o: 0.03 }];
  for (let i = 0; i < n; i++) { const a = 0.235 + 0.585 * i / n, u = 0.585 / n; R.push({ y: a, s: s(i / n), r: low || i % 3 !== 1 ? undefined : { l: C.petals, d: 0.005 } }, { y: a + u * 0.72, s: s((i + 0.72) / n) }, { y: a + u * 0.74, s: s((i + 0.72) / n) * 0.93 }, { y: a + u, s: s((i + 1) / n) * 0.93 }); }
  b.loft(pl, R); b.under(0.9, 0.9, 0, 0, 0); b.under(0.4, 1.0, 0, 0.001, 0); b.under(1.0, 0.4, 0, 0.001, 0); b.turned([[0.17, 0.81], [0.17, 0.845], [0.3, 0.855], [0.36, 0.885], [0.3, 0.915], [0.12, 0.925], [0.2, 0.94], [0.1, 0.955], [0.09, 0.965], [0.12, 0.98], [0, 1.0]], { seg: low ? 16 : 48, ribs: low ? 8 : 16, amp: 0.13 }); return b.geometry();
}
// A niche for one figure, 1 high, 0.56 wide, its back on z = 0: pilasters under a little stepped roof
// (pidha mundi) or a curved tower (rekha mundi).
export function mundi(kind, low) {
  const b = new Masonry(0); b.block(0.56, 0.05, 0.24, 0, 0, 0.12).block(0.5, 0.05, 0.2, 0, 0.05, 0.1, { r: { l: C.petals, d: 0.008 }, all: true });
  b.block(0.44, 0.46, 0.03, 0, 0.1, 0.015, { r: { l: C.scroll, tile: 0.23, d: 0.012 } });
  for (const s of [-1, 1]) { b.block(0.075, 0.46, 0.16, s * 0.21, 0.1, 0.08); if (!low) b.block(0.1, 0.03, 0.2, s * 0.21, 0.42, 0.1).block(0.1, 0.04, 0.2, s * 0.21, 0.1, 0.1); }
  b.block(0.56, 0.05, 0.24, 0, 0.56, 0.12, { r: { l: C.petals, d: 0.006 }, all: true }); b.under(0.4, 0.22, 0, 0.56, 0.12);
  if (kind === 'pidha') { for (let i = 0; i < 4; i++) { const w = 0.6 - i * 0.1; b.block(w, 0.04, 0.24 - i * 0.03, 0, 0.62 + i * 0.058, 0.12 - i * 0.012).block(w - 0.1, 0.02, 0.18 - i * 0.03, 0, 0.66 + i * 0.058, 0.09); } b.turned([[0.07, 0.85], [0.1, 0.87], [0.12, 0.9], [0.06, 0.93], [0.05, 0.95], [0, 1]], { z: 0.07, seg: low ? 8 : 16 }); }
  else { const pl = [[-0.2, 0.2], [0.2, 0.2], [0.2, 0], [-0.2, 0]], R = []; for (let i = 0; i < 6; i++) { const t = i / 6, s = 1 - 0.55 * t ** 2, y = 0.61 + i * 0.045; R.push({ y, s, r: i % 3 === 1 ? { l: C.petals, d: 0.004 } : undefined }, { y: y + 0.032, s }, { y: y + 0.033, s: s * 0.92 }, { y: y + 0.045, s: s * 0.92 }); } b.loft(pl, R); b.turned([[0.05, 0.87], [0.13, 0.885], [0.15, 0.91], [0.12, 0.935], [0.05, 0.945], [0.05, 0.96], [0, 1]], { z: 0.08, seg: low ? 12 : 28, ribs: 10, amp: 0.12 }); }
  return b.geometry();
}
// The round-shafted pillar of a porch, 1 high, square at foot and head, its brackets in a cross.
export function porchPillar(low) {
  const b = new Masonry(0); b.block(0.2, 0.06, 0.2, 0, 0, 0).block(0.17, 0.24, 0.17, 0, 0.06, 0, { r: { l: C.dancers, tile: 0.24, d: 0.012 }, all: true }).block(0.19, 0.03, 0.19, 0, 0.3, 0);
  b.turned([[0.07, 0.33], [0.075, 0.36], [0.062, 0.38], [0.062, 0.6], [0.085, 0.625], [0.085, 0.645], [0.064, 0.665], [0.064, 0.73], [0.1, 0.77], [0.11, 0.8], [0.075, 0.83]], { seg: low ? 10 : 24 });
  b.block(0.17, 0.05, 0.17, 0, 0.83, 0); b.under(0.17, 0.17, 0, 0.83, 0); for (const [w, d] of [[0.44, 0.14], [0.14, 0.44]]) { b.block(w, 0.12, d, 0, 0.88, 0, { r: { l: C.scroll, tile: 0.12, d: 0.008 }, all: true }); b.under(w, d, 0, 0.88, 0); }
  const g = b.geometry(); g.setAttribute('cav', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(0.85), 1)); return g;
}

export class Kalinga {
  constructor({ T, low }) { Object.assign(this, { T, low, sets: new Map(), dark: [], spots: [] }); }
  // Notes one instance of a shared shape: kind is a key of the `geos` given to flush.
  put(kind, key, x, y, z, s = 1, ry = 0, rx = 0) { const id = `${kind}|${key}`; if (!this.sets.has(id)) this.sets.set(id, []); this.sets.get(id).push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s))); }
  // A god (js/real/stucco.js, loadDeities) in stone, h high; near ones are modelled finer.
  god(key, n, x, y, z, a, h, near = false) { const s = h / 2.3; this.T.put('plain', key, n + (this.low ? 16 : near ? 0 : 8), new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a), new THREE.Vector3(s, s, s)), '#fff', '#fff', '#fff'); }
  gilt(key, x, y, z, s) { this.T.put(true, key, 'kalasha', new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s)), '#fff', '#fff', '#fff'); }
  // An unlit opening, w × h, on a wall facing a.
  opening(x, y, z, w, h, a) { this.dark.push([x + Math.sin(a) * 0.03, y, z + Math.cos(a) * 0.03, [w, h, 1], a]); }
  // The trunk of a rekha tower: n slabs climbing round `plan` from y to y + h, by the curve s(t).
  gandi(b, x, y, z, plan, h, n, s, { L = [0, 0, C.petals, 0, C.medallions], d = 0.05, cut = 0.16 } = {}) {
    const R = [], u = h / n; for (let i = 0; i < n; i++) { const deep = i % 5 === 4 ? cut * 1.8 : cut; R.push({ y: y + i * u + 0.004, s: s(i / n), r: L[i % L.length] ? { l: L[i % L.length], d } : undefined }, { y: y + (i + 0.7) * u, s: s((i + 0.7) / n), o: 0.02 }, { y: y + (i + 0.71) * u, s: s((i + 0.71) / n), o: -deep }, { y: y + (i + 1) * u - 0.002, s: s((i + 1) / n), o: -deep }); }
    b.at(x, 0, z).loft(plan, R); return y + h;
  }
  // Neck, ribbed cushion, cap and pot over a tower whose top is r half-wide; H high in all.
  mastaka(b, x, y, z, r, H, { ribs = 40, wide = 1.02, seg = this.low ? 96 : 240 } = {}) {
    const k = H / 9, Y = (v) => y + v * k; b.at(x, 0, z);
    b.turned([[r * 0.86, Y(0)], [r * 0.86, Y(0.35)], [r * 0.7, Y(0.4)], [r * 0.7, Y(1.7)], [r * 0.8, Y(1.8)]], { seg: 48 });
    b.turned([[r * 0.6, Y(1.7), 0.3], [r * wide * 0.86, Y(1.85), 1], [r * wide, Y(2.35), 1], [r * wide * 1.03, Y(2.95), 1], [r * wide * 0.97, Y(3.5), 1], [r * wide * 0.78, Y(4.0), 1], [r * 0.5, Y(4.2), 0.4]], { ribs, amp: 0.1, seg });
    b.turned([[r * 0.52, Y(4.1)], [r * 0.52, Y(4.4)], [r * 0.74, Y(4.45)], [r * 0.76, Y(4.65)], [r * 0.62, Y(5.05)], [r * 0.36, Y(5.4)], [r * 0.16, Y(5.55)]], { seg: Math.min(64, seg) });
    b.turned([[r * 0.16, Y(5.5)], [r * 0.2, Y(5.75)], [r * 0.12, Y(5.95)], [r * 0.3, Y(6.3)], [r * 0.36, Y(6.8)], [r * 0.28, Y(7.3)], [r * 0.1, Y(7.6)], [r * 0.16, Y(7.8)], [r * 0.05, Y(8.2)], [0, Y(9)]], { seg: Math.min(32, seg >> 1) });
    return Y(9);
  }
  // A flight of n roof slabs (pidhas) h apart, the plan shrinking from s0 to s1.
  pidhas(b, x, y, z, plan, s0, s1, n, h) { const R = [{ y, s: s0 * 0.7 }]; for (let i = 0; i < n; i++) { const s = s0 + (s1 - s0) * i / n, q = s0 + (s1 - s0) * (i + 1) / n, a = y + i * h; R.push({ y: a, s: s * 0.95 }, { y: a + h * 0.24, s: s * 0.95 }, { y: a + h * 0.24, s, o: 0.08, r: { l: i % 2 ? C.march : C.scroll } }, { y: a + h * 0.74, s, o: 0.08 }, { y: a + h * 0.8, s, o: 0.03 }, { y: a + h, s: q * 0.952 }); } b.at(x, 0, z).loft(plan, R); return y + n * h; }
  // The recessed storey between two flights.
  kanti(b, x, y, z, plan, s, h, l = C.dancers) { b.at(x, 0, z).loft(plan, [{ y, s }, { y: y + h * 0.13, s }, { y: y + h * 0.14, s: s * 0.96, r: { l, d: 0.12 } }, { y: y + h * 0.86, s: s * 0.96 }, { y: y + h * 0.87, s: s * 1.02 }, { y: y + h, s: s * 1.02 }]); return y + h; }
  // Bell, ribbed cushion and pot over a stepped roof, k metres to one of Konark's.
  bell(b, x, y, z, k, seg = this.low ? 72 : 176) {
    const  Q = (l) => l.map(([r, v, q]) => [r * k, y + v * k, q]); b.at(x, 0, z);
    b.turned(Q([[3.3, -0.1], [3.3, 0.7], [3.7, 0.75], [3.75, 0.9]]), { seg: Math.min(48, seg) });
    b.turned(Q([[3.95, 0.9, 1], [4.55, 1.0, 1], [4.7, 1.3, 1], [4.55, 1.7, 1], [4.1, 2.2, 1], [3.4, 2.7, 0.9], [2.6, 3.1, 0.7], [2.0, 3.3, 0.4]]), { ribs: 32, amp: 0.07, seg });
    b.turned(Q([[1.9, 3.25], [1.85, 3.9], [2.0, 3.95]]), { seg: Math.min(32, seg) }); b.turned(Q([[1.9, 3.95, 0.3], [2.75, 4.05, 1], [3.15, 4.4, 1], [3.15, 4.8, 1], [2.7, 5.15, 1], [1.8, 5.3, 0.4]]), { ribs: 32, amp: 0.1, seg });
    b.turned(Q([[1.9, 5.25], [1.75, 5.55], [1.2, 5.9], [0.55, 6.1], [0.5, 6.3], [0.85, 6.6], [0.95, 6.95], [0.7, 7.3], [0.25, 7.5], [0.4, 7.7], [0, 8.2]]), { seg: Math.min(28, seg >> 1) }); return y + 8.2 * k;
  }
  // A dome in n steps over `plan`, h high, each step edged with petals, pots standing on its ribs.
  stepDome(b, key, x, y, z, plan, h, n, { s1 = 0.2, pots = true, half = 1 } = {}) {
    const R = [], S = (t) => s1 + (1 - s1) * Math.cos(t * PI / 2) ** 0.9, Yt = (t) => y + h * Math.sin(t * PI / 2) ** 0.92; for (let i = 0; i < n; i++) { const a = Yt(i / n), c = Yt((i + 1) / n), s = S(i / n), q = c - a; R.push({ y: a, s, o: 0.06, r: { l: i % 3 === 1 ? C.scroll : C.petals, d: 0.05 } }, { y: a + q * 0.5, s, o: 0.09 }, { y: a + q * 0.52, s, o: -0.12 }, { y: c, s, o: -0.12 }); if (pots && i && i < n - 1) for (const f of FACES4) for (const g of [0, PI / 4]) { const r = (g ? half * 1.25 : half) * s - 0.32, w = f + g; this.put('pot', key, x + Math.sin(w) * r, a - 0.02, z + Math.cos(w) * r, 0.72 * Math.min(1, s + 0.25)); } }
    b.at(x, 0, z).loft(plan, R); return y + h;
  }
  // Doors of carved bands round an opening w × h on a wall facing a, standing `out` from it to clear its mouldings.
  door(b, x, y, z, a, w, h, bands = 4, t = 0.24, out = 0) {
    if (out) { x += Math.sin(a) * out; z += Math.cos(a) * out; b.at(x, y, z, a).block(w + 2 * t * bands, h + t * bands + 0.8, out + 0.2, 0, 0, -out / 2 - 0.1); } b.at(x, y, z, a); let W = w, up = 0; const L = [C.scroll, C.petals, C.dancers, C.scroll, C.couples];
    for (let i = 0; i < bands; i++) { const d = 0.22 + i * 0.09; for (const s of [-1, 1]) b.block(t, h + up, d, s * (W / 2 + t / 2), 0, d / 2, { r: { l: L[i % 5], d: 0.03, tile: t * 1.6 } }); b.block(W + 2 * t, t, d, 0, h + up, d / 2, { r: { l: L[i % 5], d: 0.03 } }); W += 2 * t; up += t; }
    b.block(W + 0.4, 0.14, 0.95, 0, h + up, 0.47).block(W + 0.2, 0.55, 0.8, 0, h + up + 0.14, 0.4, { r: { l: C.shrines, d: 0.08 } }).block(W + 0.5, 0.15, 1.05, 0, h + up + 0.69, 0.52); b.under(W + 0.5, 1.05, 0, h + up + 0.69, 0.52); b.under(W + 0.4, 0.95, 0, h + up, 0.47); this.opening(x, y, z, w, h, a); return h + up + 0.84;
  }
  steps(b, x, z, a, w, h, { tread = 0.32, cheek = true } = {}) { const n = Math.max(2, Math.round(h / 0.19)); b.at(x, 0, z, a); for (let i = 0; i < n; i++) b.block(w, h * (n - i) / n, tread + 0.02, 0, 0, (i + 0.5) * tread); if (cheek) for (const s of [-1, 1]) b.block(0.5, h * 0.8, n * tread * 0.8, s * (w / 2 + 0.25), 0, n * tread * 0.4, { r: { l: C.scroll, tile: h * 0.8 }, all: true }); return n * tread; }
  // geos: { kind: [geometry, material] }
  flush(geos, part, dark) {
    for (const [id, l] of this.sets) { const [kind, key] = id.split('|'), [g, m] = geos[kind], o = new THREE.InstancedMesh(g, m, l.length); l.forEach((q, i) => o.setMatrixAt(i, q)); o.castShadow = o.receiveShadow = true; part(o, key === 'null' ? null : key); }
    if (this.dark.length) { const o = many(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), dark, this.dark); o.castShadow = false; part(o, null); }
  }
}
export function potGeometry(low) { const b = new Masonry(0); b.turned([[0.2, 0], [0.24, 0.08], [0.12, 0.16], [0.3, 0.32], [0.34, 0.48], [0.2, 0.62], [0.12, 0.68], [0.2, 0.76], [0, 1]], { seg: low ? 8 : 16 }); return b.geometry(); }
export { box4 };
