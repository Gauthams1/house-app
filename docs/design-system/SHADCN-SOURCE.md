# Shared UI source and adaptations

Official registry: https://ui.shadcn.com/r/styles/base-nova/button.json
Each component's official registry JSON and original response SHA256 are recorded
in upstream/{name}.json and upstream/{name}.provenance.json. Snapshot: 2026-10-17.
JSON files are formatted for repository conventions; hashes identify the original
HTTP bytes, while the embedded component content is preserved verbatim.

Registry family: base-nova, Base UI only. Source imported directly; no CLI executed.
Pinned dependencies: @base-ui/react 1.9.0, class-variance-authority 0.7.1,
clsx 2.1.1, tailwind-merge 3.7.0, Tailwind and its Vite plugin 4.3.3.

Source is split into focused modules to retain strict repository limits. Relative
imports replace registry-only aliases; cn uses clsx plus tailwind-merge. Explicit
return types and type-only imports satisfy strict TypeScript. Raster House icons
and decorative text glyphs replace upstream placeholder SVG icon integrations.
components.json retains the registry icon-library metadata only; generated icons
must pass through the House adapter. No lucide dependency or SVG action icon added.

House Button defaults to outline; primary/destructive actions choose variants.
NativeSelect keeps the browser's accessible native select and arrow, adapting the
upstream styling rather than adding an unnecessary popup. Card styling preserves
feature layouts. Slider supports a scalar value with exactly one thumb.

Tailwind utilities are scanned from shared packages. Preflight is deliberately not
enabled: specialized canvas, drawing and dock layout remain intact. Legacy global
control selectors exclude data-slot primitives. Semantic colors map existing House
light/dark/System tokens; document-root theme propagation covers body portals.
Canvas, paper and material palettes retain independent tokens.

Compatibility adapters retain ConfirmationDialog, ConfirmAction, IconButton,
ChoiceGroup and CommitNumber APIs. Document mutations still use existing commands;
UI migration creates no replacement model or persistence store. Browser file/color
inputs and the custom dock separator remain native specialized controls.
