# UX01 — Complete an actual four-level house through the interface

Entry: user reports missing project deletion and difficult house authoring.
Use the actual UI to create three storeys plus one basement; preserve other projects.
Design new management/navigation flows in OpenDesign before implementing them.

Observed blocker: 3 m placement grid rejects a valid 3 m strip at x=15 in a 16 m
footprint. Fix placement candidate search; regression test the missed strip and full
footprint. Room arrangement must remain free of unintended overlaps.

Exit: named saved house with arranged rooms, hosted openings and linked stairs;
inspect each level and whole-house 3D in the native app. Include saved portable file.
Home supports reversible project deletion and restoration with explicit names.
Floor selection and whole-house viewing are visible. Run strict checks and document
actual UI steps, screenshots, model relationships and remaining limitations.

## Implementation and exit evidence — 2026-10-16

Implemented and exercised through the actual renderer UI; then imported through
Electron's native file picker. See docs/garden-house-verification.md for the exact
house inventory, checks, native/browser coverage and remaining usability limitations.
OpenDesign run 275d41db-4e20-4ee3-a6ec-176783fa53be succeeded. Its complete
project-management bundle and SPEC.md were read, and the rendered delete confirmation
and light/dark Home screens were reviewed before the management changes.

Exit: 23 arranged rooms, 20 hosted doors, 12 windows, three stair flights, eight
furniture instances; four native floor plans and whole-house WebGL view exercised.
Native Save project as produced ../Garden House.json matching the UI export exactly.
Deletion, cancellation, restore and reload passed with a disposable project in the
browser. All 199 tests / 52 files and strict checks/builds passed. No user projects
were removed; the disposable test remains recoverably in Trash in the browser.
