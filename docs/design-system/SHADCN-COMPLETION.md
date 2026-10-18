# shadcn completion — 17 October 2026

This closes remaining implementation gaps after SHADCN-VERIFICATION.md.

- All feature floor pickers now use @house/ui NativeSelect with explicit labels.
  Pure presentation lives in ui; editor-react retains state/hooks. All five consumers
  moved together; no dependency-boundary exception or duplicated model type.
- Every feature disclosure now uses official Base UI Collapsible through Disclosure.
  Panels stay mounted when collapsed, preserving field state. Native summary CSS,
  old menu queries and Trash focus selectors were replaced together.
- Cancel receives initial focus in project delete/restore dialogs. Escape returns
  to the invoking control. Dock Escape recognizes current dialog/menu primitives.
- CommitNumber and preference fields share the staged keyboard handler. Enter
  prevents implicit form submission; Escape restores before blur and blocks parent
  dismissal; Tab retains its default navigation. Three regression tests cover this.
- WorkspaceRoute defers workspace import/mount until Design is opened. Thereafter
  it stays mounted across Home/Settings, retaining dock/field state. Project switch
  still keys the route by project identity. Redux/MCP/storage remain independent.

## Verification

pnpm check: strict formatting, lint/boundaries, types, 341 tests / 93 files and builds.
Raw output: evidence/completion-check.txt. Specialized native file upload/range
controls remain intentional; feature native button/select/textarea/dialog/details
implementations are gone.

Isolated native acceptance without screen capture:

- Home has no mounted workspace. Opening Design mounts it; Home retains it afterward.
- Floor picker selects Basement B1 and returns to Ground G through existing commands.
- Elements disclosure collapses and reopens; retained panel DOM remains connected.
- Delete dialog initially focuses Cancel; Escape returns to the named Delete button.
- Full reference villa renders with HDR/GTAO; all scene resource counts match baseline.
- Authenticated MCP reads Home before any workspace exists, then house_navigate opens
  Design successfully (workspace count 0 → 1). Stop revokes the isolated server.
- Published OpenDesign: 60 Settings theme/width checks pass, all 60 tools visible,
  no remaining native details elements. Legacy one-floor files intentionally omit
  the floor picker; multi-level test mcp exercises the shared picker.
- All 102 build files hash-match OpenDesign HTTP; 491 source asset hashes unchanged.
  Delivery proof: evidence/completion-preview.json and preview-manifest.csv.

Before/after: evidence/completion-performance.json. Same 175-element, three-level
fixture; 5,924 calls, 1,783 geometries, 70 textures, 1,836,113 triangles unchanged.
Home DOM 2,584 → 531 nodes. Three warm reload DCL medians 67.3 → 61.5 ms.
Villa CPU P95 27.1 → 26.1 ms; GPU P95 11.186 → 9.304 ms, five GPU samples each.
These small samples do not establish a rendering speedup. No scene/GPU rewrite.
The identical 10.6 MB heap bucket is coarse Chromium data, not a memory reduction.

Initial JS now consists of main ~333 kB plus shared ~478 kB and runtime ~0.6 kB,
rather than one ~864 kB main. Workspace ~61 kB is deferred; Three.js ~766 kB remains
deferred until 3D. This is approximately 812 kB initial JS, not a 61% total reduction.

## Repeat native checks

Run pnpm dev:acceptance. It builds and launches a fresh temporary Electron profile;
the user's project library is never selected. Loopback debugging is test-only.
This command launches a test instance; it does not itself assert acceptance.

Create a reference villa, expand/collapse Model sections, switch floors, open
Home/Settings and return to Design. Cancel Delete with Escape. Change a numeric
field with Enter; change again and cancel with Escape; Undo/Redo and reload.
Open 3D and inspect render controls, then exercise MCP exposure and project grants.
Save/import a temporary JSON through the OS sheets and check Cancel, then use
VoiceOver to inspect dialog/field names and focus order. Close the isolated app
after testing; its profile location is printed for optional inspection.

Code and automated/native DOM acceptance are delivered. Manual VoiceOver and actual
OS sheet walkthrough remain unverified; existing native file/IPC tests pass.
External assistant sign-in remains outside this UI migration. SD12 keeps those
manual acceptance items explicit; the larger-villa comparison is now recorded.
