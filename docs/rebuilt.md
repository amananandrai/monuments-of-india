# The rebuilt monuments

Thirteen monuments are built a second time, in a more lifelike manner, from
[Indian Monuments](https://github.com/amananandrai/indian-monuments), a sister site of 25. This page says
which they are, how they differ from the other 237, and how to bring over another.

[README](../README.md) · [Project structure](project-structure.md) · [How it is drawn](how-it-is-drawn.md) · [The setting](setting.md)

| Monument | What was added |
| --- | --- |
| Nageshwar Temple | The red and cream temple with its arcades, stepped roofs and Om panels; the 25 m Shiva on his tiger skin |
| Victoria Memorial | The corner towers with their open pavilions, four kiosks round the dome, the drum's colonnade, galleries, seven marble allegories, the Angel, Queen Victoria |
| Taj Mahal | Inlay and carved dado, deep iwans, kiosks, the plinth's blind arcade |
| Red Fort | The Lahori Gate's painted panels and white trim, its barbican, the corner towers; plainer palaces within |
| Charminar | Fluted minarets with two galleries each, the mosque on the roof, pierced parapets, the clocks |
| India Gate | Coursed stone, wreaths, the coffered vault, the canopy with Netaji |
| Gateway of India | Basalt carved in bands, brackets, pierced screens, the inscription; Shivaji and the Taj hotel |
| Sanchi Stupa | The ground and upper balustrades, the stairs, the carved gateways |
| Lepakshi | The seven-hooded Nagalinga, the great Nandi, painted halls |
| Vittala, Hampi | The stone chariot and its elephants, halls of composite pillars |
| Pattadakal | Virupaksha and its neighbours, the Nandi pavilion |
| Bhimashankar | The clustered basalt spire, the pillared hall |
| Adiyogi | The bust, its plaza and pavilion |

## How they differ

- **The kit** is `js/real/`. Buildings are shaped as single surfaces (`masonry.js`, `classical.js`, `mughal.js`,
  `kalinga.js`, `chalukya.js`, `southern.js`, `stucco.js`) and not put together from the shared parts of
  `js/parts/`.
- **The stone** is `stone.js` and `dressed.js`: blocks each of their own colour, pitting, rain crust and
  lichen; carved bands are height maps (`assets/real/*.webp`) looked into at an angle.
- **Their builders are asynchronous**, since they fetch that stone and sculpture: `await mod[m.fn]()`.
- **The setting is this site's.** `js/real/plants.js` and `city.js` keep the other site's calls and answer them
  with this site's trees ([The setting](setting.md#trees)) and its city. Blades of grass and visitors are
  left out, for the triangles they cost.
- **Budgets** are the site's own (`js/detail.js`), but for Vittala, which has 1,200,000 on desktops.

## Bringing over another

Copy its two files from `js/monuments/` and `js/details/`, any file of `js/real/` and `assets/real/` they name that
is not here yet, and run `npm run check -- <id>` from `tools/`. Twelve remain. On phones, all twelve are
over 300,000 triangles, and Konark, Meenakshi, Lingaraja, Virupaksha, Ram Mandir and Mumbai Airport are over a million
on desktops: those need lightening first.

## The film

The film (`video/`) builds every monument at once from `js/builders.js`, which does not wait for the thirteen. They
need awaiting there before it can be rendered again.
