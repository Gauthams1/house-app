# Modular sidebar extraction verification

Date: 2026-10-15. Scope: SHELL01 and its linked micro tickets.

## Implemented

Nine source packages now own shared UI, panel mechanics, editor React bindings,
project navigation, building controls, properties, assets, Settings and workspace
composition. Reorganized 81 existing source files; the old fixed AssetDrawer wrapper
was absorbed into the shared tool-window frame. The original assets remain separate.

Settings has 15 section folders with local group definitions and 13 section-specific
field modules. Registry files only compose metadata. The app injects Settings
previews, actions and storage status. Feature packages never import editor-ui.

Actual sidebar integration uses one existing Redux store and one selection owner.
Icon rails, Build tool choices, Properties scope controls and asset placeholders
use shared raster icon/control modules. Layout preferences are independent of document
history. Hidden/moved panels keep their mounted component instances.

Owned CSS moved with themes, controls, dialogs, assets, Settings, tree, property
inspection and building controls. The renderer retains canvas/drawing styles.

## Automated checks

Full pnpm check passed with 188 tests across 49 files, including existing project
round-trips, command guards, MCP HTTP integration, spatial geometry and scene tests.
Strict lint, typecheck, formatting, declared package layers/cycles, renderer native
import restrictions and production builds pass. No inline lint disables added.

New tests cover independent rail switching, stable movement, bounds, invalid layout
versions/identities/placements, overlay budgets, keyboard directions, storage failure
and a dedicated preference-key round-trip. Architecture tests reject upward imports
and indirect cycles. Baseline socket tests required execution outside the restricted
sandbox; the final full gate ran with local socket access.

Vite still reports the existing advisory for chunks above 500 kB. The real 3D view
remains a lazy chunk; no bundle-size improvement is claimed by this extraction.

## Live browser checks

Tested against the actual app on 127.0.0.1:5174, not the OpenDesign fixture.

- Opened Two floor starter and selected its room in the real plan. Properties and
  Inspect followed the selection while rail panels changed.
- Build > Add room created a real room and one undo step; Undo removed it.
- Renamed a room through Properties, changed to Inspect and saw the committed name;
  Undo restored Ground floor studio. Original test-project geometry was restored.
- Placed FUR-002-1 from the extracted asset library. A real F1 instance was selected.
  Pointer drag changed X from 3.50 to 4.20 m; Undo restored 3.50, and a second Undo
  removed the instance. History returned to zero steps.
- Moved Properties left with the header action, used arrow resizing (272→282px),
  then pointer resizing (282→322px). Reload retained the left placement and 322px.
  These layout actions did not add document undo entries. Menu closed after moving.
- Focus canvas hid panels and restored their previous pair. At 1024x768 both edges
  became overlays and left 896px of stage width. Escape closed Model, retained
  Properties and restored house-rail-model focus. Escape in focus mode kept it active.
- All 15 Settings section destinations rendered. Appearance changed the actual app
  to light; both light/dark desktop workspace appearances were inspected.
- Commands > OpenCode displayed unconnected provider sessions and real MCP service
  status. No provider calls, authentication or fake live streams were introduced.
- Save recovery reported Saved on this device. Project switching/reload checks
  retained the existing project library; automated tests cover detailed round-trips.

## 3D and performance observations

The actual browser WebGL view loaded. On Two floor starter (7 elements / 2 levels),
telemetry before/after switching Assets/Model retained 48 geometries, 1 texture and
564 triangles. Reported render p95 was 1.4ms then 0.8ms over 60-sample windows.
These are observations from one machine, not a measured before/after speedup.

The existing 1000-element / 4-floor CPU regression test passed: 20 edit samples,
39.82ms edit p95, 999 unchanged object identities retained, heap sample 54,754,968
bytes. This is CPU test-process memory, not browser/native GPU memory. Native frame
and memory profiling and a usability study with architects remain outside this pass.

## Native Electron checks

Force-reloaded the production build in the existing macOS Electron application.
Observed actual Model/Build/Assets/Views and Properties/Inspect/Assistant rails,
shared selection reflected in Properties, the extracted asset library, and a loaded
native 3D view with Move objects, Orbit camera and building-view controls.

Native pointer resizing, full keyboard/screen-reader traversal, native save-dialog
round-trips and every property-edit scenario were not exhaustively repeated. Native
coverage is a smoke check, separate from broader browser and automated acceptance.

## Review artifacts

App screenshots: screenshots/sidebar-app/1440-light-plan.png and
screenshots/sidebar-app/1440-dark-plan.png. These show the actual app, separate from
the OpenDesign concept screenshots. The running Vite process was restarted after
workspace dependency links changed; the refreshed app loaded and shared icon asset
icons rendered. Catalog labels now derive 111 entries, 19 textures and 21 models
from the real catalog rather than hardcoded counts.

## Assets and limitations

All 491 source files match plans/tickets/design/ASSET_BASELINE.json by SHA256;
current file count is also 491. No source assets were downloaded or removed.

Room-boundary wall editing and the existing labelled scripted assistant are retained.
Free-standing wall creation, section generation and live provider command sessions
are existing future work, not capabilities supplied by package extraction.

## Follow-up extraction audit

Rechecked on 2026-10-15: all 80 retained source targets in the migration map exist.
The removed drawer wrapper accounts for the additional reorganized source file.
The nine capability packages have working public APIs and enforced dependencies;
no remaining component moves were identified within SHELL01's scope.
Full pnpm check passed again: 188 tests / 49 files, strict lint, types and builds.

Relaunched the latest Electron build after an in-process force reload left a blank
window. Cold startup rendered the saved five-project library correctly. Opened Two
floor starter, selected R1 and confirmed its actual existing room properties.
Native accessibility increment resized Views from 272 to 273 px; decrement restored
272 px. Save recovery reported Saved on this device, and the real WebGL view loaded
with the room, doorway, window and stair. PNG rail/header icons rendered in dark mode.
Returned to Home; the library retained Two floor starter with 2 levels / 7 elements.
No document edits were made. These checks expand native coverage; they do not close
the remaining pointer, keyboard/screen-reader and file-dialog acceptance matrix.
