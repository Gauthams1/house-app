# SHELL01-12 — Building setup

Status: Extracted and integrated; verified scope recorded in the evidence report.
Parent: [SHELL01](../SHELL01-modular-tool-window-workspace.md).

## Entry criteria

- Dependencies: 11; preserve the existing project/asset baseline.
- Follow the reviewed sidebar-workbench design and parent package contracts.
- Keep each change within the shared strict lint limits.

## Exit criteria

- Existing setup retained without data loss.
- The feature is wired to the existing product through public package APIs.
- Record automated, browser and native evidence separately; disclose remaining scope.

## Test scenario

Open New house in Build, cancel safely, then create a valid house in a test project. Another project must remain unchanged.

## Evidence

See [extraction verification](../../sidebar-extraction-verification.md). Implementation
and native acceptance are separate; do not infer completion from this ticket's existence.
