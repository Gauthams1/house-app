# Relationship foundation verification — 17 October 2026

## Delivered scope

REL01 introduces explicit origin/top attachments for existing component and furniture
instances, separate from room membership, room-edge openings and level connectivity.
Local XY, vertical offset and relative rotation are stored and validated. Evaluated
world coordinates remain compatible with the existing plan/Three.js projections.
There is one authoritative Redux document and the existing command/history path.

Properties → Relationships provides typed current links, descendant IDs, host picker,
local values, keep-world attach/rehost, detach, impact preview, Cancel and atomic Apply.
Changing fields invalidates a prior preview; external revisions disable stale Apply.
Host deletion reports dependent IDs. Detach/rehost first; MCP can batch resolutions
and deletion atomically. Undo restores all affected geometry and attachment records.

Legacy project files without these additive fields remain unchanged. Existing schema
version stays 1; older builds with strict schemas cannot read new attachment fields.
No automatic migration, proximity attachment or replacement of existing villa data.

## Design authority

OpenDesign run 7ac1d9b5-bd7e-4d2c-9ffc-c45ea9ecd453 completed successfully without
unfinished work. Full linked relationships entry bundle and specification read.
Impact preview visually reviewed in light/dark; source retained in OPENDESIGN-SPEC.md.
The design fixture's store and proposed MCP aliases were not copied into production.
The app currently uses a textual impact preview; canvas ghost preview remains future.

## Automated coverage

Full pnpm check covers formatting, line limits, strict ESLint, types, tests and builds.
Relationship tests cover:

- Keep-world attach/rehost, direct child rebase, rotation, top offsets and height edits.
- Nested dependency resolution independent of element ordering; deep iterative chains.
- Missing/self/cyclic/cross-floor and conflicting site/building anchors.
- Dedicated opening/circulation hosts excluded; unknown top heights rejected.
- Cached world coordinates inconsistent with relationships rejected at file boundaries.
- Safe deletion, atomic detach/delete batch, full undo/redo, stale/reviewer guards.
- Copied floor host remapping and unchanged legacy JSON round-trip.
- Renderer consumes explicit vertical offset.
- MCP schema and typed read results; authenticated HTTP attachment write and blocked
  host deletion preserve revision/document on rejection. Existing security tests retained.

## Actual UI acceptance

Browser project: Relationships — acceptance, created through Home; existing villas
preserved. Placed BUILTIN-CABINET as F1 and attached to R01, keeping world position
3.5, 3.5. Preview did not change revision/history. Apply added one undo entry.
Moving R01 X from 2 to 3 moved F1 X from 3.5 to 4.5 exactly once; Undo restored both.
A real pointer drag of approximately 43 CSS px also moved the room by 1 m and its
cabinet by 1 m in a single undo entry. Blocked host deletion displayed F1 and retained
the room/cabinet. Detach preview/Apply removed the relationship; Undo restored it.
Browser reload/reopen preserved attached-to R01 and local 1.5,1.5,0 values.
A deliberate local Z of 0.6 m was applied and visually inspected in the actual 3D
interior; this is placement testing, not an installation design.

Native Electron: freshly built main/preload/renderer launched. Separate project
Relationships — native acceptance created through Home. Asset placed through native
library; host selected through native popup; Preview/Apply displayed attached-to R01
and one added undo entry. Undo removed the attachment; Redo restored it. Native
light appearance inspected. After a clean renderer reload, the saved attachment
was retained and native 3D interior rendered successfully. Native file-dialog save/reopen, exhaustive native error
flows and real external Claude/OpenAI sessions are not claimed by this evidence.

See evidence/ for OpenDesign, browser and native screenshots. These are actual app
captures, not renders supplied as fabricated acceptance evidence.

## Measured scope and limitations

1000-element attachment chain, 30 samples: evaluator p95 1.459 ms on this machine.
Heap-used delta about 5.43 MB across the measurement loop; includes temporary objects
and test overhead, is GC-dependent, and is not retained memory or GPU memory.
No general rendering/GPU performance improvement is claimed by this change.

Host frames support planar rotation and vertical offsets, not sloped surface normals,
wall-face/edge anchoring, automatic physical fitting or terrain sampling. General
attachment does not certify that a component is validly installed or supported.
Legacy rooms retain rectangular geometry and inferred walls. The later update below
adds opt-in explicit rectangular boundaries and wall-hosted openings. Stairs/ramps retain existing level links. Independent wall topology,
slab penetrations/assemblies, roofs/terrain, layered construction and service constraints
remain REL02–REL05. The component-wide 8–9/10 target has not been achieved.

Development-build caveat: rebuilding deletes old hashed renderer chunks. A window
opened before that build can fail when later loading 3D. Reload from View (⌥⌘R, only in
development builds) recovers the window; the current build and native 3D were then
verified. Do not rebuild underneath a native acceptance session and mistake old chunk
failures for model behavior. App-level lazy-load recovery remains a separate shell improvement.

Earlier REL01 gate: 287 tests / 78 files passed, including authenticated HTTP attachment
writes and blocked host deletion; types/lint/build pass. Large-bundle build warning
remains. Subsequent documentation edits do not change implementation behavior.

REL02 design handoff: OpenDesign run f57a7341-fb3e-4e8d-9d7d-a843b4fe73c3
succeeded without unfinished work. Full artifact/specification read; exact migration
and shared-wall move preview reviewed in both themes. See TOPOLOGY-DESIGN.md.
This was the design gate; the later implementation update below records its scope.

## Connections and rectangular topology update

Connections design run bcb29718-3d6d-491a-87b2-efcb3f7a7347 succeeded with an actual
connections-setup/index.html bundle. Read complete linked HTML/JS/CSS and spec.md;
reviewed generated light/dark and manual client setup before the implementation ticket.
Production uses actual house_* tools, endpoint and token, not the prototype’s names.

Settings → Connections now has six ordered steps, Claude Code/Codex/OpenCode choices,
masked credentials, copy/manual fallback, official install/configuration links, verification,
server check, historical client handshakes, runtime tool catalog, project edit grant,
model prompts and a separate repository implementation handoff. No screen sharing.

Actual isolated Chromium renderer checks: all client guides visible while stopped;
native actions disabled in browser; clipboard failure exposes selectable fallback.
Typed bridge fixture checks (not native IPC): hidden/revealed token, copy current token,
start/check/grant/stop, diagnostic does not invent external handshake. Light/dark reviewed;
900-wide requested viewport has no overflowing Connections descendants. Fixture screenshots
in evidence/ are labelled by this paragraph; they are not native desktop captures.

Live HTTP tests use real loopback listeners and native connection service, not the UI
fixture: self-check discovers tools without observing a client; authenticated external
initialize appears separately; supported version negotiation; old token rejected after
stop/restart; observed metadata cleared; unauthorized origins/access remain rejected.
Vendor account sessions and installed-client tool calls have not been executed; real
Claude Code/Codex/OpenCode interoperability remains manual verification using CONNECTIONS.md.
New native window interactions/file dialogs have not been exercised this turn.
Official help links use a validated native allowlist.

Explicit-wall foundation: topology-migrate through the shared UI/MCP command evaluator,
exact coincident boundaries → stable wall IDs, room wallBindings and opening hostWallId.
Properties → Relationships previews migration and applies one Undo transaction. Export
an original copy manually first; automatic migration-copy/provenance is not delivered.
Rectangular shared-wall moves update adjacent endpoints, room sizes and hosted openings.
Deletion/collapse/partial overlaps reject; copied levels remap IDs. 2D/3D and quantities
consume explicit walls; room projections suppress duplicate inferred walls. New rooms inherit explicit mode;
unsupported partial-edge joins reject atomically instead of mixing inferred walls. Face finishes
are derived from adjacent rooms. Model, Redux undo/redo, JSON reopen, mesh/quantity and
real authenticated MCP migration/file-roundtrip tests cover this foundation.

Migration performance in isolated Chromium: 100 rooms → 220 explicit walls, 20 samples
after two warmups; median 89.9 ms, p95 90.9 ms including full schema validation. This is
migration CPU time, not GPU, frame-rate, retained-memory or large-project certification.

REL02 remains partial: stable junction entities, automatic versioned migration copy and
source provenance, general split/merge/polygons, staged ghost wall editor and complete
native pointer acceptance are outstanding. REL03–05 remain planned. Existing flat-site,
slab/void and circulation paths are preserved; a general BIM constraint solver is not
implemented. Existing strict older builds cannot read the new additive schema fields.

Earlier relationship implementation gate: pnpm check passed with 304 tests / 85 files, strict
format/lint/types and production builds. Includes native allowlisted documentation
opening and access-epoch proposal revocation, plus authenticated multi-level topology
migration/file roundtrip. The final gate includes new-room explicit-ownership inheritance as well as the
complete setup and repository handoff text.

MCP exposure/copy correction: see MCP-PERMISSIONS.md and EXPOSURE-VERIFICATION.md for
always-available copies, 44-tool category/allowlist controls and the current full gate.
