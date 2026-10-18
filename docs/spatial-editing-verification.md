# Spatial editing verification

Date: 14 October 2026. OpenDesign spatial run:
63f57cd8-b728-4445-9f4d-48c19c0d827a (succeeded). Source:
spatial-editing/index.html in house-architecture-bim.

## Verified app behavior

- Real pointer drag in 2D: Sofa moved from X 2.50/Y 1.00 to X 3.70/Y 1.70;
  one undo snapshot; Undo restored its original position.
- Real pointer drag in WebGL: Sofa moved to X 4.20/Y 0.90; one undo snapshot.
- Add doorway on selected Living: 9 → 10 elements, one snapshot; room access
  changed to Connected doorway route to Outside.
- Room pointer movement: Living moved X/Y from 0/0 to -0.60/-0.60;
  attached sofa moved 4.20/0.90 to 3.60/0.30; one additional snapshot.
  Undo restored both and a second Undo removed the added doorway.
- Orbit camera pointer drag changed the view and selection without adding an
  undo snapshot. Switching to 3D renders actual WebGL with measured model proxies
  and available local GLB furniture; the lazy-loading state is visible first.
- Automated ray tests verify physical doorway voids and solid lintels. Model and
  command tests cover bounds, overlapping/stranded openings, child movement,
  rotation, deletion, legacy imports, roundtrip, stale and reviewer commands.
- All 491 source asset hashes match plans/tickets/design/ASSET_BASELINE.json.

The demo sofa was restored to X 2.50/Y 1.00 after testing. Browser recovery retained
its prior edit across Vite reload; undo history is intentionally session-local.

## Limits and pending native acceptance

Native model IPC bounds and catalog scope are tested. Native file dialogs/GPU
interaction are separate acceptance checks; browser pointer results are not native
results. Native Home → Design navigation succeeded on the fresh build. The native window
became unavailable during 3D control verification; native pointer/GPU and file-dialog
smoke testing remain unverified.

Rooms currently derive rectangular walls; true shared-wall topology, curved walls,
IFC/DWG authoring and jurisdictional compliance are outside this slice. Doorway
preview moves the leaf while wall cut geometry rebuilds on committed release.
Legacy doors require hosting before providing access. The next building workflow
must introduce explicit plot, levels, windows and circulation, not relabel this
single ground-floor model as a complete house.

See building-integration-notes.md for measured bundle sizes and the 100-room mesh
retention regression. Full checks pass after the performance changes: 98 tests in
25 files, strict format/lint/type checks and all package builds. Vite reports a size
advisory for the optional Three.js chunk.
