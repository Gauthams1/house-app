# MCP-H01 — Atomic batches and revocation safety

Entry: reviewed existing House building commands and MCP contract; preserve legacy
single-command clients. Existing document model remains authoritative.

Exit: bounded validated batch creates one Redux history snapshot; any invalid member
leaves model/history unchanged. Reviewer/stale batches rejected. Revocation resolves
pending callers without waiting five seconds; late receipts cannot revive access.

Scenarios: new house + plot + levels in one batch; mixed valid/invalid batch; Undo/Redo;
disabled writes; revoke in-flight delivery; late receipt; zero/oversized/nested batch.
Native commit-time revocation proof remains required beyond unit delivery tests.

Evidence: `pnpm check` passed. Batch edits validate sequentially on a candidate
document and commit as one Redux history snapshot; delivery revocation and late
receipt cases are covered by automated tests. Native commit-time revocation remains
open.
