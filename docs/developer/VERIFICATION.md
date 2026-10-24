# Developer Settings — 24 October 2026

The user explicitly waived OpenDesign for this slice. Existing Settings layout,
House theme tokens and production shared controls are the visual source.

## Delivered

Settings → General → Developer mode defaults off and persists through the existing
validated device-preference pipeline. Enabling it reveals Tickets and UI Components.
Turning it off hides both tabs; a stale developer route resolves to General.
Application MCP navigation and advertised Settings tabs use the same visibility gate.
MCP preference patches cannot enable Developer mode.

The two developer screens load lazily. Ticket data and component examples are not
imported by the ordinary Settings screen. Feature ownership stays in @house/settings;
@house/ui remains the shared component API. No new package or renderer filesystem
access was introduced. Vite builds contain separate developer/catalog chunks.

## Tickets

All 107 existing tickets moved from Markdown to one validated JSON file per ticket.
Two README indexes remain documentation. No deleted ticket was restored. Structured
IDs, status, priority, area, dependencies, acceptance criteria and audit decisions
are searchable. Audit retirement recommendations remain inspectable through filters.
The default view shows 57 active implementation/acceptance records; retired, parent
and deferred records remain available under All or their individual status filters.

Original headings/body text are preserved in sections. The integrity suite reconstructs
each original document and checks its original SHA-256. Documentation links and the
budget-checker diagnostic now point at JSON. Legacy Markdown links inside preserved
historical sections remain original text, rather than silently changing that evidence.

Manual Not run/Passed/Failed checks and expected/observed notes persist locally,
scoped to the ticket and its current acceptance/audit revision. They do not mark the
source ticket completed. Source status is maintained in the repository. Export ticket
& results downloads a JSON snapshot containing both the ticket and local checks.
Stale/corrupt notes are preserved, block accidental overwrite and offer raw export;
clearing requires confirmation. Storage failures retain current notes in memory with
an explicit export message. No renderer action runs shell commands or automated tests.

## Component library

32 shared component families cover the current public @house/ui runtime exports
(the stagedFieldKey event helper is excluded). Families include the compound parts
of dialogs, menus, tabs, cards and tables. Search/category filtering, actual live
examples, disabled state, reset, source paths and public export breakdown are present.
Examples are split into small controls/fields/navigation/feedback/overlay/layout
modules and use their own local state. They do not dispatch document commands.
UiTheme is already active at the app root; its page previews theme tokens without
installing a competing theme effect. Product-specific inspectors/canvas scenes are
not isolated stories in this first library.

## Automated verification

`pnpm check` passed: format, strict file/function/complexity/boundary/budget lint,
TypeScript, 103 test files / 375 tests, desktop and renderer production builds.
Vite retains the existing large DesignWorkspace chunk advisory.

New coverage: default-off/hydration/model-history isolation; gated MCP navigation
and snapshot visibility; rejecting MCP developer-mode patches; schema/ID/criterion
validation; query/category/status behavior; stale/cross-ticket/forged checks; storage
failure; byte-for-byte migration integrity; shared UI export/source catalog coverage.
Local log: /tmp/house-developer-check.log (transient, not a checked-in artifact).

## Actual browser and Electron evidence

Browser: http://127.0.0.1:5184, isolated origin. Pointer/keyboard checks exercised
mode gating and reload persistence, ticket filters, manual outcomes/notes, downloaded
HB25 JSON inspection, empty search results, all 32 component family renders, button
click/reset/disabled, switch, committed numeric input, tabs, dropdown selection,
confirmation and dialog Escape/focus return. Dialog close was awaited through its
exit animation; focus returned to Open dialog.

Injected corrupt note storage: controls disabled; raw export offered; Cancel retained
the exact bytes. Injected quota error: entered notes stayed in memory and an alert
instructed export. Test injection was removed and the prior local record restored.

Dark Tickets at CSS 900 px: main column, filters, result browser and detail widths
had no horizontal overflow. Wide/light component and narrow/dark ticket screenshots
were visually inspected. Native light/dark screenshots were also captured.

Electron ran the current compiled production file URL in an isolated temporary
userData profile through tooling/acceptance/native-launch.mjs, with the real desktop
bridge present. CDP pointer/keyboard checks verified hide/show, 57/107 ticket count,
manual failed outcome/notes, actual component button counter, and preference/check
persistence after renderer reload. This is actual Electron renderer evidence, not a
browser bridge fixture. It is not an OS-level assistive-technology certification.

Screenshots and example export are local ignored artifacts in this directory's
evidence/: components-light.png, components-wide.png, tickets-dark-900.png,
native-components.png, native-components-dark.png and HB25-verification.json.

## Limits

No full native process-restart, packaged installer, VoiceOver or exhaustive keyboard
matrix was performed for this slice. Manual verification notes are local and are not
a shared CI ledger; exports do not write back to source files. There is no test-runner
button or arbitrary repository write bridge. The suggested Scenarios, Diagnostics
and Architecture tabs are future slices, not empty tabs in the shipped navigation.
