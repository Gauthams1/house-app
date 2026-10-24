# Home project library design — 24 October 2026

The user requested a Home design improvement and had waived OpenDesign. The existing
Home page was read and visually inspected in the actual app before changes. Existing
House colours, typography, icons and shared controls remain the design foundation.

## Changes

- Clearer Home heading and a larger, deliberate New project / Open project action row.
- Recent projects heading, saved count and accessible icon/search field.
- Responsive cards fill available columns, with aligned preview/body/footer sections.
- Real ground-floor previews use a subtle drawing grid and quiet current-project badge.
  Tiny thumbnail labels are hidden only inside Home previews; saved geometry, material
  assets and full-size editor drawings are unchanged. Empty files show No geometry yet.
- Project title, correctly pluralized counts and floor names have separate hierarchy.
- Short edited date retains the full timestamp in the time element/title.
- Continue/Open stays prominent; Move to Trash is in an accessible project menu with
  the existing confirmation. Destructive confirmation is styled distinctly.
- More deliberate no-project/no-search-result states, clear-search action, quiet Trash
  disclosure and restrained settings footer. Results are ordered by latest edit.
- Preview, metadata, search, empty state, menu and dialog actions are small presentation
  components under editor-ui/src/home. Existing persistence and command paths remain.

## Automated verification

`pnpm check` passed: formatting, strict lint/boundary/budget checks, TypeScript,
103 test files / 375 tests, production desktop and renderer builds. Existing Vite
large DesignWorkspace chunk advisory remains. No new implementation-mirroring tests
were added for presentation changes; current project/history/storage tests all pass.
Local log: /tmp/house-home-check.log. `git diff --check` passed.

## Actual UI verification

Browser uses the production React/model/store code on isolated origin
http://127.0.0.1:5184. Reviewed before/after dark screenshots and the revised light
layout. At CSS 900 px, both cards and their footers have equal client/scroll widths;
there is no horizontal content overflow. Header actions stack at narrow widths.

Real pointer/keyboard actions verified search miss → empty state → Clear search;
New project → blank Home design QA → editor → Home; empty preview; menu → Delete →
Cancel, returning focus to the same menu trigger; confirmed Trash → restore → reopen.
Two pre-existing fixture project documents compared equal after creating the QA
project. The disposable QA project remains recoverable in Trash on that isolated
origin; original fixtures remain active/untrashed. Courtyard House was reopened.

Keyboard: Enter opens the project menu, Escape closes it and returns focus, Enter
on the destructive menu item opens the dialog, Cancel receives initial focus, and
Escape safely dismisses it without removing the project.

Actual Electron loaded the current compiled file URL with the real desktop bridge,
using the isolated acceptance userData profile established for the developer-settings
checks. Renderer reload → Home showed both original cards. Menu/delete cancellation
worked and returned focus to Project actions for Courtyard House. A new native dark
Home screenshot was captured. No native project was deleted during this design pass.

Local ignored screenshots: ../developer/evidence/home-before-dark.png,
home-after-dark.png, home-light-900.png and home-native-dark.png. These are actual
app captures; no placeholder artwork or fabricated project renders were introduced.

## Limits

No OS-level VoiceOver, file-picker, installer or fresh native process-restart pass
was performed. No scene rendering performance claim is made. Source assets were not
edited. Thumbnails remain ground-floor schematic previews, not generated renders.
