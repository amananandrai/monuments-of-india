import { at } from '../helpers.js';
import { tag } from '../anatomy.js';
import { shivajiStatue, tajHotel } from '../parts/memorials.js';
import { launches, boats } from '../parts/realism.js';
import { town, townGround, townFloor } from '../real/city.js';

// The Gateway's setting: the paved square with Shivaji on horseback facing the arch, the Taj Mahal Palace hotel
// across it, the Elephanta launches moored along the sea wall, and the city behind as plain houses.
export const SITE = { land: '#8c8475' };
export async function addDetails(g, { low }) {
  g.add(tag(at(shivajiStatue(), 0, 0, 52).rotateY(Math.PI), 'shivaji', { keep: true }), at(tajHotel(), 92, 0, 112).rotateY(Math.PI + 0.25));
  g.add(launches([[-46, -40, 0.05], [-38, -40, -0.04], [30, -40, 0.03], [39, -40, -0.03]], { y: 0.1 }), boats([[80, -110, 1.1], [-60, -140, 2.3], [-140, -90, 0.4]], { y: 0.1, size: 2 }));
  await townGround(g, { half: 95, centre: [0, 66] }); await townFloor(g, -95, 95, -29, 161, { zmin: -27 }); await town(g, { low, near: 135, centre: [0, 60], storeys: [3, 5], F: 3.6, seed: 6, free: (x, z) => z > 74 && !(x > -30 && x < 150 && z < 215) || z > -18 && Math.abs(x) > 92 });
}
