import * as THREE from 'three';
import { Masonry, rathaPlan } from './masonry.js';
import { RELIEF as C } from './stone.js';
import { box4, many, eave, monolith } from './southern.js';

// Temples of the Chalukyas of Badami, in sandstone: walls stepped out bay by bay, with images in niches,
// pierced windows and a parapet of little shrines; porches on stout square pillars; and the two kinds of
// tower, storeyed (js/real/stucco.js, Towers) and curved.
const PI = Math.PI;
// A plan w × d whose sides step out by e at every other of nx (nz) bays, corners included.
export function bayPlan(w, d, nx, nz, e) {
  const out = []; for (const [a, len, dist, n] of [[0, w, d, nx], [PI / 2, d, w, nz], [PI, w, d, nx], [-PI / 2, d, w, nz]]) { const b = len / n, S = []; for (let i = 0; i < n; i++) { const o = i % 2 ? 0 : e, x0 = -len / 2 + i * b, x1 = x0 + b; S.push([i === 0 ? x0 - e : x0, o], [i === n - 1 ? x1 + e : x1, o]); } for (const [x, o] of S) { const z = dist / 2 + o; const q = [Math.sin(a) * z + Math.cos(a) * x, Math.cos(a) * z - Math.sin(a) * x], l = out[out.length - 1]; if (!l || Math.hypot(l[0] - q[0], l[1] - q[1]) > 1e-3) out.push(q); } }
  const a = out[0], b = out[out.length - 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-3) out.pop(); return out;
}
const odd = (x) => Math.max(3, 2 * Math.round((x - 1) / 2) + 1);
export class Chalukya {
  constructor({ T, low, G, rnd }) { Object.assign(this, { T, low, G, R: rnd, pil: new Map() }); }
  image(key, n, x, y, z, a, s, fine = false) { this.T.put('plain', key, n + (this.low ? 16 : fine ? 0 : 8), new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a), new THREE.Vector3(s * 1.1, s, s * 1.1)), '#fff', '#fff', '#fff'); }
  piece(key, kind, x, y, z, a, s) { this.T.put('plain', key, kind, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s)), '#fff', '#fff', '#fff'); }
  // A walled hall or sanctum, h to its eave. shut: for each face, half the width at its middle left plain (a porch or another block stands there).
  hall(b, key, x, z, w, d, h, { ph = 1.4, shut = {}, hara = true, fine = false } = {}) {
    const nx = odd(w / 2.1), nz = odd(d / 2.1), e = 0.3, plan = bayPlan(w - 2 * e, d - 2 * e, nx, nz, e), t = (k) => k * ph; b.at(x, 0, z);
    b.loft(plan, [{ y: 0, o: 0.42 }, { y: t(0.16), o: 0.42 }, { y: t(0.17), o: 0.26, r: { l: C.petals } }, { y: t(0.3), o: 0.3 }, { y: t(0.31), o: 0.12, r: { l: C.elephants, d: 0.05 } }, { y: t(0.62), o: 0.12 }, { y: t(0.63), o: 0.34 }, { y: t(0.78), o: 0.38 }, { y: t(0.79), o: 0.16, r: { l: C.scroll } }, { y: t(0.94), o: 0.18 }, { y: ph, o: 0.05 }]);
    b.loft(plan, [{ y: ph, o: 0 }, { y: h - 0.62, o: 0 }, { y: h - 0.6, o: 0.07, r: { l: C.scroll } }, { y: h - 0.3, o: 0.08 }, { y: h - 0.28, o: 0.16, r: { l: C.petals } }, { y: h, o: 0.2 }], { cap: false });
    b.at(x, 0, z); eave(b, plan, h, { deep: 0.85, h: 0.62 });
    let q = Math.abs(Math.round(x + z)); const top = h + 0.6;
    for (const [a, len, dist, n] of [[0, w, d, nx], [PI / 2, d, w, nz], [PI, w, d, nx], [-PI / 2, d, w, nz]]) {
      const bw = (len - 2 * e) / n, P = (l, o) => [x + Math.sin(a) * (dist / 2 + o) + Math.cos(a) * l, z + Math.cos(a) * (dist / 2 + o) - Math.sin(a) * l], H = h - ph;
      for (let i = 0; i < n; i++) { const l = (i - (n - 1) / 2) * bw, out = i % 2 === 0, o = out ? 0 : -e, hid = Math.abs(l) < (shut[a] || 0); if (hid) continue;
        if (out) { // pilasters at its edges, a god in a niche between them under a horseshoe gable
          for (const s of [-1, 1]) { const [px, pz] = P(l + s * (bw / 2 - 0.12), 0); b.at(px, ph, pz, a).block(0.26, H - 0.6, 0.22, 0, 0, 0).block(0.36, 0.14, 0.32, 0, H - 1.1, 0, { r: { l: C.petals }, all: true }).block(0.42, 0.12, 0.36, 0, H - 0.74, 0).block(0.34, 0.3, 0.28, 0, 0, 0, { r: { l: C.medallions, tile: 0.3 }, all: true }); }
          const nw = Math.min(0.95, bw * 0.5), nh = H * 0.5, [cx, cz] = P(l, 0), y = ph + H * 0.14; b.at(cx, y, cz, a).block(nw + 0.3, 0.16, 0.3, 0, -0.16, 0.02, { r: { l: C.petals }, all: true }); for (const s of [-1, 1]) b.block(0.13, nh, 0.2, s * (nw / 2 + 0.05), 0, 0.02, { r: { l: C.scroll, tile: 0.13 } }); b.block(nw + 0.4, 0.16, 0.3, 0, nh, 0.02);
          const [ix, iz] = P(l, 0.1), k = [0, 2, 1, 4, 0, 3, 5][q++ % 7]; this.image(key, k, ix, y, iz, a, nh / 2.45, fine); const [gx, gz] = P(l, 0.1); this.piece(key, 'kudu', gx, y + nh + 0.16, gz, a, [nw * 0.8, H * 0.15, 0.5]);
        } else { // a window of pierced stone
          const [cx, cz] = P(l, o), ww = bw * 0.62, wh = H * 0.36; b.at(cx, ph + H * 0.26, cz, a).block(ww + 0.22, wh + 0.22, 0.08, 0, -0.11, 0.02).block(ww, wh, 0.05, 0, 0, 0.07, { r: { l: i % 4 === 1 ? C.medallions : C.scroll, tile: wh / 2, d: 0.06 } }); } }
      const nk = Math.round(len / 1.25); for (let i = 0; i < nk; i++) { const l = (i + 0.5 - nk / 2) * len / nk, [kx, kz] = P(l, 0.78); this.piece(key, 'kudu', kx, h + 0.0, kz, a, 0.34); }
      if (hara) for (let i = 1; i < n - 1; i++) { const l = (i - (n - 1) / 2) * bw; if (Math.abs(l) < (shut[a] || 0) && hara !== 'all') continue; const [cx, cz] = P(l, -0.55), out = i % 2 === 0; this.piece(key, out ? 'shala' : 'kuta', cx, top - 0.02, cz, a, out ? [bw * 0.46, 0.95, 0.95] : 0.72); }
    }
    if (hara) for (const sx of [-1, 1]) for (const sz of [-1, 1]) this.piece(key, 'kuta', x + sx * (w / 2 - 0.5), top - 0.02, z + sz * (d / 2 - 0.5), 0, 1.05);
    return top;
  }
  // A porch pw wide and pd deep, its back against (x, z), opening along a; ph the floor, h the eave.
  porch(b, key, x, z, a, pw, pd, h, { ph = 1.4, steps = true, bays = 1 } = {}) {
    const c = Math.cos(a), s = Math.sin(a), at = (l, o, y = 0) => b.at(x + s * o + c * l, y, z + c * o - s * l, a), side = Math.abs(s) > 0.5, pl = side ? box4(pd, pw) : box4(pw, pd);
    b.at(x + s * pd / 2, 0, z + c * pd / 2); b.loft(pl, [{ y: 0, o: 0.3 }, { y: ph * 0.2, o: 0.3 }, { y: ph * 0.22, o: 0.1, r: { l: C.petals } }, { y: ph * 0.4, o: 0.12 }, { y: ph * 0.42, o: 0, r: { l: C.dancers, d: 0.05 } }, { y: ph * 0.86, o: 0 }, { y: ph * 0.88, o: 0.12 }, { y: ph, o: 0.12 }]);
    // Seat walls at its sides, and the pillars.
    for (const q of [-1, 1]) at(q * (pw / 2 - 0.2), pd / 2, ph).block(0.35, 0.85, pd - 0.3, 0, 0, 0, { r: { l: C.couples, tile: 0.85 }, all: true });
    const l = this.pil.get(key) || []; this.pil.set(key, l); const H = h - ph; for (const q of [-1, 1]) for (let i = 0; i <= bays; i++) { const o = pd - 0.45 - i * (pd - 0.9) / bays; l.push([x + s * o + c * q * (pw / 2 - 0.55), ph, z + c * o - s * q * (pw / 2 - 0.55), [H * 0.95, H, H * 0.95], a]); }
    b.at(x + s * pd / 2, 0, z + c * pd / 2); eave(b, side ? box4(pd - 0.2, pw - 0.2) : box4(pw - 0.2, pd - 0.2), h, { deep: 0.95, h: 0.6, w: side ? pd - 0.9 : pw - 0.9, d: side ? pw - 0.9 : pd - 0.9 });
    for (const q of [-0.5, 0.5]) { this.piece(key, q < 0 ? 'kuta' : 'kuta', x + s * (pd - 0.5) + c * q * (pw - 0.9), h + 0.58, z + c * (pd - 0.5) - s * q * (pw - 0.9), a, 0.85); } this.piece(key, 'shala', x + s * (pd - 0.55), h + 0.58, z + c * (pd - 0.55), a, [pw * 0.24, 0.9, 0.9]);
    if (steps) { const n = Math.max(3, Math.round(ph / 0.2)); for (let k = 0; k < n; k++) at(0, pd + 0.1 + (k + 0.5) * 0.32).block(pw * 0.42, ph * (n - k) / n, 0.34); for (const q of [-1, 1]) at(q * (pw * 0.21 + 0.2), pd + 0.1 + n * 0.16).block(0.34, ph * 0.6, n * 0.32 + 0.2, 0, 0, 0, { r: { l: C.scroll, tile: ph * 0.6 }, all: true }); }
    // The door at its back.
    at(0, 0.04, ph).block(1.5, Math.min(2.6, H - 0.7), 0.06); this.doors.push([x + s * 0.1, ph, z + c * 0.1, 1.25, Math.min(2.45, H - 0.85), a]);
    for (const q of [-1, 1]) at(q * 0.86, 0.1, ph).block(0.34, Math.min(2.7, H - 0.6), 0.26, 0, 0, 0, { r: { l: C.scroll, tile: 0.34 }, all: true }); at(0, 0.1, ph).block(2.4, 0.4, 0.34, 0, Math.min(2.6, H - 0.7), 0, { r: { l: C.petals }, all: true });
    for (const q of [-1, 1]) this.image(key, 3, x + s * 0.25 + c * q * (pw / 2 - 1.05), ph, z + c * 0.25 - s * q * (pw / 2 - 1.05), a, Math.min(0.95, H * 0.3), true);
  }
  doors = [];
  // The curved northern tower: bands climbing in to a ribbed cushion and a pot; w at its foot, h to the cushion.
  rekha(b, key, x, y, z, w, h) {
    const X = w / 2, plan = rathaPlan([[X, X * 0.92], [X * 0.62, X * 1.0], [X * 0.3, X * 1.08]]), n = Math.max(9, Math.round(h / 0.5)), s = (t) => 1 - 0.14 * t - 0.44 * Math.pow(t, 2.6), rings = [], L = [C.medallions, C.petals, C.scroll]; b.at(x, y, z);
    rings.push({ y: -0.02, o: 0.12 }, { y: 0.25, o: 0.14 }); for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 0.74) / n, H = h - 0.25; rings.push({ y: 0.26 + t0 * H, o: 0, s: s(t0), r: { l: L[i % 3], d: 0.08 } }, { y: 0.25 + t1 * H, o: 0.02, s: s(t1) }, { y: 0.26 + t1 * H, o: -0.1, s: s(t1) }, { y: 0.25 + (i + 0.99) / n * H, o: -0.1, s: s((i + 1) / n) }); } b.loft(plan, rings);
    // Ribbed cushions at the corners of every third band, and the crowning one.
    for (let i = 2; i < n - 1; i += 3) { const t = (i + 0.4) / n, r = X * s(t); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.at(x, y, z).turned([[0.02, 0.25 + t * h - 0.13], [0.24, 0.25 + t * h - 0.11], [0.3, 0.25 + t * h], [0.24, 0.25 + t * h + 0.11], [0.02, 0.25 + t * h + 0.13]], { x: sx * r * 0.88, z: sz * r * 0.88, seg: this.low ? 10 : 20, ribs: 10, amp: 0.1 }); }
    const r = X * s(1); b.at(x, y + h, z).turned([[r * 0.7, -0.1], [r * 0.7, h * 0.045], [r * 1.12, h * 0.06], [r * 1.3, h * 0.1], [r * 1.12, h * 0.145], [r * 0.4, h * 0.165], [r * 0.32, h * 0.19], [r * 0.48, h * 0.22], [r * 0.42, h * 0.255], [r * 0.14, h * 0.28], [r * 0.2, h * 0.3], [0, h * 0.34]], { seg: this.low ? 40 : 120, ribs: 28, amp: 0.13 });
    // The great horseshoe window on its front.
    this.piece(key, 'kudu', x, y + 0.2, z + X * 1.06, 0, [w * 0.36, h * 0.26, 0.9]); this.image(key, 4, x, y + 0.35, z + X * 1.1, 0, h * 0.095, true);
  }
  // The gabled front of a storeyed tower, over the vestibule, with the dancing Shiva in it.
  gable(b, key, x, y, z, w, h, d) { b.at(x, y, z); b.loft(box4(w, d), [{ y: 0, o: 0.1 }, { y: 0.25, o: 0.12 }, { y: 0.27, o: 0, r: { l: C.scroll } }, { y: 0.7, o: 0 }, { y: h * 0.55, o: 0 }, { y: h * 0.56, o: 0.12, r: { l: C.petals } }, { y: h * 0.64, o: 0.14 }, { y: h * 0.86, o: -w * 0.16 }, { y: h * 0.97, o: -w * 0.32 }]); this.piece(key, 'kudu', x, y + 0.2, z + d / 2 + 0.05, 0, [w * 0.72, h * 0.6, 1.0]); this.image(key, 4, x, y + h * 0.16, z + d / 2 + 0.12, 0, h * 0.24, true); }
  flush(part, dark) {
    const g = stout(this.low); for (const [key, l] of this.pil) if (l.length) part(many(g, this.G, l), key);
    const o = many(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0.03), dark, this.doors.map(([x, y, z, w, h, a]) => [x, y, z, [w, h, 1], a])); o.castShadow = false; part(o, null);
  }
}
// The stout square pillar of a porch, 1 high, carved with couples and medallions under a cushion capital.
function stout(low) { const b = new Masonry(0); b.block(0.24, 0.42, 0.24, 0, 0, 0, { r: { l: C.couples, tile: 0.42, d: 0.03 }, all: true }).block(0.26, 0.03, 0.26, 0, 0.42, 0).block(0.23, 0.2, 0.23, 0, 0.45, 0, { r: { l: C.medallions, tile: 0.2, d: 0.02 }, all: true }).block(0.21, 0.1, 0.21, 0, 0.65, 0, { r: { l: C.scroll }, all: true }); b.turned([[0.09, 0.75], [0.13, 0.78], [0.15, 0.81], [0.12, 0.845], [0.09, 0.855]], { seg: low ? 12 : 28 }); b.block(0.25, 0.04, 0.25, 0, 0.855, 0); b.under(0.25, 0.25, 0, 0.855, 0); for (const [w, d] of [[0.5, 0.18], [0.18, 0.5]]) { b.block(w, 0.105, d, 0, 0.895, 0); b.under(w, d, 0, 0.895, 0); } return monolith(b.geometry()); }
