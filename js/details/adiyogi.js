import * as THREE from 'three';
import { rng } from '../helpers.js';
import { tag } from '../anatomy.js';
import { trishul } from '../parts/components.js';
import { fbm, ridged } from '../parts/terrain.js';
import { many } from '../real/southern.js';
import { stoneMaterials } from '../real/stone.js';
import { Modern, modernMaterials } from '../real/modern.js';
import { Classical } from '../real/classical.js';
import { plantKit, plant, farWoods } from '../real/plants.js';
import { siteGround, slopes, grass } from '../real/ground.js';

// The setting of Adiyogi at the Isha Yoga Centre, from photographs of it from the front and from the air: a broad
// platform of pale stone with long shallow steps across its front, set with granite posts; before it the shrine of the
// Yogeshwara linga, a low hall of stout posts under a terracotta roof; a paved forecourt; walls of red earth round the
// ground; dry fields, coconut groves, and the long forested wall of the Velliangiri hills. Tridents stand round the
// platform with black cloths tied to them, as visitors do. Measures are judged from the photographs. +z is the front,
// taken as east; the hills stand behind and to either side.
export const SITE = { land: '#7c7a56' };
const PI = Math.PI, C0 = [0, 40], X = 41, ZB = -25, ZF = 24, ST = 6, TR = 1.25; // the platform; its steps, and their tread
const sm = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
// Level round the statue; the hills begin some 600 m behind and stand up as a wall with a broken level crest.
export function land(x, z) {
  const d = Math.hypot(x, z - 40); if (d < 230) return 0;
  const back = -z + 0.16 * Math.abs(x) - 60 + 150 * fbm(x, z, { scale: 0.0016, octaves: 3 }), spur = ridged(x + 900, z - 300, { scale: 0.0019, octaves: 5 });
  const wall = sm(520, 2100, back) * (290 + 50 * spur + 36 * fbm(x, z, { scale: 0.004, octaves: 3 })), foot = sm(420, 1000, back) * (12 + 46 * spur);
  return (wall + foot + 2.2 * fbm(x, z, { scale: 0.012, octaves: 3 })) * sm(230, 420, d);
}
export async function addDetails(f, g, { low, BASE }) {
  const Rn = rng(27), S = await stoneMaterials({ parallax: !low }), M = modernMaterials(), part = (o, key) => { if (key) tag(o, key, { keep: true }); f.add(o); return o; }, quiet = (o) => { o.castShadow = false; return o; };

  /* ---------- the platform, its steps and posts ---------- */
  { const b = new Modern('#b7b0a2'), p = new Modern('#b9b2a5'), q = new Modern('#a07c70'); p.sheet([[-X, ZB], [-X, ZF], [X, ZF], [X, ZB]], BASE); part(quiet(p.mesh(M.flags)), 'platform');
    for (const s of [-1, 1]) q.sheet([[s * X, ZF - 3], [s * X, ZF - 0.2], [s * 7, ZB + 0.2], [s * 3.4, ZB + 0.2]], BASE + 0.01).sheet([[s * (X - 4), ZB], [s * (X - 4), ZF], [s * (X - 2.2), ZF], [s * (X - 2.2), ZB]], BASE + 0.012); part(quiet(q.mesh(M.paint)), 'platform');
    const h = BASE / ST; for (let i = 0; i < ST; i++) b.at(0, 0, ZF + (ST - i - 0.5) * TR - TR / 2).block(X * 2, h * (i + 1) - (i === ST - 1 ? 0.004 : 0), TR + 0.02); b.at(0, 0, (ZB + ZF) / 2).block(X * 2, BASE - 0.01, ZF - ZB - TR); b.at(); part(b.mesh(M.concrete), 'steps');
    const s = new Classical(); for (let i = 0; i < (low ? 14 : 26); i++) { const x = -X + 2 + (i + Rn() * 0.6) * (X * 2 - 4) / (low ? 14 : 26), k = Math.floor(Rn() * 4) + 1; if (Math.abs(x) < 13) continue; const hh = 1.1 + Rn() * 0.7; s.at(x, BASE - h * (k + 1), ZF + (k + 0.5) * TR, (Rn() - 0.5) * 0.3).block(0.42 + Rn() * 0.15, hh, 0.26, 0, 0, 0, { taper: 0.02 }); } s.at(); part(s.mesh(S.granite), 'steps');
    // A low rail round the foot of the statue.
    const r = new Modern('#55585a'), n = low ? 40 : 84, P = Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI; return [Math.sin(a) * 25, -1 + Math.cos(a) * 15.5]; }); for (const y of [0.5, 0.95]) r.run(P, [[0.03, BASE + y], [0.03, BASE + y + 0.06], [-0.03, BASE + y + 0.06], [-0.03, BASE + y], [0.03, BASE + y]], true); P.forEach(([x, z]) => r.at(x, BASE, z).block(0.07, 1.02, 0.07)); r.at(); part(r.mesh(M.panel), null); }

  /* ---------- the shrine of the linga ---------- */
  { const z0 = 39, W = 15, D = 9, H = 3.0, b = new Classical(), t = new Modern('#6b4a3e'), k = new Classical(); b.at(0, 0, z0).block(W + 3, 0.35, D + 3); for (const x of [-W / 2, -W / 3.4, -W / 9, W / 9, W / 3.4, W / 2]) for (const z of [-D / 2, 0, D / 2]) { if (z === 0 && Math.abs(x) < 3) continue; b.at(x, 0.35, z0 + z).block(0.95, 0.3, 0.95).block(0.68, H - 0.75, 0.68, 0, 0.3, 0).block(1.0, 0.26, 1.0, 0, H - 0.45, 0).block(1.5, 0.22, 0.8, 0, H - 0.2, 0); }
    b.at(0, 0.35 + H, z0).block(W + 1.2, 0.35, 0.8, 0, 0, D / 2).block(W + 1.2, 0.35, 0.8, 0, 0, -D / 2).block(W + 1.2, 0.35, 0.8, 0, 0, 0); b.at(); part(b.mesh(S.granite), 'shrine');
    const y = H + 0.7; t.at(0, y, z0).block(W + 3.6, 0.32, D + 3.6).under(W + 3.6, D + 3.6, 0, 0, 0).c('#5a3c32').block(W + 4.1, 0.3, D + 4.1, 0, 0.32, 0).under(W + 4.1, D + 4.1, 0, 0.32, 0).c('#745548').block(W + 3.2, 0.16, D + 3.2, 0, 0.62, 0).lathe([[2.5, 0.78], [2.5, 0.95], [2.3, 1.0], [2.2, 1.25], [1.85, 1.65], [1.3, 1.98], [0.65, 2.16], [0, 2.22]], { seg: 40 }).c('#c8973c').lathe([[0.36, 2.16], [0.46, 2.34], [0.3, 2.54], [0.1, 2.62], [0.17, 2.74], [0, 3.0]], { seg: 16 }); t.at(); part(t.mesh(M.concrete), 'shrine');
    k.at(0, 0.35, z0).lathe([[2.4, 0], [2.4, 0.3], [2.1, 0.36], [2.1, 0.55], [1.7, 0.62], [1.9, 0.86], [1.9, 1.0], [0.8, 1.04]], { seg: 40 }).block(0.6, 0.2, 1.5, 0, 0.82, 2.1).lathe([[0.72, 1.0], [0.74, 1.9], [0.66, 2.25], [0.42, 2.5], [0, 2.6]], { seg: 28 }); k.at(); part(k.mesh(S.chlorite), 'linga'); const c = new Modern('#b8862f'); c.at(0, 0.35, z0); for (const yy of [1.2, 1.5, 1.8]) c.lathe([[0.745, yy], [0.775, yy + 0.03], [0.775, yy + 0.09], [0.745, yy + 0.12]], { seg: 28 }); c.c('#c9702a').lathe([[0.78, 1.33], [0.84, 1.38], [0.78, 1.45]], { seg: 28 }); c.at(); part(c.mesh(M.panel), 'linga'); }

  /* ---------- the forecourt, and walls of red earth ---------- */
  { const p = new Modern('#aea697'), q = new Modern('#97776b'); p.sheet([[-58, ZF], [-58, 104], [58, 104], [58, ZF]], 0.03); part(quiet(p.mesh(M.flags)), 'forecourt'); for (const [a, c, w, d] of [[-58, 70, 116, 1.4], [-58, 102.4, 116, 1.4]]) q.sheet([[a, c], [a, c + d], [a + w, c + d], [a + w, c]], 0.05); for (const s of [-1, 1]) q.sheet([[s * 30, 34], [s * 30, 102], [s * 31.4, 102], [s * 31.4, 34]], 0.05); part(quiet(q.mesh(M.paint)), 'forecourt');
    const w = new Modern('#5f4238'), run = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0); w.at((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0)).c('#5f4238').block(l, 1.0, 0.45).c('#b3aa99').block(l + 0.1, 0.12, 0.62, 0, 1.0, 0); }; for (const s of [-1, 1]) { run(s * 60, -34, s * 60, 62); run(s * 60, 62, s * 86, 74); run(s * 86, 74, s * 86, 112); } run(-60, -34, -5, -34); run(5, -34, 60, -34); w.at(); part(w.mesh(M.concrete), null);
    const l = new Modern('#3c4042'); l.lathe([[0.16, 0], [0.1, 0.4], [0.07, 7.4]], { seg: 8 }).block(1.7, 0.09, 0.12, 0, 7.3, 0).c('#ddd9cc').block(0.5, 0.1, 0.24, 0.7, 7.2, 0).block(0.5, 0.1, 0.24, -0.7, 7.2, 0); const L = []; for (const s of [-1, 1]) for (const z of [-30, 2, 34, 64, 96]) L.push([s * (z > 60 ? 57 : 47), z < 25 && z > ZB ? 0 : 0, z]); part(many(l.geometry(), M.panel, L), null); }

  /* ---------- tridents ---------- */
  { const o = trishul(15); o.position.set(-34, 0, 38); part(o, null); const b = new Modern('#4b4d4f'); b.lathe([[0.035, 0], [0.03, 2.7]], { seg: 8 }).block(0.62, 0.05, 0.05, 0, 2.55, 0).lathe([[0.035, 2.6], [0.0, 3.35]], { seg: 6 }); for (const s of [-1, 1]) b.at(s * 0.3, 2.55, 0).lathe([[0.03, 0], [0.028, 0.42], [0, 0.62]], { seg: 6 }); b.at();
    const c = new Modern('#121213'); for (let i = 0; i < 5; i++) { const a = i * 1.35, y = 1.2 + (i % 3) * 0.42; c.at(0, y, 0, a).block(0.17, 0.12, 0.17); for (const t of [0, PI]) { c.at(0, y, 0, a + t); c.quad(new THREE.Vector3(-0.05, -0.5, 0.17), new THREE.Vector3(0.07, -0.46, 0.13), new THREE.Vector3(0.05, 0.08, 0.075), new THREE.Vector3(-0.05, 0.08, 0.075), null, 0, 1); } } c.at(); const P = []; for (let z = ZB + 2; z < ZF; z += 5.4) for (const s of [-1, 1]) P.push([s * (X - 0.8), BASE, z, 1, PI / 2]); for (let x = -X + 5; x < X - 3; x += 5.4) P.push([x, BASE, ZB + 0.8]); part(many(b.geometry(), M.panel, P), 'tridents'); const cm = M.panel.clone(); cm.onBeforeCompile = M.panel.onBeforeCompile; cm.customProgramCacheKey = M.panel.customProgramCacheKey; cm.userData = { surface: 'real' }; cm.side = THREE.DoubleSide; part(many(c.geometry(), cm, P), 'tridents'); }

  /* ---------- the land, its fields, groves and hills ---------- */
  const F = [[-215, -230, 90, 70], [-120, -240, 70, 62], [70, -235, 84, 66], [160, -225, 76, 60], [-225, -150, 78, 74], [130, -150, 96, 70], [-226, 130, 96, 60], [118, 130, 100, 70], [110, 210, 110, 60], [-220, 200, 110, 70]];
  const plan = (x) => { const r = (c, a, b, w, d) => { x.fillStyle = c; x.fillRect(a - C0[0], b - C0[1], w, d); }; r('#00e000', -90, -120, 180, 260); F.forEach(([a, b, w, d], i) => { if (i % 3 !== 1) r(i % 2 ? '#009000' : '#00d800', a, b, w, d); }); r('#ff0000', -5, -260, 10, 226); r('#ff0000', -260, 114, 520, 11); r('#ff0000', -7, 104, 14, 190); };
  const n = low ? 150 : 320, w = (u) => { const t = u * 2 - 1, a = Math.abs(t); return Math.sign(t) * (300 * a + 900 * a ** 3 + 3600 * a ** 6); };
  const kit = await plantKit({ low, lift: 1.5 }), gr = await siteGround({ half: 260, centre: C0, plan, res: 2048, lush: 0.45, stone: '#d8d0c2', soilTint: '#b3b0a0', geometry: slopes(n, n, (u, v) => [w(u), 40 + w(v)], land, 1.2), rock: ['#2a331d', '#374226', '#454a30'], dry: 0.12, scrub: 1, wood: '#26331a', bald: (x) => x.fillRect(-88, -80, 176, 160) }); g.add(gr.mesh); if (!low) g.add(grass(gr, { h: 0.09 }));
  // Neem along the walls, palms at the corners; then groves in rows and woods up the hills, drawn as pictures.
  const T = [[], []], pal = []; for (const s of [-1, 1]) for (let i = 0; i < (low ? 2 : 6); i++) T[i % 2].push([s * (70 + Rn() * 10), -28 + i * (low ? 46 : 17) + Rn() * 6, 6.5 + Rn() * 3.5, 0]); for (const s of [-1, 1]) for (let i = 0; i < (low ? 2 : 7); i++) pal.push([s * (24 + i * (low ? 28 : 9) + Rn() * 4), -46 - Rn() * 12, 9 + Rn() * 4, 0]); T.forEach((l, i) => g.add(plant(kit, ['neem', 'neem2'][i], l, { seed: 6 + i }))); g.add(plant(kit, 'palm', pal, { seed: 9 }));
  g.userData.late = (renderer) => { const L = [], put = (x, z, h, k) => L.push([x, z, h, k, land(x, z) - 0.2]); for (const [a, b, c, d] of [[-330, -330, -110, -80], [110, -420, 330, -245], [-420, 60, -260, 260]]) for (let x = a; x < c; x += low ? 13 : 7.5) for (let z = b; z < d; z += low ? 13 : 7.5) if (Rn() < 0.93) put(x + Rn() * 1.6, z + Rn() * 1.6, 9 + Rn() * 4, 'palm');
    for (let i = 0; i < (low ? 6000 : 42000); i++) { const a = Rn() * 6.28, d = 150 + 2700 * Math.pow(Rn(), 0.62), x = Math.sin(a) * d, z = 40 + Math.cos(a) * d, y = land(x, z), hill = sm(8, 60, y); if (Rn() > 0.16 + hill || Math.abs(x) < 9 && d < 320 || Math.abs(z - 119) < 9 || hill < 0.1 && fbm(x, z, { scale: 0.012, octaves: 2 }) < 0.02) continue; put(x, z, 6 + Rn() * 7 + hill * 9, Rn() < 0.1 * (1 - hill) ? 'palm' : Rn() < 0.55 ? 'neem' : 'cashew'); } g.add(farWoods(renderer, kit, L)); };
}
