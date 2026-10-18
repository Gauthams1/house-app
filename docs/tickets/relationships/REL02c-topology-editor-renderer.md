# REL02c — Explicit wall editor, projections and acceptance

Status: rectangular foundation implemented; complete exit criteria remain open. Depends on REL02a/b and reviewed wall-topology flow.
Entry: validated migration and edit commands with persistence tests.
Exit: Model selection/Properties wall geometry and relationship panels, staged impact
and ghost, one atomic Apply, dependency-safe deletion report; 2D/3D and quantities
consume the same explicit walls without duplicate legacy edges. Retain nonmigrated
project renderer compatibility. No arbitrary polygon or structural solver claim.
Tests: real pointer edit, cancellation, host opening cuts, opposite face finishes,
view isolation, original vs migrated visual comparison, native save/reopen,
light/dark, browser/native MCP synchronization, measured resource/timing budgets.

17 October implementation: opt-in exact rectangular migration, stable wall IDs,
room boundaries, hosted openings, atomic partition movement, projections, quantities
and shared command validation are present. Source provenance/versioned copy, explicit
junction entities, general split/merge and full staged/native acceptance remain open.
See docs/relationships/VERIFICATION.md. This ticket is not complete.
