# Native acceptance harness

13 November 2026, last run on 1 January 2027. `pnpm acceptance:native` launches the
compiled Home desktop app, drives it with real pointer and keyboard input, and checks the
saved document, undo history and visible state after each step. It replaces the throwaway
scripts used for B01.3, so the same native scenarios can be repeated on any build.

## What it does

1. Builds (`pnpm build`), then starts Electron on a fresh temporary profile through
   `tooling/acceptance/native-launch.mjs` with a local debugging port.
2. Connects over the Chrome DevTools Protocol, focuses the window (an unfocused window
   throttles input) and runs scenarios in order. Input is sent with
   `Input.dispatchMouseEvent` / `Input.dispatchKeyEvent` (Command = modifier 4).
3. Reads results from the renderer: the persisted library document in local storage, the
   number of undo steps (`data-undo-steps`), status text, field state and the focused
   element. `quit` and `crash` also read the project's file on the disk. What a page can't
   see, the menu and the place of the window, the app itself is asked for over a channel
   that only this launcher opens.
4. Restarts the app through a graceful quit on the same profile where a scenario needs a
   real restart (view memory, plot reopen, window place, quit), or ends it with SIGKILL (crash).
5. Writes `.acceptance/native-report.json` (ignored) plus a failure screenshot per failed
   scenario, prints a summary and exits non-zero if any scenario failed.

Options: `--scenario a,b` runs a subset, `--list` prints names, `--keep-profile` leaves the
profile for inspection, `--report-dir path` moves the output. `node tooling/acceptance/run.mjs`
skips the build step when the output is already fresh.

## Scenarios (112 checks)

| Scenario         | Asserts on the sample `4-floor house with garage`                                                                                                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `plan-gestures`  | Plain drag leaves the model alone; ⌘-drag shows the live figures and commits one undo entry; Undo restores exactly; Escape cancels; a room carries its hosted doorways                                                                           |
| `gestures-3d`    | Orbit does not edit; ⌘-drag of Car 1 shows the readout, commits one entry, Undo restores; Escape cancels. Render settings stands beside the picture, and one Escape closes it, twice in a row                                                    |
| `field-errors`   | Plot and object fields refuse bad input with the exact reason, restore the committed value, record nothing, move focus on; Escape restores text                                                                                                  |
| `keyboard-focus` | Keyboard-only Trash flow (menu → confirmation on Cancel → Escape returns focus, nothing deleted); ⌘] and ⌘[ change floor; / puts the cursor into Find before the next letter                                                                     |
| `menu`           | Projects and Settings offer files, no steps; New project… asks for a name, and meanwhile nothing can be chosen but to undo what is typed there, not what was typed in Settings; Undo and Redo follow the project and move Car 1; Settings… opens |
| `view-memory`    | A real restart restores Floor 1 in 3D with no history; another project opens on its own floor and view; returning restores                                                                                                                       |
| `plot-boundary`  | New project; a 24 × 30 m plot is 720 m²; zero and negative refused; one Undo; the plot survives a restart                                                                                                                                        |
| `mcp-agent`      | An assistant hears the version in About and reads the project; its new room is one undo entry in Model; Undo restores exactly; an old revision and a revoked grant are refused, record nothing; the server stops                                 |
| `window-place`   | After a real restart the window has the place and the size that it was left with                                                                                                                                                                 |
| `quit`           | A quit right after a move, before autosave has written: no question, the change is in the project's file, and the next start has it                                                                                                              |
| `crash`          | SIGKILL after the bar said Saved: the next start has every change, and the file is not taken back                                                                                                                                                |

## Layout

| File                           | Role                                                                                                                   |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `cdp.mjs`                      | CDP client (injectable socket); focuses the window on connect                                                          |
| `input.mjs`                    | Real-timing drag, click, key and text input                                                                            |
| `app.mjs`, `native-launch.mjs` | Launch with files to open, graceful quit, SIGKILL and restart on a chosen profile; `ask()` for the menu and the window |
| `mcp.mjs`                      | Starts the app's local server and calls its tools like an assistant                                                    |
| `ui.mjs`, `scene.mjs`          | DOM helpers for the app; colour locator for the 3D canvas                                                              |
| `report.mjs`, `scenario.mjs`   | Recorder (a mismatch is recorded, then thrown), report, step list                                                      |
| `scenarios/*.mjs`, `cli.mjs`   | The scenarios above and option parsing                                                                                 |
| `run.mjs`                      | Runner                                                                                                                 |

The pure parts (CDP correlation, input paths and modifiers, option parsing, scenario
registry) have unit tests that run in `pnpm test`. The scenarios themselves need a display and
the built app, so they run through `pnpm acceptance:native`, not in `pnpm check`.

## Adding a scenario

Write small async step functions that take the shared context (`client`, `rec`, `memo`,
`restart(files)`, `quit()`, `crash()`, `start(files)`), use `rec.check(name, actual,
expected)` for every claim, and export `scenario('name', [stepOne, stepTwo])`. Register it
in `scenarios/index.mjs`. Lint limits apply (50 lines, 10 statements per function), so keep
steps short.

All scenarios share one app and one profile, so each begins with what the one before it
left. `openProject()` leaves nothing selected; `createProject()` makes a project of its own.
`scenarios/project-file.mjs` puts the example house into a file for `quit` and `crash`.

## Result and what it found

30 December 2026, after the redesign: 9 scenarios, 92 checks, all passing, also in a packaged
Home.app (see ../desktop/VERIFICATION.md). `quit` and `crash` came with the faults they
guard against: a quit lost the last change, and a crash lost what the bar had called saved.
31 December: 94 checks with the two about the version, all passing, unpackaged. 1 January
2027: 11 scenarios, 112 checks, all passing, unpackaged. A run stands still while the Mac
sleeps or its lid is closed.

First full run on the compiled app: 6 scenarios, 65 checks, all passing. Building it exposed a
defect: the first ⌘-drag of a 3D object that was not already selected cancelled itself
("Move canceled.") and also reset the camera. `useEditorSelection` created a new `select`
function on every render, which rebuilt the scene's actions and re-mounted the whole 3D scene
whenever the selection changed. Fixed in 08b704b. With that commit reverted the `gestures-3d`
scenario fails at its first live readout; with it the scenario passes, so the scenario is the
regression test.

## Limits

- Input is injected into the Electron renderer over CDP. It is not OS-level trackpad or keyboard
  input and does not exercise macOS focus or native dialogs. `menu` chooses items inside the
  app, as a click does, but no pointer opens the menu on the screen.
- **VoiceOver is not covered and cannot be driven by this harness.** The accessibility checks in
  scenarios read DOM state (`aria-invalid`, descriptions, focus); they are not screen-reader
  results.
- It runs the unpackaged Electron binary on the compiled output, not the signed Home.app, and
  opens a real window on the display (leave it alone while it runs).
- macOS only. Windows and Linux (Control instead of Command) are not run.
- The 3D scenario finds Car 1 by colour on the canvas (a blue body, located before any selection)
  and relies on "Fit view" being deterministic; a change to the fixture, lighting or palette needs
  the locator updated.
- Fixture-specific: scenarios use the sample `4-floor house with garage` and the default
  new-project starter, so they assert on known element IDs and values.
- Visual quality (contrast, layout) is not asserted; review screenshots separately.
