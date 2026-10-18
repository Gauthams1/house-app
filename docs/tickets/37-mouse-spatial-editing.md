# 37 — Mouse spatial editing

Status: in progress.

Entry: approved Adaptive Canvas + Precision BIM foundation; OpenDesign spatial interaction design commissioned (run 63f57cd8-b728-4445-9f4d-48c19c0d827a). Source assets are preserved; strict limits remain mandatory.

Scope: 2D plan furniture/room/door movement; 0.1 m snapping (Alt bypass); local drag preview, Escape/pointer-cancel, one atomic Undo per release, stale revision/reviewer protection; selected-object rotate/resize from existing inspector.

Exit criteria and test scenarios: Pointer deltas map through actual SVG/model transform; moving rooms carries linked furniture and hosted openings; cancel/no-op creates no history; invalid bounds rejected. Test different zoom/view sizes, pointer capture, drag out of canvas, changed revision, reviewer, undo/redo and recovery.

Dependencies: 37–40 share a single SI model and atomic history. 41 verifies the complete slice.
