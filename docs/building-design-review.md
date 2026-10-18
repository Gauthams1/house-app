# Building design review and implementation handoff

Date: 14 October 2026. OpenDesign project: house-architecture-bim.
Artifact entry: building-design/index.html. Review hub: building-design/scenarios.html.

The initial OpenDesign generation e3f2ee4e-5390-4d53-aef4-94ffbe76a592 ended with
model work and no screens. Completion run 839eab04-cdc9-48ca-996b-03ac1c3caaa0
created HTML/CSS and failed with an inactivity/network-reconnection timeout. The
remaining artifact was completed through OpenDesign MCP write_file, preserving
existing product-pages/spatial-editing files and all original assets. Neither run's
terminal status was treated as proof of a finished design.

## Functional prototype

Plot dimensions, setbacks and north; contained footprint; atomic whole-house
translation and 90° rotation; ground/upper/basement levels and elevations; duplicate
floor with remapped hosts/IDs; level-deletion impact/cancellation; per-floor rooms and
catalog furniture; wall thickness/height and independent inside/facade finishes;
hosted doors/windows with offsets/sill/head and actual wall voids; connected straight
stairs and ramps with derived dimensions; floor holes for incoming circulation;
plan, stacked/exterior/interior/cutaway WebGL; pointer editing, Undo/Redo and local
checkpoint/reopen. Thirteen review routes cover normal, empty, conflict, reviewer,
recovery and graphics-fallback states. Scenario fixtures are isolated from the draft.

## Verification evidence

- 26 repeatable model checks in OpenDesign checks.cjs: IDs/hosts on duplication,
  atomic rejection/Undo, invalid openings, room access, floor-switch cancellation,
  reviewer guards, whole-house translation/rotation, deletion, facade separation,
  complete-model roundtrip and recovery isolation and backup-safe reset.
- 5 geometry ray checks in geometry-checks.mjs: actual window void, wall below sill,
  wall above head, stair slab hole and adjacent solid slab. These are geometry checks,
  separate from browser GPU evidence.
- Browser: window width 20 m rejected with an exact wall-length reason and zero Undo
  entries; duplicate Ground created Ground copy 1 at +8.70 m with R16–R22, W08–W11,
  D08–D10, F04–F06; deletion impact showed 7 rooms/7 openings/3 furniture; Cancel and
  Undo restored the four-level baseline.
- Browser empty-house journey: placed a 3 × 3 m Living room, north window at 0.05 m
  offset/1.20 m width/0.90 m sill, local Sofa, separate 6 × 8 m upper Bedroom, then
  Ground→Level 01 stair. Inspector derived 17 risers, 176 mm riser and 250 mm tread.
  Actual WebGL cutaway rendered; this review tab produced no error/warning logs.
- Real plan pointer drag: F01 Y 5.50 → 5.73 m, exactly one Undo; Undo restored 5.50 m.
- Light/dark and viewport screenshots are retained in docs/screenshots/building-design.
- Production app remains green: pnpm check, 98 tests/25 files, strict lint/types/build.
  Its lazy 3D bundle and retained scene groups are already implemented; the new
  plot/multi-floor building model remains the planned implementation backlog.

## Explicit limits

This is an OpenDesign prototype, not shipped Electron BIM functionality. Flat
rectangular plot/footprint/rooms, cardinal building/circulation rotation and straight
flights only. Frame/glazing and doors are schematic. Floor finishes are representative
material colours, not complete PBR wall assemblies. Coincident walls are visually
merged; full shared-wall ownership/quantity semantics require HB14. Slab holes are
rectangular and clipped to rooms; support, landings, guards and headroom still need
verified detailed geometry. No code, structural, accessibility or survey compliance
approval. Roof, excavation and curved terrain/roof geometry require further design.

Local prototype storage is not the production validated file format or native
save/recovery boundary. Native GPU/picker/interaction acceptance is pending HB31;
browser evidence does not close native tickets. Source assets are preserved.

Viewport automation requested 1024 pixels but the provider retained an actual
1280 × 720 viewport, including a fresh review tab. Screenshots record the actual
size; smaller-window verification remains pending HB30, rather than reported as a pass.

## Backlog

[31 implementation tickets](tickets/building/README.md) were created after reviewing
the rendered design. Every ticket has entry/exit criteria, dependencies, scenarios
and evidence slots. None is marked implemented. The user-deleted completed tickets
remain deleted. The [acceptance matrix](building-acceptance-matrix.md) covers 37
full-journey scenarios; [AGENTS.md](../AGENTS.md) enforces design-first, granular code,
complete-document history/storage and measured optimization.
