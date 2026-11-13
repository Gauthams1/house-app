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
