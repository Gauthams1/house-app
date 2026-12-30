# docs/ index

One line per file/dir in docs/. Grep the file for the topic before reading it;
never read whole docs/ or this index unless the task spans documentation.

## Verification (record evidence here, do not resurrect deleted tickets)

- `home/VERIFICATION.md` — Home card/search/actions design and browser/native evidence

- `developer/VERIFICATION.md` — Developer mode, JSON migration, component catalog and browser/native evidence

- `screen-audit/` — 30 Dec 2026 audit of every screen, fix evidence and redesign briefs
- `ticket-audit-2026-10-24.md` — all 107 tickets reconciled with source/tests, remaining scope and retirement recommendations
- adaptive-bim-plan/verification — adaptive BIM approach and its proof
- building-acceptance-matrix — per-feature acceptance checklist
- building-design-review, building-implementation-verification — design pass + build proof
- building-integration-notes — integration decisions for the building slice
- functional-settings-verification — settings flows verified
- garden-house-verification — Garden House sample verified
- project-library-verification — project library verified
- raster-icons-verification — icon pipeline verified
- design-system/visibility/VERIFICATION.md — page visibility audit, viewport matrix, native/preview parity and limits
- sidebar-extraction-verification — panel extraction proof
- spatial-editing-verification — pointer/gesture editing proof
- opendesign-translation-verification — design→code translation proof

## Contracts and architecture

- building-mcp-contract — tool/read/write shape for external MCP clients
- sidebar-architecture, sidebar-file-ownership — panel/file ownership rules
- tooling — lint/type/test stack, line limits, pinned compiler
- plan.md — grouped remaining-ticket delivery order and per-work-item commit policy
- delivery/ — JSON batch dependencies/checkpoints, scheduling rules and commit evidence

## Reference material (sample data + research)

- building-research — prior art and decisions on the building model
- connections/, design-system/, materials/, mcp/, realistic-rendering/,
  relationships/, render-studio/, site-readability/, visual-audit/
- reference-villa — North Garden Villa reference data
- tickets/ — canonical JSON tickets with acceptance criteria/audit metadata; README documents workflow

- `desktop/DISTRIBUTION.md` — Apple Silicon DMG/ZIP commands, native project files, signing requirements.
- `desktop/VERIFICATION.md` — packaged app/files/assets evidence and manual coverage limits.

- monorepo/B13.md — recursive budgets, measured ownership moves, contract/native proof and limits
- authoring/B01.md — rejected-edit feedback, per-project view memory, native acceptance evidence and limits
- acceptance/NATIVE.md — repeatable native Electron harness: command, scenarios, layout, limits

- branding/Home.md — Home courtyard identity, website references, rename compatibility and native proof
- mcp/ai-write-surface, ai-read-domain, ai-hardening, ai-ui-quickwins — AI surface uplift evidence per slice
- mcp/design-briefs/ — OpenDesign briefs for agent review, presence and connect flows (design not run)
- mcp/ai-eval — contract tests, scripted agent briefs, optional LLM runner, native MCP scenario; live LLM unrun
