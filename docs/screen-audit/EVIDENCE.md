# Redesign: evidence for each slice — 30 December 2026

The design is in [DESIGN.md](DESIGN.md), the findings it answers are in [AUDIT.md](AUDIT.md).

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

## Eleventh slice: evidence (Build, Library, a piece in hand)

- Take a room, wall, door, stair, building part or library item in hand and set it down on the plan: true size, snapped to
  rooms, walls and the plot, by pointer or keyboard, one step to undo. Where it cannot stand it turns red and the strip
  says why. Escape puts it away.
- Build is six tools with pictures, every building part, and folds for plot, house, floor and planting. Library shows all
  132 items as the plan draws them, three in a row. A blank project starts with its first room in hand.
- 1.1 to 1.4 ms of script for a pointer move and no change to the plan below; no axe finding in 8 states and both themes;
  1718 tests; five acceptance scenarios in Chrome.
- Differs from the design: in a narrow window a selection no longer swaps the trays, because the drawing jumped 288 px
  after every piece that was set down.
- Not run: the desktop app, VoiceOver.

## Twelfth slice: evidence (the whole app)

This replaces every "Not run: the desktop app" above.

- **Saving**, reviewed from the start with 17,000 random edits: 29 faults, each fixed with a test that failed before.
  17 of them lost work: an old copy over a newer file, two windows that undid each other's projects, another program's
  change replaced, versions that vanished. A house that is replaced or restored, and work that was not saved when Home
  closes, is now an earlier version.
- **The desktop app**, unpackaged and packaged, on temporary profiles, led to nine fixes. The worst faults: closing or
  quitting within a second of a change left the project's file behind, and a save replaced a file that was marked as
  read only. What was tried and what was not: [desktop evidence](../desktop/VERIFICATION.md).
- **Small things that only the real app showed**: About and the answer to assistants said version 0.0.0, days were
  written in two ways, and scroll bars that are always shown had white tracks in the light theme. All three are fixed.
- **Astra looked at the finished pages**: 44 remarks, 39 are in, one was in already, four were rejected, for example
  that a menu may never cover a figure and that a list may never end in half a row. It has not seen the pages since.
- **3D**: a selected room is its floor and one outline around its space; the outline used to follow the walls it owned,
  with notches and stray boxes. The slabs of the Henderson sample no longer cover its floors.
- **Random work**: more than 3,000 actions in the workspace, Projects and Settings, no fault. Undoing all of it gives the
  first house, redoing it the last one.
- **By script**: 94 acceptance checks in the desktop app, 66 of them also in Chrome; every tip by keyboard at three sizes
  and in 3D; 64 views of the production build in both themes without an error or a request to the outside.
- axe finds nothing on the pages; for an open menu it advises a landmark, which menus do not have.
- Full check: 1879 tests in 271 files, types, lint, format and build. Production build in Chrome, villa: 3D shows its
  first picture after 0.5 s and rests after 1.5 s; eight views at 60 frames a second, 59 to 60 at Retina resolution.
  The Mac app is nearly as quick. Only the very first 3D on a Mac takes 3 s, it was 4.5 s: macOS translates the shaders
  then ([figures](../desktop/VERIFICATION.md#how-long-3d-takes-to-open)).

Limits:

- The same project in two browser tabs: the last change wins; versions limit the loss to about five minutes.
- When the browser's storage is full, Home says so and saves nothing more. It does not delete versions by itself.
- A line of a figure can cross the name of a room when no free place is left.
- Not run: VoiceOver, a signed and notarized build, print, CAD programs.
