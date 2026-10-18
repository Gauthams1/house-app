# 38 — Hosted room openings

Status: in progress.

Entry: approved Adaptive Canvas + Precision BIM foundation; OpenDesign spatial interaction design commissioned (run 63f57cd8-b728-4445-9f4d-48c19c0d827a). Source assets are preserved; strict limits remain mandatory.

Scope: Doors reference room wall, offset, width, height, hinge/swing and destination room or Outside. Add room, add doorway, edit/remove and show access/connectivity issues. Cut walls at valid openings in both views.

Exit criteria and test scenarios: Reject invalid host/overlapping openings/out-of-wall span; resizing cannot strand hosted openings; deletion/rehosting atomic; old project files remain readable. Warn when destination is no longer adjacent. Do not claim legal egress compliance. Test every wall, shared wall, moves/resizes/deletes, overlapping doors, persistence and Undo.

Dependencies: 37–40 share a single SI model and atomic history. 41 verifies the complete slice.
