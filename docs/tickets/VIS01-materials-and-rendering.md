# VIS01 — Material fidelity and measured rendering

Status: implementation and browser verification passed; native visual/physical acceptance remains pending.

Entry: reviewed current reference-villa OpenDesign SPEC and the app renderer. Preserve the warm plaster/stone/timber/glass direction. This slice upgrades existing model/material/asset surfaces; no new UI flow is introduced.

Findings: walls ignore catalog textures; floors multiply raw metre UVs by room dimensions, causing excessive repetition; only albedo is bundled; texture colour spaces are unspecified. View changes rebuild otherwise identical geometry. Native model reader rejects valid catalog car filenames. Missing bedroom/cabinet meshes are boxes.

Scope:

1. Reuse preserved albedo/normal/roughness maps through a bounded shared texture cache and metre-based UVs. Keep interior/exterior finishes separate.
2. Add detailed, original built-in bed/cabinet/vanity/kitchen assets through existing catalog placement, selection, transforms and persistence. Preserve unknown generic proxies. Avoid inferring asset type from user names.
3. Improve tone mapping and restrained directional shadow/contact depth. Preserve fast interior and cutaway views.
4. Keep geometry on view changes; apply visibility/material state reversibly. Dispose owned resources and retain shared maps correctly.
5. Publish CPU render timing, frame interval, draw calls, triangles, texture count and optional asynchronous GPU timer queries. Explicitly report unavailable GPU timing; do not equate CPU timings with GPU timings.
6. Fix native catalog GLB filename handling without accepting arbitrary paths.

Exit: existing projects still open; authored assets place/edit/save/reopen; real PBR maps rendered; originals unchanged; strict checks pass. Before/after screenshots and measurements in docs/materials/VERIFICATION.md. Native pointer acceptance remains separate from browser verification.

Tests: shared texture identity and release; data-map colour space; physical UV scale; catalog file integrity; view changes retain geometry and restore opacity/clipping; typed built-in asset placement; native known car ID accepted and path traversal rejected; frame/GPU timing availability documented.

Sources: https://threejs.org/manual/pages/color-management.html ; https://threejs.org/docs/pages/MeshStandardMaterial.html ; https://threejs.org/manual/pages/optimize-lots-of-objects.html .

Evidence: [verification and limitations](../materials/VERIFICATION.md). Full pnpm check passed (225 tests). All 491 preserved asset hashes match. Browser placement/edit/undo/redo/reopen and both themes verified. Native build/relaunch passed; native renderer and physical-input acceptance remain pending. Follow-up: VIS02-native-rendering-budget.md.
