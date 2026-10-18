# PRJ01 — One project library with safe switching

Status: implemented; automated/browser acceptance passed; native coverage recorded.

Entry: OpenDesign run `0c3d8798-90b5-4572-b3b8-252540f4c0c5`; full
`project-library/index.html` bundle and HANDOFF reviewed. Rendered the dark Projects
grid and light New project dialog. Preserve existing drawings and legacy raw data.

Exit: one Projects grid; create from defaults or a starting model and open immediately;
open/edit/save/restart each project without replacing another record. Stable IDs,
legacy example migration, scoped checkpoints, quota-error retention and privacy-aware
saving. All projects share the same editor and active-project MCP channel.

Scenarios: create two houses, edit both, switch and reopen; exact model round-trip;
legacy sample migration; duplicate names; autosave off; saving disabled; storage
failure/corruption; reviewer mutation guards; stale MCP delivery after switching.
Inspect light/dark, project previews, real pointer editing, and native/browser limits.

Evidence: `pnpm check` passed (177 tests / 45 files). Browser create/edit/save,
switch/reload, light/dark and 3D checked. Native create, canvas selection, room
edit/save and switch to test mcp observed. See `../project-library-verification.md`
for detailed evidence and coverage limits.
