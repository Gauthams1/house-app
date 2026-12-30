# Architecture map

Read this file first. It is the root of the codebase graph (~1 screen).
Then read ONLY the slices a task touches; never read the whole map or walk
the repo tree. Search inside map files with grep, not by re-reading.

## Nodes and edges (actual package imports)

| Node            | Role                                                                          | Imports                                                      |
| --------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------ |
| ui              | design-system primitives: controls, fields, icons, overlays, tokens           | —                                                            |
| panel-system    | panel infrastructure: contracts, frames, layout, state, a11y                  | ui                                                           |
| project-model   | document + building model: schema, validation, relationships, assets          | —                                                            |
| editor-state    | Redux document state, commands, undo/redo, preferences, selection             | project-model                                                |
| editor-react    | React/session layer: hooks, store, levels, selection, preferences             | editor-state, project-model                                  |
| scene           | 3D view runtime: three meshes, gestures, fit/capture/render settings, pan     | editor-state, project-model                                  |
| plan-view       | 2D plan: camera, walls, symbols, shadows, names, dimensions; isometric model  | editor-react, editor-state, project-model, scene, ui         |
| workspace-shell | app shell: toolbar, bottom bar, layout composition                            | panel-system, ui                                             |
| features (each) | building-controls, asset-library, project-browser, settings, properties-panel | editor-react, editor-state, ui (+ project-model where noted) |
| editor-ui       | screens/composition; projects/ library/recovery, drawings/ exports, home/ UI  | everything (root composition)                                |
| desktop-bridge  | renderer→main bridge: client setup, permissions, connection checks            | —                                                            |
| apps/desktop    | Electron main: IPC channels, MCP servers, project storage, dialogs, updates   | desktop-bridge, editor-state, project-model                  |

Data flow: ui/panel-system render; project-model holds truth; editor-state holds
commands + undo; editor-react binds state to React; feature packages edit through
commands only; editor-ui composes screens; apps/desktop owns persistence,
IPC and MCP, reached from the renderer only through desktop-bridge.

Boundary rules (enforced by lint): no renderer→Node/Electron; feature packages
mutate the document only via commands; validation happens at every model and
file boundary in project-model and apps/desktop storage.

## Layout

Packages sit in `packages/<group>/<name>` (foundation, domain, content, state,
runtime, features, shell; lower groups never import higher). Names stay flat
`@house/<name>`. Details and planned splits: `docs/monorepo/LAYOUT.md`.

## Slices (read only what the task needs)

- `packages.md` — per-package detail: key modules + gotchas (≤6 lines each)
- `docs-index.md` — docs/ index, one line per file; grep the target before reading it
- `today.md` — the current task map: goal, touched nodes, files, verify steps

Update a slice when code moves; regenerate stale rows with /sync-map. Plan and
record each day's work with /today (writes today.md). Cost rules: grep before
open; read partial files; never read docs/ or assets/ wholesale.
