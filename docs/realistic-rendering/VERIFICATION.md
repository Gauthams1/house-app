# Live finish rendering — 16 October 2026

User acceptance target: the house must read as finished residential architecture,
with visible material differences and credible lighting, rather than flat colours
or a distant schematic. Existing OpenDesign reference-villa specification remains
the design authority. This slice refines existing views; no new UI flow was added.

## Changes

- Fixed the catalog's **MAT-002 Smooth painted plaster** mapping. It pointed to a
  peeling, weathered texture. It now uses preserved ambientCG Plaster001 colour,
  normal and roughness maps. Existing document IDs and original source files remain
  intact; catalog attribution reflects the actual source. This repairs the intended
  clean finish rather than silently editing room properties.
- Physically based surface profiles distinguish matte plaster, rough stone, satin
  timber and lightly polished cream stone. Clearcoat and normal strength vary by
  surface. Stone was softened after close-up review to reduce mirror-like reflections.
- Preserved Poly Haven **Bambanani sunset 2K HDR** supplies prefiltered PMREM lighting
  and reflections. A procedural studio environment remains a failure fallback.
  The source HDR is bundled byte-identically; no network dependency at runtime.
- Physical glass replaces blue alpha overlays in windows and architectural glazing.
  Frames, timber door leaves, handles and skirting provide visible finish detail.
  Component edge bevels catch highlights without changing BIM dimensions.
- GTAO contact shading and a denoise/output chain add depth at furniture and wall
  intersections. MSAA smooths silhouettes. AO uses CSS-resolution targets rather than
  doubling them with Retina DPR, and excludes transmissive panes. AO is disabled in
  section/cutaway views because the generic normal override cannot represent those
  clipping/material states faithfully.
- Interior orbit hides camera-facing walls and their glazing while retaining back
  walls and skirting, making finishes visible. Exterior restores the full envelope.
  Camera fit ignores hidden geometry and normalizes its viewing direction. Site
  objects remain visible but do not force the house into a distant framing.
- Instanced palm-style pinnate foliage replaces round canopy masses. Each palm has
  one trunk plus one 264-instance leaf mesh. These are procedural display plants,
  not scanned, species-accurate vegetation assets.
- Sun/shadow framing follows the plot centre. Existing native assets, furniture
  editing, rooms, floors, doors, windows and circulation remain authoritative.

## Native loading boundary

Native HDR loading uses a trusted IPC handler and an optional desktop bridge method.
Only `ENV-001` maps to the fixed bundled HDR path; arbitrary paths/other IDs are
rejected. Reads are limited to 10 MB and file handles close on success or failure.
The renderer receives bytes and calls HDRLoader.createDataTexture; it imports no
Node or filesystem API. Older preload versions fall back to existing loading.

HDR completion after unmount cannot reinstall an environment. The HDR texture,
PMREM targets/generator, AO materials/targets and composer dispose with the view.
Original albedo/normal/roughness sharing and the bounded model cache remain in place.

## Verification

Full `pnpm check`: formatting, granular lint and boundaries, types, all tests and
production builds: **242 tests across 65 files passed**. Added coverage:
finish distinctions; corrected paint mapping and byte-identical maps/HDR; physical
glass; camera fit with hidden/site geometry; interior orbit visibility; AO masking
and restoration; empty-project fit; bounded foliage; late HDR completion; native
byte decoding/fallback and fixed-ID/size rejection.

Browser: actual app at http://127.0.0.1:5174/, **North Garden Villa — material study**,
175 elements. Viewed close-up interiors and exterior; exercised real wheel zoom and
mouse orbit, section → interior restoration, both appearance modes. Dark restored.
Section reports `disabled-clipped-view`; finished views report `gtao` and
`preserved-hdr`. Temporary Vite hot-reload errors occurred during edits; a fresh
reload restored the working app. They are not evidence of a clean uninterrupted dev
session. Existing project data was preserved through reloads.

Native: production Electron build/relaunch verified. Opened the existing 175-element
**North Garden Villa — reference study** through Home and displayed Whole house 3D.
The native screenshot shows the new finishes, lighting, glazing and palm foliage.
This is a native rendering smoke check, not full native interaction/GPU acceptance.
The older native reference file retains its original furniture proxies. The browser
material study/portable file contains the 12 detailed built-in replacements.
Automated tests exercise native HDR validation and renderer byte decoding. Native
GPU timing, floor/orbit/drag acceptance and portable-file import remain unverified;
macOS automation was intermittently unreliable. Browser observations must not be
labelled native hardware benchmarks.

All **491 original asset hashes** still match the recorded baseline. Original asset
files, prior saved house files and the user's deleted completed tickets were kept.

## Measured cost and limits

At the default 1152 × 307 CSS viewport (2304 × 614 drawing buffer), an exterior sample
recorded CPU render p95 **28.7 ms**, GPU p95 **14.864 ms**, 5744 aggregate draw calls,
1717 uploaded geometries and 58 textures. GPU timer retained 60 asynchronous samples;
CPU retained 60 frames. See `evidence/exterior-metrics.json` for the capture. These
are local observations of the richer pass, not an FPS guarantee or GPU memory bytes.
Multi-pass counts include beauty, transmission and contact shading. The prior simpler
renderer has lower cost. VIS02's native profiling/batching work remains necessary.

This is improved live PBR rendering, **not photorealistic archviz**. It does not add
path tracing, diffuse interreflection between rooms, screen-space/ray-traced scene
reflections, structural detailing, ceiling systems or a complete licensed furniture
and vegetation library. Reflections approximate the HDR environment rather than
nearby rooms. WC/shower/service proxies and other omitted asset detail remain. Glass
and polished surfaces therefore have image-based-lighting limitations. Cold material/
mode shader compilation can stall the browser briefly; steady measurements exclude
those first frames. Do not call this renderer fully GPU-optimized.

The older OpenDesign sidebar preview is still schematic. Inspect the actual app
preview or the rebuilt Electron app to see this rendering slice.

![Finished interior, dark](evidence/interior-dark.png)
![Finished interior, light](evidence/interior-light.png)
![Exterior](evidence/exterior-dark.png)

Primary research: [GTAO](https://threejs.org/docs/pages/GTAOPass.html),
[environment lighting](https://threejs.org/docs/pages/RoomEnvironment.html),
[physical materials](https://threejs.org/docs/pages/MeshPhysicalMaterial.html).

![Native whole-house rendering smoke check](evidence/native-whole-house.png)
