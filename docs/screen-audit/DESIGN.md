# Redesign: the model table

The user released the current look and asked for the best of several designers. Source of the design: OpenDesign
project "Home: the final design"; its `index.html` opens every page and state, light and dark.

## How it was chosen

| Direction            | Designer      | Idea                                                           |
| -------------------- | ------------- | -------------------------------------------------------------- |
| A "Open leaf"        | Astra         | White sheet; each door swing links the plan to a room schedule |
| B "Model table"      | Claude Opus   | The house is a model on a table under one sun                  |
| C "Dimension string" | Claude Sonnet | Every size is a dimension on the drawing you can type into     |

Two blind reviews without designer names: Astra ranked C first, Claude Sonnet ranked B first, and a look at
every rendered page in both themes confirmed B. **B is the base**, with these parts of the others:

- From C: a dimension for every room; door offset, width and remaining wall written and edited on the
  drawing; Find in the top bar, opened with `/`; keys on the 3D views; projects in an aligned grid.
- From A: the mark (an H whose crossbar is a wall with an open door); names that wrap instead of being cut;
  fields in named groups; delete kept away from Open; a plain list of rooms with areas.
- Left out: the red accent of A and C; C's idea of having no properties panel, because people look for one;
  A's room names outside the plan on leader lines.
- Changed in B after the reviews: fields and buttons looked like wireframes, trays changed width with each tab,
  New project was a blue slab, and the 3D view buttons were rendered pictures.

## The rules

1. **The drawing is the only ornament.** No bordered cards, icon badges, pills, uppercase labels or gradients.
2. **What is decided is card, timber and stone.** Floors and objects have the colour of what they are made of.
3. **Blue foam is the piece in your hand**: the selection, the thing being placed, the one next step on a
   page. Nothing else is blue.
4. **Black is the cut**: walls in section, and the chosen option in a control.
5. **One sun.** Hard shadows fall right and down, 0.22 m for each metre of height. Indoors everything is cut at
   1.2 m, the height of the plan.
6. Both themes for everything. Text 4.5:1, control parts 3:1, no text under 11 px, no target under 28 px.
7. Type: Archivo for the interface, National Park for names. Both are OFL-1.1 and ship with the app.

## Frame

- **Bar, 48 px**: mark, Projects, Design, Settings, then what the page needs.
- **Workspace**: left tray (floor plates, then Model, Build, Library), the drawing edge to edge, a 36 px strip under it,
  right tray (Selection, Issues, Assistant). Trays are 288 px for every tab, so the drawing never moves when a tab
  changes. Below 1180 px both become rails and one opens at a time.
- **Projects**: isometric models of the real houses, the open project largest.
- **Wording**: Assets → Library, checkpoint and snapshot → earlier version, review items → issues.

## Build order

| Slice                                                        | State |
| ------------------------------------------------------------ | ----- |
| Plan in real materials with one sun and blue selection       | done  |
| Isometric model of a house, from the same data as the plan   | done  |
| Foundation: tokens, fonts, icons, buttons and fields         | done  |
| Workspace frame: bar, trays, strip                           | done  |
| Panels: Model, Build, Library, Selection, Issues, Assistant  | open  |
| Editing and placing on the drawing, history with named steps | open  |
| Projects page and dialogs                                    | done  |
| Settings pages                                               | done  |
| Exported sheet drawn by the plan renderer (S07)              | done  |

## First slice: evidence

- Every floor has its material colour; tables, counters and cars no longer look like white boxes. Walls, posts,
  furniture and trees throw shadows that follow their real outline (an L-shaped sofa throws an L).
- Shadows of one layer are one path, so they never add up to a darker patch, and each object keeps its own: a drag
  works out one again.
- The plot is a slab on the table; the garden wall is lighter than the house walls.
- Room names take their edge colour from the floor behind them.
- Measured at 1440×900 on the 175-element villa, development build: pan, zoom and drag hold 60 frames a second (median
  16.0 to 16.7 ms, 95% under 19 ms, first frame of a pan or drag 94 to 132 ms).
- 13 browser interaction checks and 1127 tests pass. Not run: native acceptance, VoiceOver.

## Second slice: evidence

- `HouseModel` in `@house/plan-view` lays the plan's own floors, hatches and shadows flat in space and pulls the plan's
  own outlines up to their height, so plan and model cannot disagree. It shows a house closed or with a gap between
  floors, single floors, or the house on its plot with its garden. No screen uses it yet; Projects will.
- Beds, seats, saguaros, ocotillos and trees have a shape of their own; everything else is its plan outline as a block.
- Models without a height in the document now use the measured height of their GLB (71 models, each checked against its
  file), in the model and for the shadows in the plan. Until now a 5.5 m cactus threw the shadow of a 0.8 m box.
- 40 mixed models build in 62 ms and appear 50 ms later in Chrome. The large villa on its plot takes 6 ms.
- 1215 tests pass. Seen in light and dark for all six example projects. Stairs fill the cut height, not their real rise.

## Third slice: evidence

- One token block in `ui-tokens/src/theme.css`; every colour is `light-dark(light, dark)`. Names from before stay as
  aliases until the last page has moved. The production build keeps `light-dark()`: checked in the four
  combinations of system and app theme, and a dark box on a light page keeps its dark colours.
- Archivo and National Park load from the built app opened as a file, under its content policy, with no network request.
- 123 icons drawn for Home replace 56 raster masks. The tree shows each building part by its plan symbol.
- All 32 examples in Settings, UI Components captured in both themes; axe finds no contrast error on 21 pages in
  both themes. One known finding is left: "Move to Trash" is announced as "Delete project", fixed with Projects.
- Not run: Electron and VoiceOver.

## Fourth slice: evidence (app bar, Projects and its dialogs)

- Every page shares one 48 px bar: mark, page names, then a slot that the page on screen fills. The office name and
  the author's initials left the bar; both stay in Settings.
- Projects shows the open project as a detailed model on its plot, and the others at one common scale with a scale
  bar, so a pavilion looks small beside a villa. Pointing at a house lifts its floors apart. The first visit offers
  the eight starting houses as models; New project offers the same ones, and nothing is typed twice.
- `/` jumps to Find, Escape empties it, Shift+F10 or a right click opens a project's menu. Restoring from Trash acts
  at once and offers Open. "Move to Trash" is now announced as what it says (audit H01, axe).
- An unreadable project library no longer locks saving for good: the text is copied to its own key first, a strip
  offers it as a file, and saving goes on with the next project. Without room for the copy Home still refuses. Tried in
  Chrome: small and 3 MB broken libraries, a restart afterwards, and a 101st project.
- Seen in both themes at 1440×900, 1920×1200, 1024×700 and 800×600 with 0, 1, 2, 8, 15 and 40 projects, and in 22
  states at 1440×900; axe finds nothing on the page or in its dialogs. With 40 projects (development build): page 245 ms, dialog 110 ms, a typed letter 20 ms,
  lift 60 frames a second with one frame of 33 ms.
- Astra compared the built page with its own design and found eight points. Seven are in: a saved blank plot has a solid
  outline and only the place for a new house is dashed, the scale stands clear of the first roof, a single project gets
  more of the table, five or fewer others fill a wide window in two columns, and the dialog's text is quieter than its
  names. Left out: centring a short shelf in a wide window, because its rows would jump while you type in Find.
- Four acceptance scenarios (keyboard, plot, field errors, view memory) pass against the web build in Chrome with real
  key and mouse events. Not run: native acceptance, the Mac's own open dialog, VoiceOver.

## Fifth slice: evidence (exported sheet)

- The SVG export is an architect's sheet: the open floor in black on white, A3 or A4, one metre exactly 1000/scale
  millimetres, with dimensions, floor finishes, a room list, a scale bar, north and a title block. A house that does not
  fit takes the next standard scale and says so. The preview in Settings is that same sheet.
- It reads the shapes of the plan, so sheet and screen cannot show different walls, doors or furniture.
- 102 sheets (six kinds of project, A3 and A4, 1:50 to 1:200) drawn by Chrome and by the Preview engine agree within
  0.5 mm. A sheet takes 5 ms; its code (10 kB gzip) loads on demand.
- Found on the way: a house shown without its plot lost the doors and windows on its north and east side. Fixed.
- Limits: figures and areas run to the middle of the walls, as the sheet says. No finishes beyond 1:125 and no garden
  beyond 1:200. Not run: Illustrator, Inkscape, CAD, print.

## Sixth slice: evidence (Settings)

- All 17 pages: navigation in 28 px rows, the form in the middle, and beside it what the setting changes, in the plan's
  own drawing: the exported sheet, the first room as a model, each of the 132 library items by its plan symbol.
- Developer mode moved to About & updates. No footer, no repeated titles; reset and delete are red and ask first.
- The line above a sheet states the scale it is really drawn at, also when the chosen one did not fit.
- 136 captures (17 pages, four sizes, both themes) and 46 of the desktop states on a stand-in bridge: no axe finding.
  By keyboard: every page, the dialogs, the reviewer role. Library scroll stays under 18 ms a frame.
- Not run: the desktop app itself, VoiceOver.

## Seventh slice: evidence (workspace frame)

- Seven rows of controls became one bar, two trays and a strip. The bar: project menu, Plan or 3D, Find, Undo, Redo,
  History and one save state. The left tray shows the stacked floors above Model, Build and Library; the right one
  Selection, Issues and Assistant. Trays can be widened, moved, floated and hidden, and the device remembers it. Below
  1180 px both are rails with one open. The drawing never gets less than 336 px.
- History names each step by what it changed ("D4 width 0.90 → 1.10") and goes straight to any of them. Earlier versions
  carry their time, and restoring one is a step that Undo takes back, here and in Settings.
- Autosave writes to the project's own file on the Mac, and only while that file is as Home left it.
- Find (`/`) looks through every floor and the library and brings what you choose into view. `?` lists every key.
- A new floor stands above the rooms below it and continues the names of the house.
- By script in Chrome: undo, history, find, floors, views, full canvas, trays by mouse and keyboard, reload, full
  storage. Both trays open on the 175-element villa: pan, drag and tray edge have a median frame of 16.7 ms.
- Not run: the desktop app, VoiceOver.

## Eighth slice: evidence (editing on the drawing)

- The selected element shows its measures as figures on blue dimension lines. Click one and type m, cm or mm: one edit
  is one step to undo, and an impossible value stays in its figure with the reason in the strip.
- ⌘-drag moves in steps of 0.10 m with live figures and guide lines; doors and windows slide along the walls of their
  room. Arrow keys go through the elements, R turns, Delete removes, Shift+F10 opens the menu.
- The strip says what is possible now and holds zoom, Fit house, Fit plot, Names and Dimensions. "Show canvas grid" draws
  a quiet metre grid under the house again.
- 123 steps by pointer and keyboard in Chrome, no axe finding, both themes at four sizes. Villa with 175 elements and
  Henderson with 139: pan, zoom and drag keep 60 frames a second; the longest frame of a drag fell from 121 to 34 ms.

## Ninth slice: evidence (Model, Selection, Issues, Assistant)

- Model lists a floor by room, 28 px a row, with doors named by where they lead, and is a real tree for the keyboard.
- Selection starts with the name, edited in place, then the fields of that kind in the order people need them. Numbers
  take m, cm, mm and ft; what does not fit stays in its field with the range that does. With nothing selected it gives
  the facts of the floor.
- Issues are grouped by floor and element and lead to the element. Assistant says who may connect; its sample
  suggestion lies on the plan as a preview until Apply or Reject.
- All 556 elements of seven projects at three tray widths, both themes, three units and view only: no axe finding and no
  cut text. Looking for issues takes 0.8 ms with 175 elements, never during a drag.
- Not run for both: the desktop app, VoiceOver, a running assistant.

## Tenth slice: evidence (3D)

- One row holds eight framed views with a picture each (keys 1 to 8), one strip holds Orbit, Move, Fit view, Render
  settings and Export image. View and camera come back after the plan and for each project.
- The picture gets 864 × 737 px of a 1440 × 900 window and 624 × 537 px of 1024 × 700; before it was as low as 98 px.
- When 3D cannot start, the page says why and offers the plan, another try and Fast quality.
- Sills, linings, landings and canopies lay in the plane of a wall or floor and flickered; they stand 1 to 4 mm clear.
- Eight views of the villa and Henderson in both themes at two sizes looked at; axe clean in 11 states; full check with
  1666 tests. Production build, villa, Balanced, headless Chrome:

| Measure                        | Before     | Now        |
| ------------------------------ | ---------- | ---------- |
| First picture                  | 700 ms     | 501 ms     |
| Settled                        | 2260 ms    | 1530 ms    |
| Frames per second, eight views | 58.7 to 60 | 58.8 to 60 |
| Memory after leaving 3D        | 167 MB     | 101 MB     |

- Known: the first Section view stalls once for 194 ms; cut walls are hollow; an exported picture includes the part under
  a floating tray. Not measured: Retina frame rates, a device that runs out of memory.
