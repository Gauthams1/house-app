# MCP08 — All typed tools and future geometry

Status: partial; future geometry and lifecycle tools remain open.

## Entry criteria

Reviewed OpenDesign mcp-workspace/index.html and HANDOFF.md, run
961be5a5-229b-4c9f-800a-1cdd51b903ab. Preserve existing edits and source assets.
Shared contracts: ../../../../plans/mcp/PLAN.md and ../../../../plans/mcp/TOOL_CATALOG.md.

## Exit criteria

Implement catalog against model; never advertise unsupported handlers. Real provider/native evidence separate from simulated design.
Strict lint, types, applicable tests and build pass. Record remaining limits.

## Test scenarios

Each tool positive/negative, Undo, save/reopen; roofs/walls/slabs/terrain/services. Invalid operations leave the document/history unchanged.

## Evidence

`pnpm check` passed. Eighteen named writes map only to validated commands that the
model already supports. Unsupported geometry is not advertised as an executable
tool. Remaining capabilities are tracked in `../../../../plans/mcp/TOOL_CATALOG.md`.
