# AI tooling UI quick wins: evidence

Scope: state, copy, accessibility and honesty fixes in the existing Settings →
Connections and assistant Commands UI. No new panels or flows. Base `6cd7307`,
branch `ai/ui-quickwins`. Three commits: U0 render loop, U1 selection state, U2
copy and disabled reasons.

Shots (local, untracked) live in
`/private/tmp/claude-501/-Users-gauthams-Work-Work-house/f0380676-711f-4991-bca6-1db3ca11e9bf/scratchpad/ui-shots/`;
names below are relative to it.

## How it was observed

- `vite --host 127.0.0.1 --port 5185` from `packages/editor-ui` (isolated
  origin), driven with Playwright at 1309x900, device-scale screenshots,
  `prefers-color-scheme` emulated for light and dark (`UiTheme` maps it to
  `data-theme`).
- The browser build has no desktop bridge. Running-server states used an
  injected stateful `window.houseDesktop` fixture (status, start/stop, grants,
  check). It is not Electron; no Electron run was made. The fixture lacks
  `syncWorkspace`, so preference changes logged harmless TypeErrors.

## U0 Connections tab render loop (found while reproducing)

Before: opening Settings → Connections white-screened the window.
`ProjectStep` used `useSyncExternalStore` on `services.projects()`, which maps
to a new array per call, so React hit "Maximum update depth exceeded":
`u0-before-connections-crash-whitescreen.png`. After: the snapshot is the active
project name (a stable string) and the step renders:
`u0-after-crashfix-connections-light.png`. Commit `1d1cfbd`; test
`settings-services.test.ts` pins name resolution and snapshot stability.
Limit: unit test of the snapshot function only (no jsdom here); the loop itself
was checked in the browser. The native app shares the adapter and is probably
affected, but was not run.

## U1 Selection state and names for assistive tech

### Before (confirmed in a render, base `1d1cfbd`)

Every `Button` with `aria-pressed` looked identical pressed and unpressed:
`controls.css` styles pressed only for buttons without `data-slot`, and the
primitive sets `data-slot="button"`. The audit inference held and was wider.

- Client picker: Claude Code (pressed) and Codex both transparent, border width
  0 (`.connection-tabs button` also reset them to plain text):
  `u1-before-clienttabs-light.png`, `u1-before-step03-{light,dark}.png`.
- Model grant: plain text, state only in the flipping label:
  `u1-before-running-step05-granted-{light,dark}.png`.
- Design workspace: "2D Plan" (pressed) and "Whole house 3D" both bg
  `rgb(240,241,238)`, border `rgb(204,209,202)`; Build "Rooms" vs "Walls" and
  Claude vs OpenAI identical too: `u1-before-design-light.png`,
  `u2-before-commands-panel-{light,dark}.png`.
- "Revoke current-project edits" while `aria-pressed`, and Reveal/Hide token with
  `aria-pressed`, encode state twice. The tool inventory was a `div aria-label`
  with no role, ignored by assistive tech.

### Change

- `@house/ui` Button variants gain a pressed state. Outline and secondary: accent
  border plus 1px ring (2px edge, no layout shift) and the selected fill; ghost:
  fill plus accent text. Hover and selected share one fill token, so the edge
  separates them. One fix covers every consumer.
- Client picker and command provider use the catalogued `ChoiceGroup`.
- Model grant: `role=group` "Model editing scope", stable labels ("Allow edits in
  the current project" / "...across projects this session"), `aria-pressed` only;
  status adds "Select the pressed option again to revoke".
- Reveal/Hide token is an action button (label flip, no `aria-pressed`). The
  inventory wrapper gets `role=group`.

### After

- Light and dark: `u1-after-step03-{light,dark}.png`,
  `u1-after-step05-granted-{light,dark}.png`, `u1-after-commands-{light,dark}.png`,
  `u1-after-design-{light,dark}.png`, `u1-after-build-tools-{light,dark}.png`.
- Computed, light: pressed bg `rgb(219,228,217)`, border `rgb(69,98,74)`;
  unpressed `rgb(240,241,238)` / `rgb(204,209,202)`. Dark: pressed bg
  `rgb(59,69,64)`, border `rgb(161,184,159)`. Accent vs page background 6.0:1
  light, 8.9:1 dark (token arithmetic, not a tool); the unpressed light border is
  1.4:1 (pre-existing outline style).
- Keyboard (Chromium, Playwright): Tab moves Claude Code → Codex → OpenCode;
  Space/Enter sets `aria-pressed` and swaps the config (`~/.codex/config.toml`);
  focus ring visible on pressed and unpressed
  (`u1-after-keyboard-focus-codex-light.png`,
  `u1-after-keyboard-focus-opencode-dark.png`). Grant group: Space grants,
  status updates, Space again revokes, focus kept
  (`u1-after-keyboard-session-granted-light.png`).
- ArrowRight does not move focus: `ChoiceGroup` is a toggle-button group
  (Tab/Space/Enter), not a radio group or tablist. Known limit, unchanged.
- Accessibility tree: `group "Complete MCP tool inventory"` (was unnamed),
  `group "MCP client"`, `group "Model editing scope"`.

### Tests

- `button-variants.test.ts` (5): pressed classes per variant (class strings; no
  CSS engine in tests). `connection-controls.test.ts` (5, static markup): group
  names, only the selected client pressed, no `connection-tabs` on toggles,
  stable grant labels, session scope pressed, no `aria-pressed` on reveal.
- All 10 fail at the base and pass after (sources reverted and rerun).
- Not covered by tests: the inventory `role=group` (browser tree only) and the
  real Tailwind cascade (computed styles, both themes).

## U2 Honest connection copy and explained disabled controls

### Before (browser fixture)

- Commands panel: "Claude command sessions are not connected in this build."
  above "Home MCP service running at http://127.0.0.1:5890/mcp"; "OpenAI" where
  Settings says "Codex": `u2-before-commands-panel-{light,dark}.png`.
- Step 06 offered every user a prompt starting "Work in
  /Users/gauthams/Work/Work/house/house-app" (machine path, repository handoff):
  `u2-before-step06-dev-path-light.png`.
- Disabled buttons had `aria-describedby` null in steps 04 and 05:
  `u2-before-step04-stopped-light.png`, `u2-before-step05-stopped-light.png`.
- A failed start put the raw IPC text in a polite `role=status`: "Error invoking
  remote method 'connection:start': Error: listen EADDRINUSE: address already in
  use 127.0.0.1:5890": `u2-before-step02-raw-error-light.png`.

### Change

- Commands panel: client names from `mcpClients` (Claude Code, Codex, OpenCode),
  group "Assistant client". Copy says the client connects from outside through the
  local MCP server and Home does not run it; running/stopped line (`role=status`)
  points to Settings → Connections; errors use `StatusMessage` (`role=alert`).
- Step 06: the repository handoff shows only with developer mode on, is titled
  "Developer: ask a coding agent to work on the Home app", with no machine path.
- `aria-describedby` to visible reasons: model grant ("Start the server in step 02
  to grant model edits." / "Reviewer role blocks edits."), server check ("Start
  the server in step 02 to run this check."), Start/Refresh in a browser (the
  existing "Native app required" notice). Grant buttons also read as not granted
  when the server is stopped, matching the status line.
- Start failure uses `StatusMessage error`; EADDRINUSE becomes "Port 5890 is busy.
  Choose another port."; other errors lose only the Electron IPC wrapper.
- `Header.tsx:16` hardcodes "Option A / <level>". Reported, not changed: the model
  has no design-option concept, so it needs a product decision.

### After

- `u2-after-step02-nobridge-{light,dark}.png`,
  `u2-after-step04-stopped-{light,dark}.png`,
  `u2-after-step05-stopped-{light,dark}.png`,
  `u2-after-step05-reviewer-{light,dark}.png`,
  `u2-after-step02-busy-port-{light,dark}.png` (`role=alert`, class `danger`).
- Developer mode on: `u2-after-step06-developer-handoff-light.png`; off, no
  handoff and no `/Users/` text (text search both ways).
- Commands: `u2-after-commands-running-viewport-{light,dark}.png`,
  `u2-after-commands-running-{light,dark}.png`,
  `u2-after-commands-stopped-light.png`; tree `group "Assistant client"`, pressed
  Codex, `status` line. Keyboard as in U1.
- Disabled buttons stay non-focusable (native `disabled`): keyboard users read the
  reason as adjacent text; assistive tech reads it on the button via
  `aria-describedby`.

### Tests

- `connection-copy.test.ts` (8): describedby ids exist and carry the reason
  (stopped, reviewer), none when enabled, diagnostics reason, developer gating
  and no `/Users/`, `connectionErrorMessage` (busy port, wrapper, non-error).
  `CommandsPanel.test.ts` (3): Settings names, no "not connected in this build",
  running/stopped copy, alert on error. All 11 fail at U1 and pass after.
- `ConnectionsPanel` cannot be statically rendered (`useSyncExternalStore` without
  a server snapshot); its `StatusMessage` and describedby wiring is browser-only.

## Commands and results

Vitest files / tests from `pnpm check` in this worktree (format, lint, typecheck,
tests, builds).

| Point              | `pnpm check` | Files / tests |
| ------------------ | ------------ | ------------- |
| base `6cd7307`     | (test only)  | 118 / 473     |
| after U0 `1d1cfbd` | pass         | 119 / 476     |
| after U1           | pass         | 121 / 486     |
| after U2           | pass         | 123 / 497     |

## Known limits

- VoiceOver and other screen readers were NOT verified; names, roles and states
  came from markup and the Playwright accessibility tree.
- Browser fixture bridge, not Electron.
- Every `Button` with `aria-pressed` now shows its pressed state (view toggle,
  build tools, render quality, command client). Panel pin buttons only gain accent
  icon colour because panel header CSS resets their background. Other branches'
  screenshots of those controls will differ. Only the Design toolbar, Build tools
  and Commands panel were re-inspected after the change.
