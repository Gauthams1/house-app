# Home

Residential architecture, thoughtfully at home.

[Logo and identity](docs/branding/Home.md) · [SVG logo](packages/shell/editor-ui/public/brand/home-logo.svg)

Electron + React + Redux Toolkit with the Adaptive Canvas + Precision BIM workspace.

- `pnpm install`: install locked dependencies.
- `pnpm check`: format, zero-warning strict lint, types, tests and build.
- `pnpm dev`: build and launch the macOS development app.
- `pnpm dev:web`: browser renderer development.

Home provides New/Open flows and a live preview of the active project. Design supports selection, precise properties,
reversible edits and local asset placement/application. Add assets opens a side
drawer; placed objects are selected for arrangement immediately.

Settings has working local flows for office/project identity, appearance, assets,
MCP connections, units/precision, project defaults, drawing standards, recovery,
shortcuts, canvas, offline review, import/export, privacy, performance and updates.
[Verification and tickets](docs/functional-settings-verification.md) describe the
behavior and actual limits. Preferences persist on this device; models autosave
when enabled, with bounded recovery checkpoints. Native Open/Save As uses macOS dialogs and atomic validated writes; download JSON also provides portable backups.

MCP is a native, opt-in localhost service with token authentication and read-only
project/catalog tools. Stop revokes access. Browser development cannot enable it.
Publisher release checks require an HTTPS manifest and open the release page;
there is no automatic unsigned update installation.

All original source assets remain intact in `../assets`. Derived offline asset
copies are bundled locally; models render as measured 2D footprints. The editor
stores SI dimensions; converted display/edit units support m/mm/ft. SVG exports
are schematic sheets, CSV is a metre-based schedule, and JSON round-trips projects.
Connected BIM topology, IFC/DWG exchange, online collaboration and agent model
mutation are outside this local settings milestone.

The reviewed OpenDesign Home, Design and 15 Settings pages are translated into the app. [Translation verification](docs/opendesign-translation-verification.md) records strict checks, browser evidence and native testing limits.

## Source control

Commit source, tests, configuration, lockfile, documentation and licensed offline
runtime assets. Keep original downloads in `../assets/` outside this app repository.
Required example projects live in `packages/domain/project-model/src/examples/`; tests verify bundled assets
against `packages/foundation/asset-catalog/src/asset-files.csv` without sibling directories.
Compact legacy fixture JSON is data, kept minified and excluded from autoformatting.

`.gitignore` excludes dependencies, dist, release installers, packaging staging,
coverage, local credentials/signing keys, editor files and generated audit images.
Ignored files remain on disk. Never force-add credentials or generated releases.
Run `pnpm check` before commits. No remote push happens automatically.
