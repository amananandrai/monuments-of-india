import { town, townGround, townFloor } from '../real/city.js';

// The Gateway's setting, kept plain: the paved square and the city behind it as plain houses. The real Taj Mahal Palace
// hotel stands across the square, and is left out.
export const SITE = { land: '#8c8475' };
export async function addDetails(g, { low }) {
  await townGround(g, { half: 95, centre: [0, 66] }); await townFloor(g, -95, 95, -29, 161, { zmin: -27 }); await town(g, { low, near: 135, centre: [0, 60], storeys: [3, 5], F: 3.6, seed: 6, free: (x, z) => z > 74 && !(x > -30 && x < 150 && z < 215) || z > -18 && Math.abs(x) > 92 });
}
