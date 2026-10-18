# 39 — Interactive WebGL view

Status: in progress.

Entry: approved Adaptive Canvas + Precision BIM foundation; OpenDesign spatial interaction design commissioned (run 63f57cd8-b728-4445-9f4d-48c19c0d827a). Source assets are preserved; strict limits remain mandatory.

Scope: True Three.js WebGL cutaway floor/walls, actual door holes, local GLB furniture with visible fallback, orbit/pan/zoom and floor-plane mouse drag of selected objects. Same Redux model and undo history as 2D.

Exit criteria and test scenarios: Plan and 3D stay synchronized; move mode separates object drag from orbit; orbit disabled during drag and restored on end/cancel; WebGL/context/asset failures explicit; dispose controls/GPU objects/listeners/animation on unmount. Test native CSP and asset load, room/door/furniture changes, read-only, selection, drag/camera and view switches.

Dependencies: 37–40 share a single SI model and atomic history. 41 verifies the complete slice.
