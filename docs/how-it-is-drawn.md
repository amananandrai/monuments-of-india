# How it is drawn

How the site turns code into stone, light and landscape: what happens when a monument is opened,
how its surfaces, water, sculpture and setting are made, and what changes between desktops and
phones.

[README](../README.md) · [Architecture](architecture.md) · [The setting](setting.md) · [Components](components.md) · [Project structure](project-structure.md) · [States and monuments](../monuments.md)

## Contents

- [From a click to a picture](#from-a-click-to-a-picture)
- [Stone, brick and earth](#stone-brick-and-earth) · [Water](#water) · [Landscape and sky](#landscape-and-sky)
- [Sculpture](#sculpture) · [Fine detail and entrances](#fine-detail-and-entrances) · [The setting](#the-setting)
- [Light, day and night](#light-day-and-night) · [The camera](#the-camera)
- [Budgets and loading](#budgets-and-loading) · [No black screens](#no-black-screens) · [No flicker](#no-flicker) · [Desktops and phones](#desktops-and-phones)

## From a click to a picture

The map needs only the list of monuments (`js/data.js`). When a monument is opened, `js/main.js`
runs these steps, showing each one in the loading bar:

| Step | What happens | Where |
| --- | --- | --- |
| Fetch | The monument's two modules are imported, and whichever shared parts they use | `load()` in `js/data.js` |
| Build | The builder runs and returns `{ group, focus, view, … }` | `js/monuments/<id>.js`, `js/details/<id>.js` |
| Plant | On desktops: grass tufts and stones on open ground. Everywhere: real trees and leafy shrubs in place of the plain ones | `scatterGround` in `js/parts/realism.js`, `growTrees` in `js/parts/foliage.js` |
| Colour | Rocks, hills and tree crowns are rebuilt smoother and sculpted with noise | `js/naturalize.js` |
| Depth | Faces that share a plane are given depth offsets | `js/coplanar.js` |
| Land | Lawns and pavements fade into the open land; seas and long rivers run to the horizon | `js/landscape.js` |
| Frame | The box the home view frames is measured: the building, not its gardens | `js/framing.js` |
| Pools | Each pool, tank and basin is measured, so that its water can be drawn below the rim | `js/pools.js` |
| Batch | A model of very many parts (`batch: true`) is merged into a few draw calls | `js/batch.js` |
| Carve | Carvings and inlay are laid on bands and panels, by the monument's tradition | `js/carving.js` |

The built model is cached. Only the last few opened are kept (four on desktops, two on phones);
an older one is freed and rebuilt if opened again.

## Stone, brick and earth

Surfaces are generated in the shader from world position (`js/surface.js`): masonry with block
joints, marble veining, brick courses, rock, earth, paving, carved friezes, incised names, pierced
jali screens and glazed tiles, each with bump, weathering (grime and damp at the foot of walls,
rain streaks, patches of soot and age) and a slight per-piece tint. Nothing depends on how a
model's geometry was built, so a 1 m block is the same size everywhere.

Most stones also carry CC0 photo detail (`js/textures.js`), projected triplanar and tinted to
each model's own colour, with the photo's normal and roughness maps on desktops, so the stone
catches the light as a rough surface. There are ten sets, and a pitted `skin` that dressed stone shares: marble, sandstone, plaster, granite,
rock, laterite, blocks, rubble, concrete and timber. Each is fetched the first time a monument
that uses it is opened.

Special surfaces cost no triangles either: bronze cast in plates (the Statue of Unity), granite
blocks whose joints show (Thiruvalluvar), sheet copper with verdigris, gilded sheet, thin
terracotta brick and moulded plaques, the fish-scale bed of a Mughal cascade, and the marble
cladding of the Lotus Temple. They are listed in [Architecture: Surfaces](architecture.md#surfaces).

**Dressed stone, as on the rebuilt monuments.** Courses are 46 cm deep and each has stones of its own length; rubble
is smaller and uneven, floors are broad flags, and marble is laid in thin-jointed slabs with veins that wander through
each (`sStones` in `js/surface.js`). Every stone has its own colour and sits a hair out of true. The photographs of
walls show their own joints, which would cross the ones drawn here, so dressed stone takes only the pits of one
jointless photograph, laid at two sizes (`photoOf`, and `skin` in `js/textures.js`). Near-white walls are smoother,
red sandstone is browner with age, and old plaster yellows and flakes. It is all shading: no triangles are added.

**Carved bands.** `js/carving.js` runs over a finished monument and finds its level, upright, band-shaped faces. Some
mouldings, and every face cut with the `'frieze'` or `'reliefs'` surface, get one of fourteen carvings baked for the
rebuilt monuments (elephants, dancers, scrolls, lotus petals, flowers, nets). On desktops the shader looks into the
carving at an angle (parallax), so figures stand out from the stone behind; phones get the light and shade without it.
`PLANS` says what each tradition carves: no figures on mosques, tombs or gurdwaras, and nothing on ramparts, hill
shrines or modern buildings. Only a vertex attribute is added (`rel`), never a triangle.

**Inlay.** `inlaid(stone, 'stars')` (also `'vine'`, `'cartouche'`, `'chevron'` and `'lines'`) lets coloured stones into a face, from the
strip baked for the rebuilt Mughal monuments; `iwan(…, { inlay })` fills its frame with them. Akbar's Tomb and the
mosque in the Purana Qila have it, as the real ones do.

| ![Modhera: wheels carved on the foot of a pillar](../img/carved-bands.jpg) | ![Akbar's Tomb: the inlaid gateway](../img/inlay-gateway.jpg) |
| --- | --- |
| Carved bands at Modhera | Inlay on the gateway of Akbar's Tomb |

**Domes** given by a few points are drawn with two more rings between each two (`rounded` in `js/helpers.js`, full detail
only), so their outline is a curve. **Flat roofs and terraces** of pale stone are greyed by dust and rain, the more the older.

**Pierced screens** (`jali`) have their holes cut right through while a pixel is under 7.5 cm of the wall. Further off, where
holes would shimmer, the screen is darkened by the two fifths of it that is open. **Blind arches** have a plain dark back
(`M.recess`) with no courses of stone in it, so they read as shadow and not as a walled-up window.

**Weathered stone.** Blocks are each their own colour, with worn edges; black crust lies on ledges and runs down
from them, heavier high up and not under the eaves; lichen grows on what faces the sky, and damp at the foot.
How much of it there is follows the monument's `year`, or a figure of its own where it has been washed, painted
or rebuilt since (`js/weather.js`). Marble takes little of it, and a building of the last few decades hardly any. A
stone cut in one piece (a wheel, a statue) should use `carved(m, 'carved')`, which draws no joints.

## Water

Seas, rivers, lakes and pools have their own colours and moving ripples (`M.sea`, `M.river`,
`M.lake`, `M.water`). On desktops the largest sheet of water reflects the monument: the scene is
drawn once more from a mirrored camera into a texture that the water's shader reads.

**Pools and basins.** `js/pools.js` measures each pool, tank and fountain basin; the shader then draws its water below the
rim, with the inner wall beyond the near edge, the rim's shadow, and the building reflected (on desktops, a second
drawing of the scene, and only for water of more than 60 square metres).

## Landscape and sky

**Ground.** Lawns, earth and the open land keep the colour their builder gave them and take their grain from
two photographs, turf and bare soil (`sEarth` in `js/surface.js`): greener and drier patches, worn soil,
drifts of dry grass on sandy land. Lawns are trodden to soil along their edges, and soil and tufts creep
over the edges of pavements (`worn`, set in `js/landscape.js`). It is all in the shader: no blades of grass
are modelled, so it costs no triangles.

**Daylight.** The sun lamp and the sky keep the strengths they have beside one another in nature, and both are
exposed as a camera would for sunlit stone (`drawSky` in `js/main.js`). The picture is toned with AgX, then
given a photograph's contrast and colour. Night keeps its own, gentler toning.

By day, a panorama of sunlight scattered by air and haze with cumulus clouds, worked out ray by ray on
the graphics card and drawn once for each monument (`js/sky.js`), each with clouds of its own; it also
lights the scene, colours the haze and is mirrored in water. By night, stars. Distant hills line both. The land
runs out to the horizon. Each monument's lawns and pavements fade into it at their open edges, and
seas and long rivers carry on to the horizon (`js/landscape.js`). Where a site's outer ground is
natural (a lawn, a meadow, a forested or rocky hill), the open land round it takes that colour
(`siteLand`), so a green site does not end on a sandy plain; paved and sandy sites keep the sandy
land. Woods and scattered trees stand on that land out to where the haze closes in (`plantHorizon` in
`js/parts/foliage.js`), each a picture of a tree, two triangles, with a soft shade of two more: see
[The setting: Trees](setting.md#trees). Round a monument in a city, houses take their place
(`js/parts/skyline.js`, by the list in `js/places.js`). A haze in the horizon's colour thickens with distance, so far hills fade as they do in a
photograph.

Hills, ridges and mountain rings are single height-field meshes (`js/parts/terrain.js`), drawn by
the `terrain` surface, which chooses rock, cover, scree and snow at every pixel: see [The setting: Hills and mountains](setting.md#hills-and-mountains).

## Sculpture

The statues and temple animals are each sculpted as one continuous skin from a signed distance
field and meshed in the browser (`js/sdf.js`, `js/parts/figures.js`, `js/parts/animals.js`), so
limbs grow out of bodies as in a carving. Every statue is pictured in
[Components: Statues](components.md#statues).

- **How a figure is made.** A figure is a function giving the distance from any point to its
  surface, built from ellipsoids and tapered capsules joined with a smooth minimum. Surface nets
  turn it into a mesh once, and every copy shares it. Crevices are darkened and ridges rubbed pale
  in vertex colours baked from the same field.
- **Detail where it shows.** A head, a hand or a foot is meshed on its own grid, three to four
  times finer than the body's, inside an ellipsoid that crosses the neck or wrist without a seam.
  On desktops the life-size statues have heads on 3 mm cells and fists on 3.5 mm, and bodies fine
  enough for folds of cloth to hold. The caps that would close each part
  inside the body are dropped, which saves a tenth to a fifth of the triangles.
- **Baked sculpture.** What is too fine to mesh in a visitor's browser is meshed beforehand from the
  same kind of field, thinned, and kept in `assets/sculpture/` with its cavity shading and its
  paint at every vertex: the Adiyogi bust, the seated Shiva of Nageshwar, Lepakshi's Nagalinga, and
  one shared file (`carved.bin`, about 460 KB) of dancers, musicians, attendants, a seated Buddha or Jina, a
  standing leader, the stucco gods of the gopurams, yalis and the beasts of the friezes, each at
  two or three weights. `js/baked.js` reads them, `js/paint.js` paints them, and
  `node bake/bake-sculpture.mjs` in `tools/` makes them. Should the shared file not load, figures of
  plain shapes stand in.
- **Things laid on the skin.** Creepers, hems, curls, threads and leaves are moved onto the skin
  with `snap()` and `skinMatrix()` rather than placed by hand, so they never float.
- **Portraits.** The portrait statues get their sitters' features through options of one shared
  face: Patel's heavy brow and set mouth, Netaji's round face behind his spectacles, Shivaji's
  combed beard and upswept moustache.
- **The great statues.** Patel in dhoti, kurta and shawl (182 m, bronze plates); Bahubali with
  creepers up his legs and arms; Thiruvalluvar built of granite blocks; the seated Shiva of
  Nageshwar with his trishul, malas and cobra; the Adiyogi bust in black steel, 45 m across its shoulders; Ramanuja of the
  Statue of Equality, gilt, with joined hands and the tridandam.
- **Modern and colonial statues.** Netaji saluting under the canopy at India Gate; Shivaji on a
  prancing horse at the Gateway of India; Adi Shankaracharya at Kedarnath and the boy Shankara of
  the Statue of Oneness; the Victoria Memorial's Angel of Victory, Queen Victoria and allegories;
  Progress, Commerce and Agriculture on Victoria Terminus; Gajalakshmi on Mysore Palace.
- **Animals.** Nandis, elephants plain and dressed, Konark's war horses, temple lions, the Lion
  Capital, the couchant lion and tiger, the Kangla Sha.

Thirteen monuments whose subject is sculpture, or which carry it by the thousand, may build to a million triangles on desktops
(`STATUES` in `js/detail.js`) and spend the difference on their statues. On phones the great
statues are meshed on coarser cells and the colonial allegories are the light kit's robed figures.
A figure is meshed when its monument is first opened, behind the Loading notice, and kept for
the visit; nothing is meshed while the map shows, since meshing blocks the page.

## Fine detail and entrances

Every monument carries a second layer of architectural detail from `js/details/`: base mouldings,
image niches and amalakas on the temples; banded and slit bastions and jharokhas on the forts;
stacked iwans, inlaid stars and calligraphy on the Mughal tombs; capitals, balustrades and eaves
on the colonial buildings; pinnacles, rose windows and buttresses on the churches; the Dharma
wheel and victory banners on the monasteries. Sculpture is modelled rather than blocked in: carved
figures and elephants in the temple friezes and on the gopurams, kutas and shalas on the vimanas,
yali pillars at Hampi, Corinthian orders and statues on the colonial buildings.

Doors have depth. A doorway is a reveal cut through a surround, with frames stepped one inside
another, leaves standing open onto a dim room, a threshold and shade from above:

- temples: stepped frames with carved jambs, a lamp-lit sanctum, guardians, porches, and real
  passages through the gopurams (`js/parts/doorways.js`, `js/parts/temples.js`);
- Mughal, Nawabi, Qutb Shahi and Deccan buildings: iwans with half-domes and muqarnas, and arcades
  of real arched cells (`js/parts/mughal.js`);
- forts: passages through the gatehouses, with guard niches and leaves spiked against elephants
  (`js/parts/forts.js`);
- churches, colonial and Indo-Saracenic buildings: Gothic portals with crocketed gables, Baroque
  doors, porches of paired columns, sash and two-light windows (`js/parts/colonial.js`);
- monasteries: painted Tibetan doors in pillared porticoes (`js/parts/tibetan.js`).

The parts are shared, and merged or instanced into a few meshes per monument. They are all listed
in [Architecture](architecture.md).

## The setting

Each monument's detail file also adds what stands round it, from a shared kit
(`js/parts/realism.js`, [The setting](setting.md)):

- the trees and shrubs of its region, twenty-one kinds from one planter: neem, banyan, mango,
  ashoka, coconut palms, deodars and cypress avenues; jamun on Delhi's avenues, peepal at Bodh
  Gaya and Sarnath, chinar in Kashmir, poplar and willow in Ladakh, firs in the eastern Himalaya,
  teak and sal in the forests, tamarind in the south, casuarina on the coast, and the small dry
  trees of desert and scrub;
- flags and garlands: the tricolour, the Nishan Sahibs, saffron temple pennants, Tibetan prayer
  flags and marigold strings;
- heritage lamp posts (lit at night), fountains and the blue boards of the Archaeological Survey
  of India;
- boats, launches, ships and houseboats on the water, and stalls outside the temple gates;
- towns and city blocks round the urban sites;
- trains, platforms and airliners at the stations, rail bridges and airports;
- animals: temple elephants, the deer at Sarnath and Sikandra, yaks, camels and ponies.

The ceremonial lawns (India Gate, the Taj, the Victoria Memorial, the National War Memorial, both
Parliaments) stay mown; elsewhere low grass tufts and stones lie on the open ground.

There are no people. Motor traffic runs only on the bridges and on the city streets beside the
stations, airports and town churches, so the monument stays the subject. Everything is instanced,
so a garden of fifty trees costs a few draw calls.

## Light, day and night

One sun casts the shadows, drawn once per monument rather than every frame; a builder may set its
own sun direction. The scene follows the device's dark mode until the Night button is pressed, and
then remembers the choice. At night the sun becomes moonlight, floodlights and festival lights
come on (parts register their lamps with `nightState` in `js/helpers.js`), and stars fill the sky.

On desktops the picture passes through ambient occlusion (GTAO), bloom, four-sample antialiasing and a
gentle warm colour grade (three.js post-processing passes).

## The camera

The home view frames the monument as built (`js/framing.js`), not the lawns, plazas and water
round it. Most builders set the direction of that view (`view`), and some its distance (`zoom`)
and aim (`target`), so that a monument opens on the view of its best-known photograph: the Taj
Mahal down its garden, the Red Fort's Lahori Gate, Meenakshi's south gopuram, Hawa Mahal's street
front. Zooming out stops short of the hills and forests round a monument, so the camera never
enters them.

### Views

Beside the home view, a bar of chips (and the keys 1 to 9) offers every monument its four
elevations, a corner view and a plan from above (`js/views.js`), worked out from the same box. The
elevations and the plan are taken through a long lens from far off, so proportions read as in a
measured drawing; where a gate or a hill stands in the way the camera rises to see over it. The
camera swings round the monument on its way to a view instead of cutting through it. A builder can
add views of its own by returning `views`: the Taj Mahal's eye-level view from the pool and its
whole complex, the Qutub Minar from its foot.

### Anatomy

The Anatomy button tints each named component of the monument in its colour, labels it on the
model and lists it in a panel; choosing one tints it alone, flies to it and opens its note, and
the address names it (`#taj-mahal/dome`). The shared parts tag what they make (an onion dome is a
dome, a gopuram a gopuram), builders tag their main masses (a temple's sanctum and halls, a fort's
ramparts and palaces, a church's nave and tower), and the Taj Mahal and the Qutub Minar carry a
hand-written list with notes. Carved detail is merged by material, so a component's number is
written into its vertices before the merge and read by the surface shader. All 250
monuments have an Anatomy view. [Views and Anatomy](anatomy.md) has the tagging functions, the
glossary and the coverage check.

## Budgets and loading

- **Triangles.** Each monument stays under 800,000 triangles on desktops, 1,000,000 for the thirteen
  with large statues, and 300,000 on phones (`budgetFor` in `js/detail.js`). Trees and ground
  cover are planted only up to 650,000, so the rest goes to the architecture.
  `node tools/check-budgets.mjs` checks every model at both levels.
- **Draw calls.** Repeated parts are instanced and carved parts are merged by material. The twelve
  monuments of the most parts (Howrah Bridge, Meenakshi, the Red Fort, the Golden Temple and four
  gurdwaras, Ram Mandir, the Chenab bridge and the two airports) are merged again once built
  (`batch: true`, `js/batch.js`).
- **Code.** Each monument's code is fetched when it is first opened, and that of its neighbours in
  the list (and of whatever the pointer rests on) just before.
- **Heights.** 59 monuments carry their real height, with its source where known, in `refs` in
  `js/data.js`, and `node tools/check-heights.mjs` checks the models against it.

## No black screens

Where a surface has no direction (the very tip of a dome, a triangle without area) shading gives "not a number" on some
graphics cards, and the glow pass would spread one such pixel over the whole picture. `js/safe.js` gives every built-in
material a valid direction and a finite colour, and keeps anything else out of the glow. If a device takes the canvas
away for want of graphics memory, the page opens the same monument once more with the lighter models.

## No flicker

Faces that share a plane get depth offsets when a monument loads (`js/coplanar.js`:
`separateCoplanar`, and `separateMerged` for faces within one merged mesh), and curved walls and
cliffs are built as single continuous bands (`curvedBand`), so surfaces don't shimmer as the
camera moves. Nothing that runs towards the horizon is offset by its slope, which has no end there: some graphics cards
then draw a pale broken line across the trees. The ground sinks very slightly with distance instead, and wide flat
sheets take a fixed offset. `node tools/check-flicker.mjs` runs the same passes and reports what they cannot fix.

## Desktops and phones

| | Desktops and laptops | Phones |
| --- | --- | --- |
| Detail level (`js/detail.js`) | `high` | `low`: a touch screen under 600 px on its shorter side, or 2 GB of memory or less |
| Triangles a monument | up to 800,000 (1,000,000 with statues) | up to 300,000 |
| Trees and ground | real trees, the nearest in full, grass tufts and stones | lighter real trees, the distant ones as pictures, bare ground |
| Carving and statues | everything | the finest carving thinned, statues on coarser cells |
| Shadow map | 4096 | 2048 |
| Post-processing | ambient occlusion, bloom, four-sample antialiasing, colour grade | below 760 px wide, ambient occlusion and reflections are skipped |
| Photo textures | diffuse, normal and roughness maps | diffuse only |
| Built models kept | 4 | 2 |

Add `?detail=high` or `?detail=low` to the address to choose a level by hand.
