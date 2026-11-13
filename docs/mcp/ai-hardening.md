# MCP agent-safety hardening evidence

Branch `ai/hardening`, base `6cd7307`. Scope: loopback transport, proposal memory,
batch cost, high-risk default grants. **This is NOT B09 completion.** B09 (durable
receipts, per-client credentials, commit-time revocation) stays planned. Baseline
before this branch: 118 test files, 473 tests. Environment for every run: macOS,
Node >= 22.12, pnpm 11.9, vitest 5.0.3, real `node:http` listeners on 127.0.0.1.

## S1 `fix(mcp): harden the loopback transport`

Fixture: `mcp-http-client.test-support.ts` runs `handleMcp` on an ephemeral port and
sends raw `node:http` requests so Host, Origin and framing are controlled. The
rebinding fixture adds a synchronized workspace with writes on and a delivery spy;
rotation uses the real `startConnection`/`stopConnection`.

Same probes run against master `mcp-http.ts` and now (valid token unless noted):

| Probe                           | master observed        | now                        |
| ------------------------------- | ---------------------- | -------------------------- |
| `Host: evil.example:PORT`       | 200 (Host never read)  | 403 `host_not_allowed`     |
| `Origin: http://localhost:5173` | 200 (any localhost:\*) | 403 `origin_not_allowed`   |
| `Origin: http://localhost`      | 200                    | 403 `origin_not_allowed`   |
| `Origin: https://evil.example`  | 403, empty body        | 403, JSON body             |
| malformed JSON                  | 400, empty body        | 400 `parse_error` (-32700) |
| no / wrong token                | 403, empty body        | 401 + `WWW-Authenticate`   |
| GET, bad Accept                 | 405 / 406, empty body  | JSON body, `Allow: POST`   |
| 200 wrong tokens in a row       | all 403, no limit      | 401 x20 then 429 + wait    |

Confirmed: `===` compare, no Host check, permissive Origin, no throttle, empty
bodies. Not reproducible as an end-to-end exploit: a browser page failed on the
CORS preflight and a rebinding page carries its own Origin, so the Host gap needed
a non-browser caller already holding the token. `===` timing leakage over loopback
was not measured; the change is hygiene, not a demonstrated attack.

Decisions:

- Origin: no browser Origin passes. Only `connection-check.ts` (main process, no
  Origin) calls the endpoint, there are no CORS headers and no pages are served.
  `originAllowed` in `mcp-auth.ts` is the one place to extend.
- Host: `127.0.0.1`, `localhost` or `[::1]` plus the socket's bound port; a missing
  Host (HTTP/1.0) is refused. Missing/wrong token is now 401 (was 403).
- Throttle: 20 failed tokens per 60 s window, O(1) memory, reset on stop/start. A
  correct token is never throttled: all local processes share one address, so a
  lockout would let any of them deny service. The 256-bit token is the defence.
- Body cap stays 1,000,000 but counts bytes; `Content-Length` over it is refused
  before reading; oversize bodies are drained, never stored.

Tests (+94, 4 files): `mcp-auth.test.ts` (32-byte digests through
`timingSafeEqual` for equal, empty, 100 kB, off-by-one; Host/Origin/Bearer
tables; fake-`Date` window), `mcp-http-edge.integration.test.ts` (`it.each` of 26
refusals across 400/401/404/405/406/413/415; cap boundary; chunked oversize),
`mcp-http-rebinding.integration.test.ts` (12 Host/Origin cases; a token-holding
rebinding write never reaches the delivery spy; preflight; throttle; HTTP/1.0),
`mcp-http-concurrency.integration.test.ts` (second write rejected while the first
awaits its ack; three simultaneous writes deliver one; stop; rotation). Updated for
intent: `mcp-protocol.test.ts`, `mcp-http.integration.test.ts` (no default
`Origin: http://localhost`), `connection-check.integration.test.ts` (403 -> 401).

Results: `pnpm vitest run apps/desktop/src/mcp-auth.test.ts apps/desktop/src/mcp-http`
93 passed, HTTP files repeated 8x without flake; `pnpm check` passed (567 tests).
Limits: drained bodies are unbounded by Node; no audit log; no per-client
credentials (B09); CORS browser clients unsupported; `[::1]` is Host-only.

## S2 `fix(mcp): retry rejected proposals safely and bound proposal memory`

Fixture: `mcp-proposal-limits.test.ts` and `mcp-proposal-ledger.test.ts` drive
`proposalResult` against the real `document-command-channel` with a fake renderer
that commits (revision 4 -> 5) or rejects. Only `Date` is faked.

Reproduced on master with a throwaway copy of `mcp-proposals.ts`:

| Finding                 | master observed                                             |
| ----------------------- | ----------------------------------------------------------- |
| rejection cached by key | writes off, apply fails; enable writes; same key replays it |
| ledger never pruned     | after 500 entries every apply: `Operation ledger is full`   |
| `before` + `after` kept | 5000 elements (1.07 MB): 20 previews retain 61,679 KiB heap |

The lockout needs 500 commits in one process; the 100-proposal cap binds first
unless write access is toggled or ten minutes pass between applies (my repro
toggled it), so it is a long-session failure. Not reproduced through apply alone.

Decisions:

- Only a committed receipt (`revision` set, `error` empty) stays under its key. A
  thrown rejection or a resolved `error` (renderer rejection, ack timeout,
  revocation) is forgotten so the key can retry. A second commit stays impossible:
  apply re-checks epoch, revision and the sha256 of the document.
- Same key and payload while the first call is in flight returns the same promise;
  a different payload under a key holding a receipt is refused.
- Ledger: 500 entries, 1 h lifetime, oldest evicted, dropped on write-access
  revocation (epoch), so an old key cannot replay after stop/rotate.
- Proposals keep `command` (apply needs it) and a sha256 of the before document;
  `after` was never read back and is gone. Stored command bytes are capped at 4 MB
  beside the unchanged 100-count and 10-minute limits. The tool result is
  unchanged; the diff-style return is another owner's edit in `preview()`.

After: 3,165 and 3,235 KiB for two runs of 20 previews (a flat floor, not per
proposal) against 61,679 KiB on master. Logic lives in `mcp-proposal-store.ts`.

Tests (+12 in 2 files; the 6 in `mcp-proposals.test.ts` unchanged): retry after the
grant is restored; retry after a policy denial is reverted; renderer rejection not
replayed; receipt replays without a second delivery, changed payload and stale
reuse refused; expiry at and 1 ms past ten minutes; same-revision text change
rejected by hash; 100-proposal cap with discard and expiry; 500-receipt cap does
not lock out; 1 h receipt life; revocation drops receipts; byte cap counts the
command only; restart forgets receipts. Results: `pnpm vitest run
apps/desktop/src/mcp-proposal` 18 passed; `pnpm check` passed (579 tests).

Limits: still non-durable, a retry after restart gets `Proposal missing or expired`
(durable receipts are B09). A renderer that applies after the 5 s ack timeout leaves
the channel pending (open wedge, outside these files). Keys are scoped by project,
not client.

## S3 `fix(mcp): bound batch cost and default high-risk app writes off`

Batch fixture: N `component` elements (213 B each; 5000 = 1.07 MB) in a default
building, batches of `plot` commands. Median of 3 runs on a busy machine.

| Elements x commands | `assertCommandPermission` (main) | `applyBuildingCommand` |
| ------------------- | -------------------------------- | ---------------------- |
| 250 x 100           | 155 ms                           | 119 ms                 |
| 1000 x 25           | 256 ms                           | 236 ms                 |
| 5000 x 5            | 731 ms                           | 787 ms                 |
| 5000 x 25           | 3,776 ms                         | 3,605 ms               |
| 5000 x 100 (1 run)  | **19,037 ms**                    | **19,684 ms**          |
| 10000 x 2           | 982 ms                           | 1,216 ms               |

Confirmed: cost per command grows faster than the element count, so the 100-command
cap does not bound work; 100 commands at 5000 elements block the main thread 19 s per
pass (preview and apply each run one) and the renderer misses the 5 s ack. Not
reproduced: the audit's 640 ms per command; I measured ~190 ms (no walls/topology).

`assertBatchBudget(file, commands)` in `mcp-batch-budget.ts`: units = commands x
max(elements, 200), budget 20,000 (the suggested 25k was lowered so the audit's 3x
slower figure still lands under 5 s at 5000 elements). That allows 100 commands to
200 elements, 20 at 1000, 4 at 5000, 2 at 10000; one command always passes. The
error names the budget and the largest batch. **Not wired:** call
`assertBatchBudget(before, command.commands);` as the first line of the
`command.type === 'batch'` branch of `assertCommandPermission` in
`apps/desktop/src/mcp-command-access.ts`. That function backs
`house_preview_changes`, `house_apply_changes` (via `executeBuildingRequest`),
`house_command` and the named write tools, so one call covers every path.

Default policy: `defaultMcpPolicy()` now sets `library` and `application` writes
off (reads stay on); `allowAllMcpPolicy()` is the old default for explicit user
action. Master: with only the bare token over HTTP, `house_trash_project`,
`_rename_project`, `_create_project`, `_open_project` and `house_navigate` all
delivered and succeeded (new test: 5/5 failed on the old default, 5/5 pass now).

- Affected: installs with no saved `permissions.json` and every caller of
  `defaultMcpPolicy()`. Saved policies load unchanged (opted-in file tested);
  policies saved before these scopes existed still migrate to off.
- Agents lose library tools and navigation/selection/preferences/history until the
  user enables them in Settings > Connections.
- **UI gap, not fixed (`packages/settings` is another owner's):**
  `McpPermissionsPanel.tsx:73` "Allow all categories" calls `defaultMcpPolicy()` and
  would now leave those two off; change it to `allowAllMcpPolicy()`.
- Tests updated for intent: `policy-contract` (migration starts from
  `allowAllMcpPolicy()`), `mcp-policy-catalog` (parity under allow-all),
  `application-http` (explicit opt-in; new default-denied cases).

Tests (+24): `mcp-batch-budget.test.ts` 15 (12-row boundary table, the 100 x 5000
audit message, largest allowed batch under 5 s), 5 HTTP default-denied, 2 contract,
1 default-discovery, 1 stored opt-in. `pnpm check` passed (603 tests).
Limits: the budget counts commands x elements only, not command type, and does
not address renderer jank below the budget.

## Integration: batch budget on the write path (lead)

- Wired `assertBatchBudget(before, command.commands)` into the `batch` branch of
  `assertCommandPermission` (`mcp-command-access.ts`), so preview, apply,
  `house_command` and the named write tools share it. It now throws a typed
  `ToolError` (`COMMAND_REJECTED`, `data.maxCommands`, `data.units`, `data.budget`)
  instead of a plain `Error`, so agents get `errorCode` and a split size.
- Test: an oversize batch (100 commands, 5000 elements) is refused through the real
  permission gate with `maxCommands: 4` and "No changes applied" (16 tests in file).
- Limit: not exercised end to end over HTTP or in the native app.

## Integration: "Allow all categories" keeps its meaning (lead)

- `McpPermissionsPanel.tsx` now applies `allowAllMcpPolicy()`. With the new default
  (`defaultMcpPolicy()` leaves `application` and `library` writes off), the old call
  would have made "Allow all categories" silently leave 12 tools denied.
- Browser check (Vite on 127.0.0.1:5186, browser draft policy, Settings -> Connections
  -> Tool permissions): before, "Draft exposure: 49/61" with 5 application and 7
  library "Write access denied" notes; after clicking Allow all categories, 61/61
  and 0 denied notes. The panel header reports 61 tools, matching the catalog.
- Limits: browser draft only; the native save/apply path, light/dark rendering of
  this panel and VoiceOver were not checked. No DOM test tooling exists in settings.
