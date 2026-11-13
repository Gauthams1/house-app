# Connect and permissions wizard — OpenDesign brief

Status: **design not yet run.** The OpenDesign MCP was disconnected on 2026-11-14; nothing here
was generated or visually reviewed. Code claims come from reading master 6cd7307; nothing was run
or reproduced. Project `house-architecture-bim`.
Siblings: `review-and-diff.md` (modes), `presence-and-history.md` (header chip, live status).

## Goal, users and moments

**Goal.** A non-developer architect connects Claude Code, Codex or OpenCode in minutes, sees the connection prove itself,
and chooses in plain words what the agent may do and for how long. **Verified problems** (all under `packages/settings/src/ui/connections/`):

- Six stacked steps plus a second tab (`ConnectionsPanel.tsx:28-58`, `ConnectionViews.tsx:13-30`); clients are three
  names (`packages/desktop-bridge/src/client-setup.ts:1-2`); Claude Desktop is explicitly unsupported (`ConnectionHelp.tsx:28-31`,
  `docs/relationships/CONNECTIONS.md:164-165`).
- No polling: status loads once on mount or on manual refresh (`useConnectionStatus.ts:13-20`, `useConnection.ts:33-41`);
  the handshake list is "historical evidence" and Home's own check is not a client (`ConnectionDiagnostics.tsx:42,70-73`).
- Port: default 5890 (`useConnection.ts:14`); a busy port surfaces the raw Node error (`apps/desktop/src/connections.ts:54-57`,
  `useConnection.ts:27-28`); only a help bullet exists (`ConnectionHelp.tsx:17-20`). Start also stops first: it revokes the grant,
  clears observed clients and rotates the token (`connections.ts:29-33,48-49`), and every config embeds the token (`client-setup.ts:6-10`).
- Permissions: 14 categories plus `disabledTools` over 60 tools (`packages/desktop-bridge/src/permissions/scopes.ts:1-106`, `docs/connections/APP-MCP.md:4`), in jargon
  ("exposure", "categories", `McpPermissionsPanel.tsx:22-31`); presets are Read-only policy, Deny all tools, Allow all categories
  (`:46-93`); Apply also revokes the grant (`:88-90`); the grant is a separate control (`ModelWriteAccess.tsx:84-91`).
  The default policy allows every writable category (`scopes.ts:120-125`), so the grant is the only barrier.
- No brief: prompts are static copy blocks (`ConnectionPrompts.tsx:4-9`); the Commands panel says "command sessions are not
  connected in this build" (`packages/editor-ui/src/workspace/commands/CommandsPanel.tsx:28`).

**Users and moments.** First-time architect: copies a command, switches to a terminal, comes back; the window may blur, so
the handshake must keep waiting. Returning user after a token rotation: old clients get 403 and need a clear way back.
Someone who wants a tighter leash: picks a preset and a lifetime without reading 60 tool names.

## Scope

In v1: three-step wizard replacing the six-step stack; client cards; copy-paste config; live handshake by polling;
port-busy recovery; presets with a plain-language summary; grant lifetime; the existing 60-tool matrix unchanged under
"Advanced"; prompt composer that copies a prompt. Out: installing or launching clients or writing their config (docs say Home
never does, `docs/relationships/CONNECTIONS.md:168`); a Claude Desktop bridge; per-client scopes and Keychain tokens (MCP04); `house_get_brief` and
`house_suggest_options` tools (design exploration only); cloud or tunnels; embedded provider chats (MCP05–07, `docs/plan.md:78-79`).

## Screens and states

Surfaces: W1 stepper shell in Settings → Connections; W2 agent cards; W3 connect step (server, config, handshake, errors);
W4 permissions step (presets, summary, lifetime, Advanced); W5 composer (final step and Commands panel). Draw each in:

- default; hover; keyboard focus (cards are a radio group, arrows move); loading (starting server, waiting for handshake,
  saving); empty (server stopped, no client seen); error (port busy, start failed, 403, invalid port, policy not loaded);
- stale (token changed since the config was copied; copy block shows the new config); success (connected, saved);
- disabled (browser preview: "Native app required"; reviewer role: grants off); reduced motion (static waiting indicator
  plus words); light and dark; narrow 900×650 (stepper collapses to "Step 2 of 3 · Connect"; cards stack).
- Handshake: waiting → connected → "different client connected" → still waiting after 3 minutes → refused (403).

## Exact UI copy (paste after the prompt)

```text
Title / intro | Connect an agent / Home runs a local server on this Mac. Your agent connects to it; nothing leaves your computer.
Stepper | 1 Choose your agent · 2 Connect · 3 Choose what it may do
Step 1 | Which agent do you use?   Cards: Claude Code · Codex · OpenCode · Claude Desktop
Claude Desktop | Needs a bridge. Home doesn’t configure Claude Desktop yet. Use Claude Code, Codex or OpenCode for now.
Step 2 | Connect {Client}   [Start Home’s local server] / Starting… / Server running on 127.0.0.1:{port}   Port {port} · Change
Config label | Run this in your terminal / Merge this into ~/.codex/config.toml / Merge this into opencode.json
Copy / note | Copy active configuration / Copy includes your private Home token. Keep it out of shared logs.
Install link | Don’t have {Client} yet? Install {Client}
Waiting | Waiting for {Client}… Run the command above, then start a session.
Waiting long | Still waiting after 3 minutes. Check that the command ran and restart {Client}.   [Check again]
Connected | {Client} connected. {version} · just now
Other client | A different client connected: {name}. Names are reported by the client.   [Use {name}]
Refused | {Client} reached Home but was refused. The token changed. Copy the configuration again and replace the old one.
Token changed | The address or token changed. Update your agent’s configuration.
Port busy | Port {port} is already in use. Another app or Home window is using it.   [Use port {next} and retry]
Port help | Find what is using it: lsof -nP -iTCP:{port} -sTCP:LISTEN
After retry | Using port {next}. The configuration below shows the new address; update your agent with it.
Port invalid / failed | Choose a port from 1024 to 65535. / Couldn’t start the server: {reason}.   [Try again]
Restart warning | Restarting makes a new token. Update your agent’s configuration afterwards.
Step 3 | What may {Client} do?   Presets: Look only · Ask me first · Edit freely · Custom
Preset hints | Reads your model. Can’t change anything. / Changes the model, but each change waits for your OK. /
  Changes the model right away. You can undo each change. / Your own tool choices ({n} of 60 tools).
Groups / chips | See your project · Move around Home · Manage projects · Change the building / Can see · Can change · Blocked
Lifetime | This project only. Ends when you switch project. / Every project until you stop the connection.
Lifetime note | Stopping the connection, restarting Home or saving new permissions also ends edit permission.
Advanced / save | Advanced: choose individual tools ({n}) / Save and finish · Saving… · Saved. {Client} can look only / ask first / edit freely.
Apply warning | Saving permissions ends any edit permission you gave earlier. Home grants it again for your choice.
Policy not loaded | Home couldn’t load saved permissions.   [Reload]
Disabled | Edit permission is off because this project is read-only. / Native app required. Open Home for macOS to connect an agent.
Composer | What should the agent do?   Label: Your instruction   Starters: Describe this project · Add a room… · Check for issues
Chips | Project: {name} · Revision {n} · Selection: {id} {name}   (Remove {chip})   No selection. Select an element to attach it.
Composer hints | The agent re-reads the project before editing; the revision is for reference. The prompt never includes your Home token.
Copy prompt | Copy prompt for {Client} / Copied   (disabled: Connect an agent first.)
Announce | {Client} connected. / Waiting for {Client} timed out. / Permissions saved.
```

## Data and IPC (main process)

1. Handshake by polling `connectionStatus()` (`connection-ipc.ts:42`) every 1.5 s while step 2 shows and until success, leave or 3 minutes. Success is a `clients[]`
   entry whose `lastSeenAt` is newer than step 2's start (`mcp-clients.ts:18-22` refreshes it on every `initialize`; Home's own check is filtered, `:12`). No main change.
   Names are self-reported; "Another client" covers a mismatch. Brief (b)'s `house:connection-changed` push can replace the poll later.
2. Port busy: `startConnection` rejects with the raw `listen` error (`connections.ts:54-57`) and Electron serialises thrown errors to a message string (to verify). Return
   `ConnectionStatus & {problem?: {code: 'port-busy', port, suggestedPort}}` (`packages/desktop-bridge/src/index.ts:14-22`, parser :56-75); main probes the next ten ports.
3. Refusals: record `refusedAt` where `httpStatus` returns 403 (`mcp-http.ts:36-38`) and expose it in `ConnectionStatus`; the renderer also compares the token it copied with `status.token`.
4. Presets are renderer mappings: Look only = `readOnlyMcpPolicy()` and `setCommandAccess(false)`; Ask me first / Edit freely = `defaultMcpPolicy()`
   (`scopes.ts:120-130`) + `setCommandGrant(scope)` (`document-command-channel.ts:125-131`) + `house:agent-mode` (review brief). `presetOf(policy)` compares
   scopes and `disabledTools`, else Custom. Order: `setMcpPolicy` (revokes the grant), then grant, then mode. Groups: See = project, assets, reports;
   Move around = application; Manage projects = library; Change the building = plot, building, levels, spaces, components, materials, openings, circulation, relationships.
5. Composer: project name and id (`useSettingsServices()`, as `ConnectionsPanel.tsx:112-117`), `useWorkspace().revision`, selection via `WorkspaceBody.tsx:11-16`
   passed to `CommandsPanel` (new prop). Output is text like `ConnectionPrompts.tsx:4-9` plus the user's words; never the token. No IPC in v1.
6. Entry points: Settings → Connections; a "Connect an agent" button in the Commands panel (`openSettings` takes no tab today, `CommandsPanel.tsx:5-8`).

## Accessibility, tokens and budget

- Stepper is an `ol` with `aria-current="step"`; cards are a `radiogroup`; the handshake is one polite `role="status"` ("Claude Code connected" announced once; timeout
  also polite); errors `role="alert"` next to the control with `aria-describedby`. Focus moves to the step heading on Next. Copy button states announce "Copied".
- Contrast 4.5:1 text, 3:1 outlines, both themes; targets ≥44 px; no placeholder-only labels; reduced motion removes spinners (words stay).
- Reuse `ChoiceGroup`, `Button`, `Input`, `Disclosure`, `Tabs`, `Badge`, `StatusMessage`, `CopyBlock`, `DocumentationLink`, `McpPermissionsPanel` as is. Budget:
  `packages/settings` has 77 files and 3831 lines and the package review triggers at 80 files (`tooling/budgets/policy.json`): net +2 files at most. Replace
  `ConnectionsPanel`, `SetupStep`, `ClientSetup`, `ClientAlternative`, `ClientInstructions`, `ConnectionDiagnostics`, `ModelWriteAccess`, `ConnectionPrompts`;
  `CommandsPanel.tsx` hosts the composer. `packages/ui` 140/140, `packages/editor-ui` 132/132: no new files. ≤200 lines/file.

## Acceptance, entry and exit

Scripted loopback client and `pnpm acceptance:native` (`docs/acceptance/NATIVE.md`); limits: CDP-injected input, VoiceOver is a manual pass.

1. Keyboard only: choose Claude Code with arrows, Start, copy (clipboard holds endpoint and token); a scripted `initialize`
   as "Claude Code" shows connected within 2 s, announced once.
2. Port busy: occupy 5890; Start shows the exact copy; a real click on "Use port 5891 and retry" starts it and the copy block shows 5891.
3. Waiting timeout at 3 minutes (fake clock) and the "different client" path.
4. Stop then Start: the old token gets 403; the refused and token-changed copy appear.
5. Presets, by click: Ask me first saves a policy equal to `defaultMcpPolicy()`, grant on, mode ask; Look only refuses a write;
   editing one tool in Advanced shows Custom.
6. Lifetime: a project grant ends on project switch ("Edit permission ended"); a session grant survives it.
7. Reviewer role and browser preview show the disabled copy.
8. Composer: select R12, open Commands; chips show project, revision, selection; removing one drops it from the copied
   text; the text holds no token.
9. Dark theme and 900×650.

Entry for all slices: this brief's run finished and reviewed (`truncated:false`, light and dark), run id recorded, open
questions 1 and 2 answered. Exit for all: `pnpm check`, `node tooling/check-budget.mjs`, limits recorded.

- C1 shell, cards, config and polling handshake. Exit: scenarios 1, 3, 4.
- C2 structured port-busy result and recovery. Exit: scenario 2.
- C3 presets, lifetime, summary and order of operations. Exit: scenarios 5, 6, 7.
- C4 composer and the Commands panel entry. Exit: scenario 8; dark and narrow (9).

## Open questions

1. Claude Desktop: which supported path (a bridge, a remote connector)? Today the app says none; the card ships as "Needs a bridge" until decided.
2. Does Look only keep `application` writes (navigate, select)? `readOnlyMcpPolicy()` removes them (`scopes.ts:126-130`), blinding an agent that must select to look.
3. Tokens rotate on every start; should one survive restarts (needs MCP04 Keychain storage)? Client names are self-reported: is the match rule acceptable?
4. Composer: copy-only now, or also `house_get_brief` and `house_suggest_options` (catalog 60 → 62, policy exposure, a review card for options)?
5. Should "Ask me first" be pre-selected for everyone, including users whose saved policy is already fully permissive?

## OpenDesign prompt (paste, then the copy block)

Run in `house-architecture-bim` through `start_run`. If OpenDesign restarted, resolve its current local daemon; do not reuse an old port. Await the terminal run,
read the whole bundle (`truncated:false`), render light and dark at 1280×850 and 900×650. Confirm folder names by listing the project.

```text
Design the connect-and-permissions wizard for House, an Electron architecture/BIM app whose model is edited by external AI agents
(Claude Code, Codex, OpenCode) over a local authenticated MCP server. Output folder agent-connect/ (index.html + DESIGN.md). Preserve the
canonical root index.html, every existing folder and all assets. Generate a real interactive prototype, never placeholders.
EXTEND, do not restyle: Settings > Connections from app-mcp/ and resync-2026-11/ (tabs "Client setup" and "Tool permissions - 60 tools", copy
blocks with token reveal, grant buttons) and the bottom-dock Commands panel of the Design page. The 60-tool matrix stays as is under "Advanced".
Keep neutral/sage tokens, raster PNG icons, shadcn/Base UI controls. Replace the six stacked steps with three plus a composer.
SCREENS: (1) step 1 agent cards incl. a Claude Desktop "Needs a bridge" card; (2) step 2 with server start, port, copy block and the live
handshake in each state: waiting, connected, different client, still waiting, refused, token changed; (3) port-busy recovery with "Use port N and retry"
and the lsof help; (4) step 3 presets (Look only, Ask me first, Edit freely, Custom) with a plain-language summary of four groups, lifetime choice
("Ends when you switch project"), Advanced disclosure holding the existing matrix; (5) composer "What should the agent do?" with removable chips
(project, revision, selection), starters and Copy prompt, in the wizard and in the Commands panel; (6) browser-preview and reviewer disabled states.
STATES for every surface: default, hover, keyboard focus, loading, empty, error, stale, success, disabled, reduced motion (no spinner, words stay),
light AND dark, 1280x850 and 900x650 (stepper collapses to "Step 2 of 3"). Colour is never the only cue; text 4.5:1, outlines 3:1.
DEMONSTRATE in memory, labelled demo, no real token: keyboard-only walk through all steps with a simulated handshake, preset switching, removing
chips. Use the COPY block verbatim; list any string you invent in DESIGN.md.
```
