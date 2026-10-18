# VIS06 asset and renderer evidence — 17 October 2026

Implemented within the existing OpenDesign reference-villa/render-studio flow.
No new UI flow or replacement design artifact was introduced.

## Assets and provenance

The app now exposes two additional textured vegetation GLBs in the normal catalog,
and existing unassigned planting elements load the coastal tree through the same
bounded native/browser asset pipeline. Explicit asset choices are preserved.
Original geometry dimensions and persisted model elements were not replaced.

| Catalog        | Preserved source                                 |   Bytes | SHA-256                                                          |
| -------------- | ------------------------------------------------ | ------: | ---------------------------------------------------------------- |
| LAND-TREE-001  | assets/runtime/landscape/island_tree_03-lod.glb  | 2188064 | 17310b08eaa08e5ee51e98e41d0d542dd440606b4b1c9d8f14b9dbbc0d2dca50 |
| LAND-PLANT-001 | assets/runtime/landscape/potted_plant_02-lod.glb | 1058996 | 674d3434141e3878c8a6a54af91de3b2758983a1234f629665c8fbab27639dee |

Sources: [Island Tree 03](https://polyhaven.com/a/island_tree_03),
[Potted Plant 02](https://polyhaven.com/a/potted_plant_02),
[Poly Haven CC0 license](https://polyhaven.com/license).
App public catalog copies are byte-identical. No redundant downloads; all 491
original assets match plans/tickets/design/ASSET_BASELINE.json.
The tree LOD contains 15,422 triangles. Leaf cards use alpha cutouts and depth writes;
source GLBs remain unchanged. Uniform fitting preserves proportions and authored
footprints. Planting rotation varies deterministically by element identifier.

## Corrections

- Opaque grade backing blocks below-grade slab ghosts; 24% translucent skin retained.
  Both layers share the ramp corridor opening. Grade remains hidden in cutaway/interior.
- Glass guards use physical panels; gates retain metal slats. Glazing roughness,
  thickness and environment response reduced for clearer interiors.
- Orbit pointer gestures no longer select/tint the roof. Selection styling only
  appears in Move mode. Roof now reads neutral without replacing its assigned finish.
- Real planting loads asynchronously with measured fallback, failure status, cached
  model decoding and stale-load disposal. Procedural furniture bypasses GLB loading.

## Verification

`pnpm check`: 263 tests in 71 files passed; formatting, strict lint, types and
production builds passed. Build retains the pre-existing large-chunk warning.
Tests cover grade/ramp opening, glass panels, source byte identity, uniform planting
fit, orbit selection, visibility, single loading, stale disposal and leaf cutouts.

Real browser: North Garden Villa — material study, 175 elements / three levels.
Checked exterior, cutaway, basement 2D/interior, ground 2D and both themes.
Actual floor navigation advanced view revision from 2 to 4; zero undo snapshots,
no geometry or asset assignments were changed through UI. Dark preference restored.

- [Exterior, light](exterior-light.png) / [dark](exterior-dark.png)
- [Overhead exterior](exterior-overhead.png)
- [Cutaway](cutaway.png)
- [Basement plan](basement-plan.png) / [interior](basement-interior.png)
- [Ground plan, light](ground-plan-light.png)

Overhead Presentation-quality capture: CSS viewport 1018 × 796, drawing buffer
1628 × 1273. P95 CPU render 28.4 ms; GPU 20.215 ms / 60 samples. Renderer reports
5,780 calls, 1,787,975 triangles, 1,781 geometries, 70 textures and 42 programs.
These counters include multipass rendering; this is one device/camera capture,
not a guaranteed frame rate or a before/after benchmark. See exterior-metrics.json.

## Known limitations

The coastal tree is not a mature palm. Existing 1.5 m planting footprints constrain
its broad canopy to small shrub-like sizes. A future landscape pass needs suitable
species and intentional planting dimensions, not stretched models. Potted plant is
catalog-ready; it was not automatically placed inside the user's house.

Ground lawn-zone boundaries remain deliberate tonal rectangles. Black gaps around
the ramp opening and exposed below-grade edges need a coherent geometry/landscape
pass. This work does not claim a fully realistic finished villa or resolve all
original audit findings. Cutaway can expose site planting without the grade backing.

Rendering remains costly at Presentation quality; no blanket GPU-optimization claim.
Native Electron builds pass, but a newly restarted native application with the new
landscape catalog was not visually accepted in this slice. Browser evidence is not
native acceptance. No model save/reopen changes were required or claimed here.
