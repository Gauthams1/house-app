# VIS05 — Site ground, gates and ramp readability

Status: implemented; browser verified, native acceptance untested.

Entry: reference-villa OpenDesign specification and current 3D renderer reviewed.
Existing flow retained, no new UI. User requests differentiated ground opacity and
correction of odd gates, ramps and site objects. Plot has no continuous surface;
gates render as solid boxes; ramp is untextured with a second slab underneath.

Dependencies: architectural types, circulation elevation, view visibility, dirty
scene updates and PBR materials. Preserve document geometry and original assets.

Exit: subtle translucent plot context, excluded from selection and interior/cutaway
views; slatted gates within actual bounds; single textured ramp slab with coherent
source/target levels and low illustrative kerbs. No duplicate ramp support. Stair
support retained. Repeated view changes reuse geometry; resources dispose on removal.

Tests: ascending/descending deck endpoints, thickness/UVs; gate bounds and gaps;
ground opacity/depth-write/picking/view isolation/reuse; browser site/exterior review;
record resources and native limits; full pnpm check. Ramp turning/clearance/drainage
remain unresolved conceptual design issues, not compliance-verified circulation.

Full pnpm check passed: 254 tests in 69 files and production builds.
Evidence: [site verification](../site-readability/VERIFICATION.md).
