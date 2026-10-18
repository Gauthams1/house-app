# Application-wide local MCP

Entry: existing model MCP, permission enforcement and copied client configuration work.
Design gate: OpenDesign run 71a894a4-59d9-4fa4-851b-e82fb47200ad succeeded,
no unfinished work. Full self-contained app-mcp/index.html bundle and SPEC.md read;
light session and dark category screens visually reviewed before UI implementation.
Design is a browser study, not a native service. Runtime catalog is authoritative:
44 model tools plus 16 app tools (selection, history and preference reads/writes are
explicit individual additions to the design's 12 proposed tools).

## Slices and dependencies

1. Shared typed app schemas and saved application/library category migration.
   Exit: strict boundaries; old policies retain model permissions, new domains denied.
2. Native authenticated app command channel and tool discovery.
   Depends on 1. Exit: app revision CAS, pending-outcome lock, acknowledgement,
   direct cached-call denial, full-export read gate, no credential-returning tools.
3. Renderer navigation and existing library command integration.
   Depends on 2. Exit: list/create/open/rename/local-save/Trash/restore/import/export,
   settings-tab navigation, plan/3D/floor/selection, safe preferences, undo/redo.
4. Connection status and current-project/local-session model grant controls.
   Depends on 3 and reviewed design. Exit: Start local MCP wording; no false read-only
   server mode; scope change revokes grant; Stop/policy Apply revoke both scopes.
5. Verification and documented limits.
   Exit: strict pnpm check; authenticated HTTP and renderer integration; isolated
   browser review without changing user's projects. Native/client acceptance explicit.

## Testing scenarios

- Saved policy/per-tool denial rejects cached app calls without delivery.
- App navigation does not require model-edit grant; history does.
- Stale app revision rejects; timed-out unknown delivery blocks new mutations.
- Create and switch preserve prior drawing; rename/save survives library reload.
- Trash retains complete record, restore retains ID; active Trash closes drawing.
- Import validates document and creates fresh ID; export requires every model Read.
- Unknown project/tab/floor/element and corrupt inputs reject without replacing data.
- Reviewer and storage failure prevent library mutations.
- Project-scoped grant clears on switch; session grant survives explicit switches.
- Preferences cannot alter roles, storage policy, credentials or MCP grants.
- Manual and MCP navigation share state; browser cannot claim native server startup.

Completion evidence: docs/connections/APP-MCP.md. Do not interpret automated fixtures
as acceptance in the user's running Electron session or external provider account.
