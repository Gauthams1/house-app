# Residential building acceptance matrix

Design review and implementation acceptance are separate. Run the complete journey
on a ground + two upper floors + basement fixture. Use a second legacy project to
verify migration. Record fixture, expected/actual outcome, environment and evidence.
No completed ticket removed by the user is recreated by this matrix.

| ID        | Scenario                                             | Required result                                                                           |
| --------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| SITE-01   | Create 24 × 30 m plot, 3 m setbacks, north 25°       | Plot dimensions and buildable envelope agree in plan/3D and save/reopen                   |
| SITE-02   | Footprint crossing plot/setback boundary             | Exact conflicting boundary identified; no silent geometry clipping                        |
| SITE-03   | Invalid/zero dimension, excessive setback            | Action rejected with field-level reason, unchanged document/history                       |
| SITE-04   | Move/rotate house inside plot                        | Rooms and hosted objects follow atomically; north remains site-owned                      |
| SITE-05   | Concave survey polygon and unit change               | Unsupported geometry explicitly rejected or correctly handled; metres preserved           |
| LEVEL-01  | Add upper level +3.2 m and basement -3.0 m           | Explicit ownership/elevations; distinct editable plans and stacked geometry               |
| LEVEL-02  | Change elevation of upper level                      | Linked objects and stairs/ramps recalculate without losing IDs                            |
| LEVEL-03  | Duplicate populated floor                            | New IDs; furniture/openings reference new hosts; original floor unchanged                 |
| LEVEL-04  | Delete populated floor with connected stair          | Impact preview; Cancel safe; remove/reassign action atomic and undoable                   |
| LEVEL-05  | Switch active floor mid-drag                         | Pending gesture cancelled; no object moves onto another floor accidentally                |
| LEVEL-06  | Repeated elevations/overlapping storeys              | Duplicate/overlap warning or validation; no hidden coincident geometry                    |
| ROOM-01   | Place room in active building/floor                  | Hierarchy and position correct; asset placement inherits level                            |
| ROOM-02   | Drag room with furniture/window/door                 | All hosted geometry follows; exactly one undo snapshot                                    |
| ROOM-03   | Room outside footprint or overlapping peer           | Specific conflict selectable; different-floor rooms do not conflict                       |
| OPEN-01   | Window width 1.5 m, sill 0.9 m, height 1.2 m         | Real void at 0.9–2.1 m; solid wall below sill and above head                              |
| OPEN-02   | Window crossing wall edge/top or overlapping door    | Rejected without history mutation; clear dimensions/reason                                |
| OPEN-03   | Move/rotate/resize window host                       | Window follows or invalid resize rejected; no detached facade geometry                    |
| OPEN-04   | Cross-floor window/door host or destination          | Invalid link rejected; window never satisfies doorway access route                        |
| FINISH-01 | Apply inside plaster/outside stone/floor timber      | Correct independent faces/surfaces update and retain values after reopen                  |
| FINISH-02 | Missing local texture/GLB and native catalog access  | Named fallback and error state; bounded trusted catalog access only                       |
| STAIR-01  | Connect basement -3.0 to ground 0.0                  | Rise 3.0 m; selected run/riser count gives consistent actual dimensions                   |
| STAIR-02  | Edit source or target elevation                      | Rise and riser dimensions recalculate; unresolved landing/headroom visible                |
| STAIR-03  | Delete target level or select same-level connection  | No dangling link; safe rejection or explicit atomic impact resolution                     |
| STAIR-04  | Flight through upper floor slab                      | Correct slab opening and landing; blocked flight remains visibly unresolved               |
| RAMP-01   | Rise 0.6 m/run 7.2 m                                 | Slope 1:12 (8.333%); derived geometry agrees in plan/3D                                   |
| RAMP-02   | Excess slope, zero run, short landing                | Invalid geometry rejected; schematic/design warning distinguished from legal compliance   |
| VIEW-01   | Interior/exterior/cutaway, active/all floors         | Visibility explicit; basement editable; hidden objects cannot be selected/dragged         |
| VIEW-02   | Orbit/pan/zoom and fit whole building                | Camera changes do not mutate document or undo history                                     |
| VIEW-03   | Lost WebGL context, async load after floor change    | Visible recoverable state; stale loads discarded; model remains intact                    |
| DOC-01    | Save/reopen complete four-level project              | Plot, ownership, elevations, materials and links identical                                |
| DOC-02    | Legacy ground-floor project                          | Deterministic migration, no destructive silent rewrite; old door repair available         |
| DOC-03    | Corrupt file, oversized input, interrupted save      | Existing document safe; actionable reason and recovery                                    |
| CMD-01    | Undo/redo each site/level/opening/circulation action | Entire document restored atomically, bounded history                                      |
| CMD-02    | Reviewer, stale command, malformed MCP edit          | No mutation through alternate UI/IPC/MCP routes                                           |
| UI-01     | Light/dark at 1280 and 1024 widths                   | Controls, selection, dimensions and error text readable; no blocked critical action       |
| PERF-01   | 4 levels/1000 elements, repeated editing             | Record p95 interaction/frame time and heap/GPU trend; compare baseline; bounded resources |
| ASSET-01  | Compare original source baseline                     | All 491 hashes unchanged; no redownload of already available assets                       |

Stair/ramp dimensions here are geometry fixtures, not a jurisdictional compliance
standard. Native GPU, file pickers and restart recovery require native evidence.
Do not replace them with browser screenshots when reporting release readiness.

## Implementation observation — 14 October 2026

See [verification evidence](building-implementation-verification.md). No row above
is treated as a fully passed release scenario from automated evidence alone.

| Scenario group | Observed coverage                                                     | Remaining acceptance                                       |
| -------------- | --------------------------------------------------------------------- | ---------------------------------------------------------- |
| SITE-01–05     | Plot/footprint validation and atomic rotation tests; browser controls | Exact boundary feedback, specified fixture, native reopen  |
| LEVEL-01–06    | Model/Redux add/edit/copy/delete guards; native four-level creation   | Native cancellation/reassignment and stale pointer gesture |
| ROOM-01–03     | Floor-scoped placement; browser real furniture drag and one Undo      | Native room drag carrying all hosts; conflict feedback     |
| OPEN-01–04     | Schema negatives, actual Three void geometry, native add window       | Native pointer/resize/keyboard and saved-file comparison   |
| FINISH-01–02   | Independent faces, texture ownership; native catalog sofa             | Both themes, missing asset UX, native retained textures    |
| STAIR-01–04    | Dimensions, higher-floor slab cuts, modeled clearance                 | Native pointer/landing/headroom review                     |
| RAMP-01–02     | 1:12 fixture, descending basement geometry; native ramp creation      | Native placement and warning UX                            |
| VIEW-01–03     | Browser stacked WebGL; floor filtering; stale-load ownership tests    | Native orbit/drag/GPU and context-loss recovery            |
| DOC-01–03      | Full four-level atomic file test, legacy/corrupt recovery tests       | Real native pickers and complete save/restart equality     |
| CMD-01–02      | Whole-document history; HTTP/Redux stale/read-only validation         | Live native IPC/MCP service and every UI alternative       |
| UI-01          | Browser 1280 layout and native controls observed                      | Full keyboard, light/dark and 1024-width matrix            |
| PERF-01        | 1000-element automated/browser profile; measured optimization         | Native GPU/heavy GLB stress and final frame-time profile   |
| ASSET-01       | All 491 SHA256 hashes unchanged after implementation                  | Passed baseline comparison                                 |
