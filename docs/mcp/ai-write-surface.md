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

## W2 Actionable tool errors and stale-revision recovery

Fixture: a workspace synced through `syncWorkspace` (default building, 24 x 20 m
plot, project `p1`, document revision 4), a callback standing in for the renderer
(acknowledges, never acknowledges, or returns an error), default MCP policy unless a
test narrows it, fake timers for the 5 s acknowledgement timeout. Calls go through
`mcpCommandReply` and `mcpReply`, the two functions behind the HTTP endpoint.

### Expected vs observed (text of `content[0]`, bytes)

| Case                          | Before                                          | After                                                                         |
| ----------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------- |
| `command.type: "rooom"`       | 1,866 B Zod JSON, valid types not listed        | 374 B: `command.type: got "rooom", expected one of ... batch`                 |
| revision 2, document at 4     | `Stale revision. Read the project again.`       | 193 B: sent 2, now 4, call `house_get_building`, retry with 4                 |
| tool hidden / category denied | `MCP exposure denied for X. Review Settings...` | adds `Hidden by this tool's exposure switch` or `Write access denied: levels` |
| `doorway` with `R9`           | `Select an existing room.`                      | adds `roomId "R9" matches no room`, valid ids, `house_list_rooms`             |
| batch, step 2 fails           | bare model message                              | `Batch rejected, nothing applied: commands[1] (doorway): ...`                 |

Every tool error carries `structuredContent.errorCode`; `content[0].text` is
`CODE: message hint`. Stale errors also carry `currentRevision`, `revisionKind`
(`document` or `app`) and `readWith`. Enum failures carry `valid`.

| Code                   | Raised when                                     | Agent action               |
| ---------------------- | ----------------------------------------------- | -------------------------- |
| `STALE_REVISION`       | sent revision differs (document or app counter) | re-read, then retry        |
| `INVALID_ARGUMENTS`    | schema failure, bad `insert` kind               | fix listed fields          |
| `PERMISSION_DENIED`    | tool hidden, category denied, command category  | ask the user, do not retry |
| `NOT_FOUND`            | unknown tool, room, level, element, asset id    | use the listed valid ids   |
| `WRITE_BUSY`           | earlier command unacknowledged, policy updating | wait, read, then retry     |
| `WRITE_DISABLED`       | writes off or project read-only                 | ask the user               |
| `PROJECT_CHANGED`      | `projectId` differs from the active project     | re-read                    |
| `UNAVAILABLE`          | no project open, app not synchronized           | ask the user               |
| `COMMAND_REJECTED`     | model rules or renderer refused the edit        | adjust the command         |
| `DELIVERY_UNCONFIRMED` | no acknowledgement in 5 s, or access revoked    | read before retrying       |
| `TOOL_FAILED`          | anything unclassified                           | read the text              |

JSON-RPC: `-32601` only for an unknown method; `-32602` for a missing or non-string
tool name, non-object `arguments` and unknown tool; `-32600` for a malformed request
(reply has `id: null`); notifications are never answered (previously an unknown one
produced HTTP 400). Permission denial in `mcpReply` is a tool result, not a protocol error.

### Commands and results

- New test files: `mcp-errors` 9 (RPC codes, Zod flattening, stale text), `mcp-domain-errors`
  9 (8 real project-model failures pin the rule table, plus valid-id listing),
  `mcp-write-errors` 8 and `mcp-write-delivery` 5 (every error code via `mcpCommandReply`).
- `pnpm check`: passed, exit 0. Tests 479 in 119 files before, 510 in 123 after.

### Known limits

- Read tools build their own error results (`mcp-read-results.ts`, another owner), so
  they gain the denial reason in text but not `errorCode`. Proposal tools keep their
  own messages; only a leading `Stale` is recognised.
- Malformed JSON is still an empty HTTP 400 from `mcp-http.ts` (not in this item).
- Domain-rule mapping matches the GUI wording thrown by `applyBuildingCommand`;
  unmatched messages become `COMMAND_REJECTED` with a generic hint. The drift test
  fails if project-model wording changes.
- `valid` lists at most 20 ids; the stale hint asks for a re-read, it does not retry.

## W3 Return created, changed and deleted ids from writes

Fixture: a real editor store (`createEditorStore`) plays the renderer, wired through
`syncWorkspace` and `acknowledgeCommand` as in `building-mcp.integration.test.ts`.
Each test starts from `house_create_building` with one upper level (levels G, L1),
default policy, writes enabled. Calls go through `mcpCommandReply` and `mcpReply`.

### Expected vs observed

| Write                                | Expected                                                | Observed    |
| ------------------------------------ | ------------------------------------------------------- | ----------- |
| `house_create_room` on G             | `created: [R1]`, `id` is not `R1`, read by id works     | as expected |
| `house_add_level` basement           | `levels.created: [B1]`                                  | as expected |
| `house_update_element` rename R1     | `changed: [R1]`, nothing created or deleted             | as expected |
| delete room with door, window, chair | `deleted: [R1, D1, W1]`, `changed: [F1]` (link cleared) | as expected |
| batch: room, room, window            | `created: [R1, R2, W1]`, one undo entry, undo restores  | as expected |
| apply a staged proposal              | same receipt shape                                      | as expected |

Receipt of an accepted write (`id` kept for older clients; it is a delivery UUID):

```json
{
  "id": "<uuid>",
  "deliveryId": "<uuid>",
  "revision": 7,
  "error": "",
  "created": ["R1"],
  "changed": [],
  "deleted": [],
  "levels": { "created": [], "changed": [], "deleted": [] },
  "counts": { "created": 1, "changed": 0, "deleted": 0 },
  "truncated": false
}
```

The lists come from diffing the file before and after the command in the main
process (`mcp-receipt-diff.ts`), using the `after` file the permission check already
builds. Values are compared with sorted keys, so reordering is not a change. Each
element list stops at 100 ids; `counts` keeps the full totals and `truncated` says so.
Errors, timeouts and revoked deliveries carry no lists. `commandResultSchema` and
`writeChangesSchema` (project-model) describe the shape; the renderer receipt
`commandReceiptSchema` is unchanged. `instructions` and the creating tools now say
where the new id appears. After this item `tools/list` is 88,261 bytes and the
`initialize` reply 1,748 bytes (baseline 95,622 and 452).

### Commands and results

- New files: `mcp-write-receipts.test.ts` (5, store-backed) and
  `mcp-receipt-diff.test.ts` (2: key order, 100-id cap).
- `pnpm check`: passed, exit 0. Tests 510 in 123 files before, 517 in 125 after.
  The existing atomic-batch and undo coverage in `building-mcp.integration.test.ts`
  stayed green without edits.

### Known limits

- The diff is computed from the synced snapshot, not re-read after the renderer
  acknowledges. Both run the same pure function at the same revision, so they agree
  unless the renderer has drifted, which the revision check rejects.
- Plot, footprint and other non-element edits list nothing; read `house_get_plot`.
- `changed` includes side effects, so `house_rotate_building` lists every element
  (capped at 100, with `counts`).
- `house_preview_changes` still returns full before/after documents; it could reuse
  `receiptChanges` (not touched, owned elsewhere).
