# AI read domain: evidence

Branch `ai/read-domain`, base master 6cd7307. One section per work item; each is
appended in the commit that delivers it. Schematic quantities only: nothing here is a
code, structural, accessibility or zoning approval.

## R1 - derived plot and building metrics

Fixture: `packages/project-model/src/examples/test-mcp.house.json` (plot 31 x
32.6359 m, footprint 20 x 20.2343 m at (5,7), basement B1 plus G, L1, L2, 4 rooms per
level, glass exterior on L2). Module: `src/metrics/` (pure `buildingMetrics(file)`,
exported from the package index). Tests: `src/metrics/building-metrics.test.ts`.

| Quantity                | Expected                   | Observed      |
| ----------------------- | -------------------------- | ------------- |
| Plot area               | 1011.714 m2 (25 cents)     | 1011.714 / 25 |
| Buildable (2 m setbk)   | 27 x 28.6359 = 773.17 m2   | 773.17        |
| Footprint area          | 404.686 m2 (10 cents)      | 404.686 / 10  |
| Coverage ratio          | 0.40                       | 0.4           |
| Room area per level     | 4 x 10 x 10.1171 = 404.686 | 404.686 x 4   |
| Above-ground GFA        | 3 x 404.686 = 1214.058 m2  | 1214.058      |
| Basement (separate)     | 404.686 m2, not in GFA     | 404.686       |
| GFA / plot (arithmetic) | 1.2                        | 1.2           |
| Glazing L2 / G / L1     | 1 / 0 / 0 (glass exterior) | 1 / 0 / 0     |
| Above-ground glazing    | 1/3                        | 0.3333        |

Level order is by elevation: B1 (-3), G (0), L1 (3), L2 (6).
Edge cases tested: building with no rooms (areas 0, ratios null where undefined);
legacy project with no `building` (every figure null/empty, `basis` and
`notEvaluated` still present); overlapping rooms reported per level as
`overlappingRoomPairs` instead of being silently de-duplicated; a window on an
external wall adds width x opening height (1.2 x 1.2 = 1.44 m2).

Basis and notEvaluated: returned with every result (`basis` 10 statements, e.g. 1 cent
= 40.468564224 m2, room area is the modelled rectangle with wall thickness neither
added nor deducted, default wall height 2.8 m, footprint.rotation is metadata;
`notEvaluated` lists structure, fire/egress, accessibility, daylight, zoning/FAR/bylaws,
MEP/energy, site/drainage). The pair is about 2.1 KB of JSON.

Commands and results:

- `pnpm exec vitest run packages/project-model/src/metrics`: 9 tests passed.
- `pnpm check`: passed (format, lint, budgets, typecheck, tests, builds): 119 files /
  482 tests, up from 118 / 473 on the unmodified base.

Budget note: `packages/project-model` was at its reviewed cap of 81 source files
(tooling/budgets/policy.json). The five new metrics modules raise the cap to 86; the
reason string in the policy records it. No directory exceeds 60 files.

Known limits:

- Glazing covers implicit-wall rooms only. With explicit wall topology present it
  reports `derived: false` and a reason rather than a guess.
- A room edge with no neighbouring room counts as external, including a gap inside the
  footprint. A window is attributed to the wall part holding its offset.
- Areas are rooms as modelled; slab voids are listed, not deducted from GFA.
- Coverage and GFA/plot are arithmetic, not statutory definitions.

## R2 - orientation, metrics and typed reads for agents

Fixture: the same test-mcp project, read through the real MCP tool path
(`handleMcp` over loopback HTTP with the document synced at revision 7) and through
`readToolResult`. New modules: `mcp-server-info.ts`, `mcp-read-data.ts`,
`mcp-read-views.ts`, `mcp-read-lookup.ts`; `mcp-read-schema.ts` now holds one input
contract per tool. `house_get_metrics` is registered in the read catalog (scopes
reports, plot, levels, spaces, openings, materials; group reports), so the policy
catalog, `tools/list` parity and permission gating follow automatically.

| Check                                 | Expected                                                                                  | Observed                                                      |
| ------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `house_server_info`                   | revision, frame, conventions, caps, disclaimer, levels with room counts, footprint bounds | all present; revision 7; footprint x 5-25, y 7-27.234         |
| `house_get_plot`                      | area, cents, buildable, coverage                                                          | 1011.714 / 25 / 773.17 / 0.4                                  |
| `house_list_rooms` / `house_get_room` | `areaM2`, `levelElevationM`                                                               | 101.171 m2 per room; B1 -3, G 0, L1 3, L2 6                   |
| `house_get_metrics`                   | metrics + basis + notEvaluated                                                            | coverage 0.4, basement 404.686 m2 separate                    |
| `house_get_room {}`                   | rejected, id required                                                                     | `Invalid arguments ... Accepted: id`                          |
| `house_get_plot {levelId}`            | rejected (no such argument)                                                               | rejected, `Accepted: none`                                    |
| `kind: component` / `void`            | accepted                                                                                  | accepted; `kind: wall` rejected                               |
| unknown id                            | lists valid ids and the list tool                                                         | `No room with id "nope". Valid ids (16, first 12): R1, ...`   |
| user-authored text                    | `trust` on the result envelope                                                            | on every model read except `house_get_plot` and catalog reads |

`tools/list` size, measured with `mcpReply` and no active project: read tools 19
tools 12,691 B before, 20 tools 8,696 B after (-31%, now including the new tool);
whole list 60 tools 95,622 B before, 61 tools 91,627 B after. Cause: input schemas are
per tool (a no-argument tool no longer advertises six properties) and `$schema`
is gone. Payloads (fixture): server info 6,357 B, metrics 3,801 B, plot 258 B.
A test pins the read portion below the old 12,691 B.

Input schemas use `io: 'input'`, so `limit` (default 50) is no longer `required`.
Only the five get-by-id tools (level, room, element, asset, material) require `id`.
`house_get_quantities` also takes `levelId` now (it previously ignored it).

Commands and results:

- `pnpm exec vitest run apps/desktop packages/desktop-bridge packages/settings`:
  36 files / 157 tests passed.
- `mcp-policy-catalog.test.ts` expected 60 tools; now 61 (the new read tool). Intended.
- `pnpm check`: passed (format, lint, budgets, typecheck, tests, builds): 122 files /
  500 tests, up from 119 / 482 after R1.

Known limits:

- Frame statements were verified against `worldPoint`, `furnitureOutside`,
  `footprintFits` and `NorthArrow`; `plot.north` is described as degrees clockwise
  from plan-up because that is how the north arrow draws it.
- Per-room `areaM2` is rounded per room, so the sum of rounded rooms can differ from a
  level total by up to 0.001 m2 per room.
- `trust` marks the result; it cannot stop an agent obeying text. Treat as a hint.
- The `initialize` instructions string lives in `mcp-protocol.ts` (not edited here)
  and does not yet point agents at `house_server_info`.

## R3 - keep placed objects inside the plot and report outside-footprint objects

Fixture: test-mcp project. Its three cars are centre-placed at y = 2 with depth 4.8,
so they span y -0.40 to 4.40 and overhang the plot by 0.4 m. The basement ramp V4
sits at x 26-29, outside the footprint (x 5-25) but inside the plot (31 m wide).
Modules: `building/placement-bounds.ts` (guard), `object-issues.ts`,
`issue-catalog.ts`; `applyBuildingCommand` calls the guard after every command.

Rule on the mutation path (every command, including each step of a batch): a
furniture, vehicle, stair or ramp footprint (all four rotated corners) must lie inside
the plot rectangle (0,0)-(width,depth). Setbacks are not part of this rule.

Legacy decision: file load is NOT checked, so existing files and the four
`examples/*.house.json` still load. Each command records every object's overflow
(metres outside the plot) before it runs; afterwards an object is rejected only if its
overflow is now larger than before. Consequences, all tested on the fixture:

| Edit on the fixture                     | Result                                  |
| --------------------------------------- | --------------------------------------- |
| rename car F1 (already 0.4 m out)       | accepted                                |
| rename room R1, change `plot.north`     | accepted                                |
| move F1 inward (y 3)                    | accepted                                |
| move F1 further out (y 1.5)             | rejected                                |
| move F2 to x 45                         | rejected, names F2, x 44-46, 31 x 32.64 |
| move stair V2 or ramp V4 past x 31      | rejected                                |
| house move to y 2 (cars to y -5.4)      | rejected                                |
| batch whose 2nd command leaves the plot | rejected, input file unchanged          |
| copy level G (copies repeat geometry)   | accepted (`level-copy` is exempt)       |
| place CAR-glc on a 4 x 4 m plot         | rejected                                |

Rejected through a real store (`buildingCommandIssued`): `commandError` carries the
message, document, revision and history are unchanged (past stays empty); an accepted
move adds exactly one undo step and undo restores the elements.

Issues: `BuildingIssue` gains `severity` (`error` | `advisory`) and a stable `code`;
text is unchanged. New codes: `object-outside-plot` (error), `object-outside-footprint`,
`vehicle-in-setback`, `circulation-crosses-room` (advisory); existing checks are coded
(`room-overlap` and `door-destination-mismatch` are errors). `house_get_issues` now
returns `{issues, total, nextCursor, counts, checked, notChecked}`; `checked` and
`notChecked` name 14 checks run and 7 areas not covered (structure, fire/egress,
accessibility, daylight, zoning, room standards, MEP). With no building, the four
plot-based checks move to `notChecked` as "Not run".

Observed issues per example: test-mcp 18 (3 error: F1-F3 outside plot; 15 advisory
incl. 3 `vehicle-in-setback`, V4 `object-outside-footprint`); two-floor-starter 3 and
basement-connections 9 (each stair `circulation-crosses-room`); glass-pavilion 0, but
its report still lists 14 checked and 7 not covered. Payload: issues read 5,586 B.

Commands and results:

- `pnpm exec vitest run apps/desktop packages/project-model packages/editor-state`:
  65 files / 289 tests passed. No existing test depended on unbounded placement.
- `pnpm check`: passed (format, lint, budgets, typecheck, tests, builds): 125 files /
  522 tests, up from 122 / 500 after R2 and 118 / 473 on the unmodified base.
- Budget: project-model cap raised 86 to 89 (three new source files).

Known limits and findings (not fixed here):

- UI paths (`spatialGestureCommitted`, `elementChanged`, `catalogAssetPlaced`,
  `furnitureAdded` in editor-state) call `acceptElements`, not `applyBuildingCommand`,
  so dragging in the plan still escapes the plot. `assertPlacedInsidePlot` and
  `placementOverflows` are exported for that package to adopt.
- `circulationPosition` auto-places stairs at footprint +0.5 m while rooms start at +1 m,
  so two shipped examples have stairs poking 0.5 m out of their room.
- The test-mcp cars overhang the plot by 0.4 m; the fixture was left unchanged.
- Crossing and footprint tests use axis-aligned bounds of rotated rectangles.
- Issue severity is a schematic triage, not a code verdict; `notChecked` is not exhaustive.
