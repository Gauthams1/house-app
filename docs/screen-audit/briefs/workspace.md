# Design brief: the drawing workspace

You are redesigning the main screen of **Home**, a desktop app architects use to model a house:
plot, building, levels, rooms, openings, finishes and furniture, in a 2D plan and a 3D view.
This is a tool people sit in for hours. The drawing is the product; everything else is support.

Read first: `AUDIT.md` (findings W01–W23), the screenshots in `reference/`, `tokens.css`.

## Outcome

Give the drawing the screen back, and make every control say what it does in an architect's words.

| Measure                                               | Now   | Target    |
| ----------------------------------------------------- | ----- | --------- |
| Header height above the drawing, 1440×900             | 208px | 108px max |
| 3D viewport height, 1024×700, bottom panel closed     | 248px | 400px min |
| 3D viewport height, 1024×700, bottom panel open       | 98px  | 240px min |
| Elements visible in Model without scrolling, 1440×900 | 6     | 12 min    |
| Assets visible without scrolling, 1440×900            | 1.3   | 6 min     |

## Keep

- The app navigation row (58px): logo, Home / Design / Settings, office name, avatar.
- Tokens, fonts and the 4–8px radius language in `tokens.css`. Light and Dark both ship.
- Left rail: Model, Build, Assets, Views. Right rail: Properties, Inspect, Assistant. Bottom:
  Issues, Changes and a third panel now called Commands. The seven side-panel ids are saved in user
  layouts, so keep all of them. You may rename the visible titles.
- Panels can be pinned, closed, resized and moved. Below 1180px only one side panel shows at a time.
- Existing gestures: drag pans, wheel zooms, ⌘-drag moves, F fits, ⌘[ and ⌘] change floor.

## Design these

1. **One workspace bar** replacing three rows. Holds project name, floor switcher, 2D/3D switch,
   undo, redo, save with its status, focus canvas, reset layout. Decide what is primary, what is an
   icon with a tooltip, and what moves into an overflow menu at 1024px.
2. **2D canvas controls** as a compact overlay: zoom out, zoom value, zoom in, fit house, fit plot,
   north arrow, and the gesture hint (short, dismissible, legible over the grid).
3. **3D controls** as overlays on the viewport, not rows above it: move/orbit, fit, building view
   (Selected floor, Whole house, Floor interior, Exterior, Cutaway, Roof and solar, Site and
   landscape, North–south section), Render settings, Export PNG, render status.
4. **Selection**: a selected room, door and sofa must be obvious on a timber floor in both themes.
   Show the contextual actions (rotate for furniture, properties, delete) near the selection or docked.
5. **Model panel**: dense single-line rows with icon, name and quiet id; grouped rooms with their
   openings and furniture; search; selected state. Use the real data in `reference/`.
6. **Build panel**: six tools (Rooms, Walls, Doors, Windows, Stairs, Ramps), then architectural
   elements, slab void, and plot/building/floors, with clear grouping and rhythm.
7. **Assets panel**: 132 entries, search, category, "available on this device" filter. Entries show
   name, category, size and one action. Most entries have no thumbnail: design a good category-icon
   fallback, not a fake photo. Licence and id are secondary.
8. **Views panel**: give it a purpose of its own by holding the building-view choices, or say why not.
9. **Properties**: an instance form (name, width, depth, X, Y, rotation, finish, area) and a useful
   nothing-selected state built only from real data: floors, rooms, total room area, issue count.
10. **Inspect, Issues, Changes, assistant connection, Assistant**: plain wording, no overlap between
    Inspect and Issues.
11. **Status bar**: one quiet line, only facts an architect uses (units, role, model status).

## Do not

- Invent features, metrics, collaborators, thumbnails, AI chat or data the app does not have.
- Use gradients, glows, glass blur, emoji, pill-shaped everything or decorative cards.
- Shrink text below 11px, or place small light-grey text on white.
- Write marketing copy. No internal words: snapshot, revision, GLB, HDR, MCP, proxy.

## Accessibility

Text 4.5:1, control edges and icons 3:1, visible focus ring, targets at least 28px (32px for
toolbar buttons), full keyboard order, colour never the only cue, reduced motion respected.
Disabled controls must still be readable.

## Deliver

`index.html`, `styles.css`, `app.js` and `DESIGN.md` in the project root. Plain HTML, CSS and
JavaScript with no build step and no network requests. Draw the plan as real SVG from the
Courtyard House data; for 3D use the supplied `reference/3d-fitted.png` as the viewport image.

The URL must select every state so each can be captured:
`?view=plan|3d&left=model|build|assets|views|none&right=properties|inspect|assistant|none`
`&bottom=issues|changes|connection|none&select=none|room|door|sofa&theme=light|dark`

Working interactions: rail and panel toggles, view and floor switch, selection, search, theme,
overflow menu, bottom tabs. `DESIGN.md` records the layout grid, sizes, component states, the
exact spacing and type values, wording changes (old → new), and what changes at 1024px.

Before finishing, open the page at 1440×900 and 1024×700 in both themes, measure the table above,
and record the measured numbers in `DESIGN.md`. Fix anything that misses.
