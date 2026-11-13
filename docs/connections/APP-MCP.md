# App-wide local MCP

Implemented: 61 tools, comprising 45 model tools (including house_get_metrics) and 16 app tools.
The authenticated loopback server controls navigation, the ordinary local project
library, view/selection and supported model commands. It is no longer described as
a read-only server. Browser preview cannot start native MCP.

## Setup

1. Fully quit and reopen the rebuilt Electron app.
2. Settings → Connections → Tool permissions: review Application navigation and
   Project library Read/Write plus required model categories and individual tools.
3. Apply native policy. Existing saved policies migrate with both new categories
   denied; their prior model permissions stay intact. Apply revokes model grants.
4. Client setup → Start local MCP. Copy configuration to the client on this Mac.
5. For model changes, choose Allow current-project edits or Allow edits across
   projects this session. Navigation/library operations need their saved category
   writes but not a model grant. A grant never overrides denied categories/tools.

Current-project grant clears on switch. Explicit session grant survives switches;
Stop, process restart, renderer reload, active-project Trash and policy Apply revoke
editing. Pending model previews become stale across project/context switches.
The MCP server cannot grant itself access, read tokens or change the architect role.

## Tools and arguments

App reads accept an empty object. App writes require `revision` from
`house_get_app_state`, separate from the model revision returned by model reads.
Re-read app state before subsequent actions or after any stale/unknown outcome.
All names appear in Settings before starting; denied entry points reject cached calls.

| Tool                     | Additional arguments / behavior                                                                      |
| ------------------------ | ---------------------------------------------------------------------------------------------------- |
| house_get_app_state      | Page, available Settings tab IDs, view, floor, selection, revisions and grant status; no credentials |
| house_list_projects      | Ordinary library summaries with IDs/counts, active ID and recoverable Trash                          |
| house_navigate           | page: home/design/settings; optional validated Settings tab ID                                       |
| house_open_project       | projectId; preserves current drawing and opens saved ID                                              |
| house_create_project     | name; template: blank/defaults/reference-villa; creates fresh ID                                     |
| house_rename_project     | projectId, name; stable ID retained                                                                  |
| house_save_project       | Persist active drawing in local library; fails if local storage disabled                             |
| house_trash_project      | projectId; recoverable, closes active drawing                                                        |
| house_restore_project    | projectId; restores same ID and contents                                                             |
| house_import_project     | file: validated portable ProjectFile; creates fresh identity                                         |
| house_export_project     | Active portable JSON, additionally requires every model Read category                                |
| house_set_view           | view: plan/3d; optional existing levelId                                                             |
| house_select_element     | Optional existing elementId; clears if omitted; selects object's floor                               |
| house_get_preferences    | Allowlisted display/render preferences, theme and grid                                               |
| house_update_preferences | patch of display/render fields; optional theme/grid; never role/storage/grants                       |
| house_history            | direction: undo/redo; requires all mutable model categories plus model editing grant                 |

Model operations continue through validated Redux commands and bounded history.
Navigation and selection do not create model Undo entries. Project rename resets
model history through the existing project-open path; it is library metadata, not
an undoable geometry operation. Project operations use existing validated local
library storage and preserve other records. They do not touch source assets.

## Evidence

OpenDesign run `71a894a4-59d9-4fa4-851b-e82fb47200ad` succeeded with no unfinished
work. Entry `app-mcp/index.html` was retrieved with truncated:false, source and
SPEC read, and light session/dark permissions visually reviewed before UI work.
The design proposed 12 app tools; runtime adds explicit selection, history and
allowlisted preference read/write tools, giving 16 app tools and 61 total.

Automated: native authenticated HTTP discovery/navigation/denials/export gates;
channel stale/pending/unknown outcomes; project/session grant lifecycle; legacy
policy migration; renderer project create/open/rename/save/reload/Trash/restore;
import identities, safe preferences, invalid IDs, reviewer/storage failures and
normal Redux undo/redo. Final `pnpm check` passed: formatting, strict lint/boundaries, TypeScript,
338 tests / 92 files and all production builds. Existing Vite large-chunk advisory remains.

Actual isolated Electron instance used a separate /private/tmp profile, leaving
user projects and source assets unchanged. Through authenticated HTTP MCP:
created/opened/renamed/saved projects; edited a room/floor batch; selected an object;
changed plan/3D view, units and theme; switched projects under an explicitly clicked
session grant; verified grant revocation on active Trash and current-project import;
restored and exported the model; imported into a new ID; undid/redid a model edit.
Clicked the actual native permission checkbox and Apply: cached library-write call
then rejected. Renderer reload retained saved library records. Final rebuilt native check also
verified restart/reload revoke editing, all 15 Settings tabs are discoverable, and
a units-only preference patch preserves a previously changed zoom. No screen sharing or
native screenshots, external provider account changes or user clipboard writes.

## Limits

This is bounded app automation, not arbitrary GUI, shell or filesystem access.
Import/export exchange validated JSON through MCP; they do not remotely accept file
paths or silently operate OS file dialogs. Save persists the existing Electron local
library, not an arbitrary .house destination. Local storage quota/corruption errors
reject operations; no new filesystem repository or durability claim is introduced.
Only documented preference fields are remotely writable; credentials, roles,
connection permissions and source assets remain outside MCP writes.
No camera/orbit/render-capture tool, IFC export, general BIM solver or code approval
is added. Claude/Codex/OpenCode account interoperability is not inferred from the
native HTTP checks. Unknown delivered command outcomes block further mutations
until acknowledgement or restart; app operations have no retry ledger yet.
