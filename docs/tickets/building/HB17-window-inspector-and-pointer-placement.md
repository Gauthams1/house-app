# HB17 — Window inspector and pointer placement

Status: implemented — acceptance remains open.
Priority: P1. Dependencies: HB15, HB16.

## Design reference

OpenDesign house-architecture-bim, building-design/index.html and scenarios.html.
Completion run: 839eab04-cdc9-48ca-996b-03ac1c3caaa0. Read HANDOFF.md and the rendered
workflow before implementation. Do not restore deleted completed tickets.

## Entry criteria

Design interaction and error state reviewed. Dependency exits verified. Existing
file/asset baseline available; current strict check passes. Record any design gap
before coding; do not invent an unsupported geometry or compliance claim.

## Scope

Design-aligned add-window command, host/wall selector, validated dimensions and drag along host wall; keyboard and cancel support.

## Exit criteria

The feature works through model, validated Redux command, UI and complete-document
persistence. All scenarios below have actual results and evidence. One mutation
has one undo entry; rejected/stale/reviewer mutations create none. Preserve asset
hashes. Shared lint limits hold: 200 lines/file, 50/function, 10 statements/function,
complexity below 10; no disables or warnings. Run pnpm check. Verify relevant native
and browser paths separately; leave the ticket open for unverified release paths.

## Test scenarios

1. Add window on selected floor/wall; inspector shows correct offsets.
2. Drag to wall edge clamps/rejects with precise feedback and one Undo.
3. Invalid size leaves model intact; reviewer cannot add or move window.
4. Save/reopen this ticket's data; assert SI values, identifiers and relationships.
5. Exercise keyboard/light/dark and invalid input; record actual expected/observed behavior.

Acceptance matrix IDs: OPEN-02,CMD-02. See ../../building-acceptance-matrix.md.

## Evidence and handoff

Implementation: OpeningFields.tsx; usePlanDrag.ts; spatial-edits.ts.

Verification: strict check passes with 137 tests across 36 files. See
[implementation evidence](../../building-implementation-verification.md) for
coverage boundaries and browser/native observations. Automated suites exercise
model validation, whole-document commands, persistence and actual Three geometry.
This does not mean every manual scenario above has passed.

Remaining acceptance: Native hosted-window dragging/Escape and keyboard placement remain open.
