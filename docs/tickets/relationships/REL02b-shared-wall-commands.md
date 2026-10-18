# REL02b — Atomic shared-wall and opening edits

Status: rectangular foundation implemented; complete exit criteria remain open. Depends on REL02a and reviewed wall-topology flow.
Entry: canonical walls/junctions/boundaries and migrated fixture.
Exit: move shared vertical/horizontal partition and preserve stable IDs; update adjacent
junctions, both rectangular spaces and wall-owned opening transforms atomically.
Reject collapsed spaces, invalid opening bounds/overlaps and stale/reviewer writes.
Block deletion while required boundaries/openings reference the wall. UI and MCP
use one pure evaluator and one transaction. Retain staged values after preview.
Tests: X=6→7 → changed room widths and both opening world anchors, untouched local
offsets; height/thickness conflicts; complete undo/redo; failing batch rollback;
MCP authenticated writes/read impact; document and revision unchanged on failure.

17 October implementation: opt-in exact rectangular migration, stable wall IDs,
room boundaries, hosted openings, atomic partition movement, projections, quantities
and shared command validation are present. Source provenance/versioned copy, explicit
junction entities, general split/merge and full staged/native acceptance remain open.
See docs/relationships/VERIFICATION.md. This ticket is not complete.
