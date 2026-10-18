# REL02 — Independent walls and space boundaries

Status: partially implemented; complete exit criteria remain open. Depends on REL01 and a reviewed OpenDesign topology flow.
Entry: audit legacy shared-wall inference and capture migration fixtures.
Exit: stable wall IDs, joins, explicit space boundary loops and wall-hosted openings;
shared walls have two face finish references. Preserve current projects via versioned
migration with ambiguity report. New flows require design review before UI code.
Tests: adjacent/irregular spaces, wall split/merge, door spanning split, shared finishes,
move/resize conflicts, deletion, undo, MCP, save/reopen and legacy appearance comparison.

OpenDesign follow-up commissioned: f57a7341-fb3e-4e8d-9d7d-a843b4fe73c3.
Full linked bundle and specification read; exact migration and X=6→7 impact
preview visually reviewed in light/dark. Evidence: opendesign-topology-light.png and
opendesign-topology-dark.png. Ready for the granular REL02a–c implementation slices.
Review note: the prototype resets form values to committed values after Preview;
production must retain the staged draft while showing the proposed state.

17 October implementation: opt-in exact rectangular migration, stable wall IDs,
room boundaries, hosted openings, atomic partition movement, projections, quantities
and shared command validation are present. Source provenance/versioned copy, explicit
junction entities, general split/merge and full staged/native acceptance remain open.
See docs/relationships/VERIFICATION.md. This ticket is not complete.
