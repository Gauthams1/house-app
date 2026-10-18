# MCP04 — Per-client scopes and native credentials

Status: open.

## Entry criteria

Reviewed OpenDesign mcp-workspace/index.html and HANDOFF.md, run
961be5a5-229b-4c9f-800a-1cdd51b903ab. Preserve existing edits and source assets.
Shared contracts: ../../../../plans/mcp/PLAN.md and ../../../../plans/mcp/TOOL_CATALOG.md.

## Exit criteria

Human-only scope grants, Keychain, revoke pending writes. Real provider/native evidence separate from simulated design.
Strict lint, types, applicable tests and build pass. Record remaining limits.

## Test scenarios

Two clients; read-only bypass; revoke before commit; no secret in renderer logs. Invalid operations leave the document/history unchanged.

## Evidence

Record actual outcomes before closing; the OpenDesign prototype is not app evidence.
