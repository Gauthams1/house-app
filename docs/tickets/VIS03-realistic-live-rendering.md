# VIS03 — Realistic live rendering

Status: live renderer implemented; browser acceptance verified; native whole-house rendering smoke verified; detailed native interaction acceptance pending.

Entry: reviewed current app, reference-villa OpenDesign SPEC and prior material
verification. Preserve the existing 3D interaction flow and warm residential palette.
User feedback: surface maps alone still read as unfinished schematic geometry.

Scope: offline preserved HDR illumination/reflections with PMREM; physically
transmissive glass; differentiated plaster/stone/marble/oak responses; contact
occlusion and antialiased output; tighter visible-object camera fit. Existing BIM
geometry and commands remain authoritative. No new UI flow is introduced.

Exit: existing house shows finish variation, reflections and grounding in a real
app screenshot; clipping and both themes remain usable; render targets and HDR
resources dispose on unmount and late loads; strict checks pass. Record GPU cost
and resource counts separately from claims of photorealism. Preserve source assets.

Tests: profiles distinguish polished and rough surfaces; glass transmission and
interior/exterior separation; camera fit excludes hidden geometry and site proxies;
late HDR completion after cleanup; viewport resize and view transitions; native
and browser coverage stated explicitly; full pnpm check.

Limits: this slice does not add path tracing, global illumination, construction
geometry detail or replace every missing furniture/vegetation asset. Screen-space
occlusion is disabled for clipped/transparent cutaway modes to avoid false shading.

Primary references: https://threejs.org/docs/pages/GTAOPass.html ;
https://threejs.org/docs/pages/RoomEnvironment.html ;
https://threejs.org/docs/pages/MeshPhysicalMaterial.html .

Verification: [evidence and limitations](../realistic-rendering/VERIFICATION.md).
Source assets remain unchanged. This is a live rendering improvement and must not be
reported as complete photorealistic rendering or native GPU acceptance. Native startup and the existing full villa in 3D were visually verified.

Validation: final pnpm check passed, including 242 tests across 65 files and the native/renderer builds. All 491 original asset hashes match.
