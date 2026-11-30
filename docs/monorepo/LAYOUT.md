# Workspace layout

Packages live in `packages/<group>/<name>`; the package name stays flat
(`@house/<name>`), so the folder never appears in an import. Discovery is
`tooling/workspace/packages.mjs`; it fails on an unknown group or a name that
differs from its folder.

## Groups (dependency rule)

A package may import its own group or a group listed before it, never one listed after it.

| Group      | Packages today                                          |
| ---------- | ------------------------------------------------------- |
| foundation | ui, ui-tokens, ui-icons, desktop-bridge, asset-catalog  |
| domain     | project-model                                           |
| content    | authoring, example-projects                             |
| state      | editor-state, editor-react                              |
| runtime    | scene, plan-view                                        |
| features   | building-controls, properties-panel, asset-library, ... |
| shell      | panel-system, workspace-shell, editor-ui                |

Enforced by `tooling/boundaries` (group order, per-package allow lists, cycles,
no private `src` imports, no Node in renderer packages) and by SPLIT01 budgets.

## Generated and derived config

- `tsconfig.paths.json` is generated: `pnpm workspace:sync`; `pnpm lint` fails when stale.
- `vitest.config.ts` derives its aliases from the layout; a new package needs no edit.
- Budget caps in `tooling/budgets/policy.json` are keyed by `packages/<group>/<name>`
  and are not raised to make room; split instead (SPLIT01 thresholds apply).

## Planned splits (each only with a clean dependency edge, one per work item)

Measured first with `tooling/graph`; thresholds from SPLIT01: package > 2000 LOC
and > 80 files may promote a cohesive subdomain; never split for count alone.

| Split                                                                                         | Source        | Status                                                    |
| --------------------------------------------------------------------------------------------- | ------------- | --------------------------------------------------------- |
| asset-catalog (foundation)                                                                    | project-model | done: 0 leaving imports, 89 to 70 files                   |
| document-model by layer (schemas + validation below, commands/placement/issues/metrics above) | project-model | planned; domain split rejected by graph                   |
| authoring, example-projects (content)                                                         | new           | done: recipe runner, Henderson replayed (100 elements)    |
| plan-view (runtime)                                                                           | editor-ui     | done: 25 files, 0 leaving imports, editor-ui 132 to 109   |
| ui-tokens (foundation)                                                                        | ui            | done: 0 leaving imports, ui 140 to 139 files              |
| ui-icons (foundation)                                                                         | ui            | done: 0 leaving imports, 4 files + 56 PNGs, ui 139 to 136 |
| mcp-server (server)                                                                           | apps/desktop  | planned, needs no-electron check                          |

`scene` (78 files) and `settings` (77) are below the 80-file threshold: not split.

## Known limits

- The layout move changed no behaviour: file moves plus path updates only.
- Historical docs (tickets, evidence, design-system notes) keep their original paths.
- Native Electron, plan and 3D were not re-run after the move; the web build and the
  full `pnpm check` (including the desktop bundle) were.

## Graph findings (`pnpm graph`, project-model)

- Catalog files import nothing from the rest of the package: clean cut (done).
- `project-file` embeds the building schema, so the closure of `project-file` and
  `element-schema` already contains `building-schema`, `building-validation`,
  relationships and topology schemas. A building-vs-core domain split is not clean;
  split by layer instead: schemas and validation (about 18 files) below, commands,
  placement, issues and metrics above.
- `building/` has 46 imports into the package root, so it cannot be a lower package.
