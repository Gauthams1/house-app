# House app rules

## Workflow

Map-first: read docs/map/INDEX.md (graph: nodes, edges, slices), then only slices
task needs. Update docs/map/today.md status as work progresses; evidence to docs/.
Read current app + OpenDesign artifact before feature change. Respect user edits.
Never recreate deleted completed tickets. New user flows: design in OpenDesign via
MCP first. Read full artifact bundle, await generation end, review render before
small tickets (entry criteria, deps, exit criteria, test scenarios). Vertical slice:
model + commands + UI + persistence + verification. Verified behavior ≠ remaining
scope; prototype ≠ completion. Generation status without entry screen or unfinished
work = incomplete. Continue from preserved files, verify delivered artifact.

## Quality

Lint limits: 200 file lines, 50 function lines (comments/blanks count), 10
statements, complexity 9, nesting 3, params 4, nested callbacks 2. No inline lint
disables. `pnpm check` passes. Focused modules; no placeholder packages; add
package only when slice needs it. ../assets intact; verify asset baseline after
asset work.

## Building model

Metres, explicit coords/elevations. Plot ≠ building ≠ level ≠ space ≠ hosted
opening ≠ circulation. Basements = negative elevations. No floor inference from
names; no unrelated copies as multi-floor. Rooms/hosted objects → levels; stairs +
ramps reference source/target. Interior ≠ exterior finishes. Validate geometry,
dimensions, ids, relationships at every mutation and file boundary. Legacy project
compat explicit. Schematic checks ≠ code/structural/accessibility approval.

## Commands + security

Redux commands for document mutations. One gesture = one undo entry; Escape
cancels; reject stale gestures + reviewer mutations. Save/reopen preserves whole
document (plot, levels, finishes, connections). Validate IPC/MCP/storage
boundaries. Renderer must not import Node/Electron/filesystem APIs. Native asset
access only via validated catalog ids.

## Optimization

Profile first. Record model size, frame/interaction timing, memory when touching
perf paths. Update dirty scene objects only. Camera/view changes separate from
document changes. Reuse geometry/materials where ownership allows; dispose GPU
resources; cancel stale async loads. Cache model decoding by catalog identity, no
re-download. No full scene rebuild for pointer movement; no loading every floor's
assets if only active floor visible. Bounded history + caches; selectors for
visible elements; explicit loading/error states. No speculative abstractions, no
refactors outside ticket. Batch independent reads/checks; rerun broad checks after
meaningful changes only.

## Verification + handoff

Test: model invariants, atomic commands, invalid inputs, undo/redo, save/reopen,
legacy files, floor isolation, cross-level links. Real pointer actions; inspect
2D/3D both themes. Honest native/browser coverage. Ticket keeps entry/exit
criteria + evidence. Untested native flow ≠ complete. Completed tickets stay
deleted; evidence in docs, never resurrect backlog.

## Delivery and commits

Use docs/plan.md and docs/delivery/plan.json to select coherent ticket batches.
Keep one primary live owner per active ticket and honor batch prerequisites/entry
criteria. Implement one complete work item, verify it, record evidence, then commit
immediately; do not accumulate a batch into one final commit. Run pnpm check before
implementation commits and appropriate validation for documentation-only commits.
Record commit IDs and evidence per batch. Close tickets only after their actual
exit criteria pass; missing native/provider/VoiceOver/signing proof stays open.
Completed/deleted tickets stay deleted; update live ownership instead of restoring
records to satisfy plan checks. Do not push unless requested.
