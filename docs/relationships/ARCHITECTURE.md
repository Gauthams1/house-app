# Building relationships implementation architecture

17 October 2026. Applies to existing projects, editor commands, native IPC and MCP.
The target is the component-wide architecture discussed with the user, not only walls.

## Authoritative data

Keep stable element IDs and existing SI geometry. Introduce explicit attachment
records on instances, separate from room membership, opening hosting and circulation.
A host reference uses an element ID, a local planar position, vertical offset and
relative rotation. World placement is an evaluated projection. Keep cached world
coordinates for legacy rendering and validate them against their attachment.

Acyclic attachment chains only. Reject self/missing hosts, cross-level attachments,
conflicting opening/void/circulation hosting and inconsistent site/building anchors.
Resolve dependencies iteratively to avoid unbounded recursion on imported documents.
Model boundaries must reject inconsistent cached placement, not silently repair it.

Attach/rehost preserves current world placement by default; explicit local coordinates
are available. Detach keeps current world placement. Editing a host updates descendants.
Editing an attached instance rebases its local placement. Deleting a host is blocked
until direct dependents are detached/rehosted. Batches can detach and delete atomically.
Level-copy remaps internal attachment IDs. Level deletion must reject dangling hosts.

## Existing behavior to preserve

Version-1 files without attachment records retain their existing semantics. Existing
room-based opening hosting, room furniture transforms, level references, circulation
checks, asset IDs and rendering remain supported. New explicit attachments take
precedence over legacy room-follow transforms; membership is not a second transform.
No opportunistic automatic attachment based on proximity or names.

## Component coverage and stages

1. General attachment placement for existing physical components and furniture:
   roof/solar, balcony/guard, boundary/gate, slab/light and cabinet/component examples.
   Existing room-edge openings and level circulation remain distinct relationships.
2. Independent wall entities, wall joins, explicit space boundaries and migration.
3. Independent slabs, hosted penetrations, stair/landing assemblies and level rules.
4. Roof planes, terrain/excavation and connected landscape geometry.
5. Layered construction, face finishes, service ports and richer constraint solving.

Stage 1 does not claim arbitrary wall-face topology or automatic fit/structural support.
An explicit local attachment is a placement relationship, not proof of installation
validity. Flat terrain and rectangular room limitations remain until later stages.

## Transaction and rendering contract

UI and MCP use the same command schema and pure command evaluator. Revision/role
checks, one undo per command/batch and storage validation remain mandatory. Failed
edits leave the document and history untouched. Read endpoints expose relationship
kinds and dependents rather than making an agent infer them from mesh positions.

Renderer consumes resolved coordinates and vertical offsets. Dependent coordinate
changes participate in existing scene keys. Camera and theme changes do not reevaluate
or mutate document relationships. No additional mutable scene graph is authoritative.

## Design gate

OpenDesign generation 7ac1d9b5-bd7e-4d2c-9ffc-c45ea9ecd453 commissioned for Relationships
properties, attach/detach, offsets, impact preview and errors. Review the finished
bundle and rendered artifact before implementation tickets and new UI.

## Current implementation boundary

REL01 attachments are implemented. REL02 now has an opt-in rectangular-wall foundation:
wall components, room.wallBindings, opening.hostWallId, pure migration/atomic moves,
file validation, UI impact preview, projections and quantities. This is additive v1
compatibility, not the proposed complete versioned topology graph. Junction IDs,
source-provenance migration, arbitrary topology, complete staged wall UX and REL03–05
remain explicit open work. See VERIFICATION.md and existing granular tickets; do not
close them from foundation tests alone.

Connections implementation and every runtime tool name: CONNECTIONS.md. The app exposes
client-specific manual setup and a source-code handoff. House MCP edits the active house
document only; source implementation requires repository access in the coding client.
