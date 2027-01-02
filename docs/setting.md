# The setting: trees, boats, flags and the rest

Everything that stands round a monument, and is not the monument, comes from one shared kit:
`js/parts/realism.js`, with the animals in `js/parts/animals.js`, railways and aircraft in
`js/parts/transport.js` and hills in `js/parts/terrain.js`. Each monument's own detail file
(`js/details/<id>.js`) calls the kit from its `addDetails(f, g)`.

[README](../README.md) · [Architecture](architecture.md) · [Components](components.md) · [How it is drawn](how-it-is-drawn.md) · [Project structure](project-structure.md) · [States and monuments](../monuments.md)

## Contents

- [How the kit works](#how-the-kit-works)
- [Trees](#trees) · [Shrubs, hedges and flower beds](#shrubs-hedges-and-flower-beds) · [The ground](#the-ground)
- [Lamps and street furniture](#lamps-and-street-furniture) · [Flags and garlands](#flags-and-garlands)
- [Boats](#boats) · [Stalls](#stalls) · [Towns and cities](#towns-and-cities) · [Traffic](#traffic) · [Railways and aircraft](#railways-and-aircraft)
- [Animals](#animals) · [Hills and mountains](#hills-and-mountains) · [Adding a new part](#adding-a-new-part)

## How the kit works

- **Places.** Most parts take a list of spots, `[x, z]`, in metres on the ground. Some take more:
  `[x, z, size]`, or `[x, z, height, ground]` for a tree on a hill. Boats and stalls take
  `[x, z, turn]`.
- **Instancing.** Every part is drawn as instances of one shape (`copies()`), so fifty trees cost a
  few draw calls. `copies()` also marks its output as *dressing*, which the home view ignores when
  it frames the monument. A new part should go through `copies()` for both reasons.
- **Seeds.** Variation (height, turn, colour) comes from a seeded random sequence, so a monument
  looks the same on every visit. Change `seed` to get a different arrangement.
- **Two groups.** `addDetails(f, g)` receives `f`, the group the home view frames, and `g`, the
  whole site. Scenery that should not pull the camera back (a river, a town) goes on `g`.
- **Phones.** On phones (`detail.low`) trees are lighter and the far ones are pictures, the ground has no tufts, and
  towns and traffic are thinned.

### Laying out spots

| Helper | What it returns |
| --- | --- |
| `scatter(n, [x0, x1, z0, z1], { seed, gap, avoid })` | Up to `n` random spots in a rectangle, at least `gap` apart, outside every rectangle in `avoid` |
| `along(n, [x, z], [x, z])` | `n` spots evenly along a line: an avenue, a row of lamps |
| `around(n, r, cx, cz, phase)` | `n` spots on a circle |

```js
// An avenue of twelve jamun down each side of a path, and neem scattered on the lawns.
g.add(trees([...along(12, [-58, 14], [-58, 185]), ...along(12, [58, 14], [58, 185])], { kind: 'jamun', seed: 6 }));
g.add(trees(scatter(26, [-95, 95, -75, 75], { seed: 21, gap: 14, avoid: [[-36, 36, -8, 10]] }), { kind: 'neem', seed: 21 }));
```

## Trees

| ![Broadleaf: neem, mango, jamun, tamarind, teak, sal](../img/trees-broadleaf.jpg) | ![Wide: banyan, peepal, chinar, willow](../img/trees-wide.jpg) | ![Dry: ber, babul, khejri, dhok](../img/trees-dry.jpg) |
| :---: | :---: | :---: |
| Broadleaf: neem, mango, jamun, tamarind, teak, sal | Wide: banyan, peepal, chinar, willow | Dry: ber, babul, khejri, dhok |
| ![Columns and conifers: ashoka, poplar, cypress, casuarina, fir, deodar](../img/trees-columns.jpg) | ![Coconut palms](../img/palms.jpg) |   |
| Columns and conifers: ashoka, poplar, cypress, casuarina, fir, deodar | Coconut palms |   |

`trees(spots, { kind, seed, y, h })` plants every kind. `h` is the height in metres (each tree
varies by 15% either way); `y` lifts the whole planting onto a terrace.

One table, `KINDS`, holds what differs between kinds: default height, crown shape, leaf colour,
bark. Four silhouettes cover them all.

| Silhouette | Kinds | Where they are planted |
| --- | --- | --- |
| Broadleaf: a trunk into a rounded crown | `neem`, `mango`, `jamun`, `tamarind`, `teak`, `sal` | Gardens and lawns; jamun on Delhi's avenues; teak and sal in the forests; tamarind in the south |
| Wide broadleaf | `banyan` (the only kind with aerial roots), `peepal` (the bodhi tree), `chinar` (pale, thick-trunked), `willow` (drooping) | Banyan on maidans; peepal at Bodh Gaya and Sarnath; chinar in Kashmir; willow in Ladakh |
| Dry umbrella: short, with a low, wide, sparse crown | `ber`, `babul`, `khejri`, `dhok` | Desert, scrub and thorn forest |
| Column | `ashoka`, `poplar` | Avenues; poplar in Ladakh |
| Tiered conifer | `deodar`, `fir`, `cypress`, `casuarina` | Deodar and fir in the Himalaya; cypress in charbaghs; casuarina on the coast |
| Palm | `palm` (coconut) | The coasts and the south |

Each kind has two forms:

- **Plain:** a trunk and one leafy crown. Every tree is planted plain.
- **Real:** once the monument is built, `growTrees()` (`js/parts/foliage.js`) puts trees with leaves and bark
  in their place: three grown trees (EZ-Tree, baked by `tools/bake`) shaped to each broadleaf kind, and
  palms and conifers made there. Those nearest the monument are the finest (about 10,000 triangles), then
  lighter ones (about 1,500), and past the budget (`treeBudget`) pictures of the trees, turned to the
  viewer. Phones start from the lighter ones. Shrubs get leaves and blooms.
- **Full:** an older form of plain shapes (`upgradeTrees()`), which the film uses and the site falls back to
  if the trees' files do not load.
- **The country round about:** `plantHorizon()` (same file) fills the land from just beyond the home view
  out to the haze: up to 4,200 pictures of trees on desktops, 1,100 on phones, thicker towards the horizon.
  It needs nothing from a builder. The kinds are those the site plants, with its state's beside them
  (`REGIONS`); thorn country gets far fewer. The graphics card draws the site once from straight above
  to find open ground, so they keep off water, paving, buildings, bare rock and snow. Ladakh and the sites
  in `BARE` are above the trees and get none.
- **Cities:** `js/places.js` lists every monument that stands in an old city, a modern one, a green part of
  one, a small town or a hill town; the rest are in open country. In those, `skyline()`
  (`js/parts/skyline.js`) puts houses on the same open ground out to the haze, and the trees thin out to
  make room (`TOWNS` holds the mix). A house is ten triangles, its windows, plaster and roof drawn in
  the shader, and at most about 1,900 stand on desktops, 650 on phones. To move a monument to another kind
  of place, move its id in `js/places.js`, which also holds the colours of Jodhpur, Jaipur and Jaisalmer.

Each tree takes one of three forms of its kind, so a row is not a row of clones.

An unknown kind throws an error naming it. To add a kind, add one row to `KINDS`; do not write a
new mesh function.

## Shrubs, hedges and flower beds

| ![Clipped, flowering and dry shrubs](../img/shrubs.jpg) |   |   |
| :---: | :---: | :---: |
| Clipped, flowering and dry shrubs |   |   |

`shrubs(spots, { seed, y, size, dry, flowers })`. Spots are `[x, z, size?, y?]`.

- Plain: clipped green bushes, for hedges and lawn borders.
- `dry: true`: the grey-green scrub of dry hills.
- `flowers: '#d0306f'`: a dark bush with a smaller, muted cap in that colour (bougainvillea,
  marigold, saffron). The bloom is deliberately not the whole bush, which reads as plastic.

## The ground

`scatterGround()` runs on desktops once a monument is built. It drops low grass tufts (under about
0.35 m) and loose stones on open green ground round the monument.

It keeps clear of:

- lawns marked mown with `mown(mesh)` from `js/helpers.js` (the ceremonial lawns: India Gate, the
  Taj, Victoria, the National War Memorial, both Parliaments);
- a 4 m margin round the monument itself;
- any path or pavement lying over the grass.

## Lamps and street furniture

| ![Lamp posts, a bench, bollards with a chain](../img/lamp-posts.jpg) | ![The ASI board](../img/asi-board.jpg) | ![Fountain jets](../img/fountains.jpg) |
| :---: | :---: | :---: |
| Lamp posts, a bench, bollards with a chain | The ASI board | Fountain jets |

| Part | What it is |
| --- | --- |
| `lampPosts(spots, { h, y })` | Heritage lamp posts: a fluted iron post, a scrolled arm and a glass lantern. Lit at night |
| `benches(spots, { y })` | Park benches |
| `bollards(spots, { h, chain, closed })` | Bollards along a line or ring, a chain hanging between neighbours |
| `asiBoard(name, x, z, turn, { line2 })` | The blue board of the Archaeological Survey of India, on two posts |
| `fountains(spots, { y, h })` | Fountain jets: a fine spray rising `h` and falling into a ring of foam |
| `umbrellas(spots)` | Cane and cloth umbrellas on bamboo poles, as the priests of the ghats sit under |

## Flags and garlands

| ![Prayer flags](../img/prayer-flags.jpg) | ![The tricolour and a saffron pennant](../img/flags.jpg) | ![Marigold garlands](../img/garland.jpg) |
| :---: | :---: | :---: |
| Prayer flags | The tricolour and a saffron pennant | Marigold garlands |

| Part | What it is |
| --- | --- |
| `prayerFlags(a, b, { sag, size })` | A string of Tibetan prayer flags in five colours from point `a` to point `b` (`[x, y, z]`) |
| `garland(a, b, { sag, strands })` | Marigold garlands hanging between two points, in orange and yellow |
| `flag(h, material)` (in `js/helpers.js`) | A rippling pennant on a pole: saffron temple flags, the Nishan Sahib |
| `tricolour(h, w)` (in `js/helpers.js`) | The national flag on a mast, with the Ashoka Chakra |

## Boats

| ![Country boats, one with a hood](../img/boats.jpg) | ![Ferry launches](../img/launches.jpg) | ![A cargo ship](../img/ships.jpg) |
| :---: | :---: | :---: |
| Country boats, one with a hood | Ferry launches | A cargo ship |
| ![Houseboats](../img/houseboats.jpg) |   |   |
| Houseboats |   |   |

| Part | What it is |
| --- | --- |
| `boats(spots, { y, size, canopy, colours })` | Country boats; `canopy: true` gives them a curved hood |
| `launches(spots, …)` | The ferry launches of Mumbai harbour |
| `ships(spots, …)` | Cargo ships at anchor: forecastle, hatch covers, king posts and derricks, a four-tier superstructure with bridge wings and lifeboats, a banded funnel |
| `houseboats(spots)` | The houseboats of Dal Lake: a raked cedar hull, a walnut cabin with framed windows under a gabled roof, and a verandah at the bow with a carved railing and a fretted gable |

`y` is the water's height, so a boat floats on its lake and not on the ground.

## Stalls

| ![Stalls and umbrellas](../img/stalls.jpg) |   |   |
| :---: | :---: | :---: |
| Stalls and umbrellas |   |   |

`stalls(spots, { awnings, goods })`: market stalls under coloured awnings, with heaps of goods.
Spots are `[x, z, turn]`. They stand outside temple gates and in Laad Bazaar at Charminar.

## Towns and cities

| ![Town houses](../img/town-houses.jpg) | ![City blocks round a site](../img/city.jpg) |   |
| :---: | :---: | :---: |
| Town houses | City blocks round a site |   |

| Part | What it is |
| --- | --- |
| `townHouses(spots, { paint, roof, tanks, … })` | Houses of two to five storeys with windows, doors and shop signs. `roof: 'pitched'` for hill towns; `tanks` is the share of flat roofs carrying a black water tank (0.7 by default) |
| `houseRow(R, axis, at, a, b, turn, …)` | A row of house plots along a street, for `townHouses` |
| `cityAround([x0, x1, z0, z1], { rows, gap, keep, … })` | Rows of houses lining streets on every side of a rectangle, leaving the rectangles in `keep` (roads, squares) open |

```js
// Two rows of houses round a walled temple, a street's width back, the road to the gate left open.
g.add(cityAround([-72, 72, -88, 108], { rows: 2, gap: 12, storeys: [2, 4], seed: 23, keep: [[-16, 16, 104, 600]] }));
```

## Traffic

| ![Traffic: cars, taxis, buses and trucks](../img/traffic.jpg) |   |   |
| :---: | :---: | :---: |
| Traffic: cars, taxis, buses and trucks |   |   |

`traffic(lanes, x0, x1, { y, gap, taxis, buses, trucks })` puts vehicles on a road running along x. Each
lane is `[z, direction]`. Each kind is drawn from its side profile and stands on wheels: saloon cars,
the yellow Ambassador taxis of Kolkata, buses with their window bands, and trucks with a painted
wooden body under a tarpaulin; on desktops they also have head and tail lights and bumpers.

Traffic runs only where a road is part of the picture: on the bridges, and on the city streets
beside the stations, the airports and the town churches and synagogues. The temples, forts, tombs
and gardens have no motor vehicles, and there are no people anywhere, so that the monument stays
the subject.

## Railways and aircraft

| ![Trains: an express behind its locomotive, a Vande Bharat, a suburban train](../img/trains.jpg) | ![An island platform under its canopy](../img/platform.jpg) | ![Airliners and a jet bridge](../img/airliners.jpg) |
| :---: | :---: | :---: |
| Trains: an express behind its locomotive, a Vande Bharat, a suburban train | An island platform under its canopy | Airliners and a jet bridge |

From `js/parts/transport.js`, for the stations, the rail bridges and the airports. Every part lies
along x, centred on the origin; turn it with `rotateY` to lay it another way.

| Part | What it is |
| --- | --- |
| `track(len, { ballast })` | Broad-gauge track: a ballast bed, concrete sleepers and two rails. The rail top is at `RAIL_TOP` (0.52 m); `ballast: false` leaves the bed out, for a bridge deck |
| `train(cars, { livery, loco })` | A train standing on the rail top. `livery`: `'blue'` (mail and express), `'red'` (Rajdhani), `'green'`, `'emu'` (suburban), `'vande'` or `'orange'` (Vande Bharat, a raked nose at each end). A hauled train has an electric locomotive at its +x end |
| `overhead(len, { span, side })` | Masts, cantilevers and the two wires of the overhead line |
| `platform(len, w, { h, canopy })` | An island platform with yellow edge lines, under a butterfly canopy on a row of columns |
| `airliner({ size, tail, body, belly })` | An airliner on its wheels, nose to +x: `'narrow'` (37.6 m long) or `'wide'` (57 m), in an airline's colours |
| `jetBridge(len, { h })` | A boarding bridge from a rotunda at the origin to its cab |

```js
// A Rajdhani at a platform, under the wires.
g.add(at(track(300), 0, 0, 7), at(train(10, { livery: 'red' }), 0, RAIL_TOP, 7), at(overhead(300), 0, 0, 7), platform(280, 9));
```

## Animals

| ![Nandi](../img/nandi.jpg) | ![Elephants, plain and dressed](../img/elephants.jpg) | ![Horse and lion](../img/horse-lion.jpg) |
| :---: | :---: | :---: |
| Nandi | Elephants, plain and dressed | Horse and lion |
| ![Deer](../img/deer.jpg) | ![Yaks and camels](../img/yaks-camels.jpg) | ![Lion Capital, lion and tiger](../img/statue-lions.jpg) |
| Deer | Yaks and camels | The Lion Capital; a couchant lion and tiger |

From `js/parts/animals.js`. The larger animals are sculpted as one continuous skin and meshed in
the browser, so they are heavier than the rest of the kit.

| Part | What it is |
| --- | --- |
| `nandi(material, scale)` | The seated bull before a Shiva temple: garland of bells and beads, a saddle blanket with its border, anklets; its head meshed finer |
| `elephant(material, scale)` | A standing elephant, in stone or bronze: wrinkled trunk, rimmed ears, toenails; its head and trunk meshed finer on desktops |
| `rideElephant(material, scale, { cloth, trim, howdah })` | A dressed elephant: on desktops its cloth, border, painted forehead and (on a temple elephant) the gold nettipattam are cast on its skin, the bell rope laid round the neck; and a howdah |
| `elephant(material, s, { coarse, raised })` (raised) | An elephant with its trunk lifted high over its head, as either side of Gajalakshmi |
| `couchant(material, { tiger })` | The lion (or tiger) lying on a gate pier, forelegs stretched out and head raised, as on the piers of Victoria Terminus; the lion with his mane, the tiger striped |
| `horse(material, { coarse, prance })` | A war horse in harness, after Konark's: muscled shoulders and quarters, jointed legs and hooves, a carved mane; bridle, plume, breast collar with bells and a bordered saddle cloth; its head and neck meshed finer on desktops. `coarse` for the ponies at Kedarnath; `prance` for the equestrian statue of Shivaji, the left foreleg raised high and no plume |
| `lion(scale, material)` | A seated lion at a temple gate: a mane of curls in rows, a heavy brow, bulging eyes, fangs and tongue, toes and claws, a collar and bell, the tail curled up to its tuft; a large one's head meshed finer on desktops |
| `deer(spots)` | The deer of Sarnath and Sikandra |
| `yaks(spots)` | Yaks, in the mountains |
| `camels(spots, { cloths })` | Camels in saddle cloths, in the Thar |
| `lionCapital(material, scale)` | The Lion Capital of Ashoka: four lions back to back on the abacus with its wheels, over the lotus bell |
| `ashokanPillar(material, { shaft })`, `kanglaSha({ m, plinth, h })` | The single-lion pillar of Vaishali and the dragon-headed guardian of Kangla: see [Architecture: Sculpture](architecture.md#sculpture) |

## Hills and mountains

| ![Height-field hill](../img/terrain.jpg) | ![Ring of mountains](../img/mountains.jpg) |   |
| :---: | :---: | :---: |
| Height-field hill | Ring of mountains |   |

| ![Boulder hills](../img/boulder-hills.jpg) | ![Cold desert](../img/cold-desert.jpg) | ![Shore](../img/shore.jpg) |
| :---: | :---: | :---: |
| Boulder hills | Cold desert with a braided river | Shore with surf |

| ![Dunes](../img/dunes.jpg) | ![High Himalaya](../img/himalaya.jpg) | ![Aravalli ridges](../img/aravalli.jpg) |
| :---: | :---: | :---: |
| Desert dunes | High Himalaya with a glacier | Aravalli ridges |

| ![River flat and sandbanks](../img/river-flat.jpg) | ![Paddy and canal](../img/paddy.jpg) |   |
| :---: | :---: | :---: |
| River sand flat and sandbanks | Paddy fields and a canal |   |

From `js/parts/terrain.js`: ground as one height-field mesh, in place of cones and domes. A
monument on a hill writes a height function (`hillY(x, z)`, `ridge(x, z)`), passes it to
`heightField`, and stands its walls and trees on the same function, so nothing floats or sinks.

The mesh only gives the shape. Its look comes from the `terrain` surface (`js/surface.js`), which
decides at every pixel, from the slope and the height, whether the ground is rock or cover: rock
on steep ground and in outcrops, lying in dipping beds of the site's three rock colours under the
rock photo, with joints and cracks; grass, forest floor or sand elsewhere, in greener and drier
patches; scree where the two meet; snow above the snow line. A coarse grid therefore still draws
a sharp, ragged rock line.

Rules for a building on a hill:

- Level the ground only under what stands on it (a knoll's top, a terrace, the inside of a wall),
  and let it break away from there; do not flatten a whole summit.
- Carry walls, towers and plinths several metres down into the ground, so the slope buries their
  foot and no shelf shows.
- A cliff or cut rock face wears `terrainMaterial` with the hill's own colours, so the face and the
  land are one thing (Ajanta).

| Part | What it is |
| --- | --- |
| `heightField(w, d, n, fn, { rock, cover, steep, band, snow, dense })` | Ground shaped by a height function: rock where it is steep, scrub or grass where it is not. `dense: [x, z, power]` draws the grid in towards a point, for fine ground at the monument in a field kilometres wide |
| `terrainMaterial({ rock, cover, steep, band, snow })` | The terrain surface as a material for any mesh: a cliff's wall, a quarried face |
| `mountainRing({ inner, outer, h, snow })` | A ring of mountains round a valley, snow above `snow` metres |
| `COUNTRY.boulder`, `COUNTRY.coldDesert`, `COUNTRY.shore` | Colours for a kind of country, to spread into `heightField` or `mountainRing`: Hampi's tawny granite, the bare banded mountains of Ladakh and Spiti, a sandy shore |
| `COUNTRY.dunes`, `COUNTRY.himalaya`, `COUNTRY.aravalli` | More colour sets: the open sand of the Thar (no rock, wind ripples), the grey walls and alpine turf of the high Himalaya, the dry quartzite ridges of the Aravallis |
| `dunes(x, z, { h, len, wind })` | A height to add to a site's own: long dune crests across the wind, a gentle back and a steep slip face to each |
| `ridges(x, z, { h, gap, strike })` | A height to add to a site's own: long parallel hills, one behind another, as the Aravallis run |
| `mountainRing({ ..., sharp })` | `sharp` (0 to 1) draws a ring's crests up into the peaks of the high Himalaya |
| `glacier(pts, { width })` | A tongue of ice down a valley with stripes of dark moraine, ending in a snout |
| `riverFlat(w, z0, { side, level, inland })`, `sandbanks(spots)` | The far bank of a great river: the wide flat of sand and silt it leaves at low water, and low shoals in the stream (`COUNTRY.riverbank`) |
| `paddy(w, d, { cell, seed })` | A block of wet rice fields between earth bunds: some flooded, some young, some full green, some ripening |
| `canal(pts, { width })` | A canal or backwater channel between two low banks |
| `tors(x, z, { cell, h })` | A height to add to a site's own: the ground heaved into whalebacks of bare rock, as granite country is |
| `boulders(spots, { color, heap, squat })` | Heaps of rounded boulders at `[x, z, radius, ground]`, lesser ones leaning on each great one and some with one balanced on top; dark and squat, the wave-worn rocks of a shore |
| `braidedRiver(pts, { width, n })`, `ribbon(pts, w, y, m)` | A river parting and joining in channels over a bed of gravel, as the Indus and the Spiti run; and the strip it is made of |
| `beach(w, z0, { side, level, sea })`, `surf(shoreEdge(w, z0))` | A strand along a straight coast: sand running out under the sea along a wandering edge, wet where the waves reach, and lines of foam beyond |
| `rough`, `smooth`, `fbm`, `ridged` | Noise helpers for writing a height function |

Rocks, hills and tree crowns blocked out in the monuments' own files are rebuilt smoother and
sculpted with noise when the monument loads (`js/naturalize.js`).

## Adding a new part

1. Build the shape once, as a geometry of unit size.
2. Place it with `copies(geometry, material, places)`, where each place is
   `[x, y, z, scale, turn]`.
3. Give it a plain form cheap enough for phones, and keep heavier detail behind `!detail.low`.
4. Run `node check-budgets.mjs <id>` from `tools/` on a monument that uses it.

## A clear line of sight

The Front, Right, Back and Left views stand several times as far off as the home view, outside the woods and houses
that ring a site. What would hide the monument from there draws down out of the way (`js/parts/sight.js`), and returns as
the camera comes back in. Houses, traffic and trees that
a site's builder set close round it are taken out for these four views (`clearFront` in `js/main.js`) and put back for the
next. The shadow of what has stepped aside stays on the ground.
