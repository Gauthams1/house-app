# House — shadcn migration plan

Scope: consolidate current designs first; then replace generic UI through small
reviewed slices. Implementation is delivered through shared official React primitives.
Acceptance evidence and remaining manual checks: SHADCN-VERIFICATION.md.

## Consolidation and implementation

Canonical OpenDesign artifact: project `house-architecture-bim`, entry `index.html`.
Run `d548f37f-5de4-4519-8b24-8e166f8fd7e8` succeeded with no unfinished work.
31 logical routes/panels include Projects/Trash, the dual-dock workbench and all
15 Settings tabs. Root is an actual application, not a gallery or redirect.
After complete bundle/spec/component-map review, 48 obsolete HTML entries were
removed through MCP. Exactly one HTML entry remains. All 499 pre-cleanup files
were ZIP-backed up and hash-verified; each deleted file matched its saved bytes.
Backup and retirement manifest live in workspace `design-archive/`, outside
OpenDesign's active screen list. Assets, research and historical tickets remain.

Evidence: 40 generated prototype checks; host browser checked all 15 Settings tabs
in light/dark at actual CSS widths 1280/900, with no global horizontal overflow or
script errors. All 60 tool rows rendered; stopped copying/manual token-template
selection worked. Light/dark Projects/Design/Connections screenshots were reviewed.
These are design-prototype results, not native app or official-shadcn acceptance.
The above records the pre-migration prototype review. Electron implementation and
shared OpenDesign React delivery are now recorded in SHADCN-VERIFICATION.md.

Implementation tickets: workspace `plans/tickets/design/shadcn/SD01–SD12`.

## Baseline and decisions

- App: React 19, Vite 8, Electron, Redux; no Tailwind or official shadcn setup.
- `@house/ui` already owns shared controls, fields, overlays, status and raster icons.
  Extend it; do not scatter generated primitives through feature packages.
- Existing OpenDesign app-mcp uses local HTML component functions and shadcn-style
  CSS. It is not an installed official React implementation.
- Target: official shadcn component source, one Base UI primitive family, Tailwind v4,
  semantic theme variables and House's restrained neutral/sage visual language.
  Pin exact CLI, registry snapshot, base/preset and dependencies during foundation.
  No mixed Base UI/Radix replacement APIs within the same component family.
- Retain local raster icon adapter. Replace generated default SVG control icons.
  Architectural SVG plan geometry is separate from UI icon assets.
- Keep Redux, command validation, MCP policy, model relationships, Three.js and
  project storage. shadcn replaces interface primitives, not BIM behavior.

## Shared component ownership

```text
packages/ui/src/
  primitives/       # official-source buttons, fields, tabs, overlays, tables
    dialog.tsx     # stable public entry
    dialog/        # content/header/footer split when needed for strict limits
  patterns/        # generic composed field, code-copy and empty/error surfaces
  lib/cn.ts        # class merging only
  tokens/          # semantic light/dark/House-to-shadcn bindings
  icons/          # existing raster Icon / IconButton adapters
```

Keep current public exports as compatibility adapters while feature slices migrate.
Add explicit package subpath exports for primitives and utilities; no private `/src/`
imports. Configure `components.json` in the renderer consumer and shared UI workspace,
with matching base/style, CSS source and aliases. `rsc:false`, TSX enabled. No new
monorepo scaffold or empty design-system package.

Vite renderer owns the Tailwind plugin; shared CSS is scanned explicitly. Audit
Preflight and current global `button/input/select` selectors before enabling reset.
Remove conflicting legacy selectors per migrated slice, not by adding `!important`.
Use relative built asset paths for Electron `file://`; no runtime CDN requirements.

## Theme and interaction contract

Map background/foreground, card, popover, muted, border/input, primary, destructive,
ring and sidebar tokens. Keep canvas/paper/material palette independent. One
Light/Dark/System source; portal content must inherit the active theme and z-order.
Review native system theme, pre-paint initialization, disabled contrast and focus.

Use real Dialog/AlertDialog for overlays, not CSS-only imitations. Preserve labels,
focus trap/return, Escape, keyboard menus, pointer/touch resize and accessible names.
Text inputs and menus must suppress editor delete/undo shortcuts while typing.
Do not turn every panel into a card or every sidebar into a website navigation menu.

## Migration sequence

| Slice                      | OpenDesign                                        | Electron target                                                         | Dependencies           |
| -------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------- | ---------------------- |
| SD01 Foundations           | Tokens, density, component/state examples         | CLI/registry provenance, Tailwind/aliases, theme and portal integration | Reviewed consolidation |
| SD02 Core controls         | Button/input/checkbox/select/badge/field states   | Shared primitives and stable adapters                                   | SD01                   |
| SD03 Overlays              | Dialog/AlertDialog/menu/tooltip/command flows     | Shared overlays, keyboard/focus integration                             | SD02                   |
| SD04 Projects              | Home/create/open/rename/Trash/restore layouts     | HomeActions, project cards/dialogs, file/recovery messages              | SD03                   |
| SD05 Settings              | All 15 tabs, common form structure                | Settings package fields/navigation and validation feedback              | SD02, SD03             |
| SD06 Connections           | Server, 60 tools, category R/W and grant states   | Existing connection/policy controllers using new controls               | SD03, SD05             |
| SD07 Workbench             | Dual docks, tabs, collapsed/overlay/resize states | panel-system/workspace-shell/project-browser composition                | SD03                   |
| SD08 Properties/build      | Numeric/host/floor/opening/circulation forms      | properties-panel/building-controls, CommitNumber adapters               | SD02, SD07             |
| SD09 Assets/materials      | Search, cards, filters, placement/finish states   | asset-library and renderer asset tray                                   | SD02, SD07             |
| SD10 Rendering/review      | Render settings, issues, quantities/drawings      | Existing render/inspection/report surfaces                              | SD05, SD07, SD08       |
| SD11 Shared preview        | Real React specimens matching reviewed designs    | Build preview importing @house/ui; publish built bundle into OpenDesign | SD02, SD03             |
| SD12 Retirement/acceptance | Canonical registry and themed screenshots         | Remove replaced CSS/adapters only after parity checks                   | SD04–SD11              |

Preview code uses the same primitives and token source as Electron, with isolated
fixtures. OpenDesign receives an explicitly built self-contained preview via MCP;
no filesystem imports outside its project root, no fake native connection. Only
introduce a preview workspace when this slice implements a working build.

## Component mapping

| Current surface                    | Target shadcn composition                                    | Preserve                                               |
| ---------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------ |
| Native buttons / IconButton        | Button variants + House raster icon                          | Accessible label, busy/disabled reason                 |
| Input/select/checkbox forms        | Field/Label/Input/Native Select or Select/Checkbox/Switch    | Validation, units and staged changes                   |
| ChoiceGroup / feature view buttons | Tabs or ToggleGroup according to semantics                   | Actual active state, arrow-key behavior                |
| ConfirmationDialog / ConfirmAction | Dialog / AlertDialog                                         | Cancel focus, Escape, restore focus, recoverable Trash |
| Custom element context menu        | ContextMenu + DropdownMenu for keyboard access               | Selection, Delete/Undo permissions                     |
| Dock rails / headers               | Button/Tooltip/Separator/ScrollArea; Resizable where fitting | Dock persistence, pin/overlay/width constraints        |
| Searchable assets/materials        | Command/Combobox + Card/ScrollArea                           | Catalog IDs, loading and placement commands            |
| MCP tool/category tables           | Table/Input/Checkbox/Badge/Tabs                              | All 60 names, saved/draft CAS, policy denial           |
| Render/property numbers            | Input/Slider inside commit adapter                           | Finite units, blur/Enter commit, Escape cancel         |
| Status/toasts/issues               | Alert/Badge/Empty/Skeleton/Sonner where needed               | Honest success/error, no manufactured completion       |
| Plan/Three.js/host graph           | Existing specialized renderer                                | Geometry, scene ownership, GPU resources               |

Native Select is appropriate for short lists; do not replace every control with a
complex popup. Add searchable Combobox only where actual option counts warrant it.
Keep one undo transaction per committed gesture, not one per slider tick/keypress.

## Entry, exit and testing for every slice

Entry: reviewed route/component states in canonical OpenDesign; affected behavior,
source files, dependencies and rollback path listed in the slice ticket.
Exit: real official primitives used; old equivalents removed or explicit adapters;
all existing callbacks/state/persistence retained; both themes and compact layouts
reviewed; no unsupported feature made to look operational.

Verify light/dark/System and 1280/900 desktop; keyboard-only and VoiceOver focus;
nested popovers/dialog layering; select/menu Escape; invalid/dirty/readonly/empty/
loading/permission-denied states; local save/reopen; all 60 MCP tools unchanged;
policy Apply/Stop revocation; project and session grants; staged edits survive tabs;
copy templates/manual fallback; room/furniture drag and numeric/slider undo/redo.

Use real native Electron acceptance for native behavior. Browser fixture passes are
not native acceptance. Keep the 338-test baseline and `pnpm check` green. Strict
200 lines/file, 50/function, 10 statements and complexity 9 remain unchanged; split
official generated modules rather than exempting them. Record upstream provenance.

Measure renderer bundle size and startup plus canvas/drag timings before/after shell
migration. Lazy-load heavy overlays and command surfaces only if measurements justify
it. No scene rebuilds on form hover/focus. Avoid duplicate stores or two primitive
stacks through indefinite compatibility wrappers.

Rollback one feature slice through its compatibility adapter and prior CSS/token
snapshot. Preserve user project data, IDs, source assets and native permissions.
No global find/replace, package-wide screenshot-only acceptance or full-app rewrite.

## Primary research

- https://ui.shadcn.com/docs/monorepo — shared UI aliases, configs and exports.
- https://ui.shadcn.com/docs/installation/vite — existing Vite integration.
- https://ui.shadcn.com/docs/theming — semantic variables.
- https://ui.shadcn.com/docs/components/base/dialog — Base UI composition and focus.
- https://ui.shadcn.com/docs/components/base/context-menu — menu behaviors.
- https://ui.shadcn.com/docs/components/resizable — resize primitive reference.

Checked 17 October 2026. Pin versions during SD01; registry defaults can change.
