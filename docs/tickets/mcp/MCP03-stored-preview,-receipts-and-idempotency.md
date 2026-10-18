# MCP03 — Stored preview, receipts and idempotency

Status: partial; restart-safe receipts remain open.

## Entry criteria

Reviewed OpenDesign mcp-workspace/index.html and HANDOFF.md, run
961be5a5-229b-4c9f-800a-1cdd51b903ab. Preserve existing edits and source assets.
Shared contracts: ../../../../plans/mcp/PLAN.md and ../../../../plans/mcp/TOOL_CATALOG.md.

## Exit criteria

Exact change-set validation and atomic guarded commit. Real provider/native evidence separate from simulated design.
Strict lint, types, applicable tests and build pass. Record remaining limits.

## Test scenarios

Stale preview; duplicate key; changed payload; timeout after commit; crash recovery. Invalid operations leave the document/history unchanged.

## Evidence

`pnpm check` passed for preview, apply, discard, stale revision, disabled-write and
same-process idempotency scenarios. Proposal and operation records are in memory;
crash/restart recovery is not implemented.
