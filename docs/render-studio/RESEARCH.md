# Render studio research — 16 October 2026

## Findings

The current renderer already uses ACES, sRGB output, PBR albedo/normal/roughness,
PMREM sunset HDR, physical transmission and GTAO. More saturation or indiscriminate
normal strength will not solve the remaining realism gap. Missing controls prevent
architects from composing lighting and framing; proxy geometry limits close-ups.

Primary sources reviewed:

- [Three colour management](https://threejs.org/manual/pages/color-management.html):
  colour maps use sRGB; normal/roughness remain non-colour. Keep output conversion once.
- [Three physical material](https://threejs.org/docs/pages/MeshPhysicalMaterial):
  advanced transmission/coatings add per-pixel cost. Use bounded quality presets.
- [Three renderer](https://threejs.org/docs/pages/WebGLRenderer): exposure, pixel ratio,
  transmission resolution and shadow maps are distinct controls.
- [Enscape visual presets](https://docs.chaos.com/display/ESKETCHUP/Settings%2BPresets):
  exposure, field of view, brightness and output resolution form a presentation workflow.
- [Twinmotion ambience](https://dev.epicgames.com/documentation/twinmotion/ambience-settings):
  environment, camera and rendering settings belong together, with mode-specific limits.
- [Enscape memory guidance](https://docs.chaos.com/display/ESKETCHUP/Performance%2Band%2BMemory%2BConsiderations):
  texture resolution and viewport dimensions directly affect cost; export dimensions
  must be explicit.

## Recommended first complete slice

A collapsible Render panel in 3D, matching the existing workbench, with persistent
workspace presentation preferences: quality, exposure EV, environment intensity and
rotation, sun strength/azimuth/elevation, contact shadows, camera FOV and texture scale.
Reset returns documented defaults. PNG exports the current canvas, without interface,
with actual pixel dimensions. View settings do not mutate geometry or undo history.
Read-only projects can still be presented. Export failures must remain visible.

Lighting settings update live scene values without object rebuilding. Quality changes
resize bounded targets; textures use their existing shared ownership. Sun direction
must remain relative to the plot centre after switching floor/view. HDR load completion
must respect the latest user settings. Contact shading is explicitly unavailable in
clipped views. Texture scale affects surface UV transforms, not physical BIM dimensions
or imported model UVs. Avoid an independent second material/document store.

## Further realism work

Per-instance material UV rotation/offset and accurate source scale; improved furniture,
sanitaryware and vegetation; complete ceilings and construction detail; local luminaires;
saved project camera/presentation sets; higher-resolution bounded export; indirect light
or an offline path-traced pipeline. These require separate validated slices. Do not
represent the live renderer as path tracing or construction-ready visualization.

## Baseline

Existing browser material-study project, Ground floor interior, 175 total elements,
1152 × 307 CSS viewport, DPR 2. Sample before changes: CPU p95 9.1 ms, GPU p95
11.843 ms, frame interval p95 15.2 ms, 1,426 aggregate pass draw calls, 568 geometries,
58 textures, 170,222 triangles. Counts are renderer resources, not GPU memory bytes.
These are one-machine observations, not broad hardware performance guarantees.

OpenDesign generation commissioned via installed MCP handler: run
`e9d79639-9318-4d75-93b1-39b1408457ac`. Review must finish before implementation tickets/UI.
