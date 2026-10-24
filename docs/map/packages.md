# Package slices

Detail per package: responsibility, key modules, gotchas. Read a section only
when the task touches that package. Fix stale rows via /sync-map, not by hand.

## ui (`packages/ui`)

Leaf design system. Everything visual bottoms out here. Sections: controls,
fields, feedback, icons, navigation, overlays, primitives, providers, tokens.
Gotcha: it imports nothing in-repo; add shared primitives here, not per-feature.

## project-model (`packages/project-model`)

Document truth. Schema and validation for plot/building/level/space, hosted
openings, circulation and access graph; asset catalog + generated asset data
chunks; relationships and app command schema. Gotcha: metres, explicit
elevations, basements negative; validate at every mutation and file boundary.

## editor-state (`packages/editor-state`)

Redux document state and commands. building-reducers, project-slice/actions,
preferences-slice, asset-commands. One gesture = one undo entry. Gotcha:
feature packages must not mutate state directly — only via commands defined here.

## editor-react (`packages/editor-react`)

State ↔ React binding. app-session, store, commands, levels, selection,
preferences. Gotcha: prefer selectors for visible elements; don't subscribe
top-of-tree in hot components.

## scene (`packages/scene`)

Public 2D/3D runtime contracts, gesture model, picking, model loading, render settings
and capture. meshes/ owns geometric objects; surfaces/ owns material/texture state.
Imports editor-state/project-model only. Dispose owned resources; retain shared maps.

## panel-system, workspace-shell (`packages/panel-system`, `packages/workspace-shell`)

Panel contracts/frames/layout/state/accessibility above ui; below it the shell
(toolbar, bottom bars, composition). Both leaf-ward; feature packages mount here.
Compact visibility is derived separately from configured docks; shell toolbar
slot stays outside window region. Resize widths protect canvas budget.

## Feature packages (`packages/{building-controls,asset-library,project-browser,settings,properties-panel}`)

Per-domain editors and panels, all above editor-react. properties-panel also
imports building-controls. Gotcha: keep domain concepts separate — plot ≠
building ≠ level ≠ space ≠ opening; interior ≠ exterior finishes.

## Developer tools (`packages/settings/src/developer`)

Settings owns the gated Tickets and UI Components screens; preferencesSchema owns
the persisted developerMode flag. Tickets load validated docs/tickets/**/*.json
lazily, with device-local manual checks/export. UI examples use @house/ui public
exports and isolated local state. MCP tab visibility uses the same registry gate.

## editor-ui (`packages/editor-ui`)

Screen composition: App, AppNavigation, Canvas, CanvasFrame/Overlay, views
(DesignWorkspace, DesignViewBar, ArrivalDrawing…). Imports nearly everything;
treat as composition-only — no domain logic belongs here. Home presentation lives
in src/home (project preview, metadata, search, empty state and action components).

## desktop-bridge + apps/desktop (`packages/desktop-bridge`, `apps/desktop/src`)

Bridge exposes IPC client, permissions and docs to the renderer. Electron main
owns IPC channels, MCP servers and policy (mcp-*, connection-, document-command-),
project storage/dialogs, environment/model assets wiring, update service.
Gotcha: renderer must not import Node/Electron/filesystem; scope native asset
access to validated catalog identifiers; validate IPC/MCP/storage boundaries.
