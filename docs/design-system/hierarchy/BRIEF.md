# Model hierarchy sidebar — design brief

User request: sidebar design with expandable containment and contextual icons for
adding levels, rooms and their objects. Design-only; do not implement Electron yet.

## Composition

Keep Adaptive Canvas + Precision BIM, established neutral/sage tokens and PNG
icons. Reserve drawing toolbar above docks. Hierarchy at left, drawing in center,
selection breadcrumb and contextual details visible. Light/Dark and practical
272px compact sidebar; no horizontal tree scrolling or disappearing controls.

## Ownership

Project → Plot → Building → Level → Room → furniture/lights/interior finishes.
Plot owns site objects. Level owns shared walls and unassigned objects. Wall owns
hosted doors/windows; references connect adjoining rooms. Building owns circulation
links with explicit source/target levels. References do not duplicate owned objects.

## Contextual actions

- Building: Floor, Basement.
- Level: Room, Wall, Stair, Ramp.
- Room: Furniture, Light, Interior finish.
- Wall: Door, Window.
- Plot: Gate, Path, Landscaping.

Selected/focused row has visible add action; header Add remains reachable. Tooltips
and accessible labels name destination. Expand and select are separate operations.
New levels require elevation; stairs/ramps require distinct endpoint levels.

## Prototype validation

Expand/select/search with ancestors, contextual menu, Add Room/Floor demonstration,
room furniture ownership, wall-hosted opening eligibility, read-only reason,
keyboard tree navigation, Escape/focus return, clear empty search, dark/compact.
Rename/isolate/frame must show meaningful preview behavior. Mutation demonstrations
are in-memory only and clearly labeled; real project data stays unchanged.

## Generation

OpenDesign MCP run: 41f3d224-705c-45de-81bf-fcdb8c7862c1.
Target artifact: hierarchy-sidebar/index.html and DESIGN.md, preserving canonical
production index.html and all previous assets/runtime files. Await terminal run,
read complete artifact and visually inspect before handoff.
