# MCP implementation status

Updated 14 November 2026 (see "Since 15 October"). OpenDesign handoff run:
`961be5a5-229b-4c9f-800a-1cdd51b903ab` (`mcp-workspace/index.html`).

## Delivered in code

- Authenticated loopback HTTP MCP, project reads, 18 scoped read tools, 18 named
  building write tools, four legacy names and three proposal tools.
- Writes use the Redux command channel, revision checks, opt-in active-project write
  access, one pending delivery and one history entry for atomic batches.
- Proposals validate before mutation, expire after ten minutes and use in-memory
  idempotency records. They do not survive an app restart.
- The ordinary Projects library includes `4-floor house with garage`, called `test mcp`
  until 2027; its file is still `test-mcp.house.json`. New project offers a two-floor
  starter, basement connections and a glass pavilion as starting models. The sample models
  a 25-cent plot, 10-cent footprint, basement plus three floors, three cars, stairs between
  levels, a basement ramp, and a glazed top floor. Geometry is schematic, not code or
  engineering approval.
- Regression coverage for floor-level door destinations, glass and car rendering.

## Since 15 October (AI surface uplift, evidence in `ai-*.md` here)

- Agent ergonomics: documented write tools, orientation text, typed `errorCode`s,
  write receipts with created/changed/deleted ids, `house_get_metrics`, issue
  `severity`/`checked`/`notChecked`, trust marking of user-authored text.
- Safety: Host/Origin/token hardening, retry-safe proposals, batch budget, and
  application/library writes off by default for new policies.
- Not done: durable receipts, per-client credentials, commit-time revocation (B09),
  write-channel wedge recovery, audit log, in-app review/presence (briefs only).

## Still open

- Per-client identities, scopes and independently revocable credentials. Current
  transport uses one bearer token; the active-project edit grant is revoked on a
  project switch.
- Durable operation receipts/idempotency across restart, formal SDK transport,
  client-specific audit history and richer cancellation/status lookup.
- Real Claude, OpenAI and OpenCode command sessions, credential storage, provider
  tabs and live-client acceptance. No provider key is stored in this app.
- Tools requiring unimplemented geometry, project lifecycle or file export. The
  proposed catalog lists 69 core and 15 later tools; it does not mean all 84 have
  handlers. The source now defines 61 tools (16 app, 20 read, 18 write, 3 legacy, `house_command`,
  3 proposal); a new policy lists 49 because application/library writes start off.
- Live native provider/MCP acceptance. Native project creation, canvas selection,
  room edit/save and switching received manual coverage; see
  `../project-library-verification.md` for the exact boundary.

## Verification

`pnpm check` passed formatting, strict lint, typecheck, 177 tests in 45 files and
all workspace builds. The two loopback HTTP integration tests needed execution
outside the sandbox because it blocks binding to `127.0.0.1`. The editor build
reports its existing large-chunk advisory; it does not fail the build.

No source asset files were added or removed. `../assets` contains 491 files.
