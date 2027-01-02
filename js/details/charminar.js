import { town, townGround, townFloor } from '../real/city.js';

// Charminar's setting: the crossing of the old city's two great streets, among plain houses. No trees grow there.
export const SITE = { land: '#8c8475' };
export async function addDetails(g, { low }) {
  await townGround(g, { half: 110 }); await townFloor(g, -110, 110, -110, 110); await town(g, { low, near: 118, storeys: [2, 3], seed: 9, free: (x, z) => Math.abs(x) > 16 && Math.abs(z) > 16 && Math.max(Math.abs(x), Math.abs(z)) > 32 });
}
