# SHELL01-24 — Functional settings sections in small groups

Status: Extracted and integrated; verified scope recorded in the evidence report.
Parent: [SHELL01](../SHELL01-modular-tool-window-workspace.md).

## Entry criteria

- Dependencies: 22,23; preserve the existing project/asset baseline.
- Follow the reviewed sidebar-workbench design and parent package contracts.
- Keep each change within the shared strict lint limits.

## Exit criteria

- Existing behaviours retained; services injected.
- The feature is wired to the existing product through public package APIs.
- Record automated, browser and native evidence separately; disclose remaining scope.

## Test scenario

Exercise existing settings controls and service adapters. Connections must report native/browser limitations honestly; no fake provider session.

## Evidence

See [extraction verification](../../sidebar-extraction-verification.md). Implementation
and native acceptance are separate; do not infer completion from this ticket's existence.
