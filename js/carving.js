import * as THREE from 'three';
import { detail } from './detail.js';
import { loadLayers } from './real/load.js';
import { reliefOn, surfaceOf, isRendered } from './surface.js';

// Carved bands, drawn with depth. The mouldings a monument already has are found in its finished
// meshes: level, upright faces, long for their height. Some of them, and every face cut with the
// older 'frieze' and 'reliefs' patterns, are given a carving from the two strips of eight that the
// rebuilt monuments use (assets/real, baked by tools/bake). js/surface.js looks into them at an
// angle and shades their hollows. Only an attribute is added, `rel`: tiles along, rows up, the
// row's height in metres (negative: the band stands on end), and the carving's number + 1. No triangles.
//
// A tile of a carving is two rows' heights long and repeats at its half, so a face takes a whole
// number of half tiles and no figure is cut in two at a corner.
const OLD = { file: 'reliefs.webp', elephants: 0, dancers: 1, scroll: 2, march: 3, petals: 4, shrines: 5, couples: 6, medallions: 7 };
const MUGHAL = { file: 'mughal-reliefs.webp', flowers: 0, arcade: 1, petals: 2, net: 3, rope: 4, panels: 5 };
const O = OLD, G = MUGHAL;
// The coloured inlays (assets/real/mughal-inlay.webp), numbered from 1.
const INLAY = { chevron: 1, vine: 2, courses: 3, stars: 4, cartouche: 6, lines: 8 };

// What each tradition carves. low: on narrow bands (under 55 cm) and high up; high: on deep ones; both in order
// up the building. cut: where the builder asks for a carved face, by its row's height in the same
// way. every: one moulding in so many is carved, the rest left plain. No figures on mosques and tombs.
const PLANS = {
  nagara: { set: O, low: [O.petals, O.scroll, O.medallions], high: [O.dancers, O.scroll, O.shrines], cut: [[O.medallions, O.scroll], [O.dancers, O.couples, O.shrines]], every: 2 },
  hoysala: { set: O, low: [O.scroll, O.petals], high: [O.elephants, O.scroll, O.march, O.dancers], cut: [[O.scroll, O.medallions], [O.elephants, O.march, O.shrines, O.dancers]], every: 1 },
  dravida: { set: O, low: [O.petals, O.scroll], high: [O.elephants, O.scroll, O.march], cut: [[O.scroll, O.petals], [O.dancers, O.shrines]], every: 3 },
  jain: { set: O, low: [O.petals, O.medallions, O.scroll], high: [O.dancers, O.scroll, O.medallions], cut: [[O.medallions, O.petals], [O.dancers, O.medallions]], every: 3 },
  buddhist: { set: O, low: [O.petals, O.medallions], high: [O.scroll, O.medallions], cut: [[O.scroll, O.medallions], [O.medallions, O.scroll]], every: 3 },
  // Carved only where the builder asks: plain buildings, and those whose mouldings are not stone-cut.
  plainOld: { set: O, cut: [[O.scroll, O.petals], [O.scroll, O.medallions]] },
  mughal: { set: G, low: [G.petals, G.rope], high: [G.flowers, G.arcade, G.panels], cut: [[G.petals, G.net], [G.flowers, G.arcade]], every: 1 },
  sultanate: { set: G, low: [G.petals, G.rope], high: [G.arcade, G.panels, G.net], cut: [[G.net, G.petals], [G.net, G.arcade]], every: 3 },
  plainMughal: { set: G, cut: [[G.petals, G.net], [G.arcade, G.net]] },
};
const BY_STYLE = [
  [/Hoysala|Kakatiya/, 'hoysala'], [/Jain|Maru-Gurjara/, 'jain'], [/Chandela|Pratihara|Gurjara|Nagara|Kalinga|Paramara|Bhumija|Nilachal|Karkota/, 'nagara'],
  [/Dravidian|Vijayanagara|Kalachuri/, 'dravida'], [/Buddhist|Gupta/, 'buddhist'], [/Mughal|Sur\)|Sikh/, 'mughal'],
  [/Rajput|Indo-Islamic|Deccan|Qutb|Nawabi/, 'sultanate'],
];
// Not by their style: ramparts, observatories and wells of plain stone, hill shrines of undressed slabs, concrete.
const BY_ID = {
  ...Object.fromEntries('kedarnath-temple badrinath-temple hemkund-sahib jantar-mantar-jaipur agrasen-ki-baoli tughlaqabad-fort kangra-fort daulatabad-fort golconda-fort gwalior-fort mehrangarh-fort kumbhalgarh-fort chittorgarh-fort la-martiniere-lucknow namdroling-monastery hawa-mahal'.split(' ').map((id) => [id, null])),
  'jageshwar-temples': 'plainOld', 'bishnupur-temples': null, 'adhai-din-ka-jhonpra': 'plainMughal', 'tipu-sultan-gumbaz': 'plainMughal', 'hazratbal-shrine': 'plainMughal', 'cheraman-juma-masjid': 'plainMughal',
};
export function carvingPlan(m) {
  const id = BY_ID[m.id];
  if (id !== undefined) return id ? PLANS[id] : null;
  for (const [re, p] of BY_STYLE) if (re.test(m.style || '')) return PLANS[p];
  return PLANS.plainOld;
}

const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), I = new THREE.Matrix4();

// The level upright faces of a mesh: [{ tris, y0, h, len, u: Map(vertex → metres along) }].
function bandsOf(o) {
  const g = o.geometry, pos = g.attributes.position, nor = g.attributes.normal;
  if (!pos || !nor) return [];
  const W = o.isInstancedMesh ? new THREE.Matrix4().multiplyMatrices(o.matrixWorld, (o.getMatrixAt(0, I), I)) : o.matrixWorld, NM = new THREE.Matrix3().getNormalMatrix(W);
  const n = pos.count, ix = g.index ? g.index.array : null, nt = (ix ? ix.length : n) / 3, P = new Float32Array(n * 3), T = new Float32Array(n * 2), up = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    A.fromBufferAttribute(pos, i).applyMatrix4(W); P[i * 3] = A.x; P[i * 3 + 1] = A.y; P[i * 3 + 2] = A.z;
    N.fromBufferAttribute(nor, i).applyMatrix3(NM).normalize();
    const l = Math.hypot(N.x, N.z); up[i] = Math.abs(N.y) < 0.5 ? 1 : 0; T[i * 2] = N.z / (l || 1); T[i * 2 + 1] = -N.x / (l || 1);
  }
  // Parts without an index share no vertices: join those that stand in one place and face one way.
  const same = new Uint32Array(n); for (let i = 0; i < n; i++) same[i] = i;
  if (!ix) { const seen = new Map(); for (let i = 0; i < n; i++) { const k = `${Math.round(P[i * 3] * 500)},${Math.round(P[i * 3 + 1] * 500)},${Math.round(P[i * 3 + 2] * 500)},${Math.round(T[i * 2] * 20)},${Math.round(T[i * 2 + 1] * 20)}`; if (seen.has(k)) same[i] = seen.get(k); else seen.set(k, i); } }
  const at = (t, k) => same[ix ? ix[t * 3 + k] : t * 3 + k], own = new Uint32Array(n); for (let i = 0; i < n; i++) own[i] = i;
  const find = (i) => { while (own[i] !== i) { own[i] = own[own[i]]; i = own[i]; } return i; };
  for (let t = 0; t < nt; t++) { const a = find(at(t, 0)), b = find(at(t, 1)), c = find(at(t, 2)); own[b] = a; own[find(c)] = a; }
  const isles = new Map();
  for (let t = 0; t < nt; t++) { const r = find(at(t, 0)); let L = isles.get(r); if (!L) isles.set(r, L = []); L.push(t); }
  const out = [];
  for (const L of isles.values()) {
    let y0 = Infinity, y1 = -Infinity, ok = true;
    for (const t of L) for (let k = 0; k < 3; k++) { const i = at(t, k), y = P[i * 3 + 1]; if (!up[i]) ok = false; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const h = y1 - y0;
    if (!ok || h < 0.1) continue;
    // Every corner at its foot or its head, and no holes or gables.
    let area = 0;
    for (const t of L) {
      for (let k = 0; k < 3; k++) { const y = P[at(t, k) * 3 + 1]; if (y - y0 > h * 0.02 && y1 - y > h * 0.02) { ok = false; break; } }
      if (!ok) break;
      const [a, b, c] = [0, 1, 2].map((k) => at(t, k) * 3);
      A.set(P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]); B.set(P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]); area += C.crossVectors(A, B).length() / 2;
    }
    if (!ok) continue;
    // Unroll it: metres along, from triangle to triangle.
    const u = new Map([[at(L[0], 0), 0]]); let left = L, lo = 0, hi = 0;
    while (left.length) {
      const next = [];
      for (const t of left) {
        const v = [at(t, 0), at(t, 1), at(t, 2)], from = v.find((i) => u.has(i));
        if (from === undefined) { next.push(t); continue; }
        for (const i of v) if (!u.has(i)) {
          const tx = T[from * 2] + T[i * 2], tz = T[from * 2 + 1] + T[i * 2 + 1], l = Math.hypot(tx, tz) || 1, x = u.get(from) + ((P[i * 3] - P[from * 3]) * tx + (P[i * 3 + 2] - P[from * 3 + 2]) * tz) / l;
          u.set(i, x); lo = Math.min(lo, x); hi = Math.max(hi, x);
        }
      }
      if (next.length === left.length) break;
      left = next;
    }
    const len = hi - lo;
    if (len < 0.1 || area < len * h * 0.8) continue;
    out.push({ tris: L, y0, h, len, lo, u, at });
  }
  return out;
}

// Lay the carvings on a built monument (r, from its builder), the last thing done to its meshes. The strip
// they come from is left in r.carvings, for js/main.js to hand to the shader when r is shown.
export async function layCarvings(r, m, { survey = null } = {}) {
  const plan = carvingPlan(m);
  if (!plan || r.site) return 0;
  r.group.updateMatrixWorld(true);
  const found = [], seen = new Set();
  const inFocus = (o) => { for (let p = o; p; p = p.parent) if (p === r.focus) return true; return false; };
  r.group.traverse((o) => {
    if (!o.isMesh || !o.visible || Array.isArray(o.material) || !o.material.isMeshStandardMaterial || !o.geometry.attributes.position) return;
    const kind = surfaceOf(o.material), cut = kind === 'frieze' || kind === 'reliefs';
    if (!cut && !(plan.low && (kind === 'masonry' || kind === 'marble') && !isRendered(o.material) && !o.isInstancedMesh && inFocus(o))) return;
    for (const b of bandsOf(o)) {
      if (cut ? b.len < 0.08 : b.h < 0.2 || b.h > 1.5 || b.len < b.h * 0.9 || b.y0 < 0.25) continue;
      found.push({ ...b, o, cut });
    }
  });
  // Mouldings at one height are one course, carved alike; only long courses count.
  const levels = new Map();
  for (const b of found) if (!b.cut) { const k = `${Math.round(b.y0 * 10)}:${Math.round(b.h * 10)}`; if (!levels.has(k)) levels.set(k, { y: b.y0, h: b.h, len: 0, long: 0 }); const L = levels.get(k); L.len += b.len; L.long = Math.max(L.long, b.len / b.h); b.k = k; }
  const rank = new Map(), top = Math.max(0, ...found.map((b) => b.y0 + b.h)); let nLow = 0, nHigh = 0, i = 0, last = -1;
  for (const [k, L] of [...levels].sort((a, b) => a[1].y - b[1].y)) {
    if (L.len < 8 || L.long < 5 || L.y < last) continue;
    if (i++ % plan.every) continue;
    last = L.y + L.h * 0.9;
    // Figures only where they are large and near enough to be read: not on the steps of a spire.
    rank.set(k, L.h < 0.55 || L.y > top * 0.5 ? plan.low[nLow++ % plan.low.length] : plan.high[nHigh++ % plan.high.length]);
  }
  if (survey) survey.push(...[...levels].map(([k, L]) => [k, +L.len.toFixed(0), rank.get(k)]));
  let n = 0, inlaid = false;
  const used = new Set(), cutRows = new Map();
  for (const b of found) {
    let layer, rows = 1;
    // A jamb or a strip up a wall carries its band standing on end, and no figures, which would lie down.
    const stand = b.cut && b.len < b.h * 0.5;
    // Inlay is asked for by name (inlaid(), js/parts/components.js).
    const inlay = b.cut && INLAY[b.o.material.userData.inlay];
    if (inlay) { rows = stand ? 1 : Math.max(1, Math.round(b.h / 1.6)); layer = 20 + inlay - 1; inlaid = true; }
    else if (stand) layer = plan.cut[0][0];
    else if (b.cut) {
      // A tall carved face is carved in rows, each about a metre high, or as the size of it allows.
      rows = Math.max(1, Math.round(b.h / (b.h > 6 ? 1.5 : 1.05)));
      const h = b.h / rows, L = plan.cut[h < 0.45 ? 0 : 1], k = Math.round(b.y0 * 4);
      if (!cutRows.has(k)) cutRows.set(k, cutRows.size);
      layer = L[cutRows.get(k) % L.length];
    } else if (rank.has(b.k)) layer = rank.get(b.k); else continue;
    const { o } = b;
    if (!used.has(o)) {
      used.add(o);
      // A shape used by several meshes is laid out for each, since their sizes differ.
      if (seen.has(o.geometry) || o.geometry.userData.shared) o.geometry = o.geometry.clone();
      seen.add(o.geometry);
      o.geometry.setAttribute('rel', new THREE.BufferAttribute(new Float32Array(o.geometry.attributes.position.count * 4), 4));
      reliefOn(o.material);
    }
    const g = o.geometry, rel = g.attributes.rel, ix = g.index ? g.index.array : null, h = b.h / rows, halves = Math.max(1, Math.round(stand ? b.h / b.len : b.len / h)), W = o.matrixWorld;
    for (const t of b.tris) for (let k = 0; k < 3; k++) {
      const raw = ix ? ix[t * 3 + k] : t * 3 + k, v = b.at(t, k);
      A.fromBufferAttribute(g.attributes.position, raw); if (o.isInstancedMesh) { o.getMatrixAt(0, I); A.applyMatrix4(I); } A.applyMatrix4(W);
      const along = ((b.u.get(v) ?? b.lo) - b.lo) / b.len, high = (A.y - b.y0) / b.h;
      if (stand) rel.setXYZW(raw, high * halves / 2, 1 - along, -b.len, layer + 1);
      else rel.setXYZW(raw, along * halves / 2, high * rows, h, layer + 1);
    }
    n++;
  }
  if (n && !survey) r.carvings = await loadLayers(plan.set.file, detail.low ? 512 : 1024, detail.low ? 256 : 512, 8);
  if (inlaid && !survey) r.inlay = await loadLayers('mughal-inlay.webp', detail.low ? 512 : 1024, detail.low ? 256 : 512, 8);
  return n;
}
