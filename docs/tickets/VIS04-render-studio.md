# VIS04 — Render studio and detailed surfaces

Status: implemented; browser acceptance verified, native controls acceptance pending.

Entry: renderer baseline measured; research recorded in docs/render-studio/RESEARCH.md.
OpenDesign run c9be4a9a-f4f5-4253-af93-8e0a54335ac3 completed without unfinished work.
Full runtime bundle and SPEC read; panel/exposure/dark mode visually reviewed. Design
source: render-studio/index.html, copied specification in docs/render-studio.

Dependencies: existing PBR textures, environment loader, Three composer, preferences
Redux/storage pipeline and 3D toolbar. Preserve original assets and user model.

## Small implementation slices

1. Validated presentation preference schema, legacy defaults and persistence.
   Exit: bounded finite inputs; reviewer allowed; no model revision/undo changes.
2. Renderer adapter for lighting, FOV, quality and surface texture transforms.
   Exit: no mesh rebuild for presentation changes; HDR arrival retains settings;
   clipped views force AO off; quality target resources are disposed on resize.
3. Docked Render panel, numeric labels, keyboard close/reset and visible status.
   Exit: light/dark usable; compact panel scrolls below canvas without covering it.
4. Current-view PNG capture after composer output; export lock and retry errors.
   Exit: PNG contains viewport only, exact reported dimensions, single request;
   capture immediately after rendering, no permanent preserveDrawingBuffer overhead.
5. Preserved 2K colour maps for detailed finishes; verification and GPU comparison.
   Exit: source assets unchanged; existing maps retain linear/sRGB semantics.

## Test scenarios

- Invalid bounds/NaN/unknown values rejected; missing legacy settings get defaults.
- Live exposure, environment rotation/strength, sun position, FOV and scale change
  visual output; geometry identity, model revision, selection and undo stay unchanged.
- Presentation settings survive reload; reset restores only presentation defaults.
- AO toggles and remains ineffective for cutaway/section and Edit quality.
- Late HDR completion and view/floor switches retain current light settings.
- Texture changes coordinate colour/normal/roughness without replacing geometry.
- Export uses postprocessing, handles null blob/context failure, duplicate clicks,
  preserves settings and reports actual dimensions. Native coverage recorded separately.
- Full pnpm check; actual pointer/keyboard, both themes, PNG pixel inspection;
  CPU/GPU/resource measurements with viewport/model context and honest limitations.

Verification: [evidence and limitations](../render-studio/VERIFICATION.md).
