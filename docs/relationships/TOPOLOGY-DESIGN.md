# Independent walls and spaces — design gate

Entry: [Workbench](index.html). Extends [Relationship contract](../relationships/spec.md), [Sidebar workbench](../sidebar-workbench/SIDEBAR_SPEC.md), building-design and product-pages. Design prototype only; no house-app code changes. Existing files and project stores remain untouched.

## Brief and scope

Adaptive Canvas + Precision BIM desktop: a large architectural canvas, raster-icon rails, model tree and contextual Properties panel. Light, Dark and System preferences persist separately. System follows live OS appearance; explicit choices override it. CAD colours follow theme, dimensions use metres and mono. This is the next review gate before implementation tickets, not a production geometry engine.

Two adjacent rectangular spaces share exactly one explicit independent wall W-07. A door D-01 and window O-02 belong to that wall once, never to duplicate inferred room edges. Scope includes translation of a vertical partition, wall dimensions, opening anchors, migration, impact review and reversible atomic commit. Arbitrary polygons, angled partitions, wall split/merge, room merge, independent-wall intersection solving, terrain solving and structural/code approval are future capabilities. No drainage, egress or structural conclusions are inferred.

## Local fixture and identity

Outer baselines span (0,0) to (12,8). Outer thickness is fixed at 0.20 m. W-07 initially spans (6,0) to (6,8), thickness 0.20 m, height 3 m. W-01/W-02 are the north segments, W-03 east, W-04/W-05 south, W-06 west. Moving the partition changes junction endpoints on W-01, W-02, W-04 and W-05 without replacing their IDs. These fixed outer walls are context, not independently editable in this slice.

S-01 references W-01 inside, W-07 west, W-05 inside and W-06 inside. S-02 references W-02 inside, W-03 inside, W-04 inside and W-07 east. West/east are named geometric face sides, independent of baseline direction; production face keys must be stable through direction reversal. The local fixture forbids reversal.

Clear widths derive from faces: west = x − thickness/2 − 0.10; east = 11.90 − x − thickness/2. Both rooms have clear depth 7.80 m. Initial widths 5.80/5.80 m; x=7 produces 6.80/4.80 m. Areas derive from these clear dimensions. The drawing shows baseline schematic geometry; physical wall-face dimensions appear numerically rather than claiming a fully joined wall solid.

Openings anchor along W-07 from start (x,0), towards (x,8). D-01 offset 1.00, width .90, sill 0, height 2.10. O-02 offset 4.50, width 1.50, sill .90, height 1.20. World anchor = (wall X, offset, sill). On wall translation local offsets remain unchanged and world X changes atomically. Symbolic plan openings do not assert a production wall boolean cut.

## Migration — never silent

Load starts as immutable legacy room-edge source. Geometry controls are disabled until explicit migration. Migration report offers three isolated report fixtures:

1. Exact: eight room edges become seven walls. Coincident shared edges deduplicate to W-07 and two opposite face references. Source shape is unchanged.
2. Ambiguous: shared edge candidates at X=6.00 and X=6.15. No automatic merge. User must explicitly choose S-01 edge as canonical. Report states S-02 boundary moves −0.15 m and gains .15 m width. Commit records the disputed source coordinates, issue and resolution in migration metadata. This is an illustrative report variant; it does not import an external model.
3. Invalid: overlapping legacy rectangles. Migration is blocked, original source unchanged; repair in source is required.

“Create explicit-topology copy” is the sole migration commit. It preserves `legacy` and migration provenance inside the isolated study; it does not replace any existing House project or write native BIM files. Migration is undoable. Production must save source checksum, source revision, importer version, all source edge mappings and per-opening reassignment. Unresolved ambiguity or errors block commit. Dismissal leaves source unchanged. Repeating migration on an already migrated study is disabled; the report remains accessible for reviewing the three fixtures. Undo migration to try another variant.

## Control and implementation mapping

| UI                      | Local implementation                                   | Production responsibility                        |
| ----------------------- | ------------------------------------------------------ | ------------------------------------------------ |
| Model rail              | Show/hide model tree                                   | Adaptive dock state                              |
| Walls / Properties rail | Select W-07                                            | Stable selection service                         |
| Model items             | W-07, D-01, O-02 context selection                     | Element ID selection, Escape/cancel draft policy |
| Geometry tab            | Numeric baseline endpoints, height, thickness          | Wall document mutation proposal                  |
| Opening geometry        | Anchor offset, width, height, sill                     | Wall-owned opening schema                        |
| Relationships tab       | Read-only typed reference graph                        | Reverse dependent index                          |
| Preview impact          | `Topology.prepare(patch)`                              | Pure solver/validator; immutable candidate       |
| Apply atomically        | `Topology.apply(preview)`                              | Revision-guarded atomic document transaction     |
| Discard / Escape        | Drop candidate                                         | No mutation or undo entry                        |
| Undo                    | In-memory pre-transaction snapshot, monotonic revision | Canonical command history                        |
| Delete W-07             | Dependent report, blocked                              | Dependency-safe deletion policy                  |
| Save study              | `Topology.save()` localStorage                         | Atomic native document writer                    |
| Reopen saved            | Validated local stored document                        | Versioned native reader/migration gate           |
| Appearance              | Separate preference key                                | Shared semantic theme service                    |
| MCP contract            | Read-only command examples                             | Agent proposals through same validator           |

HTML entry loads local shell.css, topology.css, model.js and topology.js. Raster icons are reused from sidebar-workbench/icons, via currentColor CSS masks; no SVG action icons. Architectural SVG is a plan diagram only. Model logic is isolated in `model.js`; UI never mutates existing application stores.

## Preview and atomic semantics

Geometry is staged via Preview impact. Current drawing stays solid; valid candidate is terracotta dashed. Labels retain committed values until Apply; impact lists proposed clear widths, both space faces, both opening transforms and four outer junction changes. Invalid candidates display errors and disable Apply; no invalid ghost is rendered. Apply produces one history item and one revision increment for all consequences. Undo restores dimensions, openings and boundaries together. Changing element discards a staged proposal; entering fresh values requires another preview.

Bounds are fixture guards, not regulations: vertical wall with equal start/end X, fixed Y endpoints 0 and 8; thickness .10–.60 m; height 2–6 m; each clear space width at least 1 m. All numbers must be finite. Openings must have positive width/height, nonnegative offset/sill, fit the wall interval and height, and not overlap one another along the baseline. Endpoint rotations and room collapse are rejected. Production validation must evaluate resolved solid/face topology and tolerance-aware opening collisions, not reuse these simplified checks.

## Relationships and safe deletion

Space boundary references are not containment. W-07 is contained in Ground. D-01/O-02 are wall-owned openings; generic surface attachments use the prior Relationships contract. Door connectivity S-01↔S-02 is semantic adjacency, not a transform parent or code-approved route.

Delete reports all four dependents and commits nothing. Rehosting/removing openings alone cannot free a wall still bounding two spaces. Production must request explicit opening rehost/removal plus valid replacement space boundaries, validate the complete candidate and then offer one atomic delete transaction. This fixture does not implement partition dissolution or space merge and therefore keeps delete blocked. Never cascade-delete spaces or silently detach an opening.

## Proposed UI/MCP commands

These are design semantics, not an available MCP endpoint:

```json
{
  "command": "wall.previewUpdate",
  "projectId": "study",
  "wallId": "W-07",
  "expectedRevision": 2,
  "baseline": [
    [7, 0],
    [7, 8]
  ],
  "height": 3,
  "thickness": 0.2
}
```

Returns immutable preview token, before/after geometry, affected IDs, reference changes, stale drawing IDs, errors and source revision. `wall.commit({previewToken,expectedRevision,commandId})` rechecks revision, permissions, token integrity and all invariants. Same command ID + same payload returns prior outcome; same ID + different payload conflicts. Production uses the existing canonical building document/store, never a second graph store. Draft drawings become stale only after commit; issued baselines remain immutable. The prototype reports this downstream requirement but has no drawing module to modify.

`opening.previewUpdate` uses wallId, openingId, offset/size/sill and expectedRevision. `topology.previewMigration` returns edge-to-wall/face mapping and issues; `topology.commitMigration` requires explicit resolutions and a new document destination. `wall.previewDelete` returns dependency blockers and required decisions. `history.undo`, `project.save`, `project.open` use revision-guarded document commands. Read-only sessions can inspect/preview but cannot commit, migrate, undo or save over a document; permissions and idempotency are production contract requirements, not simulated service claims.

## Save/reopen and recovery

Only committed study state is saved under `house-wall-topology-v1`; appearance uses `house-wall-theme`. Save/reopen blocks while a preview is pending. Save persists stable wall IDs, boundary references, opening world/local anchors, legacy source and migration decision. The local `explicit()` adapter materializes the rectangular graph; production must store canonical explicit entities, not rebuild IDs from coordinate matching on reopen. History is session-only and clears on reopen. Save failure keeps current model; invalid or missing saved data preserves the current study. No native file picker, cloud synchronization or durable backup is claimed. Production reopen must validate all referential integrity and report corrupt data without replacing the open document.

## Acceptance scenarios

1. Fresh load: source read-only, two rooms shown, no automatic topology mutation.
2. Exact migration: preview seven IDs, commit copy, source retained, one undo restores legacy mode.
3. Ambiguity: no resolution rejects; explicit canonical edge choice records 150 mm impact and provenance.
4. Invalid source: blocked migration; no revision or geometry change.
5. Move W-07 from X=6 to X=7 at both endpoints: preview 6.80/4.80 widths; Apply updates two rooms, four junctions and both opening positions in one revision; IDs stable.
6. Undo that move: all dependent geometry returns together, revision remains monotonic.
7. Move to X=.5 or unequal endpoint X: rejection; committed geometry intact.
8. Opening offset 7.9 with .9 width: rejection. Overlapping opening intervals or sill+height above wall also reject.
9. Properties Relationships shows opposite wall faces, ownership, containment and connectivity distinctly.
10. Delete shared wall: all four dependents listed, no cascade and no commit.
11. Stale preview: intervening accepted transaction makes old Apply reject; request fresh preview.
12. Save, move, reopen: saved IDs, dimensions, anchors and migration provenance restored; pending proposal blocks save/reopen.
13. Storage write failure: current study intact, error states limitation; no false save success.
14. MCP production adapter runs identical candidate validation, permissions, revision and idempotency rules as UI; conflicting command IDs cannot duplicate changes.
15. Light/dark/system: readable linework and controls, explicit theme persists; compact desktop retains scrollable inspector and usable canvas.

## Verification boundary

Run `node wall-topology/checks.cjs` for local transaction, dependency and round-trip checks. UI event checks and source layout inspection complement these tests; they do not certify a production topology solver. This specification is a reviewable design proposal requiring approval before native implementation tickets.
