# Garden House interface walkthrough — 2026-10-16

## Delivered model

Garden House — 3 storeys + basement, created from Blank house using the app UI.
Plot 24 × 20 m; footprint 16 × 12 m; four levels at −3, 0, 3 and 6 metres.
Each level has 192 m² of arranged rooms; there are no room overlaps.

| Level    | Arrangement                                                                    |
| -------- | ------------------------------------------------------------------------------ |
| Basement | Garage, workshop, media room, utility/storage, continuous stair hall           |
| Ground   | Living, dining, kitchen, guest bedroom, bathroom, entrance/stair hall          |
| First    | Main bedroom, bedroom two, family lounge, study, bathroom, stair hall          |
| Second   | Sky lounge, fitness studio, creative studio, guest suite, bathroom, stair hall |

66 elements: 23 rooms, 20 doors, 12 windows, 3 stairs and 8 furniture instances.
Three aligned flights connect B1→G→L1→L2 at x=15.8, y=5 m. Arrival landings sit in
real rooms; the target floor slabs include the existing circulation openings.
Room doors form connected routes to the ground-floor exterior entrance. The top
floor uses glass exterior finishes. Timber, tile and concrete finishes reference the
existing local material catalog; furniture uses available local CC0 models.

## Interface changes

Home cards expose Delete project. Named confirmation focuses Cancel; deletion moves
the entire record to recoverable Trash. Deleting the current/last project closes its
workspace without opening another. Restore retains its ID/model and requires Open.
Storage failure leaves the original record intact. Renderer/native synchronization
marks an empty workspace read-only after active-project deletion.

The drawing toolbar always shows Floor. Selecting a level returns to its 2D plan.
Whole house 3D defaults to all levels. Building view uses readable labels for Whole
house, Selected floor, Floor interior, Exterior and Cutaway. Existing controls orbit
and fit the model. Adding a room now selects it and opens Properties automatically.
Placement candidates include room/footprint edges, fixing valid strips missed by the
old grid. The schematic access graph now follows supported stair/ramp landings.
Backup is an ordinary downloadable link rather than a transient unattached anchor.

## Evidence

All house content was authored by clicking UI controls and committing fields. No
MCP model generation, Redux injection, direct storage edits or hand-written project
fixture was used. Overlapping new-room selection was worked around with the model
tree, then automatic selection was implemented. Rejected early dimensions were
corrected after final placement and checked in the exported model.

The actual export link supplied examples/ui-authored/garden-house.house. A temporary
.json copy was imported through Electron's native macOS Open picker. The native
Save project as dialog wrote ../Garden House.json; parsed content equals the export.
Electron's saved project library now contains the full house.

Browser: confirmed each floor's plan; Whole house and Cutaway WebGL; named delete,
Cancel focus, cancellation, active deletion, Trash restore, reload persistence and
new-room auto-selection/Undo using Disposable deletion check. That test record stays
recoverably in browser Trash. Original projects remain present.

Native: imported the exported file, inspected each floor selector/plan accessibility
state, rendered real furniture/textures and the whole-house WebGL view, used the
native Save dialog and confirmed its Saved status. Light preference selection was
confirmed through accessibility; the final visual proof is the dark whole-house view.
Native pointer orbit attempts did not establish a verified camera change. A later
Dock visibility request timed out; do not count it as successful native mouse QA.

Screenshots in docs/screenshots/garden-house include browser floor plans, native
plan captures and native-whole-house.png. Native capture caching limits conclusions
from individual plan PNGs; the refreshed accessibility states and exported geometry
are the evidence for per-floor contents. The whole-house dark render was reviewed.

pnpm check passed: strict file/function/statement/complexity limits, package
boundaries, zero-warning lint, types, 199 tests in 52 files and all builds. Added
regressions cover trash/restore/storage failure, placement strips, the actual authored
house round-trip, room overlap, all-room exit routes and missing stair landings.
All 491 preserved source-asset hashes match the baseline. Existing large-chunk build
advisory remains; no bundle performance improvement is claimed.

## Practical limits

This is a schematic editable model, not a construction or regulation approval.
Roof design, basement vehicle access/retaining structure and structural/guard design
were not authored in this walkthrough. Plan labels can still overlap; rejected
property edits need clearer inline feedback. Floor/view restoration is not yet saved
per project, although the complete building and finishes persist. Native pointer
interaction and VoiceOver acceptance remain open beyond the verified checks above.
