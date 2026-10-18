# HB30 — Theme, keyboard and scenario acceptance

Status: implemented — acceptance remains open.
Priority: P1. Dependencies: HB25, HB26, HB24.

## Design reference

OpenDesign house-architecture-bim, building-design/index.html and scenarios.html.
Completion run: 839eab04-cdc9-48ca-996b-03ac1c3caaa0. Read HANDOFF.md and the rendered
workflow before implementation. Do not restore deleted completed tickets.

## Entry criteria

Design interaction and error state reviewed. Dependency exits verified. Existing
file/asset baseline available; current strict check passes. Record any design gap
before coding; do not invent an unsupported geometry or compliance claim.

## Scope

Translate all reviewed scenario/error/empty/loading states in both themes at 1280/1024; accessible controls and keyboard equivalent actions.

## Exit criteria

The feature works through model, validated Redux command, UI and complete-document
persistence. All scenarios below have actual results and evidence. One mutation
has one undo entry; rejected/stale/reviewer mutations create none. Preserve asset
hashes. Shared lint limits hold: 200 lines/file, 50/function, 10 statements/function,
complexity below 10; no disables or warnings. Run pnpm check. Verify relevant native
and browser paths separately; leave the ticket open for unverified release paths.

## Test scenarios

1. Complete setup/level/window/stair/ramp flows with keyboard.
2. Inspector/errors remain readable in both themes and widths.
3. Loading, WebGL fallback, recovery and reviewer states are distinct and actionable.
4. Save/reopen this ticket's data; assert SI values, identifiers and relationships.
5. Exercise keyboard/light/dark and invalid input; record actual expected/observed behavior.

Acceptance matrix IDs: UI-01,VIEW-03,CMD-02. See ../../building-acceptance-matrix.md.

## Evidence and handoff

Implementation: building.css; ConfirmationDialog.tsx; PlanCanvasControls.tsx.

Verification: strict check passes with 137 tests across 36 files. See
[implementation evidence](../../building-implementation-verification.md) for
coverage boundaries and browser/native observations. Automated suites exercise
model validation, whole-document commands, persistence and actual Three geometry.
This does not mean every manual scenario above has passed.

Remaining acceptance: Full light/dark, keyboard and 1024-width acceptance remains open.
