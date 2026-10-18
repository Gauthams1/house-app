# Reference villa — architectural component authoring

Entry: `reference-villa/index.html`. Scoped runtime files: `model.js`, `drawing.js`, `villa.js`, `villa.css`, `shell.css`. Supplied `reference.png` is unchanged (1536 × 1024). Rails use existing local PNG masks from `../sidebar-workbench/icons/` with inherited provenance/license. No SVG icons; SVG is reserved for architectural geometry.

## Design authority and reference adaptation

House Adaptive Canvas + Precision BIM remains authoritative: sidebar-workbench shell, project-management navigation, graphite/ivory surfaces, Avenir/system type, compact labelled rails, contextual Properties and generous plan. Source collage is displayed full-frame alongside the drawing and in a modal viewer. No generated reference substitute, hotlinks or remote runtime.

Approved adapted site is **1011.714 m²**, width **28 m**, depth **36.132642857 m**. North is negative plan Y; road and gate are north. Source 52 × 78 ft labels are inconsistent with the brief and intentionally ignored. All room and component dimensions are inferred design parameters, not construction/code approval.

### Physical model

- Basement B: −3.30 m. Three-car garage, store, stair lobby, electrical/inverter/pump room.
- Ground G: 0.00 m. Parents bedroom/bath, bedroom2/bath, living/dining, show kitchen, work kitchen, utility, stair lobby. Broad canopy north over an extended veranda zone.
- First F: +3.45 m. Master, walk-in wardrobe, master bath, bedroom4/bath, family lounge, gallery and stair lobby. South balcony and guard.
- Roof datum R: +6.50 m. Flat slab, four parapet runs and six schematic solar panels. **Not an occupied storey.** No extra upper residential floor.
- Site S: 0.00 m. North boundary/gate component, path/lawn zones, side ramp, rear dining terrace and tropical planting masses.
- Main illustrative envelope x6..22, y15..29 (16 × 14 m); canopy x5..23, y11..15; balcony y29..31.2. Coordinates are metres from plot northwest.

First slab V01 opening x11,y15,w6,d7 is hosted by G-L living/dining, with slab offset −0.22 relative First. It is a **subtractive region**, not furniture. Plan displays the opening, whole-building cutaway uses an even-odd slab path with an actual hole, and section omits the First slab across its central interval. Roof remains above. Removing V01 fills the schematic slab and produces “Living void missing”. The double-height volume exists only under this opening; the remaining living/dining area can retain First above.

Stairs are typed source→target links B→G and G→F with 19 conceptual treads. Their footprint/tread projection updates on edits. Landings, stair slab holes and headroom are unresolved. Vehicle ramp slopes from Site 0 to Basement −3.30 over 26.4 m: conceptual **1:8**. Side ramp termination/garage turning, transitions, drainage and clearances are unresolved and visibly flagged. These are not buildable circulation solutions.

## Authoring surfaces

Left: Model, Build, Views, Reference; bottom Settings. Right: Properties and Inspect. One panel per side, independent hide/toggle, narrow windows use temporary side overlays. Escape returns to canvas and closes narrow panels; native dialog handles modal Escape. Labelled PNG rail controls have expanded/control metadata. Canvas and tree share component IDs; SVG selection accepts Enter/Space.

Build has a new **Architectural elements** section with typed roof slab, canopy, balcony slab, column, parapet, railing, façade screen, solar, boundary/gate, path/lawn, planting and lighting. These create component drafts, not furniture proxies. A separate **Room-hosted slab void** section defines host Ground room and First-floor bounds. Duplicate void creation is disabled in this focused prototype.

Properties: name, subtype, actual level, X/Y/width/depth/height, offset relative floor, material and optional host. Draft Create and existing Apply both use a captured revision. Cancel discards unapplied form state. Validation rejects non-finite/negative sizes, outside-site bounds, missing host, invalid void level/host and void exceeding host footprint. Room programme is read-only in this focused refinement. Host-relative transforms are not an implemented general constraint solver.

Views: Floor selector for Basement/Ground/First/Roof/Site, Whole building (Exterior or Cutaway), north–south section and Site. “Whole building” is a schematic SVG axonometric, **not WebGL, photorealism or a production renderer**. Topological opening affects projected First slab; slabs otherwise show zero-thickness top surfaces, some components use projected faces. Materials are semantic fills, not PBR fidelity. Section is a diagram derived from the same opening presence and level elevations, not a full intersection engine.

## New-project creation and preservation

Visible **Create Reference villa** opens named confirmation with adapted site dimensions and level count. Cancel is default focus. Current study remains in the isolated project's array and is selectable in Model. Creation commits a fresh independent seeded study and opens it. Invalid name, reviewer access or simulated command failure leaves the current project unchanged. No production Home library is replaced or modified.

## Model command / production ownership mapping

This prototype contains a local fixture command adapter to demonstrate transaction semantics. It does **not** call production Redux or introduce proposed replacement storage. Eventual implementation must route all document mutations through the existing application's Redux/model command layer; resolve actual command identifiers in that repository rather than treating the fixture strings as established production APIs.

| Surface / fixture operation   | Eventual module                  | Required existing command integration                                                   |
| ----------------------------- | -------------------------------- | --------------------------------------------------------------------------------------- |
| Architectural element palette | building-controls                | Dispatch existing typed-element create command; extend schema discriminator if needed   |
| Component editor / Apply      | properties-panel                 | Existing validated instance update command with expected revision                       |
| First slab void               | building-controls + editor-react | Existing hosted opening/slab subtraction command; update room/host relations atomically |
| Component remove              | properties-panel                 | Existing reversible delete command; guard hosted dependents                             |
| Undo/Redo                     | workspace-shell                  | Existing Redux history; no component-local document history                             |
| Model / selection             | project-browser + editor-react   | Existing active document, floor and selection selectors                                 |
| Reference new-project flow    | workspace-shell                  | Existing project repository create + checkpoint commands; preserve current project UUID |
| View projections              | editor-react                     | Existing scene/plan selectors; roof datum separate from occupied floors                 |
| Rail layout / chrome          | panel-system + ui                | Stable panel IDs, shared controls and semantic tokens                                   |
| Reference asset               | asset-library                    | Preserve supplied file provenance and full-frame aspect ratio                           |
| Reviewer / error settings     | settings                         | Existing permission and failure-reporting contracts                                     |

A document command must check read-only, expected revision, typed payload, host and geometry validation, then commit atomically with one undo boundary. Failure leaves the original document unchanged. Fixture command IDs `component.create/update/remove` are explicit demo adapters, not a claim that those names already exist in production. Stale simulation advances fixture revision without rerender so captured Apply fails visibly. Existing selection/layout/document state remain separate in production; **no second BIM store**.

## Persistence and recovery boundaries

Only `house-reference-villa-v1` is used. Stores version, theme, project records, active project ID; no production keys. Layout/selection and undo are session-local. Storage errors use a session copy and visible notice; source data is not modified during failed reads. This is not native crash recovery, Keychain, file export, provider integration or multi-window durability. No Electron code or app assets originals are changed.

## Acceptance matrix

| Scenario                                  | Expected                                                  |
| ----------------------------------------- | --------------------------------------------------------- |
| Create named Reference villa              | New record; old retained; adapted dimensions stated       |
| Cancel / failed creation / reviewer       | Existing active project unchanged                         |
| Select component from Model/plan          | Same ID and actual level in Properties                    |
| Create any architectural type             | Typed draft; explicit validated command commit            |
| Edit offset/dimensions/material           | Apply changes selected component; Cancel does not         |
| Stale Apply / read-only / command failure | Error visible; no document mutation                       |
| Remove void then Undo                     | First slab filled / missing feature shown / hole restored |
| Whole-building Cutaway                    | First hole readable; only B/G/F and roof datum            |
| Roof view                                 | Slab/parapets/solar, no extra occupied floor              |
| Site view                                 | North road, planting, ramp, rear terrace                  |
| Reference viewer                          | Full 1536:1024 image, no cropping                         |
| Theme / reload                            | Semantic theme retained when storage available            |
