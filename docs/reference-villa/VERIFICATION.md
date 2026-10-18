# Reference villa — verification and handoff

Status: production implementation and browser/file verification complete. Native acceptance remains open.

## Delivered model

`North Garden Villa — reference study` is a separate project. Portable app backup:
`/Users/gauthams/Work/Work/house/North Garden Villa.json`.
The same validated model is available from Home → New project →
Reference villa · 25-cent site, basement + two storeys.
A compact UI-export fixture is `examples/ui-authored/north-garden-villa.house`.

- Plot: 28 × 36.13264663 m = 1011.7141056 m², 25 cents. North at negative plan Y.
- House envelope: x3/y8, 16 × 15.5 m. Ground enclosed programme 200 m².
- Basement −3.30 m, Ground 0 m, First +3.45 m. Roof is an offset component, not another occupied floor.
- 175 editable elements: 64 component, 29 door, 30 furniture, 1 ramp, 25 room, 2 stair, 1 void, 23 window.
- Four bedrooms; living/dining; show/work kitchens; four baths; laundry; WIR; gallery; basement garage/store/services and two aligned stairs.
- Three existing local car GLBs; existing sofa/table/chair/dining models and local floor/stone textures.
- Veranda, columns, timber fins/soffit, stone spine, balcony with guards, actual 3.8 × 3.8 m slab opening, roof/parapets and twelve solar panels.
- Side ramp descends 3.30 m in 26.4 m (conceptual 1:8); lower landing connects to a basement apron adjoining the garage opening.
- Site lawn zones, boundaries, gates, entry path, schematic tropical planting, rear dining canopy/columns and four warm fixtures.

## Design gate

OpenDesign MCP run `49f11fc5-48b7-44ce-b6b1-ec2828bad988` succeeded without unfinished work.
`get_artifact` returned the full referenced bundle, `truncated:false`; index, scripts, both stylesheets, SPEC and REVIEW were read.
Actual light plan and dark whole-building screens were rendered/reviewed before linked implementation tickets were created.
Retained design specification and run review: OPENDESIGN_SPEC.md / OPENDESIGN_REVIEW.md.
Current runtime preview: http://127.0.0.1:52135/api/projects/house-architecture-bim/raw/reference-villa/index.html.
The OpenDesign drawing is schematic SVG; production uses actual Three.js geometry and existing Redux commands.
Production void host is the First gallery slab, on the same level; it opens onto Ground living below.

## Automated checks

Final `pnpm check`: formatting, 200-line file guard, package boundaries, strict ESLint, TypeScript, tests and all production builds.
Final full run passed **215 tests / 57 files**, including all rotated-host cases.
New tests cover reference programme/room collisions, outside access routes, all landing supports, exact JSON roundtrip, invalid hosts/bounds, cascade deletion and copy host remapping.
Redux tests cover single undo/redo, stale/reviewer rejection and atomic invalid-command rollback.
Renderer ray tests show an actual opening in the host slab; removing the void fills it. Scene-key tests keep unrelated room groups unchanged.
View-frustum tests cover roof, section and exterior framing. Rotated-host tests exercise 0/90/180/270-degree void creation.
Legacy project and existing command/file/asset tests remain in the full suite.

## Real app renderer verification

Browser at http://127.0.0.1:5174/ uses the production React/model/Redux code, not the OpenDesign fixture.
Created the named project using the New project UI. Existing Garden House stayed in Home; intermediate agent-created studies and the roundtrip test copy were moved to recoverable Trash.
Created a typed column from Build; verified selected Properties, changed its elevation offset, undid the edit and creation.
Selected the First slab void; invalid width was rejected with visible feedback and no undo entry.
Reviewed Ground and First plans, Basement interior with all three cars, First interior with slab opening, exterior, cutaway, roof, actual clipped north–south section and both themes.
Room labels now render above furniture with scale-aware sizing; doors/windows remain individually selectable without flooding the plan with labels.
Saved a recovery checkpoint and the complete DOM-exposed portable backup.
Imported that backup through the actual file chooser as `Villa file roundtrip verification`: app reported **Project opened**. Re-exported elements and building matched exactly (175 elements).
Returned to the original project after moving only the verification copy to Trash.
Screenshots in evidence/ are actual app or OpenDesign captures; they are not photorealistic reference renders.

## Performance and preservation

Before changes: Garden House 66 elements, canvas 576 × 293, 357 geometries / 45 textures / 51,316 triangles; render p95 2.000 ms over 60 samples.
Reference villa: 175 elements, canvas 1152 × 307, 1,288 geometries / 51 textures / 410,644 triangles; observed render p95 6.3–6.4 ms over 60 samples in whole-building views.
These are render-call timings on this Mac/browser, not complete frame or drag latency and not a controlled before/after benchmark.
Scene-key invalidation/disposal remains in place; the slab rebuild depends on its own void. Existing local GLB cache retained.
All **491 baseline asset hashes match**; no source asset was edited or downloaded again. Original reference copied to references/.

## Native acceptance blocker

Native Electron production build succeeds and was relaunched. The native automation service reported:
“The Mac is locked and automatic unlock could not unlock it.”
Native clicks, native project creation/import, file-dialog save/reopen, physical pointer dragging/orbit and VoiceOver acceptance are therefore **not verified in this turn**.
Earlier cached native screenshots/clicks that produced no change are not acceptance evidence.
Unlock the Mac, reload the rebuilt House app, then create the Reference villa starting model or import North Garden Villa.json.
Complete REF01-04 with native screenshots, furniture drag/Escape/undo, each floor, whole-building orbit and native Save as → reopen.

## Native continuation — 2026-10-16

Native accessibility now exposes House and the native **Open House project** picker. Current Home has three saved projects and three in Trash; these user changes were preserved.
Opened Home → Open project → Import project… and the native Go to Folder sheet.
The exact existing path `/Users/gauthams/Work/Work/house/North Garden Villa.json` resolves as a file candidate.
Automation text entry and AX value updates show the full path, but Return/confirmation repeatedly resets the sheet to `/`; coordinate input also reported noWindowsAvailable/elementHasNoFrame.
No native import success or native pointer/save/reopen result is claimed. Left the full path in the sheet and requested manual Return → Open before dependent acceptance work resumes.
This is an automation blocker, not evidence of project-file corruption. Browser file roundtrip and prior strict checks remain valid; no production code changed in this continuation.

## Known design/engine limitations

This is a schematic adaptation of the collage, not a photorealistic replica, surveyed plan, structural design or code approval.
The original 52 × 78 ft dimensions were explicitly superseded by the approved 25-cent site. Room sizes, facade details and landscaping are inferred.
Beds, sanitary fixtures, counters, wardrobe and equipment are explicitly labelled measured proxies where the preserved catalog has no suitable mesh. Trees are procedural planting masses.
Gallery routes and guards are geometric intent; guard thickness, accessibility and all headroom/escape requirements need architect review.
Vehicle turning, transitions, drainage, excavation/retaining design and clearances are unresolved; a supported landing does not certify a drivable ramp.
Adapted entrance/path is at grade; the illustration's external veranda steps are not reproduced. Foundations, MEP routing and roof drainage are not modelled.
Slab void supports one opening per room; production validation rejects another void on the same slab. No general boolean/constraint engine or IFC export is claimed.
Section uses real material clipping without filled cut caps or drawing hatches. Site terrain is zoned flat components, not a topography solver.
Room areas shown in plans are gross rectangles; void area is stored separately. No quantity certification.
Warm fixture lighting is schematic; no shadow/photorealistic lighting study. Vite retains its existing >500 kB bundle-size advisory.
