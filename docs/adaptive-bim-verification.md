# Adaptive BIM verification

Date: 14 October 2026. Milestone: option 11 workspace port.

## Quality gates

`pnpm check`: format, strict zero-warning lint, TypeScript, 24 tests and all
workspace builds passed. Limits remain unchanged: 200 lines/file, 50/function,
10 statements/function, complexity 9, depth 3 and 4 parameters.

Automated regression source: `packages/editor-state/src/workspace.test.ts`.
Coverage includes independent stores, delete/undo/redo, history branching,
invalid widths/names/positions, unique furniture IDs, reversible material edits,
50-snapshot history bound and unknown-ID rejection. Existing boundary and
accessibility lint rejection tests continue to pass.

## Ticket scenario results

| Ticket | Scenario                          | Result / evidence                                                  |
| ------ | --------------------------------- | ------------------------------------------------------------------ |
| 11     | Canvas shell and collapsible tree | PASS: rendered desktop and browser; collapse enlarges canvas       |
| 11     | Light / dark                      | PASS: rendered review of both appearances                          |
| 11     | Preference reload                 | PASS: Dark survives browser reload; project intentionally resets   |
| 12     | Search D01 and select             | PASS: narrowed tree and matching geometry/inspector selection      |
| 12     | Width edit                        | PASS: D01 0.9 → 1.2 m; revision 1; draft needs update              |
| 12     | Invalid dimension                 | PASS: −1 rejected, visible alert; revision unchanged               |
| 12     | Type scope                        | PASS: Single swing door read-only definition shown                 |
| 13     | Right-click F01                   | PASS: contextual properties/delete dialog; first control focused   |
| 13     | Delete / Undo / rotate            | PASS: sofa removed, restored, rotated 90°                          |
| 13     | Redo and branching                | PASS: automated reducer regression                                 |
| 13     | Shift+F10 / Escape                | PASS: keyboard opens actions; Escape dismisses                     |
| 14     | Timber application                | PASS: R02 finish updates and plan receives texture                 |
| 14     | Wrong selection                   | PASS: material action disabled for furniture                       |
| 14     | Place sofa                        | PASS: new F08 instance appears in tree and plan                    |
| 14     | Precise arrangement               | PASS: F01 X changed to 3 m; inspector/model agree                  |
| 15     | Preview / discard                 | PASS: preview describes change; discard leaves model untouched     |
| 15     | Apply proposal                    | PASS: Y moves to 2.8 m; command history records change             |
| 15     | Issued reference                  | PASS: I02 label unchanged throughout changes                       |
| 16     | Electron packaged render          | PASS: native House window loads bundled React UI and local texture |
| 16     | Renderer boundary                 | PASS: context isolation/sandbox on; no renderer Node imports       |

Interaction smoke checks used the shared React renderer through the in-app
browser. Native Electron was inspected visually and through its accessibility
state; the full interaction sequence was not repeated through native automation.
The initial shell-sandbox launch aborted; a host-permitted launch remained running.
The native launch emitted a Chromium disk-cache warning, without a blank renderer.

## Preservation

Original asset inventory verified against `plans/tickets/design/ASSET_BASELINE.json`.
491 files remain hash-identical. The bundled timber is a derived local copy;
no downloads or original modifications. OpenDesign reference files are unchanged.

## Limits and follow-up

- Project/model changes are session-only; appearance persists locally.
- Room dimensions edit schematic rectangles independently; connected walls,
  adjacency, collision constraints and BIM topology are not implemented.
- Sofa is a 2D footprint with numeric transforms, not GLB or drag-and-snap authoring.
- Type definition is read only. No shared type mutation or property-set engine.
- Draft status and issued references illustrate impact; no real drawing generation.
- Assistant is a labelled scripted demo, without live Claude/GPT/MCP execution.
- Native interaction automation, release packaging/signing, high-DPI/multiple
  displays and OS-system-theme switching require wider coverage before release.
- Browser at short heights can scroll; a production viewport/panel sizing pass
  remains appropriate when linked views and real modelling are added.

Tickets 11–16 are complete for this explicitly scoped workspace milestone.
Earlier storage, geometry, drawing, MCP and release tickets remain open.
