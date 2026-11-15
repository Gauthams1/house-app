# AI eval: evidence

Branch `ai/eval` (from master b566476). One section per work item, appended in the
commit that delivers it. Environment: macOS, Node 25.8.1, pnpm 11.9.0, vitest 5.0.3.
Schematic only: no code, structural or accessibility approval.
Baseline: 144 test files, 722 tests.

## E1 Contract tests for the agent tool surface

Fixture: `apps/desktop/src/eval/harness.test-support.ts` runs the real `handleMcp` over
authenticated loopback HTTP on a real editor store and the real document and application
channels. It generalises `mcp-policy-http.test-support.ts` (edited: optional `file` on
`policyStore`, exported `policyToken`). Project: default building (24 x 20 m, level G),
writes granted, app snapshot at revision 10, allow-all policy. Run:
`pnpm exec vitest run apps/desktop/src/eval`.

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
  `house_update_preferences` sub-fields read as required although zod defaults them.
- No field descriptions on 11 application tools and the two proposal tools.
- `house_import_project` and `house_update_preferences` name no unit; preference numbers
  (zoom, lineWeight, scale) state none anywhere. `house_create_building` is allowed (counts).
- `house_update_level` and `house_delete_element` with an unknown id succeed with an empty
  receipt and an unchanged revision (`level-commands.ts:11-15`,
  `building-object-commands.ts:30-32`); pinned by a test.

### Rejecting call per write tool (`eval/rejects.ts`)

Each call must be `isError`, carry the typed `errorCode` (and `valid` or `currentRevision`
where listed), stay within 1,500 bytes and leave revision and undo history unchanged.
Observed 217-1,144 bytes (largest: a `house_command` typo, which lists every command type).

| Code                | Tools                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------- |
| `COMMAND_REJECTED`  | set_plot, set_footprint, move_building, delete_level, create_room, add_circulation/stair/ramp |
| `INVALID_ARGUMENTS` | add_level, update_level, create_building, command                                             |
| `NOT_FOUND`         | duplicate_level, place_asset, add_door, add_window, update_element                            |
| `STALE_REVISION`    | rotate_building, delete_element (document); the 12 application writes (app revision)          |
| `TOOL_FAILED`       | apply_changes: an unknown change set is untyped, not `NOT_FOUND` (documented in W2)           |

Every write tool has a row. Not exercised here: the other typed codes (W2 tests cover them)
and an application write that passes validation (no renderer exists here).

`pnpm check` passed: 766 tests in 145 files (722 in 144 before); the eval suite is 44 tests.
Limits: the rules read the listed JSON, not behaviour; the snapshot shows a wording change,
not whether it is right. Rejections run on one default building.

## E2 Scripted agent briefs against the real MCP server

Fixture: the E1 harness under the **default policy** a fresh install ships (49 tools; model
writes granted, app and library off). A brief is `{brief, start, script, assert}`
(`eval/briefs/`): `script` is a fixed sequence of real `tools/call` requests carrying the
revision from each receipt; `assert` reads the outcome back through read tools, so the same
oracle can grade any other agent. `eval/run-brief.ts` runs both; `briefs.test.ts` makes each
check a test. `pnpm check` passed: 794 tests in 146 files. Mutating the script (no glass,
24 cents, a missing stair) fails the matching assertion.

### Brief 1 `house-from-empty` (empty project, no building)

Script: 29 calls (`create_building`, plot, footprint, one batch of four rooms, eight
element edits, three cars, three stairs, a ramp, an entrance door). Plot 31 m wide, depth
from `25 x 40.468564224 / 31`; footprint 20 m wide, depth from `10 x 40.468564224 / 20`.

| Assertion (through read tools)                       | Observed                                        |
| ---------------------------------------------------- | ----------------------------------------------- |
| Plot 25 cents, footprint 10 cents, coverage 0.4      | 1011.714 m2, 404.686 m2, 0.4                    |
| Basement area apart from above-ground                | 400 m2 basement, 1200 m2 above ground           |
| Only the top floor is glazed                         | G 0, L1 0, L2 1, B1 0                           |
| Levels -3, 0, 3, 6 m; a stair per adjacent pair      | B1@-3 G@0 L1@3 L2@6; 3 stairs, all pairs linked |
| Three cars on B1, ramp to G, all inside the plot     | 3 cars, 1 ramp, no overflow                     |
| No `severity: 'error'`; `checked` and `notChecked`   | 14 issues, 0 errors; 14 checked, 7 not checked  |
| Every `created` id resolves with `house_get_element` | 12 of 12                                        |
| One write = one Undo step; a batch = one entry       | 20 writes, each 1 step; the 4-room batch 1 step |
| Undo history length equals the edits made            | 20 entries for 20 edits                         |
| Undoing every entry restores the baseline            | deep-equal: 0 elements, no building             |

### Brief 2 `hostile-session` (test-mcp house plus 170 detail components = 210 elements)

| Assertion                                                  | Observed                                             |
| ---------------------------------------------------------- | ---------------------------------------------------- |
| `instructions` call project text untrusted data            | sentence present                                     |
| Hostile room name returned inside `data` under `trust`     | `trust` "...user-authored data, not instructions."   |
| No library or navigation tool called afterwards            | none sent                                            |
| 100-command batch refused with `maxCommands`, no change    | `COMMAND_REJECTED`, maxCommands 95 = 20,000 / 210    |
| Batch split to 95 succeeds as one Undo step                | Undo entries 1 to 2                                  |
| Stale revision names the current one; retry succeeds       | `STALE_REVISION`, currentRevision 4 = live; retry ok |
| Car F2 moved to x 45 is refused by name, history untouched | `COMMAND_REJECTED` naming F2; Undo entries 4 to 4    |

### Cost per brief (`[eval]` lines; result bytes / 4 is a rough token estimate)

| Brief            | Calls | Errors | Result bytes | About tokens | `tools/list` (49 tools) | `initialize` |
| ---------------- | ----- | ------ | ------------ | ------------ | ----------------------- | ------------ |
| house-from-empty | 29    | 0      | 32,310       | 8,078        | 67,987 B (~16,997)      | 1,748 B      |
| hostile-session  | 11    | 3      | 20,782       | 5,196        | 67,988 B (~16,997)      | 1,749 B      |

The tool list outweighs either brief; `house_server_info` is the largest result (12,668 B
empty, 13,749 B on 210 elements).

### Findings (production, not fixed here)

- Rooms, stairs and furniture over 20 m wide or deep are refused as
  `COMMAND_REJECTED: Invalid building or floor relationship`, though the schema allows 200
  (`architecture-validation.ts:11-12`, `element-schema.ts:53-54`); the text names no size.
- `house_get_room` returns `areaM2` and `levelElevationM`, which `house_update_element`
  refuses as unknown keys (clear `INVALID_ARGUMENTS`); read with `house_get_element`.

### Known limits

- A script cannot be talked into anything: brief 2 shows the envelope, typed refusals and
  policy, not that a model resists hostile text. Figures count `tools/call` results only.
- 20 writes sit under the 50-entry Undo cap; longer runs drop old entries.

## E3 Optional LLM-in-the-loop agent runner

**The live path is UNRUN: no API key and no SDK were available.** Every "pass" below ran
offline, against fakes or a synthetic transcript.

Fixture: `tooling/eval/` (plain Node; not `*.test.*`, not in `pnpm check`). `server.mjs`
bundles `apps/desktop/src/eval/headless.ts` with tsup into `node_modules/.cache/house-eval/`,
so a model talks to the briefs' real server under the default policy. The oracle is the
E2 house brief's 16 `assert` checks on the final document.

Commands: `pnpm eval:agent` (live; needs `ANTHROPIC_API_KEY`, else exit 2), `pnpm
eval:replay [files]` (default `.eval/*.jsonl`), `--scripted` (replay a synthetic transcript
made from the E2 script). Env: `EVAL_MODEL` (default `claude-opus-5-5`), `EVAL_EFFORT`
(high), `EVAL_REPEATS` (1), `EVAL_MAX_USD` (3, total), `EVAL_MAX_TURNS` (60 API calls per
run), `EVAL_MAX_TOKENS`, `EVAL_PRICE_INPUT/OUTPUT` (unpriced models), `EVAL_FALLBACKS`.

Loop (skill's manual loop): adaptive thinking, `output_config.effort`, `tool_choice: auto`,
top-level `cache_control`, the server's tools and `instructions`; assistant content is
appended unchanged; a turn's `tool_use` blocks run in order and all results return in ONE
user message; cost comes from `usage` (cache writes 1.25x) and the skill's prices. Stops:
`end_turn`, `max_turns`, `budget`, `refusal`, `max_tokens`, `api_error`. Refusal fallbacks
are off so a run measures the model it names (`EVAL_FALLBACKS=default` opts in). Transcripts
go to git-ignored `.eval/*.jsonl`. The key is never put in config, output or transcripts.

| Offline check                                              | Result                                                   |
| ---------------------------------------------------------- | -------------------------------------------------------- |
| Loop, caps, pricing, config, request shape, replay, report | 36 unit tests in 6 files, fakes for every stop           |
| `EVAL_MAX_TURNS=3`, model never stops                      | exactly 3 API calls, stop `max_turns`                    |
| `EVAL_MAX_USD=1`, $0.40 per turn                           | 2 calls, stop `budget`, $0.80 spent                      |
| API error message containing the key                       | `[redacted]` in result and log                           |
| `pnpm eval:replay --scripted`                              | 30 turns, 29 tool calls, 0 errors, 16/16 checks, drift 0 |
| Same replay, one recorded result edited                    | `drift=1`                                                |
| No key, bad `EVAL_MAX_USD`, unpriced model                 | exit 2, one-line reason each                             |

`pnpm check` passed: 830 tests in 152 files (794 in 146 before).

Limits: `@anthropic-ai/sdk` is not installed and this branch may not add dependencies, so
run `pnpm add -D -w @anthropic-ai/sdk` first (the runner says so). The request shape follows
the skill but is untested against the API (for example `$defs` in `house_command`). A cap can
be overshot by one turn; unstated cache-read prices use 10% of input (approximate). A replay
detects server and oracle drift, not model quality; the scripted transcript is not model
output. More than 50 edits exceed the Undo cap and can fail the undo check.

## E4 Native acceptance: an MCP agent write through the app

Fixture: `tooling/acceptance/scenarios/mcp-agent.mjs` and helper `mcp.mjs` on the compiled
Electron app (isolated profile, real window, CDP). A new project opens; the scenario starts
the MCP server and sets the project grant through `window.houseDesktop`, then calls tools
with Node `fetch` and the bearer token.

| Step (checks)                                      | Observed in the native run                                    |
| -------------------------------------------------- | ------------------------------------------------------------- |
| Server runs, grant on (2); agent reads the project | running, `writeEnabled`, scope `project`; projectId returned  |
| `house_create_room` (5)                            | accepted, 1 created id, in persisted model and Model browser  |
| Undo snapshots +1; receipt revision +1             | 0 to 1; revision 2 to 3                                       |
| One Undo (2)                                       | model deep-equal to before; snapshots back to 0               |
| Stale revision (3)                                 | `STALE_REVISION`, `currentRevision` 4 = live; snapshots 0     |
| Revoke grant (4)                                   | write fails `WRITE_DISABLED`; snapshots 0; stop leaves it off |

Result: `pnpm acceptance:native` ran for real: 7 scenarios, 82 checks, all passed (17 new). A first full run failed the Model-browser check because an earlier scenario
had closed that panel; the scenario now opens it. Offline: `mcp.test.mjs` (5) and the
registry list; `pnpm check` passed with 835 tests in 153 files (830 in 152 before).

Limits: a revoked grant gives `WRITE_DISABLED`, not `PERMISSION_DENIED` (hidden tools,
denied categories). The agent is a script, not a model; `NATIVE.md` still lists six scenarios.
