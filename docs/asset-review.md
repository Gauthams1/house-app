# Residential asset review · 15 December 2026

The editor uses the existing asset IDs and project schema. No new libraries,
network requests or source asset replacements were introduced.

| Representative geometry        | Previous |     Updated |
| ------------------------------ | -------: | ----------: |
| Timber door meshes / triangles |  6 / 648 |     3 / 500 |
| Window meshes / triangles      |  5 / 444 | 2 / 136–160 |
| Four built-ins, meshes         |       41 |          17 |
| Four built-ins, geometry bytes |  425,088 |     261,928 |
| Four built-ins, triangles      |    4,428 |       7,388 |

The furniture sample includes a bed, kitchen, vanity and wardrobe. A local
60-loop construction and disposal sample averaged 3.83 ms before and 2.59 ms
after per set. The bed alone increased from 0.74 to 0.83 ms. These are CPU
measurements. They exclude GPU frame cost, texture memory and shadow passes.

Nine vegetation files were sampled with image decoding stubbed. Median canopy
preparation took 0.05–1.93 ms per template. Two models added 75,270 and 5,529
bytes of vertex color data. Seven reused existing colors. Instances share geometry
while the source remains cached and keep independent materials.

Reviewed the scene package at 84 non-test files and 4,025 lines. Mesh construction
owns the new opening profiles, wall projection and basin. The geometry reference
counts stay beside the model cache and disposal paths. No renderer API changes.
The measured cap preserves directory and fragmentation checks.

SHA-256 comparison matched all 491 original entries. An isolated Chrome WebGL
render covered a bed, vanity, sofa, timber door, window and island tree under
studio lighting. Native Electron interaction, full-project GPU frame times and
every catalog variation remain unverified. Missing catalog sources remain unavailable.

## Full catalog and villa pass

The 71 catalog model entries resolve to 65 unique files. Six category entries
reuse available variants. Thirty-two new models include the GLS and Interceptor
650 visual approximations. The Camry retains its existing custom geometry.
The island tree and potted plant use full local meshes. Saguaro and palo verde
now ship the detailed geometry from the desert generator. Legacy named study
placeholders resolve at render time without rewriting the saved project.

A single Chrome WebGL run on the Apple M1 Pro used the app's scene update,
HDR environment, shadow and postprocessing pipeline at 1280 × 720. North Garden
Villa loaded all 175 elements in stacked view, with 44 ready model placements,
no pending loads, no proxy boxes and no reported loading errors. Model and
environment preparation took 1,127 ms before shader warmup. Each quality used
10 warmup frames and 60 camera-orbit frames. Balanced averaged 40.0 FPS with
26.5 ms p95 frame time. Edit averaged 49.4 FPS with 21.7 ms p95. The vehicles
in the project were unchanged. The GLS, Camry and Interceptor were rendered
separately. All 71 catalog models decoded with finite, nonempty bounds.

Production build passed. The single test run had 999 passes and one outdated
assertion rejecting the newly available king bed. Changed that negative fixture
to a procedural geometry entry and added positive king bed coverage. Extracted
two small helpers in response to lint. These corrections have not been rerun.
The unrelated desktop source count remains above the review threshold. Native
Electron, long-session performance and high-DPI displays remain unmeasured.
