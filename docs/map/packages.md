# Package slices

Detail per package: responsibility, key modules, gotchas. Read a section only
when the task touches that package. Fix stale rows via /sync-map, not by hand.

## ui (`packages/foundation/ui`)

Design system. Everything visual bottoms out here. Sections: controls,
fields, feedback, navigation, overlays, primitives, providers.
Gotcha: it imports only ui-tokens and ui-icons in-repo and re-exports UiTheme,
Icon, IconName; add shared primitives here, not per-feature.

## ui-icons (`packages/foundation/ui-icons`)

Own icon set: 123 drawings as path data in `src/drawings/`, `Icon` (inline SVG),
`IconName`, `icons.css` (`.house-icon`, imported by ui styles.css). 16 px grid; how to
add one is in `src/README.md`. The PNG files are the earlier set, imported by nothing.

## ui-tokens (`packages/foundation/ui-tokens`)

`theme.css`: all colours as `light-dark()` in one block, type, shadows; its last lines
alias the names used before December 2026. `fonts.css`: bundled Archivo and National
Park. `shadcn.css`: the same tokens as Tailwind names, in pixels. `UiTheme` sets
`data-theme`. Gotcha: `editor-ui/vite.config.ts` keeps `light-dark()` in the build.

## project-model (`packages/domain/project-model`)

Document truth. building/ owns building/level schema, commands, placement and
validation. topology/ and relationships/ retain their stable subdomains; generated
asset shards stay untouched. Public index preserves imports. Metres, explicit
elevations and negative basements; validate at mutation and file boundaries.

## asset-catalog (`packages/foundation/asset-catalog`)

Asset catalog data: types, built-in/landscape/vehicle records, 14 generated shards
(untouched), sha256 file list, model-heights (measured, tested against the GLBs).
Imports nothing; project-model re-exports its API.

## editor-state (`packages/state/editor-state`)

Redux document state and commands. building-reducers, project-slice/actions,
preferences-slice, asset-commands. One gesture = one undo entry. Gotcha:
feature packages must not mutate state directly — only via commands defined here. history/ names undo steps by comparing states.

## editor-react (`packages/state/editor-react`)

State ↔ React binding. app-session, store, commands, levels, selection,
preferences, hand/ (the piece being placed), commands/gestures (the one list of keys and gestures),
commands/text-steps (is Undo for the text with the cursor or for the project). Gotcha: prefer selectors for visible elements; don't subscribe
top-of-tree in hot components.

## scene (`packages/runtime/scene`)

Public 2D/3D runtime contracts, gesture model, picking, model loading, render settings
and capture. meshes/ owns geometric objects; surfaces/ owns material/texture state. camera-shot and
camera-frame frame a view and keep it when trays change; view-rules says what each view shows; redraw
draws on demand. Gotcha: no two finishes in one plane (shared-planes.test).
Imports editor-state/project-model only. Dispose owned resources; retain shared maps.

## plan-view (`packages/runtime/plan-view`)

2D plan. plan-camera holds zoom/pan maths in metres; geometry/ walls, shadows, clear floor;
symbols/ object drawings; shapes/ layers and hatches; annotations/ names, dimensions, aids
(screen pixels). Styles export: `@house/plan-view/styles.css`. Gotcha: pan/zoom must not
re-render PlanLayers; keep element identity. The back of every object faces north (-y), as in 3D.
model/ builds `HouseModel`, the isometric card model, from the same symbols, walls and shadows:
storeys → pieces (blocks) → paint order (viewer south-west) → faces merged by colour. Sized in em:
one em is a metre; `modelSize` gives the size without drawing; `EmptyPlot` outlines a plot.
sheet/ draws the exported sheet in mm from the plan's own shapes (`loadSheets()`, own chunk). Gotcha: the
shapes it reads stay free of hooks, and a class without a rule in `sheet/pens.ts` is not drawn.
Editing: `usePlanEditor` joins figures/ (measures you type into), moving/ (snap, guides, sliding openings),
keyboard/, marks/ and strip/ (the hint). A held element lives in local state until the release commits one step.
Placing: `PlacingOverlay` carries the piece in hand; placing/snap-* decide where it stands; `pieceSetDown` adds it.

## panel-system, workspace-shell (`packages/shell/panel-system`, `packages/shell/workspace-shell`)

Two trays with tabs around the drawing: contracts/, frames/ (Tray, TrayTabs, TrayMenu, TrayEdge, TrayRail),
layout/ (tray-metrics, never less than 336 px of drawing), state/, accessibility/. A guest (Render settings) stands
in the right tray for a while in place of its panels: `setGuest`, and `layout` is then what is on screen, not what is kept.
workspace-shell places the trays; strip/ `DrawingStrip` is the row of controls under a drawing. Both leaf-ward above ui;
feature packages mount in editor-ui's workspace/composition/PanelContents.

## Feature packages (`packages/{building-controls,asset-library,project-browser,settings,properties-panel}`)

Per-domain editors and panels, all above editor-react. project-browser lists a floor by room
(`roomOf` in project-model decides). properties-panel: a set of fields per kind of element. Gotcha: keep domain concepts separate — plot ≠
building ≠ level ≠ space ≠ opening; interior ≠ exterior finishes.

## Settings and developer tools (`packages/features/settings`)

A page is a form and its result (`layout/`). registry/ holds fields, readable option names and shortcuts.
Drawings and file buttons come from editor-ui through `SettingsServices` (settings-adapters/). asset-library
inventory/ says what an item is, where it is used and how it is drawn. Gotcha: a new `@house/ui` export must
be in a family under developer/components/samples, or its test fails.

Settings owns the gated Tickets and UI Components screens; preferencesSchema owns
the persisted developerMode flag. Tickets load validated docs/tickets/**/*.json
lazily, with device-local manual checks/export. UI examples use @house/ui public
exports and isolated local state. MCP tab visibility uses the same registry gate.

## editor-ui (`packages/shell/editor-ui`)

Root composes screens/canvases; public/brand owns Home SVG identity/Dock assets. projects/ owns project library, recovery, portable
file services/UI; drawings/ exports (`drawingSvg()`, async) and
previews (`useDrawnSheet()`, needs a Suspense) the sheet; home/ owns the
Projects page and its dialogs; bar/ the app bar, whose slot a page fills with `<BarSlot>` (DesignBar: project menu,
views, history); find/ search over floors and library; floors/ the stacked floors; messages/ notices on the drawing;
workspace/composition/ keys, Escape order, what each tab holds; three/ the 3D view, render-studio/ its panel and export.
Native file coordination stays in files/; menu-offer there tells the menu what it can ask for now. Public capability packages
stay independent; BIM mutations use commands and no renderer filesystem APIs.

## desktop-bridge + apps/desktop (`packages/foundation/desktop-bridge`, `apps/desktop/src`)

Bridge exposes IPC client, permissions and docs to the renderer. Electron main
owns IPC channels, MCP servers and policy (mcp-*, connection-, document-command-),
project storage/dialogs, environment/model assets wiring, update service. app-menu offers exactly what the
page says it can do now; window-theme follows the page; window-place keeps where the window was left;
window-closing asks the page before every quit.
Gotcha: renderer must not import Node/Electron/filesystem; scope native asset
access to validated catalog identifiers; validate IPC/MCP/storage boundaries.
