# AI tooling UI quick wins: evidence

Scope: fix state, copy, accessibility and honesty in the existing Settings →
Connections and assistant Commands UI. No new panels or flows. Base commit
`6cd7307`, branch `ai/ui-quickwins`.

Shots dir (local, untracked):
`/private/tmp/claude-501/-Users-gauthams-Work-Work-house/f0380676-711f-4991-bca6-1db3ca11e9bf/scratchpad/ui-shots/`
(file names below are relative to it).

## How it was observed

- Renderer served by `vite --host 127.0.0.1 --port 5185` from
  `packages/editor-ui` (isolated origin), driven with Playwright at 1309x900,
  device-scale screenshots, `prefers-color-scheme` emulated for light and dark
  (`UiTheme` maps the system preference to `data-theme`).
- The browser build has no desktop bridge. For running-server states a stateful
  stand-in `window.houseDesktop` (connectionStatus, start/stop, grants, check)
  was injected after load. This is a fixture, not Electron. No Electron run was
  made for this work.

## U0 Connections tab render loop (found while reproducing)

Before: opening Settings → Connections white-screened the window.
`ProjectStep` subscribed with `useSyncExternalStore` to `services.projects()`,
whose adapter maps to a new array per call, so React hit "Maximum update depth
exceeded". Shot: `u0-before-connections-crash-whitescreen.png`.
After: the snapshot is the active project name (a stable string); the step
renders ("Courtyard House · revision … · levels"):
`u0-after-crashfix-connections-light.png`.
Commit `1d1cfbd`. Test: `settings-services.test.ts` pins name resolution and
snapshot stability. Limit: a unit test of the snapshot function, not a DOM
render (no jsdom in this repo); the render loop itself was verified in the
browser only. Native Electron is probably affected too (same adapter) but was
not run.

## U1 Selection state and names for assistive tech

### Before (confirmed in a render, base `1d1cfbd`)

The audit inference was correct and wider than listed. Every `Button` with
`aria-pressed` rendered identically pressed and unpressed, because
`controls.css` styles pressed only for buttons without `data-slot` and the
primitive sets `data-slot="button"`. Computed styles of pressed vs unpressed:

- Client picker: Claude Code (pressed) and Codex both bg transparent, border
  width 0 (`.connection-tabs button` also reset them to plain text).
  Shots `u1-before-clienttabs-light.png`, `u1-before-step03-light.png`,
  `u1-before-step03-dark.png`.
- Model grant: both buttons plain text, state only in the flipping label.
  `u1-before-running-step05-granted-light.png`, `...-dark.png`.
- Design workspace (outside Settings): "2D Plan" (pressed) and "Whole house 3D"
  both `rgb(240,241,238)` bg and `rgb(204,209,202)` border; Build tools
  "Rooms" (pressed) vs "Walls" identical; command providers Claude vs OpenAI
  identical. `u1-before-design-light.png`, `u2-before-commands-panel-*.png`.
- Label flip plus `aria-pressed` on the grant buttons ("Revoke current-project
  edits" while pressed) and on "Reveal/Hide token" double-encodes state.
- `div aria-label` without a role (tool inventory) is ignored by AT.

### Change

- `@house/ui` Button variants: pressed state for outline, secondary (accent
  border plus 1px ring, so a 2px edge with no layout shift, fill from the
  selected token) and ghost (fill plus accent text). Hover and selected share
  one fill token, so the edge is the cue that separates them. Fixes every
  consumer at once; no per-site CSS.
- Client picker uses the catalogued `ChoiceGroup` (role group, name "MCP
  client"). Command provider buttons use `ChoiceGroup` too.
- Model grant: `role=group` named "Model editing scope", stable labels ("Allow
  edits in the current project" / "...across projects this session"),
  `aria-pressed` only; status line says "Select the pressed option again to
  revoke" so revoke stays discoverable.
- "Reveal/Hide token" is an action button (label flip, no `aria-pressed`).
- Tool inventory wrapper gets `role=group`.

### After

- Pressed state visible in both themes: `u1-after-step03-light.png`,
  `u1-after-step03-dark.png`, `u1-after-step05-granted-light.png`,
  `u1-after-step05-granted-dark.png`, `u1-after-commands-light.png`,
  `u1-after-commands-dark.png`, `u1-after-design-light.png`,
  `u1-after-design-dark.png`, `u1-after-build-tools-light.png`,
  `u1-after-build-tools-dark.png` (Build tool "Rooms", computed bg
  `rgb(219,228,217)` vs Walls `rgb(240,241,238)`).
- Computed (light): pressed bg `rgb(219,228,217)`, border `rgb(69,98,74)`;
  unpressed bg `rgb(240,241,238)`, border `rgb(204,209,202)`. Dark: pressed bg
  `rgb(59,69,64)`, border `rgb(161,184,159)`. Accent edge vs page background is
  6.0:1 light and 8.9:1 dark (token arithmetic, not a measuring tool); the
  unpressed border is 1.4:1 in light (pre-existing outline style).
- Keyboard (Chromium, Playwright): Tab moves Claude Code → Codex → OpenCode;
  Space/Enter sets `aria-pressed` and swaps the config block
  (`~/.codex/config.toml` for Codex); focus ring visible on pressed and
  unpressed (`u1-after-keyboard-focus-codex-light.png`,
  `u1-after-keyboard-focus-opencode-dark.png`). Grant group: Tab to session
  option, Space grants (status text updates), Space again revokes, focus kept
  (`u1-after-keyboard-session-granted-light.png`).
- Arrow keys do not move between options (ArrowRight left focus on Claude
  Code): `ChoiceGroup` is a toggle-button group (Tab/Space/Enter), not a radio
  group or tablist. Known limit, not changed here.
- Accessibility tree after: `group "Complete MCP tool inventory"` (was an
  unnamed generic), `group "MCP client"`, `group "Model editing scope"`.

### Tests

- `button-variants.test.ts` (5): pressed classes per variant (class-string
  assertions; no CSS engine in tests).
- `connection-controls.test.ts` (5, static markup): group names, only the
  selected client pressed, no `connection-tabs` on toggles, stable grant labels,
  session scope pressed, reveal button has no `aria-pressed`.
- All 10 fail at the base and pass after the change (verified by reverting the
  sources and rerunning).
- Not covered by a test: the `role=group` on the tool inventory (checked in the
  browser accessibility tree only) and the real Tailwind cascade (checked by
  computed style in light and dark).

## Commands and results

Counts are Vitest files / tests, from `pnpm check` in this worktree.

| Point              | `pnpm check` | Files / tests |
| ------------------ | ------------ | ------------- |
| base `6cd7307`     | (test only)  | 118 / 473     |
| after U0 `1d1cfbd` | pass         | 119 / 476     |
| after U1           | pass         | 121 / 486     |

## Known limits

- VoiceOver and other screen readers were NOT verified. Names, roles and states
  were checked from markup and the Playwright accessibility tree only.
- Browser fixture bridge, not Electron.
- Visual change outside Settings: every `Button` with `aria-pressed` now shows
  its pressed state (view toggle, build tools, render quality, command
  provider). Panel pin buttons only gain accent icon colour because the panel
  header CSS resets their background. Intended, but other branches' screenshots
  of those controls will differ. Only the Design toolbar, Build tools and
  Commands panel were re-inspected after the change.
