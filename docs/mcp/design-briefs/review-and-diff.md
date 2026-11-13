# Review gate, canvas diff and stale state — OpenDesign brief

Status: **design not yet run.** The OpenDesign MCP was disconnected on 2026-11-14; nothing here
was generated or visually reviewed. Code claims come from reading master 6cd7307; nothing was run
or reproduced. Project `house-architecture-bim`.
Siblings: `presence-and-history.md`, `connect-and-permissions.md`.

## Goal, users and moments

**Goal.** The architect decides whether each agent edit lands and sees exactly what it touches on
the plan and in 3D, without leaving the canvas. **Verified problems:**

- No gate: a named write runs `mcpCommandReply` → `executeBuildingRequest` → renderer
  `buildingCommandIssued` with no human step (`apps/desktop/src/mcp-command-reply.ts:53-64`,
  `document-command-channel.ts:59-80`, `packages/editor-ui/src/native-building-commands.ts:7-34`).
- Proposals show before/after only to the agent (`mcp-proposals.ts:78-85`); `house_apply_changes`
  runs unreviewed (`:87-104`); the shipped prompt has the agent show the impact in its own chat and wait there (`ConnectionPrompts.tsx:6-7`).
- The Assistant is a scripted demo, fixed F01 / y = 2.8 (`packages/editor-ui/src/workspace/assistant/Assistant.tsx:11-25`).
- No marks: `PlanElement` props hold `selected` only (`PlanElement.tsx:7-14`), as does 3D
  `SpatialViewState` (`packages/scene/src/scene-types.ts:14-26`). The grant has no mode (`document-command-channel.ts:9-10`).
- Staleness is fragile: `activeLevelChanged` bumps `revision` without history
  (`packages/editor-state/src/building-reducers.ts:39-44`; the agent's `house_set_view` uses it,
  `application-actions.ts:65`) while the gate compares revisions (`document-command-channel.ts:95-96`).

**Users.** Architect mid-drag or typing when a call lands: a non-modal card, no focus theft, one
polite announcement; after minutes it still waits, countdown visible. Keyboard/VoiceOver architect
reaches it from the header chip (presence brief). Reviewer role is read-only
(`rendererStore.ts:70-75`): no card, the agent gets the existing error (`document-command-channel.ts:82-83`).
The agent reads fixed strings for accepted, rejected, expired, stale.

## Scope

In v1: modes; one card per write (named tools, `house_command`, `house_apply_changes`,
`house_history`); change list; pending and applied marks on 2D and 3D; legend; Next change; stale;
expiry; Accept all this session. Out: partial accept or editing a proposal; several open cards (a
second write is refused); per-client modes (MCP04); gating app/library tools such as
`house_open_project`; marks surviving restart; finish diffs beyond a row; undo-semantics changes.

- **Ask me first**: grant on + new `review: 'ask'`; the write blocks until decided. Default after granting.
- **Edit freely**: grant on + `review: 'free'`, today's behaviour; applies at once, marks follow.
- **Look only**: `setCommandAccess(false)` (`document-command-channel.ts:41`); writes refused.

## Screens, states and diff vocabulary

Surfaces: S1 mode control (`ChoiceGroup`), S2 review card (non-modal, over the canvas above
`selection-tools`), S3 change list (card and Assistant panel), S4 plan diff, S5 3D diff, S6 legend

- Next change, S7 applied-marks bar. Draw each in:

* default (S2 "adds 3 rooms on Level 1"; one scene with added, changed, removed); hover (a row
  highlights its element); keyboard focus (`--focus` ring); loading (S2 skeleton when diffing >300 ms);
* empty (Assistant, nothing to review); error (S2 Reject-only fallback; apply failure as alert);
* stale (Accept disabled; ghosts dim to 50%, tag "Out of date"); success (S7 + status);
* disabled (S1 forced to Look only; Accept disabled while applying);
* reduced motion (fade ≤150 ms; Next change jumps; global rule `packages/editor-ui/src/styles.css:100-106`);
* light and dark; 1280×850 and 900×650 (one tool window, canvas ≥480 px, card never covers view bar, zoom or selection tools).

Colour is never the only cue. New tokens in all three theme blocks of `packages/ui/src/tokens/theme.css`
(contrast computed from hexes, 4.8–10.4:1 against canvas/floor/surface, not measured in a render):
light `--diff-add #1b6b45`, `--diff-change #8a5200`, `--diff-remove #a3283a`; dark `#7fd6a6`, `#f0bd62`, `#f59aa8`.

- Added, pending: dashed 2.5 px outline, 45° hatch, "+" badge; announced "proposed addition".
- Changed, pending: solid outline, dashed ghost at the old position, "~"; "proposed change".
- Removed, pending: dashed outline, cross-hatch, "−", struck label; "proposed removal".
- Applied: solid outline, normal fill, "+"/"~"; removed shows a dismissible dashed ghost.
- Selection ring (`workspace.css:58-60`) stays outside. Labels are `--surface` chips with `--fg`:
  plan labels read poorly in dark because `.furniture rect` hard-codes `#d4cbb8`
  (`product-workspace.css:36-39`), so `--ink` on it is about 1.1:1, saved only by the halo (`workspace.css:65-72`).
- 3D: pending add translucent with dashed edges; changed edge outline + wireframe ghost; removed
  wireframe ghost; DOM chips for labels. Level tabs show "{n} changes"; Next change switches level.

## Exact UI copy (paste after the prompt)

```text
Mode group label | Agent edit mode
Ask me first | Each change waits for your OK.
Edit freely | Changes apply right away. You can undo each one.
Look only | The agent can read your model but not change it.
Look only, forced | This project is read-only, so the agent can only look.
Title | {Client} wants to add 3 rooms on Level 1 / make {n} changes on {Level} / undo “{label}”
Subtitle | Nothing has changed yet. Expires in {m}:{ss}.
Counts | {n} added · {n} changed · {n} removed
Buttons | Accept · Reject · Accept all this session
Navigation | Next change (F8) · Previous change (Shift+F8) · Change {i} of {n} · {Level}
Rows | + R12 Living room · Level 1 / ~ F01 Sofa · Y 2.40 m → 2.80 m / − D03 Door · Level 1
Overflow / details | …and {n} more. Show all / Details → Tool: house_create_room · Based on revision {n}
Loading / tab badge | Checking the change… / {n} changes
Legend | Agent changes: Added · Changed · Removed · Clear marks
After Accept | Added 3 rooms on Level 1. Undo is available.
Marks bar | {Client} added 3 rooms on Level 1. [Undo agent edit: Add 3 rooms] [Next change] [Clear marks]
Accept all | Edit freely is on for this project. It ends when you switch project.
Accept all, session | Edit freely is on until you stop the connection or quit Home.
Rejected | Rejected. {Client} was told nothing changed.
Stale | Model changed. Ask the agent to preview again.   (detail: Accept is off because the model changed after this preview.   [Dismiss])
Expired | No decision in time. Nothing changed. Ask the agent to try again.
Error / fallback | Couldn’t apply the change: {reason}. The model is unchanged. / Couldn’t show this change. You can still reject it.
Empty | Nothing to review. Changes your agent proposes appear here and on the canvas.
Plan aria-label | Select R12 Living room, proposed addition
To the agent, rejected | The user rejected this change. No changes were applied.
To the agent, expired | No decision was made in time. No changes were applied.
To the agent, stale | Model changed while waiting for review. No changes were applied. Read the project again.
To the agent, busy | A change is waiting for the user’s review. Wait for the decision before sending another.
```

## Data and IPC (main process)

Main knows: tool name (`mcp-command-reply.ts:48`), command and revision (`document-command-channel.ts:59-63`),
before file (`current.file`, :61), after file (`assertCommandPermission`, `mcp-command-access.ts:7-24`),
`projectId`, `writes`, `grantScope` (:9-10), client names from `initialize` only (`mcp-clients.ts:7-23`).
It lacks the calling client, a label and touched ids (computable by the id walk at `mcp-command-access.ts:39-53`). Proposed:

1. New `apps/desktop/src/agent-review.ts` (the channel file is 137/200 lines): `requestReview(request,
before, after, meta)` resolves accept | reject | expired | stale. Called in `executeBuildingRequest` between :63 and
   `send` (:78); the 5 s ack timer (:69-76) starts after Accept. Also from `apply` (`mcp-proposals.ts:97`) and `house_history` (`mcp-app-results.ts:53-55`).
2. main→renderer `house:agent-review {reviewId, projectId, baseRevision, client, tool, summary{text, counts,
levelIds}, changes[{id, kind, name, levelId, op, before?, after?}] ≤100 + more, expiresAt}`, beside `house:building-command` (`connection-ipc.ts:58-63`).
3. renderer→main `house:agent-review-decision {reviewId, decision}` and `house:agent-mode` (`ask | free | look`) via
   `register()` (`connection-ipc.ts:25-38`); mode sits beside `grantScope`, resets with the grant (:41-46,133-137).
4. main→renderer `house:agent-review-stale {reviewId}` when `syncWorkspace` (:24-31) gets content differing from `before`.
5. `ConnectionStatus` gains `reviewMode`, `pendingReview` (`packages/desktop-bridge/src/index.ts:14-22`, parser :56-75).
   A second write gets the "busy" text, not "restart Home" (:85-88).
6. Renderer: review and diff live in a non-document store (like `ui-slice.ts`), never in `past`, never bumping
   `revision`. `PlanElement` gets `diff?` (`PlanDrawing.tsx:43-51`); removed ghosts use `ElementShape` (`:8-32`);
   `SpatialViewState.diff?` joins `sceneKey` (`scene-key.ts:5`) so only affected meshes rebuild.

## Accessibility, tokens and budget

- Card `role="region"` `aria-label="Agent review"`, not a dialog, so the hook that skips dialogs keeps
  working (`packages/editor-react/src/commands/useEditorShortcuts.ts:11-18`). Arrival is one polite status; only failures use `role="alert"`.
- ⌘Enter accepts and Esc rejects only while focus is in the card (Esc cancels gestures elsewhere); F8 and Shift+F8
  while marks show; avoid ⌘Z/U/Y/R/B/A/[/] (`preferences.ts:62-64`). Rows are buttons that select and frame; order = Next-change order.
- Targets ≥44 px in the card; text ≥4.5:1, outlines ≥3:1, both themes; extend plan labels (`PlanElement.tsx:29`).
- Reuse `Button`, `Badge`, `ChoiceGroup`, `Disclosure`, `Table`, `Tooltip`, `StatusMessage`, `EmptyState`, `Icon`
  (assistant, changes, warning, close). Hatches go in `MaterialPatterns.tsx`. Budget: `packages/ui` 140/140,
  `packages/editor-ui` 132/132 (`tooling/budgets/policy.json`): no new source files there. `Assistant.tsx` becomes
  the card, `ProposalDiff.tsx` the list; edit `PlanElement`, `PlanDrawing`, `CanvasOverlay`, scene files, `theme.css`. ≤200 lines/file.

## Acceptance, entry and exit

Scenarios use a scripted loopback MCP client (as `apps/desktop/src/building-mcp.integration.test.ts`) and
`pnpm acceptance:native` (`docs/acceptance/NATIVE.md`); limits: CDP-injected input, no VoiceOver run.

1. Pointer: Ask me first, one batch of 3 rooms: card within 500 ms, ghosts and "+" badges, no new undo entry;
   click Accept: one undo entry, agent receipt is revision+1, status line announced.
2. Keyboard: Tab to Reject, Enter; ghosts vanish, document unchanged, agent gets the rejection text.
3. Accept all this session: the next call applies at once with marks; switching project ends it.
4. Stale: ⌘-drag a room while the card is open; exact stale copy, Accept disabled, agent gets the stale text.
5. F8 cycles four changes over two levels with an announcement each; the card is not stale after the switch.
6. Look only and reviewer role: no card, existing error strings.
7. A second write during a review gets the busy text.
8. Dark theme, reduced motion (emulated media), 900×650 hit tests, label pixel contrast.

Entry for all slices: this brief's OpenDesign run finished, entry read with `truncated:false`, light and dark
reviewed, run id recorded, open questions 1–2 answered. Exit for all: `pnpm check`, `node tooling/check-budget.mjs`,
limits recorded.

- R1 gate and card for one command, `agent-review.ts`, IPC, agent strings. Exit: a test per outcome; scenarios 1, 2, 6, 7.
- R2 change list and 2D marks, pending and applied. Exit: scenario 1 marks; dark label contrast.
- R3 3D marks without full rebuild; frame timing recorded (AGENTS.md). Exit: scene tests, native 3D check.
- R4 stale, expiry, Accept all, Next change, mode control. Exit: scenarios 3, 4, 5, 8.

## Open questions

1. Stale rule: raw `revision` bumps on level switch. Use a document-only revision or a content hash? Blocks scenario 5.
2. Block the call or return "pending"? Blocking needs a timeout shorter than the client's (not verified);
   async needs a new read tool and a catalog change.
3. Existing grant holders: default to Ask me first, or keep today's behaviour?
4. Does Accept apply the previewed `after`, or re-run the command on the current state?
5. F8 collides with media keys on many Macs; confirm the key choices.

## OpenDesign prompt (paste, then the copy block)

Run in `house-architecture-bim` through `start_run`. If OpenDesign restarted, resolve its current local daemon; do not
reuse an old port. Await the terminal run, read the whole bundle (`truncated:false`), render light and dark at 1280×850
and 900×650. Folder names come from repo docs; confirm by listing the project.

```text
Design the human review gate for AI-agent edits in House, an Electron architecture/BIM app. External agents
(Claude Code, Codex, OpenCode) edit the user's building model over a local MCP server; the human side is weak.
Output folder agent-review/ (index.html + DESIGN.md). Preserve the canonical root index.html, every existing folder
and all assets. Generate a real interactive prototype, never hand-written placeholders.
EXTEND, do not restyle: the Design workbench in resync-2026-11/ (Model and Properties docks, plan and 3D canvas, view
bar, floor selector, bottom dock Issues/Changes/Commands, right dock Assistant) and Settings > Connections in app-mcp/.
Keep neutral/sage tokens, raster PNG icons, shadcn/Base UI controls, 4/8 spacing.
SCREENS: (1) 2D plan with a non-modal review card docked bottom-centre above the selection tools: pending "add 3 rooms
on Level 1", hatched ghosts, + badges, legend, Next change; (2) same in 3D; (3) mixed add/change/remove over two levels
with level-tab badges; (4) card variants: long list, loading, stale, expired, error, undo request, reviewer read-only
(no card, mode forced to Look only); (5) applied-marks bar after Accept; (6) three-way mode control in the header
popover and card footer; (7) empty Assistant panel.
STATES for every surface: default, hover, keyboard focus, loading, empty, error, stale, success, disabled, reduced
motion (no slide, no animated pan), light AND dark, 1280x850 and 900x650 (one tool window, canvas >=480 px, card never
covers view bar, zoom or selection tools).
DIFF (colour never the only cue): added = dashed 2.5px outline + 45-degree hatch + "+"; changed = solid outline + dashed
ghost at the old position + "~"; removed = dashed outline + cross-hatch + "-" + struck label. Tokens light/dark: diff-add
#1b6b45/#7fd6a6, diff-change #8a5200/#f0bd62, diff-remove #a3283a/#f59aa8. Labels are surface-filled chips, never bare
text on plan fills. 3D: translucent + dashed edges, wireframe ghosts, DOM chips.
DEMONSTRATE in memory, labelled demo, real project untouched: Accept, Reject, Accept all this session, Next change
across levels, stale on edit, mode switching, full keyboard use. Use the COPY block verbatim; list invented strings.
```
