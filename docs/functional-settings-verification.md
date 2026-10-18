# Functional Settings — implementation and verification

Date: 14 October 2026. Scope: working local desktop settings across all 15 sections.

## Delivered flows and tickets

| Section           | Working behavior                                                              |
| ----------------- | ----------------------------------------------------------------------------- |
| General           | Office/project names and author persist; Home/Design/export reflect them      |
| Appearance        | Light/Dark/System across every page; local persistence                        |
| Assets            | Search, provenance, favorites prioritized in Design, hide unavailable entries |
| Connections       | Opt-in token-authenticated localhost MCP; status, configuration, revoke       |
| Units             | m/mm/ft display and editing; precision; geometry remains SI                   |
| Project defaults  | Validated room dimensions/finish generate a new named project                 |
| Drawing standards | A4/A3, scale, author, lineweight feed schematic SVG generation                |
| Files/recovery    | Autosave, manual local save, JSON backup/open, bounded recovery               |
| Shortcuts         | Configured Cmd/Ctrl Undo, Redo, asset-library toggles                         |
| Canvas            | Default zoom, labels, grid and texture repeat affect the editor               |
| Collaboration     | Offline roster, active reviewer restrictions, resolvable local notes          |
| Import/export     | Validated House JSON round-trip, SVG sheet, SI CSV schedule                   |
| Privacy           | Recovery policy, clear/reset, native MCP revocation, no telemetry             |
| Performance       | Real history retention limits and lazy/eager thumbnail loading                |
| About/updates     | Redacted diagnostics download and HTTPS release-manifest checks               |

Each delivered ticket recorded entry/exit criteria and regression scenarios;
completed tickets were removed after verification, with evidence kept in this
document.

## Quality gates

Final `pnpm check` passes: formatting, zero-warning strict lint, TypeScript,
54 tests in 14 test files, and every package/desktop/renderer build.
Limits remain 200 file lines, 50 function lines, 10 statements, complexity 9.
No lint disables or loosened rules. Desktop main/preload bundle internal workspace
modules so packaged Electron does not try to execute TypeScript source imports.

## Automated evidence

- `settings-model.test.ts`: preference validation, defaults, project round-trip,
  invalid versions and duplicate IDs.
- `settings-policy.test.ts`: malformed settings rejected, reviewer commands blocked,
  configured history retention.
- `settings-workflows.test.ts`: save/restart, restore, privacy disable, invalid import,
  atomic project name/geometry replacement, corrupt preference recovery, SVG/CSV,
  unit conversion and dynamic drawing bounds. Reset preserves project identity and local review data.
- `mcp-protocol.test.ts`: initialization, discovery, read tools, write-tool rejection,
  authorization, Origin and protocol-version validation.
- `mcp-http.integration.test.ts`: authenticated HTTP initialize round trip and hostile
  Origin rejection against a temporary localhost server using public fixture data.
  Fixture server closes after testing; no user project was exposed.
- `update-service.test.ts`: valid mocked publisher manifest, insecure URL and corrupt
  manifest rejection. No live publisher endpoint was guessed or contacted.
- Asset checks: all bundled model/texture files hash-identical to their sources.
  Existing state, schema, architecture and accessibility-lint regressions still pass.

## Browser/native checks

PASS: units switch to feet; 5 m displays as 16.40 ft; editing 19.69 ft updates SI
geometry and areas. Reviewer disables property fields; authoring reducer enforces it.

PASS: defaults 8×3 m + MAT-004 create a named one-room project; Properties show the
converted dimensions and material. Recovery restores the prior project. Import of
an invalid project through the real file input rejects it without replacing model.
The file-picker test was slow; valid file round-trip has automated coverage.

PASS: configured Ctrl+U reverses sofa rotation 90°→0°. Favorites place MAT-004 first
in Design library. Earlier smoke checks verify grid/theme persistence and navigation.
Sample dimensions, units and shortcuts restored after verification.

Native packaged Electron launched and rendered Home. Native computer-use clicks
could not reliably drive controls (`noWindowsAvailable`); full per-control native
interaction is not claimed. Shared-renderer browser interactions and native-service
HTTP tests provide the interaction/service evidence. MCP access to user projects
was left disabled; no account login, sharing or external message was performed.

## Persistence and failure behavior

Preferences use a strict validated schema. Project JSON validates version, IDs,
finite SI dimensions, categories and size bounds before replacing state.
Project name and geometry load in one Redux action, preserving consistent recovery.
Autosave stores current project plus bounded previous snapshots on this device;
portable JSON backups work across devices. Recovery is local browser-profile
storage, not a managed multi-project folder/database. Quota failures are reported.
Turning off recovery clears saved copies while retaining the live model.

## Catalog correction and preservation

Settings verification found the existing FUR-001-ALT sofa in `runtime/presentation`.
It is now bundled and placeable, with measured footprint 2.73117733×0.925083607 m.
Inventory remains 110 entries: **19 textures and 21 models** usable locally.
Source baseline: 491 files checked, zero changes. No source asset was downloaded,
rewritten or removed. Vehicle approximations retain their provenance.

## Provider prerequisites and explicit scope

MCP supports the 2025-11-25 HTTP initialization/tool protocol, binds 127.0.0.1,
requires a generated bearer token, validates Origin, and exposes read-only project
and catalog tools. Stop revokes access; tokens are not persisted. Native IPC accepts
only the packaged renderer and validates project data. This implements local client
access; Claude/GPT cloud accounts and agent model mutation are not configured.
Transport reference: [MCP specification](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports).

Collaboration is an offline office/review workflow, not authenticated multi-user
cloud synchronization. Reviewer is a local editing mode rather than identity proof.
Online providers require a selected service and credentials.

Release checking requires a publisher-supplied HTTPS JSON manifest with `version`
and `releaseURL`. Requests time out, reject malformed manifests, and open a release
page on demand. Signed automatic installation and a hosted feed are not supplied.

Models remain measured 2D footprints; SVG drawings are schematic. IFC/DWG/BCF,
connected BIM topology, GLB rendering, signed release distribution and managed
project-folder storage remain separate engineering slices.
