# Component-wide BIM architecture: coding-agent handoff

Repository: /Users/gauthams/Work/Work/house/house-app.
Read AGENTS.md, ARCHITECTURE.md, VERIFICATION.md, CONNECTIONS.md and remaining
relationships tickets before changing code. Preserve current changes and ../assets.
No screen sharing. Do not restore tickets deleted by the user as completed.

## Current state

REL01: explicit origin/top attachments, local placement, iterative evaluation,
revision-guarded commands, safe deletion, undo/persistence and typed MCP reads exist.
REL02 foundation: explicit rectangular wall components, room boundary references,
wall-hosted openings, exact-coincident migration, shared-wall movement, projections
and quantities exist. This is additive v1, not the complete target topology model.
REL02a–c and REL03–05 remain open against their full exit criteria.
Connections: manual Claude Code/Codex/OpenCode setup, native HTTP diagnostics,
historical initialize metadata, runtime tools, edit grants and copyable prompts exist.
Vendor account sessions and native UI acceptance require separate evidence.

## Implementation order

### 1. Complete wall topology and migration (REL02a–c)

Start from the reviewed wall-topology OpenDesign artifact/spec. Introduce stable
junction/surface identities and explicit directed boundary loops without replacing
the authoritative Redux document with a mutable renderer graph. Preserve every
stable element ID and distinguish space containment from physical wall ownership.

Finish a versioned migration-copy workflow: source identity/checksum/revision,
old-to-new ID mappings, ambiguity report and original project preserved. Resolve
partial edges and near-coincident disagreements explicitly; never silently snap or
infer intended geometry from labels. Keep a legacy adapter while migrating files.

Implement explicit split/merge/junction operations and wall-hosted opening decisions.
Stage proposed values and before/after ghost geometry; retain the draft on Preview.
One Apply commits all room, wall, junction, opening, finish and quantity changes.
Reject collapsed/self-intersecting boundaries and contradictory constraints. Keep
opposite face finishes independent. Dependent deletion requires explicit resolution.

Exit evidence: migration original/copy roundtrip, shared partition drag, split/merge
with door/window, boundary collapse rollback, cancellation, stale/reviewer rejection,
Undo/Redo, copied levels, MCP preview/apply/read, 2D/3D, both themes and native reopen.

### 2. Slabs, penetrations and circulation assemblies (REL03)

Design/review the new flow in OpenDesign before tickets/UI. Give slabs their own
identity, footprint, base/top datum and hosted penetration references. Stairs/ramps
retain source/target levels and acquire explicit flights, landings and guards.

Level elevation/height changes must update dependent geometry atomically or expose
conflicts. Floor openings must cut the correct slab once. Headroom/clearance findings
are schematic geometry checks, never regulatory certification. Avoid duplicate room
slabs when several spaces share one physical floor plate.

Exit evidence: basement→ground→two upper levels, stair/landing assembly edits,
ramp transitions, slab-host deletion, penetration conflicts, level copy/reassignment,
full Undo/MCP/save/reopen and renderer resource ownership.

### 3. Roof and site geometry (REL04)

Design/review roof plane, solar anchoring, terrain and ramp/excavation edits first.
Use explicit planes/edges and terrain samples with normals. Store solar placement in
a roof-face frame. Boundary/gate and landscape hosts require typed relationships;
attachments alone do not prove installation, clearance or terrain intersection.

Recompute affected dependencies after slope, surface, excavation or host replacement.
Report contradictions instead of leaving intersecting isolated fixtures. Preserve
flat-site legacy projects. Bound terrain/mesh/asset work to visible dirty regions.

Exit evidence: changed roof slope moves hosted panels, terrain changes update site
objects, basement ramp meets grade, excavation/retaining conflicts, gate clearance,
rehosting/deletion, floor isolation, Undo/MCP/persistence and measured scene costs.

### 4. Assemblies, face finishes and installation constraints (REL05)

Design/review layered assemblies, per-face finishing, cabinet runs, service ports
and optional alignment/clearance constraints. Keep type/catalog data separate from
instance geometry and distinguish physical membership, support, connection and
placement relationships. Reuse the preserved local asset catalog.

Quantities derive from the same topology and layer/face data as rendering. Service
connections use typed ports and explicit disconnection rules. Implement only declared
constraint types; detect cycles/conflicts and return actionable affected IDs. Avoid
an opaque general solver or order-dependent mutation chain.

Exit evidence: opposite shared-wall finishes, layered quantity changes, assembly
replacement, cabinet/appliance fit, service disconnection, constraint failure rollback,
copying, Undo/MCP/save and malformed import rejection.

## Cross-cutting completion contract

Every slice requires model/schema validation, pure commands, Redux revision/role
checks, UI preview/error handling, renderer projection, persistence and MCP coverage.
MCP and mouse/Properties edits use the same evaluator. No direct scene mutations are
saved as model truth. Reference IDs are remapped coherently during copy/import.

Discover actual tools with tools/list; use current house_* names. Check projectId
and revision before commands. Preview first, then use the user-enabled edit grant
and idempotent proposal Apply. Stop/project switch revokes uncommitted proposals.
House MCP changes house documents; repository file tools implement application code.

Keep files ≤200 lines, functions ≤50 lines, statements ≤10 and complexity ≤9,
with the remaining AGENTS.md limits. No lint disables or placeholder packages.
Run pnpm check. Record exact test counts, environments, failed/untested scenarios
and known limits. Never mark a full ticket done from schema or unit tests alone.

Use the existing 25-cent villa brief as an acceptance scenario without replacing
user projects: three above-ground floors, basement, correctly connected circulation,
arranged interiors, vehicles, exterior finishes and glazed top floor. Add regression
fixtures for shared walls, a sloped roof/site and a multi-space slab with penetrations.
Compare complete original and migrated models in 2D/3D on every level.

Profile model size, CPU interaction time, scene updates and resource lifetime before
optimizing. Keep caches/history bounded and dispose GPU resources. A successful CPU
benchmark or schematic visual does not establish GPU optimization or construction
readiness. Publish evidence, not a numerical architecture rating without acceptance.
