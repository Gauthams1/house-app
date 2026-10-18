# MCP exposure verification — 17 October 2026

## Design and delivered scope

OpenDesign generation d34660b2-de07-4d1e-9914-5034921fcaba finished with no unfinished
work. Read the complete connections-permissions/index.html linked HTML/JS/CSS bundle
and spec.md, then visually reviewed catalog/search and stopped-copy in light/dark.
The production implementation uses the actual 44 tool schemas and canonical command
evaluator. Prototype command names/capability fixtures were not treated as handlers.

Client setup always allows template copying and exact manual selection. Tool permissions
are a prominent Connections section with all 44 names, 12 category headers, independent
Read/Write controls, per-tool Expose, descriptions, requirement/denial reasons, search,
capability filtering, staged Apply/Discard, saved/draft counts and policy revision.

Policy changes use typed IPC, validated atomic storage, expected revision and native
request enforcement. They revoke project write grants and proposal epochs. Global
exposure is distinct from the current project's write grant. Zero exposed tools is a
valid policy and a successful listener diagnostic, not a reason to restart the server.

## Actual automated evidence

The full quality gate covers strict function/file/statement/complexity limits, imports,
formatting, TypeScript, tests and production renderer/main/preload builds.

New automated checks cover:

- Exactly 44 unique reviewable tool names matching native discovery schemas.
- Unknown/malformed grants, unsupported writes and duplicate/unknown tool exclusions.
- Full-project/building compatibility reads cannot bypass denied level reads.
- Disabled exact tool names removed from discovery and rejected for cached calls.
- Real authenticated HTTP generic/alias/batch level writes and previews denied with no
  Redux history/document change; explicitly permitted reads remain usable.
- Stored proposal Apply revalidates actual command capabilities even in a fixture that
  bypasses policy-update epoch revocation, so stale capabilities cannot authorize writes.
- Target/reference Read guards (including asset catalog, room placement, floor links
  and unchanged attachment hosts), indirect room writes from level copying, finish edits,
  legacy doors without opening
  records, and forbidden no-op operations receive correct category checks.
- Policy persists and reloads while stopped; successful Apply revokes project edits;
  stale or failed saves preserve previous enforcement, grant and draft expectation.
- Corrupt policy fails closed, replacement locks requests, intentional zero-tool policy
  still returns a valid initialized listener/tool-list diagnostic.
- Timed-out and revoked deliveries continue blocking policy replacement until a late
  acknowledgement settles their outcome, instead of racing a restrictive saved policy.

No test changes the user's client configs or native policy file. Policy/file tests use
isolated temporary paths; HTTP tests use ephemeral loopback listeners and fixture tokens.

## Actual isolated browser evidence

Stopped-state UI: all three Copy setup template buttons enabled with explicit placeholder;
all 44 tool rows visible without a running server. Search only filters presentation.
Independent level Read/Write controls and per-tool Expose switches were exercised.
Staging a level-write denial changes draft exclusion reasons without changing saved
policy. Apply browser draft persists across reload; Discard restores the saved state.

A separate typed native-bridge fixture exercised native save failure retaining the draft,
subsequent successful Apply, project grant status refreshing to revoked, active configuration
copy containing the current fixture token without redaction placeholders, and manual
textarea selection. This is renderer/bridge-fixture evidence, not native-window IPC
acceptance. Native backend enforcement is covered independently by the real HTTP tests.

Light/dark actual browser UI reviewed; evidence/mcp-exposure-browser-light.png and
mcp-exposure-browser-dark.png show a browser draft. The requested 900-wide viewport
was checked for overflowing policy descendants. No desktop screen capture or screen
sharing was used. Existing projects and preserved source assets remain unchanged.

## Measured cost and limits

Temporary Vitest profiling harness: 1,000 furniture elements, a single renamed instance,
20 command-preflight samples after two warmups. Native pure preflight including schema
validation and impact authorization: median 17.04 ms, p95 41.59 ms. Transient heap-used
delta about 2.94 MB over the loop includes temporary models/runtime overhead and depends
on GC; it is not retained memory or GPU memory. The harness was removed after measurement.
No frame-rate/GPU optimization or large-project performance certification is claimed.

Actual vendor-account/client sessions and a new native Electron window have not been
operated in this turn. The rebuilt native main/preload must be loaded by restarting
House for actual IPC exposure management. Browser policy saves are explicitly drafts
and cannot alter the native listener. These permissions are global, not per-client or
per-object ACLs. Broad reads may be unavailable when one required category is denied.

Latest full implementation gate: 323 tests / 89 files, formatting, strict lint, types
and production builds. The temporary profiling harness is excluded from this count.
