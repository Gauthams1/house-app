# Sidebar architecture and research

Reviewed 2026-10-15. Design authority: OpenDesign sidebar-workbench/index.html,
SIDEBAR_SPEC.md and REVIEW.md, following the selected Adaptive Canvas + Precision BIM.

## Evidence and design decisions

- [VS Code Activity Bar](https://code.visualstudio.com/api/ux-guidelines/activity-bar)
  recommends consistent distinct icons and obvious container names. House uses
  shared Google PNG icons with visible short labels, accessible names and tooltips.
- [IntelliJ tool windows](https://www.jetbrains.com/help/idea/manipulating-the-tool-windows.html)
  documents edge attachment, menu alternatives for moving tools, remembered sizing
  and default-layout restoration. House adapts those behaviours to architectural
  panels, without introducing floating native windows or drag-only controls.
- [WAI window splitters](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/)
  describes labelled resizing controls, arrow movement and optional Home/End bounds.
  House uses a native range input for the width control, with pointer capture and
  explicit directional keyboard sizing, instead of weakening accessibility lint
  for a focusable separator. Enter hides the panel. It is exposed as a slider.

These are interaction conventions, not evidence that this product's usability has
been validated with architects. Light/dark and 1024/1440 rendering need live review.

## Ownership

- ui: tokens, native-control styling, icon controls, fields and dialogs.
- panel-system: typed registry, validated versioned layout preferences, frames,
  rail navigation, resizing, overlay calculation and focus helpers.
- workspace-shell: application-independent composition, toolbar and bottom panels.
- editor-react: existing Redux bindings, preferences, selection and command hooks.
- project-browser: tree/search, active-floor navigation and arrival links.
- building-controls: plot/building/levels/circulation and working creation commands.
- properties-panel: instance/type inspection, hosted openings and finish editing.
- asset-library: one catalog UI for browsing, favourites, placement and Settings.
- settings: navigation, thin section registry, 15 per-section folders, controls and
  injected preview/action services.
- editor-ui: app integration, persistence/native adapters, provider status and canvas.

Each capability has small internal folders; package roots export public consumers.
The app supplies panel content to the shell. Settings receives its file/native and
canvas-preview services from the app; it never imports the renderer integration.
No feature copies the Redux store, model, asset catalog or file repository.

## Persistence and interaction boundaries

Document commands and undo remain in editor-state. Selection has one workspace
owner. Panel layout uses house-panel-layout-v1, separate from projects and history;
its finite width bounds, version, identities and placements validate before use.
Theme still comes from the existing preference flow. Reset layout does not reset
project data. Preference-write failure leaves a usable session and reports status.

All panel bodies remain mounted while hidden, including across edge moves. This
preserves component field state and avoids reconstructing the drawing when panel
layout changes. Project identity still keys the workspace, preserving project reset
and command isolation. Three.js mounting and document validation are unchanged.

Renderer/native API restrictions cover every renderer package. The dependency
checker enforces declared workspace imports, allowed package layers and cycles.
Tests exercise rejected layers, malformed layout preferences, rail movement,
independent edges, width budgets and directional keyboard sizing.

## Scope

Build reuses actual existing room, doorway, window, floor and circulation commands.
Room walls remain room-boundary geometry; there is no new free-standing wall tool.
Views uses the existing real 2D/WebGL paths; section generation is unavailable.
Assistant remains its existing labelled scripted preview. Provider tabs show
unconnected command sessions and real House MCP status with manual refresh.
