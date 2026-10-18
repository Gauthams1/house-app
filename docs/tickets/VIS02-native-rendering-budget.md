# VIS02 — Native rendering budget and draw-call reduction

Status: planned; follows VIS01. Existing OpenDesign views remain the UI source.

Problem: a detailed 175-element villa currently issues 1626 exterior draw calls in
the browser. GPU acceleration and a small fixture's frame time do not establish
native performance or scalability.

Entry criteria: VIS01 production build and portable material study available;
record native hardware, renderer backend, canvas resolution and active view before
changing rendering. Resolve native automation/input access for physical tests.

Small implementation slices:

1. Capture native CPU/GPU timing, frame pacing and process memory for the villa and
   existing 1000-element multi-level fixture. Distinguish GPU counts from bytes.
2. Batch repeated wall faces and timber fins without losing element picking, hosted
   openings, different interior/exterior finishes or individual selection.
3. Instance repeated furniture where materials/geometry permit. Preserve one gesture
   per undo, room relationships, level isolation and per-instance transforms.
4. Evaluate KTX2/Basis textures and mesh LOD against measured upload/memory bottlenecks;
   preserve originals, licenses and an explicit loading/error fallback.
5. Assess render-on-demand for idle views while keeping OrbitControls, asynchronous
   assets, resize, theme/view changes and drag previews responsive.

Exit criteria: published same-device before/after results; lower draw calls on the
villa; no regression in native interaction or image quality; bounded resource counts
across ten floor/view/project cycles. Agree numeric frame/memory budgets from the
measured target hardware rather than declaring a universal FPS target.

Test scenarios: native orbit/zoom and furniture drag; cancelled/stale gestures;
undo/redo; cutaway → section → exterior restoration; delayed model completion;
repeated floors and project reopen; both themes; no stale shadows or wrong picking;
GLB failure recovery; no monotonic GPU resource growth; full pnpm check.

Known prerequisite: native physical interaction verification remains incomplete.
