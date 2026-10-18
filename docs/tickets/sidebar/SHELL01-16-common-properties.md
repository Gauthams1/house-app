# SHELL01-16 — Common properties

Status: Extracted and integrated; verified scope recorded in the evidence report.
Parent: [SHELL01](../SHELL01-modular-tool-window-workspace.md).

## Entry criteria

- Dependencies: 05,15; preserve the existing project/asset baseline.
- Follow the reviewed sidebar-workbench design and parent package contracts.
- Keep each change within the shared strict lint limits.

## Exit criteria

- Commit/cancel, validation and undo.
- The feature is wired to the existing product through public package APIs.
- Record automated, browser and native evidence separately; disclose remaining scope.

## Test scenario

Rename a room, change dimensions, reject invalid inputs and undo. Hide/reveal Properties without losing uncommitted field state.

## Evidence

See [extraction verification](../../sidebar-extraction-verification.md). Implementation
and native acceptance are separate; do not infer completion from this ticket's existence.
