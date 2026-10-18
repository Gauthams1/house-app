# SHELL01-04 — Basic controls

Status: Extracted and integrated; verified scope recorded in the evidence report.
Parent: [SHELL01](../SHELL01-modular-tool-window-workspace.md).

## Entry criteria

- Dependencies: 03; preserve the existing project/asset baseline.
- Follow the reviewed sidebar-workbench design and parent package contracts.
- Keep each change within the shared strict lint limits.

## Exit criteria

- Keyboard and disabled states preserved.
- The feature is wired to the existing product through public package APIs.
- Record automated, browser and native evidence separately; disclose remaining scope.

## Test scenario

Tab through icon controls. Each exposes a distinct accessible name, visible focus and a tooltip; decorative SVG stays hidden from assistive technology.

## Evidence

See [extraction verification](../../sidebar-extraction-verification.md). Implementation
and native acceptance are separate; do not infer completion from this ticket's existence.
