# Current-work commit checkpoints — 24 October 2026

Existing staged and unstaged work was preserved and grouped by dependency. Each
implementation index was exported to an independent temporary checkout, installed
with the frozen lockfile/offline cache, and passed full `pnpm check` before commit.
The final working tree was not used to mask missing files in earlier commit trees.

| Commit  | Scope                                                                       | Independent validation                                |
| ------- | --------------------------------------------------------------------------- | ----------------------------------------------------- |
| 8203c8a | Scene/settings package ownership, public imports and registry consolidation | 99 files / 363 tests; format, lint, types and builds  |
| 953d3b5 | Modifier-gated movement, plan pan/wheel zoom, fit and floor shortcuts       | 99 files / 363 tests; format, lint, types and builds  |
| 8999c62 | JSON ticket migration, developer Settings and shared component library      | 103 files / 375 tests; format, lint, types and builds |
| 8b827d3 | Home project library design and accessible project actions                  | 103 files / 375 tests; format, lint, types and builds |

The following planning commit adds 14 batch records, 47 work-item commit checkpoints,
complete unique ownership of the 57 active tickets, the deferred-provider lane,
`pnpm plan:check`, and six dependency/ownership/completion regression tests.
The retained canvas native acceptance gaps are future work, not closed by unit tests.
Existing native/browser evidence for developer tools and Home lives in their reports.

## Scheduling verification

- Current backlog coverage is exact; no active ticket has two live primary owners.
- Batch dependencies have no unknown target or cycle.
- Dependencies are initially satisfied for B13, B01, B09 and B10. Environment and
  entry checks are still required; B13 is the preferred next batch.
- Missing completion evidence/commit IDs reject completed status.
- Completed history can reference tickets deleted as completed; tests do not require
  their resurrection. Live ownership must change alongside backlog status changes.
- Deferred MCP05/06/07 do not block ordinary external-client interoperability.

Implementation snapshot logs are local/transient:
/tmp/house-foundation-check.log, /tmp/house-canvas-check.log,
/tmp/house-staged-developer-check.log and /tmp/house-staged-home-check.log.
Final `pnpm check` passed: 104 files / 381 tests, format, lint, types and builds.
`pnpm plan:check` passed. Log: /tmp/house-delivery-final-check.log.
No remote push or new release was performed.

## B13 — completed 25 October 2026

| Commit  | Scope                                                         | Validation                                                             |
| ------- | ------------------------------------------------------------- | ---------------------------------------------------------------------- |
| d274794 | Recursive bounded directory/package budgets                   | Full check: 106 files / 390 tests                                      |
| eaa999f | Cohesive projects/drawings/building ownership                 | Full check: 106 files / 390 tests; native legacy opening               |
| 10fe094 | Public bridge/settings contracts and request count validation | Full check: 109 files / 426 tests; native plan/3D/settings both themes |

Evidence and precise limits: docs/monorepo/B13.md. SPLIT01 completed; 56 active
records remain (19 implementation/mixed, 37 acceptance). B01 is next. Native smoke
found contrast issues retained for UI/native acceptance; no release or push.
