# Render studio verification

## Delivered

OpenDesign run `c9be4a9a-f4f5-4253-af93-8e0a54335ac3` completed successfully with
no unfinished work. Existing artifact bundle was read and light/dark layouts
reviewed before VIS04 implementation. Earlier interrupted run is preserved.

Actual app controls now expose quality, exposure, environment intensity/rotation,
sun strength/azimuth/elevation, contact shading, FOV and global surface texture
scale. Preferences use existing validated Redux preferences and device persistence;
they do not modify BIM geometry/history. North is negative Z; azimuth increases
clockwise from north, with lighting positioned around the plot centre. This is
artistic sunlight positioning, not geographic/date solar analysis.

Quality presets cap device pixel ratio at 1 / 1.5 / 2, shadows at 1024 / 2048 / 4096,
glass transmission resolution at .25 / .5 / 1, anisotropy at 2 / 4 / 8 (hardware
clamped). Edit disables GTAO; section/cutaway also disable it and retain preference.
Quality does not change geometry or invoke path tracing. Original normal and
roughness maps remain linear; preserved 2K colour maps use sRGB. 11 albedo files
were copied from preserved assets; no source download or alteration.

Renderer controls update scene/camera/material transforms without recreating meshes.
Late HDR installation reads current settings. Quality resize/disposal uses existing
composer and shadow ownership. Texture scale adjusts shared surface map transforms
in sync, excluding imported GLB maps; existing floor texture preference remains a
separate baseline. Independent per-face or per-instance UV authoring is future work.

Export is captured immediately after the full composer output via canvas.toBlob.
It uses the current framebuffer dimensions (DPR/quality dependent), excludes interface,
and keeps a separate UI request lock. Error/retry and view-unmount cancellation are
tested. Requests waiting for a frame time out after 15 seconds. Browser success says
“download requested”; it does not claim a native save dialog or filesystem guarantee.

## Verified

- Final `pnpm check` passes: strict formatting/lint/boundaries/types, **250 tests in
  68 files**, and desktop/renderer production builds.
- Legacy preference defaults, invalid/non-finite values, geometry identity under
  appearance changes, coordinated texture transforms, hardware anisotropy bounds,
  sun target positioning, current settings for late HDR, AO safeguards, PNG single
  request, null encoding, cancellation and unavailable scene tests pass.
- Browser full material study: 175 elements, 3 levels, revision 2. Direct pointer
  exposure change and native arrow key changed the numeric value while remaining
  at revision 2 / zero undo snapshots. An earlier automation sequence showed a move
  notification; keyboard movement could not be reproduced, and no keyboard handler
  change was necessary. Do not report a keyboard bug fix.
- Edit/Presentation switching, Reset, exterior/interior/cutaway views exercised.
  Cutaway disables AO checkbox, preserving its preference. Presentation remained
  selected after leaving Design and returning. Full reload persistence also checked.
- Actual browser PNG downloaded and inspected: **814 × 638**, viewport only;
  saved as `evidence/exterior-export.png`. This sample used +0.8 EV and is bright;
  defaults were subsequently restored. It proves real output, not photorealism.
- Actual compact app Render panel uses the below-canvas layout; direct slider pointer
  and keyboard were exercised. Dark/light themes reviewed; screenshots retained.
- Native built app launched and Home visually displayed. Native accessibility/input
  then became unavailable (`noWindowsAvailable`); native Render controls and native
  PNG filesystem delivery were **not** verified. Earlier VIS03 native render evidence
  remains historical, not proof of this new panel.
- All **491** original asset SHA-256 hashes match the recorded baseline.

## Performance observations and limits

See RESEARCH.md for the earlier floor-interior sample. A later whole-house browser
sample at 799 × 300 showed 1,715 geometries and 58 textures. With AO enabled aggregate
passes drew about 5,738 calls / 1,408,601 triangles; Edit settled to 3,841 calls /
939,729 triangles. Pass counts include transmission and postprocessing, not unique
objects. Texture count does not measure bytes; 2K albedo increases texture memory.

Initial active sample was about 22.7 ms CPU p95 / 10.8 ms GPU p95. Later backgrounded
measurements became unstable (CPU hundreds of ms, stale GPU samples), so no reliable
cross-quality frame-time comparison or 60-fps claim is made. First quality/shader
compilation can stall controls for seconds. GPU memory bytes, energy use and a
representative native benchmark remain unmeasured. Large Vite chunks remain warned.

This remains a live raster renderer. Missing construction/ceiling detail, some proxy
furnishings, simple vegetation, lack of diffuse GI/local reflections and environmental
reflection/transmission artifacts still limit realism. Saved project camera presets,
per-material UV editing, offline path tracing and arbitrary-resolution export are
not implemented in this slice. Appearance preferences are workspace-wide, not
portable per-project presentation sets. Original assets and user projects preserved.
