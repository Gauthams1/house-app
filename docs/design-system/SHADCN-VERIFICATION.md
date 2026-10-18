# shadcn migration verification — 17 October 2026

Initial migration evidence below. Final gap closure and 341-test acceptance:
SHADCN-COMPLETION.md.

Implementation: official base-nova/Base UI primitives in existing @house/ui;
Tailwind 4.3.3, semantic tokens, raster icon adapter, strict limits unchanged.
Source/provenance: SHADCN-SOURCE.md and upstream/. Feature ownership retained.

## Delivered

- Shared Button, Input, NativeSelect, Textarea, Checkbox, Badge, Card and Table.
- Dialog/AlertDialog adapters, real canvas ContextMenu, dock DropdownMenu, Tooltip.
- Real connection Tabs, labelled render Sliders, live Light/Dark/System portals.
- Home/project dialogs, all 15 Settings tabs, MCP controls, both dock systems,
  property/building forms, asset cards/search and rendering/report controls.
- Numeric Enter commits once; Escape restores the original value; editor shortcuts
  ignore editable fields, dialogs, menus and sliders. Existing domain validation stays.
- Removed replaced native-dialog backdrop, context-menu and details-menu CSS.
  Legacy generic control CSS excludes shadcn data-slot components.
- OpenDesign canonical index.html runs the same production React bundle. Browser
  preview uses existing browser fixtures/storage and accurately labels native-only
  connections. No fake native bridge, second model store, CDN or second HTML gallery.

## Automated and browser evidence

- pnpm check: formatting, strict lint/boundaries, TypeScript, 338 tests / 92 files,
  Electron and renderer production builds. Final exit-0 output: evidence/pnpm-check.txt.
- All 15 Settings tabs × Light/Dark × actual CSS widths 1280/900: 60 checks,
  no global horizontal overflow. Appearance deliberately has an h1 and h3 of the
  same name; the initial heading-count assertion was corrected, not treated as a bug.
- Published preview: all 60 MCP rows; 139 shared Button instances; no page errors.
- System media changes resolve root dark #101114 / light #f0f1ee. Portal background
  matches theme; Shift+Tab stays inside dialog; Escape returns focus to New project.
- Visual review found missing data-orientation variants and narrow MCP filters.
  Added explicit orientation variants and corrected filter layout before final publish.

## Native acceptance (isolated profile; DOM/HTTP only, no screen capture)

- Create/open Shadcn acceptance villa; delete to Trash, restore and reopen.
- Width 5 → Enter 6 → Escape 7 leaves 6 → Undo 5 → Redo 6 → reload retains 6.
- Real room right-click menu, Delete and Undo; pointer drag moved (2,2) to (3.4,2.6)
  with one gesture; Undo restored the original position.
- Dock menu moved Properties left, reset right; right separator ArrowLeft grew
  width 304 → 314, matching the side-dependent resize contract.
- Search bed → place BUILTIN-BED → Undo restores element count 1. Search MAT-006
  → apply room floor material → Undo. Unavailable assets remain catalog-only.
- Native clipboard contained the active connection command; token never recorded.
  Existing policy exposed 53 tools; hiding house_get_app_state reduced to 52 and
  cached direct call was denied; restoring returned 53. Existing seven denials stayed.
  Current-project grant enabled; Stop revoked/stopped the isolated MCP server.
- Whole-house 3D/HDR/GTAO rendered. Exposure keyboard ArrowRight 0 → 0.1;
  eight named single-thumb render sliders; no alert. Native reload DCL sample 63 ms.
- Tiny fixture: 1 room, 35 calls, 12 geometries, 24 textures, 229 triangles;
  sampled GPU P95 ~2 ms, CPU P95 1.3 ms, frame interval P95 9.6 ms. This is
  a smoke measurement, not a large-villa benchmark or a performance improvement claim.
- Preserved source asset baseline: 491 SHA256 matches, zero mismatches.

## Preview delivery and limitations

All 100 published build resources hash-verified over OpenDesign HTTP; exact hashes
in preview-manifest.csv, result in evidence/preview-http.json. MCP body
limits rejected the HDR upload; 30 large binaries were copied into the exact
MCP-resolved project directory and hash-verified; remaining files and canonical
entry were written via MCP, entry last. One HTML entry remains. The prior reviewed
studio is backed up in workspace design-archive/opendesign-reviewed-studio-before-react-20261017.zip.

Manual VoiceOver review and native OS file-dialog walkthrough remain unverified.
The subsequent larger-villa comparison is recorded in SHADCN-COMPLETION.md. External Claude/Codex/OpenCode sign-in was
not performed; native MCP/clipboard/policy behavior was verified directly. Optional
Command/Combobox/Resizable patterns were not added to existing flows without a
reviewed need; asset filtering and specialized dock separators retain their semantics.
Unused official primitive exports are tree-shaken, not exposed as unsupported flows.
Main renderer grew from prior ~608 kB to ~864 kB minified (~178 → ~263 kB gzip);
Three.js remains a separate ~766 kB chunk. The existing chunk-size warning remains.
SD12 remains partially verified until those manual/performance checks are completed.
