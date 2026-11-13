# MCP agent-safety hardening evidence

Branch `ai/hardening`, base `6cd7307`. Scope: loopback transport, proposal memory,
batch cost, high-risk default grants. **This is NOT B09 completion.** B09 (durable
operation receipts, per-client credentials, commit-time revocation) stays planned.
Each section below is appended by the commit that delivers it.

Environment for every run: macOS (Darwin 27.2), Node >= 22.12, pnpm 11.9, vitest
5.0.3, real `node:http` listeners on 127.0.0.1 with port 0. Baseline before this
branch: 118 files, 473 tests passing.

## S1 `fix(mcp): harden the loopback transport`

Fixture: `mcp-http-client.test-support.ts` starts `handleMcp` on an ephemeral port
and sends raw `node:http` requests so Host, Origin and framing are controlled.
Rebinding fixture adds a synchronized workspace with write access on and a delivery
spy; rotation fixture uses the real `startConnection`/`stopConnection`.

### Findings traced, and what was observed on master

Baseline probe against master `mcp-http.ts` (same probes, old code):

| Probe (valid token unless noted) | master observed        | now                        |
| -------------------------------- | ---------------------- | -------------------------- |
| `Host: evil.example:PORT`        | 200 (Host never read)  | 403 `host_not_allowed`     |
| `Origin: http://localhost:5173`  | 200 (any localhost:\*) | 403 `origin_not_allowed`   |
| `Origin: http://localhost`       | 200                    | 403 `origin_not_allowed`   |
| `Origin: https://evil.example`   | 403, empty body        | 403, JSON body             |
| malformed JSON                   | 400, empty body        | 400 `parse_error` (-32700) |
| no / wrong token                 | 403, empty body        | 401 + `WWW-Authenticate`   |
| GET, bad Accept                  | 405 / 406, empty body  | JSON body, `Allow: POST`   |
| 200 wrong tokens in a row        | all 403, no limit      | 401 x20 then 429 + wait    |

Confirmed by tracing and the baseline probe: `===` token compare (now sha256 +
`timingSafeEqual`), no Host check, permissive Origin, no throttle, empty error
bodies. Not reproducible as an exploit: a browser page could not drive the old
code end to end, because the cross-origin preflight (no CORS headers, no token)
failed and a rebinding page carries its own Origin. The Host gap was exploitable
only by a non-browser caller that already held the token. Timing leakage of `===`
over loopback was not measured; the change is hygiene, not a demonstrated attack.

### Decisions

- Origin: no browser Origin may pass. Nothing in the renderer calls the endpoint
  (grep: only `connection-check.ts` in the main process fetches it, no Origin), the
  server sends no CORS headers, and it serves no pages, so a same-origin value
  cannot occur. `originAllowed` in `mcp-auth.ts` is the single place to extend.
- Host: `127.0.0.1`, `localhost`, `[::1]` plus the socket's bound port, else 403.
  A missing Host (HTTP/1.0) is refused too.
- Throttle: 20 failed tokens per fixed 60 s window, O(1) memory, reset on
  stop/start. A correct token is never throttled, because every local process
  shares one loopback address and a lockout would let any of them deny service.
  The 256-bit token is the brute-force defence; the throttle only caps noise.
- 401 replaces 403 for a missing/wrong token. Host/Origin refusals stay 403.
- Body cap stays 1,000,000 but is now bytes, not UTF-16 units; `Content-Length`
  over the cap is refused before reading. Oversize bodies are drained, not stored.

### Tests added (+94 tests, 4 files; edits to 3 existing files)

- `mcp-auth.test.ts`: digests are 32 bytes through `timingSafeEqual` for equal,
  different, empty, 100 kB and off-by-one inputs; Host/Origin/Bearer tables;
  throttle window with fake `Date`.
- `mcp-http-edge.integration.test.ts`: `it.each` of 26 refusals (404/405/406/415/
  400/413/401) with status, `application/json`, reason and no CORS header; exact
  cap accepted, one byte over refused (Content-Length and chunked); valid Hosts.
- `mcp-http-rebinding.integration.test.ts`: 12 Host/Origin cases with a valid token;
  a token-holding rebinding request never reaches the delivery spy; preflight gets
  no `access-control-*`; throttle; HTTP/1.0 without Host.
- `mcp-http-concurrency.integration.test.ts`: second write over HTTP rejected while
  the first awaits its ack; three simultaneous writes deliver exactly one; stop
  refuses connections; restart rotates the token and the old one gets 401.
- Updated for intent: `mcp-protocol.test.ts` (helper now sends Host and a bound
  port; missing token 403 -> 401), `mcp-http.integration.test.ts` (default request
  no longer sends `Origin: http://localhost`), `connection-check.integration.test.ts`
  (revoked token 403 -> 401).

### Commands and results

- `pnpm vitest run apps/desktop/src/mcp-auth.test.ts apps/desktop/src/mcp-http`:
  93 passed; the three HTTP files repeated 8 times with no flake.
- `pnpm check`: passed (format, lint, typecheck, 122 files / 567 tests, builds).

### Known limits

- Rejected bodies are drained by Node, not size-bounded; needs loopback access.
- No audit log of rejected requests and no per-client credentials (B09, open).
- Browser-based MCP clients that need CORS are unsupported by design.
- `[::1]` is allowed in the Host header only; the listener binds IPv4 loopback.

## S2 `fix(mcp): retry rejected proposals safely and bound proposal memory`

Fixture: `mcp-proposal-limits.test.ts` and `mcp-proposal-ledger.test.ts` drive
`proposalResult` against the real `document-command-channel` with a fake renderer
that acknowledges a commit (revision 4 -> 5) or a rejection. Only `Date` is faked,
so the channel's real 5 s ack timer is untouched.

### Findings: reproduced on master with a throwaway copy of `mcp-proposals.ts`

| Finding                             | master observed                                                                                     |
| ----------------------------------- | --------------------------------------------------------------------------------------------------- |
| rejected apply cached under its key | writes off -> apply fails; enable writes; same key replays `Model writes are disabled`              |
| ledger never pruned                 | 500th entry reached, then `Operation ledger is full; check outcomes before restart` for every apply |
| `before` + `after` retained         | 5000 elements (1.07 MB): 20 previews retain 61,679 KiB heap (~3.0 MiB each; 100 proposals ~300 MiB) |

The ledger lockout needed 500 commits in one process. Proposals are not freed by
apply, so the 100-proposal cap binds first unless write access is toggled or ten
minutes pass between applies; the repro toggled access. It is a long-session
failure, not a quick one. Not reproduced: a lockout through apply alone.

### Decisions

- Only a committed receipt (`revision` set, `error` empty) stays under its key. A
  thrown rejection or a resolved `error` (renderer rejection, ack timeout,
  revocation) is forgotten so the same key can retry. A second commit stays
  impossible: apply re-checks epoch, revision and the sha256 of the document.
- A duplicate call with the same key and payload while the first is in flight gets
  the same promise. A different payload under a key that holds a receipt is refused;
  under a forgotten key it is allowed.
- Ledger: 500 entries, 1 h lifetime, oldest evicted, and dropped when write access
  is revoked (epoch change), so an old key cannot replay after a stop/rotate.
- Proposals keep `command` (apply needs it) plus a sha256 of the before document;
  the previewed `after` was never read back and is no longer stored. Total stored
  command bytes are capped at 4 MB beside the unchanged 100-count and 10-minute caps.
- The tool result is unchanged: preview still returns whole before/after; the
  diff-style return is another owner's change and merges in `preview()`.
- New logic lives in `mcp-proposal-store.ts`; `mcp-proposals.ts` only orchestrates.

### Measurement after

Same fixture: 3,165 and 3,235 KiB total for two runs of 20 previews, flat between
runs (a fixed floor, not per proposal), against 61,679 KiB on master.

### Tests added (+12 in 2 files; the 6 in `mcp-proposals.test.ts` are unchanged)

Retry after write grant restored; retry after a permission denial is reverted;
renderer rejection is not replayed; committed receipt replays without a second
delivery, changed payload and stale reuse refused; expiry exactly at and 1 ms past
ten minutes; same-revision document change rejected by hash; 100-proposal cap with
discard and expiry; 500-receipt cap does not lock out; 1 h receipt lifetime;
revocation drops receipts; byte cap counts the command only; restart forgets
receipts (fresh module graph).

### Commands and results

- `pnpm vitest run apps/desktop/src/mcp-proposal`: 18 passed.
- `pnpm check`: passed.

### Known limits

- Still non-durable: receipts and proposals vanish on restart, a retry then gets
  `Proposal missing or expired`. Durable receipts are B09 and stay planned.
- A renderer that applies a command after the 5 s ack timeout leaves the channel
  pending (open wedge); that is outside these files.
- Keys are scoped by project id only, not by client; no per-client credentials.
