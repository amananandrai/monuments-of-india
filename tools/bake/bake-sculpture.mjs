// Bakes the sculpture that is too fine to mesh in a visitor's browser into assets/sculpture/*.bin,
// from the distance fields beside this file (js/sdf.js). js/baked.js reads the files back.
//   node bake/bake-sculpture.mjs [name ...]     (from tools/, after npm install)
// A file is a list of geometries: positions in 16 bits over their box, normals, a cavity shade or a
// coat of paint at each vertex, and the index, thinned by meshoptimizer to the weights named here.
import fs from 'node:fs';
import { openPage } from '../lib/browser.mjs';
const only = process.argv.slice(2), page = await openPage({ gl: true });
const PACK = `
  const THREE = await import('three');
  const { MeshoptSimplifier: Z } = await import('/tools/node_modules/meshoptimizer/meshopt_simplifier.js'); await Z.ready;
  const { mergeVertices, mergeGeometries } = await import('three/addons/utils/BufferGeometryUtils.js');
  // Thinned to about n triangles, keeping the lie of the normals and the edges of the paint (w: their
  // weights). front: the back, which stands against a wall, is left out.
  const thin = (g0, n, { front = false, w = [0.2, 0.2] } = {}) => {
    let g = g0.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'pw', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.index) g = mergeVertices(g);
    const p = g.attributes.position, m = g.attributes.normal, q = g.attributes.pw || g.attributes.color, qs = q ? (g.attributes.pw ? 4 : 1) : 0, S = 3 + qs, N = p.count, pos = new Float32Array(N * 3), at = new Float32Array(N * S); let I = [...g.index.array];
    for (let i = 0; i < N; i++) { pos.set([p.getX(i), p.getY(i), p.getZ(i)], i * 3); at.set([m.getX(i), m.getY(i), m.getZ(i)], i * S); for (let k = 0; k < qs; k++) at[i * S + 3 + k] = q.getComponent(i, k); }
    if (front) { const J = []; for (let i = 0; i < I.length; i += 3) if (Math.max(m.getZ(I[i]), m.getZ(I[i + 1]), m.getZ(I[i + 2])) > -0.45) J.push(I[i], I[i + 1], I[i + 2]); I = J; }
    const W = [w[0], w[0], w[0], ...Array(qs).fill(w[1])], opts = n < 1000 ? ['Prune'] : [];
    let [r] = Z.simplifyWithAttributes(new Uint32Array(I), pos, 3, at, S, W, null, n * 3, 1, opts);
    if (r.length > n * 3 * 1.15) [r] = Z.simplifySloppy(r, pos, 3, null, n * 3, 1);
    const map = new Map(), keep = [], idx = [...r].map((v) => { if (!map.has(v)) { map.set(v, keep.length); keep.push(v); } return map.get(v); }), o = new THREE.BufferGeometry();
    for (const [k, a] of Object.entries(g.attributes)) { const s = a.itemSize, A = new Float32Array(keep.length * s); keep.forEach((v, i) => { for (let c = 0; c < s; c++) A[i * s + c] = a.getComponent(v, c); }); o.setAttribute(k, new THREE.BufferAttribute(A, s)); }
    o.setIndex(idx); return o;
  };
  // A group's meshes as one geometry.
  const one = (o) => { o.updateMatrixWorld(true); const l = []; o.traverse((m) => { if (m.isMesh) { const g = m.geometry.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); g.applyMatrix4(m.matrixWorld); l.push(g); } }); return l.length > 1 ? mergeGeometries(l) : l[0]; };
  const pack = (named) => {
    const chunks = [], head = []; let at = 0;
    const put = (a) => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), pad = (4 - (u.length % 4)) % 4, o = at; chunks.push(u, new Uint8Array(pad)); at += u.length + pad; return o; };
    for (const [name, g] of named) {
      g.computeBoundingBox(); const b = g.boundingBox, p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, w = g.attributes.pw, N = p.count;
      const lo = b.min.toArray(), sz = b.max.clone().sub(b.min).toArray().map((v) => v || 1), P = new Uint16Array(N * 3), fine = N > 20000, Q = fine ? new Int16Array(N * 3) : new Int8Array(N * 3), qm = fine ? 32767 : 127, H = { name, n: N, lo, sz };
      for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) { P[i * 3 + k] = Math.round((p.getComponent(i, k) - lo[k]) / sz[k] * 65535); Q[i * 3 + k] = Math.round(Math.max(-1, Math.min(1, n.getComponent(i, k))) * qm); }
      if (fine) H.qw = 2; H.p = put(P); H.q = put(Q);
      if (c) { const C = new Uint8Array(N); for (let i = 0; i < N; i++) C[i] = Math.max(0, Math.min(255, Math.round(c.getX(i) * 220))); H.c = put(C); }
      if (w) { const C = new Uint8Array(N * 4); for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) C[i * 4 + k] = Math.round(w.getComponent(i, k) * 255); H.k = put(C); }
      if (g.attributes.uv) { const t = g.attributes.uv.array, U = new Int16Array(N * 2); let m = 1; for (let i = 0; i < N * 2; i++) m = Math.max(m, Math.abs(t[i])); for (let i = 0; i < N * 2; i++) U[i] = Math.round(t[i] / m * 32767); H.um = m; H.u = put(U); }
      const I = N < 65536 ? new Uint16Array(g.index.array) : new Uint32Array(g.index.array); H.i = put(I); H.ni = I.length; H.w = N < 65536 ? 2 : 4; head.push(H);
    }
    const j = new TextEncoder().encode(JSON.stringify(head)), J = (j.length + 3) & ~3, out = new Uint8Array(4 + J + at); new DataView(out.buffer).setUint32(0, J, true); out.fill(32, 4, 4 + J); out.set(j, 4);
    let o = 4 + J; for (const c of chunks) { out.set(c, o); o += c.length; }
    let s = ''; for (let i = 0; i < out.length; i += 32768) s += String.fromCharCode.apply(null, out.subarray(i, i + 32768));
    return { b64: btoa(s), info: head.map((h) => h.name + ' ' + h.ni / 3) };
  };`;
// The Adiyogi bust and its cobra, then the lines its mala and third eye follow on the skin.
const adiyogi = (N, C) => `const F = await import('/tools/bake/adiyogi.js'), a = F.adiyogi(1), w = [0.3, 0.15]; return pack([['bust', thin(a.bust, ${N}, { w })], ['cobra', thin(a.snake, ${C}, { w })], ['mala', a.mala], ['eye', a.eye]]);`;
// The seated Shiva of Nageshwar: head, body and seat, each vertex with its paint.
const shiva = (...n) => `const F = await import('/tools/bake/shiva.js'), g = F.shiva(1), w = [0.25, 0.5]; return pack([['head', thin(g[0], ${n[0]}, { w })], ['shiva', thin(g[1], ${n[1]}, { w })], ['seat', thin(g[2], ${n[2]}, { w })]]);`;
// Lepakshi's Nagalinga.
const naga = (n) => `const H = await import('/tools/bake/hampi.js'); return pack([['naga', thin(H.naga(0.032), ${n})]]);`;
// Trees grown by EZ-Tree (MIT, Daniel Greenheck), a unit high, for js/parts/foliage.js: the bark thinned, and a
// share of the crown's leaf cards kept, each grown larger to make up for the rest. EZ-Tree is not among
// the tools' packages; before baking trees: npm install --no-save --legacy-peer-deps @dgreenheck/ez-tree
const grow = (bark, cards) => `const { Tree, TreePreset } = await import('/tools/node_modules/@dgreenheck/ez-tree/build/ez-tree.es.js'), out = [];
    const few = (g, n) => { const p = g.attributes.position, N = p.count / 4, share = Math.min(1, n / N), big = Math.min(3.2, Math.pow(1 / share, 0.5)), P = [], Q = [], U = [], I = [];
      for (let q = 0; q < N; q++) { if ((q * 0.6180339) % 1 >= share) continue; const b = P.length / 3, c = [0, 1, 2].map((k) => [0, 1, 2, 3].reduce((s, j) => s + p.getComponent(q * 4 + j, k), 0) / 4);
        for (let j = 0; j < 4; j++) { const v = q * 4 + j; for (let k = 0; k < 3; k++) { P.push(c[k] + (p.getComponent(v, k) - c[k]) * big); Q.push(g.attributes.normal.getComponent(v, k)); } U.push(g.attributes.uv.getX(v), g.attributes.uv.getY(v)); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); o.setIndex(I); return o; };
    const tree = (name, preset, seed, edit) => { const t = new Tree(); t.options.copy(JSON.parse(JSON.stringify(TreePreset[preset]))); t.options.seed = seed; edit(t.options); t.generate();
      const b = t.branchesMesh.geometry, l = t.leavesMesh.geometry; b.computeBoundingBox(); l.computeBoundingBox(); const k = 1 / Math.max(b.boundingBox.max.y, l.boundingBox.max.y); b.scale(k, k, k); l.scale(k, k, k); if (!l.attributes.normal) l.computeVertexNormals();
      console.log(name, l.index.count / 3, l.attributes.position.count, [...l.index.array.slice(0, 12)].join()); out.push([name + ':bark', thin(b, ${bark}, { w: [0.02, 0] })], [name + ':leaf', few(l, ${cards})]); };
    tree('ash', 'Ash Medium', 11, (o) => { o.leaves.count = Math.round(o.leaves.count * 1.5); o.leaves.size *= 1.15; });
    tree('oak', 'Oak Medium', 5, (o) => { o.leaves.size *= 1.1; });
    tree('ash2', 'Ash Medium', 77, (o) => { o.leaves.count = Math.round(o.leaves.count * 1.5); o.leaves.size *= 1.2; o.branch.angle[1] += 12; });
    return pack(out);`;
const JOBS = {
  trees: grow(2600, 3600), 'trees-low': grow(420, 520),
  naga: naga(16000), 'naga-low': naga(2400),
  adiyogi: adiyogi(150000, 7000), 'adiyogi-low': adiyogi(42000, 1800),
  shiva: shiva(46000, 76000, 36000), 'shiva-low': shiva(13000, 20000, 9000),
  // The shared carvings (js/parts/sculpture.js). Each figure at three weights: alone (near), by the
  // dozen on a temple's walls (mid), and for phones (low), the last two no heavier than the figures
  // of plain shapes they took the place of. The stucco people of a gopuram at
  // three, their backs left out, the lightest for Meenakshi's three thousand. Then the beasts of the friezes.
  carved: `const F = await import('/tools/bake/figures.js'), D = await import('/tools/bake/deities.js'), H = await import('/tools/bake/hampi.js'), A = await import('/js/parts/animals.js'), P = await import('/js/parts/figures.js'), { M } = await import('/js/helpers.js'), out = [];
    const three = (name, g, near = 1800) => out.push([name + ':near', thin(g, near)], [name + ':mid', thin(g, 600)], [name + ':low', thin(g, 350)]);
    for (const [name, pose] of [['standing', 'guard'], ['dancer', 'dancer'], ['musician', 'drummer'], ['mirror', 'mirror'], ['thorn', 'thorn'], ['chauri', 'chauri']]) three(name, F.dancerGeo(pose, 0.018));
    three('seated', F.dancerGeo('seated', 0.016), 3600); three('leader', F.dancerGeo('leader', 0.0095), 7000);
    three('robed', one(P.allegory('bake-robed', { right: 'down', left: 'chest' }, M.marble, 0.014).mesh), 3600);
    for (const n of ['god', 'goddess', 'guard', 'dancer', 'attendant', 'drummer']) { const g = D.deity(n, 0.03), o = { front: true, w: [0.1, 0.12] }; out.push(['stucco-' + n + ':near', thin(g, 420, o)], ['stucco-' + n + ':mid', thin(g, 200, o)], ['stucco-' + n + ':far', thin(g, 130, o)]); }
    const e = one(A.elephant(M.khond, 1)), h = one(A.horse(M.khond)); h.rotateY(Math.PI / 2);
    out.push(['elephant:mid', thin(e, 400)], ['horse:mid', thin(h, 560)]);
    const y = H.yali(0.03); out.push(['yali:near', thin(y, 1400)], ['yali:low', thin(y, 420)]);
    return pack(out);`,
};
for (const [n, code] of Object.entries(JOBS)) {
  if (only.length && !only.includes(n)) continue;
  const r = await page.run(PACK + code, {}), b = Buffer.from(r.b64, 'base64');
  fs.writeFileSync(new URL(`../../assets/${n.startsWith('trees') ? 'trees' : 'sculpture'}/${n}.bin`, import.meta.url), b);
  console.log(n, (b.length / 1024).toFixed(0) + ' KB', r.info.join(', '));
}
await page.close();
