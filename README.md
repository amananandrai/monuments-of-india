# Monuments of India

[![Live site](https://img.shields.io/badge/live_site-vercel.app-000000?logo=vercel&logoColor=white)](https://monuments-of-india-nu.vercel.app)
[![MIT License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![three.js](https://img.shields.io/badge/three.js-0.160-000000?logo=threedotjs&logoColor=white)](https://threejs.org/)
![Monuments](https://img.shields.io/badge/monuments-250-b45309)

**Live site: https://monuments-of-india-nu.vercel.app**

250 Indian landmarks across 35 states and union territories, modelled in interactive 3D with
[three.js](https://threejs.org/). Every model is built in code at roughly real-world proportions,
from simple shapes, carved detail and sculpted figures: there are no scans and no bought or borrowed
models.

| ![Taj Mahal](assets/views/taj-mahal.png) | ![Meenakshi Temple](assets/views/meenakshi-temple.png) | ![Golden Temple](assets/views/golden-temple.png) |
| :---: | :---: | :---: |
| [Taj Mahal](https://monuments-of-india-nu.vercel.app/#taj-mahal) | [Meenakshi Temple](https://monuments-of-india-nu.vercel.app/#meenakshi-temple) | [Golden Temple](https://monuments-of-india-nu.vercel.app/#golden-temple) |

All 250, state by state, with a picture of each: **[States and monuments](monuments.md)**.

## Contents

- [Features](#features)
- [Using the site](#using-the-site)
- [Historical Atlas of India](#historical-atlas-of-india)
- [Technology](#technology)
- [Project structure](#project-structure)
- [Documentation](#documentation)
- [Components at a glance](#components-at-a-glance)
- [Run locally](#run-locally)
- [Checks](#checks)
- [Video](#video)
- [Deploy](#deploy)
- [Credits](#credits)
- [License](#license)

## Features

- **Thirteen monuments rebuilt in a lifelike manner**, with carved bands, weathered blocks and statues: the
  Taj Mahal, Red Fort, Charminar, India Gate, Gateway of India, Victoria Memorial, Nageshwar, Sanchi, Lepakshi, Vittala,
  Pattadakal, Bhimashankar and Adiyogi. See [The rebuilt monuments](docs/rebuilt.md).
- **250 monuments in 3D**, across 35 states and union territories: temples, gurdwaras, churches,
  mosques, synagogues, Harappan cities, forts and palaces, tombs and memorials, bridges, railway stations, airports and civic buildings, each at roughly its real proportions.
- **Built in code.** Every model is assembled from shared parts (domes, kiosks, pillars, arches,
  temple towers) and sculpted figures. No scans, and no models made elsewhere.
- **A map of India to start from**, with a pin for every monument, a list by state, a search box,
  and filters by architectural style and by main material.
- **Each monument in its setting:** a sky with clouds, the trees of its region in leaf, water that reflects it, towns, boats,
  flags, lamps and animals, on land that runs out to woods or a city's roofs.
  Every monument is listed by where it stands (`js/places.js`): 27 in old cities, 38 in modern ones, 50 in the green
  parts of cities, 43 in small towns, 8 in hill towns and 84 in open country. Jodhpur's houses are blue, Jaipur's
  pink, Jaisalmer's golden.
- **Day and night.** At night floodlights and festival lights come on and stars fill the sky.
- **Stone that looks like stone:** masonry joints, marble veining, weathering, carved friezes and
  pierced screens are drawn by the surface shader, over photo textures of real stone. Each monument is as weathered as its
  age. Roofs show their sheets, tiles, ridge caps and stains.
- **Carving and inlay.** More than a hundred monuments have bands carved in the manner of their tradition: elephants, dancers
  and lotus petals on temples, flowers and nets on mosques and tombs, where no figures are carved. Akbar's Tomb and the mosque in the Purana Qila are
  inlaid with coloured stone.
- **Pools and fountains** lie below their rims, and the larger ones reflect the building.
- **Camera views.** Front, back, sides, a corner and a plan from above for every monument (trees and houses in front step
  aside), and
  on all 250 of them views placed by hand: through India Gate's arch, along the roadway of the Howrah
  Bridge, the Red Fort's Lahori Gate, Amber from Maota Lake, the City Palace from Lake Pichola,
  Konark's chariot wheels, the face of the Statue of Unity.
- **Anatomy.** The components of a monument tinted, labelled on the model and explained, on all
  250: the garbhagriha, mandapas and shikhara of a temple, the ramparts, bastions and
  palaces of a fort, the nave and tower of a church, the prayer hall of a mosque, down to niches,
  chhatris and kalashas. The Taj Mahal and the Qutub Minar have notes on each of their own, and 77
  more monuments name their main parts: Konark's Jagamohana, Agra Fort's Musamman Burj.
- **A plaque for every monument:** place, dates, style, material and a few facts.
- **Works on phones.** Lighter models and a layout that folds the list and the plaque round the
  3D view. If a device runs out of graphics memory, the page opens the same monument again with the lighter model.
- **Direct links.** Every monument has its own address, such as
  [`#taj-mahal`](https://monuments-of-india-nu.vercel.app/#taj-mahal).

## Using the site

- **Map:** the site opens on a map of India with a pin for every monument, coloured by kind
  (temples and shrines, forts and palaces, tombs and memorials, civic and engineering). Numbered pins
  group monuments that sit close together and zoom in when selected.
- **List and search:** the sidebar lists every monument by state, with a search box. On a phone it
  becomes a strip you swipe along under the model.
- **Filters:** chips under the search box narrow the list and the map's pins by architectural style
  and by main material; the two combine, with the search too. Every monument belongs to at least
  one group of each, and some to more than one (Amber Fort is Rajput and Indo-Islamic; the Taj
  Mahal is marble and sandstone). Hover over a chip to see how many monuments it holds. The groups
  are defined in `js/filters.js`:
  - **Style:** Dravidian & Vesara, Nagara (with its regional forms: Chandela, Kalinga, Bhumija,
    Maru-Gurjara and Jain), Buddhist, Indo-Islamic, Rajput, Indo-Saracenic, Colonial & European,
    Modern, and Regional & mixed (Sikh, the Himalayan pagoda, Keladi, Gommateshwara, the brick
    temples of Bengal, Ahom Assam, Ladakh, the Karkota temples of Kashmir, the Maratha wada, the
    Bundela palaces, the Harappan cities, the Parsi fire temple, Meitei Manipur, the Khasi root
    bridges, Elephanta and the buildings that mix traditions).
  - **Material:** sandstone, marble, granite, basalt, laterite, brick & lime, other stone
    (khondalite, soapstone, limestone and local stone), timber, and steel & concrete.
- **3D view:** drag to orbit, scroll or pinch to zoom, and use ← → to move between monuments. The
  plaque gives the place, dates, style and a few facts; on a phone it folds into a bar under the model.
- **Views:** the chips at the foot of the 3D view (or the keys 1 to 9) move the camera to the
  classic view, the four elevations, a corner view and a plan from above, and on some monuments to
  close-ups and an eye-level view. Reset view returns to the classic one.
- **Anatomy:** the Anatomy button tints and labels the monument's components and lists them in a
  panel. Pick one in the panel, by its label or on the model to see it alone, fly to it and read
  what it is. A component has its own address, such as
  [`#taj-mahal/dome`](https://monuments-of-india-nu.vercel.app/#taj-mahal/dome). Escape steps back.
- **Guided tour:** Take the tour, in the Anatomy panel, flies the camera from one main component
  to the next, each highlighted with its note open, pausing eight seconds at each. Step with the
  buttons or ← and →, pause with the space bar or by taking hold of the model.
  [`#taj-mahal/tour`](https://monuments-of-india-nu.vercel.app/#taj-mahal/tour) opens on it.
- **Day and night:** the scene follows your device's dark mode until you press the Night button, then
  remembers your choice. At night, floodlights and festival lights come on and stars fill the sky.
- **Links:** open any monument directly with its hash, for example
  [`#taj-mahal`](https://monuments-of-india-nu.vercel.app/#taj-mahal).

## Historical Atlas of India

The eras on a map now have a site of their own: the [Historical Atlas of India](https://historical-atlas-of-india.vercel.app)
([repository](https://github.com/amananandrai/historical-atlas-of-india)), a map of the subcontinent
with a year slider from the Indus cities to the Republic. Each monument's plaque here links to its
year there, and the atlas pins every monument, linking back to its 3D model. The atlas reads each
monument's `year` from `js/data.js`.

## Technology

- **[three.js](https://threejs.org/) 0.160**, loaded from a CDN, with its post-processing passes
  (ambient occlusion, bloom, antialiasing).
- **A static site with no build step:** `index.html`, `css/style.css` and ES modules in `js/`.
- **One file per monument** in `js/monuments/`, and one for its finer detail and setting in
  `js/details/`, both named after the monument's id in `js/data.js`. A monument's code is fetched
  only when it is opened.
- **Shared parts** in `js/helpers.js` and `js/parts/`.
- **Procedural surfaces** in `js/surface.js`, generated in the shader from world position, with
  CC0 photo textures and their normal and roughness maps over them (`js/textures.js`).
- **Sculpted figures:** statues and temple animals are grown from signed distance fields and
  meshed in the browser (`js/sdf.js`) or, where that would take too long, baked beforehand into
  `assets/sculpture/` (`tools/bake/`), from the 182 m Statue of Unity to the
  Adiyogi bust and Ramanuja of the Statue of Equality.
- **Triangle budgets** for each monument (`js/detail.js`): 800,000 on desktops, 1,000,000 for the
  thirteen with large sculpted figures, 1,200,000 for the pillared halls of Vittala, and 300,000 on phones. Trees and ground cover are planted
  only up to 650,000, so the rest goes to the architecture and the statues. Repeated parts are
  instanced.
- **Headless checks** in `tools/`, run with Node and Playwright.
- **Hosting:** Vercel. **Video:** a [HyperFrames](https://hyperframes.heygen.com) project in `video/`.

## Project structure

```text
index.html, css/style.css   the page and its styling
js/main.js                  the app: scene, loading, camera, list, plaque
js/data.js                  the 250 monuments: facts, and how to load each
js/helpers.js, js/parts/    the shared kit every monument is built from
js/monuments/<id>.js        one file per monument: the masses
js/details/<id>.js          one file per monument: finer architecture and the setting
js/views.js                 camera views: elevations, plan, close-ups, and flights between them
js/anatomy.js, anatomy-ui.js, glossary.js   a monument's named components: tagging, labels, terms
js/real/                    the kit of the thirteen rebuilt monuments
js/places.js                which monuments stand in a city, a town or open country
js/carving.js, pools.js     carved bands and inlay; water set below the rim of its basin
js/safe.js                  keeps one bad pixel from blacking out the screen
js/surface.js, sdf.js, …    drawn surfaces, sculpting, and the passes run on a built model
assets/views, textures      a picture of each monument; CC0 photo textures
assets/sculpture            statues and carved figures baked from tools/bake
assets/real                 carved bands, stone and sculpture of the rebuilt monuments
assets/ground               photographs of turf and soil, full size and small
assets/trees                leaves, bark and the baked trees
assets/thumbs               the same pictures, small, for the map's tooltip
docs/, img/                 the guides, and a picture of every shared part
monuments.md                all 250 monuments by state (generated)
tools/                      headless checks and picture tools
video/                      the film
```

## Documentation

The guides below are also published as a searchable site on GitHub Pages:
**https://amananandrai.github.io/monuments-of-india/** (built from `docs/` by
`.github/workflows/pages.yml`).

| Page | What it covers |
| --- | --- |
| [States and monuments](monuments.md) | All 250 monuments by state: place, dates, style, material, a link to the 3D view and a picture of each |
| [Project structure](docs/project-structure.md) | Every file and folder, how the code is layered, a monument's entry in `js/data.js`, how to add a monument, conventions and automation |
| [Components](docs/components.md) | Every shared part and every statue in pictures, on one page |
| [Architecture](docs/architecture.md) | The parts the buildings are made of: domes, kiosks, pillars, arches, walls, roofs, ornament and surfaces, then by tradition: temples, Mughal, forts, churches and colonial buildings, Tibetan monasteries, gurdwaras, and the early and regional styles. What each takes and where it lives |
| [The setting](docs/setting.md) | What stands round them: the 21 kinds of tree, shrubs, lamps, flags, boats, stalls, towns and cities, traffic, trains, aircraft, animals, hills and mountains |
| [Views and Anatomy](docs/anatomy.md) | The camera views every monument has and how a builder adds its own; how components are tagged, the glossary of terms, and the coverage check |
| [How it is drawn](docs/how-it-is-drawn.md) | What happens when a monument is opened; surfaces, water, landscape, sculpture, lighting, the camera, budgets, and what differs on phones |
| [The rebuilt monuments](docs/rebuilt.md) | The thirteen lifelike monuments: which they are, how they are made, and how to bring over another |
| [Model checks](tools/README.md) | The headless checks and picture tools in `tools/` |
| [Video](video/README.md) | Rendering the film, which covers the first 101 monuments |

## Components at a glance

A few of the shared parts. All 179 pictures, statues included, are in [Components](docs/components.md).

| ![Onion dome](img/onion-dome.jpg) | ![Chhatri](img/chhatri.jpg) | ![Carved pillars](img/carved-pillar.jpg) |
| :---: | :---: | :---: |
| [Domes](docs/architecture.md#domes) | [Kiosks](docs/architecture.md#kiosks-and-turrets) | [Pillars](docs/architecture.md#pillars-and-columns) |
| ![Iwan](img/iwan.jpg) | ![Gopuram](img/gopuram.jpg) | ![Fort gate](img/fort-gate.jpg) |
| [Mughal](docs/architecture.md#mughal-and-indo-islamic) | [Temples](docs/architecture.md#temples) | [Forts](docs/architecture.md#forts) |
| ![Gothic portal](img/gothic-door.jpg) | ![Tibetan assembly hall](img/tibetan-hall.jpg) | ![Gurdwara dome](img/sikh-dome.jpg) |
| [Churches and colonial](docs/architecture.md#churches-and-colonial-buildings) | [Monasteries](docs/architecture.md#tibetan-monasteries) | [Gurdwaras](docs/architecture.md#gurdwaras) |
| ![Adiyogi](img/statue-adiyogi.jpg) | ![Ramanuja](img/statue-ramanuja.jpg) | ![Netaji](img/statue-netaji.jpg) |
| [Adiyogi](docs/components.md#statues) | [Ramanuja, Statue of Equality](docs/components.md#statues) | [Netaji, India Gate](docs/components.md#statues) |
| ![Trees](img/trees-broadleaf.jpg) | ![Boats](img/boats.jpg) | ![Elephants](img/elephants.jpg) |
| [Trees](docs/setting.md#trees) | [Boats](docs/setting.md#boats) | [Animals](docs/setting.md#animals) |

## Run locally

It's a static site with no build step: `index.html`, `css/style.css` and ES modules in `js/`, one file
per monument in `js/monuments/` and one for its setting and finer detail in `js/details/`, with
three.js 0.160 loaded from a CDN. Serve the folder with any static server:

```bash
npx serve .
```

## Checks

`tools/` holds headless checks that build every model in Chromium as the site does: triangle
budgets, flicker, heights against `refs`, the filter groups, the Anatomy view's components, that the lists of monuments agree, and
renders of the home views and of the shared parts.

```bash
cd tools
npm install
npm run check          # registry, filters, heights, budgets and flicker, over all 250
```

See [`tools/README.md`](tools/README.md).

## Video

`video/` holds a [HyperFrames](https://hyperframes.heygen.com) project that renders an hour-long
documentary journey across India at 1920×1080, using the site's own models; it covers the first
101 monuments. For each monument it
plays a 3D map flight to its location, a drone orbit and close-ups of its domes, spires and pillars.
A narrator voiced by [Sarvam AI](https://www.sarvam.ai/) text-to-speech tells the story. See
[`video/README.md`](video/README.md) to render it.

## Deploy

Hosted on Vercel as a static site. Every push to `main` deploys to production.

## Credits

- **Photo textures** in `assets/textures` are from [Poly Haven](https://polyhaven.com) (CC0):
  marble_01, red_sandstone_wall, sandstone_blocks_08, plastered_stone_wall, plastered_wall_02,
  granite_wall, rock_face_03, coral_fort_wall_03, stone_brick_wall_001, rough_block_wall,
  concrete_wall_008 and weathered_brown_planks. `tools/pack-textures.py` fetches them and packs
  each one's normal and roughness maps into `<name>_nr.jpg`.
- **Trees** are grown with [EZ-Tree](https://github.com/dgreenheck/ez-tree) by Daniel Greenheck (MIT; its
  licence is in `assets/trees`). The leaf and bark pictures there, the turf and soil of `assets/ground`, the day sky, and the thirteen
  [rebuilt monuments](docs/rebuilt.md) with their kit (`js/real`, `assets/real`) come from
  [Indian Monuments](https://github.com/amananandrai/indian-monuments).
- **Map data:** state boundaries and India's outline come from
  [Natural Earth](https://www.naturalearthdata.com) (public domain), using its India point-of-view
  boundaries, simplified into `js/india-map.js`.
- **Narration voice:** [Sarvam AI](https://www.sarvam.ai/) Bulbul text-to-speech.
- **Fonts:** Rozha One and Hind on the site; the video adds Noto faces for each Indian script (all
  SIL Open Font License).

## License

The code is [MIT](LICENSE). Textures, map data and fonts keep the licenses named under Credits, above.
