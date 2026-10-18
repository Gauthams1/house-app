# UX02 — Remaining authoring feedback and native acceptance

Entry: UX01 house is saved and opens in Electron. Preserve its 66-element model.
Design the visual refinements in OpenDesign before implementing them.

1. Reduce plan clutter: room labels have priority; opening IDs/hover names replace
   overlapping full door names. Keep all accessible selection names.
2. Report rejected numeric edits inline and restore the committed value. Test empty,
   invalid, outside-footprint and stale changes without consuming undo entries.
3. Remember floor and viewing mode by stable project ID; test switches/restarts.
4. Verify native pointer room/furniture moves, Escape cancellation, atomic undo and
   camera orbit against the saved house. Confirm with fresh captures and model checks.
5. Exercise VoiceOver and full keyboard traversal, including Trash confirmation and
   focus recovery. Do not infer native acceptance from browser or AX-only checks.

Exit: design reviewed, scenario evidence recorded, strict checks pass, source assets
unchanged. Roof authoring and basement vehicle access need separate building tickets.
