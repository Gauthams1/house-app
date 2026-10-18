# REF01 — Build the complete reference villa

Status: implementation and browser/file verification complete; native acceptance pending because the Mac is locked.
Reference: ../../../references/north-garden-villa-reference.png.
Preserve Garden House and the source asset library. Create a separate reference study.

## Brief and assumptions

Use the supplied collage for a basement + ground + first-floor contemporary house,
with north road/front veranda, south balcony/outdoor dining, flat roof with solar,
stone/timber façade, large glazing, double-height family living and planted site.
Reference labels conflict: 52 × 78 ft is about 9.3 cents, versus the earlier 25-cent
brief; room dimensions and garden/ramp extents cannot all fit literally. User approved the earlier 25-cent plot; adapt the reference to fit it. Record inferred dimensions separately from
literal labels. Do not silently distort the model to make the illustration fit.

## Missing capability plan

| Slice | Missing work                                                 | Exit evidence                                                            |
| ----- | ------------------------------------------------------------ | ------------------------------------------------------------------------ |
| 01    | Reference reconciliation and measured room/site programme    | Explicit scale, north, storeys, areas and inference register             |
| 02    | OpenDesign creation/inspection controls                      | Completed bundle and rendered review                                     |
| 03    | Typed architectural components and slab voids                | Validated model/commands; legacy, undo and file round-trip               |
| 04    | Flat roof, parapets, canopies and solar array                | Real level-linked geometry, roof visibility and editable properties      |
| 05    | Double-height living/gallery opening                         | Actual upper-slab subtraction; retained gallery/railings and level links |
| 06    | Veranda, balcony, external steps, columns and façade screens | Separate assemblies/materials/elevations, not fake furniture labels      |
| 07    | Basement vehicle ramp, apron and retaining walls             | Adjacent level links, slope/clearance feedback and coherent entrance     |
| 08    | Glazing and room-specific openings                           | Hosted openings/glass; doors form circulation routes                     |
| 09    | Site lawn, boundaries, gate, paths and planting              | Plot-scale site geometry; existing assets reused                         |
| 10    | Interior furnishings, kitchens, baths and utility/services   | Catalog availability/provenance; proxies clearly labelled                |
| 11    | Exterior/interior materials and lighting                     | Material ownership, restrained shadows/lights, no photo-quality claims   |
| 12    | Reference house authoring and editable project               | Full programme in a new saved project, separate from Garden House        |
| 13    | Native walkthrough, floor/site/roof/section inspection       | Screenshots, pointer/edit/undo/save/reopen evidence and strict checks    |

## Entry criteria

Read current source and full OpenDesign design bundle. Complete the design gate
before creating implementation micro tickets. Research primary BIM/renderer sources.
Keep 200 lines/file, 50/function, 10 statements, complexity <=9; no lint disables.

## Testing and exit criteria

Validate relationships at every boundary; reject missing levels/hosts, invalid voids,
outside-plot objects and stale/reviewer mutations. One command/gesture is one undo
entry. Round-trip the entire building through native files. Reopen Garden House to
check compatibility. Check every floor, basement access, roof/solar, façade, balcony,
double-height opening and whole site in 2D/3D, with selection and material editing.
Use disposal/dirty-object updates and measure the final model instead of claiming
unmeasured optimization. Preserve all 491 recorded source-asset hashes.

Reference design remains schematic: ramp/headroom, structure, guards, drainage and
local building requirements require an architect's resolution. The render is not a
survey, engineering approval or promised photorealistic match to the illustration.

Implementation tracking: REF01-01 through REF01-04. Full evidence and explicit remaining scope are in ../reference-villa/VERIFICATION.md. The delivered model is an editable schematic adaptation, not a completed construction design. External veranda steps from the illustration are not reproduced: the adapted path and veranda meet at the same datum.
