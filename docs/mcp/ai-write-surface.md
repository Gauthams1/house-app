# AI write surface: evidence

Branch `ai/write-surface` (from master 6cd7307). One section per work item.
Environment for all items: macOS, Node 25.8.1, pnpm 11.9.0, vitest 5.0.3, zod 4.6.6.
Schematic modelling only; nothing here is code, structural or accessibility approval.

## W1 Document write tools for agents

Fixture: `mcpReply({method:'tools/list'})` and `initialize` with the default MCP
policy (every tool permitted), no project open. "Bytes" is `JSON.stringify` of the
whole JSON-RPC reply, the same payload a client downloads.

### Expected vs observed

| Check                                | Expected                                  | Observed                                           |
| ------------------------------------ | ----------------------------------------- | -------------------------------------------------- |
| Write descriptions                   | real text, units, absolute vs delta       | 18 tools + `house_command` rewritten               |
| Numeric schema fields without a note | none in command/element schemas           | none (test walks `house_command`, preview, writes) |
| Tool count                           | 60, none hidden                           | 60                                                 |
| `destructiveHint` navigate/set_view  | false (also select, same class)           | false for the three; edits and trash stay true     |
| Legacy tools                         | descriptions name their replacement       | `house_project/assets/building` say "alias of ..." |
| `instructions`                       | frame, workflow, ids, untrusted-text rule | present, asserted by regex in tests                |

### tools/list size (bytes)

| Item                              | Before | After  |
| --------------------------------- | ------ | ------ |
| `tools/list` reply, 60 tools      | 95,622 | 87,904 |
| `house_command`                   | 26,008 | 15,671 |
| `house_preview_changes`           | 25,838 | 15,419 |
| `house_import_project`            | 5,584  | 8,650  |
| `house_update_element`            | 3,962  | 6,411  |
| `initialize` reply (instructions) | 452    | 1,614  |

Descriptions add bytes; the net is a 8.1% reduction because the command union
(it appears twice inside a `batch`) is now emitted once as `$defs` and referenced
(`reused: 'ref'` in `buildingRequestJsonSchema`). `house_preview_changes` reuses the
same schema through a one-line edit in `mcp-proposals.ts`; without it that tool
grew to 39,135 bytes and the list to 111,620. `house_import_project` and
`house_update_element` grew only by the new field descriptions.

### Facts checked against code before they were written

- `move` sets the footprint corner to x, y (absolute) and shifts every non-site element.
- `rotate` is a fixed 90 degrees clockwise turn and swaps width and depth; no angle.
- `room`, `doorway`, `window`, `asset`, `circulation` auto-place (3 m room, 1.2 m
  window with 0.9 m sill, 1.2 x 4 m stair); sizes and positions change via `element`.
- `delete-element` of a room also removes its doors, windows and voids.
- Plan y grows toward the rear (`footprintFits`: `f.y >= plot.front`); `wall: north`
  is room-local y=0 (`wallPoint`); `plot.north` rotates the north arrow clockwise.

### Commands and results

- `pnpm vitest run apps/desktop/src/mcp-write-docs.test.ts`: 6 tests pass.
- `pnpm check` (format, lint, typecheck, test, build): passed, exit 0. Tests 473 in
  118 files before, 479 in 119 files after. Loopback HTTP tests ran in the sandbox.

### Known limits

- Descriptions are English prose, not machine-checked against behaviour; the facts
  above were read from code, not from a client session with a live model.
- `house_import_project` embeds the full project schema inline (8.6 KB).
- Read-tool and app-command field descriptions are outside this item.
- Additive writes (room, level) keep `destructiveHint: true`; only view tools changed.
