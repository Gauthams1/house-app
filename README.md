<p align="center">
  <img src="packages/shell/editor-ui/public/brand/home-logo.svg" alt="Home" height="64" />
</p>

<p align="center"><strong>Residential architecture, thoughtfully at home.</strong></p>

<p align="center">
  <a href="https://github.com/Gauthams1/house-app/actions/workflows/check.yml"><img src="https://github.com/Gauthams1/house-app/actions/workflows/check.yml/badge.svg" alt="Quality checks" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT license" /></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/contributions-welcome-brightgreen.svg" alt="Contributions welcome" /></a>
</p>

<p align="center">
  <img src=".github/readme/henderson-hero.jpg" alt="The Henderson Residence, a two-storey desert house with a long cantilevered canopy, shown in Home's 3D exterior view" width="100%" />
</p>

<p align="center"><sub>The bundled <strong>Henderson Residence</strong>, a concept desert house on a 52 × 30 m plot, in Home's 3D exterior view.</sub></p>

**Home is a local-first desktop tool for modelling a house.** It keeps the land plot, the building, every level, the
interior and exterior finishes, and the doors, windows, stairs and furniture hosted inside it as one coherent model. You
see that model as a 2D plan or a 3D building and edit it through precise properties. Every edit is a reversible command.

It is built with Electron, React, Redux Toolkit and three.js around an **Adaptive Canvas + Precision BIM** workspace.

> **Status:** active development, schematic modelling only. See [Known limits](#known-limits).

[Features](#what-it-does) · [Get started](#getting-started) · [Agent access (MCP)](#agent-access-mcp) · [Architecture](#architecture) · [Contribute](#contributing)

## A tour of the Henderson Residence

|                                                   Cutaway: every level, stair and opening                                                    |                                           North–south section                                           |
| :------------------------------------------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------: |
| ![Cutaway view of the Henderson Residence with translucent walls showing rooms, glazing and the stair](.github/readme/henderson-cutaway.jpg) | ![Section through the house showing the stair between two levels](.github/readme/henderson-section.jpg) |

|                                                Site and landscape                                                 |                                                The workspace                                                |
| :---------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------: |
| ![Top-down view of the plot with the house, planting, drive and boundary wall](.github/readme/henderson-site.jpg) | ![Home's workspace with the project browser, 3D view and properties panel](.github/readme/app-overview.jpg) |

All images are captured from the web build (`pnpm dev:web`) on 16 Dec 2026, using the built-in Henderson Residence
project. Create it yourself from **New project → Starting model → Henderson Residence**.

## What it does

- **A real building model.** Plot, building, level, space, hosted opening and circulation are separate concepts.
  Units are metres with explicit elevations, and basements are negative elevations. Levels are never inferred from names.
- **2D plan and 3D views.** In 3D you can switch between selected floor, whole house, floor interior, exterior, cutaway,
  roof and solar, site and landscape, and a north–south section. Cutaway walls and hosted door openings are drawn.
- **Rooms, walls, doors, windows, stairs and ramps.** Stairs and ramps reference a source and a target level. Rooms and
  hosted objects belong to levels. Architectural elements such as canopies, and slab voids, are available from Build.
- **Finishes.** Floor materials, plus interior and exterior wall finishes kept apart, with wall thickness and height.
- **Landscape.** Seeded plant scatter from a Planting panel, optional terrain undulation, a mountain backdrop,
  procedural desert rocks, a gradient sky dome and dusk interior lighting.
- **Asset library.** 132 catalog entries (71 models and 20 textures): desert and coastal vegetation, furniture,
  kitchen and decor, vehicles and a motorbike, plus built-in procedural beds, cabinets, vanities and kitchens. Assets are
  applied through validated catalog ids only, and each carries its source and license.
- **Undo and persistence.** One gesture is one undo entry, and Escape cancels. Projects autosave with bounded recovery
  checkpoints, and save and reopen round-trips the whole document, including legacy project files.
- **Exports.** Project JSON round-trips. SVG sheets are schematic, CSV is a metre-based schedule, and the 3D view can
  render and export a PNG.
- **Settings.** Office and project identity, appearance, units (m, mm, ft), drawing standards, shortcuts, canvas,
  privacy, performance and updates. Preferences stay on your device.
- **Agent access.** An opt-in local MCP server lets AI clients read and edit the open model. See below.

### The Henderson Residence example

[`packages/content/example-projects`](packages/content/example-projects) ships a two-level desert house (139 elements,
nine rooms on the ground floor) that is **built by replaying a recipe** of building commands, the same way a person or an
MCP client would. `pnpm example:henderson` regenerates it, and a test fails if the committed project and the recipe
drift apart. See [`docs/monorepo/AUTHORING.md`](docs/monorepo/AUTHORING.md).

Its dimensions are illustrative: the source drawings' unit (feet) is still being confirmed
([HEN08](docs/tickets/HEN08-confirm-henderson-dimensions.json)).

## Agent access (MCP)

Home can expose the open model to AI clients through a native, opt-in, **localhost** MCP server with token
authentication. It is not read-only. It offers **61 tools** (49 are exposed under the default policy): model reads and
writes, project library, navigation, and view and selection control. See
[`docs/connections/APP-MCP.md`](docs/connections/APP-MCP.md).

- **Off by default.** Start it from **Settings → Connections**. Stop revokes access.
- **Scoped.** Tool permissions are per category and per tool. Model edits need an explicit grant, for the current
  project or for the session. The server cannot grant itself access or read its own token.
- **Safe writes.** Writes go through the same Redux command channel as the UI, with revision checks. Batches are
  atomic and create one history entry, and proposals can be previewed before they are applied.
- **Desktop only.** The browser build cannot start MCP.

Per-client credentials, durable receipts across restarts and live-client acceptance are still open. See
[`docs/mcp/IMPLEMENTATION_STATUS.md`](docs/mcp/IMPLEMENTATION_STATUS.md). No AI provider key is stored by the app.

## Getting started

Requires **Node ≥ 22.12** and **pnpm 11.9** (pinned in `package.json`). The desktop app and its packaging target
macOS, and CI runs on macOS. The browser build should work on any platform.

```sh
git clone https://github.com/Gauthams1/house-app.git
cd house-app
pnpm install        # install locked dependencies
pnpm dev:web        # renderer in the browser (Vite, http://127.0.0.1:5173)
pnpm dev            # build and launch the Electron desktop app
pnpm check          # format, strict lint, types, tests and build
```

| Script                   | Purpose                                                       |
| ------------------------ | ------------------------------------------------------------- |
| `pnpm test`              | Unit and integration tests (Vitest, over 1,000 of them)       |
| `pnpm acceptance:native` | Native Electron acceptance run                                |
| `pnpm package:mac`       | Build a macOS package (`package:mac:dir` for an unpacked dir) |
| `pnpm example:henderson` | Regenerate the Henderson example project from its recipe      |
| `pnpm author:run`        | Build a project from a JSON authoring recipe                  |
| `pnpm graph`             | Query the codebase graph tooling                              |
| `pnpm plan:check`        | Validate the delivery plan                                    |

## Architecture

A pnpm workspace where lower groups never import higher ones. Lint enforces the boundaries.

```
apps/desktop            Electron main: IPC, MCP servers, project storage, dialogs, updates
packages/
  foundation/           ui, ui-icons, ui-tokens, asset-catalog, desktop-bridge
  domain/               project-model: schema, validation, relationships (source of truth)
  content/              authoring recipes, example projects
  state/                editor-state (Redux commands, undo) and editor-react (hooks, store)
  runtime/              scene (three.js 3D, gestures, render), plan-view (2D)
  features/             building-controls, asset-library, landscape-controls,
                        project-browser, properties-panel, settings
  shell/                panel-system, workspace-shell, editor-ui (root composition)
tooling/                lint budgets, boundary checks, acceptance, eval, packaging
```

Rules the code holds to:

- The project model is the truth, and features edit it only through commands.
- The renderer never imports Node, Electron or filesystem APIs. It reaches the main process through `desktop-bridge`.
- Validation happens at every model, IPC, MCP and storage boundary.
- The 3D scene updates only dirty objects, caches model decoding by catalog identity, and disposes GPU resources.

Start with [`docs/map/INDEX.md`](docs/map/INDEX.md) for the full graph, then
[`docs/monorepo/LAYOUT.md`](docs/monorepo/LAYOUT.md).

## Contributing

**Contributions are welcome**, whether that is a bug report, a test, a doc fix, an asset or a feature.

1. Read [CONTRIBUTING.md](CONTRIBUTING.md). It covers setup, the building-model rules and the lint limits.
2. Open an [issue](https://github.com/Gauthams1/house-app/issues/new/choose) before anything larger than a small fix.
3. Make one small, complete change, run `pnpm check`, and open a pull request using the template.

By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md). Report vulnerabilities privately, as described
in [SECURITY.md](SECURITY.md).

### Where help is welcome

Open and partial work is tracked in [`docs/tickets/`](docs/tickets) and ordered in [`docs/plan.md`](docs/plan.md).
Good places to start:

| Area         | Ticket                                                                                                                                           | What is needed                                                                                  |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Henderson    | [HEN08](docs/tickets/HEN08-confirm-henderson-dimensions.json), [HEN05](docs/tickets/HEN05-henderson-fidelity.json)                               | Confirm the source units and bring the model closer to the drawings                             |
| Performance  | [HEN06](docs/tickets/HEN06-dense-planting-frame-time-and-memory.json)                                                                            | Frame time and memory with dense planting                                                       |
| Architecture | [HEN01](docs/tickets/HEN01-document-layer-split-of-project-model.json), [HEN02](docs/tickets/HEN02-mcp-server-extraction-from-apps-desktop.json) | Split `project-model` into layers, and extract the MCP server from `apps/desktop`               |
| Verification | [HEN07](docs/tickets/HEN07-native-electron-plan-and-3d-smoke-after-layout-move.json)                                                             | Native Electron plan and 3D smoke test                                                          |
| MCP          | MCP03, MCP04                                                                                                                                     | Durable receipts, per-client scopes and credentials                                             |
| Modelling    | HB04, REL02, REL03, REL04                                                                                                                        | Plot boundary editor, explicit wall topology, slab penetrations, roof and site relationships    |
| Plan view    | not ticketed yet                                                                                                                                 | Planting symbols and room labels crowd the 2D plan at fit zoom on dense sites such as Henderson |

## Known limits

- **Schematic, not approved.** Checks are not code, structural or accessibility approval.
- No IFC or DWG exchange, no online collaboration and no connected BIM topology yet.
- The Henderson Residence uses illustrative dimensions (see above). Its 2D plan is crowded by planting symbols and labels.
- Update checks open the release page. There is no automatic installation of unsigned builds.
- Signing, notarisation, VoiceOver and some native-flow proof are not complete. Open items are tracked in
  [`docs/plan.md`](docs/plan.md).
- Live Claude, OpenAI and OpenCode client sessions are not yet accepted end to end.
- Missing GLB models fall back to measured proxy shapes.
- There are no tagged releases or installers yet. Run from source.

## License

Home's source code is released under the [MIT license](LICENSE).

- **Bundled assets** keep their own licenses, recorded per asset in the catalog under
  `packages/foundation/asset-catalog/src/`. They are mostly CC0 (Poly Haven, ambientCG) or original geometry made for
  this project.
- **The Home name and logo** are reserved. See [`build/ICON-LICENSE.md`](build/ICON-LICENSE.md).
- Navigation pictograms retain their own licenses, noted in `packages/foundation/ui-icons`.
