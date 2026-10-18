# Native files and distribution — implementation decisions

OpenDesign file-menu/icon refinement run:3f70db3c-f989-42d4-b65e-bb62bdb307db.
Design gate completed and reviewed before UI implementation. See docs/desktop/VERIFICATION.md.

## File ownership

Native main process remembers per-library-project destinations in userData. Renderer
receives path for display, never authority to write arbitrary paths. Native picker
issues one-use binding tickets. Save writes registered destination; Save As chooses
and rebinds; Export copy chooses without rebinding. Import creates independent copy;
Open recognizes registered project identity when available. Legacy JSON remains
readable alongside compressed binary .house documents. Complete validated document is preserved.

Atomic project writes, serialized file operations, corrupt input rejection and
metadata backup protect existing files. Cancel keeps destination and current model.
Errors are visible. Snapshot digest distinguishes saved data from newer edits.

## Distribution

Apple Silicon macOS requested. Self-contained ASAR app includes compiled renderer,
local catalog/models/textures/environment and main/preload. No developer checkout,
localhost server, pnpm or Node needed on recipient machine. DMG has Applications
link; ZIP contains House.app. Source assets remain preserved outside build.

Local package is ad-hoc signed for testing. No Developer ID identity currently
installed. Signed/notarized release command requires identity and Apple notarization
credentials supplied outside source. No Gatekeeper bypass or credentials fabricated.

## Planned verification

File Save/Save As/Open/Import/Export, restart binding retention, cancel/corruption,
failed atomic writes, serialized operations, changed model during dialogs, keyboard
and path visibility. Packaged app launch/offline assets/real file I/O; DMG mount
with application symlink; ZIP content and binary signature. Report native picker
coverage honestly. Existing strict limits stay on maintained source; generated
release/.packaging output excluded from source scans.
