# Raster icon verification — 2026-10-15

ICON01 implemented: 23 Google Material Icons Outlined PNGs replace shared UI SVG
paths and the navigation home icon. Original official PNG bytes are retained.
All are 48 × 48, with pinned URLs and SHA-256 in ui/src/icons/sources.csv.
Apache 2.0 license is bundled in source and renderer public/third-party output.

OpenDesign: updated the existing sidebar-workbench through MCP write_file after
reading its four-file artifact. Eight rail/settings icons use local PNG masks.
Visually reviewed light and dark modes; panel selection and labels still work.

App browser: reviewed the Build palette, left/right rails, header controls and
bottom tabs at 1440 × 900. Changed appearance through Settings in both directions.
All 145 mounted shared icons use local PNG masks; none is an SVG element.
Foreground colors follow normal, muted and active theme tokens in both modes.
Panel switching succeeded; accessible button names remain exposed.

Production: all 23 exact PNG byte sequences are embedded in the renderer bundle,
so icon rendering does not need network access. License copied into build output.
pnpm check passed: formatting, file limits, boundaries, lint, types, 188 tests in
49 files and all builds. The pre-existing large-chunk advisory remains unchanged.
All 491 preserved source assets match the recorded baseline hashes.

Screenshots: docs/screenshots/sidebar-app/raster-app-light.png,
raster-app-dark.png and raster-opendesign-dark.png.
Native Electron was built; this change was visually checked in the browser renderer,
not a fresh native acceptance run. Architectural drawing SVG geometry is unchanged.
