# REL01 — Explicit component attachments through editor and MCP

Status: implemented; browser and native attachment/undo acceptance recorded. Design gate: OpenDesign run
7ac1d9b5-bd7e-4d2c-9ffc-c45ea9ecd453 succeeded with no unfinished work.
Reviewed full linked entry bundle and light/dark impact preview. Evidence:
../../relationships/evidence/opendesign-light.png and opendesign-dark.png.

Entry: existing room hosting, building anchors, levels, commands and preserved projects
reviewed. Additive fields must preserve legacy documents. No asset changes.

Dependencies: canonical model schema, Redux transaction/history, native command IPC,
MCP house_command/read tools and existing Properties panel.

Exit: furniture/components can attach, rehost and detach using stable IDs and local
XY/Z/rotation. Host moves/heights propagate through nested chains; direct child edits
rebase local placement. Cycles/missing hosts/cross-level/anchor conflicts rejected.
Host deletion blocked until detach/rehost; batch atomic. Floor copies remap IDs.
Relationships panel previews impact and commits once; reviewer/stale edits rejected.
Rendering uses effective vertical offset; JSON and MCP preserve attachment records.

Scenarios: roof/solar, slab/light, balcony/guard, boundary/gate; keep-world rehost;
local offset rotation; nested host motion; top-height changes; invalid host/cycle;
blocked deletion; detach+delete batch+undo; copy level+reopen; stale/reviewer writes;
read typed relationships at a revision; real UI preview/apply/undo in both themes.
Record browser/native coverage separately and run pnpm check.

Scope boundary: explicit origin/top frames, not arbitrary wall-face/terrain fitting.
Existing room-based openings/circulation remain authoritative. Ghost preview,
independent wall topology, sloped roofs, terrain and general constraints are not
completed by this ticket. See REL02–REL05 rather than claiming target scores achieved.

Evidence: [verification](../../relationships/VERIFICATION.md) and
[MCP contract](../../relationships/MCP.md). Full quality gate and relationship scale
measurement recorded there. Wider native and provider-session limits remain explicit.
