# House relationship-editing workflow — design review specification

Entry `relationships/index.html`. New isolated slice, using `shell.css`, `relationships.css`, `model.js`, `relationships.js`. Existing House artifacts and house-app are unchanged. Design authority: sidebar-workbench, building-design and product-pages; Adaptive Canvas + Precision BIM palette/typography, labelled raster rails, central schematic and contextual Properties. PNG icons remain in the existing project-local sidebar-workbench/icons library. No SVG icons; SVG is architectural geometry only.

## Design brief / scope

Safely inspect and edit transform hosting without confusing model membership, attachment, semantic boundary references or connectivity. A user selects an instance, chooses a host/kind, edits local XYZ and relative rotation, previews the impact, and applies one atomic batch. Host deletion cannot silently destroy or orphan dependents. This is a production workflow design with a local interactive command fixture, not production integration or structural/code approval.

## Relationship semantics

| Class                | Meaning                                            | Transform / lifecycle                                                                      |
| -------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Containment          | Actual level or site membership                    | Fixture uses level/site frame; no automatic level transfer                                 |
| Surface attachment   | Child pose relative to roof/slab/wall face/balcony | Host translation/rotation propagates through transform ancestry                            |
| Wall-edge attachment | Placement along wall/boundary frame                | Door/window requires an opening wall; gate references boundary aperture                    |
| Boundary reference   | Semantic aperture/boundary association             | Separate typed edge, not ownership; gate reference synchronized with current boundary host |
| Connectivity         | Adjacency / route link between elements or levels  | Separate non-transform graph; does not imply containment or force pose movement            |

The editable kind choices are Surface attachment, Wall-edge and Containment. Boundary references/connectivity appear separately in Relationships, and are not disguised as another local-transform host option. The sample G→F stair connectivity is explicitly conceptual; no route solver is implemented.

## Examples in the same document

- SOL solar array → ROOF roof slab, surface attachment, Roof R.
- LIGHT pendant → SLAB Ground ceiling/slab, surface attachment with negative local Z.
- CAB cabinet → WALL wall face, surface attachment.
- GATE → BOUND north boundary, wall-edge plus separate boundary-aperture reference.
- TREE → SITE, containment.
- RAIL → BALC First balcony slab, surface attachment.
- SOFA → G actual level, containment.
- DOOR / WINDOW → WALL, wall-edge; window local Z represents sill offset.
- ROOF2 and WALL2 are valid alternate same-level hosts for rehosting demonstrations.

World pose uses host-local rigid transforms: world translation = parent translation + Rz(parent angle) × local XY, world Z = parent Z + local Z, world angle = parent angle + relative angle. Keep-world rehost computes inverse host transform; detach stores the existing world pose as the unhosted local/root pose. No physical size or geometry is changed by keep-world operations.

This focused prototype supports translation and rotation around Z only, not general 3D surface normals, sloped planes or arbitrary affine transforms. Level identity is explicit; a cross-level candidate is rejected rather than silently moving document membership. Host-picker lists incompatible candidates so category/cycle/conflicting-level feedback is inspectable.

## Editing flow

1. Select from Model or canvas; Properties defaults to Relationships. Instance tab shows world pose and dimensions. Selection survives rail toggles; Clear selection shows guidance.
2. Pick host and relation kind. Keep world pose is checked by default and recalculates local offsets **when host changes**. Subsequent typed local values are deliberate edits. Uncheck to preserve local values and allow resulting world movement.
3. Edit local X/Y/Z metres and relative rotation degrees. Preview impact validates candidate type, level, graph ancestry and values without mutating current document.
4. Solid geometry is current; dashed terracotta is proposed world geometry. Impact lists changed world poses, removed count, selected XYZ/rotation and captured revision.
5. One Apply atomically commits the complete candidate document with one undo boundary. Cancel discards preview/form staging. Existing unrelated objects remain intact.
6. Preview move host (+1m local X / +15°) stages host motion and all descendants by recomputing the graph, rather than writing arbitrary child world positions. Use Apply to commit; Undo restores the complete batch.

Draft preview can be invalid; Apply is disabled. Cycle checks precede host compatibility errors. Examples: ROOF hosted to SOL reports a cycle; SOL to SLAB reports incompatible type and conflicting actual level; DOOR detached reports opening-wall requirement. Native range fields reject nonnumeric input; model command also checks finite values.

## Delete safety

Delete selected host/element opens a named impact dialog. Site and actual-level roots are disabled in this slice. Every direct dependent must have an explicit **Detach keep world** or **Rehost keep world** resolution before delete preview can proceed. Openings cannot detach: they must rehost to a valid opening wall. Rehost choices are type/level compatible; graph validation still runs to reject cycles. Descendants of a rehosted child retain their local transforms.

No automatic cascading deletion. Dialog Preview delete impact stages a whole candidate; no record is removed yet. Main Apply is the only commit. References involving the removed host are cleaned; gate boundary references are synchronized to its new host. Affected connectivity edges are removed explicitly with the host. Undo restores host, relationships and every dependent pose/reference together.

## Guards, state and persistence

- Read-only review blocks apply and undo; editor controls are disabled. Selection and inspection remain usable.
- Expected revision is captured when selection/form is loaded. Apply rechecks revision and validates the entire graph, not just the edited object. Review states can advance revision to demonstrate stale rejection. Cancel/reselect/Preview refreshes the baseline.
- Only `house-relationships-v1` is read/written. Version 1 stores the illustrative document, revision and theme. Existing keys, exports and source assets are not modified. Failed reads retain source storage and open a session fixture with an honest notice. This is not native file recovery or multi-window concurrency.
- Document, selection, layout and temporary preview are separate concerns. Preview and undo history are session-local; only committed local fixture document is saved. Reload opens a committed document, not an unapplied proposal.
- Stable IDs identify nodes and edges, not names or tree positions. Renames must not break relationships. Persisted roots/graph require stricter production schema migration and reference integrity handling than this focused demo.

## Production integration / ownership

This runtime's `Relations` object is a design fixture. Production must use the existing canonical Redux/model store and existing command/history layer. Do not introduce a second document store or evaluate model-supplied code. Proposed aliases below are not claims that these exact tool names already exist.

| Surface                               | Module                                  | Contract                                                                      |
| ------------------------------------- | --------------------------------------- | ----------------------------------------------------------------------------- |
| Relationships tab / fields            | properties-panel                        | Existing selection selectors; staged local form only                          |
| Host candidate tree                   | project-browser                         | Typed stable-ID candidates, compatibility and actual-level filters            |
| Host frames / transform propagation   | editor-react + canonical model commands | Reuse existing objects; derive descendants, no independent duplicated poses   |
| Relation schema / validation          | existing model command layer            | Discriminated edges; cycle detection; expected revision; host geometry checks |
| Preview canvas / impact               | editor-react                            | Ghost geometry from staged candidate; no document mutation                    |
| Atomic Apply / delete / Undo          | existing Redux command history          | One transaction and one undo record for full affected set                     |
| Rail/tab composition                  | panel-system + workspace-shell          | Stable Model/Properties IDs, accessible toggles                               |
| Inputs, PNG icons, focus/error/status | ui                                      | Shared design tokens and accessible controls                                  |
| Permissions/preferences               | settings                                | Read-only and presentation theme; never agent-controlled escalation           |

Production attach/detach/rehost/move-host/delete-host must share one validator and transactional command path for manual UI and MCP. Resolve full affected closure, show impact, verify permissions/scopes and revision at commit, and roll back every operation on any failure. Issued drawing baselines stay unchanged; applicable draft drawings/schedules must be marked stale through existing model infrastructure. This prototype does not implement drawing regeneration or issued snapshots.

## MCP command examples

```json
{
  "tool": "relationships.propose",
  "projectId": "courtyard-study",
  "expectedRevision": 1,
  "commandId": "stable-client-idempotency-key",
  "elementId": "SOL",
  "operation": "rehost",
  "hostId": "ROOF2",
  "relationKind": "surface",
  "keepWorld": true
}
```

`host.move.propose` returns transformed affected IDs/world poses. `host.delete.propose` requires dependent resolution map. `relationships.apply` takes approved proposal ID + expected revision + idempotency key. Actual implementations map these aliases to existing Redux commands. External agents may propose but cannot bypass human approval, grant themselves scopes or silently change active project. Unknown command outcomes require status lookup before resubmission; no live MCP/provider integration exists here.

## Future capabilities — explicit boundaries

**Independent-wall topology:** current WALL/WALL2 are stable schematic wall-face frames. No wall splitting/merging, manifold topology, junction regeneration, true hosted void cutting, edge identity remapping or opening swing geometry solver is implemented. Production wall-face/edge IDs must survive topology edits or report unresolved hosts for rehosting; never silently bind to a visually similar edge.

**Terrain solver:** SITE is a flat reference frame. Tree/site containment does not sample terrain, derive grade, orient to slope or validate planting clearances. Terrain interpolation, normal alignment, cut/fill and geospatial datum handling remain future independent solver work. No structural or regulatory certification is implied by any relationship.

## Acceptance scenarios

| Scenario                             | Expected                                                                          |
| ------------------------------------ | --------------------------------------------------------------------------------- |
| Solar ROOF→ROOF2, keep-world checked | Local values change, world pose unchanged, single batch                           |
| Unchecked rehost / local rotation    | Ghost shows changed pose before commit                                            |
| Move roof host                       | Solar follows translation + rotation; unrelated Ground elements unchanged         |
| Move level host                      | All transform descendants follow; separate connectivity is not a transform parent |
| Light ceiling attachment             | Negative Z maintained; level conflict feedback on Roof candidate                  |
| Cabinet WALL→WALL2                   | Valid face attachment with explicit keep-world computation                        |
| Gate boundary attachment             | Boundary reference and transform host remain synchronized                         |
| Tree site / sofa level containment   | Membership and offsets distinguished from surface attachments                     |
| Door/window detach                   | Rejected; valid same-level wall rehost required                                   |
| Host ancestor→descendant             | Cycle error; document unchanged                                                   |
| Delete WALL without choices          | Blocked; DOOR/WINDOW must rehost; CAB may detach/rehost                           |
| Delete with all choices              | Preview then atomic Apply; no orphans; Undo full restore                          |
| Stale / reviewer Apply               | Rejected without partial change                                                   |
| Cancel/Escape                        | Preview discarded; model untouched; canvas focus                                  |
| Theme/reload                         | Semantic UI and committed fixture retained; no old prototype-key writes           |

Design evidence and automated checks are recorded in REVIEW.md / verification.json. No app tickets or house-app implementation in this run; this artifact is for required design review first.
