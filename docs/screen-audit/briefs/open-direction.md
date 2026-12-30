# Open brief: the best design for Home

Home is a desktop app for modelling a house on its plot: floors, rooms, walls, openings, stairs,
finishes, furniture and planting, drawn as a measured 2D plan and seen in 3D. Architects and home
designers sit in it for hours on a 14-inch laptop or a 27-inch display, and now and then turn that
screen toward a client. Projects live on the device. macOS comes first.

The client has released the current look. Layout, navigation, panels, colour, type, wordmark, icons,
density and **the way the plan itself is drawn** are all open. Functions, real data and the standards
below are not. Screenshots in `now/` show what exists. They are not a style reference.

## The ask

Bring back one design with a point of view. State its idea in one sentence, an idea that could only
belong to a tool for drawing houses, and carry it through structure, type, colour, line weight,
motion and how panels behave. Cover the wordmark and a stranger should still know what this is for.
Take one real risk, and say what it is.

## Judged on, in this order

1. **The drawing wins.** It is the largest and clearest thing on screen in both themes. On the
   Reference villa a reader tells wall from paving, door from window and tree from table at a glance.
   No label covers furniture or another label, including in the 2 m wide bathrooms.
2. **Speed.** Few steps and short pointer travel for: pick a door and change its width; change floor;
   go from plan to 3D and back without losing your place; place a sofa; find "Parents bath" among 175
   elements; resume yesterday's project.
3. **Character** that comes from houses, drawing and materials, not from decoration.
4. **Craft.** Alignment, rhythm, optical balance, type detail, complete states. Nothing overlaps,
   clips or floats without a reason at either size.
5. **Two designed themes.** Dark is not Light inverted: the drawing keeps its depth and materials.
6. **One system.** Home, the workspace and Settings are clearly the same product.
7. **Buildable** in React with CSS variables, by one developer, screen by screen.

## Off the table

- Today's signature: cream paper, sage green, high-contrast serif wordmark.
- The obvious answers: blueprint blue with a white grid, purple or blue gradients, glass, glow, neon
  on black, terracotta and cream with an elegant serif, newspaper columns and hairlines everywhere.
- Inter, Roboto, Arial, Open Sans, Space Grotesk, system-ui. Choose families with an open licence that
  are published on Fontsource and name the exact packages, because they ship inside the app. Figures
  must be tabular where numbers line up.
- Cards inside cards, pills everywhere, an uppercase letterspaced label above every block, icons in
  tinted squares, emoji, decorative gradients.
- Invented functions, metrics, people, cloud sync, chat replies, photos. Marketing copy. Internal
  words: snapshot, revision, GLB, HDR, MCP, proxy.

## Round one: five views

| View             | State                                                                                           |
| ---------------- | ----------------------------------------------------------------------------------------------- |
| `?view=plan`     | Reference villa, ground floor, door D4 selected with its properties editable, elements findable |
| `?view=assets`   | The same plan while choosing furniture to place from the 132 catalogue entries                  |
| `?view=3d`       | The same house in 3D, with its building views and render controls                               |
| `?view=home`     | The project library with six projects, Reference villa most recent                              |
| `?view=settings` | Settings on Drawing standards, with all 17 pages reachable                                      |

Add `&theme=light|dark`. Every view holds at 1440×900 and 1024×700. Navigation, theme, selecting any
element on the plan, floor change, plan/3D switch, building view and search work for real.

## Functions that need a place

Each appears once. You decide where, and what stays out of sight until it is needed.

- **App:** Home, Design, Settings, practice name.
- **Project:** name, floors with elevations, plan or 3D, undo, redo, save with its status,
  full-canvas mode, reset layout.
- **Plan:** pan, zoom out, zoom value, zoom in, fit house, fit plot, north, overall dimensions, room
  names with areas, gesture help.
- **3D:** orbit or move, fit, eight building views, render settings, export image, render status.
- **Model:** every element by floor and room, search, select.
- **Build:** room, wall, door, window, stair, ramp; 18 architectural elements; slab void; plot,
  building and floors; planting.
- **Assets:** search, category, available on this device, place.
- **Selection:** name, width, depth, X, Y, rotation, finish, area. A door adds host room, wall, offset,
  opening height, hinge, swing and destination. Type and relationships. Rotate furniture, delete.
- **Review:** issues found in the model (13 real ones in the kit), changes made this session,
  assistant suggestions, assistant connection.
- **Home:** resume, open, new project, open a file, search, move to Trash, restore.
- **Settings:** pages, groups, fields and option labels are in the kit.

## Numbers to hit

| Measure                                     | Now   | Target    |
| ------------------------------------------- | ----- | --------- |
| Height above the drawing, 1440×900          | 208px | 104px max |
| Drawing height, 1440×900                    | 563px | 720px min |
| 3D height, 1024×700                         | 248px | 480px min |
| Elements listed without scrolling, 1440×900 | 6     | 16 min    |
| Assets shown without scrolling, 1440×900    | 1.3   | 8 min     |
| Projects fully visible of six, 1440×900     | 3     | 6         |

Text contrast 4.5:1 and control edges 3:1 in both themes. Nothing under 11px. Targets 28px or more,
32px for main tools. Visible focus, logical keyboard order, no action that appears only on hover,
colour never the only cue, reduced motion respected.

## The kit

Your task names the kit folder. Read `KIT.md` first. `kit.js` holds the real villa, five more
projects, the catalogue, the issues and every setting, plus `HomeKit.drawPlan`, a neutral renderer
that draws true wall thickness, openings, furniture and planting as SVG you restyle with CSS.
Replace any symbol or the whole renderer if your idea needs it. Everything it draws exists in the
app, so whatever you do with it can ship.

## Deliver

`index.html` with its own CSS and JavaScript inline, and `DESIGN.md`. No build step. A Google Fonts
`<link>` is allowed in this prototype only. Load the kit by relative path.

`DESIGN.md`: the idea in one sentence; the risk; tokens for both themes as CSS variables; type
families with Fontsource packages, and the scale; spacing; line weights and plan symbols; component
rules and states; motion; what changes at 1024px; the numbers above as you measured or computed them;
three ideas you rejected and why.
