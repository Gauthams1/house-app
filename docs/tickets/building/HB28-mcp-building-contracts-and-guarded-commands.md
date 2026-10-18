# HB28 — MCP building contracts and guarded commands

Status: implemented — acceptance remains open.
Priority: P1. Dependencies: HB01, HB02, HB03.

## Design reference

OpenDesign house-architecture-bim, building-design/index.html and scenarios.html.
Completion run: 839eab04-cdc9-48ca-996b-03ac1c3caaa0. Read HANDOFF.md and the rendered
workflow before implementation. Do not restore deleted completed tickets.

## Entry criteria

Design interaction and error state reviewed. Dependency exits verified. Existing
file/asset baseline available; current strict check passes. Record any design gap
before coding; do not invent an unsupported geometry or compliance claim.

## Scope

Expose plot/level/object/circulation context and validated revision-bound commands through existing authenticated local MCP policy; explicit access controls.

## Exit criteria

The feature works through model, validated Redux command, UI and complete-document
persistence. All scenarios below have actual results and evidence. One mutation
has one undo entry; rejected/stale/reviewer mutations create none. Preserve asset
hashes. Shared lint limits hold: 200 lines/file, 50/function, 10 statements/function,
complexity below 10; no disables or warnings. Run pnpm check. Verify relevant native
and browser paths separately; leave the ticket open for unverified release paths.

## Test scenarios

1. Read returns complete building hierarchy and units.
2. Authorized add floor/window rejects bad hosts, stale revision and reviewer policy.
3. Unauthenticated/disabled access cannot mutate; no arbitrary filesystem asset path.
4. Save/reopen this ticket's data; assert SI values, identifiers and relationships.
5. Exercise keyboard/light/dark and invalid input; record actual expected/observed behavior.

Acceptance matrix IDs: CMD-02,DOC-01. See ../../building-acceptance-matrix.md.

## Evidence and handoff

Implementation: building-command-schema.ts; document-command-channel.ts; mcp-command-reply.ts.

Verification: strict check passes with 137 tests across 36 files. See
[implementation evidence](../../building-implementation-verification.md) for
coverage boundaries and browser/native observations. Automated suites exercise
model validation, whole-document commands, persistence and actual Three geometry.
This does not mean every manual scenario above has passed.

Remaining acceptance: Live Electron preload-to-MCP service acceptance remains open; HTTP-to-Redux test uses simulated delivery.
