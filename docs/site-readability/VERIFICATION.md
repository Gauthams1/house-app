# Site readability verification

VIS05 refines existing 3D rendering; no new UI flow or document geometry mutation.
Existing reference-villa OpenDesign specification remains the design authority.

- Continuous plot context uses a muted material at **24% opacity**, with depth writes
  disabled. It is presentation-only and cannot intercept selection. It appears in
  whole-house, exterior and site views; interior, roof and cutaway omit it.
- Ramp/landing corridors are cut out of the ground surface, avoiding terrain tint
  over descending decks. Rendering derives from explicit plot/ramp dimensions and
  rotation; it updates when those change and reuses geometry otherwise.
- Gate and railing types use bounded frame/slat geometry with actual openings,
  including along either footprint axis. Existing element dimensions/selection remain.
- Ramp deck is one closed textured slab with a constant 180 mm vertical thickness,
  correct positive/negative rise endpoints and metre-based UVs. Existing generic
  stone ramps display the preserved neutral Concrete034 material; explicit other
  material choices remain. Landings and low kerbs use the same concrete. Ramps no
  longer receive the duplicate support slab or sparse stair-style post rail.
- Lawn tint is subdued. Stair support/guards remain unchanged.

## Validation

254 tests across 69 files pass, including ascending/descending slope endpoints,
slab thickness, UVs, gate bounds and gaps, ground opacity/depth-write/picking,
interior visibility/reuse/disposal, and actual ground ramp opening via ray casts.
Performance fixture assertions now count model elements independently of the new
presentation mesh; 99/999 unchanged element groups remain retained as before.
Strict formatting/lint/boundaries/types and production build are required by pnpm check.

Actual browser material-study villa: 175 elements, three levels, revision 2, zero
undo snapshots throughout verification. Site, whole-house, exterior and cutaway
reviewed; real orbit drags and wheel zoom exercised. Evidence: north-entry.png and
cutaway.png. Native acceptance for this slice remains untested.

Observed Presentation-quality whole-house sample at 1018 × 796 CSS pixels:
CPU render p95 29.2 ms, GPU p95 14.162 ms (60 samples), frame interval p95 29.4 ms;
1,935 geometries, 64 textures, 6,206 aggregate pass calls / 1,412,309 triangles.
Earlier renderer sample had 1,715 geometries / 58 textures, but different viewport
and camera: it is not a controlled before/after timing comparison. The extra slats
and concrete maps add resources. Counts are not GPU memory bytes; no 60-fps claim.

Original assets were read only. Model project/room/site dimensions, circulation links
and saved data remain unchanged. No assets were downloaded or replaced.

## Remaining limits

This is a display correction, not engineering approval. Low kerbs are illustrative,
not validated vehicle protection. Ramp turning, level transitions, drainage and
headroom remain conceptual. Terrain is a flat translucent context, not excavated or
graded soil. Overlapping ramp holes are not a terrain boolean/earthworks engine;
the reviewed villa uses one ramp. Gates are static generic slatted geometry; hinges,
sliding motion and access automation are not added. Existing proxy objects and
lighting/reflection limitations remain as recorded in render-studio verification.
