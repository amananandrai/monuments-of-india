import * as THREE from 'three';
import { tag } from '../anatomy.js';
import { M, mesh, at, doubleSided } from '../helpers.js';
import { figure } from '../parts/sculpture.js';
import { allegory, hold } from '../parts/figures.js';
import { detail } from '../detail.js';
import { dressedMaterials, R } from '../real/dressed.js';
import { Classical, columnGeometry, balusterGeometry } from '../real/classical.js';
import { allegoryStatue, addDetails, SITE } from '../details/victoria-memorial.js';

// The Angel of Victory (by Esch, cast by H. H. Martyn), 4.9 m of bronze turning with the wind on a
// ball on the lantern: a winged woman in drapery blown back, poised on her left foot, the right
// leg trailing, the right hand raising a bugle to her lips and the left held out behind with a
// wreath (js/parts/figures.js). On phones, a robed figure from the light kit, with flat wings.
export function angelOfVictory() {
  const g = new THREE.Group(), B = M.bronze;
  g.add(mesh(new THREE.SphereGeometry(0.55, 14, 10), B, 0, 0.3, 0));
  if (detail.low) {
    g.add(at(figure(3.6, B, 'robed'), 0, 0.75, 0));
    const wing = new THREE.Shape();
    wing.moveTo(0, 0); wing.quadraticCurveTo(0.9, 0.9, 2.2, 2.6); wing.quadraticCurveTo(1.6, 1.4, 1.9, 0.7); wing.quadraticCurveTo(1.0, 0.5, 1.5, -0.3); wing.quadraticCurveTo(0.6, -0.1, 0, 0);
    const wg = new THREE.ShapeGeometry(wing, 8);
    for (const s of [-1, 1]) { const w = mesh(wg, doubleSided(B), s * 0.2, 2.9, -0.35); w.scale.set(s, 1, 1); w.rotation.y = s * 0.5; g.add(w); }
    return g;
  }
  const fig = allegory('angel', { flying: true, right: 'lips', left: 'back' }, B, 0.022), a = new THREE.Group();
  a.add(fig.mesh);
  hold(a, fig, 'r', 'trumpet', B, { axis: [-0.1, 0.45, 1], offset: [0.03, 0.02, 0.0] });
  hold(a, fig, 'l', 'wreath', B, { axis: [0, 0, 1] });
  a.scale.setScalar(4.9 / 2.3);
  a.position.y = 0.82;
  return g.add(a);
}
// Queen Victoria (George Frampton), enthroned and aged, in the robes of the Star of India with the
// collar of the order, a small crown and veil, the sceptre upright in her right hand and the orb in
// her left (js/parts/figures.js). On phones, the enthroned figure of the light kit.
export function queenVictoria() {
  if (detail.low) return figure(4.4, M.bronze, 'enthroned');
  const g = new THREE.Group(), B = M.bronze, fig = allegory('victoria', { seated: true, throne: true, mantle: true, head: 'queen', stout: true, right: 'throne', left: 'lap', hand: { l: 'cup' } }, B, 0.018);
  g.add(fig.mesh);
  hold(g, fig, 'r', 'sceptre', B, { axis: [0, 1, 0.12] });
  hold(g, fig, 'l', 'orb', B, { offset: [0, 0.03, 0] });
  g.scale.setScalar(2.6);
  return g;
}


// The Victoria Memorial, 1906–1921, by William Emerson. Its main front, the north, faces +z. Metres: 103 by
// 69 over its corner towers, 56 to the foot of the Angel.
const TY = 2.6, G1 = 12.2, U0 = 12.9, EY = 18.6, EH = 2.6, X0 = 42, Z0 = 26, PX = 12.6, PZ = 33.2, QX = 49, QZ = 9.8, TX = 43.4, TZ = 26.4, TR = 8.1;

// Bronze gone dark, or marble, on the sculpted figures; their hollows keep their shade.
export function dress(o, colour, marble = false) { const done = new Map(); o.traverse((m) => { if (!m.isMesh) return; if (!done.has(m.material)) { const c = m.material.clone(); c.userData = { ...m.material.userData }; c.onBeforeCompile = m.material.onBeforeCompile; c.customProgramCacheKey = m.material.customProgramCacheKey; c.color.set(colour); if (marble) c.roughness = 0.5; else { c.metalness = 0.75; c.roughness = 0.42; c.envMapIntensity = 1.3; } done.set(m.material, c); } m.material = done.get(m.material); }); return o; }

export async function buildVictoriaMemorial() {
  const low = detail.low, D = await dressedMaterials(), W = D.marble, g = new THREE.Group(), f = new THREE.Group(); g.add(f);
  const part = (b, key, m = W) => { const o = b.mesh(m); if (key) tag(o, key, { keep: true }); f.add(o); return o; };
  const GL = new THREE.MeshStandardMaterial({ color: '#1a222b', roughness: 0.12, metalness: 0, envMapIntensity: 1.1 }); GL.userData.surface = 'real';
  const gl = new Classical(), cols = [], bal = [], dent = [], M4 = (x, y, z, s, ry = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
  const face = (b, a, dist, lat = 0, y = 0) => b.at(Math.sin(a) * dist + Math.cos(a) * lat, y, Math.cos(a) * dist - Math.sin(a) * lat, a);
  const oct = (r) => Array.from({ length: 8 }, (_, i) => { const a = (i - 0.5) / 8 * Math.PI * 2; return [Math.sin(a) * r, Math.cos(a) * r]; });
  // A balustrade from [x, z] to [x, z] at y: a plinth, balusters, a rail, and a pier at each end.
  const rail = (b, [xa, za], [xb, zb], y, h = 1.15) => { const L = Math.hypot(xb - xa, zb - za), ry = Math.atan2(za - zb, xb - xa), cx = (xa + xb) / 2, cz = (za + zb) / 2; b.at(cx, y, cz, ry).block(L, 0.18, 0.42).block(L, 0.2, 0.46, 0, h - 0.2, 0); b.under(L, 0.46, 0, h - 0.2, 0); const n = Math.max(1, Math.round(L / (low ? 0.9 : 0.42))); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; bal.push(M4(xa + (xb - xa) * t, y + 0.18, za + (zb - za) * t, [1, (h - 0.38) / 0.8, 1])); } const np = Math.max(1, Math.round(L / 6)); for (let i = 0; i <= np; i++) { const t = i / np; b.at(xa + (xb - xa) * t, y, za + (zb - za) * t, ry).block(0.7, h + 0.12, 0.7).block(0.86, 0.14, 0.86, 0, h + 0.12, 0); } };
  // The small teeth under a cornice, along a straight run.
  const dentils = (a, dist, lat, len, y, s = 0.3) => { if (low) return; const n = Math.round(len / (s * 1.9)); for (let i = 0; i < n; i++) { const l = lat - len / 2 + (i + 0.5) * len / n; dent.push(M4(Math.sin(a) * dist + Math.cos(a) * l, y, Math.cos(a) * dist - Math.sin(a) * l, [s, s * 1.1, s], a)); } };

  /* ---------- the terrace ---------- */
  const t = new Classical(), tp = [[-55, 39], [-16, 39], [-16, 42], [16, 42], [16, 39], [55, 39], [55, -39], [16, -39], [16, -42], [-16, -42], [-16, -39], [-55, -39]];
  t.loft(tp, [{ y: 0, o: 0.35 }, { y: 0.4, o: 0.35 }, { y: 0.5, o: 0.05 }, { y: TY - 0.5, o: 0.05 }, { y: TY - 0.45, o: 0.25 }, { y: TY, o: 0.3 }]);
  for (const s of [1, -1]) { for (let k = 0; k < 14; k++) t.at(0, 0, s * (42.3 + 0.2 + k * 0.42), s > 0 ? 0 : Math.PI).block(19, TY * (13 - k) / 14 + TY / 14, 0.44); for (const q of [-1, 1]) t.at(q * 10.6, 0, s * 45.2).block(2.2, TY + 0.1, 6.6).block(2.5, 0.22, 6.9, 0, TY + 0.1, 0);
    for (const q of [-1, 1]) { rail(t, [q * 11.8, s * 41.8], [q * 15.8, s * 41.8], TY); rail(t, [q * 16.4, s * 38.8], [q * 54.6, s * 38.8], TY); rail(t, [s * 54.8, q * 1], [s * 54.8, q * 38.6], TY); } }
  part(t, 'terrace');

  /* ---------- the walls: an arcaded ground storey, a storey of square windows over it ---------- */
  const b = new Classical(), wing = (a, dist, lat, w, n, { columns = true } = {}) => {
    const bw = w / n, on = () => { face(b, a, dist, lat); return b; };
    for (let i = 0; i < n; i++) { const x0 = -w / 2 + i * bw, x1 = x0 + bw, aa = Math.min(1.45, bw * 0.31); on().archBay(gl, x0, x1, TY, G1, { a: aa, sill: 1.2, ys: 5.3 }); on().squareBay(gl, x0, x1, U0, EY, { w: Math.min(1.7, bw * 0.4), h: 3.1, sill: 1.05, pediment: i % 2 === 0 }); }
    on().slab(-w / 2, w / 2, G1, U0, 0, 0.32); b.slab(-w / 2, w / 2, G1 - 0.3, G1, 0, 0.16, R.rope); b.slab(-w / 2, w / 2, TY, TY + 0.8, 0, 0.25); b.rect(-w / 2, w / 2, G1, U0, 0);
    if (columns) for (let i = 0; i <= n; i++) { const l = -w / 2 + i * bw; on().block(1.25, 1.2, 0.95, l, TY, 0.45); const c = lat + l; cols.push(M4(Math.sin(a) * (dist + 0.45) + Math.cos(a) * c, TY + 1.2, Math.cos(a) * (dist + 0.45) - Math.sin(a) * c, [8.3, G1 - TY - 1.2, 8.3], a)); on().block(1.1, 0.75, 0.95, l, G1 - 0.02, 0.45); on().slab(l - 0.42, l + 0.42, U0 + 0.05, EY, 0, 0.22); on().slab(l - 0.52, l + 0.52, EY - 0.5, EY, 0, 0.3, R.petals); on().slab(l - 0.52, l + 0.52, U0, U0 + 0.4, 0, 0.3); }
  };
  const PI = Math.PI, E = PI / 2, wl = 36.2 - PX;
  for (const a of [0, PI]) for (const s of [-1, 1]) { wing(a, Z0, s * (PX + wl / 2), wl, 5); wing(a + s * E, PX, s * (a ? 1 : 1) * 0 + -s * (Z0 + PZ) / 2, PZ - Z0, 1, { columns: false }); }
  for (const a of [E, -E]) { for (const s of [-1, 1]) { wing(a, X0, s * (QZ + 19.2) / 2, 19.2 - QZ, 2); wing(a + s * E, QZ, -s * (X0 + QX) / 2, QX - X0, 1, { columns: false }); } wing(a, QX, 0, 2 * QZ, 3); }
  part(b, 'hall');

  /* ---------- the porches, north and south, each a great arch ---------- */
  const p = new Classical(), GA = Array.from({ length: 33 }, (_, i) => { const q = PI * (1 - i / 32); return [Math.cos(q) * 4.3, 9.6 + Math.sin(q) * 4.3]; });
  for (const a of [0, PI]) {
    const on = (y = 0) => face(p, a, PZ, 0, y);
    on(TY).pierced(-6.2, 6.2, 0, EY - TY, GA, 0); p.archivolt(GA, 0, 0.5, 0, 0.2); p.archivolt(GA.map(([x, y]) => [x * 1.125, 9.6 + (y - 9.6) * 1.125]), 9.6, 0.18, 0, 0.32); p.block(0.9, 1.6, 0.7, 0, 13.6, 0.2, { taper: -0.12 });
    // The deep reveal, coffered, and at its back the door under a fanlight.
    const Q = [[-4.3, 0], ...GA, [4.3, 0]]; for (let i = 0; i + 1 < Q.length; i++) for (let k = 0; k < 4; k++) { const z0 = -k * 1.1, z1 = z0 - 1.1, v = (q, z) => new THREE.Vector3(q[0], q[1], z), hh = 1.1; p.quad(v(Q[i + 1], z0), v(Q[i], z0), v(Q[i], z1), v(Q[i + 1], z1), i > 0 && i < Q.length - 2 && i % 2 ? { l: R.flowers, h: hh, d: 0.05 } : null, 0.5); }
    face(p, a, PZ - 4.4, 0, 0).archBay(gl, -4.4, 4.4, TY, EY - 1.8, { a: 2.5, sill: 0, ys: 6.6, d: 0.5 });
    // Its flanks: niches between paired columns.
    for (const s of [-1, 1]) { const x0 = s > 0 ? 6.2 : -PX, x1 = s > 0 ? PX : -6.2, c = (x0 + x1) / 2; on(); p.cell(x0, x1, TY, G1, { a: 1.15, sill: 1.6, ys: 5.6, yt: 6.75, d: 0.6, round: true }); p.squareBay(gl, x0, x1, U0, EY, { w: 1.7, h: 3.1, sill: 1.05, pediment: true }); p.rect(x0, x1, G1, U0, 0); p.slab(x0, x1, G1, U0, 0, 0.32);
      for (const q of [-2.45, 2.45]) { on(); p.block(1.5, 1.6, 1.3, c + q, TY, 0.7); cols.push(M4(Math.sin(a) * (PZ + 0.8) + Math.cos(a) * (c + q), TY + 1.6, Math.cos(a) * (PZ + 0.8) - Math.sin(a) * (c + q), [11, EY - TY - 1.6, 11], a)); p.block(1.5, EH, 1.3, c + q, EY, 0.7); } }
    // The attic over it, with the royal arms in a wreath, under a curved pediment.
    on(EY + EH); p.at(0, EY + EH, (a ? -1 : 1) * (PZ - 2.2), a).block(17, 4.0, 4.2, 0, 0, 0); p.block(17.8, 0.45, 5, 0, 4.0, 0); on(EY + EH); p.slab(-7.6, -2.6, 0.7, 3.4, -0.1, 0.1, R.flowers, { d: 0.12 }); p.slab(2.6, 7.6, 0.7, 3.4, -0.1, 0.1, R.flowers, { d: 0.12 });
    { const n = 40, ring = (r0, r1, z0, z1) => { for (let k = 0; k < n; k++) { const u = k / n * 2 * PI, w = (k + 1) / n * 2 * PI, v = (r, A, z) => new THREE.Vector3(Math.sin(A) * r, 2.3 + Math.cos(A) * r, z); p.quad(v(r0, w, z0), v(r0, u, z0), v(r1, u, z1), v(r1, w, z1)); } }; ring(2.1, 2.0, -0.1, 0.45); ring(2.0, 1.6, 0.45, 0.5); ring(1.6, 1.5, 0.5, 0.15); ring(1.5, 0.95, 0.15, 0.28); ring(0.95, 0.85, 0.28, 0.5); ring(0.85, 0.02, 0.5, 0.62); }
    // Two domed turrets at its corners.
    for (const s of [-1, 1]) { p.at(s * 10.4, 0, (a ? -1 : 1) * (PZ - 2.2)); p.lathe([[2.4, EY + EH], [2.4, EY + EH + 1.4], [2.55, EY + EH + 1.5], [2.55, EY + EH + 1.7]], { sides: 8 }); p.chhatri(1.95, 4.0, EY + EH + 1.7, { seg: low ? 20 : 40 }); }
  }
  part(p, 'portico');

  /* ---------- the entablature round it all, the roof and its balustrade ---------- */
  const e = new Classical(), plan = [[-X0, Z0], [-PX, Z0], [-PX, PZ], [PX, PZ], [PX, Z0], [X0, Z0], [X0, QZ], [QX, QZ], [QX, -QZ], [X0, -QZ], [X0, -Z0], [PX, -Z0], [PX, -PZ], [-PX, -PZ], [-PX, -Z0], [-X0, -Z0], [-X0, -QZ], [-QX, -QZ], [-QX, QZ], [-X0, QZ]];
  e.entablature(plan, EY, EH);
  for (const a of [0, PI]) { for (const s of [-1, 1]) dentils(a, Z0 + 0.45, s * (PX + wl / 2), wl, EY + EH * 0.6); dentils(a, PZ + 0.45, 0, 2 * PX, EY + EH * 0.6); } for (const a of [E, -E]) { dentils(a, QX + 0.45, 0, 2 * QZ, EY + EH * 0.6); for (const s of [-1, 1]) dentils(a, X0 + 0.45, s * 14.5, 9.4, EY + EH * 0.6); }
  for (const s of [-1, 1]) for (const q of [-1, 1]) { rail(e, [q * (PX + 0.6), s * (Z0 + 0.4)], [q * 36, s * (Z0 + 0.4)], EY + EH); rail(e, [q * (X0 + 0.4), s * (QZ + 0.6)], [q * (X0 + 0.4), s * 19], EY + EH); } for (const q of [-1, 1]) rail(e, [q * (QX + 0.4), -QZ], [q * (QX + 0.4), QZ], EY + EH);
  part(e, 'cornice');

  /* ---------- the corner towers ---------- */
  const c = new Classical(), ch = new Classical();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * TX, z = sz * TZ, ap = TR * Math.cos(PI / 8), hw = TR * Math.sin(PI / 8), P8 = oct(TR);
    c.at(x, 0, z).loft(P8, [{ y: TY, o: 0.5 }, { y: TY + 1.0, o: 0.5 }, { y: TY + 1.1, o: 0.1 }], { cap: false });
    for (let k = 0; k < 8; k++) { const a = k * PI / 4, on = () => c.at(x + Math.sin(a) * ap, 0, z + Math.cos(a) * ap, a); on().archBay(gl, -hw, hw, TY, G1, { a: 1.2, sill: 1.3, ys: 5.4 }); on().rect(-hw, hw, G1, U0, 0); on().slab(-hw - 0.1, hw + 0.1, G1, U0, 0, 0.32); on().squareBay(gl, -hw, hw, U0, EY + 0.9, { w: 1.6, h: 3.2, sill: 1.1, pediment: k % 2 === 0 }); const r2 = TR * 1.0, aa = a + PI / 8; c.at(x + Math.sin(aa) * r2, 0, z + Math.cos(aa) * r2, aa).block(0.95, G1 - TY, 0.5, 0, TY, -0.05).block(0.8, EY + 0.9 - U0, 0.4, 0, U0, -0.05); }
    c.at(x, 0, z).entablature(P8, EY + 0.9, EH, { deep: 0.9 });
    c.loft(oct(6.4), [{ y: EY + 3.5 }, { y: EY + 4.7 }, { y: EY + 4.75, o: 0.2 }, { y: EY + 5.0, o: 0.2 }]);
    for (let k = 0; k < 8; k++) { const q = (i) => { const a = (i - 0.5) / 8 * 2 * PI; return [x + Math.sin(a) * (TR + 0.35), z + Math.cos(a) * (TR + 0.35)]; }; rail(c, q(k), q(k + 1), EY + 3.5); }
    ch.at(x, 0, z).chhatri(5.1, 6.6, EY + 5.0, { seg: low ? 32 : 72 }); }
  part(c, 'tower'); part(ch, 'cupola');

  /* ---------- the drum, the dome and the lantern ---------- */
  const d = new Classical(), seg = low ? 64 : 128, B = EY + EH, DY = 36.3, R0 = 13.2;
  d.loft(oct(19.5), [{ y: B - 0.2 }, { y: B + 2.0 }, { y: B + 2.05, o: 0.4 }, { y: B + 2.5, o: 0.45 }]);
  d.lathe([[16.6, B + 2.5], [16.6, B + 3.5], [16.2, B + 3.6], [R0 + 0.5, B + 3.62]], { seg });
  const n = 24, dy0 = B + 3.6, dh = 6.9; for (let k = 0; k < n; k++) { const a = k / n * 2 * PI, ap = R0 * Math.cos(PI / n), hw = R0 * Math.sin(PI / n) + 0.02; d.at(Math.sin(a) * ap, 0, Math.cos(a) * ap, a).archBay(gl, -hw, hw, dy0, dy0 + dh, { a: 0.72, sill: 1.5, ys: 4.4, d: 0.5, keystone: false }); const q = a + PI / n; cols.push(M4(Math.sin(q) * 15.2, dy0, Math.cos(q) * 15.2, [8.5, dh, 8.5], q)); }
  d.at(); d.lathe([[R0, dy0 + dh], [15.8, dy0 + dh], [15.8, dy0 + dh + 0.5], [15.95, dy0 + dh + 0.55, R.petals], [15.95, dy0 + dh + 1.1], [16.7, dy0 + dh + 1.35], [16.8, dy0 + dh + 1.6], [15.9, dy0 + dh + 1.7], [14.2, dy0 + dh + 1.72], [14.0, DY - 0.2], [14.3, DY]], { seg });
  for (let k = 0; k < 24; k++) { const q = (i) => { const a = (i + 0.5) / 24 * 2 * PI; return [Math.sin(a) * 16.0, Math.cos(a) * 16.0]; }; const [A, C] = [q(k), q(k + 1)]; if (!low || k % 1 === 0) rail(d, A, C, dy0 + dh + 1.7, 1.0); }
  part(d, 'drum');
  const dm = new Classical(), prof = new THREE.CatmullRomCurve3([[14.1, 0], [14.25, 1.6], [13.95, 3.8], [13.0, 6.2], [11.3, 8.7], [8.8, 11.0], [5.8, 12.7], [3.2, 13.6]].map(([r, y]) => new THREE.Vector3(r, DY + y, 0))).getPoints(low ? 18 : 40).map((q) => [q.x, q.y]); dm.turned(prof, { seg });
  part(dm, 'dome', D.dome);
  const rb = new Classical(); for (let k = 0; k < 24; k++) { const a = (k + 0.5) / 24 * 2 * PI; rb.at(0, 0, 0, a); for (let i = 0; i + 1 < prof.length; i++) { const [r0, h0] = prof[i], [r1, h1] = prof[i + 1], w0 = 0.12 + r0 * 0.02, w1 = 0.12 + r1 * 0.02, v = (x, y, z) => new THREE.Vector3(x, y, z), o = 0.24; rb.quad(v(-w0, h0, r0 + o), v(w0, h0, r0 + o), v(w1, h1, r1 + o), v(-w1, h1, r1 + o)); rb.quad(v(w0, h0, r0 + o), v(w0, h0, r0 - 0.1), v(w1, h1, r1 - 0.1), v(w1, h1, r1 + o)); rb.quad(v(-w0, h0, r0 - 0.1), v(-w0, h0, r0 + o), v(-w1, h1, r1 + o), v(-w1, h1, r1 - 0.1)); } }
  part(rb, 'dome');
  const L = DY + 13.4, l = new Classical(); l.lathe([[3.5, L], [3.6, L + 0.5], [3.1, L + 0.6], [2.6, L + 0.62]], { seg: 48 }); for (let k = 0; k < 8; k++) { const a = k * PI / 4, ap = 2.1 * Math.cos(PI / 8), hw = 2.1 * Math.sin(PI / 8); l.at(Math.sin(a) * ap, 0, Math.cos(a) * ap, a).archBay(gl, -hw, hw, L + 0.6, L + 3.7, { a: 0.42, sill: 0.4, ys: 2.0, d: 0.3, keystone: false }); const q = a + PI / 8; cols.push(M4(Math.sin(q) * 2.6, L + 0.6, Math.cos(q) * 2.6, [4.2, 3.1, 4.2], q)); }
  l.at().lathe([[2.1, L + 3.7], [2.95, L + 3.7], [2.95, L + 4.0], [3.25, L + 4.2], [3.2, L + 4.35], [2.3, L + 4.4], [2.3, L + 4.6], [2.2, L + 5.2], [1.7, L + 5.9], [1.0, L + 6.25], [0.8, L + 6.35], [0.8, L + 6.6], [0.01, L + 6.62]], { seg: 48 });
  part(l, 'lantern');
  // Four lesser kiosks gathered round the drum, on its diagonals.
  const k4 = new Classical(); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { k4.at(sx * 17.6, 0, sz * 17.6); k4.lathe([[3.4, B - 0.1], [3.4, B + 2.4], [3.6, B + 2.5], [3.6, B + 2.8]], { sides: 8 }); k4.chhatri(2.75, 5.0, B + 2.8, { seg: low ? 24 : 48 }); }
  part(k4, 'chhatri');
  const an = angelOfVictory(); dress(an, '#33251b'); an.position.y = L + 6.5; f.add(tag(an, 'angel', { keep: true }));

  /* ---------- the glass, and what is repeated ---------- */
  part(gl, null, GL);
  const many = (geo, list, key) => { const o = new THREE.InstancedMesh(geo, W, list.length); list.forEach((m, i) => o.setMatrixAt(i, m)); o.castShadow = o.receiveShadow = true; if (key) tag(o, key, { keep: true }); f.add(o); };
  many(columnGeometry(0.055, low), cols, 'column'); many(balusterGeometry(low), bal, 'balustrade'); if (dent.length) { const q = new Classical(); q.block(1, 1, 1, 0, -0.5, 0); q.under(1, 1, 0, -0.5, 0); many(q.geometry(), dent); }

  await addDetails(f, g, { D, low, queen: dress(queenVictoria(), '#3a2a1e'), B, PZ, EY, EH });
  return { lifelike: true, site: SITE, north: [0, 1], declination: 23, hour: 16.5, views: VIEWS, parts: NAMES, group: g, focus: f, frame: [-52, 0, -40, 52, 60, 44], view: [0.5, 0.02, 1], zoom: 0.78, target: [0, 24, 0], fog: 6, minElevation: 0.01 };
}

const NAMES = [
  { key: 'angel', kind: 'statue', name: 'Angel of Victory', count: 1, at: [[0, 59, 0, 8]], note: 'A winged figure in dark bronze, 4.9 m tall, with a bugle in her hand. She is set on ball bearings and turns when the wind is strong.' },
  { key: 'lantern', kind: 'lantern', name: 'Lantern', count: 1, at: [[0, 53, 0, 9]], note: 'A little glazed pavilion on the crown of the dome.' },
  { key: 'dome', kind: 'dome', name: 'Great dome', count: 1, at: [[0, 43, 0, 32]], note: 'Ribbed white marble. Lord Curzon had the hall beneath it made 64 feet across, a little wider than that of the Taj Mahal.' },
  { key: 'drum', kind: 'drum', name: 'Drum', count: 1, at: [[0, 30, 0, 34]], note: 'A ring of columns stands round the windows that light the central hall.' },
  { key: 'chhatri', kind: 'chhatri', name: 'Domed kiosks', count: 4, at: [[17.6, 28, 17.6, 11], [-17.6, 28, 17.6, 11], [17.6, 28, -17.6, 11], [-17.6, 28, -17.6, 11]], note: 'Four eight-sided chhatris gather round the great dome, as they do at the Taj Mahal.' },
  { key: 'statues', kind: 'statue', name: 'Allegorical statues', count: 7, at: [[0, 27, 32, 9], [12.4, 26, 20.4, 6], [-12.4, 26, 20.4, 6]], note: 'Art, Architecture, Justice and Charity stand round the dome; Motherhood, Prudence and Learning are over the north porch. Their poses here follow tradition, not photographs of each.' },
  { key: 'tower', kind: 'tower', name: 'Corner towers', count: 4, at: [[43.4, 13, 26.4, 24], [-43.4, 13, 26.4, 24], [43.4, 13, -26.4, 24], [-43.4, 13, -26.4, 24]], note: 'Eight-sided towers mark the corners of the building, 103 by 69 m overall.' },
  { key: 'cupola', kind: 'dome', name: 'Tower pavilions', count: 4, at: [[43.4, 31, 26.4, 15], [-43.4, 31, 26.4, 15]], note: 'Open pavilions under domes, with scalloped arches in the Mughal manner.' },
  { key: 'portico', kind: 'portico', name: 'Porches', count: 2, at: [[0, 12, 33, 24]], note: 'A deep, tall arch between paired columns, with the royal arms above it, on the north front and again on the south.' },
  { key: 'hall', kind: 'hall', name: 'Galleries', at: [[24, 11, 26, 22], [-24, 11, 26, 22]], note: 'Two storeys of galleries, now a museum: round-arched windows between columns below, square ones above.' },
  { key: 'pedestal', kind: 'pedestal', name: 'Queen Victoria', count: 1, at: [[0, 6, 84, 14]], note: 'George Frampton’s bronze of the old queen on her throne, in the robes of the Star of India, on the way to the north gate.' },
];
const VIEWS = [
  { id: 'lake', name: 'Across the water', pos: [52, 2.0, 122], target: [4, 24, 0], fov: 44 },
  { id: 'porch', name: 'North porch', pos: [8, 4.6, 72], target: [0, 14, 30], fov: 46 },
  { id: 'dome', name: 'Dome and Angel', pos: [30, 38, 62], target: [0, 43, 0], fov: 40 },
  { id: 'angel', name: 'Angel of Victory', pos: [9, 60, 15], target: [0, 58.6, 0], fov: 38 },
  { id: 'tower', name: 'Corner tower', pos: [76, 13, 56], target: [42, 18, 24], fov: 46 },
  { id: 'terrace', name: 'On the terrace', pos: [33.5, 4.3, 36.6], target: [6, 9.5, 29], fov: 62 },
  { id: 'statue', name: 'Queen Victoria', pos: [6, 6.2, 97], target: [0, 7.6, 84], fov: 40 },
];
