# MCP tool exposure and read/write policy

Current app-wide navigation, library permissions and session model grants:
[App-wide MCP](../connections/APP-MCP.json).

Open Settings → Connections → Tool permissions · 44 tools. The complete registry is
available before starting MCP. Search/filter only changes the displayed rows.

Each category has Read and, where implemented, Write checkboxes. Every individual
tool has an Expose switch, description, required categories and an exclusion reason.
Materials Write governs instance finish edits through generic commands; the asset
catalog and derived reports have no write API. The UI does not invent one.

1. Review category permissions, such as Levels & floors Read and Write.
2. Choose individual exposed tool names. Presets change only the draft.
3. Apply native policy to save and enforce it, even while the server is stopped.
4. Reconnect/reload clients to refresh their tools list. Cached calls are nevertheless
   checked against the current policy and denied immediately when excluded.
5. Writes require Read access to their targets and dependencies as well as Write.
   Enable MCP and explicitly allow edits for the current project when intended.
   The project edit grant never overrides a saved category/tool restriction.

Hiding a named tool removes that entry point. To prohibit an operation through all
entry points, deny its category. For example, deny Levels Write to block level edits
through house_add_level, house_command, batches, previews and proposal Apply.

## Scope and enforcement

Policy is global to this local server and all its clients, persists across projects
and reloads after restarting House. It is separate from the current-project edit
grant. Policy Apply revokes that grant and invalidates pending previews. Stop and
project switching also revoke writes; neither resets the saved exposure policy.
Tokens, grants and project contents are not stored in the policy file.

The first-use configured policy includes all known tools and mutable categories,
matching the previous tool surface. The server starts stopped and writes still need
the explicit current-project grant. Use Read-only policy or Deny all tools for a
more restrictive saved policy. Merely checking Write does not enable document writes.

Discovery filters the canonical schema registry with the saved allowlist and category
policy. Calls are checked again, including cached names and compatibility aliases.
Full-project reads require every read category. Broad building/element/catalog/report
reads declare their required categories explicitly; the server does not silently
return an incomplete full project. Bounded reads retain reference IDs in their own
records; this is resource/API authorization, not field-level redaction.

Mutations normalize aliases, validate the command, derive actual model impacts and
authorize requested and affected categories before renderer delivery. Changes in
old/new element kinds, hosted dependents, room boundaries, floor copies/deletions,
finish assignments and relationship records all contribute required write categories.
Every batch member is checked before dispatch; a denied member commits nothing.

Preview returns complete before/after documents and therefore requires full read
access plus permission for the proposed operations, even though no geometry commits.
Enable selected write categories without granting project edits to permit previews
while keeping document mutation locked. Apply rechecks the original command impacts
against current policy, project/revision and the existing edit grant/epoch.

## Persistence and failures

Native storage is mcp-permissions.json inside Electron's userData directory, reached
through trusted typed IPC. Save uses a private temporary file, sync and atomic rename.
Expected policy revision prevents stale settings from overwriting a newer policy.
Policy replacement briefly locks MCP calls; a pending, cancelled-but-unacknowledged
or timed-out mutation must settle before changing policy. Unknown outcomes block
further writes/policy replacement until acknowledgement or a House restart. Activation and grant revocation follow a successful save.
Save failure keeps the previous enforcement and the editable draft. Reload saved
policy replaces the draft explicitly. A corrupt native policy fails closed until an
explicit valid replacement is applied; it does not silently restore full access.

The browser has a separately labelled local draft. Apply browser draft stores only
that browser's draft and does not configure the native server. Browser exploration
cannot start native MCP or grant native access. Native Apply requires the current
Electron build; restart House after updating its main/preload code.

## Copying

Copy setup template is enabled with the server stopped, for Claude Code, Codex and
OpenCode. It contains REPLACE_WITH_HOUSE_TOKEN and the selected endpoint. Replace
that placeholder with a native token after enabling MCP. When running in Electron,
Copy active configuration inserts the current token while the visible block stays
redacted until Reveal. Stop/rotation changes the copied payload immediately.

Every code/prompt block also has Select / copy manually. It displays/selects the exact
payload without depending on the Clipboard API. Clipboard failure uses this fallback
and never reports success. Copying runs no command and modifies no client config.

See CONNECTIONS.md for the three client setup guides and complete tool-name inventory.
See EXPOSURE-VERIFICATION.md for actual test environments and outstanding acceptance.
