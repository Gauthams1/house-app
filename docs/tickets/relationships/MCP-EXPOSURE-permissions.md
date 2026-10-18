# MCP exposure controls and usable copying

Status: implemented; automated and isolated browser evidence recorded. Live vendor/native-window acceptance remains explicit.

Entry: read existing Connections UI and native MCP handlers. OpenDesign run
d34660b2-de07-4d1e-9914-5034921fcaba finished; complete linked artifact and spec read.
Light/dark catalog/search and stopped-copy states reviewed in isolated Chromium.
No screen sharing. Preserve existing projects, assets and deleted completed tickets.

Dependencies: shared tool registry, native policy storage/IPC, project edit grant,
command evaluator, protocol discovery and proposal lifecycle.

Slices: shared 44-tool metadata and typed policy; persisted native category/tool policy;
server discovery/call enforcement; command/batch impact checks; always-available copies;
visible searchable catalog and staged policy controls; native/browser acceptance.

Exit: all tools inspectable before enabling MCP; per-tool exposure plus category read
and write controls; level denies survive generic/alias/batch/proposal routes; broad reads
cannot bypass category denials; persisted policy updates are atomic and revision guarded;
failed Apply retains current policy and draft; changed policy revokes project edit grant
and previews; browser draft is clearly separate from native enforcement. All config
copies enabled with explicit stopped placeholders and selectable manual fallback.

Tests: catalog parity with runtime schemas, cached excluded tools, deny level reads and
writes via every entry point, mixed batch rollback, impacted dependency permissions,
finish edits and kind changes, failed/stale storage writes, reload/restart persistence,
zero exposed tools, readonly project guards, token/template copying, manual fallback,
search/filter without policy mutation, light/dark, narrow layout, pnpm check.

Evidence: docs/relationships/MCP-PERMISSIONS.md and EXPOSURE-VERIFICATION.md.
Tool-name hiding and category denial are separate controls; category policy applies
across generic/alias/batch routes. Browser saves are labelled drafts. No screen sharing.
