# Building implementation verification

Recorded 14 October 2026. The reviewed OpenDesign building workflow is the design
source. Building feature paths are implemented; remaining native/manual acceptance
keeps HB01–HB31 open. Deleted completed tickets have not been restored.

## Implemented paths

Plot, setbacks, north, footprint, atomic house move/rotation; ground, upper and
negative basement levels; floor copy/remove/reassignment; room and catalog furniture
placement; hosted doors/windows; independent interior/facade finishes; physical
walls, slabs and circulation openings; adjacent-floor stairs/ramps; active/interior/
exterior/stacked/cutaway views; conflict review, drawings and wall schedules.

Whole-document Undo/Redo, legacy setup, validated persistence/recovery, authenticated
MCP reads and revision-guarded commands all use the canonical building document.

## Automated evidence

The last complete `pnpm check` passed formatting, strict lint, type checking,
137 tests across 36 files and all package builds. No lint disables were introduced.

| Coverage                                        | Test evidence                                                        |
| ----------------------------------------------- | -------------------------------------------------------------------- |
| Model/window boundaries                         | project-model/building-boundaries.test.ts; model.test.ts             |
| History, levels, rotation, stale/reviewer edits | editor-state/building.test.ts; spatial-commands.test.ts              |
| True window/slab geometry and basement openings | three/building-geometry.test.ts; basement-geometry.test.ts           |
| Resources and dirty updates                     | texture-ownership.test.ts; proxy-layer.test.ts; update-scene.test.ts |
| Corrupt recovery                                | editor-ui/building-recovery.test.ts                                  |
| Native file storage                             | desktop/project-storage.test.ts                                      |
| MCP guards                                      | document-command-channel.test.ts; mcp-http.integration.test.ts       |
| Four-level command/file roundtrip               | desktop/building-mcp.integration.test.ts                             |

The building integration test executes authenticated HTTP → Redux → atomic native
file write/read. Renderer delivery is simulated; live Electron preload/service/UI
acceptance is still required.

## Observed UI evidence

Isolated browser QA at 1280 × 720 exercised new-house creation, four levels,
rooms, doors/windows, facade finish, catalog sofa, stair/ramp, floor isolation and
stacked WebGL rendering.

A real mouse drag moved chair F800 from x=3.00 to x=4.10 m in the 1000-element
fixture. Exactly one Undo entry was created; Undo restored x=3.00.
[Mouse/Undo evidence](screenshots/building-app/plan-mouse-undo.png).
[Stacked scene](screenshots/building-app/1000-elements-stacked-light.png).
The stacked screenshot precedes the final independent wall-face adjustment.

Native QA used `/private/tmp/house-building-native-qa-20261014`, preserving the
normal user profile. Observed four-level creation, room/door/window, stairs/ramp,
catalog sofa, floor isolation and seven-element recovery after restart. Complete
saved-file/restart equality has not been observed. After restart native automation
could read the window but could not target mouse input (`noWindowsAvailable`).
A subsequent selection found Electron's default window, so native acceptance is
pending. Browser screenshots do not establish native pointer/GPU/picker completion.

## Measured optimization

Fixture: four levels, 100 rooms, 900 proxy chairs. Scene lookup optimization reduced
model-edit p95 from 638.55 ms to 30.66 ms. After instancing a subsequent run measured
37.82 ms with 999 unchanged groups retained. Node heap was 54,805,176 bytes;
this is not GPU memory.

Browser CPU time around `renderer.render` decreased 76.1 → 2.9 ms p95 over 60
samples after instancing. Geometry count decreased 1401 → 502; 16,800 triangles
and one texture were reported. These provider-specific measurements precede the
last wall-material adjustment; they are not final GPU/frame latency or guarantees.
Heavy catalog GLB stress is unverified. Six decode masters are cached; shared
textures release on last owner. Stale async loads are discarded. The lazy Three
bundle retains Vite's size advisory.

## Remaining acceptance and geometry limits

- Native pickers, full save/restart equality, 3D pointer edits and GPU profiling.
- Live native MCP, keyboard/Escape, both themes at 1280 and 1024 widths.
- Exact boundary-specific feedback and destructive-level cancel/reassignment.
- WebGL context loss and heavy asset/cache stress in the native app.
- Rectangular plots only; arbitrary survey polygons rejected by the schema.
- Shared-wall quantities cover orthogonal walls; angled overlap needs review.
- Headroom uses modeled slabs; landings/guards remain schematic.
- No structural, building-code or accessibility approval is claimed.

Original asset baseline: 491 hashes unchanged at the last comparison; no repeated
source downloads. Validated four-level example:
[building-demo.json](../../plans/examples/building-demo.json).
