# SHELL01-26 — Integration and native acceptance

Status: Automated/browser verification passed; broader native matrix remains pending.
Parent: [SHELL01](../SHELL01-modular-tool-window-workspace.md).

## Entry criteria

- Dependencies: 25; preserve the existing project/asset baseline.
- Follow the reviewed sidebar-workbench design and parent package contracts.
- Keep each change within the shared strict lint limits.

## Exit criteria

- pnpm check and recorded real UI evidence.
- The feature is wired to the existing product through public package APIs.
- Record automated, browser and native evidence separately; disclose remaining scope.

## Test scenario

Run pnpm check; verify actual browser and Electron separately in both themes, including 2D/3D, project switching and save/reopen. Record untested scope.

## Evidence

See [extraction verification](../../sidebar-extraction-verification.md). Implementation
and native acceptance are separate; do not infer completion from this ticket's existence.
