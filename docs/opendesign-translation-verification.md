# OpenDesign → Electron page translation

Verified 14 October 2026. Source: house-architecture-bim/product-pages in OpenDesign; user requested translation after design review. Tickets 35 and 36.

## Delivered

Shared Home / Design / Settings navigation, practice identity and author badge. Home uses a live floor plan and project metadata with New/Open dialogs. Design retains exact SI properties, selection/context actions and undo/redo; catalog placement opens a fixed right drawer. All 15 Settings pages use the approved Office / Project / Workspace / System groups and page-specific sections.

Appearance has Light/Dark/System buttons and a live drawing preview. Units preview dimensions without changing SI geometry. Drawing previews use current paper/scale/lineweight; Exchange previews match JSON/SVG/CSV. Assets show real availability, provenance, measured footprints and favorites; available finishes use readable dropdown names.

Native Open/Save As is implemented through trusted IPC and Electron dialogs. The renderer never supplies paths. Validated files have bounded 10 MB reads. Save uses a private temporary sibling, fsync, atomic rename and cleanup; failed replacement preserves the original. Cancellation is a no-op. If the model changes while opening, the incoming file cannot replace it. Save reports when newer edits still need saving. Recovery, replacement and reset controls show explicit confirmations.

## Verification

- `pnpm check`: formatting, strict lint with zero warnings, TypeScript, 69 tests in 17 files, and all workspace builds pass.
- Native storage tests: valid round trip, corrupt/unsupported versions, byte limit, invalid save before mutation, failed replacement/cleanup.
- Dialog tests: only chooser-returned destinations used, cancellation does no read/write, save data validated first.
- Renderer transfer tests: cancel/corrupt keeps model, recovery-disabled native open, concurrent-edit protection, snapshot save reporting.
- Browser: all 15 Settings pages reachable; shared navigation, feet preview (16.40 ft for 5 m) and inspector agree; reset to metres; measured sofa width 2.73 m after placement; Undo restores original nine elements; New dialog cancellation preserves project.
- 68 screenshots: 17 pages × Light/Dark × 1280/1024 widths at height 850. No horizontal document overflow. Evidence JSON split by width/theme; representative Home, Settings and compact Design screenshots inspected. Scrollable inspector/tree and tall Settings pages are intentional.
- Fresh Electron launch renders the new Home page from built local HTML. Native UI click automation was unreliable, so real macOS picker/button smoke tests are still manual. No native full interaction claim is made.
- Original asset SHA-256 baseline: 491 files, zero changed.

Screenshots and evidence: `docs/screenshots/product-pages/`. Settings controls were then refined with readable finish names, scale labels, fractional steps, and proposal component separation; final checks rerun after those changes.

## Capability boundaries

The OpenDesign prototype's mock services were not copied into production. MCP remains opt-in, local, authenticated and read-only. Assistant is explicitly a scripted design concept; its local Apply guards against stale revisions and reviewer role. Cloud sharing/invitations, connected BIM topology, IFC/DWG, issued drawing management, live agent writes and native 3D GLB viewing remain future work. Release checks require a real publisher feed.

Recovery uses the app profile; native files are separately saved portable projects. Unsupported versions are rejected rather than migrated. Native filesystem power-loss guarantees are limited to the platform's atomic replacement semantics; interrupted pre-rename writes never replace the existing file.
