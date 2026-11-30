# Authoring a project from a recipe

A recipe builds a project the way a person or an MCP client does: through
building commands, place first and then adjust. The same recipe gives the same
document every time, so the saved project is a build artifact, not hand-written
data.

## Packages and files

| Path                                                           | Role                                                  |
| -------------------------------------------------------------- | ----------------------------------------------------- |
| `packages/content/authoring`                                   | Recipe schema and runner (`runRecipe`, `batches`)     |
| `packages/content/example-projects/recipes/<name>/`            | `recipe.json` manifest plus small step files          |
| `packages/content/example-projects/projects/<name>.house.json` | Compact project replayed from the recipe              |
| `tooling/authoring`                                            | CLI (`pnpm author:run`), manifest loader, replay test |

## Recipe format

`recipe.json` lists steps; each step file holds a list of ops.

- `{ "op": "command", "command": {...} }`: one raw building command.
- `{ "op": "place", "ref": "R1", "command": {...}, "set": {...} }`: send a placing
  command (`room`, `asset`, `doorway`, `window`, `circulation`), then an `element`
  command that applies `set` to the new element. `ref` is a local name; the runner
  maps it to the generated id, including in `roomId` and opening fields.
- `{ "op": "insert", "element": {...} }`: insert an architectural component with an
  explicit id.

The project starts blank (`defaultBuilding()`), so levels, plot, footprint and
site are ordinary commands in the first step.

## Commands

- `pnpm author:run <recipe.json> --out <file>`: replay and write the project.
- `pnpm author:run <recipe.json> --commands <dir>`: also write the exact command
  batches (50 commands each, ids resolved). Send each file's `commands` to MCP
  `house_apply_changes` in order, reading the revision between batches.
- `pnpm example:henderson`: regenerate the committed Henderson project.

`tooling/authoring/recipes.test.mjs` fails when a recipe and its committed project
differ, so regenerate after every recipe edit.

## Limits

- Replay is only deterministic from a blank start; element ids come from the
  command path, so a step that places hosted objects must come after its host.
- MCP replay was not run against a live app in this work item; the runner uses the
  same `applyBuildingCommand` the Electron main process uses.
