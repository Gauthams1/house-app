# Agent presence and change history — OpenDesign brief

Status: **design not yet run.** The OpenDesign MCP was disconnected on 2026-11-14; nothing here
was generated or visually reviewed. Code claims come from reading master 6cd7307; nothing was run
or reproduced. Project `house-architecture-bim`.
Siblings: `review-and-diff.md` (mode control, review card), `connect-and-permissions.md`.

## Goal, users and moments

**Goal.** While an agent is connected the architect can always see who is acting, pause it, and read
a labelled history of what it changed, with undo that says what it undoes. **Verified problems:**

- Nothing in the header: `AppNavigation.tsx:18-54` (brand, nav, office, file menu, avatar) and
  `Header.tsx:13-38` (name, level, plain Undo and Redo with no tooltip, save) carry no agent state.
- Status is fetched once on mount or by manual refresh, only inside Settings (`packages/settings/src/ui/connections/useConnectionStatus.ts:13-19`,
  `useConnection.ts:33-41`). Clients are recorded at `initialize` only, self-named, keyed by name, `lastSeenAt` set only
  there (`apps/desktop/src/mcp-clients.ts:7-23`, `mcp-protocol.ts:51-52`); the result carries no session id (`:53-60`), so a
  later `tools/call` cannot be tied to a client. The request counter has no timestamp (`connections.ts:50-52`).
- No pause. The only brake is `setCommandAccess(false)`, which also ends the grant, bumps `accessEpoch` and drops staged
  proposals (`document-command-channel.ts:41-46`, `mcp-proposals.ts:127-132`).
- History is anonymous: snapshots are `{elements, building}` (`packages/editor-state/src/workspace-types.ts:4-7`), pushed by
  `record()` (:23-28), default 50 (`workspace-slice.ts:21`, `preferences.ts:61`). The panel prints counts and defers to "the
  MCP workflow" (`ChangesPanel.tsx:17-20`), which keeps no durable receipts (`docs/mcp/IMPLEMENTATION_STATUS.md`, "Still open").
- An agent can undo or redo the human's own history (`mcp-app-results.ts:53-55`, `packages/editor-ui/src/application-actions.ts:74-80`).

**Users.** Architect working on the plan, interrupted by a change landing: needs a glanceable chip, not a dialog. Architect
returning after minutes: reads the timeline. Keyboard/VoiceOver architect: chip is a tab stop, announcements are polite.
Someone with two clients connected: must not be told the wrong name.

## Scope

In v1: header chip and popover on every page (the agent can navigate, `house_navigate`); pushed status; announcements;
pause and resume; session timeline with actor, label, time and ids; undo and redo tooltips naming the entry; "Undo back to here".
**Out of v1: reverting a single middle entry.** It needs inverse commands: history is full-state snapshots and
`applyBuildingCommand` has no inverse, so removing entry k while keeping k+1..n would need a rebase. Also out: saving history in the
project file (it resets on open, `workspace-slice.ts:33-35,49-52`), per-client identity (MCP04), gating `house_open_project`
(announced only), notifications outside the window, sound.

## Screens and states

Surfaces: P1 chip with an inline Pause/Resume button (in `AppNavigation`, after `office-name`, before the avatar); P2 popover (`Popover`); P3 announcement
transcript (invisible in product; draw it as a caption strip so it can be reviewed); P4 timeline in the bottom-dock Changes
panel (`WorkspaceBody.tsx:45`); P5 Undo/Redo tooltips; P6 inline confirm for "Undo back to here". Draw each in:

- default (chip in every status from the copy block); hover (tooltip with the full sentence); keyboard focus;
- loading (chip "Waiting for an agent" with a hollow dot; timeline skeleton while status loads);
- empty (no changes; no agent changes); error (pause failed, undo refused); stale (no request for 5 minutes: chip reads "idle";
  id chips of deleted elements are disabled, "R12 no longer exists"); success (applied and resumed announcements);
- disabled (Pause when already paused shows Resume; undo rows disabled in a read-only project);
- reduced motion (working dot static plus the word "working"; no sliding popover); light and dark;
- narrow 900×650: chip collapses to dot + icon below 1100 px, name in tooltip and `aria-label`; popover ≤ min(360 px, viewport − 32);
  timeline rows wrap to label line + meta line. Non-colour cues: status word, not dot colour; actor is text + `assistant` icon vs initials.

## Exact UI copy (paste after the prompt)

```text
Chip with action | {Client} · editing this project · Pause   (from 1100 px; narrower, Pause lives in the popover; paused shows Resume)
Chip aria-label / Pause aria-label | Agent: {Client}, {status}. Open agent controls. / Pause {Client}
Waiting | Waiting for an agent
Look only | {Client} · connected, look only
Editing | {Client} · editing this project / {Client} · editing all projects
Working | {Client} · working…
Review | {Client} · waiting for you
Idle / paused / ended | {Client} · idle / {Client} · paused / {Client} · edit permission ended
Several clients | An agent · editing this project   (tooltip: Claude Code, Codex)
Server stopped | (no chip)
Popover title | Agent
Identity | {Client} {version} · name reported by the client
Activity | Last request {n} seconds ago. Home sees requests, not whether the agent app is open.
Mode | Agent edit mode: Ask me first · Edit freely · Look only
Lifetime | Edit permission ends when you switch project. / Edit permission lasts until you stop the connection or quit Home.
Actions | Pause · Resume · Connection settings · Stop connection
Paused note | Paused. The agent can still read, but every change is refused until you resume.
Stop confirm | Stop the connection? {Client} loses access and its saved setup stops working until you set it up again.   [Stop connection] [Cancel]
Announce, connect | {Client} connected.
Announce, start | {Client} started editing this project.
Announce, applied | {Client} added 3 rooms on Level 1. Undo is available.   (within 1.5 s: {Client} made {n} changes.)
Announce, review | {Client} is waiting for your review.
Announce, pause | {Client} paused. / {Client} resumed.
Announce, ended | Edit permission ended because you switched project.
Announce, agent undo | {Client} undid “Add 3 rooms”.
Pause error (alert) | Couldn’t pause the agent. Try again or stop the connection.
Undo tooltip | Undo agent edit: Add 3 rooms (⌘Z) / Undo: Move Sofa F01 (⌘Z) / Nothing to undo
Redo tooltip | Redo agent edit: Add 3 rooms (⌘Y) / Nothing to redo
Timeline summary | {u} changes you can undo · {r} you can redo
Row | {Actor} · {label} · {Level} · {time}   ids: R12 R13 R14   (time: 2 min ago; absolute on hover)
Actors / marker | You · Claude Code · An agent / You are here
Row actions | Undo back to here · Redo to here · Show R12 on canvas / R12 no longer exists
Filters / undone | All · Agent · Mine / Undone
Confirm | Undo {n} changes? {k} of them are yours. You can redo until you make a new edit.   [Undo {n} changes] [Cancel]
Empty | No changes yet. Edits by you and your agent appear here.
Empty, agent filter | No agent changes in this session.
Limit | Showing the last {n} changes. Older changes can’t be undone.
Session | History is kept for this session and clears when you open another project.
No single revert | To reverse an older change, undo back to it. Single changes can’t be reversed on their own yet.
Undo error | Couldn’t undo: {reason}.
```

## Data and IPC (main process)

Main knows tool name (`mcp-command-reply.ts:48`), command, revision, `projectId`, `writes`, `grantScope`
(`document-command-channel.ts:9-10,59-63`) and `observedClients()`; the renderer gets only `ConnectionStatus`
(`packages/desktop-bridge/src/index.ts:14-22`). Proposed:

1. `ConnectionStatus` gains `paused`, `reviewMode`, `lastRequestAt`, `lastWrite {tool, label, at}`; main pushes it as
   `house:connection-changed` on start, stop, `initialize`, grant, pause and each request (`connections.ts:21-28,50-52`). Bridge and
   `preload.ts` expose `onConnectionChanged`; `useConnectionStatus` subscribes instead of one fetch.
2. `house:agent-activity {at, client, tool, kind: read|write|review|app, outcome, label?, ids?, revision?}` emitted from
   `mcpCommandReply` (`mcp-command-reply.ts:11-34`) and the receipt path; reads feed `lastRequestAt` but are never announced.
3. `house:agent-pause {paused}` (trust check as `connection-ipc.ts:25-38`). Enforced in `editableWorkspace`
   (`document-command-channel.ts:81-90`) and `executeApplicationRequest` (`application-channel.ts:28-34`), so model, app, library and
   `house_history` writes are refused with the paused string; a pending review is rejected. Pause must not reuse
   `setCommandAccess(false)`. Resume restores the previous mode.
4. Delivery meta: extend the strict `commandDeliverySchema` (`packages/project-model/src/building/building-command-schema.ts:88-90`) with optional
   `meta {actor, client?, tool, label, ids}`; the renderer passes it through `buildingCommandIssued` (`building-reducers.ts:8-35`) to
   `record(state, meta)` (`workspace-types.ts:23-28`). User edits default to `{actor: 'you', label: 'Edit'}`.
5. History entries live beside `past` (or on `WorkspaceSnapshot`) and must stay in step with `past.shift()` (:25), `slice(-maxHistory)`
   (`workspace-slice.ts:57-59`), resets (:33-35,49-52) and undo/redo moves (:113-127). A pushed snapshot is the state before
   its change, so an entry describes the change leaving that snapshot. "Undo back to here" on entry k (0 = oldest of n) keeps k
   and undoes the newer ones: it pops n - 1 - k times, and that count is the {n} in the confirm copy.
6. Actor rule: one observed client → its name; more than one → "An agent" (calls are not attributable). Ids come from the review brief's diff.

## Accessibility, tokens and budget

- Chip is a `button` (`aria-haspopup="dialog"`, `aria-expanded`); popover focus moves in, Esc closes and returns to the chip;
  Pause is the first control, Stop connection last and separated. Announcements go to one always-mounted polite region (`StatusMessage`),
  at most one per 2 s, no read announcements, failures `role="alert"`. Timeline is an `ol` with `aria-label="Change history"`;
  marker uses `aria-current="step"`; buttons say "Undo back to here: Add 3 rooms, 2 minutes ago". Contrast 4.5:1 text, 3:1 outlines.
- Reuse `Popover`, `Button`, `Badge`, `Tooltip`, `ChoiceGroup`, `ConfirmAction`, `Separator`, `ScrollArea`, `StatusMessage`, `EmptyState`,
  `Icon` (assistant, changes, warning). No pause glyph exists in `packages/ui/src/icons/catalog.ts`: use words, or add a PNG with provenance.
- Budget: `packages/ui` 140/140 and `packages/editor-ui` 132/132: no new source files. Chip and popover inside `AppNavigation.tsx`;
  `ChangesPanel.tsx` becomes the timeline; tooltips in `Header.tsx`; main-process code in a new `apps/desktop/src/agent-presence.ts`
  (the channel file is 137/200 lines). ≤200 lines per file, ≤50 per function.

## Acceptance, entry and exit

Scripted loopback MCP client plus `pnpm acceptance:native` (`docs/acceptance/NATIVE.md`). Limits: CDP-injected input; VoiceOver needs a manual pass.

1. Lifecycle: start server → "Waiting for an agent"; `initialize` as "Claude Code" → chip and announcement within 2 s;
   grant → "editing this project"; a write → "working…", then "idle" after 5 minutes without requests.
2. Pause by pointer and keyboard (Tab, Enter, Space, Esc): writes get the paused string, reads work, staged proposals
   survive, an open review card is rejected; Resume restores the previous mode; Esc returns focus to the chip.
3. Timeline: two agent writes and one ⌘-drag give three rows with actor, label, time, ids; the Undo tooltip names the newest;
   "Undo back to here" on the oldest agent row asks to confirm (span of two or more, or any of yours); Redo to here restores.
4. `historyLimit` 3 and four edits: the oldest drops and the limit note shows. Switching project clears the timeline and the
   chip shows "edit permission ended" for a project-scoped grant.
5. An agent `house_history` undo adds "Claude Code undid…" and dims the undone row.
6. Two clients initialize: the actor reads "An agent".
7. Dark, 900×650 and reduced motion.

Entry for all slices: this brief's run finished and reviewed (`truncated:false`, light and dark), run id recorded, open
questions 1 and 3 answered. Exit for all: `pnpm check`, `node tooling/check-budget.mjs`, limits recorded.

- P1 status push, chip, popover, announcements. Exit: scenarios 1 and 6.
- P2 pause and resume across model, app, library and history writes. Exit: scenario 2.
- P3 history meta, timeline, undo and redo tooltips. Exit: scenarios 3, 4, 5.
- P4 "Undo back to here" with confirm and "Redo to here". Exit: scenario 3; dark and narrow (7).

## Open questions

1. Attribution without per-client credentials: accept "An agent" in v1, or wait for MCP04 per-client tokens?
2. Liveness: no heartbeat or session. Define "working" (request in the last 10 s?) and when "connected" lapses.
3. Pause scope: should it also stop `house_open_project` and `house_trash_project`? This brief says yes; confirm.
4. User-edit labels: reducers call `record(state)` with no context (`workspace-types.ts:23`). Default "Edit", or label each reducer?
5. Session-only history is a stated limit; persisting it needs a project-file schema change.

## OpenDesign prompt (paste, then the copy block)

Run in `house-architecture-bim` through `start_run`. If OpenDesign restarted, resolve its current local daemon; do not reuse an old port. Await the
terminal run, read the whole bundle (`truncated:false`), render light and dark at 1280×850 and 900×650. Confirm folder names by listing the project.

```text
Design agent presence and change history for House, an Electron architecture/BIM app whose building model is edited by external
AI agents (Claude Code, Codex, OpenCode) over a local MCP server. Output folder agent-presence/ (index.html + DESIGN.md). Preserve the
canonical root index.html, every existing folder and all assets. Generate a real interactive prototype, never placeholders.
EXTEND, do not restyle: the global app header (brand, Home/Design/Settings, office name, file menu, author avatar) and the Design
page toolbar (project name, level, Undo, Redo, Save) from resync-2026-11/, and its bottom-dock Changes panel. Keep neutral/sage
tokens, raster PNG icons, shadcn/Base UI controls.
SCREENS: (1) header presence chip in every status: waiting, connected look-only, editing this project, editing all projects,
working, waiting for you, paused, permission ended, several clients ("An agent"); (2) its popover: identity, activity, three-way mode
control, lifetime sentence, Pause/Resume, Connection settings, Stop connection with confirm; (3) the Changes panel as a timeline
of mixed You / Claude Code entries with label, level, time, ids, "You are here", undone rows, filters, "Undo back to here" with
inline confirm and "Redo to here"; (4) Undo and Redo tooltips naming the entry; (5) a caption strip showing the live-region
announcements; (6) empty, limit-reached and read-only timelines. There is NO control to revert a single middle entry.
STATES for every surface: default, hover, keyboard focus, loading, empty, error, stale, success, disabled, reduced motion (static
dot + word), light AND dark, 1280x850 and 900x650 (chip collapses to dot + icon; popover and rows fit without horizontal scroll).
Colour is never the only cue: every status has words; actor is text + icon. Text 4.5:1, outlines 3:1 in both themes.
DEMONSTRATE in memory, labelled demo: open the popover by pointer and keyboard, Pause/Resume, filters, Undo back to here with
confirm and Redo to here, tooltips. Use the COPY block verbatim; list any string you invent in DESIGN.md.
```
