# Home icons

123 icons drawn for Home on a 16 × 16 grid, stroke 1.5, edges on whole or half
pixels. Solid parts are what a section cuts or what the icon is about; lines are the
rest. Building parts look like their plan symbol, so the tree, the Build tools and
the drawing agree.

- `drawings/`: path data in four groups (structure, contents, actions, views). Each
  icon has `line`, `solid` or `cut` (a fill with holes); see `drawing.ts`.
- `catalog.ts`: `IconName`, `iconNames`, `drawingOf`.
- `Icon.tsx`: inline SVG in the colour of the text beside it, so themes, selected and
  disabled states need no extra rule. Show it at 16 px, or 32 px where larger.
- Icons are decorative and hidden from assistive tools. Name the control.

To add one: draw it on the grid, put the path data in the right group, run the tests.

Origin: drawn for this project in the December 2026 redesign (`docs/screen-audit/DESIGN.md`).
No third-party paths.

## Earlier set

`assets/*.png`, `sources.csv`, `provenance/` and the two licence files belong to the
Google Material and Lucide set used until December 2026. Nothing imports them any more.
