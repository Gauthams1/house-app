# VIS06 — Visual audit remediation and real landscape assets

Status: implemented and browser-verified; native visual acceptance pending.

Entry: FRONT-ELEVATION audit and existing OpenDesign reference-villa/render-studio
specifications reviewed. Existing 3D flow only; no new UI. User authorizes all audit
remediation and proper assets. Original assets and current projects preserved.

Slices: opaque soil backing beneath the translucent grade (same ramp opening),
clearer architectural glazing and correct glass guards, softer direct shadows,
neutral roof response, preserved CC0 textured island-tree integration with bounded
LOD and catalog/native model access. Keep manual/MCP model data authoritative.

Exit: no underground slab ghosts through site context; basement/cutaway remain
visible; glass guards are panels, gates remain slats; clearer glazing; real textured
planting in current projects and catalog, no source downloads for preserved files.
Loading/error fallback and stale load disposal retained; scene objects not rebuilt
on camera/quality changes. Record performance, provenance and native limits.

Tests: grade occlusion/ramp opening/view isolation; guard/gate distinctions; physical
glass; approved bundled asset bytes; asset resolution and stale/canceled async loads;
real browser output and both views; full pnpm check and source asset baseline.

Verification: `pnpm check` passed: 263 tests / 71 files, lint, typecheck and builds.
All 491 preserved source asset hashes match ASSET_BASELINE.json. Catalog copies of
both GLBs are byte-identical to their preserved sources. Real browser checks cover
exterior, cutaway, basement plan/interior, ground plan and light/dark appearances.
See [evidence and limitations](../visual-audit/remediation/README.md).

Remaining exit gaps: native Electron visual acceptance of the new landscape assets;
black gaps at the ramp/grade transition; mature tropical planting silhouettes.
Continuous soil backing removes subsurface ghosts, but deliberate lawn boundaries
remain visible. These gaps prevent claiming full visual completion of the villa.
