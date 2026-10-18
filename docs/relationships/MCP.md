# Relationship MCP contract

The existing authenticated local server and enabled model-write scope are required.
Read the active project and revision first. All mutations use house_command through
the existing renderer delivery, revision/role guards and Redux transaction evaluator.
Do not grant scopes or bypass approval to execute a relationship command.

Read typed links:

```json
{ "name": "house_get_relationships", "arguments": { "id": "A1", "limit": 100 } }
```

The response includes projectId, revision and paginated data. IDs filter incoming and
outgoing links. Link kinds distinguish attached-to, contained-in-level, member-of-space,
opening-on-room-edge, connects-space, connects-level, void-in-space and uses-asset.

Attach/rehost preserving current world pose:

```json
{
  "name": "house_command",
  "arguments": {
    "revision": 12,
    "command": { "type": "attach", "id": "A2", "hostId": "A1", "frame": "origin" }
  }
}
```

Explicit local placement (metres, degrees):

```json
{
  "name": "house_command",
  "arguments": {
    "revision": 13,
    "command": {
      "type": "attach",
      "id": "A2",
      "hostId": "A1",
      "frame": "top",
      "local": { "x": 1, "y": 0.5, "z": 0.05, "rotation": 0 }
    }
  }
}
```

Top refers to host base plus authored height; an unknown host height is rejected.
Detach keeps the evaluated world pose. To resolve deletion explicitly in one undo:

```json
{
  "name": "house_command",
  "arguments": {
    "revision": 14,
    "command": {
      "type": "batch",
      "commands": [
        { "type": "detach", "id": "A2" },
        { "type": "delete-element", "id": "A1" }
      ]
    }
  }
}
```

Replace detach with attach to a valid different host to rehost. All batch commands
validate; failure commits nothing. Re-read after a timeout or rejected/stale command.
Opening/space and circulation changes continue using their dedicated commands.

## Explicit rectangular boundaries

The same house_command accepts `{ "type": "topology-migrate" }` after an explicit
preview/review. It does not run automatically. house_get_relationships now includes
bounded-by-wall and opening-in-wall. Change a wall with the normal element command;
its complete element record uses its stable wall ID. Both adjacent room caches,
meeting endpoints and hosted openings update atomically; invalid geometry rejects.
Stop/revocation/project switch invalidates outstanding proposals through an access
epoch; enabling writes does not authorize an old revoked preview.
See CONNECTIONS.md for client setup, the complete runtime catalog and prompts.
