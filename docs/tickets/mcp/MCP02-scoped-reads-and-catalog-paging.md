# MCP02 — Scoped reads and catalog paging

Status: implemented; automated acceptance passed.

## Entry criteria

Reviewed OpenDesign mcp-workspace/index.html and HANDOFF.md, run
961be5a5-229b-4c9f-800a-1cdd51b903ab. Preserve existing edits and source assets.
Shared contracts: ../../../../plans/mcp/PLAN.md and ../../../../plans/mcp/TOOL_CATALOG.md.

## Exit criteria

18 read tools, cursor revision and invalid input tests. Real provider/native evidence separate from simulated design.
Strict lint, types, applicable tests and build pass. Record remaining limits.

## Test scenarios

Retry older cursor; absent project; floor isolation; malformed filter. Invalid operations leave the document/history unchanged.

## Evidence

`pnpm check` passed. Eighteen schema-validated read tools provide bounded results,
revision data and catalog filters. Native client acceptance remains open.
