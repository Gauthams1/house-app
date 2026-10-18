# REL02a — Audited legacy-to-explicit topology migration

Status: rectangular foundation implemented; complete exit criteria remain open. Design: wall-topology/index.html, reviewed light/dark.
Entry: REL01 stable IDs, commands, JSON integrity; full TOPOLOGY-DESIGN.md read.
Dependencies: project schema versioning and physicalWalls inference audit.
Exit: independent stable wall/junction IDs and room boundary references in a new
versioned document. Explicit migration preview/copy; original file preserved.
Persist source checksum/revision, mappings and unresolved ambiguity diagnostics.
Reject unsupported angled/ambiguous geometry rather than silently snapping it.
Tests: coincident two-room edges → seven walls; partial shared edges and non-right
rotations produce explicit issues; 150 mm discrepancy blocked without resolution;
openings retain placement; no source mutation; save/reopen keeps every stable ID.

17 October implementation: opt-in exact rectangular migration, stable wall IDs,
room boundaries, hosted openings, atomic partition movement, projections, quantities
and shared command validation are present. Source provenance/versioned copy, explicit
junction entities, general split/merge and full staged/native acceptance remain open.
See docs/relationships/VERIFICATION.md. This ticket is not complete.
