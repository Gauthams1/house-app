# Today — delivery planning and commits

## 2026-12-30 — Screen audit and redesign (completed)

- Audit, fixes, evidence and limits: [screen audit](../screen-audit/AUDIT.md). On master since 30 December.
  31 December: first 3D sooner; version, days and scroll bars right. 1 January 2027: sample renamed; what the Mac app lacked (menu, window, names, panels, Render settings) is in, see desktop/VERIFICATION.md.
- Done: defect slice; plan drawing; isometric model; tokens, type, icons, controls; app bar; Projects page; exported sheet; Settings; workspace frame; plan editing; side panels; 3D; Build, Library and placing; saving review; Astra's review of the finished pages; desktop app; app icon, README. Direction from Astra + Claude, built by slice: [design](../screen-audit/DESIGN.md).

## 2026-12-15 — Realistic residential assets

- Scene meshes own built-ins, opening profiles, wall alignment, skirting, palms and car geometry.
- Decoded templates retain geometry until eviction and final release. Imported maps follow scene filtering limits.
- Evidence and limitations in [asset review](../asset-review.md). Preserve the 491 source hashes.
- 2 January 2027: the catalog has three cars, by the user's choice: Honda ZR-V, Toyota Land Cruiser and Camry, all CC BY 4.0 from Sketchfab and credited in About and the README. `retired-assets.ts` maps older car ids to them. Badges were cut out. Sizes are the real ones, also in older projects (`car-size.ts`). CONTRIBUTING now also allows CC BY 4.0 with credit, and still no brand logos.

## 2026-10-25 — B13 monorepo enforcement (completed)

- B13.1: recursive package/app measurements, bounded legacy directory caps and
  reviewed package baselines; one 40-line fragmentation rule, no blanket UI/scene skip.
- B13.2: move only measured cohesive root subdomains; preserve public package APIs.
- B13.3: desktop-bridge/settings contract tests and actual native plan/3D/settings
  review. Commit each work item after full checks; retain exact acceptance limits.
- Initial roots: editor-ui 86 direct source files; project-model 61. Package source
  counts: editor-ui 132, project-model 81, ui 140; counts exclude .test.ts/.test.tsx.
- Evidence: docs/monorepo/B13.md. Preserve assets and current source; no new UI flow.

## 2026-10-24 — Delivery plan and commit checkpoints (completed)

- User requests grouped remaining tickets and a commit after each verified slice.
- Plan: 14 JSON batches, 57 active tickets with unique ownership, 47 scoped commit
  checkpoints; prerequisites, entry/exit checks and deferred provider lane explicit.
- Commit current work as package ownership, canvas controls, JSON developer tools,
  Home design, then the delivery schedule. Preserve all staged/unstaged source.
- Verify each staged implementation tree in a separate checkout; final pnpm check,
  plan coverage/cycle/completion tests and clean Git status. No remote push.
- Map: docs/plan.md, docs/delivery/, tooling/delivery and AGENTS.md commit policy.
- Committed implementation checkpoints: 8203c8a (ownership), 953d3b5 (canvas),
  8999c62 (developer/JSON), 8b827d3 (Home); each staged tree independently passed
  pnpm check. The delivery plan adds six governance regression tests.
- Dependencies satisfied for B13/B01/B09/B10; actual entry checks still required.
  Default next: B13. Detailed commit evidence: docs/delivery/COMMITS.md.
- Final pnpm check passed: 104 test files / 381 tests, format/lint/types/builds;
  pnpm plan:check passed. Remaining implementation has not been marked completed.

## 2026-10-24 — Home project library design (completed)

- Goal: improve Home heading/actions, project search, previews, card hierarchy,
  metadata, secondary actions and empty states using the current shared UI.
- OpenDesign remains waived by the user's current direction. Existing Home read
  and visually reviewed in the actual browser before changes.
- Nodes: editor-ui HomePage/HomeActions/ProjectGrid/ProjectCard/ProjectCardActions,
  home presentation components/styles and compact PlanSnapshot presentation.
- Verify: browser and actual Electron light/dark + narrow/wide, search/empty,
  open/create, deletion cancel/Trash/restore, keyboard menus; pnpm check.
- Preserve project data, source assets and all existing user edits.
- Delivered: responsive project cards, quieter real previews/current badge, compact
  metadata/date, search/empty state, project actions menu, clear primary actions.
- Evidence: pnpm check passed (103 files / 375 tests), browser light/dark/CSS900,
  create/open/search/cancel/Trash/restore and keyboard focus, actual Electron Home
  menu/cancel smoke. See docs/home/VERIFICATION.md for exact limits.

## 2026-10-24 — Developer settings (completed)

- User explicitly waived OpenDesign for this slice; use current Settings/UI design.
- Goal: persisted Developer mode, gated Tickets and UI Components tabs, canonical
  validated JSON tickets and local manual verification/export, actual shared UI demos.
- Nodes: project-model preferences, settings registry/navigation/developer modules,
  ui public components, editor-ui application navigation, docs/tickets migration.
- Verify: migration integrity/catalog validation, gating + MCP route behavior,
  local verification persistence/errors, real browser interactions in both themes,
  full pnpm check. No shell/test runner exposed through the renderer.
- Delivered: 107 losslessly migrated JSON records; 57 active records by default;
  local acceptance notes/export; 32 shared UI families with real isolated examples.
- Evidence: pnpm check green (103 files / 375 tests), migration SHA validation,
  browser all-family renders/persistence/failure recovery, actual Electron renderer
  gating/notes/reload/component interaction. See docs/developer/VERIFICATION.md.
- Limits: no VoiceOver, packaged release or native process-restart certification;
  remaining suggested developer tabs were not added as placeholders.

## 2026-10-24 — Remaining-ticket audit (completed)

- Goal: reconcile every existing ticket with current source, tests and recorded
  acceptance; distinguish unfinished implementation from duplicate or stale work.
- Nodes: project-model, editor-state/react, scene, feature packages, editor-ui,
  desktop-bridge, apps/desktop and tooling; read only ticket-referenced paths.
- Output: docs/ticket-audit-2026-10-24.md with disposition and evidence per ticket.
- Verify: current automated quality gates, source-to-exit comparisons and evidence
  review. Historical native/browser evidence is not a new acceptance run.
- Preserve all current changes, assets and ticket files; restore no deleted tickets.
- Result: 107 tickets reconciled: 20 keep/narrow, 37 acceptance, 43 retire from
  separate scheduling, 4 parent indexes, 3 optional provider-session deferrals.
- Evidence: pnpm check passed (99 files / 363 tests); 491 asset hashes match.
  Budget-gate probes reproduced unchecked grandfathered growth/deep directories.
  Full findings and source references are in docs/ticket-audit-2026-10-24.md.
- Limits: no fresh native/browser/VoiceOver/vendor-client/GPU acceptance; no ticket
  deletions or claims that all historical exit scenarios passed.

## Session 4 — SPLIT01 slices 2–6 (completed)

- Slice 2: settings UI (36 files) moved to @house/settings/src/ui; adapters
  stayed in editor-ui; service contract extended (checkpoints, clearRecovery,
  download, projects, subscribeProjects, projectId); panels consume
  useSettingsServices; CSS routed through @house/settings/styles.css; layers
  extended (desktop-bridge, asset-library) without cycles.
- Slice 3: 30 micro section-config files merged into two registry modules;
  settings 78→52 src files, avg 47 LOC/file.
- Slice 4: scene split meshes/ + surfaces/ + runtime root; 42 files import-
  rewritten; subdir budget <=60 everywhere.
- Slice 5: settings registry integrity tests; fixed real drift found
  (appearance + connections empty fields entries missing).
- Slice 6: tooling/check-budget.mjs in lint chain (<=60 direct files/dir,
  over-fragmentation rule); explicit allowlist ui+scene; grandfathered open
  debts: editor-ui root 86, project-model root 61 direct files.
- Verify: full pnpm check green; 99 test files / 363 tests pass; builds green.
- Limits: native + visual sweeps pending after three restructures.

## Session 1 — modifier-gated drag + shortcuts (completed)

- Goal: plain drag navigates; ⌘/Ctrl+drag moves elements, 2D + 3D; floor nav +
  fit keys; 2D pan/wheel-zoom slice.
- Landed: ⌘-gated element drag (drag-session, plan-drag-handlers); ⌘[/⌘] floor
  change (useEditorShortcuts); F fit both views (useViewKey hook); 2D pan state
  - non-passive wheel zoom (plan-bounds Pan, usePlanFrame, usePlanPanWheel,
    Canvas/PlanDrawing wiring); hint strings (ThreeCanvas, usePlanDrag, settings
    keyboard group).
- Verify: lint, tsc, prettier green; vitest 38 files / 122 tests pass.
- Limits: full pnpm check (build) not run; native app pointer sweep not run;
  wheel zooms around view center (cursor-anchored zoom not implemented);
  space/middle-drag pan not implemented; ⌘-drag edge cases on 3D during
  in-flight gesture untested in app.

## Session 3 — SPLIT01 slice 1: extract @house/scene (completed)

- `git mv` editor-ui/src/three (99 files) + gesture-model into packages/scene/src;
  BuildingView type now owned by scene (views.ts), re-exported by
  BuildingViewControls; scene public index only, no deep imports; boundaries
  layers + editor-ui deps + tsconfig paths extended.
- editor-ui: 235→160 src files (9966→7041 LOC); scene: 77 src / 2940 LOC.
- Verify: lint, tsc, prettier clean; vitest 98 files / 359 tests pass; full
  pnpm check green including vite build.
- Limits: visual/native 3D sweep not run; slices 2–6 still open (settings move,
  boilerplate merge, budget gate).

## Session 2 — package balance audit + SPLIT01 ticket (completed)

- Measured audit recorded in docs/tickets/SPLIT01-package-balance-audit.json:
  per-file/function gates pass; concentration risk = editor-ui (235 files,
  9966 LOC, three/ = 99), settings over-fragmented (44 files, 694 LOC).
- Thresholds defined: dir >60 files split; pkg >2000 LOC + >80 files promote
  subdomain; <40 avg LOC merge; split requires clean dependency edge.
- Six slices: scene package extraction first; settings UI move second;
  budget gate in tooling later; asset-data shards + ui/primitives deferred
  explicitly.

## Previous — clean Git baseline

First source commit in the existing Git repository; no remote push. Excluded
dependencies, builds, secrets, logs and the raw parent asset archive; kept bundled
runtime assets (hashes pinned) and four legacy MCP fixtures. No credential matches.

### 25 October — B13 continuation

B13 complete: d274794 (budgets), eaa999f (ownership), 10fe094 (contracts). Roots
55/51, 36 contract cases, 109 files / 426 tests; native legacy plan/3D/settings seen
in both themes (dark contrast issues retained). Evidence: docs/monorepo/B13.md.
SPLIT01 completed; 56 active tickets remain. Default next batch: B01.

## 2026-10-25 — Home brand and identity refinement (completed)

User-directed (no OpenDesign, no agents): original roof/doorway mark, then a courtyard/H
plan mark with outlined Baskerville wordmark and clay/limestone/charcoal palette,
informed by Norm Architects, The Modern House and Goodside/Follow. Home name in app,
dialogs, MCP copy and packaging; package/tool/IPC IDs and .house files unchanged.
Verified: 430 tests; packaged Home.app and ICNS, both themes, 800px header, strict
codesign. Evidence: docs/branding/Home.md.

## 2026-11-13 — OpenDesign resync and B01 (in progress)

OpenDesign resync: house-architecture-bim/resync-2026-11/ (run bf1a8e1f, bundle read and
rendered). MCP then dropped; user directed B01 without a new design run (docs/authoring/B01.md).
B01.1 4b3a9f0 rejected edits; B01.2 b2b4e09 per-project floor/view memory; B01.3 a8fe00c
native Electron acceptance. 462 tests. Limits: VoiceOver not run, CDP-injected input,
four-level fixture not the 66-element house. UX02/HB04/B01 open; dependent batches gated.
Native harness: pnpm acceptance:native (tooling/acceptance, docs/acceptance/NATIVE.md), 6 scenarios / 65 checks;
it found and 08b704b fixed a 3D remount-on-select bug that cancelled the first drag.

## 2026-11-14 — AI surface uplift (completed, B09 still planned)

User: multi-agent pass to make "the AI" better. No in-app LLM exists, so AI = external
agents driving the model over MCP. Five read-only expert audits (tool design, architect,
security, UI/UX, eval), parallel implementers in git worktrees with disjoint file
ownership, cherry-picked in; the combined pnpm check caught two cross-slice bugs (b566476).
Not B09: durable receipts, per-client credentials and commit-time revocation stay planned.
Read: 8dfab52 622ca8e 1209f34. Write: c1af593 49300bb 25f1771. Hardening: dcd8915
1fe1b4b e013a14. UI: f0cbd1b 3239e0b 0c5cf94. Briefs ae6d014. Integration: 7dff4e9
b087864 beec205 b566476. Eval: ff23a58 e824f43 c5912d9 e5eebc7 (native MCP scenario ran, 7 scenarios / 82
checks; live LLM path unrun, no API key or SDK). Tests 473 -> 835. Evidence: docs/mcp/ai-*.md.
OpenDesign MCP was down: new flows exist only as briefs (docs/mcp/design-briefs/), design not run.
Open: UI drag/place still escapes the plot, write-channel wedge after 5 s ack, house_history
can undo user edits, no audit log or per-client identity, VoiceOver/native Connections unrun.
