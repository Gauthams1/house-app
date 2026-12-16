## What and why

<!-- One complete slice. Link the issue or ticket (for example `Closes #12` or `HEN08`). -->

## Changes

-

## How it was tested

- [ ] `pnpm check` passes locally
- [ ] Tests added or updated (model invariants, undo and redo, save and reopen, invalid input as relevant)
- [ ] Checked in the browser build
- [ ] Checked in the native Electron app, or stated here that it was not: <!-- -->

## UI changes

<!-- Screenshots of 2D and 3D in light and dark themes. Delete this section if there is no UI change. -->

## Building model checklist

- [ ] Document changes go through Redux commands (one gesture = one undo entry)
- [ ] Values are validated at the boundary they cross (model, file, IPC, MCP, storage)
- [ ] Units are metres with explicit elevations, and plot, building, level, space and opening stay separate
- [ ] No new lint disables, and no package budget raised without a measured review

## Performance and assets

<!-- For hot paths: model size, frame or interaction timing, memory. For new assets: source, license and sha256 entry. Delete if not applicable. -->
