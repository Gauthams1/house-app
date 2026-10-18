# Unified project library — verification

15 October 2026. Design: OpenDesign `project-library/index.html`, run
`0c3d8798-90b5-4572-b3b8-252540f4c0c5`; dark grid and light New project dialog
visually reviewed before UI implementation.

## Delivered

- One searchable Projects grid. `test mcp` is an ordinary project beside existing
  drawings; no MCP-only gallery remains. Starting models live in New project.
- Create and open, file import, open saved project, rename, edit, save and reopen
  use stable project IDs. Duplicate names cannot overwrite another project.
- A project switch atomically saves the departing drawing and changes the active
  ID. Storage failure retains the current drawing and pauses the switch.
- Migration preserves legacy source keys and imports existing saved examples.
  The requested test house is included once when migrating a fresh library.
- Autosave-off edits remain in memory until explicit Save or project switching.
  Disabling local saving retains session projects without writing their records.
- Recovery checkpoints are scoped by project. Workspace selection, transient
  camera/view and Undo reset on switching, so another project's state cannot leak.
- Native MCP snapshots and requests carry project identity. Wrong-project writes
  and proposals fail even when geometry or revision matches. Idempotency records
  are scoped by project; an active-project switch revokes the prior edit grant.
  Settings reads the native grant state. Per-client scopes and live provider
  sessions remain separate open work in the MCP implementation status.

## Automated evidence

`pnpm check` passed: formatting, strict lint, typecheck, **177 tests / 45 files**,
all workspace production builds. HTTP integration checks used loopback sockets
outside the sandbox. Existing Vite large-chunk advisory remains.

Coverage includes complete model save/reopen, migration, same-name isolation,
corrupt/quota storage, autosave off, disabled local saving, project-scoped recovery,
MCP native synchronization, stale/wrong-project delivery, cross-project proposals,
per-project idempotency and edit-grant revocation.

## Browser evidence

Using the existing isolated QA profile:

1. Migrated its 1000-element performance fixture and saved `test mcp` into one grid.
2. Opened `test mcp` in the normal design workspace.
3. Created `Two floor starter` through New project, selected its starting model,
   renamed its room to `Ground floor studio` and saved.
4. Switched to `test mcp`, returned to the starter, and verified the room edit.
5. Reloaded the page; all three records and the edited room preview remained.
6. Reviewed the test house in stacked 3D with its glazed top floor.
7. Reviewed Home in light and dark, restoring the previous System preference.

Screenshots: `screenshots/project-library-light.jpg`, `project-library-dark.jpg`
and `project-test-house-3d.jpg`.

## Native evidence

The Mac was initially locked. After access became available, the built Electron
app showed the ordinary grid with the existing `Courtyard House` and `test mcp`.
Created `Basement connections` through the native New project dialog, selected
its template, edited a room on the native canvas to `Basement studio` and clicked
Save recovery. The UI confirmed `Saved on this device`; the grid contained all
three projects. Opened `test mcp` and verified its four levels, cars and normal
editor controls. Native input automation then encountered changing window bindings and unavailable
window targets; its stale-binding keyboard attempt was rejected by automatic
approval. No further native restart/reopen claim is made. The complete switch and
reload cycle passed in the browser and automated repository tests.

Real Claude/OpenAI/OpenCode sessions and native live MCP permission flows are not
claimed by these UI checks. No source asset file was changed.
