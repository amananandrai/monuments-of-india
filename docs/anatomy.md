# Views and Anatomy

Two things a visitor can do with a monument beyond orbiting it: look at it from set camera views,
and take it apart by name.

## Camera views

A bar of chips at the foot of the 3D view (and the keys 1 to 9) moves the camera:

| View | What it shows |
| --- | --- |
| Classic | The home view: the monument as its best-known photograph shows it |
| Front, Right, Back, Left | The four elevations, through a long lens from far off, so proportions read as in a measured drawing |
| Corner | A three-quarter view from above |
| Aerial | The plan, from straight overhead |

Every monument has these seven, worked out from the box its home view frames (`js/views.js`).
Trees, houses and traffic in front of the monument step aside for Front, Right, Back and Left, and come back with the
next view: see [The setting: A clear line of sight](setting.md#a-clear-line-of-sight). Where a gate, a wing or a hill stands in the way, the camera rises until it sees over
it. The camera swings round the monument on its way to a view; it does not cut through it.

Every monument adds four or so views of its own (`VIEWS` at the foot of the builder), placed by hand
and checked in a render: approaches at eye level, a dome, spire, gate or statue up close, a court
or a whole site from above. The Taj Mahal and the Qutub Minar have the fullest sets.

A view given by `pos` (a place to stand) clears its own sight line: the trees, lamps and traffic
close round the camera or in a wedge between it and the subject step aside while the view is
shown, and come back with the next view (`clearSight` in js/main.js). Walls, fences and houses
do not move, so a street-level view still has to be placed where they leave it clear.

A builder adds views of its own, or renames a standard one, by returning `views`:

```js
return { group, focus, view, views: [
  { id: 'back', name: 'Riverfront' },                                   // rename a standard view
  { id: 'eye', name: 'Eye level', pos: [0, 3.2, 228], target: [0, 31, 0] }, // a camera placed by hand
  { id: 'complex', name: 'Whole complex', az: 0, el: 36, box: [-155, 0, -50, 155, 75, 395] },
  { id: 'dome', name: 'Dome', part: 'dome', az: 0, el: 8 },              // a close-up of a component
] };
```

`az` is the direction the camera stands in, in degrees from +z towards +x; `el` its height above
the horizon. `subject: [x0, y0, z0, x1, y1, z1]` names the box the views frame where the home view
takes in more than the monument itself.

## Anatomy

The Anatomy button tints each named component of the monument in its own colour, labels it on the
model with a leader line and lists it in a panel. Choosing one (in the panel, by its label, or by
clicking it on the model) tints it alone, greys the rest, flies the camera to it and opens its
note. The address then names it, so `#taj-mahal/dome` links straight to the dome.

All 250 monuments have an Anatomy view, with eleven kinds of component each on average. The
bridges, air terminals and modern works have terms of their own (deck, truss, stay cable, tree
column, brise-soleil).
Components come from three places:

1. **The shared parts tag themselves.** An onion dome is a dome, a gopuram a gopuram, a chhatri a
   chhatri: `auto(fn, key)` at the foot of `js/helpers.js` and each file of `js/parts/`. A part
   the size of a building (a gopuram, a vimana, a portico) keeps its own parts as components
   (`{ keep: true }`), so the niches and kalashas on a gopuram are listed too; a small one built
   of others (a minaret capped by a chhatri) is one component.
2. **Builders tag their main masses.** The sanctum, halls and platform of a temple, the ramparts
   and palaces of a fort, the nave and tower of a church are plain boxes in the builder, so the
   builder names them: `f.add(part('mandapa', box(...), box(...)))`. Pieces that touch (the
   storeys of one tower) count as one component.
3. **A monument's own names.** A builder can return `parts`, a list giving components a name and
   a note of their own: Konark's hall is the Jagamohana, Agra Fort's tower the Musamman Burj.
   The panel lists these first, with the general term beside the name, then everything else
   under its general term. The Taj Mahal and the Qutub Minar name every component this way, with
   close-ups; 77 more monuments name their main ones (`NAMES` at the foot of the builder). To
   name one of several like components, tag it with a key of its own
   (`part('jagamohana', ...)`) and give that key a `kind` from the glossary in the list.

### The guided tour

Take the tour, at the head of the panel, goes through the monument's main components in the order
of the list: the camera flies to each, it is tinted alone and its note opens. It waits eight
seconds at each stop and goes on, unless the visitor's device asks for reduced motion, in which
case it waits to be stepped. Previous, Next and the ← and → keys step it by hand (and pause it);
the space bar or a drag on the model pauses it; Escape or End tour leaves it. Its stops are the
components the builder named, then the larger general ones, up to fourteen; small repeated parts
(mouldings, windows, niches) are left to the list. `#<id>/tour` in the address starts it.

### Tagging

From `js/anatomy.js`:

| Function | Use |
| --- | --- |
| `part(key, ...objects)` | The objects of one statement in a builder, as a component. Shared parts among them stay components of their own |
| `tag(object, key)` | Mark one object. Any default tags inside it give way; `{ keep: true }` keeps them |
| `tagged(key, ...objects)` | A group of objects as one component, replacing default tags inside |
| `join(object, key)` | Make an object part of a component without counting it as another one |
| `auto(fn, key)` | Wrap a shared part's maker so that what it returns is tagged by default |

`key` is an entry of `js/glossary.js`: the term, the word used for it in India, a definition and a
colour (161 kinds, from adhishthana to window). A builder's own `parts` list can give a component
another kind, name, note, colour, label anchor and close-up.

Carved detail is merged by material into a few meshes, so a component is rarely an object of its
own when it is drawn. Its number is written into its vertices before the merge (a byte per vertex),
and the surface shader tints by it; a marker object keeps its bounding box for the label and the
close-up. Nothing is added for a monument with no tags.

### Corrections

A shared part tags what it makes by its name in the kit, which is not always the right word on a
particular building. `js/anatomy-fixes.js` holds the corrections, found by reading the list
`check-anatomy` prints: a pot finial is a kalasha on a temple and a finial on the Gateway of India;
the pedimented surround is a framed opening, not a doorway, on colonial buildings, where it frames
windows as often; the wheel on the Supreme Court is the Ashoka Chakra. It also keeps the local word
to the tradition it belongs to, so a church's dome is not glossed as a gumbad. Two default tags
that come out as the same kind are listed as one entry.

### Checking

`node tools/check-anatomy.mjs [id ...]` builds each monument and lists its components with how
many of each, and the monuments with none. Nine have none: the four bridges, the two airport
terminals, the Capitol Complex, the living root bridge and the Kohima War Cemetery, which are
built of no shared part and tagged by no builder yet.

Labels follow the building block used, so on most monuments a general term stands where the
monument has a name of its own, and a default tag can be wrong for a particular monument. The list from `check-anatomy` is the place to review them.
