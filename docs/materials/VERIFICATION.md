# Materials and rendering verification — 16 October 2026

Implemented against the existing OpenDesign reference-villa material direction
(`docs/reference-villa/OPENDESIGN_SPEC.md`). No new interaction flow was introduced.

The renderer now uses the preserved albedo, normal and roughness maps for all 19
local material entries. Colour maps use sRGB; data maps remain linear. Wall faces
honour their separate interior/exterior finishes. Wall, component and floor UVs
use metres instead of stretching or multiplying texture repeats by room size.
Timber fins receive the same material treatment. Originals were not modified.

Texture objects are shared by URL in a bounded 42-entry cache with reference-counted
ownership. Eviction does not dispose a map still used by a visible material; scene
unmount releases cache ownership. This bounds cached textures, not the total number
of textures referenced by a whole house or decoded GLB model.

Original procedural bed, cabinet, vanity and island assets are now available in
Add assets. Beds have frame, headboard, mattress, duvet, folded cover and pillows;
cabinets have plinth, fronts, handles and stone top; vanities add basin and tap.
The reference-villa preset uses these explicit asset IDs for 12 former proxies.
Existing saved projects keep their authored objects and positions. Unknown generic
proxies are not silently reclassified. WC, shower and service proxies remain.

Rendering adds ACES tone mapping, hemisphere illumination and one 2048² directional
shadow map. Shadows refresh after model/view changes, asynchronous model completion
and drag previews, rather than on every camera-only frame. Glass retains its own
opacity. View changes keep geometry and restore wall visibility, opacity and section
clipping. The validated native GLB reader now accepts catalog custom car filenames.

## Automated checks

`pnpm check` passed: formatting, file/function limits, boundaries, strict lint,
typecheck, 225 tests across 60 files, and all production builds. Added checks cover
PBR colour spaces, shared ownership under eviction, metre UVs, view reuse and
restoration, detailed furniture geometry, byte-identical runtime maps and native
catalog car/path rejection. Build retains its existing >500 kB chunk warnings.

All 491 hashes in `../plans/tickets/design/ASSET_BASELINE.json` still match assets/.
No source asset downloads, replacements or deletions were needed.

## Browser verification

App: http://127.0.0.1:5174/ in Codex's in-app browser; three.js r186.
Canvas: 1152 × 307 CSS pixels, same default viewport throughout.

Created **North Garden Villa — material study** through Home → New project. Its
175 elements preserve the reference programme while using the detailed assets.
Placed a bed via Add assets, verified undo/redo, renamed it, saved recovery and
reopened the project; the name and asset persisted. Removed only that temporary
placement through the context menu, returning the study to 175 elements.
Reviewed ground/first interior and whole-house exterior in light and dark modes;
restored dark mode. No captured browser renderer errors.

Portable study: `/Users/gauthams/Work/Work/house/North Garden Villa - material study.json`.
Existing reference and Garden House files were preserved.

## Measurements

These are observed local samples, not a cross-device benchmark or FPS guarantee.
GPU queries sample every 30 frames, with at most four pending asynchronous queries
and 60 retained samples. Unsupported/disjoint GPU timing is labelled explicitly.
CPU render duration and RAF frame interval are different measurements. Texture count
is a resource count, not GPU memory in bytes. Browser background throttling applies.

| Sample                                | CPU render p95 |      GPU p95 | Geometry | Textures | Triangles |   Draw calls |
| ------------------------------------- | -------------: | -----------: | -------: | -------: | --------: | -----------: |
| Before, original 175-element exterior |         5.2 ms | Not measured |     1288 |       51 |    410644 | Not recorded |
| After, 175-element detailed exterior  |        12.2 ms |     4.680 ms |     1416 |       45 |    424324 |         1626 |
| After, ground-floor interior          |         2.5 ms |     0.561 ms |      298 |       39 |     35729 |          299 |

Exterior GPU sample count: 60; CPU sample count: 60; RAF interval p95: 12.4 ms.
Interior snapshot had 20 GPU samples and RAF interval p95 10.9 ms. Samples were
captured at different times. This slice increases visual detail and does not claim
to reduce render time. Lower texture count comes from sharing, while extra furniture
increases geometry and draw calls. Raw exterior counters: `evidence/exterior-metrics.json`.

## Native coverage and remaining work

The production Electron app was rebuilt, restarted and loaded its existing saved
projects. Native material/GLB loading and physical drag acceptance are **not verified**:
macOS automation returned unavailable-window/stale-control errors during interaction.
Browser GPU figures must not be presented as native Metal/macOS GPU measurements.

This is an improved editable design model, not photorealistic archviz. Tropical trees,
WC/showers and some services still need detailed licensed assets. There is no HDR
image-based reflection setup, baked/global illumination, LOD pipeline or compressed
GPU textures. Whole-house draw calls remain high; batching repeated walls, fins and
furniture and profiling native representative hardware is the next performance slice.
Changing Floor currently returns to 2D; the reviewer must reopen 3D. That pre-existing
interaction limitation remains explicit rather than being treated as a renderer fix.

![Before](evidence/before.png)
![Textured exterior](evidence/exterior-dark.png)
![First interior, dark](evidence/first-interior-dark.png)
![First interior, light](evidence/first-interior-light.png)

Primary references: [Three.js colour management](https://threejs.org/manual/pages/color-management.html),
[PBR material properties](https://threejs.org/docs/pages/MeshStandardMaterial.html),
[object-count optimization](https://threejs.org/manual/pages/optimize-lots-of-objects.html).
