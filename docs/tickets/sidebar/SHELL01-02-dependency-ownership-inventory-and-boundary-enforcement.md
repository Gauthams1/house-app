# SHELL01-02 — Dependency/ownership inventory and boundary enforcement

Status: Extracted and integrated; verified scope recorded in the evidence report.
Parent: [SHELL01](../SHELL01-modular-tool-window-workspace.md).

## Entry criteria

- Dependencies: 01; preserve the existing project/asset baseline.
- Follow the reviewed sidebar-workbench design and parent package contracts.
- Keep each change within the shared strict lint limits.

## Exit criteria

- Allowed graph; illegal imports/cycles rejected.
- The feature is wired to the existing product through public package APIs.
- Record automated, browser and native evidence separately; disclose remaining scope.

## Test scenario

Run the dependency checker; confirm its tests reject an upward settings-to-app import and an indirect package cycle.

## Evidence

See [extraction verification](../../sidebar-extraction-verification.md). Implementation
and native acceptance are separate; do not infer completion from this ticket's existence.
