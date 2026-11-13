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
