# Connect a local coding client to House

Open Settings → Connections in the rebuilt Electron app. Review Tool permissions
before enabling access; MCP-PERMISSIONS.md explains category and per-tool controls. The browser version shows
instructions but cannot run the native listener. No screen sharing is required.

1. Review app/library access; see [app-wide MCP](../connections/APP-MCP.json). Projects can be selected through MCP.
2. Start local MCP. Default endpoint: http://127.0.0.1:5890/mcp.
3. Choose Claude Code, Codex or OpenCode. Stopped copying creates an explicit template. Install/sign in through that client’s
   official guide if needed. Copy its configuration with the active House token.
4. Paste/save it manually; restart the client session. Preserve other configuration.
5. Run its verification commands, then ask it to list House tools and read
   house_get_app_state and house_list_projects, then open the intended project. Model edits use the document revision.
6. Use House’s Check server and list tools button. This tests House’s own listener,
   authentication and discovery. It does not establish an external client session.
7. Refresh connection status after the client initializes. The self-reported client
   name and initialization time are historical evidence, not a live connection badge.
8. For model edits, choose current-project or explicit local-session model edits in House. Ask for a preview;
   review it before authorizing Apply. Undo is available in the House editor.
9. For application code, open the repository in the coding client and copy the
   repository handoff from step 6 (IMPLEMENTATION-HANDOFF.md). House MCP controls app navigation, local projects and model documents; it does not edit application source.
10. Stop revokes credentials and write access. Enable again for a fresh token, update
    every client’s config, then restart its MCP session. Project grants clear on switch; explicit session grants survive switches.

## Claude Code

Run locally after replacing HOUSE_TOKEN, or use the app’s Copy configuration button:

```sh
claude mcp add --transport http --scope user house http://127.0.0.1:5890/mcp --header 'Authorization: Bearer HOUSE_TOKEN'
claude mcp list
claude mcp get house
# Inside the local client: /mcp, then ask to call house_get_project.
```

For an existing user-scoped entry, run `claude mcp remove house --scope user` first.
After token rotation, remove/re-add with the new token. Keep credentials out of logs.

## Codex

Merge into `~/.codex/config.toml`, replacing an existing house table rather than
creating duplicates. Restart the local Codex app/session after saving.

```toml
[mcp_servers.house]
url = "http://127.0.0.1:5890/mcp"
http_headers = { Authorization = "Bearer HOUSE_TOKEN" }
```

Alternative for the CLI, instead of static http_headers:

```sh
export HOUSE_MCP_TOKEN='HOUSE_TOKEN'
codex mcp add house --url http://127.0.0.1:5890/mcp --bearer-token-env-var HOUSE_MCP_TOKEN
codex mcp list
codex
```

Remove an existing server with `codex mcp remove house` before adding the alternative.
Launch from that same terminal; GUI apps may not inherit its environment. Use `/mcp`
in the local CLI and ask to read house_get_project. A cloud task has its own loopback.

## OpenCode

Merge mcp.house into local `opencode.json` or `~/.config/opencode/opencode.json`.
Preserve other settings. Restart the local client; run `opencode mcp list`.

```json
{
  "mcp": {
    "house": {
      "type": "remote",
      "url": "http://127.0.0.1:5890/mcp",
      "enabled": true,
      "oauth": false,
      "headers": { "Authorization": "Bearer HOUSE_TOKEN" }
    }
  }
}
```

## Read, preview and apply

Ask the client to discover tools first, then house_server_info and house_get_project.
Reads return projectId/revision. Use stable element IDs; never guess them from names.
house_preview_changes accepts projectId, revision and a supported command/batch.
Its returned changeSetId describes the exact candidate. After human review and an
edit grant, house_apply_changes accepts changeSetId, revision and idempotencyKey.
Re-read affected entities and issues after Apply. UI Undo reverses the transaction.

For a stale revision or project change, re-read and preview again. After a timeout,
re-read state before retrying; reuse the same idempotencyKey for the same proposal.
The generic house_command route also supports validated commands; it is not an
arbitrary code execution tool. Whole-file source editing is outside this MCP surface.

## Runtime tool inventory

The authoritative live list appears after Check server and list tools. These are the
current implemented names; write tools stay discoverable while writes are denied.

### Compatibility reads

- `house_project`
- `house_assets`
- `house_building`

### Typed reads

- `house_server_info`
- `house_get_project`
- `house_get_building`
- `house_get_plot`
- `house_list_levels`
- `house_get_level`
- `house_list_rooms`
- `house_get_room`
- `house_list_elements`
- `house_get_element`
- `house_list_assets`
- `house_get_asset`
- `house_list_materials`
- `house_get_material`
- `house_get_openings`
- `house_get_circulation`
- `house_get_issues`
- `house_get_relationships`
- `house_get_quantities`

### Atomic command

- `house_command`

### Named model writes

- `house_set_plot`
- `house_set_footprint`
- `house_move_building`
- `house_rotate_building`
- `house_add_level`
- `house_update_level`
- `house_duplicate_level`
- `house_delete_level`
- `house_create_room`
- `house_place_asset`
- `house_add_door`
- `house_add_window`
- `house_update_element`
- `house_delete_element`
- `house_add_circulation`
- `house_add_stair`
- `house_add_ramp`
- `house_create_building`

### Preview / proposal

- `house_preview_changes`
- `house_apply_changes`
- `house_discard_changes`

## Boundaries and troubleshooting

House does not collect a model-provider API key. Sign-in/billing belongs to the client.
The House token protects a same-Mac HTTP endpoint. Copy can leave it in clipboard,
config files or shell history. Claude Code is distinct from Claude Desktop. This
setup does not supply a Claude Desktop stdio bridge or public/cloud tunnel.
403 means invalid/revoked credentials; replace them. Browser GET may return 405
normally because MCP uses POST. Port conflicts require a different port and updated
client URLs. No client is auto-installed/launched and no configuration file is changed.

Configuration references checked 17 October 2026:
[Claude Code](https://code.claude.com/docs/en/mcp),
[Codex](https://developers.openai.com/codex/mcp),
[OpenCode](https://opencode.ai/docs/mcp-servers/).
