# Page visibility audit — 18 October 2026

Implemented in shared React source and published to canonical OpenDesign index.html.
Design gate: commissioned MCP run dbc2453a-7d1e-4a6a-a072-0b3ea9a030ce succeeded; full dossier read and SVG composition visually reviewed before ticket and UI edits.

## Findings and repairs

| Finding                                            | Maintained source                                                   | Repair                                                                                        |
| -------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Side windows cover Plan/3D, floor and assets       | workspace-shell/src/layout/WorkspacePanels.tsx:24                   | Drawing toolbar gets its own shell row above windows.                                         |
| Both overlays obscure narrow canvas                | panel-system/src/layout/panel-metrics.ts:19                         | One effective compact dock; explicit activation switches sides. Configured sides return wide. |
| Requested widths consume drawing                   | panel-system/src/layout/panel-metrics.ts:7                          | Clamp compact dock and wide pair against 480px canvas budget at widths ≥900px.                |
| Long object names force 304px rows                 | project-browser/src/tree/TreeRows.tsx:25                            | ID/name grid; 120-character names wrap within 225px row.                                      |
| Resize strip covers property text                  | panel-system/src/layout/splitters.css:1                             | Scope range reset above generic input styling; handle 6px, correct side edge.                 |
| Selection/zoom/fit float under panels              | editor-ui/src/visibility.css:23                                     | Reserved wrapping action band with 44px primary targets.                                      |
| Render body pushes Close offscreen                 | editor-ui/src/render-studio/render-studio.css:108                   | Bounded side-by-side controls, fixed header and independently scrolling body.                 |
| Checkbox labels only 15.45px tall                  | editor-ui/src/visibility.css:111                                    | Whole label row ≥44px, 18px indicator.                                                        |
| Settings navigation scrolls entire page            | editor-ui/src/visibility.css:135                                    | Fixed viewport region, independent navigation and content scrolling.                          |
| Faint tabs / weak field outlines                   | ui/src/primitives/tabs/tabs-trigger.tsx:10; ui/src/tokens/theme.css | Full-opacity muted labels, semantic control outlines, selected ID uses foreground.            |
| Generic transition-all / reduced motion incomplete | ui primitives; editor-ui/src/styles.css:99                          | Explicit colour/border/shadow transitions; reduced motion disables transitions/animations.    |
| Sticky policy actions cover checks                 | editor-ui/src/visibility.css:126                                    | Actions follow list in normal flow; last tool label hit-tested.                               |

Paths in table are relative to packages/. Layout changes do not modify project schema, geometry or mutation permissions.

## Executed checks

- Strict pnpm check: formatting, 200/50/10/9 lint limits, boundaries, TypeScript, 342 tests across 93 files and production build pass. See check.txt. Final focus-mode rail repair additionally passed targeted ESLint, production build and browser pointer regression.
- Browser matrix: 900×650, 900×750, 1280×800, 1440×900 CSS pixels; Light, Dark, System-light and System-dark. All 15 Settings destinations visited in each combination (240 visits). See matrix/01.json–16.json.
- Every matrix case: toolbar/action button center and two inset hit tests pass; no horizontal page overflow; no oversized tree row; no visible checkbox row below 44px (subpixel tolerance). Settings page remains viewport-height.
- Compact drawing width: Model 500px; Properties 480px. Wide default: 576px at1280, 736px at1440. Widths at maximum: 480px drawing preserved at1280. Compact close leaves zero panels; wide return restores both configured docks.
- Right resize handle measured ~6px with its start ~2px outside panel left edge, rather than a 26px strip covering text.
- Real pointer actions: Model/Properties/Assets rail switching, Add assets while a different side is active, toolbar view changes, project open and delete-dialog Cancel.
- Real 120-character name edit: row grows to126px, width225px, scrollWidth=clientWidth224; Undo restores original name. The model allows120 characters; the design's hypothetical200-character fixture exceeds schema limits.
- Checkbox whitespace label click toggles once; keyboard Space toggles and restores. Tool permission label at list end remains clickable. Delete dialog focuses Cancel.
- Actual Three.js model renders; narrow Render remains alongside viewport. Texture scale keyboard change1.00→1.05 works; Close remains hit-testable; Reset is revealed by focus in local scroller.
- Native Electron production build, isolated profile: real CDP mouse input (no capture) verifies toolbar reachability, 500px canvas, opposite rails, Assets, Light/Dark, actual3D and Render Close. See native.json.
- Published OpenDesign preview smoke:900×650, one Model dock,500px canvas, no failed toolbar/action hit tests. All102 build resources verified byte-for-byte over HTTP; see http.json. Same code, not a separate mock UI.
- Browser-only visual review: actual light plan/Properties/tree, dark Home/Settings and real3D Render; commissioned composition reviewed separately. Native screenshots/screenshare were not used.

## Limits and follow-through

- This is a visibility repair, not a complete accessibility certification. VoiceOver, native OS file sheets, device-scale2 and125/200% text enlargement were not rerun; broad empty/loading/failure/read-only permutations from design dossier remain unexecuted.
- At900×650 the3D viewport is short (~198px before opening bottom results); Render stays usable through its own scroll. The dossier's240px minimum3D height with every pane expanded is not achieved. Closing bottom results, Render or using Focus canvas restores space. No false claim of full acceptance matrix completion.
- Below900px, desktop minimum panel widths can reduce the drawing below480px; full mobile authoring is outside this slice.
- Explicit unpinned wide windows remain temporary overlays. The persistent drawing toolbar stays reachable; Escape dismisses the overlay. Pinned/default layouts are the unobstructed mode tested exhaustively.
- Existing Vite warning for the deferred Three.js chunk >500KB remains. No GPU/performance improvement claimed; renderer algorithms/assets unchanged.
- Preserved source assets untouched. Native test used a disposable profile; user projects were not changed by test fixtures.
