# HB31 — Native four-level end-to-end acceptance

Status: open — native end-to-end acceptance pending.
Priority: P1. Dependencies: HB03, HB09, HB10, HB17, HB21, HB23, HB27, HB28, HB29, HB30.

## Design reference

OpenDesign house-architecture-bim, building-design/index.html and scenarios.html.
Completion run: 839eab04-cdc9-48ca-996b-03ac1c3caaa0. Read HANDOFF.md and the rendered
workflow before implementation. Do not restore deleted completed tickets.

## Entry criteria

Design interaction and error state reviewed. Dependency exits verified. Existing
file/asset baseline available; current strict check passes. Record any design gap
before coding; do not invent an unsupported geometry or compliance claim.

## Scope

Execute the full create/edit/undo/save/restart journey in Electron and browser; record actual results and preserve original asset baseline.

## Exit criteria

The feature works through model, validated Redux command, UI and complete-document
persistence. All scenarios below have actual results and evidence. One mutation
has one undo entry; rejected/stale/reviewer mutations create none. Preserve asset
hashes. Shared lint limits hold: 200 lines/file, 50/function, 10 statements/function,
complexity below 10; no disables or warnings. Run pnpm check. Verify relevant native
and browser paths separately; leave the ticket open for unverified release paths.

## Test scenarios

1. Create plot, basement and two floors; furnish, apply facade, window, stair and ramp; save/restart identical.
2. Run destructive-level cancellation, stale drag, invalid window and recovery cases.
3. Native pointer, GPU and picker evidence recorded separately; all 491 hashes unchanged.
4. Save/reopen this ticket's data; assert SI values, identifiers and relationships.
5. Exercise keyboard/light/dark and invalid input; record actual expected/observed behavior.

Acceptance matrix IDs: DOC-01,DOC-03,ASSET-01,VIEW-03. See ../../building-acceptance-matrix.md.

## Evidence and handoff

Implementation: building-mcp.integration.test.ts; project-storage.test.ts; browser/native QA.

Verification: strict check passes with 137 tests across 36 files. See
[implementation evidence](../../building-implementation-verification.md) for
coverage boundaries and browser/native observations. Automated suites exercise
model validation, whole-document commands, persistence and actual Three geometry.
This does not mean every manual scenario above has passed.

Remaining acceptance: Release gate remains open: native pointer, GPU, file pickers and identical save/restart need end-to-end evidence.
