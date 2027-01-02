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

## Toyota Camry 2026 · 2 January 2027

`CAR-camry-2026` now loads `camry-2026.glb`, made from "toyota camry v80" by sultan on
Sketchfab, CC BY 4.0. It is the first catalog item that is neither CC0 nor original. The
credit shows in Settings (About and the item), in the README and inside the file. The
model page does not say how the shape was made.

| Camry                     |           Previous |             Source | Now                |
| ------------------------- | -----------------: | -----------------: | ------------------ |
| Triangles                 |             95,048 |            704,936 | 163,072            |
| File, bytes               |          1,859,664 |            24.4 MB | 3,896,436          |
| Width × height × depth, m | 2.04 × 1.45 × 4.92 | 2.09 × 1.44 × 4.92 | 2.09 × 1.45 × 4.92 |

Panels that no outside view reaches were dropped and the rest thinned, with a body error
of about 0.3 mm as the simplifier estimates it. Textures were removed. The nose points to +Z like the other cars. The
garage of the reference villa gives this car its real size instead of a 1.60 m height.

## Honda ZR-V 2023 · 2 January 2027

`CAR-glc` now loads `honda-zr-v-2023.glb`, made from "2023 Honda ZR-V" by tonielpro520 on
Sketchfab, CC BY 4.0. The supplied archive has no licence file; its date and face count match
that page. The id stays, so saved projects open.

| Honda                     |           Source | Now                |
| ------------------------- | ---------------: | ------------------ |
| Triangles                 |          517,136 | 187,438            |
| File, bytes               | 30.6 MB (zipped) | 5,936,208          |
| Width × height × depth, m |                - | 2.10 × 1.62 × 4.57 |

It was scaled to the real length; width includes mirrors. Hidden panels were dropped and the rest
thinned, body error at most 0.6 mm by the simplifier's estimate. Textures (number plates) were
removed. The nose points to +Z. The reference villa garage uses the real size.

## Toyota Land Cruiser 2022 · 2 January 2027

`CAR-es350` loads `toyota-land-cruiser-v8-2022.glb`. Source: "Toyota Landcruiser V8 2022" by JeanWallace10
on Sketchfab, CC BY 4.0 on its page and inside the file: <https://sketchfab.com/3d-models/toyota-landcruiser-v8-2022-1cf2904171374f63ab977e93b56506d3>.
Thinned from 160,352 to 113,132 triangles, 2,923,172 bytes, 2.21 × 1.95 × 4.99 m with mirrors, no textures
and no badges. Lamps, wheels and trim have new colours. The page does not say how the model was made. Its
body was compared with a game-based Land Cruiser from Sketchfab: no vertices coincide, so it is not a copy
of that mesh.

## Three cars only · 2 January 2027

No car has a badge. The Honda and Toyota logos, the model names on the tail and the logos on the wheel
caps were cut out of the Honda and the Camry; the Land Cruiser came without. A faint outline of the
badge seat stays in the panels. Names in the catalog still say which car each one shows.

The catalog offers a Honda ZR-V (`CAR-glc`), a Land Cruiser 300 (`CAR-es350`) and a Camry
(`CAR-camry-2026`), by the user's choice. The passenger car, generic SUV, generic sedan and GLS are
gone, with their files. `retired-assets.ts` names the car that stands in for each: older projects and
agents get it where the old one stood. The motorcycle stays.

### Real sizes

Widths in the catalog include the mirrors, because the model has them. Makers quote the body without.

| Car (mm)         | Real length × width × height | Real wheelbase | Model body width | Model wheelbase |
| ---------------- | ---------------------------- | -------------: | ---------------: | --------------: |
| Honda ZR-V       | 4568 × 1840 × 1620           |           2657 |             1843 |            2653 |
| Land Cruiser 300 | 4985 × 1980 × 1945           |           2850 |             1983 |            2846 |
| Camry 2026       | 4915 × 1839 × 1445           |           2824 |             1840 |            2823 |

Sources: Honda UK; Toyota Brunei (height, clearance) and Zigwheels for the Land Cruiser; Edmunds and KBB
for the Camry, in inches. Land Cruiser height differs per market, 1945 to 1955. Its source model was 1864
high on 845 tyres. The body was raised to 1945, with 230 of ground clearance, and the wheels set to 800
(265/55R20). The other two needed under 1% in height. `car-size.ts` gives a car in an older project its
real size if it still has a size that Home gave it. A car that somebody resized stays as it is.
