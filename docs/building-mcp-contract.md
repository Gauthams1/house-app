# Building MCP contract

Start the connection in Settings → Connections. Use the displayed local endpoint
and authentication configuration. Model writes are disabled by default and require
explicit opt-in for the running connection. Reviewer mode still rejects edits.

Read `house_project` for the complete document and current revision;
`house_building` for plot/footprint/levels; `house_assets` for catalog identifiers.
Discover `house_command` through `tools/list` for the exact generated JSON schema.

Example tool arguments, using the revision returned by the preceding read:

```json
{
  "revision": 0,
  "command": { "type": "new", "upper": 2, "basements": 1 }
}
```

Then read again. Add a room with `{"type":"room","levelId":"G"}`.
Read its assigned identifier before creating a doorway/window or hosted asset.
Use catalog asset IDs returned by `house_assets`, not arbitrary filesystem paths.
Circulation takes `kind`, `from` and `to`; endpoints must be distinct adjacent
levels. `element` edits require a complete schema-valid element.

Every accepted command validates the entire staged document, commits through Redux
and creates one Undo snapshot. Malformed, stale, read-only or invalid requests do
not mutate history. Floor changes and project replacement invalidate old revisions.
Only one command may await delivery; acknowledgments time out after five seconds.
After timeout or an uncertain response, read the current document/revision before
retrying, because delivery might already have committed. Errors use `isError`.

Connections stop/revoke pending write access when stopped. Saving retains plot,
levels, finishes, hosted links and circulation. Geometry remains schematic.

Tests cover authenticated HTTP-to-Redux and atomic file roundtrip, plus stale,
read-only and malformed requests. Live Electron preload/service acceptance remains
open in HB28/HB31; see [verification evidence](building-implementation-verification.md).
