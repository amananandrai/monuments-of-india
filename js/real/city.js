import * as THREE from 'three';
import { House } from './house.js';
import { siteGround } from './ground.js';
import { paintedMaterials } from './stucco.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// The town a rebuilt monument asks for is this site's own (js/parts/skyline.js, by js/places.js), which
// is planted after the monument is built; only the ground it stands on is laid here.
// free(x, z): where houses may stand.
export const town = async (g, { free }) => { g.userData.townFree = free; };
// Bare ground from the square a0..a1 by c0..c1 out to the haze, leaving out what lies beyond zmin or xmax (the sea, a river).
export async function townFloor(g, a0, a1, c0, c1, { zmin = -1600, xmax = 1600, xmin = -1600 } = {}) { const { paint } = await paintedMaterials(), b = new House().c('#a39a8b'), q = (x0, x1, z0, z1) => { if (x1 > x0 && z1 > z0) b.quad(V(x0, 0.03, z1), V(x1, 0.03, z1), V(x1, 0.03, z0), V(x0, 0.03, z0), null, 0, 8); }; q(xmin, a0, zmin, 1600); q(a1, xmax, zmin, 1600); q(a0, a1, zmin, c0); q(a0, a1, c1, 1600); const o = b.mesh(paint); o.castShadow = false; o.userData.dressing = true; o.userData.openLand = { half: 0, centre: [0, 0] }; g.add(o); }
// Paved ground right across, with no turf.
export async function townGround(g, { half = 110, centre = [0, 0], stone = '#ccd6da', soilTint = '#cfc3b0', earth = () => {} }) { const plan = (x) => { x.fillStyle = '#0000ff'; x.fillRect(-half * 2, -half * 2, half * 4, half * 4); x.fillStyle = '#ff0000'; earth((a, b, w, d) => x.fillRect(a - centre[0], b - centre[1], w, d)); }; const gr = await siteGround({ half, centre, plan, res: 1024, lush: 0, stone, soilTint }); g.add(gr.mesh); return gr; }
