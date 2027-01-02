# Contributing to Home

Thanks for helping. Home is a model-first residential architecture tool, so most of the rules below exist to keep
the building model correct. Read them once and `pnpm check` will enforce most of them for you.

By contributing you agree that your work is released under the repository's [MIT license](LICENSE). There is no
separate contributor agreement.

## Ways to help

- **Report a bug** with the [bug template](https://github.com/Gauthams1/house-app/issues/new?template=bug_report.yml).
  A project file or MCP command batch that reproduces it is the best report.
- **Propose a feature** with the [feature template](https://github.com/Gauthams1/house-app/issues/new?template=feature_request.yml).
  Open the issue before the pull request for anything larger than a small fix, so we agree on the shape first.
- **Pick up open work.** Planned and partial tickets live in [`docs/tickets/`](docs/tickets) and are ordered in
  [`docs/plan.md`](docs/plan.md). Good starting points are listed in the README under
  [Where help is welcome](README.md#where-help-is-welcome).
- **Improve docs, tests or assets.** Test gaps, unclear docs and missing asset provenance are all welcome.
- **Report a vulnerability** privately. See [SECURITY.md](SECURITY.md).

## Set up

Requires **Node ≥ 22.12** and **pnpm 11.9** (pinned in `package.json`). Development is done on macOS and CI runs on
`macos-latest`. The browser build (`pnpm dev:web`) should work anywhere. Other platforms are untested for the
desktop app.

```sh
git clone https://github.com/Gauthams1/house-app.git
cd house-app
pnpm install
pnpm dev:web      # renderer in the browser, http://127.0.0.1:5173
pnpm dev          # build and launch the Electron app (macOS)
pnpm check        # format, lint, types, tests and build: must pass before you open a PR
```

Create a project from **New project → Starting model → Henderson Residence** to get a realistic model to work on.

## Find your way around

Read [`docs/map/INDEX.md`](docs/map/INDEX.md) first. It is a one-screen graph of the packages and who may import
whom. Then read only the slice you need:

- [`docs/map/packages.md`](docs/map/packages.md): per-package responsibilities and gotchas.
- [`docs/map/docs-index.md`](docs/map/docs-index.md): one line per document under `docs/`.
- [`docs/monorepo/LAYOUT.md`](docs/monorepo/LAYOUT.md): how packages are grouped. Lower groups never import higher ones.

## Rules that `pnpm check` enforces

| Rule                    | Limit                                                                                                                                                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lines per file          | 200 (comments and blanks count)                                                                                                                                                                                           |
| Lines per function      | 50                                                                                                                                                                                                                        |
| Statements per function | 10                                                                                                                                                                                                                        |
| Cyclomatic complexity   | 9                                                                                                                                                                                                                         |
| Nesting depth           | 3                                                                                                                                                                                                                         |
| Parameters              | 4                                                                                                                                                                                                                         |
| Nested callbacks        | 2                                                                                                                                                                                                                         |
| Lint warnings           | 0, and no inline lint disables                                                                                                                                                                                            |
| Package size            | Each package has a file-count budget in [`tooling/budgets/policy.json`](tooling/budgets/policy.json). Going over needs a measured ownership review, recorded in that file with a reason. Do not raise a cap just to pass. |
| Import boundaries       | Checked by `tooling/boundaries`. The renderer must not import Node, Electron or filesystem APIs.                                                                                                                          |

Split code into focused modules instead of working around a limit. Do not add placeholder packages, speculative
abstractions or refactors outside the change you are making.

## Rules for the building model

These are design rules, and reviewers will hold changes to them:

- **Metres, explicit coordinates and elevations.** Basements are negative elevations. Never infer a floor from a name.
- **Keep concepts separate:** plot, building, level, space, hosted opening and circulation are different things.
  Interior and exterior finishes are different things too.
- **Rooms and hosted objects belong to levels.** Stairs and ramps reference a source and a target level.
- **Document changes are Redux commands.** One gesture is one undo entry, Escape cancels, and stale gestures are
  rejected. Feature packages never mutate state directly.
- **Validate at every boundary:** model mutations, file load and save, IPC, MCP and storage.
- **Save and reopen must preserve the whole document**, and legacy project files must keep loading.
- **Schematic checks are not approval.** Do not word anything as code, structural or accessibility compliance.

## Tests and verification

- Test model invariants, atomic commands, invalid input, undo and redo, save and reopen, legacy files, floor
  isolation and cross-level links.
- For UI work, use real pointer actions and check **2D and 3D in both light and dark themes**. Attach screenshots to
  the pull request.
- State honestly what you ran: browser only, or native Electron too. Untested native behaviour is not "done".
- For anything on a hot path (scene, picking, planting, model loading), **profile first** and record model size, frame
  or interaction timing and memory in the pull request. Update only dirty scene objects, reuse geometry and
  materials, and dispose GPU resources.

## Pull requests

1. Fork, branch from `master`, and keep the change to one complete, small slice: model, commands, UI, persistence
   and verification for that slice.
2. Use [Conventional Commits](https://www.conventionalcommits.org/): `feat(scene): …`, `fix(desktop): …`,
   `refactor(editor-ui): …`, `docs(readme): …`, `test(…): …`, `chore(…): …`. Commit each finished slice as you go.
3. Run `pnpm check`. CI runs the same command and must be green.
4. Fill in the pull request template. Link the issue or ticket, list what you tested, and attach screenshots for UI.
5. A maintainer reviews. Expect questions about the model rules above. Small, focused pull requests merge fastest.

### Tickets and docs

Tickets are JSON files under `docs/tickets/`. Completed tickets are **deleted** on purpose, and their evidence lives in
`docs/`. Do not restore a retired ticket to make a check pass. Add evidence to the relevant document and update the
live owner instead.

### New user flows

Describe a new flow in an issue first, with a sketch or mock. The product design lives in the maintainers'
OpenDesign workspace, so we may ask to design it there before code is written.

## Assets

Models, textures and materials are bundled for offline use, so each one needs clear provenance.

- Only add assets that are **CC0** (for example Poly Haven or ambientCG), **CC BY 4.0**, or **original work you can
  license under MIT**. If you want to add anything else, ask in an issue first. Licenses that forbid commercial use
  (NC) or changes (ND), or that bind what is made from them (SA), do not fit.
- For **CC BY** assets, fill in `credit` in the catalog record (the title, the maker, the license and what you
  changed), and name the maker with links in the README. Home shows `credit` in Settings, About.
- Check where a downloaded model comes from. A license label does not help if the uploader took the model from a game
  or a shop.
- Every catalog record needs accurate `source` and `license` fields. See the existing records in
  `packages/foundation/asset-catalog/src/`.
- Add the file's sha256 to `asset-files.csv`. `asset-files.test.ts` verifies the bundled files against it.
- Keep models small and optimised. Keep original downloads **outside** the repository.
- Do not add real brand logos: remove badges and lettering from vehicles and appliances. Do not add models copied from commercial or unlicensed sources.

## Conduct and security

Be kind and constructive. See the [Code of Conduct](CODE_OF_CONDUCT.md). For vulnerabilities, see
[SECURITY.md](SECURITY.md) and do not open a public issue.

Coding agents working in this repository follow the same rules, kept in [`AGENTS.md`](AGENTS.md).
