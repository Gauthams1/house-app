# Building workflow integration notes

Initial OpenDesign run: e3f2ee4e-5390-4d53-aef4-94ffbe76a592 (model-only,
unfinished design). Completion run: 839eab04-cdc9-48ca-996b-03ac1c3caaa0. This document records
implementation risks found while reviewing the current application, not completed
multi-floor functionality. The user's removed tickets remain removed.

## Current baseline

The current app supports rooms, furniture and hosted doorways, SI dimensions,
mouse movement in plan/WebGL, one history entry per gesture, bounded history,
reviewer policy, project JSON, recovery and native file/asset boundaries.
Existing files may contain legacy unhosted doors; show a repair path rather than
quietly assuming access. The level tree is currently hard-coded Ground floor.

The schema, history and renderer currently use one element array. A building
extension must store the plot and level definitions in the same persisted document.
Changing only the floor selector would create a visual prototype, not multi-floor
support. History must snapshot document metadata and elements atomically. The
currentProject serializer, native synchronization, recovery, exports and MCP read
responses must all consume the same document projection. Add a migration fixture
before changing the file format. Keep legacy version-1 imports deterministic.

## Recommended boundaries

- project-model: plot/footprint, level and hosted-window schemas; relationship
  validation; circulation geometry; shared geometry for plan, 3D and schedules.
- editor-state: validated atomic document commands, bounded undo/redo, floor
  duplication with remapped IDs and references, deletion impact, role policy.
- editor-ui: level/view state separate from document mutation; floor-scoped tree,
  asset placement and gestures; setup wizard and specific inspectors.
- desktop: complete document read/write and catalog-scoped asset loading; no new
  renderer filesystem access. Preserve authenticated loopback MCP scope.

A stair must cut its required upper slab opening and land on a supported area;
geometry that merely intersects a slab must show an unresolved warning. Basement
views need transparent/hidden terrain so the basement remains editable. Per-face
finishes and shared wall ownership are independent concerns. Do not count windows
as doorway routes. Floor duplication must not retain old-host IDs.

## Existing performance changes

3D is loaded lazily with a visible loading state. Build measurement: previous entry
JavaScript 1,075.70 kB (291.08 kB gzip); new entry 435.50 kB (129.49 kB gzip), plus
an on-demand 641.96 kB 3D chunk (162.10 kB gzip). These are build sizes, not claims
about frame rate or startup time. The 3D chunk still triggers Vite's size advisory.

Scene reconciliation retains unchanged groups instead of rebuilding the model for
camera mode/theme or unrelated element changes. It disposes removed/replaced meshes
and ignores late model loads whose group has been removed. A 100-room regression
checks 99 group identities retained after one room edit. No unbounded GLB cache was
introduced. Real multi-floor benchmarks are required before release optimization.

## Acceptance boundary

OpenDesign is the interactive design artifact; Electron functionality must be
verified separately before implementation tickets close. Record automated/model,
browser-pointer and native results separately. A green unit suite cannot prove
macOS file picker, native GPU recovery or building-code compliance.
