# Raster UI icons

Google Material Icons Outlined, downloaded as official 48 × 48 transparent PNGs.
Source: https://github.com/google/material-design-icons
Revision: 49d4db35df873165d6bd6ba09b063c7dafbac2f4
License: Apache 2.0; the complete upstream text is in LICENSE.txt.

sources.csv records each role, pinned download URL, SHA-256 and dimensions.
The window role uses grid_on as a pane-grid symbol. Ramp uses ramp_right.

Icon renders a local PNG alpha mask tinted with currentColor. This keeps light,
dark, selected and disabled states aligned with the existing theme tokens.
Vite bundles the PNGs with the desktop application; no runtime CDN is involved.
These files replace UI icon SVG paths, not the architectural plan geometry.
Keep controls labelled: icon spans are decorative and hidden from assistive tools.

## Reviewed semantic collection — 18 October 2026

The hierarchy and project-file refinement adds42 reviewed type/action PNGs from
Google Material Symbols Outlined and Lucide brick-wall. These replace generic
building glyphs with actual room/floor/wall/opening/furniture/file meanings.
OpenDesign artifact: hierarchy-sidebar/index.html, run3f70db3c-f989-42d4-b65e-bb62bdb307db.
Runtime uses48px PNG masks at18px; acquisition SVGs are not shipped.
Source URLs, original and raster hashes, licenses and dimensions: provenance/.
Lucide/Feather license: LICENSE-LUCIDE.txt. Both licenses bundled in public/third-party.
Source workspace assets/ remains unchanged.
