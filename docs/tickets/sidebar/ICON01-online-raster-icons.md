# ICON01 — Official raster workbench icons

Entry: approved sidebar layout; user requests online icons without SVG.
Dependency: shared @house/ui Icon API and the OpenDesign sidebar workbench.

Scope: replace UI icon paths with one licensed outlined PNG family. Keep labels,
keyboard controls, canvas geometry and the preserved source asset library intact.
Bundle source revision, checksums and Apache 2.0 license. No runtime download.

Exit: OpenDesign rails and app rails/toolbars use PNGs; active, disabled and both
appearance modes remain readable. Production build includes the raster assets.

Scenarios: inspect rail icon rendering in light/dark; switch panels; inspect the
build tool palette; confirm decorative icons preserve accessible button names;
check PNG signatures/dimensions/checksums and the existing asset baseline;
run pnpm check. Verification is recorded in docs/raster-icons-verification.md.
