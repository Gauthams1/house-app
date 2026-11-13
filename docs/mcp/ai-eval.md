# AI eval: evidence

Branch `ai/eval` (from master b566476). One section per work item, appended in the
commit that delivers it. Environment: macOS, Node 25.8.1, pnpm 11.9.0, vitest 5.0.3.
Schematic modelling only: nothing here is code, structural or accessibility approval.
Baseline on the unmodified base: 144 test files, 722 tests.

## E1 Contract tests for the agent tool surface

Fixture: `apps/desktop/src/eval/harness.ts` starts the real `handleMcp` over loopback
HTTP (authenticated), backed by a real editor store and the real document and
application channels. It generalises `mcp-policy-http.test-support.ts` (edited: an
optional `file` on `policyStore`, an exported `policyToken`; nothing else). The project
is the default building (24 x 20 m plot, level G), writes granted, app snapshot at
revision 10, allow-all policy. Run: `pnpm exec vitest run apps/desktop/src/eval`.

### Rules and observed result (61 tools listed under allow-all)

| Rule                                                           | Observed                                                                         |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Compact projection (name, 1st sentence, required, types, hint) | pinned in `__snapshots__/contract.test.ts.snap`, 61 lines                        |
| Listed tools equal the policy catalog                          | 61 = 61, same names                                                              |
| Description non-empty, no placeholder, >= 15 chars             | all pass (shortest 19: `house_get_room`)                                         |
| Document writes (project guard) describe > 80 chars            | 19 tools pass (173-328 chars)                                                    |
| Writes with numeric inputs state units                         | 3 fail, pinned (below)                                                           |
| Every primitive input property is described                    | fails for app and proposal tools, pinned (below)                                 |
| No `$schema` in listed schemas                                 | **fails for 38 of 61**, pinned                                                   |
| Defaulted property is not `required`                           | **fails for 11 properties**, pinned                                              |
| `maxBatch` 100 and `maxPage` 200 in `house_server_info`        | equal the `commands.maxItems` and every `limit.maximum` in the schemas           |
| `readOnlyHint` / `destructiveHint` match the scope catalog     | consistent; only navigate, set_view, select_element, discard are non-destructive |
| Default policy                                                 | 49 of 61 listed; the 12 hidden are exactly the application/library writes        |
| Every write tool has a row in `eval/rejects.ts`                | 32 of 32 (meta-test fails with the missing name; checked by deleting a row)      |

### Pinned failures (`eval/known-gaps.ts`)

A pinned entry is a failure, not a pass: the test fails on a NEW offender and on an entry
that no longer offends, so each can only shrink. Findings for the production owner:

- `$schema` remains on every app, command, write and proposal tool (`mcp-app-tools.ts`,
  `mcp-write-tools.ts`, `mcp-tool-schema.ts`, `mcp-proposals.ts`); only read tools were fixed.
- App schemas are emitted in output mode, so `house_create_project.template` and ten
  `house_update_preferences` sub-fields read as required although zod defaults them
  (`mcp-app-tools.ts`, `z.toJSONSchema` without `io: 'input'`).
- No field descriptions on 11 application tools and `house_apply_changes` /
  `house_discard_changes`. Paging `limit`, enum `kind` and wall-side keys are allowed with reasons.
- `house_import_project` and `house_update_preferences` name no unit in the description;
  preference numbers (zoom, lineWeight, scale) state none anywhere.
  `house_create_building` is allowed: its inputs are floor counts.
- `house_update_level` with an unknown id and `house_delete_element` with an unknown id
  return success with empty `created/changed/deleted` and an unchanged revision
  (`level-commands.ts:11-15`, `building-object-commands.ts:30-32`). Pinned by a test; an
  agent must treat an all-empty receipt as "nothing happened".

### Rejecting call per write tool (`eval/rejects.ts`)

Each call must be `isError`, carry the typed `errorCode` (and, where listed, `valid` or
`currentRevision`), stay at or under 1,500 bytes, and leave revision and undo history
unchanged. Observed reply sizes 217-1,144 bytes (largest: `house_command` typo, which lists
every command type).

| Code                | Tools                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------- |
| `COMMAND_REJECTED`  | set_plot, set_footprint, move_building, delete_level, create_room, add_circulation/stair/ramp |
| `INVALID_ARGUMENTS` | add_level, update_level, create_building, command                                             |
| `NOT_FOUND`         | duplicate_level, place_asset, add_door, add_window, update_element                            |
| `STALE_REVISION`    | rotate_building, delete_element (document); the 12 application writes (app revision)          |
| `TOOL_FAILED`       | apply_changes: an unknown change set is untyped, not `NOT_FOUND` (documented in W2)           |

Not covered: no write tool lacks a row. Not exercised: `PERMISSION_DENIED`, `WRITE_BUSY`,
`WRITE_DISABLED`, `PROJECT_CHANGED`, `UNAVAILABLE` and `DELIVERY_UNCONFIRMED` (existing W2
tests cover them through `mcpCommandReply`); an application write that passes validation
is not delivered because no renderer exists here.

### Commands and results

- `pnpm exec vitest run apps/desktop/src/eval`: 1 file, 44 tests pass (~1 s).
- `pnpm check`: see the commit; tests 722 in 144 files before, 766 in 145 after.

### Known limits

- Contract rules read the listed JSON, not behaviour: a description can pass every rule and
  still mislead. The snapshot makes a wording change visible, not correct.
- The first-sentence projection cuts at `. ` plus a capital, so a sentence with "e.g. X"
  is cut early; harmless for diffing.
- Rejections run against one default building; model rules that need richer documents are
  covered by the existing domain-error tests, not repeated here.
