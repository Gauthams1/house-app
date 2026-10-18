# SHELL01 — Modular Adaptive Canvas + Precision BIM workspace

Status: component extraction implemented (SHELL01-01–25); SHELL01-26 native
acceptance remains partially verified. No further component moves identified.
Requested: 2026-10-15. Preserve existing assets and user changes.

## Outcome

Extract sidebar presentation, interaction and editor bindings into independently
owned monorepo capabilities. Compose an IDE-style architectural workspace with
left/right tool-window rails, a protected drawing canvas and supporting bottom
panels. Deliver connected features in the existing Electron application.

## Design entry criteria

- Read root/app AGENTS.md and the current DesignWorkspace implementation.
- Read the selected OpenDesign explorations/11-adaptive-bim.html reference bundle.
- Respect the user's selected Adaptive Canvas + Precision BIM direction.
- Review official VS Code sidebar and IntelliJ tool-window conventions.

OpenDesign project: house-architecture-bim.
Run: 8ef0e3c1-5ce3-4771-aa0f-d00f7063d858.
Requested entry: sidebar-workbench/index.html.
Design URL: http://127.0.0.1:57175/api/projects/house-architecture-bim/raw/sidebar-workbench/index.html
Read the complete referenced bundle (not truncated), SIDEBAR_SPEC.md and REVIEW.md.
Run succeeded; the daemon omitted preview metadata, but the MCP artifact fetch and
live rendered browser entry both confirmed the completed files exist.

## Proposed panel hierarchy

| Default edge | Panel      | Responsibility                                                   |
| ------------ | ---------- | ---------------------------------------------------------------- |
| Left         | Model      | Plot, building, floors, elements, search and linked navigation   |
| Left         | Build      | Rooms, walls, openings, stairs, ramps and explicit tool modes    |
| Left         | Assets     | Furniture, materials, search, categories and favourites          |
| Left         | Views      | Plans, 3D and available sections; unavailable views identified   |
| Right        | Properties | Selection-specific instance/type fields and validation           |
| Right        | Inspect    | Relationships and schematic issues, without compliance claims    |
| Right        | Assistant  | Reviewed proposals; connection setup remains in Settings         |
| Bottom       | Issues     | Issue list and navigation to affected elements                   |
| Bottom       | Changes    | Existing command/history information; unsupported scope explicit |
| Bottom       | Commands   | Provider tabs with truthful connection and capability states     |

Model and Properties initially open. Each edge has one active panel; changing tabs
replaces its content. Settings remains a workspace-level destination. Claude,
OpenAI and OpenCode sessions depend on their existing MCP tickets and must not be
represented as live merely because the Commands panel exists.

## Package boundaries

| Package           | Internal modules                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------- |
| ui                | tokens, controls, fields, navigation, overlays, feedback                                 |
| panel-system      | contracts, frames, sections, layout, state, accessibility                                |
| editor-react      | store, selection, commands, preferences, service interfaces                              |
| project-browser   | tree, search, selection, linked navigation                                               |
| building-controls | plot, building, levels, circulation                                                      |
| properties-panel  | shell, registry, common, rooms, walls, openings, finishes, circulation                   |
| asset-library     | catalog, search, categories, favourites, cards, inventory, placement, finishes, surfaces |
| settings          | registry, navigation and existing functional sections                                    |
| workspace-shell   | composition, header, toolbar, status bar, shortcuts, layout                              |

Keep renderer entry/canvas integration in editor-ui initially. Preserve
project-model, editor-state and desktop-bridge. Do not create placeholder packages
or a generic utils package. Move a helper with its capability owner.

## Contracts and invariants

- Shell receives typed panel registrations; it does not import feature packages.
- Registrations define stable ID, label, icon, default edge and availability.
- One Redux store owns document commands, validation, revision and undo/redo.
- Selection has one workspace owner; no duplicate model in individual sidebars.
- Layout state is versioned and separate from document edits and history.
- Keep transient UI reset and project isolation when switching stable project IDs.
- Native operations use injected services; renderer packages cannot import Node,
  Electron or filesystem APIs. Expand existing import restrictions to new packages.
- Public exports and declared dependencies only; reject cycles and deep imports.
- Scope styles and share semantic theme tokens across light/dark appearances.
- Panel changes must preserve camera and avoid unnecessary scene reconstruction.
- Assets remain in ../assets; do not copy or redownload the source library.

## Work breakdown

Create small linked implementation tickets only after the design is complete and
rendered review is recorded. Each child needs entry/exit criteria and test evidence.

| Slice | Work                                                    | Depends on       | Exit evidence                                     |
| ----- | ------------------------------------------------------- | ---------------- | ------------------------------------------------- |
| 01    | Design rails, panel hierarchy and interactions          | Reference review | Full bundle, working entry, rendered review       |
| 02    | Dependency/ownership inventory and boundary enforcement | 01               | Allowed graph; illegal imports/cycles rejected    |
| 03    | Shared theme tokens                                     | 02               | Both themes visually preserved                    |
| 04    | Basic controls                                          | 03               | Keyboard and disabled states preserved            |
| 05    | Fields and validation presentation                      | 04               | Accessible labels/errors; numeric input scenarios |
| 06    | Tabs, dialogs and feedback                              | 04               | Focus and dismissal scenarios                     |
| 07    | Panel contracts, frames and sections                    | 06               | Feature-independent public API                    |
| 08    | Typed hooks, selectors and services                     | 02               | One store; no imports back into editor-ui         |
| 09    | Shared selection ownership                              | 08               | Canvas/tree/inspector selection agrees            |
| 10    | Tree rendering and search                               | 07,09            | Filtering, floor scope and reveal work            |
| 11    | Plot controls                                           | 05,08            | Valid/invalid edits and save/reopen               |
| 12    | Building setup                                          | 11               | Existing setup retained without data loss         |
| 13    | Levels and basements                                    | 12               | Elevation/floor isolation and undo                |
| 14    | Circulation controls                                    | 13               | Source/target links and invalid-link rejection    |
| 15    | Inspector shell and section registry                    | 07,09            | Correct sections for selection/empty states       |
| 16    | Common properties                                       | 05,15            | Commit/cancel, validation and undo                |
| 17    | Rooms and walls                                         | 16               | Geometry/host relationships preserved             |
| 18    | Doors and windows                                       | 17               | Host, dimensions and invalid opening rejection    |
| 19    | Circulation properties and finishes                     | 14,16            | Interior/exterior distinction and persistence     |
| 20    | Catalog browsing and favourites                         | 04,08            | Search/category/availability and favourites       |
| 21    | Placement and finish bindings                           | 19,20            | Existing commands, undo and persistence           |
| 22    | Shared drawer/Settings asset surfaces                   | 21               | Both reuse one feature API                        |
| 23    | Settings navigation and registration                    | 06,08            | Tab selection and focus preserved                 |
| 24    | Functional settings sections in small groups            | 22,23            | Existing behaviours retained; services injected   |
| 25    | Rails, panel movement and layout controls               | 07,10,15,22,24   | Actual app integration and layout round-trip      |
| 26    | Integration and native acceptance                       | 25               | pnpm check and recorded real UI evidence          |

## Interaction acceptance scenarios

- Click active rail tab to hide; click another to switch; edges work independently.
- Pinned panels reserve space; temporary overlays dismiss without model changes.
- Resize by pointer and keyboard; enforce bounds and preserve usable canvas width.
- Move a panel to either edge through a header menu; no drag-only requirement.
- Hide/restore, focus canvas, reset layout and reopen retain documented behaviour.
- Corrupt/obsolete layout preferences recover safely without changing project data.
- Switch Model/Build/Assets while a room is selected; Properties keeps selection.
- Select sofa/door/room from canvas/tree; sections update without stale field edits.
- Empty selection, deleted element, reviewer mode and stale mutation are handled.
- Escape closes temporary UI/restores focus and cancels active gestures as specified.
- Narrow 1024px and desktop 1440px layouts preserve accessible controls and canvas.
- Light/dark, keyboard navigation, menus and visible focus are reviewed in rendering.
- Changes stay in their project through switch, save/reopen and undo/redo.
- Unavailable providers/tools display explicit state; no fabricated successful calls.

## Implementation exit criteria

- All moved features are wired into the existing product; no separate demo route.
- Every handwritten file <=200 lines; function <=50 lines, <=10 statements,
  complexity <=9; existing nesting/parameter limits and zero-warning lint retained.
- pnpm check passes; targeted behavioural tests cover the contracts above.
- Record browser and native Electron checks separately, including limitations.
- Profile a documented model before/after performance-sensitive changes; record
  interaction/frame timing and memory rather than claiming unmeasured improvement.
- Preserve camera, GPU lifecycle, project persistence, command guards and assets.

## Evidence

See [implementation verification](../sidebar-extraction-verification.md),
[research and ownership](../sidebar-architecture.md),
[file migration map](../sidebar-file-ownership.md), and
[26 linked micro tickets](sidebar/README.md).

Nine capability packages and the real icon-led workspace are integrated. Strict
checks and 188 automated tests pass. Actual browser editing, placement, pointer
movement, undo, layout persistence, themes, narrow overlays and all Settings tabs
were exercised. Native Electron rails, selection, assets and 3D received smoke checks.
Broader native/screen-reader acceptance remains explicitly recorded as pending.

Preserved all 491 asset hashes. Provider sessions, standalone walls and section
generation remain their existing separate feature scope; no demo model replaces
production commands. Keep future tickets scoped to the remaining verification or
feature gaps rather than repeating this extraction.
