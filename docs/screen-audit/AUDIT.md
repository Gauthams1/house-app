# Screen audit — 30 December 2026

Scope: every reachable browser screen at master de969b4. 140 captures (Home, New project,
project menu, empty search, 17 Settings pages, 2D plan, 3D, 7 side panels, 3 bottom panels) at
1440×900 and 1024×700 in Light and Dark, plus selected elements, a four-level project, the Render
panel and Trash. Each capture ran axe and layout probes. Tests before any change: 184 files, 1001 pass.

Not covered: native Electron-only screens (Project files menu, unsaved-changes prompt, running MCP
server), VoiceOver, New house and level-delete dialogs. Three simultaneous 3D scenes overloaded the
machine, so 3D results come from single-scene runs.

Severity: P1 blocks or misleads work, P2 slows every session, P3 polish.
Route: **fix** = defect in current UI, no design needed. **design** = OpenDesign run first.

## Design workspace

| ID  | Sev | Finding                                                                                                                           | Evidence / cause                                                                                              | Route  |
| --- | --- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------ |
| W01 | P1  | Room labels are unreadable in Dark: black text on a near-black plate                                                              | Measured 1.22:1, needs 4.5:1. `PlanRoomLabels` renders outside `.plan-element`, so its text never gets a fill | fix    |
| W02 | P1  | 3D opens cropped and off-centre until the user presses Fit                                                                        | `visibleBounds` reads meshes before parent matrices update, so every room is measured at the origin           | fix    |
| W03 | P1  | 3D viewport is crushed: 98px tall at 1024×700 with a bottom panel open, 298px of 900 at 1440×900                                  | Three stacked 3D toolbars plus two caption lines plus the shared chrome                                       | design |
| W04 | P2  | 208px of stacked header before the drawing; the plan gets 363px of 700 on a small window                                          | Navigation 58, project bar 52, layout bar 37, view bar 61; then control band 58, bottom tabs 39, footer 32    | design |
| W05 | P2  | "Adaptive Canvas + Precision BIM" occupies a full row and means nothing to an architect                                           | `LayoutToolbar`                                                                                               | design |
| W06 | P1  | Doors are nearly impossible to click in plan; the click selects the room below                                                    | Door path has no fill, so only its 2px stroke is a target                                                     | fix    |
| W07 | P2  | Selection is hard to see on timber floors                                                                                         | Dark green outline on brown, no fill change                                                                   | design |
| W08 | P2  | Dimension text shrinks to about 3px on large plots; room labels do not                                                            | `PlanDimensions` ignores the plan scale that `PlanRoomLabels` uses                                            | fix    |
| W09 | P2  | Overall depth has a dimension line but no value                                                                                   | `PlanDimensions` never draws the depth label                                                                  | fix    |
| W10 | P3  | Room name touches the top edge of its plate                                                                                       | Text top is 1.3 to 2.3px above the plate                                                                      | fix    |
| W11 | P2  | Gesture hint overlaps grid dots and truncates ("100 mm sn…")                                                                      | `.drag-status` has no background and a 70% cap                                                                | design |
| W12 | P3  | North arrow is tiny and drawn through the grid                                                                                    | 12px text inside the scaled drawing                                                                           | design |
| W13 | P2  | The same control appears twice: 2D/3D (toolbar, Views), floor (toolbar, Model), issues (Inspect, Issues)                          | Views panel holds nothing unique                                                                              | design |
| W14 | P2  | Model rows are 57px tall, so about 6 of 40 elements are visible; heading levels repeat ("Model / Project browser / House & plot") | `project-browser` base and precision CSS                                                                      | design |
| W15 | P2  | Build sections collide: buttons touch the next heading, disclosures touch the button above                                        | No vertical rhythm in `house-build-panel`                                                                     | design |
| W16 | P2  | Assets shows 1.3 of 132 entries; previews are one generic sofa icon; the button reads "Place LAND-TREE-001"                       | One-column cards; `AssetPreview` has no category icon                                                         | design |
| W17 | P2  | "Local ready only" checkbox sits above its own label                                                                              | Panel rule turns every `label` into a grid                                                                    | fix    |
| W18 | P2  | Properties is an empty 304px column whenever nothing is selected                                                                  | No project summary state                                                                                      | design |
| W19 | P3  | Assistant copy describes itself as "design concept" and "Scripted local preview"                                                  | Demo wording in the product                                                                                   | design |
| W20 | P2  | "Commands" contains assistant connection status, not commands                                                                     | Label does not match content                                                                                  | design |
| W21 | P3  | Status bar and 3D captions show internals ("0 undo snapshots", "HDR lighting · 736 × 298 px", "GLB")                              | `WorkspaceFooter`, `ThreeCanvas`, render status                                                               | design |
| W22 | P2  | No page heading; toolbars sit outside landmarks; `aria-label` on a role-less element                                              | axe: page-has-heading-one, region, aria-prohibited-attr (`.arrival-drawing`)                                  | fix    |
| W23 | P3  | Some Dark controls turn light grey: disclosures, Focus canvas, Reset layout                                                       | Shared control hover/fill token                                                                               | fix    |
| W24 | P1  | On a real house (Henderson Residence, 139 elements) room labels overlap and hide each other                                       | Every label sits at the room centre at full size; narrow rooms are 1.6 to 3.5 m wide                          | design |
| W25 | P2  | Trees, cacti and shrubs draw as rotated beige boxes over the drawing                                                              | `boxShape` is used for every furniture asset                                                                  | design |
| W26 | P2  | Site paving, canopy and slab outlines read as strongly as walls                                                                   | One stroke weight for every element kind                                                                      | design |
| W27 | P1  | Plan zoom stops at 120%, so a bathroom cannot be read or edited up close                                                          | `useCanvasZoom` clamped 60 to 120% and scaled a fixed frame                                                   | fix    |

## Home

| ID  | Sev | Finding                                                                                       | Evidence / cause                                           | Route  |
| --- | --- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ------ |
| H01 | P2  | Voice control cannot target "Continue": its accessible name is "Open Courtyard House"         | axe label-content-name-mismatch                            | fix    |
| H02 | P3  | Cards repeat themselves: floor name twice, "Residential project" on every card, 10px metadata | `ProjectCard`, `ProjectPreview`                            | design |
| H03 | P3  | "2 projects on this device" stays while a search matches none                                 | `ProjectGrid` status                                       | fix    |
| H04 | P3  | Dialogs close with a text button beside the title and leave uneven padding                    | `dialogs.css`                                              | design |
| H05 | P2  | Project previews lose their rooms: Henderson shows one empty rectangle                        | `PlanSnapshot` skipped `planOrder`, so slabs covered rooms | fix    |

## Settings

| ID  | Sev | Finding                                                                                                       | Evidence / cause                            | Route  |
| --- | --- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | ------ |
| S01 | P2  | Raw values shown as choices: `json`, `lazy`, `architect`, `m`, `z`, `canopy`                                  | `preferenceOption` returns the stored value | fix    |
| S02 | P2  | Navigation needs 17 rows of 44px, so System and Developer fall below the fold at 900px                        | `visibility.css`                            | design |
| S03 | P2  | Developer mode is the first setting on the first page                                                         | `settings-groups.ts`                        | design |
| S04 | P2  | Files & recovery: four unrelated actions, two button sizes, an unstyled file input, no primary action         | `ProjectFiles`, native input                | design |
| S05 | P2  | Every catalog row shows the same sofa drawing, including trees and cacti                                      | `SettingsAssetList` fallback SVG            | design |
| S06 | P2  | Assets page: label, search and filter touch each other                                                        | `settings-assets.css`                       | design |
| S07 | P3  | Drawing preview does not look like a sheet: small, off-centre, title block illegible                          | `drawing-preview`                           | design |
| S08 | P3  | Footer repeats the top navigation ("Home", "Return to Design") on every page                                  | `SettingsPage` footer                       | design |
| S09 | P3  | Titles repeat: "Appearance" under "Appearance", "Export format" under "Export format"                         | `settings-groups.ts`                        | design |
| S10 | P2  | Destructive actions look the same as safe ones ("Clear local recovery copies", "Reset workspace preferences") | `PrivacyPanel`                              | design |
| S11 | P2  | Disabled buttons are illegible                                                                                | 30% text alpha inside 50% opacity           | fix    |
| S12 | P2  | JSON preview cannot be scrolled by keyboard                                                                   | axe scrollable-region-focusable             | fix    |
| S13 | P3  | Selected ticket's secondary text fails contrast in Light                                                      | axe color-contrast                          | fix    |
| S14 | P3  | Developer pages flash an unpadded "Loading developer tools…" and the footer jumps                             | `Suspense` fallback                         | fix    |

## Fixed in the first slice

Checked in the running app in both themes, plus format, lint, types, 1012 tests and build.

| IDs                | Result                                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------- |
| W01, W08, W09, W10 | Dark label contrast 14.61:1 (was 1.22:1); dimensions hold 12 units at any plot size; depth shown                    |
| W02                | 3D opens framed for Courtyard House at 1440×900 and the four-level house at 1024×700                                |
| W06                | 5 of 5 doors select from a click inside the swing, both themes                                                      |
| W17, W23, S11      | Checkbox rows align; plain buttons no longer use browser grey; disabled text reads                                  |
| H01, H03, H05      | Button text matches its name; search reports matches; previews show rooms                                           |
| S01, S12, S13, S14 | Readable option names; keyboard-scrollable preview; contrast; padded loading text (its footer still jumps, see S08) |
| W22 (part)         | Plot and arrival drawings have a role. Page heading and landmarks came with the workspace bar                       |

Repeat sweep of 140 captures: serious axe findings 60 → 4. The remaining 4 are one cause: the
project menu's "Move to Trash" is announced as "Delete project". It moves with the Home slice
because native acceptance selects that name. Moderate findings (landmarks, heading) stay at 100.

## Second slice: plan drawing

The plan is now drawn from the model the way an architect draws it, and every redesign direction uses it.

| IDs      | Result                                                                                                                                                     |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| W24      | Names stand on clear floor and split into lines; a room too tight shows its mark and a key. Reference villa, Henderson and Courtyard read with no overlaps |
| W25      | 33 symbol rules cover the catalogue (4 flat items stay boxes), inside each real footprint and facing the same way as the 3D models. Plants are green       |
| W26      | Solid walls at true thickness, thin fixtures, dashed roof lines, faint site. Floors carry true-size timber, tile, paving, stone and lawn hatches           |
| W07, W12 | One red "live" colour for selection, plus weight and a name tag; north arrow and scale bar are drawn in screen pixels                                      |
| W27      | Zoom 25 to 1600% about the pointer, drawing fills the canvas at every size, F and Fit plot work                                                            |
| New      | Room-by-room dimensions on the north and west faces, then the overall size                                                                                 |

Measured in a development build at 1440×900 on the 175-element villa: pan, zoom and drag hold 60 frames
a second (median 16.7 ms, 95% under 18.6 ms; the first frame of a pan or drag takes 91 to 134 ms).
Browser checks: 44 doors, windows, stairs and objects select by click; plain drag never edits;
⌘-drag moves, Escape cancels, one undo restores; Enter and Shift+F10 work; both themes also in the
production build. Not run: native acceptance, VoiceOver.

Changed on purpose: floors show drawn hatches instead of photo textures, and Home previews show the
house without its garden.

## Fixed by the redesign

Evidence for each slice is in [EVIDENCE.md](EVIDENCE.md).

| IDs           | Result                                                                                                          |
| ------------- | --------------------------------------------------------------------------------------------------------------- |
| H01, H02, H04 | Projects are models with one line of facts each; "Move to Trash" is announced as that; dialogs share one frame  |
| S07           | The preview is the exported sheet itself: true scale, dimensions, room list and a title block that can be read  |
| S02 to S06    | 28 px navigation, developer mode in About, one main action per page, every library item has its own plan symbol |
| S08 to S10    | No footer, one title per page, and only what deletes or resets is red                                           |
| W04, W05, W13 | One 48 px bar instead of 208 px of headers; each control exists once; no line of product words                  |
| W20, W22      | Commands panel gone, history has its own list; page heading, main and labelled trays                            |
| W03, W21      | The 3D picture has 737 of 900 px, 537 of 700 on a small window; no internals in captions or a status bar        |
| W11           | The strip under the drawing holds the hint, never text over the drawing                                         |
| W15, W16      | Build is six tools, a grid of parts and folds; Library shows three columns, each item as its own plan drawing   |
| W14, W18, W19 | 28 px rows by room; facts of the floor when nothing is selected; the Assistant says what it does, no demo words |

## Sound already

Palette, typography, Home empty state and reversible Trash wording are consistent. No page scrolls
sideways at either size, no page errors were logged, and panels keep keyboard focus and Escape.

## Order of work

1. Defects marked **fix**: small, independently testable, no design decision.
2. OpenDesign runs: workspace (`briefs/workspace.md`), Home + Settings (`briefs/home-settings.md`).
   The user then released the current look, so `briefs/open-direction.md` replaces the "Keep" rules.
3. Review the rendered designs, then build one slice at a time: workspace bar and 3D controls,
   panels, Home, Settings. Each slice: tests, both themes, both sizes, `pnpm check`, commit.
