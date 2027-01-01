# Model checks

Headless checks for the monuments, run from this folder. They build each model in Chromium exactly as
the site's modules do, with three.js taken from `node_modules` instead of the CDN; nothing is written
to the repository.

```bash
npm install
npx playwright install chromium   # once, if Playwright has no browser yet
```

| Command | What it checks |
| --- | --- |
| `node check-budgets.mjs [id ...] [--top N]` | Triangles at both detail levels against the budgets in `js/detail.js` (800k on desktops, a million for the monuments with statues, 300k on phones; `budgetFor`), counted before the trees are filled in. Exits 1 if any monument is over. |
| `node check-flicker.mjs [id ...] [--min m²] [--same]` | Faces that z-fight: two triangles of different materials in one plane, facing the same way, overlapping, with no depth offset, that can be seen. Lists each clash with its materials, the direction it faces and a point on it. Exits 1 if any is found. |
| `node check-heights.mjs [id ...]` | Each model's height against the real figure in its `refs` (`js/data.js`): up to 15% over (spires and flags) and 5% under. A building on a hill gives `refs.base`; `refs.top: 'rock'` compares the hill's height (the module's exported `H`). Exits 1 if any is out. |
| `node check-filters.mjs [--list]` | That every monument falls into at least one style group and one material group of the sidebar's filters (`js/filters.js`). Lists each group's size (and its monuments, with `--list`). Runs in Node, without a browser. Exits 1 if any monument is left out. |
| `node check-registry.mjs` | That the lists of monuments agree: every entry of `js/data.js` has a builder and a detail file named after its id, exporting the function it names, and `js/builders.js` (the film's list, kept by hand) imports the same builders. Runs in Node, without a browser. Exits 1 on any difference. |
| `node check-detail.mjs [id ...] [--top N] [--level high\|low] [--json file] [--against file]` | How finely each monument is modelled, coarsest first: triangles in the building, the area of its upright faces, triangles per m² of them, the size of an average piece of wall, and the share of wall in large plain faces (2 m² or more). A worklist, not a test. `--against detail-baseline.json` adds the change since the detail work began. |
| `node shoot-views.mjs [id ...] [--size WxH] [--view x,y,z] [--zoom z] [--target x,y,z] [--out dir]` | Renders each monument's home view to `tools/views/<id>.png` (git-ignored), to compare with reference photographs. The options override the builder's preset, to try a new one. |
| `node update-gallery.mjs` | Writes `monuments.md`: the state list in which each monument has its place, dates, style, material, a view link and one picture from `assets/views/<id>.png`. Generated whole from `js/data.js`. Runs in Node, without a browser. Exits 1 if a picture is missing. [`.github/workflows/screenshots.yml`](../.github/workflows/screenshots.yml) runs it after redrawing the monuments whose own files changed. |
| `node make-thumbs.mjs [id ...]` | Shrinks each home view in `assets/views/` to the small picture the map's tooltip shows: `assets/thumbs/<id>.jpg`, 320 × 180, about 10 KB. With no ids, every monument. The screenshot workflow runs it after it redraws a view. |
| `node changed-monuments.mjs <path> ...` | Which monuments a set of changed files belongs to (paths as arguments, or one per line on stdin): a monument's own builder and detail file name it; a shared part names none. The screenshot workflow uses it to redraw only what changed. Runs in Node, without a browser. |
| `node shoot-components.mjs [name ...] [--size WxH] [--out dir]` | Pictures of the shared parts, one each (a dome, a chhatri, a pillar, each group of trees, a boat…), into `img/<name>.jpg`, for the guides in `docs/`. Add an entry to `PARTS` in the script for a new shared part. Run it by hand when a shared part changes its look. |
| `node shoot-views.mjs --site [id ...] [--size WxH] [--night] [--back] [--level high\|low] [--out dir]` | Pictures from the site itself, with its shadows, surfaces, haze and trees: the home view (`<id>-site.png`), a close view (`<id>-site-close.png`) and, with `--back`, the opposite side. Shoot into `--out views/before` ahead of a change and `views/after` behind it. Slow: 20 to 60 seconds a monument. |
| `node probe-top.mjs id ...` | Lists the topmost meshes of each monument (top, bottom, width, colour, geometry), to find what makes a model too tall. |

With no ids, a check runs over all 250 monuments. `npm run check [-- id ...]` runs the registry, filter,
height, budget and flicker checks one after another and stops at the first that fails (about nine
minutes over all 250).

`node bake/bake-sculpture.mjs [name ...]` bakes the sculpture in `tools/bake/` into
`assets/sculpture/`: `adiyogi`, `shiva`, `naga` (and their `-low` versions for phones) and `carved`, the
shared figures; `trees` and `trees-low` go to `assets/trees/` and need EZ-Tree (see the script). Run it by hand after changing a file there; the two colossi take the longest.

`python3 pack-textures.py [slug ...]` fetches photo textures from Poly Haven into `assets/textures`
(the 1K diffuse map, and a 512 px map of the normals and roughness) and prints the average colour
and roughness that `js/textures.js` records for each set. It needs Pillow and network access to
`dl.polyhaven.org`.

Reading a flicker report: the site itself separates clashing faces at load (`separateCoplanar` and
`separateMerged` in `js/coplanar.js`), and the check runs the same passes, so it reports only what
those cannot fix (for example two parts of one merged mesh). The overlap is measured on bounding
boxes, so a large diagonal face can be over-counted. Look at a clash in the browser (the `near`
point) before fixing it. The usual fixes: lift an overlay 2 to 5 cm off its face, or stop a band 2 cm
short of the face above it.

`CHROME_PATH=/path/to/chrome` makes the checks use a browser already on the machine, where
Playwright's own cannot be downloaded.

`node check-anatomy.mjs [id ...] [--json file]` lists the components each monument has tagged for the
Anatomy view (the shared parts' own tags and the builder's), with how many of each, and the monuments
with none. A worklist, not a test: see [Views and Anatomy](../docs/anatomy.md).
